#!/usr/bin/env python3
"""Extract one Aglit World LOD 0 model. Requires only Python 3.

    python3 export-glb.py DATABASE 'scientific name' output.glb

Space is right-handed, Y up, in metres. Each face has independent vertices
so Blender and web viewers can preserve the original flat shading and paint.
"""
import argparse
import json
import math
from pathlib import Path
import sqlite3
import struct
import zlib
from contextlib import closing

HEADER = struct.Struct("<II6f")
POINT = struct.Struct("<HHH")
FACE = struct.Struct("<HHHBBB")
XYZ = struct.Struct("<3f")
VERTEX = struct.Struct("<9f")  # position, face normal, linear RGB
QUERY = """SELECT m.geometry,t.scientific,m.shape
           FROM model m JOIN taxon t ON t.id=m.taxon
           WHERE t.scientific=? AND m.lod=0 LIMIT 1"""


def linear(c):
    s = c / 255.0
    return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4


def extract(blob, title, shape):
    data = memoryview(zlib.decompress(blob))
    n, count, *bounds = HEADER.unpack_from(data)
    offset = HEADER.size + n * POINT.size
    if len(data) != offset + count * FACE.size or not (3 <= n <= 65536):
        raise ValueError("Invalid vertex or face data length")
    if not all(map(math.isfinite, bounds)) or min(bounds[3:]) < 0:
        raise ValueError("Invalid geometry bounds")
    points = []
    for q in POINT.iter_unpack(data[HEADER.size:offset]):
        xyz = [bounds[i] + bounds[i + 3] * q[i] / 65535.0 for i in range(3)]
        # Use the same float32 values for rendered vertices, normals and bounds.
        points.append(XYZ.unpack(XYZ.pack(*xyz)))

    geometry = bytearray()
    low, high = [math.inf] * 3, [-math.inf] * 3
    colors = [linear(i) for i in range(256)]
    for ia, ib, ic, red, green, blue in FACE.iter_unpack(data[offset:]):
        if max(ia, ib, ic) >= n:
            raise ValueError("Face references an unknown vertex")
        a, b, c = points[ia], points[ib], points[ic]
        x, y, z = (b[i] - a[i] for i in range(3))
        u, v, w = (c[i] - a[i] for i in range(3))
        normal = (y*w - z*v, z*u - x*w, x*v - y*u)
        length = math.sqrt(sum(k*k for k in normal))
        if length == 0:  # Quantization can collapse tiny triangles.
            continue
        unit = tuple(k / length for k in normal)
        for p in (a, b, c):
            for i in range(3):
                low[i] = min(low[i], p[i])
                high[i] = max(high[i], p[i])
            geometry.extend(VERTEX.pack(*p, *unit, colors[red], colors[green], colors[blue]))
    vertices = len(geometry) // VERTEX.size
    if not vertices:
        raise ValueError("No nondegenerate faces in this model")

    extras = {
        "creator": "Aglit World",
        "title": title,
        "shape": shape,
        "lod": 0,
        "disclaimer": "Illustrative procedural model. Size, anatomy and colors are approximate. Do not use it for species identification.",
        "collapsedFacesSkipped": count - vertices // 3,
    }
    accessors = [
        {"bufferView": 0, "byteOffset": i * XYZ.size, "componentType": 5126,
         "count": vertices, "type": "VEC3"} for i in range(3)
    ]
    accessors[0].update(min=low, max=high)
    doc = {
        "asset": {"version": "2.0", "generator": "Aglit World export-glb.py", "extras": extras},
        "scene": 0, "scenes": [{"nodes": [0]}],
        "nodes": [{"name": title, "mesh": 0, "extras": extras}],
        "meshes": [{"name": title, "primitives": [{
            "attributes": {"POSITION": 0, "NORMAL": 1, "COLOR_0": 2}, "material": 0, "mode": 4
        }]}],
        "materials": [{"name": "Flat vertex colors", "doubleSided": True,
                       "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": 0.9}}],
        "buffers": [{"byteLength": len(geometry)}],
        "bufferViews": [{"buffer": 0, "byteLength": len(geometry),
                         "byteStride": VERTEX.size, "target": 34962}],
        "accessors": accessors,
    }
    meta = json.dumps(doc, separators=(",", ":"), ensure_ascii=False, allow_nan=False).encode("utf-8")
    meta += b" " * (-len(meta) % 4)
    # The 36-byte vertex stride keeps the binary chunk aligned.
    return meta, geometry, vertices // 3, extras["collapsedFacesSkipped"]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("database", type=Path)
    parser.add_argument("scientific")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        uri = args.database.resolve(strict=True).as_uri() + "?mode=ro"
        with closing(sqlite3.connect(uri, uri=True)) as db:
            row = db.execute(QUERY, (args.scientific,)).fetchone()
        if row is None:
            parser.error("No LOD 0 model for " + args.scientific)
        meta, geometry, faces, skipped = extract(*row)
        header = struct.pack("<4sII", b"glTF", 2, 28 + len(meta) + len(geometry))
        with args.output.open("xb") as out:
            out.write(header)
            out.write(struct.pack("<I4s", len(meta), b"JSON"))
            out.write(meta)
            out.write(struct.pack("<I4s", len(geometry), b"BIN\0"))
            out.write(geometry)
        print(f"{row[1]} — {faces} faces, {skipped} collapsed faces skipped — {args.output}")
    except FileExistsError:
        parser.error(f"Refusing to overwrite {args.output}")
    except (OSError, sqlite3.Error, zlib.error, struct.error, TypeError, ValueError, OverflowError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()

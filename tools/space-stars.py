"""Build World sky tiles and featured routes from HYG 4.1. Run with Python 3."""

import csv
import hashlib
import json
import math
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

DEST = Path(__file__).resolve().parents[1] / "assets" / "space"
HYG = "https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv"
SHA256 = "d9f69fd86bbf90a4e4d52b4c5c53eacfa6dfc0bfdef85bfd94f095e0bebe4ebd"
FEATURED = ["Proxima Centauri", "Sirius", "Ross 128", "Vega", "Barnard's Star"]


def tile_index(x, y, z):
    # Eight right ascension sectors in each of six equal solid-angle bands.
    distance = math.sqrt(x*x + y*y + z*z)
    sector = math.floor(((math.atan2(y, x) / math.tau + 1) % 1) * 8)
    band = min(5, math.floor((z / distance + 1) * 3))
    return sector + 8 * band


def source_rows():
    digest = hashlib.sha256()
    with subprocess.Popen(["curl", "-fsSL", "--retry", "2", HYG], stdout=subprocess.PIPE) as proc:
        for line in proc.stdout:
            digest.update(line)
            yield line.decode("utf-8")
    if proc.returncode or digest.hexdigest() != SHA256:
        raise RuntimeError("Expected the complete HYG 4.1 CSV. Check upstream before regenerating.")


def save(path, rows):
    data = "[\n" + ",\n".join(rows) + "\n]\n"
    path.write_bytes(data.encode("utf-8"))


def main():
    tiles = [[] for _ in range(48)]
    routes = {}
    seen = set()
    for row in csv.DictReader(source_rows()):
        if not (row["mag"] and row["ci"] and 0 < float(row["dist"]) < 100000):
            continue
        label = row["proper"] or ("HIP " + row["hip"] if row["hip"] else "HYG " + row["id"])
        if label in seen:  # HYG lists both members of p Eridani under the same name.
            label += " (HYG " + row["id"] + ")"
        if label in seen:
            raise ValueError("Duplicate star identifier " + label)
        seen.add(label)
        x, y, z, mag, bv = (float(row[key]) for key in ("x", "y", "z", "mag", "ci"))
        # HYG Cartesian velocities in parsecs per Julian year, retained in J2000 axes.
        velocity = [round(float(row[k] or 0)*1e8) for k in ("vx","vy","vz")]
        record = json.dumps([label, x, y, z, mag, bv, *velocity], separators=(",", ":"), allow_nan=False, ensure_ascii=False)
        tiles[tile_index(x, y, z)].append(record)
        if label in FEATURED:
            routes[label] = record

    (DEST / "tiles").mkdir(exist_ok=True)
    save(DEST / "routes.json", [routes[label] for label in FEATURED])
    with ThreadPoolExecutor(max_workers=3) as pool:
        paths = (DEST / "tiles" / f"{i}.json" for i in range(len(tiles)))
        for i, _ in enumerate(pool.map(save, paths, tiles)):
            print(f"{i}.json: {len(tiles[i])}", flush=True)
    print(f"{len(seen)} stars across {len(tiles)} tiles and {len(routes)} featured routes")


if __name__ == "__main__":
    main()


"""Small, on-demand USGS 3DEP surfaces, using public Entwine Point Tiles.

The coverage catalog supplies survey IDs only. Fetch tiles from the public
bucket, never from catalog-supplied URLs or the requester-pays archive.
"""
from concurrent.futures import ThreadPoolExecutor
import gzip
import io
import json
import math
import os
from pathlib import Path
import re
import sqlite3
import sys
import time
from urllib.request import Request, urlopen

import numpy as np

INDEX = "https://raw.githubusercontent.com/hobuinc/usgs-lidar/master/boundaries/resources.geojson"
HOST = "https://usgs-lidar-public.s3.us-west-2.amazonaws.com/"
SIZE = 160  # 320 m square at 2 m resolution
MB = 1024 * 1024


def cache():
    # One expendable cache of shared public objects, no saved player locations.
    base = Path.home() / ("Library/Caches" if sys.platform == "darwin" else ".cache")
    directory = Path(os.environ.get("XDG_CACHE_HOME") or base) / "aglitica"
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    db = sqlite3.connect(directory / "ept.sqlite3", timeout=.2)
    db.execute("CREATE TABLE IF NOT EXISTS files (key TEXT PRIMARY KEY, t REAL, data BLOB)")
    return db


def download(url, deadline):
    remaining = deadline - time.monotonic()
    if remaining <= 0:
        return None
    try:
        req = Request(url, headers={"Accept-Encoding": "gzip"})
        with urlopen(req, timeout=min(3, remaining)) as response:
            raw = response.read(6 * MB + 1)
            if len(raw) > 6 * MB:
                return None
            if response.headers.get("Content-Encoding") == "gzip":
                with gzip.GzipFile(fileobj=io.BytesIO(raw)) as zipped:
                    raw = zipped.read(16 * MB + 1)
            if len(raw) <= 16 * MB:
                return raw
    except (OSError, EOFError, ValueError):
        return None


def resources(db, urls, deadline):
    """Fetch only missing nodes. Network workers never access the database."""
    out = {}
    if db is not None:
        for url in urls:
            row = db.execute("SELECT data FROM files WHERE key=? AND t>?",
                             (url, time.time() - 7 * 86400)).fetchone()
            if row:
                out[url] = row[0]
    missing = [url for url in urls if url not in out]
    if missing:
        with ThreadPoolExecutor(max_workers=6) as pool:
            for url, data in zip(missing, pool.map(lambda url: download(url, deadline), missing)):
                if data:
                    out[url] = data
        if db is not None:
            with db:
                db.executemany("INSERT OR REPLACE INTO files VALUES (?,?,?)",
                               [(u, time.time(), out[u]) for u in missing if u in out])
                # Retain the global coverage index and the most recent 32 MiB of nodes.
                db.execute("""DELETE FROM files WHERE key IN (
                    SELECT key FROM (SELECT key, SUM(length(data)) OVER (ORDER BY t DESC) size
                    FROM files WHERE key!=?) WHERE size>?)""", (INDEX, 32 * MB))
    return out


def discover(data, lat, lon):
    def contains(ring):
        inside = False
        x, y = ring[-1]
        for u, v in ring:
            if (v > lat) != (y > lat) and lon < (x - u) * (lat - v) / (y - v) + u:
                inside = not inside
            x, y = u, v
        return inside

    matches = []
    for item in json.loads(data)["features"]:
        name = item["properties"]["name"]
        if not re.fullmatch(r"[A-Za-z0-9_-][A-Za-z0-9_.-]{0,179}", name):
            continue
        geom = item["geometry"]
        polygons = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
        if any(p and contains(p[0]) and not any(map(contains, p[1:])) for p in polygons):
            # Prefer recent acquisitions, including names with B23 / D23 suffixes.
            years = [int(y) for y in re.findall(r"(?:19|20)\d{2}", name)]
            years.extend(2000 + int(y) for y in re.findall(r"_[BD](\d{2})(?:_|$)", name))
            matches.append((max(years, default=0), name))
    return [name for _, name in sorted(matches, reverse=True)]


def node_keys(db, url, metadata, center, scale, deadline):
    bounds = metadata["bounds"]
    side = bounds[3] - bounds[0]
    # A coarse-to-fine octree. Two to three adjacent depths give useful
    # coverage without downloading every laser return or every vertical slice.
    depth = min(20, max(0, math.ceil(math.log2(side * scale / metadata["span"] / 1.6))))
    todo = {"0-0-0-0"}
    visited, points = set(), {}
    while todo and time.monotonic() < deadline:
        if len(visited) + len(todo) > 20:
            return []
        visited.update(todo)
        names = [url + "ept-hierarchy/" + key + ".json" for key in todo]
        todo = set()
        for raw in resources(db, names, deadline).values():
            for key, count in json.loads(raw).items():
                if not re.fullmatch(r"\d{1,2}(?:-\d{1,8}){3}", key):
                    continue
                d, i, j, _ = map(int, key.split("-"))
                if d > depth:
                    continue
                width = side / 2 ** d
                if any(abs(bounds[k] + (index + .5) * width - center[k]) > width / 2 + SIZE / scale
                       for k, index in enumerate((i, j))):
                    continue
                if count < 0:
                    if key not in visited:
                        todo.add(key)
                elif 0 < count <= 500000:
                    points[key] = (d, count)
    if not points:
        return []
    deepest = max(d for d, count in points.values())
    # On unusually dense surveys prefer a coarser complete neighborhood.
    for level in (deepest, deepest - 1):
        selected = [key for key, (d, _) in points.items() if level - 2 <= d <= level]
        if selected and len(selected) <= 44 and sum(points[k][1] for k in selected) <= 2600000:
            return [url + "ept-data/" + key + ".laz" for key in selected]
    return []


def extract(files, center, scale):
    import laspy
    tiles = []
    for raw in files.values():
        with laspy.open(io.BytesIO(raw), laz_backend=laspy.LazBackend.Lazrs) as reader:
            if reader.header.point_count > 500000:
                continue
            pts = reader.read()
        x = (np.asarray(pts.x) - center[0]) * scale
        z = (center[1] - np.asarray(pts.y)) * scale
        keep = (np.abs(x) < SIZE) & (np.abs(z) < SIZE) & ~np.asarray(pts.withheld, dtype=bool)
        if keep.any():
            tiles.append(np.column_stack((x[keep], z[keep], np.asarray(pts.z)[keep],
                                          np.asarray(pts.classification)[keep])).astype("f"))
    return np.concatenate(tiles) if tiles else None


def terrain(points):
    from scipy.spatial import cKDTree
    floor = points[points[:, 3] == 2]
    if len(floor) < 64:
        return None
    cell = np.floor((floor[:, :2] + SIZE) / 2).astype(int).clip(0, SIZE - 1)
    key = cell[:, 1] * SIZE + cell[:, 0]
    ids, counts = np.unique(key, return_counts=True)
    mid = np.cumsum(counts) - 1 - counts // 2
    y = floor[np.lexsort((floor[:, 2], key))[mid], 2]
    row, col = np.divmod(ids, SIZE)
    # Interpolate under buildings from nearby ground cells. Void areas
    # farther than 50 m from any ground return are deliberately left blank.
    query = np.indices((SIZE, SIZE)).reshape(2, -1).T
    distance, index = cKDTree(np.column_stack((row, col))).query(query, k=min(len(ids), 12))
    weights = 1 / (.25 + distance ** 2)
    result = (weights * y[index]).sum(axis=1) / weights.sum(axis=1)
    result[distance[:, 0] > 25] = np.nan
    return result.reshape(SIZE, SIZE)


def lookup(lat, lon, surface):
    if not (abs(lat) <= 85 and abs(lon) <= 180):
        return None
    deadline = time.monotonic() + 10
    angle = math.radians(lat)
    center = (6378137 * math.radians(lon), 6378137 * math.asinh(math.tan(angle)))
    scale = math.cos(angle)
    try:
        db = cache()
    except (OSError, sqlite3.Error):
        db = None
    try:
        catalog = resources(db, [INDEX], deadline).get(INDEX)
        if not catalog:
            return None
        for name in discover(catalog, lat, lon)[:2]:
            root = HOST + name + "/"
            url = root + "ept.json"
            metadata = json.loads(resources(db, [url], deadline).get(url, b"{}"))
            if str(metadata.get("srs", {}).get("horizontal")) != "3857" or metadata.get("dataType") != "laszip":
                continue
            keys = node_keys(db, root, metadata, center, scale, deadline)
            if not keys:
                continue
            points = extract(resources(db, keys, deadline), center, scale)
            if points is None:
                continue
            ground = terrain(points)
            if ground is None:
                continue
            top = surface(points, ground)
            return dict(lat=lat, lon=lon, source=name, x0=1-SIZE, z0=1-SIZE, step=2,
                        base=round(float(np.nanmedian(ground)), 2), top=top,
                        ground=[[round(v, 2) if np.isfinite(v) else None for v in row] for row in ground])
    finally:
        if db is not None:
            db.close()
    return None

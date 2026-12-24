"""Local Dev helper: python3 -B tools/transit.py LAT LON

Return nearby GTFS boarding points and an example next stop on each line.
These are scheduled route patterns, not real-time departure predictions.
Only public, unauthenticated Mobility Database snapshots are accessed.
"""
from concurrent.futures import ThreadPoolExecutor
import csv
from http.client import HTTPSConnection, HTTPException
import io
import json
import math
import os
from pathlib import Path
import re
import sqlite3
import sys
import time
import zipfile
import zlib

HOST = "files.mobilitydatabase.org"
MB = 1024 * 1024
RADIUS = 530
FAILURES = (ValueError, OSError, HTTPException, KeyError, IndexError, csv.Error,
            zipfile.BadZipFile, NotImplementedError, EOFError, zlib.error)


def fetch(key, deadline):
    # No redirects, query parameters, credentials, or catalog-supplied URLs.
    if key == "catalog":
        path, limit = "/feeds_v2.csv", 6 * MB
    elif re.fullmatch(r"mdb-[0-9]{1,9}", key):
        path, limit = "/" + key + "/latest.zip", 18 * MB
    else:
        raise ValueError("Unknown snapshot")
    remaining = deadline - time.monotonic()
    if remaining < .25:
        raise TimeoutError()
    connection = HTTPSConnection(HOST, timeout=min(3, remaining))
    try:
        connection.request("GET", path, headers={"User-Agent": "Aglitica-Dev/1.0"})
        with connection.getresponse() as res:
            if res.status != 200 or int(res.getheader("Content-Length", 0)) > limit:
                raise ValueError("Unavailable snapshot")
            data = io.BytesIO()
            while time.monotonic() < deadline:
                block = res.read(min(128 * 1024, limit + 1 - data.tell()))
                if not block:
                    data.seek(0)
                    return data
                data.write(block)
                if data.tell() > limit:
                    raise ValueError("Large snapshot")
            raise TimeoutError()
    finally:
        connection.close()


def catalog(data):
    entries = []
    for row in csv.DictReader(io.TextIOWrapper(data, encoding="utf-8-sig", newline="")):
        key = row["id"]
        if (row["data_type"] != "gtfs" or row["status"] != "active"
                or row["urls.authentication_type"] != "0" or row["urls.api_key_parameter_name"]
                or not re.fullmatch(r"mdb-[0-9]{1,9}", key)
                or row["urls.latest"] != "https://" + HOST + "/" + key + "/latest.zip"):
            continue
        try:
            a, b, c, d = [float(row["location.bounding_box." + column]) for column in (
                "minimum_latitude", "maximum_latitude", "minimum_longitude", "maximum_longitude")]
        except (ValueError, TypeError):
            continue
        if -90 <= a <= b <= 90 and -180 <= c <= d <= 180:
            provider, name = row["provider"][:100], row["name"][:100]
            # Use the catalog only to diversify discovery in dense cities.
            # The actual mode always comes from routes.txt.
            hint = re.search(r"\b(subway|metro|rail|train|tram|ferry)\b", name or provider, re.I)
            extra = re.search(r"\b(supplemented|supplemental|special|temporary|replacement)\b", name, re.I)
            entries.append([a, b, c, d, key, row["is_official"] == "True",
                            provider, hint.group(1).lower() if hint else "", bool(extra)])
    return entries


def mode(value):
    try:
        n = int(value)
    except ValueError:
        return None
    if n in (0, 5) or 900 <= n < 1000:
        return "tram"
    if n == 1 or 400 <= n < 405:
        return "subway"
    if n in (2, 12, 405) or 100 <= n < 200:
        return "rail"
    if n in (3, 11) or 200 <= n < 300 or 700 <= n < 900:
        return "bus"
    if n in (4, 1200) or 1000 <= n < 1100:
        return "ferry"


def clean(value):
    return " ".join(value.split())[:100]


def table(archive, name, limit, deadline):
    info = archive.getinfo(name + ".txt")
    if (info.file_size > limit * MB or info.flag_bits & 1
            or info.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED)):
        raise ValueError("Unsupported GTFS table")
    with archive.open(info) as data:
        text = io.TextIOWrapper(data, encoding="utf-8-sig", newline="")
        reader = csv.reader(text)
        header = [key.strip() for key in next(reader, [])]
        if not header or len(header) > 128:
            raise ValueError("Missing GTFS columns")
        yield header
        for i, row in enumerate(reader):
            if i % 4096 == 0 and time.monotonic() >= deadline:
                raise TimeoutError()
            if row:
                yield row


def records(archive, name, limit, deadline):
    rows = table(archive, name, limit, deadline)
    fields = next(rows)
    for row in rows:
        yield dict(zip(fields, row))


def patterns(archive, provider, deadline):
    # Materialize only compact, public stop and line records. The large
    # stop_times table is streamed once, retaining distinct route patterns.
    agencies = {r.get("agency_id", ""): clean(r["agency_name"])
                for r in records(archive, "agency", 1, deadline)}
    default = next(iter(agencies.values())) if len(agencies) == 1 else provider
    routes = {}
    for row in records(archive, "routes", 2, deadline):
        kind = mode(row["route_type"])
        line = clean(row.get("route_short_name", "")) or clean(row.get("route_long_name", ""))
        if kind and line:
            agency = agencies.get(row.get("agency_id", "")) or default
            routes[row["route_id"]] = [kind, agency, line]
    stops = {}
    for row in records(archive, "stops", 8, deadline):
        if row.get("location_type") not in (None, "", "0") or len(stops) >= 40000:
            continue
        try:
            lat, lon = float(row["stop_lat"]), float(row["stop_lon"])
        except (ValueError, KeyError):
            continue
        name = clean(row.get("stop_name", ""))
        if name and -90 <= lat <= 90 and -180 <= lon <= 180:
            stops[row["stop_id"]] = [round(lat, 7), round(lon, 7), name]
    trips, seen = {}, set()
    for row in records(archive, "trips", 14, deadline):
        route = row["route_id"]
        key = (route, row.get("direction_id"), row.get("shape_id"), row.get("trip_headsign"))
        if route in routes and key not in seen:
            seen.add(key)
            trips[row["trip_id"]] = (route, [])
            if len(trips) >= 6000:
                break
    if not trips or not stops:
        return [], []
    rows = table(archive, "stop_times", 128, deadline)
    fields = next(rows)
    trip, stop, seq = [fields.index(k) for k in ("trip_id", "stop_id", "stop_sequence")]
    required = max(trip, stop, seq)
    count = 0
    for row in rows:
        if len(row) <= required:
            continue
        group = trips.get(row[trip])
        if group and row[stop] in stops and row[seq].isdigit():
            group[1].append((int(row[seq]), row[stop]))
            count += 1
            if count > 180000:
                raise ValueError("Excessive pattern count")
    # GTFS allows interleaved trips and non-contiguous stop_sequence values.
    # Keep the first real onward connection for each boarding point and line.
    links = {}
    for route, visits in trips.values():
        visits.sort()
        for i, (_, here) in enumerate(visits):
            there = visits[i + 1][1] if i + 1 < len(visits) else None
            if (here, route) not in links or not links[here, route]:
                links[here, route] = there
    network = {}
    for (here, route), there in links.items():
        network.setdefault(here, []).append([route, stops.get(there)])
    return routes, [[stops[key], lines] for key, lines in network.items()]


def load(key, provider, deadline):
    try:
        data = fetch(key, deadline)
        if key == "catalog":
            return catalog(data)
        # Reject oversized central directories before ZipFile allocates
        # objects for each member. These small bundles never require ZIP64.
        data.seek(max(0, data.getbuffer().nbytes - 65557))
        tail = data.read()
        offset = tail.rfind(b"PK\x05\x06")
        if (offset < 0 or len(tail)-offset < 22
                or int.from_bytes(tail[offset+10:offset+12], "little") > 128
                or int.from_bytes(tail[offset+12:offset+16], "little") > 128*1024):
            return None
        with zipfile.ZipFile(data) as archive:
            if len(archive.filelist) > 128:
                return None
            return patterns(archive, provider, deadline)
    except FAILURES:
        return None


def cache():
    # Do not persist user coordinates, trip times, or raw agency downloads.
    base = Path.home() / ("Library/Caches" if sys.platform == "darwin" else ".cache")
    directory = Path(os.environ.get("XDG_CACHE_HOME") or base) / "aglitica"
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    db = sqlite3.connect(directory / "transit.sqlite3", timeout=.15)
    db.execute("CREATE TABLE IF NOT EXISTS feeds (id TEXT PRIMARY KEY, updated REAL, data BLOB)")
    return db


def cached(db, key):
    if db is not None:
        try:
            row = db.execute("SELECT data FROM feeds WHERE id=? AND updated>?",
                             (key, time.time() - 86400)).fetchone()
            if row:
                return json.loads(row[0])
        except (sqlite3.Error, ValueError):
            pass


def save(db, key, result):
    if db is None or result is None:
        return
    data = json.dumps(result, separators=(",", ":"), ensure_ascii=False).encode()
    if len(data) > 6 * MB:
        return
    try:
        with db:
            db.execute("INSERT OR REPLACE INTO feeds VALUES (?,?,?)", (key, time.time(), data))
            db.execute("""DELETE FROM feeds WHERE id IN (
               SELECT id FROM (SELECT id, SUM(length(data)) OVER (ORDER BY updated DESC) n
               FROM feeds WHERE id!='catalog') WHERE n>?)""", (24 * MB,))
    except sqlite3.Error:
        pass


def candidates(entries, lat, lon):
    ranked = sorted((not official, (b-a)*(d-c), extra, key, provider, hint)
                    for a, b, c, d, key, official, provider, hint, extra in entries
                    if a <= lat <= b and c <= lon <= d)
    # Preserve the three narrowest matches. Reserve room for a distinct
    # network (e.g. a metro behind several borough-level bus snapshots).
    chosen = ranked[:3]
    kinds = {item[-1] for item in chosen}
    for item in ranked[3:10]:
        if item[-1] and item[-1] not in kinds and not item[0]:
            chosen.append(item)
            kinds.add(item[-1])
    chosen.extend(item for item in ranked[3:5] if item not in chosen)
    for _, _, _, key, provider, _ in chosen[:5]:
        yield key, provider


def nearby(lat, lon):
    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        raise ValueError("Invalid coordinates")
    deadline = time.monotonic() + 15
    try:
        db = cache()
    except (OSError, sqlite3.Error):
        db = None
    entries = cached(db, "catalog")
    if entries is None or (entries and len(entries[0]) != 9):
        entries = load("catalog", "", deadline)
        save(db, "catalog", entries)
    scale = math.cos(math.radians(lat))
    hits = []
    def add(key, data):
        if not data:
            return
        routes, stations = data
        for (y, x, name), lines in stations:
            distance = math.hypot(y-lat, (x-lon)*scale)*111320
            if distance > RADIUS:
                continue
            for route, to in lines:
                kind, agency, line = routes[route]
                row = dict(lat=y, lon=x, name=name, mode=kind, agency=agency, line=line)
                if to:
                    row["next"] = dict(lat=to[0], lon=to[1], name=to[2])
                hits.append((distance, key, row))
    with ThreadPoolExecutor(max_workers=3) as pool:
        pending = {}
        for key, provider in candidates(entries or [], lat, lon):
            data = cached(db, key)
            if data is None:
                pending[key] = pool.submit(load, key, provider, deadline)
            else:
                add(key, data)
        for key, future in pending.items():
            data = future.result()
            save(db, key, data)
            add(key, data)
    if db is not None:
        db.close()
    stops, sources, seen = [], [], set()
    for _, key, row in sorted(hits, key=lambda item: item[0]):
        identity = (row["lat"], row["lon"], row["agency"], row["mode"], row["line"])
        if identity in seen:
            continue
        seen.add(identity)
        stops.append(row)
        url = "https://" + HOST + "/" + key + "/latest.zip"
        if url not in sources:
            sources.append(url)
        if len(stops) >= 40:
            break
    return {"stops": stops, "sources": sources}


if __name__ == "__main__":
    result = {"stops": [], "sources": []}
    if len(sys.argv) == 3:
        try:
            result = nearby(float(sys.argv[1]), float(sys.argv[2]))
        except FAILURES:
            pass
    print(json.dumps(result, ensure_ascii=False, separators=(",", ":")))

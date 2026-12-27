"""Refresh the lazy Solar System map sample from JPL SBDB. Run serially per JPL policy."""
import datetime
import json
import subprocess
from pathlib import Path
from urllib.parse import urlencode

root = Path(__file__).resolve().parents[1] / "assets" / "space"
fields = "pdes,name,epoch,e,a,i,om,w,ma,n,diameter,H"
# Numbered objects have secure identifications. Keep a bounded mobile sample.
groups = {"MBA": 4096, "IMB": 256, "OMB": 512, "TJN": 768, "TNO": 768, "APO": 192, "AMO": 128}
for kind, limit in groups.items():
    query = urlencode({"fields": fields, "sb-class": kind, "sb-ns": "n", "full-prec": "true", "limit": limit}, safe=",")
    url = "https://ssd-api.jpl.nasa.gov/sbdb_query.api?" + query
    raw = json.loads(subprocess.check_output(["curl", "-fsS", "--retry", "2", "--max-time", "90", url]))
    if raw["fields"] != fields.split(",") or raw["signature"]["version"] != "1.0":
        raise ValueError("Changed JPL schema")
    rows = []
    for code, name, *values in raw["data"]:
        if None in values[:8]:
            continue
        orbit = [float(x) if x is not None else None for x in values]
        if 0 <= orbit[1] < 1 and orbit[2] > 0 and orbit[7] > 0:
            rows.append([code, name, *orbit])
    if not rows:
        raise ValueError(kind)
    doc = dict(source=url, retrieved=datetime.datetime.now(datetime.timezone.utc).isoformat(),
               count=int(raw["count"]), fields=raw["fields"], rows=rows)
    path = root / ("orbits-" + kind + ".json")
    path.write_text(json.dumps(doc, separators=(",", ":"), allow_nan=False))
    print(kind, len(rows), path.stat().st_size, flush=True)

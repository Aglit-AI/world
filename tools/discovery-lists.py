"""Rebuild the opt-in regional Journal lists after updating survey or grid data.
Only identity, class and labels go into these compressed files. Maps, detail
pages and 3D models continue to use the original versioned records.
"""
import gzip
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "assets" / "species"


def read(name):
    path = root / name
    data = path.read_bytes()
    return json.loads(gzip.decompress(data) if path.suffix == ".bin" else data)


def publish():
    labels = {}
    for i in range(64):
        for row in read(f"animal-{i}.json"):
            labels[row[0]] = row[2:4]
    for i in range(128):
        for row, *_ in read(f"ref-{i}.bin").values():
            labels[row[0]] = row[2:4]

        if (root / f"field-ref-{i}.bin").exists():
            for row, *_ in read(f"field-ref-{i}.bin").values():
                labels.setdefault(row[0],row[2:4])

    # Use the encounter files in preference to catalogue-wide native ranges.
    sources = [f"survey-{key}.bin" for key in read("index.json")["keys"]]
    sources += [f"zone-{code}.bin" for code in read("zones.json")]
    groups = {"plant": {}, "bird": {}, "animal": {}}
    for source in sources:
        for ident, name, group, family, *_ in read(source):
            kind = "plant" if group == "Plantae" else "bird" if group == "Aves" else "animal"
            groups[kind][ident] = [ident, name, group, family, *labels.get(ident, ("", ""))]
    # Candidate identities are only fetched by the explicit worldwide list.
    for page in sorted(root.glob("cube-actors-*.bin")):
        for row in read(page.name).values():
            num,name,en,es,kind,group,family=row[:7]
            groups[kind].setdefault(num,[num,name,group,family,en,es])
    for kind, records in groups.items():
        rows = sorted(records.values(), key=lambda r: r[1])
        raw = json.dumps(rows, separators=(",", ":"), ensure_ascii=False).encode()
        data = gzip.compress(raw, compresslevel=9, mtime=0)
        (root / f"discover-{kind}.bin").write_bytes(data)
        print(kind, len(rows), len(data))


if __name__ == "__main__":
    publish()

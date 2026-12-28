"""Bake Journal map counts offline after rebuilding the species pages.

Run python3 tools/build-journal-coverage.py. Keep attribution with the maps:
iNaturalist and local surveys, GBIF, OBIS and eBird (Cornell Lab via GBIF).
Link bird-credits.json, obis-credits.json and sea-credits.json for the source
citations and licences. Counts measure coverage, never abundance or sightings.
"""
import gzip
import json
from pathlib import Path

ASSETS = Path(__file__).resolve().parents[1] / 'assets' / 'species'


def packed(name):
    with gzip.open(ASSETS / (name + '.bin'), 'rt', encoding='utf-8') as source:
        return json.load(source)


def counts(rows):
    # Mirror the Journal's first row per scientific name within this area.
    seen = set()
    totals = [0, 0, 0]
    for row in rows:
        name, group = row[1:3]
        if name in seen:
            continue
        seen.add(name)
        totals[0 if group == 'Aves' else 1 if group == 'Plantae' else 2] += 1
    return totals


def coverage():
    # The regional 1.40625° grid overlaps the 1° cells and survey circles.
    # Keep separate counts so a single bird never inflates a merged total.
    birds = [0] * (256 * 128)
    for tile in range(32):
        species, cells = packed(f'bird-region-{tile}')
        for code, entries in cells.items():
            birds[int(code)] = len({species[i][1] for i, score in entries})

    directory = json.loads((ASSETS / 'zones.json').read_text(encoding='utf-8'))
    zones = []
    for code in sorted(directory, key=int):
        label = directory[code][1] or ''
        zones.append([int(code), label, *counts(packed('zone-' + code))])

    # Release-local keys select active surveys, excluding obsolete files.
    index = json.loads((ASSETS / 'index.json').read_text(encoding='utf-8'))
    surveys = []
    for i, key in enumerate(index['keys']):
        city = index['cities'][i]
        surveys.append([key, *city[:4], *counts(packed('survey-' + key))])
    return {'birds': birds, 'zones': zones, 'surveys': surveys}


def marine():
    # An index identifies one AphiaID, including guide-only taxa. Homonymous
    # names can refer to distinct taxa. Match Possible Locations' map limits.
    values = [0] * (360 * 180)
    for page in range(512):
        for code, groups in packed(f'sea-cell-{page}').items():
            cell = int(code)
            if abs(cell // 360 - 89.5) <= 85:
                values[cell] = len({i for group in groups.values() for i in group})
    return values


def save(name, data):
    raw = json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode()
    blob = gzip.compress(raw, mtime=0)
    (ASSETS / name).write_bytes(blob)
    print(name, len(blob), 'bytes')


if __name__ == '__main__':
    land = coverage()
    sea = marine()
    save('journal-coverage.bin', land)
    save('journal-marine.bin', sea)
    for label, values in [('birds', land['birds']), ('marine', sea)]:
        print(label, sum(n > 0 for n in values), 'cells,', sum(values), 'taxon-cell pairs')
    for key in ('zones', 'surveys'):
        print(key, len(land[key]), 'areas,', sum(sum(r[-3:]) for r in land[key]), 'species-area pairs')

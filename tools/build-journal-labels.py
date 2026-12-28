"""Pack optional names for the Journal after running discovery-lists.py.

Join only IDs present in each active survey or 1° grid. Names come from
the same iNaturalist and Catalogue of Life records as the detail viewer.
Keep 64 compressed buckets, indexed by the centre's cell. A player near a
city usually needs just one, even when both layers cover the same point.
No coordinates or new occurrence evidence are stored in these pages.
"""
import gzip
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'assets' / 'species'


def read(key):
    raw = (root / key).read_bytes()
    return json.loads(gzip.decompress(raw) if key.endswith('.bin') else raw)


def names():
    # The existing accepted-name crosswalk is keyed by the source taxon ID.
    # Keep an existing usable local name ahead of alternate common names.
    labels = {}
    for group in ('bird', 'plant', 'animal'):
        for num, scientific, _, _, en, es in read(f'discover-{group}.bin'):
            labels[num] = [scientific, en, es]
    for i in range(128):
        for key, record in read(f'names-{i}.json').items():
            if not key.startswith('inat:'):
                continue
            taxon = labels.get(int(key[5:]))
            if not taxon:
                continue
            for j, value in enumerate(record[2:4], 1):
                if value and not any(c.isascii() and c.isalpha() for c in taxon[j] or ''):
                    taxon[j] = value
    return labels


def build():
    labels = names()
    buckets = [{} for _ in range(64)]

    def include(code, rows):
        group = buckets[code % len(buckets)]
        for num, scientific, *_ in rows:
            name, en, es = labels[num]
            if name != scientific:
                raise ValueError('Rebuild discovery lists before packing labels')
            if en or es:
                group[num] = [en or '', es or '']

    book = read('index.json')
    for key, city in zip(book['keys'], book['cities']):
        code = (math.floor(city[1]) + 90) * 360 + (math.floor(city[2]) + 180) % 360
        include(code, read('survey-' + key + '.bin'))
    for code in read('zones.json'):
        include(int(code), read('zone-' + code + '.bin'))
    sizes = []
    for i, bucket in enumerate(buckets):
        raw = json.dumps(bucket, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()
        blob = gzip.compress(raw, mtime=0)
        target = root / f'journal-labels-{i}.bin'
        if not target.exists() or target.read_bytes() != blob:
            target.write_bytes(blob)
        sizes.append(len(blob))
    print('Label pages', len(sizes), 'total bytes', sum(sizes), 'largest', max(sizes))


if __name__ == '__main__':
    build()

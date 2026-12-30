"""Run after marine-catalog.py. Model open-water encounters, never survey points."""
from pathlib import Path
import gzip, json
from collections import defaultdict, Counter

root = Path('assets/species')
def read(name):
    return json.loads(gzip.decompress((root / ('sea-' + str(name) + '.bin')).read_bytes()))

schools = {s['species']: s['id'] for s in json.loads((root / 'shoal-grid.json').read_text())['rows']
           if s['species'].startswith(('Thunnus ', 'Katsuwonus ')) and s.get('sample')}
index = {}
for page in range((read('index')[0] + 511) // 512):
    for i, row in enumerate(read(page)):
        if row[0] in schools and row[11] and row[11][0] >= 5:
            index[512 * page + i] = schools[row[0]]

votes = defaultdict(Counter)
for shard in range(512):
    for key, groups in read('cell-' + str(shard)).items():
        fish = {index[i] for group, ids in groups.items() if group.startswith('fish:')
                for i in ids if i in index}
        if not fish:
            continue
        y, x = divmod(int(key), 360)
        for dy, dx in ((0,1),(0,-1),(1,0),(-1,0)):
            if 0 <= y + dy < 180:
                votes[(y + dy)*360 + (x + dx)%360].update(fish)
result = {k: sorted(i for i,n in v.items() if n >= 2) for k,v in votes.items() if max(v.values()) >= 2}
(root / 'roaming-schools.bin').write_bytes(gzip.compress(
    json.dumps(result, sort_keys=True, separators=(',', ':')).encode(), mtime=0))

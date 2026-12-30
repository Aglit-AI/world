"""Offline screening of catalog cells, not a census or a count of rendered frames."""
from pathlib import Path
import gzip, json, re
from collections import Counter

root = Path('assets/species')
def read(name):
    return json.loads(gzip.decompress((root / (name + '.bin')).read_bytes()))

source = Path('src/worlds/ocean/life/seaCatalog.js').read_text().split('const profiles={')[1].split('};')[0]
water = {key for key, value in re.findall(r'(\w+):\[([^\]]+)\]',source) if "'water'" in value}
micro = {'copepod','diatom','pteropod','ciliate'}
grid = json.loads((root / 'shoal-grid.json').read_text())
roaming = read('roaming-schools')
counts = Counter()
examples = {}
for shard in range(512):
    for key, groups in read('sea-cell-'+str(shard)).items():
        y,x = divmod(int(key),360)
        names = {name.split(':')[0] for name in groups}
        counts['indexed'] += 1
        layers=set()
        for name in groups:
            shape,*bounds=name.split(':')
            if shape in micro and len(bounds)==2:
                layers.update(range(int(bounds[0])+1,int(bounds[1])))
        if layers:
            counts['plankton depth support'] += 1
        # Any existing depth or any intersecting school cell can screen out a gap.
        # Exclude even potential roaming schools, regardless of the floor threshold.
        cells = [str(j*256+i) for j in range(y*128//180,((y+1)*128-1)//180+1)
                 for i in range(x*256//360,((x+1)*256-1)//360+1)]
        if names & water or key in roaming or any(grid['cells'].get(c) for c in cells):
            continue
        counts['candidate gaps'] += 1
        if layers:
            counts['potential gaps with depth support'] += 1
            for band in (1,4,6,9):
                if band in layers: counts['depth bin '+str(band)] += 1
        if names & micro:
            counts['with plankton groups'] += 1
            for name in names & micro:
                counts[name] += 1
            lat,lon = y-89.5,x-179.5
            # Representative offshore patches for manual review.
            for a,b in [(40,-40),(-25,-130),(20,-150),(-30,85),(-55,10),(70,5)]:
                dist=(a-lat)**2+(b-lon)**2
                if dist<examples.get((a,b),(100,))[0]:
                    examples[a,b]=(dist,lat,lon,sorted(k for k in groups if k.split(':')[0] in micro)[:6])
print(counts)
for e in examples.values(): print(e)

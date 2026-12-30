"""Build a sparse OBIS presence index for registered seafloor illustrations."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlencode
import json, subprocess, re

source='https://api.obis.org/v3/occurrence/grid/4'
registry=Path('src/worlds/ocean/life/marineLife.js').read_text()
taxa=re.findall(r"^ \[(\d+),'([^']+)'[^\n]+$",registry,re.M)
def fetch(taxon):
    ident,name=taxon
    if name in ('Mesonychoteuthis hamiltoni','Atolla','Enhydra lutris'):return ident,[]
    url=source+'?'+urlencode(dict(scientificname=name))
    raw=subprocess.check_output(['curl','--retry','2','--max-time','35','-fsSL',url])
    keys=[]
    for f in json.loads(raw)['features']:
        if f['properties']['n']<2: continue
        x,y=f['geometry']['coordinates'][0][0]
        keys.append(round((y+90)*1024/180)*1024+round((x+180)*1024/360))
    print(name,len(keys),flush=True)
    return ident,keys

cells={}
with ThreadPoolExecutor(max_workers=3) as pool:
    for ident,keys in pool.map(fetch,taxa):
        for key in keys: cells.setdefault(key,[]).append(int(ident))
if cells:
    Path('assets/species/bottom-grid.json').write_text(json.dumps(dict(source=source,cells=cells),separators=(',',':')))

# Partition resident encounters separately from the global range lookup.
import gzip
if cells:
    blocks=[{} for _ in range(64)]
    for key,values in cells.items():
        blocks[key//131072*8+(key%1024)//128][key]=values
    for i,block in enumerate(blocks):
        payload=json.dumps(block,separators=(',',':')).encode()
        Path(f'assets/species/residents-{i}.bin').write_bytes(gzip.compress(payload,mtime=0))

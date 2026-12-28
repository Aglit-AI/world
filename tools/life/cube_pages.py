"""Derive lazy map and population pages from cube.py's private matched table.
One signed one-based cell code per identity and place. Negative values are
map-only. A positive value has independent/repeated evidence and a matching
model. Population pages are split by row count, never downloaded wholesale.
"""
import sys,json,gzip,os,collections
from pathlib import Path
import duckdb
from field_pages import read,put,supported,root
cache=Path(sys.argv[1]).expanduser()
os.chdir(cache)
db=duckdb.connect('occurrence.db',config={'threads':1,'memory_limit':'520MB'})
db.execute("set preserve_insertion_order=false")
# The one-degree bin containing (0, 0) mixes placeholder coordinates
# with genuine ocean sightings. The aggregate cannot separate them.
db.execute("create temp view usable as select * from joined where cell <> 32580")
old={}
for i in range(64):
    for r in read(f'animal-{i}.json'):old[r[0]]=r
for i in range(128):
    for stem in ('ref','field-ref'):
        for row,links in read(f'{stem}-{i}.bin').values():old[row[0]]=row
known={r[1]:r[0] for i in range(64) for r in read(f'fin-{i}.json')}
fish=dict(read('life-fish.json'))
def records(sql):
    cursor=db.execute(sql)
    while True:
        batch=cursor.fetchmany(8192)
        if not batch:return
        yield from batch

actors={}
buckets=[{} for _ in range(128)]
for num,name,shape,fam,order,form,en,es in records("""select num,species,shape,family,ord,form,en,es from taxa
        semi join (select num from usable where n>=5 and (repeated or observers>=3)) using(num)"""):
    if not supported(shape,order,fam,form):continue
    # Keep marine megafauna in the depth-aware marine system.
    if fam in ('Balaenopteridae','Eschrichtiidae','Delphinidae','Phocoenidae','Otariidae','Phocidae'):continue
    kind='plant' if shape=='Plantae' else 'bird' if shape=='Aves' else 'animal'
    row=old.get(num) or [num,name,en or '',es or '',kind,shape,fam,order,[],{'form':form} if form else {}]
    if row[1]!=name or row[5]!=shape:continue
    if shape=='Actinopterygii' and name in known and num>=10000000000:fish[num]=known[name]
    tr=row[9] or {}
    actors[num]=[name,shape,fam,order,tr.get('habitat') or '',tr.get('active') or [],form or '']
    buckets[num%128][num]=row
for i,b in enumerate(buckets):put(f'cube-actors-{i}.bin',b)
put('life-fish.json',sorted(fish.items()))
print('Supported identities',len(actors),flush=True)

# Each Journal request reads just one reverse lookup shard. Don't make any
# single creature pay for worldwide geometry or unrelated species metadata.
shard=-1
def saveRanges():
    if shard!=-1:put(f'cube-range-{shard}.bin',ranges)
mapped=encounters=0
for num,code,ready in records("""select num, cell, n>=5 and (observers>=3 or repeated)
      from usable order by num%512, num, cell"""):
    if shard!=num%512:
        saveRanges()
        shard=num%512;ranges={}
    mapped+=1
    ok=ready and num in actors
    if ok:encounters+=1
    ranges.setdefault(num,[]).append((code+1) if ok else -(code+1))
saveRanges()
print('Map links',mapped,'candidate links',encounters,flush=True)

# Store adjacent cells together. A location needs only its one numbered page.
index={};page={};length=0;part=0;counts={};last=None
def flush():
    if page:put(f'cube-area-{part}.bin',page)
for num,code,n in records("""select num,cell,n from usable where n>=5 and (observers>=3 or repeated) order by cell,num"""):
    if num not in actors:continue
    if code!=last:
        if length>=770:
            flush()
            part+=1;length=0;page={}
        last=code
        index[code]=part
        counts[code]=[0,0,0]
    name,cl,fam,order,habitat,active,form=actors[num]
    # 8 is the global cube source. Narrow surveys and local GBIF counts win
    # on overlap. Never infer a peak month from a partial monthly sample.
    page.setdefault(code,[]).append([num,name,cl,fam,order,habitat,active,n,None,None,8,form])
    counts[code][0 if cl=='Aves' else 1 if cl=='Plantae' else 2]+=1
    length+=1
flush()
# Dense indexed pages compress well. Zero means no additional placement data.
put('cube-index.bin',[index.get(c,-1)+1 for c in range(64800)])
print('Cells',len(index),'pages',part+1,flush=True)
put('cube-credits.json',dict(source='Maarten Trekels (2026). Global Biodiversity Data Cube at EQDGC Level 1, v2',
    doi='https://doi.org/10.5281/zenodo.18474988',licence='https://creativecommons.org/licenses/by/4.0/',
    gbif='https://doi.org/10.15468/dl.7q6xex',sample=json.load(open('groups-used.json')),
    changes='Sampled row groups, 1950–2025, collapsed to 1 degree. Excluded the ambiguous bin containing (0, 0). Selected unique same-family Catalogue of Life matches. Placement requires at least five 2016–2025 reports and multiple months or at least three observers in one source bin.'))

# Recover production group counts for overlapping cells using the exact same
# unique-ID policy as cellRows(). Keep original named labels if present.
overview=read('journal-coverage.bin')
zones={}
for code,(key,label,*_) in read('zones.json').items():
    c=int(code)
    rows=read(f'zone-{c}.bin')
    totals=[0,0,0]
    seen=set()
    if c in index:rows.extend(read(f'cube-area-{index[c]}.bin')[code])
    for num,name,cl,*_ in rows:
        if name in seen:continue
        seen.add(name)
        totals[0 if cl=='Aves' else 1 if cl=='Plantae' else 2]+=1
    zones[c]=[c,label,*totals]
for c,totals in counts.items():zones.setdefault(c,[c,'',*totals])
overview['zones']=[zones[c] for c in sorted(zones)]
put('journal-coverage.bin',overview)

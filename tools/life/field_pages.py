"""Join collected one-degree GBIF CC0 aggregates to World IDs, in both directions.
python3 tools/life/field_pages.py <private collection folder>
"""
from pathlib import Path
import gzip,json,re,sys
from collections import Counter, defaultdict

root=Path(__file__).resolve().parents[2]/'assets'/'species'
cache=Path(sys.argv[1]).expanduser()
def read(name):
    data=(root/name).read_bytes()
    return json.loads(gzip.decompress(data) if name.endswith('.bin') else data)
def put(name,value):
    data=json.dumps(value,separators=(',',':'),ensure_ascii=False).encode()
    if name.endswith('.bin'):data=gzip.compress(data,mtime=0)
    p=root/name
    if not p.exists() or p.read_bytes()!=data:
        tmp=p.with_suffix('.partial')
        tmp.write_bytes(data)
        tmp.replace(p)

def supported(shape,order,family,form):
    if not shape or not family:return False
    if shape=='Plantae':
        if not form or re.search('climb|epiphy|vine|aquatic|parasite|liana|hydro',form,re.I):return False
        if family in ('Hydrocharitaceae','Nymphaeaceae','Zosteraceae','Potamogetonaceae','Alismataceae','Lemnaceae','Haloragaceae','Ceratophyllaceae','Pontederiaceae','Typhaceae','Nelumbonaceae'):return False
    if shape=='Mammalia' and (order in ('Cetacea','Sirenia') or family in ('Ziphiidae','Physeteridae','Balaenidae','Monodontidae','Kogiidae','Trichechidae','Dugongidae','Iniidae','Pontoporiidae','Platanistidae')):return False
    return True

def build():
    directory=read('zones.json')
    source=defaultdict(dict)
    for p in sorted(cache.glob('[0-9]*-[16].json')):
        code,k=map(int,p.stem.split('-'))
        if not 1800<=code<63000:continue
        if str(code) in directory and directory[str(code)][2:]!=['field']:continue
        for label,count in json.loads(p.read_text()).items():
            # Never upgrade a genus, subspecies or ambiguous name to a species.
            m=re.match(r'^([A-Z][a-zA-Z-]+ [a-z][a-z-]+)(?=$| [A-Z(])',label)
            if not m or count<(5 if k==6 else 12):continue
            counts=source[('Plantae' if k==6 else 'Animalia',m[1])]
            counts[code]=max(count,counts.get(code,0))
    hits={}
    for i in range(len(read('life-index.bin')[1])):
        for entry in read(f'life-{i}.bin'):
            if len(entry)<3:continue
            key=(entry[2],entry[0])
            if key in source:hits[key]=None if key in hits else entry
    old={}
    for i in range(64):
        for r in read(f'animal-{i}.json'):old[r[0]]=r
    for i in range(128):
        for r,_ in read(f'ref-{i}.bin').values():old[r[0]]=r
    fish={r[1]:r[0] for i in range(64) for r in read(f'fin-{i}.json')}
    paired=dict(read('life-fish.json'))
    forward=defaultdict(list)
    reverse=[{} for _ in range(128)]
    groups=Counter()
    for key,entry in sorted(hits.items()):
        if not entry:continue
        name,cid,k,cl,order,family,shape,form,local,en,es=(entry+[None]*11)[:11]
        if not supported(shape,order,family,form):continue
        num=local or 10000000000+int(cid,36)
        kind='plant' if shape=='Plantae' else 'bird' if shape=='Aves' else 'animal'
        row=old.get(num) or [num,name,en or '',es or '',kind,shape,family,order,[],{'form':form} if form else {}]
        if row[1]!=name or row[5]!=shape:continue
        if shape=='Actinopterygii' and name in fish and num>=10000000000:paired[num]=fish[name]
        traits=row[9] or {}
        groups[shape]+=1
        links=[]
        for code,n in sorted(source[key].items()):
            links.append([code,1])
            forward[code].append([num,name,shape,family,order,traits.get('habitat') or '',traits.get('active') or [],n,None,None,1,form or ''])
        reverse[num%128][num]=[row,links]
    if not forward:raise ValueError('No matching cells')
    previous={int(key) for key,d in directory.items() if d[2:]==['field']}
    if previous-set(forward):raise ValueError('Missing previously published field input')
    for code,rows in forward.items():
        put(f'zone-{code}.bin',rows)
        directory[str(code)]=[code,'','field']
    for i,refs in enumerate(reverse):put(f'field-ref-{i}.bin',refs)
    put('life-fish.json',sorted(paired.items()))
    put('zones.json',directory)
    print('Cells',len(forward),'links',sum(map(len,forward.values())),'unique',sum(groups.values()),groups)
    print('Most diverse',sorted(((len(v),k) for k,v in forward.items()),reverse=True)[:8])

if __name__=='__main__':build()

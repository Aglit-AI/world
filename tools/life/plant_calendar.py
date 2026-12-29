"""Match regional herbs, shrubs and trees to the existing mapped candidate IDs.

python3 -B tools/life/plant_calendar.py PRIVATE_CACHE [--write-pages]
Only the explicit page-writing option writes the registered plant-only pages.
"""
import gzip,json,math,re,sys,hashlib,tempfile,os
from pathlib import Path
from collect_plant_calendar import assets,book,periods,query

cache=Path(sys.argv[1]).expanduser()
def read(name):
    raw=(assets/name).read_bytes()
    return json.loads(gzip.decompress(raw) if name.endswith('.bin') else raw)

def quarters(key):
    effort=[];counts={};bounded=[]
    for q in range(4):
        path=cache/f'{key}-{q}.json'
        if not path.exists():return None
        total,facets=json.loads(path.read_bytes())
        effort.append(total)
        bounded.append(len(facets)>=1000)
        for name,n in facets.items():
            # Do not promote genus, subspecies, hybrids or conflicting author strings.
            match=re.fullmatch(r"([A-Z][a-z-]+ [a-z][a-z-]+)(?: [(A-Z][^0-9]*)?",name)
            if not match or re.search(r'\b(?:subsp|var|ssp|f)\. |[×=]',name):continue
            counts.setdefault(match[1],{}).setdefault(name,[0]*4)[q]=n
    return effort,bounded,{s:next(iter(by.values())) for s,by in counts.items() if len(by)==1}

def curve(v,effort,bounded):
    n=sum(v);t=sum(effort)
    if n<24 or min(effort)<max(15,t*.04) or sum(i>0 for i in v)<2:return None
    if any(c and i==0 for i,c in zip(v,bounded)):return None
    # Reporting propensity only. No change to persistence, bloom or leaf loss.
    return [max(55,min(165,round(100*(x+24*e/t)/((n+24)*e/t)))) for x,e in zip(v,effort)]

def cell(y,x):return (math.floor(y)+90)*360+math.floor(x)+180
def neighbourhood(city):
    _,y,x,r,*_=city
    d=r/110;dx=d/math.cos(math.radians(y))
    for i in range(math.floor(y-d),math.floor(y+d)+1):
        for j in range(math.floor(x-dx),math.floor(x+dx)+1):
            yield cell(i,j)

def usable(row):
    return row[2]=='Plantae' and row[11] and not re.search('climb|epiphy|vine|aquatic|parasite|liana|hydro',row[11],re.I)

def gridrows(c):
    if str(c) in zones:yield from read(f'zone-{c}.bin')
    if directory[c]:yield from read(f'cube-area-{directory[c]-1}.bin')[str(c)]

def profile(key,city):
    region=regions[city[4]]
    plants={r[0]:r for r in read(f'survey-{key}.bin') if usable(r)}
    listing={(r[1],r[5]) for i in range(len(book['pages'][key]))
             for r in read(f'{key}-{i}-en.json') if r[3]=='plant'}
    local={num:r for num,r in plants.items() if (r[1],r[3]) in listing}
    # The additional Kew-only flora pages are a separate set of taxa. Select
    # only existing, mapped IDs with repeated GBIF reports near this city too.
    native={(r[1],r[2]) for i in range(len(book['pages']['flora-'+region]))
            for r in read(f'flora-{region}-{i}.json')}
    summary=quarters(key)
    calendar={};wider={};places={}
    if summary:
        totals,bounded,counts=summary
        for c in neighbourhood(city):
            for row in gridrows(c):
                if not usable(row) or row[0] in plants or (row[1],row[3]) not in native:continue
                v=counts.get(row[1])
                if not v or sum(v)<12 or sum(n>0 for n in v)<2:continue
                wider[row[0]]=row
                places.setdefault(row[0],set()).add(c)
        for num,row in {**local,**wider}.items():
            weights=curve(counts.get(row[1],[0]*4),totals,bounded)
            if weights and len(set(weights))>1:calendar[num]=weights
    # A bare zero marks a local match with neutral timing. The runtime still
    # requires a compatible, mounted row, its original area and suitable terrain.
    page={str(i):calendar.get(i,0) for i in sorted(local.keys()|wider.keys())}
    return page,local,wider,places,calendar

def encode(page):
    return gzip.compress(json.dumps(page,separators=(',',':')).encode(),mtime=0)

def save(path,data):
    if path.exists() and path.read_bytes()==data:return
    if path.exists():raise ValueError(f'Existing calendar differs, reconcile first: {path.name}')
    with tempfile.NamedTemporaryFile(dir=path.parent,prefix='.'+path.name,delete=False) as f:
        f.write(data);f.flush();os.fsync(f.fileno())
    p=Path(f.name);p.chmod(0o644)
    os.link(p,path);p.unlink()
    assert path.read_bytes()==data

def main():
    out={};stats={};allids=set();seasons=set();added=set()
    for key,city in zip(book['keys'],book['cities']):
        if key in ('tiputini','yasuni') or len(city)<5 or city[4] not in regions or not 10<city[3]<=50:continue
        page,local,wider,places,calendar=profile(key,city)
        out[key]=encode(page)
        allids.update(local);allids.update(wider);added.update(wider);seasons.update(calendar)
        stats[key]=dict(city=city,region=regions[city[4]],local=len(local),grid=len(wider),
            seasonal=len(calendar),bytes=len(out[key]),sha256=hashlib.sha256(out[key]).hexdigest(),
            inputs=[query(city,m) for m in periods],
            records=[[num,r[1],r[11],sorted(places.get(num,[])),calendar.get(num)] for num,r in {**local,**wider}.items()])
    print('Cities, identities, seasonal, extra regional, total bytes:',len(out),len(allids),len(seasons),len(added),sum(map(len,out.values())))
    print('Matched links, seasonal links, extra links:',*(sum(v[k] for v in stats.values()) for k in ('local','seasonal','grid')))
    print('Seasonal areas',sum(bool(v['seasonal']) for v in stats.values()))
    if '--write-pages' in sys.argv:
        # Never replace an earlier edition or ship an incomplete set of periods.
        for key,data in out.items():
            if quarters(key) is None:raise ValueError('Missing periods: '+key)
            dest=assets/f'plant-calendar-{key}.bin'
            if dest.exists() and dest.read_bytes()!=data:raise ValueError('Resolve edition: '+key)
        for key,data in out.items():save(assets/f'plant-calendar-{key}.bin',data)
    (cache/'roster.json').write_text(json.dumps(stats,separators=(',',':'),ensure_ascii=False))

if __name__=='__main__':
    regions={name:key for key,name in book['regions'].items()}
    zones=read('zones.json')
    directory=read('cube-index.bin')
    main()

"""Prepare the geographic layers for World Popular arrivals, one z14 cell per stop.
Run node tools/districts.mjs epicenters > /path/to/stops.json first.
Usage: python tools/popular-geography.py stops.json scratch-directory
Dependencies: pmtiles, requests, mapbox-vector-tile, Pillow. Scratch is private.
"""
import concurrent.futures as futures
import gzip, hashlib, io, json, math, sys, threading, time
from functools import lru_cache
from pathlib import Path
import requests
from PIL import Image
from pmtiles.reader import Reader, zxy_to_tileid
from mapbox_vector_tile.Mapbox import vector_tile_pb2 as mvt

streets='https://btrfs.openfreemap.com/areas/planet/20261227_080001_pt/tiles.pmtiles'
buildings='https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles/2026-12-16.0/buildings.pmtiles'
terrain='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/'
layers=set('building transportation transportation_name poi place water landcover park landuse water_name waterway mountain_peak aerodrome_label'.split())
fields=set('id is_underground min_height @geometry_source name height num_floors roof_shape facade_color facade_material roof_color roof_material @name roof_height'.split())
local=threading.local()
locks=[threading.Lock() for _ in range(2048)]

def tile(loc):
    lat,lon=loc
    return (int((lon+180)*16384/360)%16384, int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)*8192))

def atomic(p,b):
    tmp=p.with_name('.'+p.name+'.tmp')
    tmp.write_bytes(b)
    tmp.replace(p)

def request(url,span=None):
    if not hasattr(local,'session'):
        local.session=requests.Session()
        local.session.headers.update({'User-Agent':'AglitWorld/1.0 (https://world.aglit.ai)'})
    for i in range(3):
        try:
            headers={'Range':'bytes=%d-%d'%span} if span else {}
            with local.session.get(url,headers=headers,timeout=30,stream=True) as r:
                r.raise_for_status()
                if span:
                    assert r.status_code==206 and r.headers['Content-Range'].startswith('bytes %d-%d/'%span)
                b=r.content
                if span: assert len(b)==span[1]-span[0]+1
                return b
        except requests.RequestException as e:
            if i==2 or (e.response is not None and e.response.status_code<500):raise
            time.sleep(2**i)

def archive(url):
    @lru_cache(maxsize=128)
    def read(start,length):
        p=cache/(hashlib.sha256(url.encode()).hexdigest()[:16]+f'-{start}-{length}')
        with locks[hash(p)%len(locks)]:
            if not p.exists():atomic(p,request(url,(start,start+length-1)))
            return p.read_bytes()
    return Reader(read)

def compact(payload,kind):
    obj=mvt.tile.FromString(gzip.decompress(payload))
    for layer in list(obj.layers):
        if layer.name not in (layers if kind==0 else {'building'}):
            obj.layers.remove(layer)
            continue
        if kind==0:continue
        keys,values={},{}
        for f in layer.features:
            f.ClearField('id')
            tags=[]
            for k,v in zip(f.tags[::2],f.tags[1::2]):
                if layer.keys[k] in fields:
                    tags.extend([keys.setdefault(k,len(keys)),values.setdefault(v,len(values))])
            f.tags[:]=tags
        layer.keys[:]=[layer.keys[k] for k in keys]
        kept=[layer.values[v] for v in values]
        del layer.values[:]
        layer.values.extend(kept)
    return gzip.compress(obj.SerializeToString(),6,mtime=0)

def collect(job):
    kind,x,y=job
    out=cache/f'v1-{kind}-{x}-{y}'
    if out.exists():return
    try:
        if kind==2:
            b=request(terrain+f'{x}/{y}.png')
            with Image.open(io.BytesIO(b)) as im:
                assert im.size==(256,256) and im.format=='PNG'
                im.verify()
        else:
            data=archives[kind].get(14,x,y)
            b=compact(data,kind) if data else gzip.compress(b'',mtime=0)
        atomic(out,b)
    except Exception as e:print('missing',job,repr(e),flush=True)

# The checked-in index is the coverage ledger. Stable hash-named packs need
# no rewrite when a stop is added elsewhere. Never prune old release data here.
def existing(root):
    index=root/'src/worlds/earth/districts/popularGeographyIndex.js'
    old=index.read_text() if index.exists() else ''
    packs,cells=[json.loads(line.split('=',1)[1].rstrip(';')) for line in old.splitlines()
                 if line.startswith(('export const packs=','export const cells='))] if old else ([],{})
    return index,old,packs,cells

def key(x,y):
    return str(x+16384*y)

def publish(root,tiles,cache,inventory):
    index,old,packs,cells=inventory
    folder=root/'assets/geography'
    folder.mkdir(exist_ok=True)
    pending=bytearray()
    writes=[]
    pool=futures.ThreadPoolExecutor(4)
    def store(digest,pending):
        file=folder/(digest+'.bin')
        if not file.exists() or hashlib.sha256(file.read_bytes()).hexdigest()!=digest:
            atomic(file,pending)
            if hashlib.sha256(file.read_bytes()).hexdigest()!=digest:
                raise IOError('Geography verification failed')
    def flush():
        if not pending:return
        digest=hashlib.sha256(pending).hexdigest()
        if len(writes)>=6:writes.pop(0).result()
        writes.append(pool.submit(store,digest,bytes(pending)))
        packs.append(digest)
        pending.clear()
    for x,y in tiles:
        if key(x,y) in cells:continue
        parts=[(cache/f'v1-{k}-{x}-{y}').read_bytes() for k in range(3)]
        if len(pending)+sum(map(len,parts))>1500000:flush()
        cells[key(x,y)]=[len(packs),len(pending),*map(len,parts)]
        for b in parts:pending.extend(b)
    flush()
    pool.shutdown()
    for job in writes:job.result()
    text='// Generated by tools/popular-geography.py. Each record holds pack, offset and layer lengths.\n'
    for name,obj in [('packs',packs),('cells',cells)]:
        text+='export const '+name+'='+json.dumps(obj,separators=(',',':'))+';\n'
    if (index.read_text() if index.exists() else '')!=old:raise RuntimeError('Concurrent index edit')
    if text!=old:atomic(index,text.encode())
    print(len(packs),'packs',len(cells),'covered cells')

N=16384
def ring(cells):
    return {str((int(k)%N+i)%N+N*(int(k)//N+j)) for k in cells for i in (-1,0,1) for j in (-1,0,1) if 0<=int(k)//N+j<N}
def groups(keys,cache,packs,rows,save):
    batch=bytearray()
    def flush():
        if not batch:return
        digest=hashlib.sha256(batch).hexdigest()
        save(digest,bytes(batch))
        packs.append(digest)
        batch.clear()
    for key in sorted(keys,key=lambda k:zxy_to_tileid(14,int(k)%N,int(k)//N)):
        x,y=int(key)%N,int(key)//N
        slices=[(cache/f'v1-{kind}-{x}-{y}').read_bytes() for kind in range(2)]
        if len(batch)+sum(map(len,slices))>4500000:flush()
        rows[key]=[len(packs),len(batch),*map(len,slices)]
        for b in slices:batch.extend(b)
    flush()

# A new arrival can fall on an already covered neighboring tile. Promote the
# existing bytes locally, including valid empty layers, before consulting archives.
def reuse_neighbors(root,tiles,cache,cells):
    base=root/'src/worlds/earth/districts'
    def index(name):
        folder=root/'src/worlds/earth/geography' if name=='terrainLayers' else base
        source=(folder/(name+'.js')).read_text()
        return json.loads(source.split('const '+name+'=')[1].split(';')[0])
    neighbors=index('streetNeighbors')
    heights=index('terrainLayers')
    @lru_cache(maxsize=4)
    def read(h):
        b=(root/'assets/geography'/(h+'.bin')).read_bytes()
        if hashlib.sha256(b).hexdigest()!=h:raise IOError(h)
        return b
    for x,y in tiles:
        k=key(x,y)
        if k in cells:continue
        for data,row,layer in [(neighbors,neighbors['cells'].get(k),0),(heights,heights['extra'].get(k),2)]:
            if not row:continue
            if isinstance(row,str):
                payload=read(row)
                start=0
                sizes=[len(payload)]
            else:
                pack,start,*sizes=row
                payload=read(data['packs'][pack])
            for n,size in enumerate(sizes,layer):
                file=cache/f'v1-{n}-{x}-{y}'
                if not file.exists():
                    if start+size>len(payload):raise IOError(k)
                    atomic(file,payload[start:start+size])
                start+=size

def publish_neighbors(root,keys,cache):
    index=root/'src/worlds/earth/districts/streetNeighbors.js'
    old=index.read_text()
    data=json.loads(old.split('const streetNeighbors=')[1].split(';')[0])
    missing=keys-set(data['cells'])
    if not missing:return
    jobs=[(k,int(n)%N,int(n)//N) for n in missing for k in range(2)]
    with futures.ThreadPoolExecutor(8) as pool:
        list(pool.map(collect,jobs))
    def save(h,b):
        f=root/'assets/geography'/(h+'.bin')
        if not f.exists():atomic(f,b)
        if hashlib.sha256(f.read_bytes()).hexdigest()!=h:raise IOError(f)
    groups(missing,cache,data['packs'],data['cells'],save)
    if index.read_text()!=old:raise RuntimeError('Concurrent neighbor edit')
    atomic(index,('export const streetNeighbors='+json.dumps(data,separators=(',',':'))+';\n').encode())

if __name__=='__main__':
    cache=Path(sys.argv[2]);cache.mkdir(parents=True,exist_ok=True)
    archives=list(map(archive,[streets,buildings]))
    stops=json.loads(Path(sys.argv[1]).read_text())['anchors']
    tiles=sorted({tile(a['loc']) for a in stops},key=lambda p:zxy_to_tileid(14,*p))
    print(len(stops),'arrivals',len(tiles),'cells',flush=True)
    root=Path(__file__).resolve().parents[1]
    inventory=existing(root)
    reuse_neighbors(root,tiles,cache,inventory[-1])
    jobs=[(k,x,y) for x,y in tiles if key(x,y) not in inventory[-1] for k in range(3)]
    with futures.ThreadPoolExecutor(10) as pool:
        for i,_ in enumerate(pool.map(collect,jobs)):
            if i%150==0:print(i,flush=True)
    missing=[job for job in jobs if not (cache/('v1-%d-%d-%d'%job)).exists()]
    if missing:raise RuntimeError(f'{len(missing)} missing layers, rerun with the same scratch directory')
    publish(root,tiles,cache,inventory)
    cells=inventory[-1]
    publish_neighbors(root,ring(cells)-set(cells),cache)

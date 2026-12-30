"""Save Terrarium depth and contour tiles around registered arrivals.
Run with the same Python environment and arrival JSON as popular-geography.py.
"""
from pathlib import Path
import concurrent.futures as futures
import math,json,hashlib,sys,io,threading,time
from PIL import Image
import requests
from pmtiles.reader import zxy_to_tileid

def locations(stops):
    keys=set()
    def project(lat):
        return (1-math.asinh(math.tan(math.radians(max(-85.05112878,min(85.05112878,lat)))))/math.pi)/2
    for stop in stops:
        lat,lon=stop['loc']
        for z in range(4,10):
            n=1<<z
            # The dive grid spans +/-32 samples plus a bilinear border at z9.
            margin=32/1920 if z==9 else 0
            pad=1.5/256 if z==9 else 0
            for x in range(math.floor((lon+180-margin)*n/360-pad),1+math.floor((lon+180+margin)*n/360+pad)):
                for y in range(max(0,math.floor(project(lat+margin)*n-pad)),min(n,1+math.floor(project(lat-margin)*n+pad))):
                    keys.add((z,x%n,y))
    return sorted(keys,key=lambda t:zxy_to_tileid(*t))

def getdepth(keys,cache,data,store):
    cache.mkdir(exist_ok=True,parents=True)
    local=threading.local()
    def download(k):
        f=cache/k.replace('/','-')
        if f.exists():return f
        if not hasattr(local,'session'):local.session=requests.Session()
        for attempt in range(3):
            try:
                r=local.session.get('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+k+'.png',timeout=20)
                r.raise_for_status()
                im=Image.open(io.BytesIO(r.content))
                if im.format!='PNG' or im.size!=(256,256):raise ValueError(k)
                im.verify()
                tmp=f.with_suffix('.tmp')
                tmp.write_bytes(r.content)
                tmp.replace(f)
                return f
            except requests.RequestException:
                if attempt==2:raise
                time.sleep(2**attempt)
    block=bytearray()
    def flush():
        if not block:return
        digest=hashlib.sha256(block).hexdigest()
        store(digest,bytes(block))
        data['packs'].append(digest)
        block.clear()
    ids=['/'.join(map(str,k)) for k in keys]
    missing=[k for k in ids if k not in data['depth']]
    with futures.ThreadPoolExecutor(8) as pool:
        for k,f in zip(missing,pool.map(download,missing)):
            b=f.read_bytes()
            if len(block)+len(b)>4500000:flush()
            data['depth'][k]=[len(data['packs']),len(block),len(b)]
            block.extend(b)
    flush()

def main(root,stops,cache):
    src=root/'src/worlds/earth/districts/depthIndex.js'
    old=src.read_text() if src.exists() else ''
    data=json.loads(old.split('const depthIndex=')[1].split(';')[0]) if old else dict(packs=[],depth={})
    def atomic(f,b):
        tmp=f.with_name('.'+f.name+'.pending')
        with tmp.open('xb') as g:g.write(b)
        tmp.replace(f)
    def store(h,b):
        f=root/'assets/geography'/(h+'.bin')
        if not f.exists():atomic(f,b)
        if hashlib.sha256(f.read_bytes()).hexdigest()!=h:raise IOError(f)
    getdepth(locations(stops),cache/'depth-v1',data,store)
    new='export const depthIndex='+json.dumps(data,separators=(',',':'))+';\n'
    if (src.read_text() if src.exists() else '')!=old:raise RuntimeError('Concurrent depth edit')
    if new!=old:atomic(src,new.encode())
if __name__=='__main__':
    main(Path(__file__).resolve().parents[1],json.loads(Path(sys.argv[1]).read_text())['anchors'],Path(sys.argv[2]))

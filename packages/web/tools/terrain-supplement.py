"""Incrementally add missing terrain for the Popular 3x3 grid and water repairs.
Usage: python3 tools/terrain-supplement.py <scratch-directory>
Uses the same Python environment as popular-geography.py.
"""
import math, io, struct, json, time, requests, hashlib, sys, re
from PIL import Image
from pathlib import Path
from pmtiles.reader import zxy_to_tileid

N=16384
def source(i,j):
    lon=(i+.5)*360/N-180
    lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(j+.5)/N))))
    if 24<lat<46 and 123<lon<146:
        return f'https://cyberjapandata.gsi.go.jp/xyz/dem_png/14/{i}/{j}.png'
    if 8281<=i<=8317 and 5618<=j<=5654:
        h=1/128
        bbox=','.join(f'{v*40075016.68557849/N:.6f}' for v in [i-N/2-h,N/2-j-1-h,i+1-N/2+h,N/2-j+h])
        return 'https://data.geopf.fr/wms-r/wms?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES=&FORMAT=image/x-bil%3Bbits%3D32&CRS=EPSG:3857&WIDTH=130&HEIGHT=130&BBOX='+bbox
def check(b,url):
    if url.endswith('.png'):
        a=Image.open(io.BytesIO(b))
        if a.format!='PNG' or a.size!=(256,256):raise ValueError('invalid dimensions')
        return sum(t and (r,g,v)!=(128,0,0) for r,g,v,t in a.convert('RGBA').getdata())
    if not all(0<x<500 for x in struct.unpack('<16900f',b)):raise ValueError('invalid IGN heights')
    return 16900
def group(layers,paths,save):
    block=bytearray()
    def flush():
        if block:
            h=hashlib.sha256(block).hexdigest()
            save(h,bytes(block))
            layers['packs'].append(h)
            block.clear()
    for key in sorted(set().union(*paths.values()),key=lambda k:zxy_to_tileid(14,int(k)%16384,int(k)//16384)):
        for kind,source in paths.items():
            if key not in source or key in layers[kind]:continue
            b=source[key].read_bytes()
            if not b:
                if kind!='surveys':raise ValueError('Missing elevation')
                layers[kind][key]=None
                continue
            if len(block)+len(b)>6000000:flush()
            layers[kind][key]=[len(layers['packs']),len(block),len(b)]
            block.extend(b)
    flush()

def atomic(file,data):
    temp=file.with_name('.'+file.name+'.terrain-tmp')
    with temp.open('xb') as handle:handle.write(data)
    temp.replace(file)

def main():
    root=Path(__file__).resolve().parents[1]
    src=root/'src/worlds/earth/districts'
    index=root/'src/worlds/earth/geography/terrainLayers.js'
    old=index.read_text()
    layers=json.loads(old.split('terrainLayers=')[1].split(';')[0])
    cells=json.loads((src/'popularGeographyIndex.js').read_text().split('const cells=')[1].split(';')[0])
    keys={str((int(k)%N+i)%N+N*(int(k)//N+j)) for k in cells for i in (-1,0,1)
          for j in (-1,0,1) if 0<=int(k)//N+j<N}
    for x,y in re.findall(r"'(\d+)/(\d+)':\{level:",(root/'src/worlds/earth/water/waterRelief.js').read_text()):
        keys.add(str(int(x)+N*int(y)))
    keys.update(layers['extra'])
    paths={'extra':{},'surveys':{}}
    folder=Path(sys.argv[1])/'terrain-v1'
    folder.mkdir(exist_ok=True,parents=True)
    session=requests.Session()
    session.headers.update({'User-Agent':'AglitWorld/1.0 (https://world.aglit.ai)'})
    for k in sorted(keys):
        x,y=int(k)%N,int(k)//N
        for kind in paths:
            if k in layers[kind] or (kind=='extra' and k in cells):continue
            url=source(x,y) if kind=='surveys' else f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/{x}/{y}.png'
            if not url:continue
            f=folder/(kind+'-'+k)
            if not f.exists():
                if kind=='surveys':time.sleep(.5)
                r=session.get(url,timeout=30)
                if r.status_code==404 and 'gsi.go.jp/' in url:
                    data=b''
                else:
                    r.raise_for_status()
                    data=r.content
                    if not check(data,url):
                        if kind=='extra':raise ValueError('No global terrain')
                        data=b''
                atomic(f,data)
            cached=f.read_bytes()
            if cached:check(cached,url)
            paths[kind][k]=f
    def save(h,b):
        file=root/'assets/geography'/(h+'.bin')
        if not file.exists():atomic(file,b)
        if hashlib.sha256(file.read_bytes()).hexdigest()!=h:raise IOError(file)
    group(layers,paths,save)
    if index.read_text()!=old:raise RuntimeError('Concurrent terrain edit')
    text=old.split('terrainLayers=')[0]+'terrainLayers='+json.dumps(layers,separators=(',',':'))+';\n'
    if text!=old:atomic(index,text.encode())
    print(sum(map(len,paths.values())),'new terrain records')

if __name__=='__main__':main()

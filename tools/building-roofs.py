"""Sample only roof finishes from the game's public imagery providers. Keep no image files."""
from pathlib import Path
from PIL import Image, ImageDraw
import io, sys, json, math, os, statistics, subprocess, time, datetime

root = Path(__file__).resolve().parent/'_local/workspace/generated/coverage-v1'
compare='--compare' in sys.argv
for area in json.loads((root/'areas.json').read_text()):
    if compare and area['places'][0]['name'] not in sys.argv[2:]: continue
    f = root/(area['key']+'.json')
    if not f.exists():
        continue
    x, y = area['x'], area['y']
    lon = (x+.5)*360/16384-180
    lat = math.degrees(math.atan(math.sinh(math.pi*(1-2*(y+.5)/16384))))
    size = 40075016.68557849/16384
    left, top = (x-8192)*size, (8192-y)*size
    bbox = ','.join(str(round(v,3)) for v in [left,top-size,left+size,top])
    if 24<lat<50 and -125<lon<-66:
        provider='USGS'
        urls=[f'https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/16/{y*4+j}/{x*4+i}' for i,j in [(1,1),(2,1),(1,2),(2,2)]]
    elif 41<lat<51.2 and -5.2<lon<9.7 and area['places'][0]['name'] in ['Paris','Marseille','Lyon']:
        provider='IGN'
        urls=['https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:3857&BBOX='+bbox+'&WIDTH=1536&HEIGHT=1536&FORMAT=image/jpeg']
    elif area['places'][0]['name'] in ['Tokyo','Osaka','Kyoto']:
        provider='GSI'
        urls=[f'https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/16/{x*4+i%4}/{y*4+i//4}.jpg' for i in range(16)]
    else:
        continue
    data=json.loads(f.read_text())
    if not compare and data.get('imagery'):
        # A measured roof finish never turns the layout into a Tier 2 plan.
        dirty=False
        for b in data['buildings']:
            if 'roof' not in b: continue
            if 'baseTier' in b and b.get('coverageTier')==2:
                b['coverageTier']=b.pop('baseTier')
                dirty=True
            if 'scope' not in b['roof']:
                b['roof']['scope']='roof colour'
                dirty=True
        if dirty:
            draft=f.with_suffix(f'.{os.getpid()}.tmp')
            with draft.open('x') as out: json.dump(data,out,separators=(',',':'))
            os.chmod(draft,0o600)
            os.replace(draft,f)
        continue
    if '--migrate' in sys.argv: continue
    try:
        used=[]
        image=Image.new('RGBA' if compare else 'RGB',(1024,1024))
        for i,url in enumerate(urls):
            time.sleep(.2)
            try:
                raw=subprocess.check_output(['curl','-fsSL','--max-time','8',url])
            except subprocess.CalledProcessError:
                continue
            used.append(url)
            patch=Image.open(io.BytesIO(raw)).convert('RGB')
            if provider=='USGS':
                if patch.size!=(256,256): raise ValueError('Unexpected USGS tile')

                image.paste(patch,((1+i%2)*256,(1+i//2)*256))
            elif provider=='GSI':

                image.paste(patch,(i%4*256,i//4*256))
            else:
                image=patch
        if not used: continue
        if image.width!=image.height or image.width<1024: raise ValueError('Unexpected size')
        scale=image.width/data['span']/10
        if provider=='USGS' and max(b-a for a,b in image.crop((256,256,768,768)).getextrema())<40:
            raise ValueError('Blank USGS data')
        if max(b-a for a,b in image.getextrema())<40: raise ValueError('Blank tile')
        if compare:
            head=json.dumps(dict(key=area['key'],source=provider,sources=used,w=image.width))
            subprocess.run(['node',str(Path(__file__).with_name('building-aerial.mjs'))],
                input=(head+'\n').encode()+image.convert('RGBA').tobytes(),check=True)
            continue
        count=0
        for b in data['buildings']:
            rings=[[(round(x*scale),round(y*scale)) for x,y in r] for r in b['path']]
            xs,ys=zip(*rings[0])
            x0,y0=min(xs),min(ys)
            w,h=max(xs)-x0+1,max(ys)-y0+1
            if provider=='USGS' and (x0<256 or y0<256 or max(xs)>=768 or max(ys)>=768): continue
            if w<5 or h<5: continue
            mask=Image.new('L',(w,h))
            pen=ImageDraw.Draw(mask)
            for j,ring in enumerate(rings):
                pen.polygon([(x-x0,y-y0) for x,y in ring],fill=0 if j else 255,outline=0,width=2)
            colors=[]
            step=max(1,int(math.sqrt(w*h/120)))
            for a in range(1,w-1,step):
                for c in range(1,h-1,step):
                    if not mask.getpixel((a,c)): continue
                    r,g,k=image.getpixel((x0+a,y0+c))
                    if 30<(r+2*g+k)/4<236 and not (g>r*1.12 and g>k*1.14): colors.append((r,g,k))
            if len(colors)<9: continue
            b['roof']={'rgb':[round(statistics.median(ch)) for ch in zip(*colors)],'samples':len(colors),'coverageTier':2,'scope':'roof colour'}
            count+=1
        if count:
            data['imagery']={'provider':provider,'urls':used,'scope':'roof colour only','retrieved':datetime.date.today().isoformat()}
            temp=f.with_suffix(f'.{os.getpid()}.tmp')
            with temp.open('x') as out: json.dump(data,out,separators=(',',':'))
            os.chmod(temp,0o600)
            os.replace(temp,f)
        print(area['places'][0]['name'],count,flush=True)
    except (ValueError,OSError,subprocess.CalledProcessError) as error:
        print(area['key'],str(error)[:65],flush=True)

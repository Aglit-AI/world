"""Screen offshore cell centres. Run at World root with Pillow, no game runtime."""
import gzip, json, math, re
from pathlib import Path
from collections import Counter
from urllib.request import urlopen
from io import BytesIO
from PIL import Image

root=Path('assets/species')
def read(name):
    return json.loads(gzip.decompress((root/(name+'.bin')).read_bytes()))

source=Path('src/worlds/ocean/life/seaCatalog.js').read_text().split('const profiles={')[1].split('};')[0]
water={key for key,value in re.findall(r'(\w+):\[([^\]]+)\]',source) if "'water'" in value}
grid=json.loads((root/'shoal-grid.json').read_text())
roam=read('roaming-schools')
tiles={}
def offshore(lat,lon):
    x=(lon+180)/360*4
    y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)*2
    tile=f'{int(x)}/{int(y)}'
    if tile not in tiles:
        with urlopen('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/2/'+tile+'.png',timeout=25) as f:
            tiles[tile]=Image.open(BytesIO(f.read())).convert('RGBA')
    r,g,b,a=tiles[tile].getpixel((int(x*256)%256,int(y*256)%256))
    return bool(a and 32768-r*256-g-b/256>500)
counts=Counter()
types=Counter()
orders=Counter()
book=[]
for i in range((read('sea-index')[0]+511)//512):
    book.extend(read('sea-'+str(i)))
birdSource=Path('src/wildlife/seabirds.js').read_text()
birdRows={int(i) for i,a in re.findall(r'\[(\d+),\[(\d+),',birdSource) if book[int(i)][1]==int(a)}
air={}
gaps=set()
krill=set()
blank=set()
for i in range(512):
    page=read('sea-cell-'+str(i))
    for c in range(i,64800,512):
        y,x=divmod(c,360)
        lat,lon=y-89.5,x-179.5
        if abs(lat)>85 or not offshore(lat,lon):continue
        counts['offshore centres']+=1
        groups=page.get(str(c),{})
        school=str(int((lat+90)*128/180)*256+int((lon+180)*256/360))
        if grid['cells'].get(school) or str(c) in roam:continue
        shapes={k.split(':')[0] for k in groups}
        if water & shapes:continue
        counts['no swimmer candidate']+=1
        if not groups:counts['unindexed']+=1
        types.update(shapes)
        orders.update({book[j][5] for k,ids in groups.items() if k for j in ids})
        gaps.add(c)
        birds=[book[j][0] for k,ids in groups.items() if k.startswith('bird') for j in ids if j in birdRows]
        if birds:air[c]=birds
        if not groups:blank.add(c)
        if any(book[j][5]=='Euphausiacea' and not book[j][0].startswith('Bentheuphausia ') and book[j][11] and book[j][11][0]>=5
               for k,ids in groups.items() if k.startswith('shrimp:') for j in ids):krill.add(c)
print(counts,types.most_common(30),orders.most_common(22))

records=read('offshore-records')
points={}
for k,ids in records.items():
    y,x=divmod(int(k),1024)
    lat=(y+.5)*180/1024-90
    lon=(x+.5)*360/1024-180
    c=int(lat+90)*360+int(lon+180)
    if c not in gaps or not offshore(lat,lon):continue
    for i in ids:
        name=book[i][0]
        points.setdefault(c,{}).setdefault(name,(lat,lon,book[i][11]))
print('Fine cells with repeated reports in candidate gap areas, grouped by 1-degree cell:',len(points))
for name in sorted({name for d in points.values() for name in d}):
    matches=[d[name] for d in points.values() if name in d]
    print(name,len(matches),matches[0])

print('Originally shrimp, eligible krill',len(krill),'union',len(krill|points.keys()),'previously unindexed',len(blank&points.keys()))
for c in sorted(points.keys()-krill)[:6]: print('new',c,points[c])

# Optional, reproducible review list. Fine evidence may cover only part of a cell.
import csv,sys
if '--csv' in sys.argv:
    with open(sys.argv[sys.argv.index('--csv')+1],'w',newline='') as output:
        writer=csv.writer(output)
        writer.writerow(['cell','center_lat','center_lon','previously_indexed','depth_supported_krill','fine_obis_species','example_fine_lat','example_fine_lon','surface_birds','status'])
        for c in sorted(gaps):
            y,x=divmod(c,360)
            fine=points.get(c,{})
            lat,lon,_=next(iter(fine.values()),('','',''))
            writer.writerow([c,y-89.5,x-179.5,c not in blank,c in krill,' | '.join(sorted(fine)),lat,lon,' | '.join(sorted(air.get(c,[]))),
                             'new candidate' if c in krill or fine else 'no catalog cell' if c in blank else 'no swimmer candidate'])

print('Supported birds',len(birdRows),'in gap areas',len(air))
for species in ['Diomedea exulans','Sterna paradisaea','Oceanites oceanicus','Puffinus griseus','Rissa tridactyla']:
    matches=[c for c,b in air.items() if b==[species]]
    if matches:
        y,x=divmod(matches[len(matches)//2],360)
        print(species,len(matches),y-89.5,x-179.5)

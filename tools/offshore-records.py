"""Rebuild the optional World offshore supplement after marine-catalog.py.
OBIS (IOC-UNESCO), aggregate presence since 2000. No record-level data.
"""
import gzip,json,subprocess,urllib.parse
from pathlib import Path
from collections import defaultdict
root=Path('assets/species')
def read(name):
    return json.loads(gzip.decompress((root/(name+'.bin')).read_bytes()))
book=[]
for p in range((read('sea-index')[0]+511)//512):
    book.extend(read('sea-'+str(p)))
names=['Euphausia superba','Euphausia pacifica','Thysanoessa macrura','Meganyctiphanes norvegica',
       'Thysanoessa inermis','Thysanoessa longicaudata','Euphausia frigida','Euphausia vallentini',
       'Prionace glauca','Isurus oxyrinchus','Thunnus alalunga','Thunnus obesus','Katsuwonus pelamis']
krill=[i for i,r in enumerate(book) if r[5]=='Euphausiacea' and not r[0].startswith('Bentheuphausia ')]
cells=defaultdict(list)
for name in names:
    matches=[i for i,r in enumerate(book) if r[0]==name and r[11] and r[11][0]>=5]
    if len(matches)!=1:continue
    i=matches[0]
    params=urllib.parse.urlencode({'scientificname':name,'startdate':'2000-01-01'})
    url='https://api.obis.org/v3/occurrence/grid/4?'+params
    data=json.loads(subprocess.check_output(['curl','-fsSL','--max-time','35','--retry','1',url]))
    hits=0
    for f in data['features']:
        if f['properties']['n']<2:continue
        polygon=f['geometry']['coordinates'][0]
        x,y=map(min,zip(*polygon))
        k=round((y+90)*1024/180)*1024+round((x+180)*1024/360)%1024
        cells[k].append(i)
        hits+=1
    print(name,i,book[i][7],hits,flush=True)
if not cells: raise ValueError('No observations')
def save(path,data):
    (root/path).write_bytes(gzip.compress(json.dumps(data,sort_keys=True,separators=(',',':')).encode(),mtime=0))
save('offshore-records.bin',cells)
Path('src/wildlife/krillIndex.js').write_text('// Generated with tools/offshore-records.py for this sea catalogue edition.\nexport const krillIndex=new Set('+json.dumps(krill)+');\n')

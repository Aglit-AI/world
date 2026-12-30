"""Build sparse OBIS geohash-3 presence cells and sampled depth bands."""
import glob,json,subprocess,urllib.parse,time
from pathlib import Path
def query(path,**kwargs):
 url='https://api.obis.org/v3/occurrence'+path+'?'+urllib.parse.urlencode(kwargs)
 return json.loads(subprocess.check_output(['curl','--retry','1','-fsSL','--max-time','22',url]))
sizes={'Thunnus':1.15,'Katsuwonus':.6,'Sardinops':.25,'Engraulis':.16,'Hypomesus':.17,'Spirinchus':.14,'Osmerus':.17,'Allosmerus':.17,'Scomber':.33,'Trachurus':.34,'Mallotus':.17,'Clupea':.27,'Sardina':.22}
rows=[];cells={}
from concurrent.futures import ThreadPoolExecutor
executor=ThreadPoolExecutor(max_workers=3)
jobs=[]
for path in sorted(glob.glob('assets/species/fin-[0-9]*.json')):
 for id,name,en,es,_,cl,fam,*tail in json.load(open(path)):
  genus=name.split()[0]
  if genus not in sizes or name in ['Hypomesus transpacificus','Hypomesus nipponensis','Hypomesus olidus']:continue
  jobs.append((id,name,en,es,fam,genus))
def read(job):
 id,name,en,es,fam,genus=job
 try:
   geo=query('/grid/3',scientificname=name)
   if not geo.get('features'):return
   pts=query('',scientificname=name,fields='depth,minimumDepthInMeters,maximumDepthInMeters',startdepth=0,size=1500)['results']
   d=sorted(v['depth'] for v in pts if isinstance(v.get('depth'),(int,float)) and 0<v['depth']<2000 and v.get('minimumDepthInMeters')==v.get('maximumDepthInMeters'))
   sample=[d[len(d)//20],d[len(d)*19//20],len(d)] if len(d)>=5 and len(set(d))>1 else None
   if not sample:return
   return geo,sample
 except Exception as error:print(name,error,flush=True)
for job,result in zip(jobs,executor.map(read,jobs)):
   if not result:continue
   id,name,en,es,fam,genus=job
   geo,sample=result
   idx=len(rows)
   color={'Scombridae':'#34649a','Osmeridae':'#adc5ac','Engraulidae':'#80bac6'}.get(fam,'#6096b5')
   rows.append(dict(id=id,species=name,name=en or name,es=es,family=fam,color=color,length=sizes[genus],sample=sample))
   for f in geo['features']:
    x,y=f['geometry']['coordinates'][0][0]
    key=round((y+90)*128/180)*256+round((x+180)*256/360)
    cells.setdefault(key,[]).append(idx)
   print(name,len(geo['features']),sample,flush=True)
if rows:
 Path('assets/species/shoal-grid.json').write_text(json.dumps(dict(source='OBIS https://api.obis.org/v3/occurrence/grid/3',rows=rows,cells=cells),separators=(',',':')))

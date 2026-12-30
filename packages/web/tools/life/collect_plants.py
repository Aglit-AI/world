"""Summarize the GBIF occurrence search API. Only aggregate facets, no point records."""
from pathlib import Path
import json,sys,time,threading,subprocess,urllib.parse,re,concurrent.futures
root='https://api.gbif.org/v1/occurrence/search?'
cache=Path('flora')
cache.mkdir(exist_ok=True)
lock=threading.Lock()
start=0
def collect(key,period):
 global start
 target=cache/(key+'_'+str(period)+'.json')
 if target.exists():return
 y,x=map(int,key.split('_'))
 def span(bottom):return '%s,%.8f'%(bottom,bottom+1-1e-8)
 months=((12,1,2),(3,4,5),(6,7,8),(9,10,11))[period]
 opts=dict(decimalLatitude=span(y),decimalLongitude=span(x),license='CC0_1_0',basisOfRecord='HUMAN_OBSERVATION',hasGeospatialIssue='false',occurrenceStatus='PRESENT',coordinateUncertaintyInMeters='0,10000',year='2016,2025',kingdomKey=6,limit=0,facet='scientificName',facetLimit=1000)
 addr=root+urllib.parse.urlencode(opts,doseq=True,safe=',')
 for attempt in range(3):
  with lock:
   time.sleep(max(0,start-time.monotonic()))
   start=time.monotonic()+.52
  r=subprocess.run(['curl','-sS','--compressed','--max-time','25','-w','\n%{http_code}',addr],capture_output=True)
  raw,_,status=r.stdout.rpartition(b'\n')
  if status==b'200':
   j=json.loads(raw)
   rows=j['facets'][0]['counts'] if j.get('facets') else []
   counts={item['name']:item['count'] for item in rows}
   target.write_text(json.dumps([j['count'],counts],separators=(',',':')))
   return
  if status==b'429':
   with lock:start=time.monotonic()+60
  print('HTTP',status,key,period,flush=True)
  if status in (b'403',b'400'):return
  time.sleep(5*(1+attempt))
if __name__=='__main__':
 cells=json.load(open('cells.json'))
 with concurrent.futures.ThreadPoolExecutor(3) as pool:
  jobs=[pool.submit(collect,k,m) for k in cells for m in range(1)]
  for i,j in enumerate(jobs):
   j.result()
   if i%60==59:print('Processed',i+1,flush=True)

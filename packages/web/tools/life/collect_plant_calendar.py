"""Refresh optional plant reporting weights on the existing World survey circles.
Use a private cache directory. Only GBIF aggregate counts are requested.
"""
import json,sys,subprocess,time,threading,concurrent.futures
from pathlib import Path
from math import cos,radians
from urllib.parse import urlencode

assets=Path(__file__).resolve().parents[2]/'assets'/'species'
book=json.loads((assets/'index.json').read_bytes())
# These use the same quarter centres as wildlife/activity.js. Do not flip
# for the southern hemisphere. The counts already reflect local seasons.
periods=((12,1,2),(3,4,5),(6,7,8),(9,10,11))
endpoint='https://api.gbif.org/v1/occurrence/search?'
def query(city,months):
    _,lat,lon,r,*_=city
    # Restrict the observation window to a square inside the local survey.
    # Leave margin for coordinate uncertainty and the projection.
    d=(r-2)*.69/111.32
    dx=d/cos(radians(lat))
    def span(a,b):return f'{a-b:.6f},{a+b:.6f}'
    args=dict(decimalLatitude=span(lat,d),decimalLongitude=span(lon,dx),
        license='CC0_1_0',basisOfRecord='HUMAN_OBSERVATION',hasGeospatialIssue='false',
        occurrenceStatus='PRESENT',coordinateUncertaintyInMeters='0,2000',
        year='2016,2025',kingdomKey=6,limit=0,facet='scientificName',facetLimit=1000,month=months)
    return endpoint+urlencode(args,doseq=True,safe=',')

def collect(cache):
    cache.mkdir(parents=True,exist_ok=True)
    lock=threading.Lock()
    next_call=0
    def fetch(pair):
        nonlocal next_call
        i,quarter=pair
        key=book['keys'][i]
        path=cache/f'{key}-{quarter}.json'
        if path.exists():return
        url=query(book['cities'][i],periods[quarter])
        with lock:
            time.sleep(max(0,next_call-time.monotonic()))
            next_call=time.monotonic()+.85
        result=subprocess.run(['curl','-sS','--compressed','-A','WorldPlantCalendar/1.0 (offline aggregate refresh)',
            '--max-time','22','-w','\n%{http_code}',url],capture_output=True)
        raw,_,status=result.stdout.rpartition(b'\n')
        if status==b'429':
            with lock:next_call=time.monotonic()+90
        if status!=b'200':
            print('Deferred',key,quarter,status,flush=True)
            return
        reply=json.loads(raw)
        values=next((f['counts'] for f in reply['facets'] if f['field']=='SCIENTIFIC_NAME'),[])
        if reply['count'] and not values:return
        tmp=path.with_suffix('.part')
        tmp.write_text(json.dumps([reply['count'],{a['name']:a['count'] for a in values}],ensure_ascii=False))
        tmp.replace(path)
        if quarter==3:print(key,flush=True)
    cities=[i for i,c in enumerate(book['cities']) if len(c)>4 and c[4] in book['regions'].values() and 10<c[3]<=50]
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        list(pool.map(fetch,((i,q) for i in cities for q in range(4))))

if __name__=='__main__':
    collect(Path(sys.argv[1]).expanduser())

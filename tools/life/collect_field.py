"""Refresh a bounded, stratified sample of missing one-degree destination cells.
Only aggregated CC0 counts. No individual observations, dates or user positions.
"""
from pathlib import Path
from urllib.parse import urlencode
import gzip, json, subprocess, sys, time, random
from concurrent.futures import ThreadPoolExecutor
from threading import Lock

assets=Path(__file__).resolve().parents[2]/'assets'/'species'
cache=Path(sys.argv[1]).expanduser()
cache.mkdir(parents=True,exist_ok=True)
lock=Lock()
next_call=0

def targets():
    # Use the existing distribution of common birds as a sampling frame,
    # never as evidence of another species or proof of terrestrial habitat.
    coverage=json.load(gzip.open(assets/'journal-coverage.bin'))
    occupied={int(code) for code,record in json.loads((assets/'zones.json').read_text()).items() if record[2:]!=['field']}
    selected={}
    for i,n in enumerate(coverage['birds']):
        if n<3:continue
        lat=int((i//256+.5)*360/256)-90
        lon=int((i%256+.5)*360/256)-180
        code=(lat+90)*360+lon+180
        if code in occupied or abs(lat)>80:continue
        region=(lat//9,lon//9)
        selected[region]=max(selected.get(region,(0,0)),(n,code))
    cells=[item[1] for item in sorted(selected.values(),reverse=True)]
    # Include multiple continents and remote islands across the full pass.
    top=cells[:140]
    tail=cells[140:]
    random.Random(413).shuffle(tail)
    cells=top+tail[:90]
    random.Random(807).shuffle(cells)
    return cells

def collect(pair):
    global next_call
    cell,k=pair
    dest=cache/f'{cell}-{k}.json'
    if dest.exists():return
    y,x=cell//360-90,cell%360-180
    opts=dict(decimalLatitude=f'{y},{y+1-1e-8:.8f}',decimalLongitude=f'{x},{x+1-1e-8:.8f}',
              license='CC0_1_0',basisOfRecord='HUMAN_OBSERVATION',hasGeospatialIssue='false',
              occurrenceStatus='PRESENT',coordinateUncertaintyInMeters='0,10000',year='2016,2025',
              kingdomKey=k,limit=0,facet='scientificName',facetLimit=1000)
    url='https://api.gbif.org/v1/occurrence/search?'+urlencode(opts,safe=',')
    with lock:
        time.sleep(max(0,next_call-time.monotonic()))
        next_call=time.monotonic()+.72
    r=subprocess.run(['curl','--compressed','-sS','-A','WorldFieldAtlas/1.0 (offline aggregate refresh)',
                      '--max-time','24','-w','\n%{http_code}',url],capture_output=True)
    raw,_,status=r.stdout.rpartition(b'\n')
    if status==b'429':
        with lock:next_call=time.monotonic()+90
    if status!=b'200':
        print('Deferred',cell,k,status,flush=True)
        return
    data=json.loads(raw)
    counts={entry['name']:entry['count'] for facet in data['facets'] if facet['field']=='SCIENTIFIC_NAME'
            for entry in facet['counts'] if entry['count']>=(5 if k==6 else 12)}
    tmp=dest.with_suffix('.tmp')
    tmp.write_text(json.dumps(counts,separators=(',',':')))
    tmp.replace(dest)

if __name__=='__main__':
    cells=targets()
    print('Candidate cells',len(cells),flush=True)
    with ThreadPoolExecutor(3) as pool:
        for i,_ in enumerate(pool.map(collect,[(c,k) for c in cells for k in (1,6)])):
            if i%40==39:print(i+1,flush=True)

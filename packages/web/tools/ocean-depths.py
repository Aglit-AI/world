"""Summarize sampled OBIS depths offline. Do not interpret as preferred depth or limits."""
import glob,json,subprocess,urllib.parse,time,sys,os
from pathlib import Path
base=Path('src/worlds/earth/districts/dives')
cache=Path(sys.argv[1])
names={s['species'] for f in base.glob('[a-z]*.json') for k in ['schools','pool'] for s in json.load(open(f)).get(k,[])}
for name in sorted(names):
    path=cache/(name+'.depth')
    if path.exists():continue
    url='https://api.obis.org/v3/occurrence?'+urllib.parse.urlencode(dict(scientificname=name,fields='depth,minimumDepthInMeters,maximumDepthInMeters',startdepth=0,size=1500))
    try:
        r=json.loads(subprocess.check_output(['curl','-fsSL','--max-time','10',url]))['results']
        d=sorted(v['depth'] for v in r if isinstance(v.get('depth'),(int,float)) and 0<v['depth']<2000 and v.get('minimumDepthInMeters')==v.get('maximumDepthInMeters'))
        path.write_text(json.dumps(d))
    except Exception as e:print(name,e)
    time.sleep(.25)
for f in base.glob('[a-z]*.json'):
    data=json.load(open(f))
    for s in data['schools']+data.get('pool',[]):
        path=cache/(s['species']+'.depth')
        if not path.exists():continue
        d=json.load(open(path))
        if len(d)>=5 and len(set(d))>1:
            s['sample']=[d[len(d)//20],d[len(d)*19//20],len(d)]
    f.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')

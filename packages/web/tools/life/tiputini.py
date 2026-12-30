"""Refresh Amazon survey circles from the project root.
Run python3 tools/life/tiputini.py PRIVATE_CACHE. Only publish aggregated
counts and exact catalogue matches. Never commit the API cache.
"""
from pathlib import Path
from collections import Counter, defaultdict
from urllib.parse import urlencode
from urllib.request import urlopen
import gzip, json, math, re, sys, time

out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
def get(key,url):
 p=out/(key+'.json')
 if p.exists():return json.loads(p.read_text())
 for attempt in range(4):
  time.sleep(1.2+attempt*3)
  try:
   d=json.load(urlopen(url,timeout=50));p.write_text(json.dumps(d));return d
  except Exception as ex:print(key,ex,flush=True)
 raise ValueError(key)
for radius in [5,40]:
 for page in range(1,20):
  opts=dict(lat=-.625,lng=-76.161,radius=radius,quality_grade='research',rank='species',per_page=500,page=page,verifiable='true')
  d=get(f'inat-{radius}-{page}','https://api.inaturalist.org/v1/observations/species_counts?'+urlencode(opts))
  print(radius,page,d['total_results'],len(d['results']),flush=True)
  if page*500>=d['total_results']:break
for radius in [5,40]:
 pts=[(-76.161+radius/111.33*math.cos(j*math.pi/12),-.625+radius/111.33*math.sin(j*math.pi/12)) for j in range(24)]
 for kingdom in [6,1]:
  for offset in range(0,30000,1000):
   opts=dict(geometry='POLYGON(('+','.join('%.6f %.6f'%p for p in pts+[pts[0]])+'))',kingdomKey=kingdom,hasGeospatialIssue='false',occurrenceStatus='PRESENT',license='CC0_1_0',limit=0,facet='scientificName',facetLimit=1000,facetOffset=offset,year='1990,2026',taxonRank='SPECIES')
   d=get(f'gbif-{radius}-{kingdom}-{offset}','https://api.gbif.org/v1/occurrence/search?'+urlencode(opts))
   rows=d['facets'][0]['counts']
   print(radius,kingdom,offset,d['count'],len(rows),flush=True)
   if len(rows)<1000:break

# Locale-specific labels are display only. A second language never
# contributes extra observations or changes encounter eligibility.
labels={}
for lang in ['en','es']:
 for page in range(1,20):
  opts=dict(lat=-.625,lng=-76.161,radius=40,quality_grade='research',rank='species',
            per_page=500,page=page,verifiable='true',locale=lang)
  d=get(f'labels-{lang}-{page}','https://api.inaturalist.org/v1/observations/species_counts?'+urlencode(opts))
  for item in d['results']:
   t=item['taxon']
   if t.get('preferred_common_name') and t.get('is_active'):
    labels[t['name'],lang]=t['preferred_common_name']
  if page*500>=d['total_results']:break

cache=Path(sys.argv[1])
root=Path('assets/species')
def read(p):
 return json.loads(gzip.decompress(p.read_bytes()) if p.suffix=='.bin' else p.read_bytes())
evidence=defaultdict(dict)
for radius in [5,40]:
 for p in sorted(cache.glob(f'inat-{radius}-*.json')):
  for r in read(p)['results']:
   t=r['taxon']
   if t['rank']!='species' or t['extinct'] or not t['is_active'] or t.get('provisional'):continue
   k='Animalia' if 1 in t['ancestor_ids'] else 'Plantae' if 47126 in t['ancestor_ids'] else None
   if k:evidence[k,t['name']][radius,'inat']=r['count']
 for p in sorted(cache.glob(f'gbif-{radius}-*.json')):
  k='Plantae' if p.stem.split('-')[2]=='6' else 'Animalia'
  for r in read(p)['facets'][0]['counts']:
   m=re.match(r'^([A-Z][a-zA-Z-]+ [a-z][a-z-]+)(?=$| [A-Z(])',r['name'])
   if m:
    ev=evidence[k,m[1]]
    ev[radius,'gbif']=max(ev.get((radius,'gbif'),0),r['count'])
hits={}
for i in range(len(read(root/'life-index.bin')[1])):
 for r in read(root/f'life-{i}.bin'):
  if len(r)>2 and (r[2],r[0]) in evidence:
   key=(r[2],r[0])
   hits[key]=None if key in hits else (r+[None]*11)[:11]
flora={r[1]:r for p in root.glob('flora-ECU-*.json') for r in read(p)}
old={r[1]:r for p in root.glob('animal-*.json') for r in read(p)}
# Existing local IDs win over Catalogue of Life IDs only on an exact name.
index=read(root/'index.json')
coverage=read(root/'journal-coverage.bin')
areas=[('tiputini','Tiputini',5),('yasuni','Yasuní',40)]
refs={}
def save(name,data):
    path=root/name
    payload=json.dumps(data,separators=(',',':'),ensure_ascii=False).encode()
    if name.endswith('.bin'):payload=gzip.compress(payload,mtime=0)
    if path.exists() and path.read_bytes()==payload:return
    temp=path.with_suffix('.tiputini-partial')
    temp.write_bytes(payload)
    temp.replace(path)

for key,label,radius in areas:
    rows=[]
    for (kingdom,name),reports in sorted(evidence.items(),key=lambda item:item[0][1]):
        count=max(reports.get((radius,'inat'),0),reports.get((radius,'gbif'),0))
        if not count or not re.fullmatch(r'[A-Z][a-z-]+ [a-z][a-z-]+',name):continue
        # An isolated GBIF result conflicts with the endemic Brazilian
        # range of the black lion tamarin (EAZA Callitrichids, p. 40).
        if name=='Leontopithecus chrysopygus':continue
        entry=hits.get((kingdom,name))
        if not entry:continue
        _,cid,_,cl,order,family,shape,form,local,en,es=entry
        if not family:continue
        if kingdom=='Plantae' and name in flora and flora[name][2]==family:
            form=flora[name][3].get('form') or form
            if form:shape='Plantae'
        if not shape:continue
        num=local or 10000000000+int(cid,36)
        original=old.get(name)
        if original and original[5]==shape:num=original[0]
        # This cell already uses the CoL identity for the golden silk
        # orb-weaver. Its legacy iNaturalist alias would add a second draw.
        if name=='Trichonephila clavipes':num=10000000000+int(cid,36)
        if num<10000000000 and (not original or original[0]!=num or original[5]!=shape):continue
        traits=(original[9] or {}) if original and original[0]==num else {}
        en=labels.get((name,'en'),en)
        es=labels.get((name,'es'),es)
        # The two sources may describe the same observations. Preserve both
        # counts for provenance, never add them when weighting encounters.
        record=[num,name,shape,family,order or '',traits.get('habitat') or '',traits.get('active') or [],
                count,None,None,1,form or '',en or '',es or '',reports.get((radius,'inat'),0),reports.get((radius,'gbif'),0)]
        rows.append(record)
        refs.setdefault(num,[]).append([key,len(rows)-1])
    if len(rows)<1500 or len({r[0] for r in rows})!=len(rows):raise ValueError(key)
    groups=Counter(row[2] for row in rows)
    print(key,len(rows),groups)
    city=[label,-.625,-76.161,radius,'Ecuador']
    if key not in index['keys']:
        index['keys'].append(key)
        index['cities'].append(city)
    else:index['cities'][index['keys'].index(key)]=city
    index['pages'][key]=[len(rows)]
    coverage['surveys']=[s for s in coverage['surveys'] if s[0]!=key]
    coverage['surveys'].append([key,*city[:4],groups['Aves'],groups['Plantae'],len(rows)-groups['Aves']-groups['Plantae']])
    save('survey-'+key+'.bin',rows)
    save('habitat-'+key+'.json',rows)
save('amazon-lookup.bin',refs)
save('journal-coverage.bin',coverage)
save('index.json',index)
print('Unique IDs',len(refs))

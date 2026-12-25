"""Enrich an existing survey with public OSM and Wikidata attributes, offline at game time."""
import json
from pathlib import Path
import sys,time,urllib.request,re

source,target=map(Path,sys.argv[1:3])
survey=json.loads(target.read_text())
names={row[2] for row in survey['buildings'] if row[2]}
metadata=survey.setdefault('attributes',{})
for item in json.loads(source.read_text())['elements']:
    tags=item.get('tags',{})
    name=tags.get('name')
    if not tags.get('building') or name not in names:continue
    info=metadata.setdefault(name,{})
    for key in ('wikidata','architect','building:material','building:colour','roof:colour','roof:material','roof:shape'):
        if key in tags:info[key]=tags[key]
    qid=info.get('wikidata','')
    if not re.fullmatch(r'Q[0-9]+',qid) or 'year' in info:continue
    try:
        request=urllib.request.Request('https://www.wikidata.org/wiki/Special:EntityData/'+qid+'.json',headers={'User-Agent':'Aglitica map renderer/0.1 (https://github.com/Aglit-AI/world)'})
        with urllib.request.urlopen(request,timeout=5) as r:
            claims=json.load(r)['entities'][qid]['claims']
        for prop,key in [('P571','year'),('P1619','year'),('P149','architecture'),('P186','material')]:
            if key in info:continue
            for row in claims.get(prop,[]):
                if row.get('rank')=='deprecated':continue
                data=row['mainsnak'].get('datavalue',{}).get('value',{})
                if key=='year' and data.get('precision',0)>=9 and data['time'].startswith('+'):
                    info[key]=int(data['time'][1:5])
                elif key!='year' and data.get('id'):info[key]=data['id']
                if key in info:break
        print(name,info,flush=True)
    except (OSError,KeyError,ValueError) as err:print(qid,err,flush=True)
    time.sleep(.3)
survey['attributes']={k:v for k,v in metadata.items() if v}
target.write_text(json.dumps(survey,separators=(',',':'),ensure_ascii=False)+'\n')

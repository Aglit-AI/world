"""IHO-IOC GEBCO Gazetteer of Undersea Feature Names, www.gebco.net.
Store one representative coordinate per named feature for World search."""
import json,subprocess,urllib.parse
from pathlib import Path
base='https://services2.arcgis.com/C8EMgrsFcRFL6LrL/arcgis/rest/services/Undersea_Features/FeatureServer'
rows={}
for layer in range(3):
 offset=0
 while True:
  q=urllib.parse.urlencode(dict(where='1=1',orderByFields='OBJECTID',outFields='NAME,TYPE,FEATURE_ID',outSR=4326,geometryPrecision=4,maxAllowableOffset=.02,resultOffset=offset,resultRecordCount=500,f='json'))
  data=json.loads(subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','25',f'{base}/{layer}/query?'+q]))
  if 'error' in data:raise Exception(data['error'])
  for f in data['features']:
   g=f.get('geometry') or {};a=f['attributes']
   pts=g.get('points') or max(g.get('paths') or g.get('rings') or [[]],key=len)
   if not pts or not a['NAME']:continue
   lon,lat=pts[len(pts)//2][:2]
   if abs(lat)>85:continue
   name=a['NAME'].strip();kind=a['TYPE'].strip()
   if not name.endswith(kind):name+=' '+kind
   rows[a['FEATURE_ID']]=[name,lat,lon]
  offset+=len(data['features'])
  if not data.get('exceededTransferLimit') or not data['features']:break
 print(layer,offset,len(rows),flush=True)
 Path('assets/species/seafloor.json').write_text(json.dumps(sorted(rows.values()),ensure_ascii=False,separators=(',',':')))

"""Cache the GMRT masked grids for named dives. Pass a private source cache."""
import re,sys,gzip,json,subprocess
from pathlib import Path
from urllib.parse import urlencode
cache=Path(sys.argv[1])
cache.mkdir(exist_ok=True,parents=True)
sites=re.findall(r"\['(\w+)',t\(.*?\),([.\d-]+),([.\d-]+)\]",Path('src/worlds/ocean/navigation/sites.js').read_text())
for name,lat,lon in sites:
    a,b=float(lat),float(lon)
    s=1/60+.001
    query=urlencode(dict(north=f'{a+s:.7f}',west=f'{b-s:.7f}',east=f'{b+s:.7f}',south=f'{a-s:.7f}',layer='topo-mask',format='esriascii',resolution='max'))
    file=cache/(name+'.asc')
    if not file.exists():
        data=subprocess.check_output(['curl','-fsSL','--retry','1','--max-time','35','https://www.gmrt.org/services/GridServer?'+query])
        if not data.startswith(b'ncols'):raise ValueError(name)
        file.write_bytes(data)
    text=file.read_text()
    fields=text.split()
    if len(fields)!=12+int(fields[1])*int(fields[3]):raise ValueError(name)
    Path('assets/species/survey-dive-'+name+'.bin').write_bytes(gzip.compress(json.dumps([a,b,text]).encode(),mtime=0))

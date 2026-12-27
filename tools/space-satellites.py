import urllib.parse,subprocess
def fetch(id,start,end,step):
 params=dict(COMMAND=id,CENTER='500@'+str(id//100*100+99),EPHEM_TYPE='VECTORS',START_TIME=start,STOP_TIME=end,STEP_SIZE=str(step)+'m',REF_PLANE='FRAME',OUT_UNITS='KM-S',VEC_TABLE='1',CSV_FORMAT='YES',OBJ_DATA='NO')
 url='https://ssd.jpl.nasa.gov/api/horizons.api?format=text&'+urllib.parse.urlencode({k:"'"+str(v)+"'" for k,v in params.items()})
 return subprocess.check_output(['curl','-fsS','--max-time','70','--retry','2',url]).decode()
from pathlib import Path
import struct,math
# Each 90-day window has six guard samples at each end for interpolation.
steps={401:36,402:144,601:108,602:144,603:216,604:288,605:360,606:1440,608:4320,701:288,702:432,703:720,704:1440,705:144,801:540}
windows=[bytearray() for _ in range(13)]
for id,step in steps.items():
 s=fetch(id,'2025-11-26','2029-04-10',step)
 if '$$EOE' not in s:raise ValueError(s[:500])
 lines=s.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines()
 assert str(id) in s.split('Target body name:')[1].splitlines()[0]
 for i,buf in enumerate(windows):
  # 2026-Jan-01 00:00 TDB = JD 2461041.5
  first=(36+90*i)*1440//step-6
  rows=lines[first:first+90*1440//step+13]
  assert len(rows)==90*1440//step+13 and abs(float(rows[6].split(',')[0])-2461041.5-90*i)<1e-6
  buf.extend(struct.pack('<III',id,step,len(rows)))
  for row in rows:buf.extend(struct.pack('<fff',*map(float,row.split(',')[2:5])))
 print(id,len(lines),flush=True)
for i,buf in enumerate(windows):
 path=Path('assets/space')/('satellites-%d.bin'%i)
 if not path.exists() or path.read_bytes()==buf:path.write_bytes(buf)
 else:raise ValueError(path)

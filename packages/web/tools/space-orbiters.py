"""Refresh dated JPL Horizons parent-relative spacecraft state vectors."""
import datetime as dt
import struct
import urllib.parse
import urllib.request
from pathlib import Path

start = dt.date.today() - dt.timedelta(days=1)
for name, code, parent in [('LRO', -85, 301), ('MRO', -74, 499)]:
    for days in (31, 14, 7, 3):
        query = dict(format='text', COMMAND=code, CENTER=f'500@{parent}',
                     EPHEM_TYPE='VECTORS', START_TIME=start, TIME_TYPE='UT',
                     STOP_TIME=start+dt.timedelta(days=days), STEP_SIZE="'5 m'",
                     VEC_TABLE=2, CSV_FORMAT='YES', REF_PLANE='FRAME', OBJ_DATA='NO')
        url = 'https://ssd.jpl.nasa.gov/api/horizons.api?' + urllib.parse.urlencode(query)
        data = urllib.request.urlopen(url, timeout=90).read().decode()
        if '$$SOE' in data:
            break
        print(name,data[-240:])
    rows = data.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines()
    assert len(rows) == days*288+1
    buf = bytearray(struct.pack('<d', (start-dt.date(1970,1,1)).days*86400000))
    for row in rows:
        buf.extend(struct.pack('<6f', *map(float,row.split(',')[2:8])))
    dest = Path(__file__).resolve().parents[1]/'assets'/'space'/(name+'.bin')
    temp = dest.with_suffix('.tmp')
    temp.write_bytes(buf)
    temp.replace(dest)
    print(name,start,days,len(buf))

"""Extract 10-degree squares from NASA PDS 16 samples/degree north-first rasters."""
import array
import json
import sys
import struct
import urllib.request
from pathlib import Path

sites = [
    ('Moon', -43.3, 348.8, '<', .5, 'https://imbrium.mit.edu/DATA/LOLA_GDR/CYLINDRICAL/IMG/LDEM_16.IMG'),
    ('Mars', 18.65, 226.2, '>', 1, 'https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/mgsl_300x/meg016/megt90n000eb.img'),
]
extra="--mars-sites" in sys.argv
for body, lat, lon, endian, scale, url in sites:
    if extra and body!="Mars":continue
    with urllib.request.urlopen(url, timeout=90) as response:
        data = response.read()
    assert len(data) == 5760 * 2880 * 2, len(data)
    if not extra:
        # Half-degree orbital mesh. Use the same elevation source and orientation
        # as the landing patches. Average samples within each 8x8 cell.
        out=Path(__file__).resolve().parents[1]/'assets'/'space'/(body+'-relief.bin')
        bulk=array.array('h',data)
        if (sys.byteorder=='little')!=(endian=='<'):bulk.byteswap()
        values=[]
        for r in range(0,2880,8):
            for c in range(0,5760,8):
                i=r*5760+c
                avg=sum(sum(bulk[j:j+8]) for j in range(i,i+8*5760,5760))/64
                values.append(round(avg*scale))
        out.write_bytes(struct.pack('<259200h',*values))
        if '--orbit-only' in sys.argv:continue
    patches=[] if extra else [(body,lat,lon)]
    if body=="Mars":
        patches.extend([("Mars-Gale",-4.59,137.44),("Mars-Jezero",18.44,77.45)])
    for body,lat,lon in patches:
        x, y = int(lon*16), int((90-lat)*16)
        heights = [round(v*scale) for row in range(y-80,y+81)
                   for v in struct.unpack_from(endian+'161h', data, 2*(row*5760+x-80))]
        path = Path(__file__).resolve().parents[1] / 'assets' / 'space' / (body+'.json')
        path.write_text(json.dumps(dict(lat=90-(y+.5)/16, lon=(x+.5)/16, heights=heights),separators=(',',':')))
        print(body, min(heights), max(heights))

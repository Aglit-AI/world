"""Tile NASA LOLA (half metres) or MOLA (--mars, metres) on their native grids."""
from pathlib import Path
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

url = 'https://imbrium.mit.edu/DATA/LOLA_GDR/CYLINDRICAL/IMG/LDEM_16.IMG'
mars = '--mars' in sys.argv
if mars:
    url = 'https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/mgsl_300x/meg016/megt90n000eb.img'
args = [value for value in sys.argv[1:] if value != '--mars']
raw = Path(args[0]).read_bytes() if args else urllib.request.urlopen(url, timeout=90).read()
assert len(raw) == 5760*2880*2
if mars:
    # MOLA is signed big endian. Preserve full metres (Olympus exceeds
    # the range of a signed 16-bit grid in lunar half-metre units).
    import array
    values = array.array('h', raw)
    values.byteswap()
    raw = values.tobytes()
out = Path(__file__).resolve().parents[1]/'assets'/'space'/('mola' if mars else 'lola')
out.mkdir(exist_ok=True)
def tile(i):
    # 30 degrees plus a one-degree overlap for continuous slopes.
    x,y=(i%12)*480-16,(i//12)*480-16
    data=bytearray()
    for j in range(y,y+512):
        start=max(0,min(2879,j))*11520
        line=raw[start:start+11520]
        a=(x%5760)*2
        data.extend((line+line)[a:a+1024])
    dest=out/f'{i}.bin'
    if not dest.exists() or dest.read_bytes()!=data:
        temp = dest.with_suffix('.tmp')
        temp.write_bytes(data)
        temp.replace(dest)
with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(tile,range(72)))

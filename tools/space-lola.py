"""Tile NASA LRO LOLA half-metre samples without changing their registration."""
from pathlib import Path
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

url = 'https://imbrium.mit.edu/DATA/LOLA_GDR/CYLINDRICAL/IMG/LDEM_16.IMG'
raw = Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else urllib.request.urlopen(url, timeout=90).read()
assert len(raw) == 5760*2880*2
out = Path(__file__).resolve().parents[1]/'assets'/'space'/'lola'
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
        dest.write_bytes(data)
with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(tile,range(72)))

"""Bake the small Journal basemap from public-domain Natural Earth 1:110m data.

Use the cell centre only for orientation. Never infer occurrence, abundance
or species limits from the country label. Leave unknown labels empty.
https://www.naturalearthdata.com/downloads/110m-cultural-vectors/
"""
from pathlib import Path
import gzip
import json
import math
import subprocess

BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_'


def polygons(name):
    source = subprocess.check_output(['curl', '-fsSL', '--max-time', '45', BASE + name + '.geojson'])
    for f in json.loads(source)['features']:
        geom = f['geometry']
        coords = geom['coordinates']
        for poly in ([coords] if geom['type'] == 'Polygon' else coords):
            yield f['properties'].get('ISO_A2_EH'), poly


def region_grid(polys, width):
    # Intersections in latitude order, using the even-odd rule for inner rings.
    step = 360 / width
    cells = ['  '] * (width * width // 2)
    for code, poly in polys:
        if not code or not code.isalpha() or len(code) != 2:
            continue
        ys = [y for x, y in poly[0]]
        for j in range(width // 2):
            lat = (j + .5) * step - 90
            if not min(ys) <= lat <= max(ys):
                continue
            cuts = []
            for ring in poly:
                for (x, y), (u, v) in zip(ring, ring[1:]):
                    if (y > lat) != (v > lat):
                        lon = x + (u - x) * (lat - y) / (v - y)
                        cuts.append(math.ceil((lon + 180) / step - .5))
            cuts.sort()
            for left, right in zip(cuts[::2], cuts[1::2]):
                for i in range(max(0, left), min(width, right)):
                    cells[j * width + i] = code
    return ''.join(cells)


if __name__ == '__main__':
    polys = list(polygons('admin_0_countries'))
    coast = [[[round(x, 2), round(y, 2)] for x, y in ring]
             for _, poly in polygons('land') for ring in poly]
    page = {'coast': coast, '256': region_grid(polys, 256), '360': region_grid(polys, 360)}
    target = Path(__file__).resolve().parents[1] / 'assets/species/journal-land.bin'
    payload = gzip.compress(json.dumps(page, separators=(',', ':')).encode(), mtime=0)
    target.write_bytes(payload)
    print(len(coast), 'rings,', len(payload), 'bytes')

"""Build World’s lazy exoplanet catalog from the NASA Exoplanet Archive.

Run with Python 3.9+. An optional --stars-base URL reads the project's own
star tiles via HTTP instead of the local assets/space directory. No TAP query
or tile scan runs in the game. See https://doi.org/10.26133/NEA13 and
https://exoplanetarchive.ipac.caltech.edu/docs/API_PS_columns.html.
"""
import argparse
import csv
import datetime
import io
import json
import math
import re
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1] / 'assets' / 'space'
TAP = 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync'
CHUNK = 128
# Keep each time scale as reported. BJD, HJD and JD are not interchangeable
# for transit predictions. The game only uses them for illustrative orbits.
SCALES = [None, 'BJD', 'BJD-TDB', 'BJD-UTC', 'BJD-TT', 'BJD-TCB',
          'JD', 'JD-UTC', 'HJD', 'HJD-UTC', 'HJD-TDB', 'TJD-TDB']
STELLAR = ['st_rad', 'st_teff', 'st_mass']
ORBIT = ['pl_rade', 'pl_bmasse', 'pl_orbsmax', 'pl_orbper', 'pl_tranmid',
         'pl_orbincl', 'pl_orbeccen', 'pl_orblper', 'pl_orbtper', 'pl_eqt']
COLUMNS = ('pl_name hostname ra dec hip_name pl_bmassprov disc_year discoverymethod '
           'pl_controv_flag cb_flag pl_tranmid_systemref pl_orbtper_systemref '
           'pl_rade_reflink pl_eqt_reflink pl_insol_reflink pl_dens_reflink').split()
for key in STELLAR + ORBIT + ['pl_insol', 'pl_dens', 'sy_dist']:
    COLUMNS.extend([key, key + 'lim'])


def query(columns):
    url = TAP + '?' + urlencode({'query': 'select ' + columns + ' from pscomppars', 'format': 'csv'})
    with urlopen(url, timeout=90) as stream:
        return list(csv.DictReader(io.TextIOWrapper(stream, encoding='utf-8-sig')))


def value(row, key):
    """Limits and blanks are not point estimates. Do not zero-fill them."""
    if not row[key] or float(row.get(key + 'lim') or 0):
        return None
    x = float(row[key])
    if not math.isfinite(x) or (x <= 0 and key not in ('ra', 'dec', 'pl_orblper', 'pl_orbincl',
                                                       'pl_orbeccen', 'pl_insol')):
        return None
    return int(x) if x.is_integer() else x


def planet(r):
    def calculated(field):
        return 'CALCULATED_VALUE' in r[field + '_reflink']

    # The Archive reports projected separations for some imaging and
    # microlensing detections. Do not imply a fully constrained orbit.
    flags = (int(r['pl_controv_flag'] or 0) | int(r['cb_flag'] or 0) << 1
             | calculated('pl_eqt') << 2 | calculated('pl_insol') << 3
             | (r['discoverymethod'] in ('Imaging', 'Microlensing')) << 4
             | SCALES.index(r['pl_tranmid_systemref'] or None) << 8
             | SCALES.index(r['pl_orbtper_systemref'] or None) << 12)
    # Retain only literature density. The archive also calculates density
    # from mass/radius estimates, sometimes inferred from each other.
    density = None if calculated('pl_dens') else value(r, 'pl_dens')
    return [r['pl_name'], *(value(r, field) for field in ORBIT),
            r['pl_bmassprov'] or None, calculated('pl_rade'), value(r, 'disc_year'),
            r['discoverymethod'] or None, flags, value(r, 'pl_insol'), density]


def system(rows):
    rows.sort(key=lambda r: r['pl_name'])
    first = rows[0]
    coords = {tuple(value(r, k) for k in ('ra', 'dec', 'sy_dist')) for r in rows}
    if len(coords) != 1:
        raise ValueError('Conflicting coordinates for ' + first['hostname'])
    ra, dec, pc = coords.pop()
    # A host can have different stellar fits in different publications.
    # Prefer the most complete, common fit, filling only absent fields.
    fits = Counter(tuple(value(r, k) for k in STELLAR) for r in rows)
    order = sorted(fits, key=lambda fit: (fit.count(None), -fits[fit]))
    radius, teff, mass = [next((x for x in column if x is not None), None)
                          for column in zip(*order)]
    # Bare HIP identifiers are unambiguous. A and B in a binary must not
    # both be snapped to a single position from an unresolved star tile.
    match = re.fullmatch(r'HIP (\d+)', first['hip_name'])
    hip = int(match[1]) if match else None
    return ([first['hostname'], ra, dec, pc, radius, teff, [r['pl_name'] for r in rows], mass, hip],
            [planet(r) for r in rows])


def stars(base, hosts):
    def read(file):
        if not base:
            return json.loads((ROOT / file).read_bytes())
        with urlopen(base.rstrip('/') + '/' + file, timeout=45) as stream:
            return json.load(stream)

    names = {name: hip for name, hip, *_ in read('names.json')}
    routes = {row[0].casefold(): row for row in read('routes.json')}
    aliases = {'proxima cen': 'proxima centauri'}
    by_hip = {h[8]: i for i, h in enumerate(hosts) if h[8]}
    matches = {}
    # Bind a host to the exact rendered HYG record and proper motion,
    # preserving the independent archive coordinates in the index.
    with ThreadPoolExecutor(max_workers=4) as pool:
        for tile in pool.map(read, ('tiles/%d.json' % i for i in range(48))):
            for row in tile:
                name = row[0]
                hip = int(name[4:]) if name.startswith('HIP ') else names.get(name)
                if hip in by_hip:
                    matches[by_hip[hip]] = row
    for i, h in enumerate(hosts):
        key = h[0].casefold()
        route = routes.get(aliases.get(key, key))
        if route:
            matches[i] = route
    return dict(sorted(matches.items()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--stars-base', help='URL of the existing assets/space directory')
    args = parser.parse_args()
    expected = int(next(iter(query('count(*)')[0].values())))
    rows = query(','.join(COLUMNS))
    if not expected or len(rows) != expected or len({r['pl_name'] for r in rows}) != expected:
        raise ValueError('Partial or changing archive. Retry with a consistent snapshot.')
    grouped = defaultdict(list)
    for row in rows:
        grouped[row['hostname']].append(row)
    systems = sorted(map(system, grouped.values()), key=lambda p: (p[0][3] or math.inf, p[0][0]))
    hosts, details = zip(*systems)
    targets = stars(args.stars_base, hosts)
    meta = dict(count=expected, date=datetime.datetime.now(datetime.timezone.utc).date().isoformat(),
                source='https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+*+from+pscomppars',
                doi='10.26133/NEA13', chunk=CHUNK, hosts=hosts,
                hostFields='hostname ra dec sy_dist st_rad st_teff planets st_mass hip'.split(),
                planetFields=['pl_name', *ORBIT, 'pl_bmassprov', 'radiusCalculated', 'disc_year',
                              'discoverymethod', 'flags', 'pl_insol', 'pl_dens'],
                flags=dict(controversial=1, circumbinary=2, calculatedTeq=4, calculatedInsolation=8,
                           projectedSeparation=16, transitScaleShift=8, periastronScaleShift=12),
                timeScales=SCALES)

    dest = ROOT / 'exoplanets'
    dest.mkdir(exist_ok=True)

    def write(pair):
        key, obj = pair
        data = json.dumps(obj, separators=(',', ':'), allow_nan=False).encode()
        (dest / (str(key) + '.json')).write_bytes(data)
        return len(data)

    with ThreadPoolExecutor(max_workers=4) as pool:
        sizes = list(pool.map(write, ((i // CHUNK, details[i:i + CHUNK])
                                      for i in range(0, len(hosts), CHUNK))))
    star_bytes = write(('stars', targets))
    index_bytes = write(('index', meta))
    print(len(rows), 'planets,', len(hosts), 'hosts,', len(targets), 'shared HYG positions,',
          sum(h[3] is None for h in hosts), 'unknown distances')
    print('Index', index_bytes, 'bytes, stars', star_bytes, 'bytes,',
          len(sizes), 'detail shards, max', max(sizes), 'bytes')


if __name__ == '__main__':
    main()

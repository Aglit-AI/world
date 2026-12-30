"""Count distinct World catalogue IDs with maps and possible population paths.

Run with python3 tools/life/coverage.py. Reads published assets only, prints JSON.
A candidate has at least one configured population path. This is a static upper
bound. Actual encounters depend on terrain, marine depth, time, weather, nearby
obstacles, scene budgets and sampling. A map can include historical evidence.
Overlaps in 'sources' are intentional. 'total' and 'groups' count each CID once.
"""
from argparse import ArgumentParser
from array import array
from ast import literal_eval
from bisect import bisect_left
from collections import Counter, defaultdict
import gzip
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'assets' / 'species'
COL = 10_000_000_000
FISH = set('Teleostei Elasmobranchii Chondrostei Myxini Petromyzonti Dipnoi '
           'Cladistii Holostei Holocephali Actinistia Actinopterygii Chondrichthyes '
           'Petromyzontida Sarcopterygii Actinopteri'.split())
UNSUPPORTED = re.compile('climb|epiphy|vine|aquatic|parasite|liana|hydro', re.I)


def read(name):
    path = DATA / name
    with (gzip.open(path) if path.suffix == '.bin' else path.open('rb')) as stream:
        return json.load(stream)


def source(name):
    return (ROOT / 'src' / (name + '.js')).read_text(encoding='utf-8')


def group(kingdom, cl):
    if kingdom == 'Plantae':
        return 'plants'
    if kingdom != 'Animalia':
        return 'other_kingdoms'
    if cl == 'Aves':
        return 'birds'
    return 'fish' if cl in FISH else 'other_animals'


def visible(code):
    # One-degree centre within the map's latitude cap.
    return 5 * 360 <= code < 175 * 360


def regional():
    directory = read('zones.json')
    cells = {int(k) for k in directory if visible(int(k))}
    local, field = set(), {}
    for i in range(64):
        for row in read(f'animal-{i}.json'):
            if row[8]:
                local.add(row[0])
    for i in range(32):
        for num, links in read(f'ranges-{i}.json').items():
            if any(code in cells and bits for code, bits in links):
                local.add(int(num))
    for i in range(128):
        for row, links in read(f'ref-{i}.bin').values():
            if row[8] or any(code in cells and bits for code, bits in links):
                local.add(row[0])
    forward = {}
    candidates = set()

    def visit(rows, code=None):
        for row in rows:
            num, name, cl = row[:3]
            if row[7] is not None and row[7] <= 0:
                continue
            if code is not None and directory[str(code)][2:] == ['field']:
                forward[num, code] = name, cl, row[10]
            # Keep the California rockfish in the separate bottom roster.
            if name == 'Sebastes chrysomelas':
                continue
            if cl == 'Plantae' and (len(row) <= 11 or not row[11] or UNSUPPORTED.search(row[11])):
                continue
            candidates.add(num)

    for key in read('index.json')['keys']:
        visit(read(f'survey-{key}.bin'))
    for code in cells:
        visit(read(f'zone-{code}.bin'), code)
    stats = Counter()
    for path in DATA.glob('field-ref-[0-9]*.bin'):
        for key, (row, links) in read(path).items():
            num = int(key)
            for code, bits in links:
                if code not in cells or not bits:
                    stats['excluded_links'] += 1
                    continue
                field[num] = row[1]
                stats['links'] += 1
                if forward.get((num, code)) == (row[1], row[5], bits):
                    stats['matching_population_links'] += 1
    return local, field, candidates, stats


def marine():
    # Mirror the supported profiles and the manually curated seabird allowlist.
    profiles = source('wildlife/seaCatalog').split('const profiles={')[1].split('};')[0]
    shapes = set(re.findall(r'(\w+):\[', profiles))
    birds = {int(offset): int(aphia) for offset, aphia in
             re.findall(r'\[(\d+),\[(\d+),', source('wildlife/seabirds'))}
    records = source('wildlife/marineLife').split('const records=[')[1].split('];')[0]
    authored = {}
    for line in records.splitlines():
        if line.strip().startswith('['):
            row = literal_eval(line.strip().rstrip(','))
            authored[row[1]] = row[0], row[5]
    if not (shapes and birds and authored):
        raise ValueError('Review marine profile and roster formats')
    # Empty group keys are unconfirmed or historical reports.
    typed = set()
    for i in range(512):
        for code, groups in read(f'sea-cell-{i}.bin').items():
            if visible(int(code)):
                for key, indices in groups.items():
                    if key.split(':')[0] in shapes or key.startswith('bird'):
                        typed.update(indices)
    valid = set()
    for i in range(256):
        for name, codes in read(f'marine-{i}.bin').items():
            if any(map(visible, codes)):
                valid.add(name)
    identified = {}
    for page in range(len(read('sea-index.bin')[1])):
        for j, row in enumerate(read(f'sea-{page}.bin')):
            name, aphia, kingdom, _, cl, order, family, shape = row[:8]
            if name not in valid:
                continue
            if name in identified:
                identified[name] = None  # Ambiguous OBIS name.
                continue
            index = page * 512 + j
            if order == 'Euphausiacea' and not name.startswith('Bentheuphausia '):
                shape = 'krill'
            depth = row[11] if len(row) > 11 else None
            if cl == 'Aves':
                possible = birds.get(index) == aphia
            else:
                possible = shape in shapes and depth is not None
                if shape == 'krill' and (not depth or depth[0] < 5):
                    possible = False
                if depth and depth[0] >= 5 and shape in ('grass', 'kelp', 'lettuce'):
                    possible = depth[1] - 2 <= {'grass': 35, 'kelp': 30, 'lettuce': 45}[shape]
            identified[name] = kingdom, family, possible and index in typed and name not in authored
    # Named dive residents, regional bottom residents and school pools are
    # selected independently of the depth-profile picker.
    bottom = {n for ids in read('bottom-grid.json')['cells'].values() for n in ids}
    residents = {name for name, (num, sites) in authored.items() if num in bottom or sites}
    residents.update(r['species'] for r in read('shoal-grid.json')['rows'])
    sites = set(map(int, read('fin-sites.json')))
    for i in range(64):
        residents.update(row[1] for row in read(f'fin-{i}.json') if row[0] in sites)
    return identified, residents

def cube():
    # Signed (code + 1) keeps cell zero distinct. Only a positive link can
    # contribute a new candidate, never merely a historical-only link.
    mapped, positive = set(), {}
    stats = Counter()
    for path in DATA.glob('cube-range-[0-9]*.bin'):
        stats['range_pages'] += 1
        for key, links in read(path).items():
            num = int(key)
            for link in links:
                if not visible(abs(link) - 1):
                    stats['excluded_links'] += 1
                    continue
                mapped.add(num)
                if link > 0:
                    if num not in positive:
                        positive[num] = array('H')
                    positive[num].append(link - 1)
                    stats['positive_links'] += 1
                else:
                    stats['map_only_links'] += 1
    actors = {}
    for path in DATA.glob('cube-actors-[0-9]*.bin'):
        stats['actor_pages'] += 1
        for key, row in read(path).items():
            if row[0] == int(key):
                actors[int(key)] = row[1]
    stats.update(range_ids=len(mapped), positive_ids=len(positive), actor_ids=len(actors))
    if not (DATA / 'cube-index.bin').exists():
        stats['checked_population_pages'] = False
        return mapped, set(positive), actors, stats
    # Read each indexed page once. The reverse lists are sorted by cell by
    # cube_pages.py. Store positive cells as packed uint16s, not Python tuples.
    eligible = set()
    index = read('cube-index.bin')
    for page in sorted(set(index) - {0}):
        for key, rows in read(f'cube-area-{page - 1}.bin').items():
            code = int(key)
            if index[code] != page:
                stats['unindexed_cells'] += 1
                continue
            stats['population_cells'] += 1
            for row in rows:
                num, name = row[:2]
                codes = positive.get(num, ())
                pos = bisect_left(codes, code)
                if (pos < len(codes) and codes[pos] == code and actors.get(num) == name
                        and row[7] > 0 and row[10] & 8):
                    eligible.add(num)
                    stats['matching_population_links'] += 1
                else:
                    stats['unmatched_population_links'] += 1
    stats['checked_population_pages'] = True
    stats['positive_ids_without_population'] = len(positive) - len(eligible)
    return mapped, eligible, actors, stats


def coverage(include_cube):
    local, field, regional_ids, field_stats = regional()
    ocean, residents = marine()
    mapped, qualified, actors, cube_stats = cube() if include_cube else (set(), set(), {}, Counter())
    # Named garden approaches and third-party tiles are not bundled occurrence grids.
    gardens = source('wildlife/distribution').split('function gardenArea(')[1]
    gardens = set(re.findall(r"'([^']+)'", gardens.split('].includes(scientific)')[0]))
    taxa = source('sightingMap').split('Object.entries({')[1].split('}')[0]
    gbif = set(re.findall(r"'([^']+)':\d+", taxa))
    groups = defaultdict(Counter)
    sources = Counter()
    # Sparse bitmap for duplicate detection, avoiding a 2M-element Python set.
    seen = defaultdict(lambda: bytearray(8192))
    expected, pages = read('life-index.bin')
    for i in range(len(pages)):
        for data in read(f'life-{i}.bin'):
            name, key, kingdom, cl, _, family, _, _, linked = (data + [None] * 9)[:9]
            cid = int(key, 36)
            block, bit = divmod(cid, 65536)
            byte, offset = divmod(bit, 8)
            if seen[block][byte] & (1 << offset):
                raise ValueError(f'Duplicate Catalogue of Life ID {key}')
            seen[block][byte] |= 1 << offset
            num = linked or COL + cid
            g = groups[group(kingdom, cl)]
            g['total'] += 1
            direct = linked in local
            extra = num in field and (linked is not None or field[num] == name)
            match = ocean.get(name)
            marine_map = bool(match and match[0] == kingdom and
                              (not family or not match[1] or family == match[1]))
            prior = direct or extra or marine_map
            added = num in mapped
            if not (prior or added):
                if name in gardens and kingdom == 'Plantae':
                    sources['garden_only'] += 1
                elif name in gbif:
                    sources['external_gbif_only'] += 1
                continue
            for source_name, present in [('direct', direct), ('field', extra), ('obis', marine_map)]:
                if present:
                    sources[source_name] += 1
                    if added:
                        cube_stats['overlap_' + source_name] += 1
            g['mapped'] += 1
            if prior:
                g['mapped_before_cube'] += 1
            if added:
                cube_stats['resolved_ids'] += 1
                cube_stats['overlap_any' if prior else 'new_mapped'] += 1
            old_path = prior and (((direct or extra) and num in regional_ids) or
                                  (marine_map and match[2]) or name in residents)
            usable = num in qualified and (not cube_stats['actor_pages'] or actors.get(num) == name)
            if num in qualified and not usable:
                cube_stats['positive_without_model_row'] += 1
            if old_path:
                g['candidates_before_cube'] += 1
            if old_path or usable:
                g['candidates'] += 1
            if usable:
                cube_stats['overlap_candidates' if old_path else 'new_candidates'] += 1
    total = Counter()
    for g in groups.values():
        for metric in ('mapped', 'candidates', 'mapped_before_cube', 'candidates_before_cube'):
            g.setdefault(metric, 0)
        g['new_maps'] = g['mapped'] - g['mapped_before_cube']
        g['new_candidates'] = g['candidates'] - g['candidates_before_cube']
        g['unmapped'] = g['total'] - g['mapped']
        g['mapped_without_candidate'] = g['mapped'] - g['candidates']
        total.update(g)
    if total['total'] != expected:
        raise ValueError('Catalogue pages do not match life-index.bin')
    cube_stats['unresolved_ids'] = cube_stats['range_ids'] - cube_stats['resolved_ids']
    return dict(total=total, groups=groups, sources=sources, field=field_stats, cube=cube_stats)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--without-cube', action='store_true', help='Skip optional cube pages.')
    args = parser.parse_args()
    print(json.dumps(coverage(not args.without_cube), indent=2, sort_keys=True))


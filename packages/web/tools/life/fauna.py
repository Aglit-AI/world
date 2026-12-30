"""Compile the local fauna supplement after the base, grid and Amazon pages.

Run python3 tools/life/fauna.py for a read-only preview. --write publishes
only changed projections to the local asset directory. --db NEW.sqlite keeps
the standalone authoring slice, including sources and checklist joins.
"""
import argparse
import bisect
import collections
from copy import deepcopy
import gzip
import hashlib
import json
import os
import re
import sqlite3
import tempfile
from functools import lru_cache
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[1] / 'assets' / 'species'
start = 10**10


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode()


def digest(path):
    return hashlib.sha256(path.read_bytes()).digest() if path.exists() else None


@lru_cache(40)
def read(name):
    data = (root / name).read_bytes()
    return json.loads(gzip.decompress(data) if name.endswith('.bin') else data)


def _bucket(value, size):
    h = 0
    for c in value:
        h = (31*h + ord(c)) % size
    return h


def new_animals(inputs, book):
    """Extend iNaturalist actors without inventing Catalogue of Life keys.

    Keep the base catalogue and its sorted page boundaries intact. Only
    pages with new binomials need a small merge during scientific search.
    """
    additions, actors, names = {}, {}, {}
    _, boundaries = read('life-index.bin')
    labels = deepcopy(read('animal-keys.json'))
    for record in inputs:
        data = record.get('taxon')
        if not data and not record.get('includeInSearch'):
            continue
        num, sci = record['taxonId'], record['scientificName']
        source = 'inat:'+str(num)
        if data and not (0 < num < 1_000_000_000 and data['id'] == source and
                data['accepted'] == sci and data['group'] == 'Insecta' and
                data['url'] == f'https://www.inaturalist.org/taxa/{num}' and
                data['family'] and data['order'] and data['identification']):
            raise ValueError(('unverified new actor', sci, num))
        lower = sci.lower()
        page = max(0, bisect.bisect_right(boundaries, lower)-1)
        if (read(f'alias-{_bucket(lower,256)}.json').get(lower) or
                read(f'names-{_bucket(source,128)}.json').get(source) or
                any(r[0].lower() == lower for r in read(f'life-{page}.bin')) or
                any(r[0] == num for r in read(f'fin-{num%64}.json')) or
                labels.get(sci, num) != num or num in actors or sci in names):
            raise ValueError(('resolve existing crosswalk', sci, num))
        names[sci] = num
        if not data:
            # Existing animal with no accepted CoL row or alternative key.
            # Expose the same ID to scientific search without reauthoring it.
            _, cl, fam, order, en, es = resolve(sci, num, {})
            if num >= start or cl != 'Insecta':
                raise ValueError(('unreviewed search record', sci, num))
            book.setdefault('faunaTaxa',{}).setdefault(str(page),[]).append(
                [sci, None, 'Animalia', cl, order, fam, cl, '', num, record['commonName'] or en, es])
            continue
        labels[sci] = num
        en, es = record['commonName'], data.get('es','')
        cl, fam, order = data['group'], data['family'], data['order']
        row = [num,sci,en,es,'animal',cl,fam,order,[],{'active':[record['activity']]}]
        name = f'animal-{num%64}.json'
        if name not in additions:
            additions[name] = deepcopy(read(name))
        matches = [r for r in additions[name] if r[0] == num or r[1] == sci]
        if not matches:
            additions[name].append(row)
        elif matches != [row]:
            raise ValueError(('actor collision', sci, num))
        actors[num] = row
        book.setdefault('faunaTaxa',{}).setdefault(str(page),[]).append(
            [sci, None, 'Animalia', cl, order, fam, cl, '', num, en, es])
    if actors:
        additions['animal-keys.json'] = labels
    return additions, actors


def resolve(name, num, actors):
    # The original iNaturalist actors take precedence over CoL crosswalks.
    if num < start:
        hits = [actors[num]] if num in actors else [
            r for r in read(f'animal-{num%64}.json') if r[0] == num]
        if len(hits) != 1 or hits[0][1] != name:
            raise ValueError(('unknown animal', name, num))
        _, _, en, es, _, group, family, order, *_ = hits[0]
        return 'inat:'+str(num), group, family, order, en, es
    pages = read('life-index.bin')[1]
    page = max(0, bisect.bisect_right(pages, name.lower())-1)
    hits = [r for r in read(f'life-{page}.bin') if r[0] == name and r[2] == 'Animalia']
    if len(hits) != 1:
        raise ValueError(('ambiguous', name))
    _, cid, _, cl, order, family, shape, _, local, en, es = (hits[0]+[None]*11)[:11]
    if (local or start+int(cid, 36)) != num or not family:
        raise ValueError(('crosswalk mismatch', name, num))
    return 'col:'+cid, shape or cl, family, order or '', en, es


def existing(key):
    if not key.startswith('@'):
        yield from read('survey-'+key+'.bin')
        return
    code = key[1:]
    if code in read('zones.json'):
        yield from read('zone-'+code+'.bin')
    n = read('cube-index.bin')[int(code)]
    if n:
        yield from read(f'cube-area-{n-1}.bin')[code]


def author(db, inputs, cities, actors):
    db.executescript((here.parent / 'species.sql').read_text())
    db.executescript("""
    CREATE TABLE cell_checklist(code INTEGER NOT NULL CHECK(code BETWEEN 0 AND 64799),
      taxon TEXT NOT NULL REFERENCES taxon, source_id TEXT NOT NULL REFERENCES source,
      PRIMARY KEY(code,taxon,source_id)) WITHOUT ROWID;
    CREATE INDEX cell_species ON cell_checklist(taxon,code);
    CREATE TABLE fauna_evidence(source_id TEXT PRIMARY KEY REFERENCES source,
      record_json TEXT NOT NULL) WITHOUT ROWID;
    """)
    db.execute("INSERT INTO source VALUES ('world','World species registry',"
               "'https://www.catalogueoflife.org/','Existing identities only')")
    for row in inputs:
        area, num, sci = row['areaId'], row['taxonId'], row['scientificName']
        tid, group, family, order, en, es = resolve(sci, num, actors)
        kind = 'bird' if group == 'Aves' else 'animal'
        db.execute("INSERT INTO taxon VALUES (?,?,?,?,?,?,'nearby','world','{}',NULL,NULL) "
                   "ON CONFLICT(id) DO NOTHING", (tid, sci, kind, group, family, order))
        for locale, label in [('en', row['commonName'] or en), ('es', es)]:
            if label:
                db.execute('INSERT OR IGNORE INTO name VALUES (?,?,?)', (tid, locale, label))
        if not row['evidence'] or not all(e.get('date') and e['url'].startswith('https://')
                                         for e in row['evidence']):
            raise ValueError(('undated or missing evidence', area, sci))
        source = 'fauna:'+hashlib.sha256(encode(row)).hexdigest()[:20]
        db.execute("INSERT INTO source VALUES (?,?,?,?)",
                   (source, row['place'], row['evidence'][0]['url'], 'Citation only. No media.'))
        db.execute("INSERT INTO fauna_evidence VALUES (?,?)", (source, encode(row).decode()))
        if re.fullmatch(r'@\d+', area):
            db.execute("INSERT INTO cell_checklist VALUES (?,?,?)", (int(area[1:]), tid, source))
        else:
            db.execute("INSERT OR IGNORE INTO area VALUES (?,?,?,?,?,NULL)", (area, *cities[area][:4]))
            db.execute("INSERT INTO area_checklist VALUES (?,?,?)", (area, tid, source))
    if db.execute("PRAGMA foreign_key_check").fetchone():
        raise ValueError('orphaned fauna evidence')
    db.commit()
    return db.execute("""
    WITH links AS (SELECT area,taxon,source_id FROM area_checklist UNION ALL
      SELECT '@'||code,taxon,source_id FROM cell_checklist)
    SELECT area,scientific,class_name,family,order_name,en.label,es.label,record_json
      FROM links JOIN taxon t ON t.id=links.taxon JOIN fauna_evidence f ON f.source_id=links.source_id
      LEFT JOIN name en ON en.taxon=t.id AND en.locale='en'
      LEFT JOIN name es ON es.taxon=t.id AND es.locale='es'
      ORDER BY area,scientific,links.source_id""")


def checklist_page(key):
    return 'checklist-' + key.replace('@', 'cell-') + '.json'


def project(db):
    inputs = json.loads((here/'fauna.json').read_text())
    # Held evidence stays in the authoring file. Never guess an identity or
    # silently skip a new failure in the accepted subset.
    for r in inputs:
        if r['eligibility'] == 'hold' and not r.get('reason'):
            raise ValueError(('missing review reason', r['scientificName']))
    inputs = [r for r in inputs if r['eligibility'] != 'hold']
    book = deepcopy(read('index.json'))
    book.pop('faunaTaxa', None)
    book.pop('faunaPairs', None)
    pages, actors = new_animals(inputs, book)
    # A local bird and the wider occurrence grid may use different taxonomic
    # families for the same species. Join only explicitly reviewed source IDs.
    for r in inputs:
        if 'catalogueMatch' not in r:
            continue
        num, name, cid = r['taxonId'], r['scientificName'], r['catalogueMatch']
        catalog = start + int(cid, 36)
        local = resolve(name, num, actors)
        other = resolve(name, catalog, actors)
        pairs = book.setdefault('faunaPairs', [])
        if (not 0 < num < 1_000_000_000 or other[0] != 'col:'+cid or
                local[1] != 'Aves' or other[1] != 'Aves' or local[3] != other[3] or
                any(a == num or b == catalog or c == name for a, b, c in pairs)):
            raise ValueError(('review catalogue match', name, num, cid))
        pairs.append([num, catalog, name])
    coverage = deepcopy(read('journal-coverage.bin'))
    cities = dict(zip(book['keys'],book['cities']))
    surveys = {}
    for r in inputs:
        if r['eligibility'] == 'survey':
            key, city = r['areaId'], r['survey']
            if not key.startswith('fauna-') or cities.setdefault(key, city) != city:
                raise ValueError(('survey collision', key))
            surveys[key] = city
        elif r['eligibility'] != 'checklist':
            raise ValueError('unknown eligibility')
    # Rebuild touched totals from the real base rows. A fresh cube bake
    # can reset coverage while leaving the previous page directory intact.
    totals = {s[0]:s for s in coverage['surveys']}
    zones = {z[0]:z for z in coverage['zones']}
    previous = book.pop('checklists', {})
    for key, page in previous.items():
        if not key.startswith('@') and len(book['pages'][key]) == page+1:
            book['pages'][key].pop()

    def base_rows(key):
        if key in surveys:
            return {}
        rows = {}
        groups = {}
        for r in existing(key):
            if r[0] not in rows:
                rows[r[0]] = r[1]
                groups.setdefault(r[1], r[2])
        if key.startswith('@'):
            code = int(key[1:])
            item = zones.setdefault(code, [code, '', 0, 0, 0])
        else:
            item = totals[key]
        birds = sum(g == 'Aves' for g in groups.values())
        plants = sum(g == 'Plantae' for g in groups.values())
        item[-3:] = [birds, plants, len(groups)-birds-plants]
        return rows

    overlays = {}
    refs = collections.defaultdict(list)
    registered = {}
    updated = set()
    for kind in ('bird','animal'):
        registered[kind] = {r[0]:r for r in read(f'discover-{kind}.bin')}
    keys = {}
    for area, name, group, family, order, en, es, record in author(db, inputs, cities, actors):
        if area not in keys:
            keys[area] = base_rows(area)
        info = json.loads(record)
        num = info['taxonId']
        if num in keys[area] and keys[area][num] != name:
            raise ValueError(('name conflict', num, name, keys[area][num]))
        if num in keys[area] or name in keys[area].values():
            continue
        keys[area][num] = name
        actor = area in surveys
        if actor != (info['eligibility']=='survey'):
            raise ValueError('checklist cannot authorize encounters')
        if actor and (group not in ('Insecta','Mammalia','Aves') or info['activity'] not in ('day','night')):
            raise ValueError(('unreviewed actor', name, group))
        months = info['months'] if actor else None
        weights = [100 if i in months else 0 for i in range(1,13)] if months else None
        activity = [info['activity']] if actor else []
        if actor and info.get('reports') is not None and info['reports'] <= 0:
            raise ValueError(('invalid evidence count', name))
        habitat = info.get('habitatCode','') if actor else ''
        if habitat not in ('', 'Forest','Woodland','Grassland','Shrubland','Human Modified'):
            raise ValueError(('habitat', name, habitat))
        if months and not all(isinstance(m, int) and 1 <= m <= 12 for m in months):
            raise ValueError(('invalid month', name))
        row = [num,name,group,family,order,habitat,activity,info.get('reports') if actor else None,
               None,weights,1 if actor else 16,'',en or '',es or '']
        page = overlays.setdefault(area,[])
        refs[num].append([area,len(page),int(not actor)])
        page.append(row)
        kind = 'bird' if group=='Aves' else 'animal'
        label = [num,name,group,family,en or '',es or '']
        old = registered[kind].get(num)
        if not old or (actor and old[1] == name and not old[4] and label[4]):
            registered[kind][num] = label
            updated.add(kind)

    for key in previous.keys() - keys.keys():
        base_rows(key)
    # A former survey can be put on hold. Retain its numeric position for
    # old references, but publish no actors or reverse links in that area.
    for key in book['keys']:
        if key.startswith('fauna-') and key not in surveys:
            surveys[key] = cities[key]
            overlays[key] = []
    book['checklists'] = {}
    for key, rows in overlays.items():
        if key in surveys:
            if key not in book['keys']:
                book['keys'].append(key)
                book['cities'].append(cities[key])
            book['pages'][key] = [len(rows)] if rows else []
            totals[key] = [key,*cities[key][:4],0,0,0]
            pages[f'survey-{key}.bin'] = pages[f'habitat-{key}.json'] = rows
        else:
            # One extra page for explicit area browsing. Cell keys are used
            # only in the nearby Journal, never the circular area directory.
            if key.startswith('@'):
                book['checklists'][key] = 0
            else:
                book['checklists'][key] = len(book['pages'][key])
                book['pages'][key].append(len(rows))
            pages[checklist_page(key)] = rows
        item = zones[int(key[1:])] if key.startswith('@') else totals[key]
        for row in rows:
            item[-3 if row[2] == 'Aves' else -1] += 1
    coverage['surveys'] = list(totals.values())
    coverage['zones'] = [v for _,v in sorted(zones.items()) if sum(v[-3:])]
    for kind, records in registered.items():
        name = f'discover-{kind}.bin'
        if kind in updated:
            pages[name] = sorted(records.values(), key=lambda r:r[1])
    pages['fauna-lookup.json'] = refs
    pages['journal-coverage.bin'] = coverage
    pages['index.json'] = book
    print('supplementary taxa',len(actors),'sources',len(inputs),'links',sum(map(len,overlays.values())),
          'new actors',sum(len(overlays[k]) for k in surveys),'taxa',len(refs),
          'new surveys',len(surveys),'checklist areas',len(book['checklists']))
    return pages


def publish(pages, write):
    changes = {}
    for name, value in pages.items():
        data = encode(value)
        if name.endswith('.bin'):
            data = gzip.compress(data,mtime=0)
        path = root/name
        before = digest(path)
        if before != hashlib.sha256(data).digest():
            changes[path] = (before,data)
    print('changed pages',len(changes),'bytes',sum(len(v[1]) for v in changes.values()))
    if not write:
        return
    for path,(before,_) in changes.items():
        if digest(path) != before:
            raise RuntimeError('changed before publishing '+str(path))
    for path,(before,data) in changes.items():
        if digest(path) != before:
            raise RuntimeError('changed while publishing '+str(path))
        with tempfile.NamedTemporaryFile(dir=root,delete=False) as f:
            f.write(data)
        tmp = Path(f.name)
        try:
            tmp.chmod(0o644)
            if digest(path) != before:
                raise RuntimeError('write conflict '+str(path))
            if before is None:
                os.link(tmp,path)
            else:
                tmp.replace(path)
        finally:
            tmp.unlink(missing_ok=True)
        if path.read_bytes()!=data:
            raise RuntimeError('readback failed '+str(path))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write',action='store_true')
    parser.add_argument('--db',type=Path)
    args = parser.parse_args()
    if args.db and args.db.exists():
        parser.error('choose a new database')
    with sqlite3.connect(args.db or ':memory:') as connection:
        publish(project(connection),args.write)

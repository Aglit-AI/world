"""Offline neighborhood sweep. No network, artist dispatch, or runtime writes."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import sqlite3
import tempfile
import subprocess

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / 'tools/_local/workspace/generated'
DB = WORK / 'neighbors-v1.sqlite'
R = 6371008.8
RAD = math.pi / 180


def nearby(db, lat, lon, radius, unused=False):
    # Query adjacent tiles as well, including the antimeridian.
    dy = radius / R / RAD
    dx = dy / math.cos((abs(lat) + dy) * RAD)
    centers = [lon]
    if lon + dx > 180:
        centers.append(lon - 360)
    if lon - dx < -180:
        centers.append(lon + 360)
    sql = ('select p.id,p.lat,p.lon from geo g join points p on p.id=g.id '
           'where g.x1<=? and g.x2>=? and g.y1<=? and g.y2>=?')
    if unused:
        sql += ' and p.batch is null'
    for c in centers:
        for i, a, b in db.execute(sql, (c+dx,c-dx,lat+dy,lat-dy)):
            h = math.sin((lat-a)*RAD/2)**2 + math.cos(lat*RAD)*math.cos(a*RAD)*math.sin((lon-b)*RAD/2)**2
            distance = 2*R*math.asin(math.sqrt(min(1,h)))
            if distance <= radius:
                yield distance, i


def sweep():
    tiles = sorted((WORK/'coverage-v1').glob('[0-9]*.json'))
    if not tiles:
        raise SystemExit('No local coverage tiles. Keep any previous index.')
    with tempfile.TemporaryDirectory(dir=WORK) as temp:
        target = Path(temp)/'new.sqlite'
        db = sqlite3.connect(target)
        db.executescript("""
        pragma journal_mode=off;
        pragma cache_size=-49152;
        create table tiles(tile text primary key, digest text, attribution text, source text);
        create table points(id integer primary key, ref text unique, lat real, lon real,
          levels integer, height real, draftTier integer, batch integer, metres real);
        create virtual table geo using rtree(id,x1,x2,y1,y2);
        """)
        count = 0
        for path in tiles:
            data = path.read_bytes()
            obj = json.loads(data)
            x,y = map(int,path.stem.split('-'))
            if obj['revision'] != 2 or obj['trainingEligible'] is not False or obj['span'] <= 0:
                raise ValueError(path.name)
            db.execute('insert into tiles values(?,?,?,?)',
                       (path.stem,hashlib.sha256(data).hexdigest(),obj['attribution'],obj['url']))
            rows = []
            for item in obj['buildings']:
                ring = item['path'][0]
                scale = 10 * len(ring) * obj['span']
                u = x + sum(p[0] for p in ring)/scale
                v = y + sum(p[1] for p in ring)/scale
                lon = (u*360/16384)%360 - 180
                lat = math.atan(math.sinh(math.pi*(1-2*v/16384)))/RAD
                if not (-86 < lat < 86 and -180 <= lon < 180):
                    raise ValueError(path.name)
                count += 1
                rows.append((count,path.stem+'/'+item['id'],lat,lon,item['levels'],item['height'],item['coverageTier']))
            db.executemany('insert into points values(?,?,?,?,?,?,?,null,null)',rows)
            db.executemany('insert into geo values(?,?,?,?,?)',((i,b,b,a,a) for i,_,a,b,*_ in rows))
        db.commit()
        # One work group per draft. Retain all spatial neighbors for later lookup.
        for start in range(1,count+1,2000):
            assigned = set()
            for i,lat,lon in db.execute('select id,lat,lon from points where id between ? and ? and batch is null order by id',
                                         (start,start+1999)).fetchall():
                if i in assigned:
                    continue
                group = [(0,i)] + sorted((d,k) for d,k in nearby(db,lat,lon,90,True) if k!=i)[:4]
                db.executemany('update points set batch=?, metres=? where id=? and batch is null',
                               ((i,round(d,2),k) for d,k in group))
                assigned.update(k for d,k in group)
        db.execute('create index groupsBySeed on points(batch)')
        db.commit()
        if db.execute('select count(*) from points where batch is null').fetchone()[0]:
            raise ValueError('Unassigned draft')
        print('tiles',len(tiles),'drafts',count,'group size/count',
              db.execute('select n,count(*) from (select count(*) n from points group by batch) group by n').fetchall())
        db.close()
        target.chmod(0o600)
        os.replace(target,DB)


def lookup(lat,lon,radius):
    if not (abs(lat)<=85.1 and abs(lon)<=180 and 0<radius<=2000):
        raise SystemExit('Use valid longitude, latitude within ±85.1 and radius 1–2000 m')
    db = sqlite3.connect(DB.as_uri()+'?mode=ro',uri=True)
    db.row_factory = sqlite3.Row
    for dist,i in sorted(nearby(db,lat,lon,radius)):
        row = db.execute("""select p.ref,p.lat,p.lon,p.levels,p.height,p.draftTier,b.ref as seed,t.digest
            from points p join points b on b.id=p.batch join tiles t on t.tile=substr(p.ref,1,instr(p.ref,'/')-1)
            where p.id=?""",(i,)).fetchone()
        print(json.dumps(dict(row,metres=round(dist,1),trainingEligible=False)))


def link():
    """Link every live approach to local candidates. Never assign identities by distance."""
    raw = subprocess.check_output(['node',str(Path(__file__).with_name('routes.mjs')),'--anchors'])
    db = sqlite3.connect(DB.as_uri()+'?mode=ro',uri=True)
    total = covered = links = 0
    with tempfile.TemporaryDirectory(dir=WORK) as temp:
        target = Path(temp)/'anchors.jsonl'
        with target.open('w',encoding='utf8') as f:
            for line in raw.splitlines():
                key,lat,lon = json.loads(line)
                hits = []
                for distance,i in sorted(nearby(db,lat,lon,180)):
                    ref,seed = db.execute('select p.ref,b.ref from points p join points b on p.batch=b.id where p.id=?',(i,)).fetchone()
                    hits.append([ref,round(distance,1),seed])
                total += 1
                covered += bool(hits)
                links += len(hits)
                f.write(json.dumps([key,hits],ensure_ascii=False)+'\n')
        target.chmod(0o600)
        os.replace(target,WORK/'neighbor-anchors-v1.jsonl')
    print('arrivals',total,'with draft candidates',covered,'without',total-covered,'links',links)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    actions = parser.add_mutually_exclusive_group(required=True)
    actions.add_argument('--link',action='store_true')
    actions.add_argument('--sweep',action='store_true')
    actions.add_argument('--near',nargs=2,type=float,metavar=('LAT','LON'))
    parser.add_argument('--radius',type=float,default=120)
    args = parser.parse_args()
    if args.sweep:
        sweep()
    elif args.link:
        link()
    else:
        lookup(*args.near,args.radius)

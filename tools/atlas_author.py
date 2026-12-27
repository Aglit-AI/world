"""Optional authoring step for a fresh edition of World. Python 3.9+.

Run atlas_author.py BASE_SQLITE COL_BASE_DWCA NEW_FOLDER after species.py.
Use a new working database. Never pass the active authoring DB or a client directory.
This adds the private v4 tables and writes a candidate projection for review.
A new taxonomic edition requires new reviewed aggregates and an updated DOI.
"""
import json,sqlite3,sys,zipfile,collections,xml.etree.ElementTree as ET
from pathlib import Path
DOI='10.48580/dgzzv'
def taxonomy(db,archive):
 z=zipfile.ZipFile(archive)
 if DOI not in z.read('eml.xml').decode():raise ValueError('Review source edition before updating')
 db.executescript("""
 CREATE TABLE col_release(edition TEXT PRIMARY KEY, doi TEXT NOT NULL, license TEXT NOT NULL);
 INSERT INTO col_release VALUES ('317052','10.48580/dgzzv','CC BY 4.0');
 CREATE TABLE col_name(
  col_id TEXT NOT NULL, accepted_id TEXT, status TEXT NOT NULL,
  canonical TEXT NOT NULL, authorship TEXT, kingdom TEXT, family TEXT, source_key TEXT, hybrid INTEGER NOT NULL);
 CREATE TABLE col_local_name(col_id TEXT NOT NULL, language TEXT NOT NULL, name TEXT NOT NULL, PRIMARY KEY(col_id,language,name)) WITHOUT ROWID;
 """)
 db.execute("INSERT INTO source VALUES (?,?,?,?)",('col-317052','Bánki et al. Catalogue of Life, 2026 Base (Catalogue of Life Foundation). Species-rank names and English/Spanish names extracted and normalized.','https://doi.org/'+DOI,'CC BY 4.0'))
 usage=collections.Counter();pending=[]
 with z.open('Taxon.tsv') as t:
  columns=t.readline().decode().strip().split('\t')
  if columns[7]!='dwc:taxonRank' or columns[25]!='dwc:family':raise ValueError('Unfamiliar archive')
  for n,line in enumerate(t,1):
   if n%500000==0:print('Catalogue rows',n,usage,flush=True)
   fields=line.rstrip(b'\r\n').split(b'\t')
   if fields[7]!=b'species':continue
   tid,parent,target,_,_,source,status,_,name,author,hybrid,genus,subgenus,specific=fields[:14]
   canonical=genus+b' '+specific if genus and specific and not hybrid else name.removesuffix(author).strip()
   if not canonical:continue
   if usage[status]==0:print('First status',status,tid,target,canonical[:90],fields[20][:40],flush=True)
   usage[status]+=1
   pending.append(tuple(v.decode().strip() or None for v in (tid,target,status,canonical,author,fields[20],fields[25],source))+(int(bool(hybrid)),))
   if len(pending)>=12000:
    db.executemany('INSERT INTO col_name VALUES (?,?,?,?,?,?,?,?,?)',pending);pending=[]
  db.executemany('INSERT INTO col_name VALUES (?,?,?,?,?,?,?,?,?)',pending)
 print('Indexing',usage,flush=True)
 db.execute('CREATE UNIQUE INDEX col_key ON col_name(col_id)')
 db.execute('CREATE INDEX col_lookup ON col_name(canonical)')
 db.execute('CREATE INDEX col_parent ON col_name(accepted_id) WHERE accepted_id IS NOT NULL')
 with z.open('VernacularName.tsv') as f:
  next(f)
  db.executemany('INSERT OR IGNORE INTO col_local_name VALUES (?,?,?)',((q[0],('es' if q[1]=='spa' else 'en'),q[2].strip()) for q in (s.decode().split('\t') for s in f) if len(q)>=3 and q[1] in ('eng','spa') and q[2].strip()))
 db.commit()
 print('Taxonomy indexed',flush=True)
def connect(file):
 db=sqlite3.connect(file)
 db.execute('PRAGMA foreign_keys=ON');db.execute('PRAGMA cache_size=-110000')
 return db

import gzip,re,functools
def build(db):
 db.executescript("""
 CREATE TABLE col_match(
  taxon TEXT PRIMARY KEY REFERENCES taxon, col_id TEXT NOT NULL REFERENCES col_name(col_id),
  matched_name TEXT NOT NULL, method TEXT NOT NULL CHECK(method IN('accepted','synonym'))
 ) WITHOUT ROWID;
 CREATE INDEX match_by_col ON col_match(col_id);
 CREATE TABLE col_alias(
  alias TEXT NOT NULL, taxon TEXT NOT NULL REFERENCES col_match(taxon),
  PRIMARY KEY(alias,taxon)
 ) WITHOUT ROWID;
 """)
 # Don't force a match for homonyms, unknown families, nothotaxa, unresolved synonyms or provisional names.
 matched=[]
 for tid,name,fam,kind in db.execute('SELECT id,scientific,family,kind FROM taxon'):
  kingdom='Plantae' if kind=='plant' else 'Animalia'
  rows=list(db.execute("""SELECT b.col_id,a.status,b.canonical FROM col_name a
   JOIN col_name b ON b.col_id=coalesce(a.accepted_id,a.col_id)
   WHERE a.canonical=? AND a.status IN ('accepted','synonym') AND a.hybrid=0
    AND b.status='accepted' AND b.hybrid=0 AND b.kingdom=? AND b.family=?""",(name,kingdom,fam)))
  if fam and len(set(r[0] for r in rows))==1:
   mid,how,canonical=min(rows,key=lambda r:r[1])
   matched.append((tid,mid,canonical,how))
 db.executemany('INSERT INTO col_match VALUES (?,?,?,?)',matched)
 print('Model links',len(matched),collections.Counter(q[3] for q in matched),flush=True)
 db.commit()
 # Modelled names have priority over an alternate spelling, and an alias
 # must not identify more than one accepted concept in its kingdom.
 unique=dict(db.execute('SELECT col_id,min(taxon) FROM col_match GROUP BY col_id HAVING count(*)=1'))
 pending=[]
 for cid,tid in unique.items():
  for name,kingdom in db.execute("""SELECT canonical,kingdom FROM col_name
    WHERE (col_id=? OR accepted_id=?) AND status IN ('accepted','synonym') AND hybrid=0""",(cid,cid)):
   if not name or not kingdom or not re.fullmatch('[A-Z][A-Za-z-]+ [a-z][a-z-]+',name):continue
   pending.append((name,tid))
 db.executemany('INSERT OR IGNORE INTO col_alias VALUES (?,?)',pending)
 print('checking aliases',len(pending),flush=True)
 db.execute("""DELETE FROM col_alias WHERE EXISTS(
   SELECT 1 FROM col_match m JOIN col_name a ON a.col_id=m.col_id
    JOIN col_name b ON b.canonical=col_alias.alias AND b.kingdom=a.kingdom
    WHERE m.taxon=col_alias.taxon AND b.status IN ('accepted','synonym','ambiguous synonym')
      AND (b.status='ambiguous synonym' OR coalesce(b.accepted_id,b.col_id)<>m.col_id))""")
 db.execute('CREATE INDEX aliases_of ON col_alias(taxon)')
 db.commit()
 print('Filtered',db.execute('select count(*) from col_alias').fetchone(),flush=True)

@functools.lru_cache(maxsize=1)
def evidence():
 return json.loads(gzip.decompress(Path(__file__).with_name('atlas-evidence.json.gz').read_bytes()))
def load(file):return evidence()[file]
def encode(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False)
def cell(y,x):return (y+90)*360+x+180
def factors(counts,totals,cuts):
 # Unknown when a censored tail could masquerade as a seasonal absence.
 n=sum(counts)
 if n<24 or min(totals)<15 or any(c and not k for k,c in zip(counts,cuts)):return None
 shares=[v/sum(totals) for v in totals]
 if min(shares)<.04:return None
 return [min(240,max(10,round(100*(k+12*p)/((n+12)*p)))) for k,p in zip(counts,shares)]
def ingest(db):
 db.executescript("""
 BEGIN;
 CREATE TABLE geo_cell(
  code INTEGER PRIMARY KEY, south INTEGER NOT NULL CHECK(south BETWEEN -90 AND 89),
  west INTEGER NOT NULL CHECK(west BETWEEN -180 AND 179), example TEXT,
  UNIQUE(south,west),CHECK(code=(south+90)*360+west+180));
 CREATE TABLE geo_effort(
  cell INTEGER NOT NULL REFERENCES geo_cell,source_id TEXT NOT NULL REFERENCES source,
  start_month INTEGER NOT NULL,total INTEGER NOT NULL,cutoff INTEGER NOT NULL,
  PRIMARY KEY(cell,source_id,start_month)) WITHOUT ROWID;
 CREATE TABLE geo_presence(
  cell INTEGER NOT NULL REFERENCES geo_cell,taxon TEXT NOT NULL REFERENCES taxon,
  source_id TEXT NOT NULL REFERENCES source,first_year INTEGER NOT NULL,last_year INTEGER NOT NULL,
  distinct_years INTEGER,reports INTEGER NOT NULL CHECK(reports>0),
  PRIMARY KEY(cell,taxon,source_id)) WITHOUT ROWID;
 CREATE INDEX geo_by_species ON geo_presence(taxon,cell);
 CREATE TABLE geo_count(
  cell INTEGER NOT NULL,taxon TEXT NOT NULL,source_id TEXT NOT NULL,
  start_month INTEGER NOT NULL CHECK(start_month BETWEEN 1 AND 12),span INTEGER NOT NULL CHECK(span IN(1,3)),
  reports INTEGER NOT NULL CHECK(reports>=0),season_pct INTEGER,
  PRIMARY KEY(cell,taxon,source_id,start_month),
  FOREIGN KEY(cell,taxon,source_id) REFERENCES geo_presence) WITHOUT ROWID;
 CREATE TABLE geo_contributor(
  cell INTEGER NOT NULL,taxon TEXT NOT NULL,source_id TEXT NOT NULL,
  dataset TEXT NOT NULL REFERENCES source, reports INTEGER NOT NULL CHECK(reports>0),
  PRIMARY KEY(cell,taxon,source_id,dataset),
  FOREIGN KEY(cell,taxon,source_id) REFERENCES geo_presence) WITHOUT ROWID;
 PRAGMA user_version=4;
 """)
 credits=load('obis-credits')
 db.executemany('INSERT INTO source VALUES (?,?,?,?)',[
 ('gbif-2016-25','GBIF.org occurrence search, Animalia, 2016–2025. CC0 observations grouped by World into quarterly facets (limit 600).','https://www.gbif.org/occurrence/search','CC0 1.0'),
 ('obis-2010-25',credits['citation'],credits['source'],'See contributing dataset licenses'),
 ('destination-names','World destination labels, includes GeoNames','https://www.geonames.org/','CC BY 4.0')])
 for uid,d in credits['datasets'].items():
  db.execute('INSERT INTO source VALUES (?,?,?,?)',('obis-'+uid,d['citation'] or d['title'],d.get('url') or d['obis'],d['license']))
 labels=load('cells'); effort=load('effort')
 origins={(i,y,x):(years,sets) for i,y,x,years,sets in load('obis-evidence')}
 marine=load('obis-rows')
 for y,x in sorted({tuple(map(int,key.split('_'))) for key in labels}|{(r[1],r[2]) for r in marine}):
  key=str(y)+'_'+str(x);code=cell(y,x)
  db.execute('INSERT INTO geo_cell VALUES (?,?,?,?)',(code,y,x,labels.get(key)))
  if key in effort:
   db.executemany("INSERT INTO geo_effort VALUES (?,'gbif-2016-25',?,?,?)",((code,m,n,c) for m,n,c in zip([12,3,6,9],*effort[key])))
 for src,first,rows in [('gbif-2016-25',2016,load('gbif-rows')),('obis-2010-25',2010,marine)]:
  for i,y,x,n,v in rows:
   key=str(y)+'_'+str(x);code=cell(y,x);tid='inat:'+str(i)
   issea=src.startswith('obis')
   years,sets=origins[i,y,x] if issea else (None,[])
   if sum(v)!=n or issea and sum(a[1] for a in sets)!=n:raise ValueError('Inconsistent totals')
   db.execute('INSERT INTO geo_presence VALUES (?,?,?,?,?,?,?)',(code,tid,src,first,2025,years,n))
   months=range(1,13) if issea else [12,3,6,9]
   pct=None if issea else factors(v,*effort[key])
   db.executemany('INSERT INTO geo_count VALUES (?,?,?,?,?,?,?)',((code,tid,src,m,1 if issea else 3,k,pct[j] if pct else None) for j,(m,k) in enumerate(zip(months,v))))
   db.executemany('INSERT INTO geo_contributor VALUES (?,?,?,?,?)',((code,tid,src,'obis-'+uid,q) for uid,q in sets))
def export(db,out):
 labels=dict(db.execute("SELECT code,coalesce(example,'') FROM geo_cell"))
 names=collections.defaultdict(dict)
 for cid,lang,n in db.execute("""SELECT col_id,language,min(name) FROM col_local_name
  GROUP BY col_id,language HAVING COUNT(*)=1"""):
  if len(n)<=80:names[cid][lang]=n
 matches={}
 for tid,cid,accepted,sci in db.execute("SELECT taxon,col_id,matched_name,scientific FROM col_match m JOIN taxon t ON t.id=m.taxon ORDER BY taxon"):
  match=[cid,accepted if accepted!=sci else None,names[cid].get('en'),names[cid].get('es')]
  while match[-1] is None:match.pop()
  matches[tid]=match
 aliases=collections.defaultdict(list)
 for alias,tid in db.execute("""SELECT alias,taxon FROM col_alias a JOIN taxon t ON t.id=a.taxon
    WHERE alias<>scientific ORDER BY alias,taxon"""):
  aliases[alias.lower()].append(int(tid[5:]) if tid.startswith('inat:') else tid)
 grouped=collections.defaultdict(dict)
 hist=collections.defaultdict(list)
 for code,tid,pct in db.execute("""SELECT cell,taxon,season_pct FROM geo_count WHERE season_pct IS NOT NULL
  ORDER BY cell,taxon,(start_month%12)"""):
  hist[code,tid].append(pct)
 for code,tid,src,n in db.execute("SELECT cell,taxon,source_id,reports FROM geo_presence ORDER BY cell,taxon,source_id"):
  num=int(tid[5:])
  a=grouped[code].setdefault(num,[num,0,hist.get((code,tid)),0])
  a[1]=max(n,a[1]);a[3]|=2 if src.startswith('obis') else 1
 cells={code:[labels[code],list(rows.values())] for code,rows in grouped.items()}
 result=dict(cells=cells,matches=matches,aliases=aliases,credits=load('obis-credits'))
 (out/'atlas.json.gz').write_bytes(gzip.compress(encode(result).encode(),mtime=0))
 stats=dict(cells=len(cells),names=len(matches),aliases=len(aliases),linkedNames=sum(len(a)>2 for a in matches.values()),
   seasonal=len(hist),edges=sum(map(len,grouped.values())),species=len({num for rows in grouped.values() for num in rows}),
   most=max(map(len,grouped.values())),both=sum(r[3]==3 for rows in grouped.values() for r in rows.values()))
 print(stats,flush=True)
 (out/'stats.json').write_text(encode(stats))

if __name__=='__main__':
 if len(sys.argv)!=4:sys.exit(__doc__)
 target,archive,out=map(Path,sys.argv[1:])
 if not target.is_file() or not archive.is_file():sys.exit('Missing input')
 db=connect(target)
 if db.execute('PRAGMA user_version').fetchone()!=(3,) or db.execute("SELECT 1 FROM sqlite_master WHERE name='col_name'").fetchone():
  sys.exit('Supply an unmodified schema 3 build')
 if db.execute('SELECT count(*) FROM taxon').fetchone()!=(100000,):sys.exit('Check model cohort')
 evidence()
 out.mkdir()
 try:
  with db:taxonomy(db,archive)
  with db:build(db)
  with db:ingest(db)
  if db.execute('PRAGMA foreign_key_check').fetchone():raise ValueError('Inconsistent evidence')
  export(db,out)
 finally:
  db.close()

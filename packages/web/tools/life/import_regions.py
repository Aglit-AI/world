from pathlib import Path
import zipfile,sqlite3,collections,sys
db=sqlite3.connect('db.sqlite')
db.execute('pragma cache_size=-95000')
z=zipfile.ZipFile('../atlas/col.zip')
db.executescript('''CREATE TABLE col_classification(col_id TEXT,phylum TEXT,class_name TEXT,order_name TEXT);
CREATE TABLE col_distribution(col_id TEXT, establishment TEXT,degree TEXT,location_id TEXT,location_name TEXT,country TEXT,citation TEXT);
''')
with db:
 with z.open('Taxon.tsv') as f:
  next(f);pending=[];totals=collections.Counter()
  for line in f:
   r=line.rstrip(b'\r\n').split(b'\t')
   if r[6]!=b'accepted' or r[7]!=b'species':continue
   totals[r[22]]+=1
   pending.append(tuple(v.decode() for v in (r[0],r[21],r[22],r[23])))
   if len(pending)>=16000:db.executemany('INSERT INTO col_classification VALUES (?,?,?,?)',pending);pending=[]
  db.executemany('INSERT INTO col_classification VALUES (?,?,?,?)',pending)
  print(sum(totals.values()),totals.most_common(25),flush=True)
 db.execute('CREATE UNIQUE INDEX col_classification_id ON col_classification(col_id)')
 print('classification ready',flush=True)
with db:
 with z.open('Distribution.tsv') as f:
  next(f);pending=[]
  for line in f:
   r=line.rstrip(b'\r\n').split(b'\t')
   pending.append(tuple(v.decode() for v in (r[0],r[1],r[2],r[7],r[8],r[9],r[10])))
   if len(pending)>=16000:db.executemany('INSERT INTO col_distribution VALUES (?,?,?,?,?,?,?)',pending);pending=[]
  db.executemany('INSERT INTO col_distribution VALUES (?,?,?,?,?,?,?)',pending)
 db.execute('CREATE INDEX col_distribution_id ON col_distribution(col_id)')
 db.execute('CREATE INDEX col_distribution_area ON col_distribution(location_id,col_id) WHERE location_id!=""')
 print('distribution ready',flush=True)
db.close()

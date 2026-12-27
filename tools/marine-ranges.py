"""Pack the OBIS speciesgrids snapshot. Usage: python marine-ranges.py /private/data.parquet
Input and working files live outside the game. Requires numpy, duckdb and pyarrow.
Credits and aggregation notes in tools/ocean-habitats.md.
"""
import csv,json,sys,gzip,collections
from pathlib import Path
import duckdb,numpy as np,pyarrow as pa,pyarrow.parquet as pq
source=Path(sys.argv[1]).resolve()
root=source.parent
db=duckdb.connect()
db.execute("set threads=3; set memory_limit='2GB'")
db.execute("set temp_directory=?",[str(root/'aggregate')])
db.read_parquet(str(source)).create_view('occ')
if '--pack' not in sys.argv:
    db.execute("""copy (select AphiaID,any_value(species) as species,any_value(kingdom) as kingdom,
      any_value(phylum) as phylum,any_value("class") as cl,any_value("order") as ord,
      any_value(family) as family,sum(records) as observations,count(*) as occupied
      from occ where species is not null group by AphiaID order by species) to ? (header,format csv)""",[str(root/'marine.csv')])
    db.execute('create table points (id int,tile int,n bigint)')
    for b in pq.ParquetFile(source).iter_batches(batch_size=250000,columns=['AphiaID','geometry','records']):
        g=b.column('geometry')
        if g.null_count or len(g.buffers()[2])!=b.num_rows*21:raise ValueError('Expected WKB points')
        coords=np.frombuffer(g.buffers()[2],dtype=[('tag','V5'),('x','<f8'),('y','<f8')])
        if not (coords['tag']==np.void(bytes([1,1,0,0,0]))).all():raise ValueError('Expected little-endian WKB point')
        tile=np.floor(coords['y']+90).astype('int32')*360+np.floor(coords['x']+180).astype('int32')
        chunk=pa.table({'id':b.column('AphiaID'),'tile':tile,'n':b.column('records')})
        db.register('batch',chunk)
        db.execute("insert into points select id,tile,sum(n) from batch group by 1,2")
        db.unregister('batch')
    db.execute("copy (select id,tile,sum(n)::bigint as n from points group by 1,2 order by 1,2) to ? (format parquet)",[str(root/'ranges.parquet')])
# Avoid merging distinct AphiaIDs with identical binomials.
with (root/'marine.csv').open() as f:
    names={int(r['AphiaID']):r['species'] for r in csv.DictReader(f)}
frequency=collections.Counter(names.values())
pages=[{} for _ in range(256)]
def store(ident,values):
    name=names[ident]
    if frequency[name]!=1:return
    h=0
    for ch in name:h=(31*h+ord(ch))%256
    pages[h][name]=values
db.read_parquet(str(root/'ranges.parquet')).create_view('areas')
query=db.execute('select id,list(tile order by tile) from areas group by id order by id')
while batch:=query.fetchmany(2048):
    for ident,values in batch:store(ident,values)
out=Path('assets/species')
sizes=[]
for i,page in enumerate(pages):
    data=gzip.compress(json.dumps(page,separators=(',',':')).encode(),compresslevel=6,mtime=0)
    (out/f'marine-{i}.bin').write_bytes(data)
    sizes.append(len(data))
print(sum(map(len,pages)),sum(sizes),max(sizes))

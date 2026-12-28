"""Compile aggregate, never point-level, GBIF cells. Input and working tables remain private.
Source: M. Trekels (2026), Global Biodiversity Data Cube at EQDGC Level 1, v2,
CC BY 4.0, doi:10.5281/zenodo.18474988. GBIF download doi:10.15468/dl.7q6xex.
Use uv run --no-project --with duckdb --with pyarrow python tools/life/cube.py CACHE.
"""
import gzip,json,sys,os
from pathlib import Path
import duckdb
import pyarrow.parquet as pq

src=Path(__file__).resolve().parents[2]/'assets'/'species'
cache=Path(sys.argv[1]).expanduser().resolve()
os.chdir(cache)
db=duckdb.connect('occurrence.db',config={'threads':1,'memory_limit':'520MB'})
db.execute("set preserve_insertion_order=false")
db.execute("set enable_geoparquet_conversion=false")
# A deterministic sample of blocks and column-only row groups. Partial atlas only.
def read(name):
    return json.load(gzip.open(src/name))
def gather():
    ranges=json.load(open('groups.json'))
    selected=list(range(5))
    with open('extract.parquet','wb') as f:
        f.write(Path('first').read_bytes())
        f.seek(11872868434);f.write(Path('footer').read_bytes())
        for i,a,b in json.load(open('column-ranges.json'))[11::19]:
            p=Path('columns-'+str(i))
            if not p.exists():continue
            assert p.stat().st_size==b-a
            f.seek(a);f.write(p.read_bytes());selected.append(i)
        for start in range(137,1737,137):
            p=Path('block-'+str(start))
            if not p.exists():continue
            assert p.stat().st_size==ranges[start+3][2]-ranges[start][1]
            f.seek(ranges[start][1]);f.write(p.read_bytes())
            selected.extend(range(start,start+4))
    parquet=pq.ParquetFile('extract.parquet')
    for i in sorted(set(selected)):
        dest=Path('monthly-'+str(i)+'.parquet')
        if dest.exists():continue
        tab=parquet.read_row_group(i,columns=['kingdom','family','species','eqdcellcode','yearmonth','occurrences','distinctobservers'],use_threads=False)
        db.register('monthly',tab)
        # Collapse four subcells to their parent degree. W000/S00 are the
        # cells immediately west/south of zero (verified against the polygons).
        db.execute("""copy (
          with raw as (
          select species,kingdom,family,try_cast(left(yearmonth,4) as int) as yr,yearmonth,
          case left(eqdcellcode,1) when 'W' then -1-try_cast(substr(eqdcellcode,2,3) as int) else try_cast(substr(eqdcellcode,2,3) as int) end as x,
          case substr(eqdcellcode,5,1) when 'S' then -1-try_cast(substr(eqdcellcode,6,2) as int) else try_cast(substr(eqdcellcode,6,2) as int) end as y,
          occurrences::int as n,distinctobservers::int as observers
          from monthly where regexp_full_match(eqdcellcode,'[EW][0-9]{3}[NS][0-9]{2}[ABCD]') and occurrences>0
          and family is not null and species is not null)
          select species,kingdom,family,((y+90)*360+x+180)::integer as cell,yearmonth,
          sum(if(yr>=2016,n,0))::integer as recent,
          max(if(yr>=2016,observers,0))::integer as observers
          from raw where x between -180 and 179 and y between -85 and 84 and yr between 1950 and 2025
          group by all) to '"""+str(dest)+".tmp' (format parquet, compression zstd)")
        db.unregister('monthly')
        Path(str(dest)+'.tmp').replace(dest)
        print('Row group',i,flush=True)
    Path('groups-used.json').write_text(json.dumps(sorted(set(selected))))

def names():
    if db.execute("select count(*) from information_schema.tables where table_name='taxa'").fetchone()[0]:return
    with open('taxa.ndjson','w') as f:
        for i in range(len(read('life-index.bin')[1])):
            for data in read(f'life-{i}.bin'):
                name,cid,k,cl,order,fam,shape,form,local,en,es=(data+[None]*11)[:11]
                if not k or not fam:continue
                cid=10000000000+int(cid,36)
                print(json.dumps(dict(num=local or cid,cid=cid,species=name,kingdom=k,family=fam,cl=cl,ord=order,shape=shape,form=form,en=en,es=es),ensure_ascii=False),file=f)
    db.execute("""create table taxa as select * from read_json('taxa.ndjson',format='newline_delimited',
        columns={num:'BIGINT',cid:'BIGINT',species:'VARCHAR',kingdom:'VARCHAR',family:'VARCHAR',
        cl:'VARCHAR',ord:'VARCHAR',shape:'VARCHAR',form:'VARCHAR',en:'VARCHAR',es:'VARCHAR'})
        qualify count(*) over(partition by kingdom,species)=1""")
    print('Catalogue identities',db.execute('select count(*) from taxa').fetchone(),flush=True)

def join():
    db.execute("""create or replace table joined as
       select t.num,m.cell, sum(m.recent)::integer as n, max(m.observers)::integer as observers,
       min(if(m.recent>0,m.yearmonth,null))<>max(if(m.recent>0,m.yearmonth,null)) as repeated
       from read_parquet('monthly-*.parquet') m
       join taxa t using(species,kingdom,family)
       group by t.num,m.cell""")
    print(db.execute("select count(*),count(distinct num),countif(n>=5 and (observers>=3 or repeated)),countif(n>=12 and (observers>=3 or repeated)) from joined").fetchall())
    print(db.execute("""select shape,count(distinct j.num),count(distinct j.num) filter(n>=5 and (observers>=3 or repeated)) from joined j join taxa using(num) group by all""").fetchall())

if __name__=='__main__':
    gather()
    names()
    if 'join' in sys.argv:join()

"""Fetch a deterministic sample of CC BY 4.0 EQDGC v2 row groups via public range reads.
Use a private cache outside the source tree, on a filesystem supporting sparse files.
uv run --no-project --with duckdb python tools/life/cube_parts.py CACHE
"""
import concurrent.futures,json,os,subprocess,sys,time
from pathlib import Path
import duckdb
url='https://zenodo.org/api/records/18474988/files/global_level1_country_v2.parquet/content'
size=11878104964
cache=Path(sys.argv[1]).expanduser()
cache.mkdir(exist_ok=True,parents=True)
os.chdir(cache)
def get(path,start,end):
    p=Path(path)
    if p.exists() and p.stat().st_size==end-start:return
    part=path+'.part'
    subprocess.run(['curl','-sSfL','--max-time','180','--retry','2','-r',f'{start}-{end-1}',url,'-o',part],check=True)
    if Path(part).stat().st_size!=end-start:raise ValueError(path)
    Path(part).replace(p)
    print('Received',path,flush=True)

if __name__=='__main__':
    get('footer',11872868434,size)
    Path('meta').write_bytes(b'PAR1'+Path('footer').read_bytes())
    db=duckdb.connect(config={'threads':1,'memory_limit':'300MB'})
    db.execute("set enable_geoparquet_conversion=false")
    relation="from parquet_metadata('meta')"
    for groups in (True,False):
        cols=',max(row_group_num_rows)' if groups else ''
        where='' if groups else "where path_in_schema not in ('cellCode','geometry')"
        rows=db.execute(f"""select row_group_id,min(coalesce(dictionary_page_offset,data_page_offset)),
              max(coalesce(dictionary_page_offset,data_page_offset)+total_compressed_size){cols}
              {relation} {where} group by 1 order by 1""").fetchall()
        if groups:blocks=rows
        Path('groups.json' if groups else 'column-ranges.json').write_text(json.dumps(rows))
    if not Path('first').exists() or Path('first').stat().st_size<blocks[4][2]:get('first',0,blocks[4][2])
    present=set(range(5))
    jobs=[]
    for i in range(137,1737,137):
        jobs.append(('block-'+str(i),blocks[i][1],blocks[i+3][2]))
        present.update(range(i,i+4))
    for i,a,b in rows[11::19]:
        if i not in present:jobs.append(('columns-'+str(i),a,b))
    def load(job):
        get(*job)
    with concurrent.futures.ThreadPoolExecutor(3) as pool:list(pool.map(load,jobs))

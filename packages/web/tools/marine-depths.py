"""Extract reported mid-depth quantiles from a pinned OBIS export outside World.
Usage: python tools/marine-depths.py /private/scratch (pyarrow, duckdb, urllib3).
Only the required column ranges are fetched. Do not redistribute individual records.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import os, sys, csv, json
import duckdb, pyarrow.parquet as pq, urllib3

os.chdir(sys.argv[1])
url='https://obis-products.s3.amazonaws.com/exports/obis_20230726.parquet'
http=urllib3.PoolManager(maxsize=10, retries=4, timeout=45)
def chunk(start,end):
    r=http.request('GET',url,headers={'Range':f'bytes={start}-{end-1}'})
    if r.status!=206 or len(r.data)!=end-start: raise ValueError(r.status)
    return r.data

total=int(http.request('HEAD',url).headers['Content-Length'])
tail=chunk(total-8,total)
start=total-8-int.from_bytes(tail[:4],'little')
with open('survey.parquet','wb') as out:
    out.write(b'PAR1')
    out.seek(start)
    out.write(chunk(start,total))
    out.flush()
    meta=pq.ParquetFile(out.name)
    def read(i):
        row=meta.metadata.row_group(i)
        parts=[('date_year','date_year'),('redlist_category','redlist_category')]
        parts.extend([('dataset_id','dataset_id'),('depth','absence'),('marine','AphiaID'),('basisOfRecord','basisOfRecord')])
        for a,b in parts:
            first,last=[row.column(meta.schema.names.index(k)) for k in (a,b)]
            pos=first.dictionary_page_offset or first.data_page_offset
            stop=(last.dictionary_page_offset or last.data_page_offset)+last.total_compressed_size
            os.pwrite(out.fileno(),chunk(pos,stop),pos)
    with ThreadPoolExecutor(10) as pool:
        for i,_ in enumerate(pool.map(read,range(meta.num_row_groups))):
            if i%100==0: print(i,flush=True)

with open('licenses.tsv','wb') as f:
    f.write(http.request('GET','https://obis-open-data.s3.amazonaws.com/licenses.tsv').data)
db=duckdb.connect()
db.execute('create table allowed(id varchar primary key)')
with open('licenses.tsv') as f:
    allowed=[r for r in csv.DictReader(f,delimiter='\t') if r['citation'] and any(prefix in r['license_url'] for prefix in ('creativecommons.org/licenses/by/4.0/','creativecommons.org/publicdomain/zero/1.0/'))]
db.executemany('insert or ignore into allowed values (?)',[(r['id'],) for r in allowed])
with open('sea-credits.json','w') as out:
    json.dump(allowed,out,ensure_ascii=False,indent=2)
db.execute("set threads=3; set memory_limit='2200MB'")
db.execute("""copy (select AphiaID, count(*) as reports, count(depth) as samples,
    floor(quantile_cont(depth,0.05))::int as shallow, ceil(quantile_cont(depth,0.95))::int as deep
    from (select AphiaID,case when depth between 0 and 11000 then depth end as depth
      from 'survey.parquet' where dataset_id in (select id from allowed) and marine=true and not absence and not dropped
      and date_year between 1950 and 2023 and coalesce(redlist_category,'') not in ('EX','EW')
      and lower(coalesce(basisOfRecord,'')) not like '%fossil%' and AphiaID is not null)
    group by AphiaID order by AphiaID) to 'depths.csv' (format csv, header)""")

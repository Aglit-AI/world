"""Compile the public range and taxonomy shards from reviewed evidence. Offline only."""
import json,gzip
from pathlib import Path
from collections import defaultdict

def bucket(word,n):
    h=0
    for c in word:h=(31*h+ord(c))%n
    return h

def atlas_pages(folder,emit):
    atlas=json.loads(gzip.decompress(Path(__file__).with_name('atlas.json.gz').read_bytes()))
    load=lambda key:json.loads((folder/(key+'.json')).read_text(encoding='utf8'))
    lookup={}
    for key in load('index')['keys']:
        for row in load('habitat-'+key):
            lookup[row[0]]=row[:7]+[row[8]]
    ranges=defaultdict(list)
    directory={}
    page={}
    size=0
    seq=0
    for code,(label,edges) in atlas['cells'].items():
        rows=[]
        for i,reports,months,bits in edges:
            base=lookup[i]
            rows.append(base[:7]+[reports,base[7],months,bits])
            ranges[str(i)].append([int(code),bits])
        cost=len(json.dumps(rows,ensure_ascii=False,separators=(',',':')).encode())+10
        if page and size+cost>92*1024:
            emit(f'grid-{seq}.json',page)
            page={};size=0;seq+=1
        directory[code]=[seq,label]
        page[code]=rows
        size+=cost
    if page:emit(f'grid-{seq}.json',page)
    for prefix,base,n in [('ranges',ranges,32),('names',atlas['matches'],128),('alias',atlas['aliases'],256)]:
        groups=[{} for _ in range(n)]
        for tid,payload in base.items():
            groups[bucket(tid,n)][tid]=payload
        for seq,group in enumerate(groups):emit(f'{prefix}-{seq}.json',group)
    emit('obis-credits.json',atlas['credits'])
    emit('geo.json',directory)

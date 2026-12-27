"""Bake a selected class of 3D models into the authoring DB, in bounded batches."""
from pathlib import Path
import sqlite3,json,subprocess,tempfile,sys
db=sqlite3.connect(sys.argv[1],timeout=180)
db.execute('PRAGMA foreign_keys=ON')
where="kind='plant'" if sys.argv[2]=='plants' else "kind<>'plant'"
cmd=Path(__file__).with_suffix('.mjs')
with tempfile.TemporaryFile('w+t') as rows:
    for tid,sci,kind,cl,family,order,traits in db.execute(f"""SELECT id,scientific,kind,class_name,family,order_name,traits_json FROM taxon
       WHERE {where} AND NOT EXISTS(SELECT 1 FROM model WHERE taxon=taxon.id AND revision='illustration-1' AND lod=0) ORDER BY evidence,id"""):
        num=int(tid.split(':')[1]) if tid.startswith('inat:') else tid
        rows.write(json.dumps([tid,[num,sci,'','',kind,cl,family,order,[],json.loads(traits)]])+'\n')
    rows.seek(0)
    proc=subprocess.Popen(['node',str(cmd)],stdin=rows,stdout=subprocess.PIPE)
    count=0
    while True:
        line=proc.stdout.readline()
        if not line:break
        tid,shape,w,h,d,n,digest,size=json.loads(line)
        blob=proc.stdout.read(size)
        if len(blob)!=size:raise ValueError(tid)
        db.execute("INSERT INTO model VALUES (?,'illustration-1',0,'illustration',?,?,?,?,?,?,?)",(tid,shape,w,h,d,n,digest,blob))
        count+=1
        if count%500==0:db.commit()
    db.commit()
    if proc.wait():raise SystemExit('Generation interrupted. Resume using the same command.')
    print(count,'new models')
db.close()

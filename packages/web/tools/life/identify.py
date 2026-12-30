"""Annual coarse plant counts and seasonal animal counts from retained public CC0 facets."""
from pathlib import Path
import json,re,collections,sqlite3,sys
def read(p):return json.loads(p.read_text())
def code(s,w):return (s+90)*360+w+180
def parse(folder,plants):
 raw=collections.defaultdict(list)
 for p in sorted(folder.glob('*.json')):
  y,x,q=map(int,p.stem.split('_'));n,obs=read(p)
  for full,n in obs.items():
   m=re.match(r'^([A-Z][a-zA-Z-]+ [a-z][a-z-]+)(?=$| [A-Z(])',full)
   if m:raw[m[1]].append([code(y,x),q,n])
 return raw
def gather():
 flora=parse(Path('flora'),True)
 fauna=parse(Path('../atlas/facets'),False)
 names={('Plantae',k) for k in flora}|{('Animalia',k) for k in fauna}
 print('source names',len(names),flush=True)
 ambiguous=set();accepted={};links={}
 d=sqlite3.connect('file:db.sqlite?mode=ro',uri=True)
 for k,name,cid,status,hyb in d.execute("SELECT kingdom,canonical,coalesce(accepted_id,col_id),status,hybrid FROM col_name WHERE kingdom='Animalia' OR kingdom='Plantae'"):
  key=(k,name)
  if key not in names or hyb:continue
  if status=='ambiguous synonym':ambiguous.add(key)
  if status not in ('accepted','synonym'):continue
  if accepted.setdefault(key,cid)!=cid:ambiguous.add(key)
  links[key]=cid
 print('matched',len(links),'ambiguous',len(ambiguous),flush=True)
 candidates=collections.defaultdict(lambda:collections.defaultdict(lambda:[0]*4))
 for key,cid in links.items():
  if key in ambiguous:continue
  records=(flora if key[0]=='Plantae' else fauna)[key[1]]
  for cell,q,n in records:candidates[cid][cell][q]+=n
 existing={cid for cid, in d.execute("select m.col_id from col_match m join taxon t on m.taxon=t.id where kind!='plant'")}
 res={};counts=collections.Counter()
 for cid,name,k,fam,hyb in d.execute("SELECT col_id,canonical,kingdom,family,hybrid FROM col_name WHERE status='accepted'"):
  if hyb or cid not in candidates:continue
  cl,o=d.execute("SELECT class_name,order_name FROM col_classification WHERE col_id=?",(cid,)).fetchone()
  if cid not in candidates or cid in existing or not fam:continue
  arr=[]
  for cell,qs in sorted(candidates[cid].items()):
   total=sum(qs)
   if k=='Plantae':
    if total<5:continue
    arr.append([cell,total])
   elif total>=4 and (sum(bool(x) for x in qs)>=2 or total>=12):
    arr.append([cell,total,qs])
  if not arr:continue
  res[cid]=[name,k,fam,cl,o,arr]
  counts[(k,cl)]+=1
 print('matched local',len(res),sum(len(v[-1]) for v in res.values()),counts.most_common(20),flush=True)
 Path('observed.json').write_text(json.dumps(res,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':gather()


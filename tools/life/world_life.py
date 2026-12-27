"""Compile the public data files from the private schema 4 + classification and distribution tables.
The private database and raw distribution text are not web assets.
"""
import sqlite3,collections,json,hashlib,zipfile,gzip,sys,re,math
from pathlib import Path
def enc(v):return json.dumps(v,separators=(',',':'),ensure_ascii=False).encode()
def read(p):return json.loads(Path(p).read_bytes())
def compress(v):return gzip.compress(enc(v),compresslevel=6,mtime=0)
def profile(d):
 form=d.get('form') or ' or '.join(d.get('habit') or [])
 return form
def formkey(s):
 if re.search('aquatic|hydro|parasite|epiphy|sapro|climb|vine|liana',s):return ''
 if 'shrub' in s:return 'shrub'
 if 'tree' in s:return 'tree'
 if 'grass' in s:return 'grass'
 return 'herb' if s else ''
def renderer(king,cl,fam,order,form):
 if not fam:return ''
 if king=='Plantae':
  return 'Plantae' if form and cl in ('Magnoliopsida','Liliopsida','Pinopsida','Polypodiopsida','Gnetopsida','Cycadopsida','Equisetopsida') else ''
 if king!='Animalia':return ''
 if cl in ('Insecta','Arachnida','Aves','Mammalia') and order:return cl
 if cl=='Reptilia' and order in ('Testudines','Squamata','Crocodylia'):return cl
 if cl=='Amphibia' and order in ('Anura','Caudata'):return cl
 if cl=='Teleostei' and order:return 'Actinopterygii'
 if cl in ('Bivalvia','Gastropoda','Cephalopoda') and order:return 'Mollusca'
 if order in ('Decapoda','Isopoda','Actiniaria','Xiphosurida','Polydesmida','Camarodonta','Scolopendromorpha','Balanomorpha','Forcipulatida','Scutigeromorpha','Anthoathecata','Echinolampadacea','Valvatida','Diadematoida','Phyllodocida','Julida','Pollicipedomorpha'):return 'Animalia'
 return ''
def number(cid):return 10000000000+int(cid,36)
def seasonal(v,effort):
 total,cut=effort
 if sum(v)<24 or min(total)<15 or min(total)<sum(total)*.04 or any(n==0 and c for n,c in zip(v,cut)):return None
 return [max(10,min(240,round(100*(n+12*w/sum(total))/((sum(v)+12)*w/sum(total))))) for n,w in zip(v,total)]
def run(db,observed,base,dest):
 db.execute('PRAGMA cache_size=-85000')
 aliases={};genus=collections.defaultdict(collections.Counter)
 habits={};baked={};wild={};latin={}
 for tid,name,kind,raw,cid in db.execute("""SELECT t.id,t.scientific,t.kind,t.traits_json,m.col_id
 FROM taxon t LEFT JOIN col_match m ON m.taxon=t.id"""):
  if kind!='plant':latin[name]=tid
  traits=json.loads(raw)
  if cid:
   if cid in aliases:aliases[cid]=False
   else:aliases[cid]=tid
  if kind=='plant':
   s=profile(traits)
   if cid and s:habits[cid]=s
   if s:
    key=formkey(s)
    if key:genus[name.split(' ')[0]][key]+=1
  if cid and (kind=='plant' or tid.startswith('inat:')):baked[cid]=[tid,name,kind,traits]
 def plantform(cid,name,fam):
  if cid=='3XHB5':return 'tree' # Magnolia grandiflora, https://plants.ces.ncsu.edu/plants/magnolia-grandiflora/
  if cid in habits:return habits[cid]
  if fam in ('Poaceae','Cyperaceae','Juncaceae'):return 'grass'
  if fam in ('Pinaceae','Cupressaceae','Araucariaceae'):return 'tree'
  groups=genus.get(name.split(' ')[0])
  if groups and len(groups)==1 and sum(groups.values())>=2:return next(iter(groups))
  if fam in ('Brassicaceae','Papaveraceae','Amaryllidaceae','Iridaceae','Liliaceae','Dryopteridaceae','Aspleniaceae'):return 'herb'
  return ''
 common=collections.defaultdict(dict)
 for cid,lang,n in db.execute("SELECT col_id,language,min(name) FROM col_local_name GROUP BY col_id,language HAVING count(*)=1"):
  if len(n)<=74:common[cid][lang]=n
 common['3XHB5']={'en':'Southern magnolia','es':'Magnolio común'}
 book=read(base/'index.json')
 lookup={};field={};plants=collections.defaultdict(list)
 for i,key in enumerate(book['keys']):
  for row in read(base/('habitat-'+key+'.json')):lookup[row[0]]=row
  for tid,name,fam,traits,cid,n in db.execute("""SELECT t.id,t.scientific,t.family,t.traits_json,m.col_id,o.reports FROM occurrence o JOIN taxon t ON t.id=o.taxon JOIN col_match m ON m.taxon=t.id WHERE o.area=? AND t.kind='plant' ORDER BY t.id""",(key,)):
   if not aliases.get(cid):continue
   tr=json.loads(traits);form=profile(tr)
   if not formkey(form):continue
   plants[cid].append([i,n])
 effort={code:[[],[]] for code, in db.execute('select distinct cell from geo_effort')}
 for code,n,c in db.execute('SELECT cell,total,cutoff FROM geo_effort ORDER BY cell,(start_month%12)'):
  effort[code][0].append(n);effort[code][1].append(c)
 # Each species-cell appears once. Older rows keep their original, stable numeric ID.
 directory=read(base/'geo.json'); cells=collections.defaultdict(list);localLinks=[]
 for file in sorted(base.glob('grid-*.json')):
  for code,records in read(file).items():cells[int(code)]=records
 original={i for a in cells.values() for i,*_ in a}
 cities=[[] for _ in book['keys']]
 links=collections.defaultdict(list); entries={};supplied=collections.Counter()
 for cid in sorted(set(plants)|set(observed),key=lambda c:(c=='3XHB5',c)):
  if cid in aliases and not aliases[cid]:continue
  hit=observed.get(cid)
  if hit:name,king,fam,cl,order,sites=hit
  else:
   name,king,fam,cl,order=db.execute('SELECT n.canonical,n.kingdom,n.family,c.class_name,c.order_name FROM col_name n JOIN col_classification c USING(col_id) WHERE n.col_id=?',(cid,)).fetchone()
   sites=[]
  if name in latin:continue
  form=plantform(cid,name,fam) if king=='Plantae' else ''
  kind=renderer(king,cl,fam,order,form)
  if not kind or kind=='Plantae' and not formkey(form):continue
  if kind=='Plantae' and fam in ('Hydrocharitaceae','Nymphaeaceae','Zosteraceae','Potamogetonaceae','Alismataceae','Lemnaceae','Haloragaceae','Ceratophyllaceae','Pontederiaceae','Typhaceae','Nelumbonaceae'):continue
  if kind=='Mammalia' and order=='Cetacea' and fam not in ('Balaenopteridae','Eschrichtiidae','Delphinidae','Phocoenidae'):continue
  if kind=='Mammalia' and fam in ('Ziphiidae','Physeteridae','Balaenidae','Monodontidae','Kogiidae','Trichechidae','Dugongidae','Iniidae','Pontoporiidae','Platanistidae'):continue
  i=number(cid)
  if i in entries:raise ValueError(cid)
  label=common.get(cid,{})
  traits=({'form':form} if form else {})
  if kind=='Plantae' and cid in baked:traits=baked[cid][3]
  en=label.get('en','');es=label.get('es','')
  if cid in baked:
   localNames=dict(db.execute('select locale,label from name where taxon=?',(baked[cid][0],)))
   en=localNames.get('en') or en;es=localNames.get('es') or es
  entry=[i,name,en,es,'plant' if kind=='Plantae' else 'bird' if kind=='Aves' else 'animal',kind,fam,order,[],traits]
  entries[i]=entry
  supplied[kind]+=1
  def row(count,pct):
   return [i,name,kind,fam,order,'',[],count,None,pct,1,form]
  for link in sites:
   code,n=link[:2]
   pct=seasonal(link[2],effort[code]) if len(link)>2 else None
   cells[code].append(row(n,pct));links[i].append([code,1])
   localLinks.append([cid,code,n,link[2] if len(link)>2 else None,pct])
  for city,n in plants.get(cid,[]):
   cities[city].append(row(n,None))
   entry[8].append([city,n])
 print('local additions',len(entries),supplied,'links',len(localLinks),'surveyed plant links',sum(map(len,cities)),flush=True)
 dest.mkdir(exist_ok=True)
 def put(path,v):
  blob=compress(v) if path.endswith('.bin') else enc(v)
  if len(blob)>150000:raise ValueError((path,len(blob)))
  (dest/path).write_bytes(blob)
  return len(blob)
 areaLabels=dict(db.execute("select code,coalesce(example,'') from geo_cell"))
 for code,rows in sorted(cells.items()):
  directory[str(code)]=[code,areaLabels.get(code,'')]
  put('zone-'+str(code)+'.bin',rows)
 # Merge flora with local surveys. This replaces the separate habitat request.
 survey=[]
 for j,key in enumerate(book['keys']):
  rows=read(base/('habitat-'+key+'.json'))+cities[j]
  put('survey-'+key+'.bin',rows)
  survey.append(len(rows))
 put('zones.json',directory)
 buckets=[{} for _ in range(128)]
 for i,row in entries.items():buckets[i%128][str(i)]=[row,links[i]]
 for j,b in enumerate(buckets):put('ref-'+str(j)+'.bin',dict(sorted(b.items())) if j==97 else b)
 if (base/'fin-0.json').is_file():
  fin={r[1]:r[0] for i in range(64) for r in read(base/f'fin-{i}.json')}
  put('life-fish.json',sorted([[i,fin[row[1]]] for i,row in entries.items() if row[5]=='Actinopterygii' and row[1] in fin]))
 elif Path('life-fish.json').exists():put('life-fish.json',read('life-fish.json'))
 print('zones',len(cells),'survey refs',len(survey),'all animals before',len(lookup),flush=True)
 # Both inputs have the same order of accepted IDs in this pinned archive.
 a=db.execute("SELECT col_id,canonical,kingdom,family,hybrid FROM col_name NOT INDEXED WHERE status='accepted' ORDER BY rowid")
 b=db.execute('SELECT col_id,class_name,order_name FROM col_classification NOT INDEXED ORDER BY rowid')
 db.execute('CREATE TEMP TABLE alpha(name TEXT,cid TEXT,king TEXT,cl TEXT,ord TEXT,fam TEXT,hybrid INTEGER)')
 def species():
  for (cid,name,k,f,hy),(cid2,cl,o) in zip(a,b):
   if cid!=cid2:raise ValueError('Mismatched source sequence')
   yield (name,cid,k or '',cl,o,f or '',hy)
 db.executemany("INSERT INTO alpha VALUES (?,?,?,?,?,?,?)",species())
 print('classification joined',flush=True)
 pages=[];chunk=[];forms=collections.Counter();pageIndex={};total=0
 def save():
  put('life-'+str(len(pages))+'.bin',chunk)
  pages.append(chunk[0][0].lower())
  chunk.clear()
 for name,cid,k,cl,o,f,hy in db.execute("SELECT * FROM alpha ORDER BY name COLLATE NOCASE,cid"):
  num=number(cid)
  form=plantform(cid,name,f) if k=='Plantae' else ''
  group='' if hy else renderer(k,cl,f,o,form)
  if group:forms[group]+=1
  local=num if num in entries else None
  if not local and aliases.get(cid) and baked.get(cid) and baked[cid][2]!='plant':
   local=int(aliases[cid][5:])
  if local:pageIndex[cid]=[local,len(pages)]
  words=common.get(cid,{})
  row=[name,cid,k,cl,o,f,group,form,local,words.get('en'),words.get('es')]
  while not row[-1]:row.pop()
  chunk.append(row);total+=1
  if len(chunk)>=1200:save()
 if chunk:save()
 if total!=2195746:raise ValueError(total)
 put('life-index.bin',[total,pages])
 print('pages',len(pages),'renderable',sum(forms.values()),dict(forms),flush=True)
 Path('ecology-info.json').write_bytes(enc(dict(total=total,renderable=sum(forms.values()),forms=forms,entries=len(entries),classes=supplied,combos=len(localLinks),cells=len(cells),plantLinks=sum(map(len,cities)),animalBase=len(lookup),species=len(lookup)+len(entries),berkeley=len({r[0] for r in cells[45777]+read(base/'habitat-berkeley.json')+cities[book['keys'].index('berkeley')]}))))
 Path('site-links.json').write_bytes(enc(localLinks));Path('pageIndex.json').write_bytes(enc(pageIndex))
if __name__=='__main__':
 db=sqlite3.connect(sys.argv[1])
 db.execute('PRAGMA temp_store=FILE')
 run(db,read(sys.argv[2]),Path(sys.argv[3]),Path(sys.argv[4]))
 db.close()


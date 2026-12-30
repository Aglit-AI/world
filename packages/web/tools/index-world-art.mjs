// Materialize the public art catalog outside the game process.
// node tools/index-world-art.mjs [output directory]
// Keep authored modules small. Only this offline pass imports their metadata.
import {authoredArt} from './authored-art-map.mjs';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,writeFileSync,existsSync,readFileSync,renameSync,mkdtempSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {artTerms} from '../src/worlds/earth/districts/artCredits.js';
import {N} from '../src/worlds/earth/geography/projection.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const target=process.argv[2]||join(root,'assets/art-index');
const sources=['melbourne','vancouver','atlantic','euro','eastasia','westus','eastus','southern','garden','austral','plaza','nordic','frisco','trail','bayside','pacific','nile','andes','straits','harbour','concourse','brussels','jacaranda','fynbos','prairie','hangang','maguey','sakura','deccan','hanse','iberia','polder','sutro','savanna','fogbelt','lusitania','maple','istanbul','formosa','vistula','carioca','italia','hibernia','bohemia','donau','andesco','helvetia','flanders','adria','vlaams','baltica','fjord','mexplaza','southatlas','slovenia','lima','baywalk','civicwalk','baysteps','bayline','moscone','chileno','slovakia','pacifica','ube','bayshore','cypressbay','toronto','sunsetbay','embarcadero','presidioart','parkcast','clyde','fairmount','denver','oslo','perth','courroyale','boston','siam','paloalto','stanfordrodin','stanfordquad','murphygarden','bruinplaza','stonebend'];
// Limit the regional rollout to Buddha sites and their companion works.
const siamStations=new Set(['siam-walking','siam-roi','siam-muang','siam-lotus','siam-glass','siam-naga','siam-wheel']);
const chunk=24;
mkdirSync(target,{recursive:true});
// Keep the previous directory usable while a new revision is being written.
// In a shared game an open atlas can still be paging through the old index.
const stage=mkdtempSync(join(target,'.draft-'));
const db=new DatabaseSync('');
db.exec(`PRAGMA temp_store=FILE; PRAGMA cache_size=-16000;
 CREATE TABLE works(id TEXT PRIMARY KEY,tile INTEGER,doc TEXT,terms TEXT);
 CREATE TABLE postings(k TEXT,ord INTEGER,PRIMARY KEY(k,ord)) WITHOUT ROWID;`);
const add=db.prepare('INSERT INTO works VALUES (?,?,?,?)');
const put=db.prepare('INSERT OR IGNORE INTO postings VALUES (?,?)');
const tile=(lat,lon)=>Math.floor((lon+180)*N/360)+N*Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*N/2);
const words=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const mask=Buffer.alloc(2048);
const detail=authoredArt(db);
db.exec('BEGIN');
for(const region of sources){
 const module=await import(new URL('../src/worlds/earth/districts/'+region+'Art.js',import.meta.url));
 if(!existsSync(join(root,'src/worlds/earth/districts',region+'Models.js')))throw Error('No renderer for '+region);
 const renderer=readFileSync(join(root,'src/worlds/earth/districts',region+'Models.js'),'utf8');
 for(const [id,work] of Object.entries(module[region+'Art'])){
   if(region==='siam'&&!siamStations.has(id))continue;
   // Metadata may arrive before the corresponding model in a shared project.
   // Leave those records out of the published stations.
   if(['nordic','austral','plaza','frisco','trail','bayside','pacific','nile','andes','straits','harbour','concourse','brussels','jacaranda','fynbos','prairie','hangang','maguey','sakura','deccan','hanse','iberia','polder','sutro','savanna','fogbelt','lusitania','maple','istanbul','formosa','vistula','carioca','italia','hibernia','bohemia','donau','andesco','helvetia','flanders','adria','vlaams','baltica','fjord','mexplaza','southatlas','slovenia','lima','baywalk','civicwalk','baysteps','bayline','moscone','chileno','slovakia','pacifica','ube','bayshore','cypressbay','toronto','sunsetbay','embarcadero','presidioart','parkcast','clyde','fairmount','denver','oslo','perth','courroyale','boston','siam','paloalto','stanfordrodin','stanfordquad','murphygarden','bruinplaza','stonebend'].includes(region)&&!renderer.includes(id)){
     console.warn('Awaiting mesh:',id);continue;
   }
   if(typeof work.fact!=='string'||work.fact.includes(String.fromCharCode(10))||!work.hint||!work.name||
      !Number.isFinite(work.pitch)||!Array.isArray(work.view)||!Array.isArray(work.center)||
      ![...work.view,...work.center].every(Number.isFinite))throw Error('Invalid public art '+id);
   if(work.model!==region||!work.fact||!work.source||!work.view||!work.pose||!work.center||!work.radius||!work.credits?.length)throw Error('Incomplete station '+id);
   detail.insert(id,work.center);
   add.run(id,tile(...work.center),JSON.stringify([id,work]),artTerms(work));
 }
}
db.exec('COMMIT; CREATE INDEX geographic ON works(tile,id); BEGIN');
let total=0,page=[];
const digest=createHash('sha256');
function save(key,value){
 const data=JSON.stringify(value);
 digest.update(key+'\n'+data+'\n');
 writeFileSync(join(stage,key+'.json'),data);
}
for(const {tile,id,doc,terms} of db.prepare('SELECT * FROM works ORDER BY tile,id').iterate()){
 const quadrant=(tile%N>>7)+128*(Math.floor(tile/N)>>7);
 mask[quadrant>>3]|=1<<(quadrant&7);
 const ordinal=total++;
 page.push(JSON.parse(doc));
 if(page.length===chunk){save('p'+Math.floor(ordinal/chunk),page);page=[]}
 const keys=new Set(['g'+tile]);
 for(const word of words(terms)){
   const letters=Array.from(word);
   for(let n=1;n<=Math.min(letters.length,16);n++)keys.add('s'+letters.slice(0,n).join(''));
 }
 for(const k of keys)put.run(k,ordinal);
}
if(page.length)save('p'+Math.floor((total-1)/chunk),page);
db.exec('COMMIT');
// Address a posting by its token and the first ordinal of that block. Split
// long posting lists into runs, so even ubiquitous words can be paged.
let part=0,unit=0,dict=[],nodes=[],prior=null,ids=[],start=0;
function output(){
 if(!dict.length)return;
 const key='d'+part++;
 nodes.push([dict[0][0],key]);save(key,{data:dict});dict=[];unit=0;
}
function flush(){
 if(!ids.length)return;
 const key=prior+'!'+String(start).padStart(12,'0');
 dict.push([key,ids]);unit+=Buffer.byteLength(key)+ids.length*8+12;
 if(unit>32000)output();
 ids=[];start=0;
}
for(const {k,ord} of db.prepare('SELECT k,ord FROM postings ORDER BY k COLLATE BINARY,ord').iterate()){
 if(prior!==k){flush();prior=k}
 if(ids.length===1024){const next=ids.at(-1)+1;flush();start=next}
 ids.push(ord);
}
flush();output();
const artDetail=detail.emit(save);
db.close();
while(nodes.length>1){
 const prev=nodes;nodes=[];
 for(let j=0;j<prev.length;j+=128){
  const key='d'+part++,children=prev.slice(j,j+128);
  save(key,{children});nodes.push([children[0][0],key]);
 }
}
const manifest={total,chunk,artDetail,root:nodes[0]?.[1],mask:mask.toString('base64'),revision:digest.digest('hex').slice(0,16)};
manifest.folder='rev-'+manifest.revision+'/';
const folder=join(target,manifest.folder.slice(0,-1));
if(!existsSync(folder))renameSync(stage,folder);
else{
 // The same input produces the same pages. Discard only this invocation's
 // just-created, unpublished duplicate output files.
 const {unlinkSync,readdirSync,rmdirSync}=await import('node:fs');
 for(const key of readdirSync(stage))unlinkSync(join(stage,key));
 rmdirSync(stage);
}
const next=join(target,'.directory-'+process.pid);
writeFileSync(next,JSON.stringify(manifest));
renameSync(next,join(target,'directory.json'));
console.log(total+' stations, '+Math.ceil(total/chunk)+' pages, '+part+' index nodes, revision '+manifest.revision);

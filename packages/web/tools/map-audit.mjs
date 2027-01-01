// Private, offline evidence index. Run from the registered World root.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [op,file]=process.argv.slice(2);
const weights={footprint:20,elevation:15,layout:25,connections:15,openings:15,facilities:10};
const levels={direct:1,corroborated:.8,inferred:.5,weak:.2,unknown:0};
const text=x=>typeof x==='string'&&x.trim().length>0;
function check(ok,msg){if(!ok)throw Error(msg)}
const fields=['ticket','site','mapId','level','revision','beforeBuild','afterBuild','pose','change','walk','limitations'];
function score(r){
 for(const k of fields)check(text(r[k]),'Missing '+k);
 let sum=0,total=0;
 for(const [k,w] of Object.entries(weights)){
  const a=r.evidence?.[k];check(text(a?.reason),k+': explain evidence or gap');
  if(a.grade==='na')continue;
  check(Object.hasOwn(levels,a.grade),k+': invalid grade');
  if(a.grade!=='unknown')check(text(a.source),k+': cite source or inference basis');
  sum+=w*levels[a.grade];total+=w;
 }
 check(total>0,'No applicable criteria');
 return Math.round(100*sum/total);
}
const views=['sceneBefore','sceneAfter','mapBefore','mapAfter'];
function picture(dir,name){
 if(!text(name)||!/^[-a-zA-Z0-9_ .]+\.(png|jpe?g|webp)$/i.test(name))return;
 const p=path.join(dir,name);
 if(fs.existsSync(p)&&fs.lstatSync(p).isFile()&&fs.statSync(p).size>0)return p;
}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function render(f){
 const r=JSON.parse(fs.readFileSync(f,'utf8')),n=score(r);
 check(r.confidence===n&&r.rubric===1,'Re-score receipt');
 const pics=views.map(k=>picture(path.dirname(f),r[k]));
 const pair=pics.every(Boolean)&&pics[0]!==pics[1]&&pics[2]!==pics[3]&&r.beforeBuild!==r.afterBuild;
 return '<article><b>'+esc(r.ticket)+' · '+esc(r.revision)+'</b><h2>'+esc([r.site,r.mapId,r.level].join(' / '))+' — '+n+'/100</h2><strong>'+(pair?'Files attached · inspect views':'Incomplete proof')+'</strong><p>'+esc(r.change)+'</p><div>'+pics.map((p,i)=>'<section>'+['Before','After','Map before','Map after'][i]+(p?'<a href="'+pathToFileURL(p)+'"><img loading="lazy" src="'+pathToFileURL(p)+'"></a>':' · missing')+'</section>').join('')+'</div><p>'+esc(r.beforeBuild+' → '+r.afterBuild+' · '+r.pose)+'</p><p>Walk: '+esc(r.walk)+' · Limitations: '+esc(r.limitations)+'</p><table>'+Object.keys(weights).map(k=>{const a=r.evidence[k];return '<tr><th>'+k+'<td>'+esc(a.grade)+'<td>'+esc(a.reason)+'<td>'+esc(a.source)}).join('')+'</table></article>';
}
if(op==='template'){
 const blank=keys=>Object.fromEntries(keys.map(k=>[k,'']));
 console.log(JSON.stringify({...blank([...fields,...views]),evidence:Object.fromEntries(Object.keys(weights).map(k=>[k,{grade:'unknown',source:'',reason:''}]))},null,2));
}else if(op==='score'){
 const r=JSON.parse(fs.readFileSync(file,'utf8'));r.confidence=score(r);r.rubric=1;
 const out=path.join(path.dirname(file),path.basename(file,'.json')+'.audit.json');
 fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n',{flag:'wx',mode:0o600});
 console.log(out,r.confidence+'/100');
}else if(op==='report'){
 const root='tools/_local/map-audit';
 const cards=[];
 function walk(dir){for(const d of fs.readdirSync(dir,{withFileTypes:true})){
  if(d.name.startsWith('.'))continue;
  const f=path.join(dir,d.name);
  if(d.isDirectory())walk(f);
  else if(d.isFile()&&d.name.endsWith('.audit.json'))try{cards.push(render(f))}catch(e){cards.push('<p>Invalid receipt · '+esc(f)+' · '+esc(e.message)+'</p>')}
 }}
 walk(root);
 console.log('<!doctype html><meta charset=utf-8><title>World map audit</title><style>body{font:16px/1.5 system-ui;background:#f0f4f7;color:#153042;margin:4% auto;width:92%;max-width:1100px}article{padding:24px;background:white;margin:2em 0}div{display:grid;grid-template-columns:1fr 1fr;gap:12px}img{width:100%;display:block}td,th{padding:6px;text-align:left;border-bottom:1px solid #ddd}strong{color:#995123}</style><h1>World map audit</h1>Private · Evidence score, not a probability or gameplay approval. Click a view to inspect it.'+(cards.join('')||'<p>No scored receipts yet.</p>'));
}else throw Error('Use template, score FILE.json, or report');

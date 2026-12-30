// Offline inventory only. No artist code from visit files is executed.
import {registerHooks} from 'node:module';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {join,relative} from 'node:path';

const root=fileURLToPath(new URL('../../',import.meta.url));
const dir=join(root,'tools/discoveries');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32000000});
const publish=process.argv[2]==='--index';
const live=process.argv[2]==='--live';
const anchors=process.argv[2]==='--anchors';
const query=process.argv[2]==='--find' && process.argv.slice(3).join(' ').trim().toLowerCase();
if(!live&&!publish&&!query&&!anchors)throw Error('Use --index, --live, or --find NAME_OR_ID');
const head=git('rev-parse','HEAD').trim();
const files=new Map(git('ls-tree','-r',head,'src').trim().split('\n').map(row=>{
  const [meta,path]=row.split('\t');return [path,meta.split(' ')[2]];
}));
const changed=new Set(git('diff','--relative','--name-only',head,'--','src').trim().split('\n'));
const three=new URL('../../assets/vendor/three/build/three.module.js',import.meta.url).href;
const hooks=registerHooks({
  resolve(id,ctx,next){return next(id==='three'?three:id,ctx)},
  load(url,ctx,next){
    if(publish&&url.startsWith('file:')){
      const path=relative(root,fileURLToPath(url));
      if(path.startsWith('src/')){
        if(!files.has(path))throw Error('Untracked input '+path);
        if(changed.has(path))return {shortCircuit:true,format:'module',source:git('show',head+':./'+path)};
      }
    }
    return next(url,ctx);
  }
});
const events=new EventTarget();
for(const key of ['addEventListener','removeEventListener'])globalThis[key]??=events[key].bind(events);
const {popularEpicenters}=await import('../../src/worlds/earth/districts/atlas.js');
const {canonical}=await import('../../src/worlds/earth/districts/popularRegistry.js');
const {visitTiles}=await import('../../src/worlds/earth/districts/visitIndex.js');
const {ids,stops}=await popularEpicenters();
hooks.deregister();
const alias=new Map(stops.map(p=>[p,[]]));
for(const [id,p] of ids)alias.get(p).push(id);
const visits=new Set(Object.values(visitTiles).flat());
if(!publish){
  for(const path of git('ls-files','--others','--exclude-standard','src/worlds/earth/districts/visits').trim().split('\n')){
    if(/^src\/worlds\/earth\/districts\/visits\/[a-zA-Z0-9_-]+\.js$/.test(path)){
      files.set(path,null);changed.add(path);
    }
  }
}
const index=new Map(), rows=[];
for(const [path,hash] of files){
  const match=path.match(/^src\/worlds\/earth\/districts\/visits\/([^/]+)\.js$/);
  if(!match)continue;
  const file=match[1]+'.js', key=canonical(match[1].replace(/_\d+_\d+$/,''));
  const source=publish&&changed.has(path)?git('show',head+':./'+path):readFileSync(join(root,path),'utf8');
  const refs=[],uncertainty=[],topics={};
  const labels={
    openings:/glass|glaz|window|jamb|threshold|door/i,
    stairs:/stair|landing|riser|ramp|lift|elevator/i,
    roof:/roof|ridge|eaves|parapet/i,
    survey:/lidar|survey|datum|measur|dimension/i,
    plans:/plans?\b|floor|level|interior/i,
    nature:/species|plant|tree|habitat|wildlife/i,
    water:/water|shore|bank|canal|river/i
  };
  source.split('\n').forEach((line,i)=>{
    if(!line.trimStart().startsWith('//'))return;
    for(const [key,pattern] of Object.entries(labels))if(pattern.test(line))topics[key]??=i+1;
    if(/https?:\/\/|source:|survey|LiDAR|floor plan|conservation|fig(?:ure)?[. ]|OSM\b|OpenStreetMap/i.test(line))refs.push(i+1);
    if(/infer|estimat|unverified|unknown|assum|approx|interpret|reconstruct|not (?:a |an )?survey/i.test(line))uncertainty.push(i+1);
  });
  const record={file,blob:hash,indexed:visits.has(file),refs,uncertainty,topics};
  if(!publish&&changed.has(path))record.modified=true;
  rows.push(record);
  if(!index.has(key))index.set(key,[]);
  index.get(key).push(record);
}
const points=stops.map(p=>{
  const keys=alias.get(p);
  if(!keys.length)throw Error('Missing identity');
  return {id:keys[0],keys,name:p.name,loc:p.loc,modules:keys.flatMap(k=>index.get(k)??[])};
}).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
const rad=Math.PI/180;
function metres([a,b],[x,y]){
  const h=Math.sin((a-x)*rad/2)**2+Math.cos(a*rad)*Math.cos(x*rad)*Math.sin((b-y)*rad/2)**2;
  return 12742017.6*Math.asin(Math.sqrt(Math.min(1,h)));
}
const groups=[],seen=new Set();
for(const p of points){
  if(seen.has(p.id))continue;
  const candidates=[];
  for(const q of points){
    if(Math.abs(q.loc[0]-p.loc[0])>.002||q===p||seen.has(q.id))continue;
    const d=metres(p.loc,q.loc);
    if(d<=180)candidates.push([q,d]);
  }
  const group=[[p,0],...candidates.sort((a,b)=>a[1]-b[1]).slice(0,4)];
  for(const [q] of group)seen.add(q.id);
  groups.push(group.map(([q,d])=>[q.id,Math.round(d)]));
}
if(seen.size!==stops.length)throw Error('Incomplete inventory');
if(anchors){
  for(const {id,loc} of points)console.log(JSON.stringify([id,...loc]));
}else if(query){
  const notes=JSON.parse(readFileSync(join(dir,'findings.json'),'utf8'));
  const same=(key)=>canonical(key)===canonical(query);
  const matches=points.filter(p=>p.keys.some(same)||String(p.name).toLowerCase().includes(query)||notes.some(n=>p.keys.includes(canonical(n.id))&&n.name.toLowerCase().includes(query)));
  const linked=new Set(notes.filter(r=>r.name.toLowerCase().includes(query)).map(r=>r.id));
  for(const p of matches){
    const nearby=points.filter(q=>q!==p&&Math.abs(q.loc[0]-p.loc[0])<.002)
      .map(q=>[q.id,metres(q.loc,p.loc)]).filter(([,d])=>d<=180).sort((a,b)=>a[1]-b[1]);
    const group=groups.find(g=>g.some(([id])=>id===p.id));
    console.log(JSON.stringify({...p,group,nearby:nearby.map(([id,d])=>[id,Math.round(d)])}));
  }
  for(const row of rows.filter(r=>r.file.toLowerCase().includes(query)||linked.has(r.file.split('_')[0])))console.log(JSON.stringify(row));
  for(const row of notes.filter(r=>JSON.stringify(r).toLowerCase().includes(query)||matches.some(p=>p.keys.includes(canonical(r.id)))))
    console.log(JSON.stringify({...row,stale:files.get(row.path)!==row.blob||changed.has(row.path)}));
}else{
  if(publish){
    for(const [name,data] of [['routes',groups],['modules',rows]]){
      const path=join(dir,name+'.jsonl'),tmp=path+'.'+process.pid;
      writeFileSync(tmp,data.map(x=>JSON.stringify(x)+'\n').join(''),{flag:'wx'});
      renameSync(tmp,path);
    }
  }
  console.log({stops:points.length,groups:groups.length,singletons:groups.filter(g=>g.length===1).length,
    modules:rows.length,indexed:visits.size,withReferences:rows.filter(r=>r.refs.length).length,
    withUncertainty:rows.filter(r=>r.uncertainty.length).length});
}

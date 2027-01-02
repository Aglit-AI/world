// World work allocator. The public route list is the source of truth.
// Leases coordinate agents on this checkout only. Run from the source checkout
// before delegating a task to any remote device. No reports or player data here.
import {statfsSync,readFileSync,writeFileSync,mkdirSync,renameSync,unlinkSync} from 'node:fs';
import {randomUUID,createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const path=join(root,'DISTRICTS.md'),work=join(root,'tools','_districts');
const [op='status',arg,token]=process.argv.slice(2);
const doc=readFileSync(path,'utf8');
const rows=doc.split('\n').filter(l=>/^\| [a-z][a-z0-9-]* \|/.test(l)).map(line=>{
  const parts=line.split('|').slice(1,-1).map(x=>x.trim());
  const [id,...brief]=parts,status=brief.pop();
  return {id,status,brief:brief.join(' · ')};
});
if(!rows.length||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Check route IDs in DISTRICTS.md.');
const disk=statfsSync(root);
const freeGiB=Math.floor(disk.bavail*disk.bsize/2**30*10)/10;
const now=Date.now(),out=value=>console.log(JSON.stringify(value,null,2));
const lease=id=>join(work,id+'.json');
function read(id){
  try{return JSON.parse(readFileSync(lease(id),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
}
const task=rows.find(t=>t.id===arg);
// Only the read-only inventory commands load the client map. Ruby Hill
// imports the ski renderer and its input listeners with its place metadata.
// Match index.html's import map and isolate those listeners during discovery.
async function readEpicenters(){
  const {registerHooks}=await import('node:module');
  const three=new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href;
  const hooks=registerHooks?.({resolve(id,context,next){
    return next(id==='three'?three:id,context);
  }});
  const events=new EventTarget(),installed=[];
  try{
    for(const key of ['addEventListener','removeEventListener']){
      if(key in globalThis)continue;
      globalThis[key]=events[key].bind(events);
      installed.push(key);
    }
    const {popularEpicenters}=await import('../src/berkeley/atlas.js?epicenters');
    return await popularEpicenters();
  }finally{
    hooks?.deregister();
    for(const key of installed)delete globalThis[key];
  }
}
async function audit(){
  const {detailedAreas}=await import('../src/berkeley/detailedAreas.js');
  const {stops}=await readEpicenters();
  const authored=rows.filter(r=>r.status==='Authored · map checked');
  const review=rows.filter(r=>r.status.includes('review'));
  const queued=rows.filter(r=>r.status==='Queued');
  const needsLocation=rows.filter(r=>r.status==='Needs location');
  const ids=list=>list.map(r=>r.id);
  const checked=new Set(ids(authored));
  function routeId(id){
    if(rows.some(r=>r.id===id))return id;
    return id.replace(/^berkeley-/,'cal-').replace(/^cal-campanile$/,'cal-tower');
  }
  // Each [longitude,latitude] ring is a separate exterior, including the
  // two walks in the Glade. A point in overlapping rings counts only once.
  function contains(ring,lat,lon){
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [x,y]=ring[i],[u,v]=ring[j];
      if((y>lat)!==(v>lat)&&lon<x+(lat-y)*(u-x)/(v-y))inside=!inside;
    }
    return inside;
  }
  const rings=detailedAreas.flatMap(a=>a.polygons.filter(p=>p.length>=3)
    .map(points=>({id:routeId(a.id),points})));
  const mapped=new Set(ids(rings));
  const notes=new Map([...doc.matchAll(/^- \*\*([a-z][\w-]*)\*\* · (.*)$/gm)].map(m=>[m[1],m[2]]));
  // Read only the approach at the start of a row or field note.
  const location=/^(?:[^|·()[\]]*?\s)?(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)\b/;
  const starts=[];
  for(const r of rows){
    const m=location.exec(r.brief)||location.exec(notes.get(r.id)||'');
    if(m&&Math.abs(+m[1])<=90&&Math.abs(+m[2])<=180)starts.push({...r,lat:+m[1],lon:+m[2]});
  }
  function distance(lat,lon,r){
    const rad=Math.PI/180;
    const a=Math.sin((lat-r.lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(r.lat*rad)*Math.sin((lon-r.lon)*rad/2)**2;
    return 12742000*Math.asin(Math.min(1,Math.sqrt(a)));
  }
  const pins=new Map();
  for(const {areaId,loc:[lat,lon],name} of stops){
    pins.set(areaId,{lat,lon,name});
  }
  const untracked=[];
  let inCheckedRings=0,inOtherRings=0,nearReviewStart=0,nearOtherStart=0;
  for(const {lat,lon,name} of pins.values()){
    const hits=rings.filter(r=>contains(r.points,lat,lon));
    if(hits.some(r=>checked.has(r.id))){inCheckedRings++;continue}
    if(hits.length){inOtherRings++;continue}
    let nearest,metres=Infinity;
    for(const r of starts){
      const d=distance(lat,lon,r);
      if(d<metres){nearest=r;metres=d}
    }
    if(metres<=50){
      if(nearest.status.includes('review'))nearReviewStart++;else nearOtherStart++;
    }else untracked.push({name,metres,from:nearest?.id});
  }
  const available=r=>!(read(r.id)?.until>now);
  out({
    routes:{total:rows.length,authoredMapChecked:authored.length,review:review.length,queued:queued.length,
      needsLocation:needsLocation.length,other:rows.length-authored.length-review.length-queued.length-needsLocation.length,
      withCoordinates:starts.length},
    map:{areas:detailedAreas.length,rings:rings.length,authoredWithoutRing:ids(authored).filter(id=>!mapped.has(id)),
      mappedWithoutCheckedRoute:[...mapped].filter(id=>!checked.has(id))},
    pins:{unique:pins.size,inCheckedRings,inOtherRings,nearReviewStart,nearOtherStart,untrackedByCoordinates:untracked.length},
    next:{review:ids(review.filter(available)),queued:ids(queued.filter(available).slice(0,3)),
      nearestUntracked:untracked.sort((a,b)=>a.metres-b.metres).slice(0,5)
        .map(p=>p.from?p.name+' · '+Math.round(p.metres)+' m from '+p.from:p.name)}
  });
}

// Compile from the actual prompts so changes reach every new assignment.
// No network, task mutations or progress messages. Output stays private.
function artistBriefs(){
  const spec=readFileSync(join(root,'skills/world-district/ONE-SHOT.md'),'utf8');
  function brief(label,terms){
    const fence='```';
    const parts=spec.split(fence+label+'\n');
    const body=parts[1]?.split('\n'+fence)[0]?.trim();
    if(parts.length!==2||!body||terms.some(term=>!body.includes(term)))
      throw Error('Invalid artist brief: '+label);
    return body;
  }
  const identity=['[canonical ID]','[claim and evidence path]'];
  const shared=brief('shared',[...identity,'notifications=true','require_review=false','before-and-after']);
  const tiers=[
    brief('tier0',['Tier 0','floor plans','bathrooms','maps']),
    brief('tier1',['Tier 1','aerial view','street-level photos','Street View'])
  ];
  const lore=brief('text',[...identity,'lore','characters','species','clothing']);
  if(op==='artist-hints'){
    const block=spec.split('```artist-hints\n')[1]?.split('\n```')[0];
    const phases=['research','site','shell','rooms','finish','map','walk','lore','handoff'];
    const hints=block?.trim().split('\n').map(row=>row.split('|'));
    if(hints?.length!==phases.length||hints.some(([phase,message,...rest],i)=>
      phase!==phases[i]||!message?.trim()||rest.length))throw Error('Invalid artist hints');
    console.log(JSON.stringify(Object.fromEntries(hints),null,2));
    return;
  }
  const id=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9._-]{0,95}$/i.test(x);
  const text=x=>typeof x==='string'&&!!x.trim()&&!/[\x00-\x1f]/.test(x);
  function render(template,r){
    if(!id(r.site)||!text(r.claim))throw Error('Require a canonical site and claim');
    const prompt=template.replace('[canonical ID]',()=>r.site).replace('[claim and evidence path]',()=>r.claim);
    if(prompt.length>12000||prompt.trim().split(/\s+/).length>=500)throw Error('Shorten the claim for '+r.site);
    return prompt;
  }
  const raw=readFileSync(arg,'utf8');
  if(op==='artist-lore'){
    const r=JSON.parse(raw);
    if(r.buildingStatus!=='approved'||r.reviewedBuild!==r.build||r.reviewer===r.artistChat||
      ![r.artistChat,r.build,r.walkEvidence,r.reviewer].every(text)||
      !r.files||!Object.keys(r.files).length)throw Error('Missing building walkthrough receipt');
    for(const [file,digest] of Object.entries(r.files)){
      if(!/^src\/[a-z0-9_.\/-]+$/i.test(file)||file.split('/').includes('..')||
        createHash('sha256').update(readFileSync(join(root,file))).digest('hex')!==digest)
        throw Error('Recheck the changed building before lore: '+file);
    }
    return out({artistChat:r.artistChat,site:r.site,build:r.build,walkEvidence:r.walkEvidence,message:render(lore,r)});
  }
  const [header,...claims]=raw.trim().split(/\r?\n/).map(line=>JSON.parse(line));
  const {project,owners,teamGroup,employeeGroup,blockersOnly=true}=header;
  if(typeof blockersOnly!=='boolean')throw Error('blockersOnly must be boolean');
  if(![project,teamGroup,employeeGroup].every(id)||!Array.isArray(owners)||!owners.length||
     owners.length>128||!owners.every(id)||new Set(owners).size!==owners.length||!claims.length)
    throw Error('Invalid queue header or empty claims');
  const known=new Set();
  const jobs=claims.map(r=>{
    const {site,name,output}=r;
    // The Staging scheduler represents a pooled row by omitting fixed owner.
    // Never turn a typo or a conflicting explicit pin into an open claim.
    if(r.assignee!==undefined&&r.owner!==undefined&&r.assignee!==r.owner)
      throw Error('Conflicting owner and assignee for '+site);
    const assignee=r.assignee!==undefined?r.assignee:
      r.owner!==undefined?r.owner:header.assignee;
    const owner=assignee==='any'?undefined:assignee;
    const {tier=r.pass==='building'?0:1,pass=tier===0?'building':'exterior'}=r;
    if(pass!=='exterior'&&pass!=='building')throw Error('Unknown artist pass for '+site);
    if(!Number.isInteger(tier)||tier<0||tier>1||(tier===0)!==(pass==='building'))
      throw Error('Invalid tier or conflicting pass for '+site);
    // Keep one queue identity per site across passes.
    const routing='Follow-up tasks inherit teamConcurrencyId='+teamGroup+' and employeeConcurrencyId='+employeeGroup+'.';
    const policy=blockersOnly
      ? 'blockersOnly=true. Decide routine questions per SKILL.md. If genuinely blocked, save and pause once without polling.'
      : 'blockersOnly=false. Ask for clarification when needed. Respect all permission boundaries.';
    const message=render(policy+'\n'+shared+'\n\n'+tiers[tier]+'\n'+routing,r);
    if(!text(name)||name.length>100||!text(output)||output.length>512||
      !output.split('/').every(part=>id(part)&&!part.endsWith('.'))||
      (owner!==undefined&&!owners.includes(owner))||r.message!==undefined||r.artistChat)
      throw Error('Check assignment or resume original artist for '+site);
    for(const key of ['site:'+site,'file:'+output]){
      if(known.has(key.toLowerCase()))throw Error('Duplicate '+key);
      known.add(key.toLowerCase());
    }
    return {site,name,owner,output,scope:'building',key:site,message};
  });
  for(const line of [{project,owners,teamGroup,employeeGroup,notifications:true,require_review:false},...jobs])console.log(JSON.stringify(line));
}

if(op==='artist-queue'||op==='artist-lore'||op==='artist-hints'){
  artistBriefs();
}else if(op==='epicenters'){
  // Read-only inventory. Never claim, dispatch or overwrite a held plan.
  const {visitTiles}=await import('../src/berkeley/visitIndex.js');
  const {canonical}=await import('../src/berkeley/popularRegistry.js');
  const {before,stops,ids,omitted,merged}=await readEpicenters();
  const modules=[...new Set(Object.values(visitTiles).flat())].sort();
  const unresolved=modules.filter(f=>!ids.has(canonical(f.replace(/_\d+_\d+\.js$/,''))));
  const anchors=stops.map(({areaId,parentId,name,loc,look,yaw,view,mall,buildingId,artId,exhibitId})=>({
    areaId,parentId,label:name,loc,look,yaw,pitch:view?.pitch,underground:mall?.id,buildingId,artId,exhibitId
  }));
  const counts={before,after:anchors.length,modules:modules.length,unresolved:unresolved.length,
    merged:merged.length,omitted:omitted.length,underground:anchors.filter(p=>p.underground).length};
  if(arg==='summary')out(counts);
  else if(arg==='radius'){
    const [lat,lon,metres]=(token||'').split(',').map(Number);
    if(![lat,lon,metres].every(Number.isFinite)||Math.abs(lat)>90||Math.abs(lon)>180||metres<0)
      throw Error('Use epicenters radius lat,lon,metres');
    const rad=Math.PI/180;
    out(anchors.filter(({loc:[a,b]})=>{
      const h=Math.sin((lat-a)*rad/2)**2+Math.cos(a*rad)*Math.cos(lat*rad)*Math.sin((lon-b)*rad/2)**2;
      return 12742000*Math.asin(Math.min(1,Math.sqrt(h)))<=metres;
    }));
  }else out({counts,anchors,unresolved,omitted,merged});
}else if(op==='audit'){
  await audit();
}else if(op==='status'){
  const counts={};
  for(const t of rows)counts[t.status]=(counts[t.status]||0)+1;
  out({freeGiB,lowSpace:freeGiB<20,counts,busy:rows.filter(t=>read(t.id)?.until>now).map(t=>t.id),
    next:rows.filter(t=>t.status==='Queued'&&!(read(t.id)?.until>now)).slice(0,3),
    review:rows.filter(t=>t.status.includes('review')).map(t=>t.id)});
}else if(op==='claim'||op==='release'){
  mkdirSync(work,{recursive:true});
  const lock=join(work,'coordinator.lock');
  writeFileSync(lock,new Date().toISOString(),{flag:'wx'});
  try{
    if(op==='release'){
      if(!task||!token||read(arg)?.token!==token)throw Error('The matching lease token is required.');
      unlinkSync(lease(arg));out({released:arg});
    }else{
      if(freeGiB<20)throw Error('Storage alert. '+freeGiB+' GiB free on the project volume.');
      const t=arg?task:rows.find(t=>t.status==='Queued'&&!(read(t.id)?.until>now));
      if(!t||!(t.status==='Queued'||t.status.includes('review')))throw Error('No matching outstanding task.');
      if(read(t.id)?.until>now)throw Error('Already assigned.');
      const record={until:now+6*3600000,token:randomUUID()};
      const tmp=lease(t.id)+'.tmp';
      writeFileSync(tmp,JSON.stringify(record),{mode:0o600});
      renameSync(tmp,lease(t.id));
      out({...t,...record,guide:'skills/world-district/SKILL.md'});
    }
  }finally{unlinkSync(lock)}
}else throw Error('Use status, audit, claim [route] or release route token.');

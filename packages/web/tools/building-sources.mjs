// Private, offline lookup. Read existing evidence in place. No game writes or task dispatch.
import {readFileSync, readdirSync, writeFileSync, renameSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {campusAt,districtLook} from '../src/buildings/architecture/buildingRegions.js';
import {artistPlaces,reviewedPlaces} from '../src/worlds/earth/districts/tierZeroPlaces.js';
import {visitTiles} from '../src/worlds/earth/districts/visitIndex.js';
import { wingPlans } from '../src/worlds/earth/districts/wingPlans.js';
import { plans as davisPlans } from '../src/worlds/earth/districts/reviewed/davisPlans.js';
import { beckmanPlans } from '../src/worlds/earth/districts/beckmanPlan.js';
import { plans as wellesleyPlans, davisPlans as wellesleyMuseumPlans } from '../src/worlds/earth/districts/wellesleyPlans.js';
import { plans as libraryPlans } from '../src/worlds/earth/districts/libraryPlans.js';
import {galleryPlans} from '../src/worlds/earth/districts/galleryPlans.js';
import {fortPlans} from '../src/worlds/earth/districts/fortPlan.js';
import {unionPlans} from '../src/worlds/earth/districts/mlkPlan.js';
import {washingtonPlans} from '../src/worlds/earth/districts/washingtonPlan.js';
import {khufuPlans} from '../src/worlds/earth/districts/khufuPlan.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const workspace=join(root,'tools/_local/workspace');
const target=join(workspace,'building-sources.json');
const arg=process.argv[2];
const towerPath='generated/tower-references-v1.json';
let towers=[];
try{towers=JSON.parse(readFileSync(join(workspace,towerPath),'utf8'))}
catch(error){if(error.code!=='ENOENT')throw error}
// Draft IDs are private tile keys. Do not alias them to a registered building.
if(/^\d{1,5}-\d{1,5}\/[a-f0-9]{20}$/.test(arg)){
  const [tile,id]=arg.split('/');
  const data=JSON.parse(readFileSync(join(workspace,'generated/coverage-v1',tile+'.json'),'utf8'));
  const b=data.buildings.find(x=>x.id===id);
  if(!b)throw Error('Unknown draft ID');
  // Context only. A draft is not the final streamed shell and a nearby
  // photograph does not establish a match to the individual building.
  const [tx,ty]=tile.split('-').map(Number),ring=b.path[0];
  const center=k=>ring.reduce((sum,q)=>sum+q[k],0)/(10*ring.length*data.span);
  const lat=Math.atan(Math.sinh(Math.PI*(1-2*(ty+center(1))/16384)))*180/Math.PI;
  const lon=(tx+center(0))*360/16384-180;
  const {region,city,weight,code,regionCode}=districtLook(lat,lon);
  let grounds;
  try{
    const entry=JSON.parse(readFileSync(join(workspace,'generated/academic-parcels-v1.json'),'utf8'))[tile];
    if(entry?.url===data.url)grounds=entry.matches[id];
  }catch(error){if(error.code!=='ENOENT')throw error}
  const nearby=campusAt(lat,lon);
  const campus=nearby&&(!nearby.requiresGround||grounds)?nearby:null;
  let ref,campusRef,settlement;
  if(code!==regionCode){
    try{
      const points=JSON.parse(readFileSync(join(workspace,'generated/region-points-v1.json'),'utf8'));
      const point=points.find(p=>p.hint===code&&p.code===regionCode&&
        ((lat-p.lat)*111320)**2+((lon-p.lon)*111320*Math.cos(lat*Math.PI/180))**2<=p.radius**2);
      if(point)settlement={name:point.name,reference:'https://www.geonames.org/'+point.id,
        scope:'settlement context only',radius:point.radius};
    }catch(error){if(error.code!=='ENOENT')throw error}
  }
  if(campus){
    try{campusRef=JSON.parse(readFileSync(join(workspace,'generated/campus-references-v1.json'),'utf8'))
      .find(row=>row[2]===campus.name)}
    catch(error){if(error.code!=='ENOENT')throw error}
  }
  if(city){
    try{ref=JSON.parse(readFileSync(join(workspace,'generated/city-references-v1.json'),'utf8'))
      .find(row=>row[2]===city.name)}
    catch(error){if(error.code!=='ENOENT')throw error}
  }
  const tower=towers.find(t=>t.draftIds.includes(arg)&&t.heights.includes(b.height)&&
    Math.hypot((lat-t.lat)*111320,(lon-t.lon)*111320*Math.cos(lat*Math.PI/180))<t.radius);
  const finishCandidate={coverageTier:3,
    tower:tower&&{buildingId:tower.buildingId,name:tower.name,scope:tower.scope,sourceLinks:tower.sourceLinks},
   scope:'unverified district finish candidate',
    academicGrounds:grounds&&{landuse:grounds,source:data.url,scope:'campus finish context only'},
    campus:campus&&{name:campus.name,reference:campusRef?.[3],cue:campusRef?.[4]},
    region:region.name,settlement,city:city?.name,weight,reference:ref?.[3],cue:ref?.[4]};
  console.log(JSON.stringify({draftId:arg,finishCandidate,revision:data.revision,footprint:data.url,attribution:data.attribution,
    imagery:b.roof?(b.roof.imagery??data.imagery):undefined,trainingEligible:false,...b,
    coverageTier:b.baseTier??b.coverageTier,scope:b.plan?'draft layout':'default shell',
    ...(b.roof?{roof:{...b.roof,scope:'roof colour'}}:{})},null,2));
  process.exitCode=0;
}else{
  await lookup();
}
async function lookup(){
const key=id=>typeof id==='string' && /^[a-z0-9][a-z0-9_.-]{0,127}$/i.test(id)
  ? (/^q\d+$/i.test(id)?id.toUpperCase():id) : null;
const rows=new Map(), aliases=new Map(), skipped=[], unresolved=[];
function row(id){
  id=key(id);
  if(!id)throw Error('Invalid building ID');
  if(!rows.has(id))rows.set(id,{buildingId:id,modules:[],levels:[],records:[],leads:[]});
  return rows.get(id);
}
const places=[...reviewedPlaces,...await artistPlaces()];
for(const p of places){
  const r=row(p.buildingId);
  r.name=p.name;
  if(!p.floorMapId)continue;
  r.floorMapId=p.floorMapId;
  const prior=aliases.get(p.floorMapId);
  if(prior!==undefined && prior!==r.buildingId){aliases.set(p.floorMapId,null);continue}
  aliases.set(p.floorMapId,r.buildingId);
}
function link(s){
  if(typeof s!=='string'||!s.startsWith('https://'))return false;
  try{const u=new URL(s);return !u.username&&!u.password&&!u.search&&(!u.hash||/^#page=\d+$/.test(u.hash))}
  catch{return false}
}
// Match the seed sets in server/store.mjs. Map keys can differ from arrival IDs.
for(const f of [...galleryPlans,...fortPlans,...washingtonPlans,...unionPlans,...khufuPlans,
  ...libraryPlans,...wellesleyPlans,...wellesleyMuseumPlans,...beckmanPlans,...davisPlans,...Object.values(wingPlans).flat()]){
  const r=row(aliases.get(f.building)||f.building);
  const links=[f.source,...(Array.isArray(f.sources)?f.sources:[]),...(f.features||[]).map(x=>x.source)];
  r.levels.push({floorId:String(f.id),planId:f.building,revision:f.revision,
    estimated:f.estimated??null,sourceLinks:[...new Set(links.filter(link))]});
}
function* files(dir){
  for(const e of readdirSync(join(workspace,dir),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
    if(e.name.startsWith('.'))continue;
    const path=dir+'/'+e.name;
    if(e.isDirectory())yield* files(path);
    else if(e.isFile()&&path.endsWith('.json'))yield path;
  }
}
const byModule=new Map();
for(const dir of ['reviews','references']){
  for(const path of files(dir)){
    const file=join(workspace,path);
    let o;
    try{
      if(statSync(file).size>8000000){skipped.push(path);continue}
      o=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
    }catch{skipped.push(path);continue}
    if(!o||Array.isArray(o)||typeof o!=='object')continue;
    const map=path.startsWith('reviews/map-authorship/');
    const config=dir==='references'&&path.split('/').length===2;
    const id=key(o.buildingId)||key(map&&o.building)||key(config&&o.site)||
      key(dir==='references'&&o.page&&o.id)||key(Array.isArray(o.references)&&o.site);
    const r=id?row(id):map&&rows.get(key(o.mapRef));
    if(!r)continue;
    if(config)r.config=path;
    // The receipt is authoritative for each revision. Keep conflicts visible, never choose by mtime.
    if(Array.isArray(o.floorCoverage)){
      for(const floor of o.floorCoverage){
        if(floor?.floorId==null)continue;
        const {floorId,layout,sourceIds,needs,templateId}=floor;
        r.levels.push({floorId,layout,sourceIds,needs,templateId,receipt:path,revision:o.revision??o.revisionDigest});
      }
    }
    if(typeof o.file==='string'&&/^src\/worlds\/earth\/districts\/visits\/[\w.-]+\.js$/.test(o.file)){
      if(!byModule.has(o.file))byModule.set(o.file,new Set());
      byModule.get(o.file).add(r.buildingId);
    }
    const refs=Array.isArray(o.references)?o.references:[];
    const claims=refs.filter(x=>x?.id&&key(x.buildingId)===r.buildingId&&Array.isArray(x.floorIds))
      .map(x=>({id:x.id,floorIds:x.floorIds,componentIds:x.componentIds,status:x.status}));
    const links=[o.page,...[o.sourceLinks,o.assets,o.sources,refs].flatMap(a=>Array.isArray(a)?a.map(x=>x?.url??x):[])];
    const sourceLinks=[...new Set(links.filter(link))];
    r.records.push({path,...(claims.length?{claims}:{}),...(sourceLinks.length?{sourceLinks}:{})});
  }
}
// Only bind exact receipt paths or canonical Wikidata filenames. Other stems are leads.
const indexed=new Set(Object.values(visitTiles).flat());
const names=readdirSync(join(root,'src/worlds/earth/districts/visits')).filter(n=>/^[a-z0-9_]+_\d+_\d+\.js$/i.test(n));
for(const name of [...new Set([...indexed,...names])].sort()){
  const file='src/worlds/earth/districts/visits/'+name;
  const ids=byModule.get(file)||new Set();
  const q=/^(q\d+)_\d+_\d+\.js$/i.exec(name);
  if(q)ids.add(key(q[1]));
  const code=readFileSync(join(root,file),'utf8');
  const declared=code.match(/^const (?:buildingId|id)\s*=\s*['"]([a-zA-Z0-9_.-]+)['"]/m)?.[1];
  if(!ids.size&&key(declared))ids.add(key(declared));
  const r=ids.size===1 ? row([...ids][0]) : {file,candidates:[...ids],leads:[]};
  if(r.buildingId){
    r.modules.push(file);
    if(!indexed.has(name))(r.outsideTileIndex??=[]).push(file);
  }
  else unresolved.push(r);
  for(const m of code.matchAll(/^\s*\/\/[^\n]*?(https:\/\/[^\s<>"']+)/gm)){
    if(link(m[1])&&!r.leads.includes(m[1]))r.leads.push(m[1]);
  }
}
// A source configuration is neither a visit module nor an art approval.
// Never alias individual wedges to the canonical address or infer a plan.
for(const ref of towers){
  const r=row(ref.buildingId);
  r.name??=ref.name;
  r.records.push({path:towerPath,...ref});
}
const entries=[...rows.values()];
const summary={places:places.length,ids:rows.size,seedFloors:entries.reduce((n,r)=>n+r.levels.filter(f=>f.planId).length,0),
  withLinks:entries.filter(r=>r.leads.length||r.records.some(x=>x.sourceLinks)||r.levels.some(f=>f.sourceLinks?.length)).length,
  withFloorClaims:entries.filter(r=>r.records.some(x=>x.claims?.some(c=>c.floorIds.length))).length,
  tileIndexModules:indexed.size,unresolvedModules:unresolved.length,skipped:skipped.length};
if(arg==='--index'){
  const output={summary,buildings:Object.fromEntries(rows),unresolved,skipped};
  const tmp=target+'.'+randomUUID()+'.tmp';
  writeFileSync(tmp,JSON.stringify(output,null,2)+'\n',{flag:'wx',mode:0o600});
  renameSync(tmp,target);
}else if(arg){
  const id=key(arg);
  if(!id)throw Error('Provide a building ID');
  const module='src/worlds/earth/districts/visits/'+arg;
  const r=rows.get(id)||rows.get(aliases.get(id))||entries.find(x=>x.modules.includes(module))||
    unresolved.find(x=>x.file===module);
  if(!r)throw Error('No indexed record. Confirm the canonical ID and add the building receipt.');
  console.log(JSON.stringify(r,null,2));
}
if(!arg||arg==='--index')console.log(summary);
}


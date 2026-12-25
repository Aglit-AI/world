// World work allocator. The public route list is the source of truth.
// Leases coordinate agents on this checkout only. Run from the source checkout
// before delegating a task to any remote device. No reports or player data here.
import {statfsSync,readFileSync,writeFileSync,mkdirSync,renameSync,unlinkSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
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
// Only the audit reads the client map. A broken data import must not block
// claiming or releasing a route. It never creates a lease or contacts a server.
async function audit(){
  const {detailedAreas}=await import('../src/berkeley/detailedAreas.js');
  const {popularAreas}=await import('../src/berkeley/popularAreas.js');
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
  for(const [lat,lon,name] of popularAreas){
    const key=lat+','+lon;
    if(!pins.has(key))pins.set(key,{lat,lon,name});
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
if(op==='audit'){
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

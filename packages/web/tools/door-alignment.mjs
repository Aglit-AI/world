// Run from the World root. Diagnostic only. No browser, writes or approval.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const files={};
function read(path){
  const bytes=readFileSync(path);
  files[path]=createHash('sha256').update(bytes).digest('hex');
  return bytes.toString('utf8');
}
async function load(path){
  read(path);
  return import(pathToFileURL(resolve(path)));
}
const {checkAccess,roomContains}=await load('src/maps/submaps/access.js');
const {buildCirculation}=await load('src/maps/submaps/buildCirculation.js');

// Use the indoor map's flood and its own radius and height envelope. A
// nearby flood hit alone cannot establish support through a threshold.
export function inspectDoor({plans,obstacles,slabs,entry}){
  if(!Array.isArray(plans)||!plans.length||!Array.isArray(obstacles)||!Array.isArray(slabs))
    throw Error('Expected plans, obstacles and slab arrays');
  for(const [rows,size] of [[slabs,5],[obstacles,6]])for(const row of rows)
    if(!Array.isArray(row)||row.length!==size||!row.every(Number.isFinite)||row.slice(3).some(d=>d<=0))
      throw Error('Malformed support or obstacle');
  const {floor,id,x,z,width,sill,head}=entry;
  const f=plans.find(f=>f.id===floor&&!f.planOnly);
  if(plans.filter(plan=>plan.id===floor).length!==1)throw Error('Missing or duplicate floor ID');
  const flag=f?.features?.filter(p=>p.id===id&&!p.planOnly&&
    (p.publicEntry||p.kind==='entrance'||p.kind==='exit'&&p.outdoors));
  if(flag?.length!==1)throw Error('Missing or ambiguous mapped entrance');
  const pin=flag[0],issues=[];
  if(![x,z,width,sill,head,f.y,pin.x,pin.z].every(Number.isFinite)||width<=0||head<=sill)
    throw Error('Invalid entry dimensions');
  const doors=f.doors.filter(([u,v])=>Math.hypot(u-pin.x,v-pin.z)<.6);
  if(doors.length!==1)throw Error('Missing or ambiguous mapped door at the exit');
  const [u,v,w,d]=doors[0];
  if(![u,v,w,d].every(Number.isFinite)||!(w>0&&d===0))throw Error('Expected door along X with exterior toward +Z');
  const deltas={marker:Math.hypot(pin.x-x,pin.z-z),door:Math.hypot(u-x,v-z),width:w-width,sill:sill-f.y};
  for(const [k,n] of Object.entries(deltas))if(Math.abs(n)>.01)issues.push(k+' offset exceeds 10 mm');
  if(width<.8||head-sill<1.85)issues.push('Small clear opening');
  const radius=.32,lo=z-2,hi=z+.6;
  const blocking=obstacles.filter(([a,b,c,W,H,D])=>b+H>f.y+.13&&b<f.y+1.85&&
    Math.abs(a-x)<=W/2+radius&&c+D/2>=lo-radius&&c-D/2<=hi+radius);
  if(blocking.length)issues.push('Fixed contact in approach strip');
  const intervals=slabs.filter(([a,b,c,W,D])=>Math.abs(b-f.y)<.001&&
    a-W/2<=x-radius&&a+W/2>=x+radius).map(([, ,c,,D])=>[c-D/2,c+D/2]).sort((a,b)=>a[0]-b[0]);
  const gaps=[];
  let edge=lo;
  for(const [a,b] of intervals){
    if(b<=edge||a>=hi)continue;
    if(a>edge+.001)gaps.push([edge,a]);
    edge=Math.max(edge,b);
  }
  if(edge<hi-.001)gaps.push([edge,hi]);
  if(gaps.length)issues.push('Unsupported or unconfirmed deck interval');
  const holes=[];
  for(let j=0;j<=40;j++)for(const a of [x-radius,x,x+radius]){
    const c=z-j*.05;
    if(!f.rooms.some(r=>!r.planOnly&&roomContains(r,a,c)))holes.push([a,c]);
  }
  if(holes.length)issues.push('Mapped approach gap');
  const access=checkAccess({plans,obstacles});
  const landing=access.landing(f,{x,z:lo},(a,c)=>Math.hypot(a-x,c-lo)<.24);
  if(!landing)issues.push('No nearby reachable inside landing');
  if(!obstacles.length)issues.push('No solid evidence supplied');
  return {entry,map:{id,door:doors[0],marker:[pin.x,pin.z],floorY:f.y},deltas,
    strip:{lo,hi,radius,gaps,blocking,firstMapGap:holes[0]??null,landing:landing??null},
    issues,mapIssues:access.issues,unchecked:access.unchecked??null};
}

async function starr(){
  const {starrPlans:plans,starrDeck,starrEntryFit,starrPerimeter,heights}=await load('src/worlds/earth/districts/starrPlan.js');
  const facade=read('src/worlds/earth/districts/eastAsian.js');
  read('src/worlds/earth/districts/starrFloors.js');
  read('src/worlds/earth/districts/libraryWing.js');
  // No renderer or evaluated source. Bind the specific portal and surveyed
  // plane to reviewed adapters. A changed adapter needs a new inspection.
  for(const [path,digest] of Object.entries({
  "src/worlds/earth/districts/eastAsian.js": "62320ecb9c75baff4e681132609d8e55be0123e4da292f9005402699ea71b357",
  "src/worlds/earth/districts/starrFloors.js": "603c0adccbbe1cba0f7c7149d82fb22d1518b59b5600ad38d342b21a7fa4ee26",
  "src/worlds/earth/districts/libraryWing.js": "db9eb18499263c09e7d5acfaf2c3d877d2e7c93112200cfe62b4742d7d55ff24"
}))
    if(files[path]!==digest)throw Error('Recheck authored frame adapter for '+path);
  const obstacles=[],slabs=[];
  const wall=(x,y,z,w,h,d)=>obstacles.push([x,y,z,w,h,d]);
  const deck=(x,y,z,w,h,d)=>slabs.push([x,y+h/2,z,w,d]);
  const circulation=buildCirculation(plans,{wall,slab:(...args)=>starrDeck(deck,...args)});
  plans.forEach((f,i)=>starrPerimeter(f,i,wall,()=>{},0));
  starrEntryFit((id,x,y,z,w,h,d,color,kind='solid')=>{
    if(kind==='solid'&&Math.max(w,h,d)>.25)wall(x,y-h/2,z,w,h,d);
  });
  function nums(pattern){
    const values=facade.match(pattern)?.slice(1).map(Number);
    if(!values?.every(Number.isFinite))throw Error('Unrecognized Starr assembly');
    return values;
  }
  const [side,depth,span,thick,high]=nums(/body\(side\*([.\d]+),(-?[.\d]+),([.\d]+),([.\d]+),0,([.\d]+)\)/);
  const [headerZ,headerW,headerD,head,top]=nums(/body\(0,(-?[.\d]+),([.\d]+),([.\d]+),([.\d]+),([.\d]+)\);/);
  const [leafW]=nums(/const q=body\(0,.24,([.\d]+),/);
  const [closed,travel]=nums(/leaf.position.set\(side\*\(([.\d]+)\+([.\d]+)\*travel\)/);
  const [half]=nums(/const half=([.\d]+),riser/),[join]=nums(/const join=([.\d]+),end/);
  const [bridge]=nums(/bridgeDepth=([.\d]+);/);
  const [lower,upper]=nums(/if\(edge===4\)return \[\[t-3.58,t\+3.58,([.\d]+),([.\d]+)\]/);
  // landingSlab(-half,join,0,bridgeDepth) has top at entry.
  slabs.push([(join-half)/2,0,bridge/2,join+half,bridge]);
  for(const sign of [-1,1])wall(sign*side,0,depth,span,high,thick);
  wall(0,head,headerZ,headerW,top-head,headerD);
  const [stripY,stripH]=nums(/kit.box\(0x888783,0,([.\d]+),.17,2.396,([.\d]+),.43\)/);
  const width=2*side-span,open=2*(closed+travel)-leafW;
  const result=inspectDoor({plans,obstacles,slabs,entry:{id:'east',floor:'3',x:0,z:0,width,sill:0,head,operation:'sliding'}});
  const aperture=[lower+heights[1],upper+heights[1]],sillTrimTop=stripY+stripH/2;
  if(sillTrimTop>.01)result.issues.push('Raised sill finish exceeds 10 mm');
  if(aperture[0]>.01||aperture[1]<head-.01)result.issues.push('Source shell intersects opening height');
  if(open<width-.01||Math.abs(2*closed-leafW)>.01||Math.abs(headerW-width)>.01)
    result.issues.push('Contact and moving leaf spans disagree');
  return {site:'campus-slot-11',scope:'Starr L3 east bridge to first 2 m of lobby',files,
    ...result,aperture,sillTrimTop,openLeafGap:open,circulationIssues:circulation.issues,
    unknown:['Survey mount and terrain in world coordinates','Other fixtures and full live collisions',
      'Moving leaf occupancy, reverse crossing and streaming','Glass, rendered maps and lift operation'],
    walkEvidence:null};
}
async function input(){
  let raw='';
  process.stdin.setEncoding('utf8');
  for await(const chunk of process.stdin){
    raw+=chunk;
    if(raw.length>2000000)throw Error('Expected one compact building record');
  }
  const record=JSON.parse(raw);
  if(typeof record.site!=='string'||!record.site.trim())throw Error('Missing site ID');
  return {site:record.site,reportedBuild:record.build??null,scope:'Supplied threshold only',
    ...inspectDoor(record),unknown:['Input provenance and completeness','Rendered geometry and live access'],walkEvidence:null};
}
if(process.argv[1]==='-'&&process.argv[2]==='campus-slot-11'||process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
const site=process.argv[2];
if(!['campus-slot-11','--stdin'].includes(site))throw Error('Usage: node tools/door-alignment.mjs campus-slot-11 | --stdin');
try{
  const detail=site==='--stdin'?await input():await starr();
  for(const [name,h] of Object.entries(files)){
    if(createHash('sha256').update(readFileSync(name)).digest('hex')!==h)
      throw Error('Source changed during inspection: '+name);
  }
  console.log(JSON.stringify(detail,(_,n)=>typeof n==='number'?Number(n.toFixed(5)):n,2));
}catch(e){
  console.log(JSON.stringify({site:site==='--stdin'?null:site,files,unknown:[e.message],walkEvidence:null}));
  process.exitCode=2;
}
}

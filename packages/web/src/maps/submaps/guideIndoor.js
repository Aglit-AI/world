import {t} from '../../i18n.js';
import {floorDetails,floorName} from './circulation.js';
// One reverse flood per destination and floor. Reuse when the player moves.
let active=null;
export function guidance(site){return active?.plans===site.plans?active:null}
export function setGuide(site,goal){
 active=goal?{plans:site.plans,goal}:null;
}
function nextDoor(site,goal){
 const start=site.plans.find(f=>f.id===site.id);
 if(start.id===goal.floor)return goal;
 const queue=[[start,null]],seen=new Set([start.id]);
 for(const [f,first]of queue)for(const c of floorDetails(f).features){
  if(c.planOnly||c.emergencyOnly||c.kind!=='stairs')continue;
  for(const k of c.to||[]){
   if(seen.has(k))continue;
   const dest=site.plans.find(a=>a.id===k);
   if(!dest)continue;
   const step=first||{...c,next:k,name:t('floor.stairs','Stairs')+' '+(dest.y>f.y?'↑':'↓')+floorName(dest)};
   if(k===goal.floor)return step;
   seen.add(k);queue.push([dest,step]);
  }
 }
}
function field(site,f,end){
 const step=.4,rooms=f.rooms;
 const x0=Math.min(...rooms.map(r=>r.x))-1,z0=Math.min(...rooms.map(r=>r.z))-1;
 const W=Math.ceil((Math.max(...rooms.map(r=>r.x+r.w))-x0+1)/step),H=Math.ceil((Math.max(...rooms.map(r=>r.z+r.d))-z0+1)/step);
 if(W*H>250000)return null;
 const prev=new Int32Array(W*H).fill(-1),queue=new Int32Array(W*H);
 const paint=(x,z,w,d,v)=>{
  const a=Math.max(1,Math.ceil((x-x0)/step)),b=Math.min(W-2,Math.floor((x+w-x0)/step));
  for(let j=Math.max(1,Math.ceil((z-z0)/step));j<=Math.min(H-2,Math.floor((z+d-z0)/step));j++)
   if(b>=a)prev.fill(v,j*W+a,j*W+b+1);
 };
 for(const r of rooms)paint(r.x,r.z,r.w,r.d,0);
 for(const [x,y,z,w,h,d]of site.obstacles||[]){
  if(y+h<=f.y+.12||y>=f.y+1.83)continue;
  paint(x-w/2-.34,z-d/2-.34,w+.68,d+.68,-1);
 }
 const X=i=>x0+(i%W)*step,Z=i=>z0+Math.floor(i/W)*step;
 const near=(x,z,val)=>{
  let best=-1,dist=Infinity;
  const cx=Math.round((x-x0)/step),cz=Math.round((z-z0)/step);
  for(let j=Math.max(1,cz-10);j<=Math.min(H-2,cz+10);j++)for(let a=Math.max(1,cx-10);a<=Math.min(W-2,cx+10);a++){
   const i=j*W+a;
   if(val?prev[i]<=0:prev[i]!==0)continue;
   const d=(X(i)-x)**2+(Z(i)-z)**2;
   if(d<dist){dist=d;best=i}
  }
  return best;
 };
 let x=end.x,z=end.z;
 if(end.id==='gardner-stair'){x=59;z=-1.3}
 if(end.id==='doe-split'){x=f.id==='2'?12:0;z=f.id==='2'?27:24}
 const seed=near(x,z,false);
 if(seed<0)return null;
 let n=1;queue[0]=seed;prev[seed]=seed;
 const offsets=[1,-1,W,-W];
 for(let k=0;k<n;k++)for(const d of offsets){
  const j=queue[k]+d;
  if(prev[j]===0){prev[j]=queue[k];queue[n++]=j}
 }
 return (px,pz)=>{
  let i=near(px,pz,true);
  if(i<0)return [];
  const pts=[[px,pz]];
  for(let d=0;i!==seed&&d<1000;d++){
   const j=prev[i];
   // The direction changes at j. Keeping i instead draws a diagonal
   // through the inside corner of a doorway or stair rail.
   if(!d)pts.push([X(i),Z(i)]);
   if(j!==seed&&prev[j]-j!==j-i)pts.push([X(j),Z(j)]);
   i=j;
  }
  pts.push([X(seed),Z(seed)]);return pts;
 };
}
export function route(site){
 const a=guidance(site);if(!a)return;
 if(a.id!==site.id||a.obstacles!==site.obstacles){
  a.id=site.id;a.obstacles=site.obstacles;a.end=nextDoor(site,a.goal);
  const f=site.plans.find(p=>p.id===site.id);
  a.find=a.end&&field(site,f,a.end);a.last=null;
 }
 if(a.last&&Math.hypot(site.x-a.x,site.z-a.z)<.25)return a.last;
 a.x=site.x;a.z=site.z;
 const points=a.find?.(a.x,a.z)||[],end=a.end;
 let name=end?.name||a.goal.name;
 // The straight and spiral stairs occupy overlapping floor footprints.
 // Continue along the flight until reaching its next landing.
 if(end?.id==='doe-split'&&end.next&&points.length){
  if(site.id==='1'){
   if(site.z>=28&&Math.abs(site.x)<=13)points.splice(1);
   else points.push([0,30]);
   points.push([site.x< -1?-12:12,30]);
  }else points.push([12,30],[0,30],[0,24]);
 }
 let flight=site.stairGuide?.(site,a.goal,end,points);
 if(site.plans[0].building==='cal-doe-main'){
  // The map switches floor at half a turn. Keep the remainder of the
  // current spiral even if nextDoor now targets an aisle or the Doe stairs.
  const dx=site.x-59,dz=site.z+6,r=Math.hypot(dx,dz);
  const theta=Math.atan2(dx,dz),tau=2*Math.PI;
  const onRun=r>2.35&&r<5.45&&site.z<0&&Math.abs(theta)>.24;
  if(onRun||(end?.id==='gardner-stair'&&end.next&&points.length)){
   const levels=['1','B','C','D'],index=levels.indexOf(site.id);
   const start=onRun?(theta<0?theta+tau:theta):0;
   const upper=onRun?index-(start>=Math.PI?1:0):index;
   const dest=a.goal.floor==='2'?0:levels.indexOf(a.goal.floor);
   const down=dest>upper;
   if(index>=0&&dest>=0&&(!onRun||upper>=0&&upper<3)){
    if(onRun){
     points.splice(0,points.length,[site.x,site.z]);
     flight={up:!down,id:levels[upper+(down?1:0)]};
    }else points.push([59,-2]);
    const span=onRun?(down?tau-start:-start):(down?tau:-tau);
    const steps=Math.ceil(Math.abs(span)*36/tau);
    for(let j=1;j<=steps;j++){
     const angle=start+span*j/steps;
     points.push([59+4*Math.sin(angle),-6+4*Math.cos(angle)]);
    }
   }
  }
 }
 if(flight){
  const landing=site.plans.find(p=>p.id===flight.id);
  if(landing)name=t('floor.stairs','Stairs')+' '+(flight.up?'↑':'↓')+floorName(landing);
 }
 if(points.length){
  const [u,v]=points[points.length-1];
  if(Math.hypot(a.x-u,a.z-v)<1.35&&!end.next&&!flight)name='✓ '+name;
 }else name=t('floor.noRoute','No mapped path');
 return a.last={name,points};
}

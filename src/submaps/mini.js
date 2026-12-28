import {liftPath,stairPath} from './icons.js'

import {floorDetails} from './circulation.js';
// Draw the existing room plan. Cache only immutable drawing paths, never player positions.
const paths=new WeakMap();
const lift=new Path2D(liftPath);
const symbols={
  lift,elevator:lift,
  stairs:new Path2D(stairPath),
  entrance:new Path2D('M-4 0h6M0 -2l2 2-2 2M1 -4h3v8H1'),
  exit:new Path2D('M-1 -4h-3v8h3M-2 0h6M2 -2l2 2-2 2'),
  restroom:new Path2D('M-2.5 -4v1.5M2.5 -4v1.5M-4 1v-2h3v2M-2.5 -1v5M2.5 -1l-1.6 3h3.2zM2.5 2v2')
};
function compile(level){
  const base=new Path2D(),stairs=new Path2D(),doors=new Path2D(),windows=new Path2D(),items=new Path2D();
  for(const r of level.rooms){
    base.rect(r.x,r.z,r.w,r.d);
    if(r.kind==='stairs')stairs.rect(r.x,r.z,r.w,r.d);
  }
  for(const [x,z,w,d] of level.doors||[]){doors.moveTo(x-w/2,z-d/2);doors.lineTo(x+w/2,z+d/2)}
  for(const w of level.windows||[]){windows.moveTo(w.x-w.width/2,-1);windows.lineTo(w.x+w.width/2,-1)}
  for(const [x,z,w,d] of [...(level.shelves||[]),...floorDetails(level).furniture])items.rect(x-w/2,z-d/2,w,d);
  const footprints=[];
  for(const {points,kind} of level.footprints||[]){
    const path=new Path2D();
    points.forEach(([x,z],i)=>i?path.lineTo(x,z):path.moveTo(x,z));
    path.closePath();
    footprints.push([path,kind]);
  }
  const xs=[],zs=[];
  for(const r of level.rooms){xs.push(r.x,r.x+r.w);zs.push(r.z,r.z+r.d)}
  for(const f of floorDetails(level).features)if(Number.isFinite(f.x)&&Number.isFinite(f.z)){xs.push(f.x);zs.push(f.z)}
  const l=Math.min(...xs),t=Math.min(...zs),r=Math.max(...xs),b=Math.max(...zs);
  const span=Math.max(6,Math.hypot((r-l)*(level.frame?.xScale||1),b-t)*1.19);
  const p={footprints,base,stairs,doors,windows,items,span,cx:(l+r)/2,cz:(t+b)/2};paths.set(level,p);return p;
}
let last
export function miniDestination(event,site){
 if(!last||last.plans!==site?.plans||last.id!==site.id||!event.detail)return
 const rect=event.currentTarget.getBoundingClientRect()
 const x=(event.clientX-rect.left)*last.size/rect.width,z=(event.clientY-rect.top)*last.size/rect.height
 let closest,range=14
 for(const [a,b,f] of last.pins){
  const dist=Math.hypot(a-x,b-z)
  if(dist<range){range=dist;closest=f}
 }
 return closest
}
export function indoorMini(ctx,size,site,yaw,player){
  if(!site||!Number.isFinite(site.x)||!Number.isFinite(site.z))return false;
  const level=site.plans?.find(f=>f.id===site.id);
  if(!level?.rooms?.length)return false;
  const p=paths.get(level)||compile(level),half=size/2,scale=size/p.span;
  ctx.save();
  ctx.fillStyle='#354857';ctx.fillRect(0,0,size,size);
  ctx.translate(half,half);
  const north=yaw+Math.PI,angle=north+(site.planAngle||0);
  ctx.rotate(angle);
  ctx.scale(scale*(level.frame?.xScale||1),scale);ctx.translate(-p.cx,-p.cz);
  ctx.fillStyle='#f6eed6';ctx.fill(p.base);
  ctx.fillStyle='#78c5b4';ctx.fill(p.stairs);
  ctx.fillStyle='#bd9873';ctx.fill(p.items);
  for(const [path,kind] of p.footprints){
    ctx.fillStyle=kind==='partition'?'#283e52':kind==='step'?'#78c5b4':'#bd9873';
    ctx.fill(path);
  }
  ctx.strokeStyle='#283e52';ctx.lineWidth=.52;ctx.stroke(p.base);
  ctx.strokeStyle='#fff9ec';ctx.lineWidth=Math.max(.87,3/scale);ctx.stroke(p.doors);
  ctx.strokeStyle='#087a70';ctx.lineWidth=1.6/scale;ctx.stroke(p.doors);
  ctx.strokeStyle='#4195bf';ctx.lineWidth=.7;ctx.stroke(p.windows);
  ctx.restore();
  ctx.save();
  const c=Math.cos(angle),s=Math.sin(angle),sx=scale*(level.frame?.xScale||1);
  const X=(x,z)=>half+(x-p.cx)*sx*c-(z-p.cz)*scale*s;
  const Y=(x,z)=>half+(x-p.cx)*sx*s+(z-p.cz)*scale*c;
  // Keep the rotating minimap symbol-only. The expanded plan owns text and floor names.
  last={plans:site.plans,id:level.id,size,pins:[]}
  for(const f of floorDetails(level).features){
    const icon=symbols[f.kind];
    if(!icon||!Number.isFinite(f.x)||!Number.isFinite(f.z))continue;
    ctx.save();
    last.pins.push([X(f.x,f.z),Y(f.x,f.z),f]);
    ctx.translate(X(f.x,f.z),Y(f.x,f.z));
    ctx.fillStyle=f.planOnly?'#604c7c':'#0a6459';
    const r=icon===lift||f.kind==='stairs'?9:6;ctx.beginPath();ctx.roundRect(-r,-r,2*r,2*r,3);ctx.fill();
    ctx.strokeStyle='white';ctx.lineWidth=1.3;ctx.lineJoin='round';ctx.stroke(icon);
    ctx.restore();
  }
  ctx.restore();
  player?.(X(site.x,site.z),Y(site.x,site.z),north);
  return true;
}

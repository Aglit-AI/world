import {entryMark} from './entryMark.js';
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
    if(r.visitRings){
      for(const ring of r.visitRings){
        ring.forEach(([x,z],i)=>i?base.lineTo(x,z):base.moveTo(x,z));
        base.closePath();
      }
    }else base.rect(r.x,r.z,r.w,r.d);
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
  // Door arrays also contain internal room openings. Only mark outside
  // connections, snapping an offset icon to its nearest threshold.
  const entries=[];
  function entry(x,z,f){
    let a=x,b=z,dir=0,best=2.25;
    for(const [u,v,w,d] of level.doors||[]){
      const dist=(x-u)**2+(z-v)**2;
      if(dist<best){best=dist;a=u;b=v;dir=d>w?Math.PI/2:0}
    }
    entries.push({x:a,z:b,dir,f});
  }
  for(const f of floorDetails(level).features){
    if((f.kind==='entrance'||f.kind==='exit')&&!f.planOnly&&Number.isFinite(f.x+f.z))entry(f.x,f.z,f);
  }
  if(!entries.length)for(const [i,id] of (level.doorIds||[]).entries()){
    const door=level.doors?.[i];
    if(door&&typeof id==='string'&&id.endsWith('sill'))entry(door[0],door[1]);
  }
  const p={entries,footprints,base,stairs,doors,windows,items,span,cx:(l+r)/2,cz:(t+b)/2};paths.set(level,p);return p;
}
// Lay out in unrotated canvas pixels. Only the badges move, never the
// features used for travel. Radial clearance stays constant at every yaw.
function layoutPins(level,p,size){
  const scale=size/p.span,sx=scale*(level.frame?.xScale||1),pins=[];
  for(const f of floorDetails(level).features){
    if((f.kind==='entrance'||f.kind==='exit')&&!f.planOnly)continue;
    const icon=symbols[f.kind];
    if(!icon||!Number.isFinite(f.x)||!Number.isFinite(f.z))continue;
    const x=(f.x-p.cx)*sx,y=(f.z-p.cz)*scale;
    // Group neighbouring cars only at scales where the badges collide.
    const bank=icon===lift&&pins.find(a=>a.icon===lift&&!!a.f.planOnly===!!f.planOnly&&
      a.f.liftDir===f.liftDir&&Math.hypot(x-a.x,y-a.y)<Math.min(20,4.5*scale));
    if(bank){
      const n=bank.members.push(f);
      bank.x+=(x-bank.x)/n;bank.y+=(y-bank.y)/n;
    }else pins.push({f,icon,x,y,members:[f],connector:icon===lift||f.kind==='stairs'});
  }
  // Keep other symbols and thresholds fixed. Split the offset between
  // two connectors and revisit neighbours in small multi-way clusters.
  const fixed=p.entries.map(e=>({x:(e.x-p.cx)*sx,y:(e.z-p.cz)*scale,entry:true}));
  const all=pins.concat(fixed);
  for(const a of pins){a.ox=a.x;a.oy=a.y}
  for(let pass=0;pass<6;pass++){
    let changed=false;
    for(let i=0;i<pins.length;i++){
      const a=pins[i];
      if(!a.connector)continue;
      for(let j=0;j<all.length;j++){
        const b=all[j];
        if(b.connector&&j<=i)continue;
        const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
        if(d<(b.connector?26:b.entry?18:21)){
          a.compact=true;
          if(b.connector)b.compact=true;
        }
        const gap=(b.connector?20:b.entry?15:18)-d;
        if(gap<.01)continue;
        const shift=gap/(b.connector?2:1),u=d?shift*dx/d:shift,v=d?shift*dy/d:0;
        a.x+=u;a.y+=v;
        if(b.connector){b.x-=u;b.y-=v}
        changed=true;
      }
    }
    if(!changed)break;
  }
  p.size=size;p.pins=pins;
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
  const {traced,underlay}=floorDetails(level);
  if(underlay){
    ctx.strokeStyle='#283e52';ctx.lineWidth=.52;ctx.stroke(p.base);
  }
  ctx.fillStyle='#f6eed6';ctx.fill(p.base);
  ctx.fillStyle='#78c5b4';ctx.fill(p.stairs);
  for(const [path,kind] of p.footprints){
    ctx.fillStyle=kind==='partition'?'#283e52':kind==='step'?'#78c5b4':'#bd9873';
    ctx.fill(path);
    if(traced&&kind==='partition'){
      ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.65/scale;ctx.stroke(path);
    }
  }
  // A registered desk can also have a full-height collision footprint.
  ctx.fillStyle='#bd9873';ctx.fill(p.items);
  if(!traced){
    ctx.strokeStyle='#283e52';ctx.lineWidth=.52;ctx.stroke(p.base);
  }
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
  if(p.size!==size)layoutPins(level,p,size);
  for(const {x,y,ox,oy,members,f} of p.pins){
    const a=half+x*c-y*s,b=half+x*s+y*c;
    ctx.strokeStyle=f.planOnly?'#604c7c':'#0a6459';ctx.lineWidth=1.5;
    for(const member of members){
      const u=X(member.x,member.z),v=Y(member.x,member.z);
      last.pins.push([u,v,member]);
      // Translate each hit target by the same offset as its bank.
      if(x!==ox||y!==oy)last.pins.push([u+(x-ox)*c-(y-oy)*s,v+(x-ox)*s+(y-oy)*c,member]);
      if(Math.hypot(u-a,v-b)>8){
        ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(a,b);ctx.stroke();
      }
    }
  }
  for(const {x,y,f,icon,connector,compact} of p.pins){
    const a=half+x*c-y*s,b=half+x*s+y*c;
    ctx.save();
    ctx.translate(a,b);
    ctx.fillStyle=f.planOnly?'#604c7c':'#0a6459';
    const r=connector?9:6;
    ctx.beginPath();
    if(compact)ctx.scale(.82,.82);
    ctx.roundRect(-r,-r,2*r,2*r,compact?4:3);
    ctx.fill();
    ctx.strokeStyle='white';ctx.lineWidth=1.3;ctx.lineJoin='round';ctx.stroke(icon);
    ctx.restore();
  }
  for(const e of p.entries){
    const x=X(e.x,e.z),y=Y(e.x,e.z);
    entryMark(ctx,x,y,angle+e.dir);
    if(e.f)last.pins.push([x,y,e.f]);
  }
  ctx.restore();
  player?.(X(site.x,site.z),Y(site.x,site.z),north);
  return true;
}

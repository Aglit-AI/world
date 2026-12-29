import {entryMark} from './entryMark.js';
import {liftPath,stairPath,floorIcons,markerKind} from './icons.js'

import {floorDetails} from './circulation.js';
// Draw the existing room plan. Cache only immutable drawing paths, never player positions.
const paths=new WeakMap();
const lift=new Path2D(liftPath);
const symbols={
  lift,elevator:lift,
  stairs:new Path2D(stairPath),
  entrance:new Path2D('M-4 0h6M0 -2l2 2-2 2M1 -4h3v8H1'),
  exit:new Path2D('M-1 -4h-3v8h3M-2 0h6M2 -2l2 2-2 2'),
  restroom:new Path2D(floorIcons.restroom),
  accessibleRestroom:new Path2D(floorIcons.accessibleRestroom),
  water:new Path2D(floorIcons.water),
  service:new Path2D(floorIcons.service)
};
// The same physical openings feed the HUD and expanded floor. A door
// rectangle alone may be a lift, suite, passage or historical side gap.
export function exteriorThresholds(level){
  const entries=[];
  if(level.planOnly)return entries;
  const doors=level.doors||[],ids=level.doorIds||[];
  const usable=o=>o&&!o.planOnly&&!o.hidden&&!o.disabled&&!o.blocked&&!o.private&&
    !o.decorative&&!o.sealed&&o.outdoors!==false;
  const seen=new Set();
  function add(i,f){
    const door=doors[i];
    if(!usable(door)||!Array.isArray(door))return;
    const [x,z,w,d]=door;
    if(![x,z,w,d].every(Number.isFinite)||(!w&&!d))return;
    const key=x+'/'+z;
    if(seen.has(key))return;
    seen.add(key);
    entries.push({x,z,w,d,f,dir:Math.atan2(d,w*(level.frame?.xScale||1))});
  }
  for(const f of level.features||[]){
    if(!usable(f)||!Number.isFinite(f.x)||!Number.isFinite(f.z))continue;
    const outside=f.outdoors===true||f.publicEntry===true;
    if(!['entrance','exit'].includes(f.kind)&&
       !(outside&&['door','entry','passage','portal','gate'].includes(f.kind)))continue;
    const id=f.entryId??f.id;
    let index=id?ids.indexOf(id):-1;
    if(index<0){
      let best=outside?2.25:.01;
      for(let i=0;i<doors.length;i++){
        const door=doors[i];
        if(!Array.isArray(door)||!usable(door))continue;
        const [x,z]=door,d=(x-f.x)**2+(z-f.z)**2;
        if(d<best){best=d;index=i}
      }
    }
    if(index>=0)add(index,f);
  }
  // Some real sills have contacts and IDs but no directory destination.
  for(let i=0;i<doors.length;i++){
    const id=ids[i],door=doors[i];
    if(door?.outdoors!==true&&door?.publicEntry!==true&&
       !(typeof id==='string'&&/(?:^|[-/:_])sill$/.test(id)))continue;
    if(id&&level.features?.some(f=>(f.id===id||f.entryId===id)&&!usable(f)))continue;
    add(i);
  }
  return entries;
}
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
  for(const [x,z,X,Z] of level.glazingLines||[]){windows.moveTo(x,z);windows.lineTo(X,Z)}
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
  const entries=exteriorThresholds(level);
  const p={entries,footprints,base,stairs,doors,windows,items,span,cx:(l+r)/2,cz:(t+b)/2};paths.set(level,p);return p;
}
// Lay out in unrotated canvas pixels. Only the badges move, never the
// features used for travel. Radial clearance stays constant at every yaw.
function layoutPins(level,p,size){
  const scale=size/p.span,sx=scale*(level.frame?.xScale||1),pins=[];
  for(const f of floorDetails(level).features){
    if(p.entries.some(e=>e.f===f))continue;
    const kind=markerKind(f),icon=symbols[kind];
    if(!icon||!Number.isFinite(f.x)||!Number.isFinite(f.z))continue;
    const x=(f.x-p.cx)*sx,y=(f.z-p.cz)*scale;
    // Group neighbouring cars only at scales where the badges collide.
    const bank=icon===lift&&pins.find(a=>a.icon===lift&&!!a.f.planOnly===!!f.planOnly&&
      a.f.liftDir===f.liftDir&&Math.hypot(x-a.x,y-a.y)<Math.min(20,4.5*scale));
    if(bank){
      const n=bank.members.push(f);
      bank.x+=(x-bank.x)/n;bank.y+=(y-bank.y)/n;
    }else pins.push({f,icon,x,y,members:[f],movable:!!floorIcons[kind]});
  }
  // Keep doors fixed. Share offsets between connection and amenity
  // badges. The tap target and leader follow the displaced symbol.
  const fixed=p.entries.map(e=>({x:(e.x-p.cx)*sx,y:(e.z-p.cz)*scale,entry:true}));
  const all=pins.concat(fixed);
  for(const a of pins){a.ox=a.x;a.oy=a.y}
  for(let pass=0;pass<6;pass++){
    let changed=false;
    for(let i=0;i<pins.length;i++){
      const a=pins[i];
      if(!a.movable)continue;
      for(let j=0;j<all.length;j++){
        const b=all[j];
        if(b.movable&&j<=i)continue;
        const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);
        if(d<(b.movable?26:b.entry?18:21)){
          a.compact=true;
          if(b.movable)b.compact=true;
        }
        const gap=(b.movable?20:b.entry?15:18)-d;
        if(gap<.01)continue;
        const shift=gap/(b.movable?2:1),u=d?shift*dx/d:shift,v=d?shift*dy/d:0;
        a.x+=u;a.y+=v;
        if(b.movable){b.x-=u;b.y-=v}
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
    ctx.strokeStyle=(level.planOnly||f.planOnly)?'#604c7c':'#0a6459';ctx.lineWidth=1.5;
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
  for(const {x,y,f,icon,movable,compact} of p.pins){
    const a=half+x*c-y*s,b=half+x*s+y*c;
    ctx.save();
    ctx.translate(a,b);
    ctx.fillStyle=(level.planOnly||f.planOnly)?'#604c7c':'#0a6459';
    const r=movable?9:6;
    ctx.beginPath();
    if(compact)ctx.scale(.82,.82);
    ctx.roundRect(-r,-r,2*r,2*r,compact?4:3);
    ctx.fill();
    ctx.strokeStyle='white';ctx.lineWidth=1.3;ctx.lineJoin='round';ctx.stroke(icon);
    ctx.restore();
  }
  // Draw the hero before the thresholds. A 12 px arrow could hide the
  // entire 7 px yellow mark at a large floor's scale.
  player?.(X(site.x,site.z),Y(site.x,site.z),north);
  for(const e of p.entries){
    const x=X(e.x,e.z),y=Y(e.x,e.z);
    entryMark(ctx,x,y,angle+e.dir);
    if(e.f)last.pins.push([x,y,e.f]);
  }
  ctx.restore();
  return true;
}

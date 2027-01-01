import {routes} from './raceRoutes.js';

// Ground-level start and forward bearing for Maps. District coordinates
// are local to the loaded World, so project again after travel.
export const starts=[
  ['Spielberg',47.220023,14.765119,47.219817,14.763977],
  ['Monza',45.618975,9.281223,45.622832,9.281692]
];
function course(points,circuit){
  let length=0;
  points[0].at=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    length+=Math.hypot(b.x-a.x,b.z-a.z);b.at=length;
  }
  if(length<68)return;
  const count=Math.max(3,Math.ceil(length/(circuit?82:43)));
  return {points,circuit,length,count};
}
export function sample(route,at,ground){
  const {points,length}=route;
  at=Math.min(length,Math.max(0,at));
  let lo=0,hi=points.length-1;
  while(hi-lo>1){
    const m=(lo+hi)>>1;
    if(points[m].at<=at)lo=m;else hi=m;
  }
  const a=points[lo],b=points[hi],len=b.at-a.at;
  const ux=(b.x-a.x)/len,uz=(b.z-a.z)/len,t=(at-a.at)/len;
  const shift=(a.shift||0)*(1-t)+(b.shift||0)*t;
  const x=a.x+(at-a.at)*ux+uz*shift,z=a.z+(at-a.at)*uz-ux*shift;
  const y=a.y==null||b.y==null?ground(x,z):a.y+(b.y-a.y)*t;
  return {x,z,y,ux,uz,w:a.w};
}
export function crosses(g,a,b){
  const start=(a.x-g.x)*g.ux+(a.z-g.z)*g.uz;
  const end=(b.x-g.x)*g.ux+(b.z-g.z)*g.uz;
  if(start>=0||end<0)return false;
  const t=-start/(end-start);
  return Math.abs(a.y+(b.y-a.y)*t-g.y)<2&&
    Math.abs((a.x-g.x+t*(b.x-a.x))*g.uz-(a.z-g.z+t*(b.z-a.z))*g.ux)<=g.w/2+.3;
}

// Only connected, drivable edges in the live street blocks. Distinct
// bridge heights at the same x,z are not intersections.
export function plan(blocks,frame,ground,x,y,z,yaw){
  if(!blocks)return;
  const sx=Math.sin(yaw),sz=Math.cos(yaw);
  // Adjacent samples reconstruct a common endpoint from opposite sides.
  // Normalize floating-point noise before rounding to the 5 cm grid.
  const bin=v=>Math.round(Math.round(v*1e6)/50000);
  const nodes=new Map(),key=(x,z)=>bin(x)+','+bin(z);
  let first,score=Infinity;
  for(const block of blocks.values())for(const part of block.parts)for(const seg of part.roads){
    const [u,v,dx,dz,w]=seg,road=seg.road;
    if(!road||(!road.drivable&&road.kind!=='raceway')||w<5.5||seg[7]?.tunnel||
       (x-u)**2+(z-v)**2>490**2)continue;
    const len=Math.hypot(dx,dz);
    if(len<.01)continue;
    for(const sign of [1,-1]){
      if(sign>0?road.reverse:road.oneway&&!road.reverse)continue;
      const ux=sign*dx/len,uz=sign*dz/len;
      const a={x:u-sign*dx/2,z:v-sign*dz/2,y:seg.deck?.[sign>0?'start':'end'][0],w};
      const b={x:u+sign*dx/2,z:v+sign*dz/2,y:seg.deck?.[sign>0?'end':'start'][0],w};
      if(seg.reserve){
        a.shift=b.shift=-sign*seg.reserve/2;
        a.w=b.w=w-Math.abs(seg.reserve);
      }
      const k=key(a.x,a.z),edge={a,b,ux,uz,seg,len,sign};
      if(!nodes.has(k))nodes.set(k,[]);
      nodes.get(k).push(edge);
      const align=sx*ux+sz*uz;
      if(align<.48)continue;
      const along=Math.max(0,Math.min(len,(x-a.x)*ux+(z-a.z)*uz));
      const d=Math.hypot(a.x+along*ux-x,a.z+along*uz-z);
      if(d>w/2+.15||d+2*(1-align)>=score)continue;
      const h=a.y==null?ground(x,z):a.y+(b.y-a.y)*along/len;
      if(Math.abs(h-y)>1.6)continue;
      score=d+2*(1-align);first=edge;
    }
  }
  if(!first)return;
  if(first.seg.road.kind==='raceway'&&frame){
    for(const [name,lat,lon] of starts){
      const [u,v]=frame.position(lat,lon);
      if(Math.hypot(x-u,z-v)>18)continue;
      const points=routes[name].map(([e,s])=>{
        const [x,z]=frame.position(lat-s/111200,lon+e/(111320*Math.cos(lat*Math.PI/180)));
        return {x,z,w:12};
      });
      if((points[1].x-u)*sx+(points[1].z-v)*sz<=0)continue;
      return course([...points,{...points[0]}],name);
    }
  }
  const points=[first.a],used=new Set();
  let best=[],longest=0,budget=1800,seams;
  function continuations(edge){
    const {b,ux,uz,seg,sign}=edge;
    const exits=nodes.get(key(b.x,b.z))||[];
    if(!(sign>0?seg.clipEnd:seg.clipStart))return exits;
    // Only repair independently clipped ends of the same road class.
    // Never stitch a side street, a parallel carriageway or a different deck.
    const bin=(x,z)=>Math.floor(x)+','+Math.floor(z);
    if(!seams){
      seams=new Map();
      for(const rows of nodes.values())for(const n of rows){
        if(!(n.sign>0?n.seg.clipStart:n.seg.clipEnd))continue;
        const k=bin(n.a.x,n.a.z);
        if(!seams.has(k))seams.set(k,[]);
        seams.get(k).push(n);
      }
    }
    const joined=exits.slice();
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      for(const n of seams.get(bin(b.x+i,b.z+j))||[]){
        const dx=n.a.x-b.x,dz=n.a.z-b.z;
        if(dx*dx+dz*dz>1||dx*ux+dz*uz<-.08||Math.abs(dx*uz-dz*ux)>.28||
           ux*n.ux+uz*n.uz<.98||seg.road.kind!==n.seg.road.kind||
           !!seg.deck!==!!n.seg.deck||seg[7]?.layer!==n.seg[7]?.layer||
           seg.road.ramp!==n.seg.road.ramp||seg.road.left!==n.seg.road.left||
           Math.abs(seg[4]-n.seg[4])>1||joined.includes(n))continue;
        joined.push(n);
      }
    }
    return joined;
  }
  // Backtrack a tempting turn into a dead end. Limit work on dense grids
  // and stop at the first full length course in preferred turn order.
  function visit(edge,length){
    const {seg,b,ux,uz}=edge;
    const last=points[points.length-1],step=Math.hypot(b.x-last.x,b.z-last.z);
    if(step<.01||points.length>512||--budget<0)return;
    length+=step;used.add(seg);points.push(b);
    const choices=[];
    if(length<430)for(const n of continuations(edge)){
      if(used.has(n.seg)||Math.abs((b.y??ground(b.x,b.z))-(n.a.y??ground(n.a.x,n.a.z)))>.32)continue;
      const dot=ux*n.ux+uz*n.uz;
      if(dot<-.3||seg.road.freeway&&dot<.6)continue;
      const rank=length>75&&length%115>65&&!seg.road.fast?1-Math.abs(dot):dot;
      choices.push({n,rank});
    }
    if(!choices.length&&length>longest){best=points.slice();longest=length}
    if(choices.length>1)choices.sort((a,b)=>b.rank-a.rank);
    for(const {n} of choices){
      if(longest>=430||budget<=0)break;
      visit(n,length);
    }
    points.pop();used.delete(seg);
  }
  visit(first,0);
  if(best.length)return course(best,null);
}

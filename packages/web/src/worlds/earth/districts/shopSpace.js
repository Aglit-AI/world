import * as T from 'three';
import {doorLeaf} from '../../../mechanics/climb/solids.js';
import {shopElevation} from './shops.js';
import {inferredRoom} from './inferredRoom.js';

// publicDoors strips the shop record but preserves its front by identity.
// The weak key expires with the stream, including duplicate business names.
const plans=new WeakMap();
export function shopSpace(shop){return plans.get(shop.front)}

// Intersect every footprint edge with the full width of the leased bay.
// The first boundary limits depth, including concavities and courtyards.
export function fitShopSpace(host,shop,ground,cap){
  const {a,c,nx,nz,l,i,yaw}=shop.front;
  const doorType=shop.doorType??shop.listing?.door??host.doorType??'unknown';
  if(!shop.theme?.estimated||!Number.isFinite(a+c+nx+nz+l+yaw+cap)||
     /^(garage|overhead|loading|service|solid|wood|metal|emergency|exit)$/i.test(doorType))return;
  const grade=ground(a,c);
  const {edge,inner,lo,hi,windows,lit}=shopElevation(shop,grade);
  const half=Math.min(7,l/2-.09);
  if(!Number.isFinite(grade+hi+host.height)||!windows||edge>half-.1||edge-inner<.46||shop.eave-grade<3.12||cap-grade<3.12)return;
  const rim=host.rim;
  let depth=14;
  for(const ring of rim)for(let j=0;j<ring.length;j++){
    if(ring===rim[0]&&j===i)continue;
    const [x,z]=ring[j],[u,v]=ring[(j+1)%ring.length];
    const start=(z-c)*nx-(x-a)*nz,end=(v-c)*nx-(u-a)*nz;
    if(Math.min(start,end)>half+.04||Math.max(start,end)<-half-.04)continue;
    const near=(a-x)*nx+(c-z)*nz,far=(a-u)*nx+(c-v)*nz;
    if(Math.max(near,far)<0)continue;
    if(Math.min(near,far)<=0&&Math.max(near,far)>0&&start===end)return;
    const at=t=>near+(far-near)*Math.max(0,Math.min(1,(t-start)/(end-start)));
    const limit=start===end?Math.min(near,far):Math.min(at(-half-.04),at(half+.04));
    depth=Math.min(depth,limit-.16);
  }
  depth=Math.floor(depth*4)/4;
  if(depth<2.75)return;
  const site=(u,v=0)=>[a+nx*u-nz*v,c+nz*u+nx*v];
  // Keep a flat, supported sill. Shorten the leased bay on a hillside
  // before raising the entrance. Reject steep cross slopes outright.
  let floor=grade+.045;
  const rows=Math.ceil(depth/2);
  for(let row=0;row<=rows;row++){
    const d=depth*row/rows;
    let high=floor,low=grade;
    for(const v of [-half,0,half]){
      const y=ground(...site(-d,v));
      if(!Number.isFinite(y))return;
      high=Math.max(high,y+.032);
      low=Math.min(low,y);
    }
    if(high-grade>.145||high-low>.44||cap-high<3.04){
      depth=Math.floor(depth*(row-1)/rows*4)/4;
      break;
    }
    floor=high;
  }
  if(depth<2.75)return;
  const ceiling=Math.min(cap-floor-.03,Math.max(3,Math.min(5,host.height/(host.levels||Math.max(1,Math.round(host.height/3.6)))-.2)));
  const streetPanes=[-1,1].map(side=>({id:side,v:side*(edge+inner)/2,width:edge-inner,
    lo:grade+lo,hi:grade+hi,display:true,framed:true,lit}));
  const options={fixedShop:true,shellGlass:true,depth,width:half*2,ceiling,kind:shop.theme.type,theme:shop.theme,level:0,
    tenant:true,compact:half<2.5||depth<5,seed:host.seed,ordinary:true,fabric:host.fabric||host.streetscape?.fabric,streetPanes};
  return {site,depth,half,ceiling,grade,floor,edge,inner,lo,hi,doorType,options,yaw:yaw-Math.PI/2};
}

// Separating axes of the two oriented floor rectangles. Include the
// lining so a corner tenant cannot cut into its neighbour.
function overlaps(a,b){
  const [x,z]=a.site(-a.depth/2),[u,v]=b.site(-b.depth/2);
  function radius(s,c,d){
    const {nx,nz}=s.outlet.front;
    return Math.abs(nx*c+nz*d)*(s.depth/2+.04)+Math.abs(nx*d-nz*c)*(s.half+.025);
  }
  for(const s of [a,b]){
    const {nx,nz}=s.outlet.front;
    for(const [c,d] of [[nx,nz],[nz,-nx]])
      if(Math.abs((x-u)*c+(z-v)*d)>radius(a,c,d)+radius(b,c,d))return false;
  }
  return true;
}

export function fitShopBlock(host,outlets,ground,cap){
  const ring=host.rim[0],accepted=[],edges=new Map();
  for(const outlet of outlets){
    const {i,a,c}=outlet.front;
    if(host.segments[i]!==1)continue;
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    const space=fitShopSpace(host,outlet,ground,cap);
    if(!space)continue;
    const center=Math.hypot(a-x,c-z);
    if(center<=space.half||center+space.half>=Math.hypot(u-x,v-z))continue;
    Object.assign(space,{center,outlet});
    while(space.depth>=2.75&&accepted.some(other=>overlaps(space,other)))space.depth-=.5;
    if(space.depth<2.75)continue;
    space.options.depth=space.depth;
    space.options.compact=space.half<2.5||space.depth<5;
    accepted.push(space);
    if(!edges.has(i))edges.set(i,[]);
    edges.get(i).push(space);
  }
  for(const list of edges.values())list.sort((a,b)=>a.center-b.center);
  return edges;
}

export function bakeShopSpace(shop,space,batch){
  const {site,floor,yaw,options}=space;
  const rows=batch.fittings??=[];
  function bakeShop(color,u,h,v,w,t,d){
    const [x,z]=site(u,v);
    rows.push([x,floor+h,z,w,t,d,yaw,color]);
  }
  inferredRoom({x:0,y:0,z:0},floor,site,yaw,shop.name,{...options,bakeShop});
  plans.set(shop.front,space);
  const glass=batch.shopGlass??=[];
  const leaves=space.leaves=[];
  return {hi:space.hi,sill:floor-space.grade,leaf(sign,oak,brass){
    const parts=[];
    leaves.push({sign,parts});
    function part(v,y,d,h,color,u=.18,w=.08){
      const [x,z]=site(u,sign*v);
      const ref={v:sign*(v-1.2),u:u-.18};
      parts.push(ref);
      (color?rows:glass).push([x,floor+y,z,w,h,d,yaw,color,ref]);
    }
    for(const v of [.065,1.135])part(v,1.38,.13,2.76,oak);
    part(.6,.68,.94,1.36,'#a86940');
    part(.6,2.67,.94,.18,oak);
    part(.16,1.13,.05,.34,brass,.25,.055);
    part(.6,1.97,.94,1.22,null,.18,.006);
  },glass(mid,cy,w,h){
    const [x,z]=site(.63,-mid);
    glass.push([x,space.grade+cy,z,.006,h,w,yaw]);
  }};
}

export function mountShopBatch(batch,parent,cube,roomPaint,shopPane,dummy,color){
  // Two shared draws per occupied bin, with no per-tenant shadow passes.
  for(const [rows,material] of [[batch.fittings,roomPaint],[batch.shopGlass,shopPane]]){
    if(!rows?.length)continue;
    const mesh=new T.InstancedMesh(cube,material,rows.length);
    mesh.name=material===roomPaint?'Shop interiors':'Shop glazing';
    mesh.userData.estimated=true;
    for(let i=0;i<rows.length;i++){
      const [x,y,z,w,h,d,r,c,part]=rows[i];
      if(part)Object.assign(part,{mesh,index:i,y,w,h,d});
      dummy.position.set(x,y,z);dummy.rotation.y=r;dummy.scale.set(w,h,d);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
      if(material===roomPaint)mesh.setColorAt(i,color(c));
    }
    mesh.userData.glass=material===shopPane;
    // A moving leaf can extend just over one metre beyond the shut frame.
    mesh.computeBoundingSphere();
    mesh.boundingSphere.radius+=1.4;
    parent.add(mesh);
  }
}

// Animate the existing instances and their collision leaves from the
// same transform. No scene traversal, new clipping planes or door swap.
function bindDoor(space,place,city){
  const {yaw,site}=space;
  let leaves=space.leaves;
  const sliding=space.doorType==='sliding',pose=new T.Object3D();
  const gates=leaves.map(({sign})=>doorLeaf(place.store,place.x,place.y,place.z,yaw,-sign*.6));
  let last=0,disconnected=false;
  function moveDoor(t){
    if(disconnected||(last===t&&t!==0))return;
    const angle=t*Math.PI/2;
    for(let j=0;j<leaves.length;j++){
      const {sign,parts}=leaves[j];
      const r=sliding?0:sign*angle,v=sign*(1.2+(sliding?1.26*t:0));
      gates[j](.18,v,r);
      if(t===last)continue;
      const c=Math.cos(r),s=Math.sin(r);
      for(const part of parts){
        const {mesh,index}=part;
        if(!mesh)continue;
        const [x,z]=site(.18+part.u*c+part.v*s,v-part.u*s+part.v*c);
        pose.position.set(x,part.y,z);
        pose.rotation.y=yaw+r;
        pose.scale.set(part.w,part.h,part.d);
        pose.updateMatrix();
        mesh.setMatrixAt(index,pose.matrix);
        mesh.instanceMatrix.addUpdateRange?.(index*16,16);
        mesh.instanceMatrix.needsUpdate=true;
      }
    }
    last=t;
  }
  // A late tile refresh may replace the entire instance buffer while
  // someone is in the shop. Rebind only the same physical entrance.
  function mounted({group}){
    if(disconnected||leaves[0].parts[0].mesh?.parent?.parent)return;
    const f=space.outlet.front;
    for(const host of group.userData.publicDoors||[])for(const shop of host.outlets){
      const other=shopSpace(shop);
      if(!other||shop.front.displayOnly||shop.name!==space.outlet.name||other.doorType!==space.doorType||
         Math.abs(other.floor-space.floor)>.15||Math.hypot(shop.front.a-f.a,shop.front.c-f.c)>.08||
         shop.front.nx*f.nx+shop.front.nz*f.nz<.9999)continue;
      leaves=other.leaves;
      const travel=last;
      last=-1;
      moveDoor(travel);
      return;
    }
  }
  // The batch is already shut. Seat both contacts before the first travel tick.
  moveDoor(0);
  city?.addEventListener('street:mounted',mounted);
  const close=()=>{
    if(disconnected)return;
    city?.removeEventListener('street:mounted',mounted);
    moveDoor(0);
    disconnected=true;
  };
  close.moveDoor=moveDoor;
  return close;
}

export function shopEntry(space,name){
  const {site,floor,depth,half,ceiling,doorType,yaw,options}=space;
  return {name,site,floor,depth,half,ceiling,doorType,yaw,outward:yaw+Math.PI/2,
    previewGlass:true,glazedEntry:true,ordinaryShell:true,offset:.8,radius:1,inferred:true,exit:'Outside',
    create(origin){
      const room=inferredRoom(origin,floor,site,yaw,name,options);
      room.bindShopDoor=(place,city)=>bindDoor(space,place,city);
      return room;
    }};
}

// Keep the whole elevation in the same wall pass, including upper windows.
export function shopOpenings({outlet,edge,grade,floor,hi,lo,inner},openings){
  const {a,c,nx,nz}=outlet.front;
  if(outlet.front.displayOnly){
    openings.push({x:a,z:c,nx,nz,w:edge*2,lo:grade+lo,hi:grade+hi});
    return;
  }
  openings.push({x:a,z:c,nx,nz,w:2.4,lo:floor,hi:floor+2.76});
  for(const side of [-1,1]){
    const t=side*(edge+inner)/2;
    openings.push({x:a+nz*t,z:c-nx*t,nx,nz,w:edge-inner,lo:grade+lo,hi:grade+hi});
  }
}

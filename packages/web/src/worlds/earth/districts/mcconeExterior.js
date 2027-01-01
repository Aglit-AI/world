// McCone Hall. Local +a points right as seen from outside, +d outward.
// ODAC Building Front / Building / Entrance Front / Entrance Side, undated.
// BEP 2023 pp18,20,28. Survey rim 56 retains its roof and collision.
// Grouped bays and reveals are estimated. No continuous wall behind glass.
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
import {mcconePlans,point as planPoint,rise} from './mcconePlan.js';

const cream=0xe3d5ba,shade=0xc4b598,aluminium=0x948e81,bronze=0x38393a;
const pending=new WeakMap();

// ODAC Building Front and Entrance Front show a dark pair with two
// lights per leaf. Inward travel is a fit to keep the ramp landing free.
// Share the exact hinge transforms with the streamed room's contact boxes.
export const southPair={pivot:1.15,depth:.12,width:1.144,height:2.65,thickness:.088};
// The city outlives facade redraws. Rebind the new survey record to
// the same hinges and solids without disturbing a crossing in progress.
const southOwners=new WeakMap();
function southDoors(parent,door,store,origin){
  const owner=southOwners.get(parent);
  if(owner){
    door.arrivalContacts=owner.arrivalContacts;
    door.setEntranceProgress=owner.setEntranceProgress;
    return;
  }
  const {pivot,depth,width,height,thickness}=southPair;
  const frame=new T.Group();
  frame.name='McCone · south lobby doors';
  frame.position.set(door.x,door.havilandSill,door.z);
  frame.rotation.y=door.normal-Math.PI/2;
  const leaves=[];
  for(const side of [-1,1]){
    const hinge=new T.Group(),parts=new Map();
    hinge.position.set(depth,0,side*pivot);
    frame.add(hinge);
    function part(across,y,w,h,color=bronze,kind='metal'){
      if(!parts.has(kind))parts.set(kind,[]);
      parts.get(kind).push([0,y,-side*across,kind==='glass'?.022:thickness,h,w,0,color]);
    }
    for(const x of [.047,width-.047])part(x,height/2,.094,height);
    const clear=width-.188;
    part(width/2,.125,clear,.25);
    part(width/2,1.035,clear,.128);
    part(width/2,height-.098,clear,.196);
    for(const [lo,hi] of [[.25,.971],[1.099,height-.196]])
      part(width/2,(lo+hi)/2,clear,hi-lo,0x496070,'glass');
    finish(hinge,parts);
    leaves.push(hinge);
  }
  parent.add(frame);
  // One pair of solids in both the street and the resident floor.
  // Reserve the full sweep before the first change of pose.
  origin??={x:0,y:0,z:0};
  const contacts=door.arrivalContacts=leaves.map(()=>solid(0,0,thickness/2,width/2,
    0,0,height,'smooth',{noGrip:true,sweepRadius:width+thickness}));
  const transform=new T.Matrix4();
  door.setEntranceProgress=t=>{
    const angle=t*Math.PI/2;
    frame.updateMatrix();
    for(let i=0;i<leaves.length;i++){
      const hinge=leaves[i],side=i===0?-1:1;
      hinge.rotation.y=side*angle;
      hinge.updateMatrix();
      const m=transform.multiplyMatrices(frame.matrix,hinge.matrix).elements;
      const hit=contacts[i],center=-side*width/2;
      hit.c=m[0];hit.s=m[8];
      hit.x=origin.x+m[12]+center*m[8];
      hit.z=origin.z+m[14]+center*m[10];
      hit.lo=origin.y+m[13];hit.top=hit.lo+height;
    }
  };
  door.setEntranceProgress(0);
  // Fixed jambs remain solid as the player crosses into the room store.
  const x=origin.x+door.x,z=origin.z+door.z,y=origin.y+door.havilandSill;
  for(const side of [-1,1]){
    const v=side*(pivot+.38);
    contacts.push(solid(x+v*Math.cos(door.normal),z-v*Math.sin(door.normal),
      .38,.18,door.normal,y,y+height,'wall',{noGrip:true}));
  }
  contacts.push(solid(x,z,pivot,.18,door.normal,y+height,y+3.32,'wall',{noGrip:true}));
  for(const hit of contacts)store?.add(hit);
  southOwners.set(parent,door);
}
function finish(parent,batches){
  const cube=new T.BoxGeometry(),pose=new T.Object3D();
  for(const [kind,rows] of batches){
    const glass=kind==='glass';
    const material=glass?
      new T.MeshPhongMaterial({transparent:true,opacity:.43,depthWrite:false,
        specular:0xabbcc4,shininess:74}):new T.MeshLambertMaterial();
    if(kind==='render'){
      // Fine aggregate and softer trowel variations. Repeat, no photo assets.
      const pixels=new Uint8Array(128*128*4);
      let seed=56;
      for(let n=0;n<128*128;n++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const x=n%128,y=n>>7;
        const tone=238+(seed>>>28)+4*Math.sin(x*Math.PI/16)*Math.cos(y*Math.PI/32);
        pixels.set([tone,tone,tone,255],n*4);
      }
      const tex=new T.DataTexture(pixels,128,128);
      tex.wrapS=tex.wrapT=T.RepeatWrapping;
      tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
      tex.magFilter=T.LinearFilter;tex.needsUpdate=true;material.map=tex;
      material.addEventListener('dispose',()=>tex.dispose());
    }
    const mesh=new T.InstancedMesh(cube,material,rows.length);
    mesh.name='McCone exterior '+kind;
    mesh.userData={id:'mccone-exterior-'+kind,glass,lightSource:false,revision:2,districtShell:true};
    mesh.castShadow=!glass;mesh.receiveShadow=!glass;
    rows.forEach(([x,y,z,w,h,d,yaw,color],j)=>{
      pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.set(w,h,d);pose.updateMatrix();
      mesh.setMatrixAt(j,pose.matrix);mesh.setColorAt(j,new T.Color(color));
    });
    parent.add(mesh);
  }
}

// Match the south landing calculation in mcconeEntry even for runs drawn first.
function sill(ring,ground){
  const [u,v]=ring[6],dx=ring[5][0]-ring[7][0],dz=ring[5][1]-ring[7][1];
  const l=Math.hypot(dx,dz);
  const t=((u-ring[7][0])*dx+(v-ring[7][1])*dz)/(l*l);
  const x=ring[7][0]+t*dx,z=ring[7][1]+t*dz;
  const at=(a,d)=>ground(x+(a*dx-d*dz)/l,z+(a*dz+d*dx)/l);
  return Math.max(at(0,0)+.035,at(0,3.5)+.42,at(9,1.42)+.105);
}

// BEP p18 east and west library edges, pp24/28 recessed south edges.
const [east]=planPoint(109,694),[westLibrary]=planPoint(109,429);
const [,southReturn]=planPoint(117,520);

// Both renderers consume the same plan segments, including portal splits.
export function mcconeEdges(plan,visit){
  const edges=new Map();
  function edge(along,k,lo,hi,r){
    const id=along+'@'+k.toFixed(3);
    if(!edges.has(id))edges.set(id,{along,k,rows:[]});
    edges.get(id).rows.push({lo,hi,r});
  }
  for(const r of plan.rooms){
    if(r.kind==='stairs'||r.kind==='lift')continue;
    const {x,z,w,d}=r;
    for(const a of [x,x+w])edge(false,a,z,z+d,r);
    for(const b of [z,z+d])edge(true,b,x,x+w,r);
  }
  // Merge shared edges, then cut measured portals in both surfaces and solids.
  for(const {along,k,rows} of edges.values()){
    const spans=plan.doors.filter(([x,z,w,d])=>Math.abs((along?z:x)-k)<.001&&(along?w:d)>0)
      .map(([x,z,w,d])=>along?[x-w/2,x+w/2]:[z-d/2,z+d/2]);
    const cuts=[...rows.flatMap(r=>[r.lo,r.hi]),...spans.flat()].sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++){
      const mid=(cuts[i]+cuts[i-1])/2,len=cuts[i]-cuts[i-1];
      if(len<.001)continue;
      const faces=rows.filter(r=>r.lo<mid&&mid<r.hi);
      if(!faces.length||faces.length>1&&!faces.some(f=>f.r.enclosed))continue;
      const x=along?mid:k,z=along?k:mid,w=along?len:.1,d=along?.1:len;
      const open=spans.some(([l,h])=>mid>l&&mid<h);
      // The shell already cuts every pane, sill and head. Keep a solid
      // glass stop on the plan line, including the broad G library light.
      const outside=faces.length===1&&(along
        ? Math.abs(k)<.001||Math.abs(k-southReturn)<.001
        : Math.abs(k-east)<.001||plan.id==='G'&&Math.abs(k-westLibrary)<.001);
      // Retain long corridor partitions when furnishings stream out.
      const fixed=!outside&&!open&&len>=3;
      visit(x,z,w,d,open,faces.some(f=>f.r.enclosed),outside,fixed);
    }
  }
}

// Solid structural band between the room finish and the ceiling below.
// Split at the actual shaft boundaries, including incoming stair flights.
function structure(put,a,base){
  for(const plan of mcconePlans()){
    const y=base+plan.y;
    const wells=plan.rooms.filter(r=>r.kind==='stairs'||r.kind==='lift');
    const cuts=[0,74.8,...wells.flatMap(r=>[r.z,r.z+r.d])].sort((u,v)=>u-v);
    for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i],z=(lo+hi)/2;
      if(hi-lo<.001)continue;
      // Survey rim tapers slightly toward the north. Inset into plaster.
      let left=-16.85+.002*z;
      const right=11.04+.0036*lo;
      const deck=end=>put(a-(left+end)/2,y-.11,-z,end-left,.18,hi-lo,0x948d81,'render');
      for(const r of wells.filter(r=>z>r.z&&z<r.z+r.d).sort((p,q)=>p.x-q.x)){
        deck(r.x);
        left=Math.max(left,r.x+r.w);
      }
      deck(right);
    }
    mcconeEdges(plan,(x,z,w,d,open,enclosed,outside,fixed)=>{
      if(fixed)put(a-x,y+(rise-.22)/2,-z,w,rise-.18,d,0xe2ded2,'render');
      if(!outside||open)return;
      // Return the inset plan edges to the actual shell. The sill makes
      // the stop legible without placing another sheet behind the glass.
      if(Math.abs(x-westLibrary)<.001&&plan.id==='G'){
        const depth=11.08-x;
        put(a-x-depth/2,y+.32,-z,depth,.68,d,shade,'render');
        put(a-x-depth/2,y+.68,-z,depth+.04,.04,d,aluminium);
        put(a-x-depth/2,y+1.55,-z-d/2,depth,3.16,.08,cream,'render');
      }
      if(Math.abs(z-southReturn)<.001&&d===.1){
        put(a-x,y+.32,-z/2,w,.68,z,shade,'render');
        for(const side of [-1,1])put(a-x+side*w/2,y+1.55,-z/2,.09,3.16,z,cream,'render');
      }
    });
  }
}

export function mcconeExterior(b,{i,parent,doorOwner,store,offset,ground,grade,point,yaw,top,half,a}){
  const south=i===5,west=i===9,base=sill(b.rim[0],ground);
  if(i===0)pending.set(b,new Map());
  const batches=pending.get(b)??new Map();
  function put(c,y,d,w,h,t,color,kind='metal'){
    if(w<=.001||h<=.001||t<=.001)return;
    const [x,,z]=point(c,y,d);
    if(!batches.has(kind))batches.set(kind,[]);
    batches.get(kind).push([x,y,z,w,h,t,yaw,color]);
  }
  const panel=(lo,hi,y0,y1,d=.02,color=cream)=>
    put((lo+hi)/2,(y0+y1)/2,d,hi-lo,y1-y0,.29,color,'render');
  function glazing(c,y,w,h,d,cols,rows,frame=bronze){
    put(c,y,d,w,h,.022,0x537589,'glass');
    for(let j=0;j<=cols;j++)put(c+w*(j/cols-.5),y,d+.02,.054,h+.04,.088,frame);
    for(let j=0;j<=rows;j++){
      const f=rows===2&&j===1 ? .245 : j/rows;
      put(c,y+h*(f-.5),d+.022,w,.055,.09,frame);
    }
  }
  function window(c,lo,hi,w,y0,y1,seed){
    const h=y1-y0;
    panel(lo,c-w/2,y0,y1);
    panel(c+w/2,hi,y0,y1);
    glazing(c,(y0+y1)/2,w,h,-.066,2,2);
    put(c,y0+.014,.06,w+.035,.046,.29,aluminium);
    put(c,y1-.03,.046,w,.06,.22,0x746c5d);
    // Short blind drops in selected offices leave the lower lights clear.
    if(seed%5===1)for(let j=0;j<6;j++)
      put(c,y1-.1-j*.057,-.15,w-.1,.035,.028,0xb8af9e);
  }
  function rail(lo,hi,y,d){
    for(let j=0;j<10;j++)put((lo+hi)/2,y+.12+j*.102,d,hi-lo,j===9 ? .046 : .019,.035,aluminium);
    const n=Math.ceil((hi-lo)/1.35);
    for(let j=0;j<=n;j++)put(lo+(hi-lo)*j/n,y+.53,d,.048,1.06,.05,aluminium);
  }
  if(south)structure(put,a,base);
  const L=-half,R=half;
  // The west fifth-floor balcony interrupts the parapet. Its roof below
  // is a terrace, not another row of enclosed offices.
  const terrace=west||i===8||i===11;
  const crown=terrace?base+5*rise:top;
  const feet=base-8;
  panel(L,R,feet,base,0,shade);
  const count=({0:9,1:3,2:10,3:10,5:10,7:13,12:7})[i]||1;
  const pitch=2*half/count;
  for(let level=0;level<(terrace?5:6);level++){
    const y=base+level*rise,end=level===(terrace?4:5)?crown:y+rise;
    // Four lights above the cantilever, with three bays on either side.
    if(south&&!level){
      // Leave the actual moving leaves, sidelights and the second broad
      // opening to mcconeEntry. Only the surrounding plaster is solid.
      panel(a-1.94,a+1.94,y+3.05,end);
      panel(a+4.305,a+7.895,y,y+.125);
      panel(a+4.305,a+7.895,y+2.995,end);
      panel(a+1.94,a+4.305,y,end);
      for(const [lo,hi,n] of [[L,a-1.94,3],[a+7.895,R,3]]){
        for(let j=0;j<n;j++){
          const l=lo+(hi-lo)*j/n,r=l+(hi-lo)/n;
          panel(l,r,y,y+.76);panel(l,r,y+2.63,end);
          window((l+r)/2,l,r,1.42,y+.76,y+2.63,j);
        }
      }
      continue;
    }
    if(west){
      if(level<2){
        const threshold=grade(a);
        const lo=Math.max(y,threshold),hi=Math.min(end,threshold+2.46);
        if(hi<=lo)panel(L,R,y,end);
        else{
          panel(L,R,y,lo);panel(L,R,hi,end);
          panel(L,a-1.105,lo,hi);panel(a+1.105,R,lo,hi);
        }
        continue;
      }
      const joint=L+half*.75;
      put(0,y-.15,-1.73,2*half+.3,.3,4.46,cream,'render');
      rail(L,joint,y,.38);
      put(L+.45,y+rise/2,-.15,.55,rise,.54,cream,'render');
      glazing((joint+R)/2,y+1.52,R-joint,3.04,.16,6,2);
      put((joint+R)/2,y+2.5,.19,R-joint,.047,.075,bronze);
      for(let j=1;j<12;j+=2)put(joint+(R-joint)*j/12,y+2.77,.19,.04,.54,.075,bronze);
      // Terrace recess and the glazed side return of the enclosed bay.
      glazing((L+joint)/2,y+1.53,joint-L,3.02,-3.6,4,2);
      put(joint,y+1.52,-1.72,.024,3.04,3.76,0x547487,'glass');
      for(let j=0;j<4;j++)put(joint,y+1.52,-.84-j*.9,.065,3.04,.055,bronze);
      continue;
    }
    if(i===8||i===11){
      if(level<2)panel(L,R,y,end);
      else{
        put(0,y-.15,0,2*half,.3,.88,cream,'render');
        if(i===11)rail(L,R,y,.26);
        else glazing(0,y+1.52,2*half,3.04,0,3,2);
      }
      continue;
    }
    for(let j=0;j<count;j++){
      const lo=L+j*pitch,hi=lo+pitch,c=(lo+hi)/2;
      if(y+.72<grade(c)+.15||(i===2&&y+1.5<12.6)){
        panel(lo,hi,y,end);
        continue;
      }
      const balcony=south&&level===1&&j>=3&&j<=6;
      const bottom=y+(balcony ? .64 : .79),head=y+2.69;
      panel(lo,hi,y,bottom);
      panel(lo,hi,head,end);
      window(c,lo,hi,balcony?1.53:1.4,bottom,head,j+level*7+i);
      if(j%2===0&&j>0)put(lo,y+rise/2,.17,.029,rise,.018,0xb3a68e);
    }
  }
  if(west){
    put(0,crown-.14,-1.73,2*half+.3,.28,4.46,cream,'render');
    rail(L,R,crown,.31);
    const back=-3.84;
    panel(L,R,crown,crown+.56,back);
    glazing(0,crown+1.54,half*2,1.96,back,9,2);
    panel(L,R,crown+2.52,top,back);
    put(0,top+.06,back,2*half,.16,.5,aluminium);
  }else if(terrace)rail(L,R,crown,.24);
  if(!terrace){
    put(0,top-.25,.04,2*half,.13,.42,shade);
    put(0,top+.09,.02,2*half+.09,.51,.36,cream,'render');
    put(0,top+.36,.02,2*half+.16,.075,.49,aluminium);
    put(0,top+.305,.218,2*half+.08,.038,.05,bronze);
  }
  if(south){
    // Rim survey high returns span ~12–66 m north and −2 to +11 m
    // across the roof. Retain the existing mesh, dress only its top edge.
    const roof=25.52;
    put(a+4.5,roof+.05,-39,13.1,.16,54.2,0x928f84);
    for(const s of [-1,1]){
      put(a+4.5+s*6.53,roof+.1,-39,.15,.29,54.3,0xbcb7a8);
      put(a+4.5,roof+.1,-39+s*27.05,13.1,.29,.16,0xbcb7a8);
    }
  }
  if(i===12){
    finish(parent,batches);
    const southDoor=b.doors.find(d=>d.primary&&d.glazedEntry&&Number.isFinite(d.havilandSill));
    if(southDoor)southDoors(doorOwner??parent,southDoor,doorOwner?.userData.climb??store,offset);
    pending.delete(b);
  }
  return glazing;
}


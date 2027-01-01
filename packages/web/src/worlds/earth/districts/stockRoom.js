import {roomPitch} from '../../../buildings/architecture/roomAlignment.js';
import {strips} from '../../../buildings/architecture/glassOpenings.js';
import {stockPlan,stockSuites} from './stockPlan.js';
import {roomFinish} from './roomFinish.js';
import * as T from 'three';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {entryInside} from './entryFit.js';

// A fitted bay, never a claim about the actual internal plan.
export function stockEntry(host,door,coords,ground){
  const {x,z,normal,stockSill:floor,stock:{levels,eave,use,seed,roofSource,fittingSource}}=door;
  if(!Number.isInteger(levels)||levels<1||levels>200||!Number.isFinite(eave+floor+normal)||
     !host.rim?.length||host.rim.reduce((n,r)=>n+r.length,0)>512)return;
  const pitch=roomPitch(floor,eave,levels);
  if(!pitch)return;
  const nx=Math.sin(normal),nz=Math.cos(normal);
  const site=(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v];
  const inside=entryInside(host,site);
  if(inside(.55,0)||!inside(-.25,0))return;
  for(const v of [-.82,0,.82]){
    const g=ground(...site(1.1,v),true);
    if(!Number.isFinite(g)||Math.abs(floor-g)>.23)return;
  }
  // Clip each rim segment against the open rectangle, including inner rings.
  const rims=host.rim.map(r=>r.map(([a,b])=>[(b-z)*nx-(a-x)*nz,(x-a)*nx+(z-b)*nz]));
  const layout=stockPlan(rims,levels,use,seed);
  if(!layout)return;
  const {depth,half}=layout;
  const id='stock-'+coords.map(v=>v.toFixed(6)).join(',');
  const name=host.name||'Interior';
  const inference={buildingId:id,revision:2,coverageTier:3,scope:'interior',layoutTier:3,layout,roofSource,fittingSource,
    basis:'footprint and fitted entrance',trainingEligible:false};
  return {stock:true,inference,ordinaryShell:true,inferred:true,site,name,floor,depth,half,
    yaw:normal-Math.PI/2,outward:normal,offset:.8,radius:1,ceiling:pitch,
    glazedEntry:!!door.glazedEntry,exit:'Outside',
    async create(origin,floor,site,yaw){
      const {installLifts}=levels>1?await import('./libraryLifts.js'):{};
      return assemble({windows:door.frontWindows??[],origin,floor,site,yaw,id,name,depth,half,pitch,levels,installLifts,inference});
    }};
}

function assemble({windows,origin,floor,site,yaw,id,name,depth,half,pitch,levels,installLifts,inference}){
  const group=new T.Group(),store=createStore(),parts=[],plans=[];
  const [a,b]=site(0),base=origin.y+floor,angle=yaw-Math.PI/2;
  group.position.set(origin.x+a,base,origin.z+b);
  group.rotation.y=angle;
  group.name='Interior';
  const flags={estimated:true,detailTier:4,trainingEligible:false};
  Object.assign(group.userData,flags,{inference});
  const {aisle,bays,seed}=inference.layout;
  // Plan coordinates are (v,-u), in metres from the door. The lift bank,
  // wall instances, furniture, floor map and contacts use this same frame.
  const part=(x,y,z,w,h,d,color)=>parts.push({x,y,z,w,h,d,color});
  function solid(x,y,z,w,h,d){
    const [px,pz]=site(-z,x);
    return store.add(box(origin.x+px,origin.z+pz,w/2,d/2,angle,base+y,base+y+h,'smooth',{noGrip:true}));
  }
  function wall(x,y,z,w,h,d,color){
    part(x,y+h/2,z,w,h,d,color);
    solid(x,y,z,w,h,d);
  }
  const W=2*half,multi=levels>1,landing=multi?depth-2.74:depth;
  // Indoor finishes follow room use, independent of the facade paint.
  const [plaster,oak,trim,paving,ceiling]={
    academic:[0xe9e2d1,0x94623c,0x53402e,0xc8beaa,0xf4efe3],
    residential:[0xede3d5,0x9b6740,0x65452e,0xb1845a,0xf6f0e7],
    retail:[0xeee7da,0x885a41,0x503c32,0xcac2b5,0xf8f4ec],
    office:[0xe3e6e3,0x906b50,0x48514f,0xb5b9b8,0xf2f3ef]
  }[inference.layout.type];
  const metal=0x425457;
  for(let i=0;i<levels;i++){
    const y=i*pitch,top=y+pitch-.15;
    const rooms=[{x:-aisle,z:0,w:2*aisle,d:landing,kind:'hall',name:'Hall'}];
    const doors=i?[]:[[0,0,2.4,0]],furniture=[];
    if(multi){
      rooms.push({x:-1.5,z:landing,w:3,d:2.55,kind:'lift',name:'Lift'});
      doors.push([0,landing,1.56,0]);
    }
    const features=i?[]:[{kind:'exit',name:'Outside',x:0,z:0,to:[],outdoors:true}];
    if(multi)features.push({kind:'lift',name:'Lift',x:0,z:landing,estimated:true,
      to:Array.from({length:levels},(_,j)=>'F'+(j+1)).filter(f=>f!=='F'+(i+1))});
    plans.push({...flags,stock:true,coverageTier:3,building:id,revision:2,id:'F'+(i+1),y,rooms,doors,furniture,features});
    // Slabs stop at the shaft. Close unused side pockets with a solid return.
    part(0,y-.09,landing/2,W,.18,landing,paving);
    part(0,top-.02,landing/2,W,.04,landing,ceiling);
    solid(0,top-.04,landing/2,W,.19,landing);
    if(multi)for(const s of [-1,1])
      wall(s*(half+1.5)/2,y,landing+.065,half-1.5,pitch,.13,plaster);
    else wall(0,y,depth-.07,W,pitch,.14,plaster);
    // The facade owns the glass. Cut its openings out of the painted
    // lining while retaining the continuous contact behind each window.
    const holes=windows.filter(p=>p.hi>y+.18&&p.lo<top-.1).map(p=>({
      l:Math.max(.14-half,p.l),r:Math.min(half-.14,p.r),
      lo:Math.max(y+.18,p.lo),hi:Math.min(top-.1,p.hi)
    })).filter(p=>p.r>p.l&&p.hi>p.lo);
    function lining(left,right){
      solid((left+right)/2,y,.07,right-left,pitch,.14);
      strips(left,right,y,y+pitch,holes,(l,r,lo,hi)=>
        part((l+r)/2,(lo+hi)/2,.07,r-l,hi-lo,.14,plaster));
    }
    if(i)lining(-half,half);
    else part(0,y+(2.76+pitch)/2,.07,2.4,pitch-2.76,.14,plaster);
    for(const s of [-1,1]){
      wall(s*(half-.07),y,landing/2,.14,pitch,landing,plaster);
      if(!i)lining(s<0?-half:1.2,s<0?-1.2:half);
      part(s*(half-.154),y+.075,landing/2,.03,.15,landing,trim);
      part(s*.58,top-.065,landing/2,.16,.045,Math.min(3,landing*.6),0xfff5c8);
    }
    // The map and contacts use the same side room and clear opening.
    for(const r of stockSuites(inference.layout,i)){
      const {side,x,z,w,d,entry}=r,edge=side*aisle,cx=x+w/2;
      rooms.push(r);
      doors.push([edge,entry,0,1.64]);
      const len=(d-1.64)/2;
      for(const sign of [-1,1])wall(edge,y,entry+sign*(.82+len/2),.12,pitch,len,plaster);
      wall(edge,y+2.35,entry,.12,pitch-2.35,1.64,trim);
      if(z>0)wall(cx,y,z,w,pitch,.12,plaster);
      const accent=[0x396b69,0x964d40,0x43577a,0x887147][(seed+i+(side>0?1:0))%4];
      part(cx,top-.06,entry,Math.min(3,w*.52),.06,.3,0xfff4c4);
      const far=side*(half-.78);
      const bed=r.name==='Bedroom',sofa=r.name==='Living room'||r.name==='Lobby';
      const desk=r.name==='Meeting room'||r.name==='Classroom';
      const fx=desk?side*(aisle+w*.64):far,fw=bed?1.16:desk?1.2:.76;
      const fd=desk?Math.min(d-2,3.2):2,fh=(bed||sofa) ? .46 : .76;
      solid(fx,y,entry,fw,fh,fd);
      furniture.push([fx,entry,fw,fd]);
      if(bed||sofa){
        part(fx,y+.2,entry,fw,.4,fd,oak);
        part(fx,y+.445,entry,fw,.09,fd,accent);
        if(bed)part(fx,y+.55,entry-.73,.83,.12,.4,0xe9e4da);
        else part(fx+side*.32,y+.67,entry,.13,.53,fd,accent);
      }else{
        part(fx,y+.72,entry,fw,.08,fd,oak);
        for(const sign of [-1,1])part(fx,y+.34,entry+sign*(fd/2-.14),fw-.14,.68,.08,metal);
        part(fx,y+.78,entry,.45,.04,.54,accent);
        if(r.name==='Office'){
          part(fx+side*.12,y+1.06,entry,.08,.51,.8,metal);
          part(fx+side*.07,y+1.07,entry,.03,.43,.71,0x6295a0);
        }
      }
      const art=Math.min(2,w*.5);
      if(z>0||!holes.some(p=>p.r>cx-art/2&&p.l<cx+art/2&&p.lo<y+2.09&&p.hi>y+1.13))
        part(cx,y+1.61,z+.19,art,.95,.05,accent);
    }
    // A single wood bench in broad bays, with a clear path on the opposite side.
    if(!bays&&half>=3.2&&landing>=4){
      const x=.55-half,z=landing/2;
      wall(x,y,z,.65,.46,1.95,oak);
      part(x-.27,y+.73,z,.095,.54,1.95,trim);
      part(x+.03,y+.51,z,.56,.1,1.86,metal);
      furniture.push([x,z,.65,1.95]);
    }
  }
  // The library bank has a default 3.65 m top stop. Cap only its fixed
  // shaft walls and lintel at this building's ceiling. Cabin height is 2.715.
  const cap=pitch*levels;
  const shaftWall=(x,y,z,w,h,d,c)=>wall(x,y,z,w,Math.min(h,cap-y),d,c);
  function shaftPart(x,y,z,w,h,d,c){
    const low=y-h/2,high=Math.min(y+h/2,cap);
    if(high>low)part(x,(low+high)/2,z,w,high-low,d,c);
  }
  const lifts=multi?installLifts({T,root:group,wall:shaftWall,box:shaftPart,zone(){},base,plans,
    liftBanks:[{id:'A',name,levels:plans.map(f=>f.id),xs:[0],z:landing,dir:-1,speed:Math.min(9,Math.max(2.25,levels*.14))}]}):null;
  lifts?.bind((x,z)=>solid(x,-.2,z,1.56,levels*pitch+.2,.14));
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({
    roughness:.86,emissive:0x241d16}),parts.length);
  const pose=new T.Object3D(),color=new T.Color();
  parts.forEach(({x,y,z,w,h,d,color:t},i)=>{
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,color.set(t));
  });
  roomFinish(mesh.material);
  group.add(mesh);
  for(const node of group.children)Object.assign(node.userData,flags);
  const at=(v,d,y)=>lifts?.ridingFrom(v,d)??plans[Math.max(0,Math.min(levels-1,Math.floor((y-base+.3)/pitch)))];
  let stockHost=null;
  if(!bays&&half>=3.2&&landing>=4){
    const [x,z]=site(-landing/2,half-1.12);
    stockHost={id,level:plans[0].id,points:[{x:origin.x+x,y:base,z:origin.z+z,yaw:angle-Math.PI/2}]};
  }
  return {group,store,floor,stockHost,sweepEntry:true,totalHeight:levels*pitch,
    solids:createSolids([store]),
    track(u,v,y,within){lifts?.tick(v,-u,y-base,within)},
    floorAt(u,v,y){return floor+(lifts?.surface(v,-u,null,y-base)??at(v,-u,y).y)},
    mapAt(u,v,y){
      const f=at(v,-u,y);
      return {...flags,stock:true,building:id,name,plans,id:f.id,x:v,z:-u,y:y-base,
        outline:true,room:multi&&-u>=landing?'Lift':f.rooms.find(r=>r.kind==='room'&&v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d)?.name||'Hall',liftStops:lifts?.stops};
    },
    dispose(){
      lifts?.dispose();group.removeFromParent();
      for(const node of group.children){
        node.dispose?.();node.geometry?.dispose();node.material?.dispose();
      }
      store.clear();
    }};
}

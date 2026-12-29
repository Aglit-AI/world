import * as T from 'three';
import {box,createStore,createSolids} from '../climb/solids.js';
import {entryInside} from './entryFit.js';

// A fitted bay, never a claim about the actual internal plan.
export function stockEntry(host,door,coords,ground){
  const {x,z,normal,stockSill:floor,stock:{levels,eave}}=door;
  if(!Number.isInteger(levels)||levels<1||levels>10||!Number.isFinite(eave+floor+normal)||
     !host.rim?.length||host.rim.reduce((n,r)=>n+r.length,0)>512)return;
  const pitch=Math.min(4.5,(eave-floor-.12)/levels);
  if(pitch<2.95)return;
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
  function fits(h,d){
    if(!inside(-d*.5,0))return false;
    for(const ring of rims)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[j],[c,e]=ring[i];
      if(Math.max(a,c)<=-h||Math.min(a,c)>=h||Math.max(b,e)<=1e-5||Math.min(b,e)>=d)continue;
      if(Math.abs(a*(e-b)+(d/2-b)*(c-a))<=h*Math.abs(e-b)+d/2*Math.abs(c-a))return false;
    }
    return true;
  }
  let depth=0,half=0;
  for(const h of [5.5,4,3.2,2.5,2,1.7])for(const d of [11,8,6.4,5,3.8]){
    if(h*d<=depth*half||levels>1&&(h<2||d<6.4))continue;
    if(fits(h+.12,d+.15)){depth=d;half=h;break}
  }
  if(!depth)return;
  const id='stock-'+coords.map(v=>v.toFixed(6)).join(',');
  const name=host.name||'Interior';
  return {stock:true,ordinaryShell:true,inferred:true,site,name,floor,depth,half,
    yaw:normal-Math.PI/2,outward:normal,offset:.8,radius:1,ceiling:pitch,
    glazedEntry:!!door.glazedEntry,exit:'Outside',
    async create(origin,floor,site,yaw){
      const {installLifts}=levels>1?await import('./libraryLifts.js'):{};
      return assemble({origin,floor,site,yaw,id,name,depth,half,pitch,levels,installLifts});
    }};
}

function assemble({origin,floor,site,yaw,id,name,depth,half,pitch,levels,installLifts}){
  const group=new T.Group(),store=createStore(),parts=[],plans=[];
  const [a,b]=site(0),base=origin.y+floor,angle=yaw-Math.PI/2;
  group.position.set(origin.x+a,base,origin.z+b);
  group.rotation.y=angle;
  group.name='Estimated interior';
  const flags={estimated:true,detailTier:4,trainingEligible:false};
  Object.assign(group.userData,flags);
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
  const plaster=0xe3daca,oak=0x986746,trim=0x523e38,metal=0x425457;
  for(let i=0;i<levels;i++){
    const y=i*pitch,top=y+pitch-.15;
    const rooms=[{x:-half,z:0,w:W,d:landing,kind:'hall',name:'Hall'}];
    const doors=i?[]:[[0,0,2.4,0]],furniture=[];
    if(multi){
      rooms.push({x:-1.5,z:landing,w:3,d:2.55,kind:'lift',name:'Lift'});
      doors.push([0,landing,1.56,0]);
    }
    const features=i?[]:[{kind:'exit',name:'Outside',x:0,z:0,to:[],outdoors:true}];
    if(multi)features.push({kind:'lift',name:'Lift',x:0,z:landing,estimated:true,
      to:Array.from({length:levels},(_,j)=>'F'+(j+1)).filter(f=>f!=='F'+(i+1))});
    plans.push({...flags,stock:true,building:id,revision:1,id:'F'+(i+1),y,rooms,doors,furniture,features});
    // Slabs stop at the shaft. Close unused side pockets with a solid return.
    part(0,y-.055,landing/2,W,.11,landing,i%2?0xb7afa0:0xc2b6a1);
    part(0,top-.02,landing/2,W,.04,landing,0xf4efe3);
    solid(0,top-.04,landing/2,W,.19,landing);
    if(multi)for(const s of [-1,1])
      wall(s*(half+1.5)/2,y,landing+.065,half-1.5,pitch,.13,plaster);
    else wall(0,y,depth-.07,W,pitch,.14,plaster);
    if(i)wall(0,y,.07,W,pitch,.14,plaster);
    else part(0,y+(2.76+pitch)/2,.07,2.4,pitch-2.76,.14,plaster);
    for(const s of [-1,1]){
      wall(s*(half-.07),y,landing/2,.14,pitch,landing,plaster);
      if(!i)wall(s*(half+1.2)/2,y,.07,half-1.2,pitch,.14,plaster);
      part(s*(half-.154),y+.075,landing/2,.03,.15,landing,trim);
      part(s*.58,top-.065,landing/2,.16,.045,Math.min(3,landing*.6),0xfff5c8);
    }
    // A single wood bench in broad bays, with a clear path on the opposite side.
    if(half>=3.2&&landing>=4){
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
    liftBanks:[{id:'A',name,levels:plans.map(f=>f.id),xs:[0],z:landing,dir:-1}]}):null;
  lifts?.bind((x,z)=>solid(x,-.2,z,1.56,levels*pitch+.2,.14));
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({
    roughness:.86,emissive:0x241d16}),parts.length);
  const pose=new T.Object3D(),color=new T.Color();
  parts.forEach(({x,y,z,w,h,d,color:t},i)=>{
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,color.set(t));
  });
  group.add(mesh);
  for(const node of group.children)Object.assign(node.userData,flags);
  const at=(v,d,y)=>lifts?.ridingFrom(v,d)??plans[Math.max(0,Math.min(levels-1,Math.floor((y-base+.3)/pitch)))];
  let stockHost=null;
  if(half>=3.2&&landing>=4){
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
        outline:true,room:multi&&-u>=landing?'Lift':'Hall',liftStops:lifts?.stops};
    },
    dispose(){
      lifts?.dispose();group.removeFromParent();
      for(const node of group.children){
        node.dispose?.();node.geometry?.dispose();node.material?.dispose();
      }
      store.clear();
    }};
}

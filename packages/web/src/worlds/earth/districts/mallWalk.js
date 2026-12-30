import {openThreshold} from './openThreshold.js';
import {mallCorridor} from './mallCorridor.js';
import * as T from 'three';
import {G,on,emit} from '../../../core.js';
import {box,createStore} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {tagsDone} from '../../dwamptopia/settlements/kevins/tags.js';

const clamp=T.MathUtils.clamp;
const MAX_LABELS=64;
function contains(q,x,z){
  const dx=x-q.x,dz=z-q.z;
  return Math.abs(dx*q.c+dz*q.s)<=q.h&&Math.abs(dz*q.c-dx*q.s)<=q.r;
}

// Each surveyed segment sweeps out a rectangle. Subtract the other passages
// from its four edges so even oblique T-junctions stay open to hero and camera.
function perimeter(paths){
  const walls=[];
  function edge(p,x,z,c,s,len){
    const cuts=[];
    for(const q of paths){
      if(q===p||Math.abs(q.x-p.x)>q.rx+p.rx||Math.abs(q.z-p.z)>q.rz+p.rz)continue;
      // Probe just outside, breaking ties between overlapping parallel edges.
      const offset=q.id<p.id?-.002:.002;
      const dx=x+s*offset-q.x,dz=z-c*offset-q.z;
      let lo=0,hi=len;
      function clip(a,b,r){
        if(Math.abs(b)<1e-8)return Math.abs(a)<=r;
        const mid=-a/b,span=r/Math.abs(b);
        lo=Math.max(lo,mid-span);hi=Math.min(hi,mid+span);
        return hi>lo;
      }
      if(clip(dx*q.c+dz*q.s,c*q.c+s*q.s,q.h)&&
         clip(dz*q.c-dx*q.s,s*q.c-c*q.s,q.r))cuts.push([lo,hi]);
    }
    let start=0;
    function span(end){
      if(end-start<.015)return;
      const mid=(start+end)/2;
      walls.push({x:x+c*mid,z:z+s*mid,c,s,len:end-start});
    }
    for(const [a,b] of cuts.sort((a,b)=>a[0]-b[0])){
      span(a);start=Math.max(start,b);
    }
    span(len);
  }
  for(const p of paths){
    const {x,z,c,s,h,r}=p;
    for(const side of [-1,1]){
      edge(p,x+side*(-c*h+s*r),z+side*(-s*h-c*r),side*c,side*s,2*h);
      edge(p,x+side*(c*h+s*r),z+side*(s*h-c*r),-side*s,side*c,2*r);
    }
  }
  return walls;
}

// One small atlas and one batch for all surveyed names. Place labels on
// nearby wall faces, never across a passage or on top of another label.
function signage(group,walls,labels,id){
  const signs=[];
  for(const label of labels){
    if(!label.name||signs.length>=MAX_LABELS)continue;
    let best,dist=label.limit ? .01 : 18*18;
    for(const w of walls){
      if(w.len<2)continue;
      const width=Math.min(4,w.len-.1),limit=(w.len-width)/2;
      const t=clamp((label.x-w.x)*w.c+(label.z-w.z)*w.s,-limit,limit);
      const x=w.x+t*w.c,z=w.z+t*w.s,d=(x-label.x)**2+(z-label.z)**2;
      if(d>=dist||signs.some(a=>a.w===w&&Math.abs(t-a.t)<(width+a.width)/2+.1))continue;
      best={w,x,z,t,width,label};dist=d;
    }
    if(best)signs.push(best);
  }
  if(!signs.length)return;
  const canvas=document.createElement('canvas'),cols=Math.ceil(signs.length/16);
  canvas.width=256*cols;canvas.height=64*Math.ceil(signs.length/cols);
  const ctx=canvas.getContext('2d'),vertices=[],uv=[],index=[];
  ctx.font='bold 25px sans-serif';ctx.textAlign='center';
  signs.forEach(({w,x,z,width,label},i)=>{
    const u=i%cols*256,v=Math.floor(i/cols)*64;
    ctx.fillStyle='#142f49';ctx.fillRect(u,v,256,64);
    ctx.fillStyle='#fff5cf';ctx.fillText(label.name,u+128,v+41,238);
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      const t=(a-.5)*width;
      vertices.push(x+t*w.c-.04*w.s,2.65+b*.73,z+t*w.s+.04*w.c);
      uv.push((u+2+a*252)/canvas.width,1-(v+62-b*60)/canvas.height);
    }
    const j=i*4;index.push(j,j+1,j+2,j,j+2,j+3);
  });
  const geo=new T.BufferGeometry(),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  const batch=new T.Mesh(geo,new T.MeshBasicMaterial({map}));
  Object.assign(batch.userData,{componentId:id+'/directory-labels',glass:false,lightSource:null});
  group.add(batch);
  return signs;
}

// A continuous grid in aisle metres across every bend. Mask only the
// floor slab so trim, walls and overhead panels retain their own finish.
function aisleTiles(mesh,mall,axis){
  const material=mesh.material;
  const {position,normal}=mesh.geometry.attributes;
  const paving=new Float32Array(position.count*3);
  for(let i=0;i<position.count;i++){
    if(Math.abs(position.getY(i))>.0001||normal.getY(i)<.99)continue;
    const x=position.getX(i),z=position.getZ(i);
    paving[3*i]=axis.c*x+axis.s*z;
    paving[3*i+1]=axis.c*z-axis.s*x;
    paving[3*i+2]=1;
  }
  mesh.geometry.setAttribute('paving',new T.BufferAttribute(paving,3));
  mesh.userData.floor={componentId:mall.id+'/tile',glass:false,lightSource:false,
    estimated:true,sourceRevision:'seoul-tile-1'};
  material.customProgramCacheKey=()=> 'seoul-tile-1';
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 paving; varying vec3 tileData;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntileData=paving;');
    shader.fragmentShader='varying vec3 tileData;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec2 tilePos=tileData.xy/0.6;
        vec2 footprint=max(fwidth(tilePos),vec2(.0001));
        vec2 edge=abs(fract(tilePos+.5)-.5)/footprint;
        float fade=1.0-smoothstep(.1,.5,max(footprint.x,footprint.y));
        float joint=1.0-smoothstep(0.0,.8,min(edge.x,edge.y));
        float shade=sin(dot(floor(tilePos),vec2(7.43,13.21)));
        diffuseColor.rgb*=1.0+tileData.z*fade*(.024*shade-.18*joint);`);
  };
}

function build(mall,frame,origin,ground){
  const {level,ox,oz,project,paths,spawn}=mallCorridor(mall,frame);
  const access=mall.access,roof=access?access.rise-.85:6;
  const floor=ground(ox,oz)-(access?.rise??5),group=new T.Group(),store=createStore();
  group.position.set(origin.x+ox,origin.y+floor,origin.z+oz);
  group.name=mall.name;
  // Square overlap is useful at turns, but would carry the floor two
  // metres past a terminal stair or into the next building. Clip the
  // wall, camera collision and walk recovery to the same endpoint.
  const limits=[];
  for(const q of paths){
    if(!q.start&&!q.end)continue;
    const shift=(q.start-q.end)/2;
    q.x+=shift*q.c;q.z+=shift*q.s;q.h-=(q.start+q.end)/2;
    q.rx=Math.abs(q.c)*q.h+Math.abs(q.s)*q.r;
    q.rz=Math.abs(q.s)*q.h+Math.abs(q.c)*q.r;
    for(const dir of [-1,1]){
      if(!(dir<0?q.start:q.end))continue;
      limits.push({x:q.x+dir*q.h*q.c,z:q.z+dir*q.h*q.s,name:mall.storefront?mall.name:'Draft ends here',limit:true});
    }
  }
  const walls=perimeter(paths),kit=miniature();
  // Keep the soffits below the street. Preserve the full shop opening,
  // signs and merchandise. Only the upper wall courses change height.
  const trim=y=>y<=3.5?y:3.5+(y-3.5)*(roof-3.5)/2.5;
  const slab=access?((color,x,y,z,w,h,d,rx,ry)=>{
    const bottom=trim(y-h/2),top=trim(y+h/2);
    kit.box(color,x,(bottom+top)/2,z,w,top-bottom,d,rx,ry);
  }):kit.box;
  const bounds=new T.Box2();
  const stair=access&&paths.find(q=>q.start&&Math.hypot(q.x-q.c*q.h,q.z-q.s*q.h)<.05);
  const along=(x,z)=>x*stair.c+z*stair.s;
  const across=(x,z)=>z*stair.c-x*stair.s;
  if(access){
    // The hood already carries the flat deck to the first riser. Avoid
    // a coplanar second finish where daylight meets the interior material.
    const flightKit={...kit,box(color,x,y,z,w,h,...rest){
      if(h===access.rise&&Math.abs(along(x,z)-w/2)<.001&&y===h/2)return;
      kit.box(color,x,y,z,w,h,...rest);
    }};
    access.build({kit:flightKit,c:stair.c,s:stair.s});
    limits.splice(0,limits.length,...limits.filter(p=>Math.hypot(p.x,p.z)>1));
  }
  for(const {x,z,c,s,h,r,rx,rz} of paths){
    bounds.expandByPoint(new T.Vector2(x-rx,z-rz));
    bounds.expandByPoint(new T.Vector2(x+rx,z+rz));
    const yaw=Math.atan2(-s,c);
    const station=access&&x===stair.x&&z===stair.z;
    for(let i=r-h+1;i<h-r;i+=5){
      if(!station)kit.box('#fff9d9',x+c*i,roof-.06,z+s*i,.45,.1,Math.min(3,r),0,yaw);
      if(!station)slab('#aa8560',x+c*i,.004,z+s*i,.07,.008,.75,0,yaw);
    }
  }
  if(mall.storefront)bounds.expandByScalar(4);
  const size=bounds.getSize(new T.Vector2()),mid=bounds.getCenter(new T.Vector2());
  if(!access){
    slab('#d7cec1',mid.x,-.1,mid.y,size.x+2,.2,size.y+2);
    slab('#e3dad0',mid.x,roof+.1,mid.y,size.x+2,.2,size.y+2);
  }else{
    // Do not build a rectangular roof over the city. Only the clipped
    // corridor runs and open bays get a deck. The shaft is open to sky.
    const {c,s,r}=stair,yaw=Math.atan2(-s,c);
    for(const side of [-1,1]){
      kit.box('#496572',9*c-side*s*(r+.11),access.rise-.1,9*s+side*c*(r+.11),
        12,1.9,.22,0,yaw);
    }
    kit.box('#496572',15*c,access.rise-.1,15*s,.2,1.9,2*r+.44,0,yaw);
    kit.box('#e3dad0',16.9*c,roof+.09,16.9*s,4,.18,2*r,0,yaw);
  }
  const solid=(x,z,w,d,yaw)=>store.add(box(group.position.x+x,group.position.z+z,w/2,d/2,yaw,-Infinity,Infinity,'smooth'));
  for(const wall of walls){
    const {x,z,c,s,len}=wall;
    const approach=access&&along(x,z)<18&&along(x,z)>-1&&Math.abs(across(x,z))<2.1;
    if(approach&&Math.hypot(x,z)<.2)continue;

    if(!approach&&mall.storefront?.({wall,slab,solid,paths}))continue;
    const yaw=Math.atan2(-s,c),cx=x+.12*s,cz=z-.12*c;
    store.add(box(group.position.x+cx,group.position.z+cz,len/2+.02,.12,yaw,-Infinity,Infinity,'smooth'));
    slab('#305665',cx,3,cz,len+.02,6,.24,0,yaw);
    slab('#cf9560',x,2.52,z,len,.17,.06,0,yaw);
    slab('#f4e4c7',x,4.83,z,len,2.25,.06,0,yaw);
    // Brass threshold and dark stone border follow only exposed wall runs.
    slab('#655552',x-.15*s,.009,z+.15*c,len,.018,.3,0,yaw);
    slab('#dca961',x-.34*s,.009,z+.34*c,len,.018,.065,0,yaw);
    // The mapped corridor stops at these solid boundaries. Use jointed
    // opaque panels until a shop opening and the space behind it are known.
    const n=Math.ceil(len/3);
    for(let i=0;i<n;i++){
      const t=len*((i+.5)/n-.5);
      if(len/n>.3)slab(i%3?'#c7bba9':'#bbae9c',x+c*t,1.32,z+s*t,len/n-.15,2.13,.04,0,yaw);
    }
  }
  if(access){
    for(const q of paths){
      const yaw=Math.atan2(-q.s,q.c);
      kit.box('#d7cec1',q.x,-.1,q.z,2*q.h,.2,2*q.r,0,yaw);
      if(q!==stair)kit.box('#e3dad0',q.x,roof+.09,q.z,2*q.h,.18,2*q.r,0,yaw);
    }
  }
  // Bound vertical contact without populating every grid cell.
  const ceiling=box(group.position.x+mid.x,group.position.z+mid.y,size.x/2+1,size.y/2+1,0,group.position.y+roof-.1,Infinity,'smooth');
  const near=store.near;
  const shaft=access?{...ceiling,lo:group.position.y+access.rise+2.9}:null;
  store.near=(x,z,r,visit)=>{
    near(x,z,r,visit);
    const u=x-group.position.x,v=z-group.position.z;
    visit(shaft&&contains(stair,u,v)&&along(u,v)<14.9?shaft:ceiling);
  };
  const mesh=kit.mesh(group);
  // Indoor colour stays readable at night without lights or shadow passes.
  mesh.material.dispose();mesh.material=new T.MeshBasicMaterial({vertexColors:true});
  Object.assign(mesh.userData,{componentId:mall.id+'/b1-corridor',glass:false,
    lightSource:null,sourceRevision:access?'open-stair-1':mall.storefront?'b1-shop-blocks-1':'b1-extent-1'});
  if(mall.tiledAisle)aisleTiles(mesh,mall,spawn.segment);
  const labels=[...limits,access?{x:stair.c*16,z:stair.s*16,name:access.name}:{...spawn,name:mall.name}];
  // A surface marker can be directly above a solid B1 wall. Only
  // display it in the directory until its vertical connection is mapped.
  for(const item of mall.shops||[]){
    if(labels.length>=MAX_LABELS)break;
    // Directory pins alone do not establish a current storefront.
    if((!item.guideNumber&&!item.block)||item.approachOnly||item.level!==level||!item.name)continue;
    labels.push({...project(item.lat,item.lon),name:item.name});
  }
  const signs=signage(group,walls,labels,mall.id)||[];
  const directory=signs.filter(({label})=>!label.limit&&label.name!==mall.name&&label.name!==access?.name)
    .map(({x,z,label})=>({x,z,name:label.name,kind:'shop',to:[],planOnly:!mall.storefront}));
  const result={group,store,paths,spawn,segment:spawn.segment,floor,ox,oz,mapLevel:level,directory};
  if(access){
    // A reversing camera can be outside while the avatar is still on
    // the steps. Limit the lens under its own roof, not the avatar's.
    result.cameraTop=(u,v)=>{
      const t=along(u,v);
      if(Math.abs(across(u,v))<=stair.r){
        if(t<0)return Infinity;
        if(t<4.15)return access.rise+2.68;
        if(t<14.9)return access.rise+2.9;
      }
      return roof-.3;
    };
    result.heightAt=(x,z)=>floor+(contains(stair,x,z)?access.height(along(x,z)):0);
    result.floorAt=(u,v)=>result.heightAt(v,-u);
    result.mapLevel='B1';
    result.stair=stair;
    result.directory.unshift({id:access.id+'-stairs',x:stair.c*14.2,z:stair.s*14.2,name:'',kind:'stairs',to:['F1']});
  }
  return result;
}

export function mallWalk(root,origin,district,ground,remember,arriveOutside){
  // The nearest road sample is a centreline. Keep a street exit clear of
  // moving lanes, including a second road through the same intersection.
  function streetPoint(x,z){
    const {roads,blocked}=district,lanes=[];
    for(const part of roads.mapParts(x,z,34))for(const seg of part.roads){
      if(seg.deck||seg[4]<7||seg.road?.drivable===false)continue;
      if(Math.abs(seg[0]-x)<34&&Math.abs(seg[1]-z)<34)lanes.push(seg);
    }
    const out={};
    function clear(u,v){
      for(const [a,b,dx,dz,w] of lanes){
        const t=clamp(((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz||1),-.5,.5);
        if((u-a-t*dx)**2+(v-b-t*dz)**2<(w/2+.8)**2)return false;
      }
      const y=ground(u,v)+origin.y;
      return Number.isFinite(y)&&y>=0&&roads.surface(u,v)!=='water'&&!blocked(u,v)&&
        !G.sys.climb.solids.resolve(u+origin.x,v+origin.z,.5,y+.45,out).hit;
    }
    if(clear(x,z))return [x,z];
    for(let r=2;r<=22;r+=2)for(let i=0;i<16;i++){
      const u=x+Math.cos(i*Math.PI/8)*r,v=z+Math.sin(i*Math.PI/8)*r;
      if(clear(u,v))return [u,v];
    }
    return null;
  }
  let room=null,active=false;
  const exit={id:'mall-exit',kind:'door',radius:1,auto:false,enabled:false,
    prompt:'Exit to street',label:'Exit to street',use(){
      if(!room||portal||room.stair)return false;
      const {outside}=room;
      leave();
      arriveOutside(outside);
      remember();
      return true;
    }};
  // Mount the street hood once for this map visit. Crossing its landing
  // changes indoor controls only. The street and stair remain mounted.
  let portal=null;
  function streetEntrance(mall){
    const {frame}=district,access=mall.access;
    const [a,b]=access.route(frame);
    const [x,z]=frame.position(...a),[u,v]=frame.position(...b);
    const yaw=Math.atan2(z-v,u-x),c=Math.cos(yaw),s=-Math.sin(yaw);
    const kit=miniature(),store=createStore();
    access.hood(kit);
    const hood=kit.mesh(root);
    hood.position.set(x,ground(x,z),z);
    hood.rotation.y=yaw;
    Object.assign(hood.userData,{componentId:access.id,glass:false,lightSource:null});
    // In hood space the street lies on the negative X side.
    signage(hood,[{x:-.1,z:0,c:0,s:1,len:3.7}],
      [{x:0,z:0,name:mall.name+' · '+access.name}],access.id);
    for(const side of [-1,1]){
      store.add(box(origin.x+x+2*c-side*s*1.86,origin.z+z+2*s+side*c*1.86,2,.06,yaw));
    }
    // Retaining walls keep the street-side approach out of the shaft.
    for(const side of [-1,1]){
      const v=side*(access.width/2+.11);
      store.add(box(origin.x+x+9*c-v*s,origin.z+z+9*s+v*c,6,.11,yaw));
    }
    store.add(box(origin.x+x+15*c,origin.z+z+15*s,.1,access.width/2+.22,yaw));
    const sources=G.sys.climb.solids.sources;
    sources.push(store);
    const landing=access.landingPlan(),streetPlans=[landing,access.lowerPlan()];
    const deck=store.add(box(origin.x+x+1.1*c,origin.z+z+1.1*s,1.9,access.width/2,yaw,
      origin.y+hood.position.y-.1,origin.y+hood.position.y,'floor',{fixedDeck:true,noGrip:true}));
    const a0=access.approach;
    const t0=(a0.start+a0.end)/2,v0=(a0.left+a0.right)/2;
    const apron=store.add(box(origin.x+x+t0*c-v0*s,origin.z+z+t0*s+v0*c,
      (a0.end-a0.start)/2,(a0.right-a0.left)/2,yaw,deck.top-.084,deck.top+.026,
      'floor',{fixedDeck:true,noGrip:true}));
    // Keep the street marker present before and after the collision handoff.
    // The upper half of the stair belongs to F1, the lower half to B1.
    function entryMap(p){
      const dx=p.x-origin.x-x,dz=p.z-origin.z-z;
      const lateral=dz*c-dx*s,along=dx*c+dz*s;
      const onApron=along>=a0.start&&along<=a0.end&&lateral>=a0.left&&lateral<=a0.right;
      const upper=onApron||(along>=a0.end&&along<=(room?8.6:3)&&Math.abs(lateral)<=access.width/2);
      const y=upper?origin.y+hood.position.y:room?.group.position.y;
      if(!room&&(!upper||Math.abs(p.y-y)>2.3))return;
      const plans=room?(room.maps??=[landing,access.lowerPlan(room,c,s)]):streetPlans;
      return {id:upper?'F1':'B1',name:mall.name,outline:true,room:mall.name,plans,
        planAngle:Math.atan2(c,-s),x:lateral,z:-along,y};
    }
    portal={mall,hood,deck,apron,entryMap,x,z,c,s,store,sources,off:on('player:teleport',leave)};
    // A sidewalk arrival faces the mouth. At the sill face down the stairs.
    const dx=origin.x+x-G.player.pos.x,dz=origin.z+z-G.player.pos.z;
    G.player.yaw=G.cam.yaw=Math.hypot(dx,dz)>1?Math.atan2(dx,dz):Math.atan2(c,s);
    emit('toast',{text:mall.note,kind:'info'});
    return true;
  }
  // Cut only the stair footprint. Leave the district, street contacts
  // and upper landing in place on both sides of the indoor trigger.
  function approachRoom(){
    const {x,z,c,s,hood,mall}=portal;
    const {rise,width}=mall.access;
    const next=build(mall,district.frame,origin,ground);
    const physics=G.sys.climb.solids,prior=physics.localSource;
    const anchor=next.group.position;
    const gate={id:mall.access.id,site:()=>[x+3*c,z+3*s],
      yaw:Math.atan2(s,-c),half:width/2,depth:12,drop:rise,ceiling:.5,remote:true};
    // Exclude the authored hood from the terrain / street batch cut.
    hood.removeFromParent();
    try{
      next.release=openThreshold(root,origin,gate,hood.position.y,null,district.city);
    }catch(error){
      disposeGroup(next.group);
      throw error;
    }finally{root.add(hood)}
    const select=(wx,wz,y)=>{
      const dx=wx-anchor.x,dz=wz-anchor.z,t=dx*c+dz*s,v=dz*c-dx*s;
      const within=t>=1.5&&t<15.3&&Math.abs(v)<=width/2+.02&&
        (room===next||t<3.8);
      if(within&&(!Number.isFinite(y)||y>=anchor.y-.5&&y<=anchor.y+rise+3))return next.store;
      if(room===next&&(!Number.isFinite(y)||y<anchor.y+rise-.15)&&
          Math.abs(wx-G.player.pos.x)<12&&Math.abs(wz-G.player.pos.z)<12&&
          (contains(next.segment,dx,dz)||next.paths.some(q=>contains(q,dx,dz))))return next.store;
      return prior?.(wx,wz,y);
    };
    next.detach=()=>{if(physics.localSource===select)physics.localSource=prior};
    physics.localSource=select;
    G.three.scene.add(next.group);
    portal.preview=next;
  }
  function disposeGroup(group){
    group.removeFromParent();
    for(const mesh of group.children){
      mesh.material.map?.dispose();mesh.material.dispose();mesh.geometry.dispose();
    }
  }
  function retireApproach(){
    const old=portal.preview;
    if(!old)return;
    old.detach();
    old.release();
    disposeGroup(old.group);
    portal.preview=null;
  }
  function removeEntrance(){
    if(!portal)return;
    retireApproach();
    const {hood,sources,store,off}=portal;
    off();
    const i=sources.indexOf(store);
    if(i>=0)sources.splice(i,1);
    hood.removeFromParent();
    for(const sign of hood.children){
      sign.material.map?.dispose();sign.material.dispose();sign.geometry.dispose();
    }
    hood.geometry.dispose();hood.material.dispose();
    portal=null;
  }

  function leave(){closeRoom();removeEntrance()}
  function closeRoom(){
    if(!room)return;
    room.unsubscribe?.();
    if(!portal)room.release?.();
    exit.enabled=false;
    if(G.focus===exit)G.focus=null;
    const i=G.interactables.indexOf(exit);
    if(i>=0)G.interactables.splice(i,1);
    const {sources,store,exterior,group,outside}=room;
    if(!portal){
      const index=sources.indexOf(store);
      if(index>=0)sources.splice(index,1,...exterior);
      else sources.push(...exterior);
      G.cam.pitch=outside.pitch;G.cam.dist=outside.dist;
    }
    G.env.indoors=outside.indoors;
    if(room.slime&&G.sys.pet?.companion()===room.slime)room.slime.show(room.slimeVisible);
    if(portal){room=null;return}
    root.visible=true;
    group.removeFromParent();
    if(room.dispose)room.dispose();
    else for(const mesh of group.children){
      mesh.material.map?.dispose();mesh.material.dispose();mesh.geometry.dispose();
    }
    room=null;
  }
  function enter(mall,create=build){
    if(!active)return false;
    leave();
    if(mall.access)return streetEntrance(mall);
    return openRoom(mall,create);
  }
  function openRoom(mall,create){
    const {pos,yaw}=G.player;
    const outside={x:pos.x,z:pos.z,yaw,pitch:G.cam.pitch,dist:G.cam.dist,indoors:G.env.indoors};
    const sources=G.sys.climb.solids.sources;
    remember();
    room=portal?portal.preview:create(mall,district.frame,origin,ground);
    room.outside=outside;
    if(portal)room.entryMap=portal.entryMap;
    room.slime=G.sys.pet?.companion();
    room.slimeVisible=room.slime?.fig.root.visible;
    G.env.indoors=true;
    room.warmUntil=performance.now()+5000;
    const {group,spawn}=room;
    if(portal){
      room.segment=room.stair;
      return true;
    }
    // Legacy map-only destinations have no street threshold.
    room.sources=sources;
    room.exterior=sources.splice(0,sources.length,room.store);
    root.visible=false;
    G.three.scene.add(group);
    G.cam.pitch=room.pitch??.23;G.cam.dist=room.dist??3.6;
    G.sys.player.teleport(group.position.x+spawn.x,group.position.z+spawn.z,spawn.yaw);
    room.unsubscribe=on('player:teleport',leave);
    exit.label=mall.gallery?mall.name:exit.prompt;
    exit.enabled=true;
    G.interactables.unshift(exit);
    update(room.ox+spawn.x,room.oz+spawn.z);
    emit('toast',{text:mall.note||mall.name,kind:'info'});
    return true;
  }
  function recover(room,p,x,z){
    let best=Infinity,safeX=x,safeZ=z;
    const paths=room.paths;
    for(let i=0;i<paths.length;i++){
      const q=paths[i];
      if(contains(q,x,z)){room.segment=q;return}
      const dx=x-q.x,dz=z-q.z;
      const u=dx*q.c+dz*q.s,v=dz*q.c-dx*q.s;
      const a=clamp(u,.35-q.h,q.h-.35)-u,b=clamp(v,.35-q.r,q.r-.35)-v;
      const d=a*a+b*b;
      if(d<best){
        best=d;room.segment=q;
        safeX=x+a*q.c-b*q.s;safeZ=z+a*q.s+b*q.c;
      }
    }
    p.x=room.group.position.x+safeX;p.z=room.group.position.z+safeZ;
  }
  function floorAt(x,z){
    if(!room?.heightAt)return room?.floor;
    const dx=x-room.group.position.x,dz=z-room.group.position.z;
    const q=room.stair;
    // A long step out can query the lip before indoor controls disengage.
    if(q){
      const along=dx*q.c+dz*q.s;
      const lateral=dz*q.c-dx*q.s;
      if(along<0&&Math.abs(lateral)<=q.r&&along>=-.8)return room.floor+portal.mall.access.rise;
      if(along<0&&along>=-12&&Math.abs(lateral)<7){
        const a=portal.mall.access.approach;
        if(along>=a.start&&along<=a.end&&lateral>=a.left&&lateral<=a.right)
          return portal.apron.top-origin.y;
        return ground(x-origin.x,z-origin.z);
      }
    }
    return room.heightAt(dx,dz);
  }
  function update(x,z){
    if(portal){
      const {hood,x:a,z:b,c,s,mall}=portal;
      const t=(x-a)*c+(z-b)*s,v=(z-b)*c-(x-a)*s;
      if(!room){
        if(Math.abs(t)>26||Math.abs(v)>18){
          retireApproach();
          return false;
        }
        hood.position.y=ground(a,b);
        portal.deck.top=origin.y+hood.position.y;
        portal.deck.lo=portal.deck.top-.1;
        portal.apron.top=portal.deck.top+.026;
        portal.apron.lo=portal.apron.top-.11;
        if(portal.preview&&Math.abs(portal.preview.floor+mall.access.rise-hood.position.y)>.05)
          retireApproach();
        if(!portal.preview&&Math.abs(t)<21&&Math.abs(v)<13)approachRoom();
        if(t<1.6||t>3.8||Math.abs(v)>mall.access.width/2||
           Math.abs(G.player.pos.y-origin.y-hood.position.y)>.6)return false;
        openRoom(mall,build);
      }else if(t<1&&t>=-.8&&Math.abs(v)<=mall.access.width/2){
        closeRoom();
        return false;
      }
    }
    if(!room)return false;
    if(!portal)root.visible=false;
    G.env.indoors=true;
    // Start the entrance elevation tiles even on a cached, synchronous
    // mall-to-mall trip. Keep the fixed interior floor and skip street art.
    if(performance.now()<room.warmUntil)district.outer.follow(room.ox,room.oz);
    // The independent slime follower renews visibility before World renders.
    if(room.slime?.fig.root.visible){
      room.slime.show(false);
      // Kevin's tag pass ran before World, while the follower was visible.
      // Finish an empty pass to clear any stale slime labels before render.
      tagsDone();
    }
    const p=G.player.pos;
    // Keep the orbit below the ceiling as the player zooms or looks down.
    const inside=portal?clamp((room.floor+portal.mall.access.rise-p.y)/2,0,1):1;
    G.cam.dist=Math.min(G.cam.dist,4.2+8*(1-inside));
    G.cam.pitch=Math.min(G.cam.pitch,.54+1.1*(1-inside));
    // The camera has already followed the player this frame. Keep its near
    // plane inside even on a jump or a sudden upward orbit.
    const camera=G.three.camera,anchor=room.group.position;
    const top=anchor.y+(room.cameraTop?.(camera.position.x-anchor.x,camera.position.z-anchor.z)??room.top??5.55);
    if(camera.position.y>top){
      G.cam.y=camera.position.y=top;
    }
    x-=room.ox;z-=room.oz;
    // Ordinary walking stays in one rectangle. Only a crossing or a dash
    // needs to locate a new segment or recover from a skipped wall.
    if(!contains(room.segment,x,z))recover(room,p,x,z);
    if(portal)return true;
    exit.x=p.x;exit.y=p.y;exit.z=p.z;
    room.interact?.(x,z,exit);
    return true;
  }
  return {streetPoint,activate(){active=true},deactivate(){leave();active=false},leave,enter,update,artView:aspect=>room?.artView?.(aspect),get corridor(){return room?.directory?room:portal??undefined},floorAt,get floor(){
    if(!room?.heightAt)return room?.floor;
    const p=G.player.pos;
    return floorAt(p.x,p.z);
  }};
}

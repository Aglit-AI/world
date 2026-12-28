import {mallCorridor} from './mallCorridor.js';
import * as T from 'three';
import {G,on,emit} from '../core.js';
import {box,createStore} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {tagsDone} from '../kevins/tags.js';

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
  const floor=ground(ox,oz)-5,group=new T.Group(),store=createStore();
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
      limits.push({x:q.x+dir*q.h*q.c,z:q.z+dir*q.h*q.s,name:'Draft ends here',limit:true});
    }
  }
  const walls=perimeter(paths),kit=miniature(),slab=kit.box;
  const bounds=new T.Box2();
  for(const {x,z,c,s,h,r,rx,rz} of paths){
    bounds.expandByPoint(new T.Vector2(x-rx,z-rz));
    bounds.expandByPoint(new T.Vector2(x+rx,z+rz));
    const yaw=Math.atan2(-s,c);
    for(let i=r-h+1;i<h-r;i+=5){
      slab('#fff9d9',x+c*i,5.94,z+s*i,.45,.1,Math.min(3,r),0,yaw);
      slab('#aa8560',x+c*i,.004,z+s*i,.07,.008,.75,0,yaw);
    }
  }
  const size=bounds.getSize(new T.Vector2()),mid=bounds.getCenter(new T.Vector2());
  slab('#d7cec1',mid.x,-.1,mid.y,size.x+2,.2,size.y+2);
  slab('#e3dad0',mid.x,6.1,mid.y,size.x+2,.2,size.y+2);
  for(const {x,z,c,s,len} of walls){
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
  // Limit jumps without inserting a city-sized ceiling into every grid cell.
  const ceiling=box(group.position.x+mid.x,group.position.z+mid.y,size.x/2+1,size.y/2+1,0,group.position.y+5.9,Infinity,'smooth');
  const near=store.near;
  store.near=(x,z,r,visit)=>{near(x,z,r,visit);visit(ceiling)};
  const mesh=kit.mesh(group);
  // Indoor colour stays readable at night without lights or shadow passes.
  mesh.material.dispose();mesh.material=new T.MeshBasicMaterial({vertexColors:true});
  Object.assign(mesh.userData,{componentId:mall.id+'/b1-corridor',glass:false,
    lightSource:null,sourceRevision:'b1-extent-1'});
  if(mall.tiledAisle)aisleTiles(mesh,mall,spawn.segment);
  const labels=[...limits,{...spawn,name:mall.name}];
  // A surface marker can be directly above a solid B1 wall. Only
  // display it in the directory until its vertical connection is mapped.
  for(const item of mall.shops||[]){
    if(labels.length>=MAX_LABELS)break;
    // Directory pins alone do not establish a current storefront.
    if(!item.guideNumber||item.approachOnly||item.level!==level||!item.name)continue;
    labels.push({...project(item.lat,item.lon),name:item.name});
  }
  const signs=signage(group,walls,labels,mall.id)||[];
  const directory=signs.filter(({label})=>!label.limit&&label.name!==mall.name)
    .map(({x,z,label})=>({x,z,name:label.name,kind:'shop',to:[],planOnly:true}));
  return {group,store,paths,spawn,segment:spawn.segment,floor,ox,oz,mapLevel:level,directory};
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
      if(!room)return false;
      const {outside}=room;
      leave();
      arriveOutside(outside);
      remember();
      return true;
    }};
  function leave(){
    if(!room)return;
    room.unsubscribe?.();
    room.release?.();
    exit.enabled=false;
    if(G.focus===exit)G.focus=null;
    const i=G.interactables.indexOf(exit);
    if(i>=0)G.interactables.splice(i,1);
    const {sources,store,exterior,group,outside}=room;
    const index=sources.indexOf(store);
    if(index>=0)sources.splice(index,1,...exterior);
    else sources.push(...exterior);
    G.cam.pitch=outside.pitch;G.cam.dist=outside.dist;
    G.env.indoors=outside.indoors;
    if(room.slime&&G.sys.pet?.companion()===room.slime)room.slime.show(room.slimeVisible);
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
    const {pos,yaw}=G.player;
    const outside={x:pos.x,z:pos.z,yaw,pitch:G.cam.pitch,dist:G.cam.dist,indoors:G.env.indoors};
    const sources=G.sys.climb.solids.sources;
    remember();
    room=create(mall,district.frame,origin,ground);
    room.outside=outside;
    room.slime=G.sys.pet?.companion();
    room.slimeVisible=room.slime?.fig.root.visible;
    G.env.indoors=true;
    room.warmUntil=performance.now()+5000;
    // Climbing, foot placement and camera queries all share this array.
    room.sources=sources;
    room.exterior=sources.splice(0,sources.length,room.store);
    root.visible=false;
    const {group,spawn}=room;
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
  function update(x,z){
    if(!room)return false;
    root.visible=false;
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
    G.cam.dist=Math.min(G.cam.dist,4.2);
    G.cam.pitch=Math.min(G.cam.pitch,.54);
    // The camera has already followed the player this frame. Keep its near
    // plane inside even on a jump or a sudden upward orbit.
    const camera=G.three.camera,top=room.group.position.y+(room.top??5.55);
    if(camera.position.y>top){
      G.cam.y=camera.position.y=top;
    }
    x-=room.ox;z-=room.oz;
    // Ordinary walking stays in one rectangle. Only a crossing or a dash
    // needs to locate a new segment or recover from a skipped wall.
    if(!contains(room.segment,x,z))recover(room,p,x,z);
    exit.x=p.x;exit.y=p.y;exit.z=p.z;
    room.interact?.(x,z,exit);
    return true;
  }
  return {streetPoint,activate(){active=true},deactivate(){leave();active=false},leave,enter,update,artView:aspect=>room?.artView?.(aspect),get corridor(){return room?.directory?room:undefined},get floor(){return room?.floor}};
}

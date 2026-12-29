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
  const access=mall.access,roof=access?9:6;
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
  const walls=perimeter(paths),kit=miniature(),slab=kit.box;
  const bounds=new T.Box2();
  const stair=access&&paths.find(q=>q.start&&Math.hypot(q.x-q.c*q.h,q.z-q.s*q.h)<.05);
  const along=(x,z)=>x*stair.c+z*stair.s;
  const across=(x,z)=>z*stair.c-x*stair.s;
  if(access){
    access.build({kit,c:stair.c,s:stair.s});
    limits.splice(0,limits.length,...limits.filter(p=>Math.hypot(p.x,p.z)>1));
  }
  for(const {x,z,c,s,h,r,rx,rz} of paths){
    bounds.expandByPoint(new T.Vector2(x-rx,z-rz));
    bounds.expandByPoint(new T.Vector2(x+rx,z+rz));
    const yaw=Math.atan2(-s,c);
    for(let i=r-h+1;i<h-r;i+=5){
      const station=access&&Math.abs(across(x+c*i,z+s*i))<2&&along(x+c*i,z+s*i)<17;
      slab('#fff9d9',x+c*i,station?8.94:5.94,z+s*i,.45,.1,Math.min(3,r),0,yaw);
      if(!station)slab('#aa8560',x+c*i,.004,z+s*i,.07,.008,.75,0,yaw);
    }
  }
  if(mall.storefront)bounds.expandByScalar(4);
  const size=bounds.getSize(new T.Vector2()),mid=bounds.getCenter(new T.Vector2());
  slab('#d7cec1',mid.x,-.1,mid.y,size.x+2,.2,size.y+2);
  if(!access)slab('#e3dad0',mid.x,roof+.1,mid.y,size.x+2,.2,size.y+2);
  else{
    // Cut a single shaft out of the B1 ceiling in stair coordinates.
    const {c,s,r}=stair,yaw=Math.atan2(-s,c),extent=size.length()+10;
    const panel=(left,right,near,far,y)=>{
      const t=(left+right)/2,v=(near+far)/2;
      slab('#e3dad0',t*c-v*s,y+.1,t*s+v*c,right-left,.2,far-near,0,yaw);
    };
    panel(-extent,extent,-extent,-r,6);
    panel(-extent,extent,r,extent,6);
    panel(-extent,0,-r,r,6);
    panel(17,extent,-r,r,6);
    panel(0,17,-r,r,roof);
    slab('#e8e1d5',17*c,7.5,17*s,.15,3,r*2,0,yaw);
  }
  const solid=(x,z,w,d,yaw)=>store.add(box(group.position.x+x,group.position.z+z,w/2,d/2,yaw,-Infinity,Infinity,'smooth'));
  for(const wall of walls){
    const {x,z,c,s,len}=wall;
    const approach=access&&along(x,z)<18&&along(x,z)>-1&&Math.abs(across(x,z))<2.1;
    if(approach&&Math.hypot(x,z)<.2)continue;
    if(approach)slab('#e8e1d5',x+.12*s,7.5,z-.12*c,len,3,.24,0,Math.atan2(-s,c));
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
  // Limit jumps without inserting a city-sized ceiling into every grid cell.
  const ceiling=box(group.position.x+mid.x,group.position.z+mid.y,size.x/2+1,size.y/2+1,0,group.position.y+roof-.1,Infinity,'smooth');
  const near=store.near;
  const low=access?{...ceiling,lo:group.position.y+5.9}:ceiling;
  store.near=(x,z,r,visit)=>{
    near(x,z,r,visit);
    visit(access&&contains(stair,x-group.position.x,z-group.position.z)?ceiling:low);
  };
  const mesh=kit.mesh(group);
  // Indoor colour stays readable at night without lights or shadow passes.
  mesh.material.dispose();mesh.material=new T.MeshBasicMaterial({vertexColors:true});
  Object.assign(mesh.userData,{componentId:mall.id+'/b1-corridor',glass:false,
    lightSource:null,sourceRevision:access?'gate-8-1-v1':mall.storefront?'b1-shop-blocks-1':'b1-extent-1'});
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
    Object.defineProperty(result,'top',{get(){
      const p=G.player.pos;
      return contains(stair,p.x-group.position.x,p.z-group.position.z)?roof-.45:5.55;
    }});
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
      if(!room)return false;
      const {outside}=room;
      leave();
      arriveOutside(outside);
      remember();
      return true;
    }};
  // Mount the street hood once for this map visit. Crossing its landing
  // changes the active collision set, never the player's world position.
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
    store.add(box(origin.x+x+4*c,origin.z+z+4*s,.08,1.86,yaw));
    const sources=G.sys.climb.solids.sources;
    sources.push(store);
    const landing=access.landingPlan(),streetPlans=[landing,access.lowerPlan()];
    const deck=store.add(box(origin.x+x+1.1*c,origin.z+z+1.1*s,1.9,access.width/2,yaw,
      origin.y+hood.position.y-.1,origin.y+hood.position.y,'floor',{fixedDeck:true,noGrip:true}));
    // Keep the street marker present before and after the collision handoff.
    // The upper half of the stair belongs to F1, the lower half to B1.
    function entryMap(p){
      const dx=p.x-origin.x-x,dz=p.z-origin.z-z;
      const lateral=dz*c-dx*s,along=dx*c+dz*s;
      const upper=along>=-.8&&along<=(room?8.6:3)&&Math.abs(lateral)<=access.width/2;
      const y=upper?origin.y+hood.position.y:room?.group.position.y;
      if(!room&&(!upper||Math.abs(p.y-y)>2.3))return;
      const plans=room?(room.maps??=[landing,access.lowerPlan(room,c,s)]):streetPlans;
      return {id:upper?'F1':'B1',name:mall.name,outline:true,room:mall.name,plans,
        planAngle:Math.atan2(c,-s),x:lateral,z:-along,y};
    }
    portal={mall,hood,deck,entryMap,x,z,c,s,store,sources,off:on('player:teleport',leave)};
    G.player.yaw=G.cam.yaw=Math.atan2(c,s);
    emit('toast',{text:mall.note,kind:'info'});
    return true;
  }
  function removeEntrance(){
    if(!portal)return;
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
    if(mall.access)return streetEntrance(mall);
    return openRoom(mall,create);
  }
  function openRoom(mall,create){
    const {pos,yaw}=G.player;
    const outside={x:pos.x,z:pos.z,yaw,pitch:G.cam.pitch,dist:G.cam.dist,indoors:G.env.indoors};
    const sources=G.sys.climb.solids.sources;
    remember();
    room=create(mall,district.frame,origin,ground);
    room.outside=outside;
    if(portal)room.entryMap=portal.entryMap;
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
    if(portal){
      room.segment=room.paths.find(q=>contains(q,pos.x-group.position.x,pos.z-group.position.z))||spawn.segment;
      return true;
    }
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
    if(portal){
      const {hood,x:a,z:b,c,s,mall}=portal;
      const t=(x-a)*c+(z-b)*s,v=(z-b)*c-(x-a)*s;
      if(!room){
        if(Math.abs(t)>80||Math.abs(v)>80)return false;
        hood.position.y=ground(a,b);
        portal.deck.top=origin.y+hood.position.y;
        portal.deck.lo=portal.deck.top-.1;
        if(t<1.6||t>3.8||Math.abs(v)>1.76||
           Math.abs(G.player.pos.y-origin.y-hood.position.y)>.6)return false;
        openRoom(mall,build);
      }else if(t<1&&t>-.6&&Math.abs(v)<1.86){
        closeRoom();
        return false;
      }
    }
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
  return {streetPoint,activate(){active=true},deactivate(){leave();active=false},leave,enter,update,artView:aspect=>room?.artView?.(aspect),get corridor(){return room?.directory?room:portal??undefined},get floor(){
    if(!room?.heightAt)return room?.floor;
    const p=G.player.pos;
    return room.heightAt(p.x-room.group.position.x,p.z-room.group.position.z);
  }};
}

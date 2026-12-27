import * as T from 'three';
import {G,on,emit} from '../core.js';
import {box,createStore} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {tagsDone} from '../kevins/tags.js';

const clamp=T.MathUtils.clamp;
// Keep intersection work and decorative geometry bounded on mobile. Reject
// oversized plans before drawing so an incomplete route never traps a player.
const MAX_SEGMENTS=96,MAX_METRES=3000,MAX_LABELS=64;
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
function signage(group,walls,labels){
  const signs=[];
  for(const label of labels){
    if(!label.name||signs.length>=MAX_LABELS)continue;
    let best,dist=18*18;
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
    ctx.fillStyle=label.exit?'#096356':'#142f49';ctx.fillRect(u,v,256,64);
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
  group.add(new T.Mesh(geo,new T.MeshBasicMaterial({map})));
}

function build(mall,frame,origin,ground){
  const entry=mall.entrances[0],level=entry.level;
  const [ox,oz]=frame.position(entry.lat,entry.lon);
  const floor=ground(ox,oz)-5,group=new T.Group(),store=createStore();
  group.position.set(origin.x+ox,origin.y+floor,origin.z+oz);
  group.name=mall.name;
  function project(lat,lon){
    const [x,z]=frame.position(lat,lon);
    return {x:x-ox,z:z-oz};
  }
  const paths=[];
  let spawn,nearest=Infinity,segments=0,metres=0;
  if(mall.paths.length>MAX_SEGMENTS)throw new Error('Too many mall paths');
  for(const path of mall.paths){
    if(path.level!==level)continue;
    segments+=Math.max(0,path.points.length-1);
    if(segments>MAX_SEGMENTS)throw new Error('Too many mall segments');
    const r=clamp((path.width||5)/2,1.2,12);
    let a;
    for(const point of path.points){
      const b=project(...point);
      if(a){
        const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
        metres+=len;
        if(!Number.isFinite(metres)||metres>MAX_METRES)throw new Error('Invalid mall route length');
        if(len>.05){
          const c=dx/len,s=dz/len,h=len/2+r;
          const x=(a.x+b.x)/2,z=(a.z+b.z)/2;
          paths.push({x,z,c,s,h,r,id:paths.length,rx:Math.abs(c)*h+Math.abs(s)*r,rz:Math.abs(s)*h+Math.abs(c)*r});
          const t=clamp(-a.x*c-a.z*s,0,len),px=a.x+c*t,pz=a.z+s*t,d=px*px+pz*pz;
          if(d<nearest){
            const sign=t>len/2?-1:1;
            // Leave room for the camera behind an end-of-passage arrival.
            const advance=sign*Math.min(Math.max(0,4-r-(sign>0?t:len-t)),len/2);
            spawn={segment:paths[paths.length-1],x:px+c*advance,z:pz+s*advance,yaw:Math.atan2(sign*c,sign*s)};nearest=d;
          }
        }
      }
      a=b;
    }
  }
  if(!spawn)throw new Error('No mapped corridor on entrance level');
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
    const n=Math.ceil(len/3);
    for(let i=0;i<n;i++){
      const t=len*((i+.5)/n-.5);
      if(len/n>.3)slab(i%3?'#85afb5':'#69979e',x+c*t,1.32,z+s*t,len/n-.15,2.13,.04,0,yaw);
    }
  }
  // Limit jumps without inserting a city-sized ceiling into every grid cell.
  const ceiling=box(group.position.x+mid.x,group.position.z+mid.y,size.x/2+1,size.y/2+1,0,group.position.y+5.9,Infinity,'smooth');
  const near=store.near;
  store.near=(x,z,r,visit)=>{near(x,z,r,visit);visit(ceiling)};
  const mesh=kit.mesh(group);
  // Indoor colour stays readable at night without lights or shadow passes.
  mesh.material.dispose();mesh.material=new T.MeshBasicMaterial({vertexColors:true});
  const labels=[{...spawn,name:mall.name}];
  for(const list of [mall.entrances,mall.shops||[]]){
    for(let i=0;i<list.length&&i<MAX_LABELS&&labels.length<MAX_LABELS;i++){
      const item=list[i];
      if(item.level!==level||!item.name)continue;
      const exit=list===mall.entrances;
      labels.push({...project(item.lat,item.lon),exit,name:exit?'EXIT · '+item.name:item.name});
    }
  }
  signage(group,walls,labels);
  return {group,store,paths,spawn,segment:spawn.segment,floor,ox,oz};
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
  return {streetPoint,activate(){active=true},deactivate(){leave();active=false},leave,enter,update,artView:aspect=>room?.artView?.(aspect),get floor(){return room?.floor}};
}

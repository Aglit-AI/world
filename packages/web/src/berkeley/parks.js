import * as T from 'three';
import {conditions} from '../wildlife/activity.js';
import {G,makeRng,hash2} from '../core.js';
import {plantingMasks} from '../worlds/earth/regions/us/berkeley/campusTrees.js';
import {offerPlant} from '../journal/fieldJournal.js';
import {COURTS} from '../worlds/earth/regions/us/berkeley/campusRoster.js';
import {miniature} from './miniatures.js';
import {compactGraphics} from '../rendering/quality/index.js';

export function flower(white){
  const art=miniature();
  for(let stem=0;stem<4;stem++){
    const x=Math.sin(stem*2.4)*.44,y=.34+.052*(stem%3),z=Math.cos(stem*2.4)*.43;
    art.rod('#579749',[x-.075,-.11,z],[x,y,z],.016);
    for(let i=0;i<5;i++){
      const a=i*1.256;
      art.bead(i%2?'#699b3b':'#7eb54d',x+.13*Math.sin(a),.09,z+.13*Math.cos(a),.048,.049,.177,a);
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      art.bead(white?'#fffbe4':i%2?'#ffcc20':'#ffe238',x+.064*Math.sin(a),y+.012*(i%2),z+.064*Math.cos(a),.03,.024,.057,a);
    }
    art.bead(white?'#fcba26':'#ed8c19',x,y+.021,z,.063,.049,.063);
  }
  return art;
}
export function bee(){
  const art=miniature(),ink='#35253a';
  art.bead('#ffab1e',0,0,0,.048,.052,.09);
  art.bead(ink,0,0,-.024,.05,.055,.024);
  art.bead(ink,0,0,.068,.047);
  for(const i of [-1,1]){
    art.bead('#effdff',i*.052,.05,-.014,.043,.019,.075,i*.78);
    art.bead('#fffdef',i*.019,.014,.103,.009);
  }
  return art;
}
const grass=new Set(['grass','woods','field','scrub','grounds','park','garden']);
export function parks(root,frame,roads,ground,origin,blocked){
  // Share geometry between neighbourhoods. No new meshes when a tile reloads.
  const patches=new Map(),scratch={};
  const batches=[],pose=new T.Object3D(),beeTag={name:'Bee'};
  function batch(art,cap){
    const tmp=art.mesh(new T.Group());
    const mesh=new T.InstancedMesh(tmp.geometry,tmp.material,cap);
    mesh.frustumCulled=false;mesh.count=0;root.add(mesh);batches.push(mesh);
    return mesh;
  }
  const yellow=batch(flower(false),20),white=batch(flower(true),20),bees=batch(bee(),8);
  function show(mesh,x,y,z,yaw,size=1){
    pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.setScalar(size);
    pose.updateMatrix();mesh.setMatrixAt(mesh.count++,pose.matrix);
  }
  let beeFlight=0,pulse=0,lastX=Infinity,lastZ=Infinity,version=-1,cover=-1;
  function clear(x,z,r){
    // Leave the players room to move. No flower patches under a net.
    if(frame.home){
      const {volleyball:v,spikeball:s}=COURTS;
      if(Math.abs(x-v.x)<3.7+r&&Math.abs(z-v.z)<3.1+r||(x-s.x)**2+(z-s.z)**2<(1.9+r)**2)return false;
    }
    const y=ground(x,z);
    return y+origin.y>0&&roads.clearSite(x,z,r)&&!blocked(x,z)&&
      !roads.indoorHabitat(x,z,y,r)&&
      !G.sys.climb.solids.resolve(x+origin.x,z+origin.z,r,y+origin.y+.25,scratch).hit;
  }
  function remove(map,q){
    if(q.it){
      q.it.enabled=false;
      const i=G.interactables.indexOf(q.it);
      if(i>=0)G.interactables.splice(i,1);
      if(G.focus===q.it)G.focus=null;
    }
    map.delete(q.key);
  }
  function add(map,key,x,z,yaw,rng){
    const y=ground(x,z),q={key,x,y,z,yaw,phase:rng()*6.28};
    map.set(key,q);
    q.daisy=rng()<.43;
    q.it={id:'park_'+key,kind:'wildflower',x:x+origin.x,y:y+origin.y,z:z+origin.z,
      radius:.46,prompt:'Examine',label:q.daisy?'Wild Daisy':'Dandelion',
      enabled:true,auto:false,use:()=>q.it.enabled};
    offerPlant(q.it);
    G.interactables.push(q.it);
  }
  const soil=plantingMasks.get(roads.campusTreeFits);
  function flowerSite(x,z){
    if(frame.home&&x>-480&&x<320&&z>-420&&z<340){
      if(!soil?.(x,z,.9))return false;
    }else if(!grass.has(roads.surface(x,z)))return false;
    return clear(x,z,.7);
  }
  function populate(x,z){
    const map=patches,stride=13,reach=33,cap=compactGraphics?9:17;
    for(const q of map.values()){
      if(Math.hypot(x-q.x,z-q.z)>reach+12||!flowerSite(q.x,q.z))remove(map,q);
      else {q.y=ground(q.x,q.z);if(q.it)q.it.y=q.y+origin.y}
    }
    if(map.size>=cap)return;
    const [lat,lon]=frame.coords(x,z),s=111320/stride,r=Math.floor(lat*s),n=Math.ceil(reach/stride);
    for(let i=r-n;i<=r+n&&map.size<cap;i++){
      const scale=s*Math.cos((i+.5)/s*Math.PI/180),c=Math.floor(lon*scale);
      for(let j=c-n;j<=c+n&&map.size<cap;j++){
        const key=stride+'_'+i+'_'+j;
        if(map.has(key))continue;
        const rng=makeRng(key);
        if(rng()<.18)continue;
        for(let k=0;k<4;k++){
          const [u,v]=frame.position((i+rng.range(.12,.88))/s,(j+rng.range(.12,.88))/scale);
          if(Math.hypot(x-u,z-v)>reach)continue;
          if(!flowerSite(u,v))continue;
          add(map,key,u,v,rng()*6.28,rng);break;
        }
      }
    }
  }
  function follow(x,z){
    const now=G.time.playSec;
    if(now>=pulse){
      pulse=now+.85;
      const c=conditions(G.sys.real,G.time.hours);
      beeFlight=c.day*(1-c.rain)**2;
      // A walkable interior can replace street collision after flowers sprout.
      const habitat=roads.habitatVersion();
      if(version!==habitat||cover!==roads.coverVersion||(x-lastX)**2+(z-lastZ)**2>36){
        version=habitat;cover=roads.coverVersion;lastX=x;lastZ=z;
        populate(x,z);
      }
    }
    for(const m of batches)m.count=0;
    for(const q of patches.values()){
      show(q.daisy?white:yellow,q.x,q.y,q.z,q.yaw);
      if(bees.count>=8||Math.hypot(x-q.x,z-q.z)>13||
          hash2(Math.floor(q.x*10),Math.floor(q.z*10),297)>=beeFlight)continue;
      const a=now*1.7+q.phase;
      const bx=q.x+.43*Math.sin(a),by=q.y+.56+.116*Math.cos(3*a),bz=q.z+.41*Math.cos(a);
      show(bees,bx,by,bz,a+Math.PI/2);
      beeTag.x=bx+origin.x;beeTag.y=by+origin.y;beeTag.z=bz+origin.z;
      G.sys.real?.wildlife?.sighting(beeTag);
    }
    for(const m of batches){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true}
  }
  function reset(){
    for(const q of patches.values())remove(patches,q);
    pulse=0;lastX=Infinity;version=-1;
    for(const m of batches)m.visible=false;
  }
  return {follow,reset};
}

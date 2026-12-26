import * as T from 'three';
import {G,grant,makeRng,emit} from '../core.js';
import {plantingMasks} from './campusTrees.js';
import {gladeFactory} from './gladeFactory.js';
import {COURTS} from './campusRoster.js';
import {makeCrowd} from '../kevins/crowd.js';
import {miniature} from './miniatures.js';
import {compactGraphics} from '../quality/index.js';

function flower(white){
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
function bee(){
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
function cannon(){
  const a=miniature(true),gold='#f9ac38',blue='#263966';
  for(const s of [-1,1]){
    a.hoop('#704237',s*.6,.47,0,.405,0,Math.PI/2);
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3;
      a.rod(gold,[s*.6,.47,0],[s*.6,.47+.38*Math.cos(t),.38*Math.sin(t)],.04);
    }
    a.rod(blue,[s*.71,.47,0],[s*.27,.47,0],.12);
    a.box('#a75c36',s*.41,.32,-.39,.16,.24,1.25,-.33);
  }
  const carriage=a;
  const tube=miniature(true);
  const axis=t=>[0,.77+t*.8,t*.6];
  tube.bead(blue,0,.67,-.16,.48,.53,.54);
  tube.rod(blue,axis(-.26),axis(1.05),.42);
  for(const t of [.08,.74,.95])tube.rod(gold,axis(t),axis(t+.104),t===.95?.529:.458);
  tube.rod('#151932',axis(1.055),axis(1.063),.419);
  tube.bead('#74dfff',...axis(1.09),.326,.293,.328);
  for(const side of [-1,1]){
    tube.bead('#224172',side*.105,1.69,.912,.041,.06,.032);
    tube.bead('#f5ffff',side*.105,1.71,.939,.015);
  }
  return {carriage,tube};
}
const grass=new Set(['grass','woods','field','scrub','grounds','park','garden']);
export function parks(root,frame,roads,ground,origin,blocked){
  // Share geometry between neighbourhoods. No new meshes when a tile reloads.
  const used=new Map(),patches=new Map(),launchers=new Map(),kevins=new Map(),scratch={};
  const batches=[],pose=new T.Object3D();
  function batch(art,cap){
    const tmp=art.mesh(new T.Group());
    const mesh=new T.InstancedMesh(tmp.geometry,tmp.material,cap);
    mesh.frustumCulled=false;mesh.count=0;root.add(mesh);batches.push(mesh);
    return mesh;
  }
  const yellow=batch(flower(false),20),white=batch(flower(true),20),bees=batch(bee(),8);
  const art=cannon(),wheels=batch(art.carriage,3),guns=batch(art.tube,3);
  const flock=makeCrowd(root),factory=gladeFactory(root,frame,ground,origin,flock);
  function show(mesh,x,y,z,yaw,size=1){
    pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.setScalar(size);
    pose.updateMatrix();mesh.setMatrixAt(mesh.count++,pose.matrix);
  }
  let pulse=0,lastX=Infinity,lastZ=Infinity,version=-1,cover=-1;
  function clear(x,z,r){
    // Leave the players room to move. No cannons or flower patches under a net.
    if(frame.home){
      const {volleyball:v,spikeball:s}=COURTS;
      if(Math.abs(x-v.x)<3.7+r&&Math.abs(z-v.z)<3.1+r||(x-s.x)**2+(z-s.z)**2<(1.9+r)**2)return false;
    }
    const y=ground(x,z);
    return y+origin.y>0&&roads.clearSite(x,z,r)&&!blocked(x,z)&&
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
    if(map===kevins)return;
    const gun=map===launchers;
    q.daisy=rng()<.43;
    q.it={id:'park_'+key,kind:gun?'cannon':'wildflower',x:x+origin.x,y:y+origin.y,z:z+origin.z,
      radius:gun?1.06:.46,prompt:gun?'Launch':'Pick',label:gun?'Slime cannon':q.daisy?'Wild Daisy':'Dandelion',
      enabled:true,auto:false,use(){
        if(!q.it.enabled)return false;
        if(gun){
          if(!G.sys.player.launch(yaw,q.it))emit('toast',{kind:'info',text:'Stand on the ground to launch.'});
          else q.fired=G.time.playSec;
        }else{
          grant(q.daisy?'wild_daisy':'dandelion',1,'gather');
          used.set(key,G.time.playSec+240);
          if(used.size>384)used.delete(used.keys().next().value);
          remove(map,q);
        }
        return true;
      }};
    G.interactables.push(q.it);
  }
  const soil=plantingMasks.get(roads.campusTreeFits);
  function flowerSite(x,z,existing=false){
    if(frame.home&&x>-480&&x<320&&z>-420&&z<340){
      if(!soil?.(x,z,.9))return false;
      // Survey paths do not change when a distant block streams in.
      if(existing)return !blocked(x,z)&&roads.surface(x,z)!=='water';
    }else if(!grass.has(roads.surface(x,z)))return false;
    return clear(x,z,.7);
  }
  function populate(map,x,z,stride,reach,cap){
    for(const q of map.values()){
      if(Math.hypot(x-q.x,z-q.z)>reach+12||(map===patches?!flowerSite(q.x,q.z,true):
        blocked(q.x,q.z)||roads.surface(q.x,q.z)==='water'))remove(map,q);
      else {q.y=ground(q.x,q.z);if(q.it)q.it.y=q.y+origin.y}
    }
    if(map.size>=cap)return;
    const [lat,lon]=frame.coords(x,z),s=111320/stride,r=Math.floor(lat*s),n=Math.ceil(reach/stride);
    for(let i=r-n;i<=r+n&&map.size<cap;i++){
      const scale=s*Math.cos((i+.5)/s*Math.PI/180),c=Math.floor(lon*scale);
      for(let j=c-n;j<=c+n&&map.size<cap;j++){
        const key=stride+'_'+i+'_'+j;
        if(map.has(key)||used.get(key)>G.time.playSec)continue;
        const rng=makeRng(key);
        const gun=map===launchers,patch=map===patches;
        if(!gun&&rng()<(patch?.18:.44))continue;
        for(let k=0;k<(gun?12:patch?4:2);k++){
          const [u,v]=frame.position((i+rng.range(.12,.88))/s,(j+rng.range(.12,.88))/scale);
          if(Math.hypot(x-u,z-v)>reach)continue;
          const campus=frame.home&&u>-480&&u<320&&v>-420&&v<340;
          if(patch){
            if(!flowerSite(u,v))continue;
          }else{
            if(!campus&&!grass.has(roads.surface(u,v))&&!(gun&&roads.ready))continue;
            if(!clear(u,v,gun?1.28:1.5))continue;
          }
          if(gun){
            let count=0;roads.posts(u,v,105,()=>count++);
            if(!count||[...launchers.values()].some(p=>Math.hypot(p.x-u,p.z-v)<94))continue;
          }
          add(map,key,u,v,rng()*6.28,rng);break;
        }
      }
    }
  }
  function follow(x,z){
    const now=G.time.playSec;
    if(now>=pulse){
      pulse=now+.85;
      let regrow=false;
      for(const [k,t] of used)if(now>=t){used.delete(k);regrow=true}
      if(version!==roads.generation||cover!==roads.coverVersion||(x-lastX)**2+(z-lastZ)**2>36||regrow){
        version=roads.generation;cover=roads.coverVersion;lastX=x;lastZ=z;
        populate(patches,x,z,13,33,compactGraphics?9:17);
        populate(kevins,x,z,38,66,compactGraphics?4:7);
        populate(launchers,x,z,134,118,compactGraphics?1:3);
      }
    }
    for(const m of batches)m.count=0;
    for(const q of patches.values()){
      show(q.daisy?white:yellow,q.x,q.y,q.z,q.yaw);
      if(bees.count>=8||Math.hypot(x-q.x,z-q.z)>13)continue;
      const a=now*1.7+q.phase;
      show(bees,q.x+.43*Math.sin(a),q.y+.56+.116*Math.cos(3*a),q.z+.41*Math.cos(a),a+Math.PI/2);
    }
    for(const q of launchers.values()){
      show(wheels,q.x,q.y,q.z,q.yaw);
      // Slide along the bore, with a short damped rebound against the fixed axle.
      const age=now-(q.fired??-1);
      const kick=age>=0&&age<.62?.38*Math.sin(19*age)*Math.exp(-8*age):0;
      show(guns,q.x-.6*kick*Math.sin(q.yaw),q.y-.8*kick,q.z-.6*kick*Math.cos(q.yaw),q.yaw);
    }
    for(const m of batches){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true}
    flock.begin();
    factory.follow(x,z,roads.generation);
    for(const q of kevins.values()){
      const t=now*(.44+.022*q.phase)+q.phase,u=q.x+Math.sin(t)*1.19,v=q.z+Math.cos(t)*1.19;
      const y=ground(u,v),hop=Math.max(0,Math.sin(8*t));
      flock.put({kind:0,x:u,y:y+hop*.32,z:v,ground:y,yaw:t+Math.PI/2,sq:.91+.22*hop,mood:hop>.72?'happy':'calm',size:.82+.04*q.phase});
    }
    flock.end(G.env.night);
  }
  function reset(){
    factory.reset();
    for(const map of [launchers,patches,kevins])for(const q of map.values())remove(map,q);
    pulse=0;lastX=Infinity;version=-1;
    for(const m of batches)m.visible=false;
    flock.begin();flock.end(0);
  }
  function names(){
    const pins=[...launchers.values()].map(q=>['Slime cannon',q.x,q.z,true]);
    if(frame.home)pins.push(factory.place);
    return pins;
  }
  return {follow,reset,names,visit:factory.visit};
}

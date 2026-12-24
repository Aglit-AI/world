import {arrivals} from './arrivals.js';
import {neighborhood} from './neighborhood.js';
import { account } from '../account.js';
import {atlas} from './atlas.js';
// A separate region on the existing World scene. Reuse the current character,
// camera, combat, NPCs and input. The campaign keeps its own coordinates.
import { climate } from './climate.js';
import * as T from 'three';
import { G, TERRAIN, emit } from '../core.js';
import { createDistrict } from './district.js';

const origin=new T.Vector3(30000,96,30000);
const local=(x,z)=>Math.abs(x)>14000||Math.abs(z)>14000;
const cache=new Map();
const fetchData=async name=>{
  const r=await fetch(new URL(name,import.meta.url));
  if(!r.ok)throw Error('Could not load '+name);
  return name.endsWith('.bin')?r.arrayBuffer():r.json();
};
function asset(name){
  if(!cache.has(name))cache.set(name,fetchData(name).catch(e=>{cache.delete(name);throw e}));
  return cache.get(name);
}
export function preload(){return Promise.all([asset('model.json'),asset('places.json'),asset('campus.json')])}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export async function prepare(){
  await preload();
  const root=new T.Group();root.position.copy(origin);
  const district=await createDistrict(root,G.three.renderer,asset,()=>{},origin);
  const {frame,roads,outer,ground,blocked,list,points,paths,showGround}=district;
  const mapped=list.filter(b=>b.name).map(b=>[b.name,b.x,b.z]).concat(points);
  const toLocal=()=>[G.player.pos.x-origin.x,G.player.pos.z-origin.z];
  const visits=arrivals(frame,roads,list,points,(name,subtitle)=>emit('area:entered',{id:'real_destination',name,subtitle,first:true}));
  const lanes=[];
  for(const [width,path] of paths)if(width>=2)for(const [x,z] of path){
    if(x< -490||x>330||z< -430||z>340)continue;
    lanes.push([x,z]);
  }
  function nearby(x,z){
    const target=[x,z];
    let nearest=null,best=100;
    for(const p of lanes){
      const d=distance(p,target);
      if(d<best&&!blocked(...p)){best=d;nearest=p}
    }
    if(best<100)return nearest;
    for(let r=0;r<70;r+=3)for(let i=0;i<16;i++){
      const p=[x+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8)];
      if(!blocked(...p))return p;
    }
    return nearest||target;
  }
  const spawn=nearby(12,16),far=TERRAIN.far,base=G.sys.world;
  function travel(x,z){
    // Approach mapped landmarks from the outside and face the wall.
    const target=list.find(b=>Math.hypot(x-b.x,z-b.z)<1);
    if(target){
      const rim=target.rim[0],sides=[];
      for(let i=0;i<rim.length;i++){
        const [a,b]=rim[i],[c,d]=rim[(i+1)%rim.length],length=Math.hypot(a-c,b-d);
        if(length<4)continue;
        for(const sign of [-1,1]){
          const dx=sign*(b-d)/length,dz=sign*(c-a)/length;
          const u=(a+c)/2,v=(b+d)/2;
          if(!blocked(u-dx*.4,v-dz*.4)||blocked(u+dx,v+dz)||blocked(u+dx*3,v+dz*3))continue;
          let range=3;
          while(range<11&&!blocked(u+dx*(range+1),v+dz*(range+1)))range++;
          const entrance=target.front?.i===i;
          sides.push({length:length+(entrance?200:0),x:u+dx*range,z:v+dz*range,yaw:Math.atan2(-dx,-dz)});
        }
      }
      const front=sides.sort((a,b)=>b.length-a.length)[0];
      if(front){G.sys.player.teleport(origin.x+front.x,origin.z+front.z,front.yaw);return}
    }
    const [a,b]=nearby(x,z);
    G.sys.player.teleport(origin.x+a,origin.z+b,Math.atan2(x-a,z-b));
  }
  const locals=neighborhood(frame,roads,ground,origin,blocked);
  let landing,saveKey,nextSave=0,lastPosition='';
  function remember(){
    if(!saveKey||G.sys.real!==api||!local(G.player.pos.x,G.player.pos.z))return;
    const [x,y]=toLocal(),[lat,lon]=frame.coords(x,y);
    if(!Number.isFinite(lat+lon)||Math.abs(lat)>85)return;
    const key=lat.toFixed(6)+','+lon.toFixed(6);
    if(key===lastPosition)return;
    try{
      localStorage.setItem(saveKey,JSON.stringify({x,y,lat,lon,yaw:G.player.yaw}));
      lastPosition=key;
    }catch{} // Storage can be unavailable in private browsing.
  }
  function restore(){
    saveKey='world.location.v1.'+(account.state==='in'&&account.who?'account.'+account.who:'guest');
    window.addEventListener('pagehide',remember);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()});
    let pos;
    try{pos=JSON.parse(localStorage.getItem(saveKey))}catch{}
    if(!pos||!Number.isFinite(pos.lat)||!Number.isFinite(pos.lon)||Math.abs(pos.lat)>85||Math.abs(pos.lon)>180)return false;
    go(pos.lat,pos.lon,null,true,pos.yaw);
    return true;
  }
  function reset(){
    locals.reset();roads.reset();outer.reset();api.climate.reset();landing=null;
  }
  function home(){frame.reset();reset();travel(...spawn);visits.announce('Berkeley',...toLocal());remember()}
  function go(lat,lon,name,exact=false,yaw,region){
    const [x,z]=frame.position(lat,lon);
    if(Math.hypot(x-toLocal()[0],z-toLocal()[1])>=1500){
      frame.reset();
      if(Math.hypot(...frame.position(lat,lon))>2500)frame.center(lat,lon,6000,6000);
      reset();
    }
    const [u,v]=frame.position(lat,lon);
    if(exact&&!blocked(u,v))G.sys.player.teleport(origin.x+u,origin.z+v,yaw);
    else travel(u,v);
    remember();
    const [a,b]=toLocal();
    landing={x:a,z:b,street:!exact&&!frame.home,floor:G.player.pos.y,rev:outer.revision,gen:roads.generation,until:performance.now()+20000};
    visits.announce(name,a,b,region);
  }
  function activate(){
    G.sys.real=api;
    G.sys.climb.addSource(district.climb);
    G.sys.net?.leave();
    TERRAIN.far={...far,
      heightAt:(x,z)=>local(x,z)?ground(x-origin.x,z-origin.z)+origin.y:far.heightAt(x,z),
      open:(x,z,pad)=>local(x,z)||far.open(x,z,pad),
      keep(x,z,o){if(!local(x,z))return far.keep(x,z,o);o.x=x;o.z=z;return o}
    };
    G.sys.world={...base,resolveCircle(x,z,r,out={},feet){
      if(!local(x,z)||Number.isFinite(feet))return base.resolveCircle(x,z,r,out,feet);
      return G.sys.climb.solids.resolve(x,z,r,ground(x-origin.x,z-origin.z)+origin.y+.2,out);
    }};
    G.three.scene.add(root);
    const lawn=G.three.scene.children.find(o=>o.name==='lk-grass');
    if(lawn)lawn.visible=false;
  }
  // Fixed posts are assigned once, before restoring a saved destination.
  // Their geographic anchors remain searchable after a distant map rebase.
  const posts=[],landmarks={
    elder_wick:'The Campanile (Sather Tower)',brindle:'Sather Gate',
    brannoc:'Hearst Memorial Mining Building',rachel:'Doe Memorial Library',
    doctor:'Minor Hall',pella:'Caffé Strada',orrin:'Campbell Hall',
    juno:'Mitchell Monument',ilse:'Sproul Hall',fenwick:'Valley Life Sciences Building',
    hesper:'C V Starr East Asian Library'
  };
  function enter(){
    travel(...spawn);
    G.sys.quests.trackQuest(null);
    // Use the game-created NPCs so talk, shops and quest actions stay native.
    roads.campusLanes=lanes;
    const placed=[spawn];
    const around=[...lanes].sort((a,b)=>distance(a,spawn)-distance(b,spawn));
    posts.length=0;
    for(const [id,landmark] of Object.entries(landmarks)){
      const npc=G.npcs.find(n=>n.id===id),near=mapped.find(([name])=>name===landmark);
      if(!npc||!near)continue;
      const point=nearby(near[1],near[2]);
      placed.push(point);
      const [a,b]=point,x=a+origin.x,z=b+origin.z,y=ground(a,b)+origin.y;
      Object.assign(npc,{x,y,z});Object.assign(npc._it,{x,y,z});npc.humanoid?.root.position.set(x,y,z);
      const arrival=lanes.find(([u,v])=>Math.hypot(a-u,b-v)>2&&Math.hypot(a-u,b-v)<4&&!blocked(u,v))||point;
      posts.push({name:npc.def.name+' · '+landmark,loc:frame.coords(...arrival)});
    }
    const camp=around.find(p=>distance(p,spawn)>48&&placed.every(q=>distance(p,q)>18)&&!blocked(...p));
    if(camp)G.sys.enemies.spawnAt('gloomkin_scrapper',camp[0]+origin.x,camp[1]+origin.z,1);
    if(!restore()){
      visits.announce(null,...toLocal());
      emit('area:entered',{id:'real_berkeley',name:'Berkeley',subtitle:'California, United States',first:true});
    }
    update();
  }
  const eye={position:new T.Vector3()};
  function update(){
    const [x,z]=toLocal();
    root.visible=local(G.player.pos.x,G.player.pos.z);
    if(!root.visible){visits.hide();return}
    if(performance.now()>=nextSave){remember();nextSave=performance.now()+4000}
    api.climate.follow(x,z);
    outer.follow(x,z);roads.follow(x,z,outer.revision);
    locals.follow(x,z);
    if(G.mode==='play')visits.follow(x,z);else visits.hide();
    if(landing){
      if(performance.now()>landing.until||Math.hypot(x-landing.x,z-landing.z)>4)landing=null;
      else if(landing.rev!==outer.revision||landing.gen!==roads.generation){
        const moved=landing.rev!==outer.revision;
        landing.rev=outer.revision;landing.gen=roads.generation;
        const street=landing.street&&!roads.pending?roads.nearestRoad(x,z,28,true):null;
        if(street)landing.street=false;
        if((street||blocked(x,z)||moved)&&!G.player.climb?.on&&G.player.vel.y<=.1&&G.player.pos.y<=Math.max(landing.floor,ground(x,z)+origin.y)+.65){
          const [u,v,yaw]=street||(blocked(x,z)?roads.nearestRoad(x,z,50,true)||roads.nearestRoad(x,z)||nearby(x,z):[x,z]);
          landing.x=u;landing.z=v;landing.floor=ground(u,v)+origin.y;
          G.sys.player.teleport(origin.x+u,origin.z+v,yaw??G.player.yaw);
        }
      }
    }
    if(Math.hypot(x-(frame.home?0:6000),z-(frame.home?0:6000))>4500){
      const [lat,lon]=frame.coords(x,z);
      frame.center(lat,lon,6000,6000);reset();travel(6000,6000);
      landing={x:6000,z:6000,floor:G.player.pos.y,rev:outer.revision,gen:roads.generation,until:performance.now()+20000};
      return;
    }
    eye.position.copy(G.three.camera.position).sub(origin);showGround(eye,true);
  }
  let campus,streetMap;
  function draw(ctx,w,h,ppm,yaw){
    const [x,z]=toLocal();
    ctx.save();ctx.fillStyle='#a4c88a';ctx.fillRect(0,0,w,h);
    ctx.translate(w/2,h/2);ctx.rotate(yaw);ctx.scale(ppm,ppm);ctx.translate(-x,-z);
    ctx.strokeStyle='#ffe4b2';ctx.fillStyle='#916467';
    const target=ctx;
    const line=(r,width,ctx=target)=>{
      ctx.beginPath();for(const [a,b] of r)ctx.lineTo(a,b);
      if(width){ctx.lineWidth=width;ctx.stroke()}else ctx.fill();
    };
    // Draw the fixed survey once. The minimap only rotates and crops it.
    if(!campus){
      campus=document.createElement('canvas');campus.width=1700;campus.height=1600;
      const c=campus.getContext('2d');c.scale(2,2);c.translate(510,445);
      c.strokeStyle=ctx.strokeStyle;c.fillStyle=ctx.fillStyle;
      for(const [width,path] of paths)if(width)line(path,width,c);
      for(const b of list)line(b.rim[0],0,c);
    }
    ctx.drawImage(campus,-510,-445,850,800);
    // Reuse the streamed street layer between block changes.
    if(!streetMap||streetMap.generation!==roads.generation){
      const layer=document.createElement('canvas');layer.width=layer.height=800;
      const c=layer.getContext('2d');c.translate(400-x,400-z);
      c.strokeStyle=ctx.strokeStyle;c.fillStyle=ctx.fillStyle;
      roads.draw((r,width)=>line(r,width,c));
      streetMap={layer,x,z,generation:roads.generation};
    }
    ctx.drawImage(streetMap.layer,streetMap.x-400,streetMap.z-400);
    ctx.restore();
  }
  function mini(ctx,S,ppm,yaw){draw(ctx,S,S,ppm,yaw+Math.PI)}
  function map(body,close){
    const names=roads.names();
    if(frame.home)names.push(...mapped.map(([n,x,z])=>[n,x,z,/library|museum|hall|stadium|tower|plaza|theat|park|center/i.test(n)]));
    for(const post of posts)names.push([post.name,...frame.position(...post.loc),frame.home]);
    atlas(body,close,frame,toLocal(),names,go,home);
  }
  const api={locals,climate:climate(frame),respawn:home,activate,enter,update,mini,map};
  return api;
}

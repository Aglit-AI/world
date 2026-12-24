// A separate region on the existing World scene. Reuse the current character,
// camera, combat, NPCs and input. The campaign keeps its own coordinates.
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
export function preload(){return Promise.all([asset('model.json'),asset('places.json')])}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export async function prepare(){
  await preload();
  const root=new T.Group();root.position.copy(origin);
  const district=await createDistrict(root,G.three.renderer,asset,()=>{},origin);
  const {roads,outer,ground,blocked,list,points,paths,showGround}=district;
  const mapped=list.filter(b=>b.name).map(b=>[b.name,b.x,b.z]).concat(points);
  const toLocal=()=>[G.player.pos.x-origin.x,G.player.pos.z-origin.z];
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
    return nearest;
  }
  const spawn=nearby(12,16),far=TERRAIN.far,base=G.sys.world;
  function travel(x,z){
    const [a,b]=nearby(x,z);
    G.sys.player.teleport(origin.x+a,origin.z+b,Math.atan2(-a,-b));
  }
  function activate(){
    G.sys.real=api;
    G.sys.net?.leave();
    TERRAIN.far={...far,
      heightAt:(x,z)=>local(x,z)?ground(x-origin.x,z-origin.z)+origin.y:far.heightAt(x,z),
      open:(x,z,pad)=>local(x,z)||far.open(x,z,pad),
      keep(x,z,o){if(!local(x,z))return far.keep(x,z,o);o.x=x;o.z=z;return o}
    };
    G.sys.world={...base,resolveCircle(x,z,r,out={},feet){
      if(!local(x,z))return base.resolveCircle(x,z,r,out,feet);
      const p=G.player.pos;
      const wall=(u,v)=>blocked(u-origin.x,v-origin.z);
      out.x=x;out.z=z;out.hit=false;
      if(Math.hypot(x-p.x,z-p.z)<2){
        if(wall(x+Math.sign(x-p.x)*r,p.z)){out.x=p.x;out.hit=true}
        if(wall(out.x,z+Math.sign(z-p.z)*r)){out.z=p.z;out.hit=true}
      }
      return out;
    }};
    G.three.scene.add(root);
    const lawn=G.three.scene.children.find(o=>o.name==='lk-grass');
    if(lawn)lawn.visible=false;
  }
  function enter(){
    travel(...spawn);
    G.sys.quests.trackQuest(null);
    // Use the game-created NPCs so talk, shops and quest actions stay native.
    const placed=[spawn];
    const around=[...lanes].sort((a,b)=>distance(a,spawn)-distance(b,spawn));
    for(const id of ['elder_wick','brindle','brannoc','rachel','doctor','pella','orrin','juno','ilse','fenwick','hesper']){
      const npc=G.npcs.find(n=>n.id===id);
      if(!npc)continue;
      const near=id==='rachel'?mapped.find(([name])=>name==='Doe Memorial Library'):null;
      const point=near?nearby(near[1],near[2]):around.find(p=>placed.every(q=>distance(p,q)>5)&&!blocked(...p));
      if(!point)continue;
      placed.push(point);
      const [a,b]=point,x=a+origin.x,z=b+origin.z,y=ground(a,b)+origin.y;
      Object.assign(npc,{x,y,z});Object.assign(npc._it,{x,y,z});npc.humanoid?.root.position.set(x,y,z);
    }
    const camp=around.find(p=>distance(p,spawn)>48&&placed.every(q=>distance(p,q)>18)&&!blocked(...p));
    if(camp)G.sys.enemies.spawnAt('gloomkin_scrapper',camp[0]+origin.x,camp[1]+origin.z,1);
    emit('area:entered',{id:'real_berkeley',name:'Berkeley',subtitle:'California',first:true});
    update();
  }
  const eye={position:new T.Vector3()};
  function update(){
    const [x,z]=toLocal();
    root.visible=local(G.player.pos.x,G.player.pos.z);
    if(!root.visible)return;
    outer.follow(x,z);roads.follow(x,z,outer.revision);
    eye.position.copy(G.three.camera.position).sub(origin);showGround(eye,true);
  }
  let campus;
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
    roads.draw(line);
    ctx.restore();
  }
  function mini(ctx,S,ppm,yaw){draw(ctx,S,S,ppm,yaw+Math.PI)}
  function map(body,close){
    body.innerHTML='<div class="map"><div class="map-view"><canvas width="900" height="900" style="width:100%;height:100%;object-fit:contain"></canvas></div><div class="map-side scroll"><input type="search" aria-label="Find a place" placeholder="Find a place" style="width:100%;padding:10px;font-size:16px"><div class="map-info"></div><small>OpenFreeMap · © OpenMapTiles · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · USGS 3DEP · Mapzen</small></div></div>';
    const canvas=body.querySelector('canvas'),ctx=canvas.getContext('2d'),input=body.querySelector('input'),results=body.querySelector('.map-info');
    const [x,z]=toLocal();
    draw(ctx,900,900,1,0);
    ctx.fillStyle='#0c485f';ctx.beginPath();ctx.arc(450,450,8,0,2*Math.PI);ctx.fill();
    const names=mapped.concat(roads.names()).sort((a,b)=>Math.hypot(a[1]-x,a[2]-z)-Math.hypot(b[1]-x,b[2]-z));
    const seen=new Set(),labels=[];
    for(const [name,a,b] of names){
      if(Math.abs(a-x)>370||Math.abs(b-z)>420||labels.some(p=>Math.abs(p[0]-a)<150&&Math.abs(p[1]-b)<32))continue;
      labels.push([a,b]);ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.strokeStyle='#fff5cc';ctx.lineWidth=4;
      ctx.strokeText(name,450+a-x,450+b-z,148);ctx.fillText(name,450+a-x,450+b-z,148);
    }
    input.oninput=()=>{
      results.replaceChildren();seen.clear();
      for(const [name,a,b] of names){
        if(seen.has(name)||!name.toLowerCase().includes(input.value.toLowerCase().trim()))continue;
        seen.add(name);
        const btn=document.createElement('button');btn.className='btn';btn.textContent=name;
        btn.onclick=()=>{close();travel(a,b)};results.append(btn);if(seen.size===24)break;
      }
    };
    input.oninput();
  }
  const api={respawn:()=>travel(...spawn),activate,enter,update,mini,map};
  return api;
}

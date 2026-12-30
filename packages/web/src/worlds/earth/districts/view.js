import {climate} from '../geography/climate.js';
import {neighborhood} from './neighborhood.js';
import {arrivals} from './arrivals.js';
import '../../../audio/song.js';
import { createDistrict } from './district.js';
import { loadHero } from '../../../characters/player.js';
import { G } from '../../../core.js';
import * as T from 'three';
import { createLook } from '../../../characters/look/render.js';
import { VILLAGE, PAPER, LANTERN } from '../../../characters/look/palette.js';
import { createSky } from '../../../rendering/environment/sky.js';
const $=id=>document.getElementById(id), V=T.Vector3, clamp=T.MathUtils.clamp;
const fetchAsset=async name=>{
  const res=await fetch('./'+name);
  if(!res.ok)throw Error('Could not load '+name);
  return name.endsWith('.bin') ? res.arrayBuffer():res.json();
};
window.addEventListener('error',e=>{
  $('status').hidden=false;
  $('status').textContent=e.message+' · '+e.filename?.split('/').pop()+' '+e.lineno;
});
async function start(){
const gl=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'}),world=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.17,1550);
gl.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.append(gl.domElement);
const look=createLook(gl,world,cam,{quality:'low',hour:16.6,region:'meadow',adaptive:false});
look.maxRatio=1.5;
// The campus spans several times the usual village viewing distance.
// PACK[11] is the atmospheric extinction coefficient in writePack.
look.mood=pack=>{pack[11]*=.4};
const sky=createSky(world,gl);
const survey=new T.Scene();survey.background=new T.Color('#071823');


const {lighting,frame,ground,blocked,city,outer,roads,showGround,list,points,styles,defaults,history,rebuild,lightWindows}=await createDistrict(world,gl,fetchAsset,()=>{dirty=true});
const weather=climate(frame),nature=neighborhood(frame,roads,ground,null,blocked,true);
const conditions=document.createElement('small');
document.querySelector('h1').after(conditions);
const visits=arrivals(frame,roads,list,points,(name,subtitle)=>{
  const title=$('arrival');
  title.textContent=name;
  title.dataset.region=subtitle;
  title.getAnimations().forEach(a=>a.cancel());
  title.animate([{opacity:0},{opacity:1,offset:.13},{opacity:1,offset:.76},{opacity:0}],4200);
});
let live=false,wx='',hour=16.6,playing=false,hero,jump=0,vy=0;
const query=new URLSearchParams(location.search);
if(['sorrel','niv','maren','tock'].includes(query.get('hero')))$('hero').value=query.get('hero');
const locations=list.filter(b=>b.name).map(b=>[b.name,b.x,b.z]);
function destinations(){
 const q=$('find').value.toLowerCase().trim(),seen=new Set();
 const choices=(frame.home?[...locations,...points,...roads.names()]:roads.names()).filter(([name])=>name.toLowerCase().includes(q));
 const view=$('destinations');view.replaceChildren();
 choices.sort((a,b)=>Math.hypot(a[1]-target.x,a[2]-target.z)-Math.hypot(b[1]-target.x,b[2]-target.z));
 for(const [name,x,z] of choices){
   if(seen.has(name))continue;
   seen.add(name);
   const btn=document.createElement('button');btn.textContent=name;
   btn.onclick=()=>{
     visits.announce(name,x,z);
     const building=frame.home&&list.find(b=>b.name===name);
     if(building){visit(building);$('play').click();return}
     for(let d=0;d<=120;d+=3)for(let j=0;j<12;j++){
       const a=x+Math.cos(j*Math.PI/6)*d,b=z+Math.sin(j*Math.PI/6)*d;
       if(blocked(a,b))continue;
       target.set(a,ground(a,b)+1.75,b);jump=vy=0;
       if(!playing){walking=true;$('play').click()}else{$('menu').click();}
       return;
     }
   };
   view.append(btn);if(seen.size===10)break;
 }
 if(!view.childElementCount)view.textContent='No nearby places found';
}
$('find').oninput=destinations;
$('back').hidden=location.protocol==='file:';

Object.assign(G.three,{scene:world,camera:cam,renderer:gl,canvas:gl.domElement});
function sync(){
 const pref=styles[list.indexOf(focus)];
 for(const key of Object.keys(defaults))$(key).value=pref[key];
 $('undo').disabled=!history.length;
}
function edit(all){
 const pref={design:$('design').value,tiles:$('tiles').value,pitch:+$('pitch').value};
 history.push(styles.slice());if(history.length>40)history.shift();
 styles.forEach((s,i)=>{if(all||list[i]===focus)styles[i]=pref});
 rebuild();setScan(false);sync();
 $('note').textContent=all?'Updated '+list.length+' buildings.':'Updated '+(focus.name||'this building')+'.';
}
for(const key of Object.keys(defaults))$(key).onchange=()=>edit(false);
$('apply').onclick=()=>edit(true);
$('undo').onclick=()=>{if(history.length){styles.splice(0,styles.length,...history.pop());rebuild();setScan(false);sync();$('note').textContent='Previous design restored.'}};

let focus=list[0],target=new V(),yaw=.62,pitch=.47,distance=144,walking=false,raw=false,scan,dirty=true;
const select=$('place'),keys=new Set();
for(const b of [...list].sort((a,b)=>a.name.localeCompare(b.name)))select.add(new Option(b.name||"Building "+(list.indexOf(b)+1),String(list.indexOf(b))));
function stats(){
 $('walk').textContent=walking?'Fly':'Walk';$('built').classList.toggle('active',!raw);$('raw').classList.toggle('active',raw);
 dirty=true;
}
function visit(b){
 if(!frame.home){frame.reset();roads.reset();outer.reset()}
 stopPlay();focus=b;sync();walking=false;select.value=String(list.indexOf(b));yaw=.62;pitch=b.profile?.29:.47;
 target.set(b.x,b.base+b.height*.44,b.z);
 const radius=Math.max(...b.rim[0].map(([x,z])=>Math.hypot(x-b.x,z-b.z)));
 distance=Math.max(70,b.height*1.95,radius*2.1)*(innerWidth<innerHeight?1.3:1);
 gl.shadowMap.needsUpdate=true;stats();
}
function walk(){
 if(walking){walking=false;target.y+=10;distance=85;pitch=.55;stats();return}
 // Approach long facades first. Check both normals for opposite winding.
 for(const door of (focus.doors||[]).sort((a,b)=>Number(!!b.primary)-Number(!!a.primary)||b.length-a.length)){
   for(const angle of [door.normal,door.normal+Math.PI]){
     const at=d=>[door.x+Math.sin(angle)*d,door.z+Math.cos(angle)*d];
     for(let d=1;d<=17;d+=2){
       const [x,z]=at(d);
       if(blocked(x,z)||x< -492||x>325||z< -430||z>340)break;
       if(d===17){
         yaw=angle;pitch=Math.atan2(ground(door.x,door.z)+Math.min(7,focus.height*.4)-ground(x,z)-1.75,d);
         target.set(x,ground(x,z)+1.75,z);walking=true;stats();return;
       }
     }
   }
 }
 for(let d=22;d<150;d+=2){
   const x=target.x+Math.sin(yaw)*d,z=target.z+Math.cos(yaw)*d;
   if(blocked(x,z)||x< -492||x>325||z< -430||z>340)continue;
   pitch=Math.atan2(target.y-ground(x,z)-1.75,d);
   target.set(x,ground(x,z)+1.75,z);walking=true;stats();return;
 }
}
function stopPlay(){
 playing=false;jump=vy=0;if(hero)hero.root.visible=false;
 document.body.classList.remove('playing','menu');$('dash').hidden=$('jump').hidden=true;$('play').textContent='Play';
}
function choose(){
 if(hero)hero.root.visible=false;
 G.player.heroId=$('hero').value;
 hero=loadHero(G.player.heroId);world.add(hero.root);
 hero.root.visible=true;hero.root.rotation.y=yaw+Math.PI;hero.setAnim('idle');
}
$('hero').onchange=()=>{if(playing)choose();$('hero').blur()};
$('play').onclick=()=>{
 if(playing){visit(focus);return}
 setScan(false);if(!walking)walk();if(!walking)return;
 beginPlay();
};
function beginPlay(){
 choose();playing=true;

 pitch=frame.home?.025:.2;document.body.classList.add('playing');$('menu').setAttribute('aria-expanded','false');
 $('dash').hidden=$('jump').hidden=false;$('play').textContent='Build';$('play').blur();
 stats();
};
let pending;
async function setScan(on){
 if(on)stopPlay();raw=on;
 if(raw&&!scan){
  $('status').hidden=false;$('status').textContent='Reading sampled returns…';
  try{
   pending??=fetchAsset('scan.bin');
   const a=new Int16Array(await pending),xyz=new Float32Array(a.length),rgb=new Float32Array(a.length);
   for(let i=0;i<a.length;i+=3){
    const x=a[i]/10,y=a[i+1]/10,z=a[i+2]/10;
    xyz[i]=x;xyz[i+1]=y;xyz[i+2]=z;
    const h=clamp((y-ground(x,z))/50,0,1);rgb[i]=.08+.92*h;rgb[i+1]=.56+.22*h;rgb[i+2]=1-h*.7;
   }
   if(!scan){
    const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(xyz,3));geom.setAttribute('color',new T.BufferAttribute(rgb,3));
    scan=new T.Points(geom,new T.PointsMaterial({size:.86,vertexColors:true}));survey.add(scan);
   }
   $('status').hidden=true;
  }catch{pending=null;raw=false;$('status').textContent='Scan unavailable';setTimeout(()=>$('status').hidden=true,2500)}
 }
 city.visible=!raw;if(scan)scan.visible=raw;stats();
}
$('raw').onclick=()=>setScan(true);$('built').onclick=()=>setScan(false);$('walk').onclick=()=>{stopPlay();walk()};
$('home').onclick=()=>{visit(list[0]);setScan(false)};select.onchange=()=>{visit(list[+select.value]);select.blur()};
const canvas=gl.domElement;let drag,tap;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
canvas.onpointermove=e=>{
 if(!drag)return;
 yaw-=(e.clientX-drag[0])*.006;
 pitch=clamp(pitch+(e.clientY-drag[1])*(walking?-.006:.006),walking?-1.3:.05,1.5);
 drag=[e.clientX,e.clientY];dirty=true;
};
canvas.onlostpointercapture=()=>drag=null;
canvas.onwheel=e=>{e.preventDefault();distance=clamp(distance*Math.exp(e.deltaY*.001),10,680);dirty=true};
for(const el of document.querySelectorAll('[data-key]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.key)};
 el.onlostpointercapture=()=>keys.delete(el.dataset.key);
}
$('menu').setAttribute('aria-keyshortcuts','I');
$('menu').title='Menu (I)';
$('menu').onclick=()=>{
 const open=document.body.classList.toggle('menu');
 $('menu').setAttribute('aria-expanded',String(open));
 keys.clear();if(open)destinations();
 $('menu').blur();
};
window.onkeydown=e=>{
 if(playing&&e.key==='Escape'){if(!e.repeat&&document.body.classList.contains('menu'))$('menu').click();return}
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(playing&&e.code==='KeyI'&&!e.shiftKey&&!e.target.closest('input,textarea,select,[contenteditable=true]')){
   if(!e.repeat)$('menu').click();
   return;
 }
 if(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'||document.body.classList.contains('menu'))return;
 if(playing&&e.shiftKey)keys.add('shift');
 if(playing&&['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','Shift',' '].includes(e.key))e.preventDefault();
 keys.add(e.key.toLowerCase())};
window.onkeyup=e=>{keys.delete(e.key.toLowerCase());if(!e.shiftKey)keys.delete('shift')};window.onblur=()=>keys.clear();
function resize(){look.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true}
$('sun').onclick=()=>{
  if(!live&&hour===16.6){
    live=true;nextPulse=0;wx='';$('sun').textContent='Local';dirty=true;return;
  }
  hour=live?19.2:hour===19.2?0:hour===0?11:16.6;
  live=false;look.setWeather('clear',true);
  $('sun').textContent=hour===0?'Moonlight':hour===11?'Day':hour===16.6?'Golden':'Dusk';
  lightWindows.color.set(LANTERN).multiplyScalar(hour===0||hour===19.2?2.2:hour===11?.75:1.4);
  look.setTimeOfDay(hour);dirty=true;
};
window.addEventListener('error',e=>{if(e.message){$('status').textContent=e.message;$('status').hidden=false}});
window.onresize=resize;resize();visit(focus);let last=0,nextPulse=0;
function tick(ms){
 const dt=Math.min(.12,(ms-last)/1000);last=ms;
 if(playing&&document.body.classList.contains('menu')){requestAnimationFrame(tick);return}
 const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
 const r=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const sprint=keys.has('shift'),speed=playing?(sprint?8.8:6):walking?6:90;
 const prevX=target.x,prevZ=target.z;
 if(f||r){
  const step=dt*speed/Math.max(1,Math.hypot(f,r));
  const x=target.x+step*(r*Math.cos(yaw)-f*Math.sin(yaw)),z=target.z-step*(f*Math.cos(yaw)+r*Math.sin(yaw));
  if(!walking||!blocked(x,target.z))target.x=x;
  if(!walking||!blocked(target.x,z))target.z=z;
  dirty=true;
 }
 const moved=Math.hypot(target.x-prevX,target.z-prevZ);
 if(!raw&&(dirty||playing||ms>=nextPulse)){
   if(ms>=nextPulse){
     nextPulse=ms+2000;
     if(location.protocol!=='file:'){
       weather.follow(target.x,target.z);nature.follow(target.x,target.z);
       const bird=nature.birds?.[0]?.preferred_common_name;
       const text=(weather.label||'Checking forecast…')+(bird?' · Local sighting · '+bird+' (iNaturalist)':'');
       if(conditions.textContent!==text)conditions.textContent=text;
       if(live){
         const h=weather.time().h,sky=weather.weather||'clear';
         if(Math.abs(hour-h)>.015||wx!==sky){
           hour=h;wx=sky;look.setTimeOfDay(h);look.setWeather(sky,true);
           lightWindows.color.set(LANTERN).multiplyScalar(h<6||h>=18?2.2:.75);dirty=true;
         }
       }
     }
   }
   outer.follow(target.x,target.z);
   roads.follow(target.x,target.z,outer.revision);
   const survey=roads.survey;
   const surface=outer.material(target.x,target.z,Math.hypot(ground(target.x+4,target.z)-ground(target.x,target.z),ground(target.x,target.z+4)-ground(target.x,target.z))/4);
   if(!frame.home){
     const label=(survey.matched?survey.matched+' surveyed buildings'+(survey.facades?' · '+survey.facades+' mapped façades':''):survey.tagged?survey.tagged+' buildings with local records':survey.message==='Checking 3D coverage'?survey.message:survey.problem?'Retrying map · '+survey.problem:survey.blocks?'Map outlines · '+survey.blocks+' blocks':'Loading map…')+' · '+surface+' · ';
     if($('coverage').textContent!==label)$('coverage').textContent=label;
   }
 }
 if(walking||moved||!frame.home)target.y=ground(target.x,target.z)+(walking?1.75:frame.home?focus.height*.44:aimHeight);
 if(playing){
   if(keys.has(' ')&&jump===0)vy=7;
   vy-=dt*19;jump=Math.max(0,jump+vy*dt);if(!jump)vy=0;
   visits.follow(target.x,target.z);
   G.time.now+=dt;G.time.frame++;G.time.dt=dt;
   hero.root.position.copy(target);hero.root.position.y+=jump-1.75;
   Object.assign(G.player.pos,{x:target.x,y:hero.root.position.y,z:target.z});
   if(f||r){
     const angle=yaw+Math.atan2(r,-f)-hero.root.rotation.y;
     hero.root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-18*dt));
   }
   const anim=jump?(vy>0?'jump':'fall'):moved?(sprint?'sprint':'run'):'idle';
   if(hero.anim!==anim)hero.setAnim(anim);
   hero.update(dt,moved?speed/8.8:0);
   dirty=true;
 }
 if(dirty){
  const dir=new V(Math.sin(yaw)*Math.cos(pitch),walking?-Math.sin(pitch):Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  if(playing){
    const aim=target.clone();aim.y+=jump-.62;
    const angle=clamp(pitch,-.05,.9);
    dir.set(Math.sin(yaw)*Math.cos(angle),Math.sin(angle),Math.cos(yaw)*Math.cos(angle));
    let back=.6;
    for(;back<5;back+=.25)if(blocked(aim.x+dir.x*back,aim.z+dir.z*back))break;
    cam.position.copy(aim).addScaledVector(dir,back-.25);cam.lookAt(aim);
  }else if(walking){cam.position.copy(target);cam.lookAt(target.clone().sub(dir))}
  else{cam.position.copy(target).addScaledVector(dir,distance);cam.lookAt(target)}
  if(raw){cam.far=1550;cam.updateProjectionMatrix();gl.render(survey,cam)}
  else{
    showGround(cam,walking);cam.updateMatrixWorld();look.followTarget(target);
    lighting.follow(city,target.x,target.z,roads.generation,look.time.window);
    sky.update(0,{time:look.time,weather:look.time.weather,flash:0,relit:0,wind:0});
    cam.far=raw?1550:playing?350:1550;cam.updateProjectionMatrix();
    look.render(playing?dt:0);
  }
  dirty=roads.pending;
 }
 requestAnimationFrame(tick);
}
$('status').hidden=true;
const lat=Number(query.get('lat')),lon=Number(query.get('lon'));
const aimHeight=clamp(Number(query.get('height'))||16,3,200);
if(query.has('lat')&&query.has('lon')&&Math.abs(lat)<=85&&Math.abs(lon)<=180&&Math.hypot(...frame.position(lat,lon))>2500){
  frame.center(lat,lon,6000,6000);
  look.mood=pack=>{pack[11]*=.24};
  target.set(6000,aimHeight,6000);distance=clamp(Number(query.get('distance'))||130,30,680);
  pitch=.28;dirty=true;
  for(const el of [select,document.querySelector('details'),$('raw'),$('walk'),$('home')])el.style.display='none';
  document.querySelector('h1').textContent=query.get('place')?.slice(0,60)||'Real World';
  const overview=()=>{stopPlay();walking=false;target.set(6000,aimHeight,6000);pitch=.28;yaw=.62;dirty=true};
  $('play').onclick=()=>{
    if(playing){overview();return}
    if(walking){beginPlay();$('play').textContent='Overview';return}
    const [x,z]=roads.nearestRoad(target.x,target.z,120)||[target.x,target.z];
    yaw=Math.atan2(x-target.x,z-target.z);
    target.set(x,ground(x,z)+1.75,z);walking=true;
    beginPlay();$('play').textContent='Overview';
  };
}else{
  const named=query.get('building');
  const destination=named&&list.find(b=>b.name===named);
  if(destination){visit(destination);visits.announce(destination.name,destination.x,destination.z)}
  $('coverage').textContent=list.length+' surveyed campus buildings · ';
  // Optional facade study links use the same scene, with a wider view than play.
  const door=destination?.doors?.find(d=>d.primary);
  if(['front','entry'].includes(query.get('view'))&&door){
    const tower=destination.name==='The Campanile (Sather Tower)';
    const grade=ground(door.x,door.z);
    const height=tower?destination.height:destination.eave-grade;
    target.set(door.x,grade+height*(tower?.84:.52),door.z);
    yaw=door.normal+(tower?.40:.13);
    pitch=tower?.12:.045;
    distance=tower?46:Math.max(19,height*1.46,destination.name==='Doe Memorial Library'?40:26);
    if(destination.name==='C V Starr East Asian Library'){
      // Optional fixed Starr sightlines in the existing low-power Builder.
      // Render the actual wing in place of the street section. No player,
      // interaction handlers, door activation or automatic route traversal.
      const study=new Map([
        ['outside',[.13,1.56,3,0,1.53,-4]],
        ['open',[.13,1.56,3,0,1.53,-4]],
        ['outward',[.48,1.6,-4.8,0,1.4,2]],
        ['lobby',[1.45,1.6,-3.1,3.52,1.32,-12]],
        ['up',[2.37,1.57,-17.7,4.53,4.12,-23.5]],
        ['down',[4.62,6.96,-30.08,4.31,1.32,-22.5]],
        ['opposite',[6.89,1.62,-13.45,3.69,-.54,-10.79]],
        ['lifts',[2,1.56,-34.55,7.85,1.57,-34.55]],
        ['court',[4.7,-2.9,4,.25,-2.75,.1]],
        ['stair',[6.42,-2.94,8.25,-2.65,.33,8.2]]
      ]).get(query.get('starr'));
      if(study){
        const [{libraryWing},solids]=await Promise.all([import('./libraryWing.js'),import('../../../mechanics/climb/solids.js')]);
        const nx=Math.sin(door.normal),nz=Math.cos(door.normal);
        const site=(u,v=0)=>[door.x+nx*u-nz*v,door.z+nz*u+nx*v];
        const room=libraryWing(11,new V(),door.y,site,door.normal-Math.PI/2,{T,...solids});
        world.add(room.group);
        door.showSection(false);
        // Pose the same authored leaves at the other end of their travel.
        if(query.get('starr')==='open')door.setEntranceProgress(1);
        const position=(x,y,z)=>{const [a,b]=site(z,-x);return new V(a,door.y+y,b)};
        const eye=position(...study.slice(0,3));
        target.copy(position(...study.slice(3)));
        eye.sub(target);distance=eye.length();pitch=Math.asin(eye.y/distance);yaw=Math.atan2(eye.x,eye.z);
        $('coverage').textContent=room.group.userData.revision+' · '+query.get('starr')+' · ';
      }else if(query.get('view')==='entry'){
        target.set(-191.25,-1.9,-167.4);yaw=1.855;pitch=.16;distance=21;
      }else{
        target.set(-210,1.2,-159);yaw=.84;pitch=.055;distance=42;
      }
    }
    dirty=true;
  }else $('play').click();
}
tick(0);
}
start().catch(e=>{$('status').hidden=false;$('status').textContent=e.message||'Asset failed: '+(e.target?.src||'unknown').slice(0,120);console.error(e)});

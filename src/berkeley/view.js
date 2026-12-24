import { landscape } from './landscape.js';
import { terrain } from './terrain.js';
import { roofBuilder } from './roofs.js';
import { loadHero } from '../player.js';
import { G } from '../core.js';
import * as T from 'three';
import { createLook } from '../anime/look/render.js';
import { VILLAGE, PAPER, LANTERN } from '../anime/look/palette.js';
import { createSky } from '../anime/env/sky.js';
const $=id=>document.getElementById(id), V=T.Vector3, clamp=T.MathUtils.clamp;
const fetchAsset=async name=>{
  const res=await fetch('./'+name);
  if(!res.ok)throw Error('Could not load '+name);
  return name.endsWith('.bin') ? res.arrayBuffer():res.json();
};
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
async function start(){
const data=await fetchAsset('model.json'), DEM=new Int16Array(decode(data.floor));
function surveyed(x,z){
  const u=clamp((x+510)/5,0,169.999),v=clamp((z+445)/5,0,159.999);
  const a=Math.floor(u),b=Math.floor(v),i=b*171+a;
  return .1*((1-v+b)*((1-u+a)*DEM[i]+(u-a)*DEM[i+1])+(v-b)*((1-u+a)*DEM[i+171]+(u-a)*DEM[i+172]));
}
const gl=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'}),world=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.17,1550);
gl.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.append(gl.domElement);
const outer=terrain(world,surveyed,()=>{dirty=true},$('terrain'));
const ground=outer.height;
const city=new T.Group();world.add(city);
const look=createLook(gl,world,cam,{quality:'low',hour:16.6,region:'meadow',adaptive:false});
look.maxRatio=1.5;
// The campus spans several times the usual village viewing distance.
// PACK[11] is the atmospheric extinction coefficient in writePack.
look.mood=pack=>{pack[11]*=.4};
const sky=createSky(world,gl);
const survey=new T.Scene();survey.background=new T.Color('#071823');

const frames=[VILLAGE.roof[0],VILLAGE.roof2[0],VILLAGE.roof3[0],'#bf6456'];
const wood='#704459',dark='#423351',gold=VILLAGE.brass[0];
const lightWindows=new T.MeshBasicMaterial({color:LANTERN,fog:true});
let hour=16.6;
let seed=103;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const colors=new Map();function color(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
const bins=new Map();
function group(x,z){
  const id=Math.floor(x/115)+','+Math.floor(z/115);
  if(!bins.has(id))bins.set(id,{v:[],c:[],boxes:[],lights:[],trim:[]});
  return bins.get(id);
}
let g=group(0,0);
function tri(a,b,c,t){
  g.v.push(...a,...b,...c);const {r,g:y,b:z}=color(t);
  for(let i=0;i<3;i++)g.c.push(r,y,z);
}
function quad(a,b,c,d,t){tri(a,b,c,t);tri(a,c,d,t)}
function box(x,y,z,w,h,d,yaw,t){(t===LANTERN?g.lights:Math.min(w,h,d)<.2?g.trim:g.boxes).push([x,y,z,w,h,d,yaw,t])}
for(const [width,path] of data.paths){
  if(width)continue;
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[x,z]=path[i],l=Math.hypot(x-a,z-b);
    if(l<.1||l>370)continue;
    const dx=(x-a)/l,dz=(z-b)/l,w=(width||4)/2;
    const point=(s,o)=>{const u=a+dx*s+dz*o,v=b+dz*s-dx*o;return [u,ground(u,v)+.11+(width>=5?.03:0),v]};
    for(let j=0;j<l;j+=3){
      const k=Math.min(j+3,l)+.15;g=group(a+j*dx,b+j*dz);
      quad(point(j-.15,w),point(k,w),point(k,-w),point(j-.15,-w),width===0?'#479499':width>=5?'#a28b96':'#e4be87');
    }
  }
}
const roofs=await roofBuilder(fetchAsset,inside);
const architecture=new T.Group();city.add(architecture);
const defaults={design:'auto',tiles:'',pitch:100};
let styles=data.buildings.map(()=>defaults);
const history=[];
const list=data.buildings.sort((a,b)=>b.height-a.height);
function buildings(){
let i=0;
for(const b of list){
  b.doors=[];
  const pref=styles[i++];
  seed=103+i*7919;
  const mode=pref.design==='auto'?(i%7===0?'spire':'guild'):pref.design;
  g=group(b.x,b.z);
  const {points:q,faces:f,rim,eave,base}=b;
  const rise=eave-base, tall=rise>30, levels=Math.max(1,Math.round(rise/3.85));
  const guild=rise>14 && b.pitched,style=Math.floor(rand()*4);
  const coat=b.profile?PAPER:tall?'#b5c4d5':guild?'#ffdfa5':[VILLAGE.plaster[0],'#ffd1a4','#f3e5cf','#eaa881'][style];
  const tile=pref.tiles||(b.profile?'#337b96':tall?'#515785':frames[style]),trim=PAPER;
  const frame=tall?'#494569':guild?wood:'#795369';
  const cap=b.profile?Math.max(b.profile[3]+3,Math.min(...q.filter((_,i)=>i%3===1))):eave;
  const point=i=>[q[3*i],mode==='scan'?q[3*i+1]:cap,q[3*i+2]];
  if(mode!=='scan')roofs.fit(b,cap,tile,mode,pref.pitch/100);
  for(let i=0;i<f.length;i+=3)tri(point(f[i]),point(f[i+1]),point(f[i+2]),tile);
  // Connect each measured roof perimeter sample down to a continuous facade.
  let offset=0,segment=0;
  for(const ring of rim){
    const lengths=ring.map(([x,z],i)=>Math.hypot(x-ring[(i+1)%ring.length][0],z-ring[(i+1)%ring.length][1]));
    const count=b.segments.slice(segment,segment+ring.length),end=offset+count.reduce((s,n)=>s+n,0),start=offset;
    segment+=ring.length;
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=lengths[i],yaw=-Math.atan2(v-z,u-x);
      if(!l){offset+=count[i];return}
      let wall=Infinity;
      for(let j=0;j<count[i];j++,offset++){
        const a=point(offset),c=point(offset+1===end?start:offset+1);
        quad(a,c,[c[0],base-9,c[2]],[a[0],base-9,a[2]],coat);
        wall=Math.min(wall,a[1],c[1]);
      }
      const height=Math.min(eave,wall)-base;
      const at=(d,y,w,h,t,depth=.26)=>box(x+(u-x)*d/l,y,z+(v-z)*d/l,w,h,depth,yaw,t);
      // Eaves, recessed shadow line and painted molding follow the measured ring.
      at(l/2,wall-.14,l+.45,.36,tile,.98);
      at(l/2,wall-.47,l+.33,.29,frame,.72);
      at(l/2,wall-.66,l+.28,.13,gold,.76);
      at(l/2,base+.28,l,.76,'#9a8191',.51);
      if(l>3){
        at(0,(base+wall)/2,.36,wall-base+.1,frame,.49);
        at(l,(base+wall)/2,.36,wall-base+.1,frame,.49);
      }
      if(height<2||l<1.4)return;
      if(b.profile){
        // A slender masonry structure has vertical piers instead of repeated floor bands.
        const split=b.profile[3],span=Math.max(1,wall-split);
        at(l/2,split,l+.8,.9,tile,1.3);
        at(l/2,split-.61,l+.65,.28,gold,1.15);
        at(l/2,split-1.25,l+.4,.94,trim,.71);
        at(l/2,split-2,l+.55,.44,frame,.88);
        at(l/2,wall-.95,l+.72,.23,gold,.95);
        at(l/2,base+5,l+.48,.55,tile,.96);
        at(l/2,base+5.35,l+.26,.16,gold,.88);
        if(l>5){
          for(const d of [l*.2,l*.8]){
            at(d,split-9,1.14,11,'#ad314a',.64);
            at(d,split-14.25,1.2,.29,gold,.69);
            at(d,split-6,.52,.9,LANTERN,.68);
          }
        }
        at(l/2,wall-.65,l+.5,.45,trim,.86);
        const bays=Math.max(1,Math.round(l/3.4));
        for(let j=0;j<bays;j++){
          const pos=l*(j+.5)/bays;
          at(pos,split+span*.5,l/bays*.69,span*.75,dark,.39);
          at(pos,split+span*.5,l/bays*.43,span*.66,'#516599',.44);
          at(pos,split+span*.42,.13,span*.52,gold,.52);
          at(pos,split+span*.72,.6,.72,LANTERN,.52);
          at(pos,(base+split)/2,Math.min(.46,l/bays*.25),(split-base)*.92,'#ebe3cd',.36);
        }
        return;
      }
      const cols=Math.max(1,Math.floor(l/(tall?2.7:3.55))),step=l/cols;
      // Broad fronts get a covered entrance. A repeatable bay module chooses
      // between buttresses, timber framing, ribbon windows and hanging flags.
      const entry=l>13 && l>=Math.max(...lengths)*.78 && ring===rim[0];
      if(entry){
        (b.doors??=[]).push({x:(x+u)/2,z:(z+v)/2,normal:Math.atan2(v-z,x-u),length:l});
        const d=l*.5, y=ground((x+u)/2,(z+v)/2);
        at(d,y+1.84,4.35,3.8,frame,.94);
        at(d,y+1.68,3.3,3.46,dark,1.05);
        at(d,y+1.7,.13,3.35,gold,1.17);
        at(d,y+3.98,5.8,.46,tile,3.2);
        if(mode!=='scan')roofs.put('roof_porch',(x+u)/2,y+4.06,(z+v)/2,yaw,1.78,.92,1.35,tile);
        at(d,y+3.72,5.9,.14,gold,3.26);
        for(const a of [-1,1]){
          at(d+a*2.4,y+1.84,.43,3.72,trim,2.25);
          at(d+a*1.92,y+2.58,.38,.68,LANTERN,1.3);
        }
        for(let n=0;n<3;n++)at(d,y+.09*n,6.3-n*.4,.14,'#c1abc1',4.9-n*.79);
      }
      if(!tall && l>5)for(let k=1;k<cols;k+=guild?1:2)at(step*k,base+height/2,.18,height,frame,.43);
      for(let j=0;j<levels;j++){
        const y=base+(j+.53)*rise/levels;
        if(y>wall-1.25)break;
        if(j>0){
          at(l/2,y-1.72,l+.12,tall?.53:.24,tall?frame:wood,.43);
          if(guild||tall)at(l/2,y-1.47,l+.23,.13,trim,.57);
        }
        for(let k=0;k<cols;k++){
          const pos=step*(k+.5),w=Math.min(step*(tall?.76:.53),2.6);
          if(entry && !j && Math.abs(pos-l/2)<3)continue;
          const glass=rand()<.18?LANTERN:rand()<.5?'#465985':'#527ca1';
          at(pos,y,w+.24,2.18,dark,.29);
          at(pos,y,w,1.93,glass,.34);
          at(pos,y+.27,w,.1,trim,.41);
          if(!tall){
            at(pos,y,.105,1.96,frame,.39);
            at(pos,y-1.08,w+.48,.21,trim,.67);
            at(pos,y+1.12,w+.53,.24,tile,.81);
            if(j===1 && k%4===1 && l>8){
              at(pos,y-1.19,w+.36,.46,wood,.92);
              at(pos,y-.91,w+.32,.32,'#6a983f',.85);
            }
          }
        }
      }
    });
  }
}
roofs.flush(architecture);
}
const showGround=landscape(city,data,surveyed,roofs,rand);
const m=new T.MeshToonMaterial({side:T.DoubleSide,vertexColors:true}),paint=new T.MeshToonMaterial();
const cube=new T.BoxGeometry(),dummy=new T.Object3D();
function bake(parent){
function add(mesh){mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)}
for(const batch of bins.values()){
  if(batch.v.length){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(batch.v,3));geo.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));geo.computeVertexNormals();add(new T.Mesh(geo,m));
  }
  for(const [rows,geom] of [[batch.boxes,cube],[batch.trim,cube],[batch.lights,cube]]){
    if(!rows.length)continue;
    const mesh=new T.InstancedMesh(geom,rows===batch.lights?lightWindows:paint,rows.length);
    rows.forEach(([x,y,z,w,h,d,r,c],i)=>{dummy.position.set(x,y,z);dummy.rotation.y=r;dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(rows!==batch.lights)mesh.setColorAt(i,color(c))});
    add(mesh);
  }
}
bins.clear();
}
bake(city);
function rebuild(){
  for(const mesh of architecture.children){
    if(mesh.isInstancedMesh)mesh.dispose();
    else mesh.geometry.dispose();
  }
  architecture.clear();buildings();bake(architecture);
  gl.shadowMap.needsUpdate=true;
}
rebuild();
let playing=false,hero,jump=0,vy=0,travel=0;
Object.assign(G.three,{scene:world,camera:cam,renderer:gl,canvas:gl.domElement});
function sync(){
 const pref=styles[list.indexOf(focus)];
 for(const key of Object.keys(defaults))$(key).value=pref[key];
 $('undo').disabled=!history.length;
}
function edit(all){
 const pref={design:$('design').value,tiles:$('tiles').value,pitch:+$('pitch').value};
 history.push(styles);if(history.length>40)history.shift();
 styles=styles.map((s,i)=>all||list[i]===focus?pref:s);
 rebuild();setScan(false);sync();
 $('note').textContent=all?'Updated '+list.length+' buildings.':'Updated '+(focus.name||'this building')+'.';
}
for(const key of Object.keys(defaults))$(key).onchange=()=>edit(false);
$('apply').onclick=()=>edit(true);
$('undo').onclick=()=>{if(history.length){styles=history.pop();rebuild();setScan(false);sync();$('note').textContent='Previous design restored.'}};

let focus=list[0],target=new V(),yaw=.62,pitch=.47,distance=144,walking=false,raw=false,scan,dirty=true;
const select=$('place'),keys=new Set();
for(const b of [...list].sort((a,b)=>a.name.localeCompare(b.name)))select.add(new Option(b.name||"Building "+(list.indexOf(b)+1),String(list.indexOf(b))));
function stats(){
 $('stats').textContent=raw?'459,010 sampled returns · 2021 survey':focus.name?'≈ '+focus.height+' m tall · '+focus.n.toLocaleString()+' roof cells':'Campus survey';
 $('walk').textContent=walking?'Fly':'Walk';$('built').classList.toggle('active',!raw);$('raw').classList.toggle('active',raw);
 dirty=true;
}
function visit(b){
 stopPlay();focus=b;sync();walking=false;select.value=String(list.indexOf(b));yaw=.62;pitch=b.profile?.29:.47;
 target.set(b.x,b.base+b.height*.44,b.z);
 const radius=Math.max(...b.rim[0].map(([x,z])=>Math.hypot(x-b.x,z-b.z)));
 distance=Math.max(70,b.height*1.95,radius*2.1)*(innerWidth<innerHeight?1.3:1);
 gl.shadowMap.needsUpdate=true;stats();
}
function inside(x,z,r){
 let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){
   const [a,b]=r[i],[u,v]=r[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;
 }return c;
}
const blocked=(x,z)=>list.some(b=>inside(x,z,b.rim[0])&&!b.rim.slice(1).some(r=>inside(x,z,r)));
function walk(){
 if(walking){walking=false;target.y+=10;distance=85;pitch=.55;stats();return}
 // Approach long facades first. Check both normals for opposite winding.
 for(const door of (focus.doors||[]).sort((a,b)=>b.length-a.length)){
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
 document.body.classList.remove('playing');$('speed').textContent='';$('dash').hidden=$('jump').hidden=true;$('play').textContent='Play';
 $('hint').textContent='Drag to look · Scroll to zoom · WASD to move';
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
 choose();playing=true;pitch=.2;document.body.classList.add('playing');
 $('dash').hidden=$('jump').hidden=false;$('play').textContent='Build';$('play').blur();
 $('hint').textContent='WASD · Shift to sprint · Drag to turn · Space to jump';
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
const canvas=gl.domElement;let drag;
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
window.onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(!playing&&(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'))return;
 if(playing&&e.shiftKey)keys.add('shift');
 if(playing&&['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','Shift',' '].includes(e.key))e.preventDefault();
 keys.add(e.key.toLowerCase())};
window.onkeyup=e=>{keys.delete(e.key.toLowerCase());if(!e.shiftKey)keys.delete('shift')};window.onblur=()=>keys.clear();
function resize(){look.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true}
$('sun').onclick=()=>{
  hour=hour===16.6?19.2:hour===19.2?11:16.6;
  $('sun').textContent=hour===11?'Day':hour===16.6?'Golden':'Dusk';
  lightWindows.color.set(LANTERN).multiplyScalar(hour===19.2?2.2:hour===11?.75:1.4);
  look.setTimeOfDay(hour);dirty=true;
};
window.addEventListener('error',e=>{if(e.message){$('status').textContent=e.message;$('status').hidden=false}});
window.onresize=resize;resize();visit(focus);let last=0;
function tick(ms){
 const dt=Math.min(.12,(ms-last)/1000);last=ms;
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
 if(!raw&&(dirty||playing))outer.follow(target.x,target.z);
 if(walking||moved)target.y=ground(target.x,target.z)+(walking?1.75:focus.height*.44);
 if(playing){
   travel+=moved;
   const state=jump?'Jump':moved?(sprint?'Sprint':'Run'):f||r?'Wall · turn or strafe':'Idle';
   const readout=state+' · '+Math.round(travel)+' m  |  ';
   if($('speed').textContent!==readout)$('speed').textContent=readout;
   if(keys.has(' ')&&jump===0)vy=7;
   vy-=dt*19;jump=Math.max(0,jump+vy*dt);if(!jump)vy=0;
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
    sky.update(0,{time:look.time,weather:look.time.weather,flash:0,relit:0,wind:0});
    cam.far=raw?1550:playing?350:1550;cam.updateProjectionMatrix();
    look.render(playing?dt:0);
  }
  dirty=false;
 }
 requestAnimationFrame(tick);
}
$('status').hidden=true;tick(0);
}
start().catch(e=>{$('status').textContent=e.message;console.error(e)});

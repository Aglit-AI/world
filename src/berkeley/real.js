import {developerMap,recordCost} from '../quality/index.js';
import {detailHistory} from './coverage.js';
import {asset,preload} from './surveyAssets.js';
export {preload};
import {bigC} from './charterHill.js';
import {campusPets} from './campusPets.js';
import {stamp} from '../passport.js';
import {parks} from './parks.js';
import {getLook} from '../anime/env/stage.js';
import {realWildlife} from './wildContacts.js';
import {towerPeregrines} from './wildlifeModels.js';
import {students} from './students.js';
import {residents} from './residents.js';
import {starlight} from './starlight.js';
import {landforms} from './landforms.js';
import {arrivals} from './arrivals.js';
import {neighborhood} from './neighborhood.js';
import {atlas,locationKey,savedPosition} from './atlas.js';
import {authored} from './search.js';
import {gladeStart} from './projection.js';
import {horizon} from './skyline.js';
// A separate region on the existing World scene. Reuse the current character,
// camera, combat, NPCs and input. The campaign keeps its own coordinates.
import {transit} from './transit.js';
import { climate } from './climate.js';
import * as T from 'three';
import { G, TERRAIN, emit } from '../core.js';
import { createDistrict } from './district.js';

const origin=new T.Vector3(30000,96,30000);
const local=(x,z)=>Math.abs(x)>14000||Math.abs(z)>14000;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Keep one static district per renderer. The streamed tiles and live services
// are reset when returning to Dwamptopia. Reopening the map shares pending work.
let ready;
export function prepare(start){
  return ready??=build(start).catch(err=>{ready=null;throw err});
}
async function build(coordinates){
  await preload();
  const root=new T.Group();root.position.copy(origin);
  const district=await createDistrict(root,G.three.renderer,asset,()=>{},origin);
  const {frame,roads,outer,blocked,list,points,paths,showGround}=district;
  const creek=district.city.userData.creek;
  function ground(x,z,treads=false){
    const base=district.ground(x,z,treads);
    return frame.home&&x>=-510&&x<=340&&z>=-445&&z<=355?base+creek.lift(x,z):base;
  }
  function fishingWater(x,z){
    x-=origin.x;z-=origin.z;
    const home=frame.home&&x>=-510&&x<=340&&z>=-445&&z<=355;
    if(home&&creek.lift(x,z))return null;
    const kind=home&&creek.wet(x,z)?'stream':roads.fishingWater(x,z);
    if(!kind)return null;
    return {kind,y:origin.y+district.ground(x,z)+.035,depth:kind==='stream'?.78:2};
  }

  const pets=campusPets(district.city,ground);
  const scenery=landforms(root,roads,ground);
  const sky=starlight(root,frame,asset,G.three.renderer);
  const remote=coordinates&&Math.hypot(...frame.position(...coordinates))>2500;
  if(remote){
    // Build the first streets behind the existing character picker. No provisional
    // flat terrain and no one-storey version of the target in front of the player.
    frame.center(...coordinates,6000,6000);
    const until=performance.now()+5500;
    do{
      outer.follow(6000,6000);roads.follow(6000,6000,outer.revision);
      if(roads.ready&&outer.revision>0)break;
      await new Promise(resolve=>setTimeout(resolve,35));
    }while(performance.now()<until);
    frame.reset();
  }
  const hill=bigC(root,frame,ground);
  points.push(['The Big C · Charter Hill',hill.x,hill.z],['Eucalyptus Grove',-547,68],['Memorial Glade',-148,-110]);
  const mapped=list.filter(b=>b.name).map(b=>[b.name,b.x,b.z]).concat(points);
  const toLocal=()=>[G.player.pos.x-origin.x,G.player.pos.z-origin.z];
  const visits=arrivals(frame,roads,list,points,(name,subtitle,update)=>{
    const discovered=stamp(saveKey,name,subtitle,update);
    if(discovered&&!update)emit('world:discovery',{name});
    emit(update?'area:subtitle':'area:entered',{id:'real_destination',name,subtitle,first:true});
  });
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
  // Keep the lawn viewpoint off the path. Only snap to a lane if it is obstructed.
  const glade=[gladeStart.x,gladeStart.z];
  const spawn=blocked(...glade)?nearby(...glade):glade;
  let far,base,lawn,lawnVisible,adventureWetness,previous;
  function faceCampus(){
    G.sys.player.teleport(origin.x+spawn[0],origin.z+spawn[1],gladeStart.yaw);
    G.cam.pitch=gladeStart.pitch;
  }
  // The pin is at the door. Keep arrival outside the threshold, facing in.
  function approach(entry){
    const {x,z,normal}=entry,dx=Math.sin(normal),dz=Math.cos(normal);
    for(let d=entry.approach||6;d>=2;d-=1){
      const a=x+dx*d,c=z+dz*d;
      if(blocked(a,c)||blocked(a+dz*.5,c-dx*.5)||blocked(a-dz*.5,c+dx*.5))continue;
      G.sys.player.teleport(origin.x+a,origin.z+c,normal+Math.PI);
      if(entry.pitch)G.cam.pitch=entry.pitch;
      return true;
    }
    return false;
  }
  function travel(x,z,entry){
    if(entry&&approach(entry))return;
    // Approach mapped landmarks from the outside and face the wall.
    const target=list.find(b=>Math.hypot(x-b.x,z-b.z)<1);
    if(target){
      if(target.entry&&approach(target.entry))return;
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
  const transport=transit(frame,roads,origin,ground,blocked);
  const locals=neighborhood(frame,roads,ground,origin,blocked,false,list,root);
  const tower=list.find(b=>b.name==='The Campanile (Sather Tower)');
  const campusCast=students(ground,origin,district.slacklines,root,tower,roads.autos);
  const wildlife=realWildlife(root,origin);
  const falcons=towerPeregrines(district.city,tower,origin);
  const parkLife=parks(root,frame,roads,ground,origin,blocked);
  const residentsHere=residents(frame,roads,ground,origin,blocked,locals);
  let history;
  function sample(brief=false){
    const [x,z]=toLocal(),[lat,lon]=frame.coords(x,z);
    const report=roads.coverage(x,z,frame.home?list:[],brief);
    report.pacing=G.sys.quality?.recentFrames;
    return {report,lat,lon};
  }
  function readCoverage(){
    const {report,lat,lon}=sample();
    history??=detailHistory();
    history.open(saveKey);
    history.save(report,lat,lon);
    return {...report,history:history.rows()};
  }
  let landing,saveKey,returnPoint,nextSave=0,lastPosition='';
  let lastSafe;
  function remember(){
    const player=G.player;
    if(!saveKey||G.sys.real!==api||!local(player.pos.x,player.pos.z)||G.mode==='dead')return;
    const [x,y]=toLocal(),[lat,lon]=frame.coords(x,y);
    if(!Number.isFinite(lat+lon+player.yaw)||Math.abs(lat)>85||Math.abs(lon)>180)return;
    // Reuse the existing location clock. Skip flight, streaming and menus.
    if(developerMap&&G.mode==='play'&&player.grounded&&!roads.pending&&!document.hidden){
      history??=detailHistory();
      history.schedule(saveKey,()=>developerMap&&G.sys.real===api&&G.mode==='play'&&G.player.grounded&&!document.hidden?sample(true):null);
    }
    const name=visits.nearbyName(x,y)||'';
    const key=[lat.toFixed(6),lon.toFixed(6),player.yaw.toFixed(2),name].join(',');
    const pos={x,y,lat,lon,name,yaw:player.yaw,at:Date.now()};
    if(player.grounded&&!player.seat&&!player.deck)lastSafe=pos;
    if(key===lastPosition)return true;
    G.world.lastVisit=pos;
    try{
      localStorage.setItem(saveKey,JSON.stringify(pos));
      lastPosition=key;
      return true;
    }catch{return false}
  }
  function restoreSpot(pos){
    if(pos)go(pos.lat,pos.lon,pos.name||'',true,Number.isFinite(pos.yaw)?pos.yaw:undefined);
    else home();
  }
  function onHidden(){if(document.hidden)remember()}
  function restore(destination){
    saveKey=locationKey();
    previous=destination?.home?savedPosition(G.world.lastVisit):null;
    if(previous){
      if(!Number.isFinite(previous.yaw))previous.yaw=undefined;
      if(typeof previous.name!=='string')previous.name='';
      if(distance(frame.position(previous.lat,previous.lon),spawn)<.25)previous=null;
    }
    window.addEventListener('pagehide',remember);
    document.addEventListener('visibilitychange',onHidden);
    if(destination){
      if(destination.home){if(!previous)return false;restoreSpot(previous);return true}
      go(...destination.loc,destination.title||destination.name,!!destination.resume,destination.yaw,destination.region,destination.entry,destination.view);
      return true;
    }
    if(coordinates){
      if(remote)frame.center(...coordinates,6000,6000);
      const [x,z]=frame.position(...coordinates);
      // Never spawn in a wall. Point at the nearest surveyed frontage when available.
      const [u,v]=blocked(x,z)?roads.nearestRoad(x,z,60)||nearby(x,z):[x,z];
      // A raw start pin in the Quad should frame the landmark, not a side wall.
      const [fx,fz]=frame.position(37.427163,-122.170360);
      const center=frame.position(37.427487,-122.170262);
      const front=Math.hypot(u-center[0],v-center[1])<14?{m:fx,n:fz,name:'Main Quad',pitch:-.18}:roads.facing(u,v),near=!!front;
      // Coordinate links at an authored lookout should face its subject.
      const lookout=authored.find(p=>p.view.pitch!==undefined&&distance([u,v],frame.position(...p.loc))<5);
      const yaw=lookout?.yaw??(near?Math.atan2(front.m-u,front.n-v):G.player.yaw);
      G.sys.player.teleport(origin.x+u,origin.z+v,yaw);
      if(lookout||near)G.cam.pitch=lookout?.view.pitch??front.pitch??(front.monumental?-.28:-.1);
      visits.announce(lookout?.title??front?.name??null,u,v);
      landing={x:u,z:v,street:false,floor:G.player.pos.y,rev:outer.revision,gen:roads.generation,until:performance.now()+15000};
      return true;
    }
    return false;
  }
  // A missing optional detail should not block movement, networking or
  // the first World frame. Retry a failed renderer on the next district.
  const unavailable=new Set();
  function detail(name,fn){
    if(unavailable.has(name))return;
    try{return fn()}
    catch(err){
      if(!unavailable.size)emit('toast',{text:'Some scenery could not load. You can keep exploring.',kind:'warn'});
      unavailable.add(name);
      console.warn('[World] Optional renderer paused',name,err);
    }
  }
  function reset(){
    unavailable.clear();
    if(G.sys.real===api)G.env.wetness=0;
    visits.reset();parkLife.reset();wildlife.reset();residentsHere.reset();scenery.reset();transport.reset();locals.reset();roads.reset();outer.reset();api.climate.reset();landing=null;
  }
  function home(){lastSafe=null;frame.reset();reset();faceCampus();visits.announce('Memorial Glade',...toLocal());remember()}
  function go(lat,lon,name,exact=false,yaw,region,entry,view=false){
    lastSafe=null;
    const [x,z]=frame.position(lat,lon);
    const from=local(G.player.pos.x,G.player.pos.z)?toLocal():spawn;
    if(distance([x,z],from)>=1500){
      frame.reset();
      if(Math.hypot(...frame.position(lat,lon))>2500)frame.center(lat,lon,6000,6000);
      reset();
    }
    const [u,v]=frame.position(lat,lon);
    if(exact&&!blocked(u,v))G.sys.player.teleport(origin.x+u,origin.z+v,yaw);
    else if(name==='Slime cannon')G.sys.player.teleport(origin.x+u,origin.z+v-1.8,0);
    else if(frame.home&&(parkLife.visit(name)||campusCast.arrive(name))){} // face the activity from its sideline
    else if(frame.home&&name==='Eucalyptus Grove')G.sys.player.teleport(origin.x-543,origin.z+65,-1.14);
    else travel(u,v,entry);
    if(view){
      const glade=frame.home&&Math.hypot(u-gladeStart.x,v-gladeStart.z)<2;
      G.cam.pitch=glade?gladeStart.pitch:(view.pitch??-.18);
      if(glade)G.cam.yaw=G.player.yaw=gladeStart.yaw;
    }
    remember();
    const [a,b]=toLocal();
    landing={x:a,z:b,street:!exact&&!entry&&!frame.home,floor:G.player.pos.y,rev:outer.revision,gen:roads.generation,until:performance.now()+20000};
    visits.announce(name,a,b,region);
  }
  function activate(){
    far=TERRAIN.far;base=G.sys.world;adventureWetness=G.env.wetness;G.env.wetness=0;
    G.sys.real=api;
    campusCast.activate();
    G.sys.climb.addSource(district.climb);
    TERRAIN.far={...far,
      heightAt:(x,z)=>local(x,z)?ground(x-origin.x,z-origin.z)+origin.y:far.heightAt(x,z),
      open:(x,z,pad)=>local(x,z)||far.open(x,z,pad),
      keep(x,z,o){if(!local(x,z))return far.keep(x,z,o);o.x=x;o.z=z;return o}
    };
    G.sys.world={...base,resolveCircle(x,z,r,out={},feet){
      if(!local(x,z))return base.resolveCircle(x,z,r,out,feet);
      if(Number.isFinite(feet)){
        const p=G.player.pos;
        const from=feet===p.y+G.player.stepUp&&Math.hypot(p.x-x,p.z-z)<8?p:undefined;
        return G.sys.climb.solids.resolve(x,z,r,feet,out,from);
      }
      return G.sys.climb.solids.resolve(x,z,r,ground(x-origin.x,z-origin.z)+origin.y+.2,out);
    }};
    G.three.scene.add(root);
    lawn=G.three.scene.children.find(o=>o.name==='lk-grass');
    if(lawn){lawnVisible=lawn.visible;lawn.visible=false}
  }
  function deactivate(){
    if(G.sys.real!==api)return;
    try{remember()}finally{
      lastSafe=null;api.altitude=0;
      window.removeEventListener('pagehide',remember);
      document.removeEventListener('visibilitychange',onHidden);
      campusCast.deactivate();
      wildlife.stop();
      G.sys.real=null;G.sys.world=base;TERRAIN.far=far;G.env.wetness=adventureWetness;
      const sources=G.sys.climb.solids.sources,i=sources.indexOf(district.climb);
      if(i>=0)sources.splice(i,1);
      root.removeFromParent();
      if(lawn)lawn.visible=lawnVisible;
      api.returnSky=api.returnQuest=null;
      if(campus)campus.width=campus.height=0;
      if(streetMap)streetMap.layer.width=streetMap.layer.height=0;
      returnPoint=saveKey=coordinates=campus=streetMap=null;nextSave=0;lastPosition='';
      transport.deactivate();
      frame.reset();reset();
    }
  }
  function enter(destination,checkpoint,returnSky){
    api.returnSky=returnSky;
    returnPoint=checkpoint;
    // game:start rebuilds the interaction list before Real World enters.
    transport.activate();
    // Preserve the default view, but emit only one teleport for a saved
    // position or coordinate link. Avoid spawning followers at the Glade first.
    G.cam.pitch=gladeStart.pitch;
    G.player.yaw=G.cam.yaw=gladeStart.yaw;
    api.returnQuest=G.quests.tracked;
    G.sys.quests.trackQuest(null);
    // Use the game-created NPCs so talk, shops and quest actions stay native.
    roads.campusLanes=lanes;
    const lucas=G.npcs.find(n=>n.id==='lucas_npc');
    if(lucas&&district.lucas){
      const q=district.lucas,x=origin.x+q.x,y=origin.y+q.y,z=origin.z+q.z;
      Object.assign(lucas,{x,y,z,yaw:q.yaw,marker:null});
      Object.assign(lucas._it,{x,y,z});
      lucas.def={...lucas.def,yaw:q.yaw,barks:['Something look wrong? Type @Lucas in chat to tell me what needs fixing.','There goes the band again.','I think that squirrel has been watching us, too.'],
        routine:{move(){},animate(h,dt){
          h.root.position.set(x,y,z);h.root.rotation.y=q.yaw;
          h.seatH=.56/h.root.scale.y;
          if(h.anim!=='sit')h.setAnim('sit');
          h.lookYaw=Math.sin(G.time.playSec*.58)*.55;
          h.update(dt,0);
        }}};
    }
    const rachel=G.npcs.find(n=>n.id==='rachel');
    if(rachel){
      const x=origin.x-154.8,z=origin.z-56,y=ground(-154.8,-56)+origin.y;
      rachel.def={...rachel.def,yaw:-2.85,localGuide:true};
      Object.assign(rachel,{x,y,z,yaw:rachel.def.yaw});
      Object.assign(rachel._it,{x,y,z});
      rachel.humanoid?.root.position.set(x,y,z);
    }
    if(!restore(destination)){
      faceCampus();
      visits.announce('Memorial Glade',...toLocal());
    }
    wildlife.start(saveKey);
    update();
    G.sys.net?.enterMap();
  }
  const animalTag={name:"Fox squirrel"},treeTag={};
  let scanTrees=0;
  const eye={position:new T.Vector3()};
  function update(){
    // The full-page atlas is independent of the paused 3D scene.
    if(G.mode==='menu'&&G.menu==='map')return;
    const [x,z]=toLocal();
    root.visible=local(G.player.pos.x,G.player.pos.z);
    if(!root.visible)return;
    if(performance.now()>=nextSave){remember();nextSave=performance.now()+2000}
    const altitude=Math.max(0,G.player.pos.y-origin.y-ground(x,z,true));
    api.altitude=altitude;
    detail("weather",()=>api.climate.follow(x,z));
    api.sky=sky(x,z);
    roads.traffic.paused=G.mode!=='play';
    const landStart=performance.now();
    outer.follow(x,z);
    recordCost('terrain',landStart);
    const roadStart=performance.now();
    roads.follow(x,z,outer.revision,altitude);
    recordCost('streets',roadStart);
    const lifeStart=performance.now();
    district.lighting.follow(district.city,x,z,roads.generation,G.env.night);
    hill.follow(x,z,outer.revision);
    if(frame.home&&G.mode==='play'&&G.player.grounded&&!G.player.ride&&!G.player.climb?.on){
      if(!G.world.earnedTitles?.big_c&&(x-hill.x)**2+(z-hill.z)**2<=12**2&&altitude<1.1)
        emit('world:viewpoint',{id:'big_c'});
      if(tower&&!G.world.earnedTitles?.tower_watch&&x*x+z*z<6.4**2&&Math.abs(G.player.pos.y-origin.y-tower.base-61)<.6)
        emit('world:viewpoint',{id:'tower_watch'});
    }
    if(altitude<55){
      detail("scenery",()=>scenery.follow(x,z,outer.revision));
      wildlife.begin();
      detail("local wildlife",()=>locals.follow(x,z));
      const nearbyWildlife=detail("campus wildlife",()=>district.wildlife(x,z,G.time.now))||locals.animal;
      wildlife.end();
      const animal=detail("companions",()=>pets(x,z,G.time.now,frame.home))||nearbyWildlife;
      api.animal=animal?animalTag:null;
      if(animal) {
        animalTag.name=animal.name||'Fox squirrel';
        animalTag.x=animal.labelX+origin.x;animalTag.y=animal.labelY+origin.y;animalTag.z=animal.labelZ+origin.z;
      }
      if(G.time.now>=scanTrees){
        scanTrees=G.time.now+.19;
        let best=6.5**2;
        api.tree=null;
        const p=G.player.pos;
        district.climb.near(p.x,p.z,6.5,q=>{
          if(!q.tree||p.y>q.top+2)return;
          const d=(q.x-p.x)**2+(q.z-p.z)**2;
          if(d>=best)return;
          best=d;api.tree=treeTag;
          treeTag.x=q.x;treeTag.y=Math.max(q.base+1.53,p.y+.48);treeTag.z=q.z;treeTag.name=q.tree;
        });
      }
    }else{api.animal=api.tree=null}
    // Flying wildlife remains active above the ground fauna cutoff, including on the observation deck.
    api.animal=detail("peregrines",()=>falcons(x,G.player.pos.y-origin.y,z,G.time.now,frame.home?api.sky.night:1))||api.animal;
    transport.follow(x,z);
    if(transport.riding||G.player.seat?.bench)landing=null;
    if(altitude<75){
      detail("residents",()=>residentsHere.follow(x,z));
      detail("parks",()=>parkLife.follow(x,z));
      detail("students",()=>campusCast.follow(x,z));
      if(G.mode==='play')visits.follow(x,z);
    }
    recordCost('local activity',lifeStart);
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
    eye.position.copy(G.three.camera.position).sub(origin);
    eye.grassRadius=getLook()?.stats.grassRadius;
    const groundStart=performance.now();
    showGround(eye,true,altitude);
    recordCost('campus',groundStart);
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
    const radius=Math.hypot(w,h)/(2*ppm);
    const gap=Math.max(-510-x,x-340,-445-z,z-355)-radius;
    const onCampus=frame.home&&gap<=0;
    // Walking or flying away from campus keeps the same coordinate frame.
    // Drop the 1700 x 1600 survey map too, with a block of hysteresis.
    if(campus&&(!frame.home||gap>128)){
      campus.width=campus.height=0;campus=null;
    }
    if(onCampus&&!campus){
      campus=document.createElement('canvas');campus.width=1700;campus.height=1600;
      const c=campus.getContext('2d');c.scale(2,2);c.translate(510,445);
      c.strokeStyle=ctx.strokeStyle;c.fillStyle=ctx.fillStyle;
      for(const [width,path] of paths)if(width)line(path,width,c);
      for(const b of list)line(b.rim[0],0,c);
    }
    if(onCampus)ctx.drawImage(campus,-510,-445,850,800);
    const half=Math.ceil(radius)+72,side=2*half;
    const move=!streetMap||streetMap.layer.width!==side||Math.abs(streetMap.x-x)>64||Math.abs(streetMap.z-z)>64;
    if(move||streetMap.generation!==roads.generation||streetMap.mask!==roads.maskVersion){
      let parts=roads.mapParts(move?x:streetMap.x,move?z:streetMap.z,half+32);
      if(move||parts.length!==streetMap.parts.length||parts.some((p,i)=>p!==streetMap.parts[i])){
        if(!move)parts=roads.mapParts(x,z,half+32);
        const layer=streetMap?.layer||document.createElement('canvas');
        if(layer.width!==side||layer.height!==side)layer.width=layer.height=side;
        const c=layer.getContext('2d');
        c.resetTransform();c.clearRect(0,0,side,side);c.translate(half-x,half-z);
        const widths=new Map(),tracks=new Path2D();
        function segment(path,[a,b,dx,dz]){
          path.moveTo(a-dx/2,b-dz/2);path.lineTo(a+dx/2,b+dz/2);
        }
        for(const p of parts){
          for(const s of p.roads){
            if(!widths.has(s[4]))widths.set(s[4],new Path2D());
            segment(widths.get(s[4]),s);
          }
          for(const s of p.rails)segment(tracks,s);
        }
        c.strokeStyle=ctx.strokeStyle;c.fillStyle=ctx.fillStyle;
        for(const [width,path] of widths){c.lineWidth=width;c.stroke(path)}
        c.strokeStyle='#423e4f';c.lineWidth=3;c.stroke(tracks);
        c.strokeStyle='#e8dcd1';c.lineWidth=1;c.stroke(tracks);
        for(const p of parts){
          for(const b of p.houses)line(b.rim[0],0,c);
          for(const site of p.sites)if(site.ring)line(site.ring,0,c);
        }
        streetMap={layer,x,z,parts};
      }
      streetMap.generation=roads.generation;streetMap.mask=roads.maskVersion;
    }
    ctx.drawImage(streetMap.layer,streetMap.x-half,streetMap.z-half);
    ctx.restore();
  }
  function mini(ctx,S,ppm,yaw){draw(ctx,S,S,ppm,yaw+Math.PI)}
  function map(body,close){
    const names=roads.names().concat(transport.names());
    if(frame.home)names.push(...mapped.map(([n,x,z])=>[n,x,z,/library|museum|hall|stadium|tower|grove|plaza|theat|park|center/i.test(n)]));
    if(frame.home)names.push(...campusCast.names,['Rachel · Doe Memorial Library',-156,-60,true],['Lucas · Campanile wall',-5.2,11.7,true],['Fox squirrels · Campanile lawn',14.2,19,true]);
    const door=(name,d)=>{
      if(d?.id&&Number.isFinite(d.normal))names.push([name+' · '+(d.side||'Entrance'),d.x,d.z,false,'entrance',name,d]);
    };
    if(frame.home)for(const b of list)door(b.name,b.entry);
    for(const [name,,,d] of roads.entrances())door(name,d);
    names.push(...parkLife.names());
    return atlas(body,close,frame,toLocal(),names,go,developerMap?readCoverage:null,null,previous);
  }
  // Only on explicit @Lucas requests. Reuse the streamed map without
  // sharing other players, a search history or precise coordinates with AI.
  function guidePlaces(){
    const [x,z]=toLocal(), best=new Map();
    function consider(name,a,b,priority=0){
      if(!name||name.length>56||!Number.isFinite(a+b))return;
      const distance=Math.hypot(a-x,b-z);
      if(distance>450)return;
      const score=distance-priority, id=name.trim().toLowerCase();
      if(!best.has(id)||best.get(id).score>score)best.set(id,{name,score});
    }
    if(frame.home)for(const [name,a,b] of mapped)consider(name,a,b,30);
    for(const [name,a,b,door] of roads.entrances())consider(name,a,b,door?65:10);
    for(const [name,a,b] of roads.venues())consider(name,a,b);
    for(const [name,a,b,major,kind] of roads.names()){
      if(kind==='skip'||kind==='street'||kind==='place')continue;
      consider(name,a,b,major?25:0);
    }
    return [...best.values()].sort((a,b)=>a.score-b.score).slice(0,5).map(p=>p.name);
  }
  function surveyPoint(){
    const [lat,lon]=frame.coords(...toLocal());
    return {world:'World',lat:+lat.toFixed(6),lon:+lon.toFixed(6)};
  }
  // Frame centres differ after travel. Convert the in-game position to the
  // shared globe and send altitude relative to each client's terrain.
  function arriveTogether(slot){
    if(!slot||!frame.home||G.player.speed>.1)return;
    const [x,z]=toLocal();
    if(Math.hypot(x-spawn[0],z-spawn[1])>.1)return;
    const side=(slot%2?1:-1)*Math.ceil(slot/2)*1.35;
    const u=x+Math.cos(gladeStart.yaw)*side,v=z-Math.sin(gladeStart.yaw)*side;
    if(!blocked(u,v))G.sys.player.teleport(origin.x+u,origin.z+v,gladeStart.yaw);
  }
  function visitorPosition(){
    const [x,z]=toLocal(),[lat,lon]=frame.coords(x,z);
    return {lat,lon,y:G.player.pos.y-origin.y-ground(x,z,true)};
  }
  function placeVisitor(row){
    const [x,z]=frame.position(row.lat,row.lon);
    row.x=x+origin.x;row.z=z+origin.z;
    if(Math.hypot(row.x-G.player.pos.x,row.z-G.player.pos.z)<500)row.y+=origin.y+ground(x,z,true);
  }
  function marker(x,z,y){
    const u=x-origin.x,v=z-origin.z,[lat,lon]=frame.coords(u,v);
    return {lat,lon,y:Math.max(0,y-origin.y-ground(u,v,true))};
  }
  function visitLucas(){
    if(!frame.home){frame.reset();reset()}
    go(...frame.coords(-5.2,11.7),'Lucas · Campanile wall');
  }
  const api={get terrainRevision(){return outer.revision},marker,visitLucas,partyTrip:(lat,lon)=>go(lat,lon),surveyPoint,guidePlaces,visitorPosition,placeVisitor,arriveTogether,fishingWater,footHeight:(x,z)=>local(x,z)?ground(x-origin.x,z-origin.z,true)+origin.y:undefined,
    locals,wildlife,catchCar:transport.catchCar,climate:climate(frame),altitude:0,horizon,respawn:()=>restoreSpot(lastSafe||savedPosition(G.world.lastVisit)),activate,deactivate,enter,remember,update,mini,map,get returnPoint(){return returnPoint}};
  return api;
}

import {plush} from '../../pet/plush.js';
import * as T from 'three';
import {divePets} from '../../divePets.js';
import {chart} from './chart.js';
import {G,emit} from '../../core.js';
import {t} from '../../i18n.js';
import {waterline} from './waterline.js';
import {ocean} from './ocean.js';
import {diveSites} from './sites.js';
import {schoolsHere,bottomGrid,roamingSchools} from './ranges.js';
import {soundings,surveyed,refineDepth} from './bathymetry.js';

async function tile(id,signal){
  const response=await fetch(new URL('./'+id+'.json',import.meta.url),{signal});
  if(!response.ok)throw Error('Dive tile '+response.status);
  return response.json();
}

// The land controller still owns position, velocity, camera, interactions and saves.
// Only the rendered environment changes. No second input loop, dialog or canvas.
export async function openWater(loc,name,cancel,previous,arrival=false){
  const [lat,lon]=loc;
  const signal=AbortSignal.any([cancel,AbortSignal.timeout(12000)]);
  const limit=previous?2.8:3.8;
  const match=diveSites.find(([, ,a,b])=>Math.abs(lat-a)*240<limit&&Math.abs(lon-b)*240<limit);
  const start={...G.player.pos};
  const [dive,title,a,b]=match||[null,name,lat,lon];
  // Vary mobile animals between visits. Keep a single seed while swimming
  // across adjacent bathymetry patches, including a return to the same bay.
  const seed=previous?.seed??Math.floor(Math.random()*2147483647);
  const site={dive,name:title,loc:[a,b],continuous:true,seed,dolphinCat};
  const [data,regional,grid,survey]=await Promise.all([
    dive?tile(dive,signal):soundings(loc,signal).then(depth=>({depth,schools:[]})),
    schoolsHere(lat,lon,signal).catch(()=>[]),
    bottomGrid(signal,site.loc).catch(()=>null),surveyed(site.loc,signal,dive)
  ]);
  site.grid=grid;
  const featured=data.schools[0];
  const seen=new Set(data.schools.map(s=>s.id));
  for(const school of [...regional,...(data.pool||[])]){
    if(!seen.has(school.id)&&school.sample){
      data.schools.push(school);seen.add(school.id);
    }
  }
  const rank=s=>{
    let v=Math.imul((s.id^seed),0x45d9f3b);
    v=Math.imul(v^(v>>>16),0x45d9f3b);
    return (v^(v>>>16))>>>0;
  };
  data.schools.sort((a,b)=>rank(a)-rank(b));
  if(arrival&&featured){
    data.schools.splice(data.schools.indexOf(featured),1);
    data.schools.unshift(featured);
  }
  signal.throwIfAborted();
  if(![81,65*65].includes(data.depth.length)||!data.depth.every(Number.isFinite))throw Error('Missing bathymetry');
  data.depth=refineDepth(data.depth,site.loc,survey);
  // Optional offshore inference must never delay arrival or change the chart.
  const world=ocean(T,data,site,matchMedia('(pointer:coarse)').matches||innerWidth<720);
  if(!world.jump((lon-b)*240,(a-lat)*240)){
    world.dispose();
    emit('toast',{text:t('dive.shallow','Too shallow')});
    return null;
  }
  divePets(world.companions);
  const [ox,oz]=world.localPoint;
  const follow={x:ox,z:oz},saved=new T.Vector3();
  const map=chart(world,data.depth);
  let floor=world.sounding(...world.point),surfaced=false;
  const roaming=new AbortController();
  if(!dive&&floor>500){
    roamingSchools(lat,lon,AbortSignal.any([cancel,roaming.signal])).then(world.addRoaming)
      .catch(error=>{if(!cancel.aborted&&!roaming.signal.aborted)console.warn('Offshore schools unavailable',error)});
  }
  const surfacePosition=new T.Vector3();
  const eye=new T.Vector3();
  if(arrival){
    // Locations with a specific pelagic encounter have no reason to place
    // the player on an otherwise empty deep bottom. Never move their X/Z.
    if(Number.isFinite(arrival.depth))world.setDepth(arrival.depth,false,true);
    else if(dive==='ross')world.setDepth(1200);
    else if(['kona','azores','galapagos','socorro','maldives','redsea','ningaloo'].includes(dive)&&data.schools[0]?.sample){
      const [low,high]=data.schools[0].sample;
      world.setDepth(Math.min(high,low+3));
    }else world.descend();
  }
  const lens=waterline(T);
  let stroke=previous||arrival?0:1.35,upstroke=0;
  return {
    seed,visibleFromCamera:world.visibleFromCamera,
    subjects(visit){
      eye.set(follow.x,-world.depth,follow.z);
      world.subjects((point,row,pet,length,bottom)=>visit(point,row,length,world.camera,eye,
        pet?t('dive.companion','Dive companion'):title,bottom));
    },
    companions:world.companions,
    rise(){upstroke=.8;stroke=0},
    downSpeed:0,sub:false,cat:false,
    get walking(){return !this.sub&&!this.cat&&world.walking},
    // Animation and foot planting run in the mapped controller frame.
    // Translate only the small height difference between each foot and root.
    footHeight(x,z,base){
      const u=ox+x-start.x,v=oz+z-start.z,p=G.player.pos;
      const delta=world.support(ox+p.x-start.x,oz+p.z-start.z)-world.support(u,v);
      return Math.abs(delta)<.39?base+delta:null;
    },
    travelSpeed(fast){return this.sub?(fast?23:16):this.cat?(fast?16:11):this.walking?(fast?2.6:1.55):0},
    get surfaced(){return surfaced},
    get depth(){return world.chartDepth},
    get swimDepth(){return world.depth},
    get nearEdge(){return world.point.some(v=>Math.abs(v)>3.55)},
    get motion(){return {stroke,upstroke,speed:world.verticalSpeed}},
    resume(from){
      const motion=from.motion;
      stroke=motion.stroke;upstroke=motion.upstroke;
      world.setDepth(from.swimDepth,from.walking,false,motion.speed);
      this.sub=from.sub;this.cat=from.cat;
    },
    mini(ctx,size){map(ctx,size,G.cam.yaw)},
    draw(renderer,dt,renderSurface){
      const {player:p,cam,intent}=G;
      const camera=world.camera,live=G.three.camera;
      if(camera.aspect!==live.aspect||camera.fov!==live.fov){
        camera.aspect=live.aspect;camera.fov=live.fov;camera.updateProjectionMatrix();
      }
      follow.x=ox+p.pos.x-start.x;follow.z=oz+p.pos.z-start.z;
      follow.yaw=cam.yaw;follow.pitch=cam.pitch;
      follow.dist=G.sys.player.cameraDistance?.()||cam.dist;
      follow.sub=this.sub;follow.cat=this.cat;follow.heading=p.yaw;follow.speed=p.speed;
      // Use the existing Drop control for a vertical descent independent
      // of camera aim. A deliberate descent cancels a queued upward stroke.
      const sinking=!G.uiHold&&(intent.dropHeld||intent.drop)&&!intent.jumpHeld&&!intent.jump;
      if(sinking)upstroke=stroke=0;
      const rise=!G.uiHold&&(upstroke>0||intent.jumpHeld||intent.jump);
      follow.rise=rise||(!G.uiHold&&!sinking&&this.downSpeed<-.12);
      upstroke=Math.max(0,upstroke-dt);
      // Forward motion takes over from the brief surface entry stroke.
      if(rise||world.depth>.4&&Math.abs(intent.moveZ)>.05)stroke=0;
      const speed=this.travelSpeed(intent.sprint)||2.56;
      const down=G.uiHold?0:rise?-speed:sinking?speed:stroke>0?2.56:this.downSpeed;
      this.downSpeed=0;
      stroke=Math.max(0,stroke-dt);
      floor=world.tick(dt,0,0,down/1.6,follow);
      const top=world.depth<=.01&&stroke===0;
      surfaced=floor<world.minDepth||top&&down<=0;
      if(surfaced){renderSurface(dt);return}
      lens.prepare(renderer,after=>renderSurface(dt,after),world.depth);
      // At zero depth preserve the exact world camera, including collision
      // shortening, pitch, and zoom. Reverse the same curve when rising.
      const root=p.hum.root,parent=root.parent;
      const feet=this.cat?-world.depth-1.18:-world.feetDepth;
      const mix=T.MathUtils.smoothstep(world.depth,0,3.4);
      if(mix<1){
        // Translate the live camera relative to the rendered swimmer. Their
        // wave and animation offsets are absent from the collision position.
        surfacePosition.copy(live.position).sub(root.position);
        surfacePosition.x+=follow.x;surfacePosition.z+=follow.z;
        surfacePosition.y+=feet;
        camera.position.lerp(surfacePosition,1-mix);
        camera.quaternion.slerp(live.quaternion,1-mix);
      }
      if(!this.sub){
        saved.copy(root.position);
        world.scene.add(root);
        root.position.set(follow.x,feet,follow.z);
      }
      try{renderer.render(world.scene,camera);lens.overlay(renderer,camera)}
      finally{if(!this.sub){root.removeFromParent();parent?.add(root);root.position.copy(saved)}}
    },
    dispose(){roaming.abort();lens.release();world.dispose()}
  };
}

// A fantasy mount, never a recordable wildlife encounter. Keep the seat
// centred on the swimmer and the flukes behind the rider.
function dolphinCat(style){
  const pet=plush('dolphin_cat',{outfit:style});
  const body=pet.root;
  body.name='dolphin_cat';
  body.children[0].rotation.y=Math.PI;
  return {body,style,dispose:pet.dispose,follow(dt,speed){
    pet.tick(dt,{speed:speed||0});
  }};
}

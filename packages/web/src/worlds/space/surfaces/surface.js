import * as T from 'three';
import {horizon} from '../sky/sky.js';
import {orient,position} from '../objects/models.js';
import {prominences} from '../sky/prominences.js';
import {cloudDeck,envelope,photosphere} from '../sky/cloudDeck.js';
import {reliefPatch} from './reliefPatch.js';
import {walker} from './walk.js';
import {gravity} from '../astronomy/physical.js';
import {rocketLift,flightPitch} from '../../../pets/travel.js';

const {clamp,smoothstep:smooth}=T.MathUtils,rad=Math.PI/180;
const solid=new Set(['Moon','Mars','Mercury','Venus']);
export const hasGround=b=>b&&(solid.has(b.id)||!!b.parent||b.rock)&&!b.craft;

export const hasSurface=b=>hasGround(b)||envelope(b);

// Travel to the same physical clearance on different worlds. Keep tiny
// moons within reach, and skim stellar photospheres above the prominences.
export const arrivalHeight=b=>photosphere(b)?Math.min(b.radius*.28,18000):Math.min(b.radius*7,11000);

export function surface(G,observer,signal){
  let deck;
  const axes=new T.Object3D(),up=new T.Vector3(),point=new T.Vector3(),center=new T.Vector3();
  const local=new T.Quaternion(),basis=new T.Quaternion(),angle=new T.Euler(0,0,0,'YXZ');
  const look=new T.Quaternion(),tmp=new T.Quaternion(),eye=new T.PerspectiveCamera(45,1,.12,2e6);
  let arcs,body,mesh,patch,walk,lat,lon,h=Infinity,floor=0,walking=false,hold=0;
  let aim=false,pitch=0,yaw=0,vertical=0,jump=0,lastFloor=0,groundedAt=null;
  const relative=new T.Vector3(),drift=new T.Vector3();
  const rig=new T.Group(),northUp=new T.Vector3(0,1,0),actors=new T.Group();
  const frame=new T.Quaternion(),start=new T.Vector3();
  let cadence=1,walkRate=0,settle=0,mountHeading=null;
  // The foreground belongs to the same player throughout a flight.
  function clear(){
    rig.removeFromParent();rig.clear();settle=0;mountHeading=null;
    deck?.dispose();deck=null;arcs?.dispose();arcs=null;
    // Let the patch release the helmet and shadows while they are still
    // in its scene. The reusable group must not retain the previous land.
    patch?.dispose();
    actors.removeFromParent();actors.clear();delete actors.userData.heightAt;
    patch=walk=body=mesh=null;walking=aim=false;
    h=Infinity;walkRate=hold=vertical=jump=0;groundedAt=null;
  }
  function coordinates(){
    point.copy(up).applyQuaternion(tmp.copy(axes.quaternion).invert());
    lat=Math.asin(clamp(point.y,-1,1))/rad;lon=Math.atan2(-point.z,point.x)/rad;
    local.copy(horizon(axes,lat,lon));basis.copy(local).invert();
  }
  function locate(d){
    coordinates();
    floor=body.radius+(deck?0:patch.locate(lat,lon,d-body.radius,mesh));
    h=d-floor;
  }
  function bind(b,m,date){
    clear();body=b;mesh=m;
    if(envelope(b)){
      deck=cloudDeck(b);
      if(photosphere(b))arcs=prominences(b);
    }
    else{
      patch=reliefPatch(body,signal);
      actors.userData.heightAt=patch.land.userData.heightAt;patch.land.add(actors);
      walk=walker(actors,1);
      patch.scene.add(rig);
    }
    center.copy(position(body,date));
    if(!body.center)orient(axes,body.id,date);else axes.quaternion.identity();
  }
  // Place the observer on the real radial vector. Map arrivals use a
  // grazing view, with the limb in sight and forward thrust intersecting it.
  function approach(b,m,site,camera,date){
    bind(b,m,date);
    // On an explicit map visit, put one nearby structure in view. This
    // aims once at a real ribbon vertex. Piloting and resume never auto-aim.
    const region=site?arcs?.regions.find(p=>p.lat===site.lat&&p.lon===site.lon):
      arcs?.regions[b.id==='Sun'?3:0];
    let altitude=arrivalHeight(b);
    if(region){
      const halfWidth=Math.tan(45*rad/2)*innerWidth/Math.max(1,innerHeight);
      const arc=region.span*clamp(1.18/halfWidth,2.9,6.6);
      altitude=Math.max(altitude,b.radius*(1/Math.cos(Math.hypot(arc,region.span)+Math.min(.035,region.span*.6))-1));
      basis.copy(horizon(axes,region.lat-arc/rad,region.lon)).invert();
    }else if(site)basis.copy(horizon(axes,site.lat,site.lon)).invert();
    else{
      if(b.orbit)point.subVectors(b.center,center);
      else if(b.center||b.id==='Sun')point.set(1,.34,.75);
      else point.copy(center).negate();
      up.copy(point).normalize();
      if(!photosphere(b))up.applyAxisAngle(northUp,.55);
      coordinates();
    }
    up.copy(northUp).applyQuaternion(basis);
    // Map visits should start within flying distance even at a red
    // supergiant. Keep the true radius and frame the local horizon.
    const star=photosphere(b);
    const dip=Math.acos(b.radius/(b.radius+altitude));
    relative.copy(up).multiplyScalar(b.radius+altitude);
    locate(relative.length());lastFloor=floor;
    observer.copy(center).add(relative);
    const down=star?Math.max(.27,dip+.135):Math.min(Math.PI/2-.025,dip+.29);
    if(region){
      point.copy(region.apex).multiplyScalar(b.radius).applyQuaternion(axes.quaternion);
      camera.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(relative,point,up));
    }else camera.quaternion.copy(basis).multiply(tmp.setFromEuler(angle.set(-down,0,0)));
    aim=false;
  }
  function spawn(b,m,site,camera,date){
    bind(b,m,date);
    lat=site.lat;lon=site.lon;
    // Keep the vehicle at its recorded location and arrive beside it.
    const target=patch.obstacle(lat,lon);
    if(target){
      const metre=1/(body.radius*1000*rad);
      lat=target.lat-(target.clearance+1.35)*metre;
      lon=target.lon-(target.sol?3.5:4.6)*metre/Math.cos(lat*rad);
    }
    basis.copy(horizon(axes,lat,lon)).invert();
    up.set(0,1,0).applyQuaternion(basis);
    locate(body.radius);
    h=0;lastFloor=floor;
    relative.copy(up).multiplyScalar(floor);
    observer.copy(center).add(relative);
    yaw=0;pitch=-.16;walking=true;aim=false;
    groundedAt=site;settle=1;
    camera.quaternion.copy(basis).multiply(tmp.setFromEuler(angle.set(pitch,yaw,0)));
  }
  // The small vector is saved in the body's rotating frame. This keeps
  // metre-scale position even when the host star is thousands of ly away.
  function resume(b,m,date,offset,onFoot){
    bind(b,m,date);
    relative.copy(offset);
    up.copy(relative).normalize();
    locate(relative.length());lastFloor=floor;
    walking=onFoot&&hasGround(b);
    if(walking||h<0){relative.setLength(floor);h=0;}
    if(walking){settle=1;}
    observer.copy(center).add(relative);
  }
  // Frame transport uses the rotating body. Integrate small motion relative
  // to its centre so even distant worlds retain metre-scale precision.
  function prepare(b,m,date,state,velocity,camera,input,dt,guided){
    if(!hasSurface(b)){if(body)clear();return;}
    if(b!==body){
      bind(b,m,date);
      relative.subVectors(observer,center);
      up.copy(relative).normalize();locate(relative.length());lastFloor=floor;
    }else{
      const old=tmp.copy(axes.quaternion).invert();
      if(!b.center)orient(axes,b.id,date);
      if(!state.free){
        old.premultiply(axes.quaternion);
        relative.applyQuaternion(old);velocity.applyQuaternion(old);
      }
      center.copy(position(b,date));
    }
    mesh=m;up.copy(relative).normalize();locate(relative.length());
    // Late finer samples must not displace a walker or bury the hull.
    const clearance=relative.length()-lastFloor;
    if(walking||clearance<.1||h<0){
      relative.setLength(floor+(walking?0:Math.max(0,clearance)));
      h=relative.length()-floor;
    }
    lastFloor=floor;
    observer.copy(center).add(relative);
    const it=G.intent;
    look.copy(local).multiply(camera.quaternion);
    angle.setFromQuaternion(look,'YXZ');
    // Carry the local roll through the approach. Apply steering directly
    // even at the outer edge of the surface frame, where levelling is zero.
    // Do not make the camera follow the changing tangent of a guided arc.
    if(!aim||h>200||guided){
      aim=h<200&&!guided;
      yaw=angle.y;pitch=angle.x;
    }else if(dt){
      const c=Math.cos(angle.z),s=Math.sin(angle.z);
      yaw-=c*it.lookX+s*it.lookY;
      if(it.lookX||it.lookY)pitch=clamp(pitch-c*it.lookY+s*it.lookX,-flightPitch,flightPitch);
      const level=1-smooth(h,1,180);
      const roll=angle.z*Math.exp(-dt*level*1.4);
      camera.quaternion.copy(basis).multiply(look.setFromEuler(angle.set(pitch,yaw,roll)));
    }
    if(!dt)return;
    const ride=G.player.ride;
    const liftOff=rocketLift(ride,it,h*1000);
    if(walking){
      if(it.jump&&!jump)vertical=2.2;
      hold=ride?.space&&!ride.rocket&&it.jumpHeld?hold+dt:0;
      const g=gravity(b,(floor-b.radius)*1000+jump)||9.81;
      // Dynamic similarity (v²/gL) at fixed stride length. Preserve vehicle
      // handling and bound the game pace on asteroids and massive bodies.
      cadence=ride?.space?1:clamp(Math.sqrt(g/9.80665),.12,1.5);
      if(jump||vertical){
        jump+=vertical*dt-.5*g*dt*dt;
        vertical-=g*dt;
      }
      if(liftOff||hold>.24){
        walking=false;walkRate=hold=vertical=jump=0;groundedAt=null;
        velocity.copy(up).multiplyScalar(.004);
      }
    }
    const speed=it.sprint?1.6:1;
    if(walking){
      state.free=false;
      input.setScalar(0);
      drift.set(it.moveX,0,-it.moveZ).clampLength(0,1).applyAxisAngle(point.set(0,1,0),yaw).applyQuaternion(basis);
      const pace=.0045*speed*cadence;
      walkRate=drift.length()*pace;
      start.copy(relative);
      relative.addScaledVector(drift,dt*pace).setLength(floor);
      up.copy(relative).normalize();coordinates();
      if(patch.obstacle(lat,lon)){
        relative.copy(start);up.copy(relative).normalize();coordinates();walkRate=0;
      }
      // A ballistic arc is relative to the launch radius, not the changing
      // ground. Compare both points on the same loaded terrain revision.
      if(jump||vertical){
        const launchFloor=floor;
        const next=b.radius+patch.elevation(lat,lon)*.001;
        jump=Math.max(0,jump+(launchFloor-next)*1000);
        if(!jump)vertical=0;
      }
      observer.copy(center).add(relative);
      velocity.setScalar(0);
      return;
    }
    if(liftOff){
      // Clear the landing pad before applying the first forward burn.
      // Ease only an untouched downward launch view, as on Earth.
      if(it.lookX||it.lookY||it.aimX||it.aimY)ride.aimed=true;
      if(!ride.aimed&&pitch<.16){
        pitch+=(.16-pitch)*(1-Math.exp(-dt*4));
        camera.quaternion.copy(basis).multiply(look.setFromEuler(angle.set(pitch,yaw,angle.z)));
      }
      input.copy(up).multiplyScalar(speed).applyQuaternion(tmp.copy(camera.quaternion).invert());
    }else if(it.jumpHeld||aim){
      input.set(it.moveX,0,-it.moveZ).applyQuaternion(camera.quaternion);
      if(it.jumpHeld)input.add(up);
      input.clampLength(0,1).multiplyScalar(speed).applyQuaternion(tmp.copy(camera.quaternion).invert());
    }
  }
  function finish(step,velocity,state){
    if(!body)return;
    // A sphere at the previous sampled elevation blocks descent into
    // craters. Sweep the actual height field in the final kilometres.
    const steps=h<step.length()+25?clamp(Math.ceil(step.length()/.75),1,8):1;
    start.copy(relative);
    for(let i=1;i<=steps;i++){
      relative.copy(start).addScaledVector(step,i/steps);
      up.copy(relative).normalize();
      locate(relative.length());
      if(h<=0)break;
    }
    lastFloor=floor;
    if(deck&&h<.00005){
      // Settle into powered hover at the reference level. Tangential
      // flight, looking around and immediate ascent remain available.
      const inward=velocity.dot(up);
      if(inward<0)velocity.addScaledVector(up,-inward);
      relative.setLength(floor+Math.max(0,h));
      h=Math.max(0,h);state.free=false;
    }else if(walking||h<.00005){
      const inward=velocity.dot(up);
      if(!walking&&inward<=0&&(!G.intent.jumpHeld||G.player.ride?.rocket)){
        relative.setLength(floor);
        walking=true;state.free=false;
        velocity.setScalar(0);
      }else if(inward<0)velocity.addScaledVector(up,-inward);
      if(walking||h<0){relative.setLength(floor);h=0;}
    }
    observer.copy(center).add(relative);
  }
  function draw(renderer,camera,dt,bear,riding,chase,rider,pose){
    if(deck){
      deck.draw(renderer,camera,local,h,lat,lon,dt,pose,riding);
      arcs?.draw(renderer,camera,axes,relative,body.radius);
      return false;
    }
    if(!body||h>=patch.reach)return false;

    const {scene,sun,land}=patch;
    const it=G.intent,offset=land.position,close=h<.48;
    settle=clamp(settle+(walking?1:-1)*Math.min(dt,.08)/1.45,0,1);
    const landMix=smooth(settle,0,1),morph=1-smooth(h,.04,.48);
    const near=1-smooth(Math.log1p(h*40),.15,Math.log1p(.48*40));
    const under=(x,z)=>land.userData.heightAt(x-offset.x,z-offset.z)+offset.y;
    eye.aspect=camera.aspect;eye.fov=camera.fov;
    // Keep depth precision across distant ridges in the third-person view.
    eye.near=walking?Math.min(.65,3/Math.tan(camera.fov*rad/2)):clamp(h*2,.09,50);eye.updateProjectionMatrix();
    eye.quaternion.copy(local).multiply(camera.quaternion);
    sun.position.copy(center).negate();
    if(body.orbit)sun.position.add(body.center);
    sun.position.normalize().applyQuaternion(local);
    sun.intensity=2.55*smooth(sun.position.y,-.07,.08);
    patch.update(lat,lon,h);
    patch.fill.intensity=body.id==='Moon'||body.id==='Mars' ? .64:1.15+.54*(1-sun.intensity/2.55);
    actors.visible=walking;
    eye.position.copy(pose.saddle).negate().lerp(point.set(0,1.2,9),near)
      .lerp(point.set(0,0,7.8),landMix)
      .multiplyScalar(Math.tan(Math.PI/8)/Math.tan(camera.fov*rad/2)).applyQuaternion(eye.quaternion);
    eye.position.y+=1000*h+.31*(1-landMix)+(1.5+jump*.6)*landMix;
    eye.position.y=Math.max(eye.position.y,under(eye.position.x,eye.position.z)+.75);
    const saved=renderer.autoClear;
    try{
      renderer.autoClear=false;renderer.clearDepth();
      if(!close){renderer.render(scene,eye);return false;}
      rig.add(bear);
      if(bear.visible){
        // Carry the actual flight attitude through the change of render
        // scale. Level only for ground clearance in the last two metres.
        bear.quaternion.copy(eye.quaternion).multiply(pose.animal);
        point.set(0,0,1).applyQuaternion(bear.quaternion);
        if(!walking&&Math.hypot(point.x,point.z)>.04)mountHeading=Math.atan2(point.x,point.z);
        mountHeading??=yaw+Math.PI;
        if(walking&&riding&&Math.hypot(it.moveX,it.moveZ)>.01){
          const diff=yaw+Math.atan2(it.moveX,-it.moveZ)-mountHeading;
          mountHeading+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*9));
        }
        bear.quaternion.slerp(frame.setFromAxisAngle(northUp,mountHeading),1-smooth(h,.0005,.002));
        bear.position.set(riding?0:-3,h*1000+.31+(walking&&!riding?under(-3,0):0),0);
        if(!riding){
          // Match the chase companion's screen position at the seam.
          point.copy(pose.companion).multiplyScalar(Math.tan(Math.PI/8)/Math.tan(camera.fov*rad/2))
            .applyQuaternion(eye.quaternion).add(eye.position);
          bear.position.lerp(point,1-morph);
        }
        bear.userData.animate(pose.time,pose.power);
      }
      if(actors.visible){
        land.add(bear);bear.position.sub(offset);
        const alt=walking?jump:1000*h;
        walk(-offset.x,-offset.z,yaw,walking?it.moveZ:0,walking?it.moveX:0,dt,
          bear,alt,vertical,riding,cadence,()=>renderer.render(scene,eye));
      }else if(riding)rider(dt,()=>renderer.render(scene,eye));
      else renderer.render(scene,eye);
      return true;
    }finally{
      if(close)chase.stage.add(bear);
      renderer.autoClear=saved;
    }
  }
  return {prepare,finish,draw,spawn,approach,resume,clear,get body(){return body;},get walking(){return walking;},
    get walkRate(){return walkRate;},get site(){return groundedAt;},get height(){return h;},get up(){return up;},get floor(){return floor;},
    get feature(){return walking?patch?.sampleAhead(yaw):arcs?.feature;},get axes(){return axes;},get anchored(){return aim;},get relative(){return relative;}};
}

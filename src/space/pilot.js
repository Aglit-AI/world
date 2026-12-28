import {visibleDeep} from './deepSky.js';
import {hasSurface} from './surface.js';
import {envelope,photosphere} from './cloudDeck.js';
import {mu,LIGHT_SPEED} from './physical.js';
import {discs} from './discs.js';
import {poweredSpeed} from '../pet/travel.js';
import * as T from 'three';
import {LY,position,sightline,projectGlobe,globe,dispose} from './models.js';
import {radiusOf} from './sky.js';
import {t,number} from '../i18n.js';
import {compactKm,shortDistance} from '../distance.js';

// Hold at light speed briefly before continuing to interstellar speeds.
// Full sustained thrust beyond it doubles speed every two seconds.
const cruise=3*LY;
export const limit=1e9*LY;
export function compactLy(km){
  return km<.01*LY?compactKm(km):number(km/LY,{notation:'compact',maximumFractionDigits:2})+' '+t('space.ly','ly');
}

// Close to a world, movement alone remains steerable. A shallow power
// curve lets short transfers build speed without running away at lunar
// distances. Only an explicit boost can reach light speed and beyond.
function localSpeed(gap){
  return Math.min(.20*LIGHT_SPEED,110+.44*gap/(1+(gap/3000)**.45));
}

// Powered approach only. Distances are kilometres above the actual ground.
// Increase time to contact on final approach, down to a gentle walking speed.
// Never clamp the tangential component of a flyby or a ballistic orbit.
function closingLimit(gap,body){
  const h=Math.max(0,gap);
  // A star has no walking transition. Keep a steady apparent rate of
  // descent through the plasma, then ease into hover at the optical radius.
  if(photosphere(body)){
    const rate=T.MathUtils.lerp(1.16,.52,T.MathUtils.smoothstep(h/body.radius,.04,.32));
    return .0045+h*rate;
  }
  const normal=.0017+h*(.30+.60*h/(h+.45)+.65*h/(h+200));
  if(!hasSurface(body)&&body?.id!=='Earth')return normal;
  // Give each limb time to grow across the viewport, then hand back
  // the same low-speed controls. This only affects powered radial closure.
  const fraction=h/body.radius;
  const entry=(1-T.MathUtils.smoothstep(fraction,3,26))*T.MathUtils.smoothstep(h,.15,45)*
    (envelope(body)?T.MathUtils.smoothstep(fraction,.004,.15):1);
  return T.MathUtils.lerp(normal,.0017+.52*h,entry);
}

// Keep the camera at zero and project nearby bodies by their angular radius.
// The observer remains in double precision heliocentric kilometres.
export function pilot(scene,observer,signal,terrain,G){
  const velocity=new T.Vector3(),wanted=new T.Vector3(),delta=new T.Vector3();
  const lights=discs(scene);
  const targets=[],pool=[],nearbyStars=new Set();
  const meshes=new Map(),pending=new Set(),failed=new Map();
  let held=0,reference=null;
  // A saved flight below the nominal edge of the atmosphere must resume
  // at its true height until the local terrain supplies its elevation.
  let earthFloor=6371.002;
  const surface=body=>body.id==='Earth'?earthFloor/6371:
    terrain.body===body?terrain.floor/body.radius:hasSurface(body)?1:1.08;
  let primary=null;
  const state={free:false,orbit:false,rate:0,t:0,thrust:0,near:null,region:'',visible:[]};
  function reset(){
    lights.hide();terrain.clear();primary=null;state.free=state.orbit=false;reference=null;held=0;velocity.setScalar(0);state.near=null;state.rate=state.thrust=0;
    state.visible.length=0;
    for(const mesh of meshes.values())dispose(mesh);
    meshes.clear();
  }
  function load(body,now){
    if(pending.has(body)||failed.get(body)>now)return;
    pending.add(body);
    globe(body,signal).then(mesh=>{
      if(signal.aborted||!state.visible.includes(body))return dispose(mesh);
      meshes.set(body,mesh);scene.add(mesh);
    }).catch(error=>{
      if(!signal.aborted){failed.set(body,now+30000);console.warn('[space] approach',error);}
    }).finally(()=>pending.delete(body));
  }
  function update(dt,input,camera,bodies,current,model,date,now,floor,selected,named,nav){
    nearbyStars.clear();
    if(named)for(const star of named)nearbyStars.add(star.id);
    earthFloor=floor??6371.002;

    let carried=false;
    if(!nav.following&&(current.craft||current.minor)){
      const center=position(current,date);
      if(reference?.body===current){
        // Work from the last frame's relative offset. A small moving rock
        // can cover its entire diameter during a single long frame.
        delta.subVectors(observer,reference.center);
        carried=delta.lengthSq()<=reference.reach**2;
        if(carried)observer.copy(center).add(delta);
        reference.center=center;
      }else track(current,center,0);
    }else reference=null;
    targets.length=0;
    let source=null,strongest=0;

    let closest=Infinity,core;
    for(const body of bodies){
      if(body.galaxy)continue;
      if(body.id==='Sagittarius A*')core=body.center;
      const r=radiusOf(body);
      if(!r)continue;
      const center=body===reference?.body?reference.center:position(body,date),d=observer.distanceTo(center);
      // A first nudge near a small inspected object should use local thrust,
      // not the speed implied by the distance to the nearest major planet.
      if(carried&&body===current||!body.craft&&!body.minor)closest=Math.min(closest,Math.max(0,d-r));
      // Known stars outside this neighbourhood are already drawn by
      // the catalog. Avoid a gravity and collision pass for each one.
      if(body.star&&body!==selected&&body!==current&&body!==terrain.body&&!nearbyStars.has(body.id)&&
        d>Math.max(4000*r,.03*LY,velocity.length()*2))continue;
      const candidate=pool[targets.length]??={};
      candidate.body=body;candidate.r=r;candidate.center=center;candidate.d=d;
      targets.push(candidate);
      const pull=mu(body)/Math.max(d*d,r*r);
      if(pull>strongest){source=candidate;strongest=pull;}
    }
    const rock=targets.find(t=>hasSurface(t.body)&&(t.body===terrain.body||t.d<t.r*4)&&t.d<t.r*4.2);
    const active=rock?.body;
    terrain.prepare(active,active===current?model:meshes.get(active),date,state,velocity,camera,input,dt,nav.target===active&&!!active);
    if(rock){
      rock.d=terrain.relative.length();
      closest=Math.max(0,terrain.height);
      source=rock;
      state.up=terrain.up;
      state.inwardLimit=closingLimit(closest,active);
    }
    const guided=nav.target;
    const power=guided?1:input.length();
    // Translation of the gravity well is independent of the velocity
    // relative to it. The Earth controller already supplies this transport.
    if(source&&primary?.body===source.body&&!carried&&!nav.following&&!rock&&
       !(floor&&source.body.id==='Earth')&&source.d<source.r*150){
      observer.add(delta.subVectors(source.center,primary.center));
    }
    if(nav.following)nav.follow(date);
    // Store the old centre independently of the reusable frame entries.
    if(source){
      primary??={};
      primary.body=source.body;primary.center=source.center;
    }else primary=null;
    if(power)state.free=false;
    state.orbit=false;
    if(source){
      if(terrain.body===source.body)delta.copy(terrain.relative);
      else delta.subVectors(observer,source.center);
      const gm=mu(source.body),r=delta.length();
      const energy=velocity.lengthSq()/2-gm/r;
      if(energy<0){
        const h2=delta.cross(velocity).lengthSq();
        const peri=h2/(gm*(1+Math.sqrt(Math.max(0,1+2*energy*h2/(gm*gm)))));
        const clearance=source.body.id==='Earth'?100:hasSurface(source.body)?Math.min(25,source.r*.04):source.r*.08;
        state.orbit=peri>source.r+clearance;
      }
    }
    // Kick-drift-kick uses two inverse-square evaluations per frame.
    // No trajectory search, body-pair loop or catch-up iterations.
    function kick(){
      if(!source||!state.free)return;
      if(terrain.body===source.body)delta.copy(terrain.relative).negate();
      else delta.subVectors(source.center,observer);
      const r=Math.max(source.r*.75,delta.length());
      velocity.addScaledVector(delta,.5*dt*mu(source.body)/(r*r*r));
    }
    if(dt>0){
      if(guided){
        held=0;
        nav.guide(dt,date,state.boost);
      }else if(power){
        // Fine control near a surface. Sustained thrust crosses the scales
        // from planetary radii to interstellar distances without a mode switch.
        const currentSpeed=velocity.length(),c=LIGHT_SPEED;
        const burn=dt*Math.min(1.6,power);
        const it=G?.intent,mouse=it?.device==='kbm';
        wanted.copy(input);
        // Project forward thrust through the pointer using the active lens.
        // Add camera-relative strafe before normalising, as on the ground.
        // A drag, a locked pointer or a UI target supplies centred aim.
        const forward=mouse&&it.moveZ>0&&!it.jumpHeld&&!G.player.ride?.takingOff;
        if(forward&&!it.pointerLocked&&(it.aimX||it.aimY)){
          const projection=camera.projectionMatrix.elements;
          wanted.x-=wanted.z*it.aimX/projection[0];
          wanted.y-=wanted.z*it.aimY/projection[5];
        }
        wanted.normalize().applyQuaternion(camera.quaternion);
        const star=photosphere(active);
        const down=star?-wanted.dot(state.up):0;
        const approach=star?T.MathUtils.smoothstep(down,.025,.23):0;
        let speed;
        if(!state.boost||currentSpeed<c*.99999){
          // Recompute the burn at the current distance, even on one continuous
          // press from the ground. Extra thrust applies only on stellar entry.
          const base=T.MathUtils.clamp(closest*(.008+.12*approach),.032,300+1500*approach);
          const open=closest/(closest+5);
          const speedup=1+open*(state.boost?2.3:2.3-.85*T.MathUtils.smoothstep(closest,100,4000));
          speed=Math.min(c,poweredSpeed(currentSpeed*1000,burn*speedup,base*1000)/1000);
          if(!state.boost){
            const cap=Math.max(localSpeed(closest),approach*Math.min(.20*c,closest*2.6));
            // Release boost without discarding the current flight heading.
            speed=currentSpeed>cap?cap+(currentSpeed-cap)*Math.exp(-dt*4):Math.min(speed,cap);
          }
          held=state.boost?Number.EPSILON:0;
        }else{
          held+=burn;
          if(held<3&&currentSpeed<=c*1.00001)speed=c;
          else if(currentSpeed<cruise)speed=Math.min(cruise,currentSpeed*Math.exp(.75*burn));
          else speed=Math.min(limit,currentSpeed*2**(burn/2));
        }
        if(star){
          // Braking only the radial component can fling an angled approach
          // past the limb at light speed. Scale the whole commanded vector
          // during descent. Leave ascent, ballistic orbits and flybys free.
          const skim=(1-T.MathUtils.smoothstep(closest,.25,4))*
            (1-T.MathUtils.smoothstep(-down,0,.12));
          const braking=Math.max(approach,skim);
          const limit=state.inwardLimit/Math.max(.33,down)+.036;
          if(braking>0&&speed>limit)speed=limit/(braking+(1-braking)*limit/speed);
        }
        wanted.multiplyScalar(speed);
        // A narrow capture cone makes distant bodies reachable on touch.
        // Never turn the camera or affect strafing, reverse or radial thrust.
        if(input.z<-.98*power){
          // Directly aiming at an unresolved point should work on touch even
          // without first selecting it on the map. Never turn the camera.
          const cone=9*Math.tan(camera.fov*Math.PI/360)/innerHeight;
          let target=null,best=Infinity;
          for(const q of targets){
            if(star&&q.body===active)continue;
            if(q.body!==selected&&(q.d<q.r*12||q.body.minor||q.body.craft))continue;
            if(q.body===terrain.body)delta.copy(terrain.relative).negate().normalize();
            else delta.subVectors(q.center,observer).normalize();
            const error=1-delta.dot(wanted)/speed;
            if(error<(q.body===selected ? .0006 : .5*cone*cone)&&error<best){
              best=error;target=q;
            }
          }
          // Aid only a bearing that is actually drawn, never an invisible
          // catalogue entry. Diffuse objects have no collision surface.
          for(const body of visibleDeep){
            delta.subVectors(body.center,observer);
            const d=delta.length();
            if(d<.01*LY)continue;
            const error=1-delta.dot(wanted)/(d*speed);
            if(error<.5*cone*cone&&error<best){
              target={body,center:body.center,d,r:0};best=error;
            }
          }
          if(target){
            if(target.body===terrain.body)delta.copy(terrain.relative).negate().normalize();
            else delta.subVectors(target.center,observer).normalize();
            if(delta.dot(wanted)>speed*.9994){
              const gap=Math.max(0,target.d-target.r*surface(target.body));
              // Keep approach braking, but never redirect a mouse burn
              // toward a nearby marker or the last map selection.
              if(!mouse)wanted.copy(delta);
              wanted.setLength(Math.min(speed,closingLimit(gap,target.body)));
            }
          }
        }
        const alpha=1-Math.exp(-6*dt);
        const targetSpeed=wanted.length();
        // Filter heading independently of speed so the burn is frame-rate independent.
        const along=velocity.dot(wanted);
        if(currentSpeed<=.0001||forward&&state.boost)velocity.copy(wanted);
        else if(targetSpeed>0&&along>0){
          velocity.normalize().lerp(wanted.normalize(),alpha).setLength(targetSpeed);
        }else velocity.lerp(wanted,alpha);
      }else{
        held=0;
        if(!state.free)velocity.multiplyScalar(Math.exp(-1.35*dt));
        else kick();
        if(!state.free&&velocity.length()<.0001)velocity.setScalar(0);
      }
      if((rock||floor)&&state.up&&!state.free&&!(guided&&(guided===active||guided.id==='Earth'&&!rock))){
        const excess=-velocity.dot(state.up)-state.inwardLimit;
        if(excess>0)velocity.addScaledVector(state.up,excess);
      }
      // Begin braking before crossing into the finer terrain frame.
      // Keep tangential momentum, including on an unpowered orbital pass.
      if(!state.free){
        for(const {body,center,d,r} of targets){
          if(body===guided||body===terrain.body||body.craft||body.minor||(body.center&&!hasSurface(body))||d>r*800)continue;
          delta.subVectors(center,observer).normalize();
          const inward=velocity.dot(delta);
          const max=closingLimit(d-r*surface(body),body);
          if(inward>max){
            // Far away, slow only on an intercept course. Near a world
            // also protect oblique approaches without rotating the view.
            const cosine=inward/velocity.length();
            const miss=d*Math.sqrt(Math.max(0,1-cosine*cosine));
            const weight=1-T.MathUtils.smoothstep(miss/r,1.05,2);
            velocity.addScaledVector(delta,(max-inward)*weight);
          }
        }
      }
      // Sweep the whole step so a long frame cannot tunnel through a planet.
      let step=velocity.length()*dt;
      wanted.copy(velocity).normalize();
      for(const {body,center,r,d} of targets){
        // The active terrain samples the swept path itself. Keep the
        // sphere as a backstop for a full-planet crossing in one frame.
        if(body===terrain.body){
          if(step<r*.5)continue;
          delta.copy(terrain.relative).negate();
        }else delta.subVectors(center,observer);
        const along=delta.dot(wanted);
        if(along<=0||d-step>r*surface(body))continue;
        const perp=delta.cross(wanted).lengthSq();
        const chord=(r*surface(body))**2-perp;
        if(chord>0&&along-Math.sqrt(chord)<step){
          step=Math.max(0,along-Math.sqrt(chord));

          velocity.setScalar(0);held=0;state.free=false;
        }
      }
      if(rock)terrain.finish(wanted.multiplyScalar(step),velocity,state);
      else observer.addScaledVector(wanted,step);
      if(guided)nav.finish(date);
      kick();
    }
    state.rate=velocity.length();
    if(floor&&state.free&&source?.body.id==='Earth'&&source.d<7000){
      // Don't count the ground's sideways rotation as descent speed.
      const east=delta.set(0,1,0).cross(wanted.subVectors(observer,source.center)).multiplyScalar(7.292115e-5);
      state.rate=velocity.distanceTo(east);
    }
    state.thrust=power?Math.min(1,.15+Math.log1p(state.rate)/36):0;
    state.visible.length=0;state.near=null;
    model.visible=false;lights.begin(camera);
    let best=Infinity;
    for(const {body,center,r} of targets){
      delta.subVectors(center,observer);
      if(terrain.body===body)delta.copy(terrain.relative).negate();
      let d=delta.length(),ratio=d/r;
      const solar=!body.center&&!body.craft&&!body.minor;
      if(ratio>3500&&!solar&&!body.exoplanet)continue;
      if(body!==terrain.body&&ratio<surface(body)){
        if(!d)delta.set(0,0,-1);
        delta.setLength(surface(body)*r);
        observer.copy(center).sub(delta);
      }
      // Prioritize a nearby vehicle over the much larger Earth behind it.
      const rank=body.craft?ratio/10:ratio;
      if(ratio<(body.type==='hole'?100:10)&&rank<best){state.near=body;best=rank;}
      // Render the incoming light ray without moving the collision centre.
      const seen=solar?sightline(body,date,observer,center):center;
      if(seen!==center){delta.subVectors(seen,observer);d=delta.length();ratio=d/r;}
      const mesh=body===current?model:meshes.get(body);
      const depth=body.craft?5:50+Math.min(900,Math.log1p(d)*16);
      // Signed line-of-sight velocity, compressed for visibility even at
      // fictional superluminal speeds. No colour change on a transverse pass.
      const shift=solar&&d ? .22*Math.tanh(velocity.dot(delta)/(d*LIGHT_SPEED*.035)):0;
      if((solar||body.exoplanet)&&!lights.project(body,seen,delta,d,depth,!!mesh,body===selected,shift)){
        if(mesh)mesh.visible=false;
        if(ratio<3500&&(mesh||pending.has(body)))state.visible.push(body);
        continue;
      }
      state.visible.push(body);
      if(!mesh){load(body,now);continue;}
      if(mesh.material?.userData.shift)mesh.material.userData.shift.value=shift;
      mesh.position.copy(delta).setLength(depth);
      projectGlobe(mesh,body,seen,date,d,depth/Math.max(surface(body),ratio));
      if(body.id==='Earth'){
        // Match the spherical geodetic coordinates used by World near the ground.
        mesh.userData.atmosphere.value=T.MathUtils.smoothstep(d-r,220,490);
      }
      // Fade out the low-resolution shell under the local terrain. Its
      // triangles can bridge entire valleys and look like impassable walls.
      const fade=body!==terrain.body?1:envelope(body)?T.MathUtils.smoothstep(terrain.height/r,.015,.055):
        T.MathUtils.smoothstep(terrain.height,Math.min(8,r*.025),Math.min(35,r*.1));
      if(mesh.userData.corona)mesh.userData.corona.value=T.MathUtils.smoothstep(ratio,1.14,1.5);
      if(mesh.material&&(fade<1||mesh.userData.groundFade)){
        const blending=fade<1;
        if(mesh.material.transparent!==blending){
          mesh.material.transparent=blending;mesh.material.needsUpdate=true;
        }
        mesh.material.opacity=fade;mesh.userData.groundFade=blending;
      }
      mesh.visible=fade>0;
    }
    lights.end();
    for(const [body,mesh] of meshes)if(!state.visible.includes(body)){
      dispose(mesh);meshes.delete(body);
    }
    const host=state.near?.host;
    state.region=host||(observer.length()<.01*LY?t('space.solar','Solar System'):
      (core?observer.distanceTo(core):observer.length())<55000*LY?
      t('space.milky','Milky Way'):t('space.intergalactic','Intergalactic space'));
  }
  // Retain the reference from the last inspection frame. A single frame
  // of heliocentric travel is many station lengths.
  function track(body,center,range=observer.distanceTo(center)){
    // A portrait display or a zoomed-out inspection can start outside the
    // usual tracking radius. Include the actual inspection distance.
    reference={body,center,reach:Math.max(500,10*body.radius,1.25*range)};
  }
  // The same sky surrounds map arrivals and transfers before manual steering.
  function background(camera,bodies,date,current,destination){
    lights.begin(camera);
    for(const body of bodies){
      if(body===current||body===destination||body.center&&!body.exoplanet||body.craft||body.minor||body.galaxy||!body.radius)continue;
      const center=sightline(body,date,observer),d=delta.subVectors(center,observer).length();
      lights.project(body,center,delta,d,50+Math.min(900,Math.log1p(d)*16),false,false);
    }
    lights.end();
  }
  return {state,velocity,reset,update,meshes,track,background};
}

export function rateText(speed){
  if(speed>=.00005&&speed<1)return shortDistance(speed*1000,1)+'/s';
  return speed>=.001*LY?number(speed/LY,{notation:'compact',maximumFractionDigits:3})+' '+t('space.ly','ly')+'/s':
    compactKm(speed,speed<1?3:1)+'/s';
}

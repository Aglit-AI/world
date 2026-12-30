import * as T from 'three';
import {sceneTime} from '../../earth/districts/astronomy.js';
import {LY,position} from '../objects/models.js';
import {radiusOf} from '../sky/sky.js';
import {photosphere,envelope} from '../sky/cloudDeck.js';
import {hasSurface,hasGround} from '../surfaces/surface.js';
import {advance} from './vehicle.js';
import {distanceKm} from '../../../distance.js';
import {t,number} from '../../../i18n.js';

// Kilometres from the visible surface. Stay above the atmosphere handoff
// at Earth. Extended objects have a viewing distance, not a solid shell.
function clearance(b){
  if(b.craft)return Math.max(.045,b.radius*3);
  if(b.galaxy)return 1200*LY;
  if(b.nebula)return .05*LY;
  if(b.id==='Earth')return 110;
  const r=radiusOf(b);
  if(!r)return .001*LY;
  if(b.type==='hole')return 8*r;
  if(photosphere(b))return Math.min(50,r*.015);
  if(hasGround(b)&&!envelope(b))return 0;
  return T.MathUtils.clamp(r*.001,.35,4);
}

// One ordinary World interaction for the current sightline. The space
// loop bypasses ground quest updates, so it also owns focus and cleanup.
export function navigation(G,observer,terrain,signal,label,activate,limit,velocity,camera){
  let releaseBoost=false,route=null,candidate=null,alongside=null,previous=null;
  const delta=new T.Vector3(),offset=new T.Vector3();
  const tangent=new T.Vector3();
  const action={kind:'navigation',enabled:false,prompt:'',label:'',use};
  G.interactables.push(action);
  signal.addEventListener('abort',()=>{
    clear();
    const index=G.interactables.indexOf(action);
    if(index>=0)G.interactables.splice(index,1);
  },{once:true});

  function range(body,date){
    const local=terrain.body===body;
    if(local)delta.copy(terrain.relative).negate();
    else delta.subVectors(position(body,date),observer);
    return (local?terrain.height:delta.length()-(radiusOf(body)||0))-clearance(body);
  }
  function clear(){
    action.enabled=false;
    candidate=null;
    if(G.focus===action)G.focus=null;
  }
  function offer(body,date){
    if(G.mode!=='play'||G.uiHold||terrain.walking)return clear();
    if(route)body=route.body;
    else if(!body||body.pin||body===alongside||
      range(body,date)<=(clearance(body)?Math.max(.002,clearance(body)*.025):.00005))return clear();
    candidate=body;
    action.enabled=true;
    action.label=route?'':label(body);
    action.prompt=route?t('space.stopNavigation','Stop navigation'):t('space.navigate','Navigate');
    G.focus=action;
  }
  function cancel(){
    route=alongside=previous=null;
    clear();
  }
  function use(){
    if(!action.enabled||G.focus!==action||!candidate)return false;
    if(route){
      releaseBoost=!!G.intent.boost;
      velocity.setScalar(0);
      cancel();
      return true;
    }
    const body=activate(candidate);
    const km=range(body,new Date(sceneTime()));
    if(!(km>0)){clear();return false;}
    // Mirror the same continuous acceleration curve as map flights. Small
    // and distant destinations need progressively longer braking ramps.
    const scale=Math.max(.02,clearance(body)*.25);
    const curve=Math.max(.2,Math.log1p(km/scale));
    const peak=curve*Math.expm1(curve)/(Math.expm1(curve)-curve);
    const duration=Math.max(4+curve*1.04,km/limit*peak);
    route={body,km,curve,duration,t:0,remaining:km,factor:1,peak};
    // Fly over the near limb of an extended world. Sample the player's
    // up direction once. Looking around never steers the transfer.
    if(body.id==='Earth'||hasSurface(body)){
      const radius=radiusOf(body);
      const up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion);
      const right=new T.Vector3().crossVectors(delta,up).normalize();
      if(radius>0&&right.lengthSq()){
        const stop=clearance(body);
        const initial=Math.asin(radius/(radius+km+stop));
        // On short local hops keep the side trip local as well.
        const sweep=T.MathUtils.smoothstep(km/radius,.04,2);
        const bias=Math.asin(T.MathUtils.clamp(delta.dot(up)/delta.length(),-.18,.18));
        if(sweep)route.arc={radius,right,stop,sweep,previous:km,extra:initial*.9+bias};
      }
    }
    previous={x:G.intent.moveX,z:G.intent.moveZ};
    alongside=null;
    offer(body,new Date(sceneTime()));
    return true;
  }
  function input(it){
    if(!it.boost)releaseBoost=false;
    if(it.interact&&action.enabled&&G.focus===action){
      if(G.sys.quests?.interact)G.sys.quests.interact();
      else use();
      return;
    }
    if(!route&&!alongside)return;
    // Looking around is independent of the route. A held stick at the
    // instant of confirmation can be released without cancelling the trip.
    const moving=Math.hypot(it.moveX,it.moveZ)>.08;
    if(!moving)previous=null;
    if(it.jumpHeld||it.drop||moving&&(!previous||
      Math.hypot(it.moveX-previous.x,it.moveZ-previous.z)>.25))cancel();
  }
  function guide(dt,date,boost){
    const leg=route,b=leg.body;
    const km=range(b,date);
    if(!Number.isFinite(km)||km<=0){
      releaseBoost=!!boost;velocity.setScalar(0);cancel();return;
    }
    const boostLimit=Math.min(2,limit*leg.duration/(leg.km*leg.peak));
    leg.factor+=((boost?boostLimit:1)-leg.factor)*(1-Math.exp(-dt*4));
    advance(leg,dt*leg.factor);
    const scheduled=leg.t<.5?leg.km-leg.halfKm:leg.halfKm;
    // Work in the moving frame, always using today's position and actual
    // terrain clearance. No frame, including a late one, can pass the goal.
    const step=T.MathUtils.clamp(km-scheduled,0,Math.min(km,limit*dt));
    if(leg.arc){
      const {radius,right,stop,extra}=leg.arc;
      // The angle subtended by the sphere grows fastest near its surface.
      // Integrate the change at the actual clearance, in the moving frame.
      // Offset the endpoint along the sphere instead of rotating the camera.
      const angle=h=>.9*Math.asin(radius/(radius+Math.max(stop,.35)+h))+
        extra*T.MathUtils.smoothstep(1-h/leg.km,0,1);
      // Do not convert relief corrections into sideways thrust. A ridge
      // changes the vertical clearance, not the angular flight schedule.
      const turn=leg.arc.sweep*(angle(scheduled)-angle(leg.arc.previous));
      leg.arc.previous=scheduled;
      const d=delta.length();
      tangent.crossVectors(right,delta).normalize();
      velocity.copy(delta).setLength(step+(d-step)*2*Math.sin(turn*.5)**2)
        .addScaledVector(tangent,(d-step)*Math.sin(turn)).multiplyScalar(1/dt).clampLength(0,limit);
    }else velocity.copy(delta).setLength(step/dt);
    leg.remaining=km-step;
    if(leg.t===1&&leg.remaining<=.00001)leg.arriving=true;
  }
  // Stay beside an orbiter in its moving frame until the next manoeuvre.
  // The offset includes both Earth's translation and the spacecraft orbit.
  function follow(date){
    if(alongside)observer.copy(position(alongside,date)).add(offset);
  }
  function finish(date){
    if(!route)return;
    const b=route.body;
    if(b.craft&&observer.distanceTo(position(b,date))<500){
      alongside=b;
      offset.subVectors(observer,position(b,date));
    }
    if(terrain.walking){releaseBoost=!!G.intent.boost;cancel();return;}
    if(!route.arriving)return;
    // A final sideways step can cross a downslope. Keep descending
    // against the live height field until surface.finish takes over.
    if(!clearance(b)&&terrain.body===b&&terrain.height>.00005)return;
    releaseBoost=!!G.intent.boost;
    velocity.setScalar(0);
    route=null;
    clear();
  }
  function reading(compactLy){
    const km=route.remaining;
    const distance=km<10000?distanceKm(km):compactLy(km);
    const seconds=Math.max(1,Math.ceil((1-route.t)*route.duration/route.factor));
    const time=seconds<60?number(seconds)+'s':Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    return t('space.navigationEta','{distance} · ETA {time}',{distance,time});
  }
  return {input,offer,cancel,guide,follow,finish,reading,
    get holding(){return releaseBoost;},get focus(){return candidate;},get target(){return route?.body;},get following(){return alongside;}};
}

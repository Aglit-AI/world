import {isPremium} from './catalog.js';
import {t} from '../i18n.js';

// A swimmer can jump briefly without making the ocean a valid land spawn.
export function inWater(G){
  const p=G.player;
  return !!p && (p.state==='swim'||!!G.sys.real?.underwater||
    (!p.deck&&!p.seat&&!!G.sys.real?.oceanAt?.(p.pos.x,p.pos.z)&&
      p.pos.y<=G.sys.real.footHeight(p.pos.x,p.pos.z)+3));
}
export function canSummon(G,id,species){
  return !inWater(G)||abilities(id,species).dive;
}

// Feet of the mounted actor are the reference point on both sides of
// the Earth handoff. Local terrain can have a different vertical origin.
export function flightClearance(G){
  const {x,y,z}=G.player.pos;
  return Math.max(0,y-Math.max(0,G.sys.real?.footHeight?.(x,z)??0));
}
export function flightElevation(G){
  return Math.max(0,G.sys.real?.landElevation?.()||0)+flightClearance(G);
}

// Integrate quadratic drag at fixed density over one step. The analytic
// fraction cannot reverse velocity on a slow frame or fast re-entry.
// Standard lower atmosphere and an exponential upper-air approximation
// (https://www.grc.nasa.gov/www/k-12/airplane/atmosmet.html).
export function airRetention(meters,speed,dt,poweredMount){
  const h=Math.max(0,meters);
  if(h>=100000||dt<=0)return 1;
  const density=h<11000?1.225*(1-2.25577e-5*h)**4.25588:.364*Math.exp(-(h-11000)/6400);
  // Estimated mass (kg) and drag coefficient × area (m²). Both space
  // mounts use the same effective loaded vehicle profile.
  const mass=poweredMount?24000:75,dragArea=poweredMount?8.5:.4;
  return 1/(1+.5*density*dragArea*speed*dt/mass);
}

// An explicit rocket ride starts one burn. Steering takes over as soon
// as the feet clear the pad. Do not auto-accelerate into deep space.
export function rocketLift(ride,it,meters){
  if(!ride?.takingOff)return false;
  if(it.drop||it.jumpHeld||meters>=100000||(meters>10&&Math.hypot(it.moveX,it.moveZ)>.05))
    ride.takingOff=false;
  return ride.takingOff;
}

// Leave a small horizontal component so lookAt retains yaw at the poles.
export const flightPitch=Math.PI/2-.001;
// Powered descent in m/s. Constant optical flow at height blends into
// a stopping-distance curve and a 3 m/s touchdown. Free fall bypasses it.
export function descentSpeed(meters){
  const h=Math.max(0,meters);
  return Math.sqrt(9+20*h+.72*.72*h*h);
}

export const spacePet='galactic_bear';
// Metres per second. Integrate a gentle initial burn exactly, then
// increase acceleration with speed. Both flight controllers use this law.
export function poweredSpeed(speed,dt,scale=32){
  if(dt<=0)return speed;
  const k=.32+.1*Math.min(1,speed/145);
  return speed+(speed+scale)*Math.expm1(k*dt);
}
// Both controllers integrate the same burn from the current velocity.
// Inputs are m/s, seconds of throttle, and metres above the nearest surface.
export function flightSpeed(speed,burn,meters,boost,approach=0){
  const h=Math.max(0,meters),open=1-5000/(h+5000);
  const far=Math.max(0,Math.min(1,(h-100000)/3900000));
  const gain=boost?1.55+1.75*open:1+open*(2.3-.85*far*far*(3-2*far));
  const scale=Math.max(32,Math.min(300000+1500000*approach,h*(.008+.12*approach)));
  return poweredSpeed(speed,burn*gain,scale);
}
// Actual forward acceleration in m/s². Log compression keeps takeoff,
// interplanetary acceleration and the speed cap visually distinct.
export function enginePower(acceleration){
  const a=Math.max(0,acceleration);
  return .14+.43*Math.min(1,Math.log1p(a/5)/3)+.43*Math.min(1,Math.log1p(a/100)/12);
}
export function abilities(id,species){
  const dive=id==='dolphin_cat'||id==='turtle'||id==='dolphin'||species?.flee?.style==='dive';
  return {
    swim:isPremium(id)||dive||!!species?.swims||id==='cat_horse'||id==='winged_buffalo',
    dive,
    fly:isPremium(id)||id===spacePet||id==='rocket'||id==='winged_buffalo'||species?.gait==='flit'||species?.flee?.style==='fly',
    space:id===spacePet||id==='rocket'
  };
}
export function travelLabel(id,species){
  // Terrain support and flight prerequisites are not additional actions.
  if(id==='pet_slime')return t('pets.uplift','Uplift');
  if(id==='cat_horse')return t('pets.sprint','Sprint');
  const a=abilities(id,species);
  if(a.space)return t('pets.space','Space Travel');
  if(a.fly)return t('pets.fly','Fly');
  if(a.dive)return t('pets.dive','Dive');
  return a.swim?t('pets.swim','Swim'):'';
}

// The slime and sea pets share a ballistic hop and a brief landing beat.
export function hopPhase(phase,dt,speed){
  return (phase+dt*(1.75+speed*.13))%1;
}
export function hopHeight(phase,speed){
  const u=Math.min(1,phase/.8);
  return 4*u*(1-u)*Math.min(.55,.2+speed*.045)*Math.min(1,speed/1.4);
}
export function landHop(actor,dt,speed,wet){
  actor.bounce=wet||speed<.07?0:hopPhase(actor.bounce||0,dt,speed);
  return hopHeight(actor.bounce,speed);
}

// The swimming rig is centred at the waterline. Clear the fins on land.
export function poseFish(root,actor,dt,wet){
  const hop=landHop(actor,dt,actor.speed,wet);
  root.position.y+=.56+hop;
  root.rotation.x=hop*.32;
}

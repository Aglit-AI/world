import {instruments} from '../berkeley/instruments.js';
import {motor} from '../berkeley/motor.js';
import {sfxOut} from '../audio.js';
import {chassisMotion} from '../berkeley/impactFx.js';
import {roadSpeed,shortDistance,launchLabel} from '../distance.js';
import {transmission} from '../berkeley/driving.js';
import {premium,isPremium} from '../pet/catalog.js';
import {ownsPet,refreshPets} from '../pet/shop.js';
import {outfit} from '../pet/outfits.js';
import {poseFish,abilities,inWater,canSummon,enginePower} from '../pet/travel.js';
// =============================================================================
import {t as translate} from '../i18n.js';
// World: mount/index.js — everybody's own Duck Horse (MOUNT.md).
// Free from the first minute, in old saves too; its look is kept with the journey in G.world.mount (look.js).
//   Z (or the round button on a touch screen) calls it; it gallops over and you are up. Z again, and you are down.
//   It trots, gallops, jumps, lands softly like a cat and swims with its head up. It will not go indoors or into
//   a temple, and a hit in a fight knocks the rider off.
//   getLook() / setLook(look)   the player's Duck Horse; setLook cleans it, shows it and saves it
//   riding()                    what other players see: { k: look, r: 0 at home | 1 riding | 2 out } (relay.js, friends.js)
// player.js reads three hooks while riding: P.ride = { h, flight } (seat height and powered flight), P.rideMul, P.rideJump.
// =============================================================================
import { G, C, on, emit, heroStats, heightAt, slopeAt, inWorld } from '../core.js';
import { cleanLook, sameLook, starterLook, DEFAULT_LOOK } from './look.js';
import { buildMount, mountLook, companion } from './companion.js';
import { buildCatHorse } from './model.js';
import { cleanName } from '../pet/look.js';
import { pastureMounts } from './pasture.js';
import * as sfx from './sound.js';
import * as friends from './friends.js';

export { buildCatHorse, cleanLook };
const RIDE_MUL = 1.55, RIDE_JUMP = 1.15, DEEP = 1.35;      // a Duck Horse wades up to about its chest
const damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const voices = () => !ship && m?.look.form!==buffalo && m?.look.form!==bear && m?.look.form!==bike && !(G.settings && G.settings.voices === false);
const say = (t) => { const u = G.sys.ui; if (u && u.toast) u.toast(t, 'info'); };

let scene = null, playing = false, m = null;
const fish='dolphin_cat', cat='cat_horse', buffalo='winged_buffalo', bear='galactic_bear', bike='bike';
// the Duck Horse in the world: where it is, where it is heading, and what it is doing
const s = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, vy: 0, speed: 0, shown: false, coming: false, riding: false, air: false,
  swim: false, stillT: 0, stepT: 0, purrT: 12, stuck: 0, noRideT: 0, detailT: 0, odd: false, hint: false };
const st = { speed: 0, air: false, vy: 0, swim: false, still: true, fight: false };
let post = null, insideTemple = false, templeT = 0;
const _r = { x: 0, z: 0, hit: false };

export const getLook = () => cleanLook(G.world && G.world.mount);
export const isRiding = () => s.riding;
export const isOpen = () => false;

function rebuild(look) {
  if (m) m.dispose();
  m = buildMount(mountLook({...look,outfit:G.world.outfits?.[G.world.stable?.active]}, G.world.stable?.active || G.world.companion)); m.root.visible = s.shown; scene.add(m.root); place();
  if (post) post.label = m.look.name;
  if (btn) btn.setAttribute('aria-label', m.look.form ? translate('mount.ride','Ride {name} or hop down',{name:m.look.name}) : translate('mount.cat','Call Duck Horse or hop down'));
}

// Rideable companions share one saddle slot, independent of the catch limit.
// Retain the player's original title choice and their custom Duck Horse look.
function setupStable(){
  const w=G.world,old=w.stable,choice=isPremium(w.companion)?'':mountLook(w.mount,w.companion).form||'';
  const valid=id=>id===fish&&!!G.sys.real||ownsPet(id)||id===cat||id===buffalo||id===bear||id===bike||!!choice&&id===choice;
  const resume=old?.choice===choice&&valid(old.active);
  const active=resume?old.active:choice||cat;
  // A starter mount is available in Pets, but only a saved summon replaces the slime.
  const shown=resume&&old.shown===true;
  const farm=Array.isArray(old?.farm)?[...new Set(old.farm.filter(id=>(valid(id)||id==='pet_slime'&&!choice)&&(!shown||id!==active)))]:[];
  w.stable={choice,active,shown,farm,names:old?.names || {}};
  if (shown || w.pets?.list?.some(q=>q && !q.rest)) G.sys.pet.setLook({stay:true});
}
function stableInfo(){
  const {choice,active,shown,farm}=G.world.stable;
  const chicken=translate('animal.winged_buffalo.name','Buffalo Chicken');
  const entries=[{id:cat,name:G.world.mount.name,type:'Duck Horse'},{id:buffalo,name:chicken,type:chicken}];
  const bearName=translate('pets.bear','Galactic Bear');
  entries.push({id:bear,name:bearName,type:bearName});
  for(const [id,spec] of Object.entries(premium)){
    if(!ownsPet(id))continue;
    const name=translate('animal.'+id+'.name',spec.name);
    entries.push({id,name,type:name});
  }
  const extra = companion(choice);
  if (extra) entries.push({id:choice,name:extra.name,type:'Companion'});
  if(G.sys.real){
    const name=translate('dive.cat','Cat Fish');
    entries.push({id:fish,name,type:name});
  }
  if(G.sys.pet)entries.unshift({id:'pet_slime',name:G.sys.pet.getLook().name,type:translate('pets.magicalSlime','Magical Slime')});
  entries.push({id:bike,name:'Bicycle',type:'Bicycle'});
  for(const p of entries){
    if(p.id!==cat&&p.id!=='pet_slime')p.name=cleanName(G.world.stable.names[p.id],p.name);
    p.shown=p.id==='pet_slime'?!!activeSlime():p.id===active&&shown;
    p.farm=!p.shown&&farm.includes(p.id);
    p.riding=p.id!=='pet_slime'&&p.shown&&s.riding;
  }
  return entries;
}
function activeSlime(){
  const pet=G.sys.pet.companion();
  return pet&&!pet.look.stay?pet:null;
}
function visibleCompanion(){
  const stable=G.world?.stable;
  if(!stable||stable.active===bike||!s.shown||!m?.root?.visible)return null;
  const name=stable.active===cat?m.look.name:cleanName(stable.names?.[stable.active],m.look.name);
  return {x:s.x,y:s.y,z:s.z,name};
}
function dress(id, raw){
  if(isPremium(id)&&!ownsPet(id))return;
  const style=outfit(id,raw);
  if(!style)return;
  (G.world.outfits??={})[id]=style;
  if(G.world.stable?.active===id)rebuild(getLook());
  remember();
}
function remember(){
  emit('save:request',{});emit('pets:changed',{});
}
function rename(id,value){
  const item=stableInfo().find(entry=>entry.id===id);
  if(!item)return '';
  const name=cleanName(value,item.name);
  if(id==='pet_slime')G.sys.pet.setLook({name});
  else if(id===cat)setLook({name});
  else G.world.stable.names[id]=name;
  remember();
  return stableInfo().find(entry=>entry.id===id).name;
}
function restMount(){
  if(!G.world?.stable?.shown)return;
  if(s.riding)dismount();
  G.world.stable.shown=false;s.coming=false;show(false);post.enabled=false;
}
function manage(id,action){
  if(!playing||!m||isOpen()||!stableInfo().some(p=>p.id===id))return false;
  if(!['summon','ride','dismiss','farm'].includes(action))return false;
  const stable=G.world.stable,bring=action==='summon'||action==='ride';
  if(G.sys.space?.airborne&&bring&&id!==bear){
    say(translate('mount.spaceOnly','This companion needs solid ground.'));return false;
  }
  if(bring&&(!canSummon(G,id)||noRideHere()||G.player.deck)){say(translate('mount.ground','Call your companion outside on dry land.'));return false}
  if(bring&&id===bike&&!canCycle()){say(translate('mount.bike','Call your bicycle on dry ground.'));return false}
  if(action==='ride'&&id===fish)return false;
  if(action==='ride'&&id==='pet_slime')return G.sys.pet.uplift();
  if(action==='ride'&&(G.combat.inCombat||G.player.seat||G.player.action||G.player.carryMul&&G.player.carryMul!==1)){
    say(translate('mount.busy','Finish your current action before riding.'));return false;
  }
  if(bring && G.sys.pet.companion()?.s.held){say(translate('mount.slime','Set your slime down first.'));return false}
  if(bring)emit('pet:select',{kind:id==='pet_slime'?'slime':'mount'});
  if(id==='pet_slime'){
    if(G.sys.pet.companion()?.s.held){say(translate('mount.slime','Set your slime down first.'));return false}
    G.sys.pet.setLook({stay:!bring});
    if(bring)G.sys.pet.call();
  }else if(bring){
    if(s.riding)dismount();
    if(stable.active!==id){stable.active=id;rebuild(getLook())}
    stable.shown=true;s.coming=false;
    s.vx=s.vz=s.vy=s.stuck=s.speed=0;s.air=s.swim=false;
    arrive(true);
    if(action==='summon' && id!==bike && id!==fish) rideHint();
    if(action==='ride'||G.sys.space?.airborne&&id===bear){
      mount();
      if(G.sys.space?.airborne){
        s.y=G.player.pos.y;s.air=true;place();
        if(G.player.model)G.player.model.position.copy(G.player.pos);
      }
    }
  }else if(stable.active===id){
    if(s.riding)dismount();
    stable.shown=false;s.coming=false;show(false);post.enabled=false;
  }
  stable.farm=stable.farm.filter(k=>k!==id);
  if(action==='farm')stable.farm.push(id);
  remember();return true;
}
/** Any input is cleaned first. save: false only shows it. */
export function setLook(look, { save = true } = {}) {
  const l = cleanLook(look, getLook());
  if (!m || !sameLook(m.look, l)) rebuild(l);
  if (save && G.world) {
    const was = G.world.mount; G.world.mount = l;
    if (!was || !sameLook(cleanLook(was), l)) { emit('mount:changed', { look: l }); emit('save:request', {}); }
  }
  return l;
}

/** Where the rules say no Duck Horse: inside a house or a temple. */
function canCycle() { return G.player.grounded && !G.player.deck && G.player.state !== 'swim'; }
function noRideHere() { return !!(G.env && G.env.indoors) || insideTemple; }
// A dismounted companion must use the same solid roof as the rider.
function support(x,z,y) {
  return Math.max(heightAt(x,z),G.sys.climb?.solids?.floor(x,z,y+.45)??-Infinity);
}
function free(x, z, r = 0.6, y=s.y) {
  if (!inWorld(x, z, 4) || slopeAt(x, z) > 0.9) return false;
  const w = G.sys.world; if (!w || !w.resolveCircle) return true;
  _r.hit = false; w.resolveCircle(x, z, r, _r, y+.45); return !_r.hit;
}
const depth = (x, z) => -heightAt(x, z);

// ---- the player's own commands ----
/** Z / the touch button: call it, get up, get down. */
function rideHint(){
  if(!G.sys.space && document.documentElement.classList.contains('world-keyboard'))
    say(translate('pets.rideHint','Press R to ride and R again to dismount.'));
}
export function call() {
  if (G.sys.space || !playing || !m || G.mode !== 'play' || G.uiHold || isOpen()) return false;
  if (s.riding) { dismount(); return true; }
  if(inWater(G))return false;
  if(activeSlime())return G.sys.pet.uplift();
  if(m.look.form===fish)return !G.world.stable.shown&&manage(fish,'summon');
  const p = G.player;
  if (m.look.form === bike && !canCycle()) return false;
  if (p.deck) { say(translate('mount.land','Your companion would rather stay on land.')); return false; }                  // aboard a skiff (sea/)
  if (noRideHere()) { say(translate('mount.outside','Your companion waits outside.')); return false; }
  if (G.player.carryMul && G.player.carryMul !== 1) { say(translate('mount.drop','Put it down first.')); return false; }
  const stable=G.world.stable;
  if(G.sys.pet.companion()?.s.held)return false;
  emit('pet:select',{kind:'mount'});
  if(!stable.shown){if(stable.active!==bike)rideHint();stable.shown=true;stable.farm=stable.farm.filter(k=>k!==stable.active);remember()}
  const d = Math.hypot(s.x - p.pos.x, s.z - p.pos.z);
  if (s.shown && d < 3.2 && !s.swim) { mount(); return true; }
  if (!s.shown || d > 40) arrive();
  s.coming = true; if (voices()) sfx.meow(s.x, s.z, { pitch: pitch() });
  emit('mount:called', {});
  if (G.quests && G.quests.flags) G.quests.flags['mount.met'] = 1;
  return true;
}
const pitch = () => 1.05 / (m ? m.look.size : 1);
/** Appear a little way behind the hero, on open dry ground, and gallop in. */
function arrive(nearby = false) {
  const p = G.player, back = p.yaw + Math.PI;
  for (const [dist, turn] of nearby ? [[2.6, 1.35], [2.6, -1.35], [3, 2.2]] : [[14, 0], [14, 0.7], [14, -0.7], [9, 1.4], [9, -1.4], [5, 0], [3, 2.2]]) {
    const x = p.pos.x + Math.sin(back + turn) * dist, z = p.pos.z + Math.cos(back + turn) * dist;
    if (free(x, z, .6, p.pos.y) && support(x,z,p.pos.y) > -DEEP * .6 && (!p.grounded || support(x,z,p.pos.y)>=p.pos.y-2)) { s.x = x; s.z = z; s.y = Math.max(support(x,z,p.pos.y), 0); s.yaw = Math.atan2(p.pos.x - x, p.pos.z - z); show(true); return; }
  }
  s.x = p.pos.x; s.z = p.pos.z; s.y = p.pos.y; s.yaw = p.yaw; show(true);
}
function show(v) { s.shown = v; if (m) m.root.visible = v; }
// A vehicle borrows the saddle without becoming a saved pet.
let ship=null,retiring=null;
function disposeVehicle(root){
  root.removeFromParent();
  root.traverse(part=>{
    if(!part.isMesh)return;
    if(part.isInstancedMesh)part.dispose();
    part.geometry.dispose();
    if(Array.isArray(part.material))for(const mat of part.material)mat.dispose();
    else part.material.dispose();
  });
}
function finishExitHull(){
  if(retiring)disposeVehicle(retiring);
  retiring=null;
}
function finishExit(){
  finishExitHull();G.player.rocketExit=null;
}
function fadeVehicle(){
  const t=G.player.rocketExit??1;
  if(t>=.66){finishExitHull();return;}
  const u=Math.max(0,(t-.07)/.59);
  const opacity=1-u*u*(3-2*u);
  for(const [mat,start] of retiring.userData.fade)mat.opacity=start*opacity;
}
let pendingCar=null;
function carReady(){
  const p=G.player;
  return playing&&m&&G.mode==='play'&&!G.uiHold&&!G.sys.space&&!G.sys.real?.arrivalPending&&
    canCycle()&&!inWater(G)&&!p.seat&&!p.action&&!p.climb?.on&&p.state!=='dead'&&
    !G.combat.inCombat&&(!p.carryMul||p.carryMul===1)&&!G.sys.pet?.companion()?.s.held;
}
function rideVehicle(build,id='rocket') {
  if(id==='car'&&!carReady()){
    pendingCar=build;
    say(translate('drive.wait','Car requested. It will arrive when you’re free on dry ground. Tap Cancel in Equipment to stop.'));
    return;
  }
  pendingCar=null;
  if (!playing || !m || inWater(G) || (id!=='car'&&noRideHere()) || G.player.deck ||
      G.combat.inCombat || G.player.seat || G.player.action || (G.player.carryMul && G.player.carryMul!==1) ||
      G.sys.pet.companion()?.s.held) {
    say(translate('mount.ground','Call your companion outside on dry land.'));
    return;
  }
  if(s.riding)dismount();
  emit('pet:select',{kind:'mount'});
  restMount();
  finishExit();
  ship=build();
  ship.userData.car=id==='car';
  scene.add(ship);
  mount();
  positionVehicle();
}
const clampBank=()=>Math.max(-.45,Math.min(.45,G.intent.lookX*5));
function localBurn(dt){
  const p=G.player,ride=p.ride;
  if(!ride?.space||!dt)return 0;
  const v=p.vel,speed=Math.hypot(v.x,v.y,v.z);
  const acceleration=(speed-(ride.lastSpeed??speed))/dt;
  ride.lastSpeed=speed;
  const thrust=ride.takingOff||G.intent.jumpHeld||Math.abs(G.intent.moveZ)>.05||Math.abs(G.intent.moveX)>.05;
  return thrust&&!p.grounded?enginePower(acceleration):0;
}
function dashboard(p){
  const r=p.ride;
  if(!r.meter){
    instruments(r);
    r.notice=document.createElement('strong');
    r.notice.style.cssText='position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);width:max-content;max-width:82vw;color:#241908;background:#ffce60;border:2px solid #fff1c4;border-radius:10px;box-shadow:0 3px 0 #572e1c,0 5px 14px #12182766;padding:6px 14px;font-size:clamp(15px,4.5vw,21px);line-height:1.2';
    (r.board||r.meter).append(r.notice);
    document.getElementById('ui-root')?.append(r.meter);
  }
  r.meter.hidden=G.mode!=='play';
  r.updateDial(roadSpeed(Math.hypot(p.vel.x,p.vel.z)));
  const parts=[];
  const hero=G.party.heroes[p.heroId];
  if(hero&&r.healthHp!==hero.hp){
    r.healthHp=hero.hp;
    r.healthPct=Math.ceil(100*hero.hp/heroStats(p.heroId).maxHp);
  }
  if(r.healthPct<100)parts.push('♥ '+r.healthPct+'%');
  const hit=r.cooldown>0;
  if(r.notice.hidden===hit)r.notice.hidden=!hit;
  if(hit){
    const kind=r.impact==='person'?translate('drive.stop','Pedestrian stop'):
      r.impact==='tree'?translate('drive.tree','Tree hit'):translate('drive.crash','Impact');
    const text=kind+(r.hitSpeed>=1?'  ·  '+roadSpeed(r.hitSpeed):'');
    if(r.notice.textContent!==text)r.notice.textContent=text;
  }else if(r.slide)parts.push(translate('drive.slide','Drift'));
  if(r.damage>.02)parts.push(translate('drive.power','Power {value}%',{value:Math.round(100-60*r.damage)}));
  if(r.pursuit){
    const s=r.pursuit;
    parts.push(s.held?tally('drive.boxed','Stopped · {n} s',2.25-s.held):
      s.lost?tally('drive.lost','Lose patrols · {n} s',8-s.lost):
      translate('drive.police','Pursuit · {n} units',{n:s.units}));
  }else if(r.limit)parts.push(translate('drive.limit','Limit {n}',{n:roadSpeed(r.limit/3.6)}));
  function tally(key,text,seconds){return translate(key,text,{n:Math.ceil(seconds)})}
  if(!r.street)r.raceDisplay?.(null);
  if(r.street){
    const l=r.street;
    const check=translate('drive.check','Gate {index}/{total} · {distance}',{index:l.next+1,total:l.count,distance:shortDistance(l.distance)});
    const go=translate('drive.go','Go!');
    if(r.raceDisplay)r.raceDisplay(l,check,go);
    else parts.push(l.time<0?Math.ceil(-l.time):l.time<.85?go:'P'+l.place+'/4 · '+l.time.toFixed(1)+' s',l.arrow+' '+check);
  }else if(r.finish&&r.finish.left>0){
    parts.push(translate('drive.finish','Finish · P{place}/4 · {time} s',r.finish));
  }else if(r.lap){
    const l=r.lap,goal=l.count&&l.gates[l.next]||l;
    const distance=shortDistance(Math.hypot(goal.x-p.pos.x,goal.z-p.pos.z));
    parts.push(translate('drive.lap','Lap {number} · {time} s',{number:l.count+1,time:l.elapsed.toFixed(1)}));
    if(l.count)parts.push(translate('drive.best','Best {time} s',{time:l.best.toFixed(2)}));
    parts.push(l.count&&l.next<l.gates.length?translate('drive.gate','Gate {number} · {distance}',{number:l.next+1,distance}):
      translate('drive.line','Start · {distance}',{distance}));
  }else if(r.result||r.ready&&r.elapsed)parts.push(launchLabel()+' · '+(r.result||r.elapsed).toFixed(2)+' s');
  const label=parts.join('   ·   ');
  r.reading.style.display=label?'block':'none';
  if(r.reading.textContent!==label)r.reading.textContent=label;
}
function positionVehicle(dt=0,yaw=G.cam.yaw+Math.PI,pitch=-G.cam.pitch,bank=0,velocity=G.player.vel,power=localBurn(dt)){
  ship.position.copy(G.player.pos);
  if(ship.userData.car){
    const p=G.player;
    if(p.ride?.car){
      const burst=p.ride.burst;
      chassisMotion(scene,ship,p,dt,G.three?.camera);dashboard(p);
      if(dt>0&&G.mode==='play'&&!G.uiHold){
        const r=p.ride;
        if(!r.motor){
          const bus=sfxOut();
          if(bus)r.motor=motor(bus,r.type);
        }
        r.motor?.tick(r,Math.hypot(p.vel.x,p.vel.z));
      }
      if(burst){
        sfx.collision(burst.kind,burst.force);
        if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
          G.cam.shake=Math.max(G.cam.shake||0,.105*burst.force);
      }
    }
    return;
  }
  ship.position.y+=11;
  const p=G.player;
  const clearance=G.sys.space?25:p.pos.y-Math.max(0,support(p.pos.x,p.pos.z,p.pos.y));
  // Settle the fins onto the ground progressively before contact.
  const u=Math.min(1,Math.max(0,(clearance-1)/23)),flare=u*u*(3-2*u);
  ship.userData.aim(dt,yaw,pitch,bank,p.grounded?0:Math.min(flare,p.airTime*1.3),
    power,velocity);

}
function mount() {
  if(!ship&&m.look.form===fish)return;
  if(inWater(G)){s.coming=false;return}
  const p = G.player;
  if (!ship && m.look.form === bike && !canCycle()) { s.coming = false; return; }
  if(!ship)m.rider?.(p.hum);
  s.riding = true; s.coming = false;
  p.ride = { h: m.seatY, flight: abilities(m.look.form).fly, gallop: !m.look.form }; p.rideMul = RIDE_MUL; p.rideJump = RIDE_JUMP;
  if(ship?.userData.car){p.ride=transmission(...ship.userData.chassis);
    p.ride.axle=ship.userData.axle;
    p.ride.view=ship.userData.view||0;p.ride.eye=ship.userData.eye;p.rideMul=1;p.rideJump=1;
    p.vel.x=p.vel.z=0;}
  else if(ship||m.look.form===bear){
    p.ride={h:ship?14:m.seatY,flight:true,space:true,rocket:!!ship,descending:false};
    // Both space mounts launch on boarding. Summoning never starts a burn.
    p.ride.takingOff=G.sys.space ? !G.sys.space.airborne : p.grounded;
    if(ship)p.ride.contact=ship.userData.contact;
  }
  else if (m.look.form === bike) { p.ride.bike = true; p.rideJump = 1; }
  s.x = p.pos.x; s.z = p.pos.z; s.yaw = p.yaw;
  if (!p.ride.car&&voices()) sfx.trill(s.x, s.z, { pitch: pitch() });
  emit('mount:ride', { on: true }); post.enabled = false;
}
/** Down again. knocked: thrown off by a hit (the hero tumbles; the Duck Horse shies away). */
export function dismount(knocked = false, impact = false) {
  if (!s.riding) return;
  if(ship){
    if(impact&&G.player.ride?.rocket&&!G.sys.space){
      retiring=ship;
      retiring.userData.burn(0,0);
      const fade=retiring.userData.fade=[];
      retiring.traverse(part=>{
        if(!part.isMesh||part===retiring.userData.jet)return;
        part.material.transparent=true;part.material.depthWrite=false;
        fade.push([part.material,part.material.opacity]);
      });
    }else disposeVehicle(ship);
    ship=null;
  }else m.rider?.(null);
  const p = G.player;
  if(p.ride?.car){p.ride.fx?.dispose();p.ride.tracks?.dispose();p.ride.motor?.dispose();p.ride.street?.dispose();p.ride.meter?.remove();p.vel.x=p.vel.z=0}
  if(p.ride?.attitude&&p.model)p.model.rotation.set(0,p.yaw,0);
  s.riding = false; p.ride = null; p.rideMul = 1; p.rideJump = 1;
  // the Duck Horse steps forward and to the side so the hero is standing free
  const side = s.yaw + Math.PI / 2 * (knocked ? -1 : 1);
  s.vx = Math.sin(side) * (knocked ? 4 : 2) + Math.sin(s.yaw) * 1.5; s.vz = Math.cos(side) * (knocked ? 4 : 2) + Math.cos(s.yaw) * 1.5;
  s.stillT = 0;
  if (knocked && voices()) sfx.meow(s.x, s.z, { pitch: pitch() * 1.2, short: true });
  emit('mount:ride', { on: false, knocked });
}

// ---- once a frame ----
function rideFrame(dt) {
  const p = G.player, ps = p.state;
  // things you cannot do on a Duck Horse: you get down first
  if ((!p.ride.car&&noRideHere()) || ps === 'climb' || (ps === 'glide' && !p.ride.flight) || ps === 'plunge' || ps === 'dead' || p.seat || p.action || (p.carryMul && p.carryMul !== 1)) { dismount(); return; }
  // Jumping or going over an edge leaves the bike on the ground.
  if ((p.ride.bike||p.ride.car&&ps!=='air') && !canCycle()) { dismount(); return; }
  if(!ship)m.rider?.(p.hum);
  const was = s.air;
  s.vx = p.vel.x; s.vz = p.vel.z; s.vy = p.vel.y; s.x = p.pos.x; s.z = p.pos.z; s.yaw = p.yaw;
  s.swim = ps === 'swim'; s.air = !p.grounded && !s.swim;
  s.speed = Math.hypot(s.vx, s.vz);
  if (s.swim) s.y = -1.05 * m.look.size + Math.sin(G.time.now * 2.1) * 0.03;
  else s.y = p.pos.y;
  p.ride.h = ship ? (p.ride.car?0:14) : s.y + m.seatY - p.pos.y;
  if (s.air && !p.ride.car && p.fallStart > p.pos.y + 5) p.fallStart = p.pos.y + 5;      // a cat always lands softly
  if (was && !s.air && !s.swim && !p.ride?.car) sfx.step(s.x, s.z, { hard: 1 });
}
const rideRange = 4.5;
function walkFrame(dt) {
  const p = G.player, dx = p.pos.x - s.x, dz = p.pos.z - s.z, d = Math.hypot(dx, dz);
  if (d > 160) { show(false); s.coming = false; return; }                       // left far behind: it waits at home
  if (s.coming && noRideHere()) s.coming = false;
  // follow loosely: stand off to the side; come right up when called
  let tx, tz, want;
  if (s.coming) { tx = p.pos.x; tz = p.pos.z; want = d > 10 ? 12 : d > 3 ? 7 : 3; }
  else {
    const side = p.yaw - Math.PI / 2;
    tx = p.pos.x + Math.sin(side) * 2.6 - Math.sin(p.yaw) * 1.2; tz = p.pos.z + Math.cos(side) * 2.6 - Math.cos(p.yaw) * 1.2;
    const td = Math.hypot(tx - s.x, tz - s.z);
    // Follow until safely inside Ride range even when already near the side offset.
    want = d < rideRange - 0.5 ? 0 : d > 18 ? 11 : d > 8 ? 7.5 : 3;
    if (noRideHere()) want = 0;                                                  // waits outside
  }
  const ax = tx - s.x, az = tz - s.z, al = Math.hypot(ax, az) || 1;
  const fx = want ? (ax / al) * want : 0, fz = want ? (az / al) * want : 0;
  s.vx = damp(s.vx, fx, 3, dt); s.vz = damp(s.vz, fz, 3, dt);
  let nx = s.x + s.vx * dt, nz = s.z + s.vz * dt;
  const deep = support(nx,nz,s.y) < -DEEP;
  if (!free(nx, nz) || (m.look.form === bike && support(nx,nz,s.y) < -0.4) || (deep && !s.coming && depth(p.pos.x, p.pos.z) < DEEP)) {     // blocked, or would swim for no reason
    s.vx *= 0.5; s.vz *= 0.5; nx = s.x; nz = s.z; if (want) s.stuck += dt;
  } else s.stuck = Math.max(0, s.stuck - dt);
  s.x = nx; s.z = nz; s.speed = Math.hypot(s.vx, s.vz);
  if (s.stuck > 2.5 && d > 6) { s.stuck = 0; arrive(); }                       // find another way round
  const surface=support(s.x,s.z,s.y);
  s.swim = surface < -DEEP;
  const gy = s.swim ? -1.05 * m.look.size : Math.max(surface, -0.4);
  if (m.look.form === bike) { s.y = surface; s.vy = 0; s.air = false; }
  else {
    s.vy -= 30 * dt; s.y += s.vy * dt; if (s.y <= gy) { if (s.air && s.vy < -4) sfx.step(s.x, s.z, { hard: 0.8 }); s.y = gy; s.vy = 0; s.air = false; } else s.air = s.y > gy + 0.3;
  }
  if (s.speed > 0.3) s.yaw = s.yaw + wrap(Math.atan2(s.vx, s.vz) - s.yaw) * (1 - Math.exp(-dt * 6));
  else if (d < 6 && m.look.form !== bike) s.yaw = s.yaw + wrap(Math.atan2(dx, dz) - s.yaw) * (1 - Math.exp(-dt * 1.2));   // keeps an eye on you
  if (s.coming && d < 1.8 && !G.combat.inCombat && !s.swim && !noRideHere()) mount();
}
function place() {
  if (!m) return;
  m.root.position.set(s.x, s.y, s.z);
  m.root.rotation.set(0,s.yaw,0,'YXZ');
}

// Keep the saddle available on R even when another interaction owns the prompt.
function offered() {
  if (!playing || !m || G.mode !== 'play' || G.uiHold || isOpen() || G.sys.space || G.combat.inCombat) return false;
  if (s.riding) return true;
  const p = G.player;
  if(activeSlime())return !noRideHere() && G.sys.pet.canUplift();
  return m.look.form!==fish && s.shown && !s.swim && !noRideHere() && !p.deck && !p.seat && !p.action &&
    !(p.carryMul && p.carryMul !== 1) && !G.sys.pet.companion()?.s.held &&
    Math.abs(s.y - p.pos.y) <= 3.6 && Math.hypot(s.x - p.pos.x, s.z - p.pos.z) <= rideRange;
}
function use() {
  if (!offered()) return false;
  if(!s.riding&&activeSlime())return G.sys.pet.uplift();
  if (s.riding) dismount();
  else {
    if (!m.look.form) G.sys.wildlife?.journal.meet({id:'cat_horse',name:'Duck Horse'},undefined,undefined,{showDetails:false});
    mount();
  }
  return true;
}

export function update(dt) {
  if (btn) btn.hidden = !(playing && G.mode === 'play' && !G.uiHold && !isOpen());
  if (!playing || !m || isOpen()) return;
  if(retiring)fadeVehicle();
  if (G.sys.real && G.world.stable?.choice && G.world.stable.choice !== bike && G.world.stable.choice !== buffalo) {
    if (s.riding) dismount();
    setupStable();
    rebuild(getLook());
    show(false);
  }
  if (G.mode !== 'play' && G.mode !== 'dialogue' && G.mode !== 'dead' && !(G.sys.net && G.sys.net.live)) return;
  templeT -= dt; if (templeT <= 0) { templeT = 0.5; const t = G.sys.temples; insideTemple = !!(t && t.info && t.info().inside); }
  if (G.sys.real && inWater(G) && !(G.player.ride?.space&&G.player.state==='glide')) {
    if(s.riding)dismount();
    if (s.shown) show(false);
    s.coming = false;
    post.enabled = false;
    return;
  }
  if(pendingCar&&carReady()){
    rideVehicle(pendingCar,'car');
    if(G.player.ride?.car)G.sys.real?.activities?.clear();
  }
  pastureMounts(scene,G.world.stable.farm,dt);
  if (G.world.stable.shown && !s.riding && !noRideHere() && !G.player.deck &&
      (!s.shown || Math.hypot(s.x - G.player.pos.x, s.z - G.player.pos.z) > 36)) arrive(true);
  if (s.riding) rideFrame(dt);
  const slime=!s.riding&&activeSlime();
  post.prompt = slime ? 'Uplift' : s.riding ? 'Dismount' : 'Ride';
  post.label = ship ? '' : slime ? slime.look.name : visibleCompanion()?.name ?? m.look.name;
  const target=slime?.s||s;
  post.x=target.x;post.y=target.y;post.z=target.z;
  post.enabled = offered();
  if (!G.interactables.includes(post)) G.interactables.push(post);
  if(ship){positionVehicle(dt,G.cam.yaw+Math.PI,-G.cam.pitch-.245,clampBank());return;}
  if (!s.riding && s.shown) walkFrame(dt);
  if (!s.shown) {
    if(!slime)post.enabled=false;
    return;
  }
  place();
  if(m.look.form===fish)poseFish(m.root,s,dt,s.swim);
  st.power=localBurn(dt);
  if(G.player.ride?.space){
    if(s.air)bearAttitude(dt,clampBank());
    else if(G.player.ride.attitude){
      G.player.ride.attitude=null;
      if(G.player.model)G.player.model.rotation.set(0,G.player.yaw,0);
    }
  }
  m.ground?.(support);
  // how it moves
  const p = G.player;
  s.stillT = s.speed < 0.3 ? s.stillT + dt : 0;
  st.riding = s.riding; st.speed = s.speed; st.air = s.air; st.vy = s.vy; st.swim = s.swim; st.still = s.stillT > 1; st.fight = !!G.combat.inCombat;
  // less detail far away (and skip every other frame very far away)
  const c = G.cam, dc = Math.hypot(c.x - s.x, c.z - s.z), lvl = dc < 26 ? 0 : dc < 48 ? 1 : 2;
  m.setDetail(lvl); s.odd = !s.odd;
  if (lvl < 2 || s.odd) m.tick(lvl < 2 ? dt : dt * 2, st);
  // The mount ticks after the player. Apply the current saddle displacement
  // to the visible rider only, leaving physics and the camera target stable.
  if (s.riding && p.hum?.anim === 'ride' && m.saddleLift != null)
    p.hum.root.position.y = m.root.position.y + m.saddleLift;
  m.root.visible = dc < 140;
  // sounds: paws, a purr now and then when you stand with it
  if (m.look.form !== bike && m.look.form !== bear && m.look.form !== fish && s.speed > 0.6 && !s.air && !s.swim) {
    s.stepT -= dt * (s.speed > 7 ? 3.4 : 1.6 + s.speed * 0.45);
    if (s.stepT <= 0) { s.stepT = 1; sfx.step(s.x, s.z, { hard: s.speed > 7 ? 0.7 : 0.2, vol: s.riding ? 0.3 : 0.25 }); }
  }
  const near = Math.hypot(s.x - p.pos.x, s.z - p.pos.z) < 4;
  if (!m.look.form && st.still && near && !st.fight) { s.purrT -= dt; if (s.purrT <= 0) { s.purrT = 18 + Math.random() * 14; if (voices()) (Math.random() < 0.7 ? sfx.purr : sfx.meow)(s.x, s.z, { pitch: pitch() }); } }
}
export function frame(dt) { friends.update(dt); tell(dt); return false; }

// ---- multiplayer: only a small checked description; the server cleans it again (relay.js) ----
export const riding = () => ({ k: m?.look || getLook(), r: ship ? 0 : s.riding ? 1 : s.shown ? 2 : 0 });
let sentModel, sentRank, sentState, sentRoom, tellT = 0;
/** Tell the room when something changed, at most about once in half a second, and all of it again in a new room. */
function tell(dt) {
  const net = G.sys.net; tellT -= dt;
  if (!net || !net.live || !net.ride || !playing) { sentRoom = null; sentModel = null; return; }
  if (tellT > 0) return;
  const at = net.room + ':' + net.you + ':', now = riding(), rank = G.world.title || '';
  if (sentModel === m && sentRoom === at && sentState === now.r && sentRank === rank) return;
  if (sentRoom !== at && !now.r && !rank && !sentRank) return;
  const { name, ...k } = now.k;
  if (rank) k.rank = rank;
  tellT = 0.55; if (net.ride({ k, r: now.r })) {
    sentModel = m; sentState = now.r; sentRank = rank; sentRoom = at;
  }
}

/** Touch equivalent of Z. */
let btn = null;
function touchButton() {
  if (btn) return;
  btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mt-call'; btn.hidden = true; btn.setAttribute('aria-label', translate('mount.button','Call, ride or dismount'));
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 10 5 3.5l4.5 3h5l4.5-3L18 10c1 5-2 9.5-6 9.5S5 15 6 10Z"/><path d="M9.5 11.5v1M14.5 11.5v1M11 15.5l1 .8 1-.8M3 14l3-.5M21 14l-3-.5"/></svg>';
  btn.addEventListener('click', () => call());
  btn.addEventListener('contextmenu', (e) => e.preventDefault()); document.body.append(btn);
}

function start() {
  playing = true;
  if (!G.world.mount) { const seed = [...String(G.world.slot || '') + (G.player.heroId || '')].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7); G.world.mount = starterLook(Math.abs(seed) + Date.now() % 997); }
  const saved=G.world.stable;
  const l = getLook(); G.world.mount = l; setupStable(); rebuild(l);
  const stable=G.world.stable,initial=stable.active;
  refreshPets().then(()=>{
    if(!playing||G.world?.stable!==stable||s.riding||stable.shown||stable.active!==initial||
        !isPremium(saved?.active)||!ownsPet(saved.active))return;
    stable.active=saved.active;
    stable.shown=saved.shown===true&&G.sys.pet?.getLook().stay===true;
    rebuild(getLook());
  });
  s.riding = false; s.coming = false; show(false);
  if (btn) btn.setAttribute('aria-label', m.look.form ? translate('mount.ride','Ride {name} or hop down',{name:m.look.name}) : translate('mount.cat','Call Duck Horse or hop down'));
  const p = G.player; s.x = p.pos.x + 2.5; s.z = p.pos.z; s.y = p.pos.y; s.yaw = p.yaw;
  if (!post) post = { id: 'mount', kind: 'mount', x: 0, y: 0, z: 0, radius: 0.4, prompt: 'Ride', label: l.name, enabled: false, auto: false, obj: null, ref: null, _m: null, use };
  if (!G.interactables.includes(post)) G.interactables.push(post);
}
function onKey(e) {
  if (!['KeyR','KeyZ'].includes(e.code) || e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.defaultPrevented || e.repeat) return;
  const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (e.code === 'KeyZ') { call(); return; }
  if (t?.tagName === 'SELECT' || !use()) return;
  // Consume only a successful saddle action before the parry and brace listeners.
  e.preventDefault();
  e.stopImmediatePropagation();
}
// Store flight direction independently of the camera and the ground
// animation, which writes the mount transform every frame.
function bearAttitude(dt,bank,velocity=G.player.vel,power=0){
  if(!s.riding||m.look.form!==bear||ship)return;
  const p=G.player,rider=p.model,flat=Math.hypot(velocity.x,velocity.z);
  const a=p.ride.attitude??={heading:p.yaw,elevation:0,lean:0};
  const k=1-Math.exp(-6*dt);
  if(flat>.1)a.heading+=wrap(Math.atan2(velocity.x,velocity.z)-a.heading)*k;
  if(flat>.1||Math.abs(velocity.y)>.1)
    a.elevation+=(Math.atan2(velocity.y,flat)-a.elevation)*k;
  a.lean+=(bank-a.lean)*k;
  const clearance=G.sys.space?4:p.pos.y-Math.max(0,G.sys.real?.footHeight?.(p.pos.x,p.pos.z)??0);
  const lift=Math.min(1,Math.max(0,clearance/3));
  m.root.rotation.set(-a.elevation*lift,a.heading,a.lean*lift,'YXZ');
  if(rider)rider.quaternion.copy(m.root.quaternion);
  if(G.sys.space)m.tick(dt,{air:true,riding:true,speed:flat,power});
}
export function init(ctx) {
  scene = ctx.scene; friends.init(scene); touchButton();
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./mount.css', import.meta.url).href; document.head.append(css);
  addEventListener('keydown', onKey, true);
  on('game:start', start);
  on('mode:changed', ({mode})=>{if(G.player.ride?.meter)G.player.ride.meter.hidden=mode!=='play'});
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { finishExit(); if (s.riding) dismount(); pendingCar=null; playing = false; show(false); m?.dispose(); m = null; sentModel = null; friends.clear(); } });
  on('player:teleport', () => {
    finishExit();
    // Moving the local world under a returning pilot keeps the same saddle.
    if(G.sys.space && s.riding && G.player.ride?.flight)return;
    if (s.riding) dismount(); show(false); s.coming = false; });     // doors, waypoints, temples: it waits to be called
  on('hit', (h) => { if (s.riding && h && h.target === 'hero' && h.kind !== 'crash' && h.amount > 0 && !h.shield) dismount(true); });   // a shield keeps you up
  on('hero:down', () => { if (s.riding) dismount(true); });
  on('mode:changed',({mode})=>{if(mode==='title'||mode==='boot')pastureMounts(scene,[],0)});
  on('pet:select', ({kind})=>{if(kind!=='mount')restMount()});
  G.sys.mount = { flightRoots:()=>ship?[ship]:s.riding&&m?[m.root]:[], syncRocket(...args){if(ship)positionVehicle(...args);else if(args.length)bearAttitude(args[0],args[3],args[4],args[5]);}, carPending:()=>!!pendingCar, cancelCar(){pendingCar=null}, rideVehicle, rideRocket:rideVehicle, ridePrompt:()=>post?.enabled ? post : null, visibleCompanion, dress, rename, call, dismount, isRiding, isOpen, getLook, riding, buildCatHorse, cleanLook, stableInfo, manage };
  window.__mount = { ...G.sys.mount, mount: () => mount(), state: () => ({ ...s }), friends };
}

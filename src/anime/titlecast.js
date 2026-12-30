// The selected hero and slime share the overlook. The opening uses the
// same models in their village line-up, without loading another scene.
import { G, on as subscribe, heightAt, heroStats } from '../core.js';
import { WORLD, HEROES, HERO_IDS } from '../worlds/dwamptopia/content/data.js';
import { tick as dressParty } from '../wardrobe/state.js';
import { cleanName } from '../wardrobe/name.js';
import * as titlepick from './titlepick.js';

// Only the selected player model is requested at login.
const CAST = HERO_IDS.map(id => ({id}));
const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let on = false, filmed = false;

// Commit the login editor's appearance without loading the adventure cast.
subscribe('game:start', e => {
  if (e?.returning) return;
  const p = titlepick.chosen(), previous = G.player.heroId;
  const choice = G.sys.opening?.takeChoice();
  const id = e?.isNew ? (choice?.id || p.id) : previous;
  const hero = G.party.heroes[id];
  G.party.members = [id]; G.party.active = 0; G.player.heroId = id;
  hero.unlocked = true;
  if (previous !== id || G.world.shape?.s !== p.shape?.s) {
    G.cam.yaw = G.player.yaw;
    G.cam.pitch = 0.2;
  }
  G.world.shape = p.shape;
  if (p.look && id === p.id && (p.edited || !hero.look)) {
    hero.look = { ...p.look };
    dressParty();
  }
  const name = cleanName(choice?.name || p.name || '');
  if (name) hero.name = name; else delete hero.name;
  G.sys.names?.shareName();
  if (!e?.isNew) return;
  try { hero.hp = heroStats(id).maxHp; } catch (err) { /* keep stored health */ }
  if (!(hero.hp > 0)) hero.hp = HEROES[id].base.hp;
  if (G.quests?.flags) G.quests.flags.openedAs = id;
});

// The title and player share a model. Teleport sets both bearings to the
// travel heading, so restore the separately posed figure and lens before
// the first player update. Never override a link or a relocated safe spawn.
let arrival, framingView;
export function enterFromTitle(view){
  arrival=null;
  const pose=portraitPose,player=G.player;
  if(!pose || pose.view!==view || !player.grounded)return;
  player.yaw=pose.facing;
  if(player.model)player.model.rotation.y=pose.facing;
  G.cam.yaw=pose.yaw;
  G.cam.pitch=pose.pitch;
  if(!still?.matches){
    // Terrain and collision can resolve the marker to a nearby safe point.
    // Carry the portrait offset with it instead of orbiting the spawn.
    const position=pose.position.clone();
    position.x+=player.pos.x-pose.x;
    position.y+=player.pos.y-pose.y;
    position.z+=player.pos.z-pose.z;
    arrival={...pose,position,elapsed:0};
  }
}
function pullBack(dt) {
  const camera=G.three?.camera;
  if (!arrival) return;
  if (G.mode !== 'play' || !camera || !G.sys.real || G.intent.lookX || G.intent.lookY || G.intent.zoom || camera.position.distanceTo(arrival.position) > 18) {
    arrival = null;
    return;
  }
  const t = Math.min(1, (arrival.elapsed += dt) / .85);
  const remaining = 1 - t*t*(3-2*t);
  camera.position.lerp(arrival.position, remaining);
  camera.quaternion.slerp(arrival.rotation, remaining);
  camera.fov += (arrival.fov - camera.fov) * remaining;
  camera.updateProjectionMatrix();
  // Keep the camera used by interaction rays in step with the drawn lens.
  const k=G.cam;
  k.x=camera.position.x;k.y=camera.position.y;k.z=camera.position.z;
  const direction=camera.getWorldDirection(arrival.direction);
  k.fx=direction.x;k.fy=direction.y;k.fz=direction.z;
  if (t === 1) arrival = null;
}
let portraitPose, editBlend=0, faceBlend=0, slimeBlend=0;
function blend(from,on,dt){
  if(still?.matches)return on?1:0;
  const value=from+((on?1:0)-from)*(1-Math.exp(-(on?10:8.8)*dt));
  return value<.001?0:value>.999?1:value;
}

/** After the usual title camera: true while the cast is on screen. */
export function update(dt) {
  if (G.mode !== 'title') {
    pullBack(dt);
    if (G.sys.loginView) { G.sys.loginView.hide(); G.sys.loginView = null; }
    G.sys.opening?.meet(dt);                                                                            // the slime and the Creator line, in the game
    titlepick.hide();
    if (on) { on = false; for (const m of CAST) if (m.h && G.player.model !== m.h.root) m.h.root.visible = false; }
    return false;
  }
  const P = G.sys.player, camera = G.three && G.three.camera;
  if (!P || !P.loadHero || !camera) return false;

  const film = !!G.sys.opening?.active();                                                                 // the new-journey opening owns the camera
  const campus = G.sys.loginCampus;
  if (film) { campus?.hide(); G.sys.loginView = null; }
  else if (campus) {
    try { G.sys.loginView = campus.show() ? campus : null; }
    catch (err) {
      campus.hide(); G.sys.loginCampus = G.sys.loginView = null;
      console.warn('[title] Campus scenery unavailable', err);
    }
  }
  const meter=!film&&G.sys.guestFrameCosts?.timingArrivals?G.sys.guestFrameCosts:null;
  const startCast=meter?performance.now():0;
  if (!on || film !== filmed) {
    on = true; filmed = film;
    if (film) G.sys.opening.placeOpening(CAST);
  }
  for (const m of CAST) {
    if (!m.h || m.mine) continue;                                                                        // stepping forward in the opening
    if (!film && !m.h.root.visible) continue;
    if (film && !m.h.root.visible && m.h.skin) m.h.root.visible = true;
    if (m.offset && m.h.skin) { m.h.update(m.offset, 0); m.offset = 0; }

    m.h.update(dt, 0);
  }
  const endCast=meter?performance.now():0;
  if (film) titlepick.hide();
  if (film && G.sys.opening.update(dt, CAST)) return true;
  // The camera looks over the valley. Frame the hero beside the controls on
  // landscape displays, and above the login controls on narrow screens.
  const c = G.sys.loginView || WORLD.overlook;
  const split = camera.aspect > 1.1 && (innerWidth >= 850 || innerHeight <= 600);
  const tall = Math.max(1.55, titlepick.previewHeight() || 1.8);
  const portrait = titlepick.closeUp(), editing=titlepick.editing();
  // The survey origin is Sather Tower. Aim just to its right on phones
  // so the spire clears the traveler's silhouette, even at full height.
  const glade = c === G.sys.loginView && c.glade;
  editBlend=blend(editBlend,editing,dt);
  faceBlend=blend(faceBlend,portrait,dt);
  slimeBlend=blend(slimeBlend,titlepick.slimeEditing(),dt);
  titlepick.slimeFocus(slimeBlend);
  const mix=(a,b,t=editBlend)=>a+(b-a)*t;
  const openingFov = split ? (glade ? 54 : 42) : (glade ? 68 : 56);
  const fovGoal = mix(openingFov,32);
  const half = Math.tan(fovGoal * Math.PI / 360);
  const fill = split ? mix(.66,.758) : mix(.34,.35);
  const stature=titlepick.previewScale();
  // Hold full-body framing steady across usual heights. Leave headroom for
  // taller manual edits and keep face close-ups independent of body height.
  const framing=Math.max(1,stature/(split?1.12:1.06));
  const avatarDistance = Math.max(tall * mix(framing,.34*stature,faceBlend) / (2 * half * fill), mix(1.3*Math.max(1,stature),.65*stature,faceBlend) / (2 * half * camera.aspect));
  const petSize=titlepick.slimeSize();
  const petDistance=Math.max(petSize*1.23/(2*half*fill),petSize*1.72/(2*half*camera.aspect));
  const dist=mix(avatarDistance,petDistance,slimeBlend);
  const startYaw=glade ? c.towerYaw - (split ? .12 : Math.atan(.66 * half * camera.aspect)) : c.yaw;
  const x = c.x + .42, z = c.z + .2, g = c.y ?? heightAt(x, z);
  const stage=Math.min(.48,Math.max(.33,380/innerWidth));
  const side = split ? half * dist * camera.aspect * mix(.39,-stage) : 0;
  const focusHeight=tall * mix(.525*stature,.858*stature,faceBlend);
  // More headroom above the opening portrait. Leave the lower part for Play.
  const aim = split ? 0 : mix(innerHeight<690 ? -.37 : -.29,-.495);
  const ly = g + mix(focusHeight,.45*petSize,slimeBlend) + half * dist * aim;
  const lens = glade ? (split ? tall*.494 : .56) : Math.max(ly-g+dist*.035,.45);
  // Probe only on the district's streaming cadence. Preserve the clear side
  // through the close-up animation instead of rotating on every frame.
  if (!c.portraitLens) framingView=null;
  else if (!framingView || framingView.view!==c || framingView.aspect!==camera.aspect ||
           (!editing && editBlend<.01 && framingView.draw!==c.nextDraw)) {
    framingView={view:c, aspect:camera.aspect, draw:c.nextDraw,
      ...c.portraitLens(startYaw,dist,side,focusHeight,lens)};
  }
  const yaw=startYaw+(framingView?.offset||0)+Math.atan2(Math.sin(c.yaw-startYaw),Math.cos(c.yaw-startYaw))*editBlend;
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  const scale=mix(framingView?.scale ?? 1,1);
  const lx = x - dz * side, lz = z + dx * side;
  const cx = lx + dx * dist * scale, cz = lz + dz * dist * scale;
  const level=Math.max(ly + dist * .035, (c.y ?? heightAt(cx, cz)) + .45);
  const cy = glade ? mix(g + lens,level) : level;
  const fov = Math.min(95,Math.atan(half/scale)*360/Math.PI);
  camera.position.set(cx, cy, cz); camera.lookAt(lx, ly, lz);
  if (Math.abs(camera.fov - fov) > 0.02) { camera.fov = fov; camera.updateProjectionMatrix(); }
  const l = Math.hypot(lx - cx, ly - cy, lz - cz) || 1, k = G.cam;
  k.x = cx; k.y = cy; k.z = cz; k.fx = (lx - cx) / l; k.fy = (ly - cy) / l; k.fz = (lz - cz) / l; k.fov = fov;
  const startPicker=meter?performance.now():0;
  if (!film) titlepick.update(dt, CAST);
  if(meter){
    meter.castAnimation=endCast-startCast;
    meter.castCamera=startPicker-endCast;
    meter.castPicker=performance.now()-startPicker;
  }
  const hero=CAST.find(m=>m.h?.titleSelected && m.h.root.visible)?.h;
  if (G.sys.loginView && hero && !film) {
    portraitPose ??= {position:camera.position.clone(),rotation:camera.quaternion.clone(),direction:camera.position.clone()};
    portraitPose.view=G.sys.loginView;
    portraitPose.x=x;portraitPose.y=g;portraitPose.z=z;
    portraitPose.facing=hero.root.rotation.y;
    portraitPose.yaw=Math.atan2(k.fx,k.fz);
    portraitPose.pitch=Math.atan2(-k.fy,Math.hypot(k.fx,k.fz));
    portraitPose.position.copy(camera.position);
    portraitPose.rotation.copy(camera.quaternion);
    portraitPose.fov = camera.fov;
  } else portraitPose=null;
  return true;
}
export const showing = () => on;

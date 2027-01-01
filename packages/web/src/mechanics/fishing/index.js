// Face water and cast with F. One tap when the float dips brings the fish in.
// A catch is logged in Journal → Animals. Each player fishes alone.
import * as THREE from 'three';
import { G, on, emit, C, heightAt, biomeAt, patchAt, grant } from '../../core.js';
import { ITEMS } from '../../worlds/dwamptopia/content/data.js';
import { t } from '../../i18n.js';
import { fishDetails, promptLabel } from '../../journal/fieldLabels.js';
import { FISH, FISH_BY_ID, WATERS, pickFish, fishItem } from './fish.js';
import { makeSet, rodPose, showPose, hold, letGo, elsewhere, handFish } from './gear.js';
import { covers } from '../climb/solids.js';
import * as friends from './friends.js';
import * as share from '../../characters/wardrobe/share.js';

const CAST = 7, BITE_WIN = 5, REEL_TIME = .48;
const NORMAL_CASTS = [CAST, CAST - 2, CAST + 2, CAST - 3.5];
const RIVER_CASTS = [...NORMAL_CASTS, 6, 8, 4, 3, 2.5, 2, 1.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10, 12, 14, 16];
let scene = null, post = null, playing = false;
let set = null, bob = null;
let hud = null, hudName, hudHint;
const S = { on: false, phase: '', t: 0, wait: 0, nib: 0, x: 0, y: 0, z: 0, water: '', fish: null, fromX: 0, fromY: 0, fromZ: 0, size: 0, fHeld: false, atkWas: false };
const sound = (name, x, z, vol = 0.5) => { const a = G.sys.audio; if (a && a.play) a.play(name, { x, z, vol }); };
const toast = (text, icon) => emit('toast', { text, kind: 'info', icon });
const _fx = { x: 0, y: 0, z: 0, count: 8, color: '#e8f6ff', scale: 1 };
function puff(type, x, y, z, count = 8, scale = 1) { const f = G.sys.fx; if (!f || !f.spawn) return; _fx.x = x; _fx.y = y; _fx.z = z; _fx.count = count; _fx.scale = scale; f.spawn(type, _fx); }
const log = () => { const w = G.world; if (!w) return {}; if (!w.fishing || typeof w.fishing !== 'object') w.fishing = {}; return w.fishing; };

// ---------------------------------------------------------------- where the water is
/** Water surface height at (x,z), or null on dry land. Sea and lake water sits at sea level; shaped ponds at their own level. */
function waterAt(x, z) {
  if (G.sys.real) return G.sys.real.fishingWater(x, z);
  const h = heightAt(x, z);
  if (h < C.SEA_LEVEL - 0.25) return { y: C.SEA_LEVEL, depth: C.SEA_LEVEL - h };
  const sp = patchAt(x, z); if (sp !== null) { const d = sp.waterAt(x, z); if (d > 0.2) return { y: h + d, depth: d }; }
  return null;
}
/** What kind of water: decides which fish live there (fish.js). */
function waterKind(x, z, depth, kind) {
  if (G.sys.real) return kind || 'stream';
  if (Math.hypot(x + 165, z - 205) < 70) return 'lake';            // Mirror Lake
  if (depth > 4) return 'sea';
  const b = biomeAt(x, z);
  return b === 'marsh' ? 'fen' : b === 'badlands' ? 'hot' : b === 'peak' || b === 'crown' ? 'ice' : b === 'highlands' ? 'stream' : 'lake';
}
// M Dock remains tidal when only the legacy cast mask is loaded.
// Limit the Bay name to mapped marine water along the Berkeley waterfront.
function shoreName(x,z,kind) {
  if (!G.sys.real || (kind !== 'lake' && kind !== 'sea')) return '';
  const [lat, lon] = G.sys.real.visitorCoords(x, z);
  if (((lat - 37.8642526) * 111200) ** 2 + ((lon + 122.315544) * 88000) ** 2 <= 45 ** 2) return 'Berkeley Marina';
  if (kind === 'sea' && lat >= 37.843 && lat <= 37.884 && lon >= -122.34 && lon <= -122.295) return 'San Francisco Bay';
  return kind === 'sea' ? t('fish.coastal', 'Coastal waters') : '';
}
const _spot = { x: 0, y: 0, z: 0, depth: 0, kind: '', shore: '' };
/** The cast spot in front of the hero, or null when there is no water there. */
function castSpot() {
  const P = G.player, s = Math.sin(P.yaw), c = Math.cos(P.yaw);
  if (P.state === 'swim' || P.state === 'climb' || P.state === 'glide' || P.state === 'dead') return null;
  const under = waterAt(P.pos.x, P.pos.z);
  if (under && under.depth > 0.9 && P.pos.y <= under.y + .15) return null;
  // A narrow creek can fall entirely between the usual four cast distances.
  for (const d of G.sys.real ? RIVER_CASTS : NORMAL_CASTS) {
    const x = P.pos.x + s * d, z = P.pos.z + c * d, w = waterAt(x, z);
    if (w && (w.castable || w.depth > 0.5)) {
      // A mapped waterway can be in range through dry spectator seating.
      // Only inspect the actual seat or supporting tread, once per valid cast.
      if (G.sys.real) {
        if (P.seat?.bench?.room?.dryStand) return null;
        if (P.grounded) {
          const p=P.pos;
          let dry=false;
          G.sys.climb?.solids?.each(p.x,p.z,.30,q=>{
            if (q.dryStand && Math.abs(p.y-q.top)<=.21 && covers(q,p.x,p.z,.30)) dry=true;
          },p.y);
          if (dry) return null;
        }
      }
      _spot.shore = shoreName(x, z, w.kind);
      _spot.kind = _spot.shore ? 'sea' : waterKind(x, z, w.depth, w.kind);
      _spot.x = x; _spot.z = z; _spot.y = w.y; _spot.depth = w.depth; return _spot;
    }
  }
  return null;
}

// ---------------------------------------------------------------- the rod, line and float
function makeGear() { set = makeSet(scene); bob = set.bob; }
const _tip = new THREE.Vector3();
const THROW = 0.56;
function placeRod() {
  const bend = S.phase === 'reel' ? 0.3 + 0.22 * Math.sin(Math.PI * S.t / REEL_TIME) : S.phase === 'cast' ? 0.2 + Math.max(0, 0.5 - S.t) * 2 : 0.55;
  _tip.copy(set.rod(G.player.pos, G.player.yaw, bend, G.player.hum));
}
const placeLine = () => set.line(S.phase === 'reel' ? 0.08 : S.phase === 'cast' ? 0.1 : 0.6);
/** Tell the others where the float is, or what came out of the water (wardrobe/share.js). */
function tell() {
  const n = S.on ? { cast: 1, wait: 1, bite: 2, reel: 3 }[S.phase] : held ? 4 : 0, r = (v) => Math.round(v * 5) / 5, P = G.player.pos;
  if (!n) share.put('f', 0); else if (n === 4) share.put('f', [4, r(P.x), r(P.y), r(P.z), held.id]);
  else share.put('f', n === 3 ? [3, r(bob.position.x), r(bob.position.y), r(bob.position.z), ''] : [n, r(S.x), Math.round(S.y * 100) / 100, r(S.z), '']);
}
// the catch, held up for a moment
let held = null;
function holdUp(id, cm) {
  const h = G.player.hum; dropCatch(); held = { id, cm, t: 0, h, arms: (p) => showPose(p) }; held.catchModel=handFish(id,cm);
  held.real=hold(h,'catch',{things:[held.catchModel]});
  if (h) { if (!held.real) h.heldArms = held.arms; if (h.setWeaponVisible) h.setWeaponVisible(false); }
}
function dropCatch() { if (!held) return; const h = held.h; if (h) { letGo(h); if (h.heldArms === held.arms) delete h.heldArms; if (h.setWeaponVisible) h.setWeaponVisible(true); } held = null; set.catch(''); }
function showGear(want) {
  set.show(want); if (want) dropCatch();
  const h = G.player.hum;
  if (want && h) { S.hum = h; grip(); if (h.setWeaponVisible) h.setWeaponVisible(false); }
  else if (S.hum) { letGo(S.hum); if (S.hum.heldArms === rodArms) delete S.hum.heldArms; if (S.hum.setWeaponVisible) S.hum.setWeaponVisible(true); S.hum = null; }
}
/** Hands on the rod for what is going on; the plain pose where the body cannot. */
function grip() {
  const h = S.hum; if (!h) return; const real = hold(h, S.phase === 'cast' ? 'cast' : S.phase === 'reel' ? 'reel' : 'fish', { quiet: S.phase !== 'reel' });
  if (real) { if (h.heldArms === rodArms) delete h.heldArms; } else if (!h.heldArms) h.heldArms = rodArms;
}
function rodArms(p) { rodPose(p, S.phase === 'reel' ? Math.sin(S.t * 16) * 0.12 : 0); }

// ---------------------------------------------------------------- the screen
function makeHud() {
  const css = document.createElement('style');
  css.textContent = `
#fishHud{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);width:min(340px,80vw);box-sizing:border-box;padding:10px 18px;background:rgba(15,13,26,.78);border-top:2px solid #ffc83a;pointer-events:none;z-index:30;color:#f4efe4;text-shadow:0 1px 3px #000c;font-family:var(--f-body);text-align:center;display:none}
#fishHud .fn{font-family:var(--f-display);font-size:20px;letter-spacing:.02em}
#fishHud .fh{font-size:15px;opacity:.92}
#fishHud.bite .fn{color:#ffd77a;font-size:28px}`;
  document.head.appendChild(css);
  hud = document.createElement('div'); hud.id = 'fishHud';
  hud.innerHTML = '<div class="fn"></div><div class="fh"></div>';
  document.body.appendChild(hud);
  [hudName, hudHint] = hud.children;
}
// Choose a whole sentence for each device. The HUD is updated every frame.
const waters = Object.fromEntries(Object.entries(WATERS).map(([id, water]) =>
  [id, t('water.' + id + '.name', water.name)]));
const waiting = t('fish.wait', 'Waiting for a bite…');
const biting = t('fish.bite', 'A bite!');
const tugging = t('fish.tug', 'A tug!');
const waitHints = {
  touch: t('fish.wait.touch', 'Tap Reel in when the float dips.'),
  gamepad: t('fish.wait.gamepad', 'Press A to reel in when the float dips.'),
  keyboard: t('fish.wait.keyboard', 'Press Space to reel in when the float dips.'),
};
const reelHints = {
  touch: t('fish.reel.touch', 'Tap Reel in'),
  gamepad: t('fish.reel.gamepad', 'Press A to reel in'),
  keyboard: t('fish.reel.keyboard', 'Press Space to reel in'),
};
const liftHints = {
  touch: t('fish.lift.touch', 'Tap Lift net'),
  gamepad: t('fish.lift.gamepad', 'Press A to lift the net'),
  keyboard: t('fish.lift.keyboard', 'Press Space to lift the net'),
};
const hintFor = hints => hints[G.intent.device] || hints.keyboard;
function hudShow(name, hint) {
  if (!hud) return;
  hud.style.display = 'block';
  if (hudName.textContent !== name) hudName.textContent = name;
  if (hudHint.textContent !== hint) hudHint.textContent = hint;
}
const hudHide = () => { if (hud) { hud.style.display = 'none'; hud.classList.remove('bite'); } };

// ---------------------------------------------------------------- the fishing itself
function chooseMethod(){
  const spot=castSpot();
  if(!spot||S.on||document.querySelector('dialog.angler'))return false;
  if(!FISH_BY_ID.fish_crayfish.water.includes(spot.kind))return start();
  const panel=document.createElement('dialog');
  panel.className='angler';panel.setAttribute('aria-label',t('fish.gear', 'Choose fishing gear'));
  const title = document.createElement('h3');
  title.textContent = t('fish.title', 'Fishing');
  panel.append(title);
  for (const [value, label] of [
    ['line', promptLabel('Cast a line')],
    ['trap', t('fish.setNet', 'Set a hoop net')],
    ['cancel', t('fish.cancel', 'Cancel')],
  ]) {
    const button = document.createElement('button');
    button.value = value;
    button.textContent = label;
    panel.append(button);
  }
  const previous=G.uiHold;G.uiHold=true;G.sys.input?.exitPointerLock?.();
  document.body.append(panel);
  panel.onclick=e=>{if(e.target.value)panel.close(e.target.value)};
  panel.onkeydown=e=>e.stopPropagation();
  panel.onclose=()=>{
    panel.remove();G.uiHold=previous;
    if(G.mode==='play'&&['line','trap'].includes(panel.returnValue))start(panel.returnValue==='trap');
  };
  panel.showModal();return true;
}
let net;
function hoop(){
  if(!net){
    net=new THREE.Group();
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.33,.018,6,28),new THREE.MeshBasicMaterial({color:0xf5be65}));
    rim.rotation.x=Math.PI/2;net.add(rim);
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.32,.16,.26,18,3),new THREE.MeshBasicMaterial({wireframe:true,color:0x325461}));
    mesh.position.y=-.13;net.add(mesh);scene.add(net);
  }
  net.visible=true;net.position.set(S.x,S.y+.05,S.z);
}
function start(trap=false) {
  const sp = castSpot(); if (!sp || S.on) return false;
  if (!trap && G.sys.craft && !G.sys.craft.canFish()) return false;      // a rod is made, wears and breaks (src/craft/)
  const P = G.player;
  S.on = true; S.phase = 'cast'; S.t = 0; S.x = sp.x; S.y = sp.y; S.z = sp.z; S.water = sp.kind;
  S.fish = null; S.atkWas = true; S.trap=trap;
  if(trap){
    if(!FISH_BY_ID.fish_crayfish.water.includes(S.water)){S.on=false;return false;}
    dropCatch(); S.phase='soak'; S.wait=2.5+Math.random()*2;
    hoop();puff('splash',S.x,S.y,S.z);post.enabled=false;
    hudShow(t('fish.netSet', 'Hoop net set'), t('fish.netWait', 'Wait for a tug'));return true;
  }
  showGear(true); placeRod(); S.fromX = _tip.x; S.fromY = _tip.y; S.fromZ = _tip.z;
  bob.position.set(_tip.x, _tip.y, _tip.z);
  post.enabled = false;
  sound('swing', P.pos.x, P.pos.z, 0.35);
  return true;
}
function stop(text) {
  if (!S.on) return;
  if(net)net.visible=false;
  S.on = false; S.phase = ''; showGear(false); hudHide(); if (post) post.enabled = false;
  if (text) toast(text, 'fish');
}
function newWait() { S.phase = 'wait'; S.t = 0; S.wait = 1.5 + Math.random() * 2.5; S.nib = 0.8 + Math.random() * 1.5; }
function bite() {
  S.fish = pickFish(S.water, (G.time && G.time.hours) || 12, (G.env && G.env.weather) || 'clear');
  if (!S.fish) { stop(t('fish.empty', 'Nothing lives in this water.')); return; }
  S.phase = 'bite'; S.t = 0; post.prompt = 'Reel in';
  hudShow(biting, hintFor(reelHints));
  puff('splash', S.x, S.y, S.z, 10, 0.8); sound('splash', S.x, S.z, 0.5);
  if (hud) hud.classList.add('bite');
}
function hook() {
  const f = S.fish;
  S.phase = 'reel'; S.t = 0; post.enabled = false;
  S.size = Math.round(f.size[0] + (f.size[1] - f.size[0]) * Math.pow(Math.random(), 1.6));
  hudHide();
  sound('strike', S.x, S.z, 0.3);
}
function caught() {
  const f = S.fish, P = G.player, L = log();
  const display = fishDetails(f);
  if (!ITEMS[f.id]) ITEMS[f.id] = fishItem(display);
  const first = !L[f.id];
  const e = L[f.id] || (L[f.id] = { n: 0, best: 0, first: (G.time && G.time.day) || 0 });
  e.n++; const best = S.size > e.best; if (best) e.best = S.size;
  grant('item:' + f.id, 1, 'fishing');
  puff('splash', P.pos.x + Math.sin(P.yaw) * 1.2, S.y, P.pos.z + Math.cos(P.yaw) * 1.2, 14, 1.1);
  if (!first) sound('item', P.pos.x, P.pos.z, 0.6);
  stop(null); holdUp(f.id, S.size);
  const values = { name: display.name, size: S.size };
  const message = first ? t('fish.first', '{name}, {size} cm · Recorded in Animals', values)
    : best ? t('fish.best', '{name}, {size} cm. Your biggest yet.', values)
    : t('fish.caught', '{name}, {size} cm.', values);
  const record={id:f.id,kind:'fish',name:f.name};
  if(first)emit('journal:recorded',{tab:'animals',id:f.id,name:f.name,record,message});
  else emit('toast',{text:message,kind:'good',record});
  emit('fish:caught', { id: f.id, size: S.size, first, method:S.trap?'net':'rod' });
  emit('save:request', {});
}

function step(dt) {
  const it = G.intent, P = G.player;
  S.t += dt;
  const down = !!(it.attackHeld || S.fHeld), press = !!(it.attack || it.interact) || (down && !S.atkWas);
  S.atkWas = down;
  if (P.state === 'swim' || P.state === 'dead' || G.mode !== 'play') { stop(S.phase === 'reel' ? t('fish.escaped', 'The fish got away.') : null); return; }
  // Consume the jump edge only with a line out. An early tap never jumps or loses the cast.
  const reel = it.jump || press, pullBack = it.interact;
  it.jump = it.jumpHeld = false;
  if (it.cancel || it.drop || ((Math.abs(it.moveX || 0) + Math.abs(it.moveZ || 0)) > 0.5 && S.phase !== 'reel')) { stop(S.phase === 'reel' ? t('fish.released', 'You let it go.') : null); return; }
  it.moveX = 0; it.moveZ = 0; it.attack = false; it.attackHeld = false; it.attackReleased = false; it.attackHeldT = 0;
  it.skill = false; it.ult = false; it.dash = false; it.interact = false; it.confirm = false; it.jump = false;
  // with a line out, F is for the line and nothing else that happens to be near
  post.enabled = S.phase !== 'reel'; post.x = P.pos.x; post.y = P.pos.y; post.z = P.pos.z; post.label = ''; post.prompt = S.phase === 'bite' ? 'Reel in' : 'Pull in the line';
  if(S.trap){
    const tug=S.t>=S.wait;
    post.prompt=tug?'Lift net':'Watching the net';
    net.position.y=S.y+.035+(tug ? .046*Math.sin(S.t*16):0);
    if(tug){
      hudShow(tugging, hintFor(liftHints));
      if(reel){
        S.fish=FISH_BY_ID.fish_crayfish;
        S.size=6+Math.floor(Math.random()*13);caught();
      } else if(S.t>S.wait+4)stop(t('fish.netEscaped', 'It slipped out of the net.'));
    }
    return;
  }
  if (elsewhere(S.hum)) { stop(S.phase === 'reel' ? t('fish.released', 'You let it go.') : null); return; }         // a wave or a dance: the rod goes away
  grip(); placeRod();
  if (S.phase === 'cast') {
    const k = Math.min(1, Math.max(0, S.t - THROW) / 0.6);                                        // the float leaves when the rod comes forward
    if (k <= 0) { S.fromX = _tip.x; S.fromY = _tip.y; S.fromZ = _tip.z; }
    bob.position.set(S.fromX + (S.x - S.fromX) * k, S.fromY + (S.y - S.fromY) * k + Math.sin(k * Math.PI) * 2.2, S.fromZ + (S.z - S.fromZ) * k);
    if (k >= 1) { puff('splash', S.x, S.y, S.z, 5, 0.5); sound('splash', S.x, S.z, 0.2); newWait(); }
    hudHide();
  } else if (S.phase === 'wait') {
    let dip = 0;
    if (S.t > S.nib && S.t < S.nib + 0.25) dip = Math.sin((S.t - S.nib) / 0.25 * Math.PI) * 0.06;   // a nibble, not a bite
    else if (S.t > S.nib + 0.25) S.nib = S.t + 0.9 + Math.random() * 2;
    bob.position.set(S.x, S.y + Math.sin(S.t * 2.2) * 0.02 - dip, S.z);
    hudShow(waiting, hintFor(waitHints));
    if (S.t >= S.wait) bite();
    else if (pullBack) { stop(null); return; }
  } else if (S.phase === 'bite') {
    bob.position.set(S.x + Math.sin(S.t * 40) * 0.03, S.y - 0.14, S.z);
    hudShow(biting, hintFor(reelHints));
    if (reel) hook();
    else if (S.t > BITE_WIN) { stop(t('fish.baitLost', 'It took the bait and swam off.')); return; }
  } else if (S.phase === 'reel') {
    // Sweep the float back to the rod tip, including when standing on a high bridge.
    const t = Math.min(1, S.t / REEL_TIME);
    bob.position.set(S.x, S.y, S.z).lerp(_tip, t);
    bob.position.y += Math.sin(t * Math.PI) * 0.65;
    if (t === 1) { caught(); return; }
  }
  placeLine();
}

// ---------------------------------------------------------------- the frame (main.js calls this after carry input)
let checkT = 0;
export function input(dt) {
  if (!playing || !post) return;
  friends.update(dt, scene, (x, y, z) => { puff('splash', x, y, z, 10, 0.8); sound('splash', x, z, 0.35); });
  if (held) { const P = G.player, it = G.intent; held.t += dt; held.catchModel.children[0]?.userData.swim?.(held.t); if (held.t > 3.2 || G.mode !== 'play' || P.hum !== held.h || elsewhere(held.h) || (held.t > 0.5 && (it.attack || it.jump || it.dash || it.skill || it.ult || Math.abs(it.moveX || 0) + Math.abs(it.moveZ || 0) > 0.5))) dropCatch(); else if (!held.real) set.catch(held.id, P.pos, P.yaw, held.t, held.cm, held.h); }
  tell();
  if (S.on) { if (G.mode !== 'menu' && !G.uiHold) step(dt); return; }
  checkT -= dt;
  if (checkT > 0) return;
  checkT = 0.2;
  if (!G.interactables.includes(post)) G.interactables.push(post);
  const full = G.sys.carry && G.sys.carry.state && G.sys.carry.state();
  const guest = G.interactables.some(q => q.enabled && Math.abs(q.y - G.player.pos.y) < 2 &&
    Math.hypot(q.x - G.player.pos.x, q.z - G.player.pos.z) < 2.6 && q.prompt === 'Examine');
  const sp = G.mode === 'play' && !full && !guest ? castSpot() : null;
  post.enabled=!!sp; post.prompt=sp && FISH_BY_ID.fish_crayfish.water.includes(sp.kind) ? 'Fish or crab' : 'Cast a line';
  if (sp) { const P = G.player; post.x = P.pos.x + Math.sin(P.yaw) * 0.3; post.y = P.pos.y; post.z = P.pos.z + Math.cos(P.yaw) * 0.3; post.label = sp.shore || waters[sp.kind]; }
}

/** For checks from the console. */
export function debug() { return { on: S.on, phase: S.phase, held: held && held.id, water: S.water, fish: S.fish && S.fish.id, caught: Object.keys(log()).length }; }
export { FISH, FISH_BY_ID };

function onKey(e) {
  if (e.code === 'KeyF') S.fHeld = e.type === 'keydown' && !G.uiHold && G.mode === 'play';
}

export function init(ctx) {
  scene = ctx.scene;
  for (const f of FISH) if (!ITEMS[f.id]) ITEMS[f.id] = fishItem(fishDetails(f));   // runtime items, like temples/ does
  makeGear(); makeHud();
  post = { id: 'fishing', kind: 'fishing', x: 0, y: 0, z: 0, radius: 1.2, prompt: 'Cast a line', label: '', enabled: false, auto: false, obj: null, ref: null, use: chooseMethod };
  window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKey);
  window.addEventListener('blur', () => { S.fHeld = false; });
  on('game:start', () => { playing = true; stop(null); });
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { playing = false; stop(null); } });
  on('player:teleport', () => { stop(null); dropCatch(); });
  on('hit', (ev) => { if (S.on && ev && ev.target === 'hero' && ev.amount > 0) stop(S.phase === 'reel' ? t('fish.escaped', 'The fish got away.') : null); });
  if (G.mode === 'play' || G.mode === 'dialogue') playing = true;
}

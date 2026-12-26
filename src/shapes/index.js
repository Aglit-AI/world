// =============================================================================
// Aglitica: shapes/index.js — being a creature instead of a hero, alone and in a shared world (SHAPES.md).
//   get()                the choice kept with the journey: null (the hero), or { s: id, k?: slime look }
//   The title screen chooses the form once per session. Networking mirrors that choice.
// The hero stays what they are underneath: same body in the world, same speed, attacks and numbers. The creature is drawn in
// their place, including in the saddle.
// =============================================================================
import { G, on, emit, getBootSave } from '../core.js';
import { flushContacts } from '../move/contacts.js';
import { HERO_IDS } from '../data.js';
import { weaponTypeOf } from '../arms.js';
import { cleanShape, sameShape } from './ids.js';
import { KIND, KINDS } from './kinds.js';
import { makeAvatar } from './avatar.js';
import * as picker from './picker.js';
import { bindLocalAvatar,localAvatar } from '../wardrobe/local.js';

let localBody, bound;
function bindPlayer(){
  if(bound)return;
  bound=bindLocalAvatar(async(source,signal)=>{
    const next=source===null?null:await (await import('../wardrobe/avatar.js')).importAvatar(source,signal);
    if(signal.aborted){next?.dispose();return}
    if(next)scene.add(next.root);
    const old=localBody;localBody=next;
    old?.dispose();
    const file=next?.localFile;
    if(next)next.localFile=null;
    return {file};
  });
}
function personal(dt,title){
  if(!localBody)return;
  if(title||picker.isOpen()){localBody.root.visible=false;return}
  try{localBody.draw(G.player,dt,veiled,mine?.root)}
  catch(err){
    const broken=localBody;localBody=null;
    console.warn('[World] Local avatar animation unavailable',err);
    localAvatar.error=true;
    localAvatar.message='Could not animate this avatar. Using your selected character.';
    localAvatar.dispatchEvent(new Event('change'));
    emit('toast',{text:localAvatar.message,kind:'warn'});
    broken.dispose();
  }
}

const FAR = 110, FLAG_COMBAT = 4;
let scene = null, mine = null, wish = null, waiting, playing = false, told = 'null', where = '', wait = 0, odd = 0;      // waiting: chosen on the title, undefined when not
const pals = new Map(), veiled = [];                                     // slot -> { f, a, src }; hero figures left out of the picture

export { KINDS, KIND };
export const get = () => cleanShape(G.world && G.world.shape);
export function chosenNext() { if (waiting !== undefined) return waiting; let d = null; try { d = getBootSave(); } catch (err) { d = null; } return cleanShape(d && d.world && d.world.shape); }
// A new journey is the only place a form is chosen.
export function set() { return get(); }
/** Only shows it; the picker does this while somebody looks around. */
export function wear(c) {
  wish = c; if (mine && (!c || mine.choice.s !== c.s)) { mine.dispose(); mine = null; }
  if (c && !mine) mine = makeAvatar(c, scene); else if (c && !sameShape(mine.choice, c)) mine.setLook(c.k);
}
export const avatar = () => mine;
export const openPicker = () => false;
export const isOpen = () => picker.isOpen();

// ---------- me ----------
const FEEL = { r: 0, up: 0, back: 0, turn: 1 };
// Every form rides in place of its underlying hero. Creature feet land on the saddle;
// villagers with a humanoid rig use the same hip solver as the four heroes.
function saddle(a, height) {
  const st = a.st;
  st.rideH = Number.isFinite(height) && st.state !== 'dead' ? height : null;
  st.riderTop = null;
  if (st.rideH === null) return a.tall;
  a.stop();
  st.state = 'ride'; st.speed = st.vy = st.climb = 0; st.fight = false;
  st.y += st.rideH;
  const seated = a.kind.npc && !['brianton', 'npc_magda_thole', 'npc_rook_dannick', 'npc_mikelex'].includes(a.kind.id);
  st.riderTop = st.rideH + (seated ? 0.64 : 1) * a.tall;
  return st.riderTop;
}
let tiltedRoot = null, beforeTilt;
function me(dt) {
  // A few creatures animate only one rotation axis. Restore their own
  // transform before the next pose, including on dismount or teleport.
  if (tiltedRoot) {
    tiltedRoot.rotation.copy(beforeTilt);
    tiltedRoot = null;
  }
  const P = G.player, h = P.model, posing = picker.isOpen();
  if (!mine || !mine.ready || (!h && !posing)) { P.shape = null; return; }
  const k = mine.kind, st = mine.st; FEEL.r = k.r; FEEL.up = mine.tall * 0.68; FEEL.back = k.cam; FEEL.turn = k.feel.turn; P.shape = FEEL;
  if (posing) { picker.stand(mine, dt); if (h) veiled.push(h); veiled.push(...picker.aside()); mine.show(true); mine.update(dt); return; }
  st.parryPose = P.hum?.parryPose;
  if (k.npc) st.weapon = weaponTypeOf(P.heroId);
  st.x = P.pos.x; st.y = P.pos.y; st.z = P.pos.z; st.yaw = P.yaw; st.vy = P.vel.y; st.state = P.state; st.speed = Math.hypot(P.vel.x, P.vel.z); st.climb = Math.hypot(P.vel.x, P.vel.y, P.vel.z); st.fight = G.combat.inCombat; st.floor = undefined;
  // Only passenger decks have a cushion. A roof rider stays on foot.
  st.trainSeatH = k.npc ? P.deck?.trainSeatH : undefined;
  st.bench = !!P.seat?.bench || st.trainSeatH != null;
  const top = saddle(mine, st.trainSeatH ?? (st.bench ? P.seat.h : P.ride?.h));
  if (P.ride) {
    FEEL.up = top - mine.tall * 0.32;
    FEEL.back += 0.55;
  }
  const act = P.action; if (st.act && !act && st.act.t > st.act.hit && st.speed > 1) mine.stop();
  const near = Math.hypot(G.cam.x - st.x, G.cam.y - (P.pos.y + top - mine.tall * 0.4), G.cam.z - st.z) < k.r + 0.6;
  veiled.push(h); mine.show(h.visible && !near); mine.update(G.mode === 'menu' && !(G.sys.net && G.sys.net.live) ? 0 : dt, act && st.act ? act.t : undefined);
  const tumble = G.sys.player?.trafficPose?.();
  if (tumble) {
    // A shape replaces the hero's body entirely. Keep its own size and
    // apply the same fall after the shape sets its pose for this frame.
    tiltedRoot = mine.root;
    beforeTilt ??= tiltedRoot.rotation.clone();
    beforeTilt.copy(tiltedRoot.rotation);
    tiltedRoot.rotation.set(tumble.pitch, st.yaw, tumble.roll, 'YXZ');
    mine.root.position.y = st.y + tumble.lift * Math.max(1, Math.min(3, (k.r || .3) / .3));
  }
}

// ---------- the others ----------
function drop(slot) { const c = pals.get(slot); if (!c) return; c.a.dispose(); c.f.tall = 0; pals.delete(slot); }
function others(dt) {
  const net = G.sys.net, live = !!(net && net.live && net.heroes); if (!live) { for (const s of [...pals.keys()]) drop(s); return; }
  for (const [slot, c] of pals) if (net.heroes.get(slot) !== c.f || !c.f.shape || c.f.cold || c.f.dist > FAR + 30) drop(slot);
  odd++;
  for (const f of net.heroes.all()) {
    if (!f.shape) continue; let c = pals.get(f.slot);
    if (!c && (!f.visible || f.dist > FAR)) continue;
    if (!c || c.src !== f.shape) {
      const s = cleanShape(f.shape); if (!s) { f.shape = null; continue; }
      if (c && c.a.choice.s === s.s) c.a.setLook(s.k); else { drop(f.slot); pals.set(f.slot, c = { f, a: makeAvatar(s, scene), src: null, act: null, acc: 0 }); }
      c.src = f.shape;
    }
    const a = c.a, st = a.st, riding = !!(f.rd && f.rd.r === 1), h = f.shown;
    if (!a.ready || !h || !f.visible || f.dist > FAR) { a.show(false); f.tall = 0; continue; }
    veiled.push(h.root); a.show(true);
    if (a.kind.npc) st.weapon = h.wtype;
    st.x = f.pos.x; st.y = f.pos.y; st.z = f.pos.z; st.yaw = f.yaw; st.vy = f.vy; st.speed = f.speed; st.state = f.dead ? 'dead' : f.state; st.climb = Math.max(Math.abs(f.vy), f.speed); st.fight = (f.flags & FLAG_COMBAT) !== 0;
    if (f.did && f.did !== c.act) { c.act = f.did; a.begin(HERO_IDS[f.did.h], f.did.k, f.did.i, h.wtype); }
    const wasRiding = st.rideH != null;
    f.tall = saddle(a, riding ? f.rideH : null);
    c.acc += dt; const every = !h.onScreen ? 8 : f.dist < 30 ? 1 : f.dist < 60 ? 2 : 4; if (wasRiding === (st.rideH != null) && (odd + f.slot) % every) continue;
    a.update(Math.min(c.acc, 0.1)); c.acc = 0;
  }
}

// ---------- telling them ----------
function tell() {
  const net = G.sys.net; if (!net || !net.live || !net.link) { where = ''; return; }
  const at = net.room + ':' + net.you; if (at !== where) { where = at; told = ''; }
  if (performance.now() < wait) return;
  const c = playing ? get() : null, now = JSON.stringify(c);
  if (now === told) { wait = performance.now() + 250; return; }
  wait = performance.now() + 1100; if (net.link.send({ t: 'shape', ...(c || { s: 0 }) }) !== false) told = now;
}

/** Last in the frame, after the cameras: main.js. */
export function update(dt) {
  veiled.length = 0; const title = G.mode === 'title' || G.mode === 'boot';
  if (title && !picker.isOpen()) { if (mine) wear(null); G.player.shape = null; } else me(dt);
  personal(dt,title);others(dt); picker.frame(dt); tell();
}
const kept = [];
/** Being a creature is offered to players. While false, nothing of it is loaded into the game (main.js). */
export const ON = true;
export function init(ctx) {
  scene = ctx.scene; picker.init(api);
  on('game:start',bindPlayer);
  if(G.mode==='play'||G.mode==='dialogue')bindPlayer();
  // the hero's own `visible` still says what the game means by it; they are only left out while a picture is drawn
  scene.onBeforeRender = () => { for (const o of veiled) { kept.push(o, o.visible); o.visible = false; } flushContacts(scene); };
  scene.onAfterRender = () => { while (kept.length) { const v = kept.pop(); kept.pop().visible = v; } };
  on('game:start', () => { playing = true; if (waiting !== undefined) { G.world.shape = waiting; waiting = undefined; } wear(get()); });
  on('mode:changed', ({ mode }) => { if (mode === 'title') { playing = false; waiting = undefined; wear(null); } });
  on('action:start', (e) => { if (mine && !G.player.ride) mine.begin(e.heroId, e.kind, e.index); });
  on('net:shape', (m) => { const f = G.sys.net && G.sys.net.heroes.get(m.p); if (f) f.shape = m.s ? { s: m.s, k: m.k } : null; });
  if (G.mode === 'play' || G.mode === 'dialogue') { playing = true; wear(get()); }
}
const api = { get, set, wear, chosenNext, avatar, started: () => playing };

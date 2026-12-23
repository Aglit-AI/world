// =============================================================================
// Aglitica: shapes/index.js — being a creature instead of a hero, alone and in a shared world (SHAPES.md).
//   get()                the choice kept with the journey: null (the hero), or { s: id, k?: slime look }
//   set(choice)          cleans it, wears it, saves it and tells the others; before a journey starts it waits for the start
//   openPicker()         the page on which it is chosen (picker.js)
// The hero stays what they are underneath: same body in the world, same speed, attacks and numbers. The creature is drawn in
// their place. On a Cat Horse the hero shows again until they get off.
// =============================================================================
import { G, on, emit, getBootSave } from '../core.js';
import { HERO_IDS } from '../data.js';
import { cleanShape, sameShape } from './ids.js';
import { KIND, KINDS } from './kinds.js';
import { makeAvatar } from './avatar.js';
import * as picker from './picker.js';

const FAR = 110, FLAG_COMBAT = 4;
let scene = null, mine = null, wish = null, waiting, playing = false, told = 'null', where = '', wait = 0, odd = 0;      // waiting: chosen on the title, undefined when not
const pals = new Map(), veiled = [];                                     // slot -> { f, a, src }; hero figures left out of the picture

export { KINDS, KIND };
export const get = () => cleanShape(G.world && G.world.shape);
export function chosenNext() { if (waiting !== undefined) return waiting; let d = null; try { d = getBootSave(); } catch (err) { d = null; } return cleanShape(d && d.world && d.world.shape); }
export function set(choice) {
  const c = cleanShape(choice);
  if (!playing) { waiting = c; return c; }
  const was = get(); G.world.shape = c; wear(c); if (!sameShape(was, c)) { emit('shape:changed', { shape: c }); emit('save:request', {}); } return c;
}
/** Only shows it; the picker does this while somebody looks around. */
export function wear(c) {
  wish = c; if (mine && (!c || mine.choice.s !== c.s)) { mine.dispose(); mine = null; }
  if (c && !mine) mine = makeAvatar(c, scene); else if (c && !sameShape(mine.choice, c)) mine.setLook(c.k);
}
export const avatar = () => mine;
export const openPicker = () => picker.open(api);
export const isOpen = () => picker.isOpen();

// ---------- me ----------
const FEEL = { r: 0, up: 0, back: 0, turn: 1 };
function me(dt) {
  const P = G.player, h = P.model, posing = picker.isOpen();
  if (!mine || !mine.ready || (!h && !posing)) { P.shape = null; return; }
  const k = mine.kind, st = mine.st; FEEL.r = k.r; FEEL.up = mine.tall * 0.68; FEEL.back = k.cam; FEEL.turn = k.feel.turn; P.shape = P.ride ? null : FEEL;
  if (posing) { picker.stand(mine, dt); if (h) veiled.push(h); veiled.push(...picker.aside()); mine.show(true); mine.update(dt); return; }
  if (P.ride) { mine.show(false); mine.stop(); return; }
  st.x = P.pos.x; st.y = P.pos.y; st.z = P.pos.z; st.yaw = P.yaw; st.vy = P.vel.y; st.state = P.state; st.speed = Math.hypot(P.vel.x, P.vel.z); st.climb = Math.hypot(P.vel.x, P.vel.y, P.vel.z); st.fight = G.combat.inCombat; st.floor = undefined;
  const act = P.action; if (st.act && !act && st.act.t > st.act.hit && st.speed > 1) mine.stop();
  const near = Math.hypot(G.cam.x - st.x, G.cam.y - (st.y + mine.tall * 0.6), G.cam.z - st.z) < k.r + 0.6;
  veiled.push(h); mine.show(h.visible && !near); mine.update(G.mode === 'menu' && !(G.sys.net && G.sys.net.live) ? 0 : dt, act && st.act ? act.t : undefined);
}

// ---------- the others ----------
function drop(slot) { const c = pals.get(slot); if (!c) return; c.a.dispose(); c.f.tall = 0; pals.delete(slot); }
function others(dt) {
  const net = G.sys.net, live = !!(net && net.live && net.heroes); if (!live) { for (const s of [...pals.keys()]) drop(s); return; }
  for (const [slot, c] of pals) if (net.heroes.get(slot) !== c.f || !c.f.shape) drop(slot);
  odd++;
  for (const f of net.heroes.all()) {
    if (!f.shape) continue; let c = pals.get(f.slot);
    if (!c || c.src !== f.shape) {
      const s = cleanShape(f.shape); if (!s) { f.shape = null; continue; }
      if (c && c.a.choice.s === s.s) c.a.setLook(s.k); else { if (f.dist > FAR && !c) continue; drop(f.slot); pals.set(f.slot, c = { f, a: makeAvatar(s, scene), src: null, act: null, acc: 0 }); }
      c.src = f.shape;
    }
    const a = c.a, st = a.st, riding = !!(f.rd && f.rd.r === 1), h = f.shown;
    if (!a.ready || riding || !h || !f.visible || f.dist > FAR) { a.show(false); f.tall = 0; continue; }
    f.tall = a.tall; veiled.push(h.root); a.show(true);
    st.x = f.pos.x; st.y = f.pos.y; st.z = f.pos.z; st.yaw = f.yaw; st.vy = f.vy; st.speed = f.speed; st.state = f.dead ? 'dead' : f.state; st.climb = Math.max(Math.abs(f.vy), f.speed); st.fight = (f.flags & FLAG_COMBAT) !== 0;
    if (f.did && f.did !== c.act) { c.act = f.did; a.begin(HERO_IDS[f.did.h], f.did.k, f.did.i); }
    c.acc += dt; const every = !h.onScreen ? 8 : f.dist < 30 ? 1 : f.dist < 60 ? 2 : 4; if ((odd + f.slot) % every) continue;
    a.update(Math.min(c.acc, 0.1)); c.acc = 0;
  }
}

// ---------- telling them ----------
function tell() {
  const net = G.sys.net; if (!net || !net.live || !net.link) { where = ''; return; }
  const at = net.room + ':' + net.you; if (at !== where) { where = at; told = 'null'; }
  const c = playing ? get() : null, now = JSON.stringify(c); if (now === told || performance.now() < wait) return;
  wait = performance.now() + 1100; if (net.link.send({ t: 'shape', ...(c || { s: 0 }) }) !== false) told = now;
}

/** Last in the frame, after the cameras: main.js. */
export function update(dt) {
  veiled.length = 0; const title = G.mode === 'title' || G.mode === 'boot';
  if (title && !picker.isOpen()) { if (mine) wear(null); G.player.shape = null; } else me(dt);
  others(dt); picker.frame(dt); tell();
}
const kept = [];
/** Being a creature is offered to players. While false, nothing of it is loaded into the game (main.js). */
export const ON = false;
export function init(ctx) {
  scene = ctx.scene; picker.init(api);
  // the hero's own `visible` still says what the game means by it; they are only left out while a picture is drawn
  scene.onBeforeRender = () => { for (const o of veiled) { kept.push(o, o.visible); o.visible = false; } };
  scene.onAfterRender = () => { while (kept.length) { const v = kept.pop(); kept.pop().visible = v; } };
  on('game:start', () => { playing = true; if (waiting !== undefined) { G.world.shape = waiting; waiting = undefined; } wear(get()); });
  on('mode:changed', ({ mode }) => { if (mode === 'title') { playing = false; waiting = undefined; wear(null); } });
  on('action:start', (e) => { if (mine && !G.player.ride) mine.begin(e.heroId, e.kind, e.index); });
  on('net:shape', (m) => { const f = G.sys.net && G.sys.net.heroes.get(m.p); if (f) f.shape = m.s ? { s: m.s, k: m.k } : null; });
  if (G.mode === 'play' || G.mode === 'dialogue') { playing = true; wear(get()); }
}
const api = { get, set, wear, chosenNext, avatar, started: () => playing };

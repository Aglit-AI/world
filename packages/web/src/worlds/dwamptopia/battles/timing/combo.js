// The answer: what follows a parry or a perfect dodge. The view draws in on the hero and the foe, and each press of Attack adds one of the
// hero's own swings (those of the weapon in the hand), until the last blow. A dash, a jump, an art or a change of hero ends it at any
// moment; until then nobody else's blow lands on the hero. index.js opens it, rules.js holds the numbers (COMBO), tally.js the figures,
// sound.js the sounds. In a shared world each swing is announced like any other, and the server makes room for the one last blow.
import * as THREE from 'three';
import { G, heightAt, raycastTerrain } from '../../../../core.js';
import { HERO_IDS } from '../../content/data.js';
import { kitOf, isRanged, weaponTypeOf } from '../../equipment/arms.js';
import { boomClear } from '../../../../mechanics/move/camera.js';
import * as epic from '../epic/index.js';
import { COMBO, TUNE, comboEnd, counterSwing } from './rules.js';
import * as look from './look.js';
import * as sound from './sound.js';
import * as tally from './tally.js';

let C = null;                                             // the combo that runs, see start()
const Z = { k: 0, want: 0, until: 0, foe: null, fx: 0, fy: 0, fz: 0, side: 0, punch: 0 };
const now = () => G.time.now, live = () => !!(G.sys.net && G.sys.net.live);
const alive = (e) => !!e && !e.removed && (e.alive || !!e.onCounter);
export const busy = () => !!C;
/** Is the hero out of everybody's reach just now: the zoom after a parry, or the combo? */
export const safe = () => !!C || now() < Z.until;
export const info = () => (C ? { n: C.n, max: C.max, beats: C.beats, last: C.last, ...tally.info() } : null);

// ---- the hero's swings ----------------------------------------------------------------------------------------------------------
/** Leaves the hero free: while one of these keys is down the swing counts as over, and player.js goes on from there. */
function free() { const i = G.intent; return !!i && (i.dash || i.jump || i.skill || i.ult); }
function swing(def, len, hop) {
  const p = G.player, foe = C.foe, yaw = Math.atan2(foe.x - p.pos.x, foe.z - p.pos.z), pl = G.sys.player;
  p.yaw = yaw; if (p.model) p.model.rotation.y = yaw;
  const a = { kind: 'counter', anim: def.anim, dur: len + 0.3, get cancel() { return this.over || free() ? 0 : 1e9; }, over: false, t: 0, motion: hop ? { t0: 0, t1: C.hit + 0.1, dist: 0, hop } : null, iframes: null, heroId: C.id, index: 0, faceYaw: yaw };
  C.act = pl && pl.act && pl.act(a) ? a : null; C.t = 0;
  p.iframeT = Math.max(p.iframeT || 0, 0.12);
  const net = G.sys.net;
  if (net && net.live && net.link) {
    const m = counterSwing(HERO_IDS.indexOf(C.id), yaw, C.last ? 'charged' : 'normal', C.last ? 0 : C.i);
    if (C.ranged) m.a = [foe.x, (foe.y || 0) + (foe.height || 1) * 0.55, foe.z];
    net.link.send(m);
  }
}
/** Up to the foe: just short of it, never through walls. False when it is out of reach. */
const spot = { x: 0, z: 0, hit: false };
function close(foe, slack) {
  const pos = G.player.pos, dx = foe.x - pos.x, dz = foe.z - pos.z, d = Math.hypot(dx, dz), r = foe.radius || 0.6;
  if (d > (C.ranged ? 22 : TUNE.reach) + r) return false;
  const stop = r + 1.1; if (C.ranged || d <= stop + slack) return true;
  const k = (d - stop) / d, world = G.sys.world; let x = pos.x + dx * k, z = pos.z + dz * k;
  if (world && world.resolveCircle) { const q = world.resolveCircle(x, z, 0.4, spot); if (q) { x = q.x; z = q.z; } }
  look.dash(pos.x, pos.y, pos.z); pos.x = x; pos.z = z; return true;
}
function next() {
  const kit = kitOf(C.id);
  if (!alive(C.foe)) { const e = C.find(); if (e) C.foe = e; }
  if (!alive(C.foe) || !close(C.foe, 0.7)) return finish();
  C.n++; C.i = (C.n - 1) % kit.normal.length; C.pressed = false; C.struck = false;
  const def = kit.normal[C.i], h = def.hits[0].t * COMBO.pace;
  C.hit = Math.min(0.22, h); C.len = Math.max(C.hit + 0.14, Math.min(0.42, def.cancel * COMBO.pace));
  swing(def, C.len, 0);
  return undefined;
}
function finale() {
  const kit = kitOf(C.id), def = kit.charged, heavy = def.hits.find((q) => q.heavy) || def.hits[def.hits.length - 1];
  if (alive(C.foe)) close(C.foe, 0.4);
  C.last = true; C.struck = false; C.hit = Math.min(0.46, heavy.t * COMBO.pace); C.len = C.hit + 0.24;
  swing(def, C.len, C.ranged ? 0 : 0.9);
  look.counterStart(C.c, C.grand); sound.gather(C.hit * 0.8); Z.punch = 1;
  if (C.big) C.slow([0.45, C.hit * 0.8, 0.16]);
}
/** o: { id, foe, c (rules COUNTERS), strength (the whole counter, in hero attack), grand, big, slow(), find(), strike(foe, mult, o), done(o) } */
export function start(o) {
  const type = weaponTypeOf(o.id), size = o.big ? COMBO.big : COMBO.small;
  C = { ...o, ranged: isRanged(type), max: 1 + size.more, zoom: size.zoom, n: 0, i: 0, beats: 0, last: false, act: null, t: 0 };
  const most = Math.max(...kitOf(o.id).normal.flatMap((a) => a.hits.map((h) => h.mult)));
  C.each = Math.min(o.strength * COMBO.share, most);       // no stronger than an ordinary swing: the server makes room for one stronger blow, the last
  const p = G.player.pos, dx = o.foe.x - p.x, dz = o.foe.z - p.z;
  if (Math.hypot(dx, dz) > (C.ranged ? 22 : TUNE.reach) + (o.foe.radius || 0)) { C = null; return false; }
  if (G.sys.combat) G.sys.combat.cancelAction();
  tally.open(o.foe, look.colour()); zoomOn(o.foe, C.zoom, 9); document.body.classList.toggle('cb-big', C.big);
  if (next() === false) return false;
  return !!C;
}
function finish() {
  if (!C) return false;
  if (C.act) C.act.over = true;                               // the follow-through leaves the hero free
  C = null; tally.close(); Z.want = 0; Z.until = 0; document.body.classList.remove('cb-big');
  G.player.iframeT = Math.max(G.player.iframeT || 0, 0.25);   // a breath to get clear
  return false;
}
let mine = null;                                          // the blow that is landing now, for the numbers
/** ui.js: is this hit one of the combo's? Then its number is drawn here. */
export function took(e) { if (!mine || e.enemy !== mine.foe || e.kind !== 'normal') return false; tally.add(e.amount, e.crit, mine.last); return true; }

function land() {
  const foe = C.foe, up = alive(foe); C.struck = true;
  if (C.last) {
    const mult = C.strength * comboEnd(C.beats);
    look.counter(foe, C.grand, C.c); sound.last(C.grand || C.big);
    if (C.big || C.grand) epic.impact(foe.x, foe.z, { power: C.big ? 0.85 : 0.5, color: look.colour(), r: 3.5 + Math.min(4, foe.radius || 0.6) });
    G.time.hitstop = Math.max(G.time.hitstop || 0, C.big ? 0.17 : 0.11);
    mine = { foe, last: true }; try { if (up) C.strike(foe, mult, { last: true, hits: C.n + 1, beats: C.beats }); } finally { mine = null; }
    return;
  }
  look.strike(foe, C.n - 1, C.ranged); sound.hit(C.n - 1, C.onbeat); C.onbeat = false;
  G.time.hitstop = Math.max(G.time.hitstop || 0, 0.035 + 0.008 * C.n);
  mine = { foe, last: false }; try { if (up) C.strike(foe, C.each, { last: false }); } finally { mine = null; }
}
/** Before index.js looks at the attack key. Returns true while a combo has the key. */
export function update(dt, press) {
  if (C) {
    const p = G.player, a = C.act;
    if (G.mode !== 'play' || p.heroId !== C.id || p.state === 'dead' || (a && p.action !== a)) { finish(); return false; }
    C.t = a ? a.t : C.t + dt * G.time.scale;
    p.iframeT = Math.max(p.iframeT || 0, 0.12);
    if (press && !C.last && !C.pressed && C.t > 0.03) {
      C.pressed = true;
      if (Math.abs(C.t - C.hit) <= COMBO.onBeat && C.n < C.max) { C.beats++; C.onbeat = true; look.beat(C.foe); }
    }
    if (!C.struck && C.t >= C.hit) land();
    if (C && C.t >= C.len) {
      if (C.last) finish();
      else if (C.pressed && C.n < C.max) next();
      else if (C.n >= C.max || C.t >= C.len + COMBO.wait || !alive(C.foe)) { if (alive(C.foe) || (C.foe = C.find() || C.foe, alive(C.foe))) finale(); else finish(); }
    }
    return true;
  }
  if (now() < Z.until && G.mode === 'play') G.player.iframeT = Math.max(G.player.iframeT || 0, 0.06);
  return false;
}
export function reset() { C = null; Z.k = Z.want = Z.until = Z.punch = 0; Z.foe = null; tally.close(); document.body.classList.remove('cb-big'); }

// ---- the view ---------------------------------------------------------------------------------------------------------------------
/** After a parry: in on the two of them for a moment. big: a foe worth the whole picture. */
export function zoom(foe, perfect, big) {
  const hold = big ? (perfect ? 0.75 : 0.5) : perfect ? 0.32 : 0.2;
  if (!C) { zoomOn(foe, 0.76 * (big ? 1 : COMBO.small.zoom) * (perfect ? 1 : 0.7), hold); Z.until = now() + hold; }
  sound.ring(perfect);
}
function zoomOn(foe, want, hold) {
  if (Z.k < 0.02 || Z.foe !== foe) Z.side = 0;
  Z.foe = foe; Z.want = want; Z.end = now() + hold;
}
const eye = new THREE.Vector3(), at = new THREE.Vector3(), to = new THREE.Vector3(), dir = new THREE.Vector3();
/** After the game's own camera has been placed (main.js). It only leans over what that camera does: how it is turned stays the player's. */
export function view(dt, camera) {
  if (now() > Z.end) Z.want = 0;
  const shake = epic.shakes(), want = G.mode === 'play' && !epic.showing() ? Z.want * shake : 0;
  Z.k += (want - Z.k) * (1 - Math.exp(-(want > Z.k ? 13 : 5) * dt)); Z.punch *= Math.exp(-3.2 * dt);
  if (Z.k > 0.004 && camera && Z.foe) {
    const f = C ? C.foe : Z.foe, p = G.player.pos, r = Math.min(3, f.radius || 0.6);
    if (!f.removed && Number.isFinite(f.x)) { const j = Z.side ? 1 - Math.exp(-10 * dt) : 1; Z.fx += (f.x - Z.fx) * j; Z.fy += ((f.y || 0) + Math.min((f.height || 1.4) * 0.5, 2.6) - Z.fy) * j; Z.fz += (f.z - Z.fz) * j; }
    const hx = p.x, hy = p.y + 1.15, hz = p.z, gap = Math.hypot(Z.fx - hx, Z.fz - hz);
    // the middle between them, seen from the side the camera is already on
    at.set(hx + (Z.fx - hx) * 0.46, hy + (Z.fy - hy) * 0.46, hz + (Z.fz - hz) * 0.46);
    const line = Math.atan2(Z.fx - hx, Z.fz - hz), cam = Math.atan2(camera.position.x - at.x, camera.position.z - at.z);
    let q = cam - line; q = Math.atan2(Math.sin(q), Math.cos(q)); if (!Z.side) Z.side = q >= 0 ? 1 : -1;
    const off = Math.abs(q), aim = Z.side * Math.min(2.05, Math.max(1.0, off)), yaw = line + aim;
    const half = Math.tan(camera.fov * Math.PI / 360), wide = gap * 0.5 * Math.abs(Math.sin(aim)) + 0.75 + r * 0.55, tall = 1.1 + Math.min(f.height || 1.4, 5) * 0.16;
    const base = camera.position.distanceTo(at); let d = Math.min(base, Math.max(2.9, wide / (half * camera.aspect) + 0.5, tall / half + 0.3)) * (1 - 0.12 * Z.punch - (C ? 0.03 * Math.min(6, C.n) : 0));      // a little closer with every hit
    dir.set(Math.sin(yaw), 0.2, Math.cos(yaw)).normalize();
    const hit = raycastTerrain(at.x, at.y, at.z, dir.x, dir.y, dir.z, d + 0.5); if (hit >= 0) d = Math.min(d, Math.max(1.4, hit - 0.4));
    d = Math.min(d, boomClear(G.sys.world, heightAt, at.x, at.y, at.z, dir.x, dir.y, dir.z, d));
    eye.copy(at).addScaledVector(dir, d); eye.y = Math.max(eye.y, heightAt(eye.x, eye.z) + 0.45);
    const k = Z.k * 0.86; camera.getWorldDirection(to).multiplyScalar(base).add(camera.position);
    if (d >= 2) { camera.position.lerp(eye, k); to.lerp(at, k); camera.lookAt(to); camera.updateMatrixWorld(); }      // squeezed in a corner: the view stays as it was
  } else if (Z.k <= 0.004 && !Z.want) { Z.k = 0; Z.foe = C ? C.foe : null; Z.side = 0; }
  tally.update(dt, camera);
}

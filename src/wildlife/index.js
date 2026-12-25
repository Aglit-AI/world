// Wildlife team (TEAMS.md): Aglitica's peaceful native hybrids. Every kind is our own design (kinds.js).
//
// Where an animal is comes from a shared seed and the wall clock, not from messages: every player computes the same
// herd spots and, for the same second, the same walk. Reactions (running off, coming closer) sit on top as an offset that
// melts away again; they answer to every player near, not only this one, so friends see nearly the same scare.
//
//   init(ctx) / update(dt)    main.js frame loop
//   liftable()                small animals Carry may pick up (slime-shaped: root, body, x, z, held, name)
//   bring(id, x, z, o)        place an animal (homestead, Creator); dismiss(a) removes one; made() lists placed ones
//   all() / kinds()           every animal / every kind (id, name, biome, small, met)
//   pose(list) / unpose()     line animals up for a photo: list of { id, x, z, yaw }
//   journal                   the wildlife journal page (journal.js)
import * as THREE from 'three';
import { closeEnough, pawContacts } from '../move/contacts.js';
import { G, on, emit, C, heightAt, slopeAt, waterDepthAt, inWorld, itemCount, removeItem, grant } from '../core.js';
import { resolveCircle } from '../world.js';
import { ITEMS } from '../data.js';
import { asItem } from './materials.js';
import { toonMat, addOutline, mergeGeometries } from '../toon.js';
import { KINDS, KIND } from './kinds.js';
import { makeKit, assemble, detail, sketch, paintMat } from './body.js';
import { call, sfx } from './voice.js';
import { SEED, asleepAt, herdOf, hi, hs, layout, memberOf, okSpot, placeAt, rng } from './herds.js';
import { lend } from './wild/ways.js';
import * as bond from './bond.js';
import * as together from './together.js';
import { sign } from './sign.js';
import * as pets from './pets.js';
import * as journal from './journal.js';

export { journal, pets };
export const tame = bond.tame;          // alone only: a trapped animal goes home with me (src/trapping/)

const TAU = Math.PI * 2;
const FAR = { high: 80, medium: 60, low: 40 };
const CAP = { high: 24, medium: 16, low: 8 };
const NEAR = 26;          // full detail (all ink lines, shadows, every frame) inside this
const POST_REACH = 3.2;   // how close an animal must be for Feed / Pet
const HUNGRY = 90;        // seconds after a meal before it wants another
const DROP_WAIT = 60;     // seconds between sheds per animal

let scene = null, ctx = null, built = false;
const kits = {};
const herds = [], animals = [], drops = [], pickList = [];
let pickT = 0, quality = 'high', frameN = 0;

/** Shared clock in seconds: the server's in a shared world (herds.js works out places from it). */
function clock() { return Date.now() / 1000 + bond.clockOffset(); }
function night() { return (G.env && G.env.night) || 0; }
const asleep = (k) => asleepAt(k, night());
function turn(a, b, r) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + Math.max(-r, Math.min(r, d)); }
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

// ------------------------------------------------------------------ herds (herds.js), with what this screen needs to draw and move them
function makeHerd(h) { h.scareT = -1e9; h.near = false; h.made = false; herds.push(h); return h; }
function makeAnimal(a) {
  Object.assign(a, {
    name: (a.baby ? 'Baby ' : '') + a.k.name,
    x: NaN, z: NaN, y: 0, offx: 0, offz: 0, cap: 14,
    stride: 0, mv: 0, sl: 0, hop: 0, acc: 0, alarmT: -1e9, swim: false, sleep: false,
    fedAt: -1e9, dropAt: -1e9, friend: 0, quiet: 0,
    fleeT: -1e9, fl: 0, roll: 0, hx: 0, hz: 1, yaw0: 0, v0: 0, sway: 0, swayV: 0, nodd: 0, noddV: 0, ouch: 0, flash: 0, sq: 0, sqV: 0, lkY: 0, lkX: 0, met: 0, air: 0, chew: 0, bye: 0, then: null, puffT: 0, lunge: 0, joy: 0, mad: null, e: null,
    fig: null, root: null, body: null, held: false, wasHeld: false, want: false, dist: 1e9, lod: -1, made: false, posed: false,
  });
  return a;
}
function build() {
  clear();
  for (const h of layout()) { makeHerd(h); for (const a of h.members) animals.push(makeAnimal(a)); }
  built = true;
  pickT = 0;
  addPost();
  bond.start({ herds, animals, hearts, clock, call: (a) => call(a.k, a.x, a.z, a.baby ? 1.45 : 1.15, 0.9), munch: (a) => sfx('munch', a.x, a.z), drop: leave, bye: (a, then) => { a.bye = BYE; a.then = then; }, full: pets.full,
    home: (a) => { base(a, clock(), B); a.x = B.x; a.z = B.z; a.y = heightAt(a.x, a.z); }, hide: (a) => { if (a.root) a.root.visible = false; }, tamed: (a) => { pets.add(a.k.id, a.baby); emit('toast', { text: a.name + ' is your pet now! Go up to it to give it a name.', kind: 'good' }); emit('wildlife:tamed', { id: a.k.id }); } });
  pets.start();
}

function clear() {
  bond.stop(); pets.stop();
  for (const a of animals) if (a.root) a.root.removeFromParent();
  while (drops.length) dropGone(drops[0]);
  herds.length = 0; animals.length = 0; posed = [];
  removePost();
  built = false;
}

// ------------------------------------------------------------------ where an animal should be at clock time t
const B = { x: 0, z: 0, walk: 0, rest: 0, i: 0, sleep: false };
const base = (a, t, out) => placeAt(a, t, asleep(a.k), out);

// ------------------------------------------------------------------ figures
function kitOf(k) { return kits[k.id] || (kits[k.id] = makeKit(k)); }
function showFig(a) {
  if (a.fig) { a.root.visible = true; return; }
  const k = a.k, f = assemble(k, kitOf(k), quality === 'low');
  f.root.scale.setScalar(k.size * (a.baby ? 0.55 : 1));
  f.headBase = f.head ? f.head.position.clone() : null;
  f.headS = a.baby ? 1.3 : 1;
  f.small = [];
  f.shifts = new Float32Array(f.legs.length);
  for (const p of [...f.legs, ...f.wings, f.tail]) if (p) p.traverse(o => { if (o.userData && o.userData.isOutline) f.small.push(o); });
  f.root.traverse(o => { if (o.isMesh && !(o.userData && o.userData.isOutline)) o.castShadow = quality === 'high'; });
  a.fig = f; a.root = f.root; a.body = f.body; a.lod = -1;
  f.root.userData.wildlife = a;
  if (a.x === a.x) f.root.position.set(a.x, a.y || heightAt(a.x, a.z), a.z);
  scene.add(f.root);
}
function setLod(a, lod) {
  if (a.lod === lod || !a.fig) return;
  a.lod = lod;
  for (const o of a.fig.small) o.visible = lod === 0;
  detail(a.fig, lod > 0);
  if (a.fig.shadow) a.fig.shadow.visible = lod === 0;
}
function refit() { // quality changed: rebuild figures with or without the small ink lines
  for (const a of animals) if (a.fig && !a.held) { const vis = a.root.visible; a.root.removeFromParent(); a.fig = null; a.root = null; a.body = null; if (vis) showFig(a); }
}

// ------------------------------------------------------------------ pose an animal for this frame
function animate(a, dt, v, b, t) {
  const f = a.fig, k = a.k; if (!f) return;
  const moving = v > 0.08;
  a.mv += ((moving ? 1 : 0) - a.mv) * (1 - Math.exp(-7 * dt));
  a.sl += ((b.sleep ? 1 : 0) - a.sl) * Math.min(1, dt * 1.5);
  const sc = k.size * (a.baby ? 0.55 : 1);
  // Ease into a new cadence without restarting the current step.
  a.cadence = (a.cadence ?? 0) + (Math.min(23, v * 5.5 / sc) - (a.cadence ?? 0)) * (1 - Math.exp(-14 * dt));
  a.stride += a.cadence * dt;
  const s = a.stride, m = a.mv, sl = a.sl, ph = a.ph * 6.28;
  const body = f.body, head = f.head;
  body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); body.scale.set(1, 1, 1);
  if (head) { head.position.copy(f.headBase); head.rotation.set(0, 0, 0); head.scale.setScalar(f.headS); }
  for (let i = 0; i < f.legs.length; i++) { const l = f.legs[i]; l.rotation.set(0, 0, 0); l.scale.setScalar(1); l.position.y = k.legsAt[i][1]; }
  for (const w of f.wings) w.rotation.set(0, 0, 0);
  if (f.tail) { f.tail.rotation.set(0, 0, 0); f.tail.scale.setScalar(1); }
  if (f.shadow) f.shadow.scale.setScalar(k.shadow || 0.4);
  if (f.glow) f.glow.scale.setScalar(1 + Math.sin(t * 2.6 + a.ph * 6.28) * 0.14);
  const g = k.gait, swim = a.swim;
  if (g === 'plod' || g === 'trot' || g === 'wade') {
    for (let i = 0; i < f.legs.length; i++) f.legs[i].rotation.x = Math.sin(s + ((i === 0 || i === 3) ? 0 : Math.PI)) * (swim ? 0.7 : 0.5) * m;
    body.rotation.z = Math.sin(s) * (g === 'plod' ? 0.08 : 0.03) * m;
    body.position.y = Math.sin(s) ** 2 * 0.025 * m;
  } else if (g === 'strut') {
    for (let i = 0; i < f.legs.length; i++) f.legs[i].rotation.x = Math.sin(s + i * Math.PI) * 0.6 * m;
    if (head) head.position.z += Math.sin(s * 2) * 0.07 * m;
    body.position.y = Math.sin(s) ** 2 * 0.05 * m;
  } else if (g === 'glide') {
    body.scale.y = 1 + Math.sin(s * 1.3) * 0.07 * m;
    body.scale.z = 1 - Math.sin(s * 1.3) * 0.05 * m;
    if (head) head.rotation.z = Math.sin(t * 2 + ph) * 0.12;
  } else if (g === 'flit') {
    const air = 1 - sl;
    body.position.y = (0.32 + Math.sin(t * 2.2 + ph) * 0.07) * air;
    const flap = air > 0.2 ? Math.sin(t * 17 + ph) * 0.75 : -0.25;
    for (let i = 0; i < f.wings.length; i++) f.wings[i].rotation.z = (i ? -1 : 1) * flap;
    for (const l of f.legs) l.rotation.x = 0.35 * air;
    if (f.shadow) f.shadow.scale.setScalar((k.shadow || 0.4) * (1 - 0.35 * air));
  } else if (g === 'hop') {
    const hop = Math.max(0, Math.sin(s * 0.8));
    body.position.y = hop * 0.18 * m;
    for (const l of f.legs) l.rotation.x = -hop * 0.6 * m;
  }
  if (f.tail) f.tail.rotation.y = Math.sin(t * 3 + ph) * 0.25;
  body.scale.y *= 1 + Math.sin(t * 2 + ph) * (0.012 + sl * 0.025);
  // idle habits while resting
  const rest = b.rest, hab = k.habits;
  if (!b.sleep && hab && hab.length && rest > 0.3 && b.i >= 0) {
    const e = clamp01((rest - 0.3) / 0.5) * (1 - m), ht = rest;
    switch (hab[hi(a.seed, b.i) % hab.length]) {
      case 'look': if (head) head.rotation.y = Math.sin(ht * 1.3) * 0.7 * e; break;
      case 'peck': if (head) head.rotation.x = Math.pow(Math.max(0, Math.sin(ht * 5)), 3) * 0.9 * e; break;
      case 'steam': body.scale.y *= 1 + Math.sin(ht * 9) * 0.02 * e; break;
      case 'tuck': if (head) { head.scale.setScalar(f.headS * (1 - 0.6 * e)); head.position.y -= 0.15 * e; head.position.z -= 0.1 * e; } break;
      case 'preen': if (head) { head.rotation.y = 2.1 * e; head.rotation.x = 0.4 * e + Math.sin(ht * 8) * 0.1 * e; } break;
      case 'scratch': if (f.legs[0]) f.legs[0].rotation.x = -Math.abs(Math.sin(ht * 12)) * 0.6 * e; body.rotation.z = 0.06 * e; break;
      case 'fluff': body.scale.multiplyScalar(1 + 0.12 * e * Math.abs(Math.sin(ht * 2))); break;
      case 'graze': if (head) head.rotation.x = 0.8 * e + Math.sin(ht * 6) * 0.05 * e; break;
      case 'stalks': if (head) { head.rotation.z = Math.sin(ht * 4) * 0.3 * e; head.rotation.x = -0.2 * e; } break;
      case 'hide': body.scale.y *= 1 - 0.3 * e; if (head) head.scale.setScalar(f.headS * (1 - 0.7 * e)); break;
      case 'flap': for (let i = 0; i < f.wings.length; i++) f.wings[i].rotation.z = (i ? -1 : 1) * (0.3 + 0.6 * Math.abs(Math.sin(ht * 2))) * e; break;
      case 'groom': if (head) { head.rotation.x = 0.5 * e; head.rotation.z = Math.sin(ht * 6) * 0.2 * e; } break;
      case 'pounce': { const p = Math.sin(ht * 3); body.position.y += Math.max(0, p) * 0.25 * e; if (p < 0) body.scale.y *= 1 + p * 0.1 * e; break; }
      case 'spin': body.rotation.y = ((ht * 3) % TAU) * e; break;
      case 'puff': body.scale.multiplyScalar(1 + 0.2 * e * clamp01(Math.sin(ht * 1.5))); break;
      case 'wiggle': body.rotation.z += Math.sin(ht * 14) * 0.12 * e; break;
      case 'tilt': if (head) head.rotation.z = Math.sin(ht * 1.1) * 0.75 * e; break;
      case 'bow': body.rotation.x += Math.max(0, Math.sin(ht * 1.6)) * 0.45 * e; break;
      case 'perch': body.position.y += 0.05 * e; break;
    }
  }
  if (sl > 0.01) { // asleep: settle down, head low
    body.position.y -= 0.06 * sl;
    if (head) { head.rotation.x = head.rotation.x * (1 - sl) + 0.5 * sl; head.position.y -= 0.05 * sl; }
    for (const l of f.legs) l.rotation.x *= 1 - sl;
  }
  if (a.hop > 0) { body.position.y += Math.sin(clamp01((0.6 - a.hop) / 0.6) * Math.PI) * 0.3; a.hop -= dt; if (a.hop <= 0) a.sqV -= 2.6; }
  if (a.joy > 0) { const j = Math.min(1, a.joy); body.rotation.y += Math.sin(t * 11) * 0.22 * j; body.position.y += Math.abs(Math.sin(t * 9)) * 0.09 * j; if (head) head.rotation.z += Math.sin(t * 9) * 0.25 * j; a.joy -= dt; }   // happy: a little dance
  if (a.ouch > 0) { if (head) head.rotation.x -= 0.5 * a.ouch; body.rotation.x -= 0.14 * a.ouch; a.ouch -= dt * 4; }
  if (a.chew > 0) { a.chew -= dt; if (head) { const c = Math.sin(t * 19) * Math.min(1, a.chew * 2); head.rotation.x += 0.16 + c * 0.1; head.scale.y *= 1 - c * 0.05; head.scale.x *= 1 + c * 0.05; } }
  if (a.mad) { const w = a.mad.ph === 'wind' ? Math.min(1, a.mad.t / 0.4) : 0; body.rotation.x += 0.2 * w; body.position.z -= 0.16 * w; if (head) head.rotation.x += 0.35 + 0.35 * w; }
  if (a.lunge > 0) { body.position.z += Math.sin(a.lunge * Math.PI) * 0.5; a.lunge -= dt * 4; }
  if (swim) body.position.y -= 0.12;
  if (a.fl > 0.01) escape(a, f, dt, v, t);
  if (k.move) k.move(a, f, dt, v, t, b);
  lively(a, f, dt, v, t, b);
  // weight: the head and tail arrive a little after the body turns, stops or starts
  const vy = dt > 0 ? turn(0, a.yaw - a.yaw0, 9) / dt : 0; a.yaw0 = a.yaw;
  a.swayV += (-a.sway * 70 - a.swayV * 9 - Math.max(-6, Math.min(6, vy)) * 5) * dt; a.sway += a.swayV * dt;
  a.noddV += (-a.nodd * 80 - a.noddV * 9 + Math.max(-30, Math.min(30, dt > 0 ? (v - a.v0) / dt : 0)) * 0.5) * dt; a.nodd += a.noddV * dt; a.v0 = v;
  const sw = Math.max(-0.5, Math.min(0.5, a.sway)), nd = Math.max(-0.3, Math.min(0.3, a.nodd));
  if (head) { head.rotation.y += sw * 0.8; head.rotation.x -= nd; }
  if (f.tail) { f.tail.rotation.y += sw * 1.4; f.tail.rotation.x += nd * 0.8; }
  body.rotation.z += sw * 0.12;
  if (f.legs.length && !swim && g !== 'flit' && a.fl <= .01 && a.hop <= 0 && closeEnough(a.x, a.y, a.z, 10)) {
    pawContacts(f.root, f.legs, k.legsAt, sc, a.y, f.shifts, dt, f.shadow);
  } else if (f.legs.length) f.shifts.fill(0);
  if (f.lids) { a.blink -= dt; if (a.blink < 0) a.blink = Math.random() < 0.2 ? 0.28 : 2 + Math.random() * 4; f.lids.visible = sl > 0.5 || a.blink < 0.12; }
}

/** What makes it feel alive: a soft spring in the body (landing, being hit, being surprised), eyes and head on whoever is near. */
function lively(a, f, dt, v, t, b) {
  const p = G.player.pos, dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz), body = f.body, head = f.head, calm = !b.sleep && a.fl < 0.2 && !a.mad;
  // it notices you: a little jump, once each time you come near
  if (d > 14) a.met = 0; else if (d < 7.5 && !a.met) { a.met = 1; if (calm && !a.posed) { a.sqV += 3.2; a.hop = Math.max(a.hop, 0.35); } }
  // each hop and each heavy step lands softly
  const up = body.position.y > 0.1; if (a.air && !up) a.sqV -= 1.7; a.air = up;
  a.sqV += (-a.sq * 210 - a.sqV * 13) * Math.min(dt, 0.03); a.sq = Math.max(-0.3, Math.min(0.3, a.sq + a.sqV * Math.min(dt, 0.03)));
  body.scale.y *= 1 + a.sq; body.scale.x *= 1 - a.sq * 0.55; body.scale.z *= 1 - a.sq * 0.55;
  if (head) {
    let y = 0, x = 0;
    if (calm && v < 0.6 && d < 8 && d > 0.4) { y = turn(0, Math.atan2(dx, dz) - a.yaw, 4); if (Math.abs(y) > 1.9) y = 0; else { y = Math.max(-1, Math.min(1, y)); x = -Math.max(-0.35, Math.min(0.45, (p.y + 1.35 - a.y - (a.k.headAt[1] + 0.1) * a.k.size) / Math.max(1.5, d) * 0.6)); } }
    else if (calm && v < 0.2) { const g = hi(a.seed, Math.floor(t / 2.3)) % 7; y = g < 3 ? (g - 1) * 0.55 : 0; }          // nobody here: it looks about
    const k = 1 - Math.exp(-dt * 6); a.lkY += (y - a.lkY) * k; a.lkX += (x - a.lkX) * k;
    const own = Math.abs(head.rotation.y) + Math.abs(head.rotation.x) > 0.35 ? 0.25 : 1; head.rotation.y += a.lkY * own; head.rotation.x += a.lkX * own;
  }
  if (a.flash > 0 || a.lit) { a.flash -= dt; const on = a.flash > 0; if (on !== !!a.lit) { a.lit = on; for (const m of f.meshes) m.material = on ? flashMat : paintMat(); } }
  if (a.k.id === 'domewaddle' && d < 26) {                 // lets off steam: in its habit, and once after it hid
    if (a.fl > 0.8) a.puffT = 1; else if (a.puffT === 1 && a.fl < 0.15) { a.puffT = 0; steam(a); }
    if (calm && b.rest > 0.4 && a.k.habits[hi(a.seed, b.i) % 4] === 'steam' && Math.random() < dt * 0.9) steam(a);
  }
}
const flashMat = new THREE.MeshBasicMaterial({ color: 0xfff6e4 });
function steam(a) { a.sqV += 2.2; const f = G.sys.fx; if (f && f.spawn) f.spawn('dust', { x: a.x, y: a.y + 0.95 * a.k.size * (a.baby ? 0.55 : 1), z: a.z, radius: 0.28 }); }
/** Beaten or tamed: flat, up in a stretch, and away. */
const BYE = 0.6;
function byebye(a, dt) {
  a.bye -= dt; const u = clamp01(1 - a.bye / BYE), b = a.fig.body, h = Math.max(0, u - 0.35) / 0.65, s = 1 - h * h * h;
  const y = u < 0.35 ? 1 - 0.42 * Math.sin(u / 0.35 * Math.PI / 2) : 0.58 + Math.sin(Math.min(1, h * 1.6) * Math.PI / 2) * 0.75;
  b.scale.set((1.6 - y * 0.6) * s, y * s, (1.6 - y * 0.6) * s); b.position.y = h * 0.7; b.rotation.y = h * h * 5; for (const l of a.fig.legs) l.scale.setScalar(Math.max(0.01, 1 - u * 2.5));
  if (a.lit) { a.lit = false; for (const m of a.fig.meshes) m.material = paintMat(); }
  if (a.bye <= 0) { const f = a.then; a.then = null; a.sq = a.sqV = 0; if (f) f(); }
}

/** The way each kind gets away, laid over its walk; a.fl fades it in and out. */
function escape(a, f, dt, v, t) {
  const e = a.fl, k = a.k, body = f.body, head = f.head, ph = a.ph * 6.28, sc = k.size * (a.baby ? 0.55 : 1);
  const limbs = (s) => { for (const l of f.legs) l.scale.setScalar(s); };
  switch ((k.flee || FLEE).style) {
    case 'tuck':                                          // everything inside; the shell or the fleece trembles
      limbs(Math.max(0.05, 1 - e)); body.position.y -= (f.legs.length ? 0.17 : 0) * e; body.rotation.z += Math.sin(t * 34) * 0.018 * e;
      if (head) { head.scale.setScalar(f.headS * Math.max(0.05, 1 - e)); head.position.z -= 0.16 * e; head.position.y -= 0.1 * e; }
      if (f.tail) f.tail.scale.setScalar(Math.max(0.05, 1 - e)); break;
    case 'roll': {                                        // a wheel of scales: head and tail in, over and over
      const c = 0.3; a.roll += v * dt / (c * sc);
      const r = e > 0.35 ? a.roll : 0; limbs(Math.max(0.05, 1 - e * 1.6)); body.rotation.set(r, 0, 0); body.position.y = c - Math.cos(r) * c * 1.13; body.position.z = -Math.sin(r) * c * 1.13; body.scale.set(1 + 0.12 * e, 1 + 0.12 * e, 1 - 0.32 * e);
      if (head) { head.scale.setScalar(f.headS * (1 - 0.45 * e)); head.rotation.x = 1.5 * e; head.position.z -= 0.08 * e; head.position.y -= 0.08 * e; }
      if (f.tail) { f.tail.rotation.set(-1.3 * e, 0, 0); f.tail.scale.setScalar(1 - 0.35 * e); } break;
    }
    case 'slide': {                                       // down on the belly, flippers back
      const up = f.legs.length > 0; limbs(1 - 0.5 * e);
      if (up) { body.rotation.x += 1.35 * e; body.position.y += 0.2 * e; body.position.z -= 0.35 * e; if (head) head.rotation.x -= 1.1 * e; for (const l of f.legs) { l.rotation.x = 1.4 * e; } }
      body.rotation.z += Math.sin(t * 7 + ph) * 0.12 * e;
      for (let i = 0; i < f.wings.length; i++) f.wings[i].rotation.set(0, (i ? -1 : 1) * 0.7 * e, (i ? -1 : 1) * 0.35 * e); break;
    }
    case 'zigzag': case 'bound': {                        // long leaps
      const big = k.flee.style === 'bound', q = t * (big ? 1.7 : 2.6) + a.ph, u = q - Math.floor(q), hop = Math.sin(u * Math.PI), go = Math.min(1, v / 2) * e;
      body.position.y += hop * (big ? 0.55 : 0.42) * go / sc; body.rotation.x += (u - 0.5) * 0.75 * go;
      for (let i = 0; i < f.legs.length; i++) { f.legs[i].position.y = k.legsAt[i][1] + hop * (big ? 0.55 : 0.42) * go / sc; f.legs[i].rotation.x += (i < 2 ? -1 : 1) * Math.cos(u * Math.PI) * 0.9 * go; }
      if (f.shadow) f.shadow.scale.setScalar((k.shadow || 0.4) * (1 - 0.35 * hop * go)); break;
    }
    case 'stampede': body.rotation.x += (0.12 + Math.sin(t * 17 + ph) * 0.1) * e; body.position.y += Math.abs(Math.sin(t * 17 + ph)) * 0.08 * e; if (head) head.rotation.x += 0.45 * e; if (f.tail) f.tail.rotation.x = -0.35 * e; break;
    case 'fly': {                                         // straight up and away, legs trailing
      const h = (1.7 + Math.sin(t * 3 + ph) * 0.2) * e / sc; body.position.y += h; body.rotation.x += 0.18 * e;
      for (let i = 0; i < f.legs.length; i++) { f.legs[i].position.y = k.legsAt[i][1] + h; f.legs[i].rotation.x = 0.9 * e; }
      for (let i = 0; i < f.wings.length; i++) f.wings[i].rotation.z = (i ? -1 : 1) * (k.gait === 'flit' ? Math.sin(t * 26 + ph) * 0.95 : 1.25 + Math.sin(t * 11 + ph) * 0.65) * e;
      if (f.shadow) f.shadow.scale.setScalar((k.shadow || 0.4) * (1 - 0.5 * e)); break;
    }
    case 'dive': body.position.y -= 0.2 * e; limbs(1 - 0.6 * e); if (f.tail) f.tail.rotation.x = 1.15 * e; if (f.shadow) f.shadow.scale.setScalar((k.shadow || 0.4) * (1 - 0.7 * e)); break;
  }
}

// ------------------------------------------------------------------ frame
export function update(dt) {
  if (!built || !scene || !G.player) return;
  if (G.mode === 'title' || G.mode === 'boot') return;
  frameN++;
  const t = clock(), p = G.player.pos;
  const q = (G.settings && G.settings.quality) || 'high';
  if (q !== quality) { quality = q; refit(); }
  const far = FAR[quality] || 80, cap = CAP[quality] || 24;
  // a few times a second: decide who is worth showing (the nearest `cap` inside `far`)
  if ((pickT -= dt) <= 0) {
    pickT = 0.5;
    for (const h of herds) h.near = h.made || Math.hypot(h.cx - p.x, h.cz - p.z) < far * (h.k.view || 1) + 30;
    const c = pickList; c.length = 0;
    for (const a of animals) {
      a.want = false;
      if (a.held) { c.push(a); continue; }
      if (!a.herd.near || bond.gone(a)) continue;
      if (a.x !== a.x) { base(a, t, B); a.x = B.x; a.z = B.z; a.y = heightAt(a.x, a.z); }
      a.dist = Math.hypot(a.x - p.x, a.z - p.z);
      if (a.dist < far * (a.k.view || 1) || a.posed) c.push(a);
    }
    c.sort((u, w) => (u.posed || u.held ? -1 : u.dist) - (w.posed || w.held ? -1 : w.dist));
    for (let i = 0; i < c.length && (i < cap || c[i].posed || c[i].held); i++) c[i].want = true;
    c.length = 0;
  }
  gatherPeople();
  let best = null, bestD = POST_REACH;
  for (let n = 0; n < animals.length; n++) {
    const a = animals[n];
    if (a.k.named && a.i >= 0) sign(a, a.want && !(a.bye > 0) && !bond.gone(a) && !(a.e && a.e.hp < a.e.maxHp));      // hurt: the bar says it
    if (a.bye > 0) { byebye(a, dt); continue; }
    if (!a.want) { if (a.root && a.root.visible) a.root.visible = false; continue; }
    showFig(a);
    if (a.held) { a.wasHeld = true; a.x = a.root.position.x; a.z = a.root.position.z; continue; }
    a.acc += dt;
    const d = Math.hypot(a.x - p.x, a.z - p.z); a.dist = d;
    if (d > NEAR && ((frameN + a.seed) % 3) !== 0) continue;   // far away: every third frame
    const step = Math.min(0.25, a.acc); a.acc = 0;
    setLod(a, d < NEAR ? 0 : 1);
    think(a, step, t, d, p);
    if (d < bestD && a.quiet < t && !a.sleep) { bestD = d; best = a; }
    if (d < 9 && !a.k.met) meet(a.k);
  }
  together.share(dt, animals);
  bond.update(dt);
  pets.update(dt, t);
  { const m = pets.mineNow(); if (m && m.fig && m.root.visible) { const d = Math.hypot(m.x - p.x, m.z - p.z); if (d < Math.min(bestD, 2.6) && G.player.speed < 1) best = m; } }
  aimPost(best, t);
  tickHearts(dt);
  tickDrops(dt);
}

/** Everybody an animal may notice: this player and, in a shared world, the others near enough to be drawn. */
const people = []; let peopleN = 0;
function person(x, z, loud) { const o = people[peopleN] || (people[peopleN] = { x: 0, z: 0, loud: false }); o.x = x; o.z = z; o.loud = loud; peopleN++; }
function gatherPeople() {
  peopleN = 0;
  const P = G.player, n = G.sys.net; person(P.pos.x, P.pos.z, P.speed > 7 || !!P.action);
  if (n && n.live && n.heroes) for (const f of n.heroes.all()) if (f.visible && !f.dead) person(f.pos.x, f.pos.z, f.speed > 7 || f.actT > 0);
}
const FLEE = { style: 'run', at: 0, loud: 5, speed: 4, secs: 2 };
/** Somebody walking quietly with food it likes may come close. Looked up a few times a second, not every frame. */
function smells(a) { if (frameN > (a.smellF || 0)) { a.smellF = frameN + 20; a.smell = !!bond.offer(a); } return a.smell; }
/** How each kind gets away. Returns the metres per second it moves while frightened. */
function scare(a, t, asleepNow) {
  const f = a.k.flee || FLEE;
  let near = null, nd = 1e9, fright = false;
  for (let i = 0; i < peopleN; i++) {
    const o = people[i], d = Math.hypot(a.x - o.x, a.z - o.z), mine = i === 0 && (a.friend > t || (!o.loud && !a.mad && bond.isWild(a) && smells(a)));
    if (d < nd) { nd = d; near = o; }
    if (d < (o.loud ? f.loud * (asleepNow ? 0.6 : 1) : mine || asleepNow ? 0 : f.at)) { fright = true; near = o; nd = d; break; }
  }
  if (f.herd && t < a.herd.scareT && !fright && nd < 30) fright = t > a.fleeT;
  if (fright) {
    if (t > a.fleeT) { if (t - a.alarmT > 6) { a.alarmT = t; call(a.k, a.x, a.z, a.baby ? 1.4 : 1.15, 0.8); } if (f.herd) a.herd.scareT = t + 0.6; }
    a.fleeT = t + f.secs * (0.85 + a.ph * 0.3);
  }
  if (t < a.fleeT && near) { const dx = a.x - near.x, dz = a.z - near.z, l = Math.hypot(dx, dz) || 1; a.hx = dx / l; a.hz = dz / l; }
  return f;
}

function think(a, dt, t, d, p) {
  const k = a.k, b = base(a, t, B);
  a.sleep = b.sleep;
  if (a.wasHeld) { // just set down by Carry: stay where we were put and drift home slowly
    a.wasHeld = false; a.offx = a.x - b.x; a.offz = a.z - b.z; a.cap = Math.min(60, Math.max(14, Math.hypot(a.offx, a.offz) + 1));
  }
  const mps = k.speed * (a.baby ? 1.1 : 1);
  const dxp = a.x - p.x, dzp = a.z - p.z, dp = d || 1e-3;
  const friendly = a.friend > t;
  let fl = FLEE;
  let mode = 0; // 0 idle, 1 flee, 2 come closer, 3 step aside
  if (!a.posed) {
    fl = scare(a, t, b.sleep);
    if (t < a.fleeT) mode = 1;
    else if (!b.sleep) {
      if ((friendly || (a.smell && dp < 9 && bond.isWild(a) && peopleN && !people[0].loud)) && dp > 2.2 && dp < 16) mode = 2;
      else if (k.temper === 'curious' && dp < 10 && dp > 2.6) mode = 2;
      else if (dp < 1.2) mode = 3;
    }
  }
  const go = bond.charge(a, dt, t); if (go) mode = 4;
  const led = together.led(a);              // another player's game moves this one
  a.fl += ((mode === 1 ? 1 : 0) - a.fl) * Math.min(1, dt * (mode === 1 ? 9 : 3));
  if (led) { const s = Math.min(1, dt * 9); a.offx += (led.x - a.offx) * s; a.offz += (led.z - a.offz) * s; }
  else if (mode === 1) {
    const w = fl.style === 'zigzag' ? Math.sin(t * 9 + a.ph * 6) * 0.9 : (a.ph - 0.5) * 0.5, cs = Math.cos(w), sn = Math.sin(w);
    a.offx += (a.hx * cs + a.hz * sn) * fl.speed * dt; a.offz += (a.hz * cs - a.hx * sn) * fl.speed * dt;
  } else if (mode === 2) { a.offx -= dxp / dp * mps * 1.1 * dt; a.offz -= dzp / dp * mps * 1.1 * dt; }
  else if (mode === 4) { const l = Math.hypot(go.x - a.x, go.z - a.z) || 1; a.offx += (go.x - a.x) / l * go.speed * dt; a.offz += (go.z - a.z) / l * go.speed * dt; }
  else if (mode === 3) { a.offx += dxp / dp * 1.2 * dt; a.offz += dzp / dp * 1.2 * dt; }
  else {
    const L = Math.hypot(a.offx, a.offz);
    if (L > 0.001) { const s = Math.max(0, L - mps * 0.4 * dt) / L; a.offx *= s; a.offz *= s; }
    if (L < 14) a.cap = 14;
  }
  const L2 = Math.hypot(a.offx, a.offz);
  if (L2 > a.cap) { a.offx *= a.cap / L2; a.offz *= a.cap / L2; }
  let tx = b.x + a.offx, tz = b.z + a.offz;
  if (!inWorld(tx, tz, 4) || (k.wet ? waterDepthAt(tx, tz) < k.wet : !k.swims && waterDepthAt(tx, tz) > 0.1)) { tx = a.x; tz = a.z; a.offx *= 0.9; a.offz *= 0.9; }
  // move the figure toward its target at walking pace (faster when frightened), snap when hopelessly far
  let x = a.x, z = a.z;
  const gx = tx - x, gz = tz - z, gap = Math.hypot(gx, gz);
  if (!(x === x) || gap > 30 || a.posed) { x = tx; z = tz; }
  else if (gap > 0.01) { const mx = (mode === 1 ? fl.speed * 1.15 + 0.05 : mode === 4 ? 6 : led ? Math.max(mps * 1.8, gap * 5) : mps * 1.8) * dt, s = Math.min(1, mx / gap); x += gx * s; z += gz * s; }
  a.swim = !!k.swims && waterDepthAt(x, z) > 0.25;
  if (!a.swim && d < NEAR && !a.posed) { const o = resolveCircle(x, z, 0.3 * k.size, RES); if (o) { x = o.x; z = o.z; } }
  const mvx = x - a.x, mvz = z - a.z, v = a.posed ? 0 : (dt > 0 ? Math.hypot(mvx, mvz) / dt : 0);
  a.x = x; a.z = z;
  a.y = a.swim ? C.SEA_LEVEL - 0.1 * k.size : heightAt(x, z);
  if (mode === 4) a.yaw = turn(a.yaw, go.yaw, dt * 9);
  else if (v > 0.08) a.yaw = turn(a.yaw, Math.atan2(mvx, mvz), dt * (mode === 1 ? 11 : 5));
  else if (!a.posed && (mode === 2 || (k.temper === 'curious' && dp < 6 && !b.sleep))) a.yaw = turn(a.yaw, Math.atan2(-dxp, -dzp), dt * 3);
  a.root.position.set(x, a.y, z);
  a.root.rotation.set(0, a.yaw, 0);
  animate(a, dt, v, b, t);
  // sounds now and then
  if (d < 40 && (a.callT -= dt) <= 0) {
    a.callT = 14 + (hi(a.seed, Math.floor(t)) % 1000) / 40;
    if (b.sleep) { if (d < 12) sfx('snore', x, z); } else call(k, x, z, a.baby ? 1.45 : 1, 0.7);
  }
  if (a.swim && v > 0.3 && Math.random() < dt * 0.3) sfx('splash', x, z, 0.6);
  // shed a little now and then without being touched
  if (k.lays && !a.baby && !b.sleep && !a.posed && d < 22 && t - a.dropAt >= 90) {
    if (a.dropAt < -1e6) a.dropAt = t - 70 + a.seed % 14;
    else { a.dropAt = t; dropAt(a); }
  } else if (!k.lays && !b.sleep && !a.posed && d < 22 && t - a.dropAt > DROP_WAIT * 3 && Math.random() < dt / 300) { a.dropAt = t; dropAt(a); }
}
const RES = { x: 0, z: 0, hit: false };

// ------------------------------------------------------------------ feed and pet: one roaming post that follows the nearest animal
let post = null;
function addPost() {
  if (!post) post = { id: 'wildlife', kind: 'wildlife', x: 0, y: -999, z: 0, radius: 0.7, prompt: 'Pet', label: '', enabled: false, auto: false, obj: null, ref: null, use: usePost };
  if (G.interactables && G.interactables.indexOf(post) < 0) G.interactables.push(post);
}
function removePost() {
  if (!post || !G.interactables) return;
  const i = G.interactables.indexOf(post); if (i >= 0) G.interactables.splice(i, 1);
  if (G.focus === post) G.focus = null;
}
function foodFor(a) { for (const id of a.k.food || []) if (itemCount(id) > 0) return id; return null; }
function aimPost(a, t) {
  if (!post) return;
  if (G.interactables && G.interactables.indexOf(post) < 0) G.interactables.push(post);
  if (!a) { post.enabled = false; post.ref = null; post.y = -999; return; }
  post.ref = a; post.enabled = true;
  post.x = a.x; post.z = a.z; post.y = a.y;
  post.radius = 0.5 + 0.4 * a.k.size;
  if (a === pets.mineNow()) { post.prompt = 'Visit'; post.label = petName(); return; }
  const wild = bond.isWild(a), food = wild ? bond.offer(a) : t - a.fedAt > HUNGRY ? foodFor(a) : null;
  post.prompt = food ? 'Feed' : a.k.brush ? 'Brush' : 'Pet';
  post.label = wild ? bond.hint(a) : a.name;
}
const petName = () => { const q = pets.list()[pets.outNow()]; return q ? q.n : ''; };
function usePost() {
  const a = post && post.ref; if (!a || !a.fig) return false;
  const t = clock(), k = a.k;
  if (a === pets.mineNow()) { a.joy = 1.6; hearts(a, 3); sfx('pet', a.x, a.z); call(k, a.x, a.z, a.baby ? 1.5 : 1.2, 0.6); journal.toggle(true); return true; }
  if (bond.isWild(a)) { const f = bond.offer(a); if (f) { meet(k); return bond.feed(a, f); } }
  const food = !bond.isWild(a) && t - a.fedAt > HUNGRY ? foodFor(a) : null;
  if (food && removeItem(food, 1) !== false) {
    a.fedAt = t; a.friend = t + 45; a.hop = 0.6;
    sfx('munch', a.x, a.z); setTimeout(() => call(k, a.x, a.z, a.baby ? 1.5 : 1.1, 0.8), 450);
    hearts(a, 3);
    if (t - a.dropAt > DROP_WAIT && Math.random() < 0.75) { a.dropAt = t; dropAt(a); }
    emit('wildlife:fed', { id: k.id, food });
  } else {
    a.friend = Math.max(a.friend, t + 20); a.hop = 0.6;
    sfx('pet', a.x, a.z); call(k, a.x, a.z, a.baby ? 1.5 : 1.2, 0.6);
    hearts(a, 2);
    if (t - a.dropAt > DROP_WAIT && (k.brush || Math.random() < 0.25)) { a.dropAt = t; dropAt(a); }
    emit('wildlife:petted', { id: k.id });
  }
  if (k.small) a.quiet = t + 6;   // step back so Carry's "Pick up" gets the button for a moment
  meet(k);
  return true;
}

// ------------------------------------------------------------------ hearts
let heartMat = null, heartGeo = null;
const heartPool = [];
function hearts(a, n) {
  if (!heartGeo) {
    heartMat = toonMat('#ff7fa8');
    heartGeo = mergeGeometries([
      new THREE.SphereGeometry(0.07, 8, 6).translate(-0.05, 0.03, 0),
      new THREE.SphereGeometry(0.07, 8, 6).translate(0.05, 0.03, 0),
      new THREE.ConeGeometry(0.1, 0.14, 8).rotateZ(Math.PI).translate(0, -0.06, 0),
    ]);
  }
  for (let i = 0; i < n; i++) {
    let h = heartPool.find(o => o.life <= 0);
    if (!h) { const m = new THREE.Mesh(heartGeo, heartMat); addOutline(m, 0.015); h = { m, life: 0 }; heartPool.push(h); }
    if (!h.m.parent) scene.add(h.m);
    h.life = 1.2 + i * 0.15; h.vx = (Math.random() - 0.5) * 0.6; h.vz = (Math.random() - 0.5) * 0.6;
    h.m.position.set(a.x, a.y + 0.9 * a.k.size * (a.baby ? 0.6 : 1) + i * 0.12, a.z);
    h.m.visible = true;
  }
}
function tickHearts(dt) {
  for (const h of heartPool) {
    if (h.life <= 0) continue;
    h.life -= dt;
    h.m.position.x += h.vx * dt; h.m.position.z += h.vz * dt; h.m.position.y += 0.9 * dt;
    h.m.scale.setScalar(Math.max(0.01, Math.min(1, h.life * 2)));
    h.m.rotation.y += dt * 3;
    if (h.life <= 0) h.m.visible = false;
  }
}

// ------------------------------------------------------------------ materials on the grass: shed, or left by a beaten animal. Walk over them.
const DROP_SHAPES = {
  egg: (s,A,B) => s.hi(A,{y:.105,sx:.082,sy:.107,sz:.082}).ball(B,{x:.043,y:.14,z:.061,s:.014}).ball(B,{x:-.025,y:.09,z:.075,s:.011}),
  shell: (s, A, B) => s.dome(A, { sx: 0.12, sy: 0.05, sz: 0.1 }).ring(B, { rx: Math.PI / 2, sx: 0.12, sy: 0.1, sz: 0.08 }),
  wool: (s, A, B) => s.ball(A, { y: 0.06, s: 0.08 }).ball(A, { x: 0.06, y: 0.05, s: 0.06 }).ball(B, { x: -0.05, y: 0.05, s: 0.06 }),
  feather: (s, A, B) => s.ball(A, { y: 0.03, sx: 0.04, sy: 0.015, sz: 0.15 }).cyl(B, { y: 0.03, z: -0.05, rx: Math.PI / 2, sx: 0.006, sy: 0.18, sz: 0.006 }),
  scale: (s, A, B) => s.ball(A, { y: 0.02, sx: 0.08, sy: 0.015, sz: 0.1 }).ball(B, { y: 0.03, sx: 0.03, sy: 0.01, sz: 0.03 }),
  bead: (s, A, B) => s.hi(A, { y: 0.08, s: 0.075 }).ball(B, { x: 0.03, y: 0.115, z: 0.045, s: 0.02 }),
  horn: (s, A, B) => s.taper(B, { y: 0.03, sx: 0.05, sy: 0.05, sz: 0.05 }).cone(A, { y: 0.13, sx: 0.045, sy: 0.17, sz: 0.045, rx: 0.2 }),
  apple: (s, A, B) => s.hi(A, { y: 0.09, sx: 0.09, sy: 0.082, sz: 0.09 }).cyl('#7a4a30', { y: 0.18, sx: 0.009, sy: 0.05, sz: 0.009 }).ball(B, { x: 0.04, y: 0.19, sx: 0.04, sy: 0.008, sz: 0.02, rz: 0.3 }),
  leaf: (s, A, B) => s.ball(A, { y: 0.04, sx: 0.06, sy: 0.012, sz: 0.12 }).cyl(B, { y: 0.045, z: -0.02, rx: Math.PI / 2, sx: 0.006, sy: 0.22, sz: 0.006 }),
};
const dropGeo = {}, SHED_MOST = 4, POP = 0.55, PULL = 2.4;
function dropMesh(D) {
  if (!dropGeo[D.id]) { const s = sketch(); (DROP_SHAPES[D.icon] || DROP_SHAPES.scale)(s, D.tint || '#9a7cff', D.trim || '#ffd84a'); dropGeo[D.id] = s.done(); }
  const m = new THREE.Mesh(dropGeo[D.id], paintMat());
  m.scale.setScalar(1.6);
  addOutline(m, 0.012);
  return m;
}
/** One piece hops out of the animal and lies there. earned: from a fight, so it is never lost. */
function dropAt(a, D = a.k.drop, earned = false) {
  if (!D || !scene) return;
  const ang = Math.random() * TAU, r = earned ? 0.9 + Math.random() * 0.6 : 0.8; let x = a.x + Math.sin(ang) * r, z = a.z + Math.cos(ang) * r;
  if (!earned) { if (waterDepthAt(x, z) > 0.1) return; const shed = drops.filter((d) => !d.earned); if (shed.length >= SHED_MOST) dropGone(shed[0]); }
  const m = dropMesh(D); m.position.set(a.x, a.y + 0.5, a.z); scene.add(m);
  drops.push({ x, z, y: Math.max(heightAt(x, z), waterDepthAt(x, z) > 0.1 ? C.SEA_LEVEL : -1e9), x0: a.x, y0: a.y + 0.4, z0: a.z, obj: m, ref: D, life: earned ? 90 : 300, age: 0, earned });
  sfx('pop', x, z);
}
/** What the rules gave this player for a beaten animal. */
function leave(a, common, rare) {
  const l = [...Array(common).fill(a.k.drop), ...(rare ? [a.k.rare] : [])].filter(Boolean);
  if (!(Math.hypot(a.x - G.player.pos.x, a.z - G.player.pos.z) < 40)) { for (const D of l) grant('item:' + D.id, 1, 'wildlife'); return; }
  for (const D of l) dropAt(a, D, true);
  if (rare && a.k.rare) emit('toast', { text: 'It left something rare: ' + a.k.rare.name + '.', kind: 'good' });
}
function takeDrop(d) {
  grant('item:' + d.ref.id, 1, 'wildlife');
  sfx('pop', d.x, d.z, 0.8);
  dropGone(d);
  if (!d.earned) emit('wildlife:shed', { id: d.ref.id });
}
function dropGone(d) { d.obj.removeFromParent(); const j = drops.indexOf(d); if (j >= 0) drops.splice(j, 1); }
function tickDrops(dt) {
  const p = G.player.pos, up = G.player.state !== 'dead';
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i], o = d.obj; d.life -= dt; d.age += dt;
    o.rotation.y += dt * 1.4;
    if (d.age < POP) { const u = d.age / POP; o.position.set(d.x0 + (d.x - d.x0) * u, d.y0 + (d.y - d.y0) * u + Math.sin(u * Math.PI) * 0.9, d.z0 + (d.z - d.z0) * u); continue; }
    const dx = p.x - d.x, dz = p.z - d.z, l = Math.hypot(dx, dz);
    if (up && l < PULL && Math.abs(p.y - d.y) < 2.5) { const s = Math.min(1, dt * 7 / Math.max(0.3, l)); d.x += dx * s; d.z += dz * s; d.y += (p.y + 0.5 - d.y) * Math.min(1, dt * 6); }
    o.position.set(d.x, d.y + 0.08 + Math.sin(d.life * 2.5) * 0.04, d.z);
    if (up && l < 0.8) takeDrop(d); else if (d.life <= 0) { if (d.earned) takeDrop(d); else dropGone(d); }
  }
}
/** The materials of kinds that bring their own (wild/, sea/) join the item list here; ours stand in it from the start (materials.js). */
function registerItems() {
  for (const k of KINDS) for (const D of [k.drop, k.rare]) if (D && !ITEMS[D.id]) ITEMS[D.id] = asItem(D, D === k.rare);
}

// ------------------------------------------------------------------ journal
function meet(k) { journal.meet(k); k.met = true; }

// ------------------------------------------------------------------ public
export function init(c) {
  scene = c.scene; ctx = c;
  quality = (G.settings && G.settings.quality) || 'high';
  registerItems(); lend((x, z, r, y) => resolveCircle(x, z, r, RES, y));
  journal.init(c);
  bond.init();
  pets.init({ scene, figure: (id, baby) => { const q = KIND[id], k = q.pet ? { ...q, size: q.pet } : q, h = herdOf(k, 0, 0, [{ x: 0, z: 0 }], 1); return makeAnimal(memberOf(k, h, rng((Math.random() * 1e9) | 0), baby, null)); },
    show: showFig, lod: setLod, animate, hearts, collide: (x, z, r, out) => {
      const o = G.sys.real ? G.sys.world.resolveCircle(x, z, r, RES) : resolveCircle(x, z, r, RES);
      out.x = o ? o.x : x; out.z = o ? o.z : z;
    } });
  const start = () => { for (const k of KINDS) k.met = journal.seen(k.id); build(); };
  on('game:start', start);
  on('mode:changed', e => { const m = e && typeof e === 'object' ? (e.mode || e.to) : e; if (m === 'title' || m === 'boot') clear(); });
  if (G.mode && G.mode !== 'title' && G.mode !== 'boot' && G.player) start();
}

/** Small animals Carry may lift right now (shown, not held). Same shape as a wild slime: root, body, x, z, held, name. */
export function liftable() {
  const out = [];
  for (const a of animals) if (a.k.small && a.fig && a.root.visible && !a.held && !a.posed) out.push(a);
  return out;
}

/** Place an animal of kind `id` at (x, z), e.g. on a homestead. o.roam = wander radius (0 = stand still). Returns it. */
export function bring(id, x, z, o = {}) {
  const k = KIND[id]; if (!k || !scene) return null;
  if (!built) build();
  const seed = hs(SEED + ':made:' + id + ':' + Math.round(x * 10) + ':' + Math.round(z * 10)), r = rng(seed);
  const roam = o.roam == null ? 5 : o.roam, spots = [];
  for (let t = 0; roam > 0 && t < 40 && spots.length < 8; t++) {
    const ang = r() * TAU, rad = r() * roam, sx = x + Math.sin(ang) * rad, sz = z + Math.cos(ang) * rad;
    if (okSpot(k, sx, sz, true)) spots.push({ x: sx, z: sz });
  }
  while (spots.length < 2) spots.push({ x, z });
  const h = makeHerd(herdOf(k, x, z, spots, seed)); h.made = true; h.near = true;
  const a = makeAnimal(memberOf(k, h, r, !!o.baby, null)); animals.push(a);
  a.px = 0; a.pz = 0; a.made = true; a.x = x; a.z = z; a.y = heightAt(x, z);
  if (o.yaw != null) a.yaw = o.yaw;
  pickT = 0;
  emit('wildlife:placed', { id, x, z });
  return a;
}
export function dismiss(a) {
  const i = animals.indexOf(a); if (i < 0) return false;
  if (a.root) a.root.removeFromParent();
  animals.splice(i, 1);
  if (a.made && !animals.some(b => b.herd === a.herd)) { const j = herds.indexOf(a.herd); if (j >= 0) herds.splice(j, 1); }
  if (post && post.ref === a) { post.ref = null; post.enabled = false; }
  return true;
}
/** Placed animals as plain data ({ id, x, z, baby }) so the homestead can save and restore them. */
export function made() { return animals.filter(a => a.made && !a.posed).map(a => ({ id: a.k.id, x: +a.herd.cx.toFixed(2), z: +a.herd.cz.toFixed(2), baby: a.baby })); }
export function all() { return animals; }
export function kinds() { return KINDS.map(k => ({ id: k.id, name: k.name, biome: k.biome, small: !!k.small, met: journal.seen(k.id), line: k.line })); }

let turnOf = -1;
/** "Try things": to the next kind's herd, one after the other. Returns its name, or null when none is on this map. */
export function visit(id) {
  if (!built) return null;
  for (let n = 0; n < KINDS.length; n++) {
    const k = id ? KIND[id] : KINDS[turnOf = (turnOf + 1) % KINDS.length], h = herds.find((o) => o.k === k && !o.made); if (!h) { if (id) return null; continue; }
    const a = animals.find((o) => o.herd === h); base(a, clock(), B); const ax = B.x, az = B.z;
    for (let i = 0; i < 24; i++) {
      const g = i * 0.7, r = (9 + (i % 3) * 2) * Math.max(1, k.size / 4), x = ax + Math.sin(g) * r, z = az + Math.cos(g) * r;
      if (!inWorld(x, z, 6) || (!k.wet && (waterDepthAt(x, z) > 0.05 || slopeAt(x, z) > 0.6)) || resolveCircle(x, z, 0.8, RES).hit) continue;
      const P = G.sys.player || null, tp = ctx && ctx.player ? ctx.player.teleport : P && P.teleport; if (!tp) return null;
      tp(x, z, Math.atan2(ax - x, az - z)); emit('toast', { text: k.name + ' live here. Walk up slowly; running scares them.', kind: 'info' }); return k.name;
    }
    if (id) return null;
  }
  return null;
}

let posed = [];
/** Photo helper: stand animals still at the given spots ({ id, x, z, yaw, baby }). unpose() removes them. */
export function pose(list) {
  unpose();
  for (const s of list) { const a = bring(s.id, s.x, s.z, { roam: 0, yaw: s.yaw, baby: s.baby }); if (a) { a.posed = true; posed.push(a); } }
  return posed;
}
export function unpose() { for (const a of posed) dismiss(a); posed = []; }

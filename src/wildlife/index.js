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
import { G, on, emit, C, heightAt, slopeAt, biomeAt, waterDepthAt, inWorld, isReserved, itemCount, removeItem, grant } from '../core.js';
import { resolveCircle } from '../world.js';
import { BIOMES, ITEMS } from '../data.js';
import { toonMat, addOutline, mergeGeometries } from '../toon.js';
import { KINDS, KIND } from './kinds.js';
import { makeKit, assemble, detail, sketch, paintMat } from './body.js';
import { wake, call, sfx } from './voice.js';
import * as journal from './journal.js';

export { journal };

const TAU = Math.PI * 2;
const SEED = 'aglitica-wildlife-1';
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

// ------------------------------------------------------------------ small deterministic helpers (shared by every player)
function hs(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hi(seed, i) { let h = (seed ^ Math.imul(i | 0, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; }
/** Shared clock in seconds. The Together team may set G.sys.net.clockOffset to line players up more tightly. */
function clock() { const n = G.sys && G.sys.net; return Date.now() / 1000 + ((n && n.clockOffset) || 0); }
function biomeId(x, z) { const b = biomeAt(x, z); return typeof b === 'string' ? b : (b && b.id); }
function night() { return (G.env && G.env.night) || 0; }
function asleep(k) { const n = night(); return k.night ? n < 0.2 : n > 0.55; }
function turn(a, b, r) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + Math.max(-r, Math.min(r, d)); }
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);

function okSpot(k, x, z, home) {
  if (!inWorld(x, z, 6)) return false;
  const w = waterDepthAt(x, z);
  if (w > 0.05 && (!k.swims || w > 3)) return false;
  if (home) return true;
  if (isReserved(x, z, 2)) return false;
  if (biomeId(x, z) !== k.biome) return false;
  return w > 0.05 || slopeAt(x, z) < 0.6;
}

// ------------------------------------------------------------------ herds: the same everywhere, worked out from SEED
function makeHerd(k, cx, cz, spots, seed) { const h = { k, cx, cz, spots, seed, ph: (seed % 1000) / 1000, scareT: -1e9, near: false, made: false }; herds.push(h); return h; }
function makeAnimal(k, herd, r, baby, parent) {
  const a = {
    k, herd, baby, parent, name: (baby ? 'Baby ' : '') + k.name, seed: (r() * 4294967296) >>> 0, ph: r(),
    px: (r() - 0.5) * 3.2, pz: (r() - 0.5) * 3.2,
    x: NaN, z: NaN, y: 0, yaw: r() * TAU, offx: 0, offz: 0, cap: 14,
    stride: 0, mv: 0, sl: 0, hop: 0, acc: 0, alarmT: -1e9, callT: r() * 12, swim: false, sleep: false,
    fedAt: -1e9, dropAt: -1e9, friend: 0, quiet: 0,
    fleeT: -1e9, fl: 0, roll: 0, hx: 0, hz: 1, yaw0: 0, v0: 0, sway: 0, swayV: 0, nodd: 0, noddV: 0, blink: 1 + r() * 4,
    fig: null, root: null, body: null, held: false, wasHeld: false, want: false, dist: 1e9, lod: -1, made: false, posed: false,
  };
  animals.push(a);
  return a;
}

function build() {
  clear();
  for (const k of KINDS) {
    const anchors = (BIOMES[k.biome] && BIOMES[k.biome].anchors) || [];
    if (!anchors.length) continue;
    const tot = anchors.reduce((s, a) => s + a.r * a.r, 0);
    for (let h = 0; h < (k.herds || 3); h++) {
      const seed = hs(SEED + ':' + k.id + ':' + h), r = rng(seed);
      let cx = 0, cz = 0, ok = false;
      for (let t = 0; t < 80 && !ok; t++) {
        let pick = r() * tot, A = anchors[0];
        for (const an of anchors) { pick -= an.r * an.r; if (pick <= 0) { A = an; break; } }
        const ang = r() * TAU, rad = Math.sqrt(r()) * A.r * 0.85;
        cx = A.x + Math.sin(ang) * rad; cz = A.z + Math.cos(ang) * rad;
        ok = okSpot(k, cx, cz) && waterDepthAt(cx, cz) < 0.05;
      }
      if (!ok) continue;
      const spots = [];
      for (let t = 0; t < 90 && spots.length < 14; t++) {
        const ang = r() * TAU, rad = 3 + r() * 18, x = cx + Math.sin(ang) * rad, z = cz + Math.cos(ang) * rad;
        if (okSpot(k, x, z)) spots.push({ x, z });
      }
      if (spots.length < 3) continue;
      const herd = makeHerd(k, cx, cz, spots, seed);
      const n = k.herd[0] + Math.floor(r() * (k.herd[1] - k.herd[0] + 1)), adults = [];
      for (let i = 0; i < n; i++) adults.push(makeAnimal(k, herd, r, false, null));
      for (let i = 0; i < (k.babies || 0); i++) makeAnimal(k, herd, r, true, adults[i % adults.length]);
    }
  }
  built = true;
  pickT = 0;
  addPost();
}

function clear() {
  for (const a of animals) if (a.root) a.root.removeFromParent();
  while (drops.length) dropGone(drops[0]);
  herds.length = 0; animals.length = 0; posed = [];
  removePost();
  built = false;
}

// ------------------------------------------------------------------ where an animal should be at clock time t
const B = { x: 0, z: 0, walk: 0, rest: 0, i: 0, sleep: false };
function spotAt(herd, i) { const S = herd.spots; return S[hi(herd.seed, i) % S.length]; }
function base(a, t, out) {
  const k = a.k;
  if (a.baby && a.parent) { base(a.parent, t - 0.8 - a.ph * 0.6, out); out.x += a.px * 0.45; out.z += a.pz * 0.45; return out; }
  if (asleep(k)) { out.x = a.herd.cx + a.px * 0.7; out.z = a.herd.cz + a.pz * 0.7; out.walk = 0; out.rest = 99; out.i = -1; out.sleep = true; return out; }
  const seg = k.seg, u = t / seg + a.herd.ph + a.ph * 0.12, i = Math.floor(u), f = u - i;
  const P = spotAt(a.herd, i), Q = spotAt(a.herd, i + 1);
  const ax = P.x + a.px, az = P.z + a.pz, bx = Q.x + a.px, bz = Q.z + a.pz;
  const d = Math.hypot(bx - ax, bz - az), w = Math.max(0.05, Math.min(0.75, d / k.speed / seg));
  if (f < w) { const e = f / w, s = e * e * (3 - 2 * e); out.x = ax + (bx - ax) * s; out.z = az + (bz - az) * s; out.walk = 1; out.rest = 0; }
  else { out.x = bx; out.z = bz; out.walk = 0; out.rest = (f - w) * seg; }
  out.i = i; out.sleep = false;
  return out;
}

// ------------------------------------------------------------------ figures
function kitOf(k) { return kits[k.id] || (kits[k.id] = makeKit(k)); }
function showFig(a) {
  if (a.fig) { a.root.visible = true; return; }
  const k = a.k, f = assemble(k, kitOf(k), quality === 'low');
  f.root.scale.setScalar(k.size * (a.baby ? 0.55 : 1));
  f.headBase = f.head ? f.head.position.clone() : null;
  f.headS = a.baby ? 1.3 : 1;
  f.small = [];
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
  a.mv += ((moving ? 1 : 0) - a.mv) * Math.min(1, dt * 6);
  a.sl += ((b.sleep ? 1 : 0) - a.sl) * Math.min(1, dt * 1.5);
  const sc = k.size * (a.baby ? 0.55 : 1);
  a.stride += v * dt * 5.5 / sc;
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
    body.position.y = Math.abs(Math.sin(s)) * 0.025 * m;
  } else if (g === 'strut') {
    for (let i = 0; i < f.legs.length; i++) f.legs[i].rotation.x = Math.sin(s + i * Math.PI) * 0.6 * m;
    if (head) head.position.z += Math.sin(s * 2) * 0.07 * m;
    body.position.y = Math.abs(Math.sin(s)) * 0.05 * m;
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
  if (a.hop > 0) { body.position.y += Math.sin(clamp01((0.6 - a.hop) / 0.6) * Math.PI) * 0.3; a.hop -= dt; }
  if (swim) body.position.y -= 0.12;
  if (a.fl > 0.01) escape(a, f, dt, v, t);
  // weight: the head and tail arrive a little after the body turns, stops or starts
  const vy = dt > 0 ? turn(0, a.yaw - a.yaw0, 9) / dt : 0; a.yaw0 = a.yaw;
  a.swayV += (-a.sway * 70 - a.swayV * 9 - Math.max(-6, Math.min(6, vy)) * 5) * dt; a.sway += a.swayV * dt;
  a.noddV += (-a.nodd * 80 - a.noddV * 9 + Math.max(-30, Math.min(30, dt > 0 ? (v - a.v0) / dt : 0)) * 0.5) * dt; a.nodd += a.noddV * dt; a.v0 = v;
  const sw = Math.max(-0.5, Math.min(0.5, a.sway)), nd = Math.max(-0.3, Math.min(0.3, a.nodd));
  if (head) { head.rotation.y += sw * 0.8; head.rotation.x -= nd; }
  if (f.tail) { f.tail.rotation.y += sw * 1.4; f.tail.rotation.x += nd * 0.8; }
  body.rotation.z += sw * 0.12;
  if (f.lids) { a.blink -= dt; if (a.blink < 0) a.blink = Math.random() < 0.2 ? 0.28 : 2 + Math.random() * 4; f.lids.visible = sl > 0.5 || a.blink < 0.12; }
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
    for (const h of herds) h.near = h.made || Math.hypot(h.cx - p.x, h.cz - p.z) < far + 30;
    const c = pickList; c.length = 0;
    for (const a of animals) {
      a.want = false;
      if (a.held) { c.push(a); continue; }
      if (!a.herd.near) continue;
      if (a.x !== a.x) { base(a, t, B); a.x = B.x; a.z = B.z; a.y = heightAt(a.x, a.z); }
      a.dist = Math.hypot(a.x - p.x, a.z - p.z);
      if (a.dist < far || a.posed) c.push(a);
    }
    c.sort((u, w) => (u.posed || u.held ? -1 : u.dist) - (w.posed || w.held ? -1 : w.dist));
    for (let i = 0; i < c.length && (i < cap || c[i].posed || c[i].held); i++) c[i].want = true;
    c.length = 0;
  }
  gatherPeople();
  let best = null, bestD = POST_REACH;
  for (let n = 0; n < animals.length; n++) {
    const a = animals[n];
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
/** How each kind gets away. Returns the metres per second it moves while frightened. */
function scare(a, t, asleepNow) {
  const f = a.k.flee || FLEE;
  let near = null, nd = 1e9, fright = false;
  for (let i = 0; i < peopleN; i++) {
    const o = people[i], d = Math.hypot(a.x - o.x, a.z - o.z), mine = i === 0 && a.friend > t;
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
      if (friendly && dp > 2.2 && dp < 16) mode = 2;
      else if (k.temper === 'curious' && dp < 10 && dp > 2.6) mode = 2;
      else if (dp < 1.2) mode = 3;
    }
  }
  a.fl += ((mode === 1 ? 1 : 0) - a.fl) * Math.min(1, dt * (mode === 1 ? 9 : 3));
  if (mode === 1) {
    const w = fl.style === 'zigzag' ? Math.sin(t * 9 + a.ph * 6) * 0.9 : (a.ph - 0.5) * 0.5, cs = Math.cos(w), sn = Math.sin(w);
    a.offx += (a.hx * cs + a.hz * sn) * fl.speed * dt; a.offz += (a.hz * cs - a.hx * sn) * fl.speed * dt;
  } else if (mode === 2) { a.offx -= dxp / dp * mps * 1.1 * dt; a.offz -= dzp / dp * mps * 1.1 * dt; }
  else if (mode === 3) { a.offx += dxp / dp * 1.2 * dt; a.offz += dzp / dp * 1.2 * dt; }
  else {
    const L = Math.hypot(a.offx, a.offz);
    if (L > 0.001) { const s = Math.max(0, L - mps * 0.4 * dt) / L; a.offx *= s; a.offz *= s; }
    if (L < 14) a.cap = 14;
  }
  const L2 = Math.hypot(a.offx, a.offz);
  if (L2 > a.cap) { a.offx *= a.cap / L2; a.offz *= a.cap / L2; }
  let tx = b.x + a.offx, tz = b.z + a.offz;
  if (!inWorld(tx, tz, 4) || (!k.swims && waterDepthAt(tx, tz) > 0.1)) { tx = a.x; tz = a.z; a.offx *= 0.9; a.offz *= 0.9; }
  // move the figure toward its target at walking pace (faster when frightened), snap when hopelessly far
  let x = a.x, z = a.z;
  const gx = tx - x, gz = tz - z, gap = Math.hypot(gx, gz);
  if (!(x === x) || gap > 30 || a.posed) { x = tx; z = tz; }
  else if (gap > 0.01) { const mx = (mode === 1 ? fl.speed * 1.15 + 0.05 : mps * 1.8) * dt, s = Math.min(1, mx / gap); x += gx * s; z += gz * s; }
  a.swim = !!k.swims && waterDepthAt(x, z) > 0.25;
  if (!a.swim && d < NEAR && !a.posed) { const o = resolveCircle(x, z, 0.3 * k.size, RES); if (o) { x = o.x; z = o.z; } }
  const mvx = x - a.x, mvz = z - a.z, v = a.posed ? 0 : (dt > 0 ? Math.hypot(mvx, mvz) / dt : 0);
  a.x = x; a.z = z;
  a.y = a.swim ? C.SEA_LEVEL - 0.1 * k.size : heightAt(x, z);
  if (v > 0.08) a.yaw = turn(a.yaw, Math.atan2(mvx, mvz), dt * (mode === 1 ? 11 : 5));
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
  if (!b.sleep && !a.posed && d < 22 && t - a.dropAt > DROP_WAIT * 3 && Math.random() < dt / 300) { a.dropAt = t; dropAt(a); }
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
  const food = t - a.fedAt > HUNGRY ? foodFor(a) : null;
  post.prompt = food ? 'Feed' : 'Pet';
  post.label = a.name;
}
function usePost() {
  const a = post && post.ref; if (!a || !a.fig) return false;
  wake();
  const t = clock(), k = a.k;
  const food = t - a.fedAt > HUNGRY ? foodFor(a) : null;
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
    if (t - a.dropAt > DROP_WAIT && Math.random() < 0.25) { a.dropAt = t; dropAt(a); }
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

// ------------------------------------------------------------------ drops: feathers, shell and wool left on the grass to pick up
const DROP_SHAPES = {
  shell: s => s.dome('#d96f4a', { sx: 0.12, sy: 0.05, sz: 0.1 }).ring('#f0c24a', { rx: Math.PI / 2, sx: 0.12, sy: 0.1, sz: 0.08 }),
  wool: s => s.ball('#f6efe2', { y: 0.06, s: 0.08 }).ball('#f6efe2', { x: 0.06, y: 0.05, s: 0.06 }).ball('#efe2cc', { x: -0.05, y: 0.05, s: 0.06 }),
  feather: s => s.ball('#b8a2ff', { y: 0.03, sx: 0.04, sy: 0.015, sz: 0.15 }).cyl('#f3e6c4', { y: 0.03, z: -0.05, rx: Math.PI / 2, sx: 0.006, sy: 0.18, sz: 0.006 }),
  scale: s => s.ball('#9a7cff', { y: 0.02, sx: 0.08, sy: 0.015, sz: 0.1 }).ball('#ffd84a', { y: 0.03, sx: 0.03, sy: 0.01, sz: 0.03 }),
};
const dropGeo = {};
function dropMesh(D) {
  const key = DROP_SHAPES[D.icon] ? D.icon : 'scale';
  if (!dropGeo[key]) { const s = sketch(); DROP_SHAPES[key](s); dropGeo[key] = s.done(); }
  const m = new THREE.Mesh(dropGeo[key], paintMat());
  m.scale.setScalar(1.6);
  addOutline(m, 0.012);
  return m;
}
function dropAt(a) {
  const D = a.k.drop; if (!D || !scene) return;
  while (drops.length >= 4) dropGone(drops[0]);
  const ang = Math.random() * TAU, x = a.x + Math.sin(ang) * 0.8, z = a.z + Math.cos(ang) * 0.8;
  if (waterDepthAt(x, z) > 0.1) return;
  const y = heightAt(x, z), m = dropMesh(D);
  m.position.set(x, y + 0.05, z); scene.add(m);
  const d = { id: 'wildlife_drop_' + Math.floor(Math.random() * 1e9), kind: 'wildlifeDrop', x, y, z, radius: 0.5, prompt: 'Take', label: D.name, enabled: true, auto: false, obj: m, ref: D, life: 300, use: null };
  d.use = () => takeDrop(d);
  drops.push(d);
  if (G.interactables) G.interactables.push(d);
  sfx('pop', x, z);
}
function takeDrop(d) {
  grant('item:' + d.ref.id, 1, 'wildlife');
  sfx('pop', d.x, d.z, 0.8);
  dropGone(d);
  emit('wildlife:shed', { id: d.ref.id });
  return true;
}
function dropGone(d) {
  if (d.obj) d.obj.removeFromParent();
  d.enabled = false;
  if (G.interactables) { const i = G.interactables.indexOf(d); if (i >= 0) G.interactables.splice(i, 1); }
  if (G.focus === d) G.focus = null;
  const j = drops.indexOf(d); if (j >= 0) drops.splice(j, 1);
}
function tickDrops(dt) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.life -= dt;
    if (d.obj) { d.obj.rotation.y += dt * 0.8; d.obj.position.y = d.y + 0.06 + Math.sin(d.life * 2.5) * 0.03; }
    if (d.life <= 0) dropGone(d);
  }
}
/** Register each kind's shed material as an item at runtime (no edits to data.js). Agreed in GEAR.md. */
function registerItems() {
  for (const k of KINDS) {
    const D = k.drop; if (!D || ITEMS[D.id]) continue;
    ITEMS[D.id] = { id: D.id, name: D.name, type: 'material', rarity: 1, icon: D.icon, desc: D.desc, price: 12, wildlife: k.id };
  }
}

// ------------------------------------------------------------------ journal
function meet(k) { journal.meet(k); k.met = true; }

// ------------------------------------------------------------------ public
export function init(c) {
  scene = c.scene; ctx = c;
  quality = (G.settings && G.settings.quality) || 'high';
  registerItems();
  journal.init(c);
  const start = () => { for (const k of KINDS) k.met = journal.seen(k.id); build(); };
  on('game:start', start);
  on('mode:changed', e => { const m = e && typeof e === 'object' ? (e.mode || e.to) : e; if (m === 'title' || m === 'boot') clear(); });
  const w = () => wake();
  addEventListener('pointerdown', w, { passive: true });
  addEventListener('keydown', w, { passive: true });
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
  const h = makeHerd(k, x, z, spots, seed); h.made = true; h.near = true;
  const a = makeAnimal(k, h, r, !!o.baby, null);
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
      const g = i * 0.7, r = 9 + (i % 3) * 2, x = ax + Math.sin(g) * r, z = az + Math.cos(g) * r;
      if (!inWorld(x, z, 6) || waterDepthAt(x, z) > 0.05 || slopeAt(x, z) > 0.6 || resolveCircle(x, z, 0.8, RES).hit) continue;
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

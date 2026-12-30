// =============================================================================
// carry/living.js — makes a "thing" (carrier.js) of whatever is picked up: loose things, slimes, animals, pets, home things.
// Living ones get act(): how they sit in the arms, look about, mind the running and the rain. Works for any animal of wildlife/, by its parts
// (body, head, legs, tail, wings), never by its name.
// =============================================================================
import * as THREE from 'three';
import { shapeOf } from './ways.js';
import { measure, solids } from './grip.js';
import { DEFAULT_LOOK } from '../../pets/look.js';
import { LOOKS } from '../../worlds/dwamptopia/settlements/kevins/look.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
/** Yaw, in the thing's own space, towards the face of whoever carries it. */
function toHero(c) {
  const h = c.h; _v.copy(h.root.position); _v.y += c.body.H * 0.93; _v.sub(c.at).applyQuaternion(_q.copy(c.q).invert()); return Math.max(-1.2, Math.min(1.2, Math.atan2(_v.x, _v.z)));
}
function stood(obj, o) {                                                     // measured upright, at rest, whatever it was doing
  const p = obj.position.clone(), q = obj.quaternion.clone(); obj.quaternion.identity(); const box = measure(obj); obj.position.copy(p); obj.quaternion.copy(q); obj.updateMatrixWorld(true);
  return { obj, box, live: !!o.live, shape: shapeOf({ w: box.w, h: box.h, d: box.d, ...o }) };
}
/** Soft ones gather themselves up in the arms, to about a forearm's width, and spring back when let go. t.size(1) = as on the ground. */
const ARMFUL = 0.56;
/** A drop that floats beside the body swings about: no palm goes there, and it does not make the body wider. */
function dropFree(obj) {
  const all = solids(obj), R = all.map((m) => { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); return m.geometry.boundingSphere.radius * m.scale.x; }), most = Math.max(0, ...R);
  all.forEach((m, i) => { if (R[i] < most * 0.2) m.traverse((q) => { q.userData.noGrip = true; }); });
}
function soft(obj, o) {
  dropFree(obj);
  const s0 = obj.scale.x, full = stood(obj, o), gather = Math.max(0.45, Math.min(1, ARMFUL / Math.max(full.box.w, full.box.d))); obj.scale.setScalar(s0 * gather); const t = stood(obj, o); obj.scale.setScalar(s0); t.gather = gather; t.scaleNow = 1 / gather;
  t.size = (k) => { obj.scale.setScalar(s0 * k); }; return t;
}
export const ofProp = (obj, k) => stood(obj, { kg: k.kg, grip: k.grip, round: k.round });
/** Something another folder lets the hero carry (index.js addKind): { obj, r, h, heavy, kg?, grip?, live?, soft?, squash?(w, y) }.
 * Without a figure, a box of its size stands in. live + soft: held like a slime; squash is told how its body gives way. */
export function ofOther(o) {
  const r = +o.r || 0.3, h = +o.h || 0.5, kg = o.kg || (o.heavy ? 18 : 6); if (o.obj && o.live && o.soft) { const t = soft(o.obj, { kg: o.kg || 4, live: 1, soft: o.soft === true ? 1 : o.soft }); if (o.squash) jelly(t, o.squash); t.live = true; t.look = o.look || (o.name === 'Tong' ? LOOKS[1] : LOOKS[0]); t.toHero = toHero; t.free = () => { t.size(1); if (o.squash) o.squash(1, 1); }; return t; }
  if (o.obj) { const t = stood(o.obj, { kg, live: o.live, grip: o.grip }); if (o.live) t.toHero = toHero; if (Number.isFinite(t.box.w) && t.box.w > 0.02) return t; }
  const obj = o.obj || new THREE.Group(), box = { w: r * 2, h, d: r * 2, mid: new THREE.Vector3(0, h / 2, 0) }; return { obj, box, live: false, shape: shapeOf({ ...box, kg }) };
}
/** Something from the homestead or the Creator: weight from its size, most of them hollow. */
export const ofHome = (obj, light) => { const t = stood(obj, {}); t.shape = shapeOf({ w: t.box.w, h: t.box.h, d: t.box.d, kg: Math.min(30, Math.max(0.6, t.box.w * t.box.h * t.box.d * (light ? 60 : 90))), grip: light && t.box.h < 0.6 && t.box.w < 0.4 }); return t; };

/** A slime: gives way under the arms, wobbles, and droops a little over them when it falls asleep. sq(w, y): how its body is squashed. */
function jelly(t, sq) {
  t.calm = (on) => (on ? sq(1, 1) : sq(t.squash.x, t.squash.y));
  t.live = true; t.squash = new THREE.Vector3(1, 1, 1); let s = 0, v = 0, was = 0;
  t.act = (dt, m, c) => {
    const push = (Math.abs(m.dangle) - was) * 6; was = Math.abs(m.dangle); v += (-120 * s - 8 * v - push) * Math.min(dt, 0.034); s = Math.max(-0.16, Math.min(0.16, s + v * Math.min(dt, 0.034)));
    const tight = c.way === 'squash' || c.way === 'embrace' ? 0.13 : 0, y = (1 + tight + s - (m.sleepy ? 0.07 : 0)) * (1 + Math.sin(c.t * 2.6 + c.ph) * 0.018 + m.shiver * Math.sin(c.t * 38) * 0.012), w = 1 / Math.sqrt(y); sq(w, y); t.squash.set(w, y, w);
  };
  return t;
}
/** One of the wild pink ones (anime/slimes.js). */
export function ofWild(s) {
  if (s.body) { s.body.position.set(0, 0, 0); s.body.scale.set(1, 1, 1); } if (s.shadow) s.shadow.visible = false;
  const t = jelly(soft(s.root, { live: 1, soft: 1, kg: 4 }), (w, y) => s.body.scale.set(w, y, w)); t.toHero = toHero;
  t.look = { ...DEFAULT_LOOK, size: s.root.scale.x / 1.02 || 1 }; t.free = () => { t.size(1); if (s.shadow) s.shadow.visible = true; s.body.scale.set(1, 1, 1); }; return t;
}
/** The player's own slime (pet/follow.js makeCompanion) stays alive in the arms: its face, moods and drop keep going. */
export function ofPet(pet) {
  pet.fig.body.position.set(0, 0, 0); pet.fig.squash(1); const t = soft(pet.fig.root, { live: 1, soft: 1, kg: 4 }); jelly(t, (w, y) => pet.fig.squash(y)); t.toHero = toHero;
  t.look = pet.fig.look; t.free = () => { t.size(1); pet.fig.shadow.visible = true; };
  t.pre = (dt, c, st) => {
    const act = t.squash.y; pet.place(c.at.x, c.at.y - 0.3, c.at.z, 0); pet.update(dt, true); pet.fig.squash(act); pet.fig.shadow.visible = false; pet.fig.body.position.set(0, 0, 0); pet.fig.body.rotation.set(0, 0, 0);
    if (c.t > 9 && pet.s.mood !== 'sleep' && (st.speed || 0) < 0.3 && !st.rain) pet.mood('sleep', 30); else if (pet.s.mood === 'sleep' && (st.speed || 0) > 2.6) pet.mood('worry', 1.2);
    if (c.pat > 0.8 && pet.s.mood === 'calm') pet.mood('happy', 2);
  };
  return t;
}
/** A friend's slime: only a figure (pet/model.js). */
export function ofSlimeFigure(fig, scale) {
  fig.root.scale.setScalar(scale); fig.shadow.visible = false; const t = jelly(soft(fig.root, { live: 1, soft: 1, kg: 4 }), (w, y) => fig.squash(y)); t.toHero = toHero;
  t.pre = (dt, c) => fig.setMood(c.pat > 0.8 ? 'happy' : c.t > 9 && (c.v0 || 0) < 0.3 ? 'sleep' : c.t % 3.7 < 0.13 ? 'blink' : 'calm'); t.look = fig.look; t.free = () => { fig.root.removeFromParent(); fig.dispose(); }; return t;
}
/** Any animal of wildlife/: a.root, a.fig { body, head, legs, tail, wings, lids, headBase, headS }, a.k */
export function ofAnimal(a, kg) {
  const f = a.fig, legs0 = f.legs.map((l) => l.position.clone());
  f.body.position.set(0, 0, 0); f.body.rotation.set(0, 0, 0); f.body.scale.set(1, 1, 1); for (const l of f.legs) l.rotation.set(0, 0, 0); for (const w of f.wings) w.rotation.set(0, 0, 0); if (f.shadow) f.shadow.visible = false;
  // measured on the trunk: legs, tail and head hang free and must not hold it away from the hero
  const b = stood(a.root, { live: 1 }), trunk = trunkOf(a); if (trunk) { b.box = trunk.box; b.parts = trunk.parts; } const size = b.box.w * b.box.h * b.box.d;
  b.shape = shapeOf({ w: b.box.w, h: b.box.h, d: b.box.d, live: 1, kg: kg || Math.min(60, Math.max(0.6, size * 95)) }); b.live = true; b.toHero = toHero;
  let blink = 2; const L = { x: 0, w: 0.3, t: 0, h: 0 };
  b.act = (dt, m, c) => {
    const t = c.t, drape = c.way === 'drape', sit = c.way === 'perch' || c.way === 'hood', up = c.way === 'embrace';
    f.body.position.set(0, 0, 0); f.body.rotation.set(0, 0, m.shiver * Math.sin(t * 36) * 0.02); const br = 1 + Math.sin(t * (m.sleepy ? 1.5 : 2.6) + c.ph) * 0.018; f.body.scale.set(1, br, 1);
    if (f.head) {
      f.head.position.copy(f.headBase || f.head.position); L.h = damp(L.h, m.tuck, 5, dt);
      f.head.rotation.set(m.look[1] + L.h * 0.45 + (m.sleepy ? 0.45 : 0) + Math.sin(t * 1.3) * 0.03 - m.glad * 0.15, wrap(m.look[0]) * (1 - L.h * 0.7), m.glad * Math.sin(t * 2.2) * 0.16);
    }
    // legs: hang from the arms and swing with the steps, tucked under when it sits
    L.w = damp(L.w, sit ? 1.15 : drape ? 0.35 : up ? -0.75 : 0.55, 6, dt); L.x = damp(L.x, m.dangle, 9, dt);
    for (let i = 0; i < f.legs.length; i++) { const l = f.legs[i], hind = legs0[i].z < 0; l.rotation.set((hind ? 1 : -1) * L.w + L.x * 0.22 * (i % 2 ? 1 : 0.8), 0, drape ? (legs0[i].x > 0 ? -0.5 : 0.5) : 0); }
    for (let i = 0; i < f.wings.length; i++) f.wings[i].rotation.set(0, 0, (i ? -1 : 1) * (-0.35 + 0.5 * m.run * Math.abs(Math.sin(t * 9))));
    if (f.tail) f.tail.rotation.set(sit ? -0.3 : 0.35, Math.sin(t * (m.glad > 0.5 ? 6 : 2.1)) * (0.18 + 0.3 * m.glad) + L.x * 0.2, 0);
    if (f.lids) { blink -= dt; if (blink < 0) blink = 1.6 + Math.random() * 4; f.lids.visible = m.sleepy || blink < 0.12; }
  };
  b.free = () => { if (f.shadow) f.shadow.visible = true; for (const l of f.legs) l.rotation.set(0, 0, 0); };
  return b;
}
/** The trunk alone, in the root's space. */
function trunkOf(a) {
  const f = a.fig, off = [f.head, f.tail, ...f.legs, ...f.wings].filter((o) => o && o.parent), back = off.map((o) => [o, o.parent]);
  for (const o of off) o.removeFromParent(); const p = a.root.quaternion.clone(); a.root.quaternion.identity(); let box = null, parts = null; try { box = measure(a.root); parts = solids(a.root); } finally { for (const [o, par] of back) par.add(o); a.root.quaternion.copy(p); a.root.updateMatrixWorld(true); }
  return box && box.w > 0.03 ? { box, parts } : null;
}

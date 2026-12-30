// =============================================================================
// trapping/hush.js - what a tired and a hushed creature look like (TRAPPING.md): the sign over its head, the bun that flies to it, the bud of
// leaves that closes round it and drifts away, and the card that says who was hushed.
//   init(ctx)   sign(o, x, y, z, bun)  each frame for each o that needs one      toss(from, to)      bud(x, z, r, h, ms) -> { rest(x, y, z), open(), drop() }
//   card(name, line)   update(dt)
// =============================================================================
import * as THREE from 'three';
import { heightAt } from '../../../../core.js';
import { toonMat, addOutline, part, mergeGeometries } from '../../../../rendering/toon.js';
import { shapes } from '../monsters/camps.js';

const { ball, bead, pill, hoop, lock } = shapes, { sin, cos, PI, min, max } = Math, TAU = PI * 2;
const soft = (t) => t * t * (3 - 2 * t), back = (t) => { const u = t - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
let scene = null, camera = null, PAINT = null;
const made = Object.create(null), signs = new Map(), going = [];
export function init(ctx) { scene = ctx.scene; camera = ctx.camera; PAINT = toonMat('#ffffff', { vertexColors: true }); const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); }
function mesh(p, name, make, ink = 0.02) { const m = new THREE.Mesh(made[name] || (made[name] = make()), PAINT); if (ink) addOutline(m, ink); p.add(m); return m; }
const bunBody = () => { const L = [part(ball, '#e6a655', { y: 0.02, sx: 0.2, sy: 0.13, sz: 0.2 }), part(ball, '#f6cf86', { y: 0.075, sx: 0.165, sy: 0.09, sz: 0.165 })]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; L.push(part(bead, i % 2 ? '#e0526e' : '#ff7f92', { x: cos(a) * 0.075, y: 0.155, z: sin(a) * 0.075, s: 0.03 })); } L.push(part(lock, '#8fcf6a', { x: 0.03, y: 0.2, sx: 0.09, sy: 0.12, sz: 0.03, rz: -0.6 })); return mergeGeometries(L); };
const loopBody = () => { const L = [part(hoop, '#5f9d4c', { sx: 0.19, sy: 0.19, sz: 0.34 }), part(hoop, '#8fcf6a', { z: 0.02, sx: 0.165, sy: 0.165, sz: 0.24 }), part(ball, '#ffd66a', { y: -0.2, s: 0.06 })]; for (const s of [-1, 1]) L.push(part(lock, '#b7df7a', { x: s * 0.1, y: 0.21, sx: 0.1, sy: 0.17, sz: 0.035, rz: -s * 0.9 })); return mergeGeometries(L); };
const zedBody = () => mergeGeometries([part(pill, '#fff4d6', { y: 0.09, sx: 0.022, sy: 0.075, sz: 0.022, rz: PI / 2 }), part(pill, '#fff4d6', { sx: 0.022, sy: 0.095, sz: 0.022, rz: -0.85 }), part(pill, '#fff4d6', { y: -0.09, sx: 0.022, sy: 0.075, sz: 0.022, rz: PI / 2 })]);
/** One petal a metre tall, hinged at its foot, bellied outward (+z). */
const petalBody = (out, inn) => () => {
  const g = mergeGeometries([part(ball, out, { y: 0.5, sx: 0.36, sy: 0.53, sz: 0.045 }), part(ball, inn, { y: 0.46, z: -0.028, sx: 0.29, sy: 0.43, sz: 0.04 }), part(pill, '#f2ffd2', { y: 0.46, z: 0.045, sx: 0.016, sy: 0.33, sz: 0.012 })]), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, p.getZ(i) + 0.27 * sin(PI * min(1, max(0, y))) - x * x * 0.9); }
  g.computeVertexNormals(); return g;
};

// ---- the sign: a loop of vine for "worn down, lay a trap", a bun for "held, give it one" ---------------------------------------------------
export function sign(o, x, y, z, bun) {
  let s = signs.get(o);
  if (!s) { const g = new THREE.Group(); scene.add(g); signs.set(o, s = { g, loop: mesh(g, 'loop', loopBody), bun: mesh(g, 'bun', bunBody), t: 0, seen: 0 }); }
  s.x = x; s.y = y; s.z = z; s.want = bun; s.seen = 0.15;
}
function stepSigns(dt) {
  for (const [o, s] of signs) {
    s.seen -= dt; s.t += dt * (s.seen > 0 ? 1 : -3); if (s.seen <= 0 && s.t > 0.3) s.t = 0.3;
    if (s.t <= 0) { s.g.removeFromParent(); signs.delete(o); continue; }
    s.loop.visible = !s.want; s.bun.visible = !!s.want;
    s.g.position.set(s.x, s.y + sin(s.t * 3) * 0.06, s.z); if (camera) s.g.rotation.y = Math.atan2(camera.position.x - s.x, camera.position.z - s.z) + sin(s.t * 1.6) * 0.45;
    s.g.scale.setScalar(back(min(1, max(0.01, s.t / 0.3))) * (s.want ? 1.5 + sin(s.t * 7) * 0.12 : 1.25));
  }
}

// ---- the bun in the air --------------------------------------------------------------------------------------------------------------------
export function toss(a, b) {
  const g = new THREE.Group(); mesh(g, 'bun', bunBody); scene.add(g); let t = 0;
  going.push((dt) => { t += dt / 0.42; const k = min(1, t); g.position.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + sin(k * PI) * 1.3, a.z + (b.z - a.z) * k); g.rotation.set(k * 7, 0, k * 3); if (t >= 1) { g.removeFromParent(); return false; } return true; });
}

// ---- the bud -------------------------------------------------------------------------------------------------------------------------------
export function bud(x, z, r, h, ms) {
  const root = new THREE.Group(), petals = [], zeds = [], R = max(0.45, r * 0.95), T = max(1.15, h * 1.25), secs = ms / 1000; let t = 0, up = -1, y0 = max(heightAt(x, z), 0), over = false;
  for (let i = 0; i < 12; i++) {
    const inner = i < 6, a = (i % 6) / 6 * TAU + (inner ? 0 : PI / 6), o = new THREE.Group(), q = new THREE.Group(); o.rotation.y = a; o.add(q); root.add(o); q.position.z = R * (inner ? 0.8 : 0.95);
    mesh(q, inner ? 'petalA' : 'petalB', inner ? petalBody('#ffc0cc', '#ffe3dc') : petalBody('#7cc25a', '#b7df7a'), 0.014); const w = (R + T * 0.27) * 1.75; q.userData = { w, l: T * (inner ? 1.05 : 0.95), at: inner ? 0.12 : 0 }; petals.push(q);
  }
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); mesh(g, 'zed', zedBody, 0.016); scene.add(g); zeds.push(g); }
  root.position.set(x, y0, z); scene.add(root);
  const me = {
    /** The creature moved a little: stay round it. */
    rest(nx, ny, nz) { if (up < 0) { root.position.set(nx, ny, nz); y0 = ny; } },
    /** It is hushed: the bud lets go of the ground. */
    open() { if (up < 0) up = 0; },
    drop() { over = true; },
  };
  going.push((dt) => {
    t += dt; if (up >= 0) up += dt; if (t > secs + 3 && up < 0) over = true;      // nobody said that it worked
    if (over || up > 2.7) { root.removeFromParent(); for (const g of zeds) g.removeFromParent(); return false; }
    const grow = back(min(1, t / 0.4)), shut = soft(min(1, max(0, (t - 0.45) / max(0.3, secs - 0.6)))), burst = up > 1.75 ? (up - 1.75) / 0.95 : 0;
    for (const q of petals) {
      const u = q.userData, k = min(1, max(0, shut * 1.12 - u.at)), size = max(0.01, grow * (1 - burst * 0.9));
      q.rotation.x = 1.42 - 1.42 * k - 0.3 * k + burst * 1.7 + sin(t * 2.4 + q.id) * 0.02; q.scale.set(u.w * (0.55 + 0.45 * k) * size, u.l * size, T * size); q.position.y = burst * 0.5;
    }
    if (up >= 0) { const f = soft(min(1, up / 1.9)); root.position.y = y0 + f * 2.7; root.rotation.y = up * up * 0.9; root.rotation.z = sin(up * 3) * 0.09 * (1 - burst); const s = 1 - 0.32 * f; root.scale.setScalar(s); }
    zeds.forEach((g, i) => { const c = ((t * 0.55 + i / 3) % 1), on = t > 0.5 && up < 1.6; g.visible = on; if (!on) return; g.position.set(root.position.x + sin(c * 5 + i) * 0.22 + 0.25, root.position.y + h * 0.9 + c * 1.3, root.position.z); g.scale.setScalar(max(0.01, sin(c * PI)) * (0.8 + c * 0.9)); if (camera) g.rotation.set(0, Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z), sin(c * 6) * 0.25); });
    return true;
  });
  return me;
}

// ---- the card ------------------------------------------------------------------------------------------------------------------------------
const CSS = `
.hsh{position:absolute;left:50%;top:32%;transform:translateX(-50%);z-index:31;display:flex;align-items:center;gap:14px;padding:11px 26px 12px 16px;border-radius:26px 8px 26px 8px;background:linear-gradient(100deg,rgba(255,246,222,.97),rgba(228,246,205,.97));color:#33264d;box-shadow:0 0 0 3px #7cc25a,0 8px 22px rgba(24,18,44,.32);pointer-events:none;animation:hsh 3.4s both;max-width:88vw}
.hsh svg{width:52px;height:52px;flex:none}.hsh b{display:block;font:700 25px/1.05 var(--f-display)}.hsh span{display:block;margin-top:3px;font:600 16px/1.25 var(--f-body)}
@keyframes hsh{0%{opacity:0;transform:translateX(-50%) scale(.6) rotate(-3deg)}9%{opacity:1;transform:translateX(-50%) scale(1.06)}14%,88%{opacity:1;transform:translateX(-50%)}100%{opacity:0;transform:translate(-50%,-14px)}}
@media (max-width:560px){.hsh{top:19%;padding:9px 16px 10px 11px}.hsh svg{width:42px;height:42px}.hsh b{font-size:20px}}@media (prefers-reduced-motion:reduce){.hsh{animation:none}}`;
let shown = null, shownT = 0;
export function card(title, line) {
  const hud = document.querySelector('.L-hud'); if (!hud) return; if (shown) shown.remove();
  shown = document.createElement('div'); shown.className = 'hsh'; shown.setAttribute('role', 'status'); shownT = 3.4;
  shown.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 43C10 40 6 28 9 15c7 2 11 6 15 12 4-6 8-10 15-12 3 13-1 25-15 28z" fill="#7cc25a" stroke="#33264d" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 41c-8-6-10-17 0-33 10 16 8 27 0 33z" fill="#ffc0cc" stroke="#33264d" stroke-width="2.4" stroke-linejoin="round"/><path d="M19.500 24h7l-7 8h7" fill="none" stroke="#33264d" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b></b><span></span></div>';
  shown.querySelector('b').textContent = title; shown.querySelector('span').textContent = line; hud.append(shown);
}
export function update(dt) {
  stepSigns(dt); for (let i = going.length - 1; i >= 0; i--) if (!going[i](dt)) going.splice(i, 1);
  if (shown && (shownT -= dt) <= 0) { shown.remove(); shown = null; }
}
/** What you have hushed, for the wildlife journal (page 0): one card each, or null. names: id -> name. */
export function page(flags, names) {
  const L = Object.keys(flags).filter((k) => k.startsWith('hush.') && names(k.slice(5))).map((k) => [names(k.slice(5)), flags[k] | 0]).sort((a, b) => b[1] - a[1]); if (!L.length) return null;
  const box = document.createElement('section'), h = document.createElement('h3'); box.className = 'wl-mine'; h.textContent = 'Hushed'; box.append(h);
  for (const [name, n] of L) { const c = document.createElement('div'), b = document.createElement('b'), i = document.createElement('i'); c.className = 'wl-pet'; c.style.width = '150px'; b.textContent = name; i.textContent = n === 1 ? 'once' : n + ' times'; i.style.marginBottom = '0'; c.append(b, i); box.append(c); }
  return box;
}

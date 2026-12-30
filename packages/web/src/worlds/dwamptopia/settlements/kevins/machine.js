// =============================================================================
// kevins/machine.js: the slime factory. A round enamelled pot on four stubby feet that drinks from its pond with a bucket wheel, pumps itself
// up with a pair of bellows, wobbles, holds its breath and pushes a slime out of its mouth. Two gauges are its eyes.
//   makeMachine(scene, site?, ground?) -> { root, update(dt, work, past, hero), pull(), gulp(), puff(n), ripple(), spot(right, forward), reseat(), dispose() }
// Local space: front +z. Still parts are one mesh; each moving part is one more.
// =============================================================================
import * as THREE from 'three';
import { heightAt } from '../../../../core.js';
import { toonMat, part, mergeGeometries, addOutline, canvasTexture } from '../../../../rendering/toon.js';
import { SITE } from './rules.js';

const TEAL = '#38aaa6', DEEP = '#26807f', CREAM = '#fff0d2', BRASS = '#e9b04a', COPPER = '#d57b4e', WOOD = '#a86f43', DARK = '#6b4430', STONE = '#b9b3c4', INK = '#30283f', ROSE = '#ff8db8';
const box = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.SphereGeometry(1, 18, 12), bead = new THREE.SphereGeometry(1, 9, 6), tube = (a, b, h, n = 20, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open), ring = (r, t, n = 28) => new THREE.TorusGeometry(r, t, 6, n);
const lathe = (pts, n = 36) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
const ease = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function sign() {
  const map = canvasTexture(512, 128, (c, w, h) => {
    c.fillStyle = '#fff0d2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#38aaa6'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24);
    c.fillStyle = '#5a3a2c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 66px Philosopher, Georgia, serif'; c.fillText('Kevin Works', w / 2, h / 2 + 3);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(2.36, 0.56), toonMat('#ffffff', { map, rim: 0 }));
}

export function makeMachine(scene, site = SITE, ground = heightAt) {
  const root = new THREE.Group(), paint = toonMat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }); root.name = 'Slime factory';
  const mesh = (list, ink = 0.022, parent = root) => { const m = new THREE.Mesh(mergeGeometries(list), paint); if (ink) addOutline(m, ink); m.castShadow = true; parent.add(m); return m; };
  const at = (x, y, z, parent = root) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // ---- what stands still: a round of flat stones, the wheel's posts, the pond's edge, the lever's stand
  const still = [part(tube(2.35, 2.5, 0.16, 32), STONE, { y: 0.06 }), part(tube(1.8, 1.9, 0.12, 28), '#cbc5d4', { y: 0.17 })];
  for (let i = 0; i < 19; i++) { const a = i / 19 * 6.283, r = 1.86 + 0.07 * Math.sin(i * 5); still.push(part(bead, i % 3 ? STONE : '#a49db4', { x: -4.6 + Math.sin(a) * r, y: 0.05, z: 0.2 + Math.cos(a) * r, sx: 0.36, sy: 0.2, sz: 0.3, ry: a })); }
  for (const z of [-0.52, 0.52]) { still.push(part(box, WOOD, { x: -2.95, y: 0.62, z, sx: 0.15, sy: 1.3, sz: 0.13 })); still.push(part(box, DARK, { x: -2.95, y: 0.08, z, sx: 0.4, sy: 0.16, sz: 0.26 })); }
  still.push(part(tube(0.17, 0.24, 0.5, 16), DARK, { x: 2.0, y: 0.3, z: 1.35 }), part(ring(0.16, 0.05, 18), BRASS, { x: 2.0, y: 0.56, z: 1.35, rx: Math.PI / 2 }));
  mesh(still);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.72, 32), toonMat('#66cfe0', { emissive: '#3f9fc4', emissiveIntensity: 0.35 })); water.rotation.x = -Math.PI / 2; water.position.set(-4.6, 0.1, 0.2); root.add(water);
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 32), new THREE.MeshBasicMaterial({ color: '#e9fdff', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(-4.6, 0.125, 0.2); m.userData.noOutline = true; root.add(m); return { m, t: 9 }; });

  // ---- the pot, which wobbles as a whole: feet stay, so it stretches from the ground up
  const pot = at(0, 0.22, 0), body = [];
  for (const [x, z] of [[-0.72, 0.62], [0.72, 0.62], [-0.72, -0.62], [0.72, -0.62]]) body.push(part(ball, COPPER, { x, y: 0.14, z, sx: 0.27, sy: 0.2, sz: 0.3 }));
  body.push(part(lathe([[0.02, 0.16], [0.7, 0.2], [1.12, 0.48], [1.34, 0.95], [1.36, 1.35], [1.2, 1.8], [0.86, 2.14], [0.5, 2.3], [0.02, 2.34]]), TEAL));
  body.push(part(ring(1.375, 0.075, 44), BRASS, { y: 1.12, rx: Math.PI / 2 }), part(ring(0.88, 0.06, 36), BRASS, { y: 2.13, rx: Math.PI / 2 }));
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + 0.2; if (Math.cos(a) < 0.8) body.push(part(bead, CREAM, { x: Math.sin(a) * 1.33, y: 0.86, z: Math.cos(a) * 1.33, s: 0.06 })); }
  for (const s of [-1, 1]) { body.push(part(tube(0.3, 0.3, 0.12, 26), BRASS, { x: s * 0.42, y: 1.62, z: 1.17, rx: Math.PI / 2 - 0.3, ry: 0 }), part(tube(0.25, 0.25, 0.03, 26), '#fffaf0', { x: s * 0.42, y: 1.642, z: 1.236, rx: Math.PI / 2 - 0.3 }));
    body.push(part(ball, ROSE, { x: s * 0.84, y: 1.26, z: 1.04, sx: 0.15, sy: 0.09, sz: 0.05, ry: s * 0.65 })); }
  body.push(part(tube(0.44, 0.5, 0.75, 28, true), COPPER, { y: 0.8, z: 1.52, rx: Math.PI / 2 }), part(ring(0.46, 0.085, 30), BRASS, { y: 0.8, z: 1.9 }), part(tube(0.42, 0.42, 0.02, 24), '#4a2338', { y: 0.8, z: 1.5, rx: Math.PI / 2 }));       // the mouth
  body.push(part(tube(0.17, 0.2, 0.75, 16), COPPER, { x: 0.38, y: 2.5, z: -0.28 }), part(ball, COPPER, { x: 0.38, y: 2.88, z: -0.28, s: 0.18 }), part(tube(0.17, 0.17, 0.42, 16), COPPER, { x: 0.53, y: 3.04, z: -0.28, rz: -0.75 }), part(ball, COPPER, { x: 0.68, y: 3.2, z: -0.28, s: 0.18 }), part(tube(0.24, 0.17, 0.42, 18), BRASS, { x: 0.68, y: 3.42, z: -0.28 }));       // a bent stovepipe
  body.push(part(tube(0.62, 0.2, 0.62, 24, true), BRASS, { x: -1.32, y: 2.42, z: 0.34 }), part(ring(0.62, 0.05, 28), COPPER, { x: -1.32, y: 2.73, z: 0.34, rx: Math.PI / 2 }), part(tube(0.15, 0.15, 0.7, 14), COPPER, { x: -1.13, y: 1.95, z: 0.3, rz: 0.55 }));                         // the funnel
  mesh(body, 0.024, pot);
  // two dials for eyes; the needle's round end looks about like a pupil
  const eyes = [-1, 1].map((s) => { const g = at(s * 0.42, 1.65, 1.262, pot); g.rotation.x = -0.3; mesh([part(bead, INK, { x: 0, y: 0.075, sx: 0.085, sy: 0.1, sz: 0.022 }), part(bead, '#fffaf0', { x: -0.025, y: 0.115, z: 0.02, s: 0.024 }), part(bead, BRASS, { s: 0.028 })], 0, g); return g; });
  const hatch = at(0, 1.24, 1.97, pot); mesh([part(tube(0.46, 0.46, 0.06, 26), TEAL, { y: -0.44, rx: Math.PI / 2 }), part(bead, BRASS, { y: -0.72, z: 0.06, s: 0.07 }), part(box, BRASS, { sx: 0.34, sy: 0.08, sz: 0.09 })], 0.018, hatch);
  const lid = at(0.92, 3.64, -0.28, pot); mesh([part(lathe([[0.02, 0.13], [0.16, 0.1], [0.28, 0.02], [0.28, -0.02], [0.02, -0.02]], 20), TEAL, { x: -0.24 }), part(bead, BRASS, { x: -0.24, y: 0.16, s: 0.06 })], 0.016, lid);
  const goo = new THREE.Mesh(ball, toonMat(ROSE, { emissive: '#f0588f', emissiveIntensity: 0.34 })); goo.scale.set(0.55, 0.12, 0.55); goo.position.set(-1.32, 2.5, 0.34); pot.add(goo);
  const board = at(0, 2.86, 0.62, pot); mesh([part(box, WOOD, { sx: 2.54, sy: 0.72, sz: 0.09 }), ...[-1, 1].map((s) => part(box, DARK, { x: s * 0.72, y: -0.42, z: -0.1, sx: 0.09, sy: 0.72, sz: 0.09, rx: 0.2 }))], 0.02, board); const face = sign(); face.position.z = 0.05; board.add(face);

  // ---- the bucket wheel, the bellows, the lever
  const wheel = at(-2.95, 1.16, 0), W = []; for (const z of [-0.24, 0.24]) { W.push(part(ring(0.86, 0.055, 30), WOOD, { z })); for (let i = 0; i < 4; i++) W.push(part(box, DARK, { z, sx: 1.7, sy: 0.07, sz: 0.05, rz: i * Math.PI / 4 })); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; W.push(part(tube(0.17, 0.12, 0.26, 12), i % 2 ? COPPER : BRASS, { x: Math.cos(a) * 0.92, y: Math.sin(a) * 0.92, rz: a })); } W.push(part(tube(0.07, 0.07, 1.16, 12), BRASS, { rx: Math.PI / 2 })); mesh(W, 0.016, wheel);
  const pump = at(1.52, 0.42, -0.42), top = at(0, 0.1, 0, pump), bag = new THREE.Mesh(mergeGeometries([0, 1, 2].map((i) => part(tube(0.4 - (i % 2) * 0.0, 0.32, 0.2, 18), i % 2 ? '#c9566f' : '#e0708a', { y: 0.1 + i * 0.2 }))), paint); addOutline(bag, 0.018); pump.add(bag); mesh([part(tube(0.46, 0.46, 0.09, 20), WOOD, { y: -0.02 })], 0.018, pump); mesh([part(tube(0.46, 0.46, 0.09, 20), WOOD), part(ring(0.13, 0.04, 16), BRASS, { y: 0.14 })], 0.018, top);
  const lever = at(2.0, 0.52, 1.35); mesh([part(tube(0.045, 0.06, 0.95, 12), BRASS, { y: 0.47 }), part(ball, '#ff6f91', { y: 1.0, s: 0.15 })], 0.016, lever);

  // ---- soft round clouds from the pipe
  const cloud = toonMat('#fff6fb', { emissive: '#ffd9e8', emissiveIntensity: 0.35 }), fluff = new THREE.SphereGeometry(1, 12, 8), puffs = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(fluff, cloud); m.visible = false; root.add(m); return { m, t: 9, x: 0, z: 0, s: 1 }; }); let nextPuff = 0;
  // All coordinates are local to the supplied scene, including the ground sampler.
  const { x, z, yaw = 0 } = site, c = Math.cos(yaw), s = Math.sin(yaw);
  const spot = (right, forward) => ({ x: x + right*c + forward*s, z: z - right*s + forward*c });
  function reseat() {
    root.position.set(x, ground(x, z), z);
    if (site === SITE) { root.rotation.y = yaw; return; }
    // Fit the existing stone footing and pond rim to the slope along both axes.
    // Keep the water and its ripples horizontal even when the wheel is downhill.
    const sample = (u, v) => ground(x + u*c + v*s, z - u*s + v*c);
    const roll = Math.atan2(sample(2, 0) - sample(-6, 0), 8);
    const pitch = Math.atan2(sample(0, -2) - sample(0, 2), 4);
    root.rotation.set(pitch, yaw, roll, 'YXZ');
    water.rotation.set(-Math.PI / 2 - pitch, 0, -roll, 'ZXY');
    for (const r of rings) r.m.quaternion.copy(water.quaternion);
  }
  reseat();
  scene.add(root);

  const S = { t: 0, spin: 0, pump: 0, pull: 9, gulp: 9, open: 0, sq: 1, v: 0, puffT: 0, wasPump: 0, lookX: 0, lookY: 0, want: [0, 0], wantT: 0 };
  const me = {
    root, spot, reseat, onChug: null,
    dispose() {
      root.removeFromParent();
      // The goo sphere and cached toon/outline materials also serve Dream Land.
      const owned = new Set();
      root.traverse(o => { if (o.geometry && o.geometry !== ball) owned.add(o.geometry); });
      for (const geometry of owned) geometry.dispose();
      for (const r of rings) r.m.material.dispose();
      face.material.map.dispose();
      face.material.dispose();
    },
    pull() { S.pull = 0; }, gulp() { S.gulp = 0; },
    puff(n = 1) { for (let i = 0; i < n; i++) { const p = puffs[nextPuff = (nextPuff + 1) % puffs.length]; p.t = -i * 0.07; p.x = (Math.random() - 0.5) * 0.7; p.z = (Math.random() - 0.5) * 0.7; p.s = 0.2 + Math.random() * 0.16; } },
    ripple() { for (const [i, r] of rings.entries()) r.t = -i * 0.22; },
    /** work: 0..1 or -1. past: seconds since the pop. */
    update(dt, work, past, hero) {
      S.t += dt; const on = work >= 0, busy = on ? ease(work, 0.12, 0.3) * (1 - ease(work, 0.94, 1)) : 0, hold = on ? ease(work, 0.76, 0.9) : 0, drink = on ? 1 - ease(work, 0.22, 0.34) : 0;
      S.spin += dt * (0.35 + 3.4 * drink + 0.9 * busy); wheel.rotation.z = -S.spin; water.position.y = 0.1 + Math.sin(S.t * 1.7) * 0.006;
      S.pump += dt * (0.9 + busy * (5.5 + 5 * hold)); const b = 0.5 + 0.5 * Math.sin(S.pump * 1.6), h = 0.62 - 0.3 * b * (0.25 + 0.75 * busy); bag.scale.y = h / 0.6; top.position.y = h + 0.06; const beat = Math.floor(S.pump * 1.6 / 6.283); if (beat !== S.wasPump) { S.wasPump = beat; if (busy > 0.4 && me.onChug) me.onChug(); if (busy > 0.4) me.puff(1); }
      // the belly: breathes, wobbles harder and harder, swells, pushes, springs back
      const shake = busy * (0.35 + work * 0.9), push = on ? ease(work, 0.93, 0.985) : 0, want = 1 + Math.sin(S.t * 1.8) * 0.008 + Math.sin(S.pump * 1.6) * 0.05 * shake + hold * 0.1 - push * 0.34 + (past < 0.09 ? 0.32 : 0);
      S.v += ((want - S.sq) * 210 - S.v * 11) * Math.min(dt, 0.034); S.sq = Math.max(0.7, Math.min(1.3, S.sq + S.v * Math.min(dt, 0.034))); const w = 1 / Math.sqrt(S.sq); pot.scale.set(w, S.sq, w);
      pot.rotation.z = Math.sin(S.t * 9.5) * 0.028 * shake * (1 - hold * 0.4) + Math.sin(S.t * 41) * 0.012 * hold; pot.rotation.x = Math.sin(S.t * 7.3 + 1) * 0.018 * shake;
      // hatch, lid, sign, what is in the funnel
      const gap = Math.max(push, past < 0.7 ? 1 - ease(past, 0.35, 0.7) : 0); S.open += (gap - S.open) * (1 - Math.exp(-dt * 26)); hatch.rotation.x = -S.open * 1.9 + Math.sin(S.t * 38) * 0.05 * hold; lid.rotation.z = -Math.abs(Math.sin(S.pump * 1.6)) * 0.45 * busy - (past < 0.8 ? 1.5 * (1 - ease(past, 0.2, 0.8)) : 0); board.rotation.z = Math.sin(S.t * 8.1 + 0.6) * 0.03 * shake;
      S.gulp += dt; const full = S.gulp < 1.4 ? Math.sin(Math.min(1, S.gulp / 1.4) * Math.PI) : 0; goo.position.y = 2.42 + 0.22 * Math.max(drink * (0.6 + 0.4 * Math.sin(S.t * 9)), full) - 0.05 * busy; goo.scale.set(0.5, 0.1 + 0.12 * full, 0.5);
      // eyes: about, at somebody near, round and round while it works
      if ((S.wantT -= dt) <= 0) { S.wantT = 1.2 + Math.random() * 2.6; S.want = hero && Math.random() < 0.65 ? hero : [Math.random() * 1.6 - 0.8, Math.random() * 0.8 - 0.4]; } const k = 1 - Math.exp(-dt * 7); S.lookX += ((busy > 0.2 ? 0 : S.want[0]) - S.lookX) * k; S.lookY += ((busy > 0.2 ? 0 : S.want[1]) - S.lookY) * k;
      eyes.forEach((g, i) => { g.rotation.z = -S.lookX * 1.5 + (busy > 0.02 ? (i ? -1 : 1) * S.t * 6 * busy : 0); g.scale.setScalar(1 + hold * 0.3 + S.lookY * 0.08); });
      S.pull += dt; lever.rotation.x = S.pull < 0.18 ? S.pull / 0.18 * 1.15 : S.pull < 1.5 ? 1.15 * (1 - ease(S.pull, 0.3, 1.1)) : 0; lever.rotation.z = -0.22 + Math.sin(S.t * 30) * 0.02 * busy;
      if (!on && (S.puffT -= dt) <= 0) { S.puffT = 3 + Math.random() * 3; me.puff(1); }
      for (const p of puffs) { p.t += dt; const q = p.t / 2.1; p.m.visible = q > 0 && q < 1; if (p.m.visible) { const e = 1 - (1 - q) * (1 - q); p.m.position.set(0.68 + p.x * e + 0.5 * q, 3.9 + e * 1.9, -0.28 + p.z * e); p.m.scale.setScalar(p.s * (0.5 + 1.5 * e) * Math.min(1, (1 - q) * 2.4)); } }
      for (const r of rings) { r.t += dt; const q = r.t / 1.3; r.m.visible = q > 0 && q < 1; if (r.m.visible) { r.m.scale.setScalar(0.2 + q * 1.4); r.m.material.opacity = 0.7 * (1 - q); } }
    },
  };
  return me;
}

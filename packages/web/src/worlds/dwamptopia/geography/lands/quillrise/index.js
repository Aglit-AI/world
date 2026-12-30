import { HALL_BUILDERS } from './facades.js';
import { gateAt } from '../gates.js';
// =============================================================================
// World: earth/quillrise/index.js — Quillrise in the browser. Costs one distance a frame until somebody comes near; then the pieces of the
// land are made a few at a time, and given back when nobody has been near for a while. Where things stand: land.js and blocks.js.
//   init(ctx)   update(dt, p, night)   info()
// =============================================================================
import * as THREE from 'three';
import { pairMat, mergeStatic } from '../../../../../characters/look/cohesion.js';
import { addSource } from '../../../../../mechanics/climb/index.js';
import { createStore } from '../../../../../mechanics/climb/solids.js';
import { ORIGIN, SIZE, BROOK, SPOT, unbend } from './land.js';
import { ink, light, mats as stuff } from './parts.js';
import * as trees from './trees.js';
import * as bells from './bells.js';
import { HERDS } from './life.js';
import { G } from '../../../../../core.js';
import { AIR } from '../../../../../characters/look/palette.js';
import { tower } from './tower.js';
import { plaza } from './plaza.js';
import { library, theatre, stadium, lookout, landing } from './places.js';

/** Places that have their real look; the others still show their blocks. */
const BUILT = { ...HALL_BUILDERS, q_tower: tower, q_plaza: plaza, q_library: library, q_theatre: theatre, q_stadium: stadium, q_lookout: lookout, q_landing: landing };

const NEAR = 620, GONE = 760, KEEP_S = 40, root = new THREE.Group(); root.name = 'quillrise';
let scene = null, camera = null, grow = null, solids = null, store = null, todo = null, up = false, lostT = 0, mats = null; const groups = [];
/** Metres from the land's box, 0 over it. */
const off = (p) => { const u = p.x - ORIGIN.x, v = p.z - ORIGIN.z; return Math.hypot(Math.max(SIZE.u0 - u, 0, u - SIZE.u1), Math.max(SIZE.v0 - v, 0, v - SIZE.v1)); };

export function init(ctx) {
  scene = ctx.scene; camera = ctx.camera; scene.add(root);
  addSource({ near(x, z, r, visit) { if (store && off({ x, z }) <= r) store.near(x, z, r, visit); } });
}
const materials = () => mats || (mats = { block: pairMat('building', ['#cfc8d2', '#857c96']), wood: pairMat('prop', ['#b98d66', '#6d4c50']), water: pairMat('prop', ['#7fd4e6', '#4c93bd']) });

/** The solids of one place as one still picture. */
function draw(tag, list) {
  const M = materials(), g = new THREE.Group(), mat = tag === 'bridge' ? M.wood : M.block; let x = 0, z = 0; for (const q of list) { x += q.x / list.length; z += q.z / list.length; }
  g.position.set(x, 0, z); g.name = 'quillrise:' + tag;
  for (const q of list) {
    const h = q.top - q.base, geo = q.r !== undefined ? new THREE.CylinderGeometry(q.r, q.r, h, 14) : new THREE.BoxGeometry(q.hx * 2, h, q.hz * 2); geo.deleteAttribute('uv');
    const m = new THREE.Mesh(geo, mat); m.position.set(q.x - x, q.base + h / 2, q.z - z); if (q.r === undefined) m.rotation.y = Math.atan2(q.s, q.c); m.castShadow = m.receiveShadow = true; g.add(m);
  }
  mergeStatic(g, { ink: true }); return g;
}
/** A finished place: its own builder, and the steps of its stair as they stand in blocks.js. */
function build(tag, list) {
  const g = new THREE.Group(), s = SPOT[tag]; g.position.set(ORIGIN.x + s.u, s.h, ORIGIN.z + s.v); g.name = 'quillrise:' + tag; BUILT[tag](g, list);
  for (const q of list) if (q.tilt) flight(g, q, s); else if (q.part === 'step') { const h = q.top - q.base, geo = new THREE.BoxGeometry(q.hx * 2, h, q.hz * 2); geo.deleteAttribute('uv'); const m = new THREE.Mesh(geo, stuff()[q.hx > 1.5 ? 'pale' : 'wood']); m.position.set(q.x - g.position.x, q.base + h / 2 - s.h, q.z - g.position.z); m.rotation.y = Math.atan2(q.s, q.c); m.receiveShadow = m.castShadow = true; g.add(m); }
  ink(g); mergeStatic(g, { ink: true }); return g;
}
/** Wooden steps and two strings along a ramp. */
function flight(g, q, s) {
  const n = 14, up = q.tilt / n, run = q.hz * 2 / n, M = stuff(), one = (w, h, d, mat, x, y, z, rx = 0) => { const geo = new THREE.BoxGeometry(w, h, d); geo.deleteAttribute('uv'); const m = new THREE.Mesh(geo, mat); m.position.set(q.x - g.position.x + q.c * x + q.s * z, y, q.z - g.position.z - q.s * x + q.c * z); m.rotation.set(rx, Math.atan2(q.s, q.c), 0, 'YXZ'); m.castShadow = m.receiveShadow = true; g.add(m); };
  const y0 = q.top - s.h, a = Math.atan2(q.tilt, q.hz * 2), l = Math.hypot(q.tilt, q.hz * 2); for (let i = 0; i < n; i++) one(q.hx * 2 - 0.1, 0.1, run + 0.1, i % 5 === 2 ? M.wood : M.pale, 0, y0 + up * (i + 0.75) - 0.05, -q.hz + run * (i + 0.5));
  for (const e of [-1, 1]) { one(0.12, 0.34, l, M.wood, e * (q.hx - 0.06), y0 + q.tilt / 2 - 0.12, 0, -a); if (e * (q.c * (q.x - g.position.x) - q.s * (q.z - g.position.z)) < 0) { one(0.08, 0.1, l, M.brass, e * (q.hx - 0.06), y0 + q.tilt / 2 + 1.0, 0, -a); for (const i of [1, 5, 9, 13]) one(0.07, 1.05, 0.07, M.wood, e * (q.hx - 0.06), y0 + up * i + 0.5, -q.hz + run * i); } }
}
/** The brook: a flat ribbon along each arm, a little under the banks. */
function water() {
  const g = new THREE.Group(); g.name = 'quillrise:brook';
  for (const arm of BROOK) {
    const at = []; for (let k = 1; k < arm.length; k++) { const a = arm[k - 1], b = arm[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let i = k === 1 ? 0 : 1; i <= n; i++) { const t = i / n, p = unbend(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1); at.push([p[0], p[1], a[2] + (b[2] - a[2]) * t]); } }
    const pos = [], nor = [], idx = []; at.forEach((p, i) => { const a = at[Math.max(0, i - 1)], b = at[Math.min(at.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * 6.5, nz = (b[0] - a[0]) / l * 6.5; for (const s of [-1, 1]) { pos.push(ORIGIN.x + p[0] + nx * s, p[2], ORIGIN.z + p[1] + nz * s); nor.push(0, 1, 0); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx); const m = new THREE.Mesh(geo, materials().water); m.receiveShadow = true; m.userData.noOutline = m.userData.lkNoInk = true; g.add(m);
  }
  return g;
}
/** High places have clear air: from the Far Window and the bell floor one sees down to the water. Slowly on the way up, and back again. */
const HAZE = AIR.beta; let air = 1;
function clearAir(dt, p) {
  const near = (id, r, y) => p.y > y && Math.hypot(p.x - ORIGIN.x - SPOT[id].u, p.z - ORIGIN.z - SPOT[id].v) < r, to = near('q_lookout', 34, 146) ? 0.2 : near('q_tower', 9, SPOT.q_tower.h + 40) ? 0.4 : 1;
  if (Math.abs(air - to) < 0.004) { if (air !== to) { air = to; AIR.beta = HAZE * air; } return; } air += (to - air) * Math.min(1, dt * 0.9); AIR.beta = HAZE * air; trees.reach(1 + (1 - air) * 0.9);
}
/** Whoever steps out of the gate looks up the avenue. */
let wasX = 0, wasZ = 0;
function arrive(p) {
  const far = Math.abs(p.x - wasX) + Math.abs(p.z - wasZ) > 45;
  wasX = p.x; wasZ = p.z;
  if (!far) return;
  const gate = gateAt(p, 7);
  if (gate?.land === 'quillrise') {
    G.cam.yaw = G.player.yaw = gate.yaw;
    G.cam.pitch = gate.campus ? .18 : .1;
  }
}
/** Animals near p come, those far away leave. */
let herdT = 0;
function herds(dt, p) {
  if ((herdT -= dt) > 0) return; herdT = 1; const w = G.sys.wildlife; if (!w || !w.bring) return;
  for (const h of HERDS) { const d = Math.hypot(p.x - h.x, p.z - h.z); if (!h.here && d < 240) h.here = h.who.map((id, i) => { const a = i * 2.4, r = h.r * 0.3 * Math.sqrt(i + 0.5); return w.bring(id.replace('+', ''), h.x + Math.sin(a) * r, h.z + Math.cos(a) * r, { roam: h.r, baby: id.endsWith('+') }); }).filter(Boolean); else if (h.here && d > 360) { for (const a of h.here) w.dismiss(a); h.here = null; } }
}
function begin() {
  up = true; grow = trees.plant((q) => store && store.add(q)); lostT = 0; todo = [];
  import('./blocks.js').then((m) => {
    solids = m.solids(); store = createStore(); for (const q of solids) store.add(q);
    const by = new Map(); for (const q of solids) { const key = q.tag === 'bridge' ? 'bridge' + Math.round(q.bridge.u) : q.tag; if (!by.has(key)) by.set(key, []); by.get(key).push(q); }
    if (up) todo = [water, ...[...by].map(([, list]) => () => (BUILT[list[0].tag] ? build : draw)(list[0].tag, list))];
  }).catch((err) => { console.error('[quillrise] the buildings are not available:', err); });
}
function end() { up = false; for (const h of HERDS) if (h.here) { for (const a of h.here) G.sys.wildlife.dismiss(a); h.here = null; } grow = null; air = 1; AIR.beta = HAZE; trees.clear(); bells.leave(); todo = null; store = null; for (const g of groups) { g.removeFromParent(); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } groups.length = 0; }

export function update(dt, p, night = 0) {
  if (!scene) return; light(night); arrive(p); const d = off(p);
  if (!up) { if (d < NEAR) begin(); return; }
  if (d > GONE) { if ((lostT += dt) > KEEP_S) end(); return; } lostT = 0;
  if (!store) return; bells.update(p); clearAir(dt, p); trees.update(camera);
  if (grow) { if (grow.next().done) { grow = null; trees.begin(root); } return; }
  if (trees.more()) return;
  herds(dt, p);
  if (todo && todo.length) { const g = todo.shift()(); root.add(g); groups.push(g); g.updateMatrixWorld(true); }
}
export const info = () => ({ up, left: todo ? todo.length : 0, groups: groups.length, trees: trees.info(), solids: solids ? solids.length : 0 });

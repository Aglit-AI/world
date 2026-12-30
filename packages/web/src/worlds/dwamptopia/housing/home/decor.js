import { learned, craft, finder, matches } from '../../../../buildings/construction/recipes.js';
// =============================================================================
// World — home/decor.js
// Furnishings on Lamplea: draws what the plot records, blocks what is solid, lights lamps at dusk, lets the hero sit and lie down,
// and offers the Furnish tool. Designs of the player's own (numbers from OWN up) are drawn by src/creator/draw.js.
// =============================================================================
import * as THREE from 'three';
import { mergeStatic } from '../../../../characters/look/cohesion.js';
import { PACK, PACK_SIZE, writePack, timeAt, lin } from '../../../../characters/look/palette.js';
import { G, heightAt, itemCount, hasItems, checkCond, emit } from '../../../../core.js';
import { ITEMS } from '../../content/data.js';
import { ITEMS_HOME, GROUPS_HOME, GLOWS, itemByType } from './catalog.js';
import { WALL_IN, WALL_OUT, houseIn, houseOut, eachBay, bayAt, sideLen, isDoor, solidsOf, scaleOf, under, houseRule, topOf } from './rules.js';
import { OWN } from './plot.js';
import { KitSet, kitHas, lane, onLane } from './kitset.js';
import { build, figure, join, veil, shine, tintOf, GROWS, paintMat, paintIn } from './pieces.js';
import * as tend from './tend.js';
import { warmIn } from './warmth.js';
import { h as el, btn, row, side, padPanel, dropSide } from './panel.js';

const TURN = Math.PI / 8, HALF_PI = Math.PI / 2, UP = new THREE.Vector3(0, 1, 0);
let home = null, root = null, stage = null, halo = null, dirty = false, wild = new Map(), openI = 0, time = 0, houseLights = {}, seats = [], act = null, photo = null;
const chunks = new Map();                                     // 'h1' in house 1, 'w1.2' on its wall 2, 'g0'..'g3' quarters of the ground -> { key, group }
const entry = (q) => (q[0] < OWN ? itemByType(q[0]) : null), house = (i) => home.plot.houses.find((h) => h.i === i) || null;

// ---------- where a thing stands ----------
/** World height of the foot of a record: on the ground, the water, a table, the banks of a brook, or hanging on a wall. */
export function heightOf(q, n = -1) {
  const e = home.plot.itemOf(q[0]) || {}, x = home.X0 + q[1] / 4, z = home.Z0 + q[2] / 4, g = heightAt(x, z) + (home.plot.inHouse(q[1] / 4, q[2] / 4, 0) ? 0.045 : 0);      // floorboards lie a little above the ground
  if (e.wall) { const h = home.plot.inHouse(q[1] / 4, q[2] / 4, 0.7); return (h ? h.y : g) + e.wall; } if (e.onTop) { const k = under(home.plot.items, home.plot.itemOf, q[1] / 4, q[2] / 4, n); if (k >= 0) { const o = home.plot.items[k]; return heightOf(o, k) + home.plot.itemOf(o[0]).top * scaleOf(o); } }
  if (e.floats) return g + home.waterAt(x, z); if (e.bridge) { const a = q[3] * TURN, r = 1.8, s = Math.sin(a) * r, c = Math.cos(a) * r; return Math.max(heightAt(x + s, z + c), heightAt(x - s, z - c), g) - 0.02; } if (e.flat || e.wet || e.group === 'garden') return g - (e.flat ? 0 : 0.02); return g;
}
/** Which wall a hanging thing hangs on: { h, s, out } or null. */
function wallOf(q) { for (const h of home.plot.houses) { const [lx, lz] = houseIn(h, q[1] / 4, q[2] / 4); let best = null, bd = 0.7; eachBay(h, (b, c) => { const d = Math.abs((lx - b.x) * b.nx + (lz - b.z) * b.nz), a = Math.abs((lx - b.x) * b.nz - (lz - b.z) * b.nx); if (a <= 1.01 && d < bd && !isDoor(c)) { bd = d; best = b; } }); if (best) return { h, s: best.s, out: (lx - best.x) * best.nx + (lz - best.z) * best.nz > -0.1 }; } return null; }
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
/** Hanging things are pulled flat against their wall, whatever quarter metre they were put at. */
function spot(q, e, n) { let x = q[1] / 4, z = q[2] / 4; if (e.wall) { const w = wallOf(q); if (w) { const [lx, lz] = houseIn(w.h, x, z), b = bayAt(w.h, w.s, 0), at = w.out ? WALL_OUT : -WALL_IN - 0.03, d = (lx - b.x) * b.nx + (lz - b.z) * b.nz; [x, z] = houseOut(w.h, lx + b.nx * (at - d), lz + b.nz * (at - d)); } } return [home.X0 + x, heightOf(q, n), home.Z0 + z]; }

// ---------- drawing ----------
function chunkOf(q, e) { if (e.wall) { const w = wallOf(q); if (w) return 'w' + w.h.i + '.' + w.s; } const h = home.plot.inHouse(q[1] / 4, q[2] / 4); return h ? 'h' + h.i : 'g' + ((q[1] > 120 ? 1 : 0) + (q[2] > 144 ? 2 : 0)); }
function draw() {
  dirty = false; const lists = new Map(), grow = new Map(), lamps = []; seats = []; houseLights = {}; const cs = home.land.contacts; for (const a of [cs.things, cs.glows, cs.bare]) for (let k = a.length - 1; k >= 0; k--) if (a[k].by === 'decor') a.splice(k, 1);
  home.plot.items.forEach((q, n) => {
    const e = entry(q); if (!e) return; const [x, y, z] = spot(q, e, n), k = scaleOf(q), a = q[3] * TURN, inside = home.plot.inHouse(q[1] / 4, q[2] / 4), w = GROWS[e.id];
    if (w && kitHas(w[0])) { const acc = e.tints ? tintOf(e, q[4]) : 0, key = e.id + acc; if (!grow.has(key)) grow.set(key, { e, w, acc, l: [] }); for (const [dx, dz, s] of w[2].at || [[0, 0, 1]]) { const s2 = Math.sin(a), c2 = Math.cos(a); grow.get(key).l.push({ x: x + (dx * c2 + dz * s2) * k, y, z: z + (dz * c2 - dx * s2) * k, s: w[1] * s * k, rot: a }); } }
    else { const c = chunkOf(q, e); if (!lists.has(c)) lists.set(c, []); lists.get(c).push({ e, tint: q[4], x, y, z, a, k }); }
    if (!inside && !e.wall && !e.onTop && !e.flat) for (const p of solidsOf(e, q)) cs.things.push(p.r !== undefined ? { by: 'decor', x: home.X0 + p.x, z: home.Z0 + p.z, r: p.r + 0.35, s: 0.5 } : { by: 'decor', x: home.X0 + p.x, z: home.Z0 + p.z, hx: p.hx, hz: p.hz, ry: p.a, r: 0.5, s: 0.5 });
    if (!inside && !e.wall && !e.onTop && !e.bridge && !w && e.id !== 'stepping_stones') cs.bare.push({ by: 'decor', x, z, hx: e.size[0] * k * 0.96, hz: e.size[1] * k * 0.96, ry: a, r: 0.22, s: 1 });
    if (e.light) { const f = e.id === 'post_lamp' ? 0.5 : e.id === 'window_lamp' ? 0.24 : 0; lamps.push({ x: x + Math.sin(a) * f * k, y: y + e.light[0] * k, z: z + Math.cos(a) * f * k, glow: e.glow || tintOf(e, q[4]), s: 0.4 + e.light[1] * 0.28 * k }); if (inside) houseLights[inside.i] = (houseLights[inside.i] || 0) + 1; else cs.glows.push({ by: 'decor', x: x + Math.sin(a) * f, z: z + Math.cos(a) * f, r: e.light[1] * k, s: 0.7 }); }
    if (e.seat || e.bed) seats.push({ n, e, x, y, z, a, k, inside: !!inside });
  });
  for (const [id, l] of lists) { const key = l.map((q) => [q.e.type, q.tint, q.x, q.y, q.z, q.a, q.k].map((v) => Math.round(v * 100)).join()).join(';'); let c = chunks.get(id); if (c && c.key === key) continue; if (c) wipe(c); c = { key, group: new THREE.Group(), id }; c.group.name = 'things ' + id; for (const m of join(l.map((q) => ({ group: build(q.e, q.tint), m: new THREE.Matrix4().compose(_p.set(q.x, q.y, q.z), _q.setFromAxisAngle(UP, q.a), _s.setScalar(q.k)) })))) { if (id[0] !== 'g' && m.material === paintMat()) m.material = paintIn(Number(id[1])); else if (id[0] === 'h' && !m.userData.isOutline) m.material = warmIn(Number(id.slice(1)), m.material); c.group.add(m); } root.add(c.group); c.l = l; c.off = new Set(); chunks.set(id, c); }
  for (const [id, c] of chunks) if (!lists.has(id)) { wipe(c); chunks.delete(id); }
  for (const [key, g] of grow) { let s = wild.get(key); if (s && s.cap < g.l.length) { drop(s); s = null; } if (!s) { const cap = Math.max(16, g.l.length * 2); s = { cap, set: new KitSet(root, g.w[0], { ...g.w[2], cap, accent: g.acc, ground: home.land.ground, ink: false }) }; wild.set(key, s); } s.set.set(g.l); s.set.dirty = true; } for (const [key, s] of wild) if (!grow.has(key)) { drop(s); wild.delete(key); }
  halos(lamps); show(); home.land.repaint(); moved = 9;
}
const wipe = (c) => { for (const m of c.group.children) m.geometry.dispose(); c.group.removeFromParent(); }, drop = (s) => { s.set.set([]); s.set.sort(0, 0, 0); s.set.group.removeFromParent(); };
const H = () => home.part('house');
/** In a house: garden things between the camera and the house step aside, so the room can be seen. */
function clearView() {
  const hs = H(), p = G.player.pos, c = G.three.camera.position, was = lane.on; lane.on = false;
  if (hs && hs.active && !home.tending) { const n = Math.ceil(Math.hypot(p.x - c.x, p.z - c.z) / 0.25); let k = 0; while (k < n && !home.plot.inHouse(c.x + (p.x - c.x) * k / n - home.X0, c.z + (p.z - c.z) * k / n - home.Z0, 0)) k++; if (k > 0) { lane.on = true; lane.ax = c.x; lane.az = c.z; lane.bx = c.x + (p.x - c.x) * k / n; lane.bz = c.z + (p.z - c.z) * k / n; } }
  if (!lane.on && !was) return; for (const s of wild.values()) s.set.sort(c.x, c.y, c.z, home.tending ? 0 : 1.1);
  for (const [id, h] of chunks) if (id[0] === 'g') h.l.forEach((q, i) => { const off = lane.on && !q.e.flat && q.e.h * q.k > 0.7 && onLane(q.x, q.z, 0.7 + Math.max(...q.e.size) * q.k); if (off !== h.off.has(i)) { veil(h.group.children, i, off); if (off) h.off.add(i); else h.off.delete(i); } });
}
/** Rooms are drawn while someone could look in; hanging things go down with their wall. */
function show() {
  const p = G.player.pos, hs = H(), o = hs && hs.openNow ? hs.openNow() : 0; for (const [id, c] of chunks) { if (id[0] === 'g') { c.group.visible = true; continue; } const i = Number(id[1]), h = house(i); if (!h) { c.group.visible = true; continue; } if (id[0] === 'w') { c.group.visible = !(o === i && hs.lowered(Number(id[3]))); continue; } c.group.visible = o === i || Math.hypot(home.X0 + h.x - p.x, home.Z0 + h.z - p.z) < 16 || /[oa]/.test(h.bays); }
}
export const wallsMoved = () => show();
export function openHouse(i) { openI = i; show(); }
export const lampsIn = (i) => houseLights[i] || 0;

// ---------- soft halos: one draw for every lamp ----------
function makeHalos() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uPx: { value: 900 }, uT: { value: 0 } }, vertexShader: 'attribute vec4 aC; uniform float uPx, uK, uT; varying vec3 vC; void main(){ vec4 v = viewMatrix*vec4(position, 1.); v.xyz += normalize(v.xyz)*-.35; gl_Position = projectionMatrix*v; gl_PointSize = min(uPx*aC.w/max(-v.z, .5), 420.); float f = .94 + .06*sin(uT*2.3 + position.x*7. + position.z*5.); vC = aC.rgb*uK*f*(1. - smoothstep(60., 130., -v.z)); }', fragmentShader: 'varying vec3 vC; void main(){ vec2 q = gl_PointCoord*2. - 1.; float d = 1. - min(1., length(q)); gl_FragColor = vec4(vC*(d*d*.55 + pow(d, 6.)*.5), 1.); }' });
  halo = new THREE.Points(new THREE.BufferGeometry(), m); halo.frustumCulled = false; halo.renderOrder = 4; halo.raycast = () => {}; halo.userData.noOutline = true; halo.visible = false; root.add(halo);
}
let lampList = [];
function halos(l) { if (l) lampList = l; const hs = H(), all = lampList.concat(hs && hs.lampSpots ? hs.lampSpots() : []), P = [], C = []; for (const q of all) { P.push(q.x, q.y, q.z); C.push(...lin(GLOWS[q.glow] || GLOWS.gold), q.s); } halo.geometry.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4)); halo.geometry = g; halo.userData.n = all.length; }

// ---------- module calls ----------
export function init(api, ctx) { home = api; stage = ctx.stage; root = new THREE.Group(); root.name = 'homestead things'; api.land.group.add(root); makeHalos(); G.interactables && 0; tool(); import('../../../../buildings/creator/photo.js').then((m) => { photo = m; }).catch(() => { photo = null; }); }
export function rebuild(change) { if (change.all || change.items || change.land || (change.houses && change.houses.length)) { dirty = true; draw(); if (change.all) makeSeat(); } }
export function colliders(add) { home.plot.items.forEach((q, n) => { const e = entry(q); if (!e || e.onTop || e.wall || e.flat) return; const t = topOf(e, q, spot(q, e, n)[1]); for (const p of solidsOf(e, q)) if (p.r !== undefined) add.circle(home.X0 + p.x, home.Z0 + p.z, p.r, 'thing', t); else add.box(home.X0 + p.x, home.Z0 + p.z, p.hx, p.hz, p.a, 'thing', t); }); }
export function setLive(v) { if (!v) stand(false); }
let moved = 0, seatT = 0; const cam = { x: 1e9, y: 0, z: 0 };
export function update(dt) {
  if (!home.shown) return; time += dt; const look = stage.getLook(), w = look.time ? look.time.window : 0, c = G.three.camera.position; shine(w); moved += dt; if (Math.abs(c.x - cam.x) + Math.abs(c.z - cam.z) > 1.5 || moved > 0.5) { cam.x = c.x; cam.z = c.z; moved = 0; for (const s of wild.values()) s.set.sort(c.x, c.y, c.z, home.tending ? 0 : 1.1); show(); }
  const u = halo.material.uniforms; u.uK.value = 0.85 * w; u.uT.value = time; u.uPx.value = G.three.canvas ? G.three.canvas.height * 0.9 : 900; halo.visible = w > 0.03 && halo.userData.n > 0; seatT -= dt; if (seatT <= 0) { seatT = 0.15; offerSeat(); clearView(); }
}

// ---------- sitting and lying down ----------
function makeSeat() { act = { id: 'home_seat', kind: 'home', x: 0, y: -99, z: 0, radius: 1.5, prompt: 'Sit', label: '', enabled: false, auto: false, obj: null, ref: null, _m: null, use: () => sit() }; if (G.interactables) { const i = G.interactables.findIndex((q) => q.id === 'home_seat'); if (i >= 0) G.interactables.splice(i, 1); G.interactables.push(act); } }
let nearSeat = null;
function offerSeat() {
  if (!act) return; const p = G.player.pos; if (home.tending || G.player.seat) { act.enabled = false; nearSeat = null; return; } let best = null, bd = 1.7; for (const s of seats) { const d = Math.hypot(s.x - p.x, s.z - p.z) - (s.e.box ? 0.5 : 0); if (d < bd && Math.abs(s.y - p.y) < 1.2) { bd = d; best = s; } } nearSeat = best; act.enabled = !!best; if (best) { act.x = best.x; act.y = best.y; act.z = best.z; act.radius = 1.5 + (best.e.box ? 0.6 : 0); act.prompt = best.e.bed ? 'Lie down' : 'Sit'; act.label = best.e.name; }
}
function sit() {
  const s = nearSeat; if (!s || G.player.seat) return; const e = s.e, k = s.k, off = e.bed ? 0 : e.seat.z; let along = 0; if (e.id === 'long_bench') { const p = G.player.pos; along = Math.max(-0.7, Math.min(0.7, (p.x - s.x) * Math.cos(s.a) - (p.z - s.z) * Math.sin(s.a))); }
  G.player.seat = { x: s.x + (Math.sin(s.a) * off + Math.cos(s.a) * along) * k, z: s.z + (Math.cos(s.a) * off - Math.sin(s.a) * along) * k, y: s.y, h: (e.bed ? e.bed.h : e.seat.h) * k, yaw: s.a, bed: !!e.bed, t: 0, back: { x: G.player.pos.x, z: G.player.pos.z } }; const a = G.sys.audio; if (a && a.play) a.play('ui_click');
}
/** Get up again; player.js calls this when the hero wants to move. */
export function stand(free = true) { const s = G.player.seat; if (!s) return; G.player.seat = null; if (!free || !home || !home.shown) return; if (home.freeAt(s.back.x, s.back.z)) G.sys.player.teleport(s.back.x, s.back.z); else home.keepHeroFree(); }

// ---------- patterns ----------
export function knows(e) { return !!((e.cost && learned(e)) || home.plot.free || (!e.cost && !e.cond) || home.plot.known[e.id]); }
function meets(c) { const w = G.world || {}; if (c.shards) return (w.shardsTotal | 0) >= c.shards; if (c.chests) return Object.keys(w.chests || {}).length >= c.chests; if (c.lamps) return Object.keys(w.waypoints || {}).length >= c.lamps; const { text, ...rest } = c; return checkCond(rest); }
/** Learn a pattern with what is carried. { ok, reason } */
export function learnPattern(e) {
  if (knows(e)) return { ok: true };
  if (e.cost) {
    if (!craft(e)) return {ok:false,reason:'Gather the listed materials first.'};
    home.learn(e.id); snd('chest_open'); return {ok:true};
  }
  if (e.cond) { if (!meets(e.cond)) return { ok: false, reason: e.cond.text + ' to learn this.' }; }
  home.learn(e.id); snd('chest_open'); emit('home:learned', { id: e.id }); return { ok: true };
}
const snd = (n) => { const a = G.sys.audio; if (a && a.play) a.play(n); };

// =============================================================================
// THE FURNISH TOOL
// =============================================================================
const SIZES = [2, 3, 4, 5, 6, 8], GRID = [0.25, 0.5, 1], tints = {}; let cur = itemByType(1), group = 'rest', turn = 0, own = false, ghost = null, done = null, grid = 0, snap = true, run = null, placed = false, just = '', inRoom = 0;
/**
 * The record for a thing at lot x, z: on the grid, and against a wall when one is near. free: never touch the turn the player chose.
 * Hanging things look for the nearest plain stretch of wall, inside or outside.
 */
export function placeAt(e, x, z, rot, { tint = 0, size4 = 4, walls = true, keep = false, step = 0.25 } = {}) {
  const r4 = (v) => Math.round(v / step) * step * 4; let q = [e.type, Math.round(r4(x)), Math.round(r4(z)), rot, tint, 0]; if (size4 !== 4 && !e.fixed) q.push(size4);
  if (e.wall) { let best = null, bd = 2.2; for (const h of home.plot.houses) { const [lx, lz] = houseIn(h, x, z); eachBay(h, (b, c) => { if (isDoor(c) || c === 'a') return; const tx = b.nz, tz = -b.nx; let u = (lx - b.x) * tx + (lz - b.z) * tz; const half = c === 'w' ? 0.75 : c === 'W' ? 0.85 : 0.7; if (Math.abs(u) > 1.2) return; u = c === 'w' ? Math.max(-half, Math.min(half, u)) : u < 0 ? -half : half; const out = (lx - b.x) * b.nx + (lz - b.z) * b.nz > -0.12, d = Math.hypot((lx - b.x) - tx * u, (lz - b.z) - tz * u); if (d < bd) { bd = d; const o = out ? 0.1 : -0.35, p = houseOut(h, b.x + tx * u + b.nx * o, b.z + tz * u + b.nz * o); best = [p, (h.q + b.s + (out ? 0 : 2)) * 4 % 16]; } }); } if (best) { q[1] = Math.round(best[0][0] * 4); q[2] = Math.round(best[0][1] * 4); q[3] = best[1]; } return q; }
  if (walls && e.box && !e.run && !keep && (e.group === 'rest' || e.group === 'table' || e.group === 'store')) { const h = home.plot.inHouse(x, z); if (h) { const [lx, lz] = houseIn(h, x, z), k = (size4 || 4) / 4; let best = null, bd = e.box[1] * k + 0.75; for (let s = 0; s < 4; s++) { const b = bayAt(h, s, 0), d = -((lx - b.x) * b.nx + (lz - b.z) * b.nz) - WALL_IN; if (d < bd) { bd = d; best = b; } } if (best) { const back = WALL_IN + e.box[1] * k - 0.1, off = Math.ceil(back * 4) / 4, u = (lx - best.x) * best.nz - (lz - best.z) * best.nx, uu = Math.round(u / step) * step, p = houseOut(h, best.x + best.nz * uu - best.nx * off, best.z - best.nx * uu - best.nz * off), t = [Math.round(p[0] * 4), Math.round(p[1] * 4)], w = [e.type, ...t, (h.q + best.s + 2) * 4 % 16, tint, 0]; if (q[6]) w.push(q[6]); if (!houseRule([h], e, w)) q = w; } } } return q;
}
const tintNow = () => Math.min(tints[cur.type] || 0, cur.tints ? cur.tints.length - 1 : 0);
const recordFor = (e, x = e.x, z = e.z) => placeAt(cur, x, z, turn, { tint: tintNow(), size4: cur.fixed ? 4 : e.size || 4, walls: snap && !e.shift, keep: own, step: GRID[grid] });
function setGhost() { const k = cur.type + '|' + tintNow(); if (ghost && ghost.key === k) return; if (ghost) ghost.group.removeFromParent(); ghost = { key: k, group: figure(cur, tintNow()) }; ghost.group.traverse((m) => { m.castShadow = false; }); ghost.group.visible = false; root.add(ghost.group); }
/** Take a pattern in hand. o: { rot, size, tint, done: called after it was put down }. */
export function choose(type, o = {}) { const e = itemByType(type); if (!e) return false; cur = e; group = e.group; turn = o.rot ?? turn; own = o.rot !== undefined; if (o.tint !== undefined) tints[type] = o.tint; done = o.done || null; tend.use('furnish'); if (o.size) tend.setSize(Math.round(o.size * 4)); tend.refresh(); tend.say(hintFor(), false); return true; }
const hintFor = () => (!knows(cur) ? 'This pattern is not known yet.' : cur.wall ? 'Press a wall to hang it, inside or outside.' : cur.run ? 'Press for one piece, or drag to draw a line.' : cur.onTop ? 'Stands on the ground or on a table.' : cur.bridge ? 'Lay it across a brook.' : G.intent.device === 'gamepad' ? 'A puts it down, Y turns it, X opens the list.' : G.intent.device === 'touch' ? 'Tap where it should stand.' : 'Press to put it down. R turns it. Shift keeps it off the wall.');
function put(q) { const r = home.apply({ t: 'item', a: 'put', v: q }); if (!r.ok) { tend.say(r.reason, true); snd('ui_error'); } else { snd('ui_click'); just = q.slice(0, 3).join(); } return r.ok; }
function tool() {
  tend.registerTool({
    id: 'furnish', turns: true, asks: true, shut: '.lea-cards button:not(.locked)', choice: () => cur.name, group: 'things', key: 'Digit1', label: 'Furnish', icon: '<path d="M5 11V6c0-1.500 1-2 2-2h10c1 0 2 .5 2 2v5" fill="#e4766c"/><path d="M3 11h4v4h10v-4h4v8H3z" fill="#e6b95a"/><path d="M5 19v2M19 19v2"/>', hint: 'Choose a piece in the list, then press where it should stand.',
    get sizes() { return cur.fixed ? null : SIZES; }, size: 4, sizeLabel: (s) => (s === 4 ? 'Normal size' : s * 25 + ' %'), get options() { return cur.tints ? cur.tints.map(([label, v]) => ({ label, swatch: /^#/.test(v) ? v : GLOWS[v] || { cloth: '#e4766c', clothAlt: '#efdfc2', roof3: '#4f949c', roof: '#5b6ba8' }[v] || ['#e4766c', '#f598bb', '#efdfc2'][v] })) : null; }, ring: true,
    radius: (e) => Math.max(0.35, Math.hypot(...cur.size) * (cur.fixed ? 1 : e.size / 4) * 0.8), enter() { own = false; }, leave() { if (ghost) { ghost.group.removeFromParent(); ghost = null; } run = null; done = null; inRoom = 0; H()?.lookInside?.(0); dropSide(); },
    turn(d) { turn = (turn + d + 16) % 16; own = true; }, back() { if (!done) return false; const f = done; done = null; f(); return true; },
    bad(e) { if (tints[cur.type] !== e.opt && cur.tints) { tints[cur.type] = e.opt; setGhost(); } if (!e.hit) return null; if (!knows(cur)) return 'This pattern is not known yet. The list says how to learn it.'; const q = recordFor(e); if (q.slice(0, 3).join() === just) return null; just = ''; const v = home.plot.preview({ t: 'item', a: 'put', v: q }); return v.ok ? null : v.reason; },      // no refusal over the piece just set down
    down(e) { if (!knows(cur)) { tend.say('This pattern is not known yet.', true); snd('ui_error'); return; } run = cur.run ? { x: e.x, z: e.z, n: 0 } : null; if (!run) placed = put(recordFor(e)); },
    held(e) { if (!run || !knows(cur)) return; const L = cur.size[0] * 2; for (let g = 0; g < 4; g++) { const d = Math.hypot(e.x - run.x, e.z - run.z); if (d < L * 0.85) return; const a = Math.round(Math.atan2(-(e.z - run.z), e.x - run.x) / TURN), t = a * TURN, dx = Math.cos(t), dz = -Math.sin(t), q = [cur.type, Math.round((run.x + dx * L / 2) * 4), Math.round((run.z + dz * L / 2) * 4), (a + 16) % 16, tintNow(), 0]; if (run.n === 0) { q[1] = Math.round(q[1]); } if (!put(q)) { run.x = e.x; run.z = e.z; return; } turn = q[3]; run.n++; run.x = q[1] / 4 + dx * L / 2; run.z = q[2] / 4 + dz * L / 2; } },
    up(e) { if (run && knows(cur)) placed = run.n > 0 || put(recordFor(e, run.x, run.z)); run = null; if (placed && done) { const f = done; done = null; setTimeout(f, 0); } placed = false; }, cancel() { run = null; placed = false; }, pad: padPanel, panel: list,
    update(e, dt) {
      if (photo) { try { photo.work(); } catch (err) { photo = null; } } const f = e.hit ? home.plot.inHouse(e.x, e.z, inRoom ? 1.2 : -0.1) : null, near = home.plot.inHouse(home.focus.x - home.X0, home.focus.z - home.Z0, 0); inRoom = f ? f.i : near && !e.hit ? near.i : 0; H()?.lookInside?.(inRoom);
      setGhost(); const g = ghost.group; g.visible = e.hit && !run; if (!g.visible) return; const q = recordFor(e); if (q.slice(0, 3).join() === just) { g.visible = false; return; } const [x, y, z] = spot(q, cur, -1); g.position.set(x, y + 0.03 + (cur.wall || cur.flat ? 0 : 0.05 + Math.sin(time * 4) * 0.02), z); g.rotation.y = q[3] * TURN; g.scale.setScalar(scaleOf(q)); g.updateMatrixWorld(true);
    },
  });
}
const face = (e, img) => { if (!photo || !photo.face) return null; return photo.face({ id: 'item:' + e.id, kind: 'item', type: e.type }, (u) => { img.src = u; img.hidden = false; }); };
let filterText = '';
function list(host) {
  const box = side(host, 'Furnish'), tabs = el('div', 'tabs'); for (const [id, name] of GROUPS_HOME) tabs.append(btn(name, () => { filterText = ''; group = id; const f = ITEMS_HOME.find((e) => e.group === id); if (cur.group !== id) cur = f; own = false; tend.refresh(); tend.say(hintFor(), false); }, { on: id === group })); box.append(tabs);
  if (!knows(cur)) { const c = el('div', 'lea-learn', el('b', '', cur.name)); if (cur.cond) c.append(el('p', '', cur.cond.text + '.')); else { const p = el('p', ''), bit = (t, ok) => el('span', ok ? '' : 'short', t); p.append(bit(cur.cost.glint + ' Glint', G.inv.glint >= cur.cost.glint)); for (const [id, n] of cur.cost.items) p.append(', ', bit(n + ' ' + ITEMS[id].name + ' (you have ' + itemCount(id) + ')', itemCount(id) >= n)); c.append(p); } c.append(btn(cur.cost ? 'Craft pattern' : 'Learn the pattern', () => { const r = learnPattern(cur); tend.say(r.ok ? cur.name + ': yours to make as often as you like.' : r.reason, !r.ok); tend.refresh(); }, { off: cur.cond ? !meets(cur.cond) : G.inv.glint < cur.cost.glint || !hasItems(cur.cost.items) })); box.append(c); }
  const cards = el('div', 'lea-cards');
  box.append(finder(filterText, text => { filterText = text; drawCards(); }));
  function drawCards() {
    cards.replaceChildren();
    for (const e of ITEMS_HOME) { if (filterText.trim() ? !matches(e,filterText) : e.group !== group) continue; const img = el('img'); img.alt = ''; img.draggable = false; img.width = img.height = 72; const u = face(e, img); if (u) img.src = u; else img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E'; const known = knows(e), b = btn([img, el('span', '', e.name)], () => { cur = e; own = false; done = null; tend.refresh(); tend.say(hintFor(), false); }, { on: e === cur, title: e.name + (known ? '' : ' (not known yet)'), cls: known ? '' : 'locked' }); if (!known) b.insertAdjacentHTML('beforeend', '<svg class="lk" viewBox="0 0 24 24"><path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>'); cards.append(b); }
    if (!cards.childElementCount) cards.textContent = 'No matches';
  }
  drawCards(); box.append(cards);
  box.append(row('Placing', [btn('Turn', () => { turn = (turn + 1) % 16; own = true; }), btn('Step ' + GRID[grid] + ' m', () => { grid = (grid + 1) % GRID.length; tend.refresh(); }), btn('Against walls', () => { snap = !snap; tend.refresh(); }, { on: snap })]), el('p', 'dim', home.plot.items.length + ' of 400 things stand here. The Hand moves, recolours and puts away.'));
}
let kept = null;
/** For creator/photo.js: a figure in clear morning light, whatever the hour. */
export function photoFigure(type) { const e = itemByType(type); if (!e) return null; kept = PACK.slice(); writePack(timeAt(10.5)); return { obj: figure(e, 0), free() { if (kept) { PACK.set(kept); kept = null; } } }; }
export const debug = () => ({ cur: cur.id, turn, chunks: [...chunks.values()].map((c) => [c.id, c.group.visible, c.group.children.length, tris(c.group)]), wild: [...wild].map(([k, s]) => [k, s.set.n]), seats: seats.length, lamps: lampList.length, near: nearSeat && nearSeat.e.id });
const tris = (g) => { let n = 0; g.traverse((m) => { if (m.isMesh && m.geometry.index) n += m.geometry.index.count / 3; }); return Math.round(n); };

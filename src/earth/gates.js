// =============================================================================
// Aglitica: earth/gates.js — the Threadgates: a bent wooden needle's eye with coloured thread strung across it, one on the square in
// Dwampville and one in every open town over the sea. The menders who stitched the Mend walked to work through them. Using one opens
// the map of the whole world with its Travel buttons; the journey itself is move/teleport.js, and the server checks it like any other.
//   GATES  where they stand (also for map.js)     init(ctx, openWorld)     update(dt, p, night)
// =============================================================================
import * as THREE from 'three';
import { pairMat, mergeStatic } from '../anime/look/cohesion.js';
import { lin } from '../anime/look/palette.js';
import { G, emit, heightAt } from '../core.js';
import { VILLAGE } from '../data.js';
import { PLACE, SHORES, LANDS } from './lands.js';
import { PLOTS } from './plots.js';
import { limb } from './plants.js';

const town = (id, x, z, yaw) => ({ id, name: PLACE[id].name, land: PLACE[id].land, x: PLACE[id].x + x, z: PLACE[id].z + z, yaw });
export const GATES = [
  { id: 'lanternrest', name: VILLAGE.name, land: 'lumenreach', x: -14.6, z: 301.2, yaw: -0.9 },
  town('e_waxwick', 12.5, 6, -1.9), town('e_drumleaf', 13, 3, -1.75),
  ...SHORES.map(({ land, x, z }) => ({ id: land, name: LANDS[land].name, land, x, z, yaw: 0 })),
  ...PLOTS.map((p) => ({ id: p.id, name: p.gate.name || p.name, land: p.id, x: p.x + p.gate.u, z: p.z + p.gate.v, yaw: p.gate.yaw })),
];
/** Where one steps out: in front of the thread. */
export const front = (g, d = 2.6) => [g.x + Math.sin(g.yaw) * d, g.z + Math.cos(g.yaw) * d];
/** Travel to a gate from anywhere. 'go' when the journey has begun. */
export function travel(g) { const [x, z] = front(g); return G.sys.travel ? G.sys.travel.pick('at:' + x.toFixed(1) + ',' + z.toFixed(1)) : 'no'; }
/** The gate somebody is standing at, or null. */
export const gateAt = (p, r = 40) => GATES.find((g) => Math.hypot(p.x - g.x, p.z - g.z) < r) || null;

const H = 4.3, W = 1.5, N = 26, SEE = 240;
/** The eye: a point on its rim, t from 0 (foot, left) over the top to 1 (foot, right). */
const rim = (t) => { const a = t * Math.PI; return [-Math.cos(a) * W * (1 - 0.30 * Math.sin(a) ** 3) * (1 + 0.12 * Math.sin(2 * a) ** 2), Math.sin(a) ** 0.8 * H]; };
let mats = null, threads = [], told = false, open = () => {};
function materials() {
  if (mats) return mats;
  const glow = (pair, c, e) => { const m = pairMat('prop', pair, { emissive: [e, e, e] }); threads.push([m.userData.look.u.uEmis.value, lin(c)]); return m; };
  return mats = { wood: pairMat('prop', ['#b07a56', '#6a4456']), stone: pairMat('building', ['#d6cbd6', '#8d8099']), band: pairMat('prop', ['#4fa9a6', '#2b6075']), gold: glow(['#ffd98a', '#d8955a'], '#ffb347', 0.0021), rose: glow(['#ff9fb8', '#c0607f'], '#ff6f95', 0.0024) };
}
function model() {
  const M = materials(), g = new THREE.Group(), bare = (q) => { q.deleteAttribute('uv'); return q; };
  const put = (m, q, x = 0, y = 0, z = 0, thread = false) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !thread; if (thread) o.userData.lkNoInk = true; g.add(o); return o; };
  // the eye itself, thick at the feet and thin at the crown, with the needle's tip above it
  const pts = []; for (let i = 0; i <= 22; i++) { const t = i / 22, [x, y] = rim(t); pts.push([x, y - 0.15, 0, 0.13 + 0.12 * Math.abs(t * 2 - 1) ** 2]); } put(M.wood, limb(pts, 9));
  put(M.wood, limb([[0, H - 0.25, 0, 0.17], [0.05, H + 0.35, 0, 0.10], [0.16, H + 0.95, 0, 0.03]], 8));
  for (const s of [-1, 1]) { const f = bare(new THREE.CylinderGeometry(0.42, 0.56, 0.5, 9)); put(M.stone, f, s * W, 0.05, 0); }
  put(M.stone, bare(new THREE.CylinderGeometry(1.95, 2.15, 0.16, 20)), 0, 0.02, 0);
  // bands of cloth wound round the wood
  for (const t of [0.16, 0.3, 0.7, 0.84]) { const [x, y] = rim(t), [u, v] = rim(t + 0.01), b = put(M.band, bare(new THREE.CylinderGeometry(0.24, 0.24, 0.26, 10)), x, y - 0.15, 0); b.rotation.z = -Math.atan2(u - x, v - y); }
  // the thread: straight strands from rim to rim, whose crossings draw a second, smaller eye
  const strand = (m, a, b, z) => { const [x0, y0] = rim(a), [x1, y1] = rim(b), d = Math.hypot(x1 - x0, y1 - y0), o = put(m, bare(new THREE.CylinderGeometry(0.016, 0.016, d, 5)), (x0 + x1) / 2, (y0 + y1) / 2 - 0.1, z, true); o.rotation.z = -Math.atan2(x1 - x0, y1 - y0); };
  for (let i = 0; i < N; i++) { const a = 0.05 + 0.9 * i / (N - 1); if (a < 0.55) strand(M.gold, a, Math.min(0.97, a + 0.42), 0.03); if (a < 0.72) strand(M.rose, a, Math.min(0.97, a + 0.25), -0.03); }
  // loose ends that hang from the crown, each with a bead
  for (const [x, l] of [[-0.35, 0.8], [0.02, 1.15], [0.4, 0.7]]) { put(M.rose, bare(new THREE.CylinderGeometry(0.014, 0.014, l, 5)), x, H - 0.25 - l / 2, 0.16, true); put(M.gold, bare(new THREE.SphereGeometry(0.075, 9, 7)), x, H - 0.25 - l, 0.16, true); }
  mergeStatic(g, { ink: true }); g.traverse((m) => { m.matrixAutoUpdate = false; if (m.isMesh) m.userData.noOutline = true; }); return g;
}

export function init(ctx, openWorld) {
  open = openWorld;
  for (const g of GATES) {
    const y = heightAt(g.x, g.z), m = model(); m.position.set(g.x, y, g.z); m.rotation.y = g.yaw; m.updateMatrix(); m.updateMatrixWorld(true); m.visible = false; ctx.scene.add(m); g.group = m;
    const s = Math.sin(g.yaw), c = Math.cos(g.yaw); if (G.sys.world) for (const k of [-W, W]) G.sys.world.addObstacle({ x: g.x + c * k, z: g.z - s * k, r: 0.45 });
    g.post = { id: 'gate:' + g.id, kind: 'gate', x: g.x, y, z: g.z, radius: 1.6, prompt: 'Travel', label: 'Threadgate', enabled: true, auto: false, obj: null, ref: null, _m: null, use: () => { open(); return true; } };
  }
}
let slow = 0, restingAt = null;
export function update(dt, p, night) {
  if (G.mode === 'play') {
    const here = gateAt(p, restingAt ? 5 : 3.4);
    if (here && here !== restingAt) G.sys.combat?.reviveAll?.(1);
    restingAt = here;
  } else if (G.mode === 'title') restingAt = null;
  const now = G.time.now; threads.forEach(([v, c], i) => { const k = (0.22 + 1.1 * night) * (0.8 + 0.2 * Math.sin(now * 1.7 + i * 2)); v.set(c[0] * k, c[1] * k, c[2] * k); });
  slow -= dt; if (slow > 0) return; slow = 0.5;
  for (const g of GATES) if (g.group) { g.group.visible = Math.hypot(p.x - g.x, p.z - g.z) < SEE; if (!G.interactables.includes(g.post)) G.interactables.push(g.post); }   // the list is emptied when a journey starts
  if (!told && G.mode === 'play' && gateAt(p, 26)) { told = true; if (!GATES.some((g) => G.world.areas['land_' + g.land])) emit('toast', { text: 'The Threadgate on the square leads to lands across the sea.', kind: 'info' }); }
}

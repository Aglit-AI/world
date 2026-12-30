// World: wildlife/together.js
// Frightened, friendly and fighting animals stand in the same place for everybody. Their way comes from the clock (herds.js); how far
// one has left it is worked out in one player's game, the nearest one's, and told to the others through the server (server/wilds.mjs).
//   up and down  wmove { l: [[animal, x, z]] }   how far it is from its place, in tenths of a metre
import { G } from '../../../../core.js';
import { STRAY } from './herds.js';

const EVERY = 0.2, KEEP = 900, NEAR = 45, MOST = 12, OFF = 0.3, WAIT = 0.6;    // KEEP: ms; the same as LEAD in server/wilds.mjs
let wait = 0;
const net = () => { const n = G.sys.net; return n && n.live && n.wild ? n : null; };
const list = [];

/** Where another player's game says animal `a` is, from its place: { x, z }, or null when this game decides. */
export function led(a) { const l = a.led; if (!l) return null; if (net() && performance.now() - l.at < KEEP) return l; a.led = null; return null; }
export function hear(byId, m) {
  const at = performance.now();
  for (const [i, x, z] of m.l) { const a = byId.get(i); if (a) { a.led = { x: x / 10, z: z / 10, at }; a.leads = false; a.alone = 0; } }
}
function nearest(a, n) {
  for (const f of n.heroes.all()) { if (f.dead || !f.visible) continue; const d = Math.hypot(f.pos.x - a.x, f.pos.z - a.z); if (d < a.dist || (d === a.dist && f.slot < n.you)) return false; }
  return true;
}
const tenths = (v) => Math.round(v * 10);
/** After the animals moved: tell the others about those this game decides for. */
export function share(dt, animals) {
  const n = net(); if (!n || (wait -= dt) > 0) return;
  wait = EVERY; list.length = 0;
  for (const a of animals) {
    if (a.i < 0 || !a.want || a.held || a.bye > 0 || a.x !== a.x || a.dist > NEAR || led(a)) { a.leads = false; continue; }
    const off = Math.hypot(a.offx, a.offz);
    if (off < OFF && !a.leads) { a.alone = 0; continue; }
    if (!a.leads && !nearest(a, n) && (a.alone = (a.alone || 0) + EVERY) < WAIT) continue;      // whoever is nearer speaks first
    a.leads = off >= OFF; list.push(a);                                                        // the last word: it is home again
  }
  if (!list.length) return;
  list.sort((p, q) => p.dist - q.dist); if (list.length > MOST) list.length = MOST;
  n.wild('wmove', { l: list.map((a) => { const L = Math.hypot(a.offx, a.offz), s = L > STRAY ? STRAY / L : 1; return [a.i, tenths(a.offx * s), tenths(a.offz * s)]; }) });
}

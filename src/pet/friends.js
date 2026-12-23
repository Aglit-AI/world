// =============================================================================
// Aglitica: pet/friends.js
// The own slimes of the other players in a shared world: they follow their heroes (follow.js) and fly along with them (soar.js). Only the look
// travels, once, when it changes: { t: 'cy', a: 'pal', l } (carry/relay.js cleans it and tells newcomers). Where the slime is, every screen
// works out by itself. While somebody carries it or it is thrown, carry/ shows it instead.
//   init({ scene, look })   look(): the player's own look, or null while it stays at home          update(dt) once a frame
// =============================================================================
import { G, on } from '../core.js';
import { PF } from '../net/protocol.js';
import { cleanLook } from './look.js';
import { makeCompanion } from './follow.js';
import { about } from './soar.js';

const NEAR = 42, AWAY = 60, MOST = 6, MOST_SMALL = 3;
const pals = new Map(), arms = new Map();                    // seat -> { look, c, still }; who carries -> whose slime
let scene = null, mine = null, told = '', tellT = 0, pickT = 0;
const net = () => (G.sys.net && G.sys.net.live && G.sys.net.heroes ? G.sys.net : null);
const out = (slot) => { for (const o of arms.values()) if (o === slot) return true; return false; };
function gone(slot) { const p = pals.get(slot); if (p && p.c) p.c.dispose(); pals.delete(slot); }
function clear() { for (const s of [...pals.keys()]) gone(s); arms.clear(); told = ''; }

function set(slot, l) {
  if (!Number.isInteger(slot) || slot === (net() || {}).you) return; if (!l || typeof l !== 'object') { gone(slot); return; }
  const look = cleanLook({ ...l, stay: false }), p = pals.get(slot); if (p) { p.look = look; if (p.c) p.c.setLook(look); } else pals.set(slot, { look, c: null, still: 0, h: { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, air: false, still: true, fight: false, slot } });
}
function down(m) { const o = arms.get(m.p); if (o === undefined || m.k !== 'own') return; arms.delete(m.p); const p = pals.get(o); if (p && p.c && Number.isFinite(m.x) && Number.isFinite(m.z)) { p.c.s.born = true; p.c.place(m.x, m.y, m.z, p.c.s.yaw); } }
function hear(m) {
  if (m.a === 'pal') set(m.p, m.l);
  else if (m.a === 'all') { clear(); for (const r of m.s || []) set(r[0], r[1]); for (const h of m.h || []) if (h[1] === 'own') arms.set(h[0], h[7]); }
  else if (m.a === 'take') { if (m.f !== undefined) arms.delete(m.f); if (m.k === 'own') arms.set(m.p, m.o); }
  else if (m.a === 'put' || m.a === 'land' || m.a === 'back') down(m);
}
/** The nearest few have a body. */
function pick(n) {
  const c = G.cam, most = Math.min(window.innerWidth, window.innerHeight) < 500 ? MOST_SMALL : MOST, list = []; for (const [slot, p] of pals) { const f = n.heroes.get(slot); if (!f) { gone(slot); continue; } p.d = f.visible && !f.dead && !(f.flags & PF.HOME) ? Math.hypot(f.pos.x - c.x, f.pos.z - c.z) : 1e9; list.push([slot, p]); }
  list.sort((a, b) => a[1].d - b[1].d); list.forEach(([slot, p], i) => { const want = i < most && p.d < (p.c ? AWAY : NEAR); if (want && !p.c) p.c = makeCompanion(p.look, () => p.h, { scene, slot }); else if (!want && p.c) { p.c.dispose(); p.c = null; } });
}
export function init(o) { scene = o.scene; mine = o.look; on('net:cy', (m) => { try { hear(m); } catch (err) { console.warn('[pet] a message was left out:', err); } }); }
export function update(dt) {
  const n = net(); if (!n) { if (pals.size || told) clear(); return; }
  if ((tellT -= dt) <= 0) { tellT = 1.5; const l = mine(), line = n.room + ':' + n.you + ':' + (l ? JSON.stringify(l) : ''); if (line !== told && n.cy) { told = line; n.cy({ a: 'pal', l: l || 0 }); } }
  if ((pickT -= dt) <= 0) { pickT = 0.4; pick(n); }
  for (const [slot, p] of pals) {
    if (!p.c) continue; const f = n.heroes.get(slot), show = !!f && f.visible && !out(slot); if (p.c.fig.root.visible !== show) { p.c.show(show); if (show && f && Math.hypot(p.c.s.x - f.pos.x, p.c.s.z - f.pos.z) > 12) p.c.s.born = false; } if (!show) continue;
    const a = about(slot, dt), h = p.h, v = Math.hypot(a.vx, a.vz); p.still = v > 0.4 ? 0 : p.still + dt; h.x = a.x; h.y = a.y; h.z = a.z; h.yaw = a.yaw; h.vx = a.vx; h.vz = a.vz; h.air = a.air; h.still = p.still > 0.7; h.fight = !!(f.flags & PF.COMBAT); p.c.update(dt); p.c.fig.glow(G.env.night || 0);
  }
}
export const state = () => [...pals].map(([s, p]) => ({ slot: s, body: p.look.body, shown: !!p.c && p.c.fig.root.visible, flies: !!(p.c && p.c.s.fly) }));

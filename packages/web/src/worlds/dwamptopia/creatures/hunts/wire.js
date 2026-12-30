// hunts/wire.js: what one page says about a beast that several players hunt, and the check of it. Shared by the page that leads
// the beast (together.js), the pages that follow it (follow.js) and the server (server/hunts.mjs). No three.js in here.
import { BEASTS, HUNT_AREAS, HUNT_TOOLS, TOLLS } from '../huntdata.js';

export const STATES = ['idle', 'feed', 'travel', 'alert', 'fight', 'limp', 'flinch', 'trip', 'topple', 'bound', 'held', 'sleep', 'leave'];
export const BIT = { AWARE: 1, RAGE: 2, WINDED: 4, ALOFT: 8, STAND: 16, LIMPING: 32, HOLD: 64, FLIPPED: 128, STUCK: 256, HEAD_OUT: 512, RESTED: 1024 };
export const GESTURES = ['roar', 'lift'], WHYS = ['', 'warn', 'stand', 'rage', 'phase'];
export const AREAS = Object.keys(HUNT_AREAS), TOLL_LIST = Object.keys(TOLLS);
/** Tools whose use the others see. */
export const SHOWN = Object.keys(HUNT_TOOLS).filter((id) => ['trap', 'smoke', 'bomb', 'flash', 'lure', 'repel'].includes(HUNT_TOOLS[id].use.kind));
/** What a friend's page may ask of the beast: things of theirs that caught it. dur: the longest time it can be asked for. */
export const ASKS = { bound: 12, trip: 6, topple: 9, dazzle: 12, wake: 0, lure: 20, repel: 12 };
export const ASK_LIST = Object.keys(ASKS);
export const LOW = 0.05;                                       // the share of its health a beast keeps until its last blow is over

const num = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const r2 = (v) => Math.round(v * 100) / 100;
const M = 4096;

/** The picture of the beast in a position message, rebuilt field by field; null when anything is off. The bare { x, z } is fine too. */
export function cleanPicture(m, beastId) {
  const d = BEASTS[beastId];
  if (!d || !num(m.x, -M, M) || !num(m.z, -M, M)) return null;
  const o = { x: r2(m.x), z: r2(m.z) };
  if (m.s === undefined) return o;
  const g = d.gauge;
  if (!num(m.w, -7, 7) || !num(m.a, 0, 60) || !int(m.s, 0, STATES.length - 1) || !num(m.u, 0, 1e5) || !num(m.d, 0, 600) || !int(m.f, 0, 2047)) return null;
  if (!Array.isArray(m.q) || m.q.length !== 3 || !m.q.every((v) => num(v, -M, M)) || !num(m.g, 0, 1000) || !int(m.gs, -1, g ? g.states.length - 1 : -1)) return null;
  if (!num(m.h, 0, 0.005) || !num(m.c, 0.5, 2) || !num(m.l, 0, 1e5) || !int(m.r, 0, AREAS.length - 1) || !int(m.mv, 0, 9) || !partsOk(m.p, d)) return null;
  Object.assign(o, { w: r2(m.w), a: r2(m.a), s: m.s, u: r2(m.u), d: r2(m.d), f: m.f, q: m.q.map(r2), g: r2(m.g), gs: m.gs, h: m.h, c: m.c, l: Math.round(m.l), r: m.r, mv: m.mv, p: m.p });
  if (m.k !== undefined) {                                      // [attack, its number, seconds since it began, 1 for the last blow]
    const k = m.k;
    if (!Array.isArray(k) || k.length !== 4 || !int(k[0], 0, d.attacks.length - 1) || !int(k[1], 0, 65535) || !num(k[2], 0, 60) || !int(k[3], 0, 1)) return null;
    o.k = [k[0], k[1], r2(k[2]), k[3]];
  }
  if (m.j !== undefined) {                                      // [gesture, its number, seconds since it began, why]
    const j = m.j;
    if (!Array.isArray(j) || j.length !== 4 || !int(j[0], 0, GESTURES.length - 1) || !int(j[1], 0, 65535) || !num(j[2], 0, 60) || !int(j[3], 0, WHYS.length - 1)) return null;
    o.j = [j[0], j[1], r2(j[2]), j[3]];
  }
  return o;
}
/** One letter for each part: how far it is broken, or 's' once it is cut off. */
function partsOk(p, d) {
  if (typeof p !== 'string' || p.length !== d.parts.length) return false;
  for (let i = 0; i < p.length; i++) if (p[i] === 's' ? !(d.parts[i].sever > 0) : !/^[0-9]$/.test(p[i]) || +p[i] > (d.parts[i].brk ? d.parts[i].brk.length : 0)) return false;
  return true;
}
/** How many breaks a parts string holds, and how much wear they need at least on a beast of `k` times its plain health. */
export function breaksOf(p, beastId, k) {
  const d = BEASTS[beastId]; let n = 0, need = 0;
  for (let i = 0; i < p.length; i++) {
    const q = d.parts[i];
    if (p[i] === 's') { n++; need += q.sever * k; } else if (p[i] > 0) { n++; for (let s = 0; s < +p[i]; s++) need += q.brk[s] * k; }
  }
  return { n, need };
}

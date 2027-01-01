// =============================================================================
// wardrobe/share.js — tells the others in a shared world what can be seen on this player, and keeps what they tell
// (relay.js). put('l' | 'w' | 'f', value) is all a feature calls; of(friend) reads another player's.
// =============================================================================
import { G, on } from '../../core.js';

const EMPTY = Object.freeze({ l: {}, w: {}, f: 0 });
const mine = { l: {}, w: {}, f: 0 }, told = { l: null, w: null, f: null };
let where = '', connection = null, wait = 0;

export function put(part, value) { mine[part] = value; flush(); }
export const of = (friend) => (friend && friend.fit) || EMPTY;
function flush() {
  const net = G.sys.net; if (!net || !net.live || !net.link) { where = ''; connection = null; return; }
  const at = net.room + ':' + net.you + ':' + (net.link.welcomeCount || 0); if (at !== where || net.link !== connection) { connection = net.link; where = at; told.l = told.w = told.f = null; }
  const now = performance.now(); if (now < wait) return;
  const m = { t: 'fit' }; let any = false;
  for (const k of ['l', 'w', 'f']) { const s = JSON.stringify(mine[k]); if (s !== told[k]) { m[k] = mine[k]; any = s; } }
  if (!any) return;
  wait = now + 380; if (net.link.send(m) === false) return;
  for (const k of ['l', 'w', 'f']) if (m[k] !== undefined) told[k] = JSON.stringify(m[k]);
}
on('net:fit', (m) => { const f = G.sys.net && G.sys.net.heroes.get(m.p); if (!f) return; f.fit = { ...of(f) }; for (const k of ['l', 'w', 'f']) if (m[k] !== undefined) f.fit[k] = m[k]; });
setInterval(flush, 200);

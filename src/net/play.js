// =============================================================================
// Aglitica: net/play.js
// Smooth playback of what the room sends: how far behind the room's clock to show things, and where something was at that time.
// Pure arithmetic without the DOM or three.js, so it can be checked outside a browser.
// =============================================================================
import { NET } from './protocol.js';

const TICK = 1000 / NET.TICK_HZ, WINDOW = 2500, LEAST = 100, MOST = 400;
const GLIDE = 160, EASE = 100;                              // ms to go on along the last way when news is late, and to ease back when it comes

/**
 * The playback time. The delay follows how late snapshots really are (all but the worst twentieth of the last seconds, plus one tick):
 * up at once, down slowly. Playback never jumps to it, it runs a little slower or faster until it is there.
 */
export function createPace() {
  let late = [], delay = NET.INTERP_MS, view = null, last = 0;
  return {
    get delay() { return delay; },
    reset() { late = []; delay = NET.INTERP_MS; view = null; },
    /** A snapshot came `ms` after its time on the room's clock; p = performance.now(). */
    note(ms, p) {
      late.push([p, ms]);
      while (late.length > 60 || p - late[0][0] > WINDOW) late.shift();
      if (late.length < 8) return;
      const s = late.map((v) => v[1]).sort((a, b) => a - b), want = Math.min(MOST, Math.max(LEAST, s[Math.ceil(s.length * 0.95) - 1] + TICK));
      delay = want > delay ? want : delay + (want - delay) * 0.02;
    },
    /** room = the room's clock now, p = performance.now(). */
    view(room, p) {
      const goal = room - delay, dt = p - last;
      last = p;
      if (view === null || dt > 1000 || Math.abs(goal - view) > 1000) return (view = goal);
      if (dt <= 0) return view;
      const off = goal - view - dt, most = dt * (off > 0 ? 0.05 : 0.15);
      return (view += dt + Math.max(-most, Math.min(most, off)));
    },
  };
}

export const createTrack = () => ({ live: false, x: 0, y: 0, z: 0, ex: 0, ey: 0, ez: 0, at: -1e9, over: false, newest: 0, a: null, c: null, k: 0 });
/**
 * Where the thing with these rows ({ t, x, y, z }, oldest first, at least one) was at time t. Fills m.x, m.y, m.z, and m.a, m.c, m.k: the two rows it
 * is between and how far along. known = time of the newest snapshot of any kind: a thing it does not mention has not moved.
 */
export function playback(m, rows, t, snap, known, p) {
  while (rows.length > 2 && rows[1].t <= t) rows.shift();
  const n = rows.length, end = rows[n - 1], a = rows[0], c = n > 1 && a.t <= t ? rows[1] : a;
  let k = c === a ? 0 : Math.min(1, Math.max(0, (t - a.t) / Math.max(1, c.t - a.t)));
  if (Math.hypot(c.x - a.x, c.z - a.z) > snap) k = 1;
  let x = a.x + (c.x - a.x) * k, y = a.y + (c.y - a.y) * k, z = a.z + (c.z - a.z) * k;
  const over = t > end.t && !(known > end.t);
  if (over && n > 1) {                                      // late news: glide on for a moment along the last way
    const b = rows[n - 2], q = end.t - b.t, s = q > 0 && q < 250 ? Math.min(t - end.t, GLIDE) / q : 0;
    if (s > 0 && Math.hypot(end.x - b.x, end.z - b.z) < snap) { x = end.x + (end.x - b.x) * s; z = end.z + (end.z - b.z) * s; }
  }
  if (m.live && m.over && (!over || end.t !== m.newest)) {   // and here it is: ease over to where it really went
    m.ex = m.x - x; m.ey = m.y - y; m.ez = m.z - z; m.at = p;
    if (Math.hypot(m.ex, m.ez) > snap) m.at = -1e9;
  }
  const w = m.live ? Math.max(0, 1 - (p - m.at) / EASE) : 0;
  m.x = x + m.ex * w; m.y = y + m.ey * w; m.z = z + m.ez * w;
  m.live = true; m.over = over; m.newest = end.t; m.a = a; m.c = c; m.k = k;
  return m;
}

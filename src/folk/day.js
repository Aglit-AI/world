// =============================================================================
// Aglitica: folk/day.js
// Where somebody should be at an hour of the day. It depends only on the plan, the clock and the weather, so every player in a shared
// world sees the same person in the same place, and nothing has to be sent.
//
//   day: [[hour, x, z, yaw, doing] | [hour, 'in'] …]      from that hour on they walk there and stay until the next entry
//   'in' goes to `home` ({ x, z, yaw }: a door or a tent) and out of sight. doing: work, eat, rest, chat, watch, play, sleep
// =============================================================================
import { seconds } from './hours.js';
import { planRide, rideAt } from '../riders/loop.js';
import { route, along } from './paths.js';

export { seconds };
const out = { x: 0, z: 0, yaw: 0, doing: '', walking: false, inside: false, i: 0 };

/** Turn the plan into stops with the ways between them. */
export function planOf(p) {
  if (p.ride) return { ride: planRide(p.ride, p.home, route), pace: 1.3, home: p.home, tough: true };        // the two on bikes: riders/
  const stops = p.day.map((e) => (e[1] === 'in' ? { h: e[0], x: p.home.x, z: p.home.z, yaw: p.home.yaw || 0, doing: 'sleep', inside: true } : { h: e[0], x: e[1], z: e[2], yaw: e[3], doing: e[4] || 'work', inside: false }));
  for (let i = 0; i < stops.length; i++) { const a = stops[(i + stops.length - 1) % stops.length], b = stops[i]; b.way = route(a.x, a.z, b.x, b.z); }
  return { stops, pace: p.pace || 1.3, dry: p.dry || null, home: p.home, tough: !!p.tough };
}
/** wet: 0 dry, 1 rain or snow (people go to p.dry if they have one), 2 storm (indoors, unless `tough`). Returns a shared object. */
export function whereAt(plan, hours, wet = 0) {
  if (plan.ride) { const w = rideAt(plan.ride, hours); out.x = w.x; out.z = w.z; out.yaw = w.yaw; out.i = 0; out.inside = w.phase === 'in'; out.walking = w.phase !== 'in' && w.phase !== 'job' && !w.stop; out.doing = out.inside ? 'sleep' : w.phase === 'job' ? 'work' : w.stop ? w.stop.doing : 'ride'; return out; }
  const S = plan.stops; let i = S.length - 1;
  for (let k = 0; k < S.length; k++) if (hours >= S[k].h) i = k;
  const s = S[i], gone = seconds(s.h, hours) * plan.pace;
  out.i = i; out.doing = s.doing; out.inside = false; out.walking = false;
  if (wet === 2 && !plan.tough && plan.home) { out.x = plan.home.x; out.z = plan.home.z; out.yaw = plan.home.yaw || 0; out.inside = true; out.doing = 'shelter'; return out; }
  if (wet && plan.dry && !s.inside) { out.x = plan.dry[0]; out.z = plan.dry[1]; out.yaw = plan.dry[2]; out.doing = 'shelter'; return out; }
  if (gone < s.way.len) { along(s.way, gone, out); out.walking = true; return out; }
  out.x = s.x; out.z = s.z; out.yaw = s.yaw; out.inside = s.inside; return out;
}

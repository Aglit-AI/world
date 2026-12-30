// Checks the townsfolk without a browser:  node src/folk/check.mjs
// Everyone has a body, a full day on dry, walkable, free ground, all their lines, and requests and goods that exist.
import { readFileSync } from 'node:fs';
import * as core from '../../../../core.js';
import { NPCS, ITEMS, RECIPES, CAMPS, VILLAGE } from '../../content/data.js';
import { EVERYBODY as PEOPLE, CAST_FOLK } from './cast.js';
import { planOf, whereAt, seconds } from './day.js';
import { blocked } from './paths.js';

const bad = [], say = (id, t) => bad.push(id + ': ' + t), ids = new Set([...Object.keys(NPCS), 'lucas_npc', ...PEOPLE.map((p) => p.id)]);
const read = (f) => { try { return readFileSync(new URL(f, import.meta.url), 'utf8'); } catch { return ''; } };
const bodies = ['looks', 'looks-water', 'looks-high', 'looks-road', 'looks-chapel', 'looks-riders'].map((f) => read('../../../../characters/folk/' + f + '.js')).join('\n') + read('../vik/look.js');
core.buildTerrain();
const seen = new Set(), names = new Set(Object.values(NPCS).map((n) => n.name)), ground = (id, what, x, z) => {
  const h = core.heightAt(x, z), s = core.slopeAt(x, z); if (h < 0.25) say(id, what + ' is in the water (' + [x, z] + ', ' + h.toFixed(1) + ')'); if (s > 0.62) say(id, what + ' is too steep (' + [x, z] + ', ' + s.toFixed(2) + ')');
  for (const c of CAMPS) if (Math.hypot(c.x - x, c.z - z) < 20) say(id, what + ' is inside the camp ' + c.id);
  for (const b of VILLAGE.buildings) { const c = Math.cos(b.yaw), q = Math.sin(b.yaw), X = (x - b.x) * c - (z - b.z) * q, Z = (x - b.x) * q + (z - b.z) * c; if (Math.abs(X) < b.w / 2 && Math.abs(Z) < b.d / 2) say(id, what + ' is inside ' + b.id); }
};
for (const p of PEOPLE) {
  const id = p.id;
  if (seen.has(id) || NPCS[id]) say(id, 'id used twice'); seen.add(id); if (names.has(p.name)) say(id, 'name used twice'); names.add(p.name);
  if (!new RegExp('^  ' + id + ': \\{', 'm').test(bodies)) say(id, 'no body in anime/folk/');
  for (const k of ['title', 'first', 'hello', 'barks', 'gossip', 'asks', 'story', 'morning', 'evening', 'weather']) if (!p[k] || !p[k].length && typeof p[k] !== 'object') say(id, 'no ' + k);
  if (!p.ride) {
  if (p.day.length < 3 || p.day.some((e, i) => i && e[0] <= p.day[i - 1][0])) say(id, 'the day needs at least three entries in order');
  if (!p.day.some((e) => e[1] === 'in')) say(id, 'never sleeps');
  const plan = planOf(p); ground(id, 'home', p.home.x, p.home.z); if (p.dry) ground(id, 'shelter', p.dry[0], p.dry[1]); if (p.camp) ground(id, 'camp', p.camp.x, p.camp.z);
  for (const s of plan.stops) {
    ground(id, 'the stop at ' + s.h, s.x, s.z);
    for (let i = 0; i + 3 < s.way.p.length; i += 2) { const [a, b, c, d] = s.way.p.slice(i, i + 4), b0 = blocked(a, b, c, d, 0.02), end = i === 0 || i + 5 > s.way.p.length; if (b0 && !end) say(id, 'walks through ' + b0 + ' before ' + s.h); }
    for (let i = 0; i + 3 < s.way.p.length; i += 2) for (let t = 0; t <= 1; t += 0.1) { const x = s.way.p[i] + (s.way.p[i + 2] - s.way.p[i]) * t, z = s.way.p[i + 1] + (s.way.p[i + 3] - s.way.p[i + 1]) * t; if (core.heightAt(x, z) < 0.1) { say(id, 'wades before ' + s.h); t = 2; } else if (core.slopeAt(x, z) > 0.85) { say(id, 'climbs a cliff before ' + s.h + ' at ' + x.toFixed(0) + ',' + z.toFixed(0)); t = 2; } }
    const next = plan.stops[(plan.stops.indexOf(s) + 1) % plan.stops.length], time = seconds(s.h, next.h); if (s.way.len / plan.pace > time * (s.doing === 'walk' ? 1 : 0.8)) say(id, 'cannot be at the stop of ' + s.h + ' in time (' + s.way.len.toFixed(0) + ' m)');
  }
  let last = null; for (let h = 0; h < 24; h += 0.05) { const w = whereAt(plan, h), q = [w.x, w.z]; if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) > p.pace * seconds(h - 0.05, h) + 0.3 || !(q[0] === q[0])) say(id, 'jumps at ' + h.toFixed(2)); last = q; }
  }
  for (const a of p.asks || []) { if (!ITEMS[a.item]) say(id, 'asks for unknown ' + a.item); if (a.gift && !ITEMS[a.gift]) say(id, 'gives unknown ' + a.gift); if (!a.text || !a.where || !a.thanks) say(id, 'a request lacks words'); }
  for (const s of (p.shop && p.shop.stock) || []) if (!(ITEMS[s.item] || (s.item.startsWith('recipe:') && RECIPES[s.item.slice(7)])) || !(s.price > 0)) say(id, 'sells unknown ' + s.item);
  if (p.gift && !ITEMS[p.gift[0]]) say(id, 'gift ' + p.gift[0]);
  for (const c of p.chats || []) if (!ids.has(c.with)) say(id, 'chats with nobody: ' + c.with);
  const v = CAST_FOLK[id]; if (!v || !v.ask || v.ask.length !== 3 || Object.values(v.persona).some((t) => !t)) say(id, 'no voice in voices.js');
  const text = JSON.stringify(p) + JSON.stringify(v); if (/[\u2014\u2013\u2018\u2019\u201c\u201d]/.test(text)) say(id, 'typographic dashes or quotes'); for (const l of [...p.first, ...p.hello, ...p.gossip]) if (l.length > 230) say(id, 'too long: ' + l.slice(0, 40));
}
console.log(bad.length ? bad.join('\n') + '\n' + bad.length + ' problem(s)' : 'folk: ' + PEOPLE.length + ' people, all fine');
process.exit(bad.length ? 1 : 0);

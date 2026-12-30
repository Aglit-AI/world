// =============================================================================
// World — creator/doc.js
// The `homemade` document (MCP.md 7.1): creatures, own designs, mood, music and looks of the player's own world, with its operations,
// limits and repair. Land, houses and placed things live in home/plot.js. Pure: no three.js, no DOM, no G; the server can import it.
// =============================================================================
import { HERO_IDS, WEATHER } from '../../worlds/dwamptopia/content/data.js';
import { LIMITS, itemByType } from '../../worlds/dwamptopia/housing/home/catalog.js';
import { OWN, W, D } from '../../worlds/dwamptopia/housing/home/plot.js';
import { kindOf } from './kinds.js';
import { PALETTE, check, cleanText, facts, strange } from './objects.js';

export const VERSION = 1, KEY = 'lumenreach.homemade.v1', BACKUP = 'lumenreach.homemade.bak', BYTES = 256000;
export const LIMIT = Object.freeze({ things: LIMITS.items, large: 60, lights: 24, creatures: 24, draws: 180, designs: 40, standing: 24, tris: 60000, ops: 200, bundle: 64000, label: 60 });
export const CALM = 0, SPAR = 1;
export const THEMES = ['village', 'meadow', 'highlands', 'marsh', 'badlands', 'peak', 'crown'];
export const LIGHTS = ['natural', 'golden', 'moonlit', 'soft', 'vivid'], AMBIENCE = ['birdsong', 'wind', 'frogs', 'embers', 'coldwind', 'hollow', 'none'];
export const LOOK_COLOURS = ['hair', 'eyes', 'main', 'trim', 'legs', 'shoes', 'accent', 'scarf'], CUTS = ['wayfarer', 'lamplighter', 'orchard', 'frostwalk', 'signal_officer', 'festival'];
export const PLACES = ['hat', 'hair_left', 'hair_right', 'neck', 'chest', 'back', 'hip_left', 'hip_right', 'shoulder_left', 'shoulder_right'];

export const WHY = {
  things: 'Your world holds 400 things. Take one away to bring another.', large: '60 large things is all this ground can carry.', lights: '24 lights are lit. Put one out first.',
  company: 'That is all the company this meadow can keep moving. Send someone home first.', giant: 'One Veyrhowl fills the whole sky already.', tris: 'That is as much homemade detail as this ground can carry. Take something away first.', standing: 'Too many different homemade things stand here at once.', designs: 'You keep 40 designs. Delete one to make room.',
  size: 'That is too much for one change. Try it in parts.', kind: 'Nothing here is called that.', place: 'That lies outside your world.', gate: 'The way in stays clear.', room: 'Your own world opens when you leave the room.', closed: 'Your world is not open right now.', fight: 'Finish this fight first.', none: 'That is not here any more.', field: 'That request has a part I do not know.', text: 'That name is too long. 40 characters is the most.',
  peaceful: 'The slimes never fight.', exists: 'You already have a design of that name.', in_use: 'It still stands in your world. Take those away first.', design: 'That design does not follow the rules.', value: 'That setting is not possible here.', later: 'This version of the game cannot change that yet.', newer: 'Your world was kept by a newer version of the game. It is safe, and waits for that version.', unknown: 'I do not know that request.',
};
const no = (code, reason) => ({ ok: false, code, reason: reason || WHY[code] || WHY.unknown }), YES = Object.freeze({ ok: true });
const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v), int = Number.isInteger, own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const DESIGN_ID = /^[a-z][a-z0-9_]{0,39}$/;

export const emptyDoc = () => ({ v: VERSION, next: 1, designs: {}, songs: {}, music: { always: null, night: null, rain: null, indoors: null, volume: 1 }, mood: { hour: null, weather: null, light: null, ambience: null, ambienceVol: 1 }, creatures: [], look: {}, wear: {}, shared: {} });
/** A copy one can change without touching the original. Records inside are replaced, never edited. */
export const copyDoc = (d) => ({ ...d });

// ---------- creatures: [n, kind, x4, z4, manner, size4, turn, name] ----------
export const creature = (r) => ({ n: r[0], kind: r[1], x: r[2] / 4, z: r[3] / 4, manner: r[4] || CALM, size: (r[5] || 4) / 4, turn: r[6] || 0, name: r[7] || '' });
const row = (n, kind, x4, z4, manner, size4, turn, name) => { const r = [n, kind, x4, z4, manner, size4, turn, name]; while (r.length > 5 && r[r.length - 1] === [0, 0, 0, 0, 0, 4, 0, ''][r.length - 1]) r.pop(); return r; };
export const drawsOf = (list) => list.reduce((s, r) => s + (kindOf(r[1]) || { draws: 0 }).draws, 0);
function crowd(list) { if (list.length > LIMIT.creatures || drawsOf(list) > LIMIT.draws) return 'company'; for (const r of list) if (kindOf(r[1]).solo && list.some((q) => q !== r && q[1] === r[1])) return 'giant'; return null; }
const onLot = (x4, z4) => int(x4) && int(z4) && x4 >= 4 && z4 >= 4 && x4 <= W * 4 - 4 && z4 <= D * 4 - 4;

// ---------- operations: each changes the given copy or answers why not ----------
const OPS = {
  creature(d, o) {
    if (strange(o, ['t', 'a', 'n', 'v']) !== null) return no('field');
    if (o.a === 'del') { const list = d.creatures.filter((r) => r[0] !== o.n); if (list.length === d.creatures.length) return no('none'); d.creatures = list; return YES; }
    if (o.a === 'put') {
      const v = o.v; if (!Array.isArray(v) || v.length < 4 || v.length > 8) return no('field'); const k = kindOf(v[1]); if (!k) return no('kind'); if (!onLot(v[2], v[3])) return no('place'); const m = v[4] === undefined ? CALM : v[4], s = v[5] === undefined ? 4 : v[5], t = v[6] === undefined ? 0 : v[6];
      if (m !== CALM && m !== SPAR) return no('value'); if (m === SPAR && !k.spar) return no('peaceful'); if (!int(s) || s < 3 || s > 6 || !int(t) || t < 0 || t > 15) return no('value'); if (v[7] !== undefined && (typeof v[7] !== 'string' || [...v[7]].length > 40)) return no('text');
      const list = [...d.creatures, row(d.next, v[1], v[2], v[3], m, m === SPAR ? 4 : s, t, cleanText(v[7] || ''))], full = crowd(list); if (full) return no(full); d.creatures = list; return { ok: true, n: d.next++ };
    }
    if (o.a === 'set') {
      const i = d.creatures.findIndex((r) => r[0] === o.n), v = o.v; if (i < 0) return no('none'); if (!plain(v) || strange(v, ['x4', 'z4', 'manner', 'size4', 'turn', 'name']) !== null) return no('field'); const r = d.creatures[i], q = creature(r), k = kindOf(r[1]);
      const x4 = v.x4 === undefined ? r[2] : v.x4, z4 = v.z4 === undefined ? r[3] : v.z4, m = v.manner === undefined ? q.manner : v.manner; let s = v.size4 === undefined ? q.size * 4 : v.size4; const t = v.turn === undefined ? q.turn : v.turn, name = v.name === undefined ? q.name : v.name;
      if (!onLot(x4, z4)) return no('place'); if (m !== CALM && m !== SPAR) return no('value'); if (m === SPAR && !k.spar) return no('peaceful'); if (!int(s) || s < 3 || s > 6 || !int(t) || t < 0 || t > 15) return no('value'); if (typeof name !== 'string' || [...name].length > 40) return no('text'); if (m === SPAR) s = 4;
      d.creatures = d.creatures.map((p, j) => (j === i ? row(r[0], r[1], x4, z4, m, s, t, cleanText(name)) : p)); return YES;
    }
    return no('unknown');
  },
  design(d, o, ctx) {
    if (strange(o, ['t', 'a', 'id', 'v', 'replace']) !== null) return no('field'); if (typeof o.id !== 'string' || !DESIGN_ID.test(o.id)) return no('value', 'A design name uses small letters, numbers and _.'); const was = own(d.designs, o.id) ? d.designs[o.id] : null;
    if (o.a === 'del') { if (!was) return no('none'); if (ctx.items && ctx.items.some((q) => q[0] === OWN + was.n)) return no('in_use'); d.designs = { ...d.designs }; delete d.designs[o.id]; d.look = { ...d.look }; for (const h of Object.keys(d.look)) { const l = d.look[h]; if (l.worn && l.worn.some((w) => w.design === o.id)) d.look[h] = { ...l, worn: l.worn.filter((w) => w.design !== o.id) }; } return YES; }
    if (o.a !== 'put') return no('unknown'); if (was && !o.replace) return no('exists'); if (!was && Object.keys(d.designs).length >= LIMIT.designs) return no('designs'); const c = check(o.v); if (!c.ok) return no('design', c.at + ': ' + c.problem);
    d.designs = { ...d.designs, [o.id]: was ? { n: was.n, ver: was.ver + 1, object: c.object } : { n: d.next, ver: 1, object: c.object } }; return { ok: true, n: was ? was.n : d.next++ };
  },
  mood(d, o) { return settings(d, 'mood', o, { hour: (v) => typeof v === 'number' && v >= 0 && v < 24, weather: (v) => typeof v === 'string' && own(WEATHER, v), light: later, ambience: later, ambienceVol: later }, { ambienceVol: 1 }); },
  music(d, o) { const song = (v) => typeof v === 'string' && (v === 'silence' || THEMES.some((t) => v === 'game:' + t) || (v.startsWith('my:') && own(d.songs, v.slice(3)))); return settings(d, 'music', o, { always: song, night: song, rain: song, indoors: later, volume: later }, { volume: 1 }); },
  look(d, o) {
    if (strange(o, ['t', 'hero', 'v']) !== null) return no('field'); if (!HERO_IDS.includes(o.hero)) return no('kind'); d.look = { ...d.look }; if (o.v === null) { delete d.look[o.hero]; return YES; }
    const l = cleanLook({ ...(d.look[o.hero] || {}), ...(plain(o.v) ? o.v : {}) }, d); if (!plain(o.v) || !l) return no('value'); if (Object.keys(l).length) d.look[o.hero] = l; else delete d.look[o.hero]; return YES;
  },
  wear() { return no('value', 'Bringing your own avatar is not possible yet.'); },
};
const later = () => null;                                      // written in the format, but nothing in this version shows it: refused with those words instead of being ignored
function settings(d, key, o, rules, dflt) {
  if (strange(o, ['t', 'v']) !== null || !plain(o.v)) return no('field'); const next = { ...d[key] }; for (const k of Object.keys(o.v)) { if (!own(rules, k)) return no('field'); const v = o.v[k]; if (v === null || (own(dflt, k) && v === dflt[k])) next[k] = own(dflt, k) ? dflt[k] : null; else { const good = rules[k](v); if (good === null) return no('later'); if (!good) return no('value'); else next[k] = k === 'hour' ? Math.round(v * 100) / 100 % 24 : v; } } d[key] = next; return YES;
}
/** A look with only known, valid fields; null when a field is wrong. A field of null means the hero's own. */
function cleanLook(l, d) {
  if (strange(l, [...LOOK_COLOURS, 'cut', 'worn']) !== null) return null; const out = {};
  for (const k of LOOK_COLOURS) if (l[k] !== undefined && l[k] !== null) { if (!own(PALETTE, l[k])) return null; out[k] = l[k]; } if (l.cut !== undefined && l.cut !== null) { if (!CUTS.includes(l.cut)) return null; out.cut = l.cut; }
  if (l.worn !== undefined && l.worn !== null) { if (!Array.isArray(l.worn) || l.worn.length > 3) return null; const w = []; for (const q of l.worn) { if (!plain(q) || strange(q, ['design', 'at', 'size4']) !== null || typeof q.design !== 'string' || !DESIGN_ID.test(q.design) || !own(d.designs, q.design) || !PLACES.includes(q.at)) return null; const s = q.size4 === undefined ? 4 : q.size4; if (!int(s) || s < 2 || s > 6) return null; w.push(s === 4 ? { design: q.design, at: q.at } : { design: q.design, at: q.at, size4: s }); } if (w.length) out.worn = w; }
  return out;
}
export const isDocOp = (op) => plain(op) && typeof op.t === 'string' && own(OPS, op.t);
/** Carry out one operation on a copy of the document. ctx.items = the placed things as they stand at that moment. { ok, n? } or { ok: false, code, reason } */
export function applyOp(d, op, ctx = {}) { if (!isDocOp(op)) return no('unknown'); return OPS[op.t](d, op, ctx); }

// ---------- what a placed thing is ----------
const names = new WeakMap();
const table = (d) => { let m = names.get(d.designs); if (!m) { m = new Map(); for (const id of Object.keys(d.designs)) m.set(d.designs[id].n, id); names.set(d.designs, m); } return m; };
export const designId = (d, type) => table(d).get(type - OWN) || null;
/** Size, collider and light of a type, from the catalogue or from this player's own designs; null when unknown. */
export function itemOf(d, type) { if (type < OWN) return itemByType(type); const id = designId(d, type); return id ? facts(d.designs[id].object) : null; }

/** How much of everything stands: [used, limit]. slice needs only `items` and `houses`. */
export function budget(slice, d) {
  let large = 0, lights = 0, tris = 0; const kinds = new Set(); for (const q of slice.items) { const e = itemOf(d, q[0]), s = (q[6] || 4) / 4; if (!e) continue; if ((e.r || 0) * s > 0.3) large++; if (e.light) lights++; if (q[0] >= OWN) { tris += e.tris; kinds.add(q[0]); } }
  return { things: [slice.items.length, LIMIT.things], large: [large, LIMIT.large], lights: [lights, LIMIT.lights], creatures: [d.creatures.length, LIMIT.creatures], draws: [drawsOf(d.creatures), LIMIT.draws], standing: [kinds.size, LIMIT.standing], tris: [tris, LIMIT.tris], designs: [Object.keys(d.designs).length, LIMIT.designs] };
}
/** The first limit the new state breaks and the old one did not break as far, as { code, reason }, or null. So a full world can still be changed and emptied. */
export function overLimit(now, before) { for (const k of ['things', 'large', 'lights', 'standing', 'tris']) if (now[k][0] > now[k][1] && now[k][0] > before[k][0]) return no(k); return null; }

// ---------- load ----------
/** Never throws. { doc, dropped: [text], newer }. Anything that does not fit is left out and named. */
export function validate(raw) {
  const d = emptyDoc(), dropped = []; if (raw === null || raw === undefined) return { doc: d, dropped, newer: false }; if (!plain(raw)) return { doc: d, dropped: ['not a record'], newer: false }; if (raw.v > VERSION) return { doc: d, dropped, newer: true };
  try {
    const each = (v, what, fn) => { if (v === undefined) return; if (!plain(v)) { dropped.push(what); return; } for (const k of Object.keys(v)) if (!fn(k, v[k])) dropped.push(what + ' ' + cleanText(k)); };
    const used = new Set(); each(raw.designs, 'design', (id, q) => { if (!DESIGN_ID.test(id) || !plain(q) || !int(q.n) || q.n < 1 || q.n > 1e6 || used.has(q.n) || Object.keys(d.designs).length >= LIMIT.designs) return false; const c = check(q.object); if (!c.ok) return false; used.add(q.n); d.designs[id] = { n: q.n, ver: int(q.ver) && q.ver > 0 ? q.ver : 1, object: c.object }; d.next = Math.max(d.next, q.n + 1); return true; });
    for (const k of ['songs', 'wear', 'shared']) if (plain(raw[k]) && JSON.stringify(raw[k]).length < 200000) d[k] = JSON.parse(JSON.stringify(raw[k]));      // nothing in this version reads these; they wait untouched
    for (const r of Array.isArray(raw.creatures) ? raw.creatures.slice(0, 200) : []) { if (!Array.isArray(r) || !int(r[0]) || r[0] < 1 || r[0] > 1e6 || used.has(r[0])) { dropped.push('a creature'); continue; } const next = d.next; d.next = r[0]; const ok = OPS.creature(d, { t: 'creature', a: 'put', v: [0, ...r.slice(1, 8)] }).ok; d.next = Math.max(next, ok ? r[0] + 1 : next); if (ok) used.add(r[0]); else dropped.push('a creature'); }
    for (const k of ['mood', 'music']) each(raw[k], k, (f, v) => OPS[k](d, { t: k, v: { [f]: v } }).ok); each(raw.look, 'look', (h, v) => v !== null && OPS.look(d, { t: 'look', hero: h, v }).ok); if (int(raw.next) && raw.next < 1e6) d.next = Math.max(d.next, raw.next);
  } catch (err) { dropped.push('damaged record: ' + (err && err.message)); }
  return { doc: d, dropped, newer: false };
}

// =============================================================================
// Aglit World — creator/objects.js
// Own designs as data (MCP.md 9.1): simple shapes, palette colours, listed behaviours. Checks, counts and expands; draw.js draws.
// Pure: no three.js, no DOM, no G. The server and the test driver use the same file. Nothing here ever runs what a design contains.
// =============================================================================
export const PALETTE = Object.freeze({
  ink: '#2a2440', night: '#0b1030', indigo: '#2a3f7a', violet: '#8a5fe0', lilac: '#c9b8ff', blue: '#3fa7ff', sky: '#7fd8ff', ice: '#e9fbff', teal: '#3fd0c0', mint: '#7af7e0',
  leaf: '#5fc86a', lime: '#d6ff7a', pine: '#256b3a', sage: '#8fae96', butter: '#ffe9a8', gold: '#ffc83a', amber: '#ffb020', ember: '#ff6a3d', red: '#e8432e', clay: '#d9603f', maroon: '#6a3030', rose: '#ff8fb0',
  blush: '#ffb3d1', cream: '#fff1d6', sand: '#e6b07a', oak: '#8a5a3c', walnut: '#5a3f2a', slate: '#5a5a6e', iron: '#3a3a48', white: '#ffffff',
});
/** Triangles draw.js spends on one shape. */
export const SHAPES = Object.freeze({ box: 12, rounded_box: 44, cylinder: 56, cone: 28, sphere: 252, dome: 168, ring: 320, wedge: 8, prism: 24 });
export const FINISHES = ['matte', 'gloss', 'glow', 'clear'];
export const MAX = Object.freeze({ parts: 48, expanded: 96, tris: 5000, clear: 2, reach: 6, does: 3, name: 40, bytes: 4096 });
// behaviours this version can show; the others of MCP.md are refused by name instead of being ignored
export const DOES = Object.freeze({
  spin: { speed: [0.1, 2, 0.5] }, bob: { speed: [0.1, 2, 0.5], amount: [0.02, 0.6, 0.12] }, sway: { speed: [0.1, 2, 0.5], amount: [0.02, 0.6, 0.1] },
  glow_at_night: { strength: [0, 1, 0.8] }, flicker: { strength: [0, 1, 0.5] }, pulse: { strength: [0, 1, 0.5] }, chime: { note: null, instrument: null },
});
const LATER = ['sit', 'toggle', 'sparkle', 'music_box'];
const fin = Number.isFinite, plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v), round3 = (v) => Math.round(v * 1000) / 1000;

/** Text by players and assistants: one line, no control or direction marks, at most `max` characters. */
export function cleanText(v, max = 40) { return typeof v !== 'string' ? '' : [...v.slice(0, 4000).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\ufff0-\uffff]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim(); }
/** The first field that is not in the list, or null. Catches __proto__ and friends, because they are not in any list. */
export const strange = (o, allowed) => Object.keys(o).find((k) => !allowed.includes(k)) ?? null;

const bad = (at, text) => ({ ok: false, at, problem: text });
function vec(v, lo, hi) { return Array.isArray(v) && v.length === 3 && v.every((q) => fin(q) && q >= lo && q <= hi) ? v.map(round3) : null; }
/** { ok, object: a clean copy } or { ok: false, at: 'parts[3].size', problem }. Never throws. */
export function check(raw) {
  if (!plain(raw)) return bad('object', 'A design is an object with a name and parts.');
  const odd = strange(raw, ['name', 'parts', 'solid', 'does']); if (odd !== null) return bad(cleanText(odd), 'There is no such field.');
  if (typeof raw.name !== 'string' || [...raw.name].length > MAX.name) return bad('name', 'A name of 1 to 40 characters is needed.'); const name = cleanText(raw.name, MAX.name); if (!name) return bad('name', 'A name of 1 to 40 characters is needed.');
  if (!Array.isArray(raw.parts) || !raw.parts.length || raw.parts.length > MAX.parts) return bad('parts', 'A design has 1 to 48 parts.');
  const parts = [];
  for (let i = 0; i < raw.parts.length; i++) {
    const p = raw.parts[i], where = 'parts[' + i + ']'; if (!plain(p)) return bad(where, 'A part is an object.'); const o = strange(p, ['shape', 'at', 'size', 'turn', 'color', 'finish', 'repeat', 'around']); if (o !== null) return bad(where + '.' + cleanText(o), 'There is no such field.');
    if (!Object.prototype.hasOwnProperty.call(SHAPES, p.shape)) return bad(where + '.shape', 'Use one of: ' + Object.keys(SHAPES).join(', ') + '.'); if (!Object.prototype.hasOwnProperty.call(PALETTE, p.color)) return bad(where + '.color', 'Use one of: ' + Object.keys(PALETTE).join(', ') + '.');
    const at = vec(p.at, -6, 6), size = vec(p.size, 0.02, 6); if (!at) return bad(where + '.at', 'Three numbers from -6 to 6.'); if (!size) return bad(where + '.size', 'Three numbers from 0.02 to 6.'); const q = { shape: p.shape, at, size, color: p.color };
    if (p.turn !== undefined) { const t = vec(p.turn, -360, 360); if (!t) return bad(where + '.turn', 'Three angles in degrees.'); if (t.some((v) => v)) q.turn = t; }
    if (p.finish !== undefined) { if (!FINISHES.includes(p.finish)) return bad(where + '.finish', 'Use one of: ' + FINISHES.join(', ') + '.'); if (p.finish !== 'matte') q.finish = p.finish; }
    if (p.repeat !== undefined && p.around !== undefined) return bad(where, 'Use repeat or around, not both.');
    if (p.repeat !== undefined) { const r = p.repeat, s = plain(r) && strange(r, ['count', 'step']) === null ? vec(r.step, -6, 6) : null; if (!s || !Number.isInteger(r.count) || r.count < 2 || r.count > 12) return bad(where + '.repeat', 'count 2 to 12 and a step of three numbers.'); q.repeat = { count: r.count, step: s }; }
    if (p.around !== undefined) { const r = p.around; if (!plain(r) || strange(r, ['count']) !== null || !Number.isInteger(r.count) || r.count < 2 || r.count > 16) return bad(where + '.around', 'count 2 to 16.'); q.around = { count: r.count }; }
    parts.push(q);
  }
  const out = { name, parts }; if (raw.solid !== undefined && !['none', 'round', 'box'].includes(raw.solid)) return bad('solid', 'Use none, round or box.'); out.solid = raw.solid || 'none';
  if (raw.does !== undefined) {
    if (!Array.isArray(raw.does) || raw.does.length > MAX.does) return bad('does', 'At most 3 behaviours.'); out.does = [];
    for (let i = 0; i < raw.does.length; i++) {
      const d = raw.does[i], where = 'does[' + i + ']'; if (!plain(d)) return bad(where, 'A behaviour is an object.'); if (LATER.includes(d.type)) return bad(where + '.type', 'This version cannot show "' + d.type + '" yet.'); if (!Object.prototype.hasOwnProperty.call(DOES, d.type)) return bad(where + '.type', 'Use one of: ' + Object.keys(DOES).join(', ') + '.');
      const spec = DOES[d.type], moves = d.type === 'spin' || d.type === 'bob' || d.type === 'sway', odd2 = strange(d, ['type', ...Object.keys(spec), ...(moves ? ['part'] : [])]); if (odd2 !== null) return bad(where + '.' + cleanText(odd2), 'There is no such field.'); const q = { type: d.type };
      for (const k of Object.keys(spec)) { if (d[k] === undefined) continue; if (!spec[k]) { if (typeof d[k] !== 'string' || !/^[A-Za-z0-9#_]{1,16}$/.test(d[k])) return bad(where + '.' + k, 'A short name.'); q[k] = d[k]; } else { if (!fin(d[k]) || d[k] < spec[k][0] || d[k] > spec[k][1]) return bad(where + '.' + k, 'A number from ' + spec[k][0] + ' to ' + spec[k][1] + '.'); q[k] = round3(d[k]); } }
      if (d.part !== undefined) { const l = Array.isArray(d.part) ? d.part : [d.part]; if (!l.length || l.length > MAX.parts || !l.every((n) => Number.isInteger(n) && n >= 0 && n < parts.length)) return bad(where + '.part', 'Numbers of parts, counted from 0.'); q.part = [...new Set(l)]; }
      out.does.push(q);
    }
    if (!out.does.length) delete out.does;
  }
  const f = facts(out); if (f.count > MAX.expanded) return bad('parts', 'With repeats this makes ' + f.count + ' parts; 96 is the most.'); if (f.tris > MAX.tris) return bad('parts', 'This needs ' + f.tris + ' triangles; 5000 is the most. Use fewer rings and spheres.'); if (f.clear > MAX.clear) return bad('parts', 'At most 2 clear parts.');
  if (f.size.some((v) => v > MAX.reach + 0.01)) return bad('parts', 'The whole thing must fit in 6 by 6 by 6 metres.'); if (f.low < -0.15) return bad('parts', 'Nothing may reach under the ground.'); if (JSON.stringify(out).length > MAX.bytes) return bad('object', 'This design is too long. 4 kB is the most.');
  return { ok: true, object: out };
}

const R = Math.PI / 180;
/** Every part once: { shape, x, y, z, w, h, d, rx, ry, rz, color, finish, src: number of the written part }. */
export function expand(o) {
  const out = []; o.parts.forEach((p, src) => {
    const t = p.turn || [0, 0, 0], one = (x, y, z, ry) => out.push({ shape: p.shape, x, y, z, w: p.size[0], h: p.size[1], d: p.size[2], rx: t[0] * R, ry: t[1] * R, rz: t[2] * R, spin: ry, color: p.color, finish: p.finish || 'matte', src });
    if (p.repeat) for (let i = 0; i < p.repeat.count; i++) one(p.at[0] + p.repeat.step[0] * i, p.at[1] + p.repeat.step[1] * i, p.at[2] + p.repeat.step[2] * i, 0);
    else if (p.around) for (let i = 0; i < p.around.count; i++) { const a = i / p.around.count * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); one(p.at[0] * c + p.at[2] * s, p.at[1], p.at[2] * c - p.at[0] * s, a); }
    else one(p.at[0], p.at[1], p.at[2], 0);
  }); return out;
}
const seen = new WeakMap();
/** What the rest of the game needs to know about a clean design: size, collider, light, cost. Kept per object. */
export function facts(o) {
  let f = seen.get(o); if (f) return f; const list = expand(o), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let tris = 0, clear = 0, glow = 0, r = 0, hx = 0, hz = 0;
  for (const p of list) {
    tris += SHAPES[p.shape]; if (p.finish === 'clear') clear++; if (p.finish === 'glow') glow++; const tilt = p.rx || p.rz, m = Math.hypot(p.w, p.h, p.d) / 2, s = Math.abs(Math.sin(p.ry + p.spin)), c = Math.abs(Math.cos(p.ry + p.spin)), ex = tilt ? Math.min(m, (p.w + p.h) / 2) : (p.w * c + p.d * s) / 2, ez = tilt ? Math.min(m, (p.d + p.h) / 2) : (p.d * c + p.w * s) / 2, ey = tilt ? tiltedHalf(p) : p.h / 2;
    const e = [ex, ey, ez], at = [p.x, p.y, p.z]; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], at[k] - e[k]); hi[k] = Math.max(hi[k], at[k] + e[k]); }
    if (p.y - ey < 1.2 && p.y + ey > 0.15 && p.finish !== 'clear') {      // what a walking hero would bump into: neither crowns nor things lying flat
      hx = Math.max(hx, Math.abs(p.x) + ex); hz = Math.max(hz, Math.abs(p.z) + ez); r = Math.max(r, Math.hypot(p.x, p.z) + Math.max(ex, ez) * 0.92); }
  }
  const solid = o.solid || 'none'; f = { count: list.length, tris, clear, low: lo[1], size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]].map(round3), top: hi[1], reach: Math.max(-lo[0], hi[0], -lo[2], hi[2]), light: glow > 0 && !!(o.does || []).some((d) => d.type === 'glow_at_night'), glow: glow > 0,
    r: solid === 'round' ? round3(r) : solid === 'box' ? round3(Math.hypot(hx, hz)) : 0, box: solid === 'box' ? [round3(hx), round3(hz)] : null, wet: true, fixed: false }; seen.set(o, f); return f;
}
/** Half the height of a turned box: exact for boxes, a little generous for round shapes. */
function tiltedHalf(p) { const cx = Math.cos(p.rx), sx = Math.sin(p.rx), cz = Math.cos(p.rz), sz = Math.sin(p.rz), cy = Math.cos(p.ry), sy = Math.sin(p.ry); const round = p.shape === 'sphere' ? 0.62 : p.shape === 'cylinder' || p.shape === 'cone' || p.shape === 'dome' || p.shape === 'ring' ? 0.86 : 1;   // rows of Rx*Ry*Rz, the order draw.js uses
  return (Math.abs(cx * sz + sx * sy * cz) * p.w + Math.abs(cx * cz - sx * sy * sz) * p.h + Math.abs(sx * cy) * p.d) / 2 * round; }

// =============================================================================
// World — link/index.js
// The Creator without an account (LINK.md): the open game tab carries out the tools of tools.js on the player's own world, through
// the checked door of creator/index.js (run, undo) and the slime's own setLook. Calls come over the private link (the game server
// relays them over /link/tab) or from the browser itself (WebMCP, when the browser has it). Only the player's click opens either.
// =============================================================================
import { G, on, emit } from '../core.js';
import { check } from './check.js';
import { NAME, NAMES, EXTRAS, isTool, schemaOf, info } from './tools.js';
import { HOMES, itemByType } from '../worlds/dwamptopia/housing/home/catalog.js';
import { PAINTS, W, D, STEP } from '../worlds/dwamptopia/housing/home/plot.js';
import { CALM, SPAR } from '../buildings/creator/doc.js';
import { DEFAULT_LOOK } from '../pets/look.js';
import * as panel from './panel.js';

const TAB = '/link/tab', TOKEN = 'aglitica.link.token', MAX_OPS = 200, LIST = 40;
let ws = null, state = 'off', token = null, retry = 0, retryT = 0, webmcp = null, closing = false, called = false, lastCall = -1e9;
/** What The Creator changed since the player connected: { id (undo line) | null, label, slime?: look before, undone } */
const changes = [];

const own = () => G.sys.homemade || null, home = () => G.sys.home || null, plot = () => (home() && home().plot) || null;
const q4 = (v) => Math.round(v * 4), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), r1 = (v) => Math.round(v * 10) / 10;
const fail = (text) => ({ text, isError: true }), done = (text, data) => ({ text, data });

// ---------- the connection ----------
export function init() {
  panel.mount({ connect, disconnect, status, undoAll: () => undo({ all: true }, 'hand'), changes: () => changes, webmcp: !!webmcpHost() });
  G.sys.link = { state: linkState, connect, disconnect, status };   // read by creator/lucas.js and tutorial/ (TEAMS.md)
  on('creator:changed', (e) => { const c = e && changes.find((x) => x.id === e.id); if (c) { c.undone = !!e.undone; panel.paint(); } });
  try { token = window.sessionStorage.getItem(TOKEN); } catch (err) { token = null; }
  if (token) { state = 'resuming'; dial(); }
  return true;
}
function dial() {
  clearTimeout(retryT); closing = false;
  try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + TAB); } catch (err) { return lost(); }
  const me = ws;
  me.onopen = () => { retry = 0; me.send(JSON.stringify(token && state !== 'opening' ? { t: 'resume', token } : { t: 'open' })); };
  me.onmessage = (ev) => { if (me === ws) hear(ev.data); };
  me.onclose = () => { if (me === ws) { ws = null; lost(); } };
  me.onerror = () => {};
}
function lost() {
  if (closing || state === 'off') return;
  if (!token) { set('off', 'The server could not be reached.'); return; }
  state = 'resuming'; panel.paint(); retryT = setTimeout(dial, Math.min(30000, 1000 * 2 ** retry++));   // the link waits 30 minutes for the tab
}
function hear(raw) {
  let m; try { m = JSON.parse(raw); } catch (err) { return; } if (!m || typeof m.t !== 'string') return;
  if (m.t === 'opened' && typeof m.key === 'string' && typeof m.token === 'string' && typeof m.path === 'string') {
    keepToken(m.token); state = 'on'; called = false; startWebMCP(); panel.showOnce(location.origin + m.path); m.key = m.path = null; told(); return;
  }
  if (m.t === 'resumed') { state = 'on'; startWebMCP(); panel.paint(); told(); return; }
  if (m.t === 'gone') { keepToken(null); set('off', 'The link had ended. Make a new one to connect again.'); return; }
  if (m.t === 'refused') { keepToken(null); set('off', typeof m.why === 'string' ? m.why : 'The server refused a new link.'); return; }
  if (m.t === 'closed') { keepToken(null); set('off', typeof m.why === 'string' ? m.why : 'The Creator was disconnected.'); return; }
  if (m.t === 'call' && Number.isInteger(m.id)) {
    const r = perform(m.name, m.args);
    if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'done', id: m.id, result: { text: String(r.text).slice(0, 4000), data: r.data, isError: !!r.isError } }));
  }
}
function keepToken(t) { token = t; try { if (t) window.sessionStorage.setItem(TOKEN, t); else window.sessionStorage.removeItem(TOKEN); } catch (err) { /* private mode: the link lives as long as the socket */ } }
function set(s, note) { state = s; if (s === 'off') { called = false; stopWebMCP(); closing = true; if (ws) { try { ws.close(); } catch (err) { /* already closed */ } ws = null; } } panel.paint(note); told(); }
function told() { try { emit('link:changed', linkState()); } catch (err) { /* a listener failed; the link goes on */ } }
/** The player's click: a fresh link (any old one dies on the server). */
function connect() { if (ws && ws.readyState === 1) { state = 'opening'; ws.send(JSON.stringify({ t: 'open' })); return; } state = 'opening'; token = null; dial(); panel.paint(); }
function disconnect() { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'close' })); keepToken(null); set('off', 'Disconnected. The link no longer works.'); }
export const status = () => ({ state, changes: changes.length, webmcp: !!webmcp });
/** The plain state for other modules: open = a link exists, connected = an assistant has used it, busy = a call in the last moment. */
export function linkState() {
  const open = state === 'on';
  return { open, connected: open && called, name: '', busy: open && performance.now() - lastCall < 1500 };
}

// ---------- WebMCP: the same tools, offered to the browser's own assistant while connected ----------
function webmcpHost() { const t = typeof window !== 'undefined' && (window.toolManager || (navigator && navigator.modelContext)); return t && typeof t.registerTool === 'function' ? t : null; }
function startWebMCP() {
  const host = webmcpHost(); if (!host || webmcp) return; webmcp = new AbortController();
  for (const name of NAMES) {
    const t = info(name);
    try {
      host.registerTool({ name: NAME + '_' + name, naturalLanguageProperties: { description: t.description, inputSchema: schemaOf(name) },
        async execute(args) { const r = perform(name, args); return { content: [{ type: 'text', text: r.text }], isError: !!r.isError }; } }, { signal: webmcp.signal });
    } catch (err) { console.warn('[link] the browser refused a tool:', name); }
  }
}
function stopWebMCP() { if (webmcp) { webmcp.abort(); webmcp = null; } }

// ---------- carrying out one call ----------
/** One tool call, checked again here. Always answers { text, data?, isError? }; never throws. */
export function perform(name, args) {
  if (state !== 'on') return fail('The Creator is not connected.');
  lastCall = performance.now(); if (!called) { called = true; told(); }
  if (!isTool(name)) return fail('There is no tool called that.');
  const a = args === undefined || args === null ? {} : args, bad = check(schemaOf(name), a);
  if (bad) return fail(bad);
  try { const r = TOOLS[name](a); if (!r.isError && !info(name).readOnly) panel.paint(); return r; } catch (err) { console.error('[link] a tool failed:', name, err); return fail('That could not be done. Nothing was changed.'); }
}
function change(label, ops, fallback) {
  const m = own(); if (!m) return fail('Your own world is not open in this game.');
  if (!ops.length) return fail('There was nothing to change.'); if (ops.length > MAX_OPS) return fail('That is too much for one change: ' + ops.length + ' parts, ' + MAX_OPS + ' at most. Try it in parts.');
  const text = (label || fallback).slice(0, 60), r = m.run({ label: text, by: 'creator', ops });
  if (!r.ok) return fail('Refused: ' + r.reason + (Number.isInteger(r.at) && ops.length > 1 ? ' (part ' + (r.at + 1) + ' of ' + ops.length + ')' : ''));
  changes.push({ id: r.id, label: text, undone: false }); panel.flash(text);
  let out = 'Done: ' + text + '.'; if (r.lost) out += ' ' + r.lost + ' thing' + (r.lost > 1 ? 's' : '') + ' gave way.'; if (r.code && r.reason) out += ' ' + r.reason;
  if (r.made && r.made.length) out += ' New numbers: ' + r.made.join(', ') + '.';
  return done(out, { change: r.id, made: r.made || [], rev: plot() ? plot().rev : null });
}
const inLot = (x, z) => x >= 0 && x <= W && z >= 0 && z <= D;
function designIdOf(type) { const m = own(); if (!m) return null; for (const [id, d] of Object.entries(m.doc.designs)) if (10000 + d.n === type) return id; return null; }
function itemLabel(q) { if (q[0] >= 10000) return 'my:' + (designIdOf(q[0]) || 'lost'); const e = itemByType(q[0]); return e ? 'item:' + e.id : 'unknown'; }
function staleRev(rev) { const p = plot(); return p && p.rev !== rev ? fail('The world changed since you listed it (revision now ' + p.rev + '). List it again.') : null; }

const TOOLS = {
  get_world() {
    const m = own(), h = home(), p = plot(); if (!m || !p) return fail('Your own world is not open in this game.');
    const s = m.status(), mood = m.doc.mood, b = m.budget();
    const data = { lot: { width: W, depth: D, gate: { x: 42, z: 0 } }, canChange: !!(h.canEdit() && !s.newer), inside: !!s.inside, rev: p.rev, houses: p.houses.length, things: p.items.length, creatures: m.doc.creatures.length, designs: Object.keys(m.doc.designs).length, mood: { hour: mood.hour, weather: mood.weather }, budget: b };
    const text = 'Lot ' + W + ' x ' + D + ' m, gate at x 42 z 0. ' + (data.canChange ? 'It can be changed now.' : 'It cannot be changed right now.') + ' Houses ' + data.houses + '/4, things ' + data.things + ', creatures ' + data.creatures + '/24, designs ' + data.designs + '/40. Mood: ' + (mood.hour === null ? 'world hour' : 'hour ' + mood.hour) + ', ' + (mood.weather || 'world weather') + '. Revision ' + p.rev + '.';
    return done(text, data);
  },
  get_map({ cell = 4 }) {
    const p = plot(); if (!p) return fail('Your own world is not open in this game.');
    const rows = [];
    for (let z = cell / 2; z < D; z += cell) {
      let row = '';
      for (let x = cell / 2; x < W; x += cell) {
        const c = p.cellAt(x, z);
        if (p.inHouse(x, z)) row += 'H'; else if (p.waterAt(x, z) > 0) row += '~'; else if (c >= 0 && (p.cell[c] & 0x0f)) row += '='; else { const hgt = Math.round(p.heightAt(x, z)); row += hgt < 0 ? '-' : String(clamp(hgt, 0, 9)); }
      }
      rows.push(row);
    }
    return done('Each character is ' + cell + ' m; top row is the gate side (z 0), left is x 0. Digits: height in metres.\n' + rows.join('\n'), { cell, rows });
  },
  list_placed({ what = 'all', near, limit = LIST }) {
    const m = own(), p = plot(); if (!m || !p) return fail('Your own world is not open in this game.');
    const close = (x, z) => !near || Math.hypot(x - near.x, z - near.z) <= near.r, lines = [], data = { rev: p.rev };
    if (what === 'all' || what === 'things') {
      data.things = []; p.items.forEach((q, n) => { const x = q[1] / 4, z = q[2] / 4; if (close(x, z) && data.things.length < limit) data.things.push({ ref: 'thing:' + n, id: itemLabel(q), x, z, turn: q[3], tint: q[4], size: (q[6] || 4) / 4 }); });
      lines.push('Things (' + p.items.length + ', revision ' + p.rev + '):'); for (const t of data.things) lines.push(t.ref + ' ' + t.id + ' at ' + t.x + ',' + t.z + (t.turn ? ' turn ' + t.turn : '') + (t.size !== 1 ? ' size ' + t.size : ''));
      if (data.things.length < p.items.length) lines.push('(' + (p.items.length - data.things.length) + ' more; use near or limit)');
    }
    if (what === 'all' || what === 'houses') { data.houses = p.houses.map((h) => ({ house: h.i, x: h.x, z: h.z, facing: h.q, width: h.w, depth: h.d, storeys: h.s })); lines.push('Houses: ' + (data.houses.map((h) => h.house + ' at ' + h.x + ',' + h.z + ' ' + h.width + 'x' + h.depth + (h.storeys > 1 ? ' two storeys' : '')).join('; ') || 'none')); }
    if (what === 'all' || what === 'creatures') { data.creatures = m.doc.creatures.filter((c) => close(c[2] / 4, c[3] / 4)).map((c) => ({ n: c[0], kind: c[1], x: c[2] / 4, z: c[3] / 4, manner: c[4] === SPAR ? 'spar' : 'calm', size: c[5] / 4, name: c[7] || '' })); lines.push('Creatures: ' + (data.creatures.map((c) => c.n + ' ' + c.kind + (c.name ? ' "' + c.name + '"' : '') + ' at ' + c.x + ',' + c.z).join('; ') || 'none')); }
    if (what === 'all' || what === 'designs') { data.designs = Object.entries(m.doc.designs).map(([id, d]) => ({ id, place: 'my:' + id, parts: d.object && d.object.parts ? d.object.parts.length : 0 })); lines.push('Own designs: ' + (data.designs.map((d) => d.place).join(', ') || 'none')); }
    return done(lines.join('\n'), data);
  },
  search_patterns({ words = '', limit = 20 }) {
    const m = own(); if (!m) return fail('Your own world is not open in this game.');
    const l = (words.trim() ? m.search(words) : m.entries()).slice(0, limit).map((e) => ({ id: e.id, name: e.name, kind: e.kind }));
    return done(l.length ? l.map((e) => e.id + ' ' + e.name).join('\n') : 'Nothing found. Try other words.', { found: l });
  },
  shape_land({ label, steps }) {
    const p = plot(); if (!p) return fail('Your own world is not open in this game.'); const ops = [];
    for (const s of steps) {
      const r = s.r || 3, x = s.x, z = s.z;
      if (s.do === 'raise' || s.do === 'lower') { const n = s.amount || 2; for (let i = 0; i < n; i++) ops.push({ t: 'lift', x, z, r, n: i, s: s.do === 'raise' ? 1 : -1 }); }
      else if (s.do === 'flatten') { const h = s.height !== undefined ? s.height : p.heightAt(x, z); ops.push({ t: 'shelf', x, z, r, h: Math.round(h / STEP) * STEP }); }
      else if (s.do === 'smooth') ops.push({ t: 'ease', x, z, r });
      else if (s.do === 'slope') { if (s.to_x === undefined || s.to_z === undefined) return fail('A slope needs to_x and to_z.'); ops.push({ t: 'slope', a: [x, z], b: [s.to_x, s.to_z], w: clamp(s.width || 2, 2, 4) }); }
      else if (s.do === 'path') {
        const p_ = PAINTS.indexOf(s.paint || 'earth'), w = clamp(s.width || 1, 1, 3), tx = s.to_x === undefined ? x : s.to_x, tz = s.to_z === undefined ? z : s.to_z, n = Math.max(1, Math.ceil(Math.hypot(tx - x, tz - z)));
        for (let i = 0; i <= n; i++) ops.push({ t: 'trail', x: x + (tx - x) * i / n, z: z + (tz - z) * i / n, r: w, p: p_ });
      }
      else if (s.do === 'natural') ops.push({ t: 'natural', x, z, r, all: !!s.with_things });
      else if (s.do === 'tidy') ops.push({ t: 'tidy', x, z, r });
    }
    return change(label, ops, 'shaped the land');
  },
  draw_water({ label, pond, brook }) {
    if (!pond === !brook) return fail('Give a pond or a brook, one of them.');
    if (pond) return change(label, [{ t: 'pool', x: pond.x, z: pond.z, r: pond.r, ...(pond.level !== undefined ? { h: pond.level } : {}) }], 'drew a pond');
    if (brook.points.some(([x, z]) => !inLot(x, z))) return fail('A brook point lies outside the lot (x 0 to 60, z 0 to 72).');
    return change(label, [{ t: 'brook', pts: brook.points, w: brook.width || 2 }], 'drew a brook');
  },
  place_things({ label, things }) {
    const m = own(); if (!m) return fail('Your own world is not open in this game.'); const all = m.entries(), ops = [];
    for (const t of things) {
      const e = all.find((q) => q.id === t.id); if (!e) return fail('Nothing in the catalogue is called ' + t.id + '. Use search_patterns.');
      let size4 = q4(t.size || 1); if (e.kind === 'creature') size4 = clamp(size4, 3, 6);
      ops.push(...m.opsFor(e, q4(t.x), q4(t.z), { rot: t.turn || 0, size4 }));
    }
    return change(label, ops, 'placed ' + things.length + (things.length > 1 ? ' things' : ' thing'));
  },
  change_things({ label, rev, things }) {
    const p = plot(); if (!p) return fail('Your own world is not open in this game.'); const stale = staleRev(rev); if (stale) return stale; const set = [];
    for (const t of things) {
      const n = +t.ref.slice(6), q = p.items[n]; if (!q) return fail(t.ref + ' is not there.'); const v = q.slice();
      if (t.x !== undefined || t.z !== undefined) { v[1] = q4(t.x !== undefined ? t.x : q[1] / 4); v[2] = q4(t.z !== undefined ? t.z : q[2] / 4); const h = p.inHouse(v[1] / 4, v[2] / 4); v[5] = h ? h.i : 0; }
      if (t.turn !== undefined) v[3] = t.turn; if (t.tint !== undefined) v[4] = t.tint; if (t.size !== undefined) { while (v.length < 7) v.push(4); v[6] = q4(t.size); }
      set.push([n, v]);
    }
    return change(label, [{ t: 'items', set }], 'moved ' + things.length + (things.length > 1 ? ' things' : ' thing'));
  },
  remove_things({ label, rev, refs }) {
    const p = plot(); if (!p) return fail('Your own world is not open in this game.'); const stale = staleRev(rev); if (stale) return stale;
    const del = [...new Set(refs.map((r) => +r.slice(6)))]; for (const n of del) if (!p.items[n]) return fail('thing:' + n + ' is not there.');
    return change(label, [{ t: 'items', del }], 'removed ' + del.length + (del.length > 1 ? ' things' : ' thing'));
  },
  save_house(a) {
    const p = plot(); if (!p) return fail('Your own world is not open in this game.');
    const v = {}; if (a.preset) Object.assign(v, HOMES.find((h) => h.id === a.preset).v);
    for (const [k, to] of [['width', 'w'], ['depth', 'd'], ['storeys', 's'], ['wall', 'wall'], ['roof', 'roof'], ['floor', 'floor'], ['paper', 'paper'], ['windows', 'bays'], ['x', 'x'], ['z', 'z'], ['facing', 'q']]) if (a[k] !== undefined) v[to] = a[k];
    if (a.extras) v.add = a.extras.reduce((s, e) => s | (1 << EXTRAS.indexOf(e)), 0);
    if (a.action === 'add') {
      if (a.x === undefined || a.z === undefined) return fail('A new house needs x and z.');
      return change(a.label, [{ t: 'house', a: 'put', v: { ...HOMES[0].v, ...v, q: v.q || 0 } }], 'built a house');
    }
    if (a.house === undefined) return fail('Say which house (its number from list_placed).'); if (!p.houses.some((h) => h.i === a.house)) return fail('There is no house ' + a.house + '.');
    if (a.action === 'remove') return change(a.label, [{ t: 'house', a: 'del', i: a.house }], 'took down a house');
    if (!Object.keys(v).length) return fail('Say what to change about the house.');
    return change(a.label, [{ t: 'house', a: 'set', i: a.house, v }], 'changed a house');
  },
  spawn_creatures({ label, action, creatures }) {
    const m = own(); if (!m) return fail('Your own world is not open in this game.'); const ops = [];
    for (const c of creatures) {
      if (action === 'add') {
        if (!c.kind || c.x === undefined || c.z === undefined) return fail('A new creature needs kind, x and z.');
        const v = [0, c.kind, q4(c.x), q4(c.z), c.manner === 'spar' ? SPAR : CALM, clamp(q4(c.size || 1), 3, 6), c.turn || 0]; if (c.name) v.push(c.name); ops.push({ t: 'creature', a: 'put', v });
      } else {
        if (c.n === undefined) return fail('Say which creature (its number from list_placed).');
        if (action === 'remove') { ops.push({ t: 'creature', a: 'del', n: c.n }); continue; }
        const v = {}; if (c.x !== undefined) v.x4 = q4(c.x); if (c.z !== undefined) v.z4 = q4(c.z); if (c.manner) v.manner = c.manner === 'spar' ? SPAR : CALM; if (c.size !== undefined) v.size4 = clamp(q4(c.size), 3, 6); if (c.turn !== undefined) v.turn = c.turn; if (c.name !== undefined) v.name = c.name;
        ops.push({ t: 'creature', a: 'set', n: c.n, v });
      }
    }
    return change(label, ops, action === 'add' ? 'brought creatures' : action === 'remove' ? 'sent creatures home' : 'changed creatures');
  },
  save_object_design({ label, id, remove, replace, design }) {
    if (remove) return change(label, [{ t: 'design', a: 'del', id }], 'deleted design ' + id);
    if (!design) return fail('Give the design, or remove: true.');
    return change(label, [{ t: 'design', a: 'put', id, v: design, ...(replace ? { replace: true } : {}) }], 'saved design ' + id);
  },
  set_mood({ label, hour, weather, follow_world }) {
    if (follow_world) return change(label, [{ t: 'mood', v: { hour: null, weather: null } }], 'mood follows the world');
    if (hour === undefined && weather === undefined) return fail('Give an hour, a weather, or follow_world.');
    return change(label, [{ t: 'mood', v: { ...(hour !== undefined ? { hour } : {}), ...(weather !== undefined ? { weather } : {}) } }], 'set the mood');
  },
  set_look({ label, who, reset, slime, hero }) {
    if (who === 'slime') {
      const pet = G.sys.pet; if (!pet || typeof pet.setLook !== 'function') return fail('The slime is not here right now.');
      if (!reset && !slime) return fail('Give the slime fields, or reset: true.');
      const before = pet.getLook(), after = pet.setLook(reset ? { ...DEFAULT_LOOK } : { ...before, ...slime }), text = (label || 'changed the slime').slice(0, 60);
      changes.push({ id: null, label: text, slime: before, undone: false }); panel.flash(text);
      return done('Done: ' + text + '. The slime is now ' + after.name + '.', { look: after });
    }
    if (!reset && !hero) return fail('Give the hero fields, or reset: true.');
    let v = null; if (!reset) { v = {}; for (const [k, val] of Object.entries(hero)) if (k !== 'worn') v[k] = val; if (hero.worn) v.worn = hero.worn.map((w) => ({ design: w.design, at: w.at, size4: q4(w.size || 1) })); }
    return change(label, [{ t: 'look', hero: who, v }], 'changed ' + who + '\'s look');
  },
  list_changes() {
    if (!changes.length) return done('The Creator has changed nothing yet.', { changes: [] });
    return done(changes.map((c, i) => (i + 1) + '. ' + c.label + (c.undone ? ' (undone)' : '')).join('\n'), { changes: changes.map((c) => ({ label: c.label, undone: c.undone })) });
  },
  undo(a) { return undo(a, 'creator'); },
};

/** Undo The Creator's newest change, or all of them. A change the player built on later is left alone. */
function undo({ all = false } = {}, by = 'creator') {
  const m = own(); let n = 0, why = '';
  for (;;) {
    const c = [...changes].reverse().find((x) => !x.undone); if (!c) break;
    if (c.slime) { const pet = G.sys.pet; if (!pet) { why = 'The slime is not here right now.'; break; } pet.setLook(c.slime); c.undone = true; n++; }
    else {
      const top = m && m.history().slice(-1)[0];
      if (!top || top.id !== c.id) { why = m && m.history().some((e) => e.id === c.id) ? 'The player changed the world after "' + c.label + '". Undo that in the game first.' : '"' + c.label + '" is too far back to undo.'; break; }
      if (!m.undo()) { why = 'The world cannot be changed right now.'; break; } c.undone = true; n++;
    }
    if (!all) break;
  }
  panel.paint(); if (n) panel.flash(n === 1 ? 'Undid one change' : 'Undid ' + n + ' changes');
  if (!n) return fail(why || 'There is nothing of The Creator\'s to undo.');
  return done('Undid ' + n + (n > 1 ? ' changes.' : ' change.') + (why ? ' Stopped: ' + why : ''), { undone: n, by });
}

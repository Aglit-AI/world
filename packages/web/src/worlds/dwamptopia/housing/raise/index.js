// =============================================================================
// World: raise/index.js
// Quick building (RAISE.md): one key, four pieces, a see-through preview that snaps ahead of the hero. Alone and at home a referee here
// answers; in a shared world the same words go to the server (server/raise.mjs). A piece one puts up stands at once and is taken back
// if the referee says no, so that one can run up one's own ramps on a slow line.
//   init(ctx) once · input(dt) right after input.update · update(dt) after the hero moved
// Pieces live in one grid here, named by where they come from: 's12' server, 'l3' alone, 'h5' at home, 'p7' not answered yet.
// =============================================================================
import { G, on, emit, heightAt, itemCount, removeItem, HOME_LOT } from '../../../../core.js';
import { mayBuild, mayDestroy } from '../../../../net/editors.js';
import { setRaisedColliders } from '../../geography/world.js';
import { addSource } from '../../../../mechanics/climb/index.js';
import { requestPointerLock } from '../../../../mechanics/controls/input.js';
import { createSolids } from '../../../../mechanics/climb/solids.js';
import { sourceOf } from '../../equipment/gearsource.js';
import { topButton } from '../../../../buildings/construction/ui.js';
import { C3, DIR, FLOOR, H, LIMIT, MATS, NAMES, RAMP, RIDGE, EAVE, ROOF, S, UP, WALL, WHY, atLot, centre, footprint, readRow, rowOf, safeRow, strength } from './rules.js';
import { Referee } from './referee.js';
import { Stand, Ghost } from './look.js';
import { sound } from './sound.js';
import * as ui from './ui.js';

const full = () => MATS.map((t) => LIMIT.stock * t.share), P = G.player, now = () => performance.now(), me = { slot: 0, x: 0, y: 0, z: 0, here: true, dead: false }, KEY = 'KeyU';
const view = new Referee({ tell() {}, cast() {} }, { ground: heightAt, free: true }), grid = view.grid, solids = createSolids([grid]), pending = new Map();
let ctx = null, stand = null, ghost = null, playing = false, active = false, kind = WALL, turn = 0, goal = null, mat = 0, hole = null, wood = { s: full(), l: full(), h: full() }, coolT = 0, held = false, nonce = 0, folk = [], wasLive = false, guest = false, button = null, ramp = null, rampT = 0, saveT = 0, others = [], hintT = 0, lookT = 0, seenP = null, lastNo = '', due = 0, down = false, hit = false;
const net = () => (G.sys.net && G.sys.net.live ? G.sys.net : null), toast = (text, kind_ = 'info') => emit('toast', { text, kind: kind_ });
const puff = (x, y, z, n = 6) => { const f = G.sys.fx; if (f && f.spawn) f.spawn('dust', { x, y, z, count: n, color: '#e9c48c', scale: 1.1 }); };

/** At home: the gate, the houses with room round them, water and furniture stay free. */
function homeKept(q, x, z) {
  const h = G.sys.home, plot = h && h.plot; if (Math.hypot(x + 6, z - HOME_LOT.z0) < 7) return true; if (!plot || !plot.inHouse) return false;
  if (plot.inHouse(x - HOME_LOT.x0, z - HOME_LOT.z0, 4) || h.waterAt(x, z) > 0) return true; const a = q.k === WALL && q.r ? 0.3 : S / 2, b = q.k === WALL && !q.r ? 0.3 : S / 2;
  return (plot.items || []).some((o) => Math.abs(HOME_LOT.x0 + o[1] / 4 - x) < a && Math.abs(HOME_LOT.z0 + o[2] / 4 - z) < b);
}
// ---- the two referees of this browser: the homestead's, which keeps for good, and the one for playing alone --------------------------
const local = (src, opt) => { const r = new Referee({ tell: (p, m) => hear(src, m), cast: (m, but) => { if (but !== me) hear(src, m); } }, { ground: heightAt, ...opt }); r.players = () => [me]; return r; };
const judges = {
  l: local('l', { land: (p, q) => { const [x, , z] = centre(q); return atLot(x, z, 3) ? 'home' : ''; } }),
  h: local('h', { free: true, keeps: () => true, changed: () => { saveT = 0.5; }, land: (p, q) => { const [x, , z] = centre(q); return guest || !atLot(x, z, -1) ? 'home' : homeKept(q, x, z) ? 'kept' : ''; } }),
};
const srcOf = (q) => { const [x, , z] = centre(q); return atLot(x, z, 1) ? 'h' : net() ? 's' : 'l'; };
const canRemove = p => p.src === 's' && net()?.world ? mayDestroy() : p.o === -1 || p.o === (p.src === 's' ? net()?.you : 0);
/** What the bag has of material m that is not spoken for: pieces on their way, and accepted ones that are collected in a moment (due). */
function inBag(m) { if (!MATS[m].item) return 0; let n = itemCount(MATS[m].item) - due; for (const q of pending.values()) if (q.m === m) n -= q.bag; return Math.max(0, n); }
const has = (src, m) => Math.max(0, Math.floor(wood[src][m])) + inBag(m), short = (src, m, n) => (src === 'h' ? 0 : Math.max(0, n - Math.max(0, Math.floor(wood[src][m])))), pays = (src, m, n) => short(src, m, n) <= inBag(m);
const whyNot = (w, m = mat) => (w === 'stock' ? 'Not enough ' + MATS[m].name.toLowerCase() + '. ' + (MATS[m].item ? sourceOf(MATS[m].item) : 'It comes back slowly.') : WHY[w]);
function send(src, m) { if (src === 's') { const n = net(); if (n) n.rs(m); } else judges[src].hear(me, m, now()); }

// ---- what the referees say ---------------------------------------------------------------------------------------------------------
function gridPut(src, row, rise) { const p = readRow(row, now()); p.num = p.id; p.src = src; p.id = src + p.num; if (grid.all.has(p.id)) { grid.remove(p.id); stand.drop(p.id, 0, true); rise = false; } grid.add(p); if (stand) stand.add(p.id, p, rise); return p; }
function gridCut(id, wait, quiet) { const p = grid.remove(id); if (!p) return; stand.drop(id, wait, quiet); if (!quiet) emit('raise:gone', { id, x: centre(p)[0], y: p.y / 4, z: centre(p)[2] }); return p; }
function wipe(src) { for (const id of [...grid.all.keys()]) if (id[0] === src || (src === 's' && id[0] === 'p')) gridCut(id, 0, true); if (src === 's') pending.clear(); }
function takeBack(n) { const q = pending.get(n); if (!q) return; pending.delete(n); if (q.src !== 'h') wood[q.src][q.m] += MATS[q.m].cost - q.bag; gridCut('p' + n, 0, true); }
const HEAR = {
  all(src, m) { if (!m.more) wipe(src); for (const r of m.l) gridPut(src, r, false); },
  is(src, m) {
    if (Array.isArray(m.w)) wood[src] = m.w; if (m.b > 0) due += m.b;
    for (const r of m.l) {
      if (m.n && pending.has(m.n)) { pending.delete(m.n); grid.remove('p' + m.n); const p = readRow(r, now()); p.num = p.id; p.src = src; p.id = src + p.num; grid.add(p); if (!stand.rename('p' + m.n, p.id, p)) stand.add(p.id, p, false); continue; }
      const was = grid.all.has(src + r[0]), p = gridPut(src, r, true), [x, y, z] = centre(p); if (was) { stand.shake(p.id); sound('cut', x, z, 0.6); puff(x, y + 1, z, 3); } else if (m.l.length < 4) { sound('up', x, z, 0.4); puff(x, y + 0.1, z, 4); }
    }
  },
  gone(src, m) {
    let loud = 0; const quiet = m.why === 'swap';
    for (const [i, n] of m.l) { const p = gridCut(src + i, n * 0.11, quiet); if (!p || quiet) continue; const [x, y, z] = centre(p); if (loud < 6 && (n === 0 || loud * 2 <= n)) { loud++; setTimeout(() => { sound(m.why === 'off' && n === 0 ? 'off' : 'crash', x, z, 0.5); puff(x, y + 0.6, z, 10); }, n * 110); } }
  },
  hurt(src, m) { const p = grid.all.get(src + m.i); if (!p) return; const better = m.h < p.hurt; p.hurt = m.h; stand.shake(p.id); const [x, y, z] = centre(p); if (better) { sound('mend', x, z, 0.6); return; } sound('knock', x, z, 0.6); puff(x, y + 1.2, z, 5); },
  left(src, m) { for (const p of grid.all.values()) if (p.src === src && p.o === m.p) p.o = -1; },
  wood(src, m) { if (Array.isArray(m.w)) wood[src] = m.w; },
  paid(src, m) { for (const [id, n] of m.l) { due = Math.max(0, due - n); const k = Math.min(n, itemCount(id)); if (k > 0) removeItem(id, k); } },
  no(src, m) { lastNo = m.why; const q = pending.get(m.n) || grid.all.get(src + m.i); if (m.n) takeBack(m.n); if (active && WHY[m.why]) { toast(whyNot(m.why, q ? q.m : mat), 'warn'); sound('no', P.pos.x, P.pos.z, 0.5); } },
};
function hear(src, m) { if (stand && playing && typeof m.a === 'string' && Object.hasOwn(HEAR, m.a)) HEAR[m.a](src, m); }

// ---- the save: only the homestead's pieces ------------------------------------------------------------------------------------------
function save() { if (!playing || guest) return; const t = now(); G.world.raise = { home: [...judges.h.grid.all.values()].map((p) => rowOf(p, t)) }; emit('save:request'); }
function showHome() { wipe('h'); if (!guest) judges.h.welcome(me, now()); }
function start() {
  playing = true; due = 0; for (const k of ['s', 'l', 'h']) wipe(k); pending.clear(); for (const k in judges) { const j = judges[k]; j.bills.clear(); j.grid.clear(); j.count.clear(); j.stock.clear(); } const kept = G.world.raise && Array.isArray(G.world.raise.home) ? G.world.raise.home : [];
  const list = kept.slice(0, LIMIT.mine).map((r) => safeRow(r, now())).filter(Boolean); for (const p of list) p.o = 0; judges.h.restore(list); showHome(); saveT = 0;
}

// ---- where the next piece goes --------------------------------------------------------------------------------------------------------
const cellAt = (x, z) => [Math.floor(x / S), Math.floor(z / S)];
const make = (k, i, j, y, r) => ({ id: 0, k, i, j, y, r: k === FLOOR ? 0 : k === RAMP ? r : r & 1, m: mat, o: -1, cut: 0, fl: 0, hurt: 0, at: 0 });
/** A wall on side d of cell (i, j). */
const side = (i, j, d, y) => (d === 0 ? make(WALL, i, j + 1, y, 0) : d === 1 ? make(WALL, i + 1, j, y, 1) : d === 2 ? make(WALL, i, j, y, 0) : make(WALL, i, j, y, 1));
/** The storey under the hero's feet in the building beside them, or null when nothing stands near. */
function level(i, j) {
  const f = P.pos.y * 4; let best = null, bd = 1e9;
  for (const q of grid.round(i, j, 1)) { if (Math.abs(q.y - f) > 26) continue; const [x, y, z] = centre(q), d = Math.hypot(x - P.pos.x, z - P.pos.z) + Math.abs(y - P.pos.y) * 0.5; if (d < bd) { bd = d; best = q; } }
  return best ? best.y + UP * Math.round((f - best.y) / UP) : null;
}
/** The foot of a piece that starts on open ground. */
function onGround(q) { const g = footprint(q).map(([x, z]) => heightAt(x, z)); q.y = q.k === WALL ? Math.floor(Math.min(...g) * 4) : q.k === RAMP ? Math.round(g[0] * 4) : Math.ceil(Math.max(...g) * 4 - 0.3); return q; }
function choices() {
  const p = P.pos, yaw = G.cam.yaw, d = ((Math.round(yaw / (Math.PI / 2)) % 4) + 4) % 4, [dx, dz] = DIR[d], t = (d + turn) % 4, up = G.cam.fy > 0.1, down = G.cam.fy < -0.66, out = [];
  const R = ramp && ramp.r === d ? ramp : null, [i, j] = cellAt(p.x + dx * 0.3, p.z + dz * 0.3), base = level(i, j), I = i + dx, J = j + dz;
  const add = (q, lift = 0) => { if (base === null) { onGround(q).y += lift; out.push(q); return; } q.y = base + lift; out.push(q); if (!lift) { const g = onGround({ ...q }); if (Math.abs(g.y / 4 - p.y) < 3) out.push(g); } };
  if (kind === RAMP) { if (R && !turn) out.push(make(RAMP, R.i + dx, R.j + dz, R.y + UP, d)); else add(make(RAMP, I, J, 0, t), up && base !== null ? UP : 0); }
  else if (kind === FLOOR) { if (R) out.push(make(FLOOR, R.i + dx, R.j + dz, R.y + UP, 0)); for (const [a, b] of up || down ? [[i, j], [I, J]] : [[I, J], [i, j], [I + dx, J + dz]]) add(make(FLOOR, a, b, 0, 0), up ? UP : 0); }
  else if (kind === ROOF) { const room = base !== null && [0, 1, 2, 3].filter((n) => grid.taken(side(i, j, n, base))).length > 1;      // among walls: over one's own head
    if (R) out.push(make(ROOF, R.i + dx, R.j + dz, R.y + UP, t)); for (const [a, b] of up || room ? [[i, j], [I, J]] : [[I, J], [i, j]]) add(make(ROOF, a, b, 0, t), UP); add(make(ROOF, I, J, 0, t)); }
  else if (R && !turn) { out.push(side(R.i, R.j, d, R.y), side(R.i + dx, R.j + dz, d, R.y + UP)); }
  else { const [a, b] = cellAt(p.x + dx * 0.75, p.z + dz * 0.75), l = up ? [UP, 2 * UP, 0] : [0, UP]; for (const n of l) add(side(a, b, t, 0), n); add(side(a + dx, b + dz, t, 0)); }
  return out;
}
function look() {
  const list = choices(); let first = null;
  for (let n = 0; n < list.length; n++) { const q = list[n], why = view.refuse(me, q, now()) || judges[srcOf(q) === 'h' ? 'h' : 'l'].land(me, q); if (!why) return { q, why: pays(srcOf(q), mat, MATS[mat].cost) ? '' : 'stock', n }; if (!first) first = { q, why, n }; }
  return first;
}
function place(g) {
  if (srcOf(g.q) === 's' && !mayBuild()) { if (coolT <= 0) toast('Only editors may build here.', 'warn'); coolT = 1; return; }
  const q = g.q, src = srcOf(q), n = ++nonce, p = { ...q, id: 'p' + n, src: 'p', o: -2, at: now() }, [x, y, z] = centre(q);
  const bag = short(src, mat, MATS[mat].cost), b = inBag(mat) > 0 ? { b: 1 } : {}; pending.set(n, { t: 4, bag, src, m: mat }); grid.add(p); stand.add(p.id, p, true); sound('up', x, z, 0.7); puff(x, y + 0.1, z, 5); if (src !== 'h') wood[src][mat] -= MATS[mat].cost - bag;
  send(src, { a: 'put', k: q.k, i: q.i, j: q.j, y: q.y, r: q.r, m: q.m, n, ...b }); coolT = 0.1;
}
/** The piece the camera looks at, past the hero. */
function aimed() {
  const c = G.cam, from = Math.max(0.5, Math.hypot(c.x - P.pos.x, c.z - P.pos.z) * 0.85);
  for (let t = from; t < from + 11; t += 0.1) { const s = solids.at(c.x + c.fx * t, c.z + c.fz * t, c.y + c.fy * t); if (s && s.piece) return s.piece; } const gap = aimedCell(); return gap && gap.p;      // through a gap: the piece round it
}
/** The wall or floor the camera looks at and which of its nine cells, open ones too. */
function aimedCell() {
  const c = G.cam, from = Math.max(0.5, Math.hypot(c.x - P.pos.x, c.z - P.pos.z) * 0.85), [i, j] = cellAt(P.pos.x, P.pos.z); let best = null, bt = from + 11;
  for (const p of grid.round(i, j, 3)) {
    if (p.k > FLOOR) continue; const [x, y, z] = centre(p), flat = p.k === FLOOR, d = flat ? c.fy : p.r ? c.fx : c.fz; if (Math.abs(d) < 1e-4) continue; const t = ((flat ? y - c.y : p.r ? x - c.x : z - c.z)) / d; if (t < from || t >= bt) continue;
    const hx = c.x + c.fx * t, hy = c.y + c.fy * t, hz = c.z + c.fz * t, u = Math.floor((p.k === WALL && p.r ? hz - z + S / 2 : hx - x + S / 2) / C3), v = Math.floor(flat ? (hz - z + S / 2) / C3 : hy - y); if (u >= 0 && u < 3 && v >= 0 && v < 3) { bt = t; best = { p, c: v * 3 + u }; }
  } return best;
}
/** F: shows the cell while it is held, opens or closes it when it is let go. */
export function cutStart() { if (active) hole = aimedCell() || (sound('no', P.pos.x, P.pos.z, 0.4), null); }
export function cutEnd() { if (!active || !hole) return; const q = hole; hole = null; if (q.p.src === 'p') return; if (!canRemove(q.p)) { toast(mayDestroy() ? WHY.yours : 'Only editors may demolish here.', 'warn'); return; } send(q.p.src, { a: 'cut', i: q.p.num, c: q.c }); }
export function mend() { if (!active) return; const p = aimed(); if (!p || p.src === 'p') { sound('no', P.pos.x, P.pos.z, 0.4); return; } send(p.src, { a: 'mend', i: p.num, ...(inBag(p.m) >= 1 ? { b: 1 } : {}) }); }
export function material(n = (mat + 1) % MATS.length) { mat = n; sound('turn', P.pos.x, P.pos.z, 0.5); }
export function takeDown() { if (!active) return; const p = aimed(); if (!p || p.src === 'p') { sound('no', P.pos.x, P.pos.z, 0.4); return; } if (!canRemove(p)) { toast(mayDestroy() ? WHY.yours : 'Only editors may demolish here.', 'warn'); return; } send(p.src, { a: 'off', i: p.num }); }

// ---- the mode ---------------------------------------------------------------------------------------------------------------------------
const may = () => playing && G.mode === 'play' && !G.uiHold && P.state !== 'dead' && !P.deck && !document.body.classList.contains('tending') && !(G.sys.carry && G.sys.carry.state && G.sys.carry.state());
export function toggle(want = !active) {
  if (want === active || (want && !may())) return active; active = want; ui.show(active); if (active) requestPointerLock();      // so that the first click builds and is not spent on catching the mouse
  goal = hole = null; turn = 0; held = down = hit = false; if (!active) { ghost.show(null); ghost.cell(null); } sound('open', P.pos.x, P.pos.z, 0.5); return active;
}
export function pick(k) { if (kind !== k) { kind = k; turn = 0; } sound('turn', P.pos.x, P.pos.z, 0.4); }
export function rotate() { turn = (turn + 1) % 4; sound('turn', P.pos.x, P.pos.z, 0.5); }
function key(e) {
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return; const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (e.code === KEY) { if (active || may()) { eat(); if (!e.repeat) toggle(); } return; } if (!active) return;
  const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (n) { eat(); if (!e.repeat) pick(n[1] - 1); } else if (e.code === 'KeyR') { eat(); if (!e.repeat) rotate(); } else if (e.code === 'KeyX') { eat(); if (!e.repeat) takeDown(); }
  else if (e.code === 'KeyT') { eat(); if (!e.repeat) material(); } else if (e.code === 'KeyE') { eat(); if (!e.repeat) mend(); } else if (e.code === 'KeyF') { eat(); if (!e.repeat) cutStart(); }
}
function keyUp(e) { if (active && e.code === 'KeyF') cutEnd(); }
export function input(dt) {
  coolT -= dt; me.x = P.pos.x; me.y = P.pos.y; me.z = P.pos.z; me.dead = P.state === 'dead' || G.mode === 'dead'; if (!active) return; if (!may()) { toggle(false); return; }
  const it = G.intent, fresh = it.attack || hit, on_ = it.attackHeld || down || fresh; hit = false; it.attack = it.attackHeld = it.attackReleased = false; it.attackHeldT = 0; it.skill = it.ult = it.lockOn = it.drop = it.interact = false;
  const n = net(); others = [me]; if (n) for (const f of n.heroes.all()) if (f.seen && f.pos) others.push({ x: f.pos.x, y: f.pos.y, z: f.pos.z, here: true, dead: false });
  let r = null; for (const h of [0.1, 0.6, 1.2]) { const s = solids.at(P.pos.x, P.pos.z, P.pos.y - h); if (s && s.piece) { r = s.piece.k === RAMP ? s.piece : null; rampT = 0; break; } } if (r) { ramp = r; rampT = 0.35; } else if ((rampT -= dt) <= 0) ramp = null;
  goal = look(); if (P.state !== 'swim' && on_ && goal && coolT <= 0) { if (!goal.why && (fresh || goal.n === 0)) { place(goal); goal = look(); } else if (fresh) { sound('no', P.pos.x, P.pos.z, 0.5); hintT = 1.6; } }
  held = on_;
}
export function update(dt) {
  if (!stand) return; const n = net(), live = !!n; if (live !== wasLive) { wasLive = live; due = 0; wipe('s'); wipe('l'); judges.l.grid.clear(); judges.l.count.clear(); if (live) wood.s = full(); }
  const g = !!((G.sys.home && G.sys.home.visiting) || (G.sys.visit && G.sys.visit.status().at)); if (g !== guest) { guest = g; if (playing) showHome(); }
  for (const [k, q] of pending) if ((q.t -= dt) <= 0) takeBack(k);
  if (playing) { const t = now(); if (!live) judges.l.tick(t); judges.h.tick(t); if (saveT > 0 && (saveT -= dt) <= 0) save(); for (const k of ['s', 'l']) wood[k] = wood[k].map((n, i) => Math.min(LIMIT.stock * MATS[i].share, n + LIMIT.back * MATS[i].share * dt)); }
  hintT -= dt; folk.length = 0; folk.push(P.pos); if (n) for (const f of n.heroes.all()) if (f.seen && f.pos) folk.push(f.pos); stand.update(dt, P.pos, folk); rev = grid.rev;
  if (active) { const src = goal ? srcOf(goal.q) : 'l', bad = goal && goal.why; ghost.show(goal && bad !== 'taken' && P.state !== 'swim' ? goal.q : null, !bad, dt); if (hole) hole = aimedCell() || hole; ghost.cell(hole && hole.p, hole ? hole.c : 0); if (hole) ghost.show(null);
    const a = (lookT -= dt) <= 0 ? ((lookT = 0.15), (seenP = aimed())) : seenP, worn = a && a.hurt > 0 && grid.all.has(a.id) ? NAMES[a.k] + ' ' + Math.max(1, Math.round(100 * strength(a, now()) / MATS[a.m].full)) + ' %' : '';
    ui.state(kind, mat, src === 'h' ? null : MATS.map((t, i) => has(src, i)), MATS[mat].cost, worn, bad && (hintT > 0 || bad === 'stock' || bad === 'kept' || bad === 'home' || bad === 'body') ? whyNot(bad) : ''); }
  if (button) button.show(playing && G.mode === 'play');
}
// ---- for other modules -------------------------------------------------------------------------------------------------------------------
export const isOn = () => active, pieces = () => grid.all, topAt = (x, z, y) => solids.floor(x, z, y, 0.05), raisedAt = (x, z, r = 0) => { let any = false; grid.near(x, z, r, (q) => { if (Math.abs(x - q.x) <= q.hx + r && Math.abs(z - q.z) <= q.hz + r) any = true; }); return any; };
/** Does a wall stand between a blow from (x, z) and feet at p? (combat.js: enemies do not strike through walls.) */
export function shields(x, z, p) {
  if (!grid.all.size) return false; const d = Math.hypot(p.x - x, p.z - z); if (d < 0.6) return false; const y = p.y + 1;
  for (let t = 0.3; t < d - 0.2; t += 0.12) { const u = x + (p.x - x) * t / d, w = z + (p.z - z) * t / d; if (solids.at(u, w, y)) return true; } return false;
}
export function pieceAt(x, y, z) { const s = solids.at(x, z, y); return s && s.piece ? { id: s.piece.id, kind: s.piece.k, owner: s.piece.o } : null; }
/** Boxes of the pieces near a point, for bodies that roll and fall (src/invent): [{ id, box: half sizes, p, q }] */
export function solidsNear(x, z, r) {
  const out = [], seen = new Set(), sl = (id, p, yaw, a, len, off, t) => { const s = Math.sin(yaw / 2), c = Math.cos(yaw / 2), u = Math.sin(-a / 2), w = Math.cos(-a / 2); out.push({ id, box: [S / 2, t / 2, len / 2], p: [p[0] + Math.sin(yaw) * off, p[1], p[2] + Math.cos(yaw) * off], q: [c * u, s * w, -s * u, c * w] }); };
  grid.near(x, z, r, (q) => {
    const p = q.piece; if (seen.has(q) || p.src === 'p') return; seen.add(q);
    if (p.k === RAMP) { const a = Math.atan2(H, S), t = 0.3; sl(p.id, [q.x, p.y / 4 + H / 2 - t / 2 / Math.cos(a), q.z], p.r * Math.PI / 2, a, Math.hypot(H, S), 0, t); return; }
    if (p.k === ROOF) { const a = Math.atan2(RIDGE, S / 2), y = p.y / 4 + EAVE + RIDGE / 2 - 0.1; for (const n of [0, Math.PI]) sl(p.id, [q.x, y, q.z], (p.r ? -Math.PI / 2 : 0) + n + Math.PI, a, Math.hypot(RIDGE, S / 2), -S / 4, 0.16); return; }
    out.push({ id: p.id, box: [q.hx, (q.top - q.lo) / 2, q.hz], p: [q.x, (q.top + q.lo) / 2, q.z], q: [0, 0, 0, 1] });
  }); return out;
}
export const debug = () => ({ active, kind, goal, wood: { ...wood }, bag: inBag(0), due, mat, lastNo, sent: nonce, state: P.state, hole: hole && [hole.p.id, hole.c], n: grid.all.size, pending: pending.size, draws: stand.draws, falling: stand.falling.length, ramp: ramp && ramp.id, held });
/** Changes whenever any piece here changes. */
export let rev = 0;
export { grid };

export function init(c) {
  ctx = c; stand = new Stand(ctx.scene); ghost = new Ghost(ctx.scene); view.players = () => others; addSource({ near: (x, z, r, visit) => grid.near(x, z, r, visit) });
  const beasts = createSolids([{ near: (x, z, r, visit) => grid.near(x, z, r, visit, true) }]);      // for them a door is shut
  setRaisedColliders((x, z, r, out) => grid.all.size > 0 && beasts.resolve(x, z, r, heightAt(x, z) + 0.5, out).hit);
  stand.onDoor = (x, z, open) => sound(open ? 'open' : 'off', x, z, 0.4);
  ui.init({ pick, turn: rotate, material, cutStart, cutEnd, mend, off: takeDown, done: () => toggle(false) }, 'U');
  button = topButton({ id: 'hbtn-raise', label: 'Raise', title: 'Build walls, floors, ramps and roofs', key: 'U', icon: '<path d="M4 21V9l8-6 8 6v12M4 13h16M9 13v8M15 13v8"/>', click: () => toggle() });
  window.addEventListener('keydown', key, true); window.addEventListener('keyup', keyUp, true);
  // the click that catches the mouse again is no blow (input.js), but here it builds: so the button is read here as well
  window.addEventListener('pointerdown', (e) => { if (active && e.pointerType === 'mouse' && e.button === 0 && e.target && e.target.tagName === 'CANVAS') down = hit = true; }, true);
  for (const t of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(t, () => { down = false; }, true);
  on('net:rs', (m) => { if (!wasLive && net()) { wasLive = true; wipe('l'); judges.l.grid.clear(); judges.l.count.clear(); } hear('s', m); }); on('game:start', start);
  on('enemy:attack', ({ enemy: e, attack: a, phase }) => { if (phase !== 'windup' || net() || !judges.l.size || !e || !a) return; const t = P.pos; judges.l.foe(e.x, e.z, Math.atan2(t.x - e.x, t.z - e.z), Math.hypot(t.x - e.x, t.z - e.z), a, e.boss ? 4 : e.elite ? 2 : 1, now()); });
  on('mode:changed', ({ mode }) => { if (mode !== 'play') toggle(false); if (mode === 'title' || mode === 'boot') { playing = false; for (const k of ['s', 'l', 'h']) wipe(k); stand.clear(); } });
  if (G.mode === 'play') start();
}

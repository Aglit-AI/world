// =============================================================================
// World: village/index.js
// Villages players found and build together on unclaimed land (VILLAGE.md). The server keeps them (server/village.mjs) and decides; this file
// shows what it says: the banner and buildings near the hero, what each of them does, the mark on the map, and the raids at the gates.
//   rules.js what is allowed and what it costs · models.js the shapes · place.js choosing a spot · panel.js the window · people.js who lives there
// main.js loads this on its own and guards every call: when anything here fails, the game goes on without villages.
// =============================================================================
import * as THREE from 'three';
import { G, on, emit, grant, removeItem, itemCount, heightAt } from '../../../../core.js';
import { ITEMS } from '../../content/data.js';
import { addObstacle, removeObstacle } from '../../geography/world.js';
import { addBench } from '../../../earth/benches.js';
import { heal } from '../../battles/combat.js';
import * as stage from '../../../../rendering/environment/stage.js';
import { DECK, FOUND, PROJECTS, VIL, mendCost, onDeck, placeProblem, wallRuns, works } from './rules.js';
import * as M from './models.js';
import { useGround, clearLawn, windowLight } from './ground.js';
import * as place from './place.js';
import * as panel from './panel.js';
import * as people from './people.js';
import { villageSolids } from './solids.js';

const SHOW = 170, HIDE = 215, WELL_MS = 120000;
const list = new Map();                   // id -> village as the server last told it (server/village.mjs, view)
const shown = new Map();                  // id -> what stands in the scene for it
let ctx = null, root = null, time = 0, slowT = 0, healT = 0, wellAt = -1e9, last = null, retried = false, raid = null, asked = new Map(), climb = null;

const net = () => { const n = G.sys.net; return n && n.live && n.link ? n : null; };
const flat = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const say = (text, kind = 'info') => emit('toast', { text, kind });
const fx = (type, o) => { if (G.sys.fx) G.sys.fx.spawn(type, o); };
export const all = () => [...list.values()];
export const get = (id) => list.get(id) || null;
/** The village the hero is in, or null. */
export function here(pad = 0) { const p = G.player.pos; for (const v of list.values()) if (flat(p.x, p.z, v.x, v.z) <= VIL.R + pad) return v; return null; }
/** Why there are no villages for this player now, or ''. */
export function closed() { const n = net(); return !n ? 'Villages stand in the shared world. Join it under Play together.' : !n.world ? 'A private room has no villages. Join the shared world under Play together.' : ''; }

// ---- to and from the server ---------------------------------------------------------------------------------------------------------------
export function ask(m) { const why = closed(); if (why) { say(why, 'warn'); return false; } last = m; return net().link.send({ t: 'vil', ...m }); }
/** Hand over what the hero has of material id, as far as it is missing. */
export function give(v, b, id, left) {
  const q = Math.min(left, itemCount(id)), k = v.i + ':' + b.n + ':' + id; if (q < 1) { say('You have no ' + ITEMS[id].name + '.', 'warn'); return; }
  if (performance.now() - (asked.get(k) || -1e9) < 1500) return;
  asked.set(k, performance.now()); ask({ a: 'give', i: v.i, n: b.n, m: id, q });
}
export function mend(v, b) { const [id, q] = mendCost(b.k); if (itemCount(id) < q) { say('Mending takes ' + q + ' ' + ITEMS[id].name + '.', 'warn'); return; } ask({ a: 'mend', i: v.i, n: b.n }); }
export const canFound = () => FOUND.every(([id, n]) => itemCount(id) >= n);

const tell = {
  all(m) { const ids = new Set(m.l.map((v) => v.i)); for (const i of [...list.keys()]) if (!ids.has(i)) drop(i); for (const v of m.l) put(v); raid = null; if (retried && last) { const q = last; last = null; ask(q); last = null; } },
  one(m) { put(m.v); }, gone(m) { drop(m.i); },
  no(m) {
    // the journey was not on the server when this seat was taken: put it there, sit down again, and ask once more
    if (m.who && !retried && last) { retried = true; fetch('/save/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).then((r) => { if (r.ok && net()) net().link.drop(); else throw new Error('save ' + r.status); }).catch(() => { retried = false; say(m.m, 'warn'); }); return; }
    retried = false; say(m.m, 'warn'); panel.refresh();
  },
  new(m) { retried = false; for (const [id, n] of m.l) removeItem(id, Math.min(n, itemCount(id))); const v = list.get(m.i); if (!v) return; say(v.n + ' is founded!'); cheer(v.x, v.z); if (G.sys.audio && G.sys.audio.play) try { G.sys.audio.play('chest'); } catch { /* quiet */ } setTimeout(() => panel.open(m.i), 900); },
  gave(m) { retried = false; asked.delete(m.i + ':' + m.n + ':' + m.m); removeItem(m.m, Math.min(m.q, itemCount(m.m))); if (m.mend) say('Mended.'); panel.refresh(); },
  gift(m) { for (const [id, n] of m.l) grant(id, n, 'village'); if (m.raid) say('The village thanks you.'); },
  built(m) { const v = list.get(m.i), b = v && v.b.find((q) => q.n === m.n); if (!b) return; const n = net(), who = n && n.nameOf && n.room === m.s ? n.nameOf(m.p) : ''; if (flat(G.player.pos.x, G.player.pos.z, v.x, v.z) < 160 || v.me) say('The ' + PROJECTS[b.k].name.toLowerCase() + (b.k === 'paths' || b.k === 'lanterns' ? ' are' : ' is') + ' finished in ' + v.n + (who && who !== 'A friend' ? '. ' + who + ' brought the last piece.' : '.')); cheer(b.x, b.z); },
  raid(m) {
    const v = list.get(m.i); if (!v) return; const near = flat(G.player.pos.x, G.player.pos.z, v.x, v.z) < 160;
    if (m.on) { raid = { i: m.i, x: m.x, z: m.z, until: performance.now() + m.s * 1000 }; if (near) { say('Monsters test the walls of ' + v.n + '!', 'warn'); fx('pillar', { x: m.x, y: heightAt(m.x, m.z), z: m.z, color: '#e8432e', radius: 1.2 }); } return; }
    raid = null; if (!near) return; const b = m.n ? v.b.find((q) => q.n === m.n) : null;
    say(m.won ? v.n + ' is safe. Well fought!' : b ? 'The ' + PROJECTS[b.k].name.toLowerCase() + ' was damaged. Mend it with a few materials.' : 'The monsters gave up.', m.won ? 'info' : 'warn');
  },
};
function hear(m) { if (m && typeof m.a === 'string' && Object.hasOwn(tell, m.a)) tell[m.a](m); }
function put(v) {
  if (!v || !Number.isFinite(v.x) || !Array.isArray(v.b)) return;
  v.b = v.b.filter((b) => Object.hasOwn(PROJECTS, b.k)); v.n = String(v.n); v.id = v.i; list.set(v.i, v);
  const s = shown.get(v.i); if (s) dress(s, v); panel.refresh(); place.changed(v);
}
function drop(i) { list.delete(i); const s = shown.get(i); if (s) hide(i, s); panel.refresh(); }
function cheer(x, z) { const y = heightAt(x, z); fx('ring', { x, y: y + 0.1, z, color: '#ffc85a', radius: 6 }); fx('unlock', { x, y, z, color: '#ffc85a' }); }

// ---- what stands there -----------------------------------------------------------------------------------------------------------------------
/** What a part looks like depends on this; when it changes the part is made again. */
function looks(v, b) {
  if (!b.done) return 'site' + Object.values(b.got).join();
  const others = v.b.filter((q) => !PROJECTS[q.k].auto).map((q) => q.n).join();
  return 'done' + (b.k === 'paths' || b.k === 'lanterns' ? others : '') + (b.hurt ? 'hurt' : '');
}
/** Solid circles for walking into: [x, z, r]. */
function solids(v, b) {
  const s = Math.sin(b.w), c = Math.cos(b.w), at = (r, f, q) => [b.x + c * r + s * f, b.z - s * r + c * f, q];
  if (!b.done) return PROJECTS[b.k].auto ? [] : [[b.x, b.z, 0.9]];
  if (b.k === 'house') { const o = []; for (let i = -2; i <= 2; i++) for (const f of [-1.6, 0, 1.6]) if (f || Math.abs(i) === 2) o.push(at(i * 1.12, f, 0.95)); return o; }
  if (b.k === 'well') return [[b.x, b.z, 1.3]];
  if (b.k === 'workshop') return [at(-1.5, -0.9, 1.0), at(0.55, 0.25, 0.6), at(1.8, -1, 0.6), at(-2.4, 0.9, 0.45), at(2.2, 1, 0.45)];
  if (b.k === 'kitchen') return [[b.x, b.z, 0.95], at(1.35, -0.5, 0.7), at(-1.35, 0.1, 0.45)];
  if (b.k === 'wall') { const o = []; for (const [x0, , z0, x1, , z1] of wallRuns(v)) for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4; o.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, 0.62]); } return o; }
  return [];
}
function dress(s, v) {
  s.v = v; const keep = new Set();
  for (const b of v.b) {
    const key = looks(v, b); keep.add(b.n); const old = s.parts.get(b.n); if (old && old.key === key) { old.b = b; continue; }
    if (old) undress(old);
    const y = heightAt(b.x, b.z), auto = PROJECTS[b.k].auto, g = b.done ? auto ? M.spread(v, b.k) : M.building(b, y) : M.site(b), q = { b, key, g, handles: [] };
    if (!(b.done && auto)) { const [x, z] = auto ? autoSite(v, b) : [b.x, b.z]; g.position.set(x, heightAt(x, z), z); g.rotation.y = auto ? Math.atan2(v.x - x, v.z - z) : b.w; if (b.hurt) { g.rotation.order = 'YXZ'; g.rotation.z = 0.07; g.rotation.x = -0.04; g.position.y -= 0.12; } }
    g.traverse((n) => { n.userData.noOutline = true; }); s.group.add(g); g.updateMatrixWorld(true); q.handles = solids(v, b).map(([x, z, r]) => addObstacle({ x, z, r, h: 0.3 })); s.parts.set(b.n, q);
    if (g.userData.bench) addBench(g, g.userData.bench.premultiply(g.matrixWorld));
  }
  for (const [n, q] of s.parts) if (!keep.has(n)) { undress(q); s.parts.delete(n); }
  clearLawn(ctx.renderer, [{ x: v.x, z: v.z, r: 1.6 }, ...v.b.filter((b) => b.done && !PROJECTS[b.k].auto && b.k !== 'landing').map((b) => ({ x: b.x, z: b.z, r: PROJECTS[b.k].r * 0.95 })), ...[...s.parts.values()].flatMap((q) => q.g.userData.bare || [])]);
  s.its = items(v); s.solid = climb ? villageSolids(v, climb.box, climb.round) : []; people.follow(v, s.group);
}
/** Where the pile for something that is laid out everywhere waits: beside the banner. */
function autoSite(v, b) { const k = { paths: 0.9, lanterns: 2.9, wall: 4.9 }[b.k] || 0; return [v.x + Math.sin(k) * 4.6, v.z + Math.cos(k) * 4.6]; }
function undress(q) { for (const h of q.handles) removeObstacle(h); M.dispose(q.g); }
function show(v) {
  const group = new THREE.Group(); group.name = 'village ' + v.i; root.add(group); const flag = M.banner(v.i); flag.position.set(v.x, heightAt(v.x, v.z), v.z); group.add(flag);
  const s = { v, group, flag, parts: new Map(), its: [], base: addObstacle({ x: v.x, z: v.z, r: 1.0, h: 0.9 }) }; shown.set(v.i, s); dress(s, v);
}
function hide(i, s) { removeObstacle(s.base); for (const q of s.parts.values()) undress(q); people.leave(i); M.dispose(s.group); shown.delete(i); const L = G.interactables; for (const it of s.its) { const j = L.indexOf(it); if (j >= 0) L.splice(j, 1); } }

// ---- what one can do there ------------------------------------------------------------------------------------------------------------------------
function items(v) {
  for (const it of (shown.get(v.i) || { its: [] }).its) { const j = G.interactables.indexOf(it); if (j >= 0) G.interactables.splice(j, 1); }
  const L = [], it = (id, x, z, radius, prompt, label, use) => L.push({ id: 'vil:' + v.i + ':' + id, kind: 'village', x, y: heightAt(x, z), z, radius, prompt, label, enabled: true, auto: false, obj: null, ref: null, _m: null, use: () => { use(); return true; } });
  it('banner', v.x, v.z, 1.6, 'Look', v.n, () => panel.open(v.i));
  for (const b of v.b) {
    const p = PROJECTS[b.k], s = Math.sin(b.w), c = Math.cos(b.w), at = (r, f) => [b.x + c * r + s * f, b.z - s * r + c * f];
    if (!b.done) { const [x, z] = p.auto ? autoSite(v, b) : [b.x, b.z]; it(b.n, x, z, p.auto ? 1.6 : 2.2, 'Give', p.name, () => panel.open(v.i, b.n)); continue; }
    if (b.hurt) { it(b.n, b.x, b.z, p.r * 0.8, 'Mend', p.name + ' (damaged)', () => mend(v, b)); continue; }
    if (b.k === 'well') it(b.n, b.x, b.z, 1.6, 'Drink', 'Well', drink);
    if (b.k === 'workshop') { const [x, z] = at(0.55, 0.25); it(b.n, x, z, 1, 'Forge', 'Workshop', () => emit('menu:open', { menu: 'forge' })); }
    if (b.k === 'kitchen') it(b.n, b.x, b.z, 1.2, 'Cook', 'Cooking place', () => emit('menu:open', { menu: 'cooking' }));
    if (b.k === 'landing' && !b.took) { const [x, z] = at(-2.2, -0.4); it(b.n, x, z, 1.2, 'Take fish', 'Nets', () => ask({ a: 'take', i: v.i, n: b.n })); }
    if (b.k === 'house') { const [x, z] = at(b.n % 2 ? 1.87 : -1.87, 2.9); it(b.n, x, z, 1, b.took ? 'Knock' : 'Take gift', people.nameFor(v, b) + (b.took ? '' : '\'s gift'), () => { if (b.took) people.greet(v, b); else ask({ a: 'take', i: v.i, n: b.n }); }); }
  }
  return L;
}
function drink() {
  const w = performance.now(); if (w - wellAt < WELL_MS) { say('The water is still settling. Wait a little.', 'warn'); return; }
  if (G.combat.inCombat) { say('Not in the middle of a fight.', 'warn'); return; }
  wellAt = w; heal('all', { frac: 1, source: 'village' }); const p = G.player.pos; fx('heal', { x: p.x, y: p.y, z: p.z, scale: 1.2 }); say('Cold and clear. Your party feels well again.');
}

// ---- every frame -----------------------------------------------------------------------------------------------------------------------------------
export function update(dt) {
  time += dt; const P = G.player, p = P.pos; place.update(dt); panel.update(dt);
  if ((slowT -= dt) <= 0) {
    slowT = 0.4; if (!net() && list.size) for (const i of [...list.keys()]) drop(i);
    if (M.ready()) { useGround(stage.ground); for (const v of list.values()) { const d = flat(p.x, p.z, v.x, v.z), s = shown.get(v.i); if (!s && d < SHOW) { show(v); break; } if (s && d > HIDE) hide(v.i, s); } }
    for (const s of shown.values()) for (const it of s.its) if (!G.interactables.includes(it)) G.interactables.push(it);          // the list is emptied when a journey starts
    M.light(windowLight()); if (raid && performance.now() > raid.until + 5000) raid = null;
  }
  for (const s of shown.values()) if (flat(p.x, p.z, s.v.x, s.v.z) < 90) s.flag.userData.wave(time);
  people.update(dt);
  const v = here(); if (!v || G.mode !== 'play') return;
  if (works(v, 'paths') && !(P.staminaLockT > 0) && P.stamina < P.maxStamina) P.stamina = Math.min(P.maxStamina, P.stamina + 14 * dt);
  if ((healT -= dt) <= 0) { healT = 3; if (works(v, 'lanterns') && !G.combat.inCombat) heal('all', { frac: 0.02, source: 'village' }); }
}
/** The planks of a landing carry a hero (P.floors, player.js). */
function planks(x, z, y) { for (const s of shown.values()) for (const b of s.v.b) if (b.k === 'landing' && b.done && onDeck(b, x, z) && y > DECK.y - 0.75) return DECK.y; return -1e9; }

// ---- founding and building: choose a spot, then ask --------------------------------------------------------------------------------------------------
export function found() {
  const why = closed() || (all().some((v) => v.me) ? 'You already have a village.' : !canFound() ? 'A banner takes ' + FOUND.map(([id, n]) => n + ' ' + ITEMS[id].name).join(', ') + '.' : '');
  if (why) { say(why, 'warn'); return false; }
  panel.close(); place.start({ kind: 'banner', label: 'Found a village here', test: (x, z) => placeProblem(x, z, all()), done: (x, z) => panel.nameNew(x, z) }); return true;
}
export function build(v, k) {
  if (PROJECTS[k].auto) { ask({ a: 'site', i: v.i, k, x: v.x, z: v.z, w: 0 }); return; }
  panel.close(); place.start({ kind: k, village: v, label: 'Build here', done: (x, z, w) => ask({ a: 'site', i: v.i, k, x, z, w }) });
}

// ---- on the map (ui.js) -----------------------------------------------------------------------------------------------------------------------------------
const FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22V2.500" fill="none" stroke="#241f3d" stroke-width="3.500" stroke-linecap="round"/><path d="M6 22V2.500" fill="none" stroke="#d8a878" stroke-width="1.700" stroke-linecap="round"/><path d="M6.500 4h12.500l-3 4.500 3 4.500H6.500z" fill="COL" stroke="#241f3d" stroke-width="1.500" stroke-linejoin="round"/><path d="M11 5.800c1 1.200 1.700 2 1.700 3a1.700 1.700 0 0 1-3.400 0c0-1 .7-1.800 1.700-3z" fill="#fbf0d8"/></svg>';
/** mk(x, z, class, icon, arg, title): 'at:' marks travel when they are clicked (src/mechanics/move/teleport.js). */
export function mapHtml(mk) { let h = ''; for (const v of list.values()) h += mk(v.x, v.z, 'mk-lamp go', FLAG.replace('COL', v.me ? '#ffc83a' : raid && raid.i === v.i ? '#e8432e' : '#7fc4b8'), 'at:' + (v.x + 2.6).toFixed(1) + ',' + (v.z + 2.6).toFixed(1), v.n + (raid && raid.i === v.i ? ' · monsters at the gate' : '') + ' · click to go there'); return h; }
export function visit(v) { const go = G.sys.travel ? G.sys.travel.pick('at:' + (v.x + 2.6).toFixed(1) + ',' + (v.z + 2.6).toFixed(1)) : null; if (go === 'go') panel.close(); }

export function init(c) {
  ctx = c; root = new THREE.Group(); root.name = 'player villages'; c.scene.add(root);
  place.init(c, { closed }); panel.init(c, { all, get, here, closed, ask, give, mend, found, build, visit, canFound }); people.init(c, { here });
  if (Array.isArray(G.player.floors)) G.player.floors.push(planks);
  import('../../../../mechanics/climb/index.js').then((m) => {                    // real heights: vault the wall, stand on a roof
    climb = m; for (const s of shown.values()) s.solid = villageSolids(s.v, m.box, m.round);
    m.addSource({ near(x, z, r, visit) { for (const s of shown.values()) if (flat(x, z, s.v.x, s.v.z) < 45 + r) for (const q of s.solid) visit(q); } });
  }).catch(() => { /* without it the circles below still stop the hero */ });
  on('net:vil', hear); on('inv:changed', () => panel.refresh());
  on('game:start', () => { for (const s of shown.values()) s.its = items(s.v); });
}
/** The window: one village, or all of them without an id (pause menu). */
export const open = (id, n) => panel.open(id, n);
export const registerMover = people.registerMover;
/** For play tests. */
export const debug = () => ({ root, shown });

// =============================================================================
// kevins/foes.js: fighting slimes on this screen. The rules (fight.js) decide; here an answer becomes something to see.
// A loose slime near the hero stands in G.enemies like any foe, so every weapon, skill and thrown thing can hit it, and it has a bar.
// Its health never reaches nothing by itself: it is over when the rules say so. Beaten, it swells up, goes pfft and whizzes home.
//   link(tools) once · near(key, i, kind, x, y, z, yaw) each frame for each loose one, then settle() · ride(dt, put) draws those on their way home
// =============================================================================
import { G, on, emit, grant, heightAt } from '../../../../core.js';
import { HERO_IDS } from '../../content/data.js';
import { ELEMENTS_NET, HIT_KINDS } from '../../../../net/protocol.js';
import { all as slimes } from '../../creatures/slimes.js';
import { SLIME, STATS, MEADOW, WIND, LEAP, BITE } from './fight.js';
import { SITE } from './rules.js';
import { COMMON, RARE } from './items.js';
import { tag } from './tags.js';

const IN = 18, OUT = 24, SWELL = 0.6, RIDE = 1.9, ME = { type: 'circle', x: 0, z: 0, radius: BITE }, HOW = { dmg: 1, element: 'none', knock: 3, heavy: false, kind: 'melee' };
const foes = new Map(), hp = new Map(), rides = [], jumps = [];          // slime number -> its foe; -> its health when it is not well; on their way home; about to land on somebody
let T = null, stamp = 0, thrown = null;
const fx = (type, o) => { const f = G.sys.fx; if (f && f.spawn) f.spawn(type, o); };
export const hurt = (i) => hp.has(i);                  // its bar shows the name
export const meadow = (i) => { const s = slimes()[-i - 1]; return i < 0 && -i <= MEADOW && s && !s.made ? s : null; };

function enlist(i, kind) {
  const d = SLIME[kind], es = STATS[kind]; let h = hp.has(i) ? hp.get(i) : es.maxHp;
  const e = { id: 0, defId: d.id, def: d, name: d.name, tag: d.tag, level: d.level, elite: false, boss: false, external: true, x: 0, y: 0, z: 0, yaw: 0, radius: d.radius, height: d.height, hover: 0,
    maxHp: es.maxHp, atk: es.atk, defense: es.def, poise: d.poise, maxPoise: d.poise, shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, staggerT: 0, knockX: 0, knockZ: 0,
    hitFlash: 0, taunt: null, invuln: false, hidden: false, state: 'idle', stateT: 0, aggro: false, alive: true, removed: false, campId: null, group: 'slime', spawnX: 0, spawnZ: 0, mesh: null, _slime: i };
  Object.defineProperty(e, 'hp', { enumerable: true, get: () => h, set: (v) => { h = Math.max(1, v); } }); return e;
}
function release(i) { const e = foes.get(i); if (!e) return; foes.delete(i); if (!e.removed && G.sys.enemies) G.sys.enemies.despawn(e); }
export function near(i, kind, x, y, z, yaw, dt) {
  const d = Math.hypot(x - G.player.pos.x, z - G.player.pos.z); let e = foes.get(i); if (e && e.removed) { foes.delete(i); e = null; }
  if (!e) { if (d > IN || G.mode !== 'play' || !G.sys.enemies) return; e = enlist(i, kind); e.x = e.spawnX = x; e.y = y; e.z = e.spawnZ = z; foes.set(i, e); G.sys.enemies.adopt(e); } else if (d > OUT) return;
  e.x = x; e.y = y; e.z = z; e.yaw = yaw; e.hitFlash = Math.max(0, e.hitFlash - dt * 5); e.staggerT = Math.max(0, e.staggerT - dt); e._stamp = stamp;
}
/** After all near() of a frame: whoever was not named is no foe any more (lifted, gone, far away). */
export function settle(dt) {
  slimes().forEach((s, n) => { if (!s.held && s.root.visible && (s.made || !hurt(-n - 1))) tag('Kevin', s.x, s.root.position.y + s.body.position.y, s.z); });
  slimes().slice(0, MEADOW).forEach((s, n) => { const i = -n - 1; if (s.made) return; follow(s, i); if (!s.held && s.root.visible) near(i, 0, s.x, s.root.position.y + s.body.position.y, s.z, s.root.rotation.y, dt); });
  for (const [i, e] of foes) if (e._stamp !== stamp) release(i); stamp++;
  const t = T.now(); for (let n = jumps.length - 1; n >= 0; n--) { const j = jumps[n]; if (!j.off && t >= j.at) { j.off = 1; const s = meadow(j.i); if (s && !s.held) spring(s, j.x, j.z, LEAP / 1000, 0.55); } if (t < j.at + LEAP) continue; jumps.splice(n, 1); land(j); }
}
function land(j) { const e = foes.get(j.i); if (!e || j.p !== T.me() || !G.sys.combat) return; ME.x = j.x; ME.z = j.z; e.atk = STATS[SLIME.indexOf(e.def)].atk; G.sys.combat.enemyAttack(e, ME, HOW); }
/** A slime of the meadow jumps from where it is to near (x, z). */
function spring(s, x, z, secs, short) { const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz), len = Math.min(6, Math.max(0, d - short)); s.sx = s.x; s.sz = s.z; s.ex = s.x + (d ? dx / d * len : 0); s.ez = s.z + (d ? dz / d * len : 0); s.t = 0; s.dur = secs; s.wind = 0; s.h = 0.7; s.rest = 0.9; s.yaw = s.root.rotation.y; s.turn = Math.atan2(Math.sin(Math.atan2(dx, dz) - s.yaw), Math.cos(Math.atan2(dx, dz) - s.yaw)); }
/** A hard landing of a thrown meadow slime is noticed here; the server sees the throw of a Kevin. */
function follow(s, i) {
  const c = G.sys.carry && G.sys.carry.state(), mine = c && c.kind === 'wild' && s.held && !s.away; if (mine) { thrown = { s, x: G.player.pos.x, z: G.player.pos.z }; T.house().lifted(i); }
  else if (thrown && thrown.s === s && !s.held) { const d = Math.hypot(s.x - thrown.x, s.z - thrown.z) - 0.8; thrown = null; T.house().fling(i, T.host, d, 0, T.now()); }
}
function onHit(ev) {
  const e = ev && ev.target === 'enemy' && ev.enemy; if (!e || e._slime === undefined || !(ev.amount > 0)) return; const k = HIT_KINDS.indexOf(ev.kind), h = HERO_IDS.indexOf(ev.heroId); if (k < 0 || h < 0) return;
  const n = Math.max(1, Math.round(ev.amount)); if (e._slime < 0) T.house().hurt(e._slime, T.host, n, T.now()); else if (T.own()) T.own().hurt(e._slime, T.self, n, performance.now()); else T.send('hit', { i: e._slime, k, h, el: Math.max(0, ELEMENTS_NET.indexOf(ev.element)), n, f: ev.crit ? 1 : 0 });
}

// ---------------------------------------------------------------- answers
/** m.h of a welcome: who is hurt. */
export function wounds(l) { back(); hp.clear(); for (const [i, h] of l || []) hp.set(i, h); for (const [i, e] of foes) e.hp = hp.has(i) ? hp.get(i) : e.maxHp; }
export function hit(m, look) {
  hp.set(m.i, m.hp); const e = foes.get(m.i); if (e) e.hp = m.hp; const s = meadow(m.i); if (look) { look.v -= 5; look.ouch = 0.9; look.look = 0; T.sound('boing', look.x, look.z, 0.4); return; }
  if (!s || s.held) return; const p = T.who(m.p); s.st = 0.62; T.sound('boing', s.x, s.z, 0.4); if (p && s.t >= s.dur) { const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz) || 1; const yaw = s.root.rotation.y; spring(s, s.x + dx / d * 1.3, s.z + dz / d * 1.3, 0.38, 0); s.yaw = yaw; s.turn = 0; }
}
export function mad(m, look) { jumps.push({ i: m.i, p: m.p, x: m.x, z: m.z, at: m.at, off: 0 }); fx('telegraph', { x: m.x, z: m.z, shape: 'circle', radius: BITE, dur: (WIND + LEAP) / 1000 }); if (look) { look.crouch = WIND / 1000; look.look = WIND / 1000; look.lookYaw = Math.atan2(m.x - look.x, m.z - look.z); } const s = meadow(m.i); if (s && !s.held) { s.rest = 1; s.st = 0.66; } }
export function well(l) { for (const i of l) { hp.delete(i); const e = foes.get(i); if (e) e.hp = e.maxHp; const s = meadow(i); if (s && s.away) home(s); } }
function home(s) { s.away = false; s.held = false; s.x = s.sx = s.ex = s.hx; s.z = s.sz = s.ez = s.hz; s.t = s.dur = 0; s.rest = 1; s.root.visible = true; }
function back() { for (const s of slimes()) if (s.away) home(s); }
/** Out of sight and out of everybody's hands until it is back (update of anime/slimes.js and carry/ leave a held one alone). */
function away(i) { const s = meadow(i); if (!s) return null; const c = G.sys.carry, st = c && c.state(); if (st && st.kind === 'wild' && s.held && !s.away) c.setDown(); s.away = true; s.held = true; s.root.visible = false; return s; }
/** Beaten: where it stood it swells, and off it goes. */
export function won(m, look) {
  release(m.i); hp.delete(m.i); const s = meadow(m.i), x = look && Number.isFinite(look.x) ? look.x : s ? s.x : m.x, z = look && Number.isFinite(look.z) ? look.z : s ? s.z : m.z, y = heightAt(x, z) + (look ? look.up || 0 : 0); if (m.i < 0) away(m.i);
  if (Math.hypot(x - G.player.pos.x, z - G.player.pos.z) < 90) rides.push({ kind: m.k, x0: x, z0: z, y0: y, x, y, z, t: 0, puff: 0, yaw: look ? look.yaw : 0, seed: Math.random() * 6 });
  const got = (m.l || []).find((q) => q[0] === T.me()); if (got) setTimeout(() => { if (G.mode === 'title') return; if (got[1]) { fx('pickup', { x, y: y + 0.5, z, color: m.k ? '#8df06a' : '#ff9cc4' }); grant('item:' + COMMON, got[1], 'slime'); if (got[2]) grant('item:' + RARE, 1, 'slime'); } emit('kevins:won', { kind: m.k }); }, SWELL * 1000 + 150);
}
export function clear() { for (const i of [...foes.keys()]) release(i); hp.clear(); rides.length = jumps.length = 0; thrown = null; back(); }

/** Like a balloon somebody let go of: bigger and bigger, then loops over the roofs towards the machine, smaller and smaller. */
export function ride(dt, put) {
  for (let n = rides.length - 1; n >= 0; n--) {
    const r = rides[n], was = r.t; r.t += dt; if (r.t > SWELL + RIDE) { rides.splice(n, 1); continue; }
    if (r.t < SWELL) { const k = r.t / SWELL; r.size = 1 + 0.55 * k * k; r.sq = 1 + Math.sin(r.t * 42) * 0.05 * k; r.y = r.y0 + 0.12 * k; r.roll = Math.sin(r.t * 30) * 0.06 * k; r.mood = 'worry'; if (!was) T.sound('swell', r.x, r.z, 0.4); put(r); continue; }
    if (was < SWELL) { T.sound('pfft', r.x, r.z, 0.6); T.say(r, r.kind ? 'Again, again!' : 'Wheee!', 1.6); fx('dust', { x: r.x, y: r.y + 0.2, z: r.z, count: 8 }); }
    const u = (r.t - SWELL) / RIDE, a = Math.atan2(SITE.x - r.x0, SITE.z - r.z0), go = 7 * u * u, w = r.seed + u * 17, loop = 1.1 * Math.min(1, u * 5) * (1 - u * 0.4);
    const ox = Math.sin(a) * go + (Math.sin(w) - Math.sin(r.seed)) * loop, oz = Math.cos(a) * go + (Math.cos(w) - Math.cos(r.seed)) * loop, nx = r.x0 + ox, nz = r.z0 + oz; r.yaw = Math.atan2(nx - r.x, nz - r.z); r.x = nx; r.z = nz;
    r.y = r.y0 + 0.12 + 10 * u * u + 1.6 * u + Math.sin(w * 1.3) * 0.5 * loop * Math.min(1, u * 4); r.size = 1.55 * (1 - u) ** 0.8 + 0.12; r.sq = 1.15; r.roll = u * 22; r.mood = 'happy';
    if ((r.puff -= dt) <= 0) { r.puff = 0.09; fx('dust', { x: r.x, y: r.y + 0.3, z: r.z, count: 2, scale: 0.6 }); } put(r);
  }
}
/** tools: { now(), me() my seat, who(seat), send(a, o), own() the rules when alone or null, self me in those rules, house() and host the same for the slimes of the meadow, sound, say } */
export function link(tools) { T = tools; on('hit', onHit); }
export const state = () => ({ foes: [...foes].map(([i, e]) => ({ i, name: e.name, hp: e.hp, of: e.maxHp })), away: slimes().filter((s) => s.away).length, rides: rides.length });

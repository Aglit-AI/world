// =============================================================================
// strays/index.js: Graceful Kaya the dog and the cats Toro and Ellie in the game (STRAYS.md). Alone it talks to a Strays of its own (rules.js); in a shared world the
// same words go to the server (server/strays.mjs), so everybody sees them in the same place. They belong to nobody and nothing about them is saved.
//   init(ctx) once · update(dt) every frame, after everybody moved
// =============================================================================
import * as THREE from 'three';
import { G, on, emit, heightAt, itemCount, removeItem } from '../core.js';
import { ITEMS, WEATHER } from '../data.js';
import { glowMat } from '../toon.js';
import { atHome } from '../home/travel.js';
import { Strays, placeAt, topAt, lasts, KAYA, TORO, NAMES, FOODS, PERCHES } from './rules.js';
import { makeFigure } from './figure.js';
import { say } from './sound.js';
import { tag, hideTags } from './tag.js';

const SEE = 95, me = { slot: 0, x: 0, z: 0, here: true, dead: false, away: false };
let scene = null, own = null, playing = false, wasLive = false, tick = 0, asked = null, postT = 0, moth = null, clock = 0;
const net = () => (G.sys.net && G.sys.net.live ? G.sys.net : null), now = () => { const n = net(); return n ? n.link.now() : clock; };
const send = (a, o) => { const n = net(); if (n) { if (n.st) n.st({ a, ...o }); } else if (own) own.hear(me, { t: 'st', a, ...o }, clock); };
const toast = (text, kind = 'info') => emit('toast', { text, kind }), fx = (type, o) => { const f = G.sys.fx; if (f && f.spawn) f.spawn(type, o); };
const far = (x, z) => Math.hypot(x - G.player.pos.x, z - G.player.pos.z), who = (slot) => { const n = net(); if (slot === (n ? n.you : 0)) return G.player; const f = n && n.heroes.get(slot); return f && !f.dead ? f : null; };
const animal = (i) => ({ i, row: null, next: null, fig: null, P: { x: 0, y: 0, z: 0, yaw: 0, act: 'sit', k: 0, v: 0, vy: 0, s: -1, n: 0, ground: true }, ox: 0, oy: 0, oz: 0, oyaw: 0, heard: '', beat: -1, offer: 0, fedAt: -1e12, shown: false, dodged: 0, stroked: 0, skip: 0, quiet: 0, mothAt: null });
const pets = NAMES.map((_, i) => animal(i)), told = [];

// ---------------------------------------------------------------- what the rules say
function take(a, r, smooth) {
  const had = a.row, t = now(); a.next = null; const P = a.P, x = P.x, y = P.y, z = P.z, yaw = P.yaw; a.row = r; placeAt(r, t, P); a.heard = ''; a.beat = -1;
  if (smooth && had && Math.hypot(x - P.x, z - P.z) < 3) { a.ox = x - P.x; a.oy = y - P.y; a.oz = z - P.z; a.oyaw = Math.atan2(Math.sin(yaw - P.yaw), Math.cos(yaw - P.yaw)); } else { a.ox = a.oy = a.oz = a.oyaw = 0; if (a.fig) a.fig.place(); }
  if (r.w === TORO) { if (r.a === 'stalk' && r.p) a.mothAt = r.p; else if (r.a !== 'bat' && r.a !== 'go') a.mothAt = null; else if (r.a === 'go' && !(had && had.a === 'stalk')) a.mothAt = null; }
}
const WHY = { shy: (n) => n + ' keeps away from you for a while.', full: (n) => n + ' has had enough for now.' };
const HEAR = {
  all(m) { for (const r of m.l) if (pets[r.w]) take(pets[r.w], r, false); },
  is(m) { const a = m.r && pets[m.r.w]; if (!a) return; if (m.r.t > now() + 60) a.next = m.r; else take(a, m.r, true); },
  ate(m) { const a = pets[m.i]; if (asked && asked.i === m.i) { removeItem(asked.f, 1); asked = null; } if (a) { a.fedAt = performance.now(); a.offer = 0; } },
  no(m) { const a = asked ? pets[asked.i] : pets[post.ref ? post.ref.i : 0]; asked = null; if (WHY[m.why]) toast(WHY[m.why](NAMES[a.i])); },
};
/** Into a shared world or out of it: what was known no longer holds. The server's rows may be here already, even from before the game began: `told` keeps the newest. */
function turnOver() {
  const live = !!net(); if (live === wasLive) return; wasLive = live; asked = null; hideTags(); for (const a of pets) { a.row = a.next = null; if (a.fig) { a.fig.root.visible = false; a.shown = false; } } if (!live) { told.length = 0; own.welcome(me, clock); } else for (const o of told) if (o) take(pets[o.w], o, false);
}
function fromServer(m) { for (const o of m.a === 'all' ? m.l : m.a === 'is' ? [m.r] : []) if (o && pets[o.w]) told[o.w] = o; hear(m); }
function hear(m) { if (playing) turnOver(); if (playing && typeof m.a === 'string' && Object.hasOwn(HEAR, m.a)) HEAR[m.a](m); }

// ---------------------------------------------------------------- stroking, feeding
const food = (i) => FOODS[i].find((f) => ITEMS[f] && itemCount(f) > 0) || null;
const post = { id: 'strays', kind: 'strays', x: 0, y: -999, z: 0, radius: 0.35, prompt: 'Stroke', label: '', enabled: false, auto: false, obj: null, ref: null, _m: null, use() {
  const a = post.ref; if (!a) return false; if (a.offer > 0 && a.offer < 5.4) { const f = food(a.i); if (f && !asked) { asked = { i: a.i, f, at: performance.now() }; send('feed', { i: a.i, f }); return true; } } if (performance.now() - a.stroked < 900) return false; a.stroked = performance.now(); send('stroke', { i: a.i }); return true;
} };
function aim() {
  if (!G.interactables.includes(post)) G.interactables.push(post); let best = null, bd = 2.7;
  if (G.mode === 'play' && !G.combat.inCombat && !G.uiHold) for (const a of pets) { if (!a.shown || a.P.v > 2.6 || a.P.act === 'air' || Math.abs(a.P.y - G.player.pos.y) > 1.7) continue; const d = far(a.P.x, a.P.z); if (d < bd) { bd = d; best = a; } }
  post.ref = best; post.enabled = !!best; if (!best) return; post.x = best.P.x; post.z = best.P.z; post.y = G.player.pos.y; const f = best.offer > 0 && performance.now() - best.fedAt > 60000 ? food(best.i) : null; post.prompt = f ? 'Give ' + ITEMS[f].name + ' to' : 'Stroke'; post.label = NAMES[best.i]; if (!f && best.offer > 0) best.offer = 0;
}

// ---------------------------------------------------------------- a blow goes their way: they are quicker
function inside(sh, x, z, yaw, px, pz, pad) {
  const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz), s = Math.sin(yaw), c = Math.cos(yaw);
  if (sh.type === 'arc') return d <= sh.range + pad && (d < pad + 0.3 || Math.abs(Math.atan2(dx * c - dz * s, dx * s + dz * c)) <= sh.arc / 2 + 0.2); if (sh.type === 'circle') { const o = sh.offset || 0; return Math.hypot(dx - s * o, dz - c * o) <= sh.radius + pad; }
  if (sh.type === 'line') { const l = dx * s + dz * c; return l > -pad && l < sh.length + pad && Math.abs(dx * c - dz * s) < sh.width / 2 + pad; } return false;
}
function dodge(a, yaw) { const t = performance.now(); if (t - a.dodged < 1600) return; a.dodged = t; send('blow', { i: a.i, y: Math.round(Math.atan2(Math.sin(yaw), Math.cos(yaw)) * 100) / 100 }); }
function onSwing(e) { if (!playing || !e.shape) return; for (const a of pets) if (a.shown && Math.abs(a.P.y - e.y) < 2.4 && inside(e.shape, e.x, e.z, e.yaw, a.P.x, a.P.z, 0.35)) dodge(a, Math.atan2(a.P.x - e.x, a.P.z - e.z)); }
function shots() { for (const q of G.projectiles || []) if (q.alive && q.owner === 'hero') for (const a of pets) if (a.shown && Math.hypot(q.x - a.P.x, q.y - a.P.y - 0.3, q.z - a.P.z) < 1.3 + q.radius) dodge(a, Math.atan2(q.vx || 0, q.vz || 1)); }

// ---------------------------------------------------------------- Toro's lampmoth: a scrap of light with two wings
function makeMoth() {
  const g = new THREE.Group(), wing = new THREE.CircleGeometry(0.055, 8), m = glowMat('#ffd98a', { opacity: 0.85 }), b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), glowMat('#fff3c4')), halo = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), glowMat('#ffcf70', { opacity: 0.22 })); g.add(b, halo);
  const w = [1, -1].map((s) => { const p = new THREE.Group(), q = new THREE.Mesh(wing, m); q.rotation.x = -Math.PI / 2; q.position.x = s * 0.05; q.scale.set(1, 1.3, 1); p.add(q); g.add(p); return p; }); g.visible = false; scene.add(g); return { g, w };
}
function fly(a, t) {
  const on = !!a.mothAt && a.shown && a.P.act !== 'groom'; if (!on) { if (moth) moth.g.visible = false; return; } if (!moth) moth = makeMoth(); const s = t / 1000, up = a.row.a === 'bat' ? 0.62 + Math.min(1, a.P.k) * 0.5 : a.row.a === 'go' ? 0.4 : 0.32, g = moth.g; g.visible = true;
  g.position.set(a.mothAt[0] + Math.sin(s * 2.3) * 0.16, heightAt(a.mothAt[0], a.mothAt[1]) + up + Math.sin(s * 5.1) * 0.08, a.mothAt[1] + Math.cos(s * 1.9) * 0.16); g.rotation.y = s * 1.4; moth.w[0].rotation.z = Math.sin(s * 34) * 0.9; moth.w[1].rotation.z = -Math.sin(s * 34) * 0.9;
}

// ---------------------------------------------------------------- what one hears and sees of an act
function perform(a, act, P) {
  const x = P.x, z = P.z, first = a.heard !== act; if (first) { a.heard = act; a.beat = -1; }
  const beat = (every) => { const n = Math.floor(P.k / every); if (n === a.beat) return false; a.beat = n; return true; };
  if (a.i === KAYA) {
    if (act === 'bark' && beat(0.645)) { say('woof', x, z, 0.62, 70); a.fig.mouth(0.12); } else if (act === 'bow' && first) say('wuff', x, z, 0.5); else if (act === 'sniff' && beat(1.4)) say('sniff', x, z, 0.4, 14); else if (act === 'scratch' && beat(1.2)) say('scratch', x, z, 0.4, 14); else if (act === 'sad' && beat(2.6)) say('whine', x, z, 0.4, 26); else if (act === 'eat' && beat(2.2)) say('munch', x, z, 0.45, 18);
    else if ((act === 'wag' && first) || (act === 'stroke' && beat(1.3))) { if (act === 'wag') a.fig.happy(1.4); say(act === 'wag' ? 'wuff' : 'pant', x, z, 0.4, 20); } else if (act === 'air' && first && a.row.p && a.row.p[3] === 2) say('yelp', x, z, 0.5);
  } else if (act === 'stroke') { if (P.n > 3) { if (P.k > 0.2 && beat(9)) say('hiss', x, z, 0.25, 20); } else if (beat(3.15)) say('purr', x, z, 0.6, 9); } else if (act === 'rub' && first) say('chirp', x, z, 0.45, 18); else if (act === 'arch' && first) say('hiss', x, z, 0.4); else if (act === 'swat' && P.k > 0.28 && beat(9)) say('bop', x, z, 0.6); else if (act === 'nap' && far(x, z) < 6 && beat(3.6)) say('purr', x, z, 0.18, 7); else if (act === 'eat' && beat(2.2)) say('munch', x, z, 0.35, 16); else if (act === 'groom' && beat(1.9)) say('lick', x, z, 0.3, 9); else if (act === 'stretch' && first) say('mew', x, z, 0.35, 24); else if (act === 'land' && first) say('pat', x, z, 0.35, 16);
  if (first && ((act === 'stroke' && !(a.i && P.n > 3)) || act === 'eat')) { fx('heal', { x, y: P.y + (a.i ? 0.45 : 0.8), z, color: '#ff9cc4', scale: 0.45 }); a.fig.happy(1.6); if (P.s === (net() ? net().you : 0) && act === 'stroke') a.offer = 6; }
}
const L = { x: 0, y: 0, z: 0, w: 0 };
function looksAt(a, P) {
  if (a.i === TORO && a.mothAt && moth && moth.g.visible) { L.x = moth.g.position.x; L.y = moth.g.position.y; L.z = moth.g.position.z; L.w = 4; return L; } const s = P.s >= 0 ? who(P.s) : null, p = s ? s.pos : far(P.x, P.z) < 9 ? G.player.pos : null; if (!p) return null; L.x = p.x; L.y = p.y + 1.45; L.z = p.z; L.w = 1; return L;
}
let floorY = 0, onGround = true;
/** Under a paw: the ground, or whatever built thing carries it. */
const floor = (x, z) => { if (onGround) return heightAt(x, z); const y = topAt(x, z); return Math.abs(y - floorY) < 0.35 ? y : floorY; };

function show(a, t, dt) {
  if (a.next && t >= a.next.t) take(a, a.next, true); if (!a.row) return; const P = placeAt(a.row, t, a.P), f = Math.exp(-dt * 5); a.ox *= f; a.oy *= f; a.oz *= f; a.oyaw *= Math.exp(-dt * 8); P.x += a.ox; P.y += a.oy; P.z += a.oz; P.yaw += a.oyaw;
  if (P.act === 'rub') { const w = Math.sin(P.k * 1.9) * 0.16; P.x += Math.sin(P.yaw) * w; P.z += Math.cos(P.yaw) * w; }
  const d = far(P.x, P.z), can = d < SEE && !atHome() && !(G.env && G.env.indoors); if (!can) { tag(a.i, NAMES[a.i], 0, 0, 0, 1e9); if (a.shown) { a.shown = false; a.fig.root.visible = false; } return; }
  if (!a.fig) { a.fig = makeFigure(a.i); scene.add(a.fig.root); } if (!a.shown) { a.shown = true; a.fig.root.visible = true; a.fig.place(); }
  a.offer -= dt; onGround = P.ground; floorY = P.y; a.skip = (a.skip + 1) % 3; a.fig.update(dt, P, { look: looksAt(a, P), floor, skipDraw: d > 45 && a.skip !== 0 }); const h = a.fig.head; tag(a.i, NAMES[a.i], h.x, h.y + (a.i ? 0.24 : 0.36), h.z, Math.hypot(d, P.y - G.player.pos.y)); if (d < 80) perform(a, P.act, P);
}
/** main.js, every frame. */
export function update(dt) {
  if (!playing) return; clock += dt * 1000; const live = !!net();
  turnOver();
  if (!live) { const p = G.player; me.x = p.pos.x; me.z = p.pos.z; me.dead = p.state === 'dead'; me.away = atHome(); if ((tick -= dt) <= 0) { tick = 0.2; own.tick(clock); } }
  const t = now(); for (const a of pets) show(a, t, dt); fly(pets[TORO], t); shots(); if (asked && performance.now() - asked.at > 4000) asked = null; if ((postT -= dt) <= 0) { postT = 0.1; aim(); }
}
function begin() {
  playing = true; clock = 1000; wasLive = false; for (const a of pets) { a.row = a.next = null; a.fedAt = -1e12; a.offer = 0; }
  own = new Strays({ cast: (m) => { if (!net()) hear(m); }, tell: (_p, m) => { if (!net()) hear(m); }, players: () => [me], foes: () => (G.enemies || []).filter((e) => e.alive && !e._wild && !e.hidden), world: () => { const w = G.env && WEATHER[G.env.weather]; return { h: G.time.hours, wet: w && w.wet ? 1 : 0 }; } }, Math.random, clock); own.welcome(me, clock);
}
/** Try things and checks: go to one of them; alone, let the two meet; where they are. */
export const visit = (i = KAYA) => { const P = pets[i].row && placeAt(pets[i].row, now(), {}); if (P) G.sys.player.teleport(P.x + 1.6, P.z + 1.6, Math.atan2(-1, -1)); return !!P; };
export const together = () => (net() || !own ? false : own.together(clock));
export const state = () => pets.map((a) => a.row && ({ name: NAMES[a.i], act: a.P.act, row: a.row.a, x: +a.P.x.toFixed(3), y: +a.P.y.toFixed(3), z: +a.P.z.toFixed(3), yaw: +a.P.yaw.toFixed(3), left: Math.round(a.row.t + lasts(a.row) - now()), shown: a.shown, tris: a.fig ? a.fig.root.children.reduce((s, m) => s + m.geometry.index.count / 3, 0) : 0 }));
/** For pictures and checks, alone only: Toro on a place of his, or either of them doing something. */
export function pose(i, act, ms = 8000, perch) { if (net() || !own) return false; const c = own.all[i], g = perch && PERCHES.find((p) => p.id === perch); own.meet = null; c.follow = null; c.next.length = 0; if (g) { const w = g.way[g.way.length - 1]; c.perch = g; c.row = { w: i, a: 'sit', t: clock, x: w[0], y: w[3], z: w[1], r: g.yaw, d: 0, s: -1 }; } own.set(c, clock, act, ms); return true; }
export const goTo = (perch) => { if (net() || !own) return false; const c = own.all[TORO]; c.next.length = 0; return own.toPerch(c, clock, PERCHES.find((p) => p.id === perch), 0.9); };
export function init(ctx) {
  scene = ctx.scene; on('net:st', fromServer); on('action:swing', onSwing); on('game:start', begin);
  on('mode:changed', ({ mode }) => { if (mode === 'title' || mode === 'boot') { playing = false; post.enabled = false; hideTags(); for (const a of pets) if (a.fig) { a.fig.root.visible = false; a.shown = false; } if (moth) moth.g.visible = false; } });
  if (G.mode !== 'boot' && G.mode !== 'title') begin();
}

// World: wildlife/bond.js
// Fighting and feeding wild animals, on this player's side. The rules (rules.js) decide everything: in a shared world the ones on the
// server (server/wilds.mjs), alone a copy in this window that answers with the same words. Here an answer becomes something to see.
//
// A wild animal near the hero stands in G.enemies like any monster, so every blow, skill and reaction can hit it. Its health never
// reaches nothing by itself: it is over when the rules say so.
import { G, on, emit, itemCount, removeItem } from '../../../../core.js';
import { ITEMS, HERO_IDS } from '../../content/data.js';
import { ELEMENTS_NET, HIT_KINDS } from '../../../../net/protocol.js';
import { RECRUITMENT_ENABLED, DEFS, HUNGRY_AGAIN, Wilds, statsOf } from './rules.js';
import { placeAt } from './herds.js';
import * as together from './together.js';
import { copy, neighbours } from '../../../../wildlife/sea/guise.js';

const IN = 18, OUT = 24;                 // metres: nearer than IN it can be fought, beyond OUT it cannot
const ANGRY = 9, WIND = 0.6, REST = 1.3;
const seen = new Map();                  // animal id -> { hp, gone, n, of, ate }
let own = null, byId = new Map(), H = null, wasLive = false, asked = null, offset = 0;

const net = () => (G.sys.net && G.sys.net.live ? G.sys.net : null);
const me = () => { const n = net(); return n ? n.you : 0; };
const toast = (text, kind = 'info') => emit('toast', { text, kind });
const fx = (kind, o) => { const f = G.sys.fx; if (f && f.spawn) f.spawn(kind, o); };
const view = (i) => { let s = seen.get(i); if (!s) seen.set(i, s = { hp: null, gone: false, n: 0, of: 0, ate: -1e12 }); return s; };
/** Seconds between this computer's clock and the server's, so that everybody sees the animals in the same places. */
export const clockOffset = () => (net() ? offset : 0);

/** hooks: { herds, animals, hearts(a, n), call(a), munch(a), drop(a, common, rare), bye(a, then), tamed(a), hide(a), home(a): puts it where it belongs now, full() } from index.js */
export function start(hooks) {
  H = hooks; byId = new Map(); for (const a of H.animals) if (a.i >= 0) byId.set(a.i, a);
  own = new Wilds(H.herds); seen.clear(); asked = null; neighbours(H.herds);
}
export function stop() { for (const a of byId.values()) release(a); byId = new Map(); own = null; }

// ---- talking to the rules -------------------------------------------------------------------------------------------------
function tell(t, m) {
  const n = net(); if (n) { if (n.wild) n.wild(t, m); return; }
  if (!own) return;
  const now = Date.now();
  if (t === 'whit') { const r = own.hit(m.i, 0, m.n, now); if (r) hear(r.won === undefined ? { a: 'hit', i: m.i, hp: r.hp, p: 0 } : { a: 'won', i: m.i, p: 0, l: r.left }); return; }
  const r = own.feed(m.i, 0, m.f, now);
  hear(r.why ? { a: 'no', i: m.i, why: r.why } : r.mine ? { a: 'mine', i: m.i, p: 0 } : { a: 'fed', i: m.i, p: 0, n: r.n, of: r.of });
}
const NO = { gone: 'It is gone already.', food: 'It does not like that.', wary: 'It is still frightened. Give it a little time.', full: 'It is still chewing.', far: 'Go a little closer.' };
function eaten(i) { if (asked && asked.i === i) { removeItem(asked.f, 1); asked = null; } }
export function hear(m) {
  if (!H) return;
  if (m.a === 'at') { together.hear(byId, m); return; }
  if (m.a === 'all') { offset = (m.w - Date.now()) / 1000; seen.clear(); for (const [i, hp] of m.l) { const s = view(i); s.hp = hp; s.gone = hp <= 0; } for (const a of byId.values()) settle(a); return; }
  if (m.a === 'back') { for (const i of m.l) { seen.delete(i); const a = byId.get(i); if (a) { settle(a); a.offx = a.offz = 0; H.home(a); } } return; }
  if (m.a === 'as') { for (const [i, g] of m.l) { const a = byId.get(i); if (a) a.as = { g, from: m.w / 1000 }; } return; }      // a Fisheph pretends (sea/guise.js)
  const a = byId.get(m.i), mine = m.p === me(); if (!a) return;
  const s = view(m.i);
  if (m.a === 'hit') { s.hp = m.hp; s.n = 0; settle(a); hurt(a, m.p); }
  else if (m.a === 'won') {
    s.gone = true; s.hp = 0; puff(a, false);
    const got = (m.l || []).find((q) => q[0] === me()); if (got) { H.drop(a, got[1], got[2]); emit('wildlife:won', { id: a.k.id }); }
  }
  else if (m.a === 'fed') {
    if (mine) { eaten(m.i); s.n = m.n; s.of = m.of; s.ate = Date.now(); a.friend = H.clock() + 60; toast(a.k.name + ' trusts you more: ' + m.n + ' of ' + m.of + '.', 'good'); emit('wildlife:fed', { id: a.k.id }); }
    happy(a, 3);
  } else if (m.a === 'mine') { if (mine && RECRUITMENT_ENABLED) { eaten(m.i); H.tamed(a); } happy(a, 5); s.gone = true; s.hp = 0; puff(a, true); }
  else if (m.a === 'no') { asked = null; if (m.why === 'gone') { s.gone = true; settle(a); } if (NO[m.why]) toast(NO[m.why], 'warn'); }
}
function happy(a, n) { a.hop = 0.6; a.joy = 1.6; a.chew = 1.3; H.hearts(a, n); H.munch(a); }
/** Gone in a soft cloud, after a last hop (index.js plays it and then calls back). */
function puff(a, kind) {
  release(a); if (!a.fig || !a.root.visible) return H.hide(a);
  H.call(a);
  H.bye(a, () => { fx('dust', { x: a.x, y: a.y + 0.3, z: a.z, radius: 1.3 }); fx('dust', { x: a.x, y: a.y + 0.8, z: a.z, radius: 0.8 }); if (!kind) fx('ring', { x: a.x, z: a.z, radius: 1.4, speed: 3, dur: 0.5, width: 0.25 }); H.hide(a); });
}

// ---- in a fight ----------------------------------------------------------------------------------------------------------------
function enlist(a) {
  const d = DEFS[a.k.id], es = statsOf(a.k); let hp = es.maxHp;
  const e = { id: 0, defId: d.id, def: d, name: d.name, tag: d.tag, level: d.level, elite: false, boss: false, external: true, x: a.x, y: a.y, z: a.z, yaw: a.yaw, radius: d.radius, height: d.height, hover: 0,
    maxHp: es.maxHp, atk: es.atk, defense: es.def, poise: d.poise, maxPoise: d.poise, shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, staggerT: 0, knockX: 0, knockZ: 0,
    hitFlash: 0, taunt: null, invuln: false, hidden: false, state: 'idle', stateT: 0, aggro: false, alive: true, removed: false, campId: null, group: 'wildlife', spawnX: a.x, spawnZ: a.z, mesh: null, _wild: a };
  Object.defineProperty(e, 'hp', { enumerable: true, get: () => hp, set: (v) => { hp = Math.max(1, Math.min(hp, v)); } });   // enemies.js heals everything after a teleport: not these
  Object.defineProperty(e, '_rules', { value: (v) => { hp = Math.max(1, v); } });                                                      // only the rules may raise it
  const s = seen.get(a.i); if (s && s.hp > 0) e._rules(s.hp);
  a.e = e; G.sys.enemies.adopt(e);
}
function release(a) { if (a.e && !a.e.removed && G.sys.enemies) G.sys.enemies.despawn(a.e); a.e = null; a.mad = null; }
/** Take over what the rules say about its health. */
function settle(a) { const s = seen.get(a.i); if (s && s.gone) { release(a); H.hide(a); } else if (a.e) a.e._rules(s && s.hp !== null ? s.hp : a.e.maxHp); }
export const gone = (a) => { const s = a.i >= 0 && seen.get(a.i); return !!(s && s.gone); };

function whereIs(slot) { const n = net(); if (!n || slot === n.you) return G.player.state === 'dead' ? null : G.player.pos; const f = n.heroes.get(slot); return f && !f.dead ? f.pos : null; }
/** Hurt by player `slot`: turn on them, or away from them, as its kind does. */
function hurt(a, slot) {
  const t = H.clock(), p = whereIs(slot); a.ouch = 1; a.flash = 0.09; a.sqV -= 3.4; a.friend = 0;
  if (p) { const dx = a.x - p.x, dz = a.z - p.z, l = Math.hypot(dx, dz) || 1; a.hx = dx / l; a.hz = dz / l; a.offx += a.hx * 0.35; a.offz += a.hz * 0.35; }
  if (DEFS[a.k.id].butt && p) { const m = a.mad; if (m) { m.until = t + ANGRY; m.slot = slot; } else { a.mad = { until: t + ANGRY, slot, ph: 'run', t: 0 }; H.call(a); } a.fleeT = -1e9; }
  else a.fleeT = Math.max(a.fleeT, t + (a.k.flee ? a.k.flee.secs : 2) * 1.4);
  if (a.k.flee && a.k.flee.herd) a.herd.scareT = t + 1;
}
/** A bold animal goes for whoever hurt it: runs up, lowers its head, butts, backs off. Returns { x, z, speed, face } or null. */
const _go = { x: 0, z: 0, speed: 0, yaw: 0 };
export function charge(a, dt, t) {
  const m = a.mad; if (!m) return null;
  const p = whereIs(m.slot), d = p ? Math.hypot(p.x - a.x, p.z - a.z) : 1e9;
  const h = G.sys.hunt, quiet = h && h.quiet && h.quiet(a.x, a.z);      // near a great beast's fight it keeps away
  if (t > m.until || d > 22 || !a.e || quiet) { a.mad = null; if (a.e) { a.e.aggro = false; a.e.state = 'idle'; } return null; }
  a.e.aggro = true; a.e.state = m.ph; m.t += dt;
  const near = 1.1 + DEFS[a.k.id].radius; _go.x = p.x; _go.z = p.z; _go.yaw = Math.atan2(p.x - a.x, p.z - a.z); _go.speed = 0;
  if (m.ph === 'run') { _go.speed = d > near ? 5.2 : 0; if (d <= near + 0.2) { m.ph = 'wind'; m.t = 0; m.yaw = _go.yaw; fx('telegraph', { x: a.x, z: a.z, shape: 'arc', yaw: m.yaw, range: near + 1, arc: 1.5, dur: WIND }); } }
  else if (m.ph === 'wind') {
    _go.yaw = m.yaw;
    if (m.t >= WIND) {
      G.player.climb?.strike?.(a.e);
      m.ph = 'rest'; m.t = 0; a.lunge = 1;
      if (m.slot === me() && G.sys.combat) G.sys.combat.enemyAttack(a.e, { type: 'arc', x: a.x, z: a.z, yaw: m.yaw, range: near + 1, arc: 1.5 }, { dmg: 1, element: 'none', knock: 4, heavy: false, kind: 'melee' });
    }
  } else if (m.t > REST) { m.ph = 'run'; m.t = 0; }
  return _go;
}

// ---- once a frame, after the animals moved -----------------------------------------------------------------------------------
let mendT = 0;
/** Alone: the Fishephs look around. In a shared world the server does this. */
function pretend() {
  const P = G.player, now = Date.now(), foes = (G.enemies || []).filter((e) => e.alive && !e._wild && Math.hypot(e.x - P.pos.x, e.z - P.pos.z) < 60);
  const l = copy(own, P.state === 'dead' ? [] : [{ x: P.pos.x, z: P.pos.z, hero: HERO_IDS.indexOf(P.heroId) }], foes, now, placeAt); if (l.length) hear({ a: 'as', l, w: now });
}
export function update(dt) {
  if (!own) return;
  const live = !!net();
  if (live !== wasLive) {                                     // into a shared world or out of it: the other rules count now
    wasLive = live; asked = null;
    if (!live) { offset = 0; seen.clear(); for (const [i, hp] of own.rows()) { const s = view(i); s.hp = hp; s.gone = hp <= 0; } for (const a of byId.values()) settle(a); }
  }
  if (!live && (mendT -= dt) <= 0) { mendT = 1; const l = own.tick(Date.now()); if (l.length) hear({ a: 'back', l }); pretend(); }
  if (asked && Date.now() - asked.at > 6000) asked = null;
  for (const a of byId.values()) {
    const can = a.want && a.fig && !a.baby && !a.held && !gone(a) && G.mode === 'play';
    if (!a.e) { if (can && a.dist < IN) enlist(a); continue; }
    if (a.e.removed) { a.e = null; continue; }
    if (!can || a.dist > OUT) { release(a); continue; }
    const e = a.e; e.x = a.x; e.y = a.y; e.z = a.z; e.yaw = a.yaw; e.hitFlash = Math.max(0, e.hitFlash - dt * 5); e.staggerT = Math.max(0, e.staggerT - dt);
  }
}
function onHit(ev) {
  const a = ev && ev.target === 'enemy' && ev.enemy && ev.enemy._wild; if (!a || !(ev.amount > 0)) return;
  const k = HIT_KINDS.indexOf(ev.kind), h = HERO_IDS.indexOf(ev.heroId); if (k < 0 || h < 0) return;
  tell('whit', { i: a.i, k, h, el: Math.max(0, ELEMENTS_NET.indexOf(ev.element)), n: Math.max(1, Math.round(ev.amount)), f: ev.crit ? 1 : 0 });
}

// ---- feeding ---------------------------------------------------------------------------------------------------------------------
export const isWild = (a) => a.i >= 0 && byId.get(a.i) === a;
export const foodFor = (a) => (a.k.food || []).find((id) => itemCount(id) > 0) || null;
/** The food to offer now, or null (nothing it likes in the bag, or it is still chewing). */
export function offer(a) { const s = seen.get(a.i); return s && Date.now() - s.ate < HUNGRY_AGAIN ? null : foodFor(a); }
export function feed(a, food) {
  if (!RECRUITMENT_ENABLED || asked) return false;
  if (H.full()) { toast('You have as many pets as you can look after. Open Your pets (P) to release one.', 'warn'); return false; }
  asked = { i: a.i, f: food, at: Date.now() }; tell('wfeed', { i: a.i, f: food }); return true;
}
/** Alone: my trapped animal becomes my pet, in a shared world trapping/animals.js does it. */
export function tame(i) { if (net() || !own || H.full() || !own.tame(i, Date.now())) return false; hear({ a: 'mine', i, p: 0 }); return true; }
/** What the prompt says about it: its hearts so far, or what it likes. */
export function hint(a) {
  const s = seen.get(a.i), of = DEFS[a.k.id].feeds, n = (s && s.n) || 0;
  if (n || foodFor(a)) return a.name + ' ' + '♥'.repeat(n) + '♡'.repeat(of - n);
  return a.name + ', likes ' + a.k.food.slice(0, 2).map((id) => (ITEMS[id] ? ITEMS[id].name : id)).join(' or ');
}
let wired = false;
export function init() { if (wired) return; wired = true; on('hit', onHit); on('net:wild', hear); }

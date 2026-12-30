// =============================================================================
// World — net/mobs.js
// Monsters a room shares. The server owns which exist, their HP and their end. One client moves each group ("mine"); on the other
// screens they are played back a moment late. Attacks run on every screen, each against that screen's own hero only.
// =============================================================================
import { seedFor } from '../worlds/dwamptopia/equipment/loot/table.js';
import { G, angleDelta, emit } from '../core.js';
import { CAMP_MAP, ENEMIES, BOSSES, HERO_IDS } from '../worlds/dwamptopia/content/data.js';
import { NET, PF, HIT, HIT_KINDS, EF, ENEMY_STATES, ELEMENTS_NET, REACTIONS_NET, STATUSES_NET, NO_TARGET } from './protocol.js';
import { createTrack, playback } from './play.js';
import * as heroes from './heroes.js';
import * as push from '../worlds/dwamptopia/battles/push/index.js';

const mobs = new Map(), groups = new Map();                 // server id -> enemy; group id -> { sim }
const BUSY_GRACE = 3;                                         // s a monster stays with somebody who opened a menu, when nobody else is there
let S = null, link = null, scene = null;                      // S: { enemies, combat, veyrhowl }
let hits = [], marks = [], lureT = 0, newest = 0;             // newest: time of the last snapshot
const busyAt = new Map();                                     // seat -> since when it reads, talks or looks away
export const stats = { sent: 0, refused: 0 };

export function init(ctx, l) {
  S = ctx; link = l; scene = ctx.scene;
  const ec = S.enemies.coop, cc = S.combat.coop, vc = S.veyrhowl.coop;
  ec.target = vc.target = target; ec.follow = vc.follow = follow;
  ec.send = send; vc.send = send;
  cc.report = report; cc.status = (e, id, dur, power) => {
    const i = STATUSES_NET.indexOf(id);
    if (i >= 0 && link.status === 'on' && marks.length < NET.MAX_STATUS) marks.push([e._net.id, i, Math.round(dur * 100) / 100, Math.round((power || 0) * 100) / 100]);
  };
}
export const count = () => mobs.size;
export const byNet = (id) => mobs.get(id) || null;

// ---- coming and going -------------------------------------------------------------------------------------------------------
export function start() { S.enemies.clearAll(); S.enemies.coop.on = true; mobs.clear(); groups.clear(); hits = []; marks = []; }
export function stop() { for (const e of [...mobs.values()]) forget(e); mobs.clear(); groups.clear(); hits = []; marks = []; S.enemies.coop.on = false; S.enemies.clearAll(); }
/** A fresh picture of the room follows: forget the old one. */
export function reset() { for (const e of [...mobs.values()]) forget(e); mobs.clear(); groups.clear(); hits = []; marks = []; }
function forget(e) {
  mobs.delete(e._net.id);
  if (e.boss) S.enemies.coop.boss(e, false);
  S.enemies.despawn(e);
}
const isMine = (g) => { const v = groups.get(g); return !!v && v.sim === link.you; };

export function group(m) {                                     // 'mob'
  groups.set(m.g, { sim: m.sim });
  for (const r of m.l) if (!mobs.has(r.i)) bring(m.g, r, m.more);
}
function bring(g, r, more) {
  const camp = CAMP_MAP[g] ? g : null, boss = g.startsWith('boss:') && !!BOSSES[r.d];
  let e = null;
  if (r.d === 'veyrhowl') { e = S.veyrhowl.summon(r.x, r.z, r.lv); if (e) e.maxHp = r.mh; }
  else e = S.enemies.coop.spawn({ d: r.d, n: r.n, lv: r.lv, x: r.x, z: r.z, camp, boss });
  if (!e) return;
  e._net = { id: r.i, g, mine: isMine(g), next: null, buf: [], track: createTrack(), pend: 0, tgt: NO_TARGET, aim: null, sent: null, sentAt: 0, move: null };
  mobs.set(r.i, e);
  if (g.startsWith('call:')) e._practice = true;
  if (r.o) { const o = mobs.get(r.o); if (o) { e._owner = o; e._arena = o._arena; } S.enemies.coop.aggro(e); if (more) G.sys.fx.spawn('elemBurst', { x: e.x, y: e.y + 0.5, z: e.z, element: e.def.element || 'none', radius: 1.2 }); }
  take(e, r);
}
/** Everything a row says about a monster. */
function take(e, r) {
  const state = ENEMY_STATES[r.s] || 'idle';
  e.maxHp = r.mh; e.hp = Math.max(1, r.hp); e._net.pend = 0;
  if (e.external) { if (r.x !== undefined && !e._net.buf.length && e._net.mine === false) e._net.buf.push({ t: 0, x: r.x, y: r.y, z: r.z, yaw: r.w, state, aggro: true, hidden: false, stun: false }); }
  else {
    if (r.x !== undefined) { e.x = r.x; e.y = r.y; e.z = r.z; e.yaw = r.w; }
    S.enemies.coop.shield(e, r.se ? elementOf(r.se) : null, r.sh, r.sm);
    if (e.boss) S.enemies.coop.boss(e, !!r.on, r.ph || 0, (r.iv || 0) / 1000);
    if (e.boss && r.sm > 0) S.enemies.coop.shield(e, r.se ? elementOf(r.se) : null, r.sh, r.sm);
    S.enemies.coop.assume(e, state, !!(r.f & EF.AGGRO), !!(r.f & EF.HIDDEN) && state === 'hidden');
  }
  if (r.au) { const el = elementOf(r.au[0]); if (el) { e.aura.element = el; e.aura.t = r.au[1] / 1000; } }
  for (const s of r.st || []) { const id = STATUSES_NET[s[0]]; if (id) S.combat.coop.farStatus(e, id, s[1], s[2]); }
}
const elementOf = (v) => (typeof v === 'number' ? (v > 0 ? ELEMENTS_NET[v] : null) : ELEMENTS_NET.indexOf(v) > 0 ? v : null);

export function gone(m) {
  if (m.e) { const e = mobs.get(m.e); if (e) forget(e); return; }
  for (const e of [...mobs.values()]) if (e._net.g === m.g) forget(e);
  groups.delete(m.g);
}
export function sim(m) {
  const g = groups.get(m.g) || { sim: -1 };
  g.sim = m.p; groups.set(m.g, g);
  const mine = m.p === link.you, rows = new Map((m.l || []).map((r) => [r.i, r]));
  for (const e of mobs.values()) {
    if (e._net.g !== m.g) continue;
    const was = e._net.mine;
    e._net.mine = mine; e._net.next = null; e._net.buf.length = 0; e._net.track.live = false; e._net.sent = null;
    if (mine) { const r = rows.get(e._net.id); if (r) take(e, r); } else if (was && !e.external) S.enemies.coop.assume(e, e.state === 'dead' ? 'idle' : e.state, e.aggro, e.hidden);
  }
  if (mine) for (const r of rows.values()) if (!mobs.has(r.i)) bring(m.g, r);
}

// ---- HP, statuses, deaths ------------------------------------------------------------------------------------------------------
/** combat.js: my hero hit a shared monster. */
function report(e, kind, heroId, element, amount, crit, heavy, onShield, poise, rx) {
  const k = HIT_KINDS.indexOf(kind), h = HERO_IDS.indexOf(heroId);
  if (k < 0 || h < 0 || link.status !== 'on') return;
  const el = Math.max(0, ELEMENTS_NET.indexOf(element)), au = e.aura && e.aura.element ? ELEMENTS_NET.indexOf(e.aura.element) : 0;
  hits.push([e._net.id, k, h, el, Math.round(amount), (crit ? HIT.CRIT : 0) | (heavy ? HIT.HEAVY : 0) | (onShield ? HIT.SHIELD : 0), onShield ? -1 : au, Math.min(1000, Math.round(poise || 0)), rx ? REACTIONS_NET.indexOf(rx.id) : -1]);
  if (!onShield) e._net.pend += amount;
  stats.sent++;
}
export function flush() {
  while (hits.length) link.send({ t: 'hit', l: hits.splice(0, NET.MAX_HITS) });
  if (marks.length) link.send({ t: 'sts', l: marks.splice(0, NET.MAX_STATUS) });
}
export function struck(m) {                                     // 'h'
  for (const [id, slot, kind, el, amount, flags, aura, poise, rx, hp, shield, v, up] of m.l) {
    const e = mobs.get(id);
    if (!e || e._dying || !e.alive) continue;
    const own = slot === link.you, onShield = !!(flags & HIT.SHIELD);
    if (own && !onShield) e._net.pend = Math.max(0, e._net.pend - amount);
    if (!own) e._net.pend = Math.max(0, e._net.pend);
    e.hp = Math.max(1, hp - e._net.pend);
    if (e.shield) {
      const broke = !own && e.shield.hp > 0 && shield <= 0;
      e.shield.hp = shield;
      if (broke) { e.staggerT = Math.max(e.staggerT || 0, 3); emit('shield:break', { enemy: e, element: e.shield.element, x: e.x, y: e.y + e.height * 0.5, z: e.z }); }
    }
    // the room gives every hit its push once; only the game that moves the monster applies it (src/worlds/dwamptopia/battles/push/)
    if (v > 0 && e._net.mine && !e.external) { const q = heroes.get(slot), n = e._net; push.onTold(e, v, up, own || !q ? (n.fromX ?? G.player.pos.x) : q.pos.x, own || !q ? (n.fromZ ?? G.player.pos.z) : q.pos.z); }
    if (own) continue;
    const f = heroes.get(slot), from = f ? f.pos : G.player.pos, k = HIT_KINDS[kind], heavy = !!(flags & HIT.HEAVY);
    if (e._net.mine) {
      S.combat.coop.strike(e, k, poise, heavy, onShield);
      if (e.external) S.veyrhowl.coop.struck(e, amount, from.x, from.z); else S.enemies.coop.aggro(e);
    } else e.hitFlash = 1;
    if (aura >= 0) S.combat.coop.aura(e, aura > 0 ? ELEMENTS_NET[aura] : null, rx >= 0);
    if (k !== 'dot' && heroes.get(slot) && G.sys.fx) {
      const d = Math.hypot(from.x - e.x, from.z - e.z) || 1, r = Math.min(e.radius, d);
      G.sys.fx.spawn('hitSpark', { x: e.x + (from.x - e.x) / d * r, y: e.y + e.height * 0.55, z: e.z + (from.z - e.z) / d * r, element: ELEMENTS_NET[el] || 'none', heavy, crit: !!(flags & HIT.CRIT) });
    }
  }
}
export function health(m) {                                      // 'hp'
  for (const [id, hp, shield, max, shieldMax] of m.l) {
    const e = mobs.get(id);
    if (!e || !e.alive) continue;
    e.maxHp = max; e.hp = Math.max(1, hp); e._net.pend = 0;
    if (!e.external) S.enemies.coop.shield(e, m.se ? elementOf(m.se) : e.shield ? e.shield.element : e.def.shield ? e.def.shield.element : null, shield, shieldMax);
  }
}
export function statuses(m) { for (const [id, st, dur, power, slot] of m.l) { const e = mobs.get(id); if (e && slot !== link.you) S.combat.coop.farStatus(e, STATUSES_NET[st], dur, power); } }
export function kill(m) {
  const mine = m.who && m.who.includes(link.you);
  let e = mobs.get(m.e);
  mobs.delete(m.e);
  if (!e) { if (mine) reward(m); return; }
  if (mine && !m.fuse) { S.combat.coop.reward(e, seedFor(m.sd || 1, link.you), m.by === link.you); if (e.external) S.veyrhowl.coop.fall(e); }
  else if (e.external) S.veyrhowl.coop.fall(e);
  else S.enemies.coop.fade(e, !!m.fuse);
}
/** A reward for a monster this screen does not show (it fell while the line was down). */
function reward(m) {
  const boss = !!BOSSES[m.d], def = ENEMIES[m.d] || BOSSES[m.d];
  if (!def || m.fuse) return;
  S.combat.coop.reward({ id: 0, defId: m.d, def, name: def.name, tag: def.tag, level: m.lv, elite: !!def.elite, boss, x: m.x, y: m.y, z: m.z, radius: 0.6, height: 1, alive: false, removed: true,
    group: m.add || String(m.g).startsWith('call:') ? 'summon' : boss ? 'boss' : 'camp', campId: CAMP_MAP[m.g] ? m.g : null, aura: { element: null, t: 0 }, statuses: {}, shield: null }, seedFor(m.sd || 1, link.you));
  if (boss) S.enemies.coop.bossWon(m.d, m.x, m.y, m.z);
}
export function campCleared(m) {
  const c = CAMP_MAP[m.id];
  if (!c || !m.who || !m.who.includes(link.you)) return;
  const first = !G.world.campsEver[m.id];
  G.world.camps[m.id] = G.time.playSec; G.world.campsEver[m.id] = true;
  emit('camp:cleared', { campId: m.id, x: c.x, z: c.z, first });
}
export function boss(m) {
  const e = mobs.get(m.r && m.r.i);
  if (!e) return;
  take(e, { ...m.r, on: m.on });
}

// ---- movement and attacks -------------------------------------------------------------------------------------------------------
export function sample(time, rows) {
  newest = time;
  for (const r of rows) {
    const e = mobs.get(r.id);
    if (!e || e._net.mine) continue;
    const b = e._net.buf, last = b[b.length - 1], v = { t: time, x: r.x, y: r.y, z: r.z, yaw: r.yaw, state: ENEMY_STATES[r.state], aggro: !!(r.flags & EF.AGGRO), hidden: !!(r.flags & EF.HIDDEN), stun: !!(r.flags & EF.STUN) };
    // it stood still and nothing was sent: it starts from there now, not back then
    if (last && time - last.t > 150) b.push({ ...last, t: time - 1000 / NET.TICK_HZ });
    b.push(v); if (b.length > 20) b.shift();
    e._net.tgt = r.target;
  }
}
const _f = { x: 0, y: 0, z: 0, yaw: 0, state: 'idle', aggro: false, hidden: false, stun: false };
function follow(e) {
  const b = e._net.buf;
  if (!b.length) return null;
  const m = playback(e._net.track, b, link.frameTime, 9, newest, link.localTime), a = m.a, c = m.c, k = m.k, s = k > 0.5 ? c : a;
  _f.x = m.x; _f.y = m.y; _f.z = m.z; _f.yaw = a.yaw + angleDelta(a.yaw, c.yaw) * k;
  _f.state = s.state; _f.aggro = s.aggro; _f.hidden = s.hidden; _f.stun = s.stun;
  return _f;
}
const alive = () => G.mode !== 'dead' && G.mode !== 'title' && Object.values(G.party.heroes).some((h) => h.unlocked && h.hp > 0);
/** Seconds this player has been reading, talking or away (a menu, a dialogue, a hidden tab): nothing can hurt them then. 0 = in the game. */
function away(slot, busy) {
  if (!busy) { busyAt.delete(slot); return 0; }
  if (!busyAt.has(slot)) busyAt.set(slot, G.time.now);
  return Math.max(0.001, G.time.now - busyAt.get(slot));
}
/** Who a monster is after: the nearest who is free to fight. Somebody in a menu is no shield for the others, and when nobody else is there
 *  the monster loses interest after a moment. Returns false when it is not this player. */
function target(e, out) {
  const n = e._net, own = G.player.pos;
  let slot = n.tgt;
  if (n.mine) {
    const held = e._atk && (e.state === 'windup' || e.state === 'active') || (e.external && n.move && n.move.name !== 'chase');
    const hx = e.spawnX === undefined ? e.x : e.spawnX, hz = e.spawnZ === undefined ? e.z : e.spawnZ, leash = (e.def && e.def.leash) || 60;
    let best = NO_TARGET, bd = 1e9, cur = 1e9, near = false;
    const each = (fn) => {
      if (alive()) fn(link.you, own, away(link.you, G.mode === 'menu' || G.mode === 'dialogue'));
      for (const f of heroes.all()) if (f.seen && !f.dead && !f.idle) fn(f.slot, f.pos, away(f.slot, (f.flags & (PF.BUSY | PF.AWAY)) !== 0));
    };
    each((s, p, w) => { if (!w && Math.hypot(p.x - hx, p.z - hz) < leash) near = true; });
    each((s, p, w) => {
      const d = Math.hypot(p.x - e.x, p.z - e.z);
      if (w && (near || w > BUSY_GRACE)) { if (held && s === slot) cur = d; return; }        // an attack that has begun is finished first
      if (s === slot) cur = d;
      if (d < bd) { bd = d; best = s; }
    });
    if (cur === 1e9 || (!held && bd < cur - 1.5)) slot = best;              // stay with someone unless another is clearly nearer
    n.tgt = slot;
  }
  const f = slot === link.you || slot === NO_TARGET ? null : heroes.get(slot);
  const p = f ? f.pos : own;
  n.aim = f ? f.pos : null;
  out.x = p.x; out.y = p.y; out.z = p.z; out.up = f ? !f.dead : slot === link.you && alive();
  return !f && slot === link.you;
}
function send(kind, e, a) {
  if (!e._net) return;
  const id = e._net.id, i = Math.max(0, e._atkI);
  if (kind === 'foe') link.send({ t: 'foe', e: id, i: a.i, y: angleDelta(0, a.y), x: a.x, z: a.z, s: a.s });
  else if (kind === 'adds') link.send({ t: 'adds', e: id, i, l: a });
  else link.send({ t: kind, e: id, i });                                    // fuse, ward
}
export function foe(m) {
  const e = mobs.get(m.e);
  if (!e || e._net.mine) return;
  const q = { i: m.i, y: m.y, x: m.x, z: m.z, s: m.s, at: G.time.now + Math.max(0, link.delay - link.trip) / 1000 };      // when playback gets to the moment it was sent
  if (e.external) S.veyrhowl.coop.order(e, q); else S.enemies.coop.attack(e, q);
}
export function lured(m) { for (const id of m.l) { const e = mobs.get(id); if (e && e._net.mine && !e.boss) e.taunt = { x: m.x, z: m.z, t: 1.3 }; } }

/** Rows for the state message: only monsters I move, only what changed (and everything again now and then). */
export function rows(now) {
  const out = [];
  for (const e of mobs.values()) {
    const n = e._net;
    if (!n.mine || !e.alive || e._dying || e.removed || out.length >= NET.MAX_SIM) continue;
    let st = ENEMY_STATES.indexOf(e.external ? 'combat' : e.state);
    if (st < 0) st = 1;
    const r = { id: n.id, x: e.x, y: e.y, z: e.z, yaw: e.yaw, state: st, flags: (e.aggro ? EF.AGGRO : 0) | (e.hidden ? EF.HIDDEN : 0) | (e._stun ? EF.STUN : 0), target: e.aggro ? n.tgt : NO_TARGET }, p = n.sent;
    if (p && now - n.sentAt < 2000 && Math.abs(p.x - r.x) + Math.abs(p.y - r.y) + Math.abs(p.z - r.z) < 0.03 && Math.abs(angleDelta(p.yaw, r.yaw)) < 0.03 && p.state === r.state && p.flags === r.flags && p.target === r.target) continue;
    n.sent = r; n.sentAt = now; out.push(r);
  }
  return out;
}
/** A decoy of mine calls monsters that somebody else moves. */
export function lures(dt) {
  if ((lureT -= dt) > 0) return;
  lureT = 0.6;
  let l = null, at = null;
  for (const e of mobs.values()) if (!e._net.mine && e.taunt && e.taunt.t > 0) { (l || (l = [])).push(e._net.id); at = e.taunt; }
  if (l) link.send({ t: 'lure', l: l.slice(0, NET.MAX_STATUS), x: at.x, z: at.z });
}

// World server — duel.mjs
// Friendly fire. Everything that matters is decided here: whether both players have it on, whether the place and the moment allow it,
// whether the move was really made, reaches that far and has a blow left, and how much it takes. A client only names the move and the
// player it met; there is no field for an amount. Loaded by rooms.mjs.
//
// Client says:  ff {on}                 switch it on (counts after DUEL.ARM seconds) or off (refused for DUEL.HOLD seconds after a blow)
//               blow {p, k, h, i, n}    my move k (hero h, step i) met player p with its blow n; n -1: its lasting area
//               guard {k}               I press parry (0) or dash (1) now
//               took {n, r}             blow n reached me and ended so (TOOK in src/worlds/dwamptopia/battles/duel/rules.js)
// Server says:  ff {p, on, in?, left?}  player p has it on or off. in: seconds until it counts. left: it stays on for so long (only to them)
//               blow {n, p, k, h, f, w, x, z}   to the one who is hit: f = share of full health, w 1 = heavy, x z = push in m/s
//               struck {p, q, r, f, h?, l?}     how p's blow against q ended. To q also: hero h has the share l left in this bout
//               fell {p, q, h, out}     the server's count for q's hero h ran out, by p. out 1: it was q's last, the bout is over
//
// The bout: from the first blow the server counts each hero's health itself, down by the blows it let through, up by the heals it gave
// (heals.mjs), and decides from that who falls. A blow is dodged or parried only if the press reached the server in time. When somebody
// leaves, the bout is over: there is no winner, and nothing is ever paid for one.
import { C } from '../src/core.js';
import { AREAS, HEROES, HERO_IDS } from '../src/worlds/dwamptopia/content/data.js';
import { ACTION_KINDS, NET, PF } from '../src/net/protocol.js';
import { BOUT, DUEL, TOOK } from '../src/worlds/dwamptopia/battles/duel/rules.js';
import { canParry, kitOf, weaponTypes } from '../src/worlds/dwamptopia/equipment/arms.js';
import { isInt } from './rules.mjs';
import { pushPlayer } from './push.mjs';

const LATE = 1500, SLACK = 3, UP = 6, AREA_REACH = 24, AREA_GAP = 350;     // ms, metres
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), r2 = (v) => Math.round(v * 100) / 100, r4 = (v) => Math.round(v * 1e4) / 1e4;
const village = AREAS.find((a) => a.id === DUEL.VILLAGE);

// ---- what every move can do: movesFor(hero, weapon type)[kind][step] = { life ms, hits: [{ f, reach, count, heavy }], area: { f } | null } ------------
const reachOf = (s) => (s.type === 'proj' ? s.speed * s.life + (s.aoe || 0) : s.type === 'line' ? s.length : s.type === 'arc' ? s.range : s.radius + Math.abs(s.offset || 0));
const share = (k, mult) => Math.min(DUEL.MOST[k], mult * DUEL.PER_MULT);
function move(k, a) {
  const far = Math.abs((a.motion && a.motion.dist) || 0), hits = (a.hits || []).map((x) => (x.shape && x.mult > 0 ? { f: share(k, x.mult), reach: reachOf(x.shape) + far, count: x.shape.count || 1, heavy: !!x.heavy } : null));
  const fx = (a.effects || []).filter((e) => Math.max(e.mult || 0, e.burstMult || 0, e.endMult || 0) > 0);
  const shot = Math.max(0, ...(a.hits || []).map((x) => (x.shape && x.shape.type === 'proj' ? x.shape.life : 0))), lasts = Math.max(0, ...fx.map((e) => (e.dur || 0) + (e.delay || 0)));
  return { life: (a.dur + shot) * 1000, areaLife: (a.dur + lasts) * 1000, hits, area: fx.length ? { f: share(k, Math.max(...fx.map((e) => e.mult || 0)) || DUEL.PER_MULT) } : null };
}
const movesWith = (id, type) => {
  const h = kitOf(id, type);
  return { normal: h.normal.map((a) => move('normal', a)), charged: [move('charged', h.charged)], skill: [move('skill', h.skill)], ult: [move('ult', h.ult)],
    plunge: [{ life: 1500, areaLife: 0, hits: [{ f: share('plunge', h.plunge.mult), reach: h.plunge.radius, count: 1, heavy: true }], area: null }] };
};
const ALL = HERO_IDS.map((id) => new Map(weaponTypes().map((t) => [t, movesWith(id, t)])));
export const movesFor = (h, type) => ALL[h].get(type) || ALL[h].get(HEROES[HERO_IDS[h]].weaponType);
export const MOVES = HERO_IDS.map((id, h) => movesFor(h));                                   // each with their own type

// ---- who can be hurt now ------------------------------------------------------------------------------------------------------------
export const duelCard = (p) => (p.ffAt ? { d: 1 } : {});
/** The player joined, travelled or lies on the ground: a quiet moment follows. */
export function settle(p, now) { p.calmT = now + DUEL.CALM * 1000; }
const armed = (p, now) => !!p.ffAt && now >= p.ffAt;
const safe = (p, now) => !p.here || p.gone || p.dead || !(p.hp > 0) || (p.flags & (PF.BUSY | PF.AWAY | PF.HOME)) !== 0 || now < (p.calmT || 0) || now - p.satNow < DUEL.CALM * 1000 || flat(p, village) <= village.r;

/** An accepted action (rooms.mjs checked the hero, the rest and the rate): only its own blows count, each once for each player. */
export function duelAct(p, k, h, i, now) { (p.did || (p.did = Object.create(null)))[h + k + (k === 'normal' ? i : 0)] = { at: now, mv: movesFor(h, p.prof.heroes[h] && p.prof.heroes[h].type)[k][k === 'normal' ? i : 0], met: new Map(), free: k === 'skill' || k === 'ult' ? ((HEROES[HERO_IDS[h]][k].iframes || [0, 0])[1]) * 1000 : 0 }; }

// ---- the bout: what each hero has left, by the server's own count -----------------------------------------------------------------------
const bout = (q, now) => (q.bout && now - q.bout.at <= DUEL.HOLD * 1000 ? q.bout : (q.bout = null));
/** What the hero on the field has left in a running bout, or null: heals.mjs goes by this and not by what the player reports. */
export const boutLeft = (q, now) => { const b = bout(q, now); return b && b.left[q.hero] !== undefined ? b.left[q.hero] : null; };
/** The server healed hero h of this player by share f. */
export function boutHeal(q, h, f, now) { const b = bout(q, now); if (b && b.left[h] > 0) b.left[h] = Math.min(1, b.left[h] + f); }
function near(room, q, msg, also) { const s = JSON.stringify(msg); for (const o of room.present()) if (o !== q && (o === also || flat(o, q) <= NET.SEE_PLAYER)) o.link.raw(s); }

/** Blow t against q is over: turned, or it stands and is counted. */
function resolve(room, q, t, r, now) {
  q.taking.splice(q.taking.indexOf(t), 1);
  const b = bout(q, now); if (!b) return;
  const said = { t: 'struck', p: t.p.slot, q: q.slot, r, f: 0 };
  if (r === TOOK.HIT) { said.f = t.f; b.left[t.h] = Math.max(0, r4(b.left[t.h] - t.f)); if (b.left[t.h] < 0.005) b.left[t.h] = 0; }
  near(room, q, said, t.p);
  if (q.here) q.link.send({ ...said, h: t.h, l: b.left[t.h] });
  if (b.left[t.h] > 0) return;
  const last = q.prof.heroes.every((x, h) => !x || b.left[h] === 0), msg = { t: 'fell', p: t.p.slot, q: q.slot, h: t.h, out: last ? 1 : 0 };
  q.taking = q.taking.filter((x) => x.h !== t.h);
  near(room, q, msg, t.p); if (q.here) q.link.send(msg);
  if (last) { endBout(room, q); settle(q, now); }
}
/** Nobody won: the counts and the open blows of this player are forgotten, and whoever fought only them is free as well. */
export function endBout(room, p) {
  p.bout = null; p.taking = []; p.foughtT = -1e9; p.guards = null;
  for (const q of room.seated()) {
    if (q === p) continue;
    if (q.taking) q.taking = q.taking.filter((t) => t.p !== p);
    if (q.flow) q.flow.delete(p);
    if (!q.foes || !q.foes.delete(p) || q.foes.size) continue;
    q.bout = null; q.foughtT = -1e9;
  }
  p.foes = null;
}
/** Blows nobody answered stand. */
export function duelTick(room, now) { for (const q of room.seated()) if (q.taking && q.taking.length) for (const t of [...q.taking]) if (now - t.at > BOUT.ANSWER && q.taking.includes(t)) resolve(room, q, t, TOOK.HIT, now); }

/** Did a press of kind k reach the server in time for blow t? A parry turns one blow and the rest of its swing, a dash all it runs through. */
function pressed(q, t, k) {
  if (!k && (t.h !== q.hero || !canParry(q.prof.heroes[t.h]?.equippedType))) return false;
  const g = q.guards && q.guards.list; if (!g) return false;
  const lo = t.at - (k ? C.DASH_IFRAME * 1000 : BOUT.PARRY) - (k ? 50 : 0), hi = t.at + BOUT.DELAY + (k ? 0 : BOUT.LATE);
  const i = g.findIndex((x) => x.k === k && x.at >= lo && x.at <= hi);
  if (i < 0) return false;
  if (!k) g.splice(i, 1);
  return true;
}
/** A move of q's own during which nothing touches them (its `iframes`), as announced. */
function untouchable(q, now) {
  for (const key in q.did) { const d = q.did[key]; if (d.free && now - d.at < d.free) return true; }
  return false;
}

export function addDuel(SAY) {
  SAY.ff = (link, p, room, m, now) => {
    if (m.on !== 0 && m.on !== 1) return link.trouble(10, 'friendly fire');
    if (now - (p.ffT || -1e9) < 250) return link.trouble(0.5, 'friendly fire rate');
    p.ffT = now;
    if (m.on) {
      if (!p.ffAt) { p.ffAt = now + DUEL.ARM * 1000; p.foughtT = -1e9; }
      return room.cast({ t: 'ff', p: p.slot, on: 1, in: r2(Math.max(0, p.ffAt - now) / 1000) });
    }
    if (!p.ffAt) return undefined;
    const left = DUEL.HOLD * 1000 - (now - p.foughtT);
    if (left > 0) return link.send({ t: 'ff', p: p.slot, on: 1, left: r2(left / 1000) });
    p.ffAt = 0;
    return room.cast({ t: 'ff', p: p.slot, on: 0 });
  };

  SAY.blow = (link, p, room, m, now) => {
    if (!isInt(m.p, 0, NET.MAX_PLAYERS - 1) || !ACTION_KINDS.includes(m.k) || !isInt(m.h, 0, HERO_IDS.length - 1) || !isInt(m.i, 0, 7) || !isInt(m.n, -1, 7)) return link.trouble(10, 'blow');
    const did = p.did && p.did[m.h + m.k + m.i], mv = (did && did.mv) || movesFor(m.h, p.prof.heroes[m.h] && p.prof.heroes[m.h].type)[m.k][m.i], b = mv && (m.n < 0 ? mv.area : mv.hits[m.n]), q = room.players[m.p];
    if (!b || m.p === p.slot) return link.trouble(10, 'blow');
    if (!q || !q.here) return undefined;
    if (!armed(p, now) || !armed(q, now)) return link.trouble(0.2, 'blow without leave');
    if (safe(p, now) || safe(q, now)) return undefined;
    if (!did || now - did.at > (m.n < 0 ? mv.areaLife : mv.life) + LATE) return link.trouble(0.5, 'blow unannounced');
    if (flat(p, q) > (m.n < 0 ? AREA_REACH : b.reach) + SLACK || Math.abs(p.y - q.y) > (m.n < 0 || b.count > 1 || b.reach > 12 ? AREA_REACH : UP)) return link.trouble(0.5, 'blow range');
    const key = q.slot + ':' + m.n, met = did.met.get(key);
    if (m.n < 0 ? met && now - met < AREA_GAP : (met || 0) >= b.count) return link.trouble(0.5, 'blow rate');
    did.met.set(key, m.n < 0 ? now : (met || 0) + 1);
    const known = bout(q, now), own = bout(p, now);
    if (own && own.left[m.h] === 0) return undefined;                                    // the fallen strike nobody, whatever their game shows
    if (known && known.left[q.hero] === 0) return undefined;                             // that hero has fallen already
    if (now - (q.hurtT || -1e9) < C.HIT_IFRAME * 1000 || now - (q.turnT || -1e9) < BOUT.AGAIN || untouchable(q, now)) return undefined;     // the same grace as after a monster's blow
    // one player can only take so much from another in a while, whatever moves they claim
    const from = q.flow || (q.flow = new Map()), s = from.get(p) || { v: DUEL.STORE, at: now };
    s.v = Math.min(DUEL.STORE, s.v + (now - s.at) / 1000 * DUEL.FLOW); s.at = now; from.set(p, s);
    for (const k of from.keys()) if (k.gone) from.delete(k);
    const f = r4(Math.min(b.f, s.v));
    if (f < 0.005) return undefined;
    s.v -= f;
    p.foughtT = q.foughtT = q.hurtT = now;
    for (const [me, foe] of [[p, q], [q, p]]) {
      const c = bout(me, now) || (me.bout = { at: now, left: {} }); c.at = now; (me.foes || (me.foes = new Set())).add(foe);
      if (c.left[me.hero] === undefined) c.left[me.hero] = me.hp;                        // what it had when it came into the bout; from here on only the server counts
    }
    const v = pushPlayer(p, q, { knock: m.n < 0 ? 0 : b.heavy ? 8 : 4, heavy: !!b.heavy }, now), n = room.blows = ((room.blows || 0) + 1) % 1e9;
    (q.taking || (q.taking = [])).push({ n, p, f, h: q.hero, at: now });
    q.link.send({ t: 'blow', n, p: p.slot, k: m.k, h: m.h, f, w: b.heavy ? 1 : 0, x: v.x, z: v.z });
    return undefined;
  };

  SAY.guard = (link, p, room, m, now) => {
    if (m.k !== 0 && m.k !== 1) return link.trouble(10, 'guard');
    if (m.k === 0 && !canParry(p.prof.heroes[p.hero]?.equippedType)) return undefined;
    const g = p.guards || (p.guards = { list: [], v: [BOUT.STORE, BOUT.STORE], at: now });
    g.v[0] = Math.min(BOUT.STORE, g.v[0] + (now - g.at) / BOUT.PRESS_EVERY); g.v[1] = Math.min(BOUT.STORE, g.v[1] + (now - g.at) / BOUT.DASH_EVERY); g.at = now;
    if (g.v[m.k] < 1) return link.trouble(0.2, 'guard rate');
    g.v[m.k]--; g.list = g.list.filter((x) => now - x.at < 2000); g.list.push({ k: m.k, at: now });
    return undefined;
  };

  SAY.took = (link, p, room, m, now) => {
    if (!isInt(m.n, 0, 1e9) || !isInt(m.r, 0, 2)) return link.trouble(10, 'took');
    const t = (p.taking || []).find((x) => x.n === m.n);
    if (!t) return undefined;                                                            // answered already, or too late
    let r = m.r;
    if (r !== TOOK.HIT && !pressed(p, t, r === TOOK.DODGED ? 1 : 0)) { r = TOOK.HIT; link.trouble(0.2, 'turned without a press'); }
    if (r !== TOOK.HIT) { p.hurtT = -1e9; if (r === TOOK.PARRIED) p.turnT = now; }
    return resolve(room, p, t, r, now);
  };
}

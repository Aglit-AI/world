// World server — heals.mjs
// Healing in a shared world. A client only says which potion it opens (and where it throws one); healing skills follow from the
// `act` it already sends. How much, who is close enough, how often and never above full health are decided here, from
// src/worlds/dwamptopia/equipment/potions/list.js. Loaded by rooms.mjs.
//
// Client says:  heal {id, x?, z?}        I use potion `id`; a flask lands at x, z. Any other field is ignored.
// Server says:  heal {p, id, x?, z?, on?, n?, l}  p used it; l: [[slot, share, benched?]] = that player's hero gets this share of full health (0..1).
//                                        on 1: a later part of one already begun, n: how many parts are still to come.
//                                        benched: the same skill also heals that player's other heroes by this share.
//               healno {id, code, left?} not used, keep it: 'rest' (seconds left), 'full', 'far', 'down'.
// A potion is used up only when the server's `heal` with one's own seat comes back.
import { heightAt } from '../src/core.js';
import { HERO_IDS } from '../src/worlds/dwamptopia/content/data.js';
import { NET } from '../src/net/protocol.js';
import { boutHeal, boutLeft } from './duel.mjs';
import { POTIONS, SKILL_HEALS } from '../src/worlds/dwamptopia/equipment/potions/list.js';

const SLACK = 350;          // ms of a rest forgiven: messages bunch up on a slow line
const FRESH = 700;          // ms until a client's own position message shows what it was given
const UP = 7;               // metres above or below: nobody is healed through a cliff
const LEAST = 0.006;        // less than this is not worth a word
const flat = (a, x, z) => Math.hypot(a.x - x, a.z - z), r2 = (v) => Math.round(v * 100) / 100, r4 = (v) => Math.floor(v * 1e4) / 1e4;

const can = (q) => q.here && !q.dead && !q.away && q.hp > 0;
/** Share of full health this player's hero still lacks, counting what was given and not yet reported back. */
function lacks(q, now) {
  const left = boutLeft(q, now); if (left !== null) return 1 - left;                     // friendly fire: the server's own count
  const m = (q.mends || []).filter((g) => now - g.at < FRESH && g.hero === q.hero); q.mends = m;
  return Math.max(0, 1 - q.hp - m.reduce((n, g) => n + g.f, 0));
}
/** Give at most `share`, never above full. Returns what was given. */
function give(q, share, now) {
  if (!can(q)) return 0;
  const sheet = q.prof.heroes[q.hero], f = r4(Math.min(share * ((sheet && sheet.mend) || 1), lacks(q, now)));
  if (f < LEAST) return 0;
  (q.mends || (q.mends = [])).push({ f, at: now, hero: q.hero });
  boutHeal(q, q.hero, f, now);
  return f;
}
/** Everything this player lacks, for every hero of theirs (healer.mjs decided that they may have it). */
export function mendAll(q, now) {
  const f = r4(lacks(q, now)); if (f > 0) (q.mends || (q.mends = [])).push({ f, at: now, hero: q.hero });
  q.prof.heroes.forEach((s, h) => { if (s) boutHeal(q, h, 1, now); });
}
function tell(room, x, z, msg) { const s = JSON.stringify(msg); for (const q of room.present()) if (flat(q, x, z) <= NET.SEE_PLAYER || q.slot === msg.p) q.link.raw(s); }
/** Everybody within `radius`. `owner` also gets `benched` for the heroes not on the field. */
function circle(room, x, y, z, radius, share, now, owner = null) {
  const l = [];
  for (const q of room.present()) {
    if (!can(q) || flat(q, x, z) > radius || Math.abs(q.y - y) > UP) continue;
    const f = give(q, share, now);
    // Skill pulses also cleanse allies at full HP. A thrown flask only reports actual healing.
    if (q === owner) { q.prof.heroes.forEach((s, h) => { if (s && h !== q.hero) boutHeal(q, h, share, now); }); l.push([q.slot, f, share]); } else if (owner || f) l.push([q.slot, f]);
  }
  return l;
}

export function addHeals(SAY) {
  SAY.heal = (link, p, room, m, now) => {
    const d = typeof m.id === 'string' && Object.hasOwn(POTIONS, m.id) ? POTIONS[m.id] : null;
    if (!d) return link.trouble(10, 'potion');
    const no = (code, left) => link.send({ t: 'healno', id: d.id, code, ...(left ? { left: r2(left) } : {}) });
    const rest = p.potionRest || (p.potionRest = Object.create(null)), left = (rest[d.group] || 0) - now;
    if (left > SLACK) { link.trouble(0.2, 'potion rest'); return no('rest', left / 1000); }
    if (!can(p)) return no('down');
    const out = { t: 'heal', p: p.slot, id: d.id, l: [] };
    if (d.kind === 'throw') {
      if (!Number.isFinite(m.x) || !Number.isFinite(m.z)) return link.trouble(10, 'potion aim');
      if (flat(p, m.x, m.z) > d.range + 1.5) { link.trouble(0.5, 'potion range'); return no('far'); }
      const y = Math.max(heightAt(m.x, m.z), 0);
      // the flask heals whoever stands there when it bursts, not when it leaves the hand
      later(room, { p, id: d.id, x: m.x, y: Math.abs(p.y - y) > UP ? p.y : y, z: m.z, radius: d.radius, frac: d.frac, at: now + 550, tick: 1000, left: 1, burst: true });
      out.x = r2(m.x); out.z = r2(m.z);
    } else if (d.kind === 'heal' || d.kind === 'over') {
      if (lacks(p, now) < LEAST) return no('full');
      if (d.kind === 'heal') out.l.push([p.slot, give(p, d.frac, now)]);
      else { room.mends = (room.mends || []).filter((z) => !(z.sip && z.p === p)); later(room, { p, id: d.id, sip: true, frac: d.frac, at: now + 1000, tick: 1000, left: d.ticks }); }
    }
    rest[d.group] = now + d.cd * 1000;
    return tell(room, p.x, p.z, out);
  };
}
const later = (room, z) => (room.mends || (room.mends = [])).push(z);

/** A hero's skill or ultimate was accepted (rooms.mjs checked hero, rest and rate): start the healing that belongs to it. */
export function healAct(room, p, k, h, now) {
  const kit = SKILL_HEALS[HERO_IDS[h]], s = kit && kit[k];
  if (!s || !can(p)) return;
  room.mends = (room.mends || []).filter((z) => !(z.p === p && z.id === k));
  later(room, { p, id: k, radius: s.radius, frac: s.frac, at: now + s.delay * 1000, tick: s.tick * 1000, left: s.ticks, place: true });
}
export function healTick(room, now) {
  const all = room.mends;
  if (!all || !all.length) return;
  for (const z of all) {
    if (z.p.gone || (z.sip && !can(z.p))) { z.left = 0; continue; }
    if (now < z.at) continue;
    if (z.place) { z.place = false; z.x = z.p.x; z.y = z.p.y; z.z = z.p.z; }      // a garden grows where its hero stands when it opens
    z.at += z.tick; z.left--;
    if (z.sip) { const f = give(z.p, z.frac, now); if (f) tell(room, z.p.x, z.p.z, { t: 'heal', p: z.p.slot, id: z.id, on: 1, n: z.left, l: [[z.p.slot, f]] }); continue; }
    const l = circle(room, z.x, z.y, z.z, z.radius, z.frac, now, z.burst ? null : z.p);
    if (l.length || z.burst) tell(room, z.x, z.z, { t: 'heal', p: z.p.slot, id: z.id, on: 1, n: z.left, x: r2(z.x), z: r2(z.z), l });
  }
  room.mends = all.filter((z) => z.left > 0);
}

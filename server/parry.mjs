// World server — parry.mjs
// Parries in a shared world. Whether a press was in time is judged where the blow lands, on the player's own screen, because every
// screen plays the same blow against its own hero only. The server checks that there was a blow to turn, tells the others, decides
// when a big foe loses its balance, and makes room for exactly one stronger hit: the last of the answer. Loaded by rooms.mjs.
//
// Client says:  parry {e, c, q, w}         I turned a blow of monster e. c 0: parried, 1: dodged in time. q 1: perfect. w: weapon type.
// Server says:  parry {e, p, c, q, s, n, m}  player p did. s: e reels for s seconds (0: not yet). n of m: how near a big one is.
import { canParry } from '../src/worlds/dwamptopia/equipment/arms.js';
import { ANSWER, TUNE, TRAITS, COMBO, marksFor, comboEnd } from '../src/worlds/dwamptopia/battles/timing/rules.js';
import { isInt } from './rules.mjs';

const TYPES = Object.keys(TRAITS);
export const RULE = {
  FRESH: 9000,             // ms after a monster began an attack in which its blows can still land (waves and shots travel)
  REACH: 32,               // metres
  TURNS: 8,                // blows of one attack a player may turn (a spin strikes several times)
  RATE: 5, STORE: 8,       // parries a second and in one go
  LAG: 1500,               // ms the counter may arrive late
};
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const big = (e) => !!(e.def.boss || e.def.elite || e.def.external || (e.def.radius || 0) >= 1.6);

export function addParry(SAY) {
  SAY.parry = (link, p, room, m, now) => {
    if (!isInt(m.e, 1, 65535) || !isInt(m.c, 0, 1) || !isInt(m.q, 0, 1) || !isInt(m.w, 0, TYPES.length - 1)) return link.trouble(10, 'parry');
    const weapon = p.prof.heroes[p.hero]?.equippedType;
    if (m.c === 0 && !canParry(weapon)) return undefined;
    const s = p.par || (p.par = { v: RULE.STORE, at: now, e: 0, act: -1, turns: 0, marks: 0, marksT: 0, open: 0, perfect: false });
    s.v = Math.min(RULE.STORE, s.v + (now - s.at) / 1000 * RULE.RATE); s.at = now;
    if (s.v < 1) return undefined;
    s.v--;
    const e = room.byId.get(m.e);
    if (!e || !e.alive || p.dead || !p.known.has(e.group.id) || flat(p, e) > RULE.REACH + (e.placed ? 0 : e.group.reach || 0)) return undefined;
    if (!(now - e.actT <= RULE.FRESH)) return undefined;                       // it has not struck at anybody lately
    const a = e.def.attacks && e.def.attacks[e.act], ans = a ? ANSWER[a.kind] || 'parry' : 'parry';
    if (ans === 'none' || (m.c === 0 && ans !== 'parry')) return undefined;
    if (s.e !== e.id || s.act !== e.actT) { s.e = e.id; s.act = e.actT; s.turns = 0; }
    if (++s.turns > RULE.TURNS) return undefined;
    // the run of them, counted as the game counts it
    if (now - s.marksT > TUNE.chainFade * 1000 + RULE.LAG) s.marks = 0;
    s.marks = Math.min(TUNE.finisherAt, s.marks + marksFor(m.q === 1 && m.c === 0)); s.marksT = now;
    s.open = now + (COMBO.owed + TUNE.opening + COMBO.lasts) * 1000 + RULE.LAG; s.perfect = m.q === 1 && m.c === 0;
    const out = { t: 'parry', e: e.id, p: p.slot, c: m.c, q: m.q, s: 0 };
    if (m.c === 0) {
      const t = TRAITS[weapon] || TRAITS.sword;
      if (!big(e)) out.s = Math.round((m.q ? TUNE.staggerPerfect : TUNE.stagger) * t.stagger * 100) / 100;
      else {
        const g = e.guards && now - e.guards.at <= TUNE.guardsFade * 1000 ? e.guards : (e.guards = { n: 0, at: now }), need = e.def.boss ? TUNE.guardsBoss : TUNE.guardsBig;
        g.n = Math.min(need, g.n + marksFor(m.q === 1)); g.at = now; out.n = g.n; out.m = need;
        if (g.n >= need) { g.n = 0; out.s = Math.round(TUNE.staggerBig * t.stagger * 100) / 100; }
      }
    }
    room.castGroup(e.group, out);
    return undefined;
  };
}

/** How many times the ordinary cap this blow may reach: more than 1 only for the last blow of the one combo a checked parry has opened.
 *  The hits before it are ordinary swings and keep to the ordinary cap (src/worlds/dwamptopia/battles/timing/combo.js). */
export function counterRoom(p, hero, kind, amount, cap, now) {
  const s = p.par;
  if (kind !== 'normal' || !s || now > s.open || amount <= cap) return 1;
  const sheet = p.prof.heroes[hero], kit = (p.armed && p.armed[hero + kind]) || sheet.kit;      // the weapon the blow began with
  const done = s.marks >= TUNE.finisherAt, t = TRAITS[sheet.type] || TRAITS.sword;
  s.open = 0; if (done) s.marks = 0;
  return Math.max(1, (done ? TUNE.finisherMult : TUNE.counterMult) * (s.perfect ? TUNE.perfectMult : 1) * t.counter * comboEnd(COMBO.big.more) / kit.normal.mult);
}

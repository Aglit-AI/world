// =============================================================================
// worldboss/referee.js — the server's side of great foes in a shared world (server/rooms.mjs loads it). Pure: no three.js, no DOM.
// The server keeps what must be fair: health, how many are helping, who is paid and when it returns. The moves are run by the game of
// one player who is there (the lead); everybody else's game plays the same blows a moment later, each against its own hero only.
//   up    wb { k:'see', f }            I am near foe f (every two seconds)       wb { k:'act', f, a:[numbers] }   the lead: where it is, what it does
//         wb { k:'hit', f, d, w }      I hurt it by d (w: on its weak point)     wb { k:'poke', f, c, v }         a parry, a wake-up, a mirror
//         wb { k:'rest', f }           the lead: it went home and is well again
//   down  wb { k:'on', f, p, hp, max, gone, a? }   how it stands, p leads        wb { k:'hp', f, hp, max, by, d, w }
//         wb { k:'act', f, a }   wb { k:'poke', f, c, v, by }   wb { k:'fell', f }   wb { k:'fall', f, n }  (paid to each helper alone)
// =============================================================================
import { requirement } from '../../creatures/monsters/requirements.js';
import { seedFor } from '../../equipment/loot/table.js';
import { enemyStats } from '../../../../core.js';
import { FOES, PER_FRIEND } from './foes.js';
import { inTemple } from '../../adventure/temples/beams.js';

export const RULE = {
  REACH: 170,          // metres from its home within which a player counts as there
  SEEN_MS: 5000,       // silence after which a player is no longer there
  HELP_MS: 30000,      // a blow this recent makes a player count for its health
  PAY_MS: 180000,      // a blow or a parry this recent is paid
  BLOW: 0.06, RATE: 0.02, STORE: 0.14,     // one blow, a second of blows and a burst, as shares of its health for one hero
  NUMBERS: 40,
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const num = (v, lim) => typeof v === 'number' && v >= -lim && v <= lim;
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const base = {};
for (const id in FOES) base[id] = enemyStats({ hp: FOES[id].hp, atk: 1, def: 1, xp: 0, glint: [0, 0] }, FOES[id].level).maxHp;
/** What one player may take from a foe. A small foe may fall in fewer blows: it carries its own rule in foes.js, on the server, never from a
 *  message. A share that is missing, not above 0 or more than AT_MOST is not used: today's stands instead. */
const AT_MOST = { BLOW: 0.5, RATE: 0.25, STORE: 1 };
export function limitsOf(foe) {
  const own1 = Object.hasOwn(foe, 'rule') && foe.rule && typeof foe.rule === 'object' ? foe.rule : {}, out = {};
  for (const k in AT_MOST) { const v = Object.hasOwn(own1, k) ? own1[k] : NaN; out[k] = typeof v === 'number' && v > 0 && v <= AT_MOST[k] ? v : RULE[k]; }
  return Object.freeze(out);
}
const limits = Object.create(null);
for (const id in FOES) limits[id] = limitsOf(FOES[id]);
export const foeHp = (id, helpers = 1) => Math.round(base[id] * (1 + PER_FRIEND * (Math.max(1, helpers) - 1)));

const foesOf = (room) => room.foes || (room.foes = new Map());
function fresh(id) { return { id, lead: null, hp: base[id], max: base[id], act: null, seen: new Map(), help: new Map(), backAt: 0 }; }
const there = (F) => [...F.seen.keys()].filter((p) => !p.gone && p.here);
const card = (F, now) => ({ t: 'wb', k: 'on', f: F.id, p: F.lead ? F.lead.slot : -1, hp: F.hp, max: F.max, gone: now < F.backAt ? 1 : 0, ...(F.act ? { a: F.act } : {}) });
const tellAll = (room, F, msg, but = null) => { for (const p of there(F)) if (p !== but) room.tell(p, msg); };
const spend = (p, key, n, rate, burst, now) => {         // a small allowance per player and kind of message
  const all = p.foeB || (p.foeB = Object.create(null)), b = all[key] || (all[key] = { v: burst, at: now });
  b.v = Math.min(burst, b.v + (now - b.at) / 1000 * rate); b.at = now;
  const got = Math.min(n, Math.max(0, b.v)); b.v -= got; return got;
};

function choose(room, F, now) {
  const fit = there(F).filter((p) => !p.dead && !p.away);
  const next = F.lead && fit.includes(F.lead) ? F.lead : fit[0] || null;
  if (next === F.lead) return;
  F.lead = next;
  tellAll(room, F, card(F, now));
}
function calm(F) { F.hp = F.max = base[F.id]; F.help.clear(); }
function resize(F, now) {
  let n = 0;
  for (const h of F.help.values()) if (now - h.at < RULE.HELP_MS) n++;
  const want = foeHp(F.id, n);
  if (want !== F.max) { F.hp = Math.max(1, Math.round(F.hp / F.max * want)); F.max = want; }
}
function helped(F, p, now) { const h = F.help.get(p) || { at: 0 }; h.at = now; F.help.set(p, h); }
function fall(room, F, now) {
  const helpers = [...F.help].filter(([p, h]) => !p.gone && now - h.at < RULE.PAY_MS).map(([p]) => p);
  const sd = (Math.random() * 4294967296) >>> 0;            // what each helper gets is drawn from this (loot/table.js)
  for (const p of helpers) room.pay(p, { t: 'wb', k: 'fall', f: F.id, n: helpers.length, sd: seedFor(sd, p.slot) });
  for (const p of there(F)) if (!helpers.includes(p)) room.tell(p, { t: 'wb', k: 'fell', f: F.id });
  const back = FOES[F.id].back;
  F.backAt = now + (back === 'day' ? 840 : back) * 1000;
  F.fellAt = now; F.act = null; calm(F);
}

/** The Bell Mother is fighting on the Crown, or just falling silent: Noctyra's story fight on the same floor waits. */
export function crownTaken(room, now) {
  const F = room.foes && room.foes.get('bellmother');
  return !!F && ((F.seen.size > 0 && !!F.act && F.act[3] >= 2 && F.act[3] <= 4) || now - (F.fellAt || -1e9) < 16000);
}

export function foesTick(room, now) {
  if (!room.templeDeck) { room.templeDeck = true; (room.decks ||= []).push(inTemple); }   // its floor carries, though the map has sea there (src/worlds/dwamptopia/geography/sailing/referee.js)
  if (!room.foes || room.ticks % 20 !== 0) return;
  for (const F of room.foes.values()) {
    for (const [p, at] of F.seen) if (p.gone || now - at > RULE.SEEN_MS) F.seen.delete(p);
    choose(room, F, now);
    if (!F.seen.size) { F.act = null; calm(F); if (now >= F.backAt) room.foes.delete(F.id); }
  }
}
export function foesUnseat(room, p) { if (room.foes) for (const F of room.foes.values()) { F.seen.delete(p); F.help.delete(p); if (F.lead === p) F.lead = null; } }

export function addFoes(SAY) {
  SAY.wb = (link, p, room, m, now) => {
    if (typeof m.f !== 'string' || m.f.length > 40) return link.trouble(10, 'foe');
    if (!own(FOES, m.f)) return link.trouble(0.1, 'foe unknown');          // a page newer than this server: nothing to do, and no offence
    const home = FOES[m.f].home, all = foesOf(room);
    let F = all.get(m.f);
    if (m.k === 'see') {
      if (spend(p, 'see', 1, 4, 24, now) < 1) return undefined;
      if (Math.hypot(p.x - home.x, p.z - home.z) > RULE.REACH) return undefined;
      if (!F) all.set(m.f, F = fresh(m.f));
      F.seen.set(p, now);
      choose(room, F, now);
      return room.tell(p, card(F, now));
    }
    if (!F || !F.seen.has(p)) return undefined;                       // it has just been let go: the next 'see' puts that right
    if (m.k === 'act') {
      if (!Array.isArray(m.a) || m.a.length < 4 || m.a.length > RULE.NUMBERS || !m.a.every((v) => num(v, 1e5))) return link.trouble(10, 'foe act');
      if (F.lead !== p || now < F.backAt || spend(p, 'act', 1, 12, 24, now) < 1) return undefined;
      if (Math.hypot(m.a[0] - home.x, m.a[1] - home.z) > RULE.REACH) return link.trouble(2, 'foe place');
      F.act = m.a;
      return tellAll(room, F, { t: 'wb', k: 'act', f: F.id, a: m.a }, p);
    }
    if (m.k === 'poke') {
      if (!whole(m.c, 0, 63) || !whole(m.v, -999, 999)) return link.trouble(10, 'foe poke');
      if (p.dead || spend(p, 'poke', 1, 5, 12, now) < 1) return undefined;
      return tellAll(room, F, { t: 'wb', k: 'poke', f: F.id, c: m.c, v: m.v, by: p.slot }, p);
    }
    if (m.k === 'rest') { if (F.lead === p) { calm(F); tellAll(room, F, card(F, now)); } return undefined; }
    if (m.k === 'hit') {
      if (!whole(m.d, 1, 1e7)) return link.trouble(10, 'foe hit');
      if (now < F.backAt || p.dead) return undefined;
      const x = F.act ? F.act[0] : home.x, z = F.act ? F.act[1] : home.z;
      if (Math.hypot(p.x - x, p.z - z) > 60) return link.trouble(1, 'foe reach');
      // Check the equipped weapon in the room snapshot. Elemental proc
      // attribution, like weak-point attribution, comes from the combat client.
      const rule = F.id.startsWith('mon_') && requirement(F.id.slice(4));
      if (rule && !(m.route === 'strike'
        ? rule.weapon && p.prof.heroes[p.hero]?.equippedType === rule.weapon
        : rule.elements?.includes(m.route))) return undefined;
      const one = base[F.id], R = limits[F.id];
      const d = Math.floor(spend(p, 'hit:' + F.id, Math.min(m.d, Math.ceil(one * R.BLOW)), one * R.RATE, one * R.STORE, now));
      helped(F, p, now); resize(F, now);
      // Several clients can hit before the lead publishes the transformation.
      const floor = F.id === 'mon_creatorlucas' && !F.act?.[6] ? Math.floor(F.max * 0.65) : 0;
      const dealt = Math.min(d, Math.max(0, F.hp - floor));
      F.hp -= dealt;
      tellAll(room, F, { t: 'wb', k: 'hp', f: F.id, hp: F.hp, max: F.max, by: p.slot, d: dealt, w: m.w ? 1 : 0 });
      if (F.hp <= F.max * FOES[F.id].floor) fall(room, F, now);
      return undefined;
    }
    return link.trouble(10, 'foe');
  };
}

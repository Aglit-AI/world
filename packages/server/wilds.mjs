// World server — wilds.mjs
// Wild animals in a shared world: their health, who beats one and who tames one (rules: src/worlds/dwamptopia/creatures/wildlife/rules.js, where they are:
// src/worlds/dwamptopia/creatures/wildlife/herds.js), and the pet each player has with them. Loaded by rooms.mjs.
//
// Client says:  whit  {i, k, h, el, n, f}   my hero h hit animal i with action kind k: n damage, f 1 when critical
//               wfeed {i, f}                I offer it food f (used up only when the answer comes)
//               wmove {l: [[i, x, z]]}      animals my game moves: tenths of a metre from their place (src/wildlife/together.js)
//               wpet  {k, b?} | {}          the pet that is with me: kind, 1 for a baby; without k it went home
// Server says:  wild {a: 'all', l, w}       to a newcomer: [[animal, health]], 0 = not here now; w: the server's clock
//               wild {a: 'hit', i, hp, p}   wild {a: 'won', i, p, l}  beaten, p did most; l: [[player, common, rare]] what each gets
//               wild {a: 'fed', i, p, n, of}   wild {a: 'mine', i, p}   p tamed it    wild {a: 'back', l}   well, or here again
//               wild {a: 'as', l, w}        Fishephs that begin to imitate somebody near them at server time w: [[animal, disguise]]
//               wild {a: 'at', l}           the same from another player's game; one game at a time decides for an animal
//               wild {a: 'no', i, why}      only to who asked: gone, food, wary, full, far
//               wpet {p, k?, b?}            and pt {k, b} on the player's card. A pet's name is never sent on.
// The leading pet stays at the top level for older clients. Additional pets
// are public species and lifetime tokens only. Pet names never leave the owner.
import { SHAPE_IDS } from '#game/worlds/dwamptopia/creatures/shapes/ids.js';
import { ELEMENTS_NET, HIT_KINDS } from '#game/net/protocol.js';
import { HERO_IDS } from '#game/worlds/dwamptopia/content/data.js';
import { layout, placeAt, STRAY } from '#game/worlds/dwamptopia/creatures/wildlife/herds.js';
import { KIND } from '#game/worlds/dwamptopia/creatures/wildlife/kinds.js';
import { nativeSpecies } from '#game/wildlife/nativeSpecies.js';
import { MAX_FOLLOWERS, DEFS, FEED_REACH, statsOf, Wilds } from '#game/worlds/dwamptopia/creatures/wildlife/rules.js';
import { copy } from '#game/wildlife/sea/guise.js';
import { HIT_RATE, hitCap, isInt } from './rules.mjs';

const LAG_MS = 2000, DRIFT = 5, EFFECT = 30;      // DRIFT: metres for a late message and a clock a little off
let herds = null;                                 // the same for every room
const wildOf = (room) => room.wild || (room.wild = { w: new Wilds(herds || (herds = layout())), at: 0 });
const O = { x: 0, z: 0 };
const LEAD = 900, MOST = 12, EAR = 130;            // ms one game decides for an animal after its last word; animals in one message; metres it is heard
/** Metres from the player to the nearest place this animal may be right now (awake or asleep). */
function away(p, a) {
  let d = 1e9;
  for (const sleep of [false, true]) { placeAt(a, Date.now() / 1000, sleep, O); d = Math.min(d, Math.hypot(p.x - O.x, p.z - O.z)); }
  return Math.max(0, d - STRAY - DRIFT);
}
/** A little bucket per player and name. */
function pays(p, name, per, most, now) {
  const all = p.wildB || (p.wildB = Object.create(null)), b = all[name] || (all[name] = { n: most, at: now });
  b.n = Math.min(most, b.n + Math.max(0, now - b.at) / 1000 * per); b.at = now;
  if (b.n < 1) return false;
  b.n--; return true;
}
const fit = (p) => p.here && !p.dead && !p.away;

export function addWilds(SAY) {
  SAY.whit = (link, p, room, m, now) => {
    if (!isInt(m.i, 0, 65535) || !isInt(m.k, 0, HIT_KINDS.length - 1) || !isInt(m.h, 0, HERO_IDS.length - 1) || !isInt(m.el, 0, ELEMENTS_NET.length - 1) || !isInt(m.n, 1, 2 ** 31) || (m.f !== 0 && m.f !== 1)) return link.trouble(10, 'wild hit');
    const { w } = wildOf(room), a = w.animal(m.i), sheet = p.prof.heroes[m.h], k = HIT_KINDS[m.k], arms = sheet && ((p.armed && p.armed[m.h + k]) || sheet.kit), kit = arms && arms[k];
    if (!a || a.baby) return link.trouble(5, 'wild hit id');
    if (!fit(p) || w.gone(m.i)) return undefined;                 // it was won a moment ago
    if (!sheet) return link.trouble(1, 'wild hit hero');
    if (kit) { const at = p.used[m.h][k]; if (at === undefined || now - at > kit.life * 1000 + LAG_MS) return link.trouble(0.5, 'wild hit unannounced'); }
    else if (now - p.lastAct > 30000) return link.trouble(0.5, 'wild hit unannounced');
    if (away(p, a) > (kit && Number.isFinite(kit.reach) ? kit.reach + 2 : EFFECT)) return link.trouble(0.5, 'wild hit far');
    if (!pays(p, k + m.i, HIT_RATE[k][0], HIT_RATE[k][1], now)) return link.trouble(0.5, 'wild hit rate');
    const def = DEFS[a.k.id], cap = hitCap(sheet, m.k, m.el, m.f === 1, { def, defense: statsOf(a.k).def }, arms);
    if (m.n > cap * 3) return link.trouble(10, 'wild hit forged');
    const r = w.hit(m.i, p.slot, Math.min(m.n, cap), now);
    if (!r) return undefined;
    return room.cast(r.won === undefined ? { t: 'wild', a: 'hit', i: m.i, hp: r.hp, p: p.slot } : { t: 'wild', a: 'won', i: m.i, p: r.won, l: r.left });
  };
  SAY.wfeed = (link, p, room, m, now) => {
    if (!isInt(m.i, 0, 65535) || typeof m.f !== 'string' || m.f.length > 40) return link.trouble(10, 'wild feed');
    const { w } = wildOf(room), a = w.animal(m.i), no = (why) => link.send({ t: 'wild', a: 'no', i: m.i, why });
    if (!a) return link.trouble(5, 'wild feed id');
    if (!pays(p, 'feed', 1, 3, now)) { link.trouble(1, 'wild feed rate'); return no('full'); }
    if (!fit(p) || away(p, a) > FEED_REACH) return no('far');
    const r = w.feed(m.i, p.slot, m.f, now);
    if (r.why) return no(r.why);
    return room.cast(r.mine ? { t: 'wild', a: 'mine', i: m.i, p: p.slot } : { t: 'wild', a: 'fed', i: m.i, p: p.slot, n: r.n, of: r.of });
  };
  SAY.wmove = (link, p, room, m, now) => {
    if (!Array.isArray(m.l) || !m.l.length || m.l.length > MOST) return link.trouble(10, 'wild move');
    for (const q of m.l) if (!Array.isArray(q) || q.length !== 3 || !isInt(q[0], 0, 65535) || !isInt(q[1], -200, 200) || !isInt(q[2], -200, 200) || Math.hypot(q[1], q[2]) > STRAY * 10 + 2) return link.trouble(10, 'wild move');
    if (!pays(p, 'move', 7, 14, now) || !fit(p)) return undefined;
    const r = wildOf(room), lead = r.lead || (r.lead = new Map()), l = [];
    for (const [i, x, z] of m.l) {
      const a = r.w.animal(i), s = lead.get(i);
      if (!a || r.w.gone(i) || (s && s.p !== p.slot && now - s.at < LEAD) || away(p, a) > 45) continue;
      lead.set(i, { p: p.slot, at: now }); l.push([i, x, z]);
    }
    if (l.length) for (const q of room.present()) if (q !== p && Math.hypot(q.x - p.x, q.z - p.z) < EAR) room.tell(q, { t: 'wild', a: 'at', l });
    return undefined;
  };
  SAY.petstrike = (link,p,room,m,now) => {
    if (!fit(p) || p.petStrikeAct===p.lastAct || !isInt(m.life,0,2147483647) || !Number.isFinite(p.lastAct) || now-p.lastAct>2500) return;
    const target=[...room.present()].find(q=>q.slot===m.p);
    if (!target?.pet || !fit(target)) return;
    const all = [target.pet,...target.pet.pack], pet = all.find(q=>q.life===m.life);
    if (!pet) return;
    if (Math.hypot(target.x-p.x,target.z-p.z)>(m.shot===true?32:12) || Math.abs(target.y-p.y)>10) return;
    if (!pays(p,'petstrike',2.5,1,now) || target.petHit>now-400) return;
    p.petStrikeAct=p.lastAct; target.petHit=now;
    const left=--pet.hp;
    room.tell(target,{t:'pethealth',life:m.life,left});
    if (left<=0) {
      const [head,...pack] = all.filter(q=>q!==pet);
      target.pet = head ? { ...head,pack } : null;
      room.cast({ t:'wpet',p:target.slot,...target.pet });
    }
  };
  SAY.wpet = (link, p, room, m, now) => {
    if (!pays(p, 'pet', 0.5, 4, now)) return link.trouble(1, 'pet rate');
    if (m.k === undefined) p.pet = null;
    else {
      if (m.pack !== undefined && (!Array.isArray(m.pack) || m.pack.length>47)) return link.trouble(10,'pet pack');
      const prior = new Map(p.pet ? [p.pet,...p.pet.pack].map(q=>[q.life,q.hp]) : []);
      const ids = new Set(), cards = [];
      for (const q of [m,...(m.pack || [])]) {
        if (!q || typeof q.k !== 'string' || !(Object.hasOwn(KIND,q.k) || nativeSpecies.has(q.k) || (SHAPE_IDS.includes(q.k) && !q.k.startsWith('npc_')))) return link.trouble(10,'pet');
        const life = q.life === undefined ? 0 : q.life;
        if (!isInt(life,0,2147483647) || ids.has(life)) return link.trouble(10,'pet id');
        ids.add(life);
        const hp = Math.min(prior.get(life) ?? 3,isInt(q.hp,1,3) ? q.hp : 3);
        cards.push({ k:q.k, b:q.b === 1 ? 1 : 0, life, hp });
      }
      // Accept the old wire shape while limiting what enters the room.
      const [head,...pack] = cards.slice(0,MAX_FOLLOWERS);
      p.pet = { ...head,pack };
    }
    return room.cast({ t: 'wpet', p: p.slot, ...(p.pet || {}) }, p);
  };
}
export const petCard = (p) => (p.pet ? { pt: p.pet } : {});
export function wildWelcome(room, p) { room.tell(p, { t: 'wild', a: 'all', l: wildOf(room).w.rows(), w: Date.now() }); }
export function wildUnseat(room, p) { if (room.wild) room.wild.w.leave(p.slot); }
export function wildTick(room, now) {
  const r = room.wild; if (!r || now - r.at < 1000) return;
  r.at = now; if (r.lead) for (const [i, s] of r.lead) if (now - s.at > LEAD) r.lead.delete(i);
  const as = copy(r.w, [...room.present()].filter(fit), room.byId ? [...room.byId.values()] : [], Date.now(), placeAt); if (as.length) room.cast({ t: 'wild', a: 'as', l: as, w: Date.now() });
  const l = r.w.tick(now); if (l.length) room.cast({ t: 'wild', a: 'back', l });
}

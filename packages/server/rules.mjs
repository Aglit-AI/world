// World server — rules.mjs
// Every limit the server enforces, worked out from the game's own data.js and core.js at start-up, so a balance change
// there needs no change here. Nothing in this file is a copied number from the game.
import * as data from '#game/worlds/dwamptopia/content/data.js';
import { G, C, newGame, heroStats, reactionBase, defFactor, shieldMult, skillScale, enemyDef, enemyStats, buildTerrain } from '#game/core.js';
import { HIT_KINDS, ELEMENTS_NET, STATUSES_NET } from '#game/net/protocol.js';
import { kitOf, knownType, weaponTypes } from '#game/worlds/dwamptopia/equipment/arms.js';
import { MATS, BEASTS, BEAST_IDS, HUNT_WEAPONS } from '#game/worlds/dwamptopia/creatures/huntdata.js';
import { MAKE_MAX, FORGE_SLOTS, designWeapon, forgeMaterials, isForgedId, useHuntTables } from '#game/worlds/dwamptopia/equipment/gearparts.js';

useHuntTables({ MATS, BEASTS, BEAST_IDS, HUNT_WEAPONS });                 // as gear.js does in the browser

const { HEROES, HERO_IDS, WEAPONS, RELICS, ITEMS, REACTIONS, STATUSES, LEVELS, UPDRAFTS } = data;
export const own = (table, id) => (typeof id === 'string' && Object.hasOwn(table, id) ? table[id] : null);
export const isInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
export const isNum = (v, a, b) => typeof v === 'number' && v >= a && v <= b;   // false for NaN and the infinities

export function prepare() { buildTerrain(); newGame(); }

// ---- what a hero can do, per action kind ------------------------------------------------------------------------------
const max = (a) => a.reduce((m, v) => (v > m ? v : m), 0);
const shapeReach = (s) => (s.type === 'proj' ? s.speed * s.life + (s.aoe || 0) : s.type === 'line' ? s.length : s.type === 'arc' ? s.range : s.radius + Math.abs(s.offset || 0));
const effectMult = (e) => Math.max(e.mult || 0, e.burstMult || 0, e.endMult || 0);
const effectLife = (e) => (e.dur || 0) + (e.delay || 0);

/** One hero with one weapon type: { mult, reach, life (s a use keeps hitting), gap (least s between two uses) } per action kind. */
function kitWith(id, type) {
  const h = kitOf(id, type), one = (a, gap) => ({
    mult: Math.max(max((a.hits || []).map((x) => x.mult)), max((a.effects || []).map(effectMult))),
    reach: (a.effects || []).length ? Infinity : max((a.hits || []).map((x) => shapeReach(x.shape))),
    life: a.dur + Math.max(max((a.effects || []).map(effectLife)), max((a.hits || []).map((x) => (x.shape.type === 'proj' ? x.shape.life : 0)))),
    gap,
  });
  const chain = h.normal.map((n) => one(n, n.cancel));
  return {
    normal: { mult: max(chain.map((c) => c.mult)), reach: max(chain.map((c) => c.reach)), life: max(chain.map((c) => c.life)), gap: Math.min(...chain.map((c) => c.gap)) },
    charged: one({ ...h.charged, hits: [h.charged, ...(h.charged.alts || [])].flatMap((a) => (a && a.hits) || []) }, h.charged.cancel),      // with a spear's throw (spears/rules.js)
    plunge: { mult: h.plunge.mult, reach: h.plunge.radius, life: 1, gap: 0.5 },
    skill: one(h.skill, h.skill.cd * 0.5),           // core.heroStats clamps cooldown reduction at one half
    ult: one(h.ult, h.ult.cd * 0.5),
    chain: h.normal.length,
  };
}
/** KITS[heroIndex].get(type): what that hero may do with a weapon of that type. KIT[heroIndex]: with a weapon of their own type. */
export const KITS = HERO_IDS.map((id) => new Map(weaponTypes().map((t) => [t, kitWith(id, t)])));
export const KIT = HERO_IDS.map((id, i) => KITS[i].get(HEROES[id].weaponType));
export const CHAIN_MAX = max(KITS.flatMap((m) => [...m.values()].map((k) => k.chain)));
const PASSIVE_SCALE = max(Object.values(WEAPONS).map((w) => (w.passive && w.passive.scale) || 0));
const RX_SCALE = Math.max(STATUSES.frozen.shatterScale || 0, max(Object.values(REACTIONS).map((r) =>
  Math.max((r.burst && r.burst.scale) || 0, (r.special && (r.special.scale || r.special.dmgScale)) || 0))));
const RX_MULT = Math.max(1, max(Object.values(REACTIONS).map((r) => r.mult || 1)));
const DEF_DOWN = max(Object.values(REACTIONS).flatMap((r) => r.statuses.filter((s) => s.id === 'defDown').map((s) => s.power)));
export const POISE_MAX = Math.max(...HERO_IDS.flatMap((id) => { const h = HEROES[id]; return [...h.normal, h.charged, h.skill, h.ult].flatMap((a) => (a.hits || []).map((x) => x.poise || 0)).concat(h.plunge.poise); }));

// ---- statuses: the longest and strongest any reaction or hero kit hands out ----------------------------------------------
const STATUS_CAP = {};
{
  const note = (id, dur, power) => { const c = STATUS_CAP[id] || (STATUS_CAP[id] = { dur: 0, power: 0 }); c.dur = Math.max(c.dur, dur || 0); c.power = Math.max(c.power, power || 0); };
  note('slow', 4, .5); note('stagger', 1.8, 0);
  const all = [...Object.values(REACTIONS).flatMap((r) => r.statuses), ...HERO_IDS.flatMap((id) => [HEROES[id].skill, HEROES[id].ult].flatMap((a) => (a.effects || []).flatMap((e) => e.statuses || [])))];
  for (const s of all) { note(s.id, s.dur, s.power); const as = STATUSES[s.id] && STATUSES[s.id].bossAs; if (as) note(as.id, s.dur * (as.durMul || 1), as.power); }
}
/** Longest duration / strongest power a player of this level may apply, or null for a status heroes cannot cause. */
export function statusCap(index, level) {
  const id = STATUSES_NET[index], c = id && STATUS_CAP[id];
  if (!c) return null;
  return { id, dur: c.dur + 0.5, power: (id === 'burn' ? c.power * reactionBase(level) : c.power) * 1.01 };
}

// ---- hero numbers -------------------------------------------------------------------------------------------------------
// Everything that can raise a hero's damage for a while: food, reaction veils. All of it at once is the honest maximum.
const BUFFS = [...Object.values(ITEMS).map((i) => i.use && i.use.buff).filter(Boolean), ...Object.values(REACTIONS).filter((r) => r.special && r.special.stats).map((r) => ({ id: r.id, stats: r.special.stats }))]
  .map((b) => ({ id: b.id, name: '', stats: b.stats, dur: 1, t: 1, heroId: null }));
const bestWeapon = {};
for (const w of Object.values(WEAPONS)) { const b = bestWeapon[w.type]; if (!b || w.atk > b.atk) bestWeapon[w.type] = w; }

/**
 * The gear a client describes -> numbers the server trusts, computed by the game's own core.heroStats.
 * A forged weapon comes with its design, and its strength is worked out here from the materials (gearparts.js), never taken from the page.
 * raw = [{ id, lv, w: [weaponId, level, design?], c: [relicId, level] | null, s: [relicId, level] | null, sk, ul }]. Returns { heroes, level } or null.
 */
export function readProfile(raw) {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > HERO_IDS.length) return null;
  const heroes = new Array(HERO_IDS.length).fill(null);
  for (const r of raw) {
    if (!r || typeof r !== 'object') return null;
    const i = HERO_IDS.indexOf(r.id);
    if (i < 0 || heroes[i] || !isInt(r.lv, 1, LEVELS.maxHero) || !isInt(r.sk, 1, LEVELS.maxSkill) || !isInt(r.ul, 1, LEVELS.maxSkill)) return null;
    const gear = (v, table, lim) => (v === null || v === undefined ? null : Array.isArray(v) && typeof v[0] === 'string' && isInt(v[1], 1, lim) ? { def: own(table, v[0]), id: v[0], level: v[1] } : false);
    const w = gear(r.w, WEAPONS, Math.max(LEVELS.maxWeapon, MAKE_MAX)), c = gear(r.c, RELICS, LEVELS.maxRelic), s = gear(r.s, RELICS, LEVELS.maxRelic);
    if (w === false || c === false || s === false) return null;
    if (w && !w.def && isForgedId(w.id)) { w.def = forgedDef(r.w[2]); if (w.def) { w.level = w.def.make; w.forged = true; } }
    heroes[i] = sheet(i, r.lv, w, c, s, r.sk, r.ul);
    if (w && w.def) heroes[i].made = [w.def.id, w.def.rarity];             // which weapon wears: src/worlds/dwamptopia/equipment/craft/referee.js
  }
  return { heroes, level: Math.max(...heroes.map((h) => (h ? h.level : 0))) };
}
function forgedDef(d) {
  if (!d || typeof d !== 'object') return null;
  const mats = forgeMaterials(), n = { type: d.type };
  if (typeof d.type !== 'string') return null;
  for (const k of FORGE_SLOTS) { if (d[k] === null || d[k] === undefined) continue; if (!own(mats, d[k])) return null; n[k] = d[k]; }
  return designWeapon(n);
}
function sheet(i, level, w, c, s, sk, ul) {
  const id = HERO_IDS[i];
  // An id this copy of data.js does not know (gear of a feature still being built) counts as the best weapon there is.
  // Any hero carries any weapon; its type decides what their attacks may do (src/worlds/dwamptopia/equipment/arms.js).
  const equippedType = w?.def && knownType(w.def.type) ? w.def.type : null;
  const wd = equippedType ? w.def : bestWeapon[HEROES[id].weaponType];
  const lent = !own(WEAPONS, wd.id); if (lent) WEAPONS[wd.id] = wd;             // a player's own weapon is only here while it is read
  G.inv.weapons = [{ uid: 1, id: wd.id, level: w ? w.level : 1 }];
  G.inv.relics = [];
  const h = G.party.heroes[id];
  h.level = level; h.weapon = 1; h.relics = { charm: null, sigil: null };
  if (c && c.def && c.def.slot === 'charm') { G.inv.relics.push({ uid: 2, id: c.def.id, level: c.level }); h.relics.charm = 2; }
  if (s && s.def && s.def.slot === 'sigil') { G.inv.relics.push({ uid: 3, id: s.def.id, level: s.level }); h.relics.sigil = 3; }
  h.hp = 1;
  const read = () => { const st = heroStats(id); return { atk: st.atk, critDmg: st.critDmg, bonus: [st.physBonus, ...ELEMENTS_NET.slice(1).map((e) => st.elem[e])], moveSpd: st.moveSpd, mend: st.healBonus }; };
  G.partyFx.buffs = [];
  const base = read();
  const p = wd.passive;
  G.partyFx.buffs = p && p.stats ? [...BUFFS, { id: 'passive', stats: p.stats, dur: 1, t: 1, heroId: null }] : BUFFS;
  const top = read();
  G.partyFx.buffs = []; if (lent) delete WEAPONS[wd.id];
  return { hero: i, type: wd.type, equippedType, kit: KITS[i].get(wd.type), level, sk, ul, atk: base.atk, weapon: w && w.def && !w.forged ? w.id : null, top, mend: Math.min(1.6, base.mend) };
}

/** The most one hit may take off an enemy. kind, el, hero are protocol indices; crit is what the client claims; kit: of the weapon the attack began with. */
export function hitCap(sheetOf, kind, el, crit, enemy, kit = sheetOf.kit) {
  const k = HIT_KINDS[kind], t = sheetOf.top, bonus = 1 + t.bonus[el];
  let raw;
  if (k === 'reaction') raw = reactionBase(sheetOf.level) * RX_SCALE;
  else if (k === 'dot') raw = reactionBase(sheetOf.level) * STATUS_CAP.burn.power * STATUSES.burn.tick;
  else if (k === 'proc') raw = t.atk * PASSIVE_SCALE;
  else raw = t.atk * kit[k].mult * (k === 'skill' ? skillScale(sheetOf.sk) : k === 'ult' ? skillScale(sheetOf.ul) : 1);
  const element = ELEMENTS_NET[el], res = (enemy.def.resist && enemy.def.resist[element]) || 0;
  let dmg = raw * bonus * 1.05 * defFactor(enemy.defense * (1 - DEF_DOWN), sheetOf.level) * (1 - res) * (enemy.def.weakMul || 1);
  if (k !== 'reaction' && k !== 'dot') dmg *= RX_MULT * (crit ? 1 + t.critDmg : 1);
  if (enemy.shield > 0) dmg *= shieldMult(element, enemy.shieldEl);
  return Math.ceil(dmg) + 1;
}

// ---- how often one enemy can be hit by one player, per kind: [per second, burst] ------------------------------------------------
const LAG = 1.5;    // hits bunch up behind a slow connection
const perSecond = (a) => (a.hits || []).reduce((n, h) => n + ((h.shape && h.shape.count) || 1), 0);
const chainRate = max(HERO_IDS.map((id) => HEROES[id].normal.reduce((n, a) => n + perSecond(a), 0) / HEROES[id].normal.reduce((t, a) => t + a.cancel, 0)));
const tickRate = (which) => HERO_IDS.reduce((n, id) => n + (HEROES[id][which].effects || []).reduce((m, e) => m + (e.tick ? 1 / e.tick : 0), 0), 0);
export const HIT_RATE = {
  normal: [chainRate * 1.2, 8], charged: [max(HERO_IDS.map((id) => perSecond(HEROES[id].charged) / HEROES[id].charged.cancel)) * 1.2, 5], plunge: [2, 3],
  skill: [tickRate('skill') * LAG + 1, 8], ult: [tickRate('ult') * LAG + 1, 14],
  reaction: [4 / C.REACTION_ICD, 24], dot: [1.2 / STATUSES.burn.tick, 4], proc: [4, 8],
};

// ---- movement ---------------------------------------------------------------------------------------------------------------
const MOVE_MUL = 1 + [...Object.values(RELICS).map((r) => r.stats.moveSpd || 0)].sort((a, b) => b - a).slice(0, 2).reduce((a, b) => a + b * (1 + LEVELS.relicGrowth * (LEVELS.maxRelic - 1)), 0) + BUFFS.reduce((n, b) => n + (b.stats.moveSpd || 0), 0);
const dashing = (C.DASH_SPEED * C.DASH_TIME + C.SPRINT_SPEED * MOVE_MUL * (C.DASH_CD - C.DASH_TIME)) / C.DASH_CD;
const rush = max(HERO_IDS.flatMap((id) => [HEROES[id].skill, HEROES[id].charged, HEROES[id].ult].map((a) => Math.abs((a.motion && a.motion.dist) || 0))));
const FLY_RUN = 25, FLY_UP = 18;                         // flying (player.js FLY: fast and climb)
export const MOVE = {
  run: Math.max(dashing, C.GLIDE_SPEED, FLY_RUN) * 1.12,      // m/s that can be kept up over the ground
  burst: rush * 2 + 6,                               // metres on top of that: a skill dash, a charged lunge, a shove from a monster
  up: Math.max(C.JUMP_SPEED, max(UPDRAFTS.map((u) => u.strength)), C.SPRINT_SPEED * MOVE_MUL * Math.tan(C.MAX_WALK_SLOPE), FLY_UP) * 1.15, upBurst: 8,
  down: C.TERMINAL_FALL * 1.1, downBurst: 12,
  hold: 2.5,                                         // seconds of allowance that may build up while a connection stalls
  roof: 420,
};

/** Fastest a monster can cross the ground (m/s): chasing, or the quickest of its own lunges, plus being knocked about. */
const topSpeed = new Map();
export function enemySpeed(def) {
  let v = def.topSpeed || topSpeed.get(def.id);
  if (v === undefined) {
    const phase = Math.max(1, ...(def.phases || []).map((p) => p.speedMul || 1));
    v = Math.max(def.speed * 1.2 * phase, ...def.attacks.map((a) => (a.kind === 'lunge' ? (a.dist + 4) / Math.max(a.active, 0.1) : a.moveSpeed || 0)));
    if (def.attacks.some((a) => a.kind === 'swoop' || a.kind === 'burrow')) v = Math.max(v, 40);
    topSpeed.set(def.id, v = v + 7);
  }
  return v;
}

/** Highest number of adds one summon attack brings. */
export const summonOf = (def, i) => { const a = def.attacks[i]; return a && a.kind === 'summon' ? { max: a.max || 3, cd: a.cd, adds: a.adds, count: a.adds.reduce((n, x) => n + x.count, 0) } : null; };
export { C, enemyDef, enemyStats, data };

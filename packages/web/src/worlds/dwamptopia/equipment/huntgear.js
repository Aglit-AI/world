// =============================================================================
// Lumenreach: Shards of the Hollow Sky - huntgear.js
// The numbers of the Writs layer (HUNT.md section 6): forge lines, harness and set bonuses, resistances, perks, Temper,
// Trail Suppers, the belt, posted writs, writ states and rewards, Field Book points.
// PURE RULES over the save slice G.world.hunt: no three.js, no DOM, runs in Node. Content lives in huntdata.js.
//
// Every action returns { ok: true, ... } or { ok: false, reason, code } (reason = player-readable HUNT_TEXT.cannot line).
// Costs are checked completely before anything is spent, and are only paid through core.spend / removeItem.
// Perks, resistances and Temper are read per hit: those paths do not allocate.
// =============================================================================
import {
  G, on, emit, clamp, makeRng, heroStats, addBuff, grant, removeItem, itemCount, hasItems, spend, weaponByUid, equippedBy, checkCond,
} from '../../../core.js';
import { HERO_IDS, ELEMENT_IDS, WEAPONS } from '../content/data.js';
import {
  HUNT_TUNE, PERKS, BEASTS, BEAST_IDS, MATS, GALL_TRADE, HUNT_WEAPONS, FORGE_TREE, ARMOR_SLOTS, ARMOR_SETS, ARMOR_PIECES, ARMOR_UPGRADE,
  HUNT_TOOLS, BELT_ORDER, SUPPERS, KETTLE_ROTA, HUNTS, MARKS, POSTED, MODIFIERS, LORE, HUNT_TEXT, fightStats, routeBetween,
} from '../creatures/huntdata.js';

const FOREVER = 1e9;                              // seconds: harness and supper buffs never run out by themselves
const SUPPER_BUFF = 'hunt_supper';
const ARMOR_BUFF = {};                            // hero id -> buff id (prebuilt, so the per-frame check builds no strings)
for (const id of HERO_IDS) ARMOR_BUFF[id] = 'hunt_armor_' + id;
/** Perks that help the whole party: the best wearer counts, whoever is on the field. */
const PARTY_PERKS = { wick: 1, glean: 1, sense: 1, trap: 1, tools: 1 };
const RES_MIN = -0.5, RES_MAX = 0.6;
const REPEAT_GLINT = 0.6;                         // a writ finished before pays 60% glint (HUNT.md 6)
const ONCE_LORE = { attackSeen: 1, partFirst: 1, tollFirst: 1 };
const NO_ITEMS = Object.freeze([]);

// -----------------------------------------------------------------------------
// Results
// -----------------------------------------------------------------------------
const no = (code) => ({ ok: false, reason: HUNT_TEXT.cannot[code] || HUNT_TEXT.cannot.mode, code });
function done(what, id, extra) {
  emit('hunt:gear', Object.assign({ what, id }, extra));
  emit('save:request', {});
}

// -----------------------------------------------------------------------------
// The save slice. G.world is replaced by newGame / applySave, so it is looked up on every call; the full repair only
// runs when the object itself is a new one.
// -----------------------------------------------------------------------------
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const has = (table, id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(table, id);
function sub(o, key) { if (!isObj(o[key])) o[key] = {}; return o[key]; }

let _seenSlice = null;
function repair(h) {
  if (h.v === undefined) h.v = HUNT_TUNE.saveVersion;
  h.mark = clamp(Math.floor(+h.mark) || 1, 1, MARKS.length);
  sub(h, 'tally'); sub(h, 'done'); sub(h, 'lore');
  sub(sub(h, 'posted'), 'done'); if (!Number.isFinite(h.posted.day)) h.posted.day = 0;
  const armor = sub(h, 'armor'), owned = sub(armor, 'owned'), worn = sub(armor, 'worn');
  for (const id in owned) {
    if (!has(ARMOR_PIECES, id)) delete owned[id];
    else owned[id] = clamp(Math.floor(+owned[id]) || 1, 1, ARMOR_UPGRADE.max);
  }
  for (const id of HERO_IDS) {
    const w = sub(worn, id);
    for (const slot of ARMOR_SLOTS) {
      const p = w[slot];
      if (!has(ARMOR_PIECES, p) || !owned[p] || ARMOR_PIECES[p].slot !== slot) w[slot] = null;
    }
  }
  const belt = sub(h, 'belt');
  for (const id in belt) {
    const n = Math.floor(+belt[id]);
    if (!has(HUNT_TOOLS, id) || !(n > 0)) delete belt[id]; else belt[id] = n;
  }
  if (!has(HUNT_TOOLS, h.beltSel)) h.beltSel = BELT_ORDER[0];
  const temper = sub(h, 'temper'), T = HUNT_TUNE.temper;
  for (const id of HERO_IDS) temper[id] = Number.isFinite(temper[id]) ? clamp(temper[id], 0, T.max) : T.start;
  if (!has(SUPPERS, h.supper)) h.supper = null;
  if (h.run === undefined) h.run = null;
}

/** The hunt save slice (G.world.hunt), always whole. */
export function slice() {
  const cur = G.world.hunt;
  if (cur && cur === _seenSlice) return cur;
  const hunt = G.sys.hunt;
  if (hunt && typeof hunt.slice === 'function') {
    try { hunt.slice(); } catch (err) { console.error('[huntgear] hunt.slice failed', err); }
  }
  if (!isObj(G.world.hunt)) G.world.hunt = { v: HUNT_TUNE.saveVersion, mark: 1, seen: false, camps: {}, run: null };
  const h = G.world.hunt;
  repair(h);
  _seenSlice = h;
  _gearDirty = true;
  return h;
}

const quelledCount = (h, beastId) => { const t = h.tally[beastId]; return (t && t.quelled) || 0; };
/** Current Trail Mark. Follows the finished writs even if nobody has raised slice.mark yet. */
function markNow(h) {
  let m = h.mark || 1;
  for (let i = 0; i < MARKS.length; i++) {
    if (MARKS[i].mark !== m + 1) continue;
    let all = true;
    for (let k = 0; k < MARKS[i].need.length && all; k++) all = !!h.done[MARKS[i].need[k]];
    if (!all) break;
    m = MARKS[i].mark;
  }
  return m;
}
/** Modifier rules of the running writ ({} when there is none). */
const NO_SET = Object.freeze({});
function runSet(h) {
  const run = h.run;
  if (!run || !run.mod) return NO_SET;
  const m = typeof run.mod === 'string' ? MODIFIERS[run.mod] : run.mod;
  return (m && m.set) || NO_SET;
}
const runLive = (run) => !!run && (run.phase === 'taken' || run.phase === 'track' || run.phase === 'fight');

// -----------------------------------------------------------------------------
// Costs
// -----------------------------------------------------------------------------
/** What is still missing of a cost: [[item id, amount short]]. Glint is not listed: compare cost.glint with G.inv.glint. */
function missingOf(cost) {
  const out = [];
  for (const [id, n] of cost.items) { const d = n - itemCount(id); if (d > 0) out.push([id, d]); }
  return out;
}
const canPay = (cost) => (G.inv.glint || 0) >= cost.glint && hasItems(cost.items);
/** Error code or null after paying. Checks everything first, so a cost is never half spent. */
function pay(cost) {
  if (!hasItems(cost.items)) return 'items';
  if ((G.inv.glint || 0) < cost.glint) return 'glint';
  if (cost.glint > 0 && !spend('glint', cost.glint)) return 'glint';
  for (const [id, n] of cost.items) removeItem(id, n);
  return null;
}
/** Cost with every item listed once (the shared checks test each row on its own). */
function makeCost(glint, rows) {
  const items = [];
  for (const [id, n] of rows) {
    if (!id || !(n > 0)) continue;
    const e = items.find((x) => x[0] === id);
    if (e) e[1] += n; else items.push([id, n]);
  }
  return { glint: Math.ceil(glint), items };
}
const copyCost = (c) => ({ glint: c.glint, items: c.items.map((e) => [e[0], e[1]]) });

function clampHp(heroId) {
  const h = G.party.heroes[heroId];
  if (!h || !(h.hp > 0)) return;
  const max = heroStats(heroId).maxHp;
  if (h.hp > max) h.hp = max;
}

// -----------------------------------------------------------------------------
// Weapons
// -----------------------------------------------------------------------------
/** Forge cost of a node. The outright surcharge is for skipping a parent, so a first weapon (no parents) costs its plain price. */
function forgeCost(node, hasParent) {
  const k = hasParent || !node.parents.length ? 1 : node.outright;
  return makeCost(node.cost.glint * k, node.cost.items.map((e) => [e[0], Math.ceil(e[1] * k)]));
}
function usableParent(node, inst) {
  return !!inst && node.parents.indexOf(inst.id) >= 0;       // whoever carries it: it is reforged in their hands
}
function bestParent(node) {
  let best = null, bestOwn = false;
  for (const inst of G.inv.weapons) {
    if (!usableParent(node, inst)) continue;
    const own = equippedBy(inst.uid) === node.hero;
    if (!best || inst.level > best.level || (inst.level === best.level && own && !bestOwn)) { best = inst; bestOwn = own; }
  }
  return best;
}
const ownsWeapon = (id) => G.inv.weapons.some((w) => w.id === id);

/** Every node of the two lines of a hero's own weapon type (anybody may carry the result) with its price for the best parent in the pack (`from`), or outright. */
export function forgeNodes(heroId) {
  const h = slice(), out = [];
  for (const id in FORGE_TREE) {
    const node = FORGE_TREE[id];
    if (node.hero !== heroId) continue;
    const parent = bestParent(node), cost = forgeCost(node, !!parent), affordable = canPay(cost);
    const state = ownsWeapon(node.weapon) ? 'owned' : !quelledCount(h, node.beast) ? 'locked' : affordable ? 'ready' : 'short';
    out.push({ node, state, from: parent ? parent.uid : null, cost, missing: missingOf(cost), affordable });
  }
  return out;
}

/** Forge a weapon: `fromUid` = reforge that instance in place (uid and level kept), null = make a new one outright. */
export function forge(weaponId, fromUid = null) {
  const node = has(FORGE_TREE, weaponId) ? FORGE_TREE[weaponId] : null;
  if (!node || !WEAPONS[node.weapon]) return no('none');
  const h = slice();
  if (!quelledCount(h, node.beast)) return no('locked');
  if (ownsWeapon(node.weapon)) return no('max');
  const parent = fromUid ? weaponByUid(fromUid) : null;
  if (fromUid && !usableParent(node, parent)) return no('none');
  const err = pay(forgeCost(node, !!parent));
  if (err) return no(err);
  const name = WEAPONS[node.weapon].name;
  if (!parent) {
    const inst = grant('weapon:' + node.weapon, 1, 'forge');
    done('forge', node.weapon, { uid: inst.uid, heroId: node.hero });
    return { ok: true, uid: inst.uid, text: HUNT_TEXT.forged(name) };
  }
  const was = WEAPONS[parent.id].name, owner = equippedBy(parent.uid);
  parent.id = node.weapon; parent.wear = 0; delete parent.design;
  if (owner) { clampHp(owner); emit('equip:changed', { heroId: owner }); }
  emit('inv:changed', { id: node.weapon });
  done('forge', node.weapon, { uid: parent.uid, heroId: node.hero });
  return { ok: true, uid: parent.uid, text: HUNT_TEXT.reforged(was, name) };
}

// -----------------------------------------------------------------------------
// Harness
// -----------------------------------------------------------------------------
const beastOfPiece = (piece) => ARMOR_SETS[piece.set].beast;       // null: the Lampwarden set, open to everybody
const openTo = (h, piece) => !beastOfPiece(piece) || !!quelledCount(h, beastOfPiece(piece));
/** Price of raising a piece from `level` to the next one, or null at the top. */
function temperCost(piece, level) {
  const step = ARMOR_UPGRADE.steps[level - 1];
  if (!step || level >= ARMOR_UPGRADE.max) return null;
  const m = MATS[beastOfPiece(piece)] || ARMOR_SETS[piece.set].temper, rows = [[m.chip, step.chips || 0], [m.g, step.gall || 0]];
  for (const e of step.items || NO_ITEMS) rows.push(e);
  return makeCost(step.glint * (ARMOR_UPGRADE.tierMul[piece.tier] || 1), rows);
}

/** Every piece. For an owned piece `cost` / `missing` / `affordable` describe its next tempering (cost null at the top level). */
export function harnessNodes() {
  const h = slice(), out = [];
  for (const id in ARMOR_PIECES) {
    const piece = ARMOR_PIECES[id], level = h.armor.owned[id] || 0;
    const cost = level ? temperCost(piece, level) : copyCost(piece.cost), affordable = !!cost && canPay(cost);
    const state = level ? 'owned' : !openTo(h, piece) ? 'locked' : affordable ? 'ready' : 'short';
    out.push({ piece, state, level, cost, missing: cost ? missingOf(cost) : [], affordable });
  }
  return out;
}

export function craftPiece(pieceId) {
  if (!has(ARMOR_PIECES, pieceId)) return no('none');
  const h = slice(), piece = ARMOR_PIECES[pieceId];
  if (h.armor.owned[pieceId]) return no('max');
  if (!openTo(h, piece)) return no('locked');
  const err = pay(piece.cost);
  if (err) return no(err);
  h.armor.owned[pieceId] = 1;
  done('craft', pieceId, { level: 1 });
  return { ok: true, level: 1, text: HUNT_TEXT.forged(piece.name) };
}

export function temperPiece(pieceId) {
  if (!has(ARMOR_PIECES, pieceId)) return no('none');
  const h = slice(), piece = ARMOR_PIECES[pieceId], level = h.armor.owned[pieceId] || 0;
  if (!level) return no('none');
  const cost = temperCost(piece, level);
  if (!cost) return no('max');
  const err = pay(cost);
  if (err) return no(err);
  h.armor.owned[pieceId] = level + 1;
  _gearDirty = true;
  applyGearBuffs();
  done('temper', pieceId, { level: level + 1 });
  return { ok: true, level: level + 1 };
}

/** Put a forged piece on a hero, or take the slot off with null. One piece may be worn by all four at once. */
export function wear(heroId, slot, pieceId) {
  const h = slice(), hero = G.party.heroes[heroId];
  if (!hero || ARMOR_SLOTS.indexOf(slot) < 0) return no('none');
  if (!hero.unlocked) return no('locked');
  const id = pieceId || null;
  if (id && (!has(ARMOR_PIECES, id) || ARMOR_PIECES[id].slot !== slot || !h.armor.owned[id])) return no('none');
  const worn = h.armor.worn[heroId];
  if (worn[slot] === id) return { ok: true, heroId, slot, pieceId: id };
  worn[slot] = id;
  _gearDirty = true;
  applyGearBuffs();
  clampHp(heroId);
  done('wear', id, { heroId, slot });
  emit('equip:changed', { heroId });
  return { ok: true, heroId, slot, pieceId: id, text: id ? HUNT_TEXT.worn(ARMOR_PIECES[id].name) : '' };
}

let _gearDirty = true;
const _gear = {};                                 // hero id -> { def, res, stats, perks, sets, buff }
const _setCount = {};
function addAll(to, from) { for (const k in from) to[k] = (to[k] || 0) + from[k]; }
function buildGear(h, heroId) {
  const g = { def: 0, res: {}, stats: {}, perks: {}, sets: [], buff: null }, worn = h.armor.worn[heroId];
  for (const e of ELEMENT_IDS) g.res[e] = 0;
  for (const s in ARMOR_SETS) _setCount[s] = 0;
  for (const slot of ARMOR_SLOTS) {
    const piece = worn[slot] ? ARMOR_PIECES[worn[slot]] : null, level = piece ? h.armor.owned[piece.id] || 0 : 0;
    if (!level) continue;
    g.def += Math.round(piece.def * (1 + ARMOR_UPGRADE.defPer * (level - 1)));
    addAll(g.res, piece.res);
    _setCount[piece.set]++;
  }
  for (const s in ARMOR_SETS) {
    const n = _setCount[s];
    if (!n) continue;
    const set = ARMOR_SETS[s];
    g.sets.push({ set: s, count: n });
    if (n >= 2) { addAll(g.stats, set.two.stats); addAll(g.perks, set.two.perks); }
    if (n >= 3) { addAll(g.stats, set.three.stats); addAll(g.perks, set.three.perks); }
  }
  if (g.def > 0 || g.sets.length) { g.buff = Object.assign({}, g.stats); g.buff.def = (g.buff.def || 0) + g.def; }
  return g;
}
function gearCache(heroId) {
  const h = slice();                              // may raise _gearDirty
  if (_gearDirty) {
    for (const id of HERO_IDS) _gear[id] = buildGear(h, id);
    _gearDirty = false;
  }
  return _gear[heroId] || null;
}

/**
 * Worn harness of a hero: { def, res: { el }, stats, perks, sets: [{ set, count }] } (set bonuses included, resistAll not).
 * Without `out` this is the shared cached record: read it, do not change it. With `out` the values are copied into it.
 */
export function gearOf(heroId, out) {
  const g = gearCache(heroId);
  if (!out) return g;
  out.def = g ? g.def : 0;
  out.res = Object.assign({}, g && g.res);
  out.stats = Object.assign({}, g && g.stats);
  out.perks = Object.assign({}, g && g.perks);
  out.sets = g ? g.sets.map((s) => ({ set: s.set, count: s.count })) : [];
  return out;
}

/** Share of elemental beast damage a hero shrugs off, -0.5..0.6. Plain blows ('none') are DEF's business: 0. */
export function resistOf(heroId, element) {
  const g = gearCache(heroId);
  if (!g || g.res[element] === undefined) return 0;
  return clamp(g.res[element] + perk(heroId, 'resistAll'), RES_MIN, RES_MAX);
}

function ownPerk(heroId, key) {
  const g = gearCache(heroId), hero = G.party.heroes[heroId];
  if (!g || !hero) return 0;
  const inst = weaponByUid(hero.weapon), w = inst ? HUNT_WEAPONS[inst.id] : null, wp = w ? w.hunt.perks : null;
  return (g.perks[key] || 0) + ((wp && wp[key]) || 0);
}
/** Total of a PERKS key for a hero: harness + worn weapon + supper. Party-wide keys take the best wearer in the party. */
export function perk(heroId, key) {
  if (!PERKS[key]) return 0;
  let v = ownPerk(heroId, key);
  if (PARTY_PERKS[key]) {
    const m = G.party.members;
    for (let i = 0; i < m.length; i++) { const x = ownPerk(m[i], key); if (x > v) v = x; }
  }
  const s = SUPPERS[slice().supper];
  if (s && s.perks && s.perks[key]) v += s.perks[key];
  return v;
}

// --- buffs: harness and supper reach core.heroStats as party buffs
function findBuff(id) {
  const list = G.partyFx.buffs;
  for (let i = 0; i < list.length; i++) if (list[i].id === id) return i;
  return -1;
}
function sameStats(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  for (const k in a) if (a[k] !== b[k]) return false;
  for (const k in b) if (a[k] === undefined) return false;
  return true;
}
/** Make buff `id` match `stats` (null = gone). Does nothing when it already does. */
function syncBuff(id, name, stats, icon, heroId) {
  const list = G.partyFx.buffs, i = findBuff(id);
  if (i >= 0 && list[i].name === name && sameStats(list[i].stats, stats)) { if (list[i].t < FOREVER * 0.5) list[i].t = FOREVER; return; }
  if (i >= 0) list.splice(i, 1);                  // addBuff would keep the old name and icon
  if (stats) addBuff({ id, name, stats, dur: FOREVER, icon, heroId });
}
/** Bring the harness buff of every hero, and the supper, in line with the save slice. */
export function applyGearBuffs() {
  for (let i = 0; i < HERO_IDS.length; i++) {
    const id = HERO_IDS[i];
    syncBuff(ARMOR_BUFF[id], 'Harness', gearCache(id).buff, 'plate', id);
  }
  const s = SUPPERS[slice().supper];
  syncBuff(SUPPER_BUFF, s ? s.name : '', s ? s.stats : null, s ? s.icon : 'buff', null);
}

/** Price of one gall of a beast at the bench. */
export function tradeCost(beastId) {
  if (!has(BEASTS, beastId)) return null;
  const tier = BEASTS[beastId].tier;
  return makeCost(GALL_TRADE.glint[tier], [[MATS[beastId].chip, GALL_TRADE.chips]].concat(GALL_TRADE.extra[tier] || []));
}
/** Chips and glint for one gall of a beast that has been quelled before. */
export function trade(beastId) {
  const cost = tradeCost(beastId);
  if (!cost) return no('none');
  if (!quelledCount(slice(), beastId)) return no('locked');
  const err = pay(cost);
  if (err) return no(err);
  const item = MATS[beastId].g;
  grant(item, 1, 'trade');
  done('trade', item, { beastId });
  return { ok: true, item, n: 1 };
}

// -----------------------------------------------------------------------------
// Temper
// -----------------------------------------------------------------------------
const _temperEv = { heroId: '', tier: null, value: 0 };        // reused payload
const _wearRes = { tier: null, dropped: false };               // reused result
function tierAt(v) {
  const t = HUNT_TUNE.temper.tiers;
  for (let i = 0; i < t.length; i++) if (v >= t[i].min) return t[i];
  return t[t.length - 1];
}
export function temperOf(heroId) {
  const v = slice().temper[heroId];
  return Number.isFinite(v) ? v : HUNT_TUNE.temper.start;
}
export function temperTier(heroId) { return tierAt(temperOf(heroId)); }
function setTemper(heroId, v) {
  const h = slice(), next = clamp(v, 0, HUNT_TUNE.temper.max);
  if (h.temper[heroId] === next) return;
  h.temper[heroId] = next;
  _temperEv.heroId = heroId; _temperEv.tier = tierAt(next); _temperEv.value = next;
  emit('hunt:temper', _temperEv);
}
/** One landed hit on a zone of `zoneMul`. Returns a SHARED { tier, dropped }: dropped = this hit cost the edge a tier. */
export function wearTemper(heroId, zoneMul) {
  const T = HUNT_TUNE.temper, before = temperTier(heroId), hero = G.party.heroes[heroId];
  _wearRes.tier = before; _wearRes.dropped = false;
  if (!hero) return _wearRes;
  let wearBy = T.wearByZone[T.wearByZone.length - 1][1];
  for (let i = 0; i < T.wearByZone.length; i++) if (zoneMul >= T.wearByZone[i][0]) { wearBy = T.wearByZone[i][1]; break; }
  const inst = weaponByUid(hero.weapon), w = inst ? WEAPONS[inst.id] : null;
  const type = w ? T.weapon[w.type] : 1, own = w && w.hunt ? w.hunt.wear : 1;
  const n = wearBy * (type === undefined ? 1 : type) * (own || 1) * Math.max(0, 1 + perk(heroId, 'wear'));
  if (n > 0) setTemper(heroId, temperOf(heroId) - n);
  _wearRes.tier = temperTier(heroId);
  _wearRes.dropped = _wearRes.tier !== before;
  return _wearRes;
}
/** Give edge back. Returns the new value. */
export function hone(heroId, amount) {
  if (G.party.heroes[heroId] && amount > 0) setTemper(heroId, temperOf(heroId) + amount);
  return temperOf(heroId);
}
export function fullTemper() { for (const id of HERO_IDS) setTemper(id, HUNT_TUNE.temper.max); }

// -----------------------------------------------------------------------------
// Trail Suppers
// -----------------------------------------------------------------------------
/** Today's kettle: this one costs nothing. */
export function supperToday() {
  const n = KETTLE_ROTA.length, d = Math.floor(G.time.day) || 0;
  return KETTLE_ROTA[((d % n) + n) % n];
}
/** One supper per writ; it lasts until the writ is over. */
export function eatSupper(id) {
  if (!has(SUPPERS, id)) return no('none');
  const h = slice(), s = SUPPERS[id], run = h.run;
  if (!runLive(run)) return no('mode');
  if (runSet(h).supper === false) return no('trait');
  if (h.supper || run.supperEaten) return no('supper');
  if (s.mark > markNow(h)) return no('locked');
  if (id !== supperToday()) {
    const err = pay(s.cost);
    if (err) return no(err);
  }
  const m = G.party.members, before = m.map((x) => heroStats(x).maxHp);
  h.supper = id;
  run.supperEaten = true;
  applyGearBuffs();
  // as with a level-up, health rises by the maximum gained: a full hero gets up from the table full
  for (let i = 0; i < m.length; i++) {
    const hero = G.party.heroes[m[i]], max = heroStats(m[i]).maxHp;
    if (hero.hp > 0) hero.hp = Math.min(max, hero.hp + Math.max(0, max - before[i]));
  }
  done('supper', id);
  return { ok: true, id };
}
/** The writ is over, and so is the meal. */
export function clearSupper() {
  const h = slice(), was = h.supper;
  h.supper = null;
  applyGearBuffs();
  if (!was) return;
  for (const id of G.party.members) clampHp(id);
  emit('hunt:gear', { what: 'supper', id: null });
}

// -----------------------------------------------------------------------------
// Belt. temperstone (carry / max -1) never runs out: count Infinity, max -1.
// -----------------------------------------------------------------------------
const endless = (t) => t.max < 0;
/** May this tool be used at all right now: Trail Mark reached and not forbidden by the writ's modifier. */
function onBelt(h, id, mark) {
  const only = runLive(h.run) ? runSet(h).tools : null;
  return HUNT_TOOLS[id].mark <= mark && (!only || only.indexOf(id) >= 0);
}
const deepPockets = () => Math.max(0, Math.floor(perk(HERO_IDS[0], 'tools')));
/** Room on the belt; "Deep Pockets" widens the loops of the tools that are refilled for free. */
const roomFor = (t, extra) => (endless(t) ? -1 : t.max + (t.carry > 0 ? extra : 0));

let _belt = NO_ITEMS;
/** Tools at hand in belt order: [{ id, count, max }]. The same array is returned until something in it changes. */
export function beltList() {
  const h = slice(), mark = markNow(h), extra = deepPockets();
  let n = 0, same = true;
  for (let i = 0; i < BELT_ORDER.length; i++) {
    const id = BELT_ORDER[i];
    if (!onBelt(h, id, mark)) continue;
    const e = _belt[n++];
    if (!e || e.id !== id || e.count !== beltCount(id) || e.max !== roomFor(HUNT_TOOLS[id], extra)) { same = false; break; }
  }
  if (same && n === _belt.length) return _belt;
  _belt = [];
  for (const id of BELT_ORDER) if (onBelt(h, id, mark)) _belt.push({ id, count: beltCount(id), max: roomFor(HUNT_TOOLS[id], extra) });
  return _belt;
}
export function beltCount(id) {
  if (!has(HUNT_TOOLS, id)) return 0;
  return endless(HUNT_TOOLS[id]) ? Infinity : slice().belt[id] || 0;
}
/** Use one up. False (and nothing happens) when there is none or this writ forbids it. */
export function beltTake(id) {
  if (!has(HUNT_TOOLS, id)) return false;
  const h = slice();
  if (!onBelt(h, id, markNow(h))) return false;
  if (endless(HUNT_TOOLS[id])) return true;
  const n = h.belt[id] || 0;
  if (n <= 0) return false;
  if (n === 1) delete h.belt[id]; else h.belt[id] = n - 1;
  return true;
}
/** Move the selection by `dir` places (0 = only make sure it is a tool at hand). Returns the selected id. */
export function beltCycle(dir) {
  const h = slice(), list = beltList();
  if (!list.length) return h.beltSel;
  let at = -1;
  for (let i = 0; i < list.length; i++) if (list[i].id === h.beltSel) at = i;
  const step = dir > 0 ? 1 : dir < 0 ? -1 : 0;
  at = at < 0 ? 0 : (at + step + list.length) % list.length;
  h.beltSel = list[at].id;
  return h.beltSel;
}
/** Free refill at the slate and every Wayfire. Never takes crafted extras away. Returns true if anything was added. */
export function restock() {
  const h = slice(), mark = markNow(h), extra = deepPockets();
  let any = false;
  for (const id of BELT_ORDER) {
    const t = HUNT_TOOLS[id];
    if (!(t.carry > 0) || t.mark > mark) continue;
    if ((h.belt[id] || 0) < t.carry + extra) { h.belt[id] = t.carry + extra; any = true; }
  }
  if (any) done('restock', null);
  return any;
}
export function craftTool(id) {
  if (!has(HUNT_TOOLS, id) || !HUNT_TOOLS[id].craft) return no('none');
  const h = slice(), t = HUNT_TOOLS[id], mark = markNow(h);
  if (t.mark > mark) return no('locked');
  if (!onBelt(h, id, mark)) return no('trait');
  const have = h.belt[id] || 0, room = roomFor(t, deepPockets());
  if (have >= room) return no('max');
  const err = pay({ glint: t.craft.glint || 0, items: t.craft.items });
  if (err) return no(err);
  h.belt[id] = Math.min(room, have + t.craft.yields);
  done('tool', id, { count: h.belt[id] });
  return { ok: true, id, count: h.belt[id], made: h.belt[id] - have };
}

// -----------------------------------------------------------------------------
// Writs
// -----------------------------------------------------------------------------
const WRIT_OF_BEAST = {};                         // the plain writ of each beast: the pattern for its posted ones
for (const id in HUNTS) { const w = HUNTS[id]; if (!w.hard && !WRIT_OF_BEAST[w.beast]) WRIT_OF_BEAST[w.beast] = w; }
const POSTED_RE = /^p_(\d+)_(\d+)$/;

function shuffled(rng, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rng.int(0, i), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
/** Pay of a posted writ. earned = false: the modifier's extra pay (and chips) falls away. */
function postedPay(beastId, mod, earned) {
  const k = earned ? mod.reward : 1;
  return {
    glint: Math.round(WRIT_OF_BEAST[beastId].rewards.glint * POSTED.glint * k), starseeds: Math.round(POSTED.starseeds * k),
    items: earned && mod.chips ? [[MATS[beastId].chip, mod.chips]] : [],
  };
}
function makePosted(day, i, mark, beastId, modId) {
  const base = WRIT_OF_BEAST[beastId], b = BEASTS[beastId], mod = MODIFIERS[modId], set = mod.set;
  const rng = makeRng('writ:' + day + ':' + mark + ':' + i + ':' + beastId);
  const starts = b.areas.filter((a) => routeBetween(base.camp, a));
  return {
    id: 'p_' + day + '_' + i, name: mod.name + ': ' + b.short, beast: beastId, tier: b.tier, hard: false, level: b.level,
    limit: set.limit || POSTED.limitBase, wicks: set.wicks || HUNT_TUNE.wicks, camp: base.camp, start: starts.length ? rng.pick(starts) : base.start,
    hours: null, weather: set.weather || null, needs: { mark: Math.min(b.tier, 4) }, rewards: postedPay(beastId, mod, true),
    first: { starseeds: 0, items: [] }, key: false, poster: base.poster, brief: mod.text, note: base.note, posted: true, mod: modId, day,
  };
}

const _posted = new Map();                        // day / mark / quelled beasts -> the day's writs
/** The day's posted writs (two; none before the first quelling). Same day, mark and quelled beasts = same writs. */
export function postedWrits(day = G.time.day) {
  const h = slice(), d = Math.max(0, Math.floor(day) || 0), mark = markNow(h);
  let mask = 0;
  for (let i = 0; i < BEAST_IDS.length; i++) if (quelledCount(h, BEAST_IDS[i])) mask |= 1 << i;
  if (!mask) return NO_ITEMS;
  const key = (d * 8 + mark) * 256 + mask;
  let list = _posted.get(key);
  if (list) return list;
  const rng = makeRng('posted:' + d + ':' + mark);
  const order = shuffled(rng, BEAST_IDS).filter((id) => quelledCount(h, id)), mods = shuffled(rng, Object.keys(MODIFIERS));
  list = [];
  for (let i = 0; i < POSTED.perDay; i++) list.push(makePosted(d, i, mark, order[i % order.length], mods[i % mods.length]));
  if (_posted.size > 12) _posted.clear();
  _posted.set(key, list);
  return list;
}

let _runWrit = null;
/** A writ by id: from HUNTS, or a posted one ('p_<day>_<i>'), also when its day is over. */
export function writOf(id) {
  if (has(HUNTS, id)) return HUNTS[id];
  if (_runWrit && _runWrit.id === id && _runWrit.run === slice().run) return _runWrit.writ;
  const m = typeof id === 'string' ? POSTED_RE.exec(id) : null;
  if (!m) return null;
  const run = slice().run, w = postedWrits(+m[1])[+m[2]] || null;
  if (!run || run.writId !== id) return w;
  // the writ in hand stays what it was when it was taken, whatever the board would say now
  const beast = has(BEASTS, run.beastId) ? run.beastId : w && w.beast, mod = has(MODIFIERS, run.mod) ? run.mod : w && w.mod;
  if (!beast || !mod) return w;
  const writ = w && w.beast === beast && w.mod === mod ? w : makePosted(+m[1], +m[2], markNow(slice()), beast, mod);
  _runWrit = { id, run, writ };
  return writ;
}

function partyLevel() {
  const m = G.party.members;
  let sum = 0;
  for (let i = 0; i < m.length; i++) sum += G.party.heroes[m[i]].level;
  return m.length ? sum / m.length : 1;
}
/** { state: 'open' | 'done' | 'locked', reason, hardGoing }. A finished HUNTS writ stays takeable; a finished posted one does not. */
export function writState(id) {
  const h = slice(), w = writOf(id);
  if (!w) return { state: 'locked', reason: HUNT_TEXT.cannot.none, hardGoing: false };
  const hardGoing = partyLevel() < w.level - HUNT_TUNE.partyLevelNote, needs = w.needs || {};
  const locked = (reason) => ({ state: 'locked', reason, hardGoing });
  if (w.posted) {
    if (h.posted.done[id] || h.done[id]) return { state: 'done', reason: HUNT_TEXT.cannot.none, hardGoing };
    if (w.day !== Math.floor(G.time.day) && !(h.run && h.run.writId === id)) return locked(HUNT_TEXT.cannot.none);
  }
  if ((needs.mark || 1) > markNow(h)) return locked(HUNT_TEXT.lockedMark(needs.mark));
  for (const q of needs.done || NO_ITEMS) if (!h.done[q]) return locked(HUNT_TEXT.lockedDone(HUNTS[q] ? HUNTS[q].name : q));
  if (needs.cond && !checkCond(needs.cond)) return locked(HUNT_TEXT.cannot.locked);
  return { state: h.done[id] ? 'done' : 'open', reason: '', hardGoing };
}

const countOf = (v) => (typeof v === 'number' ? v : Array.isArray(v) ? v.length : isObj(v) ? Object.keys(v).length : 0);
/**
 * What finishing a writ pays: { glint, starseeds, xp, items }. first = first time this writ is finished.
 * breaks (optional) = parts broken; decides the extra pay of "Collector's Eye". Left out, it is read from the
 * running writ once that is quelled, and assumed fulfilled before (previews).
 */
export function rewardsOf(writ, first, breaks) {
  const w = typeof writ === 'string' ? writOf(writ) : writ;
  if (!w) return { glint: 0, starseeds: 0, xp: 0, items: [] };
  const mod = w.mod ? MODIFIERS[w.mod] || null : null, xp = fightStats(w, mod).xp;
  if (w.posted && mod) {
    let n = breaks;
    if (n === undefined) {
      const run = slice().run;
      if (run && run.writId === w.id && (run.phase === 'quelled' || run.phase === 'done')) n = countOf(run.breaks);
    }
    const p = postedPay(w.beast, mod, !(mod.set.breaks && n !== undefined && n < mod.set.breaks));
    return { glint: p.glint, starseeds: p.starseeds, xp, items: p.items };
  }
  const r = w.rewards, f = first ? w.first : null, rows = r.items.concat((f && f.items) || NO_ITEMS);
  return {
    glint: Math.round(r.glint * (first ? 1 : REPEAT_GLINT)), starseeds: (r.starseeds || 0) + ((f && f.starseeds) || 0), xp,
    items: makeCost(0, rows).items,
  };
}

// -----------------------------------------------------------------------------
// Field Book
// -----------------------------------------------------------------------------
function rankAt(pts) {
  let r = 0;
  for (let i = 0; i < LORE.ranks.length; i++) if (pts >= LORE.ranks[i].at) r = i;
  return r;
}
/** { pts, rank 0..4, next } - next = points at which the next rank starts, null at the last. */
export function lore(beastId) {
  const e = slice().lore[beastId], pts = (e && +e.pts) || 0, rank = rankAt(pts), up = LORE.ranks[rank + 1];
  return { pts, rank, next: up ? up.at : null };
}
/** Something was learned about a beast. kind = LORE.points key; the once-only kinds count once per `key`. */
export function addLore(beastId, kind, key) {
  const pts = LORE.points[kind];
  if (!has(BEASTS, beastId) || !pts) return { gained: 0, rankUp: false };
  const e = sub(slice().lore, beastId);
  if (!Number.isFinite(e.pts)) e.pts = 0;
  if (ONCE_LORE[kind]) {
    const seen = sub(e, 'seen'), k = kind + ':' + key;
    if (seen[k]) return { gained: 0, rankUp: false };
    seen[k] = true;
  } else if (!isObj(e.seen)) e.seen = {};
  const before = rankAt(e.pts);
  e.pts += pts;
  const rank = rankAt(e.pts), rankUp = rank > before;
  emit('hunt:lore', { beastId, gained: pts, rank, rankUp });
  return { gained: pts, rankUp };
}

// -----------------------------------------------------------------------------
// Lifecycle
// -----------------------------------------------------------------------------
let _inited = false, _checkT = 0;
export function init() {
  if (_inited) return;
  _inited = true;
  on('game:start', () => { _seenSlice = null; _runWrit = null; _gearDirty = true; applyGearBuffs(); });
  on('hunt:gear', () => { _gearDirty = true; });
  on('equip:changed', applyGearBuffs);
  on('party:switch', applyGearBuffs);
  on('hunt:accepted', restock);                   // a writ is taken at the slate, and the slate refills the belt
}

/** Cheap watch, twice a second: puts back buffs somebody cleared, and ends a supper whose writ is gone. */
export function update(dt) {
  _checkT -= dt;
  if (_checkT > 0 || G.mode === 'boot' || G.mode === 'title') return;
  _checkT = 0.5;
  const h = slice();
  if (h.supper && !h.run) clearSupper();
  else applyGearBuffs();
}

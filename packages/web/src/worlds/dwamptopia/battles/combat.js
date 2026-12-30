// =============================================================================
// Lumenreach: Shards of the Hollow Sky — combat.js
// Damage, auras and the 15 reactions, hit detection, the four hero kits (normal
// chains, charged, plunge, skill, ultimate and their persistent effects), enemy
// shields, statuses and DoTs, the party ward, energy and cooldowns, projectiles,
// kill rewards (XP, energy, drops) and weapon passives.
// Pure logic: no meshes, no DOM. Visuals are requested from G.sys.fx.spawn(...)
// and everything else learns what happened from the events in CONTRACT.md §9.
// =============================================================================
import {
  G, C, on, emit, rand, clamp, distSq2, yawTo, angleDelta, inArc, inLine, heightAt, makePool,
  heroStats, activeHeroId, reactionBase, defFactor, reactionFor, shieldMult, skillScale, ultCost, cooldownOf,
  enemyDef, enemyStats, weaponByUid, staminaCostMul, addBuff, grantXp, setMode,
} from '../../../core.js';
import * as push from './push/index.js';
import { roll, anySeed } from '../equipment/loot/table.js';
import { weaponTypeOf, kitOf, isRanged as rangedType } from '../equipment/arms.js';
import { weakPoint } from '../creatures/monsters/lowlands/weak.js';
import { ELEMENTS, STATUSES, HEROES, HERO_IDS, WEAPONS, LEVELS, WEATHER } from '../content/data.js';

// -----------------------------------------------------------------------------
// Tunables local to combat feel
// -----------------------------------------------------------------------------
const MELEE_TARGET_RANGE = 14;      // auto-target search radius, sword / glaive
const RANGED_TARGET_RANGE = 32;     // bow / focus
const MELEE_FACE_RANGE = 7.5;       // melee heroes only snap to targets this close (unless locked on)
const LOCK_RANGE = 60;              // a locked target is kept up to this far
const CHEST = 1.15;                 // projectile origin height above the hero's feet
const HIT_DY_MIN = -1.5, HIT_DY_MAX = 3.5;   // enemy feet relative to hero feet for melee shapes
const HITSTOP_HEAVY = 0.07, HITSTOP_LIGHT = 0.03, HITSTOP_KILL = 0.05, HITSTOP_BREAK = 0.1;
const INNATE_DELAY = 5;                  // s a Tide or Lumen foe needs to well up again after a reaction spent its aura
const WET_INTERVAL = 4, WET_RANGE = 40, COMBAT_RANGE = 40, COMBO_HITS_RESET = 3;
const BURN_TICK = STATUSES.burn.tick || 0.5;
const POISE_REGEN_DELAY = 3, POISE_REGEN_RATE = 0.3;   // fraction of max poise per second
const SUMMON_XP = 0.3;              // summoned adds: reduced XP and no loot (no farming a boss's adds)
const CRYSTAL_PICKUP = 1.7;
const HITSTOP_THROW = 0.09;          // a blow that throws a small monster (src/worlds/dwamptopia/battles/push/)

const EMPTY = Object.freeze({});
const EMPTY_DEF = Object.freeze({ resist: EMPTY, drops: [], glint: [0, 0], hp: 1, atk: 1, def: 0, xp: 0, tag: '' });

// -----------------------------------------------------------------------------
// Scratch objects (events may reuse payloads: listeners copy what they keep)
// -----------------------------------------------------------------------------
const _res = { dealt: 0, killed: false, crit: false, reaction: null };
const _hitEv = { target: 'enemy', enemy: null, heroId: null, x: 0, y: 0, z: 0, amount: 0, crit: false, element: 'none',
  kind: 'normal', heavy: false, shield: false, killed: false, blocked: false };
const _rxEv = { id: '', name: '', color: '#ffffff', x: 0, y: 0, z: 0, enemy: null, a: null, b: null, heroId: null };
const _auraEv = { enemy: null, element: null };
const _statusEv = { target: 'enemy', enemy: null, id: '', dur: 0 };
const _swingEv = { heroId: null, kind: 'normal', index: 0, hit: 0, x: 0, y: 0, z: 0, yaw: 0, shape: null, element: 'none' };
const _startEv = { heroId: null, kind: 'normal', index: 0, anim: '', dur: 0, element: 'none' };
const _deniedEv = { kind: '', reason: '' };
const _healEv = { heroId: null, amount: 0, x: 0, y: 0, z: 0 };
const _projEv = { proj: null, x: 0, y: 0, z: 0 };
const _es = {};                      // enemyStats scratch
const _rc = { x: 0, z: 0, hit: false };   // world.resolveCircle scratch
const _aim = { x: 0, y: 0, z: 1 };

function mkSpec() {
  return { heroId: null, mult: 0, amount: undefined, element: 'none', kind: 'normal', poise: 0, heavy: false, noAura: false,
    x: undefined, y: undefined, z: undefined, ox: undefined, oz: undefined };
}
// One scratch spec per call site, so a nested damageEnemy (reaction inside a swing, ...) never clobbers its caller's.
const _swingSpec = mkSpec(), _projSpec = mkSpec(), _rxSpec = mkSpec(), _shatterSpec = mkSpec(), _dotSpec = mkSpec(),
  _zoneSpec = mkSpec(), _procSpec = mkSpec(), _fxSpec = mkSpec();

// Borrowed enemy lists: loops that can kill iterate a snapshot, because 'enemy:killed' listeners may edit G.enemies.
const _lists = [];
let _listDepth = 0;
function borrowList() {
  const l = _lists[_listDepth] || (_lists[_listDepth] = []);
  _listDepth++;
  l.length = 0;
  return l;
}
function returnList() { if (_listDepth > 0) _listDepth--; }

// -----------------------------------------------------------------------------
// Runtime state (rebuilt on 'game:start')
// -----------------------------------------------------------------------------
let _inited = false;
let _projId = 1;
const _projFree = [];

// current hero action (hits still to resolve)
const _act = { active: false, def: null, kind: 'normal', heroId: null, index: 0, t: 0, hitIdx: 0, tgtId: 0, strike: null,
  sx: 0, sz: 0 };
const _info = { kind: 'normal', index: 0, heroId: null, anim: 'idle', dur: 0, cancel: 0, motion: null, iframes: null, faceYaw: null, t: 0 };
const _motion = { t0: 0, t1: 0, dist: 0, hop: 0 };
const _plungeHit = { t: 0, mult: 1, shape: { type: 'circle', radius: 3, offset: 0 }, element: 'none', poise: 30, heavy: true };

// persistent hero effects
const _zones = makePool(() => ({ kind: 'skill', heroId: null, x: 0, y: 0, z: 0, radius: 1, t: 0, dur: 0, tick: 1, tickT: 0, mult: 0,
  amount: 0, element: 'none', healFrac: 0, statuses: null, delay: 0, self: false, rain: false, live: false, fx: 0, fx2: 0, once: [] }));
const _crystals = makePool(() => ({ x: 0, y: 0, z: 0, life: 0, shieldFrac: 0, dur: 0, fx: 0 }));
const _decoy = { active: false, live: false, delay: 0, x: 0, y: 0, z: 0, t: 0, tickT: 0, tauntT: 0, tick: 1, mult: 0, radius: 0,
  tauntRadius: 0, burstMult: 0, element: 'rime', heroId: null, fx: 0 };
const _drone = { active: false, live: false, delay: 0, t: 0, tickT: 0, tick: 1, mult: 0, range: 0, element: 'volt', heroId: null, fx: 0 };
const _orbit = { active: false, live: false, delay: 0, t: 0, tickT: 0, tick: 1, mult: 0, radius: 0, count: 0, element: 'volt',
  endMult: 0, endRadius: 0, heroId: null, fx: 0 };

// per-hero bookkeeping
const _skillEnergy = {};   // heroId -> true while the skill's first-hit energy is still unclaimed
const _procCdT = {};       // heroId -> G.time.now when a procHit passive may fire again
const _nthCount = {};      // heroId -> normal hits landed (nthHit passive)

let _wardFx = 0, _infuseFx = 0, _infuseFxHero = null;
let _wetT = 0, _stateT = 0, _clampT = 0, _lastHitT = -99, _dodgeT = -99, _retryT = 0, _heroBurnT = 0;
let _seenIframe = 0, _seenHitstun = 0;

// combat-private per-enemy state (kept off the shared Enemy object)
const _extra = new WeakMap();
function ex(e) {
  let x = _extra.get(e);
  if (!x) { x = { id: e.id, frozenLock: 0, burnT: 0, burnHero: null, poiseT: 0, innateT: 0 }; _extra.set(e, x); }
  else if (x.id !== e.id) { x.id = e.id; x.frozenLock = 0; x.burnT = 0; x.burnHero = null; x.poiseT = 0; x.innateT = 0; } // object reused by a pool
  return x;
}

// -----------------------------------------------------------------------------
// Small helpers
// -----------------------------------------------------------------------------
let _fxWarned = false;
function fxSpawn(type, o) {
  const fx = G.sys.fx;
  if (!fx || typeof fx.spawn !== 'function') return 0;
  try { return fx.spawn(type, o) || 0; } catch (err) {
    if (!_fxWarned) { _fxWarned = true; console.error('[combat] fx.spawn failed', err); }
    return 0;
  }
}
function fxKill(h) {
  if (!h) return;
  try { const fx = G.sys.fx; if (fx && typeof fx.kill === 'function') fx.kill(h); } catch (err) { /* ignore */ }
}
function shake(amp, dur) {
  try { const fx = G.sys.fx; if (fx && typeof fx.shake === 'function') fx.shake(amp, dur); } catch (err) { /* ignore */ }
}
function hitstop(sec) { if (G.time.hitstop < sec) G.time.hitstop = sec; }

const targetable = (e) => !!e && e.alive && !e.removed && !e.hidden && !(e._made && !e._manner);   // _made: brought by the player (src/buildings/creator/); manner 0 = calm, nobody fights it
function enemyById(id) {
  if (!id) return null;
  const list = G.enemies;
  for (let i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
  return null;
}
const heroRec = (id) => G.party.heroes[id] || null;
const validHero = (id) => (id && G.party.heroes[id] ? id : activeHeroId());
const elemColor = (el) => (ELEMENTS[el] ? ELEMENTS[el].color : '#f4efe6');
const isRanged = (heroId) => rangedType(weaponTypeOf(heroId));

/** Collect targetable enemies whose body overlaps the circle (x,z,r). yTol limits the height difference to `y`. */
function enemiesInCircle(x, z, r, out, y, yTol) {
  const list = G.enemies;
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (!targetable(e)) continue;
    const rr = r + (e.radius || 0.5), dx = e.x - x, dz = e.z - z;
    if (!(dx * dx + dz * dz <= rr * rr)) continue;                     // also skips a foe whose place is not a number
    if (y !== undefined && Math.abs(e.y - y) > yTol) continue;
    out.push(e);
  }
  return out;
}

/** Camera-relative stick direction as a yaw, or null when the stick is idle. */
function stickYaw() {
  const it = G.intent, mx = it.moveX, mz = it.moveZ;
  if (mx * mx + mz * mz < 0.04) return null;
  const s = Math.sin(G.cam.yaw), c = Math.cos(G.cam.yaw);
  return Math.atan2(s * mz - c * mx, c * mz + s * mx);
}

function emitHit(target, enemy, heroId, x, y, z, amount, crit, element, kind, heavy, shield, killed, blocked) {
  const ev = _hitEv;
  ev.target = target; ev.enemy = enemy; ev.heroId = heroId; ev.x = x; ev.y = y; ev.z = z; ev.amount = amount; ev.crit = crit;
  ev.element = element; ev.kind = kind; ev.heavy = heavy; ev.shield = shield; ev.killed = killed; ev.blocked = blocked;
  emit('hit', ev);
}

/** A hero hit connected: feeds the combo counter and the in-combat timer. */
function markHeroHit(kind) {
  const now = G.time.now;
  G.combat.lastT = now;
  if (kind !== 'dot') { G.combat.hits++; _lastHitT = now; }
}

// -----------------------------------------------------------------------------
// Energy and cooldowns
// -----------------------------------------------------------------------------
function addEnergyRaw(heroId, amount) {
  const h = heroRec(heroId);
  if (!h || !h.unlocked || h.hp <= 0 || !(amount > 0)) return;
  const cost = ultCost(heroId);
  if (h.energy >= cost) { h.energy = cost; return; }
  h.energy += amount;
  if (h.energy >= cost) { h.energy = cost; emit('energy:full', { heroId }); }
}

/** Energy earned by fighting: x energyRate, full to the hero on the field, LEVELS.offFieldEnergy to the others. */
function gainEnergy(amount) {
  if (!(amount > 0)) return;
  const active = activeHeroId(), members = G.party.members;
  const dz = G.partyFx.statuses.dazzle;
  const mul = dz ? 1 - clamp(dz.power, 0, 1) : 1;
  for (let i = 0; i < members.length; i++) {
    const id = members[i], h = heroRec(id);
    if (!h || h.hp <= 0) continue;
    addEnergyRaw(id, amount * mul * heroStats(id).energyRate * (id === active ? 1 : LEVELS.offFieldEnergy));
  }
}

/** Flat energy to one hero or to 'all' (items, reaction specials, passives). */
export function addEnergy(heroId, amount) {
  if (heroId === 'all') { const m = G.party.members; for (let i = 0; i < m.length; i++) addEnergyRaw(m[i], amount); }
  else addEnergyRaw(heroId, amount);
}

/** Fill `out` with the skill / ultimate timers and energy of a hero (HUD buttons). */
export function cooldownInfo(heroId, out) {
  const o = out || {};
  const h = heroRec(heroId);
  if (!h || !HEROES[heroId]) { o.skill = 0; o.skillMax = 1; o.ult = 0; o.ultMax = 1; o.energy = 0; o.energyMax = 1; return o; }
  o.skill = Math.max(0, h.skillCd); o.skillMax = cooldownOf(heroId, 'skill');
  o.ult = Math.max(0, h.ultCd); o.ultMax = cooldownOf(heroId, 'ult');
  o.energy = h.energy; o.energyMax = ultCost(heroId);
  return o;
}

function tickCooldowns(dt) {
  for (let i = 0; i < HERO_IDS.length; i++) {
    const id = HERO_IDS[i], h = heroRec(id);
    if (!h || !h.unlocked) continue;
    if (h.skillCd > 0) { h.skillCd -= dt; if (h.skillCd <= 0) { h.skillCd = 0; emit('skill:ready', { heroId: id, which: 'skill' }); } }
    if (h.ultCd > 0) { h.ultCd -= dt; if (h.ultCd <= 0) { h.ultCd = 0; emit('skill:ready', { heroId: id, which: 'ult' }); } }
  }
}

// -----------------------------------------------------------------------------
// Weapon passives
// -----------------------------------------------------------------------------
function weaponOf(heroId) {
  const h = heroRec(heroId);
  const inst = h ? weaponByUid(h.weapon) : null;
  return inst ? WEAPONS[inst.id] || null : null;
}
function passiveBuff(heroId, wd) {
  const p = wd.passive;
  addBuff({ id: 'wp_' + wd.id, name: p.name || wd.name, stats: p.stats, dur: p.dur, icon: wd.type, heroId });
}
/** afterSkill / afterUlt / onSwitchIn / onReaction / onKill triggers of the hero's equipped weapon. */
function passiveTrigger(heroId, trigger) {
  const wd = weaponOf(heroId);
  const p = wd && wd.passive;
  if (!p || p.kind !== trigger) return;
  if (trigger === 'onKill') {
    if (p.healFrac) heal(heroId, { frac: p.healFrac, source: 'passive' });
    if (p.energy) addEnergyRaw(heroId, p.energy);
    return;
  }
  if (p.stats && p.dur) passiveBuff(heroId, wd);
  if (trigger === 'onReaction' && p.energy) addEnergyRaw(heroId, p.energy);
}
/** procHit / nthHit: an extra elemental pop around the foe that was just hit. */
function passiveOnHit(heroId, kind, enemy) {
  const wd = weaponOf(heroId);
  const p = wd && wd.passive;
  if (!p || !enemy) return;
  let fire = false;
  if (p.kind === 'procHit' && (kind === 'normal' || kind === 'charged')) {
    const now = G.time.now;
    if (now >= (_procCdT[heroId] || 0) && rand() < p.chance) { _procCdT[heroId] = now + (p.cd || 0); fire = true; }
  } else if (p.kind === 'nthHit' && kind === 'normal') {
    const n = (_nthCount[heroId] || 0) + 1;
    if (n >= p.n) { _nthCount[heroId] = 0; fire = true; } else _nthCount[heroId] = n;
  }
  if (!fire) return;
  const x = enemy.x, y = enemy.y + (enemy.height || 1) * 0.5, z = enemy.z;
  fxSpawn('elemBurst', { x, y, z, radius: p.radius, element: p.element });
  const s = _procSpec;
  s.heroId = heroId; s.mult = p.scale; s.amount = undefined; s.element = p.element; s.kind = 'proc'; s.poise = 8; s.heavy = false;
  s.noAura = false; s.ox = x; s.oz = z;
  aoeDamage(x, enemy.y, z, p.radius, s);
}

/** Once per connecting swing / projectile: energy and on-hit passives. */
function onHeroHitLanded(heroId, kind, enemy, share) {
  if (kind === 'normal') gainEnergy(C.ENERGY_NORMAL * share);
  else if (kind === 'charged' || kind === 'plunge') gainEnergy(C.ENERGY_CHARGED * share);
  passiveOnHit(heroId, kind, enemy);
}

// -----------------------------------------------------------------------------
// Party ward, healing, revives
// -----------------------------------------------------------------------------
function dropWard(broken) {
  if (!G.partyFx.shield) return;
  G.partyFx.shield = null;
  fxKill(_wardFx); _wardFx = 0;
  emit('shield:lost', { broken: !!broken });
}

/** Party ward: absorbs damage for whoever is on the field. A weaker ward never replaces a stronger one. */
export function addShield(spec) {
  if (!spec || !(spec.hp > 0)) return null;
  const cur = G.partyFx.shield;
  const dur = spec.dur > 0 ? spec.dur : 10;
  if (cur && cur.hp > spec.hp) { if (cur.t < dur) cur.t = dur; return cur; }
  const hp = Math.round(spec.hp);
  const element = spec.element && ELEMENTS[spec.element] ? spec.element : 'none';
  if (cur) { cur.hp = hp; cur.maxHp = hp; cur.t = dur; cur.element = element; }
  else G.partyFx.shield = { hp, maxHp: hp, t: dur, element };
  fxKill(_wardFx);
  _wardFx = fxSpawn('shieldBubble', { follow: G.player, element, dur });
  emit('shield:gain', { hp, element });
  return G.partyFx.shield;
}

function healOne(heroId, spec) {
  const h = heroRec(heroId);
  if (!h || !h.unlocked || h.hp <= 0) return 0;
  const st = heroStats(heroId);
  const want = ((spec.frac || 0) * st.maxHp + (spec.flat || 0)) * st.healBonus;
  const amount = Math.min(Math.round(want), Math.max(0, st.maxHp - h.hp));
  if (amount <= 0) return 0;
  h.hp = Math.min(st.maxHp, h.hp + amount);
  const ev = _healEv, pos = G.player.pos;
  ev.heroId = heroId; ev.amount = amount; ev.x = pos.x; ev.y = pos.y + 1.2; ev.z = pos.z;
  emit('hero:healed', ev);
  return amount;
}

/** Heal a living hero ('active', an id, or 'all'). spec { frac?, flat?, source? } → total HP restored. */
export function heal(target, spec) {
  if (!spec) return 0;
  if (spec.source === 'skill' || spec.source === 'field' || spec.source === 'reaction') cleanse(false);
  if (target === 'all') {
    let total = 0;
    const m = G.party.members;
    for (let i = 0; i < m.length; i++) total += healOne(m[i], spec);
    return total;
  }
  return healOne(target === 'active' || !target ? activeHeroId() : target, spec);
}

export function reviveHero(heroId, frac) {
  const h = heroRec(heroId);
  if (!h || !h.unlocked || h.hp > 0) return false;
  h.hp = Math.max(1, Math.round(heroStats(heroId).maxHp * clamp(frac === undefined ? 0.3 : frac, 0.01, 1)));
  emit('hero:revived', { heroId });
  return true;
}

function clearHeroStatuses() {
  const s = G.partyFx.statuses;
  for (const id in s) delete s[id];
  _heroBurnT = 0;
}

/** Every party member up with at least `frac` of max HP; debuffs gone. Used by respawn and Waylamp rest. */
export function reviveAll(frac) {
  const f = clamp(frac === undefined ? 1 : frac, 0.01, 1);
  const m = G.party.members;
  for (let i = 0; i < m.length; i++) {
    const id = m[i], h = heroRec(id);
    if (!h) continue;
    const want = Math.max(1, Math.round(heroStats(id).maxHp * f));
    const wasDown = h.hp <= 0;
    if (h.hp < want) h.hp = want;
    if (wasDown) emit('hero:revived', { heroId: id });
  }
  clearHeroStatuses();
  const p = G.player;
  p.hitstunT = 0;
  if (p.iframeT < 1) p.iframeT = 1;
  clearProjectiles(true);
  // nothing is chasing a party that just stood up again
  G.combat.lastT = -99; G.combat.hits = 0;
  if (G.combat.inCombat) { G.combat.inCombat = false; emit('combat:exit', {}); }
}

// -----------------------------------------------------------------------------
// Damage taken by the hero on the field
// -----------------------------------------------------------------------------
function setHeroStatus(id, dur, power) {
  if (!STATUSES[id]) return;
  const all = G.partyFx.statuses, cur = all[id];
  if (cur) { if (cur.t < dur) cur.t = dur; if (power > cur.power) cur.power = power; return; }
  all[id] = { t: dur, power: power || 0 };
  if (id === 'jolt') {            // drains stamina once, when it lands
    const p = G.player;
    p.stamina = Math.max(0, p.stamina - (power || 0));
    p.staminaLockT = C.STAMINA_REGEN_DELAY;
  }
  const ev = _statusEv;
  ev.target = 'hero'; ev.enemy = null; ev.id = id; ev.dur = dur;
  emit('status:applied', ev);
}

function cleanse(garden) {
  const s = G.partyFx.statuses;
  if (!s.burn && !s.sleep && !s.paralysis && !(garden && s.curse)) return;
  delete s.burn; delete s.sleep; delete s.paralysis;
  _heroBurnT = 0;
  if (garden && s.curse) liftCurse();
  else emit('toast', { text: 'Ailments cleared', kind: 'good' });
}

function liftCurse() {
  delete G.partyFx.statuses.curse;
  emit('toast', { text: 'Death curse broken', kind: 'good' });
}

// Called only for damaging strikes, after wards, evasion and parries.
function monsterAilment(enemy, kind) {
  const id = enemy?._monster, s = G.partyFx.statuses;
  const asleep = !!s.sleep;
  delete s.sleep; // the next direct hit wakes you, even another sleep attack
  if (!id) return;
  if ((id === 'lich' || id === 'reaper') && kind === 'rain' && !s.curse) {
    setHeroStatus('curse', 45);
    s.curse.source = enemy;
    emit('toast', { text: 'Death in 45s · defeat ' + enemy.name + ' or enter Maren’s Garden of Returning', kind: 'warn' });
    return;
  }
  const sleepy = (id === 'nightflute' && kind === 'beam') || (id === 'gloomlily' && kind === 'explode');
  const electric = (id === 'stormcoil' || id === 'elon2x') && kind === 'beam';
  const hot = id === 'ashhorn' || id === 'cinderpip' || id === 'kilnhorn';
  if (sleepy && !asleep) setHeroStatus('sleep', 2.5);
  else if (electric && !s.paralysis) setHeroStatus('paralysis', 4);
  else if (hot && !s.burn) {
    const burn = ELEMENTS.ember.heroStatus;
    setHeroStatus('burn', burn.dur, burn.power);
  } else return;
  emit('toast', { text: 'Water, Tide attacks or a healing spell clear ' + (sleepy ? 'sleep' : electric ? 'paralysis' : 'burn'), kind: 'warn' });
}

function nextAliveIndex() {
  const m = G.party.members, n = m.length, cur = G.party.active;
  for (let i = 1; i <= n; i++) {
    const idx = (cur + i) % n, h = heroRec(m[idx]);
    if (h && h.hp > 0) return idx;
  }
  return -1;
}

/** Ask player.js to put a living hero on the field. Returns false when nobody is left. */
function forceSwitchToLiving() {
  const m = G.party.members, n = m.length, cur = G.party.active;
  let any = false;
  for (let i = 1; i <= n; i++) {
    const idx = (cur + i) % n, h = heroRec(m[idx]);
    if (!h || h.hp <= 0) continue;
    any = true;
    let ok = false;
    try { const pl = G.sys.player; ok = !!(pl && typeof pl.switchTo === 'function' && pl.switchTo(idx, true) !== false); } catch (err) { ok = false; }
    if (ok) return true;
  }
  return any;   // somebody lives but the switch did not happen yet: update() retries
}

function heroDown(heroId) {
  const h = heroRec(heroId);
  if (h) h.hp = 0;
  cancelAction();
  clearHeroStatuses();
  emit('hero:down', { heroId });
  if (nextAliveIndex() >= 0) { forceSwitchToLiving(); return; }
  // nobody left standing
  dropWard(false);
  clearProjectiles(false);
  G.player.hitstunT = 0;
  G.stats.deaths++;
  emit('party:wiped', {});
  setMode('dead');
}

/**
 * Take `amount` from the ward, then from the active hero. Emits 'hit' (target 'hero'). Returns what was dealt.
 * minHp > 0 keeps the hero alive (burn ticks never finish anyone off).
 */
function damageHero(amount, element, kind, heavy, minHp) {
  const bout = !!(G.sys.homemade && G.sys.homemade.bout); if (bout) minHp = Math.max(minHp || 0, 1);      // a friendly bout in the own world never fells anyone
  const heroId = activeHeroId(), h = heroRec(heroId);
  if (!h || h.hp <= 0) return 0;
  const pos = G.player.pos;
  let rest = Math.max(1, Math.round(amount)), absorbed = 0;
  const ward = G.partyFx.shield;
  if (ward && ward.hp > 0) {
    absorbed = Math.min(ward.hp, rest);
    ward.hp -= absorbed; rest -= absorbed;
    if (ward.hp < 1) dropWard(true);
  }
  if (kind === 'enemy' || kind === 'dot') G.combat.lastT = G.time.now;   // a bad landing is not a fight
  if (rest <= 0) {
    emitHit('hero', null, heroId, pos.x, pos.y + 1.2, pos.z, absorbed, false, element, kind, heavy, true, false, false);
    return absorbed;
  }
  const before = h.hp;
  h.hp = Math.max(minHp || 0, h.hp - rest);
  const lost = before - h.hp, killed = h.hp <= 0;
  emitHit('hero', null, heroId, pos.x, pos.y + 1.2, pos.z, lost, false, element, kind, heavy, false, killed, false);
  if (killed) heroDown(heroId);
  else if (bout && h.hp <= 1) G.sys.homemade.softLanding();
  return absorbed + lost;
}

function emitDodged() {
  const now = G.time.now;
  if (now - _dodgeT < 0.45) return;
  _dodgeT = now;
  const pos = G.player.pos;
  emitHit('hero', null, activeHeroId(), pos.x, pos.y + 1.4, pos.z, 0, false, 'none', 'enemy', false, false, false, true);
}

const _pf = { x: 0, z: 0 }, _ph = { knock: 0, heavy: false, guard: false };
/** Push the hero along (dirX, dirZ), backwards when there is no direction. The limits are in src/push/rules.js. */
function shoveHero(knock, heavy, guard, dirX, dirZ, arena) {
  if (!(knock > 0) || G.player.iframeT > 0) return;
  const p = G.player, far = Math.hypot(dirX, dirZ) > 0.001;
  _pf.x = p.pos.x - (far ? dirX : -Math.sin(p.yaw)); _pf.z = p.pos.z - (far ? dirZ : -Math.cos(p.yaw));
  _ph.knock = knock; _ph.heavy = heavy; _ph.guard = guard;
  try { push.onHero(_pf, _ph, arena || null); } catch (err) { /* a push is never worth a fault */ }
}

/** A connected enemy attack: ward, HP, knockback, hit-stun, elemental debuff. dirX/dirZ = push direction. */
function strikeHero(dmg, element, heavy, knock, dirX, dirZ, arena, enemy, move) {
  const p = G.player, heroId = activeHeroId(), h = heroRec(heroId);
  if (!h || h.hp <= 0) return;
  const ward=G.partyFx.shield;
  if (ward?.oneHitUntil>G.time.now) {
    ward.oneHitUntil=0;
    fxSpawn('ring',{x:p.pos.x,y:p.pos.y,z:p.pos.z,element:'lumen',radius:4,dur:.4});
    emit('toast',{text:'Guardian ward · strike blocked',kind:'good'});
    p.iframeT=Math.max(p.iframeT,.22);
    return;
  }
  const hadWard = !!(G.partyFx.shield && G.partyFx.shield.hp >= dmg);
  const el = element && ELEMENTS[element] ? element : 'none';
  if (hadWard) {
    // the ward eats it whole: no stagger, no debuff, a short grace window
    damageHero(dmg, el, 'enemy', heavy, 0);
    if (heavy) shoveHero(knock, true, true, dirX, dirZ, arena);
    if (p.iframeT < 0.2) p.iframeT = 0.2;
    shake(0.08);
    return;
  }
  // knockback first: player.knockback ignores pushes during iframes
  const df = G.sys.defence;
  shoveHero(knock, heavy, !!(df && df.guarding && df.guarding()), dirX, dirZ, arena);
  damageHero(dmg, el, 'enemy', heavy, 0);
  G.combat.hits = 0;
  cancelAction();
  shake(heavy ? 0.35 : 0.18);
  if (heavy) { hitstop(0.05); emit('screen:flash', { color: '#ff5a4a', alpha: 0.16, dur: 0.25 }); }
  if (h.hp <= 0) return;            // went down: heroDown() already handled the switch / wipe
  p.iframeT = C.HIT_IFRAME;
  p.hitstunT = heavy ? 0.5 : 0.22;
  monsterAilment(enemy, move);
  if (el === 'tide') cleanse(false);
  if (el === 'ember' && !G.partyFx.statuses.burn) emit('toast', { text: 'Burning · use water, a Tide attack or a healing spell', kind: 'warn' });
  if (el !== 'none') { const hs = ELEMENTS[el].heroStatus; if (hs) setHeroStatus(hs.id, hs.dur, hs.power); }
}

/**
 * Enemy attack against the hero on the field. shape: circle | arc | line | ring (see CONTRACT §10.4).
 * opts { dmg (x enemy ATK), element='none', knock=4, heavy=false, grounded=false }. Returns true if the hero was hit.
 */
export function enemyAttack(enemy, shape, opts) {
  if (!shape || G.mode !== 'play') return false;
  const o = opts || EMPTY;
  const p = G.player, pos = p.pos, heroId = activeHeroId(), h = heroRec(heroId);
  if (!h || h.hp <= 0 || p.state === 'dead') return false;
  const HR = C.HERO_RADIUS;
  const sx = shape.x !== undefined ? shape.x : (enemy ? enemy.x : pos.x);
  const sz = shape.z !== undefined ? shape.z : (enemy ? enemy.z : pos.z);
  const covers = (pos) => {
    let inside = false;
    switch (shape.type) {
      case 'circle': { const r = (shape.radius || 0) + HR; inside = distSq2(sx, sz, pos.x, pos.z) <= r * r; break; }
      case 'arc': inside = inArc(sx, sz, shape.yaw || 0, shape.range || 0, shape.arc || 0, pos.x, pos.z, HR); break;
      case 'line': inside = inLine(sx, sz, shape.yaw || 0, shape.length || 0, shape.width || 0, pos.x, pos.z, HR); break;
      case 'ring': {
        const d = Math.sqrt(distSq2(sx, sz, pos.x, pos.z));
        inside = Math.abs(d - (shape.radius || 0)) <= (shape.width || 0) * 0.5 + HR;
        break;
      }
      default: inside = false;
    }
    return inside;
  };
  if (o.dmg !== 0) G.sys.wildlife?.pets.enemyHit(a => {
    if (!covers(a) || G.sys.raise?.shields(sx,sz,a)) return false;
    if (o.grounded) return a.y-heightAt(a.x,a.z) < .5;
    return shape.type === 'ring' || Math.abs(a.y-(shape.y ?? heightAt(sx,sz))) < 3 || (enemy && Math.abs(a.y-enemy.y)<3);
  });
  if (!covers(pos)) return false;
  if (o.lethal && enemy?._monster==='creatorlucas') {
    if (G.sys.defence?.lastStand(enemy)) { emitDodged(); return false; }
    emitHit('hero',null,heroId,pos.x,pos.y+1.2,pos.z,h.hp,false,'volt','enemy',true,false,true,false);
    heroDown(heroId); return true;
  }
  if (G.sys.raise && G.sys.raise.shields(sx, sz, pos)) return false;      // a raised wall takes it (src/raise)
  if (o.grounded) {
    if (pos.y - heightAt(pos.x, pos.z) >= 0.5) return false;       // jumped over it
  } else if (shape.type !== 'ring') {
    const refY = shape.y !== undefined ? shape.y : heightAt(sx, sz);
    if (Math.abs(pos.y - refY) >= 3 && !(enemy && Math.abs(pos.y - enemy.y) < 3)) return false;
  }
  if (G.sys.defence && G.sys.defence.defend(enemy, o.kind, shape)) return false;   // parried (src/timing)
  if (p.iframeT > 0) { emitDodged(); return false; }
  const atk = enemy ? (enemy.atk || 0) : (o.atk || 40);
  const level = enemy ? (enemy.level || 1) : (o.level || 1);
  const down = enemy && enemy.alive && enemy.statuses && enemy.statuses.atkDown ? enemy.statuses.atkDown.power : 0;
  const dmg = atk * (o.dmg === undefined ? 1 : o.dmg) * (1 - down) * defFactor(heroStats(heroId).def, level) * rand.range(0.95, 1.05);
  // push away from the attacker (or from the shape's centre when it is not on top of the hero)
  let dx = pos.x - sx, dz = pos.z - sz;
  if (dx * dx + dz * dz < 0.25 && enemy) { dx = pos.x - enemy.x; dz = pos.z - enemy.z; }
  strikeHero(G.sys.defence?.exposed?.() ? dmg * 1.5 : dmg, o.element, !!o.heavy, o.knock === undefined ? 4 : o.knock, dx, dz, enemy && enemy._arena, enemy, o.kind);
  return true;
}

/**
 * A blow from another player which the server has accepted (src/duel). foe: where they stand; b { frac (of full health), heavy, kind, x, z (push) }.
 * Parries and dodges count as against anybody else; foe.onParry hears of a parry, also of one a breath too late. Returns 'hit', 'parried' or 'dodged'.
 */
export function playerBlow(foe, b) {
  const p = G.player, heroId = activeHeroId(), h = heroRec(heroId);
  if (G.mode !== 'play' || !h || h.hp <= 0 || p.state === 'dead') return 'hit';
  const df = G.sys.defence;
  if (df && df.defend(foe, 'melee', null)) return 'parried';
  if (p.iframeT > 0 && b.dashed) { emitDodged(); return 'dodged'; }
  if (G.sys.push) G.sys.push.takePush(b.x || 0, b.z || 0);      // the server has decided this push (server/push.mjs)
  strikeHero(b.frac * heroStats(heroId).maxHp, 'none', !!b.heavy, 0, p.pos.x - foe.x, p.pos.z - foe.z);      // friendly fire: a player's blow
  return 'hit';
}

/** Friendly fire: the server's own count of what this hero has left. It can only lower what is shown here; 0 lays the hero down. */
export function playerCount(heroId, left) {
  const h = heroRec(heroId);
  if (!h || h.hp <= 0) return;
  const most = left * heroStats(heroId).maxHp;
  if (h.hp <= most + 1) return;
  if (left > 0) h.hp = Math.max(1, most); else if (heroId === activeHeroId()) heroDown(heroId); else h.hp = 0;
}

/** Fall / environment damage: { frac? | amount?, kind:'fall'|'env', element? }. Ignores DEF and iframes. */
export function hurtHero(spec) {
  if (!spec || G.mode === 'dead' || G.mode === 'dialogue') return 0;     // nobody gets hurt while the player is reading
  const heroId = activeHeroId(), h = heroRec(heroId);
  if (!h || h.hp <= 0) return 0;
  const amount = spec.amount !== undefined ? spec.amount : (spec.frac || 0) * heroStats(heroId).maxHp;
  if (!(amount > 0)) return 0;
  const el = spec.element && ELEMENTS[spec.element] ? spec.element : 'none';
  const dealt = damageHero(amount, el, spec.kind || 'env', false, 0);
  shake(0.15);
  return dealt;
}

// -----------------------------------------------------------------------------
// Enemy statuses and auras
// -----------------------------------------------------------------------------
function applyStatusFrom(enemy, id, dur, power, heroId) {
  if (!enemy || !enemy.alive || enemy.removed) return false;
  let def = STATUSES[id];
  if (!def || def.hero || !(dur > 0)) return false;
  if (enemy.boss && def.bossImmune) {
    const as = def.bossAs;
    if (!as) return false;
    id = as.id; power = as.power; dur *= as.durMul || 1; def = STATUSES[id];
    if (!def) return false;
  }
  const x = ex(enemy);
  if (id === 'frozen' && x.frozenLock > 0) return false;           // cannot be re-frozen straight away
  if (id === 'stagger') {
    if (enemy.elite && !enemy.boss) {                              // elites only stagger through poise
      if (enemy.maxPoise > 0) {
        enemy.poise -= 45 * dur; x.poiseT = POISE_REGEN_DELAY;
        if (enemy.poise <= 0) { enemy.poise = enemy.maxPoise; enemy.staggerT = Math.max(enemy.staggerT || 0, 1.2); }
      }
      return false;
    }
    enemy.staggerT = Math.max(enemy.staggerT || 0, dur);
  }
  const all = enemy.statuses || (enemy.statuses = {});
  const cur = all[id];
  const pw = power || 0;
  if (enemy._net) coop.status(enemy, id, dur, pw);
  if (cur) { if (cur.t < dur) cur.t = dur; if (pw > cur.power) cur.power = pw; cur.far = false; }
  else all[id] = { t: dur, power: pw };
  if (id === 'burn') x.burnHero = heroId || activeHeroId();
  if (id === 'frozen' || id === 'rooted') { enemy.knockX = 0; enemy.knockZ = 0; }
  const ev = _statusEv;
  ev.target = 'enemy'; ev.enemy = enemy; ev.id = id; ev.dur = dur;
  emit('status:applied', ev);
  return true;
}

/** Apply a STATUSES entry to an enemy (boss conversion, Frozen re-apply lock). Burn power = HP per second. */
export function applyStatus(enemy, id, dur, power) {
  return applyStatusFrom(enemy, id, dur, power, activeHeroId());
}

function setAura(enemy, element) {
  const a = enemy.aura || (enemy.aura = { element: null, t: 0 });
  const fresh = a.element !== element;
  a.element = element; a.t = C.AURA_DUR;
  if (fresh) { _auraEv.enemy = enemy; _auraEv.element = element; emit('aura:applied', _auraEv); }
}

/**
 * Element lands on the enemy's aura. Returns the REACTIONS entry it triggers (aura consumed) or null
 * (aura set / refreshed / overwritten while the per-enemy reaction cooldown runs).
 */
function touchAura(enemy, element) {
  const a = enemy.aura || (enemy.aura = { element: null, t: 0 });
  if (!a.element || a.t <= 0) { a.element = null; setAura(enemy, element); return null; }
  if (a.element === element) { a.t = C.AURA_DUR; return null; }
  const rx = reactionFor(a.element, element);
  if (!rx || enemy.reactT > 0) { setAura(enemy, element); return null; }
  _rxPrev = a.element;
  a.element = null; a.t = 0;
  enemy.reactT = C.REACTION_ICD;
  ex(enemy).innateT = INNATE_DELAY;
  return rx;
}
let _rxPrev = null;   // aura element consumed by the last touchAura() that returned a reaction

/**
 * No hero wields Tide or Lumen: foes made of them carry the element themselves, so any hero can react with it.
 * It wells up again INNATE_DELAY after a reaction, meeting whatever aura the party has put there by then.
 */
function tickInnate(e, x, dt) {
  const el = e.def && e.def.element;
  if (el !== 'tide' && el !== 'lumen') return;
  if (x.innateT > 0) { x.innateT -= dt; return; }
  if (!e.aggro || !targetable(e) || (e.shield && e.shield.hp > 0)) return;
  const a = e.aura;
  if (a && a.element === el) { a.t = C.AURA_DUR; return; }
  applyAura(e, el);
}

/** Element contact without damage (rain, puddles). May trigger a reaction. Returns the reaction or null. */
export function applyAura(enemy, element) {
  if (!enemy || !enemy.alive || enemy.removed || enemy.invuln || !ELEMENTS[element]) return null;
  if (enemy.shield && enemy.shield.hp > 0) return null;
  if (enemy._net && !enemy._net.mine) { if (!(enemy.aura && enemy.aura.element)) setAura(enemy, element); return null; }   // co-op: one client only sets these off
  const rx = touchAura(enemy, element);
  if (rx) {
    const heroId = activeHeroId();
    runReaction(rx, enemy, heroId, heroStats(heroId).level, _rxPrev, element);
  }
  return rx;
}

// -----------------------------------------------------------------------------
// Damage dealt to enemies
// -----------------------------------------------------------------------------
/** damageEnemy on every targetable enemy touching the circle. Returns how many were hit; `first` gets the first one. */
let _aoeFirst = null;
function aoeDamage(x, y, z, radius, spec, skip) {
  if (G.sys.townlife) G.sys.townlife.area(x, y, z, radius, spec);                                      // villagers (src/townlife)
  if (spec === _fxSpec && G.sys.duel) G.sys.duel.area(x, y, z, radius, spec.heroId, spec.kind);      // friendly fire
  const list = enemiesInCircle(x, z, radius, borrowList(), y, radius + 4);
  let n = 0;
  _aoeFirst = null;
  let first = null;
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (e === skip || !e.alive || e.removed) continue;
    damageEnemy(e, spec);
    if (!first) first = e;
    n++;
  }
  returnList();
  _aoeFirst = first;
  return n;
}

/** seed: from the server in a shared world, so it decides; drawn here when alone (loot/table.js). */
function rollDrops(enemy, def, es, seed) {
  const items = roll(def.drops || [], seed || anySeed());
  const glint = es.glintMax > 0 ? rand.int(es.glintMin, es.glintMax) : 0;
  const starseeds = def.starseeds || 0;
  if (!items.length && !glint && !starseeds) return;
  const gy = Math.max(heightAt(enemy.x, enemy.z), 0);
  emit('drop:spawn', { x: enemy.x, y: gy, z: enemy.z, glint, starseeds, items });   // fresh payload: quests keeps it
}

function onEnemyKilled(enemy, def, heroId, seed, finalBlow = true) {
  const p = G.player;
  if (p.targetId === enemy.id) p.targetId = 0;
  if (enemy._made) { emit('creature:down', { enemy, n: enemy._made }); return; }      // the player's own creatures: no experience, items, energy, statistics or quest progress
  enemy.taunt = null;
  if (enemy.aura) { enemy.aura.element = null; enemy.aura.t = 0; }
  const summon = enemy.group === 'summon';
  const es = enemyStats(def, enemy.level || 1, _es);
  // XP: full to the hero on the field, a share to the rest of the party
  const xp = es.xp * (summon ? SUMMON_XP : 1);
  if (xp > 0) {
    const active = activeHeroId(), m = G.party.members;
    for (let i = 0; i < m.length; i++) grantXp(m[i], m[i] === active ? xp : xp * LEVELS.offFieldXp);
  }
  gainEnergy(C.ENERGY_KILL);
  if (!summon || enemy._practice) rollDrops(enemy, def, es, seed);      // one called to try things leaves its materials too
  G.stats.kills++;
  passiveTrigger(heroId, 'onKill');
  if (enemy.boss) { hitstop(0.3); shake(0.6, 0.6); emit('screen:flash', { color: '#ffffff', alpha: 0.55, dur: 0.6 }); }
  emit('enemy:killed', { enemy, finalBlow, defId: enemy.defId, tag: enemy.tag !== undefined ? enemy.tag : def.tag, x: enemy.x, y: enemy.y, z: enemy.z,
    level: enemy.level, elite: !!enemy.elite, boss: !!enemy.boss, campId: enemy.campId || null, heroId });
}

/**
 * Hero damage against one enemy: crit, DEF, resist, shield, aura + reaction, poise, knockback, kill rewards.
 * spec { heroId, mult | amount, element, kind, poise, heavy, noAura?, x?, y?, z? } (x,y,z = where the hit landed).
 * Returns a SHARED { dealt, killed, crit, reaction }.
 */
export function damageEnemy(enemy, spec) {
  const res = _res;
  res.dealt = 0; res.killed = false; res.crit = false; res.reaction = null;
  if (!enemy || !enemy.alive || enemy.removed || !spec || (enemy._made && !enemy._manner)) return res;
  // read the whole spec first: nested hits (reactions, shatter) reuse scratch specs
  const heroId = validHero(spec.heroId);
  const kind = spec.kind || 'normal';
  const element = spec.element && ELEMENTS[spec.element] ? spec.element : 'none';
  const heavy = !!spec.heavy, noAura = !!spec.noAura, poiseDmg = spec.poise || 0;
  const amountIn = spec.amount, mult = spec.mult || 0;
  const ox = spec.ox, oz = spec.oz;
  const hx = spec.x !== undefined ? spec.x : enemy.x;
  const hy = spec.y !== undefined ? spec.y : enemy.y + (enemy.height || 1) * 0.6;
  const hz = spec.z !== undefined ? spec.z : enemy.z;
  const hrec = heroRec(heroId);
  if (!hrec) return res;

  if (enemy.invuln) {               // boss intro / phase roar
    emitHit('enemy', enemy, heroId, hx, hy, hz, 0, false, element, kind, heavy, false, false, true);
    return res;
  }

  if (enemy.acceptsHit && !enemy.acceptsHit(weaponTypeOf(heroId),kind,element)) return res;
  const def = enemy.def || enemyDef(enemy.defId) || EMPTY_DEF;
  const st = heroStats(heroId);
  const level = st.level;
  const reactive = kind === 'reaction' || kind === 'dot';       // never crit, never touch auras
  const raw = amountIn !== undefined && amountIn !== null ? amountIn
    : st.atk * mult * (kind === 'skill' ? skillScale(hrec.skillLv || 1) : kind === 'ult' ? skillScale(hrec.ultLv || 1) : 1);
  const bonus = element === 'none' ? st.physBonus : (st.elem[element] || 0);
  const crit = !reactive && rand() < st.crit;
  const statuses = enemy.statuses || (enemy.statuses = {});
  const defDown = statuses.defDown ? clamp(statuses.defDown.power, 0, 0.9) : 0;
  const resist = def.resist && def.resist[element] !== undefined ? def.resist[element] : 0;
  let dmg = raw * (1 + bonus) * (crit ? 1 + st.critDmg : 1)
    * defFactor((enemy.defense || 0) * (1 - defDown), level) * (1 - resist) * rand.range(0.95, 1.05) * (def.weak && !reactive ? weakPoint(enemy) : 1);
  const x = ex(enemy);

  // ---- elemental shield: soaks everything, breaks fast to what it is weak to
  const shield = enemy.shield;
  if (shield && shield.hp > 0) {
    const sd = Math.max(1, Math.round(dmg * shieldMult(element, shield.element)));
    shield.hp -= sd;
    enemy.hitFlash = 1;
    const broke = shield.hp <= 0;
    if (broke) {
      shield.hp = 0;
      enemy.staggerT = Math.max(enemy.staggerT || 0, 3);
      if (enemy.aura) { enemy.aura.element = null; enemy.aura.t = 0; }
    }
    if (enemy._net) coop.report(enemy, kind, heroId, element, sd, crit, heavy, true, poiseDmg, null);
    markHeroHit(kind);
    emitHit('enemy', enemy, heroId, hx, hy, hz, sd, crit, element, kind, heavy, true, false, false);
    if (broke) {
      emit('shield:break', { enemy, element: shield.element, x: enemy.x, y: enemy.y + (enemy.height || 1) * 0.5, z: enemy.z });
      hitstop(HITSTOP_BREAK); shake(0.3);
    } else if (heavy) { hitstop(HITSTOP_HEAVY); shake(0.25); }
    if (kind === 'skill' && _skillEnergy[heroId]) { _skillEnergy[heroId] = false; gainEnergy(HEROES[heroId].skill.energy); }
    res.dealt = sd; res.crit = crit;
    return res;
  }

  // ---- aura / reaction
  let rx = null, prevEl = null;
  if (element !== 'none' && !noAura && !reactive) {
    rx = touchAura(enemy, element);
    if (rx) { prevEl = _rxPrev; dmg *= rx.mult || 1; }
  }

  // ---- HP, shatter, poise, knockback
  dmg = Math.max(1, Math.round(dmg));
  let shatter = false;
  if (heavy && statuses.frozen) {
    delete statuses.frozen;
    x.frozenLock = STATUSES.frozen.reapplyLock || 0;
    shatter = true;
  }
  enemy.hp -= dmg;
  enemy.hitFlash = 1;
  const big = !!(enemy.elite || enemy.boss);
  if (poiseDmg > 0) {
    if (enemy.maxPoise > 0) {
      enemy.poise -= poiseDmg; x.poiseT = POISE_REGEN_DELAY;
      if (enemy.poise <= 0) { enemy.poise = enemy.maxPoise; enemy.staggerT = Math.max(enemy.staggerT || 0, big ? 1.2 : 0.6); }
    } else if (!big && heavy) enemy.staggerT = Math.max(enemy.staggerT || 0, 0.4);
  }
  // the push (src/worlds/dwamptopia/battles/push/): in a shared world the room decides it and sends it back with the hit (net/mobs.js)
  const fromX = ox !== undefined ? ox : G.player.pos.x, fromZ = oz !== undefined ? oz : G.player.pos.z;
  let pushed = null;
  if (enemy._net) { enemy._net.fromX = fromX; enemy._net.fromZ = fromZ; } else if (enemy.hp > 0) pushed = push.onBlow(enemy, kind, heavy, poiseDmg, fromX, fromZ);
  if (enemy._net) {                 // co-op: the room keeps the real HP and says when it is over
    coop.report(enemy, kind, heroId, element, dmg, crit, heavy, false, poiseDmg, rx);
    if (enemy.hp < 1) enemy.hp = 1;
  }
  const killed = enemy.hp <= 0;
  if (killed) { enemy.hp = 0; enemy.alive = false; }

  // ---- report + feel
  markHeroHit(kind);
  emitHit('enemy', enemy, heroId, hx, hy, hz, dmg, crit, element, kind, heavy, false, killed, false);
  if (heavy) { hitstop(pushed && pushed.up > 0 ? HITSTOP_THROW : HITSTOP_HEAVY); shake(0.25); } else if (crit) shake(0.08);
  if (killed && kind !== 'dot') hitstop(HITSTOP_KILL);
  if (kind === 'skill' && _skillEnergy[heroId]) { _skillEnergy[heroId] = false; gainEnergy(HEROES[heroId].skill.energy); }

  // ---- consequences (these may hit other enemies and reuse _res: locals carry our own result)
  if (rx) runReaction(rx, enemy, heroId, level, prevEl, element);
  if (shatter) {
    fxSpawn('elemBurst', { x: enemy.x, y: enemy.y + (enemy.height || 1) * 0.5, z: enemy.z, radius: 2.2, element: 'rime' });
    if (enemy.alive) {
      const s = _shatterSpec;
      s.heroId = heroId; s.mult = 0; s.amount = (STATUSES.frozen.shatterScale || 2) * reactionBase(level); s.element = 'rime';
      s.kind = 'reaction'; s.poise = 20; s.heavy = false; s.noAura = true; s.ox = ox; s.oz = oz;
      damageEnemy(enemy, s);
    }
  }
  if (killed) onEnemyKilled(enemy, def, heroId);

  res.dealt = dmg; res.killed = !enemy.alive; res.crit = crit; res.reaction = rx;
  return res;
}

// -----------------------------------------------------------------------------
// Reactions (generic over the REACTIONS data fields)
// -----------------------------------------------------------------------------
function rxSpec(heroId, amount, element, poise, ox, oz) {
  const s = _rxSpec;
  s.heroId = heroId; s.mult = 0; s.amount = amount; s.element = element; s.kind = 'reaction'; s.poise = poise; s.heavy = false;
  s.noAura = true; s.x = undefined; s.y = undefined; s.z = undefined; s.ox = ox; s.oz = oz;
  return s;
}

function runReaction(rx, enemy, heroId, level, a, b) {
  const x = enemy.x, gy = enemy.y, y = enemy.y + (enemy.height || 1) * 0.5, z = enemy.z;
  const base = reactionBase(level);
  if (!enemy._made) G.stats.reactions++;
  const ev = _rxEv;
  ev.id = rx.id; ev.name = rx.name; ev.color = rx.color; ev.x = x; ev.y = y; ev.z = z; ev.enemy = enemy; ev.a = a; ev.b = b; ev.heroId = heroId;
  emit('reaction', ev);
  shake(0.12);

  // burst: AoE around the target (the target included while it lives)
  const burst = rx.burst;
  if (burst) aoeDamage(x, gy, z, burst.radius, rxSpec(heroId, base * burst.scale, burst.element, 14, x, z));

  // statuses on the target and, with spread, on its neighbours
  const sts = rx.statuses;
  if (sts && sts.length) {
    if (rx.spread > 0) {
      const list = enemiesInCircle(x, z, rx.spread, borrowList(), gy, rx.spread + 4);
      for (let i = 0; i < list.length; i++) {
        for (let k = 0; k < sts.length; k++) applyStatusFrom(list[i], sts[k].id, sts[k].dur, sts[k].id === 'burn' ? sts[k].power * base : sts[k].power, heroId);
      }
      returnList();
    } else if (enemy.alive) {
      for (let k = 0; k < sts.length; k++) applyStatusFrom(enemy, sts[k].id, sts[k].dur, sts[k].id === 'burn' ? sts[k].power * base : sts[k].power, heroId);
    }
  }

  const sp = rx.special;
  if (sp) {
    switch (sp.kind) {
      case 'energy': {               // to the whole party, each hero's own energy rate
        const m = G.party.members;
        for (let i = 0; i < m.length; i++) { const h = heroRec(m[i]); if (h && h.hp > 0) addEnergyRaw(m[i], sp.amount * heroStats(m[i]).energyRate); }
        break;
      }
      case 'chain': {                // lightning hops enemy to enemy, never the same one twice
        const seen = borrowList();
        seen.push(enemy);
        let px = x, py = y, pz = z, amount = base * sp.scale;
        for (let j = 0; j < sp.jumps; j++) {
          let best = null, bd = sp.radius * sp.radius;
          const all = G.enemies;
          for (let i = 0; i < all.length; i++) {
            const e = all[i];
            if (!targetable(e) || e.invuln || seen.indexOf(e) >= 0) continue;
            const d = distSq2(px, pz, e.x, e.z);
            if (d < bd) { bd = d; best = e; }
          }
          if (!best) break;
          seen.push(best);
          const ty = best.y + (best.height || 1) * 0.5;
          fxSpawn('chain', { x: px, y: py, z: pz, tx: best.x, ty, tz: best.z, element: sp.element, dur: 0.22 });
          px = best.x; py = ty; pz = best.z;
          damageEnemy(best, rxSpec(heroId, amount, sp.element, 10, x, z));
          amount *= sp.falloff;
        }
        returnList();
        break;
      }
      case 'seekers': {              // homing bolts at whoever is near (the original target too)
        const near = enemiesInCircle(x, z, sp.radius, borrowList(), gy, sp.radius + 4);
        const turn = rand() * Math.PI * 2;
        for (let i = 0; i < sp.count; i++) {
          const ang = turn + (i / sp.count) * Math.PI * 2;
          const tgt = near.length ? near[i % near.length] : null;
          const hd = Math.cos(0.9), vd = Math.sin(0.9);
          spawnProjectile({ owner: 'hero', heroId, x, y: y + 0.4, z, dx: Math.sin(ang) * hd, dy: vd, dz: Math.cos(ang) * hd,
            speed: 13, radius: 0.4, life: 2.6, homing: 7, targetId: tgt ? tgt.id : 0, element: sp.element, visual: 'spore',
            amount: base * sp.scale, kind: 'reaction', poise: 8, noAura: true, grace: 0.25, arm: 0.3 });
        }
        returnList();
        break;
      }
      case 'crystal': {              // shield crystal waiting on the ground
        const c = _crystals.get();
        c.x = x; c.z = z; c.y = Math.max(heightAt(x, z), 0); c.life = sp.life; c.shieldFrac = sp.shieldFrac; c.dur = sp.dur;
        c.fx = fxSpawn('crystal', { x: c.x, y: c.y, z: c.z, dur: sp.life, element: 'lumen' });
        break;
      }
      case 'healZone': {             // mends the hero, nettles the foes
        const zn = _zones.get();
        zn.kind = 'reaction'; zn.heroId = heroId; zn.x = x; zn.z = z; zn.y = Math.max(heightAt(x, z), 0); zn.radius = sp.radius;
        zn.dur = sp.dur; zn.t = sp.dur; zn.tick = 1; zn.tickT = 1; zn.mult = 0; zn.amount = base * sp.dmgScale; zn.element = sp.element;
        zn.healFrac = sp.healFrac; zn.statuses = null; zn.delay = 0; zn.self = false; zn.rain = false; zn.live = false; zn.fx = 0; zn.fx2 = 0;
        zn.once.length = 0;
        break;
      }
      case 'healParty': heal('all', { frac: sp.frac, source: 'reaction' }); break;
      case 'veil': addBuff({ id: 'rx_' + rx.id, name: rx.name, stats: sp.stats, dur: sp.dur, icon: 'lumen' }); break;
      default: break;
    }
  }
  passiveTrigger(heroId, 'onReaction');
}

// -----------------------------------------------------------------------------
// Projectiles (pooled; fx.js draws them straight from G.projectiles)
// -----------------------------------------------------------------------------
function newProjectile() {
  return { id: 0, owner: 'hero', heroId: null, src: null, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, radius: 0.3, life: 1, age: 0,
    gravity: 0, homing: 0, targetId: 0, pierce: 0, aoe: 0, element: 'none', visual: 'arrow', kind: 'normal', alive: false,
    // private
    _mult: 0, _amount: undefined, _dmg: 1, _poise: 0, _heavy: false, _noAura: false, _lob: false, _atk: 0, _lvl: 1, _knock: 3,
    _share: 1, _landed: false, _grace: 0, _arm: 0, _hit: [] };
}

/**
 * Launch a projectile. spec per CONTRACT §10.4: owner 'hero' (mult x ATK, or private `amount`) or 'enemy' (dmg x the
 * source's ATK); direction dx,dy,dz (unit) or lob { tx, tz, flight }. Returns the pooled Projectile.
 */
export function spawnProjectile(spec) {
  const s = spec || EMPTY;
  const pr = _projFree.length ? _projFree.pop() : newProjectile();
  pr.id = _projId++; pr._parried = false;
  pr.owner = s.owner === 'enemy' ? 'enemy' : 'hero';
  pr.heroId = pr.owner === 'hero' ? validHero(s.heroId) : null;
  pr.src = s.src || null;
  pr.x = s.x || 0; pr.y = s.y || 0; pr.z = s.z || 0;
  pr.radius = s.radius > 0 ? s.radius : 0.3;
  pr.age = 0;
  pr.gravity = s.gravity || 0;
  pr.homing = s.homing || 0;
  pr.targetId = s.targetId || 0;
  pr.pierce = s.pierce || 0;
  pr.aoe = s.aoe || 0;
  pr.element = s.element && ELEMENTS[s.element] ? s.element : 'none';
  pr.visual = s.visual || (pr.owner === 'hero' ? 'arrow' : 'pebble');
  pr.kind = s.kind || (pr.owner === 'hero' ? 'normal' : 'enemy');
  pr.alive = true;
  pr._mult = s.mult || 0; pr._amount = s.amount; pr._dmg = s.dmg === undefined ? 1 : s.dmg;
  pr._poise = s.poise || 0; pr._heavy = !!s.heavy; pr._noAura = !!s.noAura;
  pr._atk = pr.src ? (pr.src.atk || 0) : (s.atk || 40);
  pr._lvl = pr.src ? (pr.src.level || 1) : (s.level || 1);
  pr._knock = s.knock === undefined ? 3 : s.knock;
  pr._share = s.share === undefined ? 1 : s.share;
  pr._blow = s.blow || null; pr._met = null;               // friendly fire: which move of mine this shot is
  pr._landed = false; pr._grace = s.grace || 0.08; pr._arm = s.arm || 0; pr._hit.length = 0;
  const lob = s.lob;
  if (lob && lob.flight > 0) {
    // ballistic arc that lands on (tx, tz) after `flight` seconds
    const g = pr.gravity > 0 ? pr.gravity : 18, f = lob.flight;
    const ty = Math.max(heightAt(lob.tx, lob.tz), 0);
    pr.gravity = g; pr._lob = true;
    pr.vx = (lob.tx - pr.x) / f; pr.vz = (lob.tz - pr.z) / f; pr.vy = (ty - pr.y + 0.5 * g * f * f) / f;
    pr.life = s.life > 0 ? s.life : f + 0.5;
  } else {
    pr._lob = false;
    const speed = s.speed > 0 ? s.speed : 20;
    let dx = s.dx || 0, dy = s.dy || 0, dz = s.dz || 0;
    const l = Math.hypot(dx, dy, dz);
    if (l > 0.0001) { dx /= l; dy /= l; dz /= l; } else { dx = 0; dy = 0; dz = 1; }
    pr.vx = dx * speed; pr.vy = dy * speed; pr.vz = dz * speed;
    pr.life = s.life > 0 ? s.life : 2;
  }
  G.projectiles.push(pr);
  _projEv.proj = pr; _projEv.x = pr.x; _projEv.y = pr.y; _projEv.z = pr.z;
  emit('proj:spawn', _projEv);
  return pr;
}

function killProjectile(pr) {
  if (!pr.alive) return;
  pr.alive = false;
  const list = G.projectiles, i = list.indexOf(pr);
  if (i >= 0) { const last = list.pop(); if (last !== pr) list[i] = last; }
  pr.src = null;
  _projFree.push(pr);
}

/** Remove every projectile (or only the enemies' ones). */
function clearProjectiles(enemyOnly) {
  const list = G.projectiles;
  for (let i = list.length - 1; i >= 0; i--) {
    const pr = list[i];
    if (pr && pr.alive && (!enemyOnly || pr.owner === 'enemy')) killProjectile(pr);
  }
}

function projImpactEvent(pr) {
  _projEv.proj = pr; _projEv.x = pr.x; _projEv.y = pr.y; _projEv.z = pr.z;
  emit('proj:hit', _projEv);
}

function heroProjSpec(pr, direct) {
  const s = _projSpec;
  s.heroId = pr.heroId; s.mult = pr._mult; s.amount = pr._amount; s.element = pr.element; s.kind = pr.kind; s.poise = pr._poise;
  s.heavy = pr._heavy; s.noAura = pr._noAura;
  if (direct) { s.x = pr.x; s.y = pr.y; s.z = pr.z; s.ox = undefined; s.oz = undefined; }
  else { s.x = undefined; s.y = undefined; s.z = undefined; s.ox = pr.x; s.oz = pr.z; }
  return s;
}

/** Splash of a hero projectile at its current position. */
function heroProjSplash(pr) {
  if (pr._blow && G.sys.duel) G.sys.duel.burst(pr.x, pr.y, pr.z, pr.aoe, pr._blow);      // friendly fire
  const n = aoeDamage(pr.x, pr.y - 1, pr.z, pr.aoe, heroProjSpec(pr, false));
  fxSpawn('elemBurst', { x: pr.x, y: pr.y, z: pr.z, radius: pr.aoe, element: pr.element });
  if (n > 0 && !pr._landed) { pr._landed = true; onHeroHitLanded(pr.heroId, pr.kind, _aoeFirst, pr._share); }
}

/** Enemy projectile reaches the hero (direct) or bursts on the ground (splash radius). True if it connected. */
// Turn the existing shot around. It stays in the pool until its next impact.
function turnShot(pr, heroId) {
  const e = pr.src;
  const aim = e && e.alive && Number.isFinite(e.x);
  const dx = aim ? e.x - pr.x : -pr.vx, dz = aim ? e.z - pr.z : -pr.vz;
  const dy = aim ? e.y + (e.height || 1.6) * 0.55 - pr.y : -pr.vy;
  const speed = Math.max(24, Math.hypot(pr.vx,pr.vy,pr.vz));
  const scale = speed / (Math.hypot(dx,dy,dz) || 1);
  pr.vx = dx * scale; pr.vy = dy * scale; pr.vz = dz * scale;
  pr.owner = 'hero'; pr.heroId = heroId; pr.kind = 'normal'; pr.src = null; pr._parried = true;
  pr._amount = Math.max(1, pr._atk * pr._dmg); pr._poise = 18;
  pr._lob = false; pr._arm = pr.age = pr.gravity = pr.homing = pr.targetId = 0;
  pr._hit.length = 0; pr._blow = null; pr.life = 3;
  projImpactEvent(pr);
}
function enemyProjStrike(pr, radius) {
  const p = G.player, pos = p.pos, heroId = activeHeroId(), h = heroRec(heroId);
  if (!h || h.hp <= 0 || G.mode !== 'play') return false;
  if (radius > 0) {
    const r = radius + C.HERO_RADIUS;
    G.sys.wildlife?.pets.enemyHit(a => distSq2(pr.x,pr.z,a.x,a.z) <= r*r && Math.abs(a.y+.6-pr.y)<radius+1.4);
    if (distSq2(pr.x, pr.z, pos.x, pos.z) > r * r || Math.abs(pos.y + 0.8 - pr.y) > radius + 1.6) return false;
  }
  if (G.sys.defence && G.sys.defence.defend(pr.src, radius > 0 ? 'lob' : 'shoot', null, pr)) {
    if (pr._parried && !radius) turnShot(pr, heroId);
    else killProjectile(pr);
    return false;
  }
  if (p.iframeT > 0) { emitDodged(); return false; }
  const src = pr.src;
  const down = src && src.alive && src.statuses && src.statuses.atkDown ? src.statuses.atkDown.power : 0;
  const dmg = pr._atk * pr._dmg * (1 - down) * defFactor(heroStats(heroId).def, pr._lvl) * rand.range(0.95, 1.05);
  let dx = pr.vx, dz = pr.vz;
  if (radius > 0) { dx = pos.x - pr.x; dz = pos.z - pr.z; }
  strikeHero(G.sys.defence?.exposed?.() ? dmg * 1.5 : dmg, pr.element, pr._heavy, pr._knock, dx, dz);
  return true;
}

function tickProjectiles(dt) {
  const list = G.projectiles;
  const world = G.sys.world;
  const canResolve = !!(world && typeof world.resolveCircle === 'function');
  const pos = G.player.pos;
  for (let i = list.length - 1; i >= 0; i--) {
    const pr = list[i];
    if (!pr) continue;               // the list shrank under us (a listener cleared the projectiles)
    if (!pr.alive) { const last = list.pop(); if (last !== pr && i < list.length) list[i] = last; continue; }
    if (pr.owner === 'enemy' && G.time.frozenUntil > G.time.now) continue;
    pr.age += dt;
    if (pr.age >= pr.life) { killProjectile(pr); continue; }

    // ---- steering
    if (pr.homing > 0 && !pr._lob) {
      let tx = 0, ty = 0, tz = 0, has = false;
      if (pr.owner === 'enemy') { const q = pr.src && pr.src._net && pr.src._net.aim || pos; tx = q.x; ty = q.y + 1.0; tz = q.z; has = true; }
      else {
        let t = enemyById(pr.targetId);
        if (!targetable(t)) {         // lost its mark: take the nearest foe still around
          t = null;
          let bd = 14 * 14;
          const all = G.enemies;
          for (let k = 0; k < all.length; k++) {
            const e = all[k];
            if (!targetable(e) || pr._hit.indexOf(e.id) >= 0) continue;
            const d = distSq2(pr.x, pr.z, e.x, e.z);
            if (d < bd) { bd = d; t = e; }
          }
          pr.targetId = t ? t.id : 0;
        }
        if (t) { tx = t.x; ty = t.y + (t.height || 1) * 0.5; tz = t.z; has = true; }
      }
      if (has) {
        const speed = Math.hypot(pr.vx, pr.vy, pr.vz) || 1;
        let wx = tx - pr.x, wy = ty - pr.y, wz = tz - pr.z;
        const wl = Math.hypot(wx, wy, wz);
        if (wl > 0.001) {
          wx /= wl; wy /= wl; wz /= wl;
          const cx = pr.vx / speed, cy = pr.vy / speed, cz = pr.vz / speed;
          const ang = Math.acos(clamp(cx * wx + cy * wy + cz * wz, -1, 1));
          const k = ang > 0.0001 ? Math.min(1, (pr.homing * dt) / ang) : 1;
          let nx = cx + (wx - cx) * k, ny = cy + (wy - cy) * k, nz = cz + (wz - cz) * k;
          const nl = Math.hypot(nx, ny, nz) || 1;
          nx /= nl; ny /= nl; nz /= nl;
          pr.vx = nx * speed; pr.vy = ny * speed; pr.vz = nz * speed;
        }
      }
    }
    if (pr.gravity) pr.vy -= pr.gravity * dt;

    // ---- move (keep the previous point: fast shots are tested as a segment)
    const x0 = pr.x, y0 = pr.y, z0 = pr.z;
    pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.z += pr.vz * dt;
    const sx = pr.x - x0, sy = pr.y - y0, sz = pr.z - z0;
    const seg2 = sx * sx + sz * sz;

    if (pr.owner === 'hero') {
      // ---- enemies: earliest contact along the segment
      let best = null, bt = 2;
      const all = G.enemies;
      const armed = pr.age >= pr._arm;   // seekers fly clear of the foe they burst from before they can hit
      for (let k = 0; armed && k < all.length; k++) {
        const e = all[k];
        if (!targetable(e) || pr._hit.indexOf(e.id) >= 0) continue;
        const t = seg2 > 0 ? clamp(((e.x - x0) * sx + (e.z - z0) * sz) / seg2, 0, 1) : 1;
        const cx = x0 + sx * t, cz = z0 + sz * t, cy = y0 + sy * t;
        const rr = pr.radius + (e.radius || 0.5);
        if (distSq2(cx, cz, e.x, e.z) > rr * rr) continue;
        if (cy < e.y - pr.radius - 0.4 || cy > e.y + (e.height || 1) + pr.radius + 0.4) continue;
        if (t < bt) { bt = t; best = e; }
      }
      // ---- other players, when both have friendly fire on (src/duel)
      let met = pr._blow && G.sys.duel ? G.sys.duel.shot(pr, x0, y0, z0, sx, sy, sz, bt) : -1;
      if (met < 0 && G.sys.townlife) met = G.sys.townlife.shot(pr, x0, y0, z0, sx, sy, sz, bt);       // villagers (src/townlife)
      if (met >= 0) {                                      // friendly fire: the shot ends on them
        pr.x = x0 + sx * met; pr.y = y0 + sy * met; pr.z = z0 + sz * met;
        projImpactEvent(pr);
        if (pr.aoe > 0) heroProjSplash(pr);
        killProjectile(pr);
        continue;
      }
      // ---- strike targets (shrine pillars, totems)
      let strike = null;
      const sts = G.strikeTargets;
      if (sts && sts.length) {
        for (let k = 0; k < sts.length; k++) {
          const s = sts[k];
          if (!s) continue;
          const t = seg2 > 0 ? clamp(((s.x - x0) * sx + (s.z - z0) * sz) / seg2, 0, 1) : 1;
          const cx = x0 + sx * t, cz = z0 + sz * t, cy = y0 + sy * t;
          const rr = pr.radius + (s.r || 0.5);
          if (distSq2(cx, cz, s.x, s.z) > rr * rr || Math.abs(cy - (s.y !== undefined ? s.y : cy)) > rr + 1.2) continue;
          if (t < bt) { bt = t; best = null; strike = s; }
        }
      }
      // A ranged attack can intercept a missile before striking a body.
      let intercepted = null;
      if (!pr._parried) for (const shot of list) {
        if (!shot.alive || shot.owner !== 'enemy') continue;
        const len = seg2 + sy * sy;
        const t = len ? clamp(((shot.x-x0)*sx + (shot.y-y0)*sy + (shot.z-z0)*sz)/len,0,1) : 0;
        if (t >= bt) continue;
        const r = pr.radius + shot.radius + 0.1;
        if (distSq2(shot.x,shot.z,x0+sx*t,z0+sz*t) + (shot.y-y0-sy*t)**2 > r*r) continue;
        intercepted = shot; bt = t;
      }
      if (intercepted) {
        turnShot(intercepted, pr.heroId);
        killProjectile(pr);
        continue;
      }
      if (strike) {
        pr.x = x0 + sx * bt; pr.y = y0 + sy * bt; pr.z = z0 + sz * bt;
        projImpactEvent(pr);
        if (pr.aoe > 0) heroProjSplash(pr);
        callStrike(strike, pr.element, pr.heroId, pr.kind);
        killProjectile(pr);
        continue;
      }
      if (best) {
        pr.x = x0 + sx * bt; pr.y = y0 + sy * bt; pr.z = z0 + sz * bt;
        projImpactEvent(pr);
        if (pr.aoe > 0) { heroProjSplash(pr); killProjectile(pr); continue; }
        const r = damageEnemy(best, heroProjSpec(pr, true));
        if (!pr._landed && r.dealt > 0) { pr._landed = true; onHeroHitLanded(pr.heroId, pr.kind, best, pr._share); }
        if (!pr.alive) continue;      // a listener cleared the projectiles
        if (pr.pierce > 0) {
          pr.pierce--; pr._hit.push(best.id);
          pr.x = x0 + sx; pr.y = y0 + sy; pr.z = z0 + sz;   // carry on through
        } else { killProjectile(pr); continue; }
      }
    } else if (!pr._lob) {
      if (G.sys.wildlife?.pets.enemyHit(a => {
        const u = seg2 ? clamp(((a.x-x0)*sx + (a.z-z0)*sz)/seg2,0,1) : 1;
        const y = y0+sy*u;
        return y>=a.y-pr.radius && y<=a.y+1.2+pr.radius && distSq2(x0+sx*u,z0+sz*u,a.x,a.z)<=(pr.radius+.4)**2;
      },true)) { projImpactEvent(pr); killProjectile(pr); continue; }
      // ---- enemy shot against the hero's body (capsule: feet .. head)
      const t = seg2 > 0 ? clamp(((pos.x - x0) * sx + (pos.z - z0) * sz) / seg2, 0, 1) : 1;
      const cx = x0 + sx * t, cz = z0 + sz * t, cy = y0 + sy * t;
      const rr = pr.radius + C.HERO_RADIUS;
      if (distSq2(cx, cz, pos.x, pos.z) <= rr * rr && cy >= pos.y - pr.radius - 0.2 && cy <= pos.y + C.HERO_HEIGHT + pr.radius) {
        if (pr._hit.indexOf(-1) < 0) {
          const hx = pr.x, hy = pr.y, hz = pr.z;
          pr.x = cx; pr.y = cy; pr.z = cz;
          if (enemyProjStrike(pr, 0)) {
            projImpactEvent(pr);
            if (pr.alive) killProjectile(pr);
            continue;
          }
          if (pr.owner === 'hero') continue;
          // dodged: it flies on and cannot hit again
          pr._hit.push(-1);
          if (!pr.alive) continue;
          pr.x = hx; pr.y = hy; pr.z = hz;
        }
      }
    }

    // ---- ground / water
    const ground = Math.max(heightAt(pr.x, pr.z), -0.3);
    if (pr.y < ground) {
      pr.y = ground;
      projImpactEvent(pr);
      if (pr.owner === 'hero') { if (pr.aoe > 0) heroProjSplash(pr); }
      else {
        const r = pr.aoe > 0 ? pr.aoe : (pr._lob ? 1.5 : 0);   // a lobbed shot always bursts where it lands
        if (r > 0) { fxSpawn('elemBurst', { x: pr.x, y: pr.y + 0.3, z: pr.z, radius: r, element: pr.element }); enemyProjStrike(pr, r); }
      }
      if (pr.alive) killProjectile(pr);
      continue;
    }
    // ---- trees, rocks, pillars (lobbed shots arc over them)
    if (canResolve && !pr._lob && pr.age > pr._grace && pr.y < ground + 5) {
      let blocked = false;
      try { _rc.hit = false; world.resolveCircle(pr.x, pr.z, Math.max(0.15, pr.radius * 0.5), _rc); blocked = !!_rc.hit; } catch (err) { blocked = false; }
      if (blocked) {
        projImpactEvent(pr);
        if (pr.aoe > 0 && pr.owner === 'hero') heroProjSplash(pr);
        if (pr.alive) killProjectile(pr);
      }
    }
  }
}

// -----------------------------------------------------------------------------
// Targeting
// -----------------------------------------------------------------------------
/**
 * Best enemy to attack within maxRange: the locked target if there is one, else the nearest foe weighted by its
 * angle to the stick (or camera) direction. Also writes G.player.targetId. Null when nothing qualifies, or when
 * auto-target is off and no lock is held.
 */
export function pickTarget(maxRange) {
  const p = G.player, pos = p.pos;
  const range = maxRange > 0 ? maxRange : (isRanged(p.heroId) ? RANGED_TARGET_RANGE : MELEE_TARGET_RANGE);
  if (p.lockOn && p.targetId) {
    const e = enemyById(p.targetId);
    if (targetable(e) && distSq2(pos.x, pos.z, e.x, e.z) < LOCK_RANGE * LOCK_RANGE) return e;
  }
  if (!G.settings.autoTarget && !p.lockOn) { p.targetId = 0; return null; }
  const sy = stickYaw();
  const pref = sy !== null ? sy : G.cam.yaw;
  const angleW = range * 0.3;        // metres of penalty per radian off the preferred direction
  let best = null, bestScore = Infinity;
  const list = G.enemies;
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (!targetable(e)) continue;
    const d2 = distSq2(pos.x, pos.z, e.x, e.z), rr = range + (e.radius || 0.5);
    if (d2 > rr * rr || Math.abs(e.y - pos.y) > 25) continue;
    const d = Math.sqrt(d2);
    let score = d + Math.abs(angleDelta(pref, yawTo(pos.x, pos.z, e.x, e.z))) * angleW;
    if (!e.aggro) score += 4;
    if (e.id === p.targetId) score -= 1.5;   // a little stickiness
    if (score < bestScore) { bestScore = score; best = e; }
  }
  if (best && !best.aggro && G.sys.townlife && G.sys.townlife.ahead(pref)) best = null;                // a villager right in front: a calm animal does not steal the swing
  p.targetId = best ? best.id : 0;
  return best;
}

/** Nearest strike target (shrine pillar, totem) worth facing: within `range` and inside `cone` of `yaw`. */
function pickStrikeTarget(range, yaw, cone) {
  const sts = G.strikeTargets;
  if (!sts || !sts.length) return null;
  const pos = G.player.pos;
  let best = null, bd = range * range;
  for (let i = 0; i < sts.length; i++) {
    const s = sts[i];
    if (!s) continue;
    const d = distSq2(pos.x, pos.z, s.x, s.z);
    if (d >= bd) continue;
    if (cone < Math.PI && d > 4 && Math.abs(angleDelta(yaw, yawTo(pos.x, pos.z, s.x, s.z))) > cone) continue;
    bd = d; best = s;
  }
  return best;
}

function callStrike(t, element, heroId, kind) {
  if (!t || typeof t.onStrike !== 'function') return;
  try { t.onStrike({ element, heroId, kind }); } catch (err) { console.error('[combat] strike target failed', err); }
}

/** Lasting effects (decoy, fields, moons) light the shrine totems that ask for their element, and only those. */
function strikeTotems(x, z, radius, element, heroId, kind) {
  const sts = G.strikeTargets;
  if (!sts || !sts.length || element === 'none') return;
  for (let i = sts.length - 1; i >= 0; i--) {
    const t = sts[i];                                  // solving the shrine empties the list while we walk it
    if (!t || t.element !== element) continue;
    const r = radius + (t.r || 0.5);
    if (distSq2(x, z, t.x, t.z) <= r * r) callStrike(t, element, heroId, kind);
  }
}

// -----------------------------------------------------------------------------
// Hero actions
// -----------------------------------------------------------------------------
function deny(kind, reason) {
  _deniedEv.kind = kind; _deniedEv.reason = reason;
  emit('action:denied', _deniedEv);
  return null;
}

/** Element a hero's physical hit carries right now (Kindle Rush style infusion). */
function formElement(element) {
  return element && element !== 'none' ? (!G.sys.real ? G.sys.shapes?.affinity(G.world.shape?.s)?.id : null) ?? element : element;
}
function infusedElement(heroId, kind, element) {
  element = formElement(element);
  if (kind !== 'normal' && kind !== 'charged' && kind !== 'plunge') return element;
  const inf = G.partyFx.infuse[heroId];
  if (inf?.weapon) return inf.t>0 && heroRec(heroId).weapon===inf.weapon ? inf.element : element;
  return element==='none' && inf && inf.t > 0 ? inf.element : element;
}

/** Unit aim vector from the hero's chest: at the target, a strike target, or along `yaw` following the slope. */
function computeAim(yaw, tgt, strike) {
  const pos = G.player.pos, a = _aim;
  const ox = pos.x, oy = pos.y + CHEST, oz = pos.z;
  let dx, dy, dz;
  if (tgt) { dx = tgt.x - ox; dy = tgt.y + (tgt.height || 1) * 0.55 - oy; dz = tgt.z - oz; }
  else if (strike) { dx = strike.x - ox; dy = (strike.y !== undefined ? strike.y : oy) - oy; dz = strike.z - oz; }
  else {
    const s = Math.sin(yaw), c = Math.cos(yaw);
    // no target: shoot parallel to the ground ahead so arrows neither bury themselves uphill nor sail off downhill
    const rise = (Math.max(heightAt(ox + s * 10, oz + c * 10), 0) - Math.max(heightAt(ox, oz), 0)) / 10;
    dx = s; dz = c; dy = clamp(rise, -0.7, 0.9);
  }
  const l = Math.hypot(dx, dy, dz);
  if (l > 0.0001) { a.x = dx / l; a.y = dy / l; a.z = dz / l; } else { a.x = Math.sin(yaw); a.y = 0; a.z = Math.cos(yaw); }
  const p = G.player;
  p.aimX = a.x; p.aimY = a.y; p.aimZ = a.z;
  return a;
}

function inShape(sh, ox, oz, yaw, px, pz, pad) {
  switch (sh.type) {
    case 'arc': return inArc(ox, oz, yaw, sh.range, sh.arc, px, pz, pad);
    case 'circle': {
      const off = sh.offset || 0, r = sh.radius + pad;
      return distSq2(ox + Math.sin(yaw) * off, oz + Math.cos(yaw) * off, px, pz) <= r * r;
    }
    case 'line': return inLine(ox, oz, yaw, sh.length, sh.width, px, pz, pad);
    default: return false;
  }
}

/** Loose one hit's worth of projectiles from the hero's chest. */
function fireHeroProjectiles(act, hit, hitIndex, element) {
  const p = G.player, pos = p.pos, sh = hit.shape;
  const tgt = enemyById(act.tgtId);
  const a = computeAim(p.yaw, targetable(tgt) ? tgt : null, act.strike);
  const count = sh.count > 1 ? sh.count : 1, spread = sh.spread || 0;
  for (let i = 0; i < count; i++) {
    const off = count > 1 ? (i - (count - 1) * 0.5) * spread : 0;
    const cs = Math.cos(off), sn = Math.sin(off);
    // rotate the aim about +Y to fan the volley
    const dx = a.x * cs + a.z * sn, dz = a.z * cs - a.x * sn;
    spawnProjectile({ owner: 'hero', heroId: act.heroId, x: pos.x + dx * 0.6, y: pos.y + CHEST, z: pos.z + dz * 0.6, dx, dy: a.y, dz,
      speed: sh.speed, radius: sh.radius, life: sh.life, gravity: sh.gravity || 0, homing: sh.homing || 0,
      targetId: sh.homing && targetable(tgt) ? tgt.id : 0, pierce: sh.pierce || 0, aoe: sh.aoe || 0, element, visual: sh.visual,
      mult: hit.mult, kind: act.kind, poise: hit.poise || 0, heavy: !!hit.heavy, share: 1 / count,
      blow: G.sys.duel ? G.sys.duel.tag(act, hitIndex) : null });
  }
}

/** Resolve one hit of the running action from where the hero stands and faces right now. */
function resolveHit(act, hit, hitIndex) {
  const p = G.player, pos = p.pos, heroId = act.heroId, sh = hit.shape, yaw = p.yaw;
  const element = infusedElement(heroId, act.kind, hit.element || 'none');
  if (element === 'tide') cleanse(false);
  const sw = _swingEv;
  sw.heroId = heroId; sw.kind = act.kind; sw.index = act.index; sw.hit = hitIndex; sw.x = pos.x; sw.y = pos.y; sw.z = pos.z;
  sw.yaw = yaw; sw.shape = sh; sw.element = element;
  emit('action:swing', sw);
  if (!sh) return;
  if (sh.type !== 'proj') {
    for (const shot of G.projectiles) {
      if (!shot.alive || shot.owner !== 'enemy' || Math.abs(shot.y-pos.y-1) > 1.6 + shot.radius) continue;
      if (inShape(sh, pos.x, pos.z, yaw, shot.x, shot.z, shot.radius)) turnShot(shot, heroId);
    }
  }
  if (sh.type === 'proj') { fireHeroProjectiles(act, hit, hitIndex, element); return; }
  const duel = G.sys.duel;                                                                     // friendly fire

  // dash-slashes also catch what the hero has already run through: stretch a line back to where the action began
  let ox = pos.x, oz = pos.z, lineExtra = 0;
  if (sh.type === 'line' && act.def && act.def.motion && act.def.motion.dist > 0) {
    const back = (pos.x - act.sx) * Math.sin(yaw) + (pos.z - act.sz) * Math.cos(yaw);
    if (back > 0) { lineExtra = Math.min(back, act.def.motion.dist); ox -= Math.sin(yaw) * lineExtra; oz -= Math.cos(yaw) * lineExtra; }
  }

  const list = borrowList();
  const all = G.enemies;
  for (let i = 0; i < all.length; i++) {
    const e = all[i];
    if (!targetable(e)) continue;
    const dy = e.y - pos.y;
    if (dy + (e.height || 0) < HIT_DY_MIN || dy > HIT_DY_MAX) continue;
    const pad = e.radius || 0.5;
    const inside = lineExtra > 0 ? inLine(ox, oz, yaw, sh.length + lineExtra, sh.width, e.x, e.z, pad) : inShape(sh, ox, oz, yaw, e.x, e.z, pad);
    if (inside) list.push(e);
  }
  if (duel) duel.swing(act, hitIndex, pos.y, (x, z, pad) => (lineExtra > 0 ? inLine(ox, oz, yaw, sh.length + lineExtra, sh.width, x, z, pad) : inShape(sh, ox, oz, yaw, x, z, pad)));
  if (G.sys.townlife) G.sys.townlife.swing(act, hit, element, pos.y, (x, z, pad) => (lineExtra > 0 ? inLine(ox, oz, yaw, sh.length + lineExtra, sh.width, x, z, pad) : inShape(sh, ox, oz, yaw, x, z, pad)));      // villagers (src/townlife)
  const s = _swingSpec;
  s.heroId = heroId; s.mult = hit.mult; s.amount = undefined; s.element = element; s.kind = act.kind; s.poise = hit.poise || 0;
  s.heavy = !!hit.heavy; s.noAura = false; s.x = undefined; s.y = undefined; s.z = undefined; s.ox = undefined; s.oz = undefined;
  let landed = 0, first = null;
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (!e.alive || e.removed) continue;
    const r = damageEnemy(e, s);
    if (r.dealt > 0) { landed++; if (!first) first = e; }
  }
  returnList();

  // shrine pillars, totems...
  let struck = 0;
  const sts = G.strikeTargets;
  if (sts && sts.length) {
    const tl = borrowList();
    for (let i = 0; i < sts.length; i++) {
      const t = sts[i];
      if (!t) continue;
      const r = t.r || 0.5;
      const inside = lineExtra > 0 ? inLine(ox, oz, yaw, sh.length + lineExtra, sh.width, t.x, t.z, r) : inShape(sh, ox, oz, yaw, t.x, t.z, r);
      if (inside && (t.y === undefined || Math.abs(t.y - (pos.y + 1)) <= r + 2.6)) tl.push(t);
    }
    for (let i = 0; i < tl.length; i++) { callStrike(tl[i], element, heroId, act.kind); struck++; }
    returnList();
  }

  if (landed > 0) {
    onHeroHitLanded(heroId, act.kind, first, 1);
    if (!hit.heavy) hitstop(HITSTOP_LIGHT);
    shake(hit.heavy ? 0.1 : 0.05);
  } else if (struck > 0) { hitstop(HITSTOP_LIGHT); shake(0.05); }

  // big elemental strikes get a ground ring on top of fx.js's own swing arc
  if ((act.kind === 'skill' || act.kind === 'ult') && sh.type === 'circle') {
    const off = sh.offset || 0;
    const cx = pos.x + Math.sin(yaw) * off, cz = pos.z + Math.cos(yaw) * off, cy = Math.max(heightAt(cx, cz), 0);
    fxSpawn('ring', { x: cx, y: cy, z: cz, radius: sh.radius, dur: 0.45, element });
    if (act.kind === 'ult') {
      fxSpawn('elemBurst', { x: cx, y: cy + 1, z: cz, radius: sh.radius * 0.6, element });
      shake(0.4, 0.35);
    }
  } else if (act.kind === 'charged' && sh.type === 'arc' && sh.range > 5 && element !== 'none') {
    // long elemental cone (Overclock): forks of light out to its edge
    for (let k = -1; k <= 1; k++) {
      const a = yaw + k * sh.arc * 0.33;
      const tx = pos.x + Math.sin(a) * sh.range, tz = pos.z + Math.cos(a) * sh.range;
      fxSpawn('chain', { x: pos.x + Math.sin(yaw) * 0.6, y: pos.y + CHEST, z: pos.z + Math.cos(yaw) * 0.6,
        tx, ty: Math.max(heightAt(tx, tz), 0) + 1, tz, element, dur: 0.25 });
    }
  }
}

/** Start the persistent parts of a skill / ultimate (see the `effects` kinds in data.js). */
function startEffects(def, heroId, kind, yaw, tgt) {
  const effects = def.effects;
  if (!effects || !effects.length) return;
  const p = G.player, pos = p.pos;
  const hrec = heroRec(heroId);
  const scale = skillScale(kind === 'ult' ? (hrec.ultLv || 1) : (hrec.skillLv || 1));
  const firstHitT = def.hits && def.hits.length ? def.hits[0].t : Math.min(0.25, def.cancel || 0.25);
  for (let i = 0; i < effects.length; i++) {
    const spec = effects[i];
    const e = spec.element && G.world.shape ? { ...spec, element:formElement(spec.element) } : spec;
    switch (e.kind) {
      case 'infuse': {
        const cur = G.partyFx.infuse[heroId];
        if (cur) { delete cur.weapon; cur.element = e.element; cur.t = e.dur; } else G.partyFx.infuse[heroId] = { element: e.element, t: e.dur };
        fxKill(_infuseFx); _infuseFx = 0; _infuseFxHero = null;    // re-lit: tickParty spawns a fresh glow
        break;
      }
      case 'mend': if (!(G.sys.potions && G.sys.potions.shared())) heal('all', { frac: e.frac, source: 'skill' }); break;      // shared world: server/heals.mjs
      case 'field': {
        const zn = _zones.get();
        zn.kind = kind; zn.heroId = heroId; zn.radius = e.radius; zn.dur = e.dur; zn.t = e.dur; zn.tick = e.tick || 1; zn.tickT = zn.tick;
        zn.mult = e.mult || 0; zn.amount = 0; zn.element = e.element; zn.healFrac = e.healFrac || 0; zn.statuses = e.statuses || null;
        zn.delay = e.delay || 0; zn.live = false; zn.fx = 0; zn.fx2 = 0; zn.once.length = 0;
        zn.self = e.at !== 'target';
        zn.rain = e.at === 'target';
        if (zn.self) { zn.x = pos.x; zn.z = pos.z; }
        else if (tgt) { zn.x = tgt.x; zn.z = tgt.z; }
        else { zn.x = pos.x + Math.sin(yaw) * 9; zn.z = pos.z + Math.cos(yaw) * 9; }
        zn.y = Math.max(heightAt(zn.x, zn.z), 0);
        break;
      }
      case 'decoy': {
        const d = _decoy;
        if (d.active) { fxKill(d.fx); d.fx = 0; }
        d.active = true; d.live = false; d.delay = 0.22;
        d.x = pos.x + Math.sin(yaw) * (e.throw || 0); d.z = pos.z + Math.cos(yaw) * (e.throw || 0);
        d.y = Math.max(heightAt(d.x, d.z), 0);
        d.t = e.dur; d.tick = e.tick || 1; d.tickT = 0; d.tauntT = 0; d.mult = e.mult; d.radius = e.radius; d.tauntRadius = e.tauntRadius;
        d.burstMult = e.burstMult; d.element = e.element; d.heroId = heroId;
        break;
      }
      case 'drone': {
        const d = _drone;
        if (d.active) { fxKill(d.fx); d.fx = 0; }
        d.active = true; d.live = false; d.delay = firstHitT;
        d.t = e.dur; d.tick = e.tick || 1; d.tickT = 0; d.mult = e.mult; d.range = e.range; d.element = e.element; d.heroId = heroId;
        break;
      }
      case 'orbit': {
        const o = _orbit;
        if (o.active) { fxKill(o.fx); o.fx = 0; }
        o.active = true; o.live = false; o.delay = firstHitT + 0.1;
        o.t = e.dur; o.tick = e.tick || 0.5; o.tickT = 0; o.mult = e.mult; o.radius = e.radius; o.count = e.count; o.element = e.element;
        o.endMult = e.endMult || 0; o.endRadius = e.endRadius || e.radius; o.heroId = heroId;
        break;
      }
      case 'shield': {
        const st = heroStats(heroId);
        addShield({ hp: ((e.hpFrac || 0) * st.maxHp + (e.atkScale || 0) * st.atk) * scale, dur: e.dur, element: e.element });
        break;
      }
      default: break;
    }
  }
}

function fillInfo(kind, index, heroId, def, faceYaw) {
  const info = _info;
  info.kind = kind; info.index = index; info.heroId = heroId; info.anim = def.anim; info.dur = def.dur; info.cancel = def.cancel;
  if (def.motion) {
    const m = _motion;
    m.t0 = def.motion.t0; m.t1 = def.motion.t1; m.dist = def.motion.dist; m.hop = def.motion.hop || 0;
    info.motion = m;
  } else info.motion = null;
  info.iframes = def.iframes || null;
  info.faceYaw = faceYaw;
  info.t = 0;
  return info;
}

function doPlunge(heroId, hd) {
  const p = G.player, pl = hd.plunge;
  const hit = _plungeHit;
  hit.mult = pl.mult; hit.shape.radius = pl.radius; hit.poise = pl.poise || 30;
  const element = infusedElement(heroId, 'plunge', 'none');
  const info = _info;
  info.kind = 'plunge'; info.index = 0; info.heroId = heroId; info.anim = 'land'; info.dur = 0.5; info.cancel = 0.32;
  info.motion = null; info.iframes = null; info.faceYaw = null; info.t = 0;
  // the plunge resolves right now: nothing is left pending
  const act = _act;
  act.active = false; act.def = null; act.kind = 'plunge'; act.heroId = heroId; act.index = 0; act.t = 0; act.hitIdx = 1;
  act.tgtId = 0; act.strike = null; act.sx = p.pos.x; act.sz = p.pos.z;
  const ev = _startEv;
  ev.heroId = heroId; ev.kind = 'plunge'; ev.index = 0; ev.anim = info.anim; ev.dur = info.dur; ev.element = element;
  emit('action:start', ev);
  resolveHit(act, hit, 0);
  const gy = Math.max(heightAt(p.pos.x, p.pos.z), 0);
  fxSpawn('ring', { x: p.pos.x, y: gy, z: p.pos.z, radius: pl.radius, dur: 0.4, element });
  shake(0.3, 0.25);
  return info;
}

/**
 * player.js asks to start an action: 'normal' | 'charged' | 'skill' | 'ult' | 'plunge'.
 * Returns the (reused) ActionInfo, or null after emitting 'action:denied'.
 */
export function tryAction(kind) {
  if (G.sys.real || G.mode !== 'play') return null;
  const p = G.player, pos = p.pos;
  const heroId = activeHeroId(), hd = kitOf(heroId), hs = heroRec(heroId);
  if (!hd || !hs || hs.hp <= 0) return null;
  const now = G.time.now;
  let def = null, index = 0;
  const alt = G.sys.spears ? G.sys.spears.move(kind) : null; if (alt && alt.i) { kind = 'charged'; index = alt.i; }      // a throw, a pull or a guarded poke (spears/)
  switch (kind) {
    case 'normal': {
      const chain = hd.normal;
      index = now > p.comboT ? 0 : (p.combo | 0);
      if (index < 0 || index >= chain.length) index = 0;
      def = alt || chain[index];
      break;
    }
    case 'charged': {
      def = alt || hd.charged;
      const cost = (def.stamina || 0) * staminaCostMul();
      if (p.stamina < cost) return deny(kind, 'stamina');
      p.stamina -= cost;
      p.staminaLockT = C.STAMINA_REGEN_DELAY;
      break;
    }
    case 'skill':
      if (hs.skillCd > 0) return deny(kind, 'cooldown');
      def = hd.skill;
      break;
    case 'ult':
      if (hs.energy < ultCost(heroId)) return deny(kind, 'energy');
      if (hs.ultCd > 0) return deny(kind, 'cooldown');
      def = hd.ult;
      break;
    case 'plunge': return doPlunge(heroId, hd);
    default: return null;
  }
  if (!def) return null;

  // ---- target and facing
  const ranged = isRanged(heroId) || !!def.far;
  let tgt = pickTarget(ranged ? RANGED_TARGET_RANGE : MELEE_TARGET_RANGE);
  const sy = stickYaw();
  if (tgt && !ranged && !p.lockOn && distSq2(pos.x, pos.z, tgt.x, tgt.z) > (MELEE_FACE_RANGE + tgt.radius) * (MELEE_FACE_RANGE + tgt.radius)) {
    tgt = null;                      // too far for a blade: do not yank the hero around (targetId stays for the HUD)
  }
  let strike = null, villager = null, faceYaw = null;
  if (tgt) faceYaw = yawTo(pos.x, pos.z, tgt.x, tgt.z);
  else {
    strike = ranged ? pickStrikeTarget(24, sy !== null ? sy : G.cam.yaw, 0.6) : (sy === null ? pickStrikeTarget(5, p.yaw, Math.PI) : pickStrikeTarget(5, sy, 0.9));
    if (!strike && G.settings.autoTarget && !p.lockOn) {
      villager = G.sys.townlife?.ahead(sy ?? G.cam.yaw, ranged);
      if (villager) strike = villager;
    }
    if (strike) faceYaw = yawTo(pos.x, pos.z, strike.x, strike.z);
    else if (sy !== null) faceYaw = sy;
    else if (ranged) faceYaw = G.cam.yaw;
  }
  const yaw = faceYaw !== null ? faceYaw : p.yaw;
  computeAim(yaw, tgt, strike);

  // ---- commit costs
  if (kind === 'normal') {
    p.combo = (index + 1) % hd.normal.length;
    p.comboT = now + def.dur + C.COMBO_RESET;
  } else if (kind === 'skill') {
    hs.skillCd = cooldownOf(heroId, 'skill');
    _skillEnergy[heroId] = true;
  } else if (kind === 'ult') {
    hs.energy = 0;
    hs.ultCd = cooldownOf(heroId, 'ult');
  }

  const info = fillInfo(kind, index, heroId, def, faceYaw);
  // a normal swing steps up to its target, not through it
  const approach = tgt || villager;
  if (kind === 'normal' && approach && info.motion && info.motion.dist > 0) {
    const gap = Math.sqrt(distSq2(pos.x, pos.z, approach.x, approach.z)) - (approach.radius || 0.5) - 1.2;
    info.motion.dist = clamp(gap, 0, info.motion.dist);
  }

  const act = _act;
  act.active = true; act.def = def; act.kind = kind; act.heroId = heroId; act.index = index; act.t = 0; act.hitIdx = 0;
  act.tgtId = tgt ? tgt.id : 0; act.strike = strike; act.sx = pos.x; act.sz = pos.z;

  const element = formElement(def.element) || infusedElement(heroId, kind, def.hits && def.hits.length ? def.hits[0].element : 'none');
  const ev = _startEv;
  ev.heroId = heroId; ev.kind = kind; ev.index = index; ev.anim = def.anim; ev.dur = def.dur; ev.element = element;
  emit('action:start', ev);

  if (kind === 'skill' || kind === 'ult') {
    startEffects(def, heroId, kind, yaw, tgt);
    passiveTrigger(heroId, kind === 'skill' ? 'afterSkill' : 'afterUlt');
    if (def.motion && def.motion.dist > 3) fxSpawn('trail', { follow: G.player, dur: (def.motion.t1 || 0.3) + 0.1, element });
    if (kind === 'ult') emit('screen:flash', { color: elemColor(element), alpha: 0.22, dur: 0.35 });
  }
  if (def.iframes && def.iframes[0] <= 0 && p.iframeT < def.iframes[1]) p.iframeT = def.iframes[1];
  return info;
}

/** player.js interrupted the action: pending hits are dropped. Effects already started keep running. */
export function cancelAction() {
  _act.active = false;
}

function tickAction(dt) {
  const act = _act;
  if (!act.active) return;
  const p = G.player;
  const h = heroRec(act.heroId);
  if (act.heroId !== activeHeroId() || !h || h.hp <= 0 || p.state === 'dead' || p.hitstunT > 0) { act.active = false; return; }
  const def = act.def;
  act.t += dt;
  const ifr = def.iframes;
  if (ifr && act.t >= ifr[0] && act.t < ifr[1] && p.iframeT < ifr[1] - act.t) p.iframeT = ifr[1] - act.t;
  const hits = def.hits;
  while (act.active && act.def === def && act.hitIdx < hits.length && hits[act.hitIdx].t <= act.t) {
    const idx = act.hitIdx++;
    resolveHit(act, hits[idx], idx);
  }
  if (act.def === def && act.t >= def.dur) act.active = false;
}

// -----------------------------------------------------------------------------
// Persistent hero effects: fields / heal zones, decoy, drone, orbit, crystals
// -----------------------------------------------------------------------------
function releaseZone(zn) {
  fxKill(zn.fx); fxKill(zn.fx2);
  zn.fx = 0; zn.fx2 = 0; zn.live = false; zn.statuses = null;
  _zones.release(zn);
}

function zoneTick(zn) {
  if (zn.mult > 0 && G.sys.duel) G.sys.duel.area(zn.x, zn.y, zn.z, zn.radius, zn.heroId, zn.kind);      // friendly fire
  if (zn.kind !== 'reaction') strikeTotems(zn.x, zn.z, zn.radius, zn.element, zn.heroId, zn.kind);
  const list = enemiesInCircle(zn.x, zn.z, zn.radius, borrowList(), zn.y, zn.radius + 5);
  const s = _zoneSpec;
  s.heroId = zn.heroId; s.mult = zn.mult; s.amount = zn.kind === 'reaction' ? zn.amount : undefined; s.element = zn.element; s.kind = zn.kind;
  s.poise = 4; s.heavy = false; s.noAura = zn.kind === 'reaction'; s.ox = zn.x; s.oz = zn.z;
  const sts = zn.statuses;
  if (G.sys.townlife) G.sys.townlife.area(zn.x, zn.y, zn.z, zn.radius, s);                             // villagers (src/townlife)
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (!e.alive || e.removed) continue;
    if (zn.mult > 0 || zn.amount > 0) damageEnemy(e, s);
    if (sts && e.alive) {
      for (let k = 0; k < sts.length; k++) {
        const stt = sts[k];
        if (stt.once) { if (zn.once.indexOf(e.id) >= 0) continue; zn.once.push(e.id); }
        applyStatusFrom(e, stt.id, stt.dur, stt.power, zn.heroId);
      }
    }
  }
  returnList();
  if (zn.healFrac > 0) {
    const pos = G.player.pos;
    const shared = zn.kind === 'ult' && G.sys.potions && G.sys.potions.shared();                  // in a shared world the server heals (server/heals.mjs)
    if (!shared && distSq2(zn.x, zn.z, pos.x, pos.z) <= zn.radius * zn.radius) {
      if (zn.kind === 'ult' && zn.heroId === 'maren') cleanse(true);
      heal(zn.kind === 'ult' ? 'all' : 'active', { frac: zn.healFrac * zn.tick, source: 'field' });
    }
  }
}

function tickZones(dt) {
  const act = _zones.active;
  for (let i = act.length - 1; i >= 0; i--) {
    const zn = act[i];
    if (!zn.live) {
      zn.delay -= dt;
      if (zn.delay > 0) continue;
      // goes live: 'self' fields land where the hero stands at that moment
      if (zn.self) { const pos = G.player.pos; zn.x = pos.x; zn.z = pos.z; zn.y = Math.max(heightAt(pos.x, pos.z), 0); }
      zn.live = true; zn.tickT = zn.tick;
      zn.fx = fxSpawn('zone', { x: zn.x, y: zn.y, z: zn.z, radius: zn.radius, dur: zn.dur, element: zn.element });
      if (zn.rain) zn.fx2 = fxSpawn('arrowRain', { x: zn.x, y: zn.y, z: zn.z, radius: zn.radius, dur: zn.dur, element: zn.element });
      else if (zn.kind === 'ult') fxSpawn('pillar', { x: zn.x, y: zn.y, z: zn.z, radius: zn.radius * 0.35, dur: 0.6, element: zn.element });
    }
    zn.t -= dt;
    zn.tickT += dt;
    if (zn.tickT >= zn.tick) { zn.tickT -= zn.tick; zoneTick(zn); }
    if (zn.t <= 0 && act[i] === zn) releaseZone(zn);
  }
}

function effectSpec(heroId, mult, element, kind, poise, heavy, x, z) {
  const s = _fxSpec;
  s.heroId = heroId; s.mult = mult; s.amount = undefined; s.element = element; s.kind = kind; s.poise = poise; s.heavy = heavy;
  s.noAura = false; s.x = undefined; s.y = undefined; s.z = undefined; s.ox = x; s.oz = z;
  return s;
}

function tickDecoy(dt) {
  const d = _decoy;
  if (!d.active) return;
  if (!d.live) {
    d.delay -= dt;
    if (d.delay > 0) return;
    d.live = true; d.tickT = 0; d.tauntT = 0;
    d.fx = fxSpawn('decoy', { x: d.x, y: d.y, z: d.z, dur: d.t, radius: d.radius, element: d.element });
  }
  d.t -= dt;
  // taunt: refresh a few times a second (bosses are never distracted)
  d.tauntT -= dt;
  if (d.tauntT <= 0) {
    d.tauntT = 0.2;
    const all = G.enemies, r2 = d.tauntRadius * d.tauntRadius;
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (!targetable(e) || e.boss || distSq2(d.x, d.z, e.x, e.z) > r2) continue;
      if (e.taunt) { e.taunt.x = d.x; e.taunt.z = d.z; e.taunt.t = 0.5; } else e.taunt = { x: d.x, z: d.z, t: 0.5 };
      const sts = e.statuses || (e.statuses = {});
      if (sts.taunted) sts.taunted.t = 0.5;
      else { sts.taunted = { t: 0.5, power: 0 }; _statusEv.target = 'enemy'; _statusEv.enemy = e; _statusEv.id = 'taunted'; _statusEv.dur = d.t; emit('status:applied', _statusEv); }
    }
  }
  d.tickT += dt;
  if (d.tickT >= d.tick && d.t > 0) {
    d.tickT -= d.tick;
    fxSpawn('ring', { x: d.x, y: d.y, z: d.z, radius: d.radius, dur: 0.4, element: d.element });
    aoeDamage(d.x, d.y, d.z, d.radius, effectSpec(d.heroId, d.mult, d.element, 'skill', 6, false, d.x, d.z));
    strikeTotems(d.x, d.z, d.radius, d.element, d.heroId, 'skill');
  }
  if (d.t <= 0) {
    d.active = false; d.live = false;
    fxKill(d.fx); d.fx = 0;
    const r = d.radius * 1.3;
    fxSpawn('elemBurst', { x: d.x, y: d.y + 0.8, z: d.z, radius: r, element: d.element });
    fxSpawn('ring', { x: d.x, y: d.y, z: d.z, radius: r, dur: 0.45, element: d.element });
    aoeDamage(d.x, d.y, d.z, r, effectSpec(d.heroId, d.burstMult, d.element, 'skill', 35, true, d.x, d.z));
    strikeTotems(d.x, d.z, r, d.element, d.heroId, 'skill');
  }
}

function tickDrone(dt) {
  const d = _drone;
  if (!d.active) return;
  if (!d.live) {
    d.delay -= dt;
    if (d.delay > 0) return;
    d.live = true; d.tickT = d.tick * 0.5;
    d.fx = fxSpawn('drone', { follow: G.player, dur: d.t, element: d.element });
  }
  d.t -= dt;
  d.tickT += dt;
  if (d.tickT >= d.tick) {
    d.tickT -= d.tick;
    const pos = G.player.pos;
    let best = null, bd = d.range * d.range;
    const all = G.enemies;
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (!targetable(e) || e.invuln) continue;
      const dd = distSq2(pos.x, pos.z, e.x, e.z);
      if (dd < bd && Math.abs(e.y - pos.y) < d.range) { bd = dd; best = e; }
    }
    if (best) {
      fxSpawn('chain', { x: pos.x, y: pos.y + 2.7, z: pos.z, tx: best.x, ty: best.y + (best.height || 1) * 0.5, tz: best.z, element: d.element, dur: 0.2 });
      damageEnemy(best, effectSpec(d.heroId, d.mult, d.element, 'skill', 10, false, pos.x, pos.z));
    } else d.tickT = d.tick * 0.7;    // nothing in reach: look again soon
  }
  if (d.t <= 0) { d.active = false; d.live = false; fxKill(d.fx); d.fx = 0; }
}

function tickOrbit(dt) {
  const o = _orbit;
  if (!o.active) return;
  if (!o.live) {
    o.delay -= dt;
    if (o.delay > 0) return;
    o.live = true; o.tickT = 0;
    o.fx = fxSpawn('orbit', { follow: G.player, count: o.count, radius: o.radius, dur: o.t, element: o.element });
  }
  o.t -= dt;
  o.tickT += dt;
  const pos = G.player.pos;
  if (o.tickT >= o.tick && o.t > 0) {
    o.tickT -= o.tick;
    aoeDamage(pos.x, pos.y, pos.z, o.radius + 0.8, effectSpec(o.heroId, o.mult, o.element, 'ult', 6, false, pos.x, pos.z));
    strikeTotems(pos.x, pos.z, o.radius + 0.8, o.element, o.heroId, 'ult');
  }
  if (o.t <= 0) {
    o.active = false; o.live = false;
    fxKill(o.fx); o.fx = 0;
    if (o.endMult > 0) {
      const gy = Math.max(heightAt(pos.x, pos.z), 0);
      fxSpawn('elemBurst', { x: pos.x, y: pos.y + 1, z: pos.z, radius: o.endRadius, element: o.element });
      fxSpawn('ring', { x: pos.x, y: gy, z: pos.z, radius: o.endRadius, dur: 0.5, element: o.element });
      shake(0.35, 0.3);
      aoeDamage(pos.x, pos.y, pos.z, o.endRadius, effectSpec(o.heroId, o.endMult, o.element, 'ult', 60, true, pos.x, pos.z));
      strikeTotems(pos.x, pos.z, o.endRadius, o.element, o.heroId, 'ult');
    }
  }
}

function tickCrystals(dt) {
  const act = _crystals.active;
  if (!act.length) return;
  const pos = G.player.pos;
  for (let i = act.length - 1; i >= 0; i--) {
    const c = act[i];
    c.life -= dt;
    let done = c.life <= 0;
    if (!done && distSq2(c.x, c.z, pos.x, pos.z) < CRYSTAL_PICKUP * CRYSTAL_PICKUP && Math.abs(pos.y - c.y) < 3) {
      addShield({ hp: c.shieldFrac * heroStats(activeHeroId()).maxHp, dur: c.dur, element: 'lumen' });
      done = true;
    }
    if (done) { fxKill(c.fx); c.fx = 0; _crystals.release(c); }
  }
}

function clearEffects() {
  const za = _zones.active;
  for (let i = za.length - 1; i >= 0; i--) releaseZone(za[i]);
  const ca = _crystals.active;
  for (let i = ca.length - 1; i >= 0; i--) { fxKill(ca[i].fx); ca[i].fx = 0; _crystals.release(ca[i]); }
  fxKill(_decoy.fx); _decoy.fx = 0; _decoy.active = false; _decoy.live = false;
  fxKill(_drone.fx); _drone.fx = 0; _drone.active = false; _drone.live = false;
  fxKill(_orbit.fx); _orbit.fx = 0; _orbit.active = false; _orbit.live = false;
  fxKill(_wardFx); _wardFx = 0;
  fxKill(_infuseFx); _infuseFx = 0; _infuseFxHero = null;
}

// -----------------------------------------------------------------------------
// Per-frame upkeep: enemies' combat fields, party statuses, environment, combat state
// -----------------------------------------------------------------------------
function tickEnemies(dt) {
  const list = G.enemies;
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i];
    if (!e || !e.alive || e.removed) continue;
    const a = e.aura;
    if (a && a.element) { a.t -= dt; if (a.t <= 0) { a.element = null; a.t = 0; } }
    if (e.reactT > 0) e.reactT -= dt;
    if (e.taunt) { e.taunt.t -= dt; if (e.taunt.t <= 0) e.taunt = null; }
    const x = ex(e);
    tickInnate(e, x, dt);
    if (!e.alive || e.removed) continue;              // the reaction may have finished it off
    if (x.frozenLock > 0) x.frozenLock -= dt;
    if (x.poiseT > 0) x.poiseT -= dt;
    else if (e.maxPoise > 0 && e.poise < e.maxPoise) e.poise = Math.min(e.maxPoise, e.poise + e.maxPoise * POISE_REGEN_RATE * dt);
    const sts = e.statuses;
    if (!sts) continue;
    let burn = null;
    for (const id in sts) {
      const s = sts[id];
      s.t -= dt;
      if (s.t <= 0) {
        delete sts[id];
        if (id === 'frozen') x.frozenLock = STATUSES.frozen.reapplyLock || 0;
      } else if (id === 'burn' && !s.far) burn = s;
    }
    if (burn) {
      x.burnT += dt;
      if (x.burnT >= BURN_TICK) {
        x.burnT -= BURN_TICK;
        const s = _dotSpec;
        s.heroId = x.burnHero; s.mult = 0; s.amount = burn.power * BURN_TICK; s.element = 'ember'; s.kind = 'dot'; s.poise = 0;
        s.heavy = false; s.noAura = true;
        damageEnemy(e, s);
      }
    } else x.burnT = 0;
  }
}

function tickParty(dt) {
  const fxs = G.partyFx, p = G.player;
  // ward
  const ward = fxs.shield;
  if (ward) { ward.t -= dt; if (ward.t <= 0 || ward.hp < 1) dropWard(ward.hp < 1); }
  // buffs (core.addBuff adds, we expire)
  const buffs = fxs.buffs;
  for (let i = buffs.length - 1; i >= 0; i--) { buffs[i].t -= dt; if (buffs[i].t <= 0) buffs.splice(i, 1); }
  // weapon infusions
  const inf = fxs.infuse;
  for (const id in inf) { inf[id].t -= dt; if (inf[id].t <= 0) delete inf[id]; }
  const activeId = activeHeroId(), cur = inf[activeId];
  if (cur) {
    if (_infuseFxHero !== activeId) {
      fxKill(_infuseFx);
      _infuseFx = fxSpawn('aura', { follow: p, element: cur.element, dur: cur.t });
      _infuseFxHero = activeId;
    }
  } else if (_infuseFxHero) { fxKill(_infuseFx); _infuseFx = 0; _infuseFxHero = null; }
  // hero debuffs
  if (p.state === 'swim') setHeroStatus('soaked', ELEMENTS.tide.heroStatus.dur, ELEMENTS.tide.heroStatus.power);
  const sts = fxs.statuses;
  if ((sts.sleep || sts.paralysis || sts.burn) &&
      (p.state === 'swim' || (p.pos.y <= 0.1 && heightAt(p.pos.x, p.pos.z) < -0.1))) cleanse(false);
  const curse = sts.curse;
  if (curse) {
    if (!curse.source.alive || curse.source.hp <= 0) liftCurse();
    else if (curse.t <= dt) {
      const h = heroRec(activeId);
      if (h && h.hp > 0) {
        emitHit('hero', null, activeId, p.pos.x, p.pos.y + 1.2, p.pos.z, h.hp, false, 'none', 'dot', true, false, true, false);
        heroDown(activeId);
      }
      return;
    } else if (curse.t > 10 && curse.t - dt <= 10) {
      emit('toast', { text: 'Curse · 10s left! Defeat ' + curse.source.name + ' or find Maren’s garden', kind: 'warn' });
    }
  }
  // Brief pulses leave room to dodge or cast between shocks.
  if (sts.sleep || (sts.paralysis && sts.paralysis.t % 1 > 0.68)) p.hitstunT = Math.max(p.hitstunT, 0.09);
  let burn = null;
  for (const id in sts) {
    const s = sts[id];
    s.t -= dt;
    if (s.t <= 0) delete sts[id]; else if (id === 'burn') burn = s;
  }
  if (burn) {
    _heroBurnT += dt;
    if (_heroBurnT >= BURN_TICK) {
      _heroBurnT -= BURN_TICK;
      const h = heroRec(activeId);
      if (h && h.hp > 1) damageHero(burn.power * heroStats(activeId).maxHp * BURN_TICK, 'ember', 'dot', false, 1);
    }
  } else _heroBurnT = 0;
  // keep HP inside max HP (a +HP buff ran out, gear changed)
  _clampT -= dt;
  if (_clampT <= 0) { _clampT = 0.5; clampPartyHp(); }
}

function clampPartyHp() {
  const m = G.party.members;
  for (let i = 0; i < m.length; i++) {
    const h = heroRec(m[i]);
    if (!h || h.hp <= 0) continue;
    const max = heroStats(m[i]).maxHp;
    if (h.hp > max) h.hp = max;
  }
}

function tickEnvironment(dt) {
  _wetT += dt;
  if (_wetT < WET_INTERVAL) return;
  _wetT = 0;
  // rain soaks (Tide), Glowmist clings (Lumen), and anyone standing in water is wet whatever the sky does
  const w = WEATHER[G.env.weather], sky = !w || G.env.indoors ? null : w.wet ? 'tide' : w.id === 'mist' ? 'lumen' : null;
  const pos = G.player.pos;
  const list = borrowList();
  const all = G.enemies;
  for (let i = 0; i < all.length; i++) {
    const e = all[i];
    if (targetable(e) && e.aggro && distSq2(pos.x, pos.z, e.x, e.z) < WET_RANGE * WET_RANGE) list.push(e);
  }
  for (let i = 0; i < list.length; i++) {
    const e = list[i], el = e.y < 0.2 && heightAt(e.x, e.z) < -0.1 ? 'tide' : sky;
    if (el && e.alive && !e.removed) applyAura(e, el);
  }
  returnList();
}

function tickCombatState(dt) {
  const now = G.time.now, cb = G.combat;
  if (cb.hits > 0 && now - _lastHitT > COMBO_HITS_RESET) cb.hits = 0;
  _stateT -= dt;
  if (_stateT > 0) return;
  _stateT = 0.25;
  const p = G.player, pos = p.pos;
  if (p.targetId && !targetable(enemyById(p.targetId))) p.targetId = 0;
  let near = false;
  const all = G.enemies;
  for (let i = 0; i < all.length && !near; i++) {
    const e = all[i];
    near = !!(e && e.alive && !e.removed && e.aggro && distSq2(pos.x, pos.z, e.x, e.z) < COMBAT_RANGE * COMBAT_RANGE);
  }
  const inCombat = near || now - cb.lastT < C.COMBAT_EXIT;
  if (inCombat !== cb.inCombat) { cb.inCombat = inCombat; emit(inCombat ? 'combat:enter' : 'combat:exit', {}); }
}

/**
 * player.js owns iframeT / hitstunT and counts them down. If a whole frame passes and a timer we last saw is
 * untouched, nobody is counting: do it here so a hit can never leave the hero invulnerable or stunned for good.
 */
function tickHeroTimers(dt) {
  const p = G.player;
  if (p.iframeT > 0 && p.iframeT === _seenIframe) p.iframeT = Math.max(0, p.iframeT - dt);
  if (p.hitstunT > 0 && p.hitstunT === _seenHitstun) p.hitstunT = Math.max(0, p.hitstunT - dt);
}

// -----------------------------------------------------------------------------
// Co-op (src/net/mobs.js): used only for monsters with a `_net` record, never in single-player
// -----------------------------------------------------------------------------
export const coop = {
  report: () => {},                // (enemy, kind, heroId, element, amount, crit, heavy, onShield, poise, reaction)
  status: () => {},                // (enemy, statusId, dur, power)
  /** Another player's accepted hit, on the client that moves the monster: poise and stagger (the push comes from the room, src/worlds/dwamptopia/battles/push/). */
  strike(enemy, kind, poise, heavy, onShield) {
    enemy.hitFlash = 1;
    if (onShield) return;
    const big = !!(enemy.elite || enemy.boss), xx = ex(enemy);
    if (heavy && enemy.statuses.frozen) { delete enemy.statuses.frozen; xx.frozenLock = STATUSES.frozen.reapplyLock || 0; }
    if (poise > 0 && enemy.maxPoise > 0) {
      enemy.poise -= poise; xx.poiseT = POISE_REGEN_DELAY;
      if (enemy.poise <= 0) { enemy.poise = enemy.maxPoise; enemy.staggerT = Math.max(enemy.staggerT || 0, big ? 1.2 : 0.6); }
    } else if (poise > 0 && !big && heavy) enemy.staggerT = Math.max(enemy.staggerT || 0, 0.4);
  },
  aura(enemy, element, reacted) {
    const a = enemy.aura || (enemy.aura = { element: null, t: 0 });
    if (element) setAura(enemy, element); else { a.element = null; a.t = 0; }
    if (reacted) { ex(enemy).innateT = INNATE_DELAY; enemy.reactT = C.REACTION_ICD; }
  },
  farStatus(enemy, id, dur, power) {
    if (!STATUSES[id] || !(dur > 0)) return;
    const cur = enemy.statuses[id];
    if (id === 'stagger') enemy.staggerT = Math.max(enemy.staggerT || 0, dur);
    if (cur) { if (cur.t < dur) cur.t = dur; if (power > cur.power) cur.power = power; } else enemy.statuses[id] = { t: dur, power, far: true };
  },
  /** The room says it is dead and this player helped: XP, drops, energy and quest progress as for any kill. */
  reward(enemy, seed, finalBlow = false) {
    enemy.hp = 0; enemy.alive = false;
    if (enemy.shield) enemy.shield.hp = 0;
    onEnemyKilled(enemy, enemy.def || enemyDef(enemy.defId) || EMPTY_DEF, activeHeroId(), seed, finalBlow);
  },
};

// -----------------------------------------------------------------------------
// Module lifecycle
// -----------------------------------------------------------------------------
function resetRuntime() {
  clearProjectiles(false);
  G.projectiles.length = 0;
  clearEffects();
  _act.active = false; _act.def = null;
  for (let i = 0; i < HERO_IDS.length; i++) {
    const id = HERO_IDS[i], h = heroRec(id);
    if (h) { h.skillCd = 0; h.ultCd = 0; }
    _skillEnergy[id] = false; _procCdT[id] = 0; _nthCount[id] = 0;
  }
  const fxs = G.partyFx;
  fxs.shield = null;
  for (const id in fxs.statuses) delete fxs.statuses[id];
  for (const id in fxs.infuse) delete fxs.infuse[id];
  G.combat.inCombat = false; G.combat.lastT = -99; G.combat.hits = 0;
  G.time.hitstop = 0;
  const p = G.player;
  p.combo = 0; p.comboT = 0; p.targetId = 0; p.iframeT = 0; p.hitstunT = 0;
  _wetT = 0; _stateT = 0; _clampT = 0; _lastHitT = -99; _dodgeT = -99; _retryT = 0; _heroBurnT = 0;
  _seenIframe = 0; _seenHitstun = 0; _listDepth = 0;
}

function onPartySwitch(ev) {
  cancelAction();
  G.player.combo = 0;
  if (ev && ev.to && heroRec(ev.to)) passiveTrigger(ev.to, 'onSwitchIn');
}

export function init(ctx) {
  if (_inited) return;
  _inited = true;
  on('game:start', resetRuntime);
  on('player:teleport', () => {
    clearProjectiles(false); cancelAction();
    if (G.sys.real && G.combat.inCombat) {
      G.combat.inCombat = false; G.combat.lastT = -99; G.combat.hits = 0;
      emit('combat:exit', {});
    }
  });
  // Each curse caster is a unique boss. Returning after a despawn can replace its enemy record.
  on('monster:fallen', m => {
    if (G.partyFx.statuses.curse?.source._monster === m.id) liftCurse();
  });
  on('net:heal', m => {
    if (m.t === 'heal' && (m.id === 'skill' || m.id === 'ult') && m.l.some(([slot]) => slot === G.sys.net?.you)) cleanse(m.id === 'ult');
  });
  on('party:switch', onPartySwitch);
  on('env:weather', () => { _wetT = WET_INTERVAL - 1; });          // the first drops land a second after the rain starts
  on('equip:changed', (e) => { clampPartyHp(); if (e && e.weapon && e.heroId === activeHeroId()) { cancelAction(); G.player.combo = 0; } });      // another weapon starts its own chain
  on('boss:reset', () => clearProjectiles(true));
  on('boss:defeated', () => clearProjectiles(true));
  on('mode:changed', (ev) => { if (ev && ev.mode === 'title') cancelAction(); });
  // listeners only: other modules are not touched during init
  _act.active = false;
  _listDepth = 0;
}

export function update(dt) {
  if ((G.mode !== 'play' && !(G.sys.net && G.sys.net.live)) || !(dt > 0)) return;   // in a shared room the fight goes on behind a menu
  _listDepth = 0;
  tickHeroTimers(dt);
  // Keep movement, recovery and death timers, without simulating battles on Earth.
  if (!G.sys.real) {
    tickAction(dt);
    tickProjectiles(dt);
    tickEnemies(dt);
    tickZones(dt);
    tickDecoy(dt);
    tickDrone(dt);
    tickOrbit(dt);
    tickCrystals(dt);
    tickParty(dt);
  }
  tickCooldowns(dt);
  if (!G.sys.real) {
    tickEnvironment(dt);
    tickCombatState(dt);
  }
  // a fallen hero still on the field (the forced switch has not happened yet): keep asking
  const h = heroRec(activeHeroId());
  if (h && h.hp <= 0 && G.mode === 'play') {
    _retryT -= dt;
    if (_retryT <= 0) {
      _retryT = 0.3;
      if (nextAliveIndex() >= 0) forceSwitchToLiving();
      else { G.stats.deaths++; emit('party:wiped', {}); setMode('dead'); }
    }
  }
  _seenIframe = G.player.iframeT;
  _seenHitstun = G.player.hitstunT;
}

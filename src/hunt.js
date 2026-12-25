// =============================================================================
// Lumenreach: Shards of the Hollow Sky - hunt.js
// The RULES of the Writs (HUNT.md section 7): the one core entity in G.enemies, focus and hit capture, wounds, tolls,
// guard and the hero-side rules, tracking, the writ flow, hazards, tools, Wayfires, gleaning, world dressing and the
// save slice. The animal lives in beasts.js, the numbers in huntgear.js, the paper in huntui.js.
//
//   initHunts(ctx)          once, after ui.init and before core.newGame()
//   updateHunts(sdt)        every frame, between enemies.update and combat.update
//   updateHunts.late(dt)    every frame, after the camera
//
// Every number comes from huntdata.js. Bus payloads are reused: fields are copied before anything nested is emitted.
// =============================================================================
import * as THREE from 'three';
import {
  G, C, on, emit, clamp, clamp01, lerp, angleDelta, distSq2, dist2, inArc, inLine, makeRng, rand, heightAt, slopeAt, waterDepthAt,
  heroStats, activeHeroId, anyHeroAlive, addBuff, grant, checkCond, defFactor, weaponByUid, maxStamina, yawTo,
} from './core.js';
import { HEROES, HERO_IDS, WEAPONS, ELEMENT_IDS, WEATHER, WAYPOINT_MAP } from './data.js';
import { toonMat, glowMat, addOutline, instancedOutline, part, mergeGeometries } from './toon.js';
import {
  HUNT_TUNE as TUNE, BLOWS, TOLLS, HUNT_SLATE, HUNT_BENCH, HUNT_AREAS, HUNT_CAMPS, HAZARD_KINDS, HUNT_HAZARDS, ANSWER_KIND, ANSWERS, BEASTS,
  ARMOR_PIECES, ARMOR_SLOTS, ARMOR_UPGRADE, HUNT_TOOLS, TOOL_IDS, SUPPERS, HUNTS, MARKS, MODIFIERS, LORE, CONDITION, HUNT_KEYS, HUNT_TEXT,
  routeBetween, matOf, dropTable, fightStats,
} from './huntdata.js';
import * as beasts from './beasts.js';
import * as drama from './worldboss/drama.js';
import * as together from './hunts/together.js';
import { canParry, equippedType, kitOf, weaponTypeOf } from './arms.js';
import * as gear from './huntgear.js';
import * as huntui from './huntui.js';

const PI = Math.PI, TAU = PI * 2;
const CORE_ID = TUNE.coreId, GUARD = TUNE.guard, TRAIL = TUNE.trail;
const EMPTY = {};
const ALL_EL = ['none'].concat(ELEMENT_IDS);
const TOLL_IDS = Object.keys(TOLLS);
const START_NEAR = 90;            // m: the clock starts this close to the camp or a ground (HUNT.md 7.6)
const HIDE_FAR = 70;              // m: the core entity stays hidden beyond this until revealed (HUNT.md 3.3)
const MUSIC_NEAR = 80;            // m: trail music starts this close (HUNT.md 10)
const STONE_R = 1.7;              // m: ground boulders (HUNT.md 7.7)
const REST_REFUSE = 40;           // m: no resting while an aware beast is this close (HUNT.md 7.6)
const STREAM_IN = 150, STREAM_OUT = 175;    // m: world dressing is shown and solid only near the hero
const PARRY_POISE = 16, PERFECT_POISE = 34; // only for the built-in window while src/systems is missing (its DEFENCE table)
const LEAVE_MAX = 16;             // s: a leaving beast is removed after this even if nobody says 'gone'

// ---- small helpers ----------------------------------------------------------------------------------------------
const _warned = Object.create(null);
function warnOnce(key, err) {
  if (_warned[key]) return;
  _warned[key] = true;
  console.warn('[hunt] ' + key, err || '');
}
/** Call a sibling's function by name; a missing or throwing sibling never stops the hunt. */
function callOn(mod, label, name, a, b, c, d) {
  const f = mod && mod[name];
  if (typeof f !== 'function') return undefined;
  try { return f(a, b, c, d); } catch (err) { warnOnce(label + '.' + name + ' failed', err); return undefined; }
}
const beastCall = (name, a, b, c, d) => callOn(G.sys.beasts || beasts, 'beasts', name, a, b, c, d);
const gearCall = (name, a, b, c, d) => callOn(G.sys.huntgear || gear, 'huntgear', name, a, b, c, d);
const uiCall = (name, a, b) => callOn(G.sys.huntui || huntui, 'huntui', name, a, b);
const play = (name, x, z, vol, pitch) => {
  const a = G.sys.audio;
  if (!a || !a.play) return;
  _snd.x = x; _snd.z = z; _snd.vol = vol === undefined ? 1 : vol; _snd.pitch = pitch === undefined ? 1 : pitch;
  try { a.play(name, _snd); } catch (err) { warnOnce('audio.play', err); }
};
const _snd = { x: undefined, z: undefined, vol: 1, pitch: 1 };
function fx(type, o) {
  const f = G.sys.fx;
  if (!f || !f.spawn) return 0;
  try { return f.spawn(type, o) || 0; } catch (err) { warnOnce('fx.spawn ' + type, err); return 0; }
}
function fxKill(h) { if (h && G.sys.fx && G.sys.fx.kill) { try { G.sys.fx.kill(h); } catch (err) { warnOnce('fx.kill', err); } } }
function shake(amp, dur) { if (G.sys.fx && G.sys.fx.shake) { try { G.sys.fx.shake(amp, dur || 0.3); } catch (err) { warnOnce('fx.shake', err); } } }
function hitstop(t) { G.time.hitstop = Math.max(G.time.hitstop || 0, t); }
function toast(text, kind, icon) { emit('toast', { text, kind: kind || 'info', icon }); }
function saveSoon() { emit('save:request', EMPTY); }
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const groundY = (x, z) => Math.max(heightAt(x, z), 0);
const perk = (hero, key) => num(gearCall('perk', hero, key), 0);
/** Has the player got the timed defence of src/systems? Then parry, cover and cues are its business. */
const defence = () => G.sys.defence || (G.sys.systems && G.sys.systems.defence) || null;
const ok = (o) => Object.assign({ ok: true }, o);
const no = (reason) => ({ ok: false, reason: reason || HUNT_TEXT.cannot.mode });

// =============================================================================
// 1. SAVE SLICE (JSON only; read again on every call because newGame / applySave replace G.world)
// =============================================================================
let okSlice = null;               // the object that has been checked; a different object is checked again
const PHASES = { taken: 1, track: 1, fight: 1, quelled: 1, done: 1, failed: 1 };

function cleanFlags(src, known) { const o = {}; if (isObj(src)) for (const k in src) if (src[k] && (!known || known[k])) o[k] = true; return o; }
function cleanNums(src, known, lo, hi) {
  const o = {};
  if (isObj(src)) for (const k in src) if ((!known || known[k]) && Number.isFinite(src[k])) o[k] = clamp(src[k], lo, hi);
  return o;
}
function repair(s) {
  s.v = TUNE.saveVersion;
  s.mark = clamp(Math.round(num(s.mark, 1)), 1, MARKS.length);
  s.seen = !!s.seen;
  const tally = isObj(s.tally) ? s.tally : {}; s.tally = {};
  for (const id in tally) if (BEASTS[id] && isObj(tally[id])) {
    const t = tally[id];
    s.tally[id] = { quelled: Math.max(0, num(t.quelled, 0)), failed: Math.max(0, num(t.failed, 0)), best: num(t.best, 0), min: num(t.min, 0), max: num(t.max, 0) };
  }
  const done = isObj(s.done) ? s.done : {}; s.done = {};
  for (const id in done) if (HUNTS[id] && isObj(done[id])) s.done[id] = { n: Math.max(1, num(done[id].n, 1)), best: num(done[id].best, 0) };
  const posted = isObj(s.posted) ? s.posted : {};
  s.posted = { day: num(posted.day, 0), done: cleanFlags(posted.done) };
  s.camps = cleanFlags(s.camps, HUNT_CAMPS);
  const lore = isObj(s.lore) ? s.lore : {}; s.lore = {};
  for (const id in lore) if (BEASTS[id] && isObj(lore[id])) s.lore[id] = { pts: Math.max(0, num(lore[id].pts, 0)), seen: cleanFlags(lore[id].seen) };
  const armor = isObj(s.armor) ? s.armor : {}, worn = isObj(armor.worn) ? armor.worn : {};
  s.armor = { owned: cleanNums(armor.owned, ARMOR_PIECES, 1, ARMOR_UPGRADE.max), worn: {} };
  for (const id in HEROES) {
    const w = isObj(worn[id]) ? worn[id] : EMPTY, o = {};
    for (const slot of ARMOR_SLOTS) { const p = ARMOR_PIECES[w[slot]]; o[slot] = p && s.armor.owned[w[slot]] && (!p.slot || p.slot === slot) ? w[slot] : null; }
    s.armor.worn[id] = o;
  }
  s.belt = cleanNums(s.belt, HUNT_TOOLS, 0, 99);
  for (const id in s.belt) s.belt[id] = Math.floor(s.belt[id]);
  if (!HUNT_TOOLS[s.beltSel]) s.beltSel = 'suntonic';
  const temper = isObj(s.temper) ? s.temper : {}; s.temper = {};
  for (const id in HEROES) s.temper[id] = clamp(num(temper[id], TUNE.temper.start), 0, TUNE.temper.max);
  const sup = s.supper && s.supper.id ? s.supper.id : s.supper;
  if (!(typeof sup === 'string' && SUPPERS[sup])) s.supper = null;
  s.run = repairRun(s.run);
  return s;
}
function repairRun(r) {
  if (!isObj(r) || !BEASTS[r.beastId] || typeof r.writId !== 'string' || !PHASES[r.phase] || !isObj(r.beast)) return null;
  if (r.guest && r.phase !== 'quelled') return repairRun(r.kept);                         // a friend's hunt is not saved, the writ it interrupted is
  if (!HUNTS[r.writId] && r.writId.slice(0, 2) !== 'p_') return null;
  const data = BEASTS[r.beastId], b = r.beast;
  if (!(num(b.maxHp, 0) > 0)) return null;
  r.mod = MODIFIERS[r.mod] ? r.mod : null;
  r.hard = !!r.hard;
  r.seed = num(r.seed, 1) >>> 0;
  r.t = Math.max(0, num(r.t, 0));
  r.limit = Math.max(60, num(r.limit, 1200));
  r.wicks = Math.max(1, Math.round(num(r.wicks, TUNE.wicks)));
  r.downs = Math.max(0, Math.round(num(r.downs, 0)));
  if (!HUNT_CAMPS[r.campId]) r.campId = data.camp;
  r.trail = clamp(num(r.trail, 0), 0, TRAIL.need);
  r.signs = Array.isArray(r.signs) ? r.signs.map((v) => !!v) : [];
  r.supperEaten = !!r.supperEaten;
  r.breaks = Math.max(0, num(r.breaks, 0));
  r.quellT = clamp(num(r.quellT, TUNE.quellTime), 0, TUNE.quellTime);
  r.markT = Math.max(0, num(r.markT, 0));
  r.got = cleanNums(r.got, null, 0, 1e6);
  r.gleans = (Array.isArray(r.gleans) ? r.gleans : []).filter((g) => isObj(g) && (g.kind === 'body' || g.kind === 'tail') && Number.isFinite(g.x) && Number.isFinite(g.z))
    .map((g) => ({ id: g.kind, kind: g.kind, x: g.x, z: g.z, left: Math.max(0, Math.round(num(g.left, 0))), rolls: Array.isArray(g.rolls) ? g.rolls.filter((k) => typeof k === 'string') : [] }));
  const start = HUNT_AREAS[data.areas[0]];
  b.hp = clamp(num(b.hp, b.maxHp), 0, b.maxHp);
  b.x = num(b.x, start.x); b.z = num(b.z, start.z);
  if (!HUNT_AREAS[b.area]) b.area = data.areas[0];
  b.scale = clamp(num(b.scale, 1), 0.5, 2);
  b.anger = Math.max(0, num(b.anger, 0)); b.vigor = clamp(num(b.vigor, TUNE.vigor.max), 0, TUNE.vigor.max); b.gauge = Math.max(0, num(b.gauge, 0));
  b.stages = cleanNums(b.stages, null, 0, 9); b.severed = cleanFlags(b.severed);
  b.tolls = cleanNums(b.tolls, TOLLS, 0, 1e6); b.counts = cleanNums(b.counts, null, 0, 1e9);
  return r;
}
function slice() {
  let s = G.world.hunt;
  if (!isObj(s)) { s = {}; G.world.hunt = s; okSlice = null; }
  if (s !== okSlice || !s.belt || !s.camps || !s.armor || !s.lore || !s.tally || !s.done || !s.posted || !s.temper) { repair(s); okSlice = s; }
  return s;
}
/** The run without creating anything (safe on the title screen). */
function curRun() { const s = G.world && G.world.hunt; return s && s === okSlice ? s.run : (s ? slice().run : null); }

// =============================================================================
// 2. RUNTIME STATE (rebuilt from the slice on 'game:start'; nothing here is saved)
// =============================================================================
const R = {
  writ: null, mod: null, set: EMPTY, data: null,        // of the running writ
  b: null, core: null, maxHp: 1, k: 1, P: [],           // beast, entity, threshold scale, per-part accumulators
  lvl: { hp: 1, atk: 1, def: 1, level: 1, xp: 0 },
  engaged: false, revealedOnce: false, leaveT: 0, leaving: false, finishT: 0, dist: 1e9,
  pendFail: null, pendCamp: false, drowse: false, sneakT: -99, quellPend: false, depth: 0, stagT: -99,
  chimeT: 0, chimeX: 0, chimeZ: 0, cling: 0, music: null, syncT: 0, scanT: 0, printX: 0, printZ: 0, pulseCd: 0, pullV: 0, pullX: 0, pullZ: 0,
  coreY: 0, coreMissed: false, vaultT: 0, vault: -1, darkTold: false,
  aim: -1, dt: 0, t: 0,                                 // t: simulated seconds since boot, hit-stop included
};
const SCENE = { scene: null, camera: null };
/** Everything the hero is doing for the hunt right now. */
const H = {
  anim: '', animHero: '', actX: 0, actZ: 0, actKind: '', dashT: -99, dashUsed: true,
  braceKey: false, braceHeld: 0, bracing: false, guardT: 0, whiffT: 0, guardAge: 9,
  riposteT: 0, springT: 0, recoil: false,
  cast: null, castT: 0, castDone: false, want: '', wantHero: '', wantT: 0, honeT: 0, honeN: 0, honing: false,
  glean: null, gleanT: 0, gleanX: 0, gleanZ: 0,
  healT: 0, healGap: 0.3, healLeft: 0, healFrac: 0, healFlat: 0, healHero: '',
  slow: 1, hazardSlow: 1,
};
const running = (r) => !!r && (r.phase === 'track' || r.phase === 'fight');
const alive = () => !!R.b && running(curRun()) && R.b.state !== 'quelled' && R.b.state !== 'gone';
const fighting = () => { const b = R.b; return !!b && b.aware && b.state !== 'quelled' && b.state !== 'leave' && b.state !== 'gone' && running(curRun()); };
/** Is a great beast fighting here? Common monsters and animals near it leave its hunters alone. */
const quiet = (x, z) => (fighting() && distSq2(x, z, R.b.x, R.b.z) < 45 * 45) || together.fightNear(x, z, 45);      // a hunt of others counts too
/** Send a command to the beast (HUNT.md 5.6). false when refused. */
let inCmd = false;
function cmd(name, arg) {
  if (!R.b) return false;
  if (name !== 'quell' && name !== 'leave' && together.mirror()) return together.ask(name, arg);
  const was = inCmd;
  inCmd = true;
  const done = !!beastCall('command', R.b, name, arg || EMPTY);
  inCmd = was;
  return done;
}
const lorePlus = (kind, key) => (R.data ? gearCall('addLore', R.data.id, kind, key) : undefined);
function loreRank(beastId) { const l = gearCall('lore', beastId); return l ? num(l.rank, 0) : 0; }

// =============================================================================
// 3. DAMAGE-NUMBER SETTING (HUNT.md 3.6): one variable, idempotent restore
// =============================================================================
let numHeld = false, numKeep = true;
function numHold() { if (!numHeld) { numKeep = G.settings.dmgNumbers; numHeld = true; } G.settings.dmgNumbers = false; }
function numRestore() { if (numHeld) { G.settings.dmgNumbers = numKeep; numHeld = false; } }

// =============================================================================
// 4. THE CORE ENTITY (HUNT.md 3.3)
// =============================================================================
const cap = { open: false, dmg: 0, poise: 0 };
function capture(dmg) {
  if (!(dmg > 0) || !alive()) return;
  cap.open = true; cap.dmg += dmg;
  numHold();
}
function capturePoise(p) { if (p > 0 && alive()) cap.poise += p; }
function makeCore() {
  const r = curRun(), d = R.data, b = R.b, id = 'hunt_' + d.id;
  const resist = {};
  for (const e of ALL_EL) resist[e] = 0;
  const core = {
    id: CORE_ID, defId: id, group: 'hunt', boss: true, elite: false, name: d.name, tag: 'beast', level: R.lvl.level, atk: R.lvl.atk, defense: R.lvl.def,
    maxHp: R.maxHp, maxPoise: 1e6, x: b.x, y: groundY(b.x, b.z), z: b.z, yaw: b.yaw || 0, radius: 1, height: 1.2, hover: 0,
    alive: true, removed: false, hidden: true, aggro: false, _dying: true, _deathT: 0, _deathDur: Infinity, _rig: null, state: 'dormant',
    campId: null, shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, knockX: 0, knockZ: 0, hitFlash: 0, taunt: null,
    invuln: false, mesh: null, spawnX: b.x, spawnZ: b.z, stateT: 0, hunt: true, ownCues: true, unseen: true,
    def: { id, name: d.name, tag: 'beast', element: d.element, resist, drops: [], glint: [0, 0], attacks: [] },
  };
  const hpNow = () => { const run = curRun(); return run && run === r ? Math.max(1, run.beast.hp) : 1; };
  Object.defineProperty(core, 'hp', { enumerable: true, get: hpNow, set: (v) => { if (R.core === core) capture(hpNow() - v); } });
  Object.defineProperty(core, 'poise', { enumerable: true, get: () => 1e6, set: (v) => { if (R.core === core) capturePoise(1e6 - v); } });
  Object.defineProperty(core, 'staggerT', { enumerable: true, get: () => 0, set() {} });
  return core;
}
let coreLeft = false;                                   // a dropped entity still stands in G.enemies
/** Take dropped entities out of the list. Only from the main phase: combat.js may be walking the list on a killing blow. */
function sweepCore() {
  coreLeft = false;
  for (let i = G.enemies.length - 1; i >= 0; i--) if (G.enemies[i].id === CORE_ID && G.enemies[i] !== R.core) G.enemies.splice(i, 1);
}
function dropCore() {
  const c = R.core;
  if (!c) return;
  c.alive = false; c.removed = true; c.aggro = false; c.hidden = true;
  R.core = null; coreLeft = true; R.coreMissed = false;
  if (G.player.targetId === CORE_ID) { G.player.targetId = 0; G.player.lockOn = false; }
  cap.open = false; cap.dmg = 0; cap.poise = 0;
}
/** Keep the entity in G.enemies while its beast can be fought, and out of it otherwise. */
function recoverCore() {
  const list = G.enemies;
  if (!alive()) { if (R.core) dropCore(); if (coreLeft) sweepCore(); return; }
  if (!R.core || R.core.removed) {
    R.core = makeCore();
    F.part = -1;
    sweepCore();
  }
  if (list.indexOf(R.core) < 0) list.push(R.core);
}

// =============================================================================
// 5. FOCUS: which part is being hit (HUNT.md 3.4) and what a hit on it is worth (3.5)
// =============================================================================
const F = { part: -1, kind: 'normal', hero: '', holdT: 0 };
const _m = { q: 1, x: 1, z: 1 };                      // result of value()
const _n = { x: 0, y: 0, z: 0, k: 0, d: 0, low: 0, high: 0 };   // result of nearOn()
const OVER = {};                                     // blowOverride as [hero][anim | kind]
for (const k in TUNE.blowOverride) { const i = k.indexOf(':'); (OVER[k.slice(0, i)] || (OVER[k.slice(0, i)] = {}))[k.slice(i + 1)] = TUNE.blowOverride[k]; }

function weaponKind(hero) {
  return weaponTypeOf(hero);
}
function blowOf(hero, kind) {
  const type = weaponKind(hero), own = HEROES[hero] && HEROES[hero].weaponType === type, o = own || kind === 'skill' || kind === 'ult' ? OVER[hero] : OVER[HERO_IDS.find((id) => HEROES[id].weaponType === type)];      // the haft of a glaive is a haft in any hands
  if (o) {
    if ((kind === 'normal' || kind === 'charged') && H.animHero === hero && H.actKind === kind && o[H.anim]) return o[H.anim];
    if (o[kind]) return o[kind];
  }
  return TUNE.blow[type] || 'edge';
}
const partLive = (i) => { const b = R.b, p = b && b.parts[i]; return !!p && p.active && !p.severed && !b.buried; };

/** Point of part i's capsule nearest to (px, pz) seen from above. */
function nearOn(i, px, pz) {
  const c = R.b.caps, o = i * 7, ax = c[o], ay = c[o + 1], az = c[o + 2], dx = c[o + 3] - ax, dy = c[o + 4] - ay, dz = c[o + 5] - az, r = c[o + 6];
  const l2 = dx * dx + dz * dz, k = l2 > 1e-6 ? clamp01(((px - ax) * dx + (pz - az) * dz) / l2) : 0.5;
  _n.k = k; _n.x = ax + dx * k; _n.y = ay + dy * k; _n.z = az + dz * k;
  _n.d = Math.hypot(px - _n.x, pz - _n.z) - r;
  _n.low = Math.min(ay, ay + dy) - r; _n.high = Math.max(ay, ay + dy) + r;
  return _n;
}
function beastElem(el) {
  const d = R.data, w = R.b.weather;
  if (w && w.element && d.weather) return el === w.element ? num(d.weather.own, 0.35) : w.best && w.best.indexOf(el) >= 0 ? num(d.weather.bestMul, 1.35) : num(d.weather.other, 0.95);
  const v = d.elem && d.elem[el];
  return v === undefined ? 1 : v;
}
/** Fill _m with Z (zone), Q (quality multiplier) and X (situation) of a blow on part i. */
function value(i, blow, kind, el, hero) {
  const b = R.b, p = b.parts[i], d = p.data, bi = BLOWS.indexOf(blow), gs = b.gaugeState, wounded = p.broken || p.stage > 0;
  const zone = gs && gs.zone && gs.zone[d.id] && !wounded ? gs.zone[d.id] : b.open && d.open ? d.open : wounded && d.after ? d.after : d.zone;
  const Z = num(zone[bi], 1), share = TUNE.zoneShare[kind] === undefined ? TUNE.zoneShareDefault : TUNE.zoneShare[kind];
  const E = el === 'none' ? 1 : beastElem(el) * (d.el && d.el[el] !== undefined ? d.el[el] : 1);
  const Q = lerp(1, Z, share) * E, weaponHit = kind === 'normal' || kind === 'charged' || kind === 'plunge', asleep = b.state === 'sleep';
  let X = 1;
  if (b.open && !asleep) X *= TUNE.openMul * (1 + perk(hero, 'open'));
  if (weaponHit) { const t = gearCall('temperTier', hero); X *= 1 + (t ? num(t.atk, 0) : 0); }
  if (Q >= TUNE.quality[0].min) X *= 1 + perk(hero, 'tender') + (b.dazzleT > 0 ? TOLLS.lumen.tender : 0);
  if (asleep) X *= Math.max(TUNE.wakeMul, R.drowse ? TOLLS.bloom.mul : 0);
  else if (unaware()) X *= TUNE.sneakMul;
  if (H.riposteT > 0 && hero === 'sorrel' && kind !== 'dot' && kind !== 'reaction') X *= GUARD.sorrel.mul;
  const h = G.party.heroes[hero];
  if (h) { const low = perk(hero, 'lowDmg'); if (low && h.hp < heroStats(hero).maxHp * 0.4) X *= 1 + low; }
  _m.z = Z; _m.q = Q; _m.x = X;
  return _m;
}
/** The first blow on a beast that has not noticed anyone (and is not simply on its way off after a fight). */
const unaware = () => { const b = R.b; return !b.aware && !b.rage && R.t - R.sneakT > 6 && (b.state === 'idle' || b.state === 'travel' || b.state === 'feed' || b.state === 'alert'); };

function fillResist() {
  const c = R.core, i = F.part;
  if (!c || i < 0) return;
  const res = c.def.resist, blow = blowOf(F.hero, F.kind);
  for (let e = 0; e < ALL_EL.length; e++) { value(i, blow, F.kind, ALL_EL[e], F.hero); res[ALL_EL[e]] = 1 - _m.q * _m.x; }
}
/**
 * Move the core entity onto part i. Without a contact point it stands on the capsule point nearest the hero.
 * A contact (from a swing test or a projectile) is used as it is, with the full capsule radius, so that combat.js agrees.
 */
function setFocus(i, kind, hero, cx, cy, cz) {
  const c = R.core, b = R.b;
  if (!c || !b || !b.parts[i]) return false;
  const p = G.player.pos, r = b.caps[i * 7 + 6];
  nearOn(i, p.x, p.z);
  const touch = cx !== undefined;
  c.x = touch ? cx : _n.x; c.z = touch ? cz : _n.z;
  c.height = Math.max(1.2, r * 2);
  // Bows and foci aim at the entity, so for them a part out of melee reach keeps its true height; blades get the clamp.
  const type = cy === undefined && !touch && _n.low > p.y + 2.9 ? weaponKind(hero) : '';
  c.y = cy !== undefined ? cy - c.height * 0.5 : type === 'bow' || type === 'focus' ? _n.y - c.height * 0.5 : clamp(_n.low, p.y - 1.0, p.y + 2.9);
  c.radius = touch ? Math.max(0.45, r) : clamp(r, 0.45, 2.2);
  R.coreMissed = false;
  F.part = i; F.kind = kind; F.hero = hero;
  fillResist();
  return true;
}
/** Part the hero is closest to and could reach; the chosen (aimed) one wins while it can be hit. */
function idleFocus(dt) {
  const b = R.b, hero = activeHeroId(), p = G.player.pos;
  if (R.aim >= 0 && !partLive(R.aim)) R.aim = -1;
  F.holdT -= dt;
  if (R.aim >= 0) { F.part = R.aim; F.holdT = 0; }
  else if (F.part < 0 || !partLive(F.part) || F.holdT <= 0) {
    let best = -1, bs = 1e9;
    for (let i = 0; i < b.parts.length; i++) {
      if (!partLive(i)) continue;
      nearOn(i, p.x, p.z);
      let s = Math.max(0, _n.d);
      if (_n.low > p.y + TUNE.reach.melee || _n.high < p.y - TUNE.reach.below) s += 100 + Math.abs(_n.low - p.y);
      if (i === F.part) s -= 0.25;
      if (s < bs) { bs = s; best = i; }
    }
    if (best !== F.part) { F.part = best; F.holdT = TUNE.focusHold; }
  }
  const c = R.core;
  if (F.part >= 0) { setFocus(F.part, 'normal', hero); return; }
  R.coreMissed = false; c.x = b.x; c.z = b.z; c.y = p.y - 40; c.radius = 0.45; c.height = 1.2;        // buried: nothing to hit
}

// ---- melee: find the part a swing really touches, before combat.js collects its targets
const _line = { ox: 0, oz: 0, len: 0 };
function shapeHits(sh, ox, oz, yaw, px, pz, pad) {
  switch (sh.type) {
    case 'arc': return inArc(ox, oz, yaw, sh.range, sh.arc, px, pz, pad);
    case 'circle': { const off = sh.offset || 0, r = sh.radius + pad; return distSq2(ox + Math.sin(yaw) * off, oz + Math.cos(yaw) * off, px, pz) <= r * r; }
    case 'line': return inLine(_line.ox, _line.oz, yaw, _line.len, sh.width, px, pz, pad);
    default: return false;
  }
}
const _hitPt = { x: 0, z: 0 };
function touches(i, e) {
  const sh = e.shape, c = R.b.caps, o = i * 7, r = c[o + 6];
  nearOn(i, e.x, e.z);
  if (shapeHits(sh, e.x, e.z, e.yaw, _n.x, _n.z, r)) { _hitPt.x = _n.x; _hitPt.z = _n.z; return true; }
  for (let s = 0; s <= 4; s++) {
    const k = s * 0.25, x = c[o] + (c[o + 3] - c[o]) * k, z = c[o + 2] + (c[o + 5] - c[o + 2]) * k;
    if (shapeHits(sh, e.x, e.z, e.yaw, x, z, r)) { _hitPt.x = x; _hitPt.z = z; return true; }
  }
  return false;
}
function onSwing(e) {
  const c = R.core;
  if (!c || !e || !e.shape || e.shape.type === 'proj' || !alive()) return;
  const sh = e.shape, reach = e.kind === 'plunge' ? TUNE.reach.plunge : TUNE.reach.melee;
  if (sh.type === 'line') {                            // combat.js stretches a dash-slash back to where it began
    _line.ox = e.x; _line.oz = e.z; _line.len = sh.length;
    const hd = kitOf(e.heroId), act = hd && (e.kind === 'normal' ? hd.normal[e.index] : hd[e.kind]), m = act && act.motion;
    if (m && m.dist > 0) {
      const back = Math.min((e.x - H.actX) * Math.sin(e.yaw) + (e.z - H.actZ) * Math.cos(e.yaw), m.dist);
      if (back > 0) { _line.ox -= Math.sin(e.yaw) * back; _line.oz -= Math.cos(e.yaw) * back; _line.len += back; }
    }
  }
  let best = -1, bs = 1e9, bx = 0, bz = 0;
  for (let i = 0; i < R.b.parts.length; i++) {
    if (!partLive(i)) continue;
    if (!touches(i, e)) continue;                      // leaves _n for this part
    if (_n.low > e.y + reach || _n.high < e.y - TUNE.reach.below) continue;
    const s = i === R.vault ? -9 : i === R.aim ? -1 : (e.kind === 'plunge' && R.b.parts[i].data.back ? -0.6 : 0) + Math.abs(angleDelta(e.yaw, Math.atan2(_hitPt.x - e.x, _hitPt.z - e.z))) + 0.15 * Math.max(0, _n.d);
    if (s < bs) { bs = s; best = i; bx = _hitPt.x; bz = _hitPt.z; }
  }
  if (best >= 0) { setFocus(best, e.kind, e.heroId, bx, undefined, bz); F.holdT = TUNE.focusHold; return; }
  // out of combat's height window: every shape misses. late() puts it back before player.js reads it
  if (!R.coreMissed) { R.coreMissed = true; R.coreY = c.y; }
  c.y = R.coreY - 200;
}

// ---- projectiles: put the core where the next arrow lands
const held = [];                                       // shots kept back one frame: { pr, id, vx, vy, vz }
for (let i = 0; i < 24; i++) held.push({ pr: null, id: 0, vx: 0, vy: 0, vz: 0 });
let heldN = 0;
function releaseShots() {
  for (let i = 0; i < heldN; i++) {
    const h = held[i], p = h.pr;
    if (p && p.alive && p.id === h.id) { p.vx = h.vx; p.vy = h.vy; p.vz = h.vz; }
    h.pr = null;
  }
  heldN = 0;
}
/** Smallest s in 0..1 at which the segment P + s*D comes within rr of capsule i, or 2. */
function shotTime(i, px, py, pz, dx, dy, dz, pad) {
  const c = R.b.caps, o = i * 7, ax = c[o], ay = c[o + 1], az = c[o + 2], ex = c[o + 3] - ax, ey = c[o + 4] - ay, ez = c[o + 5] - az, rr = c[o + 6] + pad;
  const e2 = ex * ex + ey * ey + ez * ez, len = Math.hypot(dx, dy, dz), n = Math.max(1, Math.min(8, Math.ceil(len / (rr * 0.6))));
  for (let s = 0; s <= n; s++) {
    const t = s / n, x = px + dx * t, y = py + dy * t, z = pz + dz * t;
    const k = e2 > 1e-6 ? clamp01(((x - ax) * ex + (y - ay) * ey + (z - az) * ez) / e2) : 0;
    const qx = x - ax - ex * k, qy = y - ay - ey * k, qz = z - az - ez * k;
    if (qx * qx + qy * qy + qz * qz <= rr * rr) return t;
  }
  return 2;
}
const _first = { pr: null, part: -1, t: 2, x: 0, y: 0, z: 0 };
function routeShots(dt) {
  const list = G.projectiles, c = R.core;
  if (!list || !list.length || !(dt > 0)) return;
  _first.pr = null; _first.t = 2;
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < list.length; j++) {
      const pr = list[j];
      if (!pr || !pr.alive || pr.owner !== 'hero' || (pr._hit && pr._hit.indexOf(CORE_ID) >= 0) || (pr._arm > 0 && pr.age < pr._arm)) continue;
      if (pass === 1 && pr === _first.pr) continue;
      const dx = pr.vx * dt, dy = pr.vy * dt, dz = pr.vz * dt;
      let bt = 2, bi = -1;
      for (let i = 0; i < R.b.parts.length; i++) {
        if (!partLive(i)) continue;
        const t = shotTime(i, pr.x, pr.y, pr.z, dx, dy, dz, pr.radius);
        if (t < bt || (t === bt && t < 2 && i === R.aim)) { bt = t; bi = i; }
      }
      if (bi < 0) continue;
      if (pass === 0) {
        if (bt < _first.t) { _first.pr = pr; _first.part = bi; _first.t = bt; _first.x = pr.x + dx * bt; _first.y = pr.y + dy * bt; _first.z = pr.z + dz * bt; }
      } else if (heldN < held.length && bi !== _first.part) {
        const h = held[heldN++];
        h.pr = pr; h.id = pr.id; h.vx = pr.vx; h.vy = pr.vy; h.vz = pr.vz;
        pr.vx = 0; pr.vy = 0; pr.vz = 0;
      }
    }
    if (!_first.pr) {
      // nothing arrives this frame: a shot must not land on the idle focus through the air beside the animal
      return;
    }
    if (pass === 0) { setFocus(_first.part, _first.pr.kind, _first.pr.heroId || activeHeroId(), _first.x, _first.y, _first.z); F.holdT = TUNE.focusHold; }
  }
  c.radius = Math.max(0.45, R.b.caps[_first.part * 7 + 6]);
  _first.pr = null;
}

// =============================================================================
// 6. WOUNDS (HUNT.md 3.5 finalise, 7.3)
// =============================================================================
const _note = { dmg: 0, frac: 0, element: 'none', heroId: '', partIndex: 0, sneak: false, dot: false };
const _hh = { partIndex: 0, partId: '', amount: 0, q: 1, zone: 1, blow: 'edge', kind: 'normal', element: 'none', crit: false, heroId: '', x: 0, y: 0, z: 0, open: false };
const _wEv = { partId: '', dur: 0, why: '' };
const _bEv = { partId: '', part: '', stage: 0, name: '', say: '' };
const _tEv = { id: '', dur: 0 };
const newPart = () => ({ dmg: 0, sever: 0, flinch: 0, trip: 0, nFlinch: 0, nTrip: 0 });

function stagger() { R.stagT = R.t; emit('hunt:stagger', EMPTY); }
function wEvent(type, i, dur, why) {
  _wEv.partId = i >= 0 && R.b.parts[i] ? R.b.parts[i].id : ''; _wEv.dur = dur; _wEv.why = why;
  emit(type, _wEv);
}
/** A flinch or a flash can bring a flying beast down: that is a topple like any other, and the player must feel it. */
function fell(i) {
  if (!R.b || R.b.state !== 'topple') return false;
  hitstop(TUNE.stop.topple); shake(TUNE.shake.topple, 0.4); wEvent('hunt:topple', i, num(R.b.stateDur, TUNE.wingCrashDur), 'fall'); stagger();
  return true;
}
function doFlinch(i, why) {
  if (!cmd('flinch', { partIndex: i, dur: TUNE.flinchDur })) return false;
  if (fell(i)) return true;
  hitstop(TUNE.stop.flinch); wEvent('hunt:flinch', i, TUNE.flinchDur, why || 'blow'); stagger();
  return true;
}
function doTrip(i, dur, why) {
  const id = R.b.parts[i] ? R.b.parts[i].id : '';
  if (!cmd('trip', { dur, side: /L$/.test(id) ? -1 : /R$/.test(id) ? 1 : rand() < 0.5 ? -1 : 1 })) return false;
  hitstop(TUNE.stop.trip); wEvent('hunt:trip', i, dur, why || 'leg'); stagger();
  return true;
}
function doTopple(i, dur, why) {
  if (!cmd('topple', { dur, why })) return false;
  hitstop(TUNE.stop.topple); shake(TUNE.shake.topple, 0.4); wEvent('hunt:topple', i, dur, why); stagger();
  return true;
}
function doBound(dur, by) {
  if (!cmd('bound', { dur, by })) return false;
  play('ward:gain', R.b.x, R.b.z); stagger();
  return true;
}

/** Damage that counts toward breaking and severing part i. */
function wearPart(i, dmg, blow) {
  const b = R.b, p = b.parts[i], d = p.data, P = R.P[i], beast = curRun().beast;
  if (!(dmg > 0) || p.severed) return;
  if (together.wear(i, dmg)) return;
  const stage = beast.stages[d.id] || 0;
  if (d.brk && stage < d.brk.length) {
    P.dmg += dmg;
    if (P.dmg >= d.brk[stage] * R.k) { P.dmg = 0; breakPart(i, stage + 1); }
  }
  if (d.sever > 0 && !beast.severed[d.id] && blow !== 'haft') {
    P.sever += dmg;
    if (P.sever >= d.sever * R.k) { P.sever = 0; severPart(i); }
  }
}
function breakEvent(type, d, stage) {
  _bEv.partId = d.id; _bEv.part = d.id; _bEv.stage = stage; _bEv.name = d.name; _bEv.say = (d.onBreak && d.onBreak.say) || '';
  emit(type, _bEv);
}
function breakPart(i, stage) {
  const b = R.b, d = b.parts[i].data, run = curRun();
  if (stage === 1) run.breaks++;
  run.beast.stages[d.id] = stage;
  beastCall('applyBreak', b, i, stage);
  hitstop(TUNE.stop.break); shake(TUNE.shake.break, 0.35);
  beastCall('capPoint', b, i, 0.5, _pt);
  fx('elemBurst', { x: _pt.x, y: _pt.y, z: _pt.z, radius: 1.6, element: R.data.element });
  play('shield:break', _pt.x, _pt.z);
  lorePlus('partFirst', d.id); lorePlus('partBreak', d.id);
  breakEvent('hunt:break', d, stage);
  if (run.beast.hp > 0) {
    if (d.onBreak && d.onBreak.topple) doTopple(i, TUNE.toppleDur, 'leg');
    else if (!b.open) doTrip(i, TUNE.breakStuns, 'break');
  }
  saveSoon();
}
function severPart(i) {
  const b = R.b, d = b.parts[i].data, run = curRun();
  run.breaks++;
  run.beast.severed[d.id] = true;
  beastCall('capPoint', b, i, 0.5, _pt);
  beastCall('applySever', b, i);
  hitstop(TUNE.stop.sever); shake(TUNE.shake.break, 0.45);
  play('shield:break', _pt.x, _pt.z, 1, 0.8);
  lorePlus('partFirst', d.id); lorePlus('partBreak', d.id);
  if (dropTable(R.data.id, 'tail')) addGlean('tail', _pt.x, _pt.z, TUNE.gleanTail, []);
  breakEvent('hunt:sever', d, 1);
  if (run.beast.hp > 0 && !b.open) doTrip(i, TUNE.breakStuns, 'sever');
  saveSoon();
}
const _pt = { x: 0, y: 0, z: 0 };

// ---- tolls (status build-up)
const tollNeed = (id) => TUNE.toll.need * Math.pow(TUNE.toll.growth, curRun().beast.counts['toll:' + id] || 0);
function tollBusy(id) {
  const b = R.b;
  switch (TOLLS[id].effect) {
    case 'hold': return b.state === 'held';
    case 'bind': return b.state === 'bound';
    case 'sleep': return b.state === 'sleep';
    case 'slow': return b.waterlogT > 0;
    case 'dazzle': return b.dazzleT > 0;
    case 'topple': return b.open;
    default: return false;
  }
}
/** Add to a status meter; `amount` already includes the beast's stars and every perk. */
function addToll(id, amount, i) {
  if (!(amount > 0) || !TOLLS[id] || !alive() || tollBusy(id) || (id === 'daze' && R.b.steadyT > 0) || together.toll(id, amount, i)) return;
  const t = curRun().beast.tolls, need = tollNeed(id);
  t[id] = Math.min(need, (t[id] || 0) + amount);
  if (t[id] >= need && ring(id, i)) {
    const n = curRun().beast.counts;
    t[id] = 0; n['toll:' + id] = (n['toll:' + id] || 0) + 1;
    lorePlus('tollFirst', id);
    _tEv.id = id; _tEv.dur = TOLLS[id].dur;
    emit('hunt:toll', _tEv);
  }
}
const stars = (id) => TUNE.toll.stars[clamp((R.data.toll && R.data.toll[id]) || 0, 0, TUNE.toll.stars.length - 1)] || 0;
/** Status build-up from a thing (tool, hazard, habit): its number times the beast's stars. */
const tollFrom = (pair, i) => { if (pair) addToll(pair[0], pair[1] * stars(pair[0]), i === undefined ? F.part : i); };
/** The effect of a full meter. false when the beast cannot take it right now (the meter then stays full). */
function ring(id, i) {
  const t = TOLLS[id], b = R.b;
  if (i < 0 || !b.parts[i]) i = 0;
  beastCall('capPoint', b, i, 0.5, _pt);
  let done = true;
  switch (t.effect) {
    case 'burst':
      fx('elemBurst', { x: _pt.x, y: _pt.y, z: _pt.z, radius: 3, element: id });
      wound(t.frac * R.maxHp, { partIndex: i, source: 'toll', element: id, partDmg: t.partDmg, x: _pt.x, y: _pt.y, z: _pt.z });
      break;
    case 'hold': done = cmd('held', { dur: t.dur }); if (done) stagger(); break;
    case 'bind': done = doBound(t.dur, 'volt'); break;
    case 'sleep': done = cmd('sleep', { dur: t.dur }); if (done) R.drowse = true; break;
    case 'slow': done = cmd('waterlog', { dur: t.dur }); break;
    case 'dazzle': { const up = b.aloft; done = cmd('dazzle', { dur: t.dur }); if (done && up) fell(i); break; }
    case 'topple': done = doTopple(i, t.dur, 'daze'); break;
    default: break;
  }
  if (done) { fx('ring', { x: b.x, z: b.z, radius: (b.data ? b.data.radius : 2) * 2, dur: 0.6, color: t.color }); play('chime', b.x, b.z); }
  return done;
}

/** Subtract HP and tell everyone. The one place HP changes on the way down. */
function takeHp(dmg, i, element, hero, sneak, dot) {
  const beast = curRun().beast, b = R.b;
  const low = b.holdOn && b.state !== 'held' ? Math.min(beast.hp, R.maxHp * 0.05) : 0, over = low - (beast.hp - dmg);      // it will not fall before its last blow; what it shrugs off still shakes that blow
  beast.hp = Math.max(low, beast.hp - dmg); if (together.shared()) beast.hp = Math.max(1, beast.hp);      // when hunting together the server says when it falls
  if (low && over > 0 && R.core) drama.last.wear(R.core, over / (R.maxHp * 0.015));
  b.frac = beast.hp / R.maxHp;
  b.hitFlash = 1; b.hitPart = i;
  if (together.struck(dmg, i, element, sneak, dot)) return;
  felt(dmg, i, element, hero, sneak, dot);
}
/** The animal itself notices: anger, waking up. */
function felt(dmg, i, element, hero, sneak, dot) {
  const b = R.b, asleep = b.state === 'sleep';
  _note.dmg = dmg; _note.frac = dmg / R.maxHp; _note.element = element; _note.heroId = hero; _note.partIndex = i; _note.sneak = sneak; _note.dot = !!dot;
  beastCall('noteDamage', b, _note);
  if (asleep) { if (b.state === 'sleep') cmd('wake'); R.drowse = false; }
}
function emitHit(i, amount, q, zone, blow, kind, element, crit, hero, x, y, z, open) {
  const e = _hh;
  e.partIndex = i; e.partId = R.b.parts[i] ? R.b.parts[i].id : ''; e.amount = Math.round(amount); e.q = q; e.zone = zone; e.blow = blow; e.kind = kind; e.element = element;
  e.crit = crit; e.heroId = hero; e.x = x; e.y = y; e.z = z; e.open = open;
  emit('hunt:hit', e);
}
/** Hits can nest (a toll goes off inside a hit); the quell waits for the outermost one. */
function settle() { R.depth--; if (R.depth <= 0) { R.depth = 0; const r = curRun(); if (r && running(r) && R.b && r.beast.hp <= 0) quell(); } }

/** Direct damage outside combat.js: hazards, bombs, Flashover. o = { partIndex, source, element, partDmg, x, y, z } */
function wound(amount, o) {
  if (!alive() || !(amount >= 0)) return 0;
  o = o || EMPTY;
  let i = o.partIndex;
  if (i === undefined || i < 0 || !R.b.parts[i]) i = F.part >= 0 ? F.part : 0;
  const hero = activeHeroId(), el = o.element || 'none', open = R.b.open;
  const x = o.x === undefined ? R.b.x : o.x, y = o.y === undefined ? R.b.y + 1.5 : o.y, z = o.z === undefined ? R.b.z : o.z;
  R.depth++;
  try {
    if (amount > 0) takeHp(amount, i, el, hero, false);
    wearPart(i, amount + (o.partDmg || 0), 'edge');
    if (amount > 0) emitHit(i, amount, 1, 1, 'haft', o.source || 'wound', el, false, hero, x, y, z, open);
  } finally { settle(); }
  return amount;
}

/** Flinch and trip build up in a part. */
function jolt(i, dmg) {
  const b = R.b, d = b.parts[i].data, P = R.P[i];
  if (d.flinch > 0 && b.state !== 'flinch' && !(b.firmT > 0)) {
    P.flinch += dmg;
    if (P.flinch >= d.flinch * R.k * Math.pow(TUNE.flinchGrowth, P.nFlinch) && doFlinch(i)) { P.flinch = 0; P.nFlinch++; }
  }
  if (d.trip > 0 && !(b.steadyT > 0)) {
    P.trip += dmg;
    if (P.trip >= d.trip * R.k * Math.pow(TUNE.tripGrowth, P.nTrip) && doTrip(i, TUNE.tripDur, 'leg')) { P.trip = 0; P.nTrip++; }
  }
}
/** One captured hit from combat.js (HUNT.md 3.5, "finalise"). */
function finalise(raw, poise, kind, element, hero, crit, heavy, x, y, z) {
  const r = curRun(), b = R.b, i = F.part >= 0 ? F.part : 0, p = b.parts[i], d = p.data;
  const blow = blowOf(hero, kind), used = Math.max(0.01, 1 - num(R.core && R.core.def.resist[element], 0));
  value(i, blow, kind, element, hero);
  const wasOpen = b.open, sneak = unaware(), asleep = b.state === 'sleep';
  const direct = kind !== 'dot' && kind !== 'reaction' && kind !== 'proc' && kind !== 'field';
  const weaponHit = kind === 'normal' || kind === 'charged' || kind === 'plunge', thaw = direct && heavy && b.state === 'held';   // the blow that breaks the ice
  const q = _m.q, zone = _m.z, dmg = Math.max(1, Math.round(raw * (q * _m.x * (thaw ? TOLLS.rime.mul : 1)) / used));   // the focus may have guessed another kind or hero
  R.depth++;
  try {
    // HP, then the animal's own reaction
    takeHp(dmg, i, element, hero, sneak, !direct);
    if (sneak || asleep) R.sneakT = R.t;
    // parts
    if (p.active !== false) wearPart(i, dmg * (1 + perk(hero, 'partDmg') + (H.springT > 0 && hero === 'niv' ? GUARD.niv.partDmg : 0)), blow);
    // flinch and trip
    if (!wasOpen && !b.open && r.beast.hp > 0) {
      if (!together.mirror()) jolt(i, dmg);
    }
    // tolls and daze
    const build = TUNE.toll.build[kind] || 0, boost = 1 + perk(hero, 'toll');
    if (element !== 'none' && build > 0) addToll(element, build * stars(element) * boost, i);
    if (weaponHit) {
      const h = G.party.heroes[hero], w = h && weaponByUid(h.weapon), wd = w && WEAPONS[w.id], t = wd && wd.hunt && wd.hunt.toll;
      if (t && stars(t.element) > 0) addToll(t.element, t.add, i);
    }
    if (direct) {
      const hd = TUNE.toll.headDaze;
      const daze = (heavy ? hd.heavy : 0) + (blow === 'haft' && d.bone === 'head' ? hd.haft : 0);
      if (daze > 0) addToll('daze', daze * stars('daze'), i);
    }
    // a parry's poise is the only poise a beast feels
    if (poise > 0 && kind === 'proc' && raw <= 4) addToll('daze', poise * GUARD.parryDaze * (1 + perk(hero, 'guard')), i);
    // plunges and vaults onto a back
    if (kind === 'plunge' && d.back && !b.open && r.beast.hp > 0) {
      const n = r.beast.counts;
      R.cling += TUNE.cling.plunge * (1 + perk(hero, 'cling'));
      if (R.cling >= TUNE.cling.need * Math.pow(TUNE.toppleGrowth, n.cling || 0) && doTopple(i, TUNE.toppleDur, 'plunge')) { R.cling = 0; n.cling = (n.cling || 0) + 1; }
    }
    if (thaw && r.beast.hp > 0 && b.state === 'held' && cmd('wake')) { fx('elemBurst', { x, y, z, radius: 2, element: 'rime' }); play('shield:break', x, z); }
    // temper and recoil
    if (weaponHit) {
      const w = gearCall('wearTemper', hero, q), tier = (w && w.tier) || gearCall('temperTier', hero);
      if ((kind === 'normal' || kind === 'charged') && blow === 'edge' && (q < 0.4 || (tier && tier.recoil && q < 0.8))) {
        H.recoil = true;                              // carried out in late(), when combat.js is done with this swing
        fx('hitSpark', { x, y, z, scale: 0.8 });
        play('hit:blocked', x, z);
      }
    }
    // feel
    if (direct && q >= TUNE.quality[0].min) hitstop(TUNE.stop.tender);
    if (direct && heavy) hitstop(TUNE.stop.heavy);
    emitHit(i, dmg, q, zone, blow, kind, element, crit, hero, x, y, z, wasOpen);
  } finally { settle(); }
}
/** Captured damage nobody reported with a 'hit' (dots): counted as kind 'dot'. */
function flushCapture() {
  if (cap.open) {
    const dmg = cap.dmg;
    cap.open = false; cap.dmg = 0; cap.poise = 0;
    if (alive() && R.core) finalise(dmg, 0, 'dot', 'none', activeHeroId(), false, false, R.core.x, R.core.y + 1, R.core.z);
  }
  cap.poise = 0;
}
function onHit(e) {
  if (!e) return;
  if (strikeNow.on && e.target === 'hero') { if (e.blocked) strikeNow.dodged = true; else strikeNow.hit = true; }
  if (e.target === 'hero') { if (!e.blocked && e.amount > 0 && e.kind !== 'dot') heroHurt(); return; }
  if (e.enemy !== R.core || !R.core) { if (cap.open && !R.core) { cap.open = false; cap.dmg = 0; } numRestore(); return; }
  const kind = e.kind, el = e.element, hero = e.heroId, crit = !!e.crit, heavy = !!e.heavy, x = e.x, y = e.y, z = e.z, dmg = cap.dmg, poise = cap.poise, had = cap.open;
  cap.open = false; cap.dmg = 0; cap.poise = 0;
  numRestore();
  if (had && alive()) finalise(dmg, poise, kind, el, hero, crit, heavy, x, y, z);
}

/** HP is gone: it folds up. Nothing dies. */
function quell() {
  const r = curRun(), b = R.b;
  if (!r || !b || !running(r)) return;
  flushNothing();
  r.beast.hp = 0; b.frac = 0;
  r.phase = 'quelled'; r.quellT = TUNE.quellTime;
  if (H.cast && !H.castDone) endCast(true);
  hitstop(TUNE.stop.quell);
  cmd('quell');
  if (R.core) drama.fall(R.core);
  dropCore();
  clearFields();
  const rolls = [];
  for (const p of R.data.parts) if (r.beast.stages[p.id] > 0) rolls.push(p.drop && dropTable(R.data.id, p.drop) ? p.drop : 'reward');
  addGlean('body', b.x, b.z, TUNE.gleanBody + Math.max(0, Math.round(perk(activeHeroId(), 'glean'))) + rolls.length, rolls);
  setMusic('victory');
  lorePlus(r.hard ? 'hardQuell' : 'quell');
  emit('hunt:quelled', { beastId: r.beastId, time: r.t });
  emit('hunt:end', { result: 'quelled' });
  R.engaged = false;
  syncRun(); saveSoon();
}
function flushNothing() { cap.open = false; cap.dmg = 0; cap.poise = 0; numRestore(); }

// =============================================================================
// 7. WHAT THE BEAST DOES TO THE PARTY (HUNT.md 7.2)
// =============================================================================
const strikeNow = { on: false, hit: false, dodged: false, parried: false };
const _sh = { type: 'circle', x: 0, y: 0, z: 0, yaw: 0, radius: 0, range: 0, arc: 0, length: 0, width: 0 };
const _so = { dmg: 1, element: 'none', knock: 4, heavy: false, grounded: false, kind: null };
const _sk = { result: '', atkId: '', dmg: 0, element: 'none' };
const _bs = { enemy: null, x: 0, z: 0, r: 0 };
const opName = (op) => (op && typeof op === 'object' ? op.op : op);

/** The same geometry as combat.enemyAttack, but with an honest height test (the core entity stands close to the hero). */
function shapeOnHero(s, grounded) {
  const p = G.player.pos, HR = C.HERO_RADIUS;
  switch (s.type) {
    case 'circle': { const r = (s.radius || 0) + HR; if (distSq2(s.x, s.z, p.x, p.z) > r * r) return false; break; }
    case 'arc': if (!inArc(s.x, s.z, s.yaw || 0, s.range || 0, s.arc || 0, p.x, p.z, HR)) return false; break;
    case 'line': if (!inLine(s.x, s.z, s.yaw || 0, s.length || 0, s.width || 0, p.x, p.z, HR)) return false; break;
    case 'ring': if (Math.abs(dist2(s.x, s.z, p.x, p.z) - (s.radius || 0)) > (s.width || 0) * 0.5 + HR) return false; break;
    default: return false;
  }
  if (grounded) return p.y - heightAt(p.x, p.z) < 0.5;
  if (s.type === 'ring') return true;
  return Math.abs(p.y - (s.y !== undefined ? s.y : heightAt(s.x, s.z))) < 3;
}
function heroUp() { const h = G.party.heroes[activeHeroId()]; return G.mode === 'play' && !!h && h.hp > 0 && G.player.state !== 'dead'; }
function shapeReach(s) { return s.type === 'arc' ? s.range || 0 : s.type === 'line' ? (s.length || 0) * 0.5 : s.radius || 0; }

/** Resolve one strike of the beast: 'hit' | 'guarded' | 'dodged' | 'miss'. */
function strike(b, shape, spec) {
  if (!shape || !spec || !heroUp()) return 'miss';
  if (shape.x === undefined) shape.x = b.x;
  if (shape.z === undefined) shape.z = b.z;
  if (!shapeOnHero(shape, spec.grounded)) return 'miss';
  const hero = activeHeroId(), p = G.player, core = R.core, combat = G.sys.combat, op = opName(spec.op), kind = ANSWER_KIND[op] || null;
  let dmg = spec.dmg === undefined ? 1 : spec.dmg, element = spec.element || 'none', knock = spec.knock === undefined ? 4 : spec.knock, heavy = !!spec.heavy, result = '', braced = false;
  // built-in parry, only while the timed defence layer is missing
  if (!defence() && H.guardT > 0 && canParry(equippedType(hero)) && kind && ANSWERS[kind] === 'parry') { builtInParry(); result = 'guarded'; }
  // (1) Maren's brace
  if (!result && H.bracing) {
    const from = Math.atan2(shape.x - p.pos.x, shape.z - p.pos.z), g = GUARD.maren;
    const near0 = distSq2(shape.x, shape.z, p.pos.x, p.pos.z) < 0.5, src = near0 ? Math.atan2(b.x - p.pos.x, b.z - p.pos.z) : from;
    if (Math.abs(angleDelta(p.yaw, src)) <= g.arc * 0.5) {
      const cost = (g.stamina + g.staminaPerDmg * dmg) * Math.max(0, 1 - perk(hero, 'guard'));
      p.staminaLockT = C.STAMINA_REGEN_DELAY;
      if (p.stamina > cost) { p.stamina -= cost; dmg *= g.chip; knock = 0; heavy = false; braced = true; guardEvent('brace', hero); play('hit:blocked', p.pos.x, p.pos.z); }
      else { p.stamina = 0; endBrace(); p.hitstunT = Math.max(p.hitstunT, 0.5); guardEvent('break', hero); }
    }
  }
  // (2) harness resistance
  const res = num(gearCall('resistOf', hero, element), 0);
  dmg *= 1 - clamp(res, -0.5, 0.9);
  const passEl = res >= 0.4 ? 'none' : element;
  // (3) the blow itself
  if (!result) {
    if (!combat || !combat.enemyAttack || !core) return 'miss';
    const s = _sh, o = _so, st = strikeNow, safe = p.iframeT > 0;
    s.type = shape.type; s.x = shape.x; s.z = shape.z; s.y = p.pos.y; s.yaw = shape.yaw || 0; s.radius = shape.radius || 0; s.range = shape.range || 0;
    s.arc = shape.arc || 0; s.length = shape.length || 0; s.width = shape.width || 0;
    o.dmg = dmg; o.element = passEl; o.knock = knock; o.heavy = heavy; o.grounded = !!spec.grounded; o.kind = kind;
    st.on = true; st.hit = false; st.dodged = false; st.parried = false;
    let landed = false;
    try { landed = !!combat.enemyAttack(core, s, o); } catch (err) { warnOnce('combat.enemyAttack', err); }
    st.on = false;
    // combat reports "Dodged" at most every 0.45 s, so invulnerability before the call counts as well
    result = st.parried ? 'guarded' : landed || st.hit ? 'hit' : st.dodged || safe ? 'dodged' : 'guarded';
    if (braced && result === 'hit') { result = 'guarded'; p.hitstunT = 0; }
  }
  if (result === 'dodged' && !H.dashUsed && R.t - H.dashT <= TUNE.dodge.perfect) {
    H.dashUsed = true;
    p.stamina = Math.min(p.maxStamina, p.stamina + TUNE.dodge.perfectStamina);
    emit('hunt:perfect', EMPTY);
  }
  _sk.result = result; _sk.atkId = (spec.atk && spec.atk.id) || spec.atk || (b.atk && b.atk.id) || ''; _sk.dmg = dmg; _sk.element = element;
  emit('hunt:struck', _sk);
  _bs.enemy = core; _bs.x = shape.x; _bs.z = shape.z; _bs.r = shapeReach(shape);
  emit('beast:strike', _bs);
  return result;
}
/** A round blow from the scenery: warned, dodgeable, scaled like the beast's own. */
function sceneryHitsHero(x, z, radius, dmg, element) {
  const combat = G.sys.combat;
  if (!(dmg > 0) || !combat || !combat.enemyAttack || !heroUp()) return;
  _sh.type = 'circle'; _sh.x = x; _sh.z = z; _sh.y = undefined; _sh.radius = radius;
  try { combat.enemyAttack(R.core, _sh, { dmg: dmg * (1 - clamp(num(gearCall('resistOf', activeHeroId(), element), 0), -0.5, 0.9)), element, knock: 7, heavy: true, grounded: false, kind: 'rain', atk: 40, level: 5 }); } catch (err) { warnOnce('combat.enemyAttack', err); }
}
function cue(b, op, inSec, x, y, z) {
  const kind = ANSWER_KIND[opName(op)], D = defence();
  if (!kind || !D || !D.cue || !R.core) return 0;
  try { return D.cue({ src: R.core, inSec, x, y, z, answer: ANSWERS[kind], kind, part: F.part }) || 0; } catch (err) { warnOnce('defence.cue', err); return 0; }
}
function cancelCue(id) { const D = defence(); if (id && D && D.cancelCue) { try { D.cancelCue(id); } catch (err) { warnOnce('defence.cancelCue', err); } } }
/** One shot of the beast. Resistance is taken off when it is loosed, because combat.js resolves the flight. */
function shot(b, spec) {
  const combat = G.sys.combat;
  if (!combat || !combat.spawnProjectile || !spec) return null;
  const s = Object.assign({}, spec), res = num(gearCall('resistOf', activeHeroId(), s.element || 'none'), 0);
  s.owner = 'enemy'; s.src = R.core;
  s.dmg = (s.dmg === undefined ? 1 : s.dmg) * (1 - clamp(res, -0.5, 0.9));
  if (res >= 0.4) s.element = 'none';
  if (!s.kind) s.kind = s.lob ? 'lob' : 'shoot';
  if (!R.core) { s.atk = R.lvl.atk; s.level = R.lvl.level; }
  try { return combat.spawnProjectile(s); } catch (err) { warnOnce('combat.spawnProjectile', err); return null; }
}
/** What the beast is after. The decoy never distracts something this size (combat.js), a chime does until it notices the hero. */
function target(out) {
  out = out || {};
  const p = G.player, c = R.core;
  out.vx = 0; out.vz = 0;
  if (c && c.taunt && c.taunt.t > 0) { out.x = c.taunt.x; out.z = c.taunt.z; out.y = heightAt(out.x, out.z); out.kind = 'decoy'; return out; }
  if (R.chimeT > 0 && R.b && !R.b.aware) { out.x = R.chimeX; out.z = R.chimeZ; out.y = heightAt(out.x, out.z); out.kind = 'chime'; return out; }
  if (together.target(out)) return out;
  out.x = p.pos.x; out.y = p.pos.y; out.z = p.pos.z; out.vx = p.vel ? p.vel.x : 0; out.vz = p.vel ? p.vel.z : 0; out.kind = 'hero';
  return out;
}
function stun(sec) {
  if (!heroUp() || G.player.iframeT > 0 || !(sec > 0)) return false;
  callOn(G.sys.combat, 'combat', 'cancelAction');
  G.player.hitstunT = Math.max(G.player.hitstunT, sec);
  cancelBusy(true);
  return true;
}
function pull(x, z, speed) { R.pullX = x; R.pullZ = z; R.pullV = Math.max(R.pullV, speed || 0); }
const _rc = { x: 0, z: 0, hit: false };
function movePull(dt) {
  const v = R.pullV, p = G.player.pos;
  R.pullV = 0;
  if (!(v > 0) || G.player.iframeT > 0 || !heroUp()) return;
  const d = dist2(p.x, p.z, R.pullX, R.pullZ);
  if (d < 0.6) return;
  const s = Math.min(v * dt, d - 0.5), nx = p.x + ((R.pullX - p.x) / d) * s, nz = p.z + ((R.pullZ - p.z) / d) * s, w = G.sys.world;
  _rc.x = nx; _rc.z = nz;
  if (w && w.resolveCircle) w.resolveCircle(nx, nz, C.HERO_RADIUS + 0.01, _rc);
  if (Math.abs(heightAt(_rc.x, _rc.z) - heightAt(p.x, p.z)) > 0.8) return;
  const was = p.y - heightAt(p.x, p.z);
  p.x = _rc.x; p.z = _rc.z;
  if (was < 0.3 && G.player.grounded !== false) p.y = heightAt(p.x, p.z);
}

// ---- lingering patches (cloud / pool)
const fields = [];
for (let i = 0; i < 20; i++) fields.push({ on: false, kind: 'cloud', x: 0, z: 0, radius: 1, t: 0, tick: 0.8, tickT: 0, dmg: 0, element: 'none', stamina: 0, slow: 0, handle: 0 });
function field(s) {
  if (!s) return null;
  let f = null;
  for (let i = 0; i < fields.length; i++) if (!fields[i].on) { f = fields[i]; break; }
  if (!f) { f = fields[0]; for (let i = 1; i < fields.length; i++) if (fields[i].t < f.t) f = fields[i]; fxKill(f.handle); }
  const el = s.element && s.element !== 'none' ? s.element : typeof s.toll === 'string' ? s.toll : R.data ? R.data.element : 'none';
  f.on = true; f.kind = s.kind === 'pool' ? 'pool' : 'cloud'; f.x = s.x; f.z = s.z; f.radius = s.radius || 2; f.t = s.dur || 6; f.tick = s.tick || 0.8; f.tickT = f.tick * 0.5;
  f.dmg = s.dmg || 0; f.element = el; f.stamina = s.stamina || 0; f.slow = s.slow || 0;
  f.handle = fx('zone', { x: f.x, y: groundY(f.x, f.z), z: f.z, radius: f.radius, dur: f.t, element: el, burn: f.dmg > 0 && el === 'ember' });
  return f;
}
const HELPLESS = { topple: 1, trip: 1, held: 1, bound: 1 };       // in these states nothing it left on the ground goes on burning
function clearFields() { for (const f of fields) if (f.on) { f.on = false; fxKill(f.handle); f.handle = 0; } }
function stepFields(dt) {
  const p = G.player, hero = activeHeroId();
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i];
    if (!f.on) continue;
    f.t -= dt;
    if (f.t <= 0) { f.on = false; f.handle = 0; continue; }
    if (distSq2(f.x, f.z, p.pos.x, p.pos.z) > f.radius * f.radius || p.pos.y - groundY(f.x, f.z) > 2.2) { f.tickT = Math.min(f.tickT, f.tick * 0.5); continue; }
    if (f.stamina > 0) { p.stamina = Math.max(0, p.stamina - f.stamina * dt); p.staminaLockT = Math.max(p.staminaLockT, 0.2); }
    if (f.slow > 0) H.hazardSlow = Math.min(H.hazardSlow, 1 - f.slow);
    if (f.dmg > 0) {
      f.tickT -= dt;
      if (f.tickT <= 0) {
        f.tickT += f.tick;
        if (p.iframeT <= 0) {
          const amount = R.lvl.atk * f.dmg * defFactor(heroStats(hero).def, R.lvl.level) * (1 - clamp(num(gearCall('resistOf', hero, f.element), 0), -0.5, 0.9));
          callOn(G.sys.combat, 'combat', 'hurtHero', { amount, kind: 'env', element: f.element });
        }
      }
    }
  }
}

// ---- stones and crashes
const _stones = []; let stonesFor = '', stonesDirty = true;
function areaNow() {
  const b = R.b;
  if (b && HUNT_AREAS[b.area]) return HUNT_AREAS[b.area];
  let best = null, bd = 1e9;
  for (const id in HUNT_AREAS) { const a = HUNT_AREAS[id], d = distSq2(a.x, a.z, b ? b.x : 0, b ? b.z : 0); if (d < bd) { bd = d; best = a; } }
  return best;
}
/** Things a charge can end against on the current ground: boulders and cairns that still stand. */
function stones() {
  const a = areaNow();
  if (!a) { _stones.length = 0; return _stones; }
  if (a.id === stonesFor && !stonesDirty) return _stones;
  stonesFor = a.id; stonesDirty = false; _stones.length = 0;
  for (const s of a.stones) _stones.push({ x: s[0], z: s[1], r: STONE_R, kind: 'stone', id: null });
  for (const h of hazards) if (h.h.area === a.id && h.h.kind === 'cairn' && h.state === 'ready') _stones.push({ x: h.x, z: h.z, r: 1.2, kind: 'cairn', id: h.id });
  return _stones;
}
/** A charging body met something hard. beasts.js handles its own fall; the scenery answers here. */
function crash(b, stone, x, z) {
  const y = groundY(x, z);
  fx('landing', { x, y, z, scale: 1.8 }); fx('dust', { x, y, z, count: 8, scale: 1.6 });
  shake(TUNE.shake.crash, 0.4); play('land', x, z, 1, 0.6);
  let h = null;
  if (stone && stone.id) h = hazardById(stone.id);
  else for (const q of hazards) if (q.h.kind === 'cairn' && q.state === 'ready' && distSq2(q.x, q.z, x, z) < 9) h = q;
  if (h && h.state === 'ready') armHazard(h, 0.15);
}
const smokes = [];
const smokeAt = (x, z) => { for (let i = 0; i < smokes.length; i++) { const s = smokes[i]; if (distSq2(s.x, s.z, x, z) <= s.r * s.r) return true; } return false; };
const hushOf = () => clamp(perk(activeHeroId(), 'hush'), 0, 0.9);
function partAt(enemy, x, y, z) {
  if (!R.core || enemy !== R.core || !R.b) return -1;
  let best = -1, bd = 1e9;
  for (let i = 0; i < R.b.parts.length; i++) {
    if (!partLive(i)) continue;
    const c = R.b.caps, o = i * 7, dx = c[o + 3] - c[o], dy = c[o + 4] - c[o + 1], dz = c[o + 5] - c[o + 2], l2 = dx * dx + dy * dy + dz * dz;
    const k = l2 > 1e-6 ? clamp01(((x - c[o]) * dx + (y - c[o + 1]) * dy + (z - c[o + 2]) * dz) / l2) : 0;
    const d = Math.hypot(x - c[o] - dx * k, y - c[o + 1] - dy * k, z - c[o + 2] - dz * k) - c[o + 6];
    if (d < bd) { bd = d; best = i; }
  }
  if (best >= 0) { setFocus(best, 'skill', activeHeroId()); F.holdT = TUNE.focusHold; }
  return best;
}

// =============================================================================
// 8. HERO SIDE (HUNT.md 7.4)
// =============================================================================
const _gEv = { result: '', heroId: '' };
function guardEvent(result, heroId) { _gEv.result = result; _gEv.heroId = heroId; emit('hunt:guard', _gEv); }

/** Stop whatever is being done by hand: hone strokes, gleaning, a tool that has not taken effect yet. */
function cancelBusy(hurt) {
  if (H.cast && !H.castDone) endCast(true);
  if (H.honing) stopHone();
  if (H.glean) H.glean = null;
  if (!hurt && H.bracing) endBrace();
}
function heroHurt() { cancelBusy(true); }
function onActionStart(e) {
  if (!e) return;
  const p = G.player.pos;
  H.anim = e.anim || ''; H.animHero = e.heroId; H.actKind = e.kind; H.actX = p.x; H.actZ = p.z;
  cancelBusy(false);
  if (!TUNE.commit[e.kind] || !fighting()) return;
  const hd = kitOf(e.heroId), act = hd && (e.kind === 'normal' ? hd.normal[e.index] : hd[e.kind]);
  if (!act || !act.hits) return;
  let t = 0;
  for (let i = 0; i < act.hits.length; i++) t = Math.max(t, act.hits[i].t || 0);
  if (t > 0) G.player.dashCdT = Math.max(G.player.dashCdT, t + TUNE.commit.margin);
}
function onDash() {
  cancelBusy(false);
  H.dashT = R.t; H.dashUsed = false;
  if (alive() && R.dist < HIDE_FAR) G.player.iframeT += TUNE.dodge.iframeBonus + perk(activeHeroId(), 'iframe');
}

// ---- parry rewards
/** The part an attack is made with, from the origin of its first op (head when the data does not say). */
function strikingPart() {
  const b = R.b, a = b.atk, op = a && a.ops && a.ops[0], at = (op && op.at) || '';
  let head = -1;
  for (let i = 0; i < b.parts.length; i++) {
    if (!partLive(i)) continue;
    const bone = b.parts[i].data.bone;
    if (at && (bone === at || (at === 'rear' && bone === 'tail'))) return i;
    if (bone === 'head') head = i;
  }
  return head >= 0 ? head : F.part;
}
function rewardParry(perfect) {
  if (!alive()) return;
  const hero = activeHeroId(), g = GUARD[hero], p = G.player;
  if (perfect && R.b.atk && R.b.atk.heavy) { const i = strikingPart(); if (i >= 0) doFlinch(i, 'parry'); }
  if (g) {
    if (g.kind === 'riposte') H.riposteT = g.dur;
    else if (g.kind === 'spring') { p.stamina = Math.min(p.maxStamina, p.stamina + g.stamina); H.springT = g.dur; }
    else if (g.kind === 'static') tollFrom(g.toll);
  }
  guardEvent(perfect ? 'perfect' : 'parry', hero);
}
function onParry(e) {
  if (strikeNow.on) strikeNow.parried = true;
  if (!e || !R.core || e.enemy !== R.core) return;
  rewardParry(!!e.perfect);
}
/** The hunt's own window, only while src/systems is missing. */
function builtInParry() {
  const perfect = H.guardAge <= GUARD.fallback.perfect, p = G.player.pos;
  H.guardT = 0; H.whiffT = 0;
  hitstop(TUNE.stop.heavy);
  fx('hitSpark', { x: p.x, y: p.y + 1.1, z: p.z, scale: 1.2, heavy: perfect });
  play('hit:blocked', p.x, p.z, 1, perfect ? 1.4 : 1.1);
  addToll('daze', (perfect ? PERFECT_POISE : PARRY_POISE) * GUARD.parryDaze * (1 + perk(activeHeroId(), 'guard')), F.part);
  rewardParry(perfect);
}
function onCleanDodge(e) {
  if (e && R.core && e.enemy === R.core && alive()) R.b.vigor = Math.max(0, num(R.b.vigor, 0) - GUARD.cleanVigor);
}
function bracePress() {
  H.braceKey = true; H.braceHeld = 0;
  if (defence() || !canParry(equippedType(activeHeroId())) || H.whiffT > 0 || !fighting() || G.player.action) return;
  H.guardT = GUARD.fallback.window; H.guardAge = 0; H.whiffT = GUARD.fallback.window + GUARD.fallback.whiff;
}
function braceRelease() { H.braceKey = false; H.braceHeld = 0; if (H.bracing) endBrace(); }
function endBrace() { H.bracing = false; H.braceHeld = -1e9; }     // only a new press can raise it again
function stepGuard(dt) {
  if (H.guardT > 0) H.guardT -= dt;
  if (H.whiffT > 0) H.whiffT -= dt;
  H.guardAge += dt;
  if (H.riposteT > 0) H.riposteT -= dt;
  if (H.springT > 0) H.springT -= dt;
  if (!H.braceKey) return;
  H.braceHeld += dt;
  const p = G.player, can = activeHeroId() === 'maren' && fighting() && heroUp() && p.grounded !== false && p.stamina > 0;
  if (H.bracing) { if (!can || p.action) endBrace(); }
  else if (can && !p.action && p.hitstunT <= 0 && !H.cast && H.braceHeld >= GUARD.maren.after) { H.bracing = true; play('ward:gain', p.pos.x, p.pos.z, 0.6); }
}

// ---- vaulting: player.js starts a plunge only from `C.PLUNGE_MIN_HEIGHT` up, more than a jump reaches. A jump attack over a back is struck from here.
function stepVault(dt) {
  if (R.vaultT > 0) { R.vaultT -= dt; return; }
  const p = G.player, V = TUNE.cling, combat = G.sys.combat;
  if (!G.intent.attack || p.state !== 'air' || !R.core || !alive() || !heroUp() || p.hitstunT > 0 || H.cast || !combat || !combat.tryAction) return;
  if (p.pos.y - groundY(p.pos.x, p.pos.z) < V.minAir) return;
  let best = -1, bd = V.reach;
  for (let i = 0; i < R.b.parts.length; i++) {
    if (!partLive(i) || !R.b.parts[i].data.back) continue;
    nearOn(i, p.pos.x, p.pos.z);
    if (_n.d < bd && p.pos.y + V.up >= _n.y && p.pos.y <= _n.high + V.up) { bd = _n.d; best = i; }
  }
  if (best < 0) return;
  R.vault = best; R.vaultT = V.gap;
  try { if (combat.tryAction('plunge') && p.state === 'air') p.vel.y = Math.max(p.vel.y, V.hop); } catch (err) { warnOnce('combat.tryAction', err); }
  R.vault = -1;
}

// ---- walking slowly (tools, honing, bracing, patches): one short party buff on moveSpd, player.js does the rest
const SLOW = { id: 'hunt_slow', name: 'Careful', stats: { moveSpd: 0 }, dur: 0.4, icon: 'mist', heroId: null };
let slowBuff = null;
function applySlow() {
  const list = G.partyFx.buffs, hero = activeHeroId(), f = clamp(H.slow, 0, 1);
  if (slowBuff && list.indexOf(slowBuff) < 0) slowBuff = null;
  if (f >= 0.999) {
    if (slowBuff) { list.splice(list.indexOf(slowBuff), 1); slowBuff = null; }
    return;
  }
  SLOW.stats.moveSpd = f - 1; SLOW.heroId = hero;
  if (!slowBuff) slowBuff = addBuff(SLOW);
  slowBuff.t = SLOW.dur; slowBuff.stats = SLOW.stats; slowBuff.heroId = hero;
}

// ---- honing
function startHone() {
  const hero = activeHeroId(), v = num(gearCall('temperOf', hero), TUNE.temper.max);
  if (H.honing || H.cast || G.player.action || !heroUp()) return false;
  if (v >= TUNE.temper.max) { toast(HUNT_TEXT.cannot.max, 'info'); return false; }
  cancelBusy(false);
  H.honing = true; H.honeT = 0; H.honeN = 0;
  return true;
}
function stopHone() { H.honing = false; H.honeT = 0; H.honeN = 0; }
function stepHone(dt) {
  if (!H.honing) return;
  const h = TUNE.temper.hone, p = G.player.pos;
  if (!heroUp() || G.player.hitstunT > 0) { stopHone(); return; }
  H.slow = Math.min(H.slow, h.move);
  H.honeT += dt;
  if (H.honeT < h.stroke) return;
  H.honeT -= h.stroke; H.honeN++;
  gearCall('hone', activeHeroId(), h.gain);
  fx('hitSpark', { x: p.x, y: p.y + 1, z: p.z, scale: 0.5 });
  play('sparkle', p.x, p.z, 0.7, 0.9 + H.honeN * 0.12);
  if (H.honeN >= h.strokes) stopHone();
}
const honing = () => (H.honing ? clamp01((H.honeN + H.honeT / TUNE.temper.hone.stroke) / TUNE.temper.hone.strokes) : 0);

// ---- aim: active parts on screen, plus "nearest" (-1)
function onScreen(x, z, half) {
  const p = G.player.pos;
  return Math.abs(angleDelta(G.cam.yaw, Math.atan2(x - p.x, z - p.z))) < half;
}
function cycleAim(dir) {
  const b = R.b;
  if (!alive()) { R.aim = -1; return -1; }
  const n = b.parts.length, step = dir < 0 ? -1 : 1;
  let i = R.aim;
  for (let k = 0; k <= n; k++) {
    i += step;
    if (i >= n) i = -1; else if (i < -1) i = n - 1;
    if (i === -1) break;
    if (!partLive(i)) continue;
    beastCall('capPoint', b, i, 0.5, _pt);
    if (onScreen(_pt.x, _pt.z, 0.95)) break;
  }
  R.aim = i; F.holdT = 0;
  play('ui:click');
  return i;
}

// ---- camera: one gentle pull at the start of a fight, given back afterwards
const CAMR = { on: false, from: 0, to: 0, t: 1, store: 0, set: 0 };
function camPull() {
  const cam = G.cam, t = TUNE.camera;
  if (!cam || !Number.isFinite(cam.dist) || CAMR.on) return;
  CAMR.store = cam.dist; CAMR.from = cam.dist;
  CAMR.to = Math.min(C.CAM_DIST_MAX, Math.max(cam.dist, C.CAM_DIST + Math.min(t.max, t.base + t.pull * R.data.height)));
  CAMR.on = true; CAMR.t = 0; CAMR.set = cam.dist;
}
function camBack() {
  if (!CAMR.on) return;
  CAMR.on = false;
  if (Math.abs(G.cam.dist - CAMR.set) > 0.05) { CAMR.t = 1; return; }     // the player zoomed meanwhile: leave it
  CAMR.from = G.cam.dist; CAMR.to = CAMR.store; CAMR.t = 0;
}
function stepCam(dt) {
  if (CAMR.t >= 1) return;
  if (Math.abs(G.cam.dist - CAMR.set) > 0.05 && CAMR.t > 0) { CAMR.t = 1; CAMR.set = G.cam.dist + (CAMR.on ? 1 : 0); return; }
  CAMR.t = Math.min(1, CAMR.t + dt);
  const k = CAMR.t * CAMR.t * (3 - 2 * CAMR.t);
  G.cam.dist = CAMR.set = clamp(lerp(CAMR.from, CAMR.to, k), C.CAM_DIST_MIN, C.CAM_DIST_MAX);
}

// =============================================================================
// 9. TOOLS (HUNT.md 7.4)
// =============================================================================
const _toolEv = { id: '', phase: '', count: 0 };
function toolEvent(id, phase) { _toolEv.id = id; _toolEv.phase = phase; _toolEv.count = num(gearCall('beltCount', id), 0); emit('hunt:tool', _toolEv); }
const traps = [], bombs = [];
const TRAPS_MAX = 2;

const REMEMBER = 0.5;                                    // s a press in the middle of a swing is kept
/** The belt key, or its button. In a swing or a stagger the press waits a moment; it counts once, for this hero and this item. */
function useSelected() {
  const p = G.player, run = curRun();
  if (run && running(run) && G.mode === 'play' && heroUp() && !H.cast && (p.action || p.hitstunT > 0)) {
    H.want = slice().beltSel; H.wantHero = activeHeroId(); H.wantT = REMEMBER;
    return ok({ waiting: true });
  }
  H.want = '';
  return useNow();
}
function stepWant(dt) {
  const p = G.player, same = H.want === slice().beltSel && H.wantHero === activeHeroId();
  if (!heroUp() || H.cast) { H.want = ''; return; }
  if (same && !p.action && !(p.hitstunT > 0)) { H.want = ''; useNow(); return; }
  H.wantT -= dt;
  if (!same || H.wantT <= 0) { H.want = ''; play('ui:error'); }
}
function useNow() {
  const run = curRun();
  if (!run || !running(run) || G.mode !== 'play' || !heroUp()) return no();
  const sys = G.world.systems;
  if (sys && sys.tool && sys.tool !== 'hands') return no();
  const id = slice().beltSel, tool = HUNT_TOOLS[id];
  if (!tool || H.cast || G.player.hitstunT > 0 || G.player.action) return no();
  if (R.set.tools && R.set.tools.indexOf(id) < 0) return deny(HUNT_TEXT.cannot.trait);
  if (tool.use.kind === 'hone') return startHone() ? ok() : no();
  if (tool.max >= 0 && !(num(gearCall('beltCount', id), 0) > 0)) return deny(HUNT_TEXT.cannot.none);
  const p = G.player.pos;
  if (tool.use.kind === 'trap') {
    if (traps.length >= TRAPS_MAX) return deny(HUNT_TEXT.cannot.max);
    if (slopeAt(p.x, p.z) > 0.6 || waterDepthAt(p.x, p.z) > 0.3 || p.y - heightAt(p.x, p.z) > 0.4) return deny(HUNT_TEXT.cannot.mode);
  }
  cancelBusy(false);
  H.cast = tool; H.castT = 0; H.castDone = false;
  toolEvent(id, 'start');
  return ok();
}
function deny(reason) { toast(reason, 'warn'); play('ui:error'); return no(reason); }
function endCast(cancelled) { const t = H.cast; H.cast = null; if (cancelled && t) toolEvent(t.id, 'cancel'); }
function stepCast(dt) {
  const t = H.cast;
  if (!t) return;
  const u = t.use;
  if (!heroUp()) { endCast(!H.castDone); return; }
  H.slow = Math.min(H.slow, u.move === undefined ? 1 : u.move);
  H.castT += dt;
  if (!H.castDone && H.castT >= u.at) {
    H.castDone = true;
    if (t.max >= 0 && !gearCall('beltTake', t.id)) { endCast(true); return; }
    toolEffect(t); together.used(t, G.player.pos.x, G.player.pos.z, G.player.yaw);
    toolEvent(t.id, 'use');
  }
  if (H.castT >= t.cast) H.cast = null;
}
/** Is any solid part of the beast within r of (x, z), near the ground? Returns the part index or -1. */
function beastIn(x, z, r) {
  if (!alive() || R.b.buried) return -1;
  const y = groundY(x, z);
  let best = -1, bd = r;
  for (let i = 0; i < R.b.parts.length; i++) {
    if (!partLive(i)) continue;
    nearOn(i, x, z);
    if (_n.low < y + 3.2 && _n.d <= bd) { bd = _n.d; best = i; }
  }
  return best;
}
function toolEffect(tool) {
  const u = tool.use, hero = activeHeroId(), pl = G.player, p = pl.pos, sx = Math.sin(pl.yaw), sz = Math.cos(pl.yaw);
  const near = alive() && R.dist <= (u.range || 0);
  switch (u.kind) {
    case 'heal': {
      const k = 1 + perk(hero, 'heal');
      H.healHero = hero; H.healFrac = u.frac * k; H.healFlat = u.flat * k; H.healLeft = 4; H.healT = 0;
      H.healGap = Math.max(0.05, (u.over || 0) / 4);
      break;
    }
    case 'stamina':
      pl.stamina = Math.min(pl.maxStamina, pl.stamina + u.frac * pl.maxStamina);
      if (u.stats) addBuff({ id: 'hunt_' + tool.id, name: tool.name, stats: u.stats, dur: u.dur, icon: tool.icon });
      play('sparkle', p.x, p.z);
      break;
    case 'trap': placeTrap(tool, p.x + sx * 1.1, p.z + sz * 1.1); break;
    case 'flash': {
      fx('elemBurst', { x: p.x + sx, y: p.y + 1.6, z: p.z + sz, radius: 3, element: 'lumen' }); fx('ring', { x: p.x, z: p.z, radius: 9, dur: 0.4, color: '#fff3c0' });
      play('chime', p.x, p.z, 1, 1.5);
      if (near && Math.abs(angleDelta(R.b.yaw, Math.atan2(p.x - R.b.x, p.z - R.b.z))) <= u.arc * 0.5) {
        const n = curRun().beast.counts, up = R.b.aloft;
        if (cmd('dazzle', { dur: u.dur * Math.pow(u.fade, n.flash || 0) })) { n.flash = (n.flash || 0) + 1; if (up) fell(-1); }
      }
      break;
    }
    case 'lure':
      fx('ring', { x: p.x, z: p.z, radius: 6, dur: 0.8, color: '#ffc83a' }); play('chime', p.x, p.z, 1, 0.8);
      if (near && cmd('lure', { x: p.x, z: p.z, dur: u.dur })) { R.chimeT = u.dur; R.chimeX = p.x; R.chimeZ = p.z; }
      break;
    case 'repel':
      fx('zone', { x: p.x + sx * 3, y: p.y, z: p.z + sz * 3, radius: 3, dur: 2, element: 'bloom' }); play('splash', p.x, p.z);
      if (near) cmd('repel', { dur: u.dur });
      break;
    case 'smoke':
      smokes.push({ x: p.x, z: p.z, r: u.radius, t: u.dur, puff: 0, handle: fx('zone', { x: p.x, y: p.y, z: p.z, radius: u.radius, dur: u.dur, color: '#b9c0d8' }) });
      break;
    case 'bomb': {
      let d = u.throw;
      if (alive() && !u.fuse) d = clamp(R.dist - 0.5, 2, u.throw);
      const aim = alive() && R.dist < u.throw + u.radius + 3 && !u.fuse ? Math.atan2(R.b.x - p.x, R.b.z - p.z) : pl.yaw;
      throwBomb(tool, p.x + Math.sin(aim) * d, p.z + Math.cos(aim) * d);
      break;
    }
    case 'mark':
      if (near) { const r = curRun(); r.markT = u.dur; reveal(); fx('elemBurst', { x: R.b.x, y: R.b.y + 2, z: R.b.z, radius: 1.4, element: 'tide' }); play('sparkle', R.b.x, R.b.z); }
      else play('ui:error');
      break;
    case 'home': toCamp(false); break;
    default: break;
  }
}
function stepHeal(dt) {
  if (H.healLeft <= 0) return;
  H.healT -= dt;
  if (H.healT > 0) return;
  H.healT = H.healGap; H.healLeft--;
  const h = G.party.heroes[H.healHero];
  if (h && h.hp > 0) callOn(G.sys.combat, 'combat', 'heal', H.healHero, { frac: H.healFrac / 4, flat: H.healFlat / 4, source: 'tool' });
}

// ---- traps
function placeTrap(tool, x, z) {
  const m = trapMesh(tool.id);
  if (m) { m.position.set(x, groundY(x, z) + 0.03, z); m.visible = true; m.scale.setScalar(0.2); }
  traps.push({ tool, u: tool.use, x, z, t: tool.use.life, arm: tool.use.arm, mesh: m });
  play('chest', x, z, 0.5);
}
function removeTrap(i) { const t = traps[i]; if (t.mesh) t.mesh.visible = false; traps.splice(i, 1); }
function stepTraps(dt) {
  for (let i = traps.length - 1; i >= 0; i--) {
    const t = traps[i], u = t.u;
    t.t -= dt;
    if (t.t <= 0) { removeTrap(i); continue; }
    if (t.arm > 0) { t.arm -= dt; if (t.mesh) t.mesh.scale.setScalar(lerp(1, 0.2, clamp01(t.arm / u.arm))); if (t.arm <= 0) play('denied', t.x, t.z, 0.5, 1.5); continue; }
    if (!alive() || R.b.aloft || R.b.buried || R.b.open || together.mirror()) continue;      // the leading page says when a trap springs
    const reach = u.radius + R.data.radius * num(R.b.scale, 1) * 0.35;
    if (distSq2(R.b.x, R.b.z, t.x, t.z) > reach * reach) continue;
    const n = curRun().beast.counts, key = 'trap:' + t.tool.id, used = n[key] || 0;
    if (!doBound(u.hold * Math.pow(u.worn, used) * (1 + perk(activeHeroId(), 'trap')), t.tool.id)) continue;
    n[key] = used + 1;
    fx('elemBurst', { x: t.x, y: groundY(t.x, t.z) + 0.6, z: t.z, radius: u.radius, element: u.toll ? u.toll[0] : 'bloom' });
    tollFrom(u.toll); together.sprung(t.x, t.z);
    removeTrap(i);
  }
}

// ---- bombs
function throwBomb(tool, x, z) {
  const p = G.player.pos, m = bombMesh(tool.id), fly = tool.use.fuse ? 0.25 : 0.5;
  if (m) { m.visible = true; m.position.set(p.x, p.y + 1.2, p.z); }
  bombs.push({ tool, u: tool.use, x, z, y: groundY(x, z), sx: p.x, sy: p.y + 1.2, sz: p.z, t: 0, fly, fuse: fly + (tool.use.fuse || 0), mesh: m,
    handle: tool.use.fuse ? fx('telegraph', { shape: 'circle', x, y: groundY(x, z), z, radius: tool.use.radius, dur: fly + tool.use.fuse, element: tool.use.toll[0] }) : 0 });
}
function stepBombs(dt) {
  for (let i = bombs.length - 1; i >= 0; i--) {
    const b = bombs[i];
    b.t += dt;
    if (b.mesh) { const k = clamp01(b.t / b.fly); b.mesh.position.set(lerp(b.sx, b.x, k), lerp(b.sy, b.y + 0.3, k) + Math.sin(k * PI) * 1.8, lerp(b.sz, b.z, k)); b.mesh.rotation.x += dt * (k < 1 ? 7 : 0); }
    if (b.t < b.fuse) continue;
    if (b.mesh) b.mesh.visible = false;
    bombs.splice(i, 1);
    burst(b);
  }
}
function burst(o) {
  const u = o.u, el = u.toll ? u.toll[0] : 'none';
  fx('elemBurst', { x: o.x, y: o.y + 0.8, z: o.z, radius: u.radius, element: el }); fx('landing', { x: o.x, y: o.y, z: o.z, scale: 1.5 });
  shake(u.dmgFrac ? TUNE.shake.slam : 0.12, 0.3); play(u.dmgFrac ? 'land' : 'splash', o.x, o.z, 1, 0.7);
  const i = o.theirs ? -1 : beastIn(o.x, o.z, u.radius);      // a friend's bomb does its damage on their page
  if (i >= 0) {
    if (u.dmgFrac > 0 || u.partDmg) {
      const nap = R.b.state === 'sleep' ? Math.max(TUNE.wakeMul, R.drowse ? TOLLS.bloom.mul : 0) : 1;
      wound(u.dmgFrac * R.maxHp * nap, { partIndex: i, source: 'bomb', element: el, partDmg: u.partDmg || 0, x: o.x, y: o.y + 1, z: o.z });
    }
    if (u.wake && alive() && R.b.state === 'sleep') { cmd('wake'); R.drowse = false; }
    tollFrom(u.toll, i);
  }
  if (u.heroDmg) sceneryHitsHero(o.x, o.z, u.radius, u.heroDmg, el);
}
function stepSmokes(dt) {
  for (let i = smokes.length - 1; i >= 0; i--) {
    const s = smokes[i];
    s.t -= dt; s.puff -= dt;
    if (s.puff <= 0) { s.puff = 0.4; const a = rand() * TAU, r = Math.sqrt(rand()) * s.r * 0.8; fx('dust', { x: s.x + Math.sin(a) * r, y: groundY(s.x, s.z) + 0.6, z: s.z + Math.cos(a) * r, count: 3, scale: 2, color: '#c9cee0' }); }
    if (s.t <= 0) { fxKill(s.handle); smokes.splice(i, 1); }
  }
}
function clearGadgets() {
  for (let i = traps.length - 1; i >= 0; i--) removeTrap(i);
  for (const b of bombs) { if (b.mesh) b.mesh.visible = false; fxKill(b.handle); }
  bombs.length = 0;
  for (const s of smokes) fxKill(s.handle);
  smokes.length = 0;
  H.cast = null; H.want = ''; H.healLeft = 0; R.chimeT = 0;
  stopHone();
}

// =============================================================================
// 10. HAZARDS (HUNT.md 7.7)
// =============================================================================
const hazards = [];                                    // { h, id, def, x, y, z, yaw, hits, state:'ready'|'warn'|'spent', t, handle, whole, wreck, glow, target }
for (const h of HUNT_HAZARDS) hazards.push({ h, id: h.id, kind: h.kind, name: HAZARD_KINDS[h.kind].name, def: HAZARD_KINDS[h.kind], x: h.x, y: 0, z: h.z, yaw: 0, hits: 0, state: 'ready', t: 0, handle: 0, solid: 0, whole: null, wreck: null, glow: null, target: null });
function hazardById(id) { for (let i = 0; i < hazards.length; i++) if (hazards[i].id === id) return hazards[i]; return null; }
function strikeHazard(z, info) {
  if (z.state !== 'ready' || !info) return;
  const d = z.def, el = info.element || 'none';
  if (!(d.hits > 0)) return;
  if ((d.needs && el !== d.needs) || (z.kind === 'prism' && el === 'none')) { play('hit:blocked', z.x, z.z, 0.6); return; }
  z.hits++;
  fx('hitSpark', { x: z.x, y: z.y + (d.strike ? d.strike.y : 1), z: z.z, element: el === 'none' ? undefined : el });
  play('land', z.x, z.z, 0.5, 1.3);
  if (z.hits >= d.hits) armHazard(z, d.warn);
}
function armHazard(z, warn) {
  const d = z.def;
  z.state = 'warn'; z.t = Math.max(0.05, warn); stonesDirty = true;
  if (d.width) {
    if (R.b && alive()) z.yaw = Math.atan2(R.b.x - z.x, R.b.z - z.z);
    z.handle = fx('telegraph', { shape: 'line', x: z.x, y: z.y, z: z.z, yaw: z.yaw, length: d.radius, width: d.width, dur: z.t, element: d.element });
  } else z.handle = fx('telegraph', { shape: 'circle', x: z.x, y: z.y, z: z.z, radius: d.radius, dur: z.t, element: d.element });
}
function fireHazard(z) {
  const d = z.def, el = d.element;
  z.state = 'spent'; z.t = 120; z.handle = 0; z.hits = 0;
  dressHazard(z);
  fx('elemBurst', { x: z.x, y: z.y + 1, z: z.z, radius: Math.min(d.radius, 6), element: el });
  if (z.kind === 'cairn' || z.kind === 'rimeshelf') { fx('landing', { x: z.x, y: z.y, z: z.z, scale: 2 }); fx('dust', { x: z.x, y: z.y, z: z.z, count: 10, scale: 2 }); }
  if (z.kind === 'glowmire') fx('lightning', { x: z.x, z: z.z });
  let i = -1, hx = z.x, hz = z.z;
  if (d.width) {
    const ex = z.x + Math.sin(z.yaw) * d.radius, ez = z.z + Math.cos(z.yaw) * d.radius;
    fx('beam', { x: z.x, y: z.y + 1.6, z: z.z, tx: ex, ty: groundY(ex, ez) + 1.6, tz: ez, radius: d.width * 0.3, dur: 0.5, element: el });
    for (let s = 1; s <= 8 && i < 0; s++) { hx = lerp(z.x, ex, s / 8); hz = lerp(z.z, ez, s / 8); i = beastIn(hx, hz, d.width * 0.5); }
  } else i = beastIn(z.x, z.z, d.radius);
  shake(TUNE.shake.slam, 0.4); play(el === 'volt' || z.kind === 'glowmire' ? 'reaction' : 'land', z.x, z.z, 1, 0.6);
  if (i >= 0) {
    if (d.dmgFrac > 0) wound(d.dmgFrac * R.maxHp, { partIndex: i, source: 'hazard', element: el, x: hx, y: z.y + 1.5, z: hz });
    if (alive()) { tollFrom(d.toll, i); if (d.topple) doTopple(i, TUNE.toppleDur, 'hazard'); }
  }
  if (d.heroDmg) sceneryHitsHero(z.x, z.z, d.radius, d.heroDmg, el);
}
function stepHazards(dt) {
  const p = G.player.pos, live = alive() && !R.b.aloft && !R.b.buried && !together.mirror(), idle = !curRun();
  for (let i = 0; i < hazards.length; i++) {
    const z = hazards[i], d = z.def;
    if (z.state === 'warn') { z.t -= dt; if (z.t <= 0) fireHazard(z); continue; }
    if (z.state === 'spent') { if (idle) { z.t -= dt; if (z.t <= 0) resetHazard(z); } continue; }
    if (!d.bind) continue;
    if (d.heroSlow && distSq2(p.x, p.z, z.x, z.z) < d.radius * d.radius && p.y - z.y < 1) H.hazardSlow = Math.min(H.hazardSlow, d.heroSlow);
    if (live && !R.b.open && distSq2(R.b.x, R.b.z, z.x, z.z) < d.radius * d.radius && doBound(d.bind * (1 + perk(activeHeroId(), 'trap')), 'snarevine')) {
      z.state = 'spent'; z.t = 120; dressHazard(z);
      fx('elemBurst', { x: z.x, y: z.y + 0.8, z: z.z, radius: d.radius, element: d.element });
    }
  }
}
function resetHazard(z) { fxKill(z.handle); z.handle = 0; z.hits = 0; z.t = 0; z.state = 'ready'; stonesDirty = true; dressHazard(z); }
function resetHazards() { for (const z of hazards) resetHazard(z); }

// =============================================================================
// 11. TRACKING (HUNT.md 7.5)
// =============================================================================
const signs = [];                                      // { i, kind, x, y, z, yaw, read, glow, it }
const _sEv = { kind: '', x: 0, z: 0, text: '', gain: 0, trail: 0 };
const SIGN_KINDS = ['print', 'mark', 'shed', 'feed'];
const SIGN_MAX = TRAIL.signs[1] + 4;
const _gained = { itemId: '', n: 0, source: '' };

/** Signs lie along the beast's own trails between the Wayfire, its first ground and where it is now; the seed decides which. */
function makeSigns(run) {
  clearSigns();
  const d = R.data, rng = makeRng(run.seed), start = (R.writ && R.writ.start) || d.areas[0], camp = run.campId, list = [];
  const add = (a, b) => { if (a !== b) { const r = routeBetween(a, b); if (r && r.length > 1) { list.push(r); return true; } } return false; };
  if (!add(camp, start)) for (const a of d.areas) if (routeBetween(camp, a) && routeBetween(a, start)) { add(camp, a); add(a, start); break; }
  const n = d.areas.length, s0 = Math.max(0, d.areas.indexOf(start));
  for (let k = 0; k < Math.min(n - 1, 2); k++) add(d.areas[(s0 + k) % n], d.areas[(s0 + k + 1) % n]);
  const ground = HUNT_AREAS[start];
  const total = rng.int(TRAIL.signs[0], TRAIL.signs[1]);
  const feedArea = HUNT_AREAS[d.feedAt] || ground;
  let worth = 0;
  for (let i = 0; i < total; i++) {
    // two in five on the first trail, a few on the ground itself, the rest farther along
    let kind = i === 0 ? 'print' : i === 3 ? 'feed' : pickKind(rng);
    if (i >= total - 3 && worth < TRAIL.need * 1.15 && kind === 'print') kind = 'mark';
    let best = null;
    for (let tries = 0; tries < 24 && !best; tries++) {
      let x, z, yaw;
      if (kind === 'feed' || !list.length || i % 4 === 2) {
        const a = kind === 'feed' ? feedArea : ground, an = rng.range(0, TAU), r = Math.sqrt(rng()) * a.r * 0.8;
        x = a.x + Math.sin(an) * r; z = a.z + Math.cos(an) * r; yaw = an;
      } else {
        const line = list[i < total * 0.5 || list.length === 1 ? 0 : 1 + rng.int(0, list.length - 2)], at = i < total * 0.5 ? (i + rng.range(0.4, 1)) / (total * 0.5 + 0.5) : rng.range(0.1, 0.9);
        alongLine(line, at, _pt);
        const off = rng.range(-1, 1) * (kind === 'print' ? 1.2 : 4.5);
        x = _pt.x + Math.cos(_pt.k) * off; z = _pt.z - Math.sin(_pt.k) * off; yaw = _pt.k;
      }
      if (slopeAt(x, z) >= 0.5 || waterDepthAt(x, z) > 0 || heightAt(x, z) < 0.05) continue;
      if (tries < 16 && signs.some((s) => distSq2(s.x, s.z, x, z) < 49)) continue;
      best = { i, kind, x, y: heightAt(x, z), z, yaw, read: !!run.signs[i], glow: 0, it: null, worth: TRAIL_GAIN[kind] };
    }
    if (best) { signs.push(best); worth += best.worth; }
  }
  for (const s of signs) {
    if (run.signs[s.i] === undefined) run.signs[s.i] = false;
    if (!s.read && s.kind !== 'print') s.it = pushIt('hunt_sign_' + s.i, s.x, s.y, s.z, 0.9, s.kind === 'shed' ? HUNT_TEXT.gather : s.kind === 'feed' ? HUNT_TEXT.study : HUNT_TEXT.read, knownName(), { t: 'sign', sign: s });
  }
  for (let i = 0; i < run.signs.length; i++) run.signs[i] = !!run.signs[i];
  dressSigns();
}
// What each kind of sign teaches: HUNT.md 7.5 (print 8, mark 15, shed 15, feed 25).
const TRAIL_GAIN = { print: 8, mark: 15, shed: 15, feed: 25 };
function pickKind(rng) { const r = rng(); return r < 0.44 ? 'print' : r < 0.7 ? 'mark' : r < 0.86 ? 'shed' : 'feed'; }
/** Point at fraction k of a polyline; out.k = heading there. */
function alongLine(line, k, out) {
  let L = 0;
  for (let i = 1; i < line.length; i++) L += dist2(line[i - 1][0], line[i - 1][1], line[i][0], line[i][1]);
  let left = clamp01(k) * L;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], l = dist2(a[0], a[1], b[0], b[1]);
    if (left <= l || i === line.length - 1) { const t = l > 0 ? clamp01(left / l) : 0; out.x = lerp(a[0], b[0], t); out.z = lerp(a[1], b[1], t); out.k = Math.atan2(b[0] - a[0], b[1] - a[1]); return out; }
    left -= l;
  }
  return out;
}
const knownName = () => (R.data && loreRank(R.data.id) > 0 ? R.data.name : '?');
function readSign(s) {
  const run = curRun();
  if (!run || s.read) return;
  s.read = true; run.signs[s.i] = true;
  if (s.it) { dropIt(s.it); s.it = null; }
  const gain = TRAIL_GAIN[s.kind] * (1 + perk(activeHeroId(), 'sense'));
  addTrail(gain);
  lorePlus('sign', run.writId + ':' + s.i);
  _sEv.kind = s.kind; _sEv.x = s.x; _sEv.z = s.z; _sEv.text = (R.data.signs && R.data.signs[s.kind]) || ''; _sEv.gain = gain; _sEv.trail = run.trail;
  emit('hunt:sign', _sEv);
  play(s.kind === 'shed' ? 'sparkle' : 'quest:step', s.x, s.z);
  if (s.kind === 'shed') gleanRoll('shed', 0);
  dressSigns();
  saveSoon();
}
function addTrail(v) {
  const run = curRun();
  if (!run || !(v > 0)) return;
  run.trail = Math.min(TRAIL.need, run.trail + v);
  if (run.trail >= TRAIL.need) reveal();
}
function reveal() {
  const run = curRun();
  if (!run || R.revealedOnce) return;
  R.revealedOnce = true;
  if (run.markT <= 0) run.trail = TRAIL.need;
  lorePlus('reveal');
  play('chime', G.player.pos.x, G.player.pos.z);
  emit('hunt:revealed', { beastId: run.beastId });
}
const revealed = () => { const r = curRun(); return !!r && (r.phase === 'quelled' || (running(r) && (r.trail >= TRAIL.need || r.markT > 0))); };
function clearSigns() { for (const s of signs) if (s.it) dropIt(s.it); signs.length = 0; dressSigns(); }
function pulse() {
  const run = curRun(), p = G.player.pos;
  if (!run || !running(run) || R.pulseCd > 0) return false;
  R.pulseCd = TRAIL.pulseCd;
  fx('ring', { x: p.x, z: p.z, radius: TRAIL.senseR, dur: 1.1, color: '#5fd6e0' }); play('chime', p.x, p.z, 0.8, 1.2);
  for (const s of signs) if (!s.read && distSq2(s.x, s.z, p.x, p.z) < TRAIL.senseR * TRAIL.senseR) s.glow = 3;
  return true;
}
function stepTracking(dt, run) {
  const p = G.player.pos, b = R.b;
  if (R.pulseCd > 0) R.pulseCd -= dt;
  if (run.markT > 0) { run.markT = Math.max(0, run.markT - dt); if (run.markT <= 0 && run.trail < TRAIL.need) R.revealedOnce = false; }
  const r2 = TRAIL.readR * TRAIL.readR;
  for (let i = 0; i < signs.length; i++) {
    const s = signs[i];
    if (s.glow > 0) s.glow -= dt;
    if (!s.read && s.kind === 'print' && distSq2(s.x, s.z, p.x, p.z) < r2 && Math.abs(p.y - s.y) < 3) readSign(s);
  }
  if (!b) return;
  if (run.trail < TRAIL.need && R.dist < TRAIL.watchR && !b.buried && onScreen(b.x, b.z, 0.6)) addTrail(TRAIL.watch * dt);
  // fresh prints behind it
  if (!b.aloft && !b.buried && R.dist < STREAM_IN && distSq2(b.x, b.z, R.printX, R.printZ) > 6.5) { R.printX = b.x; R.printZ = b.z; stampPrint(b.x, b.z, b.yaw); }
}
/** Where the pointer flame leads. known = it is the thing itself, not a trail to it. */
function lampward(out) {
  const run = curRun();
  out = out || {};
  if (!run) return null;
  if (run.phase === 'taken') { const c = HUNT_CAMPS[run.campId]; out.x = c.x; out.z = c.z; out.known = true; return out; }
  if (run.phase === 'quelled') {
    for (const g of run.gleans) if (g.left > 0) { out.x = g.x; out.z = g.z; out.known = true; return out; }
    return null;
  }
  if (!running(run) || !R.b) return null;
  if (revealed()) { out.x = R.b.x; out.z = R.b.z; out.known = true; return out; }
  if (run.trail < TRAIL.lampwardMin) return null;
  const p = G.player.pos;
  let best = null, bd = 1e18;
  for (let i = 0; i < signs.length; i++) { const s = signs[i]; if (s.read) continue; const d = distSq2(s.x, s.z, p.x, p.z); if (d < bd) { bd = d; best = s; } }
  if (best) { out.x = best.x; out.z = best.z; } else { const a = areaNow(); if (!a) return null; out.x = a.x; out.z = a.z; }
  out.known = false;
  return out;
}

// =============================================================================
// 12. GLEANING
// =============================================================================
function addGlean(kind, x, z, left, rolls) {
  const run = curRun();
  if (!run || !(left > 0)) return;
  const g = { id: kind, kind, x, z, left, rolls: rolls.slice() };
  run.gleans.push(g);
  pushGlean(g);
}
const gleanIts = [];                                   // { g, it }
function pushGlean(g) {
  if (!(g.left > 0)) return;
  const y = groundY(g.x, g.z), r = g.kind === 'body' ? Math.max(0.6, TUNE.carcassR - C.INTERACT_RANGE) : 1;
  gleanIts.push({ g, it: pushIt('hunt_glean_' + g.kind, g.x, y, g.z, r, g.kind === 'tail' ? HUNT_TEXT.gleanTail : HUNT_TEXT.glean, R.data.name, { t: 'glean', g }) });
}
function clearGleans() { for (const o of gleanIts) dropIt(o.it); gleanIts.length = 0; H.glean = null; }
/** One roll on a drop table, granted at once. Returns the item id or null. */
function gleanRoll(source, extra) {
  const id = R.data.id, table = dropTable(id, source) || dropTable(id, 'body'), run = curRun();
  if (!table) return null;
  let slot = table[0][0], n = table[0][2];
  if (extra > 0 && rand() < extra) { slot = 'g'; n = 1; }
  else {
    let sum = 0;
    for (const r of table) sum += r[1];
    let t = rand() * sum;
    for (const r of table) { t -= r[1]; if (t <= 0) { slot = r[0]; n = r[2]; break; } }
  }
  const item = matOf(id, slot) || matOf(id, 'c1');
  if (!item) return null;
  grant(item, n, 'hunt');
  if (run) run.got[item] = (run.got[item] || 0) + n;
  _gained.itemId = item; _gained.n = n; _gained.source = source;
  emit('hunt:glean', _gained);
  if (slot === 'g') { toast(HUNT_TEXT.gall, 'reward', 'star'); play('upgrade'); }
  return item;
}
function gleanPiece(g) {
  const run = curRun();
  if (!run || !(g.left > 0)) return;
  g.left--;
  const source = g.kind === 'tail' ? 'tail' : g.rolls.length ? g.rolls.shift() : 'body';
  gleanRoll(source, perk(activeHeroId(), 'gall') + (run.hard ? TUNE.hard.gallBonus : 0));
  lorePlus('glean');
  play('sparkle', g.x, g.z);
  if (g.left <= 0) for (let i = gleanIts.length - 1; i >= 0; i--) if (gleanIts[i].g === g) { dropIt(gleanIts[i].it); gleanIts.splice(i, 1); }
  saveSoon();
}
function stepGlean(dt, run) {
  // the loose tail may still be rolling: its glean point follows it
  const loose = R.b && R.b.loose;
  for (let i = 0; i < gleanIts.length; i++) {
    const o = gleanIts[i];
    if (o.g.kind === 'tail' && loose && Number.isFinite(loose.x)) { o.g.x = loose.x; o.g.z = loose.z; o.it.x = loose.x; o.it.z = loose.z; o.it.y = groundY(loose.x, loose.z); }
  }
  const g = H.glean, p = G.player.pos;
  if (!g) return;
  if (!(g.left > 0) || !heroUp() || G.player.hitstunT > 0 || distSq2(p.x, p.z, H.gleanX, H.gleanZ) > 0.8) { H.glean = null; return; }
  H.slow = Math.min(H.slow, 0.3);
  H.gleanT += dt;
  if (H.gleanT >= TUNE.gleanHold) { H.gleanT = 0; gleanPiece(g); if (!(g.left > 0)) H.glean = null; }
}

// =============================================================================
// 13. THE WRIT (HUNT.md 7.6)
// =============================================================================
const writOf = (id) => gearCall('writOf', id) || HUNTS[id] || null;
function slateOpen() { return checkCond(HUNT_SLATE.unlock); }
function canAccept(writId) {
  const w = writOf(writId), run = curRun();
  if (!w || !BEASTS[w.beast]) return no(HUNT_TEXT.cannot.locked);
  if (!slateOpen()) return no(HUNT_SLATE.lockedText);
  if (run) return no(HUNT_TEXT.cannot.mode);
  if (G.mode !== 'play' && G.mode !== 'menu') return no();
  if (G.combat.inCombat) return no(HUNT_TEXT.cannot.combat);
  if (G.boss && G.boss.active) return no();
  const st = gearCall('writState', writId);
  if (st && st.state === 'locked') return no(st.reason || HUNT_TEXT.cannot.locked);
  if (st && w.posted && st.state === 'done') return no(st.reason || HUNT_TEXT.cannot.none);
  if (!st && w.needs && w.needs.mark > slice().mark) return no(HUNT_TEXT.cannot.locked);
  return ok({ reason: '' });
}
/** Point the runtime at the run's writ. false when the writ no longer exists (an old posted one). */
function bindWrit(run) {
  const w = writOf(run.writId);
  if (!w || !BEASTS[run.beastId]) return false;
  R.writ = w; R.mod = MODIFIERS[run.mod] || null; R.set = (R.mod && R.mod.set) || EMPTY; R.data = BEASTS[run.beastId];
  fightStats(w, R.mod, R.lvl);
  R.maxHp = run.beast.maxHp; R.k = R.maxHp / R.data.hp; R.darkTold = false;
  return true;
}
function trailStart(beastId) {
  const rank = loreRank(beastId);
  let v = 0;
  for (const r of LORE.ranks) if (rank >= r.rank && r.trailStart) v = r.trailStart;
  return v;
}
function accept(writId) {
  const can = canAccept(writId);
  if (!can.ok) return can;
  const w = writOf(writId);
  teardown();                                         // an earlier beast may still be walking off
  makeRun(w);
  gearCall('restock');                                // the slate refills the belt like any Wayfire
  beastCall('prewarm', w.beast);
  emit('hunt:accepted', { writId: w.id, beastId: w.beast });
  saveSoon();
  return ok();
}
function makeRun(w) {
  const mod = MODIFIERS[w.mod] || null, set = (mod && mod.set) || EMPTY, seed = Math.floor(rand() * 4294967295) >>> 0, rng = makeRng(seed ^ 0x51f15e), st = fightStats(w, mod, {});
  const start = HUNT_AREAS[w.start] || HUNT_AREAS[BEASTS[w.beast].areas[0]], size = TUNE.size;
  const scale = (size.min + (size.max - size.min) * (rng() + rng()) * 0.5) * (set.scale || 1);
  slice().run = {
    writId: w.id, beastId: w.beast, mod: mod ? mod.id : null, hard: !!w.hard, seed, phase: 'taken', t: 0, limit: set.limit || w.limit, wicks: set.wicks || w.wicks || TUNE.wicks, downs: 0,
    campId: HUNT_CAMPS[w.camp] ? w.camp : BEASTS[w.beast].camp, trail: trailStart(w.beast), signs: [], supperEaten: false, breaks: 0, quellT: TUNE.quellTime, markT: 0, got: {}, gleans: [],
    beast: { hp: st.hp, maxHp: st.hp, x: start.x, z: start.z, area: start.id, scale: Math.round(scale * 1000) / 1000, anger: 0, vigor: TUNE.vigor.max, gauge: (BEASTS[w.beast].gauge && BEASTS[w.beast].gauge.start) || 0, stages: {}, severed: {}, tolls: {}, counts: {} },
  };
  bindWrit(slice().run);
}
function canSetOut() {
  const run = curRun();
  if (!run || (run.phase !== 'taken' && run.phase !== 'track')) return no(HUNT_TEXT.cannot.none);
  if (G.mode !== 'play' && G.mode !== 'menu') return no();
  if (G.combat.inCombat) return no(HUNT_TEXT.cannot.combat);
  const c = HUNT_CAMPS[run.campId];
  if (slice().camps[c.id]) return ok({ reason: '', camp: true });
  if (WAYPOINT_MAP[c.waypoint]) return ok({ reason: '', camp: false });
  return no('That hunt has no travel destination.');
}
function setOut() {
  const can = canSetOut();
  if (!can.ok) return can;
  const run = curRun(), c = HUNT_CAMPS[run.campId];
  if (can.camp) toCamp(false);
  else {
    const q = G.sys.quests, res = q && q.teleport ? callOn(q, 'quests', 'teleport', c.waypoint) : null;
    if (!res || res.ok === false) return no((res && res.reason) || HUNT_TEXT.cannot.mode);
  }
  if (run.phase === 'track') return ok();              // already out: only the walk back to the fire
  const w = R.writ;
  if (w.hours && !inHours(w.hours)) callOn(G.sys.world, 'world', 'setTime', w.hours[0] + 0.3);
  startTrack();
  emit('hunt:setout', { writId: run.writId, beastId: run.beastId });
  return ok();
}
const inHours = (h) => { const t = G.time.hours; return h[0] <= h[1] ? t >= h[0] && t < h[1] : t >= h[0] || t < h[1]; };
/** The clock starts: signs are laid, the beast stands on its ground, the scenery is whole again. */
function startTrack() {
  const run = curRun();
  if (!run || run.phase !== 'taken') return;
  run.phase = 'track'; run.t = 0;
  resetHazards();
  setWeather();
  spawnBeast(run);
  makeSigns(run);
  if (run.trail >= TRAIL.need) reveal();
  saveSoon();
}
/** A modifier's weather is renewed while the writ burns (world.js would let foreign weather blow over in seconds) and clears soon after. */
function setWeather() {
  const w = R.set.weather || (R.writ && R.writ.weather), env = G.env;
  if (!w || !WEATHER[w] || (G.sys.net && G.sys.net.live)) return;     // in a shared room the server owns the sky
  if (env.weather === w) { env.weatherT = Math.max(env.weatherT || 0, 30); return; }
  const prev = env.weather;
  env.weather = w; env.weatherT = 30;
  emit('env:weather', { weather: w, prev });
}
function easeWeather() { const w = R.set.weather || (R.writ && R.writ.weather); if (w && G.env.weather === w) G.env.weatherT = Math.min(G.env.weatherT || 0, 20); }
function spawnBeast(run) {
  const rb = run.beast, r = rb;
  if (R.b) removeBeast();
  const b = beastCall('createBeast', run.beastId, { x: r.x, z: r.z, yaw: rand() * TAU, area: r.area, hard: run.hard, scale: r.scale, speedMul: 1, angerMul: R.set.anger || 1, rageDurMul: R.set.rageDur || 1, stages: Object.assign({}, r.stages), severed: Object.assign({}, r.severed) });
  if (!b || !b.parts || !b.caps) { warnOnce('createBeast(' + run.beastId + ') returned no beast'); return; }
  R.b = b; R.engaged = false; R.leaving = false; R.drowse = false; R.sneakT = -99; R.cling = 0; R.aim = -1; R.stagT = -99; F.part = -1; stonesDirty = true;
  b.frac = r.hp / R.maxHp; b.hitFlash = 0; b.hitPart = -1;
  if (r.anger > 0) b.anger = r.anger;
  if (r.vigor < TUNE.vigor.max) b.vigor = r.vigor;
  if (r.gauge > 0) b.gauge = r.gauge;
  const c = r.counts;
  R.P = b.parts.map((p) => {
    const id = p.data.id, P = newPart();
    P.dmg = c['dmg:' + id] || 0; P.sever = c['sever:' + id] || 0; P.flinch = c['flinch:' + id] || 0; P.trip = c['trip:' + id] || 0; P.nFlinch = c['nflinch:' + id] || 0; P.nTrip = c['ntrip:' + id] || 0;
    return P;
  });
  R.printX = b.x; R.printZ = b.z;
}
function removeBeast() {
  if (R.b) beastCall('removeBeast', R.b);
  R.b = null; R.leaving = false; R.engaged = false; R.aim = -1; F.part = -1; stonesDirty = true;
}
/** Copy the live beast into the save slice (a few times a second and before every save). */
function syncRun() {
  const run = curRun(), b = R.b;
  if (!run || !b || run.phase === 'taken') return;
  const rb = run.beast, c = rb.counts, r2 = (v, d) => Math.round(num(v, d) * 100) / 100;
  rb.x = r2(b.x, rb.x); rb.z = r2(b.z, rb.z);
  if (HUNT_AREAS[b.area]) rb.area = b.area;
  rb.anger = num(b.anger, 0); rb.vigor = num(b.vigor, TUNE.vigor.max); rb.gauge = num(b.gauge, 0);
  for (let i = 0; i < R.P.length; i++) {
    const P = R.P[i], k = KEYS(b.parts[i].data.id);
    if (P.dmg) c[k.dmg] = Math.round(P.dmg); else if (c[k.dmg]) c[k.dmg] = 0;
    if (P.sever) c[k.sever] = Math.round(P.sever);
    if (P.flinch || c[k.flinch]) c[k.flinch] = Math.round(P.flinch);
    if (P.trip || c[k.trip]) c[k.trip] = Math.round(P.trip);
    if (P.nFlinch) c[k.nflinch] = P.nFlinch;
    if (P.nTrip) c[k.ntrip] = P.nTrip;
  }
}
const _keys = Object.create(null);
function KEYS(id) { return _keys[id] || (_keys[id] = { dmg: 'dmg:' + id, sever: 'sever:' + id, flinch: 'flinch:' + id, trip: 'trip:' + id, nflinch: 'nflinch:' + id, ntrip: 'ntrip:' + id }); }

const timeLeft = () => { const r = curRun(); return r ? Math.max(0, r.limit - r.t) : 0; };
const wicksLeft = () => { const r = curRun(); return r ? Math.max(0, r.wicks + Math.round(perk(activeHeroId(), 'wick')) - r.downs) : 0; };
function condition() {
  const f = R.b && curRun() ? curRun().beast.hp / R.maxHp : 1;
  let c = CONDITION[0];
  for (const k of CONDITION) if (f <= k.at) c = k;
  return c;
}

// ---- the party falls
function onHeroDown(e) {
  const run = curRun();
  if (!running(run) || !e) return;
  const id = e.heroId;
  run.downs++;
  cancelBusy(true); if (H.bracing) endBrace();
  const left = wicksLeft();
  emit('hunt:wick', { left, heroId: id });
  if (left <= 0) R.pendFail = 'wicks';
  else if (!anyHeroAlive()) {
    // combat.js decides about the wipe right after this event: with a Wick left the last hero stands up again
    callOn(G.sys.combat, 'combat', 'reviveHero', id, 1);
    R.pendCamp = true;
  }
  saveSoon();
}
function onRespawn() {                                  // after main.js: a real wipe while the writ still burns
  const run = curRun();
  if (running(run) && !R.pendFail && wicksLeft() > 0 && G.mode === 'play') R.pendCamp = true;
}
/** Stand the hero beside the writ's Wayfire. rescue = after a fall: everybody gets at least half their health. */
function toCamp(rescue) {
  const run = curRun(), c = HUNT_CAMPS[run ? run.campId : '']; if (!c) return;
  campSpot(c, _pt);
  callOn(G.sys.player, 'player', 'teleport', _pt.x, _pt.z, yawTo(_pt.x, _pt.z, c.x, c.z));
  if (!rescue) return;
  for (const id of G.party.members) {
    const h = G.party.heroes[id], max = heroStats(id).maxHp;
    if (h.hp <= 0) callOn(G.sys.combat, 'combat', 'reviveHero', id, 0.5);
    if (h.hp < max * 0.5) h.hp = Math.round(max * 0.5);
  }
}
function campSpot(c, out) {
  const w = G.sys.world;
  for (let i = 0; i < 12; i++) {
    const a = c.yaw + i * 0.52, x = c.x + Math.sin(a) * 2.6, z = c.z + Math.cos(a) * 2.6;
    _rc.x = x; _rc.z = z; _rc.hit = false;
    if (w && w.resolveCircle) w.resolveCircle(x, z, C.HERO_RADIUS + 0.1, _rc);
    if (_rc.hit || slopeAt(x, z) > 0.6 || heightAt(x, z) < 0.2) continue;
    out.x = x; out.z = z; return out;
  }
  out.x = c.x + Math.sin(c.yaw) * 2.6; out.z = c.z + Math.cos(c.yaw) * 2.6;
  return out;
}

// ---- how a writ ends
function endRun(run, phase) {
  run.phase = phase;
  easeWeather();
  syncRun();
  dropCore(); clearFields(); clearGadgets(); clearSigns(); clearGleans(); camBack(); H.riposteT = 0; H.springT = 0; if (H.bracing) endBrace();
  R.pendFail = null; R.pendCamp = false; R.revealedOnce = false; R.engaged = false; R.aim = -1;
  gearCall('clearSupper');
  if (phase === 'failed') together.left();
}
function letGo() {                                     // the beast shakes itself and goes home
  if (!R.b) return;
  if (R.b.state === 'leave' || R.b.state === 'gone' || cmd('leave')) { R.leaving = true; R.leaveT = LEAVE_MAX; } else removeBeast();
}
function fail(reason) {
  const run = curRun();
  if (!run || run.phase === 'done' || run.phase === 'failed') return;
  if (run.guest) { together.left(); partGuest(); if (reason === 'wicks') toast(HUNT_TEXT.failWicks, 'warn'); return; }
  const s = slice(), wasOut = run.phase !== 'taken', id = run.beastId;
  if (wasOut) { const t = tallyOf(s, id); t.failed++; lorePlus('fail'); }
  endRun(run, 'failed');
  setMusic(null);
  if (reason === 'wicks') toast(HUNT_TEXT.failWicks, 'warn'); else if (reason === 'time') toast(HUNT_TEXT.failTime, 'warn'); else toast(HUNT_TEXT.failGone, 'info');
  const payload = { writId: run.writId, beastId: id, reason, time: run.t, items: Object.entries(run.got), breaks: run.breaks, out: wasOut };
  emit('hunt:failed', payload);
  if (wasOut) emit('hunt:end', { result: 'failed' });
  s.run = null;
  letGo();
  if (wasOut) showResult(payload);
  saveSoon();
}
function abandon() { const run = curRun(); if (!run) return no(HUNT_TEXT.cannot.none); if (run.phase === 'quelled') complete(); else fail('gone'); return ok(); }
function tallyOf(s, id) { return s.tally[id] || (s.tally[id] = { quelled: 0, failed: 0, best: 0, min: 0, max: 0 }); }
function showResult(payload) { if (G.mode === 'play' && !uiCall('isOpen')) uiCall('result', payload); }

function complete() {
  const run = curRun();
  if (!run || run.phase !== 'quelled') return;
  if (run.guest) { completeGuest(run); return; }
  const s = slice(), w = R.writ, id = run.beastId, time = Math.round(run.t * 10) / 10, first = w.posted ? !s.posted.done[w.id] : !s.done[w.id];
  // trophy writs pay their extra only when enough parts broke
  const plain = R.set.breaks && run.breaks < R.set.breaks;
  const pay = gearCall('rewardsOf', w, first, run.breaks) || { glint: w.rewards ? w.rewards.glint : 0, starseeds: 0, xp: 0, items: (w.rewards && w.rewards.items) || [] };
  // reward rolls: one for the writ and one for every part that came off (HUNT.md 7.6; the validator counts about four)
  const before = Object.assign({}, run.got);
  for (let i = 0; i <= run.breaks; i++) gleanRoll('reward', 0);
  const items = {};                                    // what the writ paid; what was gleaned is listed apart
  for (const ref in run.got) { const n = run.got[ref] - (before[ref] || 0); if (n > 0) items[ref] = n; }
  for (const [ref, n] of pay.items || []) { grant(ref, n, 'hunt'); items[ref] = (items[ref] || 0) + n; }
  if (pay.glint > 0) grant('glint', pay.glint, 'hunt');
  if (pay.starseeds > 0) grant('starseeds', pay.starseeds, 'hunt');
  // heroes have no levels (GEAR.md): a hunt pays in glint, starseeds and parts, never xp
  // tally, best time, stamps
  const t = tallyOf(s, id), scale = run.beast.scale;
  t.quelled++;
  if (!t.best || time < t.best) t.best = time;
  t.min = t.min ? Math.min(t.min, scale) : scale; t.max = Math.max(t.max, scale);
  let best = time, newBest = true;
  if (w.posted) {
    if (s.posted.day !== G.time.day) s.posted = { day: G.time.day, done: {} };
    s.posted.done[w.id] = true;
  } else {
    const d = s.done[w.id] || (s.done[w.id] = { n: 0, best: 0 });
    newBest = !d.best || time < d.best;
    d.n++; if (newBest) d.best = time;
    best = d.best;
  }
  let mark = 0;
  for (const m of MARKS) if (m.mark === s.mark + 1 && m.need.every((q) => s.done[q])) { s.mark = m.mark; mark = m.mark; }
  const size = scale <= TUNE.size.runt ? 'runt' : scale >= TUNE.size.giant ? 'giant' : null;
  endRun(run, 'done');
  setMusic(null);
  const payload = { writId: w.id, beastId: id, time, best, newBest, first, items: Object.entries(items), gleaned: Object.entries(before), glint: pay.glint || 0, xp: pay.xp || 0, starseeds: pay.starseeds || 0, mark, size, breaks: run.breaks, extraPaid: !plain };
  emit('hunt:complete', payload);
  s.run = null;
  if (R.data.tier === 4) toast(HUNT_TEXT.wakesApex, 'quest'); else toast(HUNT_TEXT.wakes, 'quest');
  letGo();
  showResult(payload);
  saveSoon();
}

// ---- hunting together: what src/hunts/together.js is lent
/** A friend's hunt: a run of this hero's own, without the writ's clock, signs or stamp. */
function guest(w, k, kept) {
  teardown(); makeRun(w);
  const run = curRun(), m = k.s;
  run.guest = true; run.kept = kept || null; run.phase = 'track'; run.trail = TRAIL.need; run.limit = m.l || 1200; run.beast.x = m.x; run.beast.z = m.z; run.beast.scale = m.c;
  spawnBeast(run); setMax(k.max); parts(m.p, true);
}
/** Back to what this hero was doing before. */
function partGuest() {
  const run = curRun(); if (!run || !run.guest) return;
  endRun(run, 'done'); setMusic(null);
  emit('hunt:end', { result: 'left' });
  slice().run = run.kept || null;
  if (run.kept) { teardown(); resume(); } else letGo();
  saveSoon();
}
/** What a friend gets: what they gleaned, a roll for the beast and for each part that came off, and half the writ's glint. The stamp is the taker's. */
function completeGuest(run) {
  const id = run.beastId, before = Object.assign({}, run.got), items = {}, scale = run.beast.scale, time = Math.round(run.t * 10) / 10, glint = Math.round(((R.writ.rewards && R.writ.rewards.glint) || 0) * 0.5);
  for (let i = 0; i <= run.breaks; i++) gleanRoll('reward', 0);
  for (const ref in run.got) { const n = run.got[ref] - (before[ref] || 0); if (n > 0) items[ref] = n; }
  if (glint > 0) grant('glint', glint, 'hunt');
  const t = tallyOf(slice(), id); t.quelled++; t.min = t.min ? Math.min(t.min, scale) : scale; t.max = Math.max(t.max, scale);
  partGuest();
  if (!run.kept) toast(HUNT_TEXT.wakes, 'quest');
  showResult({ writId: run.writId, beastId: id, time, best: 0, newBest: false, first: false, items: Object.entries(items), gleaned: Object.entries(before), glint, xp: 0, starseeds: 0, mark: 0, size: null, breaks: run.breaks, extraPaid: false });
  saveSoon();
}
/** It fell while this hero was away: everything straight into the bag. */
function payLate(beastId, n) {
  const keep = R.data; if (!BEASTS[beastId]) return;
  R.data = BEASTS[beastId];
  try { for (let i = 0; i < TUNE.gleanBody; i++) gleanRoll('body', 0); for (let i = 0; i <= Math.min(n, R.data.parts.length); i++) gleanRoll('reward', 0); toast(R.data.name + ' fell. Your share is in your bag.', 'reward', 'star'); } finally { R.data = keep; }
  saveSoon();
}
/** The server says it has fallen. n: how many broken parts it counted, -1 when it did not say. */
function fall(n) {
  const run = curRun(); if (!running(run) || !R.b) return;
  if (n >= 0 && run.guest) run.breaks = Math.min(run.breaks, n);
  if (R.b._.mirror) R.b._.mirror = null;
  run.beast.hp = 0; quell();
}
function setMax(max) {
  const run = curRun(); if (!run || !(max > 0)) return;
  if (!run.beast.base) run.beast.base = run.beast.maxHp;
  run.beast.hp = Math.min(max, run.beast.hp * max / run.beast.maxHp); run.beast.maxHp = max; R.maxHp = max; R.k = max / R.data.hp;
  if (R.core) R.core.maxHp = max;
  if (R.b) R.b.frac = run.beast.hp / max;
}
/** Parts as the leading page has them. quiet: they were broken before this hero came. */
function parts(p, quiet) {
  const run = curRun(), b = R.b; if (!b || !run) return;
  for (let i = 0; i < b.parts.length; i++) {
    const d = b.parts[i].data, st = run.beast.stages[d.id] || 0;
    if (p[i] === 's') { if (run.beast.severed[d.id]) continue; if (quiet) { run.beast.severed[d.id] = true; beastCall('applySever', b, i); } else severPart(i); }
    else if (+p[i] > st) { if (quiet) { run.beast.stages[d.id] = +p[i]; beastCall('applyBreak', b, i, +p[i]); } else breakPart(i, +p[i]); }
  }
}
/** A friend's blow, as far as the server allowed it: the beast here takes it as it takes ours. */
function blowFrom(m, tolls, element) {
  if (!alive()) return;
  const i = R.b.parts[m.i] ? m.i : 0, open = R.b.open;
  if (m.d > 0) felt(m.d, i, element, activeHeroId(), !!m.s, !!m.z);
  if (m.w > 0 && R.b.parts[i].active !== false) wearPart(i, m.w, 'edge');
  if (m.d > 0 && !open && !R.b.open && !m.z) jolt(i, m.d);
  for (const [k, v] of m.tl) addToll(tolls[k], v, i);
}
/** A friend's trap, bomb or smoke, seen here. */
function toolFrom(tool, x, z, yaw) {
  const u = tool.use, sx = Math.sin(yaw), sz = Math.cos(yaw), y = groundY(x, z);
  if (u.kind === 'trap') placeTrap(tool, x + sx * 1.1, z + sz * 1.1);
  else if (u.kind === 'smoke') smokes.push({ x, z, r: u.radius, t: u.dur, puff: 0, handle: fx('zone', { x, y, z, radius: u.radius, dur: u.dur, color: '#b9c0d8' }) });
  else if (u.kind === 'flash') { fx('elemBurst', { x: x + sx, y: y + 1.6, z: z + sz, radius: 3, element: 'lumen' }); play('chime', x, z, 1, 1.5); }
  else if (u.kind === 'bomb') { const d = R.b && !u.fuse ? clamp(dist2(R.b.x, R.b.z, x, z) - 0.5, 2, u.throw) : u.throw, a = R.b && !u.fuse ? Math.atan2(R.b.x - x, R.b.z - z) : yaw; throwBomb(tool, x + Math.sin(a) * d, z + Math.cos(a) * d); const o = bombs[bombs.length - 1]; o.theirs = true; o.sx = x; o.sy = y + 1.2; o.sz = z; }
  else fx('ring', { x, z, radius: 6, dur: 0.8, color: '#ffc83a' });
}
function trapGone(x, z) { let k = -1, bd = 4; for (let i = 0; i < traps.length; i++) { const d = distSq2(traps[i].x, traps[i].z, x, z); if (d < bd) { bd = d; k = i; } } if (k >= 0) { fx('elemBurst', { x, y: groundY(x, z) + 0.6, z, radius: traps[k].u.radius, element: 'bloom' }); removeTrap(k); } }
/** A friend's rock, flare or plunge caught it. */
function askFrom(name, a) {
  if (!alive()) return;
  if (name === 'topple') doTopple(0, a.dur, 'hazard'); else if (name === 'trip') doTrip(0, a.dur, 'leg'); else if (name === 'bound') doBound(a.dur, 'snarevine');
  else if (name === 'dazzle') { const up = R.b.aloft; if (cmd('dazzle', a) && up) fell(-1); } else cmd(name, a);
}
/** Remove every trace of the running hunt from the world (not from the save). */
function teardown() {
  numRestore(); flushNothing(); releaseShots(); easeWeather();
  dropCore(); clearFields(); clearGadgets(); clearSigns(); clearGleans(); clearPrints(); camBack();
  removeBeast();
  if (H.bracing) endBrace();
  H.riposteT = 0; H.springT = 0; H.recoil = false; H.slow = 1; H.hazardSlow = 1; applySlow();
  R.writ = null; R.mod = null; R.set = EMPTY; R.data = null; R.P = []; R.pendFail = null; R.pendCamp = false; R.revealedOnce = false; R.finishT = 0; R.depth = 0; R.pullV = 0; R.dist = 1e9;
  setMusic(null);
}
/** Pick up the run the save holds (HUNT.md 7.6, 'game:start'). */
function resume() {
  const s = slice(), run = s.run;
  if (!run) return;
  if (run.phase === 'done' || run.phase === 'failed' || !bindWrit(run)) { s.run = null; gearCall('clearSupper'); return; }
  if (run.phase === 'taken') { beastCall('prewarm', run.beastId); return; }
  spawnBeast(run);
  if (run.phase === 'quelled') { cmd('quell', { still: true }); if (R.b) R.b.frac = 0; for (const g of run.gleans) pushGlean(g); R.revealedOnce = true; return; }
  R.revealedOnce = run.trail >= TRAIL.need || run.markT > 0;
  makeSigns(run);
  for (const g of run.gleans) pushGlean(g);
  setWeather();
}

// ---- music
function setMusic(cue) {
  if (R.music === cue) return;
  R.music = cue;
  const sy = G.sys.systems, a = G.sys.audio;
  if (sy && sy.musicOn && sy.musicOn()) return;
  if (a && a.setMusic) { try { a.setMusic(cue); } catch (err) { warnOnce('audio.setMusic', err); } }
}
function stepMusic(run) {
  if (!running(run) || !R.b) return;
  setMusic(fighting() ? R.data.music : revealed() || R.dist < MUSIC_NEAR ? 'hunt_trail' : null);
}

// =============================================================================
// 14. INTERACTABLES
// =============================================================================
function pushIt(id, x, y, z, radius, prompt, label, ref) {
  const it = { id, kind: 'hunt', x, y, z, radius, prompt, label, enabled: true, auto: false, obj: null, ref };
  G.interactables.push(it);
  return it;
}
function dropIt(it) { it.enabled = false; const i = G.interactables.indexOf(it); if (i >= 0) G.interactables.splice(i, 1); if (G.focus === it) G.focus = null; }
const campIts = {};
function placeInteractables() {
  pushIt(HUNT_SLATE.id, slateAt.x, groundY(slateAt.x, slateAt.z), slateAt.z, HUNT_SLATE.radius, HUNT_SLATE.prompt, HUNT_SLATE.name, { t: 'slate' });
  pushIt(HUNT_BENCH.id, benchAt.x, groundY(benchAt.x, benchAt.z), benchAt.z, HUNT_BENCH.radius, HUNT_BENCH.prompt, HUNT_BENCH.name, { t: 'bench' });
  for (const id in HUNT_CAMPS) { const c = HUNT_CAMPS[id]; campIts[id] = pushIt('hunt_' + id, c.x, groundY(c.x, c.z), c.z, 1, HUNT_TEXT.light, c.name, { t: 'camp', id }); }
  refreshCamps();
  for (const z of hazards) if (z.target && G.strikeTargets.indexOf(z.target) < 0) G.strikeTargets.push(z.target);
}
function refreshCamps() {
  const lit = slice().camps;
  for (const id in HUNT_CAMPS) { if (campIts[id]) campIts[id].prompt = lit[id] ? HUNT_TEXT.rest : HUNT_TEXT.light; dressCamp(id, !!lit[id]); }
}
function handleInteract() {
  const it = G.focus;
  if (!G.intent.interact || !it || it.kind !== 'hunt' || !it.enabled || !it.ref || H.cast || !heroUp()) return;
  const ref = it.ref;
  switch (ref.t) {
    case 'slate': if (!slateOpen()) { toast(HUNT_SLATE.lockedText, 'info'); break; } slice().seen = true; openPanel('writs'); break;
    case 'bench': if (!checkCond(HUNT_BENCH.unlock)) { toast(HUNT_BENCH.lockedText, 'info'); break; } openPanel('gallwork'); break;
    case 'camp': useCamp(ref.id); break;
    case 'sign': readSign(ref.sign); break;
    case 'glean': cancelBusy(false); H.glean = ref.g; H.gleanT = 0; H.gleanX = G.player.pos.x; H.gleanZ = G.player.pos.z; break;
    default: break;
  }
}
function useCamp(id) {
  const s = slice(), c = HUNT_CAMPS[id], run = curRun();
  if (R.b && R.b.aware && running(run) && dist2(R.b.x, R.b.z, c.x, c.z) < REST_REFUSE) { deny(HUNT_TEXT.cannot.combat); return; }
  if (!s.camps[id]) { s.camps[id] = true; refreshCamps(); fx('elemBurst', { x: c.x, y: groundY(c.x, c.z) + 0.8, z: c.z, radius: 2, element: 'ember' }); play('waypoint', c.x, c.z); }
  callOn(G.sys.combat, 'combat', 'reviveAll', 1);
  G.player.maxStamina = maxStamina(); G.player.stamina = G.player.maxStamina;
  gearCall('restock'); gearCall('fullTemper');
  fx('heal', { x: G.player.pos.x, y: G.player.pos.y, z: G.player.pos.z, follow: G.player });
  toast(HUNT_TEXT.restocked, 'info');
  if (run && (run.phase === 'taken' || run.phase === 'track' || run.phase === 'fight') && !run.supperEaten && R.set.supper !== false) openPanel('kettle');
  saveSoon();
}
function openPanel(tab, arg) { if (G.mode !== 'play') return false; uiCall('open', tab, arg); return true; }

// =============================================================================
// 15. WORLD DRESSING (HUNT.md 7.7). Everything is built once, shown and made solid only near the hero.
// =============================================================================
const slateAt = { x: HUNT_SLATE.x, z: HUNT_SLATE.z }, benchAt = { x: HUNT_BENCH.x, z: HUNT_BENCH.z };
const shows = [];                                      // { obj, x, z, r (0 = not solid), handle, inst? }
const campProps = {};                                  // id → { fire, glow }
const D = { root: null, trails: null, mat: null, glow: {}, signs: null, glows: null, prints: null, printI: 0, traps: {}, bombs: {}, ready: false };
const _mx = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
const ZERO = new THREE.Matrix4();

const geo = {};
function g(name) {
  if (geo[name]) return geo[name];
  switch (name) {
    case 'rock': return (geo.rock = new THREE.IcosahedronGeometry(1, 1));
    case 'ball': return (geo.ball = new THREE.IcosahedronGeometry(1, 1));
    case 'box': return (geo.box = new THREE.BoxGeometry(1, 1, 1));
    case 'post': return (geo.post = new THREE.CylinderGeometry(1, 1, 1, 7));
    case 'cone': return (geo.cone = new THREE.ConeGeometry(1, 1, 7));
    case 'gem': return (geo.gem = new THREE.OctahedronGeometry(1, 0));
    case 'loop': return (geo.loop = new THREE.TorusGeometry(1, 0.13, 5, 14));
    default: return (geo.disc = new THREE.CylinderGeometry(1, 1, 1, 18));
  }
}
/** Merge a list of [shape, colour, transform] into one toon mesh with an ink outline. */
function solid(list, ink) {
  const m = new THREE.Mesh(mergeGeometries(list.map((p) => part(g(p[0]), p[1], p[2]))), D.mat);
  m.castShadow = true; m.receiveShadow = true;
  addOutline(m, ink || 0.035);
  return m;
}
function glowing(list, color, opacity) {
  const key = color + opacity, m = new THREE.Mesh(mergeGeometries(list.map((p) => part(g(p[0]), null, p[1]))), D.glow[key] || (D.glow[key] = glowMat(color, { opacity })));
  m.userData.noOutline = true;
  return m;
}
function stand(x, z, yaw, r) {
  const o = new THREE.Group();
  o.position.set(x, groundY(x, z), z); o.rotation.y = yaw || 0; o.visible = false;
  D.root.add(o);
  shows.push({ obj: o, x, z, r: r || 0, handle: 0 });
  return o;
}

function buildSlate() {
  const o = stand(slateAt.x, slateAt.z, HUNT_SLATE.yaw, 0.75), W = '#7a4f34', S = '#39405a', chalk = '#e8e4d6';
  const p = [['post', W, { x: -1.15, y: 1.15, sx: 0.1, sy: 2.3, sz: 0.1, rz: 0.03 }], ['post', W, { x: 1.15, y: 1.1, sx: 0.1, sy: 2.2, sz: 0.1, rz: -0.02 }], ['box', S, { y: 1.45, sx: 2.2, sy: 1.35, sz: 0.1 }],
    ['box', W, { y: 2.18, sx: 2.5, sy: 0.12, sz: 0.2, rz: 0.015 }], ['box', W, { y: 0.74, sx: 2.4, sy: 0.1, sz: 0.24 }], ['ball', '#e8432e', { x: 0.72, y: 0.84, z: 0.1, s: 0.06 }], ['box', chalk, { x: 0.5, y: 0.83, z: 0.1, sx: 0.16, sy: 0.05, sz: 0.05 }]];
  const line = (x, y, w, rz) => p.push(['box', chalk, { x, y, z: 0.056, sx: w, sy: 0.026, sz: 0.012, rz: rz || 0 }]);
  line(-0.55, 1.95, 0.8, 0.02); line(-0.62, 1.78, 0.6, -0.02); line(-0.5, 1.63, 0.84, 0.01); line(-0.66, 1.05, 0.5, 0.03); line(-0.6, 0.93, 0.62, 0);
  // a chalk beast: a back, four legs and an opinion
  line(0.5, 1.72, 0.7, 0.1); line(0.24, 1.55, 0.3, 1.5); line(0.42, 1.52, 0.28, 1.65); line(0.68, 1.56, 0.3, 1.5); line(0.8, 1.6, 0.26, 1.7); line(0.93, 1.84, 0.2, 0.7);
  for (const [x, y, rz] of [[-0.05, 1.18, 0.05], [0.42, 1.1, -0.04], [0.82, 1.16, 0.03]]) { p.push(['box', '#f4e6c8', { x, y, z: 0.07, sx: 0.34, sy: 0.4, sz: 0.012, rz }]); p.push(['ball', '#a8361e', { x, y: y + 0.15, z: 0.08, sx: 0.04, sy: 0.04, sz: 0.02 }]); }
  // the writing is on both faces: as placed in the data, the front looks at the wall of the house behind it
  for (let i = 5, n = p.length; i < n; i++) {
    const [shape, color, t] = p[i];
    p.push([shape, color, Object.assign({}, t, { x: -t.x, z: -(t.z || 0), rz: -(t.rz || 0) })]);
  }
  o.add(solid(p));
}
function buildBench() {
  const o = stand(benchAt.x, benchAt.z, HUNT_BENCH.yaw, 0.95), W = '#8a5a3c';
  o.add(solid([['box', W, { y: 0.86, sx: 2, sy: 0.14, sz: 0.9 }], ['post', '#6b4530', { x: -0.85, y: 0.4, z: -0.3, sx: 0.09, sy: 0.8, sz: 0.09 }], ['post', '#6b4530', { x: 0.85, y: 0.4, z: -0.3, sx: 0.09, sy: 0.8, sz: 0.09 }],
    ['post', '#6b4530', { x: -0.85, y: 0.4, z: 0.3, sx: 0.09, sy: 0.8, sz: 0.09 }], ['post', '#6b4530', { x: 0.85, y: 0.4, z: 0.3, sx: 0.09, sy: 0.8, sz: 0.09 }], ['box', '#5a5a6e', { x: 0.55, y: 1.02, z: 0.1, sx: 0.3, sy: 0.2, sz: 0.3 }],
    ['post', '#d8d2e4', { x: 0.7, y: 1.2, z: 0.1, sx: 0.04, sy: 0.4, sz: 0.04, rz: 0.9 }], ['post', '#c98a5a', { x: -0.6, y: 1.05, sx: 0.2, sy: 0.24, sz: 0.2 }], ['cone', '#f0d8b8', { x: -0.1, y: 1.08, z: -0.15, sx: 0.1, sy: 0.5, sz: 0.1, rz: 1.3 }], ['rock', '#7be06a', { x: -0.6, y: 1.2, s: 0.13 }]]));
  o.add(glowing([['ball', { x: -0.6, y: 1.2, s: 0.24 }]], '#7be06a', 0.35));
}
function buildCamp(c) {
  const o = stand(c.x, c.z, 0, 0.7), p = [];
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; p.push(['rock', i % 2 ? '#8a8496' : '#a39db0', { x: Math.sin(a) * 0.72, y: 0.1, z: Math.cos(a) * 0.72, sx: 0.2, sy: 0.16, sz: 0.2, ry: a * 3 }]); }
  for (let i = 0; i < 3; i++) p.push(['post', '#6b4530', { y: 0.2, sx: 0.09, sy: 1.0, sz: 0.09, rx: 1.25, ry: i * 2.1 }]);
  const lx = Math.sin(c.yaw + 2.4) * 1.7, lz = Math.cos(c.yaw + 2.4) * 1.7, bx = Math.sin(c.yaw + PI) * 1.8, bz = Math.cos(c.yaw + PI) * 1.8;
  p.push(['post', '#7a4f34', { x: lx, y: 1.1, z: lz, sx: 0.07, sy: 2.2, sz: 0.07 }], ['box', '#7a4f34', { x: lx, y: 2.15, z: lz, sx: 0.5, sy: 0.06, sz: 0.06 }], ['cone', '#3a3a52', { x: lx + 0.2, y: 2.02, z: lz, sx: 0.16, sy: 0.14, sz: 0.16 }], ['post', '#ffd98a', { x: lx + 0.2, y: 1.84, z: lz, sx: 0.1, sy: 0.22, sz: 0.1 }]);
  p.push(['post', '#8a5a3c', { x: bx, y: 0.28, z: bz, sx: 0.24, sy: 1.7, sz: 0.24, rz: PI / 2, ry: 0 }]);
  o.add(solid(p));
  const fire = glowing([['cone', { y: 0.55, sx: 0.32, sy: 1.0, sz: 0.32 }], ['cone', { x: 0.15, y: 0.42, z: 0.06, sx: 0.2, sy: 0.66, sz: 0.2 }], ['cone', { x: -0.12, y: 0.4, z: -0.1, sx: 0.18, sy: 0.6, sz: 0.18 }]], '#ff9a3a', 0.85);
  const heart = glowing([['cone', { y: 0.4, sx: 0.17, sy: 0.6, sz: 0.17 }], ['ball', { x: lx + 0.2, y: 1.84, z: lz, s: 0.24 }]], '#ffe27a', 0.8);
  fire.visible = heart.visible = false;
  o.add(fire); o.add(heart);
  campProps[c.id] = { fire, heart, x: c.x, z: c.z };
}
function dressCamp(id, lit) { const c = campProps[id]; if (c) { c.fire.visible = lit; c.heart.visible = lit; } }

/** Whole and wrecked shape of each hazard kind. */
const HAZARD_LOOK = {
  cairn: () => {
    const w = [], sizes = [[0.7, 1.15], [1.75, 1.0], [2.75, 1.1], [3.7, 0.85], [4.55, 0.95], [5.4, 0.7], [6.1, 0.5]];
    sizes.forEach(([y, s], i) => w.push(['rock', i % 2 ? '#a39db0' : '#8a8496', { x: Math.sin(i * 2.3) * 0.22, y, z: Math.cos(i * 1.7) * 0.22, sx: s, sy: s * 0.62, sz: s * 0.92, ry: i }]));
    const r = [];
    for (let i = 0; i < 8; i++) r.push(['rock', i % 2 ? '#a39db0' : '#8a8496', { x: Math.sin(i * 2.4) * (0.6 + i * 0.32), y: 0.25, z: Math.cos(i * 2.4) * (0.6 + i * 0.32), sx: 0.65, sy: 0.4, sz: 0.55, ry: i }]);
    return { whole: solid(w, 0.05), wreck: solid(r, 0.04) };
  },
  snarevine: () => {
    const w = [], r = [];
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9, d = 0.9 + (i % 3) * 0.95;
      w.push(['loop', i % 2 ? '#4f9a4a' : '#3f7d46', { x: Math.sin(a) * d, y: 0.15, z: Math.cos(a) * d, sx: 0.75, sy: 0.7, sz: 1.2, ry: a * 1.7 }], ['cone', '#d86a9a', { x: Math.sin(a + 0.3) * d, y: 0.75, z: Math.cos(a + 0.3) * d, sx: 0.12, sy: 0.3, sz: 0.12, rz: 0.4 }]);
      r.push(['post', '#8a7a4a', { x: Math.sin(a) * d, y: 0.06, z: Math.cos(a) * d, sx: 0.09, sy: 1.1, sz: 0.09, rx: PI / 2, ry: 0, rz: a }]);
    }
    return { whole: solid(w), wreck: solid(r, 0.025) };
  },
  glowmire: () => {
    const w = [];
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + (i % 2) * 0.2; w.push(['post', '#5a8a5a', { x: Math.sin(a) * 4.9, y: 0.45, z: Math.cos(a) * 4.9, sx: 0.05, sy: 0.9 + (i % 3) * 0.25, sz: 0.05, rz: 0.12 }], ['ball', '#7a4f34', { x: Math.sin(a) * 4.9, y: 0.95, z: Math.cos(a) * 4.9, sx: 0.09, sy: 0.2, sz: 0.09 }]); }
    w.push(['disc', '#2f6a7a', { y: 0.03, sx: 4.7, sy: 0.05, sz: 4.7 }]);
    return { whole: solid(w, 0.02), wreck: solid([['disc', '#3a4a52', { y: 0.03, sx: 4.7, sy: 0.05, sz: 4.7 }]], 0.02), glow: glowing([['disc', { y: 0.09, sx: 4.3, sy: 0.02, sz: 4.3 }], ['ball', { y: 0.3, sx: 0.8, sy: 0.25, sz: 0.8 }]], '#5fd6e0', 0.4) };
  },
  vent: () => ({
    whole: solid([['cone', '#4a3440', { y: 0.6, sx: 1.5, sy: 1.2, sz: 1.5 }], ['rock', '#6a4a52', { y: 1.1, sx: 0.6, sy: 0.25, sz: 0.6 }], ['rock', '#5a3f48', { x: 1.1, y: 0.2, z: 0.5, s: 0.4 }], ['rock', '#5a3f48', { x: -0.9, y: 0.2, z: -0.8, s: 0.45 }]]),
    wreck: solid([['disc', '#4a3440', { y: 0.25, sx: 1.35, sy: 0.5, sz: 1.35 }], ['disc', '#241f3d', { y: 0.51, sx: 0.7, sy: 0.02, sz: 0.7 }]]), glow: glowing([['ball', { y: 1.05, sx: 0.75, sy: 0.2, sz: 0.75 }]], '#ff6a3d', 0.5) }),
  rimeshelf: () => ({
    whole: solid([['post', '#9fd2ea', { y: 2.6, sx: 0.75, sy: 5.2, sz: 0.75, rz: 0.05 }], ['rock', '#d8f0fa', { x: 0.5, y: 5.7, sx: 2.6, sy: 0.75, sz: 2.1 }], ['cone', '#c4e6f6', { x: 1.7, y: 4.7, sx: 0.22, sy: 1.5, sz: 0.22, rx: PI }], ['cone', '#c4e6f6', { x: -0.9, y: 4.8, z: 0.8, sx: 0.2, sy: 1.2, sz: 0.2, rx: PI }], ['cone', '#c4e6f6', { x: 0.7, y: 4.7, z: -1.2, sx: 0.2, sy: 1.4, sz: 0.2, rx: PI }], ['rock', '#9fd2ea', { y: 0.3, sx: 1.2, sy: 0.5, sz: 1.2 }]], 0.05),
    wreck: solid([['post', '#9fd2ea', { y: 0.5, sx: 0.75, sy: 1.0, sz: 0.75 }], ['rock', '#d8f0fa', { x: 1.7, y: 0.4, sx: 1.1, sy: 0.5, sz: 0.8 }], ['rock', '#c4e6f6', { x: -1.3, y: 0.3, z: 1.1, sx: 0.8, sy: 0.45, sz: 0.9 }], ['rock', '#d8f0fa', { x: 0.2, y: 0.3, z: -1.8, sx: 0.9, sy: 0.4, sz: 0.7 }]]) }),
  prism: () => ({
    whole: solid([['disc', '#c8c2d6', { y: 0.25, sx: 0.95, sy: 0.5, sz: 0.95 }], ['gem', '#a8dcf6', { y: 2.0, sx: 0.62, sy: 1.4, sz: 0.62, ry: 0.4 }], ['gem', '#d6c8ff', { x: 0.7, y: 1.0, z: 0.3, sx: 0.25, sy: 0.6, sz: 0.25, rz: -0.4 }]]),
    wreck: solid([['disc', '#c8c2d6', { y: 0.25, sx: 0.95, sy: 0.5, sz: 0.95 }], ['gem', '#6f7a96', { y: 0.95, sx: 0.55, sy: 0.6, sz: 0.55, rz: 0.5 }]]), glow: glowing([['gem', { y: 2.0, sx: 0.8, sy: 1.65, sz: 0.8 }]], '#ffe9a8', 0.4) }),
};
const HAZARD_SOLID = { cairn: 1.1, snarevine: 0, glowmire: 0, vent: 1.2, rimeshelf: 0.9, prism: 0.9 };
const _looks = {};
function buildHazard(z) {
  const L = _looks[z.kind] || (_looks[z.kind] = HAZARD_LOOK[z.kind]()), o = stand(z.x, z.z, 0, HAZARD_SOLID[z.kind]);
  z.y = groundY(z.x, z.z);
  z.obj = o;
  const copy = (m) => { if (!m) return null; const n = new THREE.Mesh(m.geometry, m.material); n.castShadow = m.castShadow; n.receiveShadow = m.receiveShadow; for (const c of m.children) { const k = new THREE.Mesh(c.geometry, c.material); k.userData.isOutline = true; n.add(k); } o.add(n); return n; };
  z.whole = copy(L.whole); z.wreck = copy(L.wreck); z.glow = copy(L.glow);
  if (z.def.strike) z.target = { id: z.id, x: z.x, y: z.y + z.def.strike.y, z: z.z, r: z.def.strike.r, onStrike: (info) => strikeHazard(z, info) };
  dressHazard(z);
}
function dressHazard(z) {
  const whole = z.state !== 'spent';
  if (z.whole) z.whole.visible = whole;
  if (z.wreck) z.wreck.visible = !whole;
  if (z.glow) z.glow.visible = whole;
  if (!z.target || !D.ready) return;
  const i = G.strikeTargets.indexOf(z.target);
  if (whole && i < 0) G.strikeTargets.push(z.target); else if (!whole && i >= 0) G.strikeTargets.splice(i, 1);
}

function setInst(inst, i, x, y, z, yaw, sx, sy, sz) {
  _v.set(x, y, z); _e.set(0, yaw, 0); _q.setFromEuler(_e); _s.set(sx, sy, sz);
  inst.setMatrixAt(i, _mx.compose(_v, _q, _s));
}
function instanced(geometry, mat, n, ink) {
  const m = new THREE.InstancedMesh(geometry, mat, n);
  m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true;
  for (let i = 0; i < n; i++) m.setMatrixAt(i, ZERO);
  m.instanceMatrix.needsUpdate = true;
  D.trails.add(m);
  if (ink) D.trails.add(instancedOutline(m, ink));
  return m;
}
const STONE_TINT = { meadow: '#9aa08c', highlands: '#8b93a4', marsh: '#7d9088', badlands: '#7a5a60', peak: '#c2d2e0', crown: '#c8c2d6' };
const TUFT_TINT = { meadow: '#7fbf55', highlands: '#6fa07a', marsh: '#6fa87a', badlands: '#a07a4a', peak: '#d8e8f2', crown: '#a8b4d0' };
/** The boulders and grass of all grounds: two instanced meshes. */
function buildGrounds() {
  const areas = Object.values(HUNT_AREAS), rng = makeRng(4117);
  let n = 0; for (const a of areas) n += a.stones.length;
  const stone = mergeGeometries([part(g('rock'), '#ffffff', { y: 0.75, sx: 1.55, sy: 1.25, sz: 1.4 }), part(g('rock'), '#d8d2de', { x: 0.75, y: 0.35, z: 0.5, sx: 0.75, sy: 0.6, sz: 0.7, ry: 1 }), part(g('rock'), '#e6e6d2', { x: -0.35, y: 1.75, z: 0.1, sx: 0.75, sy: 0.35, sz: 0.65, ry: 2 })]);
  const blade = (x, z, h, rz) => part(g('cone'), '#ffffff', { x, y: h * 0.5, z, sx: 0.06, sy: h, sz: 0.03, rz });
  const tuft = mergeGeometries([blade(0, 0, 0.7, 0.05), blade(0.12, 0.05, 0.5, -0.35), blade(-0.12, 0.04, 0.55, 0.35), blade(0.03, -0.1, 0.45, -0.15), blade(-0.05, 0.12, 0.4, 0.2)]);
  const TUFTS = 12, col = new THREE.Color();
  const S = instanced(stone, toonMat('#ffffff', { vertexColors: true, ramp: 'terrain' }), n, 0.05), T = instanced(tuft, toonMat('#ffffff', { vertexColors: true, ramp: 'hard2', rim: 0 }), areas.length * TUFTS, 0);
  S.castShadow = true;
  let i = 0, j = 0;
  for (const a of areas) {
    for (const [x, z] of a.stones) {
      const s = rng.range(0.94, 1.08);
      setInst(S, i, x, heightAt(x, z) - 0.15, z, rng.range(0, TAU), s, s * rng.range(0.9, 1.2), s);
      S.setColorAt(i++, col.set(STONE_TINT[a.biome] || '#9a96a4'));
      shows.push({ obj: null, x, z, r: STONE_R - 0.1, handle: 0 });
    }
    for (let k = 0; k < TUFTS; k++) {
      const an = rng.range(0, TAU), r = a.r * rng.range(0.78, 1.0), x = a.x + Math.sin(an) * r, z = a.z + Math.cos(an) * r, s = rng.range(0.8, 1.5);
      if (heightAt(x, z) > 0.05) setInst(T, j, x, heightAt(x, z) - 0.04, z, an, s, s, s);
      T.setColorAt(j++, col.set(TUFT_TINT[a.biome] || '#7fbf55'));
    }
  }
}

// ---- signs, their glow, fresh prints
function printGeo(dark) {
  const p = [part(g('disc'), dark, { y: 0.02, sx: 0.42, sy: 0.04, sz: 0.5 })];
  for (let i = -1; i <= 1; i++) p.push(part(g('disc'), dark, { x: i * 0.3, y: 0.02, z: 0.62 - Math.abs(i) * 0.12, sx: 0.13, sy: 0.04, sz: 0.2 }));
  return mergeGeometries(p);
}
function buildSigns() {
  const W = '#7a4f34';
  const mark = [['post', W, { y: 0.9, sx: 0.16, sy: 1.8, sz: 0.16, rz: 0.08 }], ['cone', '#f0d8b8', { x: -0.08, y: 1.85, sx: 0.15, sy: 0.35, sz: 0.15, rz: 0.2 }], ['rock', '#6b4530', { y: 0.05, sx: 0.4, sy: 0.14, sz: 0.4 }]];
  for (let i = 0; i < 3; i++) mark.push(['box', '#f0d8b8', { x: 0.03, y: 0.8 + i * 0.28, z: 0.14, sx: 0.26, sy: 0.05, sz: 0.05, rz: 0.5 }]);
  const shed = [['cone', '#d8b878', { y: 0.3, sx: 0.3, sy: 0.6, sz: 0.12, rz: 0.5 }], ['cone', '#c49a5a', { x: 0.2, y: 0.25, z: 0.1, sx: 0.24, sy: 0.5, sz: 0.1, rz: -0.6 }], ['rock', '#e8d8b0', { x: -0.1, y: 0.1, z: 0.15, sx: 0.3, sy: 0.1, sz: 0.22 }]];
  const feed = [];
  for (let i = 0; i < 7; i++) feed.push(['rock', i % 2 ? '#6b4a3a' : '#7f5a44', { x: Math.sin(i * 0.9) * 0.9, y: 0.12, z: Math.cos(i * 0.9) * 0.9, sx: 0.32, sy: 0.2, sz: 0.28, ry: i }]);
  feed.push(['cone', '#f4efe6', { x: 0.2, y: 0.12, z: 0.1, sx: 0.12, sy: 0.5, sz: 0.12, rz: 1.4 }], ['cone', '#d86a9a', { x: -0.25, y: 0.14, z: -0.2, sx: 0.14, sy: 0.4, sz: 0.14, rz: 1.2, ry: 1 }]);
  const m = (l) => mergeGeometries(l.map((p) => part(g(p[0]), p[1], p[2])));
  D.signs = { print: instanced(printGeo('#4a3a4a'), D.mat, SIGN_MAX, 0), mark: instanced(m(mark), D.mat, SIGN_MAX, 0.03), shed: instanced(m(shed), D.mat, SIGN_MAX, 0.025), feed: instanced(m(feed), D.mat, SIGN_MAX, 0.03) };
  D.glows = instanced(mergeGeometries([part(g('loop'), null, { y: 0.06, rx: PI / 2, sx: 0.9, sy: 0.9, sz: 0.25 }), part(g('disc'), null, { y: 0.03, sx: 0.75, sy: 0.02, sz: 0.75 })]), glowMat('#5fd6e0', { opacity: 0.55 }), SIGN_MAX, 0);
  D.prints = instanced(printGeo('#4a3a4a'), D.mat, TRAIL.livePrints, 0);
  showSigns(false);
}
function showSigns(on) { if (!D.signs) return; for (const k of SIGN_KINDS) D.signs[k].visible = on; D.glows.visible = on; }
function dressSigns() {
  if (!D.signs) return;
  for (const k of SIGN_KINDS) for (let i = 0; i < SIGN_MAX; i++) D.signs[k].setMatrixAt(i, ZERO);
  for (let i = 0; i < SIGN_MAX; i++) D.glows.setMatrixAt(i, ZERO);
  for (let i = 0; i < signs.length && i < SIGN_MAX; i++) {
    const s = signs[i];
    if (s.read && s.kind === 'shed') continue;
    const k = s.read && s.kind !== 'mark' ? 0.8 : 1;
    setInst(D.signs[s.kind], i, s.x, s.y + 0.01, s.z, s.yaw, k, k, k);
  }
  for (const k of SIGN_KINDS) D.signs[k].instanceMatrix.needsUpdate = true;
  D.glows.instanceMatrix.needsUpdate = true;
  showSigns(signs.length > 0);
}
function animSigns() {
  if (!signs.length || !D.glows) return;
  const p = G.player.pos, t = R.t;
  for (let i = 0; i < signs.length && i < SIGN_MAX; i++) {
    const s = signs[i], near = !s.read && distSq2(s.x, s.z, p.x, p.z) < 196;
    if (s.read || !(near || s.glow > 0)) { D.glows.setMatrixAt(i, ZERO); continue; }
    const k = (s.glow > 0 ? 1.7 : 1) * (1 + Math.sin(t * 3 + i) * 0.12);
    setInst(D.glows, i, s.x, s.y + 0.02, s.z, t * 0.6, k, k, k);
  }
  D.glows.instanceMatrix.needsUpdate = true;
}
function stampPrint(x, z, yaw) {
  if (!D.prints) return;
  const side = D.printI % 2 ? 0.55 : -0.55, px = x + Math.cos(yaw) * side, pz = z - Math.sin(yaw) * side, h = heightAt(px, pz), k = clamp(R.data.radius * 0.55, 0.8, 1.7);
  if (h > 0.05) setInst(D.prints, D.printI, px, h + 0.015, pz, yaw, k, 1, k); else D.prints.setMatrixAt(D.printI, ZERO);
  D.printI = (D.printI + 1) % TRAIL.livePrints;
  D.prints.instanceMatrix.needsUpdate = true;
}
function clearPrints() { if (!D.prints) return; for (let i = 0; i < TRAIL.livePrints; i++) D.prints.setMatrixAt(i, ZERO); D.prints.instanceMatrix.needsUpdate = true; }

// ---- gadgets
function free(list) { for (const m of list) if (!m.visible) return m; return null; }
function trapMesh(id) { return D.traps[id] ? free(D.traps[id]) : null; }
function bombMesh(id) { return D.bombs[id] ? free(D.bombs[id]) : null; }
function buildGadgets() {
  const vine = [], jolt = [['disc', '#5a5a6e', { y: 0.05, sx: 0.5, sy: 0.1, sz: 0.5 }], ['ball', '#c18bff', { y: 0.3, s: 0.2 }]];
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7; vine.push(['loop', i % 2 ? '#4f9a4a' : '#6fb85a', { x: Math.sin(a) * 1.7, y: 0.08, z: Math.cos(a) * 1.7, sx: 0.7, sy: 0.35, sz: 0.8, ry: a }]); }
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6; jolt.push(['post', '#c98a5a', { x: Math.sin(a) * 1.2, y: 0.05, z: Math.cos(a) * 1.2, sx: 0.05, sy: 2.4, sz: 0.05, rx: PI / 2, rz: a }], ['ball', '#ffd98a', { x: Math.sin(a) * 2.4, y: 0.12, z: Math.cos(a) * 2.4, s: 0.14 }]); }
  const looks = { snarevine: vine, joltcoil: jolt };
  for (const id of TOOL_IDS) {
    const u = HUNT_TOOLS[id].use;
    if (u.kind !== 'trap' && u.kind !== 'bomb') continue;
    const list = [], src = u.kind === 'trap' ? looks[id] || vine : id === 'kilnpot' ? [['post', '#c0583a', { sx: 0.26, sy: 0.4, sz: 0.26 }], ['disc', '#6b3a2a', { y: 0.24, sx: 0.18, sy: 0.1, sz: 0.18 }], ['ball', '#ffc83a', { y: 0.36, s: 0.07 }]] : [['ball', '#b08ad8', { y: 0.08, sx: 0.28, sy: 0.18, sz: 0.28 }], ['post', '#f0e6d8', { y: -0.1, sx: 0.09, sy: 0.26, sz: 0.09 }]];
    for (let i = 0; i < 2; i++) { const m = solid(src, 0.025); m.visible = false; D.root.add(m); list.push(m); }
    (u.kind === 'trap' ? D.traps : D.bombs)[id] = list;
  }
}
/** Move the slate and the bench off anything already standing there. */
function nudge(at) {
  const w = G.sys.world;
  if (!w || !w.resolveCircle) return;
  _rc.x = at.x; _rc.z = at.z;
  w.resolveCircle(at.x, at.z, 1.1, _rc);
  if (Number.isFinite(_rc.x) && dist2(_rc.x, _rc.z, at.x, at.z) < 6) { at.x = _rc.x; at.z = _rc.z; }
}
function buildWorld(scene) {
  D.root = new THREE.Group(); D.root.name = 'hunt';
  // Tracks, tracking signs and hunting-ground rocks bypass frustum culling.
  // Keep portable traps and bombs outside this island-only group.
  D.trails = new THREE.Group(); D.root.add(D.trails);
  D.mat = toonMat('#ffffff', { vertexColors: true });
  ZERO.makeScale(0, 0, 0);
  scene.add(D.root);
  const step = (label, fn) => { try { fn(); } catch (err) { warnOnce('building ' + label + ' failed', err); } };
  step('places', () => { nudge(slateAt); nudge(benchAt); });
  step('slate', buildSlate); step('bench', buildBench);
  for (const id in HUNT_CAMPS) step('camp ' + id, () => buildCamp(HUNT_CAMPS[id]));
  for (const z of hazards) step('hazard ' + z.id, () => buildHazard(z));
  step('grounds', buildGrounds); step('signs', buildSigns); step('gadgets', buildGadgets);
  D.ready = true;
}
/** Twice a second: what is near enough to be seen and to be bumped into. */
function stream() {
  const p = G.player.pos, w = G.sys.world, i2 = STREAM_IN * STREAM_IN, o2 = STREAM_OUT * STREAM_OUT;
  for (let i = 0; i < shows.length; i++) {
    const s = shows[i], d = distSq2(s.x, s.z, p.x, p.z);
    if (d < i2) {
      if (s.obj) s.obj.visible = true;
      if (s.r > 0 && !s.handle && w && w.addObstacle) s.handle = w.addObstacle({ x: s.x, z: s.z, r: s.r });
    } else if (d > o2) {
      if (s.obj) s.obj.visible = false;
      if (s.handle && w && w.removeObstacle) { w.removeObstacle(s.handle); s.handle = 0; }
    }
  }
}
function animProps() {
  const p = G.player.pos, t = R.t;
  for (const id in campProps) {
    const c = campProps[id];
    if (!c.fire.visible || distSq2(c.x, c.z, p.x, p.z) > 6400) continue;
    const k = 1 + Math.sin(t * 9 + c.x) * 0.08 + Math.sin(t * 14.3) * 0.05;
    c.fire.scale.set(1.04 - (k - 1), k, 1.04 - (k - 1)); c.fire.rotation.y = t * 0.8;
  }
  for (let i = 0; i < hazards.length; i++) {
    const z = hazards[i];
    if (!z.obj || !z.obj.visible) continue;
    if (z.glow && z.glow.visible) { const k = 1 + Math.sin(t * 2.2 + i) * 0.05; z.glow.scale.set(k, 1, k); }
    if (z.whole) z.whole.rotation.z = z.state === 'warn' ? Math.sin(t * 40) * 0.03 : 0;
  }
}

// =============================================================================
// 16. KEYS (HUNT.md 9)
// =============================================================================
const typing = (e) => { const t = e.target; return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); };
function onKeyDown(e) {
  const run = curRun();
  if (G.mode !== 'play' || e.ctrlKey || e.altKey || e.metaKey || typing(e)) return;
  if (e.code === HUNT_KEYS.use && run) e.preventDefault();
  if (e.repeat) return;
  switch (e.code) {
    case HUNT_KEYS.use: if (run) useSelected(); break;
    case HUNT_KEYS.cycle: if (run) { gearCall('beltCycle', e.shiftKey ? -1 : 1); play('ui:click'); } break;
    case HUNT_KEYS.hone: if (slateOpen()) startHone(); break;
    case HUNT_KEYS.aim: if (run) cycleAim(e.shiftKey ? -1 : 1); break;
    case HUNT_KEYS.pulse: if (run) pulse(); break;
    case HUNT_KEYS.book: if (!G.uiHold && !e.defaultPrevented && slateOpen()) openPanel('book'); break;
    case HUNT_KEYS.brace: bracePress(); break;          // read passively: the key belongs to the timed defence
    default: break;
  }
}
function onKeyUp(e) { if (e.code === HUNT_KEYS.brace) braceRelease(); }
function onMouse(e) {
  if (e.button !== 2) return;
  if (e.type === 'mouseup') { braceRelease(); return; }
  if (G.mode === 'play' && typeof document !== 'undefined' && document.pointerLockElement) bracePress();
}

// =============================================================================
// 17. EVENTS FROM THE BEAST AND THE GAME
// =============================================================================
function onRoar(e) {
  if (!e || !R.b) return;
  const p = G.player, r = e.r > 0 ? e.r : TUNE.roarR, d = dist2(e.x, e.z, p.pos.x, p.pos.z);
  if (d < r * 3) shake(TUNE.shake.roar * clamp01(1.3 - d / (r * 3)), 0.6);
  if (d > r || !heroUp() || p.iframeT > 0 || H.bracing || H.guardT > 0 || strikeNow.on) return;
  if (perk(activeHeroId(), 'roar') > 0) return;
  callOn(G.sys.combat, 'combat', 'cancelAction');
  p.hitstunT = Math.max(p.hitstunT, TUNE.cower);
  cancelBusy(true);
}
const STAGGERS = { flinch: 1, trip: 1, topple: 1, bound: 1, held: 1 };
/** Falls the beast takes by itself (a boulder, a clipped wing) also count as staggers for the other layer. */
function onBeastState(e) {
  if (!e || !R.b || !STAGGERS[e.state] || R.t - R.stagT < 0.15 || inCmd) return;
  if (e.state === 'topple') { hitstop(TUNE.stop.topple); shake(TUNE.shake.topple, 0.4); wEvent('hunt:topple', -1, num(R.b.stateDur, TUNE.crashDur), 'crash'); }
  else if (e.state === 'trip') wEvent('hunt:trip', -1, num(R.b.stateDur, TUNE.tripDur), 'crash');
  stagger();
}
function onGameStart() {
  if (!respawnHooked) { respawnHooked = true; on('ui:respawn', onRespawn); }     // now it runs after main.js's own
  teardown();
  okSlice = null; slice();
  resetHazards();
  placeInteractables();
  resume();
  R.scanT = 0;
}
let respawnHooked = false, lateDue = false, ready = false;

function engage(run) {
  R.engaged = true;
  if (run.phase === 'track') run.phase = 'fight';
  reveal(); camPull();
  emit('hunt:engage', { beastId: run.beastId });
  // The damage proxy follows individual parts and may be underground between hits.
  emit('hunt:start', { enemy: R.core, framing: { x: R.b.x, y: groundY(R.b.x, R.b.z), z: R.b.z,
    yaw: R.b.yaw, height: R.data.height * run.beast.scale } });
  saveSoon();
}
function lose() {
  R.engaged = false; camBack();
  toast(HUNT_TEXT.lost, 'info');
  emit('hunt:end', { result: 'lost' });
}

// =============================================================================
// 18. FRAME (HUNT.md 3.2)
// =============================================================================
function stepBeast(dt, run) {
  const b = R.b, p = G.player.pos;
  if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt / 0.12);
  beastCall('updateBeast', b, dt);
  movePull(dt);
  R.dist = dist2(b.x, b.z, p.x, p.z);
  if (R.leaving) { R.leaveT -= dt; if (b.state === 'gone' || R.leaveT <= 0) removeBeast(); return; }
  if (!running(run)) return;
  if (b.state === 'gone') { fail('gone'); return; }
  if (b.healRate > 0 && !together.shared() && run.beast.hp > 0 && run.beast.hp < R.maxHp) { run.beast.hp = Math.min(R.maxHp, run.beast.hp + b.healRate * R.maxHp * dt); b.frac = run.beast.hp / R.maxHp; }
  if (b.aware && !R.engaged) engage(run);
  else if (!b.aware && R.engaged && (b.state === 'idle' || b.state === 'travel' || b.state === 'feed')) lose();
  if (b.state !== 'sleep') R.drowse = false;
  recoverCore();
  const c = R.core;
  if (!c) return;
  c.yaw = b.yaw; c.hidden = !(R.dist < HIDE_FAR || revealed()); c.aggro = fighting(); c.unseen = !c.aggro && !revealed(); c.state = c.aggro ? 'combat' : 'dormant'; c.hitFlash = 0; c.knockX = 0; c.knockZ = 0;
  if (c.statuses.slow) delete c.statuses.slow;
  if (c.taunt) { c.taunt.t -= dt; if (!(c.taunt.t > 0)) c.taunt = null; }
  idleFocus(dt);
  routeShots(dt);
}
function decay(dt, run) {
  const t = run.beast.tolls, k = TUNE.toll.decay * dt;
  for (let i = 0; i < TOLL_IDS.length; i++) { const id = TOLL_IDS[i]; if (t[id] > 0) t[id] = Math.max(0, t[id] - k); }
  if (R.cling > 0) R.cling = Math.max(0, R.cling - TUNE.cling.decay * dt);
}
/** Is the hero within `r` of the Wayfire or one of the grounds of this beast? */
function nearGrounds(run, r) {
  const p = G.player.pos, c = HUNT_CAMPS[run.campId];
  if (dist2(p.x, p.z, c.x, c.z) < r) return true;
  for (const id of R.data.areas) { const a = HUNT_AREAS[id]; if (dist2(p.x, p.z, a.x, a.z) < r) return true; }
  return false;
}
function simulate(dt) {
  R.t += dt;
  flushCapture();
  gearCall('update', dt);
  if (R.pendFail) fail(R.pendFail);
  if (R.pendCamp) { R.pendCamp = false; if (running(curRun())) toCamp(true); }
  let run = curRun();
  H.slow = 1; H.hazardSlow = 1;
  handleInteract();
  run = curRun();
  stepGuard(dt); stepHone(dt); stepVault(dt);
  if (H.want) stepWant(dt);
  if (H.cast) stepCast(dt);
  stepHeal(dt);
  if (traps.length) stepTraps(dt);
  if (bombs.length) stepBombs(dt);
  if (smokes.length) stepSmokes(dt);
  if (R.chimeT > 0) R.chimeT -= dt;
  if (H.bracing) H.slow = Math.min(H.slow, GUARD.maren.move);
  R.scanT -= dt;
  if (R.scanT <= 0) { R.scanT = 0.5; stream(); 
    if (run && run.phase === 'taken' && nearGrounds(run, START_NEAR)) {
      if (!R.writ.hours || inHours(R.writ.hours)) startTrack();
      else if (!R.darkTold) { R.darkTold = true; toast(HUNT_TEXT.waitDark, 'info'); }
    }
  }
  stepHazards(dt);
  run = curRun();
  if (run) {
    if (R.b && HELPLESS[R.b.state]) clearFields();
    stepFields(dt);
    if (running(run)) {
      run.t += dt;
      setWeather();
      stepTracking(dt, run);
      decay(dt, run);
    }
    if (gleanIts.length) stepGlean(dt, run);
    if (run.phase === 'quelled') {
      let left = 0;
      for (let i = 0; i < run.gleans.length; i++) left += run.gleans[i].left;
      run.quellT -= dt;
      R.finishT = left > 0 ? 1.2 : R.finishT - dt;
      if (run.quellT <= 0 || (left <= 0 && R.finishT <= 0)) complete();
    }
  }
  together.step();
  if (R.b) stepBeast(dt, curRun());
  run = curRun();
  if (run) {
    stepMusic(run);
    if (running(run) && run.t >= run.limit) fail('time');
    R.syncT -= dt;
    if (R.syncT <= 0) { R.syncT = 0.5; syncRun(); }
  }
  H.slow *= H.hazardSlow;
  applySlow();
}

/** Main phase, every frame in every mode. sdt = scaled seconds (time scale and hit-stop included). */
export function updateHunts(sdt) {
  if (!ready) return;
  if (lateDue) { warnOnce('updateHunts.late() was not called; running it one frame behind'); updateHunts.late(G.time.dt || 0); }
  lateDue = true;
  numRestore();
  releaseShots();
  if (G.mode !== 'play') return;
  recoverCore();
  simulate(sdt > 0 ? sdt : 0);
}
/** Late phase, every frame in every mode. dt = real seconds. */
updateHunts.late = function (dt) {
  lateDue = false;
  if (!ready) return;
  // the core may have been lowered for a swing that touched nothing: player.js reads its place before main runs again
  if (R.coreMissed) { R.coreMissed = false; if (R.core) R.core.y = R.coreY; }
  numRestore();
  if (H.recoil) {
    H.recoil = false;
    if (heroUp()) { callOn(G.sys.combat, 'combat', 'cancelAction'); G.player.hitstunT = Math.max(G.player.hitstunT, TUNE.temper.recoilStun); }
  }
  if (D.trails) D.trails.visible = !G.sys.real;
  if (G.mode !== 'menu') { animProps(); animSigns(); if (G.mode === 'play') stepCam(dt); }
  uiCall('update', dt);
};

// =============================================================================
// 19. G.sys.hunt
// =============================================================================
const _campList = [];
function camps() {
  const lit = G.world && G.world.hunt ? slice().camps : EMPTY, run = curRun();
  if (!_campList.length) for (const id in HUNT_CAMPS) { const c = HUNT_CAMPS[id]; _campList.push({ id, name: c.name, x: c.x, z: c.z, lit: false, current: false }); }
  for (const c of _campList) { c.lit = !!lit[c.id]; c.current = !!run && run.campId === c.id; }
  return _campList;
}
const debug = {
  /** Start a writ right now: every lock is ignored and its Wayfire is lit. */
  start(writId) {
    const w = writOf(writId);
    if (!w || !ready) return no(HUNT_TEXT.cannot.locked);
    together.left(); teardown(); makeRun(w); gearCall('restock');
    const run = curRun();
    slice().camps[run.campId] = true; refreshCamps();
    emit('hunt:accepted', { writId: w.id, beastId: w.beast });
    return setOut();
  },
  reveal() { const run = curRun(); if (!running(run)) return false; run.trail = TRAIL.need; reveal(); return true; },
  hurt(frac) { return wound(clamp(num(frac, 0.1), 0, 1) * R.maxHp, { source: 'debug' }); },
  breakPart(id) {
    if (!alive()) return false;
    for (let i = 0; i < R.b.parts.length; i++) {
      const d = R.b.parts[i].data, rb = curRun().beast;
      if (d.id !== id) continue;
      if (d.sever > 0) { if (rb.severed[id]) return false; severPart(i); return true; }
      const st = rb.stages[id] || 0;
      if (!d.brk || st >= d.brk.length) return false;
      breakPart(i, st + 1);
      return true;
    }
    return false;
  },
  state(name, arg) { return cmd(name, arg); },
  shared: together.peek,
};
const api = {
  slice, get run() { return curRun(); }, get beast() { return R.b; }, get core() { return R.core; }, get writ() { return curRun() ? R.writ : null; },
  target, strike, cue, cancelCue, partAt, shot, field, stun, pull, stones, crash, hushOf, smokeAt, quiet,
  canAccept, accept, setOut, abandon, canSetOut,
  aim: () => R.aim, cycleAim, bracing: () => H.bracing, honing, useSelected, hone: startHone, casting: () => (H.cast ? clamp01(H.castT / H.cast.cast) : 0), pulse,
  timeLeft, wicksLeft, trail: () => { const r = curRun(); return r ? r.trail / TRAIL.need : 0; }, revealed, lampward, condition,
  signs: () => signs, gleans: () => { const r = curRun(); return r ? r.gleans : EMPTY_LIST; }, camps, hazards: () => hazards,
  wound, openPanel, debug,
};
const EMPTY_LIST = [];

// =============================================================================
// 20. INIT
// =============================================================================
/** A view of a module namespace whose other exports stay live. */
function overlay(ns, extra) {
  const o = Object.create(null);
  for (const k in ns) if (!(k in extra)) Object.defineProperty(o, k, { enumerable: true, configurable: true, get: () => ns[k] });
  return Object.assign(o, extra);
}
/** Solid bodies for the hero only; the camera, projectiles and foes use the same function with another radius. */
function wrapWorld() {
  const w = G.sys.world;
  if (!w || typeof w.resolveCircle !== 'function') return;
  const base = w.resolveCircle, out0 = { x: 0, z: 0, hit: false };
  const resolveCircle = (x, z, r, out, feet) => {
    const o = base(x, z, r, out || out0, feet) || out || out0, b = R.b;
    if (r !== C.HERO_RADIUS || !b || R.dist > 30 || b.buried || b.state === 'gone') return o;
    const y = G.player.pos.y;
    for (let i = 0; i < b.parts.length; i++) {
      if (!b.parts[i].active || b.parts[i].severed) continue;
      nearOn(i, o.x, o.z);
      const cr = b.caps[i * 7 + 6] * 0.8;              // a little give, so that standing close still feels close
      if (_n.y - cr > y + C.HERO_HEIGHT || _n.y + cr < y + 0.25) continue;
      const dx = o.x - _n.x, dz = o.z - _n.z, d = Math.hypot(dx, dz), over = cr + r - d;
      if (over <= 0) continue;
      const push = Math.min(over, 0.3), k = d > 1e-4 ? 1 / d : 0;
      o.x += (k ? dx * k : 1) * push; o.z += dz * k * push; o.hit = true;
    }
    return o;
  };
  G.sys.world = overlay(w, { resolveCircle });
}
function wrapEnemies() {
  const e = G.sys.enemies;
  if (!e || typeof e.byId !== 'function') return;
  try { G.sys.enemies = overlay(e, { byId: (id) => (id === CORE_ID ? R.core : e.byId(id)) }); } catch (err) { warnOnce('G.sys.enemies cannot be replaced', err); }
}

export function initHunts(ctx) {
  if (ready) return;
  const sys = G.sys;
  sys.hunt = api; sys.beasts = beasts; sys.huntgear = gear; sys.huntui = huntui;
  SCENE.scene = (ctx && ctx.scene) || (G.three && G.three.scene); SCENE.camera = (ctx && ctx.camera) || (G.three && G.three.camera);
  try { if (SCENE.scene) buildWorld(SCENE.scene); } catch (err) { warnOnce('world dressing failed', err); }
  wrapWorld(); wrapEnemies();
  callOn(beasts, 'beasts', 'init', ctx);
  together.init({ R, curRun, restock: () => gearCall('restock'), data: (id) => BEASTS[id], guest, partGuest, payLate, fall, setMax, parts, blowFrom, toolFrom, trapGone, askFrom });
  callOn(gear, 'huntgear', 'init');
  callOn(huntui, 'huntui', 'init', ctx);
  // registered after ui.js and quests.js on purpose: see HUNT.md 3.6 and 7.7
  on('hit', onHit);
  on('action:start', onActionStart); on('action:swing', onSwing); on('player:dash', onDash);
  on('defence:parry', onParry); on('defence:clean', onCleanDodge);
  on('hero:down', onHeroDown);
  on('party:switch', () => { cancelBusy(true); if (H.bracing) endBrace(); });
  on('hunt:roar', onRoar); on('hunt:state', onBeastState);
  on('hunt:attack', (e) => { if (e && e.phase === 'act' && R.dist < TRAIL.watchR && running(curRun())) lorePlus('attackSeen', e.atkId); });
  on('hunt:gear', (e) => { const r = curRun(); if (r && e && e.what === 'supper' && slice().supper) r.supperEaten = true; });
  on('game:start', onGameStart);
  on('save:request', () => { numRestore(); syncRun(); });
  on('settings:changed', numRestore);
  on('mode:changed', (e) => { numRestore(); if (e && e.mode !== 'play') braceRelease(); if (e && e.mode === 'title') teardown(); });
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouse); window.addEventListener('mouseup', onMouse);
    window.addEventListener('blur', braceRelease);
  }
  ready = true;
}

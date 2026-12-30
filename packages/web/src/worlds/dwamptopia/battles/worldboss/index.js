// World bosses (TEMPLES.md). One great beast per region that lives in the open world: seen from afar by a column
// of its weather, marked on the map in words, three stages, every blow readable and answered by parry, dodge or
// jump (src/timing). It sleeps until someone strikes it or walks right up to it, never leaves its home ground and
// comes back an in-game day after it falls. Everyone who helped gets its materials for sure; a broken lung or
// three perfect parries add the rarer part. Strength is gear only: its strength number is shown as a danger word.
//
// The first one is Wyndlass, the Ridge Bellows, on the highlands west of Pinecrown Gate.
// In a shared world everybody fights the same one: share.js here, referee.js on the server.
import * as THREE from 'three';
import { G, on, emit, heightAt, enemyStats } from '../../../../core.js';
import { burst, anySeed } from '../../equipment/loot/table.js';
import { wyndlass } from './figures.js';
import { ITEMS } from '../../content/data.js';
import { spawn } from '../../../../rendering/fx.js';
import { glowMat } from '../../../../rendering/toon.js';
import { dangerWord } from '../../equipment/gear.js';
import { resolveCircle } from '../../geography/world.js';
import * as heroes from '../../../../net/heroes.js';
import * as bellmother from './bellmother.js';
import * as bellows from './bellows.js';
import * as ridge from './ridge.js';
import * as epic from '../epic/index.js';
import * as bodies from './bodies.js';
import * as drama from './drama.js';
import * as more from './more.js';
import * as monsters from '../../creatures/monsters/index.js';
import { FOES } from './foes.js';
import * as wallow from './wallow.js';
import * as crown from './crown.js';
import { share, guardHp, inReach, bossBar, POKE } from './share.js';

/** Home ground. Team Start may move it: the numbers are in foes.js. */
export const HOME = { ...FOES.wyndlass.home, r: 30 };

const DEF = {
  id: 'wyndlass', name: 'Wyndlass', title: 'the Ridge Bellows', tag: 'boss', ai: 'external', external: true, element: 'none',
  level: FOES.wyndlass.level, hp: FOES.wyndlass.hp, atk: 125, def: 75, poise: 700, radius: 3.2, height: 6.2, xp: 0, glint: [300, 420], resist: {},
  shield: null, attacks: [], drops: [],
};
const MATS = {
  plume: { id: 'wyndlass_plume', name: 'Gale Plume', rarity: 4, n: 3, desc: 'A feather of hard wind from Wyndlass. It suits any weapon and lends it Gust: blows that push the foe back.' },
  lung: { id: 'wyndlass_lung', name: 'Stormlung Reed', rarity: 5, n: 1, desc: 'The singing reed from a broken lung of Wyndlass. A forged weapon with it lets out a gust of its own on a perfect parry.' },
};
const SEE_FAR = 260;          // the body is drawn within this distance; the weather column always
const WAKE_NEAR = 13;         // walking this close wakes it
const LEASH = HOME.r + 22;    // it never goes further from home
const GIVE_UP = 85;           // nobody within this: it goes home and heals
const HELP_NEAR = 60;         // friends this close to home count as helpers

// attacks: kind is what src/timing answers (melee/lunge/beam/spin parry, nova jump, rain dodge)
const MOVES = {
  claw:   { kind: 'melee', windup: 0.8, active: 0.2, recover: 0.7, range: 7, dmg: 0.9 },
  charge: { kind: 'lunge', windup: 1.0, active: 0.35, recover: 1.0, range: 20, dmg: 1.15 },
  gust:   { kind: 'beam', windup: 1.15, active: 0.3, recover: 0.9, range: 24, dmg: 1.0 },
  stomp:  { kind: 'nova', windup: 1.1, active: 0.2, recover: 0.9, range: 9, dmg: 1.1 },
  rocks:  { kind: 'rain', windup: 1.4, active: 0.2, recover: 0.8, range: 26, dmg: 0.9 },
  gale:   { kind: 'spin', windup: 0.9, active: 0.25, recover: 0.4, range: 9, dmg: 0.8 },
  // the last resort (drama.js): it drinks the whole wind and gives it back once. Enough hurt stops it, and so does a parry
  storm:  { kind: 'melee', windup: 3.6, active: 0.25, recover: 2.2, range: 15, dmg: 2.3 },
};
const NEXT = { claw: 'claw', charge: 'claw', stomp: 'claw' };      // from the second part on, a blow may carry on into the next one
const STAGE_MOVES = [null, ['claw', 'charge', 'gust', 'stomp'], ['claw', 'charge', 'gust', 'stomp', 'rocks'], ['claw', 'charge', 'gust', 'stomp', 'rocks', 'gale']];

let scene = null, rig = null, beacon = null;
let e = null;                         // the enemy record while it exists
const B = { phase: 'rest', t: 0, move: null, moveT: 0, stage: 1, lungHp: 0, lungMax: 0, broke: false, perfect: 0, helped: false, helpers: 0,
  rocks: [], lastAt: -1e9, chained: false, turned: 0, reel: false, from: 0, owed: null, seq: 0, seenSeq: -1, told: '', galeLeft: 0, ty: 0, tx: 0, tz: 0, deadT: 0, breath: 0, hitThisMove: false };
const out = { x: 0, z: 0, hit: false };
const ground = (x, z) => Math.max(heightAt(x, z), 0);

function save() { const w = G.world; if (!w.worldboss) w.worldboss = {}; if (!w.worldboss[DEF.id]) w.worldboss[DEF.id] = { kills: 0, day: 0 }; return w.worldboss[DEF.id]; }
function gone() { if (S.live) return S.gone; const s = save(); return s.kills > 0 && (G.time.day - (s.day || 0)) < 1; }

// ---- together ---------------------------------------------------------------------------------------------------
// The lead's game sends how it stands, a new `seq` with every blow; the others play the same blow against their own hero.
const PH = ['rest', 'roar', 'chase', 'windup', 'active', 'recover', 'stagger', 'home', 'dead'], MV = Object.keys(MOVES);
let far = null;                       // the last word from the lead
const S = share(DEF.id, {
  hp(hp, max, d, by, weak, mine) { if (!e || B.phase === 'dead') return; e.maxHp = max; e.hp = hp; if (weak && !mine) hurtLungs(d); },
  act(a) { far = a; follow(); },
  poke(c, v) {
    if (!e || !S.lead) return;
    if (c === POKE.WAKE) wake(); else if (c === POKE.STAGGER) e.staggerT = Math.max(e.staggerT, 1);
    else if (c === POKE.PARRY) { drama.last.turned(e); if (drama.last.late(e) || B.move === 'storm' && swinging()) stopStorm(); else if (B.phase === 'windup' || B.phase === 'active') giveWay(); }
  },
  take() { B.seq = Math.max(B.seq, B.seenSeq); },
  fall(n) { B.helpers = n - 1; if (!e) makeEnemy(); die(true); },
  fell() { if (e) die(false); },
});
function tellAll() {
  const a = [e.x, e.z, e.yaw, PH.indexOf(B.phase), B.seq, B.stage, MV.indexOf(B.move), B.broke ? 1 : 0, B.move === 'storm' ? drama.last.from(e) : 0];
  for (const q of B.rocks) a.push(q.x, q.z);
  const sig = B.phase + B.seq + B.stage + B.broke, soon = sig !== B.told; B.told = sig;
  S.tell(a, soon);
}
function follow() {
  if (!e || !far || S.lead || B.phase === 'dead') return;
  const [x, z, yaw, ph, seq, stage, mv, broke] = far, phase = PH[ph];
  if (broke && !B.broke) breakLungs();
  if (phase === 'rest' && B.broke) { B.broke = false; B.lungHp = B.lungMax; B.perfect = 0; e.defense = enemyStats(DEF, DEF.level).def; }
  if (stage > B.stage && phase === 'roar') { B.stage = stage; stageFx(); } else B.stage = stage || 1;
  if (phase === 'windup' && seq !== B.seenSeq) {
    B.seenSeq = B.seq = seq; e.x = x; e.z = z; B.rocks.length = 0; B.from = far[8];
    for (let i = 9; i + 1 < far.length; i += 2) B.rocks.push({ x: far[i], z: far[i + 1] });
    begin(MV[mv] || 'claw', null, yaw); return;
  }
  const mine = B.phase === 'windup' || B.phase === 'active' || (B.phase === 'recover' && phase !== 'chase');
  if (mine && (phase === 'windup' || phase === 'active' || phase === 'recover')) return;       // this screen is playing that blow already
  if (phase === B.phase || phase === 'windup' || phase === 'active') return;
  if (phase === 'roar' && (B.phase === 'rest' || B.phase === 'home')) { rise(); return; }
  if (phase === 'stagger') { B.reel = true; drama.last.end(e, true); }
  B.phase = phase; B.t = 0; B.turned = 0; e.state = phase; e._atk = null; e.aggro = phase !== 'rest' && phase !== 'home'; e.invuln = phase === 'roar';
}

// ---- look ------------------------------------------------------------------------------------------------------
function buildRig() { const r = wyndlass(); scene.add(r.root); return r; }
function buildBeacon() {
  const g = new THREE.Group();
  const mat = glowMat('#bfefff', { opacity: 0.22, unique: true });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 9, 150, 18, 1, true), mat); col.position.y = 75; g.add(col);
  const swirl = new THREE.Mesh(new THREE.TorusGeometry(7, 0.5, 6, 32), glowMat('#ffffff', { opacity: 0.35, unique: true })); swirl.rotation.x = Math.PI / 2; g.add(swirl);
  g.position.set(HOME.x, ground(HOME.x, HOME.z), HOME.z);
  scene.add(g);
  return { g, col, swirl, mat };
}

// ---- the enemy record ------------------------------------------------------------------------------------------
function makeEnemy() {
  const es = enemyStats(DEF, DEF.level);
  const x = HOME.x, z = HOME.z;
  e = {
    id: 0, defId: DEF.id, def: DEF, name: DEF.name, tag: DEF.tag, level: DEF.level, elite: false, boss: true, external: true,
    x, y: ground(x, z), z, yaw: 0, radius: DEF.radius, height: DEF.height, hover: 0, hp: es.maxHp, maxHp: es.maxHp, atk: es.atk, defense: es.def,
    poise: DEF.poise, maxPoise: DEF.poise, shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, staggerT: 0, knockX: 0, knockZ: 0,
    hitFlash: 0, taunt: null, invuln: false, hidden: false, state: 'idle', stateT: 0, aggro: false, alive: true, removed: false,
    campId: null, group: 'worldboss', spawnX: x, spawnZ: z, mesh: null, _worldboss: DEF.id,
  };
  Object.assign(B, { phase: 'rest', t: 0, move: null, stage: 1, broke: false, perfect: 0, helped: false, helpers: 0, deadT: 0, galeLeft: 0 });
  B.lungMax = B.lungHp = Math.round(es.maxHp * 0.16);
  guardHp(e, S);
  if (rig) { bellows.forget(rig); rig.root.visible = true; }
  G.sys.enemies.adopt(e);
  follow();
}
function dropNow() { const o = B.owed; if (!o) return; B.owed = null; emit('drop:spawn', o); emit('toast', B.word); }
function removeEnemy() { dropNow(); if (e && !e.removed && G.sys.enemies) G.sys.enemies.despawn(e); e = null; bossBar(null, DEF, false); }

/** Where everyone who might fight it stands: this hero first, then friends in the room. */
function fighters(list) {
  list.length = 0;
  const p = G.player.pos;
  if (G.player.state !== 'dead') list.push(p);
  let n = 0;
  try { for (const f of heroes.all()) if (f && f.pos && !f.dead) { list.push(f.pos); if (Math.hypot(f.pos.x - HOME.x, f.pos.z - HOME.z) < HELP_NEAR) n++; } } catch (err) { /* not in a room */ }
  B.helpers = n;
  return list;
}
const _f = [];
function nearestFighter() {
  let best = null, bd = 1e9;
  for (const q of fighters(_f)) { const d = Math.hypot(q.x - e.x, q.z - e.z); if (d < bd && Math.hypot(q.x - HOME.x, q.z - HOME.z) < LEASH + 10) { bd = d; best = q; } }
  return best ? { q: best, d: bd } : null;
}

/** More helpers, more health; the share already taken stays taken. */
function scaleForHelpers() {
  if (S.live) { B.helpers = S.helpers; return; }        // the server keeps its health
  const base = enemyStats(DEF, DEF.level).maxHp, want = Math.round(base * (1 + 0.7 * B.helpers));
  if (want === e.maxHp) return;
  const f = e.hp / e.maxHp; e.maxHp = want; e.hp = Math.max(1, Math.round(want * f));
}

function wake() {
  if (!e || (B.phase !== 'rest' && B.phase !== 'home')) return;
  if (!S.lead) { S.poke(POKE.WAKE); return; }
  rise();
}
function rise() {
  B.phase = 'roar'; B.t = 0; B.fresh = true; e.aggro = true; e.invuln = true; e.state = 'roar';
  emit('toast', { text: DEF.name + ', ' + DEF.title + ', wakes.', kind: 'warn', icon: 'boss' });
}
function goHome() {
  B.phase = 'home'; e.aggro = false; e.state = 'idle'; e._atk = null; B.move = null;
}

// ---- attacks ---------------------------------------------------------------------------------------------------
function pick(d) {
  const list = STAGE_MOVES[B.stage];
  const near = list.filter((m) => MOVES[m].range >= d);
  const pool = near.length ? near : ['charge', 'gust'];
  if (B.stage >= 3 && d < 15 && G.time.now - B.lastAt > 26) return 'storm';
  if (B.stage >= 3 && d < 9 && Math.random() < 0.35) return 'gale';
  return pool[(Math.random() * pool.length) | 0];
}
function begin(name, tgt, faced) {
  const m = MOVES[name], fast = B.stage === 3 ? 0.85 : 1;
  B.move = name; B.phase = 'windup'; B.t = 0; B.hitThisMove = false; B.turned = 0;
  if (name === 'storm') { B.lastAt = G.time.now; drama.last.begin(e, { focus: 0.018, by: 'Stop the great breath', from: tgt ? 0 : B.from }); }
  if (tgt) { B.tx = tgt.x; B.tz = tgt.z; B.seq++; }
  e.yaw = tgt ? Math.atan2(tgt.x - e.x, tgt.z - e.z) : faced;
  if (tgt && name !== 'rocks') B.rocks.length = 0;
  e._atk = { kind: m.kind, windup: m.windup * fast, active: m.active, reach: m.range, radius: m.range };
  e.state = 'windup'; e.stateT = 0;
  const dur = m.windup * fast, yaw = e.yaw;
  if (name === 'claw') spawn('telegraph', { x: e.x, z: e.z, shape: 'cone', yaw, radius: m.range, arc: 1.7, dur });
  else if (name === 'charge' || name === 'gust') spawn('telegraph', { x: e.x, z: e.z, shape: 'line', yaw, length: m.range, width: name === 'charge' ? 5 : 3.2, dur });
  else if (name === 'stomp' || name === 'gale' || name === 'storm') spawn('telegraph', { x: e.x, z: e.z, shape: 'circle', radius: m.range, dur });
  else if (name === 'rocks') {
    if (tgt) B.rocks.length = 0;
    for (const q of B.rocks) spawn('telegraph', { x: q.x, z: q.z, shape: 'circle', radius: 3, dur });
    for (let i = 0; tgt && i < 3 + B.stage; i++) {
      const a = Math.random() * Math.PI * 2, r = i === 0 ? 0 : 3 + Math.random() * 7;
      const x = tgt.x + Math.cos(a) * r, z = tgt.z + Math.sin(a) * r;
      B.rocks.push({ x, z }); spawn('telegraph', { x, z, shape: 'circle', radius: 3, dur });
    }
  }
  if (name === 'gale' && B.galeLeft <= 0) B.galeLeft = 3;
}
function strike() {
  const m = MOVES[B.move], yaw = e.yaw, cb = G.sys.combat;
  const o = { dmg: m.dmg, element: 'none', knock: 7, heavy: true, kind: m.kind };
  if (B.move === 'claw') cb.enemyAttack(e, { type: 'arc', x: e.x, z: e.z, yaw, range: m.range, arc: 1.7 }, o);
  else if (B.move === 'charge') {
    cb.enemyAttack(e, { type: 'line', x: e.x, z: e.z, yaw, length: m.range, width: 5 }, o);
  } else if (B.move === 'gust') {
    cb.enemyAttack(e, { type: 'line', x: e.x, z: e.z, yaw, length: m.range, width: 3.2 }, { ...o, knock: 12 });
    spawn('beam', { x: e.x + Math.sin(yaw) * 5.5, y: e.y + 2.7, z: e.z + Math.cos(yaw) * 5.5, yaw, length: m.range - 5.5, radius: 1.4, dur: 0.35 });
  } else if (B.move === 'stomp') {
    cb.enemyAttack(e, { type: 'circle', x: e.x, z: e.z, radius: m.range }, { ...o, grounded: true });
  } else if (B.move === 'rocks') {
    for (const r of B.rocks) { cb.enemyAttack(e, { type: 'circle', x: r.x, z: r.z, radius: 3 }, o); spawn('pillar', { x: r.x, y: ground(r.x, r.z), z: r.z, radius: 1.6, height: 4, dur: 0.4 }); }
  } else if (B.move === 'storm') {
    cb.enemyAttack(e, { type: 'circle', x: e.x, z: e.z, radius: m.range }, { ...o, knock: 14 });
    if (B.phase === 'active') drama.last.end(e, false);
  } else if (B.move === 'gale') {
    cb.enemyAttack(e, { type: 'circle', x: e.x, z: e.z, radius: m.range }, o);
  }
  ridge.struck(e, B);
}

// ---- hits, parts, parries --------------------------------------------------------------------------------------
function onHit(p) {
  if (!e || !p || p.target !== 'enemy' || p.enemy !== e || !(p.amount > 0)) return;
  B.helped = true;
  if (B.phase === 'rest') wake();
  // the lungs are high on its back: blows from behind or from above find them
  const hx = p.x !== undefined ? p.x : G.player.pos.x, hz = p.z !== undefined ? p.z : G.player.pos.z;
  const fx = Math.sin(e.yaw), fz = Math.cos(e.yaw), dx = hx - e.x, dz = hz - e.z;
  const behind = (dx * fx + dz * fz) < -0.5, high = G.player.pos.y > e.y + 3.5;
  S.hit(p.amount, behind || high || B.phase === 'stagger');
  if (behind || high || B.phase === 'stagger' || e.staggerT > 0) hurtLungs(p.amount);
}
/** Only the lead's game says when they burst; the others hear it. */
function hurtLungs(d) { if (B.broke) return; B.lungHp -= d; if (B.lungHp <= 0 && S.lead) breakLungs(); }
function breakLungs() {
  B.broke = true; B.lungHp = 0; drama.last.end(e, true); B.reel = true;
  e.defense = Math.round(e.defense * 0.75);
  B.phase = 'stagger'; B.t = 0; e._atk = null; e.state = 'stagger';
  spawn('elemBurst', { x: e.x, y: e.y + 5, z: e.z, element: 'none', radius: 4 }); ridge.burst(e, B);
  emit('toast', { text: 'Its lung bursts! It stumbles, out of breath.', kind: 'good', icon: 'boss' });
}
function onParry(p) {
  if (!e || !p || p.enemy !== e) return;
  B.helped = true;
  if (p.perfect) B.perfect++;
  if (!S.lead) S.poke(POKE.PARRY, p.perfect ? 1 : 0);
  drama.last.turned(e);
  if (drama.last.late(e) || B.move === 'storm' && swinging()) stopStorm(); else if (B.phase === 'windup' || B.phase === 'active') giveWay();
}
const swinging = () => B.phase === 'windup' || B.phase === 'active';
/** Parried: its blow is thrown back, and it needs a moment to stand again. */
function giveWay() { B.phase = 'recover'; B.t = 0; e._atk = null; e.state = 'recover'; B.galeLeft = 0; B.turned = 1; B.chained = true; }
/** The last resort was stopped: the breath goes the wrong way and it goes down on its knees, wide open. */
function stopStorm() {
  if (B.phase === 'dead') return;
  drama.last.end(e, true); B.phase = 'stagger'; B.t = -0.8; B.reel = true; e._atk = null; e.state = 'stagger'; B.galeLeft = 0; B.turned = 0;
  spawn('elemBurst', { x: e.x, y: e.y + 5, z: e.z, element: 'none', radius: 5 }); ridge.burst(e, B);
}

/** paid: in a shared world the server says who helped; alone it is worked out here. */
function die(paid) {
  if (!e || B.phase === 'dead') return;
  drama.last.end(e, true); drama.fall(e); B.fallen = null; B.turned = 0;
  B.phase = 'dead'; B.deadT = 0; e.alive = false; e.hp = 0; e._atk = null;
  bossBar(e, DEF, false);
  // sure drops to everyone who helped (each player grants their own until the server decides drops)
  const near = Math.hypot(G.player.pos.x - e.x, G.player.pos.z - e.z) < HELP_NEAR;
  if (paid === undefined ? B.helped || near : paid) {
    const s = save(); s.kills = (s.kills || 0) + 1; s.day = G.time.day;
    const rare = B.broke || B.perfect >= 3;
    // what it leaves lies there once it has come to rest (dropNow)
    B.owed = { x: e.x, y: Math.max(heightAt(e.x, e.z), 0), z: e.z, glint: 60, starseeds: 0, items: burst('wyndlass', (paid && S.seed) || anySeed(), rare) };
    s.lastRare = rare;
    B.word = { text: DEF.name + ' falls. It will return in a day.' + (rare ? '' : ' Break its lungs or parry it perfectly three times for its reed.'), kind: 'good', icon: 'boss' };
  }
  emit('worldboss:fallen', { id: DEF.id, helpers: B.helpers });
  emit('save:request', {});
}

// ---- frame -----------------------------------------------------------------------------------------------------
function step(dt) {
  const p = G.player.pos, myD = Math.hypot(p.x - e.x, p.z - e.z);
  B.t += dt; e.stateT += dt;
  if (B.phase === 'dead') { B.deadT += dt; if (B.deadT > 3.1) dropNow(); if (B.deadT > 8) removeEnemy(); return; }
  if (!e.alive) { die(); return; }
  if (!S.lead) { followStep(dt); return; }
  if (B.phase === 'rest') {
    const opened = Object.keys(G.world.waypoints || {}).length >= 2;    // new players can walk past it
    if (opened && myD < WAKE_NEAR && G.player.state !== 'dead') wake();
    if (!S.live) e.hp = e.maxHp;
    return;
  }
  if (B.phase === 'home') {
    const hd = Math.hypot(HOME.x - e.x, HOME.z - e.z);
    if (hd > 1) moveToward(HOME.x, HOME.z, 6, dt);
    if (!S.live) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.15 * dt);
    if (hd <= 1 && (S.live || e.hp >= e.maxHp)) { S.rest(); B.helped = false; B.phase = 'rest'; B.stage = 1; B.broke = false; B.lungHp = B.lungMax; B.perfect = 0; e.defense = enemyStats(DEF, DEF.level).def; }
    const t = nearestFighter(); if (t && t.d < WAKE_NEAR && myD < WAKE_NEAR) wake();
    return;
  }
  scaleForHelpers();
  // stages at two thirds and one third
  const f = e.hp / e.maxHp, want = f < 0.34 ? 3 : f < 0.67 ? 2 : 1;
  if (want > B.stage && (B.phase === 'chase' || B.phase === 'recover')) {
    B.stage = want; stageFx();
  }
  const t = nearestFighter();
  if (!t || Math.min(myD, t.d) > GIVE_UP) { e.invuln = false; goHome(); return; }
  if (B.phase === 'roar') { if (B.t > (B.fresh ? 4.2 : 2.4)) { e.invuln = false; B.phase = 'chase'; B.t = 0; e.state = 'chase'; } return; }
  if (B.phase === 'stagger') { if (B.t > 3) { B.reel = false; B.phase = 'chase'; B.t = 0; e.state = 'chase'; } return; }
  if (B.move === 'storm' && swinging()) {
    e.staggerT = 0;                                       // nothing but its own weak spot ends the last resort
    if (drama.last.broken(e)) { stopStorm(); return; }
  }
  if (e.staggerT > 0 && B.phase !== 'stagger') { e.staggerT = 0; B.phase = 'stagger'; B.t = 1.6; e._atk = null; e.state = 'stagger'; B.galeLeft = 0; return; }
  const m = B.move && MOVES[B.move], fast = B.stage === 3 ? 0.85 : 1;
  if (B.phase === 'chase') {
    e.yaw = turnTo(e.yaw, Math.atan2(t.q.x - e.x, t.q.z - e.z), 2 * dt);
    const choose = B.t > (B.stage === 1 ? 0.9 : 0.55);
    if (choose && (t.d < 9 || B.t > 2.2)) { begin(pick(t.d), t.q); return; }
    if (t.d < 3.4) stepBack(t.q, dt); else if (t.d > 6) moveToward(t.q.x, t.q.z, B.stage === 3 ? 6.2 : 4.6, dt);
  } else if (B.phase === 'windup') {
    if (B.t >= m.windup * fast) { B.phase = 'active'; B.t = 0; e.state = 'active'; e.stateT = 0; strike(); }
  } else if (B.phase === 'active') {
    if (B.move === 'charge') { const sp = m.range / m.active; moveToward(e.x + Math.sin(e.yaw) * 50, e.z + Math.cos(e.yaw) * 50, sp, dt); }
    if (B.t >= m.active) { B.phase = 'recover'; B.t = 0; e.state = 'recover'; e._atk = null; }
  } else if (B.phase === 'recover') {
    if (B.move === 'gale' && B.galeLeft > 1) { B.galeLeft--; begin('gale', t.q); return; }
    if (!B.chained && B.stage > 1 && B.t > 0.3 && NEXT[B.move] && t.d < 8.5) { B.chained = true; if (Math.random() < (B.stage === 3 ? 0.7 : 0.4)) { begin(NEXT[B.move], t.q); return; } }
    if (B.t >= m.recover * fast) { B.galeLeft = 0; B.phase = 'chase'; B.t = 0; e.state = 'chase'; B.chained = false; B.turned = 0; }
  }
}
function stageFx() {
  drama.last.end(e); B.turned = 0; B.lastAt = Math.max(B.lastAt, G.time.now - 20);
  B.phase = 'roar'; B.t = 0; B.fresh = false; e.invuln = true; e._atk = null; e.state = 'roar';
  emit('toast', { text: B.stage === 2 ? 'Wyndlass draws a deeper breath: stones start to fly.' : 'Wyndlass howls into a gale: it spins its wind around it.', kind: 'warn', icon: 'boss' });
}
/** On the other screens: the lead decides, this game plays the blow that has begun and walks along behind. */
function followStep(dt) {
  const m = B.move && MOVES[B.move], fast = B.stage === 3 ? 0.85 : 1;
  if (e.staggerT > 0) { e.staggerT = 0; S.poke(POKE.STAGGER); }
  if (B.phase === 'windup') { if (B.move === 'storm' && drama.last.broken(e)) { stopStorm(); return; } if (B.t >= m.windup * fast) { B.phase = 'active'; B.t = 0; e.state = 'active'; e.stateT = 0; strike(); } return; }
  if (B.phase === 'active') {
    if (B.move === 'charge') moveToward(e.x + Math.sin(e.yaw) * 50, e.z + Math.cos(e.yaw) * 50, m.range / m.active, dt);
    if (B.t >= m.active) { B.phase = 'recover'; B.t = 0; e.state = 'recover'; e._atk = null; }
    return;
  }
  if (B.phase === 'recover' && B.t > (B.move === 'storm' ? 2.5 : 1.5)) { B.phase = 'chase'; B.turned = 0; }
  if (B.phase === 'roar') { if (B.t > (B.fresh ? 4.2 : 2.4)) { e.invuln = false; B.phase = 'chase'; B.t = 0; e.state = 'chase'; } }
  if (far) { const k = Math.min(1, dt * 7); e.x += (far[0] - e.x) * k; e.z += (far[1] - e.z) * k; e.yaw = turnTo(e.yaw, far[2], 4 * dt); }
}
function turnTo(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + Math.max(-k, Math.min(k, d)); }
/** A hero right under its belly: it steps back until it can see them. */
function stepBack(q, dt) {
  const d = Math.hypot(q.x - e.x, q.z - e.z) || 1, a = d < 0.3 ? e.yaw : Math.atan2(q.x - e.x, q.z - e.z), y = e.yaw;
  moveToward(e.x - Math.sin(a) * 4, e.z - Math.cos(a) * 4, 4.2, dt); e.yaw = turnTo(y, a, 1.6 * dt);
}
function moveToward(x, z, sp, dt) {
  const dx = x - e.x, dz = z - e.z, l = Math.hypot(dx, dz);
  if (l < 0.05) return;
  const s = Math.min(l, sp * dt);
  let nx = e.x + dx / l * s, nz = e.z + dz / l * s;
  const hd = Math.hypot(nx - HOME.x, nz - HOME.z);
  if (hd > LEASH) { nx = HOME.x + (nx - HOME.x) / hd * LEASH; nz = HOME.z + (nz - HOME.z) / hd * LEASH; }   // it keeps to its ground
  if (heightAt(nx, nz) < -0.5) return;
  const r = resolveCircle(nx, nz, 2.2, out);
  if (r.hit) { nx = r.x; nz = r.z; }
  e.x = nx; e.z = nz;
  if (B.phase === 'chase' || B.phase === 'home') e.yaw = turnTo(e.yaw, Math.atan2(dx, dz), 3 * dt);
}

const now = {};                       // the blow as it really runs: the last part is faster
function pose(dt) {
  if (!rig) return;
  const p = G.player.pos, d = Math.hypot(p.x - e.x, p.z - e.z);
  rig.root.visible = d <= SEE_FAR && !e.removed;
  if (!rig.root.visible) { ridge.hide(); return; }
  e.y = ground(e.x, e.z);
  rig.root.position.set(e.x, e.y, e.z);
  const m = B.move && MOVES[B.move], fast = B.stage === 3 ? 0.85 : 1;
  if (m) { now.windup = m.windup * fast; now.active = m.active; now.recover = m.recover * fast; }
  bellows.pose(rig, e, B, m ? now : null, dt, d < 90);
  bodies.seeThrough(epic.showing() ? { radius: e.radius, state: 'intro' } : e, rig, dt);      // whole again while the camera shows it
  ridge.live(e, B, m ? now : null, dt);
}
function poseBeacon(dt) {
  if (!beacon) return;
  const off = gone() && B.phase !== 'dead';
  beacon.g.visible = !off;
  if (off) return;
  const col = B.phase === 'rest' || B.phase === 'home' ? '#bfefff' : '#ffb27a';
  beacon.mat.color.set(col);
  // seen from afar, gone up close so it never hides the fight
  const p = G.player && G.player.pos;
  const d = p ? Math.hypot(p.x - HOME.x, p.z - HOME.z) : 999;
  const fade = Math.max(0, Math.min(1, (d - 45) / 60));
  beacon.mat.opacity = 0.22 * fade;
  beacon.col.visible = fade > 0.01;
  beacon.col.rotation.y += dt * 0.4;
  beacon.swirl.position.y = 10 + ((G.time.now * 9) % 120);
  beacon.g.position.set(HOME.x, ground(HOME.x, HOME.z), HOME.z);
}

// ---- public ----------------------------------------------------------------------------------------------------
/** Its state as a word, for the map and the tracker. */
export function word() {
  if (gone() || (e && B.phase === 'dead')) return 'gone for now';
  if (!e || B.phase === 'rest' || B.phase === 'home') return 'resting';
  return Math.hypot(G.player.pos.x - e.x, G.player.pos.z - e.z) < 40 ? 'fighting' : 'awake';
}
/** Map markers: same mk() as ui.js uses for the rest. The big wild monsters come with them. */
export function mapHtml(mk, icon) {
  return bellmother.mapHtml(mk, icon) + more.mapHtml(mk, icon) + monsters.mapHtml(mk, icon) + mk(HOME.x, HOME.z, 'mk-boss' + (gone() ? ' done' : ''), icon('boss', gone() ? '#b9b4c8' : '#e8432e'), 'wb:' + DEF.id,
    DEF.name + ', ' + DEF.title + ' (' + dangerWord(DEF.level) + ', ' + word() + ')');
}
/** The card beside the map when its marker is picked. */
export function mapCard(id) {
  if (id === 'bellmother') return bellmother.mapCard(id);
  const card = more.mapCard(id); if (card) return card;
  if (id.startsWith('mon_')) return monsters.mapCard(id.slice(4));
  if (id !== DEF.id) return '';
  const s = save(), w = word();
  return '<div class="q-type">World foe · ' + dangerWord(DEF.level) + '</div><div class="q-name">' + DEF.name + '</div>' +
    '<p class="flavour">' + DEF.title + '. It sleeps on the high ridge until something wakes it: a blow, or a Warden carrying two lit dwamps close by.</p>' +
    '<p>' + (w === 'gone for now' ? 'Driven off. It comes back after a day.' : 'It is ' + w + '. Friends nearby make it stronger, and every helper shares the spoils.') + '</p>' +
    (s.kills ? '<p>Driven off ' + s.kills + (s.kills === 1 ? ' time.' : ' times.') + '</p>' : '');
}
export const info = () => ({ id: DEF.id, name: DEF.name, title: DEF.title, x: HOME.x, z: HOME.z, word: word(), stage: B.stage, broke: B.broke, perfect: B.perfect, phase: B.phase, hp: e ? e.hp : 0, maxHp: e ? e.maxHp : 0 });
/** Testing: put it back, awake or asleep. */
export const debug = {
  reset() { const s = save(); s.kills = 0; s.day = 0; removeEnemy(); makeEnemy(); },
  wake() { if (!e) makeEnemy(); wake(); },
  state: B, foe: () => e, start(name) { if (e && S.lead) begin(name, G.player.pos); },
  hurt(f) { if (e) e.hp = Math.max(1, Math.round(e.maxHp * f)); },
  bellmother: bellmother.debug,
  more: more.debug,
  bellInfo: bellmother.info,
};

function registerItems() {
  for (const k in MATS) {
    const m = MATS[k];
    if (!ITEMS[m.id]) ITEMS[m.id] = { id: m.id, name: m.name, type: 'material', rarity: m.rarity, icon: k === 'lung' ? 'core' : 'filament', desc: m.desc, sell: m.rarity * 90, worldboss: DEF.id, trait: 'gust', anyWeapon: true };
  }
}

export function init(ctx) {
  scene = ctx.scene;
  registerItems();
  bellmother.init(ctx);
  wallow.init(ctx);
  crown.init(ctx);
  more.init(ctx);
  rig = buildRig(); ridge.build(scene, rig, HOME); beacon = buildBeacon();
  on('hit', onHit);
  on('defence:parry', onParry);
  on('enemy:despawn', (p) => { if (e && p && p.enemy === e) e = null; });
  on('game:start', () => { removeEnemy(); if (!gone()) makeEnemy(); });
}

export function update(dt) {
  if (!(dt > 0) || !scene || !G.world || G.mode === 'title' || G.mode === 'boot') return;
  S.tick(inReach(DEF.id, G.player.pos.x, G.player.pos.z));
  if (S.asking) return;                                    // the room is about to say how it stands
  if (e && B.phase === 'rest' && gone()) removeEnemy();
  bellmother.update(dt);
  wallow.update(dt);
  crown.update(dt);
  more.update(dt);
  if (!e && !gone() && (G.mode === 'play' || S.live) && G.sys.enemies && G.world) makeEnemy();
  if (e && !e.removed) {
    step(dt);
    if (e && S.lead && S.live && B.phase !== 'dead') tellAll();
    if (e) { const f = B.phase !== 'rest' && B.phase !== 'home' && B.phase !== 'dead'; bossBar(e, DEF, f && Math.hypot(G.player.pos.x - e.x, G.player.pos.z - e.z) < GIVE_UP, B.stage - 1); pose(dt); }
  }
  else if (rig && rig.root.visible) { rig.root.visible = false; ridge.hide(); }
  poseBeacon(dt);
}

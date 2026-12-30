import { dressBoss } from './mantles.js';
import { requirement, damageRoute } from './requirements.js';
import { weaponTypeOf } from '../../equipment/arms.js';
// =============================================================================
// monsters/index.js - wild monsters that live before they fight (Monsters team, see MONSTERS.md).
// They graze, hunt, sleep on the shared clock, warn you off their nests and squabble with their rivals.
// In a fight they show a warning sign for every blow (src/timing answers by its kind), and each has
// one weak point that rewards watching: break it for a stagger and its rarest material.
// Small monsters are for one hero. Big ones are the same one for everybody in a shared world (worldboss/share.js) and grow
// 70% tougher for each friend who fights along.
// Each monster is an external enemy record (enemies.adopt), so combat, lock-on and the HUD see it.
// Far monsters are not simulated, and their bodies are hidden (PERF: far things get simpler).
// =============================================================================
import { G, on, emit, heightAt, enemyStats } from '../../../../core.js';
import { burst, anySeed } from '../../equipment/loot/table.js';
import { ITEMS } from '../../content/data.js';
import { spawn, shake } from '../../../../rendering/fx.js';
import * as epic from '../../battles/epic/index.js';
import { dangerWord } from '../../equipment/gear.js';
import { resolveCircle } from '../../geography/world.js';
import * as push from '../../battles/push/index.js';
import * as heroes from '../../../../net/heroes.js';
import { share, guardHp, inReach, bossBar, POKE } from '../../battles/worldboss/share.js';
import { MONSTERS, MONSTER_IDS, MATS, dayPart } from './kinds.js';
import { build, nest } from './look.js';
import { ANSWER } from '../../battles/timing/rules.js';

const SIM_NEAR = 230;         // closer than this, monsters live and have an enemy record
const DROP_FAR = 270;         // further than this, the record is let go (it comes back on return)
const SEE_SMALL = 120, SEE_BIG = 200, ANIM_NEAR = 70;
const HELP_NEAR = 40;         // friends this close to a big monster's home make it tougher (TEAMS.md)
const RETURN_S = 240;         // a fallen monster comes back after this long, once you are away
const WARN_S = 1.6;           // how long a nest warning lasts before it attacks
const ground = (x, z) => Math.max(heightAt(x, z), 0);
const out = { x: 0, z: 0, hit: false };

// what a big monster and its rival do when they meet (shown when you are near)
const SQUABBLE = {
  haybellow: 'A Haybellow rings its bell at a Thistlehop over the clover. The Thistlehop thumps back.',
  cragwhistle: 'A Conebrisk tugs a twig from a Cragwhistle cairn. The Cragwhistle trills, scandalised.',
  mossmantle: 'A Mossmantle shoos a Wickfrog off its lily pad. The Wickfrog croaks rudely.',
  kilnhorn: 'A Cinderpip sneaks onto the Kilnhorn\'s warm rock. The Kilnhorn snorts sparks at it.',
};

let scene = null;
const DEFS = {};              // kind id -> enemy def (enemyStats input)
const homes = {};             // kind id -> { x, z, r, fixed, nest }
const mons = [];              // every monster
const squabbleT = {};         // big kind id -> seconds until it may squabble again
let warnToastT = 0;

// ---------------------------------------------------------------- setup -------------------------------------------------
function makeDef(k) {
  const s = k.stats;
  return { id: 'mon_' + k.id, name: k.name, title: k.title, tag: k.boss ? 'boss' : k.big ? 'big monster' : 'monster', ai: 'external', external: true, element: 'none',
    level: k.danger, hp: s.hp, atk: s.atk, def: s.def, poise: s.poise, radius: s.radius, height: s.height, xp: 0,
    glint: k.big ? [40, 70] : [10, 18], resist: {}, shield: null, attacks: [], drops: [] };
}
function registerItems() {
  for (const id in MATS) {
    const m = MATS[id];
    if (!ITEMS[id]) ITEMS[id] = { id, name: m.name, type: 'material', rarity: m.rarity, icon: m.icon, desc: m.desc, sell: m.rarity * 90, monster: m.monster };
  }
}
/** Its home moved onto dry ground (or shallow water for waders), searched in a widening spiral. */
function fixHome(k) {
  const h = homes[k.id];
  if (h.fixed) return;
  const ok = (x, z) => heightAt(x, z) > (k.wades ? -0.4 : 0.3);
  if (!ok(h.x, h.z)) {
    for (let i = 1; i < 60; i++) {
      const a = i * 2.4, r = i * 2.5, x = h.x + Math.cos(a) * r, z = h.z + Math.sin(a) * r;
      if (ok(x, z)) { h.x = x; h.z = z; break; }
    }
  }
  h.fixed = true;
  if (h.nest) h.nest.position.set(h.x, ground(h.x, h.z), h.z);
  for (const M of mons) if (M.k === k) placeAtHome(M);
}
function placeAtHome(M) {
  const h = homes[M.k.id];
  M.x = h.x + M.ox; M.z = h.z + M.oz; M.yaw = Math.random() * Math.PI * 2;
  M.wx = M.x; M.wz = M.z;
}
function create(k, i) {
  const a = (i / Math.max(1, k.count)) * Math.PI * 2, r = k.count > 1 ? 2.5 + i : 0;
  const M = {
    k, def: DEFS[k.id], idx: i, ox: Math.cos(a) * r, oz: Math.sin(a) * r, x: 0, z: 0, yaw: 0, wx: 0, wz: 0,
    rig: null, e: null, phase: 'calm', act: 'graze', t: 0, actT: 0, move: null, tx: 0, tz: 0, spots: [],
    weakHp: 0, weakMax: 0, broke: false, perfect: 0, helped: false, helpers: 0, gone: false, diedAt: 0, deadT: 0,
    breath: Math.random() * 10, moved: 0, foe: null, fx: 0, S: null, far: null, seq: 0, seenSeq: -1, told: '',
  };
  if (k.big) M.S = together(M);
  placeAtHome(M);
  return M;
}

// ---------------------------------------------------------------- together -------------------------------------------------
// The lead's game lives its life and picks its blows; the others show the same one and play the same blow against their own hero.
const PH = ['calm', 'chase', 'windup', 'active', 'recover', 'stagger', 'home', 'dead'], ACTS = ['graze', 'warn', 'squabble', 'meet', 'flee', 'tobed', 'sleep', 'pounce', 'show'];
const leads = (M) => !M.S || M.S.lead, live = (M) => !!M.S && M.S.live;
function together(M) {
  return share('mon_' + M.k.id, {
    hp(hp, max, d, by, weak, mine) { if (!M.e || M.gone) return; M.e.maxHp = max; M.roomHP=true; M.e.hp = hp; M.roomHP=false; if (weak && !mine) hurtWeak(M, d); },
    act(a) { M.far = a; follow(M); },
    poke(c,v) {
      if (!M.e || M.gone || !leads(M)) return;
      if (c===6 && M.k.id==='creatorlucas') { crack(M); return; }
      if (c === POKE.PARRY && v===1 && M.k.id==='creatorlucas' && armored(M)) { crack(M,true); return; }
      if (c === POKE.WAKE) wake(M); else if (c === POKE.STAGGER) M.e.staggerT = Math.max(M.e.staggerT, 1);
      else if (c === POKE.PARRY && (M.phase === 'windup' || M.phase === 'active')) stagger(M, 1.2);
    },
    take() { M.seq = Math.max(M.seq, M.seenSeq); },
    fall(n) { M.helpers = n - 1; if (!M.gone) die(M, true); },
    fell() { if (!M.gone) die(M, false); },
  });
}
function tellAll(M) {
  const a = [M.x, M.z, M.yaw, PH.indexOf(M.phase), M.seq, Object.keys(M.k.moves).indexOf(M.move), M.broke ? 1 : 0, ACTS.indexOf(M.act), M.tx, M.tz, M.stunFor || 0];
  if (creator(M) || M.k.signatures) a.push(M.stage||0,M.cracks||0);
  if (M.phase === 'windup') for (const q of M.spots) a.push(q.x, q.z);
  const sig = M.phase + M.seq + M.act + M.broke, soon = sig !== M.told; M.told = sig;
  M.S.tell(a, soon);
}
function follow(M) {
  if (!M.far || !M.e || M.gone || leads(M)) return;
  const [x, z, yaw, ph, seq, mv, broke, act, tx, tz, stun] = M.far, phase = PH[ph];
  if (creator(M) || M.k.signatures) {
    M.cracks=M.far[12]||0;
    if (phase!=='windup') M.stage=M.far[11]||0;
  }
  if (broke && !M.broke) breakWeak(M);
  if (!broke && M.broke && phase === 'calm') mend(M);
  if (phase === 'windup' && seq !== M.seenSeq) {
    M.seenSeq = M.seq = seq; M.x = x; M.z = z; M.spots.length = 0; M.e.aggro = true;
    for (let i = (creator(M)||M.k.signatures)?13:11; i + 1 < M.far.length; i += 2) M.spots.push({ x: M.far[i], z: M.far[i + 1] });
    begin(M, Object.keys(M.k.moves)[Math.max(0, mv)], null, { yaw, tx, tz }); return;
  }
  const busy = M.phase === 'windup' || M.phase === 'active' || (M.phase === 'recover' && phase !== 'chase');
  if (busy && (phase === 'windup' || phase === 'active' || phase === 'recover')) return;        // this screen is playing that blow already
  if (phase === 'calm') setAct(M, ACTS[act] || 'graze');
  if (phase === M.phase || phase === 'windup' || phase === 'active' || phase === 'dead') return;
  if (phase === 'stagger') { stagger(M, stun || 1.2); return; }
  // A late joiner can see recovery without ever seeing the preceding windup.
  if (phase === 'recover') M.move = Object.keys(M.k.moves)[mv] || null;
  M.phase = phase; M.t = 0; M.e._atk = null; M.e.aggro = phase === 'chase' || phase === 'recover'; M.e.state = phase === 'calm' ? 'idle' : phase;
}
/** On the other screens: play the blow that has begun, walk along behind otherwise. */
function followStep(M, dt) {
  const m = M.move && M.k.moves[M.move], e = M.e;
  if (e.staggerT > 0) { e.staggerT = 0; M.S.poke(POKE.STAGGER); }
  if (m && (M.phase === 'windup' || M.phase === 'active' || (M.phase === 'recover' && M.t < Math.max(1.5,recovery(M,m))))) { swing(M, m, dt); return; }
  if (M.far) { const k = Math.min(1, dt * 7), x = (M.far[0] - M.x) * k, z = (M.far[1] - M.z) * k; M.x += x; M.z += z; M.moved = Math.hypot(x, z) / Math.max(dt, 0.001); M.yaw = turnTo(M.yaw, M.far[2], 4 * dt); }
}

// ---------------------------------------------------------------- the enemy record --------------------------------------
function adopt(M) {
  const es = enemyStats(M.def, M.def.level);
  M.e = {
    id: 0, defId: M.def.id, def: M.def, name: M.def.name, tag: M.def.tag, level: M.def.level, elite: false, boss: !!M.k.boss, external: true,
    x: M.x, y: ground(M.x, M.z), z: M.z, yaw: M.yaw, radius: M.def.radius, height: M.def.height, hover: 0, hp: es.maxHp, maxHp: es.maxHp, atk: es.atk, defense: es.def,
    poise: M.def.poise, maxPoise: M.def.poise, shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, staggerT: 0, knockX: 0, knockZ: 0,
    hitFlash: 0, taunt: null, invuln: false, hidden: false, state: 'idle', stateT: 0, aggro: false, alive: true, removed: false,
    campId: null, group: 'monsters', spawnX: M.x, spawnZ: M.z, mesh: null, _monster: M.k.id,
  };
  if (M.k.boss) M.e.acceptsHit=(weapon,kind,element)=>accepts(M,weapon,kind,element);
  M.weakMax = M.weakHp = Math.round(es.maxHp * (M.k.big ? 0.14 : 0.22));
  if (creator(M)) {
    // Combat checks for death before publishing a hit. Stop the hit at the
    // armor threshold here, and report only the accepted damage to the room.
    const e=M.e;
    let hp=e.hp;
    Object.defineProperty(e,'hp',{enumerable:true,configurable:true,get:()=>hp,set(n) {
      const floor=M.gone?0:!M.broke&&!M.roomHP?Math.min(hp,Math.floor(e.maxHp*.65)):live(M)?1:0;
      const next=Math.max(floor,n);
      M.acceptedDamage=Math.max(0,hp-next);
      hp=next;
    }});
  } else if (M.S) guardHp(M.e, M.S);
  G.sys.enemies.adopt(M.e);
  follow(M);
}
function release(M) { if (M.e && !M.e.removed && G.sys.enemies) G.sys.enemies.despawn(M.e); M.e = null; }
const byEnemy = (en) => { for (const M of mons) if (M.e === en) return M; return null; };

/** Where everyone who might fight it stands: this hero first, then friends. Counts helpers near a big monster's home. */
const _f = [];
function nearestFighter(M) {
  _f.length = 0;
  const p = G.player.pos, h = homes[M.k.id];
  if (G.player.state !== 'dead') _f.push(p);
  let n = 0;
  try { for (const f of heroes.all()) if (f && f.pos && !f.dead) { _f.push(f.pos); if (Math.hypot(f.pos.x - h.x, f.pos.z - h.z) < HELP_NEAR) n++; } } catch (err) { /* not in a room */ }
  M.helpers = n;
  let best = null, bd = 1e9;
  for (const q of _f) { const d = Math.hypot(q.x - M.x, q.z - M.z); if (d < bd) { bd = d; best = q; } }
  return best ? { q: best, d: bd } : null;
}
/** Big monsters: more friends, more health; what is already taken stays taken. */
function scaleForHelpers(M) {
  if (!M.k.big || !M.e) return;
  if (live(M)) { M.helpers = M.S.helpers; return; }      // the server keeps its health
  const base = enemyStats(M.def, M.def.level).maxHp, want = Math.round(base * (1 + 0.7 * M.helpers));
  if (want === M.e.maxHp) return;
  const f = M.e.hp / M.e.maxHp; M.e.maxHp = want; M.e.hp = Math.max(1, Math.round(want * f));
}

// ---------------------------------------------------------------- life before the fight ---------------------------------
function setAct(M, act) { if (M.act !== act) { M.act = act; M.actT = 0; } }
function wanderPick(M, r) {
  const h = homes[M.k.id], a = Math.random() * Math.PI * 2, d = Math.random() * r;
  M.wx = h.x + Math.cos(a) * d; M.wz = h.z + Math.sin(a) * d;
}
function nestWarn(M) {
  // everyone of its kind near the nest stands up to warn you; a short while later they defend it
  for (const o of mons) if (o.k === M.k && !o.gone && o.phase === 'calm') { setAct(o, 'warn'); o.yaw = Math.atan2(G.player.pos.x - o.x, G.player.pos.z - o.z); }
  spawn('ring', { x: M.x, z: M.z, radius: M.k.big ? 6 : 3, speed: 8, dur: 0.6, width: 0.6 });
  if (warnToastT <= 0) {
    warnToastT = 12;
    emit('toast', { text: (M.k.big ? 'The ' : 'A ') + M.k.name + ' ' + M.k.warn + '. You are close to its nest.', kind: 'warn', icon: 'boss' });
  }
}
function calm(M, dt, pd) {
  if (!leads(M)) { followStep(M, dt); return; }
  const near = live(M) ? nearestFighter(M) : null;         // in a shared world anybody may walk up to a big one
  if (near) pd = near.d;
  const k = M.k, h = homes[k.id], p = near ? near.q : G.player.pos, alive = near ? true : G.player.state !== 'dead';
  const part = dayPart(k, G.time.hours || 12), nestD = Math.hypot(p.x - h.x, p.z - h.z);
  const nestR = k.big ? 9 : 6;
  M.actT += dt;
  if (M.act === 'warn') {
    M.yaw = turnTo(M.yaw, Math.atan2(p.x - M.x, p.z - M.z), 4 * dt);
    if (!alive || nestD > nestR + 6) { setAct(M, 'graze'); return; }
    if (M.actT > WARN_S) wake(M);
    return;
  }
  if (M.act === 'squabble') {
    const o = M.foe;
    if (o && !o.gone) M.yaw = turnTo(M.yaw, Math.atan2(o.x - M.x, o.z - M.z), 4 * dt);
    if (M.actT > 1.2 && M.actT - dt <= 1.2 && k.big) spawn('ring', { x: M.x, z: M.z, radius: 3.5, speed: 7, dur: 0.6, width: 0.5 });
    if (M.actT > 5) { setAct(M, 'graze'); M.foe = null; wanderPick(M, h.r * 0.5); }
    return;
  }
  if (M.act === 'meet') {              // walking to meet its rival halfway
    const o = M.foe;
    if (!o || o.gone || o.phase !== 'calm') { setAct(M, 'graze'); M.foe = null; return; }
    const d = Math.hypot(o.x - M.x, o.z - M.z);
    if (d < (k.big ? 5 : 3) + o.k.stats.radius) { setAct(M, 'squabble'); return; }
    moveTo(M, M.wx, M.wz, k.stats.speed * 0.7, dt, h.r + 40);
    if (M.actT > 25) { setAct(M, 'graze'); M.foe = null; }
    return;
  }
  // you came too close to its nest
  if (alive && nestD < nestR && pd < nestR + 6 && M.act !== 'sleep') { nestWarn(M); return; }
  if (alive && M.act === 'sleep' && pd < 2.5) { setAct(M, k.big ? 'graze' : 'flee'); if (k.big) nestWarn(M); return; }
  // small ones are skittish away from their nest; big ones want their space
  if (alive && !k.big && pd < 7 && M.act !== 'sleep') setAct(M, 'flee');
  if (alive && k.big && pd < 5 && M.act !== 'sleep') { nestWarn(M); return; }
  if (M.act === 'flee') {
    const ax = M.x - p.x, az = M.z - p.z, l = Math.hypot(ax, az) || 1;
    moveTo(M, M.x + ax / l * 5, M.z + az / l * 5, k.stats.speed * 1.25, dt, h.r + 8);
    if (M.actT > 2.5 && pd > 10) setAct(M, 'graze');
    return;
  }
  if (part === 'asleep') {
    if (M.act !== 'sleep') setAct(M, 'tobed');
    if (M.act === 'tobed') {
      const sx = h.x + M.ox * 0.6, sz = h.z + M.oz * 0.6;
      if (Math.hypot(sx - M.x, sz - M.z) > 0.6) moveTo(M, sx, sz, k.stats.speed * 0.5, dt, h.r); else setAct(M, 'sleep');
    }
    return;
  }
  if (M.act === 'sleep' || M.act === 'tobed') setAct(M, 'graze');
  // awake or at dusk: wander, eat, hunt little things, show off its dusk habit
  if (M.act === 'pounce') {
    if (M.actT < 0.45) moveTo(M, M.x + Math.sin(M.yaw) * 3, M.z + Math.cos(M.yaw) * 3, 7, dt, h.r);
    else { spawn('dust', { x: M.x + Math.sin(M.yaw), z: M.z + Math.cos(M.yaw), radius: 0.8 }); setAct(M, 'graze'); }
    return;
  }
  if (M.act === 'show') {             // the dusk habit, done where you can see it
    M.fx -= dt;
    if (M.fx <= 0) {
      M.fx = k.big ? 3 : 2.2;
      if (k.id === 'kilnhorn') spawn('ring', { x: M.x, z: M.z, radius: 4, speed: 3, dur: 1.6, width: 0.8 });
      else spawn('ring', { x: M.x, z: M.z, radius: k.big ? 3 : 1.6, speed: 4, dur: 0.9, width: 0.3 });
    }
    if (M.actT > 7) setAct(M, 'graze');
    return;
  }
  const dHere = Math.hypot(M.wx - M.x, M.wz - M.z);
  if (dHere > 0.6) moveTo(M, M.wx, M.wz, k.stats.speed * (part === 'dusk' ? 0.45 : 0.35), dt, h.r);
  else if (M.actT > 2 + (M.idx % 3)) {
    setAct(M, 'graze');
    const roll = Math.random();
    if (part === 'dusk' && roll < 0.35) setAct(M, 'show');
    else if (!k.big && roll < 0.25) { M.yaw += (Math.random() - 0.5) * 1.5; setAct(M, 'pounce'); }
    else wanderPick(M, h.r);
  }
}
/** A big monster now and then meets one of its rivals halfway and they squabble (most often at dusk). */
function squabbles(dt) {
  for (const id in squabbleT) {
    squabbleT[id] -= dt;
    if (squabbleT[id] > 0) continue;
    const big = mons.find((m) => m.k.id === id && !m.gone && m.phase === 'calm');
    squabbleT[id] = 40 + Math.random() * 40;
    if (!big || big.act === 'sleep' || big.act === 'tobed' || big.act === 'warn') continue;
    const dusk = dayPart(big.k, G.time.hours || 12) === 'dusk';
    if (!dusk && Math.random() < 0.5) continue;
    const small = mons.find((m) => m.k.id === big.k.rival && !m.gone && m.phase === 'calm' && m.act !== 'sleep' && m.act !== 'tobed' && m.act !== 'warn');
    if (!small) continue;
    const mx = (big.x + small.x) / 2, mz = (big.z + small.z) / 2;
    big.foe = small; small.foe = big;
    setAct(big, 'meet'); setAct(small, 'meet');
    big.wx = mx; big.wz = mz; small.wx = mx; small.wz = mz;
    const pd = Math.hypot(G.player.pos.x - mx, G.player.pos.z - mz);
    if (pd < 45) emit('toast', { text: SQUABBLE[id], kind: 'good', icon: 'boss' });
  }
}

// ---------------------------------------------------------------- the fight ---------------------------------------------
/** A great beast fights here: the small ones keep out of it. A big one may be somebody else's fight. */
const huntNear = (M) => !M.k.big && !!(G.sys.hunt && G.sys.hunt.quiet && G.sys.hunt.quiet(M.x, M.z));
function wake(M) {
  if (!M.e || M.phase !== 'calm' || M.gone || huntNear(M)) return;
  if (!leads(M)) { M.S.poke(POKE.WAKE); return; }
  M.phase = 'chase'; M.t = 0; M.e.aggro = true; M.e.state = 'chase'; M.foe = null;
  spawn('ring', { x: M.x, z: M.z, radius: M.k.big ? 7 : 3, speed: 12, dur: 0.5, width: 1 });
  if (M.k.big) shake(0.2, 0.4);
}
function goHome(M) { M.phase = 'home'; M.t = 0; M.move = null; if (M.e) { M.e.aggro = false; M.e.state = 'idle'; M.e._atk = null; } }
// The lead chooses attacks. Peers play the same windup and impact from the shared sequence.
// Each threshold opens with a signature, then a shorter chase. Never shorten the dodge cue.
const creator=M=>M.k.id==='creatorlucas';
const armored=M=>creator(M) && M.stage>=1 && !M.broke;
function crack(M,perfect=false) {
  if (!armored(M) || !leads(M)) return;
  if (!perfect && ++M.cracks<3) return;
  breakWeak(M); stagger(M,4.5);
}
function dismiss(M) {
  for (const e of M.guards||[]) if(!e.removed) G.sys.enemies.despawn(e);
  M.guards=null;
}
function legion(M) {
  dismiss(M); M.guards=[]; M.until=G.time.now+18;
  for (const [i,id] of ['gloomkin_scrapper','rimefang_stalker','cinderkin_scrapper','glasswright_sentinel'].entries()) {
    const a=Math.PI*i/2+M.yaw;
    const e=G.sys.enemies.spawnAt(id,M.sx+8*Math.sin(a),M.sz+8*Math.cos(a),22,{group:'summon',aggro:true});
    if(e) M.guards.push(e);
  }
}
const chains = {
  creatorlucas:[['legion','Blue Ascension'],['zenith','End of Creation']],
  sahur: [['wake','Midnight Roll'],['rush','Last Patrol']],
  dondolo: [['noon','Thirteen Strikes'],['alarm','Final Alarm']],
  christcrane: [['check','Cross the Board'],['mate','Checkmate']],
  nightflute: [['pebbles','Shattered Sky'],['whistle','Midnight Whistle']],
  ashhorn: [['cinders','Cinder Storm'],['ram','Furnace Charge']],
  gloomlily: [['wave','Midnight Bloom'],['spores','Last Blossom']],
};
const stage = M => {
  if (!M.k.boss || M.e.hp > M.e.maxHp*.65) return 0;
  if (creator(M) && !M.broke) return 1;
  return M.e.hp <= M.e.maxHp*.3 ? 2 : 1;
};
const signatures = M => M.k.signatures || chains[M.k.id];
const shells = {
  ashhorn: ['hammer','Heavy armor · use hammer strikes'],
  gloomlily: ['ember','Briar shell · use Ember damage'],
  christcrane: ['volt','Conductive crown · use Volt damage'],
};
function accepts(M,weapon,kind,element) {
  const lock=shells[M.k.id], direct=kind==='normal'||kind==='charged'||kind==='plunge';
  let hint='';
  const rule=requirement(M.k.id);
  if (rule && !damageRoute(rule,weapon,kind,element)) hint=rule.hint+'. Regroup at a waypoint.';
  if (armored(M)) {
    if (weapon==='hammer' && direct) {
      if (!(M.crackAt>G.time.now)) {
        M.crackAt=G.time.now+.25;
        if (leads(M)) crack(M); else M.S.poke(6);
        spawn('elemBurst',{x:M.x,y:M.e.y+4,z:M.z,element:'volt',radius:2});
      }
      return false;
    }
    hint='Blue armor · land three hammer blows or a perfect parry';
  }
  if (lock && !M.broke && !(lock[0]==='hammer' ? direct && weapon==='hammer' : element===lock[0])) hint=lock[1];
  if ((M.move==='dive' || (M.k.id==='nightflute' && M.move==='hop')) && M.phase==='active' && weapon!=='bow') hint='Airborne · shoot with a bow or wait for the landing';
  if (!hint) return true;
  if (!(M.hintUntil>G.time.now)) {
    M.hintUntil=G.time.now+2.8;
    emit('toast',{text:'No effect · '+hint,kind:'warn',icon:'boss'});
  }
  return false;
}
// Each pair uses the ordinary networked windups. The first move creates a
// positioning choice, the second leaves the weak point open to the party.
const finishers = {
  ferryman: ['quake','blast'],
  basaltgolem: ['orb', 'rush'], mammoth: ['rush', 'quake'],
  reaper: ['storm', 'rush'], lich: ['storm', 'blast'],
  pyredrake: ['storm', 'dive'], megalodon: ['rush', 'wheel'],
  stormcoil: ['storm', 'dive'], rimewing: ['quake', 'blast'],
};
const lightOf = M => ({ volt:'#a3bcff', ember:'#ff9a47', rime:'#85f4ff' }[M.k.element] ||
  (M.k.id === 'megalodon' ? '#55ecd9' : M.k.id === 'reaper' ? '#cf93ff' : '#ffc57b'));
function pairStep(M) {
  const pair = finishers[M.k.id];
  if (!pair || M.stage !== 2) return -1;
  return M.seq % 4 === 1 && M.move === pair[0] ? 0 :
    M.seq % 4 === 2 && M.move === pair[1] ? 1 : -1;
}
function recovery(M,m) {
  const step = pairStep(M);
  return step === 0 ? .48 : step === 1 ? m.recover + 1.25 : m.recover;
}
function pick(M, d) {
  const phase=stage(M);
  if (phase && phase>(M.stage||0) && signatures(M)) return signatures(M)[phase-1][0];
  if (creator(M)) {
    const rotation=phase===2 ? ['decree','judgment','sweep','zenith','legion'] :
      phase===1 ? ['sweep','judgment','decree','sweep','legion'] : ['sweep','judgment','legion','sweep'];
    return rotation[M.seq%rotation.length];
  }
  const pair = finishers[M.k.id];
  if (phase === 2 && pair) {
    if (M.seq % 4 === 0) return pair[0];
    if (pairStep(M) === 0) return pair[1];
  }
  const names = Object.keys(M.k.moves);
  if (M.k.signatures) names.length=phase+2;
  let pool = names.filter((n) => M.k.moves[n].range >= d * 0.9 && n !== M.move);
  if (!pool.length) pool = names.filter((n) => M.k.moves[n].range >= d * 0.9);
  if (!pool.length) { let best = names[0]; for (const n of names) if (M.k.moves[n].range > M.k.moves[best].range) best = n; return best; }
  return pool[(Math.random() * pool.length) | 0];
}
const laneW = (M) => M.k.big ? M.k.stats.radius * 2 : 1.4;
function begin(M, name, tgt, told) {
  const m = M.k.moves[name], e = M.e;
  const phase=told && (creator(M)||M.k.signatures) ? M.far[11]||0 : stage(M), signature=signatures(M)?.[phase-1];
  if (signature && name===signature[0] && phase>(M.stage||0)) {
    M.stage=phase;
    if (creator(M) && phase===1) {
      M.cracks=0;
      emit('toast',{text:'Blue armor · stagger Lucas with three hammer hits or a perfect parry.',kind:'warn'});
    }
    if (Math.hypot(M.x-G.player.pos.x,M.z-G.player.pos.z)<60) {
      emit('boss:signature',{name:M.k.name,move:signature[1]});
      if (M.k.element === 'volt' || creator(M)) epic.surge(M.x,e.y+3,M.z,lightOf(M),8);
      epic.impact(M.x,M.z,{power:.55+.18*phase,color:lightOf(M),r:8,still:true});
    }
  }
  if (M.rig.bells || M.rig.bat) M.chime = -1;
  M.move = name; M.phase = 'windup'; M.t = 0; M.sx = M.x; M.sz = M.z;
  let d = 0;
  if (tgt) {
    M.seq++; M.spots.length = 0;
    M.yaw = Math.atan2(tgt.x - M.x, tgt.z - M.z);
    d = Math.min(Math.hypot(tgt.x - M.x, tgt.z - M.z), m.range);
    M.tx = M.x + Math.sin(M.yaw) * d; M.tz = M.z + Math.cos(M.yaw) * d;
  } else { M.yaw = told.yaw; M.tx = told.tx; M.tz = told.tz; }
  e._atk = { kind: m.kind, windup: m.windup, active: m.active, reach: m.range, radius: m.range,
    lands: m.kind === 'lunge' || m.shape === 'leap' || m.kind === 'swoop' ? m.windup + m.active : m.windup };      // src/timing/TIMING.md: when it strikes
  e.state = 'windup'; e.stateT = 0;
  if (m.lethal && Math.hypot(G.player.pos.x-M.x,G.player.pos.z-M.z)<m.range+8) {
    emit('boss:signature',{name:'LUCAS · LETHAL',move:'Parry or roll at impact'});
    emit('creator:warning',{dur:m.windup,enemy:e});
  }
  if (name==='dive' && !M.warnedDive && Math.hypot(G.player.pos.x-M.x,G.player.pos.z-M.z)<54) {
    emit('toast',{text:'Dive · use a bow in flight or strike the chest after landing.',kind:'warn',icon:'boss'});
    M.warnedDive=true;
  }
  const dur = m.windup+(name==='dive'?m.active:0), yaw = M.yaw, x = M.x, z = M.z, big = M.k.big;
  if (m.shape === 'arc') spawn('telegraph', { x, z, shape: 'cone', yaw, radius: m.range, arc: 1.6, dur });
  else if (m.shape === 'line') spawn('telegraph', { x, z, shape: 'line', yaw, length: m.range, width: laneW(M), dur });
  else if (m.shape === 'circle' || m.shape === 'ring') spawn('telegraph', { x, z, shape: 'circle', radius: m.range, dur });
  else if (m.shape === 'target') spawn('telegraph', { x: M.tx, z: M.tz, shape: 'circle', radius: big ? 3 : 2, dur });
  else if (m.shape === 'leap') { if (tgt) { const l = Math.min(d, 4); M.tx = x + Math.sin(yaw) * l; M.tz = z + Math.cos(yaw) * l; } spawn('telegraph', { x: M.tx, z: M.tz, shape: 'circle', radius: m.range, dur }); }
  else if (m.shape === 'rain') {
    if (M.k.id === 'christcrane') {
      if (tgt) for (const [dx,dz] of [[0,0],[6,0],[-6,0],[0,6],[0,-6]]) M.spots.push({x:M.tx+dx,z:M.tz+dz});
      for (const q of M.spots) spawn('telegraph',{x:q.x,z:q.z-2.5,shape:'line',yaw:0,length:5,width:5,dur});
      return;
    }
    // Five points fit the existing wire format. Leave walkable gaps between
    // impacts. Only the lead chooses positions, including the aimed centre.
    if (M.k.signatures) {
      if (tgt) for (let i=0;i<5;i++) {
        const turn = M.k.id==='reaper' ? Math.PI/4 : M.k.id==='pyredrake' ? Math.PI/8 : 0;
        const a = yaw + turn + i*Math.PI/2;
        const r = i===0 ? 0 : M.k.id==='lich' ? 8 : 6.5;
        M.spots.push({x:M.tx+Math.sin(a)*r,z:M.tz+Math.cos(a)*r});
      }
      for (const q of M.spots) spawn('telegraph',{x:q.x,z:q.z,shape:'circle',radius:2.5,dur});
      return;
    }
    for (const q of M.spots) spawn('telegraph', { x: q.x, z: q.z, shape: 'circle', radius: 2.5, dur });
    const n = big ? 5 : 3;
    for (let i = 0; tgt && i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = i === 0 ? 0 : 2.5 + Math.random() * 5;
      const sx = tgt.x + Math.cos(a) * r, sz = tgt.z + Math.sin(a) * r;
      M.spots.push({ x: sx, z: sz }); spawn('telegraph', { x: sx, z: sz, shape: 'circle', radius: 2.5, dur });
    }
  }
}
function strike(M) {
  const m = M.k.moves[M.move], e = M.e, yaw = M.yaw, cb = G.sys.combat, big = M.k.big;
  if (!cb) return;
  if (M.rig.bells || M.rig.bat) G.sys.audio?.play?.('clock:slam', { x: M.x, z: M.z });
  if (creator(M) && M.move==='legion' && Math.hypot(G.player.pos.x-M.x,G.player.pos.z-M.z)<62) legion(M);
  const o = { dmg: m.dmg, lethal:!!m.lethal, element: M.k.element || 'none', knock: big ? 7 : 4, heavy: big, kind: m.kind };
  const y = e.y;
  if (M.k.signatures && M.stage && (M.move==='quake' || M.move==='dive' || M.move==='rush')) {
    const land = M.move==='dive';
    epic.impact(land?M.tx:M.x,land?M.tz:M.z,{color:lightOf(M),power:land ? .78 : .48,r:land?3:5,crack:M.move==='quake'});
  }
  if (m.shape === 'arc') cb.enemyAttack(e, { type: 'arc', x: M.x, z: M.z, yaw, range: m.range, arc: 1.6 }, o);
  else if (m.shape === 'line') {
    cb.enemyAttack(e, { type: 'line', x: M.sx, z: M.sz, yaw, length: m.range, width: laneW(M) }, o);
    if (m.kind === 'beam') spawn('beam', { x: M.x, y: y + M.k.stats.height * 0.8, z: M.z, yaw, length: m.range, radius: 0.8, dur: 0.35 });
    else if (m.kind === 'shoot') spawn('elemBurst', { x: M.x + Math.sin(yaw) * m.range * 0.6, y: y + 0.8, z: M.z + Math.cos(yaw) * m.range * 0.6, element: 'none', radius: 0.8 });
    else spawn('dust', { x: M.x, z: M.z, radius: big ? 3 : 1 });
  } else if (m.shape === 'circle') {
    cb.enemyAttack(e, { type: 'circle', x: M.x, z: M.z, radius: m.range }, { ...o, grounded: m.kind === 'nova' });
    if (m.kind === 'explode') spawn('elemBurst', { x: M.x, y: y + 1, z: M.z, element: 'none', radius: m.range });
    else spawn('ring', { x: M.x, z: M.z, radius: m.range, speed: 18, dur: 0.4, width: 1.2 });
    if (big) shake(0.25, 0.3);
  } else if (m.shape === 'ring') {
    cb.enemyAttack(e, { type: 'circle', x: M.x, z: M.z, radius: m.range }, { ...o, grounded: true });
    spawn('ring', { x: M.x, z: M.z, radius: m.range, speed: 14, dur: 0.6, width: 2 }); shake(0.3, 0.4);
  } else if (m.shape === 'target' || m.shape === 'leap') {
    const r = m.shape === 'leap' ? m.range : (big ? 3 : 2);
    cb.enemyAttack(e, { type: 'circle', x: M.tx, z: M.tz, radius: r }, o);
    spawn('elemBurst', { x: M.tx, y: ground(M.tx, M.tz) + 0.5, z: M.tz, element: o.element, radius: r });
  } else if (m.shape === 'rain') {
    for (const s of M.spots) { cb.enemyAttack(e, M.k.id === 'christcrane'
      ? { type:'line', x:s.x, z:s.z-2.5, yaw:0, length:5, width:5 }
      : { type:'circle', x:s.x, z:s.z, radius:2.5 }, o); spawn('pillar', { x: s.x, y: ground(s.x, s.z), z: s.z, radius: 1.2, height: 3, dur: 0.4 }); }
  }
}
function stagger(M, sec) { M.phase = 'stagger'; M.t = 0; M.stunFor = sec; M.move = null; if (M.e) { M.e._atk = null; M.e.state = 'stagger'; } }

function onHit(p) {
  if (!p || p.target !== 'enemy' || !(p.amount > 0)) return;
  const M = byEnemy(p.enemy);
  if (!M || M.gone) return;
  M.helped = true;
  if (M.phase === 'calm') wake(M);
  // A centred melee impact has no direction. Use the attacker's side for those hits.
  const impact = Number.isFinite(p.x) && Number.isFinite(p.z) && Math.hypot(p.x - M.e.x, p.z - M.e.z) > 0.001;
  const hx = impact ? p.x : G.player.pos.x, hz = impact ? p.z : G.player.pos.z;
  const fx = Math.sin(M.yaw), fz = Math.cos(M.yaw), dx = hx - M.x, dz = hz - M.z, l = Math.hypot(dx, dz) || 1;
  const dot = (dx * fx + dz * fz) / l, high = G.player.pos.y > M.e.y + M.k.stats.height * 0.75;
  const when = M.k.weak.when;
  const open = creator(M) ? false : shells[M.k.id] ? !M.broke : when === 'behind' ? (dot < -0.35 || high)
    : when === 'above' ? high
    : when === 'low' ? (M.phase === 'recover' || M.phase === 'stagger')
    : when === 'front' ? (M.phase === 'stagger' && dot > 0.3) : false;
  if (M.S) {
    const rule=requirement(M.k.id);
    const route=rule ? damageRoute(rule,weaponTypeOf(p.heroId),p.kind,p.element) : '';
    if (!rule || route) M.S.hit(creator(M) ? Math.min(p.amount,M.acceptedDamage) : p.amount, open, route);
  }
  M.jolt = 0.22;
  if (open) { M.flash = 0.25; hurtWeak(M, p.amount); }
}
/** Only the lead's game says when it breaks; the others hear it. */
function hurtWeak(M, d) { if (M.broke) return; M.weakHp -= d; if (M.weakHp <= 0 && leads(M)) breakWeak(M); }
function mend(M) { M.warnedDive=false; M.stage=0; M.hintUntil=0; M.broke = false; M.weakHp = M.weakMax; M.perfect = 0; M.helped = false; M.rig.weak.scale.setScalar(1); if (M.e) M.e.defense = enemyStats(M.def, M.def.level).def; }
function breakWeak(M) {
  M.broke = true; M.weakHp = 0;
  M.rig.weak.scale.setScalar(0.55);
  if (M.e) M.e.defense = Math.round(M.e.defense * 0.75);
  stagger(M, M.k.big ? 3 : 2.2);
  spawn('elemBurst', { x: M.x, y: (M.e ? M.e.y : 0) + M.k.stats.height, z: M.z, element: 'none', radius: M.k.big ? 3 : 1.5 });
  shake(M.k.big ? 0.4 : 0.15, 0.4);
  emit('toast', { text: 'You hit its ' + M.k.weak.part + '! The ' + M.k.name + ' reels.', kind: 'good', icon: 'boss' });
}
function onParry(p) {
  if (!p) return;
  const M = byEnemy(p.enemy);
  if (!M || M.gone) return;
  M.helped = true;
  if (p.perfect) M.perfect++;
  if (armored(M) && p.perfect) {
    if (leads(M)) crack(M,true); else M.S.poke(POKE.PARRY,1);
    return;
  }
  if (!leads(M)) M.S.poke(POKE.PARRY, p.perfect ? 1 : 0);
  // a parried blow leaves it dizzy for a moment: the time to go for its weak point
  if (M.phase === 'windup' || M.phase === 'active') stagger(M, (M.k.big ? 1.2 : 1.6) + (p.perfect ? 0.6 : 0));
}

/** paid: in a shared world the server says who helped with a big one; otherwise it is worked out here. */
function die(M, paid) {
  M.phase = 'dead'; M.deadT = 0; M.puffed = false; M.gone = true; M.diedAt = G.time.now;
  if (M.e) { M.e.alive = false; M.e.hp = 0; M.e._atk = null; }
  if (M.k.big) shake(0.4, 0.6);
  const near = Math.hypot(G.player.pos.x - M.x, G.player.pos.z - M.z) < HELP_NEAR;
  bossBar(null, M.def, false);
  if (paid === undefined ? !M.helped && !near : !paid) return;
  const mats = M.k.mats;
  const rare = M.broke || (M.k.big && M.perfect >= 3);
  const size = M.k.boss ? 'boss' : M.k.big ? 'strong' : 'small';
  const items = burst({ size, common: mats[0].id, second: mats[1].id, rare: mats[2].id }, (paid && M.S && M.S.seed) || anySeed(), rare);
  emit('drop:spawn', { x: M.x, y: Math.max(heightAt(M.x, M.z), 0), z: M.z, glint: 0, starseeds: 0, items });
  const prize = items.find(it => it.ref === mats[2].id);
  const hint = prize ? 'It left ' + mats[2].name + ' ×' + prize.count + '!' : 'Break ' + M.k.weak.text + ' for a better chance at ' + mats[2].name + '.';
  emit('toast', { text: M.k.name + ' gives up and scampers off. ' + hint, kind: 'good', icon: 'boss' });
  emit('monster:fallen', { id: M.k.id, big: M.k.big, broke: M.broke, helpers: M.helpers });
  emit('save:request', {});
}

function fight(M, dt, pd) {
  const k = M.k, e = M.e, h = homes[k.id];
  if (!e.alive) { die(M); return; }
  if (!leads(M)) { followStep(M, dt); return; }
  if (M.phase !== 'home' && huntNear(M)) goHome(M);
  if (M.phase === 'home') {
    const hd = Math.hypot(h.x + M.ox - M.x, h.z + M.oz - M.z);
    if (hd > 0.8) moveTo(M, h.x + M.ox, h.z + M.oz, k.stats.speed, dt, h.r + 30);
    if (!live(M)) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.2 * dt);
    if (hd <= 0.8 && (live(M) || e.hp >= e.maxHp)) { if (M.S) M.S.rest(); M.phase = 'calm'; setAct(M, 'graze'); mend(M); }
    return;
  }
  scaleForHelpers(M);
  const t = nearestFighter(M), leash = h.r + 25;
  if (!t || t.d > leash + 15 || Math.hypot(M.x - h.x, M.z - h.z) > leash + 5) { goHome(M); return; }
  if (M.phase === 'stagger') { if (M.t > M.stunFor) { M.phase = 'chase'; M.t = 0; e.state = 'chase'; } return; }
  if (e.staggerT > 0) { e.staggerT = 0; stagger(M, 1.4); return; }
  const m = M.move && k.moves[M.move];
  if (M.phase === 'chase') {
    M.yaw = turnTo(M.yaw, Math.atan2(t.q.x - M.x, t.q.z - M.z), 3 * dt);
    const reach = k.big ? 7 : 3;
    if (pairStep(M)===0 || M.t > (k.big ? 0.9 - (M.stage||0)*.17 : 0.7) && (t.d < reach || M.t > 2.4 || stage(M)>(M.stage||0))) { begin(M, pick(M, t.d), t.q); return; }
    if (t.d > reach - 1) moveTo(M, t.q.x, t.q.z, k.stats.speed*(1+.14*(M.stage||0)), dt, leash);
  } else swing(M, m, dt);
}
/** A blow from its warning to its end. It never turns once the warning lies on the ground: what is marked is what is hit. */
function swing(M, m, dt) {
  const e = M.e, k = M.k, leash = homes[k.id].r + 25;
  if (M.phase === 'windup') {
    if (k.signatures && M.stage && Math.hypot(M.x-G.player.pos.x,M.z-G.player.pos.z)<65) {
      const u = Math.min(1,M.t/m.windup);
      epic.glow('charge:'+k.id,M.x,e.y+k.stats.height*.55,M.z,u*u,{r:2+2*u,color:lightOf(M)});
    }
    if (M.t >= m.windup) { M.phase = 'active'; M.t = 0; e.state = 'active'; e.stateT = 0; if (m.shape !== 'leap' && m.kind !== 'swoop' && m.kind !== 'lunge') strike(M); }
  } else if (M.phase === 'active') {
    if (m.kind === 'lunge') moveTo(M, M.x + Math.sin(M.yaw) * 30, M.z + Math.cos(M.yaw) * 30, m.range / m.active, dt, leash);
    else if (m.shape === 'leap' || m.kind === 'swoop') moveTo(M, M.tx, M.tz, Math.hypot(M.tx - M.x, M.tz - M.z) / Math.max(0.05, m.active - M.t) + 1, dt, leash);
    if (M.t >= m.active) {
      if (m.kind === 'lunge' || m.shape === 'leap' || m.kind === 'swoop') strike(M);    // lands at the end of the rush
      M.phase = 'recover'; M.t = 0; e.state = 'recover'; e._atk = null;
      if (pairStep(M)===1 && Math.hypot(M.x-G.player.pos.x,M.z-G.player.pos.z)<45)
        emit('toast',{text:k.name+' exhausted · strike the '+k.weak.part,kind:'good'});
    }
  } else if (M.phase === 'recover') {
    if (M.t >= recovery(M,m)) { M.phase = 'chase'; M.t = 0; e.state = 'chase'; }
  }
}

// ---------------------------------------------------------------- moving ------------------------------------------------
function turnTo(a, b, k) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + Math.max(-k, Math.min(k, d)); }
function moveTo(M, x, z, sp, dt, leash) {
  const dx = x - M.x, dz = z - M.z, l = Math.hypot(dx, dz);
  if (l < 0.05) return;
  const s = Math.min(l, sp * dt), h = homes[M.k.id];
  let nx = M.x + dx / l * s, nz = M.z + dz / l * s;
  const hd = Math.hypot(nx - h.x, nz - h.z);
  if (hd > leash) { nx = h.x + (nx - h.x) / hd * leash; nz = h.z + (nz - h.z) / hd * leash; }
  if (heightAt(nx, nz) < (M.k.wades ? -1.2 : -0.3)) return;
  const r = resolveCircle(nx, nz, M.k.stats.radius, out);
  if (r && r.hit) { nx = r.x; nz = r.z; }
  M.moved += Math.hypot(nx - M.x, nz - M.z);
  M.x = nx; M.z = nz;
  if (M.phase !== 'active' && M.phase !== 'windup') M.yaw = turnTo(M.yaw, Math.atan2(dx, dz), (M.act === 'flee' ? 8 : 4) * dt);
}

/** Pushed or thrown by a blow (src/worlds/dwamptopia/battles/push/): not into deep water, up a cliff, through a wall or far from its home. */
function shoved(M, dt) {
  const e = M.e, k = M.k, h = homes[k.id];
  e.x = M.x; e.z = M.z;
  push.slide(e, dt, (x, z) => heightAt(x, z) > (k.wades ? -1.2 : -0.3) && Math.abs(heightAt(x, z) - heightAt(e.x, e.z)) < 0.6 && (Math.hypot(x - h.x, z - h.z) < h.r + 40),
    (x, z) => { const r = resolveCircle(x, z, k.stats.radius, out); return r && r.hit ? r : { x, z }; });
  M.x = e.x; M.z = e.z;
  push.fly(e, dt);
}

// ---------------------------------------------------------------- drawing -----------------------------------------------
/** Beaten: it plops flat, springs up with its eyes shut, and is off in a twirl and a puff. */
function farewell(M, y) {
  const r = M.rig.root, t = M.deadT, big = M.k.big ? 1.6 : 1, a = t / big, plop = Math.min(1, a / 0.18), up = Math.max(0, Math.min(1, (a - 0.45) / 0.75));
  const squash = a < 0.45 ? 1 - 0.45 * Math.sin(plop * Math.PI / 2) : 0.55 + 0.75 * Math.min(1, (a - 0.45) / 0.15), k = up < 0.35 ? 1 : Math.max(0.001, 1 - (up - 0.35) / 0.65);
  r.scale.set((1 + (1 - squash) * 0.6) * k, squash * k, (1 + (1 - squash) * 0.6) * k);
  r.position.y = y + Math.sin(up * Math.PI * 0.8) * (M.k.big ? 3.2 : 1.5); r.rotation.y = M.yaw + up * up * 14;
  for (const l of r.userData.eyes || []) l.scale.y = 0.08;
  if (up >= 1 && !M.puffed) { M.puffed = true; spawn('elemBurst', { x: M.x, y: r.position.y, z: M.z, element: 'none', radius: M.k.big ? 2.6 : 1.2 }); }
  if (up >= 1) r.visible = false;
}
function pose(M, dt, pd) {
  const rig = M.rig, k = M.k, see = k.big ? SEE_BIG : SEE_SMALL;
  rig.root.visible = pd < see && !(M.gone && M.deadT > 3.5);
  if (!rig.root.visible) return;
  const y = ground(M.x, M.z) + ((M.e && M.e._airY) || 0);
  rig.root.position.set(M.x, y, M.z);
  rig.root.rotation.set(0, M.yaw, 0);
  rig.root.scale.set(1, 1, 1);
  if (M.phase === 'dead') { farewell(M, y); return; }
  if (pd > ANIM_NEAR && M.phase === 'calm') return;            // far: stand still, no limb work
  const walking = M.moved > 0.002;
  M.breath += dt * (walking ? 9 : M.act === 'sleep' ? 1 : 2.5);
  const m = M.move && k.moves[M.move];
  const w = M.phase === 'windup' && m ? Math.min(1, M.t / m.windup) : 0;
  if (rig.mantlePose) {
    const strike = M.phase === 'active' && m ? Math.sin(Math.PI*Math.min(1,M.t/Math.max(.01,m.active || .2))) : 0;
    rig.mantlePose(dt,G.time.now,w,M.stage||0,strike,M.phase==='stagger');
  }
  if (rig.dragonPose) rig.dragonPose({dt,phase:M.stage||0,down:M.phase==='stagger',windup:w,time:G.time.now});
  if (rig.creatorPose) rig.creatorPose({dt,phase:M.stage||0,armored:armored(M),down:M.phase==='stagger',windup:w,time:G.time.now});
  if (rig.bat) {
    const beat = Math.min(2, Math.floor(w * 3));
    if (M.phase === 'windup' && beat !== M.chime) {
      M.chime = beat;
      G.sys.audio?.play?.('clock:tap', {x:M.x,z:M.z,pitch:0.74+beat*0.07});
    }
    const strike = M.phase === 'active' && m ? Math.min(1,M.t/m.active) : 0;
    const sweep = M.phase === 'active' ? 1 - strike : w*w;
    const stride = walking ? 0.28*Math.sin(M.breath) : 0;
    rig.arms[0].rotation.x = -0.07 - 1.41*sweep + 0.15*stride;
    rig.arms[1].rotation.x = -0.14 + stride + 0.66*sweep;
    rig.bat.rotation.x = -0.58 - 1.12*sweep + Math.sin(strike*Math.PI)*1.42;
    rig.bat.rotation.z = -0.38 + 0.32*sweep;
    rig.grin.scale.y = 1 + 0.56*w;
    rig.body.rotation.y = -0.46*sweep + 0.62*Math.sin(strike*Math.PI);
  }
  if (k.id === 'christcrane') {
    rig.body.rotation.x = M.phase === 'recover' && m ? 0.32*Math.sin(Math.min(1,M.t/recovery(M,m))*Math.PI) : -w*0.13;
    rig.weak.rotation.y = M.breath*0.15;
    rig.tell.rotation.y = w*Math.PI;
  }
  if (rig.bells) {
    // Use combat time so interrupts cancel the count-in and shared attacks stay in sync.
    const beat = Math.min(2, Math.floor(w * 3));
    if (M.phase === 'windup' && M.chime !== beat) {
      M.chime = beat;
      G.sys.audio?.play?.('clock:tap', { x: M.x, z: M.z, pitch: 0.9 + beat * 0.12, vol: 0.7 });
    }
    for (let i = 0; i < 3; i++) {
      const u = Math.min(1, Math.max(0, w * 3 - i));
      rig.bells[i].rotation.x = 0.1 * Math.sin(M.breath + i) - 1.2 * Math.sin(u * Math.PI);
    }
    rig.hands.rotation.z = w ? (M.move === 'tick' ? 1 : M.move === 'alarm' ? -1 : 0) : -M.breath * 0.4;
    rig.arm.rotation.z = w ? 0 : 1.8;
    // Three increasingly high lifts, then a firm downbeat and a springy rebound.
    const striking = M.phase === 'active' && m;
    const rebound = striking ? Math.min(1, M.t / m.active) : 0;
    const lift = Math.sin((w * 3 - beat) * Math.PI);
    const idle = 1.17 + 0.08 * Math.sin(M.breath);
    rig.mallet.rotation.z = M.phase === 'windup' ? -(0.34 * (1 - w) + (0.73 + beat * 0.36) * lift)
      : striking ? -idle * Math.sin(rebound * Math.PI / 2) : -idle;
    const thump = striking ? Math.sin(rebound * Math.PI * 3) * (1 - rebound) : 0;
    rig.drum.scale.y = 1 - 0.14 * thump;
    rig.grin.scale.set(1 - 0.25 * w, 1 + 0.65 * lift + (striking ? 0.85 * (1 - rebound) : 0), 1);
    rig.weak.rotation.z = M.breath * 0.23;
  }
  // soft all over: it breathes, gathers itself before a blow, stretches into it and gives way when it is hit
  const gather = w * w * (3 - 2 * w), hit = Math.max(0, M.jolt || 0) / 0.22, hop = walking ? Math.abs(Math.sin(M.breath)) : 0.5;
  const q = 0.018 * Math.sin(M.breath) + (walking ? (hop - 0.5) * 0.07 : 0) - 0.15 * gather + (M.phase === 'active' && m ? 0.16 * Math.sin(Math.min(1, M.t / m.active) * Math.PI) : 0) - 0.12 * hit + (gather > 0.85 ? 0.012 * Math.sin(M.t * 60) : 0);
  rig.root.scale.set(1 - q * 0.55, 1 + q, 1 - q * 0.55);
  const lids = rig.root.userData.eyes, shut = M.act === 'sleep' && M.phase === 'calm' ? 0.93 : M.phase === 'stagger' ? 0.6 : (M.breath + M.idx * 3) % 9 < 0.3 ? 0.9 : gather * 0.35;
  if (lids) for (const l of lids) l.scale.y = 1 - shut;
  // the warning sign: its tell part swells and glows through the windup
  const base = rig.tellMat.userData.base !== undefined ? rig.tellMat.userData.base : (rig.tellMat.userData.base = rig.tellMat.emissiveIntensity);
  rig.tellMat.emissiveIntensity = base + w * 1.6 + (M.act === 'warn' ? 0.6 + 0.4 * Math.sin(M.breath * 6) : 0);
  if (!M.broke || rig.tell !== rig.weak) rig.tell.scale.setScalar(1 + 0.35 * w);
  if (M.jolt > 0) M.jolt -= dt;
  if (M.flash > 0) { M.flash -= dt; rig.weak.scale.setScalar((M.broke ? 0.55 : 1) * (1 + 0.2 * M.flash / 0.25)); }
  // legs and hops
  for (let i = 0; i < rig.legs.length; i++) rig.legs[i].rotation.x = walking ? Math.sin(M.breath + i * (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.5 : 0;
  if (!k.big && walking && (M.act === 'flee' || M.act === 'pounce' || M.phase === 'chase')) rig.root.position.y += Math.abs(Math.sin(M.breath * 0.8)) * 0.35;
  if (rig.tail) rig.tail.rotation.y = Math.sin(M.breath * 0.7) * 0.25;
  rig.head.rotation.x = 0;
  // moods
  if (M.act === 'sleep' && M.phase === 'calm') {
    rig.root.scale.set(1.06, 0.8 + 0.03 * Math.sin(M.breath), 1.06);
    rig.head.rotation.x = 0.4;
    if (k.id === 'conebrisk') rig.head.scale.setScalar(0.01); else if (rig.head.scale.x < 1) rig.head.scale.setScalar(1);
  } else if (rig.head.scale.x < 1) rig.head.scale.setScalar(1);
  if (M.act === 'squabble') rig.root.position.y += Math.abs(Math.sin(M.actT * 7)) * (k.big ? 0.25 : 0.4);
  if (M.act === 'warn') rig.root.position.y += Math.abs(Math.sin(M.actT * 9)) * (k.big ? 0.1 : 0.2);
  if (M.act === 'graze' && !walking && M.phase === 'calm') rig.head.rotation.x = 0.35 + 0.1 * Math.sin(M.breath);
  if (rig.ears) for (const ear of rig.ears) ear.rotation.x = (M.move === 'kick' && w > 0) ? -1.3 * w : M.act === 'warn' ? 0.3 : 0;
  if (rig.cheeks) for (const c of rig.cheeks) c.scale.setScalar(M.move === 'tongue' && w > 0 ? 1 + 1.2 * w : 1);
  if (rig.neck) rig.neck.rotation.x = M.move === 'stab' ? (M.phase === 'windup' ? -0.5 * w : M.phase === 'active' ? 0.7 : M.phase === 'recover' ? 0.5 : 0) : (M.act === 'graze' && !walking ? 0.6 : 0);
  if (M.phase === 'windup' && m && m.kind === 'lunge') rig.root.rotation.x = -0.08 * w;
  if (M.phase === 'active' && m && m.kind === 'spin') rig.root.rotation.y = M.yaw + M.t / m.active * Math.PI * 2;
  if ((M.phase === 'active' && m && (m.shape === 'leap' || m.kind === 'swoop'))) rig.root.position.y += Math.sin(Math.min(1, M.t / m.active) * Math.PI) * (M.move==='dive'?6:k.big?3:1.4);
  if (M.phase === 'stagger') rig.root.rotation.z = Math.sin(M.t * 10) * 0.08;
}

// ---------------------------------------------------------------- frame -------------------------------------------------
function tick(M, dt) {
  // Registering for room leadership also waits until this client can draw the encounter.
  if (!M.rig) return;
  const p = G.player.pos, pd = Math.hypot(p.x - M.x, p.z - M.z);
  if (M.guards && (M.gone || M.phase==='home' || M.phase==='calm' || G.time.now>M.until || pd>74)) dismiss(M);
  if (M.phase==='calm') { M.stage=0; M.cracks=0; M.warnedDive=false; }
  M.moved = 0;
  if (M.S) M.S.tick(inReach('mon_' + M.k.id, p.x, p.z));
  if (M.S && M.S.asking) return;                             // the room is about to say how it stands
  if (live(M) && M.S.gone !== M.gone) {                      // the room knows best: it fell before I came, or it is back
    if (M.S.gone) { M.gone = true; M.phase = 'dead'; M.deadT = 99; M.diedAt = G.time.now; release(M); } else if (M.deadT > 6) { M.gone = false; M.phase = 'calm'; setAct(M, 'graze'); mend(M); placeAtHome(M); M.rig.root.rotation.set(0, 0, 0); }
  }
  if (M.gone) {
    M.deadT += dt;
    if (M.e && M.deadT > 3.5) release(M);
    if (!live(M) && G.time.now - M.diedAt > RETURN_S && pd > 100) { M.gone = false; M.phase = 'calm'; setAct(M, 'graze'); M.broke = false; M.perfect = 0; M.helped = false; M.rig.weak.scale.setScalar(1); M.rig.root.rotation.set(0, 0, 0); placeAtHome(M); }
    pose(M, dt, pd);
    if (M.k.scale && M.rig.root.visible) M.rig.root.scale.multiplyScalar(M.k.scale);
    return;
  }
  const busy = M.phase !== 'calm';
  if (!busy && pd > DROP_FAR) { if (M.e) release(M); M.rig.root.visible = false; return; }
  if (!M.e) { if (pd < SIM_NEAR && G.mode === 'play' && G.sys.enemies) adopt(M); else { M.rig.root.visible = false; return; } }
  if (M.e?.statuses?.slow?.t > 0 && leads(M)) dt *= 1 - Math.min(.5, M.e.statuses.slow.power);
  M.t += dt;
  if (M.phase === 'calm') {
    calm(M, dt, pd);
    if (M.e && M.e.hp < M.e.maxHp && M.e.alive && M.phase === 'calm') wake(M);       // something hurt it
    if (M.e && !M.e.alive) die(M);
  } else fight(M, dt, pd);
  if (M.e && !M.gone && !M.k.big) shoved(M, dt);
  if (live(M) && !M.gone && M.e) { if (leads(M)) tellAll(M); }
  if (M.S && M.e && !M.gone) bossBar(M.e, M.def, M.phase !== 'calm' && M.phase !== 'home' && pd < 60, M.stage||0);
  const e = M.e;
  if (e && !e.removed) { e.x = M.x; e.z = M.z; e.y = ground(M.x, M.z) + (e._airY || 0); if (M.move==='dive' && M.phase==='active') e.y += 6*Math.sin(Math.min(1,M.t/M.k.moves.dive.active)*Math.PI); e.yaw = M.yaw; e.stateT += dt; if (M.phase === 'calm') e.state = M.act === 'sleep' ? 'sleep' : 'idle'; }
  pose(M, dt, pd);
  if (M.k.scale && M.rig.root.visible) M.rig.root.scale.multiplyScalar(M.k.scale);
}

// ---------------------------------------------------------------- public ------------------------------------------------
/** For hunts and the map: { id, name, region, home: { x, z }, big } for every kind. */
export function list() {
  return MONSTER_IDS.map((id) => { const k = MONSTERS[id], h = homes[id] || k.home; return { id, name: k.name, region: k.region, home: { x: h.x, z: h.z }, big: k.big }; });
}
/** A card's worth of words about one kind: its look, habits, warning signs and weak point. */
export function card(id) {
  const k = MONSTERS[id];
  if (!k) return null;
  return { name: k.name, danger: dangerWord(k.danger), big: k.big, look: k.look, habits: k.habits, warn: k.warn, weak: k.weak.text,
    tells: Object.keys(k.moves).map((n) => ({ move: n, kind: k.moves[n].kind, tell: k.moves[n].tell })), mats: k.mats.map((m) => m.name) };
}
/** The big ones on the map, in the same form as world foes (worldboss/index.js draws them with its own). */
export function mapHtml(mk, icon) {
  return mons.filter((M) => M.k.big).map((M) => mk(homes[M.k.id].x, homes[M.k.id].z, 'mk-boss' + (M.gone ? ' done' : ''), icon('boss', M.gone ? '#b9b4c8' : '#e8a23a'), 'wb:mon_' + M.k.id,
    M.k.name + ' (' + dangerWord(M.k.danger) + ', ' + word(M) + ')')).join('');
}
const word = (M) => (M.gone ? 'gone for now' : M.phase !== 'calm' ? 'fighting' : M.act === 'sleep' ? 'asleep' : 'about');
export function mapCard(id) {
  const M = mons.find((q) => q.k.id === id); if (!M || !M.k.big) return '';
  const k = M.k;
  return '<div class="q-type">' + (k.boss ? 'World boss' : 'Wild monster') + ' · ' + dangerWord(k.danger) + '</div><div class="q-name">' + k.name + '</div><p class="flavour">' + k.look + '</p>' +
    '<p>By day it ' + k.habits.day + '. At night it ' + k.habits.night + '.</p>' +
    '<p>' + Object.values(k.moves).map((m) => { const s = m.tell.charAt(0).toUpperCase() + m.tell.slice(1); return s + ': ' + ({ parry: 'parry or dash', dodge: 'dash away', jump: 'jump' })[(ANSWER[m.kind] || 'dodge')] + '.'; }).join(' ') + '</p>' +
    '<p>Its weak point is ' + k.weak.text + '. It leaves ' + k.mats[0].name + ' and ' + k.mats[1].name + ', and ' + k.mats[2].name + '.</p>' +
    (k.boss ? '<p>Break the weak point or land three perfect parries for an extra rare drop.</p>' : '');
}
export const info = () => mons.map((M) => ({ id: M.k.id, x: Math.round(M.x), z: Math.round(M.z), phase: M.phase, act: M.act, gone: M.gone, broke: M.broke, hp: M.e ? M.e.hp : 0, maxHp: M.e ? M.e.maxHp : 0 }));
/** Testing (Try things panel or console): bring a kind's whole home next to you, wake one, make a squabble. */
export const debug = {
  bring(id) {
    const k = MONSTERS[id]; if (!k) return 'unknown monster';
    if (k.big && G.sys.net && G.sys.net.live) return 'in a shared world the big ones stay where everybody can find them';
    const p = G.player.pos, yaw = G.player.yaw || 0, d = k.big ? 22 : 14;
    const h = homes[id]; h.x = p.x + Math.sin(yaw) * d; h.z = p.z + Math.cos(yaw) * d; h.fixed = false;
    for (const M of mons) if (M.k === k) { release(M); M.gone = false; M.phase = 'calm'; setAct(M, 'graze'); M.broke = false; M.rig?.weak.scale.setScalar(1); M.rig?.root.rotation.set(0, 0, 0); }
    fixHome(k);
    return k.name + ' brought near you';
  },
  wake(id) { for (const M of mons) if (M.k.id === id && M.e) { wake(M); return true; } return false; },
  squabble(id) { if (id in squabbleT) squabbleT[id] = 0; },
  hurt(id, f) { for (const M of mons) if (M.k.id === id && M.e) M.e.hp = Math.max(1, Math.round(M.e.maxHp * f)); },
};

export function init(ctx) {
  scene = ctx.scene;
  registerItems();
  for (const id of MONSTER_IDS) {
    const k = MONSTERS[id];
    DEFS[id] = makeDef(k);
    homes[id] = { x: k.home.x, z: k.home.z, r: k.home.r, fixed: false, nest: null };
    if (k.big && k.rival) squabbleT[id] = 20 + Math.random() * 30;
    for (let i = 0; i < k.count; i++) mons.push(create(k, i));
  }
  for (const event of ['game:start','party:wiped','player:teleport']) on(event,()=>{for(const M of mons) if(M.guards) dismiss(M);});
  on('hit', onHit);
  on('defence:parry', onParry);
  on('enemy:despawn', (p) => { const M = p && byEnemy(p.enemy); if (M) M.e = null; });
  on('game:start', () => {
    for (const M of mons) {
      release(M);
      M.artFailed = false;
      M.gone = false;
      M.phase = 'calm';
      M.far = null;
      if (M.rig) { M.rig.root.visible = false; mend(M); }
      setAct(M, 'graze');
      placeAtHome(M);
    }
    for (const h of Object.values(homes)) {
      h.artFailed = false;
      if (h.nest) h.nest.visible = false;
    }
  });
}

// Keep the full roster and room state available to the map. Build one nearby
// model per frame, before adoption, so no invisible enemy can damage a player.
// This also avoids building distant bosses while the geographic world is live.
function prepareNearby(p, nestId) {
  let next, distance = SIM_NEAR;
  for (const M of mons) {
    if (M.rig || M.artFailed) continue;
    const d = Math.hypot(p.x - M.x, p.z - M.z);
    if (d < distance) { next = M; distance = d; }
  }
  if (!next && !nestId) return;
  const k = next?.k || MONSTERS[nestId];
  const h = homes[k.id];
  try {
    if (next) {
      const rig = dressBoss(build(k.base || k.id), k.id);
      scene.add(rig.root);
      next.rig = rig;
    } else {
      const model = nest(k.base || k.id);
      model.position.set(h.x, ground(h.x, h.z), h.z);
      scene.add(model);
      h.nest = model;
    }
  } catch (error) {
    // A broken model should not monopolize the queue or block world entry.
    (next || h).artFailed = true;
    console.error('[monsters] Could not build', k.id, next ? 'body' : 'nest', error);
  }
}

export function update(dt) {
  if (!(dt > 0) || !scene || !G.player || !G.time) return;
  warnToastT -= dt;
  const p = G.player.pos;
  let nearestNest, nestDistance = Infinity;
  for (const id of MONSTER_IDS) {
    const h = homes[id], d = Math.hypot(p.x - h.x, p.z - h.z);
    if (!h.fixed && d < SIM_NEAR + 40) fixHome(MONSTERS[id]);
    const visible = h.fixed && d < (MONSTERS[id].big ? SEE_BIG : SEE_SMALL);
    if (h.nest) h.nest.visible = visible;
    else if (visible && !h.artFailed && d < nestDistance) { nearestNest = id; nestDistance = d; }
  }
  if (!G.sys.real && G.mode === 'play') prepareNearby(p, nearestNest);
  squabbles(dt);
  for (const M of mons) tick(M, dt);
}

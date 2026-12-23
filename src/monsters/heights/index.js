// =============================================================================
// monsters/heights/index.js — how the monsters of the heights live and fight. Bodies: look.js. Numbers: kinds.js. Voices: sound.js.
// Every one of them, small or great, is one shared foe (worldboss/share.js): in a shared world the server owns its health, says when it
// falls and pays everybody who helped. The game of one player nearby (the lead) decides its steps and blows; the others play the same
// blow against their own hero. Alone, this game is always the lead. What a warning marks on the ground is exactly what the blow hits.
// =============================================================================
import { G, on, emit, heightAt, enemyStats } from '../../core.js';
import { ITEMS } from '../../data.js';
import { spawn, kill, shake } from '../../fx.js';
import { resolveCircle } from '../../world.js';
import * as heroes from '../../net/heroes.js';
import { burst, anySeed } from '../../loot/table.js';
import { share, guardHp, inReach, bossBar, POKE } from '../../worldboss/share.js';
import { spring } from '../../worldboss/motion.js';
import { KINDS, KIND_IDS, MATS, lootRow, homeOf, foeId, leashOf } from './kinds.js';
import { BODY } from './look.js';
import { cry } from './sound.js';

const NEAR = 130, LET_GO = 160, SEE = { small: 105, big: 210 }, BACK_S = 150, WARN_S = 1.5, FALL_S = 1.7, JOLT = 0.5, FIRM_S = 5;
const PH = ['calm', 'chase', 'windup', 'active', 'recover', 'stagger', 'home', 'dead'], ACTS = ['roam', 'rest', 'warn', 'sleep'];
const { sin, cos, hypot, atan2, min, max, abs, PI } = Math;
const floor = (x, z) => max(heightAt(x, z), 0), wrap = (a) => atan2(sin(a), cos(a)), toward = (a, b, k) => a + max(-k, min(k, wrap(b - a)));
const all = [], out = { x: 0, z: 0, hit: false };
let scene = null, noteT = 0;

function make(k, i) {
  const h = homeOf(k, i), s = k.stats;
  const M = { k, i, h: { ...h, r: k.home.r }, x: h.x, z: h.z, yaw: Math.random() * 6, y: 0, up: k.hover[0], ph: 'calm', act: 'rest', actT: Math.random() * 3, t: 0, mv: null, last: null, tx: 0, tz: 0, sx: 0, sz: 0, spots: [], seq: 0, seen: -1,
    wx: h.x, wz: h.z, vx: 0, vz: 0, run: 0, hop: 0, turn: 0, b: Math.random() * 20, hit: 0, ouch: 0, broke: false, weak: 0, weakMax: 1, steady: 0, perfect: 0, helped: false, gone: false, deadT: 0, diedAt: 0, stunFor: 0, e: null, body: null, tele: [], far: null, told: '', toldAt: 0, voiceT: 4 + Math.random() * 8, pd: 1e9 };
  M.def = { id: 'hi_' + k.id, name: k.name, tag: k.big ? 'big monster' : 'monster', ai: 'external', external: true, element: 'none', level: k.danger, hp: s.hp, atk: s.atk, def: s.def, poise: s.poise, radius: s.radius, height: s.height, weight: s.weight, xp: 0, glint: k.big ? [40, 70] : [10, 18], resist: k.resist || {}, shield: null, attacks: [], drops: [] };
  M.S = share(foeId(k.id, i), {
    hp(hp, mx, d, by, weak, mine) { if (!M.e || M.gone) return; if (hp < M.e.hp && !mine) knock(M, M.x + sin(M.yaw), M.z + cos(M.yaw), false); M.e.maxHp = mx; M.e.hp = hp; if (weak && !mine) hurtWeak(M, d); },
    act(a) { M.far = a; follow(M); },
    poke(c, v) {
      if (!M.e || M.gone || !leads(M)) return;
      if (c === POKE.WAKE) wake(M); else if (c === POKE.STAGGER) M.e.staggerT = max(M.e.staggerT, 1); else if (c === POKE.PARRY && (M.ph === 'windup' || M.ph === 'active')) stagger(M, 1.3 + (v ? 0.5 : 0));
    },
    take() { M.seq = max(M.seq, M.seen); },
    fall() { if (!M.gone) fall(M, true); }, fell() { if (!M.gone) fall(M, false); },
  });
  return M;
}
const leads = (M) => M.S.lead;

// ---------------------------------------------------------------- the lead tells, the others follow -----------------------------------
function tell(M) {
  const sig = M.ph + M.seq + M.act + M.broke, soon = sig !== M.told, t = performance.now();
  if (!soon && t - M.toldAt < (M.ph === 'calm' ? 900 : 240)) return;              // two or three at once must fit the server's allowance
  M.told = sig; M.toldAt = t;
  const a = [M.x, M.z, M.yaw, PH.indexOf(M.ph), M.seq, Object.keys(M.k.moves).indexOf(M.mv), M.broke ? 1 : 0, ACTS.indexOf(M.act), M.tx, M.tz, M.stunFor];
  if (M.ph === 'windup') for (const q of M.spots) a.push(q.x, q.z);
  M.S.tell(a, true);
}
function follow(M) {
  if (!M.far || !M.e || M.gone || leads(M)) return;
  const [x, z, yaw, p, seq, mv, broke, act, tx, tz, stun] = M.far, ph = PH[p] || 'calm', names = Object.keys(M.k.moves);
  if (broke && !M.broke) breakWeak(M); else if (!broke && M.broke && ph === 'calm') mend(M);
  if (ph === 'windup' && seq !== M.seen) { M.seen = M.seq = seq; M.x = x; M.z = z; M.spots = []; for (let i = 11; i + 1 < M.far.length; i += 2) M.spots.push({ x: M.far[i], z: M.far[i + 1] }); begin(M, names[max(0, mv)] || names[0], null, { yaw, tx, tz }); return; }
  const busy = M.ph === 'windup' || M.ph === 'active' || (M.ph === 'recover' && ph !== 'chase');
  if (busy && (ph === 'windup' || ph === 'active' || ph === 'recover')) return;
  if (ph === 'calm' && M.act !== ACTS[act]) { M.act = ACTS[act] || 'rest'; M.actT = 0; if (M.act === 'warn') cry(M.k.id, 'warn', M.x, M.z); }
  if (ph === M.ph || ph === 'windup' || ph === 'active' || ph === 'dead') return;
  if (ph === 'stagger') { stagger(M, stun || 1.2); return; }
  phase(M, ph);
}
function followStep(M, dt) {
  if (M.e.staggerT > 0) { if (M.e.staggerT > JOLT && M.steady <= 0) { M.steady = 1; M.S.poke(POKE.STAGGER); } M.e.staggerT = 0; }
  if (M.ph === 'windup' || M.ph === 'active' || (M.ph === 'recover' && M.mv)) { swing(M, dt); return; }
  if (!M.far) return;
  const q = min(1, dt * 6), x = (M.far[0] - M.x) * q, z = (M.far[1] - M.z) * q; M.x += x; M.z += z; M.moved = hypot(x, z); M.yaw = toward(M.yaw, M.far[2], 5 * dt);
}

// ---------------------------------------------------------------- the enemy record ------------------------------------------------------
function adopt(M) {
  const es = enemyStats(M.def, M.def.level), d = M.def; M.y = floor(M.x, M.z);
  M.e = { id: 0, defId: d.id, def: d, name: d.name, tag: d.tag, level: d.level, elite: false, boss: false, external: true, x: M.x, y: M.y, z: M.z, yaw: M.yaw, radius: d.radius, height: d.height, weight: d.weight, hover: 0, hp: es.maxHp, maxHp: es.maxHp, atk: es.atk, defense: es.def, poise: d.poise, maxPoise: d.poise,
    shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, staggerT: 0, knockX: 0, knockZ: 0, hitFlash: 0, taunt: null, invuln: false, hidden: false, state: 'idle', stateT: 0, aggro: false, alive: true, removed: false, campId: null, group: 'monsters', spawnX: M.x, spawnZ: M.z, mesh: null, _cd: [], _atkI: 0, _an: {}, _monster: M.k.id };   // _cd, _atkI, _an: enemies.js calls off its blow when the hero travels
  M.weakMax = M.weak = Math.round(es.maxHp * (M.k.big ? 0.16 : 0.24));
  if (!M.body) { M.body = BODY[M.k.id](); scene.add(M.body.root); }
  guardHp(M.e, M.S); G.sys.enemies.adopt(M.e); follow(M);
}
function release(M) { hush(M); if (M.e && !M.e.removed && G.sys.enemies) G.sys.enemies.despawn(M.e); M.e = null; if (M.body) M.body.root.visible = false; }
const byEnemy = (e) => all.find((M) => M.e && M.e === e) || null;
function mend(M) { M.broke = false; M.weak = M.weakMax; M.perfect = 0; M.helped = false; if (M.e) M.e.defense = enemyStats(M.def, M.def.level).def; }
function reset(M) { M.gone = false; M.deadT = 0; M.x = M.h.x; M.z = M.h.z; M.up = M.k.hover[0]; phase(M, 'calm'); M.act = 'rest'; M.actT = 0; mend(M); }
function phase(M, ph) { M.ph = ph; M.t = 0; if (ph !== 'active' && ph !== 'recover') M.mv = ph === 'windup' ? M.mv : null; if (!M.e) return; M.e.aggro = ph === 'chase' || ph === 'windup' || ph === 'active' || ph === 'recover' || ph === 'stagger'; M.e.state = ph === 'calm' || ph === 'home' ? 'idle' : ph; M.e.stateT = 0; if (ph !== 'windup') M.e._atk = null; }

/** The nearest hero who can be fought: mine or a friend's. */
function nearest(M) {
  let q = null, d = 1e9; const look = (p) => { const l = hypot(p.x - M.x, p.z - M.z); if (l < d && abs(p.y - floor(p.x, p.z)) < 14) { d = l; q = p; } };
  if (G.player.state !== 'dead') look(G.player.pos);
  try { for (const f of heroes.all()) if (f && f.pos && !f.dead) look(f.pos); } catch { /* playing alone */ }
  return q ? { q, d } : null;
}

// ---------------------------------------------------------------- moving -----------------------------------------------------------------
/** One step towards a point, in the way this kind moves. */
function step(M, x, z, speed, dt, leash) {
  const dx = x - M.x, dz = z - M.z, l = hypot(dx, dz), g = M.k.gait; if (l < 0.1) return;
  const want = atan2(dx, dz); let a = want, v = speed;
  if (g === 'glide') { M.yaw = toward(M.yaw, want, (2.6 + 4 / max(1, l)) * dt); a = M.yaw; v = speed * (abs(wrap(want - a)) > 1.4 ? 0.55 : 1); }          // it cannot turn on the spot: it sweeps round
  else if (g === 'hop') { M.hop += dt * speed * 1.9; v = speed * 1.5 * abs(sin(M.hop)); }
  else if (g === 'drift') { a = want + sin(M.b * 1.3) * 0.5 * min(1, l / 5); }
  else if (g === 'totter') { M.hop += dt * speed * 1.7; v = speed * (1 + 0.8 * sin(M.hop * 2)); a = want + sin(M.hop) * 0.35; }
  if (g !== 'glide') M.yaw = toward(M.yaw, want, 5 * dt);
  go(M, sin(a) * min(l, v * dt), cos(a) * min(l, v * dt), leash);
}
function go(M, dx, dz, leash = leashOf(M.k)) {
  let x = M.x + dx, z = M.z + dz; const hd = hypot(x - M.h.x, z - M.h.z); if (hd > leash) { x = M.h.x + (x - M.h.x) / hd * leash; z = M.h.z + (z - M.h.z) / hd * leash; }
  if (heightAt(x, z) < 0.2) return;
  if (!M.k.flies) { if (abs(heightAt(x, z) - heightAt(M.x, M.z)) > hypot(x - M.x, z - M.z) * 1.7 + 0.12) return; const r = resolveCircle(x, z, M.k.stats.radius, out); if (r && r.hit) { x = r.x; z = r.z; } }
  M.moved += hypot(x - M.x, z - M.z); M.x = x; M.z = z;
}

// ---------------------------------------------------------------- before the fight -------------------------------------------------------
const night = (k) => { const h = G.time.hours === undefined ? 12 : G.time.hours; return (h < 5.5 || h > 21) !== !!k.night; };
function setAct(M, a) { if (M.act === a) return; M.act = a; M.actT = 0; if (a === 'warn') cry(M.k.id, 'warn', M.x, M.z); }
function calm(M, dt) {
  if (M.e.hp < M.e.maxHp) { wake(M); return; }
  if (!leads(M)) { followStep(M, dt); return; }
  const n = nearest(M), d = n ? n.d : 1e9, R = M.k.big ? 13 : 8; M.actT += dt;
  if (M.act === 'warn') {
    M.yaw = toward(M.yaw, atan2(n ? n.q.x - M.x : 0, n ? n.q.z - M.z : 1), 5 * dt);
    if (d > R + 5) setAct(M, 'rest'); else if (M.actT > WARN_S) wake(M); return;
  }
  if (d < (M.act === 'sleep' ? R * 0.45 : R)) {
    setAct(M, 'warn');
    if (noteT <= 0 && M.pd < R + 4) { noteT = 14; emit('toast', { text: 'The ' + M.k.name + ' ' + M.k.warn + '. Step back, or fight.', kind: 'warn', icon: 'boss' }); }
    return;
  }
  if (night(M.k)) { if (hypot(M.h.x - M.x, M.h.z - M.z) > 1.5) step(M, M.h.x, M.h.z, M.k.stats.speed * 0.4, dt, M.h.r); else setAct(M, 'sleep'); return; }
  if (M.act === 'sleep') setAct(M, 'rest');
  if (M.act === 'rest' && M.actT > 2.5 + (M.i + 1) * 1.3) { const a = Math.random() * PI * 2, r = Math.sqrt(Math.random()) * M.h.r; M.wx = M.h.x + cos(a) * r; M.wz = M.h.z + sin(a) * r; setAct(M, 'roam'); }
  if (M.act === 'roam') { step(M, M.wx, M.wz, M.k.stats.speed * 0.42, dt, M.h.r); if (hypot(M.wx - M.x, M.wz - M.z) < 1.2 || M.actT > 9) setAct(M, 'rest'); }
}

// ---------------------------------------------------------------- the fight --------------------------------------------------------------
function wake(M) {
  if (!M.e || M.ph !== 'calm' || M.gone) return;
  if (!leads(M)) { M.S.poke(POKE.WAKE); return; }
  phase(M, 'chase'); spawn('ring', { x: M.x, z: M.z, radius: M.k.big ? 7 : 2.6, speed: 12, dur: 0.45, width: 0.8 }); if (M.k.big) { shake(0.2, 0.4); cry(M.k.id, 'warn', M.x, M.z, 0.8); }
}
function pick(M, d) {
  const names = Object.keys(M.k.moves).filter((n) => M.k.moves[n].range + 0.5 >= d), fresh = names.filter((n) => n !== M.last), pool = fresh.length ? fresh : names;
  return pool.length ? pool[(Math.random() * pool.length) | 0] : Object.keys(M.k.moves).reduce((a, b) => (M.k.moves[a].range > M.k.moves[b].range ? a : b));
}
const hush = (M) => { for (const h of M.tele) kill(h); M.tele.length = 0; };
/** The warning. tgt: the lead aims now. told: another game aimed, this one plays the same. */
function begin(M, name, tgt, told) {
  const m = M.k.moves[name], el = m.element || 'none', tele = (o) => { const h = spawn('telegraph', { dur: m.windup + (late(m) ? m.active : 0), element: el, ...o }); if (h) M.tele.push(h); };
  M.mv = name; phase(M, 'windup'); M.mv = M.last = name; M.sx = M.x; M.sz = M.z; hush(M);
  if (tgt) {
    M.seq++; M.spots = []; M.yaw = atan2(tgt.x - M.x, tgt.z - M.z);
    const d = min(hypot(tgt.x - M.x, tgt.z - M.z), m.range); M.tx = M.x + sin(M.yaw) * d; M.tz = M.z + cos(M.yaw) * d;
    if (m.shape === 'rain') for (let i = 0; i < m.n; i++) { const a = i * 2.4 + Math.random(), r = i ? 2.2 + i * (m.spread || 1.1) : 0; M.spots.push({ x: tgt.x + cos(a) * r, z: tgt.z + sin(a) * r }); }
  } else { M.yaw = told.yaw; M.tx = told.tx; M.tz = told.tz; }
  const { x, z, yaw } = M;
  if (m.shape === 'arc') tele({ x, z, shape: 'cone', yaw, radius: m.range, arc: m.arc });
  else if (m.shape === 'line') tele({ x, z, shape: 'line', yaw, length: m.range, width: m.width });
  else if (m.shape === 'circle' || m.shape === 'ring') tele({ x, z, shape: 'circle', radius: m.range });
  else if (m.shape === 'target') tele({ x: M.tx, z: M.tz, shape: 'circle', radius: m.r });
  else for (const q of M.spots) tele({ x: q.x, z: q.z, shape: 'circle', radius: m.r });
  // src/timing counts down to the moment it lands: a rush lands at its end
  M.e._atk = { kind: m.kind, windup: m.windup + (late(m) ? m.active : 0), active: m.active, reach: m.range, radius: m.r || m.range };
  M.e.state = 'windup'; M.e.stateT = 0; cry(M.k.id, 'tell', x, z);
}
const late = (m) => m.shape === 'target' && (m.rush || m.over || m.kind === 'lob');
function strike(M, part = null) {
  const m = M.k.moves[M.mv], e = M.e, cb = G.sys.combat, el = m.element || 'none', o = { dmg: m.dmg, element: el, knock: m.knock, heavy: !!M.k.big || !!m.heavy, kind: m.kind }; if (!cb) return false;
  const { x, z, yaw } = M, gy = floor(x, z); let hit = false;
  if (part) return cb.enemyAttack(e, part, o);
  if (m.shape === 'arc') { hit = cb.enemyAttack(e, { type: 'arc', x, z, yaw, range: m.range, arc: m.arc }, o); for (let i = -1; i < 2; i++) spawn('elemBurst', { x: x + sin(yaw + i * m.arc * 0.3) * m.range * 0.6, y: gy + 0.8, z: z + cos(yaw + i * m.arc * 0.3) * m.range * 0.6, element: el, radius: m.range * 0.3 }); }
  else if (m.shape === 'line') {
    hit = cb.enemyAttack(e, { type: 'line', x: M.sx, z: M.sz, yaw, length: m.range, width: m.width }, o);
    if (m.kind === 'beam') spawn('beam', { x: x + sin(yaw) * 0.6, y: gy + M.up + M.k.stats.height * 0.6, z: z + cos(yaw) * 0.6, yaw, length: m.range, radius: m.width * 0.35, element: el, dur: 0.3 });
  } else if (m.shape === 'circle') { hit = cb.enemyAttack(e, { type: 'circle', x, z, radius: m.range }, o); spawn('ring', { x, z, radius: m.range, speed: 16, dur: 0.35, width: 0.9, element: el }); }
  else if (m.shape === 'ring') { hit = cb.enemyAttack(e, { type: 'circle', x, z, radius: m.range }, { ...o, grounded: true }); spawn('ring', { x, z, radius: m.range, speed: 15, dur: 0.6, width: 1.8, element: el }); shake(0.2, 0.3); }
  else if (m.shape === 'target') { hit = cb.enemyAttack(e, { type: 'circle', x: M.tx, z: M.tz, radius: m.r }, o); spawn('landing', { x: M.tx, y: floor(M.tx, M.tz), z: M.tz, scale: m.r * 0.6 }); spawn('ring', { x: M.tx, z: M.tz, radius: m.r, speed: 12, dur: 0.3, width: 0.7, element: el }); }
  else for (const q of M.spots) { hit = cb.enemyAttack(e, { type: 'circle', x: q.x, z: q.z, radius: m.r }, o) || hit; if (m.fx === 'lightning') spawn('lightning', { x: q.x, z: q.z }); else spawn('pillar', { x: q.x, y: floor(q.x, q.z), z: q.z, radius: m.r * 0.45, height: 3, dur: 0.4, element: el }); }
  cry(M.k.id, 'blow', x, z); if (M.k.big) shake(0.25, 0.3);
  return hit;
}
/** From warning to rest. It never turns once the mark lies on the ground. */
function swing(M, dt) {
  const m = M.k.moves[M.mv]; if (!m) { phase(M, 'chase'); return; }
  if (M.ph === 'windup') {
    if (m.over) { const q = min(1, M.t / (m.windup * 0.75)), s = q * q * (3 - 2 * q); M.x = M.sx + (M.tx - M.sx) * s; M.z = M.sz + (M.tz - M.sz) * s; }
    if (M.t >= m.windup) { const st = M.e.stateT, at = M.e._atk; phase(M, 'active'); if (late(m)) { M.e.state = 'windup'; M.e.stateT = st; M.e._atk = at; } else if (!m.rush) strike(M); M.struck = false; if (m.rush && m.shape === 'line') cry(M.k.id, 'blow', M.x, M.z); }
  } else if (M.ph === 'active') {
    const q = min(1, M.t / m.active);
    if (m.rush) {
      const x0 = M.x, z0 = M.z, far = m.shape === 'line' ? m.range : hypot(M.tx - M.sx, M.tz - M.sz);
      go(M, M.sx + sin(M.yaw) * far * q - M.x, M.sz + cos(M.yaw) * far * q - M.z);
      // a charge strikes as it passes, once
      if (m.shape === 'line' && !M.struck) { const p = G.player.pos, along = (p.x - M.sx) * sin(M.yaw) + (p.z - M.sz) * cos(M.yaw); if (along <= far * q + M.k.stats.radius + 0.4) { M.struck = true; strike(M, { type: 'line', x: M.sx, z: M.sz, yaw: M.yaw, length: m.range, width: m.width }); } }
      if (m.shape === 'line' && hypot(M.x - x0, M.z - z0) > 0.05 && (M.puffT = (M.puffT || 0) + dt) > 0.06) { M.puffT = 0; spawn('dust', { x: M.x, y: M.y + 0.1, z: M.z, count: 2 }); }
    }
    if (M.t >= m.active) { if (late(m)) strike(M); if (M.ph === 'active') phase(M, 'recover'); }
  } else if (M.t >= m.recover) phase(M, 'chase');
}
function stagger(M, sec) { hush(M); phase(M, 'stagger'); M.stunFor = sec; }
function fight(M, dt) {
  const e = M.e, k = M.k; if (!e.alive || e.hp <= 0) { fall(M); return; }
  if (!leads(M)) { followStep(M, dt); return; }
  if (M.ph === 'home') {
    step(M, M.h.x, M.h.z, k.stats.speed * 1.2, dt, 99); if (!M.S.live) e.hp = min(e.maxHp, e.hp + e.maxHp * 0.25 * dt);
    if (hypot(M.h.x - M.x, M.h.z - M.z) < 1.5 && (M.S.live || e.hp >= e.maxHp)) { M.S.rest(); if (M.S.live) e.hp = e.maxHp; mend(M); phase(M, 'calm'); M.act = 'rest'; M.actT = 0; } return;
  }
  const n = nearest(M), leash = leashOf(k);
  if (!n || n.d > 34 || hypot(n.q.x - M.h.x, n.q.z - M.h.z) > leash + 12) { hush(M); phase(M, 'home'); return; }
  const st = e.statuses; if (st.frozen) { if (M.ph !== 'stagger') stagger(M, 0.6); return; }
  // a heavy blow alone only jolts it. Once its poise breaks it reels, and then stands firm for a while: nobody can hold it down for ever
  if (e.staggerT > 0) { const real = e.staggerT > JOLT && M.steady <= 0; e.staggerT = 0; if (real && M.ph !== 'stagger') { stagger(M, k.big ? 1.6 : 1.1); M.steady = FIRM_S; return; } }
  if (M.ph === 'stagger') { if (M.t > M.stunFor) phase(M, 'chase'); return; }
  if (M.ph !== 'chase') { swing(M, dt); return; }
  const close = k.big ? 6.5 : 3; if (k.gait !== 'glide') M.yaw = toward(M.yaw, atan2(n.q.x - M.x, n.q.z - M.z), 4 * dt);
  if (M.t > (k.big ? 0.9 : 0.8) + (M.seq % 3) * 0.2 && (n.d < close + 1 || M.t > 2.2)) { begin(M, pick(M, n.d), n.q); return; }
  if (n.d > close || k.gait === 'glide') step(M, n.q.x, n.q.z, k.stats.speed * (st.slow ? 0.6 : 1), dt, leash);
}
function onHit(p) {
  if (!p || p.target !== 'enemy' || !(p.amount > 0)) return; const M = byEnemy(p.enemy); if (!M || M.gone) return;
  M.helped = true; knock(M, G.player.pos.x, G.player.pos.z, p.crit || p.heavy); if (!(M.hurtT > 0)) { M.hurtT = 0.35; cry(M.k.id, 'hurt', M.x, M.z, 0.45); }
  const q = G.player.pos, dx = q.x - M.x, dz = q.z - M.z, l = hypot(dx, dz) || 1, dot = (dx * sin(M.yaw) + dz * cos(M.yaw)) / l, low = M.ph === 'recover' || M.ph === 'stagger', w = M.k.weak.when;
  const open = w === 'full' ? M.ph === 'windup' : w === 'low' ? low : w === 'behind' ? dot < -0.3 || q.y > M.e.y + M.k.stats.height * 0.8 : w === 'stuck' ? low && dot < 0.1 : w === 'under' ? l < (M.k.stats.under || 2.4) && q.y < M.e.y + 2 : false;
  M.S.hit(p.amount, open); if (open) { spawn('hitSpark', { x: M.x, y: M.e.y + M.k.stats.height * 0.6, z: M.z, heavy: true, crit: true }); hurtWeak(M, p.amount); }
  if (M.ph === 'calm') wake(M);
}
function hurtWeak(M, d) { if (M.broke) return; M.weak -= d; if (M.weak <= 0 && leads(M)) breakWeak(M); }
function breakWeak(M) {
  M.broke = true; M.weak = 0; M.e.defense = Math.round(M.e.defense * 0.75); stagger(M, M.k.big ? 3.2 : 2.2);
  spawn('elemBurst', { x: M.x, y: M.e.y + M.k.stats.height * 0.7, z: M.z, element: 'none', radius: M.k.big ? 3 : 1.4 }); shake(M.k.big ? 0.4 : 0.15, 0.35);
  if (M.pd < 40) emit('toast', { text: 'You found its weak point: the ' + M.k.weak.part + '.', kind: 'good', icon: 'boss' });
}
function onParry(p) {
  const M = p && byEnemy(p.enemy); if (!M || M.gone) return; M.helped = true; if (p.perfect) M.perfect++;
  if (!leads(M)) M.S.poke(POKE.PARRY, p.perfect ? 1 : 0);
  if (M.ph === 'windup' || M.ph === 'active') stagger(M, (M.k.big ? 1.2 : 1.5) + (p.perfect ? 0.6 : 0));
}
/** paid: in a shared world the server says who helped. Alone it is worked out here. */
function fall(M, paid) {
  hush(M); phase(M, 'dead'); M.gone = true; M.deadT = 0; M.diedAt = G.time.now; bossBar(null, M.def, false);
  if (M.e) { M.e.alive = false; M.e._atk = null; } cry(M.k.id, 'fall', M.x, M.z, 0.7);
  if (paid === undefined ? !M.helped : !paid) return;
  const rare = M.k.mats[2], got = burst(lootRow(M.k), (paid && M.S.seed) || anySeed(), M.broke || M.perfect >= 3);
  emit('drop:spawn', { x: M.x, y: floor(M.x, M.z), z: M.z, glint: 0, starseeds: 0, items: got });
  if (!got.some((q) => q.ref === rare.id) && noteT <= 0) { noteT = 14; emit('toast', { text: 'It kept its ' + rare.name + '. Go for ' + M.k.weak.text + '.', kind: 'good', icon: 'boss' }); }
  emit('monster:fallen', { id: M.k.id, big: !!M.k.big, broke: M.broke, helpers: M.S.helpers }); emit('save:request', {});
}

// ---------------------------------------------------------------- every frame -------------------------------------------------------------
const pose = { ph: 'calm', mv: null, w: 0, a: 0, r: 0, b: 0, run: 0, hop: 0, turn: 0, warn: false, sleep: false, dead: 0, stun: 0, hit: 0, broke: false, up: 0, far: 0, ouch: 0, look: 0, vx: 0, vz: 0, fall: FALL_S, calm: false };
const fallOf = (k) => k.fall || FALL_S;
/** A blow pushes the body away from where it came from. The heavier it is, the less it gives. */
function knock(M, x, z, strong) {
  M.hit = 1; M.ouch = 0.34; if (!M.give) { M.give = spring(260, 13); M.tipX = spring(150, 10); M.tipZ = spring(150, 10); }
  const a = atan2(M.x - x, M.z - z) - M.yaw, f = (strong ? 5.4 : 3.2) / Math.sqrt(max(0.6, M.k.stats.weight)); M.tipX.kick(cos(a) * f); M.tipZ.kick(-sin(a) * f); M.give.kick(strong ? 2.6 : 1.7);
}
function recoil(M, B, dt) { if (!M.give) return; M.give.to(0, dt); B.air.rotation.x = M.tipX.to(0, dt); B.air.rotation.z = M.tipZ.to(0, dt); }
/** Far away the fine parts, the ink and the shadows go: nobody sees them there, and a herd stays cheap. */
function near(M, B) {
  if (!B.fine) { B.fine = []; B.cast = []; B.root.traverse((o) => { if (!o.isMesh || o === B.shade) return; if (o.userData.isOutline) B.fine.push(o); if (o.castShadow) B.cast.push(o); }); }
  const low = G.settings && G.settings.quality === 'low', big = M.k.big ? 2 : 1, d = M.pd / big, line = d < (B.line ? 46 : 42) * (low ? 0.6 : 1), dark = d < (B.dark ? 34 : 30) * (low ? 0.6 : 1);
  if (line !== B.line) { B.line = line; for (const o of B.fine) o.visible = line; } if (dark !== B.dark) { B.dark = dark; for (const o of B.cast) o.castShadow = dark; }
}
function draw(M, dt) {
  const B = M.body, k = M.k; if (!B) return; const show = M.pd < (k.big ? SEE.big : SEE.small) && !(M.gone && M.deadT > fallOf(k)) && !!M.e; B.root.visible = show; if (!show) return;
  const m = M.mv && k.moves[M.mv], low = M.ph === 'recover' || M.ph === 'stagger' || M.ph === 'dead' || (M.ph === 'active' && m && m.rush);
  const want = low ? k.hover[2] : M.ph === 'calm' && M.act !== 'warn' ? k.hover[M.act === 'sleep' ? 2 : 0] : k.hover[1]; M.up += (want - M.up) * min(1, dt * (low ? 7 : 2.5));
  M.y = floor(M.x, M.z); const v = min(1, M.moved / max(dt, 0.001) / k.stats.speed); M.run += (v - M.run) * min(1, dt * 9); M.turn += (wrap(M.yaw - (M.yaw0 === undefined ? M.yaw : M.yaw0)) / max(dt, 0.001) - M.turn) * min(1, dt * 6); M.yaw0 = M.yaw;
  if (!leads(M) && (k.gait === 'hop' || k.gait === 'totter')) M.hop += dt * k.stats.speed * 1.9 * v;
  M.b += dt; M.hit = max(0, M.hit - dt * 9);
  const p = pose; p.ph = M.ph; p.mv = M.mv; p.w = M.ph === 'windup' && m ? min(1, M.t / m.windup) : 0; p.a = M.ph === 'active' && m ? min(1, M.t / m.active) : 0; p.r = M.ph === 'recover' && m ? min(1, M.t / m.recover) : 0;
  p.b = M.b; p.run = M.run; p.hop = M.hop; p.turn = M.turn; p.warn = M.ph === 'calm' && M.act === 'warn'; p.sleep = M.ph === 'calm' && M.act === 'sleep'; p.dead = M.gone ? min(1, max(0.001, M.deadT / fallOf(k))) : 0; p.stun = M.ph === 'stagger' ? M.t : 0; p.hit = M.hit; p.broke = M.broke; p.up = M.up; p.ouch = M.ouch = max(0, M.ouch - dt); p.fall = fallOf(k); p.calm = !!G.settings && G.settings.flashes === 'reduced'; p.far = hypot(M.tx - M.x, M.tz - M.z);
  B.root.position.set(M.x, M.y, M.z); B.root.rotation.y = M.yaw; B.air.position.y = M.up;
  // where you are, and how it moves, in its own directions: heads turn and soft parts trail
  const c = cos(M.yaw), n = sin(M.yaw), e = 1 - Math.exp(-7 * dt), mx = (M.x - (M.px ?? M.x)) / max(dt, 0.001), mz = (M.z - (M.pz ?? M.z)) / max(dt, 0.001); M.px = M.x; M.pz = M.z;
  p.vx = M.vx += (max(-9, min(9, mx * c - mz * n)) - M.vx) * e; p.vz = M.vz += (max(-9, min(9, mx * n + mz * c)) - M.vz) * e;
  p.look = M.pd < 22 && !p.sleep && !M.gone ? max(-1, min(1, wrap(atan2(G.player.pos.x - M.x, G.player.pos.z - M.z) - M.yaw))) : 0; near(M, B); B.pose(p, dt); recoil(M, B, dt);
  const sq = 1 + (M.give ? M.give.v : 0), end = M.gone ? max(0.001, 1 - max(0, M.deadT / fallOf(k) - 0.86) / 0.14) : 1; B.air.scale.set(sq * end, (2 - sq) * end, sq * end);
  B.mats.skin.emissiveIntensity = M.hit * (p.calm ? 0.05 : 0.16); const r = B.shade.userData.r * end * (1 - min(0.5, M.up * 0.09)); B.shade.scale.set(r, 1, r);
}
function tick(M, dt) {
  const p = G.player.pos; M.pd = hypot(p.x - M.x, p.z - M.z); M.moved = 0; M.hurtT = (M.hurtT || 0) - dt; M.steady -= dt; const S = M.S;
  S.tick(inReach(foeId(M.k.id, M.i), p.x, p.z)); if (S.asking) return;
  if (S.live && S.gone !== M.gone) { if (S.gone) { M.gone = true; M.ph = 'dead'; M.deadT = 99; M.diedAt = G.time.now; release(M); } else if (M.deadT > 4) reset(M); }
  if (M.gone) {
    M.deadT += dt; M.t += dt; draw(M, dt);
    if (M.e && M.deadT > fallOf(M.k)) { spawn('dust', { x: M.x, y: M.y + 0.4, z: M.z, count: 8, scale: M.k.big ? 2.4 : 1.2 }); release(M); }
    if (!S.live && G.time.now - M.diedAt > (M.k.big ? BACK_S * 2 : BACK_S) && M.pd > 55) reset(M);
    return;
  }
  if (M.pd > LET_GO) { if (M.e) { release(M); if (M.ph !== 'calm') reset(M); } return; }
  if (!M.e) { if (M.pd < NEAR && G.mode === 'play' && G.sys.enemies) adopt(M); else return; }
  M.t += dt; const e = M.e; e.stateT += dt;
  // attacks carry the hero to the edge of a foe. Someone who has walked in beneath an arch stays beneath it
  if (M.k.stats.under) e.radius = M.pd < M.k.stats.under + 0.2 ? 0.5 : M.k.stats.radius;
  if (M.ph === 'calm') calm(M, dt); else fight(M, dt);
  if (e.knockX || e.knockZ) { if (leads(M) && M.ph !== 'active') go(M, e.knockX * dt, e.knockZ * dt); const q = Math.exp(-7 * dt); e.knockX *= q; e.knockZ *= q; if (abs(e.knockX) + abs(e.knockZ) < 0.1) e.knockX = e.knockZ = 0; }
  if (S.live && leads(M) && !M.gone && M.e) tell(M);
  if (!M.gone && M.k.big) bossBar(e, M.def, M.ph !== 'calm' && M.ph !== 'home' && M.pd < 60);
  if ((M.voiceT -= dt) < 0) { M.voiceT = 6 + Math.random() * 10; if (M.ph === 'calm' && M.act !== 'sleep') cry(M.k.id, 'idle', M.x, M.z, 0.35); }
  if (M.e) { e.hitFlash = 0; draw(M, dt); e.x = M.x; e.z = M.z; e.y = M.y + M.up; e.yaw = M.yaw; }
}

// ---------------------------------------------------------------- public -------------------------------------------------------------------
export const info = () => all.map((M) => ({ id: foeId(M.k.id, M.i), x: Math.round(M.x), z: Math.round(M.z), ph: M.ph, act: M.act, mv: M.mv, lead: M.S.lead, live: M.S.live, gone: M.gone, broke: M.broke, hp: M.e ? M.e.hp : 0, max: M.e ? M.e.maxHp : 0, d: Math.round(M.pd) }));
/** For trying things out alone: call one here, wake it, choose its next blow. */
export const debug = {
  all, bring(id, d = 9) { if (G.sys.net && G.sys.net.live) return 'only when playing alone'; const p = G.player.pos, y = G.player.yaw || 0; all.filter((M) => M.k.id === id).forEach((M, i) => { release(M); M.h.x = p.x + sin(y + i * 0.5) * d; M.h.z = p.z + cos(y + i * 0.5) * d; reset(M); }); return id; },
  wake(id) { for (const M of all) if (M.k.id === id) wake(M); }, blow(id, mv) { const M = all.find((q) => q.k.id === id && q.e); if (M) { M.ph = 'chase'; begin(M, mv, G.player.pos); } return !!M; },
};
export function init(ctx) {
  scene = ctx.scene;
  for (const id in MATS) { const m = MATS[id]; if (!ITEMS[id]) ITEMS[id] = { id, name: m.name, type: 'material', rarity: m.rarity, icon: m.icon, desc: m.desc, sell: m.rarity * 90, monster: m.monster }; }
  for (const id of KIND_IDS) for (let i = 0; i < KINDS[id].count; i++) all.push(make(KINDS[id], i));
  on('hit', onHit); on('defence:parry', onParry);
  on('enemy:despawn', (p) => { const M = p && byEnemy(p.enemy); if (M) M.e = null; });
  on('game:start', () => { for (const M of all) { release(M); reset(M); } });
}
export function update(dt) { if (!(dt > 0) || !scene || !G.player || !G.time) return; noteT -= dt; for (const M of all) tick(M, dt); }

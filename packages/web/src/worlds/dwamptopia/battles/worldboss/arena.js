// A great foe with its own arena (Treelliot, Sebowl): everything the two have in common, so that each folder holds only its body,
// its blows and its voice. In a shared world the server keeps health, helpers, payment and the return (referee.js, through share.js);
// the stage follows from that health, so every screen agrees on it. One game leads and picks the blows; every blow travels with all
// its numbers and is played on each screen against that screen's own hero.
//
// spec: { id, def, r (arena), wakeNear, words, card, mats, moves, choose(B, d, target), aim(B, name, target) -> numbers,
//   build(scene) -> rig, pose(rig, B, e, dt), arena(scene) -> { update? }, sounds, stance: [_, s1, s2, s3], openFor, beacon, lines, view: [metres back, metres up] for the camera,
//   wakeFor, growFor, deadFor: seconds for his entrance, for a new stage and for his end,
//   string: [_, blows in a row by stage], tired: [_, seconds he needs after a string], always(B, dt, api) what goes on all through the last stage }
// move: { kind, windup, hits: [seconds from the start], end, recover, dmg, knock,
//   final: { focus, by, open } a last resort (drama.js): that share of his health, or a parry, breaks it and leaves him open. Its name is 'final',
//     and he turns to it by himself once he is nearly beaten,
//   shape(B, i) -> shape or list of shapes for strike i, warn(B), at(B, dt), strike(B, i), done(B) }
import * as drama from './drama.js';
import * as THREE from 'three';
import { G, on, emit, heightAt, enemyStats } from '../../../../core.js';
import { burst, anySeed } from '../../equipment/loot/table.js';
import { ITEMS } from '../../content/data.js';
import { spawn, shake } from '../../../../rendering/fx.js';
import { glowMat } from '../../../../rendering/toon.js';
import { dangerWord } from '../../equipment/gear.js';
import * as heroes from '../../../../net/heroes.js';
import * as audio from '../../../../audio/audio.js';
import { FOES, PER_FRIEND } from './foes.js';
import { share, guardHp, inReach, bossBar, POKE } from './share.js';

const PH = ['rest', 'wake', 'chase', 'move', 'recover', 'open', 'grow', 'home', 'dead'];
const HEAD = 10;                        // numbers before a blow's own
const SEE_FAR = 260, GIVE_UP = 80, HELP_NEAR = 60, WAKE_T = 2.4, GROW_T = 2.2, DEAD_T = 9, HERO_R = 0.4;
const FINAL_AT = 0.28, FINAL_AGAIN = 28;   // his last resort: below this share of his health, and again after so many seconds
const GIVE = 0.03;                      // the most of his stance that plain blows take in a second: parries and tricks open him, not hammering
const { sin, cos, min, max, hypot, atan2, PI } = Math;
export const ground = (x, z) => max(heightAt(x, z), 0);
export const clamp01 = (v) => min(1, max(0, v));
export const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
export function turnTo(a, b, k) { let d = b - a; while (d > PI) d -= PI * 2; while (d < -PI) d += PI * 2; return a + max(-k, min(k, d)); }

// ---- sound: a swept note and a breath of filtered noise, into the game's effects bus --------------------------------------
let hiss = null;
function noiseOf(ac) {
  if (hiss && hiss.sampleRate === ac.sampleRate) return hiss;
  hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return hiss;
}
/** make(note, air) draws one sound that starts now, at (x, z), heard up to `far` metres away. */
export function sound(x, z, far, make) {
  let o = null; try { o = audio.sfxOut(); } catch (err) { o = null; }
  if (!o || !G.player) return;
  const k = 0.55 * max(0, 1 - hypot(x - G.player.pos.x, z - G.player.pos.z) / far); if (k < 0.015) return;
  const ac = o.ac, bus = ac.createGain(), t0 = ac.currentTime + 0.005; let end = 0;
  bus.gain.value = k; bus.connect(o.out);
  const env = (node, at, len, vol, rise) => {
    const g = ac.createGain(), t = t0 + at; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    node.connect(g); g.connect(bus); end = max(end, at + len);
  };
  const note = (type, hz, at, len, vol, { cut = 0, wob = 0, rate = 6, rise = min(0.05, len * 0.25) } = {}) => {
    const s = ac.createOscillator(), t = t0 + at; s.type = type; s.frequency.setValueAtTime(hz[0], t);
    for (let i = 1; i < hz.length; i++) s.frequency.exponentialRampToValueAtTime(hz[i], t + len * i / (hz.length - 1));
    if (wob) { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = rate; g.gain.value = hz[0] * wob; l.connect(g); g.connect(s.frequency); l.start(t); l.stop(t + len); }
    let n = s; if (cut) { n = ac.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = cut; s.connect(n); }
    env(n, at, len, vol, rise); s.start(t); s.stop(t + len + 0.03);
  };
  const air = (f0, f1, at, len, vol, { q = 1, rise = min(0.03, len * 0.2), type = 'bandpass' } = {}) => {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), t = t0 + at; s.buffer = noiseOf(ac); s.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    s.connect(f); env(f, at, len, vol, rise); s.start(t, Math.random() * 0.9); s.stop(t + len + 0.03);
  };
  make(note, air);
  setTimeout(() => bus.disconnect(), (end + 0.4) * 1000);
}

/** Is the point within a shape of combat.enemyAttack, with `pad` metres to spare? */
function within(s, x, z, pad) {
  const dx = x - s.x, dz = z - s.z, d = hypot(dx, dz);
  if (s.type === 'circle') return d <= s.radius + pad;
  if (s.type === 'arc') return d <= s.range + pad && (d < 1.5 || Math.abs(turnTo(0, atan2(dx, dz) - s.yaw, 9)) <= s.arc / 2 + pad / max(1, d));
  const along = dx * sin(s.yaw) + dz * cos(s.yaw), side = Math.abs(dx * cos(s.yaw) - dz * sin(s.yaw));
  return along >= -pad && along <= s.length + pad && side <= s.width / 2 + pad;
}

export function arenaBoss(spec) {
  const ID = spec.id, F = FOES[ID], HOME = { x: F.home.x, z: F.home.z, r: spec.r }, MV = Object.keys(spec.moves);
  const DEF = { id: ID, tag: 'boss', ai: 'external', external: true, element: 'none', level: F.level, hp: F.hp, poise: 1e6, xp: 0, glint: [0, 0], resist: {}, shield: null, attacks: [], drops: [], ...spec.def };
  let scene = null, rig = null, floor = null, beacon = null, e = null, far = null, killedAt = -1e9;
  const B = { x: HOME.x, z: HOME.z, yaw: spec.yaw || 0, phase: 'rest', t: 0, clock: 0, stage: 1, seq: 0, seen: -1, told: '', name: null, move: null, p: [], hit: 0,
    stance: 1, give: 0, string: 0, openFor: 0, fell: 0, perfect: 0, broken: 0, helped: false, helpers: 0, flash: 0, look: null, quiet: 0, last: null, speed: 0, home: HOME };

  const save = () => { const w = G.world; if (!w.worldboss) w.worldboss = {}; return w.worldboss[ID] || (w.worldboss[ID] = { kills: 0, day: 0 }); };
  const gone = () => (S.live ? S.gone : performance.now() - killedAt < F.back * 1000);
  const fighting = () => !!e && B.phase !== 'rest' && B.phase !== 'home' && B.phase !== 'dead';
  const say = (key, ...a) => { const f = spec.sounds[key]; if (f) sound(B.x, B.z, spec.heard || 90, (n, q) => f(n, q, ...a)); };
  const tell = (text, kind = 'info') => { if (text && hypot(G.player.pos.x - B.x, G.player.pos.z - B.z) < GIVE_UP) emit('toast', { text, kind, icon: 'boss' }); };

  // ---- together --------------------------------------------------------------------------------------------------------------
  const S = share(ID, {
    hp(hp, most, d, by, weak, mine) { if (!e || B.phase === 'dead') return; e.maxHp = most; e.hp = hp; if (!mine && d > 0) { wear(d / most); if (B.phase === 'rest') wake(); } },
    act(a) { far = a; follow(); },
    poke(c, v) {
      if (!e || !S.lead) return;
      if (c === POKE.WAKE) wake(); else if (c === POKE.PARRY) { drama.last.turned(e); turned(v > 0); } else if (c === POKE.STAGGER) unsettle(0.05);
    },
    take() { B.seq = max(B.seq, B.seen); },
    fall(n) { B.helpers = n - 1; if (!e) make(); die(true); },
    fell() { if (e) die(false); },
  });
  function tellAll() {
    const a = [B.x, B.z, B.yaw, PH.indexOf(B.phase), B.seq, B.stage, B.name ? MV.indexOf(B.name) : -1, B.stance, B.openFor, B.string];
    if (B.phase === 'move') for (const v of B.p) a.push(v);
    const sig = B.phase + B.seq + B.stage + '.' + B.string, soon = sig !== B.told; B.told = sig;
    S.tell(a, soon);
  }
  function follow() {
    if (!e || !far || S.lead || B.phase === 'dead') return;
    const [x, z, yaw, ph, seq, stage, mv, stance, openFor, string] = far, phase = PH[ph];
    B.stance = stance; B.string = string; if (B.phase !== 'grow' && phase !== 'rest' && phase !== 'home') B.stage = max(B.stage, stage);
    if (phase === 'move' && seq !== B.seen) { B.seen = B.seq = seq; begin(MV[mv], far.slice(HEAD), { x, z, yaw }); return; }
    if (phase === B.phase || phase === 'move' || phase === 'dead' || !phase) return;
    if (B.phase === 'move' && phase !== 'open' && phase !== 'grow' && phase !== 'home' && phase !== 'rest') return;     // this screen is still playing that blow
    if (phase === 'wake') { rise(); return; }
    if (phase === 'grow') { grow(); return; }
    if (phase === 'open') { B.x = x; B.z = z; B.yaw = yaw; open(openFor); return; }
    set(phase); if (phase === 'rest') settle();
  }

  // ---- the enemy record --------------------------------------------------------------------------------------------------------
  function make() {
    const es = enemyStats(DEF, DEF.level);
    e = { id: 0, defId: ID, def: DEF, name: DEF.name, tag: 'boss', level: DEF.level, elite: false, boss: true, external: true, x: HOME.x, y: ground(HOME.x, HOME.z), z: HOME.z, yaw: B.yaw,
      radius: DEF.radius, height: DEF.height, hover: 0, hp: es.maxHp, maxHp: es.maxHp, atk: es.atk, defense: es.def, poise: DEF.poise, maxPoise: DEF.poise, shield: null,
      aura: { element: null, t: 0 }, reactT: 0, statuses: {}, staggerT: 0, knockX: 0, knockZ: 0, hitFlash: 0, taunt: null, invuln: false, hidden: false, state: 'idle', stateT: 0, aggro: false,
      alive: true, removed: false, campId: null, group: 'worldboss', spawnX: HOME.x, spawnZ: HOME.z, mesh: null, _worldboss: ID };
    Object.assign(B, { x: HOME.x, z: HOME.z, yaw: spec.yaw || 0, phase: 'rest', t: 0, name: null, move: null });
    settle(); guardHp(e, S); G.sys.enemies.adopt(e);
    if (far && !S.lead) { B.x = far[0]; B.z = far[1]; B.yaw = far[2]; if (PH[far[3]] === 'move') { B.seen = B.seq = far[4]; B.stage = far[5]; set('chase'); } } follow();         // coming late: he is wherever the fight has taken him
  }
  /** The camera goes back and up for a tall foe, and comes in again when he lies in reach (player.js adds G.cam.back and G.cam.up). */
  let roomy = 0;
  function room(dt) {
    const on = !!e && G.boss.enemy === e && B.phase !== 'dead', k = on ? (B.phase === 'open' ? 0.35 : B.phase === 'wake' || B.phase === 'grow' || (B.move && B.move.final) ? 1.3 : 1) : 0; if (!on && roomy < 0.001) { if (roomy) { roomy = 0; G.cam.back = G.cam.up = 0; } return; }
    roomy += (k - roomy) * (1 - Math.exp(-2.2 * dt)); const v = spec.view || [0, 0, 0, 0], tall = 1 + 0.12 * (B.stage - 1); G.cam.back = v[0] * roomy * tall; G.cam.up = v[1] * roomy * tall;
  }
  function remove() { const x = e; e = null; if (x && !x.removed && G.sys.enemies) G.sys.enemies.despawn(x); bossBar(null, DEF, false); }
  function settle() { Object.assign(B, { stage: 1, stance: 1, string: 0, perfect: 0, broken: 0, helped: false, last: null, finalAt: -1e9 }); if (spec.settle) spec.settle(B); if (e) e.defense = enemyStats(DEF, DEF.level).def; }
  function set(phase) {
    if (B.move && B.move.final) drama.last.end(e, phase === 'open' || drama.last.broken(e));
    B.phase = phase; B.t = 0; if (phase !== 'move') { B.name = null; B.move = null; }
    e._atk = null; e.stateT = 0; e.state = phase === 'rest' || phase === 'home' ? 'idle' : phase === 'open' ? 'stagger' : phase === 'recover' ? 'recover' : 'chase';
    e.aggro = phase !== 'rest' && phase !== 'home' && phase !== 'dead'; e.invuln = phase === 'wake' || phase === 'grow';
    e.defense = phase === 'open' ? -0.35 * (150 + 10 * DEF.level) : enemyStats(DEF, DEF.level).def;      // an opening is worth half as much again
  }

  const crowd = [];
  function nearest() {
    crowd.length = 0; let n = 0, best = null, bd = 1e9;
    if (G.player.state !== 'dead') crowd.push(G.player.pos);
    try { for (const f of heroes.all()) if (f && f.pos && !f.dead) { crowd.push(f.pos); if (hypot(f.pos.x - HOME.x, f.pos.z - HOME.z) < HELP_NEAR) n++; } } catch (err) { /* not in a room */ }
    if (!S.live) B.helpers = n;
    for (const q of crowd) { const d = hypot(q.x - B.x, q.z - B.z); if (d < bd && hypot(q.x - HOME.x, q.z - HOME.z) < HOME.r + 34) { bd = d; best = q; } }
    return best ? { q: best, d: bd } : null;
  }
  /** Somebody to aim at: mostly the nearest, sometimes another, so that nobody only watches. */
  function target(t) { const near = crowd.filter((q) => hypot(q.x - B.x, q.z - B.z) < HOME.r * 1.6); return near.length > 1 && Math.random() < 0.4 ? near[(Math.random() * near.length) | 0] : t.q; }

  // ---- turns of the fight --------------------------------------------------------------------------------------------------------
  function wake() { if (!e || (B.phase !== 'rest' && B.phase !== 'home')) return; if (!S.lead) { S.poke(POKE.WAKE); return; } rise(); }
  function rise() { set('wake'); say('wake'); tell(spec.lines.wake, 'warn'); shake(0.2, 0.6); }
  function grow() { set('grow'); say('grow', B.stage); shake(0.4, 0.9); spawn('ring', { x: B.x, z: B.z, radius: 15, speed: 18, dur: 0.9, width: 2 }); tell(spec.lines.stage[B.stage], 'warn'); if (spec.grown) spec.grown(B); }
  function open(secs) {
    B.openFor = secs; B.string = 0; set('open'); B.fell = B.t; B.stance = 1; B.give = 0; B.broken++; B.flash = 1; say('open'); shake(0.5, 0.5); tell(B.broken < 3 ? spec.lines.open : '', 'good');
    if (spec.opened) spec.opened(B);
  }
  /** Its stance suffers: k is the share of a whole one. Only the lead decides that it breaks. */
  function unsettle(k) {
    if (!e || !S.lead || !fighting() || B.phase === 'open' || B.phase === 'grow' || B.phase === 'wake') return;
    B.stance = max(0, B.stance - k);
    if (B.stance <= 0 && !(B.move && B.move.sure)) { B.seq++; open(spec.openFor); }
  }
  /** Plain blows, however many heroes strike. */
  function wear(share) { if (B.phase === 'open') return; const k = min(share / spec.stance[B.stage], B.give); B.give -= k; unsettle(k); }
  function turned(perfect) {
    if (!S.lead || B.phase !== 'move') return;
    if (B.move.parried && B.move.parried(B, perfect, api)) return;
    unsettle(perfect ? 0.16 : 0.09);
    if (B.phase === 'move' && !B.move.sure && B.hit >= B.move.hits.length) set('recover');
  }
  function begin(name, p, at) {
    const m = spec.moves[name]; if (!m) return;
    if (at) { B.x = at.x; B.z = at.z; B.yaw = at.yaw; }
    set('move'); B.name = B.last = name; B.move = m; B.p = p; B.hit = 0; B.hx = B.x; B.hz = B.z; B.speed = 0;
    if (m.final) { B.finalAt = B.clock; drama.last.begin(e, { focus: m.final.focus, by: m.final.by, from: p[p.length - 1] / 100 }); }
    if (m.warn) m.warn(B, api); say('warn', name, m.hits[0] || 0.5);
  }
  /** The lead starts a blow: everybody hears of it with the next word. */
  function start(name, p) { if (B.string <= 0) B.string = (spec.string || [0, 1, 1, 1])[B.stage]; B.string--; B.seq++; begin(name, p.map((v) => Math.round(v * 100) / 100), null); }

  function playMove(dt) {
    const m = B.move, own = G.player.pos;
    if (m.final && drama.last.broken(e)) {               // stopped: only the lead lays him down, the others hold still until they hear of it
      e._atk = null; if (S.lead) { B.seq++; open(m.final.open); } else if (B.t > (m.ends ? m.ends(B) : m.end) + 1) set('recover'); return;
    }
    if (m.at) m.at(B, dt, api);
    if (B.phase !== 'move' || B.move !== m) return;
    const next = m.hits[B.hit];
    // the sign over it shows only when the next strike would find this hero
    let lands = -1;
    if (m.lands) lands = m.lands(B, own); else if (next !== undefined && [].concat(m.shape(B, B.hit)).some((s) => within(s, own.x, own.z, 1))) lands = next;
    if (lands >= 0 && B.t <= lands + 0.02 && !(m.final && lands - B.t > 1.5)) { e._atk = { kind: m.kind, windup: lands, active: 0.2, lands, reach: 99, radius: 99, arc: 9 }; e._atkI = B.seq * 8 + B.hit; e.state = 'windup'; e.stateT = B.t; } else e._atk = null;
    if (next !== undefined && B.t >= next) {
      G.player.climb?.strike?.(e);
      const i = B.hit++, shapes = [].concat(m.shape(B, i));
      if (m.strike) m.strike(B, i, api);
      blow(shapes);
      if (B.phase !== 'move' || B.move !== m) return;
    }
    if (B.t >= (m.ends ? m.ends(B) : m.end)) { const f = m.done; if (f && f(B, api)) return; set('recover'); B.wait = m.recover; }
  }
  function blow(shapes) {
    const m = B.move, o = { dmg: m.dmg, element: 'none', knock: m.knock || 7, heavy: true, kind: m.kind, grounded: m.kind === 'nova' };
    for (const s of shapes) if (within(s, G.player.pos.x, G.player.pos.z, HERO_R)) return G.sys.combat.enemyAttack(e, s, o);      // one swing hurts once
    return false;
  }

  function onHit(p) {
    if (!e || !p || p.target !== 'enemy' || p.enemy !== e || !(p.amount > 0) || B.phase === 'dead') return;
    B.helped = true; if (B.phase === 'rest') wake();
    S.hit(p.amount, B.phase === 'open'); wear(p.amount / e.maxHp);
  }
  function onParry(p) {
    if (!e || !p || p.enemy !== e) return;
    B.helped = true; B.flash = 1; if (p.perfect) B.perfect++;
    say('parried'); if (S.lead) turned(!!p.perfect); else S.poke(POKE.PARRY, p.perfect ? 1 : 0);
  }
  /** Something of his that is loose in the arena touches this hero. */
  function hurt(shape, dmg, knock, grounded) { return within(shape, G.player.pos.x, G.player.pos.z, HERO_R) && G.sys.combat.enemyAttack(e, shape, { dmg, element: 'none', knock, heavy: true, kind: 'summon', grounded: !!grounded }); }
  /** paid: in a shared world the server says who helped; alone it is worked out here. */
  function die(paid) {
    if (!e || B.phase === 'dead') return;
    const helped = paid === undefined ? B.helped || hypot(G.player.pos.x - B.x, G.player.pos.z - B.z) < HELP_NEAR : paid;
    set('dead'); e.alive = false; e.hp = 0; bossBar(e, DEF, false); killedAt = performance.now(); say('fall'); shake(0.4, 0.6); drama.fall(e);
    if (spec.fallen) spec.fallen(B);
    if (helped) {
      const s = save(); s.kills = (s.kills || 0) + 1; s.day = G.time.day;
      emit('drop:spawn', { x: B.x, y: ground(B.x, B.z), z: B.z, glint: 60, starseeds: 0, items: burst(ID, (paid && S.seed) || anySeed(), B.perfect >= 3) });
      tell(spec.lines.fall, 'good');
    }
    emit('worldboss:fallen', { id: ID, helpers: B.helpers }); emit('save:request', {});
  }

  // ---- frame ----------------------------------------------------------------------------------------------------------------------
  function step(dt) {
    B.t += dt; e.stateT += dt; B.flash = max(0, B.flash - dt * 2.5);
    if (B.phase === 'dead') { if (B.t > (spec.deadFor || DEAD_T)) remove(); return; }
    if (!e.alive) { die(); return; }
    e.poise = e.maxPoise; const lead = S.lead, t = nearest(), own = hypot(G.player.pos.x - B.x, G.player.pos.z - B.z);
    B.look = t && t.d < 60 ? t.q : null;
    if (e.staggerT > 0) { e.staggerT = 0; if (lead) unsettle(0.05); else S.poke(POKE.STAGGER); }
    if (S.live) B.helpers = S.helpers;
    else if (fighting()) { const want = Math.round(enemyStats(DEF, DEF.level).maxHp * (1 + PER_FRIEND * B.helpers)); if (want !== e.maxHp) { e.hp = max(1, Math.round(e.hp / e.maxHp * want)); e.maxHp = want; } }
    // the stage follows from the health the server keeps; the others hear of it from the game that leads
    const f = e.hp / e.maxHp, stage = f <= 1 / 3 ? 3 : f <= 2 / 3 ? 2 : 1;
    if (lead && fighting() && stage > B.stage && B.phase !== 'move' && B.phase !== 'open') { B.stage = stage; B.seq++; grow(); }
    if (lead && drama.last.late(e) && B.phase === 'recover') { B.seq++; open(spec.moves.final.open); }      // a friend's parry, heard a moment later
    B.give = min(0.25, B.give + dt * GIVE);
    switch (B.phase) {
      case 'rest':
        if (!S.live) e.hp = e.maxHp;
        if (own < spec.wakeNear && G.player.state !== 'dead' && Object.keys(G.world.waypoints || {}).length >= 2) wake();
        break;
      case 'home': {
        const d = hypot(HOME.x - B.x, HOME.z - B.z);
        if (d > 0.6) walk(HOME.x, HOME.z, 7, dt); else if (lead) { S.rest(); settle(); set('rest'); }
        if (!S.live) e.hp = min(e.maxHp, e.hp + e.maxHp * 0.2 * dt);
        break;
      }
      case 'wake': if (B.t > (spec.wakeFor || WAKE_T)) set('chase'); break;
      case 'grow': if (B.t > (spec.growFor || GROW_T)) set('chase'); break;
      case 'open': if (B.t > B.openFor) { set('chase'); say('up'); } break;
      case 'move': playMove(dt); break;
      case 'recover':
        // a string of blows runs on with hardly a breath; after its last one he has to get his breath back
        if (lead && B.string > 0 && B.t > 0.28 && t && t.d < HOME.r * 1.7) { pick(t); break; }
        if (B.t > (B.wait || 0.8) + (B.string > 0 ? 0 : (spec.tired || [0, 0, 0, 0])[B.stage])) { B.string = 0; set('chase'); }
        break;
      case 'chase':
        if (!lead) { if (far) { const k = min(1, dt * 7); B.speed = hypot(far[0] - B.x, far[1] - B.z) * 5; B.x += (far[0] - B.x) * k; B.z += (far[1] - B.z) * k; B.yaw = turnTo(B.yaw, far[2], 4 * dt); } break; }
        if (!t || min(own, t.d) > GIVE_UP) { set('home'); break; }
        B.yaw = turnTo(B.yaw, atan2(t.q.x - B.x, t.q.z - B.z), 2.4 * dt);
        if (B.t > spec.pause[B.stage] || (B.t > 0.35 && t.d < 5 && B.stage > 1)) { if (pick(t)) break; }
        if (t.d > spec.keep) walk(t.q.x, t.q.z, spec.walk[B.stage], dt); else B.speed = 0;
    }
  }
  function pick(t) {
    const q = target(t), last = spec.moves.final && B.stage === 3 && e.hp < e.maxHp * FINAL_AT && B.clock - B.finalAt > FINAL_AGAIN;
    if (last) { B.string = 1; start('final', [...spec.aim(B, 'final', q), e.hp / e.maxHp * 100]); return true; }
    const n = spec.choose(B, hypot(q.x - B.x, q.z - B.z), q); if (n) start(n, spec.aim(B, n, q)); return !!n;
  }
  function walk(x, z, v, dt) {
    const dx = x - B.x, dz = z - B.z, l = hypot(dx, dz); if (l < 0.05) return;
    let nx = B.x + dx / l * min(l, v * dt), nz = B.z + dz / l * min(l, v * dt); const d = hypot(nx - HOME.x, nz - HOME.z), m = HOME.r - 2;
    if (d > m && B.phase !== 'home') { nx = HOME.x + (nx - HOME.x) / d * m; nz = HOME.z + (nz - HOME.z) / d * m; }
    B.speed = hypot(nx - B.x, nz - B.z) / max(dt, 0.001); B.x = nx; B.z = nz; B.yaw = turnTo(B.yaw, atan2(dx, dz), 3 * dt);
  }
  const api = { spec, blow, hurt, again(name) { const t = nearest(); if (!t) return false; const q = target(t); start(name, spec.aim(B, name, q)); return true; }, last: () => fighting() && B.stage === 3 && B.phase !== 'grow', open, start, set, say, unsettle, own: () => G.player.pos, get e() { return e; }, get lead() { return S.lead; } };

  function buildBeacon() {
    const g = new THREE.Group(), mat = glowMat(spec.beacon, { opacity: 0.2, unique: true }), col = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 6, 140, 14, 1, true), mat);
    col.position.y = 70; g.add(col); g.position.set(HOME.x, ground(HOME.x, HOME.z), HOME.z); scene.add(g); return { g, mat };
  }
  function pose(dt) {
    const p = G.player.pos, d = hypot(p.x - HOME.x, p.z - HOME.z), fade = clamp01((d - 45) / 60);
    beacon.g.visible = fade > 0.01 && !gone(); beacon.mat.opacity = 0.2 * fade;
    if (floor && floor.update) floor.update(B, dt, d);
    const show = !!e && !e.removed && d < SEE_FAR; rig.root.visible = show; if (!show) return;
    B.clock += dt;
    const at = spec.body ? spec.body(B) : B; e.x = at.x; e.z = at.z; e.y = ground(e.x, e.z); e.yaw = B.yaw;
    e.height = B.phase === 'open' ? DEF.openHeight || DEF.height : DEF.height; e.radius = B.phase === 'open' ? DEF.openRadius || DEF.radius : DEF.radius;
    const fine = hypot(p.x - B.x, p.z - B.z) < 95;
    if (rig.fine !== fine) { rig.fine = fine; rig.root.traverse((o) => { if (o.userData.isOutline) o.visible = fine; }); }       // far away the ink lines are not worth their cost
    spec.pose(rig, B, e, dt);
  }

  const word = () => (gone() || B.phase === 'dead' ? 'gone for now' : fighting() ? (hypot(G.player.pos.x - B.x, G.player.pos.z - B.z) < 45 ? 'fighting you' : 'awake') : spec.words.rest);
  return {
    id: ID, word,
    init(ctx) {
      scene = ctx.scene;
      for (const m of spec.mats) if (!ITEMS[m.id]) ITEMS[m.id] = { type: 'material', sell: m.rarity * 90, worldboss: ID, anyWeapon: true, ...m };
      rig = spec.build(scene); rig.root.visible = false; floor = spec.arena(scene, HOME); beacon = buildBeacon();
      on('hit', onHit); on('defence:parry', onParry);
      on('enemy:despawn', (p) => { if (e && p && p.enemy === e) e = null; });
      on('game:start', () => { remove(); killedAt = -1e9; });
    },
    update(dt) {
      if (!(dt > 0) || !scene || !G.world || !G.player || G.mode === 'title' || G.mode === 'boot') return;
      S.tick(inReach(ID, G.player.pos.x, G.player.pos.z));
      if (S.asking) return;                                  // the room is about to say how it stands
      if (e && gone() && B.phase !== 'dead') remove();
      if (!e && !gone() && (G.mode === 'play' || S.live) && G.sys.enemies && hypot(G.player.pos.x - HOME.x, G.player.pos.z - HOME.z) < SEE_FAR + 20) make();
      if (e && !e.removed && (G.mode === 'play' || S.live)) {
        step(dt);
        if (e && spec.always && api.last()) spec.always(B, dt, api);
        if (e && S.lead && S.live && B.phase !== 'dead') tellAll();
        if (e) bossBar(e, DEF, fighting() && hypot(G.player.pos.x - B.x, G.player.pos.z - B.z) < GIVE_UP, B.stage - 1);
      }
      room(dt); pose(dt);
    },
    mapHtml(mk, icon) { const off = gone(); return mk(HOME.x, HOME.z, 'mk-boss' + (off ? ' done' : ''), icon('boss', off ? '#b9b4c8' : spec.beacon), 'wb:' + ID, DEF.name + ', ' + DEF.title + ' (' + dangerWord(DEF.level) + ', ' + word() + ')'); },
    mapCard() {
      const s = save(), w = word(), a = (HOME.r + 8) / Math.SQRT2;
      return '<div class="q-type">World foe · ' + dangerWord(DEF.level) + '</div><div class="q-name">' + DEF.name + '</div><p class="flavour">' + spec.card[0] + '</p><p>' + spec.card[1] + '</p>' +
        '<p>' + (w === 'gone for now' ? 'Beaten for now, and back within ' + Math.ceil(F.back / 60) + ' minutes.' : 'Friends make the fight longer, and everybody who helps is paid.') + '</p>' + (s.kills ? '<p>Beaten ' + s.kills + (s.kills === 1 ? ' time.' : ' times.') + '</p>' : '') +
        '<div class="det-btns"><button class="btn gold" data-act="mark" data-arg="at:' + (HOME.x + a).toFixed(1) + ',' + (HOME.z + a).toFixed(1) + '">' + 'Go there</button></div>';
    },
    info: () => ({ id: ID, x: B.x, z: B.z, word: word(), phase: B.phase, stage: B.stage, move: B.name, t: B.t, stance: B.stance, hp: e ? e.hp : 0, maxHp: e ? e.maxHp : 0, lead: S.lead, live: S.live, helpers: B.helpers }),
    /** Testing: only the game that leads can start a blow. */
    debug: {
      B, wake, start(name) { const t = nearest(); if (e && t && S.lead) start(name, name === 'final' ? [...spec.aim(B, name, t.q), e.hp / e.maxHp * 100] : spec.aim(B, name, t.q)); }, open() { if (e && S.lead) { B.seq++; open(spec.openFor); } },
      hurt(f) { if (e && !S.live) e.hp = max(1, Math.round(e.maxHp * f)); }, back() { killedAt = -1e9; }, get e() { return e; }, get rig() { return rig; },
    },
  };
}

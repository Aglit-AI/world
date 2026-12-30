// Veyrhowl in the full game. The animal itself is beasts/wolf.js (shared with the lab); this file makes it a real enemy:
// an entry in G.enemies that every hero attack, skill and reaction can hit, whose HP is the truth, and whose blows go
// through combat.enemyAttack (so dashes, wards and knockback all work).
import * as THREE from 'three';
import { G, on, emit, heightAt, inWorld, heroStats, defFactor, activeHeroId } from '../../../core.js';
import { createBeast, BEAST_NAME } from './rigs/wolf.js';
import { WOLF_COURT } from '../geography/lands/lands.js';
import { BEAST_DEF } from './rigs/veyrhowl-def.js';
import * as drama from '../battles/worldboss/drama.js';
import { bossBar } from '../battles/worldboss/bar.js';
import { BEAST_MOVES } from '../battles/timing/rules.js';
import * as light from './veyrlight.js';

const DEF = { ...BEAST_DEF, name: BEAST_NAME, title: 'the wolf before the dawn' };
const CLEAR = 2.4;             // metres kept free around the middle of the animal
const GONE_AFTER = 11;         // seconds the fallen beast stays: the sun has to rise
const NEAR = 60;               // metres in which its name stands at the top
const FINAL = { kind: 'melee', answer: 'parry' }, FOCUS = 0.03;        // its last howl: this share of its health breaks it off, and so does a parry
let scene = null, cur = null;  // cur: { b, e, deadT }
const ground = (x, z) => Math.max(heightAt(x, z), 0);
const pt = new THREE.Vector3(), out = { x: 0, z: 0, hit: false }, shape = { type: 'circle', x: 0, z: 0, radius: 1 }, opts = { dmg: 1, knock: 7, heavy: true, element: 'none' };

const fx = {
  shake: (a) => { const f = G.sys.fx; if (f && f.shake) f.shake(a * 0.5); },
  roar: () => {},
  toast: (text) => emit('toast', { text, kind: 'info' }),
  // the lab counts blows out of 100 HP: scale them to this hero's health, about a fifth of it for a solid hit
  hitPlayer(d) {
    if (!cur) return;
    const e = cur.e, st = heroStats(activeHeroId()), p = G.player.pos;
    if (e._net && !target.own && Math.hypot(p.x - target.pos.x, p.z - target.pos.z) > 2.2) return;   // co-op: it struck somebody else
    opts.dmg = (st.maxHp * d / 135) / Math.max(1, e.atk * defFactor(st.def, e.level));
    shape.x = p.x; shape.z = p.z;                        // the animal already decided that it connected
    const dx = p.x - e.x, dz = p.z - e.z, l = Math.hypot(dx, dz) || 1; shape.x -= dx / l * 0.6; shape.z -= dz / l * 0.6;
    G.sys.combat.enemyAttack(e, shape, opts);
  },
};

// a blow around a place, for this player alone: fire on the ground, and the end of its last howl. True if it was near enough to matter.
fx.area = (d, x, z, r, h, heavy) => {
  if (!cur || !cur.e.alive) return false;
  const e = cur.e, st = heroStats(activeHeroId()), p = G.player.pos;
  if (Math.hypot(p.x - x, p.z - z) > r || p.y - ground(p.x, p.z) > h || G.player.state === 'dead') return false;
  soft.dmg = (st.maxHp * d / 135) / Math.max(1, e.atk * defFactor(st.def, e.level)); soft.heavy = heavy; soft.knock = heavy ? 11 : 2; soft.kind = heavy ? undefined : 'fire';
  const dx = p.x - x, dz = p.z - z, l = Math.hypot(dx, dz) || 1; shape.x = p.x - dx / l * 0.6; shape.z = p.z - dz / l * 0.6;
  if (heavy) G.sys.combat.enemyAttack(e, shape, soft); else if (!(G.player.iframeT > 0)) { const a = e._atk; e._atk = null; G.sys.combat.enemyAttack(null, shape, { ...soft, atk: e.atk, level: e.level }); e._atk = a; }
  return true;
};
const soft = { dmg: 1, knock: 2, heavy: false, element: 'none', kind: undefined };

function drop() { light.hide(); if (!cur) return; const c = cur; cur = null; drama.last.end(c.e); bossBar(c.e, DEF, false); try { c.b.dispose(); } catch (err) { console.warn('[veyrhowl] dispose', err); } }

export const active = () => (cur && cur.e.alive ? cur.e : null);

/** The animal behind the enemy record, for films and tests. */
export const beast = () => (cur ? cur.b : null);

/** Bring the beast to (x, z). One at a time: an older one leaves first. */
export function summon(x, z, level) {
  if (!scene) return null;
  if (cur) G.sys.enemies.despawn(cur.e);
  drop();
  const p = G.player.pos, st = heroStats(activeHeroId()), b = createBeast(scene, ground, fx);
  b.x = x; b.z = z; b.yaw = Math.atan2(p.x - x, p.z - z);
  const hp = Math.max(DEF.hp, Math.round(st.atk * DEF.hpPerAtk));
  const e = {
    id: 0, defId: DEF.id, def: DEF, name: BEAST_NAME, tag: DEF.tag, level: Math.max(1, level | 0), elite: true, boss: false, external: true,
    x, y: ground(x, z), z, yaw: b.yaw, radius: DEF.radius, height: DEF.height, hover: 0, hp, maxHp: hp, atk: DEF.atk, defense: DEF.def,
    poise: DEF.poise, maxPoise: DEF.poise, shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, staggerT: 0, knockX: 0, knockZ: 0,
    hitFlash: 0, taunt: null, invuln: false, hidden: false, state: 'chase', stateT: 0, aggro: true, alive: true, removed: false,
    campId: null, group: 'summon', spawnX: x, spawnZ: z, mesh: null, _pass: true, _practice: true,
  };
  cur = { b, e, deadT: 0 };
  G.sys.enemies.adopt(e);
  return e;
}

/** One of its blows was turned: it is thrown back over its own paws. Three dashes in a row go on; only the last of them stops it. */
function turned(perfect) {
  const { b, e } = cur, n = b.s.name, mine = !e._net || e._net.mine; b.flinch(perfect ? 1 : 0.7, b.side);
  if (mine && e.alive && (n === 'rake' || n === 'bite' || n === 'whip' || (n === 'weave' && b.s.bn === 2))) { b.setState('stagger'); b.s.k = perfect ? 0.5 : 0.3; }
}
function fallen() {
  const { b, e } = cur;
  if (cur.wild) lastDay = G.time.day;
  b.hp = 1; b.damage('body', 50); cur.deadT = 0; e._atk = null; bossBar(e, DEF, false); drama.fall(e);
}

function onHit(p, from) {
  if (!cur || !p || p.target !== 'enemy' || p.enemy !== cur.e || p.blocked || !(p.amount > 0)) return;
  const { b, e } = cur, pos = from && from.x !== undefined ? from : G.player.pos;
  const side = Math.sin(Math.atan2(pos.x - e.x, pos.z - e.z) - b.yaw) > 0 ? -1 : 1;
  if (p.killed) { b.joltS = side; fallen(); return; }
  const share = p.amount / e.maxHp; if (share > 0.006) b.flinch(0.25 + share * 28, side);     // it feels what is worth feeling
  // Area hits report the middle of the body: use the spot in front of the hero instead, as a sword would find it.
  if (Math.hypot(p.x - e.x, p.z - e.z) < 0.05) { const dx = e.x - pos.x, dz = e.z - pos.z, l = Math.hypot(dx, dz) || 1, r = Math.min(1.3, l); pt.set(pos.x + dx / l * r, pos.y + 1.1, pos.z + dz / l * r); } else pt.set(p.x, p.y, p.z);
  const part = b.queryHit(pt, 1.5), k = b.maxHp / e.maxHp;
  b.hp = 1e9;                                            // part damage only: HP is the enemy record's business
  const r = b.damage(part ? part.id : 'body', p.amount * k);
  if (r && r.dealt > p.amount * k) e.hp = Math.max(1, e.hp - Math.round(r.dealt / k - p.amount));   // weak spots hurt more
}

// ---- co-op (src/net/mobs.js): one client runs the animal, the others copy its moves and its place ----
const MOVES = ['chase', 'roar', 'bite', 'pounce', 'rake', 'weave', 'whip', 'howl', 'stagger', 'topple', 'idle', 'dawn'];
const target = { pos: { x: 0, y: 0, z: 0, up: true }, own: true };       // whoever it is after
let order = null;
export const coop = {
  send: () => {},                       // (kind, enemy, data)
  target: null, follow: null,           // as in enemies.js
  order(e, q) { if (cur && cur.e === e) order = q; },
  /** Somebody else's blow, on the client that runs it: broken parts and stumbles count for everyone. */
  struck(e, amount, x, z) { if (cur && cur.e === e && e.alive) { const p = G.player.pos, ev = { target: 'enemy', enemy: e, amount, x: e.x, y: 0, z: e.z }, hp = e.hp; onHit(ev, { x, y: p.y, z }); e.hp = hp; } },
  /** The room says it is dead. */
  fall(e) { if (cur && cur.e === e) { e.alive = false; e.hp = 0; if (!cur.b.dead) fallen(); } },
};
const wordOf = (b, e) => { const s = b.s; return s.name === 'stagger' ? Math.round((s.k === undefined ? 0.7 : s.k) * 100) : s.name === 'dawn' ? Math.round(e.hp / e.maxHp * 1000) : s.long || s.n ? 1 : 0; };
function coopStep(dt) {
  const { b, e } = cur, own = G.player.pos, mine = e._net.mine, T = target.pos;
  T.x = own.x; T.y = own.y; T.z = own.z; T.up = true; target.own = true;
  if (coop.target) target.own = coop.target(e, T) !== false;
  if (order && !mine && G.time.now >= order.at) { const n = MOVES[order.i]; b.setState(n || 'chase'); if (order.s === 1 && n === 'bite') b.s.n = 1; if (n === 'stagger') b.s.k = Math.min(100, order.s) / 100; if (n === 'topple') b.s.long = order.s === 1; if (n === 'dawn') cur.from = order.s / 1000; order = null; }
  const was = b.s, name = was.name;
  b.update(dt, target);
  if (!e.alive) return;
  if (mine) {
    order = null;
    if (b.s !== e._net.move && b.s.name !== 'chase' && MOVES.indexOf(b.s.name) >= 0) coop.send('foe', e, { i: MOVES.indexOf(b.s.name), y: b.yaw, x: T.x, z: T.z, s: wordOf(b, e) });
    e._net.move = b.s;
    return;
  }
  if (b.s !== was && b.s.name !== name && ['chase', 'stagger', 'topple', 'dead', 'roar'].indexOf(b.s.name) < 0) b.setState('chase');   // only its keeper picks the next move
  const s = coop.follow ? coop.follow(e) : null;
  if (s) { b.x = s.x; b.z = s.z; if (b.s.name === 'chase') b.yaw = s.yaw; }
}

export function init(ctx) {
  scene = ctx.scene; light.build(scene);
  on('hit', onHit);
  on('defence:parry', (p) => { if (cur && p && p.enemy === cur.e) turned(p.perfect); });
  on('net:parry', (m) => { if (m && m.c === 0 && cur && cur.e._net && cur.e._net.id === m.e) turned(false); });      // a friend's
  on('enemy:despawn', (p) => { if (cur && p && p.enemy === cur.e) drop(); });
}

/** Its last howl (drama.js counts what breaks it). Whoever runs the animal lays it down; the others hear of it. */
function lastHowl(b, e) {
  const on = b.s.name === 'dawn' && b.s.t < b.DAWN, mine = !e._net || e._net.mine;
  if (on && cur.final !== b.s && !b.s.told) { cur.final = b.s; drama.last.begin(e, { focus: FOCUS, by: 'Break its last howl, or parry it', from: mine ? 0 : cur.from }); }
  if (b.s.name === 'dawn' && cur.final === b.s) {
    if (drama.last.broken(e)) { drama.last.end(e, true); cur.final = null; b.s.told = true; if (mine) lay(b); }
    else if (b.s.t > b.DAWN + 0.12) { drama.last.end(e, false); cur.final = null; }
  } else if (cur.final) { drama.last.end(e, true); cur.final = null; }
  if (drama.last.late(e) && mine && b.s.name === 'dawn') lay(b);            // a friend's parry, heard a moment later
}
function lay(b) { b.setState('topple'); b.s.long = 1; emit('toast', { text: BEAST_NAME + "'s last howl breaks. Now!", kind: 'good' }); }

/** Says when its next blow lands, so that src/timing shows its sign on the beat of what the body does. */
const word = { kind: 'melee', answer: undefined, windup: 0, active: 0.2, lands: 0, reach: 99, radius: 99, arc: 9 };
function tell(b, e) {
  const n = b.s.name, m = n === 'dawn' ? FINAL : BEAST_MOVES[n], left = b.lands - b.s.t;
  if (e.alive && m && b.lands >= 0 && left <= 0 && e._atk === word && e.stateT < word.lands) G.player.climb?.strike?.(e);
  if (e.alive && m && b.lands >= 0 && left > -0.3 && left < 1.6) { word.kind = m.kind; word.answer = m.answer; word.windup = word.lands = b.lands; e._atk = word; e._atkI = b.blow; e.state = 'windup'; e.stateT = b.s.t; }
  else { e._atk = null; if (e.alive && !e._made) e.state = n === 'stagger' || n === 'topple' ? 'stagger' : 'chase'; else if (e.state === 'windup') e.state = 'chase'; }
}

// The room owns the encounter online. Keep the single-player rig out of
// memory until somebody walks onto the shelf. Practice calls stay independent.
let lastDay = -1;
on('mode:changed', ({mode}) => { if (mode === 'title') lastDay = -1; });
export function update(dt) {
  if (!(dt > 0)) return;
  if (!cur || cur.wild) {
    const home = WOLF_COURT, p = G.player.pos;
    const d = Math.hypot(p.x-home.x,p.z-home.z);
    if (cur && (G.sys.net?.live || d > home.leave)) {
      G.sys.enemies.despawn(cur.e);
      return;
    }
    if (!cur && G.mode === 'play' && !G.sys.net?.live && d <= home.wake && lastDay !== G.time.day) {
      const e = summon(home.x,home.z,G.party.heroes[activeHeroId()].level);
      if (e) cur.wild = true;
    }
  }
  if (!cur) return;
  const { b, e } = cur;
  if (e.removed) { drop(); return; }
  if (e.alive) {
    b.hp = Math.max(1, e.hp / e.maxHp * b.maxHp);
    if (!b.enraged && b.hp < b.maxHp * 0.5) b.damage('body', 0);          // crosses into its second phase
    if (e.staggerT > 0) { const k0 = e.staggerT; e.staggerT = 0; if (b.s.name !== 'topple' && b.s.name !== 'roar' && b.s.name !== 'dawn') { const k = Math.min(1, 0.4 + k0 * 0.3); if (b.s.name !== 'stagger' || (b.s.k || 0) < k) { b.setState('stagger'); b.s.k = k; } } }
    else if (b.enraged && !b.low && b.hp < b.maxHp / 3) b.damage('body', 0);     // and into its last
    lastHowl(b, e);
  }
  if (e._made) { const rest = !(e._manner && e._struck); b.debugFreeze = rest; if (rest && e.alive && b.s.name !== 'idle') b.setState('idle'); }      // a guest of the own world: it only stands and breathes until struck
  const ox = b.x, oz = b.z;
  if (e._net) coopStep(dt); else b.update(dt, G.player);
  e._move = b.s.name; e._moveT = b.s.t; e._rage = b.rage; tell(b, e);
  if (!e._made && e.alive) bossBar(e, DEF, Math.hypot(e.x - G.player.pos.x, e.z - G.player.pos.z) < NEAR, b.low ? 2 : b.enraged ? 1 : 0);
  // it obeys the land: no deep water, no cliffs, round trees and houses
  const w = G.sys.world, r = w.resolveCircle(b.x, b.z, 1.2, out) || out;
  if (r.hit) { b.x = r.x; b.z = r.z; }
  const d = Math.hypot(b.x - ox, b.z - oz);
  if (d > 1e-5 && (heightAt(b.x, b.z) < -0.6 || !inWorld(b.x, b.z, 6) || (e._made && G.sys.home && !G.sys.home.owns(b.x, b.z, 1)) || heightAt(b.x, b.z) - heightAt(ox, oz) > Math.max(0.25, d * 1.3))) { b.x = ox; b.z = oz; }
  if (e.alive) {                                         // nobody stands inside it: the hero is eased out from under its chest
    const p = G.player.pos, dx = p.x - b.x, dz = p.z - b.z, l = Math.hypot(dx, dz);
    if (l < CLEAR && l > 0.01 && p.y - ground(p.x, p.z) < 2.5) {
      const k = l + Math.min(CLEAR - l, 9 * dt), x = b.x + dx / l * k, z = b.z + dz / l * k, q = w.resolveCircle(x, z, 0.4, out) || out;
      p.x = q.x; p.z = q.z;
    }
  }
  e.x = b.x; e.z = b.z; e.yaw = b.yaw; e.y = ground(b.x, b.z); e.hitFlash = 0;
  light.live(e, b, dt, !!e._made && !e._struck);
  if (!e.alive) { cur.deadT += dt; if (cur.final) { drama.last.end(e); cur.final = null; } if (cur.deadT > GONE_AFTER) G.sys.enemies.despawn(e); }
}

// Veyrhowl in the full game. The animal itself is beasts/wolf.js (shared with the lab); this file makes it a real enemy:
// an entry in G.enemies that every hero attack, skill and reaction can hit, whose HP is the truth, and whose blows go
// through combat.enemyAttack (so dashes, wards and knockback all work).
import * as THREE from 'three';
import { G, on, emit, heightAt, inWorld, heroStats, defFactor, activeHeroId } from '../core.js';
import { createBeast, BEAST_NAME } from './beasts/wolf.js';
import { BEAST_DEF } from './beasts/veyrhowl-def.js';

const DEF = { ...BEAST_DEF, name: BEAST_NAME };
const CLEAR = 2.4;             // metres kept free around the middle of the animal
const GONE_AFTER = 7;          // seconds the fallen beast stays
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
    opts.dmg = (st.maxHp * d / 110) / Math.max(1, e.atk * defFactor(st.def, e.level));
    shape.x = p.x; shape.z = p.z;                        // the animal already decided that it connected
    const dx = p.x - e.x, dz = p.z - e.z, l = Math.hypot(dx, dz) || 1; shape.x -= dx / l * 0.6; shape.z -= dz / l * 0.6;
    G.sys.combat.enemyAttack(e, shape, opts);
  },
};

function drop() { if (!cur) return; const c = cur; cur = null; try { c.b.dispose(); } catch (err) { console.warn('[veyrhowl] dispose', err); } }

export const active = () => (cur && cur.e.alive ? cur.e : null);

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

function onHit(p, from) {
  if (!cur || !p || p.target !== 'enemy' || p.enemy !== cur.e || p.blocked || !(p.amount > 0)) return;
  const { b, e } = cur, pos = from && from.x !== undefined ? from : G.player.pos;
  if (p.killed) { b.hp = 1; b.damage('body', 50); cur.deadT = 0; return; }
  // Area hits report the middle of the body: use the spot in front of the hero instead, as a sword would find it.
  if (Math.hypot(p.x - e.x, p.z - e.z) < 0.05) { const dx = e.x - pos.x, dz = e.z - pos.z, l = Math.hypot(dx, dz) || 1, r = Math.min(1.3, l); pt.set(pos.x + dx / l * r, pos.y + 1.1, pos.z + dz / l * r); } else pt.set(p.x, p.y, p.z);
  const part = b.queryHit(pt, 1.5), k = b.maxHp / e.maxHp;
  b.hp = 1e9;                                            // part damage only: HP is the enemy record's business
  const r = b.damage(part ? part.id : 'body', p.amount * k);
  if (r && r.dealt > p.amount * k) e.hp = Math.max(1, e.hp - Math.round(r.dealt / k - p.amount));   // weak spots hurt more
}

// ---- co-op (src/net/mobs.js): one client runs the animal, the others copy its moves and its place ----
const MOVES = ['chase', 'roar', 'bite', 'pounce', 'rake', 'weave', 'whip', 'howl', 'stagger', 'topple', 'idle'];
const target = { pos: { x: 0, y: 0, z: 0, up: true }, own: true };       // whoever it is after
let order = null;
export const coop = {
  send: () => {},                       // (kind, enemy, data)
  target: null, follow: null,           // as in enemies.js
  order(e, q) { if (cur && cur.e === e) order = q; },
  /** Somebody else's blow, on the client that runs it: broken parts and stumbles count for everyone. */
  struck(e, amount, x, z) { if (cur && cur.e === e && e.alive) { const p = G.player.pos, ev = { target: 'enemy', enemy: e, amount, x: e.x, y: 0, z: e.z }, hp = e.hp; onHit(ev, { x, y: p.y, z }); e.hp = hp; } },
  /** The room says it is dead. */
  fall(e) { if (cur && cur.e === e) { e.alive = false; e.hp = 0; cur.b.hp = 1; cur.b.damage('body', 50); cur.deadT = 0; } },
};
function coopStep(dt) {
  const { b, e } = cur, own = G.player.pos, mine = e._net.mine, T = target.pos;
  T.x = own.x; T.y = own.y; T.z = own.z; T.up = true; target.own = true;
  if (coop.target) target.own = coop.target(e, T) !== false;
  if (order && !mine && G.time.now >= order.at) { const n = MOVES[order.i]; b.setState(n || 'chase'); if (order.s === 1 && n === 'bite') b.s.n = 1; order = null; }
  const was = b.s, name = was.name;
  b.update(dt, target);
  if (!e.alive) return;
  if (mine) {
    order = null;
    if (b.s !== e._net.move && b.s.name !== 'chase' && MOVES.indexOf(b.s.name) >= 0) coop.send('foe', e, { i: MOVES.indexOf(b.s.name), y: b.yaw, x: T.x, z: T.z, s: b.s.n ? 1 : 0 });
    e._net.move = b.s;
    return;
  }
  if (b.s !== was && b.s.name !== name && ['chase', 'stagger', 'topple', 'dead', 'roar'].indexOf(b.s.name) < 0) b.setState('chase');   // only its keeper picks the next move
  const s = coop.follow ? coop.follow(e) : null;
  if (s) { b.x = s.x; b.z = s.z; if (b.s.name === 'chase') b.yaw = s.yaw; }
}

export function init(ctx) {
  scene = ctx.scene;
  on('hit', onHit);
  on('enemy:despawn', (p) => { if (cur && p && p.enemy === cur.e) drop(); });
}

export function update(dt) {
  if (!cur || !(dt > 0)) return;
  const { b, e } = cur;
  if (e.removed) { drop(); return; }
  if (e.alive) {
    b.hp = Math.max(1, e.hp / e.maxHp * b.maxHp);
    if (!b.enraged && b.hp < b.maxHp * 0.5) b.damage('body', 0);          // crosses into its second phase
    if (e.staggerT > 0) { e.staggerT = 0; if (b.s.name !== 'topple' && b.s.name !== 'roar') b.setState('stagger'); }
  }
  if (e._made) { const rest = !(e._manner && e._struck); b.debugFreeze = rest; if (rest && e.alive && b.s.name !== 'idle') b.setState('idle'); }      // a guest of the own world: it only stands and breathes until struck
  const ox = b.x, oz = b.z;
  if (e._net) coopStep(dt); else b.update(dt, G.player);
  e._move = b.s.name; e._moveT = b.s.t; e._rage = b.rage;   // read by src/timing to show when its blows land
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
  if (!e.alive) { cur.deadT += dt; if (cur.deadT > GONE_AFTER) G.sys.enemies.despawn(e); }
}

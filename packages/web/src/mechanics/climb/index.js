// =============================================================================
// World — climb/index.js
// Walls, roofs and everything else that is built can be stood on and climbed over (CLIMB.md). world.js, home/ and build/ tell this module
// what stands where; player.js hands it each frame before its own steps. P.climb = the hooks player.js calls, P.stepUp = how high feet step.
// =============================================================================
import { G, on, emit, heightAt } from '../../core.js';
import { createStore, createSolids, fits, box, round } from './solids.js';
import { createMover, CLIMB } from './moves.js';
import { giantMover } from './giants.js';

export { box, round };
/** What the island itself holds: filled by world.js while it builds. */
export const land = createStore();
export const solids = createSolids([land]);
/** One more source of solids: { near(x, z, r, visit) }. */
export function addSource(src) { if (!solids.sources.includes(src)) solids.sources.push(src); return src; }

const P = G.player, body = { x: 0, y: 0, z: 0, yaw: 0 }, i = { wx: 0, wz: 0, wm: 0, mx: 0, mz: 0, base: '', vx: 0, vz: 0, vy: 0, jump: false, drop: false, t: 0, hands: true, breath: 1 };
let vaultLanding = 0;
let saidAt = -99, said = '', mover = null, giant = null, hands = null, name = null, lastY = 0, pace = 0, S = null;
function say(text) { const t = G.time.now; if (t - saidAt < (text === said ? 6 : 1.5)) return; saidAt = t; said = text; emit('toast', { text, kind: 'info' }); }
const carrying = () => { const c = G.sys.carry; return !!(c && c.state && c.state()); };
const ON_FEET = { ground: 1, dash: 1, action: 1 };

/** Before the steps of player.js. true: this frame's place is already decided. */
function step(dt, act, s, wx, wz, wm) {
  vaultLanding = s.base === 'air' ? Math.max(0,vaultLanding-dt) : 0;
  S = s; const p = P.pos, v = P.vel, free = !P.deck && !P.seat && !s.dead && !s.stunned;
  P.stepUp = ON_FEET[s.base] ? CLIMB.step : CLIMB.air; name = null;
  if (!mover) return false;
  if (giant.shakeOff(s,dt)) { mover.stop(); return true; }
  if (!free || (mover.now && !(s.base === 'climb' || s.base === 'air'))) { mover.stop(); giant.stop(); return false; }
  if (s.base === 'air' && v.y > 0 && !mover.now && solids.ceiling(p.x, p.z, p.y) - 1.65 < p.y) v.y = 0;                  // a roof overhead stops a jump
  // Earth already resolves each step against its actual rise and walls.
  // A nearby higher deck or curb must not slow a level stride beside it.
  if (!G.sys.real && ON_FEET[s.base]) {
    const f = solids.floor(p.x, p.z, p.y + 0.05);
    if (f > heightAt(p.x, p.z) + 0.5 && Math.abs(f - p.y) < 0.2) {
      const h = solids.floor(p.x + wx * 0.3, p.z + wz * 0.3, p.y + 0.6, 0.05);
      if (h - f > 0.12) {
        // A sampled stair may rise as fast as a roof. Its tread is a walk.
        const support = solids.at(p.x, p.z, f - .04);
        if (!support?.tilt && !support?.stair) s.moveMul *= .62;
      }
    }
  }
  // Riders keep their hands on the reins. A carried object also prevents high climbs.
  i.hands = !P.ride && !(s.climbCdT > 0) && !s.sliding; if (i.hands && carrying() && (G.sys.real || s.base === 'glide' || s.base === 'air' || mover.now === 'hang' || mover.now === 'wall')) { i.hands = false; if (mover.now === 'hang' || mover.now === 'wall') mover.stop(); }
  // A thick pedestal can sit immediately behind a gallery wall. Walking
  // into that wall must not start an automatic exterior climb.
  i.jumpFlight = s.base === 'air' && s.jumped;
  i.monument = !!G.sys.real?.inMonument;
  i.walkUp = G.sys.real ? Math.max(0.4, P.shape?.r || 0) : 0;
  i.terrain = i.walkUp && !i.monument && s.base === 'ground' && !P.shape && s.landLockT <= 0 &&
    !G.sys.real.stairFooting?.(p.x,p.z) && !G.sys.real.supportedWalk?.(p.x,p.z,p.y);
  i.wx = wx; i.wz = wz; i.wm = wm; i.mx = act.moveX || 0; i.mz = act.moveZ || 0; i.base = s.base; i.vx = v.x; i.vz = v.z; i.vy = v.y; i.jump = !!act.jump; i.drop = !!act.drop; i.t = s.baseT; i.breath = s.exhausted ? 0 : P.stamina;
  if (s.base === 'glide') {
    if (!s.flyHit || !i.hands || i.drop || act.attack || i.breath <= 0) return false;
    i.wx = s.flyNX; i.wz = s.flyNZ; i.wm = 1; i.jump = false;
    i.walkUp = Math.max(.4, P.shape?.r || 0);
  }
  body.x = p.x; body.y = p.y; body.z = p.z; body.yaw = P.yaw;
  const was = mover.now || giant.on;
  const r = (!mover.now && giant.step(dt, i, body)) || mover.step(dt, i, body); if (!r) return false;
  if (s.base === 'glide') {
    s.active?.flap?.(0, 'ground');
    s.flyHit = false; s.holdLatch = true; s.glideCdT = .3;
  }
  if (!was && mover.now === 'wall') say('Climbing · Forward to ascend · X to drop');
  if (!was) { P.sprinting = false; s.jumpBufT = 0; s.hop = 0; s.stowT = 0.001; P.action = null; }
  v.x = (body.x - p.x) / dt; v.y = (body.y - p.y) / dt; v.z = (body.z - p.z) / dt; p.x = body.x; p.y = body.y; p.z = body.z; P.yaw = body.yaw; P.fallStart = p.y;
  if (r.cost) { P.stamina = Math.max(0, P.stamina - r.cost * (s.costMul || 1)); }
  if (s.base !== r.base) { s.base = r.base; s.baseT = 0; s.waterFrom = s.waterY; s.shoreLift = 0; }
  s.jumped = false; s.coyoteT = 0; s.climbSpeed = r.speed || 0; name = r.done ? null : r.anim; P.grounded = false;
  if (was === 'vault' && r.done && r.base === 'air') vaultLanding = .55;
  if (r.done && r.jumped) s.climbCdT = 0.45;
  if (r.done) { v.x = r.vx; v.y = r.vy; v.z = r.vz; s.graceT = Math.max(s.graceT, 0.2); s.holdLatch = true; s.jumped = !!r.jumped; s.jumpBufT = 0; if (r.base === 'ground') P.grounded = true; else P.airTime = 0; if (r.vy === 0 && r.base === 'air') s.climbCdT = 0.4; }
  return true;
}
/** After the steps: the picture glides over a stair instead of jumping up it, and the body takes the pose of the move. */
function late(s, anim) {
  const y = P.pos.y, d = y - lastY; if (ON_FEET[s.base] && Math.abs(d) > 0.1 && Math.abs(d) < 0.6 && !mover.now) s.hopVis -= d; lastY = y;
  if (P.deck) giant.stop();
  if (hands) hands.rest(P.hum, giant.edge() || mover.edge);
  return name && anim && anim !== 'death' && anim !== 'hit' ? name : anim;
}

export function init() {
  mover = createMover(solids, heightAt, say); P.stepUp = CLIMB.air;
  giant = giantMover(solids, say);
  P.floors.push(giant.floor);
  // A toe pad must not borrow the higher return flight across a rail.
  P.floors.push((x, z, y) => {
    const turn = G.sys.real?.stairFooting?.(x, z);
    return solids.floor(x, z, y + (turn ? Math.min(.23, P.stepUp) : P.stepUp), turn ? .001 : .3,
      G.sys.real && !P.ride && !i.drop && (P.grounded || P.vel.y <= 0) ? y : -Infinity);
  });
  P.climb = { step, late, strike: giant.strike, get rise() { return mover.rise; }, get poseTime() { return mover.poseTime; }, get on() { return mover.now !== null || giant.on; } };           // on: the body is on something built, upright whatever the ground's slope
  import('./hands.js').then((m) => { hands = m; }).catch((err) => console.warn('[climb] hands', err));
  // Cushion short vaults without adding a movement lock. The normal
  // landing system owns harder impacts, rolls and surface effects.
  on('player:land', ({speed}) => {
    if (vaultLanding > 0 && S && speed > 2 && speed <= 8 && !P.ride)
      S.landAnimT = Math.max(S.landAnimT,.09+.01*speed);
    vaultLanding = 0;
  });
  on('enemy:attack', ({ enemy, phase }) => { if (phase === 'strike') giant.strike(enemy); });
  on('mode:changed', () => { if (G.mode === 'title' || G.mode === 'dead') giant.stop(); });
  on('player:teleport', () => { vaultLanding = 0; mover.stop(); giant.stop(); lastY = P.pos.y; });
}
/** For the checks and the Try things panel. */
export const debug = () => ({ move: mover && mover.now, floor: solids.floor(P.pos.x, P.pos.z, P.pos.y + 0.1), solids: land.all.length, sources: solids.sources.length });

/** Built things of the island as rows for the server (static.js); trees and people are left out. tools: G.sys.climb.bake() */
export function bake() {
  const n = (v) => (v === Infinity || v === -Infinity ? null : Math.round(v * 100) / 100);
  return land.all.filter((q) => q.kind !== 'plant').map((q) => [q.r !== undefined ? 0 : 1, n(q.x), n(q.z), ...(q.r !== undefined ? [n(q.r), 0, 0] : [n(q.hx), n(q.hz), Math.round(Math.atan2(q.s, q.c) * 1e4) / 1e4]), n(q.lo), n(q.top), q.kind, ...(q.ridge ? [q.ridge, n(q.rise)] : q.dome ? ['o', n(q.dome)] : [])]);
}

// Cross a real overhead surface only where a body can stand on its upper face.
export function rise() {
  if (G.mode!=='play' || P.state!=='ground' || P.ride || P.seat || P.deck || carrying() || G.sys.temples?.info?.().inside) {
    say('Stand on foot under an outdoor roof or raised floor.'); return;
  }
  const {x,y,z}=P.pos, low=solids.ceiling(x,z,y+1.3);
  if (!Number.isFinite(low) || low-y>14) { say('Find a ceiling within 14 metres overhead.'); return; }
  const top=solids.column(x,z,low+.04);
  if (!Number.isFinite(top) || top-y>16 || top<=low || !fits(solids,x,z,top+.05,heightAt)) { say('No clear landing above. Move under another section.'); return; }
  for(const h of [y,top]) G.sys.fx?.spawn('ring',{x,y:h+.1,z,radius:2.4,element:'bloom',dur:.65});
  P.pos.y=top+.03; P.vel.x=P.vel.y=P.vel.z=0; P.fallStart=lastY=P.pos.y;
  G.sys.fx?.spawn('aura',{follow:P,element:'bloom',dur:.7,count:8});
}

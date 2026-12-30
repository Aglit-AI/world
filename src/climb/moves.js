// =============================================================================
// World — climb/moves.js
// Getting over things (CLIMB.md): vault, step up, catch an edge, pull up, climb a wall, let go. Pure, so node can play it (climb/check.mjs).
// createMover(S, ground, say) -> step(dt, i, b): b = { x, y, z, yaw } is moved while a move runs. Returns null when the hero is free, else
//   { base, anim, speed }   the frame is taken; or   { done: true, base, vx, vy, vz }   the move has just ended there.
// i = { wx, wz, wm: the wish; mx, mz: the stick; base, vx, vz, vy, jump, drop, t: seconds in this base, hands: free to grip, breath: stamina left }
// =============================================================================
import { survey, fits, overlapsColumn } from './solids.js';

export const CLIMB = Object.freeze({
  step: 0.45,        // feet simply step onto this
  air: 0.12,         // and in the air onto this
  vault: 1.45,       // a run carries over or onto this
  thin: 1.0,         // thicker than this: stand on it instead of passing over
  mantle: 1.0,       // in the air: this far above the feet is one push of the hands
  reach: 2.0,        // hands catch an edge this far above the feet
  hang: 1.85,        // feet below the edge while hanging
  body: 0.42, speed: 2.5, leap: 2.6, leapTime: 0.3, cost: 6.5, leapCost: 18, hangCost: 2,
});
const AUTO = { wall: 1, rock: 1, roof: 1, smooth: 1 }, sin = Math.sin, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;

export function createMover(S, ground, say = () => {}) {
  let m = null, pressed = null, push = 0, wait = 0; const _o = { x: 0, z: 0, hit: false };
  // World-space origin and normal of a continuous grounded press.
  let pressX = 0, pressZ = 0, pressNX = 0, pressNZ = 0;
  const end = (base, vx = 0, vy = 0, vz = 0) => { m = null; push = 0; return { done: true, base, vx, vy, vz }; };
  const face = (b, ux, uz, dt) => { let d = Math.atan2(ux, uz) - b.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); b.yaw += d * (1 - Math.exp(-16 * dt)); };
  /** A way through points [x, y, z, at]; at = 0..1 of the time. */
  const go = (k, pts, dur, exit, u) => { m = { k, pts, dur, exit, t: 0, ux: u[0], uz: u[1] }; };

  function over(b, v, u, pace) {                      // both feet pass over a thin wall without stopping
    const L = v.lip, need = Math.hypot(v.over.x-b.x, v.over.z-b.z);
    // Give the knees time to fold even when starting against a thin rail.
    // Ease forward under the hands, then carry through at the exit speed.
    const dur = Math.max(.31 + .11 * (L.y - b.y), need / pace);
    const exit = Math.min(pace, 1.6 * need / dur);
    // Invert the horizontal curve at the near edge so thicker obstacles
    // cannot meet the feet before the rise finishes.
    const crest = Math.min(.56, (Math.sqrt(.16 + 2.4 * Math.max(0, L.e) / need) - .4) / 1.2);
    go('vault', [[b.x, b.y, b.z, 0], [L.x, L.y + .08, L.z, Math.max(.32, crest)],
      [b.x + u[0] * need, L.y + .03, b.z + u[1] * need, 1]],
      dur, ['air', u[0] * exit, -1.5, u[1] * exit], u);
    m.rise = L.y-b.y;
    if (m.rise > .55) m.lip = L;
  }
  function onto(b, v, u, dur, pace) {
    const L = v.lip;
    go('vault', [[b.x, b.y, b.z, 0], [L.x - u[0] * .15, L.y + .05, L.z - u[1] * .15, .6],
      [v.land.x, v.land.y, v.land.z, 1]], Math.max(dur, .29 + .1 * (L.y - b.y)),
      ['ground', u[0] * pace, 0, u[1] * pace], u);
    m.rise = L.y-b.y;
  }
  function pull(b, v, u) {
    const L = v.lip, rise = L.y - b.y;
    const point = (gap, y, t) => [L.x - u[0]*gap, y, L.z - u[1]*gap, t];
    // Reach before loading the arms. Keep hips outside the stone until
    // the leading knee has cleared it, then bring the trailing foot up.
    const gap = Math.hypot(L.x-b.x,L.z-b.z);
    const dur = .48 + .21 * rise + .22 * Math.max(0,gap-.45);
    go('pull', [[b.x,b.y,b.z,0],
      point(Math.min(.42,gap), Math.max(b.y,L.y-1.82), .18),
      point(.35, L.y-Math.min(.86,rise*.66), .48),
      point(.16, L.y-.25, .68),
      point(-.09, L.y+.035, .82),
      [v.land.x,v.land.y,v.land.z,1]], dur, ['ground',0,0,0], u);
    m.lip = L;
    m.rise = rise;
  }

  // A retaining face may be a steep strip in the terrain mesh. Sample
  // across it at boot scale, before the wider slope filter averages it
  // together with the flat ground on either side.
  let pressTime = 0, lastX = 0, lastZ = 0;
  function terrace(dt, i, b, u) {
    const [ux,uz] = u;
    if (ux*lastX + uz*lastZ < .92) pressTime = 0;
    lastX = ux; lastZ = uz;
    const at = d => ground(b.x+ux*d,b.z+uz*d);
    if (at(.62)-b.y < .48 || Math.abs(at(0)-b.y) > .15) {
      pressTime = 0; return false;
    }
    pressTime += dt;
    if (!i.jump && pressTime < .12) return false;
    let prev = b.y, edge = 0, steep = false;
    for (let n=1; n<=10; n++) {
      const d = n*.08, y = at(d);
      if (y-prev > .19) steep = true;
      if (steep && Math.abs(y-prev) < .045) { edge = d-.08; break; }
      prev = y;
    }
    const rise = prev-b.y;
    if (!edge || edge > .62 || rise < .53 || rise > CLIMB.reach+.48) return false;
    const x=b.x+ux*edge, z=b.z+uz*edge, lx=x+ux*.4, lz=z+uz*.4;
    const y=ground(lx,lz);
    // Both hands need a rim and both boots need a stable landing.
    for (const side of [-.19,.19]) {
      if (Math.abs(ground(x+ux*.08-uz*side,z+uz*.08+ux*side)-prev)>.18 ||
          Math.abs(ground(lx-uz*side,lz+ux*side)-y)>.15) return false;
    }
    if (Math.abs(y-prev)>.16 || Math.abs(at(edge+.62)-y)>.18 ||
        !fits(S,lx,lz,y,ground)) return false;
    // Don't use terrain to bypass a guard, window, or low ceiling.
    let blocked = false;
    S.each(x,z,1.2,q=>{
      for (let d=0; !blocked && d<edge+.55; d+=.14) {
        blocked = overlapsColumn(q,b.x+ux*d,b.z+uz*d,.32,b.y+.12,Math.max(y,prev)+1.7);
      }
    },b.y);
    if (blocked) return false;
    const v = {lip:{x,y:prev,z},land:{x:lx,y,z:lz}};
    if (rise < .94) onto(b,v,u,.44,0);
    else pull(b,v,u);
    pressTime = push = 0;
    return true;
  }
  function clearOver(v) {
    const {x,z} = v.over;
    // Use the actual exit point. A padded foot sample can still be on
    // the stair or curb even when the centre lands on the sloping bank.
    const floor = Math.max(ground(x,z), S.floor(x,z,v.top+.2,.01));
    if (floor > v.top+.02 || S.ceiling(v.lip.x,v.lip.z,v.top) < v.top+1.65 ||
        S.ceiling(x,z,v.top) < v.top+1.65) return false;
    const o = S.resolve(x,z,.4,Math.max(floor,v.top-1.2)+.5,_o);
    return Math.hypot(o.x-x,o.z-z) < .08;
  }

  // Directional jump at a nearby crown. No push timer or automatic
  // vault on a walk through foliage. Query only on the jump edge.
  function ontoPlant(b, u) {
    const [ux, uz] = u;
    let land, distance = 1.15;
    S.each(b.x, b.z, distance, q => {
      if (!q.low || q.kind !== 'plant' || !q.dome || !q.r) return;
      const dx = q.x - b.x, dz = q.z - b.z;
      const d = dx * ux + dz * uz, side = dx * uz - dz * ux;
      if (d < .3 || d >= distance || Math.abs(side) > q.r * .45) return;
      const y = q.top + q.dome * Math.sqrt(1 - (side / q.r) ** 2);
      if (y - b.y < .36 || y - b.y > CLIMB.vault) return;
      const x = b.x + ux * d, z = b.z + uz * d;
      if (!fits(S, x, z, y, ground)) return;
      // Never cross a planter rim, railing or another trunk to get there.
      for (let t = 0; t <= d; t += .15) {
        const a = b.x + ux * t, c = b.z + uz * t;
        if (S.resolve(a, c, .3, b.y + .18, _o).hit || S.ceiling(a, c, b.y + .1) < y + 1.7) return;
      }
      land = { x, z, y }; distance = d;
    }, b.y);
    if (!land) return;
    onto(b, { land, lip: { x: land.x, z: land.z, y: land.y } }, u, .36, 0);
  }

  function start(dt, i, b) {
    if (!i.terrain || i.wm < .55 || i.drop || !i.hands || i.breath <= 0) pressTime = 0;
    else if (terrace(dt,i,b,[i.wx,i.wz])) return;
    const onFeet = i.base === 'ground' || i.base === 'dash', pace = Math.hypot(i.vx, i.vz);
    const manual = !!(i.walkUp && !i.drop && i.hands && (onFeet ? i.jump : i.jumpFlight));
    const standing = manual && onFeet && i.wm < .4;
    if (!standing && i.wm < .4) { push = 0; return; }
    // A stationary jump only reaches what is directly in front of the player.
    let u = standing ? [Math.sin(b.yaw), Math.cos(b.yaw)] : [i.wx, i.wz];
    if (!onFeet || i.jump || !i.walkUp) pressNX = pressNZ = 0; // start a fresh grounded press on return
    const flying = i.base === 'glide';
    if (!onFeet && i.base !== 'air' && !flying) return;
    // Let falling feet reach a nearby floor before seeking another
    // hold. Keep ledge catches available over a real drop.
    if (i.walkUp && !onFeet && !flying && i.vy <= 0 && !i.jump) {
      const floor = Math.max(ground(b.x,b.z),S.floor(b.x,b.z,b.y+.04,.05));
      if (b.y-floor <= .45 || i.drop) { push=0; pressed=null; return; }
    }
    const reach = Math.max(onFeet ? 0.5 + Math.min(pace, 10) * 0.1 : 0.66, i.walkUp ? (i.walkUp + .24) * 1.65 : .28);
    let v = survey(S, b.x, b.z, b.y, u[0], u[1], standing ? i.walkUp + .48 : reach,
      onFeet ? CLIMB.step : CLIMB.air, ground, manual);
    if (standing && (!v || v.into < .65 ||
        (!AUTO[v.kind] && !(v.kind === 'thing' && (v.q.fixed || Number.isFinite(v.q.lo)))))) return;
    // Measure the crossing perpendicular to a rail. At an angle a short
    // exit along the wish can leave the body overlapping the far side.
    if (manual && v && v.into >= .37 && v.into < .995) {
      const face = survey(S,b.x,b.z,b.y,-v.nx,-v.nz,reach,onFeet ? CLIMB.step : CLIMB.air,ground,true);
      if (face?.q === v.q) { u = [-v.nx,-v.nz]; v = face; }
    }
    // Inside galleries only mapped masonry starts an automatic climb.
    if (i.monument && onFeet && !manual && !v?.q.masonry) { push = 0; pressed = null; return; }
    if (!v && onFeet && i.walkUp && i.hands && i.jump && !i.drop && pace < 3.2) {
      push = 0; ontoPlant(b, u); return;
    }
    // Require a sustained approach into a single face. Directional jumps
    // and deliberate flight contacts retain their original acquisition cone.
    const automatic = i.walkUp && onFeet && !i.jump;
    const alignment = !i.walkUp ? .5 : automatic ? .68 : flying || i.jump ? .37 : .55;
    if (!v || v.into < alignment || (automatic && (i.wm < .55 || i.drop))) {
      push = 0; pressed = null; return;
    }
    // Walk up to a bench or examine a plinth without vaulting it on
    // approach. Start the timer at contact, facing the same fixed prop.
    const prop = onFeet && i.walkUp && v.kind === 'thing' && v.q.fixed;
    if (prop && (i.drop || v.into < .6)) { push = 0; return; }
    const tall = v.top - b.y > CLIMB.vault;
    // An oblique approach slides along the face during acquisition. Allow
    // that travel on tall walls while keeping the tight rail/jamb limit.
    const steadyWall = tall && (v.q.masonry || v.kind === 'wall' || v.kind === 'roof');
    if (i.walkUp && pressed !== v.q && !(steadyWall && pressed?.masonry && v.q.masonry)) push = 0;
    if (automatic) {
      // A diagonal wish can meet the .68 cone while collision resolution
      // still lets the feet slide along the wall. One solid may also own
      // both faces of a jamb. Require pressure at the same place and face.
      // A turn around a corner always starts a fresh approach.
      const along = (b.x - pressX) * pressNZ - (b.z - pressZ) * pressNX;
      if (!push || Math.abs(along) > (steadyWall ? .85 : .12) || v.nx * pressNX + v.nz * pressNZ < .9) {
        push = 0;
        pressX = b.x; pressZ = b.z; pressNX = v.nx; pressNZ = v.nz;
      }
    }
    pressed = i.walkUp ? v.q : null;
    if (i.walkUp ? v.d*v.into < i.walkUp+(prop ? .1 : .2) : v.d < .62) push += dt;
    else push = 0;
    // A run along a curb or rail should not vault it on the first frame.
    if (automatic && push < .18) return;
    // Streamed shells can expose their roof solid directly at a facade.
    // A fixed plinth extends down into terrain (lo = -Infinity). Its
    // visible top still has a finite height. Never infer this for actors.
    const auto = AUTO[v.kind] || (i.walkUp && v.kind === 'thing' && (v.q.fixed || Number.isFinite(v.q.lo)) && Number.isFinite(v.q.top));
    if (onFeet && i.walkUp && i.hands && i.breath > 0 && !i.drop &&
        auto && Number.isFinite(v.top) && tall &&
        (push >= (steadyWall ? .18 : .30) || (i.jump && v.d <= i.walkUp + .48 && v.into >= .55))) {
      // A jump against a wall is an explicit grab. Face the surface so
      // diagonal input cannot steer the first step away from the contact.
      if (v.land && v.lip && v.lip.y - b.y <= CLIMB.reach && v.into > .9) {
        pull(b,v,u); push = 0; return;
      }
      m = { k: 'wall', manual, approach: true, grabJump: i.jump, limit: Infinity, t: 0, ux: -v.nx, uz: -v.nz, leap: 0, lx: 0, lz: 1 };
      push = 0;
      return;
    }
    if (onFeet) {
      const rise = v.top - b.y; if (!auto || !v.lip || rise > CLIMB.vault || !i.hands || (pace < 3.2 && push < 0.3 && !(i.walkUp && i.jump))) return;
      if (v.deep <= CLIMB.thin && clearOver(v)) over(b, v, u, clamp(pace, 4.2, 9));
      else if (v.land && (!v.q.noGrip || v.deep > CLIMB.thin)) onto(b, v, u, 0.34, Math.min(pace, 5));
      return;
    }
    if (!i.hands || (!flying && (i.vy > 5 || i.vy < -17 || i.t < 0.08))) return;
    if (flying && (!auto && v.kind !== 'plant' || i.drop || i.breath <= 0)) return;
    const rise = v.lip ? v.lip.y - b.y : Infinity;
    // Keep a running jump moving over a rail instead of perching on it.
    if (manual && rise > 0 && rise <= CLIMB.mantle && v.deep <= CLIMB.thin && clearOver(v)) {
      over(b,v,u,clamp(pace,4.2,9)); return;
    }
    if (v.land && rise <= CLIMB.mantle) { onto(b, v, u, 0.3, Math.min(pace, v.deep < 0.7 ? 2 : 4)); return; }
    if (i.breath <= 0) return;
    if (v.land && rise <= CLIMB.reach) { hang(b, v, manual); return; }
    // Legacy trunks have infinite collision columns. Allow a grip up to
    // branch height but never mantle onto an imaginary flat canopy.
    const trunk = v.kind === 'plant' && v.top === Infinity;
    const faceGrab = (flying || (i.walkUp && auto && !i.drop)) && Number.isFinite(v.top) && v.top - b.y > CLIMB.air;
    if ((!v.lip && !trunk && !faceGrab) || (!flying && i.vy < -12)) return;
    m = { k: 'wall', manual, limit: trunk ? ground(v.q.x, v.q.z) + Math.min(8, v.q.r * 12 || 4) : Infinity, t: 0, ux: -v.nx, uz: -v.nz, leap: 0, lx: 0, lz: 1 };
  }
  function hang(b, v, manual) { m = { k: 'hang', manual, t: 0, ux: -v.nx, uz: -v.nz, x: v.lip.x + v.nx * CLIMB.body, z: v.lip.z + v.nz * CLIMB.body, y: Math.max(v.lip.y - CLIMB.hang, ground(b.x, b.z) + 0.02), v }; }

  // Match velocity through consecutive pull-up keys. Stop only at a
  // reversal or endpoint, keeping the knees clear of the lip.
  function slope(P,n,axis) {
    if (!n || n===P.length-1) return 0;
    const a=P[n-1], b=P[n], c=P[n+1];
    const l=(b[axis]-a[axis])/(b[3]-a[3]), r=(c[axis]-b[axis])/(c[3]-b[3]);
    return l*r>0 ? 2*l*r/(l+r) : 0;
  }
  function along(dt) {                                 // a move with a fixed way: vault, pull-up
    m.t += dt / m.dur; const t = Math.min(1, m.t), P = m.pts; let n = 0; while (n < P.length - 2 && t > P[n + 1][3]) n++;
    const p = P[n], q = P[n + 1], k = clamp((t - p[3]) / (q[3] - p[3]), 0, 1), e = ease(k);
    if (m.k === 'vault') {
      const a = P[0], end = P[2], through = m.exit[0] === 'air';
      const f = through ? t * (.4 + .6 * t) : e;
      const from = through ? a : p, to = through ? end : q;
      return [lerp(from[0], to[0], f), lerp(p[1], q[1], e), lerp(from[2], to[2], f), t >= 1];
    }
    const span=q[3]-p[3];
    const at=axis=>lerp(p[axis],q[axis],e)+span*k*(1-k)*
      ((1-k)*slope(P,n,axis)-k*slope(P,n+1,axis));
    return [at(0),at(1),at(2),t>=1];
  }
  function step(dt, i, b) {
    wait -= dt;
    if (!m) { if (wait <= 0) start(dt, i, b); if (!m) return null; }
    if (m.k === 'vault' || m.k === 'pull') {
      const [x, y, z, over1] = along(dt); b.x = x; b.y = y; b.z = z; face(b, m.ux, m.uz, dt);
      if (over1) return end(...m.exit); return { base: m.k === 'vault' ? 'air' : 'climb', anim: m.k, speed: 0, cost: 0 };
    }
    if (i.breath <= 0 || i.drop) { wait = 0.5; return end('air', -m.ux * 1.4, 0, -m.uz * 1.4); }
    m.t += dt;
    if (m.k === 'hang') {
      const k = 1 - Math.exp(-22 * dt); b.x = lerp(b.x, m.x, k); b.y = lerp(b.y, m.y, k); b.z = lerp(b.z, m.z, k); face(b, m.ux, m.uz, dt);
      if (i.mz < -0.5 && m.t > 0.25) { wait = 0.5; return end('air', -m.ux * 1.4, 0, -m.uz * 1.4); }
      const into = i.wm > 0.3 ? i.wx * m.ux + i.wz * m.uz : 0;
      if (i.jump || (into > 0.4 && m.t > 0.2)) pull(b, m.v, [m.ux, m.uz]);
      else if (Math.abs(i.mx) > 0.3) {                 // hand over hand along the edge
        const x = m.x - m.uz * i.mx * 1.5 * dt, z = m.z + m.ux * i.mx * 1.5 * dt, v = survey(S, x, z, m.y, m.ux, m.uz, 0.9, CLIMB.air, ground, m.manual);
        if (v && v.land && Math.abs(v.lip.y - m.v.lip.y) < 0.5 && !S.resolve(x, z, 0.3, m.y, _o).hit) { m.v = v; m.x = x; m.z = z; m.y = v.lip.y - CLIMB.hang; }
      }
      return { base: 'climb', anim: 'hang', speed: Math.abs(i.mx), cost: CLIMB.hangCost * dt };
    }
    // ---- on a wall
    let mx = i.mx, mz = i.mz, sp = CLIMB.speed, cost = 0;
    if (m.approach) {
      const into = i.wx*m.ux+i.wz*m.uz;
      if (i.wm < .3 || into < .35 || (mz > .65 && Math.abs(mx) < .25)) m.approach = false;
      else { mx = 0; mz = i.wm; }
    }
    // The press that grabbed the wall must not also spend a climbing leap.
    const jump = i.jump && !m.grabJump;
    m.grabJump = false;
    if (jump && m.leap <= 0) {
      if (mz < -0.3 || b.y >= m.limit - 0.05) { wait = 0.45; const r = end('air', -m.ux * 5.5, 7.5, -m.uz * 5.5); r.jumped = true; r.cost = CLIMB.leapCost / 2; return r; }
      m.leap = CLIMB.leapTime; cost = CLIMB.leapCost; const l = Math.hypot(mx, mz); m.lx = l > 0.3 ? mx / l : 0; m.lz = l > 0.3 ? mz / l : 1;
    }
    if (m.leap > 0) { m.leap -= dt; mx = m.lx; mz = m.lz; sp = CLIMB.leap / CLIMB.leapTime; } else cost += CLIMB.cost * dt * Math.min(1, Math.hypot(mx, mz));
    let hold = false, low = false;                     // low: the eaves are just overhead
    let ny = b.y + mz * sp * dt; const x0 = b.x, y0 = b.y, z0 = b.z, sx = -m.uz * mx * sp * dt, sz = m.ux * mx * sp * dt, g = ground(b.x, b.z);
    if (ny > m.limit) { ny = Math.max(b.y, m.limit); say('Jump to leap from the branches.'); }
    if (mz > 0) { const c = S.ceiling(b.x, b.z, b.y); if (ny > c - 1.7) { ny = Math.max(b.y, c - 1.7); low = true; } }
    for (const [ax, az] of [[sx, sz], [0, 0]]) { const tx = x0 + ax + m.ux * 0.14, tz = z0 + az + m.uz * 0.14; S.resolve(tx, tz, 0.38, ny + 0.1, _o); const l = Math.hypot(_o.x - tx, _o.z - tz); if (_o.hit && l > 1e-3 && l < 0.6) { b.x = _o.x; b.z = _o.z; const k = 1 - Math.exp(-14 * dt); m.ux = lerp(m.ux, -(_o.x - tx) / l, k); m.uz = lerp(m.uz, -(_o.z - tz) / l, k); const n = Math.hypot(m.ux, m.uz) || 1; m.ux /= n; m.uz /= n; hold = true; break; } }
    // Resolve reports any collision, including no-grip rails. Require
    // the wall survey to confirm a live grip before bridging a gap.
    if (i.walkUp && !survey(S,b.x,b.z,b.y,m.ux,m.uz,.8,CLIMB.air,ground,m.manual)) {
      wait = .45;
      b.x=x0; b.z=z0;
      const floor = Math.max(ground(x0,z0),S.floor(x0,z0,y0+.025,.05));
      return end(Math.abs(y0-floor)<=.04 ? 'ground' : 'air');
    }
    if (!hold && !(m.gap > 0.6)) { const q = Math.min(2.5 * dt, 0.2); m.gap = (m.gap || 0) + q; b.x += m.ux * q; b.z += m.uz * q; hold = true; ny = b.y; } else if (hold) m.gap = 0;      // caught from a little way off: in to the wall first
    if (hold) b.y = Math.max(ny, g); face(b, m.ux, m.uz, dt);
    if (mz < 0 && b.y <= g + 0.02) return end('ground');
    const v = survey(S, b.x, b.z, b.y, m.ux, m.uz, 0.8, CLIMB.air, ground, m.manual);
    if (!hold) { wait = 0.3; return end('air'); }
    if (v && v.lip && mz > 0.2 && v.lip.y - b.y <= CLIMB.reach + (low ? 0.8 : -0.05)) { if (v.land) pull(b, v, [m.ux, m.uz]); else say('There is no room up there.'); }
    if (m.k === 'wall') { m.shut = low && b.y - y0 < 0.002 ? (m.shut || 0) + dt : 0; if (m.shut > 0.6) { say('The roof is in the way.'); wait = 0.6; return end('air', -m.ux * 1.4, 0, -m.uz * 1.4); } }      // a wide roof overhead, no edge in reach
    return { base: 'climb', anim: 'climb', speed: Math.min(1, Math.hypot(mx, mz)) * sp, cost };
  }
  return { step, stop() { m = pressed = null; pressTime = push = 0; }, get now() { return m ? m.k : null; }, get push() { return push; },
    get rise() { return m?.rise ?? 1.85; },
    get poseTime() { return m?.k === 'vault' ? .38 * m.t : m?.k === 'pull' ? .6 * m.t : null; },
    /** The edge under the hands: { x, y, z, ux, uz }, or null. */
    get edge() {
      if (m?.k === 'vault' && m.lip && m.t < .59) {
        const weight = ease(clamp(m.t/.18,0,1))*(1-ease(clamp((m.t-.32)/.27,0,1)));
        return {x:m.lip.x,y:m.lip.y,z:m.lip.z,ux:m.ux,uz:m.uz,weight,oneHand:true};
      }
      const L = m?.k === 'hang' ? m.v.lip : m?.k === 'pull' && m.t < .64 ? m.lip : null;
      if (!L) return null;
      // Ease out of the wrist targets as the shoulders pass over the lip.
      const weight = m.k === 'hang' ? 1 : 1 - ease(clamp((m.t-.43)/.21,0,1));
      return { x:L.x, y:L.y, z:L.z, ux:m.ux, uz:m.uz, weight };
    } };
}

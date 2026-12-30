// =============================================================================
// World: pet/follow.js
// makeCompanion(look, host): a slime that keeps somebody company. host() -> { x, y, z, yaw, vx, vz, air, still, fight, slot? }: the hero of this
// game, or a friend's figure. It has no body in the rules of the game: nothing can hit it, it blocks nobody and it does no damage.
// =============================================================================
import { solids } from '../mechanics/climb/index.js';
import { G, C, heightAt, slopeAt, inWorld } from '../core.js';
import { buildSlime, makeTrail, SCALE } from './model.js';
import { landing } from './landing.js';
import { hopPhase, hopHeight } from './travel.js';
import { soar, rest as furl } from './soar.js';

const PI = Math.PI, TAU = PI * 2, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
const _r = { x: 0, z: 0, hit: false };
const waterOn = (x, z) => (G.sys.home && G.sys.home.waterAt ? Math.max(0, G.sys.home.waterAt(x, z) || 0) : 0);
// Use the same floor providers as the player. Query down from the
// owner's feet, so a roof overhead cannot pull a street pet upstairs.
export function ledge(x,z,h){
  const p=G.player;
  if(!Number.isFinite(h.y)||h.air||h.y-heightAt(h.x,h.z)<.45)return null;
  let best=p.floorAt?.(x,z,h.y)??-1e9;
  for(const floor of p.floors||[])best=Math.max(best,floor(x,z,h.y));
  return Math.abs(best-h.y)<.55 ? best : null;
}
/** Where a slime rests at (x, z): the ground, or a little below the top of water, on which it floats. */
export function rest(x, z) { const h = heightAt(x, z), w = waterOn(x, z); return w > 0.25 ? h + w - 0.12 : Math.max(h, -0.12); }
const wet = (x, z) => heightAt(x, z) < -0.3 || waterOn(x, z) > 0.3;
function free(x, z, r = 0.45) { if (!inWorld(x, z, 6) || slopeAt(x, z) > 0.95) return false; const w = G.sys.world, q = w && w.resolveCircle ? w.resolveCircle(x, z, r, _r) || _r : null; return !(q && q.hit); }
/** Distance from (x, z) to the line a-b on the ground. */
function toLine(x, z, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz, t = l ? Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l)) : 0; return Math.hypot(x - ax - dx * t, z - az - dz * t); }

const FACTS = { near: 1.75, far: 2.7, fight: 5.4, lost: 15, slow: 7 };
export function makeCompanion(look, host, { scene, mine = false } = {}) {
  const impact=landing(scene);
  let peakLift=0;
  const fig = buildSlime(look), trail = makeTrail(scene), hearts = makeTrail(scene), root = fig.root; scene.add(root); trail.set(fig.look.trail, fig.look.body); hearts.set('hearts');
  const s = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, tx: 0, tz: 0, phase: 0, float: 0, hop: 0, sq: 1, stuck: 0, sit: 0, think: 0, pop: 1, born: false, blink: 2, mood: 'calm', moodT: 0, spin: 0, jump: 0, jumpV: 0, idle: 0, shed: 0, side: 1, moving: false, swell: 0, swellV: 0, clock: 0 };

  /** In front of the camera, on what the hero wants to use, or between two who are talking. Only the player's own pet looks after this. */
  function inWay(x, z, h) {
    if (!mine) return false; const c = G.cam, dx = c.x - h.x, dz = c.z - h.z, l = Math.hypot(dx, dz) || 1, room = 0.75 * fig.look.size;
    if (((x - h.x) * dx + (z - h.z) * dz) / l > 0.35 && toLine(x, z, h.x, h.z, c.x, c.z) < room + 0.25) return true;                // between the hero and the camera
    const f = G.mode === 'dialogue' ? G.cam.focus : null; if (f && toLine(x, z, h.x, h.z, f.x, f.z) < room + 0.35) return true;
    const t = G.focus; return !!(t && t.kind !== 'pet' && t.prompt !== 'Uplift' && Math.hypot(t.x - x, t.z - z) < room + 0.45);
  }
  /** Choose where to be: beside the hero as the camera sees it, on the side it is already on, on open ground. */
  function choose(h, joining = false) {
    // A clear landing across a fence is still unreachable from the host.
    function blocked(x,z) {
      if (!joining || h.air) return false;
      // Sample full wall widths, including the seams between glass panels.
      const steps = Math.ceil(Math.hypot(x-h.x,z-h.z)/.12);
      for(let i=1;i<=steps;i++){
        if(solids.at(h.x+(x-h.x)*i/steps,h.z+(z-h.z)*i/steps,h.y+.32)) return true;
      }
      return false;
    }
    const ring = h.fight ? FACTS.fight : (FACTS.near + FACTS.far) / 2 * (0.85 + 0.15 * fig.look.size), cam = mine ? G.cam.yaw : h.yaw, now = Math.atan2(s.x - h.x, s.z - h.z); let best = 1e9, bx = h.x, bz = h.z;
    const roof=ledge(h.x,h.z,h)!==null;
    if(roof){bx=h.x;bz=h.z;best=20;}
    for (let i = 0; i < 16; i++) {
      const a = cam + i / 16 * TAU, r = ring * (i % 2 ? 1 : 0.9), x = h.x + Math.sin(a) * r, z = h.z + Math.cos(a) * r, beside = Math.abs(Math.sin(a - cam)), ahead = Math.cos(a - cam);
      if(roof&&ledge(x,z,h)===null)continue;
      let cost = (1 - beside) * 2.2 + Math.abs(wrap(a - now)) * 0.55 + (ahead < -0.1 ? 0.6 : 0); if (inWay(x, z, h)) cost += 6; if (!roof&&!free(x, z)) cost += 8; else if (Math.abs(rest(x, z) - h.y) > 1.6) cost += 4; if (wet(x, z)) cost += 1.5;
      if (cost < best && !blocked(x,z)) { best = cost; bx = x; bz = z; }
    }
    s.tx = bx; s.tz = bz; return best < 8;
  }
  const me = {
    fig, s, trail, hearts, get look() { return fig.look; },
    setLook(l) { const v = fig.setLook(l); trail.set(v.trail, v.body); return v; },
    /** Be beside the host at once, with a small pop. */
    join(quiet) { impact.clear();peakLift=0;const h = host(); if (!h) return; s.x = h.x; s.z = h.z; choose(h, true); s.x = s.tx; s.z = s.tz; s.y = h.air ? h.y + 0.4 : (ledge(s.x,s.z,h)??rest(s.x, s.z)); s.vx = s.vz = 0; s.yaw = h.yaw; s.stuck = 0; s.float = h.air ? 1 : 0; s.pop = quiet ? 1 : 0; s.born = true; s.sit = 0; s.jump = 0; s.jumpV = 0; root.position.set(s.x, s.y, s.z); },
    mood(m, t) { s.mood = m; s.moodT = t; s.idle = 0; },
    jump(v = 3.6) { if (s.jump <= 0.01) s.jumpV = v; s.idle = 0; },
    /** A push on the jelly. */
    wobble(k = 1) { s.swellV -= 7 * k; },
    burst(n = 5, which = hearts) { for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.random(); which.drop(s.x + Math.sin(a) * 0.42, s.y + s.jump + 0.62 * SCALE * fig.look.size, s.z + Math.cos(a) * 0.42, Math.sin(a) * 0.5, Math.cos(a) * 0.5); } },
    place(x, y, z, yaw) { s.x = x; s.y = y; s.z = z; s.yaw = yaw; s.vx = s.vz = 0; },
    show(v) { root.visible = v; if (!v) { impact.clear();peakLift=0;furl(s); for (const t of [trail, hearts]) t.update(9); } },
    /** posing: the styler holds it in place and only lets it breathe. */
    update(dt, posing = false) {
      const h = host(); if (!h || !(dt > 0)) return; if (!s.born) me.join(true);
      s.clock += dt; const size = fig.look.size, dx = h.x - s.x, dz = h.z - s.z, d = Math.hypot(dx, dz), hv = Math.hypot(h.vx, h.vz);
      let speed = 0;
      if (!posing) {
        const up = soar(s, h.slot === undefined ? -1 : h.slot, 0, fig.look, dt); if (s.beat) { s.swellV -= 1.9 * s.beat; s.beat = 0; }      // on wings of its own beside the hero
        if (!up && (d > FACTS.lost || (Math.abs(h.y - s.y) > 9 && !h.air))) { me.join(); return; }
        s.float = damp(s.float, up ? 1 : 0, up ? 7 : 4, dt); s.think -= dt;
        const ring = h.fight ? FACTS.fight : FACTS.far, block = d < 0.7 || inWay(s.x, s.z, h);
        if (up) { s.vx = s.vz = 0; s.moving = hv > 1; s.tx = s.x; s.tz = s.z; s.stuck = 0;
        } else {
          const want = d > ring + 0.25 || hv > 2.5 || block || (h.fight && d < 3.6);
          const roof=ledge(h.x,h.z,h)!==null;
          if ((want || s.moving) && s.think <= 0) { if (want) { s.moving = true; choose(h); if (!roof && hv > 2) { s.tx += h.vx * 0.27; s.tz += h.vz * 0.27; } } s.think = hv > 2 ? 0.12 : 0.35; }
          const ex = s.tx - s.x, ez = s.tz - s.z, e = Math.hypot(ex, ez);
          if (s.moving) { speed = Math.min(Math.max(hv * 1.22 + 0.6, 2.4) + Math.max(0, d - 3) * 1.8, e / Math.max(dt, 0.09), 15); if (e < 0.14) { s.moving = false; speed = 0; } }
          const goX = e > 0.01 ? ex / e * speed : 0, goZ = e > 0.01 ? ez / e * speed : 0; s.vx = damp(s.vx, goX, 9, dt); s.vz = damp(s.vz, goZ, 9, dt);
          const x0 = s.x, z0 = s.z, w = G.sys.world; let nx = s.x + s.vx * dt, nz = s.z + s.vz * dt; if(roof && ledge(nx,nz,h)===null){
            if(ledge(x0,z0,h)===null){me.join(true);return;}
            nx=x0;nz=z0;s.vx=s.vz=0;s.tx=h.x;s.tz=h.z;s.think=0;
          }
          if (G.sys.real && !roof && !h.air && (nx !== x0 || nz !== z0)) {
            // Sweep from the companion's own position, including the last
            // coasting steps after arrival. An endpoint may be past a rail.
            const q = solids.resolve(nx, nz, .3, rest(x0, z0) + .2, _r, s, true);
            nx = q.x; nz = q.z;
          } else if (s.moving && w && w.resolveCircle) {
            const q = w.resolveCircle(nx, nz, .3, _r, roof ? h.y + .1 : undefined) || _r;
            nx = q.x; nz = q.z;
          }
          s.x = nx; s.z = nz;
          // held up by a wall or a cliff: a moment of trying, then it is simply there
          if (s.moving && speed > 1 && Math.hypot(s.x - x0, s.z - z0) < speed * dt * 0.35) s.stuck += dt; else s.stuck = Math.max(0, s.stuck - dt); if (s.stuck > 0.7) { if (d > 4) { me.join(); return; } s.stuck = 0; s.moving = false; }
          const deck = ledge(s.x,s.z,h) ?? (h.y - heightAt(h.x, h.z) > 0.5 && d < 2.6 ? h.y : -99), ground = Math.max(rest(s.x, s.z), deck); s.y = s.float > 0.02 ? Math.max(ground, damp(s.y, ground, 7, dt)) : damp(s.y, ground, 26, dt);
          const run = Math.hypot(s.vx, s.vz); if (run > 0.5) s.yaw += wrap(Math.atan2(s.vx, s.vz) - s.yaw) * Math.min(1, dt * 11); else if (h.still || h.fight) { const look = mine && s.idle > 5 && s.idle % 14 > 10 ? Math.atan2(G.cam.x - s.x, G.cam.z - s.z) : Math.atan2(dx, dz); s.yaw += wrap(look - s.yaw) * Math.min(1, dt * 3.5); }
        }
        s.idle = up || s.moving || !h.still || h.fight ? 0 : s.idle + dt;
      }
      // ---- hops: the faster, the longer; the body stretches going up and spreads where it lands
      const run = posing ? 0 : Math.hypot(s.vx, s.vz), onWater = !h.air && wet(s.x, s.z), gait = s.float > 0.5 ? 0 : Math.min(1, run / 1.4); let lift = 0, want = 1;
      const previousPhase=s.phase;
      if (gait > 0.05 && !onWater) { const p0 = s.phase; s.phase = hopPhase(s.phase,dt,run); const k = s.phase, air = Math.min(1, k / 0.8); lift = hopHeight(k,run); want = 1 + gait * (k > 0.8 ? -0.26 * Math.sin((k - 0.8) / 0.2 * PI) : 0.13 * Math.sin(air * PI)); if (s.phase < p0) s.shed = 9; } else s.phase = 0;
      s.sit = damp(s.sit, !posing && h.still && !s.moving && !h.air ? 1 : 0, 3, dt);
      if (s.jumpV || s.jump > 0) { s.jump += s.jumpV * dt; s.jumpV -= 15 * dt; if (s.jump <= 0) { s.jump = 0; s.jumpV = 0; s.swellV -= 3; } }
      s.swellV += (-150 * s.swell - 9 * s.swellV) * dt; s.swell = Math.max(-0.35, Math.min(0.35, s.swell + s.swellV * dt));                // the jelly keeps shaking a little
      const asleep = s.mood === 'sleep', breath = Math.sin(s.clock * (asleep ? 1.5 : 2.8)) * (asleep ? 0.045 : 0.026); s.sq = damp(s.sq, (want + breath) * (1 - s.sit * 0.07 - (asleep ? 0.08 : 0)), 24, dt);
      s.pop = Math.min(1, s.pop + dt * 3.6); const p = s.pop < 1 ? 1 + 2.2 * (s.pop - 1) ** 3 + 1.2 * (s.pop - 1) ** 2 : 1;                  // comes in a little too big, then settles
      if (s.spin > 0) s.spin = Math.max(0, s.spin - dt * 1.5); const turn = s.spin * s.spin * (3 - 2 * s.spin) * TAU;
      root.position.set(s.x, s.y + 0.015 + (s.bob || 0) + (onWater ? Math.sin(s.clock * 2.1) * 0.035 : 0), s.z); root.rotation.y = s.yaw + turn; root.scale.setScalar(SCALE * size * Math.max(0.02, p)); fig.squash(Math.max(0.6, s.sq + s.swell));
      const up = (lift + s.jump) / (SCALE * size); fig.body.position.y = up; fig.body.rotation.x = (s.lean || 0) - Math.min(0.12, run * 0.012); fig.body.rotation.z = s.roll || 0;
      const high = s.y - rest(s.x, s.z); fig.shadow.visible = high < 1.2 && !onWater; fig.shadow.scale.setScalar(Math.max(0.35, 1 - 0.55 * up));
      // Only touchdown on a solid surface. Keep the mark behind when
      // the follower advances, including when a step skips the rest phase.
      const groundContact=!posing && !onWater && !h.air && s.float<.1 && root.visible;
      if(!groundContact){peakLift=0;impact.clear();}
      else{
        const touched=lift===0 || s.phase<previousPhase;
        if(touched && s.jump===0 && peakLift>.045){
          impact.hit(root,Math.min(1,peakLift*1.6));peakLift=0;
        }
        peakLift=Math.max(peakLift,lift+s.jump);
      }
      const pulse=impact.step(dt);
      if(pulse)fig.shadow.scale.multiplyScalar(1+.18*pulse);
      // ---- the face
      s.moodT -= dt; if (s.moodT <= 0 && s.mood !== 'calm' && !(asleep && s.idle > 1)) s.mood = 'calm'; s.blink -= dt; if (s.blink < -0.13) s.blink = 1.8 + Math.random() * 4; if (mine && !posing && s.mood === 'calm' && s.idle > (G.env.night > 0.5 ? 14 : 45)) { s.mood = 'sleep'; s.moodT = 1; }
      if (asleep && s.idle <= 0) { s.mood = 'calm'; s.moodT = 0; } fig.setMood(s.mood === 'calm' && s.blink < 0 ? 'blink' : s.mood);
      // ---- what trails behind
      s.shed += dt * (h.air ? 1 + hv * 0.2 : 1); if (posing ? s.shed > 0.42 : (run > 1 && s.shed > 5) || (h.air && s.shed > 0.8)) { s.shed = 0; const a = posing ? s.yaw + PI + (Math.random() - 0.5) * 2.4 : s.yaw + PI + (Math.random() - 0.5) * 0.7; trail.drop(s.x + Math.sin(a) * 0.45 * size, s.y + 0.14 + lift * 0.5 + (posing ? 0.25 : 0), s.z + Math.cos(a) * 0.45 * size, Math.sin(a) * 0.45, Math.cos(a) * 0.45); }
      hearts.face(Math.atan2(G.cam.x - s.x, G.cam.z - s.z)); trail.update(dt); hearts.update(dt);
    },
    dispose() { impact.dispose();trail.dispose(); hearts.dispose(); fig.dispose(); },
  };
  return me;
}

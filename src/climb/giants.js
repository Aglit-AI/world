// Only a nearby airborne hero looks for a hold. A monster is a moving floor
// for that hero alone, so the ordinary ground controls work on its back.
import { G, heightAt } from '../core.js';
import { fits } from './solids.js';
import { CLIMB } from './moves.js';

const alive = e => e.alive && !e.removed && !e.hidden && e.hp > 0;
const back = e => e.y + e.height * 0.89;
const width = e => Math.max(0.6, e.radius * 0.8);
const onBack = (e, x, z) => (e.x - x) ** 2 + (e.z - z) ** 2 <= width(e) ** 2;

export function giantMover(solids, say) {
  let grip = null, mount = null, search = 0, x0, z0, y0;
  function stop() { grip = mount = null; search = 0; }
  function floor(x, z, y) {
    return mount && alive(mount) && y >= back(mount) - 0.15 && onBack(mount, x, z) ? back(mount) : -1e9;
  }
  function remember(e) { x0 = e.x; z0 = e.z; y0 = back(e); }
  function release(jump = false) {
    const a = grip.angle;
    stop();
    return { done: true, base: 'air', jumped: jump, cost: jump ? CLIMB.leapCost / 2 : 0,
      vx: Math.sin(a) * (jump ? 6 : 1), vz: Math.cos(a) * (jump ? 6 : 1), vy: jump ? 8 : 0 };
  }
  function find(i, b) {
    let best = null, distance = Infinity;
    for (const e of G.enemies) {
      if (!alive(e) || !(e.height >= 1.8 && e.radius > 0) || b.y < e.y - 1.4 || b.y > back(e) + 4) continue;
      const dx = e.x - b.x, dz = e.z - b.z, d = Math.hypot(dx, dz);
      if (d >= distance || d > e.radius + 0.9) continue;
      if (b.y >= back(e) - 0.1) {
        if (i.vy <= 0 && onBack(e, b.x, b.z)) { mount = e; remember(e); return; }
        continue;
      }
      if (d < e.radius - 0.6 || i.wm < 0.25 || i.vy < -15 || i.wx * dx + i.wz * dz < 0.5 * d) continue;
      distance = d; best = e;
    }
    if (!best) return;
    remember(best);
    grip = { e: best, angle: Math.atan2(b.x - x0, b.z - z0), yaw: best.yaw || 0, h: b.y - best.y };
    say('Climb onto its back to attack. Jump to leap away or drop to let go.');
  }
  function step(dt, i, b) {
    if (mount) {
      const e = mount;
      if (!alive(e) || G.player.ride || i.drop || !['ground', 'action', 'dash', 'air'].includes(i.base)) stop();
      else if (i.base === 'air') {
        if (i.vy > 0 || !onBack(e, b.x, b.z) || b.y < back(e) - 0.15) stop();
        else remember(e);
      } else {
        const x = b.x + e.x - x0, z = b.z + e.z - z0, y = back(e);
        if (Math.abs(b.y - y0) > 0.25 || !onBack(e, x, z) || Math.hypot(x-b.x,y-b.y,z-b.z) > 2 ||
            !fits(solids, x, z, y, heightAt)) stop();
        else {
          remember(e);
          // Keep normal combat, jumping and steering in player.js this frame.
          const pos = G.player.pos;
          b.x = pos.x = x; b.y = pos.y = y; b.z = pos.z = z;
          G.player.fallStart = y;
        }
      }
      return null;
    }
    if (!grip) {
      if (i.base !== 'air' || !i.hands || i.drop || i.jump || i.t < 0.07 || i.breath <= 0 || (search -= dt) > 0) return null;
      search = 0.055;
      find(i, b);
      if (!grip) return null;
    }
    const e = grip.e;
    if (!i.hands || !alive(e) || i.drop || i.breath <= 0 || Math.hypot(e.x-x0, back(e)-y0, e.z-z0) > 2) return release();
    if (i.jump) return release(i.breath >= CLIMB.leapCost / 2);
    remember(e);
    const turn = (e.yaw || 0) - grip.yaw;
    grip.yaw = e.yaw || 0;
    const speed = CLIMB.speed * 1.2;
    grip.angle += Math.atan2(Math.sin(turn), Math.cos(turn)) + i.mx * speed * dt / (e.radius + 0.3);
    grip.h += i.mz * speed * dt;
    const y = Math.min(y0, e.y + grip.h);
    // Move over the shoulder during the last metre instead of snapping inward.
    const r = Math.min(e.radius + 0.3, width(e) * 0.8 + Math.max(0, y0 - y));
    const x = e.x + Math.sin(grip.angle) * r, z = e.z + Math.cos(grip.angle) * r;
    if (Math.hypot(x-b.x,y-b.y,z-b.z) > 2 || !fits(solids, x, z, y, heightAt) || (i.mz < 0 && y <= heightAt(x,z) + 0.05)) return release();
    b.x = x; b.z = z; b.y = y; b.yaw = grip.angle + Math.PI;
    if (y >= y0) {
      mount = e; grip = null;
      return { done: true, base: 'ground', vx: 0, vy: 0, vz: 0 };
    }
    return { base: 'climb', anim: 'climb', speed: i.wm * speed, cost: dt * (CLIMB.hangCost + i.wm * CLIMB.cost) };
  }
  return { floor, stop, step, get on() { return !!grip; } };
}

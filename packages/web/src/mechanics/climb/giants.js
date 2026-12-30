// Only a nearby airborne hero looks for a hold. A monster is a moving floor
// for that hero alone, so the ordinary ground controls work on its back.
import { G, heightAt } from '../../core.js';
import { fits } from './solids.js';
import { CLIMB } from './moves.js';

const alive = e => e.alive && !e.removed && !e.hidden && e.hp > 0;
const back = e => e.y + e.height * 0.89;
const width = e => Math.max(0.6, e.radius * 0.8);
const onBack = (e, x, z) => (e.x - x) ** 2 + (e.z - z) ** 2 <= width(e) ** 2;

export function giantMover(solids, say) {
  let grip = null, mount = null, search = 0, x0, z0, y0;
  let pending = false, held = 0;
  const hand = {};
  const hud = document.createElement('div');
  hud.hidden = true;
  hud.style.cssText = 'position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:18;pointer-events:none;background:#102137ef;color:white;border:1px solid #ffdb94;border-radius:16px;padding:8px 16px;font:600 14px system-ui;text-align:center;max-width:78vw';
  const text = document.createElement('span'), bar = document.createElement('div');
  bar.style.cssText = 'margin-top:5px;height:4px;transform-origin:left;border-radius:4px';
  hud.append(text,bar); document.body.append(hud);
  function indicator(dt) {
    const e = grip?.e || (G.player.grounded && mount);
    hud.hidden = !e || G.mode !== 'play';
    if (!e || hud.hidden || G.time.frozenUntil > G.time.now) return;
    held += dt;
    const warning = held >= 5 || e.state === 'windup';
    const label = (warning ? 'Jump off!' : grip ? 'Gripping' : 'Riding') + ' · ' + (e.def?.name || e.name || 'Monster') + ' · ' + Math.ceil(Math.max(0,6-held)) + 's';
    if (text.textContent !== label) text.textContent = label;
    bar.style.background = warning ? '#ff8164' : '#8eead4';
    bar.style.transform = 'scaleX(' + Math.max(0,1-held/6) + ')';
    if (held >= 6) pending = true;
  }
  function edge() {
    if (!grip) return null;
    const p = G.player.pos;
    hand.ux = -Math.sin(grip.angle); hand.uz = -Math.cos(grip.angle);
    hand.x = p.x + hand.ux * .29; hand.z = p.z + hand.uz * .29;
    hand.y = p.y + 1.42; hand.stride = Math.sin(grip.h * 3.2) * .16;
    return hand;
  }
  function stop() { held = 0; hud.hidden = true; grip = mount = null; search = 0; pending = false; }
  // A falling player can have a prospective landing floor several metres
  // below them. Only detach a rider once their feet actually touch it.
  function strike(e) {
    if (e && (grip?.e === e || (mount === e && G.player.grounded))) pending = true;
  }
  function shakeOff(s,dt) {
    indicator(dt);
    const e = grip?.e || mount;
    if (!e || !alive(e) || s.dead || G.player.ride || G.player.seat) return false;
    const p = G.player, b = p.pos;
    if (!pending && e.state !== 'active') return false;
    if (!grip && (!p.grounded || !onBack(e, b.x, b.z) && Math.hypot(b.x-x0,b.z-z0) > width(e))) return false;
    const dx = b.x - x0, dz = b.z - z0;
    const a = grip?.angle ?? (Math.hypot(dx, dz) > 0.1 ? Math.atan2(dx, dz) : e.yaw || 0);
    stop();
    p.action = null;
    s.base = 'air'; s.baseT = s.jumpBufT = s.coyoteT = s.climbSpeed = 0;
    s.jumped = false; s.holdLatch = true; s.climbCdT = 0.95;
    p.airTime = 0; p.grounded = false; p.fallStart = b.y;
    p.hitstunT = Math.max(p.hitstunT || 0, 0.22);
    s.knockX = Math.sin(a) * 9; s.knockZ = Math.cos(a) * 9;
    p.vel.x = Math.sin(a) * 6; p.vel.z = Math.cos(a) * 6; p.vel.y = 5;
    say('Shaken off! Climb again after the attack.');
    return true;
  }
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
      if (!alive(e) || e.state === 'active' || !(e.height >= 1.8 && e.radius > 0) || b.y < e.y - 1.4 || b.y > back(e) + 4) continue;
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
    say('Climb to attack. Jump off before its next strike!');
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
    grip.blend = Math.min(1,(grip.blend || 0) + dt * 7);
    const y = Math.min(y0, e.y + grip.h);
    // Move over the shoulder during the last metre instead of snapping inward.
    const r = Math.min(e.radius + 0.3, width(e) * 0.8 + Math.max(0, y0 - y));
    const x = e.x + Math.sin(grip.angle) * r, z = e.z + Math.cos(grip.angle) * r;
    if (Math.hypot(x-b.x,y-b.y,z-b.z) > 2 || !fits(solids, x, z, y, heightAt) || (i.mz < 0 && y <= heightAt(x,z) + 0.05)) return release();
    b.x += (x-b.x)*grip.blend; b.z += (z-b.z)*grip.blend; b.y = y;
    const turnToBody = grip.angle + Math.PI - b.yaw;
    b.yaw += Math.atan2(Math.sin(turnToBody),Math.cos(turnToBody)) * (1-Math.exp(-20*dt));
    if (y >= y0) {
      mount = e; grip = null;
      return { done: true, base: 'ground', vx: 0, vy: 0, vz: 0 };
    }
    return { base: 'climb', anim: 'climb', speed: i.wm * speed, cost: dt * (CLIMB.hangCost + i.wm * CLIMB.cost) };
  }
  return { edge, floor, stop, step, strike, shakeOff, get on() { return !!grip; } };
}

// =============================================================================
// Aglitica: pet/soar.js
// Slimes that are with a hero who glides, climbs or falls from high up fly along: beside the hero and a little behind, several in a loose V.
//   soar(b, slot, n, look, dt)   for anything with x, y, z, yaw: moves b while its hero is in the air and until it stands again; true so long.
//                                slot: the seat of the hero in the shared world (-1 or the player's own seat: the hero of this game).
//                                Sets b.lean, b.roll, and b.act = 'soar', b.high, b.up for the slimes of kevins/. b.v gets a push with each beat.
//   about(slot), gliding(slot)   how that hero moves                rest(b)  its wings are gone at once          size: b.size (1) times look.size
// Nothing is sent: where a friend is and what they do has long been known (net/heroes.js).
// =============================================================================
import * as THREE from 'three';
import { G, heightAt } from '../core.js';
import * as wings from './wings.js';

const PI = Math.PI, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), damp = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt));
const SCALE = 1.02, UP = { glide: 1, climb: 1, air: 1 };
const heroes = new Map();                                    // seat -> what is known about how that hero flies, and who is with them
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _r = { x: 0, z: 0, hit: false };
const net = () => (G.sys.net && G.sys.net.live ? G.sys.net : null);
const water = (x, z) => (G.sys.home && G.sys.home.waterAt ? Math.max(0, G.sys.home.waterAt(x, z) || 0) : 0);
function floor(x, z) { const h = heightAt(x, z), w = water(x, z); return w > 0.25 ? h + w - 0.12 : Math.max(h, -0.12); }

const stale = (F) => wings.played() - F.at > 3;                 // nobody has called soar() for it lately: it was let go in the air
function hero(slot, dt) {
  const n = net(), me = slot < 0 || slot === undefined || !n || slot === n.you, key = me ? -1 : slot; let h = heroes.get(key); if (!h) heroes.set(key, h = { me, x: NaN, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, vz: 0, air: false, glide: false, at: -1, team: [], ok: false });
  if (h.at === G.time.frame) return h; h.at = G.time.frame; for (let i = 0; i < h.team.length; i++) { const b = h.team[i]; if (b && (!b.fly || stale(b.fly))) h.team[i] = null; } const P = G.player, f = me ? null : n.heroes.get(slot); h.ok = me || (!!f && f.seen !== false); if (!h.ok) { h.air = h.glide = false; return h; }
  const p = me ? P.pos : f.pos, state = me ? P.state : f.state, k = Math.max(dt, 0.004); if (!Number.isFinite(h.x) || Math.hypot(p.x - h.x, p.z - h.z) > 12) { h.vx = h.vy = h.vz = 0; } else { h.vx = damp(h.vx, (p.x - h.x) / k, 14, dt); h.vy = damp(h.vy, (p.y - h.y) / k, 9, dt); h.vz = damp(h.vz, (p.z - h.z) / k, 14, dt); }
  h.x = p.x; h.y = p.y; h.z = p.z; h.yaw = me ? P.yaw : f.yaw; const above = p.y - Math.max(heightAt(p.x, p.z), 0), off = me ? !P.grounded : true;
  h.glide = state === 'glide' && above > 0.8; h.air = off && !!UP[state] && (above > 2.6 || ((h.glide || state === 'climb') && above > 0.8)); return h;
}
/** { x, y, z, yaw, vx, vy, vz, air, glide }: what every screen knows about that hero. */
export const about = (slot, dt = 0.016) => hero(slot, dt);
export const gliding = (slot, dt = 0.016) => hero(slot, dt).glide;

/** The first free place of the V; the slime takes the side it is on already. */
function place(h, b) { if (b.fly.place !== undefined && h.team[b.fly.place] === b) return; const dx = b.x - h.x, dz = b.z - h.z, right = dx * -Math.cos(h.yaw) + dz * Math.sin(h.yaw) > 0 ? 1 : 0; for (let k = 0; k < 16; k++) { const i = k < 2 ? (k + right) % 2 : k; if (!h.team[i]) { h.team[i] = b; b.fly.place = i; return; } } b.fly.place = 15; }
function leave(h, b) { if (h.team[b.fly.place] === b) h.team[b.fly.place] = null; b.fly.place = undefined; }

export function rest(b) { if (b.fly) { wings.drop(b.fly.w); for (const h of heroes.values()) leave(h, b); b.fly = null; b.lean = b.roll = b.bob = 0; if (b.act === 'soar') { b.act = 'rest'; b.high = false; } } }

export function soar(b, slot, n, look, dt) {
  const h = hero(slot, dt); if (b.fly && (stale(b.fly) || b.fly.h !== h)) rest(b); let F = b.fly; if (!F && !h.air) return false; if (!Number.isFinite(b.x) || !Number.isFinite(b.z)) { b.x = h.x - Math.sin(h.yaw) * 1.5; b.z = h.z - Math.cos(h.yaw) * 1.5; b.y = h.y; } const size = SCALE * look.size, t = wings.tints(look);
  if (!F) { F = b.fly = { h, at: wings.played(), up: false, t: 0, vy: 0, ph: Math.random() * 6, power: 0, beat: 0, seed: Math.random() * 9, yaw0: b.yaw, w: { open: 0, a0: 0, a1: 0, twist: 0, slot: undefined, m: null, tint: t, far: false, seen: 0 }, place: undefined }; }
  F.at = wings.played(); F.t += dt; const deck = !h.air && h.y - floor(h.x, h.z) > 0.5 ? h.y : -99, under = () => Math.max(floor(b.x, b.z), Math.hypot(b.x - h.x, b.z - h.z) < 2.6 ? deck : -99), low = under();
  if (h.air && !F.up) { F.up = true; F.t = 0; F.vy = 0; b.y = Math.max(low, Number.isFinite(b.y) ? b.y : low); place(h, b); if (F.w.open < 0.2) { F.ph = -0.6; wings.shed(b.x, b.y + 0.4 * size, b.z, t, 7, size); wings.whoosh(b.x, b.z, 1); if (b.v !== undefined) b.v -= 3; b.beat = 1; } }
  if (F.up) {
    const row = (F.place >> 1), side = F.place & 1 ? 1 : -1, lat = 2.2 + row * 1.75 + size * 0.4, back = 0.5 + row * 1.7, sy = Math.sin(h.yaw), cy = Math.cos(h.yaw), calm = Math.min(1, F.t / 0.9);
    let tx = h.x - cy * side * lat - sy * back, tz = h.z + sy * side * lat - cy * back, ty = h.y + 0.55 + row * 0.3 + Math.sin(F.t * 1.25 + F.seed) * 0.14;
    if (Math.hypot(h.x - b.x, h.z - b.z) > 26 || Math.abs(h.y - b.y) > 26) { b.x = tx; b.z = tz; b.y = ty; }
    if (h.air) {
      if (h.me) { const c = G.cam, dx = c.x - h.x, dz = c.z - h.z, l = Math.hypot(dx, dz) || 1, a = ((tx - h.x) * dx + (tz - h.z) * dz) / l, o = ((tx - h.x) * dz - (tz - h.z) * dx) / l, room = 2 * size; if (a > 0 && Math.abs(o) < room) { const push = (o < 0 ? -1 : 1) * room - o; tx += dz / l * push; tz -= dx / l * push; } }      // never between the camera and the hero
      const r = 1.6 + 3.2 * calm; b.x = damp(b.x, tx, r, dt) + h.vx * dt * 0.9 * calm; b.z = damp(b.z, tz, r, dt) + h.vz * dt * 0.9 * calm; b.y = damp(b.y, ty, 1.2 + 3.6 * calm, dt) + h.vy * dt * 0.8 * calm;
      const ex = b.x - h.x, ez = b.z - h.z, e = Math.hypot(ex, ez), clear = 0.65 + 0.55 * size; if (e < clear && Math.abs(b.y - h.y - 0.5) < 1.7) { const k = Math.min(1, dt * 14) * (clear - e) / (e || 1); b.x += e > 0.01 ? ex * k : -cy * side * clear * 0.2; b.z += e > 0.01 ? ez * k : sy * side * clear * 0.2; }      // around the hero, never through them
    } else {                                                 // the hero stands again: down beside them
      const dx = b.x - h.x, dz = b.z - h.z, d = Math.hypot(dx, dz) || 1, ring = clamp(d, 1.9, deck > -99 ? 2.3 : 2.7 + row); b.x = damp(b.x, h.x + dx / d * ring, 3, dt); b.z = damp(b.z, h.z + dz / d * ring, 3, dt); const high = b.y - low; F.vy = Math.max(-7 - high * 1.6, F.vy - (9 + high * 3) * dt);      // the hero may have dropped like a stone
      b.y += Math.max(F.vy, -(b.y - low) * 3.2 - 0.5) * dt;
    }
    const w = G.sys.world, g = under(); if (w && w.resolveCircle && b.y - g < 14) { const q = w.resolveCircle(b.x, b.z, 0.45, _r, b.y) || _r; if (q.hit) { b.x = q.x; b.z = q.z; } }
    const g2 = under(); if (b.y < g2 + (h.air ? 0.35 * calm : 0)) b.y = h.air ? damp(b.y, g2 + 0.35, 12, dt) : g2; if (b.y < g2) b.y = g2;
    if (!h.air && b.y - g2 < 0.03) { F.up = false; F.t = 0; b.y = g2; leave(h, b); if (b.v !== undefined) b.v -= 3.5; b.beat = 1; wings.whoosh(b.x, b.z, 0.35); }
  }
  // ---- the wings: heavy beats, the tips behind; still and tilted while gliding; quick when the hero climbs
  const W = F.w, climb = h.air && h.vy > 0.5, start = F.up && F.t < 1.1, brake = F.up && !h.air, turn = clamp(wrap(h.yaw - F.yaw0) / Math.max(dt, 0.004), -2.5, 2.5); F.yaw0 = h.yaw;
  const cycle = (F.t + F.seed) % 7.5, want = !F.up ? 0 : start || brake ? 1 : climb ? 0.95 : h.glide ? (cycle < 2.1 ? 0.72 : 0) : 0.8, rate = (start ? 9.5 : brake ? 10.5 : climb ? 11 : 6.4); F.power = damp(F.power, want, want > F.power ? 6 : 2.4, dt);
  const p0 = F.ph; F.ph += rate * dt * (0.35 + 0.65 * Math.min(1, F.power * 1.6)) * (1-.21*Math.cos(F.ph)); if (Math.floor((F.ph - 1.7) / (2 * PI)) !== Math.floor((p0 - 1.7) / (2 * PI)) && F.power > 0.25) { if (b.v !== undefined) b.v -= 1.5 * F.power; b.beat = F.power; wings.whoosh(b.x, b.z, 0.32 * F.power); }
  W.open = F.up ? Math.min(1, W.open + dt / 0.5) : Math.max(0, W.open - dt / 0.38); const o = W.open; W.a0 = 0.2 + F.power * 0.6 * Math.sin(F.ph) + (1 - o) * 0.5; W.a1 = 0.36 + F.power * 0.86 * Math.sin(F.ph - .84) + (1 - F.power) * 0.03 * Math.sin(F.t * 9 + F.seed); W.twist = .09 + F.power * (.27*Math.cos(F.ph-.25)+.055*Math.sin(F.ph*2));
  const v = Math.hypot(h.vx, h.vz); b.lean = damp(b.lean || 0, F.up ? (brake ? -0.25 : clamp(v * 0.022 - h.vy * 0.03, -0.15, 0.3)) : 0, 4, dt); b.roll = damp(b.roll || 0, F.up ? clamp(-turn * 0.3, -0.5, 0.5) : 0, 3.5, dt); if (F.up) b.yaw += wrap((v > 1 && h.air ? Math.atan2(h.vx, h.vz) : h.yaw) - b.yaw) * Math.min(1, dt * 5);
  const c = G.cam, dist = Math.hypot(c.x - b.x, c.y - b.y - 0.5, c.z - b.z), bob = F.up ? 0.07 * F.power * -Math.sin(F.ph - 0.5) : 0; b.bob = bob;
  if (o <= 0 && !F.up) { wings.drop(W); b.fly = null; b.high = false; b.lean = b.roll = b.bob = 0; if (b.act === 'soar') b.act = 'rest'; return false; }
  _m.compose(_p.set(b.x, b.y + 0.015 + bob, b.z), _q.setFromEuler(_e.set(b.lean, b.yaw, b.roll, 'YXZ')), _s.setScalar(size * (b.size === undefined ? 1 : Math.max(0.02, b.size)))); if (dist < 1.5 * size || b.hidden) wings.drop(W); else wings.put(W, _m, t, dist);
  if (F.up) { b.high = true; b.act = 'soar'; b.up = b.y - floor(b.x, b.z); return true; } if (b.act === 'soar') { b.high = false; b.up = 0; b.act = 'rest'; } return false;
}
/** Title screen, another room. */
export function clear() { for (const h of heroes.values()) for (const b of h.team) if (b && b.fly) { wings.drop(b.fly.w); b.fly = null; } heroes.clear(); }

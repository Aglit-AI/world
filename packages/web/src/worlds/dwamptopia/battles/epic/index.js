// src/worlds/dwamptopia/battles/epic/index.js: the spectacle of great fights, one look for all of them. How to use it: src/epic/EPIC.md.
//   import * as epic from './index.js';
// Things that last (mood, glow, trail, back) are asked for again every frame and end by themselves when nobody asks. Nothing here changes
// a rule, a hit or a health: every player's own game draws it from what that game already knows.
import * as THREE from 'three';
import { G, on } from '../../../../core.js';
import * as bits from './bits.js';
import * as marks from './marks.js';
import * as mood_ from './mood.js';
import { rich, calm } from './set.js';
import * as view from './view.js';
export { rich, shakes, calm } from './set.js';
export { mood, flash } from './mood.js';
export { kick, hold, back, shot, phaseShot, showing, card } from './view.js';

let camera = null, ready = false;
const far = (x, z) => Math.hypot(x - G.player.pos.x, z - G.player.pos.z);
const guard = (fn, reach = 130) => (x, ...r) => { const z = r[fn.zAt || 0]; if (ready && far(x, z) < reach) fn(x, ...r); };
const third = (fn) => { fn.zAt = 1; return fn; };

export const ring = guard(marks.ring), cracks = guard(marks.cracks), dust = guard(bits.dust), debris = guard(bits.debris), embers = guard(bits.embers);
export const sparks = guard(third((x, y, z, o) => bits.sparks(x, y, z, o)));
export function trail(...q) { if (ready) marks.trail(...q); }
/** A glow that builds, with light streaming in. k 0..1 */
export function glow(key, x, y, z, k, o = {}) { if (!ready || far(x, z) > 130) return; marks.glow(key, x, y, z, k, o); if (k > 0.1 && Math.random() < k * 0.6) bits.gather(x, y, z, { r: (o.r || 2.5) * 1.8, n: 2, color: o.color }); }
// A single cosmetic bolt at the growth beat. Reuse the pooled combat ribbons, never
// create a projectile or send an attack. Low quality skips the two outward arcs.
export function surge(x, y, z, color, reach = 5) {
  if (!ready || G.mode !== 'play' || far(x, z) > 70 || calm()) return;
  const fx = G.sys.fx;
  if (!fx) return;
  fx.spawn('chain', { x: x + 4, y: y + 32, z: z - 4, tx:x, ty:y, tz:z, element:'volt', color, scale:2.8, dur:0.42 });
  if (rich() < 0.65) return;
  for (const side of [-1,1]) fx.spawn('chain', {
    x, y, z, tx:x + side * reach, ty:y - reach * 0.45, tz:z + reach * 0.3,
    element:'volt', color, scale:1.1, dur:0.28,
  });
}
/** A heavy blow on the ground, everything at once: ring, cracks, dust, stones, sparks and the camera. power 0.3 (a stamp) .. 1.5 (the end of
 *  the world). color: the foe's light. stone: the ground it breaks. The camera feels it less from far away. */
export function impact(x, z, { power = 0.7, color = '#ffe0a0', stone = '#8d88a0', dusty = '#cfc6dc', r = 4 + 7 * power, crack = power >= 0.5, still = false } = {}) {
  if (!ready) return; const d = far(x, z); if (d > 130) return;
  marks.ring(x, z, { r, dur: 0.45 + 0.3 * power, color }); if (power >= 1) marks.ring(x, z, { r: r * 1.5, dur: 0.9, color, wait: 0.12 });
  if (crack) marks.cracks(x, z, { r: r * 0.62, dur: 4 + 4 * power, color });
  bits.dust(x, z, { r: r * 0.3, power, n: 8 + 10 * power, color: dusty }); if (power >= 0.5) bits.debris(x, z, { r: r * 0.12, n: 4 + 8 * power, power, color: stone });
  bits.sparks(x, G.player.pos.y + 0.4, z, { n: 8 + 14 * power, power: 0.6 + power * 0.5, color });
  if (!still) view.kick(power * Math.max(0, 1 - Math.max(0, d - r) / 45));
}

export function init(ctx) {
  if (ready) return; const root = new THREE.Group(); root.name = 'epic'; ctx.scene.add(root); camera = ctx.camera;
  bits.build(root); marks.build(root); mood_.build(ctx.scene); view.build(); ready = true;
  marks.warm(); bits.warm();                                       // shown once while the game loads, so the first blow does not wait for its shaders
  on('game:start', () => { mood_.reset(); view.reset(); });
}
export function update(dt) {
  if (!ready || !(dt > 0)) return; dt = Math.min(dt, 0.1);
  bits.step(dt); marks.step(dt); mood_.step(dt); view.step(dt, camera);
}
/** For tests: what is being drawn now. */
export const info = () => ({ ...bits.count(), ...marks.count(), mood: mood_.amount(), shot: view.showing() });

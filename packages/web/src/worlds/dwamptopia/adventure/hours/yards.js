// hours/yards.js — the ringers' six practice yards as plain data (HOURS.md). Pure. Metres in the yard's own frame: y 0 is its floor.
//   stone: still boxes { p, h: half sizes, tilt? about z }      loose: { shape, p, every?, phase? } falls and rolls; put back every so often
//   cart: a cart of real invention parts                       kin: boards that follow a clock: pose(t) -> [x, y, z, turn about z]
//   plate + door: the door is up while something stands on the plate       bells: { p, room?, base?: where its post stands } all have to sound at once
import { heightAt } from '../../../../core.js';
const B = (x, y, z, hx, hy, hz, tilt) => ({ p: [x, y, z], h: [hx, hy, hz], tilt });
const ease = (t) => t * t * (3 - 2 * t);
const lift = (t) => { t %= 8; const k = t < 1.5 ? 0 : t < 4 ? ease((t - 1.5) / 2.5) : t < 5 ? 1 : t < 7.5 ? 1 - ease((t - 5) / 2.5) : 0; return [0, 0.14 + 3 * k, 0, 0]; };
const board = (i) => (t) => { const a = t * 1.8 + i * Math.PI / 3; return [Math.sin(a) * 2.6, 3.4 - Math.cos(a) * 2.6, 0, 0]; };
const swing = (t) => { const a = 0.9 * Math.sin(t * 1.5); return [-2 + 5 * Math.sin(a), 7 - 5 * Math.cos(a), -3, a]; };
const steps = Array.from({ length: 6 }, (_, i) => B(-10.4 + i * 0.7, 0.2 + i * 0.2, 0, 0.35, 0.2 + i * 0.2, 1.4));

export const YARDS = [
  { id: 'hoist', name: 'Halfway Hoist', x: -144, z: 344, yaw: 0, tip: 'The board climbs halfway. Its last climb can be folded up and hung where you stand.',
    stone: [B(0, 5.75, 4.5, 1.6, 0.15, 1.2), B(-1.35, 2.8, 5.4, 0.2, 2.8, 0.2), B(1.35, 2.8, 5.4, 0.2, 2.8, 0.2)],
    kin: [{ box: [1.2, 0.12, 1.2], pose: lift, look: 'board' }], bells: [{ p: [0, 7, 5], base: 5.9 }], pay: [['item:gleam_dust', 2], ['glint', 120]] },
  { id: 'cart', name: 'Hasty Cart', x: -208, z: 392, yaw: 0.79, tip: 'The door listens to the plate, and the cart is always in a hurry.',
    stone: [B(-7, 1.05, -2, 3.7, 0.12, 1.5, -0.32), B(-10.2, 1.1, -2, 0.3, 1.1, 1.5), B(10.4, 0.5, -2, 0.3, 0.5, 1.5), B(0.35, 1.5, 5.6, 0.15, 1.5, 2), B(3.65, 1.5, 5.6, 0.15, 1.5, 2), B(2, 1.5, 7.45, 1.5, 1.5, 0.15), B(2, 3.1, 5.6, 1.8, 0.1, 2)],
    cart: { p: [-9, 2.45, -2], tilt: -0.32, push: 7, every: 9 }, loose: [{ ball: 0.5, mass: 45, p: [-1, 0.5, 1.6], look: 'stone' }],
    plate: { x: 2, z: -2, hx: 0.9, hz: 1.2 }, door: { box: [1.45, 1.4, 0.12], p: [2, 1.4, 3.6], up: 2.6, speed: 1.4 },
    bells: [{ p: [2, 1.3, 6.6], room: [0.5, 3.5, 3.6, 7.3] }], pay: [['item:shell_plate', 2], ['glint', 120]] },
  { id: 'stair', name: 'Falling Stair', x: 224, z: 216, yaw: 0, tip: 'Three slabs fall, one after another. A stair, if only they would wait.',
    stone: [...steps, B(-5.6, 1.2, 0, 1.1, 1.2, 1.4), B(5.6, 1.7, 0, 1.6, 1.7, 1.4)],
    loose: [-2.9, -0.2, 2.5].map((x, i) => ({ cyl: [1.05, 0.14], mass: 80, p: [x, 9, 0], every: 5, phase: i * 0.45, look: 'slab' })),
    bells: [{ p: [6.2, 4.6, 0], base: 3.4 }], pay: [['item:glowcap', 3], ['glint', 160]] },
  { id: 'wheel', name: 'Giddy Wheel', x: 232, z: -24, yaw: 1.57, tip: 'Nobody has ever kept breakfast down on this wheel. Give it a longer note.',
    stone: [B(0, 6.05, 2.4, 1.5, 0.15, 1.2), B(0, 2.95, 3.4, 0.25, 2.95, 0.2)],
    kin: [0, 1, 2, 3, 4, 5].map((i) => ({ box: [0.75, 0.1, 0.9], pose: board(i), hub: [0, 0], look: 'board' })), bells: [{ p: [0, 7.3, 2.9], base: 6.2 }], pay: [['item:lamp_oil', 3], ['glint', 160]] },
  { id: 'clapper', name: 'Stray Clapper', x: -64, z: -48, yaw: 0, tip: 'The clapper swings six steps away from its bell. Bring it the swing, not the clapper.',
    stone: [B(-2, 3.6, -5, 0.25, 3.6, 0.25), B(-2, 7.2, -4, 0.2, 0.2, 1.3), B(2.6, 1.8, 3.7, 0.2, 1.8, 0.2)],
    kin: [{ ball: 0.55, pose: swing, look: 'clapper', rope: [-2, 7, -3] }], bells: [{ p: [1.9, 3.9, 3] }], pay: [['item:wisp_filament', 2], ['glint', 200]] },
  { id: 'twins', name: 'Two Tongues', x: -184, z: -8, yaw: -0.79, tip: 'Both bells must sound together. Friends help. So does a bell that takes its time.',
    stone: [B(0, 0.9, 0, 0.2, 0.9, 2.6)], loose: [{ ball: 0.5, mass: 45, p: [-4, 0.5, 1.5], look: 'stone' }],
    bells: [{ p: [-8, 1.4, 0] }, { p: [8, 1.4, 0] }], pay: [['item:gleam_dust', 3], ['glint', 200]] },
];
export const HALF = [11, 8], BELL_R = 0.45, SOUND = 1, WAKE = 70, SEE = 110;
/** The floor of a yard: just above the highest ground under it. */
export function floorY(Y) { if (Y.y0 === undefined) { let m = -1e9; for (let a = -HALF[0]; a <= HALF[0]; a += 1) for (let b = -HALF[1]; b <= HALF[1]; b += 1) { const [x, z] = toWorld(Y, a, b); m = Math.max(m, heightAt(x, z)); } Y.y0 = Math.round((m + 0.3) * 100) / 100; } return Y.y0; }
export function toWorld(Y, a, b) { const c = Math.cos(Y.yaw), s = Math.sin(Y.yaw); return [Y.x + c * a + s * b, Y.z - s * a + c * b]; }
export function toYard(Y, x, z) { const c = Math.cos(Y.yaw), s = Math.sin(Y.yaw), dx = x - Y.x, dz = z - Y.z; return [c * dx - s * dz, s * dx + c * dz]; }
export const inYard = (Y, x, z) => { const [a, b] = toYard(Y, x, z); return Math.abs(a) <= HALF[0] && Math.abs(b) <= HALF[1]; };

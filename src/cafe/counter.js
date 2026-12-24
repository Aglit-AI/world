// Shared furniture for the village cafe and streamed street fronts.
import * as THREE from 'three';
import { COUNTER, CASE } from './plan.js';
const PI = Math.PI, T = COUNTER.h;
export const MACHINE = [-0.55, T, COUNTER.z - 0.05];
export const COLOURS = { PLUM: ['#86436b', '#512c56'], CREAM: ['#fbeed6', '#c7a5a4'], WALNUT: ['#7d5240', '#4e3044'], BRASS: ['#e5b355', '#99664a'], COPPER: ['#d98a5c', '#8c4d68'], CUP: ['#fff6e6', '#c9adb4'], COFFEE: ['#5a3628', '#38202e'], LEAF: ['#7cab58', '#47785e'], BLUSH: ['#e9a49a', '#a8627e'], OAT: ['#ead2a6', '#b0877e'], SLATE: ['#4b4358', '#322a45'], CRUMB: ['#dda662', '#9c6554'], JAM: ['#a63c62', '#642a55'] };

export function cafeCounter(g, materials, { box, tube, turned, put, bar, ball, half, ring, BOARD_IN }) {
    const { PLUM, CREAM, WALNUT, BRASS, COPPER, CUP, BLUSH, OAT, SLATE, CRUMB, JAM } = materials;
    // counter: plum boards, a thick pale top with a rounded lip
    const c = COUNTER; box(g, WALNUT, c.w - 0.14, 0.92, c.d - 0.16, c.x, 0.5, c.z); for (let i = 0; i < 12; i++) box(g, i % 2 ? PLUM : BOARD_IN, c.w / 12 - 0.03, 0.74, 0.04, c.x + (i - 5.5) * c.w / 12, 0.53, c.z + c.d / 2 - 0.05);
    box(g, 'timber', c.w - 0.06, 0.12, c.d - 0.04, c.x, 0.1, c.z); box(g, OAT, c.w + 0.1, 0.07, c.d + 0.12, c.x, T - 0.035, c.z); bar(g, BRASS, [c.x - c.w / 2 + 0.1, 0.2, c.z + 0.46], [c.x + c.w / 2 - 0.1, 0.2, c.z + 0.46], 0.022);

    // the machine: a lying brass drum on copper legs, two spouts with brake levers for handles, a dial, a bell on top, cups kept warm on a rail
    { const [mx, my, mz] = MACHINE; box(g, COPPER, 1.12, 0.07, 0.48, mx, my + 0.04, mz); for (let i = 0; i < 9; i++) box(g, SLATE, 0.09, 0.02, 0.26, mx - 0.48 + i * 0.12, my + 0.085, mz + 0.08);
      for (const s of [-1, 1]) { box(g, COPPER, 0.09, 0.36, 0.2, mx + s * 0.45, my + 0.24, mz - 0.12); put(g, half, BRASS, mx + s * 0.52, my + 0.52, mz - 0.1, [0.2, 0.13, 0.2], [0, 0, -s * PI / 2]); for (const o of [0.5, 0.2]) put(g, ring, COPPER, mx + s * o, my + 0.52, mz - 0.1, [0.205, 0.205, 0.14], [0, PI / 2, 0]); }
      tube(g, BRASS, 0.2, 0.2, 1.04, mx, my + 0.52, mz - 0.1, 22, 0, PI / 2);
      for (const s of [-1, 1]) { const x = mx + s * 0.25; tube(g, COPPER, 0.065, 0.065, 0.13, x, my + 0.44, mz + 0.13, 12); tube(g, SLATE, 0.075, 0.06, 0.05, x, my + 0.36, mz + 0.13, 12); bar(g, WALNUT, [x, my + 0.36, mz + 0.18], [x, my + 0.34, mz + 0.38], 0.022); bar(g, BRASS, [x, my + 0.5, mz + 0.13], [x + 0.03, my + 0.74, mz + 0.24], 0.014); put(g, ball, PLUM, x + 0.03, my + 0.76, mz + 0.25, 0.034); turned(g, CUP, [[0.02, 0], [0.04, 0.005], [0.055, 0.075], [0.045, 0.075]], 12, x, my + 0.1, mz + 0.13); }
      put(g, new THREE.CylinderGeometry(0.075, 0.075, 0.03, 16), CUP, mx, my + 0.53, mz + 0.11, 1, [PI / 2, 0, 0]); put(g, ring, BRASS, mx, my + 0.53, mz + 0.125, [0.075, 0.075, 0.1]); box(g, JAM, 0.012, 0.055, 0.01, mx + 0.012, my + 0.55, mz + 0.13, 0, 0, -0.5);
      bar(g, BRASS, [mx - 0.42, my + 0.8, mz - 0.1], [mx + 0.42, my + 0.8, mz - 0.1], 0.012); for (const s of [-1, 1]) bar(g, BRASS, [mx + s * 0.42, my + 0.66, mz - 0.1], [mx + s * 0.42, my + 0.8, mz - 0.1], 0.012);
      for (let i = 0; i < 5; i++) { if (i === 2) continue; for (let j = 0; j < 1 + (i + 1) % 2; j++) turned(g, i % 2 ? BLUSH : CUP, [[0.03, 0.08], [0.06, 0.07], [0.068, 0], [0.055, 0]], 12, mx - 0.32 + i * 0.16, my + 0.715 + j * 0.055, mz - 0.1); }
      put(g, half, BRASS, mx, my + 0.72, mz - 0.1, [0.075, 0.065, 0.075]); put(g, ball, COPPER, mx, my + 0.79, mz - 0.1, 0.016); bar(g, COPPER, [mx - 0.52, my + 0.5, mz + 0.05], [mx - 0.56, my + 0.2, mz + 0.24], 0.012); }

    // the cake case: walnut foot, brass edges, two boards of cakes. Its panes are index.js
    { const x = CASE.x, w = CASE.w, z = c.z, y = T, h = CASE.h - T; box(g, WALNUT, w, 0.06, 0.6, x, y + 0.03, z); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, BRASS, 0.028, h, 0.028, x + sx * (w / 2 - 0.02), y + h / 2, z + sz * 0.27); for (const sz of [-1, 1]) box(g, BRASS, w, 0.028, 0.028, x, y + h, z + sz * 0.27); for (const sx of [-1, 1]) box(g, BRASS, 0.028, 0.028, 0.56, x + sx * (w / 2 - 0.02), y + h, z);
      const tart = (px, pz, r, m, top) => { turned(g, CRUMB, [[0.01, 0], [r * 0.86, 0], [r, 0.05], [r * 0.93, 0.055], [r * 0.9, 0.035]], 16, px, y + 0.085, pz); tube(g, m, r * 0.9, r * 0.9, 0.012, px, y + 0.126, pz, 16); for (let i = 0; i < 6; i++) put(g, ball, top, px + Math.cos(i * 1.05) * r * 0.56, y + 0.14, pz + Math.sin(i * 1.05) * r * 0.56, r * 0.2); put(g, ball, top, px, y + 0.145, pz, r * 0.22); };
      tart(x - 0.5, z + 0.1, 0.17, JAM, BLUSH); tart(x + 0.52, z + 0.08, 0.16, OAT, JAM);
      { const px = x + 0.02, pz = z + 0.06; turned(g, CUP, [[0.01, 0], [0.12, 0], [0.05, 0.03], [0.05, 0.08], [0.23, 0.1], [0.23, 0.115], [0.01, 0.115]], 20, px, y + 0.06, pz); const a = PI * 1.68; for (const [r, h0, h1, m] of [[0.185, 0, 0.055, CRUMB], [0.187, 0.055, 0.075, CREAM], [0.185, 0.075, 0.13, CRUMB], [0.19, 0.13, 0.155, PLUM]]) put(g, new THREE.CylinderGeometry(r, r, h1 - h0, 22, 1, false, 0.9, a), m, px, y + 0.175 + (h0 + h1) / 2, pz, 1); for (const e of [0.9, 0.9 + a]) box(g, OAT, 0.012, 0.13, 0.17, px + Math.sin(e) * 0.09, y + 0.24, pz + Math.cos(e) * 0.09, e); for (let i = 0; i < 7; i++) { const e = 1.1 + i * 0.75; put(g, ball, i % 2 ? CREAM : JAM, px + Math.sin(e) * 0.13, y + 0.345, pz + Math.cos(e) * 0.13, 0.026); } }
      for (let i = 0; i < 4; i++) put(g, ball, i % 2 ? CRUMB : OAT, x - 0.26 + (i % 2) * 0.1, y + 0.1, z - 0.16 + (i >> 1) * 0.09, [0.065, 0.04, 0.045], [0, i, 0]); }
}

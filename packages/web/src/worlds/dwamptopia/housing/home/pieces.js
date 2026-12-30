// =============================================================================
// World — home/pieces.js
// The shapes of the furnishings in catalog.js: small models made of a few painted solids, mixed with pieces of the packed kit.
// build(entry, tint) returns a group with one mesh per material (its foot at y = 0, its front towards +z) and is kept, so ten chairs cost one model.
// =============================================================================
import * as THREE from 'three';
import { unifyModel, mergeStatic, pairMat } from '../../../../characters/look/cohesion.js';
import { lin, mix3 } from '../../../../characters/look/palette.js';
import { model } from '../../../../rendering/environment/kit.js';
import { part, mergeGeometries } from '../../../../rendering/toon.js';
import { GLOWS } from './catalog.js';
import { kitHas } from './kitset.js';

const PI = Math.PI, BOX = new THREE.BoxGeometry(1, 1, 1), BALL = new THREE.SphereGeometry(0.5, 14, 9), DROP = new THREE.OctahedronGeometry(0.5, 0), cyls = new Map(), TUBE = new Map();
const cyl = (a, b, n) => { const k = a + '_' + b + '_' + n; if (!cyls.has(k)) cyls.set(k, new THREE.CylinderGeometry(a, b, 1, n)); return cyls.get(k); };
/** A box that has been sat on: rounded on every side. */
const SOFT = (() => { const g = new THREE.SphereGeometry(1, 16, 10), p = g.attributes.position, f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.42); for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) / 2, f(p.getY(i)) / 2, f(p.getZ(i)) / 2); g.computeVertexNormals(); return g; })();
let paint = null; const glowMats = new Map();
export const paintMat = () => (paint ||= pairMat('prop', [[1, 1, 1], [0.50, 0.41, 0.66]], { vertexColors: true, detail: 0 }));
const indoor = [];
/** The same paint for what stands in house i: it warms up with the room when the lamps are lit (house.js sets uEmis). */
export const paintIn = (i) => (indoor[i] ||= pairMat('prop', [[1, 1, 1], [0.50, 0.41, 0.66]], { vertexColors: true, detail: 0, emissive: [0.0003 * (i + 1), 0.0002, 0.0001] }));
/** The material of something that shines: brighter as the island's windows light up. */
export function glowMat(name) { let m = glowMats.get(name); if (!m) { const c = lin(GLOWS[name] || GLOWS.gold); m = pairMat('prop', [c, mix3(c, [0.45, 0.22, 0.18], 0.45)], { emissive: [0.0011 + glowMats.size * 0.0001, 0.0009, 0.0006], detail: 0 }); m.userData.glow = { c, name }; glowMats.set(name, m); } return m; }
export function shine(window) { for (const m of glowMats.values()) { const g = m.userData.glow, k = g.name === 'ember' ? 0.75 + 0.6 * window : 0.10 + 1.25 * window; m.userData.look.u.uEmis.value.set(g.c[0] * k, g.c[1] * k, g.c[2] * k); } }

const OAK = '#a9744f', DARK = '#7a5148', CREAM = '#efe2ca', BRASS = '#dca648', IRON = '#5f5a78', LEAF = '#7fae58', MOSS = '#56875a', SOIL = '#7b5347', SKY = '#9fd6ee', STONE = '#b9b3c1', WATER = '#6fc3e0', INKY = '#3a2f4c', CORAL = '#e4766c', PINK = '#f598bb', LILAC = '#9a86d6', BARLEY = '#e6b95a', TEAL = '#5fa58f';
const tone = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString(), rnd = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
class Maker {
  constructor() { this.g = new THREE.Group(); this.p = []; this.l = new Map(); }
  put(geo, col, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) { this.p.push(part(geo, col, { x, y, z, sx: w, sy: h, sz: d, ry, rx, rz })); return this; }
  box(col, w, h, d, x, y, z, ry, rx, rz) { return this.put(BOX, col, w, h, d, x, y, z, ry, rx, rz); }
  soft(col, w, h, d, x, y, z, ry, rx, rz) { return this.put(SOFT, col, w, h, d, x, y, z, ry, rx, rz); }
  ball(col, w, h, d, x, y, z, ry, rx, rz) { return this.put(BALL, col, w, h, d, x, y, z, ry, rx, rz); }
  gem(col, w, h, d, x, y, z, ry, rx, rz) { return this.put(DROP, col, w, h, d, x, y, z, ry, rx, rz); }
  rod(col, a, b, h, x, y, z, rx = 0, rz = 0, n = 10, ry = 0) { return this.put(cyl(a, b, n), col, 1, h, 1, x, y, z, ry, rx, rz); }
  turned(col, pts, x = 0, y = 0, z = 0, n = 14) { const g = new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(...q)), n); this.p.push(part(g, col, { x, y, z })); g.dispose(); return this; }
  ring(col, r, t, x, y, z, rx = 0, ry = 0) { const k = r + '_' + t; if (!TUBE.has(k)) TUBE.set(k, new THREE.TorusGeometry(r, t, 6, 18)); return this.put(TUBE.get(k), col, 1, 1, 1, x, y, z, ry, rx); }
  glow(name, geo, w, h, d, x, y, z, ry = 0) { if (!this.l.has(name)) this.l.set(name, []); this.l.get(name).push(part(geo, null, { x, y, z, sx: w, sy: h, sz: d, ry })); return this; }
  kit(key, x, y, z, deg = 0, s = 1, o = {}) { if (!kitHas(key)) { if (o.or) o.or(this); return this; } const m = model(key, o.lod ?? 1); unifyModel(m, { kind: o.kind || 'prop', region: 'meadow', ink: false, ground: null, slots: o.slots, accent: o.accent || 0 }); m.position.set(x, y, z); m.rotation.y = deg * PI / 180; if (typeof s === 'number') m.scale.setScalar(s); else m.scale.set(...s); if (o.kind && o.kind !== 'rock') m.traverse((c) => { c.userData.lkNoInk = true; }); this.g.add(m); return this; }
  done() {
    const solid = (list, mat, plain) => { for (const p of list) { p.deleteAttribute('uv'); if (plain) p.deleteAttribute('color'); } const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = !plain; m.userData.lkNoInk = plain; this.g.add(m); };
    if (this.p.length) solid(this.p, paintMat(), false); for (const [n, l] of this.l) solid(l, glowMat(n), true); return mergeStatic(this.g);
  }
}
const lampBody = (m, name, x, y, z, s) => m.glow(name, BALL, s * 0.72, s, s * 0.72, x, y, z).rod(BRASS, s * 0.2, s * 0.24, s * 0.12, x, y + s * 0.5, z).rod(BRASS, s * 0.2, s * 0.14, s * 0.1, x, y - s * 0.5, z);
const legs = (m, col, x, z, h, t = 0.07) => { for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(col, t, h, t, a * x, h / 2, b * z); return m; };
const blooms = (m, n, acc, y, sx, sz, s) => { for (let i = 0; i < n; i++) m.kit('bush_flowers', (n === 1 ? 0 : (i / (n - 1) - 0.5)) * sx, y, (rnd(i + 5) - 0.5) * sz, i * 77, s, { kind: 'bush', accent: acc, or: (q) => q.ball(LEAF, 0.4, 0.3, 0.4, 0, y + 0.1, 0) }); return m; };
const flower = (m, col, x, y, z, s) => { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; m.ball(col, s * 0.62, s * 0.34, s * 0.62, x + Math.sin(a) * s * 0.42, y, z + Math.cos(a) * s * 0.42); } return m.ball(BARLEY, s * 0.42, s * 0.42, s * 0.42, x, y + s * 0.1, z); };

// Reuse a small faceted solid for clusters. The catalogue cache bakes these into one painted mesh per style.
const BUD = new THREE.IcosahedronGeometry(0.5, 0);
const bud = (m, c, w, h, d, x, y, z, rx = 0, rz = 0) => m.put(BUD, c, w, h, d, x, y, z, 0, rx, rz);
function fruitBush(m, hot) {
  m.rod(DARK, 0.046, 0.065, 0.52, 0, 0.26, 0);
  for (const x of [-0.31, 0, 0.31]) bud(m, hot ? '#6a854a' : x ? '#61b064' : '#85cc61', 0.76, x ? 0.69 : 0.92, 0.94, x, x ? 0.36 : 0.51, 0);
  for (let i = 0; i < 9; i++) {
    const a = i * PI * 2 / 9, x = 0.54 * Math.sin(a), z = 0.39 * Math.cos(a), y = 0.51 + 0.11 * Math.sin(i * 2);
    if (hot) m.rod(i % 2 ? '#f64933' : '#c22a32', 0.078, 0.012, 0.28, x, y, z, 0, 0.21, 6);
    else bud(m, i % 2 ? '#ffab34' : '#ffda65', 0.19, 0.19, 0.19, x, y, z);
  }
}
function outcrop(m, hot) {
  const k = hot ? 0.6 : 1;
  bud(m, hot ? '#654351' : '#797898', k * 1.5, k * 0.95, k * 1.42, 0, 0.32 * k, 0);
  for (const i of [-1, 0, 1]) {
    const x = i * 0.33 * k, y = (i ? 0.64 : 0.8) * k;
    m.rod(hot ? '#ff7138' : '#72acee', 0.11 * k, 0.16 * k, 0.54 * k, x, y - 0.12 * k, 0.12, 0.22, -i * 0.46, 5);
    m.gem(hot ? '#ffd769' : '#c9efff', 0.23 * k, 0.31 * k, 0.23 * k, x * 1.36, y + 0.14 * k, 0.18);
  }
}
function frame(m, t) {
  for (const x of [-0.93, 0.93]) m.box(t, 0.14, 2.4, 0.27, x, 1.2, 0);
  for (const y of [0.08, 2.32]) m.box(t, 1.72, 0.16, 0.27, 0, y, 0);
}
function posts(m) {
  for (const x of [-0.91, 0.91]) for (const z of [-0.91, 0.91]) {
    m.box(DARK, 0.14, 2.37, 0.14, x, 1.185, z).box(OAK, 0.18, 0.15, 0.18, x, 2.17, z);
  }
  for (const i of [-1, 1]) m.box(OAK, 2, 0.15, 0.15, 0, 2.31, 0.91 * i).box(DARK, 0.15, 0.16, 1.64, 0.91 * i, 2.31, 0);
}

const MAKE = {
  timber_wall(m, t) {
    frame(m, t);
    m.box(CREAM, 1.72, 2.08, 0.15, 0, 1.2, 0);
    for (const side of [-1, 1]) m.box(t, 0.115, 2.11, 0.19, 0.43 * side, 1.2, 0, 0, 0, side * 0.39);
  },
  mason_wall(m, t) {
    m.box(tone(t, 0.57), 1.99, 2.38, 0.2, 0, 1.19, 0);
    for (let j = 0; j < 6; j++) {
      let x = -1;
      for (const w of j % 2 ? [0.34, 0.66, 0.66, 0.34] : [0.67, 0.66, 0.67]) {
        m.box(tone(t, 0.83 + rnd(j + x) * 0.3), w - 0.018, 0.385, 0.265, x + w / 2, 0.2 + j * 0.4, 0);
        x += w;
      }
    }
  },
  lattice_wall(m, t) {
    frame(m, t);
    m.box(CREAM, 1.72, 0.7, 0.16, 0, 0.51, 0).box(t, 1.8, 0.1, 0.3, 0, 0.91, 0);
    for (const x of [-0.43, 0, 0.43]) m.box(t, 0.05, 1.28, 0.072, x, 1.6, 0);
    m.box(t, 1.72, 0.061, 0.079, 0, 1.6, 0);
  },
  gateway_wall(m, t) {
    for (const side of [-1, 1]) {
      m.box(t, 0.36, 2.25, 0.25, 0.82 * side, 1.125, 0).box(tone(t, 0.77), 0.41, 0.15, 0.31, 0.79 * side, 1.86, 0);
      m.box(t, 0.22, 0.59, 0.26, 0.51 * side, 2.08, 0, 0, 0, side * 0.78);
    }
    m.box(t, 2, 0.2, 0.28, 0, 2.3, 0).gem(BRASS, 0.25, 0.34, 0.44, 0, 2.24, 0);
  },
  thatch_roof(m) {
    posts(m);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) m.box(i % 2 ? BARLEY : '#da9f4f', 0.38, 0.16, 2, side * (0.14 + i * 0.264), 2.99 - i * 0.183, 0, 0, 0, -side * 0.61);
    }
    m.box(DARK, 0.16, 0.14, 2, 0, 3.12, 0);
  },
  tile_roof(m) {
    posts(m);
    for (let i = 0; i < 4; i++) {
      const r = 1.5 - i * 0.33;
      m.rod(i % 2 ? '#5176a9' : '#41598c', r - 0.4, r, 0.22, 0, 2.48 + i * 0.205, 0, 0, 0, 4, PI / 4);
    }
    m.gem(BRASS, 0.25, 0.39, 0.25, 0, 3.16, 0);
  },
  vine_roof(m) {
    posts(m);
    for (let i = 0; i < 7; i++) m.box(OAK, 2, 0.085, 0.16, 0, 2.42, (i - 3) * 0.3);
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.32;
      bud(m, i % 2 ? LEAF : MOSS, 0.52, 0.26, 0.45, x, 2.49, side * 0.87);
      for (let j = 0; j <= i % 3; j++) bud(m, j % 2 ? '#a87cdc' : '#ccadff', 0.18 - j * 0.03, 0.23, 0.17, x, 2.4 - j * 0.12, side * 1.02);
    }
  },
  wild_sunberry(m) { fruitBush(m, false); },
  wild_meadow_wheat(m) {
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4, r = 0.06 + 0.08 * (i % 4), x = Math.sin(a) * r, z = Math.cos(a) * r, h = 0.69 + 0.11 * (i % 3);
      m.box(BRASS, 0.026, h, 0.026, x, h / 2, z);
      for (let j = 0; j < 4; j++) m.gem(j % 2 ? BARLEY : '#ffe4a0', 0.072, 0.15, 0.08, x + (j % 2 ? -0.02 : 0.02), h + j * 0.042, z, 0, 0, j % 2 ? 0.35 : -0.35);
    }
  },
  wild_wild_egg(m) {
    m.rod(SOIL, 0.33, 0.28, 0.14, 0, 0.07, 0).ring(OAK, 0.31, 0.09, 0, 0.12, 0, PI / 2).ring('#d09b62', 0.29, 0.053, 0, 0.2, 0, PI / 2);
    for (const [x, z] of [[-0.1, -0.05], [0.11, -0.05], [0, 0.12]]) {
      m.ball(CREAM, 0.19, 0.26, 0.19, x, 0.23, z);
      for (const t of [-1, 1]) m.gem(OAK, 0.033, 0.038, 0.036, x + t * 0.04, 0.31, z + 0.06);
    }
  },
  wild_pine_nut(m) {
    m.rod(DARK, 0.07, 0.1, 0.6, 0, 0.3, 0).rod('#2b806c', 0, 0.43, 0.68, 0, 0.65, 0, 0, 0, 7).rod(TEAL, 0, 0.31, 0.57, 0, 0.99, 0, 0, 0, 7);
    for (const x of [-0.25, 0.25]) bud(m, OAK, 0.17, 0.28, 0.17, x, 0.14, 0.24);
  },
  wild_honeycomb(m) {
    m.rod(DARK, 0.065, 0.09, 1.68, -0.12, 0.84, 0).rod(OAK, 0.04, 0.08, 0.68, 0.055, 1.49, 0, 0, -1.0);
    for (let i = 0; i < 4; i++) {
      const w = i === 0 || i === 3 ? 0.37 : 0.51;
      bud(m, i % 2 ? BARLEY : BRASS, w, 0.32, w, 0.26, 0.91 + 0.17 * i, 0);
    }
    m.ball(INKY, 0.12, 0.14, 0.05, 0.26, 1.09, 0.22);
  },
  wild_glowcap(m) {
    for (const [x, z, h] of [[0, 0, 0.45], [0.23, 0.09, 0.31], [-0.19, -0.13, 0.23]]) {
      m.rod(CREAM, 0.034, 0.053, h, x, h / 2, z, 0, 0, 6).ball('#42d4c8', h, h * 0.57, h, x, h, z);
      m.ring('#b8fff2', h * 0.44, 0.014, x, h - 0.045, z, PI / 2);
    }
  },
  wild_fen_lotus(m) {
    m.rod(TEAL, 0.43, 0.43, 0.03, -0.08, 0.026, 0).rod(MOSS, 0.2, 0.2, 0.03, 0.34, 0.03, 0.22);
    for (let i = 0; i < 8; i++) {
      const a = i * PI / 4;
      bud(m, i % 2 ? PINK : '#ffdfeb', 0.14, 0.25, 0.14, 0.16 * Math.sin(a), 0.16, 0.16 * Math.cos(a), 0.83 * Math.cos(a), -0.83 * Math.sin(a));
    }
    m.ball(BARLEY, 0.19, 0.17, 0.19, 0, 0.17, 0);
  },
  wild_silverfin(m) {
    m.rod('#529fc9', 0.62, 0.62, 0.032, 0, 0.02, 0, 0, 0, 18);
    for (const r of [0.3, 0.49]) m.ring('#aaeaff', r, 0.018, 0, 0.044, 0, PI / 2);
    m.ball('#d2ebff', 0.46, 0.19, 0.13, 0, 0.15, 0, 0, 0, 0.47).gem(SKY, 0.16, 0.21, 0.075, -0.22, 0.081, 0);
    for (const side of [-1, 1]) bud(m, INKY, 0.039, 0.04, 0.037, 0.127, 0.23, side * 0.05);
    for (let i = 0; i < 3; i++) m.gem(SKY, 0.06, 0.11, 0.06, 0.23 + i * 0.06, 0.13 + 0.1 * (i % 2), 0.12);
  },
  wild_emberroot(m) { outcrop(m, true); },
  wild_ashpepper(m) { fruitBush(m, true); },
  wild_frostmint(m) {
    for (const x of [-0.15, 0.03, 0.15]) {
      const h = x === 0.03 ? 0.48 : 0.35, z = x === 0.03 ? -0.08 : 0.09;
      m.rod(TEAL, 0.012, 0.025, h, x, h / 2, z, 0, 0, 5);
      for (const side of [-1, 1]) for (let j = 0; j < 2; j++) bud(m, j ? '#aff4e8' : '#62c7bb', 0.105, 0.23, 0.09, x + side * 0.083, h - 0.18 * j, z, 0, -side * 0.86);
    }
  },
  wild_snowpear(m) {
    m.rod('#61536c', 0.09, 0.16, 1.9, 0, 0.95, 0, 0, 0, 7);
    for (const x of [-0.35, 0, 0.35]) {
      const y = x ? 1.94 : 2.24;
      bud(m, '#5e9ca0', 1.06, 0.89, 1.21, x, y, 0);
      bud(m, '#deeff8', 1.02, 0.56, 1.16, x, y + 0.21, 0);
      for (const z of [-0.45, 0.45]) bud(m, '#bce6ff', 0.24, 0.32, 0.24, x * 1.44, y - 0.33, z);
    }
  },
  wild_skyiron_ore(m) { outcrop(m, false); },
  wild_purple_iris(m) {
    for (let i = 0; i < 6; i++) {
      const a = i * PI / 3;
      m.rod(i % 2 ? MOSS : LEAF, 0, 0.054, 0.63, 0.13 * Math.sin(a), 0.28, 0.13 * Math.cos(a), 0.42 * Math.cos(a), -0.42 * Math.sin(a), 4);
    }
    for (const [x, y, z] of [[-0.14, 0.76, 0], [0.16, 0.57, 0.08], [0.04, 0.67, -0.16]]) {
      m.rod(MOSS, 0.015, 0.024, y, x, y / 2, z, 0, 0, 5);
      for (let i = 0; i < 3; i++) {
        const a = i * PI * 2 / 3, dx = Math.sin(a), dz = Math.cos(a);
        bud(m, '#8038cb', 0.195, 0.11, 0.195, x + dx * 0.112, y, z + dz * 0.112);
        bud(m, '#bc81fa', 0.135, 0.24, 0.135, x - dx * 0.049, y + 0.089, z - dz * 0.049);
        m.gem('#ffcb53', 0.069, 0.052, 0.069, x + dx * 0.085, y + 0.05, z + dz * 0.085);
      }
    }
  },

  wick_bed(m, t) { m.soft('#d3a266', 1.26, 0.42, 2.26, 0, 0.26, 0).soft('#b98450', 1.32, 0.12, 2.32, 0, 0.44, 0).soft(CREAM, 1.08, 0.24, 2.04, 0, 0.5, 0).soft(t, 1.16, 0.22, 1.34, 0, 0.555, 0.38).soft(CREAM, 1.18, 0.12, 0.26, 0, 0.62, -0.28).soft('#fff6e6', 0.74, 0.2, 0.42, 0, 0.68, -0.76, 0, 0.16); m.put(cyl(0.5, 0.5, 18), '#d3a266', 1.3, 0.1, 1.1, 0, 0.52, -1.1, 0, PI / 2).put(cyl(0.5, 0.5, 18), '#b98450', 1.06, 0.12, 0.86, 0, 0.52, -1.09, 0, PI / 2); for (const a of [-1, 1]) for (const b of [-1, 1]) m.ball(DARK, 0.17, 0.17, 0.17, a * 0.5, 0.075, b * 0.95); for (let i = 0; i < 3; i++) m.ball(tone(t, 0.82), 0.1, 0.05, 0.1, (i - 1) * 0.34, 0.66, 0.5 + (i % 2) * 0.24); },
  jelly_stool(m, t) { m.rod(DARK, 0.2, 0.23, 0.09, 0, 0.045, 0, 0, 0, 12).turned(t, [[0, 0.52], [0.16, 0.5], [0.27, 0.42], [0.31, 0.27], [0.27, 0.13], [0.17, 0.08], [0, 0.08]].reverse()).ball(tone(t, 1.25), 0.12, 0.1, 0.12, 0.09, 0.47, -0.08); },
  slime_cushion(m, t) { m.turned(t, [[0, 0.02], [0.32, 0.02], [0.44, 0.08], [0.42, 0.16], [0.26, 0.23], [0.1, 0.25], [0, 0.26]], 0, 0, 0, 18).ball(t, 0.12, 0.12, 0.12, 0, 0.29, -0.04); for (const a of [-1, 1]) m.ball(INKY, 0.05, 0.07, 0.03, a * 0.1, 0.15, 0.385); m.ring(CREAM, 0.425, 0.018, 0, 0.1, 0, PI / 2); },
  long_bench(m) { m.kit('bench', 0, 0, 0, 0, [0.83, 0.96, 1.05], { or: (q) => { q.box(OAK, 2.3, 0.08, 0.46, 0, 0.46, 0); legs(q, DARK, 1, 0.16, 0.44); } }); },
  warden_cot(m, t) { m.soft(t, 0.96, 0.1, 2.02, 0, 0.42, 0).soft(CREAM, 0.62, 0.18, 0.3, 0, 0.52, -0.8).soft(tone(t, 0.8), 0.98, 0.09, 0.3, 0, 0.47, 0.72); for (const a of [-1, 1]) { m.rod(OAK, 0.035, 0.035, 2.12, a * 0.48, 0.42, 0, PI / 2); for (const z of [-0.82, 0, 0.82]) m.box(OAK, 0.05, 0.62, 0.05, a * 0.26, 0.24, z, 0, 0, a * 0.98); } },
  star_rug(m, t) { m.rod(CREAM, 1.3, 1.3, 0.025, 0, 0.012, 0, 0, 0, 32).rod(t, 1.2, 1.2, 0.035, 0, 0.018, 0, 0, 0, 32).ring(BRASS, 0.86, 0.022, 0, 0.034, 0, PI / 2).ring(tone(t, 1.35), 0.5, 0.016, 0, 0.034, 0, PI / 2); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.25 + 0.82 * rnd(i); m.put(DROP, i % 3 ? CREAM : BRASS, 0.12, 0.03, 0.12, Math.sin(a) * r, 0.036, Math.cos(a) * r, a); m.put(DROP, i % 3 ? CREAM : BRASS, 0.16, 0.03, 0.05, Math.sin(a) * r, 0.036, Math.cos(a) * r, a); } },
  loom_rug(m, t) { m.box(t, 2.9, 0.03, 1.84, 0, 0.015, 0); for (const [x, w, c] of [[-1.2, 0.16, CREAM], [-0.9, 0.08, tone(t, 0.7)], [0, 0.5, tone(t, 0.8)], [-0.34, 0.07, CREAM], [0.34, 0.07, CREAM], [0.9, 0.08, tone(t, 0.7)], [1.2, 0.16, CREAM]]) m.box(c, w, 0.036, 1.84, x, 0.018, 0); for (let i = 0; i < 3; i++) m.put(DROP, BARLEY, 0.3, 0.02, 0.36, 0, 0.034, (i - 1) * 0.56); for (const a of [-1, 1]) for (let i = 0; i < 10; i++) m.box(CREAM, 0.1, 0.02, 0.05, a * 1.49, 0.01, (i - 4.5) * 0.185); },
  shell_chair(m, t) { m.ball(t, 1.08, 1.2, 0.52, 0, 0.66, -0.26, 0, -0.14).ball(tone(t, 0.8), 0.9, 1.0, 0.4, 0, 0.62, -0.17, 0, -0.14); for (let i = -2; i <= 2; i++) m.box(CREAM, 0.035, 0.9 - Math.abs(i) * 0.12, 0.04, i * 0.17, 0.66 - Math.abs(i) * 0.03, 0.035 - Math.abs(i) * 0.03, 0, -0.14, -i * 0.2); m.soft(tone(t, 0.75), 0.92, 0.26, 0.76, 0, 0.24, 0.06).soft(CREAM, 0.78, 0.18, 0.66, 0, 0.4, 0.08); for (const a of [-1, 1]) m.soft(t, 0.18, 0.2, 0.6, a * 0.45, 0.46, 0.06).ball(DARK, 0.13, 0.13, 0.13, a * 0.34, 0.06, 0.3).ball(DARK, 0.13, 0.13, 0.13, a * 0.34, 0.06, -0.2); },
  round_table(m, t) { m.rod(t, 0.68, 0.66, 0.07, 0, 0.745, 0, 0, 0, 22).rod(tone(t, 0.78), 0.56, 0.5, 0.06, 0, 0.68, 0, 0, 0, 18).turned(tone(t, 0.86), [[0.2, 0.06], [0.12, 0.16], [0.08, 0.34], [0.13, 0.5], [0.09, 0.6], [0.2, 0.67]]); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; m.soft(tone(t, 0.8), 0.13, 0.11, 0.46, Math.sin(a) * 0.23, 0.07, Math.cos(a) * 0.23, a); } },
  work_table(m) { m.kit('table', 0, 0, 0, 0, 1, { or: (q) => { q.box(OAK, 2.8, 0.08, 1.05, 0, 0.76, 0); legs(q, DARK, 1.2, 0.4, 0.74, 0.12); } }); },
  kettle_hearth(m, t) { m.box(t, 1.26, 0.82, 0.78, 0, 0.41, -0.02).box(tone(t, 0.84), 1.36, 0.12, 0.9, 0, 0.06, 0.02).box(DARK, 1.38, 0.09, 0.9, 0, 0.86, 0).box(tone(t, 0.94), 0.74, 0.5, 0.52, 0, 1.14, -0.12).box(t, 0.5, 0.66, 0.42, 0, 1.68, -0.16).box(tone(t, 0.84), 0.58, 0.1, 0.5, 0, 1.98, -0.16); m.box(INKY, 0.62, 0.5, 0.06, 0, 0.36, 0.36).rod(INKY, 0.31, 0.31, 0.06, 0, 0.58, 0.36, PI / 2, 0, 16); m.glow('ember', BALL, 0.44, 0.3, 0.1, 0, 0.26, 0.37).glow('ember', BALL, 0.16, 0.34, 0.08, 0.05, 0.4, 0.375); for (const a of [-1, 1]) m.rod(DARK, 0.05, 0.05, 0.5, 0, 0.15, 0.4 + a * 0.02, 0, PI / 2 + a * 0.12, 7); for (let i = 0; i < 6; i++) m.soft(tone(t, 0.86 + rnd(i) * 0.3), 0.24, 0.16, 0.06, (i % 2 ? 1 : -1) * (0.46 + rnd(i + 3) * 0.05), 0.24 + Math.floor(i / 2) * 0.22, 0.365); m.ball('#6f8fb4', 0.34, 0.28, 0.34, 0.42, 1.04, 0.16).rod('#6f8fb4', 0.02, 0.045, 0.2, 0.6, 1.08, 0.16, 0, -0.9, 7).ball(BRASS, 0.07, 0.07, 0.07, 0.42, 1.2, 0.16).rod(IRON, 0.13, 0.15, 0.16, -0.44, 0.98, 0.14, 0, 0, 12); },
  crockery_shelf(m, t) { m.box(tone(t, 0.7), 1.24, 1.8, 0.05, 0, 0.92, -0.2); for (const a of [-1, 1]) m.box(t, 0.07, 1.84, 0.44, a * 0.62, 0.92, 0); for (const [y, d] of [[0.05, 0.44], [0.74, 0.44], [1.14, 0.3], [1.5, 0.3], [1.86, 0.48]]) m.box(t, 1.32, 0.06, d, 0, y, d < 0.4 ? -0.06 : 0); for (const a of [-1, 1]) m.box(tone(t, 0.9), 0.56, 0.6, 0.04, a * 0.29, 0.4, 0.19).ball(BRASS, 0.05, 0.05, 0.05, a * 0.06, 0.42, 0.23); const c = [CREAM, SKY, '#f3c3b4', CREAM, TEAL]; for (let i = 0; i < 4; i++) m.rod(c[i], 0.13, 0.13, 0.025, -0.42 + i * 0.28, 1.31, -0.1, PI / 2 - 0.2, 0, 14).rod(tone(c[i], 0.85), 0.075, 0.075, 0.03, -0.42 + i * 0.28, 1.31, -0.093, PI / 2 - 0.2, 0, 12); for (let i = 0; i < 5; i++) m.rod(c[(i + 2) % 5], 0.055, 0.04, 0.1, -0.44 + i * 0.22, 1.58, -0.03, 0, 0, 9); for (let i = 0; i < 3; i++) m.turned(c[(i + 1) % 5], [[0.06, 0], [0.1, 0.06], [0.08, 0.16], [0.05, 0.2]], -0.36 + i * 0.36, 0.77, 0.02, 10); },
  honey_larder(m, t) { m.box(t, 1.14, 1.56, 0.5, 0, 0.88, -0.03).box(tone(t, 0.75), 1.22, 0.08, 0.6, 0, 1.68, 0).box(tone(t, 0.75), 1.2, 0.1, 0.58, 0, 0.09, 0); let n = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < (r % 2 ? 2 : 3); c++) { const x = (c - (r % 2 ? 0.5 : 1)) * 0.345, y = 0.4 + r * 0.31, k = [BARLEY, '#f1cf7c', '#d99a45'][n++ % 3]; m.put(cyl(0.5, 0.5, 6), DARK, 0.4, 0.05, 0.4, x, y, 0.23, 0, PI / 2).put(cyl(0.5, 0.5, 6), k, 0.32, 0.07, 0.32, x, y, 0.235, 0, PI / 2).ball(BRASS, 0.04, 0.04, 0.04, x + 0.08, y, 0.285); } m.turned(BARLEY, [[0.1, 0], [0.15, 0.08], [0.13, 0.2], [0.07, 0.24]], -0.32, 1.72, 0, 12).rod(DARK, 0.08, 0.08, 0.04, -0.32, 1.97, 0).ball('#c8d98a', 0.16, 0.2, 0.16, 0.22, 1.8, 0.04).ball('#e8c25a', 0.17, 0.19, 0.17, 0.38, 1.8, -0.04); },
  tea_tray(m, t) { m.rod(OAK, 0.27, 0.25, 0.03, 0, 0.015, 0, 0, 0, 18).ring(DARK, 0.26, 0.016, 0, 0.035, 0, PI / 2).ball(t, 0.22, 0.19, 0.22, -0.05, 0.12, -0.05).rod(t, 0.014, 0.03, 0.13, 0.08, 0.14, -0.05, 0, -0.9, 7).ball(CREAM, 0.05, 0.05, 0.05, -0.05, 0.225, -0.05).ring(t, 0.055, 0.012, -0.17, 0.13, -0.05); for (const [x, z] of [[0.13, 0.1], [-0.08, 0.15]]) m.rod(CREAM, 0.05, 0.034, 0.07, x, 0.065, z).rod('#a56a45', 0.04, 0.04, 0.01, x, 0.098, z); },
  posy_jar(m, t) { m.turned(t, [[0.07, 0], [0.11, 0.05], [0.115, 0.12], [0.07, 0.2], [0.085, 0.225]], 0, 0, 0, 12); const c = [CORAL, CREAM, PINK, BARLEY, LILAC]; for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, r = i ? 0.1 : 0, x = Math.sin(a) * r, z = Math.cos(a) * r, y = 0.38 + rnd(i) * 0.1; m.rod(MOSS, 0.008, 0.01, y - 0.15, x * 0.6, (y + 0.15) / 2, z * 0.6, z * 1.1, -x * 1.1, 5); flower(m, c[i], x, y, z, 0.1); } m.ball(LEAF, 0.16, 0.06, 0.08, 0.09, 0.27, 0.05, 0.4, 0, 0.5).ball(LEAF, 0.16, 0.06, 0.08, -0.09, 0.28, -0.03, 0.4, 0, -0.5); },
  supper_board(m) { m.soft(OAK, 0.58, 0.05, 0.36, 0, 0.025, 0).soft('#d9964f', 0.26, 0.15, 0.15, -0.1, 0.12, -0.04, 0.2); for (let i = -1; i <= 1; i++) m.box('#f2cf90', 0.02, 0.02, 0.11, -0.1 + i * 0.06, 0.195, -0.04 - i * 0.012, 0.5); m.put(cyl(0.5, 0.5, 3), '#f3d272', 0.2, 0.09, 0.2, 0.13, 0.095, -0.05, 0.4).ball('#c9d47c', 0.1, 0.11, 0.1, 0.17, 0.1, 0.09).ball('#c9d47c', 0.06, 0.08, 0.06, 0.17, 0.16, 0.09).ball(CORAL, 0.08, 0.08, 0.08, 0.04, 0.085, 0.11); },
  crate(m) { m.kit('crate', 0, 0.02, 0, 0, 0.98, { or: (q) => q.box(OAK, 0.84, 0.86, 0.84, 0, 0.43, 0) }); },
  barrel(m) { m.kit('barrel', 0, 0, 0, 0, 1, { or: (q) => q.turned(OAK, [[0, 0], [0.28, 0], [0.35, 0.45], [0.28, 0.9], [0, 0.9]]) }); },
  sack(m) { m.kit('sack', 0, 0, 0, 0, 0.95, { or: (q) => q.soft(CREAM, 0.6, 0.76, 0.5, 0, 0.38, 0) }); },
  boot_rack(m, t) { for (const a of [-1, 1]) m.box(t, 0.06, 0.56, 0.34, a * 0.5, 0.28, 0); for (const y of [0.1, 0.36]) for (const z of [-0.09, 0.09]) m.box(tone(t, 0.88), 0.96, 0.035, 0.1, 0, y, z); const c = [DARK, TEAL, CORAL, '#8a6b9c']; for (let i = 0; i < 6; i++) { const up = i < 2 ? 0 : 1, x = up ? -0.36 + Math.floor((i - 2) / 2) * 0.46 + (i % 2) * 0.14 : -0.1 + i * 0.14, y = up ? 0.38 : 0.12, k = c[Math.floor(i / 2)]; m.soft(k, 0.11, 0.1, 0.25, x, y + 0.05, 0.03).soft(k, 0.11, 0.2, 0.13, x, y + 0.13, -0.04).box(CREAM, 0.12, 0.03, 0.14, x, y + 0.22, -0.04); } },
  chart_cabinet(m, t) { m.box(tone(t, 0.62), 1.32, 1.9, 0.05, 0, 0.96, -0.2); for (const a of [-1, 1]) m.box(t, 0.07, 1.92, 0.46, a * 0.66, 0.96, 0); for (let i = 0; i < 5; i++) m.box(t, 1.38, 0.06, 0.46, 0, 0.06 + i * 0.465, 0); const c = [CORAL, TEAL, LILAC, BARLEY, '#5b6ba8', CREAM, '#8c5e8a']; let n = 0; for (let s = 0; s < 4; s++) { let x = -0.58; while (x < 0.5) { const w = 0.055 + rnd(n) * 0.06, h = 0.24 + rnd(n + 40) * 0.12; if (s === 2 && x > 0.05) break; m.box(c[n % 7], w, h, 0.26, x + w / 2, 0.095 + s * 0.465 + h / 2, -0.02 + rnd(n + 9) * 0.05, 0, 0, rnd(n + 70) > 0.86 ? -0.16 : 0); x += w + 0.01; n++; } } for (let i = 0; i < 3; i++) m.rod(i % 2 ? CREAM : '#e8d5a8', 0.055, 0.055, 0.44, 0.36 + (i - 1) * 0.12, 1.09 + (i === 1 ? 0.1 : 0), 0, PI / 2, 0, 9); m.rod(CREAM, 0.06, 0.06, 0.7, -0.2, 2.02, 0.02, 0, PI / 2 + 0.03, 9).rod(CORAL, 0.065, 0.065, 0.06, -0.2, 2.02, 0.02, 0, PI / 2 + 0.03, 9).ball(SKY, 0.26, 0.26, 0.26, 0.38, 2.12, 0).rod(BRASS, 0.05, 0.1, 0.06, 0.38, 1.98, 0); },
  shard_case(m, t) { m.box(t, 0.86, 0.5, 0.66, 0, 0.27, 0).box(tone(t, 0.75), 0.94, 0.07, 0.74, 0, 0.55, 0).box(tone(t, 0.75), 0.92, 0.08, 0.72, 0, 0.04, 0).soft(LILAC, 0.56, 0.12, 0.42, 0, 0.62, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) m.rod(BRASS, 0.018, 0.018, 0.6, a * 0.4, 0.88, b * 0.3, 0, 0, 6); m.box(BRASS, 0.88, 0.04, 0.68, 0, 1.19, 0).gem(SKY, 0.2, 0.52, 0.2, 0, 0.9, 0, 0.4, 0, 0.12).gem('#c9ecf7', 0.13, 0.3, 0.13, -0.17, 0.79, 0.05, 0.9, 0, 0.35).gem(LILAC, 0.12, 0.28, 0.12, 0.17, 0.78, -0.03, 0.2, 0, -0.3); },
  coffer_shelf(m, t) { for (const a of [-1, 1]) m.box(t, 0.07, 0.72, 0.6, a * 0.5, 0.36, 0); m.box(t, 1.12, 0.06, 0.66, 0, 0.69, 0).box(tone(t, 0.85), 0.98, 0.05, 0.58, 0, 0.1, 0).box(DARK, 0.66, 0.22, 0.4, 0, 0.24, 0.02).put(cyl(0.5, 0.5, 14), OAK, 0.4, 0.66, 0.36, 0, 0.35, 0.02, 0, 0, PI / 2); for (const a of [-1, 0, 1]) m.box(BRASS, 0.05, 0.24, 0.42, a * 0.27, 0.24, 0.02); m.box(BRASS, 0.1, 0.1, 0.03, 0, 0.32, 0.24); },
  lantern(m, t) { m.rod(DARK, 0.13, 0.15, 0.04, 0, 0.02, 0); lampBody(m, t, 0, 0.2, 0, 0.3); m.ring(BRASS, 0.08, 0.012, 0, 0.43, 0); },
  post_lamp(m, t) { m.rod(STONE, 0.2, 0.27, 0.24, 0, 0.12, 0, 0, 0, 8).box(DARK, 0.13, 2.4, 0.13, 0, 1.3, 0).box(DARK, 0.09, 0.09, 0.78, 0, 2.42, 0.24).box(DARK, 0.07, 0.07, 0.46, 0, 2.2, 0.16, 0, -0.85).put(DROP, tone(DARK, 0.9), 0.24, 0.24, 0.24, 0, 2.56, 0, PI / 4).rod(BRASS, 0.012, 0.012, 0.12, 0, 2.34, 0.5, 0, 0, 5); lampBody(m, t, 0, 2.04, 0.5, 0.44); },
  moth_jar(m) { m.glow('waylamp', BALL, 0.24, 0.26, 0.24, 0, 0.16, 0).rod('#cfe6e4', 0.13, 0.13, 0.03, 0, 0.02, 0, 0, 0, 12).rod(OAK, 0.08, 0.09, 0.07, 0, 0.315, 0).ring(CREAM, 0.1, 0.012, 0, 0.28, 0, PI / 2); for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; m.ball(CREAM, 0.07, 0.05, 0.02, Math.sin(a) * 0.115, 0.14 + i * 0.045, Math.cos(a) * 0.115, a, 0, 0.5); } },
  window_lamp(m) { m.box(DARK, 0.09, 0.42, 0.05, 0, 0.12, 0.03).box(DARK, 0.05, 0.05, 0.24, 0, 0.28, 0.14).glow('sky', cyl(0.5, 0.5, 6), 0.2, 0.3, 0.2, 0, 0.04, 0.24).put(cyl(0.02, 0.5, 6), BRASS, 0.27, 0.12, 0.27, 0, 0.25, 0.24).put(cyl(0.5, 0.02, 6), BRASS, 0.2, 0.1, 0.2, 0, -0.16, 0.24); },
  spore_lantern(m, t) { for (const [x, z, s] of [[0, 0, 1], [0.24, 0.14, 0.58], [-0.2, 0.2, 0.42]]) { m.turned(CREAM, [[0.11 * s, 0], [0.07 * s, 0.2 * s], [0.06 * s, 0.6 * s], [0.09 * s, 0.76 * s]], x, 0, z, 10).glow(t, BALL, 0.62 * s, 0.16 * s, 0.62 * s, x, 0.78 * s, z).turned(t === 'coral' ? CORAL : t === 'sky' ? '#6f8fb4' : LILAC, [[0.36 * s, 0.76 * s], [0.34 * s, 0.86 * s], [0.22 * s, 1.0 * s], [0.08 * s, 1.07 * s], [0, 1.08 * s]], x, 0, z, 14); for (let i = 0; i < 4; i++) m.ball(CREAM, 0.08 * s, 0.05 * s, 0.08 * s, x + Math.sin(i * 1.7) * 0.2 * s, 1.0 * s, z + Math.cos(i * 1.7) * 0.2 * s); } },
  little_waylamp(m) { m.rod(STONE, 0.42, 0.48, 0.16, 0, 0.08, 0, 0, 0, 8).rod(tone(STONE, 0.9), 0.3, 0.36, 0.16, 0, 0.24, 0, 0, 0, 8).turned(tone(STONE, 1.06), [[0.22, 0.3], [0.17, 0.5], [0.14, 1.1], [0.2, 1.34], [0.3, 1.42], [0.3, 1.5], [0, 1.5]], 0, 0, 0, 8).ring(BRASS, 0.185, 0.02, 0, 0.62, 0, PI / 2); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4; m.rod(BRASS, 0.02, 0.02, 0.5, Math.sin(a) * 0.23, 1.74, Math.cos(a) * 0.23, 0, 0, 6); } m.glow('waylamp', DROP, 0.34, 0.46, 0.34, 0, 1.75, 0).put(cyl(0.03, 0.5, 8), '#5b6ba8', 0.76, 0.3, 0.76, 0, 2.13, 0).ball(BRASS, 0.09, 0.09, 0.09, 0, 2.3, 0); },
  flower_bed(m, t) { m.box(SOIL, 1.84, 0.2, 0.8, 0, 0.09, 0); for (const a of [-1, 1]) m.box(OAK, 2.0, 0.2, 0.08, 0, 0.1, a * 0.42).box(DARK, 0.08, 0.24, 0.92, a * 0.97, 0.12, 0); blooms(m, 4, t, 0.16, 1.4, 0.16, [0.36, 0.3, 0.32]); },
  garden_stones(m) { m.kit('rock_b', -0.2, -0.05, 0, 20, 0.4, { kind: 'rock', or: (q) => q.ball(STONE, 0.9, 0.7, 0.8, 0, 0.3, 0) }).kit('rock_a', 0.46, -0.04, 0.22, 200, 0.24, { kind: 'rock' }).kit('rock_c', 0.1, -0.03, 0.5, 90, 0.13, { kind: 'rock' }); },
  stepping_stones(m) { for (const z of [-0.74, 0.72]) m.kit('stepping_round', 0, 0.0, z, z > 0 ? 0 : 174, 0.92, { kind: 'rock', lod: 1, or: (q) => { for (let i = -1; i <= 1; i++) q.rod(STONE, 0.2, 0.22, 0.06, i * 0.16, 0.03, z + i * 0.4, 0, 0, 7); } }); },
  kitchen_row(m) { m.soft(SOIL, 0.86, 0.22, 3.0, 0, 0.05, 0); for (let i = 0; i < 5; i++) { const z = -1.2 + i * 0.6; if (i % 2 === 0) { m.ball('#a9cf79', 0.32, 0.28, 0.32, 0, 0.27, z); for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; m.ball(k % 2 ? LEAF : MOSS, 0.26, 0.2, 0.09, Math.sin(a) * 0.15, 0.22, z + Math.cos(a) * 0.15, a, -0.5); } } else for (const x of [-0.16, 0.16]) { m.rod('#ec9350', 0.055, 0.04, 0.1, x, 0.18, z); for (let k = 0; k < 3; k++) m.ball(LEAF, 0.05, 0.28, 0.03, x + (k - 1) * 0.05, 0.34, z, k, 0, -(k - 1) * 0.35); } } },
  shell_planter(m, t) { m.turned('#c9a894', [[0.2, 0], [0.36, 0.1], [0.44, 0.28], [0.42, 0.44], [0.36, 0.46], [0.34, 0.38], [0, 0.38]], 0, 0, 0, 14).ring('#a9836f', 0.42, 0.035, 0, 0.4, 0, PI / 2); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; m.put(cyl(0.5, 0.5, 6), '#dcc0a6', 0.24, 0.04, 0.24, Math.sin(a) * 0.4, 0.22, Math.cos(a) * 0.4, a, PI / 2 - 0.25); } m.rod(SOIL, 0.34, 0.34, 0.03, 0, 0.4, 0, 0, 0, 12); blooms(m, 1, t, 0.42, 0, 0, [0.42, 0.42, 0.42]); },
  moth_trellis(m) { for (const a of [-1, 1]) { for (const z of [-0.16, 0.16]) m.box(OAK, 0.09, 2.2, 0.09, a * 0.95, 1.1, z); for (let i = 0; i < 6; i++) m.box(DARK, 0.05, 0.05, 0.34, a * 0.95, 0.3 + i * 0.34, 0); } for (let i = 0; i <= 8; i++) { const a = (i / 8 - 0.5) * PI; m.box(OAK, 0.4, 0.09, 0.46, Math.sin(a) * 0.95, 2.18 + Math.cos(a) * 0.36, 0, 0, 0, -Math.atan2(Math.sin(a) * 0.36, Math.cos(a) * 0.95)); } m.kit('vine_eave', -0.4, 2.35, 0.42, 180, [0.7, 0.7, 0.5], { kind: 'plant' }).kit('vine_hang', 0.95, 2.1, 0.22, 0, [0.42, 0.8, 0.8], { kind: 'plant' }).kit('vine_hang', -0.95, 2.0, -0.22, 180, [0.42, 0.7, 0.8], { kind: 'plant' }); for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.8; m.glow('waylamp', BALL, 0.1, 0.12, 0.1, Math.sin(a) * 0.9, 1.98 + Math.cos(a) * 0.3 - (i % 2) * 0.14, 0.26 - (i % 3) * 0.24); } },
  wood_fence(m) { m.kit('fence_wood', 0, 0.02, 0, 0, [0.975, 1.05, 1.1], { or: (q) => { for (const y of [0.35, 0.68]) q.box(OAK, 2, 0.1, 0.06, 0, y, 0); for (const x of [-0.95, 0.95]) q.box(DARK, 0.12, 0.85, 0.12, x, 0.42, 0); } }); },
  garden_gate(m, t) { for (const a of [-1, 1]) m.box(DARK, 0.16, 1.25, 0.16, a * 0.92, 0.62, 0).put(DROP, tone(t, 0.9), 0.26, 0.24, 0.26, a * 0.92, 1.32, 0, PI / 4); const c = Math.cos(1.25), s = Math.sin(1.25); for (let i = 0; i < 6; i++) { const u = 0.08 + i * 0.24; m.box(t, 0.12, 0.72 + Math.sin(i / 5 * PI) * 0.18, 0.05, -0.84 + u * c, 0.5, u * s, -1.25); } for (const y of [0.3, 0.68]) m.box(tone(t, 0.8), 1.34, 0.08, 0.05, -0.84 + 0.68 * c - 0.04, y, 0.68 * s, -1.25); },
  hedge(m) { for (let i = 0; i < 3; i++) m.kit('bush', (i - 1) * 0.62, 0.0, (rnd(i) - 0.5) * 0.06, i * 95, [0.52, 0.72, 0.42], { kind: 'bush', or: (q) => q.soft(MOSS, 0.75, 0.95, 0.7, (i - 1) * 0.62, 0.47, 0) }); m.soft('#5d9a5b', 1.96, 0.72, 0.5, 0, 0.37, 0); },
  stone_wall(m, t) { let n = 0; for (let r = 0; r < 3; r++) { let x = -1; const w = 3 + (r % 2); for (let i = 0; i < w; i++) { const l = 2 / w * (0.84 + rnd(n) * 0.32), e = i === w - 1 ? 1 : Math.min(1, x + l); m.soft(tone(t, 0.86 + rnd(n + 20) * 0.24), e - x + 0.02, 0.29, 0.42 - r * 0.035 + rnd(n + 7) * 0.05, (x + e) / 2, 0.13 + r * 0.235, (rnd(n + 33) - 0.5) * 0.04); x = e; n++; } } for (let i = 0; i < 3; i++) m.soft(tone(t, 1.05), 0.7, 0.11, 0.48, -0.66 + i * 0.66, 0.76, 0); m.ball(LEAF, 0.34, 0.08, 0.3, 0.45, 0.815, 0.06); },
  bunting(m) { for (const a of [-1, 1]) m.rod(DARK, 0.045, 0.06, 2.6, a * 2, 1.3, 0, 0, 0, 7).ball(BRASS, 0.13, 0.13, 0.13, a * 2, 2.64, 0); const c = [CORAL, CREAM, TEAL, BARLEY, LILAC], N = 10, y = (u) => 2.5 - 0.5 * (1 - (u * 2 - 1) ** 2); for (let i = 0; i < N; i++) { const u = i / N, v = (i + 1) / N, x0 = -2 + u * 4, x1 = -2 + v * 4, y0 = y(u), y1 = y(v), l = Math.hypot(x1 - x0, y1 - y0); m.rod(CREAM, 0.012, 0.012, l, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0, PI / 2 + Math.atan2(y1 - y0, x1 - x0), 5); if (i % 3 === 1) m.glow('gold', BALL, 0.15, 0.19, 0.15, (x0 + x1) / 2, (y0 + y1) / 2 - 0.12, 0); else m.put(cyl(0.5, 0.5, 3), c[i % 5], 0.3, 0.02, 0.34, (x0 + x1) / 2, (y0 + y1) / 2 - 0.13, 0, 0, PI / 2); } },
  banner(m, t) { m.rod(STONE, 0.15, 0.2, 0.16, 0, 0.08, 0, 0, 0, 8).rod(DARK, 0.04, 0.05, 2.6, 0, 1.3, 0, 0, 0, 8).box(DARK, 0.86, 0.06, 0.06, 0.3, 2.44, 0).ball(BRASS, 0.13, 0.13, 0.13, 0, 2.64, 0).box(t, 0.68, 1.2, 0.025, 0.36, 1.8, 0).box(CREAM, 0.68, 0.1, 0.03, 0.36, 1.32, 0).put(cyl(0.5, 0.5, 3), t, 0.45, 0.025, 0.36, 0.2, 1.14, 0, 0, PI / 2).put(cyl(0.5, 0.5, 3), t, 0.45, 0.025, 0.36, 0.52, 1.14, 0, 0, PI / 2); flower(m, CREAM, 0, 0, 0, 0.001); for (const z of [-0.016, 0.016]) m.put(DROP, CREAM, 0.34, 0.42, 0.03, 0.36, 1.86, z).put(DROP, BARLEY, 0.16, 0.2, 0.05, 0.36, 1.86, z); },
  snail_post(m, t) { m.rod(DARK, 0.06, 0.08, 0.84, 0, 0.42, 0, 0, 0, 8).soft(CREAM, 0.26, 0.12, 0.6, 0, 0.88, 0.04).ball(t, 0.24, 0.5, 0.5, 0, 1.1, -0.04).ring(tone(t, 0.72), 0.16, 0.03, 0.105, 1.1, -0.04, 0, PI / 2).ring(tone(t, 0.72), 0.07, 0.025, 0.12, 1.1, -0.04, 0, PI / 2).ring(tone(t, 0.72), 0.16, 0.03, -0.105, 1.1, -0.04, 0, PI / 2).box(INKY, 0.14, 0.025, 0.02, 0, 1.06, 0.215); for (const a of [-1, 1]) m.rod(CREAM, 0.012, 0.016, 0.16, a * 0.06, 0.99, 0.32, 0.3, -a * 0.25, 5).ball(INKY, 0.045, 0.045, 0.045, a * 0.085, 1.07, 0.345); },
  plank_crossing(m, t) { for (let i = 0; i < 11; i++) { const u = i / 10 * 2 - 1; m.box(tone(t, 0.88 + rnd(i) * 0.2), 1.5 + rnd(i + 4) * 0.1, 0.07, 0.34, (rnd(i + 8) - 0.5) * 0.05, 0.10 + (1 - u * u) * 0.2, u * 1.84, 0, u * 0.2); } for (const a of [-1, 1]) { for (const z of [-1.7, 0, 1.7]) m.rod(DARK, 0.045, 0.055, 0.8, a * 0.74, 0.42 + (z ? 0 : 0.18), z, 0, 0, 7); for (const s of [-1, 1]) m.rod(tone(t, 0.8), 0.03, 0.03, 1.74, a * 0.74, 0.84, s * 0.86, PI / 2 + s * 0.11, 0, 6); m.box(DARK, 0.1, 0.12, 3.5, a * 0.6, 0.1, 0); } },
  reeds(m) { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.06 + rnd(i) * 0.26, h = 0.9 + rnd(i + 5) * 0.6, x = Math.sin(a) * r, z = Math.cos(a) * r, t = 0.06 + rnd(i + 9) * 0.1; if (i % 3 === 0) m.rod(MOSS, 0.01, 0.015, h, x, h / 2, z, Math.cos(a) * t, -Math.sin(a) * t, 5).rod('#8a5a45', 0.035, 0.035, 0.2, x + Math.sin(a) * h * t * 0.5, h, z + Math.cos(a) * h * t * 0.5, 0, 0, 7); else m.put(cyl(0.01, 0.5, 4), i % 2 ? LEAF : MOSS, 0.07, h, 0.02, x, h / 2, z, a, 0, -Math.sin(a) * t * 1.6); } },
  lily_pads(m) { for (const [x, z, s, r] of [[0, 0, 0.62, 0], [0.5, 0.24, 0.42, 2], [-0.36, 0.42, 0.36, 4], [0.1, -0.5, 0.4, 1]]) { m.rod(MOSS, s / 2, s / 2, 0.025, x, 0.015, z, 0, 0, 14).rod('#8cc06a', s * 0.43, s * 0.43, 0.03, x, 0.018, z, 0, 0, 14).box(tone(MOSS, 0.8), s * 0.46, 0.036, 0.02, x + Math.cos(r) * s * 0.22, 0.018, z - Math.sin(r) * s * 0.22, r); } flower(m, PINK, 0.06, 0.09, 0.05, 0.2).ball('#ffd7e4', 0.13, 0.14, 0.13, 0.06, 0.12, 0.05); flower(m, CREAM, -0.34, 0.07, 0.4, 0.13); },
  wellspout(m, t) { m.turned(t, [[0.5, 0], [0.62, 0.05], [0.66, 0.34], [0.7, 0.44], [0.6, 0.46], [0.54, 0.34], [0, 0.34]], 0, 0, 0, 16).rod(WATER, 0.56, 0.56, 0.03, 0, 0.38, 0, 0, 0, 16).turned(tone(t, 1.06), [[0.16, 0.36], [0.1, 0.5], [0.09, 0.8], [0.26, 0.9], [0.32, 1.0], [0.27, 1.01], [0, 0.96]], 0, 0, 0, 12).rod(WATER, 0.26, 0.26, 0.02, 0, 0.985, 0, 0, 0, 12).ball(SKY, 0.16, 0.24, 0.16, 0, 1.1, 0); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; m.ball(SKY, 0.07, 0.5, 0.07, Math.sin(a) * 0.36, 0.72, Math.cos(a) * 0.36); } for (let i = 0; i < 5; i++) m.ball(LEAF, 0.18, 0.07, 0.12, Math.sin(i * 1.5) * 0.64, 0.47, Math.cos(i * 1.5) * 0.64, i); },
  skyglass_chime(m) { m.rod(STONE, 0.14, 0.18, 0.14, 0, 0.07, 0, 0, 0, 8).rod(DARK, 0.045, 0.055, 2.1, 0, 1.05, 0, 0, 0, 8).box(DARK, 0.8, 0.07, 0.07, 0.16, 2.06, 0).box(DARK, 0.34, 0.05, 0.05, 0.14, 1.9, 0, 0, 0, 0.75).ring(BRASS, 0.2, 0.018, 0.34, 1.82, 0, PI / 2).rod(CREAM, 0.008, 0.008, 0.22, 0.34, 1.94, 0, 0, 0, 5); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, l = 0.34 + (i % 3) * 0.1; m.rod(CREAM, 0.006, 0.006, 0.12, 0.34 + Math.sin(a) * 0.2, 1.76, Math.cos(a) * 0.2, 0, 0, 4).put(cyl(0.5, 0.5, 6), i % 2 ? SKY : '#c9ecf7', 0.065, l, 0.065, 0.34 + Math.sin(a) * 0.2, 1.7 - l / 2, Math.cos(a) * 0.2); } m.gem(LILAC, 0.12, 0.2, 0.12, 0.34, 1.4, 0); },
  windkite_stand(m, t) { for (const a of [0, 2.1, 4.2]) m.box(DARK, 0.07, 1.1, 0.07, Math.sin(a) * 0.22, 0.5, Math.cos(a) * 0.22, a, -0.42); m.rod(OAK, 0.03, 0.04, 1.3, 0, 1.5, 0, 0, 0, 7); for (const a of [-1, 1]) { m.put(DROP, t, 1.3, 0.62, 0.05, a * 0.48, 1.72, 0.08, a * 0.24, 0, a * 0.34).put(DROP, CREAM, 0.7, 0.28, 0.06, a * 0.5, 1.74, 0.08, a * 0.24, 0, a * 0.34).rod(OAK, 0.02, 0.02, 1.16, a * 0.46, 1.74, 0.04, 0, PI / 2 + a * 0.34, 6); } m.put(DROP, tone(t, 0.8), 0.36, 0.95, 0.07, 0, 1.55, 0.1).ball(BRASS, 0.14, 0.14, 0.14, 0, 1.9, 0.12); for (let i = 0; i < 3; i++) m.put(DROP, i % 2 ? CREAM : t, 0.15, 0.17, 0.03, 0.05 * i, 1.02 - i * 0.17, 0.12); },
  bell_gate(m) { for (const a of [-1, 1]) m.rod(STONE, 0.24, 0.3, 0.3, a * 1.45, 0.15, 0, 0, 0, 8).rod('#a85a5c', 0.12, 0.15, 2.7, a * 1.45, 1.6, 0, 0, 0, 10); m.box('#a85a5c', 3.3, 0.16, 0.16, 0, 2.42, 0).box('#a85a5c', 3.9, 0.17, 0.22, 0, 3.0, 0).soft('#5b6ba8', 4.2, 0.2, 0.44, 0, 3.14, 0); for (const a of [-1, 1]) m.box('#5b6ba8', 0.5, 0.12, 0.4, a * 2.05, 3.2, 0, 0, 0, a * 0.3); m.rod(CREAM, 0.03, 0.03, 0.3, 0, 2.24, 0, 0, 0, 6).turned(BRASS, [[0.26, 0], [0.23, 0.06], [0.18, 0.2], [0.16, 0.34], [0.09, 0.42], [0, 0.43]], 0, 1.72, 0, 14).ball(DARK, 0.1, 0.1, 0.1, 0, 1.72, 0); for (const x of [-0.8, 0.8]) m.box(CREAM, 0.16, 0.3, 0.02, x, 2.2, 0.02).box(CREAM, 0.13, 0.24, 0.02, x + 0.05, 1.98, 0.02); },
  market_stall(m, t) { m.kit('stall', 0, 0, 0, 0, 1.03, { lod: 1, slots: { MI_Banner: t }, or: (q) => { legs(q, OAK, 0.85, 0.42, 2.4, 0.09).box(OAK, 1.9, 0.08, 1, 0, 0.9, 0).box(CORAL, 2.1, 0.08, 1.4, 0, 2.45, 0.1, 0, 0.2); } }); },
  wagon(m) { m.kit('wagon', 0, 0, 0.75, 0, 0.88, { or: (q) => { q.box(OAK, 1.6, 0.5, 2.2, 0, 0.7, 0); for (const a of [-1, 1]) q.rod(DARK, 0.45, 0.45, 0.1, a * 0.88, 0.45, 0.3, 0, PI / 2, 14); } }).soft('#e2c069', 1.3, 0.6, 1.5, 0, 0.92, 0.35).soft('#ecd187', 0.95, 0.42, 1.0, 0.05, 1.22, 0.3); },
  bramble_keepsake(m) { m.rod(STONE, 0.42, 0.48, 0.24, 0, 0.12, 0, 0, 0, 8).rod(tone(STONE, 0.9), 0.36, 0.38, 0.08, 0, 0.28, 0, 0, 0, 8); let x = 0, y = 0.3, z = 0, a = 0.5; for (let i = 0; i < 6; i++) { const r = 0.2 - i * 0.027, l = 0.3; m.rod('#6a4a58', r * 0.82, r, l + 0.05, x + Math.sin(a) * l / 2, y + Math.cos(a) * l / 2, z, 0, -a, 8); if (i > 0) m.put(cyl(0.01, 0.5, 5), '#cfb7a4', 0.09, 0.24, 0.09, x + (i % 2 ? r : -r), y + 0.1, z + 0.05, 0, 0.4, i % 2 ? -1.1 : 1.1); x += Math.sin(a) * l; y += Math.cos(a) * l; a += i < 2 ? -0.55 : 0.5; } flower(m, PINK, x, y + 0.04, z, 0.3); m.ball(MOSS, 0.4, 0.1, 0.3, 0.12, 0.34, 0.16); for (const s of [-1, 1]) m.ball(LEAF, 0.26, 0.06, 0.13, x + s * 0.18, y - 0.1, 0, 0, 0, s * 0.4); },
  noctyra_keepsake(m) { m.rod(INKY, 0.42, 0.48, 0.2, 0, 0.1, 0, 0, 0, 8).rod('#5a4a7c', 0.3, 0.36, 0.14, 0, 0.27, 0, 0, 0, 8).turned('#6d5d96', [[0.16, 0.32], [0.09, 0.5], [0.08, 0.8], [0.2, 0.96], [0, 0.97]], 0, 0, 0, 8).ring(BRASS, 0.38, 0.026, 0, 1.45, 0, 0.35).ring('#c5b8e0', 0.3, 0.018, 0, 1.45, 0, 1.2, 0.6).glow('lilac', DROP, 0.3, 0.44, 0.3, 0, 1.45, 0); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; m.gem(LILAC, 0.07, 0.12, 0.07, Math.sin(a) * 0.4, 1.45 + Math.cos(a * 2) * 0.1, Math.cos(a) * 0.4); } },
  drowned_bell(m) { m.rod(STONE, 0.3, 0.34, 0.16, 0, 0.08, 0, 0, 0, 8).rod('#5b4631', 0.05, 0.07, 1.1, 0, 0.7, 0, 0, 0, 6).rod('#5b4631', 0.035, 0.04, 0.5, 0.12, 1.2, 0, 0, -1.1, 5).ring('#41604f', 0.06, 0.015, 0.33, 1.27, 0, 0, 1.57).turned('#6f9a7c', [[0.02, 0.38], [0.09, 0.37], [0.12, 0.32], [0.13, 0.2], [0.16, 0.08], [0.21, 0.01], [0.22, 0]], 0.33, 0.86, 0, 12).box('#1d2a24', 0.012, 0.16, 0.012, 0.42, 1.0, 0.13).ball('#41604f', 0.08, 0.08, 0.08, 0.33, 0.84, 0); },
};
/** Plants that grow as instanced kit models with two levels of detail: [kit key, scale, options, places]. */
export const GROWS = {
  round_tree: ['tree_round_a', 0.74, { kind: 'tree', near: 24, far: 420 }], pine: ['pine_a', 0.86, { kind: 'pine', near: 24, far: 420 }], blossom_tree: ['tree_round_b', 0.52, { kind: 'tree', alt: true, near: 24, far: 420 }], twisted_tree: ['tree_twisted_a', 0.44, { kind: 'tree', near: 20, far: 420 }],
  bush: ['bush', 0.8, { kind: 'bush', near: 20, far: 170 }], bloom_bush: ['bush_flowers', 0.8, { kind: 'bush', near: 20, far: 170 }], tall_flowers: ['flower_a_group', 0.5, { kind: 'flower', near: 16, far: 90, shadow: false }], fern: ['fern', 0.55, { kind: 'plant', near: 16, far: 85, shadow: false }],
  grass_tuft: ['grass_tall', 0.62, { kind: 'plant', near: 16, far: 85, shadow: false }], mushrooms: ['mushroom', 0.8, { kind: 'plant', near: 14, far: 85, shadow: false, at: [[0, 0.45, 1], [0.42, 0.14, 0.8], [0.27, -0.36, 1.1], [-0.26, -0.38, 0.75], [-0.44, 0.13, 0.95]] }],
};
const cache = new Map();
export const tintOf = (e, n) => (e.tints ? (e.tints[n] || e.tints[0])[1] : null);
/** The finished model of an entry in one colour, or null for plants of GROWS. Shared: clone it before moving it. */
export function build(e, n = 0) {
  if (GROWS[e.id] && kitHas(GROWS[e.id][0])) return null; const t = tintOf(e, n), k = e.type + '|' + (e.tints ? Math.min(n, e.tints.length - 1) : 0); let g = cache.get(k); if (g) return g; const m = new Maker(); (MAKE[e.id] || ((q) => q.kit('crate', 0, 0, 0)))(m, t); g = m.done(); g.name = e.id; cache.set(k, g); return g;
}
/** A free-standing figure for ghosts and pictures. */
export function figure(e, n = 0) {
  const g = new THREE.Group(), w = GROWS[e.id]; if (w && kitHas(w[0])) { for (const [x, z, s] of w[2].at || [[0, 0, 1]]) { const m = model(w[0], 1); unifyModel(m, { kind: w[2].kind, region: 'meadow', ink: false, alt: w[2].alt, accent: e.tints ? tintOf(e, n) : 0 }); m.scale.setScalar(w[1] * s); m.position.set(x, 0, z); g.add(m); } } else g.add(build(e, n).clone(true));
  g.traverse((m) => { m.raycast = () => {}; m.userData.noOutline = true; }); return g;
}
export const has = (id) => !!(MAKE[id] || GROWS[id]);

// ---------- many finished models as few meshes ----------
const M4 = new THREE.Matrix4(), N3 = new THREE.Matrix3(), V = new THREE.Vector3(), ID = new THREE.Matrix4();
/**
 * list: [{ group, m: Matrix4 }]. Puts all meshes that share a material into one mesh; keeps ink and shadow meshes apart. Models may come from build() or mergeStatic().
 * Returns meshes; mesh.userData.spans[i] = [first index, count] for list entry i.
 */
export function join(list) {
  const sets = new Map(); list.forEach((q, i) => { for (const n of q.group.children) { if (!n.isMesh) continue; const k = n.material.uuid + (n.userData.lkShadow ? 's' : n.userData.isOutline ? 'o' : ''); if (!sets.has(k)) sets.set(k, { like: n, l: [] }); sets.get(k).l.push([n, q.m || ID, i]); } }); const out = [];
  for (const { like, l } of sets.values()) {
    const names = new Map(); let nv = 0, ni = 0; for (const [n] of l) { const g = n.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; for (const k in g.attributes) names.set(k, g.attributes[k].itemSize); }
    const A = {}; for (const [k, s] of names) A[k] = new Float32Array(nv * s); const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), spans = {}; let vo = 0, io = 0;
    for (const [n, m, i] of l) { const g = n.geometry, c = g.attributes.position.count, e = m.elements; N3.getNormalMatrix(m);
      for (const [k, s] of names) { const a = A[k], t = g.attributes[k]; if (!t) { if (k === 'color') a.fill(1, vo * s, (vo + c) * s); continue; } if (k === 'aSeed') { const v = Math.abs(Math.sin(e[12] * 3.7 + e[14] * 9.1)); for (let j = 0; j < c; j++) a[vo + j] = (t.getX(j) + v) % 0.98 + 0.01; continue; }
        if (k === 'position' || k === 'normal') { for (let j = 0; j < c; j++) { V.fromBufferAttribute(t, j); if (k === 'position') V.applyMatrix4(m); else V.applyMatrix3(N3).normalize(); const o = (vo + j) * 3; a[o] = V.x; a[o + 1] = V.y; a[o + 2] = V.z; } continue; }
        for (let j = 0; j < c; j++) for (let q = 0; q < s; q++) a[(vo + j) * s + q] = t.getComponent(j, q); }
      const q = g.index ? g.index.count : c, b = (spans[i] ||= [io, 0]); for (let j = 0; j < q; j++) idx[io + j] = vo + (g.index ? g.index.getX(j) : j); b[1] += q; vo += c; io += q; }
    const g = new THREE.BufferGeometry(); for (const [k, s] of names) g.setAttribute(k, new THREE.BufferAttribute(A[k], s)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
    const mesh = new like.constructor(g, like.material); if (mesh.material !== like.material) mesh.material = like.material; mesh.castShadow = like.castShadow; mesh.receiveShadow = like.receiveShadow; Object.assign(mesh.userData, like.userData, { spans, noOutline: true }); mesh.renderOrder = like.renderOrder; mesh.matrixAutoUpdate = false; mesh.raycast = () => {}; out.push(mesh);
  } return out;
}
/** Leave out (or bring back) entry i of a joined list without rebuilding anything. */
export function veil(meshes, i, hide) { for (const m of meshes) { const s = m.userData.spans[i]; if (!s) continue; const x = m.geometry.index, u = m.userData; if (!hide && !u.kept) continue; u.kept ||= x.array.slice(); if (hide) x.array.fill(0, s[0], s[0] + s[1]); else x.array.set(u.kept.subarray(s[0], s[0] + s[1]), s[0]); x.needsUpdate = true; } }

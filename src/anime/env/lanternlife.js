// =============================================================================
// Aglitica — anime/env/lanternlife.js
// The things of daily life in Lanternrest: dry-stone walls, washing, wood piles, the open house of the Skyloom, hanging signs.
// village.js hands over its small builders; every kind returns its lights like the kinds there.
// =============================================================================
import * as THREE from 'three';

export function lifeKinds({ piece, box, tube, turned, lantern, mat }) {
  const seeded = (s) => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
  // uneven stones: a box whose corners were knocked about a little
  const STONES = Array.from({ length: 7 }, (_, k) => { const r = seeded(91 + k * 37), g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), p = g.attributes.position, off = new Map(); for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].join(); if (!off.has(key)) off.set(key, [(r() - 0.5) * 0.24, (r() - 0.5) * 0.22, (r() - 0.5) * 0.2]); const o = off.get(key); p.setXYZ(i, p.getX(i) + o[0], p.getY(i) + o[1], p.getZ(i) + o[2]); } g.computeVertexNormals(); return g; });
  const stone = (g, k, w, h, d, x, y, z, ry = 0, slot = 'stone') => { const m = new THREE.Mesh(STONES[k % 7], mat(slot)); m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; g.add(m); return m; };
  const SHEET = (() => { const g = new THREE.BoxGeometry(1, 1, 0.02, 5, 3, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), d = 0.5 - p.getY(i); p.setZ(i, p.getZ(i) + Math.sin(x * 9) * 0.07 * d + d * d * 0.16); p.setY(i, p.getY(i) + (0.25 - x * x) * -0.10); } g.computeVertexNormals(); return g; })();
  const LOG = new THREE.CylinderGeometry(0.1, 0.1, 0.7, 7); LOG.rotateX(Math.PI / 2);

  return {
    // three crooked courses and a row of capstones; d.len along local x
    drywall: (d, g) => { const r = seeded(Math.round(d.len * 991) + d.i * 131 + 7), h = 0.24; for (let c = 0; c < 3; c++) { let x = -d.len / 2 + (c === 1 ? -0.12 : 0); while (x < d.len / 2 - 0.1) { const w = Math.min(0.38 + r() * 0.42, d.len / 2 - x + 0.08); stone(g, (r() * 7) | 0, w * 1.02, h * 1.12, 0.46 - c * 0.04, x + w / 2, 0.08 + c * h, (r() - 0.5) * 0.05, (r() - 0.5) * 0.08); x += w; } }
      let x = -d.len / 2; while (x < d.len / 2 - 0.15) { const w = 0.5 + r() * 0.35; stone(g, (r() * 7) | 0, w, 0.15, 0.56, x + w / 2, 0.80 + r() * 0.03, 0, (r() - 0.5) * 0.12); x += w; } return []; },
    fence: (d, g) => { const n = Math.max(1, Math.round(d.len / 2)), w = d.len / n; for (let i = 0; i < n; i++) piece(g, 'fence_wood', (i - (n - 1) / 2) * w, 0, 0, i % 2 ? 180 : 0, [w / 2.02, 1.05, 1]); return []; },
    wash: (d, g) => { const L = d.len, r = seeded(Math.round(L * 77) + 5); for (const s of [-1, 1]) { tube(g, 'timber', 0.05, 0.07, 2.3, s * L / 2, 1.1, 0, 7, 0, s * -0.05); box(g, 'timber', 0.06, 0.06, 0.7, s * L / 2, 2.12, 0); }
      const rope = tube(g, 'rope', 0.012, 0.012, L, 0, 2.08, 0, 5, 0, Math.PI / 2); rope.castShadow = false; let x = -L / 2 + 0.35, i = 0; const slots = ['clothAlt', 'cloth', 'clothAlt', 'roof3', 'clothAlt', 'roof2'];
      while (x < L / 2 - 0.5) { const w = 0.5 + r() * 0.65, h = 0.6 + r() * 0.55; const m = new THREE.Mesh(SHEET, mat(slots[i++ % 6])); m.scale.set(w, h, 1); m.position.set(x + w / 2, 2.06 - h / 2, 0); m.rotation.y = i % 2 ? Math.PI : 0; m.castShadow = true; g.add(m); x += w + 0.14 + r() * 0.2; } return []; },
    wood: (d, g) => { const r = seeded(77 + (d.i || 0) * 13); for (const s of [-1, 1]) box(g, 'timber', 0.09, 1.25, 0.6, s * 1.08, 0.6, 0); box(g, 'timber', 2.5, 0.07, 0.95, 0, 1.3, 0, 0, 0.16); for (let y = 0; y < 5; y++) for (let x = 0; x < 10 - (y === 4 ? 3 : 0); x++) { const m = new THREE.Mesh(LOG, mat(x * 7 % 5 === y ? 'rope' : 'timber')); m.position.set(-0.95 + x * 0.205 + (y % 2) * 0.05, 0.12 + y * 0.19, (r() - 0.5) * 0.1); const s = 0.9 + r() * 0.25; m.scale.set(s, s, 1); m.castShadow = true; m.userData.lkNoInk = true; g.add(m); } return []; },
    trough: (d, g) => { box(g, 'stone', 2.0, 0.16, 0.8, 0, 0.1, 0); for (const s of [-1, 1]) { box(g, 'stone', 2.0, 0.5, 0.12, 0, 0.36, s * 0.36); box(g, 'stone', 0.14, 0.5, 0.74, s * 0.95, 0.36, 0); } box(g, 'glassDay', 1.8, 0.02, 0.62, 0, 0.5, 0); piece(g, 'bucket', 1.35, 0, 0.25, 20, 1.2); return []; },
    pots: (d, g) => { piece(g, 'vase_wide', 0, 0, 0, 0, 1.05); piece(g, 'bush_flowers', 0, 0.36, 0, 40, [0.36, 0.38, 0.36], { kind: 'bush', lod: 1, accent: (d.i || 0) % 3 }); piece(g, 'vase_tall', 0.55, 0, 0.16, 0, 1.15); piece(g, 'plant_low', 0.55, 0.42, 0.16, 10, 0.4, { kind: 'plant' }); return []; },
    wagon: (d, g) => { piece(g, 'wagon', 0, 0, 1.1, 0, 0.95, { lod: 1 }); for (let i = 0; i < 3; i++) piece(g, 'sack', (i - 1) * 0.4, 0.72, 0.9 - (i % 2) * 0.6, i * 70, 0.95, { lod: 1 }); return []; },
    cart: (d, g) => { piece(g, 'stall_cart', 0, 0, 0, 0, 0.95, { lod: 1 }); return []; },
    baskets: (d, g) => { const cols = ['cloth', 'clothAlt', 'roof3', 'roof2']; for (let b = 0; b < 2; b++) { turned(g, 'rope', [[0.02, 0.03], [0.24, 0.03], [0.32, 0.34], [0.28, 0.34], [0.2, 0.1]], 10, b * 0.7, 0.14, b * 0.22); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(BALL, mat(cols[(i + b) % 4])); m.position.set(b * 0.7 + Math.cos(i * 1.6) * 0.12, 0.48 + (i % 2) * 0.09, b * 0.22 + Math.sin(i * 1.6) * 0.12); m.castShadow = true; g.add(m); } } return []; },
    // a roof on eight posts, open to the square; the loom stands on its floor (quests.js puts it there)
    loomhouse: (b, g) => { const W = b.w - 0.6, D = b.d - 0.6, h = b.h, r = seeded(5); box(g, 'stone', b.w, 0.5, b.d, 0, -0.13, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { tube(g, 'stone', 0.2, 0.26, 0.34, sx * W / 2, 0.28, sz * D / 2, 8); box(g, 'timber', 0.2, h, 0.2, sx * W / 2, h / 2 + 0.2, sz * D / 2); box(g, 'timber', 0.1, 0.1, 1.1, sx * W / 2, h - 0.28, sz * (D / 2 - 0.42), 0, sz * 0.8); box(g, 'timber', 1.1, 0.1, 0.1, sx * (W / 2 - 0.42), h - 0.28, sz * D / 2, 0, 0, sx * -0.8); }
      for (const s of [-1, 1]) { box(g, 'timber', W + 0.7, 0.2, 0.22, 0, h + 0.12, s * D / 2); box(g, 'timber', 0.2, 0.2, D + 0.4, s * W / 2, h + 0.1, 0); } box(g, 'timber', W + 0.2, 0.06, D + 0.2, 0, h + 0.26, 0);
      const R = new THREE.Group(); R.position.y = h + 0.2; R.rotation.y = -Math.PI / 2; g.add(R); const kx = (D + 0.5) / 4, ky = 0.62, kz = (W + 0.5) / 6; piece(R, 'roof_4x6', 0, 0, 0, 0, [kx, ky, kz], { slots: { MI_RoundTiles: 'roof2' } }); for (const s of [0, 180]) piece(R, 'gable_4', 0, 0, (s ? -1 : 1) * 3 * kz, s, [kx, ky, 1]);
      for (let i = 0; i < 9; i++) box(g, 'timber', 0.62, 1.05 + (r() - 0.5) * 0.06, 0.06, -W / 2 + 0.36 + i * (W - 0.7) / 8, 0.7, -D / 2, 0, 0, (r() - 0.5) * 0.03); box(g, 'timber', W, 0.1, 0.16, 0, 1.28, -D / 2); // a low board wall at the back
      piece(g, 'bench', -W / 2 + 0.55, 0.12, -0.3, 90, [0.62, 0.9, 0.9]); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(SHEET, mat(['cloth', 'clothAlt', 'roof3', 'clothAlt'][i])); m.scale.set(0.75, 1.0 + (i % 2) * 0.25, 1); m.position.set(-1.5 + i * 1.0, h - 0.5 - (i % 2) * 0.12, -D / 2 + 0.16); m.castShadow = true; g.add(m); }
      for (const s of [-1, 1]) lantern(g, s * 2.1, h - 0.45, D / 2 - 0.1, 0.42); return [[-2.1, h - 0.45, D / 2 - 0.1], [2.1, h - 0.45, D / 2 - 0.1]]; },
    // a board on an iron arm: d.w wide, hangs from the wall behind it (local -z). world.js paints the words on it
    sign: (d, g) => { box(g, 'iron', 0.05, 0.05, d.w + 0.35, 0, 0.42, d.w / 2 + 0.02); box(g, 'iron', 0.04, 0.04, 0.75, 0, 0.22, 0.28, 0, -0.75); box(g, 'timber', 0.07, 0.56, d.w, 0, 0, d.w / 2 + 0.16); for (const s of [0.2, 0.8]) box(g, 'iron', 0.02, 0.2, 0.02, 0, 0.34, 0.16 + d.w * s); return []; },
    board: (d, g) => { box(g, 'timber', d.w, d.h || 0.62, 0.08, 0, 0, 0); box(g, 'timber', d.w + 0.14, 0.09, 0.14, 0, (d.h || 0.62) / 2, 0); return []; },
  };
}
const BALL = new THREE.SphereGeometry(0.13, 8, 6);

// =============================================================================
// rachel/table.js - her folding table: a big chart of the broken lands, held down by four beach stones, with a cup and a rolled chart.
//   makeTable() -> Group, its feet at y 0, its long side along x
// =============================================================================
import * as THREE from 'three';
import { toonMat, addOutline, part, mergeGeometries, canvasTexture } from '../../../../rendering/toon.js';
import { block } from '../../../../characters/costumes.js';

const WOOD = '#a87446', DARK = '#7a5033', TOP = 0.78, W = 1.36, D = 0.8;

function chart(c, w, h) {
  c.fillStyle = '#f4e4bc'; c.fillRect(0, 0, w, h); c.fillStyle = '#a9d2cc'; c.fillRect(w * 0.035, h * 0.06, w * 0.93, h * 0.88);
  c.strokeStyle = '#6b4a3a'; c.lineWidth = 5; c.strokeRect(w * 0.035, h * 0.06, w * 0.93, h * 0.88);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(w * (0.035 + i * 0.133), h * 0.06); c.lineTo(w * (0.035 + i * 0.133), h * 0.94); c.stroke(); } for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(w * 0.035, h * (0.06 + i * 0.22)); c.lineTo(w * 0.965, h * (0.06 + i * 0.22)); c.stroke(); }
  // three lands with tide lines round them: an island between two coasts that once were one
  const land = (pts, col, inked) => { const go = (k) => { let x = 0, y = 0; for (const p of pts) { x += p[0] / pts.length; y += p[1] / pts.length; } c.beginPath(); pts.forEach(([a, b], i) => { const X = w * (x + (a - x) * k), Y = h * (y + (b - y) * k); if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.closePath(); };
    c.lineJoin = 'round'; if (inked) for (const [k, a] of [[1.3, 0.35], [1.16, 0.6]]) { go(k); c.strokeStyle = 'rgba(35,115,122,' + a + ')'; c.lineWidth = 3; c.stroke(); }
    go(1); if (inked) { c.fillStyle = col; c.fill(); } c.setLineDash(inked ? [] : [9, 8]); c.strokeStyle = inked ? '#4a3340' : '#ffffff'; c.lineWidth = 4; c.stroke(); c.setLineDash([]); };
  land([[0.13, 0.36], [0.2, 0.28], [0.27, 0.36], [0.25, 0.5], [0.28, 0.6], [0.2, 0.74], [0.15, 0.62], [0.11, 0.5]], '#7fb56a', true);
  land([[0.47, 0.42], [0.54, 0.38], [0.59, 0.46], [0.57, 0.58], [0.5, 0.62], [0.45, 0.53]], '#f0c56a', true);
  land([[0.75, 0.3], [0.84, 0.26], [0.89, 0.4], [0.87, 0.58], [0.81, 0.72], [0.77, 0.58], [0.79, 0.48], [0.74, 0.4]], '#e8a45a', true);
  land([[0.4, 0.13], [0.55, 0.11], [0.62, 0.17], [0.52, 0.24], [0.42, 0.22]], '', false); land([[0.55, 0.8], [0.68, 0.76], [0.72, 0.86], [0.6, 0.9]], '', false);
  // the Mend: stitches down the sea; her pencil lines from coast to coast
  c.strokeStyle = '#8f7fd0'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = w * (0.355 + 0.012 * Math.sin(i)), y = h * (0.12 + i * 0.093); c.beginPath(); c.moveTo(x - 9, y + 8); c.lineTo(x + 9, y - 8); c.stroke(); }
  c.setLineDash([12, 8]); c.strokeStyle = '#f2734e'; c.lineWidth = 4; for (const [a, b] of [[[0.27, 0.42], [0.75, 0.38]], [[0.25, 0.62], [0.8, 0.66]]]) { c.beginPath(); c.moveTo(w * a[0], h * a[1]); c.quadraticCurveTo(w * 0.5, h * (a[1] < 0.5 ? 0.24 : 0.84), w * b[0], h * b[1]); c.stroke(); } c.setLineDash([]);
}

export function makeTable() {
  const o = new THREE.Group(), list = [], box = (w, h, d, c, t, r = 0.25) => list.push([block(w, h, d, r), c, t]);
  for (let i = 0; i < 4; i++) box(W / 4 - 0.008, 0.035, D, i % 2 ? '#b98350' : WOOD, { x: (i - 1.5) * W / 4, y: TOP - 0.018 }, 0.2);
  for (const z of [-1, 1]) box(W - 0.1, 0.05, 0.03, DARK, { y: TOP - 0.06, z: z * (D / 2 - 0.07) });
  // crossed folding legs with a rod between them
  for (const x of [-1, 1]) for (const s of [-1, 1]) box(0.04, 0.96, 0.045, s > 0 ? WOOD : DARK, { x: x * (W / 2 - 0.14 - (s > 0 ? 0.045 : 0)), y: TOP / 2 - 0.02, rx: s * 0.66 });
  list.push([new THREE.CylinderGeometry(0.014, 0.014, W - 0.2, 8), '#d8a548', { y: TOP / 2 - 0.02, rz: Math.PI / 2 }]);
  // beach stones on the corners, a cup, and the next chart waiting
  for (const [x, z, s, c] of [[-0.55, -0.28, 0.062, '#8d93a6'], [0.56, -0.27, 0.055, '#a99a96'], [-0.56, 0.27, 0.052, '#b3aca4'], [0.5, 0.29, 0.06, '#7d879c']]) list.push([new THREE.SphereGeometry(s, 14, 10), c, { x, y: TOP + s * 0.42, z, sy: 0.55, sz: 0.8, ry: x * 3 }]);
  list.push([new THREE.CylinderGeometry(0.045, 0.036, 0.085, 16), '#f2734e', { x: 0.36, y: TOP + 0.045, z: -0.3 }], [new THREE.CylinderGeometry(0.038, 0.038, 0.004, 16), '#5b3a2a', { x: 0.36, y: TOP + 0.087, z: -0.3 }], [new THREE.TorusGeometry(0.026, 0.008, 8, 14), '#f2734e', { x: 0.412, y: TOP + 0.045, z: -0.3 }]);
  list.push([new THREE.CylinderGeometry(0.03, 0.03, 0.62, 14), '#f4e4bc', { x: -0.12, y: TOP + 0.034, z: -0.345, rz: Math.PI / 2, ry: 0.04 }], [new THREE.CylinderGeometry(0.0325, 0.0325, 0.035, 14), '#23737a', { x: -0.12, y: TOP + 0.034, z: -0.345, rz: Math.PI / 2, ry: 0.04 }]);
  const m = new THREE.Mesh(mergeGeometries(list.map(([g, c, t]) => part(g, c, t))), toonMat('#ffffff', { vertexColors: true })); for (const [g] of list) g.dispose(); m.castShadow = m.receiveShadow = true; addOutline(m, 0.006); o.add(m);
  // the chart lies a little over the front edge
  const L = 0.7, g = new THREE.PlaneGeometry(1.16, L, 6, 14), p = g.attributes.position, over = 0.1;
  for (let i = 0; i < p.count; i++) { const t = L / 2 - p.getY(i), flat = L - over, x = p.getX(i); if (t <= flat) p.setXYZ(i, x, TOP + 0.006, D / 2 - flat + t + 0.008); else { const a = Math.min(1.5, (t - flat) / 0.03); p.setXYZ(i, x, TOP + 0.006 - Math.max(0, t - flat - 0.018) - 0.004 * a, D / 2 + 0.008 + 0.012 * Math.sin(a)); } }
  g.computeVertexNormals(); const sheet = new THREE.Mesh(g, toonMat('#ffffff', { map: canvasTexture(1024, 618, chart), side: THREE.DoubleSide })); sheet.receiveShadow = true; o.add(sheet);
  return o;
}

// src/mechanics/carry/things.js — the loose things of team Carry: what they are and how they look (TEAMS.md, Carry).
// Our own small shapes in the house toon style: one merged mesh per kind, shared geometry, ink outline.
import * as THREE from 'three';
import { toonMat, part, mergeGeometries, addOutline } from '../../rendering/toon.js';

export { KINDS, SPOTS } from './kinds.js';

const geos = {};
function make(kind) {
  if (kind === 'pot') {
    const prof = [[0, 0], [0.2, 0.01], [0.33, 0.16], [0.36, 0.36], [0.3, 0.55], [0.19, 0.66], [0.2, 0.74], [0.23, 0.78], [0.17, 0.78], [0.15, 0.7]].map(([x, y]) => new THREE.Vector2(x, y));
    return mergeGeometries([
      part(new THREE.LatheGeometry(prof, 14), '#c77a4f'),
      part(new THREE.TorusGeometry(0.335, 0.03, 5, 18), '#ecc98a', { y: 0.4, rx: Math.PI / 2 }),
      part(new THREE.TorusGeometry(0.255, 0.022, 5, 16), '#ecc98a', { y: 0.58, rx: Math.PI / 2 }),
    ]);
  }
  if (kind === 'stone') return mergeGeometries([
    part(new THREE.IcosahedronGeometry(0.26, 1), '#8f98ab', { y: 0.17, sy: 0.66, sx: 1.12 }),
    part(new THREE.IcosahedronGeometry(0.12, 0), '#a9b1c2', { x: 0.07, y: 0.28, z: 0.05, sy: 0.5 }),
  ]);
  if (kind === 'crate') {
    const L = [part(new THREE.BoxGeometry(0.84, 0.58, 0.84), '#b9844f', { y: 0.31 })];
    for (const y of [0.08, 0.54]) L.push(part(new THREE.BoxGeometry(0.9, 0.1, 0.9), '#8c5b34', { y }));
    for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) L.push(part(new THREE.BoxGeometry(0.1, 0.62, 0.1), '#8c5b34', { x, y: 0.31, z }));
    L.push(part(new THREE.BoxGeometry(0.06, 0.4, 0.9), '#a06a3d', { x: 0, y: 0.31, z: 0, sx: 1, rz: 1.1 }));
    return mergeGeometries(L);
  }
  if (kind === 'plum') return mergeGeometries([
    part(new THREE.SphereGeometry(0.16, 12, 9), '#d2507a', { y: 0.16, sy: 0.92 }),
    part(new THREE.SphereGeometry(0.05, 6, 5), '#f08aa6', { x: -0.06, y: 0.22, z: 0.11 }),
    part(new THREE.CylinderGeometry(0.012, 0.016, 0.08, 5), '#6b4a2e', { y: 0.33 }),
    part(new THREE.ConeGeometry(0.05, 0.14, 4), '#71c25b', { x: 0.06, y: 0.34, rz: -1.1, sz: 0.3 }),
  ]);
  if (kind === 'cap') {
    const L = [
      part(new THREE.CylinderGeometry(0.06, 0.08, 0.2, 8), '#f1e6cc', { y: 0.1 }),
      part(new THREE.SphereGeometry(0.19, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2), '#4fa3d6', { y: 0.18, sy: 0.75 }),
    ];
    for (const [x, z] of [[0.08, 0.06], [-0.07, 0.09], [0.02, -0.1], [-0.1, -0.03]]) L.push(part(new THREE.SphereGeometry(0.03, 5, 4), '#e9f6ff', { x, y: 0.3 - Math.hypot(x, z) * 0.55, z }));
    return mergeGeometries(L);
  }
  if (kind === 'log') return mergeGeometries([                       // bark, two pale ends with a ring, a stump of a branch, a tuft of moss
    part(new THREE.CylinderGeometry(0.13, 0.14, 1.9, 11), '#7d5a41', { y: 0.14, rz: Math.PI / 2 }),
    part(new THREE.CylinderGeometry(0.112, 0.112, 1.92, 11), '#e8cc9a', { y: 0.14, rz: Math.PI / 2 }), part(new THREE.CylinderGeometry(0.06, 0.06, 1.93, 9), '#c99a63', { y: 0.14, rz: Math.PI / 2 }),
    part(new THREE.CylinderGeometry(0.035, 0.05, 0.13, 7), '#7d5a41', { x: 0.42, y: 0.29, z: 0.02, rz: -0.35 }), part(new THREE.SphereGeometry(0.1, 9, 6), '#79a84f', { x: -0.38, y: 0.245, sx: 1.7, sy: 0.35, sz: 0.8 }),
  ]);
  if (kind === 'basket') { const L = [
    part(new THREE.CylinderGeometry(0.235, 0.19, 0.24, 12), '#c99a55', { y: 0.12, sz: 0.76 }), part(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 12), '#7a5530', { y: 0.235, sz: 0.74 }),
    part(new THREE.TorusGeometry(0.235, 0.022, 6, 18), '#a87437', { y: 0.24, rx: Math.PI / 2, sy: 0.76 }), part(new THREE.TorusGeometry(0.217, 0.013, 5, 18), '#a87437', { y: 0.13, rx: Math.PI / 2, sy: 0.76 }),
    part(new THREE.TorusGeometry(0.21, 0.016, 6, 16, Math.PI), '#a87437', { y: 0.215 }) ];
    for (const [x, z, c] of [[-0.09, 0.03, '#e4766c'], [0.05, -0.05, '#f0c05a'], [0.1, 0.06, '#e4766c']]) L.push(part(new THREE.SphereGeometry(0.07, 9, 7), c, { x, y: 0.265, z })); return mergeGeometries(L); }
  if (kind === 'roll') return mergeGeometries([part(new THREE.CylinderGeometry(0.1, 0.1, 0.84, 13), '#5fa58f', { y: 0.1, rz: Math.PI / 2 }), part(new THREE.CylinderGeometry(0.075, 0.075, 0.86, 11), '#efdfc2', { y: 0.1, rz: Math.PI / 2 }),
    part(new THREE.CylinderGeometry(0.106, 0.106, 0.05, 13), '#e4766c', { x: 0.24, y: 0.1, rz: Math.PI / 2 }), part(new THREE.CylinderGeometry(0.106, 0.106, 0.05, 13), '#e4766c', { x: -0.24, y: 0.1, rz: Math.PI / 2 })]);
  if (kind === 'tub') return mergeGeometries([part(new THREE.LatheGeometry([[0, 0], [0.28, 0], [0.35, 0.25], [0.31, 0.25], [0.26, 0.05], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 14), '#c08a55'),
    part(new THREE.TorusGeometry(0.305, 0.014, 5, 20), '#6f7f95', { y: 0.07, rx: Math.PI / 2 }), part(new THREE.TorusGeometry(0.337, 0.014, 5, 20), '#6f7f95', { y: 0.19, rx: Math.PI / 2 })]);
  if (kind === 'bale') { const L = [part(new THREE.BoxGeometry(0.84, 0.46, 0.48), '#e9c65f', { y: 0.24 }), part(new THREE.BoxGeometry(0.8, 0.49, 0.44), '#f3d984', { y: 0.245 })];
    for (const x of [-0.22, 0.22]) L.push(part(new THREE.BoxGeometry(0.03, 0.5, 0.505), '#a8553c', { x, y: 0.245 })); return mergeGeometries(L); }
  if (kind === 'block') return mergeGeometries([part(new THREE.BoxGeometry(1.12, 0.54, 0.62), '#a7a3b5', { y: 0.28 }), part(new THREE.BoxGeometry(1.04, 0.6, 0.54), '#bdb9c9', { y: 0.3 }), part(new THREE.SphereGeometry(0.12, 9, 6), '#79a84f', { x: 0.34, y: 0.585, z: -0.12, sx: 1.5, sy: 0.25 })]);
  return part(new THREE.BoxGeometry(0.4, 0.4, 0.4), '#999999', { y: 0.2 });
}

/** A fresh object for one thing; the geometry is shared between things of a kind. */
export function figure(kind) {
  const geo = geos[kind] || (geos[kind] = make(kind));
  const m = new THREE.Mesh(geo, toonMat('#ffffff', { vertexColors: true }));
  m.castShadow = true; m.userData.sharedGeometry = true;
  addOutline(m, 0.025);
  const g = new THREE.Group(); g.name = 'carry ' + kind; g.add(m);
  return g;
}

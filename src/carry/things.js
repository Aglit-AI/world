// src/carry/things.js — the loose things of team Carry: what they are and how they look (TEAMS.md, Carry).
// Our own small shapes in the house toon style: one merged mesh per kind, shared geometry, ink outline.
import * as THREE from 'three';
import { toonMat, part, mergeGeometries, addOutline } from '../toon.js';

/** heavy: held overhead and slows the hero. r: footprint radius. h: height. */
export const KINDS = {
  pot:   { name: 'Clay pot',    heavy: false, r: 0.36, h: 0.78, breaks: true },
  stone: { name: 'River stone', heavy: false, r: 0.28, h: 0.36, hits: true },
  crate: { name: 'Plank crate', heavy: true,  r: 0.48, h: 0.62, stacks: true },   // low enough to jump onto
  plum:  { name: 'Sunplum',     heavy: false, r: 0.18, h: 0.34, food: true },
  cap:   { name: 'Dewcap',      heavy: false, r: 0.2,  h: 0.36, food: true },
};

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

/** Where the loose things wait in Lanternrest at first (and return to). Near the spawn at (-18.6, 323). */
export const SPOTS = [
  ['pot', -13.6, 326.4], ['pot', -12.8, 327.3], ['pot', -12.4, 325.9],
  ['stone', -22.6, 329.8], ['stone', -23.6, 331.0], ['stone', -21.6, 331.6],
  ['crate', -15.6, 317.6], ['crate', -14.5, 317.8], ['crate', -16.2, 318.8],
  ['plum', -24.2, 320.6], ['plum', -24.9, 321.4],
  ['cap', -20.4, 335.6], ['cap', -19.6, 336.4],
];

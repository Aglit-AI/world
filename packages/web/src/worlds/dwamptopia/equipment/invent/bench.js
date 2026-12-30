// invent/bench.js — the workbench at the west edge of Dwampville: a place to find the workshop page without knowing its key.
import * as THREE from 'three';
import { G, on, heightAt } from '../../../../core.js';
import { BENCH } from './yard.js';
import { toonMat, part, mergeGeometries, addOutline } from '../../../../rendering/toon.js';

const AT = BENCH;
export function workbench(ctx, open) {
  const box = new THREE.BoxGeometry(1, 1, 1), tube = new THREE.CylinderGeometry(1, 1, 1, 14), l = [], b = (c, x, y, z, w, h, d, o) => l.push(part(box, c, { x, y, z, sx: w, sy: h, sz: d, ...o })), r = (c, x, y, z, s, h, o) => l.push(part(tube, c, { x, y, z, sx: s, sy: h, sz: s, ...o }));
  b('#d3a266', 0, 0.8, 0, 1.9, 0.12, 0.8); b('#b98249', 0, 0.3, 0, 1.6, 0.07, 0.6); for (const x of [-0.8, 0.8]) for (const z of [-0.3, 0.3]) b('#8d5b36', x, 0.38, z, 0.13, 0.78, 0.13);
  b('#8d5b36', -0.82, 1.45, -0.34, 0.08, 1.25, 0.08); b('#8d5b36', 0.82, 1.45, -0.34, 0.08, 1.25, 0.08); b('#cf5544', 0, 2.08, -0.05, 2.1, 0.05, 1.05, { rx: 0.22 }); b('#f3ead2', 0, 2.1, -0.05, 0.5, 0.052, 1.06, { rx: 0.22 });
  r('#b98249', -0.5, 0.94, 0.05, 0.3, 0.12); r('#e0ae4a', -0.5, 0.96, 0.05, 0.08, 0.14); b('#8d5b36', 0.35, 0.89, 0.12, 0.4, 0.05, 0.06, { ry: 0.5 }); b('#d3a266', 0.53, 0.92, 0.02, 0.14, 0.12, 0.2, { ry: 0.5 }); r('#c58f57', 0.5, 0.5, 0, 0.18, 0.32); r('#e0ae4a', -0.3, 0.45, 0, 0.12, 0.2, { rx: Math.PI / 2 });
  const m = new THREE.Mesh(mergeGeometries(l), toonMat('#ffffff', { vertexColors: true })); addOutline(m, 0.018); m.castShadow = m.receiveShadow = true; m.name = 'workbench';
  const post = { id: 'workbench', kind: 'invent', x: 0, y: 0, z: 0, radius: 0.9, prompt: 'Build', label: 'Workbench', enabled: true, auto: false, obj: null, ref: null, _m: null, use: () => { open(); return true; } }; let set = false;
  const place = () => {
    if (!set) { set = true; const w = G.sys.world, f = (w && w.freeSpot && w.freeSpot(AT[0], AT[1], 1.2)) || { x: AT[0], z: AT[1] }; m.position.set(f.x, heightAt(f.x, f.z), f.z); m.rotation.y = 0.9; ctx.scene.add(m); if (w && w.addObstacle) w.addObstacle({ x: f.x, z: f.z, r: 0.85 }); post.x = f.x; post.y = m.position.y; post.z = f.z; }
    if (!G.interactables.includes(post)) G.interactables.push(post);
  };
  on('game:start', place); if (G.mode === 'play') place();
}

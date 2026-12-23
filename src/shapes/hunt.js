// The hunt solver writes world-space mesh matrices, including the scaled legs and tail.
import * as THREE from 'three';
import { createBeast, poseBeastFigure, removeBeast } from '../beasts.js';

export function make(kind, choice, scene) {
  const b = createBeast(kind.ref, { figure: true, scale: kind.scale, x: 0, z: 0, yaw: 0 });
  const wingMount = new THREE.Group();
  b.root.add(wingMount);
  scene.add(b.root);
  return {
    root: b.root, wingMount, tall: kind.tall,
    update(dt, st) {
      poseBeastFigure(b, st, Math.min(dt, 0.065));
      // The root already adds jump height. The solver supplies terrain height and hover.
      wingMount.position.set(b.x, b.y, b.z);
      wingMount.rotation.y = b.yaw + b._.r.spin;
    },
    dispose() { removeBeast(b); },
  };
}

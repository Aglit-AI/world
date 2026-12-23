// The hunt solver writes world-space mesh matrices, including the scaled legs and tail.
import { createBeast, poseBeastFigure, removeBeast } from '../beasts.js';

export function make(kind, choice, scene) {
  const b = createBeast(kind.ref, { figure: true, scale: kind.scale, x: 0, z: 0, yaw: 0 });
  scene.add(b.root);
  return {
    root: b.root, tall: kind.tall,
    update(dt, st) { poseBeastFigure(b, st, Math.min(dt, 0.065)); },
    dispose() { removeBeast(b); },
  };
}

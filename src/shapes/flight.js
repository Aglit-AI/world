// Shared feather geometry. Each avatar owns only two animated hinges.
import * as THREE from 'three';

const feather = new THREE.Shape();
feather.moveTo(0, 0);
feather.bezierCurveTo(0.06, 0.16, 0.56, 0.02, 0.93, 0.2);
feather.bezierCurveTo(0.83, -0.04, 0.29, -0.21, 0, 0);
const vane = new THREE.ShapeGeometry(feather, 10);
const paints = new Map();
function paint(color) {
  if (!paints.has(color)) paints.set(color, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  return paints.get(color);
}

export function wings(root, tall, accent = '#82caf0', back = 0.64, breadth = 1) {
  const pair = new THREE.Group();
  pair.name = 'Travel wings';
  pair.visible = false;
  root.add(pair);
  const span = Math.max(0.8, Math.min(1.65, tall));
  const hinges = [-1,1].map(side => {
    const hinge = new THREE.Group();
    hinge.scale.x = side;
    for (let j = 0; j < 6; j++) {
      const f = new THREE.Mesh(vane, paint(['#ffda87','#fff7d7','#fffdf6','#d7edff',accent,'#fff7da'][j]));
      f.rotation.z = 0.5 - j * 0.19;
      f.scale.set(1 - j * 0.085, j ? 1 : 0.72, 1);
      f.position.z = 0.011 * j;
      hinge.add(f);
    }
    pair.add(hinge);
    return hinge;
  });
  let time = 0, open = 0;
  return (dt, state) => {
    // Powered flight and gliding both use the controller's glide state.
    pair.visible = state === 'glide';
    if (!pair.visible) { open = 0; return; }
    time += dt;
    open += (1 - open) * (1 - Math.exp(-12 * dt));
    const scale = span * (0.57 + 0.5 * open);
    pair.scale.set(scale * breadth / root.scale.x, scale / root.scale.y, scale / root.scale.z);
    pair.position.set(0, (back * tall + 0.012 * Math.sin(time * 3)) / root.scale.y, -0.13 * span / root.scale.z);
    const tilt = 0.15 + (0.055 + open * 0.16) * Math.sin(time * 3.1);
    hinges.forEach((h, i) => {
      const sign = i ? 1 : -1;
      h.rotation.set(0, sign * (0.56 - open * 0.4), sign * tilt, 'YXZ');
    });
  };
}

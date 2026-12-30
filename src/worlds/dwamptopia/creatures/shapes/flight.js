// Shared feather geometry. Each avatar owns only two animated hinges.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const feather = new THREE.Shape();
feather.moveTo(0, 0);
feather.bezierCurveTo(0.06, 0.16, 0.56, 0.02, 0.93, 0.2);
feather.bezierCurveTo(0.83, -0.04, 0.29, -0.21, 0, 0);
const vane = new THREE.ShapeGeometry(feather, 10);
// Bake the cool roots and ivory tips into one draw per wing, shared by accent.
const plumage = new Map();
const enamel = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
function fan(accent) {
  if (plumage.has(accent)) return plumage.get(accent);
  const root = new THREE.Color('#8986bb'), tip = new THREE.Color('#fff7db');
  const layers = ['#ffcd69','#fff1c6','#fffdf6','#c5e8ff',accent,'#fff1bc'].map((color, j) => {
    const g = vane.clone(), p = g.attributes.position;
    const rgb = new THREE.BufferAttribute(new Float32Array(p.count * 3), 3);
    const base = new THREE.Color(color), ink = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const t = THREE.MathUtils.clamp(p.getX(i) / 0.93, 0, 1);
      ink.copy(base).lerp(root, 0.66 * (1 - t) ** 2).lerp(tip, 0.56 * t ** 6);
      rgb.setXYZ(i, ink.r, ink.g, ink.b);
    }
    g.setAttribute('color', rgb);
    return g.scale(1 - j * 0.085, j ? 1 : 0.72, 1).rotateZ(0.5 - j * 0.19).translate(0, 0, 0.011 * j);
  });
  const geometry = mergeGeometries(layers);
  plumage.set(accent, geometry);
  return geometry;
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
    hinge.add(new THREE.Mesh(fan(accent), enamel));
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

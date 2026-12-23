// Aglitica — anime/env/smoke.js: chimney smoke, soft flat puffs that lean with the wind. One draw for the whole village.
import * as THREE from 'three';

const PER = 7, LIFE = 6.5, geo = new THREE.IcosahedronGeometry(1, 1), M = new THREE.Matrix4(), day = new THREE.Color('#f6f1f4'), dark = new THREE.Color('#5b6494'), c = new THREE.Color();
let mesh = null, from = [], t = 0;
/** spots: [[x, y, z, strength]] */
export function makeSmoke(scene, spots) {
  if (!spots.length) return; from = spots; mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.34, depthWrite: false }), spots.length * PER);
  mesh.name = 'chimney smoke'; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.raycast = () => {}; mesh.userData.noOutline = true; scene.add(mesh);
}
/** night 0..1; wind in m/s-like units. */
export function updateSmoke(dt, night, wx, wz, near) {
  if (!mesh) return; mesh.visible = near; if (!near) return; t += dt; mesh.material.color.copy(c.copy(day).lerp(dark, night)); let k = 0;
  for (let i = 0; i < from.length; i++) { const [x, y, z, s] = from[i]; for (let j = 0; j < PER; j++) { const u = (t / LIFE + j / PER + i * 0.37) % 1, up = u * 4.2, size = s * (0.16 + 0.62 * u) * Math.min(1, u * 8) * (1 - Math.max(0, u - 0.6) / 0.4), w = Math.sin(t * 0.7 + i * 2 + j * 1.7) * 0.18 * u;
    M.makeScale(size, size * 0.86, size); M.setPosition(x + wx * u * u * 2.6 + w, y + up, z + wz * u * u * 2.6 - w); mesh.setMatrixAt(k++, M); } }
  mesh.instanceMatrix.needsUpdate = true;
}

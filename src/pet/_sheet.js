import * as THREE from 'three';
import { G } from '../core.js';
import { buildSlime } from './model.js';
let cv = null;
export function sheet(looks, cols = 4, yaws = [0.25], moods = []) {
  const W = 1280, H = 720, r = G.three.renderer, scene = new THREE.Scene(), sun = new THREE.DirectionalLight('#fff', 2.4); sun.position.set(-1, 1.8, 2.2); scene.add(sun); scene.background = new THREE.Color('#9fc07a');
  const rows = Math.ceil(looks.length / cols), cam = new THREE.OrthographicCamera(-cols * 0.75, cols * 0.75, rows * 0.62, -rows * 0.62, 0.1, 50), figs = []; const asp = W / H, hw = Math.max(cols * 0.72, rows * 0.62 * asp); cam.left = -hw; cam.right = hw; cam.top = hw / asp; cam.bottom = -hw / asp; cam.updateProjectionMatrix();
  looks.forEach((l, i) => { const f = buildSlime(l); f.root.scale.setScalar(1); f.drop.position.set(...f.dropAt); f.root.position.set((i % cols - (cols - 1) / 2) * 1.44, -(Math.floor(i / cols) - (rows - 1) / 2) * 1.2 - 0.45, 0); f.root.rotation.y = yaws[i % yaws.length]; if (moods[i]) f.setMood(moods[i]); f.root.rotation.x = 0.2; scene.add(f.root); figs.push(f); });
  cam.position.set(0, 0, 10); cam.updateMatrixWorld(); const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }), buf = new Uint16Array(W * H * 4), old = r.getRenderTarget(); r.setRenderTarget(rt); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, W, H, buf); r.setRenderTarget(old);
  if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.id = '_sheet'; cv.style.cssText = 'position:fixed;inset:0;z-index:999;width:100%;height:100%'; document.body.append(cv); }
  const c = cv.getContext('2d'), im = c.createImageData(W, H), F = THREE.DataUtils.fromHalfFloat, e = (x) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(Math.min(1, x), 1 / 2.4) - 0.055);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ((H - 1 - y) * W + x) * 4, b = (y * W + x) * 4; for (let k = 0; k < 3; k++) im.data[b + k] = e(Math.max(0, F(buf[a + k]))); im.data[b + 3] = 255; } c.putImageData(im, 0, 0);
  for (const f of figs) f.dispose(); rt.dispose(); return looks.length;
}
export const hide = () => { if (cv) { cv.remove(); cv = null; } };

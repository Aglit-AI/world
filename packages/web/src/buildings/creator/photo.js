// =============================================================================
// World — creator/photo.js
// Small pictures of everything one can bring, taken from the real figures: one per frame at most, kept in memory. And the ghosts in the hand.
// =============================================================================
import * as THREE from 'three';
import { smoothPhone } from '../../rendering/quality/index.js';
import { G } from '../../core.js';
import * as enemies from '../../worlds/dwamptopia/creatures/enemies.js';
import * as slimes from '../../worlds/dwamptopia/creatures/slimes.js';
import { build } from './draw.js';
import { check } from './objects.js';

const studios = new Map(), faces = new Map(), queue = [], tried = new Set(); let own = null;
// Veyrhowl is far too heavy for a picture or a ghost, so a plain carved likeness of ours stands for it
const LIKENESS = check({ name: 'Veyrhowl', parts: [
  { shape: 'rounded_box', at: [0, 1.7, -0.1], size: [1.1, 1.2, 2.6], color: 'night' }, { shape: 'sphere', at: [0, 2.1, 1], size: [1.5, 1.5, 1.4], color: 'slate' }, { shape: 'rounded_box', at: [0, 2.6, 1.9], size: [0.8, 0.8, 0.9], color: 'night' }, { shape: 'rounded_box', at: [0, 2.42, 2.5], size: [0.46, 0.4, 0.7], color: 'slate' }, { shape: 'cone', at: [0.28, 3.2, 1.75], size: [0.3, 0.6, 0.24], color: 'night' }, { shape: 'cone', at: [-0.28, 3.2, 1.75], size: [0.3, 0.6, 0.24], color: 'night' },
  { shape: 'sphere', at: [0.24, 2.76, 2.34], size: [0.13, 0.1, 0.08], color: 'sky', finish: 'glow' }, { shape: 'sphere', at: [-0.24, 2.76, 2.34], size: [0.13, 0.1, 0.08], color: 'sky', finish: 'glow' }, { shape: 'rounded_box', at: [0.4, 0.65, 0.9], size: [0.34, 1.3, 0.4], color: 'night' }, { shape: 'rounded_box', at: [-0.4, 0.65, 0.9], size: [0.34, 1.3, 0.4], color: 'night' }, { shape: 'rounded_box', at: [0.4, 0.65, -1.1], size: [0.36, 1.3, 0.44], color: 'night' }, { shape: 'rounded_box', at: [-0.4, 0.65, -1.1], size: [0.36, 1.3, 0.44], color: 'night' }, { shape: 'cone', at: [0, 2.1, -1.9], size: [0.5, 1.5, 0.5], turn: [-60, 0, 0], color: 'slate' }] });
export function init(api) { own = api.own; }

/** { obj, free() }: the figure of an entry standing at the origin, looking along +z; null when there is none. */
export function figure(entry) {
  const o = own.shapeOf(entry); if (o) return { obj: build(o), free() {} }; if (entry.kind === 'item') { const d = G.sys.home.part('decor'); if (d && d.photoFigure) return d.photoFigure(entry.type); const f = d && d.figure && d.figure(entry.type); return f ? { obj: f, free() {} } : null; } if (entry.kind !== 'creature') return null;
  if (entry.ref === 'slime') { const s = slimes.all()[1] || slimes.all()[0]; if (!s) return null; const g = s.root.clone(true); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true; return { obj: g, free() {} }; }
  if (entry.ref === 'veyrhowl') return LIKENESS.ok ? { obj: build(LIKENESS.object), free() {} } : null;
  const rig = enemies.takeFigure(entry.ref); if (!rig) return null; rig.outer.position.set(0, 0, 0); rig.outer.rotation.set(0, 0, 0); return { obj: rig.outer, free() { enemies.putFigure(rig); } };
}
/** The picture's address, or null while it is not ready; done(url) is called once when it is. */
export function face(entry, done) { const key = entry.kind === 'mine' ? entry.id + JSON.stringify(own.shapeOf(entry)).length : entry.id, f = faces.get(key); if (f) return f; if (!tried.has(key) || !queue.length) { if (!queue.some((q) => q.key === key)) queue.push({ key, entry, done }); else queue.find((q) => q.key === key).done = done; } return null; }
/** Forget what is still waiting, e.g. because another page of cards is shown. */
export const drop = () => { queue.length = 0; };
export function work() { while (queue.length) { const q = queue.shift(); if (faces.has(q.key) || tried.has(q.key)) continue; tried.add(q.key); try { const u = shoot(q.entry); if (u) { faces.set(q.key, u); q.done && q.done(u); } } catch (err) { console.warn('[own world] no picture of ' + q.entry.id, err); } return; } }

const PHONE_CARD = 320;
function studio(SIZE) { const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.05, 80), sun = new THREE.DirectionalLight('#fff3dc', 2.4); sun.position.set(-1.2, 1.8, 2); scene.add(sun, sun.target, new THREE.HemisphereLight('#ffffff', '#b8b0e0', 1.5)); return { scene, cam, rt: new THREE.WebGLRenderTarget(SIZE, SIZE, { type: THREE.HalfFloatType, samples: SIZE === PHONE_CARD ? 0 : 4 }), buf: new Uint16Array(SIZE * SIZE * 4), cv: Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }) }; }
const box = new THREE.Box3(), mid = new THREE.Vector3(), dim = new THREE.Vector3(), V = new THREE.Vector3(), one = new THREE.Box3();
function shoot(entry) {
  return photographFigure(figure(entry));
}
export function photographFigure(f,pet=false) {
  const r = G.three.renderer; if (!f) return null;
  if (!r) { f.free(); return null; }
  const SIZE = pet ? (smoothPhone ? PHONE_CARD : 512) : 168;
  const hidden = [];
  let scene;
  try {
    if(!studios.has(SIZE))studios.set(SIZE,studio(SIZE));
    const { cam, rt, buf, cv } = studios.get(SIZE);
    scene = studios.get(SIZE).scene;
    scene.add(f.obj); f.obj.updateMatrixWorld(true); box.makeEmpty(); f.obj.traverse((o) => { if (!o.isMesh || !o.visible || o.userData.isOutline) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); one.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (one.max.y - one.min.y < 0.02) { hidden.push(o); o.visible = false; return; } box.union(one); });      // no ground shadows in the picture
    if (box.isEmpty()) return null; box.getCenter(mid); box.getSize(dim); const rad = Math.max(dim.y * 0.54, Math.hypot(dim.x, dim.z) * (pet ? 0.395 : 0.46), 0.2), d = rad / Math.tan(cam.fov * Math.PI / 360) * 1.06; cam.position.copy(mid).add(V.set(0.5, 0.36, 0.8).normalize().multiplyScalar(d + rad * 0.4)); cam.lookAt(mid); cam.updateMatrixWorld();
    const old = r.getRenderTarget(), col = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha(), auto = r.autoClear, info = r.info.autoReset, sh = r.shadowMap.autoUpdate;
    try {
      r.shadowMap.autoUpdate = false; r.info.autoReset = false; r.autoClear = true; r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, SIZE, SIZE, buf);
    } finally {
      r.setRenderTarget(old); r.setClearColor(col, alpha); r.autoClear = auto; r.info.autoReset = info; r.shadowMap.autoUpdate = sh;
    }
    const c = cv.getContext('2d'), im = c.createImageData(SIZE, SIZE), F = THREE.DataUtils.fromHalfFloat, S = (x) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(Math.min(1, x), 1 / 2.4) - 0.055);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) { const a = ((SIZE - 1 - y) * SIZE + x) * 4, b = (y * SIZE + x) * 4, al = Math.min(1, F(buf[a + 3])); if (al < 0.004) continue; for (let k = 0; k < 3; k++) im.data[b + k] = S(Math.max(0, F(buf[a + k]) / al)); im.data[b + 3] = 255 * al; } c.putImageData(im, 0, 0); return cv.toDataURL('image/webp', pet?0.96:0.9);
  } finally { for (const o of hidden) o.visible = true; scene?.remove(f.obj); f.free(); }
}
export const status = () => ({ faces: faces.size, waiting: queue.length });

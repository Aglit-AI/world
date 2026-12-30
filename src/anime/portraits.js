// =============================================================================
// Lumenreach — anime/portraits.js
// The round hero portraits of the interface, photographed from the real dressed models.
//
//   faceOf(heroId)   -> image URL, or null while that hero has not been photographed yet (ui.js then shows its drawn head)
//   onFace(fn)       -> fn(heroId) when a new picture is ready
//
// A picture is taken once, in the T-pose, right after the costume is on. It is kept in localStorage, so later visits have all
// pictures from the first frame. Raise VERSION whenever a costume changes.
// =============================================================================
import * as THREE from 'three';
import { G } from '../core.js';
import { HERO_IDS, HEROES } from '../worlds/dwamptopia/content/data.js';
import { registerCostume } from './vrmhero.js';

const VERSION = 4, KEY = 'lumenreach.faces', SIZE = 168, SS = 2;
const faces = {}, listeners = [];
try { const o = JSON.parse(window.localStorage.getItem(KEY)); if (o && o.v === VERSION) for (const id of HERO_IDS) if (/^data:image\//.test(o[id] || '')) faces[id] = o[id]; } catch (err) { /* none kept */ }
export const faceOf = (id) => faces[id] || null;
export function onFace(fn) { listeners.push(fn); }

// view: half height of the picture in metres, centre above the head joint, turn of the body
const VIEW = { sorrel: [0.205, 0.125, 0.42], niv: [0.205, 0.105, -0.4], tock: [0.225, 0.14, 0.42], maren: [0.195, 0.115, -0.4] };
async function photograph(sk) {
  const id = sk.id, r = G.three.renderer, v = VIEW[id]; if (!v || faces[id] || !r) return;
  const N = SIZE * SS, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 0.1, 10), g = sk.group, par = g.parent, rot = g.rotation.y;
  const sun = new THREE.DirectionalLight('#fff3dc', 2.6); sun.position.set(v[2] > 0 ? 1 : -1, 1.4, 2.2); scene.add(sun, new THREE.HemisphereLight('#ffffff', '#cbbfe6', 1.5));
  const head = new THREE.Vector3().setFromMatrixPosition(sk.bones.head.matrixWorld), dist = v[0] / Math.tan(Math.PI / 18);
  const rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, samples: 4 });
  try {
    scene.add(g); g.rotation.y = v[2]; scene.updateMatrixWorld(true); cam.position.set(0, head.y + v[1] + 0.03, dist); cam.lookAt(0, head.y + v[1], 0); cam.updateMatrixWorld();
    if (r.compileAsync) await Promise.race([r.compileAsync(scene, cam), new Promise((q) => setTimeout(q, 3000))]);
    const old = r.getRenderTarget(), col = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha(), auto = r.autoClear, info = r.info.autoReset, sh = r.shadowMap.autoUpdate, buf = new Uint16Array(N * N * 4);
    r.shadowMap.autoUpdate = false; r.info.autoReset = false; r.autoClear = true; r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, N, N, buf);
    r.setRenderTarget(old); r.setClearColor(col, alpha); r.autoClear = auto; r.info.autoReset = info; r.shadowMap.autoUpdate = sh;
    // linear half floats, bottom row first, premultiplied at soft edges -> sRGB bytes
    const cut = document.createElement('canvas'); cut.width = cut.height = N; const c = cut.getContext('2d'), im = c.createImageData(N, N), F = THREE.DataUtils.fromHalfFloat, S = (x) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(Math.min(1, x), 1 / 2.4) - 0.055);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4, al = Math.min(1, F(buf[a + 3])); if (al < 0.004) continue; for (let k = 0; k < 3; k++) im.data[b + k] = S(Math.max(0, F(buf[a + k]) / al)); im.data[b + 3] = al * 255; }
    c.putImageData(im, 0, 0);
    const out = document.createElement('canvas'); out.width = out.height = SIZE; const o = out.getContext('2d'), base = HEROES[id].colors.primary, bg = o.createRadialGradient(SIZE * 0.4, SIZE * 0.3, 0, SIZE / 2, SIZE / 2, SIZE * 0.72);
    bg.addColorStop(0, '#fff6e2'); bg.addColorStop(0.55, base); bg.addColorStop(1, base); o.fillStyle = bg; o.fillRect(0, 0, SIZE, SIZE); o.imageSmoothingQuality = 'high'; o.drawImage(cut, 0, 0, SIZE, SIZE);
    faces[id] = out.toDataURL('image/webp', 0.9);
    try { window.localStorage.setItem(KEY, JSON.stringify({ v: VERSION, ...faces })); } catch (err) { /* not kept */ }
    for (const fn of listeners) fn(id);
  } finally { scene.remove(g); g.rotation.y = rot; if (par) par.add(g); g.updateMatrixWorld(true); rt.dispose(); sun.dispose(); }
}
registerCostume(photograph,true);

/** The other party members' bodies load quietly once play has settled, one at a time: their pictures get taken and switching to them is instant. */
let _next = 0;
setInterval(() => {
  if (G.mode !== 'play' || !G.sys.player || !G.sys.player.loadHero || document.hidden) return;
  if (++_next < 3) return;
  for (const id of G.party.members) { const h = G.sys.player.loadHero(id); if (h && !h.skin) return; }
}, 2500);

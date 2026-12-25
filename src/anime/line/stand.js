// =============================================================================
// Aglit World - anime/line/stand.js
// Nobody is ever only a name. While somebody's own body is being made, a plain-clothed one stands there: one ready body per base file, shared
// by everybody, in each person's own colours for hair, skin and clothes. It is moved by the same animation code, so when the finished body
// takes over it goes on in the same pose.
//   giveStand(h, { file, head })     h: a Humanoid without a skin. h.stand is there soon after and leaves when wear() puts the body on.
// =============================================================================
import * as THREE from 'three';
import { G } from '../../core.js';
import { ask } from './line.js';
import { compactGraphics } from '../../quality/index.js';
import { BASES, requested } from './files.js';
import { copySkin } from './copy.js';

const TALL = { 'maren.vrm': 1.74, 'tock.vrm': 1.66, 'niv.vrm': 1.6, 'sorrel.vrm': 1.58 }, GREY = ['#8f8f8f', '#dadada', '#ffffff'];
const bases = new Map(), crowd = new Set(); let make = null;
/** vrmhero.js and villagers.js hand over what is needed to make a base: { buildSkin, ready, bake }. */
export function useMaker(m) { make = { ...make, ...m }; }

/** The bases, one job each: read, painted grey, melted into one mesh, compiled. */
export function prepareStands() {
  // A stand-in can already wear any base. On constrained devices make one
  // shared rig, then spend the remaining budget on the closest real outfits.
  const files = compactGraphics ? BASES.slice(0, 1) : BASES;
  files.forEach((name, i) => { if (bases.has(name)) return; bases.set(name, null); ask({ key: 'stand:' + name, files: [name, 'moves.bin'], order: () => i && (!requested(name) || G.sys.real?.altitude > 45) ? null : -5000 + i, work: async (late) => {
    const h = { height: TALL[name], k: 1, wtype: 'none', weapon: null, model: {}, lights: [] }, sk = await make.buildSkin('stand:' + name, h, { file: name, head: 1, walk: 'walk', idleAlt: null, bare: grey });
    try {
      if (late()) return;
      await make.ready(sk, late);
      if (!late()) bases.set(name, sk);
    } finally {
      if (bases.get(name) !== sk) sk.releaseBaked?.();
    }
  } }); });
}
async function grey(sk) {
  sk.tint(/HairBack|_HAIR_0|Tops|Bottoms|AccessoryNeck|Shoes|EyeIris|FaceBrow/, GREY);
  for (const k in sk.materials) for (const m of sk.materials[k].mats) { if (m.color) m.color.set('#ffffff'); if (/HAIR|CLOTH/.test(k) && m.shadeColorFactor) m.shadeColorFactor.set('#b4a9cc'); }
  const top = sk.materials[Object.keys(sk.materials).find((k) => /Tops/.test(k))], own = top.mats.map((m) => m.clone()); own.sort((a, b) => (a.isOutline ? 1 : 0) - (b.isOutline ? 1 : 0)); own[0].visible = false; if (!own[1]) own[1] = own[0].clone();
  sk.materials.costume = { mats: own, mesh: top.mesh };
  await make.bake(sk, 0.021, [[/Bottoms/, 0, 0, 512, 512], ...make.CELL]);
  own[0].visible = true;
  sk.group.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { m.vertexColors = true; if (m.isMToonMaterial) m.ignoreVertexColor = false; m.needsUpdate = true; } }); zones(sk);
}
const SKIN = 0, HAIR = 1, TOP = 2, LOW = 3, BOOT = 4, TRIM = 5, EYE = 6, WHITE = 7;
/** What each corner of the mesh belongs to. Bare arms and legs count as clothed: everybody is dressed from the neck down. */
function zones(sk) {
  const names = new Map(); for (const n in sk.bones) names.set(sk.bones[n], n); const part = (b) => { while (b && !names.has(b)) b = b.parent; const n = b ? names.get(b) : ''; return /Hand|Thumb|Index|Middle|Ring|Little|neck|head|Eye|jaw/.test(n) ? SKIN : /Foot|Toes/.test(n) ? BOOT : /Leg|hips/.test(n) ? LOW : TOP; };
  sk.zones = new Map(); sk.group.traverse((o) => {
    if (!o.isMesh) return; const g = o.geometry, n = g.attributes.position.count, z = new Uint8Array(n);
    if (o.name !== 'villager') { const m = [].concat(o.material)[0].name; z.fill(/Face_00_SKIN/.test(m) ? SKIN : /EyeIris/.test(m) ? EYE : /FaceBrow/.test(m) ? HAIR : WHITE); sk.zones.set(g, z); return; }
    const uv = g.attributes.uv, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, at = o.skeleton.bones.map(part);
    for (let i = 0; i < n; i++) {
      const x = uv.getX(i) * 2048, y = uv.getY(i) * 2048, c = sk.cells.find(({ cell: [, a, b, w, h] }) => x >= a && x <= a + w && y >= b && y <= b + h), k = c ? c.k : ''; let b = 0; for (let q = 1; q < 4; q++) if (sw.getComponent(i, q) > sw.getComponent(i, b)) b = q;
      z[i] = /Body/.test(k) ? at[si.getComponent(i, b)] : /HAIR/.test(k) ? HAIR : /Bottoms/.test(k) ? LOW : /Shoes/.test(k) ? BOOT : /Neck/.test(k) ? TRIM : TOP;
    }
    sk.zones.set(g, z);
  });
}
/** The same geometry with somebody's own colours. */
function dye(g, z, cols) {
  const n = z.length, c = new Uint8Array(n * 3), o = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { const q = cols[z[i]]; c[i * 3] = q[0]; c[i * 3 + 1] = q[1]; c[i * 3 + 2] = q[2]; }
  for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); for (const k in g.morphAttributes) o.morphAttributes[k] = g.morphAttributes[k]; o.morphTargetsRelative = g.morphTargetsRelative; o.setIndex(g.index); for (const q of g.groups) o.addGroup(q.start, q.count, q.materialIndex);
  o.setAttribute('color', new THREE.BufferAttribute(c, 3, true)); return o;
}
const byte = (hex, mild = 0) => { const c = new THREE.Color(hex || '#cfc4dc').lerp(new THREE.Color('#ffffff'), mild); return [c.r * 255, c.g * 255, c.b * 255].map(Math.round); };

function dress(h, look) {
  const base = bases.get(look.file) || [...bases.values()].find(Boolean); if (!base) return false;
  const sk = copySkin(base, h), m = h.model, o = m.outfit || {}, cols = [byte(m.skin, 0.12), byte(m.hair && m.hair.color), byte(o.top), byte(o.bottom), byte(o.boots), byte(o.trim), byte(m.eyes && m.eyes.color), [255, 255, 255]], made = [];
  const own = (g) => { const z = base.zones.get(g); if (!z) return g; const q = dye(g, z, cols); made.push(q); return q; };
  sk.group.traverse((q) => { if (!q.isMesh) return; if (q.name === 'villager') { sk.main = q; } q.geometry = own(q.geometry); });
  // The baked levels share vertex order, so one dye buffer fits every distance.
  // Keep each base's triangle indices and outline groups intact.
  const levels=sk.main && base.lods?.map((g,i)=>{
    if(!i)return sk.main.geometry;
    const lod=new THREE.BufferGeometry();
    for(const k in sk.main.geometry.attributes)lod.setAttribute(k,sk.main.geometry.attributes[k]);
    lod.setIndex(g.index);
    for(const part of g.groups)lod.addGroup(part.start,part.count,part.materialIndex);
    made.push(lod);
    return lod;
  });
  for (const geometry of made) geometry.userData.standOwned = true;
  if (sk.bones.head && look.head) sk.bones.head.scale.setScalar(look.head);
  let acc = 0, seen = null; h.rig.visible = false; h.root.add(sk.group);
  // Both the first pose and later frames can fail. Retire just this copy so
  // round() cannot rebuild it every 50 ms. The full outfit can still arrive.
  function pose(dt, move) {
    try { sk.update(dt, move); }
    catch (err) {
      h.rig.visible = true;
      releaseStand(h);
      console.warn('[stand] Using the built-in figure', err);
    }
  }
  h.stand = {
    skin: sk, since: performance.now(),
    update(dt, move) {
      h.rig.visible = false;
      const cam = G.three.camera, p = h.root.position, d = cam ? Math.hypot(p.x - cam.position.x, p.z - cam.position.z) : 0; if (cam && at !== G.time.frame) { at = G.time.frame; frustum.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); light(cam); }
      ball.center.set(p.x, p.y + 1, p.z); const vis = h.playable || frustum.intersectsSphere(ball); if (vis !== seen) sk.group.visible = seen = vis;
      if (levels && vis) sk.main.geometry=levels[h.playable||d<9?0:d<22?1:2];
      acc += dt; if (acc < (!vis ? 0.4 : d < 13 ? 0 : d < 28 ? 0.032 : 0.09)) return; pose(Math.min(acc, 0.12), move); acc = 0;
    },
    /** The real body is on: it goes on from the pose this one had. */
    leave(to) {
      h.stand = null; sk.group.removeFromParent(); sk.dispose?.();
      for (const g of made) {
        // Only the dye belongs to this actor. Detach the template arrays
        // before disposal so the other students keep their GPU buffers.
        g.setIndex(null);
        for (const key in g.attributes) if (key !== 'color') g.deleteAttribute(key);
        g.morphAttributes = {};
        g.dispose();
      }
      if (to) { to.t = sk.t; to.plant = sk.plant; Object.assign(to.face, sk.face); }
    },
  };
  pose(1 / 60, 0);
  return !!h.stand;
}
const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(), 2.6); let at = -1;
function light(cam) { const p = G.player && G.player.pos ? G.player.pos : cam.position; for (const b of bases.values()) if (b && b.light) b.light.update(p.x, p.y, p.z, 1 / 60); }

/** player.js updateHumanoid moves the stand-in with everything else the figure does. */
export function releaseStand(h) { crowd.delete(h); h.stand?.leave(); }
export function giveStand(h, look) { h.standLook ||= look; crowd.add(h); }
/** Hand out stand-ins, a few per frame, nearest first. */
function round() {
  if (document.hidden || ![...bases.values()].some(Boolean)) return; const c = (G.player && G.player.pos) || { x: 0, z: 0 }, t0 = performance.now(), L = [];
  const far = (h) => Math.hypot(h.root.position.x - c.x, h.root.position.z - c.z, G.sys.real ? h.root.position.y - c.y : 0);
  for (const h of crowd) { if (h.root.parent) h.lone = 0; else if ((h.lone ||= t0) < t0 - 60000) crowd.delete(h); else continue; if (G.sys.real && !h.root.visible && !h.playable && !h.must) continue;
    if (!h.skin && !h.stand && h.root.parent && !(h.standErr > 2) && far(h) <= (compactGraphics ? 48 : 110)) L.push(h); }
  L.sort((a, b) => far(a) - far(b));
  for (const h of L) {
    if (!bases.get(h.standLook.file) && G.mode === 'title') continue;       // while there is time the own base, else any that is there
    try { dress(h, h.standLook); } catch (err) { h.standErr = (h.standErr || 0) + 1; console.error('[stand] ' + (h.who || ''), err); } if (spent.length >= 128) spent.shift(); spent.push(Math.round(performance.now() - t0)); if (G.sys.real || performance.now() - t0 > 4) break;
  }
}
export const spent = [];                                      // for tests: ms per hand-out
if (typeof document !== 'undefined') setInterval(round, 50);

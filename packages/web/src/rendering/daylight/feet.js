// =============================================================================
// World: daylight/feet.js
// A soft round shade under everybody who stands on the ground. The eight nearest are painted into the ground and the grass
// (cohesion.js setContact); further ones, and all of them where the graphics card draws no shadow map, get a cheap disc in one draw.
//   init(scene)       once
//   near(p, out)      fills out with the nearest eight { x, z, r, s } around p and places the discs; s = strength 0..1
// =============================================================================
import * as THREE from 'three';
import { G, heightAt, clamp01 } from '../../core.js';
import { LOOK } from '../../characters/look/hooks.js';
import { PACK_SIZE } from '../../characters/look/palette.js';

let friends = () => []; import('../../net/heroes.js').then((m) => { friends = m.all; }).catch(() => { /* playing together is an extra */ });

const MAX = 48, REACH = 85, NEAREST = 8;
let discs = null, who = [], used = 0;
const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), n = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3();
export function init(scene) {
  if (discs) return;
  const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uLK: LOOK }, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: 'attribute float aK; varying vec2 vP; varying float vK; void main(){ vP = position.xz; vK = aK; gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position, 1.); }',
    fragmentShader: 'uniform vec4 uLK[' + PACK_SIZE + ']; varying vec2 vP; varying float vK; void main(){ float k = clamp(1. - length(vP), 0., 1.); k = k*k*(3. - 2.*k)*vK; if (k < .004) discard; gl_FragColor = vec4(uLK[1].rgb*vec3(.10, .11, .17), k); }',
  });
  discs = new THREE.InstancedMesh(g, m, MAX); discs.name = 'feet'; discs.count = 0; discs.frustumCulled = false; discs.renderOrder = 1; discs.matrixAutoUpdate = false; discs.userData.noOutline = true; discs.raycast = () => {};
  scene.add(discs);
}
function add(p, x, z, y, r) {
  const d = Math.hypot(x - p.x, z - p.z); if (!(d < REACH)) return;
  const h = heightAt(x, z); if (h < 0.02) return;                                              // in the water
  const s = 1 - clamp01((y - h) / 2.5); if (s < 0.05) return;                                 // high above the ground, or on a bridge
  const w = who[used] || (who[used] = {}); w.x = x; w.z = z; w.h = h; w.r = r; w.s = s * (1 - clamp01((d - REACH * 0.75) / (REACH * 0.25))); w.d = d; used++;
}
export function near(p, out, hero, shadows) {
  used = 0; if (hero) { add(p, hero.x, hero.z, hero.y, 0.62); if (used) who[0].d = -1; }
  for (const e of G.enemies) if (e && e.alive && !e.removed && e.pos) add(p, e.pos.x, e.pos.z, e.pos.y, (e.radius || 0.6) * 1.35);
  for (const c of G.npcs) { const o = c && c.humanoid && c.humanoid.root; if (o && o.visible) { const e = o.matrixWorld.elements; add(p, e[12], e[14], e[13], 0.55); } }
  for (const f of friends()) if (f.seen && !f.dead) add(p, f.pos.x, f.pos.z, f.pos.y, 0.6);
  const list = who.slice(0, used).sort((a, b) => a.d - b.d); let k = 0; out.length = 0;
  for (let i = 0; i < list.length; i++) {
    const w = list[i]; if (i < NEAREST) { out.push({ x: w.x, z: w.z, r: w.r, s: w.s * (shadows ? 0.6 : 0.8) }); continue; }
    if (k >= MAX || !discs) continue;
    n.set(heightAt(w.x - 0.4, w.z) - heightAt(w.x + 0.4, w.z), 0.8, heightAt(w.x, w.z - 0.4) - heightAt(w.x, w.z + 0.4)).normalize();
    discs.setMatrixAt(k, mat.compose(at.set(w.x, w.h, w.z).addScaledVector(n, 0.04), q.setFromUnitVectors(up, n), size.setScalar(w.r * 1.15))); discs.geometry.attributes.aK.setX(k, w.s * (shadows ? 0.55 : 0.75)); k++;
  }
  if (discs) { discs.count = k; discs.visible = k > 0; if (k) { discs.instanceMatrix.needsUpdate = true; discs.geometry.attributes.aK.needsUpdate = true; } }
  return out;
}

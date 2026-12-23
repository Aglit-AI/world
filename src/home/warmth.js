// =============================================================================
// Aglit World — home/warmth.js
// Lamplight on the furniture of a house. Kit pieces share one material with the garden, so what stands in house i gets
// its own copy here, with its own glow; house.js turns that glow up with the room's lamps.
// =============================================================================
import * as THREE from 'three';

const copies = new Map();                                     // house number -> Map(source material -> copy)

/** The copy of a look material for things in house i: same shader, its own uEmis. Other materials come back unchanged. */
export function warmIn(i, mat) {
  const look = mat && mat.userData && mat.userData.look; if (!look || !look.u || !look.u.uEmis || mat.userData.glow) return mat;
  let byMat = copies.get(i); if (!byMat) copies.set(i, (byMat = new Map()));
  let c = byMat.get(mat); if (c) return c;
  c = mat.clone(); const u = { ...look.u, uEmis: { value: new THREE.Vector3() } }, base = mat.onBeforeCompile;
  c.userData = { look: { ...look, u }, warmOf: i };
  c.onBeforeCompile = (s, r) => { base.call(mat, s, r); s.uniforms.uEmis = u.uEmis; };
  c.customProgramCacheKey = mat.customProgramCacheKey;
  byMat.set(mat, c); return c;
}

/** Light house i's furniture by k: each copy glows in its own colour, so wood stays wood and cloth stays cloth. */
export function warmHouse(i, warm, k) {
  const byMat = copies.get(i); if (!byMat) return;
  for (const c of byMat.values()) { const l = c.userData.look.u.uLit.value; c.userData.look.u.uEmis.value.set(warm[0] * l.x * k, warm[1] * l.y * k, warm[2] * l.z * k); }
}

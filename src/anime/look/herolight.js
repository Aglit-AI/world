// =============================================================================
// Lumenreach — anime/look/herolight.js
// Ties an anime body to the light of the world: the shade colour of the hour, the sun-side rim, ink lines as wide as the world's at any
// distance, and a gentle dimming when a house, a cliff or a hill stands between the figure and the sun.
//   const l = lightFigure(root)      call once, when the finished body is in the scene
//   l.update(x, y, z, dt)            every frame it is animated
// =============================================================================
import { G, raycastTerrain, heightAt } from '../../core.js';
import { bridgeHero } from './cohesion.js';

const _r = { x: 0, z: 0, hit: false };
/** 0 = in the sun, 1 = something big stands in the way. Trunks and posts do not count. */
export function inShade(x, y, z) {
  const e = G.env, h = Math.hypot(e.sunX, e.sunZ); if (!(e.sunY > 0.06) || h < 0.05) return 0;
  if (raycastTerrain(x, y + 1.2, z, e.sunX, e.sunY, e.sunZ, 60) >= 0) return 1;
  const w = G.sys.world; if (!w || !w.resolveCircle) return 0;
  for (let i = 1; i <= 6; i++) {
    const t = i * 1.15 / h, px = x + e.sunX * t, pz = z + e.sunZ * t; if (y + 1.2 + e.sunY * t - heightAt(px, pz) > 4.6) break;
    _r.x = px; _r.z = pz; _r.hit = false; w.resolveCircle(px, pz, 0.25, _r); if (Math.hypot(_r.x - px, _r.z - pz) > 0.9) return 1;
  }
  return 0;
}
export function lightFigure(root) {
  const cast = []; root.traverse((o) => { if (o.isMesh) cast.push([o, o.castShadow]); });
  const b = bridgeHero(root); for (const [o, c] of cast) o.castShadow = c;          // eyes, brows and glows cast nothing
  let t = Math.random() * 0.2, s = 0, first = true;
  return { bridge: b, get shade() { return s; }, update(x, y, z, dt) { t -= dt; if (t <= 0) { t = 0.2; s = inShade(x, y, z); } b.update(null, s, first ? 0 : dt); first = false; } };
}

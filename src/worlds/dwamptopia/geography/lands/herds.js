// =============================================================================
// World: earth/herds.js — the animals of the far shores. They come when a player is near and leave when nobody looks (wildlife.bring).
// =============================================================================
import { G, on } from '../../../../core.js';
import { TRAILS } from './lands.js';

const NEAR = 260, GONE = 380;
export const HERDS = [
  ...TRAILS.map(({end,animal}) => ({
    x:end.x, z:end.z + 9, r:8, who:[animal,animal,animal + '+'],
  })),
  { x: 1566, z: -172, r: 12, who: ['jackadune', 'jackadune', 'jackadune', 'jackadune+'] },          // Waxwick's edge
  { x: 1600, z: -262, r: 16, who: ['kilnscale', 'kilnscale', 'kilnscale+'] },                         // Goldstep
  { x: 1530, z: -290, r: 16, who: ['fleecoil', 'fleecoil', 'fleecoil+'] },                            // under the Comb
  { x: -1556, z: -244, r: 12, who: ['mothkit', 'mothkit', 'mothkit+'] },                              // Drumleaf's edge
  { x: -1580, z: -20, r: 20, who: ['domewaddle', 'domewaddle', 'domewaddle+'] },                      // Mosswade
  { x: -1770, z: -215, r: 18, who: ['glimmerfrill', 'glimmerfrill', 'glimmerfrill', 'glimmerfrill+'] }, // the Rain Bowl
];
let t = 0;
export function init() { on('game:start', () => { for (const h of HERDS) h.here = null; }); }
export function update(dt, p) {
  if ((t -= dt) > 0) return; t = 1; const w = G.sys.wildlife; if (!w || !w.bring) return;
  for (const h of HERDS) {
    const d = Math.hypot(p.x - h.x, p.z - h.z);
    if (!h.here && d < NEAR) h.here = h.who.map((id, i) => { const a = i * 2.4, r = h.r * 0.3 * Math.sqrt(i + 0.5); return w.bring(id.replace('+', ''), h.x + Math.sin(a) * r, h.z + Math.cos(a) * r, { roam: h.r, baby: id.endsWith('+') }); }).filter(Boolean);
    else if (h.here && d > GONE) { for (const a of h.here) w.dismiss(a); h.here = null; }
  }
}

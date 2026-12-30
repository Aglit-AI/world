// =============================================================================
// fishing/friends.js - other players' lines in the water, their bites and what they pull out (wardrobe/share.js brings it).
// =============================================================================
import { G } from '../../core.js';
import * as share from '../../characters/wardrobe/share.js';
import { makeSet, rodPose, showPose, hold, letGo, elsewhere, handFish } from './gear.js';

const lines = new Map(); let faults = 0;                     // slot -> { set, h, arms, phase, t, x, y, z }
function let_go(l) { if (l.h) { letGo(l.h); if (l.h.heldArms === l.arms) delete l.h.heldArms; if (l.h.setWeaponVisible) l.h.setWeaponVisible(true); l.h = null; } }
function drop(slot, l) { let_go(l); l.set.dispose(); lines.delete(slot); }
export function update(dt, scene, splash) {
  const net = G.sys.net, live = net && net.live && net.heroes, seen = new Set();
  if (live) for (const f of net.heroes.all()) {
    const c = share.of(f).f; if (!c || !f.shown || f.dist > 70) continue; const slot = f.slot; seen.add(slot);
    try {
      let l = lines.get(slot);
      if (!l) { l = { set: makeSet(scene), h: null, arms: null, phase: 0, t: 0, x: c[1], y: c[2], z: c[3] }; l.arms = (p) => (l.phase === 4 ? showPose(p) : rodPose(p, l.phase === 3 ? Math.sin(l.t * 14) * 0.1 : 0)); lines.set(slot, l); }
      if (l.h !== f.shown) { let_go(l); l.h = f.shown; if (l.h.setWeaponVisible) l.h.setWeaponVisible(false); }
      if (l.phase !== c[0]) { l.phase = c[0]; l.t = 0; l.fish = c[0] === 4 ? handFish(c[4], 0) : null; l.set.show(c[0] < 4); if (c[0] === 2 || c[0] === 4) splash(c[1], c[2], c[3]); }
      l.t += dt; const k = Math.min(1, dt * 5); l.x += (c[1] - l.x) * k; l.y += (c[2] - l.y) * k; l.z += (c[3] - l.z) * k;
      const real = elsewhere(l.h) || (l.phase === 4 ? hold(l.h, 'catch', { things: [l.fish] }) : hold(l.h, l.phase === 3 ? 'reel' : l.phase === 1 && l.t < 1.2 ? 'cast' : 'fish'));
      if (real) { if (l.h.heldArms === l.arms) delete l.h.heldArms; } else if (!l.h.heldArms) l.h.heldArms = l.arms;
      if (l.phase === 4 && real) { l.set.catch(''); continue; }
      if (l.phase === 4) { l.set.catch(c[4], f.pos, f.yaw, l.t, 0, l.h); continue; }
      l.set.catch(''); l.set.rod(f.pos, f.yaw, l.phase === 3 ? 0.35 + Math.sin(l.t * 9) * 0.05 : 0.55, l.h);
      l.set.bob.position.set(l.x, l.y + (l.phase === 2 ? -0.14 : Math.sin(l.t * 2.2) * 0.02), l.z); l.set.line(l.phase === 3 ? 0.12 : 0.6);
    } catch (err) { if (faults++ < 3) console.error('[fishing] a friend\'s line could not be shown:', err); }
  }
  for (const [slot, l] of lines) if (!seen.has(slot)) drop(slot, l);
}

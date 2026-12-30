// =============================================================================
// gearworn.js - a forged weapon looks forged in the hero's hands, on this screen and on everybody else's.
// The hero's own weapon object (player.js) stays where it is and moves as always; the forged model is hung inside it and the
// built-in parts are hidden while it is there. Others are told only the picture: shape, wrap and three colours (wardrobe/relay.js).
// =============================================================================
import * as THREE from 'three';
import { G, weaponByUid } from '../../../core.js';
import { HERO_IDS, WEAPONS } from '../content/data.js';
import { SHAPES, WRAPS } from './gearparts.js';
import { buildModel, armOf } from './gearmodel.js';
import { outlineTree } from '../../../rendering/toon.js';
import { getSkin } from '../../../characters/vrmhero.js';
import * as share from '../../../characters/wardrobe/share.js';

const on = new WeakMap(), spinning = new Set();             // weapon object -> { key, model, hidden }
function put(h, arm) {
  const w = h && h.weapon; if (!w) return; const key = arm ? arm.join() : '', was = on.get(w.obj); if ((was ? was.key : '') === key) return;
  if (was) { w.obj.remove(was.model); spinning.delete(was.model); was.model.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const o of was.hidden) o.visible = true; on.delete(w.obj); }
  if (!arm) return;
  const [shape, wrap, tint, colour, elem] = arm, type = w.type, k = h.k || 1, reach = SHAPES[shape].reach * WRAPS[wrap].reach;
  const inner = buildModel({ type, shape, wrap, tint, colour, elem: elem === 'none' ? null : elem, reach }, { toon: true, floating: true }), model = new THREE.Group(); model.add(inner); model.name = 'forged-weapon';
  // the forge's models hang around the middle; here the hand is the origin
  if (type === 'sword') { inner.position.set(0, 0.14, 0); model.scale.setScalar(0.88 * k); }
  else if (type === 'glaive') { inner.position.set(0, 0.36, 0); model.scale.setScalar(1.08 * k); }
  else if (type === 'bow') { inner.position.set(0, 0, 0); model.rotation.y = -Math.PI / 2; model.scale.setScalar(0.924 * k); }
  else { inner.position.set(0, -0.22 * reach, 0); model.scale.setScalar(1.05 * k); spinning.add(model); }
  inner.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const hidden = w.obj.children.filter((o) => o.visible && (o.isMesh || (o.isGroup && o !== model)));
  for (const o of hidden) o.visible = false;
  w.obj.add(model); outlineTree(model, 0.006 * k); on.set(w.obj, { key, model, hidden });
}
let faults = 0;
function tick() {
  if (!G.party || !G.party.heroes) return;
  try {
    const mine = {};
    for (const id of HERO_IDS) {
      const h = G.party.heroes[id], inst = h && h.unlocked && weaponByUid(h.weapon), f = inst && WEAPONS[inst.id] && WEAPONS[inst.id].forged, arm = f ? armOf(f) : null;
      if (arm) mine[id] = arm; const sk = getSkin(id); if (sk) put(sk.h, arm);
    }
    share.put('w', mine);
    const net = G.sys.net; if (net && net.live && net.heroes) for (const f of net.heroes.all()) if (f.shown) { const a = share.of(f).w[f.shown.heroId]; put(f.shown, a && SHAPES[a[0]] && WRAPS[a[1]] ? a : null); }
    for (const m of spinning) m.rotation.y = (performance.now() / 1400) % (2 * Math.PI);
  } catch (err) { if (faults++ < 3) console.error('[gear] a forged weapon could not be shown:', err); }
}
export function init() { setInterval(tick, 200); }

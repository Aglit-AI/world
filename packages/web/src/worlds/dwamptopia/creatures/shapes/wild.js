// shapes/wild.js — being one of the wild animals (wildlife/). Their figures are built by the wildlife's own kit; limbs.js moves them.
import { flock } from '../../../../wildlife/flock.js';
import { KINDS } from '../wildlife/kinds.js';
import { makeKit, assemble } from '../wildlife/body.js';
import { limbed } from './limbs.js';

const kits = {}, GAIT = { plod: 'heavy', wade: 'trot', trot: 'trot', strut: 'strut', glide: 'slide', flit: 'flit', hop: 'hop' };
// Tint only the private avatar kit. Keep eyes, blinks and lamps at authored values.
function paintedKit(spec) {
  const kit = makeKit(spec, 1.25);
  for (const part of ['body', 'head', 'leg', 'hind', 'tail', 'wing']) {
    if (!kit[part]) continue;
    for (const mesh of [kit[part], kit[part].userData.far]) {
      if (!mesh) continue;
      const { normal, color } = mesh.attributes;
      for (let i = 0; i < color.count; i++) {
        const y = normal.getY(i);
        const sky = Math.max(0, y), shade = Math.max(0, -y);
        color.setXYZ(i,
          color.getX(i) * (1 - 0.18 * shade) + 0.045 * sky,
          color.getY(i) * (1 - 0.13 * shade) + 0.029 * sky,
          color.getZ(i) * (1 - 0.04 * shade) + 0.023 * shade + 0.012 * sky);
      }
    }
  }
  return kit;
}

export function make(kind, choice, scene) {
  let k = KINDS.find((q) => q.id === (kind.species || kind.id)); if (!k) throw new Error('no such animal: ' + kind.id);
  if (kind.species) {
    const model = flock[kind.species] || k.model;
    k = { ...k, id: kind.id, model: q => model(q, true) };
  }
  const r = assemble(k, kits[k.id] || (kits[k.id] = paintedKit(k)), false); r.root.name = 'shape:' + k.id;
  const d = limbed(kind, scene, { ...r, gait: GAIT[k.gait] || 'trot', leg: k.legsAt && k.legsAt.length ? k.legsAt[0][1] : 0.2 }), update = d.update; let blink = 2;
  d.update = (dt, st) => { update(dt, st); if (r.lids) { blink -= dt; if (blink < -0.13) blink = 2 + Math.random() * 3; r.lids.visible = blink < 0 || st.state === 'dead'; } };
  d.nativeWings = k.id === 'mothkit' || kind.species === 'mothkit';
  return d;
}

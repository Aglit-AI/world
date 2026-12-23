// shapes/wild.js — being one of the wild animals (wildlife/). Their figures are built by the wildlife's own kit; limbs.js moves them.
import { flock } from '../wildlife/flock.js';
import { KINDS } from '../wildlife/kinds.js';
import { makeKit, assemble } from '../wildlife/body.js';
import { limbed } from './limbs.js';

const kits = {}, GAIT = { plod: 'heavy', wade: 'trot', trot: 'trot', strut: 'strut', glide: 'slide', flit: 'flit', hop: 'hop' };
export function make(kind, choice, scene) {
  let k = KINDS.find((q) => q.id === (kind.species || kind.id)); if (!k) throw new Error('no such animal: ' + kind.id);
  if (kind.species) {
    const model = flock[kind.species] || k.model;
    k = { ...k, id: kind.id, model: q => model(q, true) };
  }
  const r = assemble(k, kits[k.id] || (kits[k.id] = makeKit(k, 1.25)), false); r.root.name = 'shape:' + k.id;
  const d = limbed(kind, scene, { ...r, gait: GAIT[k.gait] || 'trot', leg: k.legsAt && k.legsAt.length ? k.legsAt[0][1] : 0.2 }), update = d.update; let blink = 2;
  d.update = (dt, st) => { update(dt, st); if (r.lids) { blink -= dt; if (blink < -0.13) blink = 2 + Math.random() * 3; r.lids.visible = blink < 0 || st.state === 'dead'; } };
  d.nativeWings = k.id === 'mothkit' || kind.species === 'mothkit';
  return d;
}

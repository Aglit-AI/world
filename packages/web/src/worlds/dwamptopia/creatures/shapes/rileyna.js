// Rileyna wears a starlit coat and carries the Lumen affinity into the fighter kit.
import { C } from '../../../../core.js';
import { buildHumanoid, rearm, stowWeapon } from '../../../../characters/player.js';
import { disposeTree } from '../../../../rendering/toon.js';

const model = {
  height: 1.71, headScale: 1.06, build: 'slim', skin: '#cd916c',
  hair: { style: 'ponytail', color: '#fff3df', shade: '#bdb1e9', length: 0.85, ahoge: true },
  eyes: { color: '#1ea5a2', style: 'round', brow: 'arched' }, mouth: 'smile',
  outfit: {
    style: 'coat', top: '#393576', trim: '#ffdc81', bottom: '#252341', boots: '#332644',
    gloves: '#553969', accent: '#64f7e1', skirt: true,
    cape: { color: '#50439e', inner: '#41ccc3', length: 0.76 },
  },
  extras: ['starPin', 'pauldron'],
  weapon: { type: 'sword', a: '#fff9ed', b: '#ffcf68', glow: '#75ffea' },
};

function motion(st) {
  if (st.act) return st.act.name;
  switch (st.state) {
    case 'ride': return 'ride';
    case 'dead': return 'death';
    case 'hitstun': return 'hit';
    case 'air': return st.vy > 0 ? 'jump' : 'fall';
    case 'climb': case 'dash': case 'swim': case 'glide': case 'plunge': return st.state;
    default: return st.speed > 6 ? 'sprint' : st.speed > 2.7 ? 'run' : st.speed > 0.15 ? 'walk' : 'idle';
  }
}

export function make(kind, choice, scene) {
  // The avatar supplies feather wings during flight.
  const h = buildHumanoid(model, { kite: false });
  const root = h.root;
  scene.add(root);
  let last = null;
  return {
    root, tall: model.height,
    update(dt, st) {
      h.parryPose = st.parryPose;
      if (st.parryPose) h.guardT = 0.08;
      h.rideH = st.rideH ?? null;
      root.position.set(st.x, st.y - (h.rideH ?? 0), st.z);
      root.rotation.set(0, st.yaw, 0, 'YXZ');
      if (st.weapon && h.wtype !== st.weapon) rearm(h, st.weapon);
      const a = st.act, name = st.bench ? 'sit' : motion(st);
      stowWeapon(h, !a && !st.fight);
      h.setAnim(name, a ? { dur: a.dur, restart: a !== last } : undefined);
      last = a;
      h.update(dt, Math.min(1, (name === 'climb' ? st.climb : st.speed) / C.SPRINT_SPEED));
    },
    dispose() {
      root.removeFromParent();
      h.releaseAppearance();
      disposeTree(h.rig);
    },
  };
}

// One independently animated follower. The outer transform belongs to the mount
// controller so neither a local character nor a remote rider gets reparented.
import * as THREE from 'three';
import { HEROES } from '../data.js';
import { KIND } from '../shapes/kinds.js';
import { makeAvatar } from '../shapes/avatar.js';
import { makeFigure, dropFigure } from '../net/figure.js';
import { buildCatHorse } from './model.js';
import { buildBuffalo } from './buffalo.js';

export function buildMount(look) {
  const id = look.form;
  if (!id) return buildCatHorse(look);
  if (id === 'winged_buffalo') return buildBuffalo(look);
  const root = new THREE.Group(), kind = KIND[id], def = kind || HEROES[id];
  const avatar = kind && makeAvatar({ s: id }, root);
  const hero = !kind && makeFigure(id);
  if (hero) root.add(hero.root);
  else { avatar.st.floor = 0; avatar.st.step = () => {}; }
  const height = kind?.npc || hero ? 1.78 : 1.48;
  let level = 0, elapsed = 0;
  return {
    root, look: { ...look, size: 1, name: def.name }, seatY: height * (kind?.npc || hero ? 0.86 : 0.89),
    setDetail(n) { level = n; },
    tick(dt, st) {
      elapsed += dt;
      if (level && elapsed < (level === 1 ? 1 / 24 : 1 / 12)) return;
      dt = Math.min(elapsed, 0.12); elapsed = 0;
      const tall = avatar ? avatar.tall : def.model.height;
      root.scale.setScalar((st.riding ? height : Math.min(1.22, tall)) / tall);
      if (avatar) {
        avatar.show(true);
        const a = avatar.st;
        a.speed = st.speed; a.vy = st.vy; a.state = st.air ? 'air' : 'ground';
        avatar.update(dt);
      } else {
        hero.setAnim(st.air ? 'jump' : st.speed > 3 ? 'run' : st.speed > 0.4 ? 'walk' : 'idle');
        hero.update(dt, Math.min(1, st.speed / 7));
      }
    },
    dispose() { root.removeFromParent(); if (avatar) avatar.dispose(); else dropFigure(hero); },
  };
}

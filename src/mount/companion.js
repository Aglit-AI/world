// One independently animated follower. The outer transform belongs to the mount
// controller so neither a local character nor a remote rider gets reparented.
import * as THREE from 'three';
import { HEROES } from '../data.js';
import { G } from '../core.js';
import { titles } from '../title-data.js';
import { cleanLook } from './look.js';
import { makeFigure, dropFigure } from '../net/figure.js';
import { buildCatHorse } from './model.js';
import { BASE, makeBike } from '../riders/bike.js';
import { seatFor, sitOn } from '../riders/pose.js';
import { buildBuffalo } from './buffalo.js';

// The server separately validates the full wire format in relay.js.
// Only create a model when this destination has registered its definition.
export function companion(id) {
  if (G.sys.real || !G.sys.shapes || typeof id !== 'string') return;
  const { KIND } = G.sys.shapes;
  if (Object.hasOwn(KIND, id)) return KIND[id];
  if (Object.hasOwn(HEROES, id)) return HEROES[id];
}
export function mountLook(raw, form = raw?.form) {
  const look = cleanLook(raw);
  if (titles.has(raw?.rank)) look.rank = raw.rank;
  if (form === 'bike' || form === 'winged_buffalo' || companion(form)) look.form = form;
  return look;
}

export function buildMount(look) {
  const id = look.form;
  if (id === 'bike') return bicycle(look);
  if (!id) return buildCatHorse(look);
  if (id === 'winged_buffalo') return buildBuffalo(look);
  const def = companion(id);
  if (!def) return buildCatHorse(cleanLook(look));
  const root = new THREE.Group(), kind = G.sys.shapes.KIND[id];
  const avatar = kind && G.sys.shapes.makeAvatar({ s: id }, root);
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

function bicycle(look) {
  const root = new THREE.Group();
  let bike = makeBike(), body = null, pose = null, foot = 0;
  root.add(bike.root);
  // The pose works in hero space. Transform its targets with the frame on slopes.
  const targets = {
    at: Object.fromEntries(Object.keys(bike.at).map(key => [key, new THREE.Vector3()])),
    get phase() { return bike.phase; },
    pedal(side, out) { return bike.pedal(side, out).applyMatrix4(bike.root.matrix); },
  };
  function align(pitch, lift) {
    bike.root.rotation.x = pitch;
    bike.root.position.y = lift;
    bike.root.updateMatrix();
    for (const key in targets.at) {
      const v = targets.at[key].copy(bike.at[key]);
      if (key === 'inL' || key === 'inR') v.applyQuaternion(bike.root.quaternion);
      else v.applyMatrix4(bike.root.matrix);
    }
  }
  align(0, 0);
  function rider(h) {
    const next = h?.skin?.rest ? h : null;
    if (next === body) return;
    pose?.off();
    pose = null;
    body = next;
    if (!body) return;
    const seat = Math.max(0.62, Math.min(1.2, seatFor(body)));
    if (Math.abs(seat - bike.at.seat.y) > 0.01) {
      bike.dispose();
      bike = makeBike({ seat });
      root.add(bike.root);
    }
    align(0, 0);
    pose = sitOn(body, targets);
  }
  return {
    root, rider, look: { ...look, name: 'Bicycle', size: 1 },
    get seatY() { return bike.at.seat.y; },
    setDetail() {},
    ground(support) {
      const { x, y, z } = root.position, yaw = root.rotation.y;
      const dx = Math.sin(yaw) * BASE / 2, dz = Math.cos(yaw) * BASE / 2;
      const front = support(x + dx, z + dz, y), rear = support(x - dx, z - dz, y);
      // Ignore cliffs and nearby ledges outside the wheelbase.
      if (Math.max(Math.abs(front - y), Math.abs(rear - y)) > 0.48) return align(0, 0);
      align(Math.atan2(rear - front, BASE), (front + rear) / 2 - y);
    },
    tick(dt, st) {
      const moving = st.speed > 0.1;
      foot += ((moving ? 0 : 1) - foot) * Math.min(1, dt * 8);
      pose?.set({ foot, effort: Math.min(1, st.speed / 10) });
      bike.tick(dt, { go: st.speed * dt, stand: !moving && !st.riding ? 1 : 0 });
    },
    dispose() { rider(null); bike.dispose(); root.removeFromParent(); },
  };
}

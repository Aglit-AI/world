// A miniature wears only the boss's model. No enemy AI, arena effects or boss damage.
import * as THREE from 'three';
import { takeFigure, putFigure } from '../enemies.js';
import { wyndlass, warden } from '../worldboss/figures.js';
import { build as sebowl } from '../worldboss/sebowl/body.js';
import * as tree from '../worldboss/treelliot/body.js';
import { build as bell } from '../worldboss/bellbody.js';
import { ground } from '../worldboss/arena.js';
import { limbed } from './limbs.js';

export function make(kind, choice, scene) {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  let rig, model, pose;
  switch (kind.id) {
    case 'wyndlass': model = wyndlass(); break;
    case 'umbral_warden': model = warden(); break;
    case 'treelliot': {
      const r = tree.build(body);
      const state = { stage: 1, phase: 'rest', clock: 1, t: 1, x: 0, z: 0, stance: 0, yaw: 0, flash: 0, speed: 0, seq: 0, hit: 0 };
      const e = { y: ground(0, 0), hitFlash: 0 };
      pose = (dt, st) => {
        state.clock += dt;
        state.t += dt;
        state.flash = st.act ? Math.sin(st.act.p * Math.PI) : 0;
        tree.pose(r, state, e, dt);
        r.root.position.y = 0;
      };
      pose(0.24, {});
      model = { root: r.root };
      break;
    }
    case 'bellmother': {
      const r = bell(body);
      r.near = false; // the long chains are fixed to the arena
      r.show(true);
      const arms = { heart: 0, r1: 0, r2: 0, p1: 0, p2: 0, h1: 0, h2: 0 };
      const look = { t: 1, stage: 1, color: '#ffdc98', heartK: 0.8, quiet: 1, blink: 0, spin: 0.18,
        pulse: 0, flash: 0, swing: 0, tip: 0, droop: 0, jig: 0.1 };
      pose = (dt, st) => {
        look.t += dt;
        look.blink = look.t % 4 < 0.13 ? 0.9 : 0;
        look.pulse = Math.sin(look.t * 3) * 0.4 + 0.5;
        look.swing = Math.sin(look.t * 2) * 0.25;
        arms.heart = arms.r1 = arms.r2 = st.act ? Math.sin(st.act.p * Math.PI) : 0;
        r.pose(arms, look, dt);
      };
      model = { root: r.root };
      break;
    }
    case 'sebowl':
      model = sebowl(body);
      model.body.position.y = 2.5;
      model.stars.visible = false;
      break;
    default:
      rig = takeFigure(kind.id);
      rig.outer.position.set(0, 0, 0);
      rig.outer.rotation.set(0, 0, 0);
      model = { root: rig.outer };
  }
  model.root.visible = true;
  body.add(model.root);
  const fig = limbed(kind, scene, {
    root, body, head: model.head, legs: model.legs, tail: model.tail, gait: kind.gait,
    leg: 0.45 / kind.scale,
    free() { if (rig) putFigure(rig); },
  });
  if (pose) {
    const move = fig.update;
    fig.update = (dt, st) => { move(dt, st); pose(Math.min(dt, 0.06), st); };
  }
  return fig;
}

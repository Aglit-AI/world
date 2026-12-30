// A miniature wears only the boss's model. No enemy AI, arena effects or boss damage.
import * as THREE from 'three';
import { BOSSES } from '../../content/data.js';
import { takeFigure, poseFigure, putFigure } from '../enemies.js';
import { wyndlass, warden } from '../../battles/worldboss/figures.js';
import { build as sebowl } from '../../battles/worldboss/sebowl/body.js';
import * as tree from '../../battles/worldboss/treelliot/body.js';
import { toonMat, addOutline } from '../../../../rendering/toon.js';
import { build as bell, henGeo } from '../../battles/worldboss/bellbody.js';
import { ground } from '../../battles/worldboss/arena.js';
import { limbed } from './limbs.js';

export function make(kind, choice, scene) {
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  let rig, model, pose, time = 0, run = 0;
  const strength = a => a ? a.u * (1 - a.v) ** 2 : 0;
  switch (kind.id) {
    case 'wyndlass':
      model = wyndlass();
      pose = (dt, st) => {
        const breath = Math.sin(time * 2.4) * 0.035 + strength(st.act) * 0.17;
        model.lungs.scale.set(1 + breath, 1 + breath, 1);
        model.eye.scale.y = time % 4.3 < 0.13 ? 0.12 : 1;
      };
      break;
    case 'umbral_warden':
      model = warden();
      pose = (dt, st) => {
        const strike = strength(st.act);
        model.halo.rotation.y += dt * (0.5 + run + 3 * strike);
        for (let i = 0; i < model.hands.length; i++) {
          const hand = model.hands[i], side = i ? 1 : -1;
          hand.position.y = 2.1 + Math.sin(time * 2.4 + side) * 0.12 + 0.7 * strike;
          hand.position.z = 0.45 - run * 0.4 + strike;
          hand.rotation.z = side * (0.18 + 0.55 * strike);
        }
      };
      break;
    case 'treelliot': {
      const r = tree.build(body);
      const state = { stage: 1, phase: 'rest', clock: 1, t: 1, x: 0, z: 0, stance: 0, yaw: 0, flash: 0, speed: 0, seq: 0, hit: 0 };
      const e = { y: ground(0, 0), hitFlash: 0 };
      pose = (dt, st) => {
        state.clock += dt;
        state.t += dt;
        state.stance = Math.max(run, strength(st.act));
        state.flash = strength(st.act);
        tree.pose(r, state, e, dt);
        r.root.position.y = 0;
      };
      pose(0.24, {});
      model = { root: r.root };
      break;
    }
    case 'choirhen': {
      const bird = new THREE.Mesh(henGeo(), toonMat('#ffffff', { vertexColors: true }));
      addOutline(bird, 0.017);
      bird.castShadow = true;
      model = { root: bird };
      pose = (dt, st) => {
        bird.rotation.x = 0.055 * Math.sin(time * 4) + 0.45 * strength(st.act);
        bird.rotation.z = run * 0.16 * Math.sin(time * 13);
      };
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
      pose = (dt, st) => {
        const strike = strength(st.act);
        model.spin.rotation.x = -0.16 + Math.sin(time * 6) * 0.12 * run + 0.34 * strike;
        model.spin.rotation.z = Math.sin(time * 3) * 0.08 - st.turn * 0.035;
        model.look(time % 3.7 < 0.12 ? 0.1 : 1, strike, 0);
        model.say(0.1 + 0.6 * strike, 0);
      };
      break;
    default: {
      rig = takeFigure(kind.id);
      const phase = { t: 0, ph: 0, mv: 0, dorm: 0, intro: 0, act: 0, bloom: 0, sg: 0, reach: 0 };
      // The boss pose solver tracks position and health deltas on its actor.
      // Keep these local so moving the miniature never shakes the arena camera.
      const def = BOSSES[kind.id];
      const actor = { def, boss: true, x: 0, y: 0, z: 0, yaw: 0, height: def.height, radius: def.radius,
        state: 'idle', stateT: 0, hp: 1, maxHp: 1, hitFlash: 0, _phase: 0 };
      pose = (dt, st) => {
        actor.stateT = phase.t = time; phase.mv = run; phase.ph += dt * (5 + 7 * run);
        phase.bloom = strength(st.act);
        phase.kind = !st.act ? '' : st.act.name === 'call' ? 'nova' : 'melee';
        const k = strength(st.act);
        phase.wu = k * (1 - (st.act?.u || 0)) * 3;
        phase.st = k * (st.act?.u || 0);
        poseFigure(rig, actor, phase);
      };
      rig.outer.position.set(0, 0, 0);
      rig.outer.rotation.set(0, 0, 0);
      model = { root: rig.outer };
    }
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
    fig.update = (dt, st) => {
      move(dt, st);
      dt = Math.min(dt, 0.06);
      time += dt;
      run += (Math.min(1, st.speed / 6) - run) * (1 - Math.exp(-9 * dt));
      pose(dt, st);
    };
  }
  return fig;
}

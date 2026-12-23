// Player-controlled copies use the camp and highland rigs without an enemy entity.
import * as THREE from 'three';
import { ENEMIES } from '../data.js';
import { takeFigure, poseFigure, putFigure } from '../enemies.js';
import { BODY } from '../monsters/heights/look.js';
import { KINDS as HEIGHTS } from '../monsters/heights/kinds.js';
import { limbed } from './limbs.js';

function camp(kind) {
  const def = ENEMIES[kind.ref], rig = takeFigure(def.id);
  const actor = { id: -1, def, height: def.height, elite: def.elite, hp: 1, maxHp: 1, hitFlash: 0,
    x: 0, y: 0, z: 0, yaw: 0, shield: def.model.kind === 'shellback' ? { hp: 1 } : null };
  const phase = { t: 1, ph: 0, mv: 0, wu: 0, st: 0, act: 0, kind: '', sg: 0, sink: 0, pop: 0, dorm: 0, intro: 0, bloom: 0, reach: 0 };
  rig.outer.position.set(0, kind.hover / kind.scale, 0);
  rig.outer.rotation.set(0, 0, 0);
  rig.feel = null;
  return {
    root: rig.outer,
    pose(dt, st) {
      const a = st.act;
      phase.t += dt;
      phase.mv = Math.min(1, st.speed / 5);
      phase.ph += dt * (5 + 7 * phase.mv);
      phase.kind = !a ? '' : a.name === 'charge' ? 'lunge' : a.name === 'stamp' ? 'slam' : 'melee';
      phase.wu = a && !a.v ? a.u : 0;
      phase.st = a?.v ? 1 - a.v : 0;
      phase.act = a?.v || 0;
      phase.sg = st.state === 'hitstun' ? 1 : 0;
      actor.aggro = st.fight || !!a;
      poseFigure(rig, actor, phase);
    },
    free() { rig.feel = null; putFigure(rig); },
  };
}

function highland(kind) {
  const def = HEIGHTS[kind.ref], rig = BODY[kind.ref]();
  const p = { b: 1, hop: 0, warn: false, sleep: false, dead: 0, stun: 0, hit: 0, broke: false, ouch: 0,
    up: kind.hover / kind.scale, fall: def.fall || 1.7, look: 0, vx: 0, far: 4, calm: true };
  rig.air.position.y = p.up;
  const moves = Object.keys(def.moves);
  return {
    root: rig.root,
    pose(dt, st) {
      const a = st.act;
      p.b += dt;
      p.run = Math.min(1, st.speed / 5);
      p.hop += dt * 10 * p.run;
      p.vz = st.speed;
      p.turn = st.turn;
      p.mv = a ? moves[a.name === 'charge' ? moves.length - 1 : 0] : null;
      p.ph = !a ? 'calm' : !a.v ? 'windup' : a.v < 0.5 ? 'active' : 'recover';
      p.w = p.ph === 'windup' ? a.u : 0;
      p.a = p.ph === 'active' ? a.v * 2 : 0;
      p.r = p.ph === 'recover' ? a.v * 2 - 1 : 0;
      rig.pose(p, dt);
    },
  };
}

export function make(kind, choice, scene) {
  const root = new THREE.Group(), body = new THREE.Group();
  const model = ENEMIES[kind.ref] ? camp(kind) : highland(kind);
  body.add(model.root);
  root.add(body);
  const fig = limbed(kind, scene, { root, body, free: model.free, gait: kind.hover ? 'flit' : 'trot', leg: 0.5 / kind.scale });
  const move = fig.update;
  fig.update = (dt, st) => { move(dt, st); model.pose(dt, st); };
  return fig;
}

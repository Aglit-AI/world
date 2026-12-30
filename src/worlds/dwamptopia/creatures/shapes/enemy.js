// Player-controlled copies use the camp and highland rigs without an enemy entity.
import * as THREE from 'three';
import { ENEMIES } from '../../content/data.js';
import { takeFigure, poseFigure, putFigure } from '../enemies.js';
import { BODY } from '../monsters/heights/look.js';
import { KINDS as HEIGHTS } from '../monsters/heights/kinds.js';
import { limbed } from './limbs.js';

// Match each attack to the native rig once. Avoid triggering a second full-body
// spin on top of the rotation supplied by limbs.js.
function attacks(def) {
  const moves = def.moves ? Object.keys(def.moves) : def.attacks.map(a => a.kind);
  const type = id => def.moves ? def.moves[id].kind : id;
  const find = (...types) => {
    for (const wanted of types) for (const id of moves) if (type(id) === wanted) return id;
    return moves[0];
  };
  const hit = find('melee', 'lunge', 'slam', 'shoot', 'swoop');
  return { butt: hit, kick: find('melee', 'lunge', 'slam'), stamp: find('slam', 'ring', 'nova', 'melee'),
    spin: find('melee', 'explode', 'nova', 'ring', 'slam'), charge: find('lunge', 'swoop', 'melee', 'slam'),
    call: find('beam', 'summon', 'nova', 'rain', 'explode', 'shoot', 'ring') };
}
const ease = x => x * x * (3 - 2 * x);
function gait(current, st, dt) {
  const grounded = st.state === 'ground' || st.state === 'action';
  const speed = grounded ? Math.min(1, st.speed / 5) : 0;
  const target = st.act && st.act.name !== 'charge' ? speed * 0.35 : speed;
  return current + (target - current) * (1 - Math.exp(-12 * dt));
}

function camp(kind) {
  const def = ENEMIES[kind.ref], rig = takeFigure(def.id), moves = attacks(def);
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
      phase.mv = gait(phase.mv, st, dt);
      phase.ph += dt * (5 + 7 * phase.mv);
      phase.kind = a ? moves[a.name] || 'melee' : '';
      // Load into the blow, accelerate through contact, then settle for the next swing.
      phase.wu = a ? ease(a.u) * (1 - ease(Math.min(1, a.v * 8))) : 0;
      phase.st = a ? ease(Math.max(0, (a.u - 0.8) * 5)) * (1 - ease(Math.min(1, a.v * 1.7))) : 0;
      phase.act = a && a.v < 0.42 ? a.v / 0.42 : 0;
      phase.sg += ((st.state === 'hitstun' ? 1 : 0) - phase.sg) * (1 - Math.exp(-16 * dt));
      actor.aggro = st.fight || !!a;
      poseFigure(rig, actor, phase);
    },
    free() { rig.feel = null; putFigure(rig); },
  };
}

function highland(kind) {
  const def = HEIGHTS[kind.ref], rig = BODY[kind.ref]();
  const p = { b: 1, hop: 0, run: 0, warn: false, sleep: false, dead: 0, stun: 0, hit: 0, broke: false, ouch: 0,
    up: kind.hover / kind.scale, fall: def.fall || 1.7, look: 0, vx: 0, far: 4, calm: true };
  rig.air.position.y = p.up;
  const moves = attacks(def);
  return {
    root: rig.root,
    pose(dt, st) {
      const a = st.act;
      p.b += dt;
      p.run = gait(p.run, st, dt);
      p.hop += dt * 10 * p.run;
      p.vz = st.speed;
      p.turn = st.turn;
      p.look = Math.max(-1, Math.min(1, st.turn * 0.14));
      p.mv = a ? moves[a.name] : null;
      p.ph = !a ? 'calm' : !a.v ? 'windup' : a.v < 0.5 ? 'active' : 'recover';
      p.w = p.ph === 'windup' ? ease(a.u) : 0;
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
  const fig = limbed(kind, scene, { root, body, free: model.free, nativeGait: true, gait: kind.hover ? 'flit' : 'trot', leg: 0.5 / kind.scale });
  const move = fig.update;
  fig.update = (dt, st) => { move(dt, st); model.pose(dt, st); };
  return fig;
}

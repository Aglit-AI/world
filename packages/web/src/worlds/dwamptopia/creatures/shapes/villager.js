// Playable copies. The quest actor, its dialogue, and its schedule stay in the world.
import { specialBody } from '../../../../characters/roadfriends.js';
import { Group } from 'three';
import { LOOKS, modelOf } from '../../../../characters/folk/looks.js';
import { MODEL as runner } from '../../settlements/carshiv/look.js';
import { MODEL as healer, dress } from '../../settlements/healer/look.js';
import { buildFigure as buildLantern } from '../../settlements/mikelex/figure.js';
import { RIDER_FOLK } from '../../settlements/folk/riders.js';
import { makeBike, BASE } from '../../settlements/riders/bike.js';
import { seatFor, sitOn } from '../../settlements/riders/pose.js';
import { G, C, heightAt } from '../../../../core.js';
import { HEROES, NPCS } from '../../content/data.js';
import { disposeTree } from '../../../../rendering/toon.js';
import { releaseStand } from '../../../../characters/line/stand.js';
import { drop } from '../../../../characters/line/line.js';
import { buildHumanoid, buildVillager, stowWeapon, rearm } from '../../../../characters/player.js';

const TAU = 2 * Math.PI;
function snail(kind, scene) {
  const root = G.sys.world.makeProp('packSnail');
  scene.add(root);
  let t = 0;
  return {
    root, tall: kind.tall,
    update(dt, st) {
      t += dt;
      const a = st.act, stride = Math.min(1, st.speed / 5), pulse = Math.sin(t * 12) * stride;
      const lift = a ? Math.sin(Math.PI * a.p) : 0, spin = a?.name === 'spin' ? TAU * a.p : 0;
      const rush = a && a.name !== 'spin' ? Math.sin(Math.PI * a.u / 2) * (1 - a.v) : 0;
      const reach = rush * (a?.name === 'charge' ? 0.72 : 0.34);
      root.position.set(st.x + Math.sin(st.yaw) * reach, st.y + 0.045 + lift * 0.2, st.z + Math.cos(st.yaw) * reach);
      root.rotation.set(0.19 * rush, st.yaw + spin, st.state === 'dead' ? 1.5 : -st.turn * 0.025 + pulse * 0.04, 'YXZ');
      root.scale.set(kind.scale, kind.scale * (1 - 0.06 * pulse - 0.16 * rush), kind.scale * (1 + pulse * 0.09 + rush * 0.24));
      root.userData.tick(dt, t * 2);
    },
    dispose() { root.removeFromParent(); }, // scenery geometry is shared
  };
}

// The seat solver uses the same skeleton and pedal positions as the town riders.
function bicycle(h, group, spec) {
  let bike, seat, foot = 1, lean = 0, steer = 0, pitch = 0, arms;
  function dismount() {
    if (!seat) return;
    seat.off(); seat = null; h.heldArms = arms; bike.root.visible = false;
  }
  return {
    update(dt, st) {
      if (!h.skin || st.act || st.fight || st.state !== 'ground') { dismount(); return false; }
      if (!bike) {
        bike = makeBike({ ...spec, seat: Math.min(1.2, Math.max(0.62, seatFor(h))) });
        group.add(bike.root);
      }
      if (!seat) {
        arms = h.heldArms; h.heldArms = () => {};
        seat = sitOn(h, bike);
        bike.root.visible = true;
      }
      const dx = Math.sin(st.yaw) * BASE / 2, dz = Math.cos(st.yaw) * BASE / 2;
      const front = heightAt(st.x + dx, st.z + dz), rear = heightAt(st.x - dx, st.z - dz);
      const k = 1 - Math.exp(-9 * dt);
      pitch += (-Math.atan2(front - rear, BASE) - pitch) * k;
      foot += ((st.speed < 0.25 ? 1 : 0) - foot) * k;
      steer += (Math.max(-0.5, Math.min(0.5, st.turn * 0.14)) - steer) * k;
      lean += (foot * 0.1 + steer * Math.min(0.68, st.speed * 0.13) - lean) * k;
      bike.tick(dt, { go: st.speed * dt, steer, lamp: st.night });
      seat.set({ foot, lean, look: steer, effort: Math.min(1, Math.max(0, -pitch * 4)) });
      h.root.rotation.set(pitch, st.yaw, -lean, 'YXZ');
      bike.root.position.copy(h.root.position);
      bike.root.rotation.copy(h.root.rotation);
      return true;
    },
    dispose() { dismount(); bike?.dispose(); },
  };
}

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

// Felele carries a longbow even in the portrait booth, before the village loads.
const archer = HEROES.niv.model;
const felele = {
  ...archer, height: 1.72, skin: '#bc805d',
  hair: { ...archer.hair, style: 'ponytail', color: '#24283e', shade: '#111427' },
  eyes: { ...archer.eyes, color: '#ffbd4a', brow: 'arched' },
  outfit: { ...archer.outfit, top: '#185358', trim: '#edac49', bottom: '#162b3c', gloves: '#422b31',
    cape: { color: '#113c3d', inner: '#df792c', length: 0.75 }, skirt: false },
  extras: ['hood', 'satchel'],
  weapon: { type: 'bow', a: '#542e25', b: '#ffc85a', glow: '#84ffdf' },
};

export function make(kind, choice, scene, { portrait = false } = {}) {
  if (kind.id === 'brianton') return snail(kind, scene);
  const id = kind.id.slice(4), lantern = id === 'mikelex';
  // The title can be visible before the town has registered its schedules.
  if (id === 'jichen' && !NPCS[id]) dress();
  const model = id === 'felele' ? felele : NPCS[id]?.model || (LOOKS[id] ? modelOf(id) : id === 'carshiv' ? runner :
    id === 'jichen' ? healer : lantern ? { height: 1.6 } : null);
  if (!model) throw new Error('Missing villager ' + id);
  // The photo booth uses the quick, colour-matched body. Only the selected
  // villager needs to queue the costume, hair and high-detail face.
  const armed = (m) => buildHumanoid({ ...m, weapon: HEROES.sorrel.model.weapon });
  const h = model === felele ? buildHumanoid(model) : lantern ? buildLantern() : portrait && !specialBody(id) ? buildHumanoid(model, { npc: true }) : buildVillager(id, model, armed);
  const root = h.root;
  const group = new Group();
  group.add(root); scene.add(group);
  const rider = !portrait && RIDER_FOLK.find(r => r.id === id);
  const cycle = rider ? bicycle(h, group, rider.ride.bike) : null;
  if (!lantern) { h.setAnim('idle'); h.blendT = h.blendDur; }
  if (h.wants) {
    h.playable = true;
    h.order = () => root.parent ? -100 : null;
    h.wants();
  }
  let last = null;
  return {
    root: group, wingMount: root, tall: model.height || kind.tall,
    update(dt, st) {
      const a = st.act;
      // poseRide lifts the hips relative to the world floor. Non-human rigs
      // already stand at saddle height and have no humanoid hip solver.
      h.parryPose = st.parryPose;
      if (st.parryPose) h.guardT = 0.08;
      h.rideH = st.rideH ?? null;
      const seated = h.rideH !== null && !lantern && !specialBody(id);
      // poseSit adds the hip offset in rig space. Convert only the cushion
      // elevation so shorter villagers sit on the same world-space surface.
      h.seatH = seated && st.trainSeatH != null ? st.trainSeatH / root.scale.y : null;
      root.position.set(st.x, seated ? st.y - h.rideH : st.y, st.z);
      root.rotation.set(0, st.yaw, 0, 'YXZ');
      const riding = cycle && cycle.update(dt, st);
      const name = st.bench && seated ? 'sit' : riding || (st.state === 'ride' && !seated) ? 'idle' : motion(st);
      if (lantern) {
        h.speed = st.speed;
        if (a) {
          const spin = a.name === 'ult' || a.name === 'charged';
          root.rotation.y += spin ? a.p * TAU : 0;
          root.rotation.x = Math.sin(a.p * Math.PI) * 0.32;
          root.position.y += Math.sin(a.p * Math.PI) * (spin ? 0.46 : 0.12);
        }
        h.setAnim(a ? 'wave' : name === 'sprint' ? 'run' : name);
      } else {
        if (h.weapon) {
          if (st.weapon && h.wtype !== st.weapon) rearm(h, st.weapon);
          stowWeapon(h, !a && !st.fight);
        }
        h.setAnim(name, a ? { dur: a.dur, restart: a !== last } : undefined);
      }
      last = a;
      h.update(dt, Math.min(1, (name === 'climb' ? st.climb : st.speed) / C.SPRINT_SPEED));
    },
    dispose() {
      root.removeFromParent();
      group.removeFromParent(); cycle?.dispose();
      drop(h);
      releaseStand(h);
      h.releaseAppearance?.();
      h.skin?.releaseBaked?.();
      h.skin?.dispose?.();
      h.dispose?.();
      if (!lantern) disposeTree(h.rig);
    },
  };
}

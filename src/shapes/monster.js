import { dressBoss } from '../monsters/mantles.js';
// shapes/monster.js — being one of the wild monsters (monsters/). Their figures come from monsters/look.js; limbs.js moves them.
import * as THREE from 'three';
import { build } from '../monsters/look.js';
import { limbed } from './limbs.js';

export function make(kind, choice, scene) {
  const r = dressBoss(build(kind.base || kind.id), kind.id), lamp = r.tellMat, base = lamp ? lamp.emissiveIntensity : 0; r.root.name = 'shape:' + kind.id; r.root.traverse((o) => { if (o.isMesh && !o.userData.isOutline) o.castShadow = true; });
  const trunk = new THREE.Group(), legs = r.legs || []; for (const o of [...r.root.children]) if (!legs.includes(o)) trunk.add(o); r.root.add(trunk);          // all but the legs tips and bobs as one
  const d = limbed(kind, scene, { ...r, body: trunk, gait: kind.gait || 'trot', leg: r.legs && r.legs.length ? r.legs[0].position.y : 0.5 }), update = d.update;
  let clock=0;
  d.update = (dt, st) => { update(dt, st);
    if (r.mantlePose) r.mantlePose(dt,clock+=dt,st.act ? Math.sin(Math.PI*st.act.u) : 0,st.fight?1:0,0,st.state==='dead');
    if (r.creatorPose) {
      const flying=st.state==='fly'||st.state==='glide';
      r.creatorPose({dt,time:clock+=dt,phase:flying?2:0,armored:flying,down:st.state==='dead',windup:0});
      if (!flying) for (const arm of r.arms) arm.rotation.x-=st.act?1.4*Math.sin(Math.PI*st.act.u):0;
    }
    if (r.dragonPose) r.dragonPose({dt,time:clock+=dt,phase:st.fight?1:0,down:st.state==='dead',windup:st.act ? Math.sin(Math.PI*st.act.u) : 0});
    if (r.bat) {
      const a = st.act, lift = a ? Math.sin(Math.PI * Math.min(1, a.u)) : 0;
      r.arms[0].rotation.x = -0.12 - 1.6 * lift;
      r.bat.rotation.x = -0.58 - 0.85 * lift;
      r.arms[1].rotation.x = -0.15 + 0.32 * Math.sin(r.legs[0].rotation.x);
    }
    if (lamp) lamp.emissiveIntensity = base + (st.act ? (st.act.v > 0 ? 1 - st.act.v : st.act.u) * 1.4 : 0); };       // the part that warns glows with every blow
  return d;
}

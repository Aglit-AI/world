// Use the same articulated figure for a road encounter, a portrait and a player.
import * as THREE from 'three';
import { toonMat, outlineTree } from '../rendering/toon.js';

export const specialBody = id => id === 'magda_thole' || id === 'rook_dannick';

export function roadFigure(id) {
  const bear = id === 'magda_thole';
  const group = (parent, x, y, z) => {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g;
  };
  const root = new THREE.Group(), rig = group(root, 0, 0, 0);
  const coat = bear ? '#9d503b' : '#925430', light = bear ? '#f3c489' : '#e9aa5d';
  const ink = '#341e30', green = bear ? '#215766' : '#397653', gold = '#ffca65';
  const mesh = (p, geo, color, x,y,z) => {
    const m = new THREE.Mesh(geo, toonMat(color)); p.add(m); m.position.set(x,y,z); m.castShadow = true; return m;
  };
  function oval(p, c, x,y,z, w,h=w,d=w) {
    const m = mesh(p, new THREE.SphereGeometry(1, 20, 14), c, x,y,z); m.scale.set(w,h,d); return m;
  }
  const log = (p,c,x,y,z,r,h) => mesh(p, new THREE.CylinderGeometry(r,r*1.08,h,16), c,x,y,z);
  const body = group(rig,0,0.73,0), head = group(body,0,0.56,0.02);
  const legs = [], arms = [], eyes = [];
  if (bear) {
    oval(body,coat,0,0,0,0.41,0.49,0.34);
    oval(body,light,0,-0.035,0.179,0.29,0.37,0.19);
    oval(head,coat,0,0,0,0.465,0.405,0.4);
    oval(head,light,0,-0.083,0.329,0.207,0.154,0.125);
    oval(head,ink,0,-0.035,0.447,0.078,0.047,0.04);
    // A lighthouse keeper's cap, brass badge and rain scarf.
    log(head,green,0,0.36,0,0.257,0.115);
    oval(head,green,0,0.309,0.163,0.276,0.028,0.237);
    oval(head,gold,0,0.374,0.25,0.044,0.044,0.018);
  } else {
    log(body,coat,0,0,0,0.245,0.6);
    log(head,light,0,0,0,0.327,0.52);
    log(head,coat,0,0.227,0,0.335,0.101);
    log(head,'#f0bd7c',0,0.282,0,0.286,0.015);
    for (const r of [0.085,0.15,0.222]) {
      mesh(head,new THREE.TorusGeometry(r,0.007,6,28),coat,0,0.294,0).rotation.x=Math.PI/2;
    }
    const shoot = log(head,coat,0.07,0.36,0,0.026,0.19);
    shoot.rotation.z=-0.35;
    oval(head,'#89c556',0.164,0.453,0,0.109,0.048,0.053).rotation.z=0.4;
    oval(head,'#51984a',0.027,0.407,0,0.091,0.04,0.041).rotation.z=-0.42;
    log(head,coat,0,-0.034,0.383,0.045,0.158).rotation.x=Math.PI/2;
    for(let i=-2;i<=2;i++) {
      const x=i*0.084;
      log(body,'#bb7642',x,-0.012,Math.sqrt(0.254**2-x*x),0.012,0.48);
    }
    for(const y of [-0.22,0.13]) log(body,green,0,y,0,0.269,0.079);
    oval(body,gold,0,-0.22,0.277,0.06,0.052,0.022);
  }
  oval(body,green,0,0.263,0, bear ? 0.386 : 0.324,0.13,0.34);
  oval(body,gold,0,0.236,0.335,0.058,0.06,0.027);
  for (const side of [-1,1]) {
    if (bear) {
      oval(head,coat,side*0.345,0.263,0,0.151);
      oval(head,'#ef977d',side*0.345,0.272,0.069,0.092,0.09,0.073);
    }
    const eye = group(head,side*(bear?0.183:0.135),0.04,bear?0.368:0.32);
    oval(eye,ink,0,0,0,0.042,0.061,0.031);
    oval(eye,'#fffbea',-0.012,0.022,0.026,0.013);
    eyes.push(eye);
    const arm = group(body,side*(bear?0.371:0.308),0.16,0);
    const leg = group(rig,side*0.165,0.437,0);
    if (bear) {
      oval(arm,coat,0,-0.205,0,0.133,0.27,0.146);
      oval(leg,coat,0,-0.133,0,0.15,0.247,0.166);
    } else {
      oval(arm,green,0,0,0,0.113);
      log(arm,light,0,-0.244,0,0.078,0.344);
      log(leg,light,0,-0.165,0,0.086,0.31);
      log(leg,coat,0,-0.17,0,0.096,0.08);
    }
    oval(arm,bear?light:coat,0,-0.43,0.026,0.113,0.126,0.115);
    oval(leg,coat,0,-0.326,0.054,0.147,0.117,0.206);
    arms.push(arm); legs.push(leg);
  }
  outlineTree(root,0.009);
  let t=0, phase=0, move=0, age=0, duration=1;
  const h = {
    root, rig, height:1.76, anim:'idle', setFace() {}, setWeaponVisible() {},
    headPos(out) { head.updateWorldMatrix(true, false); const e = head.matrixWorld.elements; out.x = e[12]; out.y = e[13]; out.z = e[14]; return out; },
    setAnim(name, opt={}) {
      if (h.anim===name && !opt.restart) return;
      h.anim=name; age=0; duration=opt.dur || 0.75;
    },
    update(dt, speed=0) {
      t+=dt; age+=dt;
      const walking = ['walk','run','sprint','swim','climb'].includes(h.anim);
      const k = 1-Math.exp(-12*dt);
      move+=((walking?1:0)-move)*k;
      phase+=dt*move*(5+speed*8);
      const stride = Math.sin(phase)*move;
      const hit = /^(n[1-9]|skill|ult|charged|attack)/.test(h.anim) ? Math.sin(Math.PI*Math.min(1,age/duration)) : 0;
      rig.rotation.z+=((h.anim==='death'?1.47:0)-rig.rotation.z)*k;
      rig.position.y+=((h.anim==='sit'?-0.21:0)-rig.position.y)*k;
      body.position.y=0.73+0.013*Math.sin(t*2.7)+stride*stride*0.066;
      body.rotation.y=-0.145*stride+hit*0.61;
      head.rotation.z=0.052*Math.sin(t*1.7);
      head.rotation.x=0.045*Math.sin(t*3)-hit*0.21;
      for(let i=0;i<2;i++) {
        const sign=i?1:-1;
        legs[i].rotation.x=sign*stride*0.8;
        arms[i].rotation.x=-sign*stride*0.55+hit*(i?1.9:0.67);
        const wave = h.anim === 'wave' && i ? 2.04 + 0.19*Math.sin(age*7.4) : 0;
        arms[i].rotation.z += (sign*(0.18 + wave) - arms[i].rotation.z)*k;
        eyes[i].scale.y=1-0.93*Math.max(0,1-Math.abs(t%4.2-3.1)*11);
      }
    },
  };
  return h;
}

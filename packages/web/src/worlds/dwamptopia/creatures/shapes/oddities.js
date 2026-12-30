// A breakfast marching band. Feet, eyes and accessories share the same attack rig.
import * as THREE from 'three';
import { limbed } from './limbs.js';
import { toonMat } from '../../../../rendering/toon.js';

export function make(kind, choice, scene) {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  root.add(body); body.add(head); body.position.y = 0.77;
  const ink = '#2f1d42', cream = '#fff3cf', coral = '#fa515e', gold = '#ffbf38', mint = '#59dcca';
  const mats = new Map();
  function part(p, geo, color, x,y,z) {
    if (!mats.has(color)) mats.set(color, toonMat(color));
    const m = new THREE.Mesh(geo, mats.get(color));
    p.add(m); m.position.set(x,y,z); m.castShadow = true; return m;
  }
  function ball(p,c,x,y,z,w,h=w,d=w) {
    const m = part(p,new THREE.SphereGeometry(1,20,14),c,x,y,z);
    m.scale.set(w,h,d); return m;
  }
  const ring = (p,c,y,r,w) => { const m = part(p,new THREE.TorusGeometry(r,w,10,36),c,0,y,0); m.rotation.x = Math.PI/2; return m; };
  const legs = [], eyes = [];
  const drum = kind.id === 'bongobun', tea = kind.id === 'teapotato';
  const coat = drum ? coral : tea ? mint : '#a38aff';
  const depth = drum ? 0.39 : tea ? 0.42 : 0.32;
  if (drum) {
    part(head, new THREE.CylinderGeometry(.41,.41,.54,36),coral,0,0,0);
    for (const y of [-.26,.26]) ring(head,gold,y,.41,.045);
    for (let i=0;i<10;i++) {
      const a = i*Math.PI/5;
      ball(head,cream,.42*Math.sin(a),-.23,.42*Math.cos(a),.027);
    }
    ball(head,'#e98b36',0,.28,0,.43,.31,.43);
    for (let i=-1;i<=1;i++) ball(head,cream,.14*i,.53-.02*Math.abs(i),.1,.033,.028,.09).rotation.z = .4;
  } else if (tea) {
    ball(head,mint,0,0,0,.49,.4,.45);
    const handle = part(head,new THREE.TorusGeometry(.18,.055,10,32),gold,-.44,.06,0);
    handle.scale.y=1.2;
    part(head,new THREE.CylinderGeometry(.09,.15,.42,20),mint,.51,.12,0).rotation.z=-.9;
    ring(head,gold,.34,.27,.035);
    ball(head,'#cb8646',0,.48,0,.23,.25,.22);
    for (let i=0;i<4;i++) ball(head,'#94562f',.16*Math.sin(i*4),.48+.095*Math.cos(i*4),.16,.027);
    ball(head,'#6fc955',.08,.74,0,.14,.046,.06).rotation.z=.55;
  } else {
    ball(head,coat,0,0,0,.43,.4,.34);
    for (let i=0;i<6;i++) {
      const a = i*Math.PI/3;
      ball(head,coat,.37*Math.sin(a),-.27,.24*Math.cos(a),.13,.12,.14);
    }
    for (let i=0;i<3;i++) {
      ball(head,'#e59646',0,.36+.086*i,0,.45,.082,.39);
      ball(head,'#ffda82',0,.385+.086*i,0,.44,.075,.38);
    }
    part(head,new THREE.BoxGeometry(.2,.076,.18),cream,0,.64,0).rotation.y=.47;
  }
  for (const s of [-1,1]) {
    const leg = new THREE.Group(); root.add(leg); legs.push(leg); leg.position.set(s*.19,.4,0);
    ball(leg,ink,0,-.14,0,.057,.19,.057);
    ball(leg,coat,0,-.29,.07,.14,.11,.21);
    ball(leg,cream,0,-.355,.07,.145,.049,.21);
    const eye = ball(head,ink,s*.15,.055,depth,.072,.105,.05); eyes.push(eye);
    ball(eye,'#ffffff',-.18,.36,.86,.28);
    ball(head,'#ff9691',s*.25,-.045,depth-.051,.06,.027,.035);
    if (drum) {
      ball(head,ink,s*.49,.12,0,.029,.3,.029).rotation.z=-s*.4;
      ball(head,cream,s*.61,.4,0,.09);
    }
  }
  const jaw = ball(head,ink,0,-.087,depth+.02,.062,.048,.026);
  ball(head,coral,0,-.105,depth+.044,.034,.017,.009);
  const rig = limbed(kind,scene,{root,body,head,legs,jaw,leg:.4,gait:'hop',free() {
    root.traverse(o=>o.geometry?.dispose());
    for (const mat of mats.values()) mat.dispose();
  }});
  const update = rig.update;
  let t = 0;
  rig.update = (dt, st) => {
    update(dt,st); t+=dt;
    for (const eye of eyes) eye.scale.y = .105 * (1 - .94 * Math.pow(Math.max(0,Math.cos(2.3*t)),180));
    head.rotation.z += .08 * Math.sin(3.5*t);
  };
  return rig;
}

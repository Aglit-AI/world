import * as THREE from 'three';
import { toonMat } from '../../../../rendering/toon.js';

export const twinNests = {
  alx: {ring:'#728bd5',egg:'#b5f9ff',glow:true,r:3.9,stones:true},
  elon2x: {ring:'#843c27',egg:'#ffd37a',glow:true,r:3.9,stones:true},
};

// Articulated shoulder and wrist groups survive the static geometry weld.
// Faces point down the local +Z axis. Chest jewels share a 5 m strike height.
export function twinRig(root,id,{kit,group,glow,drop,eyes}) {
  const snow = id === 'alx', add = kit(root,.043);
  const body = group(root,0,4.44,0), head = group(body,0,2.78,.45);
  const weak = group(body,0,.58,1.88), tell = group(weak,0,0,0);
  const legs = [], arms = [], wheels = [];
  const shell = toonMat(snow ? '#edf8ff' : '#e35d29'), shade = toonMat(snow ? '#a7cbe8' : '#38486b');
  const dark = toonMat(snow ? '#424c80' : '#182339'), trim = toonMat(snow ? '#ffe9b7' : '#ffc051');
  const energy = twinNests[id].egg, tellMat = glow(energy,energy,.52);
  const ball = (p,m,x,y,z,w,h,d) => {
    const o = add(new THREE.SphereGeometry(1,16,12),m,x,y,z,p);
    o.scale.set(w,h,d); return o;
  };
  const box = (p,m,x,y,z,w,h,d) => add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  const ring = (p,m,x,y,z,r,t) => add(new THREE.TorusGeometry(r,t,6,20),m,x,y,z,p);
  const fur = (p,m,x,y,z,r,h,s) => { add(drop(r,h),m,x,y,z,p).rotation.z=s; };
  add(new THREE.OctahedronGeometry(.67),tellMat,0,0,0,tell);
  ring(weak,trim,0,0,-.06,.79,.108);
  if (snow) {
    ball(body,shade,0,0,0,2.17,2.47,1.69);
    ball(body,shell,0,.35,0,2.22,2.22,1.74);
    // Scalloped ruff and layered coat. Leave the front of the bib clear.
    for (let row=0;row<2;row++) for (let i=0;i<14;i++) {
      const a=(i+row*.5)*Math.PI/7, x=Math.sin(a), z=Math.cos(a);
      if (row && z>.8) continue;
      fur(body,row ? shell : shade,1.83*x,row ? 1.08 : -.96,1.38*z,.59,2.1+.3*Math.cos(i*3),.23*x);
    }
    ball(head,shell,0,0,0,1.68,1.51,1.3);
    ball(head,dark,0,-.06,.67,1.34,1.01,.84);
    ball(head,shade,0,-.54,1.25,.74,.41,.42);
    ball(head,dark,0,-.4,1.6,.29,.17,.16);
    eyes(add,head,.54,.07,1.4,.19);
    for (let i=-2;i<=2;i++) fur(head,shell,i*.46,.97-.08*i*i,1.02,.4,1.13,.21*i);
  } else {
    box(body,shade,0,0,0,3.8,4.22,2.68);
    box(body,shell,0,.92,0,4.64,2.51,3.31);
    box(body,dark,0,.6,1.61,2.25,2.08,.28);
    for (let i=0;i<3;i++) box(body,trim,0,-.77-.38*i,1.36,2.54,.12,.16);
    box(head,shell,0,.18,0,3.18,2.04,2.43);
    box(head,dark,0,.18,1.17,2.81,1.21,.3);
    box(head,tellMat,0,.2,1.33,2.5,.22,.09);
    box(head,trim,0,1.21,.38,3.39,.22,2.28);
  }
  for (const s of [-1,1]) {
    const leg = group(root,s*1.06,2.95,0), arm = group(body,s*2.29,1.24,0);
    legs.push(leg); arms.push(arm);
    if (snow) {
      ball(leg,shade,0,-1.12,0,.91,1.47,.95);
      ball(leg,dark,0,-2.39,.29,1,.56,1.32);
      ball(arm,shell,0,-.62,0,1.12,1.49,1.08);
      ball(arm,shade,0,-2,0,.92,1.39,.97);
      for(let i=-1;i<=1;i++) fur(arm,shell,s*.72,-1.77,.57*i,.52,2.2,s*.16);
      ball(arm,dark,0,-3.07,.2,.94,.94,.92);
      for(let i=-1;i<=1;i++) ball(arm,shade,.45*i,-3.43,.81,.26,.44,.28);
      const horn = new THREE.CatmullRomCurve3([new THREE.Vector3(s*1.18,.28,0),new THREE.Vector3(s*1.92,.66,0),new THREE.Vector3(s*1.93,1.42,0)]);
      add(new THREE.TubeGeometry(horn,10,.23,9),trim,0,0,0,head);
      ball(head,trim,s*1.93,1.42,0,.23,.23,.23);
      add(new THREE.ConeGeometry(.17,.53,8),trim,s*.47,-.55,1.56,head);
    } else {
      box(leg,dark,0,-1.12,0,1.3,2.32,1.38);
      box(leg,shell,0,-1.72,.24,1.68,1.28,1.64);
      box(leg,shade,0,-2.56,.35,1.87,.78,2.44);
      box(arm,dark,0,-1.31,0,1.04,2.66,1.2);
      box(arm,shell,s*.36,.04,0,1.68,1.84,2.47);
      const wheel = group(arm,s*.36,.04,1.28);
      wheels.push(wheel);
      ring(wheel,trim,0,0,0,.65,.12);
      for (let i=0;i<3;i++) box(wheel,trim,0,0,0,1.28,.11,.14).rotation.z=i*Math.PI/3;
      ball(wheel,tellMat,0,0,0,.27,.27,.21);
      box(arm,shade,s*.16,-2.52,.2,1.8,2.1,2.04);
      for (let i=-1;i<=1;i++) box(arm,trim,s*.16+i*.55,-3.51,.44,.44,.81,1.35);
      box(head,shade,s*1.37,1.38,-.54,.18,1.02,.26);
      ball(head,tellMat,s*1.37,1.83,-.54,.18,.18,.18);
    }
  }
  let lift=0;
  function dragonPose({dt,phase,down,windup,time}) {
    lift += (windup-lift)*(1-Math.exp(-dt*(windup?10:17)));
    body.rotation.x = down ? .39 : -.18*lift;
    tell.rotation.y = time*(1+phase)+lift*2;
    for (let i=0;i<2;i++) {
      const s=i?1:-1;
      arms[i].rotation.z = s*(.15+.24*lift+.05*phase);
      arms[i].rotation.x = down ? -.18 : -.19 - 2.18*lift + .13*s*Math.sin(time*2.3);
      if (!snow) wheels[i].rotation.z += s*dt*(1.3+phase*2+lift*9);
    }
  }
  return {body,head,weak,tell,tellMat,arms,legs,dragonPose};
}

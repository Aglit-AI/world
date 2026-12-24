// =============================================================================
// monsters/look.js - how each monster is built: plain toon shapes with ink outlines, no textures (Monsters team).
// build(kindId) returns a rig: { root, body, head, legs[], tail, weak, tell, tellMat, ears? }
//   weak  - the group holding its weak point (shrinks when broken)
//   tell  - the part that swells during a windup; tellMat glows with it
// nest(kindId) returns a small nest group for its home.
// Low segment counts on purpose: these are seen often and from afar.
// =============================================================================
import * as THREE from 'three';
import { twinRig, twinNests } from './twins-art.js';
import { toonMat, glowMat, addOutline, part, mergeGeometries } from '../toon.js';

// Round things are round: the bigger the ball, the finer it is. Cones and stalks keep a soft, blunt end instead of a needle.
const S = (r) => new THREE.SphereGeometry(r, r < 0.1 ? 8 : r < 0.6 ? 14 : 24, r < 0.1 ? 6 : r < 0.6 ? 10 : 17);
const C = (rt, rb, h, n = 8) => new THREE.CylinderGeometry(rt, rb, h, Math.max(n, 10));
const K = (r, h, n = 8) => { const t = r * 0.16; return new THREE.LatheGeometry([[0, -h / 2], [r * 0.86, -h / 2], [r, -h / 2 + r * 0.14], [t, h / 2 - t], [t * 0.6, h / 2 - t * 0.2], [0, h / 2]].map(([x, y]) => new THREE.Vector2(x, y)), Math.max(n + 2, 9)); };

/** A soft lock of hair, moss or hay: round on top, drawn out to a blunt tip below. */
const drop = (r, h) => new THREE.LatheGeometry([[0, -h / 2], [r * 0.16, -h * 0.47], [r * 0.5, -h * 0.25], [r * 0.9, 0.02 * h], [r, h * 0.2], [r * 0.82, h * 0.38], [r * 0.45, h * 0.47], [0, h / 2]].map(([x, y]) => new THREE.Vector2(x, y)), r < 0.2 ? 10 : 14);

function kit(root, ink = 0.04) {
  return (geo, mat, x, y, z, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.userData.ink = ink; (p || root).add(m); return m; };
}
const group = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const glow = (c, e, k = 0.3) => toonMat(c, { unique: true, emissive: e, emissiveIntensity: k });

/** Big dark eyes with two lights in them, rosy cheeks and a small mouth. They blink and close (index.js reads root.userData.eyes). */
const INK = toonMat('#2a1f3a'), LIGHT = glowMat('#ffffff', { additive: false }), ROSE = toonMat('#f29aa8');
function eyes(add, p, x, y, z, r = 0.09, white = true) {
  const R = r * 1.55, put = (geo, mat, px, py, pz, g, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.scale.set(sx, sy, sz); g.add(m); return m; };
  let root = p; while (root.parent) root = root.parent;
  const all = root.userData.eyes || (root.userData.eyes = []);
  for (const s of [-1, 1]) {
    const g = group(p, s * x, y, z + r * 0.75); g.rotation.y = s * 0.32;
    if (white) put(S(R * 1.16), toonMat('#ffffff'), 0, 0, -r * 0.42, g, 0.94, 1.2, 0.5);
    put(S(R), INK, 0, 0, 0, g, 0.86, 1.16, 0.5);
    put(S(R * 0.36), LIGHT, -R * 0.22, R * 0.44, R * 0.42, g, 1, 1.1, 0.4); put(S(R * 0.17), LIGHT, R * 0.26, -R * 0.38, R * 0.44, g, 1, 1, 0.4);
    all.push(g);
    put(S(R * 0.7), ROSE, s * (x + R * 0.75), y - R * 1.45, z + r * 0.15, p, 1, 0.5, 0.35).rotation.y = s * 0.6;
  }
}
function fourLegs(add, root, mat, foot, pts, len, rad) {
  const legs = [];
  for (const [x, z] of pts) {
    const g = group(root, x, len, z);
    add(new THREE.CapsuleGeometry(rad * 0.95, Math.max(0.01, len - rad), 5, 12), mat, 0, -len / 2, 0, g);
    if (foot) add(S(rad * 1.3), foot, 0, -len + rad * 0.45, rad * 0.25, g).scale.set(1, 0.62, 1.2);
    legs.push(g);
  }
  return legs;
}

// ---------------------------------------------------------------- builders ----------------------------------------------
// Large silhouettes share a small animated skeleton. The palette also
// supplies each nest's stone and light. Static facets weld within each pivot.
const giants = {
  basaltgolem:['#494157','#8b7180','#f89a36'],
  pyredrake:['#9d3142','#ef6641','#ffce57'],
  rimewing:['#5679b9','#c5f6ff','#76eaff'],
  stormcoil:['#4c3878','#9677cd','#ffef62'],
  mammoth:['#5c3542','#a55d47','#77dffc'],
  megalodon:['#324777','#83aebc','#ff745e'],
  ferryman:['#341939','#af5031','#ffac37'],
  reaper:['#24203d','#553869','#94ffd7'],
  lich:['#382457','#765abc','#55f6fc'],
};
function giant(root,id) {
  const [hide,trim,energy]=giants[id], add=kit(root,0.047);
  const dark=toonMat(hide), bright=toonMat(trim), bone=toonMat('#fff1cb'), gem=glow(energy,energy,0.65);
  const stone=id==='basaltgolem', shark=id==='megalodon', wool=id==='mammoth';
  const ghost=id==='ferryman'||id==='reaper'||id==='lich', dragon=!stone&&!shark&&!wool&&!ghost;
  const base=shark?3.15:wool?4.7:4.5, body=group(root,0,base,0);
  const head=group(body,0,shark?0:wool?1.15:dragon?2.42:2.6,shark?3.6:wool?2.55:dragon?2.2:0.3);
  const weak=group(body,0,shark?-0.52:wool?0.2:0.55,shark?5.95:wool?4.23:dragon?2.13:1.66);
  const tell=group(weak,0,0,0);
  const chunk=(p,m,x,y,z,w,h,d)=>{ const b=add(new THREE.DodecahedronGeometry(1),m,x,y,z,p); b.scale.set(w,h,d); return b; };
  const spike=(p,m,x,y,z,r,h)=>add(new THREE.ConeGeometry(r,h,6),m,x,y,z,p);
  const legs=[], arms=[], fans=[], wrists=[];
  const gaze=dragon ? group(head,0,.33,0) : null;
  let jaw, tail, trunk;
  add(new THREE.OctahedronGeometry(0.77),gem,0,0,0,tell);
  if (dragon || shark) {
    chunk(body,dark,0,0,0,shark?2.3:2.1,shark?1.95:2.46,shark?5.9:3.5);
    chunk(body,bright,0,-0.89,0.3,1.82,1.4,shark?5:2.58);
    if (dragon) {
      chunk(body,dark,0,1.48,1.68,1.31,2.25,1.32).rotation.x=.5;
      weak.position.z=3.46;
      // Overlap the throat plates behind the jaw, leaving the weak point clear.
      for(let j=0;j<4;j++) {
        const plate=chunk(body,j===0?bone:bright,0,1.94-j*.44,3.23-j*.044,.69+j*.12,.48,.26);
        plate.rotation.x=.29;
      }
      for(const side of [-1,1]) for(let j=0;j<3;j++) {
        const barb=spike(body,j===0?gem:bright,side*(1.06+j*.23),1.58-j*.46,2.35,.31,1.38);
        barb.rotation.z=-side*(1.02+j*.14); barb.rotation.x=-.36;
      }
    }
    chunk(head,dark,0,0,0.55,shark?2.06:1.38,1.33,shark?2.72:1.53);
    chunk(head,bright,0,-0.2,1.74,shark?1.57:1,0.61,1.26);
    jaw=group(head,0,-0.72,0.2);
    chunk(jaw,bright,0,-0.22,1.28,shark?1.7:1.13,0.45,1.69);
    for(let j=-3;j<=3;j++) {
      const x=j*(shark?0.38:0.27), z=2.63-Math.abs(j)*0.18;
      spike(head,bone,x,-0.77,z,0.16,0.59).rotation.x=Math.PI;
      spike(jaw,bone,x,0.16,z-0.23,0.13,0.49);
    }
    tail=group(body,0,0,-2.28);
    spike(tail,dark,0,0,-2.26,1.54,6.7).rotation.x=-Math.PI/2;
    for(let i=0;i<5;i++) spike(tail,bright,0,1.19-i*0.14,-i*1.09,0.53,1.34).rotation.x=-0.44;
    if (shark) {
      spike(body,dark,0,2.26,-0.25,1.09,3.33).rotation.x=-0.51;
      for(const s of [-1,1]) spike(tail,bright,0,1.03*s,-5.15,0.78,3.46).rotation.x=s===1?-0.53:Math.PI+0.53;
    }
    for(const s of [-1,1]) {
      if (shark) chunk(head,gem,s*1.42,0.26,1.47,0.27,0.23,0.36);
      else {
        // One shared eyelid pivot keeps the pupil, iris and catchlight in register.
        const eye=(mat,x,y,z,w,h,d)=>{
          const m=add(new THREE.SphereGeometry(1,10,7),mat,x*s,y,z,gaze);
          m.scale.set(w,h,d); m.rotation.set(0,s*.54,s*.18,'YXZ');
          m.userData.ink=0;
        };
        eye(INK,.91,0,1.56,.53,.39,.24);
        eye(gem,.99,0,1.69,.415,.31,.17);
        eye(INK,1.04,0,1.81,.116,.278,.075);
        eye(LIGHT,1.04-s*.115,.134,1.89+s*.056,.085,.085,.045);
        chunk(head,bright,.96*s,.73,1.46,.67,.145,.25).rotation.set(0,s*.52,s*.28,'YXZ');
        chunk(head,INK,s*.39,.11,2.64,.137,.074,.16).rotation.x=.58;
        // Rimewing has a swept crystal ruff and a forked ice-plume tail.
        if (id==='rimewing') {
          for(let j=0;j<4;j++) {
            const plume=add(new THREE.OctahedronGeometry(1),j%2?bright:gem,s*1.4,.44-j*.38,.13,head);
            plume.scale.set(.28,.33,1.46-.15*j);
            plume.rotation.set(.46-j*.29,-s*(.47+.05*j),0,'YXZ');
          }
          const tip=add(new THREE.OctahedronGeometry(1),bright,.38*s,.16,-5.55,tail);
          tip.scale.set(.43,.22,1.71); tip.rotation.y=-s*.29;
        }
      }
      const fan=group(body,1.27*s,shark?-0.45:1.22,0.12);
      fans.push(fan);
      if (shark) {
        spike(fan,dark,1.58*s,0,-0.9,1.16,5).rotation.set(0,s*0.48,-s*1.57,'YXZ');
        for(let i=0;i<3;i++) chunk(body,INK,2.09*s,0.13,1.13+i*0.42,0.16,0.79,0.13);
      } else {
        // Shoulder, elbow and wrist carry a fan of overlapping, keeled
        // flight feathers. Weld the facets into the wrist rather than animating
        // every barb individually, so a larger wingspan needs no extra draws.
        const frost=id==='rimewing', storm=id==='stormcoil';
        const wrist=group(fan,3.29*s,.6,.36);
        wrists.push(wrist);
        chunk(fan,dark,1.59*s,.26,.22,2.04,.52,.7).rotation.z=s*.18;
        chunk(fan,bright,2.68*s,.6,.44,1.13,.36,.54).rotation.z=s*.25;
        for(let j=0;j<4;j++){
          const vane=add(new THREE.OctahedronGeometry(1),j%2?bright:dark,s*(.74+j*.72),.19+j*.13,-1.28,fan);
          vane.scale.set(.82,.32,2.46+j*.22); vane.rotation.y=-s*.13;
        }
        const blades=frost?8:storm?6:7;
        for(let i=0;i<blades;i++) {
          const f=i/(blades-1), angle=-.33+1.93*f;
          const len=6.65-2.15*f+(storm && i%2 ? -1.02 : 0);
          const dx=s*Math.cos(angle), dz=-Math.sin(angle);
          const feather=(mat,t,y,w,h,l)=>{
            const vane=add(new THREE.OctahedronGeometry(1),mat,dx*len*t,y,dz*len*t,wrist);
            vane.scale.set(w,h,l); vane.rotation.y=Math.atan2(dx,dz);
          };
          feather(i%2 && !frost?bright:dark,.43,-.058*i,1.36,.29,len*.53);
          feather(frost?bright:gem,.56,.16-.058*i,.84,.19,len*.5);
          feather(gem,.46,.33-.058*i,.115,.08,len*.45);
        }
        spike(wrist,bone,.16*s,.51,.33,.32,1.52).rotation.x=.55;
        const horns=id==='stormcoil'?3:id==='rimewing'?2:1;
        for(let i=0;i<horns;i++) spike(head,i===0?bone:gem,s*(0.83+i*.29),1.13-i*.32,-.49,0.39,2.33).rotation.set(-.59,0,-s*.34);
      }
    }
  } else if (wool) {
    chunk(body,dark,0,0,0,3.2,3.2,4);
    chunk(head,bright,0,0,0,2.34,2.38,2.1);
    trunk=group(head,0,-0.1,1.86);
    chunk(trunk,dark,0,-1.87,0,0.67,2.54,0.67);
    chunk(trunk,bright,0,-3.8,0.58,0.58,0.63,1.26).rotation.x=0.34;
    for(const s of [-1,1]){
      chunk(head,dark,s*2.12,0,0.08,1.29,1.88,0.56);
      chunk(head,INK,s*1.06,0.37,1.76,0.21,0.29,0.21);
      const tusk=new THREE.CatmullRomCurve3([[s,-.62,1],[s*1.79,-1.75,2.6],[s*2.4,-1.35,3.72],[s*2.47,.3,4.2]].map(v=>new THREE.Vector3(...v)));
      add(new THREE.TubeGeometry(tusk,10,.32,6),bone,0,0,0,head);
      spike(head,bone,s*2.47,.78,4.2,.32,1.03);
      for(let i=0;i<5;i++) spike(body,i%2?bright:dark,2.3*s,-.85,2.3-i*1.14,.92,3).rotation.x=Math.PI;
    }
    weak.position.set(0,2.13,4.15);
  } else {
    chunk(body,dark,0,0,0,stone?3.25:2.12,2.56,2.02);
    chunk(head,dark,0,0,0,1.63,1.61,1.56);
    chunk(head,ghost?INK:bright,0,-0.12,.84,1.24,1.02,.92);
    if(ghost) {
      add(C(1.13,2.48,4.41),dark,0,-1.6,0,body);
      if(id==='ferryman') {
        add(new THREE.TorusGeometry(2.42,.095,6,32),gem,0,.45,-.87,head);
        for(let i=-4;i<=4;i++){
          const a=i*.395;
          spike(head,i%2?bright:bone,Math.sin(a)*2.44,.45+Math.cos(a)*2.44,-.87,.19,i%2?1:1.7).rotation.z=-a;
        }
        for(const s of [-1,1]) {
          spike(head,bright,s*1.03,1.5,.41,.39,2.39).rotation.z=-s*.48;
          for(let i=0;i<4;i++) chunk(body,i===3?gem:bright,s*(1.73-i*.4),1.72-i*.34,1.35+i*.23,.31,.34,.18);
        }
      }
      if(id==='lich') for(let i=-2;i<=2;i++) spike(head,bone,i*.56,1.3,.55,.33,2.36-Math.abs(i)*.41);
    } else weak.position.z=2.1;
    for(const s of [-1,1]){
      chunk(head,gem,s*.49,.11,1.68,.37,.16,.19).rotation.z=s*.19;
      const arm=group(body,s*(stone?3.05:1.9),1,0); arms.push(arm);
      chunk(arm,bright,0,0,0,1.25,1.24,1.39);
      chunk(arm,dark,0,-1.64,0,.91,1.71,.94);
      chunk(arm,bright,0,-3.1,.42,stone?1.42:.81,1.41,1.19);
      if(stone) for(let i=0;i<3;i++) spike(arm,gem,s*i*.51,1.02,0,.38,1.49).rotation.z=-s*.46;
      if(ghost&&s===1) {
        add(C(.13,.16,7),bright,.72,-.74,1.57,arm);
        if(id==='ferryman') {
          chunk(arm,bright,.72,3.9,1.57,.98,2.1,.34);
          chunk(arm,gem,.72,3.95,1.86,.23,1.56,.08);
          add(new THREE.TorusGeometry(.61,.12,5,16),bone,.72,-3.93,1.57,arm);
        } else if(id==='reaper') add(new THREE.TorusGeometry(3.5,.32,4,14,1.82),bone,-.38,-.66,1.57,arm).rotation.z=-.07;
        else chunk(arm,gem,.72,2.74,1.57,.62,.86,.62);
      }
    }
  }
  if(!shark&&!ghost) for(const z of stone?[0]:[1.47,-1.55]) for(const s of [-1,1]){
    const leg=group(root,s*(wool?1.61:1.23),3.77,z); legs.push(leg);
    chunk(leg,dark,0,-1.37,0,1.01,2.04,1);
    chunk(leg,bright,0,-3.03,0.19,1.04,.86,1.34);
    if(dragon) for(let i=-1;i<=1;i++) spike(leg,bone,.46*i,-3.41,1.25,.26,1.11).rotation.x=Math.PI/2;
  }
  let strain=0, slump=0;
  function dragonPose({dt,phase=0,down=false,windup=0,time=0}) {
    const k=1-Math.exp(-dt*10);
    strain+=(windup-strain)*k; slump+=((down?1:0)-slump)*k;
    const beat=Math.sin(time*(2.2+phase*.36)), sway=Math.sin(time*2.7);
    body.position.y=base+beat*(ghost||shark ? .31 : .09)-.64*slump;
    body.rotation.x=.34*slump-.14*strain;
    if(jaw) jaw.rotation.x=.09+.46*strain+.046*beat;
    if(tail) tail.rotation.y=sway*(shark ? .45 : .23);
    if(trunk) trunk.rotation.set(-.76*strain,0,.17*beat);
    if (gaze) {
      const blink=Math.min(1,Math.abs(time%4.67-3.2)/.104);
      gaze.scale.y=(.08+.92*blink)*(1-.31*strain-.67*slump);
      const cycle=time*(2.2+phase*.36), lag=Math.sin(cycle-.68);
      const open=.29+phase*.13+strain*.43;
      for(let i=0;i<2;i++) {
        const sign=i?1:-1;
        fans[i].rotation.set(.09*lag,sign*(.37-.24*open+.22*slump),
          sign*(.49+beat*open+.29*strain-.62*slump),'YXZ');
        wrists[i].rotation.set(.09*beat,sign*(.71-.64*open+.19*lag+.42*slump),
          sign*(-.28+.29*lag-.19*strain+.11*slump),'YXZ');
      }
      tail.rotation.x=-.14+.08*Math.sin(cycle-.98);
    } else if(shark) for(let i=0;i<fans.length;i++) fans[i].rotation.z=(i?1:-1)*(-.23+beat*.17);
    for(let i=0;i<arms.length;i++) arms[i].rotation.set(-.19-strain*1.91+.13*beat,0,(i?1:-1)*(.23+.24*strain));
  }
  // The distant LOD skips animation, so start in a relaxed pose.
  if (dragon) dragonPose({dt:0});
  return {body,head,legs,weak,tell,tellMat:gem,dragonPose};
}

const BUILD = {
  ...Object.fromEntries(Object.keys(twinNests).map(id=>[id,root=>twinRig(root,id,{kit,group,glow,drop,eyes})])),
  ...Object.fromEntries(Object.keys(giants).map(id=>[id,root=>giant(root,id)])),
  creatorlucas(root) {
    // The Creator's mechanical avatar. Keep his white hood, trainer soles,
    // bright blue eyes, chest A and the single curl at the crown.
    const add=kit(root,0.048), navy=toonMat('#19234b'), blue=toonMat('#365cde');
    const white=toonMat('#e9f5ff'), gold=toonMat('#ffc969'), steel=toonMat('#596d99');
    const tellMat=glow('#94faff','#339aff',0.72), light=glow('#7cefff','#2386ff',0.65);
    const body=group(root,0,4.3,0), head=group(body,0,3.97,0.12);
    const weak=group(body,0,2.15,1.18), tell=group(weak,0,0,0);
    const box=(p,m,x,y,z,w,h,d)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
    const plate=(p,m,x,y,z,w,h,d)=>add(new THREE.OctahedronGeometry(1),m,x,y,z,p).scale.set(w,h,d);
    const legs=[], arms=[], elbows=[], fins=[], shoulders=[], sails=[], rings=[];
    add(C(1.32,1.05,1.22),navy,0,0.39,0,body);
    add(C(1.46,1.21,0.36),steel,0,0.68,0,body);
    add(C(1.86,1.04,1.91),blue,0,1.88,0,body).scale.z=0.72;
    add(S(1.52),white,0,2.99,-0.37,body).scale.set(1.2,0.59,1);
    add(S(1.31),blue,0,0,-0.22,head).scale.set(1.12,1,0.99);
    add(S(1.15),white,0,0,0.2,head).scale.set(1.09,1.02,0.99);
    add(S(1.05),navy,0,-0.04,0.45,head).scale.set(1.14,0.77,0.95);
    add(drop(0.19,0.88),blue,0.12,1.33,0,head).rotation.z=2.4;
    for(const side of [-1,1]) {
      add(S(0.24),light,side*0.47,-0.04,1.36,head).scale.set(0.75,1.62,0.46);
      add(C(0.42,0.5,0.38),gold,side*1.31,0.02,-0.12,head).rotation.z=Math.PI/2;
      const fin=group(head,side*1.31,0.21,-0.12);
      add(K(0.22,1.42),white,0,0.66,0,fin);
      fins.push(fin);
      box(body,white,side*0.99,2.37,0.86,1.66,0.65,0.51).rotation.z=side*0.33;
      box(body,gold,side*0.92,1.43,0.77,1.36,0.18,0.31).rotation.z=side*0.4;
      box(tell,navy,side*0.18,0,0.37,0.115,0.86,0.1).rotation.z=side*0.42;
      const leg=group(root,side*0.88,4.35,0);
      legs.push(leg);
      add(C(0.65,0.51,1.72),steel,0,-0.84,0,leg);
      add(S(0.59),navy,0,-1.77,0,leg);
      add(C(0.68,0.79,1.77),blue,0,-2.7,0,leg);
      plate(leg,white,0,-2.4,0.61,0.67,1.21,0.43);
      box(leg,white,0,-3.82,0.27,1.38,0.77,2.19);
      box(leg,navy,0,-4.19,0.28,1.44,0.32,2.27);
      box(leg,light,0,-3.94,1.39,1.05,0.12,0.08);
      const arm=group(body,side*2.06,2.42,0), shoulder=group(arm,0,0,0);
      const elbow=group(arm,0,-1.89,0);
      arms.push(arm); elbows.push(elbow); shoulders.push(shoulder);
      add(C(0.56,0.43,1.94),navy,0,-0.9,0,arm);
      plate(shoulder,white,side*0.2,0,0,1.28,1.04,1.1);
      plate(shoulder,blue,side*0.41,0.08,0,1.18,0.69,1.17);
      box(shoulder,light,side*0.41,0.1,1.06,0.78,0.13,0.14);
      add(S(0.52),steel,0,0,0,elbow);
      add(C(0.56,0.91,1.52),blue,0,-0.91,0,elbow);
      add(C(0.93,0.94,0.29),white,0,-1.52,0,elbow);
      add(C(0.85,0.83,0.16),light,0,-1.78,0,elbow);
      box(elbow,navy,0,-2.13,0,1.11,0.77,1.06);
      for(let j=-1;j<=1;j++) box(elbow,steel,0.32*j,-2.12,0.51,0.27,0.57,0.25);
      const sail=group(body,side*1.12,2.18,-1.2); sails.push(sail);
      for(let i=0;i<5;i++) {
        const r=6.8-i*0.66, a=0.85-i*0.35;
        const blade=group(sail,0,0,-0.18*i); blade.rotation.z=side*a;
        plate(blade,blue,side*r/2,0,0,r/2,0.57,0.3);
        plate(blade,light,side*r*0.57,0,0.19,r*0.49,0.26,0.23);
      }
    }
    add(new THREE.OctahedronGeometry(0.84),gold,0,0,-0.19,weak).scale.z=0.5;
    plate(tell,tellMat,0,0,0,0.67,0.68,0.35);
    box(tell,navy,0,-0.12,0.38,0.47,0.11,0.1);
    const halo=group(body,0,5.69,-0.35);
    add(new THREE.TorusGeometry(1.68,0.059,5,36),gold,0,0,0,halo).rotation.x=Math.PI/2;
    for(let i=0;i<3;i++) {
      const ring=group(root,0,0,0); rings.push(ring);
      add(new THREE.TorusGeometry(1,0.013,4,48),light,0,0,0,ring).rotation.x=Math.PI/2;
      for(let j=0;j<6;j++) plate(ring,light,Math.sin(j*Math.PI/3),0,Math.cos(j*Math.PI/3),0.045,0.12,0.045);
      ring.visible=false;
    }
    let lift=0, collapse=0, charge=0, rise=0, tier=0, shell=0;
    function creatorPose({dt,phase=0,armored=false,down=false,windup=0,time=0}) {
      const ease=1-Math.exp(-7*dt);
      if (phase>tier || (armored && shell<0.01 && !down)) rise=1;
      tier=phase; rise=Math.max(0,rise-dt*0.56);
      collapse+=((down?1:0)-collapse)*ease;
      shell+=((armored?1:0)-shell)*ease;
      charge+=(windup-charge)*(1-Math.exp(-13*dt));
      lift+=((down?0:Math.min(1,0.35*phase+0.32*shell+0.72*charge+rise))-lift)*ease;
      const pulse=Math.sin(time*3), flare=Math.sin(rise*Math.PI);
      body.position.y=4.3+lift*0.14*pulse-collapse*0.45;
      body.rotation.x=0.53*collapse-0.12*charge-0.15*flare;
      halo.position.y=5.62+lift*0.39+0.09*pulse; halo.rotation.z=pulse*0.11;
      halo.scale.setScalar(0.8+0.29*shell+0.46*flare);
      light.emissiveIntensity=0.45+0.38*lift+1.2*charge+flare;
      for(let i=0;i<2;i++) {
        const s=i?1:-1;
        arms[i].rotation.x=-0.18-1.37*charge-0.47*flare-0.57*legs[i].rotation.x+0.43*collapse;
        arms[i].rotation.z=s*(0.14+0.2*shell+0.87*flare+0.35*charge);
        elbows[i].rotation.x=-0.25-0.53*charge+0.1*pulse;
        shoulders[i].position.x=s*(0.22*shell+0.45*flare);
        shoulders[i].scale.setScalar(0.86+0.29*shell+0.2*flare);
        fins[i].rotation.z=-s*(1.23-0.69*lift);
        sails[i].visible=lift>0.02;
        sails[i].scale.setScalar(Math.max(0.01,lift));
        sails[i].rotation.y=s*(1.19-1.04*lift+0.12*pulse);
        sails[i].rotation.z=s*(0.18*pulse-0.41*(1-lift));
      }
      for(let i=0;i<rings.length;i++) {
        const r=rings[i], u=(1-rise)*1.4-i*0.2;
        r.visible=rise>0 && u>0 && u<1 && !down;
        if (!r.visible) continue;
        r.position.y=0.35+u*11;
        r.scale.setScalar(1.1+Math.sin(u*Math.PI)*3.3);
        r.rotation.y=time*(i%2?1:-1);
      }
    }
    return {body,head,legs,arms,weak,tell,tellMat,creatorPose};
  },
  sahur(root) {
    // Lathed silhouette and raised face from the supplied wooden night-watch figure.
    const add = kit(root, 0.017), wood = toonMat('#ba612b'), sun = toonMat('#ed9950'), dark = toonMat('#673118');
    const cocoa = toonMat('#301822'), white = toonMat('#ffefd3'), tellMat = glow('#d07a32','#ff7435',0.06);
    const body = group(root,0,2.18,0), head = group(body,0,2.72,0), legs = [], arms = [];
    const lathe = points => new THREE.LatheGeometry(points.map(([x,y]) => new THREE.Vector2(x,y)),28);
    const oval = (g,mat,x,y,z,a,b,c) => { const m=add(S(0.25),mat,x,y,z,g); m.scale.set(4*a,4*b,4*c); return m; };
    add(lathe([[0,0],[0.55,0],[0.61,0.06],[0.65,1.7],[0.68,3.63],[0.64,3.78],[0.52,3.84],[0,3.84]]),wood,0,0,0,body);
    add(C(0.56,0.56,0.04,28),sun,0,3.83,0,body);
    for (let i=0;i<17;i++) {
      const a=i*2.4;
      oval(body,i%2 ? sun:dark,0.638*Math.sin(a),1.08+0.32*Math.cos(i),0.638*Math.cos(a),0.014,0.46+0.36*Math.sin(i),0.014);
    }
    const lids = root.userData.eyes = [];
    for (const s of [-1,1]) {
      const eye = group(head,s*0.355,0.24,0.57); eye.rotation.y = s*0.32; lids.push(eye);
      oval(eye,dark,0,0,0,0.335,0.35,0.14);
      oval(eye,white,0,0,0.07,0.299,0.288,0.16);
      oval(eye,cocoa,-s*0.036,0,0.2,0.195,0.206,0.095);
      oval(eye,LIGHT,-0.075,0.072,0.293,0.045,0.045,0.017);
      oval(head,cocoa,s*0.36,0.61,0.56,0.326,0.065,0.104).rotation.z = -s*0.18;
      oval(head,sun,s*0.443,-0.13,0.49,0.26,0.19,0.167);
      const leg = group(root,s*0.32,2.19,0); legs.push(leg);
      add(C(0.158,0.11,1.94),wood,0,-0.96,0,leg);
      add(S(0.154),wood,0,-0.89,0.044,leg);
      oval(leg,wood,0,-2,0.18,0.245,0.19,0.49);
      for(let i=0;i<4;i++) oval(leg,sun,s*(i-1.5)*0.123,-2.08,0.62-i*0.04,0.076,0.09,0.14);
      const arm = group(body,s*0.669,1.55,0); arms.push(arm);
      add(new THREE.CapsuleGeometry(0.105,0.66,4,10),wood,s*0.059,-0.34,0,arm).rotation.z=s*0.17;
      add(C(0.103,0.074,0.7),sun,s*0.12,-0.99,0.147,arm).rotation.x=-0.42;
      oval(arm,wood,s*0.12,-1.34,0.33,0.133,0.18,0.155);
      for(let i=0;i<3;i++) oval(arm,sun,s*0.106,-1.42,0.26+0.088*i,0.117,0.13,0.046);
    }
    oval(head,sun,0,0,0.72,0.104,0.33,0.117);
    oval(head,wood,0,-0.216,0.8,0.195,0.107,0.16);
    const grin=group(head,0,-0.448,0.67);
    for(const [mat,y,r] of [[cocoa,0,0.081],[white,0.036,0.03]]) {
      const curve=new THREE.CatmullRomCurve3([-1,-0.5,0,0.5,1].map(t=>new THREE.Vector3(t*0.39,y+t*t*0.134,0.05-t*t*0.112+(mat===white?0.058:0))));
      add(new THREE.TubeGeometry(curve,14,r,7),mat,0,0,0,grin);
    }
    const bat=group(arms[0],-0.12,-1.34,0.33);
    bat.rotation.z=-0.38; bat.rotation.x=-0.58;
    add(lathe([[0,-2.68],[0.18,-2.67],[0.226,-2.59],[0.214,-1.73],[0.071,-0.42],[0.071,0.16],[0.098,0.18],[0.098,0.24],[0,0.24]]),tellMat,0,0,0,bat);
    const tell=group(bat,0,-2.45,0);
    add(C(0.23,0.23,0.083,16),dark,0,0,0,tell);
    const weak=group(body,0,1.77,-0.665);
    oval(weak,dark,0,0,0,0.28,0.41,0.055); oval(weak,sun,0,0,-0.047,0.16,0.28,0.031);
    return {body,head,legs,arms,bat,tell,tellMat,weak,grin};
  },
  christcrane(root) {
    const add=kit(root,0.045), ivory=toonMat('#fff0cb'), gold=toonMat('#f2ac42'), black=toonMat('#29244a'), tellMat=glow('#87f6ff','#5ddfff');
    const body=group(root,0,0,0), head=group(body,0,6.5,0), tell=group(head,0,1.8,0), weak=group(body,0,1.38,0);
    const lathe=(g,mat,pts)=>add(new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),32),mat,0,0,0,g);
    lathe(body,black,[[0,0],[2.45,0],[2.48,0.26],[2.17,0.5],[2.33,0.76],[1.89,1.18],[1.55,1.54],[1.03,2.45],[0.75,4.62],[1.54,5.18],[1.47,5.4],[0,5.4]]);
    lathe(head,ivory,[[0,-1.2],[1,-1.2],[1.58,0.84],[1.47,1.07],[0,1.07]]);
    for(const [r,y] of [[2.46,0.27],[2.26,0.76],[1.5,5.29],[1.53,7.37]]) add(C(r,r,0.145,32),gold,0,y,0,body);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      add(K(0.33,i%2?0.62:1.05),gold,1.29*Math.sin(a),1.2,1.29*Math.cos(a),head);
      const tile=add(new THREE.BoxGeometry(0.37,0.37,0.12),i%2?ivory:gold,1.77*Math.sin(a),0,1.77*Math.cos(a),weak);
      tile.rotation.y=a;tile.rotation.z=Math.PI/4;
    }
    add(new THREE.BoxGeometry(0.42,1.92,0.42),tellMat,0,0,0,tell);
    add(new THREE.BoxGeometry(1.49,0.39,0.43),tellMat,0,0.23,0,tell);
    eyes(add,head,0.55,-0.02,1.25,0.221,false);
    return { body,head,legs:[],weak,tell,tellMat };
  },
  dondolo(root) {
    const add = kit(root), red = toonMat('#c94737'), cream = toonMat('#fff0c9');
    const brass = toonMat('#ec9c34'), jade = toonMat('#238878'), tellMat = glow('#ffc248', '#ff621e');
    const body = group(root, 0, 2.4, 0), head = group(body, 0, 0.55, 0);
    const box = (p, mat, w, h, d, x, y, z) => add(new THREE.BoxGeometry(w,h,d), mat, x,y,z,p);
    box(body, cream, 2.4, 3, 1.9, 0,0,0);
    for (const s of [-1,1]) {
      box(body, jade, 0.22, 3, 2, s * 1.12,0,0);
      box(body, red, 2.65, 0.24, 2.1, 0,s * 1.4,0);
    }
    for (const [r,mat,z] of [[1.07,brass,1],[0.93,cream,1.09]])
      add(C(r,r,0.16,24), mat, 0,0,z,head).rotation.x = Math.PI / 2;
    // A clock with buck teeth. Keep the hands behind his eyes and grin.
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      box(head, jade, 0.052, i % 3 ? 0.094 : 0.16, 0.04, Math.sin(a)*0.82, Math.cos(a)*0.82, 1.18).rotation.z = -a;
    }
    eyes(add, head, 0.39,-0.12,1.33,0.145);
    const grin = group(head, 0,-0.51,1.25);
    add(S(0.31), INK, 0,0,0,grin).scale.set(1,0.53,0.33);
    add(S(0.13), ROSE, 0,-0.076,0.08,grin).scale.set(1.3,0.53,0.35);
    for (const s of [-1,1]) box(grin, cream, 0.107,0.122,0.058, s*0.061,0.088,0.106);
    const hands = group(head, 0,0,1.25);
    box(hands, INK, 0.09,0.78,0.09, 0,0.39,0);
    add(S(0.14), red, 0,0,1.32,head);
    const arm = group(hands, 0,0,0);
    box(arm, red, 0.12,0.55,0.08, 0,0.275,0.04);
    // A tilted parade drum, laced around its belly. The sticks and drum are
    // separate pivots so the padded head can land on the skin on beat four.
    const drum = group(body, 0,-1.04,1.58), wood = toonMat('#873647');
    drum.rotation.x = 0.43;
    for (const s of [-1,1]) {
      add(C(s > 0 ? 0.81 : 0.93, s > 0 ? 0.93 : 0.81, 0.53, 20), wood, 0,s*0.265,0,drum);
      add(C(0.88,0.88,0.13,20), red, 0,s*0.49,0,drum);
      add(C(0.89,0.89,0.058,20), brass, 0,s*0.43,0,drum);
    }
    add(C(0.8,0.8,0.07,20), cream, 0,0.535,0,drum);
    add(C(0.32,0.32,0.02,16), red, 0,0.571,0,drum);
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      const lace = box(drum, brass, 0.05,0.94,0.055, 0.934*Math.sin(a),0,0.934*Math.cos(a));
      lace.rotation.set(0,a,i % 2 ? 0.39 : -0.39,'YXZ');
    }
    box(body, jade, 0.36,0.38,1.92, 1.36,-0.17,0.79);
    const mallet = group(body, 1.52,-0.17,1.82);
    mallet.rotation.z = -1.17;
    add(S(0.29), brass, 0,0,0,mallet);
    add(C(0.076,0.09,1.72,10), wood, -0.55,0,0,mallet).rotation.z = Math.PI / 2;
    add(S(0.35), cream, -1.3,0,0,mallet);
    add(C(0.36,0.36,0.14,16), red, -1.3,0,0,mallet).rotation.z = Math.PI / 2;
    const weak = group(body, 0,0,-1.38);
    box(weak, brass, 0.2,0.2,1.1, 0,0,0);
    for (const s of [-1,1]) add(new THREE.TorusGeometry(0.39,0.11,7,16), brass, s*0.42,0,-0.52,weak);
    const legs = fourLegs(add, root, jade, red, [[-0.8,0.6],[0.8,0.6],[-0.8,-0.6],[0.8,-0.6]], 1.12, 0.32);
    box(body, jade, 0.3,1.55,0.32, 0,2,-0.64);
    box(body, red, 3.9,0.22,1.85, 0,2.82,0);
    add(K(1.5,1), red, 0,3.32,0,body).scale.x = 1.35;
    const tell = group(body, 0,2.75,0.27), bells = [];
    for (let i = -1; i <= 1; i++) {
      const bell = group(tell, i*1.18,0,0);
      add(C(0.21,0.47,0.72,14), tellMat, 0,-0.38,0,bell);
      add(C(0.47,0.56,0.14,14), tellMat, 0,-0.8,0,bell);
      add(S(0.15), INK, 0,-0.94,0,bell);
      bells.push(bell);
    }
    return { body, head, legs, weak, tell, tellMat, bells, hands, arm, grin, drum, mallet };
  },

  thistlehop(root) {
    const add = kit(root, 0.03);
    const fur = toonMat('#f3e8d2'), pink = toonMat('#f4b3c2'), dark = toonMat('#8d6f5a');
    const tellMat = glow('#b78be0', '#c58cff', 0.2);
    const body = add(S(0.45), fur, 0, 0.5, 0); body.scale.set(1, 0.95, 1.2);
    const head = group(root, 0, 0.85, 0.38);
    add(S(0.33), fur, 0, 0, 0, head);
    eyes(add, head, 0.15, 0.06, 0.26, 0.06);
    add(S(0.05), pink, 0, -0.05, 0.32, head);
    const ears = [];
    for (const s of [-1, 1]) { const g = group(head, s * 0.12, 0.2, -0.05); const m = add(S(0.12), fur, 0, 0.42, 0, g); m.scale.set(0.6, 3.2, 0.4); add(S(0.08), pink, 0, 0.42, 0.04, g).scale.set(0.5, 2.6, 0.2); ears.push(g); }
    // the crown: a tuft of purple thistle heads it is very proud of
    const tell = group(head, 0, 0.3, 0.05);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(S(0.08), tellMat, Math.cos(a) * 0.11, 0.05, Math.sin(a) * 0.11, tell); }
    add(S(0.1), tellMat, 0, 0.12, 0, tell);
    const legs = fourLegs(add, root, fur, dark, [[-0.2, 0.25], [0.2, 0.25], [-0.25, -0.25], [0.25, -0.25]], 0.25, 0.09);
    const weak = group(root, 0, 0.55, -0.55);
    add(S(0.24), toonMat('#ffffff'), 0, 0, 0, weak);
    return { body, head, legs, tail: weak, weak, tell, tellMat, ears };
  },

  haybellow(root) {
    const add = kit(root, 0.045);
    const hay = toonMat('#e3bf63'), hayHi = toonMat('#f3d988'), moss = toonMat('#86ab5e'), horn = toonMat('#f4e9cd'), hoof = toonMat('#6b5140'), nose = toonMat('#e0a894'), cream = toonMat('#fbeecb');
    const tellMat = glow('#8fb8ff', '#7fb0ff', 0.25);
    const body = group(root, 0, 2.05, -0.15);
    add(S(1.65), hay, 0, 0, 0, body).scale.set(1.06, 0.94, 1.18);
    add(S(1.42), moss, 0, 0.62, -0.25, body).scale.set(0.98, 0.72, 1.08);
    // a shaggy skirt of hay, lock by lock
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, m = add(drop(0.42, 1.25), i % 2 ? hay : hayHi, Math.sin(a) * 1.42, -0.72, Math.cos(a) * 1.6, body); m.rotation.set(-Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3); }
    const head = group(root, 0, 2.0, 1.75);
    add(S(1.05), hayHi, 0, 0, 0, head).scale.set(1.05, 0.95, 0.95);
    add(S(0.52), cream, 0, -0.36, 0.78, head).scale.set(1.25, 0.82, 0.7);
    add(S(0.2), nose, 0, -0.16, 1.14, head).scale.set(1.3, 0.75, 0.6);
    eyes(add, head, 0.46, 0.14, 0.8, 0.15, false);
    for (let i = -2; i <= 2; i++) { const m = add(drop(0.24, 0.85), hay, i * 0.26, 0.78 - Math.abs(i) * 0.06, 0.62, head); m.rotation.set(0.75, 0, i * 0.24); }
    for (const s of [-1, 1]) {
      const h = add(new THREE.TorusGeometry(0.34, 0.13, 10, 18, Math.PI * 1.35), horn, s * 1.0, 0.5, -0.05, head); h.rotation.set(0, s * 1.2, s * 0.2);
      const ear = add(S(0.3), hay, s * 1.08, 0.0, 0.05, head); ear.scale.set(1.25, 0.55, 0.6); ear.rotation.z = -s * 0.5;
    }
    const legs = fourLegs(add, root, hay, hoof, [[-0.85, 1.0], [0.85, 1.0], [-0.9, -1.1], [0.9, -1.1]], 1.0, 0.42);
    // the bellflower on its back: its tell and its weak point both
    const weak = group(root, 0, 3.35, -0.5);
    add(C(0.09, 0.12, 0.7, 10), moss, 0, 0.2, 0, weak);
    const bell = add(new THREE.LatheGeometry([[0.05, 0], [0.34, 0.08], [0.5, 0.4], [0.55, 0.8], [0.82, 1.12], [0.76, 1.12], [0.48, 0.82]].map(([x, y]) => new THREE.Vector2(x, y)), 24), tellMat, 0, 0.5, 0, weak); bell.material.side = THREE.DoubleSide;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, m = add(S(0.22), tellMat, Math.sin(a) * 0.78, 1.62, Math.cos(a) * 0.78, weak); m.scale.set(1, 0.45, 1); }
    add(S(0.2), toonMat('#fff4c9'), 0, 1.35, 0, weak);
    for (const s of [-1, 1]) { const l = add(S(0.35), moss, s * 0.42, 0.28, 0, weak); l.scale.set(1, 0.25, 0.6); l.rotation.z = s * 0.5; }
    const tail = group(root, 0, 2.3, -2.05);
    add(drop(0.3, 1.1), hayHi, 0, -0.35, -0.1, tail).rotation.x = 0.4;
    return { body, head, legs, tail, weak, tell: weak, tellMat };
  },

  conebrisk(root) {
    const add = kit(root, 0.028);
    const scale = toonMat('#9a6540'), scaleHi = toonMat('#c48a55'), leg = toonMat('#d8b38a'), belly = toonMat('#f8e6cb'), tailc = toonMat('#e07a3a');
    const tellMat = glow('#f0a561', '#ff9a4a', 0.12);
    const body = group(root, 0, 0.6, 0);
    add(S(0.42), scale, 0, 0, 0, body).scale.set(0.95, 1.0, 1.05);
    // pine-cone scales in rows, each a soft round flake that overlaps the next
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) {
      const a = (i + (r % 2) / 2) / 9 * Math.PI * 2, y = -0.2 + r * 0.16, R = 0.42 * Math.sqrt(Math.max(0.2, 1 - (y / 0.44) ** 2)); if (Math.cos(a) > 0.72 && r < 3) continue;
      const m = add(S(0.13), (r + i) % 3 ? scale : scaleHi, Math.sin(a) * R, y, Math.cos(a) * R, body); m.scale.set(1, 1.15, 0.42); m.rotation.set(-0.45, a, 0, 'YXZ');
    }
    const weak = group(body, 0, -0.06, 0.22);
    add(S(0.27), belly, 0, 0, 0, weak).scale.set(1, 1.1, 0.85);
    const head = group(root, 0, 1.08, 0.2);
    add(S(0.33), scaleHi, 0, 0, 0, head).scale.set(1.08, 0.95, 1);
    add(S(0.17), belly, 0, -0.1, 0.22, head).scale.set(1.25, 0.8, 0.8);
    add(S(0.05), toonMat('#4a2e2a'), 0, -0.05, 0.37, head).scale.set(1.3, 0.9, 0.8);
    eyes(add, head, 0.15, 0.05, 0.25, 0.062, false);
    for (const s of [-1, 1]) { const m = add(drop(0.1, 0.3), scale, s * 0.21, 0.32, -0.02, head); m.rotation.set(Math.PI, 0, s * 0.3); add(S(0.05), tailc, s * 0.25, 0.46, -0.02, head); }
    const legs = fourLegs(add, root, leg, toonMat('#6a4632'), [[-0.19, 0.2], [0.19, 0.2], [-0.21, -0.18], [0.21, -0.18]], 0.32, 0.085);
    const tell = group(root, 0, 0.72, -0.4);
    const t1 = add(S(0.27), tellMat, 0, 0.22, -0.1, tell); t1.scale.set(0.95, 1.5, 0.95);
    add(S(0.2), tailc, 0, 0.62, 0.0, tell).scale.set(0.95, 1.05, 0.95);
    return { body, head, legs, tail: tell, weak, tell, tellMat };
  },

  cragwhistle(root) {
    const add = kit(root, 0.045);
    const slate = toonMat('#8794a8'), pale = toonMat('#eef1f6'), moss = toonMat('#7fa35f'), leg = toonMat('#e0b45f'), beak = toonMat('#4b5468'), wing = toonMat('#6d7a90');
    const tellMat = glow('#bfeaff', '#9fe3ff', 0.15);
    const body = group(root, 0, 2.35, -0.1);
    add(S(1.25), slate, 0, 0, 0, body).scale.set(0.98, 0.92, 1.18);
    add(S(1.12), pale, 0, -0.16, 0.36, body).scale.set(0.86, 0.86, 0.95);
    // wings folded like slates, under a cape of moss
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const m = add(S(0.72), i % 2 ? slate : wing, s * (1.05 + i * 0.05), 0.12 - i * 0.24, -0.25 - i * 0.24, body); m.scale.set(0.28, 0.72, 1.25); m.rotation.x = -0.25; }
    add(S(1.1), moss, 0, 0.55, -0.3, body).scale.set(1.05, 0.55, 1.05);
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.6 + Math.PI, m = add(drop(0.24, 0.6), moss, Math.sin(a) * 1.1, 0.32, -0.3 + Math.cos(a) * 1.05, body); m.rotation.x = -Math.cos(a) * 0.3; }
    const neck = group(root, 0, 2.95, 0.65);
    const n1 = add(C(0.3, 0.55, 1.15, 16), pale, 0, 0.45, 0.06, neck); n1.rotation.x = 0.12;
    const head = group(neck, 0, 1.15, 0.2);
    add(S(0.6), slate, 0, 0, 0, head).scale.set(1.02, 0.95, 1);
    add(S(0.42), pale, 0, -0.18, 0.28, head).scale.set(1.15, 0.75, 0.8);
    eyes(add, head, 0.31, 0.08, 0.42, 0.115, false);
    // the flute beak: its holes light up before it whistles
    const tell = group(head, 0, -0.12, 0.5);
    add(C(0.09, 0.2, 1.05, 14), beak, 0, 0, 0.5, tell).rotation.x = Math.PI / 2; add(new THREE.TorusGeometry(0.1, 0.035, 8, 16), leg, 0, 0, 1.02, tell);
    for (let i = 0; i < 3; i++) add(S(0.065), tellMat, 0, 0.14 - i * 0.02, 0.28 + i * 0.27, tell);
    const weak = group(head, 0, 0.5, -0.12);
    for (let i = -1; i <= 1; i++) { const m = add(drop(0.16, 0.75), i ? moss : tellMat, i * 0.2, 0.22, -0.1, weak); m.rotation.set(Math.PI - 0.45, 0, -i * 0.35); }
    const legs = [];
    for (const s of [-1, 1]) {
      const g = group(root, s * 0.5, 1.45, 0); add(new THREE.CapsuleGeometry(0.11, 1.15, 5, 12), leg, 0, -0.7, 0, g); add(S(0.17), leg, 0, -0.65, 0.02, g);
      for (const a of [-0.55, 0, 0.55]) { const m = add(new THREE.CapsuleGeometry(0.08, 0.34, 4, 10), leg, Math.sin(a) * 0.26, -1.36, Math.cos(a) * 0.26, g); m.rotation.set(Math.PI / 2, 0, -a); }
      legs.push(g);
    }
    const tail = group(root, 0, 2.45, -1.45);
    for (const s of [-1, 0, 1]) { const m = add(S(0.4), s ? wing : slate, s * 0.3, 0.06, -0.3, tail); m.scale.set(0.55, 0.22, 1.4); m.rotation.set(0.3, -s * 0.3, 0); }
    return { body, head, neck, legs, tail, weak, tell, tellMat };
  },

  wickfrog(root) {
    const add = kit(root, 0.035);
    const skin = toonMat('#3fae9b'), belly = toonMat('#d8f0c8'), spot = toonMat('#2d7f74'), stalk = toonMat('#f4ecd8');
    const tellMat = glow('#ffd27a', '#ffcf5e', 0.6);
    const body = add(S(0.5), skin, 0, 0.45, 0); body.scale.set(1.15, 0.75, 1.1);
    add(S(0.42), belly, 0, 0.36, 0.14).scale.set(1, 0.6, 1);
    for (const [x, z] of [[-0.3, -0.2], [0.25, -0.3], [0.05, 0.1]]) add(S(0.08), spot, x, 0.78, z);
    const head = group(root, 0, 0.62, 0.32);
    const cheeks = [];
    eyes(add, head, 0.22, 0.16, 0.09, 0.075);
    for (const s of [-1, 1]) { add(S(0.16), skin, s * 0.22, 0.12, 0, head); cheeks.push(add(S(0.12), toonMat('#f59bb0'), s * 0.32, -0.05, 0.12, head)); }
    const legs = [];
    for (const [x, z, big] of [[-0.42, -0.15, 1], [0.42, -0.15, 1], [-0.28, 0.32, 0], [0.28, 0.32, 0]]) {
      const g = group(root, x, 0.2, z); const m = add(S(big ? 0.2 : 0.12), skin, 0, 0, 0, g); m.scale.set(1, 0.6, big ? 1.5 : 1); legs.push(g);
    }
    // the lantern toadstool it carries on its head: warning sign and weak point
    const weak = group(root, 0, 0.82, -0.05);
    add(C(0.06, 0.08, 0.4, 6), stalk, 0, 0.18, 0, weak);
    const cap = add(S(0.26), tellMat, 0, 0.42, 0, weak); cap.scale.set(1, 0.55, 1);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; add(S(0.04), toonMat('#fff9e0'), Math.cos(a) * 0.15, 0.53, Math.sin(a) * 0.15, weak); }
    return { body, head, legs, tail: null, weak, tell: weak, tellMat, cheeks };
  },

  mossmantle(root) {
    const add = kit(root, 0.05);
    const moss = toonMat('#5f8f52'), mossHi = toonMat('#8fbd6a'), face = toonMat('#dfe8c4'), reed = toonMat('#c0c678'), dropMat = toonMat('#9fdcd6'), bark = toonMat('#8a6f55');
    const tellMat = glow('#f4f0ff', '#e6dcff', 0.35);
    const body = group(root, 0, 1.85, 0);
    add(S(1.8), moss, 0, 0, 0, body).scale.set(1.06, 1.0, 0.98);
    // a mantle of hanging moss in three tiers, with dew at the tips
    for (let t = 0; t < 3; t++) for (let i = 0; i < 12; i++) {
      const a = (i + (t % 2) / 2) / 12 * Math.PI * 2, y = -0.75 + t * 0.72, R = 1.82 * Math.sqrt(1 - (y / 2.05) ** 2); if (Math.cos(a) > 0.78 && t < 3) continue;
      const m = add(drop(0.42, 1.0), (i + t) % 2 ? moss : mossHi, Math.sin(a) * R * 1.04, y - 0.1, Math.cos(a) * R * 0.97, body); m.rotation.set(-Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22);
      if (t === 0 && i % 3 === 0) add(S(0.12), dropMat, Math.sin(a) * R * 1.14, y - 0.72, Math.cos(a) * R * 1.06, body);
    }
    add(S(1.28), mossHi, 0, 1.05, -0.1, body).scale.set(1.08, 0.62, 1.02);
    const head = group(root, 0, 2.15, 1.35);
    add(S(0.92), face, 0, 0, 0, head).scale.set(1.12, 0.86, 0.55);
    eyes(add, head, 0.4, 0.06, 0.36, 0.17, false);
    add(S(0.13), bark, 0, -0.12, 0.52, head).scale.set(1.3, 0.8, 0.7);
    for (let i = -2; i <= 2; i++) { const m = add(drop(0.3, 0.8), mossHi, i * 0.36, 0.72 - Math.abs(i) * 0.09, 0.22, head); m.rotation.set(0.35, 0, i * 0.22); }
    // two long soft arms with round paws
    const legs = [];
    for (const s of [-1, 1]) {
      const g = group(root, s * 1.72, 2.45, 0.5);
      add(new THREE.CapsuleGeometry(0.34, 1.35, 6, 16), moss, 0, -0.9, 0, g).rotation.z = s * 0.1;
      add(S(0.52), mossHi, s * 0.1, -1.95, 0.08, g).scale.set(1, 0.9, 1.05);
      for (const k of [-1, 0, 1]) add(S(0.15), face, s * 0.1 + k * 0.22, -2.18, 0.48, g);
      legs.push(g);
    }
    for (const s of [-1, 1]) add(S(0.55), mossHi, s * 0.8, 0.3, 0.75).scale.set(1, 0.6, 1.25);
    for (const s of [-1, 1]) { const m = add(new THREE.CapsuleGeometry(0.05, 0.9, 4, 8), reed, s * 0.85, 3.5, -0.4); m.rotation.z = -s * 0.25; add(new THREE.CapsuleGeometry(0.13, 0.3, 4, 10), bark, s * 0.97, 4.0, -0.4).rotation.z = -s * 0.25; }
    // the moonlily on its back: it swells before its spores, and it is soft
    const weak = group(root, 0, 3.45, -0.35);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) { const a = (i + k / 2) / 7 * Math.PI * 2, m = add(S(0.42 - k * 0.1), tellMat, Math.sin(a) * (0.52 - k * 0.22), 0.12 + k * 0.2, Math.cos(a) * (0.52 - k * 0.22), weak); m.scale.set(0.5, 0.24, 1); m.rotation.set(-0.5 - k * 0.35, a, 0, 'YXZ'); }
    add(S(0.24), toonMat('#ffe59a'), 0, 0.34, 0, weak);
    return { body, head, legs, tail: null, weak, tell: weak, tellMat };
  },

  cinderpip(root) {
    const add = kit(root, 0.03);
    const skin = toonMat('#d4553a'), belly = toonMat('#f2b36a'), brass = toonMat('#c79a4a'), dark = toonMat('#4a2e2a');
    const tellMat = glow('#ffb35a', '#ff8a2a', 0.3);
    const body = add(S(0.45), skin, 0, 0.42, 0); body.scale.set(1, 0.85, 1.25);
    add(S(0.4), belly, 0, 0.34, 0.1).scale.set(0.95, 0.75, 1.1);
    const head = group(root, 0, 0.52, 0.55);
    add(S(0.25), skin, 0, 0, 0, head).scale.set(1, 0.8, 1.2);
    eyes(add, head, 0.12, 0.1, 0.17, 0.055);
    // the spout glows before it spits an ember
    const tell = group(root, 0.0, 0.7, 0.2);
    const sp = add(C(0.05, 0.09, 0.38, 6), brass, 0, 0.12, 0.08, tell); sp.rotation.x = 0.7;
    add(S(0.06), tellMat, 0, 0.26, 0.24, tell);
    const legs = fourLegs(add, root, skin, null, [[-0.32, 0.25], [0.32, 0.25], [-0.32, -0.25], [0.32, -0.25]], 0.18, 0.08);
    for (const g of legs) g.rotation.z = g.position.x > 0 ? -0.5 : 0.5;
    const tail = group(root, 0, 0.42, -0.5);
    add(K(0.14, 0.8, 6), skin, 0, 0, -0.35, tail).rotation.x = -Math.PI / 2;
    add(S(0.11), glowMat('#ffcf6b', { opacity: 0.9, unique: true }), 0, 0.05, -0.78, tail);
    // the kettle lid on its back: weak point
    const weak = group(root, 0, 0.8, -0.1);
    add(C(0.2, 0.24, 0.07, 10), brass, 0, 0, 0, weak);
    add(S(0.07), dark, 0, 0.07, 0, weak);
    return { body, head, legs, tail, weak, tell, tellMat };
  },

  kilnhorn(root) {
    const add = kit(root, 0.045);
    const clay = toonMat('#cf6a48'), clayHi = toonMat('#eda27c'), wool = toonMat('#7d7488'), woolHi = toonMat('#a097ab'), hoof = toonMat('#4a3a44'), pipe = toonMat('#a14b34');
    const tellMat = glow('#ffd08a', '#ff9e3a', 0.4);
    const body = group(root, 0, 2.2, -0.15);
    add(S(1.4), wool, 0, 0, 0, body).scale.set(1.0, 0.92, 1.22);
    // smoke-coloured wool in round curls
    for (let r = 0; r < 3; r++) { const n = [11, 9, 5][r], y = [-0.35, 0.45, 1.0][r], R = [1.32, 1.12, 0.6][r]; for (let i = 0; i < n; i++) { const a = (i + r / 2) / n * Math.PI * 2; add(S(0.52 + (i % 3) * 0.05), (i + r) % 2 ? wool : woolHi, Math.sin(a) * R, y, Math.cos(a) * R * 1.22, body); } }
    const head = group(root, 0, 2.35, 1.75);
    add(S(0.88), clay, 0, 0, 0, head).scale.set(0.98, 0.95, 0.95);
    add(S(0.5), clayHi, 0, -0.3, 0.62, head).scale.set(1.15, 0.8, 0.8);
    add(S(0.11), hoof, -0.17, -0.2, 0.98, head).scale.set(1, 0.8, 0.6); add(S(0.11), hoof, 0.17, -0.2, 0.98, head).scale.set(1, 0.8, 0.6);
    eyes(add, head, 0.42, 0.14, 0.64, 0.135, false);
    for (const [x, y] of [[-0.34, 0.76], [0, 0.88], [0.34, 0.76]]) add(S(0.34), woolHi, x, y, 0.2, head);
    // hollow horns like kiln pipes, curling back; the mouths glow white before a charge
    const weak = group(head, 0, 0.3, -0.1);
    const tips = [];
    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([[0.55, 0.3, 0], [1.05, 0.62, -0.25], [1.5, 0.25, -0.35], [1.5, -0.35, 0.05], [1.25, -0.5, 0.55]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z)));
      add(new THREE.TubeGeometry(curve, 26, 0.24, 14), pipe, 0, 0, 0, weak);
      for (const t of [0.35, 0.65]) { const q = curve.getPoint(t), m = add(new THREE.TorusGeometry(0.25, 0.05, 8, 18), clayHi, q.x, q.y, q.z, weak); m.lookAt(q.clone().add(curve.getTangent(t))); }
      const m = add(S(0.27), tellMat, s * 1.23, -0.51, 0.6, weak); m.scale.set(1, 1, 0.7); tips.push(m);
    }
    const legs = fourLegs(add, root, clay, hoof, [[-0.72, 0.9], [0.72, 0.9], [-0.75, -1.05], [0.75, -1.05]], 1.15, 0.36);
    const tail = group(root, 0, 2.5, -1.85);
    add(S(0.42), woolHi, 0, 0, 0, tail);
    return { body, head, legs, tail, weak, tell: weak, tellMat, tips };
  },
};

const PAINT = toonMat('#ffffff', { vertexColors: true });
/** Parts that never move on their own become one mesh each group, so a monster of sixty shapes costs a dozen draws. Then the ink lines. */
function weld(root, keep) {
  const groups = []; root.updateMatrixWorld(true); root.traverse((o) => { if (!o.isMesh) groups.push(o); });
  for (const g of groups) {
    const piles = new Map();
    for (const m of g.children) {
      if (!m.isMesh || m.children.length || keep.has(m)) continue;
      const plain = m.material.isMeshToonMaterial && m.material.emissive.getHex() === 0 && !m.material.transparent, key = (plain ? 'paint' : m.material.uuid) + (m.userData.ink || 0);
      if (!piles.has(key)) piles.set(key, { plain, list: [] }); piles.get(key).list.push(m);
    }
    for (const { plain, list } of piles.values()) {
      if (list.length < 2) continue;
      const one = new THREE.Mesh(mergeGeometries(list.map((m) => { m.updateMatrix(); const q = part(m.geometry, plain ? '#' + m.material.color.getHexString() : null).applyMatrix4(m.matrix); m.geometry.dispose(); return q; })), plain ? PAINT : list[0].material);
      one.userData.ink = list[0].userData.ink; for (const m of list) g.remove(m); g.add(one);
    }
  }
  const lines = []; root.traverse((o) => { if (o.isMesh && o.userData.ink) lines.push(o); }); for (const m of lines) addOutline(m, m.userData.ink);
}
/** A fresh rig for one monster (each has its own glowing material so each can warn on its own). */
export function build(kindId) {
  const root = new THREE.Group();
  const rig = BUILD[kindId](root);
  weld(root, new Set(Object.values(rig).flat()));
  rig.root = root;
  root.visible = false;
  return rig;
}

// ---------------------------------------------------------------- nests --------------------------------------------------
const NEST = {
  ...twinNests,
  ...Object.fromEntries(Object.entries(giants).map(([id,[ring,,egg]])=>[id,{ring,egg,glow:true,r:3.8,stones:true}])),
  creatorlucas: { ring:'#29409c', egg:'#56edff', glow:true, r:4.3, stones:true },
  sahur: { ring:'#91481e', egg:'#edab64', glow:true, r:2.4 },
  christcrane: { ring:'#352c55', egg:'#7de4ff', glow:true, r:4.3, stones:true },
  dondolo: { ring: '#238878', egg: '#ffc248', glow: true, r: 3.2, stones: true },
  thistlehop: { ring: '#e8e0c8', egg: '#ffffff', glow: false, r: 1.2 },     // dandelion fluff around a burrow
  haybellow: { ring: '#d8b45a', egg: '#8fb8ff', glow: false, r: 3.0 },      // a ring of hay with fallen seed-bells
  conebrisk: { ring: '#7a5636', egg: '#b07a48', glow: false, r: 1.3 },      // a seed cache under twigs
  cragwhistle: { ring: '#8a8f96', egg: '#e9efe0', glow: false, r: 2.4, stones: true },  // a cairn with speckled eggs
  wickfrog: { ring: '#3d6e5a', egg: '#ffe9a8', glow: true, r: 1.2 },        // glowing frogspawn
  mossmantle: { ring: '#5f8a4a', egg: '#e6dcff', glow: true, r: 3.0 },      // a bed of lily pads
  cinderpip: { ring: '#4a3a36', egg: '#ff9e5a', glow: true, r: 1.2 },       // coal eggs in warm ash
  kilnhorn: { ring: '#6d4a3a', egg: '#c46a3a', glow: false, r: 2.8, stones: true },   // a warm flat rock
};
export function nest(kindId) {
  const n = NEST[kindId], g = new THREE.Group(), add = kit(g, 0.03);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(n.r, n.r * 0.22, 5, 14), toonMat(n.ring));
  ring.rotation.x = Math.PI / 2; ring.position.y = n.r * 0.12; addOutline(ring, 0.03); g.add(ring);
  if (n.stones) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new THREE.DodecahedronGeometry(n.r * 0.22, 0), toonMat(n.ring), Math.cos(a) * n.r, n.r * 0.15, Math.sin(a) * n.r); }
  const eggMat = n.glow ? toonMat(n.egg, { emissive: n.egg, emissiveIntensity: 0.5 }) : toonMat(n.egg);
  for (let i = 0; i < 3; i++) { const a = i * 2.1; const m = add(S(n.r * 0.18), eggMat, Math.cos(a) * n.r * 0.35, n.r * 0.16, Math.sin(a) * n.r * 0.35); m.scale.y = 1.25; }
  weld(g, new Set());
  return g;
}

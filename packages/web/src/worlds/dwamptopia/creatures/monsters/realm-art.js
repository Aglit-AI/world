// Realm giants. Everything rigid is merged by look.js per joint. Glow uses the
// same per-creature material as its weak point, including on the playable rig.
import * as THREE from 'three';
import { toonMat } from '../../../../rendering/toon.js';

const { sin, cos, PI } = Math, sides = [-1, 1];
const night = toonMat('#201831'), ivory = toonMat('#ffefce'), brass = toonMat('#ce8e45');
const gold = toonMat('#ffcf74'), wine = toonMat('#7d2942'), silver = toonMat('#b4d4db');

function joint(parent, x, y, z) {
  const node = new THREE.Group();
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}

function mesh(p, m, shape, x, y, z, w=1, h=1, d=1) {
  const obj = new THREE.Mesh(shape, m);
  obj.position.set(x,y,z);
  obj.scale.set(w,h,d);
  obj.userData.ink = .034;
  p.add(obj);
  return obj;
}
const oval = (p,m,x,y,z,w,h,d,n=10) => mesh(p,m,new THREE.SphereGeometry(1,n,Math.ceil(n*.65)),x,y,z,w,h,d);
const rock = (p,m,x,y,z,w,h,d) => mesh(p,m,new THREE.DodecahedronGeometry(1),x,y,z,w,h,d);
const cut = (p,m,x,y,z,w,h,d) => mesh(p,m,new THREE.OctahedronGeometry(1),x,y,z,w,h,d);
const band = (p,m,x,y,z,top,base,h,n=12) => mesh(p,m,new THREE.CylinderGeometry(top,base,h,n),x,y,z);
const rim = (p,m,x,y,z,r,t,n=18) => mesh(p,m,new THREE.TorusGeometry(r,t,5,n),x,y,z);

// Sweep a taper through the control points. Varying the diameter makes a
// continuous tusk, hook, lock of fur or wisp with a strong silhouette.
function sweep(p,m,points,r,tip=.025,segments=9,n=7) {
  const path = new THREE.CatmullRomCurve3(points.map(a => new THREE.Vector3(...a)));
  const g = new THREE.TubeGeometry(path,segments,1,n);
  const v = g.attributes.position, axis = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i=0; i<=segments; i++) {
    const t = i/segments;
    path.getPointAt(t,axis);
    for (let j=0; j<=n; j++) {
      const k = i*(n+1)+j;
      q.fromBufferAttribute(v,k).sub(axis).multiplyScalar(r+(tip-r)*t*t).add(axis);
      v.setXYZ(k,q.x,q.y,q.z);
    }
  }
  g.computeVertexNormals();
  return mesh(p,m,g,0,0,0);
}

// The mask is a separate pivot so all eye layers blink as one draw group.
function gaze(p,gem,span,y,z,r,angle=.28) {
  const eyes = joint(p,0,y,z);
  for (const s of sides) {
    for (const [m,dx,dz,w,h] of [[night,0,0,1.2,.96],[gem,.09,.31,.92,.73],[night,.14,.55,.29,.63],[ivory,-.04,.78,.17,.17]]) {
      const a = oval(eyes,m,s*(span+dx*r),m===ivory ? .23*r : 0,dz*r,w*r,h*r,r*(m===ivory ? .08 : .28));
      a.rotation.set(0,s*angle,s*.23,'YXZ');
    }
  }
  return eyes;
}

function mammoth({body,head,root,dark,trim,gem,legs}) {
  const umber = toonMat('#482535'), honey = toonMat('#c87d4f');
  oval(body,dark,0,.04,-.35,3.08,3.12,3.92,20);
  oval(body,trim,0,1.43,.3,2.97,2.26,3.36,18);
  oval(head,trim,0,.15,0,2.23,2.21,2.06,18);
  const eyes = gaze(head,gem,1.03,.12,1.76,.38,.44);
  const ears = [];
  for (const s of sides) {
    const ear = joint(head,s*1.68,.53,-.06);
    ears.push(ear);
    oval(ear,umber,s*.89,-.42,0,1.44,1.76,.51).rotation.z=-s*.46;
    oval(ear,wine,s*1.07,-.41,.32,1.08,1.31,.24).rotation.z=-s*.46;
    rim(ear,brass,s*1.79,-1.33,.27,.37,.082).rotation.y=s*.48;
    cut(ear,gem,s*1.79,-1.79,.27,.14,.29,.12);
    sweep(head,ivory,[[s,-.53,1.17],[s*1.83,-1.55,2.5],[s*2.65,-1.13,3.7],[s*2.76,.52,4.21],[s*1.99,1.55,4.12]],.49,.036,17,11);
    for (let j=0;j<3;j++) {
      const cuff = band(head,j===1?night:brass,s*(1.28+j*.133),-.98-j*.151,1.72+j*.19,.535,.53,.21);
      cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(.13*s,-.15,.19).normalize());
    }
    // Layer the mantle in overlapping locks. Long guard hairs flow back.
    for (let j=0;j<8;j++) {
      const z=2.6-j*.79, x=s*(2.94-.079*z*z);
      sweep(body,j%2?trim:dark,[[x*.85,.76,z],[x,-.16,z-.17],[x*.96,-1.98-.41*cos(j*3),z-.52]],.68,.025,5,7);
      sweep(body,j%2?honey:trim,[[x*.79,1.83,z],[x,1.11,z-.22],[x*1.1,-.63-.23*sin(j*4),z-.53]],.59,.025,5,7);
    }
    for (let i=0;i<3;i++) {
      sweep(head,i===1?honey:dark,[[s*(.27+i*.42),1.75,.59],[s*(.64+i*.5),1.41,1.38],[s*(1.45+i*.27),.53-i*.21,1.61-i*.34]],.51);
      sweep(head,i===1?trim:dark,[[s*(.92+i*.4),-.41,1.2],[s*(1.28+i*.34),-1.17,1.16],[s*(1.53+i*.36),-2.32+i*.17,.69]],.46);
    }
    oval(head,umber,s*1.1,.53,1.74,.69,.2,.26).rotation.z=s*.25;
    for (const z of [1.47,-1.55]) {
      const leg=joint(root,s*1.61,3.77,z); legs.push(leg);
      band(leg,dark,0,-1.55,0,1.13,.92,3.28);
      oval(leg,umber,0,-3.16,.19,1.03,.67,1.3);
      band(leg,brass,0,-2.69,0,.97,1,.22);
      for(let i=-1;i<=1;i++) oval(leg,ivory,.5*i,-3.41,1.25-.2*Math.abs(i),.28,.28,.24);
    }
  }
  const trunk=joint(head,0,-.12,1.86), tip=joint(trunk,0,-2.16,.52);
  sweep(trunk,trim,[[0,.21,-.2],[0,-1,.33],[0,-2.2,.51]],.7,.54,8,11);
  for(let i=0;i<4;i++) oval(trunk,dark,0,-.51-i*.41,.87+.055*i,.39,.073,.087);
  sweep(tip,dark,[[0,.08,0],[0,-1.41,.25],[0,-1.85,1.25],[0,-1.29,1.87]],.55,.39,12,11);
  oval(tip,honey,0,-1.29,1.87,.47,.27,.42);
  for(const s of sides) oval(tip,night,.19*s,-1.07,1.87,.12,.06,.17);
  rim(head,brass,0,1.04,1.67,.77,.13);
  return (t,b,w,d,f,blink) => {
    eyes.scale.y=blink;
    trunk.rotation.set(-.86*w+.11*b,0,.17*sin(t*1.8));
    tip.rotation.set(-.24-.55*w+.19*sin(t*1.8-.75),.27*sin(t*1.8-.92),0);
    for(let i=0;i<2;i++) ears[i].rotation.set(.12*b,(i?1:-1)*(.44+.22*b-.4*w+.42*d),0);
    head.rotation.z=.04*b+.14*f*sin(t*1.75);
  };
}

// A paired skin and ridge instead of a cone, for both the dorsal and tail fins.
function fin(p,m,profile,width) {
  const ring = profile.map(([y,z]) => [0,y,z]), triangles = [];
  const y=profile[0][0]+.11, z=profile[0][1]-.68;
  for(const side of sides) for(let i=0;i<ring.length;i++) {
    const a=ring[i], b=ring[(i+1)%ring.length];
    const front = side*((b[1]-a[1])*(z-a[2])-(b[2]-a[2])*(y-a[1]))>0;
    triangles.push(...(front?a:b),...(front?b:a),side*width,y,z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(triangles,3));
  g.computeVertexNormals();
  return mesh(p,m,g,0,0,0);
}

function shark({body,head,dark,trim,gem}) {
  const foam=toonMat('#d3ecde'), blue=toonMat('#477297');
  oval(body,dark,0,0,-.6,2.36,2.05,5.44,22);
  oval(body,trim,0,-.7,-.45,2.31,1.59,5.17,20);
  oval(body,foam,0,-1.32,.15,2.04,1.03,4.61,16);
  oval(head,dark,0,.14,.05,2.09,1.43,2.83,20);
  oval(head,blue,0,.21,1.04,1.91,.95,2.21,18);
  oval(head,trim,0,-.19,1.1,1.86,.66,2.06,18);
  const jaw=joint(head,0,-.61,-.66), flippers=[];
  oval(jaw,foam,0,-.33,1.83,1.93,.73,2.24,16);
  oval(jaw,wine,0,.05,1.79,1.7,.43,2.17,14);
  oval(head,night,0,-.7,1.08,1.77,.55,1.84,16);
  for(let i=-6;i<=6;i++) {
    const a=i*.208, x=1.72*sin(a), z=1.26+1.79*cos(a);
    band(head,ivory,x,-.76,z,.22,.014,.65-.15*Math.abs(sin(a)),5).rotation.x=-.14;
    band(jaw,ivory,x*.95,.37,z+.54,.014,.19,.59,5).rotation.x=-.19;
  }
  const eyes = gaze(head,gem,1.59,.28,2.09,.325,.81);
  fin(body,dark,[[1.44,1.08],[3.33,-.14],[4.11,-1.41],[2.88,-1.09],[1.65,-1.8]],.41);
  const tail=joint(body,0,.01,-3.17);
  oval(tail,dark,0,.14,-1.55,1.15,1.3,2.77,14);
  fin(tail,blue,[[0,-3],[1.36,-4.11],[2.92,-6.21],[1.13,-5.45],[0,-4.84],[-1.83,-5.84],[-1.08,-4.36]],.39);
  for(const s of sides) {
    oval(head,dark,s*1.47,.68,1.97,.63,.15,.27).rotation.set(0,s*.82,s*.29,'YXZ');
    oval(head,night,s*.73,.05,3.05,.17,.09,.19);
    const fan=joint(body,s*1.56,-.62,.33); flippers.push(fan);
    const blade=fin(fan,blue,[[0,1.04],[s*2.83,-.14],[s*4.69,-2.56],[s*2.59,-1.78],[0,-1.47]],.39);
    blade.rotation.z=-PI/2;
    sweep(fan,trim,[[0,0,1],[s*2.59,0,-.04],[s*4.67,0,-2.54]],.2,.026,8);
    for(let i=0;i<4;i++) {
      const z=2.31-i*.49, x=s*(2.05+.105*i);
      sweep(body,night,[[x*.94,.4,z],[x,0,z-.18],[x*.96,-.78,z]],.105,.034,5,5);
    }
    for(let i=0;i<6;i++) oval(body,i%3?trim:gem,s*(2.18-.035*i*i),.43+.17*cos(i*3),-.18-i*.71,.145,.11,.19,7);
  }
  return (t,b,w,d,f,blink) => {
    eyes.scale.y=blink;
    const wave=sin(t*2.69);
    jaw.rotation.x=.11+.58*w+.034*b+.075*f;
    tail.rotation.y=(.41+.17*f)*wave;
    body.rotation.z=.14*wave+.22*w;
    head.rotation.y=-.11*wave;
    for(let i=0;i<2;i++) flippers[i].rotation.z=(i?1:-1)*(-.23+b*.17+.35*w);
  };
}

function golem({body,head,dark,trim,gem,legs,root}) {
  const ash=toonMat('#302940'), crust=toonMat('#a38a83');
  rock(body,ash,0,-.14,0,2.61,2.42,1.89);
  rock(body,dark,0,1.12,-.23,3.3,1.58,1.93);
  rock(head,dark,0,.22,-.17,1.53,1.42,1.49);
  rock(head,night,0,.12,1.01,1.17,.87,.56);
  rock(head,trim,0,-.62,1.07,.92,.44,.7);
  rim(head,brass,0,.18,1.53,.54,.12,8);
  const eye=joint(head,0,.18,1.6);
  oval(eye,gem,0,0,0,.48,.48,.25);
  cut(eye,night,0,0,.24,.15,.4,.091);
  oval(eye,ivory,-.13,.17,.24,.088,.088,.06);
  rim(body,brass,0,.55,1.95,.91,.15,8);
  const arms=[], stacks=[];
  for (const s of sides) {
    rock(head,crust,.82*s,.85,.98,.97,.35,.76).rotation.z=.32*s;
    for(let i=0;i<3;i++) {
      const y=1.73-.97*i;
      rock(body,i===0?trim:dark,s*(1.95-.21*i),y,1.14,1.56-.22*i,.64,.79).rotation.z=s*.29;
      rock(body,gem,s*(1.88-.21*i),y-.29,1.71,1.03-.16*i,.095,.13).rotation.z=s*.29;
    }
    const chimney=joint(body,s*1.97,1.61,-.87); stacks.push(chimney);
    for(let i=0;i<3;i++) {
      const h=2.55-.47*i;
      band(chimney,dark,s*(i*.59-.22),h*.5,-i*.5,.43,.60,h,6);
      band(chimney,gem,s*(i*.59-.22),h,-i*.5,.36,.39,.16,6);
      band(chimney,trim,s*(i*.59-.22),h-.18,-i*.5,.49,.46,.21,6);
    }
    const arm=joint(body,s*3.03,1,0); arms.push(arm);
    rock(arm,trim,0,.12,-.04,1.52,1.45,1.62);
    rock(arm,dark,0,-1.1,0,.91,1.23,.98);
    for(let i=0;i<3;i++) {
      const x=s*(i*.68-.18);
      cut(arm,i===1?gem:crust,x,1.16-i*.18,0,.45,1.53-i*.27,.68).rotation.z=-s*(.29+i*.34);
      rock(arm,ash,x*.78,-.24,1.35,.16,.71-i*.11,.14).rotation.z=-s*.35;
    }
    // A split basalt sleeve over a hot core. The four knuckles line up
    // across the striking surface when the hammer arm comes down.
    band(arm,gem,0,-2.24,0,1,1.21,1.6,8);
    for (let i=0;i<3;i++) band(arm,i===0?crust:dark,0,-1.78-i*.62,0,1.26+i*.11,1.17+i*.11,.51,8);
    rock(arm,ash,0,-3.57,.32,1.4,.92,1.32);
    for(let i=0;i<4;i++) rock(arm,i%2?trim:dark,(i-1.5)*.57,-3.61,.97,.42,.62,.67);
    rock(arm,trim,-s*1.06,-3.43,.74,.51,.62,.68).rotation.z=-s*.46;
    const leg=joint(root,1.19*s,3.77,0); legs.push(leg);
    rock(leg,ash,0,-1.26,0,1.09,2.05,1.02);
    rock(leg,trim,0,-1.75,.61,1.13,.91,.83);
    band(leg,dark,0,-2.85,0,.97,1.2,1.71,7);
    for(let i=-1;i<=1;i++) rock(leg,trim,i*.61,-3.28,1-.14*Math.abs(i),.55,.54,.86);
  }
  return (t,b,w,d,f,blink) => {
    eye.scale.y=blink;
    for(let i=0;i<2;i++) {
      const s=i?1:-1;
      stacks[i].rotation.z=-s*(.19+.21*w+.13*f);
      stacks[i].scale.y=.77+.26*f+.15*w;
      arms[i].rotation.set(-.16-(i?2.43:1.47)*w+.11*b+.2*d,0,s*(.17+.54*w));
    }
    body.rotation.y=.36*w-.048*b;
  };
}

function lantern(parent,gem) {
  oval(parent,gem,0,-.91,0,.4,.6,.4);
  for(const y of [-.38,-1.46]) band(parent,brass,0,y,0,.39,.39,.14,8);
  for(const s of sides) {
    band(parent,night,s*.34,-.91,0,.047,.047,1.04,5);
    band(parent,brass,s*.16,-1.79,0,.06,.025,.59,5);
  }
  rim(parent,brass,0,-.16,0,.17,.04);
}

function spectre({body,head,dark,trim,gem,id}) {
  const ferry=id==='ferryman', lich=id==='lich';
  const edge=ferry?brass:lich?gold:silver;
  const arms=[], lights=[];
  oval(body,dark,0,.38,0,2.16,2.21,1.84,16);
  const cloak=joint(body,0,-.24,0);
  band(cloak,dark,0,-1.19,0,1.67,2.16,3.25,16);
  for(let i=0;i<13;i++) {
    const a=2*PI*i/13, x=sin(a), z=cos(a), len=3.95+.39*cos(5*a);
    const hem=cut(cloak,i%3?dark:trim,2*x,-2.01,2*z,.78,len*.55,.41);
    hem.rotation.set(-.21,a,0,'YXZ');
    if (i%2===0) cut(cloak,edge,2.31*x,-2.67,2.31*z,.14,.58,.12).rotation.y=a;
  }
  // Set the face deep into a lined hood. The Lich shows its skull, the
  // Ferryman wears a fired-clay mask, and the Reaper has an empty cowl.
  oval(head,dark,0,.16,-.07,1.61,1.73,1.54,16);
  oval(head,trim,0,.07,.61,1.48,1.58,1.13,16);
  oval(head,night,0,.04,.81,1.34,1.42,1.06,16);
  if (ferry||lich) {
    oval(head,ferry?brass:ivory,0,.15,1.37,1.1,1.13,.64,16);
    cut(head,night,0,-.33,2,.16,.26,.094);
    for(let i=-2;i<=2;i++) {
      if(ferry) cut(head,night,i*.242,-.57,1.82-.04*i*i,.084,.24,.11);
      else oval(head,ivory,i*.227,-.79,1.63-.047*i*i,.14,.38,.22,7);
    }
  } else sweep(head,dark,[[0,.62,-.25],[0,1.43,-1.05],[0,.57,-2.35],[0,-.51,-2.62]],1.11);
  const eyes=gaze(head,gem,.51,.18,ferry||lich?1.95:1.8,.355,.27);
  const crown=joint(head,0,.63,-1);
  if (ferry) {
    // Solar ferry halo, wide lacquered brim and braided tie.
    rim(crown,gem,0,0,0,2.48,.084,36);
    for(let i=-5;i<=5;i++) {
      const a=i*.31;
      cut(crown,i%2?brass:gold,2.59*sin(a),2.59*cos(a),0,.15,i%2 ? .43 : .93,.13).rotation.z=-a;
    }
    band(head,dark,0,1.73,0,.37,2.65,1.38,22);
    band(head,brass,0,1.04,0,2.57,2.71,.16,22);
    band(head,gem,0,2.27,0,.57,.74,.14,16);
  } else if (lich) {
    band(head,brass,0,1.14,0,1.52,1.43,.48);
    for(let i=0;i<10;i++) {
      const a=i*PI*.2;
      cut(head,gold,1.44*sin(a),1.56,1.44*cos(a),.4,i%2?1.11:1.71,.29).rotation.set(.19,a,0,'YXZ');
      cut(head,gem,1.73*sin(a),1.43,1.73*cos(a),.17,.41,.13).rotation.y=a;
    }
    rim(crown,gem,0,0,0,2.14,.047,32);
    for(let i=0;i<8;i++) cut(crown,silver,2.13*sin(i*PI/4),2.13*cos(i*PI/4),0,.13,.43,.09).rotation.z=-i*PI/4;
  } else {
    rim(crown,trim,0,0,0,2.07,.12,30);
    for(let i=-2;i<=2;i++) cut(crown,gem,i*.63,2.09-.11*i*i,0,.12,.37,.1).rotation.z=-i*.35;
  }
  rim(body,edge,0,.55,1.84,.84,.11);
  for(const s of sides) {
    for(let j=0;j<3;j++) {
      sweep(body,j===0?edge:trim,[[s*1.79,1.67-j*.41,.37],[s*1.13,1.36-j*.42,1.42],[s*.29,.86-j*.49,1.82]],.16,.11,6);
    }
    const arm=joint(body,s*1.89,1.01,0); arms.push(arm);
    oval(arm,dark,0,-1.14,.13,.72,1.61,.77);
    band(arm,trim,0,-1.97,.27,.69,1.09,1.68);
    band(arm,edge,0,-2.61,.27,1.09,1.13,.21);
    for(let j=0;j<3;j++) {
      const a=rock(arm,j===1?edge:trim,s*.23,.32-.32*j,0,1.41-j*.13,.52,1.31-j*.06);
      a.rotation.z=s*(.31-.08*j);
      const x=s*(.31+j*.29);
      sweep(arm,j===0?gem:edge,[[x,.43,0],[x+.35*s,1.13,-.29],[x+.69*s,1.54+.34*j,-.84]],.22);
    }
    oval(arm,night,0,-3.01,.61,.69,.61,.68);
    for(let i=-1;i<=1;i++) sweep(arm,ivory,[[i*.32,-2.84,.98],[i*.34,-3.26,1.24],[i*.26,-3.56,1.03]],.15,.078,5);
    const light=joint(body,s*2.84,1.18,-1.43); lights.push(light);
    if(ferry) lantern(light,gem);
    else {
      sweep(light,gem,[[0,0,0],[s*.25,.43,0],[-s*.12,.96,0],[0,1.29,-.16]],.29);
      rim(light,edge,0,.24,0,.54,.052);
    }
  }
  // Hold the weapon below the palm. Offset the blade to clear the hood.
  const hand=arms[1];
  band(hand,brass,.31,-.73,1.18,.14,.17,7.27);
  for(let i=0;i<4;i++) band(hand,edge,.31,2.49-i*.26,1.18,.22,.22,.12);
  if (ferry) {
    cut(hand,trim,.31,4,1.18,.87,2.39,.34);
    cut(hand,gem,.31,4,1.47,.21,1.68,.13);
    rim(hand,brass,.31,-4.08,1.18,.46,.11);
  } else if (lich) {
    rim(hand,gold,.31,3.31,1.18,.88,.12,8);
    cut(hand,gem,.31,3.31,1.18,.48,.69,.49);
    for(const s of sides) cut(hand,ivory,.31+s*.87,3.69,1.18,.21,1.02,.17).rotation.z=-s*.35;
  } else {
    // Forged crescent, broad at the socket and sweeping down to a fine edge.
    for(const [m,y,r] of [[silver,0,.48],[gem,-.34,.13]]) {
      sweep(hand,m,[[.12,2.46+y,1.18],[2.1,2.56+y,1.16],[3.79,1.62+y,1.08],[4.65,-.83,1.03]],r,.02,15);
    }
    rim(hand,brass,.31,2.5,1.35,.49,.12);
    cut(hand,gem,.31,2.5,1.52,.34,.45,.28);
  }
  return (t,b,w,d,f,blink) => {
    eyes.scale.y=blink;
    crown.rotation.z=lich?t*.39:.091*b;
    crown.scale.setScalar(1+.18*w+.12*f-.27*d);
    cloak.rotation.set(.19+.12*sin(t*1.93-.57)+.21*w,.16*b,.07*b);
    head.rotation.z=.09*b;
    for(let i=0;i<2;i++) {
      const s=i?1:-1;
      arms[i].rotation.set(-.34-(i ? .69 : 1.47)*w+.12*b,.21*s*w,s*(.28+.41*w));
      lights[i].position.set(s*(3.12+.59*w+.87*f),1.09+.35*sin(t*2.51+s)+w+.78*f,-1.12+.41*b);
      lights[i].rotation.z=.17*sin(t*2.1+s);
      lights[i].scale.setScalar(.86+.36*f+.24*w-.4*d);
    }
  };
}

export function realmRig(root,id,palette,gem) {
  const base=id==='megalodon'?3.15:id==='mammoth'?4.7:4.5;
  const body=joint(root,0,base,0), legs=[];
  const [hy,hz,wy,wz] = id==='megalodon' ? [0,3.6,-.59,5.94] :
    id==='mammoth' ? [1.15,2.55,2.13,4.15] : [2.6,.3,.55,2.1];
  const head=joint(body,0,hy,hz), weak=joint(body,0,wy,wz), tell=joint(weak,0,0,0);
  cut(tell,gem,0,0,0,.77,.77,.68);
  const build=id==='basaltgolem'?golem:id==='megalodon'?shark:id==='mammoth'?mammoth:spectre;
  const pose=build({root,body,head,legs,id,gem,dark:toonMat(palette[0]),trim:toonMat(palette[1])});
  let charge=0, collapse=0, fury=0;
  function dragonPose({dt,phase=0,down=false,windup=0,time=0}) {
    const k=1-Math.exp(-dt*10);
    charge+=(windup-charge)*k;
    collapse+=((down?1:0)-collapse)*k;
    fury+=(Math.min(1,phase*.5)-fury)*(1-Math.exp(-dt*3));
    const beat=sin(time*2.26), blink=Math.min(1,Math.abs(time%4.67-3.2)/.104);
    body.position.y=base+beat*(legs.length ? .095 : .32)-.62*collapse;
    body.rotation.x=.32*collapse-.13*charge;
    pose(time,beat,charge,collapse,fury,(.11+.89*blink)*(1-.61*collapse-.16*charge));
  }
  dragonPose({dt:0});
  return {body,head,legs,weak,tell,tellMat:gem,dragonPose};
}

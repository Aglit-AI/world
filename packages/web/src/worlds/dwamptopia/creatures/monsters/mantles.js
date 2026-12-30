// Sculpted plumage, regalia and living armor. A fan is one vertex-painted
// surface per shoulder, with its hinge at the attachment, not at world origin.
import * as T from 'three';
import { mergeGeometries, part, toonMat } from '../../../../rendering/toon.js';
const paint = toonMat('#ffffff', { vertexColors:true });
const gem = new T.OctahedronGeometry(1);
const tau = Math.PI*2;

// Follow the spine with a ridged elliptical section. The narrow line along
// each face catches light like a feather shaft or the bevel of a metal plate.
function blade(points, width, depth, colors, ref=[0,0,1], horn=false) {
  const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  const geo = new T.BufferGeometry(), pos=[], tint=[], idx=[];
  const [base, mid, tip] = colors.map(c=>new T.Color(c));
  const normal = new T.Vector3(...ref), sides=8, rows=10;
  for(let j=0;j<=rows;j++) {
    const t=j/rows, p=path.getPoint(t), tangent=path.getTangent(t);
    const u=new T.Vector3().crossVectors(tangent,normal).normalize();
    const v=new T.Vector3().crossVectors(u,tangent);
    const w=horn ? (1-t)**.68 : Math.sin(Math.PI*t)**.74*(1.16-.32*t);
    const c=t<.6 ? base.clone().lerp(mid,t/.6) : mid.clone().lerp(tip,(t-.6)/.4);
    for(let i=0;i<sides;i++) {
      const a=tau*i/sides, ridge=i===2 || i===6;
      const q=p.clone().addScaledVector(u,width*w*Math.cos(a)).addScaledVector(v,depth*w*Math.sin(a)*(ridge?1.38:1));
      pos.push(q.x,q.y,q.z);
      const tone=c.clone().lerp(tip,ridge ? .36 : 0).multiplyScalar(i%4===0 ? .62 : 1);
      tint.push(tone.r,tone.g,tone.b);
      if(j) {
        const k=(j-1)*sides+i, l=(j-1)*sides+(i+1)%sides;
        idx.push(k,k+sides,l,l,k+sides,l+sides);
      }
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
function mount(parent,parts,x=0,y=0,z=0) {
  const m=new T.Mesh(mergeGeometries(parts),paint);
  m.position.set(x,y,z);parent.add(m);return m;
}
const jewel=(x,y,z,r,color)=>part(gem,color,{x,y,z,sx:r,sy:r*1.6,sz:r*.72});
const gold=['#71371e','#df923b','#fff2a4'];
const dusk=['#130e31','#463789','#c081ff'];
const snow=['#243956','#61accc','#eeffff'];
const leaf=['#193441','#338373','#d7f47b'];

function plumage(r,night) {
  const wings=[], plume=[], tones=night?dusk:snow;
  for(const s of [-1,1]) {
    const parts=[];
    for(let i=0;i<9;i++) {
      const a=.18+i*.162, x=s*Math.sin(a), y=-Math.cos(a), len=(night?2.78:2.25)-.055*i;
      const quill=(t,z)=>[x*t,y*t+.18*t*t,z];
      parts.push(blade([[0,0,0],quill(.72,.06),quill(len*.7,-.2),quill(len,-.82)],.255,.085,i%3?tones:night?snow:leaf));
      parts.push(blade([[0,0,.08],quill(.56,.25),quill(len*.57,.14)],.19,.09,i%2?tones:gold));
      if(i%2===0) parts.push(jewel(...quill(len*.65,.025),.07,night?'#ffc872':'#fffde2'));
    }
    wings.push(mount(r.body,parts,s*.92,.38,-.24));
    for(let i=0;i<3;i++) plume.push(blade([[s*.24,.22,0],[s*(.5+i*.12),.68,-.28],[s*(.58+i*.24),1.12-i*.25,-.91]],.105,.07,i===1?gold:tones));
  }
  // Taper the bib down the curve of the breast. Keep the long outer
  // feathers behind the flute when the bird drops its head to strike.
  const bib=[];
  for(let i=-4;i<=4;i++) {
    const x=i*.206, lift=Math.abs(i)*.085;
    const breast=(u,y)=>[u,y,.08+1.475*Math.sqrt(Math.max(0,1-(u/1.225)**2-(y/1.15)**2))];
    bib.push(blade([breast(x,.68-lift),breast(x,.28),breast(x*.88,-.14),breast(x*.65,-.84+lift)],.152,.07,i%2?tones:night?gold:snow));
  }
  mount(r.body,bib);
  mount(r.head,plume);
  return (t,open,w,hit)=>{
    for(let i=0;i<2;i++) {
      const side=i?1:-1, fan=.23+.65*open+.09*Math.sin(t*2.6);
      wings[i].rotation.set(.34+.42*hit,side*(1.02-.94*fan),side*(fan+.18*w),'YXZ');
    }
  };
}

function garden(r,dark) {
  const petals=[], sprigs=[], flower=dark?['#481547','#bc357b','#ffb1ba']:['#49418c','#9583dc','#fff8ec'];
  for(let i=0;i<12;i++) {
    const a=tau*i/12, x=Math.sin(a),z=Math.cos(a);
    const radial=(d,y)=>[x*d,y,z*d];
    petals.push(blade([radial(.28,0),radial(.84,.27),radial(1.46,.13),radial(1.83,.46)],.34,.12,i%2?flower:dark?dusk:leaf,[0,1,0]));
    if (z > .8) continue; // Leave the face and blinking eyelids clear.
    sprigs.push(blade([radial(.64,1.35),radial(1.26,1.17),radial(1.78,.42),radial(2.09,-.46)],.31,.1,dark?dusk:leaf,[0,1,0]));
    sprigs.push(jewel(x*2.09,-.49,z*2.09,.088,dark?'#ffb6cc':'#bcffed'));
  }
  mount(r.body,sprigs);
  const bloom=mount(r.weak,petals);
  return (t,open,w,hit)=>{
    bloom.rotation.y=.12*Math.sin(t)+w*.45;
    bloom.scale.set(.6+open*.54,1.2-.6*open+.24*hit,.6+open*.54);
  };
}

function ram(r,ash,hay) {
  const antlers=[], locks=[], shoulders=[];
  const plate=ash?['#241834','#5b3551','#ff8553']:hay?gold:['#65282a','#bf4f2d','#ffda79'];
  const hot=ash?'#ff7343':hay?'#86e4fb':'#ffdc81';
  for(const s of [-1,1]) {
    const armor=[];
    if(ash) {
      antlers.push(blade([[s*.47,.48,0],[s*1.15,.95,-.48],[s*1.76,1.39,-.68],[s*1.92,2.04,-.24]],.32,.28,plate,[0,0,1],true));
      antlers.push(blade([[s*1.07,.94,-.47],[s*1.13,1.52,-.7],[s*.88,1.93,-.98]],.18,.16,gold,[0,0,1],true));
    }
    for(let i=0;i<6;i++) {
      const z=.85-i*.38, h=.86-.13*Math.abs(i-2);
      armor.push(blade([[0,0,z],[s*.48,h*.72,z-.13],[s*.93,h,z-.34],[s*(hay ? .92 : 1.24),h+.48,z-.69]],hay ? .145 : .26,.145,i%2?plate:hay?leaf:gold));
      armor.push(blade([[0,0,z],[s*.56,-.21,z],[s*.82,-.84,z-.17],[s*.72,-1.37,z-.46]],.27,.11,i%2?plate:hay?gold:dusk,[1,0,0]));
      if(i%2) armor.push(jewel(s*.855,-.75,z-.12,.102,hot));
    }
    shoulders.push(mount(r.body,armor,s*.96,.59,0));
    for(let i=0;i<5;i++) {
      const x=s*(.24+i*.148);
      locks.push(blade([[x,-.27,.42],[x*1.16,-.69,.61],[x*.83,-1.45+i*.15,.4]],.16,.1,hay?gold:plate));
    }
    locks.push(blade([[0,.54,.79],[s*.4,.56,.82],[s*.89,.31,.46]],.11,.072,gold));
  }
  locks.push(jewel(0,.5,hay ? .92 : .86,.16,hot));
  mount(r.head,locks);
  const horns=ash?mount(r.head,antlers):null;
  return (t,open,w,hit)=>{
    for(let i=0;i<2;i++) shoulders[i].rotation.z=(i?1:-1)*(.04*Math.sin(t*2)+.3*open-.17*hit);
    if(horns) horns.scale.y=.8+.24*open+.1*w;
  };
}

function court(r) {
  const cape=[], collars=[];
  for(let i=-9;i<=9;i++) {
    const a=i*.188, x=Math.sin(a),z=-Math.cos(a), l=4.74-.68*Math.abs(x);
    const at=(d,y)=>[x*d,y,z*d];
    cape.push(blade([at(1.05,0),at(1.75,-.86),at(2.03,-2.67),at(2.82,-l)],.39,.22,i%2?dusk:['#321346','#872958','#ffc073'],[0,1,0]));
    cape.push(jewel(...at(2.79,-l),.115,'#ffc965'));
  }
  for(let i=0;i<16;i++) {
    const a=tau*i/16, x=Math.sin(a),z=Math.cos(a);
    collars.push(blade([[x*.87,4,z*.87],[x*1.54,4.88,z*1.54],[x*1.86,5.48,z*1.86]],.305,.16,i%2?gold:snow,[0,1,0]));
  }
  mount(r.body,collars);
  const train=mount(r.body,cape,0,5.1,0);
  return (t,open,w,hit)=>{
    train.rotation.x=.055*Math.sin(t*2)+.22*open;
    train.rotation.y=.09*Math.sin(t*1.36)+.33*w-.2*hit;
  };
}

export function dressBoss(r,id) {
  let pose;
  switch(id) {
    case 'nightflute': case 'cragwhistle': pose=plumage(r,id==='nightflute');break;
    case 'gloomlily': case 'mossmantle': pose=garden(r,id==='gloomlily');break;
    case 'ashhorn': case 'haybellow': case 'kilnhorn': pose=ram(r,id==='ashhorn',id==='haybellow');break;
    case 'christcrane': pose=court(r);break;
    default:return r;
  }
  let open=.12;
  r.mantlePose=(dt,t,w,stage,hit,down)=>{
    const target=down?0:Math.min(1,.12+.29*stage+w*.83+.58*hit);
    open+=(target-open)*(1-Math.exp(-dt*(target>open?10:4)));
    pose(t,open,w,hit);
  };
  return r;
}

// Alexjen: a little prawn living inside an acorn. Bake each moving part into
// one vertex-coloured mesh, shared between the picker, players and pets.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { limbed } from './limbs.js';

let kit;
function buildKit() {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.63 });
  const parts = {};
  const salmon = 0xff805e, coral = 0xe95148, cream = 0xffe3af, cocoa = 0x804127, honey = 0xd88739, ink = 0x301934;
  const oval = (color, x,y,z, rx,ry,rz, pitch = 0, roll = 0) =>
    tint(new THREE.SphereGeometry(1, 16, 10).scale(rx,ry,rz).rotateX(pitch).rotateZ(roll).translate(x,y,z),color);
  const curve = (color,radius,...points) =>
    tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v => new THREE.Vector3(...v))), 12, radius, 6),color);
  function tint(geo, color) {
    const c = new THREE.Color(color), n = geo.attributes.position.count, data = new Float32Array(n*3);
    for (let i=0; i<n; i++) c.toArray(data, i*3);
    geo.setAttribute('color', new THREE.BufferAttribute(data, 3));
    return geo;
  }
  function bake(name, pieces) {
    parts[name] = mergeGeometries(pieces);
    for (const geo of pieces) geo.dispose();
  }
  const body = [oval(honey, 0,0,0, .43,.41,.46), oval(cream, 0,-.05,.23, .36,.35,.29)];
  const face = [
    oval(salmon, 0,0,0, .46,.38,.41),
    oval(cream, 0,-.12,.097, .43,.26,.34),
    oval(cocoa, 0,.205,-.04, .51,.24,.49),
    oval(0x9b542d, 0,.18,-.035, .526,.084,.506),
    curve(cocoa,.036, [0,.37,-.05],[.02,.49,-.09],[.09,.58,-.09]),
    oval(0x84c854,-.09,.5,-.07,.16,.054,.089,0,-.49),
    curve(ink,.012, [-.067,-.131,.437],[0,-.165,.435],[.067,-.131,.437])
  ];
  const eyes = [];
  for (const s of [-1,1]) {
    for (let j=0; j<3; j++) body.push(oval(salmon, .32*s,-.222,.18-.17*j,.072,.156,.068, .26,-s*.35));
    for (let j=0; j<4; j++) {
      const a = s*(j+.5)*Math.PI/4, x = Math.sin(a), z = Math.cos(a);
      body.push(curve(0xae6228,.011,[x*.33,-.248,z*.368],[x*.433,0,z*.462],[x*.34,.25,z*.368]));
    }
    face.push(oval(0xff907b, s*.3,-.13,.351,.068,.036,.022));
    face.push(curve(coral,.013,[s*.33,.1,.21],[s*.46,.324,.325],[s*.67,.458,.285],[s*.76,.4,.26]));
    face.push(oval(0xffc14f,s*.76,.4,.26,.039,.044,.039));
    eyes.push(oval(ink,s*.189,0,.388,.076,.104,.061),
      oval(0xffffff,s*.189-.017,.035,.444,.026,.029,.014),
      oval(0xffddaf,s*.189+.015,-.039,.444,.012,.012,.009));
    bake('claw'+s, [
      oval(coral,0,0,.105,.069,.076,.164,-.08),
      oval(salmon,s*.04,.067,.257,.103,.146,.114,-.38,-s*.29),
      oval(0xffab77,-s*.068,.032,.291,.054,.091,.076,.25,s*.48)
    ]);
  }
  bake('eyes',eyes);
  bake('head',face);
  bake('body',body);
  const tail = [];
  for (let j=0; j<5; j++) {
    const a = j*.44, size=.232-j*.021;
    tail.push(oval(j%2 ? 0xffb383 : salmon,0,.346*(1-Math.cos(a)),-.35*Math.sin(a),size,size*.79,size*.87,a));
  }
  for (const s of [-1,0,1]) tail.push(oval(coral,s*.117,.55,-.29,.09,.202,.061,.38,-s*.61));
  bake('tail',tail);
  bake('foot',[oval(salmon,0,-.128,.023,.122,.126,.17),oval(cream,0,-.18,.052,.126,.06,.16)]);
  return {parts,material};
}

export function make(kind, choice, scene) {
  const {parts,material} = kit ??= buildKit();
  const root = new THREE.Group();
  root.name = 'shape:alexjen';
  function piece(parent, name, x,y,z) {
    const mesh = new THREE.Mesh(parts[name],material);
    mesh.position.set(x,y,z); parent.add(mesh); return mesh;
  }
  const body = piece(root,'body',0,.535,0), head = piece(body,'head',0,.395,.21);
  const eyes = piece(head,'eyes',0,-.022,0), tail = piece(body,'tail',0,-.036,-.365);
  const legs = [-1,1].map(s=>piece(root,'foot',s*.18,.25,.025));
  const claws = [-1,1].map(s=>piece(body,'claw'+s,s*.378,.013,.21));
  const rig = limbed(kind, scene, {root, body, head, tail, legs, leg:.25, gait:'hop'});
  const update = rig.update;
  let clock = 0;
  rig.update = (dt,st) => {
    update(dt,st); clock += dt;
    const pulse = st.act ? Math.sin(Math.PI*st.act.p) : 0;
    const swim = st.state === 'swim';
    eyes.scale.y = st.state === 'dead' ? .09 : Math.min(1, .09+Math.abs(clock%3.79-2.8)*13);
    tail.rotation.x += .16*Math.sin(clock*3.7) + (swim ? .46*Math.sin(clock*10) : 0);
    for (let i=0;i<2;i++) {
      const side = i ? 1 : -1;
      claws[i].rotation.x = .17*Math.sin(clock*4+side) - pulse*.65;
      claws[i].rotation.z = side*(.17+.17*Math.sin(clock*3) + (swim ? .58*Math.cos(clock*8) : 0));
      claws[i].position.z = .21+.24*pulse;
    }
  };
  return rig;
}

import {golfParty} from './palmGolf.js';
// Palm Beach, local +X east, +Z south. HABS FL-195, architectural description.
// Envelope and bay spacing estimated from aerial and club views. Private rooms
// stay closed. The lawn, gallery and vegetation share the live terrain datum.
import * as T from 'three';
import {box,round} from '../../climb/solids.js';
import {palmPaint,palmShape} from '../palms.js';

const wings=[
  // east, south, width, depth, eave, rotation around Y
  [0,0,16,28,10,0],
  ...[-1,1].flatMap(s=>[[-5,17*s,14,13,8,-s*.58],[-16,22*s,15,11,6.7,0],[-30,22*s,14,12,6,0]]),
  [-50,22,26,12,6,0],[-48,-29,24,9,5.5,0],
  [-55,-40,9,19,5.2,0],[-17,-36,11,27,6.4,0],
  [7,-31,11,10,5.5,0],[5,-23,5,9,5,0],[11,-11,7,12,6.2,0],
  [-21,33,11,16,7,0],[-8,26,18,9,6.2,-.7]
];
const models=wings.map(([x,z,w,d,h,a])=>({base:-3,h:h+3,poly:
  [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
    x+u*w/2*Math.cos(a)+v*d/2*Math.sin(a),z+v*d/2*Math.cos(a)-u*w/2*Math.sin(a)])}));
export default {models};
export function covers(b,cx,cz){
  const ring=b.rim?.[0];
  if(!ring?.length||Math.abs(b.x-cx)>55||Math.abs(b.z-cz)>55)return false;
  const xs=ring.map(q=>q[0]-cx),zs=ring.map(q=>q[1]-cz);
  // OpenFreeMap, OSM contributors, Dec 2026. Keep separate annexes and ballroom.
  return Math.max(Math.abs(Math.min(...xs)+65),Math.abs(Math.max(...xs)-15),
    Math.abs(Math.min(...zs)+51),Math.abs(Math.max(...zs)-46))<4;
}
export const paved=(x,z)=>x> -40&&x<55&&z> -22&&z<30;
const ivory=0xffedcc, stone=0xe6b48b, sand=0xffcf9f, ochre=0xbb8055,
  wood=0x643c32, tile=0xb94f32, bronze=0x3e4140, blue=0x285468;
const up=new T.Vector3(0,1,0);

function batch(parent){
  const groups=new Map(),obj=new T.Object3D();
  const geometries={
    block:new T.BoxGeometry(),oval:new T.SphereGeometry(.5,16,12),
    post:new T.CylinderGeometry(.5,.5,1,16),hip:new T.CylinderGeometry(.14,.707,1,4).rotateY(Math.PI/4),
    glass:new T.BoxGeometry()
  };
  function add(kind,c,x,y,z,w,h,d,a=0){
    obj.position.set(x,y,z);obj.scale.set(w,h,d);
    if(typeof a==='number')obj.rotation.set(0,a,0);else obj.quaternion.copy(a);
    obj.updateMatrix();
    if(!groups.has(kind))groups.set(kind,[]);
    groups.get(kind).push([obj.matrix.clone(),c]);
  }
  function rod(c,p,q,r){
    const v=new T.Vector3(...q).sub(new T.Vector3(...p)),length=v.length();
    add('post',c,...p.map((n,i)=>(n+q[i])/2),r,length,r,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function finish(){
    for(const [kind,rows] of groups){
      const glass=kind==='glass';
      const mat=new T.MeshStandardMaterial({roughness:glass?.18:.82,metalness:glass?.35:0});
      const m=new T.InstancedMesh(geometries[kind],mat,rows.length);
      m.name='palm-beach/'+parent.name+'/'+kind;
      m.userData={glass,lightSource:false};
      rows.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(c))});
      m.castShadow=!glass;m.receiveShadow=true;parent.add(m);
    }
  }
  return {add,rod,finish};
}

export function ordinary(){
  const root=new T.Group(),piers=[],grounded=[];
  root.name='estate';
  const {add,rod,finish}=batch(root);
  function facade(x,z,a){
    const c=Math.cos(a),s=Math.sin(a);
    const pt=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
    const block=(color,u,y,v,w,h,d)=>add('block',color,...pt(u,y,v),w,h,d,a);
    function arch(u,y,v,r,color){
      let last;
      for(let i=0;i<=16;i++){
        const t=i*Math.PI/16,p=pt(u+r*Math.cos(t),y+r*Math.sin(t),v);
        if(last)rod(color,last,p,.19);
        last=p;
      }
      block(ochre,u,y+r,v,.26,.34,.24);
    }
    function bay(u,y,w,h){
      block(wood,u,y+h/2,.04,w+.21,h+.18,.14);
      add('glass',blue,...pt(u,y+h/2,.13),w,h,.055,a);
      for(const k of [-1,0,1])block(ivory,u+k*w/2,y+h/2,.18,.07,h,.08);
      for(const k of [.33,.66,1])block(ivory,u,y+h*k,.18,w,.064,.08);
      block(ivory,u,y-.1,.2,w+.42,.2,.44);
      for(const k of [-1,1])block(sand,u+k*(w/2+.14),y+h/2,.12,.17,h+.2,.23);
    }
    return {pt,block,bay,arch};
  }
  function roof(x,z,w,d,y,a,rise){
    const {block,pt}=facade(x,z,a);
    block(wood,0,y,0,w+.95,.25,d+.95);
    block(ivory,0,y-.29,0,w+.56,.32,d+.56);
    add('hip',tile,x,y+rise/2,z,w+1.3,rise,d+1.3,a);
    // Raised clay pans and the four hip caps follow the roof pitch.
    for(const side of [-1,1])for(const axis of [0,1]){
      const L=(axis?d:w)+1.3,D=(axis?w:d)+1.3;
      const p=(u,v,h)=>pt(axis?v:u,y+h,axis?u:v);
      for(let i=0,n=Math.ceil(L/.32);i<=n;i++){
        const u=L*(i/n-.5),k=Math.max(.198,2*Math.abs(u)/L);
        if(k<1)rod([0xce6541,0xd4734d,0xb95938][i%3],p(u,side*D/2,0),p(u,side*D*k/2,rise*(1-k)/.802),.105);
      }
      rod(0xdc8051,p(L/2,side*D/2,0),p(L*.099,side*D*.099,rise),.26);
    }
  }
  for(const [x,z,w,d,h,a] of wings){
    const f=facade(x,z,a);
    f.block(stone,0,(h-4)/2,0,w,h+4,d);
    f.block(ochre,0,.22,0,w+.23,.44,d+.23);
    roof(x,z,w,d,h,a,Math.min(w,d)*.18);
    for(let side=0;side<4;side++){
      const angle=a+side*Math.PI/2,L=side%2?d:w,D=side%2?w:d;
      const face=facade(x+Math.sin(angle)*D/2,z+Math.cos(angle)*D/2,angle);
      const n=Math.floor(L/3.25);
      for(let j=0;j<n;j++){
        const u=L*((j+.5)/n-.5);
        face.bay(u,.63,1.6,2.7);
        if(h>=6.7)face.bay(u,h-2.66,1.25,1.7);
        if(h>=8)face.arch(u,3.4,.19,1.04,ivory);
      }
    }
  }
  // Two shaded, open-sided walks. The ground-level spans are unobstructed.
  for(const side of [-1,1]){
    const f=facade(side*8,0,side*Math.PI/2);
    for(const y of [4.94,9.6]){
      f.block(sand,0,y,1.85,28.5,.34,3.85);
      f.block(ivory,0,y-.2,3.7,28.6,.16,.29);
      for(let j=-4;j<=4;j++){
        const u=j*3.5,[x,,z]=f.pt(u,0,3.4);
        const lo=y<5?-2:5;
        add('post',ivory,x,(lo+y)/2,z,.5,y-lo,.5);
        if(y<5)piers.push([x,z]);
        for(const h of [lo<0?.24:5.29,y-1.82])f.block(sand,u,h,3.4,.79,.4,.79);
        if(j===4)continue;
        f.arch(u+1.75,y-1.88,3.4,1.54,ivory);
        if(y>5){
          f.block(ivory,u+1.75,6.06,3.4,3.5,.16,.38);
          for(let k=1;k<12;k++)add('oval',sand,...f.pt(u+3.5*k/12,5.58,3.4),.17,1,.17);
        }
      }
    }
    roof(side*10,0,3.9,28,9.98,0,.77);
  }
  // Campanile, inset loggia, paired openings and broad tiled crown.
  const tx=-5,tz=11;
  add('block',sand,tx,14.22,tz,7.8,12.44,7.8);
  for(const h of [12,16.2,16.6,20.4])add('block',ivory,tx,h,tz,8.37,.22,8.37);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,f=facade(tx+3.9*Math.sin(a),tz+3.9*Math.cos(a),a);
    for(const u of [-2.19,0,2.19]){
      f.bay(u,12.93,.72,1.72);f.bay(u,17,1.38,2.08);
      f.arch(u,19.05,.23,.86,ivory);
    }
    for(let k=-5;k<=5;k++)f.block(wood,k*.74,20.18,.24,.23,.36,.84);
  }
  roof(tx,tz,8.5,8.5,20.85,0,2);
  add('post',bronze,tx,23.64,tz,.09,1.65,.09);
  add('oval',0xe9b552,tx,24.42,tz,.33,.4,.33);
  // Terra-cotta urns with clipped foliage and flowering borders along the arcade.
  for(const side of [-1,1])for(const z of [-10.5,-7,7,10.5]){
    const x=side*12.35;
    add('post',ochre,x,.13,z,.56,.26,.56);
    add('oval',tile,x,.48,z,.83,.85,.83);
    add('post',0xdc8553,x,.86,z,.92,.13,.92);
    add('oval',0x326840,x,1.13,z,1.07,.87,1.07);
    for(let j=0;j<17;j++){
      const a=j*2.4,h=j/17,r=.53*Math.sqrt(1-h*h);
      add('oval',j%3?0xec5773:0xffada1,x+r*Math.cos(a),1.14+h*.43,z+r*Math.sin(a),.17,.14,.18);
    }
    piers.push([x,z,1.46]);
  }
  // Preserve a continuous opening beneath the lintel, including the crown.
  for(const side of [-1,1]){
    const f=facade(side*8,0,side*Math.PI/2);
    for(let j=-4;j<4;j++)for(const y of [4.94,9.6]){
      for(let k=-8;k<=8;k++){
        const u=k*.18,h=1.88-Math.sqrt(1.54**2-u*u);
        f.block(sand,j*3.5+1.75+u,y-h/2,3.4,.181,h,.17);
      }
    }
  }
  finish();
  const palm=palmShape(false,0),paint=palmPaint();
  function groundGroup(name,x,z){
    const g=new T.Group();g.name=name;g.position.set(x,0,z);grounded.push(g);root.add(g);return g;
  }
  for(const [i,[x,z]] of [[16,-19],[20,-22],[31,-21],[46,-20],[53,-15],[53,6],[50,26],[41,29],[17,26],[-16,-6],[-21,10],[-56,-10],[-55,12]].entries()){
    const m=new T.Mesh(palm,paint);
    m.rotation.y=i*2.399;m.scale.set(1.18,1.3+.4*Math.sin(i*4),1.18);m.castShadow=true;
    groundGroup('palm',x,z).add(m);
  }
  standBag(groundGroup);
  const pin=groundGroup('pin',28.64,-.35),b=batch(pin);
  b.add('post',0xfaf4e4,0,1.07,0,.035,2.14,.035);
  b.add('post',0x313128,0,.056,0,.112,.025,.112);
  for(let i=0;i<12;i++)
    b.add('block',i%2?0xd53537:0xc62730,i*.051,1.94,.047*Math.sin(i*.62),.065,.36-i*.019,.04);
  b.finish();
  const turf=new T.PlaneGeometry(34,36,68,72).rotateX(-Math.PI/2);
  const pos=turf.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i);
    const r=Math.hypot(x/9,z/7);
    const tone=r>1.09?0x6b9a46:r>1?0x598435:Math.floor(x*.7)%2?0x92ba59:0x99be61;
    colors.push(...new T.Color(tone).multiplyScalar(.98+.025*Math.cos(31*i)).toArray());
  }
  turf.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const green=new T.Mesh(turf,new T.MeshLambertMaterial({vertexColors:true}));
  green.position.set(28,0,6);green.receiveShadow=true;root.add(green);
  const party=golfParty(root);
  root.userData={piers,grounded,green,party,animateHall:party.tick};
  return root;
}

export function contacts(p,store,o,cx,cz,y,node,district){
  const X=cx+o.x,Z=cz+o.z,Y=y+o.y;
  node.userData.party.place(X,Z,(u,v)=>o.y+district.ground(cx+u,cz+v),Y,store);
  for(const [x,z,w,d,h,a] of wings)store.add(box(X+x,Z+z,w/2,d/2,a,Y-4,Y+h));
  store.add(box(X-3,Z+10,3.9,3.9,0,Y+10,Y+20.85));
  for(const [x,z,h=9.6] of node.userData.piers)store.add(round(X+x,Z+z,.39,Y-2,Y+h));
  for(const side of [-1,1])for(const h of [4.94,9.6])
    store.add(box(X+side*9.85,Z,1.925,14.25,0,Y+h-.17,Y+h+.17));
  const turf=node.userData.green.geometry,pos=turf.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,district.ground(cx+28+pos.getX(i),cz+6+pos.getZ(i))-y+.05);
  pos.needsUpdate=true;turf.computeVertexNormals();turf.computeBoundingSphere();
  for(const g of node.userData.grounded){
    const {x,z}=g.position;
    g.position.y=district.ground(cx+x,cz+z)-y;
    if(g.name==='palm')store.add(round(X+x,Z+z,.25,Y+g.position.y,Y+g.position.y+6));
  }
}

function standBag(group){
  const scene=group('stand-bag',28,3),white=0xfffaf0,navy=0x202b41;
  const {add,rod,finish}=batch(scene);
  // Leather stand bag, piping, zip pocket, split legs and staggered irons.
  for(const [y,r,c] of [[.48,.31,navy],[.14,.323,white],[.81,.32,white],[.94,.33,0x993732]])
    add('post',c,-1.49,y,1.04,r,y===.48?.85:.05,r);
  add('oval',0xb64139,-1.32,.439,1.04,.16,.48,.242);
  for(const k of [-1,1])rod(bronze,[-1.49,.86,1.04],[-1.85,.05,1.04+k*.34],.024);
  for(let i=0;i<6;i++){
    const x=-1.49+.135*Math.sin(i),z=1.04+.132*Math.cos(i),y=1.13+.044*i;
    rod(0xbfc6c8,[-1.49,.71,1.04],[x,y,z],.026);
    add('oval',i>3?navy:0xc3c6c4,x,y,z,.079,.066,.132);
  }
  finish();
}

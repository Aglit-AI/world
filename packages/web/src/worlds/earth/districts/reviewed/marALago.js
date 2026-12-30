import {golfParty} from './palmGolf.js';
// Palm Beach, local +X east, +Z south. HABS FL-195, architectural description.
// Envelope and bay spacing estimated from aerial and club views. Private rooms
// stay closed. The lawn, gallery and vegetation share the live terrain datum.
import * as T from 'three';
import {box,round} from '../../../../mechanics/climb/solids.js';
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
const ivory=0xffedcc, stone=0xebb69e, sand=0xf2c8aa, ochre=0xbb8055,
  wood=0x643c32, tile=0xb94f32, bronze=0x3e4140, blue=0x285468;
const up=new T.Vector3(0,1,0);

// One indexed-by-instance masonry profile. Real soffit depth between
// spring and crown, with no rectangular teeth across the opening.
function vault(){
  const s=new T.Shape();
  s.moveTo(-1,1.26);s.lineTo(-1,0);
  s.absarc(0,0,1,Math.PI,0,true);
  s.lineTo(1,1.26);s.closePath();
  return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:18}).translate(0,0,-.5);
}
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
    if(kind==='vault'&&!geometries.vault)geometries.vault=vault();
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
      rod(0xdc8051,p((axis?-side:side)*L/2,side*D/2,0),p((axis?-side:side)*L*.099,side*D*.099,rise),.26);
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
      // Ocean front has its own great light and flanking openings.
      if(x===0&&z===0&&side===1)continue;
      const n=Math.floor(L/3.25);
      for(let j=0;j<n;j++){
        const u=L*((j+.5)/n-.5);
        face.bay(u,.63,1.6,2.7);
        if(h>=6.7)face.bay(u,h-2.66,1.25,1.7);
        if(h>=8)face.arch(u,3.4,.19,1.04,ivory);
      }
    }
  }
  // HABS FL-195, east elevation and upper loggia. Dimensions below
  // are visual fits to this site's existing structural and walking grid.
  const chalk=0xf8e1bc,coral=0xc68868,iron=0x43363a,glaze=0x426673;
  const decks=[];
  function run(f,u,y,v,r,colour,width,count=22){
    let prev;
    for(let i=0;i<=count;i++){
      const a=Math.PI*i/count,p=f.pt(u+r*Math.cos(a),y+r*Math.sin(a),v);
      if(prev)rod(colour,prev,p,width);
      prev=p;
    }
  }
  // The great east light has a continuous arched head, a broad relief
  // surround and narrow flanking lights. Keep the approach open to grade.
  const east=facade(8,0,Math.PI/2);
  function light(f,a,u,sill,spring,r,v,colour){
    const shape=new T.Shape();
    shape.moveTo(-r,0);shape.lineTo(-r,spring-sill);
    shape.absarc(0,spring-sill,r,Math.PI,0,true);
    shape.lineTo(r,0);shape.closePath();
    const pane=new T.Mesh(new T.ShapeGeometry(shape,22),
      new T.MeshStandardMaterial({color:colour,roughness:.2,metalness:.38}));
    pane.position.set(...f.pt(u,sill,v));pane.rotation.y=a;
    pane.name='palm-beach/estate/light-'+root.children.length;
    if(f===east&&u===0){
      // HABS FL-195 photograph 8. The folds behind the single large
      // sheet continue through the crown. Only the foot has ironwork.
      const vertices=[],faces=[],tones=[],N=192,M=9;
      for(let i=0;i<=N;i++){
        const t=i/N,x=r*(2*t-1),peak=spring+Math.sqrt(Math.max(0,r*r-x*x));
        for(let j=0;j<=M;j++){
          const q=j/M,y=sill+(peak-sill)*q;
          const angle=2*Math.PI*(18*t+.21*Math.sin(29*t)+.075*(1-q)*Math.sin(37*t+q));
          const fold=.5+.36*Math.sin(angle)+.13*Math.sin(2*angle+.7);
          const edge=Math.min(1,(r-Math.abs(x))/.28,(peak-y)/.32);
          const shade=(.72+.28*fold)*(.76+.24*edge);
          vertices.push(x,y-sill,-.048+.061*(fold-.5));
          tones.push(.94*shade,.828*shade,.669*shade);
          if(i&&j){
            const b=vertices.length/3-1;
            faces.push(b-M-2,b-1,b,b-M-2,b,b-M-1);
          }
        }
      }
      const cloth=new T.BufferGeometry();
      cloth.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      cloth.setAttribute('color',new T.Float32BufferAttribute(tones,3));
      cloth.setIndex(faces);cloth.computeVertexNormals();
      const curtain=new T.Mesh(cloth,new T.MeshLambertMaterial({vertexColors:true}));
      curtain.name='palm-beach/estate/east-drapery';
      curtain.userData={glass:false,lightSource:false};curtain.receiveShadow=true;
      pane.add(curtain);
      Object.assign(pane.material,{transparent:true,opacity:.245,depthWrite:false,
        roughness:.17,metalness:.13});
      pane.material.color.setHex(0x8db4bc);
    }
    pane.userData={glass:true,lightSource:false};pane.receiveShadow=true;root.add(pane);
    for(const [dr,depth,dia,c] of [[0,.04,.095,iron],[.12,.09,.19,chalk],[.24,.06,.08,ochre]]){
      run(f,u,spring,v+depth,r+dr,c,dia);
      for(const k of [-1,1])f.block(c,u+k*(r+dr),(sill+spring)/2,v+depth,dia,spring-sill,dia);
    }
    f.block(chalk,u,sill-.11,v+.08,r*2+.72,.22,.43);
  }
  light(east,Math.PI/2,0,.92,5.04,3.21,.09,glaze);
  for(const k of [-1,1]){
    light(east,Math.PI/2,k*5.32,1.12,4.31,.72,.09,blue);
    for(let j=-2;j<=2;j++)east.block(iron,k*5.32+j*.22,2.79,.19,.033,3.31,.045);
    east.block(sand,k*3.84,2.98,.1,.72,4.12,.18);
    east.block(ivory,k*3.84,5.02,.28,1.02,.28,.7);
    for(let j=0;j<8;j++){
      const v=j*.48+1.32;
      east.block(j%2?chalk:stone,k*3.84,v,.225,.66,.46,.15);
      add('oval',ochre,...east.pt(k*3.84,v,.32),.14,.21,.31);
    }
    for(const u of [8.75,12.25]){
      east.bay(k*u,.63,1.6,2.7);east.bay(k*u,7,1.3,1.86);
    }
  }
  // Lobed relief approximates the rhythm of the carved stone archivolt.
  run(east,0,5.04,.14,3.8,sand,.62,44);
  run(east,0,5.04,.34,4.09,chalk,.11,44);
  for(let j=0;j<=38;j++){
    const a=Math.PI*j/38,u=3.8*Math.cos(a),y=5.04+3.8*Math.sin(a);
    add('oval',j%2?chalk:coral,...east.pt(u,y,.436),.15,.25,.25);
    for(const k of [-1,1])rod(ivory,east.pt(u,y,.476),
      east.pt(u+.16*Math.cos(a+k*.89),y+.16*Math.sin(a+k*.89),.49),.068);
  }
  // Shallow lattice across the sill only. Cap strips stop at the jambs.
  for(const y of [.99,1.285,1.58])east.block(iron,0,y,.196,6.38,.049,.067);
  for(let j=-10;j<=10;j++){
    const u=j*.3;
    for(const sign of [-1,1]){
      const a=east.pt(u+sign*.15,1.285,.2);
      for(const y of [.99,1.58])rod(bronze,east.pt(u,y,.2),a,.028);
    }
    add('oval',ochre,...east.pt(u,1.285,.21),.066,.073,.073);
  }
  for(const k of [-1,1]){
    east.block(chalk,k*3.29,3,.247,.071,4.14,.08);
    east.block(sand,k*3.84,3,.138,.81,4.08,.16);
    for(let j=0;j<8;j++){
      const y=1.32+j*.48;
      for(const d of [-1,1]){
        rod(chalk,east.pt(k*3.84,y-.135,.39),east.pt(k*3.84+d*.22,y+.075,.41),.084);
        rod(chalk,east.pt(k*3.84+d*.22,y+.075,.41),east.pt(k*3.84+d*.18,y+.193,.37),.07);
      }
    }
  }
  east.block(chalk,0,8.9,.446,.46,.61,.4);
  east.block(ochre,0,9.196,.44,.54,.08,.43);
  // The seven small arches are a separate register in the raised gable.
  // Carry the face just past the original eave and return it into the roof.
  const profile=new T.Shape();
  profile.moveTo(-5.84,9.33);profile.lineTo(5.84,9.33);
  profile.lineTo(5.84,11.76);profile.lineTo(0,13.63);
  profile.lineTo(-5.84,11.76);profile.closePath();
  const pediment=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:1.92,bevelEnabled:false}),
    new T.MeshStandardMaterial({color:stone,roughness:.89}));
  pediment.rotation.y=Math.PI/2;pediment.position.set(6.81,0,0);
  pediment.name='palm-beach/estate/ocean-gable';
  pediment.userData={glass:false,lightSource:false};
  pediment.castShadow=pediment.receiveShadow=true;root.add(pediment);
  for(const side of [-1,1])for(const dy of [0,.14])
    rod(dy?chalk:ochre,east.pt(0,13.63+dy,.73),east.pt(side*5.86,11.76+dy,.73),dy?.15:.074);
  east.block(chalk,0,9.41,.48,11.74,.16,1.06);
  east.block(iron,0,10.5,.76,9.8,1.84,.045);
  for(const y of [9.56,11.48])east.block(ivory,0,y,.875,10.04,.106,.34);
  for(let j=0;j<=7;j++){
    const u=(j-3.5)*1.4;
    add('post',chalk,...east.pt(u,10.17,.889),.172,1.16,.172);
    for(const [y,w,c] of [[9.68,.29,sand],[10.48,.254,ivory],[10.61,.34,ochre],[10.71,.41,chalk]])
      east.block(c,u,y,.89,w,.115,w);
    if(j===7)break;
    add('vault',sand,...east.pt(u+.7,10.69,.89),.7,.592,.186,Math.PI/2);
    run(east,u+.7,10.69,.997,.625,chalk,.088,14);
    for(const k of [-1,1])add('oval',ochre,...east.pt(u+.7+k*.47,11.25,1.005),.073,.159,.159);
  }
  for(let j=-13;j<=13;j++){
    if(Math.abs(j)<=6)continue;
    east.block(wood,j*.985,9.46,.31,.14,.22,.89);
    rod(ochre,east.pt(j*.985,9.04,.1),east.pt(j*.985,9.48,.65),.13);
  }
  // The lake walk bows toward the ends. Each chord owns its own floor,
  // handrail, eave and unobstructed opening. Retain the two east end walks.
  for(const side of [-1,1]){
    const post=j=>[side*(11.4+(side<0?.17*j*j:0)),-side*j*3.5];
    for(let j=-4;j<=4;j++){
      if(side>0&&Math.abs(j)<2)continue;
      const [x,z]=post(j);
      piers.push([x,z]);
      add('post',chalk,x,.53,z,.44,5.06,.44);
      for(const [y,w,h,c] of [[.19,.73,.38,sand],[.46,.56,.15,ivory],[2.66,.53,.14,ochre],[2.8,.66,.19,chalk],[2.98,.78,.18,ivory]])
        add('post',c,x,y,z,w,h,w);
      add('block',chalk,x,7.17,z,.27,4.16,.27);
      for(let n=0;n<4;n++)add('block',n===2?ochre:chalk,x,8.34+n*.14,z,.37+.18*n,.145,.37+.15*n);
      if(j===4||side>0&&j===-2)continue;
      const [X,Z]=post(j+1),w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x);
      const f=facade((x+X)/2,(z+Z)/2,a);
      const depth=side>0?3.65:3.8+.17*Math.max(j*j,(j+1)**2);
      add('vault',sand,...f.pt(0,3.06,0),w/2,1.42,.46,a);
      for(const v of [-.255,.255]){
        let last;
        for(let n=0;n<=24;n++){
          const theta=Math.PI*n/24,p=f.pt(w/2*Math.cos(theta),3.06+1.42*Math.sin(theta),v);
          if(last)rod(chalk,last,p,.16);
          if(n%2)add('oval',ochre,...p,.094,.094,.094);
          last=p;
        }
      }
      for(const y of [4.94,9.6]){
        f.block(sand,0,y,.36-depth/2,w+.06,.34,depth);
        decks.push([...f.pt(0,y,.36-depth/2),w+.06,depth,a]);
        f.block(ivory,0,y-.18,.24,w+.04,.14,.34);
      }
      f.block(chalk,0,8.99,0,w,.68,.39);
      f.block(ochre,0,9.31,.14,w,.085,.22);
      f.block(wood,0,9.42,.35,w,.12,.85);
      for(let n=-3;n<=3;n++){
        const u=n*w/7;
        f.block(wood,u,9.27,.51,.115,.18,.92);
        f.block(tile,u,9.81,.47,w/7+.01,.16,1.24);
        rod(n%2?0xb95439:0xce7045,f.pt(u,9.84,1.1),f.pt(u,10.32,-.63),.23);
        f.block(ochre,u,8.98,.205,.32,.32,.04);
        f.block(chalk,u,8.98,.23,.23,.23,.03);
      }
      for(const h of [5.25,6.16])f.block(iron,0,h,0,w,.08,.1);
      for(let n=-5;n<=5;n++){
        const u=n*w/12;
        f.block(iron,u,5.72,0,.035,.91,.04);
        for(const k of [-1,1])rod(bronze,f.pt(u,5.37,0),f.pt(u+k*w/24,5.73,0),.026);
      }
    }
  }
  // Projecting white gallery on paired brackets, with deeply set dark
  // openings, central cartouches, and a tall split chimney above the tiles.
  const tx=-5,tz=11;
  add('block',stone,tx,13.14,tz,7.8,9.62,7.8);
  add('block',ivory,tx,17.92,tz,9.32,.28,9.32);
  add('block',coral,tx,19.25,tz,6.74,2.54,6.74);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,f=facade(tx+3.9*Math.sin(a),tz+3.9*Math.cos(a),a);
    for(const k of [-1,1]){
      light(f,a,k*1.12,13.27,15.97,.34,.058,blue);
      for(const u of [k*2.96,k*3.58]){
        f.block(chalk,u,17.42,.41,.35,.74,.89);
        rod(chalk,f.pt(u,16.43,.04),f.pt(u,17.74,.74),.36);
      }
    }
    add('oval',ivory,...f.pt(0,15.56,.11),.88,1.24,.88);
    add('oval',ochre,...f.pt(0,15.56,.24),.71,.97,.71);
    f.block(chalk,0,15.58,.6,.11,.62,.06);
    f.block(chalk,0,15.65,.6,.45,.11,.06);
    for(let j=-2;j<=2;j++){
      f.block(ivory,j*2.21,19.25,.52,.34,2.54,.34);
      f.block(chalk,j*2.21,20.27,.52,.54,.29,.53);
      if(j===2)continue;
      const u=(j+.5)*2.21;
      f.block(iron,u,19.26,-.5,1.98,2.3,.09);
      f.block(ivory,u,18.92,.52,2.22,.13,.27);
      for(let n=-4;n<=4;n++)for(const k of [-1,1])
        rod(chalk,f.pt(u+n*.19-.12*k,18.07,.52),f.pt(u+n*.19+.12*k,18.91,.52),.048);
    }
    for(let k=-8;k<=8;k++)f.block(wood,k*.55,20.48,.65,.14,.21,1.37);
  }
  roof(tx,tz,9.5,9.5,20.85,0,2);
  add('block',sand,tx-2.6,22.08,tz+.9,.82,4.24,1.12);
  for(const k of [-1,1])add('block',chalk,tx-2.6,24.55,tz+.9+k*.39,.82,.75,.32);
  // Terra-cotta urns with clipped foliage and flowering borders along the arcade.
  for(const side of [-1,1])for(const z of [-10.5,-7,7,10.5]){
    const x=side>0?12.35:-12.52-.17*(z/3.5)**2;
    add('post',ochre,x,.13,z,.56,.26,.56);
    add('oval',tile,x,.48,z,.83,.85,.83);
    add('post',0xdc8553,x,.86,z,.92,.13,.92);
    add('oval',0x326840,x,1.13,z,1.07,.87,1.07);
    for(let j=0;j<17;j++){
      const a=j*2.4,h=j/17,r=.53*Math.sqrt(1-h*h);
      add('oval',j%3?0xec5773:0xffada1,x+r*Math.cos(a),1.14+h*.43,z+r*Math.sin(a),.17,.14,.18);
    }
    piers.push([x,z,1.46,.46]);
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
  // Keep the lawn centre and golf sightline clear. Low, graded,
  // irregular beds along the long sides, with separate flower spikes.
  const border=new T.Group();border.name='flower-borders';root.add(border);
  const beds=batch(border);
  for(const side of [-1,1])for(let j=0;j<57;j++){
    const x=17+.46*j,z=6+side*(16.94+.23*Math.sin(j*.42));
    const h=.47+.09*Math.sin(j*1.42);
    beds.add('oval',j%3?0x386342:0x426f42,x,h*.43,z,.81,h,.89);
    for(let k=0;k<3;k++){
      const a=j*2.4+k*2.1;
      beds.add('oval',[0xffb371,0xe56462,0xffefe5][Math.floor(j/7)%3],
        x+.27*Math.cos(a),h-.04+.07*Math.sin(a*3),z+.26*Math.sin(a),.17,.14,.17);
    }
  }
  beds.finish();
  // Resample from the original transforms, never from rebased heights.
  const flowers=border.children.map(m=>[m,m.instanceMatrix.array.slice()]);
  standBag(groundGroup);
  const pin=groundGroup('pin',28.64,-.35),b=batch(pin);
  b.add('post',0xfaf4e4,0,1.07,0,.035,2.14,.035);
  b.add('post',0x313128,0,.056,0,.112,.025,.112);
  for(let i=0;i<12;i++)
    b.add('block',i%2?0xd53537:0xc62730,i*.051,1.94,.047*Math.sin(i*.62),.065,.36-i*.019,.04);
  b.finish();
  const turf=new T.PlaneGeometry(34,36,102,108).rotateX(-Math.PI/2);
  const pos=turf.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i);
    // Follow the same sampled grade and preserve the existing ball line.
    const r=Math.hypot((x+.06*z*z)/9,(z+.9)/7);
    const band=Math.sin((x+.28*z)*1.72);
    const dye=new T.Color(r<1?0x98bd62:r<1.115?0x72994a:0x689047);
    dye.multiplyScalar(1+(r<1?.043:.018)*Math.tanh(4*band)+.012*Math.sin(i*43.71));
    colors.push(...dye.toArray());
  }
  turf.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const green=new T.Mesh(turf,new T.MeshLambertMaterial({vertexColors:true}));
  green.position.set(28,0,6);green.receiveShadow=true;root.add(green);
  const party=golfParty(root);
  root.userData={flowers,decks,piers,grounded,green,party,animateHall:party.tick};
  return root;
}

export function contacts(p,store,o,cx,cz,y,node,district){
  const X=cx+o.x,Z=cz+o.z,Y=y+o.y;
  node.userData.party.place(X,Z,(u,v)=>o.y+district.ground(cx+u,cz+v),Y,store);
  for(const [x,z,w,d,h,a] of wings)store.add(box(X+x,Z+z,w/2,d/2,a,Y-4,Y+h));
  // East great light sill projects to x=8.385 across the lawn approach.
  store.add(box(X+8.17,Z, .215,3.57,0,Y-4,Y+.92));
  store.add(box(X+8.17,Z+5.32,.215,1.08,0,Y-4,Y+1.12));
  store.add(box(X-5,Z+11,3.9,3.9,0,Y+9,Y+20.85));
  for(const [x,z,h=9.6,r=.39] of node.userData.piers)store.add(round(X+x,Z+z,r,Y-2,Y+h));
  for(const [x,h,z,w,d,a] of node.userData.decks)
    store.add(box(X+x,Z+z,w/2,d/2,a,Y+h-.17,Y+h+.17));
  const turf=node.userData.green.geometry,pos=turf.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,district.ground(cx+28+pos.getX(i),cz+6+pos.getZ(i))-y+.05);
  pos.needsUpdate=true;turf.computeVertexNormals();turf.computeBoundingSphere();
  for(const [mesh,base] of node.userData.flowers){
    const data=mesh.instanceMatrix;
    for(let k=12;k<base.length;k+=16)
      data.array[k+1]=base[k+1]+district.ground(cx+base[k],cz+base[k+2])-y+.05;
    data.needsUpdate=true;mesh.computeBoundingSphere();
  }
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

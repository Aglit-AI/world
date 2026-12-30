// The Etcheverry outline is in campus.json but the scanned shell is absent
// from model.json. Work in its mapped west-wall frame; floor three opens
// onto the upper (Soda Hall) side of this sloping block.
import * as T from 'three';
import {box as solid,round,doorLeaf} from '../mechanics/climb/solids.js';
import {artworks,registerCampusArt} from './publicArt.js';
import {facultyGlade,facultyGladeWorks} from './facultyGlade.js';
import {miniature} from './miniatures.js';
import {shopSigns} from './signs.js';
import {waterDetail} from '../worlds/earth/water/waterDetail.js';

export function addNorthside({city,ground,offset,store,points,trees,survey}){
  const mark=(name,x,z)=>{
    if(!points.some(p=>p[0]===name))points.push([name,x,z]);
  };
  miningCircle(city,ground,offset,store);
  const rondo=points.find(p=>p[0]==='Rondo II');
  if(rondo){rondo[1]=rondoX;rondo[2]=rondoZ}
  else mark('Rondo II',rondoX,rondoZ);
  trees=trees.filter(([x,z])=>Math.hypot(x-poolX,z-poolZ)>coping);
  gladeMedallions(city,ground);
  Object.assign(artworks,facultyGladeWorks);
  facultyGlade(city,ground,offset,store,registerCampusArt);
  mark('Hearst Mining Circle',poolX,poolZ+coping+1.95);
  const outline=survey.buildings.find(p=>p[2]==='Etcheverry Hall')?.[7];
  if(!outline)return trees;
  const [a,b]=outline[1],[u,v]=outline[2];
  const yaw=Math.atan2(u-a,v-b),c=Math.cos(yaw),s=Math.sin(yaw);
  const X=(x,z)=>a+x*c+z*s, Z=(x,z)=>b+z*c-x*s;
  const grade=(x,z)=>ground(X(x,z),Z(x,z));
  // This hall owns permanent collision solids. Its visible parts must share
  // that lifetime, independent of streamed facade batches and their resets.
  const parts=[],contacts=[];
  mark('Etcheverry Hall',X(30,17),Z(30,17));
  const concrete=0xb5aa9f, edge=0xe2d9c8, brick=0x936c5a, umber=0x765346;
  const steel=0x46595a, shade=0x37434a, glass=0x49617a, teal=0x39716a, gold=0xdca05b;
  const width=27.85, length=74.12;
  const lobby=Math.max(grade(31,16),grade(31,59),grade(33,63))+.41;
  const level=3.97, roof=lobby+4*level+.48;
  const part=(x,y,z,w,h,d,col)=>{
    if(!(w>0&&h>0&&d>0&&Number.isFinite(x+y+z+w+h+d)))return false;
    parts.push([x,y,z,w,h,d,col]);
    return true;
  };
  function contact(x,z,w,d,low,top,kind='wall'){
    if(store)contacts.push(solid(offset.x+X(x,z),offset.z+Z(x,z),w/2,d/2,yaw,low+offset.y,top+offset.y,kind));
  }
  function mass(x,z,w,d,low,top,col){
    if(!part(x,(top+low)/2,z,w,top-low,d,col))return;
    contact(x,z,w,d,low===0?-Infinity:low,top,low===0?'wall':'roof');
  }
  // Three false tree returns on the long roof are consistent with a
  // central service spine, not additional occupied floors.
  // Leave a real 10 x 9 m pocket behind the existing upper plaza door.
  // Keep the basement, upper storeys and full roof load-bearing.
  const door=56.24, north=door-4.5, south=door+4.5, back=width-10;
  mass(back/2,length/2,back,length,0,roof,brick);
  mass(width-5,north/2,10,north,0,roof,brick);
  mass(width-5,(south+length)/2,10,length-south,0,roof,brick);
  // Leave room for the café floor finish without lowering the walking plane.
  if(part(width-5,(lobby-.08)/2,door,10,lobby-.08,9,concrete))
    contact(width-5,door,10,9,-Infinity,lobby);
  mass(width-5,door,10,9,lobby+4.6,roof,brick);
  mass(14.4,-1.17,13.12,2.34,0,roof+.42,concrete);
  mass(14.3,74.88,14.1,1.52,0,roof+.42,concrete);
  mass(width/2,length/2,width+.94,length+.94,roof,roof+.25,edge);
  part(width/2,roof+.27,length/2,width-.3,.06,length-.3,0x847e78);
  mass(10.2,36.9,5.74,50,roof+.25,roof+2.85,0xb0aaa0);
  for(const z of [20.1,36.4,53.7]){
    mass(10.2,z,6.05,7.4,roof+2.85,roof+3.15,edge);
    for(let j=0;j<6;j++)for(const x of [7.31,13.09])
      part(x,roof+.64+.344*j,z,.16,.16,6.3,steel);
  }
  function mount(name){
    // Centre the instance transforms on the footprint. Three can cull the
    // complete building normally, without a separate camera-distance switch.
    const hall=new T.InstancedMesh(new T.BoxGeometry(1,1,1),
      new T.MeshLambertMaterial(),parts.length);
    hall.name=name;
    const midX=width/2,midZ=length/2;
    hall.position.set(X(midX,midZ),lobby,Z(midX,midZ));
    hall.rotation.y=yaw;
    const matrix=new T.Matrix4(),tint=new T.Color();
    for(let i=0;i<parts.length;i++){
      const [x,y,z,w,h,d,col]=parts[i];
      matrix.makeScale(w,h,d).setPosition(x-midX,y-lobby,z-midZ);
      hall.setMatrixAt(i,matrix);
      hall.setColorAt(i,tint.set(col));
    }
    hall.computeBoundingSphere();
    hall.castShadow=hall.receiveShadow=true;
    city.add(hall);
    if(store)for(const collider of contacts)store.add(collider);
    parts.length=contacts.length=0;
  }
  // Standalone shell includes the recessed café, both ends and roof.
  // Detail failures must never leave an empty lot with solid walls.
  mount('Etcheverry Hall');
  // campus.json #11 is absent from model.json. Register only the mounted
  // map outline. A second solid footprint would seal the F3 café recess.
  city.userData.etcheverryOutline={name:'Etcheverry Hall',rim:[outline]};
  // Deep concrete spandrels, alternating brick and glazing, east entrances
  // and a lower west service elevation. Long rails share one box per floor.
  const endNorth=-2.34,endSouth=75.64;
  for(let floor=-2;floor<4;floor++){
    const y=lobby+floor*level;
    for(const dir of [-1,1]){
      if(dir===1&&floor<0)continue;
      const face=dir>0?width:0;
      const side=(z,Y,w,h,t,d,col)=>part(face+dir*t,Y,z,d,h,w,col);
      side(37.06,y+3.66,74.55,.68,.15,1.19,concrete);
      side(37.06,y+3.92,74.65,.14,.71,.13,edge);
      for(let j=0;j<12;j++){
        const z=3.45+6.11*j;
        if(dir>0&&floor===0&&(j===2||j===7||j>=8))continue;
        const w=j%4===0?3.86:4.99;
        side(z,y+2.04,w+.38,2.34,.04,.28,shade);
        side(z,y+2.05,w,2.05,.15,.34,glass);
        side(z,y+2.05,.10,2.07,.35,.11,steel);
        side(z,y+2.58,w,.09,.35,.12,steel);
        side(z,y+.9,w+.52,.21,.28,.71,edge);
      }
    }
    for(const [z,d] of [[endSouth,1],[endNorth,-1]]){
      if(y<grade(14,z)-2)continue;
      part(14.38,y+3.76,z,13.38,.38,.44,edge);
      for(const x of [9.86,18.81]){
        part(x,y+1.96,z,2.62,3.54,.22,shade);
        part(x,y+1.98,z+d*.097,2.23,3.28,.27,glass);
        part(x,y+1.98,z+d*.26,.105,3.26,.082,steel);
      }
      for(const x of [3.79,24.9]){
        const plane=d>0?length:0;
        part(x,y+2,plane,4.78,2.32,.29,shade);
        part(x,y+2,plane+d*.13,4.49,2.05,.32,glass);
        part(x,y+3.67,plane,6.03,.49,.81,concrete);
      }
    }
  }
  for(let j=0;j<=12;j++)for(const x of [-.28,width+.28])
    if(x>width&&j===9){
      // The ninth pier used to pass through the left-hand leaf.
      const lintel=lobby+2.76;
      part(x,(lintel+roof)/2,.39+j*6.11,.79,roof-lintel,.46,concrete);
    }else part(x,roof/2,.39+j*6.11,.79,roof,.46,concrete);
  for(const [z,dir] of [[endSouth,1],[endNorth,-1]]){
    part(14.34,roof/2,z+dir*.08,4.99,roof,.39,umber);
    for(const x of [11.74,16.95])part(x,roof/2,z+dir*.24,.3,roof,.59,edge);
  }

  const plaques=[];
  function plaque(name,x,z,top,w,h,tint,light=false){
    plaques.push({name,engraved:true,front:{a:X(x,z),c:Z(x,z),nx:c,nz:-s,l:w},
      plaque:top,projection:.035,letterHeight:h,theme:{tint},light});
  }
  // A narrow landing on the east keeps the long north-south path clear.
  for(const z of [15.67,46.22]){
    mass(29.59,z,3.48,5.42,0,lobby,concrete);
    const low=grade(34.77,z);
    const steps=Math.max(3,Math.ceil((lobby-low)/.17));
    for(let j=0;j<steps;j++){
      const depth=3.44/steps, x=31.33+(j+.5)*depth;
      mass(x,z,depth,5.21,0,lobby-(j+1)*(lobby-low)/(steps+1),j%2?0xc4b9aa:0xbfb4a7);
    }
    part(28,lobby+1.67,z,.31,3.39,5.4,shade);
    for(const d of [-.65,.65]){
      part(28.18,lobby+1.34,z+d,.19,2.66,1.24,umber);
      part(28.3,lobby+1.74,z+d,.08,1.62,.92,glass);
      part(28.38,lobby+1.06,z+d*.34,.073,.67,.064,gold);
    }
    part(28.25,lobby+3.02,z,.34,.53,4.42,edge);
    plaque('ETCHEVERRY HALL',28.42,z,lobby+3.03,3.32,.42,'#e2d9c8');
  }
  // V&A's mapped position lies behind the southeast corner. A glazed
  // terrace wraps onto the street side below the canopy of the breezeway.
  mass(29.64,61.1,3.56,24.6,0,lobby,concrete);
  for(let j=0;j<12;j++){
    if(j===3||j===4)continue; // replaced by the doorway and its reveals
    const z=50.07+j*1.95;
    part(28.1,lobby+1.68,z,.55,3.37,1.96,steel);
    part(28.35,lobby+1.62,z,.24,3.11,1.81,j%3===0?0x638a95:glass);
    part(28.5,lobby+2.66,z,.085,.08,1.92,steel);
  }
  for(const z of [17.7,59.76]){
    const d=z<30?8.5:33.24;
    for(const x of [28.8,31.23])part(x,lobby+3.42,z,.27,.29,d,teal);
    for(let j=0;j<=d;j+=.79)part(29.69,lobby+3.6,z-d/2+j,3.98,.18,.122,0x968263);
    for(let j=0;j<=4;j++){
      const post=z-d/2+.25+j*(d-.5)/4;
      if(z<30&&Math.abs(post-15.67)<1.8)continue;
      part(31.23,lobby+1.71,post,.22,3.42,.22,teal);
      contact(31.23,post,.22,.22,lobby,lobby+3.44);
    }
    contact(29.69,z,3.98,d,lobby+3.28,lobby+3.69,'roof');
  }
  // Glass double doors directly behind the V&A blade. The interaction
  // plane is at (28.63,56.24), facing local +x across the landing.
  // Permanent jambs and header. The café kit starts at the inside face
  // (x=27.85), leaving a short passage through the storefront glazing.
  for(const side of [-1,1]){
    const z=door+side*2.85;
    contact(28.24,z,.78,3.3,lobby,lobby+4.6);
    part(27.94,lobby+2.3,z,.18,4.6,3.3,concrete);
    part(28.31,lobby+1.38,door+side*1.25,.64,2.76,.1,umber);
  }
  part(28.26,lobby+3.03,door,.73,.54,2.56,steel);
  part(27.9,lobby+3.95,door,.1,1.3,2.4,concrete);
  part(28.25,lobby+1.65,door+1.94,.54,3.3,1.36,glass);
  contact(28.24,door,.78,2.4,lobby+2.76,lobby+4.6,'roof');
  part(28.69,lobby+2.88,door,.13,.14,2.7,0xfbd59a);
  part(29.34,lobby+.014,door,1.04,.028,2.18,0x533245);

  const frame=new T.Group(),leaves=[];
  frame.position.set(X(28.63,door),lobby,Z(28.63,door));
  frame.rotation.y=yaw;
  city.add(frame);
  for(const side of [-1,1]){
    const kit=miniature();
    kit.box(0x995330,0,1.38,0,.09,2.76,1.2);
    kit.box(0x31535a,0,1.48,0,.11,1.92,.95);
    kit.box(umber,0,1.02,0,.14,.09,1.08);
    kit.box(gold,0,1.21,-side*.43,.18,.68,.056);
    kit.box(gold,0,.22,0,.13,.19,.98);
    const leaf=kit.mesh(frame);
    leaf.position.z=side*.6;
    leaves.push(leaf);
  }
  const followLeaf=store&&leaves.map(leaf=>{
    const move=doorLeaf(store,offset.x+frame.position.x,offset.y+lobby,offset.z+frame.position.z,yaw);
    move(0,leaf.position.z);
    return move;
  });
  city.userData.cafeEntrance={x:frame.position.x,z:frame.position.z,
    normal:Math.atan2(c,-s),name:'V&A Cafe',floor:lobby,open:false,
    slide(amount){
      leaves[1].position.z=.6+amount*1.25;
      leaves[0].position.z=-leaves[1].position.z;
      if(followLeaf)for(let i=0;i<2;i++)followLeaf[i](0,leaves[i].position.z);
    }};
  // Connect the raised plinth to the plaza between the canopy posts.
  const rise=lobby-grade(34.42,door);
  if(rise>.16){
    const count=Math.ceil(rise/.16),tread=3/count;
    for(let i=0;i<count;i++)
      mass(31.42+(i+.5)*tread,door,tread,3.2,0,lobby-rise*(i+1)/(count+1),i%2?concrete:edge);
  }

  // Fit picnic tables between posts, entirely on the landing. Leave the
  // plaza path and the entrance bay open. Both parasols share one mesh.
  const cloth=[],colors=[],panels=[new T.Color(0x8c3440),new T.Color(0xffe1ac)];
  function vertex(x,y,z,color){
    cloth.push(X(x,z),lobby+y,Z(x,z));
    colors.push(color.r,color.g,color.b);
  }
  const tx=30.46,r=1.14;
  for(const z of [63.8,71.7]){
    part(tx,lobby+.76,z,1.56,.085,.72,0xb87648);
    for(const d of [-.63,.63]){
      part(tx,lobby+.45,z+d,1.56,.085,.33,0xc58551);
      part(tx+d*.78,lobby+.24,z,.12,.45,1.48,teal);
      part(tx+d*.78,lobby+.58,z,.12,.29,.52,teal);
    }
    contact(tx,z,1.56,.72,lobby,lobby+.81,'thing');
    for(const d of [-.63,.63])contact(tx,z+d,1.56,.33,lobby,lobby+.5,'thing');
    part(tx,lobby+1.78,z,.063,2.05,.063,steel);
    if(store){
      const px=offset.x+X(tx,z),pz=offset.z+Z(tx,z),floor=offset.y+lobby;
      store.add(round(px,pz,.05,floor+.77,floor+2.78,'thing'));
      store.add(round(px,pz,r,floor+2.23,floor+2.25,'roof',{dome:.53}));
    }
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4,color=panels[i%2];
      vertex(tx,2.78,z,color);
      for(const t of [angle+Math.PI/4,angle])vertex(tx+r*Math.cos(t),2.25,z+r*Math.sin(t),color);
    }
  }
  const canopy=new T.BufferGeometry();
  canopy.setAttribute('position',new T.Float32BufferAttribute(cloth,3));
  canopy.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  canopy.computeVertexNormals();
  city.add(new T.Mesh(canopy,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));

  part(31.42,lobby+3.08,56.24,.16,.67,3.94,0x633e60);
  plaque('V & A   C A F É',31.5,56.24,lobby+3.08,3.68,.55,'#633e60',true);
  shopSigns(city,plaques,ground);

  mass(20.02,76.1,22.8,5.4,lobby-.39,lobby,concrete);
  const rail=new T.Mesh(new T.BoxGeometry(22.8,1.22,.07),
    new T.MeshPhongMaterial({color:0x98c8d1,transparent:true,opacity:.4,depthWrite:false}));
  rail.position.set(X(20.02,78.72),lobby+.61,Z(20.02,78.72));
  rail.rotation.y=yaw;city.add(rail);
  for(const x of [8.7,12.45,16.2,19.95,23.7,27.45,31.2]){
    mass(x,78.65,.31,.3,0,lobby,concrete);
    part(x,lobby+.59,78.65,.102,1.22,.118,steel);
  }
  part(20.02,lobby+1.23,78.69,22.83,.096,.12,steel);
  contact(20.02,78.69,22.83,.13,lobby,lobby+1.28);
  for(const x of [10.52,14.23,18.07,21.82,25.5,29.35]){
    part(x,lobby+.74,77.18,1.72,.092,.72,0xc38b58);
    for(const d of [-.61,.61]){
      part(x+d,lobby+.345,77.18,.094,.69,.65,steel);
      part(x+d,lobby+.455,76.48,.53,.096,.42,teal);
      part(x+d,lobby+.335,76.31,.5,.64,.064,steel);
    }
    contact(x,77.18,1.72,.72,lobby,lobby+.78);
  }
  mount('Etcheverry Hall details');
  return trees.filter(([x,z])=>{
    const xx=c*(x-a)-s*(z-b), zz=s*(x-a)+c*(z-b);
    return xx<-.5||xx>width+.5||zz<0||zz>length;
  });
}

// USGS CA_AlamedaCo_3_2021, in the same local frame as berkeley-lidar.py.
// The inner coping edge was fit in 48 radial sectors around the water gap.
// The sculpture is off-centre. Keep the artwork, water and contacts distinct.
const poolX=75.01,poolZ=-180.55,opening=8.43,coping=9.15;
const rondoX=75.77,rondoZ=-180.24;
function miningCircle(city,ground,offset,store){
  const x=poolX,z=poolZ,r=opening,lip=.30,segments=80;
  // The smoothed 5 m DEM runs through the basin. Raise the assembly just
  // enough to clear it while retaining the measured water-to-stone rise.
  let y=9.58,lo=ground(x,z);
  for(let j=0;j<segments;j++){
    const t=j*Math.PI*2/segments,h=ground(x+r*Math.cos(t),z+r*Math.sin(t));
    y=Math.max(h+.065,y);lo=Math.min(h,lo);
  }
  const positions=[],normals=[],colors=[];
  const vertex=new T.Vector3(),normal=new T.Vector3(),color=new T.Color();
  function add(geo,col){
    const g=geo.index?geo.toNonIndexed():geo;
    color.set(col);
    const {position,normal:n}=g.attributes;
    for(let i=0;i<position.count;i++){
      vertex.fromBufferAttribute(position,i);normal.fromBufferAttribute(n,i);
      positions.push(vertex.x,vertex.y,vertex.z);
      normals.push(normal.x,normal.y,normal.z);
      colors.push(color.r,color.g,color.b);
    }
    if(g!==geo)g.dispose();
    geo.dispose();
  }
  const band=(inner,outer,h,col)=>add(new T.RingGeometry(inner,outer,segments)
    .rotateX(-Math.PI/2).translate(0,h,0),col);
  const edge=(radius,top,bottom,col,inward=false)=>{
    const shape=new T.CylinderGeometry(radius,radius,top-bottom,segments,1,true);
    if(inward){
      const index=shape.index.array;
      for(let i=0;i<index.length;i+=3){const a=index[i];index[i]=index[i+2];index[i+2]=a}
      shape.computeVertexNormals();
    }
    add(shape.translate(0,(top+bottom)/2,0),col);
  };
  const steps=Math.ceil((y+lip-lo)/.2);
  edge(coping,lip,lo-y-.18,0xa99987);
  // Expose low stone treads on the downhill side only.
  for(let i=1;i<=steps;i++){
    const outer=coping+.32*i,h=lip-i*.2;
    band(outer-.32,outer,h,0xbfb7a7);
    edge(outer,h,h-.22,0x988e7d);
  }
  band(r,coping,lip,0xe6dccc);
  edge(r,lip,-.03,0x667f81,true);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:57,specular:0x69828c}));
  mesh.position.set(x,y,z);mesh.name='Hearst Mining Circle';city.add(mesh);
  rondoPool(mesh,r,store,offset);
  const reach=coping+Math.hypot(rondoX-x,rondoZ-z)+.75;
  registerCampusArt(mesh,'berkeley-rondo-ii',[[rondoX,rondoZ,reach,y]]);
  if(!store)return;
  const X=offset.x+x,Z=offset.z+z,Y=offset.y+y;
  // A solid disc for each tread would put an invisible floor over the water.
  store.add(round(X,Z,coping+.32*steps,-Infinity,Y+lip,'roof',{
    sampleTop:(u,v)=>{
      const d=Math.hypot(u-X,v-Z);
      if(d<r)return Y-.07;
      return Y+lip-.2*Math.max(0,Math.ceil((d-coping)/.32));
    }
  }));
}

// Bruce Beasley, Rondo II. 174 × 208 × 180 inches, H × W × D.
// https://publicartatcal.wordpress.com/2017/04/19/rondo/
// Six 3D circles fit to the original Alameda County returns, constrained
// to meet at the welds and to the published bounds at a 12.5° rotation.
// https://news.berkeley.edu/2013/07/11/an-illusion-floats-on-mining-circle-pool/
export function rondoPool(parent,r,store,offset){
  const positions=[],normals=[],indices=[];
  // Centre relative to the pool, unit normal to the ring plane, radius.
  const axis=new T.Vector3(0,0,1),rotation=new T.Quaternion();
  for(const [x,y,z,nx,ny,nz,radius] of [
    [ 1.776,1.874, .121,-.580, .119,.806,1.815],
    [ -.277,1.401,-1.50, .054,-.415,.908,1.460],
    [  .041,2.181,1.062,-.839,-.266,.474,1.318],
    [  .606,1.835, .348, .618,-.355,.702,1.457],
    [ -.997,1.526,1.437, .870, .154,.468,1.471],
    [  .509,2.846, .006, .870,-.123,.477,1.561]
  ]){
    rotation.setFromUnitVectors(axis,new T.Vector3(nx,ny,nz).normalize());
    const tube=.048;
    const loop=new T.TorusGeometry(radius,tube,12,96).applyQuaternion(rotation).translate(x,y,z);
    // The Journal uses the same torus without contacts. On the street,
    // follow its centerline in pool coordinates, leaving the holes open.
    // Two visual spans per chord deviate by <4 mm on the largest loop.
    if(store){
      const p=new T.Vector3(),q=new T.Vector3();
      const X=offset.x+parent.position.x+x,Y=offset.y+parent.position.y+y,Z=offset.z+parent.position.z+z;
      p.set(radius,0,0).applyQuaternion(rotation);
      for(let i=1;i<=48;i++){
        const t=i*Math.PI/24;
        q.set(radius*Math.cos(t),radius*Math.sin(t),0).applyQuaternion(rotation);
        const dx=q.x-p.x,dz=q.z-p.z;
        store.addDetail(solid(X+(q.x+p.x)/2,Z+(q.z+p.z)/2,
          Math.hypot(dx,dz)/2+.012,tube,-Math.atan2(dz,dx),
          Y+Math.min(p.y,q.y)-tube,Y+Math.max(p.y,q.y)+tube,
          'smooth',{noGrip:true,crossbar:true}));
        p.copy(q);
      }
    }
    const start=positions.length/3;
    for(const i of loop.index.array)indices.push(start+i);
    positions.push(...loop.attributes.position.array);
    normals.push(...loop.attributes.normal.array);
    loop.dispose();
  }
  const loops=new T.BufferGeometry();
  loops.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  loops.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  loops.setIndex(indices);

  // The long bright sky and dark horizon move across each tube with the eye.
  const steel=new T.MeshPhongMaterial({color:0xc6d1d7,specular:0xf6fcff,shininess:82});
  steel.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 sheen=mix(vec3(.075,.102,.12),vec3(.73,.85,.94),smoothstep(.05,.36,ray.y));
      sheen+=vec3(.26,.3,.32)*smoothstep(.48,.78,-ray.y);
      sheen+=vec3(.74)*smoothstep(.87,.99,ray.y);
      outgoingLight=outgoingLight*.28+sheen*clamp(length(outgoingLight),.09,1.1)+reflectedLight.directSpecular;
      #include <opaque_fragment>
    `);
  };
  const sculpture=new T.Mesh(loops,steel);
  sculpture.name='Rondo II • stainless steel';
  if(!r){parent.add(sculpture);return}

  // One continuous surface uses the same filtered wave swatch as Strawberry Creek.
  const time={value:0};
  const water=new T.MeshPhongMaterial({specular:0x2d4753,shininess:94});
  water.onBeforeCompile=shader=>{
    shader.uniforms.waveTile={value:waterDetail()};
    shader.uniforms.poolTime=time;
    shader.vertexShader='varying vec2 poolXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npoolXZ=position.xz;');
    shader.fragmentShader='varying vec2 poolXZ; uniform sampler2D waveTile; uniform float poolTime;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=poolXZ*vec2(.145,.27);
        float a=texture2D(waveTile,p+vec2(.017,.013)*poolTime).r;
        float b=texture2D(waveTile,p.yx*1.7-vec2(.027,.011)*poolTime).g;
        float d=length(poolXZ)/${r.toFixed(2)};
        vec3 tint=mix(vec3(.016,.052,.079),vec3(.055,.157,.19),smoothstep(.04,.96,d));
        diffuseColor.rgb=tint*(.68+.28*a+.34*b)+vec3(.25,.37,.4)*smoothstep(1.55,1.96,a+b);
        diffuseColor.rgb+=vec3(.13,.17,.18)*smoothstep(.97,.998,d);
      `);
  };
  const pool=new T.Mesh(new T.CircleGeometry(r,80).rotateX(-Math.PI/2),water);
  pool.onBeforeRender=()=>{time.value=performance.now()*.001};

  // Intersect the eye-to-mirror rays with the pool plane. Reuse the steel
  // buffers instead of a second scene render, and clip at the stone edge.
  const mirror=new T.MeshBasicMaterial({transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide});
  mirror.forceSinglePass=true;
  mirror.onBeforeCompile=shader=>{
    shader.uniforms.poolTime=time;
    shader.vertexShader='varying vec3 reflection; uniform float poolTime;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        vec3 eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
        float t=max(eye.y,0.)/(max(eye.y,0.)+position.y);
        vec2 q=mix(eye.xz,position.xz,t);
        q+=vec2(.018,.009)*sin(19.*q.y+2.7*q.x+1.3*poolTime);
        reflection=vec3(q,normal.y);
        vec3 transformed=vec3(q.x,.008,q.y);
      `);
    shader.fragmentShader='varying vec3 reflection;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(length(reflection.xy)>${r.toFixed(2)})discard;
      diffuseColor.rgb=mix(vec3(.024,.068,.082),vec3(.62,.79,.85),smoothstep(-.35,.81,reflection.z));
    `);
  };
  const reflected=new T.Mesh(loops,mirror);
  reflected.boundingSphere=new T.Sphere(new T.Vector3(),r);
  parent.add(pool,sculpture,reflected);
}

// Berkeley's self-guided tour confirms three seals, an open book and the
// Fiat Lux ribbon. Junctions below are estimates on actual model.json paths,
// including the uphill walkway with Doe on the right. One atlas, one draw.
export function gladeSealCanvas(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const g=canvas.getContext('2d');if(!g)return;
  const tau=Math.PI*2;
  g.translate(256,256);
  const inset='#513c29',relief='#efc871';
  function metal(light,mid,dark){
    const m=g.createLinearGradient(-161,-190,161,190);
    for(const [k,col] of [[0,light],[.25,mid],[.49,dark],[.77,light],[1,mid]])m.addColorStop(k,col);
    return m;
  }
  const brass=metal('#f5cf81','#c49a57','#916542'),patina=metal('#806342','#655238','#494f40');
  for(const [r,fill] of [[255,'#ded3bc'],[237,inset],[232,brass],[220,inset],[215,patina],[161,brass],[153,inset],[149,patina]]){
    g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
  }
  g.fillStyle=relief;g.textAlign='center';g.textBaseline='middle';
  g.shadowColor='#372219';g.shadowBlur=1;g.shadowOffsetY=3;
  function legend(words,r,angle,span,reverse=false){
    const dir=reverse?-1:1;
    g.font='bold 28px Georgia,serif';
    [...words].forEach((letter,i)=>{
      g.save();g.rotate(angle+dir*span*(i/(words.length-1)-.5));
      g.translate(0,-r);if(reverse)g.rotate(Math.PI);
      g.fillText(letter,0,0);g.restore();
    });
  }
  legend('UNIVERSITY OF CALIFORNIA',188,0,3.25);
  legend('MEMORIAL GLADE',189,Math.PI,1.98,true);
  g.strokeStyle=relief;g.lineWidth=4;
  for(let i=0;i<19;i++){
    const a=i*tau/19,l=i%2?35:51;
    g.beginPath();g.moveTo(21*Math.cos(a),-82+21*Math.sin(a));
    g.lineTo(l*Math.cos(a),-82+l*Math.sin(a));g.stroke();
  }
  g.beginPath();
  for(let i=0;i<10;i++){
    const l=i%2?8:22;
    g.lineTo(l*Math.sin(i*tau/10),-82-l*Math.cos(i*tau/10));
  }
  g.closePath();g.fill();
  for(const dir of [-1,1]){
    g.save();g.scale(dir,1);
    g.fillStyle=brass;g.beginPath();g.moveTo(3,-25);g.quadraticCurveTo(49,-51,105,-31);
    g.lineTo(105,39);g.quadraticCurveTo(49,18,3,47);g.closePath();g.fill();g.stroke();
    g.lineWidth=3;g.strokeStyle=inset;
    for(let j=0;j<5;j++){
      g.beginPath();g.moveTo(16,-17+j*11);g.quadraticCurveTo(49,-34+j*11,92,-21+j*11);g.stroke();
    }
    g.restore();
  }
  g.fillStyle=relief;g.fillRect(-95,58,190,33);g.fillStyle=inset;
  g.font='bold 28px Georgia,serif';g.fillText('FIAT LUX',0,76);
  g.fillStyle=relief;g.fillText('1868',0,117);
  return canvas;
}

function gladeMedallions(city,ground){
  const canvas=gladeSealCanvas();
  if(!canvas)return;
  const tau=Math.PI*2;
  const pos=[],uv=[];
  const seals=[[-201.2,-80.5,1.25],[-138.7,-88.9,1.56],[-193.7,-108.6,.31]];
  for(const [x,z,angle] of seals){
    const point=(a,r)=>{
      const u=x+r*Math.cos(a+angle),v=z+r*Math.sin(a+angle);
      pos.push(u,ground(u,v)+.054,v);
      uv.push(.5+.5*r*Math.cos(a),.5-.5*r*Math.sin(a));
    };
    for(let i=0;i<48;i++){
      point(0,0);point((i+1)*tau/48,1);point(i*tau/48,1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({map,alphaTest:.35,shininess:26,specular:0x59482e}));
  mesh.name='Glade bronze inlays';mesh.receiveShadow=true;city.add(mesh);
  // Only the bronze disk counts. The pale outer setting ends at one metre.
  city.userData.gladeSeals={centers:seals,radius:237/256};
}

// 1834 Euclid. The 2.1 m campus path crosses vertex 1 of both survey rings.
// Keep the measured wing above the path. Portal clearance and furnishings
// are estimates. Sign colours and patio references:
// https://www.sfgate.com/food/article/berkeley-oldest-restaurant-pizza-19563863.php
// https://www.cityfeet.com/cont/listing/2509-hearst-ave-berkeley-ca-94709/cs36899181
export function euclidCourt(list,ground){
  const building=list.find(b=>b.x===-238.6&&b.z===-389.4);
  if(!building)return;
  const [outer,inner]=building.rim;
  if(outer.length!==7||inner?.length!==6||inner[1][0]!==-231.2||outer[1][0]!==-222.8)return;
  const [a,c]=inner[1],[b,d]=outer[1],length=Math.hypot(b-a,d-c);
  const yaw=Math.atan2(c-d,b-a),cos=Math.cos(yaw),sin=Math.sin(yaw);
  const X=(x,z)=>a+x*cos+z*sin,Z=(x,z)=>c-x*sin+z*cos;
  const grade=(x,z)=>ground(X(x,z),Z(x,z));
  const half=1.56,lintel=Math.max(grade(0,0),grade(length,0))+3.35;
  function cut(ring,i){
    const [x,z]=ring[1],[u,v]=ring[2*i],t=half/Math.hypot(u-x,v-z);
    return [x+t*(u-x),z+t*(v-z)];
  }
  const walk=[[outer[0],cut(outer,0),cut(inner,1),...inner.slice(2),inner[0],
    cut(inner,0),cut(outer,1),...outer.slice(2)]];
  function jamb(ring,i,quad,colour,low){
    const [x,z]=i?cut(ring,i):ring[0],[u,v]=i?ring[2]:cut(ring,i);
    quad([x,lintel,z],[u,lintel,v],[u,low,v],[x,low,z],colour);
  }
  function bridge(store,offset,top,sample){
    store.add(solid(offset.x+X(length/2,0),offset.z+Z(length/2,0),
      length/2,half,yaw,offset.y+lintel,top,'roof',sample?.sampleTop&&{sampleTop:(x,z)=>
        sample.sampleTop(offset.x+X(x+length/2,z),offset.z+Z(x+length/2,z))}));
  }
  function draw(city,box,light,offset,store){
    const signs=[],cream='#f4d6a0',green='#205548',red='#94362b',oak='#a66239',iron='#39352d';
    const part=(x,z,y,w,h,t,col,rot=0)=>box(X(x,z),y,Z(x,z),w,h,t,yaw+rot,col);
    // Euclid Avenue blade sign, painted into the existing shared sign sheet.
    function pizzaBoard(ctx){
      ctx.fillStyle='#ffbc51';
      ctx.fillRect(0,0,512,64);
      ctx.strokeStyle='#492e20';ctx.lineWidth=1.5;
      ctx.strokeRect(7,4,498,56);
      for(const right of [false,true]){
        ctx.save();
        if(right){ctx.translate(512,0);ctx.scale(-1,1)}
        ctx.beginPath();ctx.moveTo(72,7);
        ctx.bezierCurveTo(30,7,21,15,31,26);
        ctx.bezierCurveTo(43,38,8,38,27,55);
        ctx.lineTo(115,55);ctx.stroke();
        ctx.fillStyle='#492e20';
        for(const angle of [-.85,0,.85]){
          ctx.beginPath();ctx.ellipse(26+8*Math.sin(angle),11,2.6,5,angle,0,Math.PI*2);ctx.fill();
        }
        ctx.restore();
      }
      ctx.fillStyle='#9c201a';
      ctx.font='bold italic 49px Georgia,serif';
      ctx.fillText('L',82,32);ctx.fillText('V',232,30);
      ctx.font='bold 36px Georgia,serif';
      ctx.fillText('A',142,32);ctx.fillText('A L ’ S',359,32,176);
      ctx.font='bold 12px Georgia,serif';ctx.fillStyle='#482c1c';
      ctx.fillText('P I Z Z A ,  E T C .',256,54);
    }
    const sign=(name,x,z,y,w,rot,tint,paint,letterHeight=.55)=>{
      const nx=Math.sin(yaw+rot),nz=Math.cos(yaw+rot);
      signs.push({name,theme:{tint},engraved:true,light:tint===green,plaque:y,
        projection:.02,letterHeight,paint,front:{a:X(x,z),c:Z(x,z),nx,nz,l:w}});
    };
    // Two plaster reveals and a continuous soffit. Nothing stands in the passage.
    part(length/2,0,lintel+.06,length,.12,half*2,cream);
    for(const side of [-1,1]){
      part(length/2,side*half,lintel-2,length,4,.12,'#b68159');
      part(length/2,side*(half-.07),lintel-2.95,length,1.5,.09,green);
    }
    for(const x of [1.6,length/2,length-1.6])part(x,0,lintel-.045,.56,.09,.34,light);
    // The two stacked signs project perpendicular to the street.
    const blade=length+1.24;
    for(const h of [.04,1.08])part(blade,half,lintel+h,2.79,.065,.085,iron);
    part(blade,half,lintel+.54,2.48,.97,.13,iron);
    part(blade,half,lintel-.29,1.72,.49,.11,green);
    for(const side of [-1,1]){
      const angle=side<0?Math.PI:0;
      sign('La Val’s Pizza',blade,half+side*.07,lintel+.54,2.4,angle,'#ffbc51',pizzaBoard,.9);
      sign('La Burrita',blade,half+side*.06,lintel-.29,1.68,angle,green,undefined,.44);
    }

    // Frame each shop from its own inward-facing wall, including the return
    // facing Mike. Dark recessed glass, brass pulls and tiled kick panels.
    function shop(x,z,rot,name,tint,board){
      const y=grade(x,z),s=Math.sin(rot),k=Math.cos(rot);
      const trim=(u,v,h,w,r,t,col)=>part(x+k*u+s*v,z-s*u+k*v,y+h,w,r,t,col,rot);
      trim(0,.07,1.52,5.76,3.64,.24,tint);
      for(const u of [-1.78,0,1.78]){
        trim(u,.21,1.42,1.62,1.92,.08,'#283937');
        trim(u,.26,1.68,1.48,1.19,.05,'#506367');
        trim(u,.3,2.15,1.48,.09,.06,light);
        trim(u,.28,.92,1.55,.09,.12,cream);
      }
      trim(0,.25,.45,1.58,.87,.1,iron);
      trim(.61,.34,1.03,.05,.46,.08,'#e8b350');
      trim(0,.45,2.56,5.97,.16,1.25,'#b95631');
      trim(0,1.04,2.46,6,.18,.14,tint);
      trim(0,.25,3.04,5.62,.78,.19,iron);
      sign(name,x+s*.35,z+k*.35,y+3.04,5.45,rot,board);
    }
    // Courtyard adaptation of the Euclid glazing and painted lettering.
    // The court opening and the existing interaction point stay fixed.
    {
      const x=-6.36,z=7.03,y=grade(x,z),blue='#314951',trim='#526b70';
      const front=(u,v,h,w,r,t,col)=>part(x-u,z-v,y+h,w,r,t,col);
      front(0,.065,1.76,7.48,4.05,.2,'#cc9667');
      front(0,.18,1.55,5.96,3.42,.11,blue);
      for(const side of [-1,1]){
        const u=side*1.85;
        front(u,.25,1.42,1.94,2.08,.05,'#24383a');
        front(u,.29,1.62,1.8,1.52,.04,'#536361');
        front(u,.32,2.18,1.79,.095,.045,light);
        // Warm reflected lights, counter and framed wall prints behind the mullions.
        for(const s of [-1,1]){
          front(u+s*.45,.33,1.59,.49,.57,.04,iron);
          front(u+s*.45,.36,1.59,.41,.48,.025,s===side?red:cream);
          front(u+s*.45,.38,1.65,.29,.18,.016,s===side?cream:oak);
        }
        front(u,.34,.92,1.93,.13,.13,oak);
        front(u,.34,1.44,.065,2.05,.075,blue);
        front(u,.3,.58,1.91,.28,.08,green);
        front(side*3.04,.23,1.73,.21,3.76,.24,'#aa734d');
      }
      front(0,.25,1.18,1.61,2.52,.09,'#172a31');
      front(0,.31,1.42,1.34,1.75,.06,'#364744');
      front(0,.36,.92,1.4,.095,.08,trim);
      front(.54,.415,1.09,.045,.48,.07,'#e2b368');
      sign('1834',x,z-.362,y+2.04,.62,Math.PI,'#364744',undefined,.19);
      sign('LA VAL’S PIZZA',x,z-.362,y+1.76,1.24,Math.PI,'#eec476',undefined,.22);
      for(let i=-7;i<=7;i++)front(i*.383,.27,2.68,.338,.34,.07,'#7b8881');
      front(0,.33,2.45,6.04,.09,.15,trim);
      front(0,.31,2.91,6.13,.11,.21,blue);
      front(0,.29,3.4,3.52,1.11,.18,iron);
      sign('La Val’s Pizza',x,z-.39,y+3.4,3.41,Math.PI,'#ffbc51',pizzaBoard,1.02);
    }
    // The court replaces the automatic shopfront. Keep its visitor point
    // on the open side of the same painted doorway.
    city.userData.lavals={x:X(-6.36,6),z:Z(-6.36,6),normal:yaw+Math.PI};
    city.userData.burrita={x:X(-10.51,3.47),z:Z(-10.51,3.47),normal:yaw+Math.PI/2};
    city.userData.shopEntrances=[
      {...city.userData.lavals,id:'euclid-lavals',name:'La Val’s Pizza',listing:painted.get(2195112579)},
      {...city.userData.burrita,id:'euclid-burrita',name:'La Burrita',listing:painted.get(318886206)}
    ];
    shop(-11.51,3.47,Math.PI/2,'La Burrita',green,green);

    // Leave the mapped east-west lane and Mike's approach free of furniture.
    for(const [x,z] of [[-7.8,-3.03],[-3.15,-3.03],[-1.82,4.48]]){
      const y=grade(x,z);
      part(x,z,y+.76,2.04,.1,.78,oak);
      for(const side of [-1,1]){
        part(x,z+side*.74,y+.44,2.04,.09,.32,'#bd7950');
        part(x+side*.72,z,y+.33,.13,.75,.44,iron);
        part(x+side*.72,z,y+.34,.13,.12,1.7,iron);
      }
      if(store&&offset)store.add(solid(offset.x+X(x,z),offset.z+Z(x,z),1.02,.87,yaw,
        -Infinity,offset.y+y+.81,'roof'));
    }
    for(const x of [-8.7,-2.3]){
      part(x,1.08,lintel+.26,.036,.035,11.75,iron);
      for(let i=0;i<7;i++)part(x,-3.54+1.5*i,lintel+.18,.105,.15,.105,light);
    }
    shopSigns(city,signs,ground);
  }
  // These painted entrances replace ordinary bays on this particular model.
  const painted=new Map([[2195112579,null],[318886206,null]]);
  return {building,walk,lintel,bridge,jamb,draw,painted,streetBay:2195112504};
}

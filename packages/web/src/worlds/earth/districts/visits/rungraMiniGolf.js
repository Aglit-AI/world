// Rungra Island. OFM 14/13915/6259 POI 4279661042. Koryo Tours,
// 8 June 2020, Pyongyang Mini-Golf. Lane positions estimated from
// overhead imagery. Cup directions and obstacle order are inferred.
import {theatrePlanting as plant} from './theatrePlanting.js';
export const anchor=[853,-484];
const yaw=-.172,c=Math.cos(yaw),s=Math.sin(yaw),pi=Math.PI;
const at=(x,z)=>[853+c*x+s*z,-484-s*x+c*z];
const local=(e,n)=>[c*(e-853)-s*(n+484),s*(e-853)+c*(n+484)];
export function covers(e,n){
  const [x,z]=local(e,n);
  return x> -48&&x< -37&&z> -23&&z<11;
}
export function hardscape(e,n){
  if(e<782||e>899||n< -527||n> -431)return false;
  const [x,z]=local(e,n);
  return x> -52&&x<34&&z> -26&&z<23||Math.abs(x-26)<3&&z>21&&z<39;
}
// Local centres relative to the mapped POI, angle in quarter turns.
const lanes=[
  [-31.5,-6,0],[-25.8,-12.3,1],[-18.5,-8.8,2],[-9.5,-14.8,0],
  [-2.8,-9.6,0],[7.7,-18,2],[12.3,-12.3,1],[18.9,-13.9,0],[24.7,-6.4,1],
  [24.3,7.6,3],[17.9,13.8,2],[10.8,12.1,3],[6.4,7.1,0],[-.5,6.7,2],
  [-10.7,10.7,2],[-19.5,16.8,2],[-26.8,10.4,1],[-31.8,5,0]
];
const seats=[[-31.9,11],[-19.2,10.2],[-19.3,-15.3],[-10,-9],[-2.2,-2],[7.2,-10.4],[18.2,-6.8],[18.6,6.7]];
export function build(T,coarse){
  const publicEntrances=[],rings=[];
  function threshold(u,v,angle){
    const [x,z]=at(u,v);
    publicEntrances.push({x,z,normal:yaw+angle});
  }
  function outline(l,t,r,b){
    rings.push([at(l,t),at(r,t),at(r,b),at(l,b)]);
  }
  const root=new T.Group(),blocks=[],boxes=[],round=[],tri=[],cream=0xe5e1cf,metal=0x535b5c,brick=0x9d6554;
  root.position.set(853,0,-484);root.rotation.y=yaw;root.name='Pyongyang Mini-Golf';
  const box=(x,y,z,w,h,d,col,a=0,roll=0)=>boxes.push([x,y,z,w,h,d,col,a,roll]);
  const disk=(x,y,z,r,h,col)=>round.push([x,y,z,r,h,r,col,0,0]);
  const solid=(x,z,w,d,h,a=0,lo=-.2)=>blocks.push([...at(x,z),w,d,yaw+a,lo,h]);
  const slab=(x,z,w,d,h,col)=>{box(x,h/2,z,w,h,d,col);solid(x,z,w,d,h)};
  const strip=(x,z,w,d,h=.064)=>{
    box(x,h-.13,z,w,.26,d,0xbeb5a3);
    for(const f of [-1,1]){
      if(w>d)box(x,h+.005,z+f*(d/2-.3),w,.016,.22,brick);
      else box(x+f*(w/2-.3),h+.005,z,.22,.016,d,brick);
    }
  };
  // The broad World hardscape mask removes wild grass and generic
  // pavement. Reinstate the closely cut lawn beneath the brick walks.
  // Sample the same vertices on adjacent cells for a continuous surface.
  const lawn=new T.BufferGeometry(),vertices=[],shades=[],faces=[];
  const rows=coarse?12:48,cols=coarse?17:68;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const x=-37.8+69.4*i/cols,z=-22.2+44.5*j/rows;
    const l=.51+.12*Math.sin(x*.64+z*.43)+.11*Math.sin(z*.84-x*.27)+.08*Math.cos(x*2.22+z);
    vertices.push(x,.038,z);shades.push(.106+.089*l,.176+.164*l,.043+.042*l);
    const k=j*(cols+1)+i;
    if(i&&j)faces.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
  }
  lawn.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  lawn.setAttribute('color',new T.Float32BufferAttribute(shades,3));lawn.setIndex(faces);lawn.computeVertexNormals();
  const sod=new T.Mesh(lawn,new T.MeshLambertMaterial({vertexColors:true}));
  sod.receiveShadow=true;root.add(sod);
  // Brick access strips from the central aisle. Short returns flank
  // the benches, keeping lane decks clear of the pedestrian route.
  for(const [x,z] of [[-31.5,-6],[-18.5,-8.8],[-9.5,-14.8],[-2.8,-9.6],
      [12.3,-12.3],[24.7,-6.4],[-31.8,5],[-10.7,10.7],[7.4,7.1],[18,13.8],[24.3,7.6]]){
    const k=z>0?2.4:-.24;
    const side=x===18?-2.6:x===-2.8?-2:0;
    box(x+side,-.05,(z+k)/2,1.38,.199,Math.abs(z-k),0xc1b6a0);
  }
  if(!coarse){
    for(let i=0;i<132;i++)box(-34.6+.47*i,.067,1.1,.014,.01,2.04,0x938d82);
    for(let j=-2;j<=2;j++)box(-3.75,.069,1.1+j*.38,61.7,.01,.012,0x938d82);
  }
  strip(-4,1.1,68,2.85);
  strip(-36.4,-4.5,3.4,31,.073);
  strip(29,3,3.2,43,.074);
  strip(27.6,23,6,3,.082);
  strip(25.8,30,3,13,.091);
  strip(-49.2,1.1,7.2,3.3,.073);
  // Gate paving and the two bands flanking the putting lanes.
  for(const [i,[x,z,q]] of lanes.entries()){
    const a=q*pi/2,u=Math.cos(a),v=Math.sin(a);
    const pos=(t,b)=>[x+u*t+v*b,z-v*t+u*b];
    const part=(t,b,y,w,h,d,col,angle=0,r=0)=>{
      const [X,Z]=pos(t,b);box(X,y,Z,w,h,d,col,a+angle,r);
    };
    const zig=i===4,waves=i===2||i===14;
    part(0,0,-.058,7.92,.23,zig?4.4:2.84,0xbdb8a9);
    for(const f of [-1,1])part(0,f*(zig?1.91:1.18),.068,7.9,.024,.23,brick);
    const h=t=>waves&&Math.abs(t)<2.4 ? .24+.36*Math.sin((t+2.4)*pi/2.4)**2:.24;
    const path=zig?[[-3.3,0],[-1.55,0],[-.71,1.23],[.75,-1.15],[1.5,0],[2.66,0]]:
      Array.from({length:waves?33:5},(_,n)=>[-3.3+5.96*n/(waves?32:4),0]);
    for(let j=1;j<path.length;j++){
      const [p,b]=path[j-1],[r,d]=path[j],t=(r+p)/2,k=(b+d)/2;
      const len=Math.hypot(r-p,d-b),dy=h(r)-h(p),y=(h(r)+h(p))/2;
      const angle=-Math.atan2(d-b,r-p),roll=Math.atan2(dy,len),size=Math.hypot(len,dy);
      part(t,k,y,size+.012,.085,.96,i%3===1?0x849990:0x5a887a,angle,roll);
      for(const f of [-1,1])part(t+f*.49*Math.sin(angle),k+f*.49*Math.cos(angle),y+.043,size+.024,.145,.038,metal,angle,roll);
    }
    for(const t of [-2.95,-1.4,1.35,2.54])for(const b of [-.36,.36])
      part(t,b,h(t)*.5,.06,h(t),.06,metal);
    const [cx,cz]=pos(2.65,0);
    disk(cx,.238,cz,.83,.115,metal);disk(cx,.294,cz,.78,.025,0x749786);
    disk(cx,.314,cz,.088,.02,0x272a28);
    part(-3.04,0,.288,.47,.018,.9,0xcfcdbe);
    part(-3.3,0,.28,.042,.14,1.02,metal);
    if(i===0||i===8||i===12){
      for(let j=-1;j<=1;j++)part(-.1+j*.63,j%2?.17:-.17,.39,.065,.22,.58,metal,j%2?.45:-.45);
    }else if(i===6||i===10||i===16){
      for(const f of [-1,1])part(-.2,f*.34,.38,.25,.22,.26,0xb4bcb7);
      part(-.2,0,.52,.26,.085,.98,cream);
    }
    solid(x,z,6.7,zig?3.1:1.03,.32,a);
  }
  // Circular wood slat seats around broadleaf trees.
  for(const [x,z] of seats){
    disk(x,-.034,z,2.16,.2,0xbcb5a3);
    for(let i=0;i<20;i++){
      const a=i*pi/10;
      for(const [r,h,w,d,col] of [[1.12,.52,.351,.51,0xb6804a],[.88,.83,.269,.59,0xa56d3d]]){
        const X=x+r*Math.sin(a),Z=z+r*Math.cos(a);
        box(X,h,Z,w,h>.6?d:.075,h>.6?.075:d,col,a);
        if(h<.6&&i%4===0)box(X,.245,Z,.071,.49,.071,metal);
      }
    }
    solid(x,z,2.27,2.27,1.09);
  }
  // Mesh screen below the north tree belt. Paths remain open on the
  // west and south sides and along the approach to the sports hall.
  for(let j=0;j<=22;j++){
    const x=-36+j*3;
    box(x,1.17,-21.6,.064,2.4,.064,0x315743);
    if(j<22){
      for(let k=0;k<(coarse?4:14);k++)box(x+1.5,.18+2.04*k/(coarse?3:13),-21.6,3,.027,.025,0x4f805d);
      if(!coarse)for(let k=1;k<16;k++)box(x+k*.1875,1.2,-21.6,.016,2.07,.023,0x47805c);
    }
  }
  solid(-3,-21.6,66,.09,2.36);
  plant(T,root,coarse,(tree,bush,rand)=>{
    for(const [x,z] of seats)tree(x,0,z,8.7+rand()*3.4,false);
    for(const [x,z] of [[-15,-4],[-14,5],[-5,13],[4,-5],[6,14],[14,-5],[21,10],[-32,-14]])
      tree(x,0,z,2.3+rand()*1.9,true);
    for(let i=0;i<23;i++){
      const x=-38+i*3.17;
      tree(x,-.15,-24-rand()*1.4,7.4+rand()*6,i%6===1);
      bush(x,-.03,-22.75,1.3);
      if(x<22){
        tree(x,-.15,21+rand()*1.6,6.8+rand()*4.2,i%3===0);
        bush(x,.04,20,1.06);
      }
    }
    for(let i=0;i<11;i++)tree(32.45,0,-18+3.6*i,6+rand()*4,i%4===0);
  });
  // The small west building fits the photographed clubhouse and
  // forecourt. Internal service layout and door positions inferred.
  const tile=0xc9d7d7,trim=0x356475,glass=0x507484;
  box(-41.95,-.055,-6,7.55,.21,30,0xb1a69a);
  for(const z of [-21,9])slab(-41.95,z,7.7,.16,3.52,tile);
  for(const x of [-45.75,-38.15]){
    for(const [z,len] of [[-10.55,20.9],[5.65,6.7]]){
      slab(x,z,.16,len,1.02,tile);
      box(x,1.86,z,.12,1.68,len,glass);
      solid(x,z,.16,len,3.54);
      box(x,3.09,z,.18,.85,len,tile);
      for(let k=0;k<=len;k+=1.5)box(x,1.85,z-len/2+k,.21,1.76,.083,cream);
      for(const y of [.25,.5,.75,1,2.76,3,3.25])box(x,y,z,.181,.016,len,0x869ca5);
      for(let k=.25;k<len;k+=.25)box(x,.5,z-len/2+k,.18,1,.015,0x869ca5);
    }
    box(x,3.02,1.1,.2,1.02,2.4,trim);
    box(x,2.59,1.1,1.8,.15,2.6,cream);
  }
  for(const z of [-14,-8]){
    slab(-44.6,z,2.3,.16,3.5,tile);
    slab(-39.55,z,2.85,.16,3.5,tile);
    box(-42.21,3,z,2.55,1,.16,tile);
  }
  box(-41.95,3.56,-6,8,.13,30.9,cream);
  for(const f of [-1,1]){
    box(-41.95+f*2.13,4.21,-6,4.53,.16,31.3,0x517c71,0,-f*.312);
    for(let k=0;k<31;k++)box(-41.95+f*2.13,4.31,k-21,4.53,.065,.035,0x668f7f,0,-f*.312);
  }
  box(-41.95,4.98,-6,.24,.22,31.4,0x477264);
  const furniture=[];
  function fit(x,z,w,d,h,col){
    slab(x,z,w,d,h,col);furniture.push([x-w/2,z-d/2,w,d]);
  }
  fit(-44.7,-17,.82,5,2.2,trim);fit(-39.3,-17,.8,5,1.9,0xad825a);
  fit(-44.5,-11,1.4,3.2,.84,0xac8358);
  fit(-43,-4.5,1.03,4.4,1.1,0x996e49);
  box(-43,1.14,-4.5,1.17,.092,4.56,cream);
  fit(-44.9,-4.7,.93,4.7,2.29,trim);
  for(let k=0;k<3;k++){
    box(-44.4,.66+.59*k,-4.7,.13,.07,4.65,cream);
    for(let i=0;i<14;i++)disk(-44.35,.83+.59*k,-6.71+i*.3,.081,.29,[0xbe6551,0x6c9b75,0xeac078][i%3]);
  }
  fit(-44.45,5.85,.75,4,1.05,trim);
  for(let i=0;i<10;i++){
    box(-44.25,1.13,4.2+i*.35,.028,1.4,.03,metal);
    box(-44.25,1.84,4.2+i*.35,.09,.088,.2,metal);
  }
  for(const x of [-42,-39.7]){
    fit(x,6,1.14,1.14,.76,0xbb9164);
    for(const f of [-1,1])fit(x,6+f*1.14,.56,.51,.45,0x47746a);
  }
  // Freestanding ridged awning at the end of the forecourt.
  for(const [x,z] of [[-35.6,-11],[-35.6,14]]){
    const post=x-1.34;
    box(post,1.4,z,.086,2.8,.086,cream);solid(post,z,.18,.18,2.64);
    box(post,.12,z,.68,.18,.69,0x83877d);
    for(let i=0;i<12;i++){
      const pt=(a,r,y)=>[x+Math.sin(a)*r,y,z+Math.cos(a)*r];
      const a=i*pi/6,b=(i+1)*pi/6;
      tri.push([[x,3.36,z],pt(a,2.05,2.53),pt(b,2.05,2.53),i%2?cream:0xb7b9af]);
      box(x+Math.sin((a+b)/2)*1.98,2.48,z+Math.cos((a+b)/2)*1.98,1.07,.17,.05,0x5f837a,(a+b)/2);
    }
    disk(x,3.37,z,.38,.15,0xb8c7bf);
  }
  const color=new T.Color(),obj=new T.Object3D();
  for(const [rows,g] of [[boxes,new T.BoxGeometry()],[round,new T.CylinderGeometry(1,1,1,coarse?12:24)]]){
    const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),rows.length);
    rows.forEach(([x,y,z,w,h,d,col,a,r],i)=>{
      obj.position.set(x,y,z);obj.rotation.set(0,a,r,'YXZ');obj.scale.set(w,h,d);
      obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,color.setHex(col));
    });
    mesh.castShadow=!coarse;mesh.receiveShadow=true;root.add(mesh);
  }
  const pos=[],rgb=[],g=new T.BufferGeometry();
  for(const [a,b,d,col] of tri){
    color.setHex(col);
    for(const p of [a,b,d]){pos.push(...p);rgb.push(color.r,color.g,color.b)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  root.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  const rooms=[['Equipment storage',-21,7],['Staff room',-14,6],['Refreshments',-8,7.9],['Clubhouse entrance',-.1,2.4],['Club rental and seating',2.3,6.7]]
    .map(([name,z,d])=>({name,kind:'room',x:-45.75,z,w:7.6,d}));
  const plans=[{id:'1',building:'rungra-mini-golf',revision:1,estimated:true,trainingEligible:false,
    source:'https://koryogroup.com/travel-guide/pyongyang-mini-golf-north-korea-travel-guide',
    floorLabel:'Clubhouse',y:0,rooms,furniture,doors:[[-42.21,-14,2.55,0],[-42.21,-8,2.55,0],[-45.75,1.1,0,2.4],[-38.15,1.1,0,2.4]],
    features:[{id:'west',kind:'exit',name:'Service drive',x:-45.75,z:1.1,outdoors:true,to:[]},
      {id:'east',kind:'exit',name:'Putting lanes',x:-38.15,z:1.1,outdoors:true,to:[]}]}];
  function mapAt(e,n,h){
    const [x,z]=local(e,n);
    if(x< -45.75||x> -38.15||z< -21||z>9||h<root.position.y-.5||h>root.position.y+3.55)return;
    return {name:'Rungra Mini-Golf',plans,id:'1',x,z,planAngle:-yaw,room:rooms.find(r=>z<=r.z+r.d)?.name,
      orientation:'Putting lanes to the right',obstacles:[]};
  }
  outline(-45.75,-21,-38.15,9);
  threshold(-45.75,1.1,-Math.PI/2);threshold(-38.15,1.1,Math.PI/2);
  return {root,blocks,publicEntrances,mapAt,rings};
}

// Pyongyang Indoor Stadium, 평양체육관. OFM 14/13914/6260 OSM 26381544,
// 594320677, 1282461164 and roof part 1282461263. Chollima Street front is
// local +X. Pyongyang pp. 80–81 gives roof ends 42.5 and 34.5 metres.
// Facade bays, roof curve, step count and railings are estimates.
export const anchor=[-1582.75,1003.4];
const yaw=-.65,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const plan=[[-59.6,-71.2],[-14.4,-71.2],[-14.4,-80],[16.2,-80],[16.2,-71.2],
  [83.5,-71.2],[83.5,-33.2],[91.2,-33.2],[91.2,-27.4],[90,-27.4],[90,30],
  [91.2,30],[91.2,36],[83.5,36],[83.5,70.2],[16,70.2],[16,79.4],[-14.8,79.4],
  [-14.8,70.2],[-30.4,70.2],[-30.4,66.7],[-59.6,66.7]];
const rings=[plan.map(([x,z])=>at(x,z))];
function local(e,n){
  const a=e-anchor[0],b=n-anchor[1];
  return [c*a-s*b,s*a+c*b];
}
export function covers(e,n){
  const [x,z]=local(e,n);
  return (x>=-66.4&&x<=84&&Math.abs(z)<71.6)||(Math.abs(x)<17&&Math.abs(z)<80.2)||
    (x>83&&x<91.5&&z>=-33.4&&z<36.4);
}
export function hardscape(e,n){
  const [x,z]=local(e,n);
  return x>=-68&&x<92&&Math.abs(z)<74||Math.abs(x)<18&&Math.abs(z)<82;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],parts=[],beams=[],globes=[];
  root.name='Pyongyang Indoor Stadium';root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const white=0xf1f0e8,pearl=0xdedfd9,stone=0xc4c1b6,lip=0xe2dfd3,granite=0xa7a7a2,
    metal=0xa9b1b3,steel=0x67747a,smoke=0x3e5260,glass=0x567282,slate=0x657f8c,
    burgundy=0x7f2b35,wine=0x582527,bronze=0x897958;
  const vertices=[],colours=[],col=new T.Color();
  function panel(a,b,c,d,tint){
    col.setHex(tint);
    for(const pt of [a,b,c,a,c,d]){vertices.push(...pt);colours.push(col.r,col.g,col.b)}
  }
  function box(...data){parts.push(data)}
  function rod(...data){beams.push(data)}
  function block(x,z,w,d,lo,hi){blocks.push([...at(x,z),w,d,yaw,lo,hi])}
  function solid(x,z,w,d,lo,hi,color){
    box(x,(lo+hi)/2,z,w,hi-lo,d,color);block(x,z,w,d,lo,hi);
  }
  const sides=[-1,1];
  // Main shell and long, inset glazed entrance. Front columns are outside
  // the glazing, with a clear walking strip at the top of the stairs.
  solid(-1.3,0,116.8,115.6,-4,25,pearl);
  for(const k of sides)solid(58.38,50.35*k,2.6,14.9,-4,25,pearl);
  box(57.23,13.97,0,.28,22.06,85.77,glass);
  for(let j=-12;j<=12;j++){
    const z=j*3.38;
    for(const k of sides){
      box(57.48,4.58,z+k*.74,.16,3.08,1.43,smoke);
      box(57.59,4.33,z+k*.105,.061,.81,.052,metal);
    }
    box(57.48,7.74,z,.12,2.83,3.17,j%3===1?slate:glass);
    box(57.53,6.22,z,.22,.14,3.38,metal);
    for(let r=0;r<4;r++)box(57.49,18.16,z-1.69+r*.845,.16,13.63,.067,metal);
    box(57.53,6.25,z-1.69,.25,6.56,.142,pearl);
  }
  for(const y of [9.29,12.11,14.84,17.28,19.75,22.2,24.75])
    box(57.57,y,0,.33,.14,85.94,pearl);
  // The entrance deck, side lobbies and the service gap in the southwest wing.
  solid(75.35,-.4,16.3,141.1,-4,3.0,stone);
  for(const k of sides)solid(63.5,55.38*k,7.68,24.96,-4,3.0,stone);
  solid(62.2,0,10.1,85.8,-4,3.0,stone);
  for(const k of sides){
    const south=k===1;
    const spans=south?[[-59.6,-30.4],[-18.4,67.3]]:[[-59.6,67.3]];
    for(const [l,r] of spans){
      const x=(l+r)/2,w=r-l;
      solid(x,k*60.5,w,5.4,-4,9.54,pearl);
      solid(x,k*62.13,w,8.66,9.54,11.94,white);
      if(!south||l>-20)solid(x,k*66.66,w,7.1,-4,3,stone);
      box(x,3.13,k*63.34,w,.32,.31,granite);
      box(x,9.68,k*66.51,w,.19,.18,steel);
      box(x,11.86,k*66.53,w,.16,.18,lip);
      const bays=Math.round(w/4.08);
      for(let j=0;j<bays;j++){
        const a=l+(j+.5)*w/bays;
        box(a,6.47,k*63.27,w/bays-.46,5.67,.15,smoke);
        box(a,7.63,k*63.39,w/bays-.45,.116,.13,metal);
        box(a,6.47,k*63.41,.102,5.66,.18,metal);
        if(j%2===0)box(a-w/bays*.5,6.29,k*63.55,.53,6.57,.7,white);
      }
    }
    // Setback outer stair with solid cheek blocks.
    const end=south?70.19:71.05;
    for(let j=0;j<18;j++){
      const d=(79.45-end)/18,h=(18-j)/6;
      solid(.78,k*(end+(j+.5)*d),28.2,d+.007,-.36,h,stone);
      box(.78,h,k*(end+(j+.9)*d),28.23,.017,.069,lip);
    }
    for(const f of sides){
      solid(.78+14.77*f,k*(end+79.45)/2,1.34,79.45-end,-.5,3.61,pearl);
      box(.78+14.77*f,3.68,k*(end+79.45)/2,1.4,.14,79.45-end,granite);
    }
    // Paired solid front returns flanking the recessed lobby.
    solid(63.5,k*50.38,7.64,14.9,-4,9.6,pearl);
    for(let i=0;i<4;i++){
      box(67.39,6.43,k*(44.7+3.66*i),.17,5.76,3.22,glass);
      box(67.51,6.43,k*(44.7+3.66*i),.18,5.78,.1,white);
    }
    box(59.8,18.43,k*50.44,.26,12.4,14.86,pearl);
    for(let i=0;i<4;i++)for(let row=0;row<3;row++)
      box(60,14.32+row*3.8,k*(44.8+3.65*i),.18,2.93,2.78,glass);
  }
  solid(64.34,0,14.43,132.8,9.57,11.96,pearl);
  box(71.63,10.77,0,.22,1.43,132.86,burgundy);
  box(71.75,11.63,0,.22,.21,132.87,white);
  for(let j=-8;j<=8;j++){
    const z=j*7.42;
    solid(66.3,z,1.04,.89,3,9.57,white);
    box(66.3,3.17,z,1.24,.33,1.19,granite);
    box(66.3,9.47,z,1.5,.29,1.3,pearl);
    if(j%2===0)box(69.72,9.51,z,1.53,.15,.52,0xf5e7c9);
  }
  // Elevated architectural surrounds only. No portraits or invented lettering.
  solid(61.12,0,7.15,86.98,15.12,17.06,pearl);
  box(64.81,16.12,0,.19,1.63,86.84,burgundy);
  for(const k of sides){
    box(58.84,20.43,k*3.09,2.66,6.66,5.82,wine);
    box(60.2,20.43,k*3.09,.45,6.69,6.03,wine);
    box(60.46,20.43,k*3.09,.136,6.37,5.7,bronze);
    box(60.56,20.43,k*3.09,.09,6.12,5.46,burgundy);
    block(59.01,k*3.09,3.28,6.06,17,23.88);
  }
  // Wide entry stairs, clear of the service lane at x=94.
  for(let j=0;j<18;j++){
    const w=6.43/18,h=(18-j)/6,x=83.49+(j+.5)*w;
    solid(x,1.29,w+.006,57.54,-.27,h,stone);
    box(x+w*.37,h,1.29,.072,.02,57.55,lip);
  }
  for(const k of sides){
    const z=1.33+k*31.65;
    solid(87.32,z,7.68,5.8,-.5,3.18,pearl);
    box(87.3,3.25,z,7.84,.14,5.97,lip);
    // Retaining edges either side of the projecting stair.
    for(let i=0;i<10;i++){
      const z=k*(37.2+i*3.5);
      box(83.3,3.47,z,.09,.94,.088,metal);
    }
    for(const h of [3.39,3.93])box(83.3,h,k*53.25,.1,.08,34.14,metal);
    const lz=1.33+k*19.8;
    for(const [h,H,r,t] of [[3,3.3,.37,steel],[3.3,4.25,.21,metal],[4.25,9.27,.089,steel],[9.27,9.46,.23,metal]])
      rod([81.88,h,lz],[81.88,H,lz],r,t);
    globes.push([81.88,9.76,lz]);block(81.88,lz,.44,.44,3,10.07);
  }
  // Lift at both ends. Six seams run longitudinally from river to forecourt.
  const y=x=>x< -17?30.5+4*((x+17)/49.1)**2:30.5+12*((x+17)/89.7)**2;
  const plate=(x,z,h=0)=>[x,y(x)+h,z];
  for(let i=0;i<42;i++){
    const l=-66.1+138.8*i/42,r=-66.1+138.8*(i+1)/42;
    for(let j=0;j<7;j++){
      const a=-61.78+123.56*j/7,b=a+123.56/7;
      panel(plate(l,a),plate(l,b),plate(r,b),plate(r,a),j===0||j===6?0x959d9e:j%2?0xb9c0bd:0xb6bcba);
      if(j)rod(plate(l,a,.094),plate(r,a,.094),.135,0x7b878a);
    }
    panel(plate(l,-61.78,-1.88),plate(r,-61.78,-1.88),plate(r,61.78,-1.88),plate(l,61.78,-1.88),stone);
    for(const k of sides){
      const z=k*61.78;
      panel(plate(l,z),plate(r,z),plate(r,z,-1.88),plate(l,z,-1.88),white);
      rod(plate(l,z,-1.64),plate(r,z,-1.64),.108,metal);
      if(r<=-59.6||l>=59.6)continue;
      const a=Math.max(-59.6,l),b=Math.min(59.6,r),q=57.84*k;
      panel(plate(a,q,-1.75),plate(b,q,-1.75),[b,24.95,q],[a,24.95,q],slate);
      box(a,(y(a)+23.2)/2,k*57.95,.22,y(a)-26.5,.43,pearl);
    }
    if(l> -60&&r<60)block((r+l)/2,0,r-l,115.58,25,(y(l)+y(r))/2);
  }
  for(const k of sides){
    for(let i=0;i<24;i++){
      const x=-59.6+(i+.5)*119.2/24;
      box(x,18.36,k*57.94,4.24,12.37,.2,i%3?glass:slate);
      box(x,18.35,k*58.08,.122,12.35,.21,metal);
      box(x-2.43,18.46,k*58.2,.46,13.05,.82,white);
    }
    for(const h of [15.08,18.35,21.5,24.77])box(0,h,k*58.21,119.2,.42,.69,pearl);
  }
  // Front attic, overhanging folded fascia and six shadowed gable joints.
  for(const k of sides){
    const x=k>0?72.7:-66.1;
    box(x,y(x)-.92,0,.16,1.9,123.56,white);
    box(k*59.54,(y(k*59.54)+23.05)/2,0,.42,y(k*59.54)-26.67,115.6,smoke);
  }
  for(let j=0;j<7;j++){
    const a=-61.78+j*123.56/7,b=a+123.56/7;
    panel([65.8,35.07,a],[65.8,35.07,b],[71.16,40.26,(a+b)/2],[71.16,40.26,(a+b)/2],white);
    for(const z of [a,b]){
      panel([65.8,35.07,z],[72.7,40.7,z],[71.16,40.26,(a+b)/2],[71.16,40.26,(a+b)/2],pearl);
      if(z===a||j===6)rod([65.74,35.04,z],[72.7,40.6,z],.124,metal);
    }
  }
  for(const k of sides){
    const p=(x,z)=>[x,y(x)-1.88,z];
    const x=k>0?65.8:-65.8;
    panel([k*59.58,24.95,-57.8],[k*59.58,24.95,57.8],p(x,57.8),p(x,-57.8),k>0?burgundy:stone);
    for(const f of sides){
      const q=57.8*f;
      panel([k*59.58,24.95,q],p(x,q),p(k*59.58,q),p(k*59.58,q),pearl);
    }
    for(let j=-12;j<=12;j++){
      const z=j*4.74;
      rod([k*59.65,24.95,z],p(x,z),.111,k>0?wine:metal);
    }
  }
  // Rear service elevations. The mapped drive wraps the northwest wall.
  for(let i=-11;i<=11;i++){
    for(let j=0;j<5;j++)box(-59.83,3.62+j*4.69,i*4.94,.29,3.48,4.11,glass);
    box(-60.0,13,i*4.94-2.43,.56,24.1,.47,pearl);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));g.computeVertexNormals();
  const roof=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  roof.castShadow=roof.receiveShadow=true;root.add(roof);
  const mat=new T.MeshLambertMaterial(),up=new T.Vector3(0,1,0),obj=new T.Object3D();
  function batch(geo,list,pose){
    const mesh=new T.InstancedMesh(geo,mat,list.length);
    list.forEach((p,i)=>{const color=pose(...p);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(color))});
    mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  }
  batch(new T.BoxGeometry(),parts,(x,y,z,w,h,d,color)=>{
    obj.position.set(x,y,z);obj.scale.set(w,h,d);return color;
  });
  batch(new T.CylinderGeometry(1,1,1,8),beams,(a,b,r,tint)=>{
    const x=new T.Vector3(...a),b1=new T.Vector3(...b),dir=b1.clone().sub(x);
    obj.position.lerpVectors(x,b1,.5);obj.scale.set(r,dir.length()+.01,r);
    obj.quaternion.setFromUnitVectors(up,dir.normalize());return tint;
  });
  batch(new T.SphereGeometry(.36,14,10),globes,(x,y,z)=>{
    obj.position.set(x,y,z);obj.scale.setScalar(1);return 0xfff4d7;
  });
  return {root,blocks,rings};
}

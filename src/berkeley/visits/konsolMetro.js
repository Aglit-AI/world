// Konsol Metro. OpenFreeMap 14/13914/6259 building segment 147178950.
// POIs 92919595721 on SW face and 92919595711 inside NE half. Rail marker
// 70380589321 is under the road junction, not another street pavilion.
// Pale ribbed roof and square cap after z19 aerial review. Side elevation
// estimated from Hwanggumbol and Hyoksin, 2427junction.com/dprkpyongyanghs.html.
// The station name on that survey's 70a-1hs38.jpg confirms 건설.
export const anchor=[-1664,-283.65];
const yaw=.755,c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
export const rings=[[[-1666.3,-270.9],[-1651,-285.2],[-1661.6,-296.4],[-1676.9,-282]]];
export function covers(east,south){
  const a=east-anchor[0],b=south-anchor[1];
  return Math.abs(c*a-s*b)<=10.56&&Math.abs(s*a+c*b-.05)<=7.72;
}
export function build(T,coarse){
  const root=new T.Group(),site=new T.Group(),blocks=[];
  root.name='건설';site.position.set(anchor[0],0,anchor[1]);site.rotation.y=yaw;root.add(site);
  const stone=0xe1d7c0,cream=0xeee8d9,roof=0xd4d5d2,shade=0xa89b86;
  const granite=0x988982,sill=0x69615d,frame=0x47524e,steel=0xb4b5ab;
  const sky=0x6d8e99,glass=0x344b53,red=0xb82c2d;
  const p=[],v=[],n=[],idx=[],rgb=new T.Color();
  const cube=new T.BoxGeometry();
  function stamp(g,x,y,z,w,h,d,col,yaw=0,roll=0){
    const start=p.length/3,c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(roll),b=Math.sin(roll);
    const pos=g.attributes.position,norm=g.attributes.normal;
    rgb.set(col);
    for(let k=0;k<pos.count;k++){
      const u=w*pos.getX(k),r=h*pos.getY(k),t=d*pos.getZ(k),f=a*u-b*r;
      p.push(x+c*f+s*t,y+b*u+a*r,z-s*f+c*t);
      const l=norm.getX(k),m=norm.getY(k),o=norm.getZ(k),q=a*l-b*m;
      n.push(c*q+s*o,b*l+a*m,-s*q+c*o);
      v.push(rgb.r,rgb.g,rgb.b);
      if(!g.index)idx.push(start+k);
    }
    if(g.index)for(const k of g.index.array)idx.push(start+k);
  }
  function box(...a){stamp(cube,...a)}
  function solid(x,z,w,d,hi,lo=-8){blocks.push([...world(x,z),w,d,yaw,lo,hi])}
  // Both short walls are inset between corner piers, so the door threshold
  // sits under the deep roof edge. Only the southwest door line is surveyed.
  box(0,-1.1,0,19.16,13.8,15.34,stone);
  solid(0,0,19.16,15.34,5.8);
  for(const sign of [-1,1]){
    for(const side of [-1,1]){
      const x=sign*10.04,z=side*6.36;
      box(x,-1.1,z,.94,13.8,2.62,stone);
      box(x,.31,z,1.01,.64,2.65,granite);
      solid(x,z,.96,2.62,5.8);
    }
    box(sign*10.02,.08,0,1.13,.16,10.12,granite);
    solid(sign*10.02,0,1.13,10.12,.16);
    box(sign*9.65,2.94,0,.18,5.56,10.12,frame);
    for(let i=-3;i<=3;i++){
      const z=i*1.398;
      box(sign*9.77,4.34,z,.16,2.38,1.29,sky);
      box(sign*9.83,1.65,z,.14,2.95,1.31,steel);
      box(sign*9.94,1.77,z,.13,2.54,1.12,glass);
      if(!coarse){
        box(sign*9.91,4.74,z,.13,.07,1.32,frame);
        box(sign*10.03,1.27,z,.09,.09,1.13,steel);
        box(sign*10.13,1.41,z+.42,.07,.62,.065,cream);
        for(const y of [1.13,1.69])box(sign*10.08,y,z+.42,.16,.05,.05,steel);
      }
    }
    box(sign*10.04,3.09,0,1.14,.21,10.24,cream);
    solid(sign*9.78,0,.41,10.1,5.8);
    solid(sign*10.08,0,1.17,10.1,3.2,2.98);

    // Repeated bronze-framed panes, dark ventilation slots and granite sill.
    box(0,.32,sign*7.71,20.99,.65,.19,granite);
    box(0,.72,sign*7.82,19.46,.16,.34,sill);
    for(let i=-4;i<=4;i++){
      const x=i*2.13;
      box(x,3.15,sign*7.72,1.91,4.68,.14,frame);
      for(const j of [-1,1]){
        const u=x+j*.456;
        box(u,2.38,sign*7.81,.838,2.97,.07,glass);
        box(u,4.69,sign*7.81,.838,1.43,.07,sky);
        if(!coarse)box(u,1.37,sign*7.86,.85,.06,.08,steel);
      }
      box(x,3.94,sign*7.87,1.92,.086,.08,steel);
      if(!coarse)for(let k=0;k<5;k++)box(x,5.11+.072*k,sign*7.88,1.8,.032,.09,frame);
    }
    for(let i=-4.5;i<=4.5;i++)box(i*2.13,3.14,sign*7.92,.22,4.94,.57,cream);
    solid(0,sign*7.92,19.42,.55,5.65,.6);
  }
  box(0,5.65,0,21.71,.25,16.58,shade);
  box(0,6.18,0,22.11,.92,16.89,cream);
  box(0,6.63,0,22.32,.11,17.12,sill);
  box(0,6.72,0,22.41,.14,17.19,roof);
  solid(0,0,22.41,17.19,6.79,5.58);
  for(const sign of [-1,1]){
    box(0,6.89,sign*8.47,22.42,.21,.21,roof);
    box(sign*11.09,6.89,0,.21,.21,16.78,roof);
    for(let j=-5;j<=5;j++)box(sign*8.44,6.86,j*1.47,4.92,.15,.19,0xe1e2df);
  }
  box(0,7.01,0,4.24,.45,4.23,shade);
  box(0,7.29,0,4.37,.16,4.35,steel);
  box(0,7.4,0,4.09,.06,4.1,0x747e80);
  solid(0,0,4.37,4.35,7.43,6.79);
  // Two verified syllables in relief on the street-facing fascia.
  const strokes=[
    [[0,.88,.45,.88],[.45,.88,.4,.63],[.4,.63,.07,.37],[.53,.63,.87,.63],[.87,.99,.87,.27],[.16,.28,.16,.05],[.16,.05,.92,.05]],
    [[.28,.97,.24,.77],[.24,.77,.01,.51],[.25,.78,.53,.51],[.53,.74,.85,.74],[.85,.99,.85,.47],[.16,.4,.85,.4],[.85,.4,.85,.22],[.16,.22,.85,.22],[.16,.22,.16,.04],[.16,.04,.89,.04]]
  ];
  for(let i=0;i<2;i++)for(const [x,y,u,z] of strokes[i]){
    box((i-.5)*1.22+.76*((x+u)*.5-.5),5.81+.36*(y+z),8.52,
      .74*Math.hypot(x-u,y-z)+.042,.083,.13,red,0,Math.atan2(z-y,u-x));
  }
  cube.dispose();
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['normal',n],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:0x171919,shininess:16}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;site.add(mesh);
  return {root,blocks,rings};
}

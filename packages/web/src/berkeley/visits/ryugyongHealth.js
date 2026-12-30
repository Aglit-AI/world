// Ryugyong Health Complex and People's Outdoor Ice Rink.
// OpenFreeMap z14 13915/6260: outer 30967120 and three aligned 316470110 parts.
// Laika ac 2014, Koryo Tours exterior, Korea in Kim Jong Un's Era (2019).
// Estimated roof profile, steel spacing, aperture finish and facade subdivisions.
export const anchor=[1178.2,677.75];
const yaw=-.2273,c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
export const rings=[[[-25.7,-105],[25.7,-105],[25.7,105],[-25.7,105]].map(([x,z])=>world(x,z))];
export function covers(e,n){
  const x=e-anchor[0],z=n-anchor[1];
  return Math.abs(c*x-s*z)<=26&&Math.abs(s*x+c*z)<=105.5;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],items=[],posts=[];
  root.name="Ryugyong Health Complex";
  root.rotation.y=yaw;root.position.set(anchor[0],0,anchor[1]);
  const white=0xecebe3,silver=0xc7cfd0,metal=0x9daaaa,navy=0x2b4757,
    glass=0x426a80,blue=0x598496,plinth=0x8f918e,cream=0xddd9ce;
  function box(x,y,z,w,h,d,col,angle=0){items.push([x,y,z,w,h,d,col,angle])}
  function contact(x,z,w,d,h,lo=-4,turn=0){blocks.push([...world(x,z),w,d,yaw+turn,lo,h])}
  function beam(a,b,r,col){posts.push([a,b,r,col])}
  function column(x,z,h,r,col){beam([x,0,z],[x,h,z],r,col)}
  // South health wing, narrow central link and the higher volume of the rink.
  // Recess the long elevations behind the curving steel canopy.
  const level=z=>18.6+4.15*Math.cos((z+6)*Math.PI/57)+1.36*Math.sin(z*Math.PI/72);
  const roof=(x,z)=>level(z)+1.7*Math.pow(x/26,2)+1.55*Math.pow(Math.abs(z)/105,9);
  const pos=[],colors=[],color=new T.Color();
  function quad(a,b,c,d,col){
    color.setHex(col);
    for(const v of [a,b,c,a,c,d]){pos.push(...v);colors.push(color.r,color.g,color.b)}
  }
  const at=(x,z,dy=0)=>[x,roof(x,z)+dy,z];
  // Transverse sheet joints stop at the actual oval in the northern roof.
  const rz=-59,rx=15.2,rd=8.8;
  for(let i=0;i<126;i++){
    const t=i*210/126-105,b=(i+1)*210/126-105;
    const gap=z=>rx*Math.sqrt(Math.max(0,1-((z-rz)/rd)**2));
    const u=gap(t),v=gap(b);
    for(const k of [-1,1]){
      const width=26*k;
      for(let j=0;j<4;j++){
        const X=(g,n)=>g*k+(width-g*k)*n/4;
        quad(at(X(u,j),t),at(X(v,j),b),at(X(v,j+1),b),at(X(u,j+1),t),
          j===0&&i%6===1?0xc8cccb:i%6===0?0xc1c6c6:0xd6d7d3);
      }
      quad(at(width,t),at(width,b),at(width,b,-.58),at(width,t,-.58),white);
      quad(at(width,t,-.58),at(width,b,-.58),at(width,b,-.75),at(width,t,-.75),metal);
      if(u||v){
        quad(at(k*u,t),at(k*v,b),at(k*v,b,-.95),at(k*u,t,-.95),silver);
        quad(at(k*u,t,-.95),at(k*v,b,-.95),at(0,b,-.95),at(0,t,-.95),navy);
      }
    }
  }
  for(const k of [-1,1]){
    for(let j=0;j<26;j++){
      const l=-26+2*j,r=l+2,z=k*105;
      quad(at(l,z),at(r,z),at(r,z,-.75),at(l,z,-.75),white);
    }
  }
  // Deep fascia and transverse triangulated cantilevers under both raised ends.
  for(const k of [-1,1]){
    const z=96*k;
    box(0,4.8,z,40,13.6,.42,glass);
    box(0,.14,z,40,.44,1,plinth);
    contact(0,92*k,40,8,11.6);
    for(let x=-20;x<=20;x+=2){
      const h=roof(x,z)-1.5;
      box(x,h/2,z+.25*k,.11,h,.16,silver);
      if(x%8===0){
        column(x,99*k,roof(x,99*k)-.8,.23,white);
        beam([x,roof(x,z)-3.3,z],[x,roof(x,104*k)-.85,104*k],.13,silver);
      }
    }
    for(const h of [3.35,6.75,10.15])box(0,h,z+.34*k,40,.4,.42,white);
    for(let i=0;i<10;i++){
      const a=-20+4*i,b=a+4;
      quad(at(a,z,-1),at(b,z,-1),[b,10,z],[a,10,z],glass);
    }
    for(const d of [99,103]){
      for(let i=0;i<12;i++){
        const l=-24+i*4,r=l+4,j=d*k;
        beam(at(l,j,-.84),at(r,j,-.84),.11,white);
        beam(at(l,j,-1.96),at(r,j,-1.96),.095,silver);
        beam(at(l,j,-.84),at(l+2,j,-1.96),.085,silver);
        beam(at(l+2,j,-1.96),at(r,j,-.84),.085,silver);
      }
    }
  }
  for(let i=0;i<32;i++){
    const l=-96+6*i,r=l+6,z=l+3,h=Math.min(level(l),level(r))-1.15;
    box(0,(h-4)/2,z,39.8,h+4,6.01,i%4===2?blue:glass);
    contact(0,z,39.8,6,level(z));
    for(const k of [-1,1]){
      const x=k*20;
      box(x,.31,z,.32,.62,6,plinth);
      for(let y=4;y<h-.45;y+=4)box(x,y,z,.5,.54,6,white);
      for(let j=0;j<3;j++)box(x,h/2,l+j*2,.21,h,.13,silver);
      quad(at(x,l,-.75),at(x,r,-.75),[x,h-.1,r],[x,h-.1,l],cream);
      const edge=24.45*k;
      if(i%2===0){
        column(edge,l,roof(edge,l)-.8,.19,white);
        contact(edge,l,.4,.4,roof(edge,l)-.8);
      }
      for(const t of [-.84,-2.18])beam(at(edge,l,t),at(edge,r,t),.105,silver);
      beam(at(edge,l,-.85),at(edge,z,-2.18),.073,white);
      beam(at(edge,z,-2.18),at(edge,r,-.85),.073,white);
      beam(at(x,l,-2.26),at(edge,l,-.86),.1,metal);
    }
  }
  // Street stair aligns with the mapped approaches at local z=-10.
  // Faceted glass drum with continuous spandrels and a recessed threshold.
  const center=-10;
  for(let j=0;j<20;j++){
    const a=(j-9.5)*Math.PI/20,dx=Math.cos(a),dz=Math.sin(a),x=18+7.35*dx,z=center+11*dz;
    const turn=Math.atan2(7.35*dz,11*dx),width=Math.hypot(7.35*dz,11*dx)*Math.PI/20+.04;
    box(x,9,z,.24,18,width,j%3===0?glass:blue,turn);
    box(x+.13*dx,9,z+.13*dz,.15,18,.095,white,turn);
    for(const y of [.42,4.1,8.3,12.5,16.7])box(x+.19*dx,y,z+.19*dz,.46,.53,width+.04,white,turn);
    contact(x,z,.44,width,18,-2,turn);
  }
  box(25.72,3.91,center,5.74,.28,12.6,white);
  box(25.72,3.7,center,5.66,.15,12.46,metal);
  for(const dz of [-4.96,4.96]){
    column(27.65,center+dz,3.69,.136,silver);
    contact(27.65,center+dz,.29,.29,3.69);
  }
  for(const dz of [-2.35,0,2.35]){
    box(25.6,1.93,center+dz,.23,3.18,2.31,navy);
    for(const dir of [-1,1]){
      box(25.77,1.86,center+dz+dir*.55,.13,2.91,1.03,glass);
      box(25.88,1.42,center+dz+dir*.125,.06,1.04,.052,silver);
    }
  }
  for(let i=0;i<3;i++){
    const d=3.9-.38*i;
    box(25.1+d*.5,.052*i,center,d,.104*(i+1),12.8,cream);
    contact(25.1+d*.5,center,d,12.8,.052+.104*i,-.15);
  }
  // Rectangular raised service light over the health wing.
  box(0,level(26)+1.28,26,25.6,5.4,30,metal);
  box(0,level(26)+4.08,26,26,.25,30.3,silver);
  for(let x=-12;x<=12;x+=2)box(x,level(26)+4.23,26,.087,.08,30,white);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const shell=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  shell.castShadow=shell.receiveShadow=true;root.add(shell);
  const mat=new T.MeshLambertMaterial(),obj=new T.Object3D(),axis=new T.Vector3(0,1,0);
  function instances(geometry,list,f){
    const batch=new T.InstancedMesh(geometry,mat,list.length);
    list.forEach((item,i)=>{const tint=f(...item);obj.updateMatrix();batch.setMatrixAt(i,obj.matrix);batch.setColorAt(i,new T.Color(tint))});
    batch.castShadow=batch.receiveShadow=true;root.add(batch);
  }
  instances(new T.BoxGeometry(),items,(x,y,z,w,h,d,col,a)=>{
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,a,0);return col;
  });
  instances(new T.CylinderGeometry(1,1,1,8),posts,(a,b,r,col)=>{
    const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start);
    obj.position.lerpVectors(start,end,.5);obj.scale.set(r,dir.length(),r);
    obj.quaternion.setFromUnitVectors(axis,dir.normalize());return col;
  });
  return {root,rings,blocks};
}

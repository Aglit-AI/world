// Sungri Street, Taedonggang Hotel site. Map axis and height breaks from
// OFM 14/13915/6260. The former five-storey hotel's finishes are a reference
// only. Current bay count, glazing, canopy and grades are estimates.
export const anchor=[-29,1994];
const yaw=-.23,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const plan=[[-26.35,-31.9],[-13,-31.9],[-13,-34],[-8.2,-34],[-8.2,-62.3],[15.2,-62.3],
  [15.2,-11],[25.8,-11],[25.8,-1.7],[27.8,-1.7],[27.8,23.4],[25.8,23.4],
  [25.8,33.4],[15.2,33.4],[15.2,56.1],[-13,56.1],[-13,53.2],[-26.35,53.2]];
const rings=[plan.map(([x,z])=>at(x,z))];
const masses=[
  [-26.35,-31.9,-13,53.2,33],[-13,-31.9,-1.5,53.2,32.98],[-13,-34,.4,-31.9,32.96],[-13,53.2,.4,56.1,32.96],[-1.5,-31.9,.4,-25.2,32.97],[-1.5,47.3,.4,53.2,32.97],
  [-1.5,-1.7,27.8,23.4,33],[-1.5,-6,4.4,-1.7,30],[-1.5,23.4,4.4,27.3,30],
  [-8.2,-62.3,.4,-34,8],[.4,-62.3,15.2,-1.7,11],[-1.5,-25.2,.4,-6,10.96],
  [15.2,-11,25.8,-1.7,10.96],[4.4,23.4,15.2,27.3,11],[-1.5,27.3,15.2,47.3,11],
  [.4,47.3,15.2,56.1,11],[15.2,23.4,25.8,33.4,10.96]
];
export function covers(e,n){
  const x=c*(e+29)-s*(n-1994),z=s*(e+29)+c*(n-1994);
  return masses.some(([a,b,d,f])=>x>a-.35&&x<d+.35&&z>b-.35&&z<f+.35);
}
export function hardscape(e,n){
  const x=c*(e+29)-s*(n-1994),z=s*(e+29)+c*(n-1994);
  return covers(e,n)||x>=-46&&x< -26&&z>=-32&&z<=53.2;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],parts=[],points=[],colors=[],color=new T.Color();
  root.name='Taedonggang Hotel site';root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const cream=0xe1dacc,band=0xf2ebdb,base=0xaba49a,trim=0xcac4b9,
    slate=0x65676b,glass=[0x475a66,0x546673,0x687784,0x4c5b67],shadow=0x393f46;
  const box=(...args)=>parts.push(args);
  function block(x,z,w,d,lo,hi){blocks.push([...at(x,z),w,d,yaw,lo,hi])}
  for(const [a,b,d,f,H] of masses){
    const x=(a+d)/2,z=(b+f)/2,w=d-a,l=f-b;
    block(x,z,w,l,-3,H);
    box(x,(H-3)/2,z,w,H+3,l,cream);
    box(x,H-.21,z,w+.36,.36,l+.36,band);
    box(x,H+.035,z,w-.2,.07,l-.2,slate);
  }
  // West and east hipped spans, broad edge aprons and raised ridge caps.
  function hip(x,z,w,d,low,rise,offset,tint){
    const a=[x-w/2,low,z-d/2],b=[x+w/2,low,z-d/2],e=[x+w/2,low,z+d/2],f=[x-w/2,low,z+d/2];
    const m=w>d?[x-w/2+offset,low+rise,z]:[x,low+rise,z-d/2+offset];
    const n=w>d?[x+w/2-offset,low+rise,z]:[x,low+rise,z+d/2-offset];
    function face(...list){
      color.setHex(tint);
      for(const p of list){points.push(...p);colors.push(color.r,color.g,color.b)}
    }
    if(w>d){face(a,m,b,m,n,b,b,n,e,e,n,f,n,m,f,f,m,a)}
    else{face(a,m,b,b,m,n,b,n,e,e,n,f,f,n,m,f,m,a)}
    box(x,low+rise,z,n[0]-m[0]+.25,.19,n[2]-m[2]+.25,tint);
  }
  hip(-13.9,10.65,17.7,78,33.1,2.1,5,0x989593);
  hip(10.6,10.85,23.6,18.6,33.1,2.05,4,0x97938f);
  hip(7.8,-32,14.6,59.8,11.09,.83,1.7,0x888d95);
  hip(7.15,37.3,16.6,19.8,11.09,1.15,1.5,0x8daba2);

  // Each facade strip is parameterized along its own horizontal tangent.
  function elevation(alongX,wall,sign,start,end,count,levels,first=0,entry=false){
    const pitch=(end-start)/count,mid=(end+start)/2;
    const draw=(i,y,p,w,h,r,col)=>alongX?box(i,y,wall+sign*p,w,h,r,col):box(wall+sign*p,y,i,r,h,w,col);
    if(!first){
      draw(mid,1.75,.035,end-start,5.1,.095,base);
      draw(mid,.33,.09,end-start,.57,.17,slate);
      draw(mid,4.38,.1,end-start,.255,.25,band);
      for(let i=1;i<6;i++)draw(mid,.65+i*.6,.09,end-start,.033,.02,0x8c867c);
    }
    if(levels===9){
      draw(mid,24.69,.078,end-start,.24,.19,trim);
      draw(mid,32.16,.115,end-start,.35,.25,trim);
      draw(mid,32.54,.18,end-start,.17,.38,band);
    }
    for(let i=0;i<count;i++){
      const u=start+(i+.5)*pitch;
      if(entry&&(i===9||i===14))draw(u-pitch/2,18.42,.18,.73,27.5,.38,band);
      for(let j=first;j<levels;j++){
        if(entry&&!j&&Math.abs(u-mid)<6)continue;
        const y=j?6.17+(j-1)*3.39:2.24,w=pitch*(j?.46:.51),h=j?1.96:2.34;
        draw(u,y,.093,w+.14,h+.13,.095,band);
        draw(u,y,.156,w,h,.062,glass[(i*7+j*j+Math.floor(i/3))%4]);
        draw(u,y,.198,.064,h,.052,trim);
        draw(u,y+.26*h,.201,w,.071,.046,band);
        draw(u,y-h/2-.065,.196,w+.25,.12,.29,trim);
      }
    }
  }
  elevation(false,-26.35,-1,-31.9,53.2,23,9,0,true);
  for(const [sign,outer,tip,wing] of [[-1,-31.9,-34,-1.7],[1,53.2,56.1,23.4]]){
    elevation(true,outer,sign,-26.35,-13,4,9);
    elevation(true,tip,sign,-13,.4,4,9,sign===1?0:3);
    elevation(true,wing,sign,4.4,27.8,6,9,3);
  }
  elevation(false,-1.5,1,-25.2,-6,5,9,3);
  elevation(false,-1.5,1,27.3,47.3,5,9,3);
  elevation(false,27.8,1,-1.7,23.4,7,9);
  elevation(false,15.2,1,-62.3,-11,13,3);
  elevation(false,15.2,1,33.4,56.1,6,3);
  elevation(false,-8.2,-1,-62.3,-34,7,2);
  elevation(true,-62.3,-1,.4,15.2,4,3);
  elevation(true,56.1,1,.4,15.2,4,3);
  for(const z of [-6.35,28.4])elevation(false,25.8,1,z-4.55,z+4.55,3,3);
  // Low street canopy, pedestrian walk, stone jambs and boundary planting.
  const center=10.65;
  box(-36.15,-.095,center,19.6,.22,85.1,0xb9b5ac);
  for(let j=-14;j<=14;j++)box(-36.15,.017,center+3*j,19.6,.004,.035,0x979691);
  box(-30.4,4.61,center,8.3,.59,12.4,trim);
  box(-30.4,4.94,center,8.5,.14,12.6,band);
  box(-30.4,5.03,center,8.05,.08,12.3,slate);
  box(-26.55,2.04,center,.36,4,10.5,shadow);
  for(let i=-3;i<=3;i++){
    const z=center+i*1.45;
    box(-26.75,1.57,z,.1,3,1.35,glass[0]);
    box(-26.75,3.55,z,.1,.78,1.35,glass[2]);
    box(-26.83,1.29,z+.56,.065,.76,.048,0xd2bd88);
  }
  for(const k of [-1,1]){
    const z=center+5.22*k;
    block(-33.6,z,.62,.62,0,4.38);
    box(-33.6,2.16,z,.62,4.32,.62,band);
    box(-33.6,.29,z,.82,.58,.82,base);
    box(-26.86,2.17,z,.91,4.34,.73,cream);
    const line=center+k*24;
    box(-28,.13,line,2,.26,31,0x536444);
    box(-29.05,.16,line,.17,.32,31.2,trim);
    for(let j=-5;j<=5;j++)box(-28,.51,line+j*2.75,1.29,.68,2.62,j%3?0x536d41:0x47623e);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const roof=new T.Mesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
  const pose=new T.Object3D();
  parts.forEach(([x,y,z,w,h,d,col],i)=>{
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,color.setHex(col));
  });
  for(const m of [mesh,roof]){m.castShadow=m.receiveShadow=true;root.add(m)}
  return {root,blocks,rings};
}

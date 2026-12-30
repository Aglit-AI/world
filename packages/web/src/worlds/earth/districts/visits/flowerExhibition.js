// East bank flower exhibition hall. OSM POI 2312150792, OpenFreeMap
// 14/13915/6259 building 24560220. Roof after Alkhimov Maxim, 2009-10-08.
// East elevation after Laika ac (7984385283) and Brodrecht (22783173970).
// Estimated heights. Historical signage omitted because the mapped name differs.
export const anchor=[1314.2,169.8];
const yaw=-.24,c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const outline=[[-22.8,67.2],[-23.2,1.4],[-26,1.6],[-25.9,-27.6],
  [-23.5,-27.2],[-23.3,-67.4],[24.6,-67.1],[24.8,29.3],[20.9,29.3],[21.2,67.4]];
export const rings=[outline.map(([x,z])=>world(x,z))];
export function covers(east,south){
  const a=east-anchor[0],b=south-anchor[1],x=c*a-s*b,z=s*a+c*b;
  return z>=-67.4&&z<=67.4&&x>=(z>=-27.6&&z<=1.6?-26:-23.5)&&x<=(z<=29.3?24.8:21.2);
}
export function build(T,coarse){
  const root=new T.Group(),site=new T.Group(),blocks=[];
  root.name='옥류전시관';site.position.set(anchor[0],0,anchor[1]);site.rotation.y=yaw;root.add(site);
  const cream=0xeee5ce,sand=0xd9c6a5,rose=0xb19a87,plum=0x7d5550,ash=0xa7988d;
  const steel=0xb2bab6,frame=0x2d4248,glass=0x3f626d,sky=0x709499;
  const p=[],v=[],index=[],rgb=new T.Color();
  const cube=new T.BoxGeometry();
  function stamp(g,x,y,z,w,h,d,col){
    const start=p.length/3,a=g.attributes.position;
    rgb.set(col);
    for(let j=0;j<a.count;j++){
      p.push(x+w*a.getX(j),y+h*a.getY(j),z+d*a.getZ(j));
      v.push(rgb.r,rgb.g,rgb.b);
    }
    for(const j of g.index.array)index.push(start+j);
  }
  function box(...a){stamp(cube,...a)}
  function solid(x,z,w,d,hi,lo=-8){blocks.push([...world(x,z),w,d,yaw,lo,hi])}

  // Projecting slab with a convex face. Parallel cross sections keep the
  // reveal, edge strip and soffit matched around each canopy.
  function bow(x,z,width,rise,y,h,col){
    const start=p.length/3,count=coarse?10:32;
    rgb.set(col);
    for(let i=0;i<=count;i++){
      const t=2*i/count-1,out=rise*(1-t*t),a=start+i*4;
      for(const [dx,dy] of [[-.2,0],[out,0],[out,h],[-.2,h]]){
        p.push(x+dx,y+dy,z+width*t/2);v.push(rgb.r,rgb.g,rgb.b);
      }
      if(i)for(let j=0;j<4;j++){
        const u=a+j,b=a+(j+1)%4;
        index.push(u-4,b,u,b,u-4,b-4);
      }
    }
    const a=start+count*4;
    index.push(start,start+2,start+1,start,start+3,start+2,a,a+1,a+2,a,a+2,a+3);
  }
  function mass(l,r,f,b,h){
    const x=(l+r)/2,z=(f+b)/2,w=r-l,d=b-f;
    box(x,(h-8)/2,z,w,h+8,d,sand);
    box(x,-3.38,z,w+.12,9.24,d,rose);
    box(x,h-.24,z,w+.36,.46,d+.36,cream);
    box(x,h,z,w+.14,.08,d+.14,ash);
    solid(x,z,w,d,h);
  }
  // Paired gallery wings and the staggered river-side projection.
  mass(-23.25,21,-67.2,-28,12.64);
  mass(-23,21,29,67.2,12.64);
  mass(-23,18,-28,29,12.8);
  mass(-25.84,-23,-27.5,1.5,13.2);
  mass(21,24.56,-67.2,-51.1,13.2);
  mass(21,24.56,-35,-28,13.2);
  mass(18,24.56,-28,-23,13.2);
  mass(18,24.56,23,29,13.2);

  // Low transverse roof monitors in two banks on either side of the high hall.
  for(const side of [-1,1]){
    for(const x of [-10.3,10.2])for(let j=0;j<3;j++){
      const z=side*(31.4+j*11.25),w=17.4;
      box(x,13.34,z,w,1.32,9.72,rose);
      box(x,13.73,z+side*4.9,w-.6,1.52,.1,glass);
      if(!coarse)for(let k=-5;k<=5;k++)box(x+k*1.55,13.74,z+side*4.99,.08,1.54,.11,steel);
      for(let k=0;k<6;k++)box(x,13.99+k*.14,z+side*(k-2.5)*1.67,w+.3,.22,1.73,
        side<0?0x965445:0x555553);
      solid(x,z,w,9.75,14.8,12.6);
    }
    for(let j=-4;j<=4;j++){
      const x=j*4.36-1;
      for(const y of [3.7,9.1]){
        box(x,y,side*67.27,3.08,3.5,.13,glass);
        if(!coarse){
          box(x,y,side*67.36,.09,3.51,.11,steel);
          box(x,y+.73,side*67.36,3.08,.1,.11,steel);
        }
      }
    }
  }
  function curtain(x,z,w,b,h,cols,rows,dir=1){
    const out=dir*.08;
    box(x+out,b+h/2,z,.15,h,w,glass);
    if(!coarse)for(let j=0;j<rows;j++){
      box(x+1.9*out,b+(j+.5)*h/rows,z,.035,h/rows-.07,w-.1,
        [0x456370,0x42606b,0x344f5b,0x65858d,sky,0x55747f][j%6]);
    }
    for(let i=0;i<=cols;i++)box(x+out*2.9,b+h/2,z+w*(i/cols-.5),.17,h,.095,frame);
    for(let j=0;j<=rows;j++)box(x+out*2.8,b+h*j/rows,z,.12,.095,w,frame);
  }
  for(const [x,z,w] of [[21,47.94,34],[21,-43.05,15],[-23.25,-47.65,35],[-23,34.7,61],[-25.84,-13,26]]){
    const dir=Math.sign(x);
    for(const y of [1.78,7.19])curtain(x,z,w,y,4.41,Math.round(w/1.8),3,dir);
    box(x+dir*.31,6.64,z,.75,.87,w+.87,plum);
    box(x+dir*.39,6.99,z,.81,.16,w+.87,cream);
    for(let i of [-1,1])box(x+dir*.28,6.91,z+i*(w+.84)/2,.88,11.46,.8,cream);
  }

  // Stepped centre pavilion, tall glazed apron and projecting balcony.
  box(0,15,0,34,4.65,45,cream);
  box(0,17.46,0,34.8,.51,45.8,ash);
  solid(0,0,34.8,45.8,17.72,12.6);
  curtain(17,0,41.5,13.12,3.52,23,2);
  curtain(-17,0,41.5,13.12,3.52,23,2,-1);
  bow(17,0,45,4.22,16.58,1.17,cream);
  bow(17,0,45,4.41,17.58,.22,sand);
  solid(18.9,0,4.32,34,17.8,16.58);
  curtain(18,0,45.85,1.24,10.5,28,6);
  box(21.34,12.13,0,6.85,1.45,46.2,cream);
  box(21.34,12.88,0,6.94,.18,46.2,ash);
  bow(24.66,0,46,2.84,11.41,1.42,cream);
  bow(24.66,0,46,2.99,12.71,.24,sand);
  solid(21.4,0,6.94,46,12.98,11.41);
  solid(25.69,0,2.1,32,12.98,11.41);
  box(21.4,6.27,0,6.92,1.44,46,cream);
  bow(24.78,0,46,2.25,5.54,1.47,cream);
  bow(24.78,0,46,2.37,6.9,.2,rose);
  solid(21.4,0,6.92,46,7.1,5.54);
  solid(25.73,0,2.06,32,7.1,5.54);
  for(let j=-3;j<=3;j++){
    const z=j*6.45;
    box(24.58,3.39,z,1.38,4.42,1.4,cream);
    box(24.58,1.44,z,1.49,.53,1.51,plum);
    box(24.58,9.27,z,1.25,4.57,1.33,cream);
    solid(24.58,z,1.43,1.43,11.45,1.21);
  }
  for(let k=-2;k<=2;k++)for(const dir of [-1,1]){
    const z=k*3.28+dir*.69;
    box(18.38,2.74,z,.16,3,1.36,steel);
    box(18.5,2.82,z,.09,2.64,1.13,glass);
    if(!coarse)box(18.66,2.58,z-dir*.44,.14,.74,.065,cream);
  }
  box(21.65,-3.38,0,7.3,9.24,46,ash);
  solid(21.65,0,7.3,46,1.24);
  for(let j=0;j<8;j++){
    const x=25.49+j*.37,h=1.24-j*.155;
    box(x,h/2-.06,0,.37,h+.12,45.9,ash);
    box(x,h-.035,0,.4,.07,45.92,sand);
    solid(x,0,.37,45.9,h);
  }
  cube.dispose();
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(index);g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({flatShading:true,vertexColors:true,specular:0x171919,shininess:16}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;site.add(mesh);
  return {root,blocks,rings};
}

// East approach to Okryu Bridge, OSM footways and steps 1080003000.
// Pyongyang city scape (Wikimedia, 2007) and satellite view near
// 39.022157,125.76448. Walk widths, evergreen groups, riser count and
// terrace heights are estimated. Leave the bridge deck to viaduct.js.
export const anchor=[922.3,1100];
const yaw=-Math.atan(.257),c=Math.cos(yaw),s=Math.sin(yaw);
function point(x,z){return [anchor[0]+c*x+s*z,anchor[1]-s*x+c*z]}
const steps=[-106,-6,120,250];
export function hardscape(e,n){
  const x=c*(e-anchor[0])-s*(n-anchor[1]),z=s*(e-anchor[0])+c*(n-anchor[1]);
  return z> -341&&z<330&&(x> -8&&x<8||x>20&&x<31||x>=8&&x<=20&&steps.some(t=>Math.abs(t-z)<6));
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],items=[];
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const slab=(x,y,z,w,h,d,color)=>items.push([x,y,z,w,h,d,color]);
  function contact(x,z,w,d,lo,hi){blocks.push([...point(x,z),w,d,yaw,lo,hi])}
  const granite=0xc9c4b6,cap=0xe4ddcb,base=0x948b7d;
  // Lower footway at the river and tree-lined path at the top.
  for(let j=0;j<106;j++){
    const t=-336+j*6+3;
    slab(.6,-.34,t,11.95,.86,5.995,j%5===0?0xcfc8b8:granite);
    slab(-5.4,-2.91,t,.63,6,6,base);
    slab(-5.36,.23,t,.76,.31,5.987,cap);
    slab(-5.36,.48,t,.58,.2,5.987,0xaba69d);
    if(j%3===0)slab(-5.36,.61,t-2.7,.72,.22,.63,cap);
    if(t> -176){
      slab(25.22,6.72,t,7.75,.74,5.99,j%4===0?0xc5c1b6:0xcac7bd);
      for(const x of [21.28,29.16])slab(x,7.05,t,.18,.18,5.99,cap);
    }
    if(!coarse){
      for(const x of [-2.4,.6,3.6])slab(x,.093,t,.018,.008,6,base);
      for(let j=1;j<4;j++)slab(.6,.093,t-3+j*1.5,11.83,.008,.019,base);
    }
  }
  // Keep the open route under the bridge. No continuous vertical
  // collision against the roadway above the embankment.
  for(let k=0;k<53;k++){
    const t=-330+k*12;
    contact(.6,t,11.95,12.01,-1.12,.09);
    if(t> -175)contact(25.22,t,7.75,12.01,5.6,7.09);
  }
  // Four transverse stairs. The two broadest flights share the paired
  // mapped edges. Project a single datum for all treads at each level.
  for(const [i,t] of steps.entries()){
    const w=[4.4,6.2,4.8,12.6][i],run=14*c/40;
    for(let j=0;j<40;j++){
      const x=7*c+run*(j+.5),h=.09+.175*(j+1);
      slab(x,h-.77,t,run+.01,1.54,w,j%3===1?0xd4cdbe:granite);
      slab(x-run/2,h-.015,t,.057,.035,w,cap);
      contact(x,t,run+.004,w,h-1.54,h);
      if(j%2===0)for(const side of [-1,1]){
        const z=t+side*(w+.4)/2;
        slab(x+.5*run,h-.22,z,run*2+.01,1.34,.39,base);
        slab(x+.5*run,h+.49,z,run*2+.01,.12,.43,cap);
      }
    }
    slab(20.86,6.78,t,.98,.62,w,granite);
    slab(6.57,-.21,t,.52,.6,w,granite);
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),items.length),mat=new T.Matrix4();
  items.forEach(([x,y,z,w,h,d,col],i)=>{
    mesh.setMatrixAt(i,mat.makeScale(w,h,d).setPosition(x,y,z));
    mesh.setColorAt(i,new T.Color(col));
  });
  mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings:[]};
}
export const probes=[anchor,point(34,-118),point(34,232),point(54,80),point(25,324),point(-4,320),point(23,390)];
export function garden(T,ground){
  const root=new T.Group(),trees=[];
  // Join the two ends of the embankment to the park, narrowing to
  // the paving along the upper terrace. Drape both strips over the grade.
  function splice(x0,x1,w0,w1,end){
    const vertices=[],indices=[],rows=Math.ceil(end-300);
    for(let j=0;j<=rows;j++){
      const t=j/rows,z=300+t*(end-300),k=t*t*(3-2*t);
      for(let i=0;i<=6;i++){
        const [x,n]=point(x0+k*(x1-x0)+(i/6-.5)*(w0+k*(w1-w0)),z);
        vertices.push(x,ground(x,n)+.105,n);
        if(i&&j){
          const a=j*7+i;
          indices.push(a-8,a-1,a,a-8,a,a-7);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:0xc6c1b7,side:T.DoubleSide}));
    mesh.receiveShadow=true;root.add(mesh);
  }
  splice(25.22,22.72,7.75,6,328);
  splice(.6,-3.4,11.95,10,324);
  let seed=2885;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let j=0;j<61;j++){
    const t=-168+j*7.5;
    if(steps.some(v=>Math.abs(v-t)<10)||Math.abs(t-198)<16)continue;
    for(let k=0;k<2;k++){
      if(k===1&&rand()<.39)continue;
      const [x,z]=point(k?49+rand()*9:34+rand()*2,t+rand()*2);
      trees.push([x,ground(x,z),z,4.8+rand()*4.2]);
    }
  }
  const mat=new T.Matrix4(),leaves=new T.MeshLambertMaterial();
  const trunks=new T.InstancedMesh(new T.CylinderGeometry(.09,.18,1,7),new T.MeshLambertMaterial({color:0x6f5740}),trees.length);
  const crowns=new T.InstancedMesh(new T.ConeGeometry(1,1,10),leaves,3*trees.length);
  trees.forEach(([x,y,z,h],i)=>{
    trunks.setMatrixAt(i,mat.makeScale(1,h*.65,1).setPosition(x,y+h*.31,z));
    for(let k=0;k<3;k++){
      const r=h*(.265-.047*k);
      crowns.setMatrixAt(i*3+k,mat.makeScale(r,h*.46,r).setPosition(x,y+h*(.44+k*.165),z));
      crowns.setColorAt(i*3+k,new T.Color([0x365742,0x395c47,0x497056][k]).multiplyScalar(.8+rand()*.38));
    }
  });
  crowns.castShadow=true;root.add(trunks,crowns);return root;
}

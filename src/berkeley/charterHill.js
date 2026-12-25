import * as T from 'three';

// Charter Hill. The letter faces campus. Subdivide its strokes over the
// same terrain as the player's feet, including after the elevation tile lands.
// https://www.openstreetmap.org/node/2582763312
export function bigC(root,frame,ground){
  const [x,z]=frame.position(37.87458,-122.24962);
  let mesh,version=-1;
  const vertices=[],faces=[];
  function build(){
    // A block C with clipped corners and a short serif on each end.
    const outer=[[7,6],[7,9],[-4,9],[-7,6],[-7,-6],[-4,-9],[7,-9],[7,-6]];
    const inner=[[4,6],[4,6],[-3,6],[-4,5],[-4,-5],[-3,-6],[4,-6],[4,-6]];
    for(let j=1;j<outer.length-2;j++){
      const a=outer[j],b=outer[j+1],c=inner[j],d=inner[j+1];
      const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2);
      for(let i=0;i<=steps;i++){
        for(let h=0;h<=6;h++){
          const left=a[0]+(b[0]-a[0])*i/steps,right=c[0]+(d[0]-c[0])*i/steps;
          const low=a[1]+(b[1]-a[1])*i/steps,high=c[1]+(d[1]-c[1])*i/steps;
          const u=left+(right-left)*h/6,v=low+(high-low)*h/6;
          const k=vertices.length/3;
          vertices.push(x+.94*v+.34*u,0,z-.34*v+.94*u);
          if(i&&h)faces.push(k-8,k-1,k,k-8,k,k-7);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(faces);
    mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:'#ffca19',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    mesh.name='The Big C on Charter Hill';mesh.receiveShadow=true;root.add(mesh);
  }
  return {x,z,follow(a,b,rev){
    const near=frame.home&&(a-x)**2+(b-z)**2<900**2;
    if(!near){if(mesh)mesh.visible=false;return}
    if(!mesh)build();
    mesh.visible=true;
    if(version===rev)return;
    version=rev;
    const pos=mesh.geometry.attributes.position;
    for(let k=0;k<pos.count;k++)pos.setY(k,ground(pos.getX(k),pos.getZ(k))+.065);
    pos.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();
  }};
}

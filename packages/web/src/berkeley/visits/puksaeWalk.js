// Puksae Riverside Sport Park. Metres east/south from Mansu Hill.
// OpenFreeMap 14/13914/6259, park 346885328, footway 26381299.
// Bed arcs, radial walks, path edging and plant spacing estimated from
// an overhead view of the junction, not a surveyed planting inventory.
const walk=[[-601,-50],[-599,-56],[-594,-69],[-585,-98],[-575,-142],
  [-572,-161],[-569,-187],[-566,-221],[-566,-261]];
const fork=[[-575,-50],[-566,-64],[-564,-70],[-562,-78],[-564,-104],
  [-563,-124],[-563,-144],[-562,-171],[-548,-214]];
const branch=[[-594,-69],[-586,-73],[-581,-79],[-564,-104],[-558,-117],
  [-542,-141],[-538,-149],[-535,-173],[-536,-188],[-540,-207]];
const arc=(x,z,r,a,b,n=20)=>Array.from({length:n+1},(_,i)=>{
  const t=(a+(b-a)*i/n)*Math.PI/180;
  return [x+r*Math.cos(t),z+r*Math.sin(t)];
});
const loops=[arc(-563,-124,10,-87,-6),arc(-563,-124,7,-87,-17),
  arc(-563,-124,4.3,-87,5),arc(-563,-124,4.3,5,89),arc(-563,-124,5.7,105,221),
  [[-558.7,-124],[-557.7,-130],[-555.5,-131.1],[-553.4,-127.8],[-552.9,-125]],
  arc(-564,-104,11,-48,68),arc(-564,-104,5,-53,76)];
for(let a=-46;a<=66;a+=22.4){
  const t=a*Math.PI/180;
  loops.push([5,11].map(r=>[-564+r*Math.cos(t),-104+r*Math.sin(t)]));
}
export function hardscape(e,n){
  return e> -570&&e< -551&&n> -136&&n< -93;
}
export function garden(T,ground){
  const pos=[],rgb=[],indices=[],color=new T.Color(),group=new T.Group();
  group.name='Puksae riverside walk · 보통강';
  function vertex(x,z,h,tint){
    pos.push(x,ground(x,z)+h,z);
    color.setHex(tint);rgb.push(color.r,color.g,color.b);
    return pos.length/3-1;
  }
  function ribbon(points,offset,w,h,tint){
    let prev;
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],d=Math.hypot(x-u,z-v),n=Math.ceil(d/.72);
      for(let j=0;j<=n;j++){
        const e=x+(u-x)*j/n,s=z+(v-z)*j/n;
        const at=k=>vertex(e+(v-z)*k/d,s-(u-x)*k/d,h,tint);
        const a=at(offset-w/2),b=at(offset+w/2);
        if(prev)indices.push(prev[0],a,b,b,prev[1],prev[0]);
        prev=[a,b];
      }
    }
  }
  for(const line of loops){
    ribbon(line,0,.86,.078,0xe0d5bd);
    for(const sign of [-1,1])ribbon(line,sign*.465,.085,.09,0xb6a690);
  }
  for(const line of [branch,fork])for(const k of [-1,1])
    ribbon(line,k*1.63,.15,.093,0xb8b2a5);
  // Keep the existing public path and its crossings unobstructed.
  ribbon(walk,-2.02,.28,.10,0xd2c9b9);
  ribbon(walk,-1.82,.08,.095,0x898077);
  function rosette(x,z,r){
    const centre=vertex(x,z,.087,0xe0d7bc);
    for(const [u,v] of arc(x,z,r,0,360,28)){
      const k=vertex(u,v,.087,0xe0d7bc);
      if(k>centre+1)indices.push(centre,k,k-1);
    }
  }
  rosette(-564,-104,3.75);rosette(-555.4,-130.3,1.8);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.receiveShadow=true;group.add(mesh);
  const plants=[];
  function hedge(x,z,rx,ry,rz,tint){plants.push([x,ground(x,z)+ry*.68,z,rx,ry,rz,tint])}
  for(const r of [2.6,5.63,8.5]){
    for(const [x,z] of arc(-563,-124,r,-71,-19,Math.ceil(r*1.4))){
      if(x> -561.3&&z< -125&&Math.hypot(x+555.4,z+130.3)>2)
        hedge(x,z,.63,.34,.65,0x506037);
    }
  }
  for(const [x,z] of [[-550,-156],[-549,-155],[-548,-157],[-546,-95],[-544,-99],
    [-548,-173],[-553,-184],[-559,-83],[-571,-119],[-574,-106],[-578,-81]]){
    hedge(x,z,1.22,.74,1.34,0x3c5632);hedge(x+.64,z+.24,.91,.53,.83,0x586d42);
  }
  const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial(),plants.length);
  plants.forEach(([x,y,z,w,h,d,tint],i)=>{
    leaves.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
    leaves.setColorAt(i,color.setHex(tint));
  });
  leaves.receiveShadow=true;group.add(leaves);return group;
}

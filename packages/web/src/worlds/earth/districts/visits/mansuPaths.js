// North slope of Mansu Hill. Ground units in metres, east / south from
// 39.032178,125.75294. OpenFreeMap 14/13915/6259, OSM landcover
// 1105574601–03 and footways. Plant forms and edging estimated from
// Uri Tours 13205468794 (2014) and Jan Engelhardt, Chollima 01/06 (2019).
// Keep the road network in charge of the paths and their intersections.
const beds=[
  [[21.30,-181.34],[14.81,-192.48],[20.84,-195.72],[26.87,-184.59]],
  [[32.90,-163.72],[25.94,-173.92],[31.51,-177.63],[38.47,-166.96]],
  [[37.54,-156.29],[42.64,-160.47],[50.53,-150.26],[45.42,-146.55]]
];
const promenade=[
  [-22.77,-216.13],[-13.02,-189.23],[-7.46,-178.10],[4.14,-157.68],
  [16.66,-143.30],[31.04,-127.53],[45.89,-118.26],[58.2,-113.14]
];
// Widest central footway has an uphill branch at station 2.
const avenue=[
  [6.92,-207.32],[13.42,-189.23],[21.30,-176.24],[33.36,-157.22],
  [43.57,-141.91],[55.63,-149.34],[43.57,-165.57],[32.43,-183.2],
  [18.05,-211.96],[6.92,-207.32]
];
export function mansuPaths(T,ground,coarse){
  const root=new T.Group();
  root.name='Mansu Hill · north garden walks';
  const xyz=[],rgb=[],index=[],cache=new Map(),color=new T.Color();
  let seed=4723;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function vertex(x,y,z,tint,light=1){
    color.setHex(tint).multiplyScalar(light);
    rgb.push(color.r,color.g,color.b);xyz.push(x,y,z);
    return xyz.length/3-1;
  }
  function height(x,z){
    const i=Math.round(x*100),j=Math.round(z*100),key=i*50000+j;
    if(!cache.has(key))cache.set(key,ground(x,z));
    return cache.get(key);
  }
  function quad(a,b,c,d){index.push(a,b,c,a,c,d)}
  // Each paver is fitted to all four terrain samples so its top follows
  // the path camber rather than spanning the drop toward the boulevard.
  function stone(a,b,c,d,top,shade){
    const k=xyz.length/3;
    for(const [x,z] of [a,b,c,d]){
      const h=height(x,z);
      vertex(x,h+top,z,shade);
      vertex(x,h-.11,z,shade,.52);
    }
    quad(k,k+2,k+4,k+6);
    for(let i=0;i<8;i+=2){
      const l=k+i,r=k+(i+2)%8;
      quad(l,l+1,r+1,r);
    }
  }
  function border(path,side,width,skip,lip){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[ex,ez]=path[i],dx=ex-x,dz=ez-z;
      const distance=Math.hypot(dx,dz),nx=-side*dz/distance,nz=side*dx/distance;
      const start=skip.has(i-1)?1.7:.22,end=distance-(skip.has(i)?1.7:.22);
      const count=Math.ceil((end-start)/1.16),step=(end-start)/count;
      const at=(l,t)=>[x+l*dx/distance+nx*t,z+l*dz/distance+nz*t];
      for(let j=0;j<count;j++){
        const u=start+step*j,v=u+step-.014;
        const tint=[0xb9b2a5,0xc3beb1,0xc6c1b8,0xbeb8ad][j%4];
        const [a,b]=side>0?[v,u]:[u,v];
        stone(at(a,1.16),at(b,1.16),at(b,width),at(a,width),.056,tint);
        if(lip)stone(at(a,width),at(b,width),at(b,width+.14),at(a,width+.14),.104,0x918e83);
      }
    }
  }
  for(const side of [-1,1]){
    border(promenade,side,2.13,new Set([0,2,7]),true);
    border(avenue,side,1.51,new Set([0,2,3,4,5,6,7,8,9]),false);
  }
  // Asymmetric clipped foliage, with separate base and canopy colours.
  function crown(x,y,z,rx,ry,rz,tint,detail=7){
    const start=xyz.length/3,phase=rand()*6.283,offset=rx*(rand()-.5)*.28;
    for(let row=0;row<3;row++){
      const width=[.67,1,.64][row],lift=[-.78,-.12,.65][row],light=[.46,.83,1.05][row];
      for(let j=0;j<detail;j++){
        const a=phase+j*6.283185/detail+.17*row,r=width*(.86+rand()*.25);
        vertex(x+rx*Math.cos(a)*r+offset*lift,y+ry*(lift+rand()*.21),z+rz*Math.sin(a)*r,tint,light*(.86+rand()*.25));
      }
    }
    const top=vertex(x+offset,y+ry,z,tint,1.19),bottom=vertex(x,y-ry,z,tint,.42);
    for(let i=0;i<detail;i++){
      const a=start+i,b=start+(i+1)%detail;
      index.push(bottom,a,b,top,b+detail*2,a+detail*2);
      for(const k of [0,detail])quad(a+k,a+k+detail,b+k+detail,b+k);
    }
  }
  for(const ring of beds){
    // The original maps identify these beds as grass. Leave the centre
    // open and retain the ground texture and seasonal grass in the beds.
    for(let i=0;i<4;i++){
      const [x,z]=ring[i],[ex,ez]=ring[(i+1)%4],dx=ex-x,dz=ez-z,length=Math.hypot(dx,dz);
      const nx=-dz/length,nz=dx/length;
      const at=(f,t)=>[x+f*dx+t*nx,z+f*dz+t*nz];
      const n=Math.ceil(length/.97);
      for(let j=0;j<n;j++){
        const u=j/n,v=(j+1)/n-.013/length;
        stone(at(v,0),at(u,0),at(u,.18),at(v,.18),.118,0xcfcabe);
      }
      const count=Math.ceil(length/.58);
      for(let j=0;j<count;j++){
        const [px,pz]=at((j+.5)/count,.52);
        crown(px,height(px,pz)+.17,pz,.42,.25+rand()*.05,.42,
          [0x546f34,0x617e3a,0x627b39][j%3],coarse?5:7);
      }
    }
  }
  // Low evergreen groupings only in the mapped wooded bands. Keep
  // corridor, artwork positions and both stair approaches unobstructed.
  const banks=[
    [[-9,-210],[-8,-196],[0,-178],[11,-155],[26,-139],[42,-128]],
    [[-3,-201],[3,-182],[17,-157],[26,-145]],
    [[-9,-158],[2,-142],[22,-123],[35,-109],[45,-98]],
    [[-17,-152],[-6,-140],[3,-131],[27,-110]],
    [[-30,-207],[-24,-191],[-18,-179]]
  ];
  const exclusions=[[11.1,-183.2],[21.8,-164.6],[31,-147],[-7.46,-178.1]];
  for(const row of banks){
    for(let i=1;i<row.length;i++){
      const [x,z]=row[i-1],[u,v]=row[i],n=Math.ceil(Math.hypot(x-u,z-v)/3.16);
      for(let k=0;k<n;k++){
        const t=(k+.5)/n,px=x+(u-x)*t+rand()-.5,pz=z+(v-z)*t+rand()-.5;
        if(exclusions.some(([e,s])=>Math.hypot(px-e,pz-s)<4))continue;
        const h=height(px,pz),w=1.23+rand()*.76,l=.65+rand()*.52;
        const green=[0x365b3a,0x496333,0x486839,0x3c6242,0x41613c][Math.floor(rand()*5)];
        crown(px,h+l*.46,pz,w,l,w*.84,green);
        for(let j=0;j<3;j++){
          const a=(j+rand()*.36)*2.094,dx=.56*w*Math.sin(a),dz=.52*w*Math.cos(a);
          crown(px+dx,h+l*(.75+rand()*.65),pz+dz,.6*w,l*.71,.55*w,green,coarse?5:8);
        }
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(index);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true}));
  mesh.receiveShadow=true;mesh.castShadow=!coarse;root.add(mesh);
  return root;
}

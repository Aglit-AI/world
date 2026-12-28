import * as T from 'three';

// Runway ends, width and designators from https://ourairports.com/data/
// Public domain. Visual scenery only. Terminal silhouettes are schematic.
const strips={
  KSFO:[
    ['10L', '28R', 37.628742, -122.39341, 37.613538, -122.35716, 61],
    ['10R', '28L', 37.626298, -122.393124, 37.61172, -122.358367, 61],
    ['1L', '19R', 37.607898, -122.38295, 37.626476, -122.37063, 61],
    ['1R', '19L', 37.606333, -122.381061, 37.627346, -122.367124, 61],
  ],
  KOAK:[
    ['10L', '28R', 37.730499, -122.222, 37.724815, -122.204709, 46],
    ['10R', '28L', 37.728699, -122.225998, 37.722301, -122.206001, 46],
    ['12', '30', 37.720063, -122.242115, 37.701493, -122.214258, 46],
    ['15', '33', 37.740299, -122.223, 37.731363, -122.219674, 23],
  ],
  KSJC:[
    ['12L', '30R', 37.375, -121.940002, 37.352259, -121.915256, 46],
    ['12R', '30L', 37.373699, -121.942001, 37.351002, -121.917, 46],
  ],
  KLAX:[
    ['6L', '24R', 33.949119, -118.431187, 33.952112, -118.401954, 46],
    ['6R', '24L', 33.94682, -118.434693, 33.95047, -118.399063, 46],
    ['7L', '25R', 33.935556, -118.422089, 33.939881, -118.379794, 46],
    ['7R', '25L', 33.933659, -118.419074, 33.937371, -118.3827, 61],
  ],
  KJFK:[
    ['04L', '22R', 40.622002, -73.785599, 40.650509, -73.763322, 61],
    ['04R', '22L', 40.625401, -73.770302, 40.645199, -73.754898, 61],
    ['13L', '31R', 40.657799, -73.790199, 40.6437, -73.7593, 61],
    ['13R', '31L', 40.648399, -73.816704, 40.627899, -73.771599, 61],
  ],
  EGLL:[
    ['09L', '27R', 51.47749, -0.489439, 51.477681, -0.433227, 50],
    ['09R', '27L', 51.46478, -0.486808, 51.464957, -0.434048, 50],
  ],
};
// Terminal center, bearing, concourse count, interval, pier length.
const layouts={
  KSFO:[37.6156,-122.387,28,5,155,190],KOAK:[37.712,-122.215,40,3,124,142],
  KSJC:[37.365,-121.9268,139,5,175,84],KLAX:[33.9435,-118.405,83,5,196,265],
  KJFK:[40.644,-73.783,121,5,215,234],EGLL:[51.471,-.459,90,4,248,255]
};

function build(code,frame,ground){
  const vertices=[],colors=[],palette=new Map();
  function quad(hex,a,b,c,d){
    if(!palette.has(hex))palette.set(hex,new T.Color(hex).toArray());
    const rgb=palette.get(hex);
    for(const p of [a,b,c,a,c,d]){vertices.push(...p);colors.push(...rgb)}
  }
  for(const [, ,a,b,c,d,width] of strips[code]){
    const [x,z]=frame.position(a,b),[u,v]=frame.position(c,d);
    const length=Math.hypot(u-x,v-z),sn=(u-x)/length,cs=(v-z)/length;
    const n=Math.ceil(length/65),grade=[];
    for(let i=0;i<=n;i++){
      const t=i/n;
      grade.push(Math.max(-95.8,ground(x+(u-x)*t,z+(v-z)*t))+.19);
    }
    function point(s,w,h){
      const f=s*n/length,i=Math.min(n-1,Math.floor(f));
      return [x+sn*s+cs*w,grade[i]+(grade[i+1]-grade[i])*(f-i)+h,z+cs*s-sn*w];
    }
    const band=(s,e,w,r,h,color)=>quad(color,point(s,w-r,h),point(s,w+r,h),point(e,w+r,h),point(e,w-r,h));
    for(let i=0;i<n;i++){
      const s=i*length/n,e=(i+1)*length/n;
      band(s,e,0,width/2+4,0,0x424852);
      band(s+3,e-19,0,.9,.08,0xf5f6ea);
      for(const sign of [-1,1])band(s,e,sign*(width/2-1),.55,.06,0xe2e4dc);
    }
    for(const sign of [-1,1]){
      for(const off of [4,7,10,13,16,19]){
        if(off>width/2-3)continue;
        band(10,47,sign*off,.98,.11,0xfdfbf2);
        band(length-47,length-10,sign*off,.98,.11,0xfdfbf2);
      }
      for(const dist of [275,length-325])band(dist,dist+48,sign*11,3.2,.12,0xfdfbf2);
    }
  }
  const [lat,lon,bearing,count,spacing,pier]=layouts[code];
  const [x,z]=frame.position(lat,lon),theta=bearing*Math.PI/180,s=Math.sin(theta),c=Math.cos(theta);
  function block(a,b,w,d,h,roof=0xd5dbe1,base=0,wall=0x577388){
    const X=x+s*a+c*b,Z=z-c*a+s*b,y=Math.max(-96,ground(X,Z))+base;
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[X+(s*i*w+c*j*d)/2,y+h,Z+(-c*i*w+s*j*d)/2]);
    quad(roof,...corners);
    corners.forEach((p,i)=>{
      const q=corners[(i+1)%4];
      quad(i%2?wall:0x455f72,p,q,[q[0],y,q[2]],[p[0],y,p[2]]);
    });
  }
  block(0,0,count*spacing,90,19);
  for(let i=0;i<count;i++){
    const a=(i-(count-1)/2)*spacing;
    for(const dir of (code==='KLAX'||code==='EGLL'?[-1,1]:[1])){
      block(a,dir*(45+pier/2),45,pier,14);
      block(a,dir*(45+pier),84,48,16);
      for(let j=72;j<pier;j+=44)for(const sign of [-1,1])block(a+sign*32,dir*j,20,6,7,0xadc1cb);
    }
  }
  block(48,-100,13,13,63,0xdadada,0,0xb5bec5);
  block(48,-100,28,24,10,0xf2f2ec,63,0x214059);
  block(48,-100,2,2,14,0xd64443,73);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  mesh.name=code;
  return mesh;
}

export function airports(root,frame,ground){
  let current,next=0,revision;
  function reset(){
    if(current){root.remove(current);current.geometry.dispose();current.material.dispose();current=null}
    next=0;
  }
  function update(x,z,now,terrain){
    if(now<next)return;
    let nearby;
    for(const [code,[lat,lon]] of Object.entries(layouts)){
      const [u,v]=frame.position(lat,lon);
      if(Math.hypot(u-x,v-z)<5500){nearby=code;break}
    }
    if(current?.name!==nearby||revision!==terrain){
      reset();revision=terrain;
      if(nearby){current=build(nearby,frame,ground);root.add(current)}
    }
    next=now+(nearby?2200:1000);
  }
  return {update,reset};
}

// Mansudae Art Theatre. OpenFreeMap 14/13914/6260, OSM relation 8356671.
// Local +x looks toward the fountain park. Street datum at stair foot.
// Laika ac (2014), Christophe95 (2018), Ellsworth (2012), FLPH Pyongyang p86.
// Mapped envelope and roof heights; estimated bay spacing, stair and finishes.
export const anchor=[-336.6,879.04];
const yaw=-.25,c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[-393.6+c*x+s*z,879.97-s*x+c*z];
const rim=[
  [-81.5,117.1],[-81.8,46.3],[-64,46.5],[-64.1,16.4],[-67.4,16.3],[-67.3,0],
  [-31.9,0],[-31.8,-39.2],[-35.7,-39.2],[-36,-70.7],[-34.1,-70.7],[-33.8,-77],
  [-17.5,-76.9],[-17.7,-88.8],[16.3,-88.9],[16.4,-77.4],[30.3,-77.1],[30.1,-70.4],
  [33.4,-70.7],[33.5,-38.2],[32.1,-38.3],[32,-2.9],[36.4,-2.6],[36.4,12.3],
  [48.3,12.1],[48,16.5],[52.3,16.4],[52.3,27.8],[48,28],[48.3,32.7],[36.7,32.3],
  [36.7,112.8],[33.7,112.5],[33.7,116.4],[31.4,116.5],[31,120.4],[15.7,120.5],
  [15.5,116.2],[-17.6,116.1],[-17.4,120.3],[-34.2,120.3],[-33.9,117.8],
  [-36.3,117.5],[-36.4,113.7],[-63.6,113.9],[-63.8,116.9]
];
export const rings=[rim.map(([x,z])=>world(x,z))];
export function covers(east,south){
  const e=east+393.6,n=south-879.97,x=c*e-s*n,z=s*e+c*n;
  if(x< -83||x>53||z< -90||z>121)return false;
  let inside=false;
  for(let i=0,j=rim.length-1;i<rim.length;j=i++){
    const [a,b]=rim[j],[u,v]=rim[i];
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside;
  }
  return inside;
}
export function build(T,coarse){
  const root=new T.Group(),site=new T.Group(),blocks=[];
  root.name='만수대예술극장';site.position.set(-393.6,0,879.97);site.rotation.y=yaw;root.add(site);
  const cream=0xe8e3d7,stone=0xcec9be,plinth=0x938d85,trim=0xf4f0e8;
  const glass=0x4b585c,bronze=0x604537,amber=0x9a7957,roof=0x92948d;
  const p=[],v=[],idx=[],n=[];
  const unit=new T.BoxGeometry(),rgb=new T.Color();
  function box(x,y,z,w,h,d,col){
    const offset=p.length/3,positions=unit.attributes.position;
    rgb.set(col);
    for(let k=0;k<positions.count;k++){
      p.push(x+w*positions.getX(k),y+h*positions.getY(k),z+d*positions.getZ(k));
      v.push(rgb.r,rgb.g,rgb.b);
    }
    n.push(...unit.attributes.normal.array);
    for(const j of unit.index.array)idx.push(offset+j);
  }
  function solid(x,z,w,d,hi,lo=-16){
    blocks.push([...world(x,z),w,d,yaw,lo,hi]);
  }
  function mass(x,z,w,d,top,col=cream,bottom=-16){
    box(x,(bottom+top)/2,z,w,top-bottom,d,col);
    if(bottom<0)box(x,-6.78,z,w+.13,18.44,d+.13,plinth);
    box(x,top-.44,z,w+.44,.83,d+.44,stone);
    box(x,top-.03,z,w+.7,.14,d+.7,roof);
    solid(x,z,w,d,top+.04,bottom);
  }
  // A recessed band with alternating clear and bronze-reflective lights.
  function band(x,z,length,y,h,count,side=1,alongX=false,colour=glass){
    const pitch=length/count;
    function strip(t,dy,offset,w,height,depth,col){
      if(alongX)box(x+t,y+dy,z+side*offset,w,height,depth,col);
      else box(x+side*offset,y+dy,z+t,depth,height,w,col);
    }
    strip(0,0,.084,length,h,.17,colour);
    strip(0,-h/2,.14,length+.25,.23,.35,trim);
    strip(0,h/2,.14,length+.25,.19,.32,stone);
    for(let j=0;j<count;j++){
      const left=j*pitch-length/2;
      if(j%4===1)strip(left+pitch/2,0,.177,pitch-.09,h-.19,.021,colour===bronze?0x76543d:0x627079);
      strip(left,0,.208,.112,h,.14,stone);
      if(!coarse)strip(left+pitch/2,0,.198,.046,h,.09,amber);
    }
    strip(length/2,0,.208,.112,h,.14,stone);
    strip(0,.24*h,.243,length,.063,.063,stone);
  }
  // Auditorium shell and service wing. Retain the mapped yard to the west.
  mass(2.45,58.2,62.5,116.4,15);
  mass(.39,59.7,58.56,108.6,20,stone,15);
  mass(35.12,55.05,2.92,115.5,10,stone);
  mass(42.35,22.3,11.75,20.4,10.04,cream);
  mass(50.18,22.1,4.25,11.4,9.86,stone);
  mass(-46.46,31.96,35.12,63.92,10,stone);
  mass(-64.13,8.18,6.54,16.38,15);
  mass(-72.79,81.68,17.83,70.62,15,stone);
  mass(-46.2,106.06,34.9,15.7,14);
  mass(-73.3,108,14.42,14.91,18,cream,15);
  mass(-73.3,108,9.13,9.5,20,stone,18);
  mass(-34.5,22.7,11.36,21.15,23,cream,10);
  mass(-28.45,78.62,18.05,21.61,25,cream);
  mass(-3.34,24.08,47.39,19.12,25,cream,20);
  for(const x of [-25.78,23.45])mass(x,118.24,16.5,4.22,15,cream);
  // Square fly tower with high corner piers and three glazed gallery bands.
  mass(-2.06,84.68,35,39.17,40,cream,20);
  for(const x of [-16.28,11.85])for(const z of [69.75,100.88]){
    mass(x,z,4.05,z<80?5.61:4.63,50,stone,39.97);
    for(let j=0;j<3;j++)box(x+2.04,45,z+(j-1)*1.1,.16,9.23,.17,cream);
  }
  for(const side of [-1,1]){
    for(const y of [25.6,30.55,35.5]){
      band(-2.06+side*17.5,84.66,37.28,y,2.14,20,side,false,bronze);
      band(-2.06,84.68+side*19.585,32.92,y,2.14,18,side,true,bronze);
    }
    for(let j=0;j<20;j++)box(-2.06+side*17.95,30.54,66.82+j*1.88,.44,17.9,.2,cream);
    for(let j=0;j<17;j++)box(-17.61+j*1.94,30.54,84.68+side*20.02,.21,17.9,.44,cream);
    for(const y of [7.24,11.49])band(side>0?33.7:-28.8,72.02,75.6,y,3,36,side);
    if(side>0)band(.9,116.4,59.3,10.6,5.13,26,1,true);
    for(const y of [5.17,9.04,12.67])band(-72.79+side*8.915,81.67,65.8,y,2.28,24,side);
  }
  // The upper east wall steps back twice above the lower gallery.
  band(36.58,72.9,77.95,7.19,4.29,36,1,false,bronze);
  band(29.67,73.92,76.2,17.13,2.74,38);
  band(52.3,22.12,10.06,7.21,3.71,5);
  band(33.7,16.92,30.21,12.2,2.84,14);
  for(let i=0;i<25;i++)box(36.96,6.97,34.66+i*3.16,.58,5.67,.61,cream);
  // North rehearsal block with large patterned screens on the setback.
  mass(-.65,-81.14,34.08,15.34,12);
  mass(-1.2,-57.51,63.04,39.02,14);
  mass(-34.15,-54.95,3.51,31.58,14);
  mass(31.9,-54.51,3.18,32.31,14);
  mass(-1.31,-69.57,42.97,8.1,20,stone,14);
  mass(-.61,-40.22,39.46,4.67,20,cream,14);
  mass(-1.01,-54.08,48.47,23.11,25,cream,14);
  for(const x of [-25.68,25.68])mass(x,-31.09,12.68,14.65,14);
  for(const y of [4.78,8.31,11.8]){
    band(33.49,-54.52,29.73,y,2.63,14);
    band(-35.905,-54.93,28.45,y,2.63,14,-1);
    band(-.65,-88.81,31.61,y-1.49,2.01,16,-1,true);
  }
  band(23.225,-54.08,20.91,19.4,8.86,10,1,false,bronze);
  for(let i=0;i<12;i++){
    const z=-64.22+1.84*i;
    box(23.76,19.71,z,.73,9.76,.6,trim);
    if(!coarse)for(let j=0;j<8;j++)box(24.15,15.73+j*1.13,z,.094,.064,.53,stone);
  }
  // A through court, with glazed lobby doors on its south return.
  // The front and rear bridges span an open route to the fountain park.
  const deck=5.12;
  box(4.75,deck-5,-12,72.3,10,24,stone);solid(4.75,-12,72.3,24,deck);
  band(0,0,51.85,8.39,6.26,22,-1,true,bronze);
  band(0,0,51.85,12.83,2.02,22,-1,true);
  for(let j=-5;j<=5;j++){
    const x=4.48*j;
    box(x,6.73,-.38,4.02,3.22,.21,bronze);
    for(let k=-2;k<=2;k++)box(x+.94*k,6.75,-.51,.08,3.22,.09,amber);
    box(x,7.53,-.51,3.97,.08,.1,amber);
    for(const k of [-1,1])box(x+.14*k,6.32,-.625,.05,.61,.14,trim);
  }
  for(const side of [-1,1]){
    const x=side*25.6;
    mass(x,-12,12.8,24.3,14,cream,10.52);
    band(32*side,-12,22.82,12.28,1.99,11,side,false,bronze);
    for(const z of [-23,-1.05]){
      box(x,7.82,z,12.8,5.4,1.89,cream);
      solid(x,z,12.8,1.89,10.52,deck);
    }
  }
  // Broad park-facing stair with two intermediate landings.
  let edge=40.9;
  for(let i=0;i<32;i++){
    const width=i===10||i===21?1.53:.38,h=deck-.16*(i+1),x=edge+width/2;
    box(x,h-2.1,-12,width,4.2,23.9,stone);
    box(edge+width-.043,h-.037,-12,.086,.074,23.9,trim);
    solid(x,-12,width,23.9,h,h-4.2);
    for(const k of [-1,1]){
      const z=-12+12.08*k;
      box(x,h-.5,z,width,2.44,.56,plinth);
      box(x,h+.77,z,width,.17,.68,cream);solid(x,z,width,.58,h+.85,h-2);
    }
    edge+=width;
  }
  // Deep white canopy, reveal shadow, bronze soffit and fine horizontal
  // rails. The paired trapezoidal piers leave the middle open.
  box(29.6,14.8,-12,23.32,1.63,74.32,cream);
  box(29.59,15.66,-12,23.56,.157,74.67,roof);
  box(35.88,13.84,-12,10.8,.29,74.23,bronze);
  box(35.91,13.62,-12,10.94,.16,74.42,trim);
  solid(29.6,-12,23.32,74.32,15.73,13.53);
  for(const z of [-25.88,.87]){
    box(37.18,7.21,z,3.54,12.74,2.18,cream);solid(37.18,z,3.54,2.18,13.53);
    for(let i=0;i<5;i++)box(37.39,11.87+i*.33,z,3.85+i*.26,.34,2.21+.43*i,paleBand(i));
  }
  function paleBand(i){return i%2?stone:cream}
  for(const z of [-36.69,12.9]){
    for(let j=0;j<3;j++)box(36.22,7.06,z+6.52*(j-1),1.2,12.92,1.1,cream);
    box(35.47,9.65,z,7.99,.26,21.4,trim);
    box(35.47,5.19,z,7.99,.31,21.4,cream);
    for(let j=0;j<20;j++)box(39.32,10.19,z+(j-9.5)*1.05,.086,.88,.068,bronze);
    for(let i=0;i<3;i++)box(39.32,9.96+i*.31,z,.09,.06,21.1,bronze);
  }
  unit.dispose();
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['color',v],['normal',n]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:0x171d1d,shininess:17}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;site.add(mesh);
  return {root,blocks,rings};
}

// Korean Art Museum, south frontage of the eastern square.
// OpenFreeMap 14/13915/6260, OSM 594258033. See calflier001, Pyongyang
// October 2012 (8656667720 and 8269898986) and the KTG cross-square views.
// Measured height breaks, estimated detailing. No invented mural imagery.
export const anchor=[99.2,1509.9];
const yaw=-.23,c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
export const rings=[[[-43.5,27.8],[-43.5,-16.9],[-40.1,-16.8],[-40.3,-21.5],
  [40.8,-21.4],[40.4,-17],[43.7,-16.9],[43.7,27.9]].map(([x,z])=>world(x,z))];
export function covers(east,south){
  const a=east-anchor[0],b=south-anchor[1],x=c*a-s*b,z=s*a+c*b;
  return z<28&&((z>=-17&&x>=-43.6&&x<=43.8)||(z>=-21.5&&x>=-40.3&&x<=40.8));
}
export function build(T,coarse){
  const root=new T.Group(),site=new T.Group(),blocks=[];
  root.name='조선미술박물관';site.position.set(anchor[0],0,anchor[1]);site.rotation.y=yaw;root.add(site);
  const white=0xf1eee2,light=0xe3dcc7,base=0xafa89a,granite=0xcec7b9;
  const mint=0xbacdc4,blue=0x56717a,teal=0x3a5558,brass=0xb29b69,cap=0x8c9086;
  const p=[],n=[],v=[],index=[],rgb=new T.Color();
  const cube=new T.BoxGeometry(),shaft=new T.CylinderGeometry(.92,1,1,coarse?12:24);
  function stamp(g,x,y,z,w,h,d,col){
    const start=p.length/3,a=g.attributes.position;
    rgb.set(col);
    for(let j=0;j<a.count;j++){
      p.push(x+w*a.getX(j),y+h*a.getY(j),z+d*a.getZ(j));
      v.push(rgb.r,rgb.g,rgb.b);
    }
    n.push(...g.attributes.normal.array);
    for(const j of g.index.array)index.push(start+j);
  }
  function box(...a){stamp(cube,...a)}
  function round(x,y,z,r,h,col){stamp(shaft,x,y,z,r,h,r,col)}
  function solid(x,z,w,d,hi,lo=-8){blocks.push([...world(x,z),w,d,yaw,lo,hi])}
  function wing(x,z,w,d,h,col){
    box(x,(h-8)/2,z,w,h+8,d,col);
    box(x,-2.92,z,w+.12,10.12,d+.12,base);
    box(x,h-.52,z,w+.48,.62,d+.48,white);
    box(x,h-.11,z,w+.89,.21,d+.89,cap);
    solid(x,z,w,d,h);
  }
  // The two low strips between the three galleries are five metres high,
  // preserving the light wells visible in the segmented building footprint.
  wing(.12,22.42,87.27,10.93,30,mint);
  wing(.06,-8.83,62.84,10.69,20,mint);
  wing(.1,6.72,19.86,20.49,20,mint);
  for(const k of [-1,1]){
    wing(.11+37.58*k,0,12.2,33.86,15,mint);
    wing(.11+26.09*k,6.73,10.64,20.47,20,mint);
    wing(.1+15.34*k,6.69,10.65,20.47,5,granite);
  }
  function lightBay(x,y,z,w,h,side=0,orient=-1){
    function piece(dx,dy,dz,width,height,depth,color){
      if(side)box(x+orient*dz,y+dy,z+dx,depth,height,width,color);
      else box(x+dx,y+dy,z+orient*dz,width,height,depth,color);
    }
    piece(0,0,.055,w,h,.18,light);
    piece(0,0,.154,w-.25,h-.23,.07,blue);
    piece(0,.21*h,.21,w-.1,.069,.08,white);
    piece(0,0,.21,.096,h-.15,.085,white);
    piece(0,-h/2,.19,w+.18,.159,.36,white);
    if(!coarse)for(const sign of [-1,1])piece(sign*w*.23,0,.198,.047,h-.16,.07,light);
  }
  for(const k of [-1,1]){
    const x=.11+43.68*k;
    for(let i=0;i<8;i++)for(let j=0;j<3;j++)lightBay(x,4.16+3.96*j,-14.64+4.13*i,2.57,2.96,1,k);
    for(let j=0;j<5;j++)for(const z of [19.77,24.96])lightBay(x,4.55+5.39*j,z,2.92,3.89,1,k);
  }
  for(let i=0;i<21;i++)for(let j=0;j<5;j++)lightBay(-40+4*i,4.55+5.39*j,27.89,2.17,3.66,0,1);
  // Tall rear block and a double cornice. Leave the dated art panel clear.
  for(const y of [21.17,28.62])box(.12,y,16.88,87.48,.32,.5,white);
  for(let i=-9;i<=9;i++){
    if(Math.abs(i)<=2)continue;
    lightBay(i*4.19,24.94,16.92,2.11,5.89);
    box(i*4.19+2.04,24.96,16.69,.39,6.87,.49,white);
  }
  box(0,24.98,16.73,19.61,6.77,.48,light);
  box(0,24.98,16.45,18.97,6.21,.11,0xc9b8a6);
  for(let i=-7;i<=7;i++)lightBay(i*4.02,17.28,-14.18,2.44,3.69);
  // Recessed north doors, balconies and tall glazed bays behind the arcade.
  for(let i=-8;i<=8;i++){
    const x=i*3.52+.11;
    if(Math.abs(i)<=2){
      box(x,3.07,-14.27,3.16,3.64,.21,brass);
      for(const k of [-1,1]){
        box(x+.737*k,3.15,-14.4,1.34,3.1,.09,teal);
        box(x+.182*k,2.71,-14.53,.063,.71,.113,brass);
      }
      box(x,4.25,-14.5,3.09,.107,.082,brass);
    }else lightBay(x,3.53,-14.18,2.61,2.89);
    lightBay(x,8.64,-14.18,2.83,5.78);
  }
  // Steps terminate before the mapped service lane at local z=-32.
  for(let j=0;j<8;j++){
    const z=-25.26+j*.471,y=.161*(j+1);
    box(.15,y-.9,z,80.81,1.8,.471,granite);
    box(.15,y-.044,z-.193,80.82,.085,.085,light);
    solid(.15,z,80.81,.471,y);
  }
  box(.15,-.712,-17.95,80.83,4,7.62,granite);solid(.15,-17.95,80.83,7.62,1.288);
  for(let i=0;i<24;i++){
    const x=.17+(i-11.5)*3.417,z=-20.19;
    box(x,1.68,z,1.63,.78,1.63,light);
    round(x,2.13,z,.818,.18,white);
    round(x,2.34,z,.716,.25,light);
    round(x,7.6,z,.627,10.43,white);
    for(let j=0;j<3;j++)round(x,12.79+.135*j,z,.666+.087*j,.146,j%2?light:white);
    box(x,13.27,z,1.72,.31,1.71,white);
    solid(x,z,1.43,1.43,13.47,1.288);
  }
  box(.15,14.18,-17.94,80.97,1.61,7.31,white);
  box(.15,13.49,-21.77,81.13,.28,.47,light);
  box(.15,14.83,-21.92,81.54,.34,.91,light);
  box(.15,15.1,-17.96,81.82,.24,8.72,white);
  box(.15,15.25,-17.96,81.48,.11,8.39,cap);
  solid(.15,-17.94,81.54,8.7,15.3,13.37);
  cube.dispose();shaft.dispose();
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['normal',n],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(index);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:0x171919,shininess:16}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;site.add(mesh);
  return {root,blocks,rings};
}

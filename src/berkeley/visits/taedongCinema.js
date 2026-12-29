// Taedongmun Cinema, Pyongyang. OSM 290024109, OpenFreeMap 14/13915/6260.
// Street grade at the foot of the entrance stair, local x to auditorium.
// References: FLPH Pyongyang (2024) p102, Uwe Brodrecht (October 2015),
// Laika ac (January 2014), Uri Tours (October 2014), stephan (June 2008).
// Dimensions above grade and the rear returns are reconstructed estimates.
export const anchor=[208.4,825.3];
const yaw=-.228,c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const outline=[
  [4.6,-14.4],[4,-14.8],[4.1,-18.6],[7.9,-18.5],[7.7,-17.5],[33.3,-17.8],
  [33.1,-18.7],[32.1,-18.9],[32.2,-22.7],[36.5,-22.8],[36.2,-21.8],[75.3,-21.8],
  [75.4,-23.2],[79.2,-23.2],[79.3,-18.9],[78.4,-18.7],[78.1,-17.7],[81.9,-17.6],
  [81.9,17.1],[78.5,17],[78.5,18.9],[79.5,19.1],[79.5,23],[75.6,22.9],[75.4,22],
  [36.4,22],[36.2,23.5],[32.4,23.4],[32.4,19.1],[33.3,18.9],[33.3,17],[8.1,17.1],
  [8,18.6],[4.1,18.5],[4,13.8],[5,14]
];
export const rings=[outline.map(([x,z])=>world(x,z))];
export function build(T,coarse){
  const root=new T.Group(),site=new T.Group(),blocks=[];
  root.name='대동문영화관';root.add(site);
  site.position.set(anchor[0],0,anchor[1]);site.rotation.y=yaw;
  const peach=0xe9b196,ochre=0xc48672,pale=0xf1d9c5,stone=0xd1c7b9;
  const plinth=0x8d807a,roof=0x817c7a,ivory=0xffeed8,red=0x953d35;
  const brass=0xb58b50,glass=0x35424d,light=0x677785;
  const p=[],n=[],v=[],idx=[];
  function add(g,col){
    const first=p.length/3,rgb=new T.Color(col);
    p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++)v.push(rgb.r,rgb.g,rgb.b);
    if(g.index)for(const k of g.index.array)idx.push(first+k);
    else for(let k=first;k<p.length/3;k++)idx.push(k);
    g.dispose();
  }
  function box(x,y,z,w,h,d,col,tilt=0){
    add(new T.BoxGeometry(w,h,d).rotateX(tilt).translate(x,y,z),col);
  }
  function solid(x,z,w,d,hi,lo=-16){blocks.push([...world(x,z),w,d,yaw,lo,hi])}
  // The foyer is set back behind the portico. Do not fill in its walkable bays.
  function mass(x,z,w,d,top,col){
    box(x,-7.34,z,w,17.32,d,plinth);
    box(x,(top+1.32)/2,z,w,top-1.32,d,col);
    box(x,top-.39,z,w+.4,.56,d+.4,pale);
    box(x,top-.02,z,w+.7,.22,d+.7,roof);
    solid(x,z,w,d,top+.09);
  }
  mass(20.95,-.23,24.9,34.75,15.3,peach);
  mass(55.8,.1,45,43.8,13.57,0xe5b89e);
  mass(79.99,-.26,3.82,34.72,11.95,peach);
  for(const side of [-1,1]){
    for(const x of [34.25,77.28])mass(x,side*21.03,4.14,4.15,14.69,peach);
    // Street-end corner pavilions with projecting caps and blockwork.
    const z=side*16.44;
    mass(6.28,z,4.56,4.21,16.13,peach);
    for(let row=1;row<22;row++)box(3.985,1.28+row*.63,z,.045,.022,4.2,ochre);
    box(6.15,14.42,z,5.11,.47,4.81,pale);
    box(6.15,14.72,z,5.26,.11,4.94,ochre);
    box(6.15,15.91,z,5.44,.3,5.01,ivory);
    // Paired recessed poster cases. The featured films vary with the date.
    box(3.86,5.57,z,.29,5.56,3.63,ochre);
    box(3.69,5.57,z,.15,5.2,3.32,pale);
    box(3.58,5.57,z,.12,4.91,3.13,side<0?0x365163:0x74443a);
    for(let i=0;i<5;i++){
      box(3.505,5.57,z+(i-2)*.61,.042,4.82,.51,
        (side<0?[0x2f434e,0x475660,0x354557,0x384a5d,0x435968]:
        [0x724038,0x7e4940,0x744439,0x85493d,0x673636])[i]);
    }
    box(3.46,3.57,z,.12,.47,3.07,0xd6b789);
    box(3.69,2.87,z,.67,.24,3.71,stone);
    // Recessed cream relief panels over the cases, with raised borders.
    box(3.92,11.28,z,.22,4.14,3.49,ochre);
    box(3.79,11.28,z,.13,3.91,3.24,pale);
    box(3.71,11.28,z,.08,3.58,2.97,0xd8b798);
    for(const k of [-1,1]){
      box(3.65,11.28,z+1.43*k,.12,3.52,.08,ivory);
      box(3.65,11.28+1.74*k,z,.12,.08,2.89,ivory);
    }
    // Three levels of side windows beside the lobby, one high auditorium.
    const facade=side<0?-17.62:17.16;
    for(let floor=0;floor<3;floor++)for(let bay=0;bay<7;bay++){
      const y=3.56+floor*4.36,x=10.26+3.31*bay;
      box(x,y,facade,2.17,2.95,.23,pale);
      box(x,y,facade+side*.14,1.95,2.71,.09,light);
      box(x,y,facade+side*.21,.089,2.75,.07,ivory);
      box(x,y+.64,facade+side*.21,1.97,.087,.07,ivory);
      box(x,y-1.52,facade+side*.19,2.3,.17,.44,stone);
    }
    for(let i=0;i<10;i++){
      const x=37.21+i*4.09,z=.1+side*21.99;
      box(x,7.23,z,.82,11.98,.48,peach);
      box(x,12.93,z,1.16,.47,.63,pale);
      if(i===9)continue;
      box(x+2.045,8.22,z-side*.056,2.72,7.02,.18,ochre);
      box(x+2.045,8.22,z+side*.033,2.43,6.72,.08,peach);
    }
    for(const y of [-8,-5,-2,.91])box(56,y,.1+side*21.94,43.67,.085,.21,0xb2a79c);
  }
  // Ten granite rises lead across the seven recessed entrance bays.
  for(let i=0;i<10;i++){
    const x=.22+i*.44,y=.14*(i+1);
    box(x,y-1,0,.44,2,28.66,stone);
    box(x-.18,y-.035,0,.09,.071,28.66,pale);
    solid(x,0,.44,28.66,y);
  }
  box(6.45,-.61,0,4.1,4.02,28.7,stone);solid(6.45,0,4.1,28.7,1.4);
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const x=.22+i*.44,y=.14*(i+1);
      box(x,y-.15,side*14.55,.44,1.58,.54,plinth);
      box(x,y+.66,side*14.55,.44,.13,.59,stone);
      solid(x,side*14.55,.44,.54,y+.73);
    }
  }
  for(let bay=-3;bay<=3;bay++){
    const z=4*bay;
    box(8.41,7.29,z,.28,11.69,3.54,ochre);
    for(let floor=0;floor<3;floor++){
      const y=[3.13,6.96,10.87][floor],h=[3.4,3.57,3.79][floor];
      box(8.24,y,z,.19,h,3.18,pale);
      box(8.11,y,z,.12,h-.14,2.95,floor?glass:0x393438);
      for(const u of [-1.46,-.73,0,.73,1.46])box(8.015,y,z+u,.09,h-.08,.066,floor?pale:brass);
      box(8.012,y+.72,z,.11,.081,2.95,floor?pale:brass);
      if(!floor){
        box(8.005,1.68,z,.12,.45,2.95,brass);
        for(const u of [-.14,.14])box(7.92,2.59,z+u,.08,.62,.054,ivory);
      }else{
        for(let j=-7;j<=7;j++)box(7.15,y-h/2+.29,z+.21*j,.069,.73,.051,red);
        box(7.15,y-h/2+.67,z,.098,.11,3.32,red);
      }
    }
  }
  for(const y of [5.06,8.97,13.11]){
    box(6.74,y,0,3.56,.27,28.72,pale);solid(6.74,0,3.56,28.72,y+.135,y-.135);
    box(4.94,y-.16,0,.28,.12,28.76,ochre);
  }
  for(let j=0;j<8;j++){
    const z=(j-3.5)*4;
    box(5.29,7.47,z,1.21,11.93,.92,peach);solid(5.29,z,1.21,.92,13.44,1.4);
    box(5.22,1.79,z,1.43,.78,1.26,stone);
    box(5.22,2.19,z,1.53,.16,1.33,pale);
    for(let k=-2;k<=2;k++)box(4.658,7.62,z+k*.155,.081,10.56,.067,pale);
    box(5.21,13.11,z,1.56,.46,1.49,pale);
    box(5.21,13.4,z,1.85,.19,1.73,ivory);
  }
  // Shallow triangular pediment, dentils and projecting peach cornice.
  const triangle=new T.Shape([[-14.94,14.92],[14.94,14.92],[0,19.4]].map(([z,y])=>new T.Vector2(z,y)));
  add(new T.ExtrudeGeometry(triangle,{depth:14.12,bevelEnabled:false}).rotateY(-Math.PI/2).translate(18.39,0,0),peach);
  box(6.9,14.2,0,5.56,1.57,29.55,peach);
  box(6.18,14.91,0,4.83,.33,30.22,pale);
  box(6.18,15.19,0,4.98,.21,30.4,ivory);
  for(let i=-26;i<=26;i++)box(4.01,14.59,i*.551,.48,.25,.21,pale);
  for(const k of [-1,1]){
    const a=k*Math.atan(4.48/14.94);
    box(11.17,17.24,k*7.48,15.11,.28,15.91,roof,a);
    box(3.65,17.25,k*7.48,.51,.41,15.91,pale,a);
    box(3.59,17.51,k*7.48,.66,.13,16.03,ivory,a);
  }
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=192;
  const ctx=canvas.getContext('2d');
  ctx.font='bold 160px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [i,ch] of [...'대동문영화관'].entries()){
    ctx.fillStyle='#7a4d2e';ctx.fillText(ch,134+256*i,103);
    ctx.fillStyle='#ffda67';ctx.fillText(ch,128+256*i,96);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const title=new T.Mesh(new T.PlaneGeometry(13.11,1.64),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  title.rotation.y=-Math.PI/2;title.position.set(4.13,16.46,0);site.add(title);
  const g=new T.BufferGeometry();
  for(const [key,a] of [['position',p],['normal',n],['color',v]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:0x171613,shininess:18}));
  mesh.castShadow=!coarse;mesh.receiveShadow=true;site.add(mesh);
  return {root,blocks,rings};
}

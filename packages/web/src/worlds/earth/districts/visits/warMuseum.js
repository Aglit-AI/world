// Museum complex on both sides of the Pothong, 14/13914/6259.
// Old museum, bridge, rotundas and the 2013 museum have separate outlines.
// Entrance detail based on Uri Tours, Aug 2013 and Jan Engelhardt, Jul 2019.
// Unresolved inscriptions, images and emblems omitted. No interior model.
export const anchor=[-1378.9,-1302.05];
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
function frame([e,n],a,h){
  const c=cos(a),s=sin(a);
  return {p:(x,y,z)=>[e+c*x+s*z,y+h,n-s*x+c*z],at:(x,z)=>[e+c*x+s*z,n-s*x+c*z],
    local:(x,z)=>[c*(x-e)-s*(z-n),s*(x-e)+c*(z-n)],a,h};
}
const old=frame(anchor,2.313,0),modern=frame([-1350,-992],.742,-9);
const drums=[[-1413.8,-1213.6,0],[-1407.8,-1057,-9]];
const outline=[[-16.7,-56.47],[-17.32,-40.68],[-20.94,-25.75],[-27.24,-12.02],[-31.57,-5.92],
  [-41.92,5.36],[-47.62,10.21],[-60.73,18.33],[-58.25,22.49],[-58.76,25.79],[-57.88,31.01],
  [-56.02,35.85],[-52.89,39.98],[-45.79,44.6],[-43.66,48.45]];
const front=x=>35.08+.00694*x*x;
const wing=[...outline,...Array.from({length:21},(_,j)=>{const x=(j-10)*4;return [x,front(x)]}),
  ...outline.map(([x,z])=>[-x,z]).reverse()];
export function covers(e,n){
  if(e< -1540||e> -1273||n< -1401||n> -918)return false;
  const [x,z]=old.local(e,n),[u,v]=modern.local(e,n);
  if(Math.abs(x)<=103&&z>=-25.5&&z<=25.6||Math.abs(x+1)<24&&z>21&&z<33)return true;
  if(x>=50&&x<97.4&&z>=-99&&z< -23)return true;
  if(drums.some(([a,b])=>Math.hypot(e-a,n-b)<26.4))return true;
  if(n>=-1193&&n<=-1077&&Math.abs(e+1413-(n+1134)*.066)<8.2)return true;
  return Math.abs(u)<61&&v>=-68&&v<=49;
}
export function hardscape(e,n){
  const [x,z]=old.local(e,n),[u,v]=modern.local(e,n);
  return covers(e,n)||(Math.abs(x+1)<26&&z>21&&z<39)||(Math.abs(u)<38&&v>30&&v<58);
}
function batch(T){
  const pos=[],rgb=[],indices=[],colour=new T.Color();
  function vertex([x,h,z],tint){
    colour.setHex(tint);
    pos.push(x,h,z);rgb.push(colour.r,colour.g,colour.b);return pos.length/3-1;
  }
  function quad(a,b,d,e,tint){
    const k=vertex(a,tint);vertex(b,tint);vertex(d,tint);vertex(e,tint);
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  function finish(name){
    const root=new T.Group(),geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.receiveShadow=true;root.name=name;root.add(mesh);return root;
  }
  return {quad,finish};
}
export function build(T,coarse){
  const {quad,finish}=batch(T),blocks=[];

  const rings=[],limestone=0xd2cabb,ivory=0xe5ded0,grey=0x989893,plinth=0x797571,
    glass=0x445860,bronze=0x856c4b,silver=0xc2c6c3,shadow=0x635e54,cream=0xd7cdb4;
  let f=old;
  function box(x,y,z,w,h,d,tint,solid=false){
    const q=(i,j)=>f.p(x+(i<2?-1:1)*w/2,y+j*h,z+(i===1||i===2?1:-1)*d/2);
    quad(q(0,1),q(1,1),q(2,1),q(3,1),tint);
    quad(q(3,0),q(2,0),q(1,0),q(0,0),tint);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(q(i,0),q(j,0),q(j,1),q(i,1),tint);
    }
    if(solid)blocks.push([...f.at(x,z),w,d,f.a,y+f.h,y+h+f.h]);
  }
  function stairs(x,z,w,rise,n,d){
    for(let j=0;j<n;j++){
      const y=rise*(n-j)/n,Z=z+d*(j+.5);
      box(x,-.28,Z,w,y+.28,d,j%2?0xb2aca4:0xb9b2aa,true);
      box(x,y,Z+d*.42,w,.012,d*.14,0x8f8984);
    }
  }
  function band(x,z,r,y,R,Y,col,n=48){
    const q=(i,l,h)=>f.p(x+l*cos(i*tau/n),h,z+l*sin(i*tau/n));
    for(let i=0;i<n;i++)quad(q(i,r,y),q(i,R,Y),q(i+1,R,Y),q(i+1,r,y),Array.isArray(col)?col[i%col.length]:col);
  }
  function dome(x,z,r,y,h){
    band(x,z,r,y,r,y+.44,grey);
    for(let j=0;j<9;j++){
      const a=j/9,b=(j+1)/9;
      band(x,z,r*(1-a),y+.44+h*(2*a-a*a),r*(1-b),y+.44+h*(2*b-b*b),[silver,0xbcbfbe,0xc7c9c6,silver],64);
    }
  }
  function windows(x,z,w,n,y,h){
    const dx=w/n;
    for(let i=0;i<n;i++){
      const u=x-w/2+dx*(i+.5);
      box(u,y,z,dx*.65,h,.09,glass);
      box(u,y-.14,z,dx*.75,.14,.48,ivory);
      if(!coarse){
        box(u,y,z, .092,h,.18,grey);
        box(u,y+h*.71,z,dx*.66,.09,.18,grey);
      }
    }
  }
  // Street block with stepped rear return. Old façade bay rhythm inferred.
  rings.push([[-102,24.4],[-39,24.4],[-39,22.55],[-23.8,22.55],[-23.8,32.07],[21.58,32.07],
    [21.58,22.55],[36.9,22.55],[36.9,24.5],[102,24.5],[102,-24.5],[96.7,-24.5],[96.7,-98],
    [55.6,-98],[55.6,-72.9],[50.6,-72.9],[50.6,-24.5],[-102,-24.5]].map(q=>f.at(...q)));
  box(0,-2,-1,204,27.7,47,limestone,true);
  box(0,-1,0,204.4,2.65,45.3,plinth);
  box(0,24.8,-1,205,1.15,48.1,cream);
  box(0,25.95,-1,203.8,.13,47.4,0x867469);
  for(const side of [-1,1]){
    const x=side*69.4-.96;
    box(x,-1,23.47,64.1,26.7,1.93,limestone);
    box(x,25.68,23.47,64.6,.33,2.9,ivory);
    box(x,26.07,0,41,1.54,34,0xaa9c8e);
    box(x,27.61,0,41.5,.23,34.4,0x887363);
    for(let k=0;k<4;k++){
      windows(x,24.47,60,14,2.43+k*5.37,3.47);
      windows(side*50,-24.53,97,21,2.43+k*5.37,3.47);
      windows(side*30.4-.94,22.53,13.8,3,2.43+k*5.37,3.47);
    }
    for(let j=-7;j<=7;j++)box(x+j*4.27,1.4,24.53,.38,22.2,.36,ivory);
    f=frame(old.at(side*102,0),old.a+side*Math.PI/2,0);
    for(let k=0;k<4;k++)windows(0,.055,45,10,2.43+k*5.37,3.47);
    f=old;
  }
  box(73.65,-1.9,-48.7,46,23.9,48.4,limestone,true);
  box(76.2,-1.9,-85.46,41,23.9,25.2,limestone,true);
  box(76.2,22,-61.2,41,.29,73.5,0x917965);
  for(const side of [-1,1]){
    f=frame(old.at(side>0?96.7:50.6,side>0?-61:-48.6),old.a+side*Math.PI/2,0);
    for(let k=0;k<4;k++)windows(0,.085,side>0?69:44,side>0?16:10,2+k*4.8,3.2);
  }
  f=old;
  box(-1.1,-.86,27.33,45.3,2.12,9.55,plinth,true);
  box(-1.1,6.63,27.33,45.3,.78,9.55,ivory);
  for(let j=-4;j<=4;j++)box(-1.1+j*5.32,1.26,31.2,1.12,5.37,1.23,limestone,true);
  windows(-1.1,22.59,40,8,1.31,4.94);
  for(let k=0;k<3;k++)windows(-1.1,22.59,42,10,8.4+k*5.1,3.48);
  stairs(-1.1,32.11,44.2,1.26,8,.42);

  // Two circular halls on opposite banks. Elevated enclosed gallery
  // has clear water beneath the two spans, with one river pier.
  for(const [e,n,h] of drums){
    f=frame([e,n],0,h);
    rings.push(Array.from({length:36},(_,i)=>f.at(23.6*cos(i*tau/36),23.6*sin(i*tau/36))));
    for(let i=0;i<6;i++)blocks.push([e,n,45.7,11.8,i*Math.PI/6,h-2,h+22]);
    band(0,0,23.5,-3,23.5,3.2,plinth);
    band(0,0,23.4,3.2,23.4,19.95,[limestone,cream,limestone,ivory],72);
    band(0,0,23.6,19.95,23.6,20.4,shadow);
    band(0,0,23.93,20.4,23.93,21.22,ivory);
    dome(0,0,23.96,21.22,1.84);
    for(let i=0;i<40;i++){
      f=frame([e,n],i*tau/40,h);
      box(0,3.2,23.37,.29,16.76,.31,ivory);
      box(0,2.06,23.48,2.8,.18,.15,grey);
    }
  }
  f=frame([-1412.25,-1134.9],.076,0);
  box(0,1.4,0,9.28,1.33,114.3,plinth,true);
  box(0,2.73,0,9.04,4.43,114.2,limestone);
  box(0,7.16,0,9.62,.47,114.3,silver);
  box(0,-17,3.7,12.8,18.39,11.8,grey,true);
  rings.push([[-4.63,-57],[4.63,-57],[4.63,57],[-4.63,57]].map(q=>f.at(...q)));
  for(const k of [-1,1]){
    box(k*4.53,3.47,0,.08,2.8,109.4,glass);
    for(let j=-17;j<=17;j++)box(k*4.6,3.36,j*3.1,.27,3.04,.3,ivory);
  }
  f=modern;
  box(1.25,-1,-61.48,22.6,21,10.27,cream,true);
  rings.push(wing.map(q=>f.at(...q)));
  const q=(pt,h,scale=1)=>f.p(pt[0]*scale,h,pt[1]*scale);
  for(let i=0;i<wing.length;i++){
    const a=wing[i],b=wing[(i+1)%wing.length];
    for(const [y,h,r,tint] of [[-2,2.1,1.003,plinth],[2.1,18.8,1,limestone],[18.8,19.1,1.004,shadow],
      [19.1,21.28,1.007,ivory],[21.28,22,1.017,silver]]){
      quad(q(a,y,r),q(a,h,r),q(b,h,r),q(b,y,r),tint);
    }
    quad(q(a,22,1.017),q(b,22,1.017),q([0,0],22),q([0,0],22),silver);
  }
  // Fill the curved body with narrow contacts, inset to keep the recess walkable.
  for(let j=0;j<26;j++){
    const z=-56.35+(j+.5)*4,xs=[];
    for(let k=0;k<wing.length;k++){
      const [x,a]=wing[k],[u,b]=wing[(k+1)%wing.length];
      if((a>z)!==(b>z))xs.push(x+(u-x)*(z-a)/(b-a));
    }
    xs.sort((a,b)=>a-b);
    for(let k=0;k+1<xs.length;k+=2){
      const w=xs[k+1]-xs[k];
      if(w>1)blocks.push([...f.at((xs[k]+xs[k+1])/2,z),w-1,4.04,f.a,-11,13]);
    }
  }
  dome(0,0,17.35,22,4.05);
  for(const k of [-1,1])dome(k*42,27.5,14.7,22,.53);
  // Concave elevation with paired pale vertical piers, inset grey panels,
  // dark bronze doors and a low projecting entrance hood.
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const x=side*(13.35+i*8.37),z=front(x),a=Math.atan(.01388*x);
      f=frame(modern.at(x,z),modern.a-a,-9);
      box(0,2.16,.19,6.15,16.53,.46,0xaba79e);
      for(let j=-1;j<=1;j++){
        box(j*1.92,2.27,.445,1.81,16.19,.15,0xbeb9b0);
        for(let h=5;h<18;h+=3.32)box(j*1.92,h,.54,1.81,.033,.034,grey);
      }
      for(const k of [-1,1]){
        box(k*3.56,2.01,.58,1.18,17.3,1.68,ivory);
        box(k*3.56,1.94,.93,1.43,.64,1.76,cream);
        box(k*3.56,18.58,.93,1.44,.62,1.77,cream);
      }
      box(0,19.14,.73,8.59,1.94,1.65,ivory);
      box(0,21.08,.78,8.62,.53,2.26,cream);
    }
    f=modern;
    for(let j=0;j<4;j++)box(side*(10.45+j*3.88),2,35.2+j*1.1,2.76,3.85,.58,shadow);
  }
  f=modern;
  box(0,1.86,35.69,19.8,17.53,1.84,0xbeb8ab);
  for(let i=-3;i<=3;i++){
    box(i*2.58,2.15,36.76,2.32,5.4,.47,bronze);
    for(const k of [-1,1]){
      box(i*2.58+k*.54,2.44,37.02,.95,4.86,.12,glass);
      box(i*2.58+k*.54,5.96,37.1,.94,.086,.11,cream);
    }
    box(i*2.58,8.21,36.81,.64,10.93,1.15,ivory);
  }
  box(0,7.51,38.72,23,.92,6.13,ivory);
  box(0,7.28,39.24,22.83,.25,5.26,shadow);
  box(0,19.1,36.41,21,2.2,2.62,cream);
  box(0,-.45,40.27,35,2.56,7.51,plinth,true);
  stairs(0,44.025,35,2.11,14,.49);
  for(const k of [-1,1]){
    for(let j=0;j<7;j++)box(k*18.21,-.5,44.54+j*.98,1.4,3.21-.298*j,1,grey,true);
    box(k*18.21,-.5,41.49,1.4,3.21,5.1,grey,true);
  }
  return {root:finish('Pothong · museum complex'),blocks,rings};
}

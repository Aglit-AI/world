// Changgwangwon · OSM 14/13913/6260 and 14/13914/6260.
// Exterior only. Photographed pool glazing and atrium window proportions,
// mapped building parts, overhead roof and approach. Bay spacing inferred.
export const anchor=[-2071.92,1317.31];
const yaw=.264,tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
function frame([e,n],a){
  const c=cos(a),s=sin(a);
  return {p:(x,y,z)=>[e+c*x+s*z,y,n-s*x+c*z],at:(x,z)=>[e+c*x+s*z,n-s*x+c*z],
    local:(x,z)=>[c*(x-e)-s*(z-n),s*(x-e)+c*(z-n)],a,h:0};
}
const site=frame(anchor,yaw);
export function covers(e,n){
  if(e< -2124||e> -1889||n<1210||n>1380)return false;
  const [x,z]=site.local(e,n);
  return Math.abs(x)<23.4&&Math.abs(z)<53.8||
    x> -45&&x< -20&&Math.abs(z-1)<12||
    Math.abs(x)<9.5&&z>52&&z<59||
    x>21&&x<120&&z> -31&&z< -8.4||
    x>38&&x<101&&z> -12&&z<24.8||
    Math.hypot(x-151.2,z+17.5)<34.1;
}
export function hardscape(e,n){
  const [x,z]=site.local(e,n);
  return covers(e,n)||(Math.abs(x-67)<10&&z> -66&&z<=-24)||
    (x>24&&x<119&&z> -47&&z<=-25)||(x> -55&&x< -23&&Math.abs(z-1)<9)||
    (Math.abs(x)<10&&Math.abs(z)<65);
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

  const shell=0xd9d4c5,white=0xedeadf,grey=0x999d99,silver=0xbcc5c4,teal=0x598892,
    shadow=0x535d5e,plinth=0x837c72,glass=0x486972,stone=0xc6bfb2,
    rings=[],rose=0xc9988c;
  let f=site;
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

  function disk(x,z,r,y,h,color,n=32){
    band(x,z,r,y,r,y+h,color,n);
    band(x,z,r,y+h,0,y+h,color,n);
  }
  function face(x,z,angle=0){f=frame(site.at(x,z),yaw+angle)}
  function glazing(w,y,h,n,rows,tint=glass){
    box(0,y,.036,w,h,.11,tint);
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5),wide=i%3===0;
      box(x,y,.125,wide?.146:.072,h,wide?.246:.148,wide?white:silver);
    }
    for(let i=0;i<=rows;i++)box(0,y+h*i/rows,.143,w,.082,.185,silver);
  }
  function doors(w,n){
    glazing(w,.52,3.1,n,1,shadow);
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5);
      box(x,.62,.19,w/n-.14,2.47,.066,i%3===1?0x41626a:glass);
      box(x,.54,.24,w/n-.08,.16,.08,grey);
      if(!coarse)box(x+(i%2?-1:1)*w/n*.34,1.38,.31,.045,.64,.06,white);
    }
    box(0,3.18,.19,w,.085,.19,white);
  }
  // West pool hall and four cylindrical corner towers.
  rings.push([[-23,-49],[-18,-53.1],[18,-53.1],[23,-49],[23,49],[18,53],
    [9,53],[9,58.2],[-8.2,58.2],[-8.2,53],[-18,53],[-23,49],
    [-23,12.3],[-36.4,12.3],[-36.4,8],[-44.4,8],[-44.4,-5.3],[-36.4,-5.3],
    [-36.4,-10.7],[-23,-10.7]].map(q=>site.at(...q)));
  box(0,-1.4,0,45.7,16.07,97.92,shell,true);
  box(0,-.9,0,46.1,2.48,98.1,plinth);
  box(0,13.7,0,46.55,1.34,98.45,white);
  box(0,15.04,0,45.71,.11,97.94,0x8e796a);
  for(let j=0;j<10;j++){
    const z=(j-4.5)*9.71;
    box(0,15.14,z,2.48,.48,2.04,shadow);
    box(0,15.62,z,2.83,.16,2.37,silver);
  }
  for(const k of [-1,1]){
    f=site;
    box(.15,-.7,50.89*k,36.15,15.62,4.26,shell,true);
    box(.15,14.92,50.89*k,36.36,.19,4.54,0x908172);
    for(const j of [-1,1]){
      const x=j*18.77,z=k*50.04;
      disk(x,z,2.42,-1,16.44,stone);
      disk(x,z,2.58,15.44,.27,white);
      disk(x,z,2.04,15.71,.12,grey);
      for(let i=1;i<4;i++)band(x,z,2.433,i*3.53,2.433,i*3.53+.134,white);
    }
    face(.12,k*53.04,k>0?0:Math.PI);
    glazing(32.24,4.6,8.55,24,6,0x678b96);
    box(0,4.26,.17,33,.31,.62,white);
    box(0,13.21,.14,34,.39,.63,teal);
    for(let i=-4;i<=4;i++)box(i*4.03,4.61,.24,.223,8.56,.54,white);
    if(k<0){
      glazing(29,.89,2.85,20,2);
      box(0,3.9,.65,30,.25,1.9,white);
    }else{
      box(.35,-1,2.49,17.25,5.88,5.24,shell,true);
      box(.35,4.81,2.94,17.74,.32,5.8,white);
      face(.34,58.19);doors(13.8,10);stairs(0,0,15,.53,3,.48);
    }
    face(22.88*k,0,k*Math.PI/2);
    for(let j=-8;j<=8;j++){
      if(k<0&&Math.abs(j)<3||k>0&&j>=2&&j<=5)continue;
      box(j*5.47,6.22,.025,4.63,5.54,.14,0x63848d);
      for(let l=-1;l<=1;l++)box(j*5.47+l*1.14,6.22,.14,.072,5.54,.15,silver);
      for(let l=0;l<=4;l++)box(j*5.47,6.22+1.38*l,.14,4.68,.076,.21,white);
      box(j*5.47-2.73,1.4,.02,.57,12.24,.49,white);
    }
  }
  face(-22.82,.96,-Math.PI/2);
  box(0,-1,6.76,23,5.86,13.57,shell,true);
  box(0,4.8,6.91,23.47,.34,13.8,white);
  box(.31,-.4,17.51,13.23,5.27,8.1,stone,true);
  box(.3,4.84,17.69,13.5,.3,8.65,white);
  face(-44.42,1.27,-Math.PI/2);doors(10.85,8);stairs(0,0,12.9,.53,3,.47);
  // Low connecting hall. The north entry is on the tree-lined axis.
  f=site;
  rings.push([[22.7,-26.5],[31,-26.5],[31,-30.1],[44,-30.1],[44,-26.5],[95,-26.5],
    [95,-30.2],[108.4,-30.2],[108.4,-27],[119,-27],[119,-9.4],[100.4,-9.4],
    [100.4,18.8],[91.8,18.8],[91.8,24.1],[50.7,24.1],[50.7,19.1],[38.7,19.1],
    [38.7,-8.6],[22.7,-8.6]].map(q=>site.at(...q)));
  box(71,-.89,-17.88,96.5,8.72,18.13,shell,true);
  box(71,7.83,-17.88,96.9,.27,18.94,silver);
  box(69.57,-.89,5.09,61.66,8.72,27.92,shell,true);
  box(69.57,7.83,5.09,62.2,.27,27.6,0xb1bab9);
  box(71.22,-.8,18.42,40.97,15.55,11.68,shell,true);
  box(71.22,14.75,18.42,41.47,.34,12.04,silver);
  face(71.22,24.28);
  for(let i=0;i<3;i++)glazing(37.34,1.53+i*4.44,2.85,24,2);
  for(const x of [37.5,101.68]){
    f=site;
    box(x,-.82,-28.54,13.22,8.68,3.42,shell,true);
    box(x,7.86,-28.54,13.64,.29,3.81,silver);
    face(x,-30.28,Math.PI);glazing(10.4,1.24,5.31,7,4,0x6b9094);
  }
  face(69.5,-26.97,Math.PI);
  glazing(50.8,4.81,2.17,36,1);
  glazing(49.8,.83,3.09,36,2);
  box(1.9,3.95,2.06,22.17,.62,4.83,white);
  box(1.9,3.79,2.07,21.96,.16,4.69,teal);
  box(1.9,-.45,2.12,22.14,.98,4.33,stone,true);
  for(const k of [-1,1])box(1.9+9.17*k,.52,3.59,.54,3.33,.63,shell,true);
  stairs(1.9,4.28,22.16,.53,3,.48);
  face(67.6,-27.29,Math.PI);doors(14.8,12);

  // Cylindrical east block. Recess the lights behind pale radiused reveals.
  f=site;
  const X=151.2,Z=-17.53,r=33.37;
  rings.push(Array.from({length:72},(_,i)=>site.at(X+r*cos(tau*i/72),Z+r*sin(tau*i/72))));
  for(let i=0;i<12;i++)blocks.push([...site.at(X,Z),66.1,8.55,yaw+i*Math.PI/12,-1.9,15]);
  band(X,Z,r,-2,r,1.05,plinth,108);
  band(X,Z,r-.16,1.05,r-.16,14.59,shell,108);
  for(let i=0;i<4;i++)band(X,Z,r,1.05+i*3.42,r,1.23+i*3.42,white,108);
  band(X,Z,r+.27,14.35,r+.27,15.04,white,108);
  band(X,Z,r+.27,15.04,0,15.04,0x80939e,108);
  band(X,Z,12.74,15.08,10,15.21,white,64);
  dome(X,Z,10,15.13,1.34);
  for(let i=0;i<16;i++){
    const a=tau*i/16;
    disk(X+23*cos(a),Z+23*sin(a),.51,15.02,.32,grey,10);
    disk(X+23*cos(a),Z+23*sin(a),.59,15.34,.088,white,10);
  }
  function light(x,y,tint){
    const sections=coarse?1:3;
    function vertex(j,rad,d){
      const k=Math.floor(j/(sections+1))%4,a=(k+(j%(sections+1))/sections)*Math.PI/2;
      return f.p(x+(k===0||k===3?.526:-.526)+rad*cos(a),
        y+(k<2?.791:-.791)+rad*sin(a),d);
    }
    const center=f.p(x,y,.111);
    for(let j=0;j<4*(sections+1);j++){
      const a=vertex(j,.22,.111),b=vertex(j+1,.22,.111);
      quad(a,b,center,center,tint);
      quad(a,b,vertex(j+1,.3,.205),vertex(j,.3,.205),white);
    }
    box(x,y+.34,.135,1.51,.058,.062,silver);
    box(x,y,.135,.046,1.98,.062,silver);
  }
  for(let i=0;i<54;i++){
    const a=i*tau/54;
    face(X+33.215*sin(a),Z+33.215*cos(a),a);
    for(let j=0;j<4;j++){
      if(j<2&&i>=38&&i<=43)continue;
      for(const k of [-1,1])light(.906*k,2.68+3.42*j,(i+3*j)%7===0?0x7b9495:0x506f76);
    }
  }
  // Paved arrival and clipped planting follow the two mapped greens
  // on either side of the north walk. Do not cover the service lane.
  f=site;
  box(67.55,-.24,-47.14,15.55,.34,28.95,stone);
  box(67.53,-.25,-39.28,49.15,.337,13.1,stone);
  for(let j=0;j<15;j++)box(67.55,.101,-33.4-1.94*j,15.55,.009,.029,grey);
  for(let j=-4;j<=4;j++)box(67.56+j*1.89,.103,-47.14,.026,.009,28.96,grey);
  for(const [l,h] of [[30,57],[77,117]]){
    box((l+h)/2,-.32,-55.37,h-l,.47,13.27,0x78804e);
    for(const z of [-62.03,-48.73])box((l+h)/2,.011,z,h-l,.193,.23,stone);
  }
  // Staggered evergreen crowns, confined to the planted islands.
  let seed=633537;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function pine(x,z){
    const h=4.2+rand()*2.43,w=1.15+rand()*.74;
    disk(x,z,.13,.05,h*.64,0x705e49,7);
    for(let j=0;j<5;j++){
      const y=h*(.16+j*.13),r=w*(1-j*.136),tint=[0x39573b,0x446546,0x4e724a,0x436447,0x45674c][j];
      band(x,z,r*.27,y-.37,r,y,tint,9);
      band(x,z,r,y,.06,y+h*.29,tint,9);
    }
  }
  for(const x of [33,40,47,54,80,87,94,101,108,115]){
    pine(x,-58.84+rand());
    pine(x+.62,-52.64+rand());
  }
  return {root:finish('Changgwangwon · 창광원'),blocks,rings};
}

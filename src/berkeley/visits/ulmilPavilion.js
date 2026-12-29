// Ulmil Pavilion · 을밀대. +Z faces the uphill path and front stair.
// OFM 14/13915/6259 POI 4082512182; Korean Studies E0042951 documents
// an 11m terrace, three parapets, stone column feet and a 3 × 2 bay hall.
// John Pavelka (2010) and Chinese Embassy (2026), plate 2, show the
// exterior. Exposed masonry and bay dimensions are inferred from the site.
export const anchor=[572.85,-1033.48];
const yaw=-.56,c=Math.cos(yaw),s=Math.sin(yaw);
const outline=[[575.17,-1026.05],[580.73,-1034.40],[570.99,-1040.43],[565.42,-1032.08]];
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[outline.map(p=>p.slice())];
  root.name='Ulmil Pavilion · 을밀대';
  const deck=1.26;
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  function hit(x,z,w,d,lo,hi){
    blocks.push([anchor[0]+c*x+s*z,anchor[1]-s*x+c*z,w,d,yaw,lo+deck,hi+deck]);
  }
  // Single vertex-colour batch. The soffit and the roof are separate faces.
  const V=T.Vector3,vertices=[],normals=[],colors=[],ix=[];
  const m=new T.Matrix4(),nm=new T.Matrix3(),rot=new T.Quaternion();
  const v=new V(),sc=new V(),p=new V(),rgb=new T.Color(),up=new V(0,1,0);
  const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,coarse?8:12);
  const globe=new T.SphereGeometry(1,coarse?6:10,5);
  function place(g,where,w,h,d,col,orientation){
    const {position:a,normal:b}=g.attributes;
    m.compose(p.fromArray(where),orientation||rot.identity(),sc.set(w,h,d));
    nm.getNormalMatrix(m);rgb.setHex(col);
    const first=vertices.length/3;
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(m);vertices.push(v.x,v.y,v.z);
      v.fromBufferAttribute(b,i).applyNormalMatrix(nm);normals.push(v.x,v.y,v.z);
      colors.push(rgb.r,rgb.g,rgb.b);
    }
    if(g.index)for(const i of g.index.array)ix.push(first+i);
    else for(let i=0;i<a.count;i++)ix.push(first+i);
  }
  function box(x,y,z,w,h,d,col){place(cube,[x,y,z],w,h,d,col)}
  function tube(a,b,r,col){
    const dir=new V(...b).sub(new V(...a)),len=dir.length();
    if(len<.0001)return;
    const pos=a.map((value,i)=>(value+b[i])*.5);
    place(pole,pos,r,len,r,col,rot.setFromUnitVectors(up,dir.normalize()));
  }
  function strip(points,r,col){
    for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,col);
  }
  function sheet(a,b,d,e,col){
    const n=new V(...b).sub(new V(...a)).cross(new V(...e).sub(new V(...a))).normalize();
    const k=vertices.length/3;
    rgb.setHex(col);
    for(const q of [a,b,d,e]){
      vertices.push(...q);normals.push(n.x,n.y,n.z);colors.push(rgb.r,rgb.g,rgb.b);
    }
    ix.push(k,k+1,k+2,k,k+2,k+3);
  }
  const stone=0xa69b8c,light=0xd0c7b8,brick=0x8c4334,red=0xaa4733;
  const pine=0x35624e,teal=0x458678,mint=0x93b79b,ochre=0xcc9d54;
  const slate=0x404750,cap=0x565e63,soot=0x282d34,ivory=0xe7d9b9;
  // Walkable terrace cut into the hill. Shorter back course leaves room
  // for the service path that bends around the north-west corner.
  const rock=[0x918c80,0xa19a88,0xb5ad9f,0x928e84,0xa29e94];
  const north=-6.24,south=13.96,east=6.63,west=-6.56;
  function terrace(x0,x1,z0,z1){
    const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
    box(x,-5.57,z,w,10.86,d,0x776f64);
    box(x,-.07,z,w,.14,d,light);
    hit(x,z,w,d,-11,0);
  }
  terrace(west,east,-.64,south);
  terrace(-5.09,east,-3.74,-.64);
  terrace(-3.61,east,north,-3.74);
  function masonry(x0,z0,x1,z1,rows){
    const w=Math.abs(x1-x0),d=Math.abs(z1-z0),n=Math.ceil((w+d)/.78);
    for(let j=0;j<rows;j++)for(let i=0;i<=n;i++){
      const a=Math.max(0,(i-(j%2)*.5)/n),b=Math.min(1,(i+1-(j%2)*.5)/n);
      if(b<=a)continue;
      const s=(a+b)*.5;
      box(x0+(x1-x0)*s,-.298-j*.314,z0+(z1-z0)*s,w?w*(b-a)-.018:.12,.297,d?d*(b-a)-.018:.12,rock[(i*3+j*7+i*j)%5]);
    }
  }
  masonry(-3.61,north,east,north,35);
  masonry(east,north,east,south,24);
  masonry(west,-.64,west,south,12);
  masonry(-5.09,-3.74,-5.09,-.64,18);
  masonry(-3.61,north,-3.61,-3.74,21);
  masonry(west,south,east,south,7);
  // Capped stone parapet. Narrow vertical openings pass through the wall.
  function parapet(x,z,w,d){
    const vertical=d>w,len=vertical?d:w;
    const along=(u,y,l,h,b,col)=>box(x+(vertical?0:u),y,z+(vertical?u:0),vertical?b:l,h,vertical?l:b,col);
    along(0,.19,len,.38,.46,stone);
    along(0,.945,len,.17,.46,stone);
    along(0,1.08,len,.10,.54,0x746b5c);
    along(0,1.158,len,.056,.55,0x5c554d);
    const bays=Math.max(1,Math.round(len/2.2)),pitch=len/bays;
    for(let i=0;i<bays;i++){
      const p=-len/2+(i+.5)*pitch;
      for(const k of [-1,1])
        along(p+k*(pitch+.17)/4,.62,(pitch-.17)/2,.48,.46,rock[(i+2+k)%5]);
      along(p,1.219,.31,.066,.57,0x706450);
    }
    hit(x,z,w,d,0,1.22);
  }
  parapet(6.35,3.85,.55,19.65);
  parapet(-6.27,6.73,.55,14.43);
  parapet(1.26,-5.96,9.62,.55);
  parapet(-3.32,-4.68,.55,2.01);
  parapet(-4.78,-2.19,.55,3.04);
  parapet(-4.02,-3.48,.97,.55);
  parapet(-5.53,-.38,.96,.55);
  for(const side of [-1,1])parapet(side*4.46,13.65,3.05,.55);
  // Southern stair aligned with the surveyed end of 922504743.
  for(let i=0;i<8;i++){
    const z=south+.205+i*.41,y=-(i+1)*.14;
    box(0,y-.65,z,5.83,1.3,.41,i%2?stone:0xb4ac9d);
    hit(0,z,5.83,.41,-Infinity,y);
    for(const k of [-1,1]){
      box(k*3.16,y-.23,z,.46,1.44,.41,stone);
      box(k*3.16,y+.55,z,.48,.12,.41,light);
      hit(k*3.16,z,.48,.41,-Infinity,y+.61);
    }
  }
  for(let i=-5;i<=5;i++) box(i*1.08,.004,9.1,.015,.008,8.62,stone);
  for(let i=0;i<11;i++) box(0,.005,4.91+.83*i,12.01,.01,.013,stone);
  // Raised stone floor and broad step under the front eave.
  box(.16,.14,0,10.28,.28,7.2,stone);
  box(.16,.36,0,10.44,.16,7.34,light);
  hit(.16,0,10.44,7.34,0,.44);
  for(let j=0;j<2;j++){
    const z=3.88+j*.42,h=.294-j*.147;
    box(0,h/2,z,8.77,h,.42,stone);
    hit(0,z,8.77,.42,0,h);
  }
  for(let i=-4;i<=4;i++)box(i*1.04,.442,0,.015,.004,7.32,stone);
  for(let i=-3;i<=3;i++)box(.16,.443,i*.99,10.4,.006,.014,stone);
  const X=4.18,Z=2.87,xs=[-X,-1.58,1.58,X];
  const shaft=new T.CylinderGeometry(.165,.207,2.06,coarse?12:20);
  function post(x,z){
    box(x,.51,z,.66,.14,.66,stone);
    place(pole,[x,.66,z],.288,.16,.288,light);
    place(pole,[x,1.015,z],.226,.55,.226,stone);
    place(pole,[x,1.317,z],.222,.054,.222,light);
    place(shaft,[x,2.374,z],1,1,1,0x973a2d);
    place(pole,[x,3.19,z],.191,.12,.191,pine);
    for(const dy of [0,.088])place(pole,[x,3.15+dy,z],.199,.024,.199,ochre);
    hit(x,z,.54,.54,.44,3.7);
    box(x,3.35,z,.474,.19,.474,brick);
    box(x,3.50,z,.56,.14,.57,teal);
    const edgeX=Math.abs(x)===X,edgeZ=z!==0;
    for(const k of [-1,1]){
      if(edgeZ){
        box(x,3.58,z+k*.38,.19,.18,.73,pine);
        box(x,3.69,z+k*.56,.17,.085,.76,ochre);
        box(x,3.77,z+k*.68,.16,.10,.74,red);
        tube([x,3.49,z+k*.48],[x,3.78,z+k*.99],.079,teal);
      }
      if(edgeX){
        box(x+k*.38,3.58,z,.73,.18,.19,pine);
        box(x+k*.56,3.69,z,.76,.085,.17,ochre);
        box(x+k*.68,3.77,z,.74,.10,.16,red);
        tube([x+k*.48,3.49,z],[x+k*.99,3.78,z],.079,teal);
      }
      if(edgeX&&edgeZ){
        const a=k*Math.sign(x),b=k*Math.sign(z);
        tube([x,3.46,z],[x+a*1.15,3.94,z+b*1.15],.121,pine);
        tube([x,3.54,z],[x+a*1.15,4.02,z+b*1.15],.055,mint);
      }
    }
  }
  for(const x of xs)for(const k of [-1,1])post(x,k*Z);
  for(const k of [-1,1])post(k*X,0);
  shaft.dispose();
  for(const side of [-1,1]){
    const x=side*X,z=side*Z;
    for(const [y,h,col] of [[3.46,.17,teal],[3.58,.07,ochre],[3.70,.17,pine],[3.83,.09,mint]]){
      box(0,y,z,8.44,h,.236,col);box(x,y,0,.238,h,5.52,col);
    }
    // Interlocking coloured medallions on both long architraves.
    for(let j=-12;j<=12;j++){
      const u=j*.336;
      if(xs.some(i=>Math.abs(u-i)<.28))continue;
      for(const t of [-1,1]){
        const pos=[u,3.701,z+t*.12];
        place(globe,pos,.107,.076,.019,j%2?ochre:mint);
        place(globe,[u,3.701,z+t*.14],.054,.046,.010,j%2?red:pine);
      }
    }
  }
  // Hanja in right-to-left display order as seen from the stair.
  box(0,3.33,Z+.22,2.27,.76,.098,brick);
  box(0,3.33,Z+.28,2.18,.69,.034,ochre);
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=240;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#302726';ctx.fillRect(0,0,768,240);
  ctx.font='bold 195px "Songti SC","Noto Serif CJK KR",serif';
  ctx.fillStyle='#ecdfbc';ctx.textAlign='center';ctx.textBaseline='middle';
  [...'臺密乙'].forEach((ch,i)=>ctx.fillText(ch,142+i*242,128));
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(2.12,.642),new T.MeshLambertMaterial({map}));
  sign.position.set(0,3.33+deck,Z+.299);root.add(sign);
  // Curved hip-and-gable roof: corners rise along the eave, the roof
  // steepens towards the ridge, side gables stop above the lower hip.
  const W=5.83,D=5.02,hip=3.29,apex=6.63;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const endRise=u=>.64*Math.abs(u)**4;
  function long(u,t,k){
    const w=lerp(W,hip,Math.min(1,t*2));
    return [w*u,3.87+.40*t+2.36*t*t+endRise(u)*(1-.63*t),k*D*(1-t)];
  }
  function end(u,t,k){
    const height=3.87+.2*t+.59*t*t;
    return [k*lerp(W,hip,t),height+endRise(u)*(1-.315*t),D*u*(1-.5*t)];
  }
  const lift=([x,y,z],a)=>[x,y+a,z];
  function curve(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n))}
  function roof(surface,side,n,m){
    const point=(i,j)=>surface(2*i/n-1,j/m,side);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=point(i,j),b=point(i+1,j),u=point(i+1,j+1),v=point(i,j+1);
      sheet(a,b,u,v,i%3?slate:0x484f56);
      sheet(lift(v,-.17),lift(u,-.17),lift(b,-.17),lift(a,-.17),j<2?pine:0x4d6654);
    }
    for(let i=0;i<n;i++){
      const a=point(i,0),b=point(i+1,0);
      sheet(a,b,lift(b,-.19),lift(a,-.19),brick);
      tube(lift(a,-.155),lift(b,-.155),.048,teal);
      tube(lift(a,-.04),lift(b,-.04),.063,soot);
      const u=(i+.5)*2/n-1;
      strip(curve(m,t=>lift(surface(u,t,side),.019)),.057,cap);
      const eye=surface(u,0,side);
      place(globe,eye,.077,.076,.077,slate);
      const rafter=curve(3,t=>lift(surface(u,.015+t*.53,side),-.218));
      strip(rafter,.063,i%2?teal:mint);
      place(globe,rafter[0],.066,.067,.066,ivory);
    }
  }
  // Rafters, lintels and eaves are clear of head height.
  for(const k of [-1,1]){
    roof(long,k,coarse?36:60,coarse?6:10);
    roof(end,k,coarse?24:40,coarse?3:5);
    box(0,4.07,k*Z,8.59,.24,.25,pine);
    box(0,4.216,k*Z,8.64,.064,.28,mint);
    box(k*X,4.04,0,.26,.29,5.72,brick);
    for(const x of xs){
      box(x,3.93,k*Z,.43,.16,.43,brick);
      box(x,4.36,k*Z,.51,.26,.34,teal);
      for(const side of [-1,1]){
        tube([x,3.42,k*Z],[x+side*.73,3.96,k*(Z+.26)],.085,pine);
        tube([x,3.64,k*Z],[x+side*.78,4.03,k*(Z+.27)],.034,ochre);
      }
      tube([x,3.87,0],[x,4.18,k*3],.126,brick);
      tube([x,6.29,0],[x,4.25,k*2.92],.12,pine);
    }
    for(const side of [-1,1]){
      strip(curve(10,t=>lift(long(k,t*.5,side),.084)),.15,soot);
      strip(curve(10,t=>lift(long(k,t*.5,side),.20)),.092,cap);
      strip(curve(8,t=>lift(long(k,.5+.5*t,side),.10)),.135,slate);
      const fin=long(k,0,side);
      tube(lift(fin,.19),[fin[0]+k*.18,fin[1]+.48,fin[2]+side*.14],.081,soot);
      // Closed timber tympanum between the two upper slopes.
      for(let i=0;i<8;i++){
        const a=long(k,.5+.5*i/8,side),b=long(k,.5+.5*(i+1)/8,side);
        const baseA=end(side*(1-i/8),1,k),baseB=end(side*(1-(i+1)/8),1,k);
        sheet(a,b,baseB,baseA,i%2?0x963e32:brick);
        tube(lift(a,-.1),lift(b,-.1),.091,ivory);
      }
    }
    tube([k*hip,4.68,0],[k*hip,apex+.17,0],.1,pine);
    tube([k*hip,5.16,-1.74],[k*hip,5.16,1.74],.077,pine);
    box(0,4.43,k*2.2,8.36,.19,.20,brick);
  }
  strip(curve(20,t=>lift(long(t*2-1,1,1),.12)),.19,soot);
  strip(curve(20,t=>lift(long(t*2-1,1,1),.30)),.115,cap);
  for(let j=-4;j<=4;j++){
    const z=j*1.11,t=1-Math.abs(z)/D;
    hit(0,z,2*lerp(W,hip,Math.min(1,t*2)),1.11,3.53,long(0,t,1)[1]+.09);
  }
  const geometry=new T.BufferGeometry();
  for(const [key,arr] of [['position',vertices],['normal',normals],['color',colors]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  geometry.setIndex(ix);
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:12,specular:0x18191a});
  const mesh=new T.Mesh(geometry,mat);mesh.castShadow=!coarse;mesh.receiveShadow=true;mesh.position.y=deck;
  root.add(mesh);cube.dispose();pole.dispose();globe.dispose();
  return {root,blocks,rings};
}

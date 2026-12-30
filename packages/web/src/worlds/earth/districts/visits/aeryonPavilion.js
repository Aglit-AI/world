// Aeryon Hall (애련당 / 愛蓮堂), Q125857784. +Z towards the lotus pond.
// OFM 14/13915/6259, POI 4082539022 and pond 9225047572.
// Photo references: David Stanley (2010), David Clayton Ellsworth (2014)
// and the Chinese Embassy in Pyongyang, Moran Hill plate 13 (2026).
// Dimensions above the measured footprint are visual estimates.
export const anchor=[423.02,-782.06];
const yaw=-.365,c=Math.cos(yaw),s=Math.sin(yaw);
const outline=[[426.73,-776.03],[429.97,-783.91],[418.84,-788.09],[416.06,-780.20]];
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[outline.map(p=>p.slice())];
  root.name='Aeryon Pavilion · 애련당';
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  function hit(x,z,w,d,lo,hi){
    blocks.push([anchor[0]+c*x+s*z,anchor[1]-s*x+c*z,w,d,yaw,lo,hi]);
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
  // Broad granite podium extends to the near bank. Keep the north and
  // west approaches open. No second plane over the streamed pond.
  box(0,-.91,.54,11.52,2.24,8.76,stone);
  box(0,.325,.54,11.72,.23,8.96,light);
  hit(0,.54,11.72,8.96,-Infinity,.44);
  for(let i=0;i<2;i++){
    const h=.293-.146*i;
    box(0,h/2-.33,-4.13-.38*i,10.88,h+.66,.38,stone);
    hit(0,-4.13-.38*i,10.88,.38,-Infinity,h);
    for(const k of [-1,1]){
      const x=k*(6.05+.38*i);
      box(x,h/2-.33,-1.42,.38,h+.66,3.58,light);
      hit(x,-1.42,.38,3.58,-Infinity,h);
    }
  }
  for(let i=-7;i<=7;i++)box(i*.75,.443,.54,.014,.006,8.96,stone);
  for(let i=-5;i<=6;i++)box(0,.444,i*.75,11.72,.008,.012,stone);
  // Low stone retaining courses facing the pond, staggered on each lift.
  for(let j=0;j<5;j++){
    for(let i=0;i<12;i++){
      const x=(i-5.5)*.91+(j%2?.18:-.18);
      box(x,.084-j*.265,4.961,.89,.247,.128,[0x847b70,0x928b81,0xa09a92][(j+i)%3]);
    }
  }
  const X=4.12,Z=2.28,xs=[-X,-1.56,1.56,X];
  const iron=0x31433d;
  // The photograph shows two rails in front of the columns with narrow
  // vertical spindles, a mid rail and stout painted corner posts.
  for(const z of [2.47,4.66]){
    const width=z>3?11.14:8.64;
    box(0,1.205,z,width,.086,.088,iron);
    box(0,.814,z,width,.052,.057,iron);
    box(0,.573,z,width,.048,.046,iron);
    const n=z>3?54:42;
    for(let j=0;j<=n;j++){
      const x=width*(j/n-.5);
      if(j%6===0){
        box(x,.854,z,.102,.83,.101,iron);
        place(globe,[x,1.297,z],.083,.081,.083,ochre);
      }else box(x,.87,z,.025,.62,.024,iron);
    }
    hit(0,z,width,.11,.44,1.3);
  }
  for(const k of [-1,1]){
    box(k*5.57,1.205,3.26,.085,.086,2.8,iron);
    box(k*5.57,.814,3.26,.057,.052,2.8,iron);
    for(let j=0;j<14;j++)box(k*5.57,.814,1.86+.2*j,.034,.77,.034,iron);
    hit(k*5.57,3.26,.11,2.8,.44,1.26);
  }
  const shaft=new T.CylinderGeometry(.158,.213,2.62,coarse?12:20);
  function post(x,z){
    box(x,.51,z,.66,.14,.66,stone);
    place(pole,[x,.66,z],.288,.16,.288,light);
    place(shaft,[x,2.05,z],1,1,1,red);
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
      box(0,y,z,8.32,h,.236,col);box(x,y,0,.238,h,4.31,col);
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
  // The historic plaque reads right-to-left, white on black with a
  // slender painted wood surround. Handwriting itself is not reproduced.
  box(0,3.28,Z+.20,2.01,.74,.102,0x874330);
  box(0,3.28,Z+.255,1.94,.68,.023,ochre);
  const panel=document.createElement('canvas');panel.width=768;panel.height=256;
  const ctx=panel.getContext('2d');
  ctx.fillStyle='#211f1e';ctx.fillRect(0,0,768,256);
  ctx.fillStyle='#f4efdf';ctx.font='bold 212px "Songti SC", "Noto Serif CJK KR", serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  [...'堂蓮愛'].forEach((ch,i)=>ctx.fillText(ch,132+i*252,136));
  const map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace;
  const tablet=new T.Mesh(new T.PlaneGeometry(1.88,.619),new T.MeshLambertMaterial({map}));
  tablet.position.set(0,3.28,Z+.268);root.add(tablet);
  // Curved hip-and-gable roof: corners rise along the eave, the roof
  // steepens towards the ridge, side gables stop above the lower hip.
  const W=5.88,D=4.22,hip=3.52,apex=6.63;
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
    box(0,4.07,k*Z,8.46,.24,.25,pine);
    box(0,4.216,k*Z,8.51,.064,.28,mint);
    box(k*X,4.04,0,.26,.29,4.52,brick);
    for(const x of xs){
      box(x,3.93,k*Z,.43,.16,.43,brick);
      box(x,4.36,k*Z,.51,.26,.34,teal);
      tube([x,3.87,0],[x,4.18,k*2.39],.126,brick);
      tube([x,6.29,0],[x,4.25,k*2.36],.12,pine);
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
    box(0,4.43,k*2.2,8.35,.19,.20,brick);
  }
  strip(curve(20,t=>lift(long(t*2-1,1,1),.12)),.19,soot);
  strip(curve(20,t=>lift(long(t*2-1,1,1),.30)),.115,cap);
  for(let j=-4;j<=4;j++){
    const z=j*.93,t=1-Math.abs(z)/D;
    hit(0,z,2*lerp(W,hip,Math.min(1,t*2)),.93,3.53,long(0,t,1)[1]+.09);
  }
  const geometry=new T.BufferGeometry();
  for(const [key,arr] of [['position',vertices],['normal',normals],['color',colors]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  geometry.setIndex(ix);
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:12,specular:0x18191a});
  const mesh=new T.Mesh(geometry,mat);mesh.castShadow=!coarse;mesh.receiveShadow=true;
  root.add(mesh);cube.dispose();pole.dispose();globe.dispose();
  return {root,blocks,rings};
}

// 개선문 · Kaeson. Four open passages share one crossed granite vault.
// OFM 14/13915/6259 at 37371025511, Gilad.rom's PyongYang-Arch_of_Triumph
// (Commons, 6 May 2007) and https://www.uritours.com/sights/arch-of-triumph/
// 60 × 52.5 m, road opening 18.6 × 27 m. Course and relief details estimated.
export const anchor=[21.30,-1391.59];
const yaw=-.012,c=Math.cos(yaw),s=Math.sin(yaw);
const outline=[[-3.75,-1368.86],[46.35,-1368.39],[46.35,-1414.32],[-3.75,-1414.32]];
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[outline.map(p=>p.slice())];
  root.name='Arch of Triumph · 개선문';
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

  const pale=0xddd7cd,stone=0xc9c2b8,white=0xeee9de,shade=0x9d958a;
  const dark=0x534f49,bronze=0x6a6356;
  const r=9.30,spring=17.7,top=27,face=19.5,side=24;
  // Four independent piers leave both street lanes and both transverse
  // walkways clear. No box across a portal at street level.
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=a*(side+r)/2,z=b*(face+r)/2;
    box(x,15.6,z,side-r,33.2,face-r,stone);
    hit(x,z,side-r,face-r,-Infinity,32.2);
    for(const [y,h,w,col] of [[.20,.42,.46,shade],[.65,.48,.31,pale],[1.06,.34,.13,white],[16.79,.16,.11,pale],[17.31,.36,.28,white]]){
      box(x+a*w/2,y,z+b*w/2,side-r+w,h,face-r+w,col);
    }
    for(let i=2;i<32;i++){
      box(x,i,b*(face+.008),side-r,.017,.016,0xb7aea2);
      box(a*(side+.008),i,z,.016,.017,face-r,0xb7aea2);
    }
    // Recessed, stepped surrounds and red year numerals in reading order.
    for(const [y,w,h,d,col] of [[21.55,12.8,6.7,.11,shade],[21.55,12.43,6.33,.18,pale],[21.55,11.62,5.68,.22,stone]]){
      box(x,y,b*(face+d/2),w,h,d,col);
    }
    const year=a*b<0?'1925':'1945';
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=328;
    const ctx=canvas.getContext('2d');
    ctx.font='900 296px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#7d3525';ctx.fillText(year,388,181,708);
    ctx.fillStyle='#c14c29';ctx.fillText(year,384,172,708);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(11.43,5.39),new T.MeshLambertMaterial({map,alphaTest:.4,side:T.FrontSide}));
    sign.position.set(x,21.55,b*(face+.235));sign.rotation.y=b<0?Math.PI:0;root.add(sign);
    // Fixed commemorative relief: cast banner, ranks, forward gestures.
    box(x,8.88,b*(face+.15),12.5,13.93,.31,pale);
    box(x,2.08,b*(face+.74),13.13,1.39,1.63,shade);
    box(x,2.91,b*(face+.85),13.55,.27,1.86,white);
    hit(x,b*(face+.96),13.55,1.92,-Infinity,16);
    const pt=(u,y,d)=>[x+u*a,y,b*(face+d)];
    for(let i=0;i<27;i++){
      const u=i*.421-5.49,d=.48+.1*Math.cos(i*.71),y=13.05-.34*u+.45*Math.sin(i*.42);
      box(x+a*u,(y+4)*.5,b*(face+d),.424,y-4,.32,i%3?0x948979:0x8a7e70);
    }
    tube(pt(-5.3,4,.78),pt(-5.3,15.88,.78),.129,bronze);
    for(let i=0;i<11;i++){
      const u=(i-5)*.975,h=1.09+.11*Math.cos(i*5)+.12*(i%2),d=i%2?1.37:1.01;
      const p=(du,v,dz=0)=>pt(u+du,3.05+v*h,d+dz);
      const col=[0x625d50,0x746b5a,0x817867,0x676358][i%4];
      for(const k of [-1,1]){
        tube(p(k*.35,0,k*.21),p(k*.18,2.44),.267,col);
        const raised=i%3===1&&k<0;
        const elbow=p(k*.72,raised?4.35:3.06,.17);
        tube(p(k*.42,3.85),elbow,.23,col);
        tube(elbow,p(k*.86,raised?5.58:3.4,.34),.168,col);
        place(globe,p(k*.86,raised?5.58:3.4,.34),.19,.24,.15,col);
      }
      place(globe,p(0,3.10),.56,1.27,.38,col);
      place(globe,p(0,4.44,.12),.374,.53,.34,col);
      if(i%2)place(globe,p(0,4.73,.19),.43,.2,.38,col);
    }
    // Narrow side pilasters stop at the lower balcony.
    for(const k of [-1,1]){
      box(a*(side+.11),16.95,z+k*4.42,.22,29.95,.58,pale);
      box(a*(side+.25),31.74,z+k*4.42,.57,.7,.93,white);
    }
  }
  // The four arches spring at 17.7 m. The curved soffits have matching
  // local contact strips, including overhead clearance over the road.
  for(const b of [-1,1])for(const lateral of [false,true]){
    const far=lateral?side:face;
    const at=(x,y,z)=>lateral?[b*z,y,x]:[x,y,b*z];
    const border=(theta,radius,d)=>at(Math.cos(theta)*radius,spring+Math.sin(theta)*radius,d);
    const n=40;
    for(let i=0;i<n;i++){
      const t=i*Math.PI/n,u=(i+1)*Math.PI/n;
      const A=border(t,r,far),B=border(u,r,far),C=border(u,r,r),D=border(t,r,r);
      sheet(A,B,C,D,0xaaa398);
      for(const d of [far,r]){
        const a=border(t,r,d),e=border(u,r,d);
        sheet(a,e,[e[0],32.2,e[2]],[a[0],32.2,a[2]],stone);
      }
      const x=r*(Math.cos(t)+Math.cos(u))/2,w=r*(Math.cos(t)-Math.cos(u));
      const [e,,z]=at(x,0,(far+r)/2);
      hit(e,z,lateral?far-r:w,lateral?w:far-r,Math.min(A[1],B[1]),32.2);
      for(const [a,h,d,color] of [[r,.31,.06,white],[r+.31,1.52,.12,pale],[r+1.83,.32,.18,white]]){
        sheet(border(t,a,far+d),border(u,a,far+d),border(u,a+h,far+d),border(t,a+h,far+d),color);
      }
    }
    // Seventy azaleas span the main arch including its vertical returns.
    function blossom(x,y){
      const center=at(x,y,far+.215);
      if(!coarse)for(let j=0;j<5;j++){
        const t=j*Math.PI*.4;
        place(globe,at(x+.31*Math.cos(t),y+.31*Math.sin(t),far+.209),.238,.239,.231,white);
      }
      place(globe,center,.176,.179,.183,shade);
    }
    for(const k of [-1,1]){
      const x=k*(r+1.07),[e,,z]=at(x,0,far+.086);
      box(e,9.49,z,lateral?.18:2.14,16.42,lateral?2.14:.18,pale);
      if(!lateral)for(let j=0;j<18;j++)blossom(x,1.72+j*.901);
    }
    if(!lateral)for(let j=0;j<34;j++){
      const t=(j+.5)*Math.PI/34;
      blossom((r+1.07)*Math.cos(t),spring+(r+1.07)*Math.sin(t));
    }
  }
  box(0,29.6,0,2*r,5.2,2*r,shade);hit(0,0,2*r,2*r,27,32.2);
  // Coffered ceiling and recessed rings at the crossing.
  for(let i=-4;i<=4;i++){
    box(i*2,26.956,0,.086,.09,18.6,pale);
    box(0,26.954,i*2,18.6,.092,.086,pale);
  }
  for(const [y,h,w,d,col] of [[32.2,.68,49.2,40.34,pale],[32.88,.95,50.3,41.26,white],
    [33.83,1.28,52.5,42.65,stone],[35.11,.28,51.24,41.18,shade],
    [35.39,9.97,44.6,36.26,stone],[45.36,.78,46.21,38.27,pale],[46.14,1.41,48.81,39.45,white],
    [47.55,5.85,41.24,33.3,pale],[53.4,.57,42.8,34.71,stone],[53.97,1.28,45.25,36.99,white],
    [55.25,2.65,39.46,31.7,pale],[57.9,1.22,40.65,32.85,stone],[59.12,.88,41.09,33.4,white]]){
    box(0,y+h/2,0,w,h,d,col);hit(0,0,w,d,y,y+h);
  }
  for(const b of [-1,1]){
    // Framed inscription panel. Do not invent text in place of the verse.
    box(0,40.44,b*18.22,39.8,8.4,.21,shade);
    box(0,40.44,b*18.37,39.24,7.98,.18,pale);
    for(const k of [-1,1]){
      box(k*20.91,40.36,b*18.39,1.31,9.85,.58,white);
      box(b*22.54,40.31,k*16.5,.48,9.79,1.26,white);
      tube([k*14,60,b*10.5],[k*14,65,b*10.5],.051,dark);
    }
    for(let i=-11;i<=11;i++){
      box(i*1.68,56.58,b*15.893,1.18,1.11,.103,dark);
      box(i*1.68,56.57,b*15.961,.079,1.15,.115,stone);
    }
    for(let i=-9;i<=9;i++)box(b*19.79,56.58,i*1.59,.13,1.11,1.08,dark);
    for(const [y,w,z] of [[35.39,50,20.01],[47.55,46.11,19.18],[55.25,43,18.04]]){
      box(0,y+.77,b*z,w,.14,.17,pale);
      for(let i=-20;i<=20;i++)box(i*w/41,y+.36,b*z,.132,.73,.127,pale);
      box(b*w/2,y+.77,0,.17,.14,2*z);
      for(let i=-16;i<=16;i++)box(b*w/2,y+.36,i*z/16,.128,.73,.128,pale);
    }
  }
  const geometry=new T.BufferGeometry();
  for(const [key,arr] of [['position',vertices],['normal',normals],['color',colors]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  geometry.setIndex(ix);
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:7,specular:0x18191a});
  const mesh=new T.Mesh(geometry,mat);mesh.castShadow=!coarse;mesh.receiveShadow=true;
  root.add(mesh);cube.dispose();pole.dispose();globe.dispose();
  return {root,blocks,rings};
}

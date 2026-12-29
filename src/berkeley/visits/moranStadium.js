// Kim Il Sung Stadium · 김일성경기장. OFM 14/13915/6259 and 6258,
// stadium 1844100222 and pitch 1844100252. Local west faces Kaeson.
// Photo studies: Kim_Il-sung_Stadium_from_the_road.jpg (2019),
// Kim_Il-sung_Stadium_in_Pyongyang.jpg (2018), Kim_Il-sung_Stadium.png
// (2015), Kim-Il-sung-Stadium-2014.jpg. No borrowed images or signage.
export const anchor=[415.6,-1292.4];
const yaw=-.19,c=Math.cos(yaw),s=Math.sin(yaw);
const world=([x,z])=>[anchor[0]+c*x+s*z,anchor[1]-s*x+c*z];
const rim=[[-91,76],[-64,105],[-36,125],[-14,130],[26,128],[57,112],[75,98],
 [81,88],[87,90],[96,73],[100,52],[105,19],[105,-14],[103,-42],[87,-94],
 [80,-91],[60,-112],[45,-123],[11,-135],[-27,-134],[-45,-127],[-75,-104],
 [-87,-87],[-94,-71],[-98,-49],[-107,-51],[-109,37],[-100,37],[-98,56]];
export function covers(e,n){
  const dx=e-anchor[0],dz=n-anchor[1],x=c*dx-s*dz,z=s*dx+c*dz;
  // The northern polygon can arrive separately, clipped to the next tile.
  return Math.hypot(x,Math.max(0,Math.abs(z+2)-34))<107||
    (x>=-110&&x<-96&&z>=-52&&z<=38);
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[rim.map(world)];
  root.name='Kim Il Sung Stadium · 김일성경기장';
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const concrete=0xc1bdb2,white=0xece8de,stone=0xaaa598,shade=0x827e76;
  const green=0x609747,terra=0xb76650,blue=0x437da0,navy=0x355674,teal=0x5e938c;
  const boxes=[],seats=[],poles=[];
  const box=(x,y,z,w,h,d,col,a=0,bin=boxes)=>bin.push([x,y,z,w,h,d,col,a]);
  const hit=(x,z,w,d,lo,hi,a=0)=>blocks.push([...world([x,z]),w,d,yaw+a,lo,hi]);
  const pole=(x,y,z,r,h,col)=>box(x,y,z,r,h,r,col,0,poles);
  function beam(x1,z1,x2,z2,y,h,d,col){
    box((x1+x2)/2,y,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),h,d,col,Math.atan2(z1-z2,x2-x1));
  }
  // Running oval and grass apron. Flat painted arcs use actual track
  // geometry so straight lines meet the two turns tangentially.
  const positions=[],colors=[],rgb=new T.Color();
  function quad(a,b,c,d,col){
    rgb.setHex(col);
    for(const p of [a,b,c,a,c,d]){positions.push(...p);colors.push(rgb.r,rgb.g,rgb.b)}
  }
  function arc(x,z,y,r1,r2,t0,t1,col,n=56){
    const at=(r,t)=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];
    for(let j=0;j<n;j++){
      const a=t0+(t1-t0)*j/n,b=t0+(t1-t0)*(j+1)/n;
      quad(at(r1,a),at(r1,b),at(r2,b),at(r2,a),col);
    }
  }
  const PI=Math.PI,H=42.2;
  // Match the turf and lane paint to the foot plane, including each bend.
  hit(0,0,110.9,H*2,-Infinity,.095);
  for(const side of [-1,1])for(let i=0;i<12;i++){
    const dz=55.45/12,z=dz*(i+.5);
    hit(0,side*(H+z),2*Math.sqrt(55.45**2-z*z),dz,-Infinity,.095);
  }
  for(const k of [-1,1]){
    const lo=k<0?-PI:0,hi=lo+PI;
    arc(0,k*H,.095,0,36.5,lo,hi,green);
    arc(0,k*H,.095,36.5,46.26,lo,hi,terra);
    arc(0,k*H,.095,46.26,55.55,lo,hi,0x719a61);
    box(k*41.38,.045,0,9.76,.1,H*2,terra);
    box(k*50.9,.045,0,9.28,.1,H*2,0x719a61);
    for(let j=0;j<=8;j++){
      const r=36.5+j*1.22;
      arc(0,k*H,.112,r-.034,r+.034,lo,hi,white);
      box(k*r,.106,0,.068,.012,H*2,white);
    }
    for(let j=0;j<8;j++)box(k*(37.11+j*1.22),.109,H-2-j*.49,1.12,.015,.1,white);
  }
  box(0,.045,0,73,.1,H*2,green);
  for(let i=0;i<20;i++)box(0,.103,(i-9.5)*5.5,68,.012,5.5,i%2?0x639d50:0x59964a);
  const line=(x,z,w,d)=>box(x,.12,z,w,.018,d,white);
  line(0,0,68,.128);arc(0,0,.133,9.08,9.22,0,PI*2,white);
  arc(0,0,.133,0,.23,0,PI*2,white,16);
  for(const k of [-1,1]){
    line(k*34,0,.13,110);line(0,k*55,68,.13);
    for(const [depth,w] of [[16.5,40.32],[5.5,18.32]]){
      line(0,k*(55-depth),w,.13);
      for(const side of [-1,1])line(side*w/2,k*(55-depth*.5),.13,depth);
    }
    const t=Math.acos(5.5/9.15);
    arc(0,k*44,.133,9.08,9.22,-k*PI/2-t,-k*PI/2+t,white,24);
    arc(0,k*44,.133,0,.22,0,PI*2,white,16);
    for(const a of [-1,1]){
      pole(a*3.66,1.345,k*55,.071,2.44,white);
      hit(a*3.66,k*55,.15,.15,0,2.6);
      pole(a*34,.92,k*55,.03,1.6,white);
      box(a*34+.17,1.56,k*55,.35,.28,.015,0xf2c343);
    }
    box(0,2.565,k*55,7.47,.134,.134,white);
    hit(0,k*55,7.47,.134,2.498,2.632);
    // Net cords have depth and are visible from the stands as well as the field.
    for(let j=-18;j<=18;j++){
      box(j*.20,1.35,k*56.62,.016,2.38,.017,white);
      box(j*.20,2.52,k*55.81,.016,.016,1.61,white);
    }
    for(let j=1;j<13;j++)box(0,.12+j*.20,k*56.62,7.31,.017,.017,white);
    hit(0,k*56.62,7.31,.05,.06,2.55);
  }
  // Each section runs from the track apron out to the facade.
  // Interpolate between a tight running oval and the broader exterior,
  // retaining the varying depth on the curves rather than stretching seats.
  const sections=[];
  for(const side of [-1,1]){
    for(let i=0;i<11;i++){
      const a=(i/11*2-1),b=((i+1)/11*2-1);
      const corner=t=>[side*55.45,H*t,side<0?-100:105,34*t-2+(side<0?2*(1-Math.abs(t)):0)];
      sections.push([corner(a),corner(b),side<0&&i===5,side<0]);
    }
    for(let i=0;i<38;i++){
      const corner=j=>{
        const a=PI*j/38,co=Math.cos(a),sn=Math.sin(a);
        return [55.45*co,side*(H+55.45*sn),2.5+102.5*co,-2+side*(34+(side<0?99:95)*sn)];
      };
      sections.push([corner(i),corner(i+1),false,false]);
    }
  }
  const tier=(a,t)=>[a[0]+(a[2]-a[0])*t,a[1]+(a[3]-a[1])*t];
  const rowCount=48,step=.394;
  sections.forEach(([A,B,gate,west],i)=>{
    function span(t){
      const [u,v]=tier(A,t),[p,q]=tier(B,t);
      return [(u+p)/2,(v+q)/2,Math.hypot(p-u,q-v),Math.atan2(v-q,p-u)];
    }
    const [x,z,w,a]=span(1);
    const low=gate?4.52:-4.1;
    box(x,(19.93+low)/2,z,w+.13,19.93-low,.97,concrete,a);
    const face=(t,y,h,d,col,factor=1)=>{
      const [p,q,l,b]=span(t);
      box(p,y,q,l*factor,h,d,col,b);
    };
    if(!gate){
      face(1.014,2.82,4.69,.45,0x435258,.69);
      face(1.022,2.82,4.69,.12,white,.032);
    }
    for(const h of [7.4,12.87,17.22]){
      face(1.013,h,2.36,.37,0x49595f,.81);
      face(1.018,h,2.4,.16,white,.025);
    }
    for(const h of [5.49,10.09,14.94,19.78])face(1.022,h,.45,1.19,white,1.023);
    face(1.016,20.39,.82,.46,stone,1.018);
    box(A[2],10.12,A[3],.62,20.05,1.62,white,a);
    hit(x,z,w+.05,1.46,low,20.81,a);
    if(!gate){
      const [e,n,l,b]=span(.003);
      box(e,.56,n,l+.03,1.1,.32,white,b);
    }
    for(let j=0;j<rowCount;j++){
      if(gate&&j<11)continue;
      const t=(j+.5)/rowCount,[e,n,l,b]=span(t),h=.8+j*step;
      const width=Math.hypot(A[2]-A[0],A[3]-A[1])/rowCount;
      const aisle=j===23||j===24;
      box(e,h-.255,n,l+.055,.51,width+.18,aisle?white:shade,b);
      if(!aisle){
        const seat=(Math.floor(i/4)+Math.floor(j/8))%5;
        const tint=seat===0?0xb6c6c7:seat===1?0x4884ad:seat===2?blue:seat===3?0x6ca6c1:0x4e8b99;
        box(e,h+.175,n,l-.72,.35,.56,tint,b,seats);
      }
      // Coarser six-row support bands below the spectator terraces.
      if(j%6===5){
        const start=gate&&j===11?11:j-5,count=j-start+1;
        const [f,g,m,q]=span((start+count/2)/rowCount);
        hit(f,g,m+.09,count*width,gate?4.52:-Infinity,h+.35,q);
      }
    }
  });
  // One field-level passage. Runner access is photographed; its precise
  // alignment under the west stand is an estimate. Preserve head clearance.
  for(const k of [-1,1]){
    box(-81.7,2.25,k*3.27,53.8,4.5,.34,concrete);
    hit(-81.7,k*3.27,53.8,.34,-Infinity,4.5);
  }
  box(-81.7,4.45,0,53.8,.26,6.4,shade);
  hit(-81.7,0,53.8,6.4,4.32,4.58);
  box(-81.7,.039,0,53.8,.10,6.2,stone);
  // Kaeson frontage. Colonnade, vertical fins, dark glazed bands
  // and the deep cantilever on the stand behind the arched entry.
  box(-104.28,4.73,-6.64,9.2,.42,88.4,white);
  hit(-104.28,-6.64,9.2,88.4,4.52,4.94);
  for(let j=-6;j<=5;j++){
    const z=j*7.31-3.85;
    pole(-107.5,2.25,z,.68,4.68,concrete);
    pole(-107.5,4.27,z,.82,.46,white);
    hit(-107.5,z,1.36,1.36,-Infinity,4.57);
    if(j===5)continue;
    box(-104.2,11.36,z+3.655,7.74,12.80,7.31,0x586d72);
    hit(-104.2,z+3.655,7.74,7.31,4.96,17.76);
    for(let l=0;l<6;l++)box(-108.58,11.44,z+.58+l*1.218,1.12,12.87,.48,white);
  }
  for(const [y,h] of [[5.52,.65],[16.23,.43],[18.3,1.13],[20.42,.51]])
    box(-104.12,y,-7.51,10.26,h,82.07,white);
  box(-104.22,19.57,-7.51,8.54,1.38,81.75,navy);
  box(-82.15,22.37,-5.84,53.93,.63,89.13,white);
  hit(-82.15,-5.84,53.93,89.13,22.055,22.685);
  for(let j=-5;j<=4;j++){
    const z=j*9.06-1.14;
    box(-81.78,21.95,z,53.06,.35,.5,shade);
    box(-101.8,20.49,z,1.29,3.2,.73,white);
  }
  // Tall concrete piers carry the curved east canopy.
  for(let i=-12;i<=12;i++){
    const t=i/12,ang=t*.81,x=2.5+101*Math.cos(ang),z=112*Math.sin(ang)-2;
    const len=24.4-3.7*t*t;
    hit(x,z,1.14,1.14,0,20.8);
    pole(x,10.4,z,.57,20.8,white);
    const center=101-len/2;
    hit(2.5+center*Math.cos(ang),z-len*.5*Math.sin(ang),len,8.06,20.715,21.345,-ang);
    box(2.5+center*Math.cos(ang),21.03,z-len*.5*Math.sin(ang),len,.63,8.06,concrete,-ang);
    box(2.5+(center+1)*Math.cos(ang),20.51,z-(len*.5-1)*Math.sin(ang),len-1,.43,.55,white,-ang);
  }
  // Four stadium floodlight arrays with lattice masts and separate lamp cells.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=sx*74,z=sz*96-2,a=Math.atan2(x,z);
    for(const k of [-1,1]){
      pole(x+k*1.48,20.57,z,.286,41.14,0x81898b);
      hit(x+k*1.48,z,.58,.58,-Infinity,41.14);
    }
    for(let j=0;j<10;j++)box(x,19+j*2.12,z,3.49,.19,.32,white);
    box(x,42.3,z,12.39,6.91,.67,shade,a);
    for(let i=-5;i<=5;i++)for(let j=-2;j<=2;j++){
      const u=i*1.083;
      box(x+u*Math.cos(a)-.37*Math.sin(a),42.33+j*1.23,z-u*Math.sin(a)-.37*Math.cos(a),.78,.83,.34,0xe4e7de,a);
    }
  }
  // Uprights on the long facade and an unlettered scoreboard at the turn.
  box(0,23.18,-134.1,24.12,8.79,1.63,0x52585b);
  hit(0,-134.1,24.12,1.68,18.785,27.575);
  box(0,23.18,-133.23,23.17,7.95,.19,0x20292d);
  for(let i=-6;i<=6;i++)pole(-108.17,25.1,i*5.63-5.21,.061,6,shade);
  // Procedural seat seams retain individual backrests without instantiating
  // one object per spectator or using a photographic crowd.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=64;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e8ebf0';ctx.fillRect(0,0,512,64);
  for(let i=0;i<14;i++){
    const x=i*512/14;
    ctx.fillStyle='#777f89';ctx.fillRect(x,0,2,64);
    ctx.fillStyle='#ffffff';ctx.fillRect(x+2,0,2,64);
    ctx.fillStyle='#c3ced9';ctx.fillRect(x+5,45,28,12);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  function batch(items,g,seat=false){
    const mat=new T.MeshPhongMaterial({shininess:12,specular:0x171a1f,map:seat?map:null});
    const mesh=new T.InstancedMesh(g,mat,items.length);
    const m=new T.Matrix4(),color=new T.Color(),size=new T.Vector3();
    items.forEach(([x,y,z,w,h,d,col,a],i)=>{
      mesh.setMatrixAt(i,m.makeRotationY(a).scale(size.set(w,h,d)).setPosition(x,y,z));
      mesh.setColorAt(i,color.setHex(col));
    });
    mesh.receiveShadow=true;mesh.castShadow=!coarse&&!seat;root.add(mesh);
  }
  batch(boxes,new T.BoxGeometry());batch(seats,new T.BoxGeometry(),true);
  batch(poles,new T.CylinderGeometry(1,1,1,coarse?8:14));
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const track=new T.Mesh(g,mat);track.receiveShadow=true;root.add(track);
  return {root,blocks,rings};
}

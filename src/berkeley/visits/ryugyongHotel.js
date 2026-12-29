// Ryugyong Hotel, 14/13914/6259. OSM 63346810, 12790859502,
// 4079952750, 4079952720 and surveyed roof parts ending at 330 m.
// Jan Engelhardt, Commons Ryugyong Hotel - 04 and - 09 (July/Aug 2019).
// Daylight elevations. No interior or animated light display. Estimates
// include podium finishes, elevator fluting, bay spacing and forecourt grade.
export const anchor=[-1909,-483];
const yaw=Math.atan2(.675,.738),c=Math.cos(yaw),s=Math.sin(yaw);
const at=([x,z])=>[-1909+c*x+s*z,-483-s*x+c*z];
const outer=[[-137.8, 53.9], [-109.4, 101.9], [-52.4, 68.5], [-16.2, 130.0], [-14.2, 130.5], [-13.0, 128.5], [16.8, 127.5], [19.2, 129.0], [54.6, 69.0], [102.8, 96.7], [130.0, 49.9], [81.8, 22.2], [97.0, -4.1], [155.8, -4.5], [164.6, -19.6], [178.8, -19.3], [191.6, -40.9], [184.4, -53.7], [188.4, -60.1], [182.0, -72.3], [147.8, -72.1], [116.8, -126.2], [100.4, -126.1], [68.7, -72.2], [26.7, -72.3], [26.5, -98.2], [24.7, -108.0], [22.2, -112.1], [15.1, -118.7], [10.4, -120.5], [0.8, -121.7], [-4.1, -120.5], [-12.7, -115.8], [-18.3, -107.7], [-20.0, -103.0], [-20.3, -71.8], [-62.3, -71.9], [-93.3, -125.4], [-109.0, -125.3], [-140.5, -71.7], [-176.6, -71.4], [-182.9, -59.6], [-180.4, -54.8], [-188.4, -41.3], [-176.2, -19.5], [-160.1, -19.3], [-150.5, -2.9], [-93.7, -1.9], [-80.9, 20.5]];
const plates=[[10, [[188.4, -60.1], [182.0, -72.3], [147.8, -72.1], [148.9, -69.8], [180.4, -69.9], [185.5, -60.3], [154.7, -7.4], [97.2, -7.1], [28.3, 110.9], [-23.6, 112.6], [-93.2, -5.2], [-148.7, -6.3], [-179.7, -59.8], [-174.2, -69.2], [-142.3, -69.0], [-140.5, -71.7], [-176.6, -71.4], [-182.9, -59.6], [-150.5, -2.9], [-93.7, -1.9], [-24.7, 115.9], [28.4, 114.2], [97.0, -4.1], [155.8, -4.5]]], [10, [[-137.8, 53.9], [-109.4, 101.9], [-52.4, 68.5], [-80.9, 20.5]]], [10, [[-24.7, 115.9], [-16.9, 128.7], [-15.4, 127.0], [-13.0, 128.5], [16.8, 127.5], [18.1, 125.5], [20.8, 127.3], [28.4, 114.2]]], [12, [[102.8, 96.7], [130.0, 49.9], [81.8, 22.2], [54.6, 69.0]]], [15, [[-148.7, -6.3], [-93.2, -5.2], [-23.6, 112.6], [28.3, 110.9], [97.2, -7.1], [154.7, -7.4], [185.5, -60.3], [180.4, -69.9], [148.9, -69.8], [116.8, -126.2], [100.4, -126.1], [67.2, -69.8], [26.8, -69.6], [25.9, -103.1], [22.2, -112.1], [15.1, -118.7], [10.4, -120.5], [0.8, -121.7], [-4.1, -120.5], [-12.7, -115.8], [-18.3, -107.7], [-20.0, -103.0], [-20.2, -69.2], [-60.9, -69.3], [-93.3, -125.4], [-109.0, -125.3], [-142.3, -69.0], [-174.2, -69.2], [-179.7, -59.8]]], [20, [[94.3, -87.1], [84.9, -69.3], [80.6, -69.4], [70.9, -51.2], [91.5, -17.4], [121.0, -18.0], [140.2, -52.7], [129.8, -70.3], [125.3, -70.1], [115.3, -87.4]]], [20, [[158.4, -55.5], [150.5, -41.3], [158.4, -27.2], [174.8, -26.7], [183.0, -41.1], [175.2, -55.2]]], [20, [[-134.2, -55.9], [-114.6, -21.6], [-84.0, -21.3], [-64.2, -55.4], [-78.9, -82.0], [-118.3, -82.2]]], [20, [[-171.6, -55.5], [-180.2, -41.4], [-172.0, -27.0], [-155.6, -27.0], [-147.3, -40.9], [-155.5, -55.3]]], [30, [[-9.8, 90.6], [12.9, 90.6], [24.5, 71.0], [12.8, 51.5], [-9.9, 51.5], [-21.2, 70.7]]]];
const pools=[[[45.4, 170.6], [45.1, 179.8], [48.6, 184.2], [58.8, 184.1], [58.8, 170.3]], [[38.5, 178.1], [38.2, 187.3], [39.3, 188.9], [42.7, 191.4], [51.5, 191.3], [51.6, 185.7], [44.6, 182.4], [43.7, 178.5]], [[30.9, 185.0], [30.7, 194.2], [31.7, 195.8], [35.1, 198.3], [44.0, 198.2], [44.0, 192.6], [41.1, 192.4], [37.0, 189.3], [36.2, 185.4]], [[23.7, 192.2], [24.5, 203.7], [28.2, 205.8], [37.1, 205.7], [36.8, 200.5], [34.2, 200.0], [30.1, 196.9], [29.3, 193.0]], [[-36.5, 205.7], [-25.7, 204.9], [-22.9, 201.2], [-23.0, 192.3], [-28.9, 192.6], [-29.1, 195.6], [-32.2, 199.6], [-35.7, 200.1]], [[-43.7, 198.5], [-32.9, 197.7], [-30.1, 194.0], [-30.2, 185.1], [-36.1, 185.4], [-36.3, 188.3], [-39.4, 192.4], [-43.0, 192.9]], [[-51.3, 191.0], [-40.1, 190.5], [-38.0, 186.8], [-38.1, 177.9], [-43.3, 178.1], [-43.8, 180.8], [-46.9, 184.9], [-50.8, 185.7]], [[-59.1, 183.8], [-49.9, 184.0], [-47.7, 182.9], [-45.5, 180.5], [-45.6, 170.4], [-59.4, 170.3]], [[-30.2, 214.0], [-15.8, 214.0], [-15.5, 212.4], [-10.1, 209.2], [-9.9, 204.2], [-12.4, 201.4], [-14.7, 201.2], [-14.8, 199.2], [-21.3, 199.5], [-24.3, 206.2], [-26.2, 207.6], [-29.5, 207.7]], [[27.0, 207.2], [22.1, 202.1], [21.7, 199.2], [15.1, 199.5], [14.9, 201.2], [12.6, 201.6], [10.1, 204.3], [10.6, 209.2], [13.4, 211.7], [16.0, 212.3], [16.4, 213.9], [30.5, 213.6], [29.6, 207.7]]];
export function covers(e,n){
  const a=e+1909,b=n+483,x=c*a-s*b,z=s*a+c*b;
  if(Math.abs(x)>194||z< -130||z>133)return false;
  let inside=false;
  for(let i=0,j=outer.length-1;i<outer.length;j=i++){
    const [u,v]=outer[i],[p,q]=outer[j];
    if((v>z)!==(q>z)&&x<u+(z-v)*(p-u)/(q-v))inside=!inside;
  }
  return inside;
}
export function hardscape(e,n){
  const a=e+1909,b=n+483,x=c*a-s*b,z=s*a+c*b;
  return Math.abs(x)<201&&z> -135&&z<247&&(covers(e,n)||z>61&&
    (Math.abs(x)<24||z>142&&z<226&&Math.abs(x)<77));
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[outer.map(at)],parts=[],xyz=[],uv=[],colors=[];
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const silver=0xc5cbd0,slate=0x48596a,sand=0xc5bfb1,white=0xede8da;
  const box=(x,y,z,w,h,d,col,angle=0)=>parts.push([x,y,z,w,h,d,col,angle]);
  const block=(x,z,w,d,a,lo,hi)=>blocks.push([...at([x,z]),w,d,yaw+a,lo,hi]);
  const glass=document.createElement('canvas');glass.width=glass.height=512;
  const ctx=glass.getContext('2d');
  ctx.fillStyle='#57738c';ctx.fillRect(0,0,512,512);
  for(let i=0;i<16;i++){
    ctx.fillStyle='rgba(201,232,250,'+(.025+(i*7%9)*.014)+')';ctx.fillRect(i*32,0,30,512);
    ctx.fillStyle='#354e63';ctx.fillRect(i*32,0,2,512);
    ctx.fillStyle='#a5b6c4';ctx.fillRect(i*32+2,0,1,512);
  }
  for(let i=0;i<8;i++){
    ctx.fillStyle='#4b6075';ctx.fillRect(0,i*64,512,3);
    ctx.fillStyle='rgba(255,255,255,.15)';ctx.fillRect(0,i*64+3,512,2);
  }
  const map=new T.CanvasTexture(glass);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
  function panel(a,b,d,f,tone){
    for(const p of [a,b,d,a,d,f]){
      xyz.push(p[0],p[1],p[2]);uv.push(p[3]/23.04,p[1]/24.8);
      const k=(.74+p[1]*.00165)*tone;colors.push(k,k,k);
    }
  }
  function prism(points,low,top,colour){
    const path=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const mesh=new T.Mesh(new T.ExtrudeGeometry(path,{depth:top-low,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:colour}));
    mesh.rotation.x=-Math.PI/2;mesh.position.y=low;mesh.receiveShadow=mesh.castShadow=true;root.add(mesh);
  }
  function band(outline,y,h,w,col,solid=false){
    for(let j=0;j<outline.length;j++){
      const [a,b]=outline[j],[x,z]=outline[(j+1)%outline.length];
      const angle=-Math.atan2(z-b,x-a),span=Math.hypot(x-a,z-b);
      box((x+a)/2,y,(z+b)/2,span+.12,h,w,col,angle);
      if(solid)block((x+a)/2,(z+b)/2,span+.2,w+.3,angle,-3,y+h*.5);
    }
  }
  for(const [height,rim] of plates){
    prism(rim,-3,height,sand);
    band(rim,height-.4,.8,.52,white,true);
    if(height>=10)band(rim,height-2.32,2.7,.22,slate);
  }
  // Three inclined faces meet at a six-sided core. The shoulders break
  // the long rake just above the lower pair of ventilation rows.
  for(let wing=0;wing<3;wing++){
    const a=Math.PI/6+wing*2*Math.PI/3,dx=Math.cos(a),dz=Math.sin(a);
    const pt=(r,y,d)=>[dx*r-dz*d,y,dz*r+dx*d,r];
    const piece=(r,y,d,w,h,l,col)=>{const [x,,z]=pt(r,y,d);box(x,y,z,w,h,l,col,-a)};
    for(const f of [-1,1]){
      const q=(r,y,d)=>pt(r,y,f*d);
      const tint=[1.04,.79,.93][wing]*(f===1?1:.87);
      for(const [bottom,top,len,tip] of [[14.7,87,113,91],[87,250,76,20.4]]){
        panel(q(8,bottom,9.55),q(len,bottom,9.55),q(tip,top,9.55),q(8,top,9.55),tint);
      }
      panel(q(80,87,9.55),q(91,87,9.55),q(84,103,9.55),q(80,102,9.55),tint);
      for(const y of [93,98,171,176,237]){
        const len=76-(y-87)*.341;
        for(let r=22;r<len-1;r+=4.25)piece(r,y,9.63*f,2.43,2.28,.19,0x263545);
      }
      for(const r of [13.3,16.1,18.8])piece(r,130,9.81*f,.53,230,.62,silver);
      piece(9.1,130,10*f,4.8,229,.76,slate);
    }
    for(const [y0,y1,r0,r1] of [[14.6,87,113,91],[87,103,91,84],[87,250,76,20.4],[250,310,20.4,5.5]]){
      const w0=y0<250?9.55:5.35,w1=y1<310?w0:2.9;
      for(const [l,r,col] of [[-1,-.7,.95],[-.7,.7,.52],[.7,1,.95]]){
        const edge=(x,h,k,w)=>[...pt(x,h,k*w).slice(0,3),k*w];
        panel(edge(r0,y0,l,w0),edge(r0,y0,r,w0),edge(r1,y1,r,w1),edge(r1,y1,l,w1),col);
      }
      for(const f of [-1,1]){
        const B=pt(r0,y0,w0*f),E=pt(r1,y1,w1*f);
        const A=new T.Vector3(...B.slice(0,3)),v=new T.Vector3(...E.slice(0,3)).sub(A);
        const rib=new T.Mesh(new T.BoxGeometry(1.05,v.length(),1.05),new T.MeshLambertMaterial({color:silver}));
        rib.position.copy(A).addScaledVector(v,.5);
        rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());root.add(rib);
      }
    }
    piece(83.4,87.2,0,15.6,.45,19.3,silver);
    const [x,,z]=pt(55,0,0);block(x,z,111,20,-a,0,250);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const skin=new T.Mesh(geo,new T.MeshPhongMaterial({map,side:T.DoubleSide,vertexColors:true,specular:0x7a899a,shininess:19}));
  skin.castShadow=true;root.add(skin);
  function drum(y,h,r,t,col){
    const mesh=new T.Mesh(new T.CylinderGeometry(t,r,h,coarse?24:48),new T.MeshPhongMaterial({color:col,specular:0x788997,shininess:13}));
    mesh.position.y=y+h/2;root.add(mesh);
  }
  drum(14,235,20.4,20.4,slate);drum(245,6,19.8,21.8,0x333c4c);
  for(let j=0;j<18;j++){
    const r=22-.87*j,y=251+3.32*j;
    drum(y,2.75,r,r-.72,j%3?0x9aa8b4:0xb3bfc9);
    drum(y+2.75,.58,r-.68,r-.87,slate);
  }
  drum(310.7,7.3,6.4,4,silver);drum(318,4,4.25,2.9,slate);drum(322,4,3,1.6,silver);drum(326,4,1.6,.6,slate);
  // Pedestrian plaza. Ten inset, inactive ornamental basins in two fans.
  box(0,.05,190,142,.34,63,sand);block(0,190,142,63,0,-1,.22);
  for(const rim of pools){
    prism(rim,.2,.32,0x798888);band(rim,.41,.33,.39,white);
    const x=rim.reduce((k,p)=>k+p[0],0)/rim.length,z=rim.reduce((k,p)=>k+p[1],0)/rim.length;
    block(x,z,9,9,0,-.2,.55);
  }
  for(let j=0;j<31;j++){
    const y=10.18-j*.323,z=130.8+j*.92;
    box(0,y-5.9,z,31,11.8,.94,sand);box(0,y-.05,z+.42,31,.1,.12,white);
    block(0,z,31,.94,0,-2,y);
    for(const f of [-1,1])box(f*15.6,y-.48,z,.65,2.2,.94,white);
  }
  const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
  const matrix=new T.Matrix4();
  parts.forEach(([x,y,z,w,h,d,col,angle],i)=>{
    matrix.makeRotationY(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
    batch.setMatrixAt(i,matrix);batch.setColorAt(i,new T.Color(col));
  });
  batch.receiveShadow=batch.castShadow=true;root.add(batch);
  return {root,blocks,rings};
}

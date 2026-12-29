// Moranbong (formerly Tongil), Mansu Hill. OpenFreeMap 14/13915/6259,
// building 24560220, entrance 5322035011. The split D plan, pale roof,
// radial metal canopy and park apron follow overhead imagery. Heights,
// door divisions, materials and sign positions estimated. Exterior only.
export const anchor=[298,18];
const yaw=-61*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[298+c*x+s*z,18-s*x+c*z];
const local=(e,n)=>[c*(e-298)-s*(n-18),s*(e-298)+c*(n-18)];
export function covers(e,n){
  if(e<273||e>329||n< -12||n>45)return false;
  const [x,z]=local(e,n);
  return Math.hypot(x-1.6,z)<22.8&&z<5||Math.abs(x)<12.3&&z>=0&&z<=15.4;
}
export function hardscape(e,n){
  if(e<251||e>350||n< -44||n>73)return false;
  const [x,z]=local(e,n);
  return Math.abs(x)<34&&z>=-30&&z<14;
}
export function build(T,coarse){
  const root=new T.Group(),rings=[],blocks=[],parts=[];
  root.name='모란봉역 · Moranbong';root.position.set(298,0,18);root.rotation.y=yaw;
  const stone=0xd3c5af,pier=0xe2d6c3,trim=0xaaa494,steel=0xc8d4d6,frame=0x455760;
  function slab(x,y,z,w,h,d,tint,angle=0){parts.push([x,y,z,w,h,d,tint,angle])}
  function block(x,z,w,d,angle,low,top){
    blocks.push([...at(x,z),w,d,angle+yaw,low,top]);
  }
  const circle=(a,r)=>[r*Math.sin(a),1-r*Math.cos(a)];
  const segments=48;
  function band(a,r,y,w,h,d,tint){
    const [x,z]=circle(a,r);
    slab(x,y,z,w,h,d,tint,-a);
  }
  // A single shallow, D-shaped headhouse with a solid parapet along
  // the roadside. Smooth semicircular end below the ribbed overhang.
  const rim=[[-11.85,13.25]];
  for(let i=0;i<=segments;i++)rim.push(circle(Math.PI*(i/segments-.5),11.85));
  rim.push([11.85,13.25]);
  rings.push(rim.map(p=>at(...p)));
  const shape=new T.Shape(rim.map(([x,z])=>new T.Vector2(x,-z)));
  const shell=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:6.35,bevelEnabled:false}),
    new T.MeshPhongMaterial({color:stone}));
  shell.rotation.x=-Math.PI/2;shell.position.y=-1;root.add(shell);
  block(0,7.1,23.7,12.3,0,-4,5.36);
  for(let i=0;i<24;i++){
    const x=i-11.5,d=Math.sqrt(11.85**2-x*x);
    block(x,1-d/2,1.01,d,0,-4,5.36);
  }
  for(const side of [-1,1]){
    slab(side*11.83,5.47,7.1,.28,.32,12.45,pier);
    slab(side*11.9,4.89,7.1,.17,.29,12.5,trim);
    for(let i=0;i<5;i++){
      const z=2.3+i*2.34;
      slab(side*11.88,2.56,z,.12,1.73,1.68,frame);
      slab(side*12,2.56,z,.13,.069,1.69,steel);
      slab(side*12.01,1.68,z,.24,.1,1.93,pier);
    }
  }
  slab(0,5.48,13.2,24,.3,.28,pier);
  slab(0,4.96,13.3,24,.24,.26,trim);
  slab(0,.5,13.31,23.74,1.2,.16,trim);
  for(let j=-6;j<=6;j++)slab(j*1.83,2.96,13.27,.021,3.73,.06,trim);
  for(let j=-5;j<=5;j++)slab(j*2,5.36,6.7,.027,.021,12.4,0xb6aea1);
  for(let j=0;j<segments;j++){
    const a=Math.PI*((j+.5)/segments-.5);
    band(a,11.84,5.46,.8,.34,.25,pier);
    band(a,11.9,5.08,.8,.1,.23,trim);
  }
  // Glazed entrance bays recessed behind a colonnade. Keep the
  // outer canopy open to pedestrians, with contacts at the posts.
  // Fixed sidelights alternate with paired doors. Share one small
  // procedurally shaded pane texture across the curved frontage.
  const pane=document.createElement('canvas');pane.width=256;pane.height=256;
  const brush=pane.getContext('2d'),sky=brush.createLinearGradient(0,0,0,256);
  sky.addColorStop(0,'#88a7ae');sky.addColorStop(.35,'#536c7b');
  sky.addColorStop(.58,'#344653');sky.addColorStop(.85,'#546064');sky.addColorStop(1,'#394951');
  brush.fillStyle=sky;brush.fillRect(0,0,256,256);
  for(let i=0;i<256;i++){
    const y=98+11*Math.sin(i*.034)+5*Math.sin(i*.102)+3*Math.sin(i*.6);
    brush.fillStyle='#20353550';brush.fillRect(i,y,1,153-y);
  }
  const paneMap=new T.CanvasTexture(pane);paneMap.colorSpace=T.SRGBColorSpace;
  const glaze=new T.MeshPhongMaterial({map:paneMap,specular:0x8c8d91,shininess:37});
  glaze.addEventListener('dispose',()=>paneMap.dispose());
  const lights=new T.InstancedMesh(new T.PlaneGeometry(1.18,2.8),glaze,26);
  const leaf=new T.Object3D();
  for(let j=-6;j<=6;j++){
    const a=j*.226,glass=[0x344954,0x3e5966,0x526d77][(j+6)%3];
    band(a,11.94,1.95,2.66,3.94,.26,frame);
    for(const side of [-1,1]){
      const b=a+side*.054;
      const [u,v]=circle(b,12.155);
      leaf.position.set(u,1.51,v);leaf.rotation.y=Math.PI-b;leaf.updateMatrix();
      lights.setMatrixAt(2*(j+6)+(side>0?1:0),leaf.matrix);
      band(b,12.08,1.51,1.19,2.8,.082,glass);
      band(b,12.12,3.42,1.19,.79,.074,0x789097);
      band(b,12.16,.26,1.19,.38,.073,trim);
      if(Math.abs(j)%4===0||Math.abs(j)===1){
        band(b,12.18,.56,1.21,.92,.11,stone);
        band(b,12.26,1.04,1.2,.1,.25,pier);
      }else if(!coarse){
        band(b,12.17,1.14,1.18,.062,.046,steel);
        band(b-side*.032,12.23,1.29,.049,.52,.057,steel);
      }
    }
    band(a+.113,11.98,2.09,.23,4.2,.43,pier);
  }
  root.add(lights);
  const arc=(x,r,a)=>[x+r*Math.sin(a),-r*Math.cos(a)];
  const hood=[],count=64,da=2.41/count;
  for(let j=0;j<=count;j++)hood.push(arc(1.6,21.7,-1.02+j*da));
  for(let j=count;j>=0;j--)hood.push(arc(0,11.65,-1.02+j*da));
  rings.push(hood.map(p=>at(...p)));
  for(let j=0;j<count;j++){
    const a=-1.02+(j+.5)*da,[x,z]=arc(1.6,21.7,a);
    const r=10.7+1.6*Math.sin(a),u=Math.sin(a),v=Math.cos(a);
    slab(x-u*r/2,4.32,z+v*r/2,.846,.48,r,steel,-a);
    slab(x,4.18,z,.852,.46,.23,0xabbcc1,-a);
    slab(x+.06*u,4.48,z-.06*v,.86,.11,.2,0xe2e7e5,-a);
    if(!coarse)slab(x-u*r/2,4.59,z+v*r/2,.057,.074,r,0x8f9ea0,-a);
    if(j%8===0||j===63){
      const [p,q]=arc(1.6,20.06,a);
      slab(p,1.95,q,.43,4.38,.48,pier,-a);
      slab(p,.22,q,.6,.52,.64,trim,-a);
      slab(p,3.95,q,.72,.25,.76,stone,-a);
      block(p,q,.6,.64,-a,-1,4.5);
    }
    if(j%4===0){
      const [p,q]=arc(1.6,16,a);
      slab(p,4.045,q,.36,.085,1.12,0xfff4cc,-a);
      const [bx,bz]=arc(1.6,16.4,a+da*1.5);
      block(bx,bz,3.37,10.6,-a-da*1.5,4.08,4.6);
    }
  }
  const panel=document.createElement('canvas');panel.width=768;panel.height=128;
  const pen=panel.getContext('2d');pen.fillStyle='#334950';pen.fillRect(0,0,768,128);
  pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle='#f5eee1';
  pen.font='bold 86px sans-serif';pen.fillText('모 란 봉 역',384,65);
  const map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const mat=new T.MeshBasicMaterial({map});mat.addEventListener('dispose',()=>map.dispose());
  const sign=new T.Mesh(new T.PlaneGeometry(4.92,.82),mat);
  sign.rotation.y=Math.PI;sign.position.set(1.6,3.56,-20.86);root.add(sign);
  slab(1.6,3.56,-20.77,5.04,.92,.15,frame);
  for(const x of [.12,3.08])slab(x,3.99,-20.76,.06,.5,.065,frame);
  // Dark paved gathering area between the station and the park path.
  slab(1,-.07,-9,60,.22,39,0x837f77);
  for(let i=-4;i<=4;i++)slab(1+i*6.4,.043,-9,.025,.007,39,0x696661);
  for(let i=-3;i<=3;i++)slab(1,.043,-9+i*6.1,60,.007,.025,0x696661);
  const inst=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
  const o=new T.Object3D(),t=new T.Color();
  parts.forEach(([x,y,z,w,h,d,color,a],i)=>{
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=a;o.updateMatrix();
    inst.setMatrixAt(i,o.matrix);inst.setColorAt(i,t.setHex(color));
  });
  inst.castShadow=shell.castShadow=!coarse;inst.receiveShadow=shell.receiveShadow=true;
  root.add(inst);
  return {root,rings,blocks};
}

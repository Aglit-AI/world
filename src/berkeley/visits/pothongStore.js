// 보통강백화점. POI 76738148851 in the tapered riverside block, not
// the parallel building behind it. OFM 14/13914/6260, outline 131619500.
// Stepped entry and store name after Reuters, 11 October 2015. Roof bands
// from overhead imagery. Door placement and secondary elevations estimated.
const yaw=43.46*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw);
const world=([x,z])=>[-1492.78+c*x+s*z,552.97-s*x+c*z];
export const anchor=world([46,13.5]);
const outline=[[0,0],[84.3,0],[84.02,29.9],[83.87,31.34],[83.28,32.37],
  [82.44,33.13],[81.39,33.54],[80.4,33.6],[1.22,19],[.26,18.04],[0,16.4]];
export const rings=[outline.map(world)];
function inside(e,n,pad){
  const u=e+1492.78,v=n-552.97,x=c*u-s*v,z=s*u+c*v;
  return x>=-pad&&x<=84.4+pad&&z>=-pad&&z<=18.8+.185*x+pad;
}
export const covers=(e,n)=>inside(e,n,.5)||Math.hypot(e+1486.72,n-562.88)<4;
export function hardscape(e,n){
  if(inside(e,n,3.7))return true;
  const u=e+1492.78,v=n-552.97,x=c*u-s*v,z=s*u+c*v;
  return x>=-17&&x<=.1&&z>=-5&&z<=19+.2*x;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],masonry=[],glass=[];
  root.name='Pothonggang Department Store';
  root.position.set(-1492.78,0,552.97);root.rotation.y=yaw;
  const box=(x,y,z,w,h,d,col,a=0,bin=masonry)=>bin.push([x,y,z,w,h,d,col,a]);
  const hit=(x,z,w,d,lo,hi,a=0)=>blocks.push([...world([x,z]),w,d,yaw+a,lo,hi]);
  const ivory=0xe5e5dd,joint=0xc2c4bd,stone=0x999993,white=0xf1f0e7,
    steel=0x858e91,pane=0x365563,trim=0xb3bdba,dark=0x455358;
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
  function mass(lo,hi,col){
    const slab=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:hi-lo,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:col}));
    slab.rotation.x=-Math.PI/2;slab.position.y=lo;
    slab.receiveShadow=true;slab.castShadow=!coarse;root.add(slab);
  }
  mass(-2.6,1.36,stone);mass(1.36,14.68,ivory);mass(14.68,14.92,0xabafb0);
  hit(42.1,9.4,84.2,18.8,-Infinity,15);
  hit(42,17.38,78.8,17.7,-Infinity,15,-Math.atan(.1844));
  hit(80.4,24.7,6.45,15.6,-Infinity,15);
  // An edge's local positive Z points out toward the street.
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length],
      w=Math.hypot(u-x,v-z),a=Math.atan2(v-z,x-u);
    const field=(t,y,l,h,depth,offset,col,bag)=>box(
      (x+u)/2+Math.cos(a)*t+Math.sin(a)*offset,y,
      (z+v)/2-Math.sin(a)*t+Math.cos(a)*offset,l,h,depth,col,a,bag);
    field(0,14.86,w+.05,.36,.34,.036,white);
    field(0,14.6,w+.06,.11,.26,.06,steel);
    field(0,1.33,w+.01,.15,.15,.04,trim);
    if(i===10)continue;
    for(const y of [5.52,9.74,13.99]){
      field(0,y,w+.04,.26,.19,.05,joint);
      field(0,y+.14,w+.04,.08,.29,.076,white);
    }
    if(!coarse)for(let j=1;j<w/1.22;j++)
      field(j*1.22-w/2,8,.016,13,.03,.004,joint);
    if(w<5)continue;
    const rear=i===0,count=Math.round(w/(rear?5.6:4.45)),pitch=w/count;
    for(let j=0;j<count;j++){
      const t=(j+.5)*pitch-w/2;
      for(let k=0;k<3;k++){
        if(rear&&(j%5===0||j%5===4)||!rear&&k>0&&(j===0||j===count-1))continue;
        const y=3.33+k*4.24,W=pitch*(rear?.53:k?.76:.88),H=rear?1.73:k?2.13:3.21;
        field(t,y,W+.29,H+.32,.14,.08,trim);
        field(t,y,W+.15,H+.16,.07,.164,dark);
        field(t,y,W,H,.055,.218,(j+k)%4?pane:0x426472,glass);
        field(t,y-H/2-.12,W+.43,.14,.46,.135,white);
        if(!coarse){
          for(const part of [-.17,.17])field(t+W*part,y,.08,H,.08,.274,trim);
          field(t,y+H*.24,W,.072,.08,.274,trim);
          field(t,y+H/2+.16,W+.44,.09,.39,.159,steel);
        }
      }
    }
  }
  // Ten continuous shallow roof strips and three service boxes behind them.
  for(let i=0;i<10;i++){
    const x=4.4+8.32*i,L=16+.184*x;
    box(x,15.01,1.2+L/2,2.45,.18,L,0x939c9f);
    box(x,15.12,1.2+L/2,2.13,.07,L-.14,0xc4c8c7);
    if(!coarse)for(let j=2;j<L;j+=2.3)box(x,15.16,j+1,2.14,.042,.071,steel);
  }
  for(const [x,w,h,d] of [[13,5.1,1.9,4],[31,9.6,2.7,5.2],[62,5.4,2.1,4.3]]){
    box(x,15+h/2,1+d/2,w,h,d,ivory);
    box(x,15+h,1+d/2,w+.28,.19,d+.28,white);
    box(x,15+h*.5,1.03+d,w*.65,h*.52,.1,dark);
    if(!coarse)for(let k=-2;k<=2;k++)box(x,15+h*.5+k*.15,1.12+d,w*.66,.055,.12,trim);
    hit(x,1+d/2,w,d,14.9,15+h);
  }
  // West end. The 2015 view shows a broad stair, three paired entrances,
  // pale ceramic cladding and a projecting fascia with individual letters.
  const mid=8.58;
  for(let i=0;i<7;i++){
    const h=(7-i)*.157;
    box(-1.59-.36*i,h/2-.14,mid,.37,h+.28,13.74,stone);
    box(-1.64-.36*i,h,mid,.36,.046,13.8,0xcbc7bd);
  }
  box(-.71,.4,mid,1.44,1.4,13.8,joint);
  hit(-1.96,mid,3.92,13.8,-Infinity,1.11);
  for(const z of [mid-6.98,mid+6.98]){
    for(let i=0;i<7;i++)box(-1.58-.36*i,.46+(7-i)*.078,z,.365,.94+(7-i)*.157,.39,ivory);
    box(-.71,1,z,1.46,2,.4,white);
  }
  box(-.19,2.99,mid,.41,3.8,12.9,0x374449);
  for(let j=-1;j<=1;j++){
    const z=mid+4.02*j;
    box(-.43,3.01,z,.17,3.79,3.93,trim);
    for(const side of [-1,1]){
      const Z=z+side*.83;
      box(-.54,2.57,Z,.11,2.91,1.59,steel);
      box(-.62,2.61,Z,.065,2.58,1.43,0x253d48,0,glass);
      box(-.68,1.37,Z,.06,.27,1.5,trim);
      box(-.7,2.33,z+side*.19,.09,.66,.053,white);
      box(-.55,4.41,Z,.08,.62,1.6,pane,0,glass);
    }
  }
  for(const z of [mid-6.27,mid-2.02,mid+2.02,mid+6.27]){
    box(-.66,3,z,.87,3.96,.53,ivory);
    box(-.73,1.45,z,.83,.69,.63,stone);
  }
  box(-.87,5.78,mid,1.85,1.86,15.03,ivory);
  box(-.88,4.83,mid,1.88,.15,15.08,joint);
  box(-.88,6.74,mid,1.93,.11,15.17,white);
  for(let k=0;k<5;k++)box(-.94,4.744,mid+(k-2)*2.8,.37,.05,.37,0xfff3d3);
  for(let j=0;j<3;j++){
    const z=mid+(j-1)*4.49;
    box(-.041,10.18,z,.09,4.62,3.68,joint);
    box(-.1,10.21,z,.11,4.38,3.43,pane,0,glass);
    for(let k=-1;k<=1;k++)box(-.2,10.21,z+k*.854,.14,4.43,.073,trim);
    for(let k=-1;k<=1;k++)box(-.2,10.21+k*1.11,z,.14,.084,3.46,trim);
  }
  if(!coarse){
    for(let i=1;i<25;i++)box(-1.799,5.79,mid-7.5+i*.6,.016,1.86,.014,joint);
    for(let i=1;i<=2;i++)box(-1.799,4.85+i*.62,mid,.016,.016,15,joint);
    for(let i=1;i<28;i++)box(-.008,8,i*.58,.02,13,.015,joint);
    for(let i=0;i<23;i++)box(-.008,1.55+i*.58,8.25,.02,.017,16.46,joint);
  }
  // The documented store name only. Draw raised strokes in the YZ plane,
  // so nearby devices need neither font downloads nor Hangul font fallback.
  const glyphs=[];
  for(let j=0;j<6;j++){
    const center=mid+(j-2.5)*1.71;
    function stroke(x,y,u,v){
      const dx=u-x,dy=v-y;
      glyphs.push([-1.893,5.79+(5-(y+v)/2)*.12,center+((x+u)/2-5)*.121,
        .142,.135,.121*Math.hypot(dx,dy)+.086,0x5d686b,Math.atan2(dy,dx)]);
    }
    function loop(x,y,w,h){
      const k=coarse?12:22,step=Math.PI*2/k;
      for(let i=0;i<k;i++)stroke(x+w*Math.cos(i*step),y+h*Math.sin(i*step),
        x+w*Math.cos((i+1)*step),y+h*Math.sin((i+1)*step));
    }
    const bieup=(x,y,w,h)=>{
      stroke(x,y,x,y+h);stroke(x+w,y,x+w,y+h);
      stroke(x,y+h/2,x+w,y+h/2);stroke(x,y+h,x+w,y+h);
    };
    if(j===0){ // 보
      bieup(1.8,.6,6.4,4.85);stroke(5,5.45,5,9);stroke(.7,9,9.3,9);
    }else if(j===1){ // 통
      stroke(1.7,.5,8.3,.5);stroke(1.7,.5,1.7,3.75);stroke(1.7,2.1,8,2.1);
      stroke(1.7,3.75,8.4,3.75);stroke(5,3.75,5,5.45);stroke(.6,5.45,9.4,5.45);
      loop(5,8.05,2.98,1.27);
    }else if(j===2){ // 강
      stroke(.7,1.1,5.03,1.1);stroke(5.03,1.1,5,3);stroke(5,3,3.9,4.52);
      stroke(3.9,4.52,1.1,5.49);stroke(7.42,.47,7.42,5.78);stroke(7.42,2.88,9.52,2.88);
      loop(5,7.97,2.89,1.53);
    }else if(j===3){ // 백
      bieup(.62,.69,3.43,4.66);stroke(6.33,.57,6.33,5.63);stroke(6.33,3,8.92,3);
      stroke(8.92,.45,8.92,5.73);stroke(2.11,7.09,8.92,7.09);stroke(8.92,7.09,8.92,9.75);
    }else if(j===4){ // 화
      stroke(2.23,.6,4.52,.6);stroke(.62,2.12,6.03,2.12);loop(3.35,4.52,2,1.59);
      stroke(3.35,6.1,3.35,8.34);stroke(.37,8.48,6.35,8.07);
      stroke(7.64,.57,7.64,9.63);stroke(7.64,4.95,9.68,4.95);
    }else{ // 점
      stroke(.76,1.06,5.71,1.06);stroke(3.32,1.06,3.32,2.46);
      stroke(3.32,2.46,.61,5.36);stroke(3.32,2.46,5.84,5.05);
      stroke(5.81,3,8.47,3);stroke(8.47,.43,8.47,5.68);
      stroke(2.05,6.84,8.47,6.84);stroke(2.05,6.84,2.05,9.48);
      stroke(2.05,9.48,8.47,9.48);stroke(8.47,6.84,8.47,9.48);
    }
  }
  function batch(items,reflect){
    const g=new T.BoxGeometry(),mat=new T.MeshPhongMaterial({
      shininess:reflect?65:10,specular:reflect?0x628791:0x121315});
    const mesh=new T.InstancedMesh(g,mat,items.length);
    const m=new T.Matrix4(),color=new T.Color(),size=new T.Vector3();
    items.forEach(([x,y,z,w,h,d,col,a],i)=>{
      mesh.setMatrixAt(i,(items===glyphs?m.makeRotationX(a):m.makeRotationY(a)).scale(size.set(w,h,d)).setPosition(x,y,z));
      mesh.setColorAt(i,color.setHex(col));
    });
    mesh.receiveShadow=true;mesh.castShadow=!reflect&&!coarse;root.add(mesh);
  }
  batch(masonry,false);batch(glass,true);batch(glyphs,true);
  return {root,blocks,rings};
}

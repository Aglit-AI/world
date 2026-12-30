// Rungna People's Pleasure Ground, lower plaza. OFM 14/13915/6259.
// 75047256081/061/071/041, 540395240, 24560220. Aerial pad centres,
// Korea 2012 no.10 p18 and 2019 no.9 p24. Heights, ride assignments,
// movement, stall finishes and staff rooms are interpretations.
import {theatrePlanting as plant} from './theatrePlanting.js';
export const anchor=[1119,-881];
const yaw=-Math.atan2(.6,.8),pi=Math.PI,tau=2*pi;
const at=(x,z)=>[1119+.8*x-.6*z,-881+.6*x+.8*z];
const local=(e,n)=>[.8*(e-1119)+.6*(n+881),.8*(n+881)-.6*(e-1119)];
export function covers(e,n){
  const [x,z]=local(e,n);
  return x>59&&x<71&&z> -19&&z<22||
    Math.abs(x+4.5)<3.4&&Math.abs(z-17.2)<3||
    Math.abs(x-37.2)<3.8&&Math.abs(z+37)<4||
    Math.abs(x+2.4)<4&&Math.abs(z+45)<3||
    Math.abs(x-55.6)<3&&Math.abs(z-34.2)<3;
}
export function hardscape(e,n){
  if(e<1020||e>1250||n< -983||n> -768)return false;
  const [x,z]=local(e,n);
  return x>=-22&&x<81&&z>=-58&&z<=66||x>=81&&x<91&&Math.abs(z-2)<5||x>=-49&&x<0&&z>=37&&z<51;
}
// The road is lower than the entrance. Sample the real slope so the
// final paving courses meet the mapped sidewalk without a raised edge.
export const probes=[anchor,at(72,2),at(82,2),at(89,2)];
export function garden(T,ground){
  const group=new T.Group(),pos=[],rgb=[],color=new T.Color();
  for(let i=70;i<90;i++)for(let j=-2;j<6;j++){
    color.setHex(j===-2||j===5?0xab816d:(i+j)%2?0xd3c8ad:0xd8cbb3);
    for(const [x,z] of [[i,j],[i,j+1],[i+1,j],[i+1,j],[i,j+1],[i+1,j+1]]){
      const [e,n]=at(x,z);
      pos.push(e,ground(e,n)+.112,n);rgb.push(color.r,color.g,color.b);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  group.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})));
  return group;
}
export function build(T,coarse){
  const publicEntrances=[],rings=[];
  function threshold(u,v,angle){
    const [x,z]=at(u,v);
    publicEntrances.push({x,z,normal:yaw+angle});
  }
  function outline(l,t,r,b){
    rings.push([at(l,t),at(r,t),at(r,b),at(l,b)]);
  }
  const root=new T.Group(),blocks=[],V=T.Vector3,rooms=[],doors=[],features=[],furniture=[];
  root.name='Rungra · Lower amusement plaza';
  root.position.set(1119,0,-881);root.rotation.y=yaw;
  const pale=0xf5eee0,navy=0x295781,blue=0x218ac0,gold=0xffb829,red=0xd53237,rose=0xcf3979,
    steel=0x8d9b9b,ink=0x343d46,cream=0xdbcbaa,tile=0xc1b49e,clay=0xae7960,green=0x36805a;
  const solid=(x,z,w,d,h,a=0,lo=-.12)=>blocks.push([...at(x,z),w,d,yaw+a,lo,h]);
  const obj=new T.Object3D(),color=new T.Color();
  const batches=[],bulbs=[];
  let batch;
  function group(x=0,y=0,z=0,motion){
    batch={x,y,z,motion,boxes:[],round:[],orb:[]};batches.push(batch);
  }
  const box=(x,y,z,w,h,d,col,a=0,roll=0)=>{
    if(col===0xfff2c5||col===0xfff0bd){bulbs.push([x,y,z,w,h,d]);return}
    obj.rotation.set(0,a,roll,'YXZ');
    batch.boxes.push([x,y,z,w,h,d,col,obj.quaternion.clone()]);
  };
  const disk=(x,y,z,r,h,col)=>batch.round.push([x,y,z,r,h,r,col]);
  const oval=(x,y,z,w,h,d,col,a=0)=>{
    obj.rotation.set(0,a,0);
    batch.orb.push([x,y,z,w,h,d,col,obj.quaternion.clone()]);
  };
  function bar(p,q,r,col){
    const a=new V(...p),b=new V(...q),v=b.clone().sub(a),l=v.length();
    if(l<.0001)return;
    batch.round.push([...a.lerp(b,.5).toArray(),r,l,r,col,new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize())]);
  }
  const radial=(a,r,y,u=0)=>[r*Math.sin(a)+u*Math.cos(a),y,r*Math.cos(a)-u*Math.sin(a)];
  const pad=(x,z,w,d,h,col)=>{box(x,h-.2,z,w,.4,d,col);solid(x,z,w,d,h)};
  const wall=(x,z,w,d,h,col)=>{box(x,h/2,z,w,h,d,col);solid(x,z,w,d,h)};
  group();
  // Continuous stone paving to the old garden walk and east road.
  pad(22,4,82,122,.105,tile);
  pad(-33.5,45.5,30,6,.13,cream);
  pad(65.75,2,9.5,8,.142,cream);
  pad(-8,-56,24,11,.119,tile);
  pad(26.8,-13,6,32,.137,cream);
  pad(4,-25.8,46,5.8,.131,cream);
  pad(44,2,34,6,.152,cream);
  function band(x,z,w,d,col,y=.125){
    for(const f of [-1,1]){
      box(x,y,z+f*d/2,w,.014,.23,col);
      box(x+f*w/2,y,z,.23,.014,d,col);
    }
  }
  band(0,0,37,37,clay);band(0,0,34,34,cream);
  for(const z of [-10,14])for(const x of [32,43,54]){
    band(x,z,6.2,6.2,clay);band(x,z,4.6,4.6,cream);
    if(x<54)for(const f of [-1,1]){
      const u=x+3.1*f;
      box(u,.56,z,.49,.14,2.3,0x875b40);
      for(const k of [-1,1])box(u,.33,z+k*.87,.45,.45,.12,steel);
      solid(u,z,.5,2.3,.65);
    }
  }
  for(let x=-13;x<24;x+=10)band(x,-33,6.6,6.6,clay);
  for(const x of [-6,8,22,36,50])band(x,55,6.3,6.3,clay);
  for(const x of [-16,58])for(const z of [-53,-21,23,59]){
    disk(x,.39,z,.32,.62,cream);disk(x,5.4,z,.096,10.5,steel);solid(x,z,.59,.59,9);
    for(const f of [-1,1]){
      bar([x,9.6,z],[x+f*.76,10.49,z],.071,steel);
      box(x+f*.76,10.56,z,1.12,.33,.63,navy);
      box(x+f*.76,10.39,z,1,.08,.54,0xfff2c5);
    }
  }
  plant(T,root,coarse,(tree,bush,rand)=>{
    for(let i=0;i<20;i++){
      const x=-23-5*(i%2),z=-30+i*3.35;
      tree(x,-.15,z,6+rand()*5,i%3!==0);bush(x+1,0,z,.89+rand());
    }
    for(const x of [64,70])for(const z of [-49,-42,-35,-28,30,37,44,51,58]){
      tree(x,-.18,z,6.8+rand()*3.2,x===70);
      bush(x+1,0,z,1.25);
    }
  });
  // Circular loading decks, tubular white rails and inset gate posts.
  function fence(x,z,r,accent){
    disk(x,.159,z,r,.09,0xe0d7c4);disk(x,.212,z,r-.78,.04,0xaa9991);
    const count=coarse?28:48;
    for(let i=0;i<count;i++){
      const a=i*tau/count,b=(i+1)*tau/count,m=(a+b)/2;
      const p=(t,h)=>[x+r*Math.sin(t),h,z+r*Math.cos(t)];
      disk(...p(a,.81),.055,1.28,pale);
      for(const y of [.43,1.32])bar(p(a,y),p(b,y),.048,pale);
      if(!coarse)for(let j=1;j<4;j++)bar(p(a+(b-a)*j/4,.42),p(a+(b-a)*j/4,1.32),.024,steel);
      solid(x+r*Math.sin(m),z+r*Math.cos(m),2*r*Math.sin(pi/count)+.06,.16,1.34,m);
      if(i%4===0)disk(...p(a,1.51),.088,.1,accent);
    }
  }
  fence(0,0,14.6,red);
  fence(9.7,34.1,8.6,gold);
  fence(45,37,9.25,red);
  fence(48,-36,9.55,rose);
  // Tower observed with twelve suspended positions and striped mast.
  disk(0,.48,0,4,.55,navy);
  for(let i=0;i<20;i++){
    const y=1.6+i*1.92;
    disk(0,y,0,.87,1.928,i%4===0?gold:i%2?red:pale);
    disk(0,y+.93,0,.91,.07,steel);
    for(let j=0;j<4;j++){
      const a=j*pi/2;
      bar(radial(a,.91,y-.96),radial(a,.91,y+.96),.043,pale);
    }
  }
  disk(0,39.2,0,1.24,.65,red);oval(0,39.97,0,.74,.74,.74,gold);
  for(const f of [-1,1])for(let i=0;i<70;i++){
    const u=.19*f;
    bar([u,1+.52*i,-.97],[u,1.52+.52*i,-.97],.021,steel);
    if(f===1&&!coarse)bar([-u,1+.52*i,-.97],[u,1+.52*i,-.97],.022,steel);
  }
  const lift=(m,t)=>{
    const phase=t*.161,high=(1-Math.cos(phase))*.5;
    m.position.y=9.1+26.4*high;
    m.rotation.y=-phase*2.7+1.99*Math.sin(phase);
  };
  group(0,9,0,lift);
  disk(0,0,0,1.86,1.53,pale);disk(0,.62,0,2.11,.44,red);
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    for(const f of [-1,1]){
      bar(radial(a,1.5,.5,.76*f),radial(a,7,-.1,.19*f),.092,pale);
      bar(radial(a,1.64,-.62,.75*f),radial(a,7,-.1,.19*f),.063,red);
    }
    if(!coarse)for(let j=1;j<6;j++)oval(...radial(a,1+j,.45-j*.09),.09,.09,.09,gold);
  }
  // Each chain leans outward as the mast carriage accelerates. The seat
  // pivots about the outer arm. The restraint follows the bench.
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    group(0,0,0,(m,t)=>{
      lift(m,t);
      const angle=.16+.59*(1-Math.cos(t*.161))*.5;
      const rot=m.rotation.y+a;
      m.position.x=7*Math.sin(rot);m.position.z=7*Math.cos(rot);
      m.rotation.set(-angle,rot,0,'YXZ');
    });
    for(const f of [-1,1]){
      bar([.12*f,0,0],[.88*f,-6.61,0],.023,steel);
      bar([.88*f,-6.61,0],[.88*f,-7.28,.28],.036,pale);
      box(.432*f,-7.3,0,.82,.16,.67,i%2?blue:red);
      box(.432*f,-6.98,-.29,.81,.72,.13,i%2?blue:red);
    }
    bar([-.9,-6.84,.26],[.9,-6.84,.26],.047,ink);
  }
  function chair(x,y,z,a,col){
    box(x,y,z,.54,.13,.56,col,a);
    box(x-.25*Math.sin(a),y+.34,z-.25*Math.cos(a),.53,.79,.14,col,a);
    if(!coarse)for(const f of [-1,1]){
      const p=(v,h)=>[x+v*Math.sin(a)+f*.19*Math.cos(a),y+h,z+v*Math.cos(a)-f*.19*Math.sin(a)];
      bar(p(-.21,.65),p(.22,.54),.048,ink);bar(p(.22,.54),p(.24,.13),.044,ink);
    }
  }
  // Pink articulated wheel at the south-west pad.
  group(9.7,0,34.1);
  for(const f of [-1,1]){
    for(const k of [-1,1])bar([f*3,.2,k*3.4],[f*1.65,7,0],.22,rose);
    oval(f*1.65,7,0,.55,.56,.56,gold);
  }
  group(9.7,7,34.1,(m,t)=>m.rotation.x=.99*Math.sin(.68*t));
  bar([0,0,0],[0,-4.72,0],.29,rose);
  bar([-2,0,0],[2,0,0],.25,gold);
  disk(0,-4.75,0,1.52,.61,rose);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    chair(...radial(a,1.58,-4.77),a,i%2?gold:rose);
  }
  // Four crossed arms and two-place pods in the northeast corner.
  group(48,0,-36);
  disk(0,1.76,0,.88,3.28,navy);
  group(48,3.23,-36,(m,t)=>m.rotation.y=t*.39);
  oval(0,.4,0,1.16,1.28,1.16,rose);
  for(let i=0;i<4;i++){
    const a=i*pi/2;
    for(const f of [-1,1]){
      bar(radial(a,.31,.1,.51*f),radial(a,5.34,.52),.17,i%2?gold:rose);
      chair(...radial(a,5.37,.52,.35*f),a,blue);
    }
    oval(...radial(a,5.44,.38),1.02,.51,1.13,pale,a);
    oval(...radial(a,6.17,.6),.47,.41,.6,red,a);
    box(...radial(a,5.38,.91),2.52,.13,.54,gold,a);
  }
  // Six radial aircraft, 2012 Korea p18. Body, propeller, tips and tails.
  group(45,0,37);
  disk(0,1,0,2.32,1.61,blue);
  group(45,2.75,37,(m,t)=>m.rotation.y=-.36*t);
  disk(0,.08,0,1.2,2.05,red);oval(0,1.14,0,1.16,.73,1.16,pale);
  for(let i=0;i<6;i++){
    const a=i*pi/3,b=a-pi/2,col=i%2?red:blue;
    const p=(x,y,z)=>radial(a,5.8+x,y,-z);
    bar(radial(a,.68,-.32),p(-.38,.38,0),.21,navy);
    bar(radial(a,.82,.85),p(-.38,.38,0),.084,pale);
    oval(...p(0,.37,0),.74,.59,1.79,col,b);
    box(...p(0,.38,.2),4.4,.14,.97,pale,b);
    for(const f of [-1,1]){
      box(...p(f*2.08,.39,.2),.37,.18,1.03,col,b);
      chair(...p(.33*f,.85,.04),b,ink);
    }
    box(...p(0,.89,-1.37),.11,.98,.61,col,b);
    box(...p(0,.64,-1.47),1.67,.088,.5,pale,b);
    bar(p(0,-.36,1.83),p(0,1.19,1.83),.081,gold);
    oval(...p(0,.41,1.91),.2,.2,.25,red,b);
  }
  // Parallel supports and suspended row on the elongated northern base.
  group();
  pad(9,-44,24,9,.217,cream);
  for(const f of [-1,1]){
    for(const k of [-1,1])bar([9+f*8.3,.2,-44+3.33*k],[9+f*8.3,9.2,-44],.31,blue);
    oval(9+f*8.3,9.21,-44,.82,.85,.85,gold);
  }
  for(const f of [-1,1]){
    wall(9+11.6*f,-44,.09,16,1.22,pale);
    for(const h of [.45,1.19])box(9,h,-44+8*f,23.2,.062,.075,pale);
    solid(9,-44+8*f,23.2,.09,1.2);
    for(let i=-11;i<=11;i++)disk(9+i,.68,-44+8*f,.052,1.13,steel);
  }
  group(9,9.2,-44,(m,t)=>m.rotation.x=.84*Math.sin(t*.57));
  for(const f of [-1,1]){
    bar([f*7.6,0,0],[f*7.6,-6.06,0],.39,gold);
    bar([f*7.6,0,0],[f*7.6,3.45,0],.39,gold);
    box(f*7.6,3.56,0,1.12,1.56,1.21,blue);
    bar([f*7.6,0,0],[f*8.48,0,0],.32,steel);
  }
  bar([-7.7,-6.06,0],[7.7,-6.06,0],.44,gold);
  for(let j=0;j<20;j++)chair((j-9.5)*.698,-6.86,.36,0,navy);
  group();
  // The long east outline straddles the through path. Keep its central
  // opening level with the plaza, and provide an entrance to each room.
  function booth(name,x,z,w,d,f,office=false){
    const front=x-f*w/2,rear=x+f*w/2;
    outline(x-w/2,z-d/2,x+w/2,z+d/2);threshold(front,z,-f*Math.PI/2);
    rooms.push({name,kind:'room',x:x-w/2,z:z-d/2,w,d});
    doors.push([front,z,0,2.1]);
    features.push({id:'door'+rooms.length,kind:'exit',name:'Plaza',x:front,z,outdoors:true,to:[]});
    pad(x,z,w,d,.206,cream);wall(rear,z,.16,d,3.27,pale);
    for(const k of [-1,1]){
      wall(x,z+k*d/2,w,.16,3.27,pale);
      const v=z+k*(d+2.1)/4,b=(d-2.1)/2;
      wall(front,v,.16,b,1,blue);box(front,1.78,v,.095,1.61,b,0x578398);
      solid(front,v,.16,b,3.25);
      for(const j of [-1,0,1])box(front,1.77,v+j*b*.485,.18,1.56,.068,pale);
      box(front,2.31,v,.18,.071,b,pale);
      box(x,3.04,z+k*d*.24,1.24,.11,.32,0xfff0bd);
    }
    box(front,2.91,z,.18,.68,d,pale);
    box(x,3.37,z,w+.57,.31,d+.25,navy);
    box(x,3.58,z,w+.41,.139,d+.18,0x8aabae);
    solid(x,z,w,d,3.58,0,3.21);
    // Roadside counter glazing and shorter sight windows facing the rides.
    const east=x===65,count=east?3:2,spacing=(d-.66)/count;
    box(rear+f*.092,.54,z,.07,.85,d,navy);
    box(rear+f*.117,1.01,z,.16,.105,d,cream);
    for(let i=0;i<count;i++){
      const v=z+(i-(count-1)/2)*spacing;
      box(rear+f*.115,1.82,v,.084,1.47,spacing-.17,0x386581);
      box(rear+f*.167,1.85,v,.043,1.29,spacing-.31,0x729fb1);
      box(rear+f*.196,2.21,v,.062,.061,spacing-.19,pale);
      box(rear+f*.208,1.85,v,.057,1.39,.055,pale);
      if(east&&!office){
        box(rear+.234,1.37,v,.067,.39,.68,ink);
        box(rear+.329,1.13,v,.51,.088,spacing-.04,steel);
      }
    }
    for(const h of [2.66,3.09])box(rear+f*.11,h,z,.14,.084,d,blue);
    if(east){
      box(rear+.55,2.73,z,1.22,.16,d,navy);
      for(let j=0;j<14;j++)box(rear+.56,2.84,z+d*((j+.5)/14-.5),1.21,.085,d/14,j%2?pale:blue);
      for(const k of [-1,1])bar([rear+.14,2.14,z+k*d*.446],[rear+.96,2.71,z+k*d*.446],.046,steel);
    }
    for(const k of [-1,1]){
      const v=z+k*(d/2+.091);
      box(x,.55,v,w,.86,.052,navy);
      box(x,2.62,v,w,.093,.064,blue);
      if(east&&Math.abs(z)<10&&z*k<0){
        for(let j=-1;j<=1;j++){
          box(x+j*1.86,1.82,v,1.57,1.29,.087,navy);
          box(x+j*1.86,1.82,v+k*.056,1.41,1.15,.042,0x70a5b8);
          box(x+j*1.86,2.06,v+k*.094,1.42,.054,.042,pale);
        }
      }
    }
    const u=rear-1.05*f;
    wall(u,z,.88,d*.72,1.03,office?steel:clay);
    furniture.push([u-.44,z-d*.36,.88,d*.72]);
    for(const k of [-1,1]){
      box(u,1.19,z+k*d*.209,.54,.31,.42,office?ink:gold);
      box(u-f*.285,1.21,z+k*d*.209,.04,.24,.31,office?blue:pale);
    }
    if(office){
      box(u-f*1.04,.6,z+1,.61,.15,.58,blue);
      disk(u-f*1.04,.41,z+1,.12,.45,steel);
      solid(u-f*1.04,z+1,.61,.58,.71);
    }
  }
  booth('Tickets',65,-4.9,7.4,7.5,1);
  booth('Staff room',65,-12.8,7.4,8,1,true);
  booth('Information',65,9.05,7.4,7.5,1);
  booth('Supplies',65,16.5,7.4,7.3,1,true);
  booth('Swing controls',-4.6,17.38,4.65,4.05,1,true);
  booth('Flight controls',56.8,34.2,3.84,4.15,-1,true);
  booth('Pendulum controls',-4.78,-45,4.02,4.14,1,true);
  booth('Ride office',35.42,-37,4.52,5.84,1,true);
  box(65,4.07,2.05,8.05,.5,9.12,pale);
  for(const f of [-1,1]){
    box(65+f*4.03,4.11,2.05,.21,.62,9.18,red);
    for(const z of [-1.61,5.71])disk(65+f*3.4,2.08,z,.18,4.03,gold);
  }
  if(!coarse&&typeof document!=='undefined'){
    function board(text,u,v,angle,w,h,y){
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=112;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle=text==='릉라유희장'?'#9e2831':'#1c527d';ctx.fillRect(0,0,768,112);
      ctx.font='bold 85px "Apple SD Gothic Neo",sans-serif';ctx.textAlign='center';
      ctx.fillStyle='#ffefba';ctx.fillText(text,384,86,709);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const mat=new T.MeshBasicMaterial({map});mat.addEventListener('dispose',()=>map.dispose());
      const label=new T.Mesh(new T.PlaneGeometry(w,h),mat);
      label.position.set(u,y,v);label.rotation.y=angle;root.add(label);
    }
    for(const f of [-1,1])board('릉라유희장',65+4.15*f,2.05,f*pi/2,7.81,1.12,4.29);
    board('매표소',69.89,-4.9,pi/2,3.74,.68,3.09);
    board('안내소',69.89,9.05,pi/2,3.74,.68,3.09);
  }
  const lights=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xfff1cd}),bulbs.length);
  bulbs.forEach(([x,y,z,w,h,d],i)=>{
    obj.position.set(x,y,z);obj.rotation.set(0,0,0);obj.scale.set(w,h,d);
    obj.updateMatrix();lights.setMatrixAt(i,obj.matrix);
  });
  root.add(lights);
  const forms={boxes:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,coarse?8:16),
    orb:new T.SphereGeometry(1,coarse?8:14,coarse?6:10)};
  const mat=new T.MeshLambertMaterial();
  for(const {x,y,z,motion,...parts} of batches)for(const [kind,list] of Object.entries(parts)){
    if(!list.length)continue;
    const mesh=new T.InstancedMesh(forms[kind],mat,list.length);
    list.forEach(([u,v,w,a,b,d,col,q],i)=>{
      obj.position.set(u,v,w);obj.scale.set(a,b,d);
      if(q)obj.quaternion.copy(q);else obj.quaternion.identity();
      obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,color.setHex(col));
    });
    mesh.position.set(x,y,z);mesh.receiveShadow=true;mesh.castShadow=!coarse&&!motion;
    if(motion){
      motion(mesh,0);
      if(!coarse){
        mesh.frustumCulled=false;
        mesh.onBeforeRender=renderer=>{
          const frame=renderer.info.render.frame;
          if(root.userData.frame!==frame){
            root.userData.frame=frame;root.userData.t=performance.now()*.001;
          }
          motion(mesh,root.userData.t);mesh.updateMatrixWorld(true);
        };
      }
    }
    root.add(mesh);
  }
  const plans=[{id:'1',building:'rungra-rides',revision:2,estimated:true,trainingEligible:false,
    source:'https://www.bannedthought.net/Korea-DPRK/PictorialKorea/2019/PK2019-09-OCR.pdf#page=15',
    floorLabel:'Ride plaza',y:0,rooms,furniture,doors,features}];
  function mapAt(e,n,h){
    const [x,z]=local(e,n),room=rooms.find(r=>x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.d);
    if(!room||h<root.position.y-.4||h>root.position.y+3.25)return;
    return {name:'Rungra Amusement Park',plans,id:'1',x,z,planAngle:-yaw,room:room.name,orientation:'River to the right',obstacles:[]};
  }
  return {root,blocks,publicEntrances,mapAt,rings};
}

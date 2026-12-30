// DPRK–China Friendship Tower. 14/13915/6258. OSM 1072842733,
// 16057373 and 104308583. Jan Engelhardt, 27 July 2019, view with
// stairs. Front relief and stepped crown from Panoramio (8), Pyongyang.
// Flight division, plantings, masonry courses and panel relief estimated.
export const anchor=[257.9,-2090.6];
const yaw=Math.atan2(.6,.8);
const at=(x,z)=>[257.9+.8*x+.6*z,-2090.6-.6*x+.8*z];
export function hardscape(e,n){
  const dx=e-257.9,dz=n+2090.6,x=.8*dx-.6*dz,z=.6*dx+.8*dz;
  return Math.abs(x)<19&&z>=-19&&z<19||Math.abs(x)<9&&z>=-68&&z<-18;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[],items=[],green=[];
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const white=0xe3dfd1,pale=0xd1cfc4,trim=0xaca99f,base=0x9c9993;
  const box=(x,y,z,w,h,d,col)=>items.push([x,y,z,w,h,d,col]);
  const solid=(x,z,w,d,lo,hi)=>blocks.push([...at(x,z),w,d,yaw,lo,hi]);
  const metal=new T.MeshPhongMaterial({color:0xc19a49,emissive:0x70501b,specular:0xcab46e,shininess:40});
  function label(str,x,y,z,w,h){
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#ffda71';ctx.font='bold 200px "Noto Serif CJK KR","AppleMyungjo",serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,256,132,470);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshPhongMaterial({map,alphaTest:.4,specular:0x9f8755,emissive:0x956820,emissiveMap:map}));
    mesh.rotation.y=Math.PI;mesh.position.set(x,y,z);root.add(mesh);
  }
  // The pedestal is a single protected volume. No climb contacts on the frieze.
  solid(0,0,13.7,13.7,-1,30.4);
  rings.push([[-6.85,-6.85],[6.85,-6.85],[6.85,6.85],[-6.85,6.85]].map(([x,z])=>at(x,z)));
  for(const [y,h,d,col] of [[-.3,.8,14.3,base],[.5,.25,13.9,white],[.75,.32,13.2,trim],
    [1.07,4.1,12.48,pale],[5.17,.24,12.98,trim],[5.41,.4,13.52,white],
    [5.81,.31,13.8,pale],[6.12,.45,8.42,trim],[6.57,1.77,7.43,pale],
    [8.34,.33,8,white],[8.67,.42,8.48,trim],[9.09,.49,8.8,white],[9.58,.46,6.07,base]]){
    box(0,y+h/2,0,d,h,d,col);
  }
  for(const sign of [-1,1]){
    for(const x of [-5.94,-3.83,3.83,5.94])box(x,3.08,sign*6.3,.32,4.1,.27,white);
    for(const x of [-4.88,4.88]){
      box(x,3.1,sign*6.32,1.6,3.64,.18,trim);
      for(let j=0;j<11;j++)for(const d of [-1,1]){
        const a=j*.42+d*.21;
        green.push([x+d*(.32+.17*Math.cos(a)),1.57+j*.296,sign*6.46,.17,.29,.09,white]);
      }
    }
    for(const y of [1.35,4.91])box(0,y,sign*6.35,7.5,.13,.19,white);
    for(let j=0;j<6;j++){
      const x=-3.05+j*1.22;
      box(x,7.34,sign*3.8,.89,1.15,.18,white);
      box(sign*3.8,7.34,x,.18,1.15,.89,white);
    }
    box(sign*6.25,3.1,0,.2,3.64,11.15,trim);
    // Shallow stepped silhouettes along the two side panels.
    for(let j=0;j<18;j++){
      const z=-5.06+j*.595,h=1.17+.64*Math.sin(j*.72)**2;
      box(sign*6.4,1.54+h*.5,z,.29,h,.5,pale);
      green.push([sign*6.4,1.77+h,z,.16,.25,.226,pale]);
    }
  }
  box(0,2.24,6.35,2.33,3.7,.21,0x524d42);
  for(const side of [-1,1])box(.54*side,2.21,6.48,1,3.48,.11,0x786049);
  // Tapered dressed stone tower with a projecting three-course cap.
  for(let i=0;i<26;i++){
    const size=t=>5.22-1.72*t/26;
    const mesh=new T.Mesh(new T.CylinderGeometry(size(i+1)*Math.SQRT1_2,size(i)*Math.SQRT1_2,.65,4,1,false,Math.PI/4),
      new T.MeshLambertMaterial({color:[0xd8d7cf,0xdad8ce,0xd0cfc9,0xdedcd2][i%4]}));
    mesh.position.y=10.04+(i+.5)*.65;mesh.castShadow=true;root.add(mesh);
    const r=size(i)*.5;
    for(const side of [-1,1]){
      box(0,10.04+i*.65,side*r,r*2,.024,.016,trim);
      box(side*r,10.04+i*.65,0,.016,.024,r*2,trim);
    }
  }
  for(let j=0;j<3;j++)label('우의탑'[j],0,24.55-j*3.04,-2-j*.16,3.7,1.9);
  for(const [y,w,h,col] of [[27,4.06,.26,base],[27.29,4.57,.34,white],[27.57,3.84,.22,trim],[27.82,3.53,.31,white],[28.07,2.92,.22,pale],[28.39,.42,.47,base]])
    box(0,y,0,w,h,w,col);
  const ring=new T.Mesh(new T.TorusGeometry(.82,.083,8,40),metal);
  ring.position.y=29.36;root.add(ring);
  const star=new T.Shape();
  for(let j=0;j<10;j++){
    const r=j%2?.348:.802,a=j*Math.PI/5;
    star[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
  }
  star.closePath();
  const emblem=new T.Mesh(new T.ExtrudeGeometry(star,{depth:.13,bevelEnabled:false}),metal);
  emblem.position.set(0,29.36,-.065);root.add(emblem);
  // Separate level landings preserve the cross path and public approach.
  function flight(first,last,low,high,count,width){
    const run=(last-first)/count;
    for(let i=0;i<count;i++){
      const z=first+run*(i+.5),y=low+(high-low)*(i+1)/count;
      box(0,y-.84,z,width,1.68,run+.005,i%4===0?0xcac7bd:pale);
      box(0,y-.025,z-run*.5,width,.05,.056,white);
      solid(0,z,width,run+.005,y-1.65,y);
      for(const f of [-1,1]){
        box(f*(width/2+.21),y-.38,z,.42,1.35,run+.01,trim);
        box(f*(width/2+.21),y+.33,z,.46,.11,run+.007,white);
      }
    }
  }
  flight(-66,-37,-9.92,-4.38,36,12);
  flight(-37,-29,-4.38,-4.38,1,13);
  flight(-29,-17,-4.38,-1.4,19,10.3);
  flight(-17,-12,-1.4,-1.4,1,10.3);
  flight(-12,-7,-1.4,.14,10,9);
  for(const f of [-1,1]){
    box(7.98*f,-8.78,-65.29,3.82,2.18,1.44,pale);
    box(7.98*f,-7.61,-65.29,4.04,.19,1.65,white);
    solid(7.98*f,-65.29,3.85,1.5,-11,-7.51);
    label(f===1?'1950':'1953',7.98*f,-8.74,-66.03,3.24,1.13);
    box(7.98*f,-7.29,-65.29,1.34,.48,1.05,0xf4f0e6);
    for(let i=0;i<13;i++)green.push([7.98*f+.6*Math.sin(i*2.4),-7.04+.15*Math.sin(i),-65.29+.38*Math.cos(i*2.4),.26,.24,.2,i%3?0xa83945:0xf4b342]);
    for(let i=0;i<30;i++){
      const z=-63+i*1.15,y=-9.86+5.58*Math.min(1,(z+66)/29);
      box(f*7.49,y-.27,z,1.97,2.13,1.18,i%3?0x365437:0x385c39);
      if(i%3===1)green.push([f*9.83,y+.25,z,1.42,1.53,1.53,0x345332]);
      if(i%7===2){
        box(f*8.91,y+1.47,z,.08,3.3,.08,0x343f3c);
        box(f*8.91,y+3.06,z,.51,.39,.27,0x4e514f);
      }
    }
  }
  function instances(g,rows){
    const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),rows.length),m=new T.Matrix4();
    rows.forEach(([x,y,z,w,h,d,col],i)=>{
      mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,new T.Color(col));
    });
    mesh.receiveShadow=mesh.castShadow=true;root.add(mesh);
  }
  instances(new T.BoxGeometry(),items);
  instances(new T.SphereGeometry(1,9,6),green);
  return {root,blocks,rings};
}

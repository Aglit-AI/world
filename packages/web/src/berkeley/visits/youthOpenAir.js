// Pyongyang Municipal Youth Park Open-Air Theatre. Korea 11/2020 pp36-37,
// OFM 24560220, 55072993, 41002575591. Fan, canopy and service wings
// measured in plan. Heights, seat pitch and structural members inferred.
import {theatrePlanting} from './theatrePlanting.js';
export const anchor=[382,-142];
const yaw=Math.atan2(-.815,.58),c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[382+c*x+s*z,-142-s*x+c*z];
function local(e,n){return [c*(e-382)-s*(n+142),s*(e-382)+c*(n+142)]}
export function covers(e,n){
  const [x,z]=local(e,n);
  return Math.abs(x)<31&&Math.abs(z)<17.3||Math.abs(x)<54&&z> -17&&z<11;
}
export function hardscape(e,n){
  const [x,z]=local(e,n);
  return Math.abs(x)<56&&z> -18&&z<55||Math.abs(x)<41&&z>=55&&z<107||
    z<=-12&&Math.abs(x)<75&&Math.hypot(x,z-44)<124;
}
export function build(T,coarse){
  const root=new T.Group(),parts=[],blocks=[],positions=[],colors=[],color=new T.Color();
  root.name='Youth Park · open-air theatre';
  root.position.set(382,0,-142);root.rotation.y=yaw;
  const box=(x,y,z,w,h,d,col,a=0)=>parts.push([x,y,z,w,h,d,col,a]);
  const solid=(x,z,w,d,lo,hi,a=0)=>blocks.push([...at(x,z),w,d,yaw+a,lo,hi]);
  function quad(a,b,c,d,tint){
    color.setHex(tint);
    for(const p of [a,b,c,a,c,d]){positions.push(...p);colors.push(color.r,color.g,color.b)}
  }
  const white=0xe8e5da,stone=0xcfc4ae,green=0x304d42,glass=0x183439;
  // Stage canopy has a shallow bow in both axes. Arch surrounds the
  // continuous dark glazed elevation facing the fountain.
  const edge=x=>17.1-.0045*x*x,top=x=>18.2-.007*x*x;
  const rib=(x,k,h)=>[x,top(x)+h,k*edge(x)];
  for(let i=-30;i<30;i++){
    const j=i+1;
    quad(rib(i,-1,0),rib(i,1,0),rib(j,1,0),rib(j,-1,0),i%3?0xc1c8c9:0xb8c1c4);
    for(const k of [-1,1]){
      const p=(x,y,b=0)=>[x,y,k*(edge(x)+b)];
      const panel=(low,high,b,col)=>quad(p(i,low(i),b),p(j,low(j),b),p(j,high(j),b),p(i,high(i),b),col);
      panel(x=>top(x)-.95,top,0,white);
      panel(x=>top(x)-2.35,x=>top(x)-.95,-.55,0x2b3937);
      panel(x=>-.4,x=>top(x)-2.35,-1.2,k>0?stone:0x31393a);
      if(k>0&&i>=-24&&i<24){
        panel(()=>1.02,x=>top(x)-4.35,-1.1,0x123632);
        if(!coarse&&!(i%3))box(i,4.4,edge(i)-1.03,.055,6.7,.07,0x324a46);
      }
      quad(p(i,top(i)-2.3,-.48),p(i+.12,top(i)-2.3,-.48),
        p(j,top(j)-.94,-.48),p(j-.12,top(j)-.94,-.48),0x83918b);
    }
  }
  for(let i=-27;i<=27;i+=6)solid(i,0,6,2*(edge(i)-1.15),-3,top(i));
  for(const side of [-1,1]){
    box(side*29.9,5.7,0,.32,12.4,24.1,stone);
    box(side*28,5.1,13.22,.7,10.2,.85,white);
    box(side*42,2.27,-1,24,5.2,22,white);
    box(side*42,4.96,-1,23.4,.22,21.4,0x51674c);
    box(side*42,2.23,10.04,20,3.62,.12,glass);
    box(side*42,4.57,10.21,24,.65,.57,white);
    for(let i=-3;i<=3;i++)box(side*42+i*2.9,2.16,10.16,.13,3.8,.15,0x74817d);
    for(let i=-1;i<=1;i++)box(side*42,5.32,-1+4*i,10,.58,1.9,0x69777a,.33*side);
    solid(side*42,-1,24,22,-3,5.1);
  }
  box(0,.36,-16.8,45,.77,4.5,stone);solid(0,-16.8,45,4.5,-1,.75);
  for(let i=0;i<5;i++){
    box(0,.075*(5-i),-19.25-i*.41,45,.15*(5-i),.41,white);
    solid(0,-19.25-i*.41,45,.41,-1,.15*(5-i));
  }
  // Continuous open front aisle and two cross aisles. Shared arc edges
  // prevent cracks. Walkable risers climb away from the stage.
  const polar=(r,t,h)=>[r*Math.sin(t),h,44-r*Math.cos(t)];
  function band(r,R,t,T,y,col){
    quad(polar(r,t,y),polar(R,t,y),polar(R,T,y),polar(r,T,y),col);
  }
  function face(r,t,T,y,Y,col){
    quad(polar(r,t,y),polar(r,T,y),polar(r,T,Y),polar(r,t,Y),col);
  }
  const arc=.648;
  for(let i=0;i<36;i++){
    const a=(i-18)*arc/18,b=(i-17)*arc/18;
    band(55,70,a,b,.122,stone);
    for(let row=0;row<54;row++){
      const r=70+row,h=.28+row*.204,aisle=row===17||row===18||row===36||row===37||row>50;
      band(r,r+1,a,b,h,aisle?white:0xaca69b);
      face(r,a,b,h-.21,h,stone);
      if(!(i%3)){
        const theta=a+arc/12,[x,,z]=polar(r+.5,theta,h);
        solid(x,z,(r+1)*2*Math.tan(arc/12),1.12,-1,h,theta);
      }
      if(!aisle&&(row<38||Math.abs(i-17.5)>2.9)){
        const l=a+(i%6===0?.011:0),u=b-(i%6===5?.011:0);
        const paint=row<17?(row%2?0xe59777:0xdf8e6d):(row%2?0x849abd:0x718ab2);
        band(r+.21,r+.73,l,u,h+.34,paint);
        face(r+.73,l,u,h+.33,h+.62,paint);
        face(r+.23,l,u,h+.1,h+.34,row<17?0xa85e47:0x4d6380);
      }
      if(i===0||i===35){
        const k=i===0?a:b;
        quad(polar(r,k,-1),polar(r+1,k,-1),polar(r+1,k,h),polar(r,k,h),stone);
      }
    }
    face(124,a,b,-2,12,stone);band(123.5,124,a,b,12,white);
    const m=(a+b)/2,[x,,z]=polar(123.8,m,0);
    solid(x,z,4.55,.5,-2,12,m);
  }
  box(0,11.7,-73,21,5.5,8,white);box(0,12,-68.95,19,1.6,.15,glass);
  box(0,14.52,-73,22,.32,8.5,stone);solid(0,-73,21,8,8,14.7);
  for(let i=-4;i<=4;i++)box(i*2,12,-68.81,.11,1.62,.12,white);
  for(const side of [-1,1])for(const x of [35,55]){
    const z=x===35?-73:-61;
    box(side*x,10.5,z,.19,14,.19,0x838a89);
    box(side*x,17.5,z,5.8,1.74,.33,0x414f50);
    for(let i=-3;i<=3;i++)for(const j of [-.4,.4])box(side*x+i*.79,17.5+j,z+.2,.55,.54,.15,0xdce0dd);
  }
  // Service forecourt and dry lobed basin in the plaza on the southwest.
  box(0,-.08,33,110,.37,39,0x85817c);
  box(0,-.09,80,78,.43,54,0xd5cbbb);
  for(let i=-12;i<=12;i++)box(3*i,.128,80,.022,.01,54,0xb7ad9f);
  for(let j=-8;j<=8;j++)box(0,.129,80+3*j,78,.01,.022,0xb7ad9f);
  const rim=(a,k,h)=>[(22+1.8*Math.cos(6*a)+k)*Math.cos(a),h,80+(13+1.5*Math.cos(6*a)+k)*Math.sin(a)];
  for(let i=0;i<96;i++){
    const a=i*Math.PI/48,b=(i+1)*Math.PI/48;
    quad([0,.15,80],rim(a,0,.15),rim(b,0,.15),[0,.15,80],0xb8b2a7);
    for(const k of [0,.5])quad(rim(a,k,.12),rim(a,k,.46),rim(b,k,.46),rim(b,k,.12),0xaba393);
    quad(rim(a,0,.46),rim(a,.5,.46),rim(b,.5,.46),rim(b,0,.46),white);
    const [x,,z]=rim(a,.25,.46),[X,,Z]=rim(b,.25,.46);
    solid((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z)+.02,.51,0,.46,Math.atan2(z-Z,X-x));
    if(i%4===0)box(.73*x,.34,80+.73*(z-80),.16,.43,.16,0x827e76);
  }
  for(const [r,h] of [[3,.42],[2.18,.78],[1.5,1.14],[.63,2.05],[1.12,2.32]]){
    const p=(a,y)=>[r*Math.cos(a),y,80+r*Math.sin(a)];
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,b=a+Math.PI/12;
      quad(p(a,.18),p(a,h),p(b,h),p(b,.18),0xb1aca5);
      quad([0,h,80],p(a,h),p(b,h),[0,h,80],white);
    }
  }
  solid(0,80,4.7,4.7,0,2.32);
  for(const side of [-1,1])for(const z of [61,71,89,99]){
    const x=side*35;
    box(x,.58,z,.68,.14,2.5,green);box(x+.32*side,.89,z,.12,.61,2.5,green);
    for(const k of [-1,1])box(x,.3,z+k*.92,.46,.51,.16,0x787670);
    solid(x,z,.77,2.5,0,1.2);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const skin=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  const pieces=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
  const pose=new T.Object3D();
  parts.forEach(([x,y,z,w,h,d,col,a],i)=>{
    pose.position.set(x,y,z);pose.rotation.y=a;pose.scale.set(w,h,d);pose.updateMatrix();
    pieces.setMatrixAt(i,pose.matrix);pieces.setColorAt(i,color.setHex(col));
  });
  for(const m of [skin,pieces]){m.receiveShadow=true;m.castShadow=!coarse;root.add(m)}
  theatrePlanting(T,root,coarse,(tree,bush,rand)=>{
    for(const side of [-1,1]){
      for(const x of [-31,-23,22,31]){
        const z=80+side*23.2;
        box(x,.16,z,5.5,.12,4.5,0x69784a);
        tree(x,.21,z,5.8+rand()*2.5,Math.abs(x)>25);
        solid(x,z,.52,.52,-1,3.6);
        for(let i=0;i<6;i++)bush(x+1.65*Math.cos(i*1.047),.18,z+1.35*Math.sin(i*1.047),.57+.37*rand());
      }
      for(let j=0;j<12;j++)bush(side*(31+j*1.86),.02,11.9,.75+.31*rand());
    }
  });
  return {root,blocks,rings:[]};
}

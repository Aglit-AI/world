// SF Planning 2017-015688FED, National Register nomination. Exterior estimates.
// Center and orientation registered to the summit, not the park map pin.
import * as T from 'three';
import {round,box} from '../../climb/solids.js';
const plan={yaw:.229};
export default plan;
export function covers(b,x,z){
  const ring=b.rim?.[0];
  return Math.hypot(b.x-x,b.z-z)<12.2 && (!ring?.length||ring.every(([u,v])=>Math.hypot(u-x,v-z)<19));
}
export function contacts(p,solids,o,cx,cz,floor,node,district){
  const X=cx+o.x,Z=cz+o.z,Y=o.y+floor;
  solids.add(round(X,Z,11.25,Y-6,Y+9.75));
  solids.add(round(X,Z,5,Y+9.75,Y+55.5));
  for(let i=0;i<7;i++){
    const z=-11.1-i*.46;
    solids.add(box(X+z*Math.sin(p.yaw),Z+z*Math.cos(p.yaw),3.5,.24,p.yaw,Y-2,Y+1.04-i*.15));
  }
  // The approach descends below the summit DEM. Stop at the first
  // tread meeting local grade. Shared poses for rendering and walking.
  if(!node||!district)return;
  const stairs=node.getObjectByName('approach'),s=Math.sin(p.yaw),c=Math.cos(p.yaw);
  const matrix=new T.Matrix4();
  stairs.count=0;
  for(let i=0;i<28;i++){
    const r=14.09+i*.36,top=-.01-i*.15;
    const grade=district.ground(cx-r*s,cz-r*c)-floor;
    if(!Number.isFinite(grade)||grade>=top+.02)break;
    const h=Math.max(.18,top-grade+.35);
    matrix.makeScale(7,h,.36);matrix.setPosition(0,top-h*.5,-r);
    stairs.setMatrixAt(i,matrix);stairs.count++;
    solids.add(box(X-r*s,Z-r*c,3.5,.18,p.yaw,Y+top-h,Y+top));
    if(top-grade<.09)break;
  }
  stairs.visible=stairs.count>0;
  stairs.instanceMatrix.needsUpdate=true;
  stairs.boundingSphere=null;
}
export function sculpt(p,coarse){
  const root=new T.Group(),pos=[],colors=[],tau=2*Math.PI;
  const cream=0xeee5d0,sand=0xdbcdb3,stone=0xc7bba6,shade=0x978e80,
    metal=0x374342,glass=0x495c62,bronze=0x967349;
  const color=new T.Color();
  function face(a,b,c,d,tint){
    color.setHex(tint);
    for(const v of [a,b,c,a,c,d]){pos.push(...v);colors.push(color.r,color.g,color.b)}
  }
  function pt(a,r,h,x=0){return [r*Math.sin(a)+x*Math.cos(a),h,-r*Math.cos(a)+x*Math.sin(a)]}
  function panel(a,r,x,w,b,t,col){
    face(pt(a,r,b,x-w),pt(a,r,b,x+w),pt(a,r,t,x+w),pt(a,r,t,x-w),col);
  }
  function ring(h,r,H,R,col,n=coarse?48:96){
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      face(pt(a,r,h),pt(b,r,h),pt(b,R,H),pt(a,R,H),col);
    }
  }
  ring(-6,11.3,1,11.3,stone);ring(1,11.25,9.35,11.25,sand);
  ring(9.35,11.42,9.75,11.42,cream);ring(9.75,11.42,9.75,0,0x985e49);
  for(let j=0;j<4;j++){
    const a=j*tau/4;
    for(const x of j?[-3,-1,1,3]:[-2.56,2.56]){
      panel(a,11.46,x,.37,1,9.35,cream);
      panel(a,11.47,x,.25,1.2,9.1,sand);
    }
    for(const x of j?[-2,0,2]:[-.96,.96]){
      const w=j?.64:.94;
      panel(a,11.3,x,w,1,7.4,metal);
      for(let k=0;k<5;k++)panel(a,11.32,x,w-.08,1.13+1.25*k,2.27+1.25*k,k%2?glass:0x526567);
      panel(a,11.34,x,.035,1,7.4,metal);
    }
  }
  panel(0,11.45,0,1.02,7.62,8.95,bronze);
  for(const x of [-.94,.94])panel(0,11.36,x,.055,1,7.4,metal);
  for(const s of [-1,1]){
    panel(0,11.4,s*.18,.034,1.72,2.26,bronze);
    for(let k=-3;k<=3;k++)panel(0,11.49,s*2.56+.078*k,.014,1.27,9,stone);
    for(let k=0;k<6;k++){
      const x=s*(.14+.12*k);
      panel(0,11.47,x,.052,8+.073*k,8.61+.047*k,sand);
    }
  }
  panel(0,11.15,3.64,.3,2.25,3.1,bronze);
  for(let i=0;i<7;i++){
    const y=1.04-i*.15,r=11.1+i*.46;
    face([-3.5,y,-r+.23],[3.5,y,-r+.23],[3.5,y,-r-.23],[-3.5,y,-r-.23],cream);
    panel(0,r+.23,0,3.5,-2,y,stone);
    panel(0,r+.235,0,3.5,y-.045,y,shade);
    for(const x of [-3.19,3.19]){
      if(i%3===0)panel(0,r,x,.044,y,y+.94,metal);
      face([x,y+1,-r+.23],[x,y+.85,-r-.23],[x,y+.925,-r-.23],[x,y+1.075,-r+.23],metal);
      face([x-.043,y+1.075,-r+.23],[x+.043,y+1.075,-r+.23],[x+.043,y+.925,-r-.23],[x-.043,y+.925,-r-.23],metal);
    }
    for(const s of [-1,1])face([s*3.5,-2,-r+.23],[s*3.5,-2,-r-.23],[s*3.5,y,-r-.23],[s*3.5,y,-r+.23],stone);
  }
  for(let j=0;j<24;j++){
    const n=coarse?2:6;
    for(let i=0;i<n;i++){
      const a=(j+i/n)*tau/24,b=a+tau/24/n,u=.18*Math.sin(i*Math.PI/n),v=.18*Math.sin((i+1)*Math.PI/n);
      face(pt(a,5.56-u,9.7),pt(b,5.56-v,9.7),pt(b,4.7-v,48),pt(a,4.7-u,48),i<n/2?cream:sand);
    }
  }
  for(let j=0;j<4;j++)for(let i=0;i<5;i++)
    panel(j*tau/4,5.36-.16*i,0,.16,22+i*7.3,23.46+i*7.3,metal);
  ring(47.96,4.75,48.26,4.83,stone);
  ring(48.26,4.83,48.26,0,shade);
  for(let j=0;j<8;j++){
    const a=j*tau/8;
    for(let i=0;i<16;i++){
      const arc=k=>a+(k/16-.5)*tau/8;
      const cap=k=>50.95+1.56*Math.sqrt(Math.max(0,1-((k-8)/6)**2));
      const h=k=>i<2||i>=14?48.26:cap(k);
      const A=arc(i),B=arc(i+1);
      face(pt(A,4.72,h(i)),pt(B,4.72,h(i+1)),pt(B,4.72,53.18),pt(A,4.72,53.18),cream);
      face(pt(A,4.72,h(i)),pt(B,4.72,h(i+1)),pt(B,4.25,h(i+1)),pt(A,4.25,h(i)),shade);
    }
    for(const k of [-1,1]){
      const b=a+k*tau/8*.375;
      face(pt(b,4.72,48.26),pt(b,4.25,48.26),pt(b,4.25,50.95),pt(b,4.72,50.95),stone);
    }
    for(let i=-4;i<=4;i++)panel(a,4.43,i*.29,.066,48.26,49.24,sand);
  }
  ring(49.2,4.69,49.37,4.69,cream);
  ring(53.17,4.83,53.6,4.83,sand);ring(53.6,4.83,53.6,4.35,stone);
  ring(53.6,4.35,55.38,4.35,cream);ring(55.38,4.47,55.55,4.47,stone);ring(55.55,4.47,55.55,4.02,cream);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  m.receiveShadow=true;m.rotation.y=p.yaw;root.add(m);
  const stairs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0xb8aa98}),28);
  stairs.rotation.y=p.yaw;stairs.name='approach';stairs.count=0;stairs.visible=false;
  root.add(stairs);return root;
}

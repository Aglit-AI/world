// Newman Hall, 2700 Dwight. Plan © OpenStreetMap contributors, ODbL, way 195245479 v2.
// Parish history (Tom Beil), contact and liturgy photographs. Fitted dimensions,
// not a measured plan. No reproduction of Stephen De Staebler's sculpture.
import * as T from 'three';
import {miniature} from './miniatures.js';
import {box,doorLeaf,createStore} from '../climb/solids.js';
import {handmade} from './handmade.js';

export const newmanRing=[[359.76,763.85],[356.99,723.39],[385.15,721.45],[385.72,729.66],[415.27,727.63],[414.02,709.48],[427.47,708.55],[427.62,710.84],[429.62,710.7],[431.77,741.91],[418.11,742.85],[417.91,739.94],[416.85,740.02],[416.88,740.54],[404.94,741.37],[404.9,740.68],[403.11,740.8],[402.84,736.84],[395.35,737.35],[395.75,743.15],[387.11,743.74],[388.36,761.89]];
const yaw=.0687,c=Math.cos(yaw),s=Math.sin(yaw),X=356.99,Z=723.39;
export const point=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
const revision='newman-3';
export default {ring:newmanRing};
export function matchesNewman(h,inside,dx=0,dz=0){
  const x=h.x-dx,z=h.z-dz;
  if(x<355||x>433||z<707||z>765||!h.rim?.[0])return false;
  return [[13,7],[13,32],[33,12],[65,5]].every(([u,v])=>{
    const [a,b]=point(u,v);
    return inside(a+dx,b+dz,h.rim[0]);
  });
}
export function mount(node,ground,origin,solids,cx,cz,retire,coarse){
  const dx=cx-X,dz=cz-Z;
  for(const child of [...node.children])retire(child);
  node.position.set(dx,0,dz);
  node.userData.climb=solids;
  const art=newman(node,(x,z)=>ground(x+dx,z+dz),{x:origin.x+dx,y:origin.y,z:origin.z+dz});
  Object.assign(node.userData,handmade);
  const tick=node.userData.newman;
  node.userData.animateHall=(x,z,n)=>tick(x-dx,z-dz,n);
  if(coarse)art.traverse(m=>m.castShadow=false);
  node.updateMatrixWorld(true);
}
export function newman(parent,ground,offset){
  const store=parent.userData.climb??=createStore();
  const at=(u,v)=>ground(...point(u,v));
  const floor=Math.max(at(34,8),at(37,14),at(27,36),at(27,1),at(2,3),at(2,38))+.17;
  const root=new T.Group(),kit=miniature(),b=kit.box,glass=[],doors=[];
  root.position.set(X,floor,Z);root.rotation.y=yaw;
  root.name='Newman Hall – Holy Spirit Parish';
  Object.assign(root.userData,handmade,{revision,way:195245479,ring:newmanRing,glass,trainingEligible:false});
  parent.add(root);
  const y=offset.y+floor,stone='#aca99f',shadow='#777673',ink='#363a40',oak='#95512f',red='#ab1927';
  function solid(u,h,v,w,t,d,a=0,more={}){
    const [x,z]=point(u,v);
    return store.add(box(offset.x+x,offset.z+z,w/2,d/2,yaw+a,y+h-t/2,y+h+t/2,'smooth',{noGrip:true,...more}));
  }
  function block(color,u,h,v,w,t,d,a=0){
    b(color,u,h,v,w,t,d,0,a);solid(u,h,v,w,t,d,a);
  }
  const panes=miniature();
  function pane(id,u,h,v,w,t,a=0){
    panes.box('#aec6c9',u,h,v,w,t,.035,0,a);
    solid(u,h,v,w,t,.05,a);
    glass.push({id,revision,kind:'clear',visibility:.76,transmission:.82,estimated:true,
      evidence:id.startsWith('ring')?'Parish history, glass ring':'Building01, courtyard',
      collision:'fixed solid',trainingEligible:false});
  }
  // Board ribs and lift joints continue onto the sanctuary face.
  function wall(x,z,u,v,top=10,base=-3){
    const a=Math.atan2(z-v,u-x),l=Math.hypot(u-x,v-z),h=(top+base)/2;
    block(stone,(x+u)/2,h,(z+v)/2,l,top-base,.38,a);
    const n=Math.ceil(l/.32);
    for(let i=0;i<n;i++){
      const f=(i+.5)/n;
      b(i%3?'#99958d':'#a29e95',x+(u-x)*f,h,z+(v-z)*f,.055,top-base,.44,0,a);
    }
    for(let j=3.25;j<top;j+=3.25)b(shadow,(x+u)/2,j,(z+v)/2,l,.035,.45,0,a);
  }
  block('#786457',14.33,-.24,20.27,28.66,.48,40.54);
  block('#958c7e',32.98,-.24,15.3,8.72,.48,14.14);
  wall(0,0,28.23,0);wall(0,0,0,40.55);wall(0,40.55,28.66,40.55);
  wall(28.23,0,28.23,11.5);wall(28.23,11.5,28.23,15.5,10,3.4);
  wall(28.23,15.5,28.66,40.55);
  wall(28.66,22.37,37.31,22.37,7);wall(37.31,8.23,37.31,22.37,7);
  for(const v of [5,19,34])wall(.1,v,-.67,v,11.35);
  // The folded eastern service wing remains sealed. Follow every survey return.
  const wing=[[37.31,8.23],...newmanRing.slice(4,19).map(p=>local(...p))];
  for(let i=1;i<wing.length;i++)wall(...wing[i-1],...wing[i],7,-5);
  const cap=new T.Shape(wing.map(([x,z])=>new T.Vector2(x,-z)));
  const roof=new T.Mesh(new T.ExtrudeGeometry(cap,{depth:.34,bevelEnabled:false}),new T.MeshLambertMaterial({color:stone}));
  roof.rotation.x=-Math.PI/2;roof.position.y=7;root.add(roof);
  block(stone,32.8,7.16,15,9.1,.34,14.7);
  block(stone,14.2,12.1,20.2,33,1.2,44);
  for(let i=0;i<54;i++)b('#918a7e',-2+i*.61,11.46,20.2,.052,.09,43.9);
  for(const x of [1,27])for(const z of [1,39])b('#868b91',x,10.75,z,.24,1.5,.24);
  for(const [i,x,z,len,a] of [[0,14.1,0,28.2,0],[1,14.3,40.55,28.6,0],[2,0,20.27,40.54,-Math.PI/2],[3,28.4,20.27,40.54,-Math.PI/2]]){
    pane('ring/'+i,x,10.75,z,len,1.5,a);
    const n=Math.round(len/2);
    for(let j=0;j<n;j++){
      const p=k=>[x+(k/n-.5)*len*Math.cos(a),10+1.5*(k%2),z-(k/n-.5)*len*Math.sin(a)];
      kit.rod(ink,p(j),p(j+1),.05);
    }
  }
  // Recessed gallery and two red leaves, each pivot shared with its collider.
  block(stone,37,3.91,7.4,17.4,1.42,2.2);
  block(stone,33,3.31,15,9,.23,13.5);
  pane('gallery',32.8,5.81,8.23,8.95,2.38);
  for(const x of [28.5,31.6,35.26,37.15])block(ink,x,3.5,8.23,.14,7,.18);
  for(const [x,w] of [[30.65,4.3],[36.18,1.96]])pane('court/'+x,x,1.6,8.23,w,3.2);
  for(const x of [29.5,30.6,31.7])block(red,x,1.57,8.16,1.05,3.14,.1);
  block(ink,34,2.98,8.23,2.4,.44,.18);
  for(const sign of [-1,1]){
    const u=34+sign*1.2,v=8.23,[x,z]=point(u,v);
    block(ink,u+sign*.06,1.6,v,.12,3.2,.18);
    const hinge=new T.Group(),leaf=miniature();
    hinge.position.set(u,0,v);root.add(hinge);
    leaf.box(red,-sign*.6,1.38,0,1.2,2.76,.12);
    leaf.box('#bc945a',-sign*1.04,1.16,0,.045,.68,.24);
    leaf.mesh(hinge);
    const move=doorLeaf(store,offset.x+x,y,offset.z+z,yaw+Math.PI/2,-sign*.6);
    doors.push(f=>{hinge.rotation.y=-sign*f*Math.PI/2;move(0,0,hinge.rotation.y)});
  }
  // Aisles radiate from a low, plain table. No sculptural replicas.
  block('#907964',14,.09,35.7,19,.18,8);
  block('#bb9c71',14,.64,34.6,2.6,.92,1);
  b('#f0e6ce',14,1.14,34.6,2.91,.1,1.25);
  b(oak,14,6.5,40.21,.31,3.9,.21);b(oak,14,7.22,40.21,2.55,.31,.21);
  for(const x of [11.8,16.2]){
    b('#be995d',x,.86,34,.06,1.4,.06);b('#fff1c7',x,1.72,34,.12,.38,.12);
  }
  for(let j=0;j<9;j++)for(const side of [-1,1])for(let k=0;k<2;k++){
    const a=-side*(k?.49:.17),x=14+side*(3.72+5.8*k),z=28-1.36*j+1.86*k;
    block(oak,x,.46,z,4.72,.12,.55,a);
    block('#763d26',x-.26*Math.sin(a),.76,z-.26*Math.cos(a),4.72,.51,.09,a);
    for(const i of [-2,2])b(oak,x+i*Math.cos(a),.22,z-i*Math.sin(a),.11,.44,.47,0,a);
  }
  // End the court grade at the canopy lip. The full outward leaf sweep
  // stays on the gallery datum, including the return walk from the chapel.
  const start=at(34,-8)-floor+.09,lip=6.3,run=lip+8;
  const angle=Math.atan2(-start,run),length=Math.hypot(run,start);
  // Offset along the slab normal so its top endpoints match the contact.
  b('#c5bdaf',34,start/2-.1*Math.cos(angle),lip-run/2+.1*Math.sin(angle),
    11,.2,length,-angle);
  solid(34,start-.1,lip-run/2,11,.2,run,0,{tilt:-start,thick:.2});
  for(let i=1;i<8;i++)b('#8d867b',34,start*(1-i/8)+.003,-8+run*i/8,11,.008,.033,-angle);
  const depth=8.23-lip;
  block('#b6afa2',34,-.1,lip+depth/2,11,.2,depth);
  b('#827d73',34,.002,lip,11,.006,.035);
  for(const u of [29.2,31,32.8,35.2,37,38.8])
    b('#91897f',u,.002,lip+depth/2,.022,.006,depth);
  b('#746c61',34,.004,8.095,2.4,.008,.12);
  for(let i=0;i<12;i++){
    const x=39.9+.29*Math.sin(i*7),z=-4+i*.87,h=at(x,z)-floor;
    for(let j=0;j<9;j++){
      const a=j*2.4+i;
      kit.rod(j%2?'#53743c':'#759750',[x,h,z],[x+.48*Math.sin(a),h+.4+.32*Math.sin(j),z+.44*Math.cos(a)],.07,true);
    }
    if(i!==4)continue;
    block('#644534',x,h+2.8,z,.4,5.6,.4);
    for(let j=0;j<11;j++)kit.bead(j%2?'#426847':'#597951',x+Math.sin(j*4)*1.15,h+4+j*.44,z+Math.cos(j*4)*1.2,1.6,2,1.6);
  }
  const mass=kit.mesh(root);mass.castShadow=true;
  mass.material.emissive.setHex(0xffdda8);mass.material.emissiveIntensity=.047;
  const glazing=panes.mesh(root);
  Object.assign(glazing.material,{transparent:true,opacity:.21,depthWrite:false});
  const glow=new T.PointLight(0xffda96,0,17,2);
  glow.position.set(14,5,34);root.add(glow);
  let f=0,last=performance.now();
  const update=(x,z,night=0,now=performance.now())=>{
    const [u,v]=local(x,z),dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
    const target=Math.abs(u-34)<2.8&&Math.abs(v-8.23)<4?1:0;
    f+=Math.sign(target-f)*Math.min(Math.abs(target-f),dt*2.8);
    for(const rotate of doors)rotate(f);
    glow.intensity=night*65;glow.visible=night>.04;
  };
  update(0,0);
  parent.userData.newman=update;

  return root;
}

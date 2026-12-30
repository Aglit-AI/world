// SF Planning 2017-015688FED, National Register nomination. Exterior estimates.
// Center and orientation registered to the summit, not the park map pin.
import {t} from '../../../../i18n.js';
import * as T from 'three';
import {round,box} from '../../../../mechanics/climb/solids.js';
// SF Rec & Park, Coit Tower brochure p.2. Entrance-level proportions
// Scale and rectangular fits estimated from the city sheet, north down.
import {G} from '../../../../core.js';
// https://www.argcreate.com/portfolio/coit-memorial-tower-rehabilitation/
// https://www.pioneerparksf.org/visit
const source='https://sfrecpark.org/DocumentCenter/View/7387/CoitTowerBrochure_V5?bidId=#page=2';
const sill=1.04, ceiling=4.85, head=3.93, radius=11.25, segments=48;
const step=2*Math.PI/segments, throat=radius*Math.sin(step);
const yaw=.229,cos=Math.cos(yaw),sin=Math.sin(yaw);
const local=(x,z)=>[x*cos-z*sin,x*sin+z*cos];
const plan={yaw,footprint:Array.from({length:segments},(_,i)=>
  [radius*Math.sin(i*step-yaw),-radius*Math.cos(i*step-yaw)])};
const entry=-11.1,mouth=1.06,west=1.14,wc=2.23,gap=.61;
const openings=[[0,entry,throat,-1],[0,-5.85,mouth,1]];
const partitions=[],furniture=[],lintels=[];
function wall(left,right,front,back,col=0xb69c76){
  partitions.push([(left+right)/2,(front+back)/2,(right-left)/2,(back-front)/2,col]);
}
wall(5.48,5.65,-1.65,5.85);
wall(-2.55,5.48,5.68,5.85);
wall(-2.55,-2.4,2.52,5.68);
wall(2.55,2.88,-1.73,-1.57);
wall(4.36,5.48,-1.73,-1.57);
wall(-5.65,-2.55,4.75,5.85);
wall(-5.65,-5.42,-1.65,-west);
wall(-5.65,-5.42,west,4.75);
lintels.push([-5.535,0,.115,west]);
for(const side of [-1,1]){
  const span=(a,b,z,v,col)=>wall(side>0?a:-b,side>0?b:-a,z,v,col);
  if(side<0)span(2.55,5.65,-5.85,-1.65);
  else{
    wall(2.55,5.65,-5.85,-5.57)
    wall(5.48,5.65,-5.57,-1.65)
    wall(2.55,2.71,-5.57,-4.3)
    wall(2.55,2.71,-2.8,-1.65)
  }
  span(mouth,2.55,-5.85,-5.57);
  span(throat,throat+.15,-10.84,-8.02,0xcdbfa6);
  span(throat+.15,4.18,-10.12,-9.96,0xcdbfa6);
  span(4.02,4.18,-9.96,-8.02,0xcdbfa6);
  span(wc+gap,4.02,-8.18,-8.02,0xcdbfa6);
  lintels.push([side*wc,-8.1,gap,.08]);
  furniture.push([side*3.55,-9.56,.31,.38,.52],[side*3.76,-8.58,.22,.32,.84]);
}
lintels.push([0,-5.71,mouth,.14],[0,-10.1,throat,1.17]);
// Estimated sales counter and token desk on the visitor side of the service boundary.
furniture.push([-2.9,2.02,.35,1.54,1.01],[-4.33,4.36,.95,.39,1.01]);
const obstacles=[...partitions.map(([x,z,w,d])=>[x,sill,z,2*w,ceiling-sill,2*d]),
  ...furniture.map(([x,z,w,d,h])=>[x,sill,z,2*w,h,2*d])];
const bay=i=>[12,24,36].some(k=>i>=k-2&&i<k+2);
const bayR=radius*Math.cos(2*step),bayW=radius*Math.sin(2*step);
// North landing, east ascent, west return. One schedule for stairs,
// deck cuts, lift stops and the map. Heights relative to plinth.
const levels=Array.from({length:14},(_,i)=>i?5.06+(i-1)*3.6:sill)
const stop=11, crown=13, outer=2.4,inner=1.15
const build=[], fixtures=[],windows=[]
function block(x,z,w,d,lo,hi,col=0xd6c7af,angle=0,stair=false){
  build.push({x,z,w,d,lo,hi,col,angle,stair})
}
// One polygonal annulus per slab. Facets start at a cardinal and
// include every diagonal so the inner loop hits all four square corners.
const plates=[],facet=Math.PI/48
function plate(y,r){
  plates.push({r,lo:y-.21,hi:y,apothem:r*Math.cos(facet/2),half:r*Math.sin(facet/2)})
}
function plateContact(q,X,Y,Z){
  const clamp=(a,r)=>Math.max(-r,Math.min(r,a))
  function project(x,z,out,boundary=false){
    const [u,v]=local(x-X,z-Z)
    let a=u,b=v,nx=0,nz=0
    if(Math.max(Math.abs(u),Math.abs(v))<outer){
      if(Math.abs(u)>=Math.abs(v))a=u<0?-outer:outer
      else b=v<0?-outer:outer
    }else if(boundary||u*u+v*v>q.apothem*q.apothem){
      const mid=(Math.floor(Math.atan2(v,u)/facet)+.5)*facet
      const c=Math.cos(mid),s=Math.sin(mid)
      const gap=q.apothem-u*c-v*s
      if(boundary||gap<0){
        const du=clamp(u,outer)-u,dv=clamp(v,outer)-v
        const toHole=Math.hypot(du,dv)
        if(boundary&&toHole<=gap){
          a=u+du;b=v+dv
          if(toHole){nx=du/toHole;nz=dv/toHole}
          else if(Math.abs(u)>=Math.abs(v))nx=-Math.sign(u)
          else nz=-Math.sign(v)
        }else{
          const t=clamp(v*c-u*s,q.half)
          a=q.apothem*c-t*s;b=q.apothem*s+t*c
          nx=c;nz=s
        }
      }
    }
    out.u=a;out.v=b
    out.x=X+a*cos+b*sin;out.z=Z-a*sin+b*cos
    if(boundary){
      out.nx=nx*cos+nz*sin;out.nz=nz*cos-nx*sin
      return out
    }
    return Math.hypot(a-u,b-v)
  }
  return box(X,Z,q.r,q.r,yaw,Y+q.lo,Y+q.hi,'smooth',
    {noGrip:true,project,boundary:(x,z)=>project(x,z,{},true)})
}
function fit(i,x,z,w,d,h,col){
  const y=levels[i]
  fixtures.push([i,x,z,w,d])
  block(x,z,w,d,y,y+h-.06,col)
  block(x,z,w,d,y+h-.06,y+h,0x674536)
}
plate(levels[1],11.2)
plate(9.75,11.42)
plate(levels[crown],4.8)
// ARG records four shaft tanks. Maintenance walk and vessel sizes inferred.
for(const level of [3,4]){
plate(levels[level],4.98)
for(let j=0;j<48;j++){
  const a=(j+.5)*step
  block(4.93*Math.sin(a),-4.93*Math.cos(a),.65,.1,levels[level],levels[level]+3.6,0x958a7c,-a)
}
for(const j of [-1,1]){
  const x=3.86,z=j*.96
  fixtures.push([level,x,z,1.52,1.52])
  block(x,z,1.52,1.52,levels[level],levels[level]+2.42,null)
}
}
const iron=0x514943,oak=0x96663f
// Infill between the ceiling over the rotunda and the tower wall.
for(let i=0;i<48;i++){
  const a=(i+.5)*step
  if(i%12<2||i%12>=10)continue
  block(11.08*Math.sin(a),-11.08*Math.cos(a),1.46,.18,5.06,9.54,0xe3d9bd,-a)
}
for(let j=0;j<4;j++){
  const a=j*Math.PI/2
  block(bayR*Math.sin(a),-bayR*Math.cos(a),2*bayW,.18,5.06,9.54,null,-a)
}
for(let i=0;i<=crown;i++){
  const y=levels[i],top=levels[i+1]
  if(i)block(0,-1.775,4.8,1.25,y-.16,y,0xa68e70,0,true)
  if(i===crown)break
  // Enclosed outer stringers, no borrowed walking surface outside.
  for(const k of [-1,1])block(k*2.46,0,.12,4.8,y,top)
  block(0,2.46,5.04,.12,y,top)
  if(i>1&&i!==3&&i!==4)block(0,-2.46,5.04,.12,y,top)
  else{
    for(const k of [-1,1])block(k*1.74,-2.46,1.56,.12,y,top)
    block(0,-2.46,1.92,.12,y+2.6,top)
  }
  const n=i?7:8,run=2.3/n
  let h=y
  for(let leg=0;leg<3;leg++){
    for(let j=0;j<n;j++){
      const u=-inner+(j+.5)*run
      h=y+(top-y)*(leg*n+j+1)/(3*n)
      const x=leg===1?-u:leg? -1.775:1.775,z=leg===1?1.775:leg?-u:u
      block(x,z,leg===1?run:1.25,leg===1?1.25:run,h-.2,h,j%2?0xc5b399:0xc8b79f,0,true)
    }
    if(leg!==2)block(leg?-1.775:1.775,1.775,1.25,1.25,h-.2,h,0xb7a487,0,true)
  }
  for(const k of [-1,1])block(k*1.1,0,.1,2.3,y,top,iron)
  block(0,1.1,2.1,.1,y,top,iron)
  if(i===0||i===stop){
    for(const k of [-1,1])block(k*.85,-1.1,.4,.1,y,y+2.35,iron)
    block(0,-1.1,2.1,.1,y+2.35,top,iron)
  }else block(0,-1.1,2.1,.1,y,top,iron)
}
// Crown: keep west flight hole open and guard its three sides.
block(1.775,0,1.25,2.3,48.1,48.26)
block(.625,1.775,3.55,1.25,48.1,48.26)
block(0,0,2.3,2.3,48.1,48.26)
for(const x of [-2.4,-1.15])block(x,.625,.1,3.55,48.26,49.35,iron)
block(-1.775,2.4,1.25,.1,48.26,49.35,iron)
for(let j=0;j<8;j++){
  const a=j*Math.PI/4
  for(let i=0;i<16;i++){
    const b=a+(i-7.5)*Math.PI/64
    const x=4.42*Math.sin(b),z=-4.42*Math.cos(b)
    const h=50.95+1.56*Math.sqrt(Math.max(0,1-((i-7.5)/6)**2))
    block(x,z,.22,.34,48.26,49.2,0xc4ae92,-b)
    if(i<2||i>=14)block(x,z,.22,.34,49.2,53.18,0xe2d8bf,-b)
    else{
      windows.push([x,z,b,h])
      block(x,z,.22,.08,49.2,h,null,-b)
      block(x,z,.22,.34,h,53.18,null,-b)
    }
  }
}
// Keeper suite south of the second-floor gallery, two open side rooms.
function divider(a,b,z){block((a+b)/2,z,b-a,.14,5.06,9.54)}
divider(-9.5,-.8,4.8);divider(.8,9.5,4.8)
block(0,4.8,1.6,.14,7.55,9.54)
for(const k of [-1,1]){
  block(k*3.1,5.48,.14,1.22,5.06,9.54)
  block(k*3.1,9.04,.14,2.9,5.06,9.54)
  block(k*3.1,6.84,.14,1.5,7.45,9.54)
}
fit(1,-5.25,5.4,2.6,.74,.95,oak)
fit(1,5.25,5.45,.7,.84,.52,0xf4efe2)
fit(1,6.5,5.45,.8,.68,.88,0xe9e1d8)
fit(1,0,9.36,2.6,.8,.8,oak)
fit(0,4.94,2.4,.78,3,1.86,oak)
fit(0,4.92,-4.86,.86,1.38,1.02,iron)

function galleryPlan(all){
  const gallery=t('coit.gallery','Mural gallery'),lobby=t('davis.liftLanding','Elevator landing');
  const sales=t('coit.sales','Ticket counter'),rest=t('davis.wc','Restrooms');
  const rooms=[];
  function room(name,x,z,w,d,kind='hall'){rooms.push({name,x,z,w,d,kind})}
  room(lobby,-2.55,-5.85,5.1,4.2,'room');
  room(sales,-5.65,-1.65,3.1,6.4,'room');
  room('',-throat,entry,2*throat,-8.02-entry);
  for(const side of [-1,1]){
    room('',side>0?throat:-4.02,-9.96,4.02-throat,1.94,'room');
    room('',side>0?5.65:-9.25,-5.85,3.6,11.7);
    room('',side>0?9.25:-10.73,-3.88,1.48,7.76);
  }
  room('',-7.47,-8.02,14.94,2.17);
  room(gallery,-7.47,5.85,14.94,2.17);
  room('',-5.6,8.02,11.2,1.42);
  room('',-3.88,9.44,7.76,1.29);
  const features=[
    ['north','exit',t('coit.exit','Main entrance'),0,-10.75],
    ['west','service',sales,-3.96,1.56],
    ['east-wc','restroom',rest,wc,-8.87],
    ['west-wc','restroom',rest,-wc,-8.87]
  ].map(([id,kind,name,x,z])=>({id,kind,name,x,z,to:[],estimated:true,outdoors:kind==='exit'}));
  const footprints=partitions.map(([x,z,w,d])=>({kind:'partition',
    points:[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]}));
  for(let i=1;i<segments-1;i++){
    const at=(k,r)=>[r*Math.sin(k*step),-r*Math.cos(k*step)];
    if(!bay(i))footprints.push({kind:'partition',points:[at(i,11),at(i,radius),
      at(i+1,radius),at(i+1,11)]});
  }
  for(let j=1;j<4;j++){
    const a=j*Math.PI/2;
    const at=(x,r)=>[r*Math.sin(a)+x*Math.cos(a),-r*Math.cos(a)+x*Math.sin(a)];
    footprints.push({kind:'partition',points:[at(-bayW,bayR-.11),at(bayW,bayR-.11),
      at(bayW,bayR+.11),at(-bayW,bayR+.11)]});
  }
  const floor={building:'coit',id:'1',revision:4,estimated:true,trainingEligible:false,
    source,y:sill,rooms,features,links:[],footprints,mapOrigin:'generated-collision',
    furniture:furniture.map(([x,z,w,d])=>[x,z,2*w,2*d]),
    doors:[...openings.map(([x,z,w])=>[x,z,2*w,0]),[-5.65,0,0,west*2],
      [-wc,-8.1,2*gap,0],[wc,-8.1,2*gap,0]]};
  const plans=levels.map((y,i)=>i?{...floor,id:String(i+1),floorLabel:i===13?'Observation deck':i===1?'Keeper’s floor':'Landing '+(i+1),
    y,rooms:[],doors:[],features:[],footprints:[],furniture:[] ,links:[]}:floor)
  floor.doors.push([2.55,-3.55,0,1.5],[3.62,-1.65,1.48,0],[0,-2.46,1.92,0])
  room('Service room',2.55,-5.85,3.1,4.2,'room')
  room('Staff office',2.55,-1.65,3.1,7.5,'room')
  room('Storage',-2.55,2.52,5.1,3.33,'room')
  const suite=plans[1]
  suite.glazingLines=[[-bayW,bayR,bayW,bayR],[-bayW,-bayR,bayW,-bayR],[-bayR,-bayW,-bayR,bayW],[bayR,-bayW,bayR,bayW]]
  suite.doors.push([0,-2.46,1.92,0],[0,4.8,1.6,0],[-3.1,6.84,0,1.5],[3.1,6.84,0,1.5])
  const circle=r=>Array.from({length:48},(_,j)=>[r*Math.sin(j*step),-r*Math.cos(j*step)])
  function zone(level,name,x,z,w,d,ring){
    level.rooms.push({name,x,z,w,d,kind:'room',...(ring?{visitRings:[ring]}:{})})
  }
  zone(suite,'Kitchen',-9.8,4.8,6.7,4.5)
  zone(suite,'Bathroom',3.1,4.8,6.7,4.5)
  zone(suite,'Keeper’s room',-3.1,4.8,6.2,6)
  suite.features.push({id:'keeper-bath',kind:'restroom',x:4.5,z:6.7,name:'Bathroom',to:[]})
  const capZ=x=>Math.sqrt(Math.max(0,121-x*x))
  for(const [i,a,b] of [[0,-Math.sqrt(121-4.8**2),-3.1],[1,3.1,Math.sqrt(121-4.8**2)],[2,-3.1,3.1]]){
    suite.rooms[i].visitRings=[[[a,4.8],[b,4.8],...Array.from({length:21},(_,j)=>{
      const x=b-(b-a)*j/20;return [x,capZ(x)]
    })]]
  }
  zone(suite,'Upper gallery',-11,-11,22,15.8,circle(11).filter(p=>p[1]<=4.8))
  suite.rooms[3].labelAt=[0,-6]
  zone(plans[crown],'Observation deck',-4.25,-4.25,8.5,8.5,circle(4.25))
  plans[crown].glazingLines=windows.map(([x,z,b])=>[x-.11*Math.cos(b),z-.11*Math.sin(b),x+.11*Math.cos(b),z+.11*Math.sin(b)])
  for(const [i,x,z,w,d] of fixtures)plans[i].furniture.push([x,z,w,d])
  for(const [i,L] of plans.entries()){
    if(i===3||i===4){
      zone(L,'Tank room',-4.88,-4.88,9.76,9.76,circle(4.88))
      L.rooms[0].labelAt=[0,-3.5]
      L.doors.push([0,-2.46,1.92,0])
    }else if(i>1&&i<crown)zone(L,'Stair landing',-2.4,-2.4,4.8,4.8)
    if(i===0||i===stop){
      L.doors.push([0,-1.1,1.3,0])
      L.features.push({id:'cab'+i,connectionId:'coit-lift',kind:'elevator',name:'Elevator',x:0,z:0,to:[String(i?1:stop+1)]})
    }
    for(const k of [-1,1]){
      if(!plans[i+k])continue
      const link='coit-flight-'+Math.min(i,i+k)
      L.features.push({id:link+'-'+i,connectionId:link,kind:'stairs',name:k>0?'Up':'Down',x:k*1.775,z:-1.6,to:[String(i+k+1)]})
    }
    for(const q of build){
      if(q.lo>=L.y+2.2||q.hi<=L.y+.02||q.angle)continue
      const {x,z,w,d}=q
      L.footprints.push({kind:q.stair?'step':'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
    }
  }
  all.push(...obstacles,...build.map(q=>[q.x,q.lo,q.z,q.w,q.hi-q.lo,q.d]))

  return (u,v,y)=>{
    const [x,z]=local(u,v);
    if(y>=sill-.22&&y<53.18&&Math.hypot(x,z)<11.3){
      let i=0
      while(i<crown&&y>=levels[i+1]-.11)i++
      const core=Math.max(Math.abs(x),Math.abs(z))<=outer
      if(i===1||(i===3||i===4)&&Math.hypot(x,z)<4.93||core||i===crown&&Math.hypot(x,z)<4.5){
        if(!core&&i===1&&y>9.54)return
        const level=plans[i]
        const label=i===crown?'Observation deck':core?(Math.max(Math.abs(x),Math.abs(z))<1.1?'Elevator':'Stairs'):
          (i===3||i===4)?'Tank room':z<4.8?'Upper gallery':x< -3.1?'Kitchen':x>3.1?'Bathroom':'Keeper’s room'
        return {name:'Coit Tower',plans,id:level.id,x,z,planAngle:-yaw,obstacles:all,room:label}
      }
    }
    if(y<sill-.22||y>=ceiling||z<entry||Math.hypot(x,z)>radius||
      Math.max(Math.abs(x),z)>bayR||(z< -9.96&&Math.abs(x)>throat))return;
    if(partitions.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d))return;
    const room=rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
    return {name:'Coit Tower',plans,id:floor.id,x,z,planAngle:-yaw,obstacles:all,
      room:room?.name||(z< -8.02&&Math.abs(x)>throat?rest:gallery)};
  };
}
export default plan;
export function covers(b,x,z){
  const ring=b.rim?.[0];
  return Math.hypot(b.x-x,b.z-z)<12.2 && (!ring?.length||ring.every(([u,v])=>Math.hypot(u-x,v-z)<19));
}
export function contacts(p,solids,o,cx,cz,floor,node,district){
  const X=cx+o.x,Z=cz+o.z,Y=o.y+floor;
  solids.add(round(X,Z,11.3,Y-6,Y+sill));
  for(const plate of plates)solids.add(plateContact(plate,X,Y,Z))
  for(const q of build){
    const {x,z,w,d,lo,hi,angle,stair}=q
    solids.add(box(X+x*cos+z*sin,Z-x*sin+z*cos,w/2,d/2,yaw+angle,Y+lo,Y+hi,
      'smooth',{noGrip:true,stair}))
  }
  node?.userData.cab(solids,X,Z,Y)
  const c0=Math.cos(p.yaw),s0=Math.sin(p.yaw);
  for(const [x,y,z,w,h,d] of obstacles)
    solids.add(box(X+x*c0+z*s0,Z-x*s0+z*c0,w/2,d/2,p.yaw,Y+y,Y+y+h));
  for(const [x,z,w,d] of lintels)
    solids.add(box(X+x*c0+z*s0,Z-x*s0+z*c0,w,d,p.yaw,Y+head,Y+ceiling));
  for(let i=0;i<segments;i++){
    if(bay(i))continue;
    const a=p.yaw-(i+.5)*step,r=radius*Math.cos(step/2)-.12;
    solids.add(box(X-r*Math.sin(a),Z-r*Math.cos(a),radius*Math.sin(step/2)+.01,.12,
      a,Y+(i===0||i===segments-1?head:sill),Y+ceiling));
  }
  for(let j=1;j<4;j++){
    const a=p.yaw-j*Math.PI/2;
    solids.add(box(X-bayR*Math.sin(a),Z-bayR*Math.cos(a),bayW,.11,a,Y+sill,Y+ceiling));
  }
  node?.userData.bindLeaves(Y,(x,z,w)=>{
    const leaf=solids.add(box(X+x*c0+z*s0,Z-x*s0+z*c0,w/2,.045,yaw,Y+sill,Y+head,
      'smooth',{noGrip:true,sweepRadius:w+.18}));
    return (u,v,angle)=>{
      leaf.x=X+u*c0+v*s0;leaf.z=Z-u*s0+v*c0;
      leaf.c=Math.cos(yaw+angle);leaf.s=Math.sin(yaw+angle);
    };
  });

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
  ring(-6,11.3,sill,11.3,stone);
  const wing=new T.Group();
  wing.rotation.y=yaw;root.add(wing);
  const live=[]
  root.userData.mapAt=galleryPlan(live);
  // Speckled aggregate and scored joints, generated once at mount.
  const pixels=new Uint8Array(128*128*4);
  for(let i=0;i<128*128;i++){
    const n=i%128<2||i<256?-26:((i*73^(i>>4)*177)%23)-11;
    pixels.set([185+n,172+n,150+n,255],4*i);
  }
  const tile=new T.DataTexture(pixels,128,128);
  tile.colorSpace=T.SRGBColorSpace;tile.wrapS=tile.wrapT=T.RepeatWrapping;
  tile.generateMipmaps=true;tile.minFilter=T.LinearMipmapLinearFilter;
  tile.magFilter=T.LinearFilter;tile.repeat.set(24,24);tile.needsUpdate=true;
  const deck=new T.Mesh(new T.CircleGeometry(11.3,segments),new T.MeshLambertMaterial({map:tile}));
  deck.rotation.x=-Math.PI/2;deck.position.y=sill;deck.receiveShadow=true;wing.add(deck);
  const clear=new T.MeshStandardMaterial({color:0xbadade,transparent:true,opacity:.23,
    roughness:.18,depthWrite:false,side:T.DoubleSide});
  function pane(parent,id,x,y,z,w,h,a=0){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),clear);
    mesh.name=id;mesh.position.set(x,y,z);mesh.rotation.y=a;
    mesh.userData.glass=true;mesh.userData.lightSource=false;parent.add(mesh);
  }
  // Three planar bays. Omit the corresponding drum facets on both skins.
  for(let j=1;j<4;j++){
    const a=j*tau/4,lo=1.65,hi=4.36;
    const section=(l,r,y,h,col)=>{
      for(const d of [bayR-.11,bayR+.11])panel(a,d,(l+r)/2,(r-l)/2,y,h,col);
      for(const x of [l,r])face(pt(a,bayR-.11,y,x),pt(a,bayR+.11,y,x),
        pt(a,bayR+.11,h,x),pt(a,bayR-.11,h,x),col);
      for(const k of [y,h])face(pt(a,bayR-.11,k,l),pt(a,bayR+.11,k,l),
        pt(a,bayR+.11,k,r),pt(a,bayR-.11,k,r),col);
    };
    section(-bayW,bayW,sill,lo,stone);section(-bayW,bayW,hi,ceiling,sand);
    for(const x of [-2,0,2]){
      section(x-.64,x-.57,lo,hi,metal);section(x+.57,x+.64,lo,hi,metal);
      pane(wing,'coit-bay-'+j+'-'+x,...pt(a,bayR,(lo+hi)/2,x),1.14,hi-lo,-a);
    }
    for(const [l,r] of [[-bayW,-2.64],[-1.36,-.64],[.64,1.36],[2.64,bayW]])
      section(l,r,lo,hi,cream);
    for(const side of [-1,1]){
      const edge=a+side*2*step;
      face(pt(edge,11,sill),pt(a,bayR-.11,sill,side*bayW),
        pt(a,bayR-.11,ceiling,side*bayW),pt(edge,11,ceiling),stone);
    }
    for(let i=-2;i<2;i++){
      const u=a+i*step,v=u+step;
      face(pt(u,radius,ceiling),pt(v,radius,ceiling),
        pt(a,bayR,ceiling,radius*Math.sin((i+1)*step)),pt(a,bayR,ceiling,radius*Math.sin(i*step)),sand);
    }
  }
  for(const q of plates){
    const edge=(j,h,hole)=>{
      const a=j*facet,c=Math.cos(a),s=Math.sin(a)
      const r=hole?outer/Math.max(Math.abs(c),Math.abs(s)):q.r
      return [r*c,h,r*s]
    }
    for(let j=0;j<96;j++){
      const A=edge(j,q.hi,true),B=edge(j+1,q.hi,true)
      const C=edge(j+1,q.hi,false),D=edge(j,q.hi,false)
      const A0=edge(j,q.lo,true),B0=edge(j+1,q.lo,true)
      const C0=edge(j+1,q.lo,false),D0=edge(j,q.lo,false)
      face(A,B,C,D,0xbfae93);face(D0,C0,B0,A0,0xd6c7af)
      face(A0,B0,B,A,stone);face(C0,D0,D,C,stone)
    }
  }
  for(const q of build){
    if(q.col===null)continue
    const {x,z,w,d,lo,hi,col,angle}=q
    if(!angle){slab(x,z,w/2,d/2,lo,hi,col);continue}
    const A=Math.cos(angle),B=Math.sin(angle)
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(A*u*w+B*v*d)/2,lo,z+(A*v*d-B*u*w)/2])
    const up=corners.map(([u,_,v])=>[u,hi,v])
    face(...corners,col);face(...up,col)
    for(let i=0;i<4;i++){const j=(i+1)%4;face(corners[i],corners[j],up[j],up[i],col)}
  }
  for(const [x,z,b,h] of windows)pane(wing,'coit-view',x,(49.2+h)/2,z,.217,h-49.2,-b)
  for(let i=0;i<segments;i++){
    if(i%12<2||i%12>=10)continue
    face(pt(i*step,radius,ceiling),pt((i+1)*step,radius,ceiling),
      pt((i+1)*step,radius,9.35),pt(i*step,radius,9.35),sand)
  }
  for(let i=0;i<segments;i++){
    if(bay(i))continue;
    const a=i*step,b=a+step,door=i===0||i===segments-1;
    const low=door?head:sill;
    face(pt(a,radius,low),pt(b,radius,low),pt(b,radius,ceiling),pt(a,radius,ceiling),sand);
    if(!door){
      face(pt(a,11,sill),pt(b,11,sill),pt(b,11,ceiling),pt(a,11,ceiling),i%2?0xd5c6aa:0xd8caaf);
      face(pt(a,10.99,sill),pt(b,10.99,sill),pt(b,10.99,1.24),pt(a,10.99,1.24),shade);
    }
  }
  function slab(x,z,w,d,y,h,col){
    const A=[x-w,y,z-d],B=[x+w,y,z-d],C=[x+w,y,z+d],D=[x-w,y,z+d];
    const up=([u,_,v])=>[u,h,v];
    for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]])face(a,b,up(b),up(a),col);
    face(up(A),up(B),up(C),up(D),col);face(A,B,C,D,col);
  }
  for(const [x,z,w,d,col] of partitions)slab(x,z,w,d,sill,ceiling,col);
  for(const [x,z,w,d] of lintels)slab(x,z,w,d,head,ceiling,sand);
  for(const side of [-1,1]){
    slab(side*(throat+.12),-11.14,.12,.26,sill,head,bronze);
    slab(side*1.18,-9.55,.045,1.58,sill,sill+.006,shade);


  }

  for(const [x,z,w,d,h] of furniture){
    const desk=x<0&&z>0;
    slab(x,z,w-.035,d-.035,sill,sill+h-.07,desk?0x805139:cream);
    slab(x,z,w,d,sill+h-.07,sill+h,desk?0x523e30:0xecece2);
    if(desk){
      for(let k=-2;k<=2;k++)
        slab(x+.06*k,z,.025,.13,sill+h,sill+h+.045,bronze);
    }else{
      slab(x,z,w*.67,d*.65,sill+h,sill+h+.008,shade);
      if(h>.7)slab(x+Math.sign(x)*.17,z,.023,.025,sill+h,sill+h+.21,metal);
      else slab(x,z-.27,w,.09,sill+h,sill+.89,cream);
    }
  }
  const leaves=[],frame=new T.MeshStandardMaterial({color:metal,roughness:.44});
  const brass=new T.MeshStandardMaterial({color:bronze,metalness:.45});
  const assemblies=openings.flatMap(([x,z,w,dir])=>[-1,1].map(side=>[x,z,w,dir,side,false]));
  for(const side of [-1,1])assemblies.push([side*wc,-8.1,gap*2,-1,side,true]);
  for(const [x,z,w,dir,side,privateDoor] of assemblies){
    const hinge=new T.Group(),pivot=x+side*(privateDoor?w/2:w);
    hinge.position.set(pivot,sill,z);wing.add(hinge);
    const H=head-sill,mid=-side*w/2;
    function bar(u,y,v,width,height,depth,material=frame){
      const part=new T.Mesh(new T.BoxGeometry(width,height,depth),material);
      part.position.set(u,y,v);hinge.add(part);
    }
    for(const u of [-side*.045,-side*(w-.045)])bar(u,H/2,0,.09,H,.085);
    bar(mid,.23,0,w-.18,.46,.085);bar(mid,H-.06,0,w-.18,.12,.085);
    for(const v of [-.069,.069])bar(-side*(w-.062),1.14,v,.04,.49,.054,brass);
    if(privateDoor)bar(mid,(H+.34)/2,0,w-.18,H-.58,.055);
    else pane(hinge,'coit-leaf-'+dir+'-'+side,mid,(H+.34)/2,0,w-.18,H-.58);
    let sync,create
    const row=[]
    hinge.visible=false
    function pose(angle){
      const c=Math.cos(angle),s=Math.sin(angle)
      const a=pivot+mid*c,b=z-mid*s
      if(!sync){
        sync=create(pivot,z,w)
        live.push(row)
      }
      sync(a,b,angle)
      // Six-field map rectangles use the instantaneous projected extents.
      row.splice(0,6,a,sill,b,w*Math.abs(c)+.09*Math.abs(s),head-sill,w*Math.abs(s)+.09*Math.abs(c))
      hinge.rotation.y=angle
      hinge.visible=true
    }
    leaves.push({
      bind(make){
        sync=null;create=make
        hinge.visible=false
        const i=live.indexOf(row)
        if(i!==-1)live.splice(i,1)
      },
      tick(u,v){
        if(!create||!G.player?.pos)return
        const feet=G.player.pos.y-leafBase
        const here=feet<head&&feet+1.95>sill
        if(!here&&!sync){pose(0);return}
        const distance=Math.hypot(Math.max(0,Math.abs(u-x)-w),v-z);
        const open=privateDoor?1-T.MathUtils.smoothstep(Math.hypot(u-x,v-z),1.14,2):
          T.MathUtils.smoothstep(4.7-distance,0,2.55);
        const next=here?side*dir*Math.PI/2*open:0
        const margin=Math.max(.4,G.player.shape?.r||0)+.17
        const free=a=>{
          if(!here)return true
          const dx=u-pivot,dz=v-z
          const along=T.MathUtils.clamp(-side*(dx*Math.cos(a)-dz*Math.sin(a)),0,w)
          return Math.hypot(dx+side*along*Math.cos(a),dz-side*along*Math.sin(a))>margin
        }
        if(!sync){
          // No sweep from a nonexistent leaf. Retry each frame at this hinge only.
          for(const a of [next,0,side*dir*Math.PI/2])if(free(a)){pose(a);break}
          return
        }
        const old=hinge.rotation.y
        if(old===next)return
        for(let k=0;k<=48;k++)if(!free(old+(next-old)*k/48))return
        pose(next)
      }
    });
  }
  let leafBase
  root.userData.bindLeaves=(base,make)=>{
    leafBase=base
    const p=G.player?.pos
    for(const leaf of leaves)leaf.bind(make)
    if(p){
      const [u,v]=local(p.x-X,p.z-Z)
      for(const leaf of leaves)leaf.tick(u,v)
    }
  }
  // Original landscape bands around the central block. A dam, ochre
  // slopes and transmission towers mark the machine side of the entry.
  for(let j=0;j<4;j++){
    const a=j*tau/4,r=(j%2?5.65:5.85)+.012,w=j%2?5.85:5.65;
    const cut=j===0?mouth:j===3?west:0;
    function band(depth,low,high,tint){
      if(!cut)return panel(a,depth,0,w,low,high,tint);
      for(const side of [-1,1])panel(a,depth,side*(w+cut)/2,(w-cut)/2,low,high,tint);
      if(high>head)panel(a,depth,0,cut,head,high,tint);
    }
    band(r,1.24,4.38,0x8da7a5);
    const ridge=[2.4,3.55,3.1,3.72,2.87,3.36,3.86,3.25,2.5];
    for(let i=0;i<8;i++){
      const l=w*(i/4-1),u=l+w/4;
      if(cut&&l<cut&&u>-cut)continue;
      face(pt(a,r+.01,1.24,l),pt(a,r+.01,1.24,u),pt(a,r+.01,ridge[(i+j+1)%9],u),
        pt(a,r+.01,ridge[(i+j)%9],l),[0x8c7654,0x987652,0x68775d,0x757958][i%4]);
    }
    band(r+.02,1.05,1.25,shade);
    panel(a,r+.02,0,w,4.38,4.48,bronze);
    for(const x of [-3.7,3.7]){
      panel(a,r+.03,x,.13,2.64,3.23,metal);
      panel(a,r+.04,x,.22,2.93,3.17,bronze);
      panel(a,r+.05,x,.18,2.96,3.09,0xffedbe);
    }
  }
  for(const x of [1.56,2.65]){
    for(const k of [-1,1]){
      const foot=x+k*.34;
      face(pt(0,5.92,1.65,foot),pt(0,5.92,1.65,foot+.055),
        pt(0,5.92,4.17,x+.055),pt(0,5.92,4.17,x),metal);
    }
    for(const h of [3.68,3.98])panel(0,5.93,x,.36,h,h+.045,metal);
  }
  for(let i=0;i<6;i++)panel(0,5.94,-3.15+i*.33,.15,1.25,2.91-i*.065,0x637d80);
  panel(0,5.96,-2.33,1.02,2.9,3.1,stone);
  ring(9.35,11.42,9.75,11.42,cream);
  for(let j=0;j<4;j++){
    const a=j*tau/4;
    for(const x of j?[-3,-1,1,3]:[-2.56,2.56]){
      panel(a,11.46,x,.37,j?ceiling:1,9.35,cream);
      panel(a,11.47,x,.25,j?ceiling:1.2,9.1,sand);
    }
    if(j)for(const k of [-1,1])panel(a,bayR,k,.36,5.85,7.4,stone)
    else panel(a,bayR,0,.02,5.85,7.4,metal)
    const bandWidth=j?2.64:1.9
    for(const s of [-1,1])panel(a,bayR,s*(bayW+bandWidth)/2,(bayW-bandWidth)/2,ceiling,9.35,cream)
    panel(a,bayR,0,bandWidth,ceiling,5.85,cream)
    panel(a,bayR,0,bandWidth,7.4,9.35,cream)
    for(const x of j?[-2,0,2]:[-.96,.96]){
      const w=j?.64:.94;
      pane(wing,'keeper-window',...pt(a,bayR,6.625,x),2*w,1.55,-a)
      panel(a,bayR+.02,x,.035,5.85,7.4,metal)
      if(!j)panel(a,bayR,x,w,head,ceiling,metal)
    }
  }
  panel(0,11.45,0,1.02,7.62,8.95,bronze);
  for(const x of [-.94,.94])panel(0,11.36,x,.055,head,7.4,metal);
  for(const s of [-1,1]){

    for(let k=-3;k<=3;k++)panel(0,11.49,s*2.56+.078*k,.014,1.27,9,stone);
    for(let k=0;k<6;k++){
      const x=s*(.14+.12*k);
      panel(0,11.47,x,.052,8+.073*k,8.61+.047*k,sand);
    }
  }
  panel(0,11.15,3.64,.3,2.25,3.1,bronze);
  for(let i=0;i<7;i++){
    const y=sill-i*.15,r=-entry+i*.46;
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
  const glow=new T.MeshLambertMaterial({color:0xffedbe,emissive:0xffb968,emissiveIntensity:.7});
  const lights=new T.InstancedMesh(new T.SphereGeometry(.18,10,6),glow,8);
  for(let i=0;i<8;i++){
    const a=Math.floor(i/2)*tau/4;
    lights.setMatrixAt(i,new T.Matrix4().makeTranslation(...pt(a,(i&2?5.65:5.85)+.12,3,i%2?3.7:-3.7)));
  }
  lights.rotation.y=p.yaw;root.add(lights);
  lights.name='coit-gallery-sconces';lights.userData.lightSource=true;
  const pools=[];
  for(const [x,z] of [[0,-3.62],[-4,2.72],[-2.83,-9],[2.83,-9]]){
    const lamp=new T.Mesh(new T.CylinderGeometry(.24,.27,.11,16),glow);
    lamp.position.set(x,ceiling-.07,z);lamp.userData.lightSource=true;
    lamp.name='coit-ceiling-'+x;wing.add(lamp);
    if(z> -8){
      const light=new T.PointLight(0xffdfac,8,5.4,2);
      light.position.set(x,ceiling-.22,z);wing.add(light);pools.push(light);
    }
  }
  // Gate panels telescope into the header. Never open onto an empty shaft.
  const vessel=new T.MeshStandardMaterial({color:0x718185,roughness:.49,metalness:.52})
  for(const level of [3,4])for(const j of [-1,1]){
    const tank=new T.Mesh(new T.CylinderGeometry(.76,.76,2.42,24),vessel)
    tank.position.set(3.86,levels[level]+1.21,j*.96);wing.add(tank)
    for(const dy of [-.94,.94]){
      const band=new T.Mesh(new T.TorusGeometry(.755,.022,6,24),frame)
      band.rotation.x=Math.PI/2;band.position.y=dy;tank.add(band)
    }
  }
  const carriage=new T.Group()
  wing.add(carriage)
  function part(owner,x,y,z,w,h,d,mat){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
    mesh.position.set(x,y,z);owner.add(mesh)
    return mesh
  }
  const lining=new T.MeshStandardMaterial({color:0x816347,roughness:.68})
  part(carriage,0,-.075,0,2.1,.15,2.1,lining)
  part(carriage,0,2.32,0,2.1,.1,2.1,lining)
  part(carriage,0,2.259,0,.84,.02,.5,glow)
  const gates=[0,stop].map(i=>{
    const door=new T.Group();wing.add(door)
    const bars=Array.from({length:3},(_,k)=>part(door,0,0,-1.1+.026*(k-1),1.3,2.35/3,.024,lining))
    const row=[0,levels[i],-1.1,1.3,2.35,.1]
    live.push(row)
    return {y:levels[i],bars,row,open:i?0:1}
  })
  const upper=levels[stop]
  let y=sill,goal=sill,riding=false,last=0,base,X,Z,car,roof,registered=false
  function inGate(a,b,feet,g){
    const pad=Math.max(.4,G.player?.shape?.r||0)+.04
    return feet<g.y+2.35&&feet+1.95>g.y&&
      Math.hypot(Math.max(0,Math.abs(a)-.65),Math.max(0,Math.abs(b+1.1)-.05))<=pad
  }
  function carry(p){
    p.pos.y=base+y
    p.vel.y=0
    p.grounded=true
    p.airTime=0
    p.fallStart=p.pos.y
  }
  function syncCab(){
    carriage.position.y=y
    if(!car)return
    car.lo=base+y-.15;car.top=base+y
    roof.lo=base+y+2.27;roof.top=base+y+2.37
    for(const gate of gates){
      gate.bars.forEach((m,k)=>m.position.y=gate.y+2.35*((k+.5)+(3-k)*gate.open)/3)
      gate.hit.lo=base+gate.y+gate.open*2.35
      gate.hit.top=base+gate.y+2.35+gate.open*2.35/3
      gate.row[1]=gate.hit.lo-base
      gate.row[4]=gate.hit.top-gate.hit.lo
    }
  }
  const action={id:'coit-cab',kind:'lift',label:'Coit Tower',radius:.35,enabled:false,auto:false,
    use(){
      if(!registered||!root.parent||!action.enabled||G.player.seat||G.player.ride||G.player.climb?.on||G.mode!=='play'||G.uiHold||!G.player.grounded)return false
      const p=G.player.pos,[a,b]=local(p.x-X,p.z-Z)
      const gate=gates.find(g=>Math.abs(p.y-base-g.y)<.22)
      if(!gate||goal!==y||Math.abs(a)>.57||inGate(a,b,p.y-base,gate))return false
      if(Math.abs(b)<.52&&gate.open===1&&y===gate.y){
        riding=true;goal=y===sill?upper:sill
      }else if(b< -1.52&&b> -2.32&&gate.y!==y)goal=gate.y
      else return false
      action.enabled=false
      return true
    }}
  root.userData.cab=(store,x,z,h)=>{
    action.enabled=false
    X=x;Z=z;base=h
    const make=(d,w,r)=>store.add(box(X+d*sin,Z+d*cos,w,r,yaw,h,h+.01,'smooth',{noGrip:true}))
    car=make(0,1.05,1.05);roof=make(0,1.05,1.05)
    for(const gate of gates)gate.hit=make(-1.1,.65,.05)
    const p=G.player?.pos
    if(p){
      const [a,b]=local(p.x-X,p.z-Z),feet=p.y-h
      const cabin=Math.abs(a)<1.05&&Math.abs(b)<1.05
      const at=gates.find(g=>Math.abs(feet-g.y)<.26)
      const threshold=gates.find(g=>inGate(a,b,feet,g))
      const behind=b>=-1.05+Math.max(.4,G.player.shape?.r||0)-1e-5
      if(cabin&&feet>sill&&feet<upper&&
         (riding||!at||!G.player.grounded)&&(!threshold||behind)){
        // A new sculpture can replace the old one between stops.
        // Keep the supported feet, and any existing direction on a rebind.
        const onward=riding?goal:(feet<(sill+upper)/2?sill:upper)
        y=feet;goal=onward;riding=true
        for(const g of gates)g.open=0
        carry(G.player)
      }else if(threshold||cabin&&at){
        const dock=threshold||at
        goal=y=dock.y;riding=false
        for(const g of gates)g.open=Number(g===dock)
      }
    }
    syncCab()
  }
  root.addEventListener('removed',()=>{
    const j=G.interactables.indexOf(action)
    if(j>=0)G.interactables.splice(j,1)
    if(G.focus===action)G.focus=null
    action.enabled=false;registered=false
  })
  function ride(){
    if(!car||!G.player||!root.parent)return
    if(!registered||!G.interactables.includes(action)){G.interactables.push(action);registered=true}
    const now=performance.now(),dt=Math.min(.07,(now-last)/1000);last=now
    const p=G.player.pos,[a,b]=local(p.x-X,p.z-Z)
    action.enabled=false
    if(riding&&(Math.abs(a)>.97||Math.abs(b)>.97||Math.abs(p.y-base-y)>1.9)){
      riding=false
      if(gates.some(g=>g.open>0))goal=y
    }
    // A player stepping back across the sill cancels closure, including
    // the final contact update before dispatch. Never open an absent car.
    if(goal!==y&&gates.some(g=>g.y===y&&g.open>0&&inGate(a,b,p.y-base,g))){
      goal=y;riding=false
    }
    for(const g of gates){
      const wanted=goal===y&&y===g.y
      if(wanted)g.open=Math.min(1,g.open+dt*2)
      else if(!inGate(a,b,p.y-base,g))
        g.open=Math.max(0,g.open-dt*2)
    }
    if(riding&&goal!==y&&gates.some(g=>g.open>0))carry(G.player)
    if(goal!==y&&gates.every(g=>g.open===0)){
      const delta=Math.sign(goal-y)*Math.min(Math.abs(goal-y),dt*3.4)
      y=Math.abs(goal-y)<=dt*3.4?goal:y+delta
      if(riding){carry(G.player);if(y===goal)riding=false}
    }
    syncCab()
    if(goal!==y||!G.player.grounded||Math.abs(a)>.57)return
    for(const g of gates)if(Math.abs(p.y-base-g.y)<.22){
      if(inGate(a,b,p.y-base,g)||G.player.seat||G.player.ride||G.player.climb?.on)continue
      const inside=Math.abs(b)<.52&&g.open===1&&y===g.y
      if(!inside&&!(b< -1.52&&b> -2.32&&g.y!==y))continue
      action.enabled=true;action.prompt=inside?(y===sill?'Ride up':'Ride down'):'Call elevator'
      const d=inside?0:-1.62
      action.x=X+d*sin;action.z=Z+d*cos;action.y=base+g.y
    }
  }
  for(let i=0;i<crown;i++){
    part(wing,0,levels[i]+2.78,-1.26,.64,.12,.18,glow)
  }
  for(const x of [-5,5]){
    const lamp=new T.PointLight(0xffdfab,15,10,2)
    lamp.position.set(x,8.9,2);wing.add(lamp)
  }
  root.userData.animateHall=(x,z,night=0)=>{
    ride()
    const [u,v]=local(x-root.position.x,z-root.position.z);
    for(const leaf of leaves)leaf.tick(u,v);
    const dusk=T.MathUtils.clamp(Number(night)||0,0,1);
    glow.emissiveIntensity=.42+.67*dusk;
    const near=1-T.MathUtils.smoothstep(Math.hypot(u,v),15,31);
    for(const light of pools)light.intensity=(10+9*dusk)*near;
  };
  const stairs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0xb8aa98}),28);
  stairs.rotation.y=p.yaw;stairs.name='approach';stairs.count=0;stairs.visible=false;
  root.add(stairs);return root;
}

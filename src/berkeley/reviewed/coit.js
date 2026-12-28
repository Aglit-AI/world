// SF Planning 2017-015688FED, National Register nomination. Exterior estimates.
// Center and orientation registered to the summit, not the park map pin.
import {t} from '../../i18n.js';
import * as T from 'three';
import {round,box} from '../../climb/solids.js';
// SF Rec & Park, Coit Tower brochure p.2. Entrance-level proportions
// Scale and rectangular fits estimated from the city sheet, north down.
// Negative local X is west. Keep staff, stair and lift volumes closed.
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
wall(-2.55,5.65,-1.65,5.85);
wall(-5.65,-2.55,4.75,5.85);
wall(-5.65,-5.42,-1.65,-west);
wall(-5.65,-5.42,west,4.75);
lintels.push([-5.535,0,.115,west]);
for(const side of [-1,1]){
  const span=(a,b,z,v,col)=>wall(side>0?a:-b,side>0?b:-a,z,v,col);
  span(2.55,5.65,-5.85,-1.65);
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
function galleryPlan(){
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
  const floor={building:'coit',id:'1',revision:2,estimated:true,trainingEligible:false,
    source,y:sill,rooms,features,links:[],footprints,mapOrigin:'generated-collision',
    furniture:furniture.map(([x,z,w,d])=>[x,z,2*w,2*d]),
    doors:[...openings.map(([x,z,w])=>[x,z,2*w,0]),[-5.65,0,0,west*2],
      [-wc,-8.1,2*gap,0],[wc,-8.1,2*gap,0]]};
  const plans=[floor];
  return (u,v,y)=>{
    const [x,z]=local(u,v);
    if(y<sill-.22||y>=ceiling||z<entry||Math.hypot(x,z)>radius||
      Math.max(Math.abs(x),z)>bayR||(z< -9.96&&Math.abs(x)>throat))return;
    if(partitions.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d))return;
    const room=rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
    return {name:'Coit Tower',plans,id:floor.id,x,z,planAngle:-yaw,obstacles,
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
  solids.add(round(X,Z,radius,Y+ceiling,Y+9.75));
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
  node?.userData.bindLeaves((x,z,w)=>{
    const leaf=solids.add(box(X+x*c0+z*s0,Z-x*s0+z*c0,w/2,.045,yaw,Y+sill,Y+head,
      'smooth',{noGrip:true,sweepRadius:w+.18}));
    return (u,v,angle)=>{
      leaf.x=X+u*c0+v*s0;leaf.z=Z-u*s0+v*c0;
      leaf.c=Math.cos(yaw+angle);leaf.s=Math.sin(yaw+angle);
    };
  });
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
  ring(-6,11.3,sill,11.3,stone);
  const wing=new T.Group();
  wing.rotation.y=yaw;root.add(wing);
  root.userData.mapAt=galleryPlan();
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
  ring(ceiling,radius,ceiling,0,cream,segments);
  ring(ceiling,radius,9.35,radius,sand,segments);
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
    slab(side*.445,-1.68,.435,.025,sill,3.37,metal);
    slab(side*.94,-1.7,.045,.04,sill,3.48,bronze);
  }
  slab(0,-1.7,.98,.04,3.37,3.48,bronze);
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
    let sync;
    function pose(angle){
      hinge.rotation.y=angle;
      sync?.(pivot+mid*Math.cos(angle),z-mid*Math.sin(angle),angle);
    }
    leaves.push({
      bind(make){sync=make(pivot,z,w);pose(hinge.rotation.y)},
      tick(u,v){
        const distance=Math.hypot(Math.max(0,Math.abs(u-x)-w),v-z);
        const open=privateDoor?1-T.MathUtils.smoothstep(1.14,2,Math.hypot(u-x,v-z)):
          T.MathUtils.smoothstep(4.7-distance,0,2.55);
        pose(side*dir*Math.PI/2*open);
      }
    });
  }
  root.userData.bindLeaves=make=>leaves.forEach(leaf=>leaf.bind(make));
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
  ring(9.35,11.42,9.75,11.42,cream);ring(9.75,11.42,9.75,0,0x985e49);
  for(let j=0;j<4;j++){
    const a=j*tau/4;
    for(const x of j?[-3,-1,1,3]:[-2.56,2.56]){
      panel(a,11.46,x,.37,j?ceiling:1,9.35,cream);
      panel(a,11.47,x,.25,j?ceiling:1.2,9.1,sand);
    }
    for(const x of j?[-2,0,2]:[-.96,.96]){
      const w=j?.64:.94;
      panel(a,11.3,x,w,j?ceiling:head,7.4,metal);
      for(let k=3;k<5;k++)panel(a,11.32,x,w-.08,Math.max(ceiling,1.13+1.25*k),2.27+1.25*k,k%2?glass:0x526567);
      panel(a,11.34,x,.035,j?ceiling:head,7.4,metal);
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
  root.userData.animateHall=(x,z,night=0)=>{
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

// OSM 417682513 and ASUC Monitors Map pp 4–6 (Creative Lab, Feb 2023).
// Bancroft is UP on those diagrams. Room limits and heights are estimates.
// The single permanent Sproul installation owns all panes and contacts.
import * as T from 'three';
import {unionX,unionZ,unionSite,unionYaw,eshlemanRim,within,garageRamp} from './sproulFootprints.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {box as solid} from '../../../mechanics/climb/solids.js';
import {installLifts} from './libraryLifts.js';
import {addBench} from '../benches.js';

const c=Math.cos(unionYaw),s=Math.sin(unionYaw),id='cal-eshleman';
const heights=[0,4.51,8.41,12.31,16.21,20.11];
const bronze=0x424f58,cream=0xd9cfb8,aluminum=0xc7c9c5,clay=0xb3714d,concrete=0xbfbcb0;
const banks=[[-86,52,-1,'Lower Sproul'],[-79,68,1,'Bancroft west'],[-72,68,1,'Bancroft east']];
// ASUC p4 labels the west wing with its former tenant. Current operator
// https://studentunion.berkeley.edu/food/ and https://www.headlandsbrewing.com/oncampus
// Estimated passage-side bay and furniture. Keep the passage outdoors.
const west=[...eshlemanRim.slice(0,7),[-103,52],...eshlemanRim.slice(17)];
const wx=(west[6][0]+west[7][0])/2,wz=(west[6][1]+west[7][1])/2;
const yaw=Math.atan2(west[6][1]-west[7][1],west[7][0]-west[6][0]);
const wc=Math.cos(yaw),ws=Math.sin(yaw),lair='Headlands on Campus';
const bay=(along,out)=>[wx+wc*along+ws*out,wz-ws*along+wc*out];
const entries=[...banks,[wx,wz,1,lair,yaw]];
export const eshlemanDoors=entries.map(([u,v,dir,side,angle=0],i)=>{
  const [x,z]=unionSite(u,v);
  return {id:id+'-'+i,x,z,normal:unionYaw+angle+(dir<0?Math.PI:0),length:1.928,side,primary:i===0,approach:dir<0?7:4};
});
function plan(y,i){
  const level=String(i+1),rooms=[],features=[],doors=[];
  function space(kind,x,z,w,d,name=''){
    rooms.push({kind,x,z,w,d,name,id:id+'-'+level+'-'+rooms.length});
  }
  space('hall',-91,52,24,4,i?'Lift lobby':'Lower Sproul lobby');
  space('hall',-67,52,4,3);
  space('stairs',-67,55,4,7,'East stairs');
  space('hall',-81,56,14,6,'Study tables');
  if(!i){
    space('hall',-91,62,28,6,'Bancroft lobby');
    space('hall',-130.9,52,29.6,20.1,lair);
    Object.assign(rooms.at(-1),{visitRings:[west],labelAt:[-112,61],estimated:true});
    doors.push([wx,wz,0,1.928]);
    features.push({id:eshlemanDoors[3].id,x:wx,z:wz,kind:'exit',name:'Plaza passage',
      to:[],outdoors:true,publicEntry:true,estimated:true});
    for(const [n,[x,z,,side]] of banks.entries()){
      doors.push([x,z,1.928,0]);
      features.push({id:eshlemanDoors[n].id,x,z,kind:'exit',name:side,to:[],outdoors:true,publicEntry:true});
    }
  }
  const levels=['1','2','3','4','5'];
  for(const x of [-85.8,-82.6]){
    space('lift',x-1.5,56,3,2.55,'Lift');
    features.push({id:'esh-lift-'+x,x,z:56,kind:'lift',name:'Lift',liftDir:-1,to:levels});
    doors.push([x,56,1.56,0]);
  }
  features.push({id:'esh-stair',kind:'stairs',x:-65,z:55,name:'East stairs',to:levels.filter(k=>Math.abs(+k-i-1)===1)});
  return {id:level,name:'Floor '+level,floorLabel:level,building:id,revision:'esh-2',estimated:true,
    excerpt:true,trainingEligible:false,y,rooms,features,doors,footprints:[],stairs:[],lifts:[],furniture:[],mapOrigin:'generated-collision',
    source:'https://creativelab.berkeley.edu/wp-content/uploads/2023/02/Monitors-Map-MLK-Eshleman.pdf'};
}
function grain(mesh){
  const data=new Uint8Array(64*64*4);
  for(let j=0;j<4096;j++){
    const k=236+(j*j*13+j*37+(j>>6)*7)%20-(j<64||j%64===0?13:0);
    data.set([k,k,k,255],4*j);
  }
  const tex=new T.DataTexture(data,64,64);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  const g=mesh.geometry,{position:p,normal:n}=g.attributes;
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
  for(let j=0;j<p.count;j++)uv.setXY(j,Math.abs(n.getX(j))>.6?p.getZ(j):p.getX(j),
    Math.abs(n.getY(j))>.6?p.getZ(j):p.getY(j));
  g.setAttribute('uv',uv);mesh.material.map=tex;
  g.addEventListener('dispose',()=>tex.dispose());
}
// Lower Sproul Garage, 2465 Bancroft Way (https://eop.berkeley.edu/eop60).
// UC Parking & TDM Master Plan appendices PDF p.132, driveway #3, west
// of Eshleman. Fitted to the west return and DEM. The parking rows,
// clearance, ramp slope and extent shown here are inferred, not a survey.
function parking(root,kit,stop,light,gradeAt){
  const {west:l,east:r,north:n,south:s}=garageRamp;
  const x=(l+r)/2,w=r-l,run=s-n-3.5,mouth=gradeAt(x,s),y=mouth-3.85,depth=mouth-y;
  const roof=y+3.05,ink=0x23435a,yellow=0xe8b538;
  const plan={id:'B1',floorLabel:'B1',building:'cal-lower-sproul-garage',
    name:'Lower Sproul Garage',revision:'lower-sproul-1',estimated:true,excerpt:true,
    trainingEligible:false,y,rooms:[
      {id:'parking',kind:'hall',x:r,z:44,w:-70-r,d:17,name:'Parking'},
      {id:'apron',kind:'hall',x:l,z:44,w,d:n-44,name:'Turning apron'},
      {id:'drive',kind:'hall',x:l,z:n,w,d:s-n,name:'Bancroft ramp'}],
    features:[{id:'lower-sproul-ramp',x,z:s,kind:'exit',name:'Bancroft Way',to:[],outdoors:true,publicEntry:true}],
    doors:[[x,s,w,0]],footprints:[],stairs:[],lifts:[],furniture:[],mapOrigin:'generated-collision',
    source:'https://eop.berkeley.edu/eop60'};
  const plans=[plan];
  function block(u,v,a,b,h=3.05,col=concrete){
    kit.box(col,u,y+h/2,v,a,h,b);
    stop(u,y,v,a,h,b);
    plan.footprints.push({kind:'partition',points:[[u-a/2,v-b/2],[u+a/2,v-b/2],
      [u+a/2,v+b/2],[u-a/2,v+b/2]]});
  }
  // Continuous, open-topped ramp. Two retaining walls, no crosswise
  // collider. The inclined stripes and slab use the same plane as feet.
  // The street DEM settles after the campus is mounted. Follow its
  // grade at the curb, leaving a level landing through the sidewalk.
  const drive=miniature(),ivory=0xe9e5d7;
  let west=mouth,mid=mouth,east=mouth;
  const rampY=(u,v)=>{
    const edge=mid+(u<x?west-mid:east-mid)*Math.abs(u-x)*2/w;
    return y+Math.min(1,(v-n)/run)*(edge-y);
  };
  for(const [u,a,h,col] of [[x,w,0,0x777976],[x,.11,.009,yellow],[l+1.38,.09,.009,ivory]]){
    drive.surface(4,4,(i,j)=>[u+(i-.5)*a,h,n+j*run,col],false);
    drive.surface(4,1,(i,j)=>[u+(i-.5)*a,h,n+run+j*3.5,col],false);
  }
  const pavement=drive.mesh(root).geometry,p=pavement.attributes.position;
  const stripeHeights=Array.from({length:p.count},(_,i)=>p.getY(i));
  function update(initial=false){
    const a=gradeAt(l,s),b=gradeAt(x,s),d=gradeAt(r,s);
    if(!initial&&a===west&&b===mid&&d===east)return;
    west=a;mid=b;east=d;
    for(let i=0;i<p.count;i++)p.setY(i,rampY(p.getX(i),p.getZ(i))+stripeHeights[i]);
    p.needsUpdate=true;
    pavement.computeVertexNormals();
    pavement.computeBoundingSphere();
  }
  update(true);
  for(const u of [l-.15,r+.15]){
    block(u,(n+s)/2,.3,s-n,depth+.82,0xb2aea3);
    kit.box(cream,u,mouth+.855,(n+s)/2,.36,.07,s-n);
    for(let i=0;i<=6;i++)kit.box(bronze,u,mouth+1.08,n+i*(s-n)/6,.06,.46,.06);
    kit.box(bronze,u,mouth+1.31,(n+s)/2,.08,.08,s-n);
    kit.box(yellow,u,mouth+.4,s+.012,.26,.78,.024);
    kit.box(ink,u,mouth+1.6,s-.7,.22,3.2,.24);
    stop(u,mouth,s-.7,.22,3.2,.24);
  }
  // Keep the full street approach visible from Bancroft.
  kit.box(ink,x,mouth+3.47,s-.7,w+.6,.94,.3);
  kit.box(yellow,x,mouth+3.024,s-.544,w+.58,.047,.02);
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=112;
  const ctx=canvas.getContext('2d');
  if(ctx){
    ctx.fillStyle='#ffcc4e';ctx.fillRect(8,9,94,94);
    ctx.fillStyle='#203d51';ctx.font='bold 87px sans-serif';ctx.fillText('P',26,88);
    ctx.fillStyle='#ffffff';ctx.font='bold 61px sans-serif';
    ctx.fillText('LOWER SPROUL GARAGE',132,78,866);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(w+.3,.89),new T.MeshBasicMaterial({map,alphaTest:.4}));
    sign.position.set(x,mouth+3.48,s-.54);
    sign.name=plan.name;sign.geometry.addEventListener('dispose',()=>map.dispose());root.add(sign);
  }
  // Split slab at the driveway. Keep the street and plaza above intact.
  for(const [a,b,end] of [[l,r,n],[r,-70,61]]){
    const u=(a+b)/2,v=(end+44)/2;
    kit.box(0x777976,u,y-.12,v,b-a,.24,end-44);
    kit.box(0xb4b1a8,u,roof+.12,v,b-a,.24,end-44);
    stop(u,roof,v,b-a,.24,end-44);
  }
  block(l-.15,(44+n)/2,.3,n-44);
  block((-70+l)/2,43.85,-70-l,.3);
  block(-69.85,52.5,.3,17);
  block((r-70)/2,61.15,-70-r,.3);
  // Leave a turning apron around the end of the ramp.
  for(let i=0;i<=21;i++){
    const u=-130+i*2.8;
    for(const v of [46.65,58.35]){
      kit.box(ivory,u,y+.007,v,.08,.014,5.12);
      if(i<21)block(u+1.4,v+(v<50?-1.9:1.9),1.62,.18,.14,0xcac6b9);
      if(i%3===0){
        block(u,v,.42,.44);
        kit.box(yellow,u,y+.67,v,.43,.54,.45);
        kit.box(ink,u,y+1.04,v,.43,.2,.45);
      }
    }
    if(i%3===0){
      kit.box(0x9e9c91,u,roof-.12,52.5,.49,.24,17);
      light('garage/'+i,u-1.65,roof-.11,52.5,2.6,.24);
    }
  }
  light('garage/entry',x,roof-.11,51,3.5,.24);
  function surface(u,v,h){
    if(u>=l&&u<=r&&v>=n&&v<=s)return rampY(u,v);
    if(u>=l&&u<=-70&&v>=44&&v<=(u<r?n:61)&&Math.abs(h-y)<1.7)return y;
  }
  return {surface,plans,plan,roof,update};
}

export function eshleman(world,origin,store,grade,ground){
  const root=new T.Group(),kit=miniature(),panes=miniature(),parts=[],lamps=miniature(),fixtures=[];
  const floor=grade+.095,base=origin.y+floor,ox=origin.x+unionX,oz=origin.z+unionZ;
  root.name='Eshleman Hall';
  root.position.set(unionX,floor,unionZ);root.rotation.y=unionYaw;
  const plans=heights.slice(0,5).map(plan),poses=[],paths=[];
  const box=(x,y,z,w,h,d,tone,angle=0)=>kit.box(tone,x,y,z,w,h,d,0,angle);
  function stop(x,y,z,w,h,d,angle=0,kind='smooth',more){
    const [a,b]=unionSite(x,z);
    return store.add(solid(origin.x+a,origin.z+b,w/2,d/2,unionYaw+angle,base+y,base+y+h,kind,
      more??(kind==='smooth'?{noGrip:true}:null)));
  }
  function wall(x,y,z,w,h,d,tone,angle=0){
    box(x,y+h/2,z,w,h,d,tone,angle);
    stop(x,y,z,w,h,d,angle);
    for(const f of plans)if(y<=f.y+1&&y+h>f.y+1){
      const a=Math.cos(angle),b=Math.sin(angle);
      f.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
        [x+(i*w*a+j*d*b)/2,z+(j*d*a-i*w*b)/2])});
    }
  }
  function pane(target,list,key,x,z,X,Z,lo,hi){
    list.push({id:id+'/'+key,first:list.length*6,count:6,estimated:true});
    target.surface(1,1,(u,v)=>[x+(X-x)*u,lo+v*(hi-lo),z+(Z-z)*u,0x82adbf],false);
  }
  function light(key,x,y,z,w,d){
    fixtures.push({id:id+'/'+key,position:[x,y,z],control:'room',lightSource:true,estimated:true});
    lamps.box(0xfff7dc,x,y,z,w,.044,d);
  }
  function curtain(x,z,X,Z,lo,hi,key,collide=true){
    const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),a=Math.atan2(-dz,dx);
    const count=Math.max(1,Math.round(len/1.72)),t=.043;
    if(collide)stop((x+X)/2,lo,(z+Z)/2,len,hi-lo,.096,a);
    for(let i=0;i<count;i++){
      const p=i/count,q=(i+1)/count;
      box(x+dx*p,(lo+hi)/2,z+dz*p,t,hi-lo,.105,bronze,a);
      pane(panes,parts,key+'/'+i,x+dx*(p+t/len/2),z+dz*(p+t/len/2),
        x+dx*(q-t/len/2),z+dz*(q-t/len/2),lo+.056,hi-.056);
    }
    for(const y of [lo+.028,hi-.028])box((x+X)/2,y,(z+Z)/2,len,.056,.086,bronze,a);
  }
  // The upper floors span the public outdoor passage. Leave it open
  // below the 4.51 m plate. Keep the original irregular survey perimeter.
  function deck(ring,y,thick,holes=[]){
    const vectors=points=>points.map(([x,z])=>new T.Vector2(x,z));
    const cuts=holes.map(([x,z,X,Z])=>[[x,z],[X,z],[X,Z],[x,Z]]);
    const points=ring.concat(...cuts);
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(vectors(ring),cuts.map(vectors))){
      const [a,b,d]=[points[i],points[j],points[k]];
      for(const [h,L,R] of [[y,b,d],[y-thick,d,b]]){
        kit.surface(1,1,(u,v)=>{
          const p=v?R:u?L:a;
          return [p[0],h,p[1],concrete];
        },false);
      }
    }
    const worldRim=ring.map(([x,z])=>{const [u,v]=unionSite(x,z);return [origin.x+u,origin.z+v]});
    stop(-95,y-thick,61,74,thick,26,0,'roof',{footprint:(x,z)=>{
      const u=c*(x-ox)-s*(z-oz),v=s*(x-ox)+c*(z-oz);
      for(const [a,b,A,B] of holes)if(u>a&&u<A&&v>b&&v<B)return false;
      return within(worldRim,x,z);
    }});
  }

  for(let i=0;i<west.length;i++){
    const [x,z]=west[i],[X,Z]=west[(i+1)%west.length];
    // The survey drops about 4 m towards the west corner. Return
    // the exposed plinth down to grade without filling the passage.
    const len=Math.hypot(X-x,Z-z),angle=Math.atan2(z-Z,X-x);
    box((x+X)/2,-2.54,(z+Z)/2,len,4.72,.18,concrete,angle);
    stop((x+X)/2,-4.9,(z+Z)/2,len,4.72,.18,angle);
    if(i===6){
      const a=bay(-1.08,0),b=bay(1.08,0);
      curtain(x,z,...a,0,4.27,'west/left');
      curtain(...b,X,Z,0,4.27,'west/right');
      curtain(...a,...b,2.55,4.27,'west/head');
      for(const k of [-1,1]){
        const [u,v]=bay(k*1.055,0);
        box(u,1.275,v,.05,2.55,.137,aluminum,yaw);
      }
    }else curtain(x,z,X,Z,-.18,4.27,'west/'+i);
  }
  deck(west,0,.42);
  // An inset apron meets the court side of the passage at the same
  // elevation as the lobby slab. No door between separate tenancies.
  const apron=[bay(-5.3,0),bay(5.3,0),bay(5.3,7),bay(-5.3,7)];
  deck(apron,0,.76);
  for(let i=1;i<4;i++){
    const [x,z]=apron[i],[a,b]=apron[(i+1)%4];
    wall((x+a)/2,-1.02,(z+b)/2,Math.hypot(x-a,z-b),1.02,.07,concrete,Math.atan2(z-b,a-x));
  }
  const furnishings=plans[0].furniture;
  // Keep the direct aisle at z=61.05 between the communal tables.
  for(const u of [-109,-115,-121])for(const v of [56.75,65.12]){
    box(u,.765,v,3.35,.09,.94,0xac7244);
    for(const du of [-1.24,1.24])box(u+du,.36,v,.18,.72,.75,bronze);
    stop(u,0,v,3.35,.81,.94,0,'thing');
    furnishings.push([u,v,3.35,.94]);
    for(const k of [-1,1]){
      const d=v+k*1.16;
      box(u,.47,d,2.78,.1,.47,0xa56b45);
      for(const du of [-1,1])box(u+du,.21,d,.12,.42,.385,bronze);
      stop(u,0,d,2.78,.52,.47,0,'thing');
      furnishings.push([u,d,2.78,.47]);
      const [a,b]=unionSite(u,d);
      addBench(root,new T.Matrix4().makeRotationY(unionYaw+(k>0?Math.PI:0)).setPosition(a,floor,b),origin);
    }
    light('headlands/'+u+'/'+v,u,3.32,v,2.4,.29);
    for(const du of [-.9,.9])box(u+du,3.81,v,.025,.94,.025,bronze);
  }
  wall(-124.68,0,61.05,1.05,1.06,10.42,0x85543a);
  box(-124.68,1.1,61.05,1.19,.08,10.6,0x403c37);
  for(let j=-4;j<=4;j++){
    const d=61.05+j*.61;
    box(-124.8,1.39,d,.08,.5,.08,aluminum);
    box(-124.69,1.6,d,.26,.055,.055,bronze);
  }
  for(const d of [54.43,67.57])light('headlands/edge/'+d,-112,4.12,d,11.4,.18);

  for(let i=0;i<eshlemanRim.length;i++){
    const [x,z]=eshlemanRim[i],[X,Z]=eshlemanRim[(i+1)%eshlemanRim.length];
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x);
    for(let j=1;j<5;j++){
      const lo=heights[j],hi=heights[j+1],sill=z>63?1.02:.58;
      box((x+X)/2,lo+(sill-.24)/2,(z+Z)/2,w,sill+.24,.26,z>63?cream:aluminum,a);
      curtain(x,z,X,Z,lo+sill,hi-.24,'upper/'+i+'/'+j);
      if(z>63&&w>6)for(let k=0;k<4;k++){
        box(x+(X-x)*.32+Math.sin(a)*.2,hi-.5-k*.22,z+(Z-z)*.32+Math.cos(a)*.2,w*.4,.065,.29,concrete,a);
      }
    }
    box((x+X)/2,20.03,(z+Z)/2,w,.32,.42,aluminum,a);
  }
  deck(eshlemanRim,20.11,.24);
  // Small, separately plated west wing. No false interior access from
  // the lobby, and no full-height solid underneath the through passage.
  for(let i=1;i<5;i++){
    const y=heights[i];
    deck(eshlemanRim,y,.24,[[-87.3,56,-84.3,58.55],[-84.1,56,-81.1,58.55],[-67,55,-63,62]]);
    wall(-91.08,y,57,.16,heights[i+1]-y-.24,10,cream);
    wall(-77,y,62.08,28,heights[i+1]-y-.24,.16,cream);
    wall(-62.92,y,57,.16,heights[i+1]-y-.24,10,cream);
    stop(-77,y,51.95,28,heights[i+1]-y,.1);
  }
  const ceiling=4.27;
  // Inset first-floor glass, cut around each bank. No sheet spans a pair.
  for(const dir of [-1,1]){
    const z=dir<0?52:68;
    let start=-91;
    for(const [i,[x,,side]] of banks.entries()){
      if(side!==dir)continue;
      curtain(start,z,x-1.08,z,0,ceiling,'side/'+i);
      curtain(x-1.08,z,x+1.08,z,2.55,ceiling,'head/'+i);
      for(const k of [-1,1])box(x+k*1.055,1.275,z,.05,2.55,.137,aluminum);
      start=x+1.08;
    }
    curtain(start,z,-63,z,0,ceiling,'end/'+dir);
  }
  curtain(-63,52,-63,68,0,ceiling,'east');
  wall(-91.1,0,60,.2,ceiling,16,concrete);
  for(let i=0;i<20;i++)for(let j=0;j<4;j++)
    box(-91.145,.52+j*1.053,52.2+i*.38+(j%2)*.15,.16,1.035,.33,concrete);
  // Finishes and aperture proportions from the two ODAC photographs.
  for(const [i,[x,z,dir,,angle=0]] of entries.entries()){
    const leaves=[],co=Math.cos(angle),si=Math.sin(angle);
    const place=(u,v)=>[x+u*co+v*si,z-u*si+v*co];
    for(const side of [-1,1]){
      const leaf=new T.Group(),trim=miniature(),glass=miniature(),ids=[];
      leaf.name=eshlemanDoors[i].id+(side<0?'/west':'/east');
      root.add(leaf);
      for(const k of [-1,1])trim.box(aluminum,k*.432,1.275,0,.09,2.51,.082);
      trim.box(aluminum,0,.135,0,.774,.23,.082);
      trim.box(aluminum,0,2.47,0,.774,.12,.082);
      trim.box(aluminum,0,1.07,-dir*.067,.774,.067,.052);
      trim.mesh(leaf);
      pane(glass,ids,leaf.name,-.387,0,.387,0,.25,2.41);
      sheet(glass,leaf,ids);
      const q=stop(x,0,z,.964,2.53,.19,angle,'smooth',{noGrip:true,sweepRadius:2.2});
      leaves.push((t,swing)=>{
        const a=swing*side*t*Math.PI/2;
        const [u,v]=place(side*(.964-.482*Math.cos(a)),side*.482*Math.sin(a));
        leaf.position.set(u,0,v);leaf.rotation.y=angle+a;
        q.x=ox+c*u+s*v;q.z=oz-s*u+c*v;
        q.c=Math.cos(unionYaw+angle+a);q.s=Math.sin(unionYaw+angle+a);
      });
    }
    let held=false,open=0,swing=dir;
    for(const pose of leaves)pose(0,swing);
    poses.push((u,v,h,dt)=>{
      const across=(u-x)*co-(v-z)*si,out=(u-x)*si+(v-z)*co;
      held=Math.abs(h)<1.9&&Math.abs(across)<(held?2.45:1.95)&&Math.abs(out)<(held?5:4.25);
      // Open away from the arriving walker. Keep that hinge direction
      // until both leaves reseat. Subdivide the arc for side approaches.
      if(!open&&held)swing=out>=0?-1:1;
      const next=T.MathUtils.clamp(open+(held?1:-1)*dt/.43,0,1);
      if(next===open)return;
      if(Math.abs(h)<1.9&&Math.abs(across)<1.55&&Math.abs(out)<1.55){
        const n=Math.ceil(Math.abs(next-open)*70);
        for(let j=1;j<=n;j++){
          const f=open+(next-open)*j/n,a=f*f*(3-2*f)*Math.PI/2;
          const co=Math.cos(a),si=Math.sin(a);
          for(const k of [-1,1]){
            const u=.964-k*across,v=swing*out;
            const along=u*co+v*si,normal=v*co-u*si;
            const margin=Math.hypot(Math.max(0,-along,along-.964),Math.max(0,Math.abs(normal)-.095));
            // A walker touching a closed leaf can still push it away.
            if(margin<.41&&!(open===0&&v<=0&&Math.abs(across)<.55))return;
          }
        }
      }
      open=next;
      for(const pose of leaves)pose(open*open*(3-2*open),swing);
    });
    // Pick out the moving entrance pair against the continuous glass.
    box(x,2.61,z,2.24,.12,.22,bronze,angle);
    box(x,2.544,z,1.93,.012,.195,aluminum,angle);
    if(!angle){
      wall(x+1.66,0,z+dir*.72,.19,1.1,.17,aluminum);
      box(x+1.66,.93,z+dir*.815,.135,.16,.02,bronze);
    }
  }
  function plate(x,X,z,Z,y){
    const a=(x+X)/2,b=(z+Z)/2;
    box(a,y-.12,b,X-x,.24,Z-z,concrete);
    stop(a,y-.24,b,X-x,.24,Z-z,0,'roof');
  }
  function flight(x,lo,hi){
    const count=Math.ceil(Math.abs(hi-lo)/.174),d=5/count;
    for(let k=0;k<count;k++){
      const h=lo+(hi-lo)*(k+.5)/count;
      box(x,h-.104,55+(k+.5)*d,1.92,.208,d,concrete);
      box(x,h+.002,55+(k+(hi>lo?.12:.88))*d,1.92,.004,.038,bronze);
    }
    stop(x,lo-.208,57.5,1.92,.208,5,0,'smooth',{tilt:hi-lo,thick:.208,noGrip:true});
    paths.push({x,lo,hi});
    for(const side of [-1,1]){
      const a=x+side*.925;
      kit.rod(bronze,[a,lo+.944,55],[a,hi+.944,60],.035);
      for(let j=0;j<=5;j++)box(a,lo+.458+(hi-lo)*j/5,55+j,.045,.93,.045,bronze);
      stop(a,lo,57.5,.074,.98,5,0,'smooth',{noGrip:true,tilt:hi-lo,thick:.98});
    }
  }
  // Two genuine shaft voids. The guard behind the half landing keeps
  // the lobby independent of the staircase and the shops.
  for(const [i,f] of plans.entries()){
    const y=f.y,h=heights[i+1]-y-.24;
    if(!i){
      plate(-91,-67,52,56,y);
      plate(-67,-63,52,55,y);
      plate(-91,-87.3,56,58.55,y);
      plate(-84.3,-84.1,56,58.55,y);
      plate(-81.1,-67,56,58.55,y);
      plate(-91,-67,58.55,62,y);
      plate(-91,-63,62,68,y);
    }
    wall(-89.2,y,59,3.6,h,6,cream);
    wall(-84.15,y,60.275,5.9,h,3.45,cream);
    wall(-81.1,y,60.275,.2,h,3.45,concrete);
    wall(-67.08,y,58.49,.16,h,7.02,concrete);
    if(!i)wall(-65,y,61.94,4,.12+h,.12,concrete);
    wall(-63.065,y,58.45,.13,h,6.9,cream);
    if(i<4){
      const high=heights[i+1],mid=(y+high)/2;
      flight(-66,y,mid);flight(-64,high,mid);
      plate(-67,-63,60,61.88,mid);
      // The outer lane returns to the level above. Close only the
      // unsupported end at the lowest and highest stops.
      if(!i)wall(-64,y,55,1.94,1.04,.08,bronze);
    }else wall(-66,y,55,1.94,1.04,.08,bronze);
    // Landing seat and work table clear of the two lift queues.
    for(const x of [-77,-73]){
      box(x,y+.47,57.34,2.12,.10,.53,0xa56b45);
      box(x,y+.212,57.34,1.84,.42,.39,bronze);
      stop(x,y,57.34,2.12,.52,.53,0,'thing');
      f.furniture.push([x,57.34,2.12,.53]);
      const [a,b]=unionSite(x,57.34);
      const matrix=new T.Matrix4().makeRotationY(unionYaw);
      matrix.scale(new T.Vector3(2.12/2.78,1,1));
      matrix.setPosition(a,floor+y,b);
      addBench(root,matrix,origin);
      box(x,y+.79,58.76,2.19,.09,.83,0xc59665);
      for(const dx of [-.88,.88])box(x+dx,y+.3725,58.76,.095,.745,.71,bronze);
      stop(x,y,58.76,2.19,.835,.83,0,'thing');
      f.furniture.push([x,58.76,2.19,.83]);
    }
    for(const x of [-89,-85,-81,-77,-73,-69,-65])light(f.id+'/hall/'+x,x,y+h-.04,53.97,.135,2.35);
    for(const x of [-78,-74,-70])light(f.id+'/tables/'+x,x,y+h-.04,58.4,.15,3.2);
    if(!i)for(const x of [-89,-85,-81,-77,-73,-69,-65])light('1/south/'+x,x,y+h-.04,64.9,.15,3.4);
  }
  const levels=plans.map(f=>f.id);
  const lifts=installLifts({T,root,box,wall,zone:()=>{},base,plans,
    liftBanks:[{id:'esh-main',xs:[-85.8,-82.6],z:56,dir:-1,levels}]});
  lifts.bind((x,z)=>stop(x,0,z,1.56,2.56,.12));
  // Covered east-west frontage, orange soffit, narrow lit strips.
  box(-86,4.18,50.04,14,.18,3.92,clay);
  for(const x of [-92,-89,-86,-83,-80])light('canopy/'+x,x,4.065,49.99,.122,2.73);
  for(const x of [-92.6,-79.4]){
    kit.rod(concrete,[x,-.34,48.65],[x,4.09,48.65],.31);
    stop(x,-.34,48.65,.59,4.43,.59,0,'wall');
  }
  for(const y of [4.51,8.41,12.31,16.21]){
    plate(-93,-79,48.1,50.1,y);
    box(-86,y+.98,48.16,14,.076,.08,bronze);
    for(let k=0;k<=7;k++)box(-92.965+k*1.99,y+.47,48.16,.052,.94,.052,bronze);
    stop(-86,y,48.16,14,1.018,.08);
  }
  const sign=document.createElement('canvas');
  sign.width=1024;sign.height=128;
  const ctx=sign.getContext('2d');
  if(ctx){
    ctx.fillStyle='#29292a';ctx.font='bold 83px sans-serif';ctx.textAlign='center';
    ctx.fillText('ESHLEMAN HALL',512,94,988);
    const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace;
    const text=new T.Mesh(new T.PlaneGeometry(6.6,.825),new T.MeshLambertMaterial({map,alphaTest:.4}));
    text.name='Eshleman Hall · west return';text.position.set(-91.24,2.55,56.3);text.rotation.y=-Math.PI/2;
    text.geometry.addEventListener('dispose',()=>map.dispose());root.add(text);
  }
  const garage=parking(root,kit,stop,light,(u,v)=>ground(...unionSite(u,v))-floor+.055);
  const body=kit.mesh(root);
  grain(body);
  const glass=sheet(panes,root,parts);glass.material.opacity=.25;
  const fixture=lamps.mesh(root);
  Object.assign(fixture.userData,{id:id+'/strips',lightSource:true,control:'room',components:fixtures});
  fixture.material.emissive.setHex(0xffe5bf);
  const night=world.userData.eshlemanNight;
  // Shared night control, one emitter batch and one bounded material
  // contribution on the same side of each floor and service core.
  if(night){
    fixture.material.onBeforeCompile=shader=>{
      shader.uniforms.eshNight=night;
      shader.fragmentShader='uniform float eshNight;\n'+shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(.46,1.08,eshNight);');
    };
    body.material.onBeforeCompile=shader=>{
      shader.uniforms.eshNight=night;
      const vary='varying vec3 eshLocal;\n';
      shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n eshLocal=position;');
      shader.fragmentShader=vary+'uniform float eshNight;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
        vec3 p=eshLocal;
        if(p.x>-93.1&&p.x<-63.&&p.z>48.1&&p.z<68.&&p.y>=-.1&&p.y<19.87){
          float slab=p.y<4.5?0.:4.51+3.9*floor((p.y-4.5)/3.9);
          float below=slab+(slab==0.?4.23:3.62)-p.y;
          vec2 lamp=vec2(-89.+4.*clamp(floor((p.x+91.)/4.),0.,6.),53.97);
          bool lit=p.z>=52.&&p.z<56.;
          if(p.z<52.&&slab==0.&&p.x< -79.){
            lit=true;
            lamp=vec2(-92.+3.*clamp(floor((p.x+93.5)/3.),0.,4.),49.99);
          }else if(p.z>=56.&&p.z<62.&&p.x> -81.&&p.x< -67.){
            lit=true;
            lamp=vec2(-78.+4.*clamp(floor((p.x+80.)/4.),0.,2.),58.4);
          }else if(p.z>=62.&&slab==0.){lit=true;lamp.y=64.9;}
          if(lit){
            vec2 d=p.xz-lamp;
            float pool=smoothstep(.02,.36,below)/(1.+.23*dot(d,d)+.04*below*below);
            outgoingLight+=diffuseColor.rgb*vec3(1.,.87,.66)*pool*mix(.29,.85,eshNight);
          }
        }
        #include <opaque_fragment>
      `);
    };
  }
  world.add(root);
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)];
  const close=(x,z)=>Math.abs(x-ox+88)<39&&Math.abs(z-oz-71)<27;
  const nearest=h=>plans.reduce((a,b)=>Math.abs(a.y-h)<Math.abs(b.y-h)?a:b);
  const find=(f,x,z)=>f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d&&
    (!r.visitRings||within(west,x,z)));
  const nearGarage=(x,z)=>x>ox-137&&x<ox-54&&z>oz+51&&z<oz+115;
  let last=0,awake=false,parkingView=false;
  function garageCamera(x,y,z,bx,by,bz,dist){
    if(by<=0)return dist;
    const limit=(base+garage.roof-y-.22)/by;
    return Math.min(dist,Math.max(.35,limit));
  }
  world.userData.eshleman={
    update(x,z,y){
      if(nearGarage(x,z))garage.update();
      if(!awake&&!close(x,z))return;
      const [u,v]=local(x,z),h=y-base,now=performance.now(),dt=Math.min(.075,(now-last)/1000);
      last=now;
      awake=close(x,z);
      for(const pose of poses)pose(u,v,h,awake?dt:1);
      lifts.tick(u,v,h,awake);
    },
    get visitCameraLimit(){return parkingView?garageCamera:undefined},
    surface(x,z,y){
      if(nearGarage(x,z)){
        const [u,v]=local(x,z),level=garage.surface(u,v,y-base);
        if(level!=null)return base+level;
      }
      if(!close(x,z))return;
      const [u,v]=local(x,z),h=y-base;
      if(Math.abs(h)<1.25&&within(apron,u,v))return base;
      const car=lifts.surface(u,v,undefined,h);
      if(car!=null)return base+car;
      if(u>=-67&&u<=-63&&v>=55&&v<=61.88){
        for(const p of paths){
          if(v<60&&Math.abs(u-p.x)>1)continue;
          const at=p.lo+(p.hi-p.lo)*Math.min(1,(v-55)/5);
          if(Math.abs(at-h)<1.3)return base+at;
        }
        return;
      }
      const f=nearest(h);
      if(Math.abs(h-f.y)<1.25&&find(f,u,v))return base+f.y;
    },
    mapAt(x,z,y){
      parkingView=false;
      if(nearGarage(x,z)){
        const [u,v]=local(x,z),level=garage.surface(u,v,y-base);
        if(level!=null&&Math.abs(y-base-level)<1.7){
          parkingView=v<=garageRamp.north+3;
          return {name:garage.plan.name,building:garage.plan.building,plans:garage.plans,
            id:garage.plan.id,room:v>garageRamp.north&&u<garageRamp.east?'Bancroft ramp':'Parking',
            x:u,z:v,planAngle:-unionYaw};
        }
      }
      if(!close(x,z))return;
      const [u,v]=local(x,z),h=y-base;
      const riding=lifts.ridingFrom(u,v),f=riding??nearest(h);
      const room=find(f,u,v);
      if(!room||!riding&&Math.abs(f.y-h)>2.31)return;
      return {name:'Eshleman Hall',building:id,plans,id:f.id,room:room.name||'Eshleman Hall',
        x:u,z:v,planAngle:-unionYaw,liftStops:lifts.stops};
    }
  };
}

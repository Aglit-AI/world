import {addClippedShrubs} from './clippedShrubs.js';
import {G} from '../core.js';
import {inventoryTrees} from '../worlds/earth/ecology/plantIdentity.js';
import * as T from 'three';
import {treeHeight,crownRadius} from './crown.js';

// Ground side of the Main Stacks rim, between survey walks 238 and 301.
// June 2019 panoramas CIHM0ogKEICAgIDEidSIUw / CIHM0ogKEICAgIDEibTjeg.
// The survey fixes one canopy. Other offsets and branch spreads are
// estimates. Leave the east return, its path and the terrace top alone.
export function doeTerracePlanting(city,data,kit,ground,soil,trees,shade,shrubs,offset){
 const fits=data.treeFits,limbs=[],roots=[];
 const month=Math.floor(G.sys.real?.climate?.monthPosition??new Date().getUTCMonth());
 // Lower Arbutus branchlets only. The terrace owns the high canopy.
 // Images 28537000, 400854934 and 407749621 support the genus locally.
 const leaves=[],fruit=[];
 function spray(start,end,phase){
  leader(start,end,.018);
  const axis=end.clone().sub(start);
  for(let j=0;j<11;j++){
   const t=.15+.085*j,a=phase+j*2.4;
   const base=start.clone().addScaledVector(axis,t);
   const reach=.082+.035*Math.sin(t*3);
   const m=new T.Matrix4().makeRotationY(a)
    .multiply(new T.Matrix4().makeRotationX(.4+.6*Math.cos(a)+.42*t))
    .scale(new T.Vector3(reach*.19,reach,reach*.19)).setPosition(base);
   leaves.push([m,['#244d32','#426739','#537944','#75954a'][j%4]]);
  }
  if(month<8||month>11)return;
  const tip=start.clone().addScaledVector(axis,.8);
  const drop=tip.clone().add(new T.Vector3(.022,-.09,.018));
  leader(tip,drop,.004);
  for(let j=0;j<5;j++){
   const a=phase+j*2.4;
   const bell=month>=9&&Math.sin(phase)>0;
   const r=bell?.006:.013+.003*Math.cos(a);
   const point=tip.clone().lerp(drop,.3+.17*j);
   point.x+=r*Math.cos(a);point.z+=r*Math.sin(a);
   fruit.push([new T.Matrix4().makeScale(r,bell?.01:r,r).setPosition(point),
    bell?'#fff3dc':['#f3ab32','#da5222','#bc3620'][j%3]]);
  }
 }
 const near=(rows,x,z,r)=>rows.some(([a,b])=>(a-x)**2+(b-z)**2<r*r);
 const surveyed=data.trees.find(([x,z])=>x===-104&&z===-91);
 if(!surveyed)return;
 const grove=city.userData.stacksGrove;
 const open=(x,z,r)=>x+r< -94.2&&soil(x,z,r)&&fits(x,z,r);
 // Keep the recessed door and the two lamp bases outside the bed.
 function clearBed(x,z,r){
  const u=.96*(x+116.6)-.28*(z+84.6),v=.28*(x+116.6)+.96*(z+84.6);
  if(u+r>21.35||Math.hypot(u-.35,v+2.4)<r+.42)return false;
  // The terrace batch already fills the inner strip beside the wall.
  return !grove||u< -1.5||v+r< -2.45;
 }
 function leader(a,b,r){
  const dir=b.clone().sub(a),length=dir.length();
  const matrix=new T.Matrix4().compose(a.clone().lerp(b,.5),
   new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()),
   new T.Vector3(r,length+.055,r));
  limbs.push(matrix);
 }
 function tree(x,z,height,radius,yaw,tint,planted=false){
  const existing=trees.find(([a,b])=>a===x&&b===z);
  if(!planted&&!open(x,z,.56))return;
  const y=ground(x,z);
  if(!existing&&!planted){
   if(near(trees,x,z,3.15)||!fits(x,z,radius+.1))return;
   // Local strawberry tree records 407749621 and 400854934. Only
   // label a fitted crown within the reported positional accuracy.
   const strawberry=Math.hypot(x+96.48,z+92.31)<=4||Math.hypot(x+102.88,z+89.49)<=5;
   const [key]=inventoryTrees.get('Hybrid strawberry tree'),width=radius/crownRadius[key];
   kit.put(key,x,y-.16,z,yaw,width,height/treeHeight[key],width,tint,strawberry?'Strawberry tree':undefined,false,true);
   trees.push([x,z,height]);
   shade.push({x,z,r:radius,s:.62});
  }
  // Split just above the root flare. Only the main tree contributes a
  // collision trunk and a canopy record. Leaders finish inside its crown.
  if(planted)shade.push({x,z,r:radius,s:.52});
  const h=existing?.[2]??height;
  const root=new T.Vector3(x,y-.08,z);
  for(let i=0;i<3;i++){
   const a=yaw+i*2.094,d=.58+i*.12;
   const at=(r,f,turn)=>{
    // Train the lower forks away from the retaining wall, along the bed.
    const u=r*Math.cos(a+turn),v=r*Math.sin(a+turn);
    const depth=planted?-.25*r-.72*Math.abs(v):v;
    return new T.Vector3(x+.96*u+.28*depth,y+h*f,z-.28*u+.96*depth);
   };
   const fork=at(d,.17+i*.024,.12),bend=at(d*1.54,.355,-.16);
   leader(root,fork,.158-i*.019);
   leader(fork,bend,.111-i*.014);
   leader(bend,at(d*1.33,.56,.1),.072);
   const side=at(d*1.93,.45,.48);
   leader(fork,side,.069);
   // Fork above walking height and stay within the fitted crown.
   if(h>5.25)for(let k=0;k<4;k++){
    const tip=at(Math.min(radius-.19,d*(2.32+.13*k)),.45+.025*Math.sin(k+i),.18+k*.19);
    const elbow=side.clone().lerp(tip,.56);
    elbow.y+=.085;
    leader(side,elbow,.029);
    spray(elbow,tip,a+k*.87);
    spray(elbow,at(d*2.25,.515,.26+k*.18),a+k*.87+.9);
   }
  }
  roots.push([x,z]);
 }
 tree(...surveyed,2.34,1.8,'#60793b');
 if(grove){
  // Reuse the artist's actual trunks and contacts, never a second row.
  for(const [x,z,u] of grove)tree(x,z,6.2,2.65,u*.71,null,true);
 }else{
  tree(-97.65,-93.52,6.35,2.4,.52,'#496936');
  tree(-109.6,-89.5,5.45,2.1,2.45,'#72893f');
 }

 // Stagger low mounds beside the walk. Keep the soil visible below the
 // forks. Only accepted positions get a visible and climbable crown.
 // Visual estimates only. Juniperus horizontalis beside walk 238,
 // The habit is a mesh choice only. Juniperus observation 100267613
 // has a conflicting subfamily ID. Use the cypress family for this bed.
 // Camellia sasanqua 329379587 and 194386873 overlap the long return.
 // Positions below are in metres relative to the Campanile.
 const beds={juniper:[],sasanqua:[]};
 let serial=0;
 function bed(x,z,u,v,count,scale,habit='juniper'){
  for(let i=0;i<count;i++){
   const t=i/(count-1),a=++serial*2.39996;
   const px=x+(u-x)*t+.11*Math.sin(a),pz=z+(v-z)*t+.09*Math.cos(a);
   const size=scale*(.91+.09*Math.sin(a*3)),r=crownRadius.bush*size;
   if(!clearBed(px,pz,r)||!open(px,pz,r+.09)||near(trees,px,pz,r+.32)||
     shrubs.some(([sx,sz,sr])=>(px-sx)**2+(pz-sz)**2<(.71*(sr+r))**2))continue;
   const low=habit==='juniper';
   const label=low?'Cypress-family groundcover':
     Math.hypot(px+119.44,pz+77.37)<=4||Math.hypot(px+122.02,pz+75.86)<=5?
     'Sasanqua camellia':'Clipped broadleaf shrub';
   beds[habit].push({label,x:px,y:ground(px,pz),z:pz,rx:r,rz:r*.91,yaw:a,
    height:size*((low?.72:1.78)+.14*Math.sin(a)),
    color:low?['#62826f','#668268','#738e85','#52765f'][serial%4]:'#6c965f'});
   shrubs.push([px,pz,r]);
   shade.push({x:px,z:pz,r,s:.36});
  }
 }
 const prior=shrubs.length;
 bed(-113.6,-90.46,-100.2,-94.58,12,.69);
 bed(-99.15,-94.93,-95.53,-95.6,4,.59);
 bed(-113.75,-88.86,-106.8,-91.1,6,.79);
 bed(-102.7,-93.0,-99.2,-94,4,.59);
 bed(-120.7,-86.5,-117.7,-87.12,3,.84,'sasanqua');
 bed(-119.4,-82.7,-117.05,-73.6,7,.84,'sasanqua');
 addClippedShrubs(city,beds.juniper,{kit,offset,habit:'juniper'});
 addClippedShrubs(city,beds.sasanqua,{kit,offset,habit:'sasanqua',bloom:month>=9||month===0});
 doeFlowers(city,kit,ground,soil,shrubs,month);
 if(!limbs.length)return;
 const stems=new T.InstancedMesh(new T.CylinderGeometry(.63,1,1,8),
  new T.MeshStandardMaterial({color:0x894f36,roughness:.93}),limbs.length);
 limbs.forEach((matrix,i)=>stems.setMatrixAt(i,matrix));
 stems.name='Doe terrace · low forks';
 stems.castShadow=stems.receiveShadow=true;
 stems.userData={glass:false,lightSource:false,estimated:true,roots,shrubs:shrubs.length-prior};
 city.add(stems);
 // One folded, toothed blade shared by every terminal spray.
 if(leaves.length){
  const xyz=[],indices=[];
  for(let j=0;j<=12;j++){
   const t=j/12,w=Math.sin(t*Math.PI)*(.75+.36*t)*(j%2?1:.84);
   xyz.push(-w,t,-.16*w,0,t,.14*w,w,t,-.16*w);
   if(j)for(const n of [3*j-3,3*j-2])indices.push(n,n+1,n+3,n+1,n+4,n+3);
  }
  const blade=new T.BufferGeometry();
  blade.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  blade.setIndex(indices);blade.computeVertexNormals();
  function batch(name,geo,rows){
   const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}),rows.length);
   rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});
   mesh.name=name;mesh.receiveShadow=true;mesh.userData={estimated:true,glass:false,lightSource:false};
   city.add(mesh);
  }
  batch('Doe · terminal leaf sprays',blade,leaves);
  if(fruit.length)batch('Doe · hanging clusters',new T.IcosahedronGeometry(1,0),fruit);
 }
}

// Keep leaf litter on surveyed ground. Apply after plant acceptance so
// the same soil mask can keep grass out without excluding the trees.
export function doeLeafLitter(data,soil,surface,colors,stride){
 const first=colors.length;
 colors.push('#74573d','#7e6148','#705640');
 for(let x=-114.5;x<=-95;x+=.5){
  const wall=-84.6-(x+116.6)*6.9/23.6;
  for(let z=Math.ceil((wall-5.4)*2)/2;z<wall-.1;z+=.5){
   if(.96*(x+116.6)-.28*(z+84.6)>21.35||!soil(x,z,.38)||!data.treeFits(x,z,.12))continue;
   const k=(z+445)*2*stride+(x+510)*2;
   surface[k]=first+Math.abs((x*14+z*6+x*z*4)%3);
  }
 }
}

// Doe and Memorial Glade. Centres are projected iNaturalist observations,
// not exact stem positions. Fit small clusters only on accepted soil.
// https://www.inaturalist.org/observations/{id} — see each row below.
function doeFlowers(city,kit,ground,soil,shrubs,month){
 const sites=[
  [219597,-116,-91,'Lesser periwinkle',32,1.8],
  [341786687,-137,-75,'Daffodil',11,1.2],
  [318301816,-83,-85,'Rough cat’s-ear',7,.85],
  [242775415,-99,-112,'Dandelion',5,.8]
 ];
 const rows=[],v=(...p)=>new T.Vector3(...p),up=v(0,1,0);
 const at=(p,a,r,h)=>p.clone().add(v(Math.cos(a)*r,h,Math.sin(a)*r));
 const matrix=new T.Matrix4(),q=new T.Quaternion();
 // A folded blade, a tapering stalk and a fluted trumpet share one batch each.
 const blades=[],stalks=[],cups=[];
 function stem(p,end,w){
  const dir=end.clone().sub(p),len=dir.length();
  q.setFromUnitVectors(up,dir.normalize());
  stalks.push([matrix.compose(p.clone().lerp(end,.5),q,v(w,len,w)).clone(),0x618343]);
 }
 function blade(p,end,w,color,roll=0){
  const dir=end.clone().sub(p),len=dir.length();
  q.setFromUnitVectors(up,dir.normalize()).multiply(new T.Quaternion().setFromAxisAngle(up,roll));
  blades.push([matrix.compose(p,q,v(w,len,w)).clone(),color]);
 }
 function rays(p,count,r,w,color,tilt,phase=0){
  for(let j=0;j<count;j++){
   const a=phase+j*2*Math.PI/count;
   blade(p,at(p,a,r,tilt+.002*Math.cos(3*a)),w,color,Math.PI/2-a);
  }
 }
 for(const [id,x,z,label,count,radius] of sites){
  let seed=id;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const used=[];
  for(let i=0;i<count*6&&used.length<count;i++){
   const a=rand()*6.283,r=Math.sqrt(rand())*radius,u=x+r*Math.cos(a),w=z+r*Math.sin(a);
   if(!soil(u,w,.18)||shrubs.some(([sx,sz,sr])=>Math.hypot(sx-u,sz-w)<sr+.09)||
      used.some(p=>Math.hypot(p.x-u,p.z-w)<.19))continue;
   const p=v(u,ground(u,w),w),size=.8+.4*rand();
   if(!Number.isFinite(p.y))continue;
   used.push(p);
   if(id===219597){
    let b=p;
    for(let k=1;k<=4;k++){
     const tip=at(p,a,.045*k,.03+.014*k);
     stem(b,tip,.002);
     for(const side of [-1,1]){
      const angle=a+side*1.19;
      blade(tip,at(tip,angle,.05,.018),.019,k%2?0x447539:0x619849,Math.PI/2-angle);
     }
     b=tip;
    }
    if(month>=1&&month<=5&&rand()<.6){
     const top=at(b,a,.006,.035);stem(b,top,.002);
     rays(top,5,.023,.013,0x8973ee,.006,a);
     rays(top,5,.006,.004,0xfff5d0,.008,a);
    }
   }else if(id===341786687){
    if(month>4&&month<11){used.pop();break}
    for(let k=0;k<6;k++)blade(p,at(p,a+k,.09,.23*size+rand()*.12),.011,0x659358,k);
    if(month>=1&&month<=3){
     const tip=at(p,a,.032,.42*size),face=at(tip,a,.05,.008);
     stem(p,tip,.004);stem(tip,face,.004);
     const normal=v(Math.cos(a),.28,Math.sin(a)).normalize(),across=v(-Math.sin(a),0,Math.cos(a));
     const vertical=across.clone().cross(normal);
     for(let k=0;k<6;k++){
      const t=k*Math.PI/3;
      const dir=across.clone().multiplyScalar(Math.cos(t)).addScaledVector(vertical,Math.sin(t));
      const axis=dir.clone().cross(normal);
      q.setFromRotationMatrix(new T.Matrix4().makeBasis(axis,dir,normal));
      blades.push([matrix.compose(face,q,v(.019,.055,.018)).clone(),0xfff5bf]);
     }
     cups.push([matrix.compose(face.clone().addScaledVector(normal,.019),
      q.setFromUnitVectors(up,normal),v(.021,.038,.021)).clone(),0xffc62d]);
    }
   }else{
    const cat=id===318301816;
    rays(at(p,a,0,.012),11,.13*size,.021,cat?0x668437:0x537d32,.036,a);
    if(month<2||month>9)continue;
    const fork=at(p,a,.017,(cat?.23:.08)*size);stem(p,fork,.0025);
    for(let j=0;j<(cat?2:1);j++){
     const head=at(fork,a+j*2.7,cat?.085:.012,.12*size+rand()*.07);stem(fork,head,.002);
     rays(head,18,.024,.004,0xffd322,.009,a);
     rays(head,13,.014,.004,0xffad13,.015,a+.2);
    }
   }
  }
  if(used.length)rows.push([id,label,used]);
 }
 if(!rows.length)return;
 for(const [,label,points] of rows)for(const p of points)kit.lowPlant(p.x,p.y,p.z,label,'flower');
 const bladeGeo=new T.BufferGeometry();
 bladeGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-1,.52,0,0,.52,.26,1,.52,0,0,1,.12],3));
 bladeGeo.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);bladeGeo.computeVertexNormals();
 function batch(name,geo,items){
  const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}),items.length);
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});
  mesh.name='Doe · '+name;mesh.receiveShadow=true;
  mesh.userData={estimated:true,observations:rows.map(([id])=>id)};
  city.add(mesh);
 }
 batch('folded leaves and petals',bladeGeo,blades);
 if(stalks.length)batch('flower stems',new T.CylinderGeometry(.7,1,1,5,1,true),stalks);
 if(cups.length)batch('daffodil trumpets',new T.CylinderGeometry(1,.52,1,12,1,true),cups);
}

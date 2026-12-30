// Stephens Hall, campus row 55. Frame fitted to Berkeley survey model slot 50.
// © OpenStreetMap contributors ODbL https://www.openstreetmap.org/copyright
// https://odac.berkeley.edu/wayfinding/campus-buildings/stephens-hall
// https://townsendcenter.berkeley.edu/directions
// https://africa.berkeley.edu/about/map-and-directions
// UCOP project 912781 figs 1–3. Heights, finishes and motion are estimates.
import * as T from 'three';
import {addClippedShrubs} from './clippedShrubs.js';
import {box as solid} from '../../../mechanics/climb/solids.js';
import {heights as H,contains,plansForStephens,interior} from './stephensInterior.js';

const yaw=Math.atan2(1.7,5.8),c=Math.cos(yaw),s=Math.sin(yaw);
const site=(x,y,z)=>[25.1+c*x+s*z,y,78.15-s*x+c*z];
const cream=0xe1d6bb,ash=0xc7bba4,metal=0x575951,brick=0x96543f;
export function stephensHall(b,{parent,ground,store,offset,glassSheet,signs}){
 if(b.x!==22.2||b.z!==80.6||b.rim[0].length!==35)throw Error('Stephens registration');
 const root=new T.Group(),plans=plansForStephens(),base=offset?.y??0;
 root.position.set(...site(0,0,0));root.rotation.y=yaw;root.name='Stephens Hall · 50';
 const [X,,Z]=site(0,0,0),ox=X+(offset?.x??0),oz=Z+(offset?.z??0);
 const batches=[[],[]],poses=[],paths=[],obstacles=[],matrix=new T.Object3D();
 function box(x,y,z,w,h,d,tone,angle=0,light=false){
   if(w<=0||h<=0||d<=0)return;
   matrix.position.set(x,y,z);matrix.scale.set(w,h,d);matrix.rotation.set(0,angle,0);
   matrix.updateMatrix();batches[+light].push([matrix.matrix.clone(),tone]);
 }
 function stop(x,y,z,w,h,d,angle=0,kind='smooth',more){
   if(kind!=='roof'&&!more)obstacles.push([x,y,z,w,h,d]);
   // Trace each solid at waist height. Touching hall rectangles are open
   // until a real contact crosses them, on both renderers.
   if(!more&&kind!=='roof'&&h>1.02){
     const ca=Math.cos(angle),sa=Math.sin(angle);
     for(const f of plans){
       if(y>f.y+1.02||y+h<=f.y+1.02)continue;
       const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
         [x+(i*ca*w+j*sa*d)/2,z+(j*ca*d-i*sa*w)/2]);
       f.footprints.push({kind:'partition',points});
     }
   }
   const q=solid(ox+c*x+s*z,oz-s*x+c*z,w/2,d/2,yaw+angle,base+y,base+y+h,kind,more??(kind==='smooth'?{noGrip:true}:null));
   store?.add(q);return q;
 }
 function wall(x,y,z,w,h,d,tone=cream,angle=0,kind='smooth'){
   box(x,y+h/2,z,w,h,d,tone,angle);return stop(x,y,z,w,h,d,angle,kind);
 }
 function deck(a,b,m,n,y,color=ash){
   box((a+b)/2,y-.09,(m+n)/2,b-a,.18,n-m,color);
   stop((a+b)/2,y-.18,(m+n)/2,b-a,.18,n-m,0,'roof');
 }
 function rail(a,m,b,n,y){
   const angle=-Math.atan2(n-m,b-a),len=Math.hypot(n-m,b-a),x=(a+b)/2,z=(m+n)/2;
   stop(x,y,z,len,1.04,.1,angle);
   for(const h of [.14,1])box(x,y+h,z,len,.074,.08,metal,angle);
   const count=Math.ceil(len/1.2);
   for(let i=0;i<=count;i++)box(a+(b-a)*i/count,y+.5,m+(n-m)*i/count,.055,1,.055,metal);
 }
 function lamp(x,y,z){
   box(x,y,z,.24,.32,.24,0xffe3af,0,true);
   for(const h of [-.18,.18])box(x,y+h,z,.29,.055,.29,metal);
   for(const i of [-1,1])for(const j of [-1,1])box(x+i*.12,y,z+j*.12,.02,.35,.02,metal);
 }
 function stairs(x,a,b,w,lo,hi,tone=ash){
   const count=Math.ceil(Math.abs(hi-lo)/.17),dz=(b-a)/count,dy=(hi-lo)/count;
   for(let j=0;j<count;j++){
     const z=a+(j+.5)*dz,y=lo+(j+.5)*dy;
     box(x,y-.115,z,w,.23,dz+.006,tone);
     box(x,y-.012,z-dz*.4,w,.025,.044,0xd4bb91);
   }
   stop(x,lo-.23,(a+b)/2,w,.23,b-a,0,'smooth',{tilt:hi-lo,thick:.23,noGrip:true});
   paths.push([x-w/2,x+w/2,a,b,lo,hi]);
   for(const k of [-1,1]){
     const u=x+k*w/2;
     for(let j=0;j<count;j++){
       const z=a+(j+.5)*dz,y=lo+(j+.5)*dy;
       box(u,y+.95,z,.084,.1,dz+.02,metal);
       if(!(j%3))box(u,y+.46,z,.06,.97,.06,metal);
     }
     stop(u,Math.min(lo,hi),(a+b)/2,.09,Math.abs(hi-lo)+1,b-a);
   }
 }
 // One hinged group and one swept contact per actual leaf. The parent owns
 // both until the building itself is retired. No hidden preview or wall cut.
 const cube=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({color:0x344b56,roughness:.6});
 const brass=new T.MeshStandardMaterial({color:0xb79a68,metalness:.47,roughness:.32});
 const glass=new T.MeshStandardMaterial({color:0xabc6ce,transparent:true,opacity:.27,depthWrite:false});
 function pair(id,n,x,z,angle,width){
   const ca=Math.cos(angle),sa=Math.sin(angle),span=width/2,y=H[n],leaves=[];
   for(const k of [-1,1]){
     const leaf=new T.Group(),px=x+k*ca*span,pz=z-k*sa*span;
     leaf.name=id+(k<0?'/left':'/right');leaf.position.set(px,y,pz);root.add(leaf);
     function part(a,h,d,w,t,l,m=mat){
       const mesh=new T.Mesh(cube,m);mesh.position.set(-k*a,h,d);mesh.scale.set(w,t,l);leaf.add(mesh);
     }
     for(const a of [.055,span-.055])part(a,1.26,0,.1,2.52,.092);
     part(span/2,.38,0,span-.1,.76,.088);part(span/2,2.44,0,span-.1,.16,.088);
     part(span/2,1.56,0,span-.2,1.6,.03,glass);
     for(const j of [-1,1])part(span-.16,1.1,j*.095,.046,.42,.08,brass);
     const q=stop(px,y,pz,span,2.52,.14,angle,'smooth',{noGrip:true,sweepRadius:2.55});
     leaves.push(t=>{
       leaf.rotation.y=angle+k*t*1.53;
       q.c=Math.cos(yaw+leaf.rotation.y);q.s=Math.sin(yaw+leaf.rotation.y);
       q.x=ox+c*px+s*pz-k*q.c*span/2;q.z=oz-s*px+c*pz+k*q.s*span/2;
     });
   }
   for(const f of leaves)f(0);
   let travel=0,hold=false;
   poses.push((u,v,h,dt)=>{
     const along=Math.abs((u-x)*ca-(v-z)*sa),across=Math.abs((u-x)*sa+(v-z)*ca);
     hold=Math.abs(h-y)<1.55&&along<span+(hold ? .9 : .32)&&across<(hold?4:3.25);
     const next=Math.max(0,Math.min(1,travel+(hold?dt:-dt)/.52));
     if(next===travel)return;
     travel=next;for(const f of leaves)f(next*next*(3-2*next));
   });
   plans[n].doors.push([x,z,width*ca,-width*sa]);
 }
 // axis 0 runs along x, axis 1 along z. Locations in the archival plan
 // supersede the old long-edge midpoint and the isolated north end bay.
 const gates=[
   [1,0,-8,-15.2,1.96,'northwest'],[0,1,-19,5,2.2,'library'],[1,1,2,2,2.2,'creek'],
   [2,1,3.8,-6.4,2.3,'blue'],[2,1,9,-5.6,2.15,'east'],
   [2,0,4,-3,2.25,'terrace'],[2,0,22,-3,2.25,'townsend']
 ];
 function face(n,axis,fixed,a,b,out){
   const y=H[n],top=H[n+1],h=top-y,L=b-a;
   const point=(p,d)=>axis?[fixed+out*d,p]:[p,fixed+out*d];
   function piece(p,lo,w,height,d,depth,color,contact=false){
     if(w<.001||height<.001)return;
     const [x,z]=point(p,d);
     if(contact)wall(x,lo,z,axis?depth:w,height,axis?w:depth,color,0,'wall');
     else box(x,lo+height/2,z,axis?depth:w,height,axis?w:depth,color);
   }
   // Omit the wall, glass and contacts behind the west projecting bay.
   if(axis&&fixed===-19&&n>0&&n<=3&&a< -6.7&&b> -1.3){
     face(n,axis,fixed,a,-6.7,out);face(n,axis,fixed,-1.3,b,out);return;
   }
   const gate=gates.find(g=>g[0]===n&&g[1]===axis&&g[2]===fixed&&g[3]>a&&g[3]<b);
   const blind=n===5&&fixed===3.8;
   function bays(start,end){
     const length=end-start;
     if(length<=0)return;
     const count=Math.max(1,Math.round(length/4.9)),step=length/count;
     for(let i=0;i<count;i++){
       const p=start+(i+.5)*step,span=Math.min(3.35,step*.68);
       if(blind||step<2.35){
         piece(p,y,step,h,0,.28,cream,true);continue;
       }
       const sill=n===0 ? .84 : .74,high=h-sill-.52,w=(step-span)/2;
       for(const k of [-1,1])piece(p+k*(step-w)/2,y,w,h,0,.28,cream,true);
       piece(p,y,span,sill,0,.28,cream,true);
       piece(p,y+sill+high,span,.52,0,.28,cream,true);
       const [x,z]=point(p,0);
       stop(x,y+sill,z,axis ? .08 : span,high,axis?span:.08);
       const ends=[-1,1].map(k=>{const [u,v]=point(p+k*span/2,.015);return site(u,y+sill,v)});
       glassSheet(ends[0],ends[1],high);
       piece(p,y+sill-.09,span+.26,.1,.1,.32,ash);
       const lights=Math.max(2,Math.round(span/.84));
       for(let k=0;k<=lights;k++)piece(p+span*(k/lights-.5),y+sill,.086,high,.04,.145,ash);
       piece(p,y+sill+high*.71,span,.082,.05,.13,ash);
       for(let k=1;k<lights*3;k++)if(k%3)piece(p+span*(k/(lights*3)-.5),y+sill,.021,high,.042,.03,metal);
       for(let k=1;k<6;k++)piece(p,y+sill+high*k/6,span,.024,.042,.034,metal);
     }
   }
   if(gate){
     const [,,,p,w,id]=gate,[x,z]=point(p,0);
     bays(a,p-w/2);bays(p+w/2,b);
     piece(p,y+2.55,w,h-2.55,0,.28,cream,true);
     piece(p,y+2.55,w+.4,.14,.15,.29,ash);
     for(const k of [-1,1])piece(p+k*(w/2+.074),y,.14,2.55,.09,.28,ash);
     if(id==='northwest'){
       // Recess visible from South Drive. No verified inward route past
       // the recess, so keep the inner glazing fixed and the outer arch open.
       wall(x,y,z+1.05,w+.14,2.55,.14,metal);
       for(const k of [-1,1])wall(x+k*(w/2+.02),y,z+.54,.14,2.55,1.07,ash);
       box(x,y+1.47,z+.96,w-.24,1.79,.04,0x586564);
       for(const k of [-1,0,1])box(x+k*.4,y+1.47,z+.91,.045,1.79,.07,ash);
     }else pair('stephens-'+id,n,x,z,axis?-Math.PI/2:0,w);
   }else bays(a,b);
   piece((a+b)/2,top-.19,L,.12,.12,.21,ash);
   if(n===0||n<3&&!plans[n-1].shell.some(r=>contains(r,...point((a+b)/2,-.18)))){
     const [x,z]=point((a+b)/2,0),[u,,v]=site(x,0,z),bottom=Math.min(y,ground(u,v)-2.6);
     piece((a+b)/2,bottom,L,y-bottom,0,.28,ash,true);
   }
 }
 // Extract only exposed runs. A continuous slab edge between two wings
 // must never become an internal wall, mullion or invisible contact.
 for(const [n,p] of plans.entries()){
   for(const axis of [0,1]){
     const ticks=i=>[...new Set(p.shell.flatMap(r=>r.slice(i,i+2)))].sort((a,b)=>a-b);
     const spans=ticks(axis*2);
     for(const f of ticks(2-axis*2)){
       let start,side=0;
       for(let j=0;j<spans.length;j++){
         const a=spans[j],q=(spans[j+1]+a)/2;
         const test=d=>p.shell.some(r=>axis?contains(r,f+d,q):contains(r,q,f+d));
         const out=Number(test(-.01))-Number(test(.01));
         if(out!==side){
           if(side)face(n,axis,f,start,a,side);
           start=a;side=out;
         }
       }
     }
   }
   const upper=plans[n+1]?.shell||[];
   for(const [a,b,m,l] of p.shell){
     const ticks=(i,u,v)=>[...new Set([u,v,...upper.flatMap(r=>r.slice(i,i+2)).filter(q=>q>u&&q<v)])].sort((a,b)=>a-b);
     const xx=ticks(0,a,b),zz=ticks(2,m,l);
     for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
       if(n===1&&a===-5&&m===4)continue;
       if(!upper.some(r=>contains(r,(xx[i]+xx[i-1])/2,(zz[j]+zz[j-1])/2)))
         deck(xx[i-1],xx[i],zz[j-1],zz[j],H[n+1],0x827d72);
     }
   }
 }
 // Raised north brick approach. The DEM smooths the court into the creek.
 // Use one graded plane in the walking store and matching courses above it.
 function approach(x,w,a,b,lo,hi){
   paths.push([x-w/2,x+w/2,a,b,lo,hi]);
   const steps=Math.ceil((b-a)/.25);
   for(let j=0;j<steps;j++){
     const f=(j+.5)/steps;
     box(x,lo+(hi-lo)*f-.08,a+(b-a)*f,w,.16,(b-a)/steps+.006,j%3?brick:0x884a38);
   }
   stop(x,lo-.16,(a+b)/2,w,.16,b-a,0,'smooth',{tilt:hi-lo,thick:.16,noGrip:true});
 }
 const grade=(x,z)=>{const [a,,b]=site(x,0,z);return ground(a,b)};
 approach(-15.2,2.36,-16,-8,grade(-15.2,-16)+.05,H[1]);
 approach(6.4,4.85,-25,-13,grade(6.4,-25)+.05,H[2]);
 deck(3.8,9,-13,-5,H[2],brick);
 for(let k=0;k<31;k++)box(6.4,H[2]+.002,-12.85+k*.255,5.1,.006,.014,0xc59a79);
 stairs(6.4,-5,0,4.85,H[2],H[1],brick);
 deck(2,9,0,4,H[1],0xa09d93);
 stairs(6.4,4,10,4.85,H[1],grade(6.4,10)+.09,brick);
 rail(2,4,3.94,4,H[1]);rail(9,0,9,4,H[1]);
 deck(-5,-1,4,22,H[2]);rail(-1,4,-1,22,H[2]);
 // The two arch rings frame open air. No portal, barrier or hidden door.
 function arch(z,level,head){
   const radius=2.27,spring=head-radius;
   for(const k of [-1,1]){
     wall(6.4+k*2.435,level,z,.33,spring-level,.52,cream,0,'wall');
     box(6.4+k*2.435,spring-.1,z,.4,.18,.61,ash);
   }
   for(let i=0;i<32;i++){
     const a=Math.PI*(i+.5)/32,x=6.4+radius*Math.cos(a),y=spring+radius*Math.sin(a);
     box(x,(H[3]+y)/2,z,.24,H[3]-y,.35,cream);
     for(const [r,d,t] of [[radius,.53,ash],[radius+.15,.45,cream]]){
       matrix.position.set(6.4+r*Math.cos(a),spring+r*Math.sin(a),z);
       matrix.rotation.set(0,0,a-Math.PI/2);matrix.scale.set(.245,.16,d);matrix.updateMatrix();
       batches[0].push([matrix.matrix.clone(),t]);
     }
   }
 }
 arch(-13,H[2],H[3]-.49);arch(0,H[1],H[3]-.82);
 for(const z of [-11,-7,-3])lamp(6.4,H[3]-.46,z);
 // Blind upper wall at the head of the vault, above the full-height passage.
 box(6.4,H[3]-.12,-6.5,5.2,.24,13,cream);
 stop(6.4,H[3]-.24,-6.5,5.2,.24,13,0,'roof');
 // One pair of pendants at the west return and the arch face.
 lamp(-16.6,H[1]+2.38,-8.38);lamp(-13.8,H[1]+2.38,-8.38);
 const [sx,,sz]=site(6.4,0,-13);
 signs.push({name:'STEPHENS HALL',front:{a:sx,c:sz,nx:-s,nz:-c,l:3.6},engraved:true,
   theme:{tint:'#514b41'},plaque:H[3]-.23,projection:.31,letterHeight:.19});
 b.doors.push({id:'campus-slot-50',primary:true,x:sx,z:sz,y:H[2],length:4.54,normal:yaw+Math.PI});
 // Projecting corner piers and raised parapets of the north tower.
 for(const x of [-5.7,3.7])for(const z of [-16.2,-.1]){
   wall(x,H[2],z,.54,H[6]-H[2]+.86,.54,cream,Math.PI/4,'wall');
   for(const h of [H[4],H[6],H[6]+.8])box(x,h,z,.67,.14,.67,ash,Math.PI/4);
 }
 for(const [x,z,w,d] of [[-1,-16.3,9.6,.28],[-1,0,9.6,.28],[9,-6.5,.28,13]]){
   wall(x,H[6],z,w,.49,d,cream,0,'wall');box(x,H[6]+.51,z,w+.08,.09,d+.08,metal);
 }
 for(const [n,x,z,name] of [[0,-19,5,'Library exit'],[1,2,2,'East exit'],[2,6.4,-13,'North arch']])
   plans[n].features.push({kind:'exit',id:'stephens-exit-'+n,name,x,z});
 // West oriel. Rim vertices 29–34 and the January 2018 street panorama.
 // Each facet has its own glazed opening, end posts and angled returns.
 const bay=[[-19,-6.7],[-22,-6.7],[-23.1,-5.2],[-23.1,-2.3],[-22.2,-1.3],[-19,-1.3]];
 for(let j=1;j<bay.length;j++){
   const [a,m]=bay[j-1],[d,n]=bay[j],angle=-Math.atan2(n-m,d-a);
   const x=(a+d)/2,z=(m+n)/2,w=Math.hypot(d-a,n-m);
   const P=u=>[x+Math.cos(angle)*u,z-Math.sin(angle)*u];
   wall(x,H[0]-1,z,w,H[1]-H[0]+1,.26,cream,angle,'wall');
   for(let f=1;f<=3;f++){
     const y=H[f],t=H[f+1],sill=y+(f===1?.94:.67),high=t-sill-.46;
     wall(x,y,z,w,sill-y,.27,cream,angle,'wall');
     wall(x,t-.46,z,w,.46,.27,cream,angle,'wall');
     box(x,t-.12,z,w+.04,.13,.42,ash,angle);
     for(const u of [-1,1]){
       const [px,pz]=P(u*(w-.19)/2);
       wall(px,sill,pz,.19,high,.25,cream,angle,'wall');
     }
     const points=[-1,1].map(k=>{const [px,pz]=P(k*(w-.38)/2);return site(px,sill,pz)});
     glassSheet(points[0],points[1],high);stop(x,sill,z,w-.38,high,.08,angle);
     for(let k=1;k<9;k++){
       const [px,pz]=P((k/9-.5)*(w-.38));
       box(px,sill+high/2,pz,k%3 ? .025 : .085,high,.115,ash,angle);
     }
     for(let k=1;k<7;k++)box(x,sill+high*k/7,z,w-.34,k===5 ? .09 : .024,.09,metal,angle);
   }
 }
 for(let f=1;f<=4;f++){
   deck(-22,-19,-6.7,-1.3,H[f]);deck(-23.1,-22,-5.2,-2.3,H[f]);
   for(const k of [-1,1]){
     const z=k<0?-5.2:-2.3;
     for(let i=0;i<8;i++){
       const width=1.1*(1-(i+.5)/8);
       deck(-22-width,-22,z+k*(i+(k<0?1:0))*.17,z+k*(i+(k<0?0:1))*.17,H[f]);
     }
   }
   if(f<4)plans[f].rooms.push({id:'west-bay-'+f,kind:'hall',x:-23.1,z:-6.7,w:4.1,d:5.4,name:''});
 }
 // The reading room backs onto rising ground below the upper approach.
 wall(-8.5,H[0],0,21,H[1]-H[0],.22,cream);
 // Keep visitors back from the exposed edges of the north ramp.
 for(const x of [4,8.8]){
   const foot=grade(6.4,-25)+.05;
   for(let j=0;j<12;j++){
     const z=-24.5+j,y=foot+(H[2]-foot)*(j+.5)/12;
     const bottom=grade(x,z)-.32;
     wall(x,bottom,z,.17,y-bottom+.34,1,ash,0,'wall');
     box(x,y+.34,z,.25,.07,1,brick);
   }
 }
 // Unknown foliage. Use the shared shrub material, stem and contact kit.
 const beds=[];
 for(const [x,z,rx,height] of [[-17,-9.3,.81,4.1],[-13.4,-9.3,.84,4.5],
   [-20.1,-7.7,.72,.76],[-21.25,-7.7,.67,.8],[-22.5,-7.6,.78,.75],
   [2.4,-18,.76,.59],[1.25,-18,.78,.63],[.1,-18,.8,.6],
   [10.2,3,.87,1.23],[10.4,4.4,1.05,1.48],[10.7,5.7,.92,1.68]]){
   const [a,,d]=site(x,0,z);
   beds.push({x:a,y:grade(x,z),z:d,rx,height,color:height>2?'#365038':'#4d6836'});
 }
 const shrubs=new T.Group();
 if(store)shrubs.userData.climb=store;
 addClippedShrubs(shrubs,beds,{offset});parent.add(shrubs);
 const lift=interior({plans,root,box,wall,stop,base,deck,rail,stairs,lamp});
 // Local limestone grain and joint lines. A single permanent batch per
 // finish keeps sash lights, frames and low relief at the same resolution.
 const data=new Uint8Array(64*64*4);
 for(let i=0;i<4096;i++){
   const v=244+((i*137+i*i*11)%12)-(i%64===0||i<64?9:0);
   data.set([v,v,v,255],4*i);
 }
 const tex=new T.DataTexture(data,64,64);tex.needsUpdate=true;tex.magFilter=T.LinearFilter;
 for(const [i,parts] of batches.entries()){
   const surface=i?new T.MeshBasicMaterial():new T.MeshStandardMaterial({map:tex,roughness:.86});
   const mesh=new T.InstancedMesh(cube,surface,parts.length);
   parts.forEach(([m,color],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,new T.Color(color))});
   mesh.name=i?'Stephens · pendant lights':'Stephens · masonry and fittings';
   mesh.receiveShadow=!i;mesh.castShadow=!i;root.add(mesh);
 }
 parent.add(root);
 const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)];
 const nearest=y=>plans.reduce((p,f)=>Math.abs(y-f.y)<Math.abs(y-p.y)?f:p);
 const close=(x,z)=>Math.abs(x-ox)<45&&Math.abs(z-oz)<45;
 let last=performance.now(),awake=false;
 const visit={
   update(x,z,y){
     if(!awake&&!close(x,z))return;
     const [u,v]=local(x,z),h=y-base,now=performance.now(),dt=Math.min(.05,(now-last)/1000);
     last=now;awake=close(x,z);
     for(const pose of poses)pose(u,v,h,awake?dt:1);
     lift.tick(u,v,h,awake);
   },
   surface(x,z,y){
     if(!close(x,z))return;
     const [u,v]=local(x,z),h=y-base;
     const cab=lift.surface(u,v,undefined,h);
     if(cab!=null)return base+cab;
     for(const path of paths)if(contains(path,u,v)){
       const t=(v-path[2])/(path[3]-path[2]),floor=path[4]+(path[5]-path[4])*t;
       if(Math.abs(floor-h)<1.3)return base+floor;
     }
     const f=nearest(h);
     if(Math.abs(h-f.y)>1.35)return;
     if(f.rooms.some(r=>u>=r.x&&u<=r.x+r.w&&v>=r.z&&v<=r.z+r.d)&&!f.holes.some(r=>contains(r,u,v)))return base+f.y;
   },
   mapAt(x,z,y){
     if(!close(x,z))return;
     const [u,v]=local(x,z),h=y-base;
     const f=lift.ridingFrom(u,v)??nearest(h);
     if(Math.abs(h-f.y)>2.2)return;
     const r=f.rooms.find(r=>u>=r.x&&u<=r.x+r.w&&v>=r.z&&v<=r.z+r.d);
     if(!r)return;
     return {name:'Stephens Hall',plans,id:f.id,room:r.name||'Stephens Hall',x:u,z:v,planAngle:-yaw,obstacles,liftStops:lift.stops};
   }
 };
 Object.defineProperty(b,'mountedFloor',{value:visit,configurable:true});
}


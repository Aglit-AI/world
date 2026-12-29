// map-ref: campus-slot-13 · UC Berkeley Davis Hall · model.json index 13.
// https://ce.berkeley.edu/about/visitors
// https://odac.berkeley.edu/wayfinding/campus-buildings/davis-hall
// Space Plan I 3.4. Public west route only, no entry to the testing bay.
import * as T from 'three';
import {miniature} from '../miniatures.js';
import {trackDavisSlab} from '../campusFloorMask.js';
import {box,createStore,createSolids} from '../../climb/solids.js';
const id='cal-davis-west',label='Davis Hall',ceiling=3.62,depth=26.4,half=10.6;
const hinge=1.19,reach=.59,skin=.103,setback=.13,head=2.76;
const blue=0x323738,gold=0xbba782,iron=0x303638,linen=0xbdb9ad,oak=0x855b3d;
export function davisWest(b,ground){
 if(b.name!==label||b.x!==-39.1||b.z!==-272.6||b.rim?.length!==1||
    b.authored||b.model||b.entry||b.entryId||b.campusArt||b.edited||b.protected||b.residence||b.outlets?.length)return;
 const r=b.rim[0];
 if(r.length!==8||r[2][0]!==-68.1||r[2][1]!==-260.5)return;
 const [x,z]=r[2],[a,c]=r[1],[e,f]=r[3],L=Math.hypot(e-a,f-c);
 const nx=(c-f)/L,nz=(e-a)/L,normal=Math.atan2(nx,nz),yaw=normal-Math.PI/2;
 const y=ground(x,z,true)+.055;
 if(!Number.isFinite(y)||y+ceiling+.5>b.eave)return;
 const entry={id,x,z,normal,y,primary:true,length:2*hinge,approach:5,floorId:'3',
   side:'West entrance',doorType:'hinged',glazedEntry:true,openShell:true};
 Object.assign(b,{detailTier:1,protected:true,authored:true,entry,front:null,
   campusArt:{entryId:id,approach:5,streetEdges:new Set([1,2]),wall}});
 function wall(host,{i,parent,openings}){
   if(i!==1)return;
   openings.push({x,z,nx,nz,w:hinge*2,lo:y-.03,hi:y+head});
   const frame=new T.Group();frame.name=label;frame.position.set(x,y,z);frame.rotation.y=yaw;
   // Let district.rebuild retire this Group and its shared resources.
   frame.userData.reviewed=true;parent.add(frame);
   const shell=miniature(),pairs=[];
   const glass=new T.MeshStandardMaterial({color:0xb8d5da,transparent:true,opacity:.19,
     side:T.DoubleSide,depthWrite:false,roughness:.22});
   const pane=new T.PlaneGeometry(.97,1.35);

   openings.push({x,z,nx,nz,w:hinge*2,lo:y+head,hi:y+3.32});
   const upper=new T.Mesh(new T.PlaneGeometry(2*hinge,.56),glass);
   upper.rotation.y=Math.PI/2;upper.position.set(.01,3.04,0);
   upper.userData={glass:true,lightSource:false};frame.add(upper);
   for(const k of [-1,1]){
     shell.box(linen,.045,head/2,k*(hinge+.095),.48,head,.19);
     shell.box(blue,.061,head/2,k*(hinge+.025),.23,head,.052);
     const leaf=new T.Group(),m=miniature();
     leaf.position.set(-setback,0,k*hinge);frame.add(leaf);
     for(const d of [.055,1.125])m.box(blue,0,1.37,-k*d,.092,2.74,.11);
     for(const [a,h] of [[.47,.94],[2.515,.45]])m.box(blue,0,a,-k*reach,.09,h,.96);
     m.box(iron,.05,.115,-k*reach,.012,.19,.93);
     for(const sign of [-1,1])m.box(gold,sign*.075,1.12,-k*1.08,.055,.44,.04);
     m.mesh(leaf);
     const light=new T.Mesh(pane,glass);light.position.set(0,1.615,-k*reach);
     light.rotation.y=Math.PI/2;light.userData={glass:true,lightSource:false};leaf.add(light);
     pairs.push({k,leaf});
   }

   shell.box(iron,.02,head,0,.14,.07,2.48);
   shell.box(iron,.76,3.38,0,1.85,.12,3.92);
   // Narrow vertical formwork on the concrete cheeks.
   for(const side of [-1,1]){
     for(let j=0;j<2;j++){
       shell.box(linen,.065,1.7+j*3.4,side*3.57,.17,3.38,4.47);
       for(let k=0;k<28;k++)shell.box(0x9d9a91,.155,1.7+j*3.4,side*(1.4+k*.16),.022,3.36,.029);
     }
   }
   // The mapped west walk ends on the sill. No separate height field.
   shell.box(iron,.005,-.059,0,.19,.122,hinge*2);
   const plan=gallery(shell,frame,glass);
   shell.mesh(frame);
   trackDavisSlab(frame);
   host.doors.push({...entry,campusRoom:{depth,half,ceiling,name:label,
     create:async(origin,floor,site,angle)=>visit(origin,floor,site,angle,pairs,plan)}});
 }
}

// Local plan x is north along the west elevation, z is inward.
// Permanent batches include furniture and glazing, independent of visiting.
function gallery(kit,frame,glass){
 const fixed=[],rooms=[],furniture=[],seats=[],windows=[],lamps=miniature();
 const block=(x,y,z,w,h,d,color)=>kit.box(color,-z,y,x,d,h,w);
 function stop(x,z,w,d,h=ceiling){fixed.push([x,0,z,w,h,d])}
 function wall(x,z,w,d){
   block(x,ceiling/2,z,w,ceiling,d,0xd7d2c3);stop(x,z,w,d);
   block(x,.09,z,w+.018,.18,d+.018,iron);
 }
 function room(name,x,z,w,d){
   rooms.push({name,x,z,w,d,kind:'hall'});
   block(x+w/2,-.08,z+d/2,w,.16,d,0xb6b0a4);
   block(x+w/2,ceiling+.06,z+d/2,w,.12,d,0xe4e0d4);
   for(let k=1;k<d;k++)block(x+w/2,.001,z+k,w,.002,.014,0x817970);
   for(let k=1;k<w;k++)block(x+k,.0015,z+d/2,.014,.003,d,0x918778);
 }
 room('West entrance',-1.65,0,3.3,2);
 room('West lobby',-1.65,2,7.65,2.5);
 room('Structures bay overlook',6,2,4.6,18.4);
 room('Elevator lobby',6,20.4,4.6,6);
 wall(-1.65,2.25,.1,4.5);
 wall(3.825,2,4.35,.1);
 wall(1.65,1,.1,2);
 wall(8.3,2,4.6,.1);
 wall(2.175,4.5,7.65,.1);
 wall(10.6,14.2,.1,24.4);
 wall(8.3,depth,4.6,.1);
 for(const k of [-1,1])wall(k*(1.65+hinge)/2,.08,1.65-hinge,.12);
 // Room 300 overlooks the two-storey structures bay. Non-walkable
 // lower deck and trusses share the same coordinates as the glazing.
 stop(6,15.45,.16,21.9);
 block(6,.405,15.45,.16,.81,21.9,linen);
 block(6,3.41,15.45,.16,.42,21.9,linen);
 for(let i=0;i<6;i++){
   const z=4.5+(i+.5)*3.65;
   const panel=new T.Mesh(new T.PlaneGeometry(3.65,2.39),glass);
   panel.position.set(-z,2.005,6);panel.userData={glass:true,lightSource:false};
   frame.add(panel);windows.push([6,z,0,3.65]);
   block(6,2,z-1.825,.19,2.4,.09,iron);
   block(6,2.79,z,.18,.06,3.65,iron);
   block(-2.06,2.1,z,15.88,.32,.18,0x53606a);
   block(-8,-2.04,z,.48,8.28,.48,linen);
 }
 block(-2,-6.26,15.45,16,.16,21.9,0x707780);
 block(-2,3.5,15.45,16,.16,21.9,0x929795);
 block(-10,-1.3,15.45,.16,9.8,21.9,linen);
 for(const z of [4.5,26.4])block(-2,-1.3,z,16,9.8,.16,linen);
 block(6,2,26.355,.19,2.4,.09,iron);
 for(const x of [-4,1])block(x,1.7,15.45,.27,.48,21.9,0xd4a134);
 for(const z of [9,15,21]){
   for(let j=0;j<5;j++)block(10.13+(j-2)*.11,.43,z,.105,.09,2.4,oak);
   block(10.38,.73,z,.07,.54,2.4,oak);
   for(const s of [-1,1])block(10.13,.1925,z+s*.92,.49,.385,.085,iron);
   stop(10.13,z,.57,2.4,1);furniture.push([10.13,z,.57,2.4]);
   seats.push({x:-z,y:0,z:10.13,yaw:Math.PI,width:2.4,height:.475});
 }
 for(const z of [22.65,25.05]){
   for(const k of [-1,1])block(10.53,1.19,z+k*.46,.068,2.38,.91,0x747b7c);
   block(10.51,2.46,z,.13,.16,2.06,iron);
 }
 for(const [x,z] of [[0,3.25],[4,3.25],...[3.6,7,10.4,13.8,17.2,20.6,24].map(z=>[8.3,z])]){
   block(x,3.56,z,.46,.12,1.3,iron);
   lamps.box(0xffefcf,-z,3.48,x,1.19,.04,.37);
 }
 const light=lamps.mesh(frame);
 light.userData={lightSource:true,glass:false,control:'room'};
 light.material.emissive.setHex(0xffedcb);
 return {fixed,rooms,furniture,seats,windows};
}

function visit(origin,floor,site,yaw,pairs,{fixed,rooms,furniture,seats,windows}){
 const group=new T.Group(),store=createStore(),[x,z]=site(0),base=origin.y+floor;
 group.position.set(origin.x+x,base,origin.z+z);group.rotation.y=yaw;
 for(const [v,y,d,w,h,l] of fixed){
   const [a,b]=site(-d,v);
   store.add(box(origin.x+a,origin.z+b,l/2,w/2,yaw,base+y,base+y+h,'smooth',{noGrip:true}));
 }
 const motion=pairs.map(({k,leaf})=>{
   const [a,b]=site(-setback,k*hinge);
   const hit=store.add(box(origin.x+a,origin.z+b,skin,reach,yaw,base,base+2.74,'smooth',{noGrip:true,sweepRadius:2.65}));
   const row=[0,0,0,0,2.74,0];
   function pose(t){
     const q=k*t*Math.PI/2;
     const v=k*(hinge-reach*Math.cos(q)),u=-setback-k*reach*Math.sin(q);
     const [m,n]=site(u,v);
     hit.c=Math.cos(yaw+q);hit.s=Math.sin(yaw+q);hit.x=origin.x+m;hit.z=origin.z+n;
     row[0]=v;row[2]=-u;
     row[3]=2*(reach*Math.abs(Math.cos(q))+skin*Math.abs(Math.sin(q)));
     row[5]=2*(skin*Math.abs(Math.cos(q))+reach*Math.abs(Math.sin(q)));
     return q;
   }
   pose(0);
   return {row,move(t){leaf.rotation.y=pose(t)}};
 });
 const obstacles=fixed.concat(motion.map(l=>l.row));

 const plans=[{id:'3',floorLabel:'F3',building:'campus-slot-13',revision:1,y:0,
   source:'https://digicoll.lib.berkeley.edu/nanna/record/265180/files/berkeley_space_plan_v2_1.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0#page=36',estimated:true,partial:true,excerpt:true,trainingEligible:false,mapOrigin:'generated-collision',
   rooms,doors:[[0,0,2*hinge,0],[0,2,3.3,0],[6,3.25,0,2.5],[8.3,20.4,4.6,0]],
   furniture,windows,obstacles:fixed,features:[{id,kind:'exit',name:'West entrance',publicEntry:true,outdoors:true,x:0,z:0,to:[]}]}];
 const room=(u,v)=>rooms.find(r=>v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d);
 return {group,store,solids:createSolids([store]),floor,seats,sweepEntry:true,
   contains:(u,v)=>!!room(u,v),floorAt:()=>floor,bindShopDoor(){return ()=>{}},
   setEntranceProgress(t){for(const q of motion)q.move(t)},
   mapAt(u,v){const r=room(u,v);if(r)return {name:label,room:r.name,id:'3',plans,obstacles,x:v,z:-u,planAngle:Math.PI/2-yaw}},
   dispose(){for(const q of motion)q.move(0);group.removeFromParent();store.clear()}};
}

// map-ref: cal-goldman-west-250 · model.json record 82 (77 after height sort). Original home campus only.
// https://gspp.berkeley.edu/about/history  (west addition and courtyard, 2002)
// https://news.berkeley.edu/2018/10/29/media-advisory-a-wave-or-a-ripple-top-uc-experts-to-talk-midterm-elections/
// https://history.berkeley.edu/sites/default/files/event_venues.pdf#page=3
// West building, courtyard-facing blue doors and tiered in-the-round room.
// Door station, layout, section and furniture are estimates. Partial seating.
import * as T from 'three';
import {miniature} from '../miniatures.js';
import {box,createStore,createSolids} from '../../../../mechanics/climb/solids.js';

const id='cal-goldman-west-250',label='Goldman School · West building';
const half=5.7,depth=12.9,ceiling=3.78,lobby=2.45,hub=7.65;
const hinge=1.19,reach=.59,skin=.05,setback=.13,head=2.76;
const blue=0x1a4276,gold=0xd8b477,oak=0xab6841,linen=0xf0e5cd,iron=0x313d48;

export function goldmanWest(b,ground){
 if(b.name!=='Goldman School of Public Policy'||b.x!==-32.6||b.z!==-403.1||
    b.authored||b.model||b.entry||b.campusArt||b.edited||b.outlets?.length)return;
 const r=b.rim[0];
 if(r.length!==6||r[0][0]!==-26.2||r[1][1]!==-402.3)return;
 const [[x0,z0],[x1,z1]]=r,L=Math.hypot(x1-x0,z1-z0);
 const nx=(z1-z0)/L,nz=(x0-x1)/L,x=(x0+x1)/2,z=(z0+z1)/2;
 const normal=Math.atan2(nx,nz),yaw=normal-Math.PI/2,y=ground(x,z,true);
 if(!Number.isFinite(y)||y+ceiling+.5>b.eave)return;
 const entry={id,x,z,normal,y,primary:true,length:hinge*2,approach:5,floorId:'2',
   side:'West building · Courtyard',doorType:'hinged',glazedEntry:true,openShell:true,
   evidence:'Berkeley News, 29 October 2018 · fitted station'};
 Object.assign(b,{detailTier:1,protected:true,authored:true,entry,front:null,
   campusArt:{entryId:id,approach:5,streetEdges:new Set([0]),wall}});
 function wall(host,{parent,openings}){
   openings.push({x,z,nx,nz,w:hinge*2,lo:y-.03,hi:y+head});
   const frame=new T.Group();frame.name=label;frame.position.set(x,y,z);frame.rotation.y=yaw;
   // Let district.rebuild retire this Group and its shared resources.
   frame.userData.reviewed=true;parent.add(frame);
   const shell=miniature(),pairs=[];
   const glass=new T.MeshStandardMaterial({color:0xb8d5da,transparent:true,opacity:.19,
     side:T.DoubleSide,depthWrite:false,roughness:.22});
   const pane=new T.PlaneGeometry(.97,1.35);
   // Upper lights share actual apertures. No glazing behind the leaves.
   const upper=new T.PlaneGeometry(2.12,1.84);
   for(const v of [-6.2,-3.1,0,3.1,6.2]){
     openings.push({x:x-nz*v,z:z+nx*v,nx,nz,w:2.12,lo:y+4.42,hi:y+6.26});
     const light=new T.Mesh(upper,glass);light.position.set(.014,5.34,v);
     light.rotation.y=Math.PI/2;light.userData={glass:true,lightSource:false};frame.add(light);
     for(const dv of [-1.06,-.35,.35,1.06])shell.box(iron,.05,5.34,v+dv,.115,1.94,.06);
     for(const a of [4.42,5.7,6.26])shell.box(iron,.055,a,v,.12,.07,2.19);
     shell.box(linen,.085,4.31,v,.32,.15,2.34);
   }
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
   shell.box(linen,.04,2.94,0,.49,.36,2.8);
   shell.box(blue,.30,2.94,0,.03,.33,2.7);
   shell.box(iron,.53,3.25,0,1.57,.13,3.5);
   for(const k of [-1,1]){
     shell.box(linen,.04,1.54,k*1.62,.31,3.08,.28);
     shell.box(iron,.21,1.57,k*1.62,.08,.4,.15);
   }
   // Berkeley RTL, Finding Space. Automatic door plate to GSPP 250.
   // Existing proximity opener drives the leaves. Plate position estimated.
   shell.box(iron,.27,1.024,1.62,.05,.24,.20);
   shell.box(blue,.302,1.024,1.62,.019,.19,.16);
   shell.box(linen,.315,1.024,1.62,.009,.09,.087);
   shell.mesh(frame);
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=96;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#163560';ctx.fillRect(0,0,768,96);
   ctx.font='bold 48px sans-serif';ctx.fillStyle='#f9e7bf';ctx.textAlign='center';
   ctx.fillText('GOLDMAN   /   ROOM 250',384,65);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
   const sign=new T.Mesh(new T.PlaneGeometry(2.5,.3125),new T.MeshLambertMaterial({map}));
   sign.rotation.y=Math.PI/2;sign.position.set(.32,2.94,0);frame.add(sign);
   // No closed proxy underneath the moving leaves. Outdoor collision holds
   // the original survey until localSource hands off to the room store.
   host.doors.push({...entry,campusRoom:{depth,half,ceiling,name:label,
     create:async(origin,floor,site,angle)=>auditorium(origin,floor,site,angle,pairs)}});
 }
}

function auditorium(origin,floor,site,yaw,pairs){
 const group=new T.Group(),store=createStore(),kit=miniature(),lamps=miniature();
 const [x,z]=site(0),base=origin.y+floor,seats=[],fixed=[],furniture=[];
 group.position.set(origin.x+x,base,origin.z+z);group.rotation.y=yaw;
 group.name=label;group.userData={detailTier:1,estimated:true,trainingEligible:false,entrance:id};
 function stop(u,v,w,d,lo,h,turn=0){
   const [a,b]=site(u,v);
   store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw+turn,base+lo,base+lo+h,'smooth',{noGrip:true}));
   const c=Math.abs(Math.cos(turn)),s=Math.abs(Math.sin(turn));
   fixed.push([v,lo,-u,d*c+w*s,h,w*c+d*s]);
 }
 function wall(u,v,w,d,h=ceiling,lo=0){
   kit.box(linen,u,lo+h/2,v,w,h,d);stop(u,v,w,d,lo,h);
 }
 // Use a single, stepped, level annulus around the discussion floor.
 const step=.16,rad=3.38;
 kit.box(0x445863,-depth/2,-step-.08,0,depth,.16,2*half);
 kit.box(0xad917b,-lobby/2,-.08,0,lobby,.16,half*2);
 const ring=(t,k)=>{
   const a=-t*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
   const outer=Math.min(half/Math.max(.001,Math.abs(s)),(c>0?hub-lobby:depth-hub)/Math.max(.001,Math.abs(c)));
   const radius=k===0||k===1?rad:k===2?rad+.045:outer;
   return [radius*c-hub,k===0?-step:0,radius*s,k<2?gold:0x776d60];
 };
 kit.surface(96,3,(t,h)=>ring(t,Math.round(3*h)));
 const support=(u,v)=>Math.hypot(u+hub,v)<rad?-step:0;
 wall(-depth,0,.16,2*half,ceiling+step,-step);
 for(const k of [-1,1]){
   wall(-depth/2,k*half,depth,.16,ceiling+step,-step);
   wall(-.11,k*(half+hinge)/2,.19,half-hinge);
   wall(-lobby,k*(half+1.35)/2,.14,half-1.35);
   kit.box(oak,-lobby+.08,1.16,k*3.44,.035,2.32,3.75);
 }
 wall(-.11,0,.19,2*hinge,ceiling-head,head);
 wall(-lobby,0,.14,2.7,ceiling-2.83,2.83);
 wall(-depth/2,0,depth,2*half,.16,ceiling);
 kit.box(iron,-depth+.095,2.2,0,.05,2.42,4.3);
 kit.box(0xebe6d7,-depth+.13,2.2,0,.025,2.26,4.12);
 for(const k of [-1,1])for(const t of [1.2,4,7.65,11.3]){
   kit.box(iron,-t,ceiling-.055,k*2.76,1.55,.1,.54);
   lamps.box(0xffe6ad,-t,ceiling-.118,k*2.76,1.44,.035,.46);
 }
 // https://rtl.berkeley.edu/finding-space-podcast
 // Reserve two level spaces beside the entry aisle. Their locations are
 // fitted, not surveyed. Keep them free of seat prompts and collision.
 const levelBays=[];
 for(const k of [-1,1]){
   const v=k*1.1;
   levelBays.push({x:v,z:3.45,w:.92,d:1.34});
   // Inset brass corners on the annular deck, not a raised platform.
   for(const side of [-1,1])for(const end of [-1,1]){
     kit.box(gold,-3.45+end*.589,.003,v+side*.45,.16,.006,.02);
     kit.box(gold,-3.45+end*.66,.003,v+side*.36,.02,.006,.16);
   }
 }
 // Three open aisles, one centered on the courtyard pair. Each chair
 // points inward and uses the same transform for seat, back and collider.
 for(const [radius,n] of [[2.55,4],[4.08,7]])for(let bank=0;bank<3;bank++)for(let i=0;i<n;i++){
   if(n===7&&((bank===0&&i===0)||(bank===2&&i===n-1)))continue;
   const gap=Math.asin(1.03/radius),theta=bank*2*Math.PI/3+gap+(2*Math.PI/3-2*gap)*i/(n-1);
   const c=Math.cos(theta),s=Math.sin(theta),u=radius*c-hub,v=radius*s;
   const y=support(u,v),a=Math.atan2(-c,-s);
   kit.box(0x2f526b,u,y+.436,v,.51,.088,.48,0,a);
   kit.box(oak,u+c*.21,y+.711,v+s*.21,.5,.46,.065,0,a);
   for(const i of [-1,1])for(const j of [-1,1])
     kit.box(iron,u+.19*(-i*s-j*c),y+.2,v+.19*(i*c-j*s),.035,.4,.035);
   stop(u,v,.51,.5,y,.94,a);
   const [, ,m,w, ,d]=fixed[fixed.length-1];furniture.push([v,m,w,d]);
   seats.push({x:u,y,z:v,yaw:a,height:.48,width:.51});
 }
 const mesh=kit.mesh(group),panels=lamps.mesh(group);
 panels.userData.lightSource=true;panels.material.emissive.setHex(0xffe6ad);
 panels.material.emissiveIntensity=.72;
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
 const rooms=[{name:'Courtyard lobby',kind:'hall',x:-half,z:0,w:2*half,d:lobby},
   {name:'Room 250',kind:'room',x:-half,z:lobby,w:2*half,d:depth-lobby}];
 const plans=[{id:'2',building:id,y:0,revision:463,estimated:true,trainingEligible:false,excerpt:true,
   source:'https://news.berkeley.edu/2018/10/29/media-advisory-a-wave-or-a-ripple-top-uc-experts-to-talk-midterm-elections/',
   rooms,doors:[[0,0,2*hinge,0],[0,lobby,2.7,0]],windows:[],levelBays,furniture,obstacles:fixed,
   features:[{id:'courtyard',name:'Courtyard',x:0,z:0,kind:'exit',publicEntry:true,outdoors:true,to:[]}]}];
 const roomName=u=>rooms[-u>lobby?1:0].name;
 return {group,store,solids:createSolids([store]),seats,floor,sweepEntry:true,roomName,
   floorAt:(u,v)=>floor+support(u,v),
   setEntranceProgress(t){for(const leaf of motion)leaf.move(t)},
   mapAt:(u,v)=>({name:label,room:roomName(u),plans,obstacles,id:'2',x:v,z:-u,planAngle:Math.PI/2-yaw}),
   dispose(){group.removeFromParent();for(const m of [mesh,panels]){m.geometry.dispose();m.material.dispose()}store.clear()}};
}

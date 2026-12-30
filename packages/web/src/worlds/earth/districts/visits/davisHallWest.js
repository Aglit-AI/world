// map-ref: campus-slot-13 · UC Berkeley Davis Hall · model.json index 13.
// https://ce.berkeley.edu/about/visitors
// https://odac.berkeley.edu/wayfinding/campus-buildings/davis-hall
// Space Plan I 3.4–3.7, south wing. Estimated interior fit only.
// https://ce.berkeley.edu/programs/semm/facilities
// https://facilities.berkeley.edu/home/inclusive-restrooms
import {strips} from '../../../../buildings/architecture/glassOpenings.js';
import {installLifts} from '../libraryLifts.js';
import {G} from '../../../../core.js';
import * as T from 'three';
import {miniature} from '../miniatures.js';
import {trackDavisSlab} from '../../regions/us/berkeley/campusFloorMask.js';
import {box,createStore,createSolids} from '../../../../mechanics/climb/solids.js';
const id='cal-davis-west',label='Davis Hall',ceiling=3.62,depth=26.4,half=10.6;
const hinge=1.19,reach=.59,skin=.103,setback=.13,head=2.76;
const blue=0x323738,gold=0xbba782,iron=0x303638,linen=0xbdb9ad,oak=0x855b3d;
// Project the northern path junction onto rim 4, in the west plan frame.
const eastN=7.576,eastD=62.516,gate=1.08,flight=1.62;
export function davisWest(b,ground){
 if(b.name!==label||b.x!==-39.1||b.z!==-272.6||b.rim?.length!==1||
    b.authored||b.model||b.entry||b.entryId||b.campusArt||b.edited||b.protected||b.residence||b.outlets?.length)return;
 const r=b.rim[0];
 if(r.length!==8||r[2][0]!==-68.1||r[2][1]!==-260.5)return;
 const [x,z]=r[2],[a,c]=r[1],[e,f]=r[3],L=Math.hypot(e-a,f-c);
 const nx=(c-f)/L,nz=(e-a)/L,normal=Math.atan2(nx,nz),yaw=normal-Math.PI/2;
 const y=ground(x,z,true)+.055;
 if(!Number.isFinite(y)||y+ceiling+.5>b.eave)return;
 // Keep the supplied west route on a revised shell or a lower eave.
 const envelope=[[19.62,-.18],[7.28,.02],[0,0],[-11.87,.02],[-12.19,62.57],[18.94,62.49],[19,61.56],[19,55.42]];
 const full=y+22.18<=b.eave&&r.every(([u,v,h],j)=>h>y+22.18&&
   Math.abs(-(u-x)*nz+(v-z)*nx-envelope[j][0])<.08&&
   Math.abs(-(u-x)*nx-(v-z)*nz-envelope[j][1])<.08);
 const ex=x-nx*eastD-nz*eastN,ez=z-nz*eastD+nx*eastN;
 const ey=full?ground(ex,ez,true)+.035:NaN;
 const allow=full&&ey-y>.70&&ey-y<=1.08&&Math.abs(ground(ex-.8*nx,ez-.8*nz,true)-ey)<.16;
 const east=allow?{id:'cal-davis-east',x:ex,z:ez,y:ey,normal:Math.atan2(29.9,-8.7),
   primary:false,length:2*gate,floorId:'3',side:'East entrance',doorType:'sliding',
   glazedEntry:true,openShell:true,approach:4}:null;
 const entry={id,x,z,normal,y,primary:true,length:2*hinge,approach:5,floorId:'3',
   side:'West entrance',doorType:'hinged',glazedEntry:true,openShell:true};
 Object.assign(b,{detailTier:1,protected:true,authored:true,entry,front:null,
   campusArt:{entryId:id,approach:5,streetEdges:new Set(east?[1,2,4]:[1,2]),wall}});
 function wall(host,{i,parent,openings,offset}){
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
   // Ribbed metal sill, same footprint and top as the former solid.
   for(let j=0;j<7;j++)
     shell.box(j%2?0x666b69:iron,-.09+(j+.5)*.19/7,-.059,0,.19/7,.122,hinge*2);
   const plan=(full?gallery:westGallery)(shell,frame,glass,openings,x,y,z,nx,nz,offset,east);
   shell.mesh(frame);
   trackDavisSlab(frame,full,!!east);
   const west={...entry,campusRoom:{depth:full?60:depth,half:full?18:half,ceiling,name:label,
     create:async(origin,floor,site,angle)=>(full?visit:westVisit)(origin,floor,site,angle,pairs,plan)}};
   host.doors.push(west);
   if(east){
     Object.defineProperty(west,'davisEast',{value:east});
     host.doors.push(east);
   }
 }
}

// Local plan x is north along the west elevation, z is inward.
// Permanent batches include furniture and glazing, independent of visiting.
const levels=[-9.6,-5.6,0,4.4,8.8,13.2,17.6];
const source='https://digicoll.lib.berkeley.edu/nanna/record/265180/files/berkeley_space_plan_v2_1.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0#page=36';
const tile=0xc9c6bc,plaster=0xe3e0d6,teal=0x325559;
// Door 335 has an enclosed pocket beyond the positive-depth jamb.
const jamb=51.3,travel=1.66;
function holds335(x,z,y,margin=0){
 const p=G.player,r=Math.max(.4,p?.shape?.r||0)+.12+margin;
 return y<2.42&&y+(p?.shape?.h||1.85)>-.12&&
   Math.hypot(Math.max(0,Math.abs(x-6)-.10),Math.max(0,Math.abs(z-50.5)-.8))<r;
}
function occupied335(origin,x,y,z,nx,nz){
 const p=G.player?.pos;
 if(!p||!origin)return false;
 const a=p.x-origin.x-x,b=p.z-origin.z-z;
 return holds335(b*nx-a*nz,-a*nx-b*nz,p.y-origin.y-y,.22);
}
function gallery(kit,frame,glass,openings,ox,oy,oz,nx,nz,offset,east){
 const fixed=[],plates=[],seats=[],lamps=miniature(),lining=[];
 const block=(x,y,z,w,h,d,color)=>kit.box(color,-z,y,x,d,h,w);
 const plans=levels.map((y,i)=>({id:String(i+1),floorLabel:'F'+(i+1),building:'campus-slot-13',
   revision:i===4||i===2?3:2,y,source,estimated:true,partial:true,trainingEligible:false,mapOrigin:'generated-collision',
   rooms:[],doors:[],windows:[],features:[],furniture:[],obstacles:[]}));
 const eastLeaves=[],rise=east?east.y-oy:0;
 if(east){
   // District keeps the original surveyed wall segments. Supply the glass
   // and reveals here so the generated east treatment cannot face the doors.
   function cut(n,d,h,w,height,door=false){
     openings.push({x:ox-nx*d-nz*n,z:oz-nz*d+nx*n,nx:-nx,nz:-nz,w,
       lo:oy+h,hi:oy+h+height,davisDoor:door});
   }
   function clear(parent,d,h,n,w,height){
     const ob=new T.Mesh(new T.PlaneGeometry(w,height),glass);
     ob.rotation.y=-Math.PI/2;ob.position.set(-d,h,n);
     ob.userData={glass:true,lightSource:false};parent.add(ob);
   }
   cut(eastN,eastD,rise-.04,2*gate,2.79,true);
   for(const y of levels.slice(2))for(let j=0;j<8;j++){
     const n=-10.2+j*3.89,d=eastD+(eastN-n)*.0027;
     if(!y&&Math.abs(n-eastN)<4.2)continue;
     const mid=y+2.07;
     cut(n,d,mid-.89,2.47,1.78);
     clear(frame,d+.02,mid,n,2.5,1.8);
     for(const k of [-1,1]){
       block(n+k*1.26,mid,d+.044,.09,1.91,.18,linen);
       block(n,mid+k*.912,d+.02,2.45,.067,.26,linen);
     }
     block(n,mid,d+.07,.055,1.8,.07,iron);
   }
   for(const k of [-1,1]){
     // Pocket behind the facade. Limit the visible gap to the cut width.
     const leaf=new T.Group(),part=miniature();
     for(const s of [-1,1])part.box(iron,0,1.365,s*(gate/2-.032),.086,2.73,.064);
     part.box(blue,0,.204,0,.084,.408,gate-.128);
     part.box(blue,0,2.62,0,.084,.22,gate-.128);
     part.box(gold,0,1.22,0,.08,.056,gate-.128);
     clear(leaf,0,1.46,0,gate-.128,2.11);part.mesh(leaf);
     leaf.position.set(-eastD+.108,rise,eastN+k*gate/2);
     frame.add(leaf);eastLeaves.push({leaf,k});
     block(eastN+k*(gate+.08),rise+1.38,eastD+.04,.16,2.76,.16,blue);
   }
   block(eastN,rise+2.86,eastD,2.57,.22,.46,blue);
   block(eastN,rise+3.04,eastD+.44,3.22,.14,1.52,linen);
 }
 const privacy=new T.Group(),leaf=miniature();
 leaf.box(teal,0,1.15,0,1.6,2.3,.052);
 for(const k of [-1,1])leaf.box(gold,.62,1.1,.033*k,.05,.45,.014);
 const initial=occupied335(offset,ox,oy,oz,nx,nz)?1:0;
 leaf.mesh(privacy);privacy.position.set(-50.5-travel*initial,0,6);frame.add(privacy);
 for(const [i,f] of plans.entries()){
   const y=f.y,h=(levels[i+1]??22)-y;
   const wall=(x,z,w,d,color=plaster,height=h-.18)=>{
     block(x,y+height/2,z,w,height,d,color);fixed.push([x,y,z,w,height,d]);
   };
   function room(name,x,z,w,d,kind='room'){
     f.rooms.push({name,x,z,w,d,kind});
   }
   function slab(x0,x1,z0,z1){
     const w=x1-x0,d=z1-z0,x=x0+w/2,z=z0+d/2;
     block(x,y-.09,z,w,.18,d,i===1?0x919697:i===2?tile:0xb8b6ab);
     plates.push([x,y-.18,z,w,.18,d]);
   }
   function lamp(x,z,w=1.4){
     block(x,y+h-.26,z,w+.1,.16,.42,iron);
     lamps.box(0xffefcf,-z,y+h-.352,x,.34,.024,w);
   }
   function prop(x,z,w,d,ht,color){
     wall(x,z,w,d,color,ht);f.furniture.push([x,z,w,d]);
   }
   function seat(x,z,width=2.4){
     const compact=width===.56,deep=compact ? .46 : .57;
     block(x,y+.43,z,deep-.06,.09,width,oak);
     block(x+deep/2-.035,y+.73,z,.07,.54,width,oak);
     for(const s of [-1,1])block(x,y+.1925,z+s*width*.36,deep-.08,.385,.07,iron);
     fixed.push([x,y,z,deep,1,width]);f.furniture.push([x,z,deep,width]);
     seats.push({x:-z,y,z:x,yaw:Math.PI,width,height:.475});
   }
   // Slab strips leave the two passenger shafts, switchback and freight
   // shaft open. The viewing level also leaves the test floor uncovered.
   slab(-11,-8,2,60);slab(6,11,2,60);
   if(i===2){slab(-8,6,2,5);slab(-8,6,47,60)}
   else if(i===4){
     // Same uninterrupted support. The warm speckled finish replaces
     // these faces only, without a second plate above the doorway.
     slab(-8,6,2,5);slab(-8,6,19,60);
     plates.push([-1,y-.18,12,14,.18,14]);
     const tones=[0xad8060,0xb28463,0xb38666,0xae8261];
     for(let j=0;j<14;j++)for(let k=0;k<14;k++)
       block(j-7.5,y-.09,k+5.5,1,.18,1,tones[(j*3+k*5+j*k)%4]);
   }else slab(-8,6,2,60);
   slab(11,17,2,23.85);slab(11,17,26.4,32);slab(11,17,41.4,47);
   slab(17,18,2,60);
   if(i<4){slab(11,14,47,49.55);slab(11,17,49.55,60)}
   else slab(11,17,47,60);
   // Leave the exterior apertures to the existing shell. Retain fall protection
   // on the inside of every reveal, regardless of the number of glazing cuts.
   function perimeter(x,z,w,d){
     if(i<2)return wall(x,z,w,d,linen);
     fixed.push([x,y,z,w,h-.18,d]);
     lining.push({f,x,z,w,d,top:y+h-.18});
   }
   perimeter(-11,31,.14,58);perimeter(18,31,.14,58);if(i!==2||!east)perimeter(3.5,60,29,.14);
   else{
     const n=eastN,a=n-1.22,b=n+1.22;
     perimeter((a-11)/2,60,a+11,.14);perimeter((18+b)/2,60,18-b,.14);
     const length=eastD-60;
     for(const k of [-1,1]){
       wall(n+k*1.22,60+(length-.28)/2,.14,length-.28,linen);
       kit.rod(gold,[-60,.97,n+k*1.092],[-60-flight,rise+.97,n+k*1.092],.035);
       fixed.push([n+k*1.16,rise,eastD+.04,.16,2.76,.16]);
     }
     for(let j=0;j<6;j++){
       const z=60+(j+.5)*flight/6,top=rise*(j+1)/6;
       block(n,top/2-.05,z,2.30,top+.1,flight/6,linen);
       block(n,top-.012,z-flight/12+.032,2.27,.024,.064,iron);
     }
     const len=length-flight+.16;
     block(n,rise-.095,60+flight+len/2,2.44,.19,len,linen);
     plates.push([n,rise-.19,60+flight+len/2,2.44,.19,len]);
     block(n,4.31,60+length/2,2.44,.18,length,linen);
     plates.push([n,4.22,60+length/2,2.44,.18,length]);
     lamp(n,61.3);
     room('East entrance',a,60,b-a,length,'hall');
     f.doors.push([n,60,2.30,0],[n,eastD,gate*2,0]);
     f.features.push({id:east.id,kind:'exit',name:east.side,publicEntry:true,outdoors:true,x:n,z:eastD,to:[]});
   }
   if(i===2){
     // Keep the west floor flush through the swing. The sill projects
     // .09 into this strip. Terminate the textured insert at the metal.
     plates.push([0,-.18,1,3.3,.18,2]);
     for(const k of [-1,1])block(k*(1.65+hinge)/2,-.09,1,1.65-hinge,.18,2,tile);
     block(0,-.15,.045,hinge*2,.06,.09,tile);
     for(let j=0;j<18;j++)
       block(0,-.09,.09+(j+.5)*.075,hinge*2,.18,.075,j%2?0x535759:0x494e50);
     block(0,-.09,1.72,hinge*2,.18,.56,tile);
     room('West entrance',-1.65,0,3.3,2,'hall');
     for(const k of [-1,1]){
       wall(k*1.65,1,.1,2);wall(k*(1.65+hinge)/2,.08,1.65-hinge,.12);
     }
     perimeter(-6.325,2,9.35,.14);perimeter(9.825,2,16.35,.14);
     f.doors.push([0,0,2*hinge,0],[0,2,3.3,0]);
     f.features.push({id,kind:'exit',name:'West entrance',publicEntry:true,outdoors:true,x:0,z:0,to:[]});
   }else perimeter(3.5,2,29,.14);
   room(i===2?'West lobby':'West corridor',-11,2,22,3,'hall');
   room(i===2?'Structures bay overlook':'North corridor',6,5,5,21.4,'hall');
   room('Elevator lobby',6,26.4,12,5.6,'hall');
   room('North passage',6,32,5,15,'hall');
   room('South passage',-11,5,3,42,'hall');
   room('East hall',-11,47,22,2,'hall');
   room('East passage',6,49,5,11,'hall');
   for(const z of [3.5,9,15,21,27,34,40,46,52,58])lamp(8.25,z);
   for(const z of [9,21,33,45])lamp(-9.5,z);
   lamp(0,3.4);lamp(14,29);lamp(0,48);
   for(const z of [9,15,21])seat(9.33,z);
   // Enclosed wings. Doors open directly onto the continuous circulation loop.
   function suite(name,a,b,r=6,kind='room',door=(a+b)/2){
     wall(r,(a+door-.85)/2,.13,door-a-.85);
     wall(r,(b+door+.85)/2,.13,b-door-.85);
     f.doors.push([r,door,0,1.7]);
     block(r,y+2.37,door,.16,.14,1.82,teal);
     block(r,y+(h+2.26)/2,door,.13,h-2.62,1.7,plaster);
     if(r===11)room(name,r,a,7,b-a,kind);
     else room(name,-8,a,14,b-a,kind);
   }
   const programs=[
     ['Cement preparation','Characterization','Chemistry','Materials storage'],
     [],[],
     ['434 · Research','471 · Teaching','477 · Research','481 · Teaching','485 · Research'],
     ['502 · T.Y. Lin Classroom','534 · Classroom','532 · Drafting'],
     ['Hydraulics','Water laboratory','Graduate offices','Environmental research'],
     ['Meeting room','Offices','Conference room','Faculty offices']
   ];
   if(i!==1&&i!==2){
     const names=programs[i],dz=42/names.length;
     // Daylight across the south passage. The lecture room remains opaque.
     if(i===4)wall(-8,26,.14,42);
     else{
       fixed.push([-8,y,26,.14,h-.18,42]);
       block(-8,y+.49,26,.14,.98,42,linen);
       block(-8,y+h/2+1.41,26,.14,h-3.18,42,linen);
       const pane=new T.Mesh(new T.PlaneGeometry(42,2.02),glass);
       pane.position.set(-26,y+1.99,-8);pane.userData={glass:true,lightSource:false};
       frame.add(pane);f.windows.push([-8,26,0,42]);
       for(let j=1;j<12;j++)block(-8,y+1.99,5+j*3.5,.17,2.02,.08,iron);
     }
     wall(-1,5,14,.14);
     for(const [j,name] of names.entries()){
       const a=5+dz*j,b=a+dz;
       suite(name,a,b);wall(-1,b,14,.14);
       if(i===4&&j===0){
         // CEE, 11 Jan 2017, https://ce.berkeley.edu/news/1737
         // Two projection screens flank a multi-panel chalkboard. The
         // desk layout is a fit inside the existing inferred room.
         const lin=f.rooms[f.rooms.length-1];
         Object.assign(lin,{source:'https://ce.berkeley.edu/news/1737',
           estimated:true,confidence:'low',trainingEligible:false});
         const centre=(a+b)/2;
         fixed.push([6,y+2.30,centre,.16,h-2.48,1.70]);
         // Chalk ledge and framing. Keep the blocking volume at the wall.
         fixed.push([-7.79,y,centre,.28,3.65,12.44]);
         f.furniture.push([-7.79,centre,.28,12.44]);
         for(let m=-1;m<=1;m++){
           const z=centre+m*1.95;
           block(-7.885,y+1.77,z,.09,1.99,1.95,0x97978a);
           block(-7.824,y+1.77,z,.032,1.91,1.90,[0x414841,0x464c45,0x444b46][m+1]);
         }
         block(-7.795,y+.735,centre,.26,.06,5.85,0x747873);
         for(const k of [-1,1]){
           const z=centre+4.57*k;
           block(-7.84,y+2.21,z,.18,2.43,3.12,blue);
           block(-7.729,y+2.21,z,.042,2.29,2.99,0xf2f1e9);
           block(-7.81,y+3.51,z,.24,.17,3.25,iron);
           block(-2.43,y+3.92,z,.07,.60,.07,iron);
           block(-2.43,y+3.54,z,.47,.16,.38,linen);
           block(-2.69,y+3.54,z,.05,.10,.12,blue);
         }
         for(const x of [-6.34,-3.3,-.26,2.78,4.87])
           for(const k of [-1,1])lamp(x,centre+k*2.59,1.83);
         // Five rows of four paired tables on either side of the aisle.
         // Seat backs face the entrance so the player faces the screens.
         for(let r=0;r<5;r++)for(const side of [-1,1])for(let pair=0;pair<4;pair++){
           const x=-4.9+r*2.21,z=centre+side*(1.37+1.28*pair),t=x-.64;
           const wood=(r+pair)%2?0x975937:0xa66743;
           block(t,y+.733,z,.57,.054,1.24,wood);
           block(t,y+.676,z,.12,.06,1.14,iron);
           for(const end of [-1,1]){
             const v=z+end*.49;
             block(t,y+.347,v,.06,.598,.06,iron);
             block(t,y+.024,v,.48,.048,.067,iron);
             seat(x,z+end*.32,.56);
           }
           fixed.push([t,y,z,.57,.76,1.24]);
           f.furniture.push([t,z,.57,1.24]);
         }
         continue;
       }
       for(const x of [-4,2])lamp(x,a+dz/2,3);
       if(i===4&&j===1){
         // Nine rows with two side aisles and a centre aisle.
         block(-7.88,y+1.87,a+7,.09,2.26,7,teal);
         block(-7.81,y+2.04,a+7,.04,1.76,3.3,0xf4f1e8);
         block(-1,y+h-.52,a+7,.6,.5,.36,iron);
         for(let row=0;row<9;row++)for(let j=0;j<(row===8?5:10);j++)
           seat(-6.62+row*1.38,a+1.79+j*.98+(j>=5?1.6:0),.56);
       }else{
         for(const x of [-5,1]){
           prop(x,a+1.45,3.45,.94,.89,oak);
           block(x,y+1.17,a+1.45,.94,.55,.11,teal);
           prop(x,b-1.15,3.44,.64,1.93,linen);
           seat(x+1.1,a+3,.84);
         }
       }
     }
   }else{
     wall(-8,26,.16,42);
     for(const z of [5,47])wall(-1,z,14,.15);
     if(i===1){
       room('Structures laboratory',-8,5,14,42);
       wall(6,26,.16,38);f.doors.push([6,6,0,2],[6,46,0,2]);
       block(-1,y+.005,26,12.50,.01,40.23,0x6f7676);
       for(let j=0;j<20;j++)for(let k=0;k<6;k++)
         block(-6+2*k,y+.018,7+2*j,.13,.026,.13,iron);
       for(const x of [-6.65,4.65]){
         for(const z of [8,17,26,35,44])prop(x,z,.56,.62,8.1,linen);
         block(x,2.7,26,.56,.4,41,iron);
       }
       for(const z of [19,20.2])block(-1,3.11,z,12,.42,.39,0xd4a134);
       block(-2,2.6,19.6,1.2,.64,1.9,teal);
       for(const x of [-2.22,-1.78])block(x,.96,19.6,.046,2.64,.046,iron);
       block(-2,-.46,19.6,.64,.26,.42,gold);
       for(const x of [-3,1])prop(x,30,.75,1,3.6,0x824533);
       block(-1,y+3.88,30,5,.56,1.03,0x824533);
     }else{
       fixed.push([6,0,26,.16,h-.18,42]);
       block(6,.405,26,.16,.81,42,linen);block(6,3.71,26,.16,1.02,42,linen);
       for(let j=0;j<12;j++){
         const z=6.75+j*3.5;
         const pane=new T.Mesh(new T.PlaneGeometry(3.5,2.39),glass);
         pane.position.set(-z,2.005,6);pane.userData={glass:true,lightSource:false};
         frame.add(pane);f.windows.push([6,z,0,3.5]);
         block(6,2,z-1.75,.19,2.4,.08,iron);
         if(j%2===0)lamp(-1,z,5);
       }
     }
   }

   // North service rooms and the three lift wells.
   const lab=['Preparation','Concrete teaching hall','Displays','Teaching support','Computing','Lab support','Records'][i];
   wall(14.5,23.78,7,.12);suite(lab,2,23.85,11);
   lamp(14,8);lamp(14,18);
   if(i===1){
     block(14.5,y+.01,13,6.1,.02,12.19,0x777f81);
     for(let j=0;j<5;j++)block(14.5,y+.023,9+2*j,5.9,.014,.055,iron);
   }else for(const z of [6,11,16,21]){
     prop(16,z,1.4,2.8,1.15,oak);seat(14,z,1.16);
   }
   for(const [x,z,dir,n,max] of [[12.5,26.4,1,'west',7],[15.5,26.4,1,'east',7],[15.5,47,-1,'freight',4]]){
     if(i>=max)continue;
     const name=n==='freight'?'Freight lift':'Passenger lift';
     f.features.push({id:'davis-'+n,kind:'lift',name,x,z,liftDir:dir,shaftClear:true,
       to:plans.slice(0,max).filter(p=>p!==f).map(p=>p.id)});
     f.doors.push([x,z,1.56,0]);room(name,x-1.5,z-(dir===1?2.55:0),3,2.55,'lift');
   }
   wall(17.5,25.125,1,2.55,linen);
   room(i<4?'Freight lobby':'Service hall',11,41.4,7,5.6,'hall');
   const service=i<4?49.55:47;
   if(i<4){wall(12.5,48.275,3,2.55,linen);wall(17.5,48.275,1,2.55,linen)}
   wall(14.5,service,7,.13);
   suite(i===2?'Research assistants':'Store',service,60,11);
   prop(16.8,55,1.4,6.2,2.22,teal);lamp(14,55);
   // Double flight. The top returns to the same lobby as the next ascent.
   room('Stairs',11,32,6,9.4,'stairs');
   f.features.push({id:'davis-stair',kind:'stairs',name:'Stairs',x:14,z:31.4,
     to:plans.filter(p=>Math.abs(p.y-y)<6&&p!==f).map(p=>p.id)});
   for(const x of [11,17])wall(x,36.7,.14,9.4,linen,h);
   wall(17.5,36.7,1,9.4,linen,h);
   wall(14,41.4,6,.14,linen,h);
   wall(14,35.2,.12,6.4,teal,h);
   if(i===0||i===6)wall(i===0?15.5:12.5,32,3,.15);
   if(i<6){
     const count=Math.ceil(h/.35),run=6.4/count,rise=h/2/count;
     for(let j=0;j<count;j++)for(const side of [-1,1]){
       const top=y+h/2+side*(count-j-(side<0?1:0))*rise;
       const x=14+1.5*side,z=32+(j+.5)*run;
       block(x,top-.11,z,2.9,.22,run,linen);
       block(x,top-.013,z-run*.5+.032,2.9,.026,.064,gold);
       block(14+side*.16,top+.91,z,.085,.09,run,oak);
     }
     block(14,y+h/2-.1,39.9,5.86,.2,3,linen);
     lamps.box(0xffefcf,-41.29,y+h/2+2,14,.05,.15,2);
   }
   // The south-east rooms are fitted from program rather than surveyed.
   wall(-11+1.5,49,3,.13);
   if(i===2){
     room('Student lounge',-8,49,7,11);room('335',-1,49,7,4.5,'restroom');
     room('337',-1,53.5,7,6.5);
     wall(-1,54.5,.13,11);wall(2.5,53.5,7,.14);
     wall(-6.5,49,3,.13);wall(1.25,49,9.5,.13);
     f.doors.push([-4.25,49,1.5,0],[6,50.5,0,1.6],[6,56.75,0,1.7]);
     wall(6,49.35,.13,.7);// The two skins enclose the full 1.66 m travel. Their wall
     // contact already protects the parked portion, including both pulls.
     for(const x of [5.923,6.077])block(x,1.17,52.15,.046,2.34,1.70,plaster);
     block(6,3.28,52.15,.2,1.88,1.70,plaster);
     block(6,2.11,54.45,.13,4.22,2.90,plaster);
     fixed.push([6,0,52.15,.20,4.22,1.70],[6,0,54.45,.13,4.22,2.9]);wall(6,58.8,.13,2.4);
     block(6,3.275,50.5,.13,1.89,1.6,plaster);
     f.features.push({id:'davis-335',name:'335',kind:'restroom',x:2.6,z:51.25,to:[]});
     prop(.15,51.7,.8,1.07,.46,0xecebe4);
     block(-.61,.68,51.7,.34,.76,.86,0xf4f3ee);
     block(.12,.468,51.7,.45,.02,.62,0x607978);
     block(-.82,.87,51.7,.06,.07,1.9,iron);
     prop(3.6,52.97,1.3,.76,.84,0xeeeae2);block(3.6,.93,53.14,.08,.18,.1,iron);
     block(3.6,1.58,53.39,1.25,1.05,.04,0xb1c5c4);
     lamp(2.5,51);lamp(2.5,57);lamp(-4.5,55);
     seat(-2.8,55,3);prop(-4.5,55,1.1,2,.66,oak);prop(2.5,58.75,4,.85,.85,oak);
   }else{
     room(i===0?'Storage':i===1?'Workshop':'Workroom',-8,49,14,11);
     wall(-1,49,14,.13);wall(6,51.8,.13,5.6);wall(6,58.2,.13,3.6);
     f.doors.push([6,55.5,0,1.8]);lamp(0,55);
     prop(-2,51,7,1,.93,teal);prop(-2,58,7,1,.93,oak);
   }
   wall(-8,54.5,.13,11);wall(-9.5,54.5,3,11,linen);
 }
 // openPanes appends the glazed rectangles after the west callback in the
 // same synchronous assembly. Fit the inner skin to that finished list only.
 queueMicrotask(()=>{
   if(!frame.parent)return;
   const trim=miniature();
   for(const {f,x,z,w,d,top} of lining){
     const side=d>w,mid=side?z:x,half=(side?d:w)/2,holes=[];
     for(const p of openings){
       if(p.davisDoor)continue;
       const dx=p.x-ox,dz=p.z-oz,n=-dx*nz+dz*nx,t=-dx*nx-dz*nz;
       const dot=Math.abs(nx*p.nx+nz*p.nz);
       if(side?dot>.07||Math.abs(n-x)>2:dot<.99||Math.abs(t-z)>2.85)continue;
       const c=side?t:n,l=Math.max(mid-half,c-p.w/2),r=Math.min(mid+half,c+p.w/2);
       const lo=Math.max(f.y,p.lo-oy),hi=Math.min(top,p.hi-oy);
       if(!(r>l&&hi>lo))continue;
       holes.push({l,r,lo,hi});
       f.windows.push(side?[x,(l+r)/2,0,r-l]:[(l+r)/2,z,r-l,0]);
     }
     holes.sort((a,b)=>a.lo-b.lo);
     strips(mid-half,mid+half,f.y,top,holes,(a,b,lo,hi)=>{
       const c=(a+b)/2;
       trim.box(linen,side?-c:-z,(lo+hi)/2,side?x:c,side?b-a:d,hi-lo,side?w:b-a);
     });
   }
   trim.mesh(frame);
 });
 block(3.5,22.09,31,29,.18,58,linen);
 plates.push([3.5,22,31,29,.18,58]);
 block(0,3.72,1,3.3,.2,2,linen);plates.push([0,3.62,1,3.3,.2,2]);
 const light=lamps.mesh(frame);
 light.userData={lightSource:true,glass:false,control:'room'};
 light.material.emissive.setHex(0xffedcb);
 return {fixed,plates,plans,seats,privacy,eastLeaves,rise};
}

function visit(origin,floor,site,yaw,pairs,{fixed,plates,plans,seats,privacy,eastLeaves,rise}){
 const group=new T.Group(),store=createStore(),[x,z]=site(0),base=origin.y+floor;
 group.position.set(origin.x+x,base,origin.z+z);group.rotation.y=yaw;
 function body(v,y,d,w,h,l,sweepRadius){
   const [a,b]=site(-d,v);
   return store.add(box(origin.x+a,origin.z+b,l/2,w/2,yaw,base+y,base+y+h,'smooth',{noGrip:true,sweepRadius}));
 }
 for(const row of fixed)body(...row);
 for(const row of plates)body(...row);
 const root=new T.Group(),kit=miniature(),shaft=[];
 root.rotation.y=-Math.PI/2;group.add(root);
 const lifts=installLifts({fittedJambs:true,T,G,root,base,plans,zone(){},
   box:(x,y,z,w,h,d,color)=>kit.box(color,x,y,z,w,h,d),
   wall(x,y,z,w,h,d,color){
     kit.box(color,x,y+h/2,z,w,h,d);
     const row=[x,y,z,w,h,d];shaft.push(row);body(...row);
   }});
 lifts.bind((x,z,depth=.12)=>body(x,levels[0],z,1.56,2.56,depth));
 kit.mesh(root);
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

 // Preserve a live pose on rebinding. Seed the contact before exposing
 // the store, even if the resident never received a last tracking tick.
 let open=occupied335(origin,x,floor,z,Math.cos(yaw),-Math.sin(yaw))?1:
   Math.max(0,Math.min(1,(-privacy.position.x-50.5)/travel));
 const panel=body(6,0,50.5,.08,2.3,1.6,2.7),row=[6,0,50.5,.08,2.3,1.6];
 function slide(t){
   open=t;
   privacy.position.x=-50.5-travel*t;
   const exposed=Math.max(0,1.6-travel*t);
   row[2]=jamb-exposed/2;row[5]=exposed;
   const [a,b]=site(-row[2],6);
   panel.x=origin.x+a;panel.z=origin.z+b;panel.hx=exposed/2;
   panel.top=base+(row[4]=exposed>0?2.3:0);
 }
 slide(open);
 const dual=eastLeaves.length===2;
 const wings=eastLeaves.map(({leaf,k})=>{
   const z=eastD-.108,hit=body(eastN+k*gate/2,rise,z,gate,2.73,.086,2.3);
   const rect=[eastN+k*gate/2,rise,z,gate,2.73,.086];
   function move(t){
     const width=Math.max(0,gate-(gate+.04)*t);
     leaf.position.z=eastN+k*(gate/2+(gate+.04)*t);
     rect[0]=eastN+k*(gate-width/2);rect[3]=width;
     const [a,b]=site(-z,rect[0]);
     hit.x=origin.x+a;hit.z=origin.z+b;hit.hz=width/2;
     hit.top=base+rise+(rect[4]=width>0?2.73:0);
   }
   return {move,rect};
 });
 let westOpen=0,eastOpen=0;
 const cos=Math.cos(yaw),sin=Math.sin(yaw);
 function local(a,b){
   const X=a-origin.x-x,Z=b-origin.z-z;
   return [X*sin+Z*cos,-X*cos+Z*sin];
 }
 function portals(v,d,height,reset=false){
   const r=Math.max(.42,G.player?.shape?.r||0);
   const west=height>-.6&&height<2.94&&Math.abs(v)<hinge+r+.38&&d> -2.55&&d<3.6;
   const east=height>-.42&&height<rise+2.84&&Math.abs(v-eastN)<gate+r+.32&&Math.abs(d-eastD)<2.75;
   const dt=Math.min(.06,G.time.dt||0)/.35;
   function step(t,near){
     if(reset)return near?1:0;
     return near?Math.min(1,t+dt):Math.max(0,t-dt);
   }
   const w=step(westOpen,west),e=step(eastOpen,east);
   if(reset||w!==westOpen)for(const q of motion)q.move(w*w*(3-2*w));
   if(reset||e!==eastOpen)for(const q of wings)q.move(e*e*(3-2*e));
   westOpen=w;eastOpen=e;
 }
 function park(){
   if(!dual)return;
   const p=G.player?.pos;
   if(!p)return portals(0,0,Infinity,true);
   const [v,d]=local(p.x,p.z);
   // Preserve a clear occupied sweep. A distant, inactive preview stays shut.
   const sill=Math.abs(d-eastD)<.76||d>=-.65&&d<=1.96;
   portals(v,d,sill?p.y-base:Infinity,true);
 }
 if(dual)park();
 const obstacles=fixed.concat(shaft,motion.map(l=>l.row),[row],wings.map(q=>q.rect));
 for(const f of plans)f.obstacles=obstacles.filter(q=>q===row||wings.some(w=>w.rect===q)?f.id==='3':q[1]<=f.y+1.9&&q[1]+q[4]>f.y+.1);
 function track(u,v,y,inside){
   if(dual)portals(v,-u,y-base);
   lifts.tick(v,-u,y-base,inside);
   // Opening only retracts the exposed interval. Guard the entire closing
   // sweep with the avatar radius on both sides even as inside flips.
   const want=holds335(v,-u,y-base,open>0 ? .68 : .38)?1:0;
   if(want===open)return;
   const step=Math.min(.06,G.time.dt||0)*2.2;
   slide(open+Math.sign(want-open)*Math.min(step,Math.abs(want-open)));
 }
 function closest(y){
   let best=plans[0];
   for(const f of plans)if(Math.abs(f.y-y)<Math.abs(best.y-y))best=f;
   return best;
 }
 function support(x,z,y){
   if(dual&&z>60&&Math.abs(x-eastN)<=1.22&&y>-.45&&y<rise+2.82)
     return rise*Math.min(6,Math.ceil((z-60)*6/flight))/6;
   const car=lifts.surface(x,z,null,y);
   if(car!=null)return car;
   if(x>11&&x<17&&z>32&&z<41.4){
     let best=Infinity;
     for(let i=0;i<6;i++){
       const h=levels[i+1]-levels[i],n=Math.ceil(h/.35);
       const t=z>=38.4 ? .5 : x<14?Math.ceil((z-32)*n/6.4)/(2*n):1-Math.floor((z-32)*n/6.4)/(2*n);
       const a=levels[i]+h*t;
       if(Math.abs(a-y)<Math.abs(best-y))best=a;
     }
     return best;
   }
   return closest(y).y;
 }
 const room=(f,x,z)=>f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
 return {group,store,solids:createSolids([store]),floor,seats,sweepEntry:true,drop:-levels[0],totalHeight:22,
   contains:(u,v)=>v>=-11&&v<=18&&u<=-2&&u>=-60||Math.abs(v)<=1.65&&u<=0&&u>=-2,
   floorAt:(u,v,y=base)=>floor+support(v,-u,y-base),bindShopDoor(){return ()=>{}},track,
   davisPortals:dual,park,
   retain:()=>dual&&(eastOpen>0||westOpen>0),
   extendsRoom(u,v,y=G.player.pos.y){
     return dual&&-u>60&&-u<eastD+1.05&&Math.abs(v-eastN)<=1.22&&
       y>base-.45&&y<base+rise+2.82;
   },
   exitLanding(ax,az,bx,bz){
     if(!dual||eastOpen<.999||Math.abs(G.player.pos.y-base-rise)>.42)return false;
     const [n,d]=local(ax,az),[m,e]=local(bx,bz);
     // Hand over while still inside the visit store, past the open pair.
     // The ordinary 9 cm substeps then cross onto outdoor collision.
     return d>eastD+.62&&d<eastD+1.06&&e>eastD+.6&&
       Math.abs(n-eastN)<=1.22&&Math.abs(m-eastN)<=1.5;
   },
   setEntranceProgress(t){if(!dual)for(const q of motion)q.move(t)},
   mapAt(u,v,y=base){
     const f=lifts.ridingFrom(v,-u)??closest(y-base),r=room(f,v,-u);
     if(r)return {name:label,room:r.name,id:f.id,plans,liftStops:lifts.stops,
       obstacles,footY:y-base,x:v,z:-u,planAngle:Math.PI/2-yaw};
   },
   dispose(){
     lifts.dispose();
     if(dual)park();else for(const q of motion)q.move(0);
     root.traverse(q=>{if(q.isMesh){q.dispose?.();q.geometry.dispose();q.material.dispose()}});
     group.removeFromParent();store.clear();
   }};
}

// Original west passage for lower or revised shells.
function westGallery(kit,frame,glass){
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

function westVisit(origin,floor,site,yaw,pairs,{fixed,rooms,furniture,seats,windows}){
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

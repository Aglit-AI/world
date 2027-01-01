// Campus edge survey gaps. Plans © OpenStreetMap contributors (ODbL).
// Dimensions above grade, bay spacing and colour are artistic estimates.
// UC Berkeley ODAC entrance guides, Cal Performances venue plans, Grimes
// construction updates, NPS 83001172 p2 and Bancroft Way historic survey.
// Keep the survey order here, including the short party-wall segments.
import {campusArrival} from '../../../districts/foyerVenues.js';
import {surface} from '../../../../../buildings/architecture/masonry.js';

const grimes=[[-64.8,-249.1],[-54.6,-213.3],[-36.3,-218.5],[-38.9,-227.7],[-33.8,-229.1],[-23.2,-232.1],[-22.1,-228.3],[-1.1,-234.2],[1.4,-234.9],[1.8,-235],[-2.5,-250.3],[-4.6,-257.8],[-2.4,-258.4],[-4.6,-266.1]];
// survey slot, name, levels, parapet, entry, wall, roof, roof rise
const plans=[
 [30,'Weill Hall',6,23.8,2,0xd5c4a5,0x999895,0],
 [44,'Hilgard Hall',3,12.6,10,0xe6daba,0xa65a3c,3.3],
 [60,'Zellerbach Hall',4,18,2,0xb6a692,0x777774,0],
 [61,'Zellerbach Playhouse',4,16.5,4,0xb6a692,0x777774,0],
 [66,'Haas Pavilion',4,17.6,16,0xc39b72,0x677677,0],
 [98,'Bancroft Hotel',3,11.4,11,0xdab68b,0x345449,2.3],
 [99,'Free House',3,10.4,11,0x96644b,0x534a43,1.9],
 [109,'Hearst House',3,11.9,3,0xe9d6b1,0xab5536,2.75],
 [25079275,'Grimes Engineering Center',3,13.4,4,0xd4cfc1,0x858b87,0]
];
const pale=0xeee5d0,bronze=0x403c35,steel=0x556369,wood=0x644132;
export function edgeHalls(survey,list,ground,footprint){
 const out=[];
 for(const [id,name,levels,height,entry,colour,tile,rise] of plans){
  const row=survey.buildings[id];
  const r=id===25079275?grimes:row?.[7];
  if(!r||!r[entry]||(row&&row[2]&&row[2]!==name))continue;
  const x=row?.[0]??-32,z=row?.[1]??-240;
  if(list.some(h=>h.name===name||Math.hypot(h.x-x,h.z-z)<4))continue;
  const area=r.reduce((a,[u,v],i)=>a+u*r[(i+1)%r.length][1]-v*r[(i+1)%r.length][0],0)/2;
  const [a,b]=r[entry],[c,d]=r[(entry+1)%r.length];
  const anchor=id===30?{x:r[3][0],z:r[3][1]}:{x:(a+c)/2,z:(b+d)/2};
  const shell=footprint({name,x,z,anchor,rim:[r],height,levels,kind:'school',shape:'flat',lift:0,
   seed:id,colour,tile,size:Math.abs(area),tiered:true,outlets:[],campusArt:{edgeHall:true,id,entry,rise,
   sign:Math.sign(area),wall:(h,k)=>elevation(h,k,ground),roof:rise?hip:id===60||id===30?penthouse:undefined}},ground);
  if(id===30||id===44)shell.arrivalDoor=campusArrival(shell,null,ground);
  out.push(shell);
 }
 return out;
}

// A hipped cap over the main rectangular volume. Leave the projecting
// wings on the normal deck. Climb height uses the same four plane slopes.
function penthouse(b,cap,{box}){
 const hall=b.campusArt.id===60;
 const [x,z,w,d,yaw,h]=hall?[-278,331,19,32,.157,6.4]:[-479,74,13,45,.285,2.4];
 box(x,cap+h/2,z,w,h,d,yaw,hall?0xab9b87:0xaaa9a0);
 box(x,cap+h,z,w+.34,.2,d+.34,yaw,b.tile);
 const c=Math.cos(yaw),s=Math.sin(yaw);
 for(const dir of [-1,1]){
  const count=hall?9:5;
  for(let i=0;i<count;i++){
   const u=dir*w/2,v=(i+.5-count/2)*d/count;
   box(x+c*u+s*v,cap+h*.52,z-s*u+c*v,hall?.19:.11,h*.76,hall?.18:d/count-.6,yaw,hall?pale:steel);
  }
 }
 return {x,z,w:w/2,d:d/2,yaw,top:cap+h+.1,height:()=>cap+h+.1};
}
function hip(b,cap,{quad,tri}){
 const [x,z,w,d,yaw]={
  44:[-493,-138,16,51,.087],98:[242.5,342,12,15,.165],
  99:[309.5,329,19,8,.165],109:[160.3,-424.6,23,11,.185]
 }[b.campusArt.id];
 const W=w/2,D=d/2,r=b.campusArt.rise,s=Math.sin(yaw),c=Math.cos(yaw);
 const at=(u,v,y)=>[x+c*u+s*v,cap+y,z-s*u+c*v];
 const ring=[at(-W,-D,0),at(-W,D,0),at(W,D,0),at(W,-D,0)];
 const U=Math.max(0,W-D),V=Math.max(0,D-W);
 const a=at(-U,-V,r),e=at(U,V,r);
 for(let i=0;i<4;i++){
  const p=ring[i],q=ring[(i+1)%4];
  const ridge=j=>(U?j<2:j===0||j===3)?a:e;
  const m=ridge(i),n=ridge((i+1)%4);
  if(m===n)tri(p,q,m,b.tile);else quad(p,q,n,m,b.tile);
 }
 return {x,z,w:W,d:D,yaw,top:cap+r,height(X,Z){
  const u=Math.abs((X-x)*c-(Z-z)*s),v=Math.abs((X-x)*s+(Z-z)*c);
  return cap+r*Math.max(0,Math.min(W-u,D-v)/Math.min(W,D));
 }};
}

function elevation(b,k,ground){
 const {id,entry,sign}=b.campusArt;
 const {i,l,wall:H,base:B}=k;
 if(id===30&&(i===2||i===3||i===7))return weillNorth(b,k,ground);
 if(l<.4||id===25079275&&i===13||id===60&&i===8||id===61&&i===2)return;
 const [x,z,u,v]=sign>0?[k.x,k.z,k.u,k.v]:[k.u,k.v,k.x,k.z];
 const {p,band,arch,glazedArch}=surface(x,z,(u-x)/l,(v-z)/l,k);
 const mid=l/2,front=i===entry;
 const strip=(y,h,d,t)=>band(mid,y,d*.42,l,h,d,t);
 const panel=(a,y,w,h,d,t)=>k.quad(p(a-w/2,y,d),p(a-w/2,y+h,d),p(a+w/2,y+h,d),p(a+w/2,y,d),t);
 const [gx,,gz]=p(mid,0,.25),floor=ground(gx,gz);
 const glass=0x415661;
 strip(H-.12,.24,.33,id===99?wood:pale);
 if(l<2.25&&!front)return;
 const door=(width,top,material)=>{
  if(modern||theatre||arena)band(mid,floor+top/2,.11,width,top,.008,glass,'pane');
  else panel(mid,floor-.08,width,top+.08,.11,0x253337);
  for(const dir of [-1,1]){
   band(mid+dir*width/2,floor+top/2,.16,.14,top,.23,material);
   band(mid+dir*.14,floor+1.12,.21,.05,.55,.09,0xdcb775);
  }
  band(mid,floor+top/2,.15,.055,top,.08,material);
  band(mid,floor+top,.19,width+.3,.16,.39,material);
  b.doors.push({x:gx,z:gz,length:width,normal:Math.atan2((v-z)/l,(x-u)/l),primary:true,glazedEntry:modern||theatre||arena});
 };
 const bay=(a,y,w,h,trim,split)=>{
  for(const s of [-1,1]){
   panel(a+s*(w-.1)/2,y,.1,h,.055,trim);
   panel(a,y+(s>0?h-.11:0),w-.2,.11,.055,trim);
  }
  band(a,y+h/2,.073,w-.2,h-.22,.006,glass,'pane');
  if(split)panel(a,y,.075,h,.09,trim);
  panel(a,y+h*.69,w,.065,.095,trim);
 };
 const modern=id===25079275||id===30;
 const theatre=id===60||id===61;
 const arena=id===66;
 const lodge=id===109||id===98;
 const n=Math.max(1,Math.round(l/(modern?4.1:theatre?4.6:arena?5.1:3.3)));
 const pitch=l/n;
 if(theatre){
  // Board-formed fly walls interrupted by tall recessed joints. The
  // Playhouse addresses the north walk, the auditorium faces the plaza.
  const lobby=front||id===60&&[1,3].includes(i);
  for(let j=0;j<n;j++){
   const a=(j+.5)*pitch;
   panel(a,H-10,.12,9.6,.05,0x72695f);
   band(a-.15,H-5.2,.12,.21,9.7,.36,0xc7b7a0);
   if(lobby){
    if(!front||Math.abs(a-mid)>(pitch+3.3)/2)
     band(a,B+3.2,.05,pitch-.24,6.4,.008,glass,'pane');
    else if(B+6.4>floor+3.12)
     band(a,(B+6.4+floor+3.12)/2,.05,pitch-.24,B+6.4-floor-3.12,.008,glass,'pane');
    panel(a,B+3.3,pitch-.25,.16,.09,bronze);
    band(a-pitch/2+.1,B+3.2,.26,.29,6.4,.56,0xd0c1aa);
   }
  }
  if(lobby){strip(B+6.6,.47,1.55,0x968270);strip(B+6.9,.11,1.67,pale)}
  if(front)door(3.3,3.12,bronze);
  return;
 }
 if(arena){
  const court=[15,16,18].includes(i);
  strip(H-1.15,.45,.4,0xdbc498);
  for(let j=0;j<n;j++){
   const a=(j+.5)*pitch;
   band(a-pitch*.45,B+8,.13,.45,16,.44,0xa77e59);
   bay(a,B+10,pitch*.69,4.9,steel,true);
   if(court){
    // Haas east entry, survey edge 16. Keep the transom above the
    // grade-relative door head and retain the adjacent bays' top line.
    const overDoor=front&&Math.abs(a-mid)<pitch*.37+1.825;
    const sill=overDoor?Math.max(B+.17,floor+3.68):B+.17;
    const height=B+7.72-sill;
    if(height>.22)bay(a,sill,pitch*.74,height,bronze,true);
   }
  }
  if(court){strip(B+8,.37,.84,pale);strip(B+8.52,.49,.56,0x203952)}
  if(front)door(3.65,3.6,bronze);
  return;
 }
 const step=(H-B-.48)/b.levels;
 for(let f=0;f<b.levels;f++){
  const y=B+step*f;
  if(modern)strip(y+step-.33,.32,id===30?.45:.72,id===30?0xbaab95:0xe5e1d7);
  else if(f)strip(y,.15,.24,id===99?wood:pale);
  for(let j=0;j<n;j++){
   const a=(j+.5)*pitch;
   if(!f&&front&&Math.abs(a-mid)<pitch*.48+1.25)continue;
   if(modern){
    const fin=id===25079275;
    bay(a,y+(fin?.28:.86),pitch*(fin?.96:.79),step-(fin?.87:1.56),steel,true);
    band(a-pitch*.48,y+step/2,.18,fin?.14:.3,step-.29,fin?.74:.43,fin?0xc1c2ba:0xe2d7ba);
    if(fin)band(a,y+step*.76,.34,pitch,.1,.8,0xaab2af);
   }else if((id===44||id===109&&i===0||id===98&&front)&&!f){
    if(id===44)glazedArch(a,y+.3,y+2.5,Math.min(1,pitch*.33),.19,.09,glass,false,b.colour);
    else arch(a,y+.3,y+2.5,Math.min(1,pitch*.33),.19,.09,glass);
    panel(a,y+.31,.08,2.92,.15,pale);
   }else{
    bay(a,y+.66,pitch*(id===99?.83:.63),step-1.1,id===99?wood:pale,true);
    if(id===44)band(a,y+.61,.11,pitch*.73,.13,.34,pale);
   }
  }
 }
 if(id===109&&i===0||id===98&&front){
  const count=id===109?8:4;
  for(let j=0;j<count;j++){
   const a=.58+j*(l-1.16)/(count-1);
   if(front&&Math.abs(a-mid)<1.5)continue;
   band(a,B+step/2,.74,.32,step,.32,pale);
   band(a,B+step-.29,.74,.5,.22,.5,pale);
   if(id===109)band(a,B+step*2.5,.4,.22,step-.22,.22,pale);
  }
  strip(B+step,.23,1.23,pale);
  strip(B+step+1.04,.09,1.08,id===98?0x2e4a42:bronze);
  for(let j=.3;j<l;j+=.47)band(j,B+step+.56,.92,.048,.92,.048,bronze);
 }
 if(front){
  const width=Math.min(3,l*.65);
  if(!b.arrivalDoor)door(width,2.78,modern?steel:lodge?wood:bronze);
  band(mid,floor+3.12,.55,Math.min(l,width+1.4),.21,1.25,id===99?0x434e41:modern?steel:pale);
 }
}

// William Randolph Hearst Greek Theatre. UC Berkeley historic structure
// report, skene and orchestra. Do not extrude the amphitheatre outline.
// The terrace count is simplified. Each tread follows the hillside.
export function greekTheatre({survey,list,ground,group,box,quad,offset,store,solid,points}){
 const row=survey.buildings.find(r=>r[2]==='Hearst Greek Theatre');
 if(!row||list.some(b=>b.name===row[2]))return;
 const rim=row[7],a=rim[36],b=rim[41];
 if(!a||!b||Math.hypot(a[0]-277,a[1]+182)>2||Math.hypot(b[0]-306,b[1]+146)>2)return;
 const yaw=-Math.atan2(a[1]-b[1],a[0]-b[0]),c=Math.cos(yaw),s=Math.sin(yaw);
 const pos=(u,v)=>[(a[0]+b[0])/2+c*u+s*v,(a[1]+b[1])/2-s*u+c*v];
 const [x,z]=pos(0,20);
 group(x,z);
 if(!points.some(p=>p[0]===row[2]))points.push([row[2],x,z]);
 const stage=ground(...pos(0,11))+.72;
 const cream=0xe0cfaa,shadow=0xa59379,edge=0xece0c7;
 function piece(u,v,w,d,y,h,t,hit=false){
  const [px,pz]=pos(u,v);
  box(px,stage+y+h/2,pz,w,h,d,yaw,t);
  if(hit&&store)store.add(solid(offset.x+px,offset.z+pz,w/2,d/2,yaw,
    y<=0?-Infinity:offset.y+stage+y,offset.y+stage+y+h,'wall'));
 }
 piece(0,7,44,10,-4,4,shadow,true);
 piece(0,2,44,1,-.1,12.1,cream,true);
 piece(0,2.45,44,1.65,0,1.8,shadow,true);
 function door(u,v,w,h){
  // Keep the front face fixed and return the frame to the rear wall.
  const reveal=v===3.6?.87:0;
  piece(u,v-reveal/2,w+.76,.54+reveal,0,h+.42,edge);
  piece(u,v+.3,w,.19,0,h,0x3d352f);
  piece(u,v+.42,.09,.08,0,h,bronze);
  // Bed the projecting cornice in the back wall, including the side wings.
  const back=v===3.6?2.48:10.48,front=v+.55;
  piece(u,(back+front)/2,w+1.2,front-back,h+.42,.27,shadow);
  for(const side of [-1,1]){
   piece(u+side*(w/2+.17),v+.31,.23,.18,0,h+.42,cream);
   piece(u+side*(w/2+.17),v+.34,.37,.27,0,.44,shadow);
  }
 }
 door(0,3.6,4.35,6.5);
 for(const dir of [-1,1]){
  door(dir*12,3.6,2,3.8);
  piece(dir*20,6,5,9,0,12,cream,true);
  piece(dir*20,6,5.5,9.5,11.5,.64,edge);
  door(dir*20,10.6,3,5);
  for(const axis of [3.6,6.7,9.7,14.4,16.9]){
   const u=dir*axis;
   piece(u,3.35,1.45,1.5,1.73,.41,edge);
   for(let f=0;f<10;f++){
    const p=(k,h,r)=>{
     const [px,pz]=pos(u+r*Math.cos(k*Math.PI/5),3.35+r*Math.sin(k*Math.PI/5));
     return [px,stage+h,pz];
    };
    quad(p(f,2.14,.61),p(f,10.22,.48),p(f+1,10.22,.48),p(f+1,2.14,.61),f%2?edge:cream);
   }
   piece(u,3.35,1.48,1.6,10.2,.42,edge);
  }
 }
 piece(0,3,44,2.5,10.58,1.04,shadow);
 piece(0,3,45,3,11.57,.55,edge);
 for(let j=-17;j<=17;j++)piece(j,4.26,.35,.19,10.67,.75,cream);
 // Segmented arcs leave radial access aisles. Avoid bridging the bowl.
 for(let j=0;j<32;j++){
  if(j%8===0||j%8===7)continue;
  const angle=(j-15.5)*Math.PI/32;
  for(let k=0;k<13;k++){
   const r=15+k*1.83,[px,pz]=pos(Math.sin(angle)*r,20+Math.cos(angle)*r);
   const top=ground(px,pz)+.44,w=r*.098;
   box(px,top-.72,pz,w,1.44,1.81,yaw+angle,k%3?0xc6b69e:0xd4c7b2);
   if(store)store.add(solid(px+offset.x,pz+offset.z,w/2,.905,yaw+angle,-Infinity,top+offset.y,'roof'));
  }
 }
}

// Weill Hall, former Life Sciences Addition. Berkeley Disability Access
// (https://dac.berkeley.edu/node/2064) documents two pairs of doors on
// the north side. Walkway endpoints come from the survey. Slab projections,
// buttress widths, mullions and opener placement are visual estimates.
function weillNorth(b,k,ground){
 const r=b.rim[0];
 if(k.i===7)return; // VLSB bridge short end
 if(k.i===3)return; // one continuous entrance elevation across both sides
 const [x,z]=r[2],[u,v]=r[4],l=Math.hypot(u-x,v-z);
 const dx=(u-x)/l,dz=(v-z)/l;
 const {band,p}=surface(x,z,dx,dz,k);
 const mid=(r[3][0]-x)*dx+(r[3][1]-z)*dz;
 const [a,,c]=p(mid,0,.22),base=ground(a,c),stone=0xc8bea9;
 const pane=(s,y,w,h,d,t)=>k.quad(p(s-w/2,y,d),p(s-w/2,y+h,d),p(s+w/2,y+h,d),p(s+w/2,y,d),t);
 const step=(k.wall-base)/6;
 // Recessed charcoal vestibule. The second entrance is part of the same
 // portal, so a player arriving here should see just one destination.
 for(const s of [-1,1])pane(mid+s*2.83,base-.06,.94,3.58,.12,0x252e32);
 for(const side of [-1,1]){
  const center=mid+side*1.18;
  if(!b.arrivalDoor)for(const leaf of [-1,1]){
   const s=center+leaf*.56;
   band(s,base+1.335,.17,1.045,2.47,.008,0x485e67,'pane');
   band(s-leaf*.39,base+1.13,.24,.045,.62,.088,0xe3ded0);
   band(s,base+.24,.2,1.06,.21,.06,steel);
  }
  if(!b.arrivalDoor)for(const j of [-1,0,1])band(center+j*1.12,base+1.29,.185,.075,2.62,.095,bronze);
  if(!b.arrivalDoor)band(center,base+2.63,.18,2.32,.12,.14,steel);
  if(!b.arrivalDoor)band(center,base+2.965,.17,2.22,.55,.008,0x567078,'pane');
  band(mid+side*3.2,base+1.78,.33,.56,3.56,.79,stone);
 }
 band(mid-2.66,base+1.08,.22,.2,.27,.09,0x315575);
 band(mid-2.66,base+1.08,.275,.105,.12,.03,pale);
 band(mid,base+3.48,.57,7.05,.24,1.28,stone);
 if(!b.arrivalDoor)b.doors.push({x:a,z:c,normal:Math.atan2(dz,-dx),length:4.6,primary:true,glazedEntry:true});
 const n=5,w=l/n;
 for(let j=0;j<n;j++){
  const s=(j+.5)*w,depth=j%2?.28:.57;
  for(let f=0;f<6;f++){
   const y=base+step*f;
   if(f||j===0||j===4){
    band(s,y+.02+step/2,.13,w-.28,step-.86,.008,0x354954,'pane');
    pane(s,y+.54,.085,step-1.03,.16,steel);
    pane(s,y+step*.73,w-.28,.09,.17,steel);
   }
   band(s,y+step-.2,depth*.5,w,.39,depth+.24,stone);
  }
 }
 for(let j=0;j<=n;j++){
  const foot=j===0||j===n?base-.18:base+step;
  band(j*w,(foot+k.wall)/2,.29,.39,k.wall-foot,.76,stone);
  band(j*w,k.wall-.18,.29,.61,.36,.94,pale);
 }
}

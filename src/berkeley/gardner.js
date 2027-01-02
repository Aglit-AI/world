import {stairEnds,stairPad as pad,turn as tau,stairMouth as mouth} from './gardnerStair.js';
import {strips} from './stacksLighting.js';
import {liftBanks,plans,shaft,rise,copies,levelAComputers,stairRecess} from './libraryPlans.js';
// Public routes based on the Library's floor plans. The stair radius,
// shelf runs and room fittings are inferred. All floors use Doe's datum.
// Preserve the stand-alone synchronous API. The street builder can yield
// between floors and shelf runs without mounting a partial staircase.
export function gardner(options){
 const steps=gardnerSteps(options)
 let part
 do{part=steps.next()}while(!part.done)
 return part.value
}
export function* gardnerSteps({westLink,box,wall,slab,shelf,seat,plaque,zone,blocks,round,cube,ball,bindings,light,oak,cream,iron,stone,brass,dark,windows,inset}){
 const [cx,cz]=shaft,teal=0x346365,steel=0x666f74,white=0xeee8cf,red=0xb34732;
 zone('Doe 190 workshop');
 plaque('LIBRARY MAKERSPACE',22.5,3.58,19.3,Math.PI,6.6);
 plaque('MAIN STACKS   •   LEVEL A',29.845,4.19,8.5,-Math.PI/2,4.3);
 for(const [i,x] of [17.5,22.5,27.5].entries()){
  box(x,2.1,19.15,4.65,2.34,.17,teal);
  wall(x,0,18.73,4.6,.9,1.12,steel);
  box(x,.96,18.71,4.72,.14,1.29,oak);
  for(let j=-5;j<=5;j++){
   box(x+j*.38,1.81,19,.06,.83,.07,iron);
   box(x+j*.38,1.49,18.95,.12,.36,.13,[red,brass,white][(j+6)%3]);
   box(x+j*.38,2.69,18.91,.31,.44,.38,bindings[(j+6)%6]);
  }
  for(const s of [-1,1]){
   const u=x+s*.73;
   if(!i){
    // Framed desktop printers with a floating gantry and print beds.
    for(const a of [-1,1])for(const b of [-1,1])box(u+a*.44,1.48,16+b*.4,.06,1.21,.06,iron);
    for(const y of [.94,2.08])box(u,y,16,.97,.1,.95,steel);
    box(u,1.74,16,.93,.07,.08,iron);
    box(u+.14*s,1.63,16,.19,.23,.18,red);
    box(u,1.19,16,.33,.43,.33,teal,round);
    box(u,2.39,16,.53,.22,.53,bindings[3],round,Math.PI/2);
    windows.pane('printer-'+s,u,1,2,15.6+inset,.83);
   }else if(i===1){
    // Sewing stations with fabric, thread spools and needle plates.
    box(u,.93,16,1.08,.14,.56,white);
    box(u+.34,1.22,16,.27,.62,.5,white);
    box(u,1.54,16,.95,.21,.48,white);
    box(u-.34,1.26,16,.065,.43,.08,iron);
    box(u+.26,1.78,16,.12,.28,.12,red,round);
    box(u-.3,1.017,15.89,.54,.017,.61,teal);
   }else{
    box(u,.89,16,1.32,.06,1,teal);
    for(let j=0;j<5;j++)box(u-.43+.18*j,1.08,16,.157,.18,.86,bindings[j],round,Math.PI/2);
   }
  }
  plaque(['3D PRINTING','TEXTILES','PAPER + VINYL'][i],x,3.08,19,Math.PI,3);
 }
 zone('Circulation and Gardner entrance');
 slab(40.5,0,8.7,21,6);slab(40.5,3.97,8.7,21,6,cream);
 for(const s of [-1,1]){
  wall(40.5,0,8.7+3*s,21,3.8,.26);
  for(let j=0;j<5;j++)box(32+j*4,3.67,8.7+s*1.75,2.77,.1,.14,light);
 }
 // The A visitor diagram shows two print points and one scan station.
 // Cabinet and equipment finishes are inferred. No active display or lamp.
 for(const [,kind,x] of copies){
  blocks.push([x,0,6.32,2.68,1.43,.92]);
  box(x,.39,6.32,2.55,.78,.82,teal);
  box(x,.83,6.32,2.68,.1,.92,oak);
  const printer=kind==='printer';
  plaque(printer?'PRINT   •   LEVEL A':'SCAN   •   LEVEL A',x,2.18,5.85,0,2.46);
  for(const dx of printer?[-.65,.65]:[0]){
   const u=x+dx;
   if(printer){
    box(u,1.12,6.32,.82,.48,.63,white);
    box(u,1.39,6.3,.77,.065,.57,steel);
    box(u,1.17,6.645,.66,.14,.026,iron);
    box(u,1.1,6.65,.46,.02,.22,cream);
   }else{
    box(u,.97,6.32,1.12,.18,.71,iron);
    box(u,1.09,6.31,1.08,.06,.67,white);
    box(u+.38,1.02,6.68,.21,.05,.04,teal);
   }
  }
 }
 // Roof tops in metres above B. The Glade falls westwards. The
 // 0.20 m soffit and the strip housings stay below the surveyed grade.
 const eastTop=3.95;
 const westB=[[plans[2].westEnd,-26,2.48],[-26,18,3.02],[18,34,3.69]];
 // Remove shaft footprints from both the rendered slabs and solid ceilings.
 function deck(x,z,w,d,y,color,cap=false,west=false){
  const b=liftBanks[west?2:1],lo=b.xs[0]-1.5,hi=b.xs.at(-1)+1.5;
  const a=Math.min(b.z,b.z-b.dir*2.55),c=a+2.55;
  function piece(l,r,t,u){
   if(r<=l||u<=t)return;
   const X=(l+r)/2,Z=(t+u)/2;
   slab(X,y,Z,r-l,u-t,color);
   if(cap){
    if(cap==='B'){
     // Keep the existing floor under the recessed west end as the C roof.
     const roof=(a,b,h)=>{
      if(b<=a)return;
      slab((a+b)/2,y+h,Z,b-a,u-t,cream);
      blocks.push([(a+b)/2,y+h-.2,Z,b-a,.2,u-t]);
     };
     if(west)for(const [a,b,h] of westB)roof(Math.max(l,a),Math.min(r,b),h);
     else roof(l,r,eastTop);
    }else blocks.push([X,y+rise-.41,Z,r-l,.2,u-t]);
   }
  }
  const L=x-w/2,R=x+w/2,U=z-d/2,V=z+d/2;
  if(R<=lo||L>=hi||V<=a||U>=c)return piece(L,R,U,V);
  piece(L,lo,U,V);piece(hi,R,U,V);
  piece(lo,hi,U,a);piece(lo,hi,c,V);
 }
 // Wrap both slabs around the open-air switchback. Only the north
 // rectangle intersects the lift bank. Keep the full Doe passage at x=51.
 const {x:rx,z:rz}=stairRecess;
 deck((rx+71)/2,rz/2,71-rx,rz,0,stone);
 slab((rx+71)/2,4,rz/2,71-rx,rz,cream);
 for(const y of [0,4])slab(61,y,(rz+13)/2,20,13-rz,y?cream:stone);
 wall(61,0,13,20,4,.24);wall(71,0,6.5,.24,4,13);
 wall(rx,0,rz/2,.24,4,rz);
 wall((51+rx)/2,0,rz,rx-51,4,.24);
 wall(51,0,(rz+5.7)/2,.24,4,5.7-rz);
 wall(51,0,12.35,.24,4,1.3);
 // Both faces of one overhead board. Keep the full map opening under it.
 wall(51,2.86,8.7,.21,.94,6,dark);
 plaque('CIRCULATION   •   LEVEL A',50.88,3.31,8.7,-Math.PI/2,4.5);
 plaque('DOE   •   ROOM 190   •   NORTH EXIT',51.12,3.31,8.7,Math.PI/2,4.5);
 for(const [a,b] of [[rx,cx-2],[cx+2,71]])wall((a+b)/2,0,0,b-a,4,.22);
 // Level A turns north from circulation to the south lip of the shaft.
 slab(cx,0,mouth/2,4,-mouth,stone);
 slab(cx,4,mouth/2,4,-mouth,cream);
 for(const side of [-1,1])wall(cx+side*2.11,0,mouth/2,.22,4,-mouth);
 // Berkeley Library, Doe_Circulation.jpg. Preserve the fitted footprint
 // of all eight bays. Slice the union at its Z edges so exposed faces
 // never double up where the arc turns. Adjacent bays overlap in X.
 const bays=Array.from({length:8},(_,i)=>{
  const a=(i-3.5)*.31;
  return {x:63+3*Math.cos(a),z:8.8+3*Math.sin(a)};
 });
 function course(w,d,y,h,finish){
  const edges=bays.flatMap(({z})=>[z-d/2,z+d/2]).sort((a,b)=>a-b);
  for(let k=1;k<edges.length;k++){
   const low=edges[k-1],high=edges[k],z=(low+high)/2;
   if(high-low<1e-6)continue;
   const xs=bays.filter(b=>Math.abs(z-b.z)<d/2).map(b=>b.x);
   if(!xs.length)continue;
   const left=Math.min(...xs)-w/2,right=Math.max(...xs)+w/2;
   wall((left+right)/2,y,z,right-left,h,high-low,finish);
  }
 }
 course(1.08,1.03,0,1.02,oak);
 course(1.21,1.19,1.02,.10,stone);
 for(const [i,{x,z}] of bays.entries()){
   yield;
  if(i%3===1){
   // Same terminal centres and crown height. Seat the pedestal on
   // the stone and give the upright display its own smooth contact.
   wall(x,1.12,z,.25,.025,.35,iron);
   wall(x,1.145,z,.06,.115,.085,steel);
   wall(x,1.26,z,.11,.41,.67,iron);
   box(x-.056,1.466,z,.002,.36,.62,0x34454b);
  }
  if(i%2===0){
   const px=x+.61;
   box(px,3.79,z,.23,.045,.23,brass,round);
   box(px,3.44,z,.034,.7,.034,brass,round);
   box(px,3.11,z,.045,.045,.68,brass);
   for(const side of [-1,1]){
    box(px,3.08,z+side*.31,.38,.048,.38,brass,round);
    box(px,2.995,z+side*.31,.37,.21,.37,light,ball);
   }
  }
 }
 // Level A south wall. Keep this in the buried circulation batch so it
 // cannot appear above the terrace. Leave the through aisle north of it.
 const [tx,tz,tw,td]=levelAComputers.table;
 box(tx,.735,tz,tw,.07,td,oak);
 blocks.push([tx,0,tz,tw,.77,td]);
 blocks.push([tx,.77,tz,.38,.55,1.72]);
 for(const i of [-1,1]){
  box(tx,.35,tz+i*(td/2-.09),tw-.14,.7,.065,oak);
  box(tx,.04,tz+i*(td/2-.09),tw-.09,.08,.085,iron);
 }
 box(tx,.52,tz,.08,.36,td-.22,dark);
 for(const [x,z,w,d] of levelAComputers.chairs){
  const side=Math.sign(x-tx),u=tx+side*.155;
  box(u,.79,z,.24,.04,.28,iron);
  box(u,.935,z,.048,.26,.082,steel);
  box(u,1.14,z,.054,.36,.60,iron);
  box(u+side*.029,1.14,z,.006,.31,.55,0x34454b);
  box(tx+side*.54,.788,z,.19,.036,.48,iron);
  box(tx+side*.54,.798,z-side*.332,.115,.055,.074,steel,ball);
  box(x,.45,z,w,.08,d,0x475746);
  box(x+side*.22,.69,z,.06,.43,d-.03,0x475746);
  for(const a of [-1,1])for(const b of [-1,1])
   box(x+a*.195,.205,z+b*.20,.038,.41,.038,steel);
  blocks.push([x,0,z,w,.905,d]);
  seat(x,0,z,-side*Math.PI/2,d,.49);
 }
 plaque('CIRCULATION',70.85,2.69,7,-Math.PI/2,5);
 plaque('MAIN STACKS    B   C   D',59,3.02,.18,0,4.6);
 box(59,3.02,.05,4.83,.94,.21,dark);
 for(const x of [56.8,61.2]){
  box(x,1.42,.18,.34,2.84,.53,steel);
  box(x,1.16,.53,.38,.14,.34,teal);
 }
 // Full turn per level. The south sector is a level landing with openings
 // into circulation above and the reading aisles below.
 zone('Gardner stair');
 // The terrace owns the visible flight and rails even before a visit.
 // Keep the same annular walk, open core and four landings in room physics.
 const end=-rise*3;
 // Local room contacts only. Keep all four south mouths and both
 // directions on B and C open. Each post follows the stretched plan.
 for(const {y,h,posts} of stairEnds)for(const [x,z] of posts)
  blocks.push([cx+x,y,cz+z,.072,h,.072]);
 for(const t of [-1,1]){
  wall(cx+6*t,end,cz,.22,4-end,12);
  wall(cx+4*t,end,mouth,4,4-end,.19);
 }
 wall(cx,end,cz-6,12,4-end,.2);
 for(let i=0;i<48;i++){
  const a=tau*i/48;
  for(const r of [2.22,5.79]){
   if(r>5&&Math.cos(a)>.91)continue;
   blocks.push([cx+r*Math.sin(a),end,cz+r*Math.cos(a),r*.18,4-end,r*.18]);
  }
 }
 for(let i=0;i<4;i++){
  const y=-i*rise;
  // elevation() owns the landing sector. A rectangular deck here would overlap the flight.
  const deck=plans[i+1];
  plaque(i?deck.id+'  •  '+deck.range:'A  •  DOE',cx,y+2.23,cz+2.49,0,3.12);
  box(cx,y+2.23,cz+2.31,3.25,.68,.3,teal);
  for(let j=0;j<8;j++){
   const a=tau*j/8;
   box(cx+5.36*Math.sin(a),y+2.83,cz+5.36*Math.cos(a),.31,.58,.31,light,ball);
  }
 }
 let previousWest=-4;
 for(const f of plans.slice(2)){
   yield;
  zone('Main Stacks '+f.id);
  const y=f.y,back=f.west;
  // Slabs wrap the stair well. Leave the west connection open on each floor.
  for(const [x,z,w,d] of [
   [56,(-30+cz-6)/2,44,cz+24],[(34+cx-6)/2,cz,cx-40,12],
   [(78+cx+6)/2,cz,72-cx,12],[56,(mouth+12)/2,44,12-mouth],[-1,(back-4)/2,70,-4-back]]){
   deck(x,z,w,d,y,0x9c9a88,f.id,x===-1);
  }
  // The upper storey only covers the part shared by both wings.
  // Cap the additional footprint over B and C without doubling the slab.
  const isB=f.id==='B',top=isB?eastTop-.08:rise;
  if(isB){
   for(const [i,[a,b,h]] of westB.entries()){
    for(const z of [back,-4])wall((a+b)/2,y,z,b-a,h-.08,.22);
    // Vertical returns above the lower soffit leave the aisle open.
    const next=westB[i+1]?.[2]??eastTop;
    wall(b,y+h-.15,(back-4)/2,.12,next-h+.07,-4-back);
   }
   wall(f.westEnd,y,(back-4)/2,.24,westB[0][2]-.08,-4-back);
  }else if(back<previousWest)slab(-1,y+rise-.18,(back+previousWest)/2,70,previousWest-back,cream);
  previousWest=back;
  for(const z of [-30,12])wall(56,y,z,44,top,.24);
  wall(78,y,-9,.24,top,42);
  wall(34,y,4,.24,top,16);
  wall(34,y,(-30+back)/2,.24,top,30+back);
  if(f.id==='C'&&westLink){
   // The mounted west passage owns the infill only on this level.
   for(const [l,r] of [[back,-17.4],[-14.6,-4]])wall(-36,y,(l+r)/2,.24,rise,r-l);
   wall(-36,y+2.85,-16,.24,rise-2.85,2.8);
   westLink(y);
  }else if(!isB)wall(-36,y,(back-4)/2,.24,rise,-4-back);
  if(!isB)for(const z of [back,-4])wall(-1,y,z,70,rise,.22);
  for(const [j,[x,z,w,d]]of f.shelves.entries()){
   yield;
   const low=isB&&x< -26;
   shelf(x,y,z,w,low?1.84:2.28,d,steel);
   for(let row=0;row<(low?4:5);row++){
    box(x,y+.21+row*.43,z,w+.03,.064,d+.16,white);
    for(let q=0;q<6;q++)box(x+w*((q+.5)/6-.5),y+.42+row*.43,z,w/6-.045,.32+.06*((q+j)%2),d+.06,bindings[(row+j+q)%6]);
   }
   box(x,y+(low?1.93:2.37),z,w+.06,.1,d+.2,teal);
  }
  strips(f,box,white);
  for(const [x,z,w,d]of f.furniture){
   yield;
   const front=x<60?3:5.2,lintel=isB?3.45:3.8,signY=isB?3.15:3.56;
   for(const s of [-1,1]){
    wall(x+s*5.5,y,(front+12)/2,.21,isB?top:4.8,12-front,cream);
    wall(x+s*3.5,y,front,4,.95,.18,teal);
    blocks.push([x+s*3.5,y,front,4,isB?top:4.6,.2]);
    windows.pane('study-'+f.id+'-'+x+'-'+s,x+s*3.5,y+.95,y+lintel,front+inset,4);
    wall(x+s*3.5,y+lintel,front,4,isB?top-lintel:1,.19);
    for(let n=-2;n<=2;n++){
     const X=x+n*1.08,Z=z+s*1.04;
     seat(X,y,Z,s>0?Math.PI:0,.54,.5);
     // Match the Level A seat/contact convention. Keep both stand
     // aisles clear behind the chairs and the original facing and height.
     blocks.push([X,y,Z,.52,1.05,.55]);
     for(const a of [-1,1])for(const b of [-1,1])
      box(X+a*.206,y+.21,Z+b*.19,.036,.42,.036,steel);
     box(X,y+.46,Z,.52,.08,.55,0x475746);
     for(const a of [-1,1])box(X+a*.194,y+.601,Z+s*.24,.032,.202,.035,steel);
     box(X,y+.876,Z+s*.24,.52,.348,.07,oak);
    }
   }
   // Use the plan dimensions for the actual edge and its walking
   // envelope. Three frames carry the top between the seated knees.
   blocks.push([x,y,z,w,.77,d]);
   for(const a of [-1,0,1]){
    const u=x+a*(w/2-.22);
    for(const s of [-1,1])box(u,y+.335,z+s*.41,.07,.67,.07,steel);
    box(u,y+.695,z,.074,.05,1.04,steel);
   }
   box(x,y+.655,z,w-.36,.13,.085,oak);
   box(x,y+.745,z,w,.05,d,oak);
   if(x<60){
    // Shared reference copies leave the centre writing places clear.
    for(const side of [-1,1]){
     const u=x+side*2.52;
     for(let i=0;i<(side<0?2:3);i++){
      box(u,y+.775+i*.05,z,.29,.01,.38,bindings[i+1]);
      box(u,y+.795+i*.05,z,.278,.03,.365,white);
      box(u,y+.815+i*.05,z,.29,.01,.38,bindings[i+1]);
     }
    }
   }else{
    // A low double-sided reading screen, inset from both end aisles.
    wall(x,y+.77,z,w-.36,.39,.045,0x475746);
    box(x,y+1.172,z,w-.36,.024,.055,oak);
   }
   box(x,y+signY,front,3.1,.6,.18,dark);
   plaque(x<60?f.study:'SILENT STUDY',x,y+signY,front-.11,Math.PI,3);
   plaque('LEVEL '+f.id+'   •   STAIRS '+(x<60?'→':'←'),x,y+signY,front+.11,0,3);
  }
  plaque('LEVEL '+f.id+'   •   '+f.range,59,y+2.65,11.8,Math.PI,5.6);
  for(const x of [-24,0,24,37,72]){
   const z=x<34?-4.18:11.8;
   plaque('LEVEL '+f.id+'   •   '+(x<34?'WEST':'EAST'),x,y+(isB&&x<18?2.36:2.97),z,Math.PI,4.65);
  }
 }
 // Only a lift or stair can change the active level. A climb onto a shelf cannot.
 let level=0,landingProbe=null;
 const inWell=(x,z)=>Math.abs(x-cx)<6&&Math.abs(z-cz)<6;
 function elevation(x,z,dy){
  if(!inWell(x,z))return -level*rise;
  let angle=Math.atan2(x-cx,z-cz);
  if(angle<0)angle+=tau;
  // Four flat landings, but only three flights. Choose a real flight
  // before adding its progress. Clipping the sum invents a half-turn
  // at A or D followed by a discontinuity halfway around the well.
  if(angle<=pad+1e-9||angle>=tau-pad-1e-9)
   return -rise*Math.max(0,Math.min(3,Math.round(-dy/rise)));
  const fraction=(angle-pad)/(tau-2*pad);
  const turn=Math.round(-dy/rise-fraction);
  // Slope and normal probes can reach through a closed screen from
  // the occupied landing. Extend only that side for local samples.
  if(landingProbe&&((turn<0&&landingProbe.level===0)||(turn>2&&landingProbe.level===3))&&
     Math.hypot(x-landingProbe.x,z-landingProbe.z)<=1.6)return -rise*landingProbe.level;
  return -rise*(Math.max(0,Math.min(2,turn))+fraction);
 }
 function tick(x,z,dy){
  landingProbe=null;
  if(inWell(x,z)){
   level=Math.round(-elevation(x,z,dy)/rise);
   if((level===0||level===3)&&Math.abs(Math.atan2(x-cx,z-cz))<=pad)
    landingProbe={x,z,level};
  }
 }
 function extendsRoom(x,z){
  if(inWell(x,z)||Math.abs(x-cx)<=2.15&&z>=mouth&&z<=0)return true;
  if(level){
   return (x>=34&&x<=78&&z>=-30&&z<=12)||(x>=plans[level+1].westEnd&&x<=34&&z>=plans[level+1].west&&z<=-4);
  }
  return (x>=29.9&&x<=51.1&&z>=5.7&&z<=11.7)||(x>=51&&x<=71&&z>=0&&z<=13&&(x>=rx||z>=rz));
 }
 return {arrive(id,bank){if(!bank.stacks)return;landingProbe=null;level=id==="1"?0:plans.findIndex(p=>p.id===id)-1},tick,elevation,extendsRoom,get level(){return level}};
}

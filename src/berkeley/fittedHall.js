// Reviewed ten-storey survey fit. Geometry in metres, with analytic contacts
// for each external wall, roof tier and entrance stair. Reuse district batches.
import {box as solid} from '../climb/solids.js';
const plan={"x0":-20.19,"x1":19.92,"z0":-27.57,"z1":28.39,"eave":42.56,"tiers":[[-12.71,12.78,11.44,21.61,47.89],[-13.39,12.78,-20.79,-10.61,47.92],[-14.75,-11.69,-5.52,-2.47,45.61],[-14.41,-11.69,0.58,3.63,45.65]],"tierParts":[[-12.71,-4.22,11.44,21.61,47.89],[-4.22,4.28,12.79,20.59,47.89],[4.28,12.78,11.44,21.61,47.89],[-13.39,-5.58,-20.79,-10.61,47.92],[-5.58,0.2,-19.43,-12.31,47.92],[0.2,2.24,-13.32,-12.31,47.92],[0.2,2.24,-19.77,-16.04,47.92],[2.24,4.62,-13.32,-11.97,47.92],[2.24,4.62,-19.77,-18.41,47.92],[4.62,12.78,-20.79,-10.61,47.92],[-14.75,-11.69,-5.52,-2.47,45.61],[-14.41,-11.69,0.58,3.63,45.65]],"court":[-6.94,6.66,-8.91,5.67,34.55],"placement":{"lat":37.8736296,"lon":-122.2578643,"base":103.29,"rotation":[[0.96177,0.273857],[-0.273857,0.96177]]},"storeys":10,"floorSpacing":4.049,"first":3.449,"wall":[184,189,187],"glass":[69,76,95],"top":[233,230,223],"contrast":4,"faces":[[1.79,[[-1.33,-1.06,1],[0.0,0.4,1],[-1.33,0.33,1],[0.33,0.33,1],[-1.4,-0.05,1],[-0.33,-0.33,1],[-1.4,-0.29,1]]],[1.65,[[-1.4,-1.4,1],[-0.33,-0.33,1],[-1.4,-0.06,1],[-0.33,-0.33,1],[-1.4,0.13,1],[0.0,0.0,1],[-1.33,0.29,1],[0.33,0.33,1],[-1.0,0.34,1]]],[1.65,[[-1.4,-1.4,1],[-0.33,-0.02,1],[-1.4,-0.14,0],[-0.33,0.02,1],[-1.33,0.11,1],[0.0,0.0,1],[-1.33,-0.03,1]]],[1.48,[[-1.4,-1.4,1],[0.0,0.0,1],[-1.33,0.08,1],[0.0,0.0,1],[-1.4,0.01,1],[-0.33,-0.33,1],[-1.4,-0.02,1],[-0.33,-0.33,1],[-1.4,-0.03,1]]]],"drops":[0.0,0.0,1.31,0.0],"skirt":5.3,"parts":5388,"label":"Evans Hall"};
export function fittedHall(b,{box,quad,store,offset,ground,compactGraphics}){
 const p=plan.placement,R=p.rotation;
 const angle=Math.atan2(R[0][1],R[0][0]),cs=Math.cos(angle),sn=Math.sin(angle);
 const X=(p.lon+122.257832)*87990,Z=(37.87206-p.lat)*110995,Y=p.base-96;
 const site=(x,z)=>[X+cs*x+sn*z,Z+cs*z-sn*x];
 const {x0,x1,z0,z1,eave:H,court}=plan;
 let depth=plan.skirt;
 for(const ring of b.rim)for(const [x,z] of ring){
  const h=ground(x,z);if(Number.isFinite(h))depth=Math.max(depth,Y-h+.6)
 }
 const contact=(x,z,w,d,lo,top,kind)=>{
  if(!store)return;
  const [u,v]=site(x,z);
  store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,offset.y+Y+lo,offset.y+Y+top,kind))
 };
 const plate=(x,u,z,v,lo,h)=>contact((x+u)/2,(z+v)/2,u-x,v-z,lo,h,'wall');
 const [l,r,f,t,h]=court;
 // Recess the entrance bays to the glazing face. The rest of each wing
 // still reaches the outer columns and the original full-height roof.
 for(const side of [1,3]){
  const [u,plane,width]=approaches[side],front=side===1;
  const start=u-width/2,end=u+width/2;
  const wing=(z,v,outer)=>plate(front?r:outer,front?outer:l,z,v,-Infinity,H);
  wing(z0,start,front?x1:x0);
  wing(start,end,plane+(front?.31:-.31));
  wing(end,z1,front?x1:x0);
 }
 plate(l,r,z0,f,-Infinity,H);plate(l,r,t,z1,-Infinity,H);plate(l,r,f,t,-Infinity,h);
 for(const [x,u,z,v,top] of plan.tierParts)plate(x,u,z,v,H-.2,top+.09);
 b.ridges=[];
 for(const [face,[u,plane,width]] of approaches.entries()){
  const [a,c]=face%2?site(plane,u):site(u,plane);
  b.doors.push({x:a,z:c,primary:face===0,normal:angle+face*Math.PI/2,length:width})
 }
 const rgb=(red,green,blue)=>(Math.round(red)<<16)|(Math.round(green)<<8)|Math.round(blue);
 // Keep each pane's original front plane in the shared wall mesh. Thin
 // boxes disappear with the nearby trim, taking all nine upper rows with
 // them. A single outward-facing quad needs no extra material or LOD mesh.
 function pane(x,z,dx,dz,y,h,color){
  const [a,b]=site(x-dx,z-dz),[c,d]=site(x+dx,z+dz);
  const bottom=Y+y-h/2,top=Y+y+h/2;
  quad([a,bottom,b],[c,bottom,d],[c,top,d],[a,top,b],rgb(...color));
 }
 for(const [x,y,z,w,height,d,red,green,blue] of expand({...plan,depth},compactGraphics,pane)){
  const [u,v]=site(x,z);
  const paint=rgb(red,green,blue);
  box(u,Y+y,v,w,height,d,angle,paint);
  if(y>1&&y<5&&Math.abs(height-.29)<.001)contact(x,z,w,d,y-height/2,y+height/2,'roof')
 }
}
// Material variation is deterministic so two viewers see the same building.
function expand(plan,coarse,pane) {
 const {x0:a,x1:c,z0:l,z1:r,eave:H,wall:stone,glass,storeys,floorSpacing,first,faces}=plan;
 const boxes=[];
 const mul=(v,w)=>v.map((s,i)=>Math.min(255,s*(Array.isArray(w)?w[i]:w)));
 const light=mul(stone,1.115),shadow=mul(stone,[.64,.66,.7]),metal=[72,73,78],deep=[42,44,53],brass=[175,138,86];
 let seed=58;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const box=(x,y,z,w,h,d,col)=>{if(Math.min(w,h,d)>.001)boxes.push([x,y,z,w,h,d,...col])};
 function area(x,X,z,Z,b,t,color){box((x+X)/2,(b+t)/2,(z+Z)/2,X-x,t-b,Z-z,color)}
 function rim(x,X,z,Z,y,h,s,color){
  for(const j of [z,Z])box((x+X)/2,y,j,X-x+s,h,s,color);
  for(const j of [x,X])box(j,y,(z+Z)/2,s,h,Z-z,color);
 }
 const roof=plan.top||mul(stone,.8),ins=Math.min(c-a,r-l)*.04;
 const base=-Math.max(.26,plan.depth||0,...(plan.drops||[]))-.16;
 function slab(x,X,z,Z){area(x,X,z,Z,base,H-.48,shadow);area(x,X,z,Z,H-.48,H,roof)}
 if(plan.court){
  const [x,X,z,Z,y]=plan.court;
  slab(a+ins,x,l+ins,r-ins);slab(X,c-ins,l+ins,r-ins);slab(x,X,l+ins,z);slab(x,X,Z,r-ins);
  area(x,X,z,Z,base,y,metal);rim(x,X,z,Z,H+.15,.54,.29,light);
  for(const j of [z,Z])for(let i=x+1.5;i<X-1;i+=3)box(i,H-2,j,1.32,1.68,.15,glass);
  for(const i of [x,X])for(let j=z+1.5;j<Z-1;j+=3)box(i,H-2,j,.15,1.68,1.32,glass);
 }else slab(a+ins,c-ins,l+ins,r-ins);
 for(const [x,X,z,Z,top] of plan.tierParts||plan.tiers){
  area(x,X,z,Z,H-.26,top,mul(stone,.89));
  rim(x,X,z,Z,top-.03,.22,.21,light);
  area(x-.06,X+.06,z-.06,Z+.06,top,top+.09,stone);
  const long=X-x>=Z-z;
  if(!coarse&&top-H>2){
   for(let i=(long?x:z)+1.45;i<(long?X:Z)-.9;i+=3.1){
    for(const j of long?[z,Z]:[x,X]){
     const vent=(y,w,h,d,color)=>long?box(i,y,j,w,h,d,color):box(j,y,i,d,h,w,color);
     vent(top-1.15,1.9,1.18,.12,metal);
     for(let m=0;m<4;m++)vent(top-.72-.22*m,1.82,.061,.17,shadow);
    }
   }
  }
  if(Math.min(X-x,Z-z)>2)for(const xx of [x+.22,X-.22])box(xx,(top+H)/2,(z+Z)/2,.37,top-H+.08,Z-z+.15,light);
 }
 const walls=[[2,1,r,a,c],[0,1,c,l,r],[2,-1,l,a,c],[0,-1,a,l,r]];
 for(let f=0;f<4;f++){
  const [k,s,plane,lo,hi]=walls[f], [opening,segments]=faces[f];
  const n=segments.length,bay=(hi-lo)/n;
  function at(u,y,v,w,h,d,color){
   if(k===2)box(u,y,plane+s*v,w,h,d,color);else box(plane+s*v,y,u,d,h,w,color);
  }
  function glazing(u,y,v,w,h,color){
   const outer=plane+s*v;
   if(k===2)pane(u,outer,s*w/2,0,y,h,color);
   else pane(outer,u,0,-s*w/2,y,h,color);
  }
  for(let j=0;j<n;j++){
   const [v,edge,paired]=segments[j],start=lo+j*bay,u=start+.5*bay,back=-ins-.6;
   const westDoor=f===3&&j===4;
   const bottom=westDoor?-.21:base;
   at(u,(H+bottom)/2,(back+v)/2,bay+.015,H-bottom,v-back,mul(stone,.972+.025*random()));
   at(u,H-.3,v+.06,bay,.62,.36,shadow);
   at(u,H+.04,v+.19,bay+.04,.28,.52,light);
   at(u,H-.76,v+.07,bay,.12,.26,light);
   // Solid stepped fin. The old painted strips intersected the shaft
   // within 1.2 mm of its sides. Keep the full profile in the structure
   // batch so no sliver vanishes at the fine-trim distance cutoff.
   const span=bay*.135;
   if(coarse){
    at(start,(H+base)/2,edge-.146,span,H-base,.728,shadow);
    at(start,(H+base)/2,edge+.324,bay*.109,H-base,.212,stone);
   }else{
    const shoulder=.22,offset=(span-shoulder)/2;
    at(start-offset,(H+base)/2,edge-.085,shoulder,H-base,.85,mul(stone,1.035));
    at(start,(H+base)/2,edge-.04,span-2*shoulder,H-base,.94,stone);
    at(start+offset,(H+base)/2,edge-.085,shoulder,H-base,.85,mul(stone,.85));
   }
   at(start,H-.08,edge+.19,bay*.15,.39,.93,light);
   if(j===n-1)at(hi,(H+base)/2,v-.08,.65,H-base,.8,stone);
   const spread=bay*(paired?.65:.52);
   for(let i=1;i<storeys;i++){
    const y=first+i*floorSpacing;
    if(coarse){
     glazing(u,y,v+.215,spread,opening,mul(glass,1.06));
     at(u,y-opening*.5,v+.23,spread+.27,.105,.36,light);
     if(paired)at(u,y,v+.206,.17,opening,.11,stone);
     continue;
    }
    at(u,y+opening*.5+.24,v+.045,bay*.87,.074,.14,shadow);
    at(u,y-opening*.5-.44,v+.02,bay*.89,.045,.08,mul(stone,.82));
    at(u,y,v+.035,spread+.36,opening+.32,.115,shadow);
    at(u,y,v+.115,spread+.17,opening+.14,.108,deep);
    for(let m=0;m<(paired?2:1);m++){
     const ww=paired?spread*.456:spread,uu=paired?u+(m-.5)*spread*.512:u;
     let pane=mul(glass,.86+random()*.26);

     glazing(uu,y,v+.2155,ww,opening,pane);
     at(uu,y-opening*.3,v+.222,ww,.32*opening,.017,mul(pane,1.27));
     at(uu,y+.265*opening,v+.241,ww,.068,.065,metal);
     at(uu+.22*ww,y,v+.23,.05,opening,.055,metal);
    }
    at(u,y-opening/2-.13,v+.23,spread+.46,.155,.52,light);
    at(u,y+opening/2+.105,v+.2,spread+.45,.165,.47,stone);
    if(paired)at(u,y,v+.213,.18,opening+.19,.2,mul(stone,.88));
   }
   const sill=Math.max(2.6,first+opening*.7);
   at(u,(sill+base)/2,v+.07,bay*.88,sill-base,.18,mul(shadow,.82));
   at(u,sill-.07,v+.38,bay,.33,.84,light);
   at(u,sill-.39,v+.22,bay,.28,.47,metal);
   glazing(u,(sill-1)/2,v+.31,bay*.74,sill-.23,mul(glass,.75));
   for(const dx of [-.37,-.18,0,.18,.37])at(u+dx*bay,(sill-1)/2,v+.36,.12,sill-.12,.21,metal);
   at(u,sill-1.53,v+.36,bay*.74,.12,.22,brass);
   at(u,(base+.09)/2,v+.26,bay*.85,.09-base,.51,mul(stone,.91));
   at(start,(base+sill)/2,v+.17,.99,sill-base,.94,stone);
   for(let h=Math.max(-2.8,base+.5);h<-.95;h+=1.06){
    at(u,h,v+.206,bay*.82,.94,.16,mul(stone,.745));
    at(u,h,v+.294,.032,.93,.033,shadow);
   }
   if(!westDoor&&j===Math.floor(n/2)){
    at(u,sill-.34,v+1.47,bay,.29,3.02,stone);
    at(u,sill-.51,v+2.92,bay,.12,.16,brass);
    for(const side of [-1,1]){
     at(u+side*bay*.46,(sill-.4+base)*.5,v+2.55,.28,sill-.4-base,.28,metal);
     at(u+side*bay*.44,2.2,v+2.6,.12,1.15,.24,[255,226,151]);
    }
   }
  }
 }
 return boxes;
}
// Columns are measured bay centre, wall plane, clear span and local grade change.
// Elevation relief in the game differs from the scan. Solve the last tread
// against the active terrain so the stairs still meet the path after streaming.
const approaches=[[-.14,28.72,12.4,.30],[.41,18.52,5.53,0],[-.14,-27.24,15.3,1.50],[.41,-18.79,5.53,.28]];
// The lower west lobby has its own threshold below the main floor. The
// apron, concrete cheeks and stairs all reference the grade at the last step.
function westLobby({point,grade,angle,slab,top,store,offset,signs,compact}){
 const concrete=0xb8b8b1,cap=0xd2d0c5,seam=0x858782,iron=0x42484a,glazing=0x29343b;
 const part=(a,d,w,l,h,t,tone)=>slab(a,d,w,l,top+h+t,top+h,tone);
 const block=(a,d,w,l,lo,hi,tone)=>{
  part(a,d,w,l,lo,hi-lo,tone);
  if(store){
   const [x,z]=point(a,d);
   store.add(solid(offset.x+x,offset.z+z,w/2,l/2,angle,offset.y+top+lo,offset.y+top+hi,'wall'));
  }
 };
 // Recessed doors, transom, threshold and narrow pull bars.
 part(0,0,5.66,.26,-.13,3.37,iron);
 for(let i=-2;i<=2;i++){
  part(i*1.04,.145,.972,.083,.08,2.18,glazing);
  part(i*1.04,.146,.975,.082,2.35,.68,0x485253);
  if(!compact)part(i*1.04+.35,.22,.044,.065,.81,.53,0xc2b9a7);
 }
 part(0,.19,5.38,.34,0,.035,0x898680);
 part(0,1.36,6.05,3.65,3.05,.48,concrete);
 part(0,3.11,6.2,.28,3.51,1.16,cap);
 for(const s of [-1,1]){
  block(s*2.79,1.33,.52,3.18,-.55,3.4,concrete);
  part(s*1.24,3.26,.078,.028,3.79,.8,seam);
 }
 // Leave the west inscription on the flat wall, clear of the door jamb.
 const plaqueX=-4.22,plaqueWidth=1.94;
 const [a,c]=point(plaqueX,3.25);
 signs.push({name:'E V A N S   H A L L',engraved:true,theme:{tint:'#b8b8b1'},plaque:top+2.22,
   projection:.04,letterHeight:.26,front:{a,c,nx:Math.sin(angle),nz:Math.cos(angle),l:plaqueWidth}});
 // Terracotta landing with thin flush mortar joints.
 if(!compact){
  for(let j=1;j<16;j++)part(0,j*.22,5.38,.012,.001,.004,0xcca598);
  for(let j=-4;j<=4;j++)part(j*.58,1.84,.011,3.36,.001,.004,0xb48577);
 }
 for(const s of [-1,1]){
  const span=s<0?12:17,mid=s*(3+span/2);
  block(mid,1.53,span,3.46,-2.2,3.31,concrete);
  part(mid,3.28,span,.18,3.26,.21,seam);
  part(mid,3.34,span,.31,3.44,.46,concrete);
  part(mid,3.32,span,.36,4.57,.11,cap);
  for(let j=0;j<span;j++){
   part(s*(3.5+j),3.33,.927,.29,3.89,.71,cap);
   const rib=s*(3.5+j);
   if(j%2===1&&Math.abs(rib-plaqueX)>plaqueWidth/2+.185)
    part(rib,3.38,.37,.36,-1.85,5.14,concrete);
   if(j%4===1){
    part(s*(3.5+j),2.25,3.14,1.4,7.7,1.13,cap);
    part(s*(3.5+j),2.18,3.14,1.42,7.62,.09,iron);
   }
  }
  // Low cheek walls frame the short flight, with an inset planting bed.
  block(s*3.52,4.57,1.75,2.81,-1.44,.22,concrete);
  part(s*3.52,4.57,1.53,2.55,.22,.037,0x55443a);
  for(let j=0;j<4;j++)part(s*(3.36+.31*(j%2)),3.74+j*.53,.98,.68,.25,.37+.18*(j%3),[0x526a43,0x667944,0x394f3e,0x506438][j]);
 }
 // Bicycle hoops along the south wing. Leave the foot of the steps clear.
 for(let i=0;i<9;i++){
  const a=5.45+1.43*i,d=5.34,h=grade(a,d)-top;
  for(const side of [-1,1])part(a,d+side*.352,.056,.056,h-.12,.93,0x797e7e);
  part(a,d,.057,.76,h+.8,.057,0x878d8f);
 }
 // Align the left lamp with the next rib, outside the inscription sightline.
 for(const a of [-6.5,5.17]){
  const d=6.46,h=grade(a,d)-top;
  part(a,d,.12,.12,h,2.88,iron);
  part(a,d,.235,.235,h,.48,iron);
  part(a,d,.34,.34,h+2.84,.41,0xf2e4c5);
  part(a,d,.48,.48,h+3.25,.087,iron);
  part(a,d,.28,.28,h+3.33,.086,iron);
  part(a,d,.07,.07,h+3.4,.11,iron);
 }
}
export function hallApproaches(ground,group,box,quad,store,offset,signs,compact){
 const p=plan.placement,R=p.rotation;
 const yaw=Math.atan2(R[0][1],R[0][0]),cs=Math.cos(yaw),sn=Math.sin(yaw);
 const X=(p.lon+122.257832)*87990,Z=(37.87206-p.lat)*110995;
 const routes=[];
 group(X,Z);
 for(const [face,[u,plane,width,drop]] of approaches.entries()){
  const px=face%2?plane:u,pz=face%2?u:plane;
  const mx=X+cs*px+sn*pz,mz=Z+cs*pz-sn*px,angle=yaw+face*Math.PI/2;
  const nx=Math.sin(angle),nz=Math.cos(angle);
  const point=(a,d)=>[mx+a*nz+d*nx,mz-a*nx+d*nz];
  const grade=(a,d)=>ground(...point(a,d));
  const west=face===3,front=face===0;
  const Y=west?grade(0,5.64)+.978:p.base-96+.025;
  const outer=Y-grade(0,4.8);
  if(!Number.isFinite(outer)||outer<.075)continue;
  const split=outer>5.6,apron=west?3.6:front?4.35:split?5.2:2.95,half=width/2;
  const slab=(a,d,w,l,high,low,tone)=>{
   const [x,z]=point(a,d);
   if(high-low>.005)box(x,(high+low)/2,z,w,high-low,l,angle,tone)
  };
  const stone=front?'#999991':'#a9adb0',edge=front?'#babbb5':'#dedbd2',slate='#5b6268',metal='#46505b';
  const landing=Y-Math.min(12,Math.max(1,outer+1));
  slab(0,(apron-.16)/2,width,apron+.16,Y-.09,landing,stone);
  slab(0,(apron-.16)/2,width+.08,apron+.18,Y,Y-.09,west?0xa86c58:edge);
  if(front){
   // Connect the flights to a continuous, heavy podium. Leave the centre
   // clear from the southern walk all the way to the upper landing.
   for(const s of [-1,1]){
    const w=19.88-half,mid=s*(half+w/2);
    slab(mid,1.78,w,5.14,Y,landing-1.4,stone);
    slab(mid,4.39,w,.45,Y+.49,Y-.12,edge);
    slab(mid,4.39,w,.51,Y+1.16,Y+1.04,edge);
    for(let i=0;i<9;i++){
     const a=s*(half+w*(i+.5)/9);
     slab(a,4.39,w/9-.082,.38,Y+1.06,Y+.45,edge);
     if(i%2===0)slab(a,4.42,.45,.46,Y-.16,landing-1.2,stone);
    }
    slab(s*(half+.34),2.25,.67,4.5,Y+.86,Y-.16,stone);
   }
   routes.push({mx,mz,nx,nz,half:19.88,start:-.16,end:4.35,top:Y});
  }
  if(west)westLobby({point,grade,angle,slab,top:Y,store,offset,signs,compact});
  routes.push({mx,mz,nx,nz,half,start:-.16,end:apron,top:Y});
  for(const dir of split?[-1,1]:[1]){
   const depth=split?apron-.64:width;
   const at=(u,v)=>split?[dir*(half+v),apron/2+u]:[u,apron+v];
   let count=Math.max(1,Math.round(Math.max(drop,outer)/.168));
   if(west)count=6;
   for(let j=0;!west&&j<4;j++){
    const run=count*.34+Math.floor((count-1)/13)*.86;
    count=Math.min(57,Math.max(1,Math.round((Y-grade(...at(0,run)))/.17)))
   }
   const run=count*.34+Math.floor((count-1)/13)*.86;
   const rise=(Y-grade(...at(0,run)))/count;
   if(!(rise>0&&rise<.26))continue;
   const row=(a,d,w,l,top,low,col)=>slab(...at(a,d),split?l:w,split?w:l,top,low,col);
   // Follow the crossfall across the lower flight, not just at its centre.
   // Sample the path once and share the piecewise linear profile between
   // the stonework and the walk/foot queries. Keep the upper courses level.
   const slices=2*Math.ceil(depth/1.4),pitch=depth/slices;
   const pathY=Y-count*rise;
   const difference=Array.from({length:slices+1},(_,k)=>grade(...at(k*pitch-depth/2,run))-pathY);
   const spread=Math.max(...difference.map(Math.abs));
   const taper=Math.min(count,Math.max(1,Math.ceil(spread/.045)));
   const level=(step,u)=>{
    const h=Y-step*rise;
    if(step<=count-taper)return h;
    const k=Math.max(0,Math.min(slices,(u+depth/2)/pitch)),i=Math.min(slices-1,Math.floor(k));
    return h+(difference[i]+(difference[i+1]-difference[i])*(k-i))*(step-count+taper)/taper;
   };
   const vertex=(u,v,y)=>{
    const [x,z]=point(...at(u,v));
    return [x,y,z];
   };
   const ends=[];
   let start=0;
   for(let j=0;j<count;j++){
    const len=.34+(j>0&&j%13===0?.86:0),end=start+len;
    const step=j+1,d=start+len/2,top=Y-rise*step;
    const bottom=Math.min(top-spread-.22,grade(...at(0,d))-.87);
    if(step<=count-taper){
     row(0,d,depth,len+.009,top-.051,bottom,stone);
     row(0,d,depth+.055,len+.033,top,top-.052,edge);
    }else{
     // A separate top and riser for each strip keeps the walking surface
     // level along each tread while its width gradually meets the path.
     for(let k=0;k<slices;k++){
      const a=k*pitch-depth/2,b=a+pitch;
      const h=level(step,a),g=level(step,b);
      const A=vertex(a,start,h),B=vertex(b,start,g),C=vertex(b,end,g),D=vertex(a,end,h);
      if(split&&dir>0)quad(A,B,C,D,edge);else quad(A,D,C,B,edge);
      const E=vertex(a,end,h-.052),F=vertex(b,end,g-.052);
      quad(D,C,F,E,edge);
      quad(E,F,vertex(b,end,bottom),vertex(a,end,bottom),stone);
      if(!k)quad(A,D,vertex(a,end,bottom),vertex(a,start,bottom),stone);
      if(k===slices-1)quad(C,B,vertex(b,start,bottom),vertex(b,end,bottom),stone);
     }
    }
    if(front)for(const dir of [-1,1]){
     const k=dir*(depth/2+.33),h=level(step,dir*depth/2);
     row(k,d,.64,len+.012,h+.76,Math.min(h-.33,grade(...at(k,d))-.33),stone);
     row(k,d,.73,len+.023,h+.85,h+.744,edge);
    }
    for(const rail of (west?[0]:front?[-1,0,1]:[-1,1])){
     const k=rail*(depth/2-.105),hi=level(j,k),low=level(step,k);
     if(j===0||j===count-1||j%4===0)row(k,d,.079,.08,low+.91,low-.045,metal);
     quad(vertex(k,start,hi+.94),vertex(k,end,low+.94),vertex(k,end,low+.85),vertex(k,start,hi+.85),slate);
     if(!west&&!front)row(rail*(depth/2+.07),d,.21,len+.012,low+.13,low-.29,stone);
    }
    ends.push(end);
    start=end;
   }
   routes.push({mx,mz,nx,nz,half:depth/2,dir,split,side:half,apron,ends,level});
  }
 }
 return (x,z,y,treads)=>{
  if(Math.abs(x-X)>55||Math.abs(z-Z)>55)return y;
  for(const r of routes){
   const dx=x-r.mx,dz=z-r.mz,a=dx*r.nz-dz*r.nx,d=dx*r.nx+dz*r.nz;
   if(!r.ends){
    if(Math.abs(a)<=r.half&&d>=r.start&&d<=r.end)return Math.max(y,r.top);
    continue;
   }
   const u=r.split?d-r.apron/2:a,v=r.split?r.dir*a-r.side:d-r.apron;
   if(Math.abs(u)>r.half||v<0||v>r.ends[r.ends.length-1])continue;
   let i=0,last=r.ends.length-1;
   while(i<last){
    const middle=(i+last)>>1;
    if(v>r.ends[middle])i=middle+1;else last=middle;
   }
   const bottom=r.level(i+1,u);
   if(treads)return Math.max(y,bottom);
   const top=r.level(i,u),start=i?r.ends[i-1]:0;
   return Math.max(y,top+(bottom-top)*(v-start)/(r.ends[i]-start));
  }
  return y;
 }
}

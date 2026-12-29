import {buildCirculation} from '../submaps/buildCirculation.js';
import {installLifts} from './libraryLifts.js';
import {starrPerimeter,reveals,wc,groupEntry,depth,north,south,heights,roof,liftFace,liftZ,bankEast,bankWest,eastWell,westWell,x0,x1,mid} from './starrPlan.js';

const stone=0xcac4b6,walnut=0x69432e,cherry=0xac7147,metal=0x554d44,cream=0xefe8d6;
export function starrFloors(T,group,plans,parts,w,solid,gate,base,seats=[]){
 function box(x,y,z,a,b,c,color,kind='trim',id='finish'){
  if(Math.min(a,b,c)>.001)parts.push(['levels/'+id+'/'+parts.length,x,y,z,a,b,c,color,kind]);
 }
 function wall(x,y,z,a,b,c,color=stone){box(x,y+b/2,z,a,b,c,color,'solid','wall')}
 // The guide documents a shared lobby and a T-shaped privacy return.
 // Fittings and finish are estimates. Keep the two side passages clear.
 function washrooms(y,h){
  const {front,turn,back,z,span,screen}=wc;
  const half=(bankEast-bankWest)/2;
  const rear=(turn+back)/2;
  wall(rear,y,z,turn-back,h,.12);
  wall(turn,y,z,.13,h,2*screen);
  wall(front,y+2.45,z,.15,h-2.45,span);
  for(const s of [-1,1]){
   const edge=z+s*half;
   wall(front,y,z+s*(half+span/2)/2,.15,h,half-span/2);
   wall((front+back)/2,y,edge,front-back,h,.14);
   box(front,y+1.21,z+s*span/2,.21,2.42,.045,metal);
   // Ceramic basin and recessed mirror frame on the divider.
   const x=turn-.88;
   wall(x,y,z+s*.32,1.18,.78,.5,walnut);
   box(x,y+.82,z+s*.36,1.25,.08,.59,cream);
   box(x,y+.863,z+s*.4,.73,.012,.32,0x929b99);
   box(x,y+.95,z+s*.18,.045,.22,.05,metal);
   box(x,y+1.04,z+s*.26,.045,.04,.19,metal);
   box(x,y+1.57,z+s*.09,1.13,.91,.055,metal);
   box(x,y+1.57,z+s*.125,1.06,.84,.024,0xb9c9cc);
   const stall=z+s*1.05;
   wall(back+.51,y,stall,.82,.39,.48,cream);
   box(back+.21,y+.6,stall,.24,.51,.55,cream);
   box(back+.59,y+.405,stall,.58,.045,.39,0x919899);
   for(const side of [-1,1])box(back+.59,y+.438,stall+.19*side,.57,.04,.075,cream);
   wall(back+.85,y,stall+s*.93,1.7,1.92,.075,0x998e81);
   wall(back+1.66,y,z+s*.42,.075,1.92,.74,0x998e81);
   box(rear,y+h-.265,z+s*2.55,1.5,.055,.31,0xffeed2,'emitter','linear');
  }
 }
 const circulation=buildCirculation(plans,{
  slab(x,y,z,a,c){
   const step=c<.6;
   // buildCirculation pads Z runs by 5 mm. Butt these full-depth
   // stair blocks to the landing instead of drawing coplanar tops.
   if(step)c-=.005;
   // The entry tile joints in starrLevel span the south return too.
   // Use one continuous deck finish up to the information desk aisle.
   const foyer=y===heights[2]&&z-c/2>=-18&&x-a/2>=-4&&x+a/2<=x1;
   const wash=x<wc.front&&z>wc.z-4&&z<wc.z+4;
   box(x,y-.092,z,a,.184,c,step?0xb5b1aa:wash?0xb6ada1:foyer?0xd7cfbc:(x>6||x< -1.5)?0xb68a60:0xd7cfbc,'walk','deck');
  },wall
 });
 // Face-fixed glass, metal cap and separate wooden rail (TWBTA I-42, I-NL-451.049).
 const edge=0x749493,steel=0xa6a8a2;
 function guard(a,b,y,c,d,id){
  const x=(a+c)/2,z=(b+d)/2,dx=Math.abs(c-a),dz=Math.abs(d-b);
  const len=dx||dz,n=Math.ceil(len/1.48);
  const sx=dx?0:a===x0?1:-1,sz=dz?0:[eastWell[0],westWell[0]].includes(b)?1:-1;
  solid(x,y,z,dx||.09,1.11,dz||.09);
  box(x-.052*sx,y-.154,z-.052*sz,dx||.1,.31,dz||.1,stone);
  box(x+.024*sx,y+1.095,z+.024*sz,dx||.046,.036,dz||.046,steel);
  box(x-.084*sx,y+.923,z-.084*sz,dx||.057,.047,dz||.057,walnut);
  for(let k=0;k<n;k++){
   const u=(k+.5)/n,px=a+(c-a)*u,pz=b+(d-b)*u;
   w.pane(id+'/'+k,px+.024*sx,y-.28,y+1.08,pz+.024*sz,len/n-.01,!dx);
   for(const sign of [-1,1]){
    const t=u+sign*(.5/n-.09/len),X=a+(c-a)*t,Z=b+(d-b)*t;
    for(const h of [-.216,-.072])box(X+.031*sx,y+h,Z+.031*sz,dx?.048:.082,.048,dz?.048:.082,steel);
   }
   box(px-.032*sx,y+.885,pz-.032*sz,dx?.042:.138,.046,dz?.042:.138,metal);
   if(k)box(a+(c-a)*k/n+.024*sx,y+.4,b+(d-b)*k/n+.024*sz,.012,1.36,.012,edge);
  }
 }
 // Use the controller's actual riser schedule. Offset the inclined
 // panels inside the level guards to avoid coplanar glass at the top.
 for(const f of plans)for(const feature of f.features){
  for(const flight of feature.flights||[])for(const [,a,,b,width,rise,count] of flight.runs){
   const span=b-a,len=Math.hypot(span,rise),n=Math.ceil(len/1.4);
   const sign=Math.sign(span),left=span>0?x0+.11:x1-.11,right=span>0?x1-.11:x0+.11;
   function beam(x,h,w,thick,color){
    parts.push(['levels/flight/'+f.id+'/'+parts.length,x,f.y+h+rise/2,(a+b)/2,w,thick,len,color,'trim',false,-Math.atan(rise/span)]);
   }
   beam(left,.32,.108,1.18,stone);
   beam(left+sign*.107,.94,.046,.045,steel);
   beam(right,1.1,.047,.036,steel);
   beam(right-sign*.094,.93,.055,.049,walnut);
   for(let k=0;k<n;k++){
    w.surface('flight/'+f.id+'/'+k,1,1,(u,v)=>{
     const start=k===0?0:.006,end=k===n-1?1:.994;
     const t=(k+start+u*(end-start))/n;
     return [right,f.y+t*rise-.12+1.205*v,a+span*t,0x99c2c5];
    },false);
    const t=(k+.5)/n,z=a+span*t,y=f.y+rise*t;
    box(right-sign*.052,y+.89,z,.145,.045,.045,steel);
    box(left+sign*.069,y+.91,z,.1,.046,.046,metal);
    if(k)box(right,f.y+rise*k/n+.48,a+span*k/n,.015,1.2,.014,edge);
   }
   // Return both ends of the glass to the level guard. Stay inside
   // the side contact strip and leave the entire landing mouth open.
   for(const top of [0,1]){
    const z=top?b:a,y=f.y+rise*top;
    const outer=sign>0?x1-.024:x0+.024;
    const center=(right+outer)/2;
    w.pane('flight/'+f.id+'/return/'+top,center,y,y+1.08,z,Math.abs(outer-right));
    box(center,y+1.096,z,Math.abs(outer-right),.036,.046,steel);
    box(right,y+.54,z,.015,1.08,.015,edge);
    box(right-sign*.048,y+.925,z,.101,.046,.049,walnut);
   }
   for(let k=0;k<count;k++){
    const z=a+span*(k+.5)/count,y=f.y+rise*(k+1)/count;
    for(const x of [left,right])solid(x,y-rise/count,z,.085,1.11+rise/count,Math.abs(span)/count);
    box(right,y-.068,z,.082,.052,.055,steel);
    box(mid,y-.013,z-Math.sign(span)*(Math.abs(span)/count*.5-.023),width-.33,.032,.027,0x79746d);
   }
  }
 }
 for(const [i,f] of plans.entries()){
  const y=f.y,h=(heights[i+1]??roof)-y;
  starrPerimeter(f,i,wall,box,walnut);
  for(const [a,b] of i>=2?[eastWell,westWell]:[eastWell]){
   for(const x of [x0,x1])guard(x,a,y,x,b,'spine/'+i+'/'+a+'/'+x);
   // Guard the drop at the blind end, never a flight's actual landing.
   const ends=a===eastWell[0]?[[a,i>=2],[b,i===0||i===3]]:[[a,i===2],[b,i===3]];
   for(const [z,closed] of ends)if(closed){
    guard(x0,z,y,x1,z,'edge/'+i+'/'+a+'/'+z);
   }
  }
  // Back of each lift shaft, including the gap between the two cars.
  wall(liftFace+1.27,y,(liftZ[0]+liftZ[1])/2,2.54,h,.18,metal);
  for(const z of [bankWest,bankEast])wall(liftFace+1.28,y,z,2.56,h,.14);
  if(i!==1)washrooms(y,h);
  function suspend(x,z,dx,dz){
   const rise=h-.244-3.4;
   for(const s of [-1,1])box(x+s*dx,y+3.4+rise/2,z+s*dz,.025,rise,.025,metal);
  }
  for(const [x,z] of [[1,-6],[1,-12],[1,-18],[1,-24],[1,-30],[1,-36],[6.95,-34]]){
   if(i===2&&z>=-18)continue;
   suspend(x,z,0,1.1);
   box(x,y+3.28,z,.44,.065,2.82,0xffeed2,'emitter','linear');
   box(x,y+3.36,z,.52,.09,2.98,metal);
  }
  // Underside of the narrower study floors; preserve the entire open spine.
  for(const r of f.rooms)if(r.kind!=='stairs')
   box(r.x+r.w/2,y+h-.214,r.z+r.d/2,r.w,.06,r.d,cream);
  // One source for the public plan, installed furniture and seat prompts.
  for(const [x,z,,len] of f.studyTables)table(x,y,z,len);
  for(const [x,z,width,len] of f.carrels){
   wall(x,y+.69,z,width,.08,len,cherry);
   for(const side of [-1,1])box(x,y+.345,z+side*(len/2-.06),width,.69,.065,walnut);
  }
  for(const chair of f.studySeats)studyChair(chair,y);
  if(i===0)continue;
  for(const z of [-41,-47,-53]){
   suspend(3,z,2,0);
   box(3,y+3.28,z,5,.065,.38,0xffefd2,'emitter','linear');
   box(3,y+3.36,z,5.08,.1,.44,metal);
  }
  for(const s of i===2?[-1]:[-1,1]){
   const x=s<0?-4.8:13.5;
   for(let n=0;n<8;n++)stack(x,y,-40.2-n*2.31,5.55);
  }
  if(i===1){
   for(let n=0;n<9;n++)for(const x of [-4.8,13.4])stack(x,y,-8.6-2.4*n,5.36);
   wall(11,y,(bankEast+bankWest)/2,.14,h,bankEast-bankWest-.15);
   const [cx,,span]=groupEntry;
   for(const [a,b] of [[11,cx-span/2],[cx+span/2,north]])wall((a+b)/2,y,bankEast,b-a,h,.15);
   wall((11+north)/2,y,bankWest,north-11,h,.15);
   wall(cx,y+2.56,bankEast,span,h-2.56,.15);
  }
  if(i===2)for(const z of [-22.2,-24.3,-26.4,-28.5])stack(13.5,y,z,5.6);
  if(i===3){
   for(const z of [-10,-12,-14,-16,-18,-20,-22])stack(13.15,y,z,5.84);
  }
 }
 function studyChair({x,z,side},y){
  // +Z is forward for addBench. Each side faces the shared work surface.
  const height=.44;
  seats.push({x,y,z,yaw:-side*Math.PI/2,width:.48,height});
  solid(x,y,z,.47,height,.48);
  box(x,y+.406,z,.47,.068,.48,cherry);
  box(x+side*.209,y+.68,z,.052,.48,.46,walnut);
  for(const dx of [-.187,.187])for(const dz of [-.19,.19])
   box(x+dx,y+.186,z+dz,.04,.372,.04,walnut);
 }
 function table(x,y,z,len){
  wall(x,y+.69,z,1.16,.095,len,cherry);
  for(const s of [-1,1]){
   box(x,y+.345,z+s*(len/2-.23),.92,.69,.09,walnut);
  }
  for(const a of [-1,1])box(x,y+.988,z+a*(len/2-.23),.035,.42,.035,metal);
  box(x,y+1.21,z,.13,.07,len-.32,metal);
  box(x,y+1.165,z,.115,.023,len-.37,0xffebbf,'emitter','desk');
 }
 function stack(x,y,z,len){
  wall(x,y,z,len,1.71,.46,walnut);
  for(let i=0;i<5;i++){
   box(x,y+.34*i,z,len,.048,.57,cherry);
   for(let j=0;j<12;j++){
    const tint=[0x916044,0x554934,0xb19b77,0x334951,0x584038,0x7b4344][(i*5+j+Math.floor(-z))%6];
    box(x+len*((j+.5)/12-.5),y+.16+.34*i,z,len/12-.007,.25+j%3*.014,.51,tint,'trim','bindings');
   }
  }
  box(x,y+1.74,z,len,.07,.6,cherry);
  box(x,y+2.17,z,len-.22,.06,.118,0xffedca,'emitter','shelf');
  for(const side of [-1,1])box(x+side*(len/2-.18),y+1.966,z,.032,.44,.036,metal);
 }
 // The district owns the only pane. Trim and collision share each
 // opening so no interior wall or baseboard can cover the glazing.
 for(const [i,alongX,p,a,b,lo,hi] of reveals){
  const mid=(a+b)/2,width=b-a,bottom=heights[i],top=heights[i+1]??roof;
  const x=alongX?mid:p,z=alongX?p:mid,w=alongX?width:.18,d=alongX?.18:width;
  wall(x,bottom,z,w,lo-bottom,d);
  wall(x,hi,z,w,top-hi,d);
  solid(x,lo,z,w,hi-lo,d);
  for(const t of [a,b])box(alongX?t:p,(lo+hi)/2,alongX?p:t,alongX?.07:.25,hi-lo,alongX?.25:.07,metal);
 }
 // Top light diffuser and concrete spine. An indirect wash, not an exit.
 box(mid,roof-.18,-17.95,x1-x0,.21,22.3,cream);
 for(const x of [x0,x1])box(x,roof-.42,-17.95,.18,.48,22.3,stone);
 for(const z of [-9,-13,-17,-21,-25,-28])box(mid,roof-.304,z,2.28,.036,.51,0xfff6df,'emitter','cove');
 // Lift local Z faces the lobby (-X in the plan). Rotate cabin, doorway,
 // shaft walls, dynamic gates, controller and stop coordinates together.
 const cars=new T.Group();
 cars.rotation.y=-Math.PI/2;group.add(cars);
 const liftBanks=liftZ.map((z,j)=>({id:'starr-lift-'+j,name:'Starr '+(j+1),dir:1,
  levels:plans.map(f=>f.id),xs:[z],z:-liftFace,labels:{1:'Level 1',2:'Level 2',3:'Level 3',4:'Level 4'}}));
 // Register existing task diffusers without adding per-chair point lights.
 const lamps=parts.filter(row=>row[0].startsWith('levels/desk/')&&row[8]==='emitter');
 group.userData.lights=[...(group.userData.lights||[]),...lamps.map(([id,x,y,z])=>({
  id:'campus-slot-11/'+id,kind:'panel',position:[x,y,z],x,y,z,
  floorId:plans.find(f=>Math.abs(f.y+1.165-y)<.01)?.id,
  lightSource:true,color:0xffebbf,control:'room',groupId:'starr'
 }))];
 const lifts=installLifts({T,root:cars,base,plans,liftBanks,zone:()=>{},
  wall:(x,y,z,a,b,c,color)=>wall(-z,y,x,c,b,a,color),
  box:(x,y,z,a,b,c,color)=>box(-z,y,x,c,b,a,color)});
 lifts.bind((x,z)=>gate(-z,heights[0],x,.12,2.56,1.56));
 function level(x,z,y){
  const from=lifts.ridingFrom?.(z,-x);
  if(from)return from;
  if(!Number.isFinite(y))return plans[2];
  return plans.reduce((a,b)=>Math.abs(y-b.y)<Math.abs(y-a.y)?b:a);
 }
 return {
  circulation,dimensions:{depth,half:(north-south)/2,opening:-(north+south)/2,drop:-heights[0],ceiling:roof},
  drop:-heights[0],level,
  contains(u,v){
   const x=-v,z=u;
   if(x>liftFace-.12&&x<liftFace+2.66&&liftZ.some(a=>Math.abs(a-z)<1.52))return true;
   return plans.some(f=>f.rooms.some(r=>x>=r.x-.11&&x<=r.x+r.w+.11&&z>=r.z-.11&&z<=r.z+r.d+.11));
  },
  track(u,v,y,within){lifts.tick(u,v,y-base,within)},
  liftStops:()=>lifts.stops().map(s=>({...s,x:-s.z,z:s.x,axis:'x',dir:-1})),
  surface(x,z,y){
   const feet=Number.isFinite(y)?y:0;
   return lifts.surface(z,-x,undefined,feet)??circulation.surface(x,z,feet)??level(x,z,feet).y;
  },dispose:lifts.dispose
 };
}

import {buildCirculation} from '../submaps/buildCirculation.js';
import {installLifts} from './libraryLifts.js';
import {groupEntry,westStudy,depth,north,south,heights,roof,liftFace,liftZ,bankEast,bankWest,eastWell,westWell,x0,x1,mid} from './starrPlan.js';

const stone=0xcac4b6,walnut=0x69432e,cherry=0xac7147,metal=0x554d44,cream=0xefe8d6;
export function starrFloors(T,group,plans,parts,w,solid,gate,base){
 function box(x,y,z,a,b,c,color,kind='trim',id='finish'){
  if(Math.min(a,b,c)>.001)parts.push(['levels/'+id+'/'+parts.length,x,y,z,a,b,c,color,kind]);
 }
 function wall(x,y,z,a,b,c,color=stone){box(x,y+b/2,z,a,b,c,color,'solid','wall')}
 function plaque(text,x,y,z,yaw,width){
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=96;
  const pen=canvas.getContext('2d');pen.fillStyle='#352b25';pen.fillRect(0,0,640,96);
  pen.fillStyle='#eac88b';pen.fillRect(10,13,5,70);pen.font='bold 44px Georgia,serif';pen.textAlign='center';
  pen.fillText(text,320,64,590);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(width,width*.15),new T.MeshLambertMaterial({map}));
  m.name=text;m.position.set(x,y,z);m.rotation.y=yaw;
  m.userData={glass:false,lightSource:false,estimated:true};group.add(m);
 }
 const circulation=buildCirculation(plans,{
  slab(x,y,z,a,c){
   const step=c<.6;
   box(x,y-.092,z,a,.184,c,step?0xb5b1aa:(x>6||x< -1.5)?0xb68a60:0xd7cfbc,'walk','deck');
   if(step)box(x,y+.001,z,a,.004,.025,metal);
  },wall
 });
 // Build perimeter runs from shared edges. Adjacent public rectangles
 // remain open. Wells, shafts and the retained L3 facade have separate trim.
 function perimeter(f,i){
  const y=f.y,h=(heights[i+1]??roof)-y;
  const regions=f.rooms.filter(r=>r.kind!=='stairs');
  const edges=[...regions];
  for(const [a,b] of i>=2?[eastWell,westWell]:[eastWell])
   edges.push({x:x0,z:a,w:x1-x0,d:b-a});
  const eq=(a,b)=>Math.abs(a-b)<.001;
  for(const r of regions)for(const alongX of [true,false])for(const side of [0,1]){
   const a=alongX?'x':'z',b=alongX?'z':'x',u=alongX?'w':'d',v=alongX?'d':'w';
   const p=r[b]+side*r[v];
   let runs=[[r[a],r[a]+r[u]]];
   function skip(l,r){
    runs=runs.flatMap(([a,b])=>r<=a||l>=b?[[a,b]]:[[a,Math.min(l,b)],[Math.max(r,a),b]]);
   }
   for(const s of edges)if(s!==r&&eq(s[b]+(1-side)*s[v],p))skip(s[a],s[a]+s[u]);
   if(!alongX&&eq(p,liftFace))for(const z of liftZ)skip(z-1.5,z+1.5);
   if(i===2){
    if(alongX&&eq(p,0))skip(-4,6);
    if(!alongX&&eq(p,north))skip(-18,-8);
    if(!alongX&&eq(p,-4))skip(-18,0);
    if(!alongX&&eq(p,6))skip(-4.1,0);
    if(!alongX&&eq(p,8.7))skip(-8,-4.1);
    if(alongX&&eq(p,-4.1))skip(6,8.7);
    if(alongX&&eq(p,-8))skip(8.7,north);
   }
   if(i===3&&!alongX&&eq(p,south))skip(-28.7,-17.5);
   for(const [l,r] of runs){
    if(r-l<.003)continue;
    const m=(l+r)/2,a=alongX?r-l:.15,d=alongX?.15:r-l;
    wall(alongX?m:p,y,alongX?p:m,a,h,d);
    box(alongX?m:p,y+.135,alongX?p:m,alongX?a:.194,.27,alongX?.194:d,walnut);
   }
  }
 }
 function guard(a,b,y,c,d,id){
  const x=(a+c)/2,z=(b+d)/2,dx=Math.abs(c-a),dz=Math.abs(d-b);
  solid(x,y,z,dx||.09,1.11,dz||.09);
  w.pane(id,x,y+.16,y+1.04,z,dx||dz,!dx);
  for(const h of [.105,1.065])box(x,y+h,z,dx||.1,h<1?.21:.06,dz||.1,h<1?metal:walnut);
  const n=Math.ceil((dx||dz)/1.7);
  for(let k=0;k<=n;k++)box(a+(c-a)*k/n,y+.54,b+(d-b)*k/n,.042,1.08,.042,metal);
 }
 for(const [i,f] of plans.entries()){
  const y=f.y,h=(heights[i+1]??roof)-y;
  perimeter(f,i);
  for(const [a,b] of i>=2?[eastWell,westWell]:[eastWell]){
   for(const x of [x0,x1])guard(x,a,y,x,b,'spine/'+i+'/'+a+'/'+x);
   // Guard the drop at the blind end, never a flight's actual landing.
   const ends=a===eastWell[0]?[[a,i>=2],[b,i===0||i===3]]:[[a,i===2],[b,i===3]];
   for(const [z,closed] of ends)if(closed){
    guard(x0,z,y,x1,z,'edge/'+i+'/'+a+'/'+z);
   }
  }
  for(const p of f.features)if(p.kind==='stairs'){
   const east=p.z> -10;
   const t=p.z+(east?-.16:.16);
   box(x0,y+1.33,t,.12,1.68,.84,walnut);
   plaque(p.name,x0,y+1.66,t+.435,0,1.52);
   plaque(p.name,x0,y+1.66,t-.435,Math.PI,1.52);
  }
  // Back of each lift shaft, including the gap between the two cars.
  wall(liftFace+1.27,y,(liftZ[0]+liftZ[1])/2,2.54,h,.18,metal);
  for(const z of [bankWest,bankEast])wall(liftFace+1.28,y,z,2.56,h,.14);
  if(i!==1){
   plaque('RESTROOMS',-1.405,y+1.66,-34.5,Math.PI/2,2.08);
  }
  plaque('LEVEL '+f.id+'   •   東亞圖書館',-1.405,y+2.43,-34.5,Math.PI/2,2.94);
  for(const [x,z] of [[1,-6],[1,-12],[1,-18],[1,-24],[1,-30],[1,-36],[6.95,-34]]){
   if(i===2&&z>=-18)continue;
   box(x,y+3.28,z,.44,.065,2.82,0xffeed2,'emitter','linear');
   box(x,y+3.36,z,.52,.09,2.98,metal);
  }
  // Underside of the narrower study floors; preserve the entire open spine.
  for(const r of f.rooms)if(r.kind!=='stairs')
   box(r.x+r.w/2,y+h-.214,r.z+r.d/2,r.w,.06,r.d,cream);
  if(i===0){
   table(.75,y,-24,5.2);
   plaque('STUDY AREA',-1.406,y+1.8,-24,Math.PI/2,2.15);
   continue;
  }
  for(const z of [-41,-47,-53]){
   box(3,y+3.28,z,5,.065,.38,0xffefd2,'emitter','linear');
   box(3,y+3.36,z,5.08,.1,.44,metal);
   if(i!==1)table(3,y,z,3.1);
  }
  for(const s of i===2?[-1]:[-1,1]){
   const x=s<0?-4.8:13.5;
   for(let n=0;n<8;n++)stack(x,y,-40.2-n*2.31,5.55);
  }
  if(i===1){
   for(const [x,z,len] of westStudy)table(x,y,z,len);
   for(let n=0;n<9;n++)for(const x of [-4.8,13.4])stack(x,y,-8.6-2.4*n,5.36);
   for(const z of [-12,-19,-26]){
    wall(17.6,y,z,.76,.77,2.24,cherry);
    wall(16.86,y,z+.48,.47,.44,.51,walnut);
   }
   wall(11,y,-34.55,.14,h,7.6);
   const [cx,,span]=groupEntry;
   for(const [a,b] of [[11,cx-span/2],[cx+span/2,north]])wall((a+b)/2,y,bankEast,b-a,h,.15);
   wall(14.6,y,bankWest,7.2,h,.15);
   wall(cx,y+2.56,bankEast,span,h-2.56,.15);
   box(cx,y+2.88,bankEast,span+.22,.64,.18,walnut);
   plaque('GROUP STUDY',cx,y+2.84,bankEast+.1,0,span+.18);
   table(15.26,y,-34.5,3.3);
  }
  if(i===2)for(const z of [-22.2,-24.3,-26.4,-28.5])stack(13.5,y,z,5.6);
  if(i===3){
   for(const z of [-10,-12,-14,-16,-18,-20,-22])stack(13.15,y,z,5.84);
   for(const z of [-9.8,-15.1,-20.4,-25.7])table(-5.22,y,z,3.45);
  }
 }
 function table(x,y,z,len){
  wall(x,y+.69,z,1.16,.095,len,cherry);
  for(const s of [-1,1]){
   box(x,y+.35,z+s*(len/2-.23),.92,.7,.09,walnut);
   for(const a of [-1,1]){
    wall(x+s*.91,y,z+a*.75,.47,.44,.48,cherry);
    box(x+s*1.12,y+.655,z+a*.75,.06,.53,.48,walnut);
   }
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
 // The Level 4 glazed study bay sits behind the original bronze lattice.
 // Only the wall and its dark proxy are cut, preserving the actual ribs.
 wall(south,5.4,-23.1,.45,.47,11.2);
 wall(south,9.45,-23.1,.45,roof-9.45,11.2);
 w.pane('level4/south',south,5.87,9.45,-23.1,11.2,true);
 solid(south,5.4,-23.1,.18,roof-5.4,11.2);
 for(let j=0;j<=8;j++)box(south,7.66,-28.7+1.4*j,.22,3.58,.065,metal);
 for(const z of [-17.51,-28.69])box(south-.18,7.66,z,.62,3.58,.09,walnut);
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
 const lifts=installLifts({T,root:cars,base,plans,liftBanks,zone:()=>{},
  wall:(x,y,z,a,b,c,color)=>wall(-z,y,x,c,b,a,color),
  box:(x,y,z,a,b,c,color)=>box(-z,y,x,c,b,a,color),
  plaque:(text,x,y,z,angle,w)=>plaque(text,-z,y,x,angle-Math.PI/2,w)});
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

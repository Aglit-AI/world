import {G} from '../core.js';
import {buildCirculation} from '../submaps/buildCirculation.js';
import {buildMoffittLower} from './moffittLower.js';
import {offset,seam,flights,portal,rise,upperPlans,moffittPlans,northEdge,westEdge} from './moffittPlans.js';

// Expose the custom upper runs without changing the shared registry.
function withRuns(sheet){
 const run=flights.find(f=>String(f.from)===sheet.id);
 if(!run)return {...sheet};
 const {x,start,end,width,from}=run,to=String(from+1);
 return {...sheet,features:sheet.features.map(p=>
  p.kind==='stairs'&&p.to?.includes(to)?
   {...p,flights:[{to,runs:[[x,start,x,end,width,rise,24]]}]}:p)};
}

// Feet arrive in world Y. The pilot wants the terrain-relative floor back.
export function moffittLevels({group,T,parts,plans:shared,obstacles,angle,floor}){
 // A legacy host may pass only the café excerpt. Never let it hide F4/F5.
 // Use one registered plan for map, stair collision and the visible cut.
 const plans=(shared?.some(p=>p.id==='3'&&p.features?.some(q=>q.id==='f3-main'))?shared:moffittPlans).map(withRuns);
 const {west,turn,east,right,north,south,aisle,join}=seam;
 const [one,two]=plans,flight=two.features.find(p=>p.id==='f2-main').flights[0];
 const {landing,runs}=flight;
 const local=[],decks=[];
 const lower=buildMoffittLower({parts:local,sign:(label,x,y,z,...a)=>sign(label,x+offset.x,y,z+offset.z,...a)});
 // Keep the source assembly immutable. Clip only its F2 east edge and
 // matching skirting at the new passage, before the host batches solids.
 for(const [key,u,y,v,w,h,d,...style] of local){
  const x=u+offset.x,z=v+offset.z;
  if(key.includes('/deck/')||key.includes('/sill/'))decks.push({x:x-w/2,z:z-d/2,w,d});
  if(y>=two.y&&Math.abs(x-join)<.01&&w<.2&&/\/(edge|base)\//.test(key)){
   const a=z-d/2,b=z+d/2;
   for(const [l,r] of [[a,Math.min(b,aisle)],[Math.max(a,north),b]])
    if(r>l)parts.push([key+'/'+l,x,y,(l+r)/2,w,h,r-l,...style]);
  }else parts.push([key,x,y,z,w,h,d,...style]);
 }
 for(const sheet of [one,two])sheet.furniture=lower.furniture.filter(p=>p.floor===sheet.id)
  .map(p=>[p.x+offset.x,p.z+offset.z,p.w,p.d]);
 const circulation=buildCirculation(plans,{
  covered:(sheet,p)=>!p.extension&&p.id!=='f2-main',
  slab(x,y,z,w,d){
   parts.push(['moffitt/hall/'+parts.length,x,y-.09,z,w,.18,d,0x928f83,'walk',false]);
  },
  trim(x,y,z,dx){
   parts.push(['moffitt/nosing/'+parts.length,x-Math.sign(dx)*.12,y+.004,z,.035,.008,1.78,0x273d46,'trim',false]);
  },
  wall(x,y,z,w,h,d){
   parts.push(['moffitt/hallWall/'+parts.length,x,y+h/2,z,w,h,d,0xd4cec2,'solid',false]);
  }
 });
 circulation.issues.push(...lower.issues);
 // map-ref: cal-moffitt-29 · UC Berkeley Library, August 2026, sheets 1–5.
 // https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf#page=2
 // Sheets 2 and 3 show the well south of the lifts. Its switchback is inferred.
 // Use the registered runs for grade probes too. A 1.2 m sideways sample
 // crosses the spine of a 1.8 m lane and otherwise reads the opposite flight.
 const grades=[];
 for(const sheet of plans)for(const stop of sheet.features){
  for(const flight of stop.flights||[]){
   let y=sheet.y;
   for(const [x,z,X,Z,w,h] of flight.runs){
    grades.push({x,z,dx:X-x,dz:Z-z,half:w/2,y,h});
    y+=h;
   }
  }
 }
 const base=group.position.y,c=Math.cos(angle),s=Math.sin(angle);
 function stairProbe(x,z,feet){
  const p=G.player?.pos;
  if(!p||feet!==p.y)return;
  const dx=p.x-group.position.x,dz=p.z-group.position.z;
  const px=c*dx-s*dz,pz=s*dx+c*dz;
  const distance2=(x-px)**2+(z-pz)**2;
  // Only normalAt and slopeAt offsets. Never redirect a footstep or a landing.
  if(Math.abs(distance2-1.44)>1e-6&&Math.abs(distance2-2.25)>1e-6)return;
  for(const r of grades){
   const t=r.dx?(px-r.x)/r.dx:(pz-r.z)/r.dz;
   if(t<0||t>1||Math.abs(r.dx?pz-r.z:px-r.x)>r.half)continue;
   if(Math.abs(feet-base-r.y-t*r.h)>.45)continue;
   const sample=r.dx?(x-r.x)/r.dx:(z-r.z)/r.dz;
   return floor+r.y+r.h*Math.max(0,Math.min(1,sample));
  }
 }
 const levelAt=feet=>Math.max(0,Math.min(4,2+Math.round((feet-base)/rise)));
 function floorAt(u,v,feet=base){
  const x=-v,z=u,localY=feet-base;
  const probe=stairProbe(x,z,feet);
  if(probe!==undefined)return probe;
  if(localY<1.5){
   if(x>=west&&x<=turn&&z>=north&&z<=south&&Math.abs(localY-landing.y)<1.5)
    return floor+landing.y;
   const y=circulation.surface(x,z,localY)??lower.surface(x-offset.x,z-offset.z,localY);
   if(Number.isFinite(y))return floor+y;
  }
  for(const {x,width,start,end,from} of flights){
   const t=(u-start)/(end-start);
   if(t<0||t>1||Math.abs(-v-x)>width/2)continue;
   const y=(from-3+t)*rise;
   if(Math.abs(localY-y)<rise*.75)return floor+y;
  }
  return floor+plans[levelAt(feet)].y;
 }
 const inRoom=(r,u,v)=>-v>=r.x-.1&&-v<=r.x+r.w+.1&&u>=r.z-.1&&u<=r.z+r.d+.1;
 const wells=[one.features.find(p=>p.well).well,two.features.find(p=>p.id==='f2-main').well];
 const bounds=[...decks,...wells,...plans.slice(2).flatMap(f=>f.rooms),...two.rooms.filter(r=>r.extension)];
 const boundary=(u,v)=>bounds.some(r=>inRoom(r,u,v));
 const roomName=(u,v,feet=base)=>plans[levelAt(feet)].rooms.find(r=>!r.planOnly&&inRoom(r,u,v))?.name||'Moffitt Library';
 function planAt(u,v,feet=base){
  return {id:plans[levelAt(feet)].id,plans,obstacles,circulation,footY:feet-base,name:'Moffitt Library',x:-v,z:u,
   planAngle:-angle,orientation:'Estimated public area · South entrance at bottom',room:roomName(u,v,feet)};
 }
 const ink=0x273d46,oak=0xc29360,stone=0xd4cec2;
 function sign(label,x,y,z,turn=0,width=2.3){
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=100;
  const p=canvas.getContext('2d');
  p.fillStyle='#183342';p.fillRect(0,0,640,100);
  p.fillStyle='#ffce64';p.fillRect(0,0,12,100);
  p.font='bold 49px sans-serif';p.textAlign='center';p.fillText(label,325,67,590);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(width,.36),new T.MeshBasicMaterial({map}));
  m.position.set(x,y,z);m.rotation.y=turn;m.userData={glass:false,lightSource:false,estimated:true};group.add(m);
 }
 // UC Berkeley Library, Aug 2026 moff-allfloors.pdf pp.2–3.
 // East mouths, west turn. The finishes and enclosure are inferred.
 const mid=(north+south)/2;
 function piece(key,x,y,z,w,h,d,c,kind='solid',rz=0){
  parts.push(['moffitt/main/'+key+'/'+parts.length,x,y,z,w,h,d,c,kind,false,0,rz]);
 }
 piece('turn',(west+turn)/2,landing.y-.09,mid,landing.w,.18,landing.d,stone,'walk');
 const partition=(x,z,w,d,lo,hi)=>piece('return',x,(lo+hi)/2,z,w,hi-lo,d,stone);
 partition(right,(aisle+south)/2,.12,south-aisle,-rise,rise);
 partition((east+right)/2,south,right-east,.12,-rise,rise);
 partition(west,mid,.12,south-north,-rise,rise);
 partition((west+east)/2,south,east-west,.12,-rise,rise);
 partition((west+east)/2,north,east-west,.12,-rise,rise);
 partition((join+west)/2,north,west-join,.12,-rise,0);
 partition((turn+east)/2,mid,east-turn,.1,-rise,1.12);
 // The guard above the lower mouth and closure under the upper mouth
 // stop short of the opposing slope even at the collision radius.
 partition(east,runs[0][1],.1,runs[0][4],0,1.12);
 partition(east,runs[1][1],.1,runs[1][4],-rise,-.5);
 for(const [i,[x,z,X,,w,h]] of runs.entries()){
  const y=i?landing.y:two.y;
  for(const side of [-1,1]){
   const q=z+side*(w/2-.09);
   piece('rail',(x+X)/2,y+h/2+.94,q,Math.hypot(X-x,h),.08,.08,oak,'trim',Math.atan(h/(X-x)));
   for(const t of [.08,.5,.92])piece('post',x+t*(X-x),y+t*h+.47,q,.055,.94,.055,ink,'trim');
  }
 }
 piece('ceiling',(16+right)/2,rise-.09,(aisle+south)/2,right-16,.18,south-aisle,stone,'trim');
 for(const [y,start,label] of [[-rise,join,'↑  F3  ·  WELCOME LOBBY'],[0,16,'↓  F2 STUDY  ·  F1 VIA F2']]){
  partition((start+right)/2,aisle,right-start,.12,y,y+rise);
  const x=(east+right)/2,z=(aisle+north)/2;
  piece('housing',x,y+3.69,z,.36,.14,2.2,ink,'trim');
  piece('diffuser',x,y+3.6,z,.26,.04,2.08,0xffedca,'emitter');
  sign(label,right-.08,y+2.12,z,-Math.PI/2,2.25);
  sign(label,(start+right)/2,y+2.65,aisle+.09,0,2.45);
 }
 const limit=parts.findIndex(a=>a[0]==='approach/service limit');
 if(limit>=0)parts.splice(limit,1);
 for(const {id,y,tables,desk,rooms} of upperPlans){
  let serial=0;
  const add=(key,x,h,z,w,H,d,c,kind='trim',glass=false,rx=0)=>
   parts.push(['moffitt/'+id+'/'+key+'/'+serial++,x,y+h,z,w,H,d,c,kind,glass,rx]);
  const wall=(x,z,w,d,h=rise,c=stone)=>add('wall',x,h/2,z,w,h,d,c,'solid');
  const deck=(l,r,n,s)=>add('deck',(l+r)/2,-.09,(n+s)/2,r-l,.18,s-n,id==='3'?0xbab6ad:id==='4'?0x888d90:0x778484,'walk');
  const down=flights.find(f=>f.from+1===Number(id));
  if(down){
   deck(-4.5,16,-22,-18);deck(-4.5,16,-10,-3.2);
   deck(-4.5,down.x-down.width/2,-18,-10);deck(down.x+down.width/2,16,-18,-10);
  }else{
   deck(-4.5,16,-22,north);deck(-4.5,west,north,south);deck(-4.5,16,south,-3.2);
  }
  // Open the former north and upper west limits. End walls follow the
  // outer edge of this excerpt, not the unverified full building perimeter.
  const left=id==='3'?-4.5:westEdge,span=16-left,cx=(16+left)/2;
  const depth=-3.2-northEdge,cz=(northEdge-3.2)/2;
  wall(cx,northEdge,span,.14);if(id==='3'){
   wall(16,(northEdge+aisle)/2,.14,aisle-northEdge);
   wall(16,(south-3.2)/2,.14,-3.2-south);
  }else wall(16,cz,.14,depth);
  for(const r of rooms){
   if(!r.extension||r.kind==='hall')continue;
   deck(r.x,r.x+r.w,r.z,r.z+r.d);
   if(r.x===westEdge){
    // Acoustic timber lining and a low continuous plinth on the west wall.
    add('lining',left+.105,1.55,r.z+r.d/2,.07,2.76,r.d-.16,oak);
    add('plinth',left+.18,.16,r.z+r.d/2,.13,.32,r.d-.16,ink,'solid');
    for(let i=1;i<r.d-.6;i+=1.2)add('reveal',left+.15,1.55,r.z+i,.025,2.76,.038,ink);
    sign(r.name.toUpperCase(),left+.18,2.15,r.z+r.d/2,Math.PI/2,3.6);
   }
  }
  const light=(x,z)=>{
   add('housing',x,3.77,z,3.5,.18,.38,ink);
   add('strip',x,3.66,z,3.36,.04,.28,0xffedd0,'emitter');
  };
  for(const x of [-1,5.75,12.5])light(x,-27.2);
  if(id!=='3')for(const z of [-27,-22,-17,-12,-7])light(-10.1,z);
  if(id==='3'){
   wall(-4.5,(northEdge-10)/2,.14,-10-northEdge);
   const [cx,z,w]=portal;
   for(const [l,r] of [[-4.5,cx-w/2],[cx+w/2,16]])wall((l+r)/2,z,r-l,.15);
   add('lintel',cx,3.37,z,w,1.34,.15,oak);
   sign('LOBBY   ·   F4 / F5 STAIRS  ↗',cx,2.94,z+.085);
   sign('←  CAFÉ   ·   EXIT',cx,2.94,z-.085,Math.PI);
   // Lead from the threshold to the first flight, ending before the nosing.
   add('wayfinding',2,.009,-6.9,4.18,.012,.18,oak);
   add('wayfinding',4,.009,-8.43,.18,.012,2.88,oak);
   sign('STUDY AND COLLABORATE',5.75,2.2,northEdge+.09,0,3.6);
   sign('KORET GALLERY',10,2.6,z-.085,Math.PI,3);
   for(let i=0;i<5;i++){
    const az=-6-i*3.1;
    if(az+1.1>aisle&&az-1.1<south)continue;
    add('frame',15.88,1.65,az,.12,1.82,2.15,ink);
    add('mount',15.81,1.65,az,.04,1.68,2,0xfff5e6);
    for(let j=0;j<6;j++)add('print',15.78,1.66,az+(j-2.5)*.27,.02,.45+((i+j*3)%7)*.14,.24,[ink,oak,0x8d443b][(i+j)%3]);
   }
  }else{
   wall(left,cz,.14,depth);wall(cx,-3.2,span,.15);
   sign(id==='4'?'F4   ·   COLLABORATIVE STUDY':'F5   ·   QUIET STUDY',5.5,2.1,northEdge+.09,0,4);
  }
  if(id==='5')add('ceiling',cx,3.95,cz,span,.18,depth,stone);
  for(const x of [0,11.8])for(const z of [-6,-12,-18]){
   add('housing',x,3.77,z,3.8,.18,.38,ink);
   add('strip',x,3.66,z,3.65,.04,.28,0xffedd0,'emitter');
   add('pool',x,.004,z,3.9,.005,2.8,id==='3'?0xc7bfae:id==='4'?0x929599:0x818e8c);
  }
  if(desk){
   const {x,z,name}=desk;
   wall(x,z,3,.85,1,oak);
   add('counter',x,1.035,z,3.15,.07,.98,ink);
   sign(name.toUpperCase(),x,.62,z+.44);
  }
  for(const [x,z,w,d] of tables){
   add('table',x,.74,z,w,.08,d,oak);
   add('tableFootprint',x,.39,z,w,.78,d,oak,'limit');
   for(const side of [-1,1]){
    add('trestle',x+side*(w/2-.18),.35,z,.09,.7,d-.1,ink);
    if(id==='5'&&side===1)continue;
    for(const dx of id==='4'?[-.8,.8]:[0]){
     const cz=z+side*(d/2+.34),fabric=id==='4'?0x9b593d:0x355856;
     add('stool',x+dx,.22,cz,.5,.44,.48,fabric,'solid');
     add('back',x+dx,.68,cz+side*.21,.5,.5,.06,fabric);
    }
   }
   if(id==='5')add('screen',x,1,z+d/2-.04,w,.44,.08,0x546969);
  }
  for(const {from,x,start,end,width} of flights){
   if(from!==Number(id))continue;
   const run=end-start,mid=(start+end)/2,step=rise/24;
   for(let i=0;i<24;i++){
    const z=start+run*(i+.5)/24;
    add('tread',x,(i+.5)*step,z,width,step,Math.abs(run)/24,stone,'walk');
    add('edge',x,(i+1)*step+.003,z-run/54,width,.008,.035,ink);
   }
   // At 0.45 m from the end the slope is 0.22725 m below the landing.
   // Keep the visible closure but stop collision below the approaching feet.
   add('endFace',x,(rise-.2)/2,end,width,rise-.2,.1,stone);
   add('endStop',x,(rise-.4)/2,end,width,rise-.4,.1,stone,'limit');
   add('guard',x,rise+.56,start,width,1.12,.11,ink,'solid');
   for(const side of [-1,1]){
    const sx=x+side*width/2;
    // Keep the stair visible from the lobby and the F4 landing. The glazed
    // side has the same collision envelope as the former opaque partition.
    const length=Math.abs(run);
    wall(sx,mid,.12,length,.22,ink);
    add('sideGlass',sx,(rise+.22)/2,mid,.06,rise-.22,length,0x91b4b9,'solid',true);
    for(let i=0;i<=4;i++)add('mullion',sx,rise/2,start+run*i/4,.1,rise,.1,ink);
    add('transom',sx,rise,mid,.12,.1,length,ink);
    add('panel',sx,rise+.56,mid,.06,1.12,8,0x95b8be,'solid',true);
    for(let i=0;i<=4;i++)add('post',sx,rise+.56,start+run*i/4,.1,1.12,.1,ink);
    add('cap',sx,rise+1.16,mid,.14,.08,8,oak);
    add('rail',sx-side*.12,rise/2+.9,mid,.08,.09,Math.hypot(run,rise),oak,'trim',false,-Math.atan(rise/run));
   }
   const turn=run<0?0:Math.PI;
   for(const up of [true,false]){
    const z=up?start:end,h=(up?0:rise)+2.66;
    add('beam',x,h,z,width,.42,.14,ink);
    sign(up?(from===3?'↑  F4 STUDY  ·  F5 VIA F4':'↑  F5 QUIET STUDY'):(from===3?'↓  F3 LOBBY / EXIT':'↓  F4  ·  F3 VIA F4'),x,y+h,z+(up?-1:1)*Math.sign(run)*.08,up?turn:Math.PI-turn,2.2);
   }
  }
 }
 return {floorAt,boundary,contains:boundary,planAt,mapAt:planAt,roomName,
  circulation,drop:-one.y,dimensions:{depth:Math.max(-northEdge,...decks.map(r=>-r.z)),half:right,opening:0,ceiling:3*rise}};
}

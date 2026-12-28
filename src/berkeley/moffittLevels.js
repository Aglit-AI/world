import {installLifts} from './libraryLifts.js';
import {buildMoffittPress} from './moffittPress.js';
import {floorEdges,eastWall,terraceZ,terraceDoor,liftXs,liftZ} from './moffittPlans.js';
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
export function moffittLevels({group,T,parts,plans:shared,obstacles,angle,floor,seats,body,grade}){
 // A legacy host may pass only the café excerpt. Never let it hide F4/F5.
 // Use one registered plan for map, stair collision and the visible cut.
 const plans=(shared?.some(p=>p.id==='4'&&p.features?.some(q=>q.id==='press'))?shared:moffittPlans)
  .map(f=>({...withRuns(f),furniture:f.furniture.slice()}));
 const {west,turn,east,right,north,south,aisle,join}=seam;
 const [one,two]=plans,flight=two.features.find(p=>p.id==='f2-main').flights[0];
 const {landing,runs}=flight;
 const local=[];
 const lower=buildMoffittLower({parts:local,fullPlate:true,sign:(label,x,y,z,...a)=>sign(label,x+offset.x,y,z+offset.z,...a)});
 for(const [key,u,y,v,...style] of local)parts.push([key,u+offset.x,y,v+offset.z,...style]);
 for(const sheet of [one,two])sheet.furniture=lower.furniture.filter(p=>p.floor===sheet.id)
  .map(p=>[p.x+offset.x,p.z+offset.z,p.w,p.d]);
 const circulation=buildCirculation(plans,{
  covered:(sheet,p)=>!p.extension&&!p.wingRun&&p.id!=='f2-main',
  slab(x,y,z,w,d){
   parts.push(['moffitt/'+(w<.5?'tread':'hall')+'/'+parts.length,x,y-.09,z,w,.18,d,0x928f83,'walk',false]);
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
 // Only the last metres of each approach follow local road grade. The
 // actual floor slab, kiosk, paired gates and player stay in the sill frame.
 const southRun=2.6,eastRun=3.5,rim=eastWall+8;
 const southDelta=(grade(24.3,southRun)??floor)-floor;
 const eastDelta=(grade(rim+eastRun,terraceDoor)??(floor+rise))-floor-rise;
 // The survey rises ~3.54 m between the two south approaches. A short
 // exterior ramp would be under terrain. Hold the high sill at its actual
 // grade and descend inside the envelope, clearing the F4 slab above.
 const stairStart=-8.5,stairEnd=-1.5,run=stairEnd-stairStart,steps=22;
 const slope=Math.atan2(southDelta,run);
 // The entrance assembly owns the widened landing and east deck.
 const landingWidth=z=>z>=stairEnd?3.75:1.5;
 for(let i=0;i<steps;i++){
  const z=stairStart+run*(i+.5)/steps,h=southDelta/steps;
  parts.push(['moffitt/south/tread/'+i,24.3,h*(i+.5),z,3,h,run/steps+.004,0xbeb8ae,'walk']);
  parts.push(['moffitt/south/nose/'+i,24.3,h*(i+1)+.004,z-run/steps*.44,3,.008,.035,0x474b49,'trim']);
 }
 for(const side of [-1,1]){
  const x=24.3+side*1.5;
  parts.push(['moffitt/south/stringer/'+side,x,rise/2,-5,.12,rise,7,0xc6c1b9,'solid']);
  parts.push(['moffitt/south/guard/'+side,x,rise+.54,-5,.09,1.08,7,0xa7babd,'solid',true]);
  parts.push(['moffitt/south/cap/'+side,x,rise+1.12,-5,.13,.09,7,0x354348,'trim']);
  parts.push(['moffitt/south/rail/'+side,x-side*.13,southDelta/2+.9,-5,.085,.09,
    Math.hypot(run,southDelta),0xb7966d,'trim',false,-slope]);
 }
 parts.push(['moffitt/south/endguard',24.3,rise+.54,stairStart,3,1.08,.09,0xa7babd,'solid',true]);
 const levelAt=feet=>Math.max(0,Math.min(4,2+Math.round((feet-base)/rise)));
 function floorAt(u,v,feet=base){
  const x=-v,z=u,localY=feet-base;
  if(z>=stairStart&&Math.abs(x-24.3)<landingWidth(z)&&localY>-.7&&localY<rise+1.5)
   return floor+southDelta*Math.min(1,(z-stairStart)/run);
  if(x>rim&&Math.abs(z-terraceDoor)<1.55)return floor+rise+eastDelta*Math.min(1,(x-rim)/eastRun);
  const car=lifts.surface(x,z,null,localY);
  if(car!==undefined)return floor+car;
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
 const bounds=[...wells,...plans.flatMap(f=>f.rooms.filter(r=>r.envelope||r.name==='Sonsini Family Terrace'))];
 const boundary=(u,v)=>bounds.some(r=>inRoom(r,u,v));
 const extendsRoom=(u,v)=>u>=0&&u<=southRun&&Math.abs(v+24.3)<3.75||
  -v>=rim&&-v<=rim+eastRun&&Math.abs(u-terraceDoor)<1.5;
 function exitLanding(X,Z,A,B){
  const x=c*(X-group.position.x)-s*(Z-group.position.z);
  const z=s*(X-group.position.x)+c*(Z-group.position.z);
  const dx=c*(A-X)-s*(B-Z),dz=s*(A-X)+c*(B-Z);
  return z>southRun-.45&&z+dz>=southRun&&Math.abs(x-24.3)<3.75||
    x>rim+eastRun-.45&&x+dx>=rim+eastRun&&Math.abs(z-terraceDoor)<1.5;
 }
 const activeFloor=(u,v,feet)=>Math.abs(v+24.3)<landingWidth(u)&&u>=stairStart&&feet-base>-.7&&feet-base<rise+1.5?plans[2]:plans[levelAt(feet)];
 const roomName=(u,v,feet=base)=>activeFloor(u,v,feet).rooms.find(r=>!r.planOnly&&inRoom(r,u,v))?.name||'Moffitt Library';
 function planAt(u,v,feet=base){
  return {id:lifts.ridingFrom(-v,u)?.id??activeFloor(u,v,feet).id,plans,liftStops:lifts.stops,obstacles,circulation,footY:feet-base,name:'Moffitt Library',x:-v,z:u,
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
  const left=westEdge;
  for(const r of rooms){
   if(!r.extension||r.kind==='hall')continue;

   if(r.x===westEdge){
    // Leave the western sightline open between acoustic timber fins.
    for(let i=1;i<r.d-.6;i+=3.2){
     add('fin',left-.95,1.86,r.z+i,1.14,3.72,.09,oak,'solid');
     add('reveal',left-.36,1.86,r.z+i,.04,3.72,.09,ink);
    }
   }
  }
  const light=(x,z)=>{
   add('housing',x,3.77,z,3.5,.18,.38,ink);
   add('strip',x,3.66,z,3.36,.04,.28,0xffedd0,'emitter');
  };
  for(const x of [-1,5.75,12.5])light(x,-27.2);
  if(id!=='3')for(const z of [-27,-22,-17,-12,-7])light(-10.1,z);
  if(id==='3'){

   const [cx,z,w]=portal;
   for(const [l,r] of [[cx+w/2,7.82],[10.82,16]])wall((l+r)/2,z,r-l,.15);
   add('lintel',cx,3.37,z,w,1.34,.15,oak);


   // Lead from the threshold to the first flight, ending before the nosing.
   add('wayfinding',2,.009,-6.9,4.18,.012,.18,oak);
   add('wayfinding',4,.009,-8.43,.18,.012,2.88,oak);

   sign('KORET GALLERY',13.45,2.6,z-.085,Math.PI,3);
   for(let i=0;i<5;i++){
    const az=-6-i*3.1;
    if(az+1.1>aisle&&az-1.1<south)continue;
    wall(16,az,.14,2.3);
    add('frame',15.88,1.65,az,.12,1.82,2.15,ink);
    add('mount',15.81,1.65,az,.04,1.68,2,0xfff5e6);
    for(let j=0;j<6;j++)add('print',15.78,1.66,az+(j-2.5)*.27,.02,.45+((i+j*3)%7)*.14,.24,[ink,oak,0x8d443b][(i+j)%3]);
   }
  }else{


  }

  for(const x of [0,11.8])for(const z of [-6,-12,-18]){
   add('housing',x,3.77,z,3.8,.18,.38,ink);
   add('strip',x,3.66,z,3.65,.04,.28,0xffedd0,'emitter');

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
 const lifts=completeBuilding({T,group,parts,seats,plans,base,body,sign,southDelta});
 return {floorAt,boundary,extendsRoom,exitLanding,contains:boundary,planAt,mapAt:planAt,roomName,
  track(u,v,y,inside){lifts.tick(-v,u,y-base,inside)},disposeLifts:lifts.dispose,
  circulation,drop:-one.y,dimensions:{depth:46.2,half:30.3,opening:-15,drop:-one.y,ceiling:3*rise}};
}

// Complete the registered plates around the retained custom flights. Cut every
// landing from the finish and soffit before the shared renderer batches them.
function completeBuilding({T,group,parts,seats,plans,base,body,sign,southDelta}){
 const stone=0xd4cec2,oak=0xc79963,ink=0x243a41;
 const put=(key,x,y,z,w,h,d,color,kind='trim',glass=false)=>{
  parts.push(['moffitt/'+key+'/'+parts.length,x,y,z,w,h,d,color,kind,glass]);
 };
 const wall=(x,y,z,w,h,d,color=stone)=>put('partition',x,y+h/2,z,w,h,d,color,'solid');
 const lifts=installLifts({T,root:group,base,plans,wall,zone(){},
  box:(...a)=>put('lift',...a),liftBanks:liftXs.map((x,i)=>({
   id:'moffitt-lift-'+i,xs:[x],z:liftZ,dir:1,levels:plans.map(p=>p.id)
  })).concat({id:'class-lift',xs:[25],z:-11,dir:1,levels:['1','2','3']})});
 lifts.bind((x,z)=>body(x,-2*rise,z,1.56,2.56,.12));
 // Remove the old temporary limits, retaining the furniture and stairs.
 for(let i=parts.length-1;i>=0;i--){
  const [key,x,y,z,w,h,,,kind]=parts[i];
  if(!key.startsWith('moffitt/')&&!key.startsWith('approach/'))continue;
  if(key==='approach/room.ceiling'||key==='approach/soffit'||
     (kind==='walk'&&Math.abs((y+h/2)/rise-Math.round((y+h/2)/rise))<.001&&!key.includes('tread'))){
   parts.splice(i,1);
   continue;
  }
  if(key.includes('/stool/')){
   const back=parts[i+1],side=Math.sign((back?.[3]??z)-z);
   seats.push({x,y:y-h/2,z,width:w,height:h,yaw:side>0?Math.PI:0});
  }
 }
 function pane(x,y,z,w,d,height=rise){
  const along=w>d;
  wall(x,y,z,w,.42,d,stone);
  put('glass',x,y+height/2,z,w,height-.84,d,0x95b9c0,'solid',true);
  wall(x,y+height-.42,z,w,.42,d,stone);
  const span=Math.max(w,d),count=Math.ceil(span/1.65);
  for(let i=0;i<=count;i++){
   const u=span*(i/count-.5);
   put('mullion',x+(along?u:0),y+height/2,z+(along?0:u),along?.065:.17,height-.8,along?.17:.065,ink);
  }
 }
 function slab(y,l,t,r,b,color,holes){
  let faces=[[l,t,r,b]];
  for(const [x,z,X,Z] of holes){
   faces=faces.flatMap(([a,c,h,k])=>{
    const u=Math.max(x,a),v=Math.min(X,h),m=Math.max(z,c),n=Math.min(Z,k);
    if(u>=v||m>=n)return [[a,c,h,k]];
    return [[a,c,h,m],[a,n,h,k],[a,m,u,n],[v,m,h,n]];
   });
  }
  for(const [a,c,h,k] of faces)if(h-a>.001&&k-c>.001)
   put('plate',(a+h)/2,y-.09,(c+k)/2,h-a,.18,k-c,color,'walk');
 }
 for(const f of plans){
  const n=+f.id,y=f.y,[l,t,r,b]=floorEdges[n-1];
  const holes=[[12.9,liftZ-2.55,18.9,liftZ]];
  if(n<3){
   const wingHoles=[[23.5,-13.55,26.5,-11]];
   if(n===2)wingHoles.push([33,-19.1,41,-16.9]);
   slab(y,21.4,-29,45.2,-2,0xb6aa98,wingHoles);
   for(const z of [-29,-2])wall(33.3,y,z,23.8,rise,.14);
   wall(45.2,y,-15.5,.14,rise,27);
   for(const x of [26,34,42])for(const z of [-25,-12,-5]){
    put('tray',x,y+3.65,z,2.8,.14,.35,ink);
    put('lineLight',x,y+3.55,z,2.7,.045,.28,0xffeed5,'emitter');
   }
   const a=plans[0].features.find(p=>p.well).well;
   if(n===2)holes.push([a.x,a.z,a.x+a.w,a.z+a.d]);
  }
  if(n===4)holes.push([22.8,-8.5,25.8,-1.5],[20.55,-1.5,28.05,0]);
  if(n===3)holes.push([23.5,-13.55,26.5,-11],[33,-16.1,41,-13.9]);
  if(n<3){
   const z=n===1?-18:-15,start=n===1?33:41,end=n===1?41:33;
   for(const side of [-1,1]){
    const v=z+side*1.1;
    put('wingGlass',37,y+rise/2,v,8,rise,.08,0x93afb7,'solid',true);
    wall(37,y+rise,v,8,1.1,.1,ink);
    for(let i=0;i<=4;i++)put('frame',33+i*2,y+rise/2,v,.07,rise,.12,ink);
   }
   wall(start,y+rise,z,.09,1.1,2.2,ink);
   wall(end,y,z,.09,rise-.42,2.2,stone);
  }
  if(n===3)holes.push([seam.west,seam.north,seam.east,seam.south]);
  for(const run of flights)if(run.from===n-1)holes.push([run.x-run.width/2,-18,run.x+run.width/2,-10]);
  slab(y,l,t,r,b,[0x879995,0xb7a990,0xc8c2b5,0x8c9293,0x78898b][n-1],holes);
  const cx=(l+r)/2,cz=(t+b)/2;
  if(n===5)slab(y+rise,l,t,r,b,stone,[]);
  if(n>=3)pane(cx,y,t,r-l,.09);
  else wall(cx,y,t,r-l,rise,.14);
  if(n===3){
   // Slatted oak service island, welcome podium and accessible counter.
   for(const [x,z,w,h] of [[-9,-17,3,.9],[7.8,-7,2.4,.8]]){
    wall(x,y,z,w,h,.8,oak);
    put('counterCap',x,y+h+.035,z,w+.14,.07,.96,stone);
    for(let j=0;j<w-.1;j+=.12)put('flute',x-w/2+j+.06,y+h/2,z+.41,.043,h,.035,0x916545);
    put('register',x+.42,y+h+.27,z,.53,.32,.08,ink);
    put('registerStem',x+.42,y+h+.12,z,.07,.16,.07,ink);
    f.furniture.push([x,z,w,.8]);
   }
   pane(l,y,(t-10)/2,.09,-10-t);
   wall(l,y,-1.6,.13,rise,3.2);
   wall(-12.35,y,0,5.7,rise,.14);
   // Do not close the surveyed high sill with an assumed 3.5 m wall.
   // Return the high vestibule to the existing centre flight.
   for(const [a,h] of [[-9.5,-1.2],[1.2,20.55],[28.05,r]])wall((a+h)/2,y,0,h-a,rise,.14);
   const sill=southDelta;
   wall(24.3,y,0,7.5,sill-.17,.16);
   for(const side of [-1,1]){
    wall(24.3+side*3.75,y+sill,-.75,.1,2.85,1.5,ink);
    wall(24.3+side*2.625,y+sill,-1.5,2.25,1.5,.1,ink);
   }
   for(let i=0;i<24;i++)put('rib',3+i*.18,y+1.68,-.1,.085,3.36,.09,oak);
  }else{
   if(n>=4)pane(l,y,cz,.09,b-t);
   else wall(l,y,cz,.12,rise,b-t);
   if(n===4){
    for(const [a,h] of [[l,20.55],[28.05,r]])pane((a+h)/2,y,b,h-a,.09);
    wall(24.3,y+2.85,b,7.5,rise-2.85,.15);
   }else if(n===5)pane(cx,y,b,r-l,.09);
   else wall(cx,y,b,r-l,rise,.15);
  }
  if(n===4){
   const a=terraceDoor-1.5,h=terraceDoor+1.5;
   pane(r,y,(t+a)/2,.09,a-t);pane(r,y,(h+b)/2,.09,b-h);
   wall(r,y+2.85,terraceDoor,.18,rise-2.85,3,ink);
   // The terrace slab lives on the permanent exterior.
   for(const z of [terraceZ-15,terraceZ+15])wall(r+4,y,z,8,1.13,.15);
   for(const [u,v] of [[terraceZ-15,a],[h,terraceZ+15]]){
    wall(r+8,y,(u+v)/2,.15,.56,v-u);
    wall(r+8,y+1.04,(u+v)/2,.19,.13,v-u);
    const count=Math.ceil((v-u)/1.5);
    for(let j=0;j<=count;j++)put('baluster',r+8,y+.8,u+(v-u)*j/count,.09,.5,.09,ink);
   }
  }else if(n===3||n===5)pane(r,y,cz,.09,b-t);
  else wall(r,y,cz,.14,rise,b-t);
  for(let x=-10;x<r;x+=8)for(let z=-5;z>t;z-=8){
   if(n===3&&x===22&&z===-5||x===14&&z===-21||x===6&&z===-13||n===3&&x<0&&z===-5||n<=3&&x===22&&z===-13)continue;
   put('lightTray',x,y+3.64,z,3.12,.14,.34,ink);
   put('lineLight',x,y+3.55,z,3,.04,.26,0xffeed5,'emitter');
  }
  for(const q of f.rooms.filter(p=>p.fit))fit(f,q);
  if(n===3)for(const x of [-11,-5,2,9])for(const z of [-33,-23])table(f,x,z,2.6);
  if(n===4)for(const x of [2.5,5,7.5]){
   wall(x,y,-1.5,2.25,.48,.65,0x4b6b6d);
   wall(x,y,-1.18,2.25,1.1,.11,0x466061);
   wall(x,y+.7,-2.65,1.35,.075,.64,oak);
   wall(x,y,-2.65,.14,.7,.14,ink);
   seats.push({x,y,z:-1.5,yaw:Math.PI,width:2.25,height:.48});
   f.furniture.push([x,-2.65,1.35,.64]);
  }
  if(n>=3)for(const x of [24,31,38])for(const z of [-30,-23,-16,-10]){
   if(n===3&&(x===24&&z>=-16||x>=31&&z===-16))continue;
   if(f.rooms.some(q=>q.fit&&x>q.x-2&&x<q.x+q.w+2&&z>q.z-2&&z<q.z+q.d+2))continue;
   table(f,x,z,n===5?1.6:3);
  }
 }
 function table(f,x,z,w){
  const y=f.y;
  wall(x,y+.7,z,w,.075,.84,oak);
  for(const side of [-1,1]){
   put('leg',x+side*(w/2-.15),y+.35,z,.07,.7,.76,ink);
   for(const dx of w>2.5?[-.75,.75]:[0]){
    const u=x+dx,v=z+side*.82;
    wall(u,y,v,.46,.45,.45,0x507378);
    put('seatBack',u,y+.69,v+side*.2,.46,.48,.055,0x436469);
    seats.push({x:u,y,z:v,width:.46,height:.45,yaw:side>0?Math.PI:0});
   }
  }
  f.furniture.push([x,z,w,.84]);
 }
 function fit(f,q){
  const {x,z,w,d,side,name}=q,y=f.y,u=x+w/2,v=z+d/2,face=v+side*d/2,back=v-side*d/2;
  const wc=q.kind==='restroom',gap=Math.min(1.65,w-.3),edge=(w-gap)/2;
  wall(u,y,back,w,rise,.09);
  for(const s of [-1,1]){
   wall(u+s*w/2,y,v,.08,rise,d);
   const a=u+s*(w-edge)/2;
   if(!wc&&edge>1)pane(a,y,face,edge,.07);
   else wall(a,y,face,edge,rise,.09);
  }
  wall(u,y+2.48,face,gap,rise-2.48,.11,ink);
  // Use only posted room names from the August sheet on entrance headers.
  if(!name.startsWith('Study booth'))sign(name,u,y+2.75,face+side*.065,side>0?0:Math.PI,Math.min(2.8,w-.12));
  if(wc){
   const k=back+side*.52;
   wall(x+.65,y,k,.5,.43,.7,0xf1eee6);
   wall(x+.65,y+.43,back+side*.16,.52,.48,.23,0xf1eee6);
   wall(x+1.26,y,k,.065,2,1.1,0xa8b0ad);
   wall(x+w-.48,y+.75,k,.76,.14,.55,0xf5f1ea);
   put('tap',x+w-.48,y+.95,back+side*.34,.06,.27,.07,ink);
   put('mirror',x+w-.48,y+1.56,back+side*.07,.78,.87,.04,0x92aeb4);
  }else if(name==='Reflection Room 151'||name==='Wellness Room 501'){
   for(const edge of [x+1.25,x+w-1.25]){
    wall(edge,y,back+side*1.25,1.5,.44,1,0x436a70);
    wall(edge,y+.44,back+side*.8,1.5,.58,.15,0x3c5557);
    seats.push({x:edge,y,z:back+side*1.25,width:1.5,height:.44,yaw:side>0?0:Math.PI});
    f.furniture.push([edge,back+side*1.25,1.5,1]);
   }
   put('weave',u,y+.012,v,w-2,.02,2.2,0xafa38a);
  }else if(w>=3.8&&d>=3){
   const cols=Math.max(1,Math.floor(w/4.5)),rows=Math.max(1,Math.floor(d/4.4));
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const a=x+(i+.5)*w/cols,c=back+side*(j+.45)*d/rows;
    if(Math.abs(a-u)<1.9&&Math.abs(c-face)<2.9){
     wall(a,y+.72,back+side*.36,Math.min(2,w-1),.075,.64,oak);
     continue;
    }
    table(f,a,c,Math.min(2.6,w/cols-.9));
   }
   wall(x+.41,y,back+side*.55,.65,.45,.85,0xb96044);
   seats.push({x:x+.41,y,z:back+side*.55,width:.65,height:.45,yaw:side>0?0:Math.PI});
  }else{
   wall(u,y+.7,back+side*.29,w-.16,.08,.5,oak);
   wall(u,y,back+side*.92,.48,.45,.46,0x567278);
   seats.push({x:u,y,z:back+side*.92,width:.48,height:.45,yaw:side>0?Math.PI:0});
  }
 }
 const patio=new T.Group(),rows=[],chairs=[];
 patio.rotation.y=Math.PI/2;patio.position.set(eastWall,0,terraceZ);group.add(patio);
 buildMoffittPress({T,group:patio,parts:rows,seats:chairs},{x:-6,z:3.8,y:rise,yaw:0,floorId:'4'});
 for(const [key,x,y,z,w,h,d,...style] of rows)parts.push([key,eastWall+z,y,terraceZ-x,d,h,w,...style]);
 for(const q of chairs)seats.push({...q,x:eastWall+q.z,z:terraceZ-q.x,yaw:q.yaw+Math.PI/2});
 return lifts;
}

import {lowerPlans} from './moffittLower.js';

// South threshold centre, metres. Negative x west, negative z north.
export const rise=4.04, entry=[0,0,2.4,0], portal=[0,-3.2,2.8,0];
export const flights=[
 {from:3,x:4,start:-10,end:-18,width:2.4},
 {from:4,x:7,start:-18,end:-10,width:2.4}
];
const building='campus-slot-29';
const room=(name,x,z,w,d,kind='room')=>({name,x,z,w,d,kind});
const cafe=[room('Passage',-9.5,-3.2,12,3.2,'hall'),room('Café seating',-15.21,-10,10.71,6.8)];
const cafeTables=[...[-14.23,-11.1].flatMap(x=>[-4.65,-7.65].map(z=>[x,z,.92,.82])),[-5.53,-6.35,.92,.82]];
// map-ref: cal-moffitt-29
// UC Berkeley Library, August 2026. Inspected 2026-12-27.
// https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf#page=3
// North study strip on p3, west study and work lounges on pp4–5. Diagram
// spans measured on a 396x306 page. At an estimated .20 m per sample,
// 28 samples give 5.6 m of study depth and 34 give a 6.8 m west bay.
// Retain the 30.37 m south edge, FSM sill and aligned stair runs. These
// are excerpts. Offsets, rotation along the facade, aisles, doors through
// open zones and table locations are inferred, not a main-entry survey.
export const northEdge=-30,westEdge=-13.5;
function expansion(n){
 const rooms=[],doors=[],tables=[];
 const bay=(name,x,z,w,d,kind='room')=>{
  const r={...room(name,x,z,w,d,kind),extension:true,estimated:true};
  rooms.push(r);
 };
 if(n===3){
  bay('Study and collaborate',-4.5,northEdge,20.5,5.6);
  bay('',-4.5,-24.4,20.5,2.4,'hall');
  doors.push([5.75,-24.4,20.5,0]);
  for(const x of [-1,5.75,12.5])tables.push([x,-27.2,3,1.25]);
 }else{
  // The open north cross-aisle connects both landings to the west bays.
  bay('',-4.5,northEdge,20.5,8,'hall');
  bay('',-6.7,northEdge,2.2,26.8,'hall');
  doors.push([-4.5,-16.6,0,26.8],[-6.7,-16.6,0,26.8]);
  if(n===4){
   bay('Collaborative study · West',westEdge,northEdge,6.8,26.8);
   for(const z of [-27,-22,-17,-12,-7])tables.push([-10.1,z,3,1.25]);
  }else{
   bay('Work lounge',westEdge,northEdge,6.8,13.2);
   bay('',westEdge,-16.8,6.8,2.4,'hall');
   bay('Quiet study · West',westEdge,-14.4,6.8,11.2);
   doors.push([-10.1,-16.8,6.8,0],[-10.1,-14.4,6.8,0]);
   for(const z of [-27.5,-23.5,-19.5,-12,-8,-5])tables.push([-11.55,z,1.6,.82]);
  }
 }
 doors.push([5.75,-22,20.5,0]);
 return {rooms,doors,tables};
}
function level(n,title,rooms,tables,desk){
 const id=String(n),features=[],doors=n===3?[entry,[-7,-3.2,4.84,0],portal]:[];
 const extra=expansion(n);
 rooms.push(...extra.rooms);doors.push(...extra.doors);tables.push(...extra.tables);
 function mark(key,kind,name,x,z,to=[]){
  features.push({building,floor:id,id:key,kind,name,x,z,to,estimated:true,planOnly:false,outdoors:kind==='exit'});
 }
 if(n===3){
  mark('south','exit','Free Speech Movement Café · South',entry[0],entry[1]);
  mark('welcome','service','Welcome lobby',0,-6);
  mark('gallery','gallery','Koret Gallery',10,-7);
 }
 for(const r of extra.rooms)if(r.name)
  mark('study-'+id+'-'+r.z,'study',r.name,r.x+r.w*.72,r.z+r.d/2);
 if(desk)mark('desk'+id,'service',desk.name,desk.x,desk.z+1);
 if(n===5)mark('quiet','study','Quiet study',0,-12);
 for(const f of flights){
  const up=f.from===n;
  if(!up&&f.from+1!==n)continue;
  const z=up?f.start:f.end,target=String(n+(up?1:-1));
  doors.push([f.x,z,f.width,0]);
  mark('stairs'+id+target,'stairs',(up?'Up':'Down')+' to F'+target,f.x,z,[target]);
  features[features.length-1].connectionId='moffitt-'+f.from+'-'+(f.from+1);
 }
 return {building,id,y:(n-3)*rise,revision:4,excerpt:true,estimated:true,trainingEligible:false,
  floorLabel:'F'+id+' · '+title,rooms,features,doors,tables,desk,
  furniture:[...(n===3?cafeTables:[]),...tables,...(desk?[[desk.x,desk.z,3,.85]]:[])],
  frame:{unit:'m',origin:'public threshold',xScale:1},
  source:'https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf#page='+id};
}
export const upperPlans=[
 // Sheet 3, north band above service. FSM remains the only registered sill.
 level(3,'FSM Café · Welcome lobby',[...cafe,room('Welcome lobby',-4.5,-22,12.5,18.8,'hall'),
  room('Koret Gallery',8,-22,8,18.8)],[],{name:'Service desk',x:-1,z:-14}),
 // Sheet 4, west collaborative band and central tables. North rooms excluded.
 level(4,'Collaborative study',[room('Collaborative study',-4.5,-22,20.5,18.8)],
  [-1,12].flatMap(x=>[-19,-14,-9].map(z=>[x,z,3,1.25])),{name:'Technology help',x:12,z:-5.2}),
 // Sheet 5, separate west work lounge and quiet study. South lounge omitted.
 level(5,'Quiet study',[room('Quiet study commons',-4.5,-22,20.5,18.8)],
  [-2,.7,10.5,13.4].flatMap(x=>[-19,-15,-11,-7].map(z=>[x,z,1.6,.82])))
];
// map-ref: cal-moffitt-29 · lower originals cal-moffitt-lower
// UC Berkeley Library, Aug 2026, reviewed 2026-12-27, moff-allfloors.pdf
// #page=1 Quiet Study, #page=2 Study and Collaborate, #page=3 Welcome Lobby.
// Translate the entire main-door frame into FSM metres, no rotation or
// lift correction. p3 (475,685) minus FSM (337,654) at .0675/.081 m/px.
// Check: west study edge u=175 projects to -10.93; the shell west edge
// is -15.19. The diagram isn't a survey. Keep the existing café geometry.
export const offset={x:9.32,z:2.51};
const shifted=p=>({...p,x:p.x+offset.x,z:p.z+offset.z});
const shiftRun=([x,z,X,Z,...rest])=>[x+offset.x,z+offset.z,X+offset.x,Z+offset.z,...rest];
// p2 main stair (644,512), p3 (578,519), both south of the paired
// elevators and open east. Connection inferred from matching wells.
// Lane order, 1.8 m clear bands, turn, approach and rise are estimates.
// This is distinct from the central p1–2 stair and classroom access.
const study=lowerPlans[1].rooms.find(r=>r.id==='f2-study-e');
export const seam={west:13.9,turn:15.7,east:19.1,right:21.4,
 north:-13.7,south:-10.1,aisle:-16.2,join:study.x+study.w+offset.x};
const {west,turn,east,right,north,south,aisle,join}=seam;
const lane=(south-north)/2;
function mainStop(up){
 const id=up?'2':'3',to=up?'3':'2',z=up?north+lane/2:south-lane/2;
 const stop={building,floor:id,id:'f'+id+'-main',kind:'stairs',x:east,z,
  name:(up?'Up to F3 · Welcome lobby':'Down to F2 · Study and Collaborate'),
  to:[to],connectionId:'moffitt-2-3',outdoors:false,estimated:true,planOnly:false,
  well:{x:west,z:north,w:east-west,d:south-north}};
 if(up)stop.flights=[{to,runs:[[east,z,turn,z,lane,rise/2,12],
  [turn,south-lane/2,east,south-lane/2,lane,rise/2,12]],
  landing:{after:1,x:west,z:north,w:turn-west,d:south-north,y:-rise/2}}];
 return stop;
}
function connect(sheet){
 const up=sheet.id==='2',start=up?join:16,stop=mainStop(up);
 const hall=(x,z,w,d)=>({...room('',x,z,w,d,'hall'),extension:true,estimated:true});
 // Keep the well out of the gallery footprint on the player's map.
 const rooms=up?sheet.rooms:sheet.rooms.flatMap(r=>r.name!=='Koret Gallery'?[r]:[
  {...r,w:west-r.x},room('',west,r.z,start-west,north-r.z,'hall'),
  room('',west,south,start-west,r.z+r.d-south,'hall')
 ]);
 return {...sheet,revision:5,
  rooms:[...rooms,hall(start,aisle,right-start,north-aisle),
   hall(east,north,right-east,south-north)],
  doors:[...sheet.doors,[start,(aisle+north)/2,0,north-aisle],
   [east,stop.z,0,lane],[(east+right)/2,north,right-east,0]],
  features:[...sheet.features.filter(p=>p.id!==stop.id),stop]};
}
function registerLower(sheet){
 const rooms=sheet.rooms.map(r=>{
  const live=(r.kind==='hall'&&r.id!=='f2-column-bay')||/^f[12]-(quiet|study)/.test(r.id);
  const q={...shifted(r),planOnly:!live};
  if(r.wallSegments)q.wallSegments=r.wallSegments.map(([x,z,...a])=>[x+offset.x,z+offset.z,...a]);
  if(sheet.id==='2'&&r.kind==='hall'&&q.x+q.w>join)q.w=join-q.x;
  return q;
 });
 const features=sheet.features.map(p=>{
  if(!p.well)return shifted(p);
  const q={...shifted(p),well:shifted(p.well),connectionId:'moffitt-1-2',planOnly:false};
  if(p.flights)q.flights=p.flights.map(f=>({...f,runs:f.runs.map(shiftRun),landing:shifted(f.landing)}));
  return q;
 });
 const stop=features.find(p=>p.well);
 return {...sheet,revision:5,planOnly:false,rooms,features,doors:[[stop.x,stop.z,0,2.1]],
  frame:{unit:'m',origin:'public threshold',xScale:1,estimated:true}};
}
const [one,two]=lowerPlans.map(registerLower);
const sourcePlans=[one,connect(two),connect(upperPlans[0]),...upperPlans.slice(1)];

// map-ref: cal-moffitt-29. UC Berkeley Library 08.2026 pp.1–5.
// Paired lift core and F3 south sill register the diagram to the OSM shell.
// Existing study excerpts retain their furniture. Bay depths and partitions
// between labelled areas are estimates. The terrace is east, not south.
export const eastWall=45.2,terraceZ=-28,terraceDoor=-15.3;
export const liftXs=[14.4,17.4],liftZ=-18.6;
export const floorEdges=[
 [-15.2,-35,21.4,-1],[-15.2,-35,21.4,-1],[-15.2,-46,45.2,0],
 [-15.2,-46,45.2,0],[-15.2,-46,45.2,0]
];
export function completePlan(source,press){
 const id=source.id,n=+id,features=source.features.filter(p=>p.id!=='f'+id+'-lifts').map(p=>({...p}));
 const rooms=source.rooms.slice(),doors=source.doors.slice(),furniture=source.furniture.slice();
 const [l,t,r,b]=floorEdges[n-1];
 function mark(key,kind,name,x,z){
  features.push({building,id:key,floor:id,kind,name,x,z,estimated:true,planOnly:false,to:[],outdoors:kind==='exit'});
 }
 for(const [i,x] of liftXs.entries()){
  mark('moffitt-lift-'+i,'lift','Elevator',x,liftZ);
  Object.assign(features.at(-1),{shaftClear:true,liftDir:1,to:['1','2','3','4','5'].filter(k=>k!==id)});
  doors.push([x,liftZ,1.56,0]);
 }
 function bay(name,x,z,w,d,kind='room',side=1){
  const q={...room(name,x,z,w,d,kind),estimated:true,fit:true,side};
  rooms.push(q);
  doors.push([x+w/2,z+(side>0?d:0),Math.min(1.65,w-.3),0]);
  if(kind==='restroom')mark('wc-'+id+'-'+x+'-'+z,kind,name,x+w/2,z+d/2);

 }
 // The classroom side is physically separate below F3. Keep the lift
 // independent of the study bank, with its own gate and two return runs.
 if(n<=3){
  for(let i=features.length-1;i>=0;i--)if(/^f[12]-(wing|wing-lift|wc-ne|wc-se)$/.test(features[i].id))features.splice(i,1);
  mark('class-lift','lift','Classroom elevator',25,-11);
  Object.assign(features.at(-1),{shaftClear:true,liftDir:1,to:['1','2','3'].filter(k=>k!==id)});
  doors.push([25,-11,1.56,0]);
  for(const [lower,start,end,z] of [[1,33,41,-18],[2,41,33,-15]]){
   if(n!==lower&&n!==lower+1)continue;
   const up=n===lower,other=String(up?n+1:n-1);
   mark('class-'+id+'-'+other,'stairs','Classroom stairs',up?start:end,z);
   Object.assign(features.at(-1),{to:[other],connectionId:'class-'+lower,wingRun:true});
   if(up)features.at(-1).flights=[{to:other,runs:[[start,z,end,z,2.2,rise,24]]}];
   doors.push([up?start:end,z,0,2.2]);
  }
  if(n<3){
   rooms.push({...room('',21.4,-29,23.8,27,'hall'),envelope:true,estimated:true});
   if(n===1){
    for(const [i,key] of ['106','102','104','103','101'].entries()){
     const q=source.rooms.find(a=>a.id==='f1-'+key);
     rooms.splice(rooms.indexOf(q),1);
     if(i<3)bay(q.name,23+i*7,-28,7,6);
     else bay(q.name,28+(i-3)*8,-9,8,6,'room',-1);
    }
   }else{
    bay('Men’s restroom',23,-27,4,4,'restroom');
    bay('Women’s restroom',28,-9,4,4,'restroom',-1);
   }
  }else mark('class-entry','service','To classrooms 101–106',25,-9);
 }
 if(n<=2){
  for(const q of source.rooms){
   if(!/^f1-(151|175|145)$|^f2-(261|265|267|27[13]|north-|south-)/.test(q.id))continue;
   rooms.splice(rooms.indexOf(q),1);
   // Leave a cross-aisle between Learning Studio and Discovery Hub.
   // The testing-centre door must open onto the aisle north of the lifts.
   const depth=q.id==='f2-265'?q.d-1.85:q.id==='f1-175'?q.d-1.8:q.d;
   bay(q.name,q.x,Math.min(q.z,-1.1-depth),q.w,depth,'room',q.id==='f1-145'||q.id==='f1-151'||q.id.startsWith('f2-south')?-1:1);
  }
  if(n===2){
   for(const key of ['f2-wc-n','f2-wc-s']){
    const p=features.find(q=>q.id===key);
    features.splice(features.indexOf(p),1);
    bay(p.name,p.x-1.75,key.endsWith('n')?-27:-7,3.5,3.2,'restroom',key.endsWith('n')?1:-1);
   }
  }
 }else{
  if(n===3){
   rooms.push(room('Main Entrance',2.5,-3.2,23.3,3.2,'hall'));
   rooms.push(room('Study and collaborate',-14,-36,28,14));
   mark('main-south','exit','Main Entrance',24.3,0);
   rooms.push(room('Main entrance stairs',22.8,-8.5,3,7,'hall'),
    room('Main entrance',20.55,-1.5,7.5,1.5,'hall'));
   doors.push([24.3,-8.5,3,0]);
   mark('welcome-counter','service','Welcome desk',7.8,-6.3);
   mark('west-counter','service','Service desk',-9,-16.3);
   doors.push([21.8,0,2.08,0],[24.3,0,2.08,0],[26.8,0,2.08,0],[9.32,-3.2,3,0]);
   bay('Public restroom',-4.42,-6.7,2.9,3.5,'restroom');
   bay('Snack Room 321',-14.6,-44,9,7);
   bay('Pan Family Lounge 325',31,-34,13,7);
   bay('Lactation Room',27,-6,3,4,'room',-1);
   for(let i=0;i<6;i++)bay('Study booth '+String.fromCharCode(65+i),30+i*2.4,-5,2.4,3,'room',-1);
   bay('Gender inclusive restroom',17,-44,8,7,'restroom');
  }else{
   if(n===4){
    rooms.push(room('Study and collaborate',21.5,-34,15,23));
    rooms.push(room('Study booths',1,-5,9,4));
    mark('east-terrace','exit','Sonsini Family Terrace',eastWall,terraceDoor);
    rooms.push(room('Sonsini Family Terrace',eastWall,terraceZ-15,8,30,'hall'));
    doors.push([eastWall,terraceDoor,0,3],[eastWall+8,terraceDoor,0,3]);
    if(press){
     mark('press','service','Café Press',eastWall+4.4,terraceZ+6);
     furniture.push([eastWall+2,terraceZ+6,3.6,7.2]);
     for(const x of [0,3.6]){
      furniture.push([eastWall+2,terraceZ-x,.9,.9]);
      for(const side of [-1,1])furniture.push([eastWall+2,terraceZ-x+side*.86,.48,.48]);
     }
    }
    bay('Gender inclusive restroom',25,-44,9,8,'restroom');
    bay('Van Houten Studio 415',-14,-45,6,8);
    bay('Mockingbird 417',-8,-45,6,8);
    for(const [i,name] of ['Quail 431','Tern 433','Warbler 435'].entries())bay(name,37,-34+i*5,5,3.3);
    for(const [i,name] of ['Kestrel 419','Hummingbird 421','Goldeneye 411','Egret 409','Condor 407'].entries())bay(name,-1+i*5,-35,4.6,3.2);
    bay('Library Instruction Room 405',-14,-3.2,8,3,'room',-1);
   }else{
    rooms.push(room('Tang Family Gallery',41,-39,4,34));
    rooms.push(room('Quiet study',22,-33,19,24));
    bay('Women’s restroom',25,-44,5,8,'restroom');
    bay('Men’s restroom',30,-44,5,8,'restroom');
    for(const [i,name] of ['Palm 517','Redwood 519','Tamarack 521'].entries())bay(name,10+i*4.5,-39,4.5,4);
    for(const [i,name] of ['Mesquite 513','Laurel 511','Juniper 509'].entries())bay(name,-6+i*5,-35,5,3.3);
    bay('Ironwood 505',14,-5,4.5,4,'room',-1);
    bay('Hemlock 503',18.5,-5,4.5,4,'room',-1);
    bay('Wellness Room 501',28,-7,9,6,'room',-1);
   }
  }
 }
 rooms.push({...room('',l,t,r-l,b-t,'hall'),envelope:true,estimated:true});
 const fitted=rooms.filter(q=>q.fit);
 return {...source,revision:8,features,rooms:[...fitted,...rooms.filter(q=>!q.fit)],doors,furniture};

}

// Export the same floor inventory used by a mounted library for map search.
// A room mount owns its furniture array and never mutates this catalog.
export const moffittPlans=sourcePlans.map(f=>completePlan(f,true));

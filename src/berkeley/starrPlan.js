// OSM 24024349 east face runs between the survey vertices at 4 and 7.
// TWBTA plan image pixels (1600x1200), main rectangle excluding site walls.
// Floor coordinates in metres: positive X north, negative Z west of the door.
const length=Math.hypot(56.8,16.4),width=Math.hypot(7.6,26);
const sheets=[[282,376,1393,888],[208,395,1243,872],[171,395,1211,875],[169,395,1211,875]];
export function registerStarr(level,u,v){
 const [l,t,r,b]=sheets[level-1];
 return [width*((b-v)/(b-t)-.323),length*(u-r)/(r-l)];
}
export const depth=length-.35,north=18.2,south=-8.54;
export const heights=[-8.35,-4.5,0,5.4],roof=9.53;
// Register on the L3 image and use the same fixed anchors on every
// floor. The plans differ in page scale, not the building's survey frame.
const xAt=v=>Math.round(registerStarr(3,1211,v)[0]*20)/20;
const zAt=u=>Math.round(registerStarr(3,u,875)[1]*20)/20;
export const liftFace=xAt(581),liftZ=[zAt(574),zAt(630)];
export const bankWest=zAt(536.4),bankEast=zAt(670);
export const eastWell=[zAt(894.4),zAt(1091.4)],westWell=[zAt(699),zAt(840)];
export const x0=xAt(664),x1=xAt(614),mid=(x0+x1)/2;
const guide='https://www.lib.berkeley.edu/sites/default/files/eal-floormap-rev20200228-1.pdf';
// TWBTA Level 2, east-wall opening at (690,501). Register its X
// against the shared core and keep a short return beside the south jamb.
// Two public study tables west of the lifts, guide p.1 item 4.
const f2=(u,v)=>registerStarr(2,u,v).map(n=>Math.round(n*20)/20);
export const groupEntry=[f2(690,501)[0],bankEast,1.3,0];
export const westStudy=[[...f2(308,677),4],[...f2(484,677),5.1]];
// Berkeley EAL visitor guide pp.1–2, 2020 revision. Opposite the lifts
// on 1, 3 and 4. Dimensions estimated from the core, fixtures inferred.
export const wc={front:-1.5,turn:-3.15,back:-6.92,z:(bankEast+bankWest)/2,span:2.35,screen:1.46};
// The L3 plan, fixed entrance and room contacts share this counter.
export const starrCounter=[-1.54,-8.55,1.26,6.82];
export function starrEntryFit(put){
 const stone=0xc5bcb0,wood=0x946239,steel=0x372f29;
 const [cx,cz,w,d]=starrCounter;
 put('lobby/front-south',-3.79,2.1,-.1,.42,4.2,.2,stone);
 put('lobby/front-north',4.79,2.1,-.1,2.42,4.2,.2,stone);
 put('info/desk',cx,.49,cz,1.12,.98,6.7,wood);
 put('info/cap',cx,1,cz,w,.08,d,0x593523);
 for(let i=0;i<33;i++)put('info/batten/'+i,-.967,.482,-11.76+i*.2,.034,.896,.046,0x764626,'trim');
 for(const z of [-10.25,-6.85]){
  put('info/stem/'+z,-1.45,1.21,z,.09,.35,.08,steel);
  put('info/display/'+z,-1.45,1.46,z,.09,.42,.64,0x26363e);
 }
}

// The street cutaway and occupied room use the same walk finish, rise
// and depth, including the final tread where the landing begins.
export function starrDeck(box,x,y,z,a,c){
   const step=c<.6;
   // buildCirculation pads Z runs by 5 mm. Butt these full-depth
   // stair blocks to the landing instead of drawing coplanar tops.
   if(step)c-=.005;
   // The entry tile joints in starrLevel span the south return too.
   // Use one continuous deck finish up to the information desk aisle.
   const foyer=y===heights[2]&&z-c/2>=-18&&x-a/2>=-4&&x+a/2<=x1;
   const wash=x<wc.front&&z>wc.z-4&&z<wc.z+4;
   box(x,y-.092,z,a,.184,c,step?0xb5b1aa:wash?0xb6ada1:foyer?0xd7cfbc:(x>6||x< -1.5)?0xb68a60:0xd7cfbc,'walk','deck');
}
const levels=['1','2','3','4'];
function sheet(id,i){
 const rooms=[],doors=[],features=[],furniture=[];
 // Berkeley EAL public guide pp.1–2. Retain the registered desk positions.
 const studyTables=[],carrels=[],studySeats=[];
 const add=(a,b,c,d,name='',kind='hall')=>rooms.push({x:a,z:c,w:b-a,d:d-c,kind,name});
 const mark=(key,kind,name,x,z,to=[],extra={})=>features.push({
  id:key,building:'campus-slot-11',floor:id,kind,name,x,z,to,estimated:true,...extra});
 const door=(...d)=>doors.push(d);
 // Slabs never bridge a stair or lift shaft. A continuous side aisle on
 // each side of the spine connects both landings with the elevator lobby.
 const end=i===2?0:-4.1;
 add(-1.5,x0,bankWest,bankEast,'Elevator lobby');
 add(-1.5,x0,bankEast,-18,i===0?'Study area':'');
 // Level 3 Information stands within the open lobby. Its south
 // return shares the slab, with clear passage at both desk ends.
 add(i===2?-4:-1.5,x0,-18,end,i===2?'East lobby':'');
 for(const z of [bankEast,-18])door(.825,z,4.65,0);
 add(x1,liftFace,bankWest,-18);
 if(i!==2)add(x1,liftFace,-18,end);
 else {
  add(6,8.7,-8,-4.1);add(6,north,-18,-8,'Reading room');
  door(7.35,-8,2.7,0);door(6,-5.45,0,2.7);door(0,0,2.4,0);
  mark('east','exit','East entrance · Level 3',0,0,[],{outdoors:true});
  mark('info','service','Information',-.24,-8.55);
  furniture.push([...starrCounter],...[9.06,14.94].flatMap(x=>[-10.94,-15.04].map(z=>[x,z,2.5,1.16])));
 }
 const bridge=(a,b)=>{
  add(x0,x1,a,b);
  door(x0,(a+b)/2,0,b-a);
  if(i!==2||b<=-18)door(x1,(a+b)/2,0,b-a);
 };
 if(i<2)bridge(bankWest,-18);
 else {bridge(bankWest,westWell[0]);bridge(westWell[1],-18)}
 bridge(-6.8,end);
 door(6.925,-18,1.85,0);
 // L2 east recess below the entrance bridge. Keep the fixed glass
 // distinct from the visitor exit marked on the library guide.
 if(i===1){
  add(-3.58,3.58,-4.1,0);
  door(0,-4.1,7.16,0);
 }
 if(i===0){
  // Visitor guide p1 and TWBTA lower-level sheet. Extend only into the
  // open collection north of the study aisle, east of the staff core.
  add(liftFace,north,bankEast,end);
  door(liftFace,-20,0,2.6);
  studyTables.push([.75,-24,1.16,5.2]);
 }
 if(i>0){
  add(i===2?-4:south,-1.5,bankEast,i===2?-18:-4.1,i===2?'Ready reference':i===1?'DS – PL':'Study area');
  door(-1.5,-20.1,0,2.5);
  if(i!==2)door(-1.5,-6,0,2.5);
  const start=i===3?-24.6:bankEast;
  add(liftFace,north,start,i===2?-18:-4.1,i===2?'Special collections · public aisle':i===1?'Folios':'Study area');
  door(liftFace,-20,0,2.6);
  if(i===2)door(11.5,-18,3,0);
  else door(liftFace,-6,0,2.5);
  add(south,i===2?7.85:north,-depth,bankWest,i===1?'HN – PL · West':i===3?'West stacks':'A – D');
  door(3.18,bankWest,9.35,0);
  if(i===1){
   for(const [x,z,len] of westStudy)studyTables.push([x,z,1.16,len]);
   const [[x,a],[,b]]=westStudy;
   mark('starr-west-study','service','West study area',x,(a+b)/2);
  }else for(const z of [-41,-47,-53])studyTables.push([3,z,1.16,3.1]);
  for(const s of i===2?[-1]:[-1,1])for(let k=0;k<8;k++)furniture.push([s<0?-4.8:13.5,-40.2-k*2.31,5.55,.54]);
  if(i===3){
   for(const z of [-9.8,-15.1,-20.4,-25.7])studyTables.push([-5.22,z,1.16,3.45]);
   for(const z of [-10,-12,-14,-16,-18,-20,-22])furniture.push([13.15,z,5.84,.55]);
  }
  if(i===2){
   for(const z of [-22.2,-24.3,-26.4,-28.5])furniture.push([13.5,z,5.6,.54]);
   door(-2.75,-18,2.5,0);
  }
  if(i===1){
   for(let k=0;k<9;k++)for(const x of [-4.8,13.4])furniture.push([x,-8.6-2.4*k,5.36,.54]);
   studyTables.push([15.26,-34.5,1.16,3.3]);
   // North carrels previously existed only as collision boxes.
   for(const z of [-12,-19,-26])carrels.push([17.6,z,.76,2.24]);
   mark('starr-study','service','Study area',16.9,-13.4);
   add(11,north,bankWest,bankEast,'Group study room');
   door(...groupEntry);
   mark('starr-group','service','Group study room',groupEntry[0],bankEast-.95);
  }
 }
 for(const [j,z] of liftZ.entries()){
  door(liftFace,z,0,1.56);
  mark('starr-lift-'+j,'lift','Elevator '+(j+1),liftFace,z,levels.filter(k=>k!==id),
   {shaftClear:true,liftAxis:'x',liftDir:-1});
 }
 if(i!==1){
  const {front,turn,back,z,span,screen}=wc;
  add(turn,front,bankWest,bankEast);
  door(front,z,0,span);
  for(const s of [-1,1]){
   const edge=s<0?bankWest:bankEast;
   add(back,turn,Math.min(z,edge),Math.max(z,edge),'Restroom');
   door(turn,(edge+z+s*screen)/2,0,Math.abs(edge-z)-screen);
   furniture.push([turn-.88,z+s*.32,1.18,.5],[back+.51,z+s*1.05,.82,.48]);
  }
  mark('starr-wc','restroom','Restrooms',(front+turn)/2,z);
 }
 for(let k=0;k<3;k++){
  const [a,b]=k===2?[...westWell].reverse():eastWell;
  const sign=Math.sign(b-a),key='starr-flight-'+k;
  if(i===k){
   add(x0,x1,Math.min(a,b),Math.max(a,b),'','stairs');
   mark(key,'stairs','Up to Level '+(k+2),mid,a-sign*.78,[levels[k+1]],
    {flights:[{to:levels[k+1],runs:[[mid,a,mid,b,x1-x0,heights[k+1]-heights[k],Math.ceil((heights[k+1]-heights[k])/.17)]]}]});
   door(mid,a,x1-x0,0);
  }
  if(i===k+1){
   mark(key,'stairs','Down to Level '+(k+1),mid,b+sign*.78,[levels[k]]);
   door(mid,b,x1-x0,0);
  }
 }
 // Keep the L3 reading-room set and information counter separate.
 furniture.push(...studyTables,...carrels);
 for(const [x,z] of studyTables)for(const side of [-1,1])for(const offset of [-.75,.75])
  studySeats.push({x:x+.91*side,z:z+offset,side});
 for(const [x,z] of carrels)studySeats.push({x:x-.74,z:z+.48,side:-1});
 for(const chair of studySeats)furniture.push([chair.x,chair.z,.47,.48]);
 return {id,building:'campus-slot-11',revision:11,studyTables,studySeats,carrels,y:heights[i],floorLabel:'Level '+id,
  rooms,doors,features,furniture,estimated:true,excerpt:true,trainingEligible:false,
  source:guide+'#page='+(i<2?1:2),frame:{unit:'m',origin:'public threshold',xScale:1},
  links:levels.filter(k=>k!==id)};
}
export const starrPlans=levels.map(sheet);

 // Bounds follow the two south window groups visible in TWBTA's
 // evening elevation. Retain the centre service core and private offices.
 // [floor index, along X, plane, start, end, sill, head] in plan metres.
export const reveals=[
  [1,true,0,-3.58,3.58,-4.41,-.62],
  [2,false,south,-47.25,-38.35,1.94,4.95],
  [3,false,south,-47.25,-38.35,5.87,9.24],
  [3,false,south,-30.75,-11.85,5.87,9.24],
  [2,false,north,-24.6,-8.33,.59,3.78],
  [3,false,north,-24.6,-8.33,5.87,9.24],
  [3,true,-depth,.4,9.3,5.87,9.24],
  [3,true,-4.1,-.6,10.15,5.87,9.24]
 ];
 // Build perimeter runs from shared edges. Adjacent public rectangles
 // remain open. Wells, shafts and the retained L3 facade have separate trim.
export function starrPerimeter(f,i,wall,box,walnut){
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
   // Continuous sides of the service core, including shared stack walls.
   if(i!==1&&alongX&&(eq(p,bankWest)||eq(p,bankEast)))skip(wc.back,wc.front);
   if(!alongX&&eq(p,liftFace))for(const z of liftZ)skip(z-1.5,z+1.5);
   if(i===2){
    if(alongX&&eq(p,0))skip(-4,6);
    if(!alongX&&eq(p,-4))skip(-18,0);
    if(!alongX&&eq(p,6))skip(-4.1,0);
    if(!alongX&&eq(p,8.7))skip(-8,-4.1);
    if(alongX&&eq(p,-4.1))skip(6,8.7);
    if(alongX&&eq(p,-8))skip(8.7,north);
   }
   for(const [floor,horizontal,plane,a,b] of reveals)
    if(i===floor&&horizontal===alongX&&eq(p,plane))skip(a,b);
   for(const [l,r] of runs){
    if(r-l<.003)continue;
    const m=(l+r)/2,a=alongX?r-l:.15,d=alongX?.15:r-l;
    wall(alongX?m:p,y,alongX?p:m,a,h,d);
    box(alongX?m:p,y+.135,alongX?p:m,alongX?a:.194,.27,alongX?.194:d,walnut);
   }
  }
 }

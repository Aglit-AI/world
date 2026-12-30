import {t} from '../../../i18n.js';
// Map reference mlk-upper-sproul. UC Berkeley, undated, p1, F2 and F3.
// https://ctml.berkeley.edu/sites/default/files/pauley_navigation_map.pdf
// The north and south ends of the east face register to unionRim's 60 m edge.
// The bookstore notch and west bridge constrain orientation. The diagram is
// schematic. Widths, rise, positions within the lobby and stair runs are estimates.
// +x along the facade toward Bancroft, +z west from the Upper Sproul sill.
export const unionDoor=40.775;
export const layout={half:9,depth:30,rise:4.5,shaft:5,start:3,mid:7.5,restart:9.5,end:14};
const {half:H,depth:D,rise,shaft:S,start:A,end:E}=layout;
const source='https://ctml.berkeley.edu/sites/default/files/pauley_navigation_map.pdf';
const common={building:'mlk-lobby',revision:5,estimated:true,source};
const run={id:'sproul-stair',kind:'stairs',x:S,z:A,w:H-S,d:E-A};
const hall=(id,name,x,z,w,d)=>({id,name,x,z,w,d,kind:'hall'});
const feature=(id,name,kind,x,z,to=[])=>({id,name,kind,x,z,to,estimated:true});
// F2 diagram (696 x 900): two orange strips at columns 244–302,
// rows 422–445 and 456–472. Allow the lobby wall to bound the nearer
// strip. The gap between them leads east to the passage behind coffee.
// No survey of doors, partitions or fixture count. These are estimates.
export const bank={start:8,near:10.6,far:23.4,north:-19.4,left:-14.4,right:-12,opening:1.6};
const {start,near,far,north,left,right,opening}=bank;
export const washrooms=[
  {id:'wc-north',x:north,w:left-north,wall:left,door:12.6,side:-1},
  {id:'wc-south',x:right,w:-H-right,wall:right,door:14.4,side:1}
];
export const unionPlans=[
  // F2: the campus living room is west of the desk, coffee north of entry.
  {...common,id:'2',y:0,rooms:[
    hall('entry','Upper Sproul lobby',-H,0,2*H,A),
    hall('desk','Information Desk',-H,A,H+S,E-A),
    hall('living','Campus Living Room',-H,E,H+S,D-E),run,
    hall('turn','',left,start,-H-left,near-start),
    hall('passage','',left,near,right-left,far-near),
    ...washrooms.map(({id,x,w})=>({id,kind:'restroom',estimated:true,
      get name(){return t('floor.wc','Restroom')},x,z:near,w,d:far-near}))],
    doors:[[0,0,2.4,0],[0,A,4,0],[0,E,4,0],[7,A,4,0],
      [-H,(start+near)/2,0,near-start],[left+(right-left)/2,near,right-left,0],
      ...washrooms.map(r=>[r.wall,r.door,0,opening])],
    furniture:[],features:[{...feature('east','Upper Sproul','exit',0,0),outdoors:true,publicEntry:true},
      feature('goldies','Goldie’s','service',-5.35,6),
      {...feature('up','Kerr Lobby','stairs',7,A,['3']),connectionId:run.id},
      ...washrooms.map(r=>feature(r.id,'','restroom',r.wall+r.side*1.25,r.door))]},
  // F3: the public landing only. Ballroom and terrace are outside this fit.
  {...common,id:'3',y:rise,rooms:[hall('kerr','Kerr Lobby',-H,E,2*H,D-E),run],
    doors:[[7,E,4,0]],furniture:[],features:[
      {...feature('down','Upper Sproul lobby','stairs',7,E,['2']),connectionId:run.id}]}
];

// UC Berkeley Creative Lab monitor guide, page 2, uploaded 2023.
// https://creativelab.berkeley.edu/wp-content/uploads/2023/02/Monitors-Map-MLK-Eshleman.pdf
// Partial west dining floor. Stair unfolded along the west approach.
// Rise, furniture, partitions and stall dimensions estimated. The east
// program, store, lifts and Creative Lab are outside this public excerpt.
export const dining={drop:4.2,near:15,far:50,north:-25,south:8,top:33,foot:43,half:1.85};
const {drop,near:inner,far:outer,north:n,south:s,top,foot,half:r}=dining;
// F1/F2 reference p2. West dining edge, vendor island and WC bank
// register the schematic, with the stair unfolded to the existing throat.
// https://life.berkeley.edu/discovering-the-eateries/ (17 Oct 2023)
// https://studentunion.berkeley.edu/get-involved/free-programs/
// https://life.berkeley.edu/your-asuc-student-union/ (28 Oct 2025)
// Game Zone beside dining. Fixture positions and quantity estimated.
// One shared area in plan metres, not an extra partitioned room.
export const games={tables:[-19,-13],depth:36.8,pad:-22,cabinet:41,board:-16,
  contains:(v,d)=>v>=-24&&v<=-10&&d>=32&&d<=47};
// The ODAC listing counts six floors. Do not infer lift stops or doors.
// https://odac.berkeley.edu/wayfinding/campus-buildings/martin-luther-king-jr-student-union
// Creative Lab p1 B North/B South and garage, F1 Lower Sproul portals,
// p2 F2 Eshleman link and store interface are not connected in this fit.
// No upper offices, Kerr to ballroom or through-store circulation asserted.
const descent={id:'plaza-flight',kind:'stairs',x:-r,z:top,w:2*r,d:foot-top};
const main=unionPlans[0];
main.rooms.push(hall('west','West landing',-r,D,2*r,top-D),descent);
main.doors.push([0,D,2*r,0],[0,top,2*r,0]);
main.features.push({...feature('plaza-flight','Dining hall','stairs',0,top-.8,['1']),connectionId:descent.id});
const lower={...common,id:'1',y:-drop,excerpt:true,trainingEligible:false,
 source:'https://creativelab.berkeley.edu/wp-content/uploads/2023/02/Monitors-Map-MLK-Eshleman.pdf#page=2',
 rooms:[{...hall('north-dining','Dining & games',n,inner,-9-n,outer-inner),labelAt:[-16.5,23]},
 hall('lower-passage','',-9,24,9-r,outer-24),
 hall('lower-turn','',-9,inner,1.5,24-inner),
 {id:'lower-wc',name:'Restrooms',kind:'restroom',estimated:true,x:-7.5,z:inner,w:7.5-r,d:24-inner},
 hall('central','Food vendors',-r,inner,2*r,D-inner),descent,
 hall('west','Dining hall',-r,foot,2*r,outer-foot),
 hall('south-dining','South dining',r,inner,s-r,outer-inner)],
 doors:[[0,foot,2*r,0],[-9,34,0,32],[-8.25,24,1.5,0],[-4.7,24,1.7,0],
   [-r,27,0,6],[r,22.5,0,15],[-r,46.5,0,6],[r,46.5,0,6]],
 furniture:[],features:[feature('lower-wc','Restrooms','restroom',-4.7,22.8),
   {...feature('plaza-flight','Campus Living Room','stairs',0,foot+.8,['2']),connectionId:descent.id},
   feature('game-zone','Game Zone','activity',-11,41.8),
   feature('table-tennis','Table tennis','activity',games.tables[1]+1.6,games.depth),
   feature('dance','Dance machine','activity',games.pad,games.cabinet-1.8),
   feature('board-games','Board games','activity',games.board+1.95,45)]};
unionPlans.push(lower);

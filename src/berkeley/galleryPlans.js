// Public excerpts, in metres from the actual in-game threshold. +z is
// inward, +x is left when entering. Both plans look back toward the door.
// Only the level and exhibit relationships are sourced. Shell, display and
// aisle dimensions are estimates. These are game maps, not visitor directions.
const louvre='https://api-www.louvre.fr/sites/default/files/2026-03/2026_Plan_confort.pdf#page=2';
// map-ref: nmnh-deep-time-f1
// Smithsonian NMNH visitor map 2026-05-05 p1 diagram, p2 directory,
// inspected 2026-12-27. Floor 1 only. South Mall sill (0,0), north +z,
// east -x (sheet rotated 180 degrees). Rotunda to Fossils is documented.
// No scale. Metres, one opening and shortened gallery are artist estimates.
// https://naturalhistory2.si.edu/vt3/NMNH/DT/scene-01.xml returns to Rotunda South.
const smithsonian='https://naturalhistory.si.edu/sites/default/files/media/file/260505-natural-history-museum-map-digital.pdf#page=1';
export const galleryFit={
  denon:{h:10,r:12.5,lead:3,opening:7.35,ceiling:10.8},
  'deep-time':{h:12,r:9,lead:.72,entryWidth:2.4,opening:0,ceiling:10}
};
// portal measures to the jamb axes. Only the space between the inner
// faces is walkable. Never imply an opening at the far end of this bay.
export const hall={center:24.6,end:37.2,portal:2.5,jamb:.34};
// F1, Smithsonian sheet p1 above. FossiLab is farther north, outside
// this excerpt. Tour 16 and 22 link both ways. The bay, proportions,
// aisle and single cut north are inferred, not surveyed partitions.
// https://naturalhistory2.si.edu/vt3/NMNH/DT/scene-22.xml
const ice=hall.ice={w:14,d:9,gate:3.5,baseW:7,baseD:2.4,
  title:'Ice Age mastodon',label:'American mastodon'};
// NMNH F1, central entrance from the Rotunda. Compressed first bay only.
// https://naturalhistory.si.edu/visit/accessibility/audio-and-visual-description/sant-ocean-hall-visual-description-highlights-tour
// Tower centres, boundary and case arc are estimates in the same room frame.
export const ocean=hall.ocean={width:16,depth:9,gate:4,towers:[-6,-2.6,2.6,6],
  cases:[[-.24,4.48],[0,5.68],[.24,6.88]],title:'Sant Ocean Hall'};
export const paintings={inv779:-12.28,inv142:12.29};
export const deskZ=3.13;
// Artist's local deck rim, shared with the feeding mount only.
export const feedingRim=[[-.65,-1.43],[-.65,.491],[.426,1.61],[1.235,2.159],
  [4.678,2.159],[6.32,.716],[6.32,-1.193],[5.27,-2.152],[.478,-2.152]];
const xs=feedingRim.map(([x])=>x);
const west=Math.min(...xs)-.065,east=Math.max(...xs)+.075;
const deckGuard=[hall.center+(west+east)/2,0,east-west,4.6];
// Keep the former tail envelope for overhead contact only.
export const tailGuard=[hall.center-3.43,0,5.74,2.95,0,2.45,4.62];
export const guards={
  denon:[[0,12,10.75,1.1]],
  'deep-time':[[0,0,4.8,7],deckGuard]
};
for(let i=-5;i<=5;i++){
  const front=-12.4+2.72*Math.sqrt(1-(i*.62/3.64)**2);
  guards.denon.push([i*.62,(-12.5+front)/2,.65,front+12.68]);
}
const room=(name,x,z,w,d,kind='hall',key)=>({name,x,z,w,d,kind,key});
function make(building,source,reference){
  const {h,r,lead,opening}=galleryFit[building],denon=building==='denon';
  const floorLabel=denon?'Level 1':'1 · First Floor';
  const width=galleryFit[building].entryWidth??2.4;
  const floorKey=denon?'art.denonLevel':'art.nmnhLevel';
  const rooms=[denon?room('',-1.2,0,2.4,lead):
    room('National Mall entrance and exit',-width/2,0,width,lead,'passage','art.mallReturn'),
    room(denon?'Room 711 · Salle des États':'Rotunda',opening-h,lead,2*h,2*r,'room',
      denon?'art.denonRoom':'art.rotunda')];
  const furniture=guards[building].map(([x,z,w,d])=>[opening-x,lead+r-z,w,d]);
  const doors=[[0,0,width,0],[0,lead,width,0]];
  // The first segment is the installed threshold and the second is
  // the inside face of its passage. They share one visitor-facing label.
  // Denon's court approach is compressed and does not establish a public
  // exterior door to the real room. Do not link it to another Louvre floor.
  const features=[{id:building+'-entry',kind:'exit',key:denon?'art.denonReturn':'art.mallReturn',
    name:denon?'Court exit · Game shortcut':'National Mall entrance and exit',
    x:0,z:0,outdoors:true,to:[],estimated:true,gameOnly:denon}];
  const pin=(id,key,name,x,z,kind='art')=>features.push({id,key,name,kind,
    x:opening-x,z:lead+r-z,estimated:true});
  if(denon){
    // Attach to the faces of the paintings rather than their rails.
    pin('inv779','art.inv779.name','Mona Lisa',0,paintings.inv779);
    pin('inv142','art.inv142.name','The Wedding Feast at Cana',0,paintings.inv142);
    for(const s of [-1,1])for(const v of [-12.12,-4.1,4.1,12.12])furniture.push([opening-s*9.77,lead+r-v,.53,.8]);
  }else{
    rooms.push(room('Fossils Hall · Deep Time',-hall.end,lead,hall.end-h,r*2,'room','art.deepHall'));
    doors.push([-h,lead+r,0,hall.portal*2-hall.jamb]);
    const north=lead+2*r,cx=-hall.center,cz=north+ice.d/2;
    const {width:ow,depth:od,gate}=ocean;
    rooms.push({...room(ocean.title,-ow/2,north,ow,od,'hall','art.nmnhOcean'),id:'nmnh-ocean',
      wallSegments:[[0,north+od,ow,.2,10],
        ...[-1,1].map(sign=>[sign*ow/2,north+od/2,.2,od,10])]});
    doors.push([0,north,gate,0]);
    for(const u of ocean.towers)furniture.push([-u,north+1.55,1.04,1.1]);
    for(const [u,d] of ocean.cases)furniture.push([-u,north+d,1.42,1.2]);
    for(const sign of [-1,1])furniture.push([sign*(ow/2-.3),north+5.52,.6,5.6]);
    pin('nmnh-biodiversity','art.nmnhBiodiversity','Ocean biodiversity',-1.82,-r-5.68,'specimen');
    rooms.push({...room(ice.title,cx-ice.w/2,north,ice.w,ice.d),id:'nmnh-ice',
      wallSegments:[
        [cx,north+ice.d,ice.w,.2,10],
        ...[-1,1].map(s=>[cx+s*ice.w/2,cz,.2,ice.d,10])
      ]});
    doors.push([cx,north,ice.gate,0]);
    furniture.push([cx,cz,ice.baseW,ice.baseD]);
    pin('nmnh-mastodon',undefined,ice.label,hall.center,-r-ice.d/2,'specimen');
    // Rotunda.js places the hind feet on either side of -1.50, the
    // desk at the front. Keep the two marks on their own visible parts.
    pin('nmnh-henry','art.henry','Henry · African bush elephant',0,-1.5,'specimen');
    pin('nmnh-info','art.nmnhDesk','Visitor information desk',0,deskZ,'service');
    // DeepTime.js, feeding pose only. The labels on the rail are just
    // 1.60 m apart. Pin the rex spine and Hatcher's skull on the mount
    // so the full-map hit areas remain distinct. Never move the fossils.
    pin('usnm555000','museum.rex','The Nation’s T. rex',hall.center+.86,.08,'specimen');
    pin('usnm500000','art.hatcherMap','Hatcher · Triceratops',hall.center+5.524,-.476,'specimen');
    for(const s of [-1,1])for(const x of [-8,8,hall.center-8,hall.center+8])furniture.push([-x,lead+r-6.76*s,1.08,1.08]);
  }
  return {building,revision:denon?2:7,id:'1',floorLabel,floorKey,y:0,rooms,doors,features,furniture,links:[],
    frame:{origin:'public threshold',unit:'m'},source,sources:[source,reference],
    estimated:true,partial:true,trainingEligible:false,excerpt:true};
}
import {campusGalleryPlans} from './campusGalleryPlans.js';
export const galleryPlans=[
  ...campusGalleryPlans,
  make('denon',louvre,'https://www.louvre.fr/en/explore/the-palace/from-the-mona-lisa-to-the-wedding-feast-at-cana'),
  make('deep-time',smithsonian,'https://naturalhistory.si.edu/exhibits/african-bush-elephant')
];

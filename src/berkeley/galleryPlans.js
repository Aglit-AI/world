// Public excerpts, in metres from the actual in-game threshold. +z is
// inward, +x is left when entering. Both plans look back toward the door.
// Only the level and exhibit relationships are sourced. Shell, display and
// aisle dimensions are estimates. These are game maps, not visitor directions.
const louvre='https://api-www.louvre.fr/sites/default/files/2026-03/2026_Plan_confort.pdf#page=2';
const smithsonian='https://naturalhistory.si.edu/sites/default/files/media/file/260505-natural-history-museum-map-digital.pdf#page=1';
export const galleryFit={
  denon:{h:10,r:12.5,lead:3,opening:7.35,ceiling:10.8},
  'deep-time':{h:12,r:9,lead:.72,opening:0,ceiling:10}
};
export const hall={center:24.6,end:37.2,portal:2.5};
export const guards={
  denon:[[0,12,10.75,1.1]],
  'deep-time':[[0,0,4.8,7],[hall.center+2.84,0,7.11,4.6],[hall.center-3.43,0,5.74,2.95]]
};
for(let i=-5;i<=5;i++){
  const front=-12.4+2.72*Math.sqrt(1-(i*.62/3.64)**2);
  guards.denon.push([i*.62,(-12.5+front)/2,.65,front+12.68]);
}
const room=(name,x,z,w,d,kind='hall',key)=>({name,x,z,w,d,kind,key});
function make(building,source,reference){
  const {h,r,lead,opening}=galleryFit[building],denon=building==='denon';
  const rooms=[room('',-1.2,0,2.4,lead),room(denon?'Salle des États · 711':'Rotunda',opening-h,lead,2*h,2*r,'room',denon?null:'art.rotunda')];
  const furniture=guards[building].map(([x,z,w,d])=>[opening-x,lead+r-z,w,d]);
  const doors=[[0,0,2.4,0],[0,lead,2.4,0]];
  const features=[{id:building+'-entry',kind:'exit',name:'',x:0,z:0,outdoors:true}];
  const pin=(id,key,name,x,z,kind='art')=>features.push({id,key,name,kind,x:opening-x,z:lead+r-z,estimated:true});
  if(denon){
    pin('inv779','art.inv779.name','Mona Lisa',0,-11.47);
    pin('inv142','art.inv142.name','The Wedding Feast at Cana',0,11.55);
    for(const s of [-1,1])for(const v of [-12.12,-4.1,4.1,12.12])furniture.push([opening-s*9.77,lead+r-v,.53,.8]);
  }else{
    rooms.push(room('Hall of Fossils · Deep Time',-hall.end,lead,hall.end-h,r*2,'room','art.deepHall'));
    doors.push([-h,lead+r,0,hall.portal*2]);
    pin('nmnh-henry','art.henry','Henry · African bush elephant',0,0,'specimen');
    pin('nmnh-info',null,'',0,3.15,'service');
    pin('usnm555000','museum.rex','The Nation’s T. rex',hall.center-2.2,0,'specimen');
    pin('usnm500000',null,'Hatcher',hall.center+3.8,0,'specimen');
    for(const s of [-1,1])for(const x of [-8,8,hall.center-8,hall.center+8])furniture.push([-x,lead+r-6.76*s,1.08,1.08]);
  }
  return {building,revision:denon?1:2,id:'1',y:0,rooms,doors,features,furniture,links:[],
    frame:{origin:'public threshold',unit:'m'},source,sources:[source,reference],
    estimated:true,trainingEligible:false,excerpt:true};
}
import {campusGalleryPlans} from './campusGalleryPlans.js';
export const galleryPlans=[
  ...campusGalleryPlans,
  make('denon',louvre,'https://www.louvre.fr/en/explore/the-palace/from-the-mona-lisa-to-the-wedding-feast-at-cana'),
  make('deep-time',smithsonian,'https://naturalhistory.si.edu/exhibits/african-bush-elephant')
];

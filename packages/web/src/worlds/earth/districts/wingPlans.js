import {starrPlans} from './starrPlan.js';
import {moffittPlans} from './moffittPlans.js';
import {galleryPlan} from './bancroftGalleryShell.js';
// Local X points right when looking out of each library. Interior Z is negative.
// Only the modeled public area is mapped, never the whole survey rectangle.
const room=(name,x,z,w,d,kind='room')=>({name,x,z,w,d,kind});
const mark=(id,kind,name,x,z,to=[])=>({id,kind,name,x,z,to,estimated:true,planOnly:false,outdoors:kind==='exit'});
function floor(slot,id,y,rooms,doors,features,furniture=[]){
 const building='campus-slot-'+slot;
 return {building,id,y,revision:1,estimated:true,trainingEligible:false,rooms,doors,furniture,
  features:features.map(p=>({...p,building,floor:id})),frame:{unit:'m',origin:'public threshold',xScale:1}};
}
const door=[0,0,2.4,0];
export const wingPlans={
 // map-ref: cal-moffitt-29
 // UC Berkeley Library, August 2026, inspected 2026-12-27.
 // https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf
 // pp 1–2: testing and maker spaces, projected from paired lifts. Plan only.
 // p 3: welcome lobby south of service, Koret east. Retain the FSM threshold.
 // pp 4–5: collaboration and technology help, then quiet central study.
 // Local metres along the 30.37 m south edge, west -x, north -z. The main
 // door offset, interior dimensions, stair axes and 4.04 m rise are estimates.
 29:moffittPlans,
 // map-ref: cal-bancroft-22-f2
 // UC Berkeley Library, Doe Library and Annex, Floor 2, p.1 (undated
 // edition, inspected 2026-12-27). East entrance, Koret hall and Exhibit
 // Gallery north of the roundel. The desk and case style follow Library
 // photos bancroft-00906_web and 2redesign-bancgallery-5448.
 // Metres from east sill, +X north, -Z west. Approx. 14 px/m on the
 // 2050 px sheet near (0,-5.05). Approach compressed to fit the host.
 // Bay dimensions, lined opening and furniture positions are estimates.
 22:[koretGallery({...floor(22,'2',0,[room('Koret Entry Hall',-1.95,-9.06,5.95,9.06,'hall'),room('',-3.38,-6.54,1.43,2.98,'hall')],
  [door,[-1.95,-5.05,0,2.98]],[mark('east','exit','East entrance',0,0),mark('koret','service','Koret desk',-2.77,-5.05)],
  [[-1.52,-2.16,.94,.95],[-1.52,-7.94,.94,.95],[-3.95,-5.05,.92,1.72],
   [6.65,-12.1,1.04,2.38],[9.9,-11.6,.92,2.12]]),
  revision:2,excerpt:true,floorLabel:'F2 · Koret and Bancroft Gallery',source:'https://www.lib.berkeley.edu/sites/default/files/doe_2.pdf#page=1'}),
  {...floor(22,'3',5.4,[room('Heller Reading Room',13,-24,12.4,10.5,'hall'),
    room('Reference Room',13,-13.5,6.6,7,'hall'),room('Reading aisle',19.6,-13.5,5.8,7,'hall'),
    // UC Berkeley doe_3.pdf and guides.lib.berkeley.edu/history/general/bancroft.
    // Fitted public excerpt. Seminar location and all dimensions inferred.
    room('Seminar room',2,-13.5,6,6.8,'hall'),
    room('Cross hall',8,-9.4,5,2.7,'hall'),
    room('Restroom 1',8,-13.5,2.5,4.1,'hall'),
    room('Restroom 2',10.5,-13.5,2.5,4.1,'hall'),
    room('Landing',21.1,-6.5,4.3,2.3,'hall')],[[13,-8.05,0,1.9],[8,-8.05,0,1.9],[9.25,-9.4,1.3,0],[11.75,-9.4,1.3,0],[23.25,-6.5,4.3,0],[18.55,-13.5,2.1,0],[19.6,-8.75,0,4.5],[22.5,-13.5,5.8,0]],
    [mark('reference','service','Reference desk',17,-9.8),mark('heller-down','stairs','Stairs',21.1,-5.35,['2'])],
    [[5,-10.45,2.8,1.1],[17,-9.8,2.75,.96],[22,-11,1.44,5.6],[22,-19,1.44,5.6]]),
   revision:3,floorLabel:'F3 · Heller and seminar room (estimated)',excerpt:true,coverageTier:3,
   source:'https://www.lib.berkeley.edu/sites/default/files/doe_3.pdf#page=1'}],
 11:starrPlans
};

function koretGallery(base){
 const plan=galleryPlan(base);
 // Report the clear span between the two 80 mm liners on the map.
 const opening=plan.doors.at(-1);
 plan.doors[plan.doors.length-1]=[...opening.slice(0,3),2.64];
 plan.doors.push([11.2,-5.35,0,2.3]);
 plan.features.push({...mark('heller-up','stairs','Stairs',11.2,-5.35,['3']),
   building:plan.building,floor:'2',flights:[{to:'3',runs:[[11.2,-5.35,21.1,-5.35,2.3,5.4,33]]}]});
 return plan;
}

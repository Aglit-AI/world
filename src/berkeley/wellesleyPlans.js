// Wang Campus Center, independent entry studies. Approximate 2006
// diagram, Architectural Record pp.112–117. Reconcile before extending.
// Pure data shared by the store, collision, guide and both map views.
export const wangId='wellesley-wang-campus-center',mapId='wellesley-wang-punchs-alley';
export const sill=.42,entryX=-3.15,halfDoor=1.575;
// South elevation, Architectural Record July 2006 p.113. Unequal
// openings are estimates. The playable doorway remains a separate gap.
export const southDepth=5.19;
export const southLights=[
 [-6.18,entryX-halfDoor-.085,'west-pane'],
 [entryX+halfDoor+.42,-.09,'east-pane'],
 [1.02,2.14,'east-middle'],[2.42,3.68,'east-pair'],[3.86,6.18,'east-end']
];
export const wangSeats=[[-2.15,-2.85],[0,-2.85],[2.15,-2.85]];
// MSME Terrace Level sheet 04. Project the two ends of the counter
// against the sloped frontage. A straight run approximates the bend.
const counter=[.53,-4.06,5.88,.81];
export const wangFurniture=[counter,[-4.2,-3.8,.36,.42],[4.2,-3.8,.36,.42],
 ...wangSeats.map(([x,z])=>[x,z,.46,.46]),[4.5,-1.45,1.25,.72]];
export const wangObstacles=wangFurniture.map(([x,z,w,d])=>[x,0,z,w,1.1,d]);
// The Aug 2026 access map places Terrace Lawn west of the building.
// The bistro exit opens onto the terrace on the south elevation.
// Sheet 04, movable seating at the glazed edge. Keep the bar aisle
// and the 3.15 m public opening clear. Chair positions estimated.
export const windowChairs=[[3.45,-1.45,.48,.48],[5.55,-1.45,.48,.48]];
export const plans=[{building:mapId,revision:7,partial:true,estimated:true,id:'1',y:0,
 floorLabel:'Terrace Level',furniture:[...wangFurniture,...windowChairs],
 windows:southLights.map(([a,b])=>({x:(a+b)/2,z:0,width:b-a})),
 rooms:[{x:-6.3,z:-southDepth,w:12.6,d:southDepth,name:'Punch’s Alley',kind:'room'}],
 doors:[[entryX,0,halfDoor*2,0]],
 features:[
  {kind:'exit',name:'South terrace',publicEntry:true,x:entryX,z:0,outdoors:true,to:[]},
  {kind:'service',name:'Bistro counter',x:1.08,z:counter[1]+counter[3]/2+.65,to:[]},
  {kind:'service',name:'Window table',x:3.45,z:-2.48,to:[]}
 ]}];

// North door on the second level has its own map frame. Do not imply a
// routable internal connection to the ground-level pub across the building.
// Unshifted threshold coordinates. Lower and upper lights share a bay.
// https://msmearch.com/wp-content/gallery/wellesley-college-lulu-chow-wang-campus-center-and-davis-garage-drawings/wellesley-level2.jpg
// https://msmearch.com/wp-content/gallery/wellesley-college-lulu-chow-wang-campus-center-and-davis-garage-drawings/wellesley-level1.jpg
// https://msmearch.com/wp-content/uploads/2006/07/2006-July-Architectural-Record.pdf#page=3
// https://msmearch.com/wp-content/uploads/2007/01/T%2BA_Wellesley.pdf#page=3
// College Road sheet 11, compare 2006 second plan keys 20 and 7.
// Project (200,164) at the bridge threshold, ~.12 m/px rotated into
// the mapped entry frame. (231,259) -> (-2.18,-11.79), seating group
// (195,304) -> (2.82,-16.57). Straightened hall and cropped Forum,
// estimated limits, furnishings and door travel. No verified stair
// registration to Terrace 04. Do not route across the intervening void.
export const bridgeEntry={half:3.2,depth:3.9,gap:1.12};
export const bridgeBays=[[1.22,2.11,''],[2.21,3.11,'-outer']];
export const bridgeWindows=[-1,1].flatMap(side=>bridgeBays.map(([lo,hi])=>
 ({x:side*(lo+hi)/2,z:0,width:hi-lo})));
const foyer={x:-bridgeEntry.half,z:-bridgeEntry.depth,w:2*bridgeEntry.half,d:bridgeEntry.depth,name:'Bridge entry',kind:'hall'};
const hall={x:foyer.x,z:-13,w:3.8,d:13-bridgeEntry.depth,name:'College Road passage',kind:'hall'};
// College Road sheet 11 has a second seating cluster on the west side.
// Extend the occupied floor within the shell, retaining the east aisle.
// No opening to Meeting Room 10 or the stairs is established here.
const forum={x:hall.x,z:-21,w:11.3,d:8,name:'Lobby / Forum',kind:'room'};
const benches=[[3.4,-14.15,2.3,.72],[3.4,-19.75,2.3,.72]];
// College Road Level, key 11. Each facing sofa has its own low table.
// Fitted spacing keeps a transverse aisle and the west chair approach.
const sofaTables=benches.map(([a],i)=>[a,i?-18.1:-16.42,1.8,.54]);
const column=[1.1,-14.1,.38,.38];
const lounge=[[6.57,-15.12,.86,.84],[6.57,-19.02,.86,.84]];
const lowTable=[6.57,-17.07,.86,.66];
export const northLayout={foyer,hall,forum,benches,sofaTables,table:sofaTables[0],column,lounge,lowTable};
plans.push({building:'wellesley-wang-north-bridge',revision:7,id:'2',y:0,partial:true,estimated:true,
 floorLabel:'College Road Level',furniture:[...benches,...sofaTables,column,...lounge,lowTable],windows:bridgeWindows,
 rooms:[foyer,hall,forum],
 doors:[[0,0,2*bridgeEntry.gap,0],[hall.x+hall.w/2,foyer.z,hall.w,0],[hall.x+hall.w/2,hall.z,hall.w,0]],
 features:[{kind:'exit',name:'North bridge',publicEntry:true,x:0,z:0,outdoors:true,to:[]},
   {kind:'service',name:'Forum seating',x:3.4,z:-15.6,to:[]}]});

// Davis, Architecture January 1994, plans, sections and stair photograph.
// One leg of the scissor stair only. Width published as 5 ft. Registration,
// rise and tread count are provisional. Only the adjacent bay is estimated.
export const davisEntry=-4.25,davisHalf=1.17;
// College Visit image and Sep 2026 plaza reception. Approximate
// perspective-corrected mullion centres over the existing 7.36 m span.
export const davisFrames=[0,.162,.255,.465,.615,.703,.906,1].map(t=>-1.64+t*7.36);
export const davisBays=davisFrames.slice(1).map((x,i)=>[davisFrames[i]+.0345,x-.0345]);
export const davisSide=[davisEntry+davisHalf+.11,-2.539];
export const davisFlight={foot:2.35,going:.31,count:18,rise:3.06,width:1.524,
  near:-4.98,lowEnd:4.65,highEnd:-5.28};
const {foot,going,count,rise,width,near,lowEnd,highEnd}=davisFlight;
const head=foot-going*count,back=near-width,middle=near-width/2;
export const davisStairGeometry={head,back,middle,stepHeight:rise/count};
const mapleRun=[foot,middle,head,middle,width,rise,count];
// map-ref: wellesley-davis-maple
// Architecture, Jan 1994, PDF 82 (plans), 83 (5 ft clear), 84 (sections).
// Inspected 2026-12-27. Local metres, plaza edge tangent +X, outward +Z.
// Historical topology only. The door axis differs from the present plaza.
// The connecting opening and the extent of this single bay are estimates.
const planSheet='https://www.usmodernist.org/AJ/A-1994-01.pdf#page=82';
const landingX=(highEnd+head)/2,passageDepth=1.2;
const link={x:landingX-width/2,z:back-passageDepth,w:width,d:passageDepth,kind:'hall',name:'Gallery passage'};
const bay={x:highEnd,z:link.z-4.4,w:foot-highEnd,d:4.4,kind:'room',name:'Gallery'};
const galleryCase=[bay.x+bay.w*.62,bay.z+.25,2.8,.5];
export const davisGallery={link,bay,landingX,galleryCase};
const common={building:'wellesley-davis-plaza-lobby',revision:5,furniture:[],source:planSheet};
const flight={x:head,z:back,w:foot-head,d:width,name:'Maple stair',kind:'stairs'};
// Show the symbol at the first tread approached from each landing.
// The route continues past the midpoint to the opposite landing.
const step={kind:'stairs',id:'wellesley-davis-maple',z:middle};
export const davisHandoff=(head+foot)/2;
export const davisPlans=[
 // Floor 1 · sheet 82 keys 1–2. Estimated door (-4.25,0) and stair foot
 // (2.35,-5.742), registered to the plaza rather than the historic short edge.
 {...common,id:'1',y:0,floorLabel:'Plaza level',
  windows:[davisSide,...davisBays].map(([a,b])=>({x:(a+b)/2,z:0,width:b-a})),
  rooms:[{x:-5.72,z:-4.8,w:2.98,d:4.8,name:'Entrance',kind:'hall'},
         {x:-2.74,z:-4.8,w:8.46,d:4.8,name:'Davis Museum lobby',kind:'room'},
         {x:foot,z:back,w:lowEnd-foot,d:-4.8-back,name:'Lower landing',kind:'hall'},flight],
  doors:[[davisEntry,0,2*davisHalf,0],[-2.74,-2.4,0,4.8],[(foot+lowEnd)/2,-4.8,lowEnd-foot,0],[foot,middle,0,width]],
  features:[{kind:'exit',x:davisEntry,z:0,name:'Davis Plaza',outdoors:true,to:[]},
    {...step,x:foot-going/2,name:'Maple stairs ↑ 2',to:['2'],flights:[{to:'2',runs:[mapleRun]}]}]},
 // Floor 2 · sheet 82, key 6 wings flank the core. Section 84 shows
 // split levels. Head at (-3.23,-5.742), +3.06 and east turn inferred.
 {...common,id:'2',y:rise,floorLabel:'Level 2 · Landing and gallery',
  rooms:[{x:highEnd,z:back,w:head-highEnd,d:width,name:'Upper landing',kind:'room'},flight,link,bay],
  furniture:[galleryCase],
  doors:[[head,middle,0,width],[landingX,back,width,0],[landingX,link.z,width,0]],
  features:[{kind:'service',name:'Display case',x:galleryCase[0],z:galleryCase[1]+galleryCase[3]/2+1,to:[]},
    {...step,x:head+going/2,name:'Maple stairs ↓ 1',to:['1']}]}
];

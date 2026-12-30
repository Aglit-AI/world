// Approximately 7 m up and 27 m horizontal before the turn to the east:
// https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza#Robbers'_Tunnel
// Perring's plan, section and a view towards the bend, p. 64 (Jon Bodsworth photo):
// https://odindiscovery.com/wp-content/uploads/2026/03/The_Great_Pyramid_Part_1_A_Laymans_guide.pdf#page=64
// The opening follows the existing model's axis and the top of course six.
// Passage clearances, the exterior stair and the modern bypass are estimates.
export const khufuEntry={
  east:-.9,sill:7.10,lintel:9.98,half:1.10,depth:27,bend:24.8,
  run:12.1,landing:2.4,steps:40
};

// Petrie (1883), §46 and survey table of internal positions, pp. 21–23.
// https://gizamedia.rc.fas.harvard.edu/images/MFA-images/Giza/GizaImage/full/library/petrie_gizeh.pdf#page=37
// https://www.gizapyramid.com/articles/pyramid-measurements
// Coordinates in metres east from the visitor entrance and south from
// the foot of its sill. Floors are elevations above the pyramid's base.
// Keep the surveyed north junction, Great Step and granite chamber fixed.
// The breach bypass, fork and headroom are gameplay fits, not measurements.
// No passage into a detected void, well shaft or sealed granite plug.
export function khufuSurvey(front,recess,below=false){
  const {east,sill,half,bend,depth}=khufuEntry;
  // Internal confidence, 0–1, editorial fit only. Never training truth.
  const confidence={survey:.9,approach:.38,fork:.35,clearance:.32};
  const axis=7.29-east,mid=-front,fork=mid-41.32,low=21.656,high=43;
  const l=axis-1.05,r=axis+1.05,q=axis+3.35,neck=axis-1.51,end=axis+.49;
  const rows=[];
  // a/b are side walls, c/d the north and south ends, y/h floor
  // elevations at those ends, clear height measured vertically.
  function add(key,level,name,a,b,c,d,y,h,clear,finish='limestone'){
    rows.push({key,level,name,a,b,c,d,y,h,clear,finish,
      floor:v=>y+(h-y)*Math.min(1,Math.max(0,(v-c)/(d-c)))});
  }
  add('north','1','North passage',-half,half,0,depth,sill,sill,2.88);
  add('bend','1','Bypass',half,r,bend,depth,sill,sill,2.88);
  // Archived GPGRA measurements, Entrance & Passages / Subterranean Chamber
  // https://www.gizapyramid.com/articles/pyramid-measurements
  // Entrance +16.97, descending length 105.23 to -30. Northern axis
  // inferred from reconstructed face 230.4 x 146.64. Preserve the lower
  // end, not the original width of the crawlway. The bypass junction,
  // dogleg round the granite and overhead clearance are gameplay fits.
  const split=depth+2.4,down=q-1.04;
  const foot=mid-115.2+16.97*115.2/146.64+Math.sqrt(105.23**2-46.97**2);
  const door=foot+8.79,south=door+8.28,edge=.66-east+14.07/2;
  const pit={u:edge-3.84,v:door+4.33,w:1.82,d:2.12};
  if(below){
    Object.assign(confidence,{lowerSurvey:.84,lowerConnection:.32,pit:.31});
    add('branch','1','Passage junction',l,q,depth,split,sill,sill,2.88);
    add('return','1','Bypass',l,r,split,38,sill,sill,2.88);
    add('downEast','B1','Descending Passage',q-2.08,q,split,38,sill,2.58,2.88,'rock');
    add('downTurn','B1','Descending Passage',l,q,38,40.2,2.58,2.58,2.88,'rock');
    add('descent','B1','Descending Passage',l,r,40.2,foot,2.58,-30,2.88,'rock');
    // The short western recess ends 1.4 m before the room. Retain
    // the wider mouth on the inner side of the east wall.
    add('foot','B1','Lower passage',l,r,foot,door-3.25,-30,-30,2.42,'rock');
    add('recess','B1','Antechamber',edge-3.18,r,door-3.25,door-1.4,-30,-30,2.42,'rock');
    add('mouth','B1','Chamber threshold',edge-2,edge,door-1.4,door,-30,-30.76,2.88,'rock');
    add('sub','B1','Subterranean Chamber',edge-14.07,edge,door,south,-30.76,-30.76,3.94,'rock');
    add('blind','B1','South passage',edge-2,edge,south,south+16.41,-30.76,-30.76,2.46,'rock');
  }else add('return','1','Bypass',l,r,depth,38,sill,sill,2.88);
  add('ascent','1','Ascending Passage',l,r,38,fork-2.4,sill,low,2.88);
  add('fork','1','Gallery junction',l,q,fork-2.4,fork,low,low,4.2);
  // Two separate openings at the north end. Leave the first eight
  // metres beside the climbing deck until it clears the low roof.
  add('queenEast','2','Horizontal Passage',r+.14,q,fork,fork+8,low,low,2.55);
  add('queenTurn','2','Horizontal Passage',neck,q,fork+8,fork+10.2,low,low,2.55);
  add('queenNorth','2','Horizontal Passage',neck,end,fork+10.2,fork+33.2,low,low,2.55);
  add('drop','2','Low step',neck,end,fork+33.2,fork+34.7,low,21.2,2.55);
  add('queenSouth','2','Horizontal Passage',neck,end,fork+34.7,mid-2.615,21.2,21.2,2.55);
  add('queen','2','Queen’s Chamber',end-5.75,end,mid-2.615,mid+2.615,21.2,21.2,4.69);
  add('gallery','3','Grand Gallery',l,r,fork,mid-1.6,low,41.22,8.74);
  add('greatStep','3','Great Step',l,r,mid-1.6,mid+1.32,41.22,high,7.8);
  add('first','3','First passage',l,r,mid+1.32,mid+2.88,high,high,2.65);
  add('ante','3','Antechamber',neck,r,mid+2.88,mid+5.83,high,high,3.79,'granite');
  add('last','3','Second passage',neck,end,mid+5.83,mid+8.4,high,high,2.65,'granite');
  add('king','3','King’s Chamber',end-10.47,end,mid+8.4,mid+13.64,high,high,5.85,'granite');
  const coffer={u:end-9.01,v:mid+11.02,w:.98,d:2.28};
  const labels=['North passage','Queen’s Chamber','Grand Gallery'];
  if(below)labels.push("Subterranean Chamber");
  const plans=labels.map((floorLabel,i)=>{
    const id=i===3?"B1":String(i+1),rooms=[],features=[],furniture=[],doors=[];
    for(const part of rows){
      if(part.level!==id&&!(i===3?part.key==='branch':part.key==='fork'))continue;
      const {key,a,b,c,d,y,h,name}=part,z=Math.max(c,recess);
      rooms.push({id:key,name:['north','ascent','fork','queen','king','ante','gallery','greatStep','queenNorth','descent','sub','blind'].includes(key)?name:'',
        x:a,z:z-recess,w:b-a,d:d-z,kind:y!==h?'stairs':key==='king'||key==='queen'||key==='sub'?'room':'hall'});
      if(key==='king'||key==='queen'||key==='ante')doors.push([key==='ante'?axis:end-1,c-recess,2,0]);
    }
    if(!i){
      doors.push([0,0,2*half,0]);
      features.push({kind:'exit',x:0,z:0,to:[],outdoors:true});
    }
    if(below&&(i===0||i===3))features.push({id:'lower-junction',kind:'stairs',name:'Descending Passage',
      x:down,z:split-recess,to:[i===0?'B1':'1']});
    if(i===3){
      for(const v of [door,south])doors.push([edge-1,v-recess,2,0]);
      furniture.push([pit.u,pit.v-recess,pit.w,pit.d]);
    }else features.push({id:'gallery-fork',kind:'stairs',name:'Gallery junction',x:axis,z:fork-1.2-recess,
      to:['1','2','3'].filter(n=>n!==id)});
    if(i===2)furniture.push([coffer.u,coffer.v-recess,coffer.w,coffer.d]);
    return {building:'giza-khufu',revision:below?4:3,id,floorLabel,y:[sill,low,high,-30.76][i],partial:true,
      estimated:true,trainingEligible:false,confidence,rooms,doors,features,furniture,
      source:'https://www.gizapyramid.com/articles/pyramid-measurements'};
  });
  return {rows,plans,coffer,pit};
}
// Match giza.js for the registered 230.4 m base, 138.5 m height and
// 5 m summit half-width. Catalogue and mounted regions share one survey.
const slope=(230.4/2-5)/138.5;
const north=khufuEntry.sill*slope-230.4/2;
export const coveredKhufuPlans=recess=>khufuSurvey(north,recess,true).plans;
export const khufuPlans=coveredKhufuPlans((khufuEntry.lintel-khufuEntry.sill)*slope);

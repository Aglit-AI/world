// Washington Monument, entrance level only. Metres east (+x) and south
// (+z) of the shaft axis. Estimated from the published A-1 drawing and
// the approved pavilion plan. The canopy projects past the door line.
import {washingtonArt} from './washingtonArt.js';
export const east={
  portal:8.401,passage:3.829,jamb:.8636,head:2.4384,drop:.16,
  neck:10.8,north:-3.4,south:4.04,half:4.54,front:17.56,edge:19.29,roof:5.4356,
  door:3.37,leaf:1.4,entranceClear:46*.0254,lintel:2.49,approach:22.5
};
const {portal,passage,jamb,neck,half,front,door,leaf}=east;
const room=(x,z,end,far)=>({x,z,w:end-x,d:far-z,kind:'hall'});
export const lobby=[
  room(-7.8,-.93,-3.73,.93),room(-3.73,-1.47,-1.59,1.65),
  room(-3.73,1.65,passage,3.72),room(1.59,-2.4,passage,1.65),
  room(passage,-jamb,portal,jamb),room(.96,-.695,1.59,.695)
];
export const entry=[
  room(portal,east.north,neck,east.south),room(neck,-half,front,half)
];
// A-1 shows two isolated columns on the south side. The other two
// corners of the waiting room meet the lift enclosure, not the aisles.
export const posts=[-1,1].flatMap(s=>[[s*1.49,1.61,.19,.19],[s*2.44,2.32,.19,.19]]);
export const seat=[.05,3.545,7.4,.34],plinth=[-6.47,0,1.02,1.08];
// Abstract the non-public core as closed partitions. The two aisles
// meet at the recess on the west side of the glass hall.
export const partitions=[
  [11.73,-.47,1.86,2.64],[12.1,1.68,2.6,1.66],
  [14.13,2.56,6.66,.1],[15.88,-1.835,.085,5.41]
];
// NCPC 6176 p.19, red path around the glass divider. NPS confirms
// the left turn and rise, not its dimensions. Fit the break lines to the
// same 12 apron strips, keeping the entire door swing on its landing.
// https://www.nps.gov/wamo/planyourvisit/physical-mobility.htm (2025)
export const ramp={x:partitions[3][0],foot:-half/2,crest:half/6,rise:.045};
export function screeningFloor(x,z){
  if(x<ramp.x)return 0;
  return -ramp.rise*Math.max(0,Math.min(1,(ramp.crest-z)/(ramp.crest-ramp.foot)));
}
// M uses the actual interior run. The porch beyond the leaf stays outdoors.
const lane=(ramp.x+front)/2;
const incline=[ramp.foot,ramp.crest].map(z=>({kind:'ramp',points:[
  [ramp.x+.08,z-.022],[front-.08,z-.022],[front-.08,z+.022],[ramp.x+.08,z+.022]
]}));
incline.push({kind:'ramp',points:[[lane-.32,-.95],[lane,-.61],[lane+.32,-.95],
  [lane+.32,-.81],[lane,-.47],[lane-.32,-.81]]});
export const counter=[14.19,-1.31,.78,1.88];
// Clear passage between the fully open leaf and stop. Only the
// entrance has a published approximate clear width (NPS, Aug 2025).
export const passages=[-1,1].map(s=>{
  const clear=s<0?east.entranceClear:leaf-.096;
  return {s,z:s*door,clear,width:clear+.096};
});
export const liftFaces=[
  {s:-1,x:-1.59,width:48*.0254,name:'Elevator · West boarding doors'},
  {s:1,x:1.59,width:1.39,name:'Elevator · East return doors'}
];
// The connector side walls are 112 mm thick. Draw only the clear
// intervals between the wall faces and the actual security partitions.
const neckOpening=(a,b)=>[neck,(a+b)/2,0,b-a];
const northStop=partitions[0],southStop=partitions[2];
export const washingtonPlans=[{
  building:'dc-washington',revision:7,id:'G',floorLabel:'Ground level',y:-east.drop,
  rooms:[...lobby,...entry].map((r,i)=>({...r,name:['West chamber','West elevator lobby',
    'South corridor','East elevator lobby','East portal','Passage','East lift threshold','Glass pavilion'][i]})),links:[],frame:{origin:'Washington Monument',unit:'m'},
  doors:[[liftFaces[1].x,0,0,liftFaces[1].width],[liftFaces[0].x,0,0,liftFaces[0].width],[portal,0,0,2*jamb],[passage,0,0,2*jamb],[-3.73,0,0,1.86],
    [2.71,1.65,2.21,0],[-2.66,1.65,2.1,0],
    neckOpening(east.north+.056,northStop[1]-northStop[3]/2),
    neckOpening(southStop[1]+southStop[3]/2,east.south-.056),
    ...passages.map(p=>[front,p.z,0,p.clear])],
  features:[
    ...passages.map(({s,z})=>({kind:s<0?'entrance':'exit',id:s<0?'dc-north-door':'dc-south-door',
      name:s<0?'Pavilion entrance':'Pavilion exit',x:front,z,publicEntry:s<0,outdoors:true,to:[]})),
    {kind:'art',id:'dc-washington-houdon',name:'George Washington',x:plinth[0],z:0,to:[]},
    // One boarding marker, with an exit on the reverse side of this car.
    {kind:'lift',id:'dc-west-lift',name:liftFaces[0].name,x:liftFaces[0].x,z:0,to:['500']},
    {kind:'exit',id:'dc-east-return',name:liftFaces[1].name,x:liftFaces[1].x,z:0,to:[]},
    ...washingtonArt.map(({id,name,x,z})=>({kind:'art',id,name,x,z,to:[]}))
  ],
  footprints:incline,
  furniture:[plinth,...posts,seat,...partitions,counter],
  estimated:true,partial:true,trainingEligible:false,
  source:'https://www.ncpc.gov/docs/actions/2017February/Washington_Monument_Visitor_Screening_Facility_Recommendation_6176_Feb2017.pdf#page=19'
}];

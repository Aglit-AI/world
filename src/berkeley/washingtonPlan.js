// Washington Monument, entrance level only. Metres east (+x) and south
// (+z) of the shaft axis. Estimated from the published A-1 drawing and
// the approved pavilion plan. The canopy projects past the door line.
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
  room(passage,-jamb,portal,jamb)
];
export const entry=[
  room(portal,east.north,neck,east.south),room(neck,-half,front,half)
];
// A-1 shows two isolated columns on the south side. The other two
// corners of the waiting room meet the lift enclosure, not the aisles.
export const posts=[-1,1].flatMap(s=>[[s*1.49,1.61,.19,.19],[s*2.44,2.41,.19,.19]]);
export const seat=[.05,3.545,7.4,.34],plinth=[-6.47,0,1.02,1.08];
// Abstract the non-public core as closed partitions. The two aisles
// meet at the recess on the west side of the glass hall.
export const partitions=[
  [11.73,-.47,1.86,2.64],[12.1,1.68,2.6,1.66],
  [14.13,2.56,6.66,.1],[15.88,-1.835,.085,5.41]
];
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
export const washingtonPlans=[{
  building:'dc-washington',revision:3,id:'G',floorLabel:'Ground level',y:0,
  rooms:[...lobby,...entry].map((r,i)=>({...r,name:['West chamber','West elevator lobby',
    'South corridor','East elevator lobby','East portal','Passage','Glass pavilion'][i]})),links:[],frame:{origin:'Washington Monument',unit:'m'},
  doors:[[portal,0,0,2*jamb],[passage,0,0,2*jamb],[-3.73,0,0,1.86],
    [2.71,1.65,2.21,0],[-2.66,1.65,2.1,0],[neck,-2.625,0,1.55],[neck,3.335,0,1.41],
    ...passages.map(p=>[front,p.z,0,p.clear])],
  features:[
    ...passages.map(({s,z})=>({kind:s<0?'entrance':'exit',id:s<0?'dc-north-door':'dc-south-door',
      name:s<0?'Pavilion entrance':'Pavilion exit',x:front,z,outdoors:true,to:[]})),
    {kind:'art',id:'dc-washington-houdon',name:'George Washington',x:plinth[0],z:0,to:[]},
    // These symbols are at the closed faces, never at a point in the shaft.
    // The lobby rooms are guide targets. No door line or level link here.
    ...liftFaces.map(({s,x,name})=>({kind:'lift',id:s<0?'dc-west-lift':'dc-east-lift',
      name,x,z:0,to:[],planOnly:true}))
  ],
  furniture:[plinth,...posts,seat,...partitions,counter],
  estimated:true,partial:true,trainingEligible:false,
  source:'https://www.ncpc.gov/docs/actions/2017February/Washington_Monument_Visitor_Screening_Facility_Recommendation_6176_Feb2017.pdf#page=19'
}];

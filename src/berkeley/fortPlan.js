// Fort Wood, Liberty Island. The entrance returns, paired columns, staircase,
// upper gallery and level names are based on the NPS visitor photo sequence.
// The door axis and terrace are fitted to the 2014 USGS New Jersey cloud.
// Room dimensions remain estimates. The stair ends at 1P below the terrace.
export const fort={half:5.9,depth:14,entry:38.35,rise:3.6,start:4.5,end:11.1,flight:2.25,edge:3.7,balcony:2.8,
  yaw:.575,terrace:7.7};
// Outer masonry relative to the surveyed pedestal. The eleven points are
// unequal. The short edge at the rear is the recessed entrance, facing -Z.
export const fortWall=[
  [-46.8,-11.5],[-35.8,0.1],[-47.2,10.9],[-34,17],
  [-34,36.4],[-18.4,33.4],[0.1,52.3],[17.7,34.2],
  [33.7,36.9],[33.3,17.8],[45.8,10.3],[34.5,-0.4],
  [44.8,-12],[32.6,-17.2],[33,-33.3],[17,-33.5],
  [10.3,-46.9],[2.5,-38.35],[-3,-38.35],[-11.4,-46.5],
  [-17.2,-33.4],[-33.6,-33.7],[-33.9,-17.3]
];
export function fortDistance(u,v){
  let inside=false,nearest=Infinity;
  for(let i=0,j=fortWall.length-1;i<fortWall.length;j=i++){
    const [x,z]=fortWall[j],[a,b]=fortWall[i],dx=a-x,dz=b-z;
    if((b>v)!==(z>v)&&u<x+dx*(v-z)/dz)inside=!inside;
    const t=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz)));
    nearest=Math.min(nearest,(u-x-t*dx)**2+(v-z-t*dz)**2);
  }
  return inside?0:Math.sqrt(nearest);
}
const {half,depth,rise,start,end,flight,edge,balcony}=fort;
const room=(x,z,w,d,kind='hall')=>({x,z,w,d,kind});
const floor=(id,y,rooms,doors,features,furniture)=>({
  building:'ny-liberty',revision:1,id,floorLabel:id,y,rooms,doors,features,furniture,
  source:'https://www.nps.gov/stli/planyourvisit/physical-mobility-in-the-pedestal.htm',
  links:[id==='1P'?'G':'1P'],frame:{origin:'Fort Wood entrance',unit:'m'},
  estimated:true,trainingEligible:false,partial:true
});
const sides=[-1,1],stairs=room(-flight,start,2*flight,end-start,'stairs');
const link=(z,to)=>({kind:'stairs',id:'fort-public-stair',x:0,z,to:[to]});
export const fortPlans=[
  floor('G',0,[room(-half,0,2*half,start),stairs,
    ...sides.map(s=>room(s===1?flight:-half,start,half-flight,end-start))],
    [[0,0,3.2,0],[0,start,flight*2,0]],
    [{kind:'exit',x:0,z:0,outdoors:true},link(start+.9,'1P')],
    sides.map(s=>[s*3.25,3.6,.7,.7])),
  floor('1P',rise,[room(-half,0,2*half,balcony),stairs,
    ...sides.map(s=>room(s===1?edge:-half,balcony,half-edge,end-balcony)),
    room(-half,end,2*half,depth-end)],
    [[0,end,flight*2,0],...sides.flatMap(s=>[balcony,end].map(d=>[s*(half+edge)/2,d,half-edge,0]))],
    [link(end-.85,'G')],[])
];

// Fort Wood, Liberty Island. The entrance returns, paired columns, staircase,
// upper gallery and level names are based on the NPS visitor photo sequence.
// All metric fits and the approach alignment within the 11-point model are
// estimates. The lift sequence above 1P and restricted spaces are omitted.
export const fort={half:5.9,depth:14,entry:31,rise:3.6,start:4.5,end:11.1,flight:2.25,edge:3.7,balcony:2.8};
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

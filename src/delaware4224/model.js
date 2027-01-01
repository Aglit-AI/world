// EFTO-4224. Estimates only. Never use for travel or collision.
// EFTO-4214 frontage midpoints and door fractions. Local metres, positive z inward.
// Equal floor areas, rectangular envelopes, all partitions, heights, stairs,
// unit allocation and door coordinates are hypotheses. Unit A photos confirm side access at 906.
const unit=40075016.686*Math.cos(37.871106*Math.PI/180)/2**26
export function level(street,number,building,source,totals){
 const [origin,span,entry,windows]={
  902:[[501,980.5],20,-.19,[.16,.35]],
  906:[[524,972.5],20,null,[-.37,0,.37]],
  910:[[566.5,962],15,.31,[-.34,-.14,.06]]
 }[street]
 const ang=Math.atan(.25), c=Math.cos(ang),s=Math.sin(ang)
 const width=span*unit/c, depth=totals.squareFeet*.09290304/totals.stories/width
 const half=width/2, upper=number===2, multi=street===906
 const rooms=[],doors=[],features=[]
 function room(name,x,z,w,d,kind='room'){
  rooms.push({name,x,z,w,d,kind,estimated:true,planOnly:true})
 }
 function mark(kind,name,x,z,to=[]){
  features.push({id:kind+'-'+features.length,kind,name,x,z,to,estimated:true,planOnly:true,
   tile:[origin[0]+(x*c+z*s)/unit,origin[1]+(-x*s+z*c)/unit]})
 }
 if(multi){
  // Zillow Unit A gallery: gated driveway, raised entry past side glazing.
  // Midpoint, stair and front/rear division are estimates, not unit assignments.
  const mid=depth/2, landing=1.05, run=mid-landing, hall=.61
  room(upper?'Landing':'Side entry',-half,mid-landing,width,2*landing,'passage')
  if(!upper){
   mark('exit','Covered side steps · estimated position',half,mid)
   doors.push([half,mid,0,.94])
  }
  mark('stairs',upper?'Down':'Up',-2,mid,[upper?'1':'2'])
  for(const fraction of windows)mark('window','Street glazing',fraction*width,0)
  for(const z of [1.3,mid-2.4])mark('window','Driveway glazing · estimate',half,z)
  for(const side of [-1,1]){
   const start=mid+side*landing
   const pos=(a,b)=>start+(side<0?-b:a)
   room('Hall',-hall,pos(0,run),hall*2,run,'passage')
   doors.push([0,start,.9,0])
   for(const [name,dir,a,b] of [
    ['Bedroom',-1,0,run/2],['Bedroom',-1,run/2,run],
    ['Bath',1,0,1.6],['Kitchen',1,1.6,3.55],['Living',1,3.55,run]
   ]){
    const x=dir<0?-half:hall, z=pos(a,b), w=half-hall
    room(name,x,z,w,b-a)
    doors.push([dir*hall,z+(b-a)/2,0,.82])
    if(name==='Bath')mark('restroom','Bath · inferred',x+w/2,z+(b-a)/2)
   }
  }
 }else{
 const front=Math.min(depth*.32,4.5)
 room(upper?'Landing':'Living / entry',-half,0,width,front,'passage')
 if(!upper){
  {mark('exit','Delaware Street',entry*width,0);doors.push([entry*width,0,.95,0])}
 }
 if(totals.stories===2)mark('stairs',upper?'Down':'Up',0,front/2,[upper?'1':'2'])
 if(!upper)for(const fraction of windows)mark('window','Exterior estimate',fraction*width,0)
 for(const side of [-1,1]){
  const hall=.64, x=side<0?-half:hall, w=half-hall
  if(side<0){
   const left=-hall, hw=2*hall
   room('Hall',left,front,hw,depth-front,'passage')
   doors.push([left+hw/2,front,.88,0])
  }
  const names=street===910?(side<0?['Kitchen','Bath','Utility']:['Bedroom','Bedroom']):
   upper?(side<0?['Bath','Storage']:['Bedroom','Bedroom']):
   side<0?['Kitchen','Bath']:['Bedroom']
  const weights=names.map(n=>n==='Bath'?2:n==='Utility'?2.5:4)
  const scale=(depth-front)/weights.reduce((a,b)=>a+b,0)
  let z=front
  names.forEach((name,i)=>{
   const d=weights[i]*scale
   room(name,x,z,w,d)
   doors.push([side*hall,z+d/2,0,.82])
   if(name==='Bath')mark('restroom','Estimated bathroom',x+w/2,z+d/2)
   z+=d
  })
 }
 }
 const unitEvidence=multi?[{
  unit:'A',floor:null,source:'https://www.zillow.com/homedetails/906-Delaware-St-A-Berkeley-CA-94710/464673799_zpid/',
  areaSqFt:788,beds:2,baths:1,
  observations:['Two windows meeting at a corner','Kitchen sink below window between cabinets','Hall opening next to wall heater'],
  placement:'Unknown orientation and level. Do not replicate across units.'
 }]:[]
 return {building,street,origin,ang,width,depth,totals,source,unitEvidence,id:String(number),revision:1,
  y:upper?3:0,estimated:true,planOnly:true,trainingEligible:false,rooms,doors,features,links:[],
  limitations:'Only building totals from Redfin. Exterior openings approximate. All interior geometry inferred. No verified walk or rear footprint fit.'}
}

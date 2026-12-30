import {serviceDate} from '../../../berkeley/calendar.js';
import {national,centres} from './streetPopulation.js';
import {roadLocation} from './traffic/trafficWorld.js';
import {localTime,trafficPeriod} from '../../../berkeley/trafficCounts.js';
import {artistPlaces,reviewedPlaces} from '../../../berkeley/tierZeroPlaces.js';

// Settlement size is a proxy for activity. Use the strongest nearby centre,
// never add overlapping municipal populations. Distances are in kilometres.
export function settlement(lat,lon){
  let lo=0,hi=centres.length/3;
  while(lo<hi){
    const mid=(lo+hi)>>1;
    if(centres[3*mid]<lat*100-45)lo=mid+1;
    else hi=mid;
  }
  const east=111.32*Math.cos(lat*Math.PI/180);
  let peak=0;
  for(let i=3*lo;i<centres.length&&centres[i]<=lat*100+45;i+=3){
    const dx=Math.abs(centres[i+1]/100-lon);
    const x=Math.min(dx,360-dx)*east,z=(centres[i]/100-lat)*111.32;
    if(x*x+z*z>49**2)continue;
    const size=Math.min(1,.22+.26*(centres[i+2]/10-4));
    const radius=2+21*size**3;
    peak=Math.max(peak,size*Math.max(0,1-(x*x+z*z)/(4*radius*radius))**2);
  }
  return peak;
}

// Use the same registry as Maps, including artist entries awaiting review.
// Until the registry resolves, preserve the original street rules.
let places,loading;
export function densityPeriod(){
  // Refresh stationary windows as soon as the shared registry arrives.
  loading??=artistPlaces().then(rows=>{places=reviewedPlaces.concat(rows)});
  return (trafficPeriod()*100000+serviceDate)*2+(places?1:0);
}
export function densityWindow(frame,x,z){
  if(!places)return;
  const [lat,lon]=frame.coords(x,z),near=[];
  for(const p of places){
    if(p.tier!==0)continue;
    for(const point of [p.loc,p.view?.art]){
      if(!Array.isArray(point)||Math.abs(point[0]-lat)>.01)continue;
      const [a,b]=frame.position(...point);
      if((a-x)**2+(b-z)**2<600**2)near.push([a,b]);
    }
  }
  function protectedAt(u,v,feature){
    if(frame.home&&u>=-495&&u<=335&&v>=-435&&v<=345)return true;
    if(feature?.tier===0||feature?.detailTier===0||frame.reviewPaving?.(u,v)||
      frame.reviewAvoid?.(u,v,0))return true;
    // Point-only records identify an approach, not the entire block.
    for(const [a,b] of near)if((a-u)**2+(b-v)**2<=12**2)return true;
    return false;
  }
  if(protectedAt(x,z))return;
  const {code,zone}=roadLocation(lat,lon);
  const country=Math.min(1,Math.log10(1+(national[code]??60))/3);
  const demand=.24*country+.76*settlement(lat,lon);
  const {time,day}=localTime(zone,trafficPeriod());
  // Estimated footfall has a later weekend start and a separate evening
  // shoulder. Road observations and vehicle registrations aren't foot counts.
  const start=day>=5?6:5;
  const daylight=Math.max(0,Math.min(1,(time-start)/3,(24-time)/4));
  return {protectedAt,vehicles:.44+1.04*demand,foot:(.25+.84*demand)*(.2+.8*daylight)};
}

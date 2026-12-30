// Routes in threshold coordinates. The walkable floor can change midway
// through a flight, while two different flights occupy the same map pixels.
import {atrium,mining,northLandings} from '../worlds/earth/regions/us/berkeley/campusVisitFit.js';

export function galleryFlight(site,goal,end,points){
  const {x,z,footY}=site;
  if(!Number.isFinite(footY))return;
  const wallace=site.plans[0].building==='wallace-atrium';
  const target=Number(goal.floor);
  const rise=wallace?atrium.storey:mining.interval;
  const height=footY/rise;
  let t,at,enter,leave;
  if(wallace){
    const {opening,half,lead,r,start,arc,breadth}=atrium;
    const {upper,lower}=northLandings;
    // Floor selection flips halfway down. Finish the same flight even
    // when the next route search already points to the oval stair.
    const onNorth=Math.abs(x)<1.2&&z>upper+.5&&z<lower-.5;
    if(onNorth||(end?.id==='north-stair'&&end.next&&points.length)){
      const up=onNorth?target>=2:end.next==='2';
      if(onNorth)points.splice(0,points.length,[x,z]);
      points.push([0,up?upper:lower]);
      return {up,id:up?'2':'1'};
    }
    const curve=u=>lead+r-start+arc*(1-u*u);
    const u=(opening-x)/half;
    if(Math.abs(u)<1&&Math.abs(z-curve(u))<breadth)t=(u+1)/2;
    at=f=>[opening-(2*f-1)*half,curve(2*f-1)];
    enter=end?.id==='oval-up';
    leave=end?.id==='oval-down';
  }else{
    const {outer,inner,lead,r,rear,limit}=mining;
    const back=lead+2*r,run=outer-inner;
    const side=Math.sign(x)||-1;
    if(z>back&&z<back+rear&&Math.abs(x)>inner&&Math.abs(x)<outer)t=(outer-Math.abs(x))/run;
    enter=end?.id?.startsWith('moore-up/');
    leave=end?.id==='moore-down';
    const sign=t!==undefined?side:enter?Math.sign(end.x):-1;
    at=f=>[sign*(outer-f*run),back+rear/2];
    // Include the flat landings beyond the last riser.
    if(t===undefined&&end?.next&&points.length&&(enter||leave)){
      points.push([enter?end.x:0,back+rear/2],at(enter?0:1),at(enter?1:0),
        [enter?0:sign*(outer+limit)/2,back+rear/2]);
      return;
    }
  }
  let up=enter,base;
  if(t!==undefined){
    // A player passing underneath the curved stairs is still on the floor.
    base=Math.round(height-t);
    if(base<0||base>1||Math.abs(height-base-t)>.055)return;
    up=target>base+(wallace?1:2);
    points.splice(0,points.length,[x,z]);
  }else{
    if(!end?.next||!points.length||(!enter&&!leave))return;
    t=up?0:1;
  }
  const last=up?1:0;
  const count=wallace?Math.ceil(Math.abs(last-t)*20):1;
  for(let i=1;i<=count;i++)points.push(at(t+(last-t)*i/count));
  if(base!==undefined){
    if(!wallace)points.push([up?0:Math.sign(x)*(mining.outer+mining.limit)/2,mining.lead+2*mining.r+mining.rear/2]);
    return {up,id:String(base+(wallace?1:2)+last)};
  }
}

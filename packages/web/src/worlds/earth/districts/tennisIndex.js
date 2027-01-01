import {courts,cities} from './tennisSites.js';
const rad=Math.PI/180;
const cells=new Map(),first=new Map();
const key=(a,b)=>Math.floor(a*100)*50000+Math.floor(b*100);
for(const row of courts){
  const [i,a,b]=row,k=key(a/1e6,b/1e6);
  if(!cells.has(k))cells.set(k,[]);
  cells.get(k).push(row);
  if(!first.has(i))first.set(i,row);
}
export function nearCourts(lat,lon,r=95){
  const cos=Math.cos(lat*rad),out=[];
  if(cos<.1||!Number.isFinite(lat+lon))return out;
  const d=r/111320;
  for(let i=Math.floor((lat-d)*100);i<=Math.floor((lat+d)*100);i++)
    for(let j=Math.floor((lon-d/cos)*100);j<=Math.floor((lon+d/cos)*100);j++)
      for(const row of cells.get(i*50000+j)||[]){
        const m=111320*Math.hypot(row[1]/1e6-lat,(row[2]/1e6-lon)*cos);
        if(m<=r)out.push([m,row]);
      }
  return out.sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
}
function stop([i,a,b,angle,length,width,id]){
  const yaw=angle*rad,lat=a/1e6,h=(length/20-1.7)/111320;
  return {name:'Tennis · '+cities[i],way:id,
    loc:[lat+h*Math.cos(yaw),b/1e6-h*Math.sin(yaw)/Math.cos(rad*lat)],
    yaw,view:{pitch:-.21},outdoor:true,resume:true,placeFirst:true,category:'Sights'};
}
export const tennisStops=[...first.values()].map(stop);
export const localTennis=(lat,lon)=>nearCourts(lat,lon,1800).slice(0,4).map(stop);

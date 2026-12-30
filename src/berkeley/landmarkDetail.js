// Nearby OSM detail stays off the initial bundle. Follow the player through
// adjacent packs; an overlap represents the same object only by type + ID.
import {neighborhoods} from './landmarkIndex.js';

export function landmarkDetail(frame,x,z){
  const [lat,lon]=frame.coords(x,z);
  const loads=new Set();
  for(const [a,b,load] of neighborhoods){
    if(Math.abs(lat-a)>.006||Math.abs(lon-b)>.014)continue;
    const [u,v]=frame.position(a,b);
    if((x-u)**2+(z-v)**2<600**2)loads.add(load);
  }
  if(!loads.size)return;
  return Promise.allSettled([...loads].map(load=>load())).then(results=>{
    const rows=[];
    for(const result of results){
      if(result.status!=='fulfilled')continue;
      const {points,tags}=result.value;
      for(const [id,a,b,t,line] of points){
        if(Math.abs(a-lat)>.004||Math.abs(b-lon)>.009)continue;
        const [u,v]=frame.position(a,b);
        if((x-u)**2+(z-v)**2>320**2)continue;
        rows.push(line?{type:'way',id,center:{lat:a,lon:b},tags:tags[t],
          geometry:line.map(([lat,lon])=>({lat,lon}))}:
          {type:'node',id,lat:a,lon:b,tags:tags[t]});
      }
    }
    return rows;
  });
}

// The live response wins even if a tag or position changed. Give the closest
// features first choice of the existing per-cell seating and foliage budgets.
export function streetWindow(live,local,frame,x,z){
  if(!local.length)return live;
  const seen=new Set(live.map(p=>p.type+p.id));
  const extra=local.filter(p=>{
    const id=p.type+p.id;
    if(seen.has(id))return false;
    seen.add(id);
    return true;
  });
  const rows=live.concat(extra);
  const distance=new Map();
  for(const p of rows){
    const point=p.center||p.geometry?.[0]||p;
    const [a,b]=frame.position(point.lat,point.lon);
    distance.set(p,Number.isFinite(a+b)?(a-x)**2+(b-z)**2:Infinity);
  }
  return rows.sort((a,b)=>distance.get(a)-distance.get(b));
}

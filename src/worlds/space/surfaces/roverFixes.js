// NASA MMGIS published drive endpoints. Retain the last confirmed sol if
// the public feed is unavailable. Never extrapolate between reports.
const missions=[
  ['M20','Perseverance',2072,18.43556365,77.23274418,-10.5892],
  ['MSL','Curiosity',5109,-4.82914945,137.3896942,138.99]
];
export function roverPins(){
  return missions.map(([id,name,sol,lat,lon,yaw])=>({id,name:name+' · Sol '+sol,sol,lat,lon,yaw,...reports.get(id)}));
}
const reports=new Map();
export function updateRovers(sites,signal,invalidate){
  for(const [id,name] of missions){
    const site=sites.find(s=>s.id===id);
    if(!site)continue;
    const previous=reports.get(id);
    if(previous)Object.assign(site,previous);
    if(previous&&Date.now()-previous.checked<3600000)continue;
    fetch('https://mars.nasa.gov/mmgis-maps/'+id+'/Layers/json/'+id+'_waypoints.json',
      {signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache'})
      .then(r=>{if(!r.ok)throw Error(r.status);return r.json();})
      .then(({features})=>{
        let best;
        for(const {properties:p} of features){
          if(!Number.isInteger(p?.sol)||p.sol<(best?.sol??site.sol)||
            !Number.isFinite(p.lat)||!Number.isFinite(p.lon)||
            Math.abs(p.lat)>90||Math.abs(p.lon)>180||
            (id==='M20'?p.final!=='y':p.drive_type!=='final'))continue;
          best=p;
        }
        if(!best||signal.aborted)return;
        const {lat,lon,sol}=best;
        const report={lat,lon,sol,yaw:Number.isFinite(best.yaw)?best.yaw:0,name:name+' · Sol '+sol,checked:Date.now()};
        reports.set(id,report);
        Object.assign(site,report);invalidate();
      }).catch(e=>{if(!signal.aborted)console.warn('[space] rover waypoint',id,e);});
  }
}

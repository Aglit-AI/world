// Public projection of independent world-tier0-v1 receipts. Never expose
// private evidence. Only reviewed arrival positions, never footprint centers.
// Remove entries when the scene or floor plan changes pending a fresh review.
const published=[];
const ids=new Set();
export const reviewedPlaces=published.filter(p=>{
  const [lat,lon]=p.loc||[];
  if(!p.buildingId||!p.name||ids.has(p.buildingId)||p.tier!==0||p.status!=='pass'||
    !p.revisionDigest||!p.mapRevision||!p.reviewedAt||!p.labelsVerified||
    !Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>85||Math.abs(lon)>180)return false;
  ids.add(p.buildingId);
  return true;
});

// Keep each owner's list separate so a failed optional import does not
// prevent travel to other places. Load these only when opening the map.
let pending;
export function artistPlaces(){
  return pending??=Promise.allSettled([
    import('./tierZeroMcMaster.js'),
    import('./tierZeroTaiwan.js'),
    import('./tierZeroAmazon.js'),
    import('./tierZeroIran.js'),
    import('./tierZeroArtWalks.js'),
    import('./tierZeroMonuments.js'),
    import('./tierZeroTours.js'),
    import('./tierZeroStanford.js'),
    import('./tierZeroCaltech.js'),
    import('./tierZeroWellesley.js'),
    import('./tierZeroMalls.js'),
    import('../worlds/earth/regions/us/berkeley/tierZeroBerkeley.js'),
    import('./tierZeroDavis.js'),
    import('./tierZeroUsc.js'),
    import('./tierZeroOffices.js'),
    import('./rubyHill.js'),
  ]).then(results=>{
    const rows=new Map();
    for(const result of results){
      if(result.status!=='fulfilled'){pending=null;continue}
      if(!Array.isArray(result.value.places))continue;
      for(const p of result.value.places){
        if(p?.tier!==0||!['draft','pass'].includes(p.status)||
           typeof p.buildingId!=='string'||!p.buildingId.trim()||
           typeof p.name!=='string'||!p.name.trim()||
           !Array.isArray(p.loc)||p.loc.length!==2||!p.loc.every(Number.isFinite)||
           Math.abs(p.loc[0])>85||Math.abs(p.loc[1])>180||!Number.isFinite(p.yaw)||
           !(p.outdoor===true||typeof p.floorMapId==='string'&&p.floorMapId.trim()))continue;
        const pass=p.status==='pass'&&p.revisionDigest&&p.mapRevision&&p.reviewedAt&&p.labelsVerified===true;
        if(!pass&&p.status==='pass'||ids.has(p.buildingId)||rows.get(p.buildingId)?.status==='pass')continue;
        rows.set(p.buildingId,{...p,draftFloor:!pass});
      }
    }
    return [...rows.values()];
  });
}

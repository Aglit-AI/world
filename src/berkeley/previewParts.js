// Only replace drawing functions. Never import the running district, tile
// scheduler, game state or a module named by an arbitrary log line.
const draws={
  fieldRenderer:'align',
  facades:'buildingStyle windowRows facade',
  streetfront:'streetfront',
  measured:'measuredShell',
  wallDetail:'wallFinish',
  architecture:'palette',
  heritage:'heritage heritageRoof heritageWall',
  timberHall:'hallRoof hallWall',
  parts:'structuralWall staircase',
  details:'decorate',
  amenities:'recreation frontage storefront',
  shops:'recipe tenant fitShops',
  signs:'shopSigns',
  monument:'monument',
  railway:'track',
  viaduct:'renderDeck',
  cemetery:'cemeteryMarkers',
  townsend:'townsendFront townsendWall',
  enclave:'enclaveEdge enclaveWest',
  rh590:'rhCorner rhWall',
  lafayette200:'identifyLafayette lafayetteWall',
  campanile:'campanile',
  stanleyHall:'stanleyHall',
  campbellHall:'campbellHall',
  fittedHall:'fittedHall',
  physicsNorth:'physicsNorth physicsConnector',
  physicsSouth:'physicsSouth',
  campusFronts:'campusStyle campusFront',
  westCampus:'westStyle westCampus',
  northGateHall:'northStyle northGateHall',
  gianniniArt:'gianniniStyle gianniniArt',
  anthonyArt:'anthonyStyle anthonyArt',
  havilandArt:'havilandStyle havilandArt',
  minorPilot:'minorStyle minorPilot',
  durantArt:'durantStyle durantHall',
  philosophyArt:'philosophyStyle philosophyArt',
  mclaughlin:'mclaughlin',
  foothill:'dormWall',
  surveyRoof:'surveyRoof',
  roadSigns:'placeRoadSigns',
  streetFurniture:'placeFurniture'
};
// Relative ESM imports are pinned to their snapshot. Reimport the callers
// of a changed helper as well, including indirect callers like Lafayette.
const callers={
  facades:['streetfront','measured'],streetfront:['lafayette200'],
  eastAsian:['campusFronts'],surveyRoof:['westCampus','northGateHall','anthonyArt','havilandArt','minorPilot','philosophyArt','durantArt'],
  athletics:['amenities'],displays:['amenities'],shops:['amenities']
};
const movedDrawings={
  "architecture": "worlds/earth/architecture/architecture.js",
  "facades": "worlds/earth/architecture/facades.js",
  "wallDetail": "worlds/earth/architecture/wallDetail.js",
  "surveyRoof": "worlds/earth/architecture/roofs/surveyRoof.js",
  "railway": "worlds/earth/streets/railway.js",
  "roadSigns": "worlds/earth/streets/roadSigns.js",
  "streetFurniture": "worlds/earth/streets/streetFurniture.js",
  "streetfront": "worlds/earth/streets/streetfront.js",
  "campusFronts": "worlds/earth/regions/us/berkeley/campusFronts.js"
};
const drawingPath=key=>movedDrawings[key]??('berkeley/'+key+'.js');
export function drawingEntries(files){
  const entries=new Set();
  function include(key){
    if(entries.has(key))return;
    if(Object.hasOwn(draws,key))entries.add(key);
    for(const caller of callers[key]||[])include(caller);
  }
  for(const key of new Set([...Object.keys(draws),...Object.keys(callers)])){
    const path='src/'+drawingPath(key);
    if(files.delete(path))include(key);
  }
  return entries;
}

export async function installDrawings(entries,base,preview,imports){
  const next=new Map();
  for(const key of entries){
    const file=drawingPath(key),count=imports.get(file)||0;
    if(count>=24)throw Error('Preview import limit for '+key);
    imports.set(file,count+1);
    const mod=await import(base+'src/'+file);
    for(const name of draws[key].split(' ')){
      if(typeof mod[name]!=='function'||mod[name].constructor.name!=='Function')
        throw Error('Missing synchronous renderer '+name);
      next.set(name,mod[name]);
    }
  }
  // Publish related bindings in one synchronous step after all imports pass.
  const active=preview.drawings??=new Map();
  for(const [name,fn] of next)active.set(name,{fn,prior:active.get(name)?.fn});
  preview.artId=base.split('/')[2];
  preview.invalidateArt?.(next);
}

// Location matchers run on every incoming outline. Only their successful
// wall draws own visible geometry. Keep the matchers hot for new outlines.
const matchers=new Set(['townsendFront','enclaveEdge','rhCorner','identifyLafayette',
  'campusStyle','northStyle','westStyle']);
// Each synchronous bake records the functions it actually used. Never keep
// mesh trees or a history of visited streets in the watcher.
export function bindings(preview,original){
  if(!preview)return original;
  const result={};
  for(const [name,draw] of Object.entries(original)){
    result[name]=(...args)=>{
      const job=preview.drawing;
      if(!job)return draw(...args);
      if(!matchers.has(name))job.used.add(name);
      const change=job.hot&&preview.drawings?.get(name);
      if(!change)return draw(...args);
      try{return change.fn(...args)}
      catch(error){
        if(change.prior)preview.drawings.set(name,{fn:change.prior});
        else preview.drawings.delete(name);
        preview.partFailed=true;
        throw error;
      }
    };
  }
  return result;
}
export function captureDraws(preview,hot,draw){
  if(!preview){draw();return}
  const used=new Set(),before=preview.drawing;
  preview.drawing={hot,used};
  try{draw();return used}
  finally{preview.drawing=before}
}
export function affected(used,changed){
  if(used&&changed)for(const name of used)if(changed.has(name))return true;
  return false;
}
// Only walk buffers while staging a hot replacement. Invalid transforms
// or vertex positions can pass JavaScript syntax checks and poison culling.
export function validateDraw(group,previous){
  let visible=false;
  function finite(array,end){
    for(let i=0;i<end;i++)if(!Number.isFinite(array[i]))throw Error('Invalid scenery coordinates');
  }
  group.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const position=mesh.geometry?.attributes.position;
    if(!position?.count||!mesh.material)return;
    if(mesh.isInstancedMesh){
      if(!mesh.count)return;
      finite(mesh.instanceMatrix.array,mesh.count*16);
    }else finite(position.array,position.array.length);
    visible=true;
  });
  if(!visible&&previous){
    // Street surfaces can belong to an external pavement patch. A nested
    // Group by itself is not evidence that we would lose a rendered mesh.
    let hadMesh=false;
    previous.traverse(m=>{
      if(m.isMesh&&m.geometry?.attributes.position?.count&&m.material&&
        (!m.isInstancedMesh||m.count))hadMesh=true;
    });
    if(!hadMesh)return;
  }
  if(!visible)throw Error('Empty scenery replacement');
}
export function swapped(preview,kind,at,before,after,id=preview.artId,roots){
  // Visual feedback must never roll back a successfully mounted batch.
  if(roots&&preview.shimmer)try{preview.shimmer(roots)}catch(e){console.warn('[preview] shimmer',e)}
  preview.lastPartSwap={id,kind,at,before,after,count:(preview.lastPartSwap?.count||0)+1};
}

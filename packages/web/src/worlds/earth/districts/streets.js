import {refineRoads,addRails} from './roadEvidence.js';
import {roadDividers} from './roadDividers.js';
import {carriageway} from './roadLayout.js';
import {arrivalSurrounds} from './luckySurrounds/index.js';
import {gulchSite} from './zooGulch.js';
import {bongoSite} from './zooBongo.js';
import {snowSite} from './zooSnowLeopard.js';
import {gardenSite} from './zooGarden.js';
import {mandrillSite} from './zooMandrills.js';
import {lionSite} from './zooLions.js';
import {rhinoSite} from './zooRhino.js';
import {lemurSite} from './zooLemurs.js';
import {familyFarm} from './zooFarm.js';
import {burrowSites} from './zooBurrows.js';
import {exhibitWater,zooRails,zooPoolMask} from './zooPools.js';
import {penguinMask} from './penguinIsland.js';
import {friendSite} from './friendPlayground.js';
import {preserveTreeFits,formerHighway,bikeParking,sunsetSites,sloatStops,duneCover,dunePlants} from './sunsetDunes.js';
import {gilmanShore} from './gilmanShore.js';
import {popularTile} from './popularGeography.js';
import {requestPaint,attachPaint} from './roofArchive.js';
import {campusGrounds} from './campusGrounds.js';
import {puma,pumaTrees} from './tiputini.js';
import {snowClimate} from './snowClimate.js';
import {mountainCover,mountainFeatures} from './mountainViews.js';
import {kaesongArea} from './kpKaesong.js';
import {reviewedShells} from '../../../buildings/architecture/houseDistricts.js';
import {memorialClearance} from '../regions/korea/koreaMemorials.js';
import {handmade,preserved} from './handmade.js';
import {coversJacobs,jacobsClear} from './jacobsPlan.js';
import {coversKash,clearKash,duplicateKash,addressPoint as kashPoint} from './kashPlan.js';
import {churchSite,coversChurch,reserveChurch} from './livingWater.js';
import {updateCapture} from './captureOptIn.js';
import {wallDistance} from './mutianyuPath.js';
import {localArtBatches} from './artLibrary.js';
import {outdoorArt,tileArt,maskedArt} from './outdoorArt.js';
import {lowerSproulBuilding} from './sproulFootprints.js';
import {channel,creekSection,sectionDepth} from './creeks.js';
import {cemeteryAt,cemeteryPlots} from './cemetery.js';
import {treeClearance} from '../ecology/treeSpace.js';
import {inventoryTrees} from '../ecology/plantIdentity.js';
import {archRoofs,archTrees} from './archFrontage.js';
import {downtownPlants} from './downtownPlants.js';
import {plantRadius} from '../ecology/plants.js';
import {sanctuaryPlants} from '../ecology/plantIdentity.js';
import {woodlandBlock} from './visits/pyongyangWoods.js';
import {hillPlanting} from './visits/moranWoodland.js';
import {mappedTreeKind,mergePlanting,specimen} from '../ecology/planting.js';
import {placeRoadSigns} from '../streets/roadSigns.js';
import {placeFurniture} from '../streets/streetFurniture.js';
import {bindings,captureDraws,affected,swapped,validateDraw} from './previewParts.js';
import {streetNetwork,mappedWalks} from './markings.js';
import {crossingPlan,shibuyaLandscape,clearShibuyaWalks} from './shibuyaCrossings.js';
import {furnish,roadPoint} from '../streets/roadside.js';
import {busSigns} from './busSigns.js';
import {indexStreetNames} from './streetNames.js';
import {minFootprint,structuralParts,towerParts,pedestrianDeck} from '../../../buildings/architecture/parts.js';
import {supplement,coverage,bindFootprint,captureCoverage} from './coverage.js';
import {tradition,palaceFrame,taiheWings,seoulRanges} from './timberHall.js';
import {fillOutlines,authoredParts,installed,blocksHouse} from './outline.js';
import {muniStops} from './muniStops.js';
import {lineService} from './lineService.js';
import {trains} from '../streets/railway.js';
import {cars} from './cars.js';
import {fitDecks} from './viaduct.js';
import {horizon,skyline,railView} from './skyline.js';
import {ortho} from './ortho.js';
import {visitEvidence,attributes,architecturalTags,applyFinishes,metres} from './attributes.js';
import {coverBuilder,coverAt} from './cover.js';
import {plateau} from './plateau.js';
import {tenant} from './shops.js';
import {neighborhoodGrid} from './neighborhoodGrid.js';
import {estimateHeights} from './heightEstimates.js';
import {characterize,previewFinishes} from '../../../buildings/architecture/architecture.js';
import {infill} from './infill.js';
import * as T from 'three';
import {identity} from './details.js';
import {mapName,arrivalAlias} from '../../../locality.js';
import {tileBatches} from './vector.js';
import {busyFrames,compactGraphics} from '../../../rendering/quality/index.js';

import {N,projection,polarRow,packEnd} from '../geography/projection.js';
const antarcticStart=polarRow(-63),antarcticCircle=polarRow(-66.56);
// Only Dev requests the known, versioned index. Production never loads
// experimental visits. Leave discovery off the critical startup path.
let visitIndex;
// A failed module import can stay rejected for the document lifetime.
// Recover the generated data only, once per shared promise. Never evaluate
// another module or consult the latest build after a server restart.
async function recoverVisitIndex(error){
  if(!(error instanceof TypeError)||location.origin!=='https://world.dev.aglit.ai'||
     !document.getElementById('dev-version')||!import.meta.resolve)throw error;
  const url=new URL(import.meta.resolve('./visitIndex.js'));
  const digest=/^\?h=([0-9a-f]{64})$/.exec(url.search)?.[1];
  if(!digest||url.origin!==location.origin||url.pathname!=='/m/src/worlds/earth/districts/visitIndex.js'||url.hash)throw error;
  // Allow one supervised restart window, off the normal import path.
  await new Promise(done=>setTimeout(done,4000));
  const response=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error',
    referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw error;
  const bytes=await response.arrayBuffer();
  const sha=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  if(Array.from(sha,n=>n.toString(16).padStart(2,'0')).join('')!==digest)throw error;
  const text=new TextDecoder().decode(bytes).trim();
  const prefix='// Generated by node tools/index-visits.mjs. Dev only.\nexport const visitTiles=';
  if(!text.startsWith(prefix)||!text.endsWith(';'))throw error;
  return {visitTiles:JSON.parse(text.slice(prefix.length,-1))};
}
function missingScenery(error){
  if(document.getElementById('dev-version')){
    console.warn('[world] Location artwork unavailable',error);
    window.dispatchEvent(new Event('world:missing-scenery'));
  }
  return null;
}
const buildingSeed=(lat,lon)=>(Math.imul(Math.round(lat*1e5),73856093)^Math.imul(Math.round(lon*1e5),19349663))>>>0;
const cell=128,key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
const campus=(x,z)=>x>=-495&&x<=335&&z>=-435&&z<=345;
const surveyedBuilding=(x,z)=>campus(x,z)||lowerSproulBuilding(x,z);
const center=ring=>ring.reduce(([a,b],[x,z])=>[a+x/ring.length,b+z/ring.length],[0,0]);
const area=r=>r.reduce((s,[x,z],i)=>s+x*r[(i+1)%r.length][1]-z*r[(i+1)%r.length][0],0)/2;
function* footprints(cells){
  for(const part of cells.values())yield* part.houses;
}
// Late outlines only need these indexes. Do not keep the full tile decoder,
// road network and temporary vegetation and drawing lists in their closure.
function parcelMatcher(parcels,courts,inside,x0,z0,span){
  return function applyParcels(groups){
    for(const [k,{houses}] of groups)for(const {paths,info} of parcels.get(k)||[]){
      for(const h of houses){
        if(h.size<160||h.kind&&h.kind!=='school'||h.x<x0||h.z<z0||h.x>=x0+span||h.z>=z0+span)continue;
        let within=false;
        for(const ring of paths)if(inside(h.x,h.z,ring))within=!within;
        if(!within)continue;
        if(!h.kind)Object.assign(h,{kind:info.kind,style:info.style});
        if(h.kind!=='school')continue;
        if(h.rim.length>1||courts.some(([,x,z])=>Math.hypot(h.x-x,h.z-z)<225))h.quad=true;
        if(h.unknown&&h.height===5&&h.size>=440&&!h.levels){
          h.height=h.size>1400?12:8.4;h.levels=h.size>1400?3:2;
        }
      }
    }
  };
}
// Don't run an entire urban tile between two input events. Abandon
// partially decoded streets if the player has since left this district.
async function parse(buf,x0,z0,span,inside,preview,signal,surveyedBuilding,restoreOutline,bukchonTile,reviewShell,roadFrame,grid,paintTask){
  const areaHeight=grid?h=>grid(...roadFrame.coords(h.x,h.z)):null;
  // Bukchon-ro beside 사우디대사관. OpenFreeMap 20261220_080001_pt
  // 14/13971/6343 feature 11191735432 is a service drive with layer=1.
  // It leaves the street, doubles back and crosses no lower road.
  // Match both ends and the bend in tile units. Keep explicit bridges.
  function bukchonDrive(path){
    const at=(p,x,z)=>Math.abs((p[0]-x0)*4096/span-x)<.5&&Math.abs((p[1]-z0)*4096/span-z)<.5;
    const a=path[0],b=path[path.length-1];
    return ((at(a,966,2961)&&at(b,1062,2952))||(at(b,966,2961)&&at(a,1062,2952)))&&
      path.some(p=>at(p,1060,3026));
  }
  const undergroundNetwork=preview?null:streetNetwork(roadFrame);
  // Yield between decode slices even when scheduler.yield can resume
  // repeatedly before paint. A hidden or suspended tab still makes progress.
  const slice=()=>busyFrames()?1:2;
  let until=performance.now()+slice();
  async function giveTime(){
    if(globalThis.document?.visibilityState==='visible'&&globalThis.requestAnimationFrame){
      await new Promise(resolve=>{
        const id=requestAnimationFrame(()=>{
          clearTimeout(timer);
          setTimeout(resolve,0);
        });
        const timer=setTimeout(()=>{cancelAnimationFrame(id);resolve()},80);
      });
    }else if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
    else await new Promise(resolve=>setTimeout(resolve,0));
    if(signal.aborted)throw signal.reason;
    until=performance.now()+slice();
  }
  const network=streetNetwork(roadFrame);
  const column=(Math.round(roadFrame.ox+x0/span)%N+N)%N,row=Math.round(roadFrame.oz+z0/span);
  let survey;
  if(!preview){
    try{
      const {roadSurvey}=await import('./roadSurvey.js');
      survey=roadSurvey(column+','+row,roadFrame);
    }catch(e){missingScenery(e)}
    if(signal.aborted)throw signal.reason;
  }
  const cover=coverBuilder(x0,z0,span,row<packEnd,column+N*row);
  // Optional regional data. Keep the vector tile playable on load failure.
  let fallback,restoreBuilding,inDprk;
  if(column>=13844&&column<=14140&&row>=6019&&row<=6338){
    [fallback,restoreBuilding,inDprk]=await Promise.all([
      import('../regions/korea/koreaLand.js').then(m=>m.koreaLand(column,row)).catch(missingScenery),
      import('../regions/korea/koreaBuildings.js').then(m=>m.koreaBuildings(column,row,x0,z0,span)).catch(missingScenery),
      import('./dprkBoundary.js').then(m=>m.inDprk).catch(missingScenery)
    ]);
  }
  if(signal.aborted)throw signal.reason;
  let midlandWalk;
  const cells=new Map(),hidden=[],names=[],features=[],landmarks=[],stations=[],tracks=[];
  // Rasterize the area once. Roads, water, sports fields and homes always
  // take priority over a park boundary, regardless of layer order.
  if(!preview&&column===2616&&(row===6334||row===6335))dunePlants(row,x0,z0,span,at);
  const grounds=campusGrounds();
  const vegetation=[],clearings=[],routes=[],places=[],districts=[],cemeteries=[];
  function paint(paths,shade,width=0){clearings.push({paths,shade,width})}
  function at(x,z){
    const k=key(x,z);
    if(!cells.has(k))cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    return cells.get(k);
  }
  function owns(x,z){return x>=x0&&z>=z0&&x<x0+span&&z<z0+span}
  // Preserve the existing name and kind for scoring and map searches.
  // Only rows with an alternate display spelling need extra metadata.
  function addName(tags,row){
    const alias=arrivalAlias(tags,row[0]);
    if(alias)row[8]=alias;
    names.push(row);
  }
  // In these OpenFreeMap tiles, ramp tips precede their
  // simplified through spans. Require both features before splitting.
  const joins=column===2621&&row===6333?[
    // 3946914792 → 288436600
    {end:-1,tip:[3114,1867],near:[3102,1785],kind:'secondary',a:[3228,1859],b:[3099,1868]}
  ]:column===14358&&row===6508?[
    // 1486543042 → 1486542922 and 4083279782 → 280638752
    {end:-1,tip:[2513,20],near:[2499,63],kind:'motorway',a:[2493,139],b:[2527,-64]},
    {end:0,tip:[1915,298],near:[2125,314],kind:'motorway',a:[1700,268],b:[2079,321]}
  ]:column===14358&&row===6506?[
    // 9133882572 → 3074209172. The second merge (1517984902 →
    // 2200216622) is between two one-way ramps above layer 1 rail.
    {end:-1,tip:[12,1421],near:[41,1441],kind:'motorway',a:[553,1677],b:[-64,1385]},
    {end:-1,tip:[1199,1463],near:[1189,1482],kind:'motorway',a:[1194,1480],b:[1204,1449],layer:2,toRamp:true}
  ]:null;
  // Campus Road over I-10, z14 2813/6541. The transportation bridge
  // footprint and three sidewalk lines describe ONE 22–29 m structure.
  // Require the actual polygon before folding pavement into its two spans.
  let campusDeck=false;
  const localKey=([x,z])=>Math.round((x-x0)*4096/span)+','+Math.round((z-z0)*4096/span);
  const roofFaces=[];
  // 유화문, southwest of Geunjeongmun. OpenFreeMap 14/13970/6344.
  // The four flat map components partition the same parent exactly.
  // Two have six vertices. Keep the generic hip detector unchanged.
  const yuhwaKeys=column===13970&&row===6344?[
    '3402,414 3429,415 3428,456 3400,455',
    '3400,455 3409,447 3420,447 3428,456',
    '3428,456 3420,447 3414,447 3414,424 3422,424 3429,415',
    '3402,414 3429,415 3422,424 3410,424',
    '3402,414 3410,424 3414,424 3414,447 3409,447 3400,455',
  ]:null;
  const yuhwaPieces=yuhwaKeys?new Map():null;
  const yuhwaKey=([x,z])=>Math.round((x-x0)*4096/span)+','+Math.round((z-z0)*4096/span);
  const deck=pedestrianDeck(inside);
  const walkEnds=[],lowWalks=[];
  const batches=tileBatches(buf,x0,z0,span,(layer,type,tags,paths)=>{
    if(!paths[0]?.length)return;
    // Reflecting Absence. OpenFreeMap marks the two waterfall basins
    // as lakes. Exclude those ways before both preview and full cover
    // so schools, swimming and casting agree with the handmade voids.
    if(column===4823&&row===6160&&layer==='water'&&
       (tags.id===697722178||tags.id===697722181))return;
    if(column===2813&&row===6541&&layer==='transportation'&&tags.class==='bridge'&&
       paths.some(p=>['3688,2226','3643,2057','3614,1954','3663,1928','3743,2213'].every(k=>p.some(q=>localKey(q)===k))))campusDeck=true;
    if(layer==='transportation')deck.transport(type,tags,paths);
    // Preserve art POIs for M, including when the subtype is more precise.
    const poiKind=layer==='poi'&&/^(artwork|sculpture|statue|bust|memorial)$/i.test(tags.subclass)
      ?tags.subclass:tags.class;
    if(layer==='landuse'&&type===3)grounds.add(tags.class,paths);
    // A horizon tile needs the land mask, silhouettes and ribbons only.
    // Keep its original bytes so arrival never requires another download.
    if(preview&&layer!=='building'&&!(layer==='transportation'&&type===2)){
      if(type===3)cover.add(layer,tags,paths);
      const title=mapName(tags);
      if(title&&(layer==='poi'||layer==='place'||layer==='park'||layer==='mountain_peak')){
        const [x,z]=paths[0][0];
        const board=layer==='poi'&&tags.class==='information'&&tags.subclass==='board';
        if(owns(x,z))addName(tags,[title,x,z,layer!=='poi',board?'skip':layer,undefined,undefined,poiKind]);
      }
      return;
    }
    // Only an individual, typed tree point can confirm a palm here.
    if(type===1&&(tags.natural==='tree'||tags.class==='tree'||tags.subclass==='tree')){
      const kind=specimen(mappedTreeKind(tags),tags);
      for(const [[x,z]] of paths)if(owns(x,z)&&!campus(x,z))at(x,z).trees.push([x,z,'mapped',kind]);
    }
    if(!tags.name)tags.name=mapName(tags)||tags['name:fr'];
    const displayName=tags.name&&mapName(tags);
    if(layer==='mountain_peak'&&tags.class==='volcano'){
      const [x,z]=paths[0][0];
      if(owns(x,z))features.push({kind:'volcano',x,z,name:tags.name});
    }
    if(tags.name&&['park','landuse','water_name','waterway','mountain_peak','aerodrome_label','building'].includes(layer)){
      const ring=paths[0];
      // Keep the true outline for walk-in detection. Clip ownership is
      // assigned to the whole area, rather than an arbitrary perimeter vertex.
      const [x,z]=ring[Math.floor(ring.length/2)];
      const kind=layer==='mountain_peak'?tags.class:layer;
      if(type===3||owns(x,z))addName(tags,[displayName,x,z,layer!=='building'&&layer!=='landuse',kind,undefined,type>=2?paths:null]);
    }
    // Unnamed street nodes still matter when a survey is unavailable or
    // the player is inside the home campus's bundled-data window.
    if(type===1&&(layer==='poi'||layer==='transportation')){
      const k=tags.subclass||tags.class;
      const t=tags.class==='bus'||k==='bus_stop'?{...tags,highway:'bus_stop'}:
        k==='parking_entrance'||k==='parking'||tags.class==='parking'?{...tags,amenity:'parking'}:
        /^(stop|crossing|traffic_signals|street_lamp)$/.test(k)?{...tags,highway:k}:tags;
      for(const [[x,z]] of paths){
        if(!owns(x,z))continue;
        if(column===2616&&row===6333&&k==='bicycle_parking'){
          const rack=bikeParking(x,z,x0,z0,span);
          if(rack)at(rack.x,rack.z).sites.push(rack);
        }
        const p=roadPoint(t,x,z);
        if(p)(at(x,z).roadside??=[]).push(p);
      }
    }
    if(layer==='poi'&&paths[0]?.length){
      const [x,z]=paths[0][0],info=identity(tags);
      if(tags.name&&(tags.class==='railway'||['train_station','tram_stop','halt','railway_station'].includes(tags.subclass))&&
          !['entrance','subway_entrance'].includes(tags.subclass))stations.push({name:tags.name,x,z});
      // Use the actual landmark feature. Transit stops and offices often share its name.
      const type=tags.class==='monument'&&/^tour eiffel$/i.test(tags.name)?'lattice':
        tags.class==='monument'&&/^arc de triomphe(?: de l.étoile)?$/i.test(tags.name)?'arch':
        tags.class==='attraction'&&/^(東京タワー|tokyo tower)$/i.test(tags.name)?'broadcast':null;
      if(type)landmarks.push({kind:'monument',type,x,z,name:tags.name});
      if(info)places.push({x,z,...info});
    }
    if(tags.name&&layer==='transportation_name'&&type===2&&
       !['service','track','rail','path'].includes(tags.class)){
      for(const path of paths)if(path.length>1){
        const [a,b]=path[Math.floor(path.length/2)];
        addName(tags,[displayName,a,b,false,'street',undefined,[path]]);
      }
      return;
    }
    if(tags.name&&['poi','place','transportation_name'].includes(layer)){
      const [x,z]=paths[0][Math.floor(paths[0].length/2)];
      const skip=layer==='transportation_name'||['bus','entrance','information','parking','bicycle_rental','toilets','bench','waste_basket'].includes(tags.class);
      if(owns(x,z))addName(tags,[displayName,x,z,layer==='place'||/^(station|railway|hospital|university|college|airport|museum|park|stadium|library|town_hall|attraction|castle|school)$/.test(tags.class)||/^(station|hospital|university|museum|park|stadium|library|town_hall|attraction|castle)$/.test(tags.subclass),skip?'skip':layer==='poi'&&(/(_store|_shop)$/.test(tags.class)||/^(shop|bakery|restaurant|cafe|fast_food|bar|pub|supermarket|pharmacy|clothing|hairdresser|convenience|hotel|bank|ice_cream|dentist|books|florist|grocery|laundry|bicycle|optician|beauty)$/.test(tags.class)||['market','restaurant','cafe','clinic','bank','hotel'].includes(identity(tags)?.kind))?'shop':layer,undefined,undefined,poiKind]);
    }
    if(type===3&&!preview){
      cover.add(layer,tags,paths);
      const group=tags.class;
      if(layer==='landcover'&&['grass','grassland','meadow'].includes(group))
        vegetation.push({paths,shade:'#555'});
      if(layer==='landuse'&&['school','university','college','industrial','hospital','retail'].includes(group)){
        if(['school','university','college'].includes(group))vegetation.push({paths,shade:'#444'});
        const info=identity(tags);
        if(info)for(const ring of paths){
          if(area(ring)<=0)continue;
          const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
          const u=Math.floor(Math.max(x0,Math.min(...xs))/cell),v=Math.floor(Math.min(x0+span,Math.max(...xs))/cell);
          const r=Math.floor(Math.max(z0,Math.min(...zs))/cell),t=Math.floor(Math.min(z0+span,Math.max(...zs))/cell);
          districts.push({u,v,r,t,paths,info});
        }
      }
      if(layer==='landuse'&&group==='track'&&paths.length>1){
        // Some sources also send the inner and outer loops separately.
        // A closed track is the annulus, not either of those solid disks.
        let site;
        for(const ring of paths){
          const size=area(ring);
          if(size>0){
            const [x,z]=center(ring);
            site=size>160&&owns(x,z)&&!campus(x,z)?{kind:group,ring,x,z,holes:[]}:null;
          }else if(site&&size< -45){
            if(!site.holes.length)at(site.x,site.z).sites.push(site);
            site.holes.push(ring);
          }
        }
      }
      if(layer==='landuse'&&['pitch','playground'].includes(group)){
        for(const ring of paths){
          if(area(ring)<45)continue;
          const [x,z]=center(ring);
          if(column===2616&&(row===6334||row===6335)&&group==='pitch'&&
             ring.some(([a,b])=>Math.abs((a-x0)*4096/span-2350)<1&&
               Math.abs((b-z0)*4096/span-(row===6334?4051:-45))<1))continue;
          if(owns(x,z)&&!campus(x,z))at(x,z).sites.push({kind:group,ring,x,z});
        }
      }
      const dense=layer==='landcover'&&['wood','forest','scrub'].includes(group);
      const cemetery=[group,tags.subclass,tags.landuse,tags.amenity].some(key=>
        key==='cemetery'||key==='grave_yard'||key==='graveyard');
      if(cemetery)cemeteries.push(paths);
      if(cemetery||dense||layer==='park'||(layer==='landuse'&&['park','forest','recreation_ground','garden','orchard'].includes(group))){
        vegetation.push({paths,shade:group==='scrub'?'#ddd':dense?'#fff':group==='garden'?'#bbb':group==='orchard'?'#aaa':'#999'});
      }
      if(['water','building'].includes(layer)||['pitch','stadium','playground','track','parking','sand','ice','rock','sports_centre'].includes(group))paint(paths,'#000',2);
    }
    if(layer==='building'&&type===3){
      if(tags.hide_3d&&(tags.render_min_height>0||!(tags.render_height>=6)))return;
      const explicit=metres(tags.height??tags['building:height']);
      const mapped=explicit||metres(tags.render_height);
      const support=['column','pillar','post'].includes(tags['building:part']||tags.building);
      const canopy=tags['building:part']==='roof'||tags.building==='roof';
      const lift=metres(tags.min_height??tags['building:min_height'])??metres(tags.render_min_height)??0;
      const levels=Number(tags['building:levels']??tags['building:storeys']??tags['building:stories']??tags.levels);
      const finishes={};
      if(tags['building:colour']||tags['building:color']||tags.colour||tags.color||
         Object.keys(tags).some(k=>/:(?:colour|color|material)$/.test(k)))applyFinishes(finishes,tags);
      let house;
      for(const r of paths){
        if(r.length<3)continue;
        const size=area(r);
        if(size<0){if(house)house.rim.push(r);continue}
        house=null;
        const [x,z]=center(r);
        if(!(size>0)||size<minFootprint&&!((mapped>=4||support&&mapped>=2.4||canopy&&mapped>=2.4)&&size>=.15)||surveyedBuilding(x,z,r)||!owns(x,z))continue;
        const floors=levels>0?Math.min(200,Math.round(levels)):size<105?1:size<330?2:Math.min(6,Math.round(Math.sqrt(size)/10));
        const unknown=!explicit&&(!mapped||mapped===5);
        const height=Math.min(850,Math.max(3,unknown&&levels>0?levels*3.2+1:mapped>0?mapped:3.15*floors+1.25));
        if(preview&&(tags.hide_3d||size<10&&height<9))continue;
        house={x,z,rim:[r],size,height,lift:Math.min(height-.1,lift),
          colour:finishes.colour||null,tile:finishes.tile||null};
        if(reviewShell){
          const district=reviewShell(r,tags,x0,z0,span);
          if(district)house.reviewedShell=district;
        }
        if(support&&size<=16&&mapped>=2.4&&!lift)house.mappedPost=true;
        if(canopy&&lift>=2.4)house.mappedCanopy=true;
        // Midland Park, Lambton Quay. Packed building 11503373670 covers
        // pedestrian way 11650275672. Keep the 4 m roof over the walkway.
        if(column===16146&&row===10258&&mapped===4&&!lift&&!house.reviewedShell&&
           !tags.hide_3d&&!levels&&r.length===5&&
           r.map(([a,b])=>[Math.round((a-x0)*4096/span),Math.round((b-z0)*4096/span)]).join(';')===
             '1075,1053;1078,1045;1084,1048;1039,1155;1033,1152'){
          midlandWalk=house;
        }
        // Preserve explicit non-occupiable components through survey enrichment.
        const component=tags['building:part']||tags.building;
        if(/^(roof|canopy|wall|retaining_wall|stairs|steps|plinth|foundation|platform|pedestal|terrace_slab)$/.test(component))
          house.structureKind=component;
        deck.building(house,tags);
        if(preview){
          house.unknown=unknown;
          if(tags['building:part'])house.previewPart=true;
          house.pitched=height<16;
          if(levels>0)house.levels=floors;
          house.shape=tags['roof:shape']||tags['building:roof:shape'];
          house.roofHeight=metres(tags['roof:height']);
          house.metadata=architecturalTags(tags);
          house.glass=finishes.glass||null;
        }else Object.assign(house,{category:identity(tags),unknown,pitched:height<16,
          metadata:architecturalTags(tags),levels:levels>0?floors:null,
          shape:tags['roof:shape']||tags['building:roof:shape'],roofHeight:metres(tags['roof:height']),
          glass:finishes.glass||null});
        // A single vector feature can contain unrelated buildings. Match
        // each exterior separately before inferring the surrounding block.
        restoreBuilding?.(house,tags,preview);
        if(yuhwaKeys&&(r.length===4||r.length===6)){
          const key=r.map(yuhwaKey).join(' ');
          if(yuhwaKeys.includes(key)){
            const plain=unknown&&!lift&&mapped===5&&!tags.hide_3d&&
              Object.keys(tags).every(k=>k==='render_height'||k==='render_min_height');
            yuhwaPieces.set(key,plain&&!yuhwaPieces.has(key)?house:null);
          }
        }
        if(unknown&&!lift&&mapped===5&&!tags.hide_3d&&r.length>=3&&r.length<=4&&
           Object.keys(tags).every(k=>k==='render_height'||k==='render_min_height')&&
           !installed(house)&&!house.model&&!house.edited&&!house.reviewedShell)
          roofFaces.push(house);
        if(tags.hide_3d)hidden.push(house);
        else at(x,z).houses.push(house);
      }
    }
    if(layer==='waterway'&&type===2&&!tags.intermittent&&tags.brunnel!=='tunnel'&&!tags.tunnel){
      const fallback=({river:7.5,stream:2.6,canal:4.8,ditch:1.15,drain:1.4})[tags.class];
      if(fallback){
        // Use explicit metre widths when they fit the local ribbon index.
        // Larger rivers are defined by bank polygons where available.
        const metres=Number(String(tags.width??'').replace(/ *m$/,''));
        const width=metres>=.3&&metres<=12?metres:fallback;
        routes.push({paths,width:width+1});
        for(const path of paths)channel(path,width,q=>{
          q.river=tags.class==='river';
          creekSection(q,false,p=>{if(owns(p.x,p.z))at(p.x,p.z).sites.push(p)});
        });
      }
    }
    if(layer!=='transportation')return;
    const underground=tags.brunnel==='tunnel'||tags.tunnel==='yes'||tags.location==='underground';
    // Underground lines never mask surface buildings or create curbside stops.
    const bore=underground&&type===2&&!preview;
    if(underground&&!bore)return;
    // Open cuttings and ramps can be below another road without being tunnels.
    const roadClass=String(tags.class||'').replace(/_link$/,'');
    if(!preview&&type===2&&roadClass==='path'&&tags.subclass==='footway'&&
       !underground&&!tags.brunnel&&!tags.bridge&&!tags.indoor&&!tags.tunnel&&
       !Number(tags.level)&&(!tags.location||tags.location==='surface')){
      if(!Number(tags.layer))walkEnds.push(paths);
      else if(Number(tags.layer)===-1)for(const path of paths){
        if(path.length===2&&path.every(([x,z])=>owns(x,z)&&!campus(x,z)))
          lowWalks.push({path,tags});
      }
    }
    if(!bore&&Number(tags.layer)<0&&!/^(motorway|trunk|primary|secondary|tertiary)$/.test(roadClass))return;
    const kind=tags.subclass||tags.class;
    if(type===3&&kind==='pedestrian'){
      paint(paths,'#000',1);
      // Keep holes and the tile clip. The same plaza may cover many blocks.
      let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
      for(const ring of paths)for(const [x,z] of ring){
        left=Math.min(left,x);top=Math.min(top,z);right=Math.max(right,x);bottom=Math.max(bottom,z);
      }
      left=Math.max(left,x0);right=Math.min(right,x0+span);top=Math.max(top,z0);bottom=Math.min(bottom,z0+span);
      const plaza={paths,surface:tags.surface,atGrade:!tags.brunnel&&!tags.bridge&&!(+tags.layer||+tags.level)};
      for(let i=Math.floor(left/cell);i*cell<right;i++)for(let j=Math.floor(top/cell);j*cell<bottom;j++){
        const x=i*cell,z=j*cell;
        if(campus(x+cell/2,z+cell/2))continue;
        at(x,z).sites.push({kind:'plaza',plaza,x0:Math.max(x,left),z0:Math.max(z,top),x1:Math.min(x+cell,right),z1:Math.min(z+cell,bottom)});
      }
      return;
    }
    if(type===3&&kind==='platform'){
      for(const ring of paths){
        if(ring.length<3||area(ring)<2)continue;
        const [x,z]=center(ring);
        if(owns(x,z)&&!campus(x,z))at(x,z).sites.push({kind:'platform',ring,x,z});
      }
      paint(paths,'#000',1);
      return;
    }
    if(type===2)roadLines(paths,tags,roadClass,kind,bore);
  });
  function roadLines(paths,tags,roadClass,kind,bore){
      const rail=tags.class==='rail'||/^(rail|narrow_gauge|tram|light_rail|subway|funicular|preserved|monorail|cable_car)$/.test(kind);
      if(['abandoned','disused','construction','proposed','razed','miniature'].includes(kind))return;
      const roadWidth=({motorway:14,trunk:13,primary:12,secondary:10,tertiary:9,minor:7,service:5,track:3,path:2.3,raceway:9,busway:7})[roadClass];
      const ramp=!!roadWidth&&(+tags.ramp===1||/_link$/.test(kind)||roadClass!==tags.class);
      if(!rail&&!roadWidth&&(bore||kind!=='platform'))return;
      const standardWidth=rail?(kind==='tram'?2.55:3.65):kind==='platform'?3:ramp?Math.min(roadWidth,Number(tags.lanes)>1?7:5.5):roadWidth;
      const dunes=column===2616&&row>=6333&&row<=6335&&roadClass==='path'&&
        tags.subclass==='pedestrian'&&tags.surface==='paved'&&!bore&&!rail;
      if(preview&&(kind==='platform'||standardWidth<3&&!rail&&!dunes))return;
      if(!preview&&!bore&&!dunes)routes.push({paths,width:standardWidth+4});
      for(const path of paths){
        const pair=campusDeck&&tags.brunnel==='bridge'?localKey(path[0])+'/'+localKey(path.at(-1)):'';
        const main=pair==='3718,2219/3676,2066'||pair==='3676,2066/3642,1939';
        if(pair&&kind==='footway'&&['3645,2057/3693,2225','3741,2214/3660,1929','3616,1953/3645,2057'].includes(pair))continue;
        const circuit=roadClass==='raceway'&&((column===8863||column===8864)&&row>=5747&&row<=5748||
          (column===8614||column===8615)&&row>=5852&&row<=5854);
        const extra=!rail&&!bore&&survey?.profile(path,tags,roadClass,ramp);
        const width=main?18:circuit?12:dunes&&formerHighway(row,path,x0,z0,span)?6.8:
          carriageway(standardWidth,roadClass,ramp,Number(tags.lanes)||extra?.lanes);
        if(dunes){
          if(preview&&width<3)continue;
          if(!preview)routes.push({paths:[path],width:width+4});
        }
        const driveway=bukchonTile&&kind==='service'&&+tags.layer===1&&bukchonDrive(path);
        // The compacted walk east of the Metroon (OSM 64089639) lies on
        // the excavation surface. Its layer separates it from the remains.
        // Match the surveyed bends, preserving explicit bridges and rail.
        const agoraWalk=column===9271&&row===6321&&roadClass==='path'&&
          tags.subclass==='footway'&&tags.surface==='unpaved'&&+tags.layer===1&&
          [[2585,859],[2609,858],[2602,923],[2660,927]].every(([a,b])=>
            path.some(([x,z])=>Math.abs((x-x0)*4096/span-a)<.5&&Math.abs((z-z0)*4096/span-b)<.5));
        const bridge=!bore&&(tags.brunnel==='bridge'||(!!tags.bridge&&tags.bridge!=='no')||(+tags.layer>0&&!driveway&&!agoraWalk));
        const layer=bore?-Math.min(6,Math.max(1,Math.abs(Number(tags.layer)||1))):Math.min(4,Math.max(1,+tags.layer||1));
        const route=!preview&&(rail||bridge||bore)?{kind,line:tags.name||tags.ref,service:tags.service,bridge,tunnel:bore,layer,path,length:0,points:[0],stops:[]}:null;
        if(route&&main)route.campusDeck=true;
        if(route&&pair==='3676,2066/3485,2142')route.campusRamp=true;
        // Give the lane network and the deck fitter the same junction.
        if(joins&&route&&bridge&&!rail&&tags.brunnel==='bridge'&&path.length>=2){
          const at=([x,z],[a,b])=>Math.abs((x-x0)*4096/span-a)<.5&&Math.abs((z-z0)*4096/span-b)<.5;
          for(const join of joins){
            if(+tags.layer!==(join.layer??3)||join.toRamp&&+tags.oneway!==1)continue;
            if(ramp&&roadClass==='motorway'&&at(path.at(join.end),join.tip)&&
               at(path.at(join.end===0?1:-2),join.near))join.point=path.at(join.end);
            if(join.point&&ramp===!!join.toRamp&&roadClass===join.kind){
              const i=path.findIndex((p,j)=>j>0&&at(path[j-1],join.a)&&at(p,join.b));
              if(i>0)path.splice(i,0,join.point);
            }
          }
        }
        // Long Bridge, OSM 34218824. Do not match the much steeper
        // Drum Bridge east of the Buddha, or neighbouring park paths.
        if(route&&bridge&&column===2618&&row===6333&&roadClass==='path'&&
           tags.subclass==='footway'&&path.length===2&&+tags.layer===2){
          route.teaGarden=[[1026,95],[999,125]].every(([a,b])=>path.some(([x,z])=>
            Math.abs((x-x0)*4096/span-a)<1.1&&Math.abs((z-z0)*4096/span-b)<1.1));
        }
        // Rungra Bridge 50103110 and the five mapped island links.
        // Tile-local endpoints avoid altering unrelated bridge decks.
        if(route&&bridge&&!rail&&column===13915&&row===6259){
          const pair=[path[0],path[path.length-1]].map(([x,z])=>
            Math.round((x-x0)*4096/span)+','+Math.round((z-z0)*4096/span)).join('/');
          if(pair==='1929,2433/3837,2787'&&path.length===3)route.rungra=true;
          else route.rungraLink=({
            '2224,2488/2411,2692':[21,17,46,33.076,43.968],
            '2411,2692/2535,2545':[17,21,-36,75.108,67.006],
            '2411,2692/2639,2535':[17,null],
            '2812,2595/2763,2135':[21,null,38,26.655,35.976],
            '2724,2124/2411,2522':[null,21,-55,222.021,210.820]
          })[pair];
        }
        // Kumnung's paired bores occupy a single tile. Retain both ends
        // even when the streaming halo only contains one portal.
        if(route&&bore&&!rail&&roadClass==='secondary'&&
           Math.round(roadFrame.ox+x0/span)===13915&&Math.round(roadFrame.oz+z0/span)===6259){
          const at=([x,z],u,v)=>Math.abs((x-x0)*4096/span-u)<.6&&Math.abs((z-z0)*4096/span-v)<.6;
          route.kumnung=(path.length===3&&at(path[0],534,2196)&&at(path[1],972,2279)&&at(path[2],1909,2443))||
            (path.length===2&&at(path[0],1915,2412)&&at(path[1],540,2165));
        }
        // Okryu Bridge, OpenFreeMap 14/13915/6260, way 289975808.
        // Scope cross-section changes to the mapped endpoints and bend.
        if(route&&bridge&&!rail&&roadClass==='primary'&&path.length===3&&
           Math.round(roadFrame.ox+x0/span)===13915&&Math.round(roadFrame.oz+z0/span)===6260){
          const at=([x,z],u,v)=>Math.abs((x-x0)*4096/span-u)<.6&&Math.abs((z-z0)*4096/span-v)<.6;
          // Taedong Bridge, south of the square, OSM way 4915476.
          route.taedong=at(path[1],1345,3704)&&
            ((at(path[0],836,3591)&&at(path[2],2138,3888))||(at(path[2],836,3591)&&at(path[0],2138,3888)));
          route.okryu=at(path[1],2091,611)&&
            ((at(path[0],1450,465)&&at(path[2],2956,797))||(at(path[2],1450,465)&&at(path[0],2956,797)));
        }
        if(rail&&route&&!route.service){
          if(!bore)tracks.push(route);
        }
        const laneTags=extra?{...tags,...extra}:tags;
        const street=!preview&&roadWidth&&!rail&&kind!=='platform'?(bore?undergroundNetwork:network).add(path,width,kind,ramp?{...laneTags,class:roadClass,ramp:1}:laneTags,bridge):null;
        if(street&&circuit)street.road.division='none';
        // Sloat two-way facility, OpenFreeMap 15060813132. Match the bend
        // rather than all cycleways in the zoo and Lake Merced tile.
        // https://www.sfmta.com/projects/sloat-blvd-quick-build-project
        if(street&&column===2616&&row===6335&&kind==='cycleway'&&
           path.some(([x,z])=>Math.abs((x-x0)*4096/span-3451)<.6&&Math.abs((z-z0)*4096/span-226)<.6)){
          street.road.bikeDivider=true;
        }
        for(let i=1;i<path.length;i++){
          const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z,l=Math.hypot(dx,dz);
          if(route){route.length+=l;route.points.push(route.length)}
          if(l<.1)continue;
          // Clip to the tile before subdivision so segments meet across seams.
          let start=0,end=1;
          for(const [pos,delta,min] of [[x,dx,x0],[z,dz,z0]]){
            if(!delta){if(pos<min||pos>=min+span)end=0;continue}
            const lo=(min-pos)/delta,hi=(min+span-pos)/delta;
            start=Math.max(start,Math.min(lo,hi));end=Math.min(end,Math.max(lo,hi));
          }
          if((end-start)*l<.01)continue;
          const n=Math.ceil((end-start)*l/(preview?8:3)),dt=(end-start)/n;
          for(let j=0;j<n;j++){
            const t=start+(j+.5)*dt,u=x+dx*t,v=z+dz*t;
            if(!owns(u,v)||campus(u,v)&&!(roadWidth>=5&&!rail))continue;
            const seg=[u,v,dx*dt,dz*dt,width,j===0,j===n-1];
            const part=at(u,v);
            if(bore){
              seg.push(route,route.points[i-1]+l*t);
              // Porta delle Fonti w183962312 supplies this short passage's masonry.
              if(column===8694&&row===5990&&!rail&&roadClass==='minor'&&path.length===2){
                const atTip=([px,pz],tx,tz)=>Math.abs((px-x0)*4096/span-tx)<.01&&Math.abs((pz-z0)*4096/span-tz)<.01;
                if(atTip(path[0],2752,4040)&&atTip(path[1],2755,4041)||
                   atTip(path[1],2752,4040)&&atTip(path[0],2755,4041))seg.fontiArch=true;
              }
              if(j===0&&start>0)seg.clipStart=true;
              if(j===n-1&&end<1)seg.clipEnd=true;
              if(rail)(part.tunnelRails??=[]).push(seg);
              else if(street){
                seg.road=street.road;seg.distance=seg[8];
                street.segments.push(seg);(part.tunnelRoads??=[]).push(seg);
              }
              continue;
            }
            if(preview)(rail?part.rails:part.roads).push(seg);
            else if(rail){
              const line=[...seg,route,route.points[i-1]+l*t];
              part.rails.push(line);
            }
            else if(kind==='platform')part.sites.push({kind:'platform',x:u,z:v,seg});
            else {
              if(bridge)seg.push(route,route.points[i-1]+l*t);
              // Only clipped continuations are eligible for cross-tile welding.
              if(j===0&&start>0)seg.clipStart=true;
              if(j===n-1&&end<1)seg.clipEnd=true;
              seg.road=street.road;seg.distance=street.points[i-1]+l*t;
              street.segments.push(seg);part.roads.push(seg);
            }
          }
        }
      }
  }
  for(const batch of batches){
    batch();
    if(performance.now()>=until)await giveTime();
  }
  // A negative layer alone can mark a short surface sidewalk at stairs.
  // Require both ends to join mapped surface footways, plus a parallel
  // road edge. Do not promote crossings or open-ended underpasses.
  if(lowWalks.length){
    const nodes=new Set();
    for(const group of walkEnds)for(const line of group)for(const p of line)nodes.add(localKey(p));
    for(const {path,tags} of lowWalks){
      if(!path.every(p=>nodes.has(localKey(p))))continue;
      const [[x,z],[a,b]]=path,dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
      if(len<1||len>24)continue;
      const cx=(x+a)/2,cz=(z+b)/2;
      let beside=false;
      for(let i=Math.floor((cx-10)/cell);i<=Math.floor((cx+10)/cell);i++)
      for(let j=Math.floor((cz-10)/cell);j<=Math.floor((cz+10)/cell);j++){
        const part=cells.get(i+','+j);
        if(!part)continue;
        for(const s of part.roads){
          if(!s.road?.drivable||s[7]||s[4]<5||s[4]>12||s.road.fast)continue;
          const [px,pz,u,v,w]=s,l=Math.hypot(u,v);
          if(!l||Math.abs(u*dx+v*dz)<.96*len*l)continue;
          const along=Math.abs((cx-px)*u+(cz-pz)*v)/l;
          const gap=Math.abs((cx-px)*v-(cz-pz)*u)/l-w/2;
          if(along<=l/2+.5&&gap>=0&&gap<=2.5){beside=true;break}
        }
      }
      if(beside)roadLines([path],{...tags,layer:0},'path','footway',false);
    }
  }
  // Some tiles flatten a whole hipped roof and the parent into five
  // same-height buildings (e.g. Geunjeongmun, 13970/6344). Require the
  // complete directed boundary, two triangular ends and a shared ridge.
  // Keep just the parent for later fitting, visit binding and collision.
  if(roofFaces.length>=5){
    const edge=(a,b)=>a+'|'+b,owners=new Map(),discard=new Set();
    for(const h of roofFaces){
      const r=h.rim[0];
      if(h.rim.length!==1)continue;
      for(let i=0;i<r.length;i++){
        const k=edge(r[i],r[(i+1)%r.length]);
        if(!owners.has(k))owners.set(k,[]);
        owners.get(k).push({h,i});
      }
    }
    for(const body of roofFaces){
      const r=body.rim[0];
      if(r.length!==4||body.rim.length!==1||discard.has(body))continue;
      const faces=r.map((p,i)=>{
        const pair=owners.get(edge(p,r[(i+1)%4]));
        return pair?.length===2&&pair.find(q=>q.h!==body);
      });
      if(!faces.every(Boolean)||new Set(faces.map(q=>q.h)).size!==4)continue;
      const peaks=faces.map(({h,i})=>h.rim[0][(i+2)%h.rim[0].length]);
      if(new Set(peaks.map(String)).size!==2||!peaks.every(p=>inside(...p,r))||
         Math.abs(body.size-faces.reduce((s,q)=>s+q.h.size,0))>.01)continue;
      if(!faces.every(({h,i},j)=>{
        const f=h.rim[0],last=peaks[(j+3)%4];
        return !discard.has(h)&&f[(i+f.length-1)%f.length].toString()===last.toString()&&
          f.length===(String(last)===String(peaks[j])?3:4)&&
          f.length===faces[(j+2)%4].h.rim[0].length;
      }))continue;
      for(const {h} of faces)discard.add(h);
    }
    if(discard.size)for(const c of cells.values())c.houses=c.houses.filter(h=>!discard.has(h));
  }
  if(yuhwaPieces?.size===5){
    const pieces=yuhwaKeys.map(key=>yuhwaPieces.get(key));
    const live=new Set();
    for(const cell of cells.values())for(const h of cell.houses)live.add(h);
    // All five must still be plain ground shells. Never remove a partial
    // set, a replacement, a protected roof, or the independent connector.
    if(pieces.every((h,i)=>h&&live.has(h)&&h.rim.length===1&&
      h.rim[0].map(yuhwaKey).join(' ')===yuhwaKeys[i]&&h.unknown&&h.height===5&&
      !installed(h)&&!h.protected&&!h.edited&&!h.reviewedShell&&!h.model&&!h.profile&&!h.lift&&
      !h.part&&!h.levels&&!h.shape&&!h.roofHeight&&!h.entryId&&!h.draw&&
      !h.surveyHeight&&!h.measured&&!h.colour&&!h.tile&&!h.glass&&
      (h.detailTier==null||h.detailTier===4)&&(h.coverageTier==null||h.coverageTier===4))&&
      Math.abs(pieces[0].size-pieces.slice(1).reduce((s,h)=>s+h.size,0))<.01){
      const redundant=new Set(pieces.slice(1));
      for(const cell of cells.values())cell.houses=cell.houses.filter(h=>!redundant.has(h));
    }
  }
  deck.resolve();
  if(column===13489&&row===6207)taiheWings(cells,x0,z0,span);
  if(column===13970&&(row===6343||row===6344))seoulRanges(cells,x0,z0,span,row);
  // Resolve only original map rings, after their courtyard holes arrive.
  // Skip an unavailable pack without delaying a landing for a network retry.
  if(paintTask){
    let timer;
    const tones=await Promise.race([paintTask,new Promise(resolve=>{
      timer=setTimeout(resolve,45);
    })]);
    clearTimeout(timer);
    if(signal.aborted)throw signal.reason;
    if(tones)await attachPaint(cells,tones,x0,z0,span,roadFrame.coords,
      ()=>performance.now()>=until&&giveTime());
  }
  // Check individual centroids, including inferred homes and late
  // supplemental outlines. A tile can span both sides of the border.
  function markHomes(groups){
    for(const {houses} of groups.values())for(const house of houses){
      if(house.kp||house.size<26||house.lift||house.part||house.hidden||
         house.x<x0||house.z<z0||house.x>=x0+span||house.z>=z0+span)continue;
      const [lat,lon]=roadFrame.coords(house.x,house.z);
      if(inDprk(lat,lon)){
        house.kp=true;
        const area=kaesongArea(lat,lon);
        if(area)house.kaesong=area;
        // Local samples only. Radii in km, clipped at the national border.
        const near=(a,b,r)=>((lat-a)*111.32)**2+((lon-b)*85)**2<r*r;
        const town=near(41.154,126.288,3)?'manpo':near(40.096,124.413,4.4)?'sinuiju':
          near(39.165,127.436,3.2)?'wonsan':near(39.914,127.537,4)?'hamhung':
          near(41.795,129.775,4)?'chongjin':near(42.245,130.30,3.6)?'rajin':
          near(42.343,130.39,4)?'sonbong':near(41.806,128.325,2.1)?'samjiyon':
          near(41.401,128.169,3)?'hyesan':near(38.507,125.76,3)?'sariwon':
          near(38.734,125.408,2.8)?'nampo':null;
        if(town)house.kpTown=town;
      }
    }
  }
  if(preview){
    await estimateHeights(cells,true,null,()=>performance.now()>=until&&giveTime(),areaHeight);
    if(performance.now()>=until)await giveTime();
    grounds.apply(cells);
    previewFinishes(cells,roadFrame.coords);
    if(inDprk)markHomes(cells);
    const mask=cover.finish([]);
    fallback?.(mask);
    for(let j=1;j<mask.size;j+=3)for(let i=1;i<mask.size;i+=3){
      const u=(i+.5)/mask.size,v=(j+.5)/mask.size;
      if(coverAt(mask,u,v)!=='woods')continue;
      const x=x0+u*span+4*Math.sin(i+j*19),z=z0+v*span+4*Math.sin(i*31-j);
      if(owns(x,z)&&!campus(x,z))at(x,z).trees.push([x,z,'wood']);
    }
    if(midlandWalk)Object.assign(midlandWalk,{lift:3.4,mappedCanopy:true});
    return {cells,mask,names};
  }
  network.finish();undergroundNetwork.finish();
  for(const _ of roadDividers(cells,survey?.barriers,owns,at)){
    if(performance.now()>=until)await giveTime();
  }
  indexStreetNames(cells,names);
  if(performance.now()>=until)await giveTime();
  restoreOutline?.(hidden,at);
  towerParts(cells,hidden,inside,at);
  muniStops(roadFrame,x0,z0,span,stations);
  for(const route of tracks)for(const station of stations){
    const {x,z,name}=station;
    if(station.line&&!['tram','funicular','cable_car','light_rail','preserved'].includes(route.kind))continue;
    let nearest=station.line?12:36,stop;
    for(let i=1;i<route.path.length;i++){
      const [a,b]=route.path[i-1],[u,v]=route.path[i],dx=u-a,dz=v-b,l=Math.hypot(dx,dz);
      if(!l)continue;
      const t=Math.max(0,Math.min(l,((x-a)*dx+(z-b)*dz)/l));
      const d=Math.hypot(x-a-dx*t/l,z-b-dz*t/l);
      if(d<nearest){nearest=d;stop={name,s:route.points[i-1]+t,x,z}}
    }
    if(stop&&station.line){
      route.line??=station.line;
      const existing=route.stops.find(p=>Math.abs(p.s-stop.s)<30);
      if(existing)existing.name=station.line+' · '+station.name;
      else stop.name=station.line+' · '+station.name;
    }
    if(stop&&!route.stops.some(p=>Math.abs(p.s-stop.s)<30))route.stops.push(stop);
  }
  for(const site of landmarks){
    const {x,z,name,type}=site;
    for(let k=names.length-1;k>=0;k--)if(names[k][0].toLowerCase()===name.toLowerCase())names.splice(k,1);
    if(owns(x,z)){names.push([name,x,z,true]);at(x,z).sites.push(site)}
    for(const data of cells.values())data.houses=data.houses.filter(h=>{
      const d=Math.hypot(x-h.x,z-h.z);
      if(type==='arch')return d>25;
      if(type==='broadcast')return !(d<24&&h.height>=40||d<80&&h.colour==='#ff0000');
      return !(d<68&&(h.lift>=4||h.colour==='#706550'));
    });
  }
  // Fill before matching tenants and parcels, after mapped buildings.
  const side=Math.ceil(span/2);
  let pixels,zapopan;
  if(column>=3484&&column<=3487&&row>=7227&&row<=7230){
    const local=await import('./zapopan.js').catch(missingScenery);
    if(signal.aborted)throw signal.reason;
    if(local){
      zapopan=local.neighborhood(column,row,x0,z0,span);
      pixels=await areaMask();
      await zapopan.fill({pixels,side,area,center,at,surveyedBuilding,
        pause:()=>performance.now()>=until&&giveTime()});
    }
  }
  for(const place of places){
    const {x,z,kind,style:sub,name}=place;
    const i=Math.floor(x/cell),j=Math.floor(z/cell);
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const data=cells.get(a+','+b);if(!data)continue;
      if(kind==='pitch'){
        for(const site of data.sites)if(site.kind==='pitch'&&inside(x,z,site.ring)&&sub!=='pitch')site.sport=sub;
        continue;
      }
      for(const h of data.houses){
        if(h.lift||!inside(x,z,h.rim[0])||h.rim.slice(1).some(r=>inside(x,z,r)))continue;
        tenant(h,place);
        if(!h.kind){h.kind=kind;h.style=sub;h.name=name}
      }
    }
  }
  // An individual mapped place beats building metadata, which in turn
  // beats the broader parcel. Avoid treating sheds as whole institutions.
  for(const data of cells.values())for(const h of data.houses){
    if(!h.kind&&h.category)Object.assign(h,h.category);
    delete h.category;
  }
  const courts=names.filter(([name])=>/\b(quad|quadrangle|cloister|courtyard|patio|claustro|cortile)\b/i.test(name));
  // Retain the parcel index. Overture and raw OSM outlines frequently
  // arrive after a tile with school grounds but no building layer.
  const parcels=new Map();
  for(const {u,v,r,t,paths,info} of districts){
    for(let i=u;i<=v;i++)for(let j=r;j<=t;j++){
      const k=i+','+j;
      if(!parcels.has(k))parcels.set(k,[]);
      parcels.get(k).push({paths,info});
    }
  }
  const matchUse=parcelMatcher(parcels,courts,inside,x0,z0,span);
  const matchParcels=groups=>{matchUse(groups);grounds.apply(groups)};
  const applyParcels=inDprk?groups=>{
    matchParcels(groups);
    markHomes(groups);
  }:matchParcels;
  matchParcels(cells);
  if(performance.now()>=until)await giveTime();
  structuralParts(cells,inside);
  if(performance.now()>=until)await giveTime();
  // RGB stores vegetation. Alpha marks occupied lots regardless of paint order.
  // Inferred houses reserve transparent pixels in this same tile snapshot.

  async function areaMask(){
    const mask=document.createElement('canvas');
    mask.width=mask.height=side;
    const ctx=mask.getContext('2d',{willReadFrequently:true});
    ctx.scale(.5,.5);ctx.translate(-x0,-z0);ctx.lineCap=ctx.lineJoin='round';
    function shape({paths,shade,width}){
      ctx.beginPath();
      for(const path of paths){
        ctx.moveTo(...path[0]);
        for(let n=1;n<path.length;n++)ctx.lineTo(...path[n]);
        if(shade)ctx.closePath();
      }
      if(shade){ctx.fillStyle=shade;ctx.fill('evenodd')}
      if(width){ctx.strokeStyle='#000';ctx.lineWidth=width;ctx.stroke()}
    }
    vegetation.sort((a,b)=>a.shade.localeCompare(b.shade));
    try{
      for(const group of [vegetation,clearings,routes]){
        for(let k=0;k<group.length;k++){
          shape(group[k]);
          if((k&63)===63&&performance.now()>=until)await giveTime();
        }
      }
      return ctx.getImageData(0,0,side,side).data;
    }finally{mask.width=mask.height=0}
  }
  pixels??=vegetation.length||routes.length||fallback?await areaMask():null;
  if(performance.now()>=until)await giveTime();
  await infill({cells,places,names,at,owns,campus:surveyedBuilding,x0,z0,side,pixels,areaMask});
  if(inDprk)markHomes(cells);
  // Use the distribution of heights around each courtyard, so new high
  // wings do not inherit the treatment of an older low-rise cloister.
  for(const data of cells.values())for(const h of data.houses){
    if(!h.quad)continue;
    if(h.height<13&&h.size>250)h.arcade=true;
    else if(h.height<22&&h.size>350)h.collegiate=true;
  }
  if(performance.now()>=until)await giveTime();
  characterize(cells,names,roadFrame.coords);
  await estimateHeights(cells,false,null,()=>performance.now()>=until&&giveTime(),areaHeight);
  if(performance.now()>=until)await giveTime();
  const surface=cover.finish(names);
  // A line over a mapped river paints a second, rectangular strip of
  // water. Keep the line wherever either bank still needs that geometry.
  if(surface.water.length){
    const ink=document.createElement('canvas').getContext('2d');
    const wet=(x,z)=>surface.water.some(w=>x>=w.left&&x<=w.right&&z>=w.top&&z<=w.bottom&&
      ink.isPointInPath(w.path,x,z,'evenodd'));
    for(const part of cells.values())for(const q of part.sites)if(q.kind==='creek'){
      q.covered=wet(q.x,q.z)&&[q.a,q.b].every(([x,z,u,v])=>wet(x+u,z+v)&&wet(x-u,z-v));
    }
  }
  // Unlabelled gaps on built-up blocks are usually hardscape. Keep explicit
  // lawns, street gardens and fields intact.
  for(const data of cells.values())for(const h of data.houses){
    const i=Math.floor((h.x-x0)/span*surface.size),j=Math.floor((h.z-z0)/span*surface.size);
    const reach=Math.min(11,Math.ceil(Math.sqrt(h.size)/10)+2);
    for(let u=Math.max(0,i-reach);u<=Math.min(surface.size-1,i+reach);u++)
      for(let v=Math.max(0,j-reach);v<=Math.min(surface.size-1,j+reach);v++)
        if((i-u)**2+(j-v)**2<=reach**2)surface.grid[v*surface.size+u]||=1;
  }
  fallback?.(surface,pixels,side);
  if(pixels){
    for(const paths of cemeteries)cemeteryPlots(paths,x0,z0,span,cell,pixels,side,at);
    // Sample verges outside the street mask, never across a junction,
    // footprint, water boundary or mapped grove. Stagger both sides.
    const occupied=new Set();
    for(const data of cells.values())for(const [x,z,dx,dz,w] of data.roads){
      const boulevard=zapopan&&w>=7&&w<=14&&zapopan.near(x,z);
      if(!boulevard&&(w<7||w>12))continue;
      const length=Math.hypot(dx,dz);
      for(const sign of [-1,1]){
        const d=sign*(w*.5+3.6)/length,u=x+dz*d,v=z-dx*d;
        const a=Math.floor((u-x0)/2),b=Math.floor((v-z0)/2);
        if(a<1||b<1||a>=side-1||b>=side-1||campus(u,v))continue;
        const spacing=boulevard?9:12;
        const i=Math.floor(u/spacing),j=Math.floor(v/spacing),k=i+','+j;
        if(occupied.has(k)||pixels[4*(b*side+a)+3]||Math.abs(Math.sin(i*17+j*31))<(boulevard?.14:.48))continue;
        if(Math.abs(u-(i+.5)*spacing)>spacing*.375||Math.abs(v-(j+.5)*spacing)>spacing*.375)continue;
        occupied.add(k);at(u,v).trees.push([u,v,'street']);
      }
    }
    const random=n=>{const v=Math.sin(n)*43758.5453;return v-Math.floor(v)};
    for(let i=0;i<side;i+=6)for(let j=0;j<side;j+=6){
      const seed=(i+x0)*.72+(j+z0)*41.37;
      const a=i+random(seed)*4+1,b=j+random(seed+17)*4+1;
      const x=x0+2*a,z=z0+2*b;
      if(!owns(x,z)||campus(x,z))continue;
      const offset=4*(Math.floor(b)*side+Math.floor(a));
      let coverage=pixels[offset];
      // Reuse the existing tree budget, jitter and exclusions for unmapped
      // forest. Alpha reserves roads, water, buildings and infill lots.
      if(fallback&&!pixels[offset+3]&&coverAt(surface,2*a/span,2*b/span)==='woods')coverage=255;
      if(!coverage)continue;
      const leafy=coverage>=150&&coverage<=160&&zapopan?.near(x,z);
      const chance=leafy?.78:coverage<75?.18:coverage<100?.12:coverage>200?.87:.28+.21*Math.sin(x/38)*Math.cos(z/33);
      if(random(seed+8)<chance)at(x,z).trees.push([x,z,coverage>240?'wood':coverage>201?'scrub':coverage>180?'garden':coverage>160?'orchard':'park']);
    }
  }
  if(performance.now()>=until)await giveTime();
  for(let i=1;i<surface.size;i+=3)for(let j=1;j<surface.size;j+=3){
    const seed=Math.abs(Math.sin((x0+i*5)*3.11+(z0+j*5)*1.79));
    if(seed<.72)continue;
    const u=(i+.5)/surface.size,v=(j+.5)/surface.size;
    const kind=coverAt(surface,u,v);
    if(kind!=='stone'&&kind!=='rust'&&!(surface.red&&['scrub','sand',''].includes(kind)))continue;
    const x=x0+u*span,z=z0+v*span,data=at(x,z);
    if(campus(x,z)||data.houses.some(h=>inside(x,z,h.rim[0]))||data.rails.some(([a,b])=>Math.hypot(x-a,z-b)<5)||data.roads.some(([a,b,,,w])=>Math.hypot(x-a,z-b)<w*.5+3))continue;
    if(column===13915&&row===6259){
      // Mapped stone here is the paved plaza, not loose outcrops.
      const a=(u-.156024889)*1900.023-1191.7,b=(v-.738752705)*1900.023-281.3;
      if(Math.abs(.95552*b-.29492*a)<59&&Math.abs(.95552*a+.29492*b-27.5)<87)continue;
    }
    data.sites.push({kind:'outcrop',x,z,red:surface.red,slopeOnly:kind!=='stone'&&kind!=='rust',seed});
  }
  if(column===2627&&row===6326)archTrees(roadFrame,cells,at);

  if(midlandWalk)Object.assign(midlandWalk,{lift:3.4,mappedCanopy:true});
  return {cells,names,features,mask:surface,applyParcels,treeFits:treeClearance(footprints(cells),inside)};
}
export function streets(scene,ground,inside,build,refresh,frame){
  // Keep secondary outlines and procedural infill from rebuilding a
  // windowed shell over the fort or a pyramid after the tile is decorated.
  function buildingMask(){
    const zones=frame.home?[{covers:coversChurch},{covers:coversKash},{covers:coversJacobs}]:[];
    // Mansudae, OpenFreeMap 14/13915/6259. The empty apron between
    // the two flanking reliefs is not a house. Exclude secondary outlines
    // and guessed shops here. The museum behind the plinth stays mapped.
    if(!frame.home){
      const [mx,mz]=frame.position(39.032178,125.75294);
      if(Math.abs(mx)<14000&&Math.abs(mz)<14000)zones.push({covers(x,z){
        const a=x-mx,b=z-mz;
        if((a> -12&&a<53&&b> -1415&&b< -1367)||Math.hypot(a+956,b-565.5)<21)return true;
        if(Math.abs(a-921.2)<26&&Math.abs(b-1618.5)<26)return true;
        if(Math.hypot(a-801.1,b+1036.7)<10||Math.hypot(a-673,b+1146.7)<7||
           Math.hypot(a-257.9,b+2090.6)<10||Math.hypot(a-415.6,Math.max(0,Math.abs(b+1292.4)-34))<100)return true;
        if(a< -1050){
          if(Math.hypot(a+1875,b-1034.4)<58||Math.hypot(a+1533.4,b+885.9)<66||
            Math.hypot(a+1664,b+283.65)<12)return true;
          const x=.6*(a+1268)-.8*(b-735),z=.8*(a+1268)+.6*(b-735);
          if(x> -86&&x<119&&z>(x>33?-21:-60)&&z<(x< -43?12:51))return true;
          if(Math.abs(.672*(a+1143)+.741*(b+929))<27&&Math.abs(-.741*(a+1143)+.672*(b+929))<5.7)return true;
        }
        if(a< -1270&&a> -1540&&b> -1402&&b< -918){
          const x=-.676*(a+1378.9)-.737*(b+1302.05),z=.737*(a+1378.9)-.676*(b+1302.05);
          if(Math.abs(x)<103&&Math.abs(z)<26||x>50&&x<97&&z> -99&&z< -23||
            Math.hypot(a+1414,b+1214)<26||Math.hypot(a+1408,b+1057)<26||
            b> -1194&&b< -1077&&Math.abs(a+1413-(b+1134)*.066)<8.2||
            Math.hypot(a+1350,b+992)<58)return true;
        }
        if(a< -1340){
          if(Math.hypot(a+1909,b+483)<99||Math.hypot(a+2306.6,b-501.5)<18)return true;
          const x=.726*(a+1492.78)-.688*(b-552.97),z=.688*(a+1492.78)+.726*(b-552.97);
          if(x>0&&x<84.4&&z>0&&z<18.8+.185*x||Math.hypot(a+1486.72,b-562.88)<4)return true;
          const u=.79608*(a+1582.75)+.60519*(b-1003.4),v=-.60519*(a+1582.75)+.79608*(b-1003.4);
          if(u> -66&&u<84&&Math.abs(v)<71)return true;
          const m=-.793*(a+1740.5)-.609*(b-1357.3),p=.609*(a+1740.5)-.793*(b-1357.3);
          if(m> -34&&m<45&&p> -53&&p<35||m> -61&&m<102&&p>18&&p<35)return true;
          const f=.96535*(a+2071.92)-.26094*(b-1317.31),g=.26094*(a+2071.92)+.96535*(b-1317.31);
          if(Math.abs(f)<23&&Math.abs(g)<53||f>38&&f<101&&g> -31&&g<24||Math.hypot(f-151,g+17.5)<34)return true;
        }
        // Moored boats appear as houses in the merged building layer.
        if(b>1590&&b<1985&&a>160&&a<309){
          const x=.97561*(a-271.7)+.21951*(b-1551.9),z=-.21951*(a-271.7)+.97561*(b-1551.9);
          if(x>15.5&&x<42.3&&z>55&&z<177||x>2.7&&x<10&&z>399&&z<430)return true;
        }
        if(b>1880&&b<2130){
          const x=.976*(a+206)+.218*(b-2075),z=-.218*(a+206)+.976*(b-2075);
          if(x> -62&&x<67&&Math.abs(z)<7.5||x> -43&&x<23&&z> -37.6&&z< -23)return true;
          const u=.974*(a+29)+.228*(b-1994),v=-.228*(a+29)+.974*(b-1994);
          if(u> -26&&u<15&&v> -32&&v<53||u> -8&&u<15&&v> -62&&v< -30||
            u>15&&u<27&&v> -11&&v<33)return true;
          const f=.97134*(a-868)+.2377*(b-2006),g=-.2377*(a-868)+.97134*(b-2006);
          if(f> -30&&f<23&&g> -15&&g<24||Math.hypot(f-14,g+21)<13)return true;
        }
        if(b>2040&&b<2630&&a>580&&a<1230){
          const x=.97134*(a-821)+.2377*(b-2158),z=-.2377*(a-821)+.97134*(b-2158);
          if(x> -37&&x<36&&z> -19&&z<23||x>19&&x<36&&z> -45&&z<=-19||
            x> -36&&x< -13&&z>=23&&z<51)return true;
          const u=.9755*(a-950)+.2202*(b-2078.6),v=-.2202*(a-950)+.9755*(b-2078.6);
          if(u> -1&&u<11&&v>0&&v<214||u>21&&u<33&&v>211&&v<253||
            u>21&&u<247&&v>240&&v<254||u>235&&u<248&&v>109&&v<253)return true;
          const f=.962*(a-696.7)+.2735*(b-2486.6),g=-.2735*(a-696.7)+.962*(b-2486.6);
          if(f> -17&&f<18&&g> -15&&g<120)return true;
        }
        if(b> -850&&b<910&&a> -760&&a<670){
          const x=.735*(a+618)-.678*(b+730),z=.678*(a+618)+.735*(b+730);
          if(x*x+z*z<1225||x> -36&&x< -13&&z>34&&z<111||
            x> -13&&x<27&&z>39&&z<67||x>27&&x<60&&z>29&&z<66||
            x>22&&x<53&&z>66&&z<110)return true;
          const u=.58*(a-382)+.815*(b+142),v=-.815*(a-382)+.58*(b+142);
          if(Math.abs(u)<30&&Math.abs(v)<17)return true;
          const p=.985585*(a-336.5)+.169182*(b-865.15),q=-.169182*(a-336.5)+.985585*(b-865.15);
          if(Math.abs(p)<10.65&&Math.abs(q)<9)return true;
          if(Math.abs(.392*(a-637.79)-.92*(b+768.14))<5.5&&
             Math.abs(.92*(a-637.79)+.392*(b+768.14))<3.8)return true;
        }
        // Both parts of 24560220 belong to the curved metro entrance.
        if(Math.hypot(a-306.02,b-16.27)<7||Math.hypot(a-295.04,b-19.38)<7)return true;
        // Stepped Munsu Street wings, including the small middle bays.
        if(a>2150&&a<2270&&b>380&&b<675){
          const X=.97437*(a-2035.8)+.22495*(b-481.4),Z=.97437*(b-481.4)-.22495*(a-2035.8);
          if(Z> -127&&Z<134&&X>(Z< -25?175.5:Z<33?171.5:178.5)&&X<(Z< -25?192.5:Z<33?199.5:196.5))return true;
        }
        // 10663897492 and the individual building:part records for
        // each stone tool, fist and plinth share one authored monument.
        if((a-2035.8)**2+(b-481.4)**2<27*27)return true;
        // Gold Lane, OSM 12788417562 and 30967120 frontage.
        if(a>1270&&a<1390&&b>668&&b<809){
          const x=.97568*(a-1340.5)+.21921*(b-723),z=.97568*(b-723)-.21921*(a-1340.5);
          if(x>=-33.7&&x<33.5&&z> -34&&z<54.6||x>=-40&&x< -5.3&&z>=47&&z<73.5)return true;
        }
        // Rental building on the west side of the outdoor roller park.
        if(Math.abs(.97457*(a-1183)+.22408*(b-498))<7&&
           Math.abs(.97457*(b-498)-.22408*(a-1183))<23)return true;
        // Ulmil: the second building source includes the entire open
        // stone terrace and stair as a windowed two-storey house.
        const dx=a-572.85,dz=b+1033.48;
        if(Math.abs(dx*.847+dz*.531)<7.75&&dz*.847-dx*.531> -7&&dz*.847-dx*.531<18)return true;
        const along=.975*a+.222*b;
        return along> -12&&along<62&&Math.abs(.975*b-.222*a)<18;
      }});
    }
    // Retain the masks only while these nearby tiles are resident. Apply
    // them to late supplemental outlines as well as the decoded houses.
    for(const t of tiles.values())if(t.data?.artFootprints){
      for(const covers of t.data.artFootprints)zones.push({covers});
    }
    for(const w of maskedArt){
      const [x,z]=frame.position(...w.center);
      if(Math.abs(x)>12000||Math.abs(z)>12000)continue;
      const r=w.clearance??(w.model==='pyramid'?w.width/2+7:8);
      zones.push({x,z,r,wall:w.model==='wall'});
    }
    // A curved wall can have a centroid well outside its own footprint.
    // Check mapped vertices as well, including later outline enrichment.
    return zones.length?(x,z,ring)=>surveyedBuilding(x,z)||zones.some(q=>{
      if(q.covers)return q.covers(x,z);
      if(!q.wall)return Math.abs(q.x-x)<q.r&&Math.abs(q.z-z)<q.r;
      return wallDistance(x-q.x,z-q.z)<q.r||
        (Array.isArray(ring)&&ring.some(([a,b])=>wallDistance(a-q.x,b-q.z)<4.5));
    }):surveyedBuilding;
  }
  // Only mounted blocks with artworks can change discovery or admirer targets.
  // Remember their anchors once per bake, alongside the block's own lifetime.
  const artBlocks=new Map();
  let artGeneration=0;
  const bores=tunnelView(scene);
  const tiles=new Map(),blocks=new Map(),traffic=lineService(scene,ground,frame,trains(scene,ground)),autos=cars(scene,ground,frame);
  // Palo Alto Caltrain, 95 University Ave. The 511 station map (media/533/show)
  // distinguishes the two rail platforms from the adjacent bus islands.
  // Match the mapped edge to a parallel main line, never to a bus lane.
  function fitRailPlatforms(data,at){
    const close=(x,z)=>!!traffic.nearStation(x,z,320)
    const rails=[],platforms=[]
    for(const [owner,part] of data.cells){
      for(const r of part.rails)if(r[7]?.kind==='rail'&&!r[7].service&&close(r[0],r[1]))rails.push(r)
      for(const p of part.sites)if(p.kind==='platform'&&!p.stationPlatform&&p.ring&&close(p.x,p.z))platforms.push({owner,p})
    }
    const decks=[]
    for(const {owner,p} of platforms){
      const {ring}=p
      const edges=[]
      let frontage=0
      for(let i=0;i<ring.length;i++){
        const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
        const len=Math.hypot(u-x,v-z)
        if(len<.4)continue
        const tx=(u-x)/len,tz=(v-z)/len,mx=(x+u)/2,mz=(z+v)/2
        // Determine the inward normal independently of source winding.
        const sign=inside(mx-tz*.18,mz+tx*.18,ring)?1:-1
        const nx=-tz*sign,nz=tx*sign
        if(!inside(mx+nx*.95,mz+nz*.95,ring))continue
        const facesRail=rails.some(([a,b,dx,dz])=>{
          const gap=(mx-a)*nx+(mz-b)*nz
          return gap>1&&gap<3.8&&Math.abs((mx-a)*tx+(mz-b)*tz)<2.2&&
            Math.abs(dx*tx+dz*tz)>.94*Math.hypot(dx,dz)
        })
        if(facesRail){edges[i]=[nx,nz];frontage+=len}
      }
      if(frontage<15)continue
      p.palo={edges,lift:.31,name:traffic.nearStation(p.x,p.z,320)}
      decks.push({owner,p})
    }
    if(!decks.length)return
    // Suppress only redundant line representations inside these polygons.
    for(const part of data.cells.values()){
      part.sites=part.sites.filter(q=>q.kind!=='platform'||!q.seg||!close(q.x,q.z)||
        !decks.some(({p})=>inside(q.x,q.z,p.ring)))
    }
    data.paloDecks=decks
  }
  function paloDeck(x,z){
    const i=Math.floor(frame.ox+x/frame.span),j=Math.floor(frame.oz+z/frame.span)
    if(j<6320||j>6390)return
    const decks=tiles.get(tileKey(i,j))?.data?.paloDecks
    if(decks)for(const {owner,p} of decks){
      if(blocks.get(owner)?.sites?.includes(p)&&inside(x,z,p.ring))return p.palo
    }
  }
  // The normal boarding provider can replace this local fallback.
  traffic.platformAt??=(x,z)=>{
    const deck=paloDeck(x,z)
    return deck?.name?{x,z,name:deck.name}:null
  }
  function seedFor(h){
    const [lat,lon]=frame.coords(h.x,h.z);
    return buildingSeed(lat,lon);
  }
  // Terrain and grass sample this map for each vertex. Avoid creating a
  // string per lookup. Keep the continuous column across the date line.
  const tileKey=(i,j)=>i*N+j;
  // Place and building metadata can change without changing any ground cell.
  let coverVersion=0,previewVersion=0,maskVersion=0,waterVersion=0;
  // Tile buffers may overlap. Draw each feature as a separate fill so an
  // overlap can't punch a hole at the join between neighbouring tiles.
  function waterWindow(x,z,size,draw){
    for(const t of tiles.values()){
      const mask=(t.data||t.preview)?.mask;
      if(!mask)continue;
      for(const w of mask.water){
        if(w.right<=x||w.bottom<=z||w.left>=x+size||w.top>=z+size)continue;
        draw(w.path,w);
      }
    }
  }
  // The same tile outlines and smoothed centrelines as the water renderer.
  // Query only intersecting blocks and only while looking for a cast.
  const probe=document.createElement('canvas').getContext('2d');
  function fishingWater(x,z,habitat=false,preview=false,details=false,swimming=false){
    let creek=0;
    for(let i=Math.floor((x-18)/cell);i<=Math.floor((x+18)/cell);i++)
    for(let j=Math.floor((z-18)/cell);j<=Math.floor((z+18)/cell);j++){
      const block=blocks.get(i+','+j);
      if(!block)continue;
      for(const part of block.parts){
        for(const s of part.roads){
          // A deck is a separate floor. Player support checks its height.
          if(swimming&&(s.deck||s[7]?.bridge))continue;
          const [u,v,dx,dz,w]=s;
          const t=Math.max(-.5,Math.min(.5,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
          if((x-u-t*dx)**2+(z-v-t*dz)**2<(w*.5+(s.deck?1:.05))**2)return null;
        }
        for(const site of part.sites)if(site.kind==='creek'){
          creek=Math.max(creek,sectionDepth(site,x,z));
        }
      }
    }
    if(creek&&!swimming)return 'stream';
    const u=Math.floor(frame.ox+x/frame.span),v=Math.floor(frame.oz+z/frame.span);
    // No casting in zoo enclosures. Keep water and ecology queries intact.
    if(!habitat&&!details&&u===2616&&v===6335&&
       exhibitWater(frame.ox+x/frame.span,frame.oz+z/frame.span))return null;
    const tile=tiles.get(tileKey(u,v));
    const mask=tile?.data?.mask||(preview&&tile?.preview?.mask);
    // Keep fishing prompts off the enclosed museum berth and public quay.
    if(mask&&!details&&u===13914&&v===6259){
      const [a,b]=frame.position(39.032178,125.75294),dx=x-a+1143,dz=z-b+929;
      if(Math.abs(.672*dx+.741*dz)<39&&Math.abs(-.741*dx+.672*dz-5)<22)return null;
    }
    // Cast targets only. Piazza Navona's art can load after the water mask.
    // Use the three basins in italiaArt / italiaModels, including their rims.
    if(mask&&!habitat&&!details&&u===8759&&v===6088){
      const basin=(lat,lon,r)=>{
        const [a,b]=frame.position(lat,lon);
        return (x-a)**2+(z-b)**2<=r*r;
      };
      if(basin(41.89895619743591,12.473090397435895,10.91)|| // Four Rivers, to chain
         basin(41.8997965,12.4730217,8.81)|| // Neptune
         basin(41.89810732166667,12.473148591666666,8.79))return null; // Moor
    }
    if(mask)for(const w of mask.water){
      if(x>=w.left&&x<=w.right&&z>=w.top&&z<=w.bottom&&probe.isPointInPath(w.path,x,z,'evenodd'))return details?w:habitat?w.habitat||null:'lake';
    }
    // Banks win over a duplicate centreline. Line-only channels remain
    // continuous beyond the last mapped polygon.
    return swimming&&creek?{habitat:'stream',channelDepth:creek}:null;
  }
  const alpine=mountainCover(frame,ground),winter=snowClimate(frame,ground);
  let plotX,plotZ,plotSpan,plot;
  function plotCenter(){
    if(plotX!==frame.ox||plotZ!==frame.oz||plotSpan!==frame.span){
      plotX=frame.ox;plotZ=frame.oz;plotSpan=frame.span;
      plot=frame.position(...puma);
    }
    return plot;
  }
  function surface(x,z,slope=0,unclassified='',y,baseOnly=false){
    const u=frame.ox+x/frame.span,v=frame.oz+z/frame.span,i=Math.floor(u),j=Math.floor(v);
    const t=j>=0&&j<N&&tiles.get(tileKey(i,j));
    const mask=(t?.data||t?.preview)?.mask;
    const fallback=j<packEnd||j>=antarcticStart?'snow':'';
    if(mask&&(mask.paving?.(x,z)||frame.reviewPaving?.(x,z)))return 'hard';
    const kind=mask?coverAt(mask,u-i,v-j):'';
    // Antarctic ice sheets have no generic lawns or woodland. Keep mapped
    // shoreline, volcanic rock, station paving and the subantarctic islands.
    if(j>=antarcticCircle&&(!kind||kind==='grass'||kind==='woods'||kind==='field'||kind==='scrub'))
      return slope>.85?'stone':'snow';
    // Keep wildflowers out of the Little Puffer display track and apron.
    if(i===2616&&j===6335){
      const dx=(u-i)*4096-3587.947,dz=(v-j)*4096-655.563;
      if(Math.abs(dx+561.1)<15.6&&Math.abs(dz+137.65)<18)return 'hard'; // Wildlife Theater
      // Sloat at 45th, eastbound island and pedestrian link. Match the
      // local axes in boardingIsland, anchored 7 m north of stop 16451.
      const along=((u-i)*4096-3162)*frame.span/4096;
      if(along>=-13.3&&along<=4.3){
        const across=((v-j)*4096-162)*frame.span/4096+7-.088*along;
        if(across>=-.1&&across<=(along>=-4.25&&along<=-.75?8.6:3.25))return 'hard';
      }
      // Sloat at 41st. Keep grass off the platform and its narrow access.
      if(Math.abs(dx-235)<48&&Math.abs(dz+208)<52){
        const east=((u-i)*4096-3823)*frame.span/4096-2.85;
        const south=((v-j)*4096-448)*frame.span/4096+5.28;
        const a=.898*east+.44*south,b=.898*south-.44*east;
        if(a>=-10.25&&a<=7.25&&b>=0&&b<=5.32||
           a>=-4.25&&a<=-.75&&b>=5&&b<=19.8&&kind!=='road')return 'hard';
      }
      // Chacoan peccary feeding areas, marker 3828136832. Leave meadow at the edges.
      const east=(u-i)*4096-3694,south=(v-j)*4096-795;
      if(Math.abs(east)<9&&Math.abs(south-3)<6&&
         ((east/8.6)**2+((south-4)/4.3)**2<1||((east-5.9)/3)**2+((south-1)/2.7)**2<1))return 'hard';
      // Low plants would hide the small mammals behind the viewing glass.
      if((Math.abs(dx+677.61)<7.4&&Math.abs(dz+243.49)<7.4)||
         (Math.abs(dx+671.28)<7.4&&Math.abs(dz+271.07)<7.4))return 'hard';
      // Station Café picnic tables, about 18 and 22 metres east.
      if((Math.abs(dx-38)<4.4&&Math.abs(dz-23.3)<4.4)||
         (Math.abs(dx-46.5)<4.4&&Math.abs(dz-31.8)<4.4))return 'hard';
      if(Math.abs(.936*dx+.352*dz)<18&&Math.abs(.936*dz-.352*dx)<5)return 'hard';
    }
    if(i===2616&&(j===6334||j===6335)&&(kind==='grass'||kind==='scrub')){
      const dunes=duneCover(u,v);
      if(dunes)return dunes;
    }
    // The summit and the lower valley may share a single vegetation
    // polygon. Use the actual surface datum (sea level is local -96).
    // Retain mapped water, glacier, exposed rock and built surfaces.
    if(!frame.home&&(!kind||['grass','woods','scrub','field','stone'].includes(kind))){
      const cap=alpine(x,z,y,slope);
      if(cap){
        // Allow the seasonal margin to retreat on named peaks. Keep
        // bare summit rock above the tree line and permanent ice intact.
        if(cap==='snow'&&Number.isFinite(winter.line)&&!winter.snowy(x,z,y))return 'stone';
        return cap;
      }
    }
    if(!kind||kind==='grass'||kind==='woods'||kind==='scrub'||kind==='field'){
      const altitude=(y??ground(x,z))+96;
      if(altitude>=6000)return slope>.83?'stone':'snow';
      if(altitude>=5500)return 'stone';
    }
    if(!baseOnly&&(!kind||kind==='grass'||kind==='woods'||kind==='field'||kind==='scrub'||kind==='grounds'||kind==='stone')){
      if(winter.snowy(x,z,y))return slope>.95?'stone':'snow';
      if(frame.skiTrail?.(x,z))return slope>.75?'stone':'grass';
    }
    if(!frame.home&&(!kind||kind==='grass'||kind==='scrub')){
      const [px,pz]=plotCenter();
      if(Math.abs(x-px)<500&&Math.abs(z-pz)<500)return 'woods';
    }
    if(!mask)return fallback;
    if(!kind&&fallback)return fallback;
    if((kind==='grounds'||kind==='urban'||!kind)&&photo.greenery(x,z))return 'grass';
    if(mask.red&&slope>.23&&(!kind||kind==='scrub'||kind==='sand'))return 'rust';
    // A loaded map marks water explicitly. An empty fallback tile has
    // no evidence either way, so leave its elevation fallback intact.
    if(!kind&&unclassified&&(mask.hasCover??=mask.grid.some(Boolean)))return unclassified;
    return kind;
  }
  let flora=new Set(),generation=0,template,last='',version=0,dirty=true,retry=0;
  const other=supplement(frame,()=>{dirty=true;refresh()});
  const details=attributes(frame,()=>{coverVersion++;dirty=true;refresh()});
  const photo=ortho(frame,inside,()=>{maskVersion++;dirty=true;refresh()});
  const distant=skyline(scene,ground,cell,blocks,seedFor,frame,photo.paintCache,inside);
  // The Otter River channel is narrower than the terrain mask.
  function otterChannel(x,z){
    const u=(frame.ox-2616+x/frame.span)*4096;
    if(u<3197||u>3220)return false;
    const v=(frame.oz-6335+z/frame.span)*4096;
    return v>=839&&v<=867;
  }
  function plantable(x,z){
    if(otterChannel(x,z))return false;
    // Aerial imagery sees the surveyed campus trees too. Never add a
    // second stand on top of them when rendering a boundary block.
    if(campus(x,z))return false;
    // Deciduous and evergreen trunks remain in place under seasonal snow.
    if(frame.skiTrail?.(x,z))return false;
    const k=surface(x,z,0,'',undefined,true);
    return k!=='court'&&k!=='hard'&&k!=='water'&&k!=='snow'&&k!=='stone'&&k!=='sand';
  }
  let extraFits=null,treeVersion=0,queries=null;
  function fits(x,z,radius,footwayRadius){
    if(otterChannel(x,z))return false;
    if(frame.home&&(reserveChurch(x,z)||clearKash(x,z)||jacobsClear(x,z)))return false;
    if(frame.home&&api.campusTreeFits&&!api.campusTreeFits(x,z,radius))return false;
    if(extraFits&&!extraFits(x,z,radius))return false;
    for(const t of tiles.values())if(t.data&&!t.data.treeFits(x,z,radius))return false;
    return clearRoutes(x,z,radius,footwayRadius);
  }
  // Custom groves can add their own points inside build(). Keep their
  // placement decisions with this block for the next coverage update.
  function treeFits(x,z,radius=0){
    const ok=fits(x,z,radius);
    queries?.push([x,z,radius,ok]);
    return ok;
  }
  function crossesRoute(x,z,radius,seg,footwayRadius){
    const [a,b,dx,dz,w]=seg;
    // Canopies can shade streets, but elevated decks must clear the limbs.
    // Only a ground-level footway can use the measured curb-tree
    // trunk envelope. Leave carriageways, rails and decks unchanged.
    const walk=seg.road?.kind==='footway'&&!seg.road.drivable;
    const margin=walk&&footwayRadius!=null?footwayRadius:Math.min(2,radius*.24+.5);
    const r=w*.5+(seg.deck||seg[7]?.bridge?radius:margin);
    if(Math.abs(x-a)>r+.5*Math.abs(dx)||Math.abs(z-b)>r+.5*Math.abs(dz))return false;
    const t=Math.max(-.5,Math.min(.5,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    return (x-a-dx*t)**2+(z-b-dz*t)**2<r*r;
  }
  function clearRoutes(x,z,radius,footwayRadius){
    // Route segments are at most three metres long and 14 metres wide.
    // Include adjacent cells even before their geometry has been built.
    const d=radius+9;
    for(let i=Math.floor((x-d)/cell);i<=Math.floor((x+d)/cell);i++)
    for(let j=Math.floor((z-d)/cell);j<=Math.floor((z+d)/cell);j++){
      const k=i+','+j;
      for(const t of tiles.values()){
        const part=t.data?.cells.get(k);
        if(!part)continue;
        for(const s of part.roads)if(crossesRoute(x,z,radius,s,footwayRadius))return false;
        for(const s of part.rails)if(crossesRoute(x,z,radius,s))return false;
      }
    }
    return true;
  }
  // SF Public Works, Street Tree Inventory, 2026-09-30, PDDL 1.0.
  // https://data.sf.gov/resource/tkzw-k3nq.json?treeid=190579
  // https://data.sf.gov/resource/tkzw-k3nq.json?treeid=197326
  // The inventory calls Warriors Way South St. Species and coordinates
  // are recorded. Silhouettes and dimensions use the existing kit.
  let sfOrigin;
  const sfCells=new Map();
  function streetInventory(k,rows){
    const {ox,oz,span}=frame;
    if(!sfOrigin||ox!==sfOrigin.ox||oz!==sfOrigin.oz||span!==sfOrigin.span){
      sfOrigin={ox,oz,span};
      sfCells.clear();
      for(const [lat,lon,label] of [
        // 1450 Third, Public Works inventory. Heights and spread estimated.
        [37.770538,-122.389607,'Hybrid strawberry tree'], // 188158
        [37.770428,-122.389601,'Hybrid strawberry tree'], // 188159
        [37.770306,-122.389587,'Hybrid strawberry tree'], // 188160
        [37.770206,-122.389575,'Hybrid strawberry tree'], // 188161
        [37.770094,-122.389564,'Hybrid strawberry tree'], // 188162
        [37.769998,-122.389555,'Hybrid strawberry tree'], // 188163
        [37.770480,-122.389601,'Mediterranean fan palm'], // 190021
        [37.770361,-122.389598,'Mediterranean fan palm'], // 190022
        [37.770253,-122.389578,'Mediterranean fan palm'], // 190023
        [37.770166,-122.389575,'Mediterranean fan palm'], // 190024
        [37.770045,-122.389561,'Mediterranean fan palm'], // 190025
        [37.769920,-122.389554,'Mediterranean fan palm'], // 190026
        // Curbside sidewalk cutout (5 ft) and yard (6 ft), respectively.
        // Upright yellow-green ginkgo and spreading evergreen live oak.
        [37.768981,-122.387794,'Ginkgo'], // 190575
        [37.768976,-122.387872,'Ginkgo'], // 190576
        [37.768972,-122.387949,'Ginkgo'], // 190577
        [37.768968,-122.388030,'Ginkgo'], // 190578
        [37.768963,-122.388118,'Ginkgo'], // 190579
        [37.768946,-122.388374,'Ginkgo'], // 190580
        [37.768943,-122.388457,'Ginkgo'], // 190581
        [37.768939,-122.388544,'Ginkgo'], // 190582
        [37.769640,-122.387721,'Southern live oak'], // 197323
        [37.769467,-122.387700,'Southern live oak'], // 197324
        [37.769409,-122.387692,'Southern live oak'], // 197325
        [37.769367,-122.387688,'Southern live oak'], // 197326
        [37.769259,-122.387680,'Southern live oak'], // 197327
        [37.769220,-122.387680,'Southern live oak'], // 197328
        [37.769143,-122.387670,'Southern live oak'], // 197329
      ]){
        const [x,z]=frame.position(lat,lon),owner=key(x,z);
        const [kind,width,rise,tint,height]=inventoryTrees.get(label);
        // No measured crown dimensions. Keep stable rows for rechecks
        // when a neighbouring road or roof finishes loading.
        // world.bin round_a/b bark reaches <0.75 m from the pivot
        // through the first 3 m across LODs. Include the collider minimum
        // and a 20 cm buffer. Use the same horizontal scale as the mesh.
        const variants=[1,.8,.6].map(scale=>{
          const spread=width*scale;
          const footwayRadius=Math.max(.2,.75*spread)+.2;
          return [x,z,'mapped',{kind,label,scale,spread,rise,tint,height,footwayRadius}];
        });
        // Include neighbours for deduplication, draw only in the owner.
        for(let i=Math.floor((x-4)/cell);i<=Math.floor((x+4)/cell);i++)
        for(let j=Math.floor((z-4)/cell);j<=Math.floor((z+4)/cell);j++){
          const id=i+','+j;
          if(!sfCells.has(id))sfCells.set(id,[]);
          sfCells.get(id).push({owner,variants});
        }
      }
    }
    const entries=sfCells.get(k);
    if(!entries)return rows;
    const local=[];
    for(const {owner,variants} of entries){
      const [x,z,,plant]=variants[0];
      // Keep the surveyed trunk fixed. Every silhouette must pass the
      // same pavement, building, road, rail and bridge checks as usual.
      const open=plantable(x,z);
      const row=open&&variants.find(v=>fits(x,z,canopyRadius(v,flora),v[3].footwayRadius));
      if(location.hash==='#dev'&&owner===k){
        const result=row?'accepted scale '+row[3].scale:!open?'surface '+surface(x,z):
          !clearRoutes(x,z,canopyRadius(variants[2],flora),variants[2][3].footwayRadius)?'route':'building';
        console.info('[SF trees]',plant.label,k,x,z,result);
      }
      if(row)local.push({owner,row});
    }
    if(!local.length)return rows;
    const merged=rows.filter(([a,b,habitat,plant])=>{
      if((plant?.kind??plant)==='shrub')return true;
      return !local.some(({row:[x,z]})=>(a-x)**2+(b-z)**2<(habitat==='mapped'?4:16));
    });
    for(const {owner,row} of local)if(owner===k)merged.push(row);
    return merged;
  }
  let hillRows,hillX,hillZ,hillSpan,shibuyaCells;
  const lowRow=row=>(row[3]?.kind??row[3])==='shrub'||row[3]?.hedge;
  // Only accepted mapped rows affect neighbours. They never compete with
  // each other here, so rechecking an inferred edge cannot feed back.
  function adjacent(k,visit){
    const [a,b]=k.split(',').map(Number);
    for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
      if(i===a&&j===b)continue;
      const peer=blocks.get(i+','+j);
      if(peer)visit(peer);
    }
  }
  function edgeChange(k,before,after){
    before=before?.points;after=after?.points;
    if(!before?.length&&!after?.length)return;
    if(before&&after&&before.length===after.length&&before.every(([x,z,r],i)=>
      x===after[i][0]&&z===after[i][1]&&r===after[i][2]))return;
    adjacent(k,peer=>{
      if(peer.treeEdge?.needs){
        peer.treeVersion=-1;
        dirty=true;
      }
    });
  }
  function accepted(candidates,sites,blockKey,parts,edge){
    candidates=streetInventory(blockKey,candidates);
    let shibuya;
    if(!frame.home){
      if(!hillRows||hillX!==frame.ox||hillZ!==frame.oz||hillSpan!==frame.span){
        hillRows=hillPlanting(frame,(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell));
        shibuyaCells=shibuyaLandscape(frame,cell);
        hillX=frame.ox;hillZ=frame.oz;hillSpan=frame.span;
      }
      const [east,south]=frame.position(39.032178,125.75294);
      shibuya=shibuyaCells(blockKey);
      if(shibuya?.trees.length)candidates=mergePlanting(candidates,shibuya.trees);
      const additions=hillRows.get(blockKey)||[];
      const nearby=Math.abs(east)<14000&&Math.abs(south)<14000
        ?woodlandBlock(east,south,blockKey,cell):[];
      if(additions.length||nearby.length){
        // Preserve existing trees. Apply all ordinary street and building
        // checks below, even inside a mapped woodland.
        candidates=candidates.concat(additions.concat(nearby).filter(([x,z,habitat])=>
          !candidates.some(([a,b])=>(a-x)**2+(b-z)**2<(habitat==='wood'?25:1.5))));
      }
    }
    // Test late inferred canopy only against sightlines reaching this block.
    // Surveyed plants retain their positions and the usual road/footprint checks.
    const checks=candidates.length&&parts?.some(part=>part.artTreeChecks)
      ?parts.flatMap(part=>part.artTreeChecks||[]):null;
    const cemetery=sites.some(p=>p.kind==='cemetery')?(x,z)=>cemeteryAt(sites,inside,x,z):null;
    // Include the adjoining cells. Mapped and inferred plantings arrive
    // independently of the hand-built tower and rampart mesh.
    const [wx,wz]=frame.position(...outdoorArt['beijing-mutianyu-14'].center);
    const [dogX,dogZ]=frame.position(37.734221,-122.503919);
    const [theaterX,theaterZ]=frame.position(37.733772,-122.503294);
    const [viewX,viewZ]=frame.position(37.731436,-122.504884);
    function eligible(row){
      const [x,z]=row;
      if(!plantable(x,z)||wallDistance(x-wx,z-wz)<9)return false;
      if(shibuya){
        // A trunk across a cell boundary can also be visible in aerial data.
        if(row[2]!=='mapped'&&shibuya.near.some(([a,b])=>(a-x)**2+(b-z)**2<16))return false;
        if(!clearShibuyaWalks(shibuya,x,z))return false;
      }
      if(plateauFrame?.sites?.some(s=>Math.max(Math.abs(s.x-x),Math.abs(s.z-z))<=s.art.radius+1))return false;
      // Keep the south approach to Tower 14 and the inspection view open.
      const dx=x-wx,dz=z-wz;
      if(dz>0&&dz<36&&(Math.abs(dx-.66*dz)<6||Math.abs(dx-2)<5))return false;
      if(checks&&row[2]!=='mapped'){
        for(const fitsArt of checks)if(!fitsArt(row))return false;
      }
      const r=canopyRadius(row,flora,cemetery);
      if(row[2]!=='mapped'&&((Math.abs(x-dogX)<4.4&&Math.abs(z-dogZ)<4.4)||
        (Math.abs(x-dogX-3)<4.4&&Math.abs(z-dogZ+13)<4.4)))return false;
      if(row[2]!=='mapped'&&Math.abs(x-theaterX)<8.5&&Math.abs(z-theaterZ)<9.5)return false;
      if(row[2]!=='mapped'&&!preserveTreeFits(x-viewX,z-viewZ,r))return false;
      return traffic.clearTrack(x,z,r)&&fits(x,z,r,row[3]?.footwayRadius);
    }
    if(!candidates.length)return candidates;
    const key=(i,j)=>i*1048576+j;
    let trunks,mapped,needEdges=false;
    function index(point){
      const [x,z]=point,k=key(Math.floor(x/4),Math.floor(z/4));
      trunks??=new Map();
      if(!trunks.has(k))trunks.set(k,[]);
      trunks.get(k).push(point);
    }
    // Validate mapped rows once, before letting them reserve space. Keep
    // the original rendering order and identities. A hedge is not a trunk.
    for(const row of candidates){
      const [x,z,habitat]=row;
      const u=x-cell*Math.floor(x/cell),v=z-cell*Math.floor(z/cell);
      const border=u<4||v<4||u>cell-4||v>cell-4;
      if(habitat!=='mapped'){if(border)needEdges=true;continue}
      if(!eligible(row))continue;
      (mapped??=new Set()).add(row);
      // Mirror the sea-level draw guard in plants.plant.
      if(ground(x,z)-.085<=-96)continue;
      const point=[x,z,lowRow(row)?1:16];
      index(point);
      if(border&&edge)(edge.points??=[]).push(point);
    }
    if(needEdges){
      if(edge)edge.needs=true;
      adjacent(blockKey,peer=>peer.treeEdge?.points?.forEach(index));
    }
    return candidates.filter(row=>{
      if(row[2]==='mapped')return mapped?.has(row);
      if(trunks){
        const [x,z]=row,i=Math.floor(x/4),j=Math.floor(z/4);
        for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++)
          if(trunks.get(key(u,v))?.some(([a,b,r2])=>(x-a)**2+(z-b)**2<r2))return false;
      }
      return eligible(row);
    });
  }
  const survey=plateau(frame,()=>{dirty=true;refresh()});
  // Several complete neighbourhood tiles can arrive together near a corner.
  // Download in parallel, but allow only one full decoder's temporary paths,
  // road graph and vegetation masks at a time on compact devices.
  const localTiles='indexedDB' in globalThis?import('./localTileCache.js').catch(()=>null):null;
  // Both cold loads and preview replacements must visit the same tiles.
  // Missing regional exports leave their ordinary map buildings intact.
  const storefrontTiles=[
    [8298,5635,'operaStorefronts'],[14553,6450,'akihabaraStorefronts'],
    [8298,5636,'citeStorefronts'],[8299,5636,'citeStorefronts'],
    [2627,6327,'downtownStorefronts'],[2627,6331,'oldOakland']
  ];
  const storefrontNames=new Map(storefrontTiles.map(([x,z,name])=>[tileKey(x,z),name]));
  let decoding=Promise.resolve();
  async function fetchTile(i,j,t){
    t.busy=true;
    // Use the request's metric frame across every await. The character
    // picker temporarily restores the Berkeley origin after prewarming.
    const {span,ox,oz}=frame;
    // Prefetch on the full-detail path, outside the map decode queue.
    // Slow or missing art must never hold terrain or a landing hostage.
    const storefrontName=storefrontNames.get(tileKey(i,j));
    // Start any art download alongside vector data, before taking the
    // compact device decode lock. Unrelated tiles never request it.
    const fronts=storefrontName==='oldOakland'?import('./oldOakland.js').catch(missingScenery):
      storefrontName?import('../streets/streetPilot.js').catch(missingScenery):null;
    // Fetch only the first batch alongside the tile. Installation continues
    // independently of street loading, stopping as soon as the tile retires.
    let batches,regional;
    function requestArt(){
      batches=localArtBatches(i,j,t.controller.signal);
      regional=batches.next().catch(async error=>{
        if(t.controller.signal.aborted)return {done:true};
        // No records installed yet. A transient Dev restart can drop the
        // directory request. Retry only that first page on a live near tile.
        if(error?.name!=='TimeoutError'){
          await new Promise(resolve=>setTimeout(resolve,1200));
          if(t.controller.signal.aborted)return {done:true};
          batches=localArtBatches(i,j,t.controller.signal);
          try{return await batches.next()}catch(e){error=e}
        }
        if(!t.controller.signal.aborted)missingScenery(error);
        return {done:true};
      });
    }
    // Start the shared local grid alongside the map. Never wait on it
    // beyond a short deadline, or resize an already mounted building.
    const paintTask=requestPaint((i%N+N)%N,j);
    const heightData=neighborhoodGrid(i,j).catch(()=>undefined);
    if(!t.distant)requestArt();
    try{
      let buffer=t.raw,cache,url,response,streetError;
      if(!buffer)buffer=await popularTile(i,j,0,t.controller.signal);
      if(t.controller.signal.aborted)return;
      if(!buffer)try{
        template??=fetch('https://tiles.openfreemap.org/planet',{signal:AbortSignal.timeout(10000)}).then(r=>r.json()).then(d=>{
          const url=d.tiles[0];
          if(!url.startsWith('https://tiles.openfreemap.org/planet/'))throw Error('Tile source');
          return url;
        });
        url=(await template).replace('{z}','14').replace('{x}',(i%N+N)%N).replace('{y}',j);
        const {signal}=t.controller;
        if(localTiles){
          cache=await localTiles;
          buffer=await cache?.read(url,signal);
        }
        if(signal.aborted)return;
        if(!buffer){
          response=await fetch(url,{signal:typeof AbortSignal.any==='function'
            ?AbortSignal.any([signal,AbortSignal.timeout(12000)]):signal});
          if(!response.ok)throw Error('Map unavailable');
          buffer=await response.arrayBuffer();
        }
      }catch(error){
        if(t.controller.signal.aborted||t.distant||t.data)throw error;
        // A separately hosted street layer can fail even though the actual
        // venue and art assets are local. Keep the normal artist pipeline
        // available, never write an empty street response into the cache.
        if(!regional)requestArt();
        if(!tileArt(i,j).length&&(await regional).done)throw error;
        streetError=error;
        buffer=new ArrayBuffer(0);
        response=null;cache=null;template=null;
      }else await new Promise(resolve=>requestAnimationFrame(resolve));
      if(t.controller.signal.aborted)return;
      const preview=!!t.distant;
      // Landing during the vector fetch can promote a skyline request
      // before decode. This path never gets a later preview upgrade.
      if(!preview&&!regional)requestArt();
      async function decode(){
        let release;
        if(compactGraphics&&!preview){
          const previous=decoding;
          decoding=new Promise(resolve=>{release=resolve});
          await previous;
        }
        try{
          if(t.controller.signal.aborted)return;
          const palace=!preview&&i===8704&&j===5972?await import('./signoriaFront.js').catch(missingScenery):null;
          let restore=palace?.signoria;
          // Recover the library shell before tower assembly and tree clearance.
          // The normal visit pass still installs the interior in registry order.
          if(!preview&&(i%N+N)%N===13464&&j===9727&&document.getElementById('dev-version')){
            visitIndex??=import('./visitIndex.js').catch(recoverVisitIndex).catch(missingScenery);
            const file=(await visitIndex)?.visitTiles['13464,9727']?.find(f=>f==='q4719402_13464_9727.js');
            if(file&&!t.controller.signal.aborted){
              const library=await import(`./visits/${file}`).catch(missingScenery);
              restore=library?.restoreLibrary;
            }
          }
          if(t.controller.signal.aborted)return;
          let timer;
          const grid=await Promise.race([heightData,new Promise(resolve=>{
            timer=setTimeout(resolve,450);
          })]);
          clearTimeout(timer);
          if(t.controller.signal.aborted)return;
          return await parse(buffer,(i-ox)*span,(j-oz)*span,span,inside,preview,t.controller.signal,buildingMask(),
            restore?(hidden,at)=>restore(hidden,at,Object.assign(projection(),{ox,oz,span})):null,
            (i%N+N)%N===13971&&j===6343,reviewedShells((i%N+N)%N,j),
            Object.assign(projection(),{ox,oz,span,country:frame.country}),grid,paintTask);
        }finally{release?.()}
      }
      let result;
      try{result=await decode()}catch(error){
        if(cache&&!response)cache.forget(url,t.controller.signal);
        throw error;
      }
      if(cache&&response)cache.remember(url,response,buffer,t.controller.signal);
      if(!preview&&response&&buffer?.byteLength&&buffer.byteLength<=3145728){
        const tx=(i%N+N)%N;
        visitEvidence()?.then(m=>m?.allowed(response)&&m.save('map/14/'+tx+'/'+j,
          'OpenFreeMap / OpenStreetMap contributors',m.tileBounds(tx,j),url,new Blob([buffer],{type:'application/vnd.mapbox-vector-tile'})));
      }
      if(t.controller.signal.aborted)return;
      async function decorate(){
        // Hoover Tower is on the tile east of Main Quad. Resolve its envelope
        // before baking either skyline so the wide plinth never fills the shaft.
        if(i===2632&&j===6352){
          const art=await import('../regions/us/stanford/stanford.js').catch(missingScenery);
          if(t.controller.signal.aborted)return;
          if(art)art.hoover(result,Object.assign(projection(),{ox,oz,span}));
        }
        // Keep the same height, palette and grade anchor across the skyline
        // transition. Only the close renderer actually draws the shop fronts.
        if(fronts){
          const loaded=await fronts;
          if(t.controller.signal.aborted)return;
          const apply=globalThis.worldPreview?.storefronts?.[storefrontName]??loaded?.[storefrontName];
          if(apply)apply(result,Object.assign(projection(),{ox,oz,span}),key);
        }
        if(i===4946&&(j===6063||j===6064)){
          const campus=await import('./wellesley.js').catch(missingScenery);
          if(t.controller.signal.aborted)return;
          campus?.wellesley(result,Object.assign(projection(),{ox,oz,span}));
        }
        if(preview)return;
        if(i===2628&&j===6326){
          const hall=await import('./lawrenceScience.js').catch(missingScenery);
          if(t.controller.signal.aborted)return;
          hall?.installLawrence(result,Object.assign(projection(),{ox,oz,span}));
        }
        if(j===6694&&(i===13720||i===13721)){
          const bund=await import('./shanghaiBund.js').catch(missingScenery);
          if(t.controller.signal.aborted)return;
          bund?.installBund(result,Object.assign(projection(),{ox,oz,span}),key,i);
        }
        // The plateau owns the only copy of these meshes and climb surfaces.
        const works=tileArt(i,j).filter(([,w])=>!pyramidWorks.has(w));
        if(works.length){
          const atArt=Object.assign(projection(),{ox,oz,span});
          const models=await import('./outdoorModels.js');
          if(t.controller.signal.aborted)return;
          await models.placeOutdoor(result,atArt,key,works,false,t.controller.signal,cell);
          if(t.controller.signal.aborted)return;
        }
        if(j===6327&&(i===2627||i===2628)){
          const art=await import('./units.js').catch(missingScenery);
          if(t.controller.signal.aborted)return;
          const at=Object.assign(projection(),{ox,oz,span});
          art?.units(result,at,key,i);
          if(i===2628){
            const clark=await import('./clarkKerr.js').catch(missingScenery);
            if(t.controller.signal.aborted)return;
            clark?.clarkKerr(result,at,key);
          }
        }
        // Import artwork only on the relevant full-resolution z14 tile.
        const detail=(i===2635||i===2636)&&(j===6352||j===6353)?import('./googleOffice.js').then(m=>(data,frame,key)=>m.googleOffice(data,frame,key,i===2636&&j===6353)):
          i===2621&&j===6333?Promise.all([import('./anthropicOffice.js'),import('./diller.js').catch(missingScenery)])
            .then(([office,lab])=>(data,frame,key)=>{
              office.anthropicOffice(data,frame,true,key);
              // A separate facade must never invalidate the office and bridges.
              try{lab?.diller(data,frame)}catch(error){missingScenery(error)}
            }):
          i===2621&&j===6331?import('./anthropicOffice.js').then(m=>(data,frame,key)=>m.anthropicOffice(data,frame,false,key)):
          i===2642&&j===6358?import('./valleyFair.js').then(m=>m.valleyFair):
          i===2631&&j===6351?Promise.all([import('../regions/us/stanford/stanfordShopping.js'),import('../regions/us/stanford/stanfordGarden.js')])
            .then(([shops,walk])=>(data,frame,key)=>{
              shops.shoppingCenter(data,frame);
              walk.gardenWalk(data,frame,key);
            }):
          i===2631&&j===6352?import('../regions/us/stanford/stanford.js').then(m=>m.stanford):
          i===3929&&j===6080?import('./ames.js').then(m=>m.ames):
          i===3930&&j===6080?import('./cattHall.js').then(m=>m.cattHall):
          i===2651&&j===6288?import('./davis.js').then(m=>m.davis):
          i===2815&&j===6537?import('./caltech.js').then(m=>m.caltech):
          i===2808&&j===6543?import('../regions/us/los-angeles/losAngeles.js').then(m=>m.bovard):
          i===2801&&j===6540?import('../regions/us/los-angeles/losAngeles.js').then(m=>m.royce):null;
        if(detail){
          const apply=await detail.catch(missingScenery);
          if(t.controller.signal.aborted)return;
          if(apply){
            const at=projection();
            Object.assign(at,{ox,oz,span});
            // Tile projections retain their own origin, but use the active
            // material cache so late observations reach the drawn facade.
            if(frame.original)at.original=frame.original;
            apply(result,at,key);
          }
        }
      }
      try{await decorate()}catch(error){
        if(t.controller.signal.aborted)return;
        missingScenery(error);
        // A local artist may have edited the tile in place before throwing.
        // Recover the untouched map from the bytes we already downloaded.
        result=await decode();
        // Isolate 1515 from optional scenery, without mutating the clean
        // fallback if the office itself cannot be reconstructed.
        if(!preview&&i===2621&&j===6333&&!t.controller.signal.aborted){
          try{
            const office=await import('./anthropicOffice.js');
            if(t.controller.signal.aborted)return;
            const at=Object.assign(projection(),{ox,oz,span,original:frame.original});
            office.anthropicOffice(result,at,true,key,true);
          }catch(failure){
            if(t.controller.signal.aborted)return;
            missingScenery(failure);
            result=await decode();
          }
        }
      }
      if(t.controller.signal.aborted)return;
      // Reload can query the preview water mask before full streets arrive.
      // The two long basins at Juche Tower are modeled on the upper
      // terrace. Keep river and the separate northern garden pond live.
      if(j===6260&&(i%N+N)%N===13915&&result.mask?.water){
        const [a,b]=Object.assign(projection(),{ox,oz,span}).position(39.032178,125.75294);
        result.mask.water=result.mask.water.filter(w=>{
          const e=(w.left+w.right)/2-a-921.2,n=(w.top+w.bottom)/2-b-1618.5;
          const x=Math.abs(-.225*e+.97436*n),z=-.97436*e-.225*n;
          return !(x>83&&x<165&&z>41&&z<69&&w.right-w.left<70&&w.bottom-w.top<120);
        });
      }
      // The hotel forecourt basins are ornamental.
      if(j===6259&&(i%N+N)%N===13914&&result.mask?.water){
        const [a,b]=Object.assign(projection(),{ox,oz,span}).position(39.032178,125.75294);
        result.mask.water=result.mask.water.filter(w=>{
          const dx=(w.left+w.right)/2-a+1909,dz=(w.top+w.bottom)/2-b+483;
          const x=.738*dx-.675*dz,z=.675*dx+.738*dz;
          return Math.abs(x)>68||z<163||z>222||w.right-w.left>32||w.bottom-w.top>32;
        });
      }
      // A shallow, isolated swing-boat pool above the valley floor.
      if(j===6258&&(i%N+N)%N===13915&&result.mask?.water){
        const [a,b]=Object.assign(projection(),{ox,oz,span}).position(39.032178,125.75294);
        result.mask.water=result.mask.water.filter(w=>Math.hypot((w.left+w.right)/2-a-328,(w.top+w.bottom)/2-b+1695)>5||
          w.right-w.left>32||w.bottom-w.top>27);
      }
      // The five shallow Mansudae basins span two tile buffers. Match
      // the measured court only, never the river or the Haktanggol pond.
      if(j===6260&&[13914,13915].includes((i%N+N)%N)&&result.mask?.water){
        const [a,b]=Object.assign(projection(),{ox,oz,span}).position(39.032178,125.75294);
        result.mask.water=result.mask.water.filter(w=>{
          const e=(w.left+w.right)/2-a,n=(w.top+w.bottom)/2-b;
          return e< -301||e> -156||n<868||n>1076||w.right-w.left>100||w.bottom-w.top>115;
        });
      }
      // Haktanggol's raised pool (OSM 369385343) overlaps two tile
      // buffers. Check both masks before allowing fishing and swimming.
      if(j===6260&&[13914,13915].includes((i%N+N)%N)&&result.mask?.water){
        const [a,b]=Object.assign(projection(),{ox,oz,span}).position(39.026491,125.749276);
        result.mask.water=result.mask.water.filter(w=>
          w.right-w.left>38||w.bottom-w.top>38||
          Math.abs((w.left+w.right)/2-a)>6||Math.abs((w.top+w.bottom)/2-b)>4);
      }
      // The Aeryon garden uses the finer measured ring. The coarse
      // swimming mask otherwise crosses the southern footpath.
      if((i%N+N)%N===13915&&j===6259&&result.mask?.water){
        const [a,b]=Object.assign(projection(),{ox,oz,span}).position(39.039085,125.757781);
        result.mask.water=result.mask.water.filter(w=>
          w.right-w.left>29||w.bottom-w.top>24||
          Math.abs((w.left+w.right)/2-a)>3||Math.abs((w.top+w.bottom)/2-b)>3);
      }
      // Moranbong Theatre courtyard, OSM water 1281204619. The shallow
      // four-lobed ornamental pool has a masonry rim, no swimming or fish.
      if((i%N+N)%N===13915&&j===6259&&result.mask?.water){
        const [a,b]=Object.assign(projection(),{ox,oz,span}).position(39.035062,125.754894);
        result.mask.water=result.mask.water.filter(w=>
          w.right-w.left>15||w.bottom-w.top>15||
          Math.abs((w.left+w.right)/2-a)>2||Math.abs((w.top+w.bottom)/2-b)>2);
      }
      if(preview){
        if(result.mask.water.length)waterVersion++;
        t.preview=result;t.raw=buffer;previewVersion++;maskVersion++;dirty=true;refresh();return;
      }
      // Keep neighborhood artwork separate from the tile fallback. A missing
      // facade must not discard finished work at a neighboring address.
      if((i>=2620&&i<=2622&&j>=6333&&j<=6334)||((i===2621||i===2622)&&j===6332)){
        const parts=[];
        if(i===2620&&j===6333)parts.push(import('./sfMissionNorth.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block12.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block13.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block14.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block15.js').catch(missingScenery));
        if(i===2620&&j===6334)parts.push(import('./sf26Block16.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block01.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block07.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block02.js').catch(missingScenery));
        if(i===2620&&j===6334)parts.push(import('./sfMissionSouth.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sfLanding.js').catch(missingScenery));
        if(i===2621&&j===6333||i===2622&&j===6333)parts.push(import('./sfMissionBay.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block03.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block04.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block05.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block09.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block10.js').catch(missingScenery));
        if(i===2620&&j===6333)parts.push(import('./sf26Block11.js').catch(missingScenery));
        if(i===2620&&j===6334)parts.push(import('./sf26Block08.js').catch(missingScenery));
        if(i===2621&&j===6332)parts.push(import('./sf26Block17.js').catch(missingScenery));
        if(i===2621&&j===6332)parts.push(import('./sf26Block18.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sf26Block19.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sf26Block20.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sf26Block25.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sf26Block26.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sf26Block27.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sf26Block28.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sf26Block29.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sf26Block30.js').catch(missingScenery));
        if(i===2621&&j===6333)parts.push(import('./sf26Block32.js').catch(missingScenery));
        if(i===2622&&j===6332)parts.push(import('./sf26Block21.js').catch(missingScenery));
        if(i===2622&&j===6332)parts.push(import('./sf26Block22.js').catch(missingScenery));
        if(i===2622&&j===6333)parts.push(import('./sf26Block23.js').catch(missingScenery));
        if(i===2622&&j===6333)parts.push(import('./sf26Block24.js').catch(missingScenery));
        if(parts.length){
          const modules=await Promise.all(parts);
          if(t.controller.signal.aborted)return;
          for(const part of modules){
            if(!part)continue;
            const at=Object.assign(projection(),{ox,oz,span,original:frame.original});
            try{await part.apply(result,at,key,i,j)}catch(error){missingScenery(error)}
            if(t.controller.signal.aborted)return;
          }
        }
      }
      // Install only full-detail visits, after the existing neighborhood art.
      // Keep the tile's original projection if travel occurs during import.
      let visits;
      const tx=(i%N+N)%N;
      if(document.getElementById('dev-version')){
        visitIndex??=import('./visitIndex.js').catch(recoverVisitIndex).catch(missingScenery);
        visits=(await visitIndex)?.visitTiles[tx+','+j];
        if(t.controller.signal.aborted)return;
      }
      if(visits?.length){
        for(let start=0;start<visits.length;start+=4){
          if(t.controller.signal.aborted)return;
          const batch=await Promise.all(visits.slice(start,start+4).map(file=>
            import(`./visits/${file}`).catch(missingScenery)));
          for(const art of batch){
            if(t.controller.signal.aborted)return;
            if(!art)continue;
            try{
              const at=Object.assign(projection(),{ox,oz,span,original:frame.original});
              await art.apply(result,at,key,tx,j);
            }catch(error){missingScenery(error)}
          }
        }
        if(t.controller.signal.aborted)return;
      }
      // Apply the mapped ruin only after higher-detail visit art has first refusal.
      if(tx===4890&&j===8796&&!streetError&&document.getElementById('dev-version')){
        const ruins=await import('./machuPicchuRuinStock.js').catch(missingScenery);
        if(t.controller.signal.aborted)return;
        try{ruins?.apply(result,Object.assign(projection(),{ox,oz,span}),tx,j)}
        catch(error){missingScenery(error)}
      }
      if(!streetError&&document.getElementById('dev-version')){
        const pending=arrivalSurrounds(tx,j);
        if(pending){
          const surroundings=await pending.catch(missingScenery);
          if(t.controller.signal.aborted)return;
          try{surroundings?.apply(result,Object.assign(projection(),{ox,oz,span}),tx,j)}
          catch(error){missingScenery(error)}
        }
      }
      if(tx===14166&&j===6547&&!preview&&!streetError){
        // Tokiwa Park, Ube. OSM contributors, ways 287208656 and
        // 287208663. Retain grass and surveyed trees. No new paving.
        // Reserve the open shoulder by Self-consciousness as well as
        // the two existing paths. The catalog point overlaps the walk.
        const at=Object.assign(projection(),{ox,oz,span});
        const points=[[33.949333,131.2830923],[33.9491916,131.283212],
          [33.9490467,131.2833283],[33.9489916,131.2832285],
          [33.9489709,131.2831835]].map(p=>at.position(...p));
        const spans=points.slice(1).map(([u,v],i)=>{
          const [x,z]=points[i],dx=u-x,dz=v-z;
          return {x,z,dx,dz,d2:dx*dx+dz*dz,bronze:i===1};
        });
        const [x0,z0]=points[2];
        function tokiwaWalk(row){
          const [x,z,kind]=row;
          if(kind==='mapped'||Math.abs(x-x0)>38||Math.abs(z-z0)>47)return true;
          const reach=canopyRadius(row,flora);
          for(const q of spans){
            const a=x-q.x,b=z-q.z;
            const t=Math.max(0,Math.min(1,(a*q.dx+b*q.dz)/q.d2));
            // The bronze extends ~1.32 m west of the simplified axis.
            // Keep two player diameters on its lawn side at the crossing.
            const shoulder=q.bronze&&t>.43&&a*q.dz-b*q.dx<0;
            const radius=reach+(shoulder?3.1:1.15);
            if((a-t*q.dx)**2+(b-t*q.dz)**2<radius*radius)return false;
          }
          return true;
        }
        for(const [k,part] of result.cells){
          const [gx,gz]=k.split(',').map(Number);
          if(Math.abs((gx+.5)*cell-x0)<=cell*.5+38&&
             Math.abs((gz+.5)*cell-z0)<=cell*.5+47)
            (part.artTreeChecks??=[]).push(tokiwaWalk);
        }
      }
      if(tx>=2615&&tx<=2665&&j>=6320&&j<=6390&&!preview&&!streetError){
        fitRailPlatforms(result,frame)
      }
      t.data=result;
      deckKey=''; // Full streets published or replaced, including skyline upgrades.
      t.failed=!!streetError;
      t.problem=streetError?.message;
      if(streetError)retry=performance.now()+20000;
      if(t.preview?.mask.water.length&&!result.mask.water.length)waterVersion++;
      t.raw=t.preview=null;
      // Regional installations outlive the tile decode. Track this exact
      // result so a retired job cannot clear a replacement tile's work.
      if(regional)t.installingArt=result;
      regional?.then(async batch=>{
        const {signal}=t.controller;
        if(batch.done||signal.aborted||t.data!==result)return;
        const models=await import('./outdoorModels.js');
        const at=Object.assign(projection(),{ox,oz,span});
        while(!batch.done){
          if(signal.aborted||t.data!==result)return;
          const courtCount=result.mask.artCourts?.keys.size||0,waterCount=result.mask.water.length;
          const footprintCount=result.artFootprints?.length||0;
          const changed=await models.placeOutdoor(result,at,key,batch.value,true,signal,cell);
          if(!changed||signal.aborted||t.data!==result)return;
          // Refresh by part identity. Only affected blocks enter the ordinary
          // frame budget, retaining the old mesh until its replacement is ready.
          for(const k of changed)result.cells.set(k,{...result.cells.get(k)});
          if(changed.size||changed.length)artRevision++;
          // A removed tree or new sculpture already replaces that cell above.
          // Only cross-block surface and building masks need wider invalidation.
          const paving=courtCount!==(result.mask.artCourts?.keys.size||0);
          const water=waterCount!==result.mask.water.length;
          const footprints=footprintCount!==(result.artFootprints?.length||0);
          if(paving)maskVersion++;
          if(water)waterVersion++;
          if(footprints)coverVersion++;
          if(paving||water||footprints)treeVersion++;
          dirty=true;refresh();
          batch=await batches.next();
          if(!batch.done)await new Promise(resolve=>requestAnimationFrame(resolve));
        }
      }).catch(error=>{if(!t.controller.signal.aborted)missingScenery(error)})
        .finally(()=>{if(t.installingArt===result)t.installingArt=null});
      if(t.data.mask.water.length)waterVersion++;
      coverVersion++;maskVersion++;treeVersion++;
      dirty=true;refresh();
    }catch(e){
      if(t.controller.signal.aborted)return;
      template=null;retry=performance.now()+20000;t.failed=true;t.problem=e.message;
      dirty=true; // let the next queued tile start even on failure
      refresh();
    }finally{t.busy=false}
  }
  const failedBlocks=new Map();
  let forumOwner,syncForum;
  function disposeGroup(group){
    if(group===forumOwner){forumOwner=undefined;syncForum?.()}
    // A broken cleanup hook must not strand the rest of a streamed tile.
    let failure;
    try{
      if(group.parent)group.removeFromParent();
      else group.dispatchEvent({type:'removed'});
    }catch(error){failure=error}
    group.traverse(m=>{
      if(!m.isMesh)return;
      try{if(m.isInstancedMesh)m.dispose();else m.geometry.dispose()}
      catch(error){failure??=error}
    });
    if(failure)console.warn('[world] Street cleanup failed',failure);
  }
  function remove(k,b,nextEdge){
    edgeChange(k,b.treeEdge,nextEdge);
    // Drop collision and map ownership before invoking any art callbacks.
    if(artBlocks.delete(k))artGeneration++;
    occluded.delete(b.group);blocks.delete(k);generation++;
    disposeGroup(b.group);
  }
  let extra=new Map(),outlinesVersion=-1;
  let resolved=new Map(),resolvedKey='',artRevision=0;
  // The skyline already represents every incoming block. At cruising
  // height keep completed blocks, but only construct new street geometry
  // where a tower could meet the rider. Check again during a descent even
  // when hovering over the same block.
  // A cold skyline has base tiles only. After a short hover, promote
  // the same nine nearby blocks as low flight so supplemental outlines
  // use the normal authored masks, route exclusions and terrain queue.
  let hover=null;
  function inspecting(x,z,altitude,velocity,now){
    if(!(altitude>80&&altitude<=160)||velocity&&Math.hypot(velocity.x,velocity.z)>5){
      hover=null;
      return false;
    }
    if(!hover||Math.hypot(x-hover.x,z-hover.z)>24)hover={x,z,since:now};
    return now-hover.since>=1200;
  }
  let clearance=Infinity;
  function nearRoofs(a,b,ceiling,tiles){
    const close=new Set();
    for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
      const k=i+','+j;
      for(const t of tiles){
        const houses=(t.data||t.preview)?.cells.get(k)?.houses;
        if(houses?.some(h=>{
          const p=h.anchor||h;
          return h.height+ground(p.x,p.z)>=ceiling;
        })){close.add(k);break}
      }
    }
    return close;
  }
  let grid=null;
  let deckKey='',airborne=false,panorama=false,nextTraffic=0,nextBlock=0;
  let groundX=null,groundZ=0,builtThisFrame=false;
  let priorX,priorZ,walkX=0,walkZ=0,movingUntil=0,nextOuter=0;
  const preview=globalThis.worldPreview;
  const art=bindings(preview,{placeFurniture,placeRoadSigns});
  function invalidateArt(changed){
    for(const [key,block] of blocks){
      if(!affected(block.group.userData.draws,changed))continue;
      block.artDirty=preview.artId;
      failedBlocks.delete(key);
      dirty=true;
    }
    if(dirty)refresh();
  }
  let appliedFronts;
  function refreshFronts(module){
    const pending=[];
    for(const [i,j,name] of storefrontTiles){
      const apply=module[name];
      if(typeof apply!=='function')continue;
      const tile=tiles.get(tileKey(i,j)),data=tile?.data||tile?.preview;
      if(!data)continue;
      const cells=new Map(data.cells),changed=[];
      // Include previously plain parcels on first publication. Work on
      // disposable copies so a failed revision never mutates active shells.
      const staged=new Map();
      for(const [k,part] of data.cells){
        const houses=part.houses.map(h=>{
          if(preserved(h))return null;
          if(h.campusArt?.site?.way&&h.campusArt.faces instanceof Map)
            return {...h,campusArt:null};
          if(h.campusArt||h.authored||h.model||h.part||h.lift||h.residence)return null;
          return {...h};
        });
        if(houses.some(Boolean))staged.set(k,{houses});
      }
      const candidates=new Map();
      for(const [k,part] of staged)candidates.set(k,{houses:part.houses.filter(Boolean)});
      apply({cells:candidates},frame);
      for(const [k,stage] of staged){
        const part=data.cells.get(k);
        let updated=false;
        const houses=part.houses.map((h,n)=>{
          const next=stage.houses[n];
          if(!next)return h;
          const prior=h.campusArt?.site?.way,way=next.campusArt?.site?.way;
          if(!prior&&!way)return h;
          if(!way||(prior&&prior!==way)||!Number.isFinite(next.height)||next.height<=0||
             !Number.isFinite(next.anchor?.x)||!Number.isFinite(next.anchor?.z))
            throw Error('Unmatched storefront revision');
          updated=true;
          return next;
        });
        if(updated){
          cells.set(k,{...part,houses});
          changed.push(k);
        }
      }
      if(changed.length)pending.push({data,cells,changed});
    }
    // Commit only after all active anchors passed. New cell identities also
    // update the skyline. The existing block queue retains old meshes on error.
    for(const {data,cells,changed} of pending){
      data.cells=cells;
      for(const k of changed){
        const block=blocks.get(k);
        if(block)block.artDirty=preview.storefrontId;
        failedBlocks.delete(k);
      }
    }
    if(pending.length){maskVersion++;dirty=true;refresh()}
  }
  let previewVersionSeen=0,placePosts=furnish,canopyRadius=plantRadius,facadeDecode;
  // Model changes affect draw output only. Reuse the block's houses and
  // let the ordinary distance queue coalesce updates, including during flight.
  function invalidateFieldFacades(predicate=()=>true,artId){
    let changed=false;
    for(const [k,block] of blocks){
      if(!predicate(block.houses))continue;
      block.facadesDirty=true;
      if(artId)block.artDirty=artId;
      failedBlocks.delete(k);
      changed=true;
    }
    if(changed){dirty=true;refresh()}
  }
  // Giza spans several street tiles. Keep the same handmade models and
  // anchors visible from the plateau, even during flight and tile outages.
  // Cache projections, never scan the regional art catalogue in follow().
  const pyramids=Object.entries(outdoorArt).filter(([id,w])=>id.startsWith('giza-')&&w.model==='pyramid');
  const pyramidWorks=new Set(pyramids.map(([,w])=>w));
  let plateauFrame=null;
  function clearPlateau(){
    if(!plateauFrame)return;
    for(const [id] of pyramids){
      const owner=artBlocks.get(id);
      if(!owner)continue;
      disposeGroup(owner.group);
      artBlocks.delete(id);artGeneration++;generation++;
    }
    plateauFrame=null;
  }
  function followPlateau(x,z,rev,now){
    const {ox,oz,span}=frame;
    if(!plateauFrame||plateauFrame.ox!==ox||plateauFrame.oz!==oz||plateauFrame.span!==span){
      clearPlateau();
      const [a,b]=frame.position(...outdoorArt['giza-khafre'].center);
      plateauFrame={ox,oz,span,a,b,loading:false,sites:null,retry:0};
    }
    const p=plateauFrame,d2=(x-p.a)**2+(z-p.b)**2;
    if(d2>2000**2){
      if((p.loading||p.sites)&&d2>2300**2)clearPlateau();
      return false;
    }
    if(p.loading||now<p.retry)return false;
    if(!p.sites){
      p.loading=true;
      const at=Object.assign(projection(),{ox,oz,span}),data={cells:new Map()};
      import('./outdoorModels.js').then(m=>m.placeOutdoor(data,at,key,pyramids)).then(()=>{
        if(plateauFrame!==p)return;
        p.sites=[...data.cells.values()].flatMap(part=>part.sites);
        p.loading=false;dirty=true;refresh();
      }).catch(err=>{
        if(plateauFrame!==p)return;
        p.loading=false;p.retry=performance.now()+5000;missingScenery(err);
      });
      return false;
    }
    if(p.checked===rev)return false;
    // Construct the nearest pending pyramid first, at most one per turn.
    // Only a changed foundation height requires replacing existing stonework.
    let next,base,best=Infinity;
    for(const site of p.sites){
      const h=ground(site.x,site.z);
      if(!Number.isFinite(h)||artBlocks.get(site.id)?.base===h)continue;
      const d=(x-site.x)**2+(z-site.z)**2;
      if(d<best){best=d;next=site;base=h}
    }
    if(!next){p.checked=rev;return false}
    const group=new T.Group();
    Object.assign(group.userData,handmade);
    group.name=next.id;
    try{
      build(group,[],[],[],[next],[],key(next.x,next.z),cell);
      const previous=artBlocks.get(next.id);
      if(previous)disposeGroup(previous.group);
      scene.add(group);
      artBlocks.set(next.id,{group,anchors:[next.art],base});
      generation++;artGeneration++;dirty=true;refresh();
      return true;
    }catch(err){
      disposeGroup(group);p.retry=now+5000;missingScenery(err);return false;
    }
  }
  const churchCell=key(churchSite.x,churchSite.z);
  const worshipSpace=()=>frame.home?blocks.get(churchCell)?.group.userData.livingWater:null;
  let leadX=0,leadZ=0;
  let passing=false;
  const occluded=new Set();
  let belowSurface=false;
  function surfaceView(tunnel){
    belowSurface=!!tunnel;
    if(!tunnel){
      for(const group of occluded)group.visible=true;
      occluded.clear();
      return;
    }
    // The Rungra deck is visible straight through the east portal.
    // Keep just the crossing blocks, leaving the hillside masked.
    const bore=passage?.seg[7];
    const viewDeck=bore?.kumnung&&bore.path.some(([x,z])=>
      (frame.ox+x/frame.span-13915)*4096>1800&&Math.hypot(x-passage.x,z-passage.z)<85);
    for(const {group} of blocks.values()){
      if(viewDeck&&group.userData.rungraDeck){
        if(occluded.delete(group))group.visible=true;
      }else if(group.visible){
        group.visible=false;occluded.add(group);
      }
    }
  }
  let gradeDeferred=false;
  function follow(x,z,rev,altitude=0,roadEnd,velocity,deferBake=false,driving=false){
    // Wake the same cell even when the DEM failed or the user left the
    // arrival flow without a new terrain revision.
    if(gradeDeferred&&!deferBake)dirty=true;
    gradeDeferred=deferBake;
    worshipSpace()?.tick(x,z);
    for(const study of mountedStudies())study.tickEntry?.(x,z);
    updateCapture(frame,x,z);
    if(preview?.storefronts&&preview.storefronts!==appliedFronts){
      try{refreshFronts(preview.storefronts);appliedFronts=preview.storefronts}
      catch(error){
        preview.storefronts=appliedFronts;
        preview.partFailed=true;
        console.warn('[preview] Kept previous storefronts',error);
      }
    }
    if(preview&&preview.facadeDecode!==facadeDecode){
      facadeDecode=preview.facadeDecode;
      if(preview.fittedRims)invalidateFieldFacades(houses=>houses.some(h=>preview.fittedRims.has(h.rim)),preview.facadeId);
    }
    if(preview&&preview.revision!==previewVersionSeen){
      const posts=preview.roadside?.furnish||furnish,radius=preview.plants?.plantRadius||plantRadius;
      // Only blocks with relevant inputs need a new bake. Keep the terrain
      // revision stable so this cannot refit decks or restart the skyline.
      for(const [k,b] of blocks){
        const signs=posts!==placePosts&&(b.roadside||b.parts.some(p=>p.roadside?.length));
        const plants=radius!==canopyRadius&&(b.trees.length||b.candidates.length||sfCells.has(k));
        if(!signs&&!plants)continue;
        b.artDirty=preview.streetId;
        failedBlocks.delete(k);
        dirty=true;
      }
      placePosts=posts;canopyRadius=radius;
      previewVersionSeen=preview.revision;
    }
    if(frame.reviewRevision)rev=rev+':'+frame.reviewRevision;
    // Leave a turn for campus facades even at low frame rates. Crossing
    // into a new cell or changing terrain bypasses this pause.
    const yieldBlock=builtThisFrame&&(compactGraphics||busyFrames());
    builtThisFrame=false;
    const now=performance.now(),inspect=inspecting(x,z,altitude,velocity,now);
    // Walking can have no velocity sample. Retain pressure through brief
    // stops and let idle frames finish the outer ring at normal speed.
    // A walker may have no velocity sample. Prioritize the approaching
    // outer row before crossing its boundary, preserving the inner nine.
    if(priorX!==undefined&&(x!==priorX||z!==priorZ)){
      movingUntil=now+140;
      const dx=x-priorX,dz=z-priorZ,dist=Math.hypot(dx,dz);
      if(dist>.001&&dist<cell){
        walkX=dx/dist;walkZ=dz/dist;
      }else if(dist>=cell)walkX=walkZ=0;
    }
    priorX=x;priorZ=z;
    const high=altitude>80&&!inspect;
    if(!yieldBlock&&followPlateau(x,z,rev,now)){
      builtThisFrame=true;return;
    }
    const wide=altitude>(panorama?15:28);
    const floor=high?Math.floor((ground(x,z)+altitude)/24)*24:Infinity;
    if(floor!==clearance){dirty=true;clearance=floor}
    if(wide!==panorama){
      panorama=wide;dirty=true;
      // Keep shared skyline batches through takeoff and landing.
    }
    if(high!==airborne){
      airborne=high;dirty=true;nextBlock=nextTraffic=0;
    }
    roadEnd?.(0);
    if(!airborne||now>=nextTraffic){
      traffic.update(x,z,blocks);
      autos.service.crossings=traffic.crossings;
      autos.update(x,z,blocks,generation,traffic.paused,frame.home&&campus(x,z));
      nextTraffic=now+80;
    }
    roadEnd?.(1);
    // Keep destination roads and collision data for exit validation. While
    // underground, skip drawing the surface and building the outer ring.
    const ridingRoad=autos.service.fleet.some(c=>c.inBore&&(c.occupied||c.rider));
    if(passage&&Math.hypot(x-passage.x,z-passage.z)>4)passage=null;
    const tunnel=traffic.tunnel||ridingRoad||!!passage;
    surfaceView(tunnel);
    bores.update(blocks,x,z,generation,!!passage||ridingRoad||(!traffic.named&&traffic.tunnel),!!tunnel);
    // Use the same lower-cost mapped facades on a passenger bus. Keep
    // them during traffic-light stops to avoid rebuilding each intersection.
    const onBus=autos.service.fleet.some(car=>car.passenger&&car.occupied);
    const movingView=traffic.cruising||onBus;
    if(passing!==movingView){passing=movingView;dirty=true}
    const {span,ox,oz}=frame;
    const a=Math.floor(x/cell),b=Math.floor(z/cell);
    // Retain imagery and surveys for local descents. On longer flights
    // these caches otherwise pin the takeoff neighbourhood all the way
    // to the next projection. Keep a full z14 span plus the buffer for
    // nearby outlines and the landing blocks. Leave live geometry alone.
    if(!airborne){
      groundX=x;groundZ=z;
      other.follow(x,z);photo.follow(x,z);survey.follow(x,z);details.follow(x,z);
    }else if(compactGraphics&&groundX!==null&&
        Math.max(Math.abs(x-groundX),Math.abs(z-groundZ))>Math.max(1500,span+640)){
      groundX=null;
      other.reset();photo.reset();survey.reset();
      extra.clear();extraFits=null;outlinesVersion=-1;treeVersion++;
    }
    roadEnd?.(2);
    // Predict the next cell from movement, independent of camera aim.
    // Only reschedule when the projected cell changes. Never shift the
    // current collision grid, landing priority or visible neighbourhood.
    const speed=(panorama||driving)&&velocity?Math.hypot(velocity.x,velocity.z):0;
    const lead=speed>5?Math.min(4,cell/speed):0;
    const walking=!driving&&!panorama&&!tunnel&&!passing&&now<movingUntil;
    const aheadX=lead?Math.floor((x+velocity.x*lead)/cell)-a:walking?Math.floor((x+walkX*64)/cell)-a:0;
    const aheadZ=lead?Math.floor((z+velocity.z*lead)/cell)-b:walking?Math.floor((z+walkZ*64)/cell)-b:0;
    if(leadX!==aheadX||leadZ!==aheadZ){
      leadX=aheadX;leadZ=aheadZ;dirty=true;
    }
    const force=retry&&now>=retry;
    if(last===key(x,z)&&version===rev&&!force&&(!dirty||yieldBlock||panorama&&now<nextBlock)){
      distant.update(generation);
      return;
    }
    if(force)retry=0;
    dirty=false;last=key(x,z);
    // Only grid coordinates survive a scheduling pass. Tile state, block
    // revisions and distances to the moving player still change within a cell.
    if(!grid||grid.center!==last||grid.ox!==ox||grid.oz!==oz||grid.span!==span){
      const wanted=new Map(),local=new Map();
      for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){
        wanted.set(i+','+j,{i,j,d2:(i-a)**2+(j-b)**2});
        for(let u=i;u<=i+1;u++)for(let v=j;v<=j+1;v++){
          const tx=Math.floor(ox+u*cell/span),tz=Math.floor(oz+v*cell/span);
          if(tz<0||tz>=N)continue;
          const k=tileKey(tx,tz);
          if(!local.has(k))local.set(k,{tx,tz});
        }
      }
      grid={center:last,ox,oz,span,wanted,local};
    }
    const {wanted,local}=grid,keep=new Set(local.keys());
    let nearest,nearestDistance=Infinity,upgrade,upgradeDistance=Infinity;
    for(const [k,{tx,tz}] of local){
      const tile=tiles.get(k);
      if(force&&tile?.failed&&!tile.busy){
        // Keep the mounted artwork until replacement streets arrive.
        tile.distant=false;
        fetchTile(tx,tz,tile);
        continue;
      }
      if(tile){
        // A new overhead tile needs only its skyline. Keep the source
        // bytes for descent. Promote early around tall buildings.
        if(tile.distant&&(!airborne||nearRoofs(a,b,clearance-50,[tile]).size))tile.distant=false;
        if(!tile.distant&&tile.preview&&!tile.busy&&!tile.failed){
          const distance=(tx+.5-ox-x/span)**2+(tz+.5-oz-z/span)**2;
          if(distance<upgradeDistance){upgradeDistance=distance;upgrade={tx,tz,tile}}
        }
        continue;
      }
      if(airborne){
        const distance=(tx+.5-ox-x/span)**2+(tz+.5-oz-z/span)**2;
        if(distance<nearestDistance){nearestDistance=distance;nearest={k,tx,tz,distant:true}}
      }else{
        const t={controller:new AbortController()};tiles.set(k,t);fetchTile(tx,tz,t);
      }
    }
    // A fast driver can cross a block in just over two seconds.
    // Preload at most one more vector tile ahead, after local requests,
    // without evicting the driver's current block or its neighbours.
    if(driving&&!panorama&&!tunnel&&(leadX||leadZ)){
      const tx=Math.floor(ox+(a+.5+3*leadX)*cell/span);
      const tz=Math.floor(oz+(b+.5+3*leadZ)*cell/span);
      const k=tileKey(tx,tz);
      if(tz>=0&&tz<N&&!keep.has(k)){
        keep.add(k);
        if(!tiles.has(k))nearest={k,tx,tz,distant:false};
      }
    }
    // Keep the current skyline first. With spare cache space, fetch one
    // preview from the next sightline using the same serial request slot.
    // Show the next blocks before full streets arrive. Share the same
    // batched silhouettes in flight, keeping the full street grid intact.
    const skylineReach=panorama?horizon:Math.min(horizon,4*cell);
    if(!tunnel||panorama){
      const cx=ox+(a+.5)*cell/span,cz=oz+(b+.5)*cell/span,r=(skylineReach+cell)/span;
      const px=cx+leadX*cell/span,pz=cz+leadZ*cell/span;
      const around=[];
      let advance;
      for(let tx=Math.floor(Math.min(cx,px)-r);tx<=Math.max(cx,px)+r;tx++)
      for(let tz=Math.max(0,Math.floor(Math.min(cz,pz)-r));tz<=Math.max(cz,pz)+r&&tz<N;tz++){
        const k=tileKey(tx,tz);
        if(keep.has(k))continue;
        const dx=Math.max(0,Math.abs(tx+.5-cx)-.5),dz=Math.max(0,Math.abs(tz+.5-cz)-.5);
        if(dx*dx+dz*dz<=r*r)around.push({k,tx,tz,d:dx*dx+dz*dz});
        else if(leadX||leadZ){
          const d=Math.max(0,Math.abs(tx+.5-px)-.5)**2+Math.max(0,Math.abs(tz+.5-pz)-.5)**2;
          if(d<=r*r&&(!advance||d<advance.d))advance={k,tx,tz,d};
        }
      }
      around.sort((a,b)=>a.d-b.d);
      if(advance)around.push(advance);
      for(const q of around){
        if(keep.size>=(skylineReach<1000?4:6))break;
        keep.add(q.k);
        if(force&&tiles.get(q.k)?.failed){
          if(tiles.get(q.k).data)deckKey='';
          tiles.get(q.k).controller.abort();
          tiles.delete(q.k);
        }
        if(!nearest&&!tiles.has(q.k))nearest={...q,distant:true};
      }
    }
    for(const [k,t] of tiles)if(!keep.has(k)){
      t.controller.abort();tiles.delete(k);
      // A cancelled request with no published street or skyline tile
      // contributed neither names nor outlines to the active window.
      if(t.data||t.preview)coverVersion++;
      if((t.data||t.preview)?.mask.water.length)waterVersion++;
      if(t.preview)maskVersion++;
      if(t.data){deckKey='';maskVersion++;treeVersion++}
    }
    // Descent can make multiple cached previews eligible in one frame.
    // Decode the nearest first. Its completion queues the next pass.
    if(upgrade&&![...tiles.values()].some(t=>t.busy&&t.raw)){
      fetchTile(upgrade.tx,upgrade.tz,upgrade.tile);
    }
    // Only one new vector request at a time in flight. Successful decodes
    // mark the stream dirty and recalculate priority at the current position.
    if(nearest&&![...tiles.values()].some(t=>t.busy)){
      const {k,tx,tz}=nearest,t={controller:new AbortController(),distant:nearest.distant};
      tiles.set(k,t);fetchTile(tx,tz,t);
    }
    for(const [k,block] of blocks)if(!wanted.has(k))remove(k,block);
    for(const k of failedBlocks.keys())if(!wanted.has(k))failedBlocks.delete(k);
    // Keep decoding streets behind the arrival cover, but do not bake
    // an entire neighbourhood on the initial flat mesh. Replacing those
    // groups one per turn leaves the old trees and roofs in midair.
    if(deferBake){version=rev;return}
    const towers=airborne?nearRoofs(a,b,clearance-26,[...tiles.values()]):null;
    // A mounted block masks its skyline cell even in high flight. If the
    // DEM changed while climbing, rebuild that existing owner on the new
    // grade before allowing the tower-only fast path. Keep the ordinary
    // one-block budget, failure handling and frozen footprint selection.
    if(airborne)for(const [k,block] of blocks)if(block.rev!==rev)towers.add(k);
    if(airborne&&!towers.size){
      version=rev;
      distant.plan(a,b,rev,tiles,maskVersion);
      distant.update(generation);
      return;
    }
    // Never stall the first block for optional imagery or survey requests.
    // A completed source revision uses the regular one-block refresh queue.
    // Nearby geometry stays locked on approach.
    // Include a halo around the visible cells so an approach isn't pinned
    // to the ground when a map cell beyond it hasn't been built yet.
    roadEnd?.(3);
    // Full tile publication, retirement and reset invalidate deckKey.
    // Photos, distant previews and painted courts do not alter road or rail
    // segments. Keep the entire halo, terrain revision and GTFS projection.
    const profile=last+','+rev+','+ox+','+oz+','+span;
    if(deckKey!==profile){
      const nearby=[];
      for(const t of tiles.values())if(t.data){
        for(let i=a-4;i<=a+4;i++)for(let j=b-4;j<=b+4;j++){
          const p=t.data.cells.get(i+','+j);
          if(p)nearby.push(p);
        }
      }
      fitDecks(nearby,ground,traffic.clearTrack);
      deckKey=profile;
    }
    roadEnd?.(4);
    const sourceKey=last+','+coverVersion+','+other.revision;
    if(!airborne&&outlinesVersion!==sourceKey){
      const nearby=other.around((a+.5)*cell,(b+.5)*cell,cell*2.5);
      const fresh=fillOutlines(tiles,details.ways.concat(nearby),inside,buildingMask());
      const context=[];
      for(const part of fresh.values()){
        part.sources=part.houses;
        part.houses=part.sources.map(h=>({...h}));
      }
      for(const t of tiles.values())if(t.data){
        t.data.applyParcels(fresh);
        context.push(...t.data.names);
      }
      archRoofs(fresh);
      characterize(fresh,context,frame.coords);
      for(const [k,part] of fresh){
        const old=extra.get(k);
        if(old&&old.houses.length===part.houses.length&&old.houses.every((h,i)=>
          part.sources[i]===old.sources[i]&&part.houses[i].kind===h.kind&&part.houses[i].design===h.design))fresh.set(k,old);
      }
      if(extra.size!==fresh.size||[...fresh].some(([k,p])=>extra.get(k)!==p)){
        extraFits=fresh.size?treeClearance(footprints(fresh),inside):null;
        treeVersion++;
      }
      extra=fresh;outlinesVersion=sourceKey;
    }
    const ownerKey=sourceKey+','+outlinesVersion+','+artRevision;
    if(ownerKey!==resolvedKey){
      const nearby=[];
      // Include neighboring owners even when the duplicate belongs to a
      // different block. Keep the tile and art registries untouched.
      for(let u=a-4;u<=a+4;u++)for(let v=b-4;v<=b+4;v++){
        const id=u+','+v;
        for(const tile of tiles.values()){
          const p=tile.data?.cells.get(id);
          if(p)nearby.push(p);
        }
        if(extra.has(id))nearby.push(extra.get(id));
      }
      resolved=authoredParts(nearby,inside,resolved);
      resolvedKey=ownerKey;
    }
    roadEnd?.(5);
    version=rev;
    let pending=null,more=false;
    // Strict comparison keeps the original scan order for equal distances.
    let leadPriority=0;
    function queue(k,d2,parts,reuse=false,houses){
      d2-=leadPriority;
      if(pending&&d2>=pending.d2){more=true;return}
      if(pending)more=true;
      pending={k,d2,parts,reuse,houses};
    }
    for(const [k,{i,j,d2}] of wanted){
      // During low flight the nearest nine blocks still carry full detail.
      // Keep the outer ring if already built, including terrain refreshes.
      // Prepare only the incoming edge from already local data. Its d2
      // sorts after all nine current blocks in the same one-block queue.
      const old=blocks.get(k);
      if((tunnel||passing)&&d2>2)continue;
      const incoming=Math.abs(i-a-leadX)<=1&&Math.abs(j-b-leadZ)<=1;
      // Keep the centre and all eight neighbours first. Within the
      // outer ring, finish the approaching side before the trailing edge.
      leadPriority=(driving||walking)&&incoming&&d2>2?d2-2.5:0;
      if(towers?!towers.has(k):panorama&&d2>2&&!incoming&&(!old||old.rev===rev))continue;
      const parts=[];
      for(const tile of tiles.values()){
        const part=tile.data?.cells.get(k);
        if(part)parts.push(resolved.get(part)??part);
      }
      if(extra.has(k))parts.push(resolved.get(extra.get(k))??extra.get(k));
      const failed=failedBlocks.get(k);
      if(failed){
        // A later survey, shop response or terrain edit may repair this
        // block without replacing its base map objects.
        if(failed.rev===rev&&failed.photo===photo.revision&&failed.detail===details.revision&&
           failed.scan===survey.state.revision&&failed.parts.length===parts.length&&
           parts.every((p,i)=>p===failed.parts[i]&&p.deckVersion===failed.decks[i]))continue;
        failedBlocks.delete(k);
      }
      if(old?.passing&&!passing){queue(k,d2,parts);continue}
      if(old){
        // Lock a block permanently on approach. Only refine unvisited, distant
        // buildings. Replanting and changes to terrain reuse their geometry.
        // Give newly resumed surveys a chance to refine blocks seen only
        // from above. Freeze the footprint before the player reaches it.
        if(altitude<28&&Math.hypot((i+.5)*cell-x,(j+.5)*cell-z)<225)old.locked=true;
        const same=old.parts.length===parts.length&&parts.every((p,i)=>p===old.parts[i]);
        const refine=!airborne&&!old.locked&&(old.photo!==photo.revision||old.detail!==details.revision||old.scan!==survey.state.revision);
        // A shop response can arrive after approach has frozen the geometry.
        // Allow a single sign pass per revision, keeping the existing block queue.
        if(same&&!refine&&!airborne&&old.shops!==details.revision){
          roadEnd?.(6);
          const houses=details.withShops(old.houses,inside);
          roadEnd?.(20);
          // Preserve the locked footprints while allowing late street details.
          if(houses!==old.houses||old.roadside!==details.roadside.get(k)||
             (details.driving.get(k)&&old.evidence!==details.driving.get(k))||
             old.furniture!==details.furniture.get(k)||old.planting!==details.planting.get(k)){
            queue(k,d2,parts,true,houses);continue;
          }
          old.shops=details.revision;
        }
        // A late tile or survey can put a new wall in a different cell
        // without changing this block's source parts. Check its existing
        // candidates once, rebuilding only if a placement actually changes.
        if(same&&!refine&&old.treeVersion!==treeVersion&&!old.replant){
          old.treeVersion=treeVersion;
          let next;
          roadEnd?.(6);
          try{next=accepted(old.candidates,old.sites,k,old.parts)}
          catch(error){
            // A hot radius can also run during a placement check, before
            // the guarded block bake. Keep the prior trees on that path.
            if(canopyRadius===plantRadius)throw error;
            canopyRadius=plantRadius;
            preview.partFailed=true;
            console.warn('[preview] Keeping previous trees',error);
            next=old.trees;
          }
          roadEnd?.(21);
          old.replant=old.trees.length!==next.length||next.some((row,i)=>row!==old.trees[i])||
            old.queries.some(([x,z,r,ok])=>fits(x,z,r)!==ok);
          roadEnd?.(22);
        }
        if(same&&!refine&&!old.replant&&!old.facadesDirty&&!old.artDirty&&old.rev===rev&&(!old.trees.length||old.flora===flora)&&
           parts.every((p,i)=>p.deckVersion===old.deckVersions[i]))continue;
        if(same&&!refine){queue(k,d2,parts,true);continue}
      }
      if(old&&!parts.length){
        roadEnd?.(6);
        remove(k,old);
        roadEnd?.(23);
      }
      if(parts.length)queue(k,d2,parts);
    }
    roadEnd?.(6);
    // Build at most one block per frame, starting at the player's feet.
    // Never delay the nearest nine blocks or their collision updates.
    // Keep the queue dirty so position and tile priority are re-evaluated.
    if(pending&&!panorama&&wanted.get(pending.k).d2>2){
      const pressure=busyFrames();
      if((pressure||now<movingUntil)&&now<nextOuter){
        dirty=true;refresh();
        return;
      }
    }
    if(pending){
      const {k,parts,reuse}=pending,previous=blocks.get(k);
      const [gx,gz]=frame.position(...outdoorArt['giza-khufu'].center);
      const [stationX,stationZ]=frame.position(37.733127,-122.49988);
      const [depotX,depotZ]=frame.position(37.733264,-122.500212);
      const [aviX,aviZ]=frame.position(37.731822,-122.504453);
      const [barnX,barnZ]=frame.position(37.732308,-122.5044);
      const [bathX,bathZ]=frame.position(37.735196,-122.506999);
      const plateau=Math.abs(gx)<12000&&Math.abs(gz)<12000;
      const block=wanted.get(k);
      const courtFrame=reuse?null:palaceFrame(frame,(block.i+.5)*cell,(block.j+.5)*cell);
      const added=extra.get(k)?.houses,checks=[];
      const offTrack=h=>installed(h)||!traffic.onTrack(h,inside);
      const paths=parts.flatMap(p=>p.roads),rails=parts.flatMap(p=>p.rails);
      const evidence=details.driving.get(k)||previous?.evidence;
      let group=new T.Group(),houses,baseCandidates,candidates,trees,sites,treeEdge;
      try{
        houses=reuse?(pending.houses||previous.houses):details.withShops(parts.flatMap(p=>p.houses).filter(h=>installed(h)||!added||!h.inferred||
          !added.some(q=>inside(h.x,h.z,q.rim[0])||inside(q.x,q.z,h.rim[0]))).map(h=>{
          if(installed(h)||h.part)return h;
          // OpenFreeMap 559543152, restroom 7023935761. Current name:
          // https://www.sfzoo.org/dining-shopping/
          if(Math.abs(h.x-stationX)<4&&Math.abs(h.z-stationZ)<4&&h.size>278&&h.size<356&&
             !h.model&&!h.lift&&!h.edited&&!h.authored&&!h.protected&&!h.draw&&!h.entryId)
            return {...h,part:'stationCafe',levels:1,pitched:false,
              colour:'#edcf9c',tile:'#37554a',name:'The Station Café'};
          // Little Puffer depot POI 38599097291. Tile 2616/6335,
          // ring beginning 3586,631. Feature 56960020 includes other sites.
          if(Math.abs(h.x-depotX)<3&&Math.abs(h.z-depotZ)<3&&h.size>38&&h.size<70&&
             !h.model&&!h.lift&&!h.edited&&!h.authored&&!h.protected&&!h.draw&&!h.entryId)
            return {...h,part:'pufferDepot',height:4.18,levels:1,pitched:false,
              colour:'#f2d29b',tile:'#365446',name:'Little Puffer Depot'};
          // OpenFreeMap building 289416600 beside the African Aviary.
          if(Math.abs(h.x-aviX)<5&&Math.abs(h.z-aviZ)<5&&h.size>320&&h.size<435&&
             !h.model&&!h.lift&&!h.edited&&!h.authored&&!h.protected&&!h.draw&&!h.entryId)
            return {...h,part:'aviary',levels:1,pitched:false,colour:'#b79d75',tile:'#425746'};
          // African Savanna, OpenFreeMap 2616/6335 ring starting 2811,831.
          // https://www.sfzoo.org/wp-content/uploads/2026/09/VisitorGuide-3-2026.pdf
          if(Math.abs(h.x-barnX)<5&&Math.abs(h.z-barnZ)<5&&h.size>400&&h.size<900&&
             !h.model&&!h.lift&&!h.edited&&!h.authored&&!h.protected&&!h.draw&&!h.entryId)
            return {...h,part:'savannaBarn',levels:1,pitched:false,
              colour:'#d1ab7a',tile:'#59675b'};
          // Existing Sloat beach restroom, not the proposed replacement.
          // https://www.nps.gov/places/000/sloat-boulevard-ocean-beach-access.htm
          if(Math.abs(h.x-bathX)<2&&Math.abs(h.z-bathZ)<2&&h.size>95&&h.size<150&&
             !h.model&&!h.lift&&!h.edited&&!h.authored&&!h.protected&&!h.draw&&!h.entryId)
            return {...h,part:'beachRestroom',height:3.45,levels:1,pitched:false,
              colour:'#c9c3ac',tile:'#757a73',name:'Sloat Boulevard Restrooms'};
          // Classify after structuralParts, visits and door ownership resolve.
          // A measured roof slope still uses the slope kit in district.
          if((h.structureKind||h.mappedCanopy)&&!h.steps&&!h.colonnade&&!h.model&&
             !h.profile&&!h.edited&&!h.protected&&!h.draw&&!h.entryId&&!h.partSlope&&
             !h.reviewedShell&&!h.shape&&!h.roofHeight&&!h.surveyHeight&&!h.styleInfo&&
             !h.mappedEntry&&!h.outlets?.length&&!h.tenants?.length)
            return {...h,part:'structure',pitched:false};
          // Giza's cemetery outlines otherwise receive windows and pitched
          // roofs. Keep their mapped polygons, measured heights and named
          // facilities. Estimate low courses only on unclassified outlines.
          // https://egymonuments.gov.eg/en/monuments/eastern-and-western-cemeteries
          if(plateau&&!h.kind&&!h.lift&&!h.model&&!h.levels&&(h.unknown||h.inferred)){
            const a=h.x-gx,b=h.z-gz;
            if((a>118&&a<390&&b> -65&&b<224)||
               (a< -122&&a> -505&&b> -144&&b<161)||
               (Math.abs(a)<124&&b>119&&b<182)){
              return {...h,part:'base',height:Math.min(h.height,Math.max(1.25,Math.sqrt(h.size)*.17)),
                pitched:false,colour:'#c7a87c',tile:'#dfc495'};
            }
          }
          // A survey or a whole-building tag can name and tint the podium,
          // but its total height must not replace one level of a stack.
          if(h.tiered){
            const tagged=details.match(h,inside);
            return tagged===h?h:{...tagged,height:h.height,levels:h.levels,pitched:h.pitched};
          }
          const model=survey.match(h,inside);
          return model?{...h,model,height:model.height,levels:model.levels||h.levels}:details.match(h,inside);
        }).map(h=>{
          const seed=seedFor(h);
          if(installed(h))return {...h,seed};
          return tradition({...h,seed},details.names,courtFrame);
        }).flatMap(h=>preserved(h)||h.part||h.tiered||h.campusArt||h.authored||h.east?.imperial?[h]:photo.split(h)).map(h=>preserved(h)||h.authored||h.part||h.campusArt||h.styleInfo?.spec?h:photo.roof(h.stepped?h:other.enrich(h))),inside).filter(offTrack);
        roadEnd?.(7);
        sites=parts.flatMap(p=>p.sites);
        if(evidence){
          refineRoads(evidence,paths);
          for(const part of parts)if(part.tunnelRoads)refineRoads(evidence,part.tunnelRoads);
          addRails(evidence,k,paths,sites,()=>mapParts((block.i+.5)*cell,(block.j+.5)*cell,cell));
        }
        for(let i=0;i<sites.length;i++)if(sites[i].kind==='playground')
          sites[i]=friendSite(sites[i],frame,inside);
        // Rungra Alpa Mare. Replace only the three ground pitches
        // beneath the roof courts. Keep point names and map coverage.
        if(!frame.home&&sites.some(p=>p.kind==='pitch')){
          const [cx,cz]=frame.position(39.032178,125.75294);
          sites=sites.filter(p=>{
            if(p.kind!=='pitch')return true;
            const e=p.x-cx-844,n=p.z-cz+342;
            if(Math.abs(e)>45||Math.abs(n)>15)return true;
            const x=.985244*e+.17115*n,z=.985244*n-.17115*e;
            return Math.abs(z)>4||Math.min(Math.abs(x),Math.abs(Math.abs(x)-35.5))>4;
          });
        }
        if(frame.home&&k===churchCell)sites.push(churchSite);
        gilmanShore(frame,key,k,sites);
        sunsetSites(frame,key,k,sites);
        lemurSite(frame,key,k,sites);
        familyFarm(frame,key,k,sites);
        burrowSites(frame,key,k,sites);
        gardenSite(frame,key,k,sites);
        mandrillSite(frame,key,k,sites);
        snowSite(frame,key,k,sites);
        lionSite(frame,key,k,sites);
        gulchSite(frame,key,k,sites);
        bongoSite(frame,key,k,sites);
        rhinoSite(frame,key,k,sites);
        zooRails(frame,key,k,sites);
        queries=checks;
        let roadside=details.roadside.get(k);
        // AC Transit 55314, southbound Euclid at Virginia. The agency point
        // falls in the service drive. Put the flag on the adjacent curb.
        // https://www.actransit.org/stop/55314
        if(frame.home&&k===key(-254.6,-614.4)){
          const points=roadside?.points||[];
          const flag={type:'bus',x:-254.6,z:-614.4,routes:['65']};
          roadside={points:[flag,...points.filter(p=>p.type!=='bus'||Math.hypot(p.x+254.6,p.z+610.3)>5)]};
        }
        placePosts(paths,sites,parts,roadside,houses,inside,treeFits,frame);
        sloatStops(frame,key,k,sites);
        // Rungra has purpose-built multi-head standards at the track.
        // Preserve street lamps outside the fence and all other furniture.
        if(!frame.home&&sites.some(site=>site.kind==='lamp')){
          const [mx,mz]=frame.position(39.032178,125.75294);
          sites=sites.filter(site=>{
            if(site.kind!=='lamp')return true;
            const e=site.x-mx-1233,n=site.z-mz-446;
            return Math.abs(.97457*e+.22408*n)>32.5||Math.abs(.97457*n-.22408*e)>83;
          });
        }
        mappedWalks(paths,frame,k,cell,details.roadside,sites);
        group.userData.draws=captureDraws(preview,true,()=>{
          art.placeRoadSigns(frame,k,key,sites,mapParts,houses,inside);
          let furniture=details.furniture.get(k);
          // A late OSM detail response can contain the same memorial seats.
          if(furniture&&sites.some(p=>p.memorialSeat)){
            const seats=sites.filter(p=>p.memorialSeat);
            furniture={...furniture,points:furniture.points.filter(p=>p.type!=='bench'||
              !seats.some(q=>(p.x-q.x)**2+(p.z-q.z)**2<.25))};
          }
          if(furniture)art.placeFurniture(paths,sites,furniture,houses,inside,treeFits,surface);
          baseCandidates=reuse?previous.baseCandidates:photo.plant(k,cell,parts.flatMap(p=>p.trees),houses,rails.length?paths.concat(rails):paths,plantable);
          candidates=downtownPlants(frame,mergePlanting(baseCandidates,details.planting.get(k)));
          // Store inferred stems with the block. Late mask checks compare
          // candidates by identity to avoid rebaking an unchanged grove.
          if(!frame.home){
            candidates=sanctuaryPlants(frame,candidates,k,cell);
            const [px,pz]=plotCenter();
            if(Math.abs(px)<14000&&Math.abs(pz)<14000)candidates=pumaTrees(frame,k,cell,candidates);
          }
          // Road furniture is placed after house clearance. Keep its
          // anchors outside the same passenger corridor as the planting.
          if(traffic.caltrain)sites=sites.filter(p=>!Number.isFinite(p.x+p.z)||
            !/lamp|sign|pole|light|bench|tree|hydrant/i.test((p.kind||'')+' '+(p.type||''))||
            traffic.clearTrack(p.x,p.z,.85));
          trees=accepted(candidates,sites,k,parts,treeEdge={});
          roadEnd?.(8);
          if(passing){
            const detail=[],shell=[];
            for(const h of houses){
              if(preserved(h)||h.authored||h.campusArt||frame.surveyCovers?.(h))detail.push(h);
              else{
                h.radius??=Math.max(...h.rim[0].map(([a,b])=>Math.hypot(a-h.x,b-h.z)));
                shell.push(h);
              }
            }
            railView(group,shell,ground,seedFor,frame.coords);
            build(group,detail,paths,trees,sites,rails,k,cell,roadEnd);
          }else build(group,houses,paths,trees,sites,rails,k,cell,roadEnd);
        });
        if(previous?.artDirty&&previous.group.children.length)validateDraw(group,previous.group);
        roadEnd?.(16);
      }catch(error){
        roadEnd?.(19);
        // Late enrichment and site renderers run after tile decoding. If one
        // fails, use the original outlines and roads, without another fetch.
        disposeGroup(group);
        if(previous?.artDirty){
          preview.partFailed=true;
          console.warn('[preview] Keeping mounted street block',k,error);
        }else missingScenery(error);
        const failure={parts,rev,photo:photo.revision,detail:details.revision,
          scan:survey.state.revision,decks:parts.map(p=>p.deckVersion)};
        if(previous?.artDirty||previous&&previous.parts.length===parts.length&&parts.every((p,i)=>p===previous.parts[i])){
          // Refresh failed. Keep the intact block and its climb surfaces.
          failedBlocks.set(k,failure);dirty=true;refresh();return;
        }
        group=new T.Group();checks.length=0;
        baseCandidates=candidates=[];trees=[];sites=[];treeEdge=undefined;
        try{
          houses=parts.flatMap(p=>p.houses).filter(offTrack).map(h=>{
            if(installed(h))return {...h,seed:seedFor(h)};
            const {x,z,rim,size,height,lift,levels,colour,tile,name,shape,anchor}=h;
            const [lat,lon]=frame.coords(x,z);
            return {x,z,rim,size,height,lift,levels,colour,tile,name,shape,anchor,seed:buildingSeed(lat,lon)};
          });
          group.userData.draws=captureDraws(preview,false,()=>build(group,houses,paths,trees,sites,rails,k,cell));
          roadEnd?.(19);
        }catch(baseError){
          // Leave the last working block mounted. A bad base map must not
          // monopolize the queue. New data or re-entry permits another try.
          disposeGroup(group);failedBlocks.set(k,failure);
          if(location.hash==='#dev')console.warn('[world] Cannot draw map block',k,baseError);
          dirty=true;refresh();return;
        }
      }finally{queries=null}
      if(blocks.has(k))remove(k,blocks.get(k),treeEdge);
      else edgeChange(k,undefined,treeEdge);
      const busPosts=sites.filter(p=>p.type==='bus'&&p.draw);
      const tunnelRails=parts.some(p=>p.tunnelRails)?parts.flatMap(p=>p.tunnelRails||[]):null;
      // Each memorial block shares the same site overlay and mount lifetime.
      const crossings=crossingPlan(paths.find(s=>s.walks)?.walks)??sites.find(p=>p.plazaMap)?.plazaMap;
      blocks.set(k,{treeEdge,evidence,passing,tunnelRails,crossings,floorStudy:houses.find(h=>h.campusArt?.mapAt)?.campusArt,trees,baseCandidates,candidates,sites,busPosts,furniture:details.furniture.get(k),planting:details.planting.get(k),queries:checks,treeVersion,rails,roadside:details.roadside.get(k),locked:!!previous?.locked,photo:photo.revision,
        shops:reuse&&!pending.houses?previous.shops:details.revision,detail:details.revision,scan:survey.state.revision,rev,group,houses,parts,deckVersions:parts.map(p=>p.deckVersion),flora});
      if(paths.some(s=>s[7]?.rungra))group.userData.rungraDeck=true;
      generation++;scene.add(group);if(tunnel)surfaceView(true);
      if(group.userData.forumCut){
        forumOwner=group;
        syncForum?.(group.userData.forumCut);
      }
      frame.original?.mounted?.(group,previous?.group,houses);
      // A museum can be visible before its detailed street tile arrives.
      scene.dispatchEvent({type:'street:mounted',group});
      let anchors;
      for(const s of sites)if(s.art)(anchors??=[]).push({...s.art,...handmade});
      for(const h of houses)if(h.campusArt?.art){
        (anchors??=[]).push({...h.campusArt.art,...handmade});
      }
      if(anchors){artBlocks.set(k,{group,anchors});artGeneration++}
      if(previous?.artDirty)swapped(preview,'street',k,previous.group.uuid,group.uuid,previous.artDirty,[group]);
      roadEnd?.(17);
      builtThisFrame=true;
      if(panorama)nextBlock=performance.now()+(airborne?72:42);
      else nextOuter=performance.now()+(busyFrames()?96:48);
      dirty=dirty||more;
      if(dirty)refresh();

    }
    distant.plan(a,b,rev,tiles,maskVersion,skylineReach);
    distant.update(generation);
  }
  const memorial=memorialClearance(frame);
  function blocked(x,z){
    if(campus(x,z))return false;
    if(memorial(x,z))return true;
    for(const b of blocks.values())for(const h of b.houses){
      if(blocksHouse(h,x,z,frame,inside))return true;
    }
    return false;
  }
  // Only mounted frontages, authored thresholds and actual parking signs.
  function guidePost(x,z){
    let best,d2=18*18;
    function take(ref,name,a,b,nx,nz,parking=false){
      const d=(a-x)**2+(b-z)**2;
      if(!(d<d2)||!Number.isFinite(nx+nz))return;
      best={ref,name,x:a,z:b,nx,nz,parking};d2=d;
    }
    function doors(entries){
      for(const [name,,,d] of entries||[])if(d&&Number.isFinite(d.normal))
        take(d,name,d.x,d.z,Math.sin(d.normal),Math.cos(d.normal));
    }
    if(frame.home)doors(api.campusEntries);
    for(const b of blocks.values()){
      doors(b.group.userData.entrances);
      for(const p of b.sites)if(p.type==='parking'&&p.draw)
        take(p,'this parking area',p.x,p.z,-p.uz,p.ux,true);
    }
    posts(x,z,18,p=>take(p,p.name,p.x,p.z,p.nx,p.nz));
    return best;
  }
  function posts(x,z,r,visit){
    const r2=r*r;
    const near=p=>(p.x-x)**2+(p.z-z)**2<=r2;
    if(frame.home)for(const p of api.campusPosts||[])if(near(p))visit(p);
    for(const block of blocks.values())for(const p of block.group.userData.posts)if(near(p))visit(p);
  }
  // Used when assigning a permanent spot, never as a per-frame collision test.
  function clearSite(x,z,pad=.65){
    if(memorial(x,z,pad+2)||frame.reviewAvoid?.(x,z,pad))return false;
    if(surface(x,z)==='water'||blocked(x,z))return false;
    const y=ground(x,z);
    if(!Number.isFinite(y)||Math.hypot(ground(x+1,z)-ground(x-1,z),ground(x,z+1)-ground(x,z-1))>.62)return false;
    function crosses(a,b,dx,dz,w){
      const r=pad+w*.5;
      if(Math.abs(x-a)>r+.5*Math.abs(dx)||Math.abs(z-b)>r+.5*Math.abs(dz))return false;
      const t=Math.max(-.5,Math.min(.5,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
      return (x-a-t*dx)**2+(z-b-t*dz)**2<r*r;
    }
    function line(a,b,w){return crosses((a[0]+b[0])*.5,(a[1]+b[1])*.5,b[0]-a[0],b[1]-a[1],w)}
    if(frame.home&&campus(x,z))for(const [w,path] of api.campusPaths||[]){
      for(let i=1;i<path.length;i++)if(line(path[i-1],path[i],w||3.7))return false;
    }
    for(let i=Math.floor((x-pad-20)/cell);i<=Math.floor((x+pad+20)/cell);i++)
    for(let j=Math.floor((z-pad-20)/cell);j<=Math.floor((z+pad+20)/cell);j++){
      const block=blocks.get(i+','+j);
      if(!block)continue;
      for(const part of block.parts){
        for(const s of part.roads)if(crosses(s[0],s[1],s[2],s[3],s[4]))return false;
        for(const s of part.rails)if(crosses(s[0],s[1],s[2],s[3],s[4]))return false;
        for(const q of part.sites)if(q.kind==='creek'&&line(q.a,q.b,q.width))return false;
      }
    }
    return true;
  }
  // Read only mounted map names. Avoid materializing the full search
  // index or querying a geocoder on every frame of a moving train.
  function passingPlace(x,z){
    let best=Infinity,name;
    for(const tile of tiles.values()){
      for(const [label,a,b,major,kind] of tile.data?.names||[]){
        if(!major||!label||label.length>32||kind==='skip'||kind==='street')continue;
        const d2=(a-x)**2+(b-z)**2;
        if(d2>(kind==='place'?650**2:175**2)||d2>=best)continue;
        best=d2;name=label;
      }
    }
    return name;
  }
  function venues(){
    const entries=[...blocks.values()].flatMap(b=>b.group.userData.venues||[]);
    if(!frame.home)return entries;
    return entries.filter(p=>!duplicateKash(p)).concat([kashPoint]);
  }
  function entrances(){
    const entries=[...blocks.values()].flatMap(b=>b.group.userData.entrances||[]);
    if(frame.home&&api.campusEntries)entries.push(...api.campusEntries);
    return entries;
  }
  function names(){
    const places=[...tiles.values()].flatMap(t=>t.data?.names||t.preview?.names||[]).concat(details.names);
    // OSM node 11839416061 retains the previous tenant. Outside the
    // doorway, arrivals use both tile and supplemental shop points.
    // https://wharewakafunctions.maori.nz/whairepo-cafe/ (April 2026)
    for(let i=0;i<places.length;i++){
      const row=places[i];
      // The terrace visit fixes the full tile. Preview and supplemental
      // names can still carry the original spelling at this same POI.
      if(row[0]==='Company’s Garden Resturant'||row[0]==="Company's Garden Resturant"){
        const [a,b]=frame.position(-33.92673216,18.41676596);
        if(Math.hypot(row[1]-a,row[2]-b)<2)places[i]=['Company’s Garden Restaurant',...row.slice(1)];
        continue;
      }
      // Rink tenant beneath Cloud Gate. Preserve the original point and kind.
      if(row[0]==='The Park Grill'){
        const [a,b]=frame.position(41.882686067,-87.623600364);
        if(Math.hypot(row[1]-a,row[2]-b)<2)places[i]=['Millennium Hall',...row.slice(1)];
        continue;
      }
      if(row[0]!=='Karaka Cafe'&&row[0]!=='Karaka Café')continue;
      const [x,z]=frame.position(-41.2891939,174.7795831);
      if(Math.hypot(row[1]-x,row[2]-z)>1.5)continue;
      places[i]=row.slice();
      places[i][0]='Whairepo Café';
    }
    return frame.home?places.filter(p=>!duplicateKash(p)):places;
  }
  // The HUD needs only the cells behind the minimap. Read a skyline
  // cell until its full street arrives. Distant block updates don't
  // invalidate these parts and visibility changes never affect physics.
  function mountedOutlines(x=0,z=0,r=Infinity){
    const layers=[],revision=frame.reviewRevision||0;
    for(const block of blocks.values()){
      if(!block.group.parent)continue;
      // The same five paths can be present in several adjacent road cells.
      if(block.crossings&&!layers.crossings){
        const [a,b,w,h]=block.crossings.walkBounds;
        if(a<=x+r&&a+w>=x-r&&b<=z+r&&b+h>=z-r)layers.crossings=block.crossings;
      }
      // A long wing can cross several cells. Cache the actual bounds with
      // its owner, and retire replaced shells just as the street mesh does.
      let layer=block.mapOutlines;
      if(!layer||layer.revision!==revision){
        let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
        const houses=[],seen=new Set();
        function include(b){
          houses.push(b);
          for(const ring of b.rim)for(const [u,v] of ring){
            if(u<left)left=u;if(u>right)right=u;
            if(v<top)top=v;if(v>bottom)bottom=v;
          }
        }
        for(const b of block.houses){
          if(b.hidden||b.planOnly||!b.rim?.[0]?.length||seen.has(b.rim[0])||frame.surveyCovers?.(b))continue;
          seen.add(b.rim[0]);
          if(captureCoverage)bindFootprint(block.group,b);
          include(b);
        }
        // Black Star Square. The Arch has its own art contour. The eight
        // open stands replace masked shells and share the Arch's single pin.
        for(const site of block.sites){
          if(!site.stand||site.id!=='savanna-169866122')continue;
          const {way,width,depth,yaw}=site.stand;
          if(seen.has(way))continue;
          seen.add(way);
          const c=Math.cos(yaw),s=Math.sin(yaw),w=width/2,d=depth/2;
          const roof=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>
            [site.x+u*c+v*s,site.z+v*c-u*s]);
          include({rim:[roof]});
        }
        layer=block.mapOutlines={revision,houses,left,top,right,bottom};
      }
      if(layer.houses.length&&layer.left<=x+r&&layer.right>=x-r&&layer.top<=z+r&&layer.bottom>=z-r)layers.push(layer);
    }
    return layers;
  }
  function mapParts(x,z,r){
    const parts=[];
    for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)
    for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++){
      const k=i+','+j,block=blocks.get(k);
      if(block){
        // Keep stable identities until this block is replaced. The mounted
        // houses include mapped corrections absent from the input tile.
        block.mapLayers??=(block.parts.length?block.parts:[{roads:[],rails:[],sites:[]}]).map((p,index)=>({
          mounted:true,roads:p.roads,rails:p.rails,sites:p.sites,houses:index===0?block.houses:[]
        }));
        parts.push(...block.mapLayers);
      }
      else for(const tile of tiles.values()){
        const p=(tile.data||tile.preview)?.cells.get(k);
        if(p)parts.push(p);
      }
    }
    return parts;
  }
  function draw(line,left=-Infinity,top=-Infinity,right=Infinity,bottom=Infinity){
    zooPoolMask(frame,line,left,top,right,bottom);
    penguinMask(frame,line,left,top,right,bottom);
    const seen=new Set();
    for(const block of blocks.values()){
      // Mask the final buildings, including supplemental outlines on late tiles.
      for(const b of block.houses)if(b.rim?.length&&!(b.x+b.radius<left||b.x-b.radius>right||b.z+b.radius<top||b.z-b.radius>bottom))line(b.rim[0],0,false,b.rim);
      for(const part of block.parts){
      for(const [x,z,dx,dz,w,,,route] of part.roads)if(x>=left&&x<=right&&z>=top&&z<=bottom){
        // The 31.3 m Rungra deck includes two broad sidewalks. The
        // landscape painter adds its own 3.4 m margin to the mask.
        line([[x-dx/2,z-dz/2],[x+dx/2,z+dz/2]],route?.rungra?28.6:w);
      }
      for(const [x,z,dx,dz] of part.rails)if(x>=left&&x<=right&&z>=top&&z<=bottom)line([[x-dx/2,z-dz/2],[x+dx/2,z+dz/2]],3,true);
      for(const site of part.sites){
        if(site.ring)line(site.ring,0);
        if(site.kind==='creek')line([site.a,site.b],site.width,false,null,true);
        if(site.plaza&&!seen.has(site.plaza)){
          seen.add(site.plaza);line(site.plaza.paths[0],0,false,site.plaza.paths);
        }
      }
      }
    }
  }
  function reset(){
    passage=null;bores.reset();gradeDeferred=false;surfaceView(false);passing=false;
    clearPlateau();
    grid=null;
    failedBlocks.clear();
    builtThisFrame=false;
    priorX=priorZ=undefined;walkX=walkZ=0;movingUntil=nextOuter=0;
    distant.reset();hover=null;panorama=airborne=false;clearance=Infinity;nextTraffic=nextBlock=0;groundX=null;
    traffic.reset();autos.reset();other.reset();extra.clear();photo.reset();survey.reset();details.reset();
    extraFits=null;treeVersion++;
    for(const t of tiles.values())t.controller.abort();
    for(const [k,b] of blocks)remove(k,b);
    deckKey='';
    resolved.clear();resolvedKey='';
    coverVersion++;maskVersion++;waterVersion++;tiles.clear();dirty=true;last='';retry=0;
  }
  // Grip follows the actual carriageway, including rounded joins, before
  // a pavement texture is uploaded. The alpha mask also covers sidewalks.
  function driveSurface(x,z,y,driver){
    let shoulder=false,best=Infinity,road;
    const speed=driver?Math.hypot(driver.x,driver.z):0;
    for(let i=Math.floor((x-15)/cell);i<=Math.floor((x+15)/cell);i++)
    for(let j=Math.floor((z-15)/cell);j<=Math.floor((z+15)/cell);j++){
      const block=blocks.get(i+','+j);
      if(!block)continue;
      for(const part of block.parts){
        const rows=belowSurface?part.tunnelRoads:part.roads;
        if(!rows)continue;
        for(const s of rows){
          const dx=x-s[0],dz=z-s[1],r=s[4]*.5;
          if(Math.abs(dx)>r+6||Math.abs(dz)>r+6)continue;
          const u=s[2],v=s[3],t=Math.max(-.5,Math.min(.5,(dx*u+dz*v)/(u*u+v*v||1)));
          const d2=(dx-u*t)**2+(dz-v*t)**2;
          if(d2>(r+2)**2)continue;
          const h=s.deck?s.deck.start[0]*(.5-t)+s.deck.end[0]*(.5+t):
            belowSurface?passageFloor(x,z):ground(x,z);
          if(h==null||Math.abs(y-h)>1.15)continue;
          if(s.reserve&&Math.sign(s.reserve)*(dx*v-dz*u)>=(r-Math.abs(s.reserve))*Math.hypot(u,v)){
            shoulder=true;continue;
          }
          if(driver){
            if(d2<=r*r&&s.road?.drivable){
              const angle=speed>1?1-Math.abs(u*driver.x+v*driver.z)/(speed*Math.hypot(u,v)||1):0;
              const score=d2+16*angle;
              if(score<best){best=score;road=s.road}
            }
            continue;
          }
          if(d2<=r*r&&s[4]>=5&&s.road?.surface!=='unpaved'&&
             !/^(footway|steps|cycleway|pedestrian|track|path)$/.test(s.road?.kind))return 'road';
          shoulder=true;
        }
      }
    }
    if(driver)return road;
    return shoulder?'verge':surface(x,z);
  }
  function nearestRoad(x,z,limit=50,approach=false){
    let best=null;
    if(campus(x,z))for(const [u,v] of api.campusLanes||[]){
      const d=Math.hypot(x-u,z-v);
      if(d<limit&&!blocked(u,v)){best=[u,v];limit=d}
    }
    for(const b of blocks.values())for(const part of b.parts)for(const seg of part.roads){
      if(seg.deck)continue;
      const [u,v,dx,dz]=seg;
      const d=Math.hypot(x-u,z-v);
      if(d>=limit||blocked(u,v))continue;
      if(approach){
        const scale=5/Math.hypot(dx,dz);
        if(blocked(u-dx*scale,v-dz*scale)||blocked(u+dx*scale,v+dz*scale))continue;
      }
      best=approach?[u,v,Math.atan2(dx,dz)]:[u,v];limit=d;
    }
    return best;
  }
  function nearPlants(x,z,r,visit){
    for(const b of blocks.values())b.group.userData.understory?.near(x,z,r,visit);
  }
  function near(x,z,r,visit){
    if(plateauFrame?.sites)for(const site of plateauFrame.sites)
      artBlocks.get(site.id)?.group.userData.climb?.near(x,z,r,visit);
    for(const b of blocks.values())b.group.userData.climb?.near(x,z,r,visit);
  }
  function facing(x,z){
    let best,distance=48;
    for(const b of blocks.values()){
      for(const [u,v,dx,dz] of b.rails){
        const d=Math.hypot(x-u,z-v);
        if(d>=Math.min(distance,15))continue;
        distance=d;best={m:u+dx*3,n:v+dz*3};
      }
      for(const h of b.houses){
        if(h.lift||h.part==='post'||Math.hypot(x-h.x,z-h.z)>h.radius+distance)continue;
        const r=h.rim[0];
        for(let i=0;i<r.length;i++){
          const [a,c]=r[i],[u,v]=r[(i+1)%r.length],m=(a+u)/2,n=(v+c)/2;
          const d=Math.hypot(m-x,n-z);
          if(d>=distance||Math.hypot(u-a,v-c)<4)continue;
          distance=d;best={m,n,name:h.name||h.colonnade?.name,monumental:!!h.colonnade};
        }
      }
    }
    return best;
  }
  function features(){return mountainFeatures(frame).concat(details.features,...[...tiles.values()].map(t=>t.data?.features||[]))}
  function artPoints(){
    const out=[];
    for(const {group,anchors} of artBlocks.values()){
      if(!group.parent||!group.children.length)continue;
      for(const anchor of anchors)out.push({...anchor,group});
    }
    return out;
  }
  // Only a mounted full-detail block can offer its authored floor.
  // Cache the owner until a block is replaced or retired.
  let studyGeneration=-1,studies=[],exhibitStudies=[],outdoorOnly=[],thresholds=[],plazaWalk,rinkHall;
  function mountedStudies(){
    if(studyGeneration!==generation){
      studyGeneration=generation;studies=[];outdoorOnly=[];thresholds=[];
      plazaWalk=rinkHall=undefined;
      for(const {group} of artBlocks.values()){
        if(!group.parent)continue;
        if(group.userData.graingerWalk&&!plazaWalk){
          plazaWalk=group.userData.graingerWalk;
          rinkHall=group.userData.rinkHall;
          if(rinkHall){
            studies.push(rinkHall);
            const {name,door:d}=rinkHall;
            if(d&&Number.isFinite(d.normal))thresholds.push({name,d,c:Math.cos(d.normal),s:Math.sin(d.normal)});
          }
        }
        if(group.userData.shadowTowerFloor)studies.push(group.userData.shadowTowerFloor);
        if(group.userData.gibraltarDeck)studies.push(group.userData.gibraltarDeck);
        if(group.userData.buraphaFloor)studies.push(group.userData.buraphaFloor);
        if(group.userData.glassFloor)studies.push(group.userData.glassFloor);
        if(group.userData.lotusDeck)studies.push(group.userData.lotusDeck);
        if(group.userData.muangDeck)studies.push(group.userData.muangDeck);
      }
      for(const block of blocks.values()){
        // Open terraces can own a banner without a floor plan or a door.
        // Cache only mounted owners and retire them with the same generation.
        for(const h of block.houses)if(h.campusArt?.outdoorTitleAt&&!h.campusArt.mapAt)
          outdoorOnly.push(h.campusArt);
        if(!block.floorStudy)continue;
        for(const h of block.houses)if(h.campusArt?.mapAt)studies.push(h.campusArt);
        // These are the final rendered apertures, including secondary exits.
        // No generic shop pin, centroid or travel camera approach qualifies.
        for(const h of block.group.userData.publicDoors||[])if(h.mountedFloor&&h.name){
          for(const d of h.doors)if((d.primary||d.id)&&d.length>0&&Number.isFinite(d.y+d.normal))
            thresholds.push({name:h.name,d,c:Math.cos(d.normal),s:Math.sin(d.normal)});
        }
      }
      exhibitStudies=studies.filter(study=>study.hasExhibits);
    }
    return studies;
  }
  function thresholdAt(x,z,y){
    mountedStudies();
    let nearest=Infinity,title;
    for(const {name,d,c,s} of thresholds){
      const a=x-d.x,b=z-d.z,out=a*s+b*c;
      if(out<-.25||out>(d.thresholdDepth??2.5))continue;
      const across=a*c-b*s;
      // A lateral staircase can belong to the entrance without making
      // the aperture wider, changing shop proximity or opening a floor.
      if(Math.abs(across)>d.length/2||Math.abs(y-d.y)>.8){
        if(out<0||!d.thresholdSteps?.some(t=>across>=t.from&&across<=t.to&&Math.abs(y-t.y)<=.45))continue;
      }
      const distance=a*a+b*b;
      if(distance<nearest){nearest=distance;title=name}
    }
    return title;
  }
  function campusWalk(x,z){
    const worship=worshipSpace()?.walkAt(x,z);
    if(worship!=null)return worship;
    const active=mountedStudies();
    // The original plaza height remains authoritative for arrivals and
    // all upper walkers. Only probes from rink level can take the lower slab.
    const lower=rinkHall?.lowerAt(x,z);
    if(lower!=null)return lower;
    const deck=plazaWalk?.(x,z);
    if(deck!=null)return deck;
    for(const study of active){
      const y=study.walkAt?.(x,z);
      if(y!=null)return y;
    }
    const platformDeck=paloDeck(x,z)
    if(platformDeck)return ground(x,z)+platformDeck.lift
  }
  // Exterior studies also register mapAt to participate in walk sampling.
  // A missing grade anchor must not take down entry, vegetation or the HUD.
  const failedFloorMaps=new WeakSet();
  function campusFloor(x,z,y,exhibitsOnly=false){
    const active=mountedStudies();
    for(const study of exhibitsOnly?exhibitStudies:active){
      // Optional district-metre envelope of all mounted floors. Only mapAt
      // decides indoor membership, including height and open-air exclusions.
      const {door,floorMapBounds:bounds}=study;
      if(!Number.isFinite(door?.x)||!Number.isFinite(door?.z))continue;
      if(bounds){
        if(x<bounds.minX||x>bounds.maxX||z<bounds.minZ||z>bounds.maxZ)continue;
      }else if(Math.abs(x-door.x)>80||Math.abs(z-door.z)>80)continue;
      if(failedFloorMaps.has(study))continue;
      const height=y-ground(door.x,door.z);
      try{
        const plan=study.mapAt(x,z,height);
        if(plan)return plan;
      }catch(error){
        // Quarantine only this mounted instance. A replacement gets a fresh try.
        failedFloorMaps.add(study);
        console.warn('[world] Floor map unavailable',study.id||study.name,error);
      }
    }
  }
  // Use the mounted slab, treads and sloping ramps, never the POI radius
  // or the rectangular map envelope. Feet and deck use district metres.
  function plazaAt(x,z,feet){
    const active=mountedStudies();
    const deck=plazaWalk?.(x,z);
    if(deck!=null&&feet>=deck-.35&&feet<=deck+2.4)return 'Grainger Plaza';
    // Reuse outdoor banner ownership without creating a room or changing
    // the names, geometry or contacts of streets on other levels.
    for(const site of outdoorOnly){
      const title=site.outdoorTitleAt(x,z,feet);
      if(title)return title;
    }
    for(const study of active){
      const title=study.outdoorTitleAt?.(x,z,feet);
      if(title)return title;
    }
    // A walled outdoor property can span several cells without owning
    // a building floor. Query only the occupied mounted cell, after decks.
    const parts=blocks.get(key(x,z))?.parts;
    if(parts)for(const part of parts)if(part.outdoorAreas){
      for(const area of part.outdoorAreas){
        const title=area(x,z,feet,ground);
        if(title)return title;
      }
    }
  }
  // Read mounted sources only on demand. A footprint's centre can be
  // across a tile boundary, so join by ring identity, never by location.
  const traceEnabled=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&
    new URLSearchParams(location.search).get('wallTrace')==='1'
  let traceAfter=0,traceEdge,traceText=''
  function wallTrace(group,nearest,edge){
    if(!traceEnabled||location.hash!=='#dev'||!edge)return ''
    const now=performance.now()
    if(now<traceAfter)return traceEdge===edge?traceText:''
    traceAfter=now+1500
    traceEdge=edge
    traceText=''
    const ring=nearest.rim.find(r=>r.includes(edge))
    if(!ring)return ''
    const end=ring[(ring.indexOf(edge)+1)%ring.length]
    const mx=(edge[0]+end[0])/2,mz=(edge[1]+end[1])/2
    function crosses(r){
      for(let i=0,j=r.length-1;i<r.length;j=i++){
        const [x,z]=r[j],u=r[i][0]-x,v=r[i][1]-z
        const t=Math.max(0,Math.min(1,((mx-x)*u+(mz-z)*v)/(u*u+v*v||1)))
        if(Math.hypot(mx-x-t*u,mz-z-t*v)<.75)return true
      }
      return false
    }
    function describe(h,k,block){
      let source='unresolved',raw
      for(const part of block.parts){
        raw=part.houses?.find(q=>q===h||q.rim===h.rim||q.rim?.[0]===h.rim[0])
        if(!raw)continue
        if(part.sources)source=raw.direct?'direct OSM':'supplement'
        else for(const [key,tile] of tiles){
          if(tile.data?.cells.get(k)!==part)continue
          const i=Math.floor(key/N)
          source=(raw.inferred?'infill':raw.campusArt?'visit':'tile')+' '+i+','+(key-i*N)
          break
        }
        break
      }
      const id=h.campusArt?.id??h.id??raw?.id??h.model?.id??'-'
      return source+' cell '+k+' center '+h.x.toFixed(2)+','+h.z.toFixed(2)+
        ' id '+id+' protected '+(raw?Number(preserved(raw)):'?')+'→'+Number(preserved(h))+' h '+(raw?.height??'?')+'→'+Number(h.height).toFixed(1)+
        ' rings '+h.rim.map(r=>r.length).join('/')+' part '+(h.part||'-')+' kind '+(h.kind||'-')
    }
    let line='outside street blocks'
    const others=[]
    for(const [k,b] of blocks){
      if(b.group===group)line=describe(nearest,k,b)
      if(!b.group.visible||!b.group.parent||others.length>=3)continue
      for(const h of b.houses){
        if((h===nearest&&b.group===group)||!h.rim||Math.hypot(mx-h.x,mz-h.z)>(h.radius??Infinity)+1)continue
        if(h.rim.some(crosses))others.push(describe(h,k,b))
        if(others.length>=3)break
      }
    }
    return traceText=' · wall '+line+(others.length?' · same edge '+others.join(' | '):' · no second edge')
  }
  // The layer is entered by crossing a connected mouth, never by the
  // player's latitude alone. A sidewalk above a tunnel remains walkable.
  let passage;
  function passageAt(x,z,r,entry=false){
    let candidate,best=Infinity;
    const i=Math.floor(x/cell),j=Math.floor(z/cell);
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const block=blocks.get(a+','+b);
      if(!block)continue;
      for(const part of block.parts){
        if(!part.tunnelRoads)continue;
        for(const seg of part.tunnelRoads){
          if(!seg.profile||entry&&!seg.mouth)continue;
          const [u,v,dx,dz,w,,,route]=seg;
          if(Math.abs(u-x)>w/2+3||Math.abs(v-z)>w/2+3)continue;
          if(!seg.road.drivable||w<5)continue;
          if(passage&&passage.layer!==route.layer&&!seg.joinLevel&&!passage.seg.joinLevel)continue;
          const len=Math.hypot(dx,dz),along=((x-u)*dx+(z-v)*dz)/len;
          const offset=((x-u)*dz-(z-v)*dx)/len;
          const t=along/len+.5;
          if(Math.abs(offset)>w/2-.05-r||Math.abs(along)>len/2+.32)continue;
          const y=T.MathUtils.lerp(seg.profile[0],seg.profile[1],T.MathUtils.clamp(t,0,1))+.065;
          if(passage&&Math.abs(passage.y-y)>1.3)continue;
          const score=Math.abs(along)+Math.abs(offset)*.1+(passage?Math.abs(passage.y-y):0);
          if(score<best){
            best=score;candidate={x,z,y,seg,layer:route.layer,t};
          }
        }
      }
    }
    return candidate;
  }
  function outsidePortal(s,x,z){
    const [u,v,dx,dz]=s;
    const t=((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)+.5;
    return !!((s.mouth&1)&&t<=0||(s.mouth&2)&&t>=1);
  }
  function tunnelMove(px,pz,feet,x,z,r,out){
    if(passage&&Math.hypot(px-passage.x,pz-passage.z)>3)passage=null;
    if(!passage){
      const q=passageAt(x,z,r,true);
      if(!q||!outsidePortal(q.seg,px,pz)||outsidePortal(q.seg,x,z)||Math.abs(q.y-feet)>.65)return false;
      passage=q;
    }else{
      const q=passageAt(x,z,r);
      if(q&&!outsidePortal(q.seg,x,z))passage=q;
      else if(outsidePortal(passage.seg,x,z)){
        passage=null;return false;
      }else{
        out.x=px;out.z=pz;out.hit=true;return true;
      }
    }
    out.x=x;out.z=z;out.hit=false;return true;
  }
  function passageFloor(x,z){
    if(!passage||Math.abs(x-passage.x)>4||Math.abs(z-passage.z)>4)return;
    if(passage.x===x&&passage.z===z)return passage.y;
    return (passageAt(x,z,0)||passage).y;
  }
  const api={
    get belowSurface(){return belowSurface},
    winter,
    seasonsChanged(trails=false){
      maskVersion++;coverVersion++;
      if(trails){treeVersion++;dirty=true}
      refresh();
    },
    tunnelMove,passageFloor,get inPassage(){return !!passage},
    leavePassage(){passage=null},
    // Streets mount one cell per turn. Include the immediate surroundings
    // even at a cell or tile boundary, without waiting for the whole skyline.
    sceneryReady(x,z,rev){
      // Match the nine full-detail cells in follow(). Let the existing
      // bounded shop, street furniture and planting request finish first.
      if(details.busy)return false;
      const {ox,oz,span}=frame;
      for(const u of [x-cell,x,x+cell])for(const v of [z-cell,z,z+cell]){
        const tile=tiles.get(tileKey(Math.floor(ox+u/span),Math.floor(oz+v/span)));
        if(tile?.installingArt)return false;
        if(!api.landingReady(u,v,rev))return false;
        const block=blocks.get(key(u,v));
        if(block&&(block.shops!==details.revision||block.replant||block.facadesDirty||block.artDirty))return false;
      }
      return true;
    },
    landingReady(x,z,rev){
      // Four unrelated mounted blocks do not establish footing here.
      const {ox,oz,span}=frame;
      const t=tiles.get(tileKey(Math.floor(ox+x/span),Math.floor(oz+z/span)));
      if(!t?.data||t.busy||t.failed||t.preview)return false;
      const k=key(x,z),block=blocks.get(k);
      if(frame.reviewRevision)rev=rev+':'+frame.reviewRevision;
      if(block&&(!block.group.parent||block.rev!==rev||block.passing))return false;
      let n=0;
      for(const tile of tiles.values()){
        const part=tile.data?.cells.get(k);
        if(part&&block?.parts[n++]!==part)return false;
      }
      if(extra.has(k)&&block?.parts[n++]!==extra.get(k))return false;
      return !block||block.parts.length===n&&block.parts.every((p,i)=>p.deckVersion===block.deckVersions[i]);
    },
    onForumCut(fn){syncForum=fn;fn?.(forumOwner?.userData.forumCut)},
    passingPlace,thresholdAt,campusWalk,campusFloor,plazaAt,artPoints,wallTrace,get artGeneration(){return artGeneration},get builtThisFrame(){return builtThisFrame},mountedOutlines,mapParts,fishingWater,swimArea:(x,z)=>fishingWater(x,z,true,true,true,true),features,posts,guidePost,busSigns:busSigns(scene,blocks,ground),clearSite,treeFits,waterWindow,get waterVersion(){return waterVersion},
    coverage:(x,z,list,brief=false)=>coverage(x,z,blocks,details,other,inside,list,
      dirty||[...tiles.values()].some(t=>t.busy),brief),traffic,autos,facing,get ready(){return blocks.size>=4},surface,get maskVersion(){return maskVersion+(frame.reviewRevision||0)},get coverVersion(){return coverVersion+(frame.reviewRevision||0)},get nameVersion(){return coverVersion+previewVersion},get survey(){
    let tagged=0,matched=0,facades=0;
    for(const b of blocks.values())for(const h of b.houses)if(h.tagged)tagged++;else if(h.model){matched++;if(h.model.mapped)facades++}
    const problem=[...tiles.values()].find(t=>t.failed)?.problem;
    return {...survey.state,tagged,matched,facades,problem,blocks:blocks.size};
  },get flora(){return flora},planting(next){
    if(next.size===flora.size&&[...next].every(v=>flora.has(v)))return;
    flora=next;treeVersion++;dirty=true;
  },driveSurface,driverRoad:(x,z,y,v)=>driveSurface(x,z,y,v),near,nearPlants,follow,invalidateArt,invalidateFieldFacades,blocked,reset,nearestRoad,names,venues,entrances,draw,get generation(){return generation},get pending(){return dirty}};
  return api;
}

// The neighbourhood pass chooses a tower sheet before local OSM and
// Overture finishes arrive. Use a single unambiguous facade material when
// building the street mesh. Both sheets share the same geometry and UVs.
function towerDesign(h){
  const fallback=h.design;
  if((fallback!=='glass'&&fallback!=='masonry')||h.height<=32||h.model||h.profile||
     h.part||h.lift||h.tiered||h.stepped||h.campusArt||h.surveyHeight||h.east)return fallback;
  const material=h.metadata?.['building:material'];
  if(typeof material!=='string')return fallback;
  const finish=material.trim().toLowerCase().replace(/[ -]+/g,'_');
  if(/^(glass|mirror_glass|mirrored_glass|glass_curtain_wall)$/.test(finish))return 'glass';
  if(/^(masonry|brick|bricks|brickwork|red_brick|yellow_brick|buff_brick|clay_brick|stone|stonework|natural_stone|limestone|sandstone|granite)$/.test(finish))return 'masonry';
  return fallback;
}

export function footprint(h,ground){
  const datum=h.anchor||h;
  let grade=ground(datum.x,datum.z);
  if(datum.supportPoints)for(const [x,z] of datum.supportPoints){
    const y=ground(x,z);
    if(Number.isFinite(y))grade=Math.max(grade,y);
  }
  const base=grade+(h.lift||0),eave=grade+h.height;
  const rings=h.rim.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
  const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)).flat();
  h.radius=Math.max(...h.rim[0].map(([x,z])=>Math.hypot(x-h.x,z-h.z)));
  return {...h,base,eave,design:towerDesign(h),shape:h.tiered?'flat':h.shape,points:h.rim.flat().flatMap(([x,z])=>[x,eave,z]),faces,segments:h.rim.flat().map(()=>1)};
}

// Keep tunnel geometry independent of surface blocks. The surrounding
// ground and buildings can be culled without losing the tunnel itself.
function tunnelView(scene){
  let mesh,bx,bz,version,mode,hiddenSurface,used;
  const pose=new T.Object3D(),color=new T.Color();
  let arch,visibleArch=false;
  function mountedFonti(){
    let node=arch;
    while(node&&node.visible&&node!==scene)node=node.parent;
    if(node!==scene||!scene.visible)return false;
    return arch.children.some(m=>m.visible&&m.isInstancedMesh&&m.count>0);
  }
  function draw(s,rail,x,z,inside){
    if(!s.profile)return;
    const [u,v,dx,dz,w,,,route,t]=s;
    const dist=(u-x)**2+(v-z)**2;
    // From outside, expose the first section of a connected entrance.
    // Small utility passages must not sprout motorway portals on sidewalks.
    if(dist>175**2||!inside&&((s.portalDistance??Infinity)>24||
      !rail&&(!s.road.drivable||w<5)))return;
    if(!mesh){
      mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),6144);
      mesh.frustumCulled=false;scene.add(mesh);
    }
    const [a,b]=s.profile,len=Math.hypot(dx,dz),length=Math.hypot(len,b-a);
    const half=rail?2.06:w/2+.45,height=rail?6.6:w<4?3.5:5.6;
    const yaw=Math.atan2(-dz,dx),pitch=Math.atan2(b-a,len);
    function panel(side,y,width,h,paint,l=length+.1,along=0){
      if(used>=mesh.instanceMatrix.count)return;
      pose.rotation.set(0,yaw,pitch,'YXZ');
      pose.position.set(u+(dx*along-dz*side)/len,(a+b)/2+y+(b-a)*along/len,v+(dz*along+dx*side)/len);
      pose.scale.set(l,h,width);pose.updateMatrix();
      mesh.setMatrixAt(used,pose.matrix);mesh.setColorAt(used++,color.set(paint));
    }
    // Keep the stock lining whenever surfaceView hides the masonry,
    // including named transit which uses the exterior bore detail level.
    if(!rail&&s.fontiArch&&!hiddenSurface){
      arch=scene.getObjectByName('w183962312');
      visibleArch=mountedFonti();
    }
    if(!rail&&s.fontiArch&&visibleArch){
      panel(0,-.07,half*2,.25,0x474a54);
      return;
    }
    if(s.mouth){
      const offset=(s.mouth&1?-1:1)*len/2;
      const out=s.mouth&1?-1:1;
      panel(0,height+.3,2*half+1.7,.77,0x878584,1.2,offset);
      panel(0,height+.75,2*half+2,.17,0xb5b6b3,1.4,offset);
      panel(0,height-.11,2*half+.2,.18,0x34383f,1.24,offset);
      panel(0,height+.32,half*1.3,.45,0x2a393e,.08,offset+out*.63);
      for(const k of [-1,1]){
        panel(k*(half+.45),height/2,.86,height,0x77787c,1.18,offset);
        panel(k*(half+.45),.5,1.1,1,0x54565f,1.46,offset);
        panel(k*half*.42,height+.32,.64,.11,0x88e6c5,.1,offset+out*.69);
      }
      for(const k of [-1,1]){
        panel(k*(half+.23),height/2,.53,height,0x7c8387,.8,offset);
        panel(k*(half-.06),1.15,.12,1.8,0xffbb36,.82,offset);
      }
    }
    const throat=s.portalDistance<8;
    panel(0,rail?.04:-.07,half*2,.25,rail?0x514d49:0x474a54);
    panel(0,height,half*2+.45,.28,throat?0x353942:0x252832);
    if(!inside)panel(0,height+.25,half*2+.68,.36,0x707274);
    for(const k of [-1,1]){
      panel(k*(half+.08),height/2,.26,height,throat?0x626572:0x414650);
      panel(k*(half-.12),.28,.36,.5,0x85868b);
      panel(k*(half-.17),height-.42,.5,.62,0x31323b);
      panel(k*(half-.08),1.05,.12,.23,0xdbc697);
      if(Math.floor((t-len/2)/9)!==Math.floor((t+len/2)/9))
        panel(k*(half-.31),height-.32,.29,.14,0xffedc1,2.3);
      if(rail)panel(k*(route.kind==='narrow_gauge'?.51:.718),.26,.09,.17,0xaaaaae);
      else panel(k*(half-.32),.07,.11,.025,0xe3dfcb);
    }
    if(!rail&&w>=7){
      const lanes=Math.min(Math.floor(w/2.6),s.road.lanes||2);
      for(let j=1;j<lanes;j++)if(!s.road.oneway||t%9<3)
        panel(w*(j/lanes-.5),.07,.11,.024,s.road.oneway?0xeeeeeb:0xffc249);
    }
  }
  function update(blocks,x,z,revision,inside,hidden=inside){
    if(version===revision&&mode===inside&&hiddenSurface===hidden&&Math.abs(x-bx)<24&&Math.abs(z-bz)<24&&
      (!arch||visibleArch===mountedFonti()))return;
    arch=undefined;visibleArch=false;
    bx=x;bz=z;version=revision;mode=inside;hiddenSurface=hidden;used=0;
    for(const block of blocks.values())for(const p of block.parts){
      if(p.tunnelRoads)for(const s of p.tunnelRoads)draw(s,false,x,z,inside);
      if(p.tunnelRails)for(const s of p.tunnelRails)draw(s,true,x,z,inside);
    }
    if(mesh){
      mesh.visible=used>0;mesh.count=used;mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  }
  function reset(){
    if(mesh){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh=null}
    version=arch=undefined;visibleArch=false;
  }
  return {update,reset};
}

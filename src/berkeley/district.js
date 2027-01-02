import {streetFinish as sampledStreetFinish,crossingDisplay} from './streetFinish.js';
import {frontWindows,roomPitch} from '../worlds/earth/architecture/roomAlignment.js';
import {drawDivider} from './roadDividers.js';
import {recordFootprint,captureCoverage} from './coverage.js';
import {fallbackRoof} from './houseDistricts.js';
import {wheelerShell,wheelerContact,wheelerFront} from './wheelerSouth.js';
import {clinicFront} from './minorClinic.js';
import {southHall} from './southHall.js';
import {koretShell,koretContact} from './koretDoor.js';
import {obrienSite,obrienEntry} from './obrienHall.js';
import {coryWest} from './coryWest.js';
import {moffittShell,moffittContact,moffittGrade} from './moffittDoors.js';
import {campusArrival,mountArrival,scienceDoor} from './foyerVenues.js';
import {wallWithGlass} from './glassOpenings.js';
import {creekHost,creekEdge} from './creeksideEast.js';
import {preserved} from './handmade.js';
import {universityPark} from './usc.js';
import {scenicHost,scenicEdge,scenicFinish} from './hewlettScenic.js';
import {universitySetback,universityPortal} from './university1995.js';
import {californiaHall} from './californiaHall.js';
import {gymPools} from './gymPools.js';
import {gymTerrace} from './gymTerrace.js';
import {berkeleyStyle,berkeleyWall} from './berkeleyTen.js';
import {durantStyle,durantHall} from './durantArt.js';
import {philosophyStyle,philosophyArt} from './philosophyArt.js';
import {registerCampusArt} from './publicArt.js';
import {doeAthena} from './doeAthena.js';
import {gianniniStyle,gianniniArt} from './gianniniArt.js';
import {anthonyStyle,anthonyArt} from './anthonyArt.js';
import {havilandStyle,havilandArt} from './havilandArt.js';
import {minorStyle,minorPilot} from './minorPilot.js';
import {northGateHall,northStyle} from './northGateHall.js';
import {valleyDoors} from './vlsbDoors.js';
import {westCampus,westStyle} from './westCampus.js';
import {townsendFront,townsendWall} from './townsend.js';
import {residences,dormWall} from './foothill.js';
import {addNorthside,euclidCourt} from './northside.js';
import {edgeHalls,greekTheatre} from './campusEdgeHalls.js';
import {hasPlan,placeReviewed,floorOf,retire} from './reviewed/campus.js';
import {stephensHall} from './stephensHall.js';
import {stanleyHall} from './stanleyHall.js';
import {campbellHall} from './campbellHall.js';
import {physicsNorth,physicsConnector} from './physicsNorth.js';
import {physicsSouth} from './physicsSouth.js';
import {fittedHall} from './fittedHall.js';
import {lowerSproulBuilding} from './sproulFootprints.js';
import {eastAsianSurface,starrShell,starrGrade} from './eastAsian.js';
import {identifyLafayette,lafayetteWall} from './lafayette200.js';
import {entranceSteps} from './entranceSteps.js';
import {treeClearance} from './treeSpace.js';
import {campusRange,campusWildlife} from './campusWildlife.js';
import {streams,insideCreekSurvey} from './creeks.js';
import {alumniHouse} from './alumniHouse.js';
import {goldmanWest} from './visits/goldmanwest_2627_6326.js';
import {davisWest} from './visits/davisHallWest.js';
import {campusFront,campusStyle,campusCopper,gladeDoor} from './campusFronts.js';
import {enclaveEdge,enclaveWest} from './enclave.js';
import {rhCorner,rhWall} from './rh590.js';
import {mclaughlin} from './mclaughlin.js';
import {campanile} from './campanile.js';
import {campanileSteps} from './campanileSteps.js';
import {heritage,heritageRoof,heritageWall,streetRoof,drawStreetRoof} from './heritage.js';
import {structuralWall,staircase} from './parts.js';
import {hallRoof,hallWall} from './timberHall.js';
import {streetLight} from './streetLight.js';
import {track} from './railway.js';
import {renderDeck} from './viaduct.js';
import {frontagePaint,trimPaint} from './frontagePaint.js';
import {wallFinish} from './wallDetail.js';
import {streetfront} from './streetfront.js';
import {kpFinish} from './kpFinish.js';
import {kpTowerPaint} from './kpTowerPaint.js';
import {outcrop} from './cover.js';
import {measuredShell,paintWalls} from './measured.js';
import {monument} from './monument.js';
import {buildingStyle,facade,windowRows} from './facades.js';
import {surveyRoof} from './surveyRoof.js';
import {recipe,tenant,fitShops,shopDoorOffset,winding} from './shops.js';
import {shopSigns} from './signs.js';
import {plant} from './plants.js';
import {forestFloor,pumaMarkers} from './tiputini.js';
import {palmBuilder} from './palms.js';
import {eucalyptusGrove} from './eucalyptus.js';
import {cemeteryMarkers,cemeteryAt} from './cemetery.js';
import {palette,roofPlant,fittedTile,towerPaint,officePattern,officeDecks,officeMaterial} from './architecture.js';
import {decorate} from './details.js';
import {pave,pavementMaterial,roadSurface} from './pavement.js';
import {recreation,frontage,storefront,sharedWalls} from './amenities.js';
import {box as climbBox,round as climbRound,createStore,covers,surfaceOf} from '../climb/solids.js';
import {projection,gladeStart,N as tilesAcross} from './projection.js';
import { streets, footprint } from './streets.js';
import {esplanade} from './esplanade.js';
import { landscape } from './landscape.js';
import { terrain,bindVisitSlab } from './terrain.js';
import {recessedHomeRoof} from '../worlds/earth/architecture/roofs/recessedHomeRoof.js';
import { roofBuilder } from './roofs.js';
import {busyFrames,compactGraphics} from '../quality/index.js';
import * as T from 'three';
import {registerPanes,openPanes} from './legacyPanes.js';
import {addBench} from '../benches.js';
import {jacobsHall} from './jacobsHall.js';
import {jacobsClear} from './jacobsPlan.js';
import {kashCafe} from './kashCafe.js';
import { VILLAGE, PAPER, LANTERN } from '../anime/look/palette.js';
import {bindings,captureDraws,affected,swapped} from './previewParts.js';
const originalDraws={
  buildingStyle,windowRows,facade,streetfront,measuredShell,wallFinish,
  palette,heritage,heritageRoof,heritageWall,hallRoof,hallWall,
  structuralWall,staircase,decorate,recreation,frontage,storefront,
  recipe,tenant,fitShops,shopSigns,monument,track,
  renderDeck,cemeteryMarkers,townsendFront,townsendWall,enclaveEdge,enclaveWest,
  rhCorner,rhWall,identifyLafayette,lafayetteWall,campanile,stanleyHall,
  campbellHall,fittedHall,physicsNorth,physicsConnector,physicsSouth,campusStyle,
  campusFront,westStyle,westCampus,northStyle,northGateHall,mclaughlin,
  gianniniStyle,gianniniArt,anthonyStyle,anthonyArt,havilandStyle,havilandArt,minorStyle,minorPilot,philosophyStyle,philosophyArt,durantStyle,durantHall,
  dormWall,surveyRoof
};
const clamp=T.MathUtils.clamp;
export async function createDistrict(world,gl,fetchAsset,redraw,offset){
// Load the optional renderer alongside the survey. Its data never gates Play.
const localDev=!!offset&&['127.0.0.1','localhost','[::1]'].includes(location.hostname)&&
  !!document.getElementById('dev-version');
const preview=(localDev||(offset&&globalThis.worldPreview?.sharedPreview))&&globalThis.worldPreview;
const {
  buildingStyle,windowRows,facade,streetfront,measuredShell,wallFinish,
  palette,heritage,heritageRoof,heritageWall,hallRoof,hallWall,
  structuralWall,staircase,decorate,recreation,frontage,storefront,
  recipe,tenant,fitShops,shopSigns,monument,track,
  renderDeck,cemeteryMarkers,townsendFront,townsendWall,enclaveEdge,enclaveWest,
  rhCorner,rhWall,identifyLafayette,lafayetteWall,campanile,stanleyHall,
  campbellHall,fittedHall,physicsNorth,physicsConnector,physicsSouth,campusStyle,
  campusFront,westStyle,westCampus,northStyle,northGateHall,mclaughlin,
  gianniniStyle,gianniniArt,anthonyStyle,anthonyArt,havilandStyle,havilandArt,minorStyle,minorPilot,philosophyStyle,philosophyArt,durantStyle,durantHall,
  dormWall,surveyRoof
}=bindings(preview,originalDraws);
const facadeModule=offset?import('./liveFacades.js').catch(error=>{
  if(localDev)console.error('[campus] Cannot load facade renderer',error);
  return {};
}):null;
// Preload field inference on loopback dev servers. The renderer must join
// before the first campus batch or its buildings cannot participate in swaps.
const hudModule=localDev?import('./modelHud.js').catch(error=>{
  console.error('[campus] Cannot load local building inference',error);
  return {};
}):null;
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const data=await fetchAsset('model.json'), DEM=new Int16Array(decode(data.floor));
// OSM sidewalk 910274555 joins the Main Stacks stair landings.
// Its negative layer is not a tunnel. Snap to the adjacent survey ends,
// inheriting their width. Leave a revised or already joined survey alone.
{
  const a=data.paths.find(([w,p])=>w>0&&w<4&&p.at(-1)?.[0]===-82.2&&p.at(-1)[1]===-100.1);
  const b=data.paths.find(([w,p])=>w>0&&w<4&&p[0]?.[0]===-80.2&&p[0][1]===-93.1);
  if(a&&b&&!data.paths.some(([w,p])=>w&&p.some(([x,z])=>x===-82.2&&z===-100.1)&&
      p.some(([x,z])=>x===-80.2&&z===-93.1))){
    data.paths=[...data.paths,[Math.min(a[0],b[0]),[a[1].at(-1),b[1][0]]]];
  }
}
function surveyed(x,z){
  const u=clamp((x+510)/5,0,169.999),v=clamp((z+445)/5,0,159.999);
  const a=Math.floor(u),b=Math.floor(v),i=b*171+a;
  return .1*((1-v+b)*((1-u+a)*DEM[i]+(u-a)*DEM[i+1])+(v-b)*((1-u+a)*DEM[i+171]+(u-a)*DEM[i+172]));
}
// Each survey corner is used by the mesh, its texture, several million
// slope probes, then feet and vegetation. Interpolate the DEM once per corner.
const corners=new Float64Array(341*321);
for(let j=0;j<=320;j++)for(let i=0;i<=340;i++){
  const x=i*2.5-510,z=j*2.5-445;
  const edge=Math.min(x+510,340-x,z+445,355-z);
  let y=surveyed(x,z);
  // Along the perimeter follow the same 10 m triangles as the surrounding
  // land. Both the walkable surface and the visible survey use these corners.
  if(edge<36){
    const a=Math.floor(x/10)*10,b=Math.floor(z/10)*10,u=(x-a)/10,v=(z-b)/10;
    const ends=u+v<=1?surveyed(a,b)*(1-u-v):surveyed(a+10,b+10)*(u+v-1);
    const coarse=ends+surveyed(a+10,b)*Math.min(u,1-v)+surveyed(a,b+10)*Math.min(v,1-u);
    y=T.MathUtils.lerp(coarse,y,T.MathUtils.smoothstep(edge,18,36));
  }
  corners[j*341+i]=starrGrade(x,z,moffittGrade(x,z,y));
}
function corner(x,z){
  return x< -510||x>340||z< -445||z>355?surveyed(x,z):corners[((z+445)*341+x+510)/2.5];
}
// Match the diagonal of the rendered 2.5 m survey triangles at all contacts.
function surface(x,z){
  const i=Math.floor(x/2.5)*2.5,j=Math.floor(z/2.5)*2.5;
  const u=(x-i)/2.5,v=(z-j)/2.5;
  const ends=u+v<=1?corner(i,j)*(1-u-v):corner(i+2.5,j+2.5)*(u+v-1);
  return ends+corner(i+2.5,j)*Math.min(u,1-v)+corner(i,j+2.5)*Math.min(v,1-u);
}
const frame=projection();
// Only the private loopback session may read the original model registry.
if(localDev&&location.origin==='http://localhost:8801'){
  try{
    const {registry}=await import('./originalRegistry.js');
    frame.original=registry(frame,offset,()=>roads);
  }catch(error){console.warn('[Buildings] Ordinary shells retained',error)}
}
const shapes=frame.original;
const lighting=streetLight(offset);
const outer=terrain(world,surface,redraw,frame,lighting);
const ground=outer.height;
const city=new T.Group();world.add(city);
const frames=[VILLAGE.roof[0],VILLAGE.roof2[0],VILLAGE.roof3[0],'#bf6456'];
const wood='#704459',dark='#423351',gold=VILLAGE.brass[0];
const lightWindows=new T.MeshBasicMaterial({color:LANTERN,fog:true});


let seed=103;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const colors=new Map();function color(c){
  if(colors.size>1024)colors.clear();
  if(!colors.has(c))colors.set(c,new T.Color(c));
  return colors.get(c);
}
const bins=new Map();
function group(x,z){
  const id=Math.floor(x/115)+','+Math.floor(z/115);
  if(!bins.has(id))bins.set(id,{v:[],c:[],roof:[],stone:[],walls:[],rocks:[],boxes:[],lights:[],panes:[],windowFrames:[],trim:[],frontage:{v:[],uv:[],c:[]},glass:{v:[],uv:[]},masonry:{v:[],uv:[]}});
  return bins.get(id);
}
let g=group(0,0);
// Transparent faces only. The same wall openings are used before and
// after a visit. No image, emissive backing or interior proxy.
function glassSheet(a,b,h){
  (g.clearGlass??=[]).push(...a,...b,b[0],b[1]+h,b[2],...a,b[0],b[1]+h,b[2],a[0],a[1]+h,a[2]);
}
// Stream plain XYZ triples straight into the bin. Retain iterable
// input for authored faces that supply vectors instead of arrays.
function faceXYZ(a,b,c){
  if(a.length===3&&b.length===3&&c.length===3)
    g.v.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
  else g.v.push(...a,...b,...c);
}
function faceRGB({r,g:y,b:z}){
  g.c.push(r,y,z,r,y,z,r,y,z);
}
function tri(a,b,c,t,isRoof=false){
  if(isRoof)g.roof.push(g.v.length/3);
  faceXYZ(a,b,c);
  faceRGB(color(t));
}
function rockFace(a,b,c,t){g.rocks.push(g.v.length/3);tri(a,b,c,t)}
function quad(a,b,c,d,t){
  faceXYZ(a,b,c);
  const tint=color(t);
  faceRGB(tint);
  faceXYZ(a,c,d);
  faceRGB(tint);
}
function boulder(parent,x,z,y,red,seed){
  const store=offset&&(parent.userData.climb??=createStore());
  outcrop(x,z,y,red,seed,rockFace,store,offset,ground);
}
// Stone shares the building geometry and shader. Bake the thin corner
// highlights and soft occlusion under capitals into the vertex colours.
function stoneFace(a,b,c,d,t,post){
  function panel(a,b,c,d,tone){
    const i=g.v.length/3;
    g.stone.push(post?i:-i-1);
    quad(a,b,c,d,t);
    if(tone!==1)for(let k=i*3;k<g.c.length;k++)g.c[k]*=tone;
  }
  if(!post){panel(a,b,c,d,1);return}
  const edge=Math.min(.14,.085/Math.max(.1,Math.hypot(b[0]-a[0],b[2]-a[2])));
  const pt=(u,y)=>[a[0]+u*(b[0]-a[0]),y,a[2]+u*(b[2]-a[2])];
  const hi=Math.min(a[1],post.head),lo=Math.min(hi,post.foot);
  const top=hi-Math.min(1.8,(hi-lo)*.23),bot=lo+Math.min(1,(hi-lo)*.19);
  const strip=(l,r,tone)=>{
    const i=g.c.length;
    panel(pt(l,hi),pt(r,hi),pt(r,top),pt(l,top),tone);
    panel(pt(l,top),pt(r,top),pt(r,bot),pt(l,bot),tone);
    panel(pt(l,bot),pt(r,bot),pt(r,lo),pt(l,lo),tone);
    for(const v of [0,1,3,14,16,17])for(let j=0;j<3;j++)g.c[i+v*3+j]*=v<6?.57:.75;
  };
  strip(0,edge,1.18);strip(edge,1-edge,1);strip(1-edge,1,.81);
  if(a[1]>hi)panel(a,b,pt(1,hi),pt(0,hi),.75);
  if(lo>d[1])panel(pt(0,lo),pt(1,lo),c,d,1);
}
function box(x,y,z,w,h,d,yaw,t,role){
  // Explicit facade panes share trim paint but never its distance cutoff.
  const rows=t===LANTERN?g.lights:role==='pane'?g.panes:
    role==='windowFrame'?g.windowFrames:Math.min(w,h,d)<.2?g.trim:g.boxes;
  rows.push([x,y,z,w,h,d,yaw,t]);
}
const roofs=await roofBuilder(fetchAsset,inside,offset,frame);
const architecture=new T.Group();city.add(architecture);
city.userData.climb??=createStore();
const defaults={design:'auto',tiles:'',pitch:100};
let styles=data.buildings.map(()=>defaults);
const history=[];
const list=data.buildings.sort((a,b)=>b.height-a.height);
const [points,survey]=await Promise.all([fetchAsset('places.json'),fetchAsset('campus.json')]);
residences(list,survey,ground,footprint,defaults,styles);
// Press is a kiosk on Moffitt's fourth-floor terrace (moffittLevels.js),
// not a second ground-level building. Keep its survey slot for style and
// editor indices, but never extrude the patio through the path below.
// https://news.berkeley.edu/2017/10/03/press-a-library-cafe-with-a-new-look/
const terracePress=list.find(b=>b.name==='Press Coffee'&&b.x===-227&&b.z===-79.7);
// An authored ground envelope can differ from the aerial survey.
const groundShells=new WeakMap();
let obrienWalk;
const surfaceHalls=terracePress?list.filter(b=>b!==terracePress):list;
const court=euclidCourt(list,ground);
// Map the opening under the Euclid bridge at walking height. Leave the
// roof rings and the host used by the bridge and its shops untouched.
const mapHalls=court?surfaceHalls.map(h=>h===court.building?{rim:court.walk}:h):surfaceHalls;
const records=new Map(survey.buildings.map(row=>[row[0]+','+row[1],row]));
// Older surveyed footprints have a separate point layer without POI tags.
// Index the path samples once. A small shop only needs the points within
// the frontage search radius, not every path on the other side of campus.
const lanes=new Map(),laneBin=v=>Math.floor(v/32);
let widest=0;
function addLane(x,z,width){
  const key=laneBin(x)*65536+laneBin(z);
  if(!lanes.has(key))lanes.set(key,[]);
  lanes.get(key).push([x,z,0,0,width]);
  widest=Math.max(widest,width);
}
function lanesNear(x,z,r){
  const close=[];
  for(let i=laneBin(x-r);i<=laneBin(x+r);i++)for(let j=laneBin(z-r);j<=laneBin(z+r);j++){
    const group=lanes.get(i*65536+j);
    if(group)for(const lane of group)close.push(lane);
  }
  return close;
}
for(const [width,path] of data.paths)if(width)for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[a,b]=path[j];
  const count=Math.ceil(Math.hypot(a-x,b-z)/5);
  for(let k=0;k<count;k++)addLane(x+(a-x)*k/count,z+(b-z)*k/count,width);
}
for(const b of list){
  b.radius=Math.max(...b.rim[0].map(([x,z])=>Math.hypot(x-b.x,z-b.z)));
  b.tenants=[];b.outlets=[];
}
for(const point of points){
  const [name,x,z,listing]=point;
  // Other map consumers use later columns for navigation flags.
  if(listing)point.length=3;
  // Node 4121837397 is an indoor counter in VLSB's Onderdonk Lobby.
  // Preserve the searchable point, but never project it onto a street wall.
  // https://bds.berkeley.edu/vlsb/rental
  if(listing?.node===4121837397)continue;
  // The address point at 1804 Euclid has no trade tags in places.json.
  // Preserve the adjacent GHÉ counter at 1814 and the existing search point.
  // https://www.loc8nearme.com/california/berkeley/campus-store/2355926/
  if(!listing&&name==='The Campus Store'&&Math.hypot(x+230.4,z+424.9)<1){
    const host=surfaceHalls.find(h=>Math.hypot(h.x+243.1,h.z+416.6)<1);
    if(host)tenant(host,{x,z,name,kind:'market',style:'convenience'});
    continue;
  }
  const kind=listing?(listing.amenity==='cafe'?'cafe':'restaurant'):null;
  const style=listing?.amenity==='ice_cream'?'ice_cream':listing?.cuisine?.split(';')[0];
  const theme=recipe(kind,style,name);if(!theme)continue;
  let best,score=14;
  for(const b of surfaceHalls){
    if(Math.abs(x-b.x)>b.radius+score||Math.abs(z-b.z)>b.radius+score)continue;
    const ring=b.rim[0];
    if(inside(x,z,ring)&&!b.rim.slice(1).some(r=>inside(x,z,r))){best=b;break}
    for(let i=0;i<ring.length;i++){
      const [a,c]=ring[i],[u,v]=ring[(i+1)%ring.length],dx=u-a,dz=v-c;
      const t=clamp(((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1),0,1);
      const d=Math.hypot(a+t*dx-x,c+t*dz-z);
      if(d<score){best=b;score=d}
    }
  }
  if(court&&listing?.node===court.streetBay)best=court.building;
  if(court?.painted.has(listing?.node)){
    court.painted.set(listing.node,listing);
    continue;
  }
  if(best)tenant(best,{x,z,name,listing,style:theme.keys[0]});
}
function styleOf(h){
  if(h.residence)return {mode:'simple',coat:0x674535,tile:0x41474a,type:'timber'};
  const style=buildingStyle(h,records.get(h.x+','+h.z),survey.attributes?.[h.name]);
  const detail=northStyle(h,westStyle(h,campusStyle(h,style)));
  if(h.name==='Giannini Hall')return gianniniStyle(h,detail);
  if(h.name==='Durant Hall')return durantStyle(h,detail);
  if(h.name==='Philosophy Hall')return philosophyStyle(h,detail);
  if(h.name==='Anthony Hall')return anthonyStyle(h,detail);
  if(h.name==='Haviland Hall'||h.name==='McCone Hall'||h.name==='Hesse Hall')return havilandStyle(h,detail);
  if(h.name==='Minor Hall')return minorStyle(h,detail);
  return berkeleyStyle(h,detail);
}
for(const h of list){
  if(h===terracePress){h.protected=true;h.detailTier=1;continue}
  // fitShops considers 36 m out and 30 m across. Frontage stops at 45 m.
  const close=lanesNear(h.x,h.z,h.radius+47);
  // The FSM counter already has its own room. Keep its search point
  // without drawing an additional procedural shop over the café entrance.
  if(h.tenants.length&&h.name!=='Moffitt Undergraduate Library')h.outlets=fitShops(h,close);
  if(h===court?.building){
    // Keep the passage clear and seat 1842 Euclid on the southern street bay.
    const cafe=h.tenants.find(t=>t.listing?.node===court.streetBay);
    h.outlets=h.outlets.filter(({name,front:f})=>name!==cafe?.name&&Math.hypot(f.a+222.8,f.c+392.2)>2+f.l/2);
    if(cafe){
      const [, [x,z],[u,v]]=h.rim[0],length=Math.hypot(u-x,v-z);
      const nx=(v-z)/length,nz=(x-u)/length;
      const front={a:x+.75*(u-x),c:z+.75*(v-z),i:1,nx,nz,l:length/2,space:2,yaw:Math.atan2(nx,nz)};
      h.outlets.push({...cafe,front,eave:h.eave,design:h.design});
    }
  }
  // Keep the complete authored assembly (wall, door, public room and
  // landings) on one tier. An optional fit must not move just the shell.
  if(h.name==='Wheeler Hall'||h.name==='South Hall'||h.name==='Moffitt Undergraduate Library'||h.name==='Bancroft Library'||
     h.name==='C V Starr East Asian Library'||h.name==='Doe Memorial Library'||h.name==='The Campanile (Sather Tower)'||h.name==='Valley Life Sciences Building'||
     h.name==='Hearst Memorial Mining Building'||h.name==='McLaughlin Hall'){
    h.detailTier=1;
    h.protected=true;
  }
  if(obrienSite(h)){h.detailTier=1;h.protected=true}
  if(h.name==='Physics North & Physics South'&&h.rim[0].length===20)h.protected=true;
  if(h.name==='Cory Hall'&&h.x===22.7&&h.z===-331.6){h.detailTier=1;h.protected=true}
  if(h.name==='Stephens Hall'&&h.x===22.2&&h.z===80.6){h.detailTier=1;h.protected=true}
  if(creekHost(h)){h.detailTier=1;h.protected=true}
  if(scenicHost(h)){h.detailTier=1;h.protected=true}
  h.front=frontage(h,close);
  h.styleInfo=styleOf(h);
  if(offset&&!hasPlan(h)&&!h.protected&&!h.authored){
    const arrival=campusArrival(h,h.styleInfo,ground);
    if(arrival){
      h.arrivalDoor=arrival;
      h.protected=true;
      h.entry={id:arrival.id,x:arrival.x,z:arrival.z,normal:arrival.normal,
        approach:h.styleInfo.giannini?11.8:4,evidence:'modeled facade'};
    }
  }
  if(h.styleInfo?.spec?.[0]==='wheeler')h.front=wheelerFront(h.rim[0]);
  if(h.styleInfo?.berkeley?.slot===4&&h.arrivalDoor){
    h.detailTier=1;
    // The signed east entrance faces the service walk. Estimate its
    // station on the long recessed face, keeping west as the main arrival.
    h.gymEast=campusArrival(h,h.styleInfo,ground,true);
    gymTerrace(city,h,ground,offset);
    city.userData.gymPools=gymPools(city,h,ground);
  }
  if(h.styleInfo?.durant){h.detailTier=1;h.protected=true}
  if(offset&&h.styleInfo?.berkeley?.slot===24&&!h.campusArt&&!h.model&&!h.authored&&!h.protected&&!h.outlets?.length){
    h.detailTier=1;h.protected=true;h.californiaVisitor=true;
  }
  if(['haviland','mccone','hesse'].includes(h.styleInfo?.haviland)){h.detailTier=1;h.protected=true}
  if(h.name==='Alumni House')alumniHouse(h,ground,roofs);
  if(h.name==='Goldman School of Public Policy')goldmanWest(h,ground);
  if(h.name==='Davis Hall'&&!hasPlan(h))davisWest(h,ground);
}
// Street tiles omit these two original campus surveys. Keep all authored entries.
const hallVisit=document.getElementById('dev-version')
  ?await import('./visits/wellmangiannini_2627_6327.js'):null;
hallVisit?.apply({houses:list});
// Dev-only Hearst registration. Street tiles omit original campus stock.
// Keep object identity for survey, approach and collision references.
if(document.getElementById('dev-version')){
  const cell={houses:list.slice()};
  const visits=await Promise.all([
    import('./visits/engineeringUpperHearst_2627_6326.js'),
    import('./visits/engineeringBlumDai_2627_6326.js')
  ]);
  for(const visit of visits)visit.apply(cell);
  cell.houses.forEach((h,i)=>{
    if(h!==list[i]&&h.reconstruction&&!list[i].arrivalDoor&&!list[i].entry&&!hasPlan(list[i]))
      Object.assign(list[i],h);
  });
}
// Normal play keeps the time limit on optional artwork.
let live=null,visualOnly=false,field=null;
if(facadeModule){
  try{
    const {liveFacades}=preview?await facadeModule:
      await Promise.race([facadeModule,new Promise(resolve=>setTimeout(()=>resolve({}),800))]);
    const hud=localDev?(await hudModule).modelHud:null;
    if(liveFacades)live=liveFacades(list,styles,architecture,(source,staged)=>{
      visualOnly=true;
      try { buildings(source,staged);bake(staged); }
      finally { visualOnly=false;bins.clear();g=null;roofs.discard(); }
    },()=>frame.home,hud?options=>hud({...options,
      connectField:create=>field=create(frame,city,()=>roads,options.decode,options.campus)
    }):null,ground);
  }catch(error){
    if(localDev)console.error('[campus] Local facade initialization failed',error);
    else console.warn('[campus] Using bundled scenery',error);
  }
}
const halls=new Map([['Stanley Hall',stanleyHall],['Campbell Hall',campbellHall],
  ['Evans Hall',fittedHall],['The Campanile (Sather Tower)',campanile]]);
function physicsPair(b,ctx){
  // Use identical filtered roof heights on both wings and the link.
  // Keep the original scan and door array intact.
  const roof=surveyRoof(b),points=b.points.slice();
  const count=b.segments.reduce((sum,n)=>sum+n,0);
  for(let i=0;i<count;i++)points[3*i+1]=roof.point(i)[1];
  // Both wings have panes straddling survey vertices. Collect the entire
  // elevation before cutting either side of a seam, including the plinth.
  const walls=[],openings=b.physicsDoors?.map(d=>d.cut)||[];
  const kit={...ctx,wall:(...args)=>walls.push(args),glaze(at,s,y,w,h,out){
    const [x,,z]=at(s,y,0),[u,,v]=at(s,y,1);
    openings.push({x,z,nx:u-x,nz:v-z,w,lo:y,hi:y+h});
    glassSheet(at(s-w/2,y,out),at(s+w/2,y,out),h);
  }};
  physicsNorth({...b,points},kit);
  physicsConnector({...b,points},kit);
  physicsSouth({...b,points},kit);
  for(const [a,c,low,tint] of walls)
    wallWithGlass(a,c,low,openings,(p,q,r,s)=>ctx.quad(s,r,q,p,tint));
}
function drawHall(art,b,parent,signs){
  g=group(b.x,b.z);
  // These builders append to shared geometry. Keep their contacts and
  // standalone meshes private until every part of the hall has been drawn.
  const paneStart=g.panes.length;
  const marks=[g.clearGlass??=[],g.v,g.c,g.roof,g.stone,g.boxes,g.panes,g.windowFrames,g.trim,g.lights,signs].map(a=>[a,a.length]);
  const staged=new T.Group(),contacts=[],store=offset&&{add:q=>contacts.push(q)};
  try{
    art(b,{parent:staged,ground,offset,store,stoneFace,box,tri,quad,glassSheet,signs,material:m,faceColors,compactGraphics});
  }catch(error){
    for(const [a,n] of marks)a.length=n;
    staged.traverse(o=>o.geometry?.dispose());
    if(parent.userData.previewHall)throw error;
    b.doors=[];b.ridges=[];
    console.warn('[campus] Using original survey for',b.name,error);
    return false;
  }
  registerPanes(b,g.panes,paneStart,ground);
  if(contacts.length){
    const target=parent.userData.climb??=createStore();
    for(const q of contacts)target.add(q);
  }
  if(staged.children.length)parent.add(...staged.children);
  // Use the live building layer as the owner, never the discarded staging group.
  const mounted=staged.userData.installedArt;
  if(mounted&&!parent.userData.previewHall)registerCampusArt(parent,mounted.id,mounted.points);
  return true;
}
let california;
// Low-rise fallback near Jianshe Road. Leave mapped colours, reviewed
// sites, edited buildings and selected roof forms alone.
function huzhouFinish(b,lat,lon,style){
 if(frame.home||b.height>24||b.authored||b.edited||b.profile||b.part||b.lift||
    b.name||b.heritage||b.east||b.protected||b.model||b.colour||b.tile||b.metadata?.roofMaterial||
    b.styleInfo?.mode||b.campusArt||b.measured||b.houseDistrict||b.reviewedShell)return;
 if(Math.abs(lat-30.860861)>.012||Math.abs(lon-120.103269)>.014)return;
 const u=(lon-120.103269)*95557,v=(30.860861-lat)*111319;
 if(Math.hypot((.726*u+.687*v)/1240,(.726*v-.687*u)/680)>1)return;
 return {wall:['#ede7dc','#e1d9c9','#e4e2db','#d7d0c2'][style],
         tile:['#494e50','#515350','#42494d','#64625e'][style],frame:'#543c2d',shellOnly:true};
}
// Tier 4 only. Approximate Inari Shindo / back approach west of the shrine.
// Street references https://inari.jp/trip/map02/ and https://nezameya.com/
// No shop identity or per-parcel finish inferred. Reuse the existing seed.
const inariTones=[
  {wall:'#e5dfd1',tile:'#484b4d',frame:'#473329'},
  {wall:'#d6c8b4',tile:'#575a5c',frame:'#50372a'},
  {wall:'#efe9dd',tile:'#43464a',frame:'#3c302b'},
  {wall:'#c8bbaa',tile:'#555452',frame:'#4b3930'}
].map(t=>({...t,japan:'kyoto',trim:t.frame,slate:t.tile,cladding:15}));
// North edge of the main walk, facing JR Inari. OFM 14/14371/6491,
// 20261220, individual rings only. https://www.japan-travel-note.com/posts/126
// Photos 03 and 05. Preserve the original mapped envelope and openings.
// The existing fine masonry channel approximates the tan facing tiles.
function inariApproach(b){
 const ring=b.rim[0],m=b.metadata;
 if((ring.length!==4&&ring.length!==5)||b.rim.length!==1||b.size<78||b.size>125||
    b.height<3||b.height>22||b.detailTier!=null&&b.detailTier!==4||
    b.authored||b.protected||b.styleInfo||b.edited||b.profile||b.heritage||b.east||
    b.model||b.measured||b.campusArt||b.part||b.lift||b.tiered||b.stepped||b.steps||
    b.surveyHeight||b.houseDistrict||b.reviewedShell||b.draw||b.entryId||b.residence||
    b.colonnade||b.booked||b.mountedFloor||b.interiorDoors||b.outlets?.length||
    b.tenants?.length||b.colour||b.glass||b.tile||b.nearTile||b.nearCoat||b.roofWarm||
    b.shape||b.roofHeight||m&&(m.architecture||m.historic||m.roofMaterial||m['building:material']))return;
 const [x,z]=frame.position(34.96711483,135.77232414);
 if(Math.abs(b.x-x+104)>20||Math.abs(b.z-z+4)>6)return;
 const tan=ring.length===4;
 const offsets=tan?[[-121.19,-6.18],[-102.11,-6.67],[-102.11,-.8],[-120.7,-.8]]:
   [[-99.66,-7.65],[-87.43,-8.14],[-86.94,-.8],[-101.13,-.31],[-101.13,-7.65]];
 if(!offsets.every(([u,v])=>ring.some(([a,c])=>Math.hypot(a-x-u,c-z-v)<.55))||hasPlan(b))return;
 return {inariFacing:true,wall:tan?'#b99b77':'#e6e2d6',frame:tan?'#42362d':'#464848',
   trim:tan?'#514337':'#696965',slate:tan?'#53493f':'#747779',glass:tan?'#8c8980':'#9aa7a7',
   finish:tan?6:5,cladding:tan?12:15,paneFamily:2};
}
// Estimated domestic finishes on the flanks of the Inari approach only.
// Keep the station, shop strip, torii axis and shrine grounds independent.
// OFM render_height is an envelope, never proof of a surveyed storey count.
const inariHomes=inariTones.map((t,i)=>({...t,
  glass:['#817f74','#969389','#768181','#8a8679'][i],paneFamily:2}));
// OFM 14/14371/6491, 20261227. OSM contributors. Anonymous rings
// north of the west walk only. The shop fronts beside JR are separate.
// Metres east and south of the Popular start. Finishes are estimates.
const northInari=[
  [0,[[-81.6,-24.3],[-68.3,-24.8],[-68.8,-15],[-67.4,-15],[-66.9,-12.1],[-70.3,-12.1],[-70.3,-13],[-81.1,-13]]], // 305215282
  [3,[[-89.4,-31.6],[-67.9,-32.6],[-67.9,-25.8],[-83,-25.3],[-83,-22.8],[-89.4,-22.8]]], // 305215316
  [2,[[-91.3,-18.4],[-102.6,-18.4],[-102.6,-31.1],[-91.3,-31.1]]], // 305214940
  [1,[[-121.7,-25.8],[-121.7,-32.1],[-109,-32.1],[-109,-25.8]]], // 795552055
  [2,[[-83,-35.1],[-83,-39.9],[-69.3,-40.9],[-69.3,-35.1],[-72.3,-35.1],[-72.3,-33.6],[-76.7,-33.6],[-76.7,-35.1]]], // 305215284
  [1,[[-75.2,-65.4],[-73.7,-50.2],[-74.7,-50.2],[-73.7,-43.4],[-78.6,-42.9],[-79.1,-47.3],[-78.1,-47.3],[-78.6,-49.7],[-81.1,-49.7],[-83,-64.9]]], // 305215283
  [0,[[-90.4,-39],[-90.4,-58.5],[-86,-58.5],[-85,-51.2],[-83.5,-51.2],[-84,-39]]], // 305215281
  [3,[[-123.2,-37],[-98.7,-37.5],[-98.7,-33.1],[-122.7,-32.6]]] // 305214941
];
// North of JR Inari. OFM 20261227 z14/14371/6491, metres from
// kyoto-fushimi like northInari above. Whole rings, including the
// returns behind the station. Heights are render classes only.
// Tier 3 analogues: q510674 Omote bay reveals and Teichoan tile,
// ash and plaster. No shop names, new doorways or mapped roof tags.
const stationLaneInari=[
 // JR north shoulder, OFM 20261227 14/14371/6491 ring 6148.
 // Keep the 1.96 m slot beside the authored concourse. Use the
 // same paired sash, plaster and eaves as the adjoining lane.
 [1,8,[[-143.21,-8.14],[-133.43,-8.14],[-133.43,-3.73],[-143.21,-3.73]]],
 // JR north lane, OFM 20261227 14/14371/6491. Long plaster range
 // between the two paired returns. Only this narrow span may try
 // the clipped ridge at 11 m. Keep the existing floor clearance test.
 [0,11,[[-158.39,-36.52],[-130.49,-36.03],[-130.49,-30.16],[-158.39,-30.65]],11],
 // The lower JR-side bay steps back 0.98 m on the east. Keep the
 // six-corner outline for roof clipping and the original window runs.
 [3,5,[[-155.94,-24.29],[-148.11,-23.8],[-148.11,-20.37],[-149.09,-20.37],[-149.09,-17.93],[-155.94,-17.93]]],
 // Ring 6222 behind the JR shoulder. Carry the eave around the
 // 2.94 m return instead of fitting a generic rectangular wing.
 [2,11,[[-153,-16],[-132,-16],[-132,-9.1],[-147.1,-9.1],[-147.1,-6.2],[-150.6,-6.2],[-150.6,-9.1],[-153,-9.1]],11,true],
 [0,8,[[-130,-17.9],[-142.7,-18.4],[-142.2,-23.8],[-139.8,-23.8],[-139.8,-28.7],[-130,-28.2]]],
 [1,5,[[-143.7,-44.4],[-143.7,-37.5],[-154,-37.5],[-154,-39.5],[-158.9,-39.5],[-158.9,-44.4]]],
 [2,5,[[-142.2,-43.9],[-131.5,-43.9],[-131.5,-37.5],[-142.2,-37.5]]],
 [0,5,[[-139.3,-45.3],[-139.3,-52.7],[-130,-52.7],[-130.5,-44.8]]],
 [3,5,[[-146.6,-53.2],[-140.3,-53.2],[-140.8,-46.8],[-146.6,-46.8]]],
 [2,5,[[-159.9,-53.6],[-151.5,-53.6],[-151,-45.3],[-159.9,-45.3]]],
 [1,5,[[-150.6,-57.6],[-163.8,-58.1],[-163.3,-69.3],[-150.1,-68.8]]]
];
function stationLaneTone(b,x,z){
 if(Math.abs(b.x-x+147)>18||Math.abs(b.z-z+38)>33)return;
 const m=b.metadata,c=b.streetscape;
 if(b.coverageTier!=null&&b.coverageTier!==4||b.owner||b.reserved||b.handmade||
    b.anchor||b.entry||b.floorMapId||b.shared?.size||b.material||b.roofPhoto||
    b.roofEvidence||b.tile||b.nearTile||b.roofWarm||b.roofHeight||b.shape||
    b.pitchedRoof||b.partSlope||b.fittings?.length||m?.roofShape||m?.roofMaterial||
    m?.wallMaterial||m?.['facade:material']||c.wallTone||c.roofTone||c.roofs)return;
 const ring=b.rim[0];
 for(const [tone,height,points,ridgeLimit,wrapReturn] of stationLaneInari){
   if(b.height!==height||ring.length!==points.length)continue;
   // Match cyclic order in either winding with no duplicate corner reuse.
   const n=ring.length;
   for(const step of [1,-1])if(ring.some((_,i)=>points.every(([u,v],j)=>{
     const [a,d]=ring[(i+n+j*step)%n];
     return Math.hypot(a-x-u,d-z-v)<.28;
   })))return {...inariHomes[tone],northLane:true,ridgeLimit,wrapReturn,stationX:x};
 }
}
// JR side lane. Use only the actual glazing cuts along the six east
// elevations matched above. Set the timber outside the reveal, leaving
// the original glass, doors and pane records on their existing planes.
function stationBays(b,paint,openings,start,x,z,u,v,l,yaw,wall,ground){
 const dx=(u-x)/l,dz=(v-z)/l;
 for(let j=start;j<openings.length;j++){
   const {x:a,z:c,nx,nz,w,lo,hi}=openings[j];
   if(!(nx>.99&&w>.55&&hi-lo>.7&&hi<wall-.27))continue;
   const t=(a-x)*dx+(c-z)*dz,half=w/2;
   if(Math.min(t,l-t)<half+.35)continue;
   const grade=ground(a,c);
   if(!(lo>grade+.36)||b.doors.some(d=>Math.hypot(a-d.x,c-d.z)<half+d.length/2+.64))continue;
   const place=(s,y,width,h,depth,out,tint)=>
     box(a+dx*s+nx*out,y,c+dz*s+nz*out,width,h,depth,yaw,tint);
   // Paired timber cheeks, header and deep sill around clear glass.
   for(const side of [-1,1])
     place(side*(half+.14),(hi+lo)/2,.135,hi-lo+.24,.31,.215,paint.frame);
   place(0,hi+.096,w+.49,.125,.33,.215,paint.frame);
   place(0,lo-.165,w+.48,.105,.39,.23,paint.frame);
   // Step the two tile courses with each wall, never across a gap.
   // Shorten projection at the lane line 130 m west of the datum.
   // Aim the outer drip back from the existing .835 m roof overhang.
   if(hi-grade>2.36&&hi<wall-.64){
     const recess=Math.max(0,paint.stationX-130-Math.max(a-dx*half,a+dx*half));
     const reach=Math.min(.76,.46+.14*recess);
     const lipGround=ground(a+nx*reach,c+nz*reach);
     if(hi-lipGround>2.36){
       place(0,hi+.205,w+.57,.092,reach*.59,reach*.295,paint.slate);
       place(0,hi+.136,w+.61,.088,reach*.50,reach*.75,paint.tile);
       for(const side of [-1,1])
         place(side*(half+.14),hi+.025,.106,.14,reach*.68,reach*.38,paint.trim);
     }
   }
   // Fit the low stone breast to the outer toe of this window.
   // Follow the grade in short courses. Leave high sills alone upstairs.
   if(lo-grade<1.35){
     const width=w+.40,count=Math.ceil(width/.68),step=width/count;
     const bottom=s=>ground(a+dx*s+nx*.31,c+dz*s+nz*.31);
     const top=lo-.21;
     let left=bottom(-width/2);
     for(let k=0;k<count;k++){
       const d=(k+.5)*step-width/2,right=bottom(d+step/2),mid=bottom(d);
       const foot=Math.min(left,mid,right)-.065,high=Math.max(left,mid,right);
       if(top>high+.10&&high-foot<.30)
         place(d,(top+foot)/2,step-.012,top-foot,.28,.18,k%2?'#807970':'#92897b');
       left=right;
     }
   }
 }
}
function northInariTone(b,x,z){
 if(Math.abs(b.x-x+95)>33||Math.abs(b.z-z+38)>29)return;
 const ring=b.rim[0];
 for(const [tone,points] of northInari){
   if(points.length!==ring.length||!points.every(([u,v])=>
     ring.some(([a,c])=>Math.hypot(a-x-u,c-z-v)<.48)))continue;
   // A sampled roof colour can arrive during streaming. It says
   // nothing about window width or plaster. Preserve the roof sample.
   return {...inariHomes[tone],northLane:true,tile:b.tile||b.nearTile||inariHomes[tone].tile};
 }
}
// Clip the ridge to the real triangulation, including recesses. Use the
// same planes for contact. Leave mapped and neighbouring roof forms alone.
function northInariRoof(b){
 const r=b.rim[0];
 if(!b.faces?.length||b.fittings?.length||b.tile&&!b.fittings||
    b.nearTile||b.metadata?.roofMaterial||b.streetscape.roofs)return;
 let length=0,dx,dz;
 for(let i=0;i<r.length;i++){
   const [a,c]=r[i],[u,v]=r[(i+1)%r.length],l=Math.hypot(u-a,v-c);
   if(l>length){dx=(u-a)/l;dz=(v-c)/l;length=l}
 }
 if(length<4)return;
 let lo=Infinity,hi=-Infinity;
 for(const [x,z] of r){
   const n=(z-b.z)*dx-(x-b.x)*dz;
   lo=Math.min(lo,n);hi=Math.max(hi,n);
 }
 const mid=(hi+lo)/2,d=(hi-lo)/2;
 if(d<1.7||d>7)return;
 return {kind:'gable',outline:b,dx,dz,x:b.x-dz*mid,z:b.z+dx*mid,
   w:length/2,d,yaw:-Math.atan2(dz,dx),rise:Math.min(1.8,.34*d)};
}
function inariHome(b){
 if(frame.home||Math.floor(frame.ox+b.x/frame.span)!==14371||
    Math.floor(frame.oz+b.z/frame.span)!==6491)return;
 const m=b.metadata,c=b.streetscape;
 if(!c||c.nearbyHandmade||c.brick||c.walls||b.name||b.kind&&b.kind!=='residential'||
    b.design&&!['compact','urban','rowhouse'].includes(b.design)||
    b.detailTier!=null&&b.detailTier!==4||b.rim.length!==1||b.size<35||b.size>270||
    b.height<5||b.height>12||b.lift||b.part||b.tiered||b.stepped||b.edited||b.model||
    b.styleInfo||b.authored||b.protected||b.heritage||b.east||b.profile||b.campusArt||
    b.mappedEntry||b.front?.entrance!=null||b.doorType||b.entryId||b.interiorDoors||
    b.listing||b.tenants?.length||b.outlets?.length||b.residence||b.booked||b.draw||
    b.steps||b.colonnade||b.mountedFloor||b.houseDistrict||b.reviewedShell||b.measured||
    b.surveyHeight||b.mappedPost||b.mappedCanopy||
    b.colour||b.glass||b.nearCoat||
    m&&(m.historic||m.architecture||m.year||m['building:material']||
       m.use&&!/^(yes|house|residential|detached|terrace|semidetached_house)$/.test(m.use)))return;
 const [x,z]=frame.position(34.96711483,135.77232414);
 const north=northInariTone(b,x,z)||stationLaneTone(b,x,z);
 if(north&&!hasPlan(b))return north;
 if(c.roofs||b.fittings?.length||b.roofWarm||b.tile||b.nearTile||b.shape||
    b.roofHeight||m?.roofMaterial||m?.roofShape)return;
 const side=Math.sign(b.z-z);
 if(!b.rim[0].every(([u,v])=>u>x-220&&u<x+55&&(v-z)*side>26&&(v-z)*side<155)||hasPlan(b))return;
 return inariHomes[(b.seed>>>7)&3];
}
function inariFinish(b,lat,lon){
 if(!b.front?.nearPath||!anonymousFront(b)||b.height>11||b.height<3||b.size<30||b.size>300)return;
 if(lon>=135.76965&&lon<=135.7722&&Math.abs(lat-34.96860+(lon-135.76965)*.30)<=.00047)
   return inariTones[(b.seed>>>7)&3];
}

// Yulgok-ro 3-gil, existing low-rise lane shells only. Exclude palace art.
 // A mapped door, address or shop does not identify the surrounding stucco.
 // Keep all openings, tenant art and signage under their existing owners.
// https://ppomparc.tistory.com/177 and https://www.hanchao.com/contents/shop_detail.html?id=32467
const sogyeokTones=[
 {wall:'#e6dfd1',tile:'#505052',frame:'#433b36',glass:'#92a3a3'},
 {wall:'#d6cfc1',tile:'#55565a',frame:'#55473c',glass:'#8b9c9e'},
 {wall:'#ece6d9',tile:'#484b4e',frame:'#37393a',glass:'#9baaa8'},
 {wall:'#dcd6ca',tile:'#565553',frame:'#514239',glass:'#909fa1'}
];
function sogyeokFinish(b,lat,lon){
 if(lat>=37.57845&&lat<=37.57922&&lon>=126.98184&&lon<=126.98294&&
    b.height>=3&&b.height<=11&&b.size>=45&&b.size<=215&&
    (anonymousFront(b)||b.front?.nearPath&&
      ((!b.kind&&!b.name)||b.kind==='cafe'||b.kind==='restaurant'||b.kind==='market'))&&
    (b.detailTier==null||b.detailTier===4))return sogyeokTones[(b.seed>>>5)&3];
}

// OSM via OpenFreeMap 20261220, feature 15587600, separate exterior rings.
// Divan Yolu (Panoramio, 2013) and Lale frontage (March 2023).
// Do not infer business identities from these approximate centres.
const divanRow=[
 [41.0080959,28.9768749,'#e4d2b4'],[41.0080909,28.9769702,'#dfbb78'],
 [41.0080899,28.9770734,'#e5d3b5'],[41.0080524,28.9771593,'#dbc29e'],
 [41.0080474,28.9772263,'#eadcc5']
].map(([lat,lon,wall])=>({lat,lon,tone:{wall,tile:'#a69b8c',frame:'#59433b',slate:'#59433b',trim:'#f2e9d8',glass:'#819291'}}));
function divanYoluFinish(b,lat,lon){
 if(!(lat>41.00802&&lat<41.00812&&lon>28.97682&&lon<28.97727&&
      b.size>=75&&b.size<=185&&b.height>=7&&b.height<=13))return;
 for(const p of divanRow)if(((lat-p.lat)*111100)**2+((lon-p.lon)*84100)**2<2.5**2)return p.tone;
}
function anonymousFront(b){
 return !b.name&&!b.kind&&!b.mappedEntry&&!b.tenants?.length&&!b.outlets?.length&&
   !b.doorType&&b.front?.entrance==null;
}

// Sotokanda 1-chome. OFM 20261220_080001_pt, z14, extent 4096.
// https://note.com/cerevo/n/ne22687e93767 and https://www.akiba-scope.net/news/318.html
const sotokandaTones=[
 {wall:'#c7c8c4',tile:'#646a6b',frame:'#535b5f',glass:'#78949d'},
 {wall:'#dbd8ce',tile:'#717576',frame:'#676e70',glass:'#859ca3'},
 {wall:'#b3b8b8',tile:'#585e61',frame:'#484f54',glass:'#758d95'},
 {wall:'#d3d2c9',tile:'#686d70',frame:'#62686a',glass:'#81969b'}
].map(t=>({...t,japan:'tokyo',trim:'#b1b9bb',slate:t.frame,cladding:14,finish:7,paneFamily:0}));
// Chuo-dori. OpenFreeMap 14/14553/6450 20261220_080001_pt.
// Ground-floor joinery only. Widths from the actual pane cuts, detail
// estimates from nearby Belle Salle and Radio Kaikan. No height inference.
const chuo935=[
 [564,2653,573,2645,572,2662,4],
 [662.125,2723.75,641,2730,642,2714,8],
 [651,2738,640,2744,641,2731,4]
];
// COMIC ZIN east frontage, 1-11-7 Sotokanda. Operator shop01.jpg.
 // Only the folded white head trim. Keep existing tenant graphics,
 // pane cuts, and threshold. Estimate its section, never the roof.
function zinHead936(b,outlet){
 const {a,c,nx,nz,l,i,space}=outlet.front;
 if(nx<.97||!/^comic[ 　-]*zin$/i.test(outlet.name||'')||
    !outlet.theme?.estimated||outlet.theme.cover!=='fascia'||outlet.theme.service||
    frame.home||Math.floor(frame.ox+b.x/frame.span)!==14553||
    Math.floor(frame.oz+b.z/frame.span)!==6450||b.rim.length!==1||
    b.rim[0].length!==4||preserved(b)||b.detailTier===2||b.coverageTier===2||
    b.model||b.authored||b.campusArt||b.part||b.profile||b.lift||b.tiered||
    b.edited||b.reviewedShell||b.draw||b.heritage||b.mappedCanopy||b.measured||
    b.metadata?.['building:material']||hasPlan(b))return box;
 const ring=b.rim[0],k=4096/frame.span;
 const point=(a,c)=>ring.find(([x,z])=>
   Math.abs((frame.ox-14553)*4096+x*k-a)<.18&&
   Math.abs((frame.oz-6450)*4096+z*k-c)<.18);
 const north=point(578,2600),south=point(577,2611);
 if(!north||!south||!point(556,2609)||!point(557,2597))return box;
 const edge=ring.findIndex((a,i)=>a===north&&ring[(i+1)%4]===south||
    a===south&&ring[(i+1)%4]===north);
 if(edge!==i||edge<0||b.shared?.has(edge))return box;
 // Refinish ONLY the fascia emitted by amenities.storefront. Split its
 // existing 180 mm cross section, preserving the exact silhouette. This
 // cannot cover any more of the sign or window from any camera angle.
 const reach=Math.max(.98,Math.min(space-.15,1.28));
 const y=ground(a,c),h=Math.min(3.45,outlet.eave-y-.56);
 const span=Math.min(l-.6,7.4)+.14;
 const close=(v,w)=>Math.abs(v-w)<.0001;
 return (x,cy,z,w,height,depth,yaw,colour,role)=>{
   if(!(height===.18&&close(depth,reach)&&close(w,span)&&
      close(cy,y+h-.26)&&close(x,a+nx*reach*.64)&&close(z,c+nz*reach*.64)))
     return box(x,cy,z,w,height,depth,yaw,colour,role);
   // Outer face of existing fascia at 1.14 * reach. The metal fold,
   // white casing and dark lower return meet at shared horizontal edges.
   box(x,cy+.078,z,w,.024,depth,yaw,'#babfc2','windowFrame');
   box(x,cy+.005,z,w,.122,depth,yaw,'#ecece6','windowFrame');
   box(x,cy-.073,z,w,.034,depth,yaw,'#53575b','windowFrame');
 };
}
function chuoEdge935(b,x,z,u,v,i){
 if(!b.unknown||b.levels||b.inferred||!anonymousFront(b)||b.residential||
    b.measured||b.surveyHeight||b.mappedCanopy||b.listing||b.entry||b.steps||
    b.colonnade||b.booked||b.mountedFloor||b.interiorDoors||b.outlets?.length||
    b.shared?.has(i)||b.metadata?.use&&!/^(yes|retail|commercial|shop)$/.test(b.metadata.use))return false;
 const tx=frame.ox+b.x/frame.span,ty=frame.oz+b.z/frame.span;
 if(Math.floor(tx)!==14553||Math.floor(ty)!==6450)return false;
 const cx=(tx-14553)*4096,cz=(ty-6450)*4096,k=4096/frame.span;
 const close=(a,c,p,q)=>Math.abs(cx+(a-b.x)*k-p)<.18&&Math.abs(cz+(c-b.z)*k-q)<.18;
 for(const [a,c,p,q,r,t,n] of chuo935){
   if(b.rim[0].length!==n||Math.abs(cx-a)>.18||Math.abs(cz-c)>.18)continue;
   return close(x,z,p,q)&&close(u,v,r,t)||close(x,z,r,t)&&close(u,v,p,q);
 }
 return false;
}
function chuoBays935(b,openings,wall){
 if(frame.home||Math.floor(frame.ox+b.x/frame.span)!==14553||Math.floor(frame.oz+b.z/frame.span)!==6450||
    b.rim.length!==1||!openings.length||b.height<3||b.height>16||
    b.size<48||b.size>210||preserved(b)||b.detailTier===2||b.coverageTier===2||
    b.authored||b.model||b.styleInfo||b.profile||b.heritage||b.campusArt||b.stepped||
    b.houseDistrict||b.reviewedShell||b.edited||b.part||b.lift||b.tiered||b.east||
    b.entryId||b.residence||b.draw||b.colour||b.tile||b.glass||b.nearCoat||
    b.metadata?.architecture||b.metadata?.historic||b.metadata?.['building:material']||
    b.streetscape?.brick||b.metadata?.year||b.nearTile||hasPlan(b))return;
 const ring=b.rim[0];
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  if(!chuoEdge935(b,x,z,u,v,i))continue;
  const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len,yaw=-Math.atan2(dz,dx);
  const east=x>b.x;
  const iron=east?'#535b5f':'#484f54',edge='#b1b9bb';
  for(const o of openings){
   const {x:a,z:c,nx,nz,w,lo,hi}=o;
   if(!(w>.72&&hi-lo>1.08&&hi<wall-.38&&
      (east?nx:-nx)>.97&&Math.abs((a-x)*dz-(c-z)*dx)<.055))continue;
   const t=(a-x)*dx+(c-z)*dz,half=w/2;
   if(Math.min(t,len-t)<half+.22||b.doors?.some(d=>
      Math.hypot(a-d.x,c-d.z)<half+(d.length||1)/2+.68))continue;
   const grade=ground(a,c);
   if(!(lo>grade+.32&&lo<grade+1.5&&hi-grade<4.1))continue;
   // Reject tight neighbours before extending jambs beyond the glass.
   if(openings.some(p=>p!==o&&p.hi>lo-.12&&p.lo<hi+.24&&
      Math.hypot(a-p.x,c-p.z)<half+p.w/2+.34))continue;
   const put=(s,y,l,h,d,out,tint)=>box(a+dx*s+nx*out,y,c+dz*s+nz*out,
     l,h,d,yaw,tint,'windowFrame');
   // Metal cassette reveals, outside the pane and any inner rails.
   for(const side of [-1,1]){
    put(side*(half+.092),(lo+hi)/2,.112,hi-lo+.19,.27,.182,iron);
    put(side*(half+.092),(lo+hi)/2,.046,hi-lo+.16,.018,.325,edge);
   }
   // Recessed head and fascia. Check the full projecting edge against grade.
   const foot=(s,r)=>ground(a+dx*s+nx*r,c+dz*s+nz*r);
   if(hi-Math.max(foot(-half,.41),foot(0,.41),foot(half,.41))>2.36){
    put(0,hi+.116,w+.30,.19,.32,.20,iron);
    put(0,hi+.16,w+.30,.044,.048,.378,edge);
    put(0,hi+.046,w-.12,.032,.038,.381,'#ede4cc');
   }
   // Shallow folded sill and short plinth panels follow each ground sample.
   put(0,lo-.077,w+.30,.104,.31,.20,iron);
   const count=Math.ceil(w/.63),step=w/count,top=lo-.14;
   for(let k=0;k<count;k++){
    const s=(k+.5)*step-half,left=foot(s-step/2,.24),right=foot(s+step/2,.24);
    const bottom=Math.min(left,right)-.015;
    if(Math.abs(left-right)<.16&&top>Math.max(left,right)+.12)
      put(s,(top+bottom)/2,step-.014,top-bottom,.12,.187,k%2?'#969d9e':'#a1a6a5');
   }
  }
  return;
 }
}
function sotokandaFinish(b,x,y){
 if(!(y>=2583&&y<=2740&&(x>=548&&x<=579||x>=640&&x<=678))||
    !b.unknown||b.levels||b.inferred||b.residential||!anonymousFront(b)||
    b.detailTier!=null&&b.detailTier!==4||b.height<3||b.height>16||b.size<48||b.size>210)return;
 // Both ends of one >=4 m facade must follow the Chuo-dori building line.
 // Relative coordinates avoid dependence on which world copy was loaded.
 const ring=b.rim[0],axis=x<600?573:647,unit=4096/frame.span;
 for(let i=0;i<ring.length;i++){
   const [a,c]=ring[i],[u,v]=ring[(i+1)%ring.length];
   if(Math.abs(v-c)<4||Math.abs(u-a)>.17*Math.abs(v-c))continue;
   const d=x-axis+.08*(y-2650)+unit*(a-b.x+.08*(c-b.z));
   if(Math.abs(d)<=2.5&&Math.abs(d+unit*(u-a+.08*(v-c)))<=2.5)
     return sotokandaTones[(b.seed>>>7)&3];
 }
}

// Rue Saint-Honoré opposite the Oratoire junction, north side only.
// https://commons.wikimedia.org/wiki/File:164_rue_Saint-Honoré,_Paris_1er.jpg
const honoreTones=[
 {wall:'#e2d6c2',tile:'#62676c',frame:'#eeeae0',iron:'#36393b',glass:'#828e94'},
 {wall:'#d6c8b5',tile:'#545b63',frame:'#e2ddd1',iron:'#303b40',glass:'#79858c'},
 {wall:'#e7dfd0',tile:'#737980',frame:'#edeae3',iron:'#33373e',glass:'#939c9f'},
 {wall:'#dcd1c1',tile:'#60666e',frame:'#e7e1d7',iron:'#394144',glass:'#828f95'}
].map(t=>({...t,slate:t.iron,paneFamily:3}));
function honoreFinish(b,lat,lon){
 if(!(lon>=2.33941&&lon<=2.34073&&Math.abs(lat-48.862277+.29*(lon-2.3395))<=.000068&&
      b.height>=16&&b.height<=28&&b.size>=50&&b.size<=330)||
    b.name||b.kind&&b.kind!=='residential'||b.steps||b.colonnade||b.mappedEntry||
    b.front?.entrance!=null||b.doorType||b.tenants?.length||b.outlets?.length)return;
 // A use tag alone does not describe a facade. Retain all known finishes.
 const m=b.metadata;
 if(m&&(m.architecture||m.historic||m.year||m.roofMaterial||m['building:material']||
    m.use&&!['apartments','residential','yes'].includes(m.use)))return;
 return honoreTones[(b.seed>>>8)&3];
}

// Coarse z14 lookup uses projection.js tile coordinates even after a rebase.
// Always apply the precise geographic filter before assigning a tone.
const finishRegions=new Map([
 [6450*tilesAcross+14553,sotokandaFinish],
 [5636*tilesAcross+8298,honoreFinish],
 [6491*tilesAcross+14371,inariFinish],
 [6344*tilesAcross+13971,sogyeokFinish],
 [6142*tilesAcross+9510,divanYoluFinish]
]);
for(const j of [6713,6714])for(const i of [13657,13658])finishRegions.set(j*tilesAcross+i,huzhouFinish);
function regionalFinish(b,style,automaticShell){
 if(frame.home||b.height>28)return;
 const tx=frame.ox+b.x/frame.span,ty=frame.oz+b.z/frame.span;
 const raw=Math.floor(tx),j=Math.floor(ty);
 const i=raw<0||raw>=tilesAcross?(raw%tilesAcross+tilesAcross)%tilesAcross:raw;
 const choose=finishRegions.get(j*tilesAcross+i);
 if(choose){
   if(choose===inariFinish&&automaticShell){
     const facing=inariApproach(b);
     if(facing)return facing;
   }
   const precise=streetFinish(choose,b,style,automaticShell,tx,ty,raw,j);
   if(precise)return precise;
 }
 // Regional estimates only. Address, use, storeys and a door alone say
 // nothing about finishes. Restrict to ordinary unpainted city stock.
 const tokyo=i>=14540&&i<=14562&&j>=6442&&j<=6461;
 const kyoto=i>=14363&&i<=14376&&j>=6485&&j<=6495;
 if(!(tokyo||kyoto)||!automaticShell||!b.streetscape||b.rim.length!==1||
    !(b.height>=3&&b.height<=(kyoto?13:28)&&b.size>=25&&b.size<=(kyoto?360:750)))return;
 const m=b.metadata;
 if(b.kind&&!['residential','office','shop','market','cafe','restaurant'].includes(b.kind)||
    b.design&&!['compact','urban','rowhouse','masonry','glass','timber'].includes(b.design)||
    m&&(m.architecture||m.historic||m.year||m.roofMaterial||m['building:material']||
      m.use&&!/^(yes|apartments|residential|house|detached|terrace|retail|commercial|office|shop|mixed_use)$/.test(m.use))||
    b.colour||b.tile||b.glass||b.nearCoat||b.nearTile||b.roofWarm||b.streetscape.nearbyHandmade||
    b.streetscape.brick||b.styleInfo||b.authored||b.protected||b.detailTier!=null&&b.detailTier!==4||
    b.edited||b.profile||b.heritage||b.east||b.campusArt||b.model||b.part||b.lift||b.tiered||
    b.stepped||b.surveyHeight||b.houseDistrict||b.reviewedShell||b.draw||b.entryId||b.residence||
    b.steps||b.colonnade||b.booked||b.mountedFloor||b.interiorDoors||hasPlan(b))return;
 const [lat,lon]=frame.coords(b.x,b.z);
 if(tokyo&&lat>=35.51&&lat<=35.85&&lon>=139.5&&lon<=139.97)return sotokandaTones[(b.seed>>>7)&3];
 if(kyoto&&lat>=34.90&&lat<=35.08&&lon>=135.60&&lon<=135.88)return inariTones[(b.seed>>>7)&3];
}
function streetFinish(choose,b,style,automaticShell,tx,ty,raw,j){
 const paris=choose===honoreFinish;
 // A successful address/level lookup sets tagged even for building=yes.
 // In these two documented strips only, use evidence of a finish instead.
 const lane=choose===sogyeokFinish||choose===divanYoluFinish;
 if(lane){
   const m=b.metadata;
   if(b.steps||b.colonnade||b.booked||b.mountedFloor||b.interiorDoors||
      b.detailTier!=null&&b.detailTier!==4||m&&(m.architecture||m.historic||
      m.year||m.roofMaterial||m['building:material']||
      m.use&&!/^(?:yes|commercial|retail|shop|restaurant|cafe|hotel|residential|apartments|house)$/.test(m.use)))return;
 }
 if(!paris&&b.height>24)return;
 if(choose!==huzhouFinish&&(!automaticShell||!b.streetscape||b.rim.length!==1||
    b.design&&b.design!=='compact'&&b.design!=='urban'&&b.design!=='rowhouse'&&
      !(paris&&(b.design==='limestone'||b.design==='masonry'))||
    !paris&&!lane&&(b.metadata||b.tagged)||b.colour||b.tile||b.glass||b.shape||b.roofHeight||b.roofWarm||
    b.nearCoat||b.nearTile||b.streetscape.nearbyHandmade||b.streetscape.brick||
    b.styleInfo||b.authored||b.protected||b.detailTier<4||b.edited||b.profile||b.heritage||
    b.east||b.campusArt||b.model||b.part||b.lift||b.tiered||b.stepped||b.measured||
    b.surveyHeight||b.houseDistrict||b.reviewedShell||b.draw||b.entryId||b.residence))return;
 let tone;
 if(choose===sotokandaFinish)tone=choose(b,(tx-raw)*4096,(ty-j)*4096);
 else{
   const [lat,lon]=frame.coords(b.x,b.z);
   tone=choose(b,lat,lon,style);
 }
 if(tone&&(tone.shellOnly||!hasPlan(b)))return tone;
}
// Siam Square approach. Inferred sunshades on exposed stock shop bays only.
function siamShades(b,coords,x,z,u,v,l,sign,wall,base,yaw,box){
  if(!b.outerEdge||l<4||wall-base<3.55||wall-base>16||b.shared?.has(b.edgeIndex)||
     b.mappedCanopy||b.mappedPost||b.colonnade||b.steps||b.part||b.name||b.model||
     b.claimed||b.authored||b.protected||b.reviewedShell||b.edited||b.measured||
     b.plan||b.landmark||b.heritage||b.styleInfo||b.metadata?.historic||
     b.detailTier<4||b.coverageTier<4||preserved(b))return;
  const [lat,lon]=coords((x+u)/2,(z+v)/2);
  if(!(lat>13.74425&&lat<13.74558&&lon>100.53435&&lon<100.53585))return;
  const dx=(u-x)/l,dz=(v-z)/l;
  const put=(t,y,w,h,d,o,c)=>box(x+dx*t+sign*dz*o,base+y,z+dz*t-sign*dx*o,w,h,d,yaw,c);
  const count=Math.min(12,Math.ceil(l/4.4)),span=(l-.6)/count;
  const jade=lon<100.535,metal='#343947',gold='#e4ac56';
  for(let k=0;k<count;k++){
    const t=.3+(k+.5)*span,w=span-.09;
    const fabric=(k+(b.seed>>>5))%3===0?'#ebcca0':jade?'#137574':'#ae4339';
    put(t,3.22,w,.105,1.24,.63,fabric);
    put(t,3.08,w,.22,.075,1.22,fabric);
    put(t,2.96,w,.035,.08,1.22,gold);
    put(t,3.14,w,.06,.06,.88,metal);
    for(const side of [-1,1])put(t+side*(w/2-.08),3.12,.065,.085,1.12,.58,metal);
    if(k%2===0){
      put(t,3.38,w*.67,.2,.14,.22,metal);
      for(let j=-2;j<=2;j++)put(t+j*.23,3.38,.105,.13,.04,.31,gold);
    }
  }
}
function buildings(source=list,parent=architecture){
  const streetFrame=frame;
  const geoCoords=frame.coords;
const signs=[],batches=new Map();
let i=0;
for(const original of source){
  const b=parent.userData.previewHall?structuredClone(original):visualOnly?{...original}:original;
  if(preview?.drawing?.hot&&b!==original&&preview.drawings){
    if(parent.userData.previewHall)b.styleInfo=styleOf(b);
    else if(preview.drawings.has('buildingStyle')){
      const style=buildingStyle(b,records.get(b.x+','+b.z),survey.attributes?.[b.name]);
      if(!style||style.mode)throw Error('Cannot change the surveyed roof type during a facade swap');
      b.styleInfo=style;
    }
  }
  b.doors=[];
  let drawnPanes;
  // Commit staged door positions with the replacement mesh, not before it.
  if(visualOnly)(parent.userData.interiorDoors??=new Map()).set(original,b.doors);
  const index=source===list?i++:list.indexOf(original);
  if(b.reconstruction){
    g=group(b.x,b.z);
    if(b.tokyoInference)crossingDisplay(b,streetFrame,box);
    b.reconstruction(b,{box,tri,quad,glassSheet,ground,signs,parent,offset,T,visualOnly});
    continue;
  }
  // The Gardner patio owns its stepped slabs and open stairwell. A second
  // survey extrusion would fill the return and support feet at roof height.
  if(original===terracePress||original.steps?.stacksTerrace)continue;
  // Stephens owns its whole shell, visit and swept contacts together.
  // A facade-only refresh cannot mount another copy of its moving leaves.
  if(original.name==='Stephens Hall'&&original.x===22.2&&original.z===80.6){
    if(!visualOnly)drawHall(stephensHall,b,parent,signs);
    continue;
  }
  const pref=index<0?defaults:styles[index];
  seed=103+(index>=0?index+1:b.seed)*7919;
  const automaticDesign=index>=0&&pref.design==='auto'&&!pref.tiles&&pref.pitch===100;
  // Hand-authored halls take precedence over any reviewed or live fit.
  const art=automaticDesign&&!visualOnly&&halls.get(b.name);
  if(art&&drawHall(art,b,parent,signs))continue;
  const reviewed=!preserved(b)&&automaticDesign&&!visualOnly&&hasPlan(b)?placeReviewed(b,parent,ground,compactGraphics):null;
  // Only draw optional predictions off-scene. The first visible pass, signs
  // and collision surfaces always use the original survey.
  const home=index<0&&!b.lift&&!b.kind&&(!b.design||b.design==='compact')&&b.height<=13&&b.size<450&&!b.outlets?.length;
  const automatic=index<0?(home?'simple':b.height>17||b.size>650?'flat':'guild'):b.profile?'guild':'scan';
  const academic=pref.design==='auto'&&!b.profile?b.styleInfo:null;
  const look=academic&&!academic.stockAcademic?academic:palette(b,b.seed===undefined?Math.floor(Math.abs(Math.sin(b.x*1.3+b.z))*4):b.seed%4,b.seed,geoCoords);
  const shrine=b.kind==='place_of_worship';
  const temple=shrine&&['buddhist','shinto','taoist'].includes(b.style);
  const civic=['library','museum','school'].includes(b.kind);
  const outlets=b.townsend?[]:b.outlets||[];
  // Seoul's Bukchon guide (2024, p.52) shows charcoal giwa. Only
  // replace an unsupported stock roof choice in the Gahoe walking core.
  // No identification of individual houses as hanok, no facade override.
  const bukchon=home&&pref.design==='auto'&&!pref.tiles&&pref.pitch===100&&!reviewed&&!academic&&!preserved(b)&&
    !b.campusArt&&!b.authored&&!b.model&&!b.part&&!b.profile&&!b.edited&&!b.tiered&&
    !b.east&&!b.kind&&!b.name&&!b.levels&&!b.styleInfo&&!b.surveyHeight&&
    !b.tile&&!b.nearTile&&!b.roofPhoto&&!b.roofEvidence&&!b.roofWarm&&!b.paletteTile&&
    !b.metadata?.architecture&&!b.metadata?.roofMaterial&&!b.metadata?.roofShape&&
    !b.metadata?.use&&!b.shape&&!b.roofHeight&&!b.pitchedRoof&&!b.fittings?.length&&
    !b.streetscape?.roof&&!b.streetscape?.roofTone&&!b.streetscape?.flat&&
    b.unknown&&b.size>=38&&b.size<320&&b.height<=8&&b.rim.length===1&&
    (b.detailTier==null||b.detailTier===4)&&(b.coverageTier==null||b.coverageTier===4)&&
    geoCoords&&(([lat,lon])=>lat>37.5829&&lat<37.5842&&lon>126.983&&lon<126.98555)(geoCoords(b.x,b.z));
  const simplePart=b.part||index<0&&!b.model&&b.size<10&&!b.outlets?.length;
  b.heritage=index<0&&!simplePart&&!b.east&&!b.campusArt?heritage(b):null;
  let gallery;
  const span=shapes&&index<0&&shapes.pierpoint(b);
  if(shapes&&index<0&&!visualOnly&&!simplePart&&!reviewed&&!hasPlan(b)&&!b.model&&(!b.lift||span)&&
     !b.campusArt&&!b.authored&&!b.profile&&(!b.tiered||span)&&!b.east&&!b.residence&&!b.heritage&&
     !b.steps&&!b.colonnade&&!b.edited&&!b.protected&&!b.draw&&!b.entryId&&!b.styleInfo?.spec&&
     !b.rh&&!b.lafayette&&!b.enclave&&!b.townsend&&!b.stepped&&
     !shrine&&!temple){
    gallery=shapes.gallery?.(b);
    const model=gallery||shapes.fit(b);
    (parent.userData.shapeEligible??=new Set()).add(b.rim);
    if(model){
      if(gallery)parent.add(gallery.root);
      else b.model=model;
      b.height=model.height+(b.lift||0);b.eave=b.base+model.height;
      const mounted=parent.userData.originalFits??=new Map();
      const details=shapes.describe(b,model);
      mounted.set(b.rim,details);
      b.doorType=details.doorType;
    }
  }
  const generated=gallery||preserved(b)?null:visualOnly&&automaticDesign?live?.get(original):
    index<0&&field&&!b.campusArt?.edgeHall&&!b.rh&&!simplePart&&!hasPlan(b)?field.fit(b.model?.partial&&!b.model.observed?{...b,model:null,height:b.model.deck,eave:b.base+b.model.deck}:b,parent):null;
  const kpStock=b.kp&&index<0&&!gallery&&!reviewed&&!simplePart&&!preserved(b)&&
    !hasPlan(b)&&(!generated||generated.estimated)&&kpFinish(b,b.seed);
  let mode=gallery||simplePart?'flat':b.heritage?.roof?'heritage':b.east?b.east.flat?'flat':'timberHall':b.model||b.lift||b.shape==='flat'?'flat':b.shape==='gabled'?'simple':look.mode|| (temple?'temple':shrine&&b.style==='christian'?'spire':civic?'flat':pref.design==='auto'?automatic:pref.design);
  if(kpStock?.slab&&!b.shape&&!b.roofHeight&&!b.pitchedRoof)mode='flat';
  g=group(b.x,b.z);
  if(!reviewed&&!gallery&&!academic&&!generated&&!hasPlan(b)&&!preserved(b))crossingDisplay(b,streetFrame,box);
  const paneStart=g.panes.length,trimStart=g.trim.length,boxStart=g.boxes.length;
  const {points:q,faces:f,rim,base}=b;
  // Decide before reserving rise so walls, deck and climb surfaces agree.
  // Local roof evidence is advisory and does not become a mapped shape.
  if(home&&mode==='simple'&&b.streetscape?.flat&&!b.shape&&!b.roofHeight&&!b.profile&&
     !b.model&&!b.heritage&&!b.campusArt&&!b.authored&&!reviewed)mode='flat';
  const flank=index<0&&!simplePart&&!gallery&&!reviewed&&!academic&&!preserved(b)&&
    (!generated||generated.estimated)&&pref.design==='auto'&&!pref.tiles&&pref.pitch===100&&inariHome(b);
  let form=index<0&&!simplePart&&!gallery&&!reviewed&&!generated&&!academic&&!preserved(b)&&
    !hasPlan(b)&&streetRoof(b,mode,bukchon?'hip':flank?undefined:look.roofHint);
  // Only the stepped JR range may prefer the triangulated ridge to
  // procedural wings. Keep the wing fallback if the rise cannot fit.
  const wrapJR=flank?.wrapReturn&&home&&mode==='simple'&&!generated;
  // Keep local roof votes and every successful fit. For a generic flat
  // cap only, try the existing rectangle and clearance checks. Never
  // write the estimate back as a shape or feed it into neighbour votes.
  // Test failed wing coverage before selecting the fallback, not after.
  if(flank?.northLane&&!form&&mode==='simple'&&home&&!b.shape&&!b.roofHeight&&
     !roofs.coversHome(b))mode='flat';
  if(flank&&!form&&(mode==='flat'||wrapJR)&&!b.streetscape.roof&&!b.streetscape.flat&&
     !b.shape&&!b.roofHeight&&!b.metadata?.roofShape&&!b.fittings?.length&&
     !b.shared?.size&&!b.pitchedRoof&&!b.partSlope&&b.size<=185&&b.height<=(flank.ridgeLimit??10.5)){
    const roof=flank.northLane?northInariRoof(b):streetRoof(b,'simple');
    if(roof&&['gable','hip','pyramid'].includes(roof.kind)){
      const h=b.eave-base,unit=home||b.residential?3.15:3.55;
      const rows=t=>windowRows(t,b.levels||(!b.tagged&&b.estimate)||t/unit);
      const minWall=b.levels||(!b.tagged&&b.estimate)?0:(rows(h)-.5)*unit+.01;
      const rise=Math.min(roof.rise,h-Math.max(3.05,2.5*rows(h),minWall),1.8);
      if(rise>=.45&&rows(h-rise)===rows(h))form={...roof,rise};
    }
  }
  // A rectangular fit can use a low hip. Leave concave footprints
  // on their true perimeter rather than extruding speculative gable wings.
  if(bukchon&&!generated&&!b.heritage&&!form&&mode==='simple'&&b.rim[0].length>4)mode='flat';
  if(bukchon&&!form?.slope&&form?.kind==='hip')form={...form,rise:Math.min(form.rise,form.d*.32)};
  if(form)mode=form.kind==='flat'?'flat':'street';
  if(home&&mode==='simple'&&!b.shape&&!b.roofHeight&&!b.profile&&!b.campusArt&&
     !b.authored&&!reviewed&&rim.length===1&&!roofs.coversHome(b)){
    // Preserve successful wings. Only replace an otherwise unsupported cap.
    if(!generated&&!academic&&!gallery&&!simplePart&&!flank&&!bukchon&&!preserved(b)&&
       !hasPlan(b)&&pref.design==='auto'&&!pref.tiles&&pref.pitch===100)
      form=recessedHomeRoof(b,look);
    mode=form?'street':'flat';
  }
  // A mapped height includes the roof. Reserve its rise before placing walls.
  if(index<0&&mode!=='flat'&&mode!=='temple'&&mode!=='spire'){
    b.roofBudget=Math.max(0,Math.min(b.height-2.9,b.roofHeight>0?b.roofHeight:Math.min(3,b.height*.23,Math.sqrt(b.size)*.16)));
    if(b.east)b.roofBudget=Math.max(0,Math.min(b.height-2.8,b.roofHeight||b.height*(b.east.hall?.43:.32)));
    if(b.heritage?.roof)b.roofBudget=b.heritage.budget;
    if(form)b.roofBudget=form.rise;
    b.eave-=b.roofBudget;
  }
  const eave=b.eave;
  const office=index<0&&mode==='flat'&&!generated&&!reviewed&&!gallery&&!academic&&
    !preserved(b)&&!hasPlan(b)&&officePattern(b);
  const rise=eave-base, tall=rise>30, levels=windowRows(rise,
    form?.kind==='setback'?(b.levels||b.estimate||Math.round(b.height/3.45))-1:
    b.levels||(!b.tagged&&b.estimate)||(form?.mid?b.height:rise)/(office?office.pitch:home||b.residential?3.15:3.55));
  b.drawnLevels=levels;
  // Share admission across generated frontages. Never claim a surveyed
  // entrance, authored host, tenant, special structure or existing floor.
  b.inferEntry=index<0&&!visualOnly&&!b.lift&&!b.part&&!b.authored&&!preserved(b)&&
    !hasPlan(b)&&!b.model&&!b.tiered&&!b.profile&&!b.edited&&!b.heritage&&!b.stepped&&
    !b.campusArt&&!b.east&&!b.entry&&!b.entryId&&!b.draw&&!b.hidden&&!b.reviewedShell&&
    !b.residence&&!b.enclave&&!b.rh&&!b.steps&&!b.colonnade&&!b.measured&&
    !b.interiorDoors&&!b.tenants?.length&&!b.listing&&!b.booked&&!b.mountedFloor&&
    !b.mappedEntry&&(!b.doorType||/^(private|service|staff)$/i.test(b.doorType))&&b.front?.nearPath&&b.front.entrance==null&&
    !b.shared?.has(b.front.i)&&!b.outlets?.length&&(!b.styleInfo||b.styleInfo.type==='apartments'&&!b.styleInfo.spec)&&
    (b.detailTier==null||b.detailTier===4)&&b.size>=46&&rise>=3.1&&
    !/^(shed|roof|garage|garages|parking|carport|construction|ruins|greenhouse|warehouse|industrial)$/.test(b.metadata?.use);
  if(office&&levels>1){
    officeDecks(b,office,levels,eave,g);
    b.officeFront=true;
  }
  const guild=rise>14 && b.pitched,style=Math.floor(rand()*4);
  // Live estimates contain default RGB and finish values even when the
  // input has no paint samples. Keep the existing shell and roof on those
  // redraws. Only surveyed fits supply a replacement palette and eave band.
  const surveyed=generated?.estimated?null:generated;
  // Preserve selected roof geometry, including planar caps over irregular wings.
  // Surveyed fits, authored work, mapped roofs and user finishes keep precedence.
  const houseRoof=(b.houseDistrict||b.reviewedShell)&&home&&!surveyed&&!gallery&&!reviewed&&!academic&&
    !preserved(b)&&!hasPlan(b)&&(mode==='simple'||!b.houseDistrict&&b.reviewedShell&&mode==='flat'||mode==='street'&&
      ['hip','gable','pyramid'].includes(form?.kind))&&fallbackRoof(b,look.tile);
  const regional=kpStock||flank||!surveyed&&!reviewed&&!academic&&!gallery&&!temple&&!shrine&&!civic&&
    regionalFinish(b,style,index<0&&!simplePart&&pref.design==='auto'&&!pref.tiles&&pref.pitch===100);
  const stockStyle=!regional&&!surveyed&&!reviewed&&!gallery&&!academic&&!temple&&!shrine&&!civic&&
    index<0&&!simplePart&&pref.design==='auto'&&!hasPlan(b)&&look.districtStyle;
  const neighborhood=stockStyle&&!b.east&&!b.nyExterior&&!b.sfExterior&&!b.parisExterior&&
    !b.amsterdamExterior&&!generated&&!preserved(b)&&sampledStreetFinish(b,geoCoords,stockStyle,home);
  const localPaint=regional?.shellOnly?undefined:regional||neighborhood||stockStyle||undefined;
  const coat=surveyed?surveyed.wall:b.colour||neighborhood?.wall||b.east?.wall||regional?.wall||look.coat||(home?['#e6ddc9','#c6d3cf','#dad3c7','#ebd4b7'][style]:temple?'#f3d195':civic?'#d7c9ae':shrine?'#f8e9cf':b.profile?PAPER:tall?'#b5c4d5':guild?'#ffdfa5':[VILLAGE.plaster[0],'#ffd1a4','#f3e5cf','#eaa881'][style]);
  const tile=surveyed?surveyed.roof:pref.tiles||b.tile||b.roofPhoto?.tile||(b.part?coat:null)||b.heritage?.tile||b.east?.roof||houseRoof||(bukchon&&!surveyed&&!b.heritage?['#52575b','#595c60','#64666a','#555960'][style]:null)||regional?.tile||fittedTile(look,b.seed,mode==='flat'||form?.kind==='setback')||(home?['#58616b','#785c54','#6a6762','#a75a43'][style]:temple?'#326569':shrine?'#535577':pref.tiles||(b.profile?'#337b96':tall?'#515785':frames[style])),trim=PAPER;
  const frame=regional?.frame||neighborhood?.trim||look.frame||(tall?'#494569':guild?wood:'#795369');
  const cap=b.profile?Math.max(b.profile[3]+3,Math.min(...q.filter((_,i)=>i%3===1))):eave;
  const finish=surveyed?.finish??localPaint?.finish??wallFinish(b,academic,index>=0&&survey.attributes?.[b.name]),startShell=g.v.length/3;
  const drawSurface=b.model?.originalShape&&b.model.triangles.length>=9*128?
    shapes.surfaceWriter(g,color):tri;
  let measured=gallery?gallery.measured:b.model?measuredShell(b,{coat,tile,frame,tri:drawSurface,box,quad,glassSheet,batches}):mode==='scan'?surveyRoof(original):null;
  if(b.model?.originalShape&&b.model.partial)measured=shapes.joinRoof(b,measured,tile,coat,drawSurface,inside);
  if(b.model?.originalShape){
    const mapped=shapes.exterior(b,measured,coat,frame,quad,box,tri,batches);
    if(mapped)parent.userData.originalFits.get(b.rim).wallEdges=mapped;
  }
  if(b.model&&!b.model.observed&&!(b.model.originalShape&&b.lift))g.walls.push(startShell,g.v.length/3,finish);
  const point=measured?.sides?i=>[q[3*i],measured.height(q[3*i],q[3*i+2]),q[3*i+2]]:
    measured?measured.point:i=>[q[3*i],cap,q[3*i+2]];
  if(measured)b.ridges=[];
  if(b.campusArt?.interior&&!visualOnly){
    const store=offset?(parent.userData.climb??=createStore()):null;
    b.campusArt.interior(b,{box,tri,ground,store,offset,solid:climbBox,parent,T});
  }
  const fitted=mode==='street'?drawStreetRoof(form,cap,tile,coat,b.glass,tri,box):
    b.campusArt?.roof?b.campusArt.roof(b,cap,{tri,quad,box}):
    b.heritage?.roof?heritageRoof(b,cap,b.roofBudget,tile,{tri,quad,box}):
    b.east&&hallRoof(b,cap,b.roofBudget,tile,{tri,quad,box});
  if(fitted)b.ridges=[];
  else if(!gallery&&mode!=='scan')roofs.fit(b,cap,tile,mode,pref.pitch/100*(mode==='simple'?.62:1),
    kpStock&&b.height<=16&&!b.shape&&!b.roofHeight&&!b.pitchedRoof&&
      (mode==='simple'||mode==='guild')?{tri,coat,box}:null);
  let emittedFitting=false,emittedTile=false;
  if(!gallery&&mode==='flat'&&b.fittings&&(!b.model?.originalShape||measured?.covered))for(const {x,z,panel,yaw} of b.fittings){
    if(measured?.covered?.(x,z))continue;
    emittedFitting=true;
    const deck=measured?.covered?b.base+b.model.deck:cap;
    if(panel){
      box(x,deck+.12,z,1.94,.24,1.65,yaw,'#42536a');
      box(x,deck+.27,z,1.84,.07,1.55,yaw,'#39577b');
      box(x,deck+.32,z,.045,.035,1.55,yaw,'#aec9d9');
    }else{
      box(x,deck+.22,z,1,.44,.78,yaw,'#8a949d');
      box(x,deck+.48,z,1.1,.09,.84,yaw,'#ece6d8');
    }
  }
  const plant=mode==='flat'&&index<0&&!gallery&&!surveyed&&!reviewed&&!hasPlan(b)&&
    !academic&&!simplePart&&!b.steps&&!b.residence&&!b.booked&&roofPlant(b,b.seed);
  if(plant){
    const {x,z,w,d,yaw,h,side,lid}=plant;
    box(x,cap+h/2,z,w,h,d,yaw,side);
    box(x,cap+h-.08,z,w+.18,.16,d+.18,yaw,lid);
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(const dir of [-1,1]){
      const t=dir*(d/2+.03);
      box(x+s*t,cap+h*.54,z+c*t,w*.79,h*.42,.06,yaw,'#454e50');
      box(x+s*t,cap+h*.54,z+c*t,w*.8,.09,.10,yaw,'#969f9d');
    }
  }
  if(automaticDesign&&mode==='scan'&&academic&&!generated)campusCopper(b,measured,quad,box);
  if(b.wellmanGianniniSurvey&&automaticDesign&&mode==='scan'&&measured&&!generated)
    hallVisit?.wellmanGianniniRoof(b,{quad});
  const stairs=b.steps&&staircase(b,{box,coat,ground});
  // A fitted roof can open a stairwell through the same deck used by physics.
  const opening=fitted?.deckOpening;
  if(opening){
    const vector=([x,z])=>new T.Vector2(x,z);
    const contour=b.rim[0].map(vector),holes=[...b.rim.slice(1),opening].map(r=>r.map(vector));
    const faces=T.ShapeUtils.triangulateShape(contour,holes);
    const deck=[...contour,...holes.flat()].map(p=>[p.x,cap,p.y]);
    for(const [a,d,e] of faces)tri(deck[a],deck[e],deck[d],tile,true);
  // A complete fitted deck owns its holes. A second stock cap would
  // seal the openings and fight the hand-built surface at equal depth.
  }else if(!fitted?.ownsDeck&&!gallery&&!reviewed&&!b.model&&!stairs){
    const link=mode==='scan'&&b.name==='Bancroft Library';
    const facets=measured?.pavilion?.faces??f;
    for(let i=0;i<facets.length;i+=3){
      const a=point(facets[i]),d=point(facets[i+1]),e=point(facets[i+2]);
      // Stone risers and a zinc deck where the annex meets Doe.
      const paint=link&&Math.min(a[1],d[1],e[1])<6.1?
        (Math.max(a[1],d[1],e[1])>6.1?0xddd3be:0x879c96):tile;
      // The tall front fascia in the scan is masonry, not a tiled slope.
      if(academic?.berkeley?.kind==='mining'){
        const u=d.map((v,i)=>v-a[i]),v=e.map((q,i)=>q-a[i]);
        const side=Math.hypot(u[1]*v[2]-u[2]*v[1],u[0]*v[1]-u[1]*v[0]);
        if(side>2*Math.abs(u[0]*v[2]-u[2]*v[0])){tri(a,d,e,coat);continue}
        const finish=measured?.pavilion?.finish(a.map((q,j)=>(q+d[j]+e[j])/3));
        if(finish!=null){tri(a,d,e,finish);continue}
      }
      tri(a,d,e,paint,true);
      emittedTile=true;
    }
  }
  const cory=original.name==='Cory Hall'&&original.x===22.7&&original.z===-331.6&&offset&&!visualOnly
    ?coryWest(b,parent,ground,offset,parent.userData.climb??=createStore()):null;
  const valleyEntry=academic?.west==='valley'&&valleyDoors(b,ground,parent,offset,
    offset&&!visualOnly&&(parent.userData.climb??=createStore()));
  const obSite=offset&&!visualOnly&&obrienSite(original);
  const ob=obSite&&obrienEntry(b,obSite,parent,offset,parent.userData.climb??=createStore(),ground,box);
  if(ob?.free)obrienWalk=ob.free;
  const glade=original.entry?.gladePair;
  const clinic=original.entry?.clinic;
  if(clinic)b.doors.push(original.entry);
  const havilandWest=academic?.haviland==='haviland'&&b.name==='Haviland Hall'&&
    b.x===-286&&b.z===-185.9&&b.rim[0].length===8&&!!offset;
  // City-owned like Jacobs. Rebuild only the shell contacts, keeping the
  // same visitor floor, lamps, sign panels and moving leaves throughout.
  const cal=original.californiaVisitor&&academic?.berkeley?.slot===24?
    (california??=californiaHall(original,city,offset,city.userData.climb??=createStore(),ground)):null;
  if(cal)b.doors.push(...cal.doors);
  if(automaticDesign&&!visualOnly&&measured&&!reviewed&&!gallery&&
     b.name==='Physics North & Physics South'&&b.rim[0].length===20){
    b.physicsDoors=[3,13].map(i=>{
      const [x,z]=b.rim[0][i],[u,v]=b.rim[0][i+1];
      return scienceDoor(b.name,'campus-slot-16-'+(i===3?'north':'south'),
        x,z,Math.atan2(z-v,u-x),i===3?b.base:ground(x,z));
    });
    for(const d of b.physicsDoors){
      b.doors.push(d);
      mountArrival(d,parent,offset,offset&&(parent.userData.climb??=createStore()));
    }
  }
  const arrival=reviewed?.arrivalDoor||((automaticDesign||b.campusArt?.edgeHall)&&b.arrivalDoor);
  const gymEast=arrival&&b.gymEast;
  if(gymEast){
    b.doors.push(gymEast);
    if(!visualOnly)mountArrival(gymEast,parent,offset,offset&&(parent.userData.climb??=createStore()));
  }
  if(arrival){
    b.doors.push(arrival);
    if(!visualOnly)mountArrival(arrival,parent,offset,offset&&(parent.userData.climb??=createStore()));
  }
  if(offset&&!visualOnly){
    const store=parent.userData.climb??=createStore();
    // Dwinelle east landing and five treads, in the berkeleyWall entrance frame.
    if(academic?.berkeley?.slot===0&&b.name==='Dwinelle Hall'){
      const ring=b.rim[0],i=academic.berkeley.main;
      const [a,c]=ring[i],[u,v]=ring[i+1],scale=winding(ring)/Math.hypot(u-a,v-c);
      const nx=(v-c)*scale,nz=(a-u)*scale,x=(a+u)/2,z=(c+v)/2;
      const base=offset.y+ground(x+.15*nx,z+.15*nz);
      for(let j=-1;j<5;j++){
        const d=j<0?.53:1.24+j*.34,y=base+.65-.13*Math.max(0,j);
        const tread=climbBox(offset.x+x+nx*d,offset.z+z+nz*d,5.825,j<0?.55:.175,
          Math.atan2(nx,nz),y-.16,y,'roof');
        tread.stair=true;
        store.add(tread);
      }
    }
    // Only the ground-floor footprint opens into the court. Keep the scanned roof.
    const shell=reviewed?.contactShell;
    if(shell){
      groundShells.set(original,shell.ring);
      shell.install(store,offset);
    }else if(reviewed||groundShells.has(original))groundShells.delete(original);
    const rim=shell?[shell.ring]:original===court?.building?court.walk:b.rim;
    const top=offset.y+cap;
    if(plant)store.add(climbBox(offset.x+plant.x,offset.z+plant.z,plant.w/2+.09,
      plant.d/2+.09,plant.yaw,top,top+plant.h,'roof'));
    if(fitted&&!fitted.clipped)store.add(climbBox(offset.x+fitted.x,offset.z+fitted.z,fitted.w,fitted.d,fitted.yaw,
      top-.31,offset.y+fitted.top,'roof',fitted.solid?null:{sampleTop:(x,z)=>offset.y+fitted.height(x-offset.x,z-offset.z)}));
    const landing=reviewed?floorOf(reviewed,b,measured?.height||(()=>cap)):null;
    const sample=fitted?.clipped?{sampleTop:(x,z)=>offset.y+fitted.height(x-offset.x,z-offset.z)}:landing?{sampleTop:(x,z)=>offset.y+landing(x-offset.x,z-offset.z)}:stairs||measured?{sampleTop:(x,z)=>offset.y+(stairs||measured.height)(x-offset.x,z-offset.z)}:null;
    cory?.cover(top,sample);
    if(original===court?.building)court.bridge(store,offset,top,sample);
    // Use the model's exterior when it extends beyond its map outline.
    function wall(x,z,u,v,edge){
      const dx=u-x,dz=v-z,length=Math.hypot(dx,dz);
      if(!(length>.01))return;
      let profile=sample,head=top;
      // Matched street spans draw exactly y0 → y1 below. A probe on the
      // padded outer face can sample the fallback deck or a neighbouring
      // tier instead. Project along this span only, including its ends.
      if(edge&&!landing&&(measured?.sides||b.model?.originalShape&&!b.lift)&&
          Number.isFinite(edge.y0+edge.y1)){
        const start=offset.y+edge.y0,rise=edge.y1-edge.y0;
        const ax=offset.x+x,az=offset.z+z,k=1/(length*length);
        head=Math.max(start,start+rise);
        profile=rise===0?null:{sampleTop:(px,pz)=>
          start+rise*Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)*k))};
      }
      store.add(climbBox(offset.x+(x+u)/2,offset.z+(z+v)/2,length/2,.18,-Math.atan2(dz,dx),b.lift?offset.y+base:-Infinity,head,'wall',profile));
    }
    if(measured?.edges){
      for(const edge of measured.edges)wall(edge[0],edge[1],edge[2],edge[3],edge);
    }else for(const ring of rim)for(let n=0;n<ring.length;n++){
      const [x,z]=ring[n],[u,v]=ring[(n+1)%ring.length];
      if(shell?.returns.has(n))continue;
      const portal=gymEast&&n===13?gymEast:arrival||(n===2||n===3?b.physicsDoors?.[0]:n===12||n===13?b.physicsDoors?.[1]:null);
      if(portal&&ring===rim[0]){
        const {x:a,z:c,nx,nz,w,lo,hi}=portal.cut;
        const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
        const along=((a-x)*dx+(c-z)*dz)/len;
        if(Math.abs((a-x)*dz-(c-z)*dx)<len*.15&&Math.abs(nx*dx+nz*dz)<len*.025&&
            along+w/2>0&&along-w/2<len){
          const l=Math.max(0,along-w/2)/len,r=Math.min(len,along+w/2)/len;
          wall(x,z,x+l*dx,z+l*dz);
          wall(x+r*dx,z+r*dz,u,v);
          const mid=(l+r)/2;
          for(const [bottom,head] of [[-Infinity,offset.y+lo],[offset.y+hi,top]])
            store.add(climbBox(offset.x+x+mid*dx,offset.z+z+mid*dz,len*(r-l)/2,.18,
              -Math.atan2(dz,dx),bottom,head,'wall'));
          continue;
        }
      }
      if(ob&&ring===rim[0]&&ob.owns(n))continue;
      if(ring===rim[0]&&academic?.spec?.[0]==='wheeler'&&
         wheelerContact(n,ring,b.landing,wall,store,offset,climbBox,top))continue;
      // West entrance straddles survey vertex 7. Replace the two half
      // spans only. The permanent moving leaves own the clear interval.
      if(academic?.haviland==='mccone'&&ring===b.rim[0]&&(n===5||n===6)){
        // Both rim edges meet at the south threshold. The exterior
        // assembly supplies the moving pair, jambs and lintel.
        const [a,c]=ring[6],[p,q]=ring[n===5?5:7],t=1.2/Math.hypot(p-a,q-c);
        wall(p,q,a+t*(p-a),c+t*(q-c));
        continue;
      }
      if(havilandWest&&ring===b.rim[0]&&(n===6||n===7)){
        const [a,d]=ring[7],[p,q]=ring[n===6?6:0],t=1.17/Math.hypot(p-a,q-d);
        wall(p,q,a+t*(p-a),d+t*(q-d));
        continue;
      }
      // Only the owning floor can substitute the two jamb runs for this edge.
      if(ring===rim[0]&&academic?.spec?.[0]==='bancroft'&&
         koretContact(n,x,z,u,v,ring,ground,wall,store,offset,climbBox,top))continue;
      if(ring===rim[0]&&academic?.spec?.[0]==='moffitt'&&
         moffittContact(n,x,z,u,v,ground,wall,store,offset,climbBox,top))continue;
      if(valleyEntry&&valleyEntry.split(ring[n],u,v,wall,top))continue;
      if(cory&&ring===rim[0]&&cory.split(n,x,z,u,v,wall))continue;
      if(cal&&ring===rim[0]&&cal.split(n,x,z,u,v,wall))continue;
      if(glade&&ring===rim[0]&&glade.split(x,z,u,v,wall))continue;
      const contactArt=ring===rim[0]?b.campusArt:b.campusArt?.innerRingArt;
      if(contactArt?.splitContact?.(n,wall))continue;
      wall(x,z,u,v);
    }
    for(const r of b.ridges||[]){
      store.add(climbBox(offset.x+r.x,offset.z+r.z,r.width/2,r.length/2,r.yaw,top-.22,top,'roof',{ridge:'z',rise:r.rise}));
    }
    // Use the rendered perimeter directly. Edge walls supply foot padding.
    const xs=rim[0].map(p=>p[0]),zs=rim[0].map(p=>p[1]);
    const {x0,z0,w,d}=measured?.bounds||{
      x0:Math.min(...xs),z0:Math.min(...zs),
      w:Math.max(...xs)-Math.min(...xs),d:Math.max(...zs)-Math.min(...zs)
    };
    const footprint=(x,z)=>{
      x-=offset.x;z-=offset.z;
      if(cory&&cory.throat(x,z))return false;
      if(glade&&glade.passage(x,z))return false;
      if(opening&&inside(x,z,opening))return false;
      if(measured?.footprint)return measured.footprint(x,z);
      if(!inside(x,z,rim[0]))return false;
      for(let i=1;i<rim.length;i++)if(inside(x,z,rim[i]))return false;
      return true;
    };
    // The roof and shell are one closed volume. A dash can cross a thin edge
    // in one frame. A streamed wall may also arrive around a stationary player.
    // Keep real openings through the volume, including covered passageways.
    function boundary(x,z){
      x-=offset.x;z-=offset.z;
      if(measured?.boundary){
        const e=measured.boundary(x,z);
        e.x+=offset.x;e.z+=offset.z;
        return e;
      }
      let best=Infinity,edge;
      for(let j=0;j<rim.length;j++){
        const ring=rim[j],sign=winding(ring)*(j?-1:1);
        for(let i=0;i<ring.length;i++){
          const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length],dx=u-a,dz=v-b;
          const len=dx*dx+dz*dz;
          if(len<1e-8)continue;
          const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/len));
          const m=a+dx*t,n=b+dz*t,d=(x-m)**2+(z-n)**2;
          if(d>=best)continue;
          best=d;
          const k=sign/Math.sqrt(len);
          edge={x:m+offset.x,z:n+offset.z,nx:dz*k,nz:-dx*k};
        }
      }
      return edge;
    }
    if(glade){
      // Keep the actual scanned roof over the recess. The volume below
      // this lintel is owned by the permanent Glade entrance instead.
      const o=glade.opening;
      store.add(climbBox(offset.x+o.x,offset.z+o.z,2,2,0,offset.y+o.hi,top,'roof',{
        ...sample,boundary,footprint:(x,z)=>glade.passage(x-offset.x,z-offset.z)&&
          inside(x-offset.x,z-offset.z,rim[0])
      }));
    }
    // Clipped roofs may supply the enclosed interval in district metres.
    // Keep sampleTop for the actual slope and apply the scene offset once.
    const roofBounds=fitted?.clipped&&fitted.contactBounds;
    const hasRoofBounds=roofBounds&&Number.isFinite(roofBounds.underside)&&
      Number.isFinite(roofBounds.top)&&roofBounds.underside<roofBounds.top;
    const defaultLow=(academic?.haviland==='mccone'||arrival||b.physicsDoors||ob||cal||valleyEntry||clinic||original.entry?.southRoom||b.campusArt?.interior||academic?.spec?.[0]==='moffitt'||academic?.spec?.[0]==='bancroft'||academic?.spec?.[0]==='wheeler')?top-.22:b.lift?offset.y+base:-Infinity;
    store.add(climbBox(offset.x+x0+w/2,offset.z+z0+d/2,w/2,d/2,0,
      hasRoofBounds?offset.y+roofBounds.underside:defaultLow,hasRoofBounds?offset.y+roofBounds.top:top,
      'roof',{...sample,footprint,boundary}));
  }
  if(gallery||reviewed){
    if(reviewed?.arrivalDoor)continue;
    // Reviewed shells retain the survey collision ring. Use the studied
    // north and west approaches instead of an arbitrary nearest road.
    const edge=reviewed&&b.name==='Latimer Hall'?6:reviewed&&b.name==='Pimentel Hall'?0:-1;
    if(edge>=0){
      const ring=b.rim[0],[a,c]=ring[edge],[u,v]=ring[(edge+1)%ring.length],s=winding(ring);
      b.doors.push({x:(a+u)/2,z:(c+v)/2,normal:Math.atan2(s*(v-c),s*(a-u)),
        length:2.4,primary:true,chemReveal:edge===6?1.6:0});
    }else if(b.front)b.doors.push({x:b.front.a,z:b.front.c,normal:b.front.yaw,length:b.front.l,primary:true});
    continue;
  }
  if(stairs)continue;
  // Both wings share one scanned roof and collision footprint. Replace only
  // the walls, after those are built. Campbell retains its elevated bridge.
  if(automaticDesign&&!visualOnly&&measured&&b.name==='Physics North & Physics South'&&
     drawHall(physicsPair,b,parent,signs))continue;
  const openings=[],walls=[];
  // Slot 14 spans two non-collinear faces, each tessellated again by the roof.
  // Project each aperture onto each actual segment, not its nearest midpoint.
  const southCuts=academic?.berkeley?.kind==='mining'?[]:null;
  if(arrival)openings.push(arrival.cut);
  if(gymEast)openings.push(gymEast.cut);
  if(valleyEntry)openings.push(...valleyEntry.holes);
  if(glade)openings.push(glade.opening);
  if(cal)openings.push(...cal.holes);
  function glazedBay(x,y,z,nx,nz,w,h,front){
    if(!(w>0&&h>0))return;
    const lo=y-h/2;
    openings.push({x,z,nx,nz,w,lo,hi:y+h/2});
    const point=s=>[x+nx*front+nz*s*w/2,lo,z+nz*front-nx*s*w/2];
    glassSheet(point(-1),point(1),h);
  }
  if(clinic)clinic.glaze(glazedBay);
  function glass(a,b,h,front){
    const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
    if(w<.01)return;
    const nx=-dz/w,nz=dx/w;
    glazedBay((a[0]+b[0])/2-nx*front,a[1]+h/2,(a[2]+b[2])/2-nz*front,nx,nz,w,h,front);
  }
  for(const outlet of outlets){
    // Rebuild the shop mesh with its shell. Props and signs from the first
    // pass stay mounted outside the replaceable geometry.
    if(b.enclave&&outlet.front.i===b.enclave.i)continue;
    if(b.rh||b.lafayette)continue;
    const shopBox936=index<0&&pref.design==='auto'&&!pref.tiles&&pref.pitch===100&&
      !surveyed&&!reviewed&&!simplePart&&!gallery&&!academic&&!temple&&!shrine&&!civic&&
      b.size>47&&b.size<65?zinHead936(b,outlet):box;
    storefront(outlet,{ground,geoCoords,box:shopBox936,glassSheet:glass,doorType:b.doorType,put:visualOnly?()=>{}:roofs.put,quad});
    // Mirror storefront's height gate and exclude display panels. Keep only
    // the fitted threshold, never a shop listing or its search position.
    if(!visualOnly&&index<0&&!b.hidden&&!b.planOnly&&!b.lift&&!b.part&&
       !outlet.front.displayOnly&&!outlet.planOnly&&
       !/^(garage|overhead|loading)$/i.test(
         outlet.doorType??outlet.listing?.door??b.doorType??'')){
      const {a,c,nx,nz,yaw}=outlet.front;
      if(outlet.eave-ground(a,c)-.56>=2.45){
        const shift=shopDoorOffset(outlet),depth=outlet.theme.estimated ? .622 : .69;
        (parent.userData.miniDoorways??=[]).push({x:a+nz*shift+nx*depth,z:c-nx*shift+nz*depth,normal:yaw});
      }
    }
    signs.push(outlet);
  }
  if(index<0&&!academic&&!b.townsend&&!b.rh&&!b.lafayette&&!outlets.length&&b.front&&b.name)signs.push(b);
  if(b.model&&!measured?.sides)continue;
  if(!b.townsend&&!b.lafayette&&!b.rh&&!simplePart&&!b.heritage?.wall&&!academic&&b.kind&&b.front)decorate(b,{ground,box,quad});
  if(temple)for(const r of b.ridges||[]){
    if(r.width>6)box(r.x,cap+r.rise*.29,r.z,r.width*.53,r.rise*.54,r.length*.72,r.yaw,'#b94936');
  }
  // Connect each measured roof perimeter sample down to a continuous facade.
  const post=b.part==='post'&&{foot:base+(b.colonnade?.floor||0),head:base+(b.colonnade?.lift||b.height)};
  const stone=!!b.colonnade||post||/granite|limestone|sandstone|masonry|^stone$/i.test(b.metadata?.['building:material']);
  let vertexIndex=0,segment=0;
  for(const ring of rim){
    const sign=winding(ring);
    const lengths=ring.map(([x,z],i)=>Math.hypot(x-ring[(i+1)%ring.length][0],z-ring[(i+1)%ring.length][1]));
    b.longest=Math.max(...lengths);
    b.entryEdge=ring===rim[0]&&!b.lift&&!outlets.length?(b.front?.i??lengths.indexOf(b.longest)):-1;
    const count=b.segments.slice(segment,segment+ring.length),end=vertexIndex+count.reduce((s,n)=>s+n,0),start=vertexIndex;
    segment+=ring.length;
    if(surveyed && !fitted){
      surveyed.eaves(start,end,point,sign*(ring===rim[0]?1:-1),tri,quad);

    }
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=lengths[i],yaw=-Math.atan2(v-z,u-x);
      if(!l){vertexIndex+=count[i];return}
      // McCone supplies the whole elevation, including the south threshold.
      // Consume even the split segments covered by the preceding bay run.
      if(academic?.haviland==='mccone'&&ring===rim[0]&&
         havilandArt(b,{i,ring,sign,ground,box,tri,quad,signs,parent,offset,
           doorOwner:offset&&!parent.userData.previewHall?city:null,
           store:offset&&!visualOnly&&(parent.userData.climb??=createStore())})){
        vertexIndex+=count[i];
        return;
      }
      if(cory&&ring===rim[0]&&(i===2||i===3)){
        for(let j=0;j<count[i];j++,vertexIndex++)cory.crown(point(vertexIndex),point(vertexIndex+1),quad);
        return;
      }
      const startFace=g.v.length/3;
      if(b.university&&ring===rim[0]&&i>=3&&i<=5){
        // These edges already supply the side returns and the closed threshold
        // to the collision store. Draw one shared entrance in place of the wall.
        if(i===4)universityPortal(b,parent,ground);
        vertexIndex+=count[i];
        return;
      }
      if(ob&&ring===rim[0]&&ob.owns(i)){
        // Retain every sample of the scanned upper elevation above the hall.
        for(let j=0;j<count[i];j++,vertexIndex++){
          const a=point(vertexIndex),v=point(vertexIndex+1===end?start:vertexIndex+1);
          quad(a,v,[v[0],ob.bottom,v[2]],[a[0],ob.bottom,a[2]],coat);
        }
        return;
      }
      const portal=original===court?.building&&i<2;
      const wallColour=surveyed?surveyed.colour(ring[i]):coat;
      let wall=Infinity;
      const spans=measured?.sides?.get(ring[i]);
      // A custom elevation supplies both the wall and its openings. Do not
      // emit the usual continuous wall or a second set of window decals.
      const elevationArt=ring===rim[0]?b.campusArt:b.campusArt?.innerRingArt;
      if(elevationArt?.drawElevation&&!portal&&!spans?.length&&count[i]===1&&
         elevationArt.drawElevation(b,{i,box,tri,quad,glassSheet,signs,x,z,u,v,l,base,top:point(vertexIndex)[1],parent,T,night:lighting.night,offset,store:offset&&!visualOnly?parent.userData.climb:null})){
        vertexIndex++;
        return;
      }
      if(spans?.length){
        vertexIndex+=count[i];
        const painted=spans.some(s=>s.painted);
        for(const e of spans){
          wall=Math.min(wall,e.y0,e.y1);
          if(e.painted)continue;
          const [a,c,d,f]=e;
          const topA=[a,e.y0,c],topB=[d,e.y1,f];
          const botA=[a,base-9,c],botB=[d,base-9,f];
          if(painted){
            // An isolated chart gap uses the ordinary panel sheet on
            // this span only. Do not place another skin over the chart.
            const sheet=g[b.design==='masonry'?'masonry':'glass'];
            const along=(m,n)=>((m-x)*(u-x)+(n-z)*(v-z))/(l*3*8);
            const s=along(a,c),t=along(d,f),ya=(e.y0-base)/28,yb=(e.y1-base)/28;
            sheet.v.push(...topA,...topB,...botB,...topA,...botB,...botA);
            (g.clearGlass??=[]).push(...topA,...topB,...botB,...topA,...botB,...botA);
            sheet.uv.push(s,ya,t,yb,t,-9/28,s,ya,t,-9/28,s,-9/28);
          }else walls.push([topA,topB,base-9,wallColour]);
        }
        if(painted)return;
      }else for(let j=0;j<count[i];j++,vertexIndex++){
        const a=point(vertexIndex),c=point(vertexIndex+1===end?start:vertexIndex+1);
        const bottom=portal?court.lintel:b.lift?base:base-9;
        if(academic?.spec?.[0]==='wheeler'&&ring===rim[0]&&wheelerShell(i,a,c,bottom,wallColour,
          // Keep the physical doorway cut, then subtract all panes through
          // the remaining strips, including those directly above the door.
          (l,r,foot,_,tint)=>walls.push([l,r,foot[1],tint]),ring,b.landing)){
          wall=Math.min(wall,a[1],c[1]);
          continue;
        }
        if(academic?.spec?.[0]==='bancroft'&&ring===rim[0]&&koretShell(i,a,c,bottom,wallColour,quad,ring,ground)){
          wall=Math.min(wall,a[1],c[1]);
          continue;
        }
        if(academic?.spec?.[0]==='moffitt'&&ring===rim[0]&&moffittShell(i,a,c,openings,ground)){
          walls.push([a,c,bottom,wallColour]);
          wall=Math.min(wall,a[1],c[1]);
          continue;
        }
        if(academic?.spec?.[0]==='eastAsian'&&ring===rim[0]&&starrShell(i,ring,a,c,bottom,wallColour,quad)){
          wall=Math.min(wall,a[1],c[1]);
          continue;
        }
        if(portal||post)(stone?stoneFace:quad)(a,c,[c[0],bottom,c[2]],[a[0],bottom,a[2]],wallColour,post);
        else if(measured?.pavilion){
          const path=measured.pavilion.wallPath(a,c);
          for(let n=1;n<path.length;n++)walls.push([path[n-1],path[n],bottom,wallColour,i===5||i===6]);
        }else walls.push([a,c,bottom,wallColour,southCuts&&ring===rim[0]&&(i===5||i===6)]);
        wall=Math.min(wall,a[1],c[1]);
      }
      if(!stone&&g.v.length/3>startFace)g.walls.push(startFace,g.v.length/3,finish);
      if(portal)court.jamb(ring,i,quad,wallColour,base-9);
      if(original===court?.building&&(portal||ring!==rim[0]))return;
      if(b.rh&&ring===rim[0]&&rhWall(b,{i,x,z,u,v,l,sign,base,wall,box,ground}))return;
      if(ring===rim[0]&&b.enclave?.i===i){
        enclaveWest(b,{wall:Math.min(eave,wall),ground,box,tri,quad,signs});
        return;
      }
      if(b.townsend?.i===i&&ring===rim[0]){
        townsendWall(b,{wall:Math.min(eave,wall),ground,box,quad,tri,light:LANTERN});
        return;
      }
      if(clinic&&ring===rim[0]&&(i===4||i===5))return;
      if(automaticDesign&&b.name==='McLaughlin Hall'&&
         mclaughlin(b,{ring,i,sign,ground,box,tri,signs,glazedBay,light:LANTERN}))return;
      const height=Math.min(eave,wall)-base;
      // Only retain low windows actually emitted by this facade. The
      // room is fitted later and may occupy only part of this street wall.
      const pane=(d,y,w,h,pair=false,rail=null,lit=false)=>{
        if(ring!==rim[0]||b.lift||b.model||b.profile||b.campusArt||b.authored||b.part||
           b.protected||b.detailTier<=2||b.styleInfo?.spec||y-h/2>base+4||w<.45||h<.5||
           (drawnPanes?.length||0)>=64)return;
        (drawnPanes??=[]).push({x:x+(u-x)*d/l,z:z+(v-z)*d/l,nx:sign*(v-z)/l,nz:sign*(x-u)/l,
          width:w,lo:y-h/2,hi:y+h/2,pair,rail,lit});
      };
      const at=(d,y,w,h,t,depth=.26)=>box(x+(u-x)*d/l,y,z+(v-z)*d/l,w,h,depth,yaw,t);
      if(automaticDesign&&creekEdge(b,ring,i,ground,box,quad))return;
      // Use Kyoto's paired sash, recessed glazing and two-piece eaves
      // in place of an estimated grid. Surveyed openings remain authoritative.
      if(generated&&!flank&&(!kpStock||outlets.some(o=>o.front.i===i))){
        const grade=d=>ground(x+(u-x)*d/l,z+(v-z)*d/l);
        const primary=ring===rim[0]&&i===b.entryEdge;
        // A partial prediction owns only the sides it actually drew.
        const reportDoor=ring===rim[0]?(d,w,h,y,glazedEntry)=>{
          if(w<.75||h<1.8)return;
          b.doors.push({x:x+(u-x)*d/l,z:z+(v-z)*d/l,normal:Math.atan2(sign*(v-z),sign*(x-u)),length:w,y,primary,glazedEntry});
        }:null;
        const inset=(d,y,w,h,depth)=>glazedBay(x+(u-x)*d/l,y,z+(v-z)*d/l,
          sign*(v-z)/l,sign*(x-u)/l,w,h,depth);
        if(generated.decorate(ring[i],at,grade,wall,l,primary,reportDoor,pane,inset)){
          parent.userData.modelApplied?.add(original);
          // Only mark a streamed building after a learned opening survived
          // clipping. Its owning group drops the mark when the tile retires.
          if(generated.field){
            (generated.renderedEdges??=new Set()).add(ring[i]);
            (parent.userData.fieldApplied??=new Map()).set(original,generated);
          }
          return;
        }
      }
      if(b.residence&&pref.design==='auto'&&!pref.tiles&&pref.pitch===100){
        dormWall(b,{i,x,z,u,v,l,base,wall,box,signs,ground,sign,compact:compactGraphics});
        return;
      }
      if(b.campusArt&&(!b.campusArt.streetEdges||b.campusArt.streetEdges.has(i))){
        b.campusArt.wall(b,{i,x,z,u,v,l,base,wall,ground,box,tri,quad,signs,openings,courtyard:ring!==rim[0],
          parent,offset,store:offset&&!visualOnly?parent.userData.climb:null,
          fixtureKit:b.campusArt.fixtures?{T,parent,night:lighting.night}:null});
        return;
      }
      if(simplePart){
        if(b.part)structuralWall(b,{x,z,u,v,l,sign:sign*(ring===rim[0]?1:-1),wall,base,box,coat,signs,entry:i===b.entryEdge});
        return;
      }
      if(b.lift&&height<2.7)return;
      b.edgeIndex=i;b.outerEdge=ring===rim[0];
      const jrStart=localPaint?.stationX!=null&&b.outerEdge&&l>4&&
        sign*(v-z)>.99*l&&Math.min(x,u)>localPaint.stationX-135?openings.length:-1;
      if(b.lafayette&&ring===rim[0]&&lafayetteWall(b,{x,z,u,v,l,sign,wall,base,box,quad,tri,ground,yaw,levels,coat}))return;
      if(b.east&&!outlets.some(o=>o.front.i===i)){
        hallWall(b,{x,z,u,v,l,sign,wall,base,box,ground,light:LANTERN,entry:i===b.entryEdge&&b.front?.entrance!=null});
        return;
      }
      if(b.heritage?.wall&&!outlets.some(o=>o.front.i===i)&&
         heritageWall(b,{x,z,u,v,l,sign,wall,base,levels,box,quad,tri,entry:i===b.entryEdge&&b.front?.entrance!=null,courtyard:ring!==rim[0],coat}))return;
      if(index<0&&(!b.lift||b.stepped)&&height<=32&&(!academic||academic.type==='apartments')&&
         !temple&&!shrine&&!civic&&!['court','hall','timber','limestone'].includes(b.design)&&!outlets.some(o=>o.front.i===i)&&
         streetfront(b,{x,z,u,v,l,sign,wall,base,levels,box,ground,yaw,glazedBay,glassSheet,returnPane:pane,light:LANTERN,sheet:g.frontage,coat,signs,localFrame:localPaint?.frame,localPaint})){
        if(!generated&&!reviewed&&!gallery&&!academic&&!b.lift&&!hasPlan(b))
          siamShades(b,geoCoords,x,z,u,v,l,sign,wall,base,yaw,box);
        if(jrStart>=0)stationBays(b,localPaint,openings,jrStart,x,z,u,v,l,yaw,wall,ground);
        return;
      }
      if(kpStock&&height>32&&!outlets.some(o=>o.front.i===i)){
        // Keep the ground entrance at pedestrian resolution, with a
        // single repeating panel sheet for the upper levels.
        const bottom=base+3.95,top=wall-.38;
        streetfront(b,{x,z,u,v,l,sign,wall:bottom,base,levels:1,box,ground,yaw,glazedBay,glassSheet,
          returnPane:pane,light:LANTERN,sheet:g.frontage,coat,signs,localFrame:kpStock.frame,localPaint:kpStock});
        const sheet=g.kp??={v:[],uv:[]},nx=sign*(v-z)/l,nz=sign*(x-u)/l;
        const pt=(t,y)=>[x+(u-x)*t+nx*.11,y,z+(v-z)*t+nz*.11];
        if(l>1.75){
          const a=pt(.01,bottom),p=pt(.99,bottom),q=pt(.99,top),d=pt(.01,top);
          const w=Math.max(1,Math.round(l/3.45))/8,h=Math.max(1,levels-1)/8;
          sheet.v.push(...a,...p,...q,...a,...q,...d);
          sheet.uv.push(0,0,w,0,w,h,0,0,w,h,0,h);
          glazedBay((x+u)/2,(top+bottom)/2,(z+v)/2,nx,nz,l*.98,top-bottom,.075);
        }
        at(l/2,wall-.18,l+.22,.34,kpStock.trim,.68);
        at(l/2,bottom,l+.12,.34,kpStock.trim,.71);
        return;
      }
      if(academic){
        if(academic.berkeley&&berkeleyWall(b,{i,ring,sign,ground,box,tri,signs,wall,southCuts,parent,offset,glazedBay,roof:measured,
          glassTriangle:(a,b,c)=>(g.clearGlass??=[]).push(...a,...b,...c)}))return;
        if(b.wellmanGianniniSurvey&&hallVisit?.wellmanGianniniFront(b,{valleyEntry,i,ring,sign,ground,box,tri,quad,signs,
          store:offset&&!visualOnly&&(parent.userData.climb??=createStore()),offset,parent,registerCampusArt,glassSheet:glass}))return;
        if(academic.giannini&&gianniniArt(b,{i,ring,sign,ground,box,tri,quad,signs,store:offset&&!visualOnly&&(parent.userData.climb??=createStore()),offset,parent,registerCampusArt}))return;
        if(academic.durant&&durantHall(b,{i,ring,sign,ground,openings,box,tri,quad,signs,store:offset&&!visualOnly&&(parent.userData.climb??=createStore()),offset,parent,registerCampusArt}))return;
        if(academic.philosophy&&philosophyArt(b,{i,ring,sign,ground,box,tri,quad,signs,store:offset&&!visualOnly&&(parent.userData.climb??=createStore()),offset,parent,registerCampusArt}))return;
        if(academic.anthony&&anthonyArt(b,{i,ring,sign,ground,box,tri,quad,signs,store:offset&&!visualOnly&&(parent.userData.climb??=createStore()),offset,parent,registerCampusArt}))return;
        if(academic.haviland&&havilandArt(b,{i,ring,sign,ground,box,tri,quad,signs,store:offset&&!visualOnly&&(parent.userData.climb??=createStore()),offset,parent,registerCampusArt}))return;
        if(academic.minor&&minorPilot(b,{i,ring,sign,ground,box,tri,quad,signs,store:offset&&!visualOnly&&(parent.userData.climb??=createStore()),offset,parent,registerCampusArt}))return;
        if(academic.north&&northGateHall(b,{i,ring,sign,ground,box,tri,quad,signs,store:offset&&!visualOnly&&(parent.userData.climb??=createStore()),offset}))return;
        if(academic.west&&westCampus(b,{valleyEntry,i,ring,sign,ground,box,tri,quad,signs,store:offset&&!visualOnly&&(parent.userData.climb??=createStore()),offset}))return;
        if(academic.spec&&campusFront(b,{i,ring,sign,ground,box,tri,quad,signs,glassSheet:glass,parent,lightWindows,
          contact:offset&&!visualOnly&&(academic.spec[0]==='eastAsian'||academic.spec[0]==='moffitt'||academic.spec[0]==='bancroft'||academic.spec[0]==='wheeler')?
            (x,z,w,d,yaw,lo,hi,sweepRadius)=>parent.userData.climb.add(climbBox(offset.x+x,offset.z+z,w/2,d/2,yaw,
              offset.y+lo,offset.y+hi,'smooth',{noGrip:true,sweepRadius})):null}))return;
        const groundAt=d=>ground(x+(u-x)*d/l,z+(v-z)*d/l);
        const shops=ring===rim[0]?outlets.filter(o=>o.front.i===i).map(({front:p})=>({
          d:Math.hypot(p.a-x,p.c-z),w:Math.min(3.7,p.l/2),y:ground(p.a,p.c)
        })):[];
        const scenic=scenicEdge(b,ring,i);
        const door=scenic||ring===rim[0]&&l>=4.5&&b.front?.i===i&&
          (academic.spec||academic.berkeley||b.front.entrance!=null)
          &&!shops.some(s=>Math.abs(s.d-l/2)<s.w+3);
        const plate=(y,width)=>{
          const nx=sign*(v-z)/l,nz=sign*(x-u)/l;
          const entry={x:(x+u)/2,z:(z+v)/2,primary:!academic.spec&&b.front?.i===i,normal:Math.atan2(nx,nz),length:l};
          // The generic academic facade draws a glass inset on each leaf.
          if(!scenic&&!academic.spec)entry.glazedEntry=true;
          if(scenic&&nx<-.95)Object.assign(entry,{id:'hewlett-scenic-r2',y,estimated:true,primary:true});
          b.doors.push(entry);
          if(scenic){
            scenicFinish(at,l,y,width);
            signs.push({name:'FLORA LAMSON HEWLETT LIBRARY',engraved:true,light:true,
              theme:{tint:'#19364e'},plaque:y+3.045,projection:.838,letterHeight:.32,
              front:{a:entry.x,c:entry.z,nx,nz,l:width-.14}});
            return;
          }
          // Map names do not establish physical signage.
        };
        const arch=(d,y,w,h,color)=>{
          const p=(a,t)=>{const k=(d+(w-.26+t)*Math.cos(a))/l;
            return [x+(u-x)*k+sign*(v-z)*.69/l,y+(h+t)*Math.sin(a),z+(v-z)*k+sign*(x-u)*.69/l]};
          for(let n=0;n<10;n++){
            const a=n*Math.PI/10,b=(n+1)*Math.PI/10;
            quad(p(a,0),p(a,.32),p(b,.32),p(b,0),n===4||n===5?'#fff0cb':color);
          }
        };
        const glaze=(d,y,w,h,entry)=>{
          glazedBay(x+(u-x)*d/l,y,z+(v-z)*d/l,sign*(v-z)/l,sign*(x-u)/l,w,h,entry?.605:.17);
        };
        facade(academic,{at,arch,pane,glaze,l,wall,wallTop:measured?.wallTop??wall,base,door,primary:b.front?.i===i,shops,groundAt,plate});
        return;
      }
      // Eaves, recessed shadow line and painted molding follow the measured ring.
      at(l/2,wall-.14,l+.45,.36,tile,.98);
      at(l/2,wall-.47,l+.33,.29,frame,.72);
      at(l/2,wall-.66,l+.28,.13,gold,.76);
      at(l/2,base+.28,l,.76,'#9a8191',.51);
      if(l>3){
        at(0,(base+wall)/2,.36,wall-base+.1,frame,.49);
        at(l,(base+wall)/2,.36,wall-base+.1,frame,.49);
      }
      if(height<2||l<1.4)return;
      if(b.profile){
        // A slender masonry structure has vertical piers instead of repeated floor bands.
        const split=b.profile[3],span=Math.max(1,wall-split);
        at(l/2,split,l+.8,.9,tile,1.3);
        at(l/2,split-.61,l+.65,.28,gold,1.15);
        at(l/2,split-1.25,l+.4,.94,trim,.71);
        at(l/2,split-2,l+.55,.44,frame,.88);
        at(l/2,wall-.95,l+.72,.23,gold,.95);
        at(l/2,base+5,l+.48,.55,tile,.96);
        at(l/2,base+5.35,l+.26,.16,gold,.88);
        if(l>5){
          for(const d of [l*.2,l*.8]){
            at(d,split-9,1.14,11,'#ad314a',.64);
            at(d,split-14.25,1.2,.29,gold,.69);
            at(d,split-6,.52,.9,LANTERN,.68);
          }
        }
        at(l/2,wall-.65,l+.5,.45,trim,.86);
        const bays=Math.max(1,Math.round(l/3.4));
        for(let j=0;j<bays;j++){
          const pos=l*(j+.5)/bays;
          at(pos,split+span*.5,l/bays*.69,span*.75,dark,.39);
          at(pos,split+span*.5,l/bays*.43,span*.66,'#516599',.44);
          at(pos,split+span*.42,.13,span*.52,gold,.52);
          at(pos,split+span*.72,.6,.72,LANTERN,.52);
          at(pos,(base+split)/2,Math.min(.46,l/bays*.25),(split-base)*.92,'#ebe3cd',.36);
        }
        return;
      }
      const cols=Math.max(1,Math.round(l/(office?office.bay:tall?2.7:3.55))),step=l/cols;
      // Broad fronts get a covered entrance. A repeatable bay module chooses
      // between buttresses, timber framing, ribbon windows and hanging flags.
      if((civic||shrine)&&l>9&&height>4){
        const count=Math.max(2,Math.floor(l/5));
        for(let n=0;n<count;n++){
          const pos=l*(n+.5)/count;
          at(pos,base+height/2,.53,height,temple?'#b64034':'#f3e6cb',.95);
          at(pos,wall-.94,.84,.43,gold,1.18);
        }
        at(l/2,wall-.46,l+.95,.56,tile,1.42);
      }
      const fronts=ring===rim[0]?outlets.filter(o=>o.front.i===i):[];
      const storeSide=fronts.length>0;
      const mapped=ring===rim[0]&&b.front?.i===i&&b.front.entrance!=null;
      // Keep the tower sheet above the first storey. Its base uses
      // the same street-facing doorway and pane record as low rises.
      const towerBase=index<0&&height>32&&!b.lift&&!b.part&&!b.model&&!b.authored&&!b.profile&&
        !b.campusArt&&!b.tiered&&!outlets.length&&(b.design==='glass'||b.design==='masonry');
      const lobbyDrawn=towerBase&&i===b.entryEdge&&streetfront(b,{x,z,u,v,l,sign,
        wall:base+3.95,base,levels:1,box,ground,yaw,glazedBay,glassSheet,light:LANTERN,sheet:g.frontage,coat,signs,localPaint});
      const entry=mapped&&!lobbyDrawn&&!b.lift&&!storeSide&&height>3&&l>=3.2;
      if(entry){
        const nx=sign*(v-z)/l,nz=sign*(x-u)/l;
        const glazedEntry=!b.model&&!b.authored&&!b.protected&&!b.campusArt&&!b.part&&
          (/^(glass|glazed|sliding)$/i.test(b.doorType)||(!b.doorType||b.doorType==='unknown')&&
           (b.design==='glass'||b.kind==='office'||b.kind==='retail'));
        const d=b.front.entrance,px=x+(u-x)*d/l,pz=z+(v-z)*d/l,y=ground(px,pz);
        b.doors.push({x:px,z:pz,normal:Math.atan2(nx,nz),length:l,glazedEntry,primary:true,stockSill:y});
        if(glazedEntry)for(const t of [-.63,.63])
          glazedBay(px+nz*t,y+1.76,pz-nx*t,nx,nz,1.06,1.65,.59);
        if(glazedEntry){
          for(const s of [-1,1])at(d+s*1.67,y+1.84,1.01,3.8,frame,.94);
          at(d,y+.44,2.32,.99,dark,1.05);
          at(d,y+3.16,2.32,1.15,dark,1.05);
        }else{
          at(d,y+1.84,4.35,3.8,frame,.94);
          at(d,y+1.68,3.3,3.46,dark,1.05);
        }
        at(d,y+1.7,.13,3.35,gold,1.17);
      }
      if((b.design==='glass'||b.design==='masonry')&&height>9){
        const sheet=g[b.design],nx=sign*(v-z)/l,nz=sign*(x-u)/l;
        const pt=(t,y)=>[x+(u-x)*t+nx*.11,y,z+(v-z)*t+nz*.11];
        const bottom=base+3.95,top=wall-.82;
        const a=pt(.01,bottom),b0=pt(.99,bottom),c=pt(.99,top),d=pt(.01,top);
        const towerSkin=stockStyle&&look.towerSkin;
        const w=(towerSkin?Math.max(1,Math.round(l/1.75)):cols)/8,h=Math.max(1,levels-1)/8;
        // One cut for the full bank of windows. The frame texture masks
        // only the mullions and spandrels, regardless of storey count.
        if(top>bottom){
          sheet.v.push(...a,...b0,...c,...a,...c,...d);
          sheet.uv.push(0,0,w,0,w,h,0,0,w,h,0,h);
          glazedBay((x+u)/2,(top+bottom)/2,(z+v)/2,nx,nz,l*.98,top-bottom,.075);
        }
        at(l/2,bottom,l+.38,.39,trim,.87);
        const rhythm=stockStyle?.facade;
        const stride=rhythm==='vertical'?2:rhythm==='ribbon'?5:office?office.fins:3;
        if(l>6)for(let j=0;j<=cols;j+=stride)
          at(l*j/cols,(bottom+top)/2,office&&stride===2?.16:.27,top-bottom,frame,office&&stride===4?.74:.46);
        if((rhythm==='ribbon'||rhythm==='balcony')&&levels>2&&l>3&&top>bottom){
          const spacing=(top-bottom)/(levels-1);
          const step=Math.max(rhythm==='balcony'?1:2,Math.ceil((levels-1)/12));
          for(let j=step;j<levels-1;j+=step)
            at(l/2,bottom+j*spacing,l+.06,.18,coat,rhythm==='balcony'?.88:.54);
        }else if(office&&office.band&&l>3){
          const pitch=(top-bottom)/(levels-1);
          for(let j=office.band;j<levels-1;j+=office.band)
            at(l/2,bottom+j*pitch,l+.08,.19,office.band===6?frame:trim,.68);
        }
        if(!lobbyDrawn&&!storeSide&&!entry){
          glazedBay((x+u)/2,base+2,(z+v)/2,nx,nz,l*.87,2.8,.17);
          for(let j=1;j<cols;j++)at(l*(.065+.87*j/cols),base+2,.085,2.8,frame,.38);
          pane(l/2,base+2,l*.87,2.8);
        }
        return;
      }
      if(['court','hall','timber'].includes(b.design)&&l>4){
        at(l/2,wall-.62,l+.6,.18,frame,1.27);
        for(const side of [.08,.92]){
          at(l*side,base+height*.5,.28,height,frame,.64);
          at(l*side,wall-.87,.65,.4,b.design==='hall'?gold:frame,.88);
        }
      }
      if(b.design==='limestone'&&l>4){
        at(l/2,wall-1.11,l+.36,1.85,tile,.56);
        for(const floor of new Set([1,levels-1])){
          const y=base+rise*floor/levels;
          at(l/2,y,l+.18,.16,trim,1.16);
          at(l/2,y+.78,l,.075,localPaint?.iron||dark,1.09);
          for(let d=.4;d<l;d+=.88)at(d,y+.4,.05,.8,localPaint?.iron||dark,1.08);
        }
      }
      if(b.design==='brick'&&l>5){
        at(l/2,wall-.23,l+.55,.32,'#e1bb94',1.25);
        for(let level=1;level<levels;level++){
          const h=base+level*rise/levels;
          at(l*.42,h,3.2,.13,dark,1.85);
          at(l*.42,h+.88,3.2,.09,dark,1.85);
          for(let k=0;k<7;k++)at(l*.42-1.5+k*.5,h+.44,.065,.9,dark,1.84);
        }
      }
      if(!home&&!tall && l>5)for(let k=1;k<cols;k+=guild?1:2){
        at(step*k,base+height/2,.18,height,frame,.43);
      }
      const sill=entry?b.doors.at(-1)?.stockSill:undefined;
      const aligned=Number.isFinite(sill)&&roomPitch(sill,eave,levels);
      const storey=aligned||rise/levels;
      const halfPane=Math.min(1.09,storey*.32);
      for(let j=0;j<levels;j++){
        const y=(aligned?sill:base)+(j+.53)*storey;
        if(y+halfPane+.16>wall)break;

        if(j>0){
          at(l/2,y-1.72,l+.12,tall?.53:.24,tall?frame:localPaint?.iron?coat:wood,.43);
          if(guild||tall)at(l/2,y-1.47,l+.23,.13,trim,.57);
        }
        for(let k=0;k<cols;k++){
          const pos=step*(k+.5),w=Math.min(step*(tall?.76:.53),2.6);
          if(!j&&fronts.some(({front:f})=>Math.abs(pos-Math.hypot(f.a-x,f.c-z))<Math.min(3.7,f.l*.5)+w*.5))continue;
          if(entry&&!j&&Math.abs(pos-b.front.entrance)<2.2+w/2)continue;
          if(rand()>=.18)rand(); // Preserve the existing layout seed.
          const span=(w+.24)*114/128,h=halfPane*228/128;
          if(!j)pane(pos,y,span,h,true,y+halfPane*36/128);
          glazedBay(x+(u-x)*pos/l,y,z+(v-z)*pos/l,sign*(v-z)/l,sign*(x-u)/l,span,h,.177);
          at(pos,y,.065,h,localPaint?.iron?frame:dark,.38);
          at(pos,y+halfPane*36/128,span,.065,localPaint?.iron?frame:dark,.38);
          if(!tall){
            at(pos,y-halfPane+.01,w+.48,.21,trim,.67);
            at(pos,y+halfPane+.03,w+.53,.24,tile,.81);
            if(!home&&j===1 && k%4===1 && l>8){
              at(pos,y-1.19,w+.36,.46,wood,.92);
              at(pos,y-.91,w+.32,.32,'#6a983f',.85);
            }
          }
        }
      }
    });
  }
  registerPanes(b,g.panes,paneStart,ground);
  if(havilandWest){
    const door=b.doors.find(d=>d.entranceId==='cal-haviland-west');
    if(door)openings.push({x:door.x,z:door.z,nx:Math.sin(door.normal),nz:Math.cos(door.normal),
      w:2.34,lo:door.havilandSill,hi:door.havilandSill+2.78});
  }
  openPanes(g,paneStart,trimStart,boxStart,walls,glazedBay);
  if(southCuts&&openings.length){
    const entry=b.doors.find(d=>d.id==='cal-hmmb-south');
    if(entry?.glazing){
      const nx=Math.sin(entry.normal),nz=Math.cos(entry.normal);
      // Project the surveyed openings into the same west/north frame
      // used for the room plans. The lobby arches have their own cuts.
      entry.glazing.wings=openings.map(p=>{
        const dx=p.x-entry.x,dz=p.z-entry.z;
        const x=nx*dz-nz*dx,z=-nx*dx-nz*dz;
        const front=Math.abs(p.nx*nx+p.nz*nz)>.98;
        const center=front?x:z;
        return {front,x,z,l:center-p.w/2,r:center+p.w/2,lo:p.lo-entry.y,hi:p.hi-entry.y};
      }).sort((a,b)=>a.lo-b.lo);
    }
  }
  if(!visualOnly&&b.doors.length===1&&Number.isFinite(b.doors[0].stockSill)){
    const door=b.doors[0];
    door.frontWindows=frontWindows(door,openings);
  }
  // Estimated window counters at 1804 and 1814 Euclid. Keep a clear
  // central aisle and leave the shared shell and collision surfaces intact.
  if(Math.hypot(b.x+243.1,b.z+416.6)<1)for(const shop of outlets){
    const market=shop.name==='The Campus Store';
    if(!market&&shop.listing?.node!==318886226)continue;
    const {a,c,nx,nz,l,yaw}=shop.front,y=ground(a,c);
    const width=Math.min(l-.6,7.4),span=width/2-.96;
    if(span<1||shop.eave-y<3.6)continue;
    const piece=(u,v,d,w,h,t,color)=>box(a+nz*u+nx*d,y+v,c-nx*u+nz*d,w,h,t,yaw,color);
    const colors=market?['#b35d41','#daa451','#65967e','#eee1af']:['#f1dfae','#c78443','#e5b864'];
    piece(0,.04,-1.25,width,.13,3.5,'#9e8068');
    for(const side of [-1,1]){
      const center=side*(.81+span/2);
      piece(center,1.52,-.67,span,2.94,.22,market?'#334953':'#755447');
      piece(center,.63,-.09,span,.87,1,market?'#435765':'#885038');
      for(let j=0;j<(market?3:1);j++){
        const v=1.1+j*.49;
        piece(center,v,-.08,span,.09,1,'#eac48e');
        for(let i=0;i<5;i++){
          const h=market?.24+.07*((i+j)%3):.18;
          piece(center+(i-2)*span*.19,v+.05+h/2,.09,span*.15,h,.3,colors[(i+j)%colors.length]);
        }
      }
      if(!market)piece(center,2.14,-.48,span*.8,.73,.1,'#23443a');
    }
  }
  if(index<0&&pref.design==='auto'&&!pref.tiles&&pref.pitch===100&&
     !surveyed&&!reviewed&&!simplePart&&!gallery&&!academic&&!temple&&!shrine&&!civic&&
     !outlets.length&&b.unknown&&b.size<=210&&b.size>=48)
    chuoBays935(b,openings,eave);
  for(const [a,c,bottom,tint,south] of walls){
    const start=g.v.length/3;
    const emit=(p,q,r,s)=>(stone?stoneFace:quad)(p,q,r,s,tint);
    if(south&&southCuts.length){
      const dx=c[0]-a[0],dz=c[2]-a[2],len=Math.hypot(dx,dz);
      if(len<.001)continue;
      const nx=dz/len,nz=-dx/len;
      const cuts=southCuts.map(({center,tx,tz,w,lo,hi})=>{
        const scale=(dx*tx+dz*tz)/len;
        const t=((center[0]-a[0])*tx+(center[2]-a[2])*tz)/scale;
        return {x:a[0]+dx*t/len,z:a[2]+dz*t/len,nx,nz,w:w/Math.abs(scale),lo,hi};
      });
      wallWithGlass(a,c,bottom,cuts,emit);
    }else if(openings.length)wallWithGlass(a,c,bottom,openings,emit);
    else emit(a,c,[c[0],bottom,c[2]],[a[0],bottom,a[2]]);
    if(!stone)g.walls.push(start,g.v.length/3,finish);
  }
  // Record only the selected material branches after higher priority
  // survey, authored and regional overrides. Do not mutate source tiers.
  if(captureCoverage&&index<0&&!visualOnly){
    const wallGrade=walls.length&&!surveyed&&!b.colour&&!b.east?.wall&&!regional?.wall&&
      look.coat&&(look.wallTier===3||look.wallTier===4)?look.wallTier:0;
    const photo=b.roofPhoto?.roofEvidence,hardware=b.roofEvidence;
    let roofGrade=0;
    if(emittedTile&&!surveyed&&!pref.tiles&&!b.tile){
      if(b.roofPhoto?.tile){
        if(photo?.coverageTier===2&&photo.scope==='roof colour'&&photo.samples>0&&
           photo.provider&&photo.sourceIds?.length)roofGrade=2;
      }else if(!b.part&&!b.heritage?.tile&&!b.east?.roof&&!houseRoof&&!regional?.tile&&
          (look.tile||look.roofPattern)&&(look.roofTier===3||look.roofTier===4))
        roofGrade=look.roofTier;
    }
    const hardwareGrade=emittedFitting&&hardware?.coverageTier===2&&hardware.scope==='roof fittings'&&
      hardware.provider&&hardware.sourceIds?.length&&hardware.samples>0?2:plant?.coverageTier===3?3:0;
    recordFootprint(parent,b,wallGrade,roofGrade,hardwareGrade);
  }
  if(drawnPanes){
    for(const door of b.doors){
      if(door.id||!Number.isFinite(door.normal))continue;
      door.returnPanes=drawnPanes;
      if(door.streetPanes)continue;
      const nx=Math.sin(door.normal),nz=Math.cos(door.normal);
      for(const p of drawnPanes){
        const dx=p.x-door.x,dz=p.z-door.z,v=dz*nx-dx*nz;
        if(p.nx*nx+p.nz*nz<.9999||Math.abs(dx*nx+dz*nz)>.04||
           Math.abs(v)-p.width/2<1.55||Math.abs(v)+p.width/2>7)continue;
        const list=door.streetPanes??=[];
        list.push({...p,id:list.length,v});
      }
    }
    // Keep perpendicular bays for corner tenants. Reuse the small list
    // across the block, without storing another building or geometry.
    if(outlets.length)for(const outlet of outlets)outlet.returnPanes=drawnPanes;
  }
}
if(visualOnly)return;
paintWalls(parent,batches);
batches.clear();
if(signs.length)shopSigns(parent,signs,ground);
roofs.flush(parent);
}
const entries=list.filter(b=>b.name&&b.front).map(b=>b.front);
// Backless wood bench east of the Campanile. © OpenStreetMap contributors,
// ODbL 1.0 https://www.openstreetmap.org/node/9555501351 (v2, direction 254°).
// Campus starts skip the streamed furniture query. Use the same kit, seat
// and collision as streetFurniture.js and reserve this spot in both passes.
const [seatX,seatZ]=frame.position(37.8721957,-122.2575197);
const seatYaw=Math.PI-254*Math.PI/180;
const seatY=surface(seatX,seatZ);
const eastSeat=[-.86,0,.86].every(d=>
  Math.abs(surface(seatX+d*Math.cos(seatYaw),seatZ-d*Math.sin(seatYaw))-seatY)<.14);
if(eastSeat)roofs.put('bench',seatX,seatY+.04,seatZ,seatYaw,.62,.9,.86,'#875637');
const overlapsEastSeat=(x,z,r)=>eastSeat&&frame.home&&(x-seatX)**2+(z-seatZ)**2<r*r;
// Furnish the sides of wide landings. Leave the central approach open.
function forecourts(fronts,neighbors,roads,fits){
for(const {a,c,nx,nz,l,yaw} of fronts){
  if(l<14)continue;
  g=group(a,c);
  if(roads){
    // Stop the apron at the curb, even on a narrow street.
    let depth=8;
    for(const [x,z,,,w] of roads){
      const f=(x-a)*nx+(z-c)*nz;
      if(f>0&&Math.abs((x-a)*nz-(z-c)*nx)<Math.min(10,l*.4)+w/2)depth=Math.min(depth,f-w/2-1);
    }
    if(depth<2.5)continue;
    const point=(u,v)=>{
      const x=a+nx*v+nz*u,z=c+nz*v-nx*u;
      return [x,ground(x,z)+.044,z];
    };
    const half=Math.min(10,l*.4);
    for(let i=0;i<4;i++){
      const u=half*(i/2-1),v=u+half/2;
      pave([point(u,0),point(v,0),point(v,depth),point(u,depth)],.044,i%2?'#aa9e94':'#b5a89c',ground,tri);
    }
    if(depth<6)continue;
  }
  for(const side of [-1,1]){
    const w=side*Math.min(l*.32,8),x=a+nx*3.1+nz*w,z=c+nz*3.1-nx*w;
    const y=ground(x,z);
    if(Math.abs(y-ground(a,c))>.95||neighbors.some(b=>inside(x,z,b.rim[0])))continue;
    if(!overlapsEastSeat(x,z,2.4))roofs.put('bench',x,y+.04,z,yaw,1,1,1,'#88523e');
    const u=x+nx*2.3,v=z+nz*2.3,h=ground(u,v);
    if(!fits(u,v,1.64))continue;
    box(u,h+.24,v,1.36,.52,1.36,yaw,'#af9278');
    box(u,h+.51,v,1.53,.15,1.53,yaw,'#d5bc93');
    roofs.put('bush_flowers',u,h+.47,v,yaw,.95,.88,.95,'#78984b');
  }
}
}
const edgeShells=edgeHalls(survey,list,ground,footprint);
// Keep the original style and rebuild indices aligned with the survey.
const campusFootprints=surfaceHalls.concat(edgeShells);
const clearOfSurvey=treeClearance(campusFootprints,inside);
const treeFits=(x,z,r=0)=>!lowerSproulBuilding(x,z,r)&&clearOfSurvey(x,z,r);
forecourts(surfaceHalls.filter(b=>b.name&&b.front&&!b.styleInfo?.spec).map(b=>b.front),surfaceHalls,null,treeFits);
const entranceSigns=[];
lighting.survey(campusFootprints);
// These calls build only the outdoor approaches. Their LANTERN argument
// marks the actual pedestal lenses, separate from facade window proxies.
function approachBox(x,y,z,w,h,d,yaw,t,role){
  if(t===LANTERN)lighting.lantern(x,z);
  box(x,y,z,w,h,d,yaw,t,role);
}
const entranceGround=entranceSteps(list,ground,city,offset,(x,z)=>{g=group(x,z)},approachBox,quad,LANTERN,entranceSigns,compactGraphics);
const clinicHost=offset&&list.find(b=>b.name==='Minor Hall Addition'&&b.x===237.8&&b.z===70.8);
if(clinicHost){
  city.userData.climb??=createStore();
  clinicFront(city,clinicHost,ground,offset,gladeDoor);
}
const doeHost=list.find(b=>b.entry?.id==='cal-doe-main');
if(doeHost){
  const {entry,landing}=doeHost;
  gladeDoor(city,entry,landing,offset);
  const nx=Math.sin(entry.normal),nz=Math.cos(entry.normal);
  const panel=doeAthena(city);
  panel.rotation.y=entry.normal;
  panel.position.set(entry.x+.22*nx,landing+3.43,entry.z+.22*nz);
  registerCampusArt(panel,panel.name,[[entry.x+.32*nx,entry.z+.32*nz,1.18,landing]]);
}
const southHost=list.find(b=>b.name==='South Hall'&&b.entry?.id==='cal-south-main'&&
  b.rim.length===1&&b.rim[0].length===12&&b.x===-61.6&&b.z===79.8);
if(southHost){
  gladeDoor(city,southHost.entry,southHost.landing,offset);
  southHall(city,southHost,offset);
}
const engineeringHost=list.find(b=>b.entry?.id==='cal-mclaughlin-main');
if(engineeringHost)gladeDoor(city,engineeringHost.entry,engineeringHost.landing,offset);
shopSigns(city,entranceSigns,ground);
for(const [width,path] of data.paths)if(!width){
  for(let i=1;i<path.length;i++){
    const [a,c]=path[i-1],[u,v]=path[i],l=Math.hypot(u-a,v-c);
    if(l<.2||l>370)continue;
    for(let k=0;k<l;k+=4.3){
      const seed=Math.abs(Math.sin(a*3+c+k*1.6)),s=seed>.5?2.05:-2.05;
      const x=a+((u-a)*k+(v-c)*s)/l,z=c+((v-c)*k-(u-a)*s)/l;
      // Strawberry Creek continues through Grinnell beyond the fixed DEM.
      // Never bake rocks or climb surfaces there before streamed grade arrives.
      if(!insideCreekSurvey(x,z))continue;
      if(lanesNear(x,z,widest*.5+1.7).some(([p,q,,,w])=>(p-x)**2+(q-z)**2<(w*.5+1.7)**2))continue;
      g=group(x,z);boulder(city,x,z,ground(x,z)-.12,false,seed*.62);
    }
  }
}
// Clear plantings from the full width of custom approaches, including the lower apron.
const onSteps=(x,z)=>eastAsianSurface(x,z,entranceGround(x,z,-1000,false))>-999;
const beforeEdgeSeed=seed;
buildings(edgeShells,city);
seed=beforeEdgeSeed;
// Map records share the rendered rings and registered approach. Keep the
// shells out of the indexed survey and never register a second collider.
const edgeEntries=[],edgeOutlines=[];
// The café uses the same footprint and north door on both maps.
if(offset)city.userData.jacobsHall=jacobsHall(city,offset,city.userData.climb??=createStore(),edgeEntries,edgeOutlines,points,ground);
if(offset)city.userData.kashCafe=kashCafe(city,offset,city.userData.climb??=createStore(),edgeEntries,edgeOutlines,points);
for(const h of edgeShells){
  const outline={name:h.name,x:h.x,z:h.z,rim:h.rim};
  edgeOutlines.push(outline);
  const d=h.doors.find(p=>p.primary);
  if(!d)continue;
  outline.entry={...d,id:'campus-edge-'+h.campusArt.id,
    approach:10,pitch:-.16,evidence:'modeled facade'};
  edgeEntries.push([h.name,d.x,d.z,outline.entry]);
  // The door itself is on the wall. Find clear ground outside the sill
  // for map arrivals, including recesses next to another building.
  for(const dist of [3,2,1.2,4.5]){
    const x=d.x+dist*Math.sin(d.normal),z=d.z+dist*Math.cos(d.normal);
    if(!clearOfSurvey(x,z,.48))continue;
    const pin=points.find(p=>p[0]===h.name);
    if(!pin)points.push([h.name,x,z]);
    else if(inside(pin[1],pin[2],h.rim[0])){pin[1]=x;pin[2]=z}
    break;
  }
}
greekTheatre({survey,list,ground,group:(x,z)=>{g=group(x,z)},box,quad,offset,
 store:offset&&(city.userData.climb??=createStore()),solid:climbBox,points});
const trees=addNorthside({city,ground,offset,store:offset&&(city.userData.climb??=createStore()),box,group:(x,z)=>{g=group(x,z)},points,trees:data.trees,survey});
for(let i=trees.length-1;i>=0;i--){
  const [x,z]=trees[i];
  if(jacobsClear(x,z)||edgeShells.some(h=>Math.abs(x-h.x)<=h.radius&&Math.abs(z-h.z)<=h.radius&&inside(x,z,h.rim[0])))trees.splice(i,1);
}
if(court){
  g=group(court.building.x,court.building.z);
  court.draw(city,box,LANTERN,offset,city.userData.climb);
}
const garden={...data,trees,entries,treeFits,surveyTrees:survey.trees,onSteps,edgeGrassHalls:edgeShells};
// Connect the west portal to the mapped path by Hearst Field Annex.
const gym=list.find(h=>h.styleInfo?.berkeley?.slot===4);
if(gym?.arrivalDoor){
  const {arrivalDoor:west,gymEast:east}=gym;
  garden.paths=[...data.paths,[4.3,[[west.x,west.z],[26.52,290.1]]]];
  if(east)garden.paths.push([3.1,[[east.x,east.z],[134.5,249.7]]]);
}
// Scenic Avenue arrival. Project the existing doorway to the mapped
// street, keeping the ornamental planting clear of its pedestrian link.
if(list.some(scenicHost))garden.paths=[...garden.paths,[3.6,[[-377.7,-383.2],[-392.2,-381]]]];
const slacklines=esplanade(city,garden,surface,offset);
  // Keep the indoor work at the recorded south wall, with the interaction
  // on the public approach. There is no painting on the exterior facade.
  const heynsPoint=points.find(([name])=>name==='Washington Rallying the Troops at Monmouth');
  if(heynsPoint){
    const [,x,z]=heynsPoint;
    const landing=list.find(b=>b.entry?.id==='cal-doe-main')?.landing;
    const center=Number.isFinite(landing)?landing+11.48:surface(x,z)+8.6;
    const room=new T.Group();
    room.name='Doe · Heyns Reading Room';
    room.userData.indoorArtwork=true;
    room.position.set(x,center,z);
    room.rotation.y=Math.PI+.285;
    city.add(room);
    let loading=false,retryAt=0;
    room.userData.prepareArtwork=()=>{
      if(!loading&&performance.now()>=retryAt){
        loading=true;
        import('./monmouth.js').then(({monmouthFigure})=>{
          if(room.parent)monmouthFigure(room,false);
        }).catch(error=>{
          // The prompt checks proximity every 150 ms. A retired Dev version
          // cannot recover by importing the same missing module on each check.
          loading=false;
          const dev=document.getElementById('dev-version');
          retryAt=dev?Infinity:performance.now()+30000;
          console.warn('Heyns Reading Room',error);
          if(dev)window.dispatchEvent(new Event('world:missing-scenery'));
        });
      }
      return room.children.length>0;
    };
    registerCampusArt(room,'berkeley-monmouth',[[x,z,.01,center]]);
  }
const halfColors=compactGraphics&&gl.capabilities.isWebGL2;
const m=pavementMaterial(T,halfColors);
const towerGround=campanileSteps(city,ground,offset,garden,m);
const gladeSill=doeHost?.entry.gladePair;
const mcconeHost=list.find(b=>b.styleInfo?.haviland==='mccone');
function mcconeWalk(x,z){
  if(!mcconeHost||Math.abs(x+155.2)>11||Math.abs(z+192.7)>6)return;
  return (mcconeHost.interiorDoors??mcconeHost.doors)?.find(d=>d.entranceId==='cal-mccone-south')?.walk(x,z);
}
// A mounted cutout can have a lower physical surface than the landscape
// used to place its rim. Retire its support with the same streamed group.
const insetSurfaces=new Set();
function mountInset(group,sample){
  const mount=()=>insetSurfaces.add(sample);
  group.addEventListener('added',mount);
  group.addEventListener('removed',()=>insetSurfaces.delete(sample));
  if(group.parent)mount();
}
let streetContact;
function walkingGround(x,z,treads=false){
  if(insetSurfaces.size)for(const sample of insetSurfaces){
    const y=sample(x,z);
    if(y!==undefined)return y;
  }
  const authored=california?.walk(x,z)??mcconeWalk(x,z);
  if(authored!=null)return authored;
  const grade=campusGrade(x,z,treads);
  if(!streetContact||roads?.belowSurface)return grade;
  const deck=streetContact(x,z);
  // Keep authored thresholds intact. Street excavation is signed.
  if(deck<grade&&Math.abs(grade-ground(x,z))>.025)return grade;
  return Math.abs(deck-grade)<.38?deck:grade;
}
const campusGrade=(x,z,treads)=>frame.home&&city.userData.gymPools?.(x,z)?city.userData.gymPools(x,z).y:
  gladeSill&&gladeSill.passage(x,z)?doeHost.landing:
  clinicHost?.entry?.gladePair?.passage(x,z)?clinicHost.landing:
  southHost?.entry.gladePair?.passage(x,z)?southHost.landing:
  engineeringHost?.entry.gladePair?.passage(x,z)?engineeringHost.landing:
  eastAsianSurface(x,z,roads?.campusWalk?.(x,z)??entranceGround(x,z,towerGround(x,z,treads),treads),treads);
const palms=palmBuilder();
const drawGround=await landscape(city,garden,surface,roofs,rand,offset,()=>({roads,outer}),lighting);
// The textured walls, roofs and large architectural shapes stay in the skyline.
// Cull fine trim as a block once even its nearest edge is distant.
const fineTrim=new Set();
let trimX=Infinity,trimY=Infinity,trimZ=Infinity;
let viewX=gladeStart.x,viewZ=gladeStart.z,viewHeight=0,resumeBuildings;
const authored=new Map(),dirtyHalls=new Map();
// Keep each custom hall's original contacts and entry points. Only its
// private visuals (including sign atlases) are replaced, one per free frame.
function mountHall(b){
  const start=architecture.children.length;
  const used=captureDraws(preview,false,()=>{buildings([b],architecture);bake(architecture)});
  authored.set(b,{used,meshes:architecture.children.slice(start)});
  if(affected(used,preview.drawings))dirtyHalls.set(b,preview.artId);
}
function redrawHall(){
  let b,nearest=Infinity;
  for(const hall of dirtyHalls.keys()){
    const distance=(hall.x-viewX)**2+(hall.z-viewZ)**2;
    if(distance<nearest){b=hall;nearest=distance}
  }
  const id=dirtyHalls.get(b);
  dirtyHalls.delete(b);
  const old=authored.get(b),stage=new T.Group();
  stage.userData.previewHall=true;
  function release(meshes){
    for(const mesh of meshes){
      mesh.removeFromParent();
      if(mesh.isInstancedMesh)mesh.dispose();
      else mesh.geometry?.dispose();
    }
  }
  try{
    const used=captureDraws(preview,true,()=>{buildings([b],stage);bake(stage)});
    const bounds=new T.Box3().setFromObject(stage);
    if(bounds.isEmpty()||!Number.isFinite(bounds.min.lengthSq()+bounds.max.lengthSq()))
      throw Error('Invalid hall geometry');
    const meshes=stage.children.slice();
    architecture.add(...meshes);
    authored.set(b,{used,meshes});
    release(old.meshes);
    swapped(preview,'hall',b.name,old.meshes[0]?.uuid,meshes[0].uuid,id,meshes);
    gl.shadowMap.needsUpdate=true;
  }catch(error){
    release(stage.children.slice());
    preview.partFailed=true;
    console.warn('[preview] Keeping hall',b.name,error);
  }finally{bins.clear();g=null;roofs.discard()}
}
function showGround(camera,walking,altitude=0,playerX,playerZ,titleMeter){
  const t0=titleMeter?performance.now():0;
  const {x,y,z}=camera.position;
  let built=false;
  if(walking){
    viewX=x;viewZ=z;viewHeight=altitude;
    // Do not stack multiple scenery builds on the same frame.
    built=roads.builtThisFrame;
    if(!built&&dirtyHalls.size&&frame.home&&!document.hidden){redrawHall();built=true}
    if(!built&&resumeBuildings&&frame.home)built=resumeBuildings();
    // Defer optional visual replacements until the renderer has recovered.
    if(live?.tick(!built && !document.hidden,frame.home,busyFrames(),playerX??viewX,playerZ??viewZ)){
      gl.shadowMap.needsUpdate=true;built=true;
    }
  }
  const t1=titleMeter?performance.now():0;
  if(titleMeter)titleMeter.titleFacades+=t1-t0;
  if(walking&&((x-trimX)**2+(y-trimY)**2+(z-trimZ)**2>16)){
    trimX=x;trimY=y;trimZ=z;
    for(const mesh of fineTrim){
      const {center,radius}=mesh.boundingSphere;
      const full=mesh.instanceMatrix.count;
      const near=(center.x-x)**2+(center.y-y)**2+(center.z-z)**2<(radius+(mesh.count===full?107:95))**2;
      mesh.count=near?full:mesh.userData.paneCount;
      mesh.visible=mesh.count>0;
    }
  }
  drawStreets.surfaceVisible?.(!roads.belowSurface);
  drawGround(camera,walking,altitude,built);
  palms.follow(camera.position);
  garden.followPlanes?.(camera.position);
  if(titleMeter)titleMeter.titleGround+=performance.now()-t1;
}

const paint=trimPaint(lighting);
// Restrict the additional receiver to outdoor campus furniture and stairs.
// Building and interior batches retain their independent materials.
const approachPaint=offset?lighting.receive(trimPaint(lighting)):paint;
const facadeGlass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
const panels={glass:towerPaint(false),masonry:towerPaint(true)};
const decks=officeMaterial(lighting.night);
const cube=new T.BoxGeometry();
// These static batches contain independent triangles. Write the shared face
// normal directly to normalized shorts, avoiding temporary float normals.
// Keep positions, UVs, instances and the collision model at full precision.
const ab=new T.Vector3(),cb=new T.Vector3(),middle=new T.Vector3();
function finishFaces(geo){
  if(!compactGraphics){geo.computeVertexNormals();return}
  const p=geo.attributes.position.array,n=new Int16Array(p.length);
  for(let i=0;i<p.length;i+=9){
    middle.fromArray(p,i+3);
    ab.fromArray(p,i).sub(middle);
    cb.fromArray(p,i+6).sub(middle).cross(ab).normalize();
    n[i]=n[i+3]=n[i+6]=Math.round(cb.x*32767);
    n[i+1]=n[i+4]=n[i+7]=Math.round(cb.y*32767);
    n[i+2]=n[i+5]=n[i+8]=Math.round(cb.z*32767);
  }
  geo.setAttribute('normal',new T.BufferAttribute(n,3,true));
}
function faceColors(values){
  if(!halfColors)return new T.Float32BufferAttribute(values,3);
  // Linear colours include highlights above 1, so avoid clamping to bytes.
  const color=new T.Float16BufferAttribute(values.length,3);
  for(let i=0;i<values.length;i++)color.array[i]=T.DataUtils.toHalfFloat(values[i]);
  return color;
}
function bake(parent){
// Glass shares the opening of its wall and does not cast a solid shadow.
function add(mesh,cast=true){
  mesh.userData.districtShell=true;
  mesh.castShadow=cast;mesh.receiveShadow=true;parent.add(mesh);
}
for(const batch of bins.values()){
  if(batch.decks){
    const {v,room,indices}=batch.decks,geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geo.setAttribute('room',new T.Float32BufferAttribute(room,3));
    geo.setIndex(indices);
    const mesh=new T.Mesh(geo,decks);
    mesh.name='Office floors';
    add(mesh,false);
  }
  if(batch.clearGlass?.length){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(batch.clearGlass,3));
    const mesh=new T.Mesh(geo,facadeGlass);
    mesh.name='Facade glazing';
    mesh.userData.glass=true;
    add(mesh,false);
  }
  if(batch.wtw)for(const chunk of batch.wtw){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(chunk.v,3));
    geo.setAttribute('color',faceColors(chunk.c));
    geo.setAttribute('normal',new T.BufferAttribute(new Int16Array(chunk.normal),3,true));
    geo.setAttribute('roofFace',new T.BufferAttribute(new Uint8Array(chunk.flags),1));
    geo.setIndex(new T.BufferAttribute(new Uint16Array(chunk.index),1));
    chunk.ids.clear();add(new T.Mesh(geo,m));
  }
  if(batch.frontage.v.length){
    const geo=new T.BufferGeometry(),{v,uv,c}=batch.frontage;
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',faceColors(c));finishFaces(geo);
    add(new T.Mesh(geo,frontagePaint(lighting)),false);
  }
  for(const key of ['glass','masonry','kp']){
    if(!batch[key])continue;
    const {v,uv}=batch[key];if(!v.length)continue;
    if(key==='kp')panels.kp??=kpTowerPaint();
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));finishFaces(geo);
    add(new T.Mesh(geo,panels[key]),false);
  }
  if(batch.v.length){
    const geo=new T.BufferGeometry();
    const flags=new Uint8Array(batch.v.length/3);
    const walls=batch.walls;
    for(let k=0;k<walls.length;k+=3)flags.fill(walls[k+2],walls[k],walls[k+1]);
    for(const i of batch.roof)flags.fill(1,i,i+3);
    for(const i of batch.rocks)flags.fill(4,i,i+3);
    for(const face of batch.stone){
      const i=face<0?-face-1:face;
      flags.fill(face<0?3:2,i,i+6);
    }
    geo.setAttribute('roofFace',new T.BufferAttribute(flags,1));
    geo.setAttribute('position',new T.Float32BufferAttribute(batch.v,3));
    geo.setAttribute('color',faceColors(batch.c));finishFaces(geo);add(new T.Mesh(geo,m));
  }
  for(const [rows,material] of [[batch.boxes,paint],[batch.trim,paint],[batch.lights,lightWindows]]){
    // Pack panes and their frames first. Skip only the decorative suffix,
    // without a second mesh, material, instance upload or shadow pass.
    const panes=rows===batch.trim?batch.panes:null;
    const frames=rows===batch.trim?batch.windowFrames:null;
    const fixed=(panes?.length||0)+(frames?.length||0);
    const count=rows.length+fixed;
    if(!count)continue;
    const mesh=new T.InstancedMesh(cube,parent===city&&material===paint?approachPaint:material,count);
    mesh.name=rows===batch.boxes?'Facade structure':rows===batch.trim?'Facade trim':'Windows';
    // These newly allocated r160 instance slots are identity matrices.
    // Specialize Matrix4.compose for the only rotation box() supplies, Y.
    // Use the same half-angle terms as Quaternion.setFromEuler.
    const matrices=mesh.instanceMatrix.array;
    let index=0,lastYaw=0,xx=1,xz=0;
    function write([x,y,z,w,h,d,r,c]){
      if(lastYaw!==r){
        const sy=Math.sin(r/2),cy=Math.cos(r/2);
        xx=1-sy*(sy+sy);xz=cy*(sy+sy);lastYaw=r;
      }
      const j=index*16;
      matrices[j]=xx*w;matrices[j+2]=-xz*w;
      matrices[j+5]=h;
      matrices[j+8]=xz*d;matrices[j+10]=xx*d;
      matrices[j+12]=x;matrices[j+13]=y;matrices[j+14]=z;
      if(material===paint)mesh.setColorAt(index,color(c));
      index++;
    }
    panes?.forEach(write);
    frames?.forEach(write);
    // Keep large thin panels, ledges and pilasters with the windows.
    // Only sub-window trim should vanish as the camera pulls away.
    let retained=fixed;
    if(offset&&panes){
      const broad=row=>Math.max(row[3]*row[4],row[3]*row[5],row[4]*row[5])>=1;
      for(const row of rows)if(broad(row))write(row);
      retained=index;
      for(const row of rows)if(!broad(row))write(row);
    }else rows.forEach(write);
    // Streamed neighbourhoods use the same distance check as campus.
    // The disposal handler releases the mesh when its block is unloaded.
    if(offset&&panes&&rows.length){
      mesh.userData.paneCount=retained;
      mesh.computeBoundingSphere();
      fineTrim.add(mesh);trimX=Infinity;
      mesh.addEventListener('dispose',()=>fineTrim.delete(mesh));
    }
    // Flat panes and trim share a solid wall's shadow.
    add(mesh,rows===batch.boxes);
  }
}
bins.clear();g=null;
}
bake(city);
let hallRevision=0;
function rebuild(){
  hallRevision++;
  live?.reset();live=null;field=null;
  resumeBuildings=null;
  for(const mesh of [...architecture.children]){
    if(mesh.userData.vlsbLeaf)mesh.traverse(part=>{
      part.material.dispose();
      if(part!==mesh)part.geometry.dispose();
    });
    if(mesh.userData.reviewed){retire(mesh);continue}
    if(mesh.isInstancedMesh)mesh.dispose();
    else mesh.geometry.dispose();
  }
  architecture.clear();
  architecture.userData.climb?.clear();
  buildings();bake(architecture);
  gl.shadowMap.needsUpdate=true;
}
if(offset){
  // Keep the initial view ready first. Build more distant facades a few per frame.
  const zones=new Map();
  for(const b of list){
    const key=Math.round(b.x/115)+','+Math.round(b.z/115);
    if(!zones.has(key))zones.set(key,[]);
    zones.get(key).push(b);
  }
  // Load the Glade and its skyline first. Reprioritize if a direct link
  // places the player elsewhere while the first districts are still loading.
  const pending=[...zones.values()];
  // Only advance on an active campus view. A hidden district has no
  // outstanding timer to cancel on teleport or entry into Dream Land.
  let sortedX=Infinity,sortedZ=Infinity,gap=0;
  function batch(all=false){
    const reach=!all&&compactGraphics?480+Math.max(0,viewHeight)*2:Infinity;
    // Distance can shrink by at most camera travel since the last scan.
    if(gap>reach+Math.hypot(viewX-sortedX,viewZ-sortedZ))return;
    let nearest=0,best=Infinity;
    for(let i=0;i<pending.length;i++)for(const b of pending[i]){
      const d=(b.x-viewX)**2+(b.z-viewZ)**2;
      if(d<best){best=d;nearest=i}
    }
    sortedX=viewX;sortedZ=viewZ;gap=Math.sqrt(best);
    if(gap>reach)return;
    const zone=pending[nearest];
    // Build the nearest facades first even if survey file order starts at the far edge.
    if(compactGraphics&&zone.length>3)zone.sort((a,b)=>
      (a.x-viewX)**2+(a.z-viewZ)**2-((b.x-viewX)**2+(b.z-viewZ)**2));
    const batchSize=busyFrames()?3:compactGraphics?6:9;
    const source=zone.length>batchSize?zone.splice(0,batchSize):pending.splice(nearest,1)[0];
    if(live){
      // Collect only native surveyed shells for live re-painting. Their
      // contacts and signs stay on architecture, outside the swappable batch.
      const editable=[],fixed=[];
      for(const b of source){
        if(preview&&!hasPlan(b)&&(halls.has(b.name)||b.name==='Physics North & Physics South'||
          b.name==='McLaughlin Hall'||b.styleInfo?.spec||b.styleInfo?.north||b.styleInfo?.west||
          b.styleInfo?.giannini||b.styleInfo?.anthony||b.styleInfo?.haviland||
          b.styleInfo?.minor||b.styleInfo?.philosophy||b.styleInfo?.durant||b.residence))mountHall(b);
        else (!preserved(b)&&live.allowed(b)?editable:fixed).push(b);
      }
      if(fixed.length){buildings(fixed,architecture);bake(architecture)}
      if(editable.length){
        const used=captureDraws(preview,false,()=>buildings(editable,architecture));
        live.mount(editable,bake,used);
      }
    }else{
      buildings(source,architecture);bake(architecture);
    }
    field?.mounted(architecture,source,true);
    hallRevision++;
    if(gap<180)gl.shadowMap.needsUpdate=true;
    if(!pending.length)resumeBuildings=null;
    return true;
  }
  if(location.origin==='http://localhost:8801'&&window.name==='world-guest-qa'&&window!==window.top&&
     new URLSearchParams(location.search).get('loadArea')==='1'){
    while(pending.length)batch(true);
  }else if(pending.length){resumeBuildings=batch;batch()}
}else rebuild();
function platform({ring,seg,palo,stationPlatform},terrain){
  const ground=stationPlatform?stationPlatform.surface(terrain):terrain;
  const detail=stationPlatform||palo;
  if(seg){
    const [x,z,dx,dz,w]=seg,k=w*.5/Math.hypot(dx,dz);
    ring=[[-.51,-k],[.51,-k],[.51,k],[-.51,k]].map(([u,v])=>[x+dx*u-dz*v,z+dz*u+dx*v]);
  }
  const pt=([x,z],lift)=>[x,ground(x,z)+lift,z];
  const faces=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]);
  const lift=detail?.lift??.31
  for(const face of faces)pave(face.map(i=>pt(ring[i],lift)),lift,palo?'#bbb7ad':'#b5a89c',ground,tri);
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    if(l<.05)continue;
    if(detail){
      // Follow the terrain along the fascia as well as across the deck.
      // Keep the warning strip and setback line visual only.
      const n=Math.ceil(l/2)
      let last=a
      for(let j=1;j<=n;j++){
        const next=[a[0]+dx*j/n,a[1]+dz*j/n]
        quad(pt(last,lift),pt(next,lift),pt(next,-.09),pt(last,-.09),'#777570')
        last=next
      }
      const edge=detail.edges[i]
      if(!edge)continue
      const [nx,nz]=edge
      const strip=(near,far,tint)=>{
        const y=lift+.009
        const point=([x,z],d)=>pt([x+nx*d,z+nz*d],y)
        const poly=[point(a,near),point(b,near),point(b,far),point(a,far)]
        if(dx*nz-dz*nx>0)poly.reverse()
        pave(poly,y,tint,ground,tri)
      }
      // Caltrain EMU at Palo Alto Station (2026); widths estimated.
      strip(.04,.62,'#f3c345')
      strip(.84,.91,'#f7dc83')
      continue
    }
    const inner=([x,z],d)=>pt([x-dz*d/l,z+dx*d/l],.33);
    quad(pt(a,.31),pt(b,.31),pt(b,-.09),pt(a,-.09),'#736c70');
    if(l>2)pave([inner(a,.1),inner(b,.1),inner(b,.34),inner(a,.34)],.33,'#e4b758',ground,tri);
  }
}
const drawStreets=roadSurface(T,city,ground,lighting,frame,()=>roads);
// Keep one street-facing post per building, favouring actual storefronts.
// The shell and road network already supplied its outward normal.
function frontagePosts(buildings){
  const posts=[];
  for(const b of buildings){
    if(b.lift||b.part||b.size<35)continue;
    const shop=b.outlets?.find(s=>s.name),f=shop?.front||b.front;
    const d=!shop&&(b.doors?.find(d=>d.primary)||b.doors?.[0]);
    if(!f&&!d)continue;
    const yaw=f?.yaw??d.normal;
    posts.push({office:!!b.officeFront&&!!f?.nearPath,x:f?.a??d.x,z:f?.c??d.z,nx:Math.sin(yaw),nz:Math.cos(yaw),
      width:f?.l??d.length??5,name:shop?.name||b.name||'',kind:shop?.theme?.type||b.kind||'',count:0});
  }
  for(const post of posts)post.count=posts.length;
  return posts;
}
function block(parent,houses,segments,trees,sites,rails,key,cell,roadEnd){
 try{
   drawBlock(parent,houses,segments,trees,sites,rails,key,cell,roadEnd);
 }finally{
   // A throw before bake/flush must not leak anything into the next block.
   bins.clear();g=null;roofs.discard();palms.discard();
 }
}
function drawBlock(parent,houses,segments,trees,sites,rails,key,cell,roadEnd){

 let cemetery=false;
 for(const site of sites){
   if(site.kind==='cemetery'){cemetery=true;continue}
   if(site.plaza||site.kind==='creek'||site.kind==='lamp')continue;
   if(site.kind==='outcrop'){
     g=group(site.x,site.z);
     const {x,z}=site,y=ground(x,z);
     if(!site.slopeOnly||Math.hypot(ground(x+4,z)-y,ground(x,z+4)-y)>.92)
       boulder(parent,x,z,y,site.red,site.seed);
     continue;
   }
   g=group(site.x,site.z);
   if(site.kind==='platform'){platform(site,ground);continue}
   if(site.kind==='monument'){
     if(site.draw){
       if(site.type==='bench'&&overlapsEastSeat(site.x,site.z,1.84))continue;
       // These mapped seats are mounted on the elevated Doe walk. Avoid
       // a second seat and interaction at the bare DEM under each one.
       if(frame.home&&site.type==='bench'&&city.userData.doeWalkSeats?.some(([x,z])=>
         (x-site.x)**2+(z-site.z)**2<.35**2))continue;
       const store=offset?(parent.userData.climb??=createStore()):null;
       site.draw(site,ground,{box,quad,tri,parent,mountInset,put:roofs.put,addBench,lighting,bindVisitSlab},store,offset);
       continue;
     }
     const surfaces=monument(site.type,site.x,site.z,ground,{box,quad,tri,parent});
     if(offset){
       const store=parent.userData.climb??=createStore();
       for(const {x,z,width,depth,yaw=0,radius,lo,top,kind,material} of surfaces){
         const a=offset.x+x,b=offset.z+z;
         store.add(radius
           ?climbRound(a,b,radius,offset.y+lo,offset.y+top,kind,{material})
           :climbBox(a,b,width/2,depth/2,yaw,offset.y+lo,offset.y+top,kind,{material}));
       }
     }
   }else recreation(site,{box,quad,tri,put:roofs.put,ground,inside,frame});
 }
 roadEnd?.(9);
 const shells=universityPark(houses.filter(h=>!frame.surveyCovers?.(h)),frame,inside)
   .map(h=>footprint(universitySetback(h,frame,ground),ground));
 sharedWalls(shells);
 // Morgan Hall (OSM way 24024680) is west of the bundled campus survey.
 // Streamed tiles can omit the name and way ID. Match the point in the
 // exterior, excluding courtyards, after projecting into this block's frame.
 const [morganX,morganZ]=frame.position(37.87332,-122.26418);
 for(const b of shells){
   if(b.part||b.campusArt){
     b.outlets=[];
     // A hand-painted upper storey may leave the retail bays to mapped tenants.
     // Keep a clear gap on both sides of the shared residential entrance.
     if(!b.part&&b.campusArt.site?.retainShops&&b.anchor){
       for(const outlet of fitShops(b,segments)){
         const f=outlet.front;
         if(!b.campusArt.streetEdges.has(f.i))continue;
         const gap=Math.abs((f.a-b.anchor.x)*f.nz-(f.c-b.anchor.z)*f.nx);
         f.l=Math.min(f.l,2*(gap-1.03)+.6);
         if(f.l>=4.5)b.outlets.push(outlet);
       }
     }
     continue;
   }
   b.townsend=townsendFront(b,frame);
   if(!b.lift&&(b.kind||b.height<=32||b.design==='glass'||b.design==='masonry'))b.front=frontage(b,segments);
   if(!b.lift&&!b.model&&!['court','hall','timber'].includes(b.design)&&
      (b.residential||['school','museum','library','station'].includes(b.kind)||b.kind==='bank'&&b.size>300)){
     b.styleInfo=buildingStyle(b,null,b.metadata);
     if(b.kind==='school'||b.kind==='library')b.styleInfo.stockAcademic=true;
   }
   identifyLafayette(b,frame);
   if(!b.tenants?.length&&b.kind&&recipe(b.kind,b.style,b.name)){
     const {x,z,kind,style,name}=b;
     tenant(b,{x,z,kind,style,name,listing:b.listing});
   }
   b.outlets=fitShops(b,segments);
   b.enclave=enclaveEdge(b,frame);
   b.rh=rhCorner(b,frame);
   if(!b.model&&!b.authored&&!b.lift&&!b.tiered&&!b.stepped&&b.size>350&&
      Math.abs(b.x-morganX)<=b.radius&&Math.abs(b.z-morganZ)<=b.radius&&
      inside(morganX,morganZ,b.rim[0])&&!b.rim.slice(1).some(r=>inside(morganX,morganZ,r))){
     // Keep the continuous deck instead of tiling guessed gables across
     // the wings. Discard shadow-derived fixtures, never mapped geometry.
     b.fittings=null;
     if(!b.shape&&!b.roofHeight&&!b.profile)b.shape='flat';
   }
 }
 forecourts(shells.filter(b=>b.styleInfo&&b.front&&!b.outlets.length).map(b=>b.front),shells,segments,roads.treeFits);
 roadEnd?.(10);
 drawStreets(parent,segments,sites);
 for(const site of sites)if(site.kind==='roadDivider'){
   g=group(site.x,site.z);
   drawDivider(site,ground,quad,box,offset?(x,z,hx,hz,yaw,lo,top)=>{
     const store=parent.userData.climb??=createStore();
     store.add(climbBox(offset.x+x,offset.z+z,hx,hz,yaw,offset.y+lo,offset.y+top,'wall',
       {material:site.metal?'metal':'concrete'}));
   }:null);
 }
 streams(parent,sites,ground);
 const support=offset?(x,z,hx,hz,yaw,lo,top,tilt,height)=>{
   const store=parent.userData.climb??=createStore();
   const deck=climbBox(offset.x+x,offset.z+z,hx,hz,yaw,
     offset.y+lo,offset.y+top,'roof',{tilt,thick:.56});
   if(height){
     // The footprint and floor queries normally use the same contact point.
     let px,pz,y;
     function sample(u,v){
       if(u!==px||v!==pz){px=u;pz=v;y=height(u-offset.x,v-offset.z)}
       return y;
     }
     deck.footprint=(u,v)=>sample(u,v)!==null;
     deck.sampleTop=(u,v)=>offset.y+(sample(u,v)??top);
   }
   store.add(deck);
 }:null;
 if(support)for(const b of shells){
   const crown=b.campusArt?.uscCrown;
   if(crown)support(crown.x,crown.z,crown.width/2,crown.depth/2,crown.yaw,b.eave,b.base+crown.top,0);
 }
 for(const s of segments)if(s.deck){
   g=group(s[0],s[1]);
   renderDeck(s,ground,quad,box,support);
 }
 const kit={ground,box,tri,quad,put:roofs.put,trunk:roofs.trunk,lowPlant:roofs.lowPlant,palm:palms.add,
   regionalGarden:frame.home||(trees.length>0&&(()=>{const [lat,lon]=frame.coords(trees[0][0],trees[0][1]);
     return lat>37.2&&lat<38.2&&lon>-122.71&&lon< -121.8})()),
   burialGround:cemetery?(x,z)=>cemeteryAt(sites,inside,x,z):null};
 for(const r of rails){g=group(r[0],r[1]);track(r,kit)}
 roadEnd?.(11);
 const grove=frame.home&&eucalyptusGrove(parent,key,cell,trees,shells,segments,sites,kit,roads,inside);
 if(cemetery)cemeteryMarkers(sites,grove?.shade||trees,shells,roads,inside,ground,(x,y,z,...rest)=>{
   g=group(x,z);box(x,y,z,...rest);
 });
 pumaMarkers(frame,key,cell,roads,(x,z)=>{
   g=group(x,z);
   const y=ground(x,z);
   if(!Number.isFinite(y)||y<=-96)return;
   // One 1.5 m PVC marker and a small tag beside the survey line.
   box(x,y+.72,z,.047,1.56,.047,0,'#dbdbcc');
   box(x,y+1.36,z,.15,.081,.055,0,'#d6a44a');
 });
 const drawPlant=globalThis.worldPreview?.plants?.plant||plant;
 for(const [x,z,habitat,mapped] of grove?.other||trees){
   // The central tower garden has individually surveyed conifers and
   // pollards. Skip generic streamed filler on the same patch of turf.
   if(frame.home&&((x*x+z*z<34*34&&(!mapped?.label||mapped?.label==='Pine'||mapped?.label==='Shrub'))||
     (x-279.4)**2+(z-284.5)**2<28||Math.abs(x+80)<4.6&&Math.abs(z+218.4)<2.6))continue;
   g=group(x,z);
   const n=Math.abs(Math.sin(x*3.1+z*1.6));
   drawPlant(x,z,n,.76+.57*n,habitat,roads.flora,kit,mapped);
   if(mapped?.puma&&mapped.rise)forestFloor(x,z,n*6.28,kit,mapped);
 }
 palms.flush(parent);
 parent.userData.venues=shells.flatMap(b=>b.outlets.filter(o=>o.name).map(o=>[o.name,o.front.a,o.front.c,false,'shop']));
 roadEnd?.(12);
 buildings(shells,parent);
 roadEnd?.(13);
 bake(parent);
 roadEnd?.(14);

 // Reuse the block-owned source array, not the heavyweight baked copies.
 field?.mounted(parent,houses,false);
 const startLamp=parent.children.length;
 lighting.block(parent,shells,grove?.shade||trees,segments,sites,roads);
 if(offset && sites.some(s=>s.kind==='lamp'&&s.id?.startsWith('ucla-royce-south/'))){
  for(let i=startLamp;i<parent.children.length;i++)
   contacts(parent.children[i],sites,parent.userData.climb??=createStore(),offset,climbRound);
 }
// Run on only newly emitted street fixtures in this block.
function contacts(mesh,sites,store,o,round){
 const mapped=sites.filter(s=>s.kind==='lamp'&&/^ucla-royce-south\/(dickson\/janss\/lamp-|wilson\/walk-lamp-)/.test(s.id))
 if(!mapped.length||!store||!o||mesh.name!=='Sidewalk lanterns')return
 const a=mesh.instanceMatrix.array
 for(let i=0;i<mesh.count;i++){
  const k=16*i,x=a[k+12],y=a[k+13],z=a[k+14]
  if(!mapped.some(s=>Math.fround(s.x)===x&&Math.fround(s.z)===z))continue
  store.add(round(o.x+x,o.z+z,.22,o.y+y,o.y+y+4.69*a[k+5],'wall',{material:'metal',crossbar:true}))
 }
}

 roadEnd?.(15);
 parent.userData.posts=frontagePosts(shells);
 // A staff or private label does not hide an opening. Map only
 // emitted thresholds. Use the rendered door, never the
 // approach anchor, tower center or an unmounted facade descriptor.
 const secondary=[];
 const miniDoor=d=>{
   if(!d||d.planOnly||d.hidden||d.disabled||d.blocked||d.decorative||
      d.infoOnly||d.displayOnly||d.sealed||d.fake||!Number.isFinite(d.x)||
      !Number.isFinite(d.z)||!Number.isFinite(d.normal))return;
   const width=d.length??d.width;
   if(!Number.isFinite(width)||width<=0)return;
   (parent.userData.miniDoorways??=[]).push({x:d.x,z:d.z,normal:d.normal});
   return true;
 };
 for(const b of shells){
   const art=b.campusArt;
   if(b.hidden||b.planOnly||art?.planOnly||
      /^(garage|overhead|loading)$/i.test(b.doorType||''))continue;
   for(const d of b.doors||[]){
     if(!d)continue;
     const visit=typeof art?.mapAt==='function'&&(art.entryId||art.tickEntry||d.id||d.primary);
     const office=d.officeLobby&&typeof d.createLobby==='function';
     const room=typeof d.campusRoom?.create==='function';
     // Only mapped leaf records generated at the street sill. A wall
     // midpoint, ceremonial arch or NN prediction has no stockSill.
     const mapped=!art&&!b.lift&&!b.part&&!b.model&&!b.authored&&
       Number.isFinite(d.stockSill)&&(b.mappedEntry||b.front?.entrance!=null);
     const moving=typeof d.setEntranceProgress==='function'||!!(art?.tickEntry&&art.entryId&&d.primary);
     // An authored secondary sill may supply a distinct map-side label
     // and clear approach. Keep the original primary destination intact.
     if((visit||office||room||mapped||moving)&&miniDoor(d)&&(visit||office&&d.shopName)&&
        d.primary===false&&d.id&&d.id!==art?.entryId&&art?.entryId&&b.name&&
        typeof d.mapSide==='string'&&d.mapSide.trim()&&Number.isFinite(d.y)&&
        Number.isFinite(d.approach)&&d.approach>=2){
       secondary.push([d.shopName??b.name,d.x,d.z,{...d,side:d.mapSide.trim(),evidence:'modeled facade'}]);
     }
     if(office&&d.officeTwin)miniDoor(d.officeTwin);
   }
 }
 // Retain only doorway data and the existing footprint for each mounted
 // block. Omit decorative upper parts, generic frontage pins and roof data.
 parent.userData.publicDoors=shells.filter(b=>!b.lift&&(!b.part||b.doors.some(d=>d.officeLobby))&&(b.doors.length||b.outlets.length))
   .map(b=>{
     const {x,z,radius,doors,outlets,rim,name,height,campusArt}=b;
     const d=doors[0];
     // Only a real streetfront leaf or mapped wall opening may own this visit.
     if(doors.length===1&&Number.isFinite(d.stockSill)&&!outlets.length&&!b.part&&
        !b.authored&&!preserved(b)&&!hasPlan(b)&&!b.model&&!b.tiered&&!b.profile&&
        !b.edited&&!b.heritage&&!b.stepped&&!campusArt&&!b.east&&!b.entry&&!b.entryId&&
        !b.draw&&!b.hidden&&!b.reviewedShell&&!b.residence&&!b.enclave&&!b.rh&&
        (!b.styleInfo||b.styleInfo.type==='apartments'&&!b.styleInfo.spec)&&
        !b.interiorDoors&&!b.tenants?.length&&!b.listing&&!b.booked&&!b.mountedFloor&&
        !d.id&&!d.entranceId&&!d.officeLobby&&!d.booked&&!d.listing&&!d.setEntranceProgress&&
        (b.detailTier==null||b.detailTier===4)&&
        !/^(garage|overhead|loading|emergency|exit)$/i.test(b.doorType||''))
       d.stock={levels:b.drawnLevels,eave:b.eave,seed:b.seed,roofSource:b.roofPhoto?.roofEvidence??b.roofEvidence,
         fittingSource:b.roofPhoto?b.roofEvidence:undefined,
         use:b.metadata?.use||b.kind||(b.residential?'residential':'office')};
     return {
     mountedFloor:!!campusArt?.mapAt,x,z,radius,doors,rim,name,height,
     outlets:outlets.map(({front,name,theme,kind,style,listing})=>({front,name,theme,kind,style,listing}))};
   });
 parent.userData.entrances=shells.filter(b=>(!b.lift||b.campusArt?.entryId)&&(b.name||b.steps&&b.colonnade?.name)).map(b=>{
   if(b.university){
     const {x,z,yaw,id}=b.university;
     return [b.name,x,z,{id,x,z,normal:yaw,approach:7.6,evidence:'modeled facade'}];
   }
   const d=b.doors?.find(p=>p.primary)||b.doors?.[0];
   const entry=d?.primary&&b.campusArt?{...d,id:b.campusArt.entryId,approach:b.campusArt.approach||10,pitch:b.campusArt.pitch,evidence:'modeled facade'}:null;
   return [b.name||b.colonnade?.name,d?.x??b.front?.a??b.x,d?.z??b.front?.c??b.z,entry];
 });
 for(const row of secondary){
   const entries=parent.userData.entrances;
   if(entries.some(([,x,z,d])=>d&&(d.id===row[3].id||Math.hypot(x-row[1],z-row[2])<.5)))continue;
   entries.push(row);
 }
}
const roads=streets(city,ground,inside,block,redraw,frame);
streetContact=drawStreets.roadHeight;
if(preview)preview.invalidateArt=changed=>{
  for(const [b,batch] of authored)if(affected(batch.used,changed))dirtyHalls.set(b,preview.artId);
  live?.invalidate(changed);
  roads.invalidateArt(changed);
};
const otherFloor=roads.campusFloor,otherThreshold=roads.thresholdAt;
roads.thresholdAt=(x,z,y)=>{
  if(california&&Math.abs(x+223)<24&&Math.abs(z-20)<43)for(const d of california.doors){
    const a=x-d.x,b=z-d.z,s=Math.sin(d.normal),c=Math.cos(d.normal),out=a*s+b*c;
    if(out>=-.25&&out<=d.thresholdDepth&&Math.abs(a*c-b*s)<=d.length/2&&Math.abs(y-d.y)<1.18)return 'California Hall';
  }
  return otherThreshold(x,z,y);
};
roads.campusFloor=(x,z,y)=>california?.mapAt(x,z,y)??otherFloor(x,z,y);
outer.connect(roads);
roads.campusTreeFits=garden.havilandClear?
  (x,z,r)=>garden.havilandClear(x,z,r)&&treeFits(x,z,r):treeFits;
roads.campusEntries=edgeEntries;
roads.campusPosts=frontagePosts(list);
roads.campusPaths=data.paths;
roads.campusRange=campusRange(frame,roads,campusFootprints,onSteps,ground);
const wildlife=campusWildlife(city,garden.trees.concat(garden.pollards),data.paths,surface,roads);
const surveyBlocks=new Map();
for(const p of roads.campusPosts){
  const key=Math.floor(p.x/128)+','+Math.floor(p.z/128);
  if(!surveyBlocks.has(key))surveyBlocks.set(key,[]);
  surveyBlocks.get(key).push(p);
}
for(const batch of surveyBlocks.values())for(const p of batch)p.count=batch.length;

function inside(x,z,r){
 let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){
   const [a,b]=r[i],[u,v]=r[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;
 }return c;
}
const blocked=(x,z)=>roads.blocked(x,z)||campusFootprints.some(b=>Math.abs(x-b.x)<=b.radius&&Math.abs(z-b.z)<=b.radius&&
  !(obrienWalk&&obrienSite(b)&&obrienWalk(x,z))&&
  (b.reconstruction&&b.campusArt?.blockedAt?b.campusArt.blockedAt(x,z):b.californiaVisitor&&california?
    // The radius square includes outdoor approaches. Only the surveyed hall owns this veto.
    inside(x,z,b.rim[0])&&california.blocked(x,z):b===court?.building?inside(x,z,court.walk[0]):inside(x,z,groundShells.get(b)??b.rim[0])&&!b.rim.slice(1).some(r=>inside(x,z,r))));

const climb={near(x,z,r,visit){
  frame.reviewedSolids?.near(x,z,r,visit);
  world.userData.landformSolids?.near(x,z,r,visit);
  city.userData.climb?.near(x,z,r,visit);
  city.userData.poolSeatSolids?.near(x,z,r,visit);
  architecture.userData.climb?.near(x,z,r,visit);
  roads.near(x,z,r,visit);
}};
// Distribution needs the mounted shell even when an enterable building
// replaces street collision with an open doorway. Cache only nearby roofs,
// never the indoor verdict (courts and stepped floors vary within a cell).
roads.habitatVersion=()=>hallRevision+roads.generation+roads.artGeneration+(frame.reviewRevision||0);
const roofCells=new Map();
let roofRevision;
roads.indoorHabitat=(x,z,y,pad=0,vegetation=false)=>{
  // The paved court extends beyond the bottom tread of Dwinelle's east stair.
  if(vegetation&&x>-219&&x<-204&&z>164&&z<181){
    const east=x+218.6,south=z-170.45;
    const across=.214*east-.977*south,out=.977*east+.214*south;
    if(Math.abs(across)<5.8+pad&&out>2.6-pad&&out<12.84+pad)return true;
  }
  const plan=roads.campusFloor(x,z,y);
  if(plan&&(!vegetation||!plan.outdoors))return !plan.outdoors;
  if(!offset)return false;
  const revision=roads.habitatVersion();
  if(revision!==roofRevision||roofCells.size>512){
    roofCells.clear();roofRevision=revision;
  }
  const X=x+offset.x,Z=z+offset.z,i=Math.floor(X/8),j=Math.floor(Z/8);
  const key=i+','+j;
  let roofs=roofCells.get(key);
  if(!roofs){
    roofs=new Set();
    climb.near(i*8+4,j*8+4,8,q=>{if(q.kind==='roof')roofs.add(q)});
    roofCells.set(key,roofs);
  }
  for(const q of roofs){
    if(!covers(q,X,Z,pad))continue;
    // Low treads displace plants even though they are outdoor walkable surfaces.
    const rise=surfaceOf(q,X,Z)-offset.y-y;
    if(vegetation&&q.stair&&rise>=-.15)return true;
    if(!plan&&rise>1.5)return true;
  }
  return false;
};
return {lighting,climb,frame,roadHeight:drawStreets.roadHeight,ground:walkingGround,blocked,slacklines,wildlife,lucas:garden.lucas,city,outer,roads,showGround,list,surfaceHalls,mapHalls,edgeShells,edgeOutlines,points,styles,defaults,history,rebuild,lightWindows,paths:data.paths};
}

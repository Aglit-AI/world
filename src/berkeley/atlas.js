import {machuPicchu} from './machuPicchu.js';
import {neighbors as monumentNeighbors,monumentPlan} from './monumentPlans.js';
import {worldLabel} from '../submaps/circulation.js';
import {emit} from '../core.js';
import {places as taiwanPlaces} from './tierZeroTaiwan.js';
import {places as amazonPlaces} from './tierZeroAmazon.js';
import {reviewedPlaces,artistPlaces} from './tierZeroPlaces.js';
import {mapNav,mapTrip,mapBrowse,addViewShare} from '../mapControls.js';
import {diveSites,divePin} from './dives/sites.js';
import {localCapture,watchCapture} from './captureOptIn.js';
import { observationLayer } from '../sightingMap.js';
import {distanceKm,shortDistance} from '../distance.js';
import {t, htmlText as msg, number as formatNumber} from '../i18n.js';
import {artDirectory,browseArt,searchArt,asDestination,localArtBatches} from './artLibrary.js';
import {fold,landmarks,worldwide,authored,songMatches,shibuya} from './search.js';
import {coveragePanel} from './coverage.js';
import {siteLabel,siteBanner,region as localityRegion,placeParts,shortPlace} from '../locality.js';
import {detailedAreas} from './detailedAreas.js';
import {popularAreas,officePlaces,popularSights} from './popularAreas.js';
import {projection,gladeStart,N} from './projection.js';
import {outdoorArt} from './outdoorArt.js';
import {account} from '../account.js';
import {station,stationMap} from './stationMap.js';

// Only visible map tiles are requested. Address lookup is explicit, never per keystroke.
// Lead with playable campus entrances. Search, Popular and the camera
// all use the same authored position, even on a cold offline map.
// Entry anchors are on the public approaches, never at an artwork or fossil.
// Detailed catalogues, geometry and images are loaded only on entering a room.
export const galleries=[
  {gallery:'denon',loc:[48.8603282,2.3365128],yaw:-.351,
    wall:{loc:[48.8602395,2.3364645],normal:Math.PI-.351},
    name:t('museum.denon','Louvre · Salle des États · Room 711'),
    works:[
      ['inv779',t('art.inv779.name','Mona Lisa'),'Lisa Gherardini Leonardo da Vinci La Joconde La Gioconda INV 779'],
      ['inv142',t('art.inv142.name','The Wedding Feast at Cana'),'Paolo Veronese Paolo Caliari Les Noces de Cana Las bodas de Caná INV 142']
    ],tags:'Musée du Louvre Denon Paris France Francia paintings pintura French'},
  {gallery:'deep-time',loc:[38.890653,-77.025957],yaw:-3.1339,
    wall:{loc:[38.8907596,-77.0259593],normal:.0077},
    // Metres from wall.loc, +x east, +z outward. OSM 910631351 centreline.
    mallCourt:{landingEnd:3.2,stairEnd:8.7,base:1.79,
      axes:[-11.9,-7.14,-2.38,2.38,7.14,11.9],estimated:true},
    name:t('museum.deep','Smithsonian · Deep Time · Hall of Fossils'),
    works:[
      ['usnm555000',t('museum.rex','The Nation’s T. rex'),'Tyrannosaurus rex Wankel T rex trex USNM PAL 555000'],
      ['usnm500000','Hatcher','Triceratops horridus USNM PAL 500000']
    ],tags:'National Museum of Natural History NMNH Washington DC USA fossils fósiles historia natural dinosaurs dinosaurios David H Koch Cretaceous Cretácico'},
  {gallery:'wallace-atrium',campus:true,approach:11.3,loc:[37.87189030,-122.26230110],yaw:.298,
    name:t('museum.atrium','VLSB · Wallace Atrium'),
    works:[
      ['ucmp-osborn',t('museum.osborn','Osborn · T. rex'),'Tyrannosaurus rex Wankel T rex trex MOR 555 Osborne'],
      ['ucmp-wallace',t('museum.wallace','Wallace · Pteranodon'),'Pterosaur Pterosaurio flying reptile']
    ],tags:'UC Berkeley California Valley Life Sciences Building Wallace Atrium UCMP University of California Museum of Paleontology fossils fósiles dinosaurs dinosaurios Cretaceous Cretácico'},
  {gallery:'moore',campus:true,approach:9.3,loc:[37.87407332,-122.25713017],yaw:-2.81612,
    name:t('museum.moore','Hearst Memorial Mining Building · Moore Lobby'),
    works:[
      ['moore-vaults',t('art.moore-vaults.name','Guastavino Vaults'),'domes skylights claraboyas cupulas'],
      ['moore-galleries',t('art.moore-galleries.name','Moore Lobby Galleries'),'gallery railings lattice steel acero balcones']
    ],tags:'UC Berkeley California campus Hearst Mining Circle HMMB John Galen Howard Hearst Memorial Mining Building Moore Lobby'}
].map(({gallery,loc,yaw,name,works,tags,campus=false,approach=0,wall})=>{
  const venue=fold(name+' '+tags+' museum museo gallery sala');
  return {name,loc,yaw,gallery,campus,wall,approach,tier:1,category:'Sights',resume:true,view:{gallery},
    key:venue,objects:works.map(([id,title,aliases])=>({id,title,key:venue+' '+fold(title+' '+aliases+' '+id)}))};
});
// Outdoor approaches. Keep the existing outdoor art IDs, camera
// and discovery. The lift uses its live threshold in the campus frame.
const campusFrame=projection();
const campusWalks=[
  {name:t('tower.stairs','Campanile · Observation stairs'),loc:[37.872144,-122.257855],
    key:'campanile sather tower uc berkeley climb observation deck bells stairs elevator mirador escaleras ascensor campanas',
    resume:true,view:{tower:true,pitch:-.045}},
  {name:t('mining.pool','Hearst Mining Circle · Rondo II'),placeFirst:true,loc:[37.8735795,-122.2569697],
    key:'hearst mining circle pool reflecting pond circulo de minas estanque uc berkeley',
    resume:true,view:{art:[37.8736791,-122.2569697],pitch:-.12}},
  ...[
    ['Campanile lawn',14.2,19,-2.82],
    ['Memorial Glade',gladeStart.x,gladeStart.z,gladeStart.yaw],
    ['Campanile Esplanade',-10,-25,2.4],
    ['Sproul Plaza',-140,242,0]
  ].map(([place,x,z,yaw])=>({
    name:'Fox squirrels · '+place+' · UC Berkeley',subjectFirst:true,
    key:'fox squirrels uc berkeley '+place.toLowerCase(),
    loc:campusFrame.coords(x,z),resume:true,yaw,view:{pitch:-.24}
  }))
];
function gallerySearch(terms){
  const results=campusWalks.filter(site=>terms.every(w=>site.key.includes(w)));
  for(const site of galleries){
    if(terms.every(w=>site.key.includes(w))){results.push(site);continue}
    for(const work of site.objects)if(terms.every(w=>work.key.includes(w))){
      results.push({...site,name:work.title+' · '+site.name,exhibitTitle:work.title,venueName:site.name,view:{gallery:site.gallery,exhibit:work.id}});
    }
  }
  return results;
}

const highlights=['UC Berkeley · Memorial Glade','Huzhou · Qiusong Hall','Stanford · Main Quad','UCLA · Royce Hall','USC · Bovard','UC Davis · Water Tower',
  'New York · Times Square','Stanford · Hoover Tower','Stanford Shopping Center · Garden Walk',...popularSights.slice(0,2).map(p=>p[2]),...officePlaces.map(p=>p[2]),
  ...popularSights.slice(2,7).map(p=>p[2]),'Tokyo','Paris','San Francisco · Golden Gate Park',
  'London','Sydney Opera House','Rio de Janeiro · Corcovado','Great Pyramid of Khufu','Statue of Liberty','Great Wall of China · Mutianyu'];
const rad=Math.PI/180;
const mansudaeWalk=walk('pyongyang-mansudae','Pyongyang, North Korea · Mansudae Grand Monument',
  [39.032019,125.753747],[39.032363,125.75294],-.139626);
const artById=new Map(authored.filter(p=>p.artId).map(p=>[p.artId,p]));
// Arrival text only. The map and the travel resolver keep the authored label.
function arrivalBanner(item){
  if(item.view?.favorite)return;
  if(item.recentArea)return {title:item.name};
  const named=siteBanner(item.siteId||item.areaId);
  if(named)return named;
  if(item.title){
    const [title,...details]=item.title.split(' · ');
    if(details.length)return {title,detail:details.join(' · ')};
    return;
  }
  if(!item.name?.includes(' · '))return;
  if(item.exhibitTitle)return {title:item.exhibitTitle,detail:item.venueName};
  const [first,second,...rest]=item.name.split(' · ');
  if(item.subjectFirst)
    return {title:first,location:rest.at(-1)||second,detail:rest.length?second:undefined};
  if(item.view?.tower||item.view?.gallery||item.entry?.id==='cal-doe-main'||item.buildingId==='cal-doe-main')
    return {title:first,detail:[second,...rest].join(' · ')};
  if(item.tier===0||item.placeFirst)
    return {title:second,location:first,detail:rest.join(' · ')};
}
// Optional heading and tilt use the same degrees as shared World links.
const destinations=popularAreas.map(([lat,lon,name,category,id,heading,tilt])=>{
  const entrance=id==='pyongyang-mansudae'?mansudaeWalk:
    Number.isFinite(heading)&&Number.isFinite(tilt)?{outdoor:true,resume:true,yaw:(180-heading)*Math.PI/180,
      view:{pitch:(90-tilt)*Math.PI/180,streetView:true}}:id==='louvre-court'?{buildingId:id,outdoor:true,resume:true,yaw:Math.atan2(60,19),view:{pitch:-.145}}:
    category==='Art'?artById.get(id):authored.find(p=>!p.artId&&Math.abs(p.loc[0]-lat)+Math.abs(p.loc[1]-lon)<.0001);
  category ||= /UC Berkeley|Stanford|University|UCLA|UC Davis|USC/.test(name)?'Campuses':'Cities';
  const key=fold(name),rank=highlights.indexOf(name);
  // Trail and garden guides lead with the attraction. A few city pins
  // also end with a disambiguating state, country or island.
  const subjectFirst=popularSights.some(p=>p[2]===name)||
    / · (California|Oregon|Jamaica|Costa Rica|Chile|Bahia|Egypt|Goa|Penang|Bali|Santorini)$/.test(name);
  return {...entrance,name,subjectFirst,placeFirst:!subjectFirst,loc:[lat,lon],category,key,rank:rank<0?Infinity:rank};
}).sort((a,b)=>a.rank-b.rank||a.key.localeCompare(b.key));
// Keep a station plan findable even before the local map tiles load.
destinations.splice(1,0,station);
// Keep only searchable pins here. Travel loads the selected site's depth and wildlife.
const dives=diveSites.map(([dive,name,lat,lon])=>({dive,name,
  loc:divePin(dive,lat,lon),
  key:fold('underwater ocean marine fish diving dive buceo '+name),category:'Underwater'}));
destinations.push(...dives);
// The centre of a pyramid is inside solid masonry. A named map pin at
// the monument opens the existing visitor station for explicit travel.
const pyramidPins=authored.filter(p=>p.artId?.startsWith('giza-')&&outdoorArt[p.artId]?.model==='pyramid')
  .map(item=>({item,pos:project(...item.view.art),aliases:new Set([item.name,...(outdoorArt[item.artId].mapAliases||[])].map(fold))}));
function pyramidMatch(p){
  if(!p.loc||p.entry||p.artId)return;
  const name=fold(p.title||p.name||'');
  return pyramidPins.find(q=>q.aliases.has(name)&&metres(q.item.view.art,p.loc)<1000)?.item;
}
function streetTile(level,i,j){
  const count=2**level;
  const img=new Image();
  img.alt='';img.draggable=false;img.referrerPolicy='origin';
  img.src='https://tile.openstreetmap.org/'+level+'/'+((i%count+count)%count)+'/'+j+'.png';
  return img;
}

function project(lat,lon){
  const a=Math.max(-85,Math.min(85,lat));
  return [(lon+180)/360,(1-Math.asinh(Math.tan(a*rad))/Math.PI)/2];
}
// Popular and Travel for me use one public starting point per area.
// Match ?start=&look= in the projected street frame. Pitches are in radians
// from those walks, including Wang's authored camera and the Campanile height.
function walk(areaId,name,loc,look,pitch){
  const [x,z]=project(...loc),[tx,tz]=project(...look);
  return {areaId,name,loc,yaw:Math.atan2(tx-x,tz-z),view:{pitch},resume:true,outdoor:true,placeFirst:true};
}
function landmarkWalk(areaId,name,id){
  const {view,center,approachFocus,pitch}=outdoorArt[id]??{};
  const target=approachFocus??center;
  if(!validPoint(view)||!validPoint(target))return null;
  return walk(areaId,name,view,target,pitch);
}
function validPoint(p){
  return Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
}
function routeWalk(areaId,name,route){
  if(!validPoint(route?.loc)||!Number.isFinite(route.yaw))return null;
  const {loc,yaw,view}=route;
  return {areaId,name,loc,yaw,view,resume:true,outdoor:true,placeFirst:true};
}
// Share the office sidewalk, bearing and pitch with the authored 1515 Third Street route.
const office=authored.find(p=>p.title==='1515 Third Street'&&!p.artId);
const sfStart=routeWalk('sf-mission-bay','San Francisco · OpenAI',office);
const valencia=walk('sf-valencia','San Francisco · Valencia Street',[37.759566,-122.421489],[37.759566,-122.421521],.03);
const sfQuery=key=>/^(sf|san francisco)( ca| california)?( usa| united states)?$/.test(key);
// The regional walk coordinates are the public views and targets from the
// named art-index records. Keep model imports in the local street tiles.
// Kyoto uses the reviewed west approach, 30 m west and 1.8 m south.
// Label every Popular stop “Place · Landmark”. Deduplicate by city before
// pagination. Travel for me draws from every page.
// Keep the Popular stop bound to the street entry even if its display name changes.
const wangResidence=authored.find(p=>p.siteId==='huzhou-qiusong');
// Southeast public approach. Keep the full pair clear of the avatar.
// Country and city queries use the same walk as Popular, not a centroid.
const pyongyangQuery=key=>/^(north korea|dprk|pyongyang( north korea)?|north korea pyongyang|mansudae( grand monument)?|평양|만수대|조선민주주의인민공화국)$/.test(key);
// Match the Dev-only visit loader in streets.js. Each camera is outdoors.
// Use the same stop for Popular, Travel for me and landmark searches.
const monumentWalks=typeof document!=='undefined'&&document.getElementById('dev-version')?[
  ['athens',walk('athens-hephaisteion','Athens · Temple of Hephaestus',[37.97557275,23.7216223],[37.975604,23.7214117],-.138),'hephaisteion theseion agora athens greece ναός ηφαίστου αθήνα'],
  ['chichen-itza',walk('chichen-itza-castillo','Chichén Itzá · El Castillo',[20.68368,-88.56886],[20.6829916,-88.5686418],-.155),'kukulcan kukulkan temple of kukulcan yucatan pyramid mexico'],
  ['delhi',walk('delhi-qutb-minar','Delhi · Qutb Minar',[28.5238056,77.1850791],[28.52441673,77.1854509],-.362),'qutub minar qutab new delhi india क़ुतुब मीनार'],
]:[];
const companionWalks=new Map();
for(const [,stop] of monumentWalks){
  const other=walk(...monumentNeighbors[stop.areaId]);
  companionWalks.set(stop.areaId,other);
  companionWalks.set(other.areaId,stop);
}
// Independently selectable stops beyond the city anchor. Keep each published
// route ID stable when the list is shuffled or a neighboring site is added.
const districtStops=monumentWalks.length?[
  ["visit-q2094507","Athens · Monument of the Eponymous Heroes",[37.97494283,23.72245671],[37.97507462,23.72239153],0.16,[["G",[[-2.22,-11.34,4.44,11.34,"North precinct"],[-2.22,0,4.44,11.34,"South precinct"]]]],"visit-q2405583"],
  ["visit-q2405583","Athens · Temple of Ares",[37.97534852,23.72290401],[37.9755307,23.72274879],0.15,[["G",[[-18.07,-8.295,36.14,16.59,"Peristyle"],[-8.15,-3.77,13.73,7.54,"Cella"],[5.58,-3.77,6.22,7.54,"East porch"],[-12.47,-3.77,4.32,7.54,"West porch"]]]],"visit-q2872376"],
  ["visit-q2872376","Athens · Altar of the Twelve Gods",[37.975687,23.722833],[37.9758,23.7228],0.21,[["G",[[-3,-2.1,7,3.3,"Enclosure sill"],[-0.6,1.45,1.2,0.58,"Inscribed base"]]]],"visit-q2094507"],
  ["visit-q24204674","Athens · Southeast Temple",[37.974157,23.724194],[37.97402683,23.72423108],-0.15,[["G",[[-6.1,-10.3,12.2,6.5,"Pronaos"],[-5.6,-3.8,11.2,14.1,"Cella"]]]],"visit-q1349784"],
  ["visit-q1349784","Athens · City Eleusinion",[37.973596,23.724661],[37.973557,23.724868],-0.14,[["G",[[-11.9,-21.7,9.4,12.3,"North enclosure"],[-11.9,-6.3,4,5.5,"Propylon"],[-7.9,-6.3,10.9,11.9,"Temple"],[-7.9,5.6,10.9,6.5,"Temple porch"],[3,-6.3,9.3,18.4,"Votive terrace"],[-11.9,12.1,23.7,17.8,"Sacred court"],[-9.1,29.9,20.9,7.4,"South stoa"]]]],"visit-q24204674"],
  ["visit-q2253987","Chichén Itzá · El Caracol",[20.67937344,-88.57114078],[20.67929991,-88.5709335],-0.17,[["Plataforma",[[-36,-29,82,52,"Explanada"]]],["Galerías",[[-12,-12,24,24,"Terraza"],[-7.6,-7.6,15.2,15.2,"Galería exterior","round"],[-4.74,-4.74,9.48,9.48,"Galería interior","round"]]],["Observatorio",[[-2.58,-2.58,5.16,5.16,"Cámara de observación","round"]]]],"visit-w49475779"],
  ["visit-w49475779","Chichén Itzá · Templo de los Tableros Esculpidos",[20.67867791,-88.57081866],[20.6785488,-88.57053278],-0.1,[["Columnata",[[-8.2,-3,16.4,10.5,"Sala de columnas"],[-4.3,7.5,8.6,2.4,"Pasaje abovedado"]]],["Plataforma",[[-8.5,-3,17,9.9,"Azotea"],[-3.3,6.9,6.6,3.1,"Escalinata"]]],["Templo",[[-6.25,-16.6,12.5,4,"Santuario"],[-6.25,-12,12.5,3.9,"Pórtico"],[-8.5,-8.1,17,5.1,"Atrio"]]]],"visit-q2253987"],
  ["visit-q2891038","Athens · Altar of Zeus Agoraios",[37.975128,23.722623],[37.9751425,23.7225123],.19,[["G",[[-4.57,-2.28,8.25,4.56,"Altar platform"],[3.68,-1.85,.94,3.7,"Marble steps"]]]],"visit-q739798"],
  ["visit-w49475770","Chichén Itzá · Tzompantli",[20.684235,-88.569087],[20.6843158,-88.5693466],-0.05,[["Plataforma",[[-12.5,-28.3,12,56,"Muro de los cráneos"],[-0.5,-8.2,11.2,17,"Terraza oriental"],[10.7,-3.4,2.8,7.4,"Escalinata"]]]],"visit-w49475773"],
  ["visit-w49475773","Chichén Itzá · Plataforma de las Águilas y los Jaguares",[20.683919,-88.569292],[20.6840415,-88.5693274],-0.055,[["Plataforma",[[-4.35,-4.32,8.7,8.64,"Terraza"],[-2.1,4.32,4.2,1.85,"Sur"],[-2.1,-6.17,4.2,1.85,"Norte"],[4.35,-2.1,1.85,4.2,"Este"],[-6.2,-2.1,1.85,4.2,"Oeste"]]]],"visit-w49475770"],
  ["visit-w49475767","Chichén Itzá · Plataforma de Venus",[20.683828,-88.568262],[20.6839904,-88.5683126],-0.065,[["Plataforma",[[-7.3,-8,14.6,16,"Terraza"],[-3.55,8,7.1,2.74,"Sur"],[-3.55,-10.74,7.1,2.74,"Norte"],[7.3,-3.55,2.74,7.1,"Este"],[-10.04,-3.55,2.74,7.1,"Oeste"]]]],"visit-w49475773"],
  ["visit-q2597058","Chichén Itzá · Cenote Sagrado",[20.687415,-88.56773],[20.6877252,-88.5677175],0.18,[["Mirador",[[-5,23,10,8,"Mirador del cenote"]]]],"visit-w1534654181"],
  ["visit-w1534654181","Chichén Itzá · Gran Museo de Chichén Itzá",[20.689881,-88.568309],[20.689933,-88.5685179],-0.08,[["Planta baja",[[39,-23,21,38,"Vestíbulo"],[39,-38,21,15,"Sala multimedia"],[-67,-38,13,25.5,"Talleres"],[-54,-38,12,25.5,"Depósito"],[-42,-38,12,25.5,"Administración"],[21,3,18,12,"Sanitarios"],[-8,15,29,13,"Sala interactiva"],[-30,-38,17.25,13.67,"Intercambio"],[-12.75,-38,17.25,13.67,"Cerámica"],[4.5,-38,17.25,13.67,"Flora y fauna"],[21.75,-38,17.25,13.67,"Bienvenida"],[-30,-24.33,17.25,13.67,"Cenote Sagrado"],[-12.75,-24.33,17.25,13.67,"Cosmovisión"],[4.5,-24.33,17.25,13.67,"Escritura"],[21.75,-24.33,17.25,13.67,"Juego de Pelota"],[-30,-10.66,17.25,13.67,"Astronomía"],[-12.75,-10.66,17.25,13.67,"Arquitectura"],[4.5,-10.66,17.25,13.67,"Desarrollo urbano"],[21.75,-10.66,17.25,13.67,"Pintura mural"],[-30,3,22,3.5,"Producción"],[-8,3,29,12,"Galería sur"]]]],"visit-q2597058"],
  ["visit-q62915972","Delhi · Alai Minar",[28.52554,77.185375],[28.5258006,77.1853476],-0.33,[["G",[[-14.5,-14.5,29,29,"South entrance","round"],[-1.3,5.5,2.6,2.6,"Landing","round"]]],["L1",[[-10.5,-10.5,21,21,"Spiral ramp","round"],[-1.3,5.5,2.6,2.6,"Landing","round"]]],["L2",[[-10.5,-10.5,21,21,"Spiral ramp","round"],[-1.3,5.5,2.6,2.6,"Landing","round"]]],["L3",[[-10.5,-10.5,21,21,"Spiral ramp","round"],[-1.3,5.5,2.6,2.6,"Landing","round"]]],["Crown",[[-10.5,-10.5,21,21,"Crown","round"]]]],"visit-q65065419"],
  ["visit-q65065419","Delhi · Tomb of Imam Zamin",[28.524073,77.185892],[28.5242006,77.1858815],-0.3,[["G",[[-3.8,-3.8,7.6,7.6,"Tomb chamber"]]]],"visit-n11773168183"],
  ["visit-w1267633671","Delhi · Smith’s Folly",[28.523992,77.186467],[28.5239795,77.1865605],-0.25,[["G",[[-3.2,-3.2,6.4,6.4,"Cupola","round"]]]],"visit-n11773168183"],
  ["visit-n11773168183","Delhi · Sanderson’s Sundial",[28.524186,77.186356],[28.5242267,77.1863566],0.03,[["G",[[-2,-2,4,4,"Sundial garden"]]]],"visit-w1267633671"],
  ["visit-w601731295","Delhi · Tomb of Mohammad Quli Khan",[28.522508,77.187299],[28.5224743,77.1869714],-0.15,[["G",[[-15.4,-15.4,30.8,30.8,"Garden terrace","octagon"],[-3.15,-3.15,6.3,6.3,"Tomb chamber"]]],["B1",[[-3.15,-3.15,6.3,6.3,"Burial chamber"],[-1.21,-15.24,2.42,12.1,"North passage"]]],["T",[[-7,-7,14,14,"Upper terrace","octagon"]]]],"visit-w1267633671"],
  ["visit-q9087412","Athens · Tholos",[37.9748722,23.7222043],[37.9748722,23.7219393],0.09,[["G",[[-9.3,-9.3,18.6,18.6,"Dining hall","round"]]]],"visit-q751024"],
  ["visit-q751024","Athens · New Bouleuterion",[37.975012,23.721996],[37.9751399,23.7218226],0.09,[["G",[[-8.48,-13.67,14.1,27.34,"Council chamber"],[5.62,-13.67,2.87,27.34,"Porch"]]]],"visit-q739798"],
  ["visit-q739798","Athens · Metroon",[37.975216,23.722357],[37.975216,23.722092],0.09,[["G",[[-16.66,-20,25.7,14.65,"North hall"],[-10.6,-5.35,19.64,11.25,"Sanctuary"],[-8.94,5.9,17.98,7.1,"Archive"],[-8.94,13,17.98,7.4,"South room"],[9.04,-20,4.72,40.4,"Colonnade"]]]],"visit-q751024"],
  ["visit-q3142437","Athens · Temple of Apollo Patroos",[37.975557,23.722389],[37.975557,23.722124],0.09,[["G",[[-8.71,-2.4,12.41,10.11,"Cella"],[-8.71,-7.7,12.41,5.3,"North chamber"],[3.7,-7.7,5.01,15.41,"Porch"]]]],"visit-q331355"],
  ["visit-q331355","Athens · Stoa of Zeus Eleutherios",[37.975796,23.722394],[37.975832,23.72214],0.09,[["G",[[0,-24.13,15.93,11.6,"North wing"],[0,-12.53,11.48,22.27,"Portico"],[0,9.74,17.07,11.34,"South wing"],[-16.66,-10.85,16.66,16.87,"West annex"]]]],"visit-q3142437"],
  ["visit-w49475777","Chichén Itzá · El Osario",[20.6812,-88.570636],[20.6813984,-88.5708225],-0.22,[["Cueva",[[-3.1,-2.7,6.2,5.4,"Cueva funeraria"]]],["Templo",[[-4.1,-3.5,8.2,5.4,"Santuario"],[-4.1,1.9,8.2,2.1,"Pórtico"]]]],"visit-w413209133"],
  ["visit-w49475787","Chichén Itzá · Casa Colorada (Chichanchob)",[20.68018825,-88.57173861],[20.6801538,-88.5715306],-0.2,[["Terraza",[[-11.25,3.4,22.5,3.9,"Terraza"]]],["Chichanchob",[[-7.35,0.1,14.7,2.7,"Vestíbulo"],[-7.35,-3.3,4.5,2.85,"Cámara poniente"],[-2.32,-3.3,4.64,2.85,"Cámara central"],[2.85,-3.3,4.5,2.85,"Cámara oriente"]]]],"visit-w49475786"],
  ["visit-w49475786","Chichén Itzá · Casa del Venado",[20.68034121,-88.57205839],[20.6805251,-88.5720134],-0.19,[["Casa del Venado",[[-6.35,0.05,12.7,2.35,"Vestíbulo"],[-6.35,-3,3.85,2.55,"Cámara occidental"],[-1.96,-3,3.92,2.55,"Cámara central"],[2.5,-3,3.85,2.55,"Cámara oriental"]]]],"visit-w49475787"],
  ["visit-w413209131","Chichén Itzá · Plataforma de Venus del Osario",[20.68117091,-88.57044334],[20.6812529,-88.5704041],-0.03,[["Plataforma de Venus",[[-3.27,-3.18,6.54,6.36,"Plataforma"]]]],"visit-w413209133"],
  ["visit-w413209133","Chichén Itzá · Plataforma Redonda",[20.68122111,-88.57055054],[20.6813031,-88.5705113],0.06,[["Plataforma Redonda",[[-4.36,-4.36,8.72,8.72,"Patio circular","round"]]]],"visit-w413209131"],
  ["visit-q2747176","Athens · South Stoa I",[37.97419,23.72359],[37.974046,23.72341],0.1,[["G",[[-5.06,-5.22,5.06,5.22,"Dining room 1"],[-10.12,-5.22,5.06,5.22,"Dining room 2"],[-15.18,-5.22,5.06,5.22,"Dining room 3"],[-20.24,-5.22,5.06,5.22,"Dining room 4"],[-25.3,-5.22,5.06,5.22,"Dining room 5"],[-30.36,-5.22,5.06,5.22,"Dining room 6"],[-35.42,-5.22,5.06,5.22,"Dining room 7"],[-40.48,-5.22,5.06,5.22,"Dining room 8"],[-45.54,-5.22,5.06,5.22,"Dining room 9"],[-50.6,-5.22,5.06,5.22,"Dining room 10"],[-55.66,-5.22,5.06,5.22,"Dining room 11"],[-60.72,-5.22,5.06,5.22,"Dining room 12"],[-65.78,-4.36,5.06,4.36,"Dining room 13"],[-70.84,-3.25,5.06,3.25,"Dining room 14"],[-75.9,-2.13,5.06,2.13,"Dining room 15"],[-24.4,-13.48,24.4,8.25,"East colonnade"],[-38,-10.52,13.6,5.3,"Central colonnade"],[-55,-6.78,17,1.56,"West colonnade"]]]],"visit-w145662890"],
  ["visit-w145662890","Athens · Southeast Fountain House",[37.974072,23.723793],[37.97397985,23.72378835],0.1,[["G",[[-9,-3,4.35,6,"West basin"],[-4.65,-3,9.3,6,"Drawing hall"],[4.65,-3,4.35,6,"East chamber"]]]],"visit-q3321024"],
  ["visit-q24204680","Athens · East Building",[37.97432,23.72353],[37.9743319,23.72376695],0.1,[["G",[[0,-20.5,6.26,41,"East hall"],[-6.26,-20.5,6.26,8.1,"North room"],[-6.26,-12.4,6.26,8.15,"Second room"],[-6.26,-4.25,6.26,8.5,"Central stair"],[-6.26,4.25,6.26,8.15,"Exedra"],[-6.26,12.4,6.26,8.1,"Water room"]]]],"visit-w145662890"],
  ["visit-q5727966","Athens · Library of Pantainos",[37.974465,23.724064],[37.9744202,23.7243891],0.1,[["G",[[-6.75,-9.3,13.5,20,"Marble courtyard"],[6.75,-8.9,13.45,11.45,"Reading room"],[-12,-9.3,5.25,10.3,"West entrance"],[-15.4,-13.72,8.65,4.42,"West workshop"],[-6.75,-15.65,12.7,6.35,"North stoa"],[6,-14.46,12.4,5.25,"North shops"],[18.4,-12.4,9.05,3.18,"East shops"],[27.46,-9.49,45.48,3.88,"Street colonnade"],[-4,10.7,8,4.55,"South gallery"]]]],"visit-q3321024"],
  ["visit-q3321024","Athens · Athenian Mint",[37.97399,23.724145],[37.97394235,23.723996],0.1,[["G",[[-7.6,-6.4,5.5,5.85,"West workroom"],[-7.6,-0.55,5.5,6.95,"Bronze workshop"],[-2.1,-6.4,9.7,12.8,"Mint courtyard"]]]],"visit-w145662890"],
  ["visit-w818709479","Delhi · Alauddin Khalji’s Tomb and Madrasa",[28.52435,77.184523],[28.52393,77.184523],-0.13,[["G",[[-9.7,-31,36,35,"College court"],[-12.25,8,10.7,12,"West chamber"],[-1.55,8,13.6,12,"Alauddin Khalji’s tomb"],[12.05,8,10.7,12,"East chamber"],[-16.4,20,42.8,7.6,"South passage"],[-17.3,-31,7.6,5,"Madrasa cells"],[-17.3,-26,7.6,5,"Madrasa cells"],[-17.3,-21,7.6,5,"Madrasa cells"],[-17.3,-16,7.6,5,"Madrasa cells"],[-17.3,-11,7.6,5,"Madrasa cells"],[-17.3,-6,7.6,5,"Madrasa cells"],[-17.3,-1,7.6,5,"Madrasa cells"]]]],"visit-q4150017"],
  ["visit-q4150017","Delhi · Adham Khan’s Tomb",[28.522839,77.182156],[28.5230665,77.1819549],-0.22,[["G",[[-16,-16,32,32,"Verandah","octagon"],[-6.65,-6.65,13.3,13.3,"Tomb chamber","octagon"]]]],"visit-w818709479"],
  ["visit-q6123216","Delhi · Jahaz Mahal",[28.514323,77.178732],[28.5142994,77.1785243],-0.2,[["G",[[-11,-12.7,22,4.5,"North gallery"],[-11,8.2,22,4.5,"South gallery"],[6,-8.2,5,16.4,"East gallery"],[-11,-8.2,17,16.4,"Court"],[6,-2,5,4,"East gate"],[-11,-2,3,4,"West prayer niche"]]],["T",[[-11,-12.7,22,4.44,"North terrace"],[-11,8.26,22,4.44,"South terrace"],[5.86,-8.26,5.14,16.52,"East terrace"],[-11,-8.26,4,10.41,"West pavilion"]]]],"visit-w1594542672"],
  ["visit-w1594542670","Delhi · Shamsi Talab Pavilion",[28.513189,77.176811],[28.513232,77.176992],-0.1,[["G",[[-2.28,-7.56,15.12,15.12,"Lake terrace"],[2.28,-3,6,6,"Pavilion"],[-8.62,-1.14,6.34,2.28,"Causeway"]]]],"visit-q6123216"],
  ["visit-w1594542672","Delhi · Mughal Jharna",[28.513252,77.179288],[28.513499,77.179168],0.14,[["G",[[-15.9,-22.8,33.8,34.5,"Water garden"],[-15,-21.4,16,5.65,"North pavilion"],[2.5,-2.9,9,5.55,"Baradari"],[17.86,-22.4,13.85,29,"East garden"]]]],"visit-q6123216"]
].map(([id,name,loc,look,pitch,roomLayout,next])=>({...walk(id,name,loc,look,pitch),roomLayout,next})):[];
for(const stop of districtStops)companionWalks.set(stop.areaId,districtStops.find(other=>other.areaId===stop.next));
// Keep Akihabara as the Tokyo city start. Search already has the crossing.
const crossing=routeWalk(shibuya.siteId,shibuya.name,shibuya);
const extraVisits=monumentWalks.length?[
  ...districtStops,
  ...monumentWalks.map(([,stop])=>{
    const site=companionWalks.get(stop.areaId);
    return {...site,name:stop.name.split(' · ')[0]+' · '+site.name};
  }),
  walk('delhi-iltutmish','Delhi · Tomb of Iltutmish',[28.525202,77.184790],[28.5251747,77.1845557],-.18),
  walk('itza-court','Chichén Itzá · Great Ball Court',[20.6840687495,-88.5701866966],[20.685062486,-88.569884942],-.055),
  walk('delhi-quwwat','Delhi · Quwwat-ul-Islam',[28.524771,77.185205],[28.524741,77.184876],-.16),
  walk('itza-tables','Chichén Itzá · Temple of the Great Tables',[20.683643,-88.56751],[20.683559,-88.567142],-.135),
  walk('monteriggioni-assunta','Monteriggioni · Santa Maria Assunta',[43.389923,11.223438],[43.39005765,11.2235983],-.19),
  walk('san-gimignano-collegiata','San Gimignano · Collegiata',[43.467738,11.043237],[43.4678131,11.04293975],-.21),
  walk('san-gimignano-torre','San Gimignano · Torre Grossa',[43.467865,11.042957],[43.46763,11.042923],-.5)
]:[];
for(const [id,other] of [['delhi-iltutmish','delhi-quwwat'],['itza-court','itza-warriors'],['delhi-quwwat','delhi-alai'],['itza-tables','itza-warriors'],['san-gimignano-collegiata','san-gimignano-torre'],['san-gimignano-torre','san-gimignano-collegiata'],['monteriggioni-assunta','san-gimignano-collegiata']]){
  const stop=extraVisits.find(p=>p.areaId===other);
  if(stop)companionWalks.set(id,stop);
}
// Follow the pedestrian plaza southeast to the historic portal, clear of the vehicle gap.
const jaffaGate=walk('jerusalem-jaffa-gate','Jerusalem · Jaffa Gate',[31.776718,35.227433],[31.7766282,35.2275435],-.14);
const areaWalks=[
  ['jerusalem',jaffaGate],
  ...taiwanPlaces.map(stop=>[stop.city,stop]),
  ['machu-picchu',routeWalk(machuPicchu.siteId,machuPicchu.name,machuPicchu)],
  ...monumentWalks,
  ['pyongyang',mansudaeWalk],
  // North footway on the Day 1 side. Look south-southeast across the
  // two foreground domes. Keep the independent street-address search.
  ['seattle',walk('amazon-spheres',t('map.amazonCampus','Seattle · Amazon Campus'),[47.616129592,-122.339507996],[47.615717266,-122.339364073],-.36)],
  ['berkeley',{...walk('uc-berkeley','UC Berkeley · Memorial Glade',[37.873015,-122.259835],[37.872060,-122.257832],-.154386),tier:0}],
  ['huzhou',routeWalk('huzhou-qiusong',wangResidence?.name,wangResidence)],
  ['tokyo',walk('tokyo-akihabara','Tokyo · Akihabara',[35.6995855,139.7711704],[35.6998020,139.7711927],-.243179)],
  ['paris',walk('paris-louvre','Paris · Cour Napoléon',[48.8603282,2.3365128],[48.861027,2.335859],-.06559)],
  ['giza',landmarkWalk('giza','Giza · Great Pyramid','giza-khufu')],
  ['san-francisco',sfStart],
  ['rio',walk('carioca-368659554','Rio de Janeiro · Passeio Público',[-22.91375569,-43.17605595],[-22.91379088,-43.17596614],-0.029)],
  ['seoul',walk('seoul','Seoul · Geunjeongjeon',[37.57788028,126.97695677],[37.5785445,126.9769904],-.19)],
  ['perth',walk('perth-cenotaph','Perth · Kings Park',[-31.9608004,115.8445099],[-31.9608419,115.8446559],-0.158)],

  ['stanford',walk('stanford','Stanford · Inner Quad',[37.4275971754,-122.1702151420],[37.427163,-122.170360],-.157919)],
  ['rome',walk('italia-52332687','Rome · Piazza Navona',[41.8991739,12.47303256],[41.89895619743591,12.473090397435895],-0.445)],
  ['accra',walk('savanna-169866122','Accra · Black Star Square',[5.54711702,-0.19253964],[5.546474450000001,-0.1924081],-0.166)],
  ['beijing',walk('beijing','Beijing · Hall of Supreme Harmony',[39.9154232515,116.3908301990],[39.9158956,116.3908139],-.155)],
  ['chicago',walk('chicago-cloud-gate','Chicago · Millennium Park',[41.882653,-87.623149],[41.88268156,-87.62331827],-.18)],
  ['wellington',walk('harbour-11467325410','Wellington · Botanic Garden',[-41.28186526,174.76812463],[-41.2819038,174.768122],-0.04)],
  ['los-angeles',walk('ucla','UCLA · Royce Hall',[34.072040,-118.4421759],[34.072483,-118.442182],-.169)],
  ['jaipur',walk('deccan-102878289','Jaipur · Jantar Mantar',[26.92429924,75.82512767],[26.9244807,75.82489335],-0.297)],

  ['washington-dc',landmarkWalk('dc-mall','Washington, DC · National Mall','dc-washington')],
  ['kyoto',walk('kyoto-fushimi','Kyoto · Fushimi Inari Taisha',[34.96711483,135.77232414],[34.967131,135.772653],-.19)],
  ['cape-town',walk('fynbos-ct4','Cape Town · Company’s Garden',[-33.92643862,18.41720643],[-33.92645108066385,18.417246581421765],-0.086)],
  ['palo-alto',routeWalk('palo-alto','Palo Alto · Caltrain Station',authored.find(p=>p.name==='Palo Alto · Caltrain Station'))],
  ['istanbul',walk('istanbul-109874498','Istanbul · Sultanahmet Square',[41.00716952,28.97663014],[41.0071133,28.976675677777777],-0.47)],
  ['davis',walk('uc-davis','UC Davis · Water Tower',[38.534844,-121.751103],[38.5350885,-121.750919],-.18)],
  ['mexico-city',walk('maguey-4143247400','Mexico City · UNAM sculpture walk',[19.31544947,-99.18330863],[19.3155314,-99.1833338],-0.13)],
  ['new-york',landmarkWalk('ny-liberty','New York · Liberty Island','ny-liberty')],

  ['wellesley',walk('wellesley','Wellesley · Wang Campus Center',[42.2941078,-71.3088709],[42.2942824,-71.3088070],-.154386)],
  ['florence',walk('italia-1280727034','Florence · Piazza della Signoria',[43.76930502,11.25582291],[43.7692849,11.2559034],-0.249)],
  ['mountain-view',routeWalk('mountain-view','Mountain View · Gradient Canopy',authored.find(p=>p.name==='Googleplex · Gradient Canopy'))],
  ['singapore',walk('straits-cenotaph','Singapore · Esplanade Park',[1.290497,103.853478],[1.29027413,103.85376036],-0.145)],
  ['pasadena',walk('caltech','Caltech · Beckman Mall',[34.138857,-118.125542],[34.139190,-118.125539],-.18)],
  ['chandigarh',walk('deccan-5790192353','Chandigarh · Capitol Complex',[30.75950871,76.80414741],[30.7596107,76.8040942],-0.321)],
  ['palm-beach',routeWalk('palm-beach-mar-a-lago','Palm Beach · Mar-a-Lago',authored.find(p=>p.title==='Mar-a-Lago'))],
  // Authored pedestrian views in the Ube, Oslo and Boston art records.
  ['ube',walk('ube-2259','Ube · Tokiwa Park',[33.9491192,131.2832701],[33.9491484,131.283334],.153166)],
  ['oslo',walk('oslo-ace-of-diamonds','Oslo · Ekebergparken',[59.89947928,10.76406531],[59.8995763,10.763965],.092)],
  ['boston',walk('boston-embrace','Boston · The Embrace',[42.3549996,-71.0644821],[42.3549357,-71.0643618],-.119)],
];
// Sample all Popular pages without replacement. Store only public stop IDs.
// Resolve each press against the live camera objects, even after a map reopen.
const luckyKey='world.lucky.ids.v1';
let luckyIds;
function luckyStop(centers,here){
  if(!luckyIds){
    luckyIds=[];
    try{
      const ids=JSON.parse(sessionStorage.getItem(luckyKey));
      if(Array.isArray(ids))luckyIds=ids;
    }catch{}
  }
  const active=new Set(centers.map(p=>p.areaId));
  const seen=new Set(luckyIds.filter(id=>active.has(id)));
  const last=luckyIds[luckyIds.length-1];
  const away=centers.filter(p=>metres(p.loc,here)>25);
  const pool=away.length?away:centers;
  let choices=pool.filter(p=>!seen.has(p.areaId));
  // Manual travel may leave only a nearby stop undrawn. Finish the deck first.
  if(!choices.length)choices=centers.filter(p=>!seen.has(p.areaId));
  if(!choices.length){
    seen.clear();
    choices=pool.filter(p=>p.areaId!==last);
    if(!choices.length)choices=pool;
  }
  const pick=choices[Math.floor(Math.random()*choices.length)];
  luckyIds=[...seen,pick.areaId];
  try{sessionStorage.setItem(luckyKey,JSON.stringify(luckyIds))}catch{}
  return pick;
}
const cityCenters=new Map();
for(const [city,stop] of areaWalks){
  if(stop&&!cityCenters.has(city))cityCenters.set(city,stop);
}
// Keep one anchor per city. The second SF office is a requested stop,
// independent of the default SF search result and the city coverage count.
const howard=walk('sf-foundry-square','San Francisco · Anthropic',[37.7883949,-122.3963326],[37.78840763,-122.3965062],-.18);
// Retain all shared coordinate links. Only Dev can opt into the recent subset.
const recentWalks=[],recentDeck=[];
for(const [city,id,name,loc,look,pitch] of [
  ["kyoto","recent-inari-otori","Fushimi Inari · First Torii",[34.96705195,135.77101484],[34.96704328,135.77115404],-0.16],
  ["new-york","recent-libertyinfo","Liberty Island Visitor Information Center",[40.69035388,-74.04637636],[40.6904293,-74.04644072],-0.08],
  ["cape-town","recent-q1419469","Iziko South African National Gallery",[-33.92888427,18.41704389],[-33.92897959,18.41717455],-0.08],
  ["singapore","recent-victoriasg","Victoria Concert Hall",[1.2881874,103.8518156],[1.2882235,103.8517641],-0.08],
  ["rome","recent-q1192577","Sant’Agnese in Agone",[41.898792,12.472862],[41.898785,12.472754],-0.08],
  ["chicago","recent-exelonnw","Northwest Exelon Pavilion",[41.88419769,-87.62238986],[41.88416179,-87.62238801],-0.08],
  ["stanford","recent-building-10","Building 10 · Covered Passage",[37.42759703,-122.16948157],[37.4277675,-122.1694175],-0.08],
  ["kyoto","recent-q510674","JR Inari Station",[34.9670771,135.7709107],[34.9670771,135.77089371],-0.08],
  ["beijing","recent-zhongyoumen","Central Right Gate · 中右门",[39.91604148,116.38987372],[39.91576312,116.38988436],-0.08],
  ["berkeley","recent-roda","Roda Theatre",[37.871043203,-122.269586406],[37.87112295,-122.269603253],-0.08],
  ["beijing","recent-zhongzuomen","Central Left Gate · 中左门",[39.91553001,116.39172966],[39.91580837,116.39171902],-0.08],
  ["jaipur","recent-alberthall","Albert Hall Museum",[26.91166319,75.81995913],[26.91168823,75.81984154],-0.08],
  ["davis","recent-mondavi","Mondavi Center · Jackson Hall",[38.53441284,-121.74855675],[38.5343738,-121.74878094],-0.08],
  ["boston","recent-w24677646","Boston Common Visitor Information Center",[42.3553717,-71.0636988],[42.3554141,-71.0637954],-0.08],
  ["beijing","recent-zhonghedian","Hall of Central Harmony · 中和殿",[39.9163908,116.39090519],[39.91638854,116.39079396],-0.08],
  ["beijing","recent-baohedian","Hall of Preserving Harmony · 保和殿",[39.916847344,116.390774614],[39.917026941,116.390768417],-0.14],
  ["mountain-view","recent-google-store","Google Store · West Entrance",[37.42176075,-122.08077525],[37.4217445,-122.0807166],-0.12],
  ["chandigarh","recent-archchd","Chandigarh Architecture Museum",[30.74832213,76.78674124],[30.74822719,76.78682035],-0.08],
  ["kyoto","recent-heisei","Kyoto National Museum · Heisei Chishinkan",[34.99021366,135.77254757],[34.99033958,135.77255504],-0.08],
  ["berkeley","recent-peets","Peet’s Theatre",[37.871057061,-122.269501891],[37.871173846,-122.269526564],-0.08],
  ["perth","recent-q4796833","Art Gallery of Western Australia",[-31.95030191,115.86065355],[-31.95038187,115.86071251],-0.08],
  ["pasadena","recent-glanville","Glanville Courtyard",[34.13921824,-118.12708139],[34.13919937,-118.12676489],-0.08],
  ["accra","recent-south-stands","Black Star Square · South Stands",[5.54661234,-0.19276792],[5.546532822,-0.193072186],-0.08],
  ["rio","recent-q10333874","Museu do Amanhã",[-22.89492404,-43.17973348],[-22.89483118,-43.1796968],-0.08],
  ["san-francisco","recent-thrive","Golden State Shop",[37.768483,-122.38790628],[37.76851941,-122.38793955],-0.08],
  ["wellington","recent-q9292226","Wellington Museum",[-41.28518422,174.77822971],[-41.28519098,174.77817062],-0.08],
  ["wellesley","recent-wang-north","Wang Campus Center · North Forum",[42.2948609,-71.3092085],[42.2947754021,-71.3091562986],-0.08],
  ["los-angeles","recent-q105242136","Kaplan Hall",[34.07107951,-118.44117592],[34.07113494,-118.44117592],-0.08],
  ["jaipur","recent-mubarak","Mubarak Mahal · Historic Textile Gallery",[26.92563065,75.82380907],[26.92573256,75.82361568],-0.08],
  ["oslo","recent-w991730820","Ekeberg Pavilion",[59.89872143,10.76171001],[59.89875239,10.76163097],-0.08],
  ["tokyo","recent-q1956181","Tokyo Metropolitan Theatre",[35.730136,139.708546],[35.730175,139.708446],-0.08],
  ["paris","recent-q1710369","Église Notre-Dame-de-Lorette",[48.8760243,2.3387823],[48.876138,2.33882245],-0.08],
  ["paris","recent-q2316919","St. Albertus Magnus",[48.868796,2.277672],[48.868815,2.277595],-0.08],
  ["chandigarh","recent-q65337156","Le Corbusier Centre",[30.73001776,76.79945994],[30.72990238,76.79948097],-0.08],
  ["palo-alto","recent-q7128498","Palo Alto Art Center",[37.44429564,-122.13892578],[37.44419763,-122.13892578],-0.08],
  ["pasadena","recent-castlegr","Castle Green",[34.14395892,-118.14900041],[34.14387901,-118.14936519],-0.08],
  ["accra","recent-q1967472","National Museum of Ghana",[5.56040342,-0.2063345],[5.56048371,-0.20634407],-0.08],
  ["wellesley","recent-wfl","Wellesley Free Library",[42.296579376,-71.290538494],[42.296611608,-71.290559966],-0.08],
  ["paris","recent-q656296","Jeu de Paume",[48.86601587,2.32346616],[48.86597433,2.32359245],-0.08],
  ["rome","recent-q3868182","Museo di Roma in Trastevere",[41.88992682,12.46903796],[41.88998056,12.46899911],-0.08],
  ["giza","recent-q23977421","Valley Temple of Khafre",[29.97486245,31.13868177],[29.97486245,31.13852084],-0.08],
  ["seoul","recent-semoca","Seoul Museum of Craft Art · Information Building",[37.5764449,126.98330155],[37.57656322,126.98324776],-0.08],
  ["chicago","recent-q4796889","Art Institute of Chicago",[41.879559,-87.624198],[41.87956078,-87.62405366],-0.08],
  ["berkeley","recent-california-hall","California Hall",[37.87150977,-122.26030567],[37.871613087,-122.260266742],-0.08],
  ["beijing","recent-qianqingmen","Gate of Heavenly Purity · 乾清门",[39.91749498,116.390721899],[39.917784147,116.390712472],-0.08],
  ["beijing","recent-zuoyimen","Left Wing Gate · 左翼门",[39.915110663,116.391580069],[39.915447339,116.391568755],-0.08],
  ["davis","recent-eps","Earth and Physical Sciences",[38.53559307,-121.75152569],[38.53552985,-121.75150374],-0.08],
  ["oslo","recent-w115901299","Lunds hus",[59.89859828,10.75984551],[59.89859828,10.75975925],-0.08],
  ["ube","recent-tokiwamuseum","Tokiwa Museum",[33.94860784,131.28205732],[33.94854146,131.28193496],-0.08],
  ["perth","recent-aspects","Aspects of Kings Park",[-31.9602633,115.8433541],[-31.9602582,115.8432696],-0.08],
  ["wellington","recent-begonia","Begonia House · Picnic Café",[-41.28092603,174.7695067],[-41.28097311,174.76948321],-0.08],
  ["tokyo","recent-akizuki","秋月電子通商 · Akizuki Denshi",[35.69939178,139.76982799],[35.69936983,139.76982606],-0.08],
  ["los-angeles","recent-kerckhoff","Kerckhoff Hall",[34.07048941,-118.44330719],[34.07048941,-118.44348013],-0.08],
  ["tokyo","recent-q5363328","Radio Kaikan",[35.69813877,139.77195226],[35.69810277,139.77195135],-0.08],
  ["seattle","recent-q21015906","Day 1",[47.61580048,-122.33990385],[47.615836,-122.33996398],-0.08],
  ["berkeley","recent-bplcentral","Berkeley Public Library · Central Library",[37.868259487,-122.26880101],[37.868135282,-122.268776013],-0.08],
  ["seattle","recent-w36869314","Westlake Center",[47.6114912,-122.3374378],[47.6116859,-122.3371971],-0.08],
  ["stanford","recent-anderson","Anderson Collection at Stanford University",[37.43364665,-122.17042526],[37.43367725,-122.17053871],-0.08],
  ["stanford","recent-cantor","Cantor Arts Center",[37.432935,-122.17034808],[37.43298937,-122.1706072],-0.08],
  ["berkeley","recent-starr","C. V. Starr East Asian Library",[37.87357388,-122.25998007],[37.87356734,-122.26000847],-0.08],
  ["berkeley","recent-mclaughlin","McLaughlin Hall",[37.873885,-122.258668],[37.87386,-122.258782],-0.08],
  ["seattle","recent-space-needle","Space Needle",[47.62031315,-122.34931333],[47.62037109,-122.34931333],0],
  ["seattle","recent-w360389738","SIFF Cinema Downtown",[47.61370356,-122.34135747],[47.61407242,-122.34124482],-0.08],
  ["seattle","recent-w44130342","Nordstrom Downtown Seattle",[47.61191994,-122.33616061],[47.61194749,-122.33618574],-0.08],
  ["seattle","recent-q1384356","Museum of Pop Culture",[47.62168503,-122.34886778],[47.62167799,-122.34872155],-0.08],
  ["seattle","recent-westinsea","Westin Seattle",[47.6132061,-122.33814162],[47.61356112,-122.3381872],-0.08],
  ["seattle","recent-w37056442","Seattle Central Library",[47.60650235,-122.33318129],[47.6065307,-122.3331133],-0.08],
  ["seattle","recent-q3363536","Paramount Theatre",[47.61356021,-122.33175337],[47.61353785,-122.33173227],-0.08],
  ["beijing","recent-kunninggong","Palace of Earthly Tranquility · 坤宁宫",[39.919217704,116.390647119],[39.919313015,116.39070291],-0.08],
  ["beijing","recent-jiaotaidian","Hall of Union · 交泰殿",[39.91895366,116.39052089],[39.91908237,116.39064611],-0.08],
  ["mountain-view","recent-q964035","Computer History Museum",[37.4146355,-122.0774777],[37.4145538,-122.0774308],-0.08],
  ["rome","recent-q1090910","Museo di Roma · Palazzo Braschi",[41.89781766,12.47283209],[41.89774953,12.47283759],-0.08],
  ["wellington","recent-q915603","Museum of New Zealand Te Papa Tongarewa",[-41.2904811,174.781256],[-41.2904395,174.7813889],-0.08],
  ["singapore","recent-sgcity","National Gallery Singapore",[1.29119368,103.85199171],[1.29103237,103.85185733],-0.08],
  ["seoul","recent-q486449","National Folk Museum of Korea",[37.58133855,126.97855645],[37.5814942,126.97856427],-0.08],
  ["perth","recent-q4719402","State Library of Western Australia",[-31.94939649,115.86076727],[-31.94927076,115.86077072],-0.08],
  ["seattle","recent-q65052357","re:Invent",[47.616428,-122.339232],[47.616438,-122.339153],-0.08],
  ["seattle","recent-q21015905","Doppler",[47.61515344,-122.33864225],[47.615118,-122.33858202],-0.08],
  ["seattle","recent-w379950576","SEA45 Meeting Center",[47.61518755,-122.33866557],[47.61526438,-122.33879603],-0.08],
  ["seattle","recent-w893842128","Frontier",[47.61682627,-122.34059353],[47.61675232,-122.34069076],-0.08],
  ["seattle","recent-w584763257","The Summit",[47.616603,-122.339305],[47.616638,-122.339366],-0.08],
  ["san-francisco","recent-mbsfpl","Mission Bay Branch Library",[37.775491224,-122.393122132],[37.775468076,-122.393145561],-0.08],
  ["seattle","recent-q7924349","Via6",[47.61548718,-122.34036193],[47.61543598,-122.34042894],-0.08],
  ["","recent-aicc","Accra International Conference Centre",[5.55386122,-0.19368268],[5.55395417,-0.19359756],-0.08],
  ["","recent-taihemen","Gate of Supreme Harmony · 太和门",[39.9132006,116.39110202],[39.91387293,116.39098341],-0.08],
  ["","recent-brower","David Brower Center",[37.869535357,-122.266577497],[37.869451157,-122.266559883],-0.08],
  ["","recent-bymca","Downtown Berkeley YMCA",[37.869186737,-122.269833369],[37.869272013,-122.269849647],-0.08],
  ["","recent-magnes","The Magnes Collection of Jewish Art and Life",[37.869592723,-122.266843874],[37.869642386,-122.266854021],-0.08],
  ["","recent-q20981944","Iziko Slave Lodge",[-33.9249416,18.42028861],[-33.92496517,18.42032131],-0.08],
  ["","recent-q3112812","Government Museum and Art Gallery",[30.74893769,76.78703873],[30.74902787,76.7871949],-0.08],
  ["","recent-nhchd","Natural History Museum",[30.74840643,76.7858549],[30.74833492,76.78584664],-0.08],
  ["","recent-q2963292","Chicago Architecture Center",[41.888129,-87.623765],[41.888066,-87.623766],-0.08],
  ["","recent-caa","Chicago Athletic Association",[41.881675,-87.624599],[41.881674,-87.62466],-0.08],
  ["","recent-harris","Harris Theater for Music and Dance",[41.884249,-87.621907],[41.88418575,-87.62190789],-0.08],
  ["","recent-q30593651","Manetti Shrem Museum of Art",[38.5335549,-121.7479721],[38.5335128,-121.7480736],-0.08],
  ["","recent-buehler","Walter A. Buehler Alumni Center",[38.53501496,-121.74818099],[38.5350731,-121.74819788],-0.08],
  ["","recent-q1668196","Museo Galileo",[43.76765183,11.25611161],[43.76767712,11.2560457],-0.08],
  ["","recent-q388448","Museo Nazionale del Bargello",[43.7705022,11.257817],[43.7704932,11.257883],-0.08],
  ["","recent-q657629","Palazzo Davanzati",[43.7702175,11.2528631],[43.7701816,11.2528619],-0.08],
  ["","recent-q2565317","Firuz Ağa Camii",[41.00791828,28.97603046],[41.00785638,28.97609936],-0.08],
  ["","recent-q114749","Sultan I. Ahmed Türbesi",[41.00709125,28.97728493],[41.00699793,28.97718797],-0.08],
  ["","recent-sabhaniwas","Sabha Niwas · Diwan-e-Aam",[26.92649415,75.82454145],[26.92634111,75.82452804],-0.08],
  ["","recent-sarvatobhadra","Sarvato Bhadra · Diwan-i-Khas",[26.9262581,75.82381086],[26.92634127,75.82383232],-0.08],
  ["","recent-meiji","Meiji Kotokan · Exterior",[34.98999371,135.77254356],[34.98998561,135.77273973],-0.08],
  ["","recent-chishaku","智積院 宝物館",[34.98794603,135.77506535],[34.98780701,135.77510959],-0.08],
  ["","recent-q677561","Hammer Museum",[34.059009,-118.443929],[34.0590227,-118.4438774],-0.08],
  ["","recent-muca","Museo Universitario de Ciencias y Arte · MUCA Campus",[19.33141564,-99.18768306],[19.33136212,-99.18767631],-0.08],
  ["","recent-nezaccu","Sala Nezahualcóyotl",[19.31431251,-99.18504716],[19.31430746,-99.18476343],-0.08],
  ["","recent-teatrosccu","Teatro Juan Ruiz de Alarcón · Foro Sor Juana Inés de la Cruz",[19.31362236,-99.18488156],[19.31360857,-99.18470989],-0.08],
  ["","recent-mvlibrary","Mountain View Public Library",[37.39020835,-122.08339342],[37.39025005,-122.0833657],-0.08],
  ["","recent-nvidiahq","NVIDIA Endeavor",[37.36991825,-121.96636362],[37.37009675,-121.96673799],-0.08],
  ["","recent-q7313211","Rengstorff House",[37.431594,-122.0869879],[37.4315359,-122.0870411],-0.08],
  ["","recent-shorebistro","Shoreline Lake Bistro",[37.4326995,-122.0879317],[37.4327513,-122.0880794],-0.08],
  ["","recent-q1049423","Castle Clinton",[40.70348918,-74.01683763],[40.70350036,-74.01686735],-0.08],
  ["","recent-ellis","Ellis Island National Museum of Immigration",[40.69887342,-74.0398514],[40.69900262,-74.03968673],-0.08],
  ["","recent-fraunces","Fraunces Tavern Museum",[40.70348292,-74.01136219],[40.7034502,-74.01134935],-0.08],
  ["","recent-giftpavilion","Liberty Island Gift Pavilion",[40.68978617,-74.04629758],[40.68972766,-74.04624676],-0.08],
  ["","recent-customhouse","National Museum of the American Indian",[40.704561,-74.01374654],[40.70440381,-74.01374329],-0.08],
  ["","recent-q55757596","MacArthur Park",[37.44295209,-122.16539973],[37.44300235,-122.16547966],-0.08],
  ["","recent-meta","Meta sign",[37.48234974,-122.14992698],[37.482406,-122.149897],-0.08],
  ["","recent-q66375424","Rinconada Library",[37.44471695,-122.13905454],[37.4447995,-122.13905454],-0.08],
  ["","recent-xai","xAI Page Mill",[37.4159447,-122.148229],[37.41611605,-122.14856297],-0.08],
  ["","recent-q726781","Musée de l’Orangerie",[48.8640093,2.3219246],[48.8639691,2.3220464],-0.08],
  ["","recent-q820892","Petit Palais",[48.8660744,2.3142141],[48.8660654,2.3143913],-0.08],
  ["","recent-q1429394","Saint-Germain-l’Auxerrois",[48.85956678,2.34074736],[48.8595469,2.34089417],-0.08],
  ["","recent-nortonsimon","Norton Simon Museum",[34.14622539,-118.15888378],[34.14622539,-118.15942346],-0.08],
  ["","recent-pasacity","Pasadena City Hall",[34.14765272,-118.14407993],[34.14769242,-118.14319342],-0.08],
  ["","recent-vromans","Vroman’s Bookstore",[34.14599497,-118.13605875],[34.14604558,-118.13605875],-0.08],
  ["","recent-q18347770","City of Perth Library",[-31.9550135,115.8612313],[-31.95517,115.86123],-0.08],
  ["","recent-q10333798","Museu de Arte do Rio",[-22.89662406,-43.18203276],[-22.8967862,-43.18209802],-0.08],
  ["","recent-q9762632","Teatro Riachuelo Rio",[-22.91220649,-43.17662975],[-22.9121845,-43.1766581],-0.08],
  ["","recent-q1137391","Basilica di Santa Maria in Trastevere",[41.88944021,12.47038301],[41.889459,12.469936],-0.08],
  ["","recent-arapacis","Museo dell’Ara Pacis",[41.90529742,12.47527496],[41.9056774,12.47533597],-0.08],
  ["","recent-golden1mb","Golden 1 Credit Union",[37.76925498,-122.38949255],[37.76925067,-122.38956621],-0.08],
  ["","recent-gusmb","Gus’s Community Market",[37.77432826,-122.3915002],[37.77431051,-122.39147455],-0.08],
  ["","recent-sfplpotrero","Potrero Branch Library",[37.760011009,-122.39760909],[37.760036468,-122.397611167],-0.08],
  ["","recent-sfmoma","SFMOMA",[37.785709215,-122.39991675],[37.785675363,-122.39995748],-0.08],
  ["","recent-rutter","William J. Rutter Center",[37.768023939,-122.393586254],[37.768033042,-122.393450375],-0.08],
  ["","recent-gwanghwa","Gyeongbokgung · Tickets",[37.57580813,126.97692441],[37.57587551,126.97692656],-0.08],
  ["","recent-mmcaseoul","MMCA Seoul · Exhibition Hall",[37.57905523,126.98036652],[37.57893175,126.9803364],-0.08],
  ["","recent-much198","National Museum of Korean Contemporary History",[37.57393534,126.97746943],[37.57394,126.978],-0.08],
  ["","recent-peranakan267","Peranakan Museum",[1.29417758,103.84926854],[1.29421646,103.84920809],-0.08],
  ["","recent-artshouse","The Arts House",[1.28851121,103.85126776],[1.28856957,103.851188],-0.08],
  ["","recent-traitel","David and Joan Traitel Building",[37.42775254,-122.1682501],[37.42767625,-122.16786582],-0.08],
  ["","recent-mcmurtry","McMurtry Building",[37.43246531,-122.17144463],[37.43270055,-122.17179475],-0.08],
  ["","recent-stanart","Stanford Art Gallery",[37.42808467,-122.16817535],[37.42804649,-122.16798906],-0.08],
  ["","recent-stanbook","Stanford Bookstore",[37.42490255,-122.16914987],[37.42487733,-122.16902482],-0.08],
  ["","recent-maach","mAAch ecute Kanda Manseibashi",[35.69693084,139.77027114],[35.69717213,139.77050169],-0.08],
  ["","recent-q9393080","秋葉原UDX · Akihabara UDX",[35.69979956,139.77264921],[35.69986657,139.7726577],-0.08],
  ["","recent-q1620553","Hirshhorn Museum and Sculpture Garden",[38.8878532,-77.0227841],[38.8879107,-77.0228168],-0.08],
  ["","recent-ngaeast","National Gallery of Art · East Building",[38.89134894,-77.01731734],[38.89135305,-77.01701731],-0.08],
  ["","recent-ngawest","National Gallery of Art · West Building",[38.8907964,-77.0199001],[38.8911291,-77.0199001],-0.08],
  ["","recent-usbg","United States Botanic Garden",[38.88832694,-77.01290219],[38.88829999,-77.01290219],-0.08],
  ["","recent-q37311310","Washington Monument Lodge",[38.88947,-77.033298],[38.88947,-77.03336],-0.08],
  ["","recent-walsh","Diana Chapman Walsh Alumnae Hall",[42.29485693,-71.31000961],[42.2948221,-71.31002155],-0.08],
  ["","recent-q61066504","Cable Car Museum",[-41.28536653,174.76749981],[-41.2853441,174.7674799],-0.08],
  ["","recent-q6830388","Michael Fowler Centre",[-41.28999324,174.77779414],[-41.28995167,174.77781677],-0.08],
  ["","recent-wharewaka","Te Wharewaka o Pōneke · Whairepo Café",[-41.2891324,174.77948876],[-41.2891863,174.77958441],-0.08],
  ["","recent-w258589302","Treehouse Visitor Centre",[-41.2822752,174.7662389],[-41.2822245,174.766257],-0.08]
]){
  const same=p=>p.areaId===id||metres(p.loc,loc)<.5;
  if(recentWalks.some(same))continue;
  const stop={...walk(id,name,loc,look,pitch),recentArea:true};
  recentWalks.push(stop);
  if(city&&recentDeck.length<100)recentDeck.push(stop);
}
// Reuse the precise public viewpoints for coordinate links. Don't draw
// from the shuffled collection or affect the current Lucky deck.
export function popularViewAt(loc){
  if(metres(crossing.loc,loc)<.2)return crossing;
  for(const stop of cityCenters.values())if(metres(stop.loc,loc)<.2)return stop;
  for(const stop of extraVisits)if(metres(stop.loc,loc)<.2)return stop;
  if(metres(howard.loc,loc)<.2)return howard;
  for(const stop of recentWalks)if(metres(stop.loc,loc)<.2)return stop;
  return destinations.find(p=>p.view?.streetView&&metres(p.loc,loc)<.2)??null;
}
// Allen owns the first two positions. Artists add routes in areaWalks,
// never reorder these pins or promote their own stops into the showcase.
const popularPinsByCity=['berkeley','huzhou'];
const showcaseCities=['kyoto','cape-town','istanbul','chicago','wellington','giza'];
function popularOrder(){
  const take=keys=>keys.map(key=>cityCenters.get(key)).filter(Boolean);
  const pinned=take(popularPinsByCity),featured=take(showcaseCities);
  const reserved=new Set([...pinned,...featured]);
  const others=[...cityCenters.values(),crossing,...extraVisits,...amazonPlaces].filter(stop=>!reserved.has(stop));
  if(howard&&![...cityCenters.values()].some(p=>p.areaId===howard.areaId))others.push(howard);
  // Shuffle each pool once. Page turns reuse the same routes and cameras.
  for(const pool of [featured,others]){
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
  }
  return [...pinned,...featured,...others];
}
// Search-only alternatives never fill an unavailable Popular slot.
const battery=walk('ny-battery','New York · The Battery',[40.70359858,-74.01642251],[40.7035587,-74.0165296],-.152971);
function coords(x,y){
  return [Math.atan(Math.sinh(Math.PI*(1-2*y)))/rad,((x%1+1)%1)*360-180];
}
// Project once when opening the atlas. The overlay shares the tile redraw
// schedule and stays below the interactive pins, even at regional zoom.
function detailLayer(svg,includeArt,buildings,frame,reviewed,streets,devMap){
  // The atlas pauses play. Only project the mounted snapshot on demand,
  // in the current travel frame, below survey and reviewed overlays.
  let drawStreets,streetGeneration;
  if(includeArt&&streets){
    const group=document.createElementNS(svg.namespaceURI,'g');
    group.setAttribute('data-mounted-footprints','');
    svg.append(group);
    drawStreets=(cx,cy,scale,w,h)=>{
      if(scale<256*2**16){group.style.display='none';return}
      group.style.display='';
      if(streetGeneration!==streets.generation){
        group.replaceChildren();
        const houses=streets.mountedOutlines().flatMap(layer=>layer.houses);
        drawMounted=campusLayer(group,houses,project,frame);
        streetGeneration=streets.generation;
      }
      drawMounted(cx,cy,scale,w,h);
    };
    let drawMounted;
  }
  const drawCampus=campusLayer(svg,buildings,project);
  // The fixed campus and a streamed site may use different metre frames.
  // Keep the latter out of the permanent campus/entrance registry.
  let drawSite,stopSite,lastView;
  if(includeArt&&reviewed){
    const group=document.createElementNS(svg.namespaceURI,'g');
    group.setAttribute('data-reviewed-footprints','');
    svg.append(group);
    function sync(){
      group.replaceChildren();
      drawSite=campusLayer(group,reviewed.mapFootprints,project,frame);
      if(lastView)drawSite(...lastView);
    }
    stopSite=reviewed.watchFootprints(sync);
    sync();
  }
  const areas=detailedAreas.map(({polygons})=>{
    const rings=polygons.map(ring=>ring.map(([lon,lat])=>project(lat,lon)));
    const points=rings.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys);
    const path=document.createElementNS(svg.namespaceURI,'path');
    svg.append(path);
    return {rings,path,x:(left+right)/2,y:(top+bottom)/2,rx:(right-left)/2,ry:(bottom-top)/2};
  });
  // All suggested destinations share one noninteractive SVG path under
  // the pins. Project once and drop overlapping circles as the map zooms out.
  const suggestions=popularAreas.map(([lat,lon])=>project(lat,lon));
  const hints=document.createElementNS(svg.namespaceURI,'path');
  svg.append(hints);
  // Separate authorship from the catalogue of suggested destinations.
  // Do not fetch public art during wildlife range browsing or startup.
  let layer,closed=false;
  if(includeArt){
    const overlay=document.createElementNS(svg.namespaceURI,'path');
    overlay.setAttribute('data-detail-tier','1');
    // Art contours live in a sibling group. Hide only the installation dots.
    if(!devMap)overlay.setAttribute('display','none');
    svg.insertBefore(overlay,hints);
    import('./artDetailLayer.js').then(({artRings})=>{
      if(closed||!svg.isConnected)return;
      layer=artRings(overlay);
      if(lastView)layer.move(...lastView);
    }).catch(()=>{});
  }
  function draw(cx,cy,scale,w,h){
    drawStreets?.(cx,cy,scale,w,h);
    drawCampus(cx,cy,scale,w,h);
    drawSite?.(cx,cy,scale,w,h);
    if(includeArt){
      lastView=[cx,cy,scale,w,h];
      layer?.move(...lastView);
    }
    const dots=[];
    for(const {rings,path,x,y,rx,ry} of areas){
      const u=w/2+(x-cx-Math.round(x-cx))*scale,v=h/2+(y-cy)*scale;
      const marker=Math.max(rx,ry)*scale<13;
      const dx=marker?19:rx*scale,dy=marker?19:ry*scale;
      if(u+dx<0||u-dx>w||v+dy<0||v-dy>h){
        path.removeAttribute('d');continue;
      }
      if(marker){
        if(dots.some(([a,b])=>Math.hypot(a-u,b-v)<38)){path.removeAttribute('d');continue}
        dots.push([u,v]);
        // Leave a gold rim visible around overlapping player and travel pins.
        path.setAttribute('d','M'+u+' '+v+'m-17 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0z');
      }else{
        path.setAttribute('d',rings.map(ring=>'M'+ring.map(([a,b])=>
          (u+(a-x)*scale)+','+(v+(b-y)*scale)).join(' ')+'Z').join(''));
      }
    }
    // At street level only the actual district outlines should remain.
    const radius=Math.min(16,Math.round(7+Math.log2(scale/1024)*1.3));
    let circles='';
    if(scale<256*2**18){
      const gap=radius*2+5;
      const clusters=[];
      for(const [x,y] of suggestions){
        const u=w/2+(x-cx-Math.round(x-cx))*scale,v=h/2+(y-cy)*scale;
        if(u < -radius || u>w+radius || v < -radius || v>h+radius)continue;
        if(dots.some(([a,b])=>(u-a)**2+(v-b)**2<(radius+21)**2))continue;
        if(clusters.some(([a,b])=>(u-a)**2+(v-b)**2<gap*gap))continue;
        clusters.push([u,v]);
        circles+='M'+Math.round(u-radius)+' '+Math.round(v)+'a'+radius+' '+radius+' 0 1 0 '+2*radius+' 0a'+radius+' '+radius+' 0 1 0 '+(-2*radius)+' 0z';
      }
    }
    if(hints.getAttribute('d')!==circles)hints.setAttribute('d',circles);
  }
  draw.stop=()=>{closed=true;stopSite?.();layer?.stop()};
  return draw;
}
function coordinatePair(text){
  const parts=text.split(',');
  if(parts.length!==2||!parts.every(v=>v.trim()))return;
  const [lat,lon]=parts.map(Number);
  if(Math.abs(lat)<=85&&Math.abs(lon)<=180)return [lat,lon];
}
export const locationKey=()=> 'world.location.v1.'+(account.state==='in'&&account.who?'account.'+account.who:'guest');
export function savedPosition(visit){
  try{
    let cached;
    try{cached=JSON.parse(localStorage.getItem(locationKey()))}catch{}
    const valid=p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lon)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180;
    const pos=valid(visit)&&(!valid(cached)||(Number(visit.at)||0)>=(Number(cached.at)||0))?{...visit}:cached;
    if(valid(pos)){
      // Older visits used the coordinate pair itself as the place name.
      const name=typeof pos.name==='string'?pos.name.trim():'';
      pos.name=coordinatePair(name)?'':name.slice(0,180);
      return pos;
    }
  }catch{} // Browsing with storage disabled.
}
// Opening the map must not create a district, move the player or leave their room.
export function preview(body,launch){
  const frame=projection(),pos=savedPosition();
  const start=pos?frame.position(pos.lat,pos.lon):[gladeStart.x,gladeStart.z];
  const names=pos?[]:[['UC Berkeley · Memorial Glade',...start,true]];
  if(pos)names.unshift([pos.name||t('map.last','Last visit'),...start,true]);
  return atlas(body,null,frame,start,names,null,null,{launch,pos});
}
// Small distances only, including pins on opposite sides of the date line.
function metres([lat,lon],[a,b]){
  const dx=Math.abs(lon-b);
  return 111320*Math.hypot(a-lat,Math.min(dx,360-dx)*Math.cos(lat*rad));
}

// A cell or a survey circle can have its midpoint offshore. For land
// species prefer a public stop inside it. Never forward the Journal's
// reference point, the species name or an individual observation to travel.
function areaDestination(area,group){
  const loc=[area.lat,area.lon];
  if((area.bits===1||(!area.bits&&area.key&&area.radius))&&['Plantae','Aves','Mammalia','Insecta','Arachnida','Amphibia','Reptilia'].includes(group)){
    const label=fold(area.name.split(' · ')[0]);
    let best,score=Infinity;
    for(const p of destinations){
      if(!['Cities','Gardens','Trails','Campuses'].includes(p.category)||p.pinOnly||p.mall)continue;
      const distance=metres(loc,p.loc);
      if(area.bits){
        if(Math.floor(p.loc[0])!==Math.floor(area.lat)||Math.floor(p.loc[1])!==Math.floor(area.lon))continue;
      }else if(distance>area.radius*990)continue; // Stay inside the circle, including at the date line.
      const d=distance-(p.key.includes(label)?200000:0);
      if(d<score){score=d;best=p}
    }
    if(best)return {loc:best.loc,name:best.name};
  }
  return {loc,name:area.name,dive:area.dive};
}

import {campusLayer} from './campusMap.js';
export function atlas(body,close,frame,[px,pz],names,go,readCoverage,preview,previous,camera,snapshots=[],range,underwater=false,buildings,reviewed,streets,readView){
  // A Journal pin opens the normal map with a pending trip. Keep its
  // detail layer and controls separate from the wildlife range overlay.
  const artPreview=range?.artPreview;
  const locationPreview=range?.locationPreview;
  if(artPreview||locationPreview)range=null;
  body.innerHTML=`<section class="map atlas">
    <div class="map-view">
      <div class="atlas-tiles"></div>
      <canvas class="atlas-depth" style="pointer-events:none;position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"></canvas>
      <svg class="atlas-detail" aria-hidden="true" width="100%" height="100%"></svg>
      <div class="atlas-pins"></div>
      ${mapNav()}
      <div class="atlas-view-actions">
        <button type="button" class="atlas-google" aria-label="${msg('map.street','Open Google Street View in a new tab')}">Street View</button>
      </div>
      ${mapTrip()}
      <div class="atlas-credit">
        <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
        <details>
          <summary>${msg('map.credits','Credits')}</summary>
          <div class="atlas-sources" tabindex="0">
            ${preview ? msg('map.credit','Address search by Photon') : `
            <p><b>${msg('map.sources','Map data')}</b>
              <a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener">© Overture Maps Foundation</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>) ·
              <a href="https://www.mlit.go.jp/plateau/" target="_blank" rel="noopener">MLIT PLATEAU</a> (modified) · Photon ·
              <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) ·
              <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a></p>
            <p><b>${msg('map.terrain','Terrain and imagery')}</b>
              <a href="https://www.gebco.net/data-products/undersea-feature-names" target="_blank" rel="noopener">IHO-IOC GEBCO Gazetteer of Undersea Feature Names</a> · GEBCO 2020 · Mapzen Terrarium · <a href="https://www.gmrt.org/" target="_blank" rel="noopener">GMRT Synthesis</a> (CC BY 4.0) ·
              USGS 3DEP / The National Map · © IGN France <a href="https://www.data.gouv.fr/datasets/bd-ortho-r" target="_blank" rel="noopener">BD ORTHO</a> / <a href="https://www.data.gouv.fr/datasets/rge-alti-r" target="_blank" rel="noopener">RGE ALTI</a> (modified) ·
              <a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">GSI Japan seamless aerial imagery</a> (modified) · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">Mapzen</a></p>
            <p><b>${msg('map.conditions','Weather and transport')}</b>
              Weather adapted from <a href="https://api.met.no/" target="_blank" rel="noopener">MET Norway</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) · NWS · GTFS via MobilityData ·
              <a href="https://mvgo.org/developers/" target="_blank" rel="noopener">MVgo</a> (<a href="https://opendatacommons.org/licenses/by/1-0/" target="_blank" rel="noopener">ODC-BY</a>) ·
              Aircraft © <a href="https://www.adsb.lol/" target="_blank" rel="noopener">adsb.lol contributors</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>, delayed, landings inferred) · Signal timing simulated</p>`}
          </div>
        </details>
      </div>
    </div>
    <div class="map-side">
      ${mapBrowse(preview,undefined,undefined,true)}
      ${localCapture&&!preview?'<button type="button" class="btn atlas-capture" style="min-height:44px;flex-shrink:0" aria-pressed="false">'+msg('map.capture','Capture nearby blocks · Dev')+' <span></span></button>':''}
      ${readCoverage&&!preview?'<details class="atlas-coverage"><summary>'+msg('map.coverage','Map coverage · {distance} around you',{distance:shortDistance(180)})+'</summary><div></div></details>':''}
    </div>
  </section>`;
  const $=s=>body.querySelector(s),view=$('.map-view'),tiles=$('.atlas-tiles'),pins=$('.atlas-pins'),status=$('.atlas-status'),list=$('.atlas-list'),input=$('input');
  const stopCapture=watchCapture($('.atlas-capture'),on=>on?t('map.captureOn','On'):t('map.captureOff','Off'));
  const credits=$('.atlas-credit details');
  $('.atlas').addEventListener('pointerdown',e=>{
    if(credits.open&&!credits.contains(e.target))credits.open=false;
  });
  credits.onkeydown=e=>{
    if(e.key==='Escape'&&credits.open){
      credits.open=false;
      credits.querySelector('summary').focus();
    }else if(e.key==='Escape')return;
    e.stopPropagation();
  };
  const coverage=$('.atlas-coverage');
  const stopCoverage=coverage&&coveragePanel(coverage,readCoverage);
  if(preview){
    $('.atlas-nav button:last-child').setAttribute('aria-label',t('map.origin','Center on starting point'));
  }
  const me=project(...frame.coords(px,pz)),images=new Map();
  let observations,areaZoom=10;
  // Gold development rings belong on the ordinary atlas, not on habitat maps.
  // Diagnostic layers are local to this open map, never a saved preference.
  const devMap=!range&&new URLSearchParams(location.search).get('dev')==='1';
  const drawDetail=locationPreview||range?.taxon&&!range.material?null:detailLayer($('.atlas-detail'),!range,range?null:buildings,frame,reviewed,streets,devMap);
  // A street can have dozens of labelled segments, and a campus site may
  // be present in both layers. Keep a single nearby result per named place.
  const locations=new Map();
  // Resolve aliases already present in this street scene synchronously.
  // Otherwise a duplicate POI appears until the worldwide search catches up.
  const localAliases=new Map();
  for(const row of names){
    const work=row[8];
    if(row[4]!=='artwork'||!work?.mapAliases)continue;
    for(const name of work.mapAliases){
      const key=fold(name),records=localAliases.get(key)||[];
      records.push([row[7],work]);
      localAliases.set(key,records);
    }
  }
  const near=names.map(([name,x,z,major,type,title,entry,artId,work])=>({name,major,type,title,poiClass:type==='poi'||type==='shop'||type==='place'?artId:undefined,artId:type==='artwork'?artId:undefined,tags:type==='artwork'?fold(entry):'',entry:type==='entrance'||type==='campus'?entry:null,d:Math.hypot(x-px,z-pz),loc:frame.coords(x,z),...(type==='artwork'&&work?asDestination([artId,work]):{})})).sort((a,b)=>a.d-b.d).filter(p=>{
    const key=p.key=fold(p.name);
    const alias=localAliases.get(key),titleAlias=p.title&&localAliases.get(fold(p.title));
    if((alias&&sameArtPin(p,alias))||(titleAlias&&sameArtPin(p,titleAlias)))return false;
    const matches=locations.get(key)||[];
    // Two named works can be neighbours. Keep distinct art IDs selectable.
    if(matches.some(q=>p.artId?q.artId===p.artId:Math.hypot(q.loc[0]-p.loc[0],q.loc[1]-p.loc[1])<.0015))return false;
    matches.push(p);locations.set(key,matches);return true;
  });
  const doors=near.filter(p=>p.entry&&p.type==='entrance');
  const waypoints=[],seen=new Set();
  for(const item of near){
    if(!item.major||seen.has(item.name))continue;
    const [a,b]=item.loc;
    if(item.type!=='activity'&&waypoints.some(p=>Math.hypot(a-p.loc[0],b-p.loc[1])<.0007))continue;
    seen.add(item.name);waypoints.push(item);
    if(waypoints.length>=45)break;
  }
  if(!waypoints.length)waypoints.push(...near.slice(0,10));
  let cx=me[0],cy=me[1],zoom=16,selected=null,drag,request;
  const size=()=>256*2**zoom;
  const markers=new Map(),positions=new WeakMap(),captionSlots=new WeakMap();
  const popularPins=galleries.concat(destinations).filter(p=>!p.dive&&p!==station).map(item=>{
    // Keep one pin per pyramid. Only the confirmed arrival uses its approach.
    const pin=item.artId&&pyramidPins.find(p=>p.item.artId===item.artId);
    return {item,pos:pin?pin.pos:project(...item.loc)};
  });
  // Index named features once per open atlas. Art is drawn at the work;
  // selecting it retains the pedestrian approach and the original camera.
  const landmarksByBand=new Map(),detailItems=new Set(),artIds=new Set();
  function indexLandmark(item){
    if(!item.name||!item.loc||item.type==='entrance'||item.type==='activity'||item.range)return;
    const art=item.artId||item.type==='artwork'||/^(artwork|monument|memorial|statue|sculpture)$/.test(item.poiClass);
    const building=item.type==='campus'||item.entry||item.type==='building'||
      /^(library|university|museum|townhall|theatre|school|place_of_worship|hospital|stadium)$/.test(item.poiClass);
    if(!art&&!building&&!item.major&&!item.resume)return;
    if(item.artId&&artIds.has(item.artId))return;
    const loc=item.view?.art||item.loc;
    if(!Array.isArray(loc)||!Number.isFinite(loc[0])||!Number.isFinite(loc[1]))return;
    const pos=project(...loc),band=Math.floor(pos[1]*4096);
    const minZoom=art?16:item.major||item.entry||item.resume?15:17;
    if(!landmarksByBand.has(band))landmarksByBand.set(band,[]);
    landmarksByBand.get(band).push({item,pos,minZoom,art:!!art});
    detailItems.add(item);
    if(item.artId)artIds.add(item.artId);
  }
  if(!range){
    for(const item of near)if(item.entry&&item.type==='campus')indexLandmark(item);
    if(devMap)for(const item of recentWalks)indexLandmark(item);
    for(const item of authored)indexLandmark(item);
    for(const item of near)if(!detailItems.has(item))indexLandmark(item);
  }
  const widths=new Map(),pen=document.createElement('canvas').getContext('2d');
  pen.font=getComputedStyle(pins).getPropertyValue('--map-caption');
  const trip=$('.atlas-trip'),travel=$('.atlas-travel'),title=$('.atlas-destination');
  const report=document.createElement('button');
  report.type='button';report.className='atlas-report';
  report.textContent=t('map.reportIssue','Report issue');
  report.onclick=()=>emit('map:report',{name:title.textContent});
  trip.querySelector('.atlas-place').append(report);
  const picture=$('.atlas-preview'),caption=$('.atlas-context');
  let tilePreview,guideRequest,guide;
  const summary=$('.atlas-guide');
  const guideReady=import('./placeGuide.js').then(module=>{
    guide=module;
    if(view.isConnected&&!selected&&input.value.trim()&&!request)addDistricts();
    return module;
  }).catch(()=>null);

  function clearGuide(){
    guideRequest?.abort();
    summary.hidden=true;
    summary.textContent='';
  }
  function showGuide(item){
    const {signal}=guideRequest=new AbortController();
    const timer=setTimeout(()=>guideRequest?.signal===signal&&guideRequest.abort(),6000);
    guideReady.then(module=>module?.describe(item,signal,text=>{
      if(signal.aborted||!view.isConnected||selected!==item||trip.hidden)return;
      summary.textContent=text;
      summary.hidden=false;
    })).catch(()=>{}).finally(()=>clearTimeout(timer));
  }
  function addDistricts(){
    if(!guide||!input.value.trim())return;
    const buttons=guide.suggestions(input.value).map(match=>{
      const button=document.createElement('button');
      button.className='atlas-option atlas-district';
      button.textContent=match.name;
      button.onclick=async e=>{
        cancelSearch();
        tilePreview?.abort();selected=null;trip.hidden=true;draw();
        const current=request=new AbortController();
        status.textContent=t('map.looking','Looking up address…');
        const timer=setTimeout(()=>current.abort(),12000);
        let item;
        try{item=await guide.resolveDistrict(match,current.signal)}catch{}
        finally{clearTimeout(timer)}
        if(request!==current||!view.isConnected)return;
        if(!item||current.signal.aborted){
          status.textContent=t('map.unavailable','Address search unavailable. Tap the map to drop a pin.');
          return;
        }
        item.region=localityRegion(item.place);
        select(item);
        if(!e.detail)travel.focus({preventScroll:true});
      };
      return button;
    });
    list.prepend(...buttons);
  }
  function showArea(item){
    picture.hidden=true;
    clearGuide();
    caption.textContent=item.pinOnly?t('map.pinOnly','Map pin only · no verified walking entrance'):'';
    if(item.pinOnly)return;
    const ctx=picture.getContext('2d');
    if(!ctx)return;
    const shot=!item.mall&&!item.directory&&snapshots.find(p=>metres(item.loc,p.loc)<18);
    if(shot){
      picture.width=216;
      ctx.drawImage(shot.image,0,0);
      picture.setAttribute('aria-label',t('map.snapshot','View from a previous visit'));
      picture.hidden=false;
      return;
    }

    // Magnify just the immediate surroundings. Reuse the visible atlas tiles
    // in place, without requesting another zoom level, reading or exporting pixels.
    const level=Math.round(zoom),n=256*2**level;
    const left=cx*n-45,top=cy*n-25,parts=[];
    const {signal}=tilePreview=new AbortController();
    function paint(){
      if(signal.aborted||selected!==item||!view.isConnected||trip.hidden||
        !parts.length||parts.some(({img})=>!img.complete||!img.naturalWidth))return;
      ctx.clearRect(0,0,216,120);
      for(const {img,x,y} of parts)ctx.drawImage(img,x*2.4,y*2.4,615,615);
      ctx.beginPath();ctx.arc(108,60,8,0,2*Math.PI);
      ctx.lineWidth=4;ctx.strokeStyle='#fffaf0';ctx.stroke();
      ctx.fillStyle='#c53d31';ctx.fill();
      picture.setAttribute('aria-label',t('map.around','Map around {name}',{name:pinLabel(item)}));
      picture.hidden=false;
    }
    for(let x=Math.floor(left/256);x*256<left+90;x++){
      for(let y=Math.floor(top/256);y*256<top+50;y++){
        const img=images.get(level+'/'+x+'/'+y);
        if(!img)return;
        parts.push({img,x:x*256-left,y:y*256-top});
      }
    }
    for(const {img} of parts)if(!img.complete)img.addEventListener('load',paint,{once:true,signal});
    paint();
  }
  let artRequest,artTimer;
  function cancelSearch(){
    clearGuide();
    clearTimeout(artTimer);
    artRequest?.abort();artRequest=null;
    request?.abort();request=null;
  }
  function sameArtPin(p,rows){
    if(p.entry||p.artId||!p.loc)return false;
    // Street tiles can contain a monument before its artwork streams in.
    // Match that point to the work itself, never its pedestrian approach.
    if(p.type==='poi'&&/^(monument|memorial|artwork|statue|sculpture)$/.test(p.poiClass)){
      const key=p.key||fold(p.name);
      if(key&&rows.some(([,w])=>{
        if(!w.center||fold(w.name)!==key)return false;
        if(metres(w.center,p.loc)<=2)return true;
        // A gate's street label can sit on one pier, across the road
        // from the other. Only match declared parts of this same work.
        if(!w.inspectionDisks)return false;
        const [lat,lon]=w.center,scale=111320*Math.cos(lat*rad);
        if(scale<1)return false;
        return w.inspectionDisks.some(([east,south,r])=>
          metres([lat-south/111320,lon+east/scale],p.loc)<=Math.min(r,2));
      }))return true;
    }
    // Labels farther away, such as a plaza at a long site, require an alias.
    const label=fold(p.title||p.name);
    return rows.some(([,w])=>w.mapAliases?.some(a=>fold(a)===label||fold(a)===fold(p.name))&&
      metres(w.center,p.loc)<=Math.min(250,Math.max(80,3*(w.buildingFootprint?.[0]||0))));
  }
  function mergeArt(items,rows){
    if(!rows.length)return items;
    const ids=new Set(rows.map(([id])=>id));
    // Keep the authored approach and the order of independent destinations.
    const places=items.filter(p=>!ids.has(p.artId)&&!sameArtPin(p,rows));
    const exact=places.filter(p=>p.key===fold(input.value.trim()));
    return [...exact,...rows.map(asDestination),...places.filter(p=>!exact.includes(p))];
  }
  async function artPage(start,first){
    const {signal}=artRequest=new AbortController();
    try{
      const d=await artDirectory();
      if(signal.aborted||!view.isConnected)return;
      lastPage=Math.max(0,Math.ceil((collection.length+d.total)/pageSize)-1);
      const more=first.length<pageSize?await browseArt(Math.max(0,start-collection.length),pageSize-first.length,signal):[];
      if(signal.aborted||!view.isConnected)return;
      if(!more.length){
        next.disabled=page===lastPage;
        number.textContent=formatNumber(page+1)+' / '+formatNumber(lastPage+1);
      }else results([...first,...more.map(asDestination)],'',true);
    }catch{
      if(!signal.aborted&&view.isConnected)status.textContent=t('map.moreArt','More art is unavailable. Reopen Art to retry.');
    }
  }
  function option(item){
    const button=document.createElement('button');
    button.textContent=item.directory?item.directory.city+' · '+item.name:item.mall?item.mall.city+' · '+item.name+' · B1':item===station?t('map.floor','{name} · Floor map',{name:item.name}):pinLabel(item);
    button.className='atlas-option';
    const text=button.firstChild;
    if(text?.nodeType===3&&placeText(item))requestAnimationFrame(()=>{
      // A switch of page or tab can detach the card before first paint.
      if(!button.isConnected||button.closest('[hidden]')||!list.contains(button))return;
      const refresh=()=>{
        if(button.isConnected&&text.parentNode===button)text.data=pinLabel(item);
      };
      placeText(item,refresh);
      refresh();
    });
    if(Number.isFinite(item.d)){
      const label=document.createElement('small');
      label.textContent=distanceKm(item.d/1000);
      button.append(label);
    }
    button.onclick=e=>{
      select(item.songRoute || item);
      if(item.range||item.pinOnly)return;
      if(!e.detail)(item===station?list.querySelector('[aria-pressed="true"]'):travel)?.focus({preventScroll:true});
    };
    return button;
  }
  // Map controls need a label. Leave unnamed destinations blank for the
  // arrival banner so it can use a real locality or stay silent.
  function placeText(item,update){
    const row=siteLabel(item.siteId||item.areaId,update);
    return row&&row.city+' · '+row.building;
  }
  const pinLabel=item=>placeText(item)||(item.artId?t('art.'+item.artId+'.name',item.name):item.name)||(item.resume?t('map.last','Last visit'):t('map.pin','Dropped pin'));
  function select(item){
    cancelSearch();input.blur();
    tilePreview?.abort();
    if(item===station||item.mall||item.directory)favorites.setAttribute('aria-pressed','false');
    if(item===station){
      selected=null;trip.hidden=true;pages.hidden=filter.hidden=true;
      popular.setAttribute('aria-pressed','false');
      recentButton?.setAttribute('aria-pressed','false');
      status.textContent=worldLabel(station.name);
      [cx,cy]=project(...station.loc);zoom=18;
      list.replaceChildren(stationMap(select,local));
      list.scrollTop=0;$('.map-side').scrollTop=0;draw();return;
    }
    if(preview&&item===near[0]){
      const {pos}=preview;
      item={...item,home:!pos,resume:!!pos,yaw:pos?.yaw,name:pos?pos.name:item.name};
    }
    if(item.mall||item.directory){
      pages.hidden=filter.hidden=true;
      popular.setAttribute('aria-pressed','false');
      recentButton?.setAttribute('aria-pressed','false');
      status.textContent=worldLabel(item.name);
      list.replaceChildren(item.directory?.render?item.directory.render(local,preview?null:frame.coords(px,pz)):
        item.directory?directoryPlan(item.directory,local,input.value,preview?null:frame.coords(px,pz)):mallPlan(item.mall,local));
      list.scrollTop=0;$('.map-side').scrollTop=0;
    }
    selected=item;[cx,cy]=project(...item.loc);
    if(item.range){
      // A regional reference is neither an animal's exact location nor a travel request.
      zoom=6;trip.hidden=true;
      status.textContent=t('guide.rangeTitle','{animal} · Native range · {region}',{animal:range.name,region:item.name});
      draw();return;
    }
    zoom=item.fieldArea?(item.survey?zoom:areaZoom):item.dive?11:Math.max(16,zoom);
    if(status.textContent===t('map.looking','Looking up address…')||status.textContent===t('map.pinOnly','Map pin only · no verified walking entrance'))status.textContent='';
    const label=worldLabel(pinLabel(item));
    travel.textContent=item.view?.gallery?t('museum.enter','Enter gallery'):item.dive?t('dive.teleport','Teleport'):t('map.travel','Travel');
    travel.hidden=!!item.pinOnly;
    trip.classList.toggle('pin-only',!!item.pinOnly);
    title.textContent=label;title.title=label;report.hidden=!label;
    travel.setAttribute('aria-label',t('map.to','Travel to {name}',{name:label}));
    trip.hidden=false;draw();showArea(item);
    const neighbor=companionWalks.get(item.areaId);
    if(neighbor){
      pages.hidden=true;
      status.textContent='';
      const panel=monumentPlan(item,option(neighbor),()=>browse(true));
      list.replaceChildren(panel);
      list.scrollTop=0;$('.map-side').scrollTop=0;
    }
    placeText(item,()=>{
      if(selected!==item||!view.isConnected||trip.hidden)return;
      const name=worldLabel(pinLabel(item));
      title.textContent=title.title=name;
      travel.setAttribute('aria-label',t('map.to','Travel to {name}',{name}));
      if(picture.getAttribute('aria-label')===t('map.around','Map around {name}',{name:label}))
        picture.setAttribute('aria-label',t('map.around','Map around {name}',{name}));
      draw();
    });
    if(item.reportOnly){
      summary.textContent=t('heat.only','Reported here. No confirmed spawn.');
      summary.hidden=false;
    }else if(item.point){
      summary.textContent=t('geo.userPoint','Custom destination');
      summary.hidden=false;
    }else if(item.fieldArea){
      summary.textContent=t('guide.travelHint','This pin is a starting point. Encounters vary.');
      summary.hidden=false;
    }else showGuide(item);
    // A search row is compact. Look up only the selected artwork's
    // street page, sharing the loader cache with the arriving scene.
    if(item.artId&&item.view?.art&&!Number.isFinite(item.view.pitch)&&!artById.has(item.artId)){
      const [lat,lon]=item.view.art;
      const i=Math.floor(N*(180+lon)/360),j=Math.floor(N*(1-Math.asinh(Math.tan(lat*rad))/Math.PI)/2);
      const signal=guideRequest?.signal;
      void (async()=>{
        for await(const batch of localArtBatches(i,j,signal)){
          if(signal?.aborted||selected!==item||!view.isConnected)return;
          const row=batch.find(([id])=>id===item.artId);
          if(!row)continue;
          const work=row[1];
          if(metres(work.center,item.view.art)>2)return;
          if(Number.isFinite(work.pitch))item.view={...item.view,pitch:work.pitch};
          if(work.hint&&!summary.textContent){summary.textContent=work.hint;summary.hidden=false}
          return;
        }
      })().catch(()=>{}); // Travel still works with the registered approach offline.
    }
    // Leave room above the card for the marker on short maps. Keep the
    // preview and saved camera centered on their original coordinates.
    const half=view.clientHeight/2;
    const lift=Math.min(half-82,235-half);
    if(lift>0&&!item.view?.favorite){
      cy+=lift/size();
      draw();
    }
  }
  $('.atlas-cancel').onclick=()=>{clearGuide();tilePreview?.abort();selected=null;trip.hidden=true;draw()};
  travel.onclick=()=>depart(artById.get(selected?.artId)||selected);
  function depart(item){
    if(!item||item.range||selected?.pinOnly||item.pinOnly||travel.disabled)return;
    if(preview){preview.launch(travel,item);return}
    if(item.dive){
      close();
      go(...item.loc,item.name,true,Math.PI,undefined,undefined,{pitch:.25});
      return;
    }
    close();
    if(item.mall)return go(...item.loc,item.mall.name,true,undefined,undefined,undefined,false,item.mall);
    // A gallery pin is a street viewpoint. Prefer the live door's clear
    // approach when present, so a changed shell cannot strand the visitor.
    if(item.view?.gallery==='wallace-atrium'||item.title==='Valley Life Sciences Building'){
      const door=buildings?.find(b=>b.entry?.id==='cal-vlsb-north')?.entry;
      if(door&&[door.x,door.z,door.normal].every(Number.isFinite)){
        return go(...campusFrame.coords(door.x,door.z),item.title||item.name,false,item.yaw,item.region,door,item.view,undefined,arrivalBanner(item));
      }
    }
    go(...item.loc,item.view?.favorite?undefined:item.title||item.name,!!item.resume,item.yaw,item.region,item.entry,item.droppedPin?{droppedPin:true}:item.view,undefined,arrivalBanner(item));
  };
  const resultLimit=30,pageSize=8;
  const popular=$('.atlas-popular'),pages=$('.atlas-pages');
  const [prev,next]=pages.querySelectorAll('button'),number=pages.querySelector('span');
  const filter=$('.atlas-filter'),favorites=$('.atlas-favorites');
  // Keep private labels out of geocoding, arrival banners and shared world state.
  const favoriteKey='world.favorites.v1.'+locationKey();
  function readViews(){
    const rows=JSON.parse(localStorage.getItem(favoriteKey)||'[]');
    if(!Array.isArray(rows))throw Error('Invalid favorites');
    return rows.filter(p=>typeof p?.name==='string'&&p.name.length<=64&&
      [p.lat,p.lon,p.yaw,p.pitch,p.dist].every(Number.isFinite)&&
      Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180&&Math.abs(p.pitch)<=1.57&&p.dist>=1&&p.dist<=12);
  }
  function showViews(){
    cancelSearch();deckOpen=categoryOpen=false;input.value='';
    results([], '');filter.hidden=true;list.replaceChildren();
    
    favorites.setAttribute('aria-pressed','true');
    let rows;
    try{rows=readViews()}catch{status.textContent=t('map.read','Cannot read favorites in this browser.');return}
    const heading=document.createElement('h3');
    heading.className='atlas-saved-heading';
    heading.textContent=t('map.savedViews','Saved views')+' · '+formatNumber(rows.length);
    const form=document.createElement('form');
    form.className='atlas-save';
    const name=document.createElement('input'),save=document.createElement('button');
    name.maxLength=64;name.placeholder=t('map.name','Name this view');
    name.setAttribute('aria-label',t('map.favName','Favorite name'));
    name.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
    save.className='btn gold';save.type='submit';save.textContent=t('map.save','Save current view');
    form.append(name,save);list.append(form,heading);
    function write(next,message){
      try{
        if(favoriteKey!=='world.favorites.v1.'+locationKey()||JSON.stringify(readViews())!==JSON.stringify(rows)){
          status.textContent=t('map.changed','Favorites changed. Reopen Favorites to refresh.');return;
        }
        localStorage.setItem(favoriteKey,JSON.stringify(next));
      }catch{status.textContent=t('map.error','Could not save. Check browser storage.');return}
      showViews();status.textContent=message;
    }
    form.onsubmit=e=>{
      e.preventDefault();
      const [lat,lon]=frame.coords(px,pz);
      const {yaw,pitch,dist}=camera;
      if(![lat,lon,yaw,pitch,dist].every(Number.isFinite)||Math.abs(lat)>85||Math.abs(lon)>180){
        status.textContent=t('map.outdoors','Move outdoors to save a view.');return;
      }
      let label=name.value.trim();
      if(!label){
        let i=1;
        do{label=t('map.numberedView','View {number}',{number:formatNumber(i++)})}while(rows.some(r=>r.name===label));
      }
      const same=p=>p.name===label&&Math.abs(p.lat-lat)+Math.abs(p.lon-lon)<1e-6;
      const rest=rows.filter(p=>!same(p));
      if(rest.length>=100){status.textContent=t('map.limit','Remove a favorite to save another (100 max).');return}
      write([{name:label,lat,lon,yaw,pitch,dist,...viewAngles(camera)},...rest],t('map.saved','Saved · {name}',{name:label}));
    };
    for(const row of rows){
      const line=document.createElement('div'),remove=document.createElement('button');
      line.className='atlas-saved';
      const {name,lat,lon,yaw,pitch,dist,heading,tilt}=row;
      const visit=option({name,loc:[lat,lon],resume:true,yaw,view:{favorite:true,pitch,dist,heading,tilt}});
      remove.type='button';remove.textContent=t('common.remove','Remove');
      remove.setAttribute('aria-label',t('map.remove','Remove {name}',{name}));
      remove.onclick=()=>{
        if(remove.dataset.confirm==='yes')return write(rows.filter(p=>p!==row),t('map.removed','Favorite removed'));
        remove.dataset.confirm='yes';remove.textContent=t('common.confirm','Confirm');remove.setAttribute('aria-label',t('map.confirm','Confirm removal of {name}',{name}));
      };
      remove.onblur=()=>{delete remove.dataset.confirm;remove.textContent=t('common.remove','Remove');remove.setAttribute('aria-label',t('map.remove','Remove {name}',{name}))};
      line.append(visit,remove);list.append(line);
    }

  }
  favorites.onclick=showViews;
  // Individual approaches stay searchable, including provisional floor maps.
  const searchPlaces=reviewedPlaces.map(p=>({...p,key:fold(p.name)}));
  // Public entrances only. An attempted interior is visitable before review,
  // but it never creates a passing receipt or changes the asset's art tier.
  function drafts(items){
    for(const item of items){
      if(!item?.loc||searchPlaces.some(p=>p.name===item.name||metres(p.loc,item.loc)<3))continue;
      searchPlaces.push(item===station?item:{...item,draftFloor:true});
    }
  }
  const doe=near.find(p=>p.entry?.id==='cal-doe-main'&&p.name.includes('Main Stacks'))||
    near.find(p=>p.entry?.id==='cal-doe-main');
  if(doe)drafts([{...doe,name:'Doe Memorial Library · Main Stacks'}]);
  // Preserve the authored camera when an artist route matches a search result.
  drafts(galleries.filter(p=>p.campus&&p.gallery==='wallace-atrium'));
  for(const title of ['Memorial Church','Galen Stone Tower','Bovard','Royce Hall']){
    const route=authored.find(p=>!p.artId&&p.title===title);
    if(route&&!searchPlaces.some(p=>p.name===route.name||metres(p.loc,route.loc)<3))searchPlaces.push(route);
  }
  // The Denon arrival faces the gallery door, away from the glass pyramid.
  drafts([destinations.find(p=>p.buildingId==='louvre-court'),...galleries,station]);
  const areaCenters=popularOrder();
  let recentButton;
  if(devMap&&recentDeck.length){
    recentButton=document.createElement('button');
    recentButton.type='button';
    recentButton.className='atlas-recent';
    recentButton.textContent=t('map.recent','Recent');
    recentButton.setAttribute('aria-pressed','false');
    recentButton.onclick=()=>browse(true,recentDeck);
    popular.after(recentButton);
  }
  let deckOpen=!range,categoryOpen=false,page=0,collection=areaCenters,lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);
  filter.setAttribute('aria-label',t('map.browse','Browse destinations'));
  filter.options[0].textContent=t('map.categories','Categories');
  let campuses=[],malls=[],mallPlan,directoryPlan,seafloor=[],bathymetry;
  const oceanRequest=new AbortController();
  if(!range&&!preview)import('./dives/contours.js').then(async({contours})=>{
    const {signal}=oceanRequest;
    if(signal.aborted)return;
    bathymetry=contours($('.atlas-depth'),signal);
    redraw();
    const response=await fetch(new URL('../../assets/species/seafloor.json',import.meta.url),{signal});
    if(!response.ok)return;
    const features=await response.json();
    if(signal.aborted)return;
    seafloor=features.map(([name,lat,lon])=>({name,loc:[lat,lon],pos:project(lat,lon),key:fold(name),dive:true,category:'Underwater'}));
    if(categoryOpen&&filter.value==='Underwater'&&!selected&&!input.value)filter.onchange();
    redraw();
  }).catch(()=>{});
  // Atlas is imported during startup. Load the optional floor data only
  // after the map opens and keep an in-flight search or selection intact.
  const campusReady=import('./caltechMap.js').then(m=>{
    campuses=[m.campus];
    if(m.beckmanDraft)drafts([m.beckmanDraft]);
  }).catch(()=>{});
  const ready=import('./mallAtlas.js').then(async module=>{
    mallPlan=module.mallPlan;directoryPlan=module.directoryPlan;
    malls=await module.mallDestinations();
    drafts(malls.filter(m=>m.mall?.paths?.length&&m.mall.shops?.length));
  }).catch(()=>{});
  function sameArrival(p,item){
    if(p.buildingId)return p.buildingId===item.buildingId;
    if(!p.loc||p===station||metres(p.loc,item.loc)>=100)return false;
    if(fold(p.name||'')===item.key)return true;
    // A campus approach may be named for the quad and target a specific building.
    const title=fold(p.title||'');
    return !!title&&metres(p.loc,item.loc)<5&&item.key.endsWith(' '+title);
  }
  const artistReady=artistPlaces().then(rows=>{
    // Keep mapped buildings and multi-stop visits before the much longer
    // catalogue of single outdoor artworks. Retain all routes for search.
    rows.sort((a,b)=>Number(!!a.view?.art)-Number(!!b.view?.art));
    for(const row of rows){
      const item={...row,key:fold(row.name)};
      if(item.outdoor&&item.view?.art)item.artId=row.buildingId;
      // Keep the existing gallery or directory action for duplicate routes.
      // Different venues sharing an entrance remain separately selectable.
      const at=searchPlaces.findIndex(p=>sameArrival(p,item));
      if(row.searchTerms)item.key+=' '+fold(row.searchTerms);
      if(at<0)searchPlaces.push(item);
      else if(searchPlaces[at].status!=='pass')searchPlaces[at]={...searchPlaces[at],...item};
    }
  });
  const randomTravel=$('.atlas-random');
  randomTravel.hidden=!!range;
  randomTravel.disabled=!areaCenters.length;
  randomTravel.onclick=()=>{
    if(range||travel.disabled||randomTravel.disabled||!areaCenters.length||!view.isConnected)return;
    cancelSearch();
    const pick=luckyStop(areaCenters,frame.coords(px,pz));
    selected=pick;
    depart(pick);
  };
  Promise.all([ready,campusReady,artistReady]).then(()=>{
    if(!view.isConnected||selected||list.querySelector('section'))return;
    if(request){
      const matches=nearbyMatches(input.value.trim()).filter(p=>p.mall||p.directory);
      if(matches.length){
        list.prepend(...matches.map(option));
        status.textContent=t('map.world','World destinations');
      }
      return;
    }
    if(input.value.trim())local();
    else if(categoryOpen&&['Malls','Campuses'].includes(filter.value))filter.onchange();
    else if(!preview&&!categoryOpen&&!deckOpen&&favorites.getAttribute('aria-pressed')!=='true'&&nearDirectories().length)local();
  });
  filter.onchange=()=>{
    if(!filter.value)return browse(true);
    categoryOpen=true;deckOpen=false;input.value='';
    collection=filter.value==='Malls'?malls:destinations.filter(p=>!filter.value||p.category===filter.value);
    if(filter.value==='Campuses')collection=campuses.concat(collection);
    if(filter.value==='Sights')collection=[...galleries,...collection];
    if(filter.value==='Underwater')collection=collection.concat(seafloor);
    page=0;lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);local();
  };
  function results(items,title,paged=false){
    tilePreview?.abort();selected=null;trip.hidden=true;status.textContent=title;
    favorites.setAttribute('aria-pressed','false');
    
    popular.setAttribute('aria-pressed',String(paged&&deckOpen&&collection===areaCenters));
    recentButton?.setAttribute('aria-pressed',String(paged&&deckOpen&&collection===recentDeck));
    filter.hidden=!!input.value.trim()||!!range;
    pages.hidden=!paged||lastPage===0&&filter.value!=='Art';
    if(paged){
      prev.disabled=page===0;next.disabled=page===lastPage;
      number.textContent=formatNumber(page+1)+' / '+formatNumber(lastPage+1);
    }
    list.replaceChildren(...items.slice(0,resultLimit).map(item=>option(item)));
    if(!paged&&input.value.trim())addDistricts();
    list.scrollTop=0;$('.map-side').scrollTop=0;
    draw();
  }
  function browse(showPopular,deck=areaCenters){
    input.value='';filter.value='';categoryOpen=false;deckOpen=showPopular;
    collection=deck;page=0;lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);
    local();
  }
  popular.onclick=()=>browse(true);
  function turn(delta){
    const target=page+delta;
    if(target<0||target>lastPage)return;
    page=target;local();
  }
  prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
  $('.map-side').addEventListener('keydown',e=>{
    if(pages.hidden||e.target===input||!['PageUp','PageDown'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    turn(e.key==='PageUp'?-1:1);
    list.querySelector(deckOpen?'.atlas-option':'button')?.focus({preventScroll:true});
  });
  function draw(){
    // Wait for a local selection before fetching any hidden street tiles.
    if(observations?.overview)return;
    const w=view.clientWidth,h=view.clientHeight;
    if(!w||!h)return;
    const level=Math.round(zoom),count=2**level,tile=size()/count,ox=cx*size()-w/2,oy=cy*size()-h/2,wanted=new Set();
    for(let i=Math.floor(ox/tile);i*tile<ox+w;i++)for(let j=Math.max(0,Math.floor(oy/tile));j<count&&j*tile<oy+h;j++){
      const k=level+'/'+i+'/'+j;wanted.add(k);
      let img=images.get(k);
      if(!img){
        img=streetTile(level,i,j);
        images.set(k,img);tiles.append(img);
      }
      img.style.width=img.style.height=(tile+.5)+'px';
      img.style.transform='translate('+(i*tile-ox)+'px,'+(j*tile-oy)+'px)';
    }
    for(const [k,img] of images)if(!wanted.has(k)){img.remove();images.delete(k)}
    bathymetry?.(cx,cy,size(),w,h,level);
    drawDetail?.(cx,cy,size(),w,h);
    if(observations){observations(level,count,tile,ox,oy,w,h);return}
    const placed=[],active=new Set(),captions=[],shownArt=new Set();
    function pin(pos,label,kind,item,detail=false){
      if(item?.artId&&shownArt.has(item.artId))return;
      const x=w/2+(pos[0]-cx-Math.round(pos[0]-cx))*size(),y=h/2+(pos[1]-cy)*size();
      if(x<0||y<0||x>w||y>h||kind==='waypoint'&&placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<44))return;
      placed.push([x,y]);
      if(item?.artId)shownArt.add(item.artId);
      const key=kind==='waypoint'?item:kind;
      active.add(key);
      let el=markers.get(key);
      if(!el){
        el=document.createElement(item?'button':'span');
        el.className='atlas-pin '+kind;
        if(item)el.onclick=()=>{if(kind!=='chosen')select(item)};
        markers.set(key,el);pins.append(el);
      }
      label=worldLabel(label);
      if(el.title!==label){el.title=label;el.setAttribute('aria-label',label)}
      el.style.left=x+'px';el.style.top=y+'px';
      if(kind==='player')el.style.transform='translate(-50%,-50%) rotate('+(Math.PI-(camera?.yaw||0))+'rad)';
      if(kind==='waypoint'&&item!==station&&label){
        const art=!!item.artId||item.type==='artwork'||detail==='art';
        if(art)el.classList.add('atlas-art');
        captions.push({x,y,el,label,art,priority:detail||art||item.gallery?1:0});
      }
    }
    if(selected)pin(project(...selected.loc),pinLabel(selected),'chosen',selected);
    if(!preview)pin(me,'You','player');
    if(!range){
      const extent=h/(2*size());
      for(const {item,pos} of popularPins){
        if(Math.abs(pos[1]-cy)>extent)continue;
        pin(item.view?.art&&zoom>=15?project(...item.view.art):pos,pinLabel(item),'waypoint',item);
      }
    }
    if(!range)for(const site of dives)pin(project(...site.loc),site.name,'waypoint',site);
    if(zoom>=5&&seafloor.length){
      const span=w/(2*size()),rise=h/(2*size());
      let shown=0;
      for(const feature of seafloor){
        const [u,v]=feature.pos;
        if(Math.abs(v-cy)>rise||Math.abs(u-cx-Math.round(u-cx))>span)continue;
        pin(feature.pos,feature.name,'waypoint',feature);
        if(active.has(feature)&&++shown>=36)break;
      }
    }
    if(zoom>=14){
      pin(project(...station.loc),station.name+' · Floor map','waypoint',station);
      const badge=markers.get(station);
      if(badge&&!badge.firstChild){
        badge.style.cssText='border-radius:50%;transform:translate(-50%,-50%);width:28px;height:28px;background:#174e89;color:white;font:bold 15px system-ui;padding:0;left:'+badge.style.left+';top:'+badge.style.top;
        badge.textContent='B';
      }
    }
    if(!range&&zoom>=15){
      const scale=size(),extent=h/(2*scale),span=w/(2*scale);
      const budget=Math.min(52,Math.max(8,Math.floor(w*h/11000)));
      let added=0;
      bands:for(let b=Math.floor((cy-extent)*4096);b<=Math.floor((cy+extent)*4096);b++){
        const band=landmarksByBand.get(b);if(!band)continue;
        for(const {item,pos,minZoom,art} of band){
          if(!devMap&&!item.entry)continue;
          const dx=pos[0]-cx;
          if(zoom<minZoom||Math.abs(pos[1]-cy)>extent||Math.abs(dx-Math.round(dx))>span)continue;
          pin(pos,pinLabel(item),'waypoint',item,art?'art':'building');
          if(active.has(item)&&++added>=budget)break bands;
        }
      }
    }
    if(zoom>=18)for(const item of doors){
      if(!positions.has(item))positions.set(item,project(...item.loc));
      pin(positions.get(item),item.name,'waypoint',item);
      markers.get(item)?.classList.add('entrance');
    }
    for(const item of waypoints){
      if(!range&&zoom>=15&&(detailItems.has(item)||artIds.has(item.artId)))continue;
      if(pyramidMatch(item)||pyramidPins.some(p=>p.item.artId===item.artId))continue;
      if(!positions.has(item))positions.set(item,project(...item.loc));
      pin(positions.get(item),item.name,'waypoint',item);
    }
    // Share the actual travel button so a caption tap selects its pin.
    const boxes=[];
    // Keep visible names ahead of pins just entering the viewport.
    captions.sort((a,b)=>b.priority-a.priority||Number(captionSlots.has(b.el))-Number(captionSlots.has(a.el)));
    for(const {x,y,el,label,art,priority} of captions){
      const parts=label.split(' · ');
      const name=art?label:parts.at(-1)==='North Korea'&&parts.length>1?parts[0]:
        priority&&label.length<=32?label:
        /^(San Francisco|New York|Paris|London|Tokyo)$/.test(parts.at(-1))?parts[0]:parts.at(-1);
      if(!widths.has(name))widths.set(name,Math.ceil(pen.measureText(name).width)+10);
      const half=widths.get(name)/2;
      let tag=el.querySelector('.place-caption');
      const previous=captionSlots.get(el);
      let shown=false;
      // Reuse the same clickable pin, including local and dive waypoints.
      // A busy row may have room to the side even if both vertical slots fail.
      const slots=[[-28,0],[28,0],[0,half+25],[0,-half-25],[-28,half],[28,half],[-28,-half],[28,-half]];
      if(previous)slots.unshift(previous);
      for(const [offset,shift] of slots){
        const line=y+offset,left=Math.max(5,Math.min(w-half*2-5,x-half+shift)),right=left+2*half;
        if(right>w-4||line<13||line>h-23||left<64&&line<172||right>w-125&&line<58)continue;
        if(placed.some(([px,py])=>Math.abs(py-line)<24&&px>left-12&&px<right+12)||
          boxes.some(b=>Math.abs(b.line-line)<22&&left<b.right+5&&right>b.left-5))continue;
        if(!tag){tag=document.createElement('span');tag.className='place-caption';el.append(tag);}
        shown=true;
        captionSlots.set(el,[offset,shift]);
        if(tag.hidden)tag.hidden=false;
        if(tag.textContent!==name)tag.textContent=name;
        tag.style.transform=(el.classList.contains('entrance')?'':'rotate(-45deg) ')+'translate('+(left+half-x)+'px,'+offset+'px) translate(-50%,-50%)';
        boxes.push({left,right,line});break;
      }
      if(!shown){
        captionSlots.delete(el);
        if(tag&&!tag.hidden)tag.hidden=true;
      }
    }
    for(const [key,el] of markers)if(!active.has(key)){el.remove();markers.delete(key)}
  }
  const nav=body.querySelectorAll('.atlas-nav button');
  let queued=false;
  function redraw(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;if(view.isConnected)draw()})}}
  function scale(d,x=0,y=0){
    const before=size();
    zoom=Math.max(2,Math.min(observations?(range.material?15:range.distribution?areaZoom:5):19,zoom+d));
    cx+=x*(1/before-1/size());cy=Math.max(0,Math.min(1,cy+y*(1/before-1/size())));
    redraw();
  }
  function relative(e){
    const r=view.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2];
  }
  nav[0].onclick=()=>scale(1);nav[1].onclick=()=>scale(-1);
  nav[2].onclick=()=>{[cx,cy]=me;zoom=16;browse(true)};
  // Save the final view direction, including the camera's automatic lift.
  function viewAngles(cam){
    if(!cam)return {};
    const {fx,fy,fz}=cam,flat=Math.hypot(fx,fz);
    return flat>1e-5?{heading:Math.atan2(fx,-fz)/rad,tilt:Math.atan2(fy,flat)/rad}:{};
  }
  // Resolve the visible center only on activation. Google chooses the
  // nearest available panorama, which may be offset from the map pin.
  if(!range)addViewShare($('.atlas-view-actions'),readView??(()=>{
    const [lat,lon]=coords(cx,cy);
    return {go:'earth',lat,lon};
  }));
  $('.atlas-google').onclick=()=>{
    const [lat,lon]=coords(cx,cy);
    if(!Number.isFinite(lat)||!Number.isFinite(lon))return;
    const center=encodeURIComponent(lat.toFixed(6)+','+lon.toFixed(6));
    let url='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+center;
    const saved=selected?.view?.favorite&&Math.abs(lat-selected.loc[0])+Math.abs(lon-selected.loc[1])<1e-6;
    let {heading,tilt:pitch}=viewAngles(camera);
    if(saved){
      heading=Number.isFinite(selected.view.heading)?selected.view.heading:180-selected.yaw/rad;
      pitch=Number.isFinite(selected.view.tilt)?selected.view.tilt:-selected.view.pitch/rad;
    }
    if(Number.isFinite(heading))url+='&heading='+((Math.round(heading*100)/100+360)%360);
    if(Number.isFinite(pitch))url+='&pitch='+Math.max(-90,Math.min(90,Math.round(pitch*100)/100));
    window.open(url,'_blank','noopener,noreferrer');
  };
  view.onwheel=e=>{
    if(e.target.closest('.atlas-credit'))return;
    if(e.target.closest('.atlas-trip'))return;
    e.preventDefault();e.stopPropagation();
    const pixels=e.deltaY*(e.deltaMode?16:1);
    scale(Math.max(-1,Math.min(1,-pixels/(e.ctrlKey?55:300))),...relative(e));
  };
  const pointers=new Map();
  let pinch=null;
  function pair(){
    const [[x,y],[u,v]]=pointers.values();
    return {x:(x+u)/2,y:(y+v)/2,d:Math.max(1,Math.hypot(u-x,v-y))};
  }
  view.onpointerdown=e=>{
    if(e.target.closest('.atlas-nav,.atlas-view-actions,.atlas-trip,.atlas-credit,a'))return;
    view.setPointerCapture(e.pointerId);pointers.set(e.pointerId,relative(e));
    if(pointers.size===2){pinch=pair();drag=null;return}
    drag={x:e.clientX,y:e.clientY,cx,cy,pin:e.target.closest('button.atlas-pin')};
  };
  view.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,relative(e));
    if(pinch&&pointers.size===2){
      const next=pair();cx-=(next.x-pinch.x)/size();cy-=(next.y-pinch.y)/size();
      scale(Math.log2(next.d/pinch.d),next.x,next.y);pinch=next;return;
    }
    if(!drag)return;
    cx=drag.cx-(e.clientX-drag.x)/size();cy=Math.max(0,Math.min(1,drag.cy-(e.clientY-drag.y)/size()));redraw();
  };
  view.onpointercancel=e=>{pointers.delete(e.pointerId);drag=pinch=null};
  view.onpointerup=e=>{
    pointers.delete(e.pointerId);
    if(pinch){pinch=drag=null;return}
    if(observations){
      if(drag&&e.isPrimary&&e.button===0&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
        const [x,y]=relative(e);
        const [lat,lon]=coords(cx+x/size(),cy+y/size());
        if(Math.abs(lat)<=85)observations.tap?.(lat,lon);
      }
      drag=null;return;
    }
    if(!drag||!e.isPrimary)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
      if(drag.pin){const pin=drag.pin;drag=null;pin.click();return}
      const rect=view.getBoundingClientRect();
      const loc=coords(cx+(e.clientX-rect.left-rect.width/2)/size(),cy+(e.clientY-rect.top-rect.height/2)/size());
      // If a nearby label suppressed the button, a tap on the ring itself
      // still selects the approach. Leave ordinary dropped pins untouched.
      const hit=!range&&zoom>=14&&pyramidPins.find(({pos:[u,v]})=>
        Math.hypot((u-cx)*size()+rect.width/2+rect.left-e.clientX,
                   (v-cy)*size()+rect.height/2+rect.top-e.clientY)<=12);
      select(hit?hit.item:{loc,droppedPin:true});
    }
    drag=null;
  };
  // Keep nearby club and place names visible when Search adds worldwide
  // results. A full name wins over a substring, then distance breaks ties.
  function nearbyMatches(query){
    const key=fold(query);
    if(!key)return [];
    const featured=landmarks(key),matches=[...(locations.get(key)||[])];
    const words=key.split(' ');
    for(const item of near){
      if(matches.length>=resultLimit)break;
      if(item.key!==key&&words.every(w=>item.key.includes(w)||item.tags?.includes(w)))matches.push(item);
    }
    const terms=key.replace(/\bnyc\b/g,'new york').split(' ');
    const suggestions=destinations.concat(seafloor).filter(p=>terms.every(t=>p.key.includes(t))&&
      !featured.some(q=>Math.abs(q.loc[0]-p.loc[0])+Math.abs(q.loc[1]-p.loc[1])<.0005));
    // Keep authored entrances and exact matches before the general suggestions.
    const indoor=[...gallerySearch(terms),...campuses.concat(malls).filter(p=>terms.every(t=>p.key.includes(t)))];
    const listed=searchPlaces.filter(p=>p.buildingId&&words.every(w=>p.key.includes(w)));
    // USC already has an authored Bovard route. These two walks have no
    // separate search route, so retain them even outside the Popular list.
    const cityStart=['jerusalem','jaffa gate','jerusalem jaffa gate','jaffa gate jerusalem','שער יפו','ירושלים','باب الخليل','القدس'].includes(key)?jaffaGate:
      pyongyangQuery(key)?mansudaeWalk:sfQuery(key)?sfStart:
      key.includes('valencia')&&terms.every(t=>fold(valencia.name).includes(t))?valencia:
      key.includes('battery')&&terms.every(t=>fold(battery.name).includes(t))?battery:null;
    // A nearby building centroid can be behind the facade. Prefer the
    // photographed outdoor approach for exact Pyongyang sight searches.
    const approach=suggestions.find(p=>p.view?.streetView&&p.name.endsWith(' · Pyongyang · North Korea')&&
      fold(p.name.split(' · ')[0])===key);
    const starts=cityStart?[{...cityStart,key}]:approach?[{...approach,key}]:[];
    if(!starts.length&&key.length>=3)for(const [,stop,aliases] of monumentWalks){
      const label=fold(stop.name),index=label+' '+fold(aliases);
      if((label.includes(key)||words.length>1||aliases.split(' ').includes(key))&&
         words.every(w=>index.includes(w))&&!['mexico','india','temple','new'].includes(key))
        starts.push({...stop,key});
    }
    if(key.length>=3)for(const other of extraVisits){
      if(words.every(w=>fold(other.name).includes(w)))starts.push({...other,key});
    }
    const candidates=[...starts,...listed,...indoor,...featured,...matches.filter(i=>i.entry||i.key===key),...suggestions,
      ...matches.filter(i=>!i.entry&&i.key!==key),...songMatches(key)];
    // A campus tower is both a named building and an artwork. Keep the
    // authored approach, including its camera, when both name the same site.
    const art=candidates.filter(p=>p.artId),seenArt=new Set();
    return candidates.filter(p=>{
      if(starts.includes(p))return true;
      if(approach&&(p===approach||p.key===key&&p.loc&&
        Math.hypot(p.loc[0]-approach.loc[0],p.loc[1]-approach.loc[1])<.006))return false;
      if(cityStart===jaffaGate&&p.name==='Jerusalem')return false;
      if(cityStart===mansudaeWalk&&p.name?.startsWith('Mansudae Grand Monument Approach'))return false;
      if(sfStart&&cityStart===sfStart&&(p===office||p.name===office.name))return false;
      if(!listed.includes(p)&&p.loc&&listed.some(q=>sameArrival(p,q)))return false;
      if(!p.artId&&art.includes(pyramidMatch(p)))return false;
      if(p.artId){
        if(seenArt.has(p.artId))return false;
        seenArt.add(p.artId);
        return true;
      }
      // A street pin can mark the work itself, well away from its visitor station.
      return p.entry||!p.loc||!art.some(q=>fold(q.name)===fold(p.name)&&
        (Math.hypot(q.loc[0]-p.loc[0],q.loc[1]-p.loc[1])<.0007||
          q.view?.art&&metres(q.view.art,p.loc)<=2));
    });
  }
  function nearDirectories(){
    return campuses.concat(malls).filter(p=>p.directory&&metres(p.loc,frame.coords(px,pz))<125);
  }
  function local(){
    cancelSearch();
    const text=input.value.trim();
    if((deckOpen||categoryOpen)&&!text){
      const start=page*pageSize;
      const first=collection.slice(start,start+pageSize);
      results(first,deckOpen||collection.length?'':t('map.noFloor','No floor maps available.'),true);
      if(categoryOpen&&filter.value==='Art')artPage(start,first);
      return;
    }
    if(preview&&!text){
      const pos=preview.pos;
      results([near[0]],pos?.name?t('map.last','Last visit'):'');
      const hint=document.createElement('p');
      hint.textContent=t('map.hint','Search for an address or tap the map to choose where to travel.');
      list.append(hint);
      return;
    }
    const atStation=Math.hypot(...frame.position(...station.loc).map((v,i)=>v-(i?pz:px)))<2200;
    results(text?nearbyMatches(text):atStation?[station,...waypoints]:[...nearDirectories(),...waypoints],text?t('map.ask','Select a place or search worldwide'):'');
    if(text){
      const {signal}=artRequest=new AbortController();
      artTimer=setTimeout(async()=>{
        try{
          const {rows}=await searchArt(text,0,8,signal);
          if(rows.length&&!signal.aborted&&view.isConnected)results(mergeArt(nearbyMatches(text),rows),t('map.world','World destinations'));
        }catch{} // Keep local matches if the catalog is offline.
      },200);
    }
    if(!text&&previous){
      const {lat,lon,yaw,name}=previous;
      const entry=option({loc:[lat,lon],name,resume:true,yaw});
      entry.textContent=name?t('map.lastNamed','Last visit · {name}',{name}):t('map.last','Last visit');
      list.prepend(entry);
    }
  }
  input.oninput=local;
  input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
  $('form').onsubmit=async e=>{
    e.preventDefault();const q=input.value.trim();
    if(!q)return local();
    input.blur();cancelSearch();trip.hidden=true;selected=null;draw();
    const loc=coordinatePair(q);
    if(loc){input.value='';local();return select({loc,droppedPin:true})}
    request=new AbortController();
    const current=request;
    let regional=[];
    const extras=searchArt(q,0,8,current.signal).then(({rows})=>{
      if(request!==current||current.signal.aborted||!view.isConnected)return;
      regional=rows;
      if(rows.length)results(mergeArt(nearbyMatches(q),rows),t('map.world','World destinations'));
    }).catch(()=>{});
    let nearby=nearbyMatches(q);
    if(nearby.length)results(nearby,t('map.world','World destinations'));
    const timer=setTimeout(()=>current.abort(),12000);
    status.textContent=t('map.looking','Looking up address…');
    try{
      const [{hits:rows,area}]=await Promise.all([worldwide(q,current.signal),extras]);
      if(request!==current||current.signal.aborted||!view.isConnected)return;
      nearby=mergeArt(nearbyMatches(q),regional);
      // The city result already leads local search. Keep explicit POIs and other cities.
      const hits=rows.filter(({properties:p})=>!(sfStart&&sfQuery(fold(q))&&p.name==='San Francisco'&&
        p.state==='California'&&p.osm_value==='city')).map(f=>{
        const p=f.properties,[lon,lat]=f.geometry.coordinates;
        const display=placeParts(p);
        const address=[p.housenumber,p.street].filter(Boolean).join(' ');
        const name=shortPlace([display.title,address,display.city,display.state,display.country]).join(', ');
        const region=localityRegion(p);
        return {name,place:p,loc:[lat,lon],title:display.title||address||display.city||region[0],region:region.length?region:undefined};
      }).filter(i=>i.name&&Math.abs(i.loc[0])<=85&&Math.abs(i.loc[1])<=180&&!sameArtPin(i,regional)&&!nearby.includes(pyramidMatch(i)));
      if(nearby.length||hits.length){
        const first=nearby.filter(p=>p.mall||p.directory||p===station||p.view||p.entry||p.key===fold(q)).slice(0,6);
        const rest=nearby.filter(p=>!first.includes(p));
        results([...first,...hits,...rest],area?t('map.near','Near {area} · check the map pin',{area}):t('map.select','Select a destination'));
      }
      else status.textContent=t('map.notFound','No address found. Tap the map to drop a pin.');
    }catch{
      await extras;
      if(request!==current||!view.isConnected)return;
      nearby=mergeArt(nearbyMatches(q),regional);
      if(nearby.length)results(nearby,t('map.world','World destinations'));
      else status.textContent=t('map.unavailable','Address search unavailable. Tap the map to drop a pin.');
    }
    finally{clearTimeout(timer)}
  };
  const observer=new ResizeObserver(()=>{if(view.isConnected)draw();else {observer.disconnect();drawDetail?.stop();request?.abort();stopCoverage?.();stopCapture?.()}});
  observer.observe(view);
  if(locationPreview){
    $('.atlas').classList.add('location-preview');
    local();select(locationPreview);
    travel.focus({preventScroll:true});
  }else if(artPreview){
    const {id,work}=artPreview;
    // Museum objects use the public approach and its bearing. Their
    // exhibit coordinates belong to the continuous walk inside.
    const site=work.gallery&&galleries.find(p=>p.gallery===work.gallery);
    const item=work.gallery?site&&{...site,name:work.name+' · '+site.name,view:true}:
      artById.get(id)||asDestination([id,work]);
    if(item){
      results([item],'');
      
      select(item);
    }else local();
  }else if(range?.taxon && (range.places?.length||range.areas?.length)){
    let focused,survey;
    function center(place,previewing=false){
      focused=place;
      if(selected?.fieldArea){
        clearGuide();tilePreview?.abort();selected=null;trip.hidden=true;
      }
      [cx,cy]=project(place.lat,place.lon);
      zoom=place.zoom||(place.point?10:4);
      // Fit the survey boundary in the usable space above the trip card.
      survey=!!(place.radius&&place.key&&!place.bits&&place.birdCell==null&&!range.material);
      if(survey){
        const room=Math.max(50,Math.min(view.clientWidth,view.clientHeight-(previewing?165:10))*.43);
        const fit=room*360*111.2*Math.cos(place.lat*rad)/(256*place.radius);
        zoom=Math.max(2,Math.min(zoom,Math.log2(fit)));
      }
      // A fitted public garden can be more precise than a regional survey.
      // Keep the same level of detail for its pin and the first zoom gesture.
      areaZoom=Math.min(19,Math.max(10,zoom));
      if(view.clientWidth<480 && zoom===3) zoom=2.65;
      if(!previewing)draw();
    }
    observations=observationLayer(view,$('.map-side'),range,center,{
      destination:place=>areaDestination(place,range.group),
      preview:item=>{
        // Reuse the Maps trip card. Only its Travel button can move the player.
        // GBIF tiles support only the five regional zoom levels.
        if(!range.distribution)areaZoom=Math.min(5,zoom);
        select({...item,fieldArea:true,survey});
        travel.focus({preventScroll:true});
      }
    });
    nav[2].setAttribute('aria-label',t('guide.center','Reset location map'));
    nav[2].onclick=()=>center(focused);
    center(range.places?.[0]||range.areas[0]);
  }else if(range?.regions?.length){
    const items=range.regions.map(r=>({name:r.name,loc:[r.lat,r.lon],range:true}));
    results(items,'');
    
    select(items[range.regions.indexOf(range.selected)]||items[0]);
  }else if(underwater){
    filter.value='Underwater';filter.onchange();
  }else local();
  return ()=>{oceanRequest.abort();observations?.dispose?.();observer.disconnect();drawDetail?.stop();tilePreview?.abort();cancelSearch();stopCoverage?.();stopCapture?.()};
}

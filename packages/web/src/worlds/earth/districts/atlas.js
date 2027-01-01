import {tennisStops,localTennis} from './tennisIndex.js';
import {stations as gladeStations} from './gladeSportsData.js';
import {skiPlaces,northstar} from './skiPlaces.js';
import {erebus} from '../regions/antarctica/erebus.js';
import {featuredLocation} from './featuredLocations.js';
import {mapCredits} from '../../../dataCredits.js';
import {andersonWorks,andersonApproach,andersonFocus} from './andersonWorks.js';
import {washingtonApproach,washingtonArt} from './washingtonArt.js';
import {machuPicchu,machuPicchuWalks} from './machuPicchu.js';
import {neighbors as monumentNeighbors,monumentPlan} from './monumentPlans.js';
import {worldLabel} from '../../../maps/submaps/circulation.js';
import {emit,G} from '../../../core.js';
import {places as taiwanPlaces} from './tierZeroTaiwan.js';
import {places as amazonPlaces} from './tierZeroAmazon.js';
import {reviewedPlaces,artistPlaces} from './tierZeroPlaces.js';
import {mapNav,mapTrip,mapBrowse,addViewShare} from '../../../maps/mapControls.js';
import {diveSites,divePin} from '../../ocean/navigation/sites.js';
import {localCapture,watchCapture} from './captureOptIn.js';
import { observationLayer } from '../../../maps/sightingMap.js';
import {distanceKm,shortDistance} from '../../../distance.js';
import {t, htmlText as msg, number as formatNumber} from '../../../i18n.js';
import {artDirectory,browseArt,searchArt,asDestination,localArtBatches} from './artLibrary.js';
import {fold,landmarks,worldwide,authored,songMatches,shibuya,bund} from './search.js';
import {coveragePanel} from './coverage.js';
import * as coverageData from './coverage.js';
import {palaceMapLabel,siteLabel,siteBanner,region as localityRegion,placeParts,shortPlace} from '../../../locality.js';
import {detailedAreas} from './detailedAreas.js';
import {monumentCities} from './popularMonuments.js';
import {popularAreas,officePlaces,popularSights,uclouvain,mcmaster} from './popularAreas.js';
import {projection,gladeStart,N} from '../geography/projection.js';
import {outdoorArt} from './outdoorArt.js';
import {account} from '../../../account.js';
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
      ['inv137',t('art.inv137.name',"Susanna and the Elders"),"Paolo Veronese, possibly with Benedetto Caliari Paolo Caliari Véronèse Suzanne et les vieillards Susana y los viejos INV 137"],
      ['inv402',t('art.inv402.name',"The Adoration of the Shepherds with a Donor"),"Palma Vecchio Jacopo Nigreti Negretti L'Adoration des bergers avec une donatrice La adoración de los pastores con una donante INV 402"],
      ['inv818',t('art.inv818.name',"The Adoration of the Christ Child with Three Angels"),"Lorenzo Lotto L'Adoration de l'Enfant Jésus avec la Vierge, saint Joseph, le petit saint Jean Baptiste, sainte Élisabeth, saint Zacharie et trois anges ou La Reconnaissance de la nature divine du Christ La adoración del Niño Jesús con tres ángeles INV 818"],
      ['inv139',t('art.inv139.name',"Madonna and Child with Saint George, Saint Justina and a Benedictine Monk"),"Paolo Veronese Vierge à l'Enfant avec saint Georges et sainte Justine présentant un bénédictin agenouillé La Virgen y el Niño con san Jorge, santa Justina y un monje benedictino INV 139"],
      ['rf2110',t('art.rf2110.name',"Portrait of Vincenzo Cappello"),"Palma Giovane Vincenzo Cappello (1469-1541), amiral, diplomate et procurateur vénitien, dit à tort Portrait de Nicolo Cappello (1547-1613), petit-fils du précédent et gouverneur de galère en 1576 Retrato de Vincenzo Cappello RF 2110"],
      ['inv125',t('art.inv125.name',"A Mythological Couple"),"Paris Bordon Un couple mythologique (Vénus et Anchise?) Una pareja mitológica INV 125"],
      ['inv752',t('art.inv752.name',"Jupiter and Antiope, known as the Pardo Venus"),"Titian Tiziano Vecellio Titien Jupiter et Antiope, dit aussi La Vénus du Pardo Júpiter y Antíope, conocida como la Venus del Pardo INV 752"],
      ['inv750',t('art.inv750.name',"Saint Jerome in Penitence"),"Titian Tiziano Vecellio Titien Saint Jérôme pénitent San Jerónimo penitente INV 750"],
      ['inv742',t('art.inv742.name',"Madonna and Child with Saints Stephen, Jerome and Maurice"),"Titian Tiziano Vecellio Titien La Vierge à l' Enfant avec saint Étienne, saint Jérôme et saint Maurice La Virgen y el Niño con san Esteban, san Jerónimo y san Mauricio INV 742"],
      ['inv148',t('art.inv148.name',"Saint Mark Crowning the Theological Virtues"),"Paolo Veronese Paolo Caliari Véronèse Saint Marc couronnant les Vertus théologales San Marcos corona a las virtudes teologales INV 148"],
      ['inv748',t('art.inv748.name',"The Crowning with Thorns"),"Titian Tiziano Vecellio Titien Le Couronnement d'épines La coronación de espinas INV 748"],
      ['inv138',t('art.inv138.name','Esther and Ahasuerus'),'Paolo Veronese Paolo Caliari Benedetto Caliari Esther et Assuérus Ester y Asuero INV 138'],
      ['inv146',t('art.inv146.name','The Pilgrims at Emmaus'),'Paolo Veronese Paolo Caliari Les Pèlerins d’Emmaüs Supper at Emmaus Los peregrinos de Emaús INV 146'],
      ['inv147',t('art.inv147.name','Jupiter Hurling Thunderbolts at the Vices'),'Paolo Veronese Paolo Caliari Jupiter foudroyant les Vices Júpiter fulmina a los Vicios INV 147'],
      ['inv570',t('art.inv570.name','The Coronation of the Virgin, known as Paradise'),'Jacopo Robusti Tintoretto Tintoret Le Couronnement de la Vierge Le Paradis El Paraíso Paradise INV 570'],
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
      ['usnm500000','Hatcher','Triceratops horridus USNM PAL 500000'],
      ['nmnh-mastodon',t('museum.mastodon','American mastodon'),'Mammut americanum Ice Age mastodonte americano Pleistocene'],
      ['nmnh-waterhole',t('art.nmnh-waterhole.name','Waterhole diorama'),'Henry elephants African savanna miniature diorama abrevadero elefantes'],
      ['nmnh-henry',t('art.henry','Henry · African bush elephant'),'African bush elephant Henry rotunda elefante africano'],
      ['nmnh-biodiversity',t('art.nmnhBiodiversity','Ocean biodiversity'),'Sant Ocean Hall Japanese spider crab sailfish pez vela cangrejo gigante japonés biodiversidad marina']
    ],tags:'National Museum of Natural History NMNH Washington DC USA fossils fósiles historia natural dinosaurs dinosaurios David H Koch Cretaceous Cretácico'},
  {gallery:'wallace-atrium',campus:true,approach:11.3,loc:[37.87189030,-122.26230110],yaw:.298,
    name:t('museum.atrium','VLSB · Wallace Atrium'),
    works:[
      ['bio-skull',t('museum.koshlandSkulls','Triceratops · Adult and baby'),'Koshland Bioscience Library VLSB skull cast fossil calf biblioteca cráneo fósil cría'],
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
  ...Object.values(andersonWorks).map(work=>({
    exhibitId:work.id,name:work.title+' · '+work.place,loc:work.view,subjectFirst:true,resume:true,
    yaw:Math.atan2((work.center[1]-work.view[1])*Math.cos(work.view[0]*Math.PI/180),work.view[0]-work.center[0]),
    view:{pitch:work.pitch},
    key:fold([work.title,work.artist,work.type,work.place,...work.tags,work.accession].join(' '))
  })),
  ...[...washingtonArt,{id:'dc-washington-houdon',name:'George Washington',terms:'Jean Antoine Houdon west chamber bronze statue'}].map(({id,name,terms})=>{
    const title=t('art.'+id+'.name',name);
    return {exhibitId:id,name:title+' · '+t('art.washingtonEntry','Washington Monument'),loc:washingtonApproach,
      yaw:-1.859584,resume:true,subjectFirst:true,key:fold(title+' '+name+' '+terms+' Washington Monument DC')};
  }),
  {areaId:'cal-sather-north',name:t('tower.stairs','Campanile · Observation stairs'),loc:[37.872144,-122.257855],
    key:'campanile sather tower uc berkeley climb observation deck bells stairs elevator mirador escaleras ascensor campanas',
    resume:true,view:{tower:true,pitch:-.045}},
  {areaId:'berkeley-rondo-ii',name:t('mining.pool','Hearst Mining Circle · Rondo II'),placeFirst:true,loc:[37.8735795,-122.2569697],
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
let lastShop;
function shopFloor(directory){
  const [level]=directory.selectedShop;
  const floor=new Map(directory.levels).get(level);
  return t('mall.floor','Floor {floor}',{floor});
}
function arrivalBanner(item){
  if(item.directory?.selectedShop){
    const d=item.directory;
    return {title:d.selectedShop[1],location:d.name,detail:shopFloor(d)};
  }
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
  const entrance=id===mcmaster.areaId?mcmaster:id===uclouvain.areaId?uclouvain:id==='pyongyang-mansudae'?mansudaeWalk:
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
const sportStops=gladeStations.map(({id,label,loc,name,es,tags})=>({
  areaId:id,name:label,key:fold([label,name,es,tags,'sport Berkeley deportes'].join(' ')),
  category:'Sights',loc,outdoor:true,resume:true,yaw:0,view:{pitch:-.16},placeFirst:true
}));
const tennisPin=p=>({...p,key:fold(p.name+' court courts tennis tenis sport deportes')});
sportStops.push(...tennisStops.map(tennisPin));
destinations.push(...sportStops);
const skiStops=skiPlaces.map(p=>({...p,key:fold(p.name+' ski skiing esquí nieve'),category:'Sights'}));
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
function bearing(loc,look){
  const [x,z]=project(...loc),[tx,tz]=project(...look);
  return Math.atan2(tx-x,tz-z);
}
function walk(areaId,name,loc,look,pitch){
  return {areaId,name,loc,look,yaw:bearing(loc,look),view:{pitch},resume:true,outdoor:true,placeFirst:true};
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
  return {areaId,name,loc,look:route.look,yaw,view,resume:true,outdoor:true,placeFirst:true};
}
// Share the office sidewalk, bearing and pitch with the authored 1455 Third Street route.
const office=authored.find(p=>p.title==='1455 Third Street'&&!p.artId);
const sfStart=routeWalk('sf-mission-bay','San Francisco · OpenAI',office);
const valencia=walk('sf-valencia','San Francisco · Valencia Street',[37.759566,-122.421469],[37.759566,-122.421521],.03);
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
const devAtlas=typeof document!=='undefined'?!!document.getElementById('dev-version'):import.meta.url.endsWith('?epicenters');
const monumentWalks=devAtlas?[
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
  ["visit-viejo5c41","Chichén Viejo · Casa del Fogón · 5C41",[20.67078041,-88.57175457],[20.67072412,-88.57177385],0.04,[["Casa del Fogón",[[-7.8,-3.38,5.45,6.76,"Aposento oriental"],[-2.35,-3.38,10.15,6.76,"Galería del fogón"]]]],"visit-viejo5c42"],
  ["visit-viejo5c42","Chichén Viejo · Casa de los Nichos · 5C42",[20.67078577,-88.57168306],[20.67084206,-88.57166379],0.04,[["Casa de los Nichos",[[1.75,-3,7.45,6,"Galería de la banqueta"],[-1.9,-3,3.65,6,"Cuarto de preparación"],[-5.51,-3,3.61,6,"Cuarto de los cántaros"],[-9.2,-3,3.69,6,"Aposento poniente"]]]],"visit-viejoborde"],
  ["visit-viejoborde","Chichén Viejo · Galería de la Muralla Sur",[20.67073877,-88.57256493],[20.67067638,-88.57257998],0.04,[["Galería de la Muralla Sur",[[7.25,-2.13,4.35,4.26,"Paso de la muralla"],[4.23,-2.13,3.02,4.26,"Cuarto de servicio"],[-8.19,-2.13,12.42,4.26,"Galería de columnas"],[-11.6,-2.13,3.41,4.26,"Aposento oriental"]]]],"visit-viejo5c8"],
  ["visit-viejoacceso6", "Chichén Viejo · Acceso 6", [20.67101977, -88.57276973], [20.67093956, -88.5727806], 0.02, [["Acceso 6", [[0.55, -4.32, 2.36, 3, "Bajada al patio"], [-4.7, -1.32, 9.4, 2.64, "Descanso"], [-2.36, 1.32, 1.26, 2.02, "Escalinata oriente"], [1.02, 1.32, 1.42, 2.27, "Escalinata poniente"]]]], "visit-viejo5c8"],
  ["visit-viejo5c8","Chichén Viejo · Casa del Pórtico · 5C8",[20.67079666,-88.57279745],[20.67078036,-88.57274263],0.04,[["Casa del Pórtico",[[-5.35,-3.55,17.35,2.53,"Reserva de vasijas"],[5.39,-1.02,6.61,4.57,"Cocina"],[-12,-0.02,6.65,3.57,"Sala de la banqueta"],[-12,-3.55,6.65,3.53,"Aposento norte"],[-5.35,-1.02,10.74,4.57,"Sala del pórtico"]]]],"visit-viejo5c25"],
  ["visit-viejo5c25","Chichén Viejo · Casa de la Terraza · 5C25",[20.67083323,-88.57281233],[20.67084594,-88.57285506],0.04,[["Casa de la Terraza",[[1.62,-1.95,3.02,3.9,"Despensa"],[-4.64,-1.95,3.02,3.9,"Aposento sur"],[-1.62,-1.95,3.24,3.9,"Sala de tejidos"]]]],"visit-viejoaltar"],
  ["visit-viejoaltar","Chichén Viejo · Altar de la Plaza Sur · 5C13",[20.67107121,-88.57240569],[20.6710168,-88.572424],0.04,[["Altar de la Plaza Sur",[[1,-0.8,2.16,1.6,"Escalinata este"],[-3.16,-0.8,2.16,1.6,"Escalinata oeste"],[-0.8,1,1.6,2.16,"Escalinata sur"],[-0.8,-3.16,1.6,2.16,"Escalinata norte"],[-1,-1,2,2,"Plataforma central"]]]],"visit-viejocabezas"],
  ["visit-viejocabezas","Chichén Viejo · Templo de las Cabecitas · 5C3",[20.67121215,-88.57241016],[20.6713109,-88.572374],0.04,[["Casa de las Cabecitas",[[1.27,-3.32,2.05,2.85,"Aposento oriental"],[-1.27,-3.32,2.54,2.85,"Altar de la lluvia"],[-3.32,-3.32,2.05,2.85,"Rincón de preparación"],[-3.32,-0.47,6.64,3.23,"Sala de las cabezas"],[-3.32,2.76,6.64,1.54,"Umbral de los atlantes"]]]],"visit-viejotumba"],
  ["visit-viejotumba","Chichén Viejo · Santuario de la Tumba · 5C12",[20.67151652,-88.57260102],[20.67152352,-88.57268904],0.04,[["Santuario funerario",[[-3,1.5,6,0.6,"Atrio oriental"],[-3,-1.5,1.5,3,"Preparación de ofrendas"],[1.5,-1.5,1.5,3,"Aposento norte"],[-1.5,-1.5,3,3,"Adoratorio"]]]],"visit-viejogranarco"],
  ["visit-viejogranarco","Chichén Viejo · El Arco · 5C35",[20.67190672,-88.57264654],[20.671802,-88.572637],0.04,[["El Arco",[[2.15,-2.65,4.1,5.3,"Taller de estuco"],[-6.25,-2.65,4.1,5.3,"Aposento oriental"],[-2.15,-4.85,4.3,9.7,"Paso abovedado"]]]],"visit-viejo5c32"],
  ["visit-viejo5c32","Chichén Viejo · Casa del Chultún · 5C32",[20.67190589,-88.572444],[20.6719654,-88.57243314],0.04,[["Casa del Chultún",[[-2.18,1.04,7.68,1.96,"Estancia de entrada"],[-2.18,-3,7.68,4.04,"Sala de columnas"],[-5.5,-3,3.32,6,"Aposento poniente"]]]],"visit-viejotambor"],
  ["visit-viejo5c33","Chichén Viejo · Casa de las Banquetas · 5C33",[20.67188887,-88.57246639],[20.67189572,-88.57250926],0.04,[["Casa de las Banquetas",[[-5,1.17,10,0.83,"Pasillo de servicio"],[-1.19,-2,6.19,3.17,"Sala de reunión"],[-5,-2,3.81,3.17,"Cuarto sur"]]]],"visit-viejo5c32"],
  ["visit-viejo5c34","Chichén Viejo · Casa del Vestíbulo · 5C34",[20.67186323,-88.57245529],[20.67185629,-88.57241184],0.04,[["Casa del Vestíbulo",[[-1,0.02,4,2.48,"Cuarto sur"],[-3,-2.5,3,2.52,"Cámara oriental"],[-3,0.02,2,2.48,"Vestíbulo"]]]],"visit-viejo5c32"],
  ["visit-viejo5c36","Chichén Viejo · Casa de las Seis Columnas · 5C36",[20.67181449,-88.57220712],[20.67193581,-88.57218499],0.04,[["Casa de las Seis Columnas",[[-5.2,2.5,10.4,5.5,"Pórtico de seis columnas"],[5.2,-2.5,5.3,5,"Almacén oriental"],[-5.2,-2.5,10.4,5,"Sala central"],[-10.5,-2.5,5.3,5,"Aposento oeste"]]]],"visit-viejo5c32"],
  ["visit-viejotambor","Chichén Viejo · Templo del Tambor",[20.67171656,-88.57234245],[20.67168825,-88.57222303],0.03,[["Templo del Tambor",[[-6,-4.75,12,9.5,"Basamento"],[2.21,-3.82,3.02,3.87,"Cuarto de preparación"],[-5.23,-3.82,3.02,3.87,"Aposento norte"],[-2.21,-3.82,4.42,3.87,"Cámara de fondo"],[-5.23,0.05,10.46,3.77,"Sala del tambor"]]]],"visit-viejoyugo"],
  ["visit-viejoeste", "Chichén Viejo · Casa del Engobe", [20.67140124, -88.57148223], [20.67149007, -88.57146226], 0.03, [["Casa del Engobe", [[-7.4, -2, 14.8, 4, "Terraza"], [4.55, -1.6, 2.45, 3.2, "Almacén de arcilla"], [-2.12, -1.6, 6.67, 3.2, "Taller de cerámica"], [-7, -1.6, 4.88, 3.2, "Aposento oeste"]]]], "visit-viejopuerta"],
  ["visit-viejoala", "Chichén Viejo · Casa del Telar Oriental", [20.67139929, -88.5715513], [20.6713608, -88.5714482], 0.03, [["Casa del Telar Oriental", [[-7, -2.6, 14, 5.2, "Zaguán"], [4.11, 2.6, 2.42, 3.28, "Banco del patio"], [2.56, -2.22, 4.06, 4.44, "Depósito de fibras"], [-2.55, -2.22, 5.11, 4.44, "Sala del telar"], [-6.62, -2.22, 4.07, 4.44, "Aposento norte"]]]], "visit-viejoeste"],
  ["visit-viejopuerta","Chichén Viejo · Puerta 2 del Sacbé 26",[20.67147973,-88.57183374],[20.67157073,-88.57180911],0.03,[["Puerta del Sacbé 26",[[1.73,-2.25,2.14,4.5,"Depósito oriental"],[-3.87,-2.25,2.14,4.5,"Refugio poniente"],[-1.73,-2.25,3.46,4.5,"Paso abovedado"]]]],"visit-viejoyugo"],
  ["visit-viejoyugo","Chichén Viejo · Columnata del Yugo",[20.67145022,-88.57203854],[20.67160671,-88.57199618],0.04,[["Columnata del Yugo",[[-16.65,-5.4,33.3,10.8,"Basamento"],[9.75,-5.4,6.9,10.8,"Terraza este"],[-16.65,-5.4,6.9,10.8,"Terraza oeste"],[-7.13,-3.24,14.26,5.3,"Sala de las trece columnas"],[7.13,-3.24,2.62,5.3,"Preparación"],[-9.75,-3.24,2.62,5.3,"Aposento poniente"]]]],"visit-w1535023473"],
  ["visit-viejotortuga","Chichén Viejo · Plataforma de la Tortuga",[20.6714438,-88.57220419],[20.67148263,-88.57235061],0.04,[["Altar de la Tortuga",[[-7.22,-7.22,14.44,14.44,"Caparazón"]]]],"visit-viejoyugo"],
  ["visit-viejopatio","Chichén Viejo · Patio Sur de los Caracoles",[20.6706881,-88.57243974],[20.67064453,-88.57229384],0.04,[["Patio Sur de los Caracoles",[[-2.58,-4.7,5.1,10.82,"Patio abierto"],[-2.58,-8.45,5.1,3.75,"Galería oriental"],[2.52,-8.45,2.98,14.57,"Galería sur"],[-5.5,-9.5,2.92,15.62,"Galería norte"],[-1.66,6.12,3.32,3.38,"Zaguán poniente"],[1.66,6.12,3.84,3.38,"Taller de cerámica"],[-5.5,6.12,3.84,3.38,"Aposento del patio"]]]],"visit-viejocaracoles"],
  ["visit-viejocaracoles","Chichén Viejo · Casa de los Caracoles",[20.67081668,-88.57238085],[20.67077854,-88.57225316],0.045,[["Casa de los Caracoles",[[2.6,-8.77,7.16,7.62,"Aposento sureste"],[-9.76,-8.77,7.16,7.62,"Almacén"],[2.6,1.15,7.16,7.62,"Tejeduría"],[-9.76,1.15,7.16,7.62,"Cámara noroeste"],[-10,-1.15,20,2.3,"Corredor transversal"],[-2.6,-9,5.2,18,"Paso abovedado"]]]],"visit-w1535023475"],
  ["visit-viejoatlantes","Chichén Viejo · Portal de las Columnas Atlantes",[20.67049621,-88.57198664],[20.67052762,-88.57209183],0.045,[["Portal de las Columnas Atlantes",[[-18.5,-9.5,3.5,6,"Cámara privada"],[-18.5,-15.5,3.5,6,"Cuarto de los vasos"],[-15,-9.5,3.85,6,"Sala de ofrendas"],[-15,-15.5,3.85,6,"Sala de los escudos"],[-11.15,-15.5,2.95,12,"Pórtico del patio"],[13,-3.5,5.5,7,"Almacén de maíz"],[8.7,-3.5,4.3,7,"Aposento norte"],[2.8,-3.5,5.9,7,"Sala oriental"],[-1.8,-3.5,4.6,7,"Cuarto de servicio"],[-5.9,-3.5,4.1,7,"Cámara de pigmentos"],[-10.2,-3.5,4.3,7,"Vestidor"],[-18.5,-3.5,8.3,7,"Pórtico de los atlantes"]]]],"visit-w1535023475"],
  ["visit-w1535023475","Chichén Viejo · Palacio de los Falos",[20.67078596,-88.57215487],[20.67092203,-88.57210844],0.05,[["Palacio de los Falos",[[-18.5,3.1,13.6,6.5,"Patio sur"],[-4.9,3.1,23.4,4.3,"Galería de los guerreros"],[-11.34,3.4,2.28,6.2,"Escalinata"],[-18.5,-9.7,13.6,6.3,"Patio de columnas"],[-3.8,-7.5,7.6,4.4,"Vestíbulo norte"],[11.5,0,6.7,3.1,"Depósito"],[3.8,0,7.7,3.1,"Sala del consejo"],[-3.8,0,7.6,3.1,"Recepción"],[-10.5,0,6.7,3.1,"Cuarto de servicio"],[-18.2,0,7.7,3.1,"Cocina"],[11.5,-3.1,6.7,3.1,"Despensa"],[3.8,-3.1,7.7,3.1,"Cámara familiar"],[-3.8,-3.1,7.6,3.1,"Sala de la estera"],[-10.5,-3.1,6.7,3.1,"Cámara de textiles"],[-18.2,-3.1,7.7,3.1,"Aposento poniente"]]],["Templo de los Jaguares Danzantes",[[-12,3,3.6,0.4,"Descanso"],[-14.6,-3,8.6,6,"Sala de los jaguares"],[-18.1,-3,3.5,6,"Cámara occidental"]]]],"visit-w1535023478"],
  ["visit-w1535023477","Chichén Viejo · Casa de los Monos",[20.67099063,-88.57246081],[20.67102302,-88.5725697],0.04,[["Galería de los Monos",[[-18.65,-3.37,37.3,6.74,"Zócalo"],[-16.25,4.4,3.9,3.9,"Chultún"],[-8.4,-2.72,26.4,2.77,"Galería interior"],[-8.4,0.05,26.4,2.68,"Galería anterior"],[-11.6,-2.72,3.2,5.44,"Cuarto 3 · Fogón"],[-14.6,-2.72,3,5.44,"Cuarto 2 · Aposento"],[-18,-2.72,3.4,5.44,"Cuarto 1 · Vestíbulo sur"]]],["Cubierta",[[-18,-2.73,36,5.46,"Azotea"],[4.7,-5.14,2,2.45,"Descanso"]]]],"visit-w1535023478"],
  ["visit-w1535023478","Chichén Viejo · Casa de los Búhos",[20.67096299,-88.57243806],[20.670838,-88.57248508],0.04,[["Templo de los Búhos",[[-7.2,-5.35,14.4,10.7,"Basamento"],[-7.08,-3,1.72,7.86,"Escalera lateral"],[-4.83,0.42,9.66,2.54,"Antesala"],[1.62,-2.96,3.21,3.38,"Preparación"],[-4.83,-2.96,3.21,3.38,"Aposento oriental"],[-1.62,-2.96,3.24,3.38,"Santuario"]]],["Terraza superior",[[-5.1,-3.27,10.2,6.54,"Terraza"],[-7.08,-4.8,2.65,1.8,"Descanso"]]]],"visit-w1535023477"],
  ["visit-w1535023473","Chichén Viejo · Templo de la Serie Inicial",[20.67132106,-88.57196938],[20.67126665,-88.57180662],-0.18,[["Subestructura de los Estucos",[[-2.8,2,5.6,2.7,"Depósito"],[3,-2.8,6,2.4,"Pasaje sur"],[-3,-4,6,6,"Sala de los estucos"]]],["Templo superior",[[-8.85,-8.86,17.7,14.1,"Terraza"],[-6.4,-6.6,9.6,2.1,"Escalera posterior"],[2.4,-2.2,2.6,4.8,"Cuarto de servicio"],[-5,-2.2,2.6,4.8,"Aposento norte"],[-2.4,-2.2,4.8,4.8,"Cámara del dintel"],[-5,2.6,10,2.6,"Pórtico"]]],["Cubierta",[[-5,-2.2,10,4.8,"Plataforma de los atlantes"],[1.6,-6.6,2.3,4.4,"Descanso"]]]],"visit-w1535023474"],
  ["visit-w1535023474","Chichén Viejo · Casa de la Luna",[20.67109269,-88.57197388],[20.67102165,-88.57176139],0.07,[["Casa de la Luna",[[-10.1,-4.15,20.2,20.1,"Banqueta"],[-9.2,-3.32,18.4,14,"Patio de columnas"],[-1,2.68,2,2,"Caja de fuego"],[-10.1,10.68,20.2,5.27,"Galería frontal"],[2.6,-7.25,1.75,3.62,"Cámara privada"],[-4.35,-7.25,1.75,3.62,"Preparación"],[-2.6,-7.25,5.2,3.62,"Altar de la Luna"]]]],"visit-w1535023473"],
  ["visit-w1043279336","Hacienda Chichén · Alberca de la Hacienda",[20.67670809,-88.56945924],[20.6768537,-88.56942962],0.15,[["Alberca",[[-7.5,-13.27,15,2.75,"Andador norte"],[4.64,-10.52,2.86,21.04,"Andador de las palmas"],[-7.5,-10.52,2.86,21.04,"Solárium"],[-7.5,10.52,15,2.75,"Andador sur"],[-1.72,10.52,3.44,2.75,"Escalinata"],[-4.64,-10.52,9.28,21.04,"Alberca"]]]],"visit-w1043279341"],
  ["visit-w219879696","Hacienda Chichén · Casa del Coral",[20.67641966,-88.56961493],[20.67629374,-88.56963245],0.025,[["Casa del Coral",[[-6.57,2.665,13.14,2.07,"Terraza"],[0,-2.205,6.57,4.87,"Dormitorio 2"],[3.6135,-4.735,2.9565,2.53,"Ropería 2"],[0,-4.735,3.6135,2.53,"Baño 2"],[-6.57,-2.205,6.57,4.87,"Dormitorio 1"],[-2.9565,-4.735,2.9565,2.53,"Ropería 1"],[-6.57,-4.735,3.6135,2.53,"Baño 1"]]]],"visit-w1043279341"],
  ["visit-w1043279339", "Chichén Itzá · Casa del Sendero", [20.67567988, -88.57013223], [20.67567698, -88.57002665], 0.035, [["Casa del Sendero", [[-6.63, 1.304, 13.26, 1.082, "Pórtico"], [4.53, -2.386, 2.1, 3.69, "Aseo"], [2.28, -2.386, 2.25, 3.69, "Taller de campo"], [-6.63, -2.386, 4.35, 3.69, "Cuarto del cuidador"], [-2.28, -2.386, 4.56, 3.69, "Sala de semillas"]]]], "visit-w1043279337"],
  ["visit-w1043279340","Hacienda Chichén · Casa de los Tintes",[20.6755474,-88.56821859],[20.67535875,-88.56821859],0.05,[["Planta baja",[[-14.1,7.4,18.95,1.9,"Portal"],[-14.1,0,18.95,7.4,"Vestíbulo"],[-23.25,-2.4,46.5,2.4,"Galería"],[-12.48,4.3,6.76,2.04,"Escalera 1"],[19.375,-11.79,3.875,3.39,"Cuarto técnico"],[15.5,-11.79,3.875,3.39,"Almacén"],[15.5,-8.4,7.75,6,"Oficina"],[11.625,-11.79,3.875,3.39,"Depósito"],[7.75,-11.79,3.875,3.39,"Fondo de libros"],[7.75,-8.4,7.75,6,"Sala de lectura"],[3.875,-11.79,3.875,3.39,"Materiales"],[0,-11.79,3.875,3.39,"Archivo"],[0,-8.4,7.75,6,"Estudio de dibujo"],[-3.875,-11.79,3.875,3.39,"Armario de pigmentos"],[-7.75,-11.79,3.875,3.39,"Preparación"],[-7.75,-8.4,7.75,6,"Sala de tintes"],[-11.625,-11.79,3.875,3.39,"Secadero"],[-15.5,-11.79,3.875,3.39,"Lavadero"],[-15.5,-8.4,7.75,6,"Taller de fibras"],[-19.375,-11.79,3.875,3.39,"Vestuario"],[-23.25,-11.79,3.875,3.39,"Aseo"],[-23.25,-8.4,7.75,6,"Cuarto del personal"]]],["Primer piso",[[-14.1,7.4,18.95,1.9,"Portal"],[-14.1,0,18.95,7.4,"Mirador"],[-23.25,-2.4,46.5,2.4,"Galería"],[-3.53,4.3,6.76,2.04,"Escalera 2"],[-12.48,4.3,6.76,2.04,"Escalera 1"],[19.375,-11.79,3.875,3.39,"Vestidor 106"],[15.5,-11.79,3.875,3.39,"Baño 106"],[15.5,-8.4,7.75,6,"Habitación 106"],[11.625,-11.79,3.875,3.39,"Vestidor 105"],[7.75,-11.79,3.875,3.39,"Baño 105"],[7.75,-8.4,7.75,6,"Habitación 105"],[3.875,-11.79,3.875,3.39,"Vestidor 104"],[0,-11.79,3.875,3.39,"Baño 104"],[0,-8.4,7.75,6,"Habitación 104"],[-3.875,-11.79,3.875,3.39,"Vestidor 103"],[-7.75,-11.79,3.875,3.39,"Baño 103"],[-7.75,-8.4,7.75,6,"Habitación 103"],[-11.625,-11.79,3.875,3.39,"Vestidor 102"],[-15.5,-11.79,3.875,3.39,"Baño 102"],[-15.5,-8.4,7.75,6,"Habitación 102"],[-19.375,-11.79,3.875,3.39,"Vestidor 101"],[-23.25,-11.79,3.875,3.39,"Baño 101"],[-23.25,-8.4,7.75,6,"Habitación 101"]]],["Segundo piso",[[-14.1,7.4,18.95,1.9,"Portal"],[-14.1,0,18.95,7.4,"Mirador"],[-23.25,-2.4,46.5,2.4,"Galería"],[-3.53,4.3,6.76,2.04,"Escalera 2"],[19.375,-11.79,3.875,3.39,"Vestidor 206"],[15.5,-11.79,3.875,3.39,"Baño 206"],[15.5,-8.4,7.75,6,"Habitación 206"],[11.625,-11.79,3.875,3.39,"Vestidor 205"],[7.75,-11.79,3.875,3.39,"Baño 205"],[7.75,-8.4,7.75,6,"Habitación 205"],[3.875,-11.79,3.875,3.39,"Vestidor 204"],[0,-11.79,3.875,3.39,"Baño 204"],[0,-8.4,7.75,6,"Habitación 204"],[-3.875,-11.79,3.875,3.39,"Vestidor 203"],[-7.75,-11.79,3.875,3.39,"Baño 203"],[-7.75,-8.4,7.75,6,"Habitación 203"],[-11.625,-11.79,3.875,3.39,"Vestidor 202"],[-15.5,-11.79,3.875,3.39,"Baño 202"],[-15.5,-8.4,7.75,6,"Habitación 202"],[-19.375,-11.79,3.875,3.39,"Vestidor 201"],[-23.25,-11.79,3.875,3.39,"Baño 201"],[-23.25,-8.4,7.75,6,"Habitación 201"]]]],"visit-w1043279337"],
  ["visit-w1043279337","Hacienda Chichén · Casa de la Lima",[20.67565902,-88.56923149],[20.67553588,-88.56928245],0.025,[["Casa de la Lima",[[-6.585,2.82,13.17,2.48,"Terraza"],[-6.585,-2.52,13.17,5.34,"Dormitorio"],[0.6585,-5.3,5.9265,2.78,"Ropería"],[-6.585,-5.3,7.2435,2.78,"Baño"]]]],"visit-w1043279341"],
  ["visit-w1043279338","Hacienda Chichén · Casa del Copal",[20.67564858,-88.5693969],[20.67551273,-88.5694485],0.025,[["Casa del Copal",[[-5.406,4.02,10.812,2.63,"Terraza"],[-5.406,-3.76,10.812,4.53,"Dormitorio"],[-5.406,0.77,10.812,3.25,"Sala"],[0.5406,-6.65,4.8654,2.89,"Vestidor"],[-5.406,-6.65,5.9466,2.89,"Baño"]]]],"visit-w1043279341"],
  ["visit-w219879704","Hacienda Chichén · Casa de la Ceiba",[20.67700501,-88.56935431],[20.67715568,-88.56931728],0.025,[["Casa de la Ceiba",[[-6.78,4.81,13.56,3,"Terraza"],[0,-4.5,6.78,6.06,"Dormitorio 2"],[0,1.56,6.78,3.25,"Sala 2"],[3.729,-7.81,3.051,3.31,"Vestidor 2"],[0,-7.81,3.729,3.31,"Baño 2"],[-6.78,-4.5,6.78,6.06,"Dormitorio 1"],[-6.78,1.56,6.78,3.25,"Sala 1"],[-3.051,-7.81,3.051,3.31,"Vestidor 1"],[-6.78,-7.81,3.729,3.31,"Baño 1"]]]],"visit-w1043279341"],
  ["visit-w474664897","Mayaland · Ala Sur",[20.67887096,-88.56817485],[20.678873475,-88.56804045],0.04,[["Planta baja",[[-0.9,-3.21,1.8,5.99,"Vestíbulo"],[-4.2,2.78,8.4,2.41,"Mirador"],[-36.16,-5.19,72.32,1.98,"Galería del jardín"],[0.9,-3.21,2.04,5.99,"Almacén"],[-2.94,-3.21,2.04,5.99,"Escalera norte"],[2.94,-3.21,1.26,5.99,"Cuarto de limpieza"],[-4.2,-3.21,1.26,5.99,"Ropería"],[31.5943,3.9,4.5657,1.29,"Balcón 114"],[31.5943,-1.17,4.5657,5.07,"Habitación 114"],[34.1971,-3.21,1.9629,2.04,"Entrada 114"],[31.5943,-3.21,2.6029,2.04,"Baño 114"],[27.0286,3.9,4.5657,1.29,"Balcón 113"],[27.0286,-1.17,4.5657,5.07,"Habitación 113"],[29.6314,-3.21,1.9629,2.04,"Entrada 113"],[27.0286,-3.21,2.6029,2.04,"Baño 113"],[22.4629,3.9,4.5657,1.29,"Balcón 112"],[22.4629,-1.17,4.5657,5.07,"Habitación 112"],[25.0657,-3.21,1.9629,2.04,"Entrada 112"],[22.4629,-3.21,2.6029,2.04,"Baño 112"],[17.8971,3.9,4.5657,1.29,"Balcón 111"],[17.8971,-1.17,4.5657,5.07,"Habitación 111"],[20.5,-3.21,1.9629,2.04,"Entrada 111"],[17.8971,-3.21,2.6029,2.04,"Baño 111"],[13.3314,3.9,4.5657,1.29,"Balcón 110"],[13.3314,-1.17,4.5657,5.07,"Habitación 110"],[15.9343,-3.21,1.9629,2.04,"Entrada 110"],[13.3314,-3.21,2.6029,2.04,"Baño 110"],[8.7657,3.9,4.5657,1.29,"Balcón 109"],[8.7657,-1.17,4.5657,5.07,"Habitación 109"],[11.3686,-3.21,1.9629,2.04,"Entrada 109"],[8.7657,-3.21,2.6029,2.04,"Baño 109"],[4.2,3.9,4.5657,1.29,"Balcón 108"],[4.2,-1.17,4.5657,5.07,"Habitación 108"],[6.8029,-3.21,1.9629,2.04,"Entrada 108"],[4.2,-3.21,2.6029,2.04,"Baño 108"],[-8.7657,3.9,4.5657,1.29,"Balcón 107"],[-8.7657,-1.17,4.5657,5.07,"Habitación 107"],[-6.1629,-3.21,1.9629,2.04,"Entrada 107"],[-8.7657,-3.21,2.6029,2.04,"Baño 107"],[-13.3314,3.9,4.5657,1.29,"Balcón 106"],[-13.3314,-1.17,4.5657,5.07,"Habitación 106"],[-10.7286,-3.21,1.9629,2.04,"Entrada 106"],[-13.3314,-3.21,2.6029,2.04,"Baño 106"],[-17.8971,3.9,4.5657,1.29,"Balcón 105"],[-17.8971,-1.17,4.5657,5.07,"Habitación 105"],[-15.2943,-3.21,1.9629,2.04,"Entrada 105"],[-17.8971,-3.21,2.6029,2.04,"Baño 105"],[-22.4629,3.9,4.5657,1.29,"Balcón 104"],[-22.4629,-1.17,4.5657,5.07,"Habitación 104"],[-19.86,-3.21,1.9629,2.04,"Entrada 104"],[-22.4629,-3.21,2.6029,2.04,"Baño 104"],[-27.0286,3.9,4.5657,1.29,"Balcón 103"],[-27.0286,-1.17,4.5657,5.07,"Habitación 103"],[-24.4257,-3.21,1.9629,2.04,"Entrada 103"],[-27.0286,-3.21,2.6029,2.04,"Baño 103"],[-31.5943,3.9,4.5657,1.29,"Balcón 102"],[-31.5943,-1.17,4.5657,5.07,"Habitación 102"],[-28.9914,-3.21,1.9629,2.04,"Entrada 102"],[-31.5943,-3.21,2.6029,2.04,"Baño 102"],[-36.16,3.9,4.5657,1.29,"Balcón 101"],[-36.16,-1.17,4.5657,5.07,"Habitación 101"],[-33.5571,-3.21,1.9629,2.04,"Entrada 101"],[-36.16,-3.21,2.6029,2.04,"Baño 101"]]],["Primer piso",[[-0.9,-3.21,1.8,5.99,"Vestíbulo"],[-4.2,2.78,8.4,2.41,"Mirador"],[-36.16,-5.19,72.32,1.98,"Galería del jardín"],[0.9,-3.21,2.04,5.99,"Escalera sur"],[-2.94,-3.21,2.04,5.99,"Escalera norte"],[2.94,-3.21,1.26,5.99,"Cuarto de limpieza"],[-4.2,-3.21,1.26,5.99,"Ropería"],[31.5943,3.9,4.5657,1.29,"Balcón 214"],[31.5943,-1.17,4.5657,5.07,"Habitación 214"],[34.1971,-3.21,1.9629,2.04,"Entrada 214"],[31.5943,-3.21,2.6029,2.04,"Baño 214"],[27.0286,3.9,4.5657,1.29,"Balcón 213"],[27.0286,-1.17,4.5657,5.07,"Habitación 213"],[29.6314,-3.21,1.9629,2.04,"Entrada 213"],[27.0286,-3.21,2.6029,2.04,"Baño 213"],[22.4629,3.9,4.5657,1.29,"Balcón 212"],[22.4629,-1.17,4.5657,5.07,"Habitación 212"],[25.0657,-3.21,1.9629,2.04,"Entrada 212"],[22.4629,-3.21,2.6029,2.04,"Baño 212"],[17.8971,3.9,4.5657,1.29,"Balcón 211"],[17.8971,-1.17,4.5657,5.07,"Habitación 211"],[20.5,-3.21,1.9629,2.04,"Entrada 211"],[17.8971,-3.21,2.6029,2.04,"Baño 211"],[13.3314,3.9,4.5657,1.29,"Balcón 210"],[13.3314,-1.17,4.5657,5.07,"Habitación 210"],[15.9343,-3.21,1.9629,2.04,"Entrada 210"],[13.3314,-3.21,2.6029,2.04,"Baño 210"],[8.7657,3.9,4.5657,1.29,"Balcón 209"],[8.7657,-1.17,4.5657,5.07,"Habitación 209"],[11.3686,-3.21,1.9629,2.04,"Entrada 209"],[8.7657,-3.21,2.6029,2.04,"Baño 209"],[4.2,3.9,4.5657,1.29,"Balcón 208"],[4.2,-1.17,4.5657,5.07,"Habitación 208"],[6.8029,-3.21,1.9629,2.04,"Entrada 208"],[4.2,-3.21,2.6029,2.04,"Baño 208"],[-8.7657,3.9,4.5657,1.29,"Balcón 207"],[-8.7657,-1.17,4.5657,5.07,"Habitación 207"],[-6.1629,-3.21,1.9629,2.04,"Entrada 207"],[-8.7657,-3.21,2.6029,2.04,"Baño 207"],[-13.3314,3.9,4.5657,1.29,"Balcón 206"],[-13.3314,-1.17,4.5657,5.07,"Habitación 206"],[-10.7286,-3.21,1.9629,2.04,"Entrada 206"],[-13.3314,-3.21,2.6029,2.04,"Baño 206"],[-17.8971,3.9,4.5657,1.29,"Balcón 205"],[-17.8971,-1.17,4.5657,5.07,"Habitación 205"],[-15.2943,-3.21,1.9629,2.04,"Entrada 205"],[-17.8971,-3.21,2.6029,2.04,"Baño 205"],[-22.4629,3.9,4.5657,1.29,"Balcón 204"],[-22.4629,-1.17,4.5657,5.07,"Habitación 204"],[-19.86,-3.21,1.9629,2.04,"Entrada 204"],[-22.4629,-3.21,2.6029,2.04,"Baño 204"],[-27.0286,3.9,4.5657,1.29,"Balcón 203"],[-27.0286,-1.17,4.5657,5.07,"Habitación 203"],[-24.4257,-3.21,1.9629,2.04,"Entrada 203"],[-27.0286,-3.21,2.6029,2.04,"Baño 203"],[-31.5943,3.9,4.5657,1.29,"Balcón 202"],[-31.5943,-1.17,4.5657,5.07,"Habitación 202"],[-28.9914,-3.21,1.9629,2.04,"Entrada 202"],[-31.5943,-3.21,2.6029,2.04,"Baño 202"],[-36.16,3.9,4.5657,1.29,"Balcón 201"],[-36.16,-1.17,4.5657,5.07,"Habitación 201"],[-33.5571,-3.21,1.9629,2.04,"Entrada 201"],[-36.16,-3.21,2.6029,2.04,"Baño 201"]]],["Segundo piso",[[-0.9,-3.21,1.8,5.99,"Vestíbulo"],[-4.2,2.78,8.4,2.41,"Mirador"],[-36.16,-5.19,72.32,1.98,"Galería del jardín"],[0.9,-3.21,2.04,5.99,"Escalera sur"],[-2.94,-3.21,2.04,5.99,"Almacén"],[2.94,-3.21,1.26,5.99,"Cuarto de limpieza"],[-4.2,-3.21,1.26,5.99,"Ropería"],[31.5943,3.9,4.5657,1.29,"Balcón 314"],[31.5943,-1.17,4.5657,5.07,"Habitación 314"],[34.1971,-3.21,1.9629,2.04,"Entrada 314"],[31.5943,-3.21,2.6029,2.04,"Baño 314"],[27.0286,3.9,4.5657,1.29,"Balcón 313"],[27.0286,-1.17,4.5657,5.07,"Habitación 313"],[29.6314,-3.21,1.9629,2.04,"Entrada 313"],[27.0286,-3.21,2.6029,2.04,"Baño 313"],[22.4629,3.9,4.5657,1.29,"Balcón 312"],[22.4629,-1.17,4.5657,5.07,"Habitación 312"],[25.0657,-3.21,1.9629,2.04,"Entrada 312"],[22.4629,-3.21,2.6029,2.04,"Baño 312"],[17.8971,3.9,4.5657,1.29,"Balcón 311"],[17.8971,-1.17,4.5657,5.07,"Habitación 311"],[20.5,-3.21,1.9629,2.04,"Entrada 311"],[17.8971,-3.21,2.6029,2.04,"Baño 311"],[13.3314,3.9,4.5657,1.29,"Balcón 310"],[13.3314,-1.17,4.5657,5.07,"Habitación 310"],[15.9343,-3.21,1.9629,2.04,"Entrada 310"],[13.3314,-3.21,2.6029,2.04,"Baño 310"],[8.7657,3.9,4.5657,1.29,"Balcón 309"],[8.7657,-1.17,4.5657,5.07,"Habitación 309"],[11.3686,-3.21,1.9629,2.04,"Entrada 309"],[8.7657,-3.21,2.6029,2.04,"Baño 309"],[4.2,3.9,4.5657,1.29,"Balcón 308"],[4.2,-1.17,4.5657,5.07,"Habitación 308"],[6.8029,-3.21,1.9629,2.04,"Entrada 308"],[4.2,-3.21,2.6029,2.04,"Baño 308"],[-8.7657,3.9,4.5657,1.29,"Balcón 307"],[-8.7657,-1.17,4.5657,5.07,"Habitación 307"],[-6.1629,-3.21,1.9629,2.04,"Entrada 307"],[-8.7657,-3.21,2.6029,2.04,"Baño 307"],[-13.3314,3.9,4.5657,1.29,"Balcón 306"],[-13.3314,-1.17,4.5657,5.07,"Habitación 306"],[-10.7286,-3.21,1.9629,2.04,"Entrada 306"],[-13.3314,-3.21,2.6029,2.04,"Baño 306"],[-17.8971,3.9,4.5657,1.29,"Balcón 305"],[-17.8971,-1.17,4.5657,5.07,"Habitación 305"],[-15.2943,-3.21,1.9629,2.04,"Entrada 305"],[-17.8971,-3.21,2.6029,2.04,"Baño 305"],[-22.4629,3.9,4.5657,1.29,"Balcón 304"],[-22.4629,-1.17,4.5657,5.07,"Habitación 304"],[-19.86,-3.21,1.9629,2.04,"Entrada 304"],[-22.4629,-3.21,2.6029,2.04,"Baño 304"],[-27.0286,3.9,4.5657,1.29,"Balcón 303"],[-27.0286,-1.17,4.5657,5.07,"Habitación 303"],[-24.4257,-3.21,1.9629,2.04,"Entrada 303"],[-27.0286,-3.21,2.6029,2.04,"Baño 303"],[-31.5943,3.9,4.5657,1.29,"Balcón 302"],[-31.5943,-1.17,4.5657,5.07,"Habitación 302"],[-28.9914,-3.21,1.9629,2.04,"Entrada 302"],[-31.5943,-3.21,2.6029,2.04,"Baño 302"],[-36.16,3.9,4.5657,1.29,"Balcón 301"],[-36.16,-1.17,4.5657,5.07,"Habitación 301"],[-33.5571,-3.21,1.9629,2.04,"Entrada 301"],[-36.16,-3.21,2.6029,2.04,"Baño 301"]]]],"visit-w219879606"],
  ["visit-w161293694","Mayaland · Casa Principal",[20.67929912,-88.56822152],[20.67930125,-88.5680973],0.04,[["Planta baja",[[41.9,-22.75,5.81,8.77,"Comedor del personal"],[35.92,-22.75,5.98,8.77,"Despensa"],[9.11,-16.24,26.81,2.26,"Galería"],[-3.77,-21.62,12.88,7.64,"Descanso"],[-1.32,-19.27,6.52,2.05,"Escalera interior"],[-1.32,-17.02,6.52,2.05,"Escalera oeste"],[-3.77,-13.98,51.48,4.3,"Pasillo central"],[35.92,-9.68,11.79,4.94,"Cocina"],[10.4,-9.68,25.52,4.94,"Comedor"],[5.2,-4.54,5.2,4.54,"Oficina"],[-3.77,-4.54,8.97,4.54,"Salón"],[-3.77,-9.68,14.17,5.14,"Recepción"]]],["Primer piso",[[41.9,-22.75,5.81,8.77,"Cuarto de servicio"],[35.92,-22.75,5.98,8.77,"Ropería"],[9.11,-16.24,26.81,2.26,"Galería"],[-3.77,-21.62,12.88,7.64,"Descanso"],[-1.32,-19.27,6.52,2.05,"Escalera interior"],[-1.32,-17.02,6.52,2.05,"Escalera oeste"],[-3.77,-13.98,51.48,2.98,"Pasillo central"],[42.38,-9,5.33,4.26,"Habitación 223"],[45.395,-11,2.315,2,"Entrada 223"],[42.38,-11,3.015,2,"Baño 223"],[37.05,-9,5.33,4.26,"Habitación 222"],[40.065,-11,2.315,2,"Entrada 222"],[37.05,-11,3.015,2,"Baño 222"],[31.72,-9,5.33,4.26,"Habitación 221"],[34.735,-11,2.315,2,"Entrada 221"],[31.72,-11,3.015,2,"Baño 221"],[26.39,-9,5.33,4.26,"Habitación 220"],[29.405,-11,2.315,2,"Entrada 220"],[26.39,-11,3.015,2,"Baño 220"],[21.06,-9,5.33,4.26,"Habitación 219"],[24.075,-11,2.315,2,"Entrada 219"],[21.06,-11,3.015,2,"Baño 219"],[15.73,-9,5.33,4.26,"Habitación 218"],[18.745,-11,2.315,2,"Entrada 218"],[15.73,-11,3.015,2,"Baño 218"],[10.4,-9,5.33,4.26,"Habitación 217"],[13.415,-11,2.315,2,"Entrada 217"],[10.4,-11,3.015,2,"Baño 217"],[3.315,-4.51,7.085,4.51,"Sala 216"],[3.315,-9,7.085,4.49,"Suite 216"],[7.2075,-11,3.1925,2,"Entrada 216"],[3.315,-11,3.8925,2,"Baño 216"],[-3.77,-4.51,7.085,4.51,"Sala 215"],[-3.77,-9,7.085,4.49,"Suite 215"],[0.1225,-11,3.1925,2,"Entrada 215"],[-3.77,-11,3.8925,2,"Baño 215"]]],["Segundo piso",[[41.9,-22.75,5.81,8.77,"Cuarto de servicio"],[35.92,-22.75,5.98,8.77,"Ropería"],[9.11,-16.24,26.81,2.26,"Galería"],[-3.77,-21.62,12.88,7.64,"Descanso"],[-1.32,-19.27,6.52,2.05,"Escalera interior"],[-1.32,-17.02,6.52,2.05,"Escalera oeste"],[-3.77,-13.98,51.48,2.98,"Pasillo central"],[42.38,-9,5.33,4.26,"Suite 323"],[45.395,-11,2.315,2,"Entrada 323"],[42.38,-11,3.015,2,"Baño 323"],[37.05,-9,5.33,4.26,"Habitación 322"],[40.065,-11,2.315,2,"Entrada 322"],[37.05,-11,3.015,2,"Baño 322"],[31.72,-9,5.33,4.26,"Habitación 321"],[34.735,-11,2.315,2,"Entrada 321"],[31.72,-11,3.015,2,"Baño 321"],[26.39,-9,5.33,4.26,"Habitación 320"],[29.405,-11,2.315,2,"Entrada 320"],[26.39,-11,3.015,2,"Baño 320"],[21.06,-9,5.33,4.26,"Habitación 319"],[24.075,-11,2.315,2,"Entrada 319"],[21.06,-11,3.015,2,"Baño 319"],[15.73,-9,5.33,4.26,"Habitación 318"],[18.745,-11,2.315,2,"Entrada 318"],[15.73,-11,3.015,2,"Baño 318"],[10.4,-9,5.33,4.26,"Habitación 317"],[13.415,-11,2.315,2,"Entrada 317"],[10.4,-11,3.015,2,"Baño 317"],[3.315,-4.51,7.085,4.51,"Sala 316"],[3.315,-9,7.085,4.49,"Suite 316"],[7.2075,-11,3.1925,2,"Entrada 316"],[3.315,-11,3.8925,2,"Baño 316"],[-3.77,-4.51,7.085,4.51,"Sala 315"],[-3.77,-9,7.085,4.49,"Suite 315"],[0.1225,-11,3.1925,2,"Entrada 315"],[-3.77,-11,3.8925,2,"Baño 315"]]]],"visit-w219879606"],
  ["visit-w1043281262","El Gran Maya · Salón del Jardín",[20.67896067,-88.56753274],[20.67893858,-88.56736152],0.05,[["Planta baja",[[-20.42,5.4,40.84,4.279999999999999,"Corredor"],[-13.399999999999999,7.64,6.4,2.04,"Escalera 1"],[16.336,-9.68,4.084,5.13,"Oficina"],[12.251999999999999,-9.68,4.084,5.13,"Vestuario"],[12.251999999999999,-4.55,8.168,9.95,"Comedor del patio"],[8.168,-9.68,4.084,5.13,"Ropería"],[4.084,-9.68,4.084,5.13,"Barra"],[4.084,-4.55,8.168,9.95,"Café"],[0,-9.68,4.084,5.13,"Cámara fría"],[-4.084,-9.68,4.084,5.13,"Cocina"],[-4.084,-4.55,8.168,9.95,"Salón del Jardín"],[-8.168,-9.68,4.084,5.13,"Lavado"],[-12.251999999999999,-9.68,4.084,5.13,"Despensa"],[-12.251999999999999,-4.55,8.168,9.95,"Sala de desayunos"],[-16.336,-9.68,4.084,5.13,"Guardarropa"],[-20.419999999999998,-9.68,4.084,5.13,"Baños"],[-20.419999999999998,-4.55,8.168,9.95,"Comedor privado"]]],["Primer piso",[[-20.42,5.4,40.84,4.279999999999999,"Corredor"],[6.999999999999999,7.64,6.4,2.04,"Escalera 2"],[-13.399999999999999,7.64,6.4,2.04,"Escalera 1"],[16.336,-9.68,4.084,5.13,"Vestidor 105"],[12.251999999999999,-9.68,4.084,5.13,"Baño 105"],[12.251999999999999,-4.55,8.168,9.95,"Suite 105"],[8.168,-9.68,4.084,5.13,"Vestidor 104"],[4.084,-9.68,4.084,5.13,"Baño 104"],[4.084,-4.55,8.168,9.95,"Suite 104"],[0,-9.68,4.084,5.13,"Vestidor 103"],[-4.084,-9.68,4.084,5.13,"Baño 103"],[-4.084,-4.55,8.168,9.95,"Suite 103"],[-8.168,-9.68,4.084,5.13,"Vestidor 102"],[-12.251999999999999,-9.68,4.084,5.13,"Baño 102"],[-12.251999999999999,-4.55,8.168,9.95,"Suite 102"],[-16.336,-9.68,4.084,5.13,"Vestidor 101"],[-20.419999999999998,-9.68,4.084,5.13,"Baño 101"],[-20.419999999999998,-4.55,8.168,9.95,"Suite 101"]]],["Segundo piso",[[-20.42,5.4,40.84,4.279999999999999,"Corredor"],[6.999999999999999,7.64,6.4,2.04,"Escalera 2"],[16.336,-9.68,4.084,5.13,"Vestidor 205"],[12.251999999999999,-9.68,4.084,5.13,"Baño 205"],[12.251999999999999,-4.55,8.168,9.95,"Suite 205"],[8.168,-9.68,4.084,5.13,"Vestidor 204"],[4.084,-9.68,4.084,5.13,"Baño 204"],[4.084,-4.55,8.168,9.95,"Suite 204"],[0,-9.68,4.084,5.13,"Vestidor 203"],[-4.084,-9.68,4.084,5.13,"Baño 203"],[-4.084,-4.55,8.168,9.95,"Suite 203"],[-8.168,-9.68,4.084,5.13,"Vestidor 202"],[-12.251999999999999,-9.68,4.084,5.13,"Baño 202"],[-12.251999999999999,-4.55,8.168,9.95,"Suite 202"],[-16.336,-9.68,4.084,5.13,"Vestidor 201"],[-20.419999999999998,-9.68,4.084,5.13,"Baño 201"],[-20.419999999999998,-4.55,8.168,9.95,"Suite 201"]]]],"visit-w474664892"],
  ["visit-w474664892","Mayaland · Casa de las Palmas",[20.67904758,-88.56759009],[20.67917783,-88.56759009],0.04,[["Planta baja",[[3.31,-7.1,4.11,3.56,"Cuarto del personal"],[3.31,-3.54,4.11,3.98,"Lavandería"],[-10.73,2.56,14.04,4.09,"Terraza"],[-6.23,4.56,6.46,2.05,"Escalera"],[-3.71,0.69,7.02,1.87,"Sala 12"],[-3.71,-4.39,7.02,5.08,"Dormitorio 12"],[0.03,-7.1,3.28,2.71,"Vestidor 12"],[-3.71,-7.1,3.74,2.71,"Baño 12"],[-10.73,0.69,7.02,1.87,"Sala 11"],[-10.73,-4.39,7.02,5.08,"Dormitorio 11"],[-6.989999999999999,-7.1,3.28,2.71,"Vestidor 11"],[-10.73,-7.1,3.74,2.71,"Baño 11"]]],["Planta alta",[[3.31,-7.1,4.11,3.56,"Cuarto del personal"],[3.31,-3.54,4.11,3.98,"Ropería"],[-10.73,2.56,14.04,4.09,"Terraza"],[-6.23,4.56,6.46,2.05,"Escalera"],[-3.71,0.69,7.02,1.87,"Sala 22"],[-3.71,-4.39,7.02,5.08,"Dormitorio 22"],[0.03,-7.1,3.28,2.71,"Vestidor 22"],[-3.71,-7.1,3.74,2.71,"Baño 22"],[-10.73,0.69,7.02,1.87,"Sala 21"],[-10.73,-4.39,7.02,5.08,"Dormitorio 21"],[-6.989999999999999,-7.1,3.28,2.71,"Vestidor 21"],[-10.73,-7.1,3.74,2.71,"Baño 21"]]]],"visit-w219879606"],
  ["visit-w474664898","Choco-Story",[20.68014949,-88.56815867],[20.68019944,-88.56810479],0.04,[["Tienda",[[-5.72,-1.12,11.42,4.88,"Chocolatería"],[5.7,-1.78,2.75,3.76,"Vasijas de cacao"],[-8.46,-1.65,2.74,3.55,"Empaque"],[2.25,-3.74,3.45,2.62,"Cuarto del personal"],[-2.28,-3.74,4.53,2.62,"Preparación"],[-5.72,-3.74,3.44,2.62,"Almacén"]]]],"visit-w219879606"],
  ["visit-w551666388","Taller de relieves de Xtoloc",[20.68040167,-88.56835862],[20.6805094,-88.56836282],0.04,[["Taller",[[-5.455,2.7249999999999996,10.91,1.0500000000000003,"Portal"],[-5.455,-1.2,10.91,3.925,"Galería de relieves"],[1.75,-3.775,3.705,2.575,"Cuarto del personal"],[-1.75,-3.775,3.5,2.575,"Mesa de trabajo"],[-5.455,-3.775,3.705,2.575,"Archivo"]]]],"visit-w219879606"],
  ["visit-w219879679","Mayaland · Casa del Estanque",[20.67949767,-88.56768472],[20.67959817,-88.56764306],0.04,[["Mayaland · Casa del Estanque",[[-6.43,2.8400000000000003,12.86,1.52,"Terraza"],[0,-2.2300000000000004,6.43,5.07,"Dormitorio 2"],[3.425,-4.36,3.005,2.13,"Ropería 2"],[0,-4.36,3.425,2.13,"Baño 2"],[-6.43,-2.2300000000000004,6.43,5.07,"Dormitorio 1"],[-3.005,-4.36,3.005,2.13,"Ropería 1"],[-6.43,-4.36,3.425,2.13,"Baño 1"]]]],"visit-w219879606"],
  ["visit-w219879648","Mayaland · Casa del Cedro",[20.67985248,-88.56759461],[20.67995537,-88.56756023],0.04,[["Mayaland · Casa del Cedro",[[-7.775,2.16,15.55,1.52,"Terraza"],[0,-1.5500000000000003,7.775,3.7100000000000004,"Dormitorio 2"],[4.0975,-3.68,3.6775,2.13,"Ropería 2"],[0,-3.68,4.0975,2.13,"Baño 2"],[-7.775,-1.5500000000000003,7.775,3.7100000000000004,"Dormitorio 1"],[-3.6775,-3.68,3.6775,2.13,"Ropería 1"],[-7.775,-3.68,4.0975,2.13,"Baño 1"]]]],"visit-w219879606"],
  ["visit-w219879653","Café y Artesanías",[20.68007344,-88.56797398],[20.679976725,-88.5680249],0.04,[["Café",[[-7.82,2.45,4.72,3.15,"Mostrador de tejidos"],[-3.1,0.94,6.2,4.66,"Café"],[3.1,-2.25,4.72,7.85,"Artesanías"],[-3.1,-2.25,6.2,3.19,"Barra"],[-7.82,-2.25,4.72,4.7,"Taller de tejido"],[3.1,-5.6,4.72,3.35,"Cuarto del personal"],[-3.1,-5.6,6.2,3.35,"Cocina"],[-7.82,-5.6,4.72,3.35,"Almacén"]]]],"visit-w219879606"],
  ["visit-w161293680","Pavarotti",[20.67958006,-88.56670017],[20.6797863,-88.56671275],0.04,[["Pavarotti",[[-13.19,10.9,26.38,3.04,"Terraza"],[-13.19,-1.97,26.38,12.87,"Comedor"],[-9.02,-6.88,18.04,4.91,"Barra de servicio"],[9.02,-6.88,4.17,4.91,"Baño este"],[-13.19,-6.88,4.17,4.91,"Baño oeste"],[-13.19,-9.24,26.38,2.36,"Pasillo de servicio"],[6.15,-13.94,7.04,4.7,"Vestuario"],[0.44,-13.94,5.71,4.7,"Lavado"],[-7.89,-13.94,8.33,4.7,"Cocina"],[-13.19,-13.94,5.3,4.7,"Despensa"]]]],"visit-w219879606"],
  ["visit-w219879689","El Gran Maya · Casa del Telar",[20.6799342,-88.56717684],[20.67993755,-88.56705927],0.04,[["Planta baja",[[-7.35,2.51,14.7,3.7800000000000002,"Terraza"],[-3.1,4.25,6.2,2.04,"Escalera"],[0,-2.1,7.35,4.609999999999999,"Dormitorio 12"],[3.885,-4.25,3.465,2.15,"Ropería 12"],[0,-4.25,3.885,2.15,"Baño 12"],[-7.35,-2.1,7.35,4.609999999999999,"Dormitorio 11"],[-3.465,-4.25,3.465,2.15,"Ropería 11"],[-7.35,-4.25,3.885,2.15,"Baño 11"]]],["Planta alta",[[-7.35,2.51,14.7,3.7800000000000002,"Terraza"],[-3.1,4.25,6.2,2.04,"Escalera"],[0,-2.1,7.35,4.609999999999999,"Dormitorio 22"],[3.885,-4.25,3.465,2.15,"Ropería 22"],[0,-4.25,3.885,2.15,"Baño 22"],[-7.35,-2.1,7.35,4.609999999999999,"Dormitorio 21"],[-3.465,-4.25,3.465,2.15,"Ropería 21"],[-7.35,-4.25,3.885,2.15,"Baño 21"]]]],"visit-w161293694"],
  ["visit-w219879670","El Gran Maya · Casa de la Higuera",[20.6801163,-88.56755836],[20.68023,-88.56756951],0.04,[["Planta baja",[[-7.38,2.9699999999999998,14.76,3.7800000000000002,"Terraza"],[-3.1,4.71,6.2,2.04,"Escalera"],[0,-2.56,7.38,5.529999999999999,"Dormitorio 12"],[3.9,-4.71,3.48,2.15,"Ropería 12"],[0,-4.71,3.9,2.15,"Baño 12"],[-7.38,-2.56,7.38,5.529999999999999,"Dormitorio 11"],[-3.48,-4.71,3.48,2.15,"Ropería 11"],[-7.38,-4.71,3.9,2.15,"Baño 11"]]],["Planta alta",[[-7.38,2.9699999999999998,14.76,3.7800000000000002,"Terraza"],[-3.1,4.71,6.2,2.04,"Escalera"],[0,-2.56,7.38,5.529999999999999,"Dormitorio 22"],[3.9,-4.71,3.48,2.15,"Ropería 22"],[0,-4.71,3.9,2.15,"Baño 22"],[-7.38,-2.56,7.38,5.529999999999999,"Dormitorio 21"],[-3.48,-4.71,3.48,2.15,"Ropería 21"],[-7.38,-4.71,3.9,2.15,"Baño 21"]]]],"visit-w161293694"],
  ["visit-w219879677","El Gran Maya · Casa del Cenzontle",[20.68010689,-88.56723818],[20.68018767,-88.56716138],0.04,[["Planta baja",[[-8.12,2.295,16.24,3.7800000000000002,"Terraza"],[-3.1,4.035,6.2,2.04,"Escalera"],[0,-1.8850000000000002,8.12,4.18,"Dormitorio 12"],[4.27,-4.035,3.8499999999999996,2.15,"Ropería 12"],[0,-4.035,4.27,2.15,"Baño 12"],[-8.12,-1.8850000000000002,8.12,4.18,"Dormitorio 11"],[-3.8499999999999996,-4.035,3.8499999999999996,2.15,"Ropería 11"],[-8.12,-4.035,4.27,2.15,"Baño 11"]]],["Planta alta",[[-8.12,2.295,16.24,3.7800000000000002,"Terraza"],[-3.1,4.035,6.2,2.04,"Escalera"],[0,-1.8850000000000002,8.12,4.18,"Dormitorio 22"],[4.27,-4.035,3.8499999999999996,2.15,"Ropería 22"],[0,-4.035,4.27,2.15,"Baño 22"],[-8.12,-1.8850000000000002,8.12,4.18,"Dormitorio 21"],[-3.8499999999999996,-4.035,3.8499999999999996,2.15,"Ropería 21"],[-8.12,-4.035,4.27,2.15,"Baño 21"]]]],"visit-w161293694"],
  ["visit-w219879672","El Gran Maya · Casa del Oriente",[20.68004505,-88.5663729],[20.68015749,-88.56635908],0.04,[["Planta baja",[[-9.63,2.8599999999999994,19.26,3.7800000000000002,"Terraza"],[-3.1,4.6,6.2,2.04,"Escalera"],[0,-2.4499999999999997,9.63,5.309999999999999,"Dormitorio 12"],[5.025,-4.6,4.605,2.15,"Ropería 12"],[0,-4.6,5.025,2.15,"Baño 12"],[-9.63,-2.4499999999999997,9.63,5.309999999999999,"Dormitorio 11"],[-4.605,-4.6,4.605,2.15,"Ropería 11"],[-9.63,-4.6,5.025,2.15,"Baño 11"]]],["Planta alta",[[-9.63,2.8599999999999994,19.26,3.7800000000000002,"Terraza"],[-3.1,4.6,6.2,2.04,"Escalera"],[0,-2.4499999999999997,9.63,5.309999999999999,"Dormitorio 22"],[5.025,-4.6,4.605,2.15,"Ropería 22"],[0,-4.6,5.025,2.15,"Baño 22"],[-9.63,-2.4499999999999997,9.63,5.309999999999999,"Dormitorio 21"],[-4.605,-4.6,4.605,2.15,"Ropería 21"],[-9.63,-4.6,5.025,2.15,"Baño 21"]]]],"visit-w161293694"],
  ["visit-w219879656","El Gran Maya · Casa de los Manteles",[20.68002961,-88.56689864],[20.68003415,-88.56678457],0.04,[["Ropería",[[-7.055,2.6,14.11,1.29,"Portal"],[2.205,-0.49,4.85,3.09,"Costura"],[-7.055,-0.49,4.85,3.09,"Mantelería"],[-2.205,-0.49,4.41,3.09,"Mostrador"],[2.205,-3.89,4.85,3.4,"Cuarto del personal"],[-2.205,-3.89,4.41,3.4,"Planchado"],[-7.055,-3.89,4.85,3.4,"Lavado"]]]],"visit-w219879606"],
  ["visit-w161293681","El Gran Maya · Casa del Agua",[20.6797001,-88.56599765],[20.67964051,-88.56610266],0.04,[["Planta baja",[[-9.065,3.05,18.13,3.7800000000000002,"Terraza"],[-3.1,4.79,6.2,2.04,"Escalera"],[0,-2.64,9.065,5.6899999999999995,"Vestuario 12"],[4.7425,-4.79,4.3225,2.15,"Ropería 12"],[0,-4.79,4.7425,2.15,"Baño 12"],[-9.065,-2.64,9.065,5.6899999999999995,"Vestuario 11"],[-4.3225,-4.79,4.3225,2.15,"Ropería 11"],[-9.065,-4.79,4.7425,2.15,"Baño 11"]]],["Planta alta",[[-9.065,3.05,18.13,3.7800000000000002,"Terraza"],[-3.1,4.79,6.2,2.04,"Escalera"],[0,-2.64,9.065,5.6899999999999995,"Sala de masaje 22"],[4.7425,-4.79,4.3225,2.15,"Ropería 22"],[0,-4.79,4.7425,2.15,"Baño 22"],[-9.065,-2.64,9.065,5.6899999999999995,"Sala de masaje 21"],[-4.3225,-4.79,4.3225,2.15,"Ropería 21"],[-9.065,-4.79,4.7425,2.15,"Baño 21"]]]],"visit-w161293694"],
  ["visit-w219879701","El Gran Maya · Sala de la Selva",[20.67995644,-88.56590075],[20.68006841,-88.56595298],0.04,[["Planta baja",[[-11.155,3.8599999999999994,22.31,3.7800000000000002,"Terraza"],[-3.1,5.6,6.2,2.04,"Escalera"],[0,-3.4499999999999997,11.155,7.309999999999999,"Galería de materiales 12"],[5.7875,-5.6,5.3675,2.15,"Ropería 12"],[0,-5.6,5.7875,2.15,"Baño 12"],[-11.155,-3.4499999999999997,11.155,7.309999999999999,"Galería de materiales 11"],[-5.3675,-5.6,5.3675,2.15,"Ropería 11"],[-11.155,-5.6,5.7875,2.15,"Baño 11"]]],["Planta alta",[[-11.155,3.8599999999999994,22.31,3.7800000000000002,"Terraza"],[-3.1,5.6,6.2,2.04,"Escalera"],[0,-3.4499999999999997,11.155,7.309999999999999,"Sala de práctica 22"],[5.7875,-5.6,5.3675,2.15,"Ropería 22"],[0,-5.6,5.7875,2.15,"Baño 22"],[-11.155,-3.4499999999999997,11.155,7.309999999999999,"Sala de práctica 21"],[-5.3675,-5.6,5.3675,2.15,"Ropería 21"],[-11.155,-5.6,5.7875,2.15,"Baño 21"]]]],"visit-w161293694"],
  ["visit-w219879699","El Gran Maya · Casa de las Garzas",[20.67916168,-88.56613517],[20.67924151,-88.56604073],0.04,[["Planta baja",[[-10.535,3.5149999999999997,21.07,3.7800000000000002,"Terraza"],[-3.1,5.255,6.2,2.04,"Escalera"],[0,-3.105,10.535,6.619999999999999,"Dormitorio 12"],[5.4775,-5.255,5.0575,2.15,"Ropería 12"],[0,-5.255,5.4775,2.15,"Baño 12"],[-10.535,-3.105,10.535,6.619999999999999,"Dormitorio 11"],[-5.0575,-5.255,5.0575,2.15,"Ropería 11"],[-10.535,-5.255,5.4775,2.15,"Baño 11"]]],["Planta alta",[[-10.535,3.5149999999999997,21.07,3.7800000000000002,"Terraza"],[-3.1,5.255,6.2,2.04,"Escalera"],[0,-3.105,10.535,6.619999999999999,"Dormitorio 22"],[5.4775,-5.255,5.0575,2.15,"Ropería 22"],[0,-5.255,5.4775,2.15,"Baño 22"],[-10.535,-3.105,10.535,6.619999999999999,"Dormitorio 21"],[-5.0575,-5.255,5.0575,2.15,"Ropería 21"],[-10.535,-5.255,5.4775,2.15,"Baño 21"]]]],"visit-w161293694"],
  ["visit-w219879660","El Gran Maya · Casa del Junco",[20.67907104,-88.56630852],[20.67913929,-88.56641294],0.04,[["Planta baja",[[-9.17,3.5249999999999995,18.34,3.7800000000000002,"Terraza"],[-3.1,5.265,6.2,2.04,"Escalera"],[0,-3.1149999999999998,9.17,6.639999999999999,"Dormitorio 12"],[4.795,-5.265,4.375,2.15,"Ropería 12"],[0,-5.265,4.795,2.15,"Baño 12"],[-9.17,-3.1149999999999998,9.17,6.639999999999999,"Dormitorio 11"],[-4.375,-5.265,4.375,2.15,"Ropería 11"],[-9.17,-5.265,4.795,2.15,"Baño 11"]]],["Planta alta",[[-9.17,3.5249999999999995,18.34,3.7800000000000002,"Terraza"],[-3.1,5.265,6.2,2.04,"Escalera"],[0,-3.1149999999999998,9.17,6.639999999999999,"Dormitorio 22"],[4.795,-5.265,4.375,2.15,"Ropería 22"],[0,-5.265,4.795,2.15,"Baño 22"],[-9.17,-3.1149999999999998,9.17,6.639999999999999,"Dormitorio 21"],[-4.375,-5.265,4.375,2.15,"Ropería 21"],[-9.17,-5.265,4.795,2.15,"Baño 21"]]]],"visit-w161293694"],
  ["visit-w161293683","El Gran Maya · Casa de la Lagunita",[20.67889445,-88.56615731],[20.67894352,-88.56604319],0.04,[["Planta baja",[[-8.14,3.34,16.28,3.7800000000000002,"Terraza"],[-3.1,5.08,6.2,2.04,"Escalera"],[0,-2.93,8.14,6.27,"Dormitorio 12"],[4.28,-5.08,3.8600000000000003,2.15,"Ropería 12"],[0,-5.08,4.28,2.15,"Baño 12"],[-8.14,-2.93,8.14,6.27,"Dormitorio 11"],[-3.8600000000000003,-5.08,3.8600000000000003,2.15,"Ropería 11"],[-8.14,-5.08,4.28,2.15,"Baño 11"]]],["Planta alta",[[-8.14,3.34,16.28,3.7800000000000002,"Terraza"],[-3.1,5.08,6.2,2.04,"Escalera"],[0,-2.93,8.14,6.27,"Dormitorio 22"],[4.28,-5.08,3.8600000000000003,2.15,"Ropería 22"],[0,-5.08,4.28,2.15,"Baño 22"],[-8.14,-2.93,8.14,6.27,"Dormitorio 21"],[-3.8600000000000003,-5.08,3.8600000000000003,2.15,"Ropería 21"],[-8.14,-5.08,4.28,2.15,"Baño 21"]]]],"visit-w161293694"],
  ["visit-w219879606","Hotel Villas Arqueológicas",[20.67656917,-88.567174],[20.67655113,-88.56700997],0.04,[["Planta baja",[[-36.45,9.76,32.77,26.08,"Jardín central"],[-12.36,21.18,4.02,5.82,"Alberca"],[-18.53,27,10.19,6.98,"Alberca"],[-55.75,14.81,9.95,11.79,"Patio de servicio"],[-60.49,26.6,4.74,7.83,"Almacén"],[-60.49,14.81,4.74,11.79,"Lavandería"],[-55.75,26.6,17.14,10.5,"Bar del jardín"],[-45.8,16,9.35,10.6,"Sala de billar"],[-45.8,7.4,9.35,8.6,"Biblioteca"],[-57.35,-29.7,9.35,4.7,"Comedor del personal"],[-57.35,-34.5,9.35,4.8,"Despensa"],[-48,-34.5,10,9.5,"Cocina"],[-48,-25,10,17,"Restaurante"],[-48,-8,10,2,"Baño familiar"],[-48,-6,10,6,"Suite familiar"],[-48,0,13,7.4,"Recepción"],[-33.6,9.76,9.6,1.9,"Escalera del patio"],[-34.1,35.84,32.78,2.36,"Corredor sur"],[-3.68,9.76,2.36,26.08,"Corredor este"],[-38,7.4,36.68,2.36,"Corredor norte"],[-34.1,45.06,4.8714,2.04,"Baño 121"],[-34.1,38.2,4.8714,6.86,"Habitación 121"],[-29.2286,45.06,4.8714,2.04,"Baño 120"],[-29.2286,38.2,4.8714,6.86,"Habitación 120"],[-24.3571,45.06,4.8714,2.04,"Baño 119"],[-24.3571,38.2,4.8714,6.86,"Habitación 119"],[-19.4857,45.06,4.8714,2.04,"Baño 118"],[-19.4857,38.2,4.8714,6.86,"Habitación 118"],[-14.6143,45.06,4.8714,2.04,"Baño 117"],[-14.6143,38.2,4.8714,6.86,"Habitación 117"],[-9.7429,45.06,4.8714,2.04,"Baño 116"],[-9.7429,38.2,4.8714,6.86,"Habitación 116"],[-4.8714,45.06,4.8714,2.04,"Baño 115"],[-4.8714,38.2,4.8714,6.86,"Habitación 115"],[5.68,33.8,2.04,4.4,"Baño 114"],[-1.32,33.8,7,4.4,"Habitación 114"],[5.68,29.4,2.04,4.4,"Baño 113"],[-1.32,29.4,7,4.4,"Habitación 113"],[5.68,25,2.04,4.4,"Baño 112"],[-1.32,25,7,4.4,"Habitación 112"],[5.68,20.6,2.04,4.4,"Baño 111"],[-1.32,20.6,7,4.4,"Habitación 111"],[5.68,16.2,2.04,4.4,"Baño 110"],[-1.32,16.2,7,4.4,"Habitación 110"],[5.68,11.8,2.04,4.4,"Baño 109"],[-1.32,11.8,7,4.4,"Habitación 109"],[5.68,7.4,2.04,4.4,"Baño 108"],[-1.32,7.4,7,4.4,"Habitación 108"],[-5,0,5,2.04,"Baño 107"],[-5,2.04,5,5.36,"Habitación 107"],[-10,0,5,2.04,"Baño 106"],[-10,2.04,5,5.36,"Habitación 106"],[-15,0,5,2.04,"Baño 105"],[-15,2.04,5,5.36,"Habitación 105"],[-20,0,5,2.04,"Baño 104"],[-20,2.04,5,5.36,"Habitación 104"],[-25,0,5,2.04,"Baño 103"],[-25,2.04,5,5.36,"Habitación 103"],[-30,0,5,2.04,"Baño 102"],[-30,2.04,5,5.36,"Habitación 102"],[-35,0,5,2.04,"Baño 101"],[-35,2.04,5,5.36,"Habitación 101"]]],["Planta alta",[[-40,0,5,7.4,"Ropería"],[-33.6,9.76,9.6,1.9,"Escalera del patio"],[-34.1,35.84,32.78,2.36,"Corredor sur"],[-3.68,9.76,2.36,26.08,"Corredor este"],[-38,7.4,36.68,2.36,"Corredor norte"],[-34.1,45.06,4.8714,2.04,"Baño 221"],[-34.1,38.2,4.8714,6.86,"Habitación 221"],[-29.2286,45.06,4.8714,2.04,"Baño 220"],[-29.2286,38.2,4.8714,6.86,"Habitación 220"],[-24.3571,45.06,4.8714,2.04,"Baño 219"],[-24.3571,38.2,4.8714,6.86,"Habitación 219"],[-19.4857,45.06,4.8714,2.04,"Baño 218"],[-19.4857,38.2,4.8714,6.86,"Habitación 218"],[-14.6143,45.06,4.8714,2.04,"Baño 217"],[-14.6143,38.2,4.8714,6.86,"Habitación 217"],[-9.7429,45.06,4.8714,2.04,"Baño 216"],[-9.7429,38.2,4.8714,6.86,"Habitación 216"],[-4.8714,45.06,4.8714,2.04,"Baño 215"],[-4.8714,38.2,4.8714,6.86,"Habitación 215"],[5.68,33.8,2.04,4.4,"Baño 214"],[-1.32,33.8,7,4.4,"Habitación 214"],[5.68,29.4,2.04,4.4,"Baño 213"],[-1.32,29.4,7,4.4,"Habitación 213"],[5.68,25,2.04,4.4,"Baño 212"],[-1.32,25,7,4.4,"Habitación 212"],[5.68,20.6,2.04,4.4,"Baño 211"],[-1.32,20.6,7,4.4,"Habitación 211"],[5.68,16.2,2.04,4.4,"Baño 210"],[-1.32,16.2,7,4.4,"Habitación 210"],[5.68,11.8,2.04,4.4,"Baño 209"],[-1.32,11.8,7,4.4,"Habitación 209"],[5.68,7.4,2.04,4.4,"Baño 208"],[-1.32,7.4,7,4.4,"Habitación 208"],[-5,0,5,2.04,"Baño 207"],[-5,2.04,5,5.36,"Habitación 207"],[-10,0,5,2.04,"Baño 206"],[-10,2.04,5,5.36,"Habitación 206"],[-15,0,5,2.04,"Baño 205"],[-15,2.04,5,5.36,"Habitación 205"],[-20,0,5,2.04,"Baño 204"],[-20,2.04,5,5.36,"Habitación 204"],[-25,0,5,2.04,"Baño 203"],[-25,2.04,5,5.36,"Habitación 203"],[-30,0,5,2.04,"Baño 202"],[-30,2.04,5,5.36,"Habitación 202"],[-35,0,5,2.04,"Baño 201"],[-35,2.04,5,5.36,"Habitación 201"]]]],"visit-w219879674"],
  ["visit-w219879674","Hacienda Chichén · Portal de las Palmas",[20.67716392,-88.56910343],[20.6771478,-88.5689643],0.025,[["Portal de las Palmas",[[-8.59,3.1,17.18,2.1,"Terraza"],[2.8633,-2.72,5.7267,5.82,"Dormitorio 3"],[6.013,-5.2,2.577,2.48,"Ropería 3"],[2.8633,-5.2,3.1497,2.48,"Baño 3"],[-2.8633,-2.72,5.7267,5.82,"Dormitorio 2"],[0.2863,-5.2,2.577,2.48,"Ropería 2"],[-2.8633,-5.2,3.1497,2.48,"Baño 2"],[-8.59,-2.72,5.7267,5.82,"Dormitorio 1"],[-5.4403,-5.2,2.577,2.48,"Ropería 1"],[-8.59,-5.2,3.1497,2.48,"Baño 1"]]]],"visit-w1043279341"],
  ["visit-w219879684","Hacienda Chichén · Casa del Naranjo",[20.67661768,-88.56835218],[20.67660773,-88.56823586],0.025,[["Casa del Naranjo",[[-6.96,2.25,13.92,1.915,"Terraza"],[0.0,-1.92,6.96,4.17,"Dormitorio 2"],[3.828,-4.165,3.132,2.245,"Ropería 2"],[0.0,-4.165,3.828,2.245,"Baño 2"],[-6.96,-1.92,6.96,4.17,"Dormitorio 1"],[-3.132,-4.165,3.132,2.245,"Ropería 1"],[-6.96,-4.165,3.828,2.245,"Baño 1"]]]],"visit-w1043279341"],
  ["visit-w219879658","Hacienda Chichén · Casa de la Pitahaya",[20.6768025,-88.56828337],[20.6767044,-88.5683134],0.025,[["Casa de la Pitahaya",[[-5.45,1.83,10.9,1.53,"Terraza"],[-5.45,-1.26,10.9,3.09,"Dormitorio"],[0.545,-3.36,4.905,2.1,"Ropería"],[-5.45,-3.36,5.995,2.1,"Baño"]]]],"visit-w1043279341"],
  ["visit-w219879694","Hacienda Chichén · Casa del Hibisco",[20.67688551,-88.56904641],[20.6768841,-88.5689117],0.025,[["Casa del Hibisco",[[-4.53,2.27,9.06,2.36,"Terraza"],[-4.53,-2.18,9.06,4.45,"Dormitorio"],[0.453,-4.63,4.077,2.45,"Ropería"],[-4.53,-4.63,4.983,2.45,"Baño"]]]],"visit-w1043279341"],
  ["visit-w219879667","Hacienda Chichén · Casa del Jardín",[20.67659151,-88.56941422],[20.6766183,-88.5695633],0.025,[["Casa del Jardín",[[-4.685,3.71,9.37,2.7,"Terraza"],[-4.685,-3.15,9.37,3.61,"Dormitorio"],[-4.685,0.46,9.37,3.25,"Sala"],[0.4685,-6.41,4.2165,3.26,"Vestidor"],[-4.685,-6.41,5.1535,3.26,"Baño"]]]],"visit-w1043279341"],
  ["visit-w1043279341","Chichén Itzá · Hacienda Chichén",[20.67631451,-88.56934804],[20.6763,-88.569147],0.04,[["Casa principal",[[-11.7,2.1,23.72,3.4,"Portal"],[-20.3,-5.4,3.6,5.4,"Despensa"],[-16.7,-5.4,5,5.4,"Cocina"],[-11.7,-5.4,7.8,7.5,"Bar"],[3.9,-5.4,8.12,7.5,"Comedor"],[-3.9,-5.4,7.8,4.2,"Salón privado"],[-3.9,-1.2,7.8,3.3,"Recepción"]]]],"visit-w1458862276"],
  ["visit-w1458862276","Chichén Itzá · Casa D de las Monjas",[20.67813679,-88.5708595],[20.67801888,-88.57088288],0.02,[["Casa D",[[-9.9,-6.65,19.8,13.3,"Explanada"],[-7.7,-3.94,10.1,2.4,"Escalera posterior"],[-8.8,-1.85,5.2,4.2,"Área de servicio"],[5.25,-1.4,4.42,3.98,"Aposento privado"],[8,-1.41,1.6,1.5,"Alacena"],[0.25,-1.4,5,3.98,"Cámara oriental"]]],["Cubierta",[[0.06,-1.4,9.8,4.16,"Azotea"],[0.4,-3.94,2,2.54,"Descanso"]]]],"visit-r19965398"],
  ["visit-w49475776","Chichén Itzá · El Mercado",[20.6813005,-88.56699318],[20.681018,-88.56705],0.1,[["El Mercado",[[-35.4,7.7,75.8,13.95,"Pórtico"],[21,7.7,14,3.8,"Cámara 4"],[21,11.5,14,4,"Antesala 4"],[4,7.7,14,3.8,"Cámara 3"],[4,11.5,14,4,"Antesala 3"],[-18,7.7,14,3.8,"Cámara 2"],[-18,11.5,14,4,"Antesala 2"],[-33,7.7,14,3.8,"Cámara 1"],[-33,11.5,14,4,"Antesala 1"],[-61.3,21.65,12,11.35,"Escalinata oriental"],[-67,-16.8,31.6,38.45,"Patio oriental"],[-66,-5,8,11,"Almacén"],[-66,-15,8,10,"Cámara privada"],[-16,-25,33.45,32.7,"Galería del patio"],[-3,7.7,6,8,"Paso central"],[-7.8,-17.1,17,17,"Patio hundido"]]]],"visit-w161293691"],
  ["visit-w161293691","Chichén Itzá · Grupo de las Mil Columnas",[20.68246782,-88.56673733],[20.68266945,-88.56665574],0.1,[["Mil Columnas",[[-36.5,26,15.6,125.6,"Columnata oeste"],[-60,139,26,12.6,"Ala occidental"],[129.5,65,18.5,38,"Patio de servicio"],[129.5,45,25.5,20,"Sala de pilares"],[107.4,41,22.1,40,"Galería oriental"],[39.22,25.7,68.18,19.4,"Galería norte"],[138,81,9,10,"Depósito"],[130,81,8,10,"Cámara privada"]]]],"visit-w49475776"],
  ["visit-r19965398","Chichén Itzá · Las Monjas",[20.67849776,-88.57136371],[20.67815329,-88.57143201],-0.12,[["Anexo oriental",[[-45.55,2,5.15,9.2,"Vestíbulo de las máscaras"],[-40.4,4,11.8,5.2,"Cámara axial"],[-40.4,9.2,11.8,5.43,"Antesala norte"],[-28.6,9.2,6.8,5.43,"Aposento norte"],[-28.6,4,6.8,5.2,"Estancia interior"],[-40.4,-0.6,11.8,4.6,"Sala del patio"],[-28.6,-0.6,6.8,4.6,"Cuarto de servicio"],[-42,-11.8,13.4,11.2,"Patio de columnas"],[-28.6,-11.8,6.8,11.2,"Galería sur"],[-0.5,4,13.8,2.65,"Pasaje de cantera"]]],["Terraza",[[-17.8,-4.5,3.45,9.3,"Sala del extremo oriental"],[-14.35,-4.5,5.85,4.6,"Aposento sureste"],[-8.5,-4.5,10.5,4.6,"Sala de los tres vanos"],[2,-4.5,5.85,4.6,"Aposento suroeste"],[7.85,-4.5,3.45,9.3,"Sala del extremo occidental"],[-14.35,0.1,5.85,4.7,"Aposento noreste"],[2,0.1,5.85,4.7,"Aposento noroeste"],[-8.5,0.1,10.5,4.7,"Cámara de apoyo"],[-21.5,4.8,34.8,13.2,"Terraza norte"],[-21.5,-12.5,41.5,8,"Terraza sur"],[-21.5,-4.5,3.7,9.3,"Paso oriental"],[11.3,-4.5,2,9.3,"Paso occidental"]]],["Coronamiento",[[-7.6,-0.2,8.7,4.1,"Cámara superior"],[-17.8,-4.5,29.1,9.3,"Azotea"]]]],"visit-w49475781"],
  ["visit-w49475781","Chichén Itzá · Patio oriental de las Monjas",[20.67832549,-88.57071533],[20.67818417,-88.57074335],-0.12,[["Patio oriental",[[-11.9,3.8,11.9,5.5,"Pórtico de acceso"],[0,3.8,6.6,5.5,"Sala norte"],[6.6,3.8,6.5,5.5,"Aposento"],[-11.9,-9.75,5.2,13.55,"Galería oriental"],[-6.7,-9.75,6.7,13.55,"Patio"]]]],"visit-w1458862275"],
  ["visit-w1458862275","Chichén Itzá · La Iglesia",[20.67826779,-88.57108921],[20.67825555,-88.5709844],-0.1,[["Iglesia",[[-3.05,-1.69,6.1,3.38,"Cámara abovedada"]]]],"visit-w551666389"],
  ["visit-w551666389","Chichén Itzá · Templo Xtoloc",[20.6808382,-88.56889754],[20.68080185,-88.56876885],-0.1,[["Templo",[[-10.95,-0.46,21.9,4.95,"Pórtico de columnas"],[-4.6,-2.46,9.2,2,"Vestíbulo"],[-4.6,-4.58,9.2,2.12,"Santuario"]]]],"visit-w103150085"],
  ["visit-w103150085","Chichén Itzá · Akab Dzib",[20.67831755,-88.56982375],[20.678255,-88.569654],-0.1,[["Aposentos",[[-6.7,3.48,5.25,3.62,"Sala central norte"],[-1.45,3.48,8.15,3.62,"Sala central sur"],[-17.55,3.52,7.95,3.58,"Sala occidental norte"],[-25.5,3.52,7.95,3.58,"Aposento occidental norte"],[-17.55,-7.1,7.95,3.58,"Sala oriental norte"],[-25.5,-7.1,7.95,3.58,"Aposento oriental norte"],[-17.98,0,8.38,3.52,"Cámara interior oeste norte"],[-17.98,-3.52,8.38,3.52,"Cámara interior este norte"],[-25.5,-3.52,3.76,7.04,"Vestíbulo norte"],[-21.740000000000002,-3.52,3.76,7.04,"Cámara interior norte"],[9.6,3.52,7.95,3.58,"Sala occidental sur"],[17.55,3.52,7.95,3.58,"Aposento occidental sur"],[9.6,-7.1,7.95,3.58,"Sala oriental sur"],[17.55,-7.1,7.95,3.58,"Aposento oriental sur"],[9.6,0,8.38,3.52,"Cámara interior oeste sur"],[9.6,-3.52,8.38,3.52,"Cámara interior este sur"],[21.74,-3.52,3.76,7.04,"Vestíbulo sur"],[17.98,-3.52,3.76,7.04,"Cámara del dintel sur"]]],["Azotea",[[-25.5,-7.1,15.9,14.2,"Ala norte"],[-9.6,-7.1,19.2,14.2,"Terraza central"],[9.6,-7.1,15.9,14.2,"Ala sur"]]]],"visit-w1458862275"],
  ["visit-w1350090538","Chichén Itzá · Juego de Pelota de la Casa Colorada",[20.6799509,-88.5712943],[20.6801,-88.571259],0.09,[["Cancha",[[-3.945,-9.28,7.89,18.56,"Calle de juego"],[-4,9.28,8,3.07,"Acceso sur"]]],["Banquetas",[[-8.155,-9.28,4.21,18.56,"Banqueta de poniente"],[3.945,-9.28,4.21,18.56,"Banqueta de oriente"],[-14,-11.65,33,2.35,"Cabezal norte"],[-3.2,-14.2,6.4,2.55,"Basamento"]]]],"visit-w49475785"],
  ["visit-w49475785","Chichén Itzá · Altar Central",[20.68016152,-88.57218252],[20.68012305,-88.57201465],0.09,[["Plataforma",[[-6.8,-9.9,13.6,19.8,"Explanada"],[-2.45,-2.1,4.9,4.2,"Altar"]]]],"visit-w1535023469"],
  ["visit-w1535023469","Chichén Itzá · Templo No. 6 de Maudslay",[20.67985109,-88.57126812],[20.6798003,-88.5711244],0.09,[["Terraza",[[-5.9,1.5,11.8,3.4,"Terraza"]]],["Templo",[[-4.35,-0.9,8.7,2.4,"Pórtico"],[-4.35,-4.26,8.7,3.36,"Cámara"]]]],"visit-w1350090538"],
  ["visit-w413209132","Chichén Itzá · Plataforma de las Tumbas",[20.68112415,-88.57033313],[20.6812061,-88.5702938],0.1,[["Cámara",[[-0.92,-2.48,1.84,3.42,"Cámara funeraria"],[-0.92,0.94,1.84,2.38,"Acceso entre columnas"]]],["Plataforma",[[-3.35,-3.25,2.43,6.5,"Galería occidental"],[0.92,-3.25,2.43,6.5,"Galería oriental"],[-0.92,-3.25,1.84,2.32,"Losa de cierre"]]]],"visit-w413209129"],
  ["visit-w413209129","Chichén Itzá · Casa de los Metates y Casa de las Mestizas",[20.68082689,-88.57122547],[20.6809843,-88.57115492],0.09,[["Casas",[[1.54,10,14.56,6,"Pórtico sur"],[1.54,4.5,7.26,5.5,"Sala de molienda"],[8.8,4.5,7.3,5.5,"Cocina"],[8.8,-1,7.3,5.5,"Despensa"],[1.54,-1,7.26,5.5,"Patio de servicio"],[-0.46,-1,2,2.35,"Paso"],[-15.5,-5.5,15.04,6.85,"Pórtico norte"],[-15.5,-10.6,15.04,5.1,"Estancia"],[-15.5,-16.15,7.5,5.55,"Aposento oeste"],[-8,-16.15,7.54,5.55,"Aposento este"]]]],"visit-w413209132"],
  ["visit-w49475784","Chichén Itzá · Cenote Xtoloc",[20.679995,-88.56908],[20.68034,-88.56908],.18,[["Ribera",[[-3,26.5,6,5.5,"Mirador del agua"],[-1.7,32,3.4,7,"Sendero de raíces"]]]],"visit-w413209131"],
  ["visit-q2094507","Athens · Monument of the Eponymous Heroes",[37.97494283,23.72245671],[37.97507462,23.72239153],0.16,[["G",[[-2.22,-11.34,4.44,11.34,"North precinct"],[-2.22,0,4.44,11.34,"South precinct"]]]],"visit-q2405583"],
  ["visit-q2405583","Athens · Temple of Ares",[37.97534852,23.72290401],[37.9755307,23.72274879],0.15,[["G",[[-18.07,-8.295,36.14,16.59,"Peristyle"],[-8.15,-3.77,13.73,7.54,"Cella"],[5.58,-3.77,6.22,7.54,"East porch"],[-12.47,-3.77,4.32,7.54,"West porch"]]]],"visit-q2872376"],
  ["visit-q2872376","Athens · Altar of the Twelve Gods",[37.975687,23.722833],[37.9758,23.7228],0.21,[["G",[[-3,-2.1,7,3.3,"Enclosure sill"],[-0.6,1.45,1.2,0.58,"Inscribed base"]]]],"visit-q2094507"],
  ["visit-q24204674","Athens · Southeast Temple",[37.974157,23.724194],[37.97402683,23.72423108],-0.15,[["G",[[-6.1,-10.3,12.2,6.5,"Pronaos"],[-5.6,-3.8,11.2,14.1,"Cella"]]]],"visit-q1349784"],
  ["visit-q1349784","Athens · City Eleusinion",[37.973596,23.724661],[37.973557,23.724868],-0.14,[["G",[[-11.9,-21.7,9.4,12.3,"North enclosure"],[-11.9,-6.3,4,5.5,"Propylon"],[-7.9,-6.3,10.9,11.9,"Temple"],[-7.9,5.6,10.9,6.5,"Temple porch"],[3,-6.3,9.3,18.4,"Votive terrace"],[-11.9,12.1,23.7,17.8,"Sacred court"],[-9.1,29.9,20.9,7.4,"South stoa"]]]],"visit-q24204674"],
  ["visit-q2253987","Chichén Itzá · El Caracol",[20.67937344,-88.57114078],[20.67929991,-88.5709335],-0.17,[["Plataforma",[[-36,-29,82,52,"Explanada"]]],["Galerías",[[-12,-12,24,24,"Terraza"],[-7.6,-7.6,15.2,15.2,"Galería exterior","round"],[-4.74,-4.74,9.48,9.48,"Galería interior","round"]]],["Observatorio",[[-2.58,-2.58,5.16,5.16,"Cámara de observación","round"]]]],"visit-w49475779"],
  ["visit-w49475779","Chichén Itzá · Templo de los Tableros Esculpidos",[20.67867791,-88.57081866],[20.6785488,-88.57053278],-0.1,[["Columnata",[[-8.2,-3,16.4,10.5,"Sala de columnas"],[-4.3,7.5,8.6,2.4,"Pasaje abovedado"]]],["Plataforma",[[-8.5,-3,17,9.9,"Azotea"],[-3.3,6.9,6.6,3.1,"Escalinata"]]],["Templo",[[-6.25,-16.6,12.5,4,"Santuario"],[-6.25,-12,12.5,3.9,"Pórtico"],[-8.5,-8.1,17,5.1,"Atrio"]]]],"visit-q2253987"],
  ["visit-w223577105","Athens · SADAS Architects’ House",[37.9749307,23.724483],[37.97492404,23.724646],-0.12,[["G",[[-1.4,-7.35,2.8,7.35,"Entrance court"],[-5,-7.35,3.6,7.35,"Drawing workshop"],[-8.7,-7.35,3.7,7.35,"Reading room"],[-11.93,-7.35,3.23,3.6,"Print archive"],[-11.93,-3.75,3.23,3.75,"Staff kitchen"]]],["1",[[-1.4,-7.35,2.8,7.35,"Iron stair"],[-3.2,-7.35,1.8,7.35,"Glazed landing"],[-8.65,-7.35,5.45,7.35,"Council chamber"],[-11.93,-7.35,3.28,3.6,"Secretariat"],[-11.93,-3.75,3.28,3.75,"Director’s office"]]]],"visit-w223577127"],
  ["visit-w223577127","Athens · Vryssaki Arts Centre",[37.97475248,23.72448798],[37.9747435,23.72460728],-0.13,[["G",[[-5,-7,2.5,7,"Stair hall"],[-2.5,-7,7.5,7,"Exhibition gallery"],[-5,-10.6,10,3.6,"Café"],[-9,-10.6,4,3.6,"Kitchen"],[-13,-10.6,4,3.6,"Staff room"],[-1.7,-15.8,6.7,5.2,"Music courtyard"],[-1.7,-18.5,3.3,2.7,"Instrument store"],[1.6,-18.5,3.4,2.7,"Dressing room"]]],["1",[[-5,-7,2.5,7,"Stair hall"],[-2.5,-7,7.5,7,"Screening room"],[-5,-10.6,10,3.6,"Upper foyer"],[-9,-10.6,4,3.6,"Living room"],[-13,-10.6,4,3.6,"Bedroom"],[2.74,-15.8,2.26,5.2,"Roof terrace"],[1.6,-18.5,3.4,2.7,"Office"],[-1.7,-18.5,3.3,2.7,"Studio"]]]],"visit-w729674900"],
  ["visit-w729674900","Athens · Tzistarakis Mosque",[37.97605199,23.72587295],[37.97596898,23.72602279],-0.15,[["G",[[-5.6,-3.66,11.2,3.66,"Market arcade"],[-6.32,-9.87,6.32,6.21,"Ceramics shop"],[0,-9.87,6.32,6.21,"Museum office"],[-6.32,-16.61,6.32,6.74,"Collection store"],[0,-16.61,6.32,6.74,"Staff workshop"],[-1.48,0,2.96,6.38,"Square stair"]]],["1",[[-5.6,-3.66,11.2,3.66,"Portico"],[-6.32,-13.28,2.64,9.62,"Gallery stair"],[-3.68,-13.28,7.36,9.62,"Museum history"],[3.68,-13.28,2.64,9.62,"Ceramics"],[-6.32,-16.61,12.64,3.33,"Mihrab"]]],["2",[[-6.32,-15,2.76,3.66,"Gallery landing"],[-4.05,-11.34,1.45,7.12,"Upper gallery"],[-2.6,-6.28,8.85,2.06,"Balcony"]]]],"visit-w1553268572"],
  ["visit-w1553268572","Athens · Church of Agios Elissaios",[37.9752106,23.725198],[37.97519,23.725306],-0.16,[["PT",[[-2.69,-1.96,5.38,1.96,"Marble threshold"],[-2.69,-5.66,5.38,3.7,"Nave"],[-2.69,-7.38,1.66,1.72,"North choir"],[-1.03,-7.38,2.06,1.72,"Solea"],[1.03,-7.38,1.66,1.72,"Cantor’s stand"],[-2.69,-9.28,1.53,1.9,"Prothesis"],[-1.16,-10.77,2.32,3.39,"Sanctuary"],[1.16,-9.28,1.53,1.9,"Diaconicon"]]]],"visit-w1553268578"],
  ["visit-w1553268573","Athens · Faith and worship · Museum of Modern Greek Culture",[37.9750314,23.725318],[37.97509623,23.72532583],-0.15,[["PT",[[-4.72,-3.145,9.879999999999999,3.145,"Rituals and customs"],[-4.72,-6.29,9.879999999999999,3.145,"Bread stamps"],[-4.72,-10.18,4.72,3.8899999999999997,"Sacristy collection"],[0,-10.18,5.16,3.8899999999999997,"Paper conservation"],[2.82,-12.04,4.3,1.86,"Print storage"]]]],"visit-w1553268578"],
  ["visit-w223578262","Athens · Folk traditions · Museum of Modern Greek Culture",[37.97504005,23.72522239],[37.97510451,23.72523418],-0.15,[["PT",[[-3.32,-3.21,6.699999999999999,3.21,"Family observances"],[-3.32,-6.42,6.699999999999999,3.21,"Festival lamps"],[-3.32,-10.44,3.32,4.02,"Workshop"],[0,-10.44,3.38,4.02,"Staff office"]]]],"visit-w1553268578"],
  ["visit-w1553268571","Athens · Kitchen crafts · Museum of Modern Greek Culture",[37.97545092,23.72509737],[37.97551383,23.72511874],-0.15,[["PT",[[-3.73,-4.605,7.529999999999999,4.605,"The hearth"],[-3.73,-9.21,7.529999999999999,4.605,"Bread making"],[-3.73,-13.84,3.73,4.629999999999999,"Utensil store"],[0,-13.84,3.8,4.629999999999999,"Staff kitchen"]]]],"visit-w1553268578"],
  ["visit-w815455437","Athens · Gate of Athena Archegetis",[37.97450535,23.72565882],[37.9745267,23.72555695],0.12,[["PT",[[-5.46,-1.71,10.92,1.71,"Doric portico"],[-5.46,-4.17,3.58,2.46,"North anta"],[1.88,-4.17,3.58,2.46,"South anta"],[-1.88,-8.76,3.76,7.05,"Market passage"]]]],"visit-w841745682"],
  ["visit-w841745682","Athens · Roman Agora Ticket Office",[37.97466948,23.72558957],[37.97472482,23.72561017],-0.17,[["PT",[[-4.1,-2.15,8.2,2.15,"Visitor hall"],[-4.1,-4.78,4.1,2.63,"Ticket counter"],[0,-4.78,4.1,2.63,"Site orientation"],[-4.1,-7.76,4.1,2.98,"Staff office"],[0,-7.76,4.1,2.98,"Supply room"]]]],"visit-w815455437"],
  ["visit-w841670215","Athens · Panagia Grigorousa",[37.97474049,23.72586485],[37.97472333,23.72596379],-0.12,[["G",[[-7.6,-2.1,2.48,2.1,"North bell porch"],[-5.12,-4.2,10.12,4.2,"Narthex"],[5,-2.1,2.27,2.1,"South bell porch"],[-7.6,-10.8,2.48,8.7,"Choir stair"],[-5.12,-10.8,2.4,6.6,"Candle aisle"],[-2.72,-10.8,5.44,6.6,"Nave"],[2.72,-10.8,2.28,6.6,"Pilgrimage icon"],[5,-10.8,2.27,8.7,"South aisle"],[-7.6,-14.55,14.87,3.75,"Crossing"],[-7.6,-18.4,4.72,3.85,"Sacristy"],[-2.88,-18.4,5.76,3.85,"Sanctuary"],[2.88,-18.4,4.39,3.85,"Vesting room"],[-1.67,-19.82,3.34,1.42,"Central apse"],[-5.95,-19.55,2.05,1.15,"Linen store"],[3.19,-19.57,1.9,1.17,"Service apse"]]],["1",[[-7.6,-2.1,2.48,2.1,"North bell chamber"],[-5.12,-4.2,10.12,4.2,"Choir gallery"],[5,-4.2,2.27,4.2,"South bell chamber"],[-7.6,-10.8,2.48,8.7,"Stair landing"],[-5.12,-10.8,1.65,6.6,"Gallery passage"]]]],"visit-w815455437"],
  ["visit-w223578260","Athens · Hard Rock Cafe",[37.97571141,23.72529777],[37.97563734,23.72526986],-0.115,[["G",[[-13.22,-13.8,2.1,13.8,"Side passage"],[-11.12,-5.62,9.57,5.62,"Rock Shop"],[-11.12,-10.6,3.23,4.98,"Apparel"],[-2.1,-4,4,4,"Reception"],[1.9,-5.96,11.32,5.96,"Adrianou lounge"],[-7.89,-10.6,4.7,4.98,"Atrium"],[-11.12,-13.8,7.93,3.2,"Courtyard dining"],[-3.19,-13.8,1.64,8.18,"Service aisle"],[-1.55,-10.8,2.1,6.8,"Stair"],[0.55,-5.96,1.35,1.96,"Lounge passage"],[-1.55,-12.56,2.1,1.76,"Staff landing"],[-13.22,-19.05,3.82,5.25,"Bar preparation"],[-9.4,-19.05,7.54,5.25,"Bar"]]],["1",[[-13.22,-5.62,26.44,5.62,"Dining hall"],[-13.22,-11.6,2.1,5.98,"West stair hall"],[-11.12,-7.94,3.22,2.32,"Washrooms"],[-11.12,-11.6,3.22,3.66,"Office"],[-3.5,-10.8,1.95,5.18,"Service station"],[-3.5,-12.56,4.05,1.76,"Upper landing"],[-13.22,-13.8,9.72,2.2,"Balcony"],[-3.5,-13.8,1.64,1.24,"Pantry"],[-13.22,-19.05,3.5,5.25,"Goods store"],[-9.72,-19.05,4.52,5.25,"Kitchen"],[-5.2,-19.05,3.34,5.25,"Cold room"]]]],"visit-w1553268578"],
  ["visit-w784609432","Athens · Maiandros",[37.97568898,23.72538424],[37.97575141,23.72540695],-0.135,[["G",[[-3.16,-2.02,6.56,2.02,"Adrianou café"],[-3.16,-9.43,1.99,7.41,"Stair hall"],[-1.17,-6.14,4.57,4.12,"Stone dining room"],[-1.17,-9.43,4.57,3.29,"Coffee bar"],[-2.91,-13.31,3.18,3.88,"Pantry"],[0.27,-13.31,3.13,3.88,"Kitchen"]]],["1",[[-3.16,-2.02,6.56,2.02,"Balcony room"],[-3.16,-9.43,1.99,7.41,"Upper landing"],[-1.17,-9.43,4.57,7.41,"Private dining"],[-2.91,-13.31,3.18,3.88,"Office"],[0.27,-13.31,3.13,3.88,"Staff room"]]]],"visit-w784609431"],
  ["visit-w784609431","Athens · Efcharis",[37.97567012,23.7254639],[37.97573212,23.72548844],-0.135,[["G",[[-3.71,-5.79,7.42,5.79,"Table room"],[-3.71,-10.47,5.3,4.68,"Wine alcove"],[1.59,-14.78,2.12,8.99,"Back stair"],[-3.71,-14.78,5.3,4.31,"Pastry counter"],[-3.71,-19.58,3.71,4.8,"Hot kitchen"],[0,-19.58,3.71,4.8,"Pastry kitchen"]]],["1",[[-3.71,-5.79,7.42,5.79,"Street salon"],[-3.71,-11.37,5.3,5.58,"Dining gallery"],[1.59,-14.78,2.12,8.99,"Landing"],[-3.71,-14.78,5.3,3.41,"Service passage"],[-3.71,-19.58,3.71,4.8,"Staff changing room"],[0,-19.58,3.71,4.8,"Office"]]]],"visit-w402885235"],
  ["visit-w402885235","Athens · Kotili",[37.97572654,23.72519626],[37.9757901,23.72521322],-0.135,[["G",[[-4.01,-3.72,8.55,3.72,"Garden tables"],[-4.01,-8.84,8.55,5.12,"Courtyard"],[-4.01,-12.84,4.01,4,"Kitchen"],[0,-12.84,4.54,4,"Plating room"],[4.54,-12.84,1.69,4,"Staff store"]]]],"visit-w784609432"],
  ["visit-w223578279","Athens · DaVinci Gelato & Oggi",[37.97575086,23.7250906],[37.97568483,23.72506906],-0.14,[["G",[[-8.18,-8.94,2.04,8.94,"Gelateria stair"],[-6.14,-4.18,6.14,4.18,"DaVinci Gelato"],[-6.14,-8.94,6.14,4.76,"Cone counter"],[-8.18,-13.06,4.09,4.12,"Cold room"],[-4.09,-13.06,4.09,4.12,"Gelato kitchen"],[0,-4.18,6.14,4.18,"Oggi"],[0,-8.94,6.14,4.76,"Cosmetics aisles"],[6.14,-8.94,2.04,8.94,"Shop stair"],[0,-13.06,4.09,4.12,"Receiving"],[4.09,-13.06,4.09,4.12,"Stockroom"]]],["1",[[-8.18,-8.94,2.04,8.94,"East landing"],[-6.14,-4.18,6.14,4.18,"Sitting room"],[-6.14,-8.94,6.14,4.76,"Dining room"],[-8.18,-13.06,4.09,4.12,"Bedroom"],[-4.09,-13.06,4.09,4.12,"Kitchen"],[0,-4.18,6.14,4.18,"Balcony room"],[0,-8.94,6.14,4.76,"Office"],[6.14,-8.94,2.04,8.94,"West landing"],[0,-13.06,4.09,4.12,"Staff room"],[4.09,-13.06,4.09,4.12,"Washroom"]]]],"visit-w402885235"],
  ["visit-w852515803","Athens · Dia Tauta",[37.97586773,23.72448863],[37.97594043,23.72450909],-0.155,[["G",[[-4,-4.2,8,4.2,"Marble tables"],[-4,-8.35,2.2,4.15,"Music wall"],[-1.8,-8.35,3.6,4.15,"Dining room"],[1.8,-11.1,2.2,6.9,"Stair hall"],[-4,-11.1,5.8,2.75,"Bottle shelves"],[-4,-15,4,3.9,"Cold kitchen"],[0,-15,4,3.9,"Grill"],[0.16,-18.69,3.84,3.69,"Staff room"]]],["1",[[-4,-4.2,8,4.2,"Adrianou balcony"],[-4,-11.1,5.8,6.9,"Private dining room"],[1.8,-11.1,2.2,6.9,"Upper landing"],[-4,-15,4,3.9,"Office"],[0,-15,4,3.9,"Pantry"],[0.16,-18.69,3.84,3.69,"Linen store"]]]],"visit-w784609432"],
  ["visit-w852515807","Athens · Dioskouroi",[37.97586007,23.72463708],[37.97591635,23.72465185],-0.155,[["G",[[-7,-10.44,2.42,10.44,"Apartment stair"],[-4.58,-4.29,8.23,4.29,"Dioskouroi café"],[3.65,-4.29,2.75,4.29,"Window tables"],[-4.58,-10.44,4.08,6.15,"Wine counter"],[-0.5,-10.44,5,6.15,"Clock room"],[-7,-16.1,4.3,5.66,"Kitchen"],[-2.7,-16.1,4,5.66,"Plating room"],[1.3,-16.1,2.2,5.66,"Staff room"],[-7,-18.23,2.6,2.13,"Cold store"]]],["1",[[-7,-10.44,2.42,10.44,"Stair landing"],[-4.58,-4.29,8.23,4.29,"Living room"],[3.65,-4.29,2.75,4.29,"Reading nook"],[-4.58,-10.44,4.08,6.15,"Kitchen and dining"],[-0.5,-10.44,5,6.15,"Hall"],[-7,-16.1,4.3,5.66,"Main bedroom"],[-2.7,-16.1,4,5.66,"Guest bedroom"],[1.3,-16.1,2.2,5.66,"Bathroom"],[-7,-18.23,2.6,2.13,"Wardrobe"]]]],"visit-w852515803"],
  ["visit-w852515778","Athens · Stone & 33 Adrianou",[37.97591668,23.72419756],[37.9759897,23.72421607],-0.15,[["G",[[-6,-9,2.2,9,"Gallery stairs"],[-3.8,-4.2,6.1,4.2,"Stone dining room"],[-3.8,-9,6.1,4.8,"Fountain court"],[2.3,-2.5,3.7,2.5,"33 All Day"],[2.3,-4.2,3.7,1.7,"33 service bar"],[-6,-13,4.5,4,"Kitchen"],[-6,-17,2.3,4,"Pantry"],[-3.7,-17,2.2,4,"Staff room"]]],["1",[[-6,-9,2.2,9,"Stair gallery"],[-3.8,-4.2,6.1,4.2,"Adrianou salon"],[-3.8,-9,2.4,4.8,"Fountain overlook"],[2.3,-4.2,3.7,4.2,"Private dining"],[-6,-12,4.5,3,"Landing"],[-6,-17,2.5,5,"Bedroom"],[-3.5,-14.5,2,2.5,"Kitchenette"],[-3.5,-17,2,2.5,"Bath"]]]],"visit-w852515807"],
  ["visit-w852515802","Athens · Anastasiadis Optica Stores",[37.97620498,23.72436377],[37.97613675,23.72434937],-0.15,[["G",[[-2.78,-3.72,5.63,3.72,"Frame gallery"],[-2.35,-7.2,3.07,3.48,"Fitting salon"],[0.72,-7.2,2.45,3.48,"Adjustments"],[-1.28,-11.6,2.47,4.4,"Private consultation"],[1.19,-11.6,2.22,4.4,"Staff workshop"]]]],"visit-w852515778"],
  ["visit-w852515800","Athens · Ginger on Ifestou",[37.97621318,23.72430903],[37.97614565,23.72429004],-0.15,[["G",[[-2.1,-3.9,4.2,3.9,"Ginger"],[-2,-7,2.43,3.1,"Juice counter"],[0.43,-7,1.55,3.1,"Preparation"],[-1.86,-9.4,3.8,2.4,"Cold store"],[-1.83,-11.54,3.76,2.14,"Staff room"]]]],"visit-w852515802"],
  ["visit-w852515805","Athens · Aphrodite Jewellery",[37.97618827,23.72451393],[37.97611986,23.7244995],-0.15,[["G",[[-5.7,-5.6,3.86,5.6,"Bracelets and rings"],[-1.84,-5.6,3.68,5.6,"Aphrodite"],[1.84,-5.6,3.86,5.6,"Necklace gallery"],[-5.8,-8.6,3.8,3,"Private fitting"],[-2,-8.6,3.8,3,"Jeweller’s bench"],[1.8,-8.47,2.85,2.87,"Staff room"]]]],"visit-w852515802"],
  ["visit-w854166510","Athens · Zaharias Records",[37.97618587,23.72489507],[37.97626672,23.72489507],-0.15,[["G",[[-6,-13,4.85,13,"Zaharias Records"],[-1.15,-20,2.3,20,"Ifestou arcade"],[1.15,-10.5,4.78,10.5,"Zaharias café"],[1.15,-15.8,4.7,5.3,"Café kitchen"],[1.15,-20,4.65,4.2,"Coffee store"],[-5,-20,3.85,7,"Singles and cassettes"],[-4.8,-29,4.8,9,"CD gallery"],[0,-29,5.56,9,"Listening room"],[-4.14,-35,5.21,6,"Grading bench"],[1.07,-35,4.45,6,"Private office"],[-3.76,-41.6,4.81,6.6,"Sleeve archive"],[1.05,-41.6,4.51,6.6,"Staff room"]]]],"visit-w852515805"],
  ["visit-w854166479","Athens · To Chantradiko",[37.97619853,23.72503994],[37.97627938,23.72503994],-0.15,[["G",[[-1.85,-6,3.7,6,"To Chantradiko"],[-1.85,-11.8,3.86,5.8,"Gemstone cases"],[-1.85,-15.7,3.96,3.9,"Silver findings"],[-1.85,-19.4,4,3.7,"Stringing studio"],[-1.85,-22.5,4.11,3.1,"Stockroom"],[-1.85,-25.6,4.12,3.1,"Staff room"]]]],"visit-w854166510"],
  ["visit-w854166488","Athens · Olivium Museum",[37.9762341,23.72544413],[37.97631704,23.72543144],-0.15,[["G",[[-5.6,-5,3.5,5,"Hephaestus"],[-2.1,-5,4.2,5,"Olivium Museum"],[2.1,-5,4.07,5,"Oreades"],[-4.88,-12.4,3.7,7.4,"Olive mill"],[-1.18,-12.4,2.36,7.4,"Gallery stair"],[1.18,-12.4,6.07,7.4,"Press gallery"],[-4.45,-14.8,11.88,2.4,"Oil shop"],[-4.12,-18.35,3.58,3.55,"Conservation workshop"],[-0.54,-18.35,4.4,3.55,"Collection store"],[3.86,-18.35,4,3.55,"Staff room"]]],["1",[[-5.34,-5.95,11.4,5.95,"Tasting room"],[-4.9,-12.4,3.72,6.45,"Olive grove gallery"],[1.18,-12.4,6.08,6.45,"Event hall"],[-4.31,-14.8,11.93,2.4,"Upper landing"],[-4.12,-18.35,3.58,3.55,"Private office"],[-0.54,-18.35,4.4,3.55,"Catering kitchen"],[3.86,-18.35,4,3.55,"Washroom"]]]],"visit-w854166479"],
  ["visit-w784803674","Athens · Dimitra",[37.97620366,23.72504192],[37.97612321,23.72505211],-0.15,[["G",[[-4.55,-5.25,3.11,5.25,"Ceramics"],[-1.44,-5.25,2.88,5.25,"Dimitra"],[1.44,-5.25,3.16,5.25,"Textiles"],[-4.33,-10.15,4.33,4.9,"Postcards and prints"],[0,-10.15,4.53,4.9,"Wrapping counter"],[-4.16,-14,4.16,3.85,"Workshop"],[0,-14,3.88,3.85,"Stockroom"],[-4,-16.6,4,2.6,"Private office"],[0,-18.61,2.96,4.61,"Staff room"]]]],"visit-w854166479"],
  ["visit-w1553268578","Athens · Museum of Modern Greek Culture",[37.97525055,23.72550082],[37.97528196,23.72541504],-0.17,[["PT",[[-7.15,-4.205,14.02,4.205,"Areos entrance"],[-7.15,-8.41,14.02,4.205,"Visitor information"],[-7.54,-11.73,5.54,3.32,"Ticket office"],[2,-11.73,4.74,3.32,"Staff room"],[-2,-11.98,4,3.57,"Courtyard passage"]]]],"visit-n10261377109"],
  ["visit-n10261377109","Athens · Ruined Church of Saint Thomas",[37.975323,23.724612],[37.975323,23.724734],0.17,[["PT",[[-7,-3.92,2.3,7.84,"Narthex"],[-4.7,-1.91,7.6,3.82,"Mosaic nave"],[-4.7,-3.92,7.6,2.01,"North aisle"],[-4.7,1.91,7.6,2.01,"South aisle"],[2.9,-3.92,2.98,2.01,"Prothesis"],[2.9,-1.91,4.04,3.82,"Sanctuary"],[2.9,1.91,2.98,2.01,"Diaconicon"]]]],"visit-q20379066"],
  ["visit-q20379066","Athens · Poros Building (Desmoterion)",[37.973967,23.721025],[37.9737683,23.7211566],0.25,[["PT",[[-20,-1.4,10,3.1,"North gate"],[-10,-1.4,16.7,3.1,"Passage"],[6.7,-10,12.9,15.8,"Rear court"],[-20,1.7,5.4,5.3,"Bath"],[-14.6,1.7,5.3,5.3,"Suite"],[-9.3,1.7,5.3,5.3,"West room I"],[-4,1.7,5.3,5.3,"West room II"],[1.3,1.7,5.4,5.3,"West room III"],[-10,-7.3,5.6,5.9,"East room I"],[-4.4,-8.2,5.5,6.8,"East room II"],[1.1,-9.1,5.6,7.7,"East room III"],[-16,-7.4,6,6,"Wing vestibule"],[-21,-7.4,5,6,"Service room"],[-21,-12.5,5,5.1,"Storage"],[-16,-12.5,6,5.1,"Back room"]]]],"visit-n5561171721"],
  ["visit-n5561171721","Athens · Great Drain",[37.975149,23.722365],[37.9751546,23.7223154],0.25,[["PT",[[-1.92,-9.6,3.84,7.26,"North channel"],[-1.92,-2.34,3.84,4.68,"Stone crossing"],[-1.92,2.34,3.84,7.26,"South channel"]]]],"visit-w383426707"],
  ["visit-w383426707","Athens · Civic Offices",[37.974826,23.722315],[37.97475,23.722347],.25,[["PT",[[-10.9,1.04,5.31,3.57,"West office"],[-5.59,-1.14,6.21,5.75,"Central office"],[.62,-1.14,10.15,5.75,"East office"],[3.17,-5.59,7.6,3.2,"Porch"],[-.66,-2.39,11.43,1.25,"Standards"]]]],"visit-q3082673"],
  ["visit-q3082673","Athens · Strategeion",[37.974734,23.721572],[37.97464975,23.721476],.25,[["PT",[[-8.76,-8.54,3.2,17.08,"Quarry edge"],[-5.56,-8.54,14.32,5.46,"North rooms"],[-5.56,-3.08,14.32,4.2,"Central passage"],[-5.56,1.12,6.92,7.42,"West chamber"],[1.36,1.12,7.4,7.42,"East chamber"]]]],"visit-w145662907"],
  ["visit-w145662907","Athens · Hellenistic Arsenal",[37.975907,23.721508],[37.9757877,23.7217077],.25,[["PT",[[-22.2,-8.81,3.3,17.62,"West threshold"],[-18.9,-8.81,41.1,6.28,"North aisle"],[-18.9,-2.53,41.1,5.06,"Central aisle"],[-18.9,2.53,41.1,4.04,"South aisle"],[-18.9,6.57,41.1,2.24,"South foundation trench"]]]],"visit-n8262155401"],
  ["visit-n8262155401","Athens · Painted Stoa",[37.9765095,23.7224005],[37.9764233,23.7226625],.25,[["PT",[[-21.2,-5.79,4.2,11.58,"West steps"],[-17,-5.79,13,11.58,"Ionic colonnade"],[-4,-5.79,13,11.58,"Byzantine workshop"],[9,-5.79,12.2,11.58,"East trench"]]]],"visit-w145662887"],
  ["visit-w145662887","Athens · Royal Stoa",[37.9760838,23.722447],[37.976119,23.722337],.25,[["PT",[[-3.785,-8.86,1.76,17.72,"Poros bench"],[-2.025,-8.86,4.935,17.72,"Stoa Basileios"],[2.91,-8.86,1.8,17.72,"East steps"]]]],"visit-w145662901"],
  ["visit-w145662901","Athens · Southwest Temple",[37.9748402,23.722477],[37.97484595,23.72265165],.25,[["PT",[[-10.25,-5.64,4.2,11.28,"Pronaos"],[-6.05,-5.24,16.3,8.64,"Cella"],[-6.05,3.4,16.3,1.84,"South foundation"]]]],"visit-w145662905"],
  ["visit-w145662905", "Athens · South Stoa II", [37.9742855, 23.7231736], [37.9741732, 23.7231787], 0.11, [["PT", [[-45.6, -4.33, 90.7, 1.38, "North steps"], [-45.6, -2.95, 34.6, 7.23, "West colonnade"], [-11, -2.95, 22, 3.96, "Central walk"], [-11, 1.01, 22, 3.27, "Fountain recess"], [11, -2.95, 34.1, 7.23, "East colonnade"]]]], "visit-w145662891"],
  ["visit-w383426704","Athens · Southwest Fountain House",[37.974356,23.722135],[37.97423,23.722145],.19,[["PT",[[2.74,-10.25,4.89,3.11,"North return"],[-7.7,-7.14,10.44,11.94,"Porch"],[2.74,-7.14,4.89,11.94,"East basin"],[-7.7,4.8,15.33,5.85,"South basin"]]]],"visit-w145662891"],
  ["visit-w145662891", "Athens · Aiakeion", [37.9744593, 23.722489], [37.97425266, 23.722505], 0.13, [["PT", [[-6.05, -16.1, 12.1, 2.4, "North steps"], [-16.3, -16.1, 10.25, 2.4, "West landing"], [6.05, -16.1, 10.25, 2.4, "East landing"], [-16.3, 5.45, 5.9, 3.25, "West store"], [-16.3, 8.7, 5.9, 4.2, "South store"], [-16.3, -13.7, 5.9, 19.15, "West service passage"], [-6.5, -6.5, 13, 13, "Central court"], [-10.4, -13.7, 26.7, 7.2, "North wing"], [-10.4, -6.5, 3.9, 13, "West wing"], [6.5, -6.5, 9.8, 13, "East wing"], [-10.4, 6.5, 26.7, 9.6, "South wing"], [-16.3, 12.9, 5.9, 3.2, "Rear walk"]]]], "visit-n5561125521"],
  ["visit-n5561125521","Athens · Agora Water Clock",[37.9744914,23.7224467],[37.9744195,23.7224523],.28,[["PT",[[-2.675,-1.95,5.35,1.11001,"Drain apron"],[-2.675,-.84,1.835,2.79,"West stair"],[-.84,-.84,1.68001,2.79,"Clock tank"],[.84,-.84,1.835,2.79,"East ledge"]]]],"visit-n5561092521"],
  ["visit-n5561092521","Athens · Late Roman Water Mill",[37.9745086,23.7240756],[37.9744358,23.7241202],.2,[["PT",[[-4.2,-4.8,6.55,1.45,"North threshold"],[-4.2,-3.35,2.45,8.15,"Wheel race"],[-1.75,-3.35,4.1,5.35001,"Mill chamber"],[-1.75,2,4.1,2.8,"South work bay"]]]],"visit-n5561054422"],
  ["visit-n5561054422","Athens · Bema of the Agora",[37.974956,23.723974],[37.9750459,23.7239713],.18,[["PT",[[-2.8,-4.2,5.6,1.14,"North stair"],[-2.8,-3.06,5.6,6.12,"Speaker’s platform"],[-2.8,3.06,5.6,1.14,"South stair"]]]],"visit-n5561054421"],
  ["visit-n5561054421","Athens · Monopteros",[37.9754056,23.7238906],[37.9754954,23.7238906],.21,[["PT",[[-4.05,-4.05,2,8.1,"Limestone foundation"],[-2.05,-4.05,6.1,8.1,"Circular court"]]]],"visit-q2891038"],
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
  ["visit-n1038393170", "Delhi · Jamali Kamali Tomb", [28.5197627, 77.1871547], [28.5198643, 77.1871761], -0.09, [["Mausoleum", [[-4.37, -4.37, 8.74, 8.74, "Threshold"], [-3.65, -3.65, 7.3, 7.3, "Tomb chamber"]]]], "visit-w601731295"],
  ["visit-n6153087587", "Delhi · Ahinsa Sthal", [28.5207681, 77.190252], [28.5205885, 77.1902316], -0.14, [["Hill entrance", [[-9, -5.8, 4.5, 5.8, "Water room"], [-4.5, -5.8, 4.5, 5.8, "Store"], [0, -5.8, 4.5, 5.8, "Staff room"], [4.5, -5.8, 4.5, 5.8, "Shoe room"], [9, 0.4, 8, 3.2, "Wall stair"]]], ["Mahavira terrace", [[-9, -5.8, 3.6, 11.6, "Flag terrace"], [-5.4, -5.8, 10.8, 4.1, "West walk"], [-5.4, -1.7, 10.8, 4.05, "Lion platform"], [-5.4, 2.35, 10.8, 3.45, "Marble court"], [5.4, -5.8, 3.6, 11.6, "Viewpoint"]]]], "visit-w632857882"],
  ["visit-w632857882", "Delhi · Azim Khan’s Tomb", [28.5219748, 77.1905288], [28.5217775, 77.1905415], -0.03, [["Tomb", [[-1.16, -7, 2.32, 2.5, "South threshold"], [-1.16, 4.5, 2.32, 2.5, "North threshold"], [-7.24, -6.47, 5.54, 5.3, "South stair"], [-7.24, 1.17, 5.54, 5.3, "North stair"], [-7.7, -1.17, 3.18, 2.34, "East passage"], [4.52, -0.85, 1.17, 1.7, "West niche"], [-4.52, -4.5, 9.04, 9, "Tomb chamber"]]], ["Roof", [[-7.66, -6.94, 15.32, 13.88, "Parapet walk"], [-1.7, -6.52, 3.4, 1.7, "South landing"], [-1.7, 4.82, 3.4, 1.7, "North landing"]]]], "visit-w89583599"],
  ["visit-w1425219683", "Delhi · Jharokha Tombs", [28.518534, 77.185471], [28.518662, 77.1854531], -0.13, [["Tomb enclosure", [[-12.25, -9.4, 24.5, 3.7, "North court"], [12.25, -9.4, 2.25, 13.1, "East walk"], [-14.5, -9.4, 2.25, 13.1, "West walk"], [-14.5, 3.7, 29, 3.3, "Stone court"], [-2.85, -5.78, 5.7, 9.48, "Passage"], [0, -9.1, 2.73, 3.32, "Service store"], [-2.73, -9.1, 2.73, 3.32, "Keeper’s room"], [-8.8, -7.25, 2.5, 1.55, "North steps"], [-2.85, -2.25, 1.55, 2.5, "East steps"], [-8.8, 3.7, 2.5, 1.55, "South steps"], [2.85, -5.7, 9.4, 9.4, "Eastern tomb"], [-12.25, -5.7, 9.4, 9.4, "Jharokha chamber"]]]], "visit-n10873417105"],
  ["visit-n10873417105", "Delhi · Mehrauli Horse Stable", [28.5186243, 77.1863], [28.5187402, 77.1863], -0.13, [["Stable arcade", [[-18.4, -3.6, 2.2, 7.2, "Roof stair"], [12.6, -3.6, 3.6, 7.2, "End chamber"], [9.0, -3.6, 3.6, 7.2, "Fodder store"], [5.4, -3.6, 3.6, 7.2, "Water bay"], [1.8, -3.6, 3.6, 7.2, "East stalls"], [-1.8, -3.6, 3.6, 7.2, "Central passage"], [-5.4, -3.6, 3.6, 7.2, "West stalls"], [-9.0, -3.6, 3.6, 7.2, "Tack bay"], [-12.6, -3.6, 3.6, 7.2, "Groom’s room"], [-16.2, -3.6, 3.6, 7.2, "Keeper’s bay"]]], ["Terrace", [[0, -3.6, 16.2, 7.2, "East terrace"], [-16.2, -3.6, 16.2, 7.2, "West terrace"], [-18.4, -3.6, 2.2, 1.78, "Stair landing"]]]], "visit-w89583605"],
  ["visit-w89583605", "Delhi · Balban Settlement", [28.5194353, 77.1880163], [28.5191478, 77.1880163], -0.13, [["Courtyard houses", [[3, 12, 10, 6, "Sleeping room"], [13, 9, 10, 9, "Workshop"], [13, 2, 10, 7, "Store"], [3, 2, 10, 10, "Stone court"], [-13, 15, 10, 6, "Workroom"], [-28, 9, 15, 12, "Private chamber"], [-28, 2, 15, 7, "Water room"], [-13, 2, 10, 13, "Well court"], [3, -21, 10, 6, "Staff room"], [13, -21, 13, 12, "Inner chamber"], [13, -9, 13, 7, "Reception room"], [3, -15, 10, 13, "Arched court"], [-13, -18, 10, 6, "Family room"], [-25, -18, 12, 9, "Grain store"], [-25, -9, 12, 7, "Kitchen"], [-13, -12, 10, 10, "Hearth court"], [3, -2, 25, 4, "East lane"], [-28, -2, 25, 4, "West lane"], [-3, -21, 6, 42, "Gate lane"]]]], "visit-w89583599"],
  ["visit-w183558047","San Gimignano · Zaffiro Bianco",[43.4666384404,11.0441750470],[43.466522,11.044242],-0.17,[["PT",[[-2.5,-5,5,5,"Ingresso"],[-12.3,-5,9.8,5,"Ingresso di servizio"],[2.5,-5,9.8,5,"Saletta"],[-12.3,-9.52,6.2,4.52,"Lavanderia"],[-6.1,-9.52,8.6,4.52,"Androne"],[2.5,-8.4,9.8,3.4,"Scala"],[2.5,-10.85,9.8,2.45,"Disimpegno"],[-12.3,-15.27,3.1,5.75,"Stireria"],[-9.2,-15.27,3.88,5.75,"Guardaroba"],[-5.32,-15.27,3.18,3.43,"Locale tecnico"],[-5.32,-11.84,3.18,2.32,"Bagno"],[-2.14,-14.92,4.64,5.4,"Magazzino"],[2.5,-14.92,9.8,4.07,"Cantina"]]],["1",[[-2.5,-5,5,5,"Atrio"],[-12.3,-5,9.8,5,"Studio"],[2.5,-5,9.8,5,"Alloggio privato"],[-12.3,-9.52,6.2,4.52,"Stanza del custode"],[-6.1,-9.52,8.6,4.52,"Corridoio"],[2.5,-8.4,9.8,3.4,"Pianerottolo"],[2.5,-10.85,9.8,2.45,"Passaggio"],[-12.3,-15.27,3.1,5.75,"Cucina di Zaffiro Bianco"],[-9.2,-15.27,3.88,5.75,"Soggiorno"],[-5.32,-15.27,3.18,3.43,"Camera matrimoniale"],[-5.32,-11.84,3.18,2.32,"Bagno"],[-2.14,-14.92,4.64,5.4,"Ripostiglio"],[2.5,-14.92,9.8,4.07,"Camera privata"]]]],"visit-w182516425"],
  ["visit-w182516425","San Gimignano · Dulcisinfundo",[43.46702893,11.04442091],[43.4671123,11.04437485],-0.17,[["PT",[[-2.5,-5,5,5,"Ingresso"],[-10.3,-5,7.8,4.1,"Sala del vino"],[2.5,-5,9.6,4,"Sala degli archi"],[-10.65,-11,8.15,6,"Tavolo nella nicchia"],[-2.5,-11,5,6,"Sala dello zafferano"],[2.5,-8.4,10,3.4,"Scala"],[2.5,-11,10,2.6,"Guardaroba"],[-10.5,-14.6,8,3.6,"Cucina"],[-2.5,-14.6,10,3.6,"Preparazione"],[-6.8,-20,6.8,5.4,"Dispensa"],[0,-20,4.7,5.4,"Servizi"],[-8.4,-25,5.8,5,"Cantina"],[-8.4,-28,3.8,3,"Spogliatoio"]]],["1",[[-2.5,-5,5,5,"Salotto"],[-10.3,-5,7.8,4.1,"Camera privata"],[2.5,-5,9.6,4,"Sala da pranzo"],[-10.65,-11,8.15,6,"Camera doppia"],[-2.5,-11,5,6,"Galleria"],[2.5,-8.4,10,3.4,"Pianerottolo"],[2.5,-11,10,2.6,"Bagno"],[-10.5,-14.6,8,3.6,"Lavanderia"],[-2.5,-14.6,10,3.6,"Cucina privata"],[-6.8,-20,6.8,5.4,"Studio"],[0,-20,4.7,5.4,"Guardaroba"],[-8.4,-25,5.8,5,"Archivio"],[-8.4,-28,3.8,3,"Ripostiglio"]]]],"visit-w182521914"],
  ["visit-w182521914","San Gimignano · Casa di Santa Fina",[43.46714659,11.04516041],[43.4670587,11.04521085],-0.17,[["PT",[[-1.65,-5.56,3.55,5.56,"Casa di Santa Fina"],[-6,-5.46,4.35,4.83,"Focolare"],[-11.46,-5.54,5.46,4.22,"Cucina"],[-11.57,-10.84,5.26,5.3,"Dispensa"],[1.9,-3.35,7.22,3.35,"Sala delle viole"],[1.9,-6.77,9.73,3.42,"Scala"],[9.12,-3.35,3.11,1.56,"Passaggio"],[11.63,-8.83,4.84,7.1,"Laboratorio"],[13.57,-1.73,4.84,6.74,"Corridoio"],[15.33,5.01,4.82,5.61,"Stanza del custode"],[11.33,11.5,5.71,5.04,"Ingresso privato"],[17.04,10.62,5.44,4.55,"Archivio"],[22.48,12.24,2.11,1.73,"Servizi"]]],["1",[[-1.65,-5.56,3.55,5.56,"Stanza di Fina"],[-6,-5.46,4.35,4.83,"Camera privata"],[-11.46,-5.54,5.46,4.22,"Cucina privata"],[-11.57,-10.84,5.26,5.3,"Bagno"],[1.9,-3.35,7.22,3.35,"Sala della casa"],[1.9,-6.77,9.73,3.42,"Pianerottolo"],[9.12,-3.35,3.11,1.56,"Andito"],[11.63,-8.83,4.84,7.1,"Studio"],[13.57,-1.73,4.84,6.74,"Galleria"],[15.33,5.01,4.82,5.61,"Camera"],[11.33,11.5,5.71,5.04,"Salotto"],[17.04,10.62,5.44,4.55,"Camera doppia"],[22.48,12.24,2.11,1.73,"Ripostiglio"]]]],"visit-w182516432"],
  ["visit-w182516432","San Gimignano · San Lorenzo in Ponte",[43.46762516,11.04512325],[43.46752834,11.04518996],-0.16,[["PT",[[-3.21,-13.93,6.56,13.93,"Navata"],[-3.21,-19.65,6.56,5.72,"Presbiterio"],[-7.1,-14,3.89,14,"Oratorio"],[3.35,-4.6,9.9,5.32,"Accoglienza"],[3.35,-9.35,9.9,4.75,"Scala"],[3.35,-14.65,9.67,5.3,"Archivio"],[3.35,-20.76,9.67,6.11,"Sagrestia"],[13.02,-21.47,5.38,8.26,"Deposito"],[13.25,-7.49,6.34,8.53,"Ufficio"],[19.59,-0.75,12.43,3.02,"Andito"],[32.02,-0.75,5.99,4.49,"Ingresso privato"],[32.02,-7.74,6.96,6.99,"Laboratorio"],[32.48,-11.95,5.39,4.21,"Servizi"]]],["1",[[3.35,-4.6,9.9,5.32,"Salotto"],[3.35,-9.35,9.9,4.75,"Pianerottolo"],[3.35,-14.65,9.67,5.3,"Biblioteca"],[3.35,-20.76,9.67,6.11,"Camera"],[13.02,-21.47,5.38,8.26,"Bagno privato"],[13.25,-7.49,6.34,8.53,"Studio"],[19.59,-0.75,12.43,3.02,"Corridoio"],[32.02,-0.75,5.99,4.49,"Sala da pranzo"],[32.02,-7.74,6.96,6.99,"Cucina"],[32.48,-11.95,5.39,4.21,"Lavanderia"]]]],"visit-w165386233"],
  ["visit-w165386233","San Gimignano · Galleria Continua",[43.46751113,11.04442503],[43.4676227,11.04442707],-0.18,[["PT",[[-16.8,-9.3,10.6,9,"Museo di Criminologia Medievale"],[-6.2,-6.45,12.4,6.45,"Sala degli archi"],[-6.2,-13.1,12.4,6.65,"Scala ovest"],[6.2,-6.45,9,6.45,"Osteria del Carcere"],[6.2,-13.1,9,6.65,"Cucina"],[6.2,-20.8,6.3,7.7,"Dispensa"],[12.5,-22.8,4.6,9.7,"Spogliatoio"],[15.2,-8.4,11.3,7.1,"Galleria Continua"],[15.2,-13.1,11.3,4.7,"Biglietteria"],[17.1,-16.62,9.4,3.52,"Servizi"],[26.5,-10.9,9.4,8.1,"Sala delle mensole"],[26.5,-17.7,6.8,6.8,"Sala fotografica"],[35.9,-10.9,10.8,4.8,"Passaggio"],[46.7,-11.9,7.54,3.06,"Foyer"],[46.7,-25,9.7,13.1,"Sala del cinema"],[56.4,-25,15,13.1,"Platea"],[71.4,-25,7.7,8.3,"Palco"],[46.7,-28,9.7,3,"Retropalco"],[56.4,-30.8,16.2,5.8,"Scala est"],[60,-36,10,5.2,"Camerino"],[67.8,-44.5,6.85,8.5,"Deposito"],[63,-47.1,10.2,2.6,"Bagno"],[40.6,-32.9,3,3.9,"Officina"],[42.6,-29,2,9,"Corridoio di servizio"]]],["1",[[-16.8,-9.3,10.6,9,"Sala storica"],[-6.2,-6.45,12.4,6.45,"Biblioteca"],[-6.2,-13.1,12.4,6.65,"Pianerottolo"],[6.2,-6.45,9,6.45,"Sala privata"],[6.2,-13.1,9,6.65,"Cucina privata"],[6.2,-20.8,6.3,7.7,"Bagno"],[12.5,-22.8,4.6,9.7,"Camera doppia"],[15.2,-8.4,11.3,7.1,"Galleria dei disegni"],[15.2,-13.1,11.3,4.7,"Studio di restauro"],[17.1,-16.62,9.4,3.52,"Magazzino"],[26.5,-10.9,9.4,8.1,"Loggia"],[26.5,-17.7,6.8,6.8,"Laboratorio"],[35.9,-10.9,10.8,4.8,"Corridoio"],[46.7,-11.9,7.54,3.06,"Ingresso al ballatoio"],[46.7,-25,9.7,13.1,"Ballatoio ovest"],[56.4,-25,15,2.9,"Ballatoio nord"],[71.4,-25,7.7,8.3,"Cabina tecnica"],[46.7,-28,9.7,3,"Passaggio tecnico"],[56.4,-30.8,16.2,5.8,"Scala est"],[60,-36,10,5.2,"Studio luci"],[67.8,-44.5,6.85,8.5,"Ufficio tecnico"],[63,-47.1,10.2,2.6,"Servizi est"],[40.6,-32.9,3,3.9,"Ripostiglio"],[42.6,-29,2,9,"Galleria di servizio"],[56.4,-14.9,9,2.9,"Ballatoio sud"]]],["2",[[-16.8,-9.3,10.6,9,"Archivio"],[-6.2,-6.45,12.4,6.45,"Studio"],[-6.2,-13.1,12.4,6.65,"Scala ovest"],[6.2,-6.45,9,6.45,"Salotto"],[6.2,-13.1,9,6.65,"Cucina"],[6.2,-20.8,6.3,7.7,"Camera"],[12.5,-22.8,4.6,9.7,"Bagno privato"],[15.2,-8.4,11.3,7.1,"Atelier"],[15.2,-13.1,11.3,4.7,"Ufficio"],[17.1,-16.62,9.4,3.52,"Guardaroba"],[26.5,-10.9,9.4,8.1,"Sala lettura"],[26.5,-17.7,6.8,6.8,"Studio privato"],[35.9,-10.9,10.8,4.8,"Andito"],[46.7,-11.9,7.54,3.06,"Studio est"],[46.7,-25,9.7,13.1,"Archivio fotografico"],[56.4,-25,15,13.1,"Laboratorio scenico"],[71.4,-25,7.7,8.3,"Sala prove"],[46.7,-28,9.7,3,"Lavaggio"],[56.4,-30.8,16.2,5.8,"Scala est"],[60,-36,10,5.2,"Camera ospiti"],[67.8,-44.5,6.85,8.5,"Camera privata"],[63,-47.1,10.2,2.6,"Bagno est"],[40.6,-32.9,3,3.9,"Guardaroba est"],[42.6,-29,2,9,"Passaggio laterale"]]]],"visit-w182553601"],
  ["visit-w182553601","San Gimignano · Caffè Torre Guelfa",[43.46741309,11.04410906],[43.46733228,11.04420033],-0.18,[["PT",[[-3,-5.9,6.05,5.9,"Caffè Torre Guelfa"],[-8.22,-5.9,5.22,5.91,"Sala del pozzo"],[-11.55,-5.9,3.33,3.91,"Cucina"],[-15.92,-11.88,9.45,5.98,"Scala nord"],[-20.18,-13.91,4.26,5.94,"Lavaggio"],[-23.11,-14.87,2.93,4.67,"Dispensa"],[-20.89,-17.26,4.05,3.35,"Cantina"],[-15.92,-13.91,4.02,2.03,"Servizi"],[-11.9,-14.79,6.82,2.91,"Spogliatoio"],[-1.45,-11.94,5.32,6.04,"Galleria"],[-0.34,-16.07,5.26,4.13,"Mostra delle ceramiche"],[4.92,-17.42,8.68,4.92,"Andito"],[13.6,-18.18,7.74,5.68,"Ingresso interno"],[12.99,-12.5,7.16,5.1,"Studio"],[12.35,-7.4,6.01,5.4,"Portineria"],[11.63,-2,6.02,3.71,"Ingresso privato"],[20.15,-10.9,3.35,1.89,"Archivio"],[21.34,-20.82,5.54,4.23,"Officina"],[26.88,-20.82,4.4,5.21,"Magazzino"],[14.78,-23.73,6.56,5.55,"Disimpegno"],[21.34,-23.73,5.54,2.91,"Guardaroba"],[14.78,-28.22,12.1,4.49,"Scala sud"],[14.78,-34.36,6.55,6.14,"Sala riunioni"],[21.33,-34.36,7.28,6.14,"Ufficio"],[16.13,-38.04,8.89,3.68,"Stanza del custode"],[16.98,-40.61,3.94,2.57,"Bagno"]]],["1",[[-3,-5.9,6.05,5.9,"Salotto"],[-8.22,-5.9,5.22,5.91,"Sala da pranzo"],[-11.55,-5.9,3.33,3.91,"Cucina"],[-15.92,-11.88,9.45,5.98,"Scala nord"],[-20.18,-13.91,4.26,5.94,"Stanza da lavoro"],[-23.11,-14.87,2.93,4.67,"Guardaroba"],[-20.89,-17.26,4.05,3.35,"Bagno"],[-15.92,-13.91,4.02,2.03,"Bagno nord"],[-11.9,-14.79,6.82,2.91,"Camera doppia"],[-1.45,-11.94,5.32,6.04,"Corridoio"],[-0.34,-16.07,5.26,4.13,"Atelier"],[4.92,-17.42,8.68,4.92,"Passaggio"],[13.6,-18.18,7.74,5.68,"Sala comune"],[12.99,-12.5,7.16,5.1,"Camera"],[12.35,-7.4,6.01,5.4,"Soggiorno"],[11.63,-2,6.02,3.71,"Studio"],[20.15,-10.9,3.35,1.89,"Bagno"],[21.34,-20.82,5.54,4.23,"Laboratorio"],[26.88,-20.82,4.4,5.21,"Ripostiglio"],[14.78,-23.73,6.56,5.55,"Ingresso sud"],[21.34,-23.73,5.54,2.91,"Lavanderia"],[14.78,-28.22,12.1,4.49,"Scala sud"],[14.78,-34.36,6.55,6.14,"Cucina sud"],[21.33,-34.36,7.28,6.14,"Studio sud"],[16.13,-38.04,8.89,3.68,"Camera privata"],[16.98,-40.61,3.94,2.57,"Bagno privato"]]],["2",[[-3,-5.9,6.05,5.9,"Studio"],[-8.22,-5.9,5.22,5.91,"Camera"],[-11.55,-5.9,3.33,3.91,"Bagno privato"],[-15.92,-11.88,9.45,5.98,"Scala nord"],[-20.18,-13.91,4.26,5.94,"Cucina"],[-23.11,-14.87,2.93,4.67,"Ripostiglio"],[-20.89,-17.26,4.05,3.35,"Studio nord"],[-15.92,-13.91,4.02,2.03,"Lavanderia"],[-11.9,-14.79,6.82,2.91,"Camera nord"],[-1.45,-11.94,5.32,6.04,"Galleria"],[-0.34,-16.07,5.26,4.13,"Sala delle ceramiche"],[4.92,-17.42,8.68,4.92,"Passaggio"],[13.6,-18.18,7.74,5.68,"Sala lettura"],[12.99,-12.5,7.16,5.1,"Cucina privata"],[12.35,-7.4,6.01,5.4,"Soggiorno"],[11.63,-2,6.02,3.71,"Camera matrimoniale"],[20.15,-10.9,3.35,1.89,"Guardaroba"],[21.34,-20.82,5.54,4.23,"Atelier"],[26.88,-20.82,4.4,5.21,"Stanza degli ospiti"],[14.78,-23.73,6.56,5.55,"Salone sud"],[21.34,-23.73,5.54,2.91,"Bagno"],[14.78,-28.22,12.1,4.49,"Scala sud"],[14.78,-34.36,6.55,6.14,"Camera sud"],[21.33,-34.36,7.28,6.14,"Biblioteca"],[16.13,-38.04,8.89,3.68,"Sala di musica"],[16.98,-40.61,3.94,2.57,"Servizi"]]]],"visit-w182516427"],
  ["visit-w182516427","San Gimignano · Mirone Alabastri",[43.4670563,11.04319222],[43.46697448,11.04326521],-0.17,[["PT",[[-2.3,-4,5.04,4,"Mirone Alabastri"],[-5.83,-4,3.53,4,"Galleria dei minerali"],[-12.58,-4,6.75,4,"Ingresso privato"],[-12.58,-8.27,11.42,4.27,"Scala"],[-13.91,-12.84,9.22,4.57,"Laboratorio"],[-9.98,-15.86,2.49,3.02,"Ripostiglio"],[-16.2,-9.56,3.62,5.94,"Ufficio"],[-17.36,-13.1,3.45,3.54,"Bagno"],[-18.84,-16.48,2.4,3.38,"Andito"],[-22.04,-16.48,3.2,4.96,"Archivio"],[-25,-18.16,2.96,5.98,"Magazzino"],[-22.04,-22.74,6.24,6.26,"Deposito"],[-20.14,-24.47,3.15,1.73,"Servizi"],[-27.43,-19.19,2.43,3.55,"Cantina"]]],["1",[[-2.3,-4,5.04,4,"Salotto"],[-5.83,-4,3.53,4,"Biblioteca"],[-12.58,-4,6.75,4,"Soggiorno"],[-12.58,-8.27,11.42,4.27,"Pianerottolo"],[-13.91,-12.84,9.22,4.57,"Cucina"],[-9.98,-15.86,2.49,3.02,"Dispensa"],[-16.2,-9.56,3.62,5.94,"Camera"],[-17.36,-13.1,3.45,3.54,"Bagno"],[-18.84,-16.48,2.4,3.38,"Andito"],[-22.04,-16.48,3.2,4.96,"Studio privato"],[-25,-18.16,2.96,5.98,"Atelier"],[-22.04,-22.74,6.24,6.26,"Camera ospiti"],[-20.14,-24.47,3.15,1.73,"Bagno privato"],[-27.43,-19.19,2.43,3.55,"Guardaroba"]]],["2",[[-2.3,-4,5.04,4,"Studio"],[-5.83,-4,3.53,4,"Camera singola"],[-12.58,-4,6.75,4,"Salone"],[-12.58,-8.27,11.42,4.27,"Scala"],[-13.91,-12.84,9.22,4.57,"Camera doppia"],[-9.98,-15.86,2.49,3.02,"Bagno"],[-16.2,-9.56,3.62,5.94,"Guardaroba"],[-17.36,-13.1,3.45,3.54,"Lavanderia"],[-18.84,-16.48,2.4,3.38,"Passaggio"],[-22.04,-16.48,3.2,4.96,"Cucina"],[-25,-18.16,2.96,5.98,"Sala da pranzo"],[-22.04,-22.74,6.24,6.26,"Camera privata"],[-20.14,-24.47,3.15,1.73,"Servizi"],[-27.43,-19.19,2.43,3.55,"Dispensa"]]]],"visit-w182503880"],
  ["visit-w182503880","San Gimignano · Gelateria Dondoli",[43.46730513,11.04341635],[43.4673248,11.04327029],-0.17,[["PT",[[-11.46,-6.3,7.36,6.3,"Intesa Sanpaolo"],[-4.1,-6.3,7.24,6.3,"Gelateria Dondoli"],[3.14,-6.3,6.04,6.3,"Farmacia comunale"],[9.18,-6.3,5.49,5.46,"Dispensario"],[-11.46,-10.24,11.46,3.94,"Scala"],[-10.55,-15.62,5.12,5.38,"Ufficio"],[-5.43,-15.62,5.43,5.38,"Spogliatoio"],[0,-10.24,6.8,3.94,"Laboratorio"],[0,-15.4,3.35,5.16,"Dispensa"],[3.35,-15.4,3.45,5.16,"Servizi"],[6.8,-11.86,6.69,5.56,"Magazzino"],[6.8,-15.33,6.69,3.47,"Ufficio di turno"]]],["1",[[-11.46,-6.3,7.36,6.3,"Soggiorno sud"],[-4.1,-6.3,7.24,6.3,"Sala da pranzo"],[3.14,-6.3,6.04,6.3,"Ingresso"],[9.18,-6.3,5.49,5.46,"Camera"],[-11.46,-10.24,11.46,3.94,"Pianerottolo"],[-10.55,-15.62,5.12,5.38,"Bagno privato"],[-5.43,-15.62,5.43,5.38,"Camera doppia"],[0,-10.24,6.8,3.94,"Cucina"],[0,-15.4,3.35,5.16,"Lavanderia"],[3.35,-15.4,3.45,5.16,"Bagno"],[6.8,-11.86,6.69,5.56,"Studio"],[6.8,-15.33,6.69,3.47,"Guardaroba"]]],["2",[[-11.46,-6.3,7.36,6.3,"Camera sud"],[-4.1,-6.3,7.24,6.3,"Soggiorno"],[3.14,-6.3,6.04,6.3,"Studio"],[9.18,-6.3,5.49,5.46,"Guardaroba"],[-11.46,-10.24,11.46,3.94,"Scala"],[-10.55,-15.62,5.12,5.38,"Lavanderia"],[-5.43,-15.62,5.43,5.38,"Camera privata"],[0,-10.24,6.8,3.94,"Cucina"],[0,-15.4,3.35,5.16,"Bagno"],[3.35,-15.4,3.45,5.16,"Ripostiglio"],[6.8,-11.86,6.69,5.56,"Biblioteca"],[6.8,-15.33,6.69,3.47,"Camera ospiti"]]]],"visit-w182516922"],
  ["visit-w182516922","San Gimignano · San Gimignano 1300",[43.46724923,11.04267285],[43.467352,11.04269996],-0.16,[["PT",[[-13.6,-4.25,3.54,4.25,"Laboratorio"],[-13.6,-8,3.54,3.75,"Deposito"],[-10.06,-8,7.84,8,"San Gimignano in miniatura"],[-2.22,-4.47,4.54,4.47,"San Gimignano 1300"],[2.32,-4.47,4.44,4.47,"Dentro la torre"],[-2.22,-8,8.98,3.53,"Scala"]]],["1",[[-13.6,-4.25,3.54,4.25,"Camera privata"],[-13.6,-8,3.54,3.75,"Guardaroba"],[-10.06,-8,7.84,8,"Atelier delle torri"],[-2.22,-4.47,4.54,4.47,"Galleria"],[2.32,-4.47,4.44,4.47,"Studio"],[-2.22,-8,8.98,3.53,"Pianerottolo"]]]],"visit-w182503882"],
  ["visit-w182503882","San Gimignano · Palazzo dei Cugnanesi",[43.46709221,11.04282153],[43.46719057,11.04286547],-0.17,[["PT",[[-4.12,-5.9,5.7,5.9,"La Biscondola"],[1.58,-5.9,6.5,5.9,"Osteria San Giovanni"],[8.08,-5.9,7.12,5.9,"Bazar dei Sapori"],[1.58,-9.28,10.1,3.38,"Scala"],[11.68,-9.28,3.52,3.38,"Retro bottega"],[1.58,-13.15,6.7,3.87,"Cucina"],[1.58,-18,2.68,4.85,"Servizi"],[8.28,-13.15,7.44,3.87,"Passaggio"],[8.28,-18.38,7.44,5.23,"Dispensa"],[15.72,-13.15,9.88,3.97,"Androne"],[15.72,-18.66,6,5.51,"Studio"],[21.72,-18.66,3.88,5.51,"Spogliatoio"],[25.6,-18.98,3,8.35,"Magazzino"],[28.6,-19.17,3.1,5.39,"Ripostiglio"],[31.7,-19.24,2.55,2.79,"Deposito"]]],["1",[[-4.12,-5.9,5.7,5.9,"Camera"],[1.58,-5.9,6.5,5.9,"Salone"],[8.08,-5.9,7.12,5.9,"Biblioteca"],[1.58,-9.28,10.1,3.38,"Scala"],[11.68,-9.28,3.52,3.38,"Guardaroba"],[1.58,-13.15,6.7,3.87,"Cucina privata"],[1.58,-18,2.68,4.85,"Bagno"],[8.28,-13.15,7.44,3.87,"Corridoio"],[8.28,-18.38,7.44,5.23,"Camera doppia"],[15.72,-13.15,9.88,3.97,"Studio"],[15.72,-18.66,6,5.51,"Camera degli ospiti"],[21.72,-18.66,3.88,5.51,"Bagno privato"],[25.6,-18.98,3,8.35,"Archivio"],[28.6,-19.17,3.1,5.39,"Guardaroba est"],[31.7,-19.24,2.55,2.79,"Loggia"]]]],"visit-w182554923"],
  ["visit-w182554923","San Gimignano · I Quattro Gatti e Da I’ Mariani",[43.46699537,11.04265417],[43.46689125,11.04264785],-0.175,[["PT",[[-5.6,-4.55,11.2,4.55,"I Quattro Gatti"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.89,11.2,3.93,"Sala del granaio"],[-9,-14.46,3.4,13.68,"Sala degli archi"],[-19.9,-6,10.9,3.45,"Cantina"],[-16,-14.5,7,8.5,"Terrazza"],[5.6,-6,5.9,6,"Enoteca"],[5.6,-12.4,5.9,6.4,"Cucina"],[5.6,-16.1,5.9,3.7,"Spogliatoio"],[11.5,-6,6,6,"Da I’ Mariani"],[11.5,-11,6,5,"Banco dei salumi"],[11.5,-16.1,6,5.1,"Dispensa"],[17.5,-5,8,5,"Ingresso privato"],[17.5,-9.2,8,4.2,"Scala di casa"],[17.5,-13.35,8,4.15,"Ufficio"],[25.5,-7,9.45,7,"Laboratorio"],[25.5,-13.14,4.65,6.14,"Lavaggio"],[30.15,-13.14,4.8,6.14,"Magazzino"],[30.88,-16.94,4.07,3.8,"Servizi"]]],["1",[[-5.6,-4.55,11.2,4.55,"Salotto"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.89,11.2,3.93,"Studio"],[-9,-14.46,3.4,13.68,"Galleria"],[-19.9,-6,10.9,3.45,"Camera"],[5.6,-6,5.9,6,"Sala da pranzo"],[5.6,-12.4,5.9,6.4,"Cucina"],[5.6,-16.1,5.9,3.7,"Bagno"],[11.5,-6,6,6,"Ingresso"],[11.5,-11,6,5,"Guardaroba"],[11.5,-16.1,6,5.1,"Lavanderia"],[17.5,-5,8,5,"Soggiorno"],[17.5,-9.2,8,4.2,"Scala di casa"],[17.5,-13.35,8,4.15,"Studio ovest"],[25.5,-7,9.45,7,"Camera doppia"],[25.5,-13.14,4.65,6.14,"Guardaroba ovest"],[30.15,-13.14,4.8,6.14,"Camera singola"],[30.88,-16.94,4.07,3.8,"Bagno privato"]]],["2",[[-5.6,-4.55,11.2,4.55,"Soggiorno"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.89,11.2,3.93,"Camera doppia"],[-9,-14.46,3.4,13.68,"Corridoio"],[-19.9,-6,10.9,3.45,"Studio"],[5.6,-6,5.9,6,"Camera"],[5.6,-12.4,5.9,6.4,"Lavanderia"],[5.6,-16.1,5.9,3.7,"Bagno"],[11.5,-6,6,6,"Salotto"],[11.5,-11,6,5,"Studio privato"],[11.5,-16.1,6,5.1,"Archivio"],[17.5,-5,8,5,"Soggiorno ovest"],[17.5,-9.2,8,4.2,"Scala di casa"],[17.5,-13.35,8,4.15,"Cucina"],[25.5,-7,9.45,7,"Camera ovest"],[25.5,-13.14,4.65,6.14,"Ripostiglio"],[30.15,-13.14,4.8,6.14,"Biblioteca"],[30.88,-16.94,4.07,3.8,"Bagno privato"]]]],"visit-w182517566"],
  ["visit-w182517566","San Gimignano · La Bettola del Grillo 2",[43.46702151,11.04175808],[43.46691606,11.04176037],-0.175,[["PT",[[-5.6,-4.55,11.2,4.55,"La Bettola del Grillo 2"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.94,11.2,3.98,"Passaggio"],[-17.98,-9.98,12.38,9.36,"Sala del Grillo"],[-31.03,-11.2,13.05,9.51,"Cucina"],[-31.03,-16.49,7.94,5.29,"Dispensa"],[-31.03,-19.48,3.88,2.99,"Cantina"],[-17.98,-16.35,12.38,6.37,"Lavaggio"],[-17.98,-22.21,4.13,5.86,"Spogliatoio"],[-7.63,-18.52,3.63,5.58,"Servizi"],[5.6,-12.94,12,12.94,"Sala delle volte"],[17.6,-13.2,6.02,12.33,"Galleria"],[23.62,-6.1,9,5.03,"Ingresso privato"],[23.62,-13.2,9,7.1,"Scala di casa"],[32.62,-12.52,8.79,8.53,"Studio"],[41.41,-11.41,8.25,4.99,"Magazzino"],[49.66,-11.41,6.11,3.15,"Ripostiglio"],[5.6,-19.84,13.51,6.9,"Corridoio"],[19.11,-19.84,14.92,6.64,"Ufficio"],[5.6,-29.2,10.4,9.36,"Sala riunioni"],[16,-29.2,8.61,9.36,"Archivio"],[24.61,-29.2,7.17,9.36,"Laboratorio"],[10.22,-35.33,10.56,6.13,"Disimpegno"],[13.12,-42.05,7.66,6.72,"Stanza del custode"],[9.56,-45.05,3.56,6.98,"Bagno"],[13.12,-46.85,6.86,4.8,"Loggia"],[-2.52,-13.98,5.65,1.04,"Soglia"],[-2.52,-23.85,5.65,9.87,"Terrazza"]]],["1",[[-5.6,-4.55,11.2,4.55,"Salotto"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.94,11.2,3.98,"Pianerottolo"],[-17.98,-9.98,12.38,9.36,"Sala da pranzo"],[-31.03,-11.2,13.05,9.51,"Cucina"],[-31.03,-16.49,7.94,5.29,"Lavanderia"],[-31.03,-19.48,3.88,2.99,"Ripostiglio"],[-17.98,-16.35,12.38,6.37,"Camera"],[-17.98,-22.21,4.13,5.86,"Bagno privato"],[-7.63,-18.52,3.63,5.58,"Servizi"],[5.6,-12.94,12,12.94,"Soggiorno"],[17.6,-13.2,6.02,12.33,"Corridoio"],[23.62,-6.1,9,5.03,"Ingresso"],[23.62,-13.2,9,7.1,"Scala di casa"],[32.62,-12.52,8.79,8.53,"Camera"],[41.41,-11.41,8.25,4.99,"Guardaroba"],[49.66,-11.41,6.11,3.15,"Bagno"],[5.6,-19.84,13.51,6.9,"Cucina"],[19.11,-19.84,14.92,6.64,"Sala da pranzo"],[5.6,-29.2,10.4,9.36,"Studio"],[16,-29.2,8.61,9.36,"Biblioteca"],[24.61,-29.2,7.17,9.36,"Atelier"],[10.22,-35.33,10.56,6.13,"Disimpegno"],[13.12,-42.05,7.66,6.72,"Camera doppia"],[9.56,-45.05,3.56,6.98,"Bagno privato sud"],[13.12,-46.85,6.86,4.8,"Loggia"]]],["2",[[-5.6,-4.55,11.2,4.55,"Soggiorno"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.94,11.2,3.98,"Disimpegno"],[-17.98,-9.98,12.38,9.36,"Camera doppia"],[-31.03,-11.2,13.05,9.51,"Camera"],[-31.03,-16.49,7.94,5.29,"Guardaroba"],[-31.03,-19.48,3.88,2.99,"Bagno"],[-17.98,-16.35,12.38,6.37,"Cucina"],[-17.98,-22.21,4.13,5.86,"Lavanderia"],[-7.63,-18.52,3.63,5.58,"Servizi"],[5.6,-12.94,12,12.94,"Sala"],[17.6,-13.2,6.02,12.33,"Corridoio"],[23.62,-6.1,9,5.03,"Pianerottolo"],[23.62,-13.2,9,7.1,"Scala di casa"],[32.62,-12.52,8.79,8.53,"Cucina privata"],[41.41,-11.41,8.25,4.99,"Dispensa"],[49.66,-11.41,6.11,3.15,"Bagno privato"],[5.6,-19.84,13.51,6.9,"Biblioteca"],[19.11,-19.84,14.92,6.64,"Soggiorno sud"],[5.6,-29.2,10.4,9.36,"Camera sud"],[16,-29.2,8.61,9.36,"Studio"],[24.61,-29.2,7.17,9.36,"Ripostiglio"],[10.22,-35.33,10.56,6.13,"Andito"],[13.12,-42.05,7.66,6.72,"Camera degli ospiti"],[9.56,-45.05,3.56,6.98,"Bagno ospiti"],[13.12,-46.85,6.86,4.8,"Belvedere"]]]],"visit-w182520517"],
  ["visit-w182520517","San Gimignano · Casa di Via Berignano",[43.46587958,11.04222299],[43.46587958,11.04208087],-0.18,[["PT",[[-4.08,-4.29,8.18,4.29,"Ingresso"],[-4.08,-8.22,8.18,3.93,"Scala"],[-5.8,-10.75,9.83,2.53,"Passaggio"],[-3.65,-15.53,5.12,4.78,"Cantina"],[-3.65,-22.47,4.9,6.94,"Dispensa"],[1.25,-22.47,4.05,6.37,"Lavanderia"],[5.3,-22.47,5.18,6.37,"Laboratorio"]]],["1",[[-4.08,-4.29,8.18,4.29,"Soggiorno"],[-4.08,-8.22,8.18,3.93,"Scala"],[-5.8,-10.75,9.83,2.53,"Disimpegno"],[-3.65,-15.53,5.12,4.78,"Cucina"],[-3.65,-22.47,4.9,6.94,"Camera"],[1.25,-22.47,4.05,6.37,"Bagno"],[5.3,-22.47,5.18,6.37,"Studio privato"]]]],"visit-w165386222"],
  ["visit-w165386222","San Gimignano · Il Feudo e Palazzo al Torrione",[43.46571968,11.04221395],[43.46571968,11.04207208],-0.17,[["PT",[[-5.6,-4.5,11.2,4.5,"Il Feudo"],[-5.6,-9.56,11.2,5.06,"Scala del Feudo"],[5.6,-9.64,5.9,5.14,"Cucina"],[5.6,-12.82,5.9,3.18,"Dispensa"],[3.78,-19.73,9.5,6.91,"Sala privata"],[-2.43,-19.73,6.21,7.28,"Cantina"],[-13.4,-10.1,7.8,5.6,"Corridoio"],[-27.7,-10.84,14.3,9.38,"Galleria"],[-18.65,-16.42,5.25,5.58,"Lavaggio"],[-34.31,-18.42,5.83,6.68,"Guardaroba"],[-34.31,-11.74,6.61,5.14,"Disimpegno"],[-45.52,-6.6,11.21,5.14,"Palazzo al Torrione"],[-45.52,-10.18,11.21,3.58,"Scala del Torrione"],[-57.49,-9.5,11.97,2.9,"Corridoio privato"],[-57.49,-13.37,4.88,3.87,"Lavanderia"],[-63.35,-16.94,10.74,3.57,"Deposito"],[-52.61,-14.22,7.09,4.72,"Sala colazioni"],[5.6,-4.5,5.6,4.5,"Sala nord"],[11.2,-4.5,1.67,4.5,"Bagno Sala nord"],[-13.4,-4.5,6.13,3.81,"Sala sud"],[-7.27,-4.5,1.67,3.81,"Bagno Sala sud"],[-34.31,-6.6,4.94,5.14,"Ufficio"],[-29.37,-6.6,1.67,5.14,"Bagno Ufficio"],[-51.52,-6.6,4.33,5.14,"Cucina sud"],[-47.19,-6.6,1.67,5.14,"Bagno Cucina sud"],[-57.49,-6.6,4.3,5.14,"Salotto"],[-53.19,-6.6,1.67,5.14,"Bagno Salotto"],[-45.52,-13.32,5.23,3.14,"Lettura"],[-40.29,-13.32,1.67,3.14,"Bagno Lettura"],[-38.62,-15.91,2.64,5.73,"Archivio sud"],[-35.98,-15.91,1.67,5.73,"Bagno Archivio sud"],[-9.78,-11.53,3.35,1.43,"Soglia del giardino"],[-11.45,-19.65,7.92,8.12,"Giardino"]]],["1",[[-5.6,-4.5,11.2,4.5,"Salotto del Feudo"],[-5.6,-9.56,11.2,5.06,"Scala del Feudo"],[5.6,-9.64,5.9,5.14,"Cucina"],[5.6,-12.82,5.9,3.18,"Disimpegno"],[3.78,-19.73,9.5,6.91,"Appartamento"],[-2.43,-19.73,6.21,7.28,"Camera privata"],[-13.4,-10.1,7.8,5.6,"Corridoio"],[-27.7,-10.84,14.3,9.38,"Passaggio"],[-18.65,-16.42,5.25,5.58,"Biancheria"],[-34.31,-18.42,5.83,6.68,"Guardaroba"],[-34.31,-11.74,6.61,5.14,"Disimpegno sud"],[-45.52,-6.6,11.21,5.14,"Palazzo al Torrione"],[-45.52,-10.18,11.21,3.58,"Scala del Torrione"],[-57.49,-9.5,11.97,2.9,"Corridoio sud"],[-57.49,-13.37,4.88,3.87,"Bagno di servizio"],[-63.35,-16.94,10.74,3.57,"Lavanderia"],[-52.61,-14.22,7.09,4.72,"Sala da tè"],[5.6,-4.5,5.6,4.5,"Camera 11"],[11.2,-4.5,1.67,4.5,"Bagno Camera 11"],[-13.4,-4.5,6.13,3.81,"Camera 12"],[-7.27,-4.5,1.67,3.81,"Bagno Camera 12"],[-34.31,-6.6,4.94,5.14,"Verde"],[-29.37,-6.6,1.67,5.14,"Bagno Verde"],[-51.52,-6.6,4.33,5.14,"Rossa"],[-47.19,-6.6,1.67,5.14,"Bagno Rossa"],[-57.49,-6.6,4.3,5.14,"Rosa"],[-53.19,-6.6,1.67,5.14,"Bagno Rosa"],[-45.52,-13.32,5.23,3.14,"Gialla"],[-40.29,-13.32,1.67,3.14,"Bagno Gialla"],[-38.62,-15.91,2.64,5.73,"Quadrupla"],[-35.98,-15.91,1.67,5.73,"Bagno Quadrupla"]]],["2",[[-5.6,-4.5,11.2,4.5,"Studio"],[-5.6,-9.56,11.2,5.06,"Scala del Feudo"],[5.6,-9.64,5.9,5.14,"Cucina"],[5.6,-12.82,5.9,3.18,"Dispensa"],[3.78,-19.73,9.5,6.91,"Alloggio"],[-2.43,-19.73,6.21,7.28,"Camera privata"],[-13.4,-10.1,7.8,5.6,"Corridoio"],[-27.7,-10.84,14.3,9.38,"Galleria"],[-18.65,-16.42,5.25,5.58,"Ripostiglio"],[-34.31,-18.42,5.83,6.68,"Guardaroba"],[-34.31,-11.74,6.61,5.14,"Disimpegno"],[-45.52,-6.6,11.21,5.14,"Palazzo al Torrione 2"],[-45.52,-10.18,11.21,3.58,"Scala del Torrione"],[-57.49,-9.5,11.97,2.9,"Corridoio privato"],[-57.49,-13.37,4.88,3.87,"Stireria"],[-63.35,-16.94,10.74,3.57,"Archivio"],[-52.61,-14.22,7.09,4.72,"Sala colazioni"],[5.6,-4.5,5.6,4.5,"Camera 21"],[11.2,-4.5,1.67,4.5,"Bagno Camera 21"],[-13.4,-4.5,6.13,3.81,"Camera 22"],[-7.27,-4.5,1.67,3.81,"Bagno Camera 22"],[-34.31,-6.6,4.94,5.14,"Verde"],[-29.37,-6.6,1.67,5.14,"Bagno Verde"],[-51.52,-6.6,4.33,5.14,"Rossa"],[-47.19,-6.6,1.67,5.14,"Bagno Rossa"],[-57.49,-6.6,4.3,5.14,"Rosa"],[-53.19,-6.6,1.67,5.14,"Bagno Rosa"],[-45.52,-13.32,5.23,3.14,"Gialla"],[-40.29,-13.32,1.67,3.14,"Bagno Gialla"],[-38.62,-15.91,2.64,5.73,"Quadrupla"],[-35.98,-15.91,1.67,5.73,"Bagno Quadrupla"]]]],"visit-w182519442"],
  ["visit-w182519442","San Gimignano · Galleria Gagliardi",[43.46632075,11.04276331],[43.46630881,11.04289212],-0.19,[["PT",[[-5.6,-4.55,11.15,4.55,"Ingresso"],[-5.6,-9.9,11.15,5.35,"Scala"],[-11.87,-4.55,6.27,4.55,"Sala delle sculture"],[-10.91,-9.9,5.31,5.35,"Galleria del rovere"],[-10.1,-13.73,6.19,3.83,"Deposito"],[5.55,-4.55,5.52,4.55,"Ceramiche"],[5.55,-9.9,5.52,5.35,"Sala degli archi"],[6.54,-11.54,4.53,1.64,"Servizi"],[-0.52,-11.74,7.06,1.84,"Guardaroba"]]],["1",[[-5.6,-4.55,11.15,4.55,"Galleria"],[-5.6,-9.9,11.15,5.35,"Scala"],[-11.87,-4.55,6.27,4.55,"Sala delle stampe"],[-10.91,-9.9,5.31,5.35,"Biblioteca"],[-10.1,-13.73,6.19,3.83,"Archivio"],[5.55,-4.55,5.52,4.55,"Studio"],[5.55,-9.9,5.52,5.35,"Laboratorio"],[6.54,-11.54,4.53,1.64,"Bagno"],[-0.52,-11.74,7.06,1.84,"Ufficio"]]],["2",[[-5.6,-4.55,11.15,4.55,"Salotto"],[-5.6,-9.9,11.15,5.35,"Scala"],[-11.87,-4.55,6.27,4.55,"Camera"],[-10.91,-9.9,5.31,5.35,"Cucina"],[-10.1,-13.73,6.19,3.83,"Lavanderia"],[5.55,-4.55,5.52,4.55,"Studio privato"],[5.55,-9.9,5.52,5.35,"Soggiorno"],[6.54,-11.54,4.53,1.64,"Bagno"],[-0.52,-11.74,7.06,1.84,"Ripostiglio"]]]],"visit-w182520514"],
  ["visit-w182520514","San Gimignano · Il Nido di Anna",[43.46605797,11.04219121],[43.4660495,11.04204188],-0.18,[["PT",[[-5.5,-4.2,10.7,4.2,"Ricevimento"],[-5.5,-8.04,10.7,3.84,"Scala interna"],[-14.45,-3,8.95,3,"Sala colazioni"],[-14.45,-7.6,8.95,4.6,"Cucina"],[-14.45,-13.61,5.91,6.01,"Dispensa"],[-14.45,0,5.28,1.59,"Veranda"],[5.2,-6.03,19.72,1.83,"Corridoio"],[22,-12.1,2.92,6.07,"Passaggio"],[17.99,-13.05,6.93,0.95,"Disimpegno"],[18.56,-17,6.65,3.95,"Scala condominiale"],[18.56,-21.55,6.65,4.55,"Cantina"],[11.6,-12.1,10.4,2.43,"Lavanderia"],[5.2,-9.34,1.4,3.31,"Ripostiglio"],[21,-4.2,3.92,3.31,"Studio"],[5.2,-4.2,5.739999999999999,4.2,"Sala comune"],[10.94,-4.2,2.16,4.2,"Bagno"],[13.1,-4.2,5.74,3.5700000000000003,"Biblioteca"],[18.84,-4.2,2.16,3.5700000000000003,"Servizi"],[6.6,-9.67,5.540000000000001,3.6399999999999997,"Ufficio"],[12.14,-9.67,2.16,3.6399999999999997,"Bagno del personale"],[14.3,-9.67,5.539999999999999,3.6399999999999997,"Sala del tè"],[19.84,-9.67,2.16,3.6399999999999997,"Lavatoio"]]],["1",[[-5.5,-4.2,10.7,4.2,"Salotto"],[-5.5,-8.04,10.7,3.84,"Scala interna"],[-14.45,-3,8.95,3,"Camera privata"],[-14.45,-7.6,8.95,4.6,"Appartamento"],[-14.45,-13.61,5.91,6.01,"Guardaroba"],[-14.45,0,5.28,1.59,"Terrazza"],[5.2,-6.03,19.72,1.83,"Corridoio"],[22,-12.1,2.92,6.07,"Passaggio"],[17.99,-13.05,6.93,0.95,"Disimpegno"],[18.56,-17,6.65,3.95,"Scala condominiale"],[18.56,-21.55,6.65,4.55,"Stireria"],[11.6,-12.1,10.4,2.43,"Biancheria"],[5.2,-9.34,1.4,3.31,"Armadio"],[21,-4.2,3.92,3.31,"Studio"],[5.2,-4.2,5.739999999999999,4.2,"Nella Primavera"],[10.94,-4.2,2.16,4.2,"Bagno Nella Primavera"],[13.1,-4.2,5.74,3.5700000000000003,"Le Miroir"],[18.84,-4.2,2.16,3.5700000000000003,"Bagno Le Miroir"],[6.6,-9.67,5.540000000000001,3.6399999999999997,"Charlotte"],[12.14,-9.67,2.16,3.6399999999999997,"Bagno Charlotte"],[14.3,-9.67,5.539999999999999,3.6399999999999997,"Cinguettio"],[19.84,-9.67,2.16,3.6399999999999997,"Bagno Cinguettio"]]]],"visit-w182519447"],
  ["visit-w182519447","San Gimignano · Bar Firenze e Leoncini",[43.46621712,11.0427079],[43.46623379,11.04256339],-0.19,[["PT",[[-5.6,-4.55,12.6,4.55,"Bar Firenze"],[-5.6,-9.35,12.6,4.8,"Scala"],[-7.15,-13.5,7.15,4.15,"Cucina"],[0,-14,6.6,4.65,"Dispensa"],[-0.43,-19.5,6.1,5.5,"Sala"],[-4.74,-24.9,9.6,5.4,"Servizi"],[-8.44,-23.81,3.7,3.6,"Spogliatoio"],[-11.9,-10.4,6.3,10.4,"Bottega"],[-17.7,-10.4,5.8,10.4,"Galleria"],[-23.6,-5.8,5.9,7.105,"Leoncini"],[-27.65,-5.8,4.05,6.82,"Piatti dipinti"],[-28.9,-12.94,11.2,7.14,"Laboratorio"],[-33.1,-11.8,4.2,9.36,"Andito"],[-32.46,-2.44,3.55,4.08,"Torre"],[-28.91,-2.44,1.26,4.08,"Soglia"],[-25.09,-18.43,3.14,5.49,"Magazzino"]]],["1",[[-5.6,-4.55,12.6,4.55,"Salotto"],[-5.6,-9.35,12.6,4.8,"Scala"],[-7.15,-13.5,7.15,4.15,"Bagno"],[0,-14,6.6,4.65,"Camera"],[-0.43,-19.5,6.1,5.5,"Guardaroba"],[-4.74,-24.9,9.6,5.4,"Studio"],[-8.44,-23.81,3.7,3.6,"Lavanderia"],[-11.9,-10.4,6.3,10.4,"Cucina"],[-17.7,-10.4,5.8,10.4,"Galleria"],[-23.6,-5.8,5.9,6.82,"Decorazione"],[-27.65,-5.8,4.05,6.82,"Colori"],[-28.9,-12.94,11.2,7.14,"Archivio"],[-33.1,-11.8,4.2,9.36,"Corridoio"],[-32.46,-2.44,3.55,4.08,"Biblioteca della torre"],[-28.91,-2.44,1.26,4.08,"Passaggio"],[-25.09,-18.43,3.14,5.49,"Deposito"]]],["2",[[-5.6,-4.55,12.6,4.55,"Soggiorno"],[-5.6,-9.35,12.6,4.8,"Scala"],[-7.15,-13.5,7.15,4.15,"Cucina"],[0,-14,6.6,4.65,"Camera"],[-0.43,-19.5,6.1,5.5,"Camera doppia"],[-4.74,-24.9,9.6,5.4,"Bagno"],[-8.44,-23.81,3.7,3.6,"Guardaroba"],[-11.9,-10.4,6.3,10.4,"Studio"],[-17.7,-10.4,5.8,10.4,"Loggia"],[-23.6,-5.8,5.9,6.82,"Salone"],[-27.65,-5.8,4.05,6.82,"Biblioteca"],[-28.9,-12.94,11.2,7.14,"Sala da pranzo"],[-33.1,-11.8,4.2,9.36,"Andito"],[-32.46,-2.44,3.55,4.08,"Belvedere"],[-28.91,-2.44,1.26,4.08,"Passaggio"],[-25.09,-18.43,3.14,5.49,"Ripostiglio"]]]],"visit-w182519448"],
  ["visit-w182519448","San Gimignano · Osteria Baccano",[43.4660723,11.0422282],[43.46608922,11.04237428],-0.175,[["PT",[[-5.6,-4.55,11.28,4.55,"Sala del pianoforte"],[-5.6,-9.82,11.28,5.27,"Scala"],[5.68,-9.82,2.46,7.25,"Guardaroba"],[5.68,-2.57,5.4,2.57,"Ingresso di servizio"],[-13.63,-5.96,8.03,5.96,"Sala delle volte"],[-13.63,-9.82,3.83,3.86,"Bagno accessibile"],[-9.8,-9.82,4.2,3.86,"Antibagno"],[-9.16,-13.5,13.18,3.68,"Cucina"],[-9.16,-17.82,5.5,4.32,"Dispensa"],[-3.66,-19.73,3.45,6.23,"Lavaggio"],[-13,-19.11,3.84,2.74,"Spogliatoio"]]],["1",[[-5.6,-4.55,11.28,4.55,"Sala privata"],[-5.6,-9.82,11.28,5.27,"Scala"],[5.68,-9.82,2.46,7.25,"Ripostiglio"],[5.68,-2.57,5.4,2.57,"Loggia"],[-13.63,-5.96,8.03,5.96,"Sala del frantoio"],[-13.63,-9.82,3.83,3.86,"Bagno"],[-9.8,-9.82,4.2,3.86,"Disimpegno"],[-9.16,-13.5,13.18,3.68,"Studio"],[-9.16,-17.82,5.5,4.32,"Archivio"],[-3.66,-19.73,3.45,6.23,"Guardaroba"],[-13,-19.11,3.84,2.74,"Deposito"]]],["2",[[-5.6,-4.55,11.28,4.55,"Soggiorno"],[-5.6,-9.82,11.28,5.27,"Scala"],[5.68,-9.82,2.46,7.25,"Guardaroba"],[5.68,-2.57,5.4,2.57,"Terrazza"],[-13.63,-5.96,8.03,5.96,"Camera doppia"],[-13.63,-9.82,3.83,3.86,"Bagno"],[-9.8,-9.82,4.2,3.86,"Disimpegno"],[-9.16,-13.5,13.18,3.68,"Cucina"],[-9.16,-17.82,5.5,4.32,"Camera"],[-3.66,-19.73,3.45,6.23,"Lavanderia"],[-13,-19.11,3.84,2.74,"Studio"]]]],"visit-w182519449"],
  ["visit-w182519449","San Gimignano · Museo della Pena di Morte",[43.46570475,11.042679],[43.46571027,11.04253883],-0.18,[["PT",[[-11,-5.7,5.2,5.7,"Biglietteria"],[-5.8,-4.55,10.3,4.55,"Ingresso"],[-5.8,-5.7,10.3,1.15,"Passaggio"],[-5.8,-9,10.3,3.3,"Scala"],[-5.8,-14,8.3,5,"Incisioni"],[4.5,-14,8,12.45,"Sala delle leggi"],[12.5,-14,9.5,12.45,"Galleria della riforma"],[2.5,-14,2,5,"Andito"],[8.6,-21.37,8.4,7.37,"Biblioteca"],[17,-19.3,5,5.3,"Archivio"],[22,-19.3,8.5,2.4,"Deposito"],[-5.8,-19.5,8.3,5.5,"Guardaroba"],[-11,-25,13.5,5.5,"Laboratorio"],[-11,-30.9,6.7,5.9,"Servizi"],[-4.3,-30.9,6.8,5.9,"Spogliatoio"]]],["1",[[-11,-5.7,5.2,5.7,"Ufficio"],[-5.8,-4.55,10.3,4.55,"Sala di lettura"],[-5.8,-5.7,10.3,1.15,"Corridoio"],[-5.8,-9,10.3,3.3,"Scala"],[-5.8,-14,8.3,5,"Documenti"],[4.5,-14,8,12.45,"Sala toscana"],[12.5,-14,9.5,12.45,"Stampe"],[2.5,-14,2,5,"Disimpegno"],[8.6,-21.37,8.4,7.37,"Studio"],[17,-19.3,5,5.3,"Direzione"],[22,-19.3,8.5,2.4,"Ripostiglio"],[-5.8,-19.5,8.3,5.5,"Archivio"],[-11,-25,13.5,5.5,"Restauro"],[-11,-30.9,6.7,5.9,"Bagno"],[-4.3,-30.9,6.8,5.9,"Sala del personale"]]],["2",[[-11,-5.7,5.2,5.7,"Salotto"],[-5.8,-4.55,10.3,4.55,"Soggiorno"],[-5.8,-5.7,10.3,1.15,"Passaggio"],[-5.8,-9,10.3,3.3,"Scala"],[-5.8,-14,8.3,5,"Cucina"],[4.5,-14,8,12.45,"Camera"],[12.5,-14,9.5,12.45,"Camera doppia"],[2.5,-14,2,5,"Anticamera"],[8.6,-21.37,8.4,7.37,"Studio"],[17,-19.3,5,5.3,"Biblioteca privata"],[22,-19.3,8.5,2.4,"Soffitta"],[-5.8,-19.5,8.3,5.5,"Lavanderia"],[-11,-25,13.5,5.5,"Sala da pranzo"],[-11,-30.9,6.7,5.9,"Bagno"],[-4.3,-30.9,6.8,5.9,"Guardaroba"]]]],"visit-w182519436"],
  ["visit-w182519436","San Gimignano · Pasticceria Armando e Marcella",[43.46554783,11.04265952],[43.46556197,11.04252275],-0.17,[["PT",[[-6.03,-4.55,11.86,4.55,"Pasticceria"],[-6.03,-8.88,11.86,4.33,"Scala"],[-6.6,-12.72,6.13,3.84,"Cucina"],[-0.47,-12.72,6.73,3.84,"Laboratorio"],[5.83,-8.88,4.08,2.39,"Cassa"],[6.26,-13.72,3.49,4.84,"Dispensa"],[-1.49,-20.24,5.83,6.55,"Passaggio"],[-8.83,-25.36,12.61,5.12,"Magazzino"],[-8.83,-29.52,6.35,4.16,"Servizi"],[-2.48,-29.52,5.61,4.16,"Ufficio"],[-1.49,-13.69,5.88,0.97,"Andito"]]],["1",[[-6.03,-4.55,11.86,4.55,"Sala"],[-6.03,-8.88,11.86,4.33,"Scala"],[-6.6,-12.72,6.13,3.84,"Studio"],[-0.47,-12.72,6.73,3.84,"Cucina"],[5.83,-8.88,4.08,2.39,"Disimpegno"],[6.26,-13.72,3.49,4.84,"Bagno"],[-1.49,-20.24,5.83,6.55,"Corridoio"],[-8.83,-25.36,12.61,5.12,"Soggiorno"],[-8.83,-29.52,6.35,4.16,"Camera"],[-2.48,-29.52,5.61,4.16,"Lavanderia"],[-1.49,-13.69,5.88,0.97,"Andito"]]],["2",[[-6.03,-4.55,11.86,4.55,"Archivio"],[-6.03,-8.88,11.86,4.33,"Scala"],[-6.6,-12.72,6.13,3.84,"Guardaroba"],[-0.47,-12.72,6.73,3.84,"Studio"],[5.83,-8.88,4.08,2.39,"Disimpegno"],[6.26,-13.72,3.49,4.84,"Servizi"],[-1.49,-20.24,5.83,6.55,"Corridoio"],[-8.83,-25.36,12.61,5.12,"Soffitta"],[-8.83,-29.52,6.35,4.16,"Camera di servizio"],[-2.48,-29.52,5.61,4.16,"Ripostiglio"],[-1.49,-13.69,5.88,0.97,"Andito"]]]],"visit-w182519451"],
  ["visit-w182519451","San Gimignano · Riccapizza",[43.46541798,11.04264409],[43.46542379,11.04250617],-0.17,[["PT",[[-5.52,-4.55,11.71,4.55,"Riccapizza"],[-5.52,-8.88,11.71,4.33,"Scala"],[-15.62,-4.55,5.05,4.55,"Bottega"],[-10.57,-4.55,5.05,4.55,"Laboratorio"],[-15.62,-8.88,10.1,4.33,"Corridoio"],[-15.62,-10.54,5.05,1.66,"Servizi"],[-10.57,-10.96,5.05,2.08,"Dispensa"],[-5.52,-9.47,11.71,0.59,"Forno"]]],["1",[[-5.52,-4.55,11.71,4.55,"Soggiorno"],[-5.52,-8.88,11.71,4.33,"Scala"],[-15.62,-4.55,5.05,4.55,"Camera"],[-10.57,-4.55,5.05,4.55,"Studio"],[-15.62,-8.88,10.1,4.33,"Andito"],[-15.62,-10.54,5.05,1.66,"Bagno"],[-10.57,-10.96,5.05,2.08,"Lavanderia"],[-5.52,-9.47,11.71,0.59,"Armadio"]]],["2",[[-5.52,-4.55,11.71,4.55,"Cucina"],[-5.52,-8.88,11.71,4.33,"Scala"],[-15.62,-4.55,5.05,4.55,"Camera doppia"],[-10.57,-4.55,5.05,4.55,"Stanza privata"],[-15.62,-8.88,10.1,4.33,"Passaggio"],[-15.62,-10.54,5.05,1.66,"Bagno"],[-10.57,-10.96,5.05,2.08,"Guardaroba"],[-5.52,-9.47,11.71,0.59,"Armadio"]]]],"visit-w165386226"],
  ["visit-w165386226","San Gimignano · Hotel Bel Soggiorno",[43.46537646,11.04266462],[43.46536752,11.04283973],-0.18,[["PT",[[-18,-11.28,22.6,5.97,"Scala"],[4.6,-11.28,7.4,5.97,"Corridoio"],[-10,-21.9,9.2,5.31,"Sala colazioni panoramica"],[-0.8,-19.03,5.32,2.44,"Buffet"],[-23.25,-8.81,5.25,8.15,"Laboratorio"],[-29,-6.18,5.75,4.8,"Dispensa"],[12,-8.61,6,3.3,"Passaggio"],[18,-13.58,5.68,13.58,"Bottega"],[23.68,-11.08,5.26,11.08,"Magazzino"],[28.94,-9.75,10,9.75,"Alimentari"],[38.94,-8,7.84,7.65,"Mangius"],[46.78,-8.1,8.23,7.23,"La Cacioteca"],[-18,-5.31,6,5.31,"Cantina"],[-12,-5.31,8,5.31,"Ristorante Bel Soggiorno"],[-4,-5.31,8,5.31,"Ricevimento"],[4,-5.31,7,5.31,"Salotto"],[11,-5.31,7,5.31,"Direzione"],[-17.88,-16.59,7.88,5.62,"Cucina"],[-10,-16.59,14.6,5.62,"Sala panoramica"],[12,-13.92,6,5.31,"Servizi"]]],["1",[[-0.9900000000000019,-16.5,1.96,2.11,"Bagno 110"],[-6.59,-16.5,1.96,2.11,"Bagno 109"],[-12.19,-16.5,1.96,2.11,"Bagno 108"],[-17.79,-16.5,1.96,2.11,"Bagno 107"],[12.09,-5.22,1.96,2.11,"Bagno 106"],[6.09,-5.22,1.96,2.11,"Bagno 105"],[0.09,-5.22,1.96,2.11,"Bagno 104"],[-5.91,-5.22,1.96,2.11,"Bagno 103"],[-11.91,-5.22,1.96,2.11,"Bagno 102"],[-17.91,-5.22,1.96,2.11,"Bagno 101"],[-18,-11.28,22.6,5.97,"Scala"],[4.6,-11.28,7.4,5.97,"Corridoio"],[-10,-21.9,9.2,5.31,"Sala di lettura"],[-0.8,-19.03,5.32,2.44,"Terrazza"],[-23.25,-8.81,5.25,8.15,"Camera di servizio"],[-29,-6.18,5.75,4.8,"Lavanderia"],[12,-8.61,6,3.3,"Passaggio"],[18,-13.58,5.68,13.58,"Appartamento"],[23.68,-11.08,5.26,11.08,"Soggiorno"],[28.94,-9.75,10,9.75,"Camera"],[38.94,-8,7.84,7.65,"Cucina"],[46.78,-8.1,8.23,7.23,"Studio"],[-18,-5.31,6,5.31,"Camera 101"],[-12,-5.31,6,5.31,"Camera 102"],[-6,-5.31,6,5.31,"Camera 103"],[0,-5.31,6,5.31,"Camera 104"],[6,-5.31,6,5.31,"Camera 105"],[12,-5.31,6,5.31,"Camera 106"],[-17.88,-16.59,5.6,5.31,"Camera 107"],[-12.28,-16.59,5.6,5.31,"Camera 108"],[-6.68,-16.59,5.6,5.31,"Camera 109"],[-1.0800000000000018,-16.59,5.6,5.31,"Camera 110"],[12,-13.92,6,5.31,"Guardaroba"]]],["2",[[12.09,-13.83,1.96,2.11,"Bagno 211"],[-0.9900000000000019,-16.5,1.96,2.11,"Bagno 210"],[-6.59,-16.5,1.96,2.11,"Bagno 209"],[-12.19,-16.5,1.96,2.11,"Bagno 208"],[-17.79,-16.5,1.96,2.11,"Bagno 207"],[12.09,-5.22,1.96,2.11,"Bagno 206"],[6.09,-5.22,1.96,2.11,"Bagno 205"],[0.09,-5.22,1.96,2.11,"Bagno 204"],[-5.91,-5.22,1.96,2.11,"Bagno 203"],[-11.91,-5.22,1.96,2.11,"Bagno 202"],[-17.91,-5.22,1.96,2.11,"Bagno 201"],[-18,-11.28,22.6,5.97,"Scala"],[4.6,-11.28,7.4,5.97,"Corridoio"],[-10,-21.9,9.2,5.31,"Sala di lettura"],[-0.8,-19.03,5.32,2.44,"Terrazza"],[-23.25,-8.81,5.25,8.15,"Camera di servizio"],[-29,-6.18,5.75,4.8,"Lavanderia"],[12,-8.61,6,3.3,"Passaggio"],[18,-13.58,5.68,13.58,"Appartamento"],[23.68,-11.08,5.26,11.08,"Soggiorno"],[28.94,-9.75,10,9.75,"Camera"],[38.94,-8,7.84,7.65,"Cucina"],[46.78,-8.1,8.23,7.23,"Studio"],[-18,-5.31,6,5.31,"Camera 201"],[-12,-5.31,6,5.31,"Camera 202"],[-6,-5.31,6,5.31,"Camera 203"],[0,-5.31,6,5.31,"Camera 204"],[6,-5.31,6,5.31,"Camera 205"],[12,-5.31,6,5.31,"Camera 206"],[-17.88,-16.59,5.6,5.31,"Camera 207"],[-12.28,-16.59,5.6,5.31,"Camera 208"],[-6.68,-16.59,5.6,5.31,"Camera 209"],[-1.0800000000000018,-16.59,5.6,5.31,"Camera 210"],[12,-13.92,6,5.31,"Camera 211"]]]],"visit-w182520512"],
  ["visit-w182520512","San Gimignano · Mura di San Giovanni",[43.46480713,11.04230751],[43.46471161,11.04232941],-0.19,[["PT",[[-5.47,-3.27,11.76,3.27,"Ingresso"],[-5.47,-6.22,11.76,2.95,"Scala"],[-5.3,-10.1,11.59,3.88,"Deposito"],[6.29,-9.46,4.18,9.46,"Officina"],[-10.6,-5.29,5.13,5.29,"Passaggio"],[-15.47,-5.29,4.87,4.46,"Custodia"],[-15.47,-9.96,4.87,4.67,"Magazzino"],[-19.98,-9.96,4.51,2.62,"Andito"]]],["1",[[-5.47,-3.27,11.76,3.27,"Disimpegno"],[-5.47,-6.22,11.76,2.95,"Scala"],[-5.3,-10.1,11.59,3.88,"Sala"],[6.29,-9.46,4.18,9.46,"Archivio"],[-10.6,-5.29,5.13,5.29,"Corridoio"],[-15.47,-5.29,4.87,4.46,"Guardaroba"],[-15.47,-9.96,4.87,4.67,"Ripostiglio"],[-19.98,-9.96,4.51,2.62,"Nicchia"]]],["2",[[-5.47,-3.27,11.76,3.27,"Pianerottolo"],[-5.47,-6.22,11.76,2.95,"Scala"],[-5.3,-10.1,11.59,3.88,"Alloggio"],[6.29,-9.46,4.18,9.46,"Camera"],[-10.6,-5.29,5.13,5.29,"Galleria"],[-15.47,-5.29,4.87,4.46,"Cucina"],[-15.47,-9.96,4.87,4.67,"Stanza di servizio"],[-19.98,-9.96,4.51,2.62,"Dispensa"]]],["3",[[-5.47,-3.27,11.76,3.27,"Loggia"],[-5.47,-6.22,11.76,2.95,"Scala"],[-5.3,-10.1,11.59,3.88,"Sala delle mura"],[6.29,-9.46,4.18,9.46,"Vedetta"],[-10.6,-5.29,5.13,5.29,"Passaggio"],[-15.47,-5.29,4.87,4.46,"Corpo di guardia"],[-15.47,-9.96,4.87,4.67,"Cammino di ronda"],[-19.98,-9.96,4.51,2.62,"Porta San Giovanni"]]]],"visit-w165386228"],
  ["visit-w165386228","San Gimignano · Trattoria Chiribiri",[43.46485223,11.04245807],[43.46485923,11.04230289],-0.16,[["PT",[[-3.45,-6.9,6.9,6.9,"Trattoria Chiribiri"],[3.45,-4.72,5.41,6.03,"Cucina"],[3.45,-6.9,5.41,2.18,"Dispensa"],[-4.6,-11.37,14.6,4.47,"Scala"],[-4.6,-14.1,6.66,2.73,"Servizi"],[2.06,-14.1,7.94,2.73,"Lavanderia"],[10,-14.99,6.26,10.03,"Magazzino"],[16.26,-14.99,8.94,10.03,"Officina"],[25.2,-14.99,3.24,7.04,"Passaggio"],[28.44,-15.6,6.32,9.93,"Cantina"],[34.76,-15.6,5.13,9.65,"Deposito"]]],["1",[[-3.45,-6.9,6.9,6.9,"Soggiorno"],[3.45,-4.72,5.41,6.03,"Camera"],[3.45,-6.9,5.41,2.18,"Bagno"],[-4.6,-11.37,14.6,4.47,"Scala"],[-4.6,-14.1,6.66,2.73,"Ripostiglio"],[2.06,-14.1,7.94,2.73,"Guardaroba"],[10,-14.99,6.26,10.03,"Cucina"],[16.26,-14.99,8.94,10.03,"Sala da pranzo"],[25.2,-14.99,3.24,7.04,"Corridoio"],[28.44,-15.6,6.32,9.93,"Camera doppia"],[34.76,-15.6,5.13,9.65,"Studio"]]],["2",[[-3.45,-6.9,6.9,6.9,"Salotto"],[3.45,-4.72,5.41,6.03,"Camera singola"],[3.45,-6.9,5.41,2.18,"Bagno"],[-4.6,-11.37,14.6,4.47,"Scala"],[-4.6,-14.1,6.66,2.73,"Lavanderia"],[2.06,-14.1,7.94,2.73,"Guardaroba"],[10,-14.99,6.26,10.03,"Biblioteca"],[16.26,-14.99,8.94,10.03,"Soggiorno"],[25.2,-14.99,3.24,7.04,"Andito"],[28.44,-15.6,6.32,9.93,"Camera"],[34.76,-15.6,5.13,9.65,"Soffitta"]]]],"visit-w1265135946"],
  ["visit-w1265135946","San Gimignano · Museo della Tortura",[43.46481989,11.04260578],[43.464813,11.04274708],-0.21,[["PT",[[-6.48,-2.75,9.68,2.75,"Biglietteria"],[-6.48,-5.6,9.68,2.85,"Scala"],[-5.45,-7.95,4.77,2.35,"Laboratorio"],[-0.68,-6.15,3.88,0.55,"Armadio"],[3.2,-4.75,3.31,4.75,"Enoteca Corsi"]]],["1",[[-6.48,-2.75,9.68,2.75,"Galleria delle maschere"],[-6.48,-5.6,9.68,2.85,"Scala"],[-5.45,-7.95,4.77,2.35,"Archivio"],[-0.68,-6.15,3.88,0.55,"Vetrina"],[3.2,-4.75,3.31,4.75,"Sala delle stampe"]]],["2",[[-6.48,-2.75,9.68,2.75,"Sala della memoria"],[-6.48,-5.6,9.68,2.85,"Scala"],[-5.45,-7.95,4.77,2.35,"Ufficio"],[-0.68,-6.15,3.88,0.55,"Deposito"],[3.2,-4.75,3.31,4.75,"Conservazione"]]]],"visit-w185745991"],
  ["visit-w185745991","San Gimignano · Hotel Da Graziano",[43.46207675,11.03758434],[43.46193302,11.03758434],-0.2,[["PT",[[-14.6,-8.53,20.6,4.49,"Scala"],[-14.6,-12,4.84,3.47,"Cucina"],[-9.76,-12,4.98,3.47,"Dispensa"],[-4.78,-12,5.25,3.47,"Ufficio"],[0.47,-12,5.55,3.47,"Lavanderia"],[-14.6,-4.04,8.18,2.81,"Sala colazioni"],[-6.42,-4.04,6.42,4.04,"Enoteca"],[0,-4.04,6.42,4.04,"Reception"],[6,-11.89,2.35,7.5,"Servizi"]]],["1",[[-14.52,-3.94,1.56,2.56,"Bagno 105"],[0.48,-12,1.45,1.69,"Bagno 104"],[-4.7700000000000005,-12,1.45,1.69,"Bagno 103"],[-9.75,-12,1.45,1.69,"Bagno 102"],[-14.59,-12,1.45,1.69,"Bagno 101"],[-14.6,-8.53,20.6,4.49,"Scala"],[-14.6,-12,4.84,3.47,"Camera 101"],[-9.76,-12,4.98,3.47,"Camera 102"],[-4.78,-12,5.25,3.47,"Camera 103"],[0.47,-12,5.55,3.47,"Camera 104"],[-14.6,-4.04,8.18,2.81,"Camera 105"],[-6.42,-4.04,6.42,4.04,"Soggiorno"],[0,-4.04,6.42,4.04,"Disimpegno"],[6,-11.89,2.35,7.5,"Guardaroba"]]],["2",[[-6.41,-1.7,1.64,1.7,"Bagno 206"],[-14.52,-3.94,1.56,2.56,"Bagno 205"],[0.48,-12,1.45,1.69,"Bagno 204"],[-4.7700000000000005,-12,1.45,1.69,"Bagno 203"],[-9.75,-12,1.45,1.69,"Bagno 202"],[-14.59,-12,1.45,1.69,"Bagno 201"],[-14.6,-8.53,20.6,4.49,"Scala"],[-14.6,-12,4.84,3.47,"Camera 201"],[-9.76,-12,4.98,3.47,"Camera 202"],[-4.78,-12,5.25,3.47,"Camera 203"],[0.47,-12,5.55,3.47,"Camera 204"],[-14.6,-4.04,8.18,2.81,"Camera 205"],[-6.42,-4.04,6.42,4.04,"Suite 206"],[0,-4.04,6.42,4.04,"Disimpegno"],[6,-11.89,2.35,7.5,"Guardaroba"]]]],"visit-w1082080729"],
  ["visit-w1082080729","San Gimignano · Locanda La Mandragola",[43.4688413,11.0417393],[43.46874183,11.04165738],-0.19,[["PT",[[-2.93,-4,5.86,4,"Sala delle rose"],[-1.44,-5.1,2.88,1.1,"Passaggio coperto"],[-1.69,-8.64,13.54,3.54,"Scala"],[4.57,-5.1,5.1,6.43,"Sala degli archi"],[9.67,-5.1,3.84,6.43,"Sala del giardino"],[-1.69,-11.74,6.16,3.1,"Cucina"],[4.47,-12,6.02,3.36,"Dispensa"],[13.51,-2.74,1.09,3.96,"Servizi"]]],["1",[[-1.69,-8.64,13.54,3.54,"Scala"],[4.57,-0.48,1.83,1.81,"Bagno Rocca"],[11.58,-0.48,1.91,1.81,"Bagno Torri"],[-1.69,-11.74,1.72,1.98,"Bagno Olivo"],[8.7,-12,1.79,1.94,"Bagno Rosa"],[4.57,-5.1,5.1,6.43,"Camera Rocca"],[9.67,-5.1,3.84,6.43,"Camera Torri"],[-1.69,-11.74,6.16,3.1,"Camera Olivo"],[4.47,-12,6.02,3.36,"Camera Rosa"],[13.51,-2.74,1.09,3.96,"Biancheria"]]]],"visit-w182544398"],
  ["visit-w182544398","San Gimignano · Bastione San Francesco",[43.46471456,11.04197752],[43.46462564,11.04185497],-0.21,[["PT",[[-2.8,2,5.6,3.9,"Atrio"],[-4.75,0,9.5,2,"Sala della milizia"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Deposito"]]],["1",[[-2.8,2,5.6,3,"Pianerottolo"],[-4.75,0,9.5,2,"Corpo di guardia"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Archivio"]]],["2",[[-2.8,2,5.6,3,"Disimpegno"],[-4.75,0,9.5,2,"Sala delle mura"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Ripostiglio"]]],["3",[[-2.8,2,5.6,3,"Pianerottolo"],[-4.75,0,9.5,2,"Alloggio del custode"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Guardaroba"]]],["4",[[-2.8,2,5.6,3,"Belvedere"],[-4.75,0,9.5,2,"Cammino di ronda"],[-4.75,-2.6,9.5,2.6,"Scala"],[-3.15,-4.97,6.3,2.37,"Vedetta"]]]],"visit-w1202967355"],
  ["visit-w1202967355","San Gimignano · Madonna dei Lumi",[43.46480034,11.04261172],[43.46481418,11.04245915],-0.18,[["PT",[[-5.22,-2.33,3.48,2.33,"Gelateria"],[-1.74,-2.33,4,2.33,"Bar dei Combattenti"],[2.26,-2.33,3,2.33,"Caffetteria"],[-4.7,-4.69,9.95,2.36,"Scala della navata"],[1,-5.46,4.25,0.77,"Ripostiglio"]]],["1",[[-5.22,-2.33,3.48,2.33,"Altare dei Lumi"],[-1.74,-2.33,4,2.33,"Navata laterale"],[2.26,-2.33,3,2.33,"Sagrestia"],[-4.7,-4.69,9.95,2.36,"Ballatoio"],[1,-5.46,4.25,0.77,"Armadio dei paramenti"]]]],"visit-w949363396"],
  ["visit-w949363396","San Gimignano · Porta San Giovanni",[43.46467171,11.0426008],[43.46482172,11.0426008],-0.26,[["PT",[[-1.48,-1.66,2.96,3.32,"Via San Giovanni"]]],["1",[[-1.97,-1.54,3.94,3.05,"Ballatoio di guardia"]]]],"visit-w182517563"],
  ["visit-w182517563","San Gimignano · Ex convento di Santa Caterina",[43.46635164,11.04275807],[43.46635545,11.0425774],-0.24,[["PT",[[-3.46,-7.45,6.91,7.45,"Portineria"],[-3.46,-12.6,6.91,5.15,"Parlatorio"],[3.45,-11.39,7.7,3.95,"Oratorio"],[-3.46,-16.57,6.91,3.97,"Passaggio"],[-3.46,-23.6,18.94,7.03,"Scala delle monache"],[-3.46,-30.25,7.77,6.65,"Cucina"],[4.31,-30.25,11.99,6.65,"Sala comune"],[4.31,-40.87,5.75,10.62,"Lavanderia"],[10.06,-40.87,6.72,10.62,"Dispensa"],[15.48,-19.99,6.18,6.04,"Andito"],[21.66,-18.4,7.55,5.65,"Spezieria"]]],["1",[[-3.46,-7.45,6.91,7.45,"Accoglienza"],[-3.46,-12.6,6.91,5.15,"Scrittorio"],[3.45,-11.39,7.7,3.95,"Cappella"],[-3.46,-16.57,6.91,3.97,"Corridoio"],[-3.46,-23.6,18.94,7.03,"Scala delle monache"],[-3.46,-30.25,7.77,6.65,"Guardaroba"],[4.31,-30.25,11.99,6.65,"Sala del capitolo"],[4.31,-40.87,5.75,10.62,"Cella della priora"],[10.06,-40.87,6.72,10.62,"Dormitorio"],[15.48,-19.99,6.18,6.04,"Disimpegno"],[21.66,-18.4,7.55,5.65,"Infermeria"]]],["2",[[-3.46,-7.45,6.91,7.45,"Archivio"],[-3.46,-12.6,6.91,5.15,"Biblioteca"],[3.45,-11.39,7.7,3.95,"Sala di studio"],[-3.46,-16.57,6.91,3.97,"Disimpegno"],[-3.46,-23.6,18.94,7.03,"Scala delle monache"],[-3.46,-30.25,7.77,6.65,"Stireria"],[4.31,-30.25,11.99,6.65,"Laboratorio tessile"],[4.31,-40.87,5.75,10.62,"Biancheria"],[10.06,-40.87,6.72,10.62,"Camera di servizio"],[15.48,-19.99,6.18,6.04,"Passaggio"],[21.66,-18.4,7.55,5.65,"Granaio"]]]],"visit-w1203444599"],
  ["visit-w1203444599","San Gimignano · Porta Quercecchio",[43.4669237,11.04098131],[43.4668715,11.04083735],-0.19,[["PT",[[-1.35,-0.94,2.7,1.88,"Via di Quercecchio"]]]],"visit-w182544399"],
  ["visit-w182544399","San Gimignano · Museo Ornitologico",[43.46705297,11.04135995],[43.46704208,11.04117984],-0.24,[["PT",[[-4.25,-3,8.5,3,"Oratorio di San Francesco"],[-4.25,-10,8.5,7,"Collezione Paolucci"],[-4.25,-15.3,8.5,5.3,"Presbiterio"],[4.25,-6,6.65,6,"Biglietteria"],[4.25,-11,6.65,5,"Laboratorio"],[4.25,-15.3,6.65,4.3,"Deposito"]]]],"visit-w165386208"],
  ["visit-w165386208","San Gimignano · Palazzo Pratellesi",[43.46665577,11.04284978],[43.46667955,11.04269095],-0.24,[["PT",[[-5,-5,6,5,"Atrio"],[1,-7.4,12.8,7.4,"Scala"],[7.3,-8.3,6.5,0.9,"Vetrine"],[-10.5,-9.3,5.5,9.3,"Banco prestiti"],[-20,-9.3,9.5,9.2,"Emeroteca"],[-29.6,-8.7,9.6,8.3,"Refettorio di Santa Caterina"],[-36,-8.7,6.4,8,"Guardaroba"],[-29.6,-13.9,9.6,5.2,"Archivio"],[-20,-15.7,7.3,6.4,"Laboratorio"],[-26.7,-16.4,6.7,2.5,"Servizi"],[-12.7,-20,2,10.7,"Deposito"]]],["1",[[-5,-5,6,5,"Cataloghi"],[1,-7.4,12.8,7.4,"Scala"],[7.3,-8.3,6.5,0.9,"Fondo locale"],[-10.5,-9.3,5.5,9.3,"Consultazione"],[-20,-9.3,9.5,9.2,"Sala di lettura"],[-29.6,-8.7,9.6,8.3,"Centro studi"],[-36,-8.7,6.4,8,"Direzione"],[-29.6,-13.9,9.6,5.2,"Fondo antico"],[-20,-15.7,7.3,6.4,"Sala manoscritti"],[-26.7,-16.4,6.7,2.5,"Servizi"],[-12.7,-20,2,10.7,"Ripostiglio"]]],["2",[[-5,-5,6,5,"Disimpegno"],[1,-7.4,12.8,7.4,"Scala"],[7.3,-8.3,6.5,0.9,"Collezioni"],[-10.5,-9.3,5.5,9.3,"Studio"],[-20,-9.3,9.5,9.2,"Biblioteca storica"],[-29.6,-8.7,9.6,8.3,"Sala seminari"],[-36,-8.7,6.4,8,"Ufficio"],[-29.6,-13.9,9.6,5.2,"Archivio comunale"],[-20,-15.7,7.3,6.4,"Catalogazione"],[-26.7,-16.4,6.7,2.5,"Servizi"],[-12.7,-20,2,10.7,"Deposito"]]]],"visit-w183975382"],
  ["visit-w183975382","San Gimignano · Torre e Casa Campatelli",[43.46684514,11.04293788],[43.46679599,11.04310076],-0.25,[["PT",[[-20,-4.1,14,4.1,"Bottega FAI"],[-20,-8.2,14,4.1,"Scala di famiglia"],[-28,-8.2,8,8.2,"Accoglienza"],[-28,-18.6,8,10.4,"Guardaroba"],[-20,-18.6,14,10.4,"Atrio"],[-6,-18.6,6,10.4,"Ingresso della torre"],[0,-8.2,14.5,8.2,"Sala dei mercanti"],[0,-16,14.5,7.8,"Archivio"],[-4,-22.3,12,3.7,"Corridoio"],[-4,-18.6,12,2.6,"Portico"],[-4.5,-27,11,4.7,"Officina"],[-1,-32.6,7.5,5.6,"Magazzino"],[-28,-24.5,20,5.9,"Servizi"],[-28,-35.7,10,11.2,"Deposito"],[-14,-28,6,3.5,"Ripostiglio"],[-6,-8.2,6,8.2,"Torre vuota"]]],["1",[[-20,-4.1,14,4.1,"Salotto dei ritratti"],[-20,-8.2,14,4.1,"Scala di famiglia"],[-28,-8.2,8,8.2,"Studio"],[-28,-18.6,8,10.4,"Biblioteca"],[-20,-18.6,14,10.4,"Salone"],[-6,-18.6,6,10.4,"Galleria della torre"],[0,-8.2,14.5,8.2,"Sala da pranzo"],[0,-16,14.5,7.8,"Cucina"],[-4,-22.3,12,3.7,"Disimpegno"],[-4,-18.6,12,2.6,"Loggia"],[-4.5,-27,11,4.7,"Camera di servizio"],[-1,-32.6,7.5,5.6,"Biancheria"],[-28,-24.5,20,5.9,"Corridoio ovest"],[-28,-35.7,10,11.2,"Camera di famiglia"],[-14,-28,6,3.5,"Bagno"]]],["2",[[-20,-4.1,14,4.1,"Soffitta"],[-20,-8.2,14,4.1,"Scala di famiglia"],[-28,-8.2,8,8.2,"Sala della proiezione"],[-28,-18.6,8,10.4,"Cabina tecnica"],[-20,-18.6,14,10.4,"Storia di San Gimignano"],[-6,-18.6,6,10.4,"Affaccio sulla torre"],[0,-8.2,14.5,8.2,"Granaio"],[0,-16,14.5,7.8,"Archivio fotografico"],[-4,-22.3,12,3.7,"Disimpegno"],[-4,-18.6,12,2.6,"Ballatoio"],[-4.5,-27,11,4.7,"Laboratorio"],[-1,-32.6,7.5,5.6,"Deposito"],[-28,-24.5,20,5.9,"Servizi"],[-28,-35.7,10,11.2,"Guardaroba"],[-14,-28,6,3.5,"Archivio"]]]],"visit-w182529608"],
  ["visit-w182529608","San Gimignano · Palazzo e Torre Pellari",[43.46758852,11.04260551],[43.46747444,11.04260551],-0.28,[["PT",[[-17.4,-6.5,11.2,6.5,"Bottega"],[-6.2,-6.5,12,6.5,"Androne"],[5.8,-6.5,7,6.5,"Cucina"],[12.8,-6.5,5.4,6.5,"Dispensa"],[12.8,0,3.6,15.6,"Galleria"],[6.2,-17,12.2,10.5,"Sala dei mercanti"],[-5.9,-12.9,3.1,6.4,"Archivio"],[-2.8,-12.3,7.2,5.8,"Base della torre"]]],["1",[[-17.4,-6.5,11.2,6.5,"Sala dei conti"],[-6.2,-6.5,12,6.5,"Scala"],[5.8,-6.5,7,6.5,"Camera di famiglia"],[12.8,-6.5,5.4,6.5,"Guardaroba"],[12.8,0,3.6,15.6,"Loggia"],[6.2,-17,12.2,10.5,"Salone"],[-5.9,-12.9,3.1,6.4,"Studio"],[-2.8,-12.3,7.2,5.8,"Camera della torre"]]],["2",[[-17.4,-6.5,11.2,6.5,"Alloggio di servizio"],[-6.2,-6.5,12,6.5,"Scala"],[5.8,-6.5,7,6.5,"Stanza da letto"],[12.8,-6.5,5.4,6.5,"Biancheria"],[12.8,0,3.6,15.6,"Ballatoio"],[6.2,-17,12.2,10.5,"Biblioteca"],[-5.9,-12.9,3.1,6.4,"Ripostiglio"],[-2.8,-12.3,7.2,5.8,"Scala della torre"]]],["3",[[-2.8,-12.3,7.2,5.8,"Sala di guardia"]]],["4",[[-2.8,-12.3,7.2,5.8,"Deposito"]]],["5",[[-2.8,-12.3,7.2,5.8,"Scrittoio"]]],["6",[[-2.8,-12.3,7.2,5.8,"Camera alta"]]],["7",[[-2.8,-12.3,7.2,5.8,"Belvedere"]]]],"visit-w182503878"],
  ["visit-w182503878","San Gimignano · Museo di Arte Sacra",[43.46755863,11.04276566],[43.46755273,11.04285567],-0.23,[["PT",[[-10.8,-4.95,4.25,4.95,"Biglietteria"],[-6.55,-4.95,5.6,4.95,"Sala degli argenti"],[-0.95,-4.95,1.35,4.95,"Passaggio"],[0.4,-3.47,9.67,3.47,"Sculture lignee"],[0.4,-6.52,9.67,3.05,"Scala"],[10.07,-6.52,3.5,6.52,"Deposito"]]],["1",[[-10.8,-4.95,4.25,4.95,"Studio di restauro"],[-6.55,-4.95,5.6,4.95,"Madonna della Rosa"],[-0.95,-4.95,1.35,4.95,"Galleria"],[0.4,-3.47,9.67,3.47,"Codici miniati"],[0.4,-6.52,9.67,3.05,"Scala"],[10.07,-6.52,3.5,6.52,"Tessuti liturgici"]]]],"visit-w182521912"],
  ["visit-w182521912","San Gimignano · Alloggi di San Domenico",[43.4675689,11.04566956],[43.46755569,11.04548476],-0.22,[["PT",[[-8,-6.42,8,6.42,"Ingresso sul vicolo"],[-17,-6.6,9,6.6,"Dispensa"],[-21,-7.94,4,7.94,"Disimpegno"],[-33,-6,12,6,"Sala d’ingresso"],[-33,-12.8,6,6.8,"Laboratorio"],[-27,-12.8,6,6.8,"Lavanderia"],[-6.2,-10.65,16,4.23,"Scala"],[-9,-12.24,9,1.59,"Corridoio"],[0,-16.1,7.2,5.45,"Cucina"],[0,-6.42,10.55,3.08,"Sala da pranzo"],[0,-3.34,5,2.06,"Guardaroba"],[-6,-14,6,1.76,"Ripostiglio"]]],["1",[[-8,-6.42,8,6.42,"Pianerottolo"],[-17,-6.6,9,6.6,"Alloggio del custode"],[-21,-7.94,4,7.94,"Bagno"],[-33,-6,12,6,"Soggiorno"],[-33,-12.8,6,6.8,"Camera doppia"],[-27,-12.8,6,6.8,"Camera singola"],[-6.2,-10.65,16,4.23,"Scala"],[-9,-12.24,9,1.59,"Corridoio"],[0,-16.1,7.2,5.45,"Camera da letto"],[0,-6.42,10.55,3.08,"Studio"],[0,-3.34,5,2.06,"Servizi"],[-6,-14,6,1.76,"Armadio"]]],["2",[[-8,-6.42,8,6.42,"Galleria"],[-17,-6.6,9,6.6,"Camera di servizio"],[-21,-7.94,4,7.94,"Bagno"],[-33,-6,12,6,"Sala comune"],[-33,-12.8,6,6.8,"Camera doppia"],[-27,-12.8,6,6.8,"Guardaroba"],[-6.2,-10.65,16,4.23,"Scala"],[-9,-12.24,9,1.59,"Corridoio"],[0,-16.1,7.2,5.45,"Camera da letto"],[0,-6.42,10.55,3.08,"Studio"],[0,-3.34,5,2.06,"Servizi"],[-6,-14,6,1.76,"Biancheria"]]]],"visit-w987397471"],
  ["visit-w987397471","San Gimignano · Complesso di San Domenico",[43.46775968,11.04541981],[43.46777957,11.04569824],-0.18,[["PT",[[-25,-7,8,7,"Portineria"],[-17,-7,17,7,"Ingresso"],[-17,-12,17,5,"Scala ovest"],[-17,-26,17,14,"Refettorio"],[-15,-34,15,8,"Cucina"],[-11,-38,11,4,"Lavanderia"],[0,-38,28,7,"Corridoio nord"],[0,-31,28,5.5,"Scala nord"],[28,-38,22.8,8,"Archivio"],[28,-30,18.6,18,"Ala dei frati"],[28,-12,15.7,8,"Sala capitolare"],[28,-4,21.8,7.5,"Loggia orientale"],[-1,3.5,29,6.5,"Scala sud"],[-1,10,29,12.5,"Basilica"],[28,3.5,19,12.5,"Abside"],[39,16,7,4.5,"Sagrestia"],[0,-25.5,28,4.2,"Portico nord"],[0,-21.3,4,20.8,"Portico ovest"],[4,-21.3,20,20.8,"Chiostro del pozzo"],[24,-21.3,4,20.8,"Portico est"],[-8,-0.5,36,4,"Portico sud"]]],["S1",[[0,-38,28,7,"Cantine"],[0,-31,28,5.5,"Scala delle cantine"],[28,-38,22.8,8,"Magazzino"],[28,-30,18.6,18,"Sotterranei"],[28,-12,15.7,8,"Locale tecnico"],[28,-4,21.8,7.5,"Deposito"]]],["M",[[-17,-7,17,7,"Disimpegno"],[-17,-12,17,5,"Scala ovest"],[-17,-26,17,14,"Camere della foresteria"]]],["1",[[-25,-7,8,7,"Ufficio"],[-17,-7,17,7,"Amministrazione"],[-17,-12,17,5,"Scala della foresteria"],[-17,-26,17,14,"Dormitorio"],[-15,-34,15,8,"Dispensa"],[-11,-38,11,4,"Guardaroba"],[0,-38,28,7,"Celle storiche"],[0,-31,28,5.5,"Galleria nord"],[28,-38,22.8,8,"Biblioteca"],[28,-30,18.6,18,"Camere"],[28,-12,15.7,8,"Studio"],[28,-4,21.8,7.5,"Ballatoio"],[-1,3.5,29,6.5,"Pianerottolo"],[-1,10,29,12.5,"Sala delle volte"],[28,3.5,19,12.5,"Cappella"],[39,16,7,4.5,"Paramenti"]]],["2",[[-1,3.5,29,6.5,"Scala superiore"],[-1,10,29,12.5,"Galleria alta"],[28,3.5,19,12.5,"Archivio storico"],[39,16,7,4.5,"Studio"]]]],"visit-w183962312"],
  ["visit-w183962312","San Gimignano · Porta delle Fonti",[43.4690632,11.0451453],[43.46909885,11.04498557],-0.29,[["PT",[[-1.68,-0.71,3.36,1.42,"Via delle Fonti"]]]],"visit-w952006480"],
  ["visit-w952006480","San Gimignano · Fonti medievali",[43.4690026,11.04633158],[43.46892776,11.04629631],-0.24,[["PT",[[-18.517,-5.204,4.68,2.94,"Lavatoio 1"],[-13.837,-4.553,4.68,2.94,"Lavatoio 2"],[-9.157,-3.903,4.68,2.94,"Lavatoio 3"],[-4.477,-3.252,4.68,2.94,"Lavatoio 4"],[-0.203,-3.143,3.11,2.94,"Vasca in laterizio 1"],[2.907,-3.575,3.11,2.94,"Vasca in laterizio 2"],[6.017,-4.008,3.11,2.94,"Vasca in laterizio 3"],[9.127,-4.44,3.11,2.94,"Vasca in laterizio 4"],[12.237,-4.872,3.11,2.94,"Fonte in pietra 1"],[15.347,-5.305,3.11,2.94,"Fonte in pietra 2"]]]],"visit-w1203067620"],
  ["visit-w1203067620","San Gimignano · Porta San Jacopo",[43.47049134,11.04562058],[43.4705097,11.04579204],-0.25,[["PT",[[-4.475,-1.02,4.83,2.04,"Arco di San Jacopo"],[1.2,-1.02,3.48,2.04,"Arco del monastero"]]],["1",[[-5.12,-0.8,10.22,1.6,"Cavalcavia delle monache"]]]],"visit-w182495737"],
  ["visit-w182495737","San Gimignano · San Jacopo al Tempio",[43.47054831,11.04560103],[43.47057289,11.04577605],-0.23,[["PT",[[-3.54,-3,7.08,3,"Portale dei Templari"],[-3.54,-10,7.08,7,"Navata"],[-3.54,-13.5,7.08,3.5,"Presbiterio"],[-3.54,-15.9,7.08,2.4,"Coro"],[-5.7,-5,2.16,5,"Guardaroba"],[-5.7,-8.8,2.16,3.8,"Sagrestia"]]]],"visit-w182514363"],
  ["visit-w182514363","San Gimignano · Monastero di San Girolamo",[43.47037712,11.04514715],[43.4702626,11.04518445],-0.23,[["Monastero PT",[[-5,-7,10,7,"Accoglienza"],[-16,-7,11,7,"Portineria"],[-20,-7,4,7,"Dispensa"],[-29.6,-7,9.6,7,"Cucina"],[5,-6.8,7,6.8,"Refettorio"],[12,-6.8,7.3,6.8,"Sala dei pellegrini"],[-16,-12.9,10,5.9,"Scala"],[-6,-12.9,8.8,5.9,"Atrio"],[-3,-20.9,6,8,"Loggia del giardino"],[0,-25.6,6,4.7,"Sala di lettura"],[-5,-28.4,5,7.5,"Lavanderia"],[-9,-23.5,4,2.4,"Ripostiglio"],[0,-29,7,3.4,"Corridoio"],[7,-27.1,10.8,2.3,"Galleria"],[2,-35,3,6,"Anticamera"],[2.7,-39.7,3.2,4.7,"Oratorio"]]],["Monastero 1",[[-5,-7,10,7,"Foresteria"],[-16,-7,11,7,"Corridoio delle ospiti"],[-20,-7,4,7,"Guardaroba"],[-29.6,-7,9.6,7,"Camera di famiglia"],[5,-6.8,7,6.8,"Camera doppia"],[12,-6.8,7.3,6.8,"Camera singola"],[-16,-12.9,10,5.9,"Scala"],[-6,-12.9,8.8,5.9,"Pianerottolo"],[-3,-20.9,6,8,"Galleria del chiostro"],[0,-25.6,6,4.7,"Biblioteca"],[-5,-28.4,5,7.5,"Servizi"],[-9,-23.5,4,2.4,"Biancheria"],[0,-29,7,3.4,"Disimpegno"],[7,-27.1,10.8,2.3,"Passaggio"],[2,-35,3,6,"Studio"],[2.7,-39.7,3.2,4.7,"Cappella"]]],["Monastero 2",[[-5,-7,10,7,"Celle"],[-16,-7,11,7,"Dormitorio"],[-20,-7,4,7,"Guardaroba"],[-29.6,-7,9.6,7,"Camera della badessa"],[5,-6.8,7,6.8,"Studio"],[12,-6.8,7.3,6.8,"Archivio"],[-16,-12.9,10,5.9,"Scala"],[-6,-12.9,8.8,5.9,"Pianerottolo"],[-3,-20.9,6,8,"Loggia superiore"],[0,-25.6,6,4.7,"Sala di riunione"],[-5,-28.4,5,7.5,"Servizi"],[-9,-23.5,4,2.4,"Deposito"],[0,-29,7,3.4,"Passaggio"],[7,-27.1,10.8,2.3,"Ballatoio"],[2,-35,3,6,"Vestibolo"],[2.7,-39.7,3.2,4.7,"Sala del silenzio"]]]],"visit-w165386168"],
  ["visit-w165386168","San Gimignano · Chiesa di San Girolamo",[43.4703282,11.044855],[43.47020391,11.04489455],-0.24,[["PT",[[-11.6,-5,12,5,"Portale ogivale"],[-11.6,-15,12,10,"Navata"],[-11.6,-20,12,5,"Altare di Vincenzo Tamagni"],[-12,-25,12.4,5,"Coro delle monache"],[0.4,-8,10.9,8,"Ingresso della foresteria"],[0.4,-20,7,12,"Sala del capitolo"],[0.4,-25,5.4,5,"Sagrestia"],[-16,-20,4.4,5,"Cappella laterale"],[-19,-18.5,3,3,"Deposito"],[2.6,-27.4,3.2,2.4,"Guardaroba"]]]],"visit-w182514023"],
  ["visit-w182514023","San Gimignano · Spedale di Santa Fina",[43.46999992,11.04284561],[43.47011485,11.04280065],-0.22,[["Spedale PT",[[0,-10,14,10,"Vestibolo di Mainardi"],[14,-10,9,2,"Disimpegno"],[14,-8,8,8,"Scala"],[22,-8,11,8,"Sala d’attesa"],[33,-8,12.6,8,"Ambulatorio"],[23,-11,10,3,"Segreteria"],[33,-13,12.6,5,"Infermeria"],[-2,-20,14,10,"Corsia dei pellegrini"],[-4,-29,14,9,"Sala di cura"],[-6,-33.5,16,4.5,"Passaggio"],[4,-38,15,4.5,"Servizi"],[10,-42,9,4,"Lavanderia"],[19,-41,6,7.5,"Magazzino"]]],["Spedale 1",[[0,-10,14,10,"Galleria"],[14,-10,9,2,"Pianerottolo"],[14,-8,8,8,"Scala"],[22,-8,11,8,"Archivio"],[33,-8,12.6,8,"Studio medico"],[23,-11,10,3,"Ufficio"],[33,-13,12.6,5,"Sala del personale"],[-2,-20,14,10,"Corsia grande"],[-4,-29,14,9,"Camere"],[-6,-33.5,16,4.5,"Guardaroba"],[4,-38,15,4.5,"Refettorio"],[10,-42,9,4,"Cucina"],[19,-41,6,7.5,"Dispensa"]]]],"visit-r2430957"],
  ["visit-r2430957","San Gimignano · Convento di Sant’Agostino",[43.47072776,11.04141663],[43.47084346,11.04165252],-0.28,[["Convento PT",[[-37,-7.75,24,20.5,"Giardino del pozzo"],[-13,-11,5.6,35,"Loggia della chiesa"],[-41,-11,4,27.5,"Portico"],[-37,-11,24,3.25,"Galleria est"],[-37,12.75,24,3.75,"Galleria ovest"],[-47,-11,6,15,"Dispensa"],[-47,4,6,12.5,"Cucina"],[-47,16.5,16,10,"Refettorio"],[-31,16.5,10,10,"Sala capitolare"],[-21,16.5,8,10,"Scala"],[-47,-22,17,11,"Biblioteca"],[-30,-22,11,11,"Archivio"],[-19,-22,11.6,11,"Sagrestia"],[-67,-22,20,10,"Lavanderia"]]],["Convento 1",[[-13,-11,5.6,35,"Loggia superiore"],[-41,-11,4,27.5,"Ballatoio"],[-37,-11,24,3.25,"Galleria est"],[-37,12.75,24,3.75,"Galleria ovest"],[-47,-11,6,15,"Foresteria"],[-47,4,6,12.5,"Guardaroba"],[-47,16.5,16,10,"Dormitorio"],[-31,16.5,10,10,"Studio"],[-21,16.5,8,10,"Scala"],[-47,-22,17,11,"Celle dei frati"],[-30,-22,11,11,"Sala di lettura"],[-19,-22,11.6,11,"Camera del priore"],[-67,-22,20,10,"Biancheria"]]]],"visit-q1132860"],
  ["visit-q1132860","San Gimignano · Chiesa di Sant’Agostino",[43.47061757,11.04183305],[43.47075898,11.04170133],-0.29,[["PT",[[-7.3,16,5.8,8,"Cappella di San Bartolo"],[-1.5,16,8.8,8,"Portale maggiore"],[-7.3,8,14.6,8,"Ingresso laterale"],[-7.3,-9,14.6,17,"Navata"],[-7.3,-13,14.6,4,"Presbiterio"],[-7.3,-18.8,4.2,5.8,"Cappella di sinistra"],[-3.1,-18.8,6.2,5.8,"Coro di Sant’Agostino"],[3.1,-18.8,4.2,5.8,"Cappella della Natività"],[-4,-24,6.9,5.2,"Sagrestia"],[2.9,-24,4.4,5.2,"Guardaroba"]]]],"visit-q16540378"],
  ["visit-q16540378","San Gimignano · San Pietro in Forliano",[43.47035972,11.04192898],[43.47032177,11.04180543],-0.29,[["PT",[[-4.63,5.3,9.26,3,"Ingresso"],[-4.63,-3,9.26,8.3,"Navata"],[-4.63,-5.88,9.26,2.88,"Presbiterio"],[-4.63,-8.3,4.63,2.42,"Sagrestia"],[0,-8.3,4.63,2.42,"Guardaroba"]]]],"visit-w949389235"],
  ["visit-w949389235","San Gimignano · Porta San Matteo",[43.47009032,11.04100053],[43.46999276,11.04107444],-0.28,[["PT",[[-1.57,-1.49,3.14,2.98,"Porta sulla Via Francigena"]]]],"visit-w182545129"],
  ["visit-w182545129","San Gimignano · Casa-torre Pesciolini",[43.46860038,11.04266047],[43.46865248,11.04273227],-0.41,[["Pesciolini PT",[[-5.16,0,10.32,6.2,"Androne"],[-2.8,-6.1,2.8,6.1,"Scala"],[-5.16,-6.1,2.36,6.1,"Magazzino"],[0,-2.96,5.16,2.96,"Banco dei mercanti"],[0,-6.1,5.16,3.14,"Dispensa"]]],["Pesciolini 1",[[-5.16,0,10.32,6.2,"Sala dei telai"],[-2.8,-6.1,2.8,6.1,"Scala"],[-5.16,-6.1,2.36,6.1,"Tinture"],[0,-2.96,5.16,2.96,"Scrittoio"],[0,-6.1,5.16,3.14,"Deposito delle stoffe"]]],["Pesciolini 2",[[-5.16,0,10.32,6.2,"Sala da pranzo"],[-2.8,-6.1,2.8,6.1,"Scala"],[-5.16,-6.1,2.36,6.1,"Credenza"],[0,-2.96,5.16,2.96,"Cucina"],[0,-6.1,5.16,3.14,"Camera di servizio"]]],["Pesciolini 3",[[-5.16,0,10.32,6.2,"Sala di famiglia"],[-2.8,-6.1,2.8,6.1,"Scala"],[-5.16,-6.1,2.36,6.1,"Guardaroba"],[0,-2.96,5.16,2.96,"Camera padronale"],[0,-6.1,5.16,3.14,"Studio"]]],["Pesciolini 4",[[-5.16,0,10.32,6.2,"Sala delle bifore"],[-2.8,-6.1,2.8,6.1,"Scala"],[-5.16,-6.1,2.36,6.1,"Biancheria"],[0,-2.96,5.16,2.96,"Camera degli ospiti"],[0,-6.1,5.16,3.14,"Biblioteca"]]],["Pesciolini 5",[[-5.16,0,10.32,6.2,"Belvedere"],[-2.8,-6.1,2.8,6.1,"Scala"],[-5.16,-6.1,2.36,6.1,"Ripostiglio"],[0,-2.96,5.16,2.96,"Laboratorio"],[0,-6.1,5.16,3.14,"Archivio"]]]],"visit-q3669472"],
  ["visit-q3669472","San Gimignano · Chiesa di San Bartolo",[43.46850857,11.04278482],[43.46855947,11.04289122],-0.29,[["PT",[[-3.9,8,7.8,3.9,"Ingresso"],[-3.9,-3,7.8,11,"Navata"],[-3.9,-9,7.8,6,"Presbiterio"],[-3.9,-12.65,4.3,3.65,"Sagrestia"],[0.4,-12.65,3.5,3.65,"Guardaroba"]]]],"visit-w182545043"],
  ["visit-w182545043","San Gimignano · Palazzo della Cancelleria",[43.46841968,11.04293059],[43.46845009,11.04298419],-0.39,[["Cancelleria PT",[[-5.75,0,11.95,5,"Atrio civico"],[-2.8,-5.8,2.8,5.8,"Scala"],[-5,-5.8,2.2,5.8,"Protocollo"],[-5,-8.5,5.35,2.7,"Deposito"],[0,-3,6.2,3,"Sportello"],[6.2,-2.7,7.05,3.7,"Servizi"],[6.2,1,7.05,3.72,"Sala del personale"]]],["Cancelleria 1",[[-5.75,0,11.95,5,"Servizi finanziari"],[-2.8,-5.8,2.8,5.8,"Scala"],[-5,-5.8,2.2,5.8,"Ragioneria"],[-5,-8.5,5.35,2.7,"Archivio contabile"],[0,-3,6.2,3,"Ufficio tecnico"],[6.2,-2.7,7.05,3.7,"Direzione"],[6.2,1,7.05,3.72,"Sala dei progetti"]]],["Cancelleria 2",[[-5.75,0,11.95,5,"Sala delle capriate"],[-2.8,-5.8,2.8,5.8,"Scala"],[-5,-5.8,2.2,5.8,"Ripostiglio"],[-5,-8.5,5.35,2.7,"Archivio storico"],[0,-3,6.2,3,"Cartografia"],[6.2,-2.7,7.05,3.7,"Guardaroba"],[6.2,1,7.05,3.72,"Laboratorio"]]]],"visit-r12819467"],
  ["visit-r12819467","San Gimignano · Arco della Cancelleria",[43.46826971,11.04306887],[43.46836637,11.04298704],-0.23,[["PT",[[-1.16,-1.72,2.32,3.44,"Volta di San Matteo"]]]],"visit-w182534070"],
  ["visit-w182534070","San Gimignano · Torre Pettini",[43.46814152,11.04316233],[43.46817189,11.04324502],-0.38,[["Pettini PT",[[-2.24,1,4.48,1.57,"Androne"],[0.42,-2.57,1.82,3.57,"Bottega"],[-2.24,-2.57,2.66,3.57,"Scala"]]],["Pettini 1",[[-2.24,1,4.48,1.57,"Pianerottolo"],[0.42,-2.57,1.82,3.57,"Deposito delle stoffe"],[-2.24,-2.57,2.66,3.57,"Scala"]]],["Pettini 2",[[-2.24,1,4.48,1.57,"Pianerottolo"],[0.42,-2.57,1.82,3.57,"Banco dei conti"],[-2.24,-2.57,2.66,3.57,"Scala"]]],["Pettini 3",[[-2.24,1,4.48,1.57,"Pianerottolo"],[0.42,-2.57,1.82,3.57,"Dispensa"],[-2.24,-2.57,2.66,3.57,"Scala"]]],["Pettini 4",[[-2.24,1,4.48,1.57,"Pianerottolo"],[0.42,-2.57,1.82,3.57,"Cucina"],[-2.24,-2.57,2.66,3.57,"Scala"]]],["Pettini 5",[[-2.24,1,4.48,1.57,"Pianerottolo"],[0.42,-2.57,1.82,3.57,"Soggiorno"],[-2.24,-2.57,2.66,3.57,"Scala"]]],["Pettini 6",[[-2.24,1,4.48,1.57,"Pianerottolo"],[0.42,-2.57,1.82,3.57,"Camera di famiglia"],[-2.24,-2.57,2.66,3.57,"Scala"]]],["Pettini 7",[[-2.24,1,4.48,1.57,"Pianerottolo"],[0.42,-2.57,1.82,3.57,"Camera di servizio"],[-2.24,-2.57,2.66,3.57,"Scala"]]],["Pettini 8",[[-2.24,1,4.48,1.57,"Pianerottolo"],[0.42,-2.57,1.82,3.57,"Studio"],[-2.24,-2.57,2.66,3.57,"Scala"]]],["Pettini 9",[[-2.24,1,4.48,1.57,"Belvedere"],[0.42,-2.57,1.82,3.57,"Terrazza"],[-2.24,-2.57,2.66,3.57,"Scala"]]]]],
  ["visit-q1117786","San Gimignano · Torri dei Salvucci",[43.4680242,11.04296451],[43.46809185,11.04314785],-0.28,[["Maggiore PT",[[-3.29,1,6.58,1.57,"Androne"],[0.42,-2.57,2.87,3.57,"Custodia"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 1",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Angolo cottura"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 2",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Mezzanino"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 3",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Bagno con doccia"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 4",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Soggiorno"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 5",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Letti a castello"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 6",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Letto a parete"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 7",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Piccola libreria"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 8",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Bagno di servizio"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 9",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Passaggio"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 10",[[-3.29,1,6.58,1.57,"Pianerottolo"],[0.42,-2.57,2.87,3.57,"Cucina alta"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Maggiore 11",[[-3.29,1,6.58,1.57,"Belvedere"],[0.42,-2.57,2.87,3.57,"Terrazza panoramica"],[-3.29,-2.57,3.71,3.57,"Scala"]]],["Minore PT",[[-2.09,1,4.18,1.57,"Androne"],[0.42,-2.57,1.67,3.57,"Banco dei mercanti"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 1",[[-2.09,1,4.18,1.57,"Pianerottolo"],[0.42,-2.57,1.67,3.57,"Magazzino"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 2",[[-2.09,1,4.18,1.57,"Pianerottolo"],[0.42,-2.57,1.67,3.57,"Archivio"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 3",[[-2.09,1,4.18,1.57,"Pianerottolo"],[0.42,-2.57,1.67,3.57,"Dispensa"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 4",[[-2.09,1,4.18,1.57,"Pianerottolo"],[0.42,-2.57,1.67,3.57,"Cucina"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 5",[[-2.09,1,4.18,1.57,"Pianerottolo"],[0.42,-2.57,1.67,3.57,"Sala di famiglia"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 6",[[-2.09,1,4.18,1.57,"Pianerottolo"],[0.42,-2.57,1.67,3.57,"Camera"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 7",[[-2.09,1,4.18,1.57,"Pianerottolo"],[0.42,-2.57,1.67,3.57,"Guardaroba"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 8",[[-2.09,1,4.18,1.57,"Pianerottolo"],[0.42,-2.57,1.67,3.57,"Camera di servizio"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 9",[[-2.09,1,4.18,1.57,"Pianerottolo"],[0.42,-2.57,1.67,3.57,"Studio"],[-2.09,-2.57,2.51,3.57,"Scala"]]],["Minore 10",[[-2.09,1,4.18,1.57,"Belvedere"],[0.42,-2.57,1.67,3.57,"Altana"],[-2.09,-2.57,2.51,3.57,"Scala"]]]]],
  ["visit-q3995257","San Gimignano · Torre Rognosa",[43.46779907,11.04324411],[43.46784506,11.04348345],-0.33,[["PT",[[-1.94,1,3.88,1.57,"Ingresso"],[0.42,-2.57,1.52,3.57,"Custodia"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["1",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Cancelleria"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["2",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Archivio"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["3",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Galleria del palazzo"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["4",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Camera del custode"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["5",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Terrazza"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["6",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Ripostiglio"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["7",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Cella occidentale"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["8",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Cella alta"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["9",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Magazzino"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["10",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Sala dei pesi"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["11",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Stanza delle funi"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["12",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Sala dei rintocchi"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["13",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Sottocampana"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["14",[[-1.94,1,3.88,1.57,"Pianerottolo"],[0.42,-2.57,1.52,3.57,"Cella campanaria"],[-1.94,-2.57,2.36,3.57,"Scala"]]]],"visit-q3891678"],
  ["visit-q3891678","San Gimignano · Palazzo vecchio del Podestà",[43.46773655,11.04326693],[43.46779864,11.04359003],-0.16,[["PT",[[-2.7,2.91,10.2,6.88,"Voltone"],[-7.5,5.455,4.8,4.34,"Vestibolo della torre"],[-2.7,-5.4,10.2,8.32,"Teatro dei Leggieri"],[-2.7,-10.06,10.2,4.66,"Palcoscenico"],[-2.7,-11.48,10.2,1.42,"Dietro le quinte"],[-7.19,-5.86,4.44,6.15,"Camerini"]]],["1",[[-7.17,5.45,14.53,4,"Galleria del Podestà"]]]],"visit-q3995257"],
  ["visit-q1014472","San Gimignano · Piazza della Cisterna",[43.46733998,11.04370895],[43.46743879,11.04380799],-0.18,[["PT",[[-3.6,-3.6,7.2,7.2,"Gradini della cisterna"]]]],"visit-q3995411"],
  ["visit-q3995745","San Gimignano · Torri degli Ardinghelli",[43.46756139,11.04357815],[43.46756139,11.04338008],-0.34,[["Ardinghelli PT",[[-1.94,1,3.88,1.57,"Androne"],[0.42,-2.57,1.52,3.57,"Banco dei cambi"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["Ardinghelli 1",[[-1.94,1,3.88,1.57,"Scala"],[0.42,-2.57,1.52,3.57,"Archivio"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["Ardinghelli 2",[[-1.94,1,3.88,1.57,"Scala"],[0.42,-2.57,1.52,3.57,"Studio"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["Ardinghelli 3",[[-1.94,1,3.88,1.57,"Scala"],[0.42,-2.57,1.52,3.57,"Dispensa"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["Ardinghelli 4",[[-1.94,1,3.88,1.57,"Scala"],[0.42,-2.57,1.52,3.57,"Camera di famiglia"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["Ardinghelli 5",[[-1.94,1,3.88,1.57,"Scala"],[0.42,-2.57,1.52,3.57,"Camera di servizio"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["Ardinghelli 6",[[-1.94,1,3.88,1.57,"Scala"],[0.42,-2.57,1.52,3.57,"Belvedere"],[-1.94,-2.57,2.36,3.57,"Scala"]]],["Pellari PT",[[-2.37,1,4.74,1.57,"Ingresso"],[0.42,-2.57,1.9500000000000002,3.57,"Bottega"],[-2.37,-2.57,2.79,3.57,"Scala"]]],["Pellari 1",[[-2.37,1,4.74,1.57,"Scala"],[0.42,-2.57,1.9500000000000002,3.57,"Scrittoio"],[-2.37,-2.57,2.79,3.57,"Scala"]]],["Pellari 2",[[-2.37,1,4.74,1.57,"Scala"],[0.42,-2.57,1.9500000000000002,3.57,"Sala dei mercanti"],[-2.37,-2.57,2.79,3.57,"Scala"]]],["Pellari 3",[[-2.37,1,4.74,1.57,"Scala"],[0.42,-2.57,1.9500000000000002,3.57,"Camera"],[-2.37,-2.57,2.79,3.57,"Scala"]]],["Pellari 4",[[-2.37,1,4.74,1.57,"Scala"],[0.42,-2.57,1.9500000000000002,3.57,"Guardaroba"],[-2.37,-2.57,2.79,3.57,"Scala"]]]],"visit-q3836429"],
  ["visit-q3995411","San Gimignano · Torre del Diavolo",[43.46741151,11.04390607],[43.4675724,11.04392831],-0.32,[["PT",[[-3.19,0.18,6.38,4.32,"Vicolo dell’Oro"],[-0.11,-4.5,3.3,4.68,"Bottega del battiloro"],[-3.19,-4.5,3.08,4.68,"Scala"]]],["1",[[-3.19,0.18,6.38,4.32,"Loggia"],[-0.11,-4.5,3.3,4.68,"Deposito"],[-3.19,-4.5,3.08,4.68,"Scala"]]],["2",[[-3.19,0.18,6.38,4.32,"Sala delle mensole"],[-0.11,-4.5,3.3,4.68,"Studio"],[-3.19,-4.5,3.08,4.68,"Scala"]]],["3",[[-3.19,0.18,6.38,4.32,"Sala del camino"],[-0.11,-4.5,3.3,4.68,"Dispensa"],[-3.19,-4.5,3.08,4.68,"Scala"]]],["4",[[-3.19,0.18,6.38,4.32,"Camera padronale"],[-0.11,-4.5,3.3,4.68,"Guardaroba"],[-3.19,-4.5,3.08,4.68,"Scala"]]],["5",[[-3.19,0.18,6.38,4.32,"Sala alta"],[-0.11,-4.5,3.3,4.68,"Camera di servizio"],[-3.19,-4.5,3.08,4.68,"Scala"]]],["6",[[-3.19,0.18,6.38,4.32,"Altana"],[-0.11,-4.5,3.3,4.68,"Ripostiglio"],[-3.19,-4.5,3.08,4.68,"Scala"]]]],"visit-q3361335"],
  ["visit-q3361335","San Gimignano · Palazzo Tortoli-Treccani",[43.46745215,11.04401902],[43.46732524,11.04411201],-0.26,[["PT",[[-4.1,0,8.2,6,"Loggia delle stoffe"],[0.5,-6,3.6,6,"Laboratorio"],[-2.22,-6,2.72,6,"Scala"],[-4.1,-6,1.88,6,"Magazzino"]]],["1",[[-4.1,0,8.2,6,"Sala delle bifore"],[0.5,-6,3.6,6,"Studio"],[-2.22,-6,2.72,6,"Scala"],[-4.1,-6,1.88,6,"Archivio"]]],["2",[[-4.1,0,8.2,6,"Salotto"],[0.5,-6,3.6,6,"Camera padronale"],[-2.22,-6,2.72,6,"Scala"],[-4.1,-6,1.88,6,"Guardaroba"]]],["3",[[-4.1,0,8.2,6,"Soffitta"],[0.5,-6,3.6,6,"Camera di servizio"],[-2.22,-6,2.72,6,"Scala"],[-4.1,-6,1.88,6,"Lavanderia"]]]],"visit-q3661162"],
  ["visit-q3661162","San Gimignano · Casa Salvestrini · Albergo Cisterna",[43.46739251,11.04385755],[43.46726613,11.0439351],-0.29,[["PT",[[-4.1,0,8.2,6,"Ricevimento"],[0.5,-6,3.6,6,"Cucina"],[-2.22,-6,2.72,6,"Scala"],[-4.1,-6,1.88,6,"Deposito"]]],["1",[[-4.1,0,8.2,6,"Sala della colazione"],[0.5,-6,3.6,6,"Dispensa"],[-2.22,-6,2.72,6,"Scala"],[-4.1,-6,1.88,6,"Biancheria"]]],["2",[[-4.1,0,8.2,6,"Salotto"],[0.5,-6,3.6,6,"Camera 201"],[-2.22,-6,2.72,6,"Scala"],[-4.1,-6,1.88,6,"Bagno"]]],["3",[[-4.1,0,8.2,6,"Biblioteca"],[0.5,-6,3.6,6,"Camera 301"],[-2.22,-6,2.72,6,"Scala"],[-4.1,-6,1.88,6,"Bagno"]]],["4",[[-4.1,0,8.2,6,"Sala mansardata"],[0.5,-6,3.6,6,"Camera 401"],[-2.22,-6,2.72,6,"Scala"],[-4.1,-6,1.88,6,"Lavanderia"]]]],"visit-q3890735"],
  ["visit-q3890735","San Gimignano · Palazzo Razzi",[43.46737596,11.04377608],[43.46723668,11.04384595],-0.21,[["PT",[[-2.4,0,4.8,6.55,"Salone"],[0.5,-6.5,1.9,6.5,"Ufficio"],[-2.4,-6.5,2.9,6.5,"Scala"]]],["1",[[-2.4,0,4.8,6.55,"Sala di famiglia"],[0.5,-6.5,1.9,6.5,"Dispensa"],[-2.4,-6.5,2.9,6.5,"Scala"]]],["2",[[-2.4,0,4.8,6.55,"Camera"],[0.5,-6.5,1.9,6.5,"Guardaroba"],[-2.4,-6.5,2.9,6.5,"Scala"]]]],"visit-q3995347"],
  ["visit-q3995162","San Gimignano · Torre Chigi",[43.4679072,11.0432903],[43.4679566,11.0434082],-0.34,[["PT",[[-1.99,0.05,3.98,3,"Ingresso"],[-1.99,-2.65,3.98,2.7,"Archivio"]]]],"visit-q3836429"],
  ["visit-q3995365","San Gimignano · Torre dei Cugnanesi",[43.4669623,11.0429158],[43.4670475,11.0429549],-0.2,[["PT",[[-3.15,0.07,6.3,3.18,"Androne"],[-3.14,-3.01,3.14,3.12,"Dispensa"],[0,-3.01,3.14,3.12,"Studio di famiglia"]]]],"visit-q3995347"],
  ["visit-q3995347","San Gimignano · Torre dei Becci",[43.467427,11.04352],[43.467127,11.0434826],-0.48,[],"visit-q3621762"],
  ["visit-q3621762","San Gimignano · Arco dei Becci",[43.46722505,11.04337144],[43.46714178,11.04334557],-0.16,[["PT",[[-0.85,-2,2.98,4,"Volta di San Giovanni"]]]],"visit-q3836429"],
  ["visit-q3836429","San Gimignano · Loggia del Comune",[43.467753,11.043375],[43.467615,11.043361],-0.17,[["PT",[[-6.85,-4,6.85,8,"Arcata orientale"],[0,-4,6.85,8,"Campata della Madonna"]]]],"san-gimignano-torre"],
  ["visit-w89583606","Delhi · Khan Shahid Tomb",[28.518497,77.1874433],[28.518385,77.1874433],-0.055,[["Garden tomb",[[6,2.6,5.8,10.9,"West terrace"],[-11.8,2.6,5.8,10.9,"East terrace"],[-11.8,-13,23.6,6.4,"Grave court"],[4.6,-6.6,7.2,9.2,"West garden"],[-11.8,-6.6,7.2,9.2,"East garden"],[-6,2.6,12,8.4,"Garden walk"],[-5.3,13.6,10.6,1.2,"Landing"],[2.5,14.8,2.8,4.6,"West stair"],[-5.3,14.8,2.8,4.6,"East stair"],[-2.8,11,5.6,3.8,"Entrance pavilion"],[-4.6,-6.6,9.2,9.2,"Tomb chamber"]]]],"visit-w89583599"],
  ["visit-w89583599", "Delhi · Tomb of Balban", [28.5194774, 77.18875], [28.519675, 77.18875552], -0.07, [["Ruins", [[-8, -8, 16, 16, "Threshold"], [6.9, -4, 7.1, 8, "East chamber"], [-14, -4, 7.1, 8, "West chamber"], [-6.9, -6.9, 13.8, 13.8, "Central chamber"]]]], "visit-w89583596"],
  ["visit-w89583596", "Delhi · Jamali Kamali Mosque", [28.51945469, 77.18729085], [28.5194572, 77.187025], -0.12, [["Prayer hall", [[-19.54, -4, 2.14, 9.6, "South stair"], [10.8, -5.6, 6.6, 2.98, "Prayer mat store"], [-17.4, -5.6, 6.6, 2.98, "Caretaker’s room"], [10.8, -2.62, 6.6, 8.22, "North end bay"], [-17.4, -2.62, 6.6, 8.22, "South end bay"], [4.2, -5.6, 6.6, 11.2, "North arcade"], [-10.8, -5.6, 6.6, 11.2, "South arcade"], [-4.2, -5.6, 8.4, 11.2, "Central bay"]]], ["Roof terrace", [[-17.4, -5.6, 34.8, 11.2, "Terrace"], [-19.54, -5.6, 2.14, 2.8, "South landing"]]]], "visit-n1038393170"],
  ["visit-n1038392833", "Delhi · Mehrauli Garden Tombs", [28.52069147, 77.18333515], [28.5210119, 77.1832837], -0.16, [["Enclosure", [[-6, 19, 3, 6, "West vestibule"], [3, 19, 3, 6, "East vestibule"], [-15, 25, 30, 7, "Forecourt"], [-15, -8, 30, 17, "North court"], [-19, -7, 4, 37, "West passage"], [15, -7, 4, 37, "East passage"], [-1.65, 25, 3.3, 6, "South stair"], [-13, 3, 2, 6, "West stair"], [11, 3, 2, 6, "East stair"], [-3, 19, 6, 6, "Vaulted chamber"], [-5.49, -5.49, 10.98, 10.98, "Domed tomb"]]], ["Memorial garden", [[-3.3, 9, 6.6, 16, "Terrace"], [-15, 9, 11.7, 16, "West graves"], [3.3, 9, 11.7, 16, "East graves"], [-3.3, 13.7, 6.6, 6.6, "Chhatri"]]]], "visit-q7286369"],
  ["visit-q7286369", "Delhi · Rajon ki Baoli", [28.520496, 77.183385], [28.5203195, 77.183436], -0.28, [["Garden court", [[27, -6, 1.6, 13, "Roof stair"], [11, -6, 11, 18, "Mosque courtyard"], [22, -4.85, 4.85, 15.7, "Prayer hall"], [13, 3, 6.4, 6.4, "Tomb pavilion"], [-11, -20, 22, 7, "Well head"], [-11, -13, 4.4, 27, "East terrace"], [6.6, -13, 4.4, 27, "West terrace"], [-11, 14, 22, 2.8, "North entrance"]]], ["Mosque roof", [[26.85, 4.55, 1.75, 2.45, "Stair landing"], [22, -4.85, 4.85, 15.7, "Mosque roof"]]], ["Arcade", [[6.6, -17.6, 4, 30, "West cloister"], [-10.6, -17.6, 4, 30, "East cloister"], [5.6, -11.6, 1, 19.8, "West ledge 1"], [-6.6, -11.6, 1, 19.8, "East ledge 1"], [-6.6, -13, 13.2, 1.4, "Crossing 1"], [-6.6, -17.6, 13.2, 4.6, "Arcade"], [-6.6, 8.2, 13.2, 5.8, "Stair 1"]]], ["South gallery", [[4.6, -11.6, 1, 14.0, "West ledge 2"], [-5.6, -11.6, 1, 14.0, "East ledge 2"], [-5.6, -13, 11.2, 1.4, "Crossing 2"], [-5.6, -17.6, 11.2, 4.6, "South gallery"], [-5.6, 2.3999999999999995, 11.2, 5.8, "Stair 2"]]], ["Well passage", [[3.5999999999999996, -11.6, 1, 8.2, "West ledge 3"], [-4.6, -11.6, 1, 8.2, "East ledge 3"], [-4.6, -13, 9.2, 1.4, "Crossing 3"], [-4.6, -17.6, 9.2, 4.6, "Well passage"], [-4.6, -3.3999999999999995, 9.2, 5.8, "Stair 3"]]], ["Reservoir", [[-3.5999999999999996, -13, 7.199999999999999, 4.6, "Pool"], [-3.5999999999999996, -17.6, 7.199999999999999, 4.6, "Reservoir"], [-3.5999999999999996, -9.2, 7.199999999999999, 5.8, "Stair 4"]]]], "visit-n6835463097"],
  ["visit-n6835463097", "Delhi · Mehrauli Terminal", [28.521479, 77.182879], [28.5215556, 77.18290545], -0.11, [["Mehrauli Terminal", [[9, 30, 4, 3.2, "Kiosk"], [-5.2, -25, 3.4, 6, "East washroom"], [-8.6, -25, 3.4, 6, "West washroom"], [-7.5, -35, 4.6, 4, "Accessible washroom"], [-0.1, -50, 7.6, 3, "Pass office"], [-0.1, -47, 7.6, 3.6, "Pass counter"], [30.3, -21, 3.2, 27, "East platform"], [5, -35, 3.2, 28, "West platform"], [-2.7, -6.3, 2.4, 2, "Drinking water"], [0, -3, 3.6, 2.4, "Dispatch"], [-3.6, -3, 3.6, 2.4, "Staff office"], [-3.6, -0.6, 7.2, 3.6, "Information hall"]]]], "visit-w351407387"],
  ["visit-w351407387", "Delhi · Mehrauli Post Office", [28.5209988, 77.182245], [28.52084945, 77.1821746], -0.12, [["Post office", [[2.9, -4, 2.1, 3.1, "Service passage"], [5, 6, 3.9, 3.7, "Landing"], [-8.9, -0.9, 13.9, 10.6, "Postal hall"], [5, -4, 3.9, 10, "Stair hall"], [2.9, -9.7, 6, 5.7, "Dispatch"], [-2.9, -9.7, 5.8, 8.8, "Sorting room"], [-8.9, -9.7, 6, 8.8, "Parcel room"]]], ["Postal administration", [[2.9, -4, 2.1, 3.1, "Service passage"], [5, 6, 3.9, 3.7, "Landing"], [-8.9, -0.9, 13.9, 10.6, "Accounts"], [5, -4, 3.9, 10, "Stair hall"], [2.9, -9.7, 6, 5.7, "Postmaster’s office"], [-2.9, -9.7, 5.8, 8.8, "Records"], [-8.9, -9.7, 6, 8.8, "Staff kitchen"]]], ["Roof terrace", [[-8.9, -9.7, 17.8, 19.4, "Roof walk"], [-8, -8, 4.5, 4.5, "Tank platform"], [5, -4, 3.9, 10, "Stair head"]]]], "visit-w1327864113"],
  ["visit-w1327864113", "Delhi · Gandhak Ki Baoli", [28.520675, 77.181674], [28.5208506, 77.1816515], -0.26, [["Dargha Road", [[-5.5, -19.4, 11, 4.4, "Gallery terrace"], [-5.5, 18, 11, 2, "Entry court"]]], ["Pillared gallery", [[4.55, -15, 0.95, 27.2, "East ledge 1"], [-5.5, -15, 0.95, 27.2, "West ledge 1"], [-5.5, -15, 11.0, 1.2, "Crosswalk 1"], [-5.5, -19.4, 11.0, 4.4, "Pillared gallery"], [-5.5, 12.2, 11.0, 5.8, "Flight 1"]]], ["Upper passage", [[3.5999999999999996, -15, 0.95, 21.4, "East ledge 2"], [-4.55, -15, 0.95, 21.4, "West ledge 2"], [-4.55, -15, 9.1, 1.2, "Crosswalk 2"], [-4.55, -19.4, 9.1, 4.4, "Upper passage"], [-4.55, 6.3999999999999995, 9.1, 5.8, "Flight 2"]]], ["Middle passage", [[2.6500000000000004, -15, 0.95, 15.6, "East ledge 3"], [-3.6, -15, 0.95, 15.6, "West ledge 3"], [-3.6, -15, 7.2, 1.2, "Crosswalk 3"], [-3.6, -19.4, 7.2, 4.4, "Middle passage"], [-3.6, 0.6000000000000005, 7.2, 5.8, "Flight 3"]]], ["Lower passage", [[1.7, -15, 0.95, 9.799999999999999, "East ledge 4"], [-2.65, -15, 0.95, 9.799999999999999, "West ledge 4"], [-2.65, -15, 5.3, 1.2, "Crosswalk 4"], [-2.65, -19.4, 5.3, 4.4, "Lower passage"], [-2.65, -5.2, 5.3, 5.8, "Flight 4"]]], ["Well chamber", [[-1.7, -15, 3.4, 4, "Basin"], [-1.7, -19.4, 3.4, 4.4, "Well chamber"], [-1.7, -11.0, 3.4, 5.8, "Flight 5"]]]], "visit-w601731295"],
  ["visit-w818709476", "Delhi · Mehrauli Rose Garden", [28.5220163, 77.1884446], [28.5221498, 77.1885053], -0.2, [["Rose Garden", [[2, 2, 28, 38, "Gold beds"], [-30, 2, 28, 38, "Coral beds"], [2, -40, 28, 38, "Ivory beds"], [-30, -40, 28, 38, "Damask beds"], [2, -2, 28, 4, "East walk"], [-30, -2, 28, 4, "Lake walk"], [-2, -40, 4, 80, "Central walk"]]]], "visit-n12285047834"],
  ["visit-n12285047834", "Delhi · Chaumukha Darwaza", [28.5233104, 77.1874417], [28.5234721, 77.1874417], -0.12, [["Four gateways", [[-5, 6, 2, 9, "Wall stair"], [2, -6, 4, 4, "Staff room"], [-6, -6, 4, 4, "Store"], [2, 2, 4, 4, "Porter’s room"], [-6, 2, 4, 4, "Watch room"], [2, -2, 4, 4, "East arch"], [-6, -2, 4, 4, "West arch"], [-2, -6, 4, 4, "North arch"], [-2, 2, 4, 4, "South arch"], [-2, -2, 4, 4, "Crossing"]]], ["Rampart", [[-6, -6, 12, 8, "Wall walk"], [-6, 2, 12, 4, "South landing"]]]], "visit-n1038392885"],
  ["visit-n1038392885", "Delhi · Metcalfe Guest House", [28.5228874, 77.1863076], [28.5230419, 77.1863121], -0.15, [["Interpretation Centre", [[-1.1, -11.2, 2.2, 3.6, "Bath steps"], [11.5, 0, 2.7, 7.6, "Service court"], [9.3, 0, 2.2, 7.6, "Terrace stair"], [9.3, -3.9, 4.9, 3.9, "Pantry"], [9.3, -7.6, 4.9, 3.7, "Staff room"], [-4.6, -3.4, 9.2, 6.8, "Conservation"], [4.6, -3.4, 4.7, 6.8, "Ecology"], [-9.3, -7.6, 18.6, 4.2, "Zikr-e-Delhi"], [-9.3, -3.4, 4.7, 6.8, "Sufiyana"], [-9.3, 3.4, 18.6, 4.2, "Kahani Delhi Ki"]]], ["Plunge bath", [[-3.6, -14.3, 7.2, 3.1, "Plunge bath"], [-1.1, -11.2, 2.2, 3.6, "Bath stair"]]], ["Terrace", [[9.3, -7.6, 4.9, 5.6, "Staff terrace"], [-4.6, -7.6, 9.2, 4.2, "North parapet"], [-9.3, -7.6, 4.7, 11, "West terrace"], [-9.3, 3.4, 13.9, 4.2, "South parapet"], [4.6, -7.6, 4.7, 15.2, "East terrace"], [9.3, -2, 2.2, 2, "Landing"]]], ["Upper roof", [[-4.6, -3.4, 9.2, 6.8, "Gateway roof"], [-1.2, 3.4, 2.4, 2.6, "Roof steps"]]]], "visit-w1136105953"],
  ["visit-n12979172393", "Delhi · Mehrauli Park Ticket Office", [28.52166, 77.187536], [28.521744, 77.187536], -0.13, [["Ticket office", [[-2.9, 2.8, 5.8, 1.7, "Veranda"], [0.52, -2.8, 2.38, 2.38, "Service store"], [-2.9, -2.8, 3.42, 2.38, "Staff room"], [-2.9, -0.42, 5.8, 3.22, "Ticket counter"]]]], "visit-w1136105953"],
  ["visit-w1136105953", "Delhi · Metcalfe Boat House", [28.52250261, 77.187465], [28.52250261, 77.187617], -0.17, [["Water level", [[4.65, -2.2, 28.8, 4.4, "South arches"], [-16.65, -2.2, 12, 4.4, "North arches"], [-4.65, -2.2, 9.3, 4.4, "Undercroft"], [4.35, -7.44, 1.64, 5.44, "South quay"], [-5.99, -7.44, 1.64, 5.44, "North quay"], [-5.99, -8.9, 11.98, 1.46, "Landing"]]], ["Boat house", [[4.65, -2.2, 28.8, 4.4, "South carriageway"], [5.4, 0.32, 7.5, 1.46, "Roof stair"], [-16.65, -2.2, 12, 4.4, "North carriageway"], [-4.65, 2.46, 9.3, 4.98, "Garden steps"], [-4.35, -7.44, 8.7, 4.98, "Lake steps"], [2.56, -2.46, 2.09, 4.92, "South passage"], [-4.65, -2.46, 2.09, 4.92, "North passage"], [-2.56, -2.46, 5.12, 4.92, "Dovecote"]]], ["Parapet", [[-4.65, -2.51, 1.99, 5.02, "North roof"], [4.65, 0.32, 0.75, 1.46, "Roof landing"], [2.66, -2.51, 1.99, 5.02, "Stair head"], [-2.66, -2.51, 5.32, 5.02, "Roof walk"]]]], "visit-w601731295"],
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
// The YC campus streams with the Dev visit tile. Face the 560 entrance from 20th Street.
const ycOffice={...walk('yc104','San Francisco · Y Combinator',
  [37.760694,-122.38605],[37.760739,-122.386054],-.14),
  buildingId:'yc104',category:'Offices',aliases:'yc ycombinator pier 70 dogpatch 560 20th street sf'};
// Third Street sidewalk approaches. The numbered bays are estimated
// game suites, not claims about the tenants on a real business license.
const thirdWalks=[
  ["sf-pierpoint-retail-3","Third 1",[37.7692978,-122.3891338],[37.7692994,-122.3891065]],
  ["sf-pierpoint-retail-2","Third 2",[37.7693336,-122.3891372],[37.7693352,-122.3891099]],
  ["sf-pierpoint-retail-1","Third 3",[37.7693832,-122.3891418],[37.7693848,-122.3891145]],
  ["sf-pierpoint-single-3","Third 4",[37.7694113,-122.3891444],[37.7694129,-122.3891171]],
  ["sf-pierpoint-single-2","Third 5",[37.7695265,-122.3891551],[37.7695281,-122.3891279]],
  ["sf-pierpoint-single-1","Third 6",[37.7696123,-122.3891631],[37.7696139,-122.3891359]],
  ["sf-pierpoint-lane-west","Pierpoint 1",[37.7697146,-122.3891013],[37.769693,-122.3890992]],
  ["sf-pierpoint-lane-east","Pierpoint 2",[37.7697296,-122.3888434],[37.7697081,-122.3888413]],
  ['sf-muni-chase','T Third · UCSF / Chase Center',[37.768182,-122.3890658],[37.768255,-122.389263]],
  ['sf-muni-mariposa','T Third · UCSF Medical Center',[37.7642384,-122.3886908],[37.764257,-122.388865]],
  ['sf-muni-20th','T Third · 20th Street',[37.7603846,-122.3884068],[37.760385,-122.388558]],
  ['sf-blendsville','Blendsville Barbershop',[37.7597165,-122.388283],[37.7597185,-122.3882505]],
  ['sf-letterform-archive','Letterform Archive',[37.7601614,-122.3884054],[37.7601634,-122.388373]],
  ['sf-domaine','Domaine SF',[37.7599795,-122.3883084],[37.7599815,-122.388276]],
  ['sf-plant-dogpatch','The Plant Cafe Organic',[37.7598947,-122.3883003],[37.7598967,-122.3882679]],
  ['sf-neighbor-bakehouse','Neighbor Bakehouse',[37.7596,-122.3882818],[37.7596,-122.388219]]
].map(([id,name,loc,look])=>({...walk(id,'San Francisco · '+name,loc,look,-.06),
  parentId:'sf-mission-bay',aliases:id==='sf-blendsville'?'blendsville barber shop dogpatch 2341 third street':id==='sf-letterform-archive'?'letterform archive typography gallery 2325 2339 3rd street 4r american industrial center dogpatch':
    id==='sf-domaine'?'domaine sf 2331 third street dogpatch wine':
    id==='sf-plant-dogpatch'?'the plant cafe organic 2335 third street dogpatch catering':id==='sf-neighbor-bakehouse'?
    'neighbor bakehouse neighbors bake house neighbor’s bakehouse dogpatch bakery 2343 third street 2343 3rd st':name+' mission bay third street'}));
const extraVisits=monumentWalks.length?[
  ycOffice,
  ...thirdWalks,
  walk('jpl186','JPL · Jet Propulsion Laboratory',[34.19894511,-118.17534506],[34.19894511,-118.17526191],-.09),
  {...walk('ny-ground-zero',t('atlas.groundZero','New York · Ground Zero · 9/11 Memorial'),
    [40.711879,-74.013383],[40.712145,-74.013185],.18),
    aliases:'ground zero 9/11 911 september 11 national memorial world trade center wtc reflecting absence lower manhattan zona cero 11-s'},
  ...districtStops,
  ...monumentWalks.map(([,stop])=>{
    const site=companionWalks.get(stop.areaId);
    return {...site,name:stop.name.split(' · ')[0]+' · '+site.name};
  }),
  walk('delhi-iltutmish','Delhi · Tomb of Iltutmish',[28.525202,77.184790],[28.5251747,77.1845557],-.18),
  // West limestone apron, looking between the serpent hoop and the north sanctuary.
  walk('itza-court','Chichén Itzá · Great Ball Court',[20.68427889,-88.57023948],[20.68452386,-88.57015980],-.092),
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
import {redwoodSquare} from './search.js';
// Oak Grove Drive sidewalk, looking back at the east relief panels.
const lchs=monumentWalks.length?walk('visit-q16893814','La Cañada Flintridge · La Cañada High School',
  [34.19300395,-118.17840278],[34.19307494,-118.17859590],-.19):null;
// Lucky can depart before the artwork detail page loads.
const monumentPitch={
  'donau-107803504':-.425,'bohemia-kafka':-.31,'iberia-maman':-.1215062,
  'lusitania-pessoa':.174522,'maple-trois-disques':-.52,'deccan-614681966':-.775,'siam-muang':-.476001
};
const artWalks=monumentCities.map(([city,aliases,id,name,loc,,art])=>[
  city,routeWalk(id,name,{loc,look:art,yaw:bearing(loc,art),view:{art,pitch:monumentPitch[id]}}),aliases
]);
artWalks.push(['buenos-aires',routeWalk('buenos-aires-obelisco','Buenos Aires · Obelisco',
  authored.find(p=>p.artId==='buenos-aires-obelisco')),'Obelisco de Buenos Aires']);
artWalks.push([mcmaster.city,mcmaster,'McMaster|McMaster University Hamilton|Hamilton Ontario|McMaster University Canada']);
const areaWalks=[
  ['louvain-la-neuve',{...uclouvain,yaw:bearing(uclouvain.loc,uclouvain.look)}],
  ...artWalks,
  ['la-canada-flintridge',lchs],
  ['meyrin',walk('cern-globe',t('atlas.cernGlobe','CERN · Globe of Science and Innovation'),[46.2336541,6.0552853],[46.2339824,6.0557302],-.19)],
  ['holmdel',walk('holmdel-horn',t('atlas.holmdelHorn','Holmdel · Horn Antenna'),[40.3909383,-74.1846496],[40.3907217,-74.1848427],-.09)],
  ['jodrell-bank',walk('jodrell-lovell',t('atlas.lovellTelescope','Jodrell Bank · Lovell Telescope'),[53.23612331,-2.30680687],[53.2365,-2.308],-.28)],
  [redwoodSquare.id,{...walk(redwoodSquare.id,redwoodSquare.name,redwoodSquare.loc,
    redwoodSquare.look,redwoodSquare.pitch),tier:0}],
  ['jerusalem',jaffaGate],
  ...taiwanPlaces.map(stop=>[stop.city,stop]),
  ['antarctica',routeWalk(erebus.siteId,erebus.name,erebus)],
  ['machu-picchu',routeWalk(machuPicchu.siteId,machuPicchu.name,machuPicchu)],
  ...monumentWalks,
  ['pyongyang',mansudaeWalk],
  // North footway on the Day 1 side. Look south-southeast across the
  // two foreground domes. Keep the independent street-address search.
  ['seattle',walk('amazon-spheres',t('map.amazonCampus','Seattle · Amazon Campus'),[47.616129592,-122.339507996],[47.615717266,-122.339364073],-.36)],
  ['berkeley',{...walk('uc-berkeley','UC Berkeley · Memorial Glade',[37.873015,-122.259835],[37.872060,-122.257832],-.154386),tier:0}],
  ['fuzhou',landmarkWalk('fuzhou-wuyi',t('atlas.fuzhouWuyi','Fuzhou · Wuyi Square'),'fuzhou-wuyi'),'fuzhou fujian china wuyi square 福州 福建 五一广场 三山一水'],
  ['huzhou',routeWalk('huzhou-qiusong',wangResidence?.name,wangResidence)],
  ['shanghai',routeWalk(bund.siteId,bund.name,bund)],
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
  // Keep the dome in frame and the front basins beside the character.
  ['istanbul',walk('istanbul-109874498','Istanbul · Sultanahmet Square',[41.00724300,28.97657060],[41.00712480,28.97670030],-.145)],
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
// Draw each physical start once per round. Persist only public destination IDs.
// The member cursor outlives the round so large directories never dominate it.
const luckyKey='world.lucky.ids.v1',memberKey='world.lucky.members.v1';
function readLucky(key){
  try{
    const ids=JSON.parse(sessionStorage.getItem(key));
    if(Array.isArray(ids))return ids.filter(id=>typeof id==='string');
  }catch{}
  return [];
}
let luckyIds,memberIds;
function luckyStop(centers,here,partial){
  luckyIds??=readLucky(luckyKey);
  memberIds??=readLucky(memberKey);
  const groups=new Map(),byId=new Map();
  for(const stop of centers){
    const key=stop.loc.join(',');
    if(!groups.has(key))groups.set(key,[]);
    const group=groups.get(key);
    group.push(stop);
    byId.set(stop.areaId,group);
  }
  // Also collapse history from the older per-destination deck on first use.
  // Keep visits and directory cursors for stops still loading in the background.
  const seen=new Map(),deferred=[];
  for(const id of luckyIds){
    const group=byId.get(id);
    if(group)seen.set(group,id);
    else if(partial)deferred.push(id);
  }
  const last=byId.get(luckyIds.at(-1));
  if(seen.size===groups.size)seen.clear();
  const fresh=[...groups.values()].filter(group=>!seen.has(group));
  const away=fresh.filter(group=>group!==last&&metres(group[0].loc,here)>25);
  const choices=away.length?away:fresh.filter(group=>group!==last);
  const pool=choices.length?choices:fresh;
  const group=pool[Math.floor(Math.random()*pool.length)];
  let pick=group[0];
  if(group.length>1){
    // Stable order even when Featured and Popular were reshuffled on reopen.
    group.sort((a,b)=>a.areaId.localeCompare(b.areaId,'en'));
    const previous=memberIds.find(id=>byId.get(id)===group);
    const index=group.findIndex(stop=>stop.areaId===previous);
    pick=group[index<0?Math.floor(Math.random()*group.length):(index+1)%group.length];
    memberIds=memberIds.filter(id=>(partial||byId.has(id))&&byId.get(id)!==group);
    memberIds.push(pick.areaId);
    try{sessionStorage.setItem(memberKey,JSON.stringify(memberIds))}catch{}
  }
  luckyIds=[...deferred,...seen.values(),pick.areaId];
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
  ["kyoto","recent-q510674","JR Inari Station",[34.9670771,135.7709507],[34.9670771,135.77089371],-0.08],
  ["beijing","recent-zhongyoumen","Central Right Gate · 中右门",[39.91604148,116.38987372],[39.91576312,116.38988436],-0.08],
  ["berkeley","recent-roda","Roda Theatre",[37.871043203,-122.269586406],[37.87112295,-122.269603253],-0.08],
  ["beijing","recent-zhongzuomen","Central Left Gate · 中左门",[39.91553001,116.39172966],[39.91580837,116.39171902],-0.08],
  ["jaipur","recent-alberthall","Albert Hall Museum",[26.91166319,75.81995913],[26.91168823,75.81984154],-0.08],
  ["davis","recent-mondavi","Mondavi Center · Jackson Hall",[38.53441284,-121.74855675],[38.5343738,-121.74878094],-0.08],
  ["boston","recent-w24677646","Boston Common Visitor Information Center",[42.3553717,-71.0636988],[42.3554141,-71.0637954],-0.08],
  ["beijing","recent-zhonghedian","Hall of Central Harmony · 中和殿",[39.91647722,116.39095727],[39.91647480,116.39083785],-0.08],
  ["beijing","recent-baohedian","Hall of Preserving Harmony · 保和殿",[39.91684849,116.39083120],[39.91699217,116.39082624],-0.14],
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
  ["tokyo","recent-akizuki","秋月電子通商 · Akizuki Denshi",[35.69941020,139.76982961],[35.69936983,139.76982606],-0.08],
  ["los-angeles","recent-kerckhoff","Kerckhoff Hall",[34.07048941,-118.44330719],[34.07048941,-118.44348013],-0.08],
  ["tokyo","recent-q5363328","Radio Kaikan",[35.69813877,139.77195226],[35.69810277,139.77195135],-0.08],
  ["seattle","recent-q21015906","Day 1",[47.61580048,-122.33990385],[47.615836,-122.33996398],-0.08],
  ["berkeley","recent-bplcentral","Berkeley Public Library · Central Library",[37.868259487,-122.26880101],[37.868135282,-122.268776013],-0.08],
  ["seattle","recent-w36869314","Westlake Center",[47.6114912,-122.3374378],[47.6116859,-122.3371971],-0.08],
  ["stanford","recent-anderson","Anderson Collection at Stanford University",andersonApproach,andersonFocus,-0.08],
  ["stanford","recent-cantor","Cantor Arts Center",[37.432935,-122.17034808],[37.43298937,-122.1706072],-0.08],
  ["berkeley","recent-starr","C. V. Starr East Asian Library",[37.87339669,-122.25990884],[37.87344910,-122.25991424],-0.08],
  ["berkeley","recent-mclaughlin","McLaughlin Hall",[37.873885,-122.258668],[37.87386,-122.258782],-0.08],
  ["seattle","recent-space-needle","Space Needle",[47.62103001,-122.34881931],[47.6205,-122.3493],-.596],
  ["seattle","recent-w360389738","SIFF Cinema Downtown",[47.61370356,-122.34135747],[47.61407242,-122.34124482],-0.08],
  ["seattle","recent-w44130342","Nordstrom Downtown Seattle",[47.61191994,-122.33616061],[47.61194749,-122.33618574],-0.08],
  ["seattle","recent-q1384356","Museum of Pop Culture",[47.62168503,-122.34886778],[47.62167799,-122.34872155],-0.08],
  ["seattle","recent-westinsea","Westin Seattle",[47.6132061,-122.33814162],[47.61356112,-122.3381872],-0.08],
  ["seattle","recent-w37056442","Seattle Central Library",[47.60650235,-122.33318129],[47.6065307,-122.3331133],-0.08],
  ["seattle","recent-q3363536","Paramount Theatre",[47.61357819,-122.33177034],[47.61353785,-122.33173227],-0.08],
  ["beijing","recent-kunninggong","Palace of Earthly Tranquility · 坤宁宫",[39.919217704,116.390647119],[39.919313015,116.39070291],-0.08],
  ["beijing","recent-jiaotaidian","Hall of Union · 交泰殿",[39.91895366,116.39052089],[39.91908237,116.39064611],-0.08],
  ["mountain-view","recent-q964035","Computer History Museum",[37.4146355,-122.0774777],[37.4145538,-122.0774308],-0.08],
  ["rome","recent-q1090910","Museo di Roma · Palazzo Braschi",[41.89781766,12.47283209],[41.89774953,12.47283759],-0.08],
  ["wellington","recent-q915603","Museum of New Zealand Te Papa Tongarewa",[-41.2904811,174.781256],[-41.2904395,174.7813889],-0.08],
  ["singapore","recent-sgcity","National Gallery Singapore",[1.2911576,103.8519702],[1.29103237,103.85185733],-0.08],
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
  const same=p=>p.areaId===id;
  if(recentWalks.some(same))continue;
  const stop={...walk(id,name,loc,look,pitch),recentArea:true};
  recentWalks.push(stop);
  if(city&&recentDeck.length<100)recentDeck.push(stop);
}
// Optional nearby walks on a selected card. Keep both decks, landmark
// indexing and the shuffle untouched. A public approach is not a floor pass.
const nearbyCards=new Map(),exactWalks=new Map();
for(const term of ['Antarctica','Antartica','Mount Erebus','Erebus','Ice Tower Ridge','Ross Island',erebus.name])
  exactWalks.set(fold(term),cityCenters.get('antarctica'));
const davisWestWalk=walk('cal-davis-west','Davis Hall',[37.87441175,-122.25869574],[37.87440007,-122.25860698],0);
for(const [city,stop,aliases] of artWalks){
  if(!stop)continue;
  for(const term of [city.replaceAll('-',' '),stop.name,...stop.name.split(' · '),...aliases.split('|')]){
    if(term)exactWalks.set(fold(term),stop);
  }
}
const recentRoute=id=>recentWalks.find(p=>p.areaId===id);
for(const [city,children] of [
  ['berkeley',[
    [davisWestWalk,'UC Berkeley Davis Hall','Davis Hall Berkeley','Davis Hall UC Berkeley'],
    [authored.find(p=>p.name==='Newman Hall – Holy Spirit Parish'&&!p.artId),
      'Newman','Newman Hall','Newman Hall Berkeley','Holy Spirit Parish Berkeley']
  ]],
  ['ube',[[recentRoute('recent-tokiwamuseum'),'Ube Tokiwa Museum','Tokiwa Museum Ube']]],
  ['wellington',[[recentRoute('recent-q9292226'),'Bond Store','Wellington Bond Store','Wellington Museum Bond Store']]],
  ['new-york',[
    // Same rear approach as the Fort Wood floor map. Keep the harbor overview in Lucky.
    [walk('ny-fort-wood','Statue of Liberty · Fort Wood entrance',
      [40.68957231,-74.04482302],outdoorArt['ny-liberty'].center,-.04),
      'Fort Wood','Fort Wood entrance','Statue of Liberty entrance','Liberty Island entrance'],
    [recentRoute('recent-libertyinfo'),'Liberty Island Information Center','Liberty Island Visitor Center']]],
  ['seattle',[[recentRoute('recent-w584763257'),'The Summit Seattle','Seattle The Summit','Seattle Summit','Summit Seattle','Summit SEA47','SEA47']]]
]){
  const parent=cityCenters.get(city);
  if(!parent||companionWalks.has(parent.areaId))continue;
  const group=[parent];
  for(const [route,...aliases] of children){
    if(!route||!validPoint(route.loc)||!validPoint(route.look)||!Number.isFinite(route.yaw)||
       route.pinOnly||metres(parent.loc,route.loc)>1100)continue;
    // Separate presentation identity. The original Recent option, map dot
    // and artist search metadata stay untouched. Preserve the view reference.
    const stop={...route};
    group.push(stop);
    for(const name of [stop.name,...aliases])exactWalks.set(fold(name),stop);
  }
  if(group.length>1)for(const item of group)nearbyCards.set(item,group);
}
// Reuse the precise public viewpoints for coordinate links. Don't draw
// from the shuffled collection or affect the current Lucky deck.
// A map selection identifies its exact view even when two stops share a sidewalk.
const machuViews=monumentWalks.length?machuPicchuWalks.map(([id,name,loc,look,pitch,aliases])=>({
  ...walk('visit-'+id,machuPicchu.name+' · '+name,loc,look,pitch),aliases:fold(name+' '+aliases)
})):[];
// Keep a single Popular landing. The picker only previews each approach
// until the player confirms Travel, including the return to the overlook.
const overlook=cityCenters.get(machuPicchu.siteId);
if(overlook&&machuViews.length){
  const group=[overlook,...machuViews];
  for(const stop of group){
    nearbyCards.set(stop,group);
    exactWalks.set(fold(stop.name),stop);
  }
  for(const alias of ['Machu Pichu','Machu Pichhu','Machupicchu'])exactWalks.set(fold(alias),overlook);
}
// One overview for Popular, Lucky and the Seattle suggestion. The original
// lobby walk remains a navigation choice only, never a second draw.
const needle=recentRoute('recent-space-needle');
const needleDoor=walk('space-needle-base-south','Space Needle · South Lobby',
  [47.62031315,-122.34931333],[47.62037109,-122.34931333],0);
if(needle){
  const group=[needle,needleDoor];
  for(const p of group)nearbyCards.set(p,group);
  for(const name of ['Space Needle','Seattle Space Needle','Space Needle Seattle'])
    exactWalks.set(fold(name),needle);
  exactWalks.set(fold(needleDoor.name),needleDoor);
  const pin=destinations.find(p=>p.key==='seattle space needle'&&p.loc[0]===47.6205&&p.loc[1]===-122.3493);
  if(pin){
    const {areaId,loc,look,yaw,view,resume,outdoor}=needle;
    Object.assign(pin,{areaId,loc,look,yaw,view,resume,outdoor,nearbyRoute:needle});
  }
}
const viewpoints=[...sportStops,needleDoor,...machuViews,crossing,...cityCenters.values(),...extraVisits,...amazonPlaces,howard,...recentWalks,davisWestWalk];
export function popularViewAt(loc,view){
  for(const stop of viewpoints)if((!view||stop.view===view)&&metres(stop.loc,loc)<.2)return stop;
  return destinations.find(p=>p.view?.streetView&&metres(p.loc,loc)<.2)??null;
}
// Allen owns the first two positions. Artists add routes in areaWalks,
// never reorder these pins or promote their own stops into the showcase.
const popularPinsByCity=['berkeley','huzhou'];
const showcaseCities=['kyoto','cape-town','istanbul','chicago','wellington','giza'];
function popularOrder(shuffle=true){
  const take=keys=>keys.map(key=>cityCenters.get(key)).filter(Boolean);
  const pinned=take(popularPinsByCity),featured=take(showcaseCities);
  const reserved=new Set([...pinned,...featured]);
  const others=[...cityCenters.values(),crossing,...extraVisits,...amazonPlaces].filter(stop=>!reserved.has(stop));
  if(howard&&![...cityCenters.values()].some(p=>p.areaId===howard.areaId))others.push(howard);
  // Shuffle each pool once. Page turns reuse the same routes and cameras.
  if(shuffle)for(const pool of [featured,others]){
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
  }
  return [...pinned,...featured,...others];
}
// Load the full catalog only when a Dev map opens. The inventory command
// calls this same function with stable ordering and no player state.
let catalog;
export function popularEpicenters(){
  return catalog??=buildEpicenters().catch(error=>{catalog=null;throw error});
}
async function buildEpicenters(){
  const [{registry},artists,{mallDestinations},{campus,beckmanDraft},{downtownBerkeley}]=await Promise.all([
    import('./popularRegistry.js'),artistPlaces(),import('./mallAtlas.js'),import('./caltechMap.js'),import('../regions/us/berkeley/downtownBerkeley.js')
  ]);
  const original=popularOrder(false);
  const nodes=downtownBerkeley.nodes;
  const bart=walk(downtownBerkeley.id,downtownBerkeley.name,nodes.B1.slice(0,2),nodes.bend.slice(0,2),.04);
  const result=registry(original,{
    walks:[...thirdWalks,...areaWalks.map(row=>row[1]),...machuViews,...recentWalks,battery,davisWestWalk,valencia,lchs],
    // Public street approaches from the corresponding visit walkthroughs.
    entrances:[
      walk('visit-nijubashi','Tokyo · Nijūbashi and Seimon Stone Bridge',[35.680082,139.755178],[35.6799735,139.754696],-.04),
      walk('visit-teslapagemill','Palo Alto · Tesla Engineering Headquarters',[37.4112992,-122.1465594],[37.4116784,-122.1468973],-.08),
      walk('visit-w279685572','Jerusalem · David Street',[31.7767104,35.2286669],[31.7767124,35.2287617],.01),
      walk('visit-q1177765','Jerusalem · Tower of David',[31.776657,35.2275798],[31.776405,35.227802],-.17),
      walk('visit-hassanii','Hassan II Mosque',[33.6073645,-7.6323032],[33.608001,-7.632792],-.23),
      walk('visit-q106852577','御嶽神社',[35.6598659,139.7038954],[35.6599192,139.7038678],-.12),
      walk('visit-q11550135','出石永楽館',[35.46210638,134.87156135],[35.462059,134.87156737],-.1),
      walk('visit-q14684115','Humboldt Bank Building',[37.78596947,-122.40538149],[37.78593377,-122.40533828],-.16),
      walk('visit-q2711343','Théâtre du Vieux-Colombier',[48.85181219,2.33024062],[48.85178271,2.33021817],-.1),
      walk('visit-q28453454','Madison Avenue Presbyterian Church',[40.772619,-73.964806],[40.772569,-73.96469],-.16),
      walk('visit-q7381107','Russ Building',[37.79142831,-122.40254924],[37.79141766,-122.40263515],-.24),
      walk('visit-q35525','White House · Lafayette Park view',[38.898911,-77.036552],[38.8977,-77.03654],-.04),
      walk('cal-greek-theatre','UC Berkeley · Hearst Greek Theatre',[37.8744,-122.2549],[37.87435,-122.2542],-.05)
    ],
    artists:[...reviewedPlaces,...artists],
    exhibits:galleries.flatMap(site=>site.objects.map(work=>({...site,exhibitId:work.id,
      name:work.title+' · '+site.name,view:{gallery:site.gallery,exhibit:work.id}}))),
    campuses:[...galleries,...campusWalks,beckmanDraft,beckmanDraft?null:campus],
    underground:[bart,...await mallDestinations()],
    authored,streets:[...skiStops,...destinations.filter(p=>(!needle||p.nearbyRoute!==needle)&&p.resume&&Number.isFinite(p.yaw))]
  });
  if(needle){
    const registered=result.stops.find(p=>p.areaId===needle.areaId);
    if(registered){registered.yaw=needle.yaw;registered.nearbyRoute=needle;}
  }
  for(const stop of result.stops){
    if(!stop.mall&&!stop.view?.art&&!stop.view?.tower&&!stop.view?.gallery&&!viewpoints.includes(stop))
      viewpoints.push(stop);
  }
  // Once the Dev catalog resolves, reuse its bridge camera for the legacy
  // city search suggestion. Preserve the search label, rank and category.
  const bridge=result.ids.get('reviewed-bridge');
  const suggestion=destinations.find(p=>p.key==='san francisco golden gate bridge'&&
    p.loc[0]===37.8078&&p.loc[1]===-122.4751);
  if(devAtlas&&bridge&&suggestion&&!suggestion.resume){
    const {areaId,loc,look,yaw,view,resume,outdoor}=bridge;
    Object.assign(suggestion,{areaId,loc,look,yaw,view,resume,outdoor});
  }
  return {...result,before:original.length};
}
const battery=walk('ny-battery','New York · The Battery',[40.70359858,-74.01642251],[40.7035587,-74.0165296],-.152971);
function coords(x,y){
  return [Math.atan(Math.sinh(Math.PI*(1-2*y)))/rad,((x%1+1)%1)*360-180];
}
// Project once when opening the atlas. The overlay shares the tile redraw
// schedule and stays below the interactive pins, even at regional zoom.
function detailLayer(svg,includeArt,buildings,frame,reviewed,streets,devMap,tiers){
  // The atlas pauses play. Only project the mounted snapshot on demand,
  // in the current travel frame, below survey and reviewed overlays.
  let drawStreets,streetGeneration,evidenceGeneration=-1;
  if(includeArt&&streets){
    const group=document.createElementNS(svg.namespaceURI,'g');
    group.setAttribute('data-mounted-footprints','');
    svg.append(group);
    drawStreets=(cx,cy,scale,w,h)=>{
      if(scale<256*2**16){
        group.style.display='none';
        // Open directly at regional zoom without first building the street SVG.
        if(tiers?.active()&&evidenceGeneration!==streets.generation){
          tiers.register('street',streets.mountedOutlines().flatMap(layer=>layer.houses),frame);
          evidenceGeneration=streets.generation;
        }
        return;
      }
      group.style.display='';
      if(streetGeneration!==streets.generation){
        group.replaceChildren();
        const outlines=streets.mountedOutlines();
        const houses=outlines.flatMap(layer=>layer.houses);
        if(outlines.crossings)Object.assign(houses,outlines.crossings);
        drawMounted=campusLayer(group,houses,project,frame);
        tiers?.register('street',houses,frame);
        evidenceGeneration=streetGeneration=streets.generation;
      }
      drawMounted(cx,cy,scale,w,h);
    };
    let drawMounted;
  }
  const drawCampus=campusLayer(svg,buildings,project);
  tiers?.register('campus',buildings,campusFrame);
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
      tiers?.register('site',reviewed.mapFootprints,frame);
      if(lastView){drawSite(...lastView);tiers?.paint(...lastView)}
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
    tiers?.paint(cx,cy,scale,w,h);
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

import {campusLayer,undergroundName} from '../regions/us/berkeley/campusMap.js';
// Diagnostic only. Grade describes the strongest mapped exterior component.
function evidenceMap(svg,actions,redraw){
 const button=document.createElement('button');
 button.type='button';button.style.cssText='font:700 13px system-ui;min-height:44px;padding:4px 7px;border-radius:12px;border:2px solid #34304d;background:#116c73;color:white;touch-action:manipulation;cursor:pointer';button.textContent='Tiers';
 button.setAttribute('aria-pressed','false');actions.prepend(button);
 const panel=document.createElement('div');
 panel.style.cssText='position:absolute;top:calc(100% + 4px);right:0;width:min(258px,calc(100vw - 84px));max-height:43vh;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;background:#152933f7;border-radius:12px;padding:6px;color:white;box-sizing:border-box;font:600 12px/1.35 system-ui';
 panel.hidden=true;actions.append(panel);panel.onwheel=e=>e.stopPropagation();
 const title=document.createElement('div'),keys=document.createElement('div');
 keys.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin-top:4px';
 const scope=document.createElement('div');
 scope.style.cssText='margin-top:4px;font:500 12px/1.3 system-ui';
 panel.append(title,keys,scope);
 const names=['T0 Maps','T1 Photo','T2 Aerial','T3 Rules','T4 Base','Unknown','White · interior model, unverified'];
 const colors=['#27c99b','#71b6ff','#c59bed','#ffb04b','#df8069','#b1bac2','#fff'];
 const canvas=document.createElement('canvas');
 canvas.style.cssText='position:absolute;inset:0;pointer-events:none;width:100%;height:100%';
 canvas.setAttribute('aria-hidden','true');canvas.hidden=true;svg.after(canvas);
 let filter=-1,cache,previous;
 const controls=names.map((name,i)=>{
   const b=document.createElement('button');
   b.type='button';
   b.style.cssText='min-height:44px;min-width:0;white-space:pre-line;overflow-wrap:anywhere;padding:2px;border:2px solid transparent;border-radius:7px;font:700 12px/1.22 system-ui;color:#101d25;background:'+colors[i];
   if(i===6)b.style.gridColumn='1 / -1';
   b.onclick=()=>{filter=filter===i?-1:i;redraw()};
   keys.append(b);return b;
 });
 button.onclick=()=>{
   panel.hidden=!panel.hidden;
   button.setAttribute('aria-pressed',String(!panel.hidden));
   if(panel.hidden){clearTimeout(timer);area=null;canvas.hidden=true;canvas.width=canvas.height=1;cache=null;previous=null;filter=-1}
   redraw();
 };
 const sources=new Map();
 function snapshot(){
   const result=new Map();
   for(const [rows,frame] of sources.values()){
     if(!rows?.length)continue;
     const unit=1/(N*frame.span);
     for(const b of rows){
       if(!b?.rim?.[0]?.length||undergroundName(b.name))continue;
       const [x,z]=b.rim[0][0],[u,v]=project(...frame.coords(x,z));
       if(!Number.isFinite(u+v+unit))continue;
       let l=Infinity,t=Infinity,r=-Infinity,d=-Infinity;
       const path=new Path2D(),edges=[];
       for(const ring of b.rim){
         if(!ring.length)continue;
         path.moveTo(ring[0][0]-x,ring[0][1]-z);
         const points=[];
         for(const [a,c] of ring){
           path.lineTo(a-x,c-z);
           l=Math.min(l,a-x);t=Math.min(t,c-z);r=Math.max(r,a-x);d=Math.max(d,c-z);
           points.push(Math.round((u+(a-x)*unit)*1e9)+','+Math.round((v+(c-z)*unit)*1e9));
         }
         edges.push(points.sort().join(';'));path.closePath();
       }
       if(!Number.isFinite(l+t+r+d))continue;
       const key=edges.join('|'),prior=result.get(key);
       const {coverageTier:q,interiorStatus}=coverageData.footprintCoverage?.(b)||{};
       const grade=Number.isInteger(q)&&q>=0&&q<=4?q:5;
       const inside=interiorStatus==='modeled'||prior?.inside===true;
       result.set(key,{path,u,v,unit,l,t,r,d,grade:Math.min(grade,prior?.grade??5),inside});
     }
   }
   return Array.from(result.values()).sort((a,b)=>b.grade-a.grade);
 }
 let timer,area;
 const percent=x=>!Number.isFinite(x)?'—':x<=0?'0%':x<.001?'<0.1%':x>.999&&x<1?'>99.9%':+(100*x).toFixed(1)+'%';
 function paint(cx,cy,scale,w,h){
   if(panel.hidden)return;
   const close=scale>=256*2**16;
   const view=[cx,cy,scale,w,h,filter];
   if(previous&&previous.every((n,i)=>n===view[i]))return;
   const recalc=!previous||previous.slice(0,5).some((n,i)=>n!==view[i]);
   previous=view;
   if(recalc){
     clearTimeout(timer);
     area=null;
     timer=setTimeout(()=>{
       if(panel.hidden||!canvas.isConnected||!previous)return;
       area=coverageData.areaCoverage?.(cx,cy,scale,w,h,sources)||{};
       previous[5]=-2;paint(cx,cy,scale,w,h);
     },140);
   }
   const ratio=Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(2000000/(w*h)));
   const W=Math.ceil(w*ratio),H=Math.ceil(h*ratio);
   if(canvas.width!==W)canvas.width=W;
   if(canvas.height!==H)canvas.height=H;
   const ctx=canvas.getContext('2d');
   if(!ctx){title.textContent='Overlay unavailable';return}
   canvas.hidden=false;
   ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
   if(area?.cells&&filter!==6){
     // Each cell strip depicts shares, never an inferred solid district.
     for(const cell of area.cells){
       if(!cell.shares.some((v,i)=>v>0&&(filter===-1||filter===i)))continue;
       let x=cell.x;
       ctx.globalAlpha=.55;ctx.strokeStyle='#2e4756';ctx.lineWidth=1;
       ctx.strokeRect(x,cell.y,cell.w,cell.h);
       for(let j=0;j<6;j++){
         const width=cell.w*cell.shares[j];
         if(width>0&&(filter===-1||filter===j)){
           ctx.fillStyle=colors[j];ctx.globalAlpha=.94;
           ctx.fillRect(x,cell.y+cell.h*.69,width,cell.h*.31);
         }
         x+=width;
       }
     }
   }
   const archive=filter===-1&&area?.roofSamples;
   if(archive?.length){
     ctx.save();ctx.setLineDash([5,4]);ctx.globalAlpha=.8;ctx.strokeStyle='#596774';ctx.lineWidth=1.5;
     for(const p of archive)ctx.strokeRect(p.x,p.y,p.w,p.h);
     ctx.restore();
   }
   const counts=[0,0,0,0,0,0,0],dots=new Map();
   let total=0;
   cache??=snapshot();
   for(const p of cache){
     const x=w/2+(p.u-cx-Math.round(p.u-cx))*scale,y=h/2+(p.v-cy)*scale,s=p.unit*scale;
     if(x+p.r*s<0||x+p.l*s>w||y+p.d*s<0||y+p.t*s>h)continue;
     total++;counts[p.grade]++;if(p.inside)counts[6]++;
     if(filter!==-1&&(filter===6?!p.inside:p.grade!==filter))continue;
     if(!close){
       const a=x+(p.r+p.l)*s/2,b=y+(p.t+p.d)*s/2;
       const key=Math.floor(b/14)*(Math.ceil(w/14)+4)+Math.floor(a/14);
       const old=dots.get(key);
       dots.set(key,{a,b,grade:p.grade,inside:p.inside||old?.inside});
       continue;
     }
     ctx.setTransform(s*ratio,0,0,s*ratio,x*ratio,y*ratio);
     ctx.fillStyle=colors[p.grade];ctx.globalAlpha=.84;ctx.fill(p.path,'evenodd');
     ctx.globalAlpha=1;ctx.strokeStyle='#153445';ctx.lineWidth=(p.inside?4:1)/s;ctx.stroke(p.path);
     if(p.inside){ctx.strokeStyle='white';ctx.lineWidth=2/s;ctx.stroke(p.path)}
   }
   if(!close){
     ctx.globalAlpha=1;
     for(const {a,b,grade,inside} of dots.values()){
       ctx.beginPath();ctx.arc(a,b,4,0,Math.PI*2);ctx.fillStyle=colors[grade];ctx.fill();
       ctx.strokeStyle='#153445';ctx.lineWidth=inside?3:1;ctx.stroke();
       if(inside){ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.stroke()}
     }
   }
   const values=area?.shares;
   title.textContent='Loaded outlines in view · '+total;
   const missing=values?percent(Math.max(0,1-values.reduce((a,b)=>a+b,0))):'—';
   scope.textContent=(area?.incomplete?'Partial sample. ':'')+
     'Generated exterior · count and % of loaded outlines. Map = % of visible map area. '+
     'Unassessed '+missing+'. '+(close?'':'Dots show the strongest tier per group. ')+
     (archive?.length?'Dashed · archived roof data. ':'')+
     'Bars show sampled shares. Filters keep totals.';
   controls.forEach((b,i)=>{
     const value=names[i]+'\n'+counts[i]+' · '+percent(total?counts[i]/total:NaN)+
       (i===6?'':'\nMap '+percent(values?.[i]));
     if(b.textContent!==value)b.textContent=value;
     b.setAttribute('aria-pressed',String(filter===i));
     b.style.borderColor=filter===i?'#08efd0':'transparent';
     b.style.opacity=filter===-1||filter===i?'1':'.68';
   });
 }
 return {active:()=>!panel.hidden,paint,register(key,rows,frame){sources.set(key,[rows,frame]);cache=null;previous=null}};
}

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
          <summary>${msg('journal.credits','Credits & Licenses')}</summary>
          <div class="atlas-sources" tabindex="0">
            ${mapCredits()}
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
  const tiers=devMap&&!preview?evidenceMap($('.atlas-detail'),$('.atlas-view-actions'),redraw):null;
  const drawDetail=locationPreview||range?.taxon&&!range.material?null:detailLayer($('.atlas-detail'),!range,range?null:buildings,frame,reviewed,streets,devMap,tiers);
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
    const rawKey=fold(p.name);
    if(!p.artId){
      p.name=palaceMapLabel(p.name,...p.loc);
      if(p.title)p.title=palaceMapLabel(p.title,...p.loc);
      if(rawKey!==fold(p.name))p.tags=(p.tags||'')+' '+rawKey;
    }
    const key=p.key=fold(p.name);
    const alias=localAliases.get(rawKey)||localAliases.get(key),titleAlias=p.title&&localAliases.get(fold(p.title));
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
    if(devMap)for(const item of recentWalks)indexLandmark(item===needle?needleDoor:item);
    for(const item of authored)indexLandmark(item);
    for(const item of near)if(!detailItems.has(item))indexLandmark(item);
  }
  const widths=new Map(),pen=document.createElement('canvas').getContext('2d');
  pen.font=getComputedStyle(pins).getPropertyValue('--map-caption');
  const trip=$('.atlas-trip'),travel=$('.atlas-travel'),title=$('.atlas-destination');
  const localityLine=document.createElement('div');
  localityLine.className='atlas-locality';localityLine.hidden=true;
  title.after(localityLine);
  const report=document.createElement('button');
  report.type='button';report.className='atlas-report';
  report.textContent=t('map.reportIssue','Report issue');
  report.onclick=()=>emit('map:report',{name:title.textContent});
  const actions=document.createElement('div'),walkPicker=document.createElement('select');
  actions.style.cssText='display:flex;align-items:center;gap:6px;min-width:0';
  walkPicker.style.cssText='flex:1 1 0;width:0;min-width:0;max-width:10em;height:36px;padding:0 2px;font-size:16px;color:var(--ink);background-color:var(--paper);border:0;cursor:pointer;text-overflow:ellipsis';
  walkPicker.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
  trip.querySelector('.atlas-place').append(report);
  let currentWalks;
  function showWalks(item){
    item=item.nearbyRoute||item;
    const group=range?null:nearbyCards.get(item);
    if(group&&!currentWalks){
      report.replaceWith(actions);
      actions.append(report,walkPicker);
    }else if(!group&&currentWalks)actions.replaceWith(report);
    if(group&&group!==currentWalks){
      const label=t('map.nearbyWalks','Nearby');
      walkPicker.setAttribute('aria-label',label+' · '+pinLabel(group[0]));
      const hint=new Option(label,'');
      hint.disabled=true;
      walkPicker.replaceChildren(hint,...group.map((stop,i)=>new Option(pinLabel(stop),String(i))));
    }
    currentWalks=group;
    if(group)walkPicker.selectedIndex=item===group[0]?0:group.indexOf(item)+1;
  }
  walkPicker.onchange=()=>{
    if(trip.hidden||!walkPicker.isConnected||!currentWalks?.includes(selected?.nearbyRoute||selected)||walkPicker.value==='')return;
    const next=currentWalks[Number(walkPicker.value)];
    if(next&&next!==selected)select(next);
    else if(next)showWalks(next);
  };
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
  let artRequest,artTimer,typingTimer;
  function cancelSearch(){
    clearTimeout(typingTimer);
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
    if(item.directory?.selectedShop)button.textContent+=' · '+shopFloor(item.directory);
    button.className='atlas-option';
    const text=button.firstChild;
    const locality=featuredLocation(item);
    if(locality){
      const route=document.createElement('span'),line=document.createElement('span');
      route.className='atlas-route';line.className='atlas-locality';
      line.textContent=locality;
      route.append(text,line);button.append(route);
    }
    if(text?.nodeType===3&&placeText(item))requestAnimationFrame(()=>{
      // A switch of page or tab can detach the card before first paint.
      if(!button.isConnected||button.closest('[hidden]')||!list.contains(button))return;
      const refresh=()=>{
        if(button.isConnected&&button.contains(text))text.data=pinLabel(item);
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
    if(item.view?.palmTour&&!preview&&!G.player.ride)travel.textContent=t('tour.jump','Skydive');
    trip.classList.toggle('pin-only',!!item.pinOnly);
    localityLine.textContent=featuredLocation(item)||'';
    localityLine.hidden=!localityLine.textContent;
    title.textContent=label;title.title=label;report.hidden=!label;
    travel.setAttribute('aria-label',item.view?.palmTour&&!preview&&!G.player.ride?
      t('tour.jump','Skydive'):t('map.to','Travel to {name}',{name:label}));
    showWalks(item);trip.hidden=false;draw();showArea(item);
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
  travel.onclick=()=>{
    // Lucky, saved locations and ordinary pins always arrive on the ground.
    if(selected?.view?.palmTour&&!preview&&!G.player.ride){
      depart({...selected,view:{...selected.view,palmJump:true}});
    }else depart(artById.get(selected?.artId)||selected);
  };
  function depart(item){
    if(!item||item.range||selected?.pinOnly||item.pinOnly||travel.disabled)return;
    // The arrival is outside. Keep the shop as a directory selection only.
    lastShop=item.directory?.selectedShop?item:null;
    if(preview){
      preview.launch(travel,lastShop?{...item,title:item.name+' · '+shopFloor(item.directory)}:item);
      return;
    }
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
  // Keep each browse page together while the map and search share a phone screen.
  const stacked=matchMedia('(max-width:760px) and (min-height:521px)').matches;
  const resultLimit=30,pageSize=stacked?(innerHeight>=800?3:innerHeight>=650?2:1):8;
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
  // Keep original approaches, targets and pitch. This is an editorial set
  // of walkable starts, independent of the full work inventory or tier grades.
  const allCenters=popularOrder();
  const catalogSearch=new Map(skiStops.map(p=>[p.areaId,p]));
  function indexPlaces(stops){
    for(const p of stops)if(!catalogSearch.has(p.areaId))
      catalogSearch.set(p.areaId,{...p,key:fold(p.name+' '+(p.searchTerms||''))});
  }
  indexPlaces(allCenters);
  const featuredIds=[
    'uc-berkeley','huzhou-qiusong','amazon-spheres','stanford',
    'beijing','seoul','kyoto-fushimi','machu-picchu',
    'chichen-itza-castillo','delhi-qutb-minar','giza','ucla',
    'wellesley','caltech','tokyo-akihabara','paris-louvre',
    'visit-q1014472','uc-davis','athens-hephaisteion','jerusalem-jaffa-gate',
    'deccan-102878289','straits-cenotaph','chicago-cloud-gate','istanbul-109874498',
    'dc-mall','italia-1280727034','italia-52332687','recent-q915603',
    'fynbos-ct4','recent-nezaccu','ny-ground-zero','sf-mission-bay',
    'ny-liberty','pyongyang-mansudae','savanna-169866122','carioca-368659554',
    'fuzhou-wuyi','tiputini-puma','mcmaster-university','cern-globe',
    'valley','visit-q16893814','csula-golden-eagle-bookstore-west',
    'visit-q5568357','reviewed-bridge','tokyo-shibuya-crossing',
    'ube-2259','shanghai-bund','palm-beach-mar-a-lago',
    'flanders-1002007279',
    'taipei-liberty-square','kaohsiung-pier-2','taichung-theater-plaza',
    'perth-cenotaph','mountain-view','visit-versailles',
    'siam-paragon','visit-cirrusdenver','recent-archchd',
    'redwood-city','q6074378','visit-itishelsinki',
    'visit-canberracentre','q56309804','visit-q7659840',
    'boston-embrace','recent-q1956181','visit-perisurmx',
    'sakura-fruit','hangang-bloom','pacific-two-figures',
    'lima-rodriguez','slovenia-valvasor','chileno-mekis',
    'andesco-pensamiento','pld-fontaine-monumentale','fairmount-three-discs',
    'slovakia-sviecky','hanse-naturmaschine','hibernia-obrien',
    'euro-rectangles','jacaranda-4985408721','bohemia-babies',
    'maguey-12219201574','jacaranda-6579501095','iberia-cascada',
    'ube-548','bohemia-svetla','slovakia-milenium',
    'andes-12015931365','gre-273','prairie-sunform',
    'andes-4429989003','bohemia-courage','concourse-drawn',
    'fjord-2527030644','clyde-arthur','vistula-duke',
    'adria-matos','baltica-87182656',
    'recent-heisei','recent-pasacity','oslo-ace-of-diamonds',erebus.siteId
  ];
  const byArea=new Map(allCenters.map(stop=>[stop.areaId,stop]));
  const featuredCenters=featuredIds.map(id=>byArea.get(id)??recentRoute(id)).filter(Boolean);
  const areaCenters=devAtlas&&!range&&featuredCenters.length>1?featuredCenters:allCenters;
  // Lucky uses the same land arrivals as the opening deck. Take the
  // snapshot before adding dive pins, and include late Featured routes below.
  const luckyCenters=areaCenters.slice();
  if(!range){
    const reef=dives.find(p=>p.dive==='reef');
    if(reef)areaCenters.splice(2,0,reef);
    areaCenters.push(...dives.filter(p=>p!==reef));
  }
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
  // At the public approach the next map opens with the selected shop first.
  // Its original directory object carries the exact floor and marker.
  const nearbyShop=!preview&&!range&&lastShop&&metres(lastShop.loc,frame.coords(px,pz))<125?lastShop:null;
  let deckOpen=!range&&!nearbyShop,categoryOpen=false,page=0,collection=areaCenters,lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);
  filter.setAttribute('aria-label',t('map.browse','Browse destinations'));
  filter.options[0].textContent=t('map.categories','Categories');
  let campuses=[],malls=[],mallPlan,directoryPlan,seafloor=[],bathymetry;
  const oceanRequest=new AbortController();
  if(!range&&!preview)import('../../ocean/seafloor/contours.js').then(async({contours})=>{
    const {signal}=oceanRequest;
    if(signal.aborted)return;
    bathymetry=contours($('.atlas-depth'),signal);
    redraw();
    const response=await fetch(new URL('../../../../assets/species/seafloor.json',import.meta.url),{signal});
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
  if(areaCenters!==allCenters){
    const all=document.createElement('option');
    all.value='all-places';all.textContent=t('map.all','All places');
    filter.options[0].after(all);
  }
  let partial=devAtlas&&!range;
  // Avoid resetting the session deck against just the first page of routes.
  if(partial&&areaCenters===featuredCenters&&luckyCenters.length<featuredIds.length)
    randomTravel.disabled=true;
  if(partial)popularEpicenters().then(({stops})=>{
    if(!view.isConnected)return;
    indexPlaces(stops);
    // Keep already visible cards in place while the remaining pages load.
    const active=new Set(allCenters.map(p=>p.areaId));
    // Append catalog-only arrivals so the current page stays in place.
    const visibleCount=collection.length;
    for(const stop of stops)if(!active.has(stop.areaId)){
      allCenters.push(stop);
      byArea.set(stop.areaId,stop);
    }
    if(areaCenters===featuredCenters){
      const shown=new Set(featuredCenters.map(stop=>stop.areaId));
      for(const id of featuredIds)if(!shown.has(id)&&byArea.has(id)){
        const stop=byArea.get(id);
        featuredCenters.push(stop);
        luckyCenters.push(stop);
      }
    }
    partial=false;
    randomTravel.disabled=!areaCenters.length;
    if((collection!==allCenters&&collection!==areaCenters)||(!deckOpen&&!categoryOpen)||input.value.trim())return;
    lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);
    if(selected)return;
    pages.hidden=lastPage===0;
    next.disabled=page===lastPage;
    number.textContent=formatNumber(page+1)+' / '+formatNumber(lastPage+1);
    if(collection.length>visibleCount&&(page+1)*pageSize>visibleCount)local();
  }).catch(error=>{
    // Keep the locally available land stops usable if the catalog is offline.
    if(view.isConnected)randomTravel.disabled=!luckyCenters.length;
    console.warn('[atlas] additional arrivals unavailable',error);
  });
  randomTravel.onclick=()=>{
    if(range||travel.disabled||randomTravel.disabled||!areaCenters.length||!view.isConnected)return;
    cancelSearch();
    const pick=luckyStop(luckyCenters,frame.coords(px,pz),partial);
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
    collection=filter.value==='all-places'?allCenters:filter.value==='Malls'?malls:destinations.filter(p=>!filter.value||p.category===filter.value);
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
        if(art&&item.artId!=='berkeley-campanile')el.classList.add('atlas-art');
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
    if(!preview&&terms.some(t=>t==='tennis'||t==='tenis')){
      const courts=localTennis(...frame.coords(px,pz)).map(tennisPin);
      for(const p of courts)if(terms.every(t=>p.key.includes(t))&&!matches.some(q=>q.way===p.way)){
        p.key=key; // Put the closest playable courts before worldwide matches.
        p.name+=' · '+Math.round(metres(p.loc,frame.coords(px,pz)))+' m';
        matches.push(p);
      }
    }
    const suggestions=destinations.concat(seafloor).filter(p=>(!p.way||!matches.some(m=>m.way===p.way))&&terms.every(t=>p.key.includes(t))&&
      !featured.some(q=>Math.abs(q.loc[0]-p.loc[0])+Math.abs(q.loc[1]-p.loc[1])<.0005));
    // Keep authored entrances and exact matches before the general suggestions.
    const indoor=[...gallerySearch(terms),...campuses.concat(malls).filter(p=>terms.every(t=>p.key.includes(t)))];
    const listed=searchPlaces.filter(p=>p.buildingId&&words.every(w=>p.key.includes(w)));
    // USC already has an authored Bovard route. These two walks have no
    // separate search route, so retain them even outside the Popular list.
    const cityStart=lchs&&['la canada','la canada flintridge','la canada high','la canada high school','lchs','4463 oak grove drive',fold(lchs.name)].includes(key)?lchs:
      ['jerusalem','jaffa gate','jerusalem jaffa gate','jaffa gate jerusalem','שער יפו','ירושלים','باب الخليل','القدس'].includes(key)?jaffaGate:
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
    if(key.length>=3&&machuViews.length){
      const parts=words.filter(w=>!['machu','picchu','pichu','machupicchu','peru','cusco'].includes(w));
      if(parts.some(w=>w.length>=4)&&(words.length>1||
         ['inti','sacris','ornamen','sacerdote'].some(prefix=>key.startsWith(prefix))))
        for(const other of machuViews)if(parts.every(w=>other.aliases.split(' ').some(a=>a.startsWith(w))))
          starts.push({...other,key,nearbyRoute:other});
    }
    if(key==='yc'&&extraVisits.includes(ycOffice))starts.push({...ycOffice,key});
    if(key.length>=3)for(const other of extraVisits){
      if(words.every(w=>fold(other.name+' '+(other.aliases||'')).includes(w)))starts.push({...other,key});
    }
    const exactWalk=!range&&exactWalks.get(key);
    const candidates=[...starts,...listed,...indoor,...featured,...matches.filter(i=>i.entry||i.key===key),...suggestions,
      ...matches.filter(i=>!i.entry&&i.key!==key),...songMatches(key)];
    // A campus tower is both a named building and an artwork. Keep the
    // authored approach, including its camera, when both name the same site.
    const art=new Set(candidates.filter(p=>p.artId)),seenArt=new Set();
    // Broad prefixes can match hundreds of pins. Group once instead of
    // normalizing every artwork name again for every candidate.
    const byName=new Map(),hasNeedle=exactWalk===needle||candidates.includes(needle);
    for(const pin of art){
      const label=fold(pin.name);
      if(!byName.has(label))byName.set(label,[]);
      byName.get(label).push(pin);
    }
    const listedSet=new Set(listed);
    // A Shibuya query can return the same outdoor camera twice. Keep
    // only its first appearance, preserving distinct shop and art targets.
    let crossingShown=false;
    const otherMatches=candidates.filter(p=>{
      if(needle&&p!==needle&&!p.entry&&!p.artId&&p.loc&&
        hasNeedle&&
        (p.areaId===needle.areaId||fold(p.name||'')==='space needle'&&metres(p.loc,needle.look)<10))return false;
      if(exactWalk&&!p.directory&&!p.mall&&!p.artId&&p.loc&&
         (metres(p.loc,exactWalk.loc)<.5||fold(p.name||'')===fold(exactWalk.name)&&metres(p.loc,exactWalk.loc)<100))return false;
      if(!p.artId&&!p.directory&&!p.mall&&p.loc&&
        (p.siteId===shibuya.siteId||p.areaId===shibuya.siteId||
          p.name===shibuya.name&&metres(p.loc,shibuya.loc)<.2)){
        if(crossingShown)return false;
        crossingShown=true;
        return true;
      }
      if(starts.includes(p))return true;
      if(approach&&(p===approach||p.key===key&&p.loc&&
        Math.hypot(p.loc[0]-approach.loc[0],p.loc[1]-approach.loc[1])<.006))return false;
      if(cityStart===jaffaGate&&p.name==='Jerusalem')return false;
      if(cityStart===mansudaeWalk&&p.name?.startsWith('Mansudae Grand Monument Approach'))return false;
      if(sfStart&&cityStart===sfStart&&(p===office||p.name===office.name))return false;
      if(!listedSet.has(p)&&p.loc&&listed.some(q=>sameArrival(p,q)))return false;
      if(!p.artId&&art.has(pyramidMatch(p)))return false;
      if(p.artId){
        if(seenArt.has(p.artId))return false;
        seenArt.add(p.artId);
        return true;
      }
      // A street pin can mark the work itself, well away from its visitor station.
      return p.entry||!p.loc||!art.size||!byName.get(fold(p.name))?.some(q=>
        (Math.hypot(q.loc[0]-p.loc[0],q.loc[1]-p.loc[1])<.0007||
          q.view?.art&&metres(q.view.art,p.loc)<=2));
    });
    if(!range&&key.length>=2){
      const listedIds=new Set(otherMatches.map(p=>p.areaId));
      const labels=new Set(otherMatches.map(p=>fold(p.name||'')+'|'+p.loc));
      for(const p of catalogSearch.values()){
        if(listedIds.has(p.areaId)||!terms.every(w=>p.key.includes(w))||labels.has(fold(p.name)+'|'+p.loc))continue;
        if(p.areaId===northstar.areaId&&key.includes('northstar'))otherMatches.unshift(p);
        else otherMatches.push(p);
        if(otherMatches.length>=resultLimit+12)break;
      }
    }
    if(!exactWalk)return otherMatches;
    return [{...exactWalk,key,nearbyRoute:exactWalk},...otherMatches];
  }
  function nearDirectories(){
    const nearby=campuses.concat(malls).filter(p=>p.directory&&metres(p.loc,frame.coords(px,pz))<125);
    if(!nearbyShop||!directoryPlan)return nearby;
    return [nearbyShop,...nearby.filter(p=>p.directory.id!==nearbyShop.directory.id)];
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
    const matches=text?nearbyMatches(text):null;
    results(text?matches:atStation?[station,...waypoints]:[...nearDirectories(),...waypoints],text?t('map.ask','Select a place or search worldwide'):'');
    if(text){
      const {signal}=artRequest=new AbortController();
      artTimer=setTimeout(async()=>{
        try{
          const {rows}=await searchArt(text,0,8,signal);
          if(rows.length&&!signal.aborted&&view.isConnected)results(mergeArt(matches,rows),t('map.world','World destinations'));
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
  // Keep matching, result layout and map redraw off the typing path.
  function queueSuggestions(e){
    cancelSearch();
    if(e.isComposing)return;
    typingTimer=setTimeout(()=>{
      if(view.isConnected)local();
    },140);
  }
  input.oncompositionend=queueSuggestions;
  input.oninput=queueSuggestions;
  input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
  $('form').onsubmit=async e=>{
    e.preventDefault();const q=input.value.trim();
    if(!q)return local();
    input.blur();cancelSearch();trip.hidden=true;selected=null;draw();
    const loc=coordinatePair(q);
    if(loc){input.value='';local();return select({loc,droppedPin:true})}
    request=new AbortController();
    const current=request;
    // Local, catalog and address results arrive independently. A slow catalog
    // must never hold back an address or replace it when the catalog catches up.
    const localItems=nearbyMatches(q);
    let regional=[],address;
    const active=()=>request===current&&view.isConnected&&!selected;
    function showMatches(){
      const nearby=mergeArt(localItems,regional);
      if(!address){
        if(nearby.length)results(nearby,t('map.world','World destinations'));
        return;
      }
      const {hits:rows,area}=address;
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
    }
    showMatches();
    status.textContent=t('map.looking','Looking up address…');
    searchArt(q,0,8,current.signal).then(({rows})=>{
      if(!active()||current.signal.aborted||!rows.length)return;
      regional=rows;
      showMatches();
    }).catch(()=>{}); // Catalog failure leaves local and address results intact.
    const timer=setTimeout(()=>current.abort(),12000);
    try{
      address=await worldwide(q,current.signal);
      if(active()&&!current.signal.aborted)showMatches();
    }catch{
      if(!active())return;
      if(localItems.length||regional.length)showMatches();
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
      Object.hasOwn(andersonWorks,id)?campusWalks.find(p=>p.exhibitId===id):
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

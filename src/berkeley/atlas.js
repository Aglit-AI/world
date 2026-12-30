import {andersonWorks,andersonApproach,andersonFocus} from './andersonWorks.js';
import {washingtonApproach,washingtonArt} from './washingtonArt.js';
import {machuPicchu,machuPicchuWalks} from './machuPicchu.js';
import {neighbors as monumentNeighbors,monumentPlan} from './monumentPlans.js';
import {worldLabel} from '../submaps/circulation.js';
import {emit,G} from '../core.js';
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
import {fold,landmarks,worldwide,authored,songMatches,shibuya,bund} from './search.js';
import {coveragePanel} from './coverage.js';
import {siteLabel,siteBanner,region as localityRegion,placeParts,shortPlace} from '../locality.js';
import {detailedAreas} from './detailedAreas.js';
import {monumentCities} from './popularMonuments.js';
import {popularAreas,officePlaces,popularSights,uclouvain,mcmaster} from './popularAreas.js';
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
  ["visit-n1038392833", "Delhi · Mehrauli Garden Tombs", [28.52069, 77.183317], [28.5210119, 77.1832837], -0.16, [["Enclosure", [[-6, 19, 3, 6, "West vestibule"], [3, 19, 3, 6, "East vestibule"], [-15, 25, 30, 7, "Forecourt"], [-15, -8, 30, 17, "North court"], [-19, -7, 4, 37, "West passage"], [15, -7, 4, 37, "East passage"], [-1.65, 25, 3.3, 6, "South stair"], [-13, 3, 2, 6, "West stair"], [11, 3, 2, 6, "East stair"], [-3, 19, 6, 6, "Vaulted chamber"], [-5.49, -5.49, 10.98, 10.98, "Domed tomb"]]], ["Memorial garden", [[-3.3, 9, 6.6, 16, "Terrace"], [-15, 9, 11.7, 16, "West graves"], [3.3, 9, 11.7, 16, "East graves"], [-3.3, 13.7, 6.6, 6.6, "Chhatri"]]]], "visit-q7286369"],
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
  ['jodrell-bank',walk('jodrell-lovell',t('atlas.lovellTelescope','Jodrell Bank · Lovell Telescope'),[53.236121,-2.3067963],[53.2365,-2.308],-.28)],
  [redwoodSquare.id,{...walk(redwoodSquare.id,redwoodSquare.name,redwoodSquare.loc,
    redwoodSquare.look,redwoodSquare.pitch),tier:0}],
  ['jerusalem',jaffaGate],
  ...taiwanPlaces.map(stop=>[stop.city,stop]),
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
  ['new-york',[[recentRoute('recent-libertyinfo'),'Liberty Island Information Center','Liberty Island Visitor Center']]],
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
const viewpoints=[needleDoor,...machuViews,crossing,...cityCenters.values(),...extraVisits,...amazonPlaces,howard,...recentWalks,davisWestWalk];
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
    import('./popularRegistry.js'),artistPlaces(),import('./mallAtlas.js'),import('./caltechMap.js'),import('./downtownBerkeley.js')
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
    authored,streets:destinations.filter(p=>(!needle||p.nearbyRoute!==needle)&&p.resume&&Number.isFinite(p.yaw))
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
        const outlines=streets.mountedOutlines();
        const houses=outlines.flatMap(layer=>layer.houses);
        if(outlines.crossings)Object.assign(houses,outlines.crossings);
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
              <a href="https://doi.org/10.2905/85005901-3A49-48DD-9D19-6261354F56FE" target="_blank" rel="noopener">© European Commission JRC · Pesaresi &amp; Politis · GHS-BUILT-H R2023A (2018 → 400 m)</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) · <a href="https://www.mlit.go.jp/plateau/" target="_blank" rel="noopener">MLIT PLATEAU</a> (modified) · Photon ·
              <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) ·
              <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a></p>
            <p><b>${msg('map.terrain','Terrain and imagery')}</b>
              <a href="https://www.gebco.net/data-products/undersea-feature-names" target="_blank" rel="noopener">IHO-IOC GEBCO Gazetteer of Undersea Feature Names</a> · GEBCO 2020 · Mapzen Terrarium · <a href="https://www.gmrt.org/" target="_blank" rel="noopener">GMRT Synthesis</a> (CC BY 4.0) ·
              Roof colours adapted from <a href="https://www.pdok.nl/-/luchtfoto-2025-nu-beschikbaar-bij-pdok" target="_blank" rel="noopener">Beeldmateriaal Nederland · Het Waterschapshuis / PDOK</a> and <a href="https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad" target="_blank" rel="noopener">Ortofoto PNOA Máxima Actualidad © Sistema Cartográfico Nacional · IGN España / scne.es</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) · <a href="https://www.swisstopo.admin.ch/en/orthoimage-swissimage-10" target="_blank" rel="noopener">© swisstopo · SWISSIMAGE</a> · USGS 3DEP / The National Map · © IGN France <a href="https://www.data.gouv.fr/datasets/bd-ortho-r" target="_blank" rel="noopener">BD ORTHO</a> / <a href="https://www.data.gouv.fr/datasets/rge-alti-r" target="_blank" rel="noopener">RGE ALTI</a> (modified) ·
              <a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイル · GSI Japan seamless aerial imagery</a> (modified) · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">Mapzen</a></p>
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
    if(devMap)for(const item of recentWalks)indexLandmark(item===needle?needleDoor:item);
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
    if(item.directory?.selectedShop)button.textContent+=' · '+shopFloor(item.directory);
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
    if(item.view?.palmTour&&!preview&&!G.player.ride)travel.textContent=t('tour.jump','Skydive');
    trip.classList.toggle('pin-only',!!item.pinOnly);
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
  // At the public approach the next map opens with the selected shop first.
  // Its original directory object carries the exact floor and marker.
  const nearbyShop=!preview&&!range&&lastShop&&metres(lastShop.loc,frame.coords(px,pz))<125?lastShop:null;
  let deckOpen=!range&&!nearbyShop,categoryOpen=false,page=0,collection=areaCenters,lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);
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
  let partial=devAtlas&&!range;
  if(partial)popularEpicenters().then(({stops})=>{
    if(!view.isConnected)return;
    // Keep already visible cards in place while the remaining pages load.
    const active=new Set(areaCenters.map(p=>p.areaId));
    for(const stop of stops)if(!active.has(stop.areaId))areaCenters.push(stop);
    partial=false;
    randomTravel.disabled=!areaCenters.length;
    if(collection!==areaCenters||!deckOpen||input.value.trim())return;
    lastPage=Math.max(0,Math.ceil(areaCenters.length/pageSize)-1);
    if(selected)return;
    pages.hidden=lastPage===0;
    next.disabled=page===lastPage;
    number.textContent=formatNumber(page+1)+' / '+formatNumber(lastPage+1);
    if((page+1)*pageSize>active.size)local();
  }).catch(error=>console.warn('[atlas] additional arrivals unavailable',error));
  randomTravel.onclick=()=>{
    if(range||travel.disabled||randomTravel.disabled||!areaCenters.length||!view.isConnected)return;
    cancelSearch();
    const pick=luckyStop(areaCenters,frame.coords(px,pz),partial);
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
    const suggestions=destinations.concat(seafloor).filter(p=>terms.every(t=>p.key.includes(t))&&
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
          starts.push({...other,key});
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
    const art=candidates.filter(p=>p.artId),seenArt=new Set();
    // A Shibuya query can return the same outdoor camera twice. Keep
    // only its first appearance, preserving distinct shop and art targets.
    let crossingShown=false;
    const otherMatches=candidates.filter(p=>{
      if(needle&&p!==needle&&!p.entry&&!p.artId&&p.loc&&
        (exactWalk===needle||candidates.includes(needle))&&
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

import {worldLabel} from '../submaps/circulation.js';
import {emit} from '../core.js';
import {reviewedPlaces,artistPlaces} from './tierZeroPlaces.js';
import {mapNav,mapTrip,mapBrowse} from '../mapControls.js';
import {diveSites,divePin} from './dives/sites.js';
import {localCapture,watchCapture} from './captureOptIn.js';
import { observationLayer } from '../sightingMap.js';
import {distanceKm,shortDistance} from '../distance.js';
import {t, htmlText as msg, number as formatNumber} from '../i18n.js';
import {artDirectory,browseArt,searchArt,asDestination,localArtBatches} from './artLibrary.js';
import {fold,landmarks,worldwide,authored,songMatches} from './search.js';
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
const artById=new Map(authored.filter(p=>p.artId).map(p=>[p.artId,p]));
// Arrival text only. The map and the travel resolver keep the authored label.
function arrivalBanner(item){
  if(item.view?.favorite)return;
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
const destinations=popularAreas.map(([lat,lon,name,category,id])=>{
  const entrance=id==='louvre-court'?{buildingId:id,outdoor:true,resume:true,yaw:Math.atan2(60,19),view:{pitch:-.145}}:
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
const rad=Math.PI/180;
// The centre of a pyramid is inside solid masonry. A named map pin at
// the monument opens the existing visitor station for explicit travel.
const pyramidPins=authored.filter(p=>p.artId?.startsWith('giza-')&&outdoorArt[p.artId]?.model==='pyramid')
  .map(item=>({item,pos:project(...item.view.art),aliases:new Set([item.name,...(outdoorArt[item.artId].mapAliases||[])].map(fold))}));
function pyramidMatch(p){
  if(!p.loc||p.entry||p.artId)return;
  const name=fold(p.title||p.name||'');
  return pyramidPins.find(q=>q.aliases.has(name)&&metres(q.item.view.art,p.loc)<1000)?.item;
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
// pagination. Travel for me draws only from this same list across all pages.
// Keep the Popular stop bound to the street entry even if its display name changes.
const wangResidence=authored.find(p=>p.siteId==='huzhou-qiusong');
const areaWalks=[
  ['berkeley',{...walk('uc-berkeley','UC Berkeley · Memorial Glade',[37.873015,-122.259835],[37.872060,-122.257832],-.154386),tier:0}],
  ['huzhou',routeWalk('huzhou-qiusong',wangResidence?.name,wangResidence)],
  ['tokyo',walk('tokyo-akihabara','Tokyo · Akihabara',[35.6995855,139.7711704],[35.6998020,139.7711927],-.243179)],
  ['paris',walk('paris-louvre','Paris · Cour Napoléon',[48.8603282,2.3365128],[48.861027,2.335859],-.06559)],
  ['giza',landmarkWalk('giza','Giza · Great Pyramid','giza-khufu')],
  ['san-francisco',sfStart],
  ['rio',walk('carioca-368659554','Rio de Janeiro · Passeio Público',[-22.91375569,-43.17605595],[-22.91379088,-43.17596614],-0.029)],
  ['seoul',routeWalk('seoul','Seoul · Geunjeongjeon',authored.find(p=>p.name==='Seoul · Geunjeongjeon'))],
  ['perth',walk('perth-cenotaph','Perth · Kings Park',[-31.9608004,115.8445099],[-31.9608419,115.8446559],-0.158)],

  ['stanford',walk('stanford','Stanford · Inner Quad',[37.427490,-122.170250],[37.427163,-122.170360],-.157919)],
  ['rome',walk('italia-52332687','Rome · Piazza Navona',[41.8991739,12.47303256],[41.89895619743591,12.473090397435895],-0.445)],
  ['accra',walk('savanna-169866122','Accra · Black Star Square',[5.54711702,-0.19253964],[5.546474450000001,-0.1924081],-0.166)],
  ['beijing',routeWalk('beijing','Beijing · Hall of Supreme Harmony',authored.find(p=>p.name==='Beijing · Hall of Supreme Harmony'))],
  ['chicago',walk('chicago-cloud-gate','Chicago · Millennium Park',[41.882653,-87.623149],[41.88268156,-87.62331827],-.18)],
  ['wellington',walk('harbour-11467325410','Wellington · Botanic Garden',[-41.28186526,174.76812463],[-41.2819038,174.768122],-0.04)],
  ['los-angeles',walk('ucla','UCLA · Royce Hall',[34.072100,-118.442182],[34.072483,-118.442182],-.13981)],
  ['jaipur',walk('deccan-102878289','Jaipur · Jantar Mantar',[26.92429924,75.82512767],[26.9244807,75.82489335],-0.297)],

  ['washington-dc',landmarkWalk('dc-mall','Washington, DC · National Mall','dc-washington')],
  ['kyoto',walk('kyoto-fushimi','Kyoto · Fushimi Inari Taisha',[34.96711483,135.77232414],[34.967131,135.772653],-.19)],
  ['cape-town',walk('fynbos-ct4','Cape Town · Company’s Garden',[-33.92643862,18.41720643],[-33.92645108066385,18.417246581421765],-0.086)],
  ['palo-alto',routeWalk('palo-alto','Palo Alto · Caltrain Station',authored.find(p=>p.name==='Palo Alto · Caltrain Station'))],
  ['istanbul',walk('istanbul-109874498','Istanbul · Sultanahmet Square',[41.00716952,28.97663014],[41.0071133,28.976675677777777],-0.47)],
  ['davis',walk('uc-davis','UC Davis · Water Tower',[38.534844,-121.751103],[38.5350885,-121.750919],-.18)],
  ['mexico-city',walk('maguey-4143247400','Mexico City · UNAM sculpture walk',[19.31544947,-99.18330863],[19.3155314,-99.1833338],-0.13)],
  ['new-york',landmarkWalk('ny-liberty','New York · Liberty Island','ny-liberty')],

  ['wellesley',walk('wellesley','Wellesley · Wang Campus Center',[42.2941078,-71.3088709],[42.2942824,-71.3088233],-.13)],
  ['florence',walk('italia-1280727034','Florence · Piazza della Signoria',[43.76930502,11.25582291],[43.7692849,11.2559034],-0.249)],
  ['mountain-view',routeWalk('mountain-view','Mountain View · Gradient Canopy',authored.find(p=>p.name==='Googleplex · Gradient Canopy'))],
  ['singapore',walk('straits-cenotaph','Singapore · Esplanade Park',[1.290497,103.853478],[1.29028,103.853694],-0.22)],
  ['pasadena',walk('caltech','Caltech · Beckman Mall',[34.138857,-118.125542],[34.139190,-118.125539],-.18)],
  ['chandigarh',walk('deccan-5790192353','Chandigarh · Capitol Complex',[30.75950871,76.80414741],[30.7596107,76.8040942],-0.321)],
  ['palm-beach',routeWalk('palm-beach-mar-a-lago','Palm Beach · Mar-a-Lago',authored.find(p=>p.title==='Mar-a-Lago'))],
];
const cityCenters=new Map();
for(const [city,stop] of areaWalks){
  if(stop&&!cityCenters.has(city))cityCenters.set(city,stop);
}
// Keep one anchor per city. The second SF office is a requested stop,
// independent of the default SF search result and the city coverage count.
const howard=walk('sf-foundry-square','San Francisco · Anthropic',[37.7883949,-122.3963326],[37.78840763,-122.3965062],-.18);
// Allen owns the first two positions. Artists add routes in areaWalks,
// never reorder these pins or promote their own stops into the showcase.
const popularPinsByCity=['berkeley','huzhou'];
const showcaseCities=['kyoto','cape-town','istanbul','chicago','wellington','giza'];
function popularOrder(){
  const take=keys=>keys.map(key=>cityCenters.get(key)).filter(Boolean);
  const pinned=take(popularPinsByCity),featured=take(showcaseCities);
  const reserved=new Set([...pinned,...featured]);
  const others=[...cityCenters.values()].filter(stop=>!reserved.has(stop));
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
function detailLayer(svg,includeArt,buildings,frame,reviewed){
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
    svg.insertBefore(overlay,hints);
    import('./artDetailLayer.js').then(({artRings})=>{
      if(closed||!svg.isConnected)return;
      layer=artRings(overlay);
      if(lastView)layer.move(...lastView);
    }).catch(()=>{});
  }
  function draw(cx,cy,scale,w,h){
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
export function atlas(body,close,frame,[px,pz],names,go,readCoverage,preview,previous,camera,snapshots=[],range,underwater=false,buildings,reviewed){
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
      <button type="button" class="atlas-google" aria-label="${msg('map.street','Open Google Street View in a new tab')}">Street View</button>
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
  const drawDetail=locationPreview||range?.taxon&&!range.material?null:detailLayer($('.atlas-detail'),!range,range?null:buildings,frame,reviewed);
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
    if(item.draftFloor||item===station){
      const badge=document.createElement('small');
      badge.textContent=item.outdoor?(item.view?.art?t('floor.art','Art'):t('floor.outdoors','Outdoors'))+' · '+t('map.draft','Draft'):t('map.draft','Draft');
      button.append(badge);
    }else if(Number.isFinite(item.d)){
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
    const item=artById.get(selected?.artId)||selected;
    if(!item||item.range||selected.pinOnly||item.pinOnly||travel.disabled)return;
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
    cancelSearch();popularOpen=categoryOpen=false;input.value='';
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
  let popularOpen=!range,categoryOpen=false,page=0,collection=areaCenters,lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);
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
      if(at<0)searchPlaces.push(item);
      else if(searchPlaces[at].status!=='pass')searchPlaces[at]={...searchPlaces[at],...item};
    }
  });
  const randomTravel=$('.atlas-random');
  randomTravel.hidden=!!range;
  randomTravel.disabled=!areaCenters.length;
  randomTravel.onclick=()=>{
    if(range||travel.disabled)return;
    const all=areaCenters,here=frame.coords(px,pz);
    const away=all.filter(p=>metres(p.loc,here)>25&&p.areaId!==selected?.areaId);
    const pool=away.length?away:all;
    if(!pool.length)return;
    const pick=pool[Math.floor(Math.random()*pool.length)];
    cancelSearch();
    selected=pick;
    travel.click();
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
    else if(!preview&&!categoryOpen&&!popularOpen&&favorites.getAttribute('aria-pressed')!=='true'&&nearDirectories().length)local();
  });
  filter.onchange=()=>{
    if(!filter.value)return browse(true);
    categoryOpen=true;popularOpen=false;input.value='';
    collection=filter.value==='Malls'?malls:destinations.filter(p=>!filter.value||p.category===filter.value);
    if(filter.value==='Campuses')collection=campuses.concat(collection);
    if(filter.value==='Sights')collection=[...galleries,...collection];
    if(filter.value==='Underwater')collection=collection.concat(seafloor);
    page=0;lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);local();
  };
  function results(items,title,paged=false){
    tilePreview?.abort();selected=null;trip.hidden=true;status.textContent=title;
    favorites.setAttribute('aria-pressed','false');
    
    popular.setAttribute('aria-pressed',String(paged&&popularOpen));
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
  function browse(showPopular){
    input.value='';filter.value='';categoryOpen=false;popularOpen=showPopular;
    collection=areaCenters;page=0;lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);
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
    list.querySelector('button')?.focus({preventScroll:true});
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
        img=new Image();img.alt='';img.draggable=false;img.referrerPolicy='origin';
        img.src='https://tile.openstreetmap.org/'+level+'/'+((i%count+count)%count)+'/'+j+'.png';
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
      const name=art?label:priority&&label.length<=32?label:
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
    if(e.target.closest('.atlas-nav,.atlas-google,.atlas-trip,.atlas-credit,a'))return;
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
    const cityStart=sfQuery(key)?sfStart:
      key.includes('valencia')&&terms.every(t=>fold(valencia.name).includes(t))?valencia:
      key.includes('battery')&&terms.every(t=>fold(battery.name).includes(t))?battery:null;
    const starts=cityStart?[{...cityStart,key}]:[];
    const candidates=[...starts,...listed,...indoor,...featured,...matches.filter(i=>i.entry||i.key===key),...suggestions,
      ...matches.filter(i=>!i.entry&&i.key!==key),...songMatches(key)];
    // A campus tower is both a named building and an artwork. Keep the
    // authored approach, including its camera, when both name the same site.
    const art=candidates.filter(p=>p.artId),seenArt=new Set();
    return candidates.filter(p=>{
      if(starts.includes(p))return true;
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
    if((popularOpen||categoryOpen)&&!text){
      const start=page*pageSize;
      const first=collection.slice(start,start+pageSize);
      results(first,popularOpen||collection.length?'':t('map.noFloor','No floor maps available.'),true);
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

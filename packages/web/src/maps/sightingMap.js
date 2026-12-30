import { materialLayer } from '../mechanics/materials/materialMap.js';
import { regionalBirdCell } from '../wildlife/birdRanges.js';
// GBIF Backbone exact, accepted taxon matches. Taxon names come from the
// game catalog. Never construct these URLs from user text or a player location.
import { t,number } from '../i18n.js';
const taxa = new Map(Object.entries({
  'Corvus corone':9409796, 'Corvus brachyrhynchos':2482507, 'Corvus macrorhynchos':2482487, 'Corvus orru':2482491,
  'Turdus migratorius':9510564, 'Spinus psaltria':5231647, 'Erithacus rubecula':2492462, 'Turdus merula':2490719,
  'Passer domesticus':5231190, 'Junco hyemalis':9362842, 'Melospiza melodia':2492196, 'Passer montanus':5231198,
  'Poecile atricapillus':2487805, 'Zonotrichia capensis':5231103, 'Poecile rufescens':2487783, 'Parus major':9705453,
  'Sialia mexicana':2490936, 'Sialia sialis':2490941, 'Aphelocoma woodhouseii':5844900, 'Aphelocoma californica':2482414,
  'Zenaida macroura':2495347, 'Sturnus vulgaris':9809229, 'Columba palumbus':2495455, 'Columba livia':2495414,
  'Acridotheres tristis':2489005, 'Zosterops japonicus':9300456, 'Sciurus carolinensis':5219681, 'Sciurus niger':5219683,
  'Sciurus griseus':5219672, 'Sylvilagus floridanus':2436886, 'Sylvilagus nuttallii':2436854, 'Sylvilagus bachmani':2436846,
  'Oryctolagus cuniculus':2436940, 'Sylvilagus audubonii':2436910, 'Danaus plexippus':5133088, 'Vanessa cardui':4299368,
  'Pieris rapae':1920496, 'Vanessa atalanta':1898286, 'Colias eurytheme':5137694, 'Pieris brassicae':1920506,
  'Gonepteryx rhamni':1920712, 'Phoebis sennae':1919653, 'Falco peregrinus':2481047,
  'Quercus agrifolia':2880791, 'Quercus suber':2879411, 'Sequoia sempervirens':2683909,
  Taraxacum:7787708, Magnolia:2888195, Arctostaphylos:2882486,
}));
export function sightingsFor(name, guide, id='') {
  const scientific=guide.scientific;
  if(guide.marineId)id='catalog_'+guide.marineId;
  const gbif=taxa.get(scientific);
  const recorded=/^catalog_[1-9]\d{0,10}$/.test(id);
  const {areas,preferredArea,group}=guide;
  if(!gbif&&!recorded&&!areas?.length)return;
  const distribution=!!areas?.length||recorded||id.startsWith('native_')||scientific==='Falco peregrinus';
  const places=areas?.length?areas:guide.regions?.length?guide.regions:[{lat:20,lon:0,zoom:2}];
  return {name,taxon:gbif||id||scientific,places,id,scientific,distribution,areas,preferredArea,group};
}

// Use the Journal's chosen survey when it covers the reference point.
// Only rank existing areas. The reference itself never becomes a travel pin.
function firstArea(places,point){
  if(!Number.isFinite(point?.lat)||!Number.isFinite(point?.lon))return places[0];
  // The selected survey or grid takes precedence over overlapping evidence.
  if(point.key!=null||point.code!=null){
    const exact=places.find(p=>p.lat===point.lat&&p.lon===point.lon&&(!point.key||p.key===point.key));
    if(exact)return exact;
  }
  const birdCell=regionalBirdCell(point.lat,point.lon);
  let best=places[0],closest=Infinity,covered=false;
  for(const p of places){
    const dx=(p.lon-point.lon+540)%360-180;
    const km=111.2*Math.hypot(p.lat-point.lat,dx*Math.cos((p.lat+point.lat)*Math.PI/360));
    const survey=p.birdCell!=null?birdCell===p.birdCell:!p.bits&&km<=p.radius;
    if((survey&&!covered)||(survey===covered&&km<closest)){
      covered=survey;closest=km;best=p;
    }
  }
  return best;
}

// Fit compact records together, so a survey doesn't hide its entire cell.
// Keep wide or date-line-spanning ranges in global context. The reset control
// always returns to a complete world view.
function rangeCamera(places){
  let west=180,east=-180,south=90,north=-90;
  for(const {lat,lon} of places){
    west=Math.min(lon,west);east=Math.max(lon,east);
    south=Math.min(lat,south);north=Math.max(lat,north);
  }
  const zoom=Math.min(18,230/(east-west+2),115/(north-south+2));
  return zoom<1.4?{}:{x:(west+east)/2,y:(north+south)/2,zoom};
}

// Draw survey radii and grid boundaries from the same evidence as the habitat picker.
// Neither exact locations of animals nor the player's position leave the game.
export function observationLayer(view,side,data,center,travel){
  if(data.material)return materialLayer(view,side,data,center);
  const abort=new AbortController();
  view.closest('.atlas').classList.add('journal-locations');
  const controls=import('./journalGlobe.js');
  controls.then(({expandControl})=>{
    if(!abort.signal.aborted)expandControl(view.querySelector('.atlas-nav'),abort.signal);
  }).catch(()=>{});
  const point=(lat,lon)=>{
    const deg=n=>number(n,{maximumFractionDigits:4})+'°';
    return {lat,lon,point:true,name:deg(lat)+', '+deg(lon)};
  };
  const heading=document.createElement('b'),note=document.createElement('p');
  heading.textContent=data.name;
  note.setAttribute('role','status');
  note.textContent=t('guide.locationsLoading','Loading locations…');
  side.replaceChildren(heading,note);
  view.closest('.atlas').classList.add('observations');
  let paint=()=>{};
  const update=(...args)=>paint(...args);
  update.dispose=()=>abort.abort();
  function reported(){
    const reports=reportedLayer(view,side,data,center);
    const marker=document.createElement('span');
    marker.className='atlas-pin chosen';marker.hidden=true;
    view.querySelector('.atlas-pins').append(marker);
    let pin;
    paint=(level,count,size,ox,oy,w,h)=>{
      reports(level,count,size,ox,oy,w,h);
      if(!pin)return;
      const width=count*size,u=(pin.lon+180)/360;
      marker.style.left=((u+Math.round((ox+w/2)/width-u))*width-ox)+'px';
      marker.style.top=((1-Math.asinh(Math.tan(pin.lat*Math.PI/180))/Math.PI)*width/2-oy)+'px';
    };
    update.overview=false;
    update.tap=(lat,lon)=>{
      pin=point(lat,lon);marker.hidden=false;
      travel.preview({...travel.destination(pin),point:true});
    };
  }
  if(!data.distribution&&!data.areas?.length){reported();return update}
  update.overview=true;
  const regions=data.areas?Promise.resolve(data.areas):
    import('../wildlife/distribution.js').then(({possibleAreas})=>possibleAreas(data.id,data.scientific,abort.signal));
  regions.then(async places=>{
    if(abort.signal.aborted||!view.isConnected)return;
    if(data.additionalAreas)places=data.additionalAreas.concat(places);
    places=places.filter(p=>p?.name&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&
      Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180&&(p.bits||Number.isFinite(p.radius)&&p.radius>0));
    if(!places.length){
      if(typeof data.taxon==='number'){
        data.distribution=false;
        reported();
        center(data.places[0]);
      }else{
        update.overview=false;
        note.textContent=t('guide.noLocations','No mapped areas are available for this species.');
        center(data.places[0]);
      }
      return;
    }
    // Preserve an explicitly chosen cell. For ordinary opens prefer places
    // with a supported encounter over an isolated, historical-only report.
    const eligible=places.filter(p=>p.bits!==16&&!p.reportOnly);
    const selected=data.preferredArea?.code!=null||data.preferredArea?.key!=null;
    const first=firstArea(eligible.length&&!selected?eligible:places,data.preferredArea);
    if(first!==places[0])places=[first,...places.filter(p=>p!==first)];
    data.places=places;
    const layer=document.createElement('div'),buttons=document.createElement('div'),credit=document.createElement('a');
    layer.className='atlas-tiles field-sightings';buttons.className='sighting-regions';
    layer.setAttribute('aria-hidden','true');layer.style.pointerEvents='none';
    view.insertBefore(layer,view.querySelector('.atlas-pins'));
    const hasBirdGrid=places.some(p=>p.birdCell!=null);
    const legend=t('geo.encounter','Choose a spot to preview travel. Habitat, season and time of day affect encounters.');
    const review=document.createElement('button'),pin=document.createElement('span');
    review.type='button';review.className='btn gold';
    review.style.cssText='flex:none;white-space:normal;overflow-wrap:anywhere;min-height:44px';
    pin.className='atlas-pin chosen';pin.setAttribute('aria-hidden','true');
    view.querySelector('.atlas-pins').append(pin);
    heading.after(review);
    const {speciesPager}=await import('../journal/speciesPager.js');
    if(abort.signal.aborted||!view.isConnected)return;
    const toggle=document.createElement('button'),key=document.createElement('div');
    key.className='geo-key';key.hidden=true;
    toggle.className='geo-switch';toggle.type='button';
    // Secondary information stays available to keyboard users and in Credits.
    // The default view contains just the species, scale and the map.
    const {heatKey,localHeat}=await import('./locationHeat.js');
    if(abort.signal.aborted||!view.isConnected)return;
    const bar=document.createElement('div'),more=document.createElement('button'),info=document.createElement('div');
    bar.className='heat-toolbar';info.className='heat-info';
    more.type='button';more.className='geo-switch';
    more.textContent=t('heat.details','Details');
    function details(open){
      info.hidden=!open;
      more.setAttribute('aria-expanded',String(open));
      side.scrollTop=0;
    }
    more.onclick=()=>details(info.hidden);
    details(false);
    heatKey(key);key.hidden=false;
    bar.append(heading,key,toggle,more);
    info.append(review,note);
    side.replaceChildren(bar,info);
    view.closest('.atlas').classList.add('heat-range');
    const camera=rangeCamera(places);
    let selection,landing,chosen,overview;
    function local(){
      overview?.abort();overview=null;update.overview=false;
      toggle.setAttribute('aria-pressed','false');
      toggle.textContent=t('heat.world','World view');
    }
    review.onclick=()=>{details(false);local();center(chosen,true);travel.preview(landing)};
    async function worldwide(){
      if(overview){local();center(chosen);return}
      // Suppress street tile requests while the world layer is visible.
      update.overview=true;
      center(chosen);
      const request=overview=new AbortController();
      const {signal}=request;
      toggle.setAttribute('aria-pressed','true');
      toggle.textContent=t('heat.local','Local view');
      try{
        const {globe,areaName,coordinates}=await controls;
        if(signal.aborted)return;
        const spots=places.map(place=>{
          const circle=!place.bits&&place.birdCell==null;
          return {place,lat:place.lat,lon:place.lon,circle,step:place.birdCell!=null?360/256:1};
        });
        await globe(view,signal,{spots,camera,title:data.name,active:chosen,
          describe:p=>{
            if(p.point)return coordinates(p);
            const place=p.place||p;
            if(place.birdCell!=null)return areaName({...p,code:place.birdCell},256);
            if(place.bits)return areaName({...p,code:Math.floor(p.lat+90)*360+Math.floor(p.lon+180)},360);
            return place.name;
          },
          pick:p=>choose(p.point?point(p.lat,p.lon):p.place||p)});
        if(signal.aborted)return;
      }catch{
        if(!signal.aborted){local();details(true);center(chosen);note.textContent=t('geo.mapError','World view unavailable. Choose a location below.')}
      }
    }
    if(globalThis.DecompressionStream){
      toggle.onclick=()=>{details(false);worldwide()};
    }else toggle.hidden=true;
    const pageSize=12;
    let page=-1;
    const pager=speciesPager(delta=>showPage(page+delta,true));
    pager.root.setAttribute('aria-label',t('geo.placePages','Location pages'));
    function showPage(index,turn=false){
      const pages=Math.ceil(places.length/pageSize);
      page=Math.min(pages-1,Math.max(0,index));
      pager.update(page,pages);
      const start=page*pageSize;
      buttons.replaceChildren(...places.slice(start,start+pageSize).map(place=>{
        const b=document.createElement('button');
        b.type='button';b.textContent=place.name;
        b.setAttribute('aria-pressed',String(place===chosen));
        if(place===chosen)b.style.backgroundColor='var(--world-active)';
        b.onclick=()=>choose(place);
        return b;
      }));
      buttons.scrollTop=0;
      if(turn)buttons.firstElementChild?.focus({preventScroll:true});
    }
    function choose(place){
      details(false);
      showArea(place);
      travel.preview(landing);
    }
    update.tap=(lat,lon)=>choose(point(lat,lon));
    function showArea(place,initial=false){
      const startWorld=initial&&toggle.isConnected;
      if(!startWorld)local();
      chosen=place;
      showPage(Math.floor(places.indexOf(place)/pageSize));
      selection?.abort();
      const request=selection=new AbortController();
      const provider=place.bits===16?t('heat.report','GBIF · Report only'):place.bits===8?'GBIF':
        ['','GBIF','OBIS','GBIF + OBIS','OBIS speciesgrids'][place.bits||0];
      const caption=place.habitat?t('dive.habitatArea','Simulated habitat in World. This area does not identify a wild sighting.'):place.dive?t('dive.possible','OBIS · Simulated dive area based on regional reports. Encounters vary by visit.'):provider?provider+' · '+legend:legend;
      note.textContent=place.reportOnly?t('heat.only','Reported here. No confirmed spawn.'):place.point?t('geo.customHint','Custom destination. This pin does not represent a species report.'):caption;
      landing=travel.destination(place);
      if(place.point)landing.point=true;
      if(place.reportOnly||place.bits===16)landing.reportOnly=true;
      review.textContent=t('guide.travelPreview','Preview travel to {name}',{name:landing.name});
      if(startWorld)worldwide();
      else center(place,!initial);
      if(place.reportOnly||!place.key||place.birdCell!=null)return;
      import('../wildlife/timing.js').then(({timing})=>timing(place.key,data.scientific,request.signal)).then(hint=>{
        if(abort.signal.aborted||request.signal.aborted||!hint)return;
        const peak=[hint.period,hint.months].filter(Boolean).join(' · ');
        if(peak)note.textContent=place.name+' · '+peak+'. '+caption;
      }).catch(()=>{});
    }
    abort.signal.addEventListener('abort',()=>{selection?.abort();local()},{once:true});
    credit.href='https://www.inaturalist.org/';credit.target='_blank';credit.rel='noopener noreferrer';
    credit.textContent=t('guide.locationSource','Area records from iNaturalist and local surveys');
    info.append(pager.root,buttons);
    citation('Natural Earth · 1:110m','https://www.naturalearthdata.com/');
    if(places.some(p=>p.reportOnly||!p.dive&&!p.bits&&!p.habitat&&p.birdCell==null))info.append(credit);
    if(places.some(p=>p.dive))citation('OBIS','https://obis.org/');
    function citation(title,href){
      const a=document.createElement('a');
      a.href=href;a.textContent=title;a.target='_blank';a.rel='noopener noreferrer';
      info.append(a);
    }
    if(places.some(p=>p.bits&24)){
      citation('M. Trekels (2026) · Global Biodiversity Data Cube v2 · CC BY 4.0','https://doi.org/10.5281/zenodo.18474988');
      citation('GBIF · 2026-01-05','https://doi.org/10.15468/dl.7q6xex');
      citation(t('heat.sample','Sampled records · 1950–2025'),new URL('../../assets/species/cube-credits.json',import.meta.url));
    }
    if(places.some(p=>p.bits&4)){
      citation('OBIS + GBIF · speciesgrids','https://github.com/iobis/speciesgrids');
      citation('OBIS · UNESCO',new URL('../../assets/species/sea-credits.json',import.meta.url));
    }
    if(typeof data.taxon==='number')citation(t('guide.source','Observations from GBIF'),'https://www.gbif.org/species/'+data.taxon);
    if(places.some(p=>p.bits&1))citation('GBIF · CC0 · 2016–2025','https://www.gbif.org/occurrence/search');
    if(places.some(p=>p.bits&2))citation(t('guide.obis','OBIS · UNESCO · Dataset credits'),new URL('../../assets/species/obis-credits.json',import.meta.url));
    if(hasBirdGrid){
      citation('Imani et al. (2026) · eBird · Cornell Lab of Ornithology · GBIF','https://doi.org/10.15468/aomfnb');
      citation('eBird · CC BY 4.0','https://creativecommons.org/licenses/by/4.0/');
      citation('GBIF · CC0 + eBird · 1.40625°',new URL('../../assets/species/bird-credits.json',import.meta.url));
    }
    if(hasBirdGrid||places.some(p=>p.bits)){
      buttons.style.maxHeight='min(36vh,22rem)';buttons.style.overflowY='auto';buttons.style.flexShrink='0';
      citation('GeoNames · CC BY 4.0','https://www.geonames.org/');
    }
    if(places.some(p=>p.checklist==='cairo-metro')){
      const survey=document.createElement('a');
      survey.href='https://www.eib.org/attachments/registers/47052553.pdf#page=130';
      survey.target='_blank';survey.rel='noopener noreferrer';
      survey.textContent=t('nature.cairoSource','Cairo Metro environmental assessment, p. 120');
      info.append(survey);
    }
    const northing=lat=>(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2;
    const drawHeat=localHeat(layer,places);
    paint=(level,count,size,ox,oy,w,h)=>{
      const width=count*size,cx=(ox+w/2)/width;
      const [lat,lon]=landing.loc,u=(lon+180)/360;
      pin.style.left=((u+Math.round(cx-u))*width-ox)+'px';
      pin.style.top=(northing(lat)*width-oy)+'px';
      drawHeat(width,ox,oy,w,h);
    };
    showArea(places[0],true);
  }).catch(()=>{
    if(abort.signal.aborted)return;
    update.overview=false;
    note.textContent=t('guide.locationError','Locations could not load. Reopen the map to try again.');
    center(data.places[0]);
  });
  return update;
}

// Use the atlas' Web Mercator camera, but a separate, read-only layer.
// At zoom 5 each hexagon is still tens of kilometres wide in California.
function reportedLayer(view, side, data, center) {
  const layer = document.createElement('div'), tiles = new Map();
  layer.className = 'atlas-tiles field-sightings';
  view.insertBefore(layer,view.querySelector('.atlas-pins'));
  view.closest('.atlas').classList.add('observations');
  const regions = document.createElement('div');
  regions.className = 'sighting-regions';
  const heading = document.createElement('b');
  heading.textContent = data.name;
  const note = document.createElement('p'), errors = document.createElement('small');
  note.textContent = t('guide.legend','Colored areas show reported sightings. Gaps may mean nobody reported a sighting there.');
  errors.setAttribute('role','status');
  const credit = document.createElement('a');
  credit.href = 'https://www.gbif.org/species/' + data.taxon;
  credit.textContent = t('guide.source','Observations from GBIF');
  credit.target = '_blank'; credit.rel = 'noopener noreferrer';
  for (const place of data.places) {
    if(!place.name)continue;
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = place.name;
    b.onclick = () => center(place);
    regions.append(b);
  }
  side.replaceChildren(heading,note,regions,credit,errors);
  function report() {
    const failed = [...tiles.values()].some(tile => tile.dataset.failed);
    errors.textContent = failed ? t('guide.tilesFailed','Some sighting areas could not load.') : '';
  }
  return function update(level,count,size,ox,oy,w,h) {
    const wanted = new Set();
    for (let x=Math.floor(ox/size); x*size < ox+w; x++) {
      for (let y=Math.max(0,Math.floor(oy/size)); y<count && y*size<oy+h; y++) {
        const key = level+'/'+x+'/'+y;
        wanted.add(key);
        let img=tiles.get(key);
        if (!img) {
          img=new Image(); img.alt=''; img.draggable=false;
          img.referrerPolicy='no-referrer'; img.crossOrigin='anonymous';
          img.onerror = () => {img.dataset.failed='1';img.hidden=true;report();};
          img.src='https://api.gbif.org/v2/map/occurrence/density/'+level+'/'+((x%count+count)%count)+'/'+y+
            '@1x.png?srs=EPSG:3857&taxonKey='+data.taxon+'&basisOfRecord=HUMAN_OBSERVATION&bin=hex&hexPerTile=30&style=classic.poly';
          tiles.set(key,img); layer.append(img);
        }
        img.style.width=img.style.height=size+'px';
        img.style.transform='translate('+(x*size-ox)+'px,'+(y*size-oy)+'px)';
      }
    }
    for (const [key,img] of tiles) if (!wanted.has(key)) {img.remove();tiles.delete(key);}
    report();
  };
}

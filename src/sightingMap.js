import { materialLayer } from './materialMap.js';
import { regionalBirdCell } from './wildlife/birdRanges.js';
// GBIF Backbone exact, accepted taxon matches. Taxon names come from the
// game catalog. Never construct these URLs from user text or a player location.
import { t } from './i18n.js';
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

// Draw survey radii and grid boundaries from the same evidence as the habitat picker.
// Neither exact locations of animals nor the player's position leave the game.
export function observationLayer(view,side,data,center,travel){
  if(data.material)return materialLayer(view,side,data,center);
  if(!data.distribution&&!data.areas?.length)return reportedLayer(view,side,data,center);
  const abort=new AbortController();
  const heading=document.createElement('b'),note=document.createElement('p');
  heading.textContent=data.name;
  note.setAttribute('role','status');
  note.textContent=t('guide.locationsLoading','Loading possible locations…');
  side.replaceChildren(heading,note);
  view.closest('.atlas').classList.add('observations');
  let paint=()=>{};
  const update=(...args)=>paint(...args);
  update.dispose=()=>abort.abort();
  const regions=data.areas?Promise.resolve(data.areas):
    import('./wildlife/distribution.js').then(({possibleAreas})=>possibleAreas(data.id,data.scientific,abort.signal));
  regions.then(async places=>{
    if(abort.signal.aborted||!view.isConnected)return;
    if(data.additionalAreas)places=data.additionalAreas.concat(places);
    places=places.filter(p=>p?.name&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&
      Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180&&(p.bits||Number.isFinite(p.radius)&&p.radius>0));
    if(!places.length){
      if(typeof data.taxon==='number'){
        data.distribution=false;
        paint=reportedLayer(view,side,data,center);
        center(data.places[0]);
      }else note.textContent=t('guide.noLocations','No mapped areas are available for this species.');
      return;
    }
    const first=firstArea(places,data.preferredArea);
    if(first!==places[0])places=[first,...places.filter(p=>p!==first)];
    data.places=places;
    const layer=document.createElement('div'),buttons=document.createElement('div'),credit=document.createElement('a');
    layer.className='atlas-tiles field-sightings';buttons.className='sighting-regions';
    layer.setAttribute('aria-hidden','true');layer.style.pointerEvents='none';
    view.insertBefore(layer,view.querySelector('.atlas-pins'));
    const hasBirdGrid=places.some(p=>p.birdCell!=null);
    const legend=hasBirdGrid
      ?t('guide.birdGrid','Green circles show surveys. Blue cells show bird reports in areas 1° or 1.4° across. Habitat, season, light and weather affect encounters.')
      :places.some(p=>p.bits)
      ?t('guide.gridLegend','Green circles show survey areas. Blue cells show reports within 1°. Habitat, daylight, season and weather still matter.')
      :t('guide.spawnLegend','Circles mark possible areas. Habitat, daylight, season and weather affect encounters.');
    const review=document.createElement('button'),pin=document.createElement('span');
    review.type='button';review.className='btn gold';
    review.style.cssText='flex:none;white-space:normal;overflow-wrap:anywhere;min-height:44px';
    pin.className='atlas-pin chosen';pin.setAttribute('aria-hidden','true');
    view.querySelector('.atlas-pins').append(pin);
    heading.after(review);
    const {speciesPager}=await import('./speciesPager.js');
    if(abort.signal.aborted||!view.isConnected)return;
    const toggle=document.createElement('button'),key=document.createElement('div');
    key.className='geo-key';key.hidden=true;
    toggle.className='geo-switch';toggle.type='button';
    const total=t('geo.areas',{one:'{count} mapped area',other:'{count} mapped areas'},{count:places.length});
    let selection,landing,chosen,overview;
    function local(){
      overview?.abort();overview=null;
      toggle.setAttribute('aria-pressed','false');
      toggle.textContent=t('geo.world','World view · {total}',{total});
      key.hidden=true;
    }
    local();
    review.onclick=()=>{local();travel.preview(landing)};
    async function worldwide(){
      if(overview){local();center(chosen);return}
      // Clear any pending trip before hiding the local map.
      center(chosen);
      const request=overview=new AbortController();
      const {signal}=request;
      toggle.setAttribute('aria-pressed','true');
      toggle.textContent=t('geo.local','Local view · {total}',{total});
      try{
        const {globe,areaName,legendItem,surveyColor,colors}=await import('./journalGlobe.js');
        if(signal.aborted)return;
        const spots=places.map(place=>{
          const circle=!place.bits&&place.birdCell==null;
          return {place,lat:place.lat,lon:place.lon,circle,step:place.birdCell!=null?360/256:1,
            color:circle?surveyColor:colors[1]};
        }).sort((a,b)=>Number(a.circle)-Number(b.circle));
        await globe(view,signal,{spots,title:data.name,active:chosen,
          describe:p=>{
            const place=p.place||p;
            if(place.birdCell!=null)return areaName({...p,code:place.birdCell},256);
            if(place.bits)return areaName({...p,code:Math.floor(p.lat+90)*360+Math.floor(p.lon+180)},360);
            return place.name;
          },
          pick:p=>{showArea(p.place||p);review.focus({preventScroll:true});side.scrollTop=0}});
        if(signal.aborted)return;
        key.replaceChildren();
        if(spots.some(p=>p.circle))legendItem(key,surveyColor,t('geo.localAreas','Local areas'),true);
        if(spots.some(p=>!p.circle))legendItem(key,colors[1],t('geo.cells','Reported areas'));
        key.hidden=false;
      }catch{
        if(!signal.aborted){local();note.textContent=t('geo.mapError','World view unavailable. Choose a location below.')}
      }
    }
    if(globalThis.DecompressionStream){
      heading.after(toggle,key);
      toggle.onclick=worldwide;
    }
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
        if(place===chosen)b.style.backgroundColor='var(--world-gold)';
        b.onclick=()=>{showArea(place);review.focus({preventScroll:true});side.scrollTop=0};
        return b;
      }));
      buttons.scrollTop=0;
      if(turn)buttons.firstElementChild?.focus({preventScroll:true});
    }
    function showArea(place){
      local();chosen=place;
      showPage(Math.floor(places.indexOf(place)/pageSize));
      selection?.abort();
      const request=selection=new AbortController();
      const provider=['','GBIF','OBIS','GBIF + OBIS','OBIS speciesgrids'][place.bits||0];
      const caption=place.habitat?t('dive.habitatArea','Simulated habitat in World. This area does not identify a wild sighting.'):place.dive?t('dive.possible','OBIS · Simulated dive area based on regional reports. Encounters vary by visit.'):provider?provider+' · '+legend:legend;
      note.textContent=caption;
      landing=travel.destination(place);
      review.textContent=t('guide.travelPreview','Preview travel to {name}',{name:landing.name});
      center(place);
      if(!place.key||place.birdCell!=null)return;
      import('./wildlife/timing.js').then(({timing})=>timing(place.key,data.scientific,request.signal)).then(hint=>{
        if(abort.signal.aborted||request.signal.aborted||!hint)return;
        const peak=[hint.period,hint.months].filter(Boolean).join(' · ');
        if(peak)note.textContent=place.name+' · '+peak+'. '+caption;
      }).catch(()=>{});
    }
    abort.signal.addEventListener('abort',()=>{selection?.abort();local()},{once:true});
    credit.href='https://www.inaturalist.org/';credit.target='_blank';credit.rel='noopener noreferrer';
    credit.textContent=t('guide.locationSource','Area records from iNaturalist and local surveys');
    side.append(pager.root,buttons);
    citation('Natural Earth · 1:110m','https://www.naturalearthdata.com/');
    if(places.some(p=>!p.dive&&!p.bits&&!p.habitat&&p.birdCell==null))side.append(credit);
    if(places.some(p=>p.dive))citation('OBIS','https://obis.org/');
    function citation(title,href){
      const a=document.createElement('a');
      a.href=href;a.textContent=title;a.target='_blank';a.rel='noopener noreferrer';
      side.append(a);
    }
    if(places.some(p=>p.bits&4)){
      citation('OBIS + GBIF · speciesgrids','https://github.com/iobis/speciesgrids');
      citation('OBIS · UNESCO',new URL('../assets/species/sea-credits.json',import.meta.url));
    }
    if(places.some(p=>p.bits&1))citation('GBIF · CC0 · 2016–2025','https://www.gbif.org/occurrence/search');
    if(places.some(p=>p.bits&2))citation(t('guide.obis','OBIS · UNESCO · Dataset credits'),new URL('../assets/species/obis-credits.json',import.meta.url));
    if(hasBirdGrid){
      citation('Imani et al. (2026) · eBird · Cornell Lab of Ornithology · GBIF','https://doi.org/10.15468/aomfnb');
      citation('eBird · CC BY 4.0','https://creativecommons.org/licenses/by/4.0/');
      citation('GBIF · CC0 + eBird · 1.40625°',new URL('../assets/species/bird-credits.json',import.meta.url));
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
      side.append(survey);
    }
    const northing=lat=>(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2;
    // Every cell can be picked from the world view or reached via the pager.
    const tiled=p=>p.bits||p.birdCell!=null;
    const reports=places.filter(tiled);
    const raster=document.createElement('canvas');
    const points=reports.map(p=>{
      const half=p.birdCell!=null?180/256:.5;
      return [(p.lon+180)/360,northing(p.lat+half),northing(p.lat-half),half/360];
    });
    if(points.length){raster.style.position='absolute';layer.append(raster)}
    const circles=places.filter(p=>!tiled(p)).map(place=>{
      const mark=document.createElement('span');
      mark.style.cssText='position:absolute;left:0;top:0;box-sizing:border-box;border:2px solid #175443;border-radius:50%;background:rgba(19,162,111,.34)';
      layer.append(mark);
      mark.style.zIndex='1';
      const cos=Math.cos(place.lat*Math.PI/180);
      return {mark,u:(place.lon+180)/360,v:(1-Math.asinh(Math.tan(place.lat*Math.PI/180))/Math.PI)/2,scale:place.radius/(360*111.2*cos)};
    }).filter(Boolean);
    paint=(level,count,size,ox,oy,w,h)=>{
      const width=count*size,cx=(ox+w/2)/width;
      const [lat,lon]=landing.loc,u=(lon+180)/360;
      pin.style.left=((u+Math.round(cx-u))*width-ox)+'px';
      pin.style.top=(northing(lat)*width-oy)+'px';
      if(points.length){
        if(raster.width!==w||raster.height!==h){raster.width=w;raster.height=h}
        const ctx=raster.getContext('2d');
        ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(38,117,208,.40)';
        for(const [u,v,bottom,half] of points){
          const dx=2*half*width,left=(u+Math.round(cx-u)-half)*width-ox,top=v*width-oy;
          if(left+dx<0||left>w||bottom*width<oy||top>h)continue;
          ctx.fillRect(left,top,Math.max(1,dx),Math.max(1,(bottom-v)*width));
        }
      }
      for(const {mark,u,v,scale} of circles){
        const r=Math.max(3,width*scale),x=(u+Math.round(cx-u))*width-ox,y=v*width-oy;
        mark.hidden=x+r<0||x-r>w||y+r<0||y-r>h;
        if(mark.hidden)continue;
        mark.style.width=mark.style.height=2*r+'px';
        mark.style.transform='translate('+(x-r)+'px,'+(y-r)+'px)';
      }
    };
    showArea(places[0]);
    if(toggle.isConnected&&places.some(p=>Math.abs(first.lat-p.lat)>5||
      Math.abs((p.lon-first.lon+540)%360-180)>5))worldwide();
  }).catch(()=>{if(!abort.signal.aborted)note.textContent=t('guide.locationError','Possible locations could not load. Reopen the map to try again.')});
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

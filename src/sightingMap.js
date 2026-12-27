import { materialLayer } from './materialMap.js';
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
  let best=places[0],closest=Infinity,covered=false;
  for(const p of places){
    const dx=(p.lon-point.lon+540)%360-180;
    const km=111.2*Math.hypot(p.lat-point.lat,dx*Math.cos((p.lat+point.lat)*Math.PI/360));
    const survey=!p.bits&&km<=p.radius;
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
  regions.then(places=>{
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
    const legend=places.some(p=>p.bits)
      ?t('guide.gridLegend','Green circles show survey areas. Blue cells show reports within 1°. Habitat, daylight, season and weather still matter.')
      :t('guide.spawnLegend','Circles mark possible areas. Habitat, daylight, season and weather affect encounters.');
    const review=document.createElement('button'),pin=document.createElement('span');
    review.type='button';review.className='btn gold';
    review.style.cssText='flex:none;white-space:normal;overflow-wrap:anywhere;min-height:44px';
    pin.className='atlas-pin chosen';pin.setAttribute('aria-hidden','true');
    view.querySelector('.atlas-pins').append(pin);
    heading.after(review);
    let selection,landing,pressed;
    review.onclick=()=>travel.preview(landing);
    function showArea(place){
      selection?.abort();
      const request=selection=new AbortController();
      const provider=['','GBIF','OBIS','GBIF + OBIS','OBIS speciesgrids'][place.bits||0];
      const caption=place.habitat?t('dive.habitatArea','Simulated habitat in World. This area does not identify a wild sighting.'):place.dive?t('dive.possible','OBIS · Simulated dive area based on regional reports. Encounters vary by visit.'):provider?provider+' · '+legend:legend;
      note.textContent=caption;
      landing=travel.destination(place);
      review.textContent=t('guide.travelPreview','Preview travel to {name}',{name:landing.name});
      center(place);
      pressed?.setAttribute('aria-pressed','false');
      pressed?.style.removeProperty('background-color');
      pressed=areaButtons.get(place);
      pressed.setAttribute('aria-pressed','true');
      pressed.style.backgroundColor='var(--world-gold)';
      if(!place.key)return;
      import('./wildlife/timing.js').then(({timing})=>timing(place.key,data.scientific,request.signal)).then(hint=>{
        if(abort.signal.aborted||request.signal.aborted||!hint)return;
        const peak=[hint.period,hint.months].filter(Boolean).join(' · ');
        if(peak)note.textContent=place.name+' · '+peak+'. '+caption;
      }).catch(()=>{});
    }
    abort.signal.addEventListener('abort',()=>selection?.abort(),{once:true});
    credit.href='https://www.inaturalist.org/';credit.target='_blank';credit.rel='noopener noreferrer';
    credit.textContent=t('guide.locationSource','Area records from iNaturalist and local surveys');
    side.append(buttons);
    if(places.some(p=>!p.dive&&!p.bits&&!p.habitat))side.append(credit);
    if(places.some(p=>p.dive))citation('OBIS','https://obis.org/');
    function citation(title,href){
      const a=document.createElement('a');
      a.href=href;a.textContent=title;a.target='_blank';a.rel='noopener noreferrer';
      side.append(a);
    }
    if(places.some(p=>p.bits&4))citation('OBIS + GBIF · speciesgrids','https://github.com/iobis/speciesgrids');
    if(places.some(p=>p.bits&1))citation('GBIF · CC0 · 2016–2025','https://www.gbif.org/occurrence/search');
    if(places.some(p=>p.bits&2))citation(t('guide.obis','OBIS · UNESCO · Dataset credits'),new URL('../assets/species/obis-credits.json',import.meta.url));
    if(places.some(p=>p.bits)){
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
    // Draw large marine distributions in one layer, with a bounded set of
    // jump targets spread across the range instead of thousands of nodes.
    const reports=places.filter(p=>p.bits===4),stride=Math.max(1,Math.ceil(reports.length/48));
    const raster=document.createElement('canvas');
    const points=reports.map(p=>[(p.lon+180)/360,northing(p.lat+.5),northing(p.lat-.5)]);
    if(points.length){raster.style.position='absolute';layer.append(raster)}
    const areaButtons=new Map();
    let ordinal=0;
    const circles=places.filter(p=>p.bits!==4||ordinal++%stride===0).map(place=>{
      const b=document.createElement('button'),mark=document.createElement('span');
      b.type='button';b.textContent=place.name;b.onclick=()=>showArea(place);buttons.append(b);
      b.setAttribute('aria-pressed','false');areaButtons.set(place,b);
      if(place.bits===4)return null;
      mark.style.cssText='position:absolute;left:0;top:0;box-sizing:border-box;border:2px solid #175443;border-radius:50%;background:rgba(19,162,111,.34)';
      layer.append(mark);
      if(place.bits){
        mark.style.borderRadius='0';mark.style.background='rgba(38,117,208,.18)';
        mark.style.border='1px solid #2671b0';mark.style.zIndex='0';
        return {mark,u:(place.lon+180)/360,v:northing(place.lat+.5),bottom:northing(place.lat-.5)};
      }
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
        const ctx=raster.getContext('2d'),dx=width/360;
        ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(38,117,208,.40)';
        for(const [u,v,bottom] of points){
          const left=(u+Math.round(cx-u)-.5/360)*width-ox,top=v*width-oy;
          if(left+dx<0||left>w||bottom*width<oy||top>h)continue;
          ctx.fillRect(left,top,Math.max(1,dx),Math.max(1,(bottom-v)*width));
        }
      }
      for(const {mark,u,v,scale,bottom} of circles){
        if(bottom!==undefined){
          const left=(u+Math.round(cx-u)-.5/360)*width-ox,top=v*width-oy;
          const dx=width/360,dy=(bottom-v)*width;
          mark.hidden=left+dx<0||left>w||top+dy<0||top>h;
          if(!mark.hidden){
            mark.style.width=dx+'px';mark.style.height=dy+'px';
            mark.style.transform='translate('+left+'px,'+top+'px)';
          }
          continue;
        }
        const r=Math.max(3,width*scale),x=(u+Math.round(cx-u))*width-ox,y=v*width-oy;
        mark.hidden=x+r<0||x-r>w||y+r<0||y-r>h;
        if(mark.hidden)continue;
        mark.style.width=mark.style.height=2*r+'px';
        mark.style.transform='translate('+(x-r)+'px,'+(y-r)+'px)';
      }
    };
    showArea(places[0]);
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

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
export function sightingsFor(name, guide) {
  const taxon = taxa.get(guide.scientific);
  if (!taxon) return;
  const fox = guide.scientific === 'Sciurus niger';
  const places = fox ? [
    {name:t('guide.usa','United States'),lat:38.7,lon:-97,zoom:3},
    {name:'California',lat:37.2,lon:-119.7,zoom:5},
  ] : guide.regions?.length ? guide.regions : [{name:'California',lat:37.2,lon:-119.7,zoom:4}];
  return {name,taxon,places};
}

// Use the atlas' Web Mercator camera, but a separate, read-only layer.
// At zoom 5 each hexagon is still tens of kilometres wide in California.
export function observationLayer(view, side, data, center) {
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

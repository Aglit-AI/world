// Coarse evidence only, after finer local surveys. No player coordinates
// leave the game for a third-party API. See assets/species/bird-credits.json.
// Derived from Imani et al. (2026), eBird Observation Dataset, Cornell Lab
// of Ornithology via GBIF, https://doi.org/10.15468/aomfnb (CC BY 4.0,
// https://creativecommons.org/licenses/by/4.0/), and GBIF CC0 observations.
import {readPage} from '../journal/speciesReader.js';

// Precision-three geohashes remapped to row-major order. Eight longitude
// bits, seven latitude bits. Map and picker share the same half-open bins.
const span=360/256;
export function regionalBirdCell(lat,lon){
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90)return -1;
  const y=Math.min(127,Math.floor((lat+90)/span));
  const x=((Math.floor((lon+180)/span)%256)+256)%256;
  return y*256+x;
}

function region(cell,ebird){
  const lat=(Math.floor(cell/256)+.5)*span-90,lon=(cell%256+.5)*span-180;
  const name=(ebird?'eBird · GBIF':'GBIF')+' · '+lat.toFixed(2)+'°, '+lon.toFixed(2)+'°';
  return {name,lat,lon,zoom:6,radius:78.2,birdCell:cell};
}

// One 32×32 page. Only the encountered species needs its full portrait
// record. A signed weight carries the source, never a population estimate.
export async function regionalBirds(lat,lon,signal){
  const cell=regionalBirdCell(lat,lon);
  if(cell<0||!globalThis.DecompressionStream)return [];
  const tile=Math.floor(cell/8192)*8+Math.floor(cell%256/32);
  const [species,locations]=await readPage('bird-region-'+tile+'.bin',signal);
  return (locations[cell]||[]).map(([i,score])=>{
    const [num,name,family,order,habitat,active,en,es]=species[i];
    const r=region(cell,score>0);
    const city=[r.name,r.lat,r.lon,r.radius];
    city.birdCell=cell;
    return {num,name,cl:'Aves',family,order,habitat,active,en,es,curve:null,
      places:[{city,weight:Math.abs(score),months:null}]};
  });
}

// Signed one-based cell IDs distinguish eBird from other GBIF data, even
// in the first cell. Only the selected animal's reverse index page is read.
export async function regionalBirdAreas(num,signal){
  if(!globalThis.DecompressionStream||!Number.isSafeInteger(num)||num<=0||num>=1e9)return [];
  const page=await readPage('bird-areas-'+(num%32)+'.bin',signal);
  return (page[num]||[]).map(n=>region(Math.abs(n)-1,n>0));
}

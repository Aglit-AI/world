import {summitSamples} from '../../worlds/earth/districts/summitSites.js';
import { inArea } from '../../wildlife/distribution.js';

// The file declares the ID order. Three mask words cover up to 96 materials.
const stride=5;
let ids;
// Maximum search distance, in km. Small holdings and outcrops have a
// tighter footprint. The Journal, map and placement all read this table.
const radius=.75;
const localities={
  beeswax:[.15,'UC Davis · Laidlaw'],rubber:[.2,'Singapore Botanic Gardens'],
  pearl:[.16,'Mikimoto Pearl Island'],shell:[.25,'Fort Matanzas'],
  dinosaur:[.25,'Carnegie Quarry'],ammonite:[.2,'Monmouth Beach'],
  ash:[.25,'Keonehelelei'],lava:[.35,'Kīlauea Iki'],
  resin:[.35,'Big Thicket'],amber:[.35,'Blåvandshuk'],
  seasalt:[.35,'Guérande'],tektite:[.6,'Peterborough, Victoria'],
  neodymium:[.5,'Mountain Pass'],lanthanum:[.5,'Mountain Pass'],
  dysprosium:[.5,'Browns Range'],nodule:[.2],moonrock:[.35],meteorite:[.35],
};
export const sampleRadius=id=>localities[id]?.[0]??radius;
export const sampleLocality=id=>localities[id]?.[1];
let sites,pending,retry=0;
export function loadSites(){
  if(!pending)pending=fetch(new URL('../../../assets/material-sites-v2.bin',import.meta.url),{signal:AbortSignal.timeout(30000)})
    .then(async response=>{
      if(!response.ok)throw Error('Material locations '+response.status);
      const bytes=await response.arrayBuffer();
      const length=new DataView(bytes).getUint32(0,true);
      const start=4+length;
      if(start>=bytes.byteLength||start%4||(bytes.byteLength-start)%(4*stride))throw Error('Incomplete material locations');
      ids=new TextDecoder().decode(new Uint8Array(bytes,4,length)).trim().split(' ');
      if(ids.length>96||new Set(ids).size!==ids.length)throw Error('Invalid material index');
      sites=new Int32Array(bytes,start);
    }).catch(error=>{
      pending=null;
      retry=performance.now()+15000;
      throw error;
    });
  return pending;
}
export function sitesReady(){
  if(!sites&&!pending&&performance.now()>=retry)loadSites().catch(error=>console.warn('Material locations unavailable',error));
  return !!sites;
}
function first(lat){
  let lo=0,hi=sites.length/stride;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(sites[mid*stride]<lat*1000)lo=mid+1;else hi=mid;
  }
  return lo*stride;
}
export function samplesAt(lat,lon){
  if(!sitesReady())return [];
  const mask=[0,0,0];
  const dy=radius/111.2,dx=dy/Math.cos((Math.abs(lat)+dy)*Math.PI/180);
  for(let i=first(lat-dy);i<sites.length&&sites[i]<=(lat+dy)*1000;i+=stride){
    const x=sites[i+1]/1000;
    if(Math.abs(x-lon)>dx&&Math.abs(x-lon)<360-dx)continue;
    if(inArea([null,sites[i]/1000,x,radius],lat,lon)){
      for(let word=0;word<3;word++){
        let pendingBits=sites[i+2+word]&~mask[word];
        while(pendingBits){
          const bit=pendingBits&-pendingBits;
          const r=sampleRadius(ids[word*32+31-Math.clz32(bit)]);
          if(r===radius||inArea([null,sites[i]/1000,x,r],lat,lon))mask[word]|=bit;
          pendingBits^=bit;
        }
      }
    }
  }
  if(!(mask[0]|mask[1]|mask[2]))return [];
  return ids.filter((_,i)=>mask[i>>>5]&(1<<(i&31)));
}

// One compact projected layer on demand. Never make a DOM node per mine.
export async function locations(id,point){
  await loadSites();
  const summit=summitSamples.filter(s=>s.id===id).map(({lat,lon,place})=>({
    lat,lon,name:place,zoom:18,d:(lat-point.lat)**2+((lon-point.lon)*Math.cos(lat*Math.PI/180))**2
  })).sort((a,b)=>a.d-b.d);
  const index=ids.indexOf(id),radius=sampleRadius(id);
  if(index<0&&summit.length)return {points:[],nearest:[],summit};
  if(index<0)throw Error('Missing material '+id);
  const word=2+(index>>>5),bit=1<<(index&31),points=[],nearest=[];
  for(let i=0;i<sites.length;i+=stride){
    if(!(sites[i+word]&bit))continue;
    const lat=sites[i]/1000,lon=sites[i+1]/1000,rad=lat*Math.PI/180;
    points.push((lon+180)/360,(1-Math.asinh(Math.tan(rad))/Math.PI)/2,radius/(360*111.2*Math.cos(rad)));
    const d=(lat-point.lat)**2+(((lon-point.lon+540)%360-180)*Math.cos((lat+point.lat)*Math.PI/360))**2;
    if(nearest.length===12&&d>=nearest[11].d)continue;
    // Adjacent wells can be metres apart. Keep the closest representative
    // for each local cluster in the sidebar, but draw every site.
    const adjacent=nearest.findIndex(p=>inArea([null,p.lat,p.lon,2*radius],lat,lon));
    if(adjacent>=0){
      if(nearest[adjacent].d<=d)continue;
      nearest.splice(adjacent,1);
    }
    const coords=lat.toFixed(3)+'°, '+lon.toFixed(3)+'°';
    const label=sampleLocality(id);
    nearest.push({lat,lon,d,zoom:radius<.4?14:13,name:label?label+' · '+coords:coords});
    nearest.sort((a,b)=>a.d-b.d);
    if(nearest.length>12)nearest.pop();
  }
  return {points,nearest,summit};
}

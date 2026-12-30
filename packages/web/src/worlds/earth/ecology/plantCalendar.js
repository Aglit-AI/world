// Only called for active ground flora. Each city page is a subset of the
// IDs already eligible in the survey or grid. It never supplies a position.
import {readPage} from '../../../journal/speciesReader.js';
import {inArea} from '../../../wildlife/distribution.js';
import {season} from '../../../wildlife/activity.js';

let book;
export async function plantCalendars(lat,lon,signal){
  if(!globalThis.DecompressionStream)return [];
  book??=await readPage('index.json',signal);
  const requests=[];
  for(const [i,city] of book.cities.entries()){
    if(!inArea(city,lat,lon))continue;
    const key=book.keys[i];
    if(key==='yasuni'||key==='tiputini'||city[3]<=10||city[3]>50||
       !Object.values(book.regions).includes(city[4]))continue;
    requests.push(readPage('plant-calendar-'+key+'.bin',signal)
      .then(weights=>({city,weights})).catch(()=>null));
  }
  return (await Promise.all(requests)).filter(Boolean);
}

// Keep sparse observations neutral. Pick the closest matching survey in
// overlaps. Its reports can change encounter weights, never a tree's leaves.
export function regionalPlants(profiles,lat,lon,month){
  const matches=profiles.filter(p=>inArea(p.city,lat,lon));
  if(!matches.length)return;
  const distance=({city:[,y,x]})=>(lat-y)**2+((lon-x)*Math.cos(lat*Math.PI/180))**2;
  if(matches.length>1)matches.sort((a,b)=>distance(a)-distance(b));
  return num=>{
    for(const {weights} of matches){
      if(Object.hasOwn(weights,num))return season(weights[num],month);
    }
    return 0;
  };
}

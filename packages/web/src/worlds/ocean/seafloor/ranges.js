// OBIS geohash precision 3. These are coarse presence cells, not individual
// animals or an abundance estimate. Depth samples are a separate filter.
import {cellAt} from '../../../wildlife/grid.js';
import {readPage} from '../../../journal/speciesReader.js';
// Finer OBIS cells for registered bottom dwellers. Loaded only for
// a dive or an explicit species distribution lookup.
export async function bottomGrid(signal,loc){
  if(!loc||!globalThis.DecompressionStream)return (await readPage('bottom-grid.json',signal)).cells;
  const keys=new Set();
  for(const lat of [loc[0]-.02,loc[0]+.02])for(const lon of [loc[1]-.02,loc[1]+.02]){
    const x=Math.floor(((lon+540)%360)/45),y=Math.max(0,Math.min(7,Math.floor((lat+90)/22.5)));
    keys.add(8*y+x);
  }
  const pages=await Promise.all([...keys].map(i=>readPage('residents-'+i+'.bin',signal)));
  return pages.length===1?pages[0]:Object.assign({},...pages);
}
export function bottomKey(lat,lon){
  return Math.floor((lat+90)*1024/180)*1024+Math.floor(((lon+540)%360)*1024/360);
}
export function schoolKey(lat,lon){
  return Math.floor((lat+90)*128/180)*256+Math.floor((lon+180)*256/360)%256;
}
// Exclude legacy records assigned to Atlantic names in the Pacific.
function valid(name,lon){
  if(['Thunnus thynnus','Clupea harengus','Trachurus picturatus','Mallotus villosus'].includes(name))return lon>-100&&lon<55;
  if(['Clupea pallasii','Mallotus catervarius'].includes(name))return lon<-100||lon>110;
  return true;
}
export async function schoolsHere(lat,lon,signal){
  const {rows,cells}=await readPage('shoal-grid.json',signal);
  return (cells[schoolKey(lat,lon)]||[]).map(i=>rows[i]).filter(s=>valid(s.species,lon));
}
export async function schoolAreas(scientific,signal){
  const {rows,cells}=await readPage('shoal-grid.json',signal);
  const i=rows.findIndex(r=>r.species===scientific);
  if(i<0)return [];
  const places=[];
  for(const [key,indices] of Object.entries(cells)){
    if(!indices.includes(i))continue;
    const lat=(Math.floor(key/256)+.5)*180/128-90,lon=(key%256+.5)*360/256-180;
    if(!valid(scientific,lon))continue;
    places.push({lat,lon,name:'OBIS · '+lat.toFixed(2)+'°, '+lon.toFixed(2)+'°',zoom:7,radius:78});
  }
  return places;
}

// Gameplay only. Never expose inferred schools as OBIS observations in schoolAreas.
export async function roamingSchools(lat,lon,signal){
  if(!globalThis.DecompressionStream)return [];
  const ids=(await readPage('roaming-schools.bin',signal))[cellAt(lat,lon)];
  if(!ids)return [];
  const {rows}=await readPage('shoal-grid.json',signal);
  return rows.filter(s=>ids.includes(s.id)&&s.sample&&valid(s.species,lon))
    .map(s=>({...s,roaming:true}));
}

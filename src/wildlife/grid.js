// Integer 1° bins are half-open at the north and east edges, like the offline cube.
import {readPage} from '../speciesReader.js';
import {lifeReference,colStart} from './life.js';
export function cellAt(lat,lon){
  return (Math.min(89,Math.floor(lat))+90)*360+((Math.floor(lon)+180)%360+360)%360;
}
function bucket(word,n){
  let h=0;
  for(const c of word)h=(31*h+c.codePointAt(0))%n;
  return h;
}
export function taxonName(id,signal){
  const key=typeof id==='number'?'inat:'+id:id;
  return readPage('names-'+bucket(key,128)+'.json',signal).then(page=>page[key]);
}
export async function synonyms(text,signal){
  const key=text.trim().replace(/\s+/g,' ');
  if(!/^[a-z][a-z-]+ [a-z][a-z-]+$/.test(key))return [];
  const page=await readPage('alias-'+bucket(key,256)+'.json',signal);
  return page[key]||[];
}
export async function areaDirectory(signal){
  if(globalThis.DecompressionStream)try{return await readPage('zones.json',signal)}catch{signal.throwIfAborted()}
  return readPage('geo.json',signal);
}
export async function surveyRows(key,signal){
  if(globalThis.DecompressionStream)try{return await readPage('survey-'+key+'.bin',signal)}catch{signal.throwIfAborted()}
  return readPage('habitat-'+key+'.json',signal);
}
export async function cellRows(code,signal,book){
  const directory=book||await areaDirectory(signal);
  const location=directory[code];
  if(!location)return [];
  if(location[0]===code){
    try{return await readPage('zone-'+code+'.bin',signal)}
    catch{signal.throwIfAborted();return cellRows(code,signal,await readPage('geo.json',signal))}
  }
  const page=await readPage('grid-'+location[0]+'.json',signal);
  return page[code]||[];
}
export async function rangeCells(num,signal){
  const [directory,page]=await Promise.all([
    areaDirectory(signal),num>=colStart?lifeReference(num,signal):readPage('ranges-'+bucket(String(num),32)+'.json',signal)
  ]);
  const result=[];
  for(const [code,bits] of (num>=colStart?page?.[1]:page[num])||[]){
    if(!directory[code])continue;
    const lat=Math.floor(code/360)-89.5,lon=code%360-179.5;
    const label=directory[code][1];
    const coord=Math.abs(lat)+'°'+(lat<0?'S':'N')+' '+Math.abs(lon)+'°'+(lon<0?'W':'E');
    const name=(label?label+' · ':'')+coord;
    result.push({name,lat,lon,bits,key:'@'+code,zoom:7});
  }
  return result.sort((a,b)=>a.name.localeCompare(b.name));
}

// Only open a single compressed page on a species' Possible Locations map.
// A report in this cell is not a placement rule or evidence of abundance.
export async function marineCells(scientific,signal){
  if(!scientific||!globalThis.DecompressionStream)return [];
  const page=await readPage('marine-'+bucket(scientific,256)+'.bin',signal);
  return Object.hasOwn(page,scientific)?page[scientific]:[];
}

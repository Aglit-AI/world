// Integer 1° bins are half-open at the north and east edges, like the offline cube.
import {readPage} from '../journal/speciesReader.js';
import {baseReference,fieldReference,colStart} from '../worlds/dwamptopia/creatures/wildlife/life.js';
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
// The compressed cell directory contains only page numbers. The nearby
// population and the Journal both request the same single local page.
let joined;
export async function areaDirectory(signal){
  if(joined)return joined;
  if(globalThis.DecompressionStream)try{
    const [base,supplement]=await Promise.all([readPage('zones.json',signal),
      readPage('cube-index.bin',signal).catch(()=>{signal.throwIfAborted();return null})]);
    if(!supplement)return base;
    const directory={...base};
    supplement.forEach((id,code)=>{
      if(!id)return;
      const [key,label]=base[code]||[null,''];
      directory[code]=[key,label,'cube',id-1];
    });
    return joined=directory;
  }catch{signal.throwIfAborted()}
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
  async function original(){
    if(location[0]==null)return [];
    if(location[0]===code){
      try{return await readPage('zone-'+code+'.bin',signal)}
      catch{signal.throwIfAborted();return cellRows(code,signal,await readPage('geo.json',signal))}
    }
    const page=await readPage('grid-'+location[0]+'.json',signal);
    return page[code]||[];
  }
  if(location[2]!=='cube')return original();
  const [base,extra]=await Promise.all([original(),readPage('cube-area-'+location[3]+'.bin',signal)
    .catch(error=>{if(signal.aborted||location[0]==null)throw error;return {}})]);
  const seen=new Set(base.map(r=>r[0]));
  return base.concat((extra[code]||[]).filter(r=>!seen.has(r[0])));
}
export async function cubeCells(num,signal){
  if(!globalThis.DecompressionStream||!Number.isSafeInteger(num)||num<=0||num>=1e9&&num<colStart)return [];
  return (await readPage('cube-range-'+num%512+'.bin',signal))[num]||[];
}
export async function rangeCells(num,signal,checklists=[]){
  const [directory,page,field,sampled]=await Promise.all([
    areaDirectory(signal),num>=colStart?baseReference(num,signal):readPage('ranges-'+bucket(String(num),32)+'.json',signal),
    fieldReference(num,signal).catch(()=>{signal.throwIfAborted();return null}),
    cubeCells(num,signal).catch(()=>{signal.throwIfAborted();return []})
  ]);
  const result=[];
  const base=(num>=colStart?page?.[1]:page[num])||[];
  const all=new Map([...base,...(field?.[1]||[])]);
  // A historical occurrence is visible in Locations, but does not authorize
  // a new spawn. Never override a stronger local record for that species.
  for(const n of sampled)if(!all.has(Math.abs(n)-1))all.set(Math.abs(n)-1,n>0?8:16);
  // Use the same cell key for the map and Journal. A checklist may
  // supplement historical evidence, but cannot weaken a current range.
  for(const [key,,report] of checklists){
    if(!report||!key.startsWith('@'))continue;
    const code=Number(key.slice(1));
    if(!all.has(code)||all.get(code)===16)all.set(code,32);
  }
  for(const [code,bits] of all){
    if(!directory[code]&&bits<8)continue;
    const lat=Math.floor(code/360)-89.5,lon=code%360-179.5;
    const label=directory[code]?.[1];
    const coord=Math.abs(lat)+'°'+(lat<0?'S':'N')+' '+Math.abs(lon)+'°'+(lon<0?'W':'E');
    const name=(label?label+' · ':'')+coord;
    result.push({name,lat,lon,bits,reportOnly:bits===32,key:bits<8?'@'+code:undefined,zoom:7});
  }
  return result.sort((a,b)=>a.name.localeCompare(b.name));
}
// Only open a single compressed page on a species’ Locations map.
// A report in this cell is not a placement rule or evidence of abundance.
export async function marineCells(scientific,signal){
  if(!scientific||!globalThis.DecompressionStream)return [];
  const page=await readPage('marine-'+bucket(scientific,256)+'.bin',signal);
  return Object.hasOwn(page,scientific)?page[scientific]:[];
}

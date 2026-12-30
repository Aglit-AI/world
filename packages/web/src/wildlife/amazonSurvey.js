// Stable taxon IDs across surveys, local checklists and saved sightings.
// Only the two Amazon circles opt into Amazon-specific habitat rules.
import {readPage} from '../journal/speciesReader.js';
import {surveyRows} from './grid.js';

export const amazonSurvey=key=>key==='tiputini'||key==='yasuni';
export const faunaSurvey=key=>key?.startsWith('fauna-');
export function checklistRows(key,signal){
  return readPage('checklist-'+key.replace('@','cell-')+'.json',signal);
}

// Keep checklist pages out of surveyRows: a local record alone cannot
// authorize an encounter. Fetch the reverse index only on a detail lookup.
let lookup,fauna;
async function faunaSites(num,signal){
  try{
    fauna??=await readPage('fauna-lookup.json',signal);
    return fauna[num]||[];
  }catch(error){
    signal.throwIfAborted();
    return [];
  }
}
export async function surveySites(num,signal){
  if(!Number.isSafeInteger(num))return [];
  const [base,extra]=await Promise.all([amazonSites(num,signal),faunaSites(num,signal)]);
  return base.concat(extra);
}
export async function amazonSites(num,signal){
  if(!globalThis.DecompressionStream||!Number.isSafeInteger(num))return [];
  // Cache the completed, small reverse index, never a caller's abort signal.
  try{
    lookup??=await readPage('amazon-lookup.bin',signal);
    return lookup[num]||[];
  }catch(error){
    signal.throwIfAborted();
    return [];
  }
}

export function amazonRow(record,key){
  const [id,name,group,family,order,habitat,active,,,,,form,en,es,inat,gbif]=record;
  const kind=group==='Plantae'?'plant':group==='Aves'?'bird':'animal';
  const row=[id,name,en,es,kind,group,family,order,[],{habitat,active,form}];
  row.life={shape:group,local:id,kingdom:kind==='plant'?'Plantae':'Animalia'};
  if(id>=1e10)row.life.cid=(id-1e10).toString(36).toUpperCase();
  row.nearby={key,inat,gbif};
  return row;
}

export async function amazonReference(num,signal){
  const [site]=await surveySites(num,signal);
  if(!site)return;
  const [key,index,checklist]=site;
  const read=checklist?checklistRows:surveyRows;
  const record=(await read(key,signal))[index];
  if(record?.[0]===num)return amazonRow(record,key);
}

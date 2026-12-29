// Aggregate observations only. Keep taxon IDs stable across the two
// concentric surveys, the regional grid, discovery and saved sightings.
import {readPage} from '../speciesReader.js';
import {surveyRows} from './grid.js';

export const amazonSurvey=key=>key==='tiputini'||key==='yasuni';
let lookup;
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
  const [site]=await amazonSites(num,signal);
  if(!site)return;
  const [key,index]=site;
  const record=(await surveyRows(key,signal))[index];
  if(record?.[0]===num)return amazonRow(record,key);
}

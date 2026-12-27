// Resolve a bounded sample of the game's existing research-grade local counts.
// No coordinates, accounts, observation photos or remote API queries are added here.
import {exactSpecies} from './life.js';
const recent=new Map();
export const nearbyEvidence=num=>recent.get(num);

export async function resolveNearby(group,records,a,b,signal){
  if(!globalThis.DecompressionStream||navigator.connection?.saveData)return;
  const plants=group==='Plantae';
  const choices=records.filter(({count,taxon:t})=>count>=5&&t?.rank==='species'&&!t.extinct&&/^[A-Z][a-zA-Z-]+ [a-z][a-z-]+$/.test(t.name));
  if(!choices.length)return;
  // Rotate the candidate with local travel or the half-hour. No search per frame.
  const seed=Math.abs(Math.round(+a*100)*113+Math.round(+b*100)*227+Math.floor(Date.now()/1800000));
  const {count,taxon}=choices[seed%choices.length];
  const row=await exactSpecies(taxon.name,plants?'Plantae':'Animalia',signal);
  if(signal.aborted||!row?.life.shape||row.life.local||row[5]!==group)return;
  if(plants&&(!row[9].form||/aquatic|hydro|epiphy|climb|vine|liana|parasite/i.test(row[9].form)))return;
  if(group==='Mammalia'&&/^(Cetacea|Sirenia)$/.test(row[7]))return;
  if(!row[2]&&typeof taxon.preferred_common_name==='string')row[2]=taxon.preferred_common_name.slice(0,90);
  const [num,name,,,,cl,family,order]=row;
  const city=['iNaturalist · 6 km',+a,+b,6];
  if(recent.size>=64)recent.delete(recent.keys().next().value);
  recent.set(num,{row,city});
  return {num,name,cl,family,order,habitat:'',active:[],curve:null,form:row[9].form,
    localRow:row,places:[{city,weight:Math.log2(count+2),months:null}]};
}

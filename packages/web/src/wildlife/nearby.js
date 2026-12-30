// Resolve a bounded sample of the game's existing research-grade local counts.
// No coordinates, accounts, observation photos or remote API queries are added here.
import {exactSpecies} from '../worlds/dwamptopia/creatures/wildlife/life.js';
import {readPage} from '../journal/speciesReader.js';
const recent=new Map();
export const nearbyEvidence=num=>recent.get(num);

export async function resolveNearby(group,records,a,b,signal,canFly,supplement){
  if(!globalThis.DecompressionStream||navigator.connection?.saveData)return;
  const plants=group==='Plantae';
  const choices=records.filter(({count,taxon:t})=>count>=5&&t?.rank==='species'&&!t.extinct&&/^[A-Z][a-zA-Z-]+ [a-z][a-z-]+$/.test(t.name));
  if(!choices.length)return;
  // Rotate the candidate with local travel or the half-hour. No search per frame.
  const seed=Math.abs(Math.round(+a*100)*113+Math.round(+b*100)*227+Math.floor(Date.now()/1800000));
  // Pick within the supported flight silhouettes before opening any name
  // pages. Keep ordinary ground birds eligible when no rig matches.
  const flying=group==='Aves'?choices.filter(({taxon:t})=>canFly?.(t)):[];
  if(supplement==='Aves'&&!flying.length)return;
  const pool=flying.length?flying:choices;
  const {count,taxon}=pool[seed%pool.length];
  let row=await exactSpecies(taxon.name,plants?'Plantae':'Animalia',signal);
  if(signal.aborted||!row?.life.shape||row[5]!==group)return;
  // A local cross-reference identifies an existing survey species. Reuse
  // its Journal identity and measured traits, never a second global ID.
  if(row.life.local&&row.life.local!==row[0]){
    if(plants)return;
    const id=row.life.local;
    const bucket=await readPage('animal-'+(id%64)+'.json',signal);
    row=bucket.find(r=>r[0]===id&&r[1]===taxon.name&&r[5]===group)?.slice();
    if(!row||signal.aborted)return;
  }
  if(plants&&(!row[9].form||/aquatic|hydro|epiphy|climb|vine|liana|parasite/i.test(row[9].form)))return;
  if(group==='Mammalia'&&/^(Cetacea|Sirenia)$/.test(row[7]))return;
  if(!row[2]&&typeof taxon.preferred_common_name==='string')row[2]=taxon.preferred_common_name.slice(0,90);
  const [num,name,,,,cl,family,order]=row;
  const city=['iNaturalist · 6 km',+a,+b,6];
  if(recent.size>=64)recent.delete(recent.keys().next().value);
  recent.set(num,{row,city});
  const traits=row[9]||{};
  const active=supplement==='Insecta'?['night']:traits.active||[];
  return {num,name,cl,family,order,habitat:traits.habitat||'',active,curve:null,form:traits.form,
    localRow:row,places:[{city,weight:Math.log2(count+2),months:null}]};
}

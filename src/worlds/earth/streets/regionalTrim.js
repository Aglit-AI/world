import {americasTrim} from './americasTrim.js';
import {europeTrim} from './europeTrim.js';
import {asiaTrim} from './asiaTrim.js';
import {southernTrim} from './southernTrim.js';
// Regional fallback v1. Reuse the two cap courses and one sill of the
// ordinary streetfront. Metres, inferred from the existing streetfront
// families. No survey claim, new panes, collision or additional draws.
const profiles=new Map();
function family(names,cap,step,sill,overhang,accent){
  const variants=[0,-.04,.04].map(delta=>({
    cap:cap+delta,step:step+delta/2,sill:sill+delta/2,overhang,accent
  }));
  for(const name of names)profiles.set(name,variants);
}
family(['Canal brick','North Sea terraces','Eastern masonry','Andean brick'],.46,.32,.33,.32,'light');
family(['Alpine render','Limestone and zinc','Highland plaster'],.64,.41,.39,.42,'light');
family(['Baltic metal','Pacific frame','Polar utility','Coastal frame'],.54,.22,.26,.23,'dark');
family(['Coastal stucco','Black Sea render','Atlantic tile','Dry west'],.59,.34,.36,.36,'light');
family(['Tropical verandas','Equatorial metal','Island eaves','Humid lowlands'],.76,.32,.38,.28,'dark');
family(['Maghreb courts','Desert stone','Sahel earth'],.55,.43,.41,.33,'tone');
family(['Gulf low rise','Rift highlands','Southern masonry'],.66,.31,.36,.30,'tone');
family(['Monsoon terraces','Tropical shopfronts'],.72,.38,.43,.34,'tone');
family(['East Asian tile','Japanese streets','Korean concrete'],.49,.35,.26,.22,'dark');
family(['Continental panels','Continental interior'],.42,.28,.31,.27,'tone');

export function regionalTrim(name,seed,b){
  const variants=profiles.get(name);
  if(variants)return variants[(Math.imul(seed,0x9e3779b1)>>>0)%3];
  // City names come from the existing feathered district lookup. Only
  // anonymous stock fronts can opt in. Retain mapped site ownership.
  if(!b||b.name||b.surveyHeight||b.previewPart||b.mappedEntry||b.fittings?.length)return;
  return americasTrim(name,seed,b)??europeTrim(name,seed,b)??
    asiaTrim(name,seed,b)??southernTrim(name,seed,b);
}

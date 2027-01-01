import {cityForms} from './cityForms.js';

// Fallback for the original 32 broad regional styles, outside city cores.
// Keep named overrides and special districts on their own code paths.
const hinterland=new Map();
function group(names,hip,gable,midrisePitch,frontage){
  for(const name of names)hinterland.set(name,{hip,gable,midrisePitch,frontage});
}
group(['Canal brick','North Sea terraces'],20,70,55,'bays');
group(['Alpine render','Black Sea render'],40,50,55,'eaves');
group(['Baltic metal','Polar utility','Continental panels'],20,65,30,'bands');
group(['Eastern masonry','Continental interior','Coastal frame'],30,55,15,'bays');
group(['Coastal stucco','Limestone and zinc','Atlantic tile'],45,30,35,'pilasters');
group(['Pacific frame','Humid lowlands','Southern masonry'],50,35,10,'eaves');
group(['Tropical verandas','Equatorial metal','Island eaves','Gulf low rise','Rift highlands'],55,35,15,'shades');
group(['Maghreb courts','Desert stone','Sahel earth','Dry west'],10,10,0,'pilasters');
group(['Highland plaster','Andean brick','Monsoon terraces'],15,20,5,'shades');
group(['East Asian tile','Japanese streets','Tropical shopfronts'],35,45,15,'eaves');
group(['Korean concrete'],15,25,5,'bands');

// Shared by street and skyline. One stable choice per building, independent
// of cell load order. Percentages are design weights, not census estimates.
export function stockForm(b,pattern){
  if(!pattern||b.name||b.claimed||b.plan||b.landmark||b.protected||b.authored||
    b.measured||b.model||b.reviewedShell||b.surveyHeight||b.previewPart||
    b.metadata?.wikidata||b.mappedEntry||b.fittings?.length||b.towerSection||
    b.coverageTier!=null&&b.coverageTier!==4||b.streetscape?.nearbyHandmade)return;
  return cityForms.get(pattern.name)??hinterland.get(pattern.name);
}
export function roofChoice(form,seed,mid){
  if(!form)return;
  const pick=(Math.imul(seed^0x37c1a7,0x9e3779b1)>>>0)%100;
  const total=form.hip+form.gable;
  if(!total||pick>=(mid?form.midrisePitch:total))return mid?undefined:'flat';
  return (Math.imul(seed^0x592fc3,0x85ebca6b)>>>0)%total<form.hip?'hip':'gable';
}

// OpenFreeMap / OpenMapTiles / © OpenStreetMap contributors, ODbL.
// Individual Tier 3 details. Match the mean of the decoded outer ring in
// microdegrees and its shape. A changed outline falls back to local rules.
const fronts=new Map();
for(const form of cityForms.values())for(const [id,area,edges,frontage,trim] of form.fronts??[]){
  fronts.set(id,{area,edges,frontage,trim});
}
export function mappedFront(b,style,coords){
  if(!coords||!style||b.rim?.length!==1||
     b.shared?.size&&((b.front?.i??b.entryEdge)==null||b.shared.has?.(b.front?.i??b.entryEdge)!==false)||b.owner||b.reserved||
     b.handmade||b.tagged||b.campusGround||b.inferred||b.listing||b.tenants?.length||
     b.mappedCanopy||b.mappedPost||b.metadata?.historic||b.metadata?.architecture||
     !stockForm(b,style))return style;
  const [lat,lon]=coords(b.x,b.z);
  const detail=fronts.get(Math.round(lat*1e6)+','+Math.round(lon*1e6));
  if(!detail||detail.edges!==b.rim[0].length||Math.abs(detail.area-b.size)>1)return style;
  return {...style,trim:detail.trim,frontTreatment:detail.frontage};
}

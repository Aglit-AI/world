// Inferred streetfront courses in metres. Keep the stock two caps and sill.
// Cache the combinations once so neighbouring faces share the same section.
const profiles=new Map();
function section(names,cap,step,sill,overhang,accent){
  const variants=[];
  for(const scale of [.84,1,1.09])
    for(const delta of [-.03,0,.03])
      variants.push({cap:cap*scale+delta,step:step*scale+delta/2,
        sill:sill*scale,overhang:overhang*scale+delta/2,accent});
  for(const name of names)profiles.set(name,variants);
}
// Masonry cornices and stone bands
section(['New York','Chicago'],.56,.36,.34,.34,'light');
section(['Boston','Philadelphia','Montreal'],.48,.33,.32,.31,'light');
section(['Washington','Buenos Aires'],.62,.4,.37,.38,'light');
section(['Denver','Toronto'],.45,.28,.29,.26,'dark');
// Pacific frames, painted bays and stucco
section(['Seattle','Vancouver'],.53,.23,.27,.24,'dark');
section(['San Francisco'],.61,.38,.35,.4,'light');
section(['Los Angeles','Mexicali'],.54,.29,.32,.33,'tone');
// Plaster reveals, brick and screened or ribbon fronts
section(['Mexico City','Santiago de Querétaro'],.63,.39,.38,.39,'light');
section(['Bogotá','Medellín'],.46,.31,.34,.29,'tone');
section(['Lima','Santiago'],.58,.35,.36,.34,'light');
section(['Rio De Janeiro'],.68,.3,.39,.32,'dark');
section(['São Paulo'],.49,.25,.31,.29,'tone');

export function americasTrim(name,seed,b){
  const profile=profiles.get(name);
  if(!profile||!b||b.authored||b.protected||b.reviewedShell||b.edited||b.claimed||
     b.landmark||b.plan||b.metadata?.wikidata||b.campusArt||b.heritage||b.booked||
     b.design||b.model||b.stepped||b.tile||b.coverageTier<3)return;
  const area=Math.abs(b.size);
  const offset=area<85||b.height<7?0:area>450&&b.height>=18?6:3;
  return profile[offset+(Math.imul(seed,0x9e3779b1)>>>0)%3];
}

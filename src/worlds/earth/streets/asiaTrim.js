// Tier 3 v1. Fit streetfront screen, ribbon and shade cap pairs to the
// city centre palettes. Dimensions in metres, inferred for stock skins only.
const cities=new Map();
function profile(names,cap,step,sill,overhang,accent){
  const variants=[];
  for(const scale of [.9,1,1.08])for(const delta of [-.03,0,.03]){
    variants.push({cap:cap*scale+delta,step:step*scale+delta/2,
      sill:sill+delta/2,overhang:overhang*scale,accent});
  }
  for(const name of names)cities.set(name,variants);
}
profile(['Tokyo','Seoul'],.45,.27,.25,.21,'dark');
profile(['Kyoto','Beijing'],.56,.37,.28,.29,'dark');
profile(['Shanghai','Osaka'],.49,.31,.29,.25,'light');
profile(['Hong Kong','Taipei'],.48,.24,.25,.23,'tone');
profile(['Bangkok','Manila'],.71,.36,.4,.34,'dark');
profile(['Kuala Lumpur'],.62,.29,.35,.3,'tone');
profile(['Brisbane'],.69,.33,.37,.32,'light');
profile(['Sydney','Auckland'],.56,.24,.27,.25,'light');
profile(['Melbourne'],.51,.26,.29,.23,'dark');
profile(['Perth'],.54,.34,.33,.31,'tone');

export function asiaTrim(name,seed,b){
  const variants=cities.get(name);
  if(!variants||!b||b.protected||b.authored||b.landmark||b.reviewedShell||
     b.edited||b.measured||b.claimed||b.model||b.campusArt||b.heritage||b.plan||
     b.metadata?.wikidata||b.name||!(b.height>0&&b.size>0))return;
  // Shorter projections for narrow lots and towers, broader low-rise eaves.
  const band=b.size<85||b.height>=30?0:b.size>=240&&b.height<=12?2:1;
  return variants[band*3+(Math.imul(seed,0x9e3779b1)>>>0)%3];
}

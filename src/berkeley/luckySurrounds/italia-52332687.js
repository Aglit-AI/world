// Piazza Navona east side, across the lane visible at yaw +π/2.
// OpenFreeMap 20261227_080001_pt, OSM contributors. Tier 3 inferred
// terracotta roof wings within the mapped heights. Keep the courtyard,
// shop fronts, entrances and existing ground footprint untouched.
import {preserved} from '../handmade.js';

export function apply(data,frame,i,j){
  if(i!==8759||j!==6088)return;
  const ranges=[
    [[[2777,784],[2771,678],[2842,676],[2850,780]],1498,11,1.48,'#ab6041','#e6c596'],
    [[[2856,849],[2840,850],[2839,828],[2821,829],[2820,824],[2809,825],[2809,821],[2801,821],
      [2801,830],[2794,831],[2795,841],[2802,841],[2803,851],[2782,852],[2778,795],[2851,790]],648,15,1.85,'#954e36','#d59571']
  ];
  for(const [outline,area,height,rise,tile,colour] of ranges){
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.[0]?.length!==outline.length||
         Math.abs(h.size-area)>2||h.height!==height||preserved(h)||
         h.coverageTier<3||h.detailTier<3||h.named||h.name||h.owner||h.claimed||
         h.authored||h.edited||h.plan||h.part||h.profile||h.lift||h.surveyHeight||
         h.campusArt||h.reviewedShell||h.styleInfo?.spec||h.measured||h.model||
         h.landmark||h.heritage||h.metadata?.historic||h.metadata?.wikidata||
         h.metadata?.roofShape||h.metadata?.roofMaterial||h.shape||h.roofHeight||h.roofPhoto||h.fittings?.length||h.tiered||h.stepped)continue;
      if(!outline.every(([u,v])=>h.rim[0].some(([x,z])=>
        Math.hypot((frame.ox-i+x/frame.span)*4096-u,(frame.oz-j+z/frame.span)*4096-v)<.2)))continue;
      h.shape='gabled';
      h.pitched=true;
      h.roofHeight=rise;
      h.tile??=tile;
      h.colour??=colour;
    }
  }
}

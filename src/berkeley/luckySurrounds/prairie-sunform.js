// Lincoln Park, southeast of Sunform. OpenFreeMap 20261227_080001_pt,
// OSM contributors. Tier 3 inferred three-storey brick block with a
// low flat roof over the mapped projecting bays. No surveyed height.
import {preserved} from "../handmade.js";

export function apply(data,frame,i,j){
  if(i!==4203||j!==6086)return;
  const [x,z]=frame.position(41.92095744,-87.63320111);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!(Math.hypot(h.x-x,h.z-z)<.25)||h.rim?.length!==1||h.rim[0].length!==24||
       !h.unknown||h.height!==5||h.levels||h.lift||preserved(h)||h.detailTier<3||
       h.coverageTier<3||h.name||h.named||h.claimed||h.authored||h.owner||h.reserved||
       h.handmade||h.edited||h.landmark||h.plan||h.draw||h.model||h.mappedEntry||h.entryId||
       h.surveyHeight||h.measured||h.reviewedShell||h.metadata?.historic||h.metadata?.wikidata||
       h.heritage||h.styleInfo?.spec||h.campusArt||h.tagged||h.fittings?.length||h.tenants?.length||
       h.part||h.structureKind||h.tiered||h.stepped||h.profile||h.shape||h.roofHeight||
       h.roofEvidence||h.roofPhoto||h.previewPart)continue;
    const ring=h.rim[0].map(([a,b])=>[
      Math.round((frame.ox-i+a/frame.span)*4096),
      Math.round((frame.oz-j+b/frame.span)*4096)
    ]).join(";");
    if(ring!=="2918,3544;2918,3541;2882,3541;2882,3530;2879,3530;2879,3509;2882,3509;2882,3497;2913,3497;2914,3489;2920,3489;2920,3486;2941,3485;2942,3488;2948,3488;2948,3496;2980,3495;2980,3506;2984,3506;2985,3528;2981,3528;2981,3539;2946,3539;2946,3543")continue;
    Object.assign(h,{levels:3,height:11.2,shape:"flat",pitched:false});
    h.colour??="#954f3e";
    h.tile??="#554f49";
    return;
  }
}

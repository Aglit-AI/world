// East view from The Embrace. OpenFreeMap z14 4957/6060, OSM contributors.
// Tier 3. Fit recessed upper floors inside each mapped envelope. The
// shallower setback follows the longer frontage on the northern block.
import {preserved} from "../handmade.js";

export function apply(data,frame,i,j){
  if(i!==4957||j!==6060)return;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if((h.height!==48&&h.height!==41)||h.rim?.length!==1||h.rim[0].length!==4||
       h.lift||h.unknown||h.levels||preserved(h)||h.detailTier<3||h.coverageTier<3||
       h.name||h.named||h.claimed||h.owner||h.reserved||h.authored||h.handmade||
       h.edited||h.landmark||h.plan||h.draw||h.model||h.mappedEntry||h.entryId||
       h.doors?.length||h.surveyHeight||h.measured||h.reviewedShell||h.metadata?.historic||
       h.metadata?.wikidata||h.heritage||h.styleInfo?.spec||h.campusArt||h.tagged||
       h.fittings?.length||h.tenants?.length||h.part||h.structureKind||h.tiered||
       h.stepped||h.profile||h.shape||h.roofHeight||h.roofEvidence||h.roofPhoto||
       h.previewPart||h.anchor||h.colour||h.tile||h.glass)continue;
    const north=h.height===41;
    const ring=h.rim[0].map(([x,z])=>[
      Math.round((frame.ox-i+x/frame.span)*4096),
      Math.round((frame.oz-j+z/frame.span)*4096)
    ]).join(";");
    if(ring!==(north?"3639,771;3616,806;3514,738;3538,703":
                     "3468,792;3490,761;3548,801;3525,832"))continue;
    const anchor={x:h.x,z:h.z};
    const scale=north?.84:.72;
    const rim=[h.rim[0].map(([x,z])=>[h.x+(x-h.x)*scale,h.z+(z-h.z)*scale])];
    const height=h.height;
    Object.assign(h,{anchor,tiered:true,shape:"flat",pitched:false,
      height:north?37:40.5,levels:north?10:11,tile:north?"#685e51":"#50585c"});
    cell.houses.push({x:h.x,z:h.z,anchor,rim,size:h.size*scale*scale,
      lift:h.height,height,levels:north?1:2,unknown:false,tiered:true,
      shape:"flat",pitched:false,colour:north?"#af9988":"#bdb6a6",tile:h.tile});
  }
}

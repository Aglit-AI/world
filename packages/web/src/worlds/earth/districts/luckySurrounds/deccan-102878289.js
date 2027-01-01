// Jaipur, east of Jantar Mantar. OpenFreeMap / OpenStreetMap contributors.
// Tier 3 estimate. The long narrow compound wing behind the enclosure
// should not gain storeys from the aggregate area of its three returns.
// Deck and pink plaster follow the Jaipur buildingRegions palette.
import {preserved} from "../handmade.js";

export function apply(data,frame,i,j){
  if(i!==11642||j!==6918)return;
  const [x,z]=frame.position(26.924164,75.825626);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!(Math.hypot(h.x-x,h.z-z)<.25)||h.rim?.length!==1||h.rim[0].length!==20||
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
    if(ring!=="3709,3455;3791,3474;3786,3497;3718,3482;3684,3628;3725,3638;3723,3649;3681,3640;3664,3715;3700,3723;3702,3716;3714,3719;3715,3715;3730,3718;3729,3723;3742,3726;3741,3732;3763,3737;3759,3752;3647,3726")continue;
    Object.assign(h,{levels:2,height:7.6,shape:"flat",pitched:false});
    h.colour??="#d5947e";
    h.tile??="#b8a189";
    return;
  }
}

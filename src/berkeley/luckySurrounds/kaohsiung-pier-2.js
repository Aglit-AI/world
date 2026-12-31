// Dayong warehouse walk: the low rectangular foreground south of arrival.
// OpenFreeMap 20261227 / Overture 2026-12-16.0 matching footprint.
// Tier 3 local warehouse typology, not a measured reconstruction.
// Reference: https://shotrip.com/attractions/372/ (Dayong visitor map).
import {preserved} from "../handmade.js";

export function apply(data,frame,i,j){
  if(i!==13666||j!==7134)return;
  const [x,z]=frame.position(22.620000,120.281547);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.hypot(h.x-x,h.z-z)>.25||h.rim?.length!==1||
       h.rim[0].length!==4||Math.abs(h.size-654)>2)continue;
    matches.push(h);
  }
  if(matches.length!==1)return;
  const h=matches[0];
  if(h.height!==5||!h.unknown||preserved(h)||h.coverageTier<3||h.detailTier<3||
     h.authored||h.edited||h.claimed||h.owner||h.name||h.named||h.model||
     h.campusArt||h.reviewedShell||h.profile||h.part||h.previewPart||h.plan||
     h.tiered||h.steps||h.lift||h.stepped||h.residence||h.colonnade||
     h.surveyHeight||h.measured||h.landmark||h.heritage||h.shape||
     h.roofHeight||h.roofPhoto||h.roofEvidence||h.fittings?.length||
     h.styleInfo?.spec||h.metadata?.historic||h.metadata?.wikidata||
     h.metadata?.roofShape||h.metadata?.roofMaterial)return;
  // The renderer subtracts roofHeight from the envelope for the wall eave.
  // Keep that eave at 5 m, leaving existing openings below it untouched.
  h.height=6.4;
  h.roofHeight=1.4;
  h.shape="gabled";
  h.pitched=true;
}

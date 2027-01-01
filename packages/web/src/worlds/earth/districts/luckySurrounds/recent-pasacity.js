// Pasadena City Hall, looking south. OpenFreeMap / OSM contributors.
// The long west block has two broad end bays and a recessed middle.
// Tier 3 estimate: keep a low, continuous deck below the adjacent 33 m slab.
import {preserved} from '../handmade.js';

export function apply(data,frame,i,j){
  if(i!==2815||j!==6536)return;
  const [x,z]=frame.position(34.146368,-118.144608);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!(Math.hypot(h.x-x,h.z-z)<.25)||h.rim?.length!==1||h.rim[0].length!==14)continue;
    if(!h.unknown||h.levels||h.lift||preserved(h)||h.detailTier<3||h.coverageTier<3||
       h.authored||h.claimed||h.owner||h.reserved||h.handmade||h.edited||h.landmark||
       h.name||h.named||h.plan||h.draw||h.model||h.mappedEntry||h.entryId||h.doors?.length||
       h.measured||h.surveyHeight||h.reviewedShell||h.houseDistrict||h.metadata?.historic||
       h.metadata?.wikidata||h.heritage||h.styleInfo?.spec||h.campusArt||h.tagged||
       h.fittings?.length||h.tenants?.length||h.part||h.structureKind||h.tiered||h.stepped||
       h.profile||h.shape||h.roofHeight||h.roofEvidence||h.roofPhoto||h.previewPart)continue;
    // Accept only the provider placeholder or the generic area estimate.
    if(h.height!==5&&!(h.estimate===4&&h.height===3.2*4+.85))continue;
    const ring=h.rim[0].map(([a,b])=>[
      Math.round((frame.ox-i+a/frame.span)*4096),
      Math.round((frame.oz-j+b/frame.span)*4096)
    ]).join(';');
    if(ring!=='416,3486;409,3486;409,3417;413,3417;413,3402;479,3402;479,3442;476,3442;476,3525;480,3525;480,3565;413,3565;413,3525;416,3525')continue;
    Object.assign(h,{height:11.4,levels:3,estimate:3,shape:'flat',pitched:false});
    h.colour??='#d6c2aa';
    h.tile??='#b6ada1';
    return;
  }
}

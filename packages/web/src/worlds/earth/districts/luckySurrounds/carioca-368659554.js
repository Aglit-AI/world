// Passeio Público, north view. OpenFreeMap / OpenStreetMap contributors.
// Tier 3: carry the curved corner through two receding terraces, using
// the adjacent 51 m and 66 m roof lines below the mapped 75 m top.
import {preserved} from '../handmade.js';

export function apply(data,frame,i,j){
  if(i!==6227||j!==9263)return;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.height!==75||h.lift||h.rim?.length!==1||h.rim[0].length!==12||
       preserved(h)||h.detailTier<3||h.coverageTier<3||h.authored||h.handmade||
       h.claimed||h.owner||h.reserved||h.edited||h.model||h.plan||h.name||h.named||
       h.part||h.previewPart||h.structureKind||h.profile||h.stepped||h.tiered||h.anchor||
       h.campusArt||h.reviewedShell||h.styleInfo?.spec||h.measured||h.surveyHeight||
       h.mappedEntry||h.entryId||h.draw||h.landmark||h.heritage||h.metadata?.historic||
       h.metadata?.wikidata||h.metadata?.roofShape||h.metadata?.roofMaterial||
       h.shape||h.roofPhoto||h.roofEvidence||h.roofHeight||h.levels||
       h.fittings?.length||h.tenants?.length)continue;
    const key=h.rim[0].map(([x,z])=>[
      Math.round((frame.ox-i+x/frame.span)*4096),
      Math.round((frame.oz-j+z/frame.span)*4096)
    ]).join(';');
    if(key!=='-44,2845;-1,2824;19,2818;32,2856;31,2871;29,2877;23,2884;15,2890;10,2892;-4,2893;-11,2891;-25,2880')continue;

    // Follow laser.js raised wings. Share one grade and leave the original
    // ground polygon and its access records on the lower section only.
    const {x,z}=h;
    const upper=(lift,height,levels,scale,colour)=>({
      x,z,anchor:h,lift,height,levels,stepped:true,shape:'flat',pitched:false,
      rim:[h.rim[0].map(([a,b])=>[x+(a-x)*scale,z+(b-z)*scale])],
      size:h.size*scale*scale,colour:h.colour??colour,glass:h.glass,tile:h.tile
    });
    cell.houses.push(upper(51,66,5,.84,'#e0d6c0'),upper(66,75,3,.59,'#b4c2be'));
    Object.assign(h,{height:51,levels:16,stepped:true,shape:'flat',pitched:false});
    return;
  }
}

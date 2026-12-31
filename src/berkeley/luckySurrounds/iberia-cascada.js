// South frontage under the museum bridge. OpenFreeMap 20261227_080001_pt.
// Tier 3: infer a shallow clay roof on the wide, low Madrid block.
import {preserved} from '../handmade.js';

const outline=[
  [769,3496],[787,3503],[832,3506],[839,3513],[834,3588],
  [805,3586],[806,3576],[801,3576],[800,3578],[782,3577],
  [781,3576],[780,3574],[776,3573],[776,3584],[746,3581],
  [745,3580],[749,3503],[750,3502],[751,3493],[755,3489]
];

export function apply(data,frame,i,j){
  if(i!==8024||j!==6176)return;
  const [cx,cz]=frame.position(40.432463,-3.687205);
  let h;
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-cx,b.z-cz)>.25||b.rim?.length!==1||
       b.rim[0].length!==outline.length||Math.abs(b.size-1500.48)>4)continue;
    if(!outline.every(([u,v])=>b.rim[0].some(([x,z])=>
      Math.hypot((frame.ox-i+x/frame.span)*4096-u,(frame.oz-j+z/frame.span)*4096-v)<.2)))continue;
    if(h)return;
    h=b;
  }
  if(!h||preserved(h)||h.coverageTier<3||h.detailTier<3||!h.unknown||
     !(h.height===5||h.estimate&&h.height>=5&&h.height<=11)||h.levels||
     h.name||h.named||h.owner||h.claimed||h.authored||h.edited||h.plan||
     h.part||h.previewPart||h.profile||h.lift||h.surveyHeight||h.measured||
     h.campusArt||h.reviewedShell||h.styleInfo?.spec||h.model||h.landmark||
     h.heritage||h.metadata?.historic||h.metadata?.wikidata||h.structureKind||
     h.metadata?.roofShape||h.metadata?.roofMaterial||h.shape||h.roofHeight||
     h.roofPhoto||h.roofEvidence||h.fittings?.length||h.tiered||h.stepped)return;
  // Keep the existing wall height and openings. The renderer deducts
  // the rise from the ridge to place the eaves.
  h.roofHeight=2.65;
  h.height+=h.roofHeight;
  h.shape='gabled';
  h.pitched=true;
  h.tile??='#a95539';
}

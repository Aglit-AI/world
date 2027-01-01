// Dublin east frontage. OpenFreeMap / OpenStreetMap contributors.
// Tier 3 slate roof estimates from the Dublin form rules. Turn the
// chamfered corner with a hip and end the narrower terrace with a gable.
import {preserved} from '../handmade.js';

export function apply(data,frame,i,j){
  if(i!==7907||j!==5310)return;
  const roofs=new Map([
    ['584,2754;547,2764;542,2742;546,2734;549,2732;575,2725',['hipped',2.25,'#515963','#994f42']],
    ['552,2785;547,2764;605,2748;611,2771',['gabled',1.85,'#454e59','#ad604b']]
  ]);
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.height!==19||h.lift||h.rim?.length!==1||![4,6].includes(h.rim[0].length)||
       preserved(h)||h.detailTier<3||h.coverageTier<3||h.claimed||h.owner||h.reserved||
       h.authored||h.handmade||h.edited||h.named||h.name||h.plan||h.model||h.landmark||
       h.part||h.measured||h.surveyHeight||h.reviewedShell||h.campusArt||h.styleInfo?.spec||
       h.heritage||h.metadata?.historic||h.metadata?.wikidata||h.metadata?.roofShape||
       h.metadata?.roofMaterial||h.shape||h.roofHeight||h.roofEvidence||h.roofPhoto||
       h.profile||h.stepped||h.tiered||h.fittings?.length)continue;
    const ring=h.rim[0].map(([x,z])=>[
      Math.round((frame.ox-i+x/frame.span)*4096),
      Math.round((frame.oz-j+z/frame.span)*4096)
    ]).join(';');
    const roof=roofs.get(ring);
    if(!roof)continue;
    const [shape,rise,slate,brick]=roof;
    h.shape=shape;
    h.pitched=true;
    h.roofHeight=rise;
    h.tile??=slate;
    h.colour??=brick;
  }
}

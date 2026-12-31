// Lower Downtown, Denver. Tier 3 wall finishes only, inferred from the
// Blake Street warehouse row and 1801 Wynkoop exterior views (Dec 2026).
// OSM contributors via OpenFreeMap 20261227, z14/3413/6217, extent 4096.
// Wynkoop, Wazee and Blake run diagonally. Keep the station side out.
import {preserved} from '../handmade.js'

function warehouse(h,frame){
  if(h.rim?.length!==1||h.rim[0].length!==4||h.height<7||h.height>19||
     h.size<110||h.size>1500||h.unknown||h.lift||h.part||h.structureKind||
     h.mappedPost||h.mappedCanopy||h.stepped||h.tiered||h.inferred)return false
  const ring=h.rim[0].map(([x,z])=>[
    (x/frame.span+frame.ox-3413)*4096,(z/frame.span+frame.oz-6217)*4096])
  // Across the grid, stop before the next block beyond Blake. Along
  // the grid, stop before the ballpark and the Cherry Creek crossing.
  return ring.every(([x,z],i)=>{
    const [u,v]=ring[(i+1)%4]
    const dx=Math.abs(u-x),dz=Math.abs(v-z)
    return x+z>2670&&x+z<3440&&x-z> -970&&x-z<1460&&
      Math.abs(dx-dz)<=2+.08*Math.max(dx,dz)&&Math.hypot(dx,dz)>=12
  })
}

export function apply(data,frame,key,i,j){
  if(i!==3413||j!==6217)return
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(preserved(h)||h.authored||h.campusArt||h.model||h.draw||h.profile||
       h.reviewedShell||h.edited||h.measured||h.heritage||h.residence||
       h.styleInfo||h.houseDistrict||h.anchor||h.entryId||h.surveyHeight||
       h.detailTier!=null&&h.detailTier!==4||h.coverageTier!=null&&h.coverageTier!==4||
       h.colour||h.nearCoat||h.glass||h.design||h.metadata?.['building:material']||
       h.metadata?.historic||h.metadata?.architecture||!warehouse(h,frame))continue
    // Narrow two-storey shops, deeper loft blocks and taller warehouses.
    // Keep the existing facade renderer, openings and roof survey.
    h.colour=h.height>=14?'#955947':h.size>480?'#a6624a':'#b37355'
  }
}

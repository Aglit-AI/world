// Shibuya Crossing and Hachiko Square. Overture z14 14549/6452.
// Tier 3 inferred cladding and roof finishes. Keep World glazing, doors,
// wall relief and contacts. Do not promote inferred work to authored art.
const silver = ['#bcc4c6', '#788287']
const pearl = ['#e1dfd7', '#979893']
const graphite = ['#646b72', '#474f55']
const sandstone = ['#c8b5a2', '#847873']
const porcelain = ['#d2d0c9', '#81878a']
const umber = ['#997568', '#625954']

// East/south offsets in metres from A8, measured on the footprint layer.
// Distinguish the four large frontages from narrower approach buildings.
const fronts = [[-71,4,pearl],[-71,-68,graphite],[-30,-67,silver],[24,-69,porcelain]]

function finish(x,z,h){
  for(const [east,south,pair] of fronts){
    if(h.size>450 && Math.hypot(x-east,z-south)<8)return pair
  }
  if(h.height>=35)return h.size>650?silver:graphite
  if(x < -65 && z<20)return h.size<130?umber:sandstone
  if(z>40)return h.height>18?porcelain:sandstone
  return h.height>20?pearl:porcelain
}

export function apply(data,frame,key,i,j){
  if(i!==14549 || j!==6452)return
  const [cx,cz]=frame.position(35.65925,139.70069)
  const scale=1987.4/frame.span
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.id?.startsWith?.('overture-') || h.rim?.length!==1 ||
       h.authored || h.protected || h.campusArt || h.model || h.profile ||
       h.campus || h.part || h.lift || h.residence || h.tiered || h.reviewedShell ||
       h.entryId || h.draw || h.edited || h.measured || h.interior || h.openings ||
       h.detailTier<=2 || h.coverageTier<=2 || h.glass || h.fittings || h.styleInfo ||
       h.material || h.metadata?.['building:material'] || h.colour || h.nearCoat ||
       h.streetscape?.wallTone || h.tile || h.nearTile || h.roofEvidence ||
       h.roofPhoto || h.roofWarm || h.metadata?.roofMaterial || h.streetscape?.roofTone)continue
    const x=(h.x-cx)*scale,z=(h.z-cz)*scale
    // Keep a margin inside the east and south tile edges and off the plaza.
    if(!(Math.hypot(x,z)<205 && x<129 && h.size>=40 && h.height>=6) ||
       (x>-35 && x<42 && z>-28 && z<47))continue
    const [colour,tile]=finish(x,z,h)
    Object.assign(h,{colour,tile})
  }
}

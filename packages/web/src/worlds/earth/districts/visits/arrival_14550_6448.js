// Ikebukuro West Gate Park, Global Ring Theatre. OSM contributors,
// OpenFreeMap 20261227, z14. The venue confirms a display above the stage
// (https://globalring-theatre.com/, accessed 2026-12-30).
// Tier 3: casing dimensions and edge profiles inferred from the stage span.
import {available, facade} from './mosqueMasonry.js'

const stage = [[1217,3800],[1235,3791],[1258,3811],[1253,3830],[1244,3832],
  [1234,3830],[1226,3826],[1219,3819],[1216,3810]]

function fascia(b, kit) {
  const {l, wall, base} = kit
  const h = wall - base
  if (h < 3.6 || l < 1) return
  const {band} = facade(kit)
  const steel = '#485058', edge = '#93999b'
  band(l/2,h-.17,l+.03,.34,steel,.08,.32)
  band(l/2,h-.04,l+.04,.08,edge,.1,.38)
  band(l/2,h-.37,l,.06,'#222930',.09,.25)

  // Only the long chord faces the centre of the rings. Keep the display
  // outside the roof walking surface and leave the stage floor clear.
  if (l < 12 || l > 17) return
  const width = l*.59, height = width*9/16
  const mid = h + height/2 - .12
  band(l/2,mid,width+.36,height+.36,steel,.29,.58)
  band(l/2,mid,width,height,'#161d26',.6,.06)
  for (const sign of [-1,1]) {
    band(l/2+sign*(width/2+.11),mid,.09,height+.34,edge,.6,.09)
    band(l/2,mid+sign*(height/2+.115),width+.36,.08,edge,.6,.1)
  }
}

export function apply(data,frame,key,i,j) {
  if (i !== 14550 || j !== 6448) return
  const matches = new Set()
  for (const cell of data.cells.values()) for (const b of cell.houses) {
    if (b.rim?.length !== 1 || b.rim[0].length !== stage.length) continue
    if (stage.every(([u,v]) => b.rim[0].some(([x,z]) => Math.hypot(
      (frame.ox-i+x/frame.span)*4096-u,
      (frame.oz-j+z/frame.span)*4096-v
    ) < .2))) matches.add(b)
  }
  if (matches.size !== 1) return
  const [b] = matches
  if (!available(b) || b.part || b.lift || b.campus || b.entryId || b.tiered ||
      b.draw || b.interior || b.glass || b.openings || b.fittings || b.measured ||
      b.detailTier <= 2 || b.coverageTier <= 2 || b.roofEvidence || b.roofPhoto) return
  Object.assign(b,{authored:true, protected:true, campusArt:{wall:fascia}})
}

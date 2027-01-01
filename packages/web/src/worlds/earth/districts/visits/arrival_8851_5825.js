// Ljubljana, museum garden side. OSM contributors via OpenFreeMap 20261227.
// National Museum of Slovenia, Neo-Renaissance: https://en.wikipedia.org/wiki/National_Museum_of_Slovenia
// Tier 3 inferred stonework on the two mapped returns flanking the centre.
import {available, facade} from './mosqueMasonry.js'

function gardenWing(b, kit) {
  const {l, base, wall, courtyard} = kit
  const h = wall - base
  if (courtyard || h < 2 || l < 5) return
  const {band} = facade(kit)
  const ashlar = '#d8c7aa', light = '#efe2c8', recess = '#ad987e'
  // Projecting cornice, shadow course and individual dentils.
  band(l/2,h-.10,l,.20,light,.14,.32)
  band(l/2,h-.30,l,.20,recess,.05,.14)
  band(l/2,h-.45,l,.10,ashlar,.10,.24)
  const count = Math.round(l/.45)
  for (let k=0;k<count;k++) band((k+.5)*l/count,h-.29,.21,.18,light,.16,.16)
  // Banded end piers leave the centre of each bay free.
  const courses = Math.max(3,Math.round((h-.84)/.42))
  const step = (h-.84)/courses
  for (const a of [.36,l-.36]) {
    band(a,.17,.72,.34,recess,.10,.24)
    for (let k=0;k<courses;k++)
      band(a,.34+(k+.5)*step,k%2 ? .53 : .66,step-.025,ashlar,.07,.18)
  }
}

export function apply(data,frame,key,i,j) {
  if (i!==8851 || j!==5825) return
  for (const cell of data.cells.values()) for (const b of cell.houses) {
    if (!available(b) || b.coverageTier<3 || b.detailTier<3 || b.owner || b.claimed ||
        b.campus || b.interior || b.openings || b.glass || b.fittings?.length ||
        b.outlets?.length || b.entryId || b.plan || b.mappedEntry || b.part ||
        b.heritage || b.draw || b.visit || b.rim?.length!==1) continue
    const ring = b.rim[0]
    const edges = new Set()
    // Match both directed segments in tile units, independent of ring start.
    const points = ring.map(([x,z])=>[
      Math.round((frame.ox-i+x/frame.span)*4096),
      Math.round((frame.oz-j+z/frame.span)*4096)
    ])
    for (let k=0;k<points.length;k++) {
      const [x,z] = points[k], [u,v] = points[(k+1)%points.length]
      if ((x===3708 && z===1563 && u===3698 && v===1597) ||
          (x===3689 && z===1625 && u===3679 && v===1658)) edges.add(k)
    }
    if (edges.size===2) b.campusArt = {streetEdges:edges,wall:gardenWing}
  }
}

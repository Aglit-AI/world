// Barbaros Square, Beşiktaş. World Popular 14/9512/6140, OpenFreeMap and
// Overture footprints. Tier 3 inferred finishes only, no surveyed colours.
// Coordinates below are tile units (4096). Keep the bronze installation clear.
const render = [
  ['#e4d7bd','#465653'], ['#d9b69e','#553f37'], ['#d5d8ce','#354b57'],
  ['#eddfcc','#5f5348'], ['#c7c5bc','#40494c'], ['#dec69d','#524338']
]

export function apply(data, frame, key, i, j) {
  if (i !== 9512 || j !== 6140) return
  const [x,z] = frame.position(41.04153354,29.00641915)
  const scale = 4096 / frame.span
  for (const cell of data.cells.values()) for (const b of cell.houses) {
    if (b.protected || b.authored || b.campusArt || b.profile || b.model ||
        b.edited || b.draw || b.styleInfo || b.heritage || b.residence ||
        b.part || b.lift || b.tiered || b.stepped || b.mappedCanopy ||
        b.mappedPost || b.colonnade || b.fittings?.length || b.interior ||
        b.colour || b.glass || b.material || b.metadata?.historic ||
        b.metadata?.architecture || b.metadata?.['building:material'] ||
        (b.detailTier ?? 4) !== 4 || (b.coverageTier ?? 4) !== 4) continue
    const ring = b.rim?.[0]
    if (!ring || ring.length < 3) continue
    let u=0, v=0, edge=0, distance=Infinity
    for (let k=0; k<ring.length; k++) {
      const [a,c] = ring[k], [p,q] = ring[(k+1)%ring.length]
      u += a-x
      v += c-z
      distance = Math.min(distance, Math.hypot(a-x,c-z))
      edge = Math.max(edge, Math.hypot(p-a,q-c))
    }
    const east = Math.round(468.44 + u*scale/ring.length)
    const south = Math.round(1157.54 + v*scale/ring.length)
    if (east<0 || south<0 || east>=4096 || south>=4096 ||
        distance<12 || distance>520 || edge<3) continue
    const seed = east*13 + south*23
    const [plaster,trim] = render[seed%render.length]
    const height = (b.eave-b.base) || b.height || 4
    const floors = b.levels || Math.max(1,Math.min(30,Math.round(height/3.3)))
    // Broad museum frontage and low ferry sheds face the strait.
    const museum = east<450 && south>1120 && edge>25
    const pier = east>570 && south>1170 && floors<=2
    const broad = edge>30 || height>24
    b.colour = museum ? '#d8cdb9' : pier ? '#e9e2cf' :
      broad ? ['#d4cec1','#c6c9c4','#e1d9ca'][seed%3] : plaster
    b.styleInfo = {
      type: museum || pier ? 'modern' : broad ? 'concrete' : 'apartments',
      mode:'flat', floors, coat:b.colour,
      frame: museum ? '#72533b' : pier ? '#254859' : broad ? '#414b50' : trim,
      tile: b.tile || (b.pitched ? '#a35a42' : pier ? '#526669' : '#827e76')
    }
  }
}

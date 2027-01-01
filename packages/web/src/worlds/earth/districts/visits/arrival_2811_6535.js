// Davitt Hall, north return to the bridge. The planted island follows
// the inside of the curved coping in q5568357. Group sizes and heights
// are estimates. Leave the plaza fork and the palm walk ends open.
const bed = [
  [-19.1, 14.2, .62], [-20.5, 14.9, .82], [-22, 15.3, .94],
  [-23.6, 15.2, .78], [-25.1, 14.7, .64],
  [-27, 13.4, .69], [-28.1, 12.2, .87], [-29.3, 11, .96],
  [-30.5, 10, .77], [-31.8, 9.6, .59],
  [-29.9, 12.8, .72], [-31.1, 11.7, .83]
]

export function apply(data, frame, key, i, j) {
  if (i !== 2811 || j !== 6535) return
  // The arrival pass can run before the building visit. Check the
  // projecting bay itself rather than depending on registration order.
  const bay = [[1120,2845],[1114,2840],[1151,2795],[1157,2800]].map(([x,z]) =>
    [(i-frame.ox+x/4096)*frame.span, (j-frame.oz+z/4096)*frame.span])
  const occupied = []
  let found = false
  for (const cell of data.cells.values()) {
    for (const house of cell.houses) {
      const ring = house.rim?.[0]
      if (ring?.length === 8 && bay.every(([x,z]) =>
        ring.some(([a,b]) => Math.hypot(x-a,z-b) < .6))) found = true
    }
    for (const row of cell.trees || []) occupied.push(row)
  }
  if (!found) return
  const [ox,oz] = frame.position(34.16748158410642, -118.22877130524043)
  const c = Math.cos(2.25894129194), s = Math.sin(2.25894129194)
  for (const [u,v,height] of bed) {
    const x = ox + u*c - v*s, z = oz + u*s + v*c
    const trees = data.cells.get(key(x,z))?.trees
    if (!trees || occupied.some(([a,b]) => (x-a)**2 + (z-b)**2 < 1.3**2)) continue
    const shrub = [x,z,'mapped',{kind:'shrub',height}]
    trees.push(shrub)
    occupied.push(shrub)
  }
}

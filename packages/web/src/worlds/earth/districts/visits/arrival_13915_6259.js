// Mansu Hill approaches, Pyongyang (39.032019, 125.753747).
// Overture Maps Foundation Buildings, z14/13915/6259. T3 inferred
// finishes only. Leave the museum, monument, south walk and metro alone.
const finishes = [
  // Northwest service wing
  [[[484,2782],[534,2786],[533,2799],[446,2791],[448,2769],[485,2772]], "#ded9cb", "#87918d"],
  // Two separate footprints along the northeast walk
  [[[1034,2701],[1032,2708],[1027,2708],[1019,2704],[1021,2698]], "#e3d6bd", "#677e77"],
  [[[1114,2720],[1092,2714],[1093,2708],[1065,2700],[1070,2682],[1151,2703],[1146,2722],[1115,2714]], "#d5dcd2", "#74888a"],
  // Long southwest frontage
  [[[361,3258],[354,3289],[219,3259],[226,3228]], "#e6dfce", "#97938c"]
]

function available(h) {
  const m = h.metadata
  return !(h.protected || h.authored || h.claimed || h.owner || h.edited ||
    h.detailTier <= 3 || h.coverageTier <= 3 || h.campusArt || h.model ||
    h.profile || h.draw || h.reviewedShell || h.measured || h.inferred ||
    h.houseDistrict || h.styleInfo || h.glass || h.part || h.lift || h.tiered ||
    h.entryId || h.mappedEntry || h.plan || h.residence || h.interior ||
    h.openings?.length || h.doors?.length || h.fittings?.length ||
    h.name || h.landmark || h.material || h.colour || h.tile || h.nearTile ||
    h.nearCoat || h.roofEvidence || h.roofPhoto || h.roofWarm ||
    h.streetscape?.wallTone || h.streetscape?.roofTone ||
    m?.["building:material"] || m?.["building:colour"] || m?.roofMaterial ||
    m?.["roof:colour"] || m?.historic || m?.wikidata)
}

// Compare the complete perimeter in either winding, from any first vertex.
function sameRing(ring, points) {
  const n = points.length
  if (ring.length !== n) return false
  const start = ring.findIndex(([x,y]) => x === points[0][0] && y === points[0][1])
  if (start < 0) return false
  return [1,-1].some(step => points.every(([x,y], k) => {
    const [u,v] = ring[(start + step*k + n) % n]
    return x === u && y === v
  }))
}

export function apply(data, frame, key, i, j) {
  if (i !== 13915 || j !== 6259) return
  const scale = 4096 / frame.span
  const matches = finishes.map(() => new Set())
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.rim?.length !== 1 || h.rim[0].length > 8) continue
    const ring = h.rim[0].map(([x,z]) => [
      Math.round((frame.ox-i)*4096 + x*scale),
      Math.round((frame.oz-j)*4096 + z*scale)
    ])
    finishes.forEach(([points], n) => {
      if (sameRing(ring, points)) matches[n].add(h)
    })
  }
  matches.forEach((hosts, n) => {
    if (hosts.size !== 1) return
    const [h] = hosts
    if (!available(h)) return
    const [,wall,roof] = finishes[n]
    h.colour = wall
    h.tile = roof
  })
}

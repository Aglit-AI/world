// Pyongyang, south approaches to Haebangsan Hotel (39.0131877, 125.75045717).
// OpenFreeMap z14/13915/6260, OSM contributors. T3 inferred plaster and
// roof tones only. Coordinates are the four mapped corners in tile units.
const finishes = [
  // 411155951
  [[465,3883,502,3892,486,3956,450,3947], '#e4d2b8', '#898e88'],
  // 473607912
  [[653,3967,670,3893,717,3904,700,3977], '#d7ded5', '#73898c'],
  // 1105074494
  [[765,3323,776,3277,860,3297,849,3344], '#e8dfce', '#96958e']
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
    m?.['building:material'] || m?.['building:colour'] || m?.roofMaterial ||
    m?.['roof:colour'] || m?.historic || m?.wikidata)
}

export function apply(data, frame, key, i, j) {
  if (i !== 13915 || j !== 6260) return
  const scale = 4096 / frame.span
  const matches = finishes.map(() => new Set())
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.rim?.length !== 1 || h.rim[0].length !== 4) continue
    const corners = new Set(h.rim[0].map(([x,z]) => {
      const u = Math.round((frame.ox-i)*4096 + x*scale)
      const v = Math.round((frame.oz-j)*4096 + z*scale)
      return u + 4096*v
    }))
    finishes.forEach(([points], n) => {
      for (let k=0; k<8; k+=2)
        if (!corners.has(points[k] + 4096*points[k+1])) return
      matches[n].add(h)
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

// Black Star Square. OSM stand outlines in the Popular geography pack.
// Centres in metres east/south of the square. T3 finish estimates only.
const stands = [
  [-144,-84], [-133,-25], [-122,31],
  [108,-130], [119,-71], [130,-13],
  [-58,72], [87,47]
]

export function apply(data, frame, key, i, j) {
  if (i !== 8183 || j !== 7939) return
  const [east,south] = frame.position(5.54711702,-0.19253964)
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.authored || h.protected || h.campusArt || h.model || h.profile ||
        h.part || h.lift || h.residence || h.tiered || h.interior || h.anchor ||
        h.detailTier <= 2 || h.coverageTier <= 2 || h.rim?.length !== 1) continue
    const r = h.rim[0]
    // OSM outlines relative to the square, rounded to metres. Leave mapped
    // parts and authored artwork alone, including the gate's raised span.
    const matches = points => (r.length === points.length ||
      (r.length === points.length+1 && r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1])) &&
      points.every(([u,v]) => r.some(([a,b]) => Math.hypot(a-east-u,b-south-v) < 1.4))
    if (!h.previewPart && !h.structureKind && !h.hide_3d &&
        (matches([[-39,-202],[-42,-221],[-33,-222],[-28,-198],[-38,-196]]) ||
         matches([[41,75],[-8,85],[-12,68],[9,63],[8,60],[11,57],[14,57],[17,58],[17,62],[37,58]]))) {
      h.colour ||= '#f3ebd7'
      h.tile ||= '#d8ccb1'
      continue
    }
    if (r.length !== 4 && !(r.length === 5 && r[0][0] === r[4][0] && r[0][1] === r[4][1])) continue
    const x = (r[0][0]+r[2][0])/2-east
    const z = (r[0][1]+r[2][1])/2-south
    const index = stands.findIndex(([a,b]) => Math.hypot(x-a,z-b) < 2)
    if (index < 0) continue
    const edges = r.slice(0,4).map(([a,b],n) => {
      const [u,v] = r[(n+1)%4]
      return Math.hypot(a-u,b-v)
    }).sort((a,b) => a-b)
    if (edges[0] < 14 || edges[1] > 17 || edges[2] < 48 || edges[3] > 52) continue
    // Retain the streamer's roof geometry, openings and collision.
    h.colour ||= '#eee3cb'
    h.tile ||= ['#aa493b','#d9ac48','#40775d'][index % 3]
  }
}

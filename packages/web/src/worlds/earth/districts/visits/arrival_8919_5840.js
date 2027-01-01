// Strossmayerovo šetalište, Zagreb. © OpenStreetMap contributors,
// way 239295006 (asphalt), node 2779083163, OpenFreeMap 20261227
// 14/8919/5840 pedestrian polygon. T3 inferred stone margins and joints.
// Clip to the shared ground patch to preserve grade and bench clearance.
import {preserved} from "../handmade.js"

function promenade(ctx, ring, edges) {
  ctx.beginPath()
  ctx.moveTo(...ring[0])
  for (const p of ring.slice(1)) ctx.lineTo(...p)
  ctx.closePath()
  ctx.clip("evenodd")
  ctx.fillStyle = "#898782"
  ctx.fill()

  // Follow the overlook bend separately from the uphill course.
  // Leave the cut at the western tile boundary open for through traffic.
  for (const edge of edges) {
    ctx.beginPath()
    ctx.moveTo(...edge[0])
    for (const p of edge.slice(1)) ctx.lineTo(...p)
    ctx.lineJoin = "round"
    ctx.lineCap = "butt"
    for (const [width, color, dash] of [
      [1.38, "#625f59", []],
      [1.24, "#aaa196", [.42, .07]],
      [.88, "#726c63", []],
      [.78, "#d1c8b7", [.94, .06]]
    ]) {
      ctx.lineWidth = width
      ctx.strokeStyle = color
      ctx.setLineDash(dash)
      ctx.stroke()
    }
  }
}

export function apply(data, frame, key, i, j) {
  if (i !== 8919 || j !== 5840) return
  const [x,z] = frame.position(45.81426, 15.974184)
  const unit = frame.span / 4096
  for (const site of data.cells.get(key(x,z))?.sites ?? []) {
    const p = site.plaza
    if (!p?.atGrade || p.finish || p.surface === "unpaved" || p.paths.length !== 1 ||
        site.authored || preserved(site) || p.authored || preserved(p)) continue
    const ring = p.paths[0]
    const vertex = ([u,v]) => ring.find(([a,b]) =>
      Math.abs(a - (i-frame.ox)*frame.span - u*unit) < .002 &&
      Math.abs(b - (j-frame.oz)*frame.span - v*unit) < .002)
    const north = [[-64,3863],[27,3881],[98,3892],[108,3896],[177,3896]].map(vertex)
    const south = [[-54,3886],[0,3900],[55,3905],[103,3907],[107,3916],
      [112,3920],[135,3926],[147,3926],[153,3924],[161,3920],[164,3917],
      [166,3912],[173,3911],[177,3896]].map(vertex)
    if (!north.every(Boolean) || !south.every(Boolean)) continue
    p.finish = ctx => promenade(ctx, ring, [north, south])
    return
  }
}

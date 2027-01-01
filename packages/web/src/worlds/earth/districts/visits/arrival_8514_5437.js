// Creiler Platz, Marl. OSM contributors via OpenFreeMap 20261227, z14.
// Glaskasten catalogue 431 and hanseArt locate the work and approach.
// Tier 3 estimate of slab dimensions, joints and bond on the pedestrian area.
import {handmade, preserved} from '../handmade.js'

const id = 'creiler-platz-approach'
const tones = ['#afa99d', '#b6b1a6', '#b3aea3', '#aba79f', '#b8b3ab']

export function apply(data, frame, key, i, j) {
  if (i !== 8514 || j !== 5437) return
  const [x,z] = frame.position(51.6556595, 7.0944075)
  let owner
  for (const cell of data.cells.values()) for (const site of cell.sites) {
    if (site.id === id) return
    if (site.kind !== 'plaza' || !(x >= site.x0 && x < site.x1 && z >= site.z0 && z < site.z1)) continue
    const p = site.plaza
    if (!p.atGrade || p.paths.length !== 1 || preserved(site) || preserved(p) ||
        site.authored || p.authored || site.draw || p.draw || p.surface === 'unpaved') continue
    const ring = p.paths[0].map(([u,v]) => [
      Math.round((frame.ox - i + u/frame.span)*4096),
      Math.round((frame.oz - j + v/frame.span)*4096)
    ])
    // Require the lake return and the two consecutive north edges.
    if (ring.length === 18 && ring.slice(13).concat([ring[0]]).join(';') ===
        '3599,1051;3548,976;3550,953;3538,933;3604,888;3684,825') owner = cell
  }
  if (!owner) return
  owner.sites.push({...handmade, kind:'monument', id, x, z,
    draw(site, ground, {tri}) {
      // Parallel to the 66 by -45 tile edge. Stop short of the art platform.
      const length = Math.hypot(66,45)
      function corner(a,b) {
        const u = x + (66*a + 45*b)/length
        const v = z + (66*b - 45*a)/length
        return [u, ground(u,v) + .052, v]
      }
      function slab(left,right,near,far,tone) {
        const a = corner(left+.008,near+.008), b = corner(left+.008,far-.008)
        const c = corner(right-.008,far-.008), d = corner(right-.008,near+.008)
        tri(a,b,c,tone)
        tri(a,c,d,tone)
      }
      // Running bond with half closures and turned edge courses.
      for (let row=0; row<12; row++) {
        const edge = row === 0 || row === 11
        const pitch = edge ? .45 : .9
        const start = -5.4, end = 18
        const near = (row-6)*.6
        for (let k=0; k<(edge ? 52 : 26 + row%2); k++) {
          const a = start + k*pitch - (edge ? 0 : row%2*.45)
          const tone = edge ? '#98958e' : tones[(k*7 + row*3 + Math.floor(k*row/4))%tones.length]
          slab(Math.max(start,a), Math.min(end,a+pitch), near, near+.6, tone)
        }
      }
    }
  })
}

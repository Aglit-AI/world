// Marl sculpture trail, Schlanke Büste. OSM contributors, way 23517450
// (segregated=yes, designated foot and bicycle). OpenFreeMap 20261227.
// Tier 3 estimate: flush jointed separator. No inferred lane direction.
import {preserved} from '../handmade.js'
import {laneHeight} from '../roadContact.js'

const id = 'marl-slender-path'
function eligible(s) {
  const r = s.road
  return r?.kind === 'path' && r.roadClass === 'path' && s[4] === 2.3 &&
    !s.deck && !s.crossing && !r.bridge && !r.tunnel && !r.layer &&
    !r.noCycles && !r.bikeDivider && r.surface !== 'unpaved' &&
    ![s,r].some(v => preserved(v) || v.authored || v.detailTier === 2 ||
      v.coverageTier === 2 || v.claimed || v.owner || v.draw)
}

export function apply(data,frame,key,i,j) {
  if (i !== 8514 || j !== 5436) return
  // Final straight from the bend to the tile boundary, in tile units.
  const scale = frame.span/4096
  const ax = (i-frame.ox)*frame.span + 3652*scale
  const az = (j-frame.oz)*frame.span + 3968*scale
  const length = Math.hypot(151,192)
  const u = 151/length, v = 192/length
  const groups = new Map()
  for (const cell of data.cells.values()) {
    if (cell.sites.some(site => site.id === id)) return
    for (const s of cell.roads) {
      if (!eligible(s)) continue
      const [x,z,dx,dz] = s
      const along = (x-ax)*u + (z-az)*v
      if (along < 0 || along > 128*scale/v ||
          Math.abs((x-ax)*v-(z-az)*u) > .01 || Math.abs(dx*v-dz*u) > .01) continue
      if (!groups.has(cell)) groups.set(cell,[])
      groups.get(cell).push(s)
    }
  }
  for (const [cell,segments] of groups) {
    const [x,z] = segments[0]
    cell.sites.push({id,kind:'monument',detailTier:3,x,z,draw(site,ground,{tri}) {
      for (const s of segments) {
        if (!eligible(s)) continue
        const [a,b,dx,dz] = s
        const span = Math.hypot(dx,dz)
        const start = (s.start ?? 0)-.5, end = (s.end ?? 1)-.5
        const count = Math.ceil((end-start)*span/.6)
        function point(t,offset) {
          const px = a+dx*t-dz/span*offset, pz = b+dz*t+dx/span*offset
          return [px,laneHeight(s,null,ground,px,pz)+.006,pz]
        }
        for (let k=0;k<count;k++) {
          const lo = start+(end-start)*k/count+.006/span
          const hi = start+(end-start)*(k+1)/count-.006/span
          if (hi <= lo) continue
          const p = point(lo,-.08), q = point(lo,.08)
          const r = point(hi,.08), t = point(hi,-.08)
          tri(p,q,r,'#696a66')
          tri(p,r,t,'#696a66')
        }
      }
    }})
  }
}

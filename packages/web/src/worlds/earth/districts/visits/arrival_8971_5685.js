// Šoltésovej 16, Bratislava. OSM way 75222316 and arts centre node 7815229373.
// OpenFreeMap z14 (2026-12-27), OpenStreetMap contributors, ODbL.
// arteatelier.sk/contact and /cez-okno document the street exhibition window.
import {preserved} from '../handmade.js'

const id = 'arte-atelier-75222316'
const outline = [[1175,180],[1160,163],[1208,134],[1244,176],[1221,197],
  [1213,186],[1215,185],[1202,169],[1196,172],[1197,175],[1190,179],
  [1191,181],[1182,187],[1177,179]]

function stock(h) {
  return !preserved(h) && !h.authored && !h.edited && !h.model && !h.draw &&
    !h.campusArt && !h.claimed && !h.profile && !h.lift && !h.part && !h.tiered &&
    !h.stepped && !h.design && !h.styleInfo && !h.heritage && !h.measured &&
    !h.metadata?.historic && !h.metadata?.roofShape && !h.roofEvidence &&
    !h.shape && !h.roofHeight && !h.pitchedRoof && !h.reviewedShell &&
    !h.listing && !h.tenants?.length && !h.outlets?.length && !h.plan &&
    !h.residence && !h.hidden && !h.interior && !h.entry && !h.mappedEntry &&
    !h.openings?.length && !h.doors?.length && !h.doorType &&
    (h.detailTier == null || h.detailTier === 4) && h.rim?.length === 1 &&
    h.rim[0].length === outline.length && h.height === 10
}

export function apply(data,frame,key,i,j) {
  if (i !== 8971 || j !== 5685) return
  const lat = 48.1508519, lon = 17.1230346
  const [x,z] = frame.position(lat,lon)
  const [east,south] = frame.position(lat-.001,lon+.001)
  const sx = (east-x)*360000/67108864
  const sz = (south-z)*360000*Math.cos(lat*Math.PI/180)/67108864
  const matches = ([a,b],[u,v]) =>
    Math.hypot(a-x-(u-1181)*sx,b-z-(v-161)*sz) < .32
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!stock(h) || (h.name && h.name !== 'Arte Atelier') ||
        (h.kind && h.kind !== 'arts_centre') || cell.sites.some(s=>s.id===id)) continue
    const ring = h.rim[0]
    if (!outline.every(p=>ring.some(q=>matches(q,p))) ||
        data.authoredSpans?.some(s=>s.matchesSpan?.(h))) continue
    const a = ring.find(q=>matches(q,outline[2]))
    const b = ring.find(q=>matches(q,outline[3]))
    const dx = b[0]-a[0], dz = b[1]-a[1], length = Math.hypot(dx,dz)
    const midX = (a[0]+b[0])/2, midZ = (a[1]+b[1])/2
    // Use the streetfront renderer for glazing, fascia and the terrain-tested
    // entrance. Never turn the arts centre POI into a surveyed door position.
    h.kind = 'arts_centre'
    h.name = 'Arte Atelier'
    cell.sites.push({kind:'monument',id,x:midX,z:midZ,detailTier:3,
      draw(site,ground,{box}) {
        if (!stock(h) || h.rim[0] !== ring || h.kind !== 'arts_centre' ||
            h.name !== 'Arte Atelier' || !(h.size > 0 && h.size < 650)) return
        const datum = h.anchor || h
        let grade = ground(datum.x,datum.z)
        for (const [u,v] of datum.supportPoints || []) grade=Math.max(grade,ground(u,v))
        // Match the stock roof allowance. Stop short of both party lines.
        const eave = grade+h.height-Math.min(3,h.height*.23,Math.sqrt(h.size)*.16)
        if (!Number.isFinite(eave)) return
        const yaw = -Math.atan2(dz,dx)
        function edge(drop,offset,height,depth,tint) {
          box(midX+dz/length*offset,eave-drop,midZ-dx/length*offset,
            length-.12,height,depth,yaw,tint)
        }
        edge(.14,.036,.22,.10,'#e1d8c6')
        edge(.045,.095,.065,.22,'#676962')
        edge(.245,.07,.045,.16,'#a99981')
      }
    })
    return
  }
}

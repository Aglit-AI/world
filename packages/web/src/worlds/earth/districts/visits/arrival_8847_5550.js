// Museum Kampa, north range. OSM contributors, OpenFreeMap 20261227.
// T3 inferred lime-render eaves and folded metal gutter, not surveyed profiles.
import {available, facade} from './mosqueMasonry.js'

function eaves(b, kit) {
  const {l, base, top} = kit
  const h = top - base
  if (!(h > 3 && l > 4)) return false
  const {band} = facade(kit)
  const mid = l / 2
  band(mid,h-.41,l,.09,'#c6b8a1',.045,.10)
  band(mid,h-.26,l,.21,'#f0e7d3',.075,.17)
  band(mid,h-.14,l,.07,'#b6a890',.12,.25)
  band(mid,h-.07,l,.09,'#fff5df',.155,.32)
  band(mid,h-.06,l,.12,'#64655e',.35,.12)
  band(mid,h-.012,l,.026,'#999a8e',.417,.03)
  const bays = Math.ceil(l / 1.6)
  for (let k=0; k<bays; k++) {
    const a = (k+.5)*l/bays
    band(a,h-.175,.047,.045,'#56574f',.29,.27)
    band(a,h-.10,.047,.16,'#71736b',.416,.025)
  }
  // Keep the renderer responsible for the wall, openings and glazing.
  return false
}

export function apply(data, frame, key, i, j) {
  if (i!==8847 || j!==5550) return
  const hosts = new Map()
  for (const cell of data.cells.values()) for (const b of cell.houses) {
    const ring = b.rim?.[0]
    if (!ring || b.rim.length!==1 || ![5,16].includes(ring.length)) continue
    const at = (u,v) => ring.some(([x,z]) => Math.hypot(
      (frame.ox-i+x/frame.span)*4096-u,
      (frame.oz-j+z/frame.span)*4096-v
    ) < .2)
    if (at(3020,2420) && at(3086,2421) && at(3087,2422) &&
        (ring.length===5 ? at(3014,2442) && at(3087,2443) : at(3010,2453) && at(3124,2434)))
      hosts.set(b,ring.length)
  }
  // Prefer the lower mapped wing when parts survive tile assembly.
  const wings = [...hosts.keys()].filter(b => hosts.get(b)===5)
  const candidates = wings.length ? wings : [...hosts.keys()]
  if (candidates.length!==1) return
  const [b] = candidates
  if (!available(b) || b.campus || b.interior || b.openings || b.glass ||
      b.fittings || b.entryId || b.draw || b.measured || b.lift ||
      b.detailTier<=2 || b.coverageTier<=2 || b.roofEvidence || b.roofPhoto) return
  b.campusArt = {streetEdges:new Set(), drawElevation:eaves}
  b.protected = b.authored = true
}

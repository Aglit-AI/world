// Izmir, Tree of the Republic. OpenFreeMap 20261227, OSM contributors.
// T3 inferred stucco, shade hoods and ceramic cornices on existing shells only.
import { available, facade } from './mosqueMasonry.js'

const finishes = [
  ['#eadcc4','#387575'], ['#e9c8ae','#924f39'],
  ['#f1e9d8','#476278'], ['#dbd6c6','#697b60']
]

function cornice(kit, accent, near) {
  const { l, wall, base } = kit
  const h = wall - base
  if (l < 1 || h < 1) return
  const { band } = facade(kit)
  band(l/2,h-.15,l,.24,'#fff1d9',.08,.20)
  band(l/2,h-.37,l,.11,accent,.055,.12)
  if (!near || l < 3 || h < 4) return
  const bays = Math.min(10,Math.floor(l/3))
  const pitch = l/bays
  for (let i=0;i<bays;i++) {
    const mid = (i+.5)*pitch
    band(mid,3.26,pitch-.28,.10,'#f6e7cf',.32,.68)
    band(mid,3.16,pitch-.28,.18,accent,.64,.06)
    if (h > 5.4) band(mid,h-.59,.28,.27,accent,.09,.16)
  }
}

export function apply(data,frame,key,i,j) {
  if (i !== 9427 || j !== 6294) return
  const [x,z] = frame.position(38.43582761,27.13926631)
  for (const cell of data.cells.values()) for (const b of cell.houses) {
    if (!available(b) || b.campus || b.interior || b.openings || b.glass ||
        b.fittings || b.doors || b.plan || b.art) continue
    const east = b.x-x, south = b.z-z
    const d = Math.hypot(east,south)
    if (!(d <= 420 && east > -263 && b.size >= 18 && b.height >= 3)) continue
    const [colour,accent] = finishes[Math.abs(Math.floor(east/13)+3*Math.floor(south/17)) % finishes.length]
    Object.assign(b,{authored:true,protected:true,unknown:false,colour,
      campusArt:{wall:(_,kit)=>cornice(kit,accent,d <= 240)}})
  }
}

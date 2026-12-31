// National Mall, OpenFreeMap z14/4686/6268, OSM contributors.
// T3 inferred masonry. Metres east/south of the Mall arrival, measured
// from ring bounds. Retain original roofs, contacts and terrain.
// Centre east, south, tolerance, palette. Exclude the Lodge, Hirshhorn
// and Gallery visits, adjacent tile fragments and uncertain monuments.
import {available, facade} from './mosqueMasonry.js'

const sites = [
  [-58,128,5,1], [-69,146,4,1], [-38,120,4,1], [-34,157,4,1],
  [97,-141,6,0], [37,241,9,0], [95,235,16,0], [94,316,16,2],
  [331,162,25,0], [338,302,20,0], [95,427,15,0], [91,559,12,0],
  [641,168,6,1], [722,168,6,1], [810,143,5,2],
  [767,100,4,2], [854,100,4,2], [767,187,4,2], [854,188,4,2],
  [1213,148,16,3], [1496,143,12,0], [1479,535,12,2]
]
const finishes = [
  ['#d6cbb5','#eee5d2','#988d79'],
  ['#cba881','#ecd2ad','#836347'],
  ['#a76954','#d9b99d','#72483e'],
  ['#c9bda8','#eee9dc','#756e64']
]

function masonry(style) {
  const [,trim,shadow] = finishes[style]
  return kit => {
    const {l,wall,base} = kit
    const h = wall-base
    if (!(l>1 && h>2)) return
    const {band} = facade(kit)
    const course = (y,d,c,out) => band(l/2,y,l,d,c,out,.11)
    course(h-.63,.14,shadow,.08)
    course(h-.4,.26,trim,.16)
    course(h-.1,.15,trim,.24)
    if (l<4 || h<5) return
    // Keep the entire pedestrian level clear.
    const bays = Math.min(32,Math.max(1,Math.round(l/[5,4,3.6,12][style])))
    const stride = l/bays
    for (let n=0;n<bays;n++) {
      const a = stride*(n+.5)
      if (style===3) {
        band(a,h-.97,stride*.91,.34,shadow,.09)
        band(a,h-1.2,stride*.91,.09,trim,.16)
      } else if (style===2) {
        for (const dx of [-.31,0,.31]) band(a+dx,h-1.27,.16,.91,shadow,.08)
        band(a,h-1.8,1.16,.13,trim,.15)
      } else {
        const length = Math.min(h-4,style===1?1.2:8)
        band(a,h-.76-length/2,.42,length,trim,.09)
        band(a,h-.86,.72,.19,trim,.18)
        band(a,h-.72-length,.6,.16,shadow,.12)
      }
    }
  }
}
const walls = finishes.map((_,i)=>masonry(i))

export function apply(data,frame,key,i,j) {
  if (i!==4686 || j!==6268) return
  const [x,z] = frame.position(38.88947412,-77.03383)
  for (const cell of data.cells.values()) for (const b of cell.houses) {
    if (!available(b) || b.campus || b.interior || b.openings || b.glass || b.fittings) continue
    const site = sites.find(([e,s,r])=>Math.hypot(b.x-x-e,b.z-z-s)<=r)
    if (!site) continue
    const style = site[3]
    Object.assign(b,{authored:true,protected:true,unknown:false,
      colour:finishes[style][0],campusArt:{wall:walls[style]}})
  }
}

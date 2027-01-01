import {preserved} from '../handmade.js'

// Perth, T3. Inferred exterior finishes on existing Overture footprints only.
// Park precinct, city streets, then Elizabeth Quay. First two pins have visits.
const pins = [
  [-31.9602633,115.8433541], [-31.9550135,115.8612313],
  [-31.9608004,115.8445099], [-31.9605981,115.8438151],
  [-31.9606555,115.8430572], [-31.9569379,115.8438529],
  [-31.9611371,115.841715], [-31.9583926,115.8438687],
  [-31.9550902,115.844554], [-31.953111,115.8511407],
  [-31.9527221,115.8542472], [-31.9559409,115.8597615],
  [-31.9558358,115.8607122], [-31.9570485,115.859236],
  [-31.9562453,115.8605296], [-31.9543088,115.8593312],
  [-31.9589437,115.8567299], [-31.9589705,115.855216],
  [-31.957701,115.857038]
]
const park = ['#cfb895','#57665d','#efe0bc']
const quay = ['#ded8c9','#426572','#fcf6e4']
const brick = ['#b67b61','#704c41','#ecd5af']
const stone = ['#dbc7a6','#837162','#fff0d2']
const tower = ['#aabdc1','#465966','#dce5e6']

function cornice(palette) {
  const [,shadow,cap] = palette
  return {
    streetEdges:new Set(),
    drawElevation(h,{i,x,z,u,v,l,base,top,box}) {
      if (h.shared?.has(i) || !(l>3 && top-base>4)) return false
      const yaw = -Math.atan2(v-z,u-x)
      function strip(drop,height,depth,colour,t=.5,width=l-.16) {
        box(x+(u-x)*t,top-drop,z+(v-z)*t,width,height,depth,yaw,colour)
      }
      strip(.13,.19,.38,cap)
      strip(.28,.10,.30,shadow)
      if (palette===tower || palette===quay) {
        strip(.52,.09,.33,cap)
        if (palette===tower) strip(.72,.10,.28,shadow)
      } else if (palette===park) {
        strip(.41,.14,.46,shadow)
      } else {
        const bays = Math.min(16,Math.floor(l/1.6))
        for (let n=0;n<bays;n++) strip(.46,.26,.32,cap,(n+.5)/bays,.21)
      }
      // Leave the wall, openings and glazing to the regular renderer.
      return false
    }
  }
}

export function apply(data,frame,key,i,j) {
  if (i!==13464 || j!==9728) return
  const points = pins.map(([lat,lon])=>frame.position(lat,lon))
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!h.id?.startsWith?.('overture-') || preserved(h) || h.authored ||
        h.campusArt || h.model || h.profile || h.part || h.lift || h.tiered ||
        h.edited || h.heritage || h.residence || h.measured || h.reviewedShell ||
        h.draw || h.entryId || h.interior || h.doors?.length || h.outlets?.length ||
        h.colour || h.tile || h.glass || h.nearCoat || h.nearTile || h.styleInfo ||
        h.rim?.length!==1 || !(h.height>4)) continue
    const distances = points.map(([x,z])=>Math.hypot(h.x-x,h.z-z))
    const d = Math.min(...distances)
    if (!(d<260) || distances[0]<38 || distances[1]<28) continue
    const n = distances.indexOf(d)
    const palette = h.height>33 ? tower : n===0 || (n>=2 && n<=8) ? park :
      n>=16 ? quay : h.height<15 ? brick : stone
    h.colour = palette[0]
    h.tile = palette[1]
    h.campusArt = cornice(palette)
  }
}

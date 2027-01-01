import {preserved} from '../handmade.js'

// Sydney Cove. T3 inference from Overture 2026-12-16 footprints and heights.
// No landmark reconstruction. Keep the harbour performance complex untouched.
const arrivals = [
  [-33.867066,151.2067974],
  [-33.8601973,151.2075806],
  [-33.8601973,151.2073499],
  [-33.8588532,151.2088652],
  [-33.8643014,151.2087697],
  [-33.863816,151.211728],
  [-33.8679257,151.2119561],
  [-33.8605582,151.2130182],
  [-33.85798089,151.21460755]
]
const finishes = [
  ['#bd876c','#785448','#eed5ae'], // Rocks brick and stone dressings
  ['#d4b693','#667071','#f4e4cb'],
  ['#cabca6','#777974','#ece2cc'], // city masonry
  ['#97adb2','#526673','#d7dfe0'], // tower crown
  ['#e0d8c7','#697f85','#fff1db']  // quay
]

function trim(index) {
  // Empty edge set leaves the normal wall, doors and glazing pass active.
  return {
    streetEdges:new Set(),
    drawElevation(h,{i,x,z,u,v,l,base,top,box}) {
      if (!(l>4 && top-base>5) || h.shared?.has(i)) return false
      const yaw=-Math.atan2(v-z,u-x)
      const [,shade,cap]=finishes[index]
      const band=(drop,height,depth,paint,t=.5,width=l-.12)=>
        box(x+(u-x)*t,top-drop,z+(v-z)*t,width,height,depth,yaw,paint)
      band(.16,.18,.38,cap)
      band(.33,.09,.29,shade)
      if(index<2 && l<38) {
        const bays=Math.min(12,Math.floor(l/1.65))
        for(let k=0;k<bays;k++)band(.52,.28,.32,cap,(k+.5)/bays,.22)
      } else if(index===3) {
        band(.64,.14,.34,cap)
        band(.88,.08,.26,shade)
      } else band(.55,.12,.31,cap)
      return false
    }
  }
}

export function apply(data,frame,key,i,j) {
  if(i!==15073 || j!==9831)return
  const pins=arrivals.map(([lat,lon])=>frame.position(lat,lon))
  for(const cell of data.cells.values())for(const h of cell.houses) {
    if(!h.id?.startsWith?.('overture-') || preserved(h) || h.authored ||
       h.campusArt || h.model || h.profile || h.part || h.lift || h.tiered ||
       h.edited || h.heritage || h.residence || h.measured || h.reviewedShell ||
       h.draw || h.entryId || h.interior || h.doors?.length || h.outlets?.length ||
       h.colour || h.tile || h.glass || h.nearCoat || h.nearTile || h.styleInfo ||
       h.rim?.length!==1 || !(h.height>5))continue
    const distances=pins.map(([x,z])=>Math.hypot(h.x-x,h.z-z))
    const d=Math.min(...distances), n=distances.indexOf(d)
    if(!(d<240) || distances[8]<115)continue
    const index=h.height>32?3:n>=7?4:n>=1&&n<=3&&h.height<19?
      Math.abs(Math.floor(h.x/17))%2:2
    const [colour,tile]=finishes[index]
    Object.assign(h,{colour,tile,campusArt:trim(index)})
  }
}

// JPL, 34.19894511 -118.17534506. Local OpenFreeMap building layer.
// T3 inferred shade rails, coping, supports and finishes. Keep the original
// wall renderer, glazing, contacts and roof. Building 186 has its own visit.
// First mapped corner, ring size, bay spacing, blade count and support finish.
import {preserved} from '../handmade.js'

const wings = [
  [3130,3913,10,4.2,4,'#ac7958'],
  [3249,3806,4,3.6,3,'#667c81'],
  [2963,3563,16,4.8,5,'#788789'],
  [3424,3739,10,5.2,2,'#957965'],
  [3226,3618,4,4.4,3,'#65797d'],
  [3048,3435,18,3.8,4,'#928c7e'],
  [3521,3732,16,5.6,3,'#9b735b'],
  [3482,3465,16,4.6,2,'#738589'],
  [3722,3678,14,5,3,'#80796b'],
  [3109,3126,22,4,4,'#727d80']
]

function crown(ring,cap,box,spacing,blades,finish){
  for(let k=0;k<ring.length;k++){
    const [x,z]=ring[k], [u,v]=ring[(k+1)%ring.length]
    const len=Math.hypot(u-x,v-z)
    if(len<1)continue
    const c=(u-x)/len,s=(v-z)/len,yaw=-Math.atan2(s,c)
    const beam=(t,out,y,w,h,d,color)=>
      box(x+c*t+s*out,cap+y,z+s*t-c*out,w,h,d,yaw,color)
    beam(len/2,0,.16,len,.32,.23,'#dfd9c9')
    beam(len/2,0,.34,len,.06,.29,finish)
    if(len<6)continue
    // The south and west faces carry deeper projecting sunshades.
    const count=c<-.5||s<-.5?blades:1
    const bays=Math.ceil((len-1)/spacing)
    for(let n=0;n<=bays;n++){
      const t=.5+n*(len-1)/bays
      beam(t,.13,-.37,.17,1.25,.24,finish)
      beam(t,.23+.09*count,-.78,.14,.14,.36+.18*count,finish)
    }
    for(let n=0;n<count;n++)
      beam(len/2,.33+.18*n,-.63,len-.65,.16,.1,'#ede7d7')
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2813||j!==6533)return
  const unit=frame.span/4096,x=(i-frame.ox)*frame.span,z=(j-frame.oz)*frame.span
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(preserved(h)||h.authored||h.campusArt||h.model||h.profile||h.part||
      h.lift||h.tiered||h.residence||h.edited||h.reviewedShell||h.interior||
      h.glass||h.fittings||h.openings||h.pitched||h.rim?.length!==1)continue
    const ring=h.rim[0]
    if(!ring.every(([u,v])=>u>=x&&v>=z&&u<x+frame.span&&v<z+frame.span))continue
    const match=wings.find(([a,b,size])=>size===ring.length&&
      ring.some(([u,v])=>Math.hypot(u-x-a*unit,v-z-b*unit)<1e-5))
    if(!match)continue
    const [,,,spacing,blades,finish]=match
    h.campusArt={streetEdges:new Set(),roof(building,cap,{box}){
      crown(ring,cap,box,spacing,blades,finish)
      return false
    }}
    h.authored=h.protected=true
  }
}

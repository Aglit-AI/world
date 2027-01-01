// University-Student Union, plaza side. OpenFreeMap 20261220_080001_pt,
// 14/2814/6541. T3 spacing inferred from the Cal State LA U-SU home
// photograph (calstatelausu.org, calstatela-hero.jpg).
import {preserved} from '../handmade.js'

const returnEdge=[[31,596],[55,623],[81,643],[80,670],[77,670],[77,689],[68,689]]
const silver='#d9d9d1',steel='#868b89',brick='#a35c46'

// Carry the open sun screen around the two angled faces. Leave the
// standard wall renderer in charge of windows and ground-level openings.
function shade(a,b,y,box){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
  const c=dx/length,s=dz/length,yaw=-Math.atan2(dz,dx)
  const part=(t,out,h,w,height,depth,color)=>
    box(a[0]+t*c+out*s,y+h,a[1]+t*s-out*c,w,height,depth,yaw,color)
  const bays=Math.max(2,Math.round(length/5)),pitch=(length-1.2)/bays
  for(let k=0;k<=bays;k++){
    const t=.6+k*pitch
    part(t,.14,-2.3,.56,5.6,.34,brick)
    part(t,.14,.54,.64,.08,.42,silver)
    for(const offset of [-.19,.19]){
      part(t+offset,.26,1.02,.08,.9,.1,steel)
      part(t+offset,.86,1.48,.09,.16,2.52,silver)
    }
  }
  for(const out of [.26,2.06])
    part(length/2,out,1.63,length-.72,.15,.1,silver)
  for(let k=0;k<12;k++)
    part(length/2,-.28+k*.2,1.75,length-.84,.1,.084,steel)
  part(length/2,.13,-1.38,length-.66,.28,.26,'#cbb399')
  part(length/2,.32,-1.19,length-.66,.11,.48,silver)
}

export function apply(data,frame,key,i,j){
  if(i!==2814||j!==6541)return
  const unit=frame.span/4096,x=(i-frame.ox)*frame.span,z=(j-frame.oz)*frame.span
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(preserved(h)||h.authored||h.campusArt||h.model||h.profile||h.part||
      h.lift||h.tiered||h.residence||h.edited||h.reviewedShell||h.interior||
      h.glass||h.fittings||h.openings||h.rim?.length!==1)continue
    const ring=h.rim[0]
    const start=ring.findIndex(([u,v])=>Math.hypot(u-x-31*unit,v-z-596*unit)<1e-5)
    if(start<0||!returnEdge.every(([u,v],k)=>{
      const [px,pz]=ring[(start+k)%ring.length]
      return Math.hypot(px-x-u*unit,pz-z-v*unit)<1e-5
    }))continue
    const at=k=>ring[(start+k)%ring.length]
    h.campusArt={streetEdges:new Set(),roof(building,cap,{box}){
      shade(at(0),at(1),cap,box)
      shade(at(1),at(2),cap,box)
      return false
    }}
    h.authored=h.protected=true
    return
  }
}

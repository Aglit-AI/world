// Pier 70. OpenStreetMap contributors via OpenFreeMap, z14 extent 4096.
// T3 industrial eaves inferred from the waterfront context. Keep shell,
// glazing, doors and roof surface intact. No inferred rooms or openings.
import {preserved} from '../handmade.js'

const corners=[[539,2595],[588,2591],[601,2746],[552,2750]]
const id='pier70-east-eaves'
function eligible(h){
  return h.height===24 && h.rim?.length===1 && h.rim[0].length===4 &&
    !preserved(h) && !(h.detailTier<3 || h.coverageTier<3 ||
      h.claimed || h.owner || h.reserved || h.authored || h.edited ||
      h.handmade || h.model || h.campusArt || h.reviewedShell || h.profile ||
      h.part || h.structureKind || h.stepped || h.tiered || h.pitched ||
      h.anchor || h.lift || h.supportPoints || h.hidden || h.plan || h.draw ||
      h.name || h.named || h.heritage || h.landmark || h.styleInfo?.spec ||
      h.fittings?.length || h.residence || h.mappedEntry || h.entryId ||
      h.doors?.length || h.metadata?.historic || h.metadata?.wikidata ||
      h.roofEvidence || h.roofPhoto)
}

function eave([x,z],[u,v],top,box){
  const length=Math.hypot(u-x,v-z), c=(u-x)/length, s=(v-z)/length
  const yaw=-Math.atan2(s,c)
  function member(a,drop,out,w,h,d,color){
    box(x+c*a+s*out,top-drop,z+s*a-c*out,w,h,d,yaw,color)
  }
  const bays=Math.round(length/5.8)
  member(length/2,.08,.18,length,.14,.42,'#879295')
  member(length/2,.19,.36,length,.09,.07,'#394c50')
  for(let k=0;k<=bays;k++){
    const a=.25+(length-.5)*k/bays
    member(a,.24,.13,.13,.29,.29,'#49575a')
    member(a,.4,.06,.18,.08,.16,'#805949')
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2622 || j!==6333)return
  const unit=frame.span/4096
  const ring=corners.map(([a,b])=>[(i-frame.ox)*frame.span+a*unit,(j-frame.oz)*frame.span+b*unit])
  function matches(h){
    if(!eligible(h))return false
    const r=h.rim[0]
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.001
    const start=r.findIndex(p=>near(p,ring[0]))
    return start>=0 && ring.every((p,n)=>near(p,r[(start+n)%4]))
  }
  let target
  for(const cell of data.cells.values()){
    if(cell.sites?.some(site=>site.id===id))return
    for(const h of cell.houses){
      if(!matches(h))continue
      if(target)return
      target={cell,h}
    }
  }
  if(!target?.cell.sites)return
  const {cell,h}=target
  cell.sites.push({id,kind:'monument',x:h.x,z:h.z,draw(site,ground,{box}){
    if(!matches(h) || !cell.houses.includes(h))return
    const top=ground(h.x,h.z)+h.height
    if(Number.isFinite(top))ring.forEach((p,n)=>eave(p,ring[(n+1)%4],top,box))
  }})
}

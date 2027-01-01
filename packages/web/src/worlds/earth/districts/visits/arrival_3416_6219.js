// East Alameda, Denver. North parapet only, Google Street View Aug 2024
// (4058 E Alameda panorama). Proportions inferred from the street view.
// OpenStreetMap contributors via OpenFreeMap and Overture Buildings,
// 38869648-7f72-4298-808f-89890119fae4. Local band method: Cirrus Denver.
// Keep tenant fitting and its doors on the ordinary district renderer.
import {preserved} from '../handmade.js'

const ring=[[187,3103],[239,3104],[239,3110],[245,3111],[245,3130],[239,3130],[239,3131],[187,3131]]
const id='alamedaNorthCoping'

function available(h){
  return h.height===4&&!preserved(h)&&!h.authored&&!h.campusArt&&!h.draw&&
    !h.model&&!h.profile&&!h.edited&&!h.reviewedShell&&!h.measured&&!h.heritage&&
    !h.lift&&!h.tiered&&!h.part&&!h.anchor&&!h.residence&&!h.entry&&!h.entryId&&
    !h.arrivalDoor&&!h.mappedEntry&&!h.doors?.length&&!h.roofEvidence&&!h.roofHeight&&
    !h.shape&&!h.tile&&!h.pitchedRoof&&!h.metadata?.roofShape&&!h.metadata?.roofMaterial
}

export function apply(data,frame,key,i,j){
  if(i!==3416||j!==6219)return
  const target=ring.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span])
  const matches=new Map()
  for(const cell of data.cells.values()){
    if(cell.sites.some(s=>s.type===id))return
    for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==ring.length)continue
      const r=h.rim[0],start=r.findIndex(([x,z])=>Math.hypot(x-target[0][0],z-target[0][1])<.08)
      if(start<0)continue
      if([1,-1].some(dir=>target.every(([x,z],k)=>{
        const [u,v]=r[(start+k*dir+r.length)%r.length]
        return Math.hypot(x-u,z-v)<.08
      })))matches.set(h,cell)
    }
  }
  if(matches.size!==1)return
  const [[h,cell]]=matches
  if(!available(h))return
  const [[x,z],[u,v]]=target,l=Math.hypot(u-x,v-z)
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  // Only the fallback pitch is inferred. The photographed fascia is level.
  h.pitched=false
  cell.sites.push({kind:'monument',type:id,x:h.x,z:h.z,draw(site,ground,{box}){
    if(!available(h))return
    let grade=ground(h.x,h.z)
    for(const [a,b] of h.supportPoints||[]){
      const y=ground(a,b)
      if(Number.isFinite(y))grade=Math.max(grade,y)
    }
    const top=grade+h.height
    function band(a,b,y,height,depth,paint){
      const s=(a+b)*l/2
      box(x+dx*s-dz*.11,top+y+height/2,z+dz*s+dx*.11,
        (b-a)*l,height,depth,yaw,paint)
    }
    const red='#ac2936',cap='#dbd8cd'
    // West corner blade, stepped reveal and two runs of capped stucco.
    function course(a,b,rise,paint){
      band(a,b,-.04,rise+.04,.26,paint)
      band(a,b,rise,.036,.30,'#766d65')
      band(a,b,rise+.036,.084,.35,cap)
    }
    course(0,.124,.95,red)
    course(.124,.472,.16,'#e3ddd4')
    course(.616,1,.16,'#e3ddd4')
    // The service bay has a shallow segmental crown and folded metal lip.
    for(let k=0;k<18;k++){
      const a=.472+k*.008,t=(k+.5)/9-1
      course(a,a+.008,.84+.20*(1-t*t),red)
    }
  }})
}

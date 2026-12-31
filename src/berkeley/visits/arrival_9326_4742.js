// Museokatu 8, Storyville gallery, views 1 and 6. OSM via OpenFreeMap.
// Itis fixture pattern. Keep existing doors, glass and thresholds clear.
import {preserved} from '../handmade.js'
const id='helsinki-museokatu-8'
const ring=[[2759,108],[2836,164],[2841,174],[2840,183],[2800,247],[2761,218],[2774,201],[2781,203],[2791,189],[2790,183],[2780,185],[2779,177],[2763,166],[2759,172],[2757,172],[2729,152]]
function occupied(h){
  return preserved(h)||h.authored||h.model||h.part||h.tiered||h.campusArt||h.profile||
    h.lift||h.residence||h.edited||h.reviewedShell||h.measured||h.heritage||h.entryId||
    h.anchor||h.hidden||h.detailTier===2||h.coverageTier===2
}
export function apply(data,frame,key,i,j){
  if(i!==9326||j!==4742)return
  const k=frame.span/4096,x0=(i-frame.ox)*frame.span,z0=(j-frame.oz)*frame.span
  let shell
  for(const c of data.cells.values()){
    if(c.sites.some(s=>s.id===id))return
    for(const h of c.houses){
      if(h.rim?.length!==1||h.rim[0].length!==ring.length)continue
      if(!ring.every(([x,z],n)=>Math.hypot(h.rim[0][n][0]-x0-x*k,h.rim[0][n][1]-z0-z*k)<.001))continue
      if(shell||occupied(h)||h.height!==19)return
      shell=h
    }
  }
  if(!shell)return
  const rim=shell.rim[0],[x,z]=rim[2],owner=data.cells.get(key(x,z))
  if(!owner)return
  owner.sites.push({id,x,z,kind:'monument',draw(site,ground,{box}){
    if(occupied(shell))return
    const levels=rim.slice(1,5).map(p=>ground(...p))
    if(!levels.every(Number.isFinite)||Math.max(...levels)-Math.min(...levels)>.85)return
    const y=Math.max(...levels)+3.7
    // Stepped stone stringcourse around the two chamfers and along Aurorankatu.
    for(const n of [1,2,3]){
      const [a,b]=rim[n],[u,v]=rim[n+1],length=Math.hypot(u-a,v-b)
      const dx=(u-a)/length,dz=(v-b)/length,yaw=-Math.atan2(dz,dx)
      // Carry the projecting lip through the exterior turns without a gap.
      function strip(h,t,d,c){
        const start=n===1?0:d*.22,end=n===3?0:d*.22
        box((a+u+dx*(end-start)+dz*d)/2,y+h,
          (b+v+dz*(end-start)-dx*d)/2,length+start+end,t,d,yaw,c)
      }
      strip(0,.24,.13,'#655549')
      strip(.16,.09,.26,'#a18b71')
      strip(-.15,.065,.19,'#443831')
    }
  }})
}
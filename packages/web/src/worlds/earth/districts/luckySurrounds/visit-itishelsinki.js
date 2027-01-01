// Itäkeskus playground, northwest edge. Tier 3 estimate from the
// Helsinki form.json bay fronts and the packed 19 m OSM slab.
import {preserved} from '../handmade.js'

const ring=[[1606,2713],[1575,2656],[1747,2561],[1779,2618]]
const id='itishelsinki-playground-bays'
function reserved(h){
  return preserved(h)||h.detailTier<3||h.coverageTier<3||h.authored||h.model||
    h.claimed||h.owner||h.reserved||h.handmade||h.edited||h.part||h.tiered||
    h.campusArt||h.profile||h.lift||h.residence||h.reviewedShell||h.measured||
    h.heritage||h.entryId||h.anchor||h.hidden||h.plan||h.draw||h.landmark||
    h.mappedEntry||h.fittings?.length||h.styleInfo?.spec||h.height!==19
}
export function apply(data,frame,i,j){
  if(i!==9333||j!==4738)return
  const k=frame.span/4096,ox=(i-frame.ox)*frame.span,oz=(j-frame.oz)*frame.span
  let shell,owner
  for(const cell of data.cells.values()){
    if(cell.sites?.some(site=>site.id===id))return
    for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==4)continue
      if(!ring.every(([u,v],n)=>Math.hypot(h.rim[0][n][0]-ox-u*k,h.rim[0][n][1]-oz-v*k)<.001))continue
      if(shell||reserved(h))return
      shell=h
      owner=cell
    }
  }
  if(!owner?.sites)return
  const [[x,z],,,[a,b]]=shell.rim[0]
  const length=Math.hypot(a-x,b-z),dx=(a-x)/length,dz=(b-z)/length
  const yaw=-Math.atan2(dz,dx)
  // Open-sided sun screens flank the central entrance. Only vertical
  // elements project beyond the shallow hood. Keep the walk unobstructed.
  owner.sites.push({id,x:shell.x,z:shell.z,kind:'monument',draw(site,ground,{box}){
    if(reserved(shell))return
    const base=ground(shell.x,shell.z)
    if(!Number.isFinite(base))return
    function panel(s,d,y,w,depth,height,colour){
      box(x+s*dx-d*dz,base+y,z+s*dz+d*dx,w,height,depth,yaw,colour)
    }
    for(const fraction of [.12,.31,.69,.88]){
      const mid=length*fraction
      const side=fraction<.5?-1:1
      panel(mid,.51,18.55,5.4,1.16,.26,'#e5e1d9')
      for(const sign of [-1,1]){
        panel(mid+sign*2.54,.46,11.41,.18,1.02,14.02,'#dedbd1')
      }
      // Deep louvres on the outer return leave the middle glazing open.
      for(let n=0;n<5;n++){
        panel(mid+side*(2.28-n*.225),.84,11.41,.085,.36,14.02,'#53656a')
      }
    }
  }})
}

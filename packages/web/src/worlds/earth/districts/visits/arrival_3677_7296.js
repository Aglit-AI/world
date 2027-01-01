// Perisur east approach. Local geography pack 9f9fc0f82fba3b72…, z14 3677/7296.
// T2 Overture e7f73ada-4c02-4402-bde1-ac032665a20d (Microsoft ML),
// OpenFreeMap / OSM footway and surface service aisles. The adjacent
// perisurmx visit owns Liverpool and the drop-off loop. T3 coping,
// fascia dimensions and path widths inferred. No verified door survey.
import {preserved} from '../handmade.js'

const outline=[[3536,1389],[3536,1370],[3546,1371],[3545,1389]]
const routes=[
  [1.15,[3531,1379],[3489,1378]],
  [2.4,[3531,1359],[3642,1367],[3646,1368],[3652,1375]],
  [2.1,[3547,1457],[3553,1361]],
  [2.1,[3583,1363],[3579,1439]],
  [2.1,[3603,1365],[3599,1441]],
  [2.1,[3573,1383],[3569,1446],[3561,1458]],
  [2.1,[3679,1340],[3545,1333],[3533,1325]]
]

// Return the recessed seam and folded cap around all four nonparallel
// edges, leaving the stock roof deck, collision and openings in place.
function roofDetail(ring,cap,box){
  ring.forEach(([x,z],k)=>{
    const [u,v]=ring[(k+1)%ring.length]
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
    function strip(out,y,depth,height,color){
      box((x+u)/2+out*dz/len,cap+y,(z+v)/2-out*dx/len,
        len+.04,height,depth,-Math.atan2(dz,dx),color)
    }
    strip(.035,-.09,.09,.16,'#484948')
    strip(0,.11,.22,.24,'#c6c1b4')
    strip(0,.255,.31,.05,'#817d74')
  })
  return false
}

export function apply(data,frame,key,i,j){
  if(i!==3677||j!==7296)return
  const scale=frame.span/4096
  const point=([x,z])=>[(i-frame.ox)*frame.span+x*scale,(j-frame.oz)*frame.span+z*scale]
  const expected=outline.map(point)
  let target
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(h.rim?.length!==1||r.length!==4)continue
    if(!expected.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.025)))continue
    if(target||preserved(h)||h.authored||h.protected||h.edited||h.reviewedShell||
      h.campusArt||h.model||h.profile||h.part||h.lift||h.tiered||h.residence||
      h.measured||h.heritage||h.hidden||h.interior||h.fittings||h.openings||
      h.glass||h.entry||h.entryId||h.mappedEntry||h.doors?.length||h.outlets?.length)return
    target=h
  }
  if(!target)return
  target.campusArt={streetEdges:new Set(),roof(building,cap,{box}){
    return roofDetail(expected,cap,box)
  }}
  target.authored=target.protected=true

  const segments=routes.flatMap(([width,...points])=>{
    const path=points.map(point)
    return path.slice(1).map(([u,v],k)=>{
      const [x,z]=path[k],dx=u-x,dz=v-z
      return {x,z,dx,dz,length2:dx*dx+dz*dz,r2:width*width}
    })
  })
  const previous=data.mask.paving
  const [cx,cz]=point([3584,1391])
  data.mask.paving=(x,z)=>!!previous?.(x,z)||(
    Math.abs(x-cx)<96*scale+3&&Math.abs(z-cz)<68*scale+3&&
    segments.some(s=>{
      const a=x-s.x,b=z-s.z
      const t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)/s.length2))
      return (a-t*s.dx)**2+(b-t*s.dz)**2<=s.r2
    }))
}

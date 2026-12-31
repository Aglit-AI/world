// Esplanade du Général de Gaulle. OpenFreeMap 20261227, OSM contributors,
// z14/8294/5634. T3 inferred metalwork on the two mapped curved fronts.
// Keep the original wall, glazing, sill and roof renderers.
import {preserved} from '../handmade.js'

const fronts=[
  {height:161, start:[401,763], next:[394,770], edges:10, pitch:3.7},
  {height:165, start:[7,1163], next:[4,1141], edges:9, pitch:3.9}
]

function trim(a,b,cap,box,front){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
  const c=dx/len,s=dz/len,yaw=-Math.atan2(dz,dx)
  function rail(t,y,out,w,h,d,colour){
    box(a[0]+t*c+out*s,cap+y,a[1]+t*s-out*c,w,h,d,yaw,colour)
  }
  const west=front.height===165
  const alloy=west?'#b2c3c8':'#d6dada'
  const shadow=west?'#354859':'#536675'
  // Follow the individual facets around the noses without spanning the arc.
  rail(len/2,-.62,.13,len,.84,.28,shadow)
  rail(len/2,-.09,.17,len,.18,.4,alloy)
  rail(len/2,-1.08,.18,len,.13,.32,alloy)
  const run=front.pitch*Math.floor((front.height-10)/front.pitch)
  const bays=Math.max(1,Math.round(len/(west?2.4:3.1)))
  for(let k=0;k<bays;k++){
    const t=(k+.5)*len/bays
    rail(t,-1.15-run/2,.14,.115,run,west ? .34:.22,alloy)
  }
  // Recessed transom lines on the southwest crescent, paired belts on
  // the rounded northeast return. End well above the pedestrian deck.
  const step=front.pitch*(west?1:4)
  for(let y=step;y<=run;y+=step){
    rail(len/2,-y,.075,len,west ? .14:.29,.16,shadow)
    if(!west)rail(len/2,-y+.19,.12,len,.095,.26,alloy)
  }
}

export function apply(data,frame,key,i,j){
  if(i!==8294||j!==5634)return
  const unit=frame.span/4096,x=(i-frame.ox)*frame.span,z=(j-frame.oz)*frame.span
  const matches=([u,v],[a,b])=>Math.hypot(u-x-a*unit,v-z-b*unit)<1e-5
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(preserved(h)||h.authored||h.edited||h.campusArt||h.campus||h.model||
       h.profile||h.reviewedShell||h.residence||h.part||h.lift||h.tiered||
       h.interior||h.openings||h.fittings||h.glass||h.styleInfo||h.rim?.length!==1)continue
    const front=fronts.find(f=>f.height===h.height)
    if(!front)continue
    const ring=h.rim[0],start=ring.findIndex(p=>matches(p,front.start))
    if(start<0||start+front.edges>=ring.length||!matches(ring[start+1],front.next))continue
    const points=ring.slice(start,start+front.edges+1)
    h.campusArt={streetEdges:new Set(),roof(building,cap,{box}){
      for(let k=1;k<points.length;k++)trim(points[k-1],points[k],cap,box,front)
      return false
    }}
    h.authored=h.protected=true
  }
}

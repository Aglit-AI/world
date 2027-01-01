// © OpenStreetMap contributors (ODbL), way 431330565. OpenFreeMap z14.
// Esri World Imagery 19/84092/202477–8, north up. Pale membrane, two
// rectangular service units. Heights and vent detail inferred. Keep the
// arrival module's four bays, door, grade and existing collision intact.
import {preserved} from '../handmade.js'

const id='channing-roof/431330565'
const outline=[[3660,1781],[3683,1777],[3684,1781],[3689,1780],
  [3696,1821],[3663,1826],[3657,1786],[3661,1785]]

function available(h){
  return !preserved(h)&&!h.authored&&!h.claimed&&!h.reserved&&!h.owner&&
    !h.lift&&!h.part&&!h.hidden&&!h.model&&!h.campusArt&&!h.draw&&
    !h.plan&&!h.residence&&!h.tiered&&!h.edited&&!h.roofHeight&&
    (!h.shape||h.shape==='flat')&&h.height>=4&&h.rim?.length===1
}

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const scale=frame.span/4096
  const points=outline.map(([u,v])=>[(i-frame.ox)*frame.span+u*scale,
    (j-frame.oz)*frame.span+v*scale])
  let host
  for(const cell of data.cells.values()){
    if(cell.sites.some(s=>s.id===id))return
    for(const h of cell.houses){
      if(!available(h))continue
      const ring=h.rim[0]
      if(ring.length!==8||!points.every(([x,z])=>
        ring.some(([a,b])=>Math.hypot(x-a,z-b)<.02)))continue
      if(host)return
      host=h
    }
  }
  if(!host)return
  const {x,z}=host
  const cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
  if(!cell)return
  Object.assign(host,{shape:'flat',pitched:false,tile:'#e1dccb',coverageTier:2})
  cell.sites.push({id,x,z,kind:'monument',draw(_,ground,{box}){
    if(!available(host))return
    const y=ground(x,z)+host.height
    for(let k=0;k<points.length;k++){
      const [a,b]=points[k],[u,v]=points[(k+1)%points.length]
      const length=Math.hypot(u-a,v-b),yaw=-Math.atan2(v-b,u-a)
      box((a+u)/2,y+.12,(b+v)/2,length,.26,.15,yaw,'#b5ac98')
      box((a+u)/2,y+.27,(b+v)/2,length+.04,.05,.2,yaw,'#f0ebdc')
    }
    const [a,b]=points[5],[u,v]=points[4]
    const yaw=-Math.atan2(v-b,u-a),c=Math.cos(yaw),s=Math.sin(yaw)
    // Fractions along the south edge and inland, in frontage widths.
    for(const [east,north] of [[.36,.63],[.61,.68]]){
      const w=Math.hypot(u-a,v-b)
      const X=a+w*(east*c-north*s),Z=b-w*(east*s+north*c)
      box(X,y+.09,Z,2.06,.2,2.42,yaw,'#77766c')
      box(X,y+.51,Z,1.82,.68,2.18,yaw,'#aaa99c')
      box(X,y+.88,Z,1.92,.08,2.27,yaw,'#d1cfc1')
      for(let n=-3;n<=3;n++)
        box(X+n*.19*c,y+.93,Z-n*.19*s,.095,.025,1.55,yaw,'#575b55')
    }
  }})
}

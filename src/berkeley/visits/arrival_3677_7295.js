// MUAC to Sala Nezahualcóyotl. OSM way 848187107, © OpenStreetMap
// contributors. OpenFreeMap 20261227, 14/3677/7295. Approach references
// in nezaccu_3677_7295. Inferred edge profiles, not a surveyed section.
import {handmade,preserved} from '../handmade.js'

export function apply(data,frame,key,i,j){
  if(i!==3677||j!==7295)return
  const unit=frame.span/4096
  const at=([x,z],u,v)=>Math.abs(x/unit+(frame.ox-i)*4096-u)<.1&&
    Math.abs(z/unit+(frame.oz-j)*4096-v)<.1
  for(const cell of data.cells.values())for(const seg of cell.roads){
    const route=seg[7]
    if(!route?.bridge||route.path.length!==2||seg[4]>=7||
       preserved(seg)||preserved(route)||preserved(seg.road??{}))continue
    const [a,b]=route.path
    if(!(at(a,4009,3469)&&at(b,4060,3471)||at(b,4009,3469)&&at(a,4060,3471)))continue
    const id='ccu-848187107-'+Math.round(seg[8]*100)
    if(cell.sites.some(s=>s.id===id))continue
    cell.sites.push({...handmade,id,kind:'monument',x:seg[0],z:seg[1],
      draw(site,ground,{tri}){edge(seg,ground,tri)}})
  }
}

// Read the fitted deck at mount time. Follow viaduct.js mitres and bank,
// leaving the walking strip, approach ramps and collision entirely intact.
function edge(seg,ground,tri){
  if(!seg.deck)return
  const {start:a,end:b,barrier}=seg.deck
  const [x,z,dx,dz,width]=seg,l=Math.hypot(dx,dz),side=width/2+.26
  function point(t,d,h){
    const start=d*a[1]<0?(a[4]??a[1]):a[1]
    const end=d*b[1]>0?(b[4]??b[1]):b[1]
    const u=t-.5+d*((1-t)*start*a[2]+t*end*b[2])/l
    const v=d*((1-t)*a[2]+t*b[2])/l
    const cx=x+dx*u,cz=z+dz*u,px=cx+dz*v,pz=cz-dx*v
    const bank=(1-t)*a[3]+t*b[3]
    const y=(1-t)*a[0]+t*b[0]+.082+(bank?bank*(ground(px,pz)-ground(cx,cz)):0)
    return [px,y+h,pz]
  }
  function beam(t0,t1,d,r,lo,hi,color){
    const corners=[]
    for(const t of [t0,t1])for(const [w,h] of [[-r,lo],[r,lo],[r,hi],[-r,hi]])
      corners.push(point(t,d+w,h))
    function face(i,j,k,m){
      tri(corners[i],corners[j],corners[k],color)
      tri(corners[i],corners[k],corners[m],color)
    }
    face(3,2,1,0)
    face(4,5,6,7)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      face(i,j,j+4,i+4)
    }
  }
  for(const sign of [-1,1]){
    const d=side*sign
    // Stepped concrete nosing, recessed drip line and panel joints.
    beam(.012,.988,d+sign*.038,.044,-.49,-.16,'#958575')
    beam(0,1,d,.098,-.112,.036,'#d2c2a9')
    if(!barrier)continue
    // Wrap the existing post and rail only where the deck has a barrier.
    beam(.5-.095/l,.5+.095/l,d,.091,.036,.15,'#58453d')
    beam(.5-.052/l,.5+.052/l,d,.052,.15,.91,'#8c392a')
    beam(0,1,d,.043,.42,.469,'#943928')
    beam(0,1,d,.056,.837,.953,'#ad4331')
  }
}

// Centro Cultural Gabriela Mistral, Santiago. Exterior only.
// OpenFreeMap 20261220_080001_pt z14/4977/9808, OSM contributors.
// GAM public plazas: https://gam.cl/es/somos/infraestructura/
// Steel screen and continuous roof, project reference:
// https://www.archdaily.com/81725/gabriela-mistral-cultural-center-cristian-fernandez-arquitectos-lateral-arquitectura-diseno
// Screen pitch is a visual approximation. The threshold follows the footway,
// not a surveyed door. Keep the existing shell, height and district physics.
import * as T from 'three'
import {preserved} from '../handmade.js'

const id='gam-santiago-roof'
function stock(h){
  return !preserved(h) && !h.authored && !h.campusArt && !h.edited &&
    !h.model && !h.profile && !h.part && !h.lift && !h.tiered && !h.draw &&
    !h.reviewedShell && !h.residence && !h.styleInfo?.spec && !h.interior &&
    !h.openings?.length && !h.tenants?.length && !h.entry && !h.measured
}
export function apply(data,frame,key,i,j){
  if(i!==4977 || j!==9808)return
  const [ox,oz]=frame.position(-33.4392288,-70.6404223)
  const [east,south]=frame.position(-33.4402288,-70.6394223)
  const sx=(east-ox)*360000/67108864
  const sz=(south-oz)*360000*Math.cos(33.4392288*Math.PI/180)/67108864
  const at=([x,z],u,v)=>Math.hypot((x-ox)/sx+310.853-u,(z-oz)/sz+1739.574-v)<.6
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!stock(h)||h.rim?.length!==1||h.mappedEntry||h.doorType||h.design||
       h.shape||h.roofHeight||h.glass||h.height!==5||h.name||
       data.authoredSpans?.some(s=>s.matchesSpan?.(h)))continue
    const ring=h.rim[0]
    const k=ring.findIndex((p,n)=>at(p,285,1792)&&at(ring[(n+1)%ring.length],455,1646))
    if(k<0||!ring.some(p=>at(p,350,1871))||cell.sites.some(s=>s.id===id))continue
    const [a,b]=ring[k],[c,d]=ring[(k+1)%ring.length]
    const dx=c-a,dz=d-b,len=Math.hypot(dx,dz)
    // Intersect the path (367,1715) -> (430,1790) with this edge.
    const t=(82*75+77*63)/(170*75+146*63)
    const x=a+dx*t,z=b+dz*t
    h.mappedEntry=[x,z]
    h.doorType='glass'
    h.shape='flat'
    h.pitched=false
    cell.sites.push({id,kind:'monument',detailTier:3,x,z,
      draw(site,ground,{parent}){
        if(!stock(h)||h.rim[0]!==ring||h.shape!=='flat')return
        const top=Number.isFinite(h.eave)?h.eave:ground(h.x,h.z)+h.height
        if(top-ground(x,z)<4.6)return
        // Positive local Z is inside. Leave the full lower wall to the
        // native window, door and collision builders.
        const bays=Math.round(len/3.2),pitch=len/bays
        const geo=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.79})
        const mesh=new T.InstancedMesh(geo,mat,3+5*bays)
        const matrix=new T.Matrix4(),color=new T.Color()
        let count=0
        function panel(u,y,w,width,height,depth,tint){
          matrix.makeScale(width,height,depth).setPosition(u,y,w)
          mesh.setMatrixAt(count,matrix)
          mesh.setColorAt(count++,color.set(tint))
        }
        panel(0,.04,-.52,len,.16,1.22,0x67372a)
        panel(0,-.09,-1.08,len,.11,.15,0xa45432)
        panel(0,-.68,-1.05,len,.07,.09,0x512e27)
        for(let n=0;n<bays;n++){
          const mid=(n+.5)*pitch-len/2
          panel(mid,-.2,-.51,.09,.24,1.04,0x472c26)
          for(let row=0;row<4;row++)
            panel(mid,-.22-row*.12,-1.04,pitch-.045,.075,.065,
              (n+row)%3===0?0x914227:0xad5737)
        }
        mesh.rotation.y=-Math.atan2(dz,dx)
        mesh.position.set((a+c)/2,top,(b+d)/2)
        mesh.receiveShadow=true
        geo.addEventListener('dispose',()=>{mesh.dispose();mat.dispose()})
        parent.add(mesh)
      }
    })
    return
  }
}

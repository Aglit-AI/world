// Brno House of Arts, Malinovske namesti. OFM 14/8948/5612, extent 4096.
// https://www.dum-umeni.cz/historie/t8314
// Wikimedia Commons: Dum umeni mesta Brna (3).jpg. Proportions estimated
// from the square view. Preserve the surveyed cross plan and any mapped door.
import * as T from 'three'
import {preserved} from '../handmade.js'

const id = 'brno-house-of-arts-portal'
function eligible(h) {
  return !preserved(h) && !h.authored && !h.edited && !h.reviewedShell &&
    !h.model && !h.campusArt && !h.residence && !h.profile && !h.part &&
    !h.lift && !h.tiered && !h.styleInfo?.spec && !h.interior &&
    !h.openings?.length && !h.tenants?.length && !h.outlets?.length &&
    !h.entryId && !h.draw && h.rim?.length === 1 && Math.abs(h.height-11)<.6
}

export function apply(data,frame,key,i,j) {
  if(i!==8948 || j!==5612) return
  const point = (u,v) => frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,
    (i+u/4096)*360/16384-180)
  const left=point(622,4072), right=point(661,4049)
  const back=point(604,3973), wing=point(669,4013)
  const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<.85
  const matches=[]
  for(const cell of data.cells.values()) for(const h of cell.houses) {
    if(!eligible(h) || data.authoredSpans?.some(s=>s.matchesSpan?.(h))) continue
    const ring=h.rim[0]
    if(!ring.some(p=>near(p,back)) || !ring.some(p=>near(p,wing))) continue
    const k=ring.findIndex(p=>near(p,left)), m=ring.findIndex(p=>near(p,right))
    if(k<0 || m<0) continue
    const edge=(k+1)%ring.length===m?k:(m+1)%ring.length===k?m:-1
    if(edge>=0) matches.push({cell,h,ring,k,m,edge})
  }
  if(matches.length!==1) return
  const {cell,h,ring,k,m,edge}=matches[0]
  if(cell.sites.some(s=>s.id===id) || h.shared?.has(edge)) return
  const [a,b]=ring[k], [c,d]=ring[m]
  const l=Math.hypot(c-a,d-b), nx=(b-d)/l, nz=(c-a)/l
  const x=(a+c)/2,z=(b+d)/2,yaw=Math.atan2(nx,nz)
  // Keep the stock wall cut, glazed leaves, door registration and terrain sill.
  if(!h.mappedEntry && h.front?.entrance==null && !h.doorType && !h.doors?.length){
    h.front={i:edge,a:x,c:z,l,nx,nz,yaw,entrance:l/2}
    h.doorType='glass'
  }
  h.shape ??= 'flat'
  h.colour ??= '#e5e1d4'
  cell.sites.push({id,x,z,kind:'monument',detailTier:3,draw(site,ground,{parent}){
    if(!eligible(h) || h.rim[0]!==ring) return
    const base=ground(x,z), top=Number.isFinite(h.eave)?h.eave-base:h.height
    if(top<8 || top>14) return
    const group=new T.Group()
    group.position.set(x,base,z)
    group.rotation.y=yaw
    const stone=new T.MeshStandardMaterial({color:0xe8e4d9})
    const metal=new T.MeshStandardMaterial({color:0x494741,metalness:.45,roughness:.48})
    const glass=new T.MeshPhysicalMaterial({color:0xb7d4de,transparent:true,opacity:.46,
      roughness:.16,depthWrite:false,side:T.DoubleSide})
    const cube=new T.BoxGeometry()
    function box(mat,u,y,v,w,h,d) {
      const mesh=new T.Mesh(cube,mat)
      mesh.position.set(u,y,v)
      mesh.scale.set(w,h,d)
      group.add(mesh)
    }
    // Recessed clerestory above the projecting central hall.
    const span=l*.72
    box(stone,0,top,-2.1,l+.12,.24,4.45)
    box(glass,0,top+.81,-2.2,span,1.4,3.6)
    for(const side of [-1,1]) for(let n=0;n<=10;n++)
      box(metal,span*(n/10-.5),top+.81,-2.2+side*1.81,.065,1.4,.08)
    box(metal,0,top+1.56,-2.2,span+.35,.14,3.92)
    box(metal,0,top+.14,-2.2,span+.15,.09,3.78)
    if(h.front?.i===edge && Math.abs(h.front.entrance-l/2)<.8){
      box(stone,0,3.66,1.12,l*.58,.24,2.56)
      box(metal,0,3.79,1.12,l*.59,.055,2.6)
      box(metal,0,4.73,.17,l*.36,.21,.38)
      for(const side of [-1,1]) box(metal,side*l*.18,4.22,.17,.18,1,.38)
      const dial=new T.Mesh(new T.TorusGeometry(1.08,.05,8,48),metal)
      dial.position.set(0,top*.65,.26)
      group.add(dial)
    }
    parent.add(group)
  }})
}

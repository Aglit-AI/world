// Sheikh Zayed Grand Mosque. OFM 20261227 14/10671/7045, OSM
// contributors, relation 1635169 and mapped roof parts. Courtyard view
// 24.4128346,54.4749905 facing 245°. Balcony elevations are approximate.
// https://szgmc.gov.ae/en/islamic-architecture/the-minarets
import {available,facade,finish,turn} from './mosqueMasonry.js'
const marble='#f1ede4',pale='#dedcd4',gold='#cd9f45',shadow='#827d79'

function arcade(b,kit){
  const {l}=kit
  if(l<5)return
  const {band,arch}=facade(kit)
  const count=Math.max(1,Math.round(l/6)),w=l/count
  for(let j=0;j<count;j++){
    const a=(j+.5)*w
    arch(a,0,w*.47,8.5,pale,.09)
    arch(a,0,w*.41,8.5,shadow,.17)
    for(const k of [-1,1]){
      const edge=a+k*w*.44
      band(edge,4,.38,8,marble,.23,.49)
      band(edge,8,.62,1,gold,.23,.59)
      band(edge,.4,.51,.8,pale,.22,.52)
    }
    for(const k of [-1,0,1])band(a+k*w/3,16.35,.63,.72,marble,0,.6)
  }
  band(l/2,14.8,l,.44,pale,.12,.36)
  band(l/2,15.25,l,.16,gold,.13,.35)
}

function dome(b,y,{tri}){
  const r=Math.sqrt(b.size/Math.PI),rise=1.25*r
  turn(tri,b.x,y,b.z,[[0,r,pale],[.08*r,r*1.04,marble],[.23*r,r*1.05,marble],
    [.48*r,r,marble],[.72*r,.87*r,marble],[.97*r,.62*r,marble],
    [1.13*r,.34*r,marble],[rise,.09*r,gold],[1.34*r,.12*r,gold],
    [1.43*r,.046*r,gold],[1.56*r,0]],r>10?32:14)
  return {clipped:true,contactBounds:{underside:y-.25,top:y+rise},
    height:(x,z)=>y+rise*Math.sqrt(Math.max(0,1-((x-b.x)**2+(z-b.z)**2)/(r*r)))}
}

function minaret(b,y,{tri}){
  const spin=(rows,n)=>turn(tri,b.x,y,b.z,rows,n,Math.PI/n-.216)
  spin([[0,6.4,marble],[22,6.4,pale],[23,6.9,marble],[24,6.9,marble],[24,4.6]],4)
  spin([[24,4.85,marble],[37,4.6,pale],[40,6.3,marble],[41,6.3,gold],
    [41.5,6.3,marble],[41.5,3.1]],8)
  spin([[41.5,3.2,marble],[55,2.9,pale],[57,4.6,marble],[58,4.6,gold],
    [58.4,4.6,marble],[58.4,2.2,marble],[65,2.1,pale],[67,3.2,marble],
    [68,3.2,gold],[68.4,3.2,marble],[69,1.5,gold],[71,2,gold],[73,.7,gold],
    [75,1,gold],[78,0]],16)
  return {clipped:true,contactBounds:{underside:y-.2,top:y+78},
    height:(x,z)=>y+([78,68,58,41.5,24][[1.5,2.3,3.2,4.8].filter(r=>Math.hypot(x-b.x,z-b.z)>r).length])}
}

export function apply(data,frame,key,i,j){
  if(i!==10671||j!==7045)return
  const [x,z]=frame.position(24.4128,54.475)
  const parts=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(Math.abs(h.x-x)<135&&Math.abs(h.z-z)<160)parts.push(h)
  const hall=parts.find(h=>h.height===33&&h.rim.length===2&&h.size>30000&&h.size<45000)
  if(!hall||!available(hall))return
  const anchor={x:hall.x,z:hall.z}
  // Keep the courtyard hole and every existing mapped footprint. The
  // round parts were all extruded from street level in the source tile.
  Object.assign(hall,{anchor,height:16,tiered:true})
  finish(hall,marble,pale,arcade)
  const corners=[[-50,-27.5],[64.7,-53],[-16.9,127.6],[98.1,103.3]]
  for(const h of parts){
    if(!available(h)||![43,50,65,85].includes(h.height)||h.size<60||h.size>1200)continue
    const tower=corners.some(([a,b])=>Math.hypot(h.x-x-a,h.z-z-b)<2)
    const height=tower?29:h.height===43?18:h.height===50?24:h.height===65?36:55
    Object.assign(h,{anchor,lift:16,height,tiered:true})
    finish(h,marble,pale,(b,kit)=>{
      if(kit.l>1)facade(kit).band(kit.l/2,kit.wall-kit.base-.5,kit.l,.42,pale)
    },tower?minaret:dome)
  }
}

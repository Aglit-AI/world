// Te Papa, Cable Street drop-off arc. OpenStreetMap contributors, 2026-12-30.
// Nodes 9497645637–9497645654 in ID order (not curb order). Retain each
// individual gap. Post section, finish and height are estimates.
import {round} from '../../../../mechanics/climb/solids.js'

const posts=[
  [-41.2905846,174.7808015],[-41.2905896,174.7808252],
  [-41.2905953,174.7808465],[-41.2906019,174.7808691],
  [-41.2906097,174.7808903],[-41.2906166,174.7809114],
  [-41.2906268,174.7809351],[-41.2906367,174.7809563],
  [-41.2906467,174.7809754],[-41.2906556,174.7809963],
  [-41.2906674,174.7810164],[-41.2906787,174.7810327],
  [-41.2906908,174.7810507],[-41.2907034,174.7810673],
  [-41.2907321,174.7810992],[-41.2907155,174.7810816],
  [-41.2907472,174.7811161],[-41.2907626,174.7811299]
]

const height=.9, radius=.092
const section=[
  [-.06,radius,'#475054'],[.065,radius,'#828b8b'],
  [.09,.075,'#a4acac'],[.79,.075,'#535d61'],
  [.815,.075,'#abb4b4'],[.875,.075,'#c8cecc'],[height,.056]
]

function draw({x,z},ground,{quad,tri},store,offset){
  const y=ground(x,z)
  if(!Number.isFinite(y))return
  const cap=[x,y+height,z]
  const ring=a=>section.map(([h,r])=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)])
  let prev=ring(0)
  for(let i=1;i<=10;i++){
    const next=ring(i*Math.PI/5)
    for(let k=0;k<section.length-1;k++)
      quad(prev[k],prev[k+1],next[k+1],next[k],section[k][2])
    tri(cap,next.at(-1),prev.at(-1),'#bbc3c1')
    prev=next
  }
  if(store&&offset)store.add(round(x+offset.x,z+offset.z,radius,
    y+offset.y-.06,y+offset.y+height,'post',{material:'metal'}))
}

export function apply(data,frame,key,i,j){
  if(i!==16146||j!==10258)return
  for(const [lat,lon] of posts){
    const [x,z]=frame.position(lat,lon)
    const cell=data.cells.get(key(x,z))
    if(!cell||cell.sites.some(p=>Math.hypot(p.x-x,p.z-z)<.6))continue
    cell.sites.push({kind:'monument',type:'bollard',x,z,draw})
  }
}

// Teeth, 2323 Mission Street. OSM contributors via OpenFreeMap, 4096 grid.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2620/6333.pbf
// Building 258219420 (southwest 2345,2569), address and POI 2601521092.
// https://www.teethbarsf.com/ and Restaurantji's visitor photographs:
// https://cdn.localdatacdn.com/ca/san-francisco/5628571/original/1u6v0eM0r8.jpg
// https://cdn.localdatacdn.com/ca/san-francisco/5628571/original/Ih5xjdsB7R.jpg
// https://cdn3.localdatacdn.com/ca/san-francisco/5628571/original/8nHptPy4pZ.jpg
// https://cdn3.localdatacdn.com/ca/san-francisco/5628571/original/jHh7WEdvCu.jpg
// Red window surrounds, dark grille, service ledge and bulb-edged blade.
// Elevation, door offset, blade placement and paving are estimates.
import {surface} from './campusMasonry.js'
import {winding} from './shops.js'

const id='sf26-04-teeth-2323'
const corners=[[37.75982034,-122.41906106],[37.75990516,-122.41906643],
  [37.75991365,-122.41889477],[37.75982883,-122.41888404]]

export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const points=corners.map(q=>frame.position(...q))
  const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.72
  let match
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.model||h.part||h.lift||h.authored||h.campusArt||h.residence||h.rim?.length!==1)continue
    const r=h.rim[0]
    if(r.length!==4||!points.every(q=>r.some(p=>near(q,p))))continue
    const reverse=winding(r)<0
    for(let edge=0;edge<4;edge++){
      const u=r[(edge+Number(reverse))%4],v=r[(edge+Number(!reverse))%4]
      if(!near(u,points[0])||!near(v,points[1]))continue
      if(match)return
      match={h,edge,u,v,reverse}
    }
  }
  if(!match)return
  const {h,edge,u,v,reverse}=match
  // Along the west wall from south to north, door to the viewer's left.
  const anchor={x:u[0]+.81*(v[0]-u[0]),z:u[1]+.81*(v[1]-u[1])}
  Object.assign(h,{name:'Teeth',entryEdge:edge,anchor,height:5.45,levels:1,
    unknown:false,shape:'flat',pitched:false,tiered:true,colour:'#90382d',tile:'#514841',
    campusArt:{id,entryId:id,edgeHall:true,reverse,wall:front,streetEdges:new Set([edge]),
      approach:10,pitch:-.18}})
}

function front(b,k){
  if(k.courtyard)return
  let {x,z,u,v,l,base}=k
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l
  const {band,p}=surface(x,z,dx,dz,k)
  const put=(s,y,d,w,h,t,c)=>band(s,base+y,d,w,h,t,c)
  const red='#b34132',wood='#762921',iron='#252329',lamp='#ffc680'
  put(l/2,2.68,.035,l,5.36,.08,red)
  for(const y of [3.47,4.86,5.31])put(l/2,y,.14,l,.15,.29,wood)
  put(l/2,5.42,.11,l,.08,.35,iron)
  // Open service windows with a continuous counter and thin security bars.
  for(const a of [.21,.515]){
    const s=l*a,w=l*.278
    put(s,2.07,.09,w,2.38,.09,iron)
    put(s,2.06,.15,w-.16,2.17,.04,'#394446')
    for(let n=-4;n<=4;n++)put(s+n*w/10,2.06,.19,.027,2.2,.035,iron)
    for(const y of [1.56,2.68])put(s,y,.2,w,.045,.05,iron)
    for(const side of [-1,1])put(s+side*w/2,2.07,.17,.115,2.54,.18,wood)
    put(s,.96,.3,w+.17,.105,.5,'#b48a64')
    for(const side of [-1,1])put(s+side*w*.34,.78,.23,.08,.29,.26,iron)
    put(s,.44,.11,w-.2,.57,.07,wood)
    put(s,.44,.16,w-.31,.46,.045,red)
  }
  const door=.81*l
  put(door,1.61,.1,1.85,3.22,.14,wood)
  put(door,1.55,.18,1.59,3.1,.07,iron)
  for(const side of [-1,1]){
    put(door+side*.38,1.47,.23,.68,2.04,.05,'#314044')
    put(door+side*.1,1.18,.29,.035,.42,.08,'#d3ad75')
  }
  put(door,2.82,.24,1.48,.39,.04,'#926341')
  const [a,,c]=p(l*.46,base,0)
  k.signs.push({name:'TEETH',engraved:true,theme:{tint:'#ffe6bf'},plaque:base+4.13,
    letterHeight:.48,projection:.13,front:{a,c,nx:dz,nz:-dx,l:3.1}})
  // Double-sided blade with a winged roundel and individual ruby lamps.
  const s=l*.91
  for(const y of [3.6,4.47])put(s,y,.29,.09,.08,.58,iron)
  put(s,4.03,1.14,.2,1.32,1.61,iron)
  for(const side of [-1,1]){
    const face=s+side*.115
    for(let n=0;n<8;n++)for(const y of [3.43,4.63])
      put(face,y,.45+n*.196,.05,.052,.052,'#f54938')
    for(let n=0;n<16;n++){
      const t=n*Math.PI/8
      put(face,4.06+.37*Math.sin(t),1.14+.37*Math.cos(t),.04,.1,.1,lamp)
    }
    for(let n=0;n<3;n++)put(face,4.12-n*.1,1.14,.05,.047,1.32-n*.16,'#efeada')
  }
  // Keep the approach level and the walking line free of furniture.
  for(let n=0;n<8;n++)put((n+.5)*l/8,.012,.56,l/8-.016,.024,1.1,
    n%2?'#b4aca1':'#bab2a6')
  put(door,.033,.5,1.79,.018,.82,iron)
  for(let n=-4;n<=4;n++)put(door+n*.175,.045,.5,.019,.008,.74,'#55504c')
}

// Teeth, 2323 Mission Street. OSM contributors via OpenFreeMap, 4096 grid.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2620/6333.pbf
// Building 258219420 (southwest 2345,2569), address and POI 2601521092.
// https://www.teethbarsf.com/ and Restaurantji's visitor photographs:
// https://cdn.localdatacdn.com/ca/san-francisco/5628571/original/1u6v0eM0r8.jpg
// https://cdn.localdatacdn.com/ca/san-francisco/5628571/original/Ih5xjdsB7R.jpg
// https://cdn3.localdatacdn.com/ca/san-francisco/5628571/original/8nHptPy4pZ.jpg
// https://cdn3.localdatacdn.com/ca/san-francisco/5628571/original/jHh7WEdvCu.jpg
// Red window surrounds, hinged panels, service ledge and bulb-edged blade.
// Elevation, door offset, blade placement and paving are estimates.
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js'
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
  // Restaurantji views 1u6v0eM0r8 and Ih5xjdsB7R above, inspected 2026,
  // capture dates unknown. High confidence in right hatch, red tiled apron
  // and dark hinged panel. Opening sizes and sill heights estimated in metres.
  const door=.81*l,half=.795
  const span=(a,b,lo,hi,d,t,c)=>put((a+b)/2,(lo+hi)/2,d,b-a,hi-lo,t,c)
  const pane=(a,b,lo,hi)=>band((a+b)/2,base+(lo+hi)/2,.065,b-a,hi-lo,.025,'#394446','pane')
  span(0,l,3.28,5.36,.035,.08,red)
  for(const y of [3.47,4.86,5.31])put(l/2,y,.14,l,.15,.29,wood)
  put(l/2,5.42,.11,l,.08,.35,iron)
  let left=0
  for(const a of [.21,.515]){
    const s=l*a,w=l*.278,lo=s-w/2,hi=s+w/2
    span(left,lo,0,3.28,.035,.08,red)
    left=hi
    span(lo,hi,0,1.04,.035,.08,wood)
    for(const side of [-1,1])put(s+side*w/2,2.14,.12,.095,2.28,.24,wood)
    put(s,3.23,.12,w,.1,.24,wood)
    if(a===.21){
      const split=lo+w*.32
      put(split,2.11,.115,.075,2.14,.19,wood)
      pane(split+.0375,hi-.0475,1.04,3.18)
      pane(lo+.0475,split-.0375,1.94,3.18)
      span(lo+.0475,split-.0375,1.86,1.94,.12,.22,wood)
    }else pane(lo+.0475,hi-.0475,1.04,3.18)
    put(s,1.01,.18,w,.06,.36,wood)
    const count=Math.round(w/.145)
    for(let i=0;i<count;i++)put(lo+(i+.5)*w/count,.845,.095,w/count-.006,.26,.04,i%3?red:'#a23930')
    put(s,.44,.13,w-.06,.53,.1,iron)
    for(const side of [-1,1]){
      const at=s+side*w*.34
      put(at,.4,.195,.05,.4,.03,'#494541')
      put(at,.26,.23,.14,.045,.04,iron)
    }
  }
  // No static backing or painted leaf across the entry anchor.
  span(left,door-half,0,3.28,.035,.08,red)
  span(door+half,l,0,3.28,.035,.08,red)
  for(const side of [-1,1])put(door+side*(half+.065),1.64,.11,.13,3.28,.31,wood)
  put(door,2.615,.11,2*half,.13,.31,wood)
  pane(door-half,door+half,2.68,3.28)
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
  // Estimated level approach. One slab per bay, no stacked grille strips.
  const joints=[0,l*.071,l*.349,l*.654,door-half,door+half,l]
  for(let i=1;i<joints.length;i++){
    const a=joints[i-1],b=joints[i]
    span(a+.004,b-.004,0,.024,.56,1.1,i%2?'#b4aca1':'#bab2a6')
  }
}

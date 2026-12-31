// Louvain-la-Neuve, OpenFreeMap 20261227 / OSM contributors.
// T3 inferred brickwork, precast relief and timber eaves on mapped shells.
import {preserved} from '../handmade.js'
import {available,facade} from './mosqueMasonry.js'

const arrivals=[[50.6694474,4.615653],[50.668139,4.6204668],[50.6720627,4.6210985]]
const brick=['#a35f49','#944e3d','#b07555','#885344']
const clay=['#784739','#925443','#704137','#62483f']

function elevation(kind){
  return {wall(b,kit){
    const {l,wall,base}=kit,h=wall-base
    if(l<1.2||h<3.2)return
    const {band}=facade(kit)
    const timber=kind===2,concrete=kind===1
    const trim=timber?'#684732':concrete?'#cec8b9':'#bea791'
    band(l/2,h-.13,l,.21,trim,.08,timber ? .32 : .2)
    if(l<3.4)return
    const bays=Math.min(14,Math.max(1,Math.round(l/(concrete?5:3.6))))
    const pitch=l/bays
    if(timber){
      for(let k=0;k<bays;k++){
        band((k+.5)*pitch,h-.36,.14,.27,'#8b674a',.13,.35)
      }
      return
    }
    const floors=Math.min(8,Math.max(1,b.levels||Math.round(h/3.5)))
    for(let k=1;k<floors;k++){
      const y=h*k/floors
      if(y>2.8)band(l/2,y,l,concrete ? .23 : .105,trim,.065,.16)
    }
    for(let k=0;k<bays;k++){
      const a=(k+.5)*pitch
      if(concrete){
        band(a,h-.58,.28,.72,trim,.15,.32)
        band(a,h-.94,.46,.12,'#918d83',.14,.34)
      }else{
        band(a,h-.42,pitch*.73,.23,'#773f32',.045,.11)
        band(a,h-.42,pitch*.62,.12,b.colour,.105,.05)
      }
    }
  }}
}
const styles=[0,1,2].map(elevation)

export function apply(data,frame,key,i,j){
  if(i!==8402||j!==5508)return
  const centers=arrivals.map(([lat,lon])=>frame.position(lat,lon))
  const [hx,hz]=frame.position(50.6698126,4.6154525)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!available(b)||preserved(b)||b.campus||b.part||b.tiered||b.interior||
      b.openings||b.glass||b.fittings||!b.rim?.length)continue
    // Reserve the Halles and adjoining station even before their visit runs.
    const matches=([a,d])=>b.rim[0].some(([x,z])=>
      Math.hypot(x-hx-.765*a+.644*d,z-hz-.644*a-.765*d)<1.5)
    if([[60.8,14.5],[.2,14.1],[8,-30]].every(matches)||
      [[-47,-51],[-42,5.4],[-11.5,-88]].every(matches))continue
    let radius=275,zone=-1
    centers.forEach(([x,z],n)=>{
      const d=Math.hypot(b.x-x,b.z-z)
      if(d<radius){radius=d;zone=n}
    })
    if(zone<0)continue
    const variant=Math.abs(Math.round(b.x-centers[zone][0])+3*Math.round(b.z-centers[zone][1]))%4
    const kind=zone===1&&radius<65?1:zone===2&&b.height<=8?2:0
    Object.assign(b,{colour:kind===1?'#bab4a7':brick[variant],
      tile:b.pitched?clay[variant]:'#64615b',campusArt:styles[kind]})
  }
}

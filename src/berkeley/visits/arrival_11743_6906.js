// Agra, OpenFreeMap 20261227 z14/11743/6906 (OSM contributors).
// Marble reference: https://www.tajmahal.gov.in/architecture.aspx
// T3 inferred relief and roof profiles. Keep mapped walls, levels and contacts.
import {available, facade, turn} from './mosqueMasonry.js'

const ivory='#f6f0e2', stone='#dfd8c9', inlay='#60534c', brass='#ad8240'
const red='#ac5742', rust='#803e34'

function elevation(b,kit){
  const {l,wall,base}=kit, h=wall-base
  if(l<.5||h<.45)return
  const {band,arch,diamond}=facade(kit)
  const pale=b.colour===ivory, trim=pale?stone:ivory
  band(l/2,h-.23,l,.22,trim,.09,.26)
  if(h<3||l<3)return
  band(l/2,h-.55,l,.09,pale?inlay:rust)
  const hall=pale&&b.height===30
  const portal=hall&&l>30
  const bays=portal?5:Math.max(1,Math.min(18,Math.round(l/(hall?5:4))))
  const width=l/(portal?7:bays)
  for(let i=0;i<bays;i++){
    const central=portal&&i===2
    const a=(i+.5+(central?1:portal&&i>2?2:0))*width
    const w=central?3*width:width
    const rows=hall&&!central?2:1
    for(let j=0;j<rows;j++){
      const y=(h-1)/rows*j, top=(h-1)/rows
      const r=Math.min(.39*w,.31*top), rise=.84*top-r
      // Shallow upper spandrels leave the ground-level threshold clear.
      const sill=j?.08*top:Math.min(2.6,.42*top)
      if(rise<=sill)continue
      arch(a,y+sill,r,rise-sill,pale?inlay:ivory,.075)
      arch(a,y+sill,.92*r,rise-sill,pale?stone:rust,.15)
      diamond(a,y+.91*top,.055*w,.05*top,brass,.2)
      for(const sign of [-1,1])
        band(a+sign*.45*w,y+.55*top,.10,.8*top,trim,.11,.18)
    }
  }
}

function crown(b,y,{tri}){
  const r=Math.sqrt(b.size/Math.PI)
  const main=b.height===60
  const height=main?7.6:r*1.28
  const profile=[[0,1,stone],[.06,1.035,ivory],[.22,1,ivory],[.46,.87,ivory],
    [.67,.63,ivory],[.82,.35,stone],[.89,.14,brass],[.94,.17,brass],[1,0]]
  turn(tri,b.x,y,b.z,profile.map(([h,w,c])=>[h*height,w*r,c]),main?40:16)
  return {clipped:true,contactBounds:{underside:y-.2,top:y+height},
    height:(x,z)=>{
      const d=Math.hypot(x-b.x,z-b.z)/r
      for(let i=profile.length-1;i>0;i--){
        const [t,w]=profile[i], [s,v]=profile[i-1]
        if(d<=v&&v>w)return y+height*(t-(t-s)*Math.max(0,d-w)/(v-w))
      }
      return y
    }}
}

export function apply(data,frame,key,i,j){
  if(i!==11743||j!==6906)return
  const [x,z]=frame.position(27.17356696,78.04205427)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!available(b)||b.campus||b.interior||b.openings||b.glass||b.fittings)continue
    const dx=b.x-x,dz=b.z-z
    const marble=Math.abs(dx-4)<54&&Math.abs(dz+161)<54
    const flank=(Math.abs(dx+135)<19||Math.abs(dx-144)<19)&&Math.abs(dz+162)<37
    const gate=Math.abs(dx-14)<21&&Math.abs(dz-210)<17
    const garden=Math.abs(Math.abs(dx-7)-147)<12&&dz>-218&&dz<207
    if(!(marble||flank||gate||garden))continue
    const dome=marble&&((b.height===60&&b.size>500&&b.size<850)||
      (b.height===36&&b.size>55&&b.size<115)||(b.height===41&&b.size>12&&b.size<32))
    const art={wall:elevation}
    if(dome)art.roof=crown
    Object.assign(b,{authored:true,protected:true,unknown:false,
      colour:marble?ivory:red,tile:marble?stone:rust,campusArt:art})
  }
}

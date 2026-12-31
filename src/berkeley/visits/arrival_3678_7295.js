// OpenFreeMap 20261227_080001_pt, OSM contributors, z14/3678/7295.
// T3 only: Pedregal basalt courses, cast concrete joints and projecting
// sun breaks inferred from campus context. No surveyed openings or new mass.
import {available, facade} from './mosqueMasonry.js'

const arrivals=[
  [19.31544947,-99.18330863], [19.3249318,-99.1791844],
  [19.31614732,-99.18296452], [19.31390788848781,-99.18371157112541],
  [19.31877606,-99.18255671], [19.31616426,-99.18400759],
  [19.31649998,-99.1837614], [19.31555923,-99.18417695],
  [19.31579222,-99.18401714]
]

function relief(b,kit){
  const {l,wall,base}=kit,h=wall-base
  if(l<.6||h<1)return
  const {band}=facade(kit)
  band(l/2,h-.15,l,.26,b.tile,.08,.19)
  if(h<2.8||l<2)return
  const north=b.colour==='#c6bda8'
  const bays=Math.min(16,Math.max(1,Math.round(l/(north?3.6:5.2))))
  const pitch=l/bays
  const lintel=h-(north ? .88:.64)
  band(l/2,lintel,l,.13,'#514c46',.055,.12)
  band(l/2,lintel+.14,l,.16,'#dfd7c6',.14,.32)
  for(let k=0;k<bays;k++){
    const centre=(k+.5)*pitch
    band(centre,.34,pitch-.04,.64,k%2?'#534f49':'#605b54')
    if(k)band(k*pitch,(lintel+.68)/2,north ? .19:.055,lintel-.68,
      north?'#dad1ba':'#80786e',.07,north ? .21:.08)
  }
}

export function apply(data,frame,key,i,j){
  if(i!==3678||j!==7295)return
  const points=arrivals.map(([lat,lon])=>frame.position(lat,lon))
  const unit=frame.span/4096
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!available(b)||b.campus||b.interior||b.openings||b.glass||b.fittings)continue
    const ring=b.rim?.[0]
    if(!ring?.length)continue
    const mid=(axis,origin)=>{
      const values=ring.map(p=>p[axis])
      return ((Math.min(...values)+Math.max(...values))/2-origin)/unit
    }
    const x=mid(0,(i-frame.ox)*frame.span),z=mid(1,(j-frame.oz)*frame.span)
    if(!(x>=0&&x<4096&&z>=0&&z<4096))continue
    // Reserve CUT even when cutunam loads later. The circular array at
    // Espacio Escultórico consists of sculpture elements, not buildings.
    if(Math.abs(x-200.5)<3&&Math.abs(z-3557)<3)continue
    if(Math.hypot(x-478,z-2632)<115)continue
    if(!points.some(([u,v])=>Math.hypot(b.x-u,b.z-v)<325))continue
    const north=z<2000
    Object.assign(b,{authored:true,protected:true,unknown:false,
      colour:north?'#c6bda8':'#b2a698',tile:north?'#817a68':'#655f59',
      campusArt:{wall:relief}})
  }
}

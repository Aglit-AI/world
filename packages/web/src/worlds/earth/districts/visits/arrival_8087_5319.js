// Jodrell Bank. OSM via OpenFreeMap 20261227, z14/8087/5319.
// T3 only. Infer metal fascia and joint spacing on the interconnected
// observatory wings, brick and slate on the surrounding Cheshire lanes.
import {available, facade} from './mosqueMasonry.js'

function observatory(b,kit){
  const {l,wall,base}=kit, h=wall-base
  if(l<.6||h<1)return
  const {band}=facade(kit)
  band(l/2,h-.34,l,.48,'#63767a',.06,.14)
  band(l/2,h-.07,l,.14,'#ecece3',.10,.23)
  band(l/2,h-.61,l,.06,'#32454a')
  const panels=Math.min(36,Math.ceil(l/1.6))
  for(let i=1;i<panels;i++)
    band(l*i/panels,h-.34,.036,.48,'#bac6c3',.14,.045)
  if(l>6&&h>3){
    // Recessed-looking vent with aluminium blades under the eave.
    const a=l-1.25
    band(a,h-1.1,1.32,.62,'#35444a',.04,.09)
    for(let k=0;k<4;k++)band(a,h-.88-k*.14,1.25,.05,'#a3afac',.11,.09)
  }
}

function lane(b,kit){
  const {l,wall,base}=kit, h=wall-base
  if(l<.6||h<1)return
  const {band}=facade(kit)
  band(l/2,h-.12,l,.19,'#343c40',.09,.21)
  band(l/2,h-.29,l,.13,'#e1cfb0')
  if(l<2)return
  const n=Math.min(24,Math.floor(l/.78))
  for(let i=0;i<n;i++)
    band((i+.5)*l/n,h-.44,.19,.18,b.colour,.105,.21)
}

export function apply(data,frame,key,i,j){
  if(i!==8087||j!==5319)return
  const [x,z]=frame.position(53.23612331,-2.30680687)
  const [west,north]=frame.position(53.238920640925,-2.30712890625)
  const [east,south]=frame.position(53.22576843579,-2.28515625)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!(b.x>=west&&b.x<east&&b.z>=north&&b.z<south))continue
    if(!available(b)||b.campus||b.interior||b.openings||b.glass||b.fittings||b.art)continue
    const dx=b.x-x,dz=b.z-z
    const lab=dx<68&&dz>-112&&dz<126
    const long=b.size>240
    Object.assign(b,{
      colour:lab?(dz<0?'#d2d4cc':'#ab7159'):(long?'#936352':'#ae664e'),
      tile:lab?'#899797':(long?'#525d59':'#514b49'),
      campusArt:{wall:lab?observatory:lane},
      authored:true,protected:true,unknown:false
    })
  }
}


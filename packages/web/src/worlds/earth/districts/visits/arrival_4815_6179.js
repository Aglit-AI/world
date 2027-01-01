// Holmdel, z14/4815/6179. Local vector and supplemental building rings.
// T3 inferred metal siding and trim. No changes to footprints or roof forms.
import {available, facade} from "./mosqueMasonry.js"

function siding(b,kit){
  const {l,base,wall,courtyard}=kit
  const h=wall-base
  if(courtyard||l<1||h<2.6)return
  const {band}=facade(kit)
  band(l/2,h-.13,l,.22,b.tile,.065,.13)
  band(l/2,h-.28,l,.055,"#e3e0d3",.075,.09)
  if(l<3||h<3.35)return
  const bays=Math.min(16,Math.ceil(l/3.6))
  const rise=Math.min(1.2,h-2.8)
  for(let i=0;i<=bays;i++){
    const a=.1+(l-.2)*i/bays
    band(a,h-.32-rise/2,.09,rise,"#aeafa7",.05,.08)
  }
  if(l>5&&l<18&&h>3.8){
    const a=l/(2*bays)
    band(a,h-.78,.92,.62,"#697476",.06,.08)
    for(let j=0;j<5;j++)band(a,h-.54-j*.115,.86,.045,"#c6ccc7",.13,.08)
  }
}

export function apply(data,frame,key,i,j){
  if(i!==4815||j!==6179)return
  const [x,z]=frame.position(40.3909383,-74.1846496)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!available(b)||b.campus||b.part||b.previewPart||b.structureKind||
       b.interior||b.openings||b.physicsDoors||b.glass||b.fittings||b.lift)continue
    const r=Math.hypot(b.x-x,b.z-z)
    if(!(r<=240))continue
    const small=b.size<65
    Object.assign(b,{authored:true,protected:true,unknown:false,
      colour:small?"#c9cec7":r<100?"#dad8cb":"#b4b7ac",
      tile:small?"#526562":"#626b74",campusArt:{wall:siding}})
  }
}

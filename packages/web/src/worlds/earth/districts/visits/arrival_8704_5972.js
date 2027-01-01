// Torre di Arnolfo, Piazza della Signoria. OpenFreeMap / OSM contributors,
// z14 8704/5972. T3 inferred stone relief on the mapped tower only.
import {available, facade} from './mosqueMasonry.js'

function tower(b,kit){
  const {l,wall,base}=kit, h=wall-base
  if(l<4||h<16)return
  const {band,arch}=facade(kit)
  const trim='#d0ad85', shade='#715341', recess='#493c35'
  for(const drop of [1,9,10]){
    band(l/2,h-drop-.24,l,.26,shade)
    band(l/2,h-drop,l,.28,trim,.16,.32)
  }
  const n=Math.round(l/1.18)
  for(let k=0;k<n;k++){
    const x=(k+.5)*l/n
    band(x,h-10.65,.48,1.08,shade,.14,.25)
    band(x,h-10.34,.64,.59,trim,.23,.34)
    band(x,h-.51,.68,.85,trim)
  }
  const bays=l>9?3:2, w=l/bays
  for(let k=0;k<bays;k++){
    const x=(k+.5)*w
    arch(x,h-8.6,w*.39,4.6,trim,.10)
    arch(x,h-8.6,w*.31,4.45,recess,.18)
    band(x,h-8.45,w*.83,.26,trim,.26,.3)
  }
  for(let y=h-16;y>4;y-=7.6){
    band(l/2,y,.52,1.5,recess)
    band(l/2,y-.82,.94,.17,trim,.14,.21)
  }
}

export function apply(data,frame,key,i,j){
  if(i!==8704||j!==5972)return
  // Mean of the four corners at tile coordinates (1118.5,464.75).
  const [x,z]=frame.position(43.76929349,11.25600010)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!available(b)||b.campus||b.interior||b.openings||b.glass||b.fittings)continue
    if(!(b.height===94&&Math.abs(b.size-76.2)<3&&Math.hypot(b.x-x,b.z-z)<1))continue
    Object.assign(b,{authored:true,protected:true,unknown:false,
      colour:'#ae8866',campusArt:{wall:tower}})
  }
}

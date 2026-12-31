// Chandigarh Capitol Complex. Overture Maps Foundation building IDs.
// T3 inferred concrete sunbreakers. Keep the original rings and contacts.
import {available, facade} from './mosqueMasonry.js'

const shells=new Set([
  'overture-1e8628b0-263b-4b71-9c2e-62ed3471b22b',
  'overture-c6362e8f-eff9-481f-a49a-ba827db2af42',
  'overture-9598586b-e42a-4bf1-8508-7be079d7b07f',
  'overture-0d1fe2f0-684f-497a-9621-3e8d5e88039e',
  'overture-afa3bd93-a9a9-4e4b-944d-012b890b788c',
  'overture-f396d788-a121-41fa-9152-649284a19bc3',
  'overture-0c969d14-c888-41bc-ae85-9d0a1463b0ff',
  'overture-7027b788-d089-46a1-9ff6-24651b137050',
  'overture-0eb73ae8-86ce-4173-aee4-e73a20814c16',
  'overture-e755d863-8cd7-4349-b776-28716debaa1d',
])

function shade(b,kit){
  const {l,base,wall}=kit
  const h=wall-base
  if(!(l>1 && h>2.9))return
  const {band}=facade(kit)
  const civic=b.size>1000
  const concrete=civic?'#c7bca9':'#c1b49f'
  const depth=civic? .78:.38
  band(l/2,h-.17,l,.28,concrete,depth/2,depth)
  band(l/2,h-.36,l,.08,'#786e60',.08,.13)
  if(l<3 || h<3.5)return
  const rows=Math.max(1,Math.round((h-2.6)/3.6))
  const rise=(h-2.6)/rows
  const bays=Math.min(36,Math.max(1,Math.round(l/(civic?3.8:2.8))))
  const pitch=l/bays
  for(let j=0;j<rows;j++){
    const bottom=2.6+j*rise
    const top=bottom+rise-(j===rows-1? .31:0)
    band(l/2,bottom,l,.15,concrete,depth*.45,depth*.9)
    for(let k=0;k<=bays;k++){
      const a=.11+k*(l-.22)/bays
      band(a,(bottom+top)/2,.16,top-bottom,concrete,depth*.4,depth*.8)
      if(civic && k<bays && pitch>2.5){
        const accent=['#994837','#b69249','#426a70'][(k+2*j)%3]
        band(a+.095,(bottom+top)/2,.035,top-bottom-.12,accent,depth*.38,depth*.65)
      }
    }
  }
}

export function apply(data,frame,key,i,j){
  if(i!==11687 || j!==6719)return
  const [x,z]=frame.position(30.75950871,76.80414741)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!shells.has(b.id) || !available(b) || b.campus || b.interior ||
       b.openings || b.glass || b.fittings || !b.unknown || b.name ||
       !(Math.hypot(b.x-x,b.z-z)<300))continue
    b.colour??=b.size>1000?'#ada290':'#b3a690'
    b.tile??='#938b7d'
    b.campusArt={wall:shade}
    b.authored=b.protected=true
    b.unknown=false
  }
}

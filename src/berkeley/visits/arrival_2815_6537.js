// Beckman Mall approaches, Overture building layer z14/2815/6537.
// T3 inference from caltech.js: ivory lab fins and clay cornices on low wings.
// The six caltechSites and Beckman Institute are deliberately absent.
import {available, facade} from './mosqueMasonry.js'

const shells=new Set([
  'overture-c2e77a1b-a429-48bd-ae21-a449ba541c9c',
  'overture-4ffad594-607b-4743-b0ff-e5dacdf2b8e3',
  'overture-22c4b521-0c28-464a-820c-787d4e68925f',
  'overture-e5883d55-5e7a-413e-975f-881802888483',
  'overture-e07a5659-90ab-46a9-91c3-73ca1c3e7f23',
  'overture-aac7c4f5-b8ab-4a62-890f-808ba9f73942',
  'overture-43dc46a8-14fa-42dc-a065-3763aff427fd',
  'overture-5bc041ac-6b42-43d8-a372-0492ae51fcf0',
  'overture-d0b38e8f-f15f-47ce-ae96-1308e8da724f',
  'overture-37530c0b-edc5-49d6-97e5-b02a2593c608',
  'overture-ac9b1f53-2a19-47f1-b31c-ea5a2e7117e4',
  'overture-6378745f-9968-432e-afb1-5f9cb093c5e9',
  'overture-793d5c2d-5067-4c4c-b59b-389598bb0667',
  'overture-ee9c71c7-f1f8-416f-93b6-b7a910b10d10',
  'overture-7dfb42ab-008d-4df6-a157-cd2d0f117ed0',
  'overture-910f4c4e-f347-4f2c-af13-42e1536db179',
  'overture-123936c1-5e04-42a1-9d57-92ac3af87bb2',
  'overture-57948f7f-d645-458a-820a-579fc74a5ff8',
  'overture-5445e01e-713f-4f43-8e94-e06e15c2f31a',
  'overture-d545069f-1fee-44f1-b427-fc48435d5f2c',
  'overture-fe3a0be3-f90c-4f00-a60d-938d170fdf0f',
  'overture-ac0d82e1-25e5-45ad-b27b-f13cc89feaf9',
])

function elevation(b,kit){
  const {l,wall,base}=kit
  const h=wall-base
  if(!(l>1 && h>3))return
  const {band}=facade(kit)
  const low=h<8, ivory='#f1e5ca', clay='#ad6041'
  band(l/2,h-.23,l,.34,low?clay:ivory,.1,.24)
  band(l/2,h-.49,l,.10,'#876e57',.065,.14)
  if(l<4)return
  const count=Math.max(1,Math.round(l/(low?4.3:4.8)))
  const pitch=l/count
  // Keep the pedestrian zone and the existing wall and roof contacts clear.
  if(low){
    for(let k=0;k<count;k++){
      const a=(k+.5)*pitch
      band(a,h-.73,pitch*.66,.28,ivory,.085,.18)
      band(a,h-.73,pitch*.54,.11,clay,.18,.035)
    }
    return
  }
  for(let k=1;k<count;k++){
    const a=k*pitch
    band(a,(h+2.1)/2,.32,h-3.3,ivory,.13,.3)
    band(a,h-.72,.48,.25,'#d2be99',.16,.34)
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2815 || j!==6537)return
  const [x,z]=frame.position(34.138857,-118.125542)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!shells.has(b.id)||!available(b)||!b.unknown||b.name||b.part||b.lift||
       b.campus||b.interior||b.openings||b.glass||b.fittings||
       !(Math.hypot(b.x-x,b.z-z)<375))continue
    b.colour??=b.height<8?'#e6d5b6':'#e2cea9'
    b.tile??='#afa697'
    b.campusArt={wall:elevation}
    b.authored=b.protected=true
    b.unknown=false
  }
}

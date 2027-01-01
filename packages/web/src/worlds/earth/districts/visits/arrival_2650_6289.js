// UC Davis Teaching Nursery. OSM via Overture, z14 extent 4096.
// T3: adapt the paired shade brackets and vent strips of the adjacent
// Davis campus (arrival_2650_6288) to the two stepped south faces.
// Keep the stock wall renderer, its windows and its door sweep intact.
import {preserved} from '../handmade.js'
import {available,facade} from './mosqueMasonry.js'

const outline=[[1991,5],[1991,44],[2056,44],[2055,150],[2029,149],[2029,176],[1951,175],[1951,5]]
const feature='overture-8f94487a-07fd-499f-81b5-bb3f3cb4a4d7'
const id='davis-nursery-south-shades'

function southFace([x,z],[u,v],base,box){
  const l=Math.hypot(u-x,v-z)
  const {band}=facade({x,z,u,v,l,base,box})
  const zinc='#b6bdb4', frame='#405951', edge='#789588'
  band(l/2,0,l,.11,zinc,.08,.26)
  band(l/2,-.16,l,.14,frame,.055,.16)
  const count=Math.round(l/4.5), pitch=(l-.36)/count
  for(let n=0;n<count;n++){
    const mid=.18+(n+.5)*pitch
    for(const side of [-1,1]){
      const a=mid+side*pitch*.32
      band(a,-.55,.085,.55,frame,.085,.18)
      band(a,-.41,.09,.105,frame,.32,.68)
    }
    for(let k=0;k<4;k++)
      band(mid,-.32,pitch-.08,.055,k===3?edge:zinc,.12+k*.17,.125)
    band(mid,-.4,pitch-.08,.13,edge,.715,.065)
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2650||j!==6289)return
  const ring=outline.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span])
  function matches(h){
    return h.id===feature && h.unknown && h.height===20.15 && !h.levels &&
      available(h) && !preserved(h) && !(h.detailTier<3||h.coverageTier<3||
      h.claimed||h.owner||h.reserved||h.part||h.lift||h.shape||h.roofHeight||
      h.roofEvidence||h.campus||h.plan||h.draw||h.hidden||h.styleInfo?.spec||
      h.measured||h.tiered||h.stepped||h.fittings?.length) &&
      h.rim?.length===1 && h.rim[0].length===ring.length &&
      h.rim[0].every(([x,z],n)=>Math.hypot(x-ring[n][0],z-ring[n][1])<.001)
  }
  // Overture outlines arrive after the base tile. Chain the tile's
  // existing parcel pass so fresh groups get the same guarded treatment.
  function attach(groups){
    let target
    for(const cell of groups.values()){
      if(cell.sites?.some(s=>s.id===id))return
      for(const h of cell.houses)if(matches(h)){
        if(target)return
        target={h,cell}
      }
    }
    if(!target?.cell.sites)return
    const {h,cell}=target
    cell.sites.push({id,kind:'monument',x:h.x,z:h.z,draw(site,ground,{box}){
      if(!cell.houses.includes(h)||!matches(h))return
      const top=ground(h.x,h.z)+h.height
      if(!Number.isFinite(top))return
      for(const n of [3,5])southFace(ring[n],ring[n+1],top,box)
    }})
  }
  attach(data.cells)
  const previous=data.applyParcels
  if(typeof previous!=='function'||previous.nurseryTile===id)return
  function withNursery(groups){
    const result=previous.call(this,groups)
    attach(groups)
    return result
  }
  withNursery.nurseryTile=id
  data.applyParcels=withNursery
}

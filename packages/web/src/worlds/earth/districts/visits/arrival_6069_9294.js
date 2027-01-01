// Largo do Arouche, São Paulo. OSM contributors via OpenFreeMap 20261227.
// T3 inferred brises and cornices only. Keep the mapped shells and glazing.
import {preserved} from '../handmade.js'

const fronts=[
  {height:34,ring:[[927,3787],[938,3800],[925,3809],[922,3808],[905,3788],[913,3780],[918,3785],[922,3782]],edges:[1,3]},
  {height:33,ring:[[839,3828],[857,3813],[884,3844],[881,3851],[870,3861]],edges:[1,2,3]},
]

function reserved(h){
  return preserved(h)||h.detailTier<3||h.coverageTier<3||h.claimed||h.owner||
    h.reserved||h.authored||h.edited||h.handmade||h.model||h.campusArt||
    h.reviewedShell||h.profile||h.part||h.structureKind||h.stepped||h.tiered||
    h.anchor||h.lift||h.supportPoints||h.hidden||h.plan||h.draw||h.name||
    h.named||h.heritage||h.landmark||h.styleInfo?.spec||h.fittings?.length||
    h.residence||h.mappedEntry||h.entryId||h.doors?.length||h.metadata?.historic||
    h.metadata?.wikidata||h.roofEvidence||h.roofPhoto
}

function relief([x,z],[u,v],base,height,box){
  const length=Math.hypot(u-x,v-z),c=(u-x)/length,s=(v-z)/length
  const yaw=-Math.atan2(s,c),width=length-.24
  function strip(a,y,out,w,h,d,colour){
    box(x+c*a+s*out,base+y,z+s*a-c*out,w,h,d,yaw,colour)
  }
  const mid=length/2,corner=height===33
  const stone=corner?'#dac9ae':'#dedbd0',metal=corner?'#755443':'#345953'
  // Project over the pavement only above the retail level.
  strip(mid,4.16,.49,width,.19,1.08,stone)
  strip(mid,4.02,.95,width,.09,.13,metal)
  strip(mid,height-.28,.27,width,.32,.64,stone)
  strip(mid,height-.56,.16,width,.11,.4,metal)
  const pitch=(height-4.16)/9
  for(let floor=1;floor<9;floor++){
    const y=4.16+floor*pitch
    strip(mid,y,.21,width,.13,.5,stone)
    if(corner)strip(mid,y-.21,.16,width,.065,.37,metal)
  }
  if(!corner){
    const bays=Math.max(2,Math.round(width/2.45))
    for(let k=0;k<=bays;k++){
      const a=.2+(width-.16)*k/bays
      strip(a,(height+3.6)/2,.21,.14,height-4.8,.5,stone)
      strip(a,(height+3.6)/2,.49,.08,height-4.8,.06,metal)
    }
  }
}

export function apply(data,frame,key,i,j){
  if(i!==6069||j!==9294)return
  const unit=frame.span/4096,x0=(i-frame.ox)*frame.span,z0=(j-frame.oz)*frame.span
  for(const {height,ring,edges} of fronts){
    const id='arouche-brise-'+height
    let match
    for(const cell of data.cells.values()){
      if(cell.sites?.some(site=>site.id===id)){match=null;break}
      for(const h of cell.houses){
        if(h.height!==height||h.rim?.length!==1||reserved(h))continue
        const r=h.rim[0]
        if(r.length!==ring.length)continue
        const near=([x,z],[a,b])=>Math.hypot(x-x0-a*unit,z-z0-b*unit)<.001
        const start=r.findIndex(p=>near(p,ring[0]))
        const point=n=>r[(start+n)%r.length]
        if(start>=0&&ring.every((p,n)=>near(point(n),p))){
          if(match)return
          match={cell,h,point}
        }
      }
    }
    if(!match?.cell.sites)continue
    const {cell,h,point}=match
    cell.sites.push({id,kind:'monument',x:h.x,z:h.z,draw(site,ground,{box}){
      if(reserved(h)||h.height!==height)return
      const base=ground(h.x,h.z)
      if(Number.isFinite(base))for(const n of edges)relief(point(n),point(n+1),base,height,box)
    }})
  }
}

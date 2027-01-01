import {installed,replaceDefault} from '../outline.js'

// 2520 Hillegass, OSM 819915435. March 2025 Street View from the east.
// Rear bays, planting and vertical dimensions inferred. Retain district street trees.
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [X,Z]=frame.position(37.864817,-122.2566)
  const yaw=.058,c=Math.cos(yaw),s=Math.sin(yaw)
  // u runs south along the facade, v west into the lot.
  const local=([x,z])=>[(x-X)*s+(z-Z)*c,(X-x)*c+(z-Z)*s]
  const point=(u,v)=>[X+s*u-c*v,Z+c*u+s*v]
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const r=h.rim[0].map(local)
    if([[0,0],[45,0],[0,39],[45,38]].every(([u,v])=>r.some(([a,b])=>Math.hypot(a-u,b-v)<1.65)))found.push({cell,h})
  }
  if(found.length!==1)return
  const [{cell,h}]=found
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
    h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
    h.mappedPost||h.entryId||h.entry||h.claimed||h.reserved||h.reconstruction||
    h.arrivalDoor||h.front?.entrance!=null||h.doors?.length||h.physicsDoors?.length||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const wings=[[0,13.8,0,39],[13.8,17.5,0,7.6],[17.5,29,0,16.7],[29,45,0,38.3],
    [6,15.5,39,42],[29,39.5,38.3,41.2]]
  const gaps=[[4,8.8],[21,24],[36.2,41]]
  const hedges=[[10,18.7],[25.7,34.5]]
  function blockedAt(x,z){
    const [u,v]=local([x,z])
    if(v<0)return v>=-2.1&&v<=-.65&&hedges.some(([a,b])=>u>a&&u<b)
    if(v<1.55&&gaps.some(([a,b])=>u>a&&u<b))return false
    return wings.some(([a,b,l,r])=>u>=a&&u<=b&&v>=l&&v<=r)
  }
  function draw(b,{box,ground}){
    const cream=0xeee6d6,brick=0x945346,iron=0x383944,stone=0xb5afa5
    function part(u,v,y,w,d,t,color){
      const [x,z]=point(u,v)
      box(x,b.base+y+t/2,z,d,t,w,yaw,color)
    }
    for(const [a,e,l,r] of wings){
      const u=(a+e)/2,v=(l+r)/2
      part(u,v,2.75,e-a,r-l,12,cream)
      part(u,v,14.75,e-a+.05,r-l+.05,.17,iron)
      part(u,v,14.92,e-a-.16,r-l-.16,.055,stone)
      const cut=l===0?1.65:0
      part(u,v+cut/2,-2,e-a,r-l-cut,4.75,brick)
      if(!cut)continue
      let last=a
      for(const [p,q] of gaps){
        if(p<a||q>e)continue
        part((last+p)/2,.825,-2,p-last,1.65,4.75,brick)
        part((p+q)/2,.82,2.42,q-p,1.66,.33,brick)
        part((p+q)/2,1.61,-.6,q-p,.08,3.02,iron)
        for(let k=p+.1;k<q;k+=.24)part(k,1.53,-.4,.045,.06,2.8,0x664c45)
        part((p+q)/2,-1,.01,q-p,5.2,.06,stone)
        last=q
      }
      part((last+e)/2,.825,-2,e-last,1.65,4.75,brick)
    }
    for(let floor=0;floor<4;floor++){
      const y=2.75+floor*3
      for(const u of [2,6.4,10.6,13.7,16.8,22.5,28.2,31.3,34.4,38.6,43]){
        const deck=u===22.5||u===6.4||u===38.6
        const w=deck?2.65:1.34,t=deck?2.2:1.5,k=y+(deck?.1:.78)
        part(u,-.045,k,w,.09,t,0x635f5b)
        part(u,-.1,k+.055,w-.1,.04,t-.11,(floor+Math.round(u))%3?0x8597a2:0x637685)
        part(u,-.14,k,.055,.035,t,cream)
        part(u,-.12,k-.04,w+.12,.21,.07,stone)
        if(!deck)continue
        const span=u===22.5?6:4.4
        part(u,-.76,y-.12,span,1.56,.19,stone)
        for(const dy of [.12,1.04]){
          part(u,-1.5,y+dy,span,.08,.085,iron)
          for(const side of [-1,1])part(u+side*span/2,-.76,y+dy,.07,1.5,.08,iron)
        }
        for(let n=0;n<=Math.round(span*5);n++)part(u-span/2+n*.2,-1.5,y+.06,.043,.05,1,iron)
        if(floor===3&&u!==22.5)part(u,-.83,14.73,span+.25,1.7,.19,stone)
      }
      for(const edge of [0,45])for(let v=2;v<37;v+=3.5){
        part(edge?45.05:-.05,v,y+.8,.11,1.48,1.47,0x677c87)
        part(edge?45.11:-.11,v,y+.75,.2,1.65,.09,stone)
      }
      for(const [a,e,v] of [[0,6,39],[6,13.8,42],[17.5,29,16.7],[29,39.5,41.2],[39.5,45,38.3]])
        for(let u=a+1.5;u<e-.65;u+=3.2)part(u,v+.04,y+.7,1.5,.1,1.56,0x71818e)
    }
    for(const [a,e] of hedges)for(let u=a+.4;u<e;u+=.78){
      const base=ground(...point(u,-1.4))-b.base
      part(u,-1.4,base-.1,.81,1.35,.36,stone)
      part(u,-1.4,base+.23,.88,1.26,.64+.12*Math.sin(u),0x385c3f)
      part(u,-1.38,base+.8,.76,1,.27+.1*Math.cos(3*u),0x57794a)
    }
  }
  replaceDefault(cell,h,{id:'hillegass2520',height:15,draw,blockedAt})
}

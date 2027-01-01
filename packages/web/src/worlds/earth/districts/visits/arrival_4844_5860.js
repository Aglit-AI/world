// Montréal • OpenFreeMap 20261220_080001_pt 14/4844/5860, extent 4096.
// Popular pins in assignment order, Mastodo through Place Jacques-Cartier.
// T3 masonry and metalwork inferred from district and frontage proportions.
import {preserved} from '../handmade.js'

const pins=[[1716,2693],[2043,3508],[2074,3545],[2053,2457],[2487,3422],[2505,2545],[2109,2072],[2289,2664],[179,332],[474,2291],[2005,3591],[1128,881],[1546,837],[1481,1230],[391,2124],[348,1852],[2123,3718]]
const limestone=['#afa598','#ded2bc','#736e66']
const brick=['#97594a','#cfaf89','#534942']
const theatre=['#b39372','#eadabe','#496961']

export function apply(data,frame,key,i,j){
  if(i!==4844||j!==5860)return
  const unit=frame.span/4096
  const x=(i-frame.ox)*frame.span,z=(j-frame.oz)*frame.span
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(preserved(h)||h.authored||h.campusArt||h.model||h.profile||h.part||
      h.lift||h.tiered||h.residence||h.edited||h.reviewedShell||h.interior||
      h.glass||h.fittings||h.openings||h.rim?.length!==1)continue
    const ring=h.rim[0]
    if(ring.length<3)continue
    let best=125,site=-1,area=0
    const edges=[]
    for(let k=0;k<ring.length;k++){
      const [a,b]=ring[k],[c,d]=ring[(k+1)%ring.length]
      const dx=c-a,dz=d-b,len=Math.hypot(dx,dz)
      area+=(a-x)*(d-z)-(b-z)*(c-x)
      if(len<4)continue
      edges.push([a,b,dx/len,dz/len,len])
      pins.forEach(([u,v],n)=>{
        const p=x+unit*u-a,q=z+unit*v-b
        const t=Math.max(0,Math.min(1,(p*dx+q*dz)/(len*len)))
        const distance=Math.hypot(p-t*dx,q-t*dz)
        if(distance<best){best=distance;site=n}
      })
    }
    if(site<0||area<80||ring.some(([a,b])=>a<x||b<z||a>=x+frame.span||b>=z+frame.span))continue
    const old=site<8||site===10||site===16
    const [base,trim,metal]=old?limestone:site>=11&&best<32?theatre:brick
    if(h.draw||h.styleInfo?.spec||h.heritage||h.mappedCanopy||h.mappedPost||
      h.steps||h.colonnade||h.stepped||h.coverageTier===2||h.detailTier===2)continue
    // T3 finishes only on plain walls. Keep mapped material, openings and glass.
    if(!h.colour&&!h.nearCoat&&!h.material&&!h.tags?.['building:material']){
      const tones=old?['#b1aaa0','#c3b7a3','#aaa69c','#bdb5ab']:
        metal===theatre[2]?['#b99979','#bea98b','#c9b79b','#aa896a']:
        ['#995f50','#ad705a','#87584c','#99594a']
      h.colour=tones[Math.floor(Math.sqrt(area/2))%tones.length]
    }
    // Keep the standard face renderer. Trim follows the top of the wall.
    h.campusArt={streetEdges:new Set(),roof(building,cap,{box}){
      for(const [a,b,c,s,len] of edges){
        const yaw=-Math.atan2(s,c)
        const course=(t,y,w,height,depth,color,out=0)=>
          box(a+c*t+s*out,cap+y,b+s*t-c*out,w,height,depth,yaw,color)
        course(len/2,.16,len,.34,.29,base)
        course(len/2,.37,len+.08,.1,.42,metal)
        course(len/2,.015,len,.12,old?.56:.42,trim)
        if(len<7||best>65)continue
        const bays=Math.min(16,Math.max(2,Math.round(len/(old?3.2:4.4))))
        const pitch=(len-.6)/bays
        for(let n=0;n<=bays;n++){
          const t=.3+n*pitch
          course(t,.23,.39,.48,.43,trim)
          course(t,.49,.49,.08,.52,metal)
          if(n===bays)continue
          if(old)course(t+pitch/2,.19,pitch-.72,.09,.09,trim,.17)
          else if(metal===theatre[2])course(t+pitch/2,.51,pitch*.64,.2,.25,trim)
        }
      }
      return false
    }}
    h.authored=h.protected=true
  }
}

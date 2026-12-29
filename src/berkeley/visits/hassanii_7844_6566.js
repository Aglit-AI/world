// Hassan II, Casablanca. OFM 20261227 14/7844/6566, OSM contributors.
// Plaza from 33.6073645,-7.6323032. Relief spacing estimated from the south.
import {available,facade,finish,turn} from './mosqueMasonry.js'
const ivory='#e8dcc5',jade='#367c72',deep='#244f51',shadow='#544b44'
function screen(h,kit){
  const {l}=kit,m=l/2
  if(l<10)return
  const {band,arch,diamond}=facade(kit)
  const lantern=h.lift>0,top=lantern?18:172
  if(!lantern){
    arch(m,0,l*.37,11,'#b39d7b',.12)
    arch(m,0,l*.32,11,shadow,.21)
    for(const y of [23,124])for(const s of [-1,0,1])
      arch(m+s*l*.26,y,s?1.35:2.35,s?3.4:5.6,shadow,.14)
    band(m,78,l*.72,84,'#b7bbab')
    for(let k=0;k<17;k++)for(let j=0;j<5;j++){
      const a=m+(j-2)*l*.14,y=39+4.85*k
      diamond(a,y,l*.069,2.39,ivory,.19)
      diamond(a,y,l*.049,1.84,(j+k)%2?jade:deep,.22)
    }
    arch(m,132,8,3,jade,.14)
    arch(m,132,6.9,3,ivory,.22)
  }else for(let j=-1;j<=1;j++)arch(m+4*j,1,1.7,6,deep,.16)
  band(m,top-7,l,lantern?3:13,jade)
  for(let j=0;j<9;j++){
    const a=l*(j+.5)/9
    diamond(a,top-7,l/19,lantern?1.4:5,ivory,.2)
    diamond(a,top-7,l/25,lantern?1:4,deep,.24)
    band(a,top+.55,l/15,1.1,ivory,0,.8)
  }
  band(m,top-.4,l+.7,.8,ivory,.18,.62)
}
export function apply(data,frame,key,i,j){
  if(i!==7844||j!==6566)return
  const [x,z]=frame.position(33.608001,-7.632792)
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!available(h)||Math.hypot(h.x-x,h.z-z)>3)continue
    if(h.height===172&&h.size>560&&h.size<700||h.height===190&&h.lift===172)
      finish(h,ivory,jade,screen)
    else if(h.height===194&&h.lift===190)finish(h,jade,jade,()=>{})
    else if(h.height===210&&h.lift===195){
      h.lift=194
      h.height=195
      const brass='#d3ad54'
      finish(h,brass,brass,()=>{},(b,y,{tri})=>{
        turn(tri,b.x,y,b.z,[[0,.75,brass],[2,2,brass],[4,2,brass],[6,.45,brass],
          [7,1.45,brass],[9,.4,brass],[10,1,brass],[11,.32,brass],[15,0]])
      })
    }
  }
}

// Marrakech. OpenStreetMap contributors, OFM 20261227 14/7828/6673,
// ways 364034893, 364034894, 364041064. North view Jan 2020.
// https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bma%3BMon01%3B4%3Ben
import {available,facade,finish,turn} from './mosqueMasonry.js'

const ochre='#c49167',sand='#dcb88b',clay='#996444',shade='#50382e',tile='#368b88',gold='#d5a448'
function elevation(h,kit){
  const {l,i}=kit
  if(l<5)return
  const {band,arch,diamond}=facade(kit),m=l/2
  const small=h.lift>0,top=small?7:62
  function bay(y,count,r,rise){
    const pitch=r*2.45
    band(m,y-.15,pitch*count,.25,clay)
    for(let j=0;j<count;j++){
      const a=m+(j-(count-1)/2)*pitch
      arch(a,y,r,rise,clay,.12)
      arch(a,y,r*.78,rise,sand,.19)
      arch(a,y,r*.55,rise,shade,.26)
    }
  }
  if(!small){
    bay(13,i%2?2:3,1.19,2.6)
    bay(28,i%2?3:2,1.28,3)
    bay(42,2,1.06,2.1)
    for(const y of [12,26.9,41,50.5])band(m,y,l*.76,.19,clay)
    bay(51,4,l/11,3.3)
  }else bay(.7,2,.95,2.2)
  band(m,top-3,l,1.45,tile)
  for(let j=0;j<16;j++)diamond((j+.5)*l/16,top-3,l/34,.52,sand,.18)
  band(m,top-2,l+.25,.35,sand,.12,.35)
  const count=small?6:10
  for(let j=0;j<count;j++)for(let k=0;k<3;k++)
    band((j+.5)*l/count,top+.16+.32*k,(.68-.16*k)*l/count,.34,sand,0,.46)
}
function crown(h,y,{tri}){
  turn(tri,h.x,y,h.z,[[0,2.4,ochre],[.94,2.1,sand],[1.6,1.45,sand],[2,.26,gold],
    [2.3,.19,gold],[2.6,.76,gold],[3.25,.9,gold],[4,.21,gold],[4.4,.58,gold],
    [5,.46,gold],[5.3,.13,gold],[5.6,.33,gold],[6,.13,gold],[8,0]])
  return {clipped:true,height:(x,z)=>y+Math.max(0,2-Math.hypot(x-h.x,z-h.z)*.83),
    contactBounds:{underside:y-.2,top:y+2}}
}
export function apply(data,frame,key,i,j){
  if(i!==7828||j!==6673)return
  const [x,z]=frame.position(31.624088,-7.993281)
  const parts=[]
  for(const c of data.cells.values())for(const h of c.houses)
    if(Math.hypot(h.x-x,h.z-z)<2.5&&[62,69,71].includes(h.height))parts.push(h)
  const tower=parts.find(h=>h.height===62&&h.size>145&&h.size<200)
  if(!tower||parts.some(h=>!available(h)))return
  for(const h of parts){
    if(h.height===71){
      h.height=69.2
      finish(h,ochre,sand,()=>{},crown)
    }else finish(h,ochre,sand,elevation)
  }
}

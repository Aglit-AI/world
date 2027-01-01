import {spine} from './stonebendArt.js'
import {box as solid} from '../../../mechanics/climb/solids.js'

// Stone River, Andy Goldsworthy, 2001. Original course-by-course study.
// Parker Higgins, May 7 2016, frames 109/111/115/116: tapered ends,
// battered faces, irregular horizontal bedding and roughly triangular cap.
// https://parkerhiggins.net/2016/05/stanford-cactus-garden-stone-river/
// Esri World Imagery z19 84221–84222/203276: central exposed bends and
// edges of clearing. Follow the mapped spine beneath the tree canopy.
const station='stanford-goldsworthy-stone-river'
const tones=['#aa957e','#c5b29c','#978672','#b29e86','#afa190','#bfa98a','#a79074','#938673']
const length=[0]
for(let i=1;i<spine.length;i++){
  const [x,z]=spine[i], [a,b]=spine[i-1]
  length.push(length[i-1]+Math.hypot(x-a,z-b))
}
const span=length.at(-1)
const bed=[[-29,5.7],[-24,2.6],[-19,.3],[-14,-.8],[-10,-2.4],[-7,-2.85],
  [-3,-3.25],[2,-3.8],[5,-5.7],[10,-5.35],[16,-6.8],[21,-7.4],[25,-6.5],
  [26,-4.2],[20,1.7],[16,2],[12,4.4],[9,5.3],[4,4.95],[0,6.3],[-6,6],
  [-10,8.6],[-15,9.1],[-20,11.2],[-24,10.9],[-28,9.4],[-30,7.7]]
stonebend.pavingOutline=id=>id===station?bed:null

export function stonebend({id,x,z},ground,{quad,tri},store,offset){
  if(id!==station)return
  let seed=695742276
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
  const mounted=!!(store&&offset)
  // Dry bed over the existing grade. Keep the visitor approaches open.
  // The ground sampler cannot excavate the surrounding district terrain.
  if(mounted){
    const earth=['#a69580','#a2927f','#a1917e','#a49380','#a89783']
    const at=(a,b)=>[x+a,ground(x+a,z+b)+.023,z+b]
    const rim=bed.slice(0,13),returning=bed.slice(13,26).reverse()
    const mix=([a,b],[c,d],t)=>[a+t*(c-a),b+t*(d-b)]
    const strip=(i,t,v)=>at(...mix(mix(rim[i],rim[i+1],t),mix(returning[i],returning[i+1],t),v))
    for(let i=0;i<12;i++)for(let j=0;j<4;j++)for(let k=0;k<8;k++){
      const p=(u,v)=>strip(i,(j+u)/4,(k+v)/8)
      quad(p(0,0),p(0,1),p(1,1),p(1,0),earth[(i+2*j+3*k)%5])
    }
    tri(at(...bed[26]),at(...bed[25]),at(...bed[0]),earth[1])
  }
  const frames=spine.map(([a,b],i)=>{
    const [u,v]=spine[Math.max(0,i-1)],[p,q]=spine[Math.min(i+1,spine.length-1)]
    const m=Math.hypot(p-u,q-v)
    return {a:x+a,b:z+b,y:ground(x+a,z+b),nx:(v-q)/m,nz:(p-u)/m}
  })
  // The cap follows a shallow crest down into the ground at either end.
  // Use the same distance and normal for exposed faces and physical contact.
  function frame(d){
    let l=0,r=length.length-1
    while(r-l>1){
      const i=(r+l)>>1
      if(length[i]>d)r=i
      else l=i
    }
    const f=frames[l],g=frames[r],t=(d-length[l])/(length[r]-length[l])
    const lerp=k=>f[k]+(g[k]-f[k])*t
    const a=lerp('a'),b=lerp('b'),y=lerp('y'),u=lerp('nx'),v=lerp('nz'),m=Math.hypot(u,v)
    const k=Math.min(1,d/10.4,(span-d)/9.6),h=.9271*k*k*(3-2*k)
    function point(side,level,jut=0){
      const w=side*(Math.max(.018,.6096-.29*level)+jut)*(.095+.905*k)
      return [a+u*w/m,y+(mounted?.023:0)+Math.max(-.04,level*h),b+v*w/m]
    }
    return {a,b,y,h,point}
  }
  const count=Math.ceil(span/.52)
  let last=frame(0)
  for(let i=1;i<=count;i++){
    const next=frame(span*i/count)
    for(const sign of [-1,1]){
      const a=last.point(sign,-.04,-.025),b=next.point(sign,-.04,-.025)
      const c=next.point(sign,.61,-.025),d=last.point(sign,.61,-.025)
      if(sign>0)quad(a,b,c,d,'#584c42')
      else quad(b,a,d,c,'#635748')
    }
    if(mounted&&Math.max(last.h,next.h)>.085){
      const u=next.a-last.a,v=next.b-last.b,w=Math.hypot(u,v)/2+.014
      for(const [lo,hi] of [[0,.52],[.52,1]]){
        const [a,,b]=next.point(1,lo)
        const bottom=offset.y+Math.min(last.y+lo*last.h,next.y+lo*next.h)
        const top=offset.y+Math.max(last.y+hi*last.h,next.y+hi*next.h)+.025
        // The upright stones slope from the crest to the .62 course.
        // Keep the crest height and the lower swept wall unchanged.
        const rise=hi===1?.38*Math.min(last.h,next.h):0
        const contact=rise?{noGrip:true,ridge:'x',rise}:{noGrip:true}
        store.add(solid(offset.x+(last.a+next.a)/2,offset.z+(last.b+next.b)/2,
          w,Math.hypot(a-next.a,b-next.b),-Math.atan2(v,u),bottom,top-rise,'smooth',contact))
      }
    }
    last=next
  }
  // Three offset courses. The inset bevels catch the light on each block.
  for(const sign of [-1,1])for(let row=0;row<3;row++){
    let d=0
    while(d<span){
      const end=Math.min(span,d+.235+.28*random())
      const f=frame(d),g=frame(end),r=.006+.019*random()
      const low=row*.2+.007,high=low+.181+.012*random()
      const a=f.point(sign,low,r),b=g.point(sign,low,r)
      const c=g.point(sign,high,r),e=f.point(sign,high,r)
      const tint=tones[Math.floor(random()*tones.length)]
      if(sign>0)quad(a,b,c,e,tint)
      else quad(b,a,e,c,tint)
      const p=f.point(sign,high+.016,-.028),q=g.point(sign,high+.016,-.028)
      if(sign>0)quad(e,c,q,p,'#cabcaa')
      else quad(c,e,p,q,'#cabcaa')
      d=end+.008
    }
  }
  // Upright coping stones, narrow at the ridge. Vary the split face and
  // ridge height. Keep the count independent of the map sampling density.
  let left=frame(0)
  for(let i=1;i<=700;i++){
    const right=frame(span*i/700),h=.984+.026*random()
    const a=left.point(0,h),b=right.point(0,h-.014)
    const tint=tones[Math.floor(random()*tones.length)]
    for(const sign of [-1,1]){
      const d=left.point(sign,.592,.017),c=right.point(sign,.59,.012)
      const p=left.point(sign,.622,.021),q=right.point(sign,.626,.019)
      if(sign>0){
        quad(d,c,q,p,'#766653')
        quad(p,q,b,a,tint)
      }else{
        quad(c,d,p,q,'#766653')
        quad(q,p,a,b,tint)
      }
    }
    tri(left.point(-1,.59,.014),left.point(1,.59,.014),a,'#6b5947')
    left=right
  }
}

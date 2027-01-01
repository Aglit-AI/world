// Malecón at Mina. © OpenStreetMap contributors, ways 24847357 and
// 1320442572, node 12219201574. OpenFreeMap 20261227, 14/3402/7233.
// T3 adaptation of the Sydney walk surface rule. Courses, wave pattern
// and dimensions inferred. Leave the bronze and its plinth to magueyArt.
import {preserved} from "../handmade.js"

function contains(paths,x,z){
  let inside=false
  for(const ring of paths){
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i], [c,d]=ring[j]
      if((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b))inside=!inside
    }
  }
  return inside
}

function promenade(ctx,paths,x,z,angle){
  ctx.beginPath()
  for(const ring of paths){
    if(!ring.length)continue
    ctx.moveTo(...ring[0])
    for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i])
    ctx.closePath()
  }
  ctx.clip("evenodd")
  ctx.translate(x,z)
  ctx.rotate(angle)
  // Set the joints into the streamed pavement itself, including at cell seams.
  ctx.fillStyle="#988779"
  ctx.fillRect(-18,-2,36,4)
  for(let i=0;i<36;i++){
    const t=i-18
    for(const side of [-1,1]){
      ctx.fillStyle=i%3?"#d9c8ae":"#cdbda6"
      ctx.fillRect(t+.03,side<0?-1.95:.03,.94,1.92)
      ctx.fillStyle="#635e55"
      ctx.fillRect(t+.02,side<0?-1.95:1.73,.96,.22)
    }
  }
  // Twin stone ribbons curl towards one another along the walking axis.
  for(const side of [-1,1]){
    ctx.beginPath()
    ctx.moveTo(-18,side*.77)
    for(let t=-18;t<18;t+=6){
      ctx.bezierCurveTo(t+1,side*.02,t+2,side*.02,t+3,side*.77)
      ctx.bezierCurveTo(t+4,side*1.52,t+5,side*1.52,t+6,side*.77)
    }
    for(const [width,tone] of [[.38,"#f1e2c8"],[.22,"#574f47"]]){
      ctx.lineWidth=width
      ctx.strokeStyle=tone
      ctx.stroke()
    }
  }
}

export function apply(data,frame,key,i,j){
  if(i!==3402||j!==7233)return
  const [x,z]=frame.position(20.60975977,-105.23524313)
  const [a,b]=frame.position(20.6091291,-105.2356835)
  const [c,d]=frame.position(20.6099775,-105.2350911)
  const angle=Math.atan2(d-b,c-a)
  for(const {plaza} of data.cells.get(key(x,z))?.sites??[]){
    if(!plaza?.atGrade||plaza.finish||preserved(plaza)||plaza.authored||
       plaza.surface==="unpaved"||!contains(plaza.paths,x,z))continue
    plaza.finish=ctx=>promenade(ctx,plaza.paths,x,z,angle)
    return
  }
}

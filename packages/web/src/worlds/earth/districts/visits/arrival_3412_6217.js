// Cirrus ramp walk. © OpenStreetMap contributors, OpenFreeMap
// 20261220_080001_pt 14/3412/6217. T3: fitted edge courses and joints
// adapted from the segmented concrete nosing in arrival_3677_7295.
// The path is mapped. The concrete section and joint pitch are inferred.
import {preserved} from "../handmade.js"

const walk=[[726,3695],[721,3750],[706,3797],[687,3828],[457,4095]]

export function apply(data,frame,key,i,j){
  if(i!==3412||j!==6217)return
  const unit=frame.span/4096
  const points=walk.map(([u,v])=>[(i-frame.ox)*frame.span+unit*u,(j-frame.oz)*frame.span+unit*v])
  for(const cell of data.cells.values()){
    const runs=[]
    for(const seg of cell.roads){
      const [x,z,dx,dz,w]=seg,road=seg.road
      if(w!==2.3||road?.kind!=="footway"||road.drivable||seg[7]||seg.deck||
         seg.authored||road.authored||preserved(seg)||preserved(road))continue
      const len=Math.hypot(dx,dz)
      if(!(len>.05))continue
      for(let k=1;k<points.length;k++){
        const [a,b]=points[k-1],[u,v]=points[k]
        const span=Math.hypot(u-a,v-b),c=(u-a)/span,s=(v-b)/span
        const along=(x-a)*c+(z-b)*s
        if(Math.abs((x-a)*s-(z-b)*c)>.02||Math.abs(dx*s-dz*c)>.01||
           along<len/2-.02||along>span-len/2+.02)continue
        // Leave crossing clearance and limit detail to 48 m along the return.
        if(k===1&&along<4||k===4&&along>48)break
        runs.push({x,z,c,s,len,start:along-len/2,end:span-along-len/2})
        break
      }
    }
    if(!runs.length)continue
    const {x,z}=runs[0],id="cirrus-walk-"+x+"-"+z
    if(cell.sites.some(site=>site.id===id))continue
    cell.sites.push({id,x,z,kind:"monument",coverageTier:3,
      draw(site,ground,{tri}){
        for(const run of runs)course(run,ground.pavingBase??ground,tri)
      }})
  }
}

function course({x,z,c,s,len,start,end},ground,tri){
  // Positive offset is the ramp side. Leave relief at direction changes.
  const left=-len/2+(start<.03 ? .19 : 0),right=len/2-(end<.03 ? .19 : 0)
  if(right-left<.1)return
  function point(t,d,h){
    const u=x+c*t+s*d,v=z+s*t-c*d
    return [u,ground(u,v)+.082+h,v]
  }
  function strip(a,b,d,h,e,r,color){
    const A=point(a,d,h),B=point(b,d,h),C=point(b,e,r),D=point(a,e,r)
    tri(A,B,C,color)
    tri(A,C,D,color)
  }
  // Two panels per terrain segment. Keep the centre clear and the
  // rolled edge inside the existing path, with no new collision.
  const mid=(left+right)/2
  for(const [a,b] of [[left+.012,mid-.012],[mid+.012,right-.012]]){
    strip(a,b,.89,.004,.93,.045,"#948f85")
    strip(a,b,.93,.045,1.09,.045,"#cec7ba")
    strip(a,b,1.09,.045,1.13,-.03,"#918b82")
    strip(a,b,-1.12,.009,-.98,.009,"#b8b1a5")
  }
  strip(mid-.016,mid+.016,-.98,.008,.89,.008,"#847f75")
}

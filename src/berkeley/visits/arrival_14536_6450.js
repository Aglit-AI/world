// Faret Tachikawa, Water, Floating Around. OpenStreetMap contributors,
// OpenFreeMap 20261227_080001_pt 14/14536/6450. Two mapped footways.
// T3 inferred split stone courses and edge inlays. No change to the bronzes.
import {preserved} from "../handmade.js"

export function apply(data,frame,key,i,j){
  if(i!==14536||j!==6450)return
  const unit=frame.span/4096
  const a=(i-frame.ox)*frame.span+3611*unit
  const b=(j-frame.oz)*frame.span+2145*unit
  for(const cell of data.cells.values()){
    if(cell.sites.some(s=>s.type==="faretCourses"))continue
    const runs=[]
    for(const seg of cell.roads){
      const [x,z,dx,dz,w]=seg,r=seg.road
      if(r?.kind!=="footway"||r.drivable||w!==2.3||seg[7]||seg.deck||
         r.authored||seg.authored||preserved(seg)||preserved(r))continue
      const east=Math.abs(z-b)<.02&&Math.abs(dz)<.01
      if(!east&&(Math.abs(x-a)>.02||Math.abs(dx)>.01))continue
      const t=east?x-a:z-b,half=Math.hypot(dx,dz)/2
      const end=(east?77:32)*unit
      if(t-half<-.02||t+half>end+.02)continue
      const lo=Math.max(t-half,east?0:1.1),hi=Math.min(t+half,end-.15)
      if(hi-lo>.04)runs.push({east,lo,hi,x,z})
    }
    if(!runs.length)continue
    const {x,z}=runs[0]
    cell.sites.push({kind:"monument",type:"faretCourses",x,z,coverageTier:3,
      draw(site,ground,{quad}){
        const grade=ground.pavingBase??ground
        for(const {east,lo,hi} of runs){
          function point(t,w){
            const u=a+(east?t:-w),v=b+(east?w:t)
            return [u,grade(u,v)+.098,v]
          }
          // Continuous bond across cell boundaries, with paired dark headers.
          for(let k=Math.floor(lo/.72);k*.72<hi;k++){
            const l=Math.max(lo,k*.72+.009),h=Math.min(hi,(k+1)*.72-.009)
            if(h-l<.01)continue
            function flag(p,q,color){
              quad(point(l,p),point(l,q),point(h,q),point(h,p),color)
            }
            const seam=k%2?.27:-.27
            flag(-1.07,-.91,k%6<2?"#585958":"#888680")
            flag(-.89,seam-.009,k%3?"#c3bbae":"#b5ada1")
            flag(seam+.009,.89,k%4?"#b9b3aa":"#cbc4b9")
            flag(.91,1.07,k%6<2?"#585958":"#888680")
          }
        }
      }})
  }
}

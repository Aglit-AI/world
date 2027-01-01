import {installed,replaceDefault} from '../outline.js'

// Shattuck at Parker. OSM contributors, way 43046076. March 2025
// storefront. Bay widths, roof equipment and rear finish are inferred.
// 43046089: newer aerial shows construction. Retain the site fallback.
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const corners=[[2751,8642],[5482,8915],[5514,8696],[5750,6800],[4099,6458],[3061,6238]]
    .map(([a,b])=>frame.position(37.862+a/1e7,-122.266-b/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(!ring||ring.length>9||ring.length<4)continue
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<1.05
    if([0,1,3,5].every(k=>ring.some(p=>near(p,corners[k])))&&
      ring.every(p=>corners.some(q=>near(p,q))))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const [{cell,h}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||
    h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
    h.mappedCanopy||h.mappedPost||h.entryId||h.rim.length!==1||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const ring=h.rim[0]
  const pts=ring.slice(0,ring.length-Number(ring.length>1&&ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1]))
  const edges=pts.map(([x,z],k)=>{
    const [u,v]=pts[(k+1)%pts.length],L=Math.hypot(u-x,v-z)
    const side=[0,5].find(n=>Math.hypot((x+u-corners[n][0]-corners[(n+1)%6][0])/2,
      (z+v-corners[n][1]-corners[(n+1)%6][1])/2)<1.5)
    return {x,z,L,c:(u-x)/L,s:(v-z)/L,side}
  })
  if(edges.some(e=>e.L<.3)||edges.filter(e=>e.side!=null).length!==2)return
  const dir=Math.sign(edges.reduce((a,e)=>a+e.L*(e.x*e.s-e.z*e.c),0))
  const height=6.1
  function blockedAt(X,Z){
    return edges.some(({x,z,c,s,L,side})=>{
      const t=(X-x)*c+(Z-z)*s,d=dir*((X-x)*s-(Z-z)*c)
      if(side===0&&Math.abs(t-L/2)<1.15)return Math.abs(t-L/2)>.88&&d>-.92&&d<.2
      return t>=-.15&&t<=L+.15&&Math.abs(d)<.21
    })
  }
  function draw(b,{box,tri,ground}){
    const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
    const brick='#ab6047',iron='#302e30',navy='#172d42'
    for(const y of [0,H]){
      const v=pts.map(([x,z])=>[x,base+y,z])
      for(let k=2;k<v.length;k++){
        const [a,d]=dir>0?[v[k],v[k-1]]:[v[k-1],v[k]]
        tri(v[0],a,d,y?'#bcb9af':'#948677')
      }
    }
    for(const {x,z,c,s,L,side} of edges){
      const put=(t,y,d,w,h,r,col)=>box(x+c*t+dir*s*d,base+y,z+s*t-dir*c*d,w,h,r,-Math.atan2(s,c),col)
      const band=(y,h,d,r,col)=>put(L/2,y,d,L+.03,h,r,col)
      band(H+.21,.44,0,.25,brick)
      band(H+.46,.08,0,.32,'#d4af95')
      if(side==null){band((H-1)/2,H+1,0,.24,'#c8ae97');continue}
      band((H+3.15)/2,H-3.15,0,.28,brick)
      for(let k=0;k<9;k++)band(4.18+k*.23,.017,.144,.014,'#90533e')
      for(let k=0;k<7;k++)band(4.18-k*.14,.17,.16+k*.17,.21,navy)
      band(3.13,.31,1.21,.07,'#102238')
      const N=side===0?9:6,W=L/N
      for(let k=0;k<N;k++){
        const t=(k+.5)*W
        put(t-W/2,(3.2-1)/2,0,.39,4.2,.42,brick)
        put(t+W/2,1.1,0,.39,4.2,.42,brick)
        if(side===0&&k===4){
          for(const sign of [-1,1])put(t+sign*(W/2-.31),1.52,-.45,.31,3.26,1.12,iron)
          const grade=ground(x+c*t,z+s*t)-base
          put(t,grade-.055,-.45,W-.64,.11,1.05,'#aaa49c')
          put(t,2.93,-.8,W-.64,.48,.09,'#354852')
          continue
        }
        put(t,-.15,0,W-.36,1.7,.26,brick)
        put(t,1.93,0,W-.38,2.46,.09,k%2?'#34494d':'#425659')
        for(const f of [-.5,0,.5])put(t+f*(W-.45),1.93,.08,.075,2.46,.1,iron)
        for(const y of [.72,2.65,3.13])put(t,y,.09,W-.34,.092,.15,iron)
        put(t,.65,.11,W-.33,.09,.31,'#d69c78')
      }
      if(side===0)for(const t of [6,18,24]){
        put(t,H+.31,-8,1.7,.62,1.33,'#908e86')
        put(t,H+.65,-8,1.78,.08,1.41,'#e4dfd6')
      }
    }
  }
  replaceDefault(cell,h,{id:'shattuckParker43046076',height,draw,blockedAt})
}

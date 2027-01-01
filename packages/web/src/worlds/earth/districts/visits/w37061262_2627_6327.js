// EFTO-4241. OSM contributors (ODbL), durantBuildings.js, metres in frame.
// 2519 Durant: Gordon Commercial and SFGATE frontage photos. Bancroft:
// July 2024 Street View lnUPgngqcvru52qlL--0fw. Google aerial 37.868395,-122.25817.
// Heights, setbacks, roof equipment and subdivision of glass are estimates.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const iron='#282c2e', cedar='#cb873d', oxide='#a24c32', green='#226454'
const stone='#b5b1a9', navy='#253354', cap='#cdcac1'
const sites=[
  [37061262,4.25,[[10299,8127],[13854,7391],[14147,9594],[14250,10391],
    [10705,11125],[10536,9816],[11312,9656],[13052,9296],[12996,8856],
    [11255,9216],[10461,9381]]],
  [41746152,6.15,[[17119,4735],[17653,8852],[16058,9201],[14147,9594],
    [13854,7391],[13629,5621],[13608,5467]]]
]
function reserved(h){
  return preserved(h)||h.authored||h.draw||h.model||h.campusArt||h.plan||
    h.claimed||h.reserved||h.hidden||h.owner||h.part||h.edited||h.profile||
    h.mappedEntry||h.anchor||h.fittings?.length||h.lift||h.styleInfo?.spec||
    h.rim?.length!==1||h.levels>1||h.height>11||h.tiered||h.planOnly||h.reviewedShell||h.surveyHeight||h.colonnade||
    h.mappedCanopy||h.mappedPost||h.entryId||h.doors?.length||h.entry||h.arrivalDoor||
    (h.detailTier!=null&&h.detailTier!==4)||(h.coverageTier!=null&&h.coverageTier!==4)
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
  for(const [way,H,coords] of sites){
    const north=way===41746152
    const p=coords.map(([a,b])=>frame.position(37.867+a/1e7,-122.259+b/1e7))
    // OpenFreeMap z14 tile 2627/6327 simplifies the two OSM outlines.
    // Identify every vertex on its 4096 grid, including the courtyard cut.
    const grid=north?[[3599,1450],[3676,1438],[3689,1520],[3612,1533]]:
      [[3662,1611],[3648,1527],[3704,1518],[3718,1602],
       [3694,1606],[3684,1546],[3676,1548],[3685,1608]]
    function sameOutline(r,points,tolerance){
      return r.length===points.length&&points.every(([x,z])=>
        r.some(([a,b])=>Math.hypot(x-a,z-b)<tolerance))
    }
    const tile=grid.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,
      (j-frame.oz+z/4096)*frame.span])
    const matches=[...houses].filter(h=>!reserved(h)&&
      (sameOutline(h.rim[0],p,.85)||sameOutline(h.rim[0],tile,.12)))
    if(matches.length!==1)continue
    const h=matches[0],id='southside/durant-court/'+way
    const owners=[...data.cells.values()].filter(c=>c.houses.includes(h))
    if(owners.length!==1)continue
    // Use the survey for the roof, walls and interior door coordinates.
    const ring=p
    const edges=ring.map(([u,v],k)=>{
      const [X,Z]=ring[(k+1)%ring.length],L=Math.hypot(u-X,v-Z)
      const C=(u-X)/L,S=(v-Z)/L,yaw=-Math.atan2(S,C)
      const style=north?(k===0?'bancroft':null):
        k===4||k===10?'durant':k>=5&&k<=9?'court':null
      const bank=style==='bancroft',front=style==='durant'
      const depth=bank?.64:front?.39:style?.17:0
      const bays=bank?4:front||!style?1:Math.max(1,Math.round(L/5.7))
      const W=L/bays
      const gapAt=k=>bank?(k===2?2.7:0):front||!style?0:1.42
      return {X,Z,L,C,S,yaw,style,bank,front,depth,bays,W,gapAt}
    })
    function blockedAt(x,z){
      return edges.some(({X,Z,L,C,S,depth,W,gapAt})=>{
        const t=(x-X)*C+(z-Z)*S,d=(z-Z)*C-(x-X)*S
        if(t<0||t>L||d<-.13||d>depth+.12)return false
        const k=Math.floor(t/W),a=t-k*W
        return a<.16||a>gapAt(k)+.06
      })
    }
    function draw(b,kit){
      const {T,tri}=kit,base=b.base
      const polygon=b.rim[0].map(([x,z])=>new T.Vector2(x,z))
      const vertex=(i,y)=>[polygon[i].x,y,polygon[i].y]
      for(const [a,c,d] of T.ShapeUtils.triangulateShape(polygon,[])){
        tri(vertex(a,base+H),vertex(d,base+H),vertex(c,base+H),north?'#aaa9a3':'#ddd9ce')
        tri(vertex(a,base+H-.14),vertex(c,base+H-.14),vertex(d,base+H-.14),cap)
      }
      for(const {X,Z,L,C,S,yaw,style,bank,front,depth,bays,W,gapAt} of edges){
        const at=(t,d,y)=>[X+C*t-S*d,base+y,Z+S*t+C*d]
        function block(t,d,y,w,D,r,col){
          const [A,B,F]=at(t,d,y)
          kit.box(A,B,F,w,r,D,yaw,col)
        }
        block(L/2,-.085,H+.09,L,.21,.2,cap)
        if(!style){
          block(L/2,-.09,H/2,L,.18,H,north?stone:'#b99a71')
          block(L/2,-.09,.21,L,.22,.42,'#847b70')
          continue
        }
        const top=bank?3.06:2.85,paint=bank?stone:cedar
        block(L/2,depth/2,(top+H)/2,L,depth+.06,H-top,paint)
        if(!bank)for(let k=1;k<8;k++)
          block(L/2,depth+.04,top+k*.16,L,.025,.021,'#94562c')
        for(let k=0;k<bays;k++){
          const left=k*W
          // Full-height reveals return to the existing threshold, never add a door leaf.
          const gap=gapAt(k)
          const start=left+gap+.13,end=left+W-.13
          block(end+.065,depth/2,top/2,.13,depth+.08,top,bank?stone:iron)
          block(left+.065,depth/2,top/2,.13,depth+.08,top,bank?stone:iron)
          if(gap)block(start-.05,depth/2,top/2,.1,depth,top,iron)
          const count=Math.ceil((end-start)/1.75),w=(end-start)/count
          for(let n=0;n<count;n++){
            const t=start+(n+.5)*w
            block(t,depth-.055,top/2,w,.10,top,iron)
            block(t,depth+.01,1.37,w-.075,.05,2.14,n%2?'#425960':'#394d53')
            block(t,depth+.01,(top+2.53)/2,w-.075,.05,top-2.56,'#65777b')
            block(t,depth+.04,.25,w,.15,.09,cap)
          }
          if(!bank&&!front){
            block(left+.26,.54,3.8,.16,1.14,.21,oxide)
            block(left+.26,1.04,3.99,.17,.19,.54,oxide)
          }
        }
        if(bank||front){
          const fabric=bank?navy:green,reach=bank?1.92:1.37
          const high=bank?5.15:4.21,low=top+.42
          const A=at(0,depth,high),B=at(L,depth,high)
          const D=at(0,reach,low),E=at(L,reach,low)
          kit.quad(A,D,E,B,fabric)
          kit.quad(B,E,D,A,fabric)
          block(L/2,reach,low-.21,L,.09,.42,fabric)
          for(const t of [0,L]){
            const F=at(t,depth,low),G=at(t,depth,high),J=at(t,reach,low)
            tri(F,G,J,fabric)
            tri(F,J,G,fabric)
          }
        }
        if(bank){
          for(const t of [L*.26,L*.72]){
            block(t,-17,H+.2,3.4,13,.4,stone)
            for(let k=0;k<6;k++)block(t,-12-k*2,H+.44,3.14,1.83,.12,'#64707a')
          }
          block(L*.52,-23,H+.56,2.9,3.7,1.12,'#908d85')
        }
      }
    }
    const shell=replaceDefault(owners[0],h,{id,height:H,draw,blockedAt})
    Object.assign(shell,{rim:[ring],levels:1,shape:'flat',pitched:false,roofHeight:0})
  }
}

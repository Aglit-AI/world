// Oxford at Cedar. OSM ways 440425606–608 (© OpenStreetMap contributors).
// Google aerial and March 2025 street panorama Fg85qBL8dxQLiQyf5nk7pw.
// Rear and side bays, trim, concealed entrances, heights and planting depths inferred.
import {installed,replaceDefault} from '../outline.js'

const homes=[
  [440425606,1600,'#e7e6dd','#686966',[[5951,1217],[6022,110],[5260,32],[5189,1138]]],
  [440425607,1608,'#ac5043','#858a91',[[5026,1287],[5124,-105],[4236,-206],[4138,1186]]],
  [440425608,1612,'#efe9db','#a1755c',[[3956,1830],[4057,5],[2988,-90],[2919,1157],[3192,1181],[3160,1759]]]
]

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [way,no,paint,roof,coords] of homes){
    const corners=coords.map(([a,b])=>frame.position(37.878+a/1e7,-122.267-b/1e7))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const ring=h.rim[0]
      if(ring.length!==corners.length)continue
      const points=corners.map(([x,z])=>ring.find(([u,v])=>Math.hypot(x-u,z-v)<.85))
      if(points.every(Boolean)&&new Set(points).size===points.length)hits.push({cell,h,points})
    }
    if(hits.length!==1)continue
    const [{cell,h,points}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
       h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.front?.entrance!=null||h.interior||h.interiorMap||
       h.rooms?.length||h.doors?.length||h.reconstruction||h.residence||h.heritage||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const red=no===1608,corner=no===1600
    const edges=points.map(([x,z],n)=>{
      const [u,v]=points[(n+1)%points.length],L=Math.hypot(u-x,v-z)
      const a=(u-x)/L,b=(v-z)/L
      return {x,z,a,b,L,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
    })
    const front=edges[1],door=front.L*(corner?.32:red?.3:.26)
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,a,b,L},n)=>{
        const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
        if(n===1&&Math.abs(s-door)<.62)
          return Math.abs(s-door)>.52&&d>-.53&&d<.14
        return s>-.12&&s<L+.12&&Math.abs(d)<.17
      })
    }
    function draw(B,{box,tri,ground,glassSheet}){
      const base=B.base,top=B.eave-(red?2:1.65),floor=base+.48
      const cream='#f3ebd6',wood=corner?'#657c69':'#82664b'
      const [cx,cz]=front.at(front.L*.49,-(corner?4.8:red?6:7.6))
      const peak=[cx,B.eave,cz]
      for(const [n,{at,L,a,b}] of edges.entries()){
        const yaw=Math.atan2(-b,a),face=n===1
        function put(s,d,y,w,h,t,c){
          const [x,z]=at(s,d)
          if(w>0&&h>0)box(x,y+h/2,z,w,h,t,yaw,c)
        }
        const terrain=(s,d)=>ground(...at(s,d))
        const low=Math.min(base,terrain(0,0),terrain(L,0))-.35
        const middle=floor+2.91
        const openings=[]
        if(face){
          openings.push([door-.59,door+.59,floor,floor+2.25])
          for(const sign of [-1,1]){
            put(door+sign*.59,-.21,floor,.11,2.25,.65,wood)
            put(door+sign*.66,.13,floor,.1,2.38,.12,cream)
          }
          put(door,-.21,floor+2.22,1.36,.16,.72,cream)
          put(door,-.22,floor-.1,1.21,.1,.72,wood)
          put(door-.48,-.94,floor,.09,2.2,1.01,'#453d34')
          put(door,.42,floor+2.4,1.68,.13,.97,wood)
          const rise=(floor-terrain(door,1.22))/4
          for(let k=0;k<4;k++){
            const d=.24+k*.31,y=terrain(door,d)-.09
            put(door,d,y,1.55,floor-k*rise-y,.33,'#afa89c')
            for(const side of [-1,1]){
              put(door+side*.74,d,floor-k*rise,.045,.86,.045,'#454744')
              put(door+side*.74,d,floor-k*rise+.82,.065,.07,.35,'#454744')
            }
          }
        }
        if(red)put(L/2,.105,middle-.07,L,.13,.09,cream)
        function windowBay(s,y,w,height,wide){
          const panes=wide?5:2
          const left=s-w/2,right=s+w/2
          openings.push([left,right,y,y+height])
          const sill=t=>{const [x,z]=at(t,-.025);return [x,y,z]}
          glassSheet(sill(left),sill(right),height)
          for(const edge of [left-.04,right+.04])put(edge,.055,y,.08,height,.19,cream)
          put(s,.055,y+height,w+.16,.09,.19,cream)
          if(wide&&!corner){
            for(const side of [-1,1])put(s+side*w*.39,.005,y+height*.87,w*.22,.033,.055,cream)
          }else put(s,.005,y+height*.7,w,.035,.055,cream)
          for(let q=1;q<panes;q++){
            const f=wide?[0,.11,.22,.78,.89][q]:.5
            put(s+w*(f-.5),.005,y,.038,height,.055,cream)
          }
          put(s,.085,y-.13,w+.36,.13,.4,cream)
          if(red&&wide){
            put(s,.19,y-.24,w+.43,.14,.5,cream)
            for(const f of [-.42,-.18,.18,.42])put(s+w*f,.23,y-.48,.15,.25,.34,wood)
          }
          if(corner&&!wide)for(const f of [-1,1])put(s+f*(w/2+.24),.14,y,.29,height,.09,wood)
        }
        for(const upper of [false,true]){
          const y=(upper?middle:floor)+.71
          if(face){
            windowBay(L*(red&&upper?.56:.68),y,L*(corner?.31:red&&upper?.29:.37),1.5,true)
            if(upper&&!red)windowBay(door,y,1.14,1.44,false)
            else if(red&&!upper)windowBay(1.02,y,1.02,1.13,false)
          }else if(L>3){
            const count=Math.max(1,Math.floor(L/3.4))
            for(let k=0;k<count;k++)windowBay((k+.5)*L/count,y,1.23,1.38,false)
          }
        }
        // Divide each wall at the sill and head elevations, then fill only solid spans.
        openings.sort((a,b)=>a[0]-b[0])
        const cuts=[...new Set([low,middle,top,...openings.flatMap(o=>o.slice(2))])].sort((a,b)=>a-b)
        for(let k=1;k<cuts.length;k++){
          const bottom=cuts[k-1],end=cuts[k]
          let start=0
          function solid(stop){
            if(stop<=start)return
            const mid=(start+stop)/2,width=stop-start
            put(mid,0,bottom,width,end-bottom,.2,red&&bottom>=middle?'#e7ded0':paint)
            if(corner)for(let h=floor;h<end;h+=.24){
              if(h>=bottom&&h+.019<=end)put(mid,.105,h,width,.019,.03,'#c5c8c1')
            }
          }
          for(const [left,right,sill,head] of openings){
            if(head<=bottom||sill>=end)continue
            solid(left)
            start=Math.max(start,right)
          }
          solid(L)
        }
        const vertex=(s,d,y)=>{const [x,z]=at(s,d);return [x,y,z]}
        put(L/2,.12,top-.16,L+.45,.18,.49,cream)
        tri(vertex(-.22,.22,top),vertex(L+.22,.22,top),peak,roof,true)
        tri(vertex(0,0,floor-.06),vertex(L,0,floor-.06),[cx,floor-.06,cz],'#93806a',true)
        tri(vertex(0,0,middle),vertex(L,0,middle),[cx,middle,cz],'#b69e83',true)
        if(!face)continue
        if(red){
          const g=vertex(L*.58,.19,top+1.09)
          tri(vertex(L*.24,.19,top-.16),vertex(L*.92,.19,top-.16),g,'#e7ded0',true)
          for(const f of [.24,.92])tri(vertex(L*f,.19,top),g,peak,roof,true)
        }
        const depth=corner?4.9:red?3.41:3.28
        for(let k=0;k<10;k++){
          const d=(k+.5)*depth/10
          for(const [l,r] of [[0,door-.85],[door+.85,L]]){
            const s=(l+r)/2
            put(s,d,terrain(s,d)-.105,r-l,.125,depth/10+.015,red?'#69784c':'#889754')
          }
          if(d>1.23)put(door,d,terrain(door,d)-.094,1.7,.129,depth/10+.02,'#bbb4a8')
        }
        for(let k=0;k<L-.35;k+=.44){
          const s=k+.22,d=depth-.47
          if(Math.abs(s-door)<1.12)continue
          const y=terrain(s,d)
          if(corner){
            put(s,d,y,.08,.91,.08,cream)
            for(const h of [.23,.69])put(s,d,y+h,.46,.07,.06,cream)
          }
          if(red||corner||s>L*.69){
            put(s,d-.38,y-.06,.56,.57+.11*Math.sin(k*7),.66,'#435836')
            put(s,d-.37,y+.36,.49,.24+.1*Math.cos(k*4),.52,'#627642')
          }
        }
        if(red||corner){
          const s=red?L*.155:L*.84,d=depth-.98,y=terrain(s,d)
          const [x,z]=at(s,d)
          // Tapered trunk, branch forks and overlapping faceted leaf clusters.
          function limb(p,q,r,t,c){
            for(let k=0;k<7;k++){
              const v=(point,j,w)=>[point[0]+Math.cos(j*2*Math.PI/7)*w,point[1],point[2]+Math.sin(j*2*Math.PI/7)*w]
              tri(v(p,k,r),v(p,k+1,r),v(q,k,t),c,true)
              tri(v(q,k,t),v(p,k+1,r),v(q,k+1,t),c,true)
            }
          }
          const scale=red?1:.68
          limb([x,y-.21,z],[x+.16,y+5*scale,z],.39*scale,.2*scale,'#665444')
          for(let k=0;k<8;k++){
            const angle=k*2.4,u=Math.cos(angle),v=Math.sin(angle)
            const X=x+u*scale*2,Z=z+v*scale*2,H=y+(6.5+k*.52)*scale
            limb([x+.11,y+3.4*scale,z],[X,H,Z],.14*scale,.045,'#665444')
            for(let m=0;m<8;m++){
              const rim=j=>[X+2.1*scale*Math.cos(j*Math.PI/4),H+.27*Math.sin(j*4),Z+1.9*scale*Math.sin(j*Math.PI/4)]
              tri(rim(m),rim(m+1),[X,H+2.25*scale,Z],k%2?'#556b42':'#708052',true)
              tri(rim(m),rim(m+1),[X,H-1.41*scale,Z],'#405736',true)
            }
          }
        }
      }
    }
    replaceDefault(cell,h,{id:'oxford'+way,height:red?8.84:8.38,draw,blockedAt})
  }
}

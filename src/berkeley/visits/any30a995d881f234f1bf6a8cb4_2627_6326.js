// Hawthorne Terrace at Vine. March 2025 Street View, facing east at
// 37.88118, 37.880992 and 37.88092. Esri imagery 19/202452/84086.
// Heights, rear walls, pitches, planting and concealed bays inferred.
// Rings start at the north street corner and run south, then uphill.
import {replaceDefault, installed} from '../outline.js'

const sites = [
  [1158939267, [[2858,2597],[2860,2612],[2871,2610],[2869,2596]], 2.95],
  [827135511, [[2861,2626],[2867,2652],[2884,2649],[2879,2623]], 5.85],
  [827135474, [[2861,2655],[2864,2671],[2879,2668],[2876,2652]], 3.18]
]

export function apply(data,frame,key,i,j) {
  if (i!==2627 || j!==6326) return
  sites.forEach(([id,ring,height],kind)=>{
    const pts=ring.map(([u,v])=>frame.position(
      Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,
      (i+u/4096)*360/16384-180))
    const matches=[]
    for(const cell of data.cells.values()) for(const h of cell.houses){
      const r=h.rim?.[0]
      if(h.rim?.length===1 && r.length===4 &&
        pts.every(([x,z])=>r.some(([u,v])=>Math.hypot(u-x,v-z)<.56))) matches.push({cell,h})
    }
    if(matches.length!==1)return
    const [{cell,h}]=matches
    if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.planOnly||h.interior||h.interiorMap||h.rooms?.length||
      h.doors?.length||h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const north=kind===0, upper=kind===1, pale=kind===2
    const [A,B,C,D]=pts
    const W=Math.hypot(B[0]-A[0],B[1]-A[1]), a=(B[0]-A[0])/W, b=(B[1]-A[1])/W
    const depth=((D[0]+C[0]-A[0]-B[0])*b-(D[1]+C[1]-A[1]-B[1])*a)/2
    const pos=(s,t)=>[A[0]+s*a+t*b,A[1]+s*b-t*a]
    // The three street elevations have closed garage doors. Leave both side walks open.
    function blockedAt(x,z){
      const s=(x-A[0])*a+(z-A[1])*b,t=(x-A[0])*b-(z-A[1])*a
      return s>=-.06 && s<=W+.06 && t>=-.06 && t<=depth+.06
    }
    function draw(build,{box,tri,ground}){
      const base=build.base, H=build.eave-base, yaw=Math.atan2(-b,a)
      function part(s,t,y,w,d,h,c){
        const [x,z]=pos(s,t)
        box(x,base+y,z,w,h,d,yaw,c)
      }
      const grade=(s,t)=>ground(...pos(s,t))-base
      const siding=['#654732','#313744','#d6d3c4'][kind]
      const edge=['#392d24','#b5a989','#474d51'][kind]
      const low=Math.min(-.24,grade(0,0)-.21,grade(W,0)-.21)
      const mid=W/2
      part(mid,depth/2+.1,(H+low)/2,W,depth-.2,H-low,siding)
      const count=north?2:upper?5:1, span=W/count, opening=span-(pale?2.1:upper?.46:.34)
      const lintel=north?2.34:upper?2.38:2.48
      const frame=upper?'#ddd8cc':siding
      part(mid,.09,(lintel+H)/2,W,.24,H-lintel,siding)
      for(let n=0;n<=count;n++){
        const w=(span-opening)*(n===0||n===count?.5:1)
        part(n===0?w/2:n===count?W-w/2:n*span,.09,(lintel+low)/2,w,.22,lintel-low,frame)
      }
      for(let n=0;n<count;n++){
        const s=span*(n+.5), floor=Math.min(.1,grade(s,0)-.03)
        part(s,.174,(lintel+floor)/2,opening,.07,lintel-floor,'#241f21')
        const panels=pale?4:north?13:5
        for(let k=0;k<panels;k++){
          const w=(opening-.1)/panels,u=s+(k+.5-panels/2)*w
          part(u,.117,(lintel+floor)/2,w-.016,.05,lintel-floor-.09,
            north?(k%3?'#503429':'#604334'):pale?'#414d54':'#343344')
          if(pale){
            for(let p=-1;p<=1;p++)part(u+p*w*.28,.082,.93,w*.24,.04,1.36,'#35414a')
            for(let p=0;p<4;p++)for(let q=0;q<2;q++)
              part(u+(p-1.5)*w*.208,.078,1.91+q*.246,w*.168,.04,.202,'#a3b8ba')
          }
        }
        if(north){
          const v=(ds,dy)=>{const [x,z]=pos(s+ds,.064);return [x,base+1.83+dy,z]}
          for(const [r,c] of [[.223,'#bdc4ac'],[.168,'#355952']]){
            const p=(u,y)=>v(u,y).map((m,i)=>m+(r<.2?[-.012*b,0,.012*a][i]:0))
            tri(p(-r,0),p(0,r),p(r,0),c,true)
            tri(p(-r,0),p(0,-r),p(r,0),c,true)
          }
        }
      }
      if(!north){
        for(let y=lintel+.1;y<H-.08;y+=.21)
          part(mid,-.04,y,W,.026,.025,pale?'#bcb9ad':'#252d39')
      }else for(let s=.08;s<W;s+=.155)part(s,-.04,2.62,.028,.03,.51,'#493526')
      if(upper){
        part(mid,-.063,2.56,W+.12,.2,.34,'#343946')
        for(let n=0;n<5;n++){
          const s=(n+.5)*span, high=n===2,w=high?1.78:1.37,h=high?.34:1.33,y=high?5.15:4.65
          part(s,-.083,y,w+.13,.12,h+.13,'#878577')
          part(s,-.158,y,w,.05,h,n===1?'#bc9c76':'#597287')
          for(let j=1;j<(high?8:3);j++)part(s-w/2+j*w/(high?8:3),-.2,y,.032,.04,h,'#a6a798')
          if(!high)for(const k of [-1,1])part(s,-.2,y+k*h/6,w,.042,.035,'#a6a798')
        }
      }
      const lip=north?.09:upper?.5:.18
      part(mid,depth/2,H,W+lip*2,depth+lip*2,.14,edge)
      const point=(s,t,y)=>{const [x,z]=pos(s,t);return [x,base+y,z]}
      const corners=[[-lip,-lip],[W+lip,-lip],[W+lip,depth+lip],[-lip,depth+lip]].map(([s,t])=>point(s,t,H+.08))
      const ridge=upper?2.5:pale?.36:0
      const peak=s=>point(s,depth/2,H+(north?.19:upper?.87:.98))
      const L=peak(mid-ridge), R=peak(mid+ridge)
      for(let n=0;n<4;n++){
        const p=corners[n],q=corners[(n+1)%4],color=['#44494e','#51565a','#626469','#494c50'][n]
        tri(p,q,n<2?R:L,color,true)
        if(ridge && n%2===0)tri(p,n?L:R,n?R:L,color,true)
      }
      if(upper)for(const s of [W*.22,W*.74])part(s,depth*.58,H+.8,.43,.55,1.05,'#565351')
      for(let j=0;j<5;j++){
        const t=-.34-j*.64
        part(mid,t,grade(mid,t)-.045,W-.1,.63,.096,'#a69f95')
      }
      if(!north){
        const s=pale?W+1.52:-2.42, w=pale?1.2:2.05, start=grade(s,-.7)
        for(let n=0;n<10;n++){
          const t=-.5+n*.33,y=Math.max(grade(s,t),start+.15*n)
          part(s,t,y-.105,w,.34,.22,'#b9b5aa')
          for(const side of pale?[1]:[-1,1]){
            const u=s+side*(w/2-.06)
            if(n%3===0)part(u,t,y+.44,.047,.047,.9,'#616766')
            if(n<9){
              const next=Math.max(grade(s,t+.33),start+.15*(n+1))
              const rail=(ds,dy,end)=>point(u+ds,t+(end?.33:0),(end?next:y)+.89+dy)
              const section=[[-.027,-.027],[.027,-.027],[.027,.027],[-.027,.027]]
              section.forEach((p,k)=>{
                const q=section[(k+1)%4],color=k===2?'#949c91':'#555f5c'
                tri(rail(...p,false),rail(...q,false),rail(...q,true),color,true)
                tri(rail(...p,false),rail(...q,true),rail(...p,true),color,true)
              })
            }
          }
        }
        for(let n=0;n<11;n++){
          const u=s+(pale?-.98:1.58)+.11*Math.sin(n*4),t=n*.43
          const g=grade(u,t),h=.53+.32*Math.cos(n*1.5)
          for(let k=0;k<3;k++)part(u,t,g+h*(.29+k*.25),.74-.15*k,.69-.13*k,h*.48,['#33492d','#506543','#72824d'][k])
        }
      }
    }
    replaceDefault(cell,h,{id:'hawthorne-vine-'+id,height,draw,blockedAt})
  })
}

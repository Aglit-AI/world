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
    function draw(build,{box,tri,ground,glassSheet}){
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
      // Closed garages, with a continuous floor, perimeter walls and roof soffit.
      const wall=.18,room='#afa699'
      part(mid,depth/2,low-.07,W,depth,.14,'#8a8379')
      part(mid,depth/2,-.085,W,depth,.17,'#a69c8c')
      if(upper)part(mid,depth/2,2.76,W,depth,.17,'#9f8b75')
      for(const s of [wall/2,W-wall/2])
        part(s,(depth+.2)/2,(H+low)/2,wall,depth-.2,H-low,siding)
      part(mid,depth-wall/2,(H+low)/2,W-2*wall,wall,H-low,room)
      const count=north?2:upper?5:1, span=W/count, opening=span-(pale?2.1:upper?.46:.34)
      const lintel=north?2.34:upper?2.38:2.48
      const frame=upper?'#ddd8cc':siding
      function pane(s,w,y0,y1,t){
        const at=u=>{const [x,z]=pos(u,t);return [x,base+y0,z]}
        glassSheet(at(s-w/2),at(s+w/2),y1-y0)
      }
      function strip(s,w,y0,y1){
        if(y1<=y0)return
        part(s,.09,(y0+y1)/2,w,.24,y1-y0,siding)
        if(!north)for(let y=lintel+.1;y<H-.08;y+=.21)
          if(y>y0+.013&&y<y1-.013)part(s,-.04,y,w,.026,.025,pale?'#bcb9ad':'#252d39')
      }
      for(let n=0;n<=count;n++){
        const w=(span-opening)*(n===0||n===count?.5:1)
        part(n===0?w/2:n===count?W-w/2:n*span,.09,(lintel+low)/2,w,.22,lintel-low,frame)
      }
      for(let n=0;n<count;n++){
        const s=span*(n+.5),floor=Math.min(0,grade(s,0)-.03)
        const wood=north?'#503429':pale?'#414d54':'#343344'
        function leaf(u,w,bottom,top){
          part(u,.142,(bottom+top)/2,w,.072,top-bottom,wood)
        }
        if(upper){
          leaf(s,opening,floor,lintel)
          for(let j=1;j<5;j++)part(s,.099,floor+(lintel-floor)*j/5,opening,.018,.026,'#262736')
          const high=n===2,w=high?1.78:1.37,h=high?.34:1.33,y=high?5.15:4.65
          const sill=y-h/2,head=y+h/2
          strip(s,span,lintel,sill)
          strip(s,span,head,H)
          for(const side of [-1,1]){
            strip(s+side*(span+w)/4,(span-w)/2,sill,head)
            part(s+side*(w+.055)/2,.02,y,.055,.14,h,'#878577')
            part(s,.02,y+side*(h+.055)/2,w+.11,.14,.055,'#878577')
          }
          pane(s,w,sill,head,.09)
          const cols=high?8:3
          for(let j=1;j<cols;j++)part(s-w/2+j*w/cols,.067,y,.032,.04,h,'#a6a798')
          if(!high)for(const k of [-1,1])part(s,.067,y+k*h/6,w,.04,.035,'#a6a798')
        }else if(pale){
          const w=opening/4,g=w*.82
          for(let k=0;k<4;k++){
            const u=s+(k-1.5)*w
            leaf(u,w,floor,1.79)
            leaf(u,w,2.28,lintel)
            for(const side of [-1,1])leaf(u+side*(w+g)/4,(w-g)/2,1.79,2.28)
            pane(u,g,1.79,2.28,.158)
            for(let p=-1;p<=1;p++){
              part(u+p*w*.28,.082,.93,w*.24,.04,1.36,'#35414a')
              part(u+p*g/4,.131,2.035,.036,.045,.49,wood)
            }
            part(u,.131,2.035,g,.045,.04,wood)
          }
        }else{
          // Timber corners shape the rectangular sheet into a diamond light.
          const r=.21,y=1.83
          leaf(s,opening,floor,y-r)
          leaf(s,opening,y+r,lintel)
          pane(s,2*r,y-r,y+r,.158)
          for(const side of [-1,1]){
            leaf(s+side*(opening+2*r)/4,opening/2-r,y-r,y+r)
            for(const up of [-1,1]){
              const v=(x,h)=>{const [X,Z]=pos(s+side*x,.105);return [X,base+y+up*h,Z]}
              tri(v(r,r),v(0,r),v(r,0),wood,true)
              tri(v(0,r),v(r,0),v(0,r-.034),'#bdc4ac',true)
              tri(v(r,0),v(r-.034,0),v(0,r-.034),'#bdc4ac',true)
            }
          }
          for(let k=-6;k<=6;k++)if(Math.abs(k*opening/13)>r+.02)
            part(s+k*opening/13,.098,(lintel+floor)/2,.018,.018,lintel-floor,'#392d24')
        }
      }
      if(!upper)strip(mid,W,lintel,H)
      if(north)for(let s=.08;s<W;s+=.155)part(s,-.04,2.62,.028,.03,.51,'#493526')
      if(upper)part(mid,-.063,2.56,W+.12,.2,.34,'#343946')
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

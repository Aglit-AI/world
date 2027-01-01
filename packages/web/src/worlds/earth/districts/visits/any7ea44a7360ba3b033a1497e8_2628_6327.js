// Overture arrival_2628_6327. Minor Lane imagery, Jan 2018 and Mar 2025.
// Inferred heights, rear fenestration, hall entry and planting extents.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const plans=[
  ['834fd974ef2e668f2ffa2bf3',176.5,656.5,71,45,0,10.6],
  ['9933f425f49cead42c5a9641',84,704.5,Math.hypot(48,24),Math.hypot(12,23),-Math.atan(.5),3.4]
]
export function apply(data,frame,key,i,j){
  if(i!==2628||j!==6327)return
  const k=frame.span/1931
  for(const [id,u,v,w,d,a,height] of plans){
    const hall=a!==0,c=Math.cos(a),s=Math.sin(a)
    const [X,Z]=frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180)
    const local=(x,z)=>[((x-X)*c+(z-Z)*s)/k,((z-Z)*c-(x-X)*s)/k]
    const W=w*1931/8192,D=d*1931/8192
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(!h.rim?.[0]?.length||Math.hypot(h.x-X,h.z-Z)>10*k)continue
      const points=h.rim[0].map(([x,z])=>local(x,z))
      if([W,D].every((half,n)=>{
        const axis=points.map(p=>p[n])
        return Math.abs(Math.min(...axis)+half)<1.6&&Math.abs(Math.max(...axis)-half)<1.6
      }))matches.push([cell,h])
    }
    if(matches.length!==1)continue
    const [cell,h]=matches[0]
    if(preserved(h)||h.authored||h.campusArt||h.reconstruction||h.rim.length!==1||
       h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
       h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||![null,undefined,4].includes(h.detailTier)||
       ![null,undefined,4].includes(h.coverageTier))continue
    const rear=hall?-D:.1, door=hall?W-2.5:3.55
    const outline=[[-W,D],[W,D],[W,rear],...(hall?[]:[[9.45,rear],[9.45,-D],[-2.12,-D],[-2.12,rear]]),[-W,rear]]
    function walls(fn){
      outline.forEach(([x,z],i)=>{
        const [r,t]=outline[(i+1)%outline.length]
        const L=Math.hypot(r-x,t-z)
        fn(x,z,(r-x)/L,(t-z)/L,L,i===0)
      })
    }
    function blockedAt(x,z){
      const [p,q]=local(x,z)
      let hit=false
      walls((l,b,dx,dz,L,front)=>{
        const along=(p-l)*dx+(q-b)*dz
        if(along>=-.16&&along<=L+.16&&Math.abs((q-b)*dx-(p-l)*dz)<.19&&
           !(front&&Math.abs(p-door)<.96))hit=true
      })
      return hit||(!hall&&Math.abs(Math.abs(p-door)-1.58)<.2&&Math.abs(q-D-1.45)<.2)
    }
    function draw(b,{box,quad,tri,ground}){
      const H=(b.eave-b.base)/k
      const point=(x,y,z)=>[X+k*(x*c-z*s),b.base+y*k,Z+k*(x*s+z*c)]
      const put=(x,y,z,l,h,d,color,angle=0)=>box(...point(x,y,z),l*k,h*k,d*k,-a-angle,color)
      const trim=hall?'#563b2c':'#eee9da', wood=hall?'#40291f':'#8e5842'
      walls((x,z,dx,dz,L,front)=>{
        const band=(t,y,out,w,h,d,col)=>put(x+t*dx-out*dz,y,z+t*dz+out*dx,w,h,d,col,Math.atan2(dz,dx))
        const spans=front?[[0,W+door-1],[W+door+1,L]]:[[0,L]]
        for(const [l,r] of spans){
          const m=(l+r)/2
          band(m,(H-1.6)/2,0,r-l,H+1.6,.24,wood)
          band(m,-.59,.04,r-l,1.6,.28,hall?'#64574c':'#c9ba9f')
          const step=hall?.35:.19
          for(let y=.25;y<H;y+=step)
            band(m,y,.125,r-l,hall?.28:.032,.065,hall?'#624432':'#704535')
          const count=Math.floor((r-l)/(hall?1.55:3.85))
          for(let n=0;n<count;n++){
            const t=l+(n+.5)*(r-l)/count
            if(!hall&&front&&Math.abs(t-W-door)<2)continue
            for(const y of hall?[H-1.04]:[1.95,5.35,8.75]){
              const w=hall?1.17:2.07,h=hall?1.16:y<3?2.15:1.66
              band(t,y,.175,w+.16,h+.17,.11,trim)
              band(t,y,.24,w,h,.045,hall?'#2c3738':'#526372')
              for(const f of [-.25,0,.25])band(t+f*w,y,.28,f===0?.07:.028,h,.04,trim)
              for(const f of [-.25,0,.25])band(t,y+f*h,.28,w,.035,.04,trim)
              band(t,y-h/2-.09,.21,w+.25,.11,.28,trim)
            }
          }
        }
        if(front){
          band(W+door,(H+2.55)/2,0,2,H-2.55,.26,wood)
          for(const side of [-1,1])band(W+door+side*1.04,1.3,0,.14,2.6,.54,trim)
          band(W+door,2.62,0,2.26,.17,.56,trim)
          if(!hall)for(const y of [6.9,7.95]){
            band(W+door,y,.15,1.38,1.12,.13,trim)
            band(W+door,y,.24,1.21,.95,.07,'#526372')
            for(const f of [-.3,0,.3])band(W+door+f,y,.29,.035,.96,.04,trim)
          }
        }
        band(L/2,H-.11,0,L+.35,.22,.68,trim)
      })
      function roof(left,right,back,front,rise){
        const mid=(back+front)/2,inset=hall?0:(front-back)*.46
        const ridgeL=point(left+inset,H+rise,mid),ridgeR=point(right-inset,H+rise,mid)
        const A=point(left,H,back),B=point(right,H,back),C=point(right,H,front),E=point(left,H,front)
        const slate=hall?'#44444a':'#a36248'
        quad(A,ridgeL,ridgeR,B,slate)
        quad(E,C,ridgeR,ridgeL,hall?'#515057':'#bb7655')
        tri(A,E,ridgeL,hall?wood:slate)
        tri(B,ridgeR,C,hall?wood:slate)
        put((left+right)/2,H-.08,mid,right-left,.16,front-back,wood)
        put((left+right)/2,H+rise,mid,right-left-2*inset,.16,.23,slate)
      }
      roof(-W-.57,W+.57,rear-.6,D+.57,hall?3.45:2.35)
      if(hall)put(2,H+2.8,-.8,1.55,3,1.17,'#a56a51')
      else{
        roof(-2.45,9.83,-D-.45,1.6,2.04)
        put(door,3.89,D+.83,3.9,.42,2.04,trim)
        for(const sign of [-1,1]){
          put(door+sign*1.58,1.8,D+1.45,.38,3.8,.38,trim)
          put(door+sign*1.58,3.56,D+1.45,.59,.28,.6,trim)
        }
        put(door,5.06,D+1.68,3.7,.14,.19,trim)
        for(let n=-8;n<=8;n++)put(door+n*.21,4.54,D+1.68,.084,1,.1,trim)
      }
      // Keep surveyed trees. Hedge follows grade with a break on the entry axis.
      if(typeof ground==='function'){
        const grade=(x,z)=>{
          const [p,,q]=point(x,0,z)
          return (ground(p,q)-b.base)/k
        }
        // Follow the sampled grade at both edges to avoid hovering paving.
        const at=(x,z,lift)=>point(x,grade(x,z)+lift,z)
        const strip=(left,right,back,front,lift,tint)=>{
          const corners=[at(left,back,lift),at(left,front,lift),at(right,front,lift),at(right,back,lift)]
          if(corners.every(p=>Number.isFinite(p[1])))quad(...corners,tint)
        }
        const run=hall?2:12
        for(let n=0;n<run;n++){
          const z=D+n
          strip(door-1.12,door+1.12,z,z+.99,.038,n%2?'#b4a898':'#b9ad9e')
          if(!hall&&n<11)for(const side of [-1,1]){
            const edge=door+side*1.17
            const end=side<0?-W+.6:W-.6
            for(let t=0;t<Math.abs(end-edge);t+=2){
              const x=edge+side*t,q=edge+side*Math.min(t+2,Math.abs(end-edge))
              strip(Math.min(x,q),Math.max(x,q),z,z+1,.021,n===0?'#62513b':'#65774a')
            }
          }
        }
        // Inferred porch landing and steps only where the approach drops away.
        const drop=-grade(door,D+2.95)
        if(!hall&&drop>.12&&drop<.94){
          const count=Math.ceil(drop/.16)
          put(door,-drop/2,D+.88,3.65,drop+.08,1.76,'#c3b6a2')
          for(let i=0;i<count;i++){
            const rise=drop*(1-i/count),z=D+1.76+(i+.5)*1.2/count
            put(door,-drop+rise/2,z,2.56,rise,1.2/count,'#cfc3ae')
          }
          for(const side of [-1,1]){
            const x=door+side*1.23
            for(const t of [0,.5,1])put(x,.45-drop*t,D+1.76+t*1.2,.055,.91,.055,'#343838')
            for(const dx of [-.026,.026]){
              const p=(t,y)=>point(x+dx,y-drop*t,D+1.76+t*1.2)
              quad(p(0,.88),p(1,.88),p(1,.94),p(0,.94),'#343838')
            }
          }
        }
        for(let n=0;n<(hall?18:36);n++){
          const x=-W+.55+n*.89,z=D+(hall?.87:11.3),y=grade(x,z)
          if(Math.abs(x-door)<1.85||!Number.isFinite(y))continue
          const h=(hall?.42:1.38)+.12*Math.sin(n*5)
          put(x,y+h/2,z,1,h,.89,n%2?'#364d34':'#405639')
          put(x+.13,y+h,z,.75,.24,.68,n%3?'#54633e':'#725545')
        }
      }
    }
    replaceDefault(cell,h,{id,height:height*k,draw,blockedAt})
  }
}

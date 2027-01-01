// Walnut Street. OpenStreetMap contributors, Google Maps aerial and 2025 panoramas.
// Heights, concealed entries, side and rear fenestration and planting inferred.
import {installed,replaceDefault} from "../outline.js"

const sites=[
  [1539,826280307,4,8.1,"#d4a37e","#453e40","#855449",[[1855,3123],[1855,3118],[1865,3117],[1867,3141],[1851,3143],[1849,3123]]],
  [1533,826280308,14,10.6,"#e1ded2","#f4efe3","#626976",[[1863,3084],[1865,3082],[1869,3081],[1871,3083],[1895,3079],[1896,3087],[1894,3087],[1895,3093],[1890,3094],[1891,3100],[1859,3106],[1857,3108],[1853,3108],[1851,3104],[1852,3102],[1849,3086]]],
  [1543,826280309,0,8.8,"#ded5c4","#383a40","#b8b6af",[[1847,3157],[1847,3150],[1852,3150],[1852,3148],[1855,3148],[1854,3146],[1868,3146],[1869,3166],[1848,3167],[1848,3163],[1845,3163],[1845,3157]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const site of sites)build(data,frame,site)
}
function build(data,frame,[number,way,front,height,wall,trim,roof,outline]){
  const points=outline.map(([x,y])=>frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*(6326+y/4096)/16384)))*180/Math.PI,
    (2627+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(h.rim?.length!==1||ring.length!==points.length)continue
    const p=points.map(([x,z])=>ring.find(([u,v])=>Math.hypot(u-x,v-z)<.39))
    if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
    h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
    h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const white=number===1533,peach=number===1539
  const edges=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,a,b,L,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  const door=edges[front].L*(white?.28:peach?.42:.5)
  function blockedAt(x,z){
    return edges.some(({x:u,z:v,L,a,b},n)=>{
      const s=(x-u)*a+(z-v)*b
      return s>-.1&&s<L+.1&&Math.abs((x-u)*b-(z-v)*a)<.17&&(n!==front||Math.abs(s-door)>.57)
    })
  }
  function draw(B,{box,tri,ground}){
    const top=B.eave-(white?2.35:peach?1.12:.65),base=B.base
    const center=frame.position(...(white?[37.8790946,-122.26780239]:peach?[37.87895467,-122.2678691]:[37.87884421,-122.26788621]))
    const peak=[center[0],B.eave,center[1]],iron="#333438"
    edges.forEach(({L,a,b,at},n)=>{
      const main=n===front,m=L/2,yaw=Math.atan2(-b,a)
      function put(s,d,y,w,r,t,c){
        const [x,z]=at(s,d)
        box(x,y+r/2,z,w,r,t,yaw,c)
      }
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.24
      const vertex=s=>{const [x,z]=at(s,0);return [x,top,z]}
      tri(vertex(L),vertex(0),peak,roof,true)
      put(m,0,top-.17,L+.16,.18,.57,trim)
      put(m,0,top-.05,L+.19,.1,.65,roof)
      const floor=base+(white?1.3:peach?.88:1.05)
      function panel(left,right){
        const w=right-left,s=(left+right)/2
        put(s,0,low,w+.025,top-low,.19,wall)
        put(s,.01,low,w+.02,floor-low,.22,white?"#bfbcb0":"#af9886")
        if(white)for(let y=floor;y<top-.2;y+=.2)put(s,.1,y,w,.019,.025,"#c1c1b9")
      }
      if(!main)panel(0,L)
      else{
        panel(0,door-.62)
        panel(door+.62,L)
        put(door,0,floor+2.2,1.26,top-floor-2.2,.2,wall)
        for(const side of [-1,1]){
          put(door+side*.62,-.15,floor,.1,2.23,.61,trim)
          put(door+side*.46,-.43,floor+.91,.05,1.1,.05,iron)
        }
        put(door,-.46,floor,1.15,2.19,.07,peach?"#384050":"#55483c")
        put(door,-.41,floor+.97,.81,.98,.04,"#637c85")
        put(door,-.15,floor+2.18,1.4,.12,.75,trim)
        const depth=white?2.2:1.16
        put(door,depth/2,floor-.19,1.85,.19,depth+.1,"#bcafa0")
        const g=ground(...at(door,depth+1.9)),steps=Math.max(2,Math.ceil((floor-g)/.17))
        for(let k=0;k<steps;k++){
          const d=depth+.15+k*.29,y=floor-(floor-g)*k/steps
          put(door,d,g-.16,1.62,y-g+.17,.31,"#b6afa2")
          for(const side of [-1,1]){
            put(door+side*.77,d,y,.045,.84,.045,iron)
            for(let j=0;j<6;j++)put(door+side*.77,d+j*.0484,y+.81-j*(floor-g)/(6*steps),.065,.075,.065,iron)
          }
        }
        const span=peach?2.65:white?3.55:1.86
        put(door,depth/2,floor+2.61,span,.15,depth+.36,white?trim:"#604b41")
        if(white)for(const side of [-1,1])put(door+side*1.57,depth,floor,.22,2.65,.22,trim)
        if(peach){
          for(let k=-7;k<=7;k++)put(door+k*.18,depth,floor+2.76,.032,.85,.032,iron)
          put(door,depth,floor+3.59,span,.06,.06,iron)
        }
        for(const side of [-1,1])for(let k=0;k<5;k++){
          const s=door+side*(1.22+k*.41),d=1.45+.3*Math.sin(k)
          if(s<.1||s>L-.1)continue
          const [x,z]=at(s,d),y=ground(x,z)
          put(s,d,y-.08,.45,.22,.65,"#69503a")
          for(let q=0;q<11;q++){
            const angle=q*2.4,r=.22+.08*Math.sin(q)
            tri([x-.1,y+.1,z],[x+.1,y+.1,z+.09],[x+r*Math.cos(angle),y+(peach?.42:.78)+.17*Math.cos(q),z+r*Math.sin(angle)],["#49603b","#72804c","#697445"][q%3],true)
          }
        }
      }
      const count=main?(peach?3:white?3:1):Math.floor(L/2.5)
      for(let k=0;k<count;k++){
        const s=main&&peach?[.15*L,door,.78*L][k]:L*(k+.5)/count
        for(let row=0;row<2;row++){
          if(main&&!row&&Math.abs(s-door)<1.43)continue
          const french=main&&peach&&k===1&&row===1
          const y=floor+(french?2.77:.65+row*2.9),w=number===1543&&n===12?2.19:main&&peach&&k===2&&!row?2.04:1.21,r=french?2.07:1.52
          put(s,.13,y,w+.19,r+.19,.1,trim)
          put(s,.197,y+.09,w,r,.05,row?"#56697a":"#465965")
          put(s,.23,y+.1,w,.055,.05,"#a9b4b4")
          if(w>2.1)for(const dx of [-.54,.54])put(s+dx,.24,y+.1,.065,r,.055,trim)
          put(s,.24,y+.1,.057,r,.055,trim)
          put(s,.24,y+.1+r*.55,w,.055,.055,trim)
          put(s,.18,y-.04,w+.32,.095,.26,trim)
        }
      }
    })
  }
  replaceDefault(cell,h,{id:"walnut"+way,height,draw,blockedAt})
}

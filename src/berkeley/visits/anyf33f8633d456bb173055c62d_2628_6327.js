// Channing Way, east of College. OSM outlines in metres east/south of
// 37.8674,-122.254. Esri World Imagery 18/101238/42049. Listing photos:
// Apartments.com 2700, Zillow 2704, Redfin 2708. Heights, hidden elevations,
// roof returns, yard depths and planting inferred. No business lettering.
import {installed,replaceDefault} from '../outline.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'

const sites=[
 [473598515,8.65,'#e3dcc9',[[-11.5,-2.5],[-2.1,-4.2],[-.2,6.3],[.3,6.2],[1.1,10.8],[-11.2,13],[-13.1,2.2],[-10.7,1.8]]],
 [473598436,6.35,'#918d82',[[2.4,1.4],[13.1,-.5],[14.5,7],[8.6,8],[8.9,9.8],[5.1,10.5],[4.8,8.7],[3.7,8.9]]],
 [473598555,6.6,'#d5c4a5',[[13.3,-6.5],[25.1,-8.3],[25.8,-4.1],[28.1,-4.4],[29.7,6],[17.9,7.8],[16.7,-.1],[14.4,.3]]]
]
const wood='#644b39',cream='#eee3cb',slate='#494846'
function edges(ring){
 return ring.map(([x,z],i)=>{
  const [a,b]=ring[(i+1)%ring.length],l=Math.hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l
  return {x,z,l,dx,dz,u:(X,Z)=>(X-x)*dx+(Z-z)*dz,d:(X,Z)=>(X-x)*dz-(Z-z)*dx}
 })
}
export function apply(data,frame,key,i,j){
 if(i!==2628||j!==6327)return
 const X=(2628.084622222222-frame.ox)*frame.span,Z=(6327.429712434555-frame.oz)*frame.span
 for(const [id,height,color,pins] of sites){
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const r=h.rim[0]
   if(r.length<4||r.length>24)continue
   const near=([a,b])=>r.some(([x,z])=>Math.hypot(x-X-a,z-Z-b)<1.15)
   if(!pins.slice(0,2).every(near)||pins.filter(near).length<pins.length-2)continue
   if(r.some(([x,z])=>!pins.some(([a,b])=>Math.hypot(x-X-a,z-Z-b)<1.5)))continue
   hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue
  const ring=h.rim[0].slice()
  if(ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1])ring.pop()
  if(ring.reduce((s,[x,z],k)=>s+x*ring[(k+1)%ring.length][1]-z*ring[(k+1)%ring.length][0],0)<0)ring.reverse()
  const start=ring.findIndex(([x,z])=>Math.hypot(x-X-pins[0][0],z-Z-pins[0][1])<1.15)
  const walls=edges([...ring.slice(start),...ring.slice(0,start)])
  const front=walls[0],W=front.l
  if(walls.some(e=>e.l<.1)||front.dx<.92||Math.abs(W-(pins[1][0]-pins[0][0]))>1.4)continue
  const corner=id===473598515,twin=id===473598436,door=W*(corner?.5:twin?.53:.72)
  function blockedAt(x,z){
   const a=front.u(x,z),d=front.d(x,z)
   if(Math.abs(a-door)<.72&&d>-.82&&d<.35)return false
   if(Math.abs(Math.abs(a-door)-.79)<.11&&d>-.86&&d<0)return true
   if(!corner&&!twin&&a>1&&a<3.97&&d>0&&d<.65)return true
   if(twin&&d>2.1&&d<2.3&&a>.3&&a<W-.3&&Math.abs(a-door)>1)return true
   return walls.some(e=>e.u(x,z)>-.08&&e.u(x,z)<e.l+.08&&Math.abs(e.d(x,z)+.09)<.17)
  }
  function draw(b,kit){
   const {ground,tri,quad,glassSheet}=kit,{base,eave}=b
   const {p,band}=surface(front.x,front.z,front.dx,front.dz,kit)
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)}
   const g=grade(door,0),trim=corner?wood:cream
   // Split the actual polygon at ridge and valley lines, including its rear wings.
   const cuts=[...new Set([...ring.map(v=>front.u(...v)),...(twin?[W/4,W/2,3*W/4]:[W/2])])].sort((a,b)=>a-b)
   const rise=u=>Math.max(0,twin?1.58-.58*Math.min(Math.abs(u-W/4),Math.abs(u-3*W/4)):(W/2-Math.abs(u-W/2))*(corner?.47:.32))
   const roof=(u,d)=>p(u,eave+rise(u),d)
   for(let k=1;k<cuts.length;k++){
    const a=cuts[k-1],c=cuts[k],mid=(a+c)/2
    if(c-a<.00001)continue
    const spans=[]
    for(const e of walls){
     const v=front.u(e.x,e.z),D=e.dx*front.dx+e.dz*front.dz
     if(Math.abs(D)<1e-7||(mid-v)/D<0||(mid-v)/D>e.l)continue
     const at=u=>front.d(e.x,e.z)+(u-v)/D*(e.dx*front.dz-e.dz*front.dx)
     spans.push(at)
     const A=roof(a,at(a)),C=roof(c,at(c))
     const lowA=p(a,eave-.04,at(a)),lowC=p(c,eave-.04,at(c))
     if(D>0)quad(lowA,lowC,C,A,color)
     else quad(lowC,lowA,A,C,color)
    }
    spans.sort((l,r)=>r(mid)-l(mid))
    for(let m=1;m<spans.length;m+=2){
     const f=spans[m-1],r=spans[m]
     // Slabs follow the same concave footprint spans as the roof.
     for(const y of [g+.32,eave-3.05,...(corner?[eave-5.94]:[]),eave-.06]){
      const A=p(a,y,f(a)),B=p(a,y,r(a)),C=p(c,y,r(c)),D=p(c,y,f(c))
      quad(A,B,C,D,'#ab9071')
      quad(D,C,B,A,cream)
     }
     quad(roof(a,f(a)),roof(a,r(a)),roof(c,r(c)),roof(c,f(c)),slate)
    }
   }
   // The reveal, cut and pane share the same clear span. No backing sheet.
   function pane({band:B,p:point},u,y,w,h,paint,paired=false){
    const a=u-w/2,c=u+w/2,sill=y-h/2
    glassSheet(point(a,sill,-.1),point(c,sill,-.1),h)
    for(const v of [a,c])B(v,y,-.055,.075,h+.12,.19,paint)
    for(const v of [sill,y+h/2])B(u,v,-.045,w+.12,.08,.21,paint)
    B(u,y,-.065,w,.048,.07,paint)
    if(paired)B(u,y,-.055,.075,h,.11,paint)
    B(u,sill-.05,.04,w+.22,.085,.24,paint)
   }
   walls.forEach(({x,z,dx,dz,l},n)=>{
    const face=surface(x,z,dx,dz,kit),{band:B}=face
    const low=Math.min(base,ground(x,z),ground(x+l*dx,z+l*dz))-.48
    const holes=[]
    function cut(u,w,bottom,top){holes.push([u-w/2,u+w/2,bottom,top])}
    if(!n){
     cut(door,1.6,low,g+2.55)
     if(!corner&&!twin)cut(2.485,2.97,g+.32,g+2.93)
    }
    if(twin&&!n){
     // 2704: two separate white rake boards, with siding up to each peak.
     for(const peak of [W/4,3*W/4]){
      for(let t=.09;t<1.5;t+=.24){
       const half=Math.min(W/4,(1.58-t)/.58)
       B(peak,eave+t,.014,2*half,.024,.03,'#77756e')
      }
      for(const side of [-1,1]){
       const end=peak+side*W/4
       const a=Math.min(peak,end),c=Math.max(peak,end)
       const v=(u,h,d)=>p(u,eave+rise(u)+h,d)
       quad(v(a,-.14,.19),v(c,-.14,.19),v(c,.085,.19),v(a,.085,.19),cream)
       quad(v(a,.085,.19),v(c,.085,.19),v(c,.085,-.08),v(a,.085,-.08),slate)
       quad(v(a,-.14,-.08),v(c,-.14,-.08),v(c,-.14,.19),v(a,-.14,.19),cream)
      }
     }
     for(const u of [W*.21,W*.79])B(u,eave-1.62,.065,.12,1.65,.14,cream)
    }else B(l/2,eave-.06,.05,l+.14,.17,.24,trim)
    B(.05,(low+eave)/2,.025,.13,eave-low,.09,trim)
    const count=n?Math.floor(l/3):2
    for(let m=0;m<count;m++){
     const u=n?l*(m+.5)/count:W*(m?.79:.21)
     if(!n&&corner)B(u,g+1.12,.04,W*.32,2.24,.12,wood)
     for(let f=0;f<2;f++){
      if(!n&&f===1&&(Math.abs(u-door)<1.75||(!corner&&!twin&&m===0)))continue
      const y=eave-1.62-f*2.85
      if(y<low+1)continue
      const w=n?1.06:twin?1.96:1.32
      cut(u,w,y-.77,y+.77)
      pane(face,u,y,w,1.54,trim,twin&&!n)
      if(corner&&!n&&!f)B(u,y+.93,.21,w+.32,.09,.49,slate)
     }
    }
    const levels=[...new Set([low,eave,...holes.flatMap(h=>h.slice(2))])].sort((a,b)=>a-b)
    holes.sort((a,b)=>a[0]-b[0])
    for(let k=1;k<levels.length;k++){
     const y=levels[k-1],top=levels[k]
     function panel(a,c){
      if(c-a<.001)return
      B((a+c)/2,(top+y)/2,-.1,c-a,top-y,.2,color)
      if(!corner&&l>2)for(let h=base+.3;h<eave-.17;h+=.24)
       if(h>=y&&h<top)B((a+c)/2,h,.013,c-a,.023,.024,twin?'#77756e':'#b3a488')
     }
     let start=0
     for(const [a,c,sill,head] of holes)if(head>y&&sill<top){
      panel(start,a)
      start=Math.max(start,c)
     }
     panel(start,l)
    }
   })
   for(const s of [-1,1])band(door+s*.8,g+1.28,-.41,.13,2.57,.82,wood)
   band(door,g+2.54,-.4,1.6,.12,.8,cream)
   // Fixed glazed leaf at the back of the existing entrance recess.
   for(const s of [-1,1])band(door+s*.6275,g+1.29,-.88,.385,2.59,.13,wood)
   band(door,g+.57,-.88,.87,1.14,.13,wood)
   band(door,g+2.38,-.88,.87,.4,.13,wood)
   glassSheet(p(door-.435,g+1.14,-.88),p(door+.435,g+1.14,-.88),1.04)
   const left=twin?.24:door-1.36,right=twin?W-.24:door+1.36
   band((left+right)/2,g+2.84,.94,right-left,.2,2.1,slate)
   for(const u of [left+.12,right-.12,...(twin?[door-1.13,door+1.13]:[])]){
    const y=grade(u,1.75)
    band(u,(y+g+2.8)/2,1.75,.16,g+2.8-y,.16,cream)
   }
   for(let k=0;k<3;k++)band(door,g+.24-k*.1,1.02+k*.32,1.86,.16,2.04+k*.64,'#aaa397')
   band(door,g+.32,-.4,1.55,.15,.82,'#aaa397')
   if(!twin&&!corner){
    // Chamfered ground-floor bay facing Channing.
    for(const [a,d,c,f] of [[1,.01,1.62,.6],[1.62,.6,3.35,.6],[3.35,.6,3.97,.01]]){
     const L=Math.hypot(c-a,f-d),[x,,z]=p(a,0,d),[X,,Z]=p(c,0,f)
     const face=surface(x,z,(X-x)/L,(Z-z)/L,kit),{band:B}=face
     const w=L-.22
     B(L/2,g+.4,-.1,L,.8,.2,color)
     B(L/2,g+2.73,-.1,L,.54,.2,color)
     for(const u of [.055,L-.055])B(u,g+1.63,-.1,.11,1.66,.2,color)
     pane(face,L/2,g+1.63,w,1.66,wood)
     quad(p(a,g+.32,d),p(a,g+.32,0),p(c,g+.32,0),p(c,g+.32,f),wood)
     B(L/2,g+2.96,.06,L+.08,.13,.28,slate)
     quad(p(a,g+3,d),p(a,g+3,0),p(c,g+3,0),p(c,g+3,f),slate)
    }
   }
   if(twin)for(const [a,c] of [[.3,door-1],[door+1,W-.3]]){
    for(let j=0;j<5;j++)band((a+c)/2,g+.22+j*.21,2.2,c-a,.15,.085,'#423e38')
    for(const u of [a,c])band(u,g+.53,2.2,.13,1.22,.14,wood)
   }
   if(!corner)for(const u of [.95,2.05,W-1]){
    if(Math.abs(u-door)<2)continue
    const y=grade(u,1.15)
    band(u,y+.04,1.15,1.1,.14,1.15,'#705840')
    for(let k=0;k<26;k++){
     const t=k*2.4,r=.46*Math.sqrt(k/26),v=u+r*Math.cos(t),d=1.15+r*Math.sin(t)
     const tip=p(v,y+.93-r+.11*Math.sin(3*t),d)
     for(const s of [-1,1])tri(p(v-.16,y+.1,d+s*.16),tip,p(v+.16,y+.1,d-s*.16),['#52633d','#77844b','#435535'][k%3])
    }
   }
  }
  replaceDefault(cell,h,{id:'channing-'+id,height,draw,blockedAt})
 }
}

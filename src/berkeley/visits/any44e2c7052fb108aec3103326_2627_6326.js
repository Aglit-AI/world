// Le Roy Ave, March 2025 Street View IMbX4fi9j9UWjwS-rGeZDg and kf4mt619X7bJdbJ4baJPWw.
// OSM ways 826209193 and 826209192. Rear glazing, elevations, planting and entries inferred.
import {installed,replaceDefault} from '../outline.js'
const wings=[
 [[3570,3419],[3566,3397],[3629,3386],[3633,3409],[3606,3413],[3596,3415]],
 [[3606,3413],[3608,3426],[3615,3425],[3615,3426],[3627,3424],[3629,3437],[3615,3440],[3617,3452],[3619,3452],[3620,3461],[3644,3457],[3647,3477],[3608,3484],[3606,3473],[3598,3475],[3590,3429],[3598,3428],[3596,3415]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 wings.forEach((ring,south)=>{
  const pts=ring.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length!==1||!r?.length)continue
   // The vector tile can simplify collinear party-wall points.
   // Check both boundaries, including their midpoints, to reject partial wings.
   const near=(a,b)=>a.every(([x,z],i)=>{
    const [x1,z1]=a[(i+1)%a.length]
    return [0,.5].every(t=>b.some(([u,v],j)=>{
     const [p,q]=b[(j+1)%b.length],dx=p-u,dz=q-v
     const X=x+t*(x1-x)-u,Z=z+t*(z1-z)-v
     const f=Math.min(1,Math.max(0,(X*dx+Z*dz)/(dx*dx+dz*dz||1)))
     return Math.hypot(X-f*dx,Z-f*dz)<.86
    }))
   })
   if(near(pts,r)&&near(r,pts))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
   ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','entry','interior','interiorMap','reconstruction','residence','heritage'].some(k=>h[k]))return
  const height=south?9.7:11.3,front=south?14:0
  const edges=pts.map(([x,z],k)=>{
   const [u,v]=pts[(k+1)%pts.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {x,z,L,a,b,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  const door=south?4:2
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,L,a,b},k)=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(k===front&&Math.abs(s-door)<1)return Math.abs(s-door)>.88&&d>-.85&&d<.12
    return s>=-.1&&s<L+.1&&Math.abs(d)<.13
   })
  }
  function draw(B,{box,tri,ground,T,signs,glassSheet}){
   const y=B.base,wall=south?'#eee7d9':'#e5cfaa',trim='#faf5e7',metal='#465258',roof='#69544c'
   const rise=south?3.08:3.55
   const faces=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])
   for(const level of [0,rise,rise*2,height]){
    const deck=pts.map(([x,z])=>[x,y+level,z])
    const soffit=pts.map(([x,z])=>[x,y+level-.13,z])
    for(const [a,b,c] of faces){
     tri(deck[c],deck[b],deck[a],level===height?'#d9d3c5':'#bda88d',true)
     tri(soffit[a],soffit[b],soffit[c],trim,true)
    }
   }
   edges.forEach(({L,at,yaw,a,b},k)=>{
    function block(s,d,h,w,t,l,c){
     const [x,z]=at(s,d)
     box(x,y+h+t/2,z,w,t,l,yaw,c)
    }
    function pane(s,d,h,w,t){
     const [x,z]=at(s-w/2,d),[u,v]=at(s+w/2,d)
     glassSheet([x,y+h,z],[u,y+h,v],t)
    }
    const face=k===front, north=face&&!south
    const cuts=[]
    if(face){
     cuts.push([door-1,door+1,-.4,2.65])
     for(const side of [-1,1]){
      block(door+side*.95,-.36,-.4,.1,3.1,.95,metal)
      pane(door+side*.89,-.78,0,.08,2.6)
     }
     block(door,.32,2.64,2.6,.17,1.8,trim)
    }
    block(L/2,0,height-.08,L+.25,.21,.36,trim)
    function windowBay(s,h,w,t){
     cuts.push([s-w/2,s+w/2,h,h+t])
     pane(s,-.04,h,w,t)
     for(const side of [-1,1])block(s+side*(w/2+.035),.07,h,.07,t,.16,trim)
     block(s,.07,h+t,w+.14,.075,.16,trim)
     block(s,.1,h-.08,w+.2,.08,.28,trim)
     if(w>1)block(s,.015,h,.045,t,.12,trim)
     block(s,.018,h+t*.68,w,.045,.12,trim)
    }
    if(north){
     // March 2025: three narrow lights and a taller stair grid below the canopy.
     for(const fraction of [.31,.43,.55])windowBay(L*fraction,3.18,.46,1.86)
     cuts.push([L-2.08,L-.72,0,6.4])
     pane(L-1.4,-.04,0,1.36,6.4)
     for(let i=0;i<=4;i++)block(L-2.08+i*.34,.03,0,.055,6.4,.16,metal)
     for(let i=0;i<=16;i++)block(L-1.4,.03,i*.4,1.42,.055,.16,metal)
     for(let i=0;i<4;i++)windowBay(L*(.12+i*.222),7.56,L*.19,1.84)
    }else{
     const n=Math.floor(L/3.05)
     for(let m=0;m<n;m++)for(let f=0;f<3;f++){
      const s=(m+.5)*L/n
      if(face&&!f&&Math.abs(s-door)<2)continue
      windowBay(s,.93+f*rise,1.36,1.54)
     }
    }
    const levels=[...new Set([-3,height,...cuts.flatMap(c=>c.slice(2))])].sort((a,b)=>a-b)
    cuts.sort((a,b)=>a[0]-b[0])
    for(let i=1;i<levels.length;i++){
     const lo=levels[i-1],hi=levels[i]
     let start=0
     function strip(end){
      if(end>start)block((start+end)/2,0,lo,end-start,hi-lo,.22,wall)
     }
     for(const [left,right,bottom,head] of cuts)if(bottom<hi&&head>lo){
      strip(left)
      start=Math.max(start,right)
     }
     strip(L)
    }
    if(!face)return
    if(!south){
     for(const h of [6.65,10.95]){
      block(L/2,.78,h,L+.55,.28,1.95,trim)
      block(L/2,1.68,h+.22,L+.35,.7,.14,wall)
     }
     block(L-.45,.29,-1,.48,7.6,.6,'#bc7766')
     // Sloping approach along the west face. Follow the surveyed walk at each post.
     for(let i=0;i<18;i++){
      const s=(i+.5)*L/18
      const [x,z]=at(s,3.1),h=ground(x,z)-y
      block(s,3.1,h-.19,L/18+.02,.24,1.7,'#b6afa2')
      block(s,3.93,h-.36,L/18+.02,.42,.19,'#99948b')
      if(i%2===0)block(s,3.93,h,.045,.98,.045,metal)
      for(const rise of [.55,.96])block(s,3.93,h+rise,L/18+.02,.045,.05,metal)
     }
     return
    }
    const point=(s,d,h)=>{const [x,z]=at(s,d);return [x,y+h,z]}
    function panel(a,b,c,d,color){tri(a,b,c,color,true);tri(a,c,d,color,true)}
    for(const d of [.26,-9.2]){
     const p=point(0,d,height),q=point(L,d,height),r=point(L-3,-4.5,height+3.25),t=point(3,-4.5,height+3.25)
     if(d<0)panel(p,q,r,t,roof)
     else {
      const slope=(s,h)=>point(s,.26-4.76*h/3.25,height+h)
      const inset=3*1.62/3.25
      panel(slope(L-inset,1.62),slope(inset,1.62),t,r,roof)
      let left=0
      for(let m=1;m<=6;m++){
       const right=m===6?L:L*m/6-.94
       panel(slope(right,0),slope(left,0),slope(left||inset,1.62),slope(m===6?L-inset:right,1.62),roof)
       left=right+1.88
      }
     }
    }
    for(const s of [0,L])tri(point(s,s?-9.2:.26,height),point(s,s?.26:-9.2,height),point(s?L-3:3,-4.5,height+3.25),roof,true)
    for(let m=0;m<5;m++){
     const s=L*(m+1)/6
     for(const side of [-1,1]){
      block(s+side*.775,.16,height,.33,1.62,.2,trim)
      block(s+side*.865,-.98,height,.15,1.62,2.28,trim)
     }
     block(s,.16,height,1.22,.19,.2,trim)
     block(s,.16,height+1.41,1.22,.21,.2,trim)
     pane(s,.09,height+.19,1.22,1.22)
     block(s,.16,height+.19,.055,1.22,.12,trim)
     block(s,.16,height+.85,1.22,.05,.12,trim)
     block(s,-.95,height+1.62,2.13,.16,2.6,roof)
    }
    function yard(s,d,h,w,t,l,c){
     const [x,z]=at(s,d)
     box(x,ground(x,z)+h+t/2,z,w,t,l,yaw,c)
    }
    for(let i=0;i<24;i++){
     const d=.35+i*.69
     yard(door,d,-.16,2.48,.25,.72,'#bcb6ac')
     for(const side of [-1,1]){
      const s=door+side*1.17
      if(i%2===0)yard(s,d,0,.05,1,.05,metal)
      yard(s,d,.93,.055,.06,.72,metal)
     }
    }
    for(let i=0;i<12;i++)yard(7+i*1.38,13,-.22,1.42,.26,5.4,'#70634f')
    yard(7.5,16,-.15,3.6,1.48,.42,'#a15950')
    const [sx,sz]=at(7.5,16.23)
    signs.push({name:'JESUIT SCHOOL OF THEOLOGY',plaque:ground(sx,sz)+.83,letterHeight:.15,front:{a:sx,c:sz,nx:b,nz:-a,l:3.5}})
    // Small faceted olive crowns and taller evergreens beside the stair.
    for(const [s,d,r] of [[2,8,2.9],[7,12,1.9],[10,14,1.85],[14,13,2],[18,14,1.8],[21,13,1.7],[9,6,1],[14,6,1]]){
     const [x,z]=at(s,d),g=ground(x,z)
     const spike=r===1
     box(x,g+1.3,z,.2,2.8,.2,yaw,'#776654')
     for(let j=0;j<5;j++){
      const angle=j*2.4,rr=spike?.95-j*.13:r*.65
      const cx=x+Math.cos(angle)*r*.54,cz=z+Math.sin(angle)*r*.54,cy=g+2.5+(spike?j*1.26:r*(.3+j*.15))
      const p=i=>[cx+rr*Math.cos(i*Math.PI/3),cy,cz+rr*Math.sin(i*Math.PI/3)]
      const fork=[cx,cy,cz]
      for(let i=0;i<5;i++){
       const limb=k=>[x+.13*Math.cos(k*1.257),g+1.25,z+.13*Math.sin(k*1.257)]
       tri(limb(i),fork,limb(i+1),'#776654')
      }
      for(let i=0;i<6;i++){
       tri(p(i+1),p(i),[cx,cy+(spike?2.5:rr),cz],spike?'#39563c':j%2?'#849460':'#738957')
       tri(p(i),p(i+1),[cx,cy-rr*.75,cz],'#506641')
      }
     }
    }
   })
  }
  replaceDefault(cell,h,{id:south?'leRoy1735':'leRoy1725',height,draw,blockedAt})
 })
}

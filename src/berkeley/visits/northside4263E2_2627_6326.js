// 2536 Virginia, Maps aerial and March 2025 Street View, facing 170 degrees.
// Rear garage use, openings, roof pitch, side elevations and heights inferred.
// The L returns east at the back of the parking court.
import {installed,replaceDefault} from '../outline.js'
const footprints=[
 [[3319,3454],[3324,3482],[3341,3479],[3343,3489],[3314,3494],[3308,3456]],
 [[3320,3406],[3328,3451],[3307,3454],[3305,3444],[3308,3443],[3304,3418],[3301,3419],[3299,3409]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 footprints.forEach((ring,house)=>{
  const points=ring.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===points.length&&points.every(([x,z])=>r.some(([X,Z])=>Math.hypot(x-X,z-Z)<.38)))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const [{cell,h}]=matches
  if(installed(h)||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
   ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','entry','interior','interiorMap','reconstruction','residence','heritage'].some(k=>h[k]))return
  const id=house?'virginia2536Court':'virginia2536Rear',height=house?10.15:3.34
  function edge([x,z],[X,Z]){
   const L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   return {x,z,a,b,L,at:(s,d=0)=>[x+a*s+b*d,z+b*s-a*d]}
  }
  const edges=points.map((p,n)=>{
   const e=edge(p,points[(n+1)%points.length]),L=e.L
   e.front=n===points.length-1
   e.gaps=house?e.front?[[L*.105,1.64]]:n===0?[[L*.5,1.74]]:n===1?[[L*.54,1.68]]:[]:
    n===0||n===1?Array.from({length:n?2:4},(_,k)=>[(k+.5)*L/(n?2:4),L/(n?2:4)-.36]):e.front?[[L*.5,1.58]]:[]
   return e
  })
  const front=edges.at(-1)
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,a,b,L,gaps,front:f})=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(s<-.1||s>L+.1)return false
    for(const [m,w] of gaps)if(Math.abs(s-m)<w/2)return Math.abs(s-m)>w/2-.09&&d>-.78&&d<.12
    return Math.abs(d)<.14||!!(house&&f&&s>L*.63&&s<L*.90&&d>0&&d<.68)
   })
  }
  function draw(B,{box,tri,T,ground}){
   const base=B.base,cap=B.eave-(house?1.54:.28),wall=house?'#bab797':'#b9b396',trim='#eee5cf',roof=house?'#654c41':'#827970'
   const plane=(e,s,d,y)=>{const [x,z]=e.at(s,d);return [x,y,z]}
   function slab(e,s,d,y,w,H,t,c){
    if(Math.min(w,H,t)<.001)return
    const [x,z]=e.at(s,d)
    box(x,y+H/2,z,w,H,t,Math.atan2(-e.b,e.a),c)
   }
   const flat=(y,c)=>{
    for(const ix of T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[]))
     tri(...ix.reverse().map(i=>[points[i][0],y,points[i][1]]),c,true)
   }
   flat(base+.03,'#908879');flat(cap,roof)
   function windowPane(e,s,y,w,H,d=.13,pair=false){
    const put=(u,v,W,h,t,c,off=0)=>slab(e,s+u,d+off,y+v,W,h,t,c)
    put(0,-.055,w+.12,H+.11,.09,trim)
    put(0,0,w,H,.055,y<base+2?'#645044':'#43565e',.055)
    put(0,H*.56,w,H*.44,.022,'#788584',.09)
    const cols=pair?6:w<.5?2:3
    for(let k=1;k<cols;k++)put(w*(k/cols-.5),0,pair&&k===3?.069:.022,H,.035,trim,.115)
    for(let k=1;k<4;k++)put(0,k*H/4,w,.025,.032,trim,.115)
    put(0,-.09,w+.2,.075,.21,'#e1d8bc',.075)
   }
   for(const e of edges){
    const {L,gaps,at,front:f}=e,n=edges.indexOf(e)
    const part=(l,r,lo,hi)=>slab(e,(l+r)/2,0,lo,r-l,hi-lo,.2,wall)
    let last=0
    for(const [s,w] of gaps){
     const l=s-w/2,r=s+w/2
     part(last,l,base-1,cap);last=r
     part(l,r,base-1,base)
     const levels=house&&f?3:1
     for(let k=0;k<levels;k++){
      const y=base+k*2.85
      part(l,r,y+2.32,k===levels-1?cap:y+2.85)
      for(const sign of [-1,1]){
       slab(e,s+sign*(w/2-.04),-.37,y,.09,2.32,.91,wall)
       slab(e,s+sign*(w/2-.075),-.7,y,.065,2.22,.21,'#443b32')
      }
      slab(e,s,-.42,y+2.28,w,.09,1.03,trim)
      if(k){
       slab(e,s,-.7,y,w,.1,1.65,'#736b59')
       slab(e,s,-1.43,y,w,2.31,.1,'#433f36')
       for(let j=1;j<=3;j++)slab(e,s,.04,y+j*.27,w,.05,.07,trim)
       slab(e,s,.04,y,.05,.82,.06,trim)
      }else{
       const [x,z]=at(s,-.48)
       B.doors?.push({x,z,y,length:w-.18,normal:Math.atan2(e.b,-e.a),primary:f})
      }
     }
    }
    part(last,L,base-1,cap)
    slab(e,L/2,0,cap-.14,L+.24,.16,.42,trim)
    slab(e,L/2,0,cap,L+.4,.105,.6,roof)
    if(!house){
     if(!gaps.length&&L>5)for(let s=2;s<L-1;s+=3.4)windowPane(e,s,base+1.68,1.25,.56)
     continue
    }
    if(f){
     for(let k=0;k<3;k++){
      const y=base+k*2.85
      windowPane(e,L*.323,y+.86,1.62,.87,.13,true)
      windowPane(e,L*.554,y+(k?1.06:.48),k?.39:.97,k?.71:1.19)
      slab(e,L*.45,.115,y+2.14,.23,.17,.05,'#827f6d')
     }
     const bay=[[.626,.06],[.697,.75],[.827,.75],[.903,.06]].map(([s,d])=>at(L*s,d))
     for(let q=0;q<3;q++){
      const v=edge(bay[q],bay[q+1])
      slab(v,v.L/2,0,base-.5,v.L+.08,cap-base+.5,.16,wall)
      for(let k=1;k<3;k++)windowPane(v,v.L/2,base+k*2.85+.56,v.L-.24,1.53)
      slab(v,v.L/2,0,cap-.17,v.L+.22,.16,.35,trim)
      tri(plane(e,L*.76,-.44,cap+.48),plane(v,0,0,cap),plane(v,v.L,0,cap),roof,true)
     }
    }else if(L>2.6){
     const count=Math.max(1,Math.round(L/3.17))
     for(let k=0;k<3;k++)for(let j=0;j<count;j++){
      const s=L*(j+.5)/count
      if(!k&&gaps.some(([m,w])=>Math.abs(s-m)<w/2+.91))continue
      windowPane(e,s,base+k*2.85+.68,Math.min(1.57,L/count*.56),k?1.48:1.07,.125,true)
     }
    }
   }
   if(!house){
    flat(cap+.12,'#827e72')
    for(const e of edges)slab(e,e.L/2,0,cap+.1,e.L+.12,.13,.16,'#a39c8b')
    const court=edges[0]
    for(let k=0;k<6;k++){
     const [x,z]=court.at((k+.5)*court.L/6,1.35)
     slab(court,(k+.5)*court.L/6,1.35,ground(x,z)-.06,court.L/6-.025,.068,2.52,'#9c9689')
    }
    return
   }
   const L=front.L,D=edges[0].L
   const ridge=[plane(front,L*.5,-4,B.eave),plane(front,L*.5,-D+4,B.eave)]
   const rim=points.map(([x,z])=>[x,cap+.06,z])
   for(let n=0;n<rim.length;n++){
    const j=(n+1)%rim.length,r=n>=1&&n<=4?1:0,t=j>=1&&j<=4?1:0
    tri(rim[j],rim[n],ridge[r],n%3?'#674d40':'#745449',true)
    if(t!==r)tri(rim[j],ridge[r],ridge[t],roof,true)
   }
   const land=(s,d,w,l,c)=>{
    const [x,z]=front.at(s,d)
    slab(front,s,d,ground(x,z)-.04,w,.06,l,c)
   }
   for(let k=0;k<5;k++){
    land(L*.565,.46+k*.82,L*.86,.83,'#657745')
    land(L*.105,.46+k*.82,1.43,.81,'#a19c90')
   }
   for(let k=0;k<12;k++)land(L+1.13,3.1-k*1.95,1.21,1.94,'#aea99a')
   land(L*.54,.48,L*.55,.89,'#62523a')
   function shrub(s,d,y,r,H,seed){
    const pos=(k,h,R)=>plane(front,s+r*R*Math.cos(k*Math.PI/4+seed),d+r*R*Math.sin(k*Math.PI/4+seed),y+h*H)
    for(let k=0;k<8;k++){
     const ring=i=>pos(i,.45+.09*Math.sin(3*i+seed),.92+.08*Math.cos(i*4+seed))
     tri(ring(k),ring(k+1),pos(0,1,0),['#485f31','#65783b','#536b37'][(k+seed)%3],true)
     tri(ring(k+1),ring(k),pos(0,0,0),'#344825',true)
    }
   }
   function limb(s,d,y,u,v,Y,r,t){
    const arc=(i,x,z,h,R)=>plane(front,x+R*Math.cos(i*Math.PI/3),z+R*Math.sin(i*Math.PI/3),h)
    for(let k=0;k<6;k++){
     const a=i=>arc(i,s,d,y,r),b=i=>arc(i,u,v,Y,t),c=k%3?'#715e4c':'#877461'
     tri(a(k),b(k),a(k+1),c,true);tri(a(k+1),b(k),b(k+1),c,true)
    }
   }
   function tree(s,d,H,bare){
    const y=ground(...front.at(s,d)),r=bare?.235:.078
    limb(s,d,y-.12,s+.03,d,y+.26,r*1.5,r)
    limb(s+.03,d,y+.26,s-.08,d,y+H*.72,r,r*.64)
    for(let k=0;k<7;k++){
     const a=k*2.4,u=s+Math.cos(a)*(bare?.84:.44),v=d+Math.sin(a)*(bare?.78:.4),h=y+H*(.6+.047*k)
     limb(s-.04,d,y+H*(.38+.05*k),u,v,h,r*.66,r*.35)
     for(let m of [-1,1]){
      const X=u+.26*Math.cos(a+m),Z=v+.23*Math.sin(a+m)
      limb(u,v,h,X,Z,h+.27,r*.4,r*.23)
      if(!bare)shrub(X,Z,h-.2,.49,.85,k)
     }
    }
   }
   tree(L*.76,1.65,2.55,false);tree(L*.18,5.15,4.85,true)
   for(let k=0;k<9;k++){
    const s=L*(.29+k*.062)
    shrub(s,.67,ground(...front.at(s,.67)),.34,.36+.26*Math.sin(k)**2,k)
   }
   for(let k=0;k<3;k++){
    const s=-.53,d=-3-k*2.5,y=ground(...front.at(s,d))
    limb(s,d,y,s,d,y+3,.13,.07)
    for(let j=0;j<9;j++)shrub(s+.07*Math.sin(j),d,y+.65+j*.95,.65-j*.055,2.48,j)
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}

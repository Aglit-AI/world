// 2601 Ridge Road, north side. March 2025 Street View r5yCEOOewOcwSECzT49g5Q
// and Maps aerial. Heights, hidden entry, rear/side bays, plant species and
// garden depths inferred. Jacobs across the road is campus and excluded.
import {installed,replaceDefault} from '../outline.js'
const ring=[[3677,3692],[3662,3694],[3663,3701],[3626,3707],[3622,3681],[3662,3674],[3660,3661],[3672,3659]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 const pts=ring.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
 const hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  const r=h.rim?.[0]
  if(h.rim?.length===1&&r.length===8&&pts.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.4)))hits.push({cell,h})
 }
 if(hits.length!==1)return
 const [{cell,h}]=hits
 if(installed(h)||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
 ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','entry','interior','interiorMap','reconstruction','residence','heritage'].some(k=>h[k]))return
 const id='ridge2601Brick3677',height=11.6
 const edges=pts.map(([x,z],k)=>{
  const [u,v]=pts[(k+1)%8],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
  return {x,z,L,a,b,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
 })
 function blockedAt(x,z){
  return edges.some(({x:u,z:v,a,b,L},k)=>{
   const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
   if(k===0&&Math.abs(s-L/2)<1.02)return Math.abs(s-L/2)>.89&&d>-.95&&d<.12
   return s>-.1&&s<L+.1&&Math.abs(d)<.12
  })
 }
 function draw(B,{box,tri,ground}){
  const base=B.base,brick='#915e4e',slate='#747d81',trim='#a5b3b2',dark='#34474a'
  const face=(p,q,r,c)=>tri(p,q,r,c,true)
  function sheet(p,q,r,t,c){face(p,q,r,c);face(p,r,t,c)}
  edges.forEach(({at,L,yaw},k)=>{
   function block(s,d,y,w,h,t,c){
    const [x,z]=at(s,d);box(x,base+y+h/2,z,w,h,t,yaw,c)
   }
   const mid=L/2
   if(k===0){
    for(const side of [-1,1]){
     block(mid+side*(mid+1)/2,0,-.4,mid-1,3.25,.24,brick)
     block(mid+side*.97,-.42,0,.12,2.85,1,brick)
     block(mid+side*.84,-.87,0,.1,2.55,.12,trim)
    }
    block(mid,0,2.85,2, .22,.67,trim)
    block(mid,-.88,2.52,1.8,.33,.08,dark)
    block(mid,0,2.85,L,3.65,.24,brick)
   }else block(mid,0,-.4,L+.06,6.9,.23,brick)
   block(mid,.09,6.25,L+.15,.24,.43,dark)
   block(mid,.08,3.2,L,.075,.18,'#b88a72')
   function window(s,y,d=.145){
    block(s,d,y,1.55,1.87,.11,dark)
    for(const side of [-1,1])block(s+side*.35,d+.075,y+.11,.62,1.62,.05,side<0?'#4a6069':'#30404b')
    block(s,d+.11,y,.07,1.83,.05,trim)
    block(s,d+.12,y+1.26,1.42,.065,.07,trim)
    block(s,d+.08,y-.06,1.75,.12,.28,'#bea88f')
   }
   const bays=k===2?5:Math.max(1,Math.round(L/3.45))
   for(let n=0;n<bays;n++){
    const s=(n+.5)*L/bays
    if(k!==0||Math.abs(s-mid)>1.9)window(s,.91)
    window(s,4.01)
   }
   if(k!==2)return
   const p=(s,d,y)=>{const [x,z]=at(s,d);return [x,base+y,z]}
   for(const s of [L*.24,L*.76]){
    block(s,.18,6.32,3.65,2.54,.34,brick)
    window(s,6.75,.38)
    face(p(s-1.83,.36,8.86),p(s+1.83,.36,8.86),p(s,.36,10.62),brick)
    for(const sign of [-1,1]){
     sheet(p(s,.62,10.75),p(s+sign*2.14,.62,8.71),p(s+sign*2.14,-3.1,8.71),p(s,-5.3,10.75),slate)
     sheet(p(s,.65,10.75),p(s+sign*2.14,.65,8.71),p(s+sign*2.14,.65,8.5),p(s,.65,10.54),trim)
    }
   }
   for(const s of [2.2,L-3.1]){
    block(s,-5,8.8,1.04,3.58,.87,brick);block(s,-5,12.3,1.18,.2,1.02,'#744b3c')
   }
   // Fence and ivy stop short of the east approach.
   function garden(s,d,y,w,h,t,c){
    const [x,z]=at(s,d);box(x,ground(x,z)+y+h/2,z,w,h,t,yaw,c)
   }
   for(let n=0;n<18;n++){
    garden(n,10.2,0,1.01,.86,.31,'#865948')
    garden(n,10.2,.86,1.02,.09,.4,'#a77863')
    garden(n,10,.9,1.01,1.26,.1,'#99734f')
    garden(n,8.6,0,1.01,.06,2.5,'#53633b')
   }
   function crown(s,d,y,r,seed){
    const [x,z]=at(s,d),g=ground(x,z)+y
    const point=(n,h,w)=>[x+r*w*Math.cos(n),g+r*h,z+r*w*Math.sin(n)]
    for(let n=0;n<9;n++){
     const angle=t=>seed+t*2*Math.PI/9
     const arc=t=>point(angle(t),.15*Math.sin(3*t),1+.13*Math.sin(5*t+seed))
     face(arc(n),arc(n+1),point(seed,.99,.14),['#465f32','#58713a','#647d43'][n%3])
     face(arc(n+1),arc(n),point(seed,-.77,.12),'#354f2e')
    }
   }
   for(let n=0;n<32;n++)crown(.47*n,9.86+.26*Math.sin(n),1.4+.35*Math.sin(n*4),.85+.23*Math.cos(n),n)
   for(const [s,d,H] of [[2,7,8],[14,6,10],[8,5,4]]){
    garden(s,d,0,.26,H*.78,.26,'#665744')
    for(let n=0;n<12;n++)crown(s+Math.sin(n*2.4)*H*.21,d+Math.cos(n*2.4)*H*.21,H*(.55+n*.039),H*.19,n)
   }
  })
  const pt=(k,y)=>[pts[k][0],base+y,pts[k][1]]
  const mid=(a,b,y)=>[(pts[a][0]+pts[b][0])/2,base+y,(pts[a][1]+pts[b][1])/2]
  const west=mid(3,4,height),east=mid(2,5,height)
  sheet(pt(3,6.5),pt(2,6.5),east,west,slate)
  sheet(pt(4,6.5),pt(5,6.5),east,west,'#626d75')
  face(pt(3,6.5),pt(4,6.5),west,brick)
  face(pt(2,6.5),pt(5,6.5),east,brick)
  const a=mid(0,1,9.8),b=mid(6,7,9.8)
  sheet(pt(0,6.5),pt(7,6.5),b,a,slate)
  sheet(pt(1,6.5),pt(6,6.5),b,a,'#69737c')
  face(pt(0,6.5),pt(1,6.5),a,brick);face(pt(6,6.5),pt(7,6.5),b,brick)
  face(pt(1,6.5),pt(2,6.5),pt(5,6.5),slate)
 }
 replaceDefault(cell,h,{id,height,draw,blockedAt})
}

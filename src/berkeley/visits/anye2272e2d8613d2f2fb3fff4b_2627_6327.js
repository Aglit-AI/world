// Telegraph at Carleton. © OpenStreetMap contributors, ODbL.
// Street and satellite observations. Heights, concealed elevations, planting
// spacing and roof equipment inferred. Keep entrances open to the sidewalk.
import {installed,replaceDefault} from '../outline.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'

const s=Math.sin(.16),c=Math.cos(.16)
const trim='#344b48',glass='#58717a',cream='#d6ccba',brick='#904f40'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const m=frame.span/4096,X=(i-frame.ox)*frame.span+3500*m,Z=(j-frame.oz)*frame.span+3000*m
 for(const [id,left,right,back,front] of [[819915489,-17,20,-71,5],[819915678,24,66,-62,-12]]){
  const tall=id===819915489,hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const ring=h.rim?.[0]
   if(!ring?.length)continue
   const u=[],v=[]
   for(const [x,z] of ring){
    u.push(((x-X)*s+(z-Z)*c)/m)
    v.push(((x-X)*c-(z-Z)*s)/m)
   }
   const a=Math.min(...u),b=Math.max(...u),d=Math.min(...v),f=Math.max(...v)
   if(Math.max(Math.abs(a-left),Math.abs(b-right),Math.abs(d-back),Math.abs(f-front))<4)
    hits.push({h,cell,a,b,d,f})
  }
  if(hits.length!==1)continue
  const {h,cell,a,b,d,f}=hits[0]
  if(installed(h)||h.rim.length!==1||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(k=>k!=null&&k!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue
  const x=X+m*(s*a+c*f),z=Z+m*(c*a-s*f),W=(b-a)*m,D=(f-d)*m
  const door=W*(tall?.24:.54),gap=tall?1:.85,face=tall?-1.35:0
  const end=tall?W:W*.75,notch=tall?0:W*.13
  const plan=tall?[[0,face],[W,face],[W,-D],[0,-D]]:
   [[notch,0],[end,0],[end,-3],[W,-3],[W,-D*.42],[end,-D*.42],[end,-D],[0,-D],[0,-D*.27],[notch,-D*.27]]
  function blockedAt(A,B){
   const u=(A-x)*s+(B-z)*c,v=(A-x)*c-(B-z)*s
   if(Math.abs(Math.abs(u-door)-gap)<.12&&v<=face&&v>=face-1)return true
   return plan.some(([l,r],k)=>{
    const [e,g]=plan[(k+1)%plan.length]
    if(!k&&Math.abs(u-door)<gap)return false
    return u>=Math.min(l,e)-.13&&u<=Math.max(l,e)+.13&&v>=Math.min(r,g)-.13&&v<=Math.max(r,g)+.13
   })
  }
  function draw(bld,kit){
   const {band:B,p}=surface(x,z,s,c,kit),y=bld.base,t=bld.eave
   const grade=(u,v)=>{const [A,,C]=p(u,0,v);return kit.ground(A,C)}
   const pane=(A,u,h,v,w,H)=>{
    A(u,h,v,w+.14,H+.14,.14,trim)
    A(u,h,v+.08,w,H,.055,glass)
    for(const q of [-.23,.23])A(u+w*q,h,v+.12,.055,H,.05,trim)
    A(u,h+H*.27,v+.12,w,.055,.05,trim)
   }
   const roof=tall?t-1.7:t
   plan.forEach(([l,r],k)=>{
    const [e,g]=plan[(k+1)%plan.length],L=Math.hypot(e-l,g-r)
    const [A,,C]=p(l,0,r),[E,,G]=p(e,0,g)
    const {band:F}=surface(A,C,(E-A)/L,(G-C)/L,kit)
    const color=tall?(k===1?'#895f54':cream):(k===0||k===6?brick:cream)
    const base=Math.min(y,grade(l,r),grade(e,g))-.45
    const wall=(lo,hi,Y,T)=>F((lo+hi)/2,(Y+T)/2,-.1,hi-lo,T-Y,.2,color)
    if(!k){
     wall(0,door-l-gap,base,roof)
     wall(door-l+gap,L,base,roof)
     wall(door-l-gap,door-l+gap,y+2.65,roof)
    }else{
     wall(0,L,base,roof)
     const n=Math.floor(L/(tall?4.1:3))
     for(let j=0;j<n;j++)for(let row=0;row<(tall?3:1);row++)
      pane(F,(j+.5)*L/n,y+(tall?5.55+row*3.16:4.85),.045,tall?2.1:2.35,tall?1.52:1.24)
    }
    F(L/2,roof,-.08,L,.22,.32,'#ada392')
   })
   for(const q of [-1,1]){
    B(door+q*gap,y+1.33,face-.5,.14,2.66,1.05,trim)
    B(door+q*(gap+.2),y+1.3,face+.05,.29,2.6,.2,cream)
   }
   B(door,y+2.63,face-.45,2*gap,.14,1.12,trim)
   const path=(l,r,v,w,color)=>kit.quad(...[[l,v],[r,v],[r,w],[l,w]].map(([u,d])=>p(u,grade(u,d)+.035,d)),color)
   path(door-1.17,door+1.17,face-1,face+(tall?1.8:4.5),tall?'#c4b9a7':'#b47661')
   if(tall){
    const slate='#474953',ridge=W/2
    B(W/2,roof-.15,-(D+1.35)/2,W,.28,D-1.35,'#777474')
    for(const edge of [0,W]){
     const u=edge===0?-.22:W+.22
     const pts=[p(u,roof,face+.3),p(ridge,t,face+.3),p(ridge,t,-D*.44),p(u,roof,-D*.44)]
     kit.quad(...(edge?pts:pts.reverse()),slate)
     B((edge+ridge)/2,roof+.05,face-.15,W/2,.16,.4,cream)
    }
    for(const v of [face,-D*.44])kit.tri(p(0,roof,v),p(W,roof,v),p(ridge,t,v),cream)
    for(let k=0;k<3;k++){
     const u=W*(k+.5)/3,w=W/3-.78,H=k===1?3:2,top=y+4+H*3.16
     B(u,(y+4+top)/2,face+.63,w,top-y-4,1.55,'#80594e')
     B(u,top,face+.63,w+.2,.16,1.72,trim)
     for(let j=0;j<H;j++){
      const h=y+4+j*3.16
      for(let n=0;n<13;n++)B(u,h+n*.24,face+1.43,w,.035,.055,'#a37b69')
      for(const q of [-1,1])pane(B,u+q*w*.245,h+1.65,face+1.5,w*.42,1.82)
     }
    }
    for(let k=0;k<8;k++){
     const u=W*(k+.5)/8
     if(Math.abs(door-u)>gap+W/16)pane(B,u,y+1.86,face+.04,W/8-.27,3.16)
    }
    B(W/2,y+3.8,face+.23,W,.44,.58,'#262a2c')
    // Two fascia panels visible from Telegraph, either side of the street trees.
    for(const u of [W*.22,W*.79]){
     const [a,,z0]=p(u,0,face+.52)
     kit.signs?.push({name:'The Joint Chiropractic',engraved:true,light:true,
      theme:{tint:'#262a2c'},plaque:y+3.8,projection:.03,letterHeight:.2,
      front:{a,c:z0,nx:c,nz:-s,l:W*.29}})
    }
    for(const u of [W*.04,W*.92]){
     const h=grade(u,face+.14)
     B(u,(h+y+3.58)/2,face+.14,.52,y+3.58-h,.36,cream)
     B(u,h+.28,face+.16,.56,.56,.4,'#484a49')
    }
    for(let k=0;k<4;k++)B(W*.34+k*.95,roof+.4,-D*.8, .76,.85,1.6,'#a5a7a4')
   }else{
    B(end/2,t-.1,-D*.635,end,.2,D*.73,'#c1bcb3')
    B((end+notch)/2,t-.1,-D*.135,end-notch,.2,D*.27,'#ccc6bb')
    B((W+end)/2,t-.1,-(D*.42+3)/2,W-end,.2,D*.42-3,'#bdb6af')
    for(let k=0;k<40;k++){
     const H=y+k*.16
     if(H>t)break
     for(const [l,r] of H<y+2.7?[[notch,door-gap],[door+gap,end]]:[[notch,end]])
      B((l+r)/2,H,.012,r-l,.012,.02,'#c3987d')
    }
    B(W*.55,y+3.18,1,W*.88,.23,2.55,'#c2ad8e')
    for(let k=0;k<10;k++)B(end+.27*k,y+3.3,1,.09,.13,2.5,cream)
    for(let k=0;k<5;k++)B(W*.26+k*1.55,t+.42,-D*.69,1.22,.84,1.65,'#aaa69b')
    for(const [l,r,v] of [[notch,door-1.3,2.85],[door+1.3,end,1.6]]){
     for(let u=l+.24;u<r;u+=.46){
      const h=grade(u,v)
      B(u,h+.12,v,.48,.24,.92,brick)
      B(u,h+.56,v,.52,.67+.1*Math.sin(7*u),.81,'#49572e')
      B(u,h+.89,v,.42,.16,.63,'#637544')
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'telegraph-'+id,height:tall?15.65:6.65,draw,blockedAt})
  for(const [u,v] of tall?[[2,3.1],[W-2,2.7],[-2,-D*.55]]:[[notch+1,4.1],[notch+4,3.7],[W+.9,-9]]){
   const A=x+s*u+c*v,C=z+c*u-s*v
   const dest=data.cells.get(Math.floor(A/128)+','+Math.floor(C/128))
   if(dest?.trees&&![...data.cells.values()].some(q=>q.trees?.some(([a,b])=>Math.hypot(A-a,C-b)<3)))dest.trees.push([A,C,'street'])
  }
 }
}

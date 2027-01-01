// EFTO-4352. Google satellite and March 2025 Street View, Virginia at Euclid.
// Heights, side and rear openings, north side entrance, planting depths and grades inferred.
import {installed,replaceDefault} from '../outline.js'
const lots=[
 [[3169,3426],[3171,3436],[3175,3435],[3179,3461],[3171,3462],[3171,3465],[3138,3470],[3138,3468],[3118,3471],[3116,3457],[3118,3457],[3115,3435],[3137,3432],[3139,3448],[3150,3446],[3147,3429]],
 [[3123,3347],[3131,3391],[3122,3393],[3121,3387],[3106,3389],[3099,3351]]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 lots.forEach((lot,north)=>{
  const pts=lot.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const ring=h.rim?.[0]
   if(h.rim?.length===1&&ring.length===pts.length&&pts.every(([x,z])=>ring.some(([a,b])=>Math.hypot(a-x,b-z)<.48)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const ring=pts.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<.48))
  if(new Set(ring).size!==pts.length)return
  const sides=ring.map(([x,z],k)=>{
   const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {x,z,a,b,L,k,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  const entry=sides[north?4:13],door=north?2.1:entry.L*.72,height=north?9.65:6.85
  function blockedAt(x,z){
   return sides.some(e=>{
    const s=(x-e.x)*e.a+(z-e.z)*e.b
    return s>=0&&s<=e.L&&Math.abs((x-e.x)*e.b-(z-e.z)*e.a)<.14&&(e!==entry||Math.abs(s-door)>.84)
   })
  }
  function draw(B,{box,tri,ground}){
   const y=B.base,H=B.eave-y,N=north?3:2,F=H/N
   const wall=north?'#c3c8c2':'#b5afa3',trim=north?'#f6f4e9':'#655f53',iron='#393d3b'
   function part(e,s,d,b,w,t,l,c){
    const [x,z]=e.at(s,d)
    if(w>0&&t>0)box(x,y+b+t/2,z,w,t,l,Math.atan2(-e.b,e.a),c)
   }
   for(const e of sides){
    const {k,L,at}=e,P=(...args)=>part(e,...args)
    const bottom=Math.min(-.24,ground(...at(0,0))-y-.18,ground(...at(L,0))-y-.18)
    const panel=(a,b)=>P((a+b)/2,0,bottom,b-a,H-bottom,.2,wall)
    if(e===entry){
     panel(0,door-.86);panel(door+.86,L)
     P(door,0,2.46,1.72,H-2.46,.2,wall)
     for(const sign of [-1,1])P(door+sign*.91,-.43,0,.13,2.48,1,trim)
     P(door,-.43,2.42,1.92,.12,1.18,trim)
     P(door,.38,2.58,2.3,.12,1.15,iron)
     P(door-.64,.13,1.35,.17,.32,.13,'#f5db99')
    }else panel(0,L)
    P(L/2,0,H-.14,L+.25,.19,north?.34:1.12,north?trim:'#e1d6b2')
    P(L/2,0,H+.03,L+.27,.1,north?.36:1.17,north?'#939999':'#575848')
    const front=north?[1,3].includes(k):[11,15].includes(k)
    if(north&&front)for(let t=.2;t<H-.16;t+=.17)P(L/2,.104,t,L,.021,.03,'#979f99')
    if(!north)P(L/2,.103,F,L,.063,.055,trim)
    const count=front?2:Math.floor(L/3.15)
    for(let f=0;f<N;f++)for(let m=0;m<count;m++){
     let s=(m+.5)*L/count
     if(front&&!north)s=m?L-1.1:1.1
     if(front&&north)s=L*(k===1?.54:.64)+(m-.5)*1.21
     if(e===entry&&Math.abs(s-door)<1.95&&!f)continue
     const w=north?1.02:1.58,t=north?2.08:1.46,b=f*F+(north?.59:.96)
     P(s,.135,b-.08,w+.18,t+.16,.12,trim)
     P(s,.21,b,w,t,.044,(m+f)%3?'#647477':'#899495')
     P(s,.245,b+.05,w-.1,t*.48,.03,'#b5b5a9')
     if(north)P(s,.27,b+t*.51,w,.055,.05,trim)
     else P(s,.27,b,.055,t,.05,trim)
     P(s,.19,b-.12,w+.27,.09,.32,trim)
    }
   }
   // Slice the actual concave ring between consecutive vertex elevations in plan.
   const zs=[...new Set(ring.map(p=>p[1]))].sort((a,b)=>a-b)
   for(let q=1;q<zs.length;q++){
    const lo=zs[q-1],hi=zs[q],mid=(hi+lo)/2
    const cuts=sides.filter(e=>(e.z>mid)!==(ring[(e.k+1)%ring.length][1]>mid)).map(e=>z=>[e.x+(z-e.z)*e.a/e.b,y+H,z]).sort((a,b)=>a(mid)[0]-b(mid)[0])
    for(let p=0;p<cuts.length;p+=2){
     const l=cuts[p],r=cuts[p+1]
     for(const [a,b,c] of [[l(lo),l(hi),r(hi)],[l(lo),r(hi),r(lo)]])
      if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))>.00001)tri(a,b,c,'#c4c2b9',true)
    }
   }
   if(!north){
    const P=(...args)=>part(entry,...args)
    P(entry.L/2,.79,F-.17,entry.L,.17,1.61,'#948675')
    for(let m=0;m<18;m++){
     const d=1.74+m*.287
     P(1.24,d,F*(17-m)/18,1.6,.145,.31,'#966953')
     for(const s of [.49,1.99]){
      P(s,d,F*(17-m)/18,.044,1,.044,iron)
      P(s,d,F*(17-m)/18+.96,.073,.09,.34,iron)
     }
    }
    P(door,.12,F,1.1,2.3,.14,'#655646')
    P(door,.22,F+1,.72,1,.08,'#536366')
   }
   // Inferred paths follow the clear side of the stair and the west elevation.
   const path=(e,s,d,w,l)=>{
    const g=ground(...e.at(s,d))-y
    part(e,s,d,g-.04,w,.07,l,'#b4ad9e')
   }
   if(north){
    path(entry,door,.82,1.68,1.65)
    for(let i=0;i<8;i++)path(entry,door-.55-i*.65,1.04,.67,1.32)
   }else{
    for(let i=0;i<16;i++)path(entry,door,.34+i*.65,1.58,.67)
    for(let i=0;i<10;i++)part(entry,2.19+i*.27,1.58,F,.036,.96,.04,iron)
    part(entry,3.41,1.58,F+.96,2.57,.06,.06,iron)
   }
   for(const k of north?[1,3]:[11,15]){
    const e=sides[k],L=e.L,P=(...args)=>part(e,...args)
    const base=ground(...e.at(L/2,1.3))-y
    P(L/2,1.22,base-.08,L,.17,2.23,'#646f39')
    P(L/2,2.34,base-.15,L,.42,.16,'#a9a396')
    for(let m=.48;m<L-.15;m+=.86){
     const t=.5+.33*Math.sin(m*4)**2+(m>L*.4&&m<L*.72?.83:0)
     P(m,1.2,base,.87,t,1.14,north?'#737338':'#394e2e')
     P(m,1.17,base+t-.09,.64,.24,.85,'#53632e')
     P(m,1.96,base,.73,.4,.54,'#859245')
     if(north)P(m,2.29,base,.045,1.36,.045,iron)
    }
    if(north){
     P(L/2,2.29,base+1.32,L,.05,.05,iron)
     for(let j=1;j<5;j++)P(L/2,2.29,base+j*.26,L,.016,.016,'#787976')
    }
    if(k===15||k===1){
     P(1,1,base,.24,2.7,.24,'#635345')
     for(let m=0;m<5;m++)P(1+.6*Math.sin(m*2),1+.62*Math.cos(m*2),base+1.85+m*.23,1.28,1.5,1.35,m%2?'#46562e':'#586b39')
    }
   }
  }
  replaceDefault(cell,h,{id:north?'virginia2479G5':'virginiaEuclidCourtG5',height,draw,blockedAt})
 })
}

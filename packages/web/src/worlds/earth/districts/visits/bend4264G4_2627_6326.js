// EFTO-4351. Virginia Street, Google panorama TucHbuKDpipFH8LcGIb8NA
// March 2025 and Google/Airbus aerial. Grades, heights, side entry at 2452,
// rear openings and roof pitches inferred. Preserve surveyed interiors.
import {installed,replaceDefault} from '../outline.js'
const lots=[
 [[3040,3454],[3048,3500],[3026,3504],[3023,3487],[3027,3486],[3025,3474],[3022,3474],[3019,3458]],
 [[3028,3365],[3029,3365],[3029,3368],[3028,3368],[3033,3396],[3030,3396],[3030,3399],[3014,3402],[3008,3368],[3009,3368],[3008,3366],[3014,3365],[3014,3367],[3017,3366],[3016,3356],[3026,3354]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 lots.forEach((lot,k)=>{
  const pts=lot.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   // The 20261227 vector tile omits the small west jog on the north lot.
   const ring=k&&r?.length===14?pts.filter((_,n)=>n!==8&&n!==9):pts
   if(h.rim?.length===1&&r.length===ring.length&&ring.every(([x,z])=>r.some(([u,v])=>Math.hypot(u-x,v-z)<.48)))hits.push({cell,h,ring})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const ring=hits[0].ring
  const sides=ring.map(([x,z],n)=>{
   const [X,Z]=ring[(n+1)%ring.length],L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   return {L,a,b,x,z,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  const f=sides[k?6:7],W=f.L,entry=k?f:sides[0],door=k?W*.22:3.4,height=k?7.78:7.96
  function blockedAt(x,z){
   return sides.some(e=>{
    const s=(x-e.x)*e.a+(z-e.z)*e.b
    return s>=0&&s<=e.L&&Math.abs((x-e.x)*e.b-(z-e.z)*e.a)<.13&&(e!==entry||Math.abs(s-door)>.83)
   })
  }
  function draw(B,{box,tri,ground}){
   const y=B.base,H=B.eave-y,wall=k?'#e4d9bc':'#826c59',trim='#f7f0dd',metal='#383231',tile='#b65739'
   function part(e,s,d,b,w,t,l,c){
    const [x,z]=e.at(s,d)
    if(w>0&&t>0)box(x,y+b+t/2,z,w,t,l,Math.atan2(-e.b,e.a),c)
   }
   const front=(...a)=>part(f,...a)
   function glass(e,s,b,w,t,d=.12){
    part(e,s,d,b-.09,w+.18,t+.18,.11,trim)
    part(e,s,d+.07,b,w,t,.05,'#455358')
    part(e,s,d+.11,b,.043,t,.04,trim)
    part(e,s,d+.11,b+t*.65,w,.046,.04,trim)
    part(e,s,d+.06,b-.12,w+.28,.09,.24,trim)
   }
   for(const e of sides){
    const {L,at}=e,base=Math.min(-.25,ground(...at(0,0))-y-.2,ground(...at(L,0))-y-.2)
    const panel=(a,b)=>part(e,(a+b)/2,0,base,b-a,H-base,.2,wall)
    if(e===entry){
     panel(0,door-.86);panel(door+.86,L)
     part(e,door,0,3.05,1.74,H-3.05,.2,wall)
     for(const sign of [-1,1]){
      part(e,door+sign*.86,-.42,0,.14,3.1,.92,wall)
      part(e,door+sign*.91,.18,0,.24,3.32,.4,trim)
      part(e,door+sign*.76,-.83,0,.14,2.97,.16,'#533629')
     }
     part(e,door,.14,3.24,2.28,.19,.63,trim)
     part(e,door,-.44,2.72,1.65,.33,1,'#503733')
    }else panel(0,L)
    part(e,L/2,0,H-.17,L+.19,.19,.45,trim)
    if(e!==f&&L>3)for(let s=1.6;s<L-1;s+=3.25)
     if(e!==entry||Math.abs(s-door)>1.85)for(const b of [1.25,4.88])glass(e,s,b,1.03,1.76)
   }
   function point(s,d,b){const [x,z]=f.at(s,d);return [x,y+b,z]}
   const face=(a,b,c,color)=>tri(a,b,c,color,true)
   if(k){
    for(const e of sides)part(e,e.L/2,0,H,e.L,.22,.16,wall)
    front(W*.45,-8,H-.12,W+.89,.15,15.7,'#dedad2')
    front(1.4,-17.75,H-.11,4.5,.15,4.65,'#dbd7cc')
    for(let n=0;n<10;n++)front(W/2,.26-n*.19,H+n*.085,W+.89,.13,.24,n%2?tile:'#cb7250')
    for(const b of [1.04,4.68]){
     front(W*.68,.23,b-.36,W*.44,.33,.74,trim)
     for(let n=-1;n<=1;n++)glass(f,W*.68+n*.97,b,.85,2.17,.38)
    }
    glass(f,door,4.91,.65,1.95);glass(f,.39,1.2,.42,1.65)
    for(const [s,w,b] of [[W*.68,3.63,4.41],[door,1.03,4.65]]){
     front(s,.6,b,w,.13,.86,trim)
     for(let a=-w/2;a<=w/2;a+=.15)front(s+a,1,b,.028,.86,.032,metal)
     front(s,1,b+.84,w,.054,.06,metal)
    }
   }else{
    const D=sides[0].L,A=point(-.34,.38,H),C=point(W+.34,.38,H),E=point(W+.34,-D-.3,H),F=point(-.34,-D-.3,H),P=point(W/2,-4,H+1.94),Q=point(W/2,-D+4,H+1.94)
    for(const [a,b,c] of [[A,C,P],[C,E,Q],[C,Q,P],[E,F,Q],[F,A,P],[F,P,Q]])face(a,b,c,'#675443')
    for(const s of [W*.23,W*.77]){
     front(s,.18,0,2.74,H,.64,wall)
     for(const b of [1.43,4.88])for(const n of [-1,0,1])glass(f,s+n*.91,b,n?.62:1.01,1.99,.55)
     face(point(s-1.58,.66,H),point(s+1.58,.66,H),point(s,.66,H+1.08),'#513e37')
     for(let n=0;n<14;n++)front(s,.23,H+n*.078,3.2-n*.22,.09,.93,trim)
     front(s,.75,H+.09,.21,.48,.09,metal)
    }
    front(W-.06,-3,H-2,.63,3.2,.83,'#904732')
   }
   function yard(s,d,w,t,l,c,b=0){front(s,d,ground(...f.at(s,d))-y+b,w,t,l,c)}
   const path=k?door:W+1.12
   for(let n=0;n<6;n++)yard(path,n+.5,1.86,.09,1.02,k?'#b87d67':'#b9b3a9',-.05)
   if(k)for(let n=0;n<5;n++)yard(path,1.6-n*.3,2,.1*(n+1),.32,'#978179')
   for(let s=.3;s<W;s+=.57){
    if(Math.abs(path-s)<1.21)continue
    yard(s,3,.58,.06,4.5,'#797e40',-.04)
    yard(s,4.83,.64,(k?1.36:.77)+.08*Math.sin(s*4),.78,'#485727')
    if(!k)yard(s,1.6,.67,1.18+.16*Math.sin(s),.91,'#34451f')
    if(k)for(let n=0;n<3;n++)yard(s+n*.19,5.31,.034,1.32,.035,metal)
    if(k)yard(s,5.31,.6,.055,.055,metal,1.23)
   }
  }
  replaceDefault(cell,h,{id:k?'virginia826243094':'virginia826209434',height,draw,blockedAt})
 })
}

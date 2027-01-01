// EFTO-4213. March 2025 Street View at 37.87133,-122.29470 (345/165)
// and 37.87129,-122.29491, Google satellite. Heights, pitches, hidden returns,
// north fenced entry and planting extents are estimates, not surveyed interiors.
import {replaceDefault} from '../outline.js'
const lots=[["7b358a0f-d1dc-46a7-bc8e-86d5906465b0",[[918,778],[923,777],[928,799],[916,802],[915,798],[910,800],[905,779],[918,776]]],["cdc5e972-7bef-44f4-858f-b14da049f49c",[[952,780],[953,779],[956,793],[937,798],[931,773],[949,769]]],["719fc773-1a90-405f-a6ab-030a3ad3259b",[[931,866],[935,865],[936,868],[943,867],[949,892],[933,897],[926,871],[931,869]]],["e4c215a5-fae6-466e-91ff-d561d901038d",[[981,879],[981,883],[976,884],[978,893],[968,895],[966,889],[963,890],[957,864],[976,859]]]]
export function apply(data,frame,key,i,j){
 if(i!==2626||j!==6327)return
 const unit=frame.span/4096, point=([a,b])=>[(i-frame.ox)*frame.span+a*unit,(j-frame.oz)*frame.span+b*unit]
 const cells=[...data.cells.values()], angle=Math.atan(.255), c=Math.cos(angle),s=Math.sin(angle)
 for(const [n,[id,ring]] of lots.entries()){
  const rim=ring.map(point), matches=[]
  for(const cell of cells)for(const h of cell.houses)
   if(h.rim?.length===1&&h.rim[0].length===rim.length&&rim.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(x-a,z-b)<.001)))matches.push([cell,h])
  if(matches.length!==1||cells.some(k=>k.sites.some(v=>v.id===id)))continue
  const [cell,h]=matches[0]
  if(h.detailTier<3||h.coverageTier<3||h.styleInfo?.spec||'authored protected locked name owner claimed reserved handmade edited model reviewedShell part hidden tiered plan draw entryId campusArt'.split(' ').some(k=>h[k])||!(h.height>0))continue
  if((h.detailTier!=null&&h.detailTier!==4)||(h.coverageTier!=null&&h.coverageTier!==4)||
    h.lift||h.profile||h.planOnly||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost)continue
  const side=n<2?1:-1, height=[3.05,5.55,3.1,3.35][n]
  const [ox,oz]=point([952,1072-.255*952])
  const local=([x,z])=>[(x-ox)*c-(z-oz)*s,-side*((x-ox)*s+(z-oz)*c)]
  const world=(u,v)=>[ox+c*u-side*s*v,oz-s*u-side*c*v]
  const poly=rim.map(local),xs=poly.map(p=>p[0])
  const mid=(Math.min(...xs)+Math.max(...xs))/2
  const doorEdge=[4,2,0,7][n], doorU=(frontIndex=>n===0||n===2?(poly[frontIndex][0]+poly[frontIndex+1][0])/2:n===1?-1.45:3.05)(doorEdge)
  const edges=poly.map(([a,b],k)=>{
   const [d,e]=poly[(k+1)%poly.length],len=Math.hypot(d-a,e-b)
   const dx=(d-a)/len,dz=(e-b)/len
   const at=t=>[a+t*dx,b+t*dz]
   return {a,b,d,e,len,dx,dz,at,angle:angle+Math.atan2(side*dz,dx)}
  })
  const front=edges[doorEdge],door=(doorU-front.a)/front.dx
  if(door<.7||door>front.len-.7)continue
  const [,entryV]=front.at(door)
  const blockedAt=(x,z)=>{
   const [u,v]=local([x,z])
   if(n===1&&Math.abs(v-9.4)<.12&&u>-.4&&u<7.4)return true
   return edges.some(({a,b,dx,dz,len},k)=>{
    const t=(u-a)*dx+(v-b)*dz
    return t>=-.1&&t<=len+.1&&Math.abs((u-a)*dz-(v-b)*dx)<.135&&
      !(k===doorEdge&&Math.abs(t-door)<.68)
   })
  }
  function draw(b,{box,tri,ground}){
   const base=b.base, H=b.eave-base, trim='#eeeade', glass='#49606a'
   const paint=['#f1ede3','#c1a787','#8aa4b7','#354e85'][n]
   const roof=['#696362','#a49b91','#696870','#454956'][n]
   function block(u,v,y,w,h,d,color,land=false,yaw=angle){
    const [x,z]=world(u,v)
    box(x,(land?ground(x,z):base)+y,z,w,h,d,yaw,color)
   }
   function pane(k,t,y,w,h){
    return {k,t,y,w,h}
   }
   const windows=[
    [pane(2,1.55,1.52,1.22,1.36),pane(2,4.49,1.52,1.22,1.36)],
    [pane(2,2.18,4.04,1.99,1.43),pane(2,6.38,4.04,2.03,1.43),pane(2,2.8,1.4,2.36,1.37)],
    [pane(2,1.58,1.55,2.31,1.46),pane(6,1.03,1.55,1.32,1.36)],
    [pane(7,6.51,1.75,1.8,1.48)]
   ][n]
   const vertex=(u,v,y)=>{const [x,z]=world(u,v);return [x,base+y,z]}
   const slope=[.29,.06,.24,.28][n], ridge=H+slope*(Math.max(...xs)-mid)
   const top=u=>ridge-slope*Math.abs(u-mid)
   // Split the roof at every change of polygon edge and at the ridge.
   const cuts=[...new Set([...xs,mid])].sort((a,b)=>a-b)
   for(let k=1;k<cuts.length;k++){
    const a=cuts[k-1],d=cuts[k],m=(a+d)/2
    const lines=edges.filter(e=>Math.min(e.a,e.d)<m&&m<Math.max(e.a,e.d))
     .map(e=>u=>e.b+(u-e.a)*e.dz/e.dx).sort((f,g)=>f(m)-g(m))
    for(let r=0;r<lines.length;r+=2){
     const f=lines[r],g=lines[r+1]
     const A=vertex(a,f(a),top(a)),B=vertex(d,f(d),top(d)),C=vertex(d,g(d),top(d)),D=vertex(a,g(a),top(a))
     if(g(d)-f(d)>.0001)tri(A,side>0?B:C,side>0?C:B,roof)
     if(g(a)-f(a)>.0001)tri(A,side>0?C:D,side>0?D:C,roof)
    }
   }
   edges.forEach(({at,angle:yaw,len,a,d,dx,dz},k)=>{
    function wall(t,y,w,h,depth,color,out=0){
     if(w<.001||h<.001)return
     const [u,v]=at(t)
     block(u,v-out,y,w,h,depth,color,false,yaw)
    }
    const holes=windows.filter(p=>p.k===k)
    if(k===doorEdge)holes.push({t:door,y:1.14,w:1.4,h:2.28,entry:true})
    const stops=[0,len,...holes.flatMap(p=>[p.t-p.w/2,p.t+p.w/2])].sort((a,b)=>a-b)
    for(let l=1;l<stops.length;l++){
     const t=(stops[l]+stops[l-1])/2,w=stops[l]-stops[l-1]
     let y=-.32
     for(const hole of holes.filter(p=>Math.abs(t-p.t)<p.w/2).sort((a,b)=>a.y-b.y)){
      const lower=hole.y-hole.h/2
      wall(t,(lower+y)/2,w,lower-y,.18,paint)
      y=hole.y+hole.h/2
     }
     wall(t,(y+H)/2,w,H-y,.18,paint)
    }
    for(const {t,y,w,h,entry} of holes){
     for(const j of [-1,1])wall(t+j*(w/2+.035),y,.09,h+.12,.28,trim)
     wall(t,y+h/2+.045,w+.24,.1,.31,trim)
     if(entry){
      for(const sign of [-1,1]){
       const [u,v]=at(t+sign*.735)
       block(u,v+.31,1.13,.08,2.26,.68,'#835338')
      }
      wall(t,2.35,w+.44,.12,1.11,trim,.21)
      continue
     }
     wall(t,y,w,h,.045,glass,-.048)
     wall(t,y-h/2,w+.24,.105,.34,trim)
     for(let j=1;j<(n===0?3:2);j++)wall(t-w/2+j*w/(n===0?3:2),y,.046,h,.11,trim,.04)
     if(n===0)for(const j of [-1,1])wall(t,y+j*h/6,w,.04,.12,trim,.04)
    }
    const parts=[0,len]
    if((a-mid)*(d-mid)<0)parts.splice(1,0,(mid-a)/dx)
    for(let j=1;j<parts.length;j++){
     const [u,v]=at(parts[j-1]),[p,q]=at(parts[j])
     const A=vertex(u,v,H),B=vertex(p,q,H),C=vertex(p,q,top(p)),D=vertex(u,v,top(u))
     if(top(p)>H+.001){tri(A,B,C,paint);tri(C,B,A,paint)}
     if(top(u)>H+.001){tri(A,C,D,paint);tri(D,C,A,paint)}
     const count=Math.max(1,Math.ceil(Math.abs(top(p)-top(u))/.038))
     for(let m=0;m<count;m++){
      const t=parts[j-1]+(m+.5)*(parts[j]-parts[j-1])/count
      wall(t,top(at(t)[0]),(parts[j]-parts[j-1])/count+.01,.14,.43,trim)
     }
    }
   })
   // Sidewalk endpoints coincide for the two homes on each side.
   const [lo,hi]=[[-17,-5],[-5,8],[-18,-5],[-5,10]][n]
   for(let k=0;k<10;k++)block(lo+(hi-lo)*(k+.5)/10,7.65,.02,(hi-lo)/10+.01,.04,1.92,'#c2bdb4',true)
   const reach=entryV-8.6
   for(let k=0;k<8;k++)block(doorU,8.6+reach*(k+.5)/8,.027,1.41,.054,reach/8+.02,'#b8afa3',true)
   if(n===0){
    block(-16.6,13.7,.023,2.04,.046,10.3,'#bb7966',true)
    block(-14.95,21.1,2.13,.69,4.26,.82,'#a9513a')
   }
   if(n===1){
    for(let k=0;k<52;k++)block(-.325+.15*k,9.4,.91,.143,1.82,.105,'#766961',true)
    block(3.5,9.4,1.82,7.86,.08,.17,'#928477',true)
    block(2.3,12.3,1.61,.34,3.22,.4,'#645041',true)
   }
   if(n===2)block(-7.05,15,.028,2.18,.056,12.8,'#93928a',true)
   if(n===3)for(const u of [.18,5.76]){
    block(u,12,.045,2.92,.09,6.58,'#617440',true)
    for(let k=0;k<6;k++)block(u+.35*Math.sin(k),10+k*.79,.32,.97,.52+.13*Math.sin(k),.86,'#526c39',true)
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 }
}


// Le Conte, March 2025 Street View jWf3QgQVU23aht-IoG6BoQ and Esri aerial.
// Heights, screened east windows, side/rear bays and grades inferred.
import {installed,replaceDefault} from '../outline.js'
const lots=[
 [[3093,3579],[3045,3588],[3040,3558],[3088,3550]],
 [[3131,3581],[3105,3584],[3095,3520],[3122,3516],[3126,3542],[3125,3543]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 lots.forEach((lot,k)=>{
  const pts=lot.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===pts.length&&pts.every(([x,z])=>r.some(([u,v])=>Math.hypot(u-x,v-z)<.48)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const sides=pts.map(([x,z],n)=>{
   const [X,Z]=pts[(n+1)%pts.length],L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   return {L,a,b,x,z,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  const f=sides[0],m=f.L/2,height=k?7.62:12.4
  function blockedAt(x,z){
   return sides.some(({x:X,z:Z,a,b,L},n)=>{
    const s=(x-X)*a+(z-Z)*b
    return s>=-.06&&s<=L+.06&&Math.abs((x-X)*b-(z-Z)*a)<.14&&(n!==0||Math.abs(s-m)>1.08)
   })
  }
  function draw(B,{box,tri,ground}){
   const y=B.base,H=B.eave-y-(k?.36:4.6),trim='#eeeae0',roof='#504f52',wall=k?'#deded8':'#914f40'
   function part(e,s,d,b,w,t,l,c){
    const [x,z]=e.at(s,d)
    if(w>0&&t>0)box(x,y+b+t/2,z,w,t,l,Math.atan2(-e.b,e.a),c)
   }
   const front=(...args)=>part(f,...args)
   function pane(e,s,b,w,t,d=.14){
    part(e,s,d,b-.08,w+.16,t+.16,.09,k?'#847e70':trim)
    part(e,s,d+.06,b,w,t,.05,'#526475')
    for(let n=1;n<(k?2:3);n++)part(e,s+w*(n/(k?2:3)-.5),d+.1,b,.045,t,.04,trim)
    for(let n=1;n<(k?2:4);n++)part(e,s,d+.1,b+t*n/(k?2:4),w,.045,.04,trim)
    part(e,s,d+.06,b-.12,w+.25,.1,.23,trim)
   }
   sides.forEach((e,n)=>{
    const {L,at}=e,base=Math.min(-.2,ground(...at(0,0))-y-.2,ground(...at(L,0))-y-.2)
    const p=(...args)=>part(e,...args)
    if(n)p(L/2,0,base,L+.08,H-base,.2,wall)
    else{
     for(const sign of [-1,1])p(m+sign*(m+1.1)/2,0,base,m-1.1,H-base,.2,wall)
     p(m,0,3.65,2.2,H-3.65,.2,wall)
    }
    p(L/2,0,H-.2,L+.28,.24,.48,trim)
    if(L<2)return
    if(k&&!n){
     for(const sign of [-1,1]){
      const s=m+sign*3.42
      pane(e,s,1.26,3.08,1.86)
      pane(e,s,4.46,2.72,1.58)
      for(let i=-7;i<=7;i++)p(s+i*.21,.26,6.36-Math.abs(i)*.041,.22,.13,.46,'#a45131')
     }
     for(let i=-26;i<=26;i++)p(m+i*.205,.33,3.37,.21,.14,.8,i%2?'#a55132':'#ba6946')
     p(m,.51,4.24,5.8,.14,1.12,trim)
     p(m,1.04,5.1,5.8,.06,.055,trim)
     for(let i=-14;i<=14;i++)p(m+i*.2,1.04,4.36,.035,.76,.035,trim)
     return
    }
    const count=n?Math.max(1,Math.floor(L/3.4)):k?3:5
    for(let a=0;a<count;a++){
     const s=L*(a+.5)/count
     if(n||a!==Math.floor(count/2))pane(e,s,k?1.1:.84,k?1.7:n?1.55:2.65,k?1.55:n?2.2:3.75)
     pane(e,s,k?4.16:5.61,k?1.66:1.4,k?1.5:1.56)
     
    }
   })
   for(const sign of [-1,1]){
    front(m+sign*1.08,-.48,0,.15,3.65,1.06,trim)
    front(m+sign*1.49,.88,0,k?.23:.43,k?3.36:4.34,.44,trim)
    if(!k)front(m+sign*1.49,.88,4.08,.61,.27,.62,trim)
    front(m+sign*1.02,-.89,0,.12,2.68,.15,'#1e324b')
   }
   if(k){
    front(m,.58,3.36,2.94,.19,1.6,'#a95734')
    for(const sign of [-1,1])front(m+sign*1.35,.55,0,.28,3.38,1.3,trim)
   }else{
   pane(f,m,2.76,1.98,.78,-.38)
   front(m,.42,4.27,4.1,.33,1.9,trim)
   }
   function V(s,d,b){const [x,z]=f.at(s,d);return [x,y+b,z]}
   function face(a,b,c,col){tri(a,b,c,col,true)}
   face(V(m-2,1.35,4.6),V(m+2,1.35,4.6),V(m,1.35,5.41),k?'#995640':trim)
   const top=pts.map(([x,z])=>[x,y+H,z])
   if(k){
    for(let n=1;n<top.length-1;n++)face(top[0],top[n],top[n+1],'#f5f1e6')
    for(const e of sides)part(e,e.L/2,0,H,e.L,.36,.22,wall)
    front(m,-9,H,2,.32,1.3,'#acaaa0')
    front(m,-9,H+.32,1.8,.06,1.1,'#737575')
   }else{
    const D=sides[1].L,A=V(6,-D/2,H+4.6),C=V(2*m-6,-D/2,H+4.6)
    const [a,b,c,d]=top
    for(const t of [[a,b,C],[a,C,A],[b,c,C],[c,d,A],[c,A,C],[d,a,A]])face(...t,roof)
    for(const back of [false,true])for(let n=0;n<5;n++){
     const e=sides[back?2:0],s=e.L*(n+.5)/5
     part(e,s,-2.55,H+.73,1.63,1.56,2.3,trim)
     part(e,s,-2.54,H+2.27,1.86,.14,2.58,roof)
     pane(e,s,H+1,1.27,1.08,-1.35)
    }
   }
   function yard(s,d,b,w,t,l,col){
    const [x,z]=f.at(s,d)
    front(s,d,ground(x,z)-y+b,w,t,l,col)
   }
   if(k){
    for(let j=0;j<7;j++)yard(m,j+.5,-.08,2.2,.12,1.01,'#b7ab98')
    for(let i=0;i<6;i++){
     yard(m,2.94-i*.29,0,2.33,.15*(i+1),.3,'#d4b593')
     yard(m,2.94-i*.29,.15*(i+1),2.36,.04,.32,'#91482e')
    }
    for(const sign of [-1,1]){
     const s=m+sign*(m+1.16)/2
     for(let j=0;j<7;j++)yard(s,j+.5,-.07,m-1.17,.11,1.02,'#788449')
     for(let j=0;j<2;j++)yard(s,6.92,.18+.48*j,m-1.15,.085,.08,'#86553c')
     for(let d=1.2;d<m;d+=.2)yard(m+sign*d,6.92,0,.102,.94,.07,'#aa7854')
     for(let j=0;j<7;j++)yard(s+.4*j-1.2,1,0,.47,.67+.12*Math.cos(j),.88,'#4f6843')
    }
    const s=m-2.34,d=3.45,base=ground(...f.at(s,d))-y
    function branch(a,b,r,t){
     const pt=([x,z,h],i,w)=>V(s+x+w*Math.cos(i),d+z+w*Math.sin(i),base+h)
     for(let j=0;j<8;j++){
      const i=j*Math.PI/4,u=i+Math.PI/4
      face(pt(a,i,r),pt(a,u,r),pt(b,i,t),'#73513b')
      face(pt(b,i,t),pt(b,u,t),pt(a,u,r),'#624736')
     }
    }
    branch([0,0,0],[.12,0,1.8],.24,.14)
    for(let i=0;i<9;i++){
     const x=1.4*Math.cos(i*2.4),z=1.16*Math.sin(i*2.4),h=3.2+i*.26
     branch([.12,0,1.36+i*.047],[x,z,h],.093,.032)
     const leaf=j=>V(s+x+1.12*Math.cos(j),d+z+1.15*Math.sin(j),base+h+.22*Math.sin(j*3))
     for(let j=0;j<9;j++){
      const a=leaf(j*.698132),b=leaf((j+1)*.698132)
      face(a,b,V(s+x,d+z,base+h+1.42),i%2?'#516b37':'#446333')
      face(b,a,V(s+x,d+z,base+h-.96),'#354d29')
     }
    }
    return
   }
   const depth=9
   for(let n=0;n<depth;n++)yard(m,n+.5,-.09,3.8,.13,1.01,'#b8aca0')
   for(let n=0;n<5;n++)yard(m,2.95-n*.32,0,3.86,.085*(n+1),.33,k?'#c8b9a4':'#9c6452')
   for(const sign of [-1,1]){
    const w=m-2.3
    yard(m+sign*(2.2+w/2),depth/2,-.08,w,.1,depth-.4,'#826b54')
    for(let i=0;i<Math.floor(w);i++)yard(m+sign*(2.6+i),depth-.52,0,1.05,.72+.04*Math.cos(i),.76,'#657533')
    for(let i=1;i<depth;i++)yard(m+sign*2.36,i,0,.68,.63,1.03,'#586c30')
    for(let i=0;i<3;i++)yard(m+sign*(3.6+i*w/4),1.14,0,.95,.87+.15*i,1,'#405c39')
   }
  }
  replaceDefault(cell,h,{id:'bend4264G1-'+k,height,draw,blockedAt})
 })
}

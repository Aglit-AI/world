// Esri World Imagery and March 2025 Le Roy panorama 7ynDv_NKE_7bS9ydGVII2Q.
// Estimated heights, concealed west court elevations, door positions and planting.
import {installed,replaceDefault} from '../outline.js'
const rings=[
 [[3471,3685],[3424,3693],[3422,3680],[3469,3672]],
 [[3533,3645],[3536,3660],[3543,3659],[3544,3661],[3559,3657],[3561,3665],[3559,3666],[3560,3673],[3562,3673],[3563,3681],[3555,3683],[3554,3681],[3539,3685],[3538,3682],[3536,3683],[3534,3672],[3524,3674],[3521,3648],[3531,3648],[3530,3646]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((ring,k)=>{
  const points=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===points.length&&points.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.48)))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const [{cell,h}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const id=k?'leRoyCourt42624':'leConteCarriage42624',height=k?8.45:2.84
  const edges=points.map(([x,z],n)=>{
   const [u,v]=points[(n+1)%points.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {x,z,a,b,L,n,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],gap:n===(k?4:2)?1.58:0}
  })
  // OSM way 184879782: layer -1, eight places. Estimated split into
  // three paired openings with single stalls at the two ends of the court.
  const pitch=edges[2].L/8
  const stalls=[[.5,1],[2,2],[4,2],[6,2],[7.5,1]].map(([c,w])=>[c*pitch,w*pitch-.28])
  function blockedAt(x,z){
   return edges.some(e=>{
    const s=(x-e.x)*e.a+(z-e.z)*e.b,d=(x-e.x)*e.b-(z-e.z)*e.a
    if(!k&&e.n===2&&stalls.some(([c,w])=>Math.abs(s-c)<w/2-.05))return false
    return s>-.08&&s<e.L+.08&&Math.abs(d)<.14&&(!e.gap||Math.abs(s-e.L/2)>e.gap/2-.05)
   })
  }
  function draw(B,{box,tri,ground,T}){
   const base=B.base,top=B.eave-(k?1.6:.16),wall=k?'#454852':'#c5bba5',trim=k?'#544133':'#786d5c',glass='#364651'
   for(const {at,a,b,L,n,gap} of edges){
    function put(s,d,y,w,H,t,color){
     const [x,z]=at(s,d)
     if(w>0&&H>0)box(x,y+H/2,z,w,H,t,Math.atan2(-b,a),color)
    }
    const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.24,m=L/2
    if(!k){
     const lintel=base+2.29
     if(n===2){
      put(m,0,lintel,L,top-lintel,.26,'#a79e8d')
      let cursor=0
      for(const [c,w] of stalls){
       const left=c-w/2
       put((cursor+left)/2,0,low,left-cursor,lintel-low,.33,wall)
       for(const side of [-1,1]){
        put(c+side*w/2,-.38,low,.085,lintel-low,.88,'#746c60')
        put(c+side*w/2,.18,base,.1,.51,.075,'#d3c9ad')
       }
       put(c,-.45,lintel-.085,w,.085,1.03,'#58554e')
       for(let panel=0;panel<3;panel++)put(c,-.84-panel*.45,lintel-.07,w-.06,.065,.43,'#9b9d98')
       cursor=c+w/2
      }
      put((cursor+L)/2,0,low,L-cursor,lintel-low,.33,wall)
     }else{
      put(m,0,low,L+.05,top-low,.23,wall)
      for(let q=1;q<L/2.8;q++)put(q*2.8,.12,low,.032,top-low,.02,'#928978')
     }
     put(m,0,top-.16,L+.11,.17,.36,'#838174')
     continue
    }
    if(gap){
     for(const sign of [-1,1]){
      put(m+sign*(L+gap)/4,0,low,(L-gap)/2,top-low,.2,wall)
      put(m+sign*gap/2,-.4,low,.105,base+2.46-low,.91,trim)
      put(m+sign*(gap/2+.08),.14,low,.14,base+2.5-low,.22,'#aa8d69')
     }
     put(m,0,base+2.4,gap,top-base-2.4,.21,wall)
     put(m,.38,base+2.48,2.3,.15,1.21,trim)
     put(m,-.42,base+2.32,gap,.11,.92,trim)
    }else put(m,0,low,L+.025,top-low,.2,wall)
    put(m,0,top-.18,L+.18,.2,.48,trim)
    if(k)put(m,.09,base+3.24,L,.19,.29,'#302e2e')
    const count=Math.floor(L/(k?2.47:3.04))
    for(let f=0;f<=k;f++)for(let q=0;q<count;q++){
     const s=L*(q+.5)/count,y=base+f*3.22+(k?.86:1.78),w=k?1.53:1.92,H=k?1.65:.68
     if(!f&&gap&&Math.abs(s-m)<(w+gap)/2+.12)continue
     put(s,.13,y,w+.2,H+.18,.12,trim)
     put(s,.21,y+.09,w,H,.06,glass)
     put(s,.26,y-.04,w+.3,.11,.32,'#ac987c')
     for(const side of [-1,1])put(s+side*w/6,.26,y+.09,.048,H,.06,'#ad9c80')
     put(s,.26,y+H*.72,w,.055,.06,'#b7a88e')
    }
   }
   for(const ix of T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[]))
    tri(...ix.map(i=>[points[i][0],top,points[i][1]]),k?'#91736a':'#afa99b',true)
   if(!k){
    const {L,at,a,b}=edges[2]
    for(let i=0;i<8;i++){
     const [x,z]=at(L*(i+.5)/8,-3.08)
     box(x,top+.07,z,L/8-.035,.14,6.29,Math.atan2(-b,a),'#a8a59a')
    }
    return
   }
   // Two connected hips, with low returns over the projecting bays.
   const world=(x,y)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180)
   function hip(x,y,w,l,rise){
    const point=(s,t,r=0)=>{
     const [u,v]=world(x+s+t*.15,y+t-s*.15)
     return [u,top+.025+r,v]
    }
    const a=point(0,0),b=point(w,0),c=point(w,l),d=point(0,l)
    const e=point(w*.5,w*.43,rise),f=point(w*.5,l-w*.43,rise)
    ;[[a,b,e],[b,c,f],[b,f,e],[c,d,f],[d,a,e],[d,e,f]].forEach((v,n)=>tri(...v,['#995f4d','#ac735d','#ac735d','#895646','#ae7966','#ae7966'][n],true))
   }
   hip(3521,3648,12,26,1.24)
   hip(3535,3660,24,25,1.6)
   const {at,a,b}=edges[4],yaw=Math.atan2(-b,a)
   function garden(s,d,w,h,t,color,r=0){
    const [x,z]=at(s,d)
    box(x,ground(x,z)+r+h/2,z,w,h,t,yaw,color)
   }
   for(let i=0;i<8;i++)for(let u=0;u<4;u++)
    garden(.43+u*.81,.42+i*.77,.79,.055,.75,(i+u)%2?'#948a7f':'#a5998d',-.025)
   garden(7.65,4.2,7.6,.09,2.28,'#5c633b',-.04)
   function spray(x,y,z,w,h,c){
    const rim=Array.from({length:6},(_,i)=>[x+w*Math.cos(i*1.047),y+h*.08*Math.sin(i*4),z+w*.82*Math.sin(i*1.047)])
    rim.forEach((p,i)=>{
     tri(p,rim[(i+1)%6],[x+.08,y+h*.52,z],c,true)
     tri(rim[(i+1)%6],p,[x,y-h*.48,z],'#42562e',true)
    })
   }
   for(let i=0;i<25;i++){
    const s=3.93+i*.3,[x,z]=at(s,4.87)
    for(let q=0;q<3;q++)spray(x,ground(x,z)+.41+.54*q,z,.54+.07*Math.sin(i),1.03,['#536631','#637637','#758844'][(q+i)%3])
   }
   for(let u=0;u<18;u++)garden(10.85+u*.105,2.7,.09,1.76,.12,'#805e42')
   function limb(p,q,r,t){
    const v=(o,i,R)=>[o[0]+Math.cos(i*Math.PI/3)*R,o[1],o[2]+Math.sin(i*Math.PI/3)*R]
    for(let i=0;i<6;i++){
     tri(v(p,i,r),v(p,i+1,r),v(q,i,t),'#665849',true)
     tri(v(q,i,t),v(q,i+1,t),v(p,i+1,r),'#756758',true)
    }
   }
   for(const [s,d,H] of [[3.8,6.7,6.7],[7,6.9,8.6],[10.5,6.8,6.1],[14,-2,8.4]]){
    const [x,z]=at(s,d),y=ground(x,z),p=[x,y-.12,z],root=[x,y+.45,z],fork=[x+.18,y+2,z-.11]
    limb(p,root,.29,.15);limb(root,fork,.15,.12)
    let last=fork
    for(let n=0;n<8;n++){
     const angle=s+n*2.4,Y=2+(H-3)*n/8
     const next=[x+.2*Math.sin(n),y+Y+.5,z+.1*Math.cos(n)]
     limb(last,next,.12-n*.012,.108-n*.012)
     const tip=[x+Math.cos(angle)*1.73,y+Y+1.35,z+Math.sin(angle)*1.73]
     limb(last,tip,.074,.026)
     for(let u=0;u<4;u++){
      const end=[tip[0]+Math.cos(angle+u*1.62)*.88,tip[1]+.36+u*.22,tip[2]+Math.sin(angle+u*1.62)*.88]
      limb(tip,end,.027,.008)
      spray(...end,.86+.16*Math.sin(n),1.2,['#62753b','#758849','#536536','#829552'][u])
     }
     last=next
    }
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}

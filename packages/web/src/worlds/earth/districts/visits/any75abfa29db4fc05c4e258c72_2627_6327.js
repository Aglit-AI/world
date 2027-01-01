// EFTO-4403. OSM contributors (ODbL), Esri aerial, July 2024 Street View.
// Heights, opaque rear returns and recessed thresholds inferred. No tenant signs.
// The corner tree is in the public sidewalk, outside both lot lines.
import {installed,replaceDefault} from '../outline.js'

const sites=[
 [35089961,[[1944,5754],[2364,2081],[1169,1909],[752,5917]]],
 [35089962,[[2364,2081],[2522,333],[524,45],[367,1793]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,points] of sites){
  const corners=points.map(([a,b])=>frame.position(37.871+a/1e7,-122.267-b/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const ring=h.rim?.[0]
   if(!ring?.length)continue
   const near=([x,z],r)=>r.some(([a,b])=>Math.hypot(x-a,z-b)<1.6)
   if(corners.every(p=>near(p,ring)))matches.push({cell,h})
  }
  if(matches.length!==1)continue
  const {cell,h}=matches[0]
  if(installed(h)||h.rim.length!==1||h.hidden||h.lift||h.tiered||h.owner||h.claimed||
    h.reserved||h.protected||h.entry||h.entryId||h.arrivalDoor||h.doors?.length||
    h.plan||h.part||h.planOnly||h.model||h.draw||h.profile||h.edited||h.reviewedShell||
    h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.reconstruction||
    [h.coverageTier,h.detailTier].some(t=>t!=null&&t!==4))continue
  const retail=id===35089961,height=retail?7.6:11.3
  const rim=h.rim[0]
  const walls=corners.map(([x,z],k)=>{
   const [a,b]=corners[(k+1)%4],L=Math.hypot(a-x,b-z)
   return {x,z,L,c:(a-x)/L,s:(b-z)/L}
  })
  const entry=walls[0].L*(retail ? .685 : .52)
  function blockedAt(x,z){
   let inside=false
   for(let i=0,j=rim.length-1;i<rim.length;j=i++){
    const [a,b]=rim[i],[u,v]=rim[j]
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
   }
   const w=walls[0],dx=x-w.x,dz=z-w.z
   return inside&&!(Math.abs(dx*w.c+dz*w.s-entry)<.94&&dz*w.c-dx*w.s<1.12)
  }
  function draw(b,{box,tri,ground}){
   const Y=b.base??ground(h.x,h.z),H=(b.eave??Y+height)-Y
   const cream='#ded2c2',trim='#f5ecda',stone='#978779',iron='#403d39',glass='#344650',tile='#ad6045'
   const roof=corners.map(([x,z])=>[x,Y+H-.35,z])
   tri(roof[0],roof[2],roof[1],retail?'#9e9589':'#d8d6ce',true)
   tri(roof[0],roof[3],roof[2],retail?'#9e9589':'#d8d6ce',true)
   walls.forEach(({x,z,L,c,s},k)=>{
    const yaw=-Math.atan2(s,c)
    const pt=(u,y,v)=>[x+c*u-s*v,Y+y,z+s*u+c*v]
    function slab(u,y,v,w,t,d,color){
     const [X,A,Z]=pt(u,y,v)
     box(X,A,Z,w,t,d,yaw,color)
    }
    function panel(a,b,v,color){
     const [u,y]=a,[q,t]=b
     tri(pt(u,y,v),pt(q,t,v),pt(q,H,v),color,true)
     tri(pt(u,y,v),pt(q,H,v),pt(u,H,v),color,true)
    }
    const base=Math.min(0,ground(x,z)-Y,ground(x+c*L,z+s*L)-Y)-.32
    const wall=(a,b)=>slab((a+b)/2,(base+H)/2,.16,b-a,H-base,.3,cream)
    if(k)wall(0,L)
    else{
     wall(0,entry-1.06);wall(entry+1.06,retail ? L*.747 : L)
     slab(entry,(H+2.8)/2,.16,2.12,H-2.8,.32,cream)
     slab(entry,1.39,1.21,2.14,2.82,.15,glass)
     slab(entry,-.07,.56,2.12,.14,1.14,stone)
     for(const side of [-1,1]){
      slab(entry+side*1.04,1.4,.67,.12,2.8,1.2,stone)
      slab(entry+side*.12,1.19,1.08,.05,.55,.08,trim)
     }
     slab(entry,1.4,1.1,.055,2.8,.07,iron)
     slab(entry,2.82,.55,2.22,.14,1.4,stone)
    }
    slab(L/2,H-.12,.07,L,.25,.48,trim)
    if(k&&!(retail&&k===3))return
    function window(u,y,w,t,v=-.06){
     slab(u,y,v,w,t,.09,glass)
     for(const a of [-.5,0,.5])slab(u+a*w,y,v-.065,.065,t,.085,iron)
     for(const a of [-.5,.16,.5])slab(u,y+a*t,v-.07,w,.075,.09,iron)
     slab(u,y-t/2,v-.1,w+.15,.14,.26,stone)
    }
    if(!retail){
     const W=L/3
     for(let n=0;n<3;n++){
      const u=W*(n+.5)
      if(n!==1)window(u,1.7,W-.56,2.68)
      for(const y of [5.1,8.59]){
       if(n===1)window(u,y,W-.9,2.45)
       else{
        slab(u,y,-.41,W-.22,3.49,.86,cream)
        for(const a of [-1,0,1])window(u+a*W*.306,y,W*.266,2.38,-.9)
        slab(u,y-1.42,-.48,W-.1,.22,1.12,trim)
       }
      }
     }
     for(const y of [3.32,6.82,H-.45])slab(L/2,y,-.47,L,.24,1.24,trim)
     return
    }
    const end=k?L:L*.625,N=k?2:5
    for(let n=0;n<N;n++){
     const w=end/N,u=(n+.5)*w
     window(u,3.37,w-.53,5.33)
     slab(u,2.92,-.16,w-.48,.09,.08,iron)
     slab(n*w+.1,3.15,-.15,.46,6.55,.44,cream)
     slab(n*w+.1,6.22,-.18,.6,.32,.52,stone)
    }
    for(let n=0;n<12;n++)slab(end/2,H-.74+n*.079,n*.23,end+.15,.14,.3,n%2?tile:'#974b35')
    slab(end/2,H-.94,-.14,end,.2,.56,trim)
    if(k)return
    const start=L*.747,W=L-start
    // Glazing behind an open arcade. Each spandrel follows the arch intrados.
    for(let n=0;n<2;n++){
     const u=start+(n+.5)*W/2,r=W/4-.26
     window(u,3.16,2*r,5.84,-.09)
     slab(u,6.35,.06,2*r,.96,.15,glass)
     slab(u,.03,.1,2*r,.44,.4,stone)
     slab(u,3.07,-.4,2*r,.17,.78,iron)
     for(let j=0;j<=14;j++)slab(u-r+2*r*j/14,3.59,-.72,.037,.96,.04,'#887655')
     slab(u,4.08,-.72,2*r,.065,.065,iron)
     const arc=a=>[u-r*Math.cos(a),4.69+r*Math.sin(a)]
     for(let j=0;j<20;j++)panel(arc(j*Math.PI/20),arc((j+1)*Math.PI/20),-.78,trim)
    }
    for(let n=0;n<=2;n++){
     slab(start+n*W/2,H/2,-.39,.53,H,.82,cream)
     slab(start+n*W/2,4.63,-.45,.61,.45,.88,stone)
    }
    const mid=start+W/2
    // The aerial shows a short cross-gable over the arcade. Return depth inferred.
    const front=-.84,back=3.81
    for(const v of [front,back])
     tri(pt(start,H,v),pt(mid,H+1.82,v),pt(L,H,v),v===front?trim:cream,true)
    slab(mid,H-.18,(front+back)/2,W,.36,back-front,cream)
    for(const a of [-1,1]){
     const edge=mid+a*W/2
     const ridge=v=>pt(mid,H+1.82,v),eave=v=>pt(edge,H,v)
     tri(ridge(front),eave(front),eave(back),tile,true)
     tri(ridge(front),eave(back),ridge(back),tile,true)
     for(let n=0;n<18;n++)
      slab(mid+a*(n+.5)*W/36,H+1.84-(n+.5)*1.82/18,1.45,W/36+.04,.15,4.72,n%3?tile:'#974b35')
    }
    slab(mid,H+1.89,1.45,.21,.16,4.82,'#914531')
   })
  }
  replaceDefault(cell,h,{id:'w'+id,height,draw,blockedAt})
 }
}

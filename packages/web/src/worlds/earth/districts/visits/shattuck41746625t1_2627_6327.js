// EFTO-4322. © OpenStreetMap contributors, west edges north to south.
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.866363,-122.26760&heading=82&pitch=4&fov=115
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=-122.26778,37.86591,-122.26674,37.86686&bboxSR=4326&imageSR=3857&size=680,790&format=jpg&f=image
// March 2025. Inferred heights, obscured doors, returns, plant sizes and rear finishes.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'
const ends=[[37.8666203,-122.2674112],[37.8664046,-122.2673875],
 [37.8662543,-122.267371],[37.8661736,-122.2673621]]
const sites=[
 [41746625,5.75,'#b1d5e1','#ece6d9','#bbb9ad',[[.49,1.04,.78]]],
 [41746629,6.45,'#966e56','#694937','#454342',[[.09,.78,.86],[.81,1.83,1.52]]],
 [43150565,8.08,'#ede6d9','#84908a','#797b70',[[.24,.79,.85],[.66,.82,.72]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const pts=ends.map(p=>frame.position(...p)),houses=new Map()
 for(const cell of data.cells.values())for(const h of cell.houses)houses.set(h,cell)
 sites.forEach(([way,height,wall,trim,roof,entries],k)=>{
  const hits=[],near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.15
  for(const h of houses.keys()){
   if(h.rim?.length!==1)continue
   const ring=h.rim[0]
   ring.forEach((p,n)=>{
    const q=ring[(n+1)%ring.length]
    if(near(p,pts[k])&&near(q,pts[k+1]))hits.push([h,n,p,q])
    if(near(q,pts[k])&&near(p,pts[k+1]))hits.push([h,n,q,p])
   })
  }
  if(hits.length!==1)return
  const [[h,front,[x,z],[u,v]]]=hits
  if(preserved(h)||h.authored||h.campusArt||h.part||h.planOnly||h.model||h.profile||
    h.draw||h.edited||h.hidden||h.reviewedShell||h.surveyHeight||h.colonnade||
    h.mappedCanopy||h.mappedPost||h.entryId||h.lift||h.tiered||h.entry||h.arrivalDoor||
    h.steps||h.residence||h.anchor||h.doors?.length||h.plan||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))return
  const ring=h.rim[0],w=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
  const c=Math.cos(yaw),s=Math.sin(yaw),at=(a,d)=>[x+c*a+s*d,z-s*a+c*d]
  const doors=entries.map(([f,r,d])=>[f*w,r,d])
  const edges=ring.map(([a,b],n)=>{
   const [e,f]=ring[(n+1)%ring.length]
   return [a,b,e-a,f-b,Math.hypot(e-a,f-b)]
  })
  function blockedAt(X,Z){
   const t=(X-x)*c-(Z-z)*s,d=(X-x)*s+(Z-z)*c
   for(const [m,r,l] of doors)if(d<.16&&d> -l-.1&&
    (Math.abs(Math.abs(t-m)-r)<.13||d< -l+.1&&Math.abs(t-m)<r&&Math.abs(t-m)>.65))return true
   return edges.some(([a,b,dx,dz,L],n)=>{
    if(!L||n===front&&doors.some(([m,r])=>Math.abs(t-m)<r-.1))return false
    const f=Math.max(0,Math.min(1,((X-a)*dx+(Z-b)*dz)/(L*L)))
    return Math.hypot(X-a-f*dx,Z-b-f*dz)<.15
   })
  }
  // Preserve existing street trees. Keep the paved pedestrian strip open.
  const wells=[]
  for(const [f,d,H] of [[[.74,4.6,8.2],[.22,4,1.4],[.19,14,10]],
   [[.6,3.7,3.6],[.61,14,11]],[[.8,3.5,4.1],[.54,-25,5.4],[.74,-29,7.5]]][k]){
   const [X,Z]=at(f*w,d),cell=data.cells.get(Math.floor(X/128)+','+Math.floor(Z/128))
   if(!cell?.trees||[...data.cells.values()].some(b=>b.trees?.some(([a,b])=>Math.hypot(a-X,b-Z)<3.4)))continue
   cell.trees.push([X,Z,'mapped',{kind:'tree_round_a',height:H,evergreen:H<3||d<0}])
   wells.push([X,Z,d])
  }
  function draw(b,{box,tri,ground,signs}){
   const H=b.eave-b.base,metal=k===2?'#e6dac7':'#403e3b',glass='#40555e'
   function panel(a,e,y,Y,color,d=0,D=.18){
    if(e<=a||Y<=y)return
    const [X,Z]=at((a+e)/2,d)
    box(X,b.base+(y+Y)/2,Z,e-a,Y-y,D,yaw,color)
   }
   function windowBay(a,e,y,Y,count){
    panel(a,e,y,Y,glass,-.08,.055)
    for(let n=0;n<=count;n++){
     const t=a+(e-a)*n/count
     panel(t-.037,t+.037,y,Y,metal)
    }
    panel(a,e,Y-.64,Y-.56,metal)
    panel(a-.05,e+.05,y-.11,y,trim,.035,.26)
   }
   const head=[3.68,3.82,3.25][k]
   function shop(a,e){
    if(e-a<.58){panel(a,e,-.8,head,wall);return}
    const gap=k===1?.36:.21
    panel(a,a+gap,-.8,head,wall)
    panel(e-gap,e,-.8,head,wall)
    panel(a+gap,e-gap,-.8,.46,trim)
    windowBay(a+gap,e-gap,.46,head,Math.ceil((e-a)/1.55))
   }
   let start=0
   for(const [m,r,l] of doors){
    const left=m-r,right=m+r
    shop(start,left)
    for(const side of [-1,1]){
     const t=m+side*r
     panel(t-.065,t+.065,-.45,head,trim,-l/2,l)
     const a=m+side*.68
     panel(a-.05,a+.05,0,2.67,metal,-l)
     panel(Math.min(t,a),Math.max(t,a),0,2.67,glass,-l,.07)
    }
    panel(left,right,2.67,head,glass,-l,.08)
    panel(left,right,2.6,2.7,metal,-l)
    panel(left,right,head-.09,head,trim,-l/2,l)
    start=right
   }
   shop(start,w)
   if(k===2){
    panel(0,w,head,4.89,wall)
    panel(0,w,head,4.06,trim,.07,.16)
    for(let a=.1;a<w;a+=.22)panel(a,a+.06,head,4.06,metal,.17,.07)
    panel(0,w,4.05,4.23,wall,.1,.46)
    let a=0
    for(const f of [.24,.74]){
     const m=w*f
     panel(a,m-.97,4.89,6.92,wall)
     windowBay(m-.97,m+.97,4.89,6.92,2)
     a=m+.97
    }
    panel(a,w,4.89,6.92,wall)
    panel(0,w,6.92,H,wall)
    panel(-.1,w+.1,H-.32,H,trim,0,.65)
   }else{
    panel(0,w,head,H,wall)
    panel(0,w,head,head+.21,trim,.11,.44)
    if(!k){
     const [X,Z]=at(w/2,.03)
     for(const d of [-.1,.1]){
      const p=(a,y)=>{const [x,z]=at(a,d);return [x,b.base+y,z]}
      const face=[p(0,H),p(w,H),p(w/2,H+1.68)]
      tri(...face,wall);tri(...face.reverse(),wall)
     }
     signs.push({name:'PEGASUS BOOKS',engraved:true,light:true,theme:{tint:'#eee5d6'},
      plaque:b.base+4.74,projection:.17,letterHeight:.47,front:{a:X,c:Z,nx:s,nz:c,l:9}})
    }
   }
   panel(0,w,H-.09,H+.07,trim,0,.31)
   // The intermediate rear step stays on the surveyed rim.
   const [cx,cz]=at(w/2,-9)
   edges.forEach(([a,g,dx,dz,L],n)=>{
    if(!L)return
    if(n!==front){
     const side=(lo,hi,color,depth)=>box(a+dx/2,b.base+(hi+lo)/2,g+dz/2,L,hi-lo,depth,Math.atan2(-dz,dx),color)
     side(-1.2,H,wall,.19);side(H,H+.09,trim,.29)
    }
    for(const [y,color] of [[b.eave-.24,roof],[b.base,'#9b8b76']]){
     const A=[a,y,g],B=[a+dx,y,g+dz],M=[cx,y,cz]
     tri(A,B,M,color);tri(B,A,M,color)
    }
   })
   for(const [f,d] of [[[.39,-21],[.62,-26],[.78,-18],[.28,-29]],[[.34,-9],[.54,-17],[.59,-24]],[[.43,-15]]][k]){
    const [X,Z]=at(f*w,d)
    box(X,b.eave+.09,Z,1.35,.65,1.94,yaw,'#c6c3b8')
    box(X,b.eave+.44,Z,.89,.07,1.16,yaw,'#787770')
   }
   for(const [X,Z,d] of wells){
    const y=ground(X,Z),l=d<0?2.8:d>10?3.5:1.42
    box(X,y+.025,Z,l,.065,1.23,yaw,d<0?'#6a7346':'#745944')
    for(const q of [-.62,.62])box(X+s*q,y+.08,Z+c*q,l,.11,.08,yaw,'#b2a690')
   }
  }
  replaceDefault(houses.get(h),h,{id:'shattuck-'+way,height,draw,blockedAt})
 })
}

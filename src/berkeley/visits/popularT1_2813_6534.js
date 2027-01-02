import {installed,replaceDefault} from '../outline.js'

// Esri World Imagery 19/209096/90032 and 90033, school visitor guide.
// Only the retained rings. A, D, 801, four walkways and union stay with q16893814.
// Gallery rhythm estimated from campus photos. Doors are recessed exterior thresholds.
const wings=[
 [[2166,1102,2136,1103,2135,1089,2053,1089,2052,1059,2059,1059,2059,1054,2131,1055,2146,1053,2147,1067,2166,1066,2166,1071,2173,1071,2174,1087,2172,1087,2173,1105]],
 [[2200,1102,2197,1102,2197,1096,2190,1096,2190,1067,2198,1067,2198,1048,2190,1048,2190,1024,2216,1023,2216,1015,2214,1015,2214,1005,2224,1005,2224,1014,2225,1014,2225,1005,2245,1005,2245,1024,2261,1024,2261,1005,2344,1006,2344,1008,2346,1008,2346,1016,2343,1016,2343,1040,2345,1040,2345,1048,2328,1048,2328,1102],
 [2253,1067,2260,1067,2260,1048,2253,1048]]
]
function available(h){
 return !installed(h)&&!['hidden','lift','tiered','part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','protected','reserved','interior','entrance','inferred','anchor','reconstruction'].some(k=>h[k])
  &&!h.entrances?.length&&!h.doors?.length&&[h.detailTier,h.coverageTier].every(t=>t==null||t===4)
}
export function apply(data,frame,key,i,j){
 if(i!==2813||j!==6534||!(frame.span>0))return
 const [east,south]=frame.position(34.19307494,-118.17859590),s=4096/frame.span
 for(const [n,rings] of wings.entries()){
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses||[]){
   if(h.rim?.length===rings.length&&rings.every((r,k)=>h.rim[k].length*2===r.length&&
    h.rim[k].every(([x,z],m)=>Math.abs((x-east)*s+2297.00009984-r[2*m])<.015&&Math.abs((z-south)*s+1149.00037434-r[2*m+1])<.015)))hits.push([cell,h])
  }
  if(hits.length!==1||!available(hits[0][1]))continue
  const [cell,h]=hits[0],levels=n?3:2,step=n?3.74:3.65,height=levels*step
  const edges=[]
  for(const [k,r] of h.rim.entries())r.forEach(([x,z],m)=>{
   const [a,b]=r[(m+1)%r.length],L=Math.hypot(a-x,b-z)
   if(L<.01)return
   const u=(a-x)/L,v=(b-z)/L
   const gallery=!k&&u<-.98&&L>24
   edges.push({x,z,u,v,L,gallery,bays:Math.max(1,Math.round(L/(n?4.65:4.1))),hole:k>0})
  })
  function blockedAt(x,z){
   let inside=false
   for(const e of edges){
    const dx=x-e.x,dz=z-e.z,t=dx*e.u+dz*e.v,d=dz*e.u-dx*e.v
    if((e.z>z)!==(e.z+e.v*e.L>z)&&dx<dz*e.u/e.v)inside=!inside
    if(e.gallery&&t>.16&&t<e.L-.16&&d>=0&&d<1.98){
     const bay=e.L/e.bays
     return d<.36&&Math.abs(t-Math.round(t/bay)*bay)<.17
    }
   }
   return inside
  }
  function draw(b,{box,tri,T,ground}){
   const white='#eeeae1',concrete='#c7c3b9',glass='#40555b',iron='#545956',base=b.base
   const roof=b.eave,loops=b.rim.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
   const points=loops.flat().map(p=>[p.x,roof,p.y])
   for(const [a,c,d] of T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)))
    tri(points[d],points[c],points[a],n?'#aca597':'#dfded6')
   for(const {x,z,u,v,L,bays,gallery,hole} of edges){
    const yaw=-Math.atan2(v,u),w=L/bays,recess=gallery?2.08:0
    const put=(t,d,y,l,h,p,color)=>box(x+u*t-v*d,base+y,z+v*t+u*d,l,h,p,yaw,color)
    put(L/2,0,height+.08,L,.34,.17,white)
    if(hole||L<6){put(L/2,0,height/2-.25,L,height+.5,.2,concrete);continue}
    if(gallery){
     for(const t of [0,L])put(t,1.04,height/2,.25,height,2.08,white)
     for(let m=0;m<=bays;m++)put(m*w,.15,height/2,m%2?.24:.38,height,.38,white)
    }
    for(let f=0;f<levels;f++){
     const y=f*step
     put(L/2,recess/2,y+step-.17,L,.34,recess+.28,white)
     if(gallery&&f){
      put(L/2,.12,y+1.04,L,.07,.08,iron)
      put(L/2,.12,y+.51,L,.97,.055,'#969b97')
     }
     for(let m=0;m<bays;m++){
      const t=(m+.5)*w,door=gallery&&m%3===1,low=door?0:.94
      if(low||!f)put(t,recess,y+low/2-(f?0:.3),w,low+(f?0:.6),.22,concrete)
      put(t,recess,y+(low+2.63)/2,w,2.63-low,.13,door?'#6b393d':glass)
      put(t,recess,y+(2.63+step-.34)/2,w,step-.34-2.63,.22,white)
      for(const a of [-.5,0,.5])put(t+a*w,recess-.09,y+(low+2.63)/2,.085,2.63-low,.12,iron)
      if(door){
       put(t,recess-.09,y+1.65,w-.22,1.38,.04,glass)
       put(t,recess-.15,y+1.12,w-.18,.08,.07,iron)
      }
     }
    }
   }
   const unit=1/s
   // Three tapered lawn panels between the west gallery and the curved IRC facade.
   if(!n){
    const at=(x,z)=>{
     const a=east+(x-2297)*unit,c=south+(z-1149)*unit
     return [a,ground(a,c)+.035,c]
    }
    for(const x of [2072,2090,2108]){
     tri(at(x,1091),at(x+2,1096),at(x+10,1091),'#75824b')
     tri(at(x+2,1096),at(x+9,1093),at(x+10,1091),'#75824b')
    }
    const a=at(2056,1089),c=at(2133,1089),d=at(2133,1091),e=at(2056,1091)
    tri(a,e,c,'#c5b798');tri(c,e,d,'#c5b798')
   }
   function rooftop(x,z,w,d){
    const a=east+(x-2297)*unit,c=south+(z-1149)*unit
    box(a,roof+.23,c,w,.46,d,0,concrete)
    box(a,roof+.47,c,w*.76,.035,d*.73,0,iron)
   }
   if(n){for(let k=0;k<4;k++)rooftop(2222+6*k,1031,1.1,2.2)}
   else for(let k=0;k<8;k++){
    rooftop(2061+9*k,1068,2.45,1.62)
    if(k%2===0)rooftop(2061+9*k,1063,1.8,1.35)
   }
  }
  replaceDefault(cell,h,{id:n?'lchs-north-gallery':'lchs-west-classrooms',height,draw,blockedAt})
 }
}

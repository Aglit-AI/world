// b6bd88571f95e531ac811527. Ridge Rd, Google March 2025 GbHeGPxBNZxGNSz_pEdNsA.
// Google aerial 37.876043,-122.25837. Rear bays, hip pitch, plant species,
// porch depths and grade transitions inferred. Jacobs is already authored.
import {installed,replaceDefault} from "../outline.js"
const ring=[[3648,3851],[3646,3843],[3641,3844],[3639,3830],[3644,3829],[3637,3789],[3765,3768],[3767,3781],[3795,3776],[3800,3810],[3774,3814],[3777,3835],[3756,3838],[3755,3832],[3753,3833],[3752,3823],[3747,3821],[3744,3799],[3737,3800],[3737,3804],[3730,3805],[3730,3801],[3710,3805],[3711,3810],[3703,3812],[3702,3806],[3682,3809],[3683,3813],[3676,3814],[3675,3811],[3665,3812],[3667,3827],[3670,3829],[3671,3833],[3668,3836],[3670,3847],[3668,3847],[3669,3854],[3651,3857],[3650,3850]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 const pts=ring.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
 const hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  const r=h.rim?.[0]
  if(h.rim?.length===1&&r.length===pts.length&&pts.every(([x,z])=>r.some(([a,b])=>Math.hypot(a-x,b-z)<.45)))hits.push({cell,h})
 }
 if(hits.length!==1)return
 const [{cell,h}]=hits
 if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
 const edges=pts.map(([x,z],n)=>{
  const [X,Z]=pts[(n+1)%pts.length],L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
  return {x,z,a,b,L,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
 })
 const f=edges[5],door=f.L*.31
 function blockedAt(x,z){
  return edges.some(({x:u,z:v,L,a,b},n)=>{
   const s=(x-u)*a+(z-v)*b
   return s>-.1&&s<L+.1&&Math.abs((x-u)*b-(z-v)*a)<.13&&(n!==5||Math.abs(s-door)>1.1)
  })
 }
 function draw(B,{box,tri,ground}){
  const base=ground(...f.at(door,0)),H=10.1,wood="#49332e",trim="#302524"
  function put(e,s,d,y,w,t,l,c){
   const [x,z]=e.at(s,d)
   box(x,base+y+t/2,z,w,t,l,Math.atan2(-e.b,e.a),c)
  }
  edges.forEach((e,n)=>{
   const {L,at}=e,p=(...args)=>put(e,...args)
   const low=Math.min(-.5,ground(...at(0,0))-base-.35,ground(...at(L,0))-base-.35)
   const wall=(a,b,bottom)=>{
    p((a+b)/2,0,bottom,b-a+.035,H-bottom,.21,wood)
    if(b-a>3)for(let k=bottom+.3;k<H;k+=.34)p((a+b)/2,.11,k,b-a,.028,.04,"#372928")
   }
   if(n===5){wall(0,door-1.1,low);wall(door+1.1,L,low);wall(door-1.1,door+1.1,2.62)}
   else wall(0,L,low)
   p(L/2,0,H-.19,L+.16,.21,.72,trim)
   const count=Math.floor(L/3.45)
   for(let k=0;k<count;k++)for(let level=0;level<3;level++){
    const s=L*(k+.5)/count,y=1.01+3.16*level
    if(n===5&&!level&&Math.abs(s-door)<2.38)continue
    p(s,.15,y-.1,2.13,1.74,.12,trim)
    for(const dx of [-.49,.49]){
     p(s+dx,.23,y,.83,1.5,.055,(level+k)%3?"#415056":"#697576")
     p(s+dx,.27,y+.7,.85,.065,.04,trim)
     p(s+dx,.27,y,.045,1.5,.04,trim)
    }
    p(s,.21,y-.14,2.23,.09,.33,"#755a46")
   }
  })
  const front=(s,d,...args)=>put(f,s,d,...args)
  for(const side of [-1,1]){
   front(door+side*1.14,-.48,0,.13,2.65,1.1,trim)
   front(door+side*2.4,2.25,0,.21,2.69,.21,wood)
   front(door+side*2.4,1.4,.88,.085,.09,1.8,trim)
  }
  front(door,1.23,2.6,6,.25,2.9,"#474039")
  front(door,.57,5.9,3.1,.18,1.14,trim)
  for(let k=-7;k<=7;k++)front(door+k*.2,1.09,6,.055,.86,.06,wood)
  front(door,1.09,6.85,3.15,.09,.12,trim)
  // Local metres along Ridge and south into the open court.
  function hip(l,r,t,b,rise){
   function point(s,d,y=0){const [x,z]=f.at(s,-d);return [x,base+H+y,z]}
   const vs=[point(l,t),point(r,t),point(r,b),point(l,b)],m=Math.min(r-l,b-t)/2
   const a=point(l+m,t+m,rise),c=point(r-m,b-m,rise)
   for(let k=0;k<4;k++){
    const A=vs[k],D=vs[(k+1)%4],col=["#474750","#393940","#535159","#41414a"][k]
    const ends=r-l<b-t?[a,a,c,c]:[a,c,c,a],near=ends[k],far=ends[(k+1)%4]
    tri(A,D,near,col,true);if(near!==far)tri(D,far,near,col,true)
   }
  }
  hip(-.65,f.L+.7,-.67,13.4,2.25)
  hip(-.75,12.65,3,33.95,2.16)
  hip(-2.9,3,18.4,27,.94)
  for(const s of [17.6,30.9,43.8])hip(s-2.45,s+2.45,10,16.25,.95)
  hip(48.45,62.95,3,33.1,2.16)
  hip(60,76.8,5.5,23.2,1.68)
  function yard(s,d,y,w,t,l,c){front(s,d,ground(...f.at(s,d))-base+y,w,t,l,c)}
  for(let k=0;k<15;k++)yard(door,k*.55,-.09,2.3,.12,.59,"#ada496")
  for(let k=0;k<39;k++){
   const s=.9+1.55*k
   if(Math.abs(s-door)<3.2)continue
   yard(s,3,-.16,1.62,.22,5.2,"#526237")
   for(let q=0;q<3;q++)yard(s+.27*Math.cos(k+q),1.3+q*1.42,0,1.58,.56+.39*Math.sin(k*3+q),1.46,["#405730","#60723d","#344931"][q])
  }
  for(const [s,d,hgt] of [[4,5,11],[10,4,14],[23,4,5],[31,3,8],[39,6,7],[48,4,6],[57,5,10]]){
   const root=ground(...f.at(s,d)),bark="#584538"
   function limb(u,v,y,U,V,Y,r){
    const [x,z]=f.at(u,v),[X,Z]=f.at(U,V)
    const ring=(x,y,z,w)=>[[x-w,y,z-w],[x+w,y,z-w],[x+w,y,z+w],[x-w,y,z+w]]
    const a=ring(x,y,z,r),b=ring(X,Y,Z,r*.45)
    for(let n=0;n<4;n++){
     const m=(n+1)%4
     tri(a[n],a[m],b[m],bark,true)
     tri(a[n],b[m],b[n],bark,true)
    }
   }
   limb(s,d,root-.25,s+.12,d,root+hgt*.77,hgt*.021)
   for(let n=0;n<6;n++){
    const a=n*2.4,x=Math.cos(a),z=Math.sin(a)
    limb(s,d,root+.38,s+.83*x,d+.83*z,ground(...f.at(s+.83*x,d+.83*z))-.06,.12)
    limb(s,d,root+hgt*(.23+.04*n),s+x*hgt*.16,d+z*hgt*.16,root+hgt*(.54+.026*n),hgt*.011)
   }
   for(let k=0;k<13;k++){
    const a=k*2.4,r=hgt*.16*(1-k/16),w=hgt*(.24+.05*Math.cos(k))
    front(s+r*Math.cos(a),d+r*Math.sin(a),root-base+hgt*(.47+k*.026),w,w*.78,w,["#435a33","#536d40","#72864a"][k%3])
   }
  }
 }
 replaceDefault(cell,h,{id:"ridge-b6bd88571f95e531ac811527",height:12.35,draw,blockedAt})
}
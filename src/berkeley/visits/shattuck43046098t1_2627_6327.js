// EFTO-4362. OpenStreetMap contributors, east edges south to north.
// October 2025 https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.86359,-122.26743&heading=262&pitch=4&fov=112
// https://www.google.com/maps/@37.86357,-122.26774,110m/data=!3m1!1e3
// Heights, entries behind cars, rear finishes and well dimensions inferred.
// Retain mapped trees and the separate intervening pink bay.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'
const ends=[[37.8636112,-122.2676191],[37.8637208,-122.2676322],
 [37.8634478,-122.2675996],[37.863548,-122.2676116]]
const sites=[
 [43046098,8.65,'#874740','#879399','#555355',[[.065,.83,.86],[.49,.87,1],[.834,.84,.95]]],
 [43046095,4.86,'#a63357','#ede3cb','#d6d4cb',[[.30,.85,.86],[.66,1.11,1.22]]]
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
    if(near(p,pts[2*k])&&near(q,pts[2*k+1]))hits.push([h,n,p,q])
    if(near(q,pts[2*k])&&near(p,pts[2*k+1]))hits.push([h,n,q,p])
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

  function draw(b,{box,tri,ground,T}){
   const H=b.eave-b.base, ink='#272329',glass='#304049'
   function panel(l,r,y,Y,col,d=0,t=.16){
    if(r<=l||Y<=y)return
    const [X,Z]=at((l+r)/2,d)
    box(X,b.base+(y+Y)/2,Z,r-l,Y-y,t,yaw,col)
   }
   const top=k?3.26:3.39
   panel(0,w,top,H,wall)
   panel(0,w,H-.15,H+.04,k?wall:ink,.04,.34)
   panel(0,w,top,top+.43,k?wall:trim,.1,.29)
   function shop(l,r){
    panel(l,r,-.9,.52,ink)
    panel(l,r,.52,top,glass,-.06,.06)
    panel(l,r,2.52,2.60,trim,.04)
    const N=Math.max(1,Math.round((r-l)/1.28))
    for(let j=0;j<=N;j++){
     const a=l+j*(r-l)/N
     panel(a-.045,a+.045,.48,top,trim,.04)
    }
    for(const a of [l,r])panel(a-.11,a+.11,-.7,top,k?wall:'#545c68',.05,.25)
   }
   let last=0
   for(const [m,r,D] of doors){
    shop(last,m-r)
    for(const s of [-1,1]){
     const a=m+s*r
     panel(a-.07,a+.07,-.6,top,wall,-D/2,D+.1)
     panel(a-.055,a+.055,0,top,trim,.06)
     panel(Math.min(a,m+s*.65),Math.max(a,m+s*.65),0,2.52,glass,-D)
    }
    panel(m-r,m+r,2.52,top,glass,-D)
    panel(m-r,m+r,top-.12,top,ink,-D/2,D)
    panel(m-r,m+r,-.12,0,'#aaa396',-D/2,D)
    last=m+r
   }
   shop(last,w)
   if(k){
    for(let n=0;n<24;n++){
     const l=.32+n*.38/24,r=l+.38/24
     panel(w*l,w*r,H-.02,H+.58*Math.sin(Math.PI*(n+.5)/24),wall)
    }
    panel(.345*w,.675*w,H-.84,H-.03,'#536483',.14,.15)
    for(const y of [H-.78,H-.46])panel(.36*w,.66*w,y,y+.06,trim,.23,.05)
    for(let n=0;n<14;n++)panel(w*(.4+n*.04),w*(.44+n*.04),.14,.48,['#db8340','#359998','#644469'][n%3],.12,.05)
   }else{
    for(const f of [.12,.31,.52,.68,.842,.95]){
     const a=f*w,d=f>.75?.72:.12
     panel(a-.52,a+.52,4.48,6.94,trim,d)
     panel(a-.43,a+.43,4.58,6.83,glass,d+.09,.045)
     panel(a-.43,a+.43,5.72,5.8,trim,d+.14,.05)
    }
    panel(.75*w,w,3.85,7.24,'#626671',.32,.65)
    panel(.75*w,w,3.45,4.18,'#a77972',.37,.85)
    for(let n=0;n<8;n++)panel(.74*w+n*.13,w-n*.13,7.24+n*.075,7.32+n*.075,'#493930',.3,.96)
   }
   for(const [a,g,dx,dz,L] of edges){
    if(!L)continue
    const j=ring.findIndex(p=>p[0]===a&&p[1]===g)
    if(j!==front)box(a+dx/2,b.base+(H-.85)/2,g+dz/2,L,H+.85,.18,Math.atan2(-dz,dx),wall)
   }
   const points=ring.map(([x,y])=>({x,y,equals(p){return x===p.x&&y===p.y}}))
   const faces=T?.ShapeUtils?.triangulateShape(points,[])??ring.slice(2).map((_,i)=>[0,i+1,i+2])
   for(const face of faces){
    for(const [y,col] of [[b.eave-.14,roof],[b.base,'#ac9c8b']]){
     const [A,B,C]=face.map(i=>[ring[i][0],y,ring[i][1]])
     tri(A,B,C,col);tri(C,B,A,col)
    }
   }
   for(const f of [.24,.73]){
    const [X,Z]=at(w*f,-5.5)
    box(X,b.eave+.15,Z,1.3,.58,1.7,yaw,'#b9b8ad')
   }
   const [X,Z]=at(w*(k?.06:.22),4.25)
   const Y=ground(X,Z)
   box(X,Y+.014,Z,1.58,.032,1.15,yaw,'#645442')
   // Two curb trees visible in Oct 2025. Inferred evergreen habit, heights and forks.
   const scale=k?.61:1, bark='#695044'
   const point=(a,r,y)=>[X+scale*r*Math.cos(a),Y+scale*y,Z+scale*r*Math.sin(a)]
   function limb(A,B,r,t){
    const sides=6
    const v=(P,R,i)=>[P[0]+R*scale*Math.cos(i*Math.PI/3),P[1],P[2]+R*scale*Math.sin(i*Math.PI/3)]
    for(let i=0;i<sides;i++){
     const a=v(A,r,i),b=v(A,r,i+1),c=v(B,t,i+1),d=v(B,t,i)
     tri(a,d,c,bark);tri(a,c,b,bark)
    }
   }
   const foot=point(0,0,0),fork=point(1,.13,2.25)
   limb(foot,point(1,.02,.43),.34,.21)
   limb(point(1,.02,.43),fork,.21,.17)
   limb(fork,point(1,.32,6.9),.17,.046)
   const colors=['#37462c','#516135','#64713b','#495632','#788047','#644735']
   for(let j=0;j<16;j++){
    const a=j*2.4,h=4.4+j*.217,r=2.75-.009*j*j
    const elbow=point(a,r*.58,h-1.44)
    limb(point(1,.13+.009*j,2.25+j*.155),elbow,.094,.062)
    for(let m=-1;m<=1;m++){
     const ang=a+m*.44,R=r+.25*Math.sin(j*43+m),H=h+m*.42
     const tip=point(ang,R,H)
     limb(elbow,tip,.062,.016)
     for(let n=0;n<19;n++){
      const u=n*2.4+j,rad=.98*Math.sqrt(n/19)
      const x=tip[0]+scale*rad*Math.cos(u),z=tip[2]+scale*rad*Math.sin(u)
      const y=tip[1]+scale*(.68*Math.sin(n*17+j)-.3*rad)
      const leaf=(i,d)=>[x+d*scale*Math.cos(u+i),y+scale*(.22*Math.sin(i*3.1)-d*.22),z+d*scale*Math.sin(u+i)]
      const col=colors[(n*7+j+(m+1)*2)%6]
      const A=leaf(0,.54),B=leaf(2,.49),C=leaf(4,.51),D=[x,y+scale*.29,z]
      tri(A,B,D,col);tri(B,C,D,col);tri(C,A,D,col)
      tri(B,A,D,col);tri(C,B,D,col);tri(A,C,D,col)
     }
    }
   }
  }
  replaceDefault(houses.get(h),h,{id:'shattuck-'+way,height,draw,blockedAt})
 })
}

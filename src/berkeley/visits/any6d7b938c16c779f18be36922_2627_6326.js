// OpenStreetMap contributors, ways below. March 2025 street views and aerial.
// Rear elevations, setbacks within yards, heights and hidden entries inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [826243069,11,7.9,[[2524,3255],[2553,3250],[2553,3253],[2558,3252],[2560,3260],[2561,3260],[2562,3265],[2571,3264],[2573,3277],[2539,3283],[2536,3268],[2527,3269]]],
 [826243082,3,6.9,[[2584,3239],[2585,3243],[2596,3241],[2601,3268],[2581,3271],[2576,3241]]],
 [826243085,5,6.5,[[2565,3192],[2566,3191],[2569,3208],[2560,3209],[2560,3206],[2533,3210],[2530,3191],[2564,3186]]],
 [826243168,12,8.4,[[2549,3215],[2549,3218],[2555,3217],[2556,3225],[2557,3225],[2558,3228],[2560,3227],[2562,3239],[2557,3240],[2557,3244],[2541,3247],[2540,3245],[2528,3247],[2523,3219]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,front,height,points] of sites){
  const expected=points.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(!r||h.rim.length!==1)continue
   // The Dev z14 street tile simplifies the two-corner return at 1633 Arch.
   const simplified=id===826243168&&r.length===12
   const corners=simplified?expected.filter((_,k)=>k!==10&&k!==11):expected
   if(r.length!==corners.length)continue
   const p=corners.map(([x,z])=>r.find(([u,v])=>Math.hypot(x-u,z-v)<.44))
   if(p.every(Boolean)&&new Set(p).size===p.length&&r.length===p.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)continue
  const [{cell,h,p}]=hits
  if(installed(h)||h.authored||h.protected||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  build(cell,h,p,id,id===826243168&&p.length===12?10:front,height)
 }
}
function build(cell,h,p,id,front,height){
 const hil=id===826243082,brick=id===826243085,corner=id===826243069,villa=!hil&&!brick
 const edges=p.map(([x,z],n)=>{
  const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
  return {x,z,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
 })
 const entry=corner?9:front,door=edges[entry].L*(brick?.16:corner?.72:hil?.5:.31)
 function blockedAt(x,z){
  return edges.some(({x:u,z:v,a,b,L},n)=>{
   const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
   if(s<-.1||s>L+.1)return false
   if(brick&&n===front&&Math.abs(d-4)<.13)return Math.abs(s-door)>.68
   return Math.abs(d)<.17&&(n!==entry||Math.abs(s-door)>.59)
  })
 }
 function draw(B,{box,tri,ground,T,glassSheet}){
  const white='#eee7d8',wall=brick?'#975c45':corner?'#e7e5de':'#dfd8c5',tile=brick?'#835447':'#934e38',dark='#413732'
  const top=B.eave-(hil?.28:brick?2.8:1.65),base=B.base
  const V=([x,z],y)=>[x,y,z]
  for(const f of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])){
   tri(...f.map(k=>V(p[k],top)),hil?'#bab5a7':tile,true)
   tri(...f.map(k=>V(p[k],base+.015)),'#aa9073',true)
   if(!brick)tri(...f.map(k=>V(p[k],base+2.96)),'#c9b89d',true)
  }
  // Ridge parallel to the long side, with separate lower tile returns.
  const face=edges[front],m=face.L/2
  if(!hil){
   const end=brick?15:corner?12:13
   const q=(s,d,y)=>V(face.at(s,-d),y)
   for(const s of [-.18,face.L+.18]){
    const a=q(s,0,top),b=q(s,end,top),c=q(m,end-1.8,B.eave),d=q(m,brick?0:1.8,B.eave)
    tri(a,b,c,tile,true);tri(a,c,d,tile,true)
    for(let k=.15;k<end-2;k+=.34)tri(q(s,k,top+.02),q(s,k+.045,top+.02),q(m,k+1.8,B.eave+.02),'#b17050',true)
   }
   tri(q(-.18,0,top),q(face.L+.18,0,top),q(m,brick?0:1.8,B.eave),brick?'#d5cabc':tile,true)
   tri(q(-.18,end,top),q(face.L+.18,end,top),q(m,end-1.8,B.eave),tile,true)
  }
  edges.forEach(({at,a,b,L},n)=>{
   const main=n===front,yaw=Math.atan2(-b,a)
   function put(s,d,y,w,r,t,c){
    const [x,z]=at(s,d)
    if(w>0&&r>0)box(x,y+r/2,z,w,r,t,yaw,c)
   }
   const grade=(s,d)=>ground(...at(s,d)),low=Math.min(base,grade(0,0),grade(L,0))-.3
   const cuts=[]
   function envelope(){
    const stops=[...new Set([0,L,...cuts.flatMap(c=>[c.l,c.r])])].sort((a,b)=>a-b)
    cuts.sort((a,b)=>a.bottom-b.bottom)
    for(let i=1;i<stops.length;i++){
     const l=stops[i-1],r=stops[i]
     let y=low
     for(const c of cuts){
      if(c.l>=r||c.r<=l)continue
      put((l+r)/2,0,y,r-l,c.bottom-y,.22,wall)
      y=Math.max(y,c.head)
     }
     put((l+r)/2,0,y,r-l,top-y,.22,wall)
    }
   }
   if(n===entry){
    const y=grade(door,0)
    cuts.push({l:door-.66,r:door+.66,bottom:y,head:y+2.48})
    for(const sign of [-1,1])put(door+sign*.66,.08,y,.12,2.48,.25,white)
    if(hil||brick){
     const arc=t=>V(at(door+.66*Math.cos(t),.12),y+1.82+.66*Math.sin(t))
     for(let k=0;k<16;k++){
      const u=arc(k*Math.PI/16),v=arc((k+1)*Math.PI/16),U=[u[0],y+2.5,u[2]],W=[v[0],y+2.5,v[2]]
      tri(u,v,U,wall,true);tri(v,W,U,wall,true)
     }
    }
    put(door,.6,y+2.54,2.35,.17,1.45,tile)
    for(let k=0;k<11;k++)put(door+(k-5)*.21,.6,y+2.71,.1,.065,1.48,'#b26347')
    for(let k=0;k<10;k++){
     const d=.25+k*.5
     put(door,d,grade(door,d)-.07,1.32,.09,.5,'#b6ad9f')
    }
   }
   put(L/2,.09,top-.15,L+.1,hil?.43:.17,.29,hil?white:dark)
   function windowBay(s,y,w,h){
    const l=s-w/2,r=s+w/2,bottom=y+.07,head=Math.min(bottom+h,top-.21)
    if(head<=bottom||l<.08||r>L-.08)return
    cuts.push({l,r,bottom,head})
    glassSheet(V(at(l,-.025),bottom),V(at(r,-.025),bottom),head-bottom)
    for(const x of [l-.04,r+.04])put(x,.04,bottom-.075,.08,head-bottom+.15,.19,white)
    for(const t of [bottom-.075,head])put(s,.04,t,w,.075,.19,white)
    for(let k=1;k<4;k++)put(l+w*k/4,.01,bottom,.033,head-bottom,.065,white)
    for(let k=1;k<3;k++)put(s,.01,bottom+(head-bottom)*k/3,w,.032,.065,white)
    put(s,.13,bottom-.13,w+.3,.095,.28,'#c2baa7')
   }
   if(!main){
    const count=Math.floor(L/3)
    for(let k=0;k<count;k++){
     const s=L*(k+.5)/count
     if(n!==entry||Math.abs(s-door)>1.55)windowBay(s,base+1,1.2,1.48)
     if(!brick)windowBay(s,base+3.85,1.24,1.58)
    }
    return envelope()
   }
   if(villa){
    const g=corner?L/2:L-3.15
    for(const s of [g-1.46,g+1.46]){
     const y=grade(s,0)
     put(s,.14,y,2.74,2.44,.09,'#dad9cc')
     for(let k=-5;k<=5;k++)put(s+k*.235,.192,y,.018,2.42,.02,'#999888')
     put(s,.21,y+2.2,2.74,.1,.05,white)
    }
    for(let k=0;k<6;k++)put(g,k+.5,grade(g,k+.5)-.09,5.87,.11,1,'#aaa39a')
    windowBay(L-1.65,base+3.18,corner?2.2:1.32,2.03)
    put(L-.1,0,base,.54,top-base+1.54,.72,'#934f39')
    put(L-.1,0,top+1.54,.69,.16,.85,dark)
    if(!corner){
     windowBay(m+.75,base+3.18,1.43,2.04)
     windowBay(1.42,base+3.26,2,1.76)
     put(door,.16,base+2.98,2.1,2.38,.1,'#68594a')
     put(door,.51,base+2.85,2.45,.2,1,white)
     for(let k=-4;k<=4;k++)put(door+k*.26,.98,base+3,.065,.91,.08,white)
     put(door,.98,base+3.89,2.35,.1,.12,white)
    }
   }else if(brick){
    windowBay(m,base+1.18,2.12,1.54)
    for(const s of [m-1.65,m+1.65])windowBay(s,base+1.18,.52,1.54)
    for(let k=0;k<40;k++){
     const s=(k+.5)*L/40
     if(Math.abs(s-door)>.72)put(s,4,grade(s,4),L/40-.012,1.78,.12,dark)
    }
    for(const s of [0,door-.82,door+.82,m+1,L])put(s,4,grade(s,4),.34,1.9,.35,'#c8ad89')
   }else{
    windowBay(m,base+3.85,2.45,1.56)
    for(const s of [1.55,L-1.55])windowBay(s,base+1,1.5,1.38)
   }
   envelope()
   // Small foundation shrubs, clear of driveway and entry.
   for(const s of (corner?[]:villa?[.65,1.56,2.28,5.25]:[m-1.65,m+1.65])){
    for(let k=0;k<84;k++){
     const t=k*2.4,r=.68*Math.sqrt(k/84),d=1.25+r*Math.sin(t),u=s+r*Math.cos(t)
     const y=grade(s,1.25)+.18+Math.sqrt(.48-r*r)*1.4
     tri(V(at(u-.16,d),y),V(at(u+.18,d+.1),y+.12),V(at(u,d-.21),y+.34),['#435839','#687647','#324c38'][k%3],true)
    }
   }
  })
 }
 replaceDefault(cell,h,{id:'archHilgard'+id,height,draw,blockedAt})
}

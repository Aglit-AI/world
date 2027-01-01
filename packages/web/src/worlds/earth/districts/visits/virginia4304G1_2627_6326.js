// EFTO-4389. Euclid at Hilgard. World pack 5f1c6080, Overture 2026-12-16.
// Google satellite 37.87841,-122.26054. Street View Apr 2011 (1663 Euclid),
// Jan 2019 (1652 Euclid), Mar 2025 (2505 Hilgard). Inferred heights, grade,
// courtyard entry, obscured openings, rear roof slopes and planting species.
import {installed,replaceDefault} from '../outline.js'
const rings=[
 [[3192,3256],[3186,3222],[3215,3217],[3220,3251]],
 [[3228,3263],[3233,3262],[3235,3271],[3212,3275],[3211,3271],[3202,3273],[3202,3269],[3193,3270],[3191,3259],[3226,3254]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((ring,k)=>{
  const pts=ring.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(6326+v/4096)/16384)))*180/Math.PI,(2627+u/4096)/16384*360-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===pts.length&&pts.every(([x,z])=>r.some(([a,b])=>Math.hypot(x-a,z-b)<.33)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=pts.map(([x,z],n)=>{
   const [u,v]=pts[(n+1)%pts.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   const at=(s,d=0)=>[x+a*s+b*d,z+b*s-a*d]
   const door=k?n===8?L*.77:null:n===3?L*.52:null
   return {x,z,L,a,b,at,door,n}
  })
  const blockedAt=(x,z)=>edges.some(({x:u,z:v,a,b,L,door})=>{
   const s=(x-u)*a+(z-v)*b
   return s>-.09&&s<L+.09&&Math.abs((x-u)*b-(z-v)*a)<.15&&(door===null||Math.abs(s-door)>.74)
  })
  function draw(B,{box,tri,ground,T}){
   const base=B.base,top=B.eave,wall=k?'#d4decb':'#ddcfb6',trim=k?'#477666':'#423c33',roof=k?'#454954':'#aa5940'
   const deck=k?top-1.45:top-.52
   function face(p,q,r,c){tri(p,q,r,c,true)}
   function panel(p,q,r,s,c){face(p,q,r,c);face(p,r,s,c)}
   for(const ids of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])){
    face(...ids.reverse().map(m=>[pts[m][0],deck,pts[m][1]]),k?roof:'#c9c4b8')
   }
   for(const {x,z,L,a,b,at,door,n} of edges){
    const yaw=Math.atan2(-b,a)
    function put(s,d,y,w,h,t,c){
     if(w<=0||h<=0||t<=0)return
     const [u,v]=at(s,d)
     box(u,y+h/2,v,w,h,t,yaw,c)
    }
    function point(s,d,y){const [u,v]=at(s,d);return [u,y,v]}
    const grade=(s,d)=>ground(...at(s,d))
    const low=Math.min(base,grade(0,0),grade(L,0))-.25
    const strip=(l,r,y,H)=>put((l+r)/2,0,y,r-l,H-y,.18,wall)
    const openings=[]
    if(door!==null)openings.push([door,1.7,'door'])
    if(!k&&n===0)for(const s of [.53,.71])openings.push([L*s,2.57,'garage'])
    const holes=[]
    for(const [s,w,kind] of openings){
     const y=base+2.4
     holes.push([s-w/2,s+w/2,low,y])
     for(const f of [-1,1])put(s+f*(w/2-.045),-.38,low,.09,y-low,.8,trim)
     put(s,-.36,y,w,.13,.88,trim)
     if(kind==='garage'){
      put(s,-.13,low,w,y-low,.1,'#c5b79d')
      for(let m=1;m<5;m++)put(s,-.064,base+m*.47,w,.021,.025,'#978a75')
     }else{
      put(s,-.39,base-.08,w,.08,.99,'#958979')
      put(s,.32,y+.14,w+.43,.13,1.25,roof)
      const [u,v]=at(s,-.75)
      B.doors?.push({x:u,z:v,y:base,length:1.52,normal:Math.atan2(b,-a),primary:true})
     }
    }
    const north=!k&&n===1,front=k&&n===8
    const count=Math.floor(L/2.38)
    const bays=north?[.073,.305,.443,.53,.72,.813,.943]:front?[.23,.47]:Array.from({length:count},(_,q)=>(q+.5)/count)
    for(let level=0;level<2;level++)for(const [m,f] of bays.entries()){
     const s=L*f
     if(!level&&door!==null&&Math.abs(door-s)<1.55)continue
     const small=north&&m===4,w=small?.52:front?1.08:north?1.02:1.23,H=small?.72:k?1.33:1.58
     const y=base+(k?1.02:3.04)+level*(k?2.85:3.04)+(small?.63:0)
     holes.push([s-w/2,s+w/2,y,y+H])
     put(s,-.066,y,w,H,.038,['#36434a','#526064','#293539'][(m+level+n)%3])
     for(const side of [-1,1]){
      put(s+side*(w/2-.035),.006,y,.07,H,.21,trim)
      put(s,.006,y+(side>0?H-.065:0),w,.065,.21,trim)
     }
     put(s,.03,y+H*.55,w,.055,.1,trim)
     if(k)for(const t of [-1,1])put(s+t*w/6,.03,y+.06,.036,H-.12,.1,trim)
     put(s,.1,y-.05,w+.22,.085,.31,trim)
     if(north&&!level&&!small)for(let v=0;v<10;v++){
      const arch=t=>point(s+.54*Math.cos(t),.106,y+H+.24+.4*Math.sin(t))
      face(point(s,.106,y+H+.24),arch(v*Math.PI/10),arch((v+1)*Math.PI/10),'#eee1c9')
     }
    }
    // Split the stucco around each real opening, including the garage bays.
    const cuts=[...new Set([low,deck,...holes.flatMap(t=>t.slice(2))])].sort((a,b)=>a-b)
    for(let row=1;row<cuts.length;row++){
     const y=cuts[row-1],end=cuts[row]
     let left=0
     for(const [l,r] of holes.filter(t=>t[2]<end&&t[3]>y).sort((a,b)=>a[0]-b[0])){
      strip(left,l,y,end)
      left=Math.max(left,r)
     }
     strip(left,L,y,end)
    }
    put(L/2,.07,deck-.15,L+.14,.17,.36,trim)
    if(!k){
     panel(point(-.18,.21,deck),point(L+.18,.21,deck),point(L-1.25,-1.25,top),point(1.25,-1.25,top),roof)
     put(L/2,-1.24,deck,L-2.4,.52,.13,'#b77355')
     if(n===1){
      put(2.7,-2,deck,.86,1.54,.72,'#8b493b')
      put(2.7,-2,deck+1.5,1.01,.13,.86,'#694031')
      for(let m=0;m<5;m++)put(L*.44+m*.33,.18,base+1.48,.3,.56,.21,'#a4a199')
      for(let m=0;m<8;m++)put(4+m*.7,-5.4,deck+.03,.63,.1,1.55,'#555d65')
     }
    }else if(front){
     const ridge=(s,d)=>point(s,d,deck+1.45)
     for(const end of [0,L]){
      panel(point(end,.3,deck),ridge(L/2,.3),ridge(L/2,-L*1.45),point(end,-L*1.45,deck),roof)
     }
     for(const d of [0,-L*1.45])face(point(0,d,deck),point(L,d,deck),ridge(L/2,d),wall)
    }else if(n===2||n===5){
     const depth=n===2?4.1:1.8
     for(const d of [0,-depth*2])panel(point(0,d,deck),point(L,d,deck),point(L,-depth,deck+.94),point(0,-depth,deck+.94),roof)
     for(const s of [0,L])face(point(s,0,deck),point(s,-depth*2,deck),point(s,-depth,deck+.94),wall)
    }
    if(!(front||north||(!k&&n===0)))continue
    const greens=['#345233','#587344','#415e38','#6c8045','#2c503d']
    function crown(s,d,y,r,h,seed){
     const p=(i,j)=>{const angle=i*Math.PI/4+j*.28,scale=(j===1?.98:.68)*(1+.13*Math.cos(i*7+seed))
      return point(s+r*scale*Math.cos(angle),d+r*scale*Math.sin(angle),y+h*(.18+j*.31+.09*Math.sin(i*5+seed)))}
     for(let i=0;i<8;i++){
      const c=greens[(seed+i)%5]
      face(point(s,d,y),p(i,0),p(i+1,0),c)
      for(let j=0;j<2;j++)panel(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),c)
      face(p(i,2),p(i+1,2),point(s,d,y+h),greens[(i+seed+1)%4])
     }
    }
    function tree(s,d,H){
     const y=grade(s,d)
     function limb(p,q,r,t){
      for(let m=0;m<7;m++){
       const end=([x,z,h],w,i)=>point(x+Math.sin(i*2*Math.PI/7)*w,z+Math.cos(i*2*Math.PI/7)*w,y+h)
       panel(end(p,r,m),end(p,r,m+1),end(q,t,m+1),end(q,t,m),m%3?'#665643':'#796653')
      }
     }
     limb([s,d,0],[s+.12,d,2.4],.25,.145)
     for(let j=0;j<7;j++){
      const u=s+Math.sin(j*2.4)*1.57,v=d+Math.cos(j*2.4)*1.28,h=H*(.46+.047*j)
      limb([s+.12,d,2.26],[u,v,h],.102,.038)
      for(let l=0;l<3;l++){
       const X=u+Math.cos(l*2.1+j)*.8,Z=v+Math.sin(l*2.1+j)*.76
       limb([u,v,h],[X,Z,h+.93],.047,.012)
       crown(X,Z,h+y+.3,.93+.18*(l%2),1.75,j+l)
      }
     }
    }
    if(front){
     for(let i=0;i<7;i++)put(door,.41+i*.44,grade(door,3.6)-.1,1.52,Math.max(.11,base-grade(door,3.6)+.1)*(7-i)/7,.45,'#908679')
     for(let i=0;i<4;i++)put(.34+i*.75,3.22,grade(.34+i*.75,3.22),.68,.43,.19,'#86745e')
     tree(1.45,4.1,7.8)
    }else if(north)tree(5.3,1.3,5.1)
    else{
     for(let i=0;i<12;i++)put(.62*L,.26+i*.49,grade(.62*L,.26+i*.49)-.055,5.83,.077,.495,'#afa697')
     tree(L*.87,3.63,6.25)
     tree(L*.25,3.41,8.6)
    }
    for(let i=0;i<L/.52;i++){
     const s=.24+i*.52
     if(front&&Math.abs(s-door)<1.18||!front&&!north&&Math.abs(s-.62*L)<3.27)continue
     const d=north?.54:front?2.55:2.08,y=grade(s,d)
     put(s,d,y-.045,.53,.07,north?.87:1.49,'#66523e')
     crown(s,d,y,north?.39:.65,(north?.35:front?.75:1.2)+.15*Math.sin(i),i)
     if(!north)crown(s,d-.71,y,.55,.76+Math.cos(i)*.22,i+1)
    }
   }
  }
  replaceDefault(cell,h,{id:k?'euclidWestCourt':'hilgardEuclidCorner',height:k?7.42:9.18,draw,blockedAt})
 })
}

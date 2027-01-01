// Vine Street. OSM contributors 826280024 and 826280028, Google aerial and March 2025 Street View.
// Heights, rear and side bays, planting depths and porch dimensions inferred.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[2577,2690],[2598,2687],[2602,2709],[2571,2714],[2566,2686],[2576,2684]],
 [[2517,2703],[2549,2698],[2552,2712],[2549,2713],[2549,2716],[2528,2719],[2528,2716],[2519,2717]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,cottage)=>{
  const targets=plan.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==plan.length)continue
   const p=targets.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.86))
   if(p.every(Boolean)&&new Set(p).size===plan.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
   h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
   h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
   h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],k)=>{
   const [u,v]=p[(k+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {L,yaw:Math.atan2(-b,a),at:(s,d)=>[x+s*a+d*b,z+s*b-d*a],
    local:(u,v)=>[(u-x)*a+(v-z)*b,(u-x)*b-(v-z)*a]}
  })
  const W=edges[0].L,D=edges[1].L,door=W*(cottage?.62:.33)
  function blockedAt(x,z){
   return edges.some(({local,L},k)=>{
    const [s,d]=local(x,z)
    if(!k&&Math.abs(s-door)<.64)return false
    return s>=-.1&&s<=L+.1&&(Math.abs(d)<.15||(!k&&Math.abs(d-1.95)<.12))
   })
  }
  function draw(B,{box,tri,ground,glassSheet}){
   const wall=cottage?'#d2bc9d':'#aaa9a5',trim=cottage?'#50362a':'#eee6d6',brick='#884e40'
   const base=B.base,top=B.eave,front=edges[0]
   const pt=(s,d,y)=>{const [x,z]=front.at(s,d);return [x,y,z]}
   function panel(a,b,c,d,col){tri(a,b,c,col,true);tri(a,c,d,col,true)}
   // Slabs follow the inset corners, leaving the court outside.
   const faces=cottage?[[0,1,6],[1,2,6],[2,3,4],[2,4,5],[2,5,6],[0,6,7]]:
    [[0,1,2],[0,2,3],[0,3,4],[0,4,5]]
   function slab(y,color){
    for(const face of faces){
     const [a,b,c]=face.map(i=>[p[i][0],y,p[i][1]])
     tri(a,b,c,color,true)
    }
   }
   slab(base,'#98795e')
   slab(top-.035,'#e2dbcf')
   if(!cottage)slab(base+3.06,'#ae987e')
   edges.forEach(({L,yaw,at},k)=>{
    function put(s,d,y,w,r,t,c){
     const [x,z]=at(s,d)
     box(x,y+r/2,z,w,r,t,yaw,c)
    }
    const lo=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.35
    put(L/2,0,lo,L,base-lo,.24,'#786b5d')
    if(!k){
     put(door-.55,-.55,base,.09,2.29,1.1,'#563929')
     for(const side of [-1,1])put(door+side*.69,.14,base,.11,2.34,.32,trim)
     put(door,.32,base+2.32,1.83,.14,.94,trim)
     for(let n=0;n<7;n++){
      const d=.18+n*.36,y=ground(...at(door,d)),level=base+(y-base)*(n+1)/7
      put(door,d,level-.12,1.36,.12,.36,'#ad9b85')
     }
     for(let n=0;n<Math.floor(L/.34);n++){
      const s=(n+.5)*.34
      if(Math.abs(s-door)<.88)continue
      const g=ground(...at(s,1.95))
      put(s,1.95,g-.12,.35,cottage?.45:.82,.2,cottage?'#978775':brick)
      if(!cottage)put(s,1.95,g+.68,.327,.86,.11,n%2?'#806b57':'#776454')
      for(let t=0;t<9;t++){
       const angle=t*2.4+n,r=.27+.1*Math.sin(t+n),y=ground(...at(s,1.55))
       tri(pt(s-.09,1.55,y),pt(s+.09,1.57,y),pt(s+r*Math.cos(angle),1.55+r*Math.sin(angle),y+.5+.33*Math.cos(t)),['#526037','#778043','#405536'][t%3],true)
      }
     }
    }
    put(L/2,.06,top-.17,L+.18,.17,.34,trim)
    const count=Math.floor(L/2.34)
    function strip(left,right,bottom,head){
     if(right-left>.001&&head>bottom)put((left+right)/2,0,bottom,right-left,head-bottom,.2,wall)
    }
    for(let level=0;level<(cottage?1:2);level++){
     const floor=base+level*3.06,ceiling=cottage||level?top:base+3.06
     const cuts=[]
     if(!k&&!level)cuts.push({s:door,entry:true})
     for(let n=0;n<count;n++){
      const s=L*(n+.5)/count
      if(k||level||Math.abs(s-door)>1.46)cuts.push({s})
     }
     let left=0
     for(const {s,entry} of cuts.sort((a,b)=>a.s-b.s)){
      const half=entry?.64:.635
      strip(left,s-half,floor,ceiling)
      left=s+half
      if(entry){
       strip(s-half,left,floor+2.32,ceiling)
       continue
      }
      const sill=floor+.88,head=sill+1.39
      strip(s-half,left,floor,sill)
      strip(s-half,left,head,ceiling)
      for(const dx of [-.595,.595])put(s+dx,.025,sill,.08,1.39,.135,trim)
      for(const y of [sill,head-.08])put(s,.025,y,1.11,.08,.135,trim)
      const corner=u=>{const [x,z]=at(u,-.025);return [x,sill+.08,z]}
      glassSheet(corner(s-.555),corner(s+.555),head-sill-.16)
      for(const dx of [-.18,.18])put(s+dx,.005,sill+.08,.035,1.23,.065,trim)
      put(s,.005,sill+.82,1.11,.04,.065,trim)
      put(s,.115,sill-.06,1.4,.075,.24,trim)
     }
     strip(left,L,floor,ceiling)
    }
    if(!cottage){
     // Split at the inside corner so no roof spans the open court.
     const roofPoint=i=>[p[i][0],top,p[i][1]]
     if(k>0&&k<5)tri(roofPoint(0),roofPoint(k),roofPoint(k+1),'#ae7964',true)
     put(L/2,0,top,L+.1,.19,.23,'#c5b6a4')
    }
   })
   if(cottage){
    const roof='#504d49',peak=top+2.6
    for(const d of [.34,-D-.38]){
     panel(pt(-.3,d,top),pt(W+.3,d,top),pt(W+.3,-D/2,peak),pt(-.3,-D/2,peak),roof)
     for(let n=1;n<17;n++){
      const q=d+(-D/2-d)*n/17,[x,z]=front.at(W/2,q)
      box(x,top+2.6*n/17,z,W+.6,.045,.08,front.yaw,'#615c54')
     }
    }
    for(const s of [0,W])tri(pt(s,0,top),pt(s,-D,top),pt(s,-D/2,peak),wall,true)
    for(const side of [-1,1])panel(pt(door,1,top+.42),pt(door,-1,top+.42),pt(door+side*1.22,-1,top-.48),pt(door+side*1.22,1,top-.48),roof)
    tri(pt(door,1,top+.42),pt(door-1.22,1,top-.48),pt(door+1.22,1,top-.48),trim,true)
    const [x,z]=front.at(W*.53,-D-.52)
    box(x,top,z,W*.66,.15,2.35,front.yaw,roof)
   }
   // Plant only inside the front garden, keeping both paths clear.
   const grade=(s,d)=>ground(...front.at(s,d))
   function shrub(s,d,h,r,seed){
    const y=grade(s,d)
    const foliage=['#34472d','#566439','#637841','#425837']
    for(let j=0;j<5;j++){
     const a=j*2.4+seed,u=s+r*.39*Math.cos(a),v=d+r*.39*Math.sin(a)
     const crown=y+h*(.68+.30*Math.sin(j*1.7+seed)**2)
     const leaf=(t,f,z)=>pt(u+r*f*Math.cos(t),v+r*f*Math.sin(t),z)
     for(let k=0;k<5;k++){
      const t=a+k*2*Math.PI/5,b=t+2*Math.PI/5
      const l=leaf(t,.63,y+h*.4),m=leaf(b,.63,y+h*.4)
      tri(l,m,pt(u,v,crown),foliage[(k+j)%4],true)
      tri(m,l,pt(u,v,y-.06),foliage[(k+j)%2],true)
     }
    }
   }
   if(cottage){
    for(let j=0;j<11;j++){
     const s=.7+j*1.34
     if(Math.abs(s-door)>1.45)shrub(s,1.03,.65+.29*Math.sin(j*3.7),.58,j)
    }
    // Vertical half-timbering and raised multi-flue chimney.
    for(let j=1;j<18;j++){
     const s=W*j/18
     if(Math.abs(s-door)<.83)continue
     const [u,v]=front.at(s,.14)
     box(u,base+.4,v,.085,.8,.09,front.yaw,trim)
    }
    for(const off of [-.32,0,.32]){
     const [u,v]=front.at(W*.25+off,-D*.32)
     box(u,top+4.59,v,.24,.51,.45,front.yaw,brick)
     box(u,top+4.87,v,.29,.08,.51,front.yaw,'#493732')
    }
   }else{
    for(const s of [W*.58,W*.88]){
     const [u,v]=front.at(s,1.04)
     box(u,grade(s,1.04)+.68,v,.18,1.43,.18,0,'#584836')
     for(let j=0;j<4;j++)shrub(s+.08*Math.sin(j),1.04,4.88-j*.88,.36+.1*j,j)
    }
    for(const side of [-1,1]){
     const s=door+side*.99,[u,v]=front.at(s,1.95),y=grade(s,1.95)
     box(u,y+.62,v,.39,1.38,.41,front.yaw,brick)
     box(u,y+1.35,v,.44,.09,.46,front.yaw,'#9d7861')
    }
   }
   const [x,z]=front.at(cottage?W*.25:-2,-D*.32),r=cottage?4.35:2.2
   box(x,top+r/2-.5,z,.94,r+1,1.05,front.yaw,cottage?brick:wall)
   box(x,top+r,z,1.12,.22,1.17,front.yaw,cottage?'#64382f':trim)
  }
  replaceDefault(cell,h,{id:cottage?'vine2330':'vine2340',height:cottage?3.1:6.32,draw,blockedAt})
 })
}

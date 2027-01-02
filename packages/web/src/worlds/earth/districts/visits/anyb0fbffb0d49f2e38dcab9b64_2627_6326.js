// OSM contributors 826243086, 826243160. Hilgard Street View March 2025.
// Arch front from March 2025 Street View. Rear bays, heights, side access and planting dimensions inferred.
import {installed,replaceDefault} from "../outline.js"
const plans=[
 [[37.8781228,-122.2640704],[37.8781018,-122.2642328],[37.8779934,-122.2642103],[37.8780144,-122.2640479]],
 [[37.8781491,-122.2638472],[37.8781339,-122.2639512],[37.8780473,-122.263931],[37.8780625,-122.2638269]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,index)=>{
  const pts=plan.map(v=>frame.position(...v)),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue
   const p=pts.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.86))
   if(p.every(Boolean)&&new Set(p).size===4)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
   h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
   h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
   h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  build(cell,h,p,!!index)
 })
}
function build(cell,h,p,small){
 const edges=p.map(([x,z],n)=>{
  const [u,v]=p[(n+1)%4],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
  return {x,z,L,n,a,b,door:n===(small?0:1)?L*.51:null,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
 })
 function blockedAt(x,z){
  return edges.some(e=>{
   const s=(x-e.x)*e.a+(z-e.z)*e.b,d=(z-e.z)*e.a-(x-e.x)*e.b
   return s>-.1&&s<e.L+.1&&Math.abs(d)<.17&&(e.door===null||Math.abs(s-e.door)>.64)
  })
 }
 function draw(B,{box,tri,ground}){
  const top=B.eave,base=B.base,wall=small?"#e0cfaa":"#eae7da",trim=small?"#466e64":"#ccc7b8"
  const roof=p.map(([x,z])=>[x,top-.24,z])
  for(const k of [1,2])tri(roof[0],roof[k],roof[k+1],"#e5e1da",true)
  for(const {L,n,a,b,door,at} of edges){
   const yaw=Math.atan2(-b,a)
   function put(s,d,y,w,r,t,c){
    const [x,z]=at(s,d)
    if(w>0&&r>0)box(x,y+r/2,z,w,r,t,yaw,c)
   }
   const grade=(s,d)=>ground(...at(s,d)),bottom=Math.min(base,grade(0,0),grade(L,0))-.45
   const panel=(l,r,y,end)=>put((l+r)/2,0,y,r-l,end-y,.21,wall)
   if(door===null)panel(0,L,bottom,top)
   else{
    const y=small?grade(door,0):base+1.85,radius=small?.93:1.09,head=y+2.18
    panel(0,door-radius,bottom,top)
    panel(door+radius,L,bottom,top)
    for(let k=0;k<28;k++){
     const dx=radius*((k+.5)/14-1),rise=Math.sqrt(radius*radius-dx*dx)*(small?1:.64)
     panel(door+dx-radius/28,door+dx+radius/28,head+rise,top)
     put(door+dx,.12,head+rise-.025,radius/14+.008,.105,.09,"#eddabd")
    }
    for(const sign of [-1,1]){
     put(door+sign*radius,-.38,y,.12,2.2,.78,wall)
     put(door+sign*(radius-.06),-.77,y,.1,2.2,.12,trim)
    }
    if(small)put(door,-.7,head+.88,2*radius,.1,.25,trim)
    if(!small){
     const iron="#34393e",landing=door-1.38
     put(door,.72,bottom,2.76,y-bottom,1.44,wall)
     const low=grade(landing-2.65,1)
     for(let k=0;k<10;k++){
      const s=landing-2.66+.28*k,t=low+(y-low)*(k+1)/10
      put(s,.86,bottom,.282,t-bottom,1.16,wall)
      put(s,.86,t,.29,.04,1.18,"#bfb3a0")
      put(s,1.43,t,.035,.88,.035,iron)
     }
     // Continuous sloping rails. Keep the landing open at the stair end.
     function railPoint(s,h,d){
      const [x,z]=at(s,d)
      return [x,h,z]
     }
     for(const offset of [.22,.81]){
      const l=landing-2.8,r=landing,h0=low+(y-low)*.05+offset,h1=y+offset
      for(const d of [1.41,1.45]){
       const a=railPoint(l,h0,d),b=railPoint(r,h1,d)
       const c=railPoint(r,h1+.052,d),e=railPoint(l,h0+.052,d)
       tri(a,b,c,iron,true)
       tri(a,c,e,iron,true)
      }
     }
     for(let k=0;k<12;k++){
      const s=(k+.5)*L/12
      for(const d of [.91,2.51]){
       const paved=s>L*.59||Math.abs(s-landing+3.2)<.68
       put(s,d,grade(s,d)-.065,L/12+.015,.088,1.61,paved?"#b4aaa0":"#657747")
      }
     }
     for(const [level,width,d] of [[y,2.76,1.43],[y+3.29,2,.45]]){
      put(door,d/2,level-.1,width,.11,d,trim)
      for(let k=0;k<=16;k++)put(door+width*(k/16-.5),d,level,.03,.81,.03,iron)
      for(const r of [.12,.72,.81])put(door,d,level+r,width,.038,.04,iron)
     }
     for(let k=-16;k<=16;k++){
      const dx=k*.09
      put(door+dx,.33,head+1.28-Math.abs(dx)*.75,.102,.14,.9,"#a65335")
     }
     for(const sign of [-1,1]){
      const s=door+sign*.56
      put(s,-.81,y,.99,2.14,.07,"#583f30")
      for(let j=0;j<4;j++)for(const dx of [-.21,.21])put(s+dx,-.756,y+.55+.37*j,.36,.31,.028,"#53636b")
      put(s,.15,y+3.42,.66,1.22,.1,"#455462")
      put(s,.22,y+4,.68,.05,.04,trim)
     }
     for(const f of [.68,.88]){
      const s=L*f,g=grade(s,.2)
      put(s,.13,g-.12,L*.18,y-g-.08,.08,"#67737a")
      for(let j=1;j<13;j++)put(s,.19,g+(y-g-.2)*j/13,L*.18,.022,.035,"#434e53")
     }
     for(const f of [.2,.8])for(let k=-12;k<=12;k++)
      put(L*f+k*.13,0,top,.135,.46-.027*Math.abs(k),.28,wall)
    }else for(let k=0;k<9;k++){
     const d=.18+k*.35
     put(door,d,grade(door,d)-.055,1.35,.08,.36,"#bcb4a5")
    }
   }
   put(L/2,0,top,L+.1,.105,.32,small?"#995b41":"#c7bfb2")
   const count=3
   for(let floor=0;floor<(small?1:2);floor++)for(let bay=0;bay<count;bay++){
    const s=L*(bay+.5)/count
    if(door!==null&&floor===0&&Math.abs(s-door)<2)continue
    if(n===1&&!small&&bay===1)continue
    const y=base+(!small&&n===1?2.23:1.32)+floor*3.04,w=!small&&n===1?2.64:small?1.85:bay===1?2.46:1.72,r=small?1.52:1.32
    put(s,.116,y,w+.16,r+.18,.08,trim)
    put(s,.166,y+.08,w,r,.026,floor?"#687881":"#475a60")
    const panes=n===1||small||bay===1?3:2
    for(let k=1;k<panes;k++)put(s-w/2+k*w/panes,.195,y+.07,.075,r,.06,trim)
    put(s,.19,y+r*.56,w,.052,.05,trim)
    put(s,.18,y-.04,w+.28,.1,.26,"#d9ceba")
   }
   if(n===0){
    for(let k=0;k<24;k++){
     const s=(k+.5)*L/24
     if(door!==null&&Math.abs(s-door)<.93)continue
     put(s,.83,grade(s,.83)-.08,L/24+.01,.11,1.36,"#657044")
     if(small){
      put(s,1.02,grade(s,1.02),L/24+.02,.55+.09*Math.sin(k*2),.62,k%3?"#46613b":"#536d42")
      put(s,1.68,grade(s,1.68),.038,1.08,.04,"#303a38")
      for(const r of [.25,.93])put(s,1.68,grade(s,1.68)+r,L/24+.01,.04,.04,"#303a38")
     }
    }
   }
   // March Street View. Planting offsets and branching inferred.
   if(!small){
    function tree(s,d,H,spread,purple=false,bare=false){
     const [x,z]=at(s,d),y=ground(x,z)
     function limb(A,B,r,R){
      const ring=(p,w,k)=>[p[0]+w*Math.cos(k),p[1],p[2]+w*Math.sin(k)]
      for(let k=0;k<5;k++){
       const t=k*1.256637,u=t+1.256637
       const l=ring(A,r,t),m=ring(A,r,u),o=ring(B,R,u),p=ring(B,R,t)
       const bark=k%2?"#604b3a":"#493e33"
       tri(l,m,o,bark,true);tri(o,p,l,bark,true)
      }
     }
     const foot=[x,y-.16,z],base=[x+.035,y+.25,z]
     limb(foot,base,H*.045,H*.023)
     const palette=purple?["#51374a","#694256","#81566a"]:["#354b2d","#526937","#788844"]
     let a=base
     for(let k=0;k<7;k++){
      const t=k*2.4+s,b=[x+.16*Math.cos(t*.3),y+H*(.23+k*.091),z+.13*Math.sin(t*.31)]
      limb(a,b,H*(.023-.0027*k),H*(.0203-.0027*k))
      const radius=spread*(.79-.06*k)
      const end=[b[0]+radius*Math.cos(t),b[1]+H*.16,b[2]+radius*Math.sin(t)]
      limb(b,end,H*.011,H*.004)
      for(let j=-1;j<=1;j++){
       const u=t+j*1.14,c=[end[0]+spread*.32*Math.cos(u),end[1]+H*(.1+.04*j),end[2]+spread*.32*Math.sin(u)]
       limb(end,c,H*.004,.008)
       if(bare){
        for(let k=-2;k<=2;k++){
         const angle=u+.62*k
         limb(c,[c[0]+.46*Math.cos(angle),c[1]+.29+.09*k,c[2]+.46*Math.sin(angle)],.012,.003)
        }
        continue
       }
       for(let f=0;f<14;f++){
        const v=f*2.4+j,q=spread*(.12+.115*(f%4)),w=spread*(bare?.065:.23)
        const X=c[0]+q*Math.cos(v),Y=c[1]+H*.045*Math.sin(v*3),Z=c[2]+q*Math.sin(v)
        const leaf=palette[(f+k)%3]
        const peak=[X,Y+w*.88,Z]
        for(let m=0;m<4;m++){
         const side=h=>[X+w*Math.cos(h),Y+w*.24*Math.sin(2*h+.7),Z+w*Math.sin(h)]
         tri(peak,side(m*1.571+v),side((m+1)*1.571+v),leaf,true)
        }
       }
      }
      a=b
     }
    }
    if(n===0){
     tree(L*.79,1.27,5.35,1.66,true)
     tree(-1.64,1.55,4.55,1.24)
     tree(-5.9,3.75,7.3,2.86,false,true)
    }
    if(n===1){
     tree(.75,2.24,3.1,.91)
     tree(L*.36,2.35,2.25,.72)
     tree(L-.52,1.02,8.8,3.24)
    }
   }
   if(!small&&n===3){
    // East driveway and the narrow walk alongside the stucco wall.
    for(let k=0;k<22;k++){
     const s=L+3.2-k*.76
     for(const [d,w] of [[.65,1.1],[4.42,2.86]]){
      put(s,d,grade(s,d)-.055,w===1.1?.77:.765,.09,w,w===1.1?"#bdb4a9":"#a89e94")
     }
     if(k>4&&k<18){
      put(s,1.96,grade(s,1.96)-.06,.78,.09,1.42,"#697d43")
      if(k%4!==0)for(let j=0;j<4;j++){
       const t=s+.22*Math.sin(j*4+k),d=2.4+.21*Math.cos(j*3+k)
       put(t,d,grade(t,d),.38,.32+.11*Math.sin(k+j),.34,j%2?"#617a3c":"#425b30")
      }
     }
    }
   }
   if(n===2)for(const f of [.29,.62])put(L*f,-2,top-.24,.35,.48,.35,"#aaa8a1")
  }
 }
 replaceDefault(cell,h,{id:small?"hilgard826243160":"arch826243086",height:small?4.26:8.24,draw,blockedAt})
}

// Le Conte south court. Esri World Imagery and March 2025 Google Street View
// 6_dw-2IbRZO4dJpowQxU8w, facing 150 degrees. Heights, pitch, rear and side
// openings, steps and vegetation dimensions are estimates.
import {installed,replaceDefault} from '../outline.js'

const plans=[
 [[3418,3594],[3426,3635],[3418,3637],[3416,3627],[3408,3628],[3409,3638],[3401,3640],[3395,3597]],
 [[3426,3592],[3453,3588],[3459,3623],[3432,3627]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((ring,k)=>{
  const p=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===p.length&&p.every(([x,z])=>r.some(([a,b])=>Math.hypot(x-a,z-b)<.52)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const id=k?'leConteEastArch42622':'leConteWhiteCourt42622',height=k?8.95:9.75
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   const front=n===(k?0:7),back=n===(k?2:3)
   const point=(s,d)=>[x+a*s+b*d,z+b*s-a*d]
   return {x,z,L,a,b,point,front,back,door:front?2.48:back?1.26:0}
  })
  function blockedAt(x,z){
   return edges.some(e=>{
    const s=(x-e.x)*e.a+(z-e.z)*e.b,d=(x-e.x)*e.b-(z-e.z)*e.a
    return s>-.09&&s<e.L+.09&&Math.abs(d)<.16&&(!e.door||Math.abs(s-e.L/2)>e.door/2-.08)
   })
  }
  function draw(B,{box,tri,ground,T}){
   const base=B.base,roof=B.eave-(k?1.25:1.95),wall=k?'#91a6a4':'#edece2',trim=k?'#684842':'#f6f3e8',red=k?'#503a36':'#873f31',slate=k?'#59605e':'#a5a9ae'
   for(const e of edges){
    const {a,b,L,point,front,door}=e,m=L/2
    function put(s,d,y,w,H,t,c){
     if(Math.min(w,H,t)<=0)return
     const [x,z]=point(s,d)
     box(x,y+H/2,z,w,H,t,Math.atan2(-b,a),c)
    }
    const low=Math.min(base,ground(...point(0,0)),ground(...point(L,0)))-.32
    const landing=base+(front ? .87:.08),lintel=landing+2.54
    if(door){
     for(const side of [-1,1]){
      put(m+side*(L+door)/4,0,low,m-door/2,lintel-low,.21,wall)
      put(m+side*door/2,-.41,landing,.12,2.54,.91,red)
      put(m+side*(door/2-.24),-.76,landing,.4,2.48,.08,'#3e4544')
      for(let q=1;q<6;q++)put(m+side*(door/2-.24),-.7,landing+q*.41,.45,.04,.07,red)
      put(m+side*(door/2-.49),-.7,landing,.1,2.5,.14,red)
     }
     put(m,0,lintel,L,roof-lintel,.22,wall)
     put(m,-.38,lintel-.06,door,.12,1.02,red)
     put(m,-.35,low,door,landing-low,1.05,'#a59682')
    }else put(m,0,low,L,roof-low,.2,wall)
    put(m,0,roof-.17,L+.27,.19,.48,slate)
    const count=front?3:Math.max(1,Math.floor(L/3.1))
    for(let floor=0;floor<2;floor++)for(let q=0;q<count;q++){
     const s=L*(q+.5)/count
     if(!floor&&door&&Math.abs(s-m)<door/2+.8)continue
     const w=front?(q===1?(k?1.96:1.04):k?2.67:2.08):Math.min(1.28,L/count*.5)
     const y=base+1.44+floor*3.17,H=front?1.89:1.55
     put(s,.118,y-.08,w+.16,H+.16,.09,trim)
     put(s,.176,y,w,H,.045,(q+floor)%2?'#42565a':'#394753')
     const cols=front&&!k?(q===1?3:6):2,rows=front&&!k?5:2
     for(let t=1;t<cols;t++)put(s+w*(t/cols-.5),.21,y,t===cols/2 ? .07:.029,H,.05,trim)
     for(let t=1;t<rows;t++)put(s,.21,y+H*t/rows,w,.035,.05,trim)
     put(s,.19,y-.11,w+.24,.105,.28,trim)
     if(k&&front&&!floor)arch(s,w,y+H,.45,'#736768')
    }
    function arch(s,w,y,rise,color){
     for(let t=-8;t<=8;t++)put(s+t*w/17,.16,y,w/17+.01,.06+rise*Math.sqrt(1-(t/8.5)**2),.15,color)
    }
    if(!front)continue
    if(k)arch(m,door,lintel-.08,.55,red)
    const apron=k?1.02:1.52
    const grade=(s,d)=>ground(...point(s,d))
    put(m,apron/2,low,3,landing-low,apron,red)
    for(let t=0;t<6;t++){
     const d=apron+.15+t*.3,Y=landing+(grade(m,apron+1.8)-landing)*(t+1)/6
     put(m,d,Y-.22,2.69,.24,.32,k?'#958c80':'#a45642')
     for(const side of [-1,1]){
      put(m+side*1.32,d,Y,.05,.83,.05,red)
      put(m+side*1.32,d,Y+.81,.06,.055,.33,red)
     }
    }
    for(const side of [-1,1])put(m+side*1.51,apron-.12,landing,.15,3.18,.15,red)
    put(m,apron/2,landing+3.04,3.53,.23,apron+.42,red)
    if(!k){
     for(let t=-10;t<=10;t++)put(m+t*.16,apron+.1,landing+3.26,.035,.82,.035,trim)
     put(m,apron+.1,landing+4.04,3.34,.06,.08,trim)
    }
    for(let t=0;t<6;t++){
     const d=apron+2.08+t*.51
     put(m,d,grade(m,d)-.06,2.32,.09,.52,'#c5b9a6')
    }
    function leaf(s,d,y,w,h,c){
     const v=(i,j,l)=>{const [x,z]=point(s+i*w,d+j*w);return [x,y+h*l,z]}
     const r=[v(-.5,0,0),v(0,.46,.07),v(.5,0,0),v(0,-.46,-.04)]
     for(let i=0;i<4;i++){
      tri(r[i],r[(i+1)%4],v(.08,.04,.53),c,true)
      tri(r[(i+1)%4],r[i],v(0,0,-.4),c,true)
     }
    }
    for(const side of [-1,1]){
     const s=m+side*(m+1.8)/2
     put(s,1.46,grade(s,1.46)-.06,m-1.9,.1,2.65,k?'#6d7845':'#645440')
     for(let i=0;i<26;i++){
      const u=m+side*(1.99+(i%9)*(m-2.45)/8),d=.78+Math.floor(i/9)*.54
      leaf(u,d,grade(u,d)+(k ? .32:.49),.91+.13*Math.sin(i),k ? .65:1.02,['#506633','#63793e','#425d34'][i%3])
     }
    }
    if(!k)for(let i=0;i<11;i++)leaf(L-.38,2+i*.36,grade(L-.38,2+i*.36)+.42,.85,.97,'#526c35')
    // Street trees with staggered limbs. Keep the central steps and side walk open.
    for(const s of k?[m+2.7]:[1.02,L-1]){
     const d=6.1,y=grade(s,d),scale=k ? .73:1
     function stem(A,C,r,t){
      const at=([u,v,h],i,w)=>{const [x,z]=point(u+w*Math.cos(i*Math.PI/3),v+w*Math.sin(i*Math.PI/3));return [x,y+h*scale,z]}
      for(let i=0;i<6;i++){
       tri(at(A,i,r),at(A,i+1,r),at(C,i,t),'#655948',true)
       tri(at(C,i,t),at(A,i+1,r),at(C,i+1,t),'#756954',true)
      }
     }
     const lean=k?-.18:.45
     let prior=[s,d,-.2]
     for(let i=0;i<9;i++){
      const h=1.4+.72*i,node=[s+lean*Math.sin(h*.7),d+.18*Math.sin(h),h]
      stem(prior,node,i?(.26-.023*i)*scale:.38*scale,(.237-.023*i)*scale)
      prior=node
      if(!i)continue
      const a=i*2.4,R=2.95-i*.18,U=Math.cos(a)*R,V=Math.sin(a)*R
      const fork=[node[0]+U*.63,node[1]+V*.63,h+1.25]
      stem(node,fork,.125*scale,.064*scale)
      for(const side of [-1,1]){
       const tip=[fork[0]+.36*U+side*.39*V,fork[1]+.36*V-side*.39*U,h+2.1]
       stem(fork,tip,.067*scale,.014)
       for(let j=0;j<(k?3:10);j++)leaf(tip[0]+Math.sin(j*4)*.79,tip[1]+Math.cos(j*4)*.82,y+(tip[2]+.68*Math.sin(j))*scale,k ? .54:1.2,.84,['#536c3f','#70874e','#405932'][j%3])
      }
     }
    }
   }
   // Hipped main roof, with separate returns around the west building's rear cutout.
   function hip(r,peak){
    const pt=i=>[p[i][0],roof,p[i][1]], [a,b,c,d]=r.map(pt)
    const mid=(u,v)=>[(u[0]+v[0])/2,roof+peak,(u[2]+v[2])/2]
    const ridge=(u,v)=>u.map((x,i)=>.71*x+.29*v[i])
    const u=mid(a,b),v=mid(c,d),f=ridge(u,v),g=ridge(v,u)
    for(const face of [[a,b,f],[b,c,g],[b,g,f],[c,d,g],[d,a,f],[d,f,g]])tri(...face,slate,true)
   }
   if(k)hip([0,1,2,3],1.25)
   else{
    for(const ix of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))
     tri(...ix.map(i=>[p[i][0],roof,p[i][1]]),slate,true)
    const hipped=(a,b,c,d,rise)=>{
     const ids=[a,b,c,d].map(q=>typeof q==='number'?q:p.push(q)-1)
     hip(ids,rise)
     p.length=ring.length
    }
    const interp=(i,j,t)=>p[i].map((v,n)=>v+(p[j][n]-v)*t)
    const right=interp(0,1,.76),left=interp(7,6,.74)
    hipped(7,0,right,left,1.95)
    hipped(3,right,1,2,.72)
    hipped(left,4,5,6,.72)
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}

// OpenFreeMap 20261227. March 2025 Virginia Street panoramas at
// 37.87774,-122.26131 and 37.87769,-122.26149; Airbus overhead 37.87749,-122.26126.
// Inferred heights, obscured west entrance, side/rear openings and planting depths.
import {installed,replaceDefault} from '../outline.js'
const lots=[
 [[3082,3447],[3107,3442],[3115,3489],[3103,3491],[3103,3495],[3093,3497],[3092,3492],[3090,3492]],
 [[3053,3452],[3077,3448],[3085,3495],[3088,3495],[3091,3513],[3072,3515],[3072,3516],[3059,3518],[3056,3501],[3061,3500]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 lots.forEach((lot,west)=>{
  const pts=lot.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===pts.length&&pts.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.44)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=pts.map(([x,z],n)=>{
   const [X,Z]=pts[(n+1)%pts.length],L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   return {x,z,L,a,b,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  const f=edges[0],m=f.L/2,entry=west?edges[9]:f,door=west?entry.L*.6:m,height=west?10.65:8.55
  function blockedAt(x,z){
   return edges.some(e=>{
    const s=(x-e.x)*e.a+(z-e.z)*e.b
    return s>=-.06&&s<=e.L+.06&&Math.abs((x-e.x)*e.b-(z-e.z)*e.a)<.15&&(e!==entry||Math.abs(s-door)>1.04)
   })
  }
  function draw(b,{box,tri,ground}){
   const y=b.base,H=b.eave-y,wall=west?'#988573':'#d9c6aa',white='#f4efdf',tile='#92533d',dark='#473a33'
   function part(e,s,d,t,w,h,l,c,angle=0){
    const [x,z]=e.at(s,d)
    if(w>0&&h>0)box(x,y+t+h/2,z,w,h,l,Math.atan2(-e.b,e.a)+angle,c)
   }
   const face=(...args)=>part(f,...args)
   function pane(e,s,t,w,h,count,d=.13,angle=0){
    const p=(u,v,bottom,width,ht,dep,c)=>part(e,s+u*Math.cos(angle)-v*Math.sin(angle),d+u*Math.sin(angle)+v*Math.cos(angle),bottom,width,ht,dep,c,angle)
    p(0,0,t-.08,w+.16,h+.16,.09,west?white:'#916d4d')
    p(0,.056,t,w,h,.04,'#354651')
    for(let k=0;k<count;k++){
     const u=w*((k+.5)/count-.5)
     p(u,.084,t+.055,w/count-.065,h-.11,.026,k%2?'#536471':'#647784')
     if(k)p(u-w/count/2,.11,t,.048,h,.045,white)
    }
    if(count===1)p(0,.11,t+h*.55,w,.045,.05,white)
    p(0,.08,t-.11,w+.22,.095,.22,west?white:'#825f42')
   }
   edges.forEach(e=>{
    const L=e.L,base=Math.min(-.25,ground(...e.at(0,0))-y-.18,ground(...e.at(L,0))-y-.18)
    if(e===entry){
     part(e,(door-1.05)/2,0,base,door-1.05,H-base,.22,wall)
     part(e,(L+door+1.05)/2,0,base,L-door-1.05,H-base,.22,wall)
     const step=west?.18:1.58
     part(e,door,0,step+2.35,2.1,H-step-2.35,.22,wall)
     for(const sign of [-1,1]){
      part(e,door+sign*1.08,-.34,base,.15,step+2.35-base,.87,wall)
      part(e,door+sign*.8,-.62,step,.45,2.3,.09,'#763e26')
      part(e,door+sign*.62,-.54,step+.88,.05,.31,.05,'#c7a057')
     }
     part(e,door,-.36,step+2.28,2.12,.1,.88,dark)
     part(e,door,-.29,step-.1,2.12,.1,.85,'#958a79')
     for(let k=0;k<10;k++){
      const d=.16+.29*k,top=step*(1-k/10)
      part(e,door,d,base,2,top-base,.30,'#8d887e')
      if(!west)for(const sign of [-1,1])part(e,door+sign*1.09,d,base,.18,top+.54-base,.3,wall)
     }
    }else part(e,L/2,0,base,L+.03,H-base,.22,wall)
    part(e,L/2,0,H-.05,L+.12,.1,.32,'#ece2cf')
    if(e===f||L<2.5)return
    const count=Math.max(1,Math.floor(L/3.65))
    for(let n=0;n<count;n++){
     const s=L*(n+.5)/count
     for(let k=0;k<(west?3:2);k++)if(k||e!==entry||Math.abs(s-door)>2)pane(e,s,(west?1.13:2.18)+k*3.05,1.22,1.48,2)
    }
   })
   // Two convex roof sections follow the footprint returns.
   const roof=pts.map(([x,z])=>[x,y+H-.26,z])
   for(const poly of west?[[0,1,2,9],[9,2,3,4,5,6,7,8]]:[[0,1,2,3,6,7],[6,3,4,5]])
    for(let n=1;n<poly.length-1;n++)tri(roof[poly[0]],roof[poly[n]],roof[poly[n+1]],'#e6e1d6',true)
   face(m,-10,H-.25,2.45,.57,3.5,'#d2cabb')
   for(let n=0;n<3;n++)face(m,-9+n*-1,H+.32,1,.06,.73,'#70757a')
   for(const sign of [-1,1]){
    const s=m+sign*m*.67
    if(west){
     pane(f,s,1.12,2.32,1.55,3)
     face(s,.39,3.54,1.27,6.99,.85,wall)
     for(const side of [-1,1])face(s+side*.91,.43,3.54,.98,6.99,.17,wall,-side*.82)
     for(let k=0;k<2;k++){
      pane(f,s,4.18+3.08*k,1.06,1.57,1,.84)
      for(const side of [-1,1])pane(f,s+side*.98,4.18+3.08*k,.61,1.57,1,.51,-side*.82)
     }
     for(let k=0;k<3;k++)pane(f,m+sign*1.08,1.12+k*3.08,.86,1.46,1)
     face(s,.42,H-.12,2.4,.18,1.05,tile)
    }else{
     for(let k=0;k<2;k++)pane(f,m+sign*m*.59,2.2+k*3.1,2.16,1.53,4)
     face(m+sign*(m-.53),0,H,1.06,.19,.24,wall)
    }
   }
   if(west){
    for(let i=0;i<f.L/.21;i++)face(.21*i,.13,H-.14,.17,.17,.43,i%3?tile:'#b47454')
   }else{
    face(m,0,H,4.1,.21,.24,wall);face(m,0,H+.21,2.3,.12,.24,wall)
    face(m,.35,3.9,3,.36,1.12,wall)
    const point=(s,t,d)=>{const [x,z]=f.at(m+s,d);return [x,y+t,z]}
    tri(point(-1.56,4.24,.94),point(1.56,4.24,.94),point(0,5.13,.94),wall,true)
    for(const sign of [-1,1])for(let k=0;k<16;k++)face(m+sign*k*.105,.51,5.1-k*.058,.14,.13,1.21,tile)
   }
   function yard(s,d,w,l,h,c){
    part(f,s,d,ground(...f.at(s,d))-y-.04,w,h,l,c)
   }
   const depth=west?3.2:4.1
   for(const sign of [-1,1]){
    const w=m-1.42,s=m+sign*(1.37+w/2)
    yard(s,depth/2,w,depth,.075,'#634c3c')
    yard(s,depth-.37,w,.69,.62,'#53652f')
    for(let i=0;i<7;i++){
     const p=s+(i-3)*w/7
     yard(p,1.42,.64,1.35,.86+.19*Math.sin(i*2),'#603039')
     yard(p,1.37,.48,1.09,1.06+.14*Math.cos(i),'#823e47')
     yard(p,2.45,.56,.57,.44+.08*Math.cos(i),'#415733')
    }
   }
   yard(m,depth/2,2.46,depth,.063,'#b0a99a')
   if(west)for(let i=0;i<10;i++)part(entry,door+(i-5)*1.5,1.26,ground(...entry.at(door+(i-5)*1.5,1.26))-y-.06,1.49,.08,2.2,'#aaa395')
  }
  replaceDefault(cell,h,{id:'bend4264G3-'+(west?'2466':'2472'),height,draw,blockedAt})
 })
}

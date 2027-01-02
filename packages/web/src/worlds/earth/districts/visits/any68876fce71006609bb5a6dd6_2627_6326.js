// Cedar east of Spruce. OSM ways, Esri imagery 20/168163–4/404912,
// Street View March 2025 wskkjZZX0CIlRUd26GjF_g and wqIOX-4bjjuheaXAqFaQOg.
// Inferred heights, obscured east entry, rear openings, grade and planting depths.
import {installed,replaceDefault} from '../outline.js'

const sites=[
 [826280127,[[2291,3079],[2269,3081],[2272,3109],[2285,3108],[2286,3120],[2319,3115],[2315,3092],[2292,3096]],4,
  [[0,1,7],[1,2,3],[1,3,7],[3,4,5],[3,5,7],[7,5,6]]],
 [826280125,[[2324,3083],[2327,3113],[2352,3110],[2349,3080]],1,[[0,1,2],[0,2,3]]]
]

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 sites.forEach(([id,ring,front,faces],east)=>{
  const target=ring.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length!==1||r.length!==ring.length)continue
   const p=target.map(([x,z])=>r.find(([u,v])=>Math.hypot(x-u,z-v)<.85))
   if(!p.includes(undefined)&&new Set(p).size===r.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
     h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
     h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
     h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],w=Math.hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w
   return {w,yaw:Math.atan2(-b,a),at:(s,d)=>[x+s*a-d*b,z+s*b+d*a],
    local:(u,v)=>[(u-x)*a+(v-z)*b,(v-z)*a-(u-x)*b]}
  })
  const F=edges[front],W=F.w,D=W*(east?.72:.62),H=east?7.45:7.15
  const tree=W*(east?.37:.88),reach=east?2.35:3.35
  function blockedAt(x,z){
   const [s,d]=F.local(x,z)
   if(Math.hypot(s-tree,d-reach)<(east?.31:.15))return true
   if(!east&&Math.abs(d-2.7)<.13&&s>.12&&s<W-.12&&Math.abs(s-D)>1.12)return true
   return edges.some(({local,w},n)=>{
    const [t,r]=local(x,z)
    return t>-.08&&t<w+.08&&Math.abs(r)<.14&&(n!==front||Math.abs(t-D)>.87)
   })
  }
  function draw(build,{box,tri,ground,glassSheet}){
   const Y=build.base,wall=east?'#e5e5dc':'#c8d692',trim=east?'#a5afae':'#f1edcf'
   const roof=east?'#efede5':'#8b897d'
   const point=(s,y,d)=>{const [x,z]=F.at(s,d);return [x,Y+y,z]}
   const grade=(s,d)=>ground(...F.at(s,d))-Y
   function slab(e,s,y,d,w,t,l,c){
    if(w<=0||t<=0)return
    const [x,z]=e.at(s,d)
    box(x,Y+y,z,w,t,l,e.yaw,c)
   }
   const block=(...args)=>slab(F,...args)
   for(const face of faces){
    const [a,b,c]=face.map(k=>[p[k][0],Y+H-.22,p[k][1]])
    tri(a,b,c,roof,true)
    // Inward ceiling and floor faces keep both levels hollow.
    const level=(y,c,down=false)=>{
     const [u,v,w]=face.map(k=>[p[k][0],Y+y,p[k][1]])
     if(down)tri(u,w,v,c);else tri(u,v,w,c)
    }
    level(H-.23,'#908c81',true)
    level(east?.25:.75,'#967c60')
    level(east?3.18:3.67,'#8a857b',true)
    level(east?3.31:3.8,'#a18b71')
   }
   edges.forEach((e,n)=>{
    const w=e.w,f=n===front,low=Math.min(0,ground(...e.at(0,0))-Y,ground(...e.at(w,0))-Y)-.25
    const strip=(l,r,b,t,c=wall)=>slab(e,(l+r)/2,(t+b)/2,0,r-l,t-b,.2,c)
    const sill=east?.25:.75
    const openings=[]
    const endpoint=(s,y,d=-.025)=>{const [x,z]=e.at(s,d);return [x,Y+y,z]}
    if(f){
     openings.push([D-.91,D+.91,low,sill+2.36])
     for(const k of [-1,1]){
      block(D+k*.89,sill+1.17,-.19,.12,2.34,.58,trim)
      // Open leaves stand along the recess, outside the clear passage.
      const x=D+k*.91
      block(x,sill+.47,-.77,.09,.94,.74,'#514738')
      block(x,sill+2.06,-.77,.09,.28,.74,'#514738')
      for(const d of [-1.085,-.455])block(x,sill+1.43,d,.09,.98,.11,'#514738')
      glassSheet(endpoint(x,sill+.94,-1.03),endpoint(x,sill+.94,-.51),.98)
     }
     block(D,sill+2.34,-.2,1.86,.12,.62,trim)
    }
    slab(e,w/2,H,.01,w+.1,.11,east?.51:.29,trim)
    slab(e,w/2,H-.14,-.09,w,.27,.18,wall)
    function window(s,y,width,height,count){
     const l=s-width/2,r=s+width/2,b=y-height/2,t=y+height/2
     openings.push([l,r,b,t])
     glassSheet(endpoint(l,b),endpoint(r,b),height)
     for(const j of [l,r])slab(e,j,y,.025,.083,height+.12,.21,trim)
     for(const j of [b,t])slab(e,s,j,.025,width,.08,.21,trim)
     for(let k=1;k<count;k++)slab(e,l+k*width/count,y,0,.055,height,.085,trim)
     if(!f)slab(e,s,y+.17,0,width,.033,.08,trim)
     slab(e,s,t+.12,.18,width+.39,.105,.35,trim)
     slab(e,s,b-.09,.16,width+.22,.09,.26,trim)
    }
    for(const y of [sill+1.52,sill+4.47]){
     if(f&&!east){
      window(.14*w,y,1.28,.85,2);window(.37*w,y,2.56,1.36,3);window(.84*w,y,2.45,1.36,3)
     }else{
      const count=Math.floor(w/3.1)
      for(let k=0;k<count;k++){
       const s=(k+.5)*w/count
       if(!f||y>4||Math.abs(s-D)>1.94)window(s,y,1.8,1.37,2)
      }
     }
    }
    if(f&&!east)window(D,5,1.74,1.85,2)
    // Subtract the same openings from the wall thickness and the siding.
    const cuts=[...new Set([low,H,...openings.flatMap(o=>o.slice(2))])].sort((a,b)=>a-b)
    for(let i=1;i<cuts.length;i++){
     const b=cuts[i-1],t=cuts[i]
     function fill(l,r){
      if(r<=l)return
      strip(l,r,b,t)
      if(east)for(let j=1;j<31;j++){
       const y=j*.24
       if(y>=b&&y<t)slab(e,(l+r)/2,y,.103,r-l,.012,.009,'#c9ccc6')
      }
     }
     let cursor=0
     for(const [l,r] of openings.filter(o=>o[2]<t&&o[3]>b).sort((a,b)=>a[0]-b[0])){
      fill(cursor,l);cursor=Math.max(cursor,r)
     }
     fill(cursor,w)
    }
    if(f&&!east){
     const arch=(k,r)=>point(D+r*Math.cos(k*Math.PI/16),5.73+r*Math.sin(k*Math.PI/16),.18)
     for(let k=0;k<16;k++){
      const a=arch(k,1.02),b=arch(k,1.11),c=arch(k+1,1.11),d=arch(k+1,1.02)
      tri(a,b,c,trim);tri(a,c,d,trim)
     }
     for(const k of [-1,1]){
      block(D+k*1.06,4.54,.16,.095,2.42,.1,trim)
      const a=point(D,3.83,.04),b=point(D,3.83,1.44),c=point(D+k*1.54,3.32,1.44),d=point(D+k*1.54,3.32,.04)
      tri(a,b,c,'#a25337',true);tri(a,c,d,'#a25337',true)
      tri(b,c,point(D,3.32,1.44),wall)
      // The March street photograph shows a projecting fired-clay verge.
      const ridge=point(D,3.91,1.48),toe=point(D+k*1.61,3.38,1.48)
      const lip=point(D+k*1.61,3.25,1.48),join=point(D,3.78,1.48)
      tri(ridge,toe,lip,'#b55032');tri(ridge,lip,join,'#b55032')
     }
     block(D,3.28,.73,3.07,.14,1.43,trim)
    }
   })
   // Follow the measured street slope to the threshold. Sweep each rail
   // between adjacent nosings so it stays connected on a steep grade.
   const steps=east?4:8,landing=east?.25:.75,run=steps*.32
   const foot=grade(D,run),level=d=>landing+(foot-landing)*d/run
   block(D,landing-.07,-.52,1.83,.14,1.07,'#b7ae96')
   for(let k=0;k<steps;k++){
    const d=.16+k*.32,top=level(k*.32),low=Math.min(top-.08,grade(D,d)-.14)
    block(D,(low+top)/2,d,1.93,top-low,.33,'#b7ae96')
   }
   if(!east)for(const side of [-1,1]){
    const s=D+side*.93,iron='#40483f'
    for(let k=0;k<steps;k++){
     const d=.16+k*.32,top=level(k*.32),rail=level(d)+.91
     block(s,(top+rail)/2,d,.045,rail-top,.045,iron)
    }
    for(const height of [.54,.91]){
     const corner=(d,k)=>point(s+((k&1)?.032:-.032),level(d)+height+((k&2)?.032:-.032),d)
     for(const [l,r] of [[0,1],[1,3],[3,2],[2,0]]){
      const A=corner(0,l),B=corner(0,r),C=corner(run,r),E=corner(run,l)
      tri(A,B,C,iron);tri(A,C,E,iron)
     }
    }
   }
   if(!east){
    for(const [l,r] of [[0,D-.91],[D+.91,W]])
     block((l+r)/2,.38,.11,r-l,.075,.08,'#bdc17e')
   }
   function spray(s,y,d,r,seed){
    for(let k=0;k<13;k++){
     const a=k*2.4+seed,u=r*Math.cos(a),v=r*Math.sin(a),h=y+r*(k/13-.38)
     const tip=point(s+u,h,d+v),base=point(s,y-.42*r,d)
     const c=['#495e33','#758343','#606e37','#93964d'][(seed+k)%4]
     for(const side of [-1,1])tri(base,point(s+u*.45+v*.47*side,h+r*.44,d+v*.45-u*.47*side),tip,c)
    }
   }
   for(let k=0;k<W-.5;k+=.55){
    const s=k+.35,d=east?1.12:2.7,y=grade(s,d)
    if(Math.abs(s-D)<1.24||east&&s>W*.42)continue
    block(s,y+.18,d,.56,.48,.36,east?'#d7d7cc':'#908c72')
    spray(s,y+.66,d,east?.52:.81,Math.floor(k*3))
    if(!east)spray(s,y+1.07,d-.35,.78,Math.floor(k*5))
   }
   const g=grade(tree,reach),P=(x,y,z)=>point(tree+x,g+y,reach+z)
   function limb(a,b,r,t){
    const ring=(p,k,w)=>[p[0]+w*Math.cos(k*Math.PI/3),p[1],p[2]+w*Math.sin(k*Math.PI/3)]
    for(let k=0;k<6;k++){
     const u=ring(a,k,r),v=ring(a,k+1,r),w=ring(b,k+1,t),q=ring(b,k,t)
     tri(u,v,w,'#62523f');tri(u,w,q,'#62523f')
    }
   }
   const R=east?.25:.12
   limb(P(0,-.19,0),P(0,.48,0),R*1.8,R)
   limb(P(0,.48,0),P(.12,3.7,0),R,R*.47)
   for(let k=0;k<9;k++){
    const u=Math.cos(k*2.4),v=Math.sin(k*2.4),y=2+k*.2
    const mid=P(u*.85,y+1,v*.7),end=P(u*1.57,y+2.25,v*1.26)
    limb(P(.08,y,0),mid,R*.55,.053);limb(mid,end,.053,.021)
    for(let m=0;m<4;m++){
     const x=u*1.95+v*(m-1.5)*.43,z=v*1.45-u*(m-1.5)*.43,h=y+2.63+.31*m
     limb(end,P(x,h,z),.022,.006)
     if(east)spray(tree+x,g+h,reach+z,1.22+.13*(k%4),m+k)
    }
   }
  }
  replaceDefault(cell,h,{id:'cedar-'+id,height:H,draw,blockedAt})
 })
}

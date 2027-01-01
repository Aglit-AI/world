// Spruce west elevations. OSM 826280101/108, Google aerial and March 2025
// Street View X2tNQP21DeA9nHoUURfIMg. Heights, rear bays, grades and planting depths inferred.
// Shared construction conventions from the neighboring Cedar visit.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [826280101,[[2277,3024],[2277,3026],[2296,3023],[2299,3038],[2277,3041],[2277,3043],[2268,3044],[2265,3026]]],
 [826280108,[[2280,3048],[2280,3050],[2290,3049],[2292,3071],[2282,3072],[2282,3074],[2270,3075],[2267,3049]]]
]
const faces=[[7,0,1],[7,1,4],[7,4,6],[6,4,5],[1,2,3],[1,3,4]]
const front=6
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 sites.forEach(([id,ring],green)=>{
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
  const F=edges[front],W=F.w,D=W*(green?.5:.145),H=green?7.45:7.15
  const tree=W*(green?.62:.78),reach=green?3.6:3.45
  function blockedAt(x,z){
   const [s,d]=F.local(x,z)
   if(Math.hypot(s-tree,d-reach)<(green?.31:.15))return true
   if(d>0&&d<(green?1.28:2.88)&&Math.abs(Math.abs(s-D)-.93)<.065)return true
   return edges.some(({local,w},n)=>{
    const [t,r]=local(x,z)
    return t>-.08&&t<w+.08&&Math.abs(r)<.14&&(n!==front||Math.abs(t-D)>.87)
   })
  }
  function draw(build,{box,tri,ground}){
   const Y=build.base,wall=green?'#a3bdb1':'#bc997d',trim=green?'#e1d4b8':'#eadbc8'
   const roof=green?'#eeeae5':'#dad9d4',glass='#405965'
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
   }
   edges.forEach((e,n)=>{
    const w=e.w,f=n===front,low=Math.min(0,ground(...e.at(0,0))-Y,ground(...e.at(w,0))-Y)-.25
    const strip=(l,r,b,t,c=wall)=>slab(e,(l+r)/2,(t+b)/2,0,r-l,t-b,.2,c)
    const sill=green?.52:1.34
    if(f){
     strip(0,D-.91,low,H);strip(D+.91,w,low,H);strip(D-.91,D+.91,sill+2.36,H)
     for(const k of [-1,1]){
      block(D+k*.89,sill+1.17,-.19,.12,2.34,.58,trim)
      block(D+k*.91,sill+1.1,-.77,.09,2.2,.74,'#514738')
      block(D+k*.91,sill+1.43,-.78,.1,.99,.52,glass)
     }
     block(D,sill+2.34,-.2,1.86,.12,.62,trim)
    }else strip(0,w,low,H)
    slab(e,w/2,H,.01,w+.1,.11,green?.51:.29,trim)
    slab(e,w/2,H-.14,-.09,w,.27,.18,wall)
    function window(s,y,width,height,count){
     const panel=(x,v,d,l,t,c)=>slab(e,x,v,d,l,t,.065,c)
     panel(s,y,.12,width+.18,height+.16,trim)
     panel(s,y,.16,width,height,glass)
     for(let k=1;k<count;k++)panel(s-width/2+k*width/count,y,.21,.065,height,trim)
     panel(s,y+.17,.2,width,.033,'#869599')
     slab(e,s,y+height/2+.12,.18,width+.39,.105,.35,trim)
     slab(e,s,y-height/2-.09,.16,width+.22,.09,.26,trim)
    }
    for(const y of [sill+1.52,sill+4.47]){
     if(!f){
      const count=Math.floor(w/3.5)
      for(let k=0;k<count;k++)window((k+.5)*w/count,y,1.62,1.32,2)
     }else if(green){
      for(const s of [.21*w,.79*w]){
       window(s,y,2.82,1.62,3)
       for(let k=-1;k<=1;k++)block(s,y+k*.34,.22,2.8,.032,.04,'#685144')
       if(y>4)block(s,y+.99,.24,3.22,.14,.48,'#894c32')
      }
     }else if(y>4){
      for(const s of [.26*w,.75*w])window(s,y,2.03,1.38,2)
     }else window(.55*w,y,3.28,1.46,3)
    }
    if(f&&green){
     window(D,5.16,1.85,1.95,2)
     for(const side of [-1,1]){
      const a=point(D,3.81,0),b=point(D,3.81,1),c=point(D+side*1.65,3.32,1),d=point(D+side*1.65,3.32,0)
      tri(a,b,c,'#a75539',true);tri(a,c,d,'#a75539',true)
      tri(b,c,point(D,3.32,1),trim,true)
      block(D+side*1.02,1.91,.17,.19,2.81,.37,trim)
     }
     block(D,3.25,.51,3.29,.14,1.02,trim)
    }else if(f){
     const tile='#483c48',spring=sill+1.54
     const arc=(a,r,d)=>point(D+r*Math.cos(a),spring+r*Math.sin(a),d)
     for(let k=0;k<15;k++){
      const a=Math.PI*k/15,b=Math.PI*(k+1)/15
      const l=arc(a,.79,.13),u=arc(b,.79,.13)
      const L=point(D+.79*Math.cos(a),sill+2.39,.13),U=point(D+.79*Math.cos(b),sill+2.39,.13)
      tri(l,u,L,wall,true);tri(u,U,L,wall,true)
      tri(l,u,arc(a,.79,-.47),trim,true);tri(u,arc(b,.79,-.47),arc(a,.79,-.47),trim,true)
      const A=arc(a+.01,1.02,.16),B=arc(b-.01,1.02,.16)
      tri(l,u,A,tile,true);tri(u,B,A,tile,true)
     }
     for(const side of [-1,1])for(let k=0;k<7;k++)block(D+side*.9,sill+.11+.22*k,.14,.23,.2,.09,tile)
    }
   })
   // Follow the measured street slope to the threshold. Sweep each rail
   // between adjacent nosings so it stays connected on a steep grade.
   const steps=green?4:9,landing=green?.52:1.34,run=steps*.32
   const foot=grade(D,run),level=d=>landing+(foot-landing)*d/run
   block(D,landing-.07,-.52,1.83,.14,1.07,'#b7ae96')
   for(let k=0;k<steps;k++){
    const d=.16+k*.32,top=level(k*.32),low=Math.min(top-.08,grade(D,d)-.14)
    block(D,(low+top)/2,d,1.93,top-low,.33,'#b7ae96')
   }
   for(const side of [-1,1]){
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
   for(let k=0;k<6;k++){
    const d=run+.16+k*.32
    block(D,grade(D,d)-.035,d,1.69,.11,.33,'#bcb6a8')
   }
   function spray(s,y,d,r,seed){
    for(let k=0;k<13;k++){
     const a=k*2.4+seed,u=r*Math.cos(a),v=r*Math.sin(a),h=y+r*(k/13-.38)
     const tip=point(s+u,h,d+v),base=point(s,y-.42*r,d)
     const c=['#495e33','#758343','#606e37','#93964d'][(seed+k)%4]
     for(const side of [-1,1])tri(base,point(s+u*.45+v*.47*side,h+r*.44,d+v*.45-u*.47*side),tip,c)
    }
   }
   // Bed depths inferred behind parked vehicles. Keep the stair approach clear.
   const turf=(s,d)=>point(s,grade(s,d)+.027,d)
   for(const [left,right] of [[.12,D-1.09],[D+1.09,W-.12]]){
    for(let s=left;s<right;s+=.57){
     const end=Math.min(s+.57,right)
     for(let d=.16;d<3.8;d+=.62){
      const a=turf(s,d),b=turf(end,d),c=turf(end,d+.62),q=turf(s,d+.62)
      const leaf=d<.9?'#69563e':green?'#526838':'#58733c'
      tri(a,b,c,leaf,true);tri(a,c,q,leaf,true)
     }
     const seed=Math.floor(s*17),depth=green?1.28:2.56
     spray((s+end)/2,grade(s,depth)+.17,depth,.32+.03*(seed%4),seed)
    }
   }
   for(let k=0;k<W-.5;k+=.55){
    const s=k+.35,d=green?2.48:1.65,y=grade(s,d)
    if(Math.abs(s-D)<1.24)continue
    block(s,y+.18,d,.56,.48,.36,green?'#d7d7cc':'#908c72')
    spray(s,y+.66,d,green?.52:.81,Math.floor(k*3))
    if(green)spray(s,y+1.07,d-.35,.78,Math.floor(k*5))
   }
   const g=grade(tree,reach),P=(x,y,z)=>point(tree+x,g+y,reach+z)
   function limb(a,b,r,t){
    const ring=(p,k,w)=>[p[0]+w*Math.cos(k*Math.PI/3),p[1],p[2]+w*Math.sin(k*Math.PI/3)]
    for(let k=0;k<6;k++){
     const u=ring(a,k,r),v=ring(a,k+1,r),w=ring(b,k+1,t),q=ring(b,k,t)
     tri(u,v,w,'#62523f');tri(u,w,q,'#62523f')
    }
   }
   const R=green?.12:.16
   limb(P(0,-.19,0),P(0,.48,0),R*1.8,R)
   limb(P(0,.48,0),P(.12,3.7,0),R,R*.47)
   for(let k=0;k<9;k++){
    const u=Math.cos(k*2.4),v=Math.sin(k*2.4),y=2+k*.2
    const mid=P(u*.85,y+1,v*.7),end=P(u*1.57,y+2.25,v*1.26)
    limb(P(.08,y,0),mid,R*.55,.053);limb(mid,end,.053,.021)
    for(let m=0;m<4;m++){
     const x=u*1.95+v*(m-1.5)*.43,z=v*1.45-u*(m-1.5)*.43,h=y+2.63+.31*m
     limb(end,P(x,h,z),.022,.006)
     if(m%2===0)spray(tree+x,g+h,reach+z,0.42+.09*(k%4),m+k)
    }
   }
  }
  replaceDefault(cell,h,{id:'spruce-west-'+id,height:H,draw,blockedAt})
 })
}


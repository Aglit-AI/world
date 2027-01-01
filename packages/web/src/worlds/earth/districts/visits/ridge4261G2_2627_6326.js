// EFTO-4310. OpenFreeMap 20261227, Google satellite and March 2025 Street View
// 2523/2527 Ridge Rd. Heights, hidden elevations, planting depths and stair runs inferred.
import {replaceDefault,installed} from '../outline.js'
const rings=[
 [[3379,3694],[3418,3687],[3432,3766],[3422,3767],[3423,3772],[3404,3775],[3403,3771],[3393,3773]],
 [[3445,3764],[3438,3760],[3430,3713],[3470,3706],[3480,3758]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((ring,e)=>{
  const pts=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===pts.length&&pts.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.48)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.planOnly||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const [X,Z]=pts[e?2:0],[U,V]=pts[e?3:1],W=Math.hypot(U-X,V-Z),a=(U-X)/W,b=(V-Z)/W
  const [R,S]=pts[e?4:2],D=(S-Z)*a-(R-X)*b,H=e?11.8:15.5
  const at=(x,d)=>[X+a*x-b*(D-d),Z+b*x+a*(D-d)]
  const L=e?W*.43:0,C=(L+W)/2,F=e?0:-2.05,K=D*.54
  // Straight wall runs include Stebbins' open southwest court.
  const walls=[[W,D,0,D],[W,0,W,D],[0,D,0,e?K:0]]
  if(e)walls.push([0,K,L,K],[L,K,L,0])
  else walls.push([0,0,W*.26,0],[W*.26,0,W*.26,F],[W*.74,F,W*.74,0],[W*.74,0,W,0])
  walls.push([e?L:W*.26,F,e?W:W*.74,F,true])
  const runs=walls.map(([x,z,u,v,entry])=>{
   const w=Math.hypot(u-x,v-z),m=(u-x)/w,n=(v-z)/w
   return {x,z,w,m,n,entry,pos:(s,t)=>at(x+m*s+n*t,z+n*s-m*t)}
  })
  function blockedAt(x,z){
   const u=(x-X)*a+(z-Z)*b,v=D+(x-X)*b-(z-Z)*a
   return runs.some(({x,z,w,m,n,entry})=>{
    const s=(u-x)*m+(v-z)*n
    return s>=0&&s<=w&&Math.abs((u-x)*n-(v-z)*m)<.15&&(!entry||Math.abs(s-w/2)>1.16)
   })
  }
  function draw(build,{box,ground,tri}){
   const B=build.base,wall=e?'#eee9da':'#ddcaa9',edge=e?'#526453':'#405360',glass='#6b8089',chalk='#f1eee1'
   const yaw=Math.atan2(-b,a)
   function slab(x,y,d,w,h,l,c,r=0){
    const [u,v]=at(x,d);box(u,B+y,v,w,h,l,yaw+r,c)
   }
   for(const {w,m,n,entry,pos} of runs){
    const angle=yaw+Math.atan2(n,m)
    function face(s,y,t,width,height,depth,c){
     const [x,z]=pos(s,t);box(x,B+y,z,width,height,depth,angle,c)
    }
    if(entry){
     for(const sign of [-1,1]){
      face(w/2+sign*(w/4+.59),1.95,0,w/2-1.18,5.5,.24,wall)
      face(w/2+sign*1.19,2,-.88,.22,4.5,1.8,wall)
      face(w/2+sign*.96,2.8,-1.74,.36,2.5,.14,'#51392e')
     }
     face(w/2,(H+4.1)/2,0,w,H-4.1,.25,wall)
     face(w/2,4.18,-.8,2.6,.25,1.85,edge)
    }else face(w/2,(H-1.6)/2,0,w,H+1.6,.22,wall)
    face(w/2,H-.12,0,w+.35,.25,.76,edge)
    face(w/2,H+.11,0,w+.18,.23,.3,e?chalk:'#995844')
    if(w<2.8)continue
    const count=entry?2:Math.max(1,Math.round(w/3.9))
    for(let f=0;f<(e?4:5);f++)for(let j=0;j<count;j++){
     if(entry&&f<2)continue
     const s=w*(j+.5)/count,y=f?3.65+(f-1)*(e?3.05:3.27):1.05
     const width=Math.min(w/count*.76,entry?2.28:3.15),ht=f?1.57:1.06
     face(s,y,.14,width+.17,ht+.15,.12,edge)
     face(s,y,.215,width,ht,.05,(j+f)%3?glass:'#899798')
     for(const k of [-.25,.25])face(s+k*width,y,.26,.065,ht,.08,e?edge:chalk)
     face(s,y+.23,.26,width,.05,.06,edge)
     face(s,y-ht/2-.07,.21,width+.3,.115,.39,chalk)
     if(!e)face(s,y+ht/2+.16,.27,width+.38,.1,.52,edge)
     if(entry&&!e){
      face(s,y-.84,.66,2.99,.23,1.36,wall)
      face(s,y-.39,1.25,2.98,.85,.19,wall)
      face(s,y+.07,1.25,3,.085,.22,edge)
      face(s,y+1.03,.77,3.14,.13,1.58,'#86928c')
      for(const k of [-1,1])face(s+1.4*k,y-.41,.7,.14,.87,1.18,wall)
     }
    }
   }
   slab(C,H-.1,D/2,W-L,.2,D,'#deded6')
   if(e)slab(L/2,H-.1,(K+D)/2,L,.2,D-K,'#dfded4')
   else slab(C,H-.1,F/2,W*.48,.2,-F,chalk)
   for(let j=0;j<(e?3:2);j++){
    const d=D*(e?.17+j*.24:.3+j*.41)
    for(let i=0;i<4;i++)slab(C+(i-1.5)*1.34,H+.21,d,1.28,.27,2.2,e?'#37465c':'#c1c3bb')
   }
   if(!e){
    for(const k of [-1,1])slab(C+k*.34,10.25,F-1.55,.052,10.6,.08,edge)
    for(let i=0;i<31;i++)slab(C,5.25+i*.334,F-1.55,.73,.045,.06,edge)
   }
   const g=(x,d)=>ground(...at(x,d))-B
   for(let j=0;j<10;j++){
    const d=F-1.65+j*.32
    slab(C,g(C,F-1.7)+j*.15,d,2.26,.18,.33,'#b4aa95')
   }
   for(const k of [-1,1]){
    const x=C+k*(e?3.1:4.4),d=F-1.25
    slab(x,g(x,d)+.012,d,e?3.9:6.23,.07,2.38,e?'#876c54':'#798348')
    for(let j=0;j<3;j++){
     const u=C+k*(1.86+j*1.09)
     for(let q=0;q<3;q++)slab(u,g(u,d)+.24+q*.21,d,1.12-.12*q,.47,1.17-.12*q,['#425525','#566928','#6d802e'][q],q*.28)
    }
   }
   function tree(x,d,h,r){
    const y=g(x,d)
    slab(x,y+h*.22,d,.23,h*.46,.24,'#635343')
    for(let j=0;j<9;j++){
     const a=j*2.4,u=Math.cos(a),v=Math.sin(a),f=h*(.59+j*.039)
     for(let k=0;k<6;k++)slab(x+u*r*.1*k,y+h*.29+k*(f-h*.29)/6,d+v*r*.1*k,.145-k*.016,h*.115,.145-k*.016,'#615140')
     for(let m=0;m<42;m++){
      const t=m*2.4,l=r*.53*Math.sqrt(m/42),s=x+u*r*.5+l*Math.cos(t),z=d+v*r*.5+l*Math.sin(t)
      const p=(dx,dy,dz)=>{const [X,Z]=at(s+dx,z+dz);return [X,B+y+f+dy+.38*Math.sin(m*13),Z]}
      const color=['#45642a','#798f39','#547a31','#879d49'][m%4]
      tri(p(-.43,0,0),p(.39,.1,.27),p(0,.56,-.34),color,true)
      tri(p(.36,0,-.36),p(-.21,.45,.38),p(-.23,-.28,.15),color,true)
     }
    }
   }
   if(e){tree(C+2,-2.24,7.85,2.9);tree(C+4.22,-1.9,6.25,1.87);tree(C-3.92,-1,4.25,1.32)}
   else tree(.87,-2,4.85,1.35)
  }
  replaceDefault(cell,h,{id:'ridge4261G2-'+ring[0].join('-'),height:H,draw,blockedAt})
 })
}

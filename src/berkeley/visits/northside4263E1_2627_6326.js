// Virginia at Euclid, OFM 20261227. Google aerial + March 2025 Street View.
// Inferred heights, apartment access, obscured bays, roof slopes and yard depths.
import {installed,replaceDefault} from '../outline.js'
const rings=[
 [[3293,3444],[3297,3465],[3265,3471],[3264,3466],[3258,3467],[3258,3472],[3227,3477],[3223,3455],[3245,3452],[3245,3455],[3272,3450],[3271,3447]],
 [[3251,3415],[3253,3428],[3251,3428],[3253,3443],[3244,3445],[3245,3449],[3235,3451],[3236,3453],[3223,3455],[3219,3430],[3232,3428],[3233,3431],[3236,3431],[3234,3418]]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((ring,house)=>{
  const pts=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===pts.length&&pts.every(([x,z])=>r.some(([u,v])=>Math.hypot(u-x,v-z)<.46)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
   ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','entry','interior','interiorMap','reconstruction','residence','heritage'].some(k=>h[k]))return
  const height=house?4.65:9.35,id=house?'virginia3251Court':'euclid3293Flats'
  const edges=pts.map(([x,z],n)=>{
   const [u,v]=pts[(n+1)%pts.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   const at=(s,d)=>[x+a*s+b*d,z+b*s-a*d]
   const entry=house?(n===11?L/2:null):(n===6||n===9?L/2:null)
   return {x,z,n,a,b,L,at,entry}
  })
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,L,a,b,entry})=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(s<-.1||s>L+.1)return false
    if(entry!=null&&Math.abs(s-entry)<.83)return false
    return Math.abs(d)<.16
   })
  }
  function draw(B,{box,tri,T,ground}){
   const y=B.base,top=B.eave,wall=house?'#eee9dc':'#946e50',trim=house?'#faf4e4':'#bc9877'
   const e=top-(house?1.48:.49),tile='#8b5140',wood='#44302a',glass='#495b62'
   const surface=(p,q,r,c)=>tri(p,q,r,c,true)
   for(const ix of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])){
    for(const level of [y+.04,e])surface(...ix.map(k=>[pts[k][0],level,pts[k][1]]),level===e?(house?tile:'#887b71'):'#af997e')
   }
   for(const {n,L,a,b,at,entry} of edges){
    const yaw=Math.atan2(-b,a)
    function slab(s,d,base,w,h,t,c){
     if(w<=.001||h<=.001)return
     const [x,z]=at(s,d)
     box(x,base+h/2,z,w,h,t,yaw,c)
    }
    function point(s,d,h){const [x,z]=at(s,d);return [x,h,z]}
    const garage=house&&n===13,front=house&&n===9
    const count=garage?2:front?1:L<2.7?0:Math.max(1,Math.round(L/(house?3.7:3.2)))
    const bays=[]
    if(entry!=null)bays.push([entry,1.66,true])
    for(let k=0;k<count;k++){
     const s=(k+.5)*L/count,w=garage?L*.416:front?2.32:Math.min(1.53,L/count*.49)
     if(entry==null||Math.abs(s-entry)>1.15+w/2)bays.push([s,w,false])
    }
    let prev=0
    const panel=(l,r,lo,hi)=>slab((l+r)/2,0,lo,r-l,hi-lo,.22,wall)
    panel(0,L,y-1.8,y)
    for(const [s,w,door] of bays.sort((a,b)=>a[0]-b[0])){
     const l=s-w/2,r=s+w/2
     panel(prev,l,y,e);prev=r
     const floors=house?1:3,story=(e-y)/floors
     for(let m=0;m<floors;m++){
      const base=y+story*m
      if(door&&!m){
       panel(l,r,y+2.33,base+story)
       for(const side of [-1,1])slab(s+side*.87,-.42,y,.1,2.34,1.03,trim)
       slab(s,-.45,y+2.3,w,.12,1.1,wood)
       slab(s,.43,y+2.42,w+.34,.17,1.12,tile)
       slab(s,.45,y-.03,w+.12,.09,1.4,'#b28b71')
      }else if(garage){
       panel(l,r,y+2.48,e)
       slab(s,-.1,y,w,2.5,.1,wood)
       for(let k=1;k<12;k++)slab(l+w*k/12,-.038,y,.024,2.45,.025,'#513933')
      }else{
       const lo=base+.86,hi=base+story-.58
       panel(l,r,base,lo);panel(l,r,hi,base+story)
       slab(s,-.035,lo,w,hi-lo,.055,glass)
       for(const pos of [l,s,r])slab(pos,.055,lo,.065,hi-lo,.1,trim)
       for(const level of [lo,hi-.07,lo+.57])slab(s,.074,level,w+.1,.07,.14,trim)
       slab(s,.11,lo-.09,w+.19,.1,.28,house?wood:trim)
      }
     }
    }
    panel(prev,L,y,e)
    if(!house){
     slab(L/2,0,e,L+.12,top-e,.24,wall)
     slab(L/2,0,top-.06,L+.18,.09,.32,'#70523d')
     if(n===1||n===5)slab(L/2,-4,e,2.4,.57,1.6,'#a69a8d')
    }
    if(garage||front){
     const depth=garage?6.12:11.7
     const p=(s,t,h)=>point(s,-t,h)
     const A=p(-.2,-.23,e),D=p(L+.2,-.23,e),C=p(L+.2,depth,e),F=p(-.2,depth,e)
     const U=garage?p(0,depth/2,top):p(L/2,0,top),V=garage?p(L,depth/2,top):p(L/2,depth,top)
     const [P,Q,R,S]=garage?[A,D,C,F]:[D,C,F,A]
     surface(P,Q,U,tile);surface(Q,V,U,tile);surface(R,S,V,'#764737');surface(S,U,V,'#764737')
     surface(S,P,U,wall);surface(Q,R,V,wall)
     slab(L/2,.22,e-.1,L+.37,.14,.19,wood)
     if(garage)for(let k=0;k<33;k++){
      const s=k*L/32
      for(let m=0;m<9;m++)slab(s,.2-m*.36,e+.156*m,.103,.105,.38,(m+k)%3?'#a06248':'#bb7953')
     }
     const paving='#bfb5a2',len=garage?4.45:9.85
     for(let m=0;m<6;m++){
      const d=(m+.5)*len/6,g=ground(...at(L/2,d))
      slab(L/2,d,g-.035,L-.15,.073,len/6+.03,garage?paving:'#77804d')
      if(front)slab(L-.39,d,ground(...at(L-.39,d))-.03,1,.075,len/6+.04,paving)
     }
     function bush(s,d,r,H){
      const g=ground(...at(s,d))
      for(let k=0;k<9;k++){
       const q=t=>point(s+r*Math.sin(t*.698),d+r*Math.cos(t*.698),g+H*.41)
       surface(q(k),q(k+1),point(s,d,g+H),k%2?'#536637':'#657942')
       surface(q(k+1),q(k),point(s,d,g),'#39492b')
      }
     }
     if(front){
      for(let k=0;k<8;k++)bush(.34+k*.57,.59,.39,.45+.1*Math.sin(k))
      const s=2.9,d=7.9,g=ground(...at(s,d))
      slab(s,d,g,.16,3.55,.16,'#796751')
      for(let k=0;k<12;k++){
       const a=k*2.4,dx=Math.cos(a),dz=Math.sin(a),base=g+1.75+.14*k
       for(const side of [-1,1])surface(point(s-.077,d,base),point(s+.077,d,base),point(s+dx*1.25,d+dz*1.25+side*.04,base+1.72),'#796957')
      }
     }else{
      for(let k=0;k<8;k++)bush(L+.62,k*.48,.51,.76)
      slab(L+1.7,0,y,3.4,1.4,.21,wall)
      for(let k=0;k<7;k++)bush(L+1+k*.5,-1,.82,2.5+.3*Math.cos(k))
     }
    }
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}

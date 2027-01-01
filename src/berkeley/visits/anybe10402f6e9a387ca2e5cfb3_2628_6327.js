// Benvenue Avenue. OSM ways (OpenStreetMap contributors), Esri aerial and Street View.
// Rear sash rhythm, heights, northern entry and garden depths inferred. Retain map trees.
import {installed,replaceDefault} from '../outline.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'

export function apply(data,frame,key,i,j){
 if(i!==2628||j!==6327)return
 for(const south of [true,false]){
  const id=south?473222267:473222269
  const lat=south?37.862776:37.862899,lon=south?-122.255201:-122.255233
  const cx=((180+lon)*16384/360-frame.ox)*frame.span
  const cz=((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192-frame.oz)*frame.span
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const r=h.rim[0],xs=r.map(v=>v[0]),zs=r.map(v=>v[1])
   const x=Math.max(...xs),z=Math.min(...zs),w=Math.max(...zs)-z,l=x-Math.min(...xs)
   if(Math.hypot(x-l/2-cx,z+w/2-cz)<1.65&&Math.abs(w-(south?13:9))<2&&Math.abs(l-(south?19:16))<2.4)
    hits.push({cell,h,r,x,z,w,l})
  }
  if(hits.length!==1)continue
  const [{cell,h,r,x,z,w,l}]=hits
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'protected part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue
  const edges=r.map(([a,b],n)=>{
   const [c,d]=r[(n+1)%r.length],L=Math.hypot(c-a,d-b)
   return {a,b,L,u:(c-a)/L,v:(d-b)/L}
  }).filter(e=>e.L>.01)
  const sense=edges.reduce((s,e)=>s+(e.a*e.v-e.b*e.u)*e.L,0)>0?1:-1
  for(const e of edges)if(sense<0){e.a+=e.u*e.L;e.b+=e.v*e.L;e.u*=-1;e.v*=-1}
  const front=edges.filter(e=>e.v>.92&&e.a>x-2&&e.L>3).sort((a,b)=>b.L-a.L)[0]
  if(!front)continue
  const door=front.L*(south?.21:.78),half=.77
  function blockedAt(X,Z){
   if(!south&&Math.abs(X-x-4.4)<.12&&Z>z&&Z<z+w*.57)return true
   return edges.some(e=>{
    const a=X-e.a,b=Z-e.b,t=a*e.u+b*e.v
    return t>=-.08&&t<=e.L+.08&&Math.abs(a*e.v-b*e.u)<.14&&(e!==front||Math.abs(t-door)>half)
   })
  }
  function draw(b,kit){
   const {ground,tri,box,glassSheet,T}=kit,top=b.eave
   const wall=south?'#c6c7c1':'#705444',trim=south?'#344b43':'#493226',roof=south?'#88715d':'#5e5750'
   const peak=top+(south?3.25:2.2),mid=z+w/2
   const ridge=X=>[X,peak,mid]
   // Two pitched planes with closed gables over the stepped side walls.
   for(const side of [-1,1]){
    const Z=mid+side*(w/2+.28),A=x+.32,B=x-l-.32
    const a=[A,top,Z],c=[B,top,Z]
    const face=(a,b,c,t)=>side>0?tri(a,b,c,t):tri(c,b,a,t)
    face(a,ridge(A),ridge(B),roof);face(a,ridge(B),c,roof)
    for(const X of [x-.88,x-l+.65]){
     const p=[X,top,Z],q=[X,top,mid]
     face(p,q,ridge(X),wall);face(q,p,ridge(X),wall)
    }
   }
   // Clip floor and ceiling to the surveyed perimeter, including the bay.
   const faces=T.ShapeUtils.triangulateShape(r.map(([X,Z])=>new T.Vector2(X,Z)),[])
   const floor=ground(front.a+front.u*door,front.b+front.v*door)+(south?1.02:.34)
   for(const y of [floor,...(south?[b.base+3.76,b.base+6.69]:[]),top]){
    for(const indices of faces){
     const [A,B,C]=indices.map(i=>[r[i][0],y,r[i][1]])
     tri(A,C,B,'#94745a')
     tri(B,C,A,'#e1d7c8')
    }
   }
   for(const e of edges){
    const {a,b:B,u,v,L}=e,{band,p}=surface(a,B,u,v,kit)
    const grade=t=>ground(a+u*t,B+v*t),low=Math.min(b.base,grade(0),grade(L))-.42
    const entry=e===front,sill=(entry?grade(door):0)+(south?1.02:.34)
    const panel=(s,f,y,end)=>{
     if(f<=s||end<=y)return
     band((s+f)/2,(y+end)/2,-.09,f-s,end-y,.18,wall)
     for(let Y=end-.23;Y>y;Y-=south?.31:.22)band((s+f)/2,Y,.008,f-s,.022,.022,south?'#aaaead':'#513c32')
    }
    if(entry){
     for(const k of [-1,1]){
      band(door+k*.81,sill+1.18,-.14,.13,2.4,.54,trim)
      band(door+k*1.12,sill+1.27,1.22,.16,2.54,.16,trim)
      band(door+k*1.12,sill+.39,1.22,.34,.78,.34,wall)
      band(door+k*1.12,sill+.83,1.99,.055,.06,1.58,trim)
      band(door+k*1.12,sill+.42,2.72,.06,.84,.06,trim)
      const R=p(door,sill+3.35,1.6),S=p(door,sill+3.35,-.1)
      const A=p(door+k*1.46,sill+2.48,1.6),C=p(door+k*1.46,sill+2.48,-.1)
      tri(A,R,S,trim);tri(A,S,C,trim);tri(R,A,S,trim);tri(S,A,C,trim)
     }
     // Recessed jambs and an inward-open leaf, clear of the passage.
     for(const k of [-1,1])band(door+k*.78,sill+1.16,-.56,.08,2.32,1.14,'#49392f')
     const leaf=(y,d,h,w)=>band(door-.7,sill+y,d,.075,h,w,'#754832')
     leaf(.56,-.76,1.12,1.26)
     leaf(2.15,-.76,.22,1.26)
     for(const k of [-1,1])leaf(1.58,-.76+k*.535,.92,.19)
     glassSheet(p(door-.7,sill+1.12,-1.2),p(door-.7,sill+1.12,-.32),.92)
     band(door,sill+2.47,.7,2.66,.18,1.5,trim)
     const stone='#a29c91',steps=south?6:2
     band(door,sill-.15,.48,2.4,.3,1.45,stone)
     for(let n=0;n<steps;n++){
      const d=1.35+n*.29,[X,,Z]=p(door,0,d),g=ground(X,Z)-.1,H=(sill-g)*(1-n/steps)
      if(H>0)band(door,g+H/2,d,2.05,H,.31,stone)
     }
     for(let n=0;n<6;n++){
      const d=1.36+steps*.29+n*.5,[X,,Z]=p(door,0,d)
      band(door,ground(X,Z)+.015,d,2.08,.06,.51,stone)
     }
    }
    const cuts=entry?[[door-half,door+half,sill,sill+2.35]]:[]
    band(L/2,top-.09,0,L+.07,.18,.34,trim)
    const count=entry?3:L<1.1?0:Math.max(1,Math.floor(L/3))
    for(let n=0;n<count;n++)for(let level=0;level<(south?3:1);level++){
     const t=entry&&south?[.19,.39,.82][n]*L:(n+.5)*L/count,Y=b.base+(south?2.25:1.85)+level*2.93
     if(entry&&((!level&&Math.abs(t-door)<1.65)||(south&&Math.abs(t-L*.55)<1.55)))continue
     const W=entry&&south?(n===1?1.42:1.8):Math.min(L/count*.66,entry?1.85:1.42)
     const left=t-W/2,right=t+W/2,bottom=Y-.71,head=Y+.71
     if(left<.08||right>L-.08||bottom<low||head>top-.19||
        cuts.some(([a,c,d,f])=>left<c+.08&&right>a-.08&&bottom<f&&head>d))continue
     cuts.push([left,right,bottom,head])
     for(const k of [-1,1]){
      band(t+k*(W-.07)/2,Y,-.065,.07,1.42,.21,trim)
      band(t,Y+k*.67,-.065,W-.14,.08,.21,trim)
     }
     glassSheet(p(left+.07,bottom+.08,-.095),p(right-.07,bottom+.08,-.095),1.26)
     band(t,Y,-.065,.043,1.26,.055,wall)
     band(t,Y+.15,-.065,W-.14,.046,.055,wall)
     band(t,bottom-.03,.06,W+.12,.06,.22,wall)
    }
    // Split siding and both wall faces at every jamb. No backing behind glass.
    const limits=[...new Set([0,L,...cuts.flatMap(([a,c])=>[a,c])])].sort((a,b)=>a-b)
    for(let i=1;i<limits.length;i++){
     const a=limits[i-1],c=limits[i]
     let cursor=low
     for(const [,,bottom,head] of cuts.filter(([s,f])=>s<c&&f>a).sort((a,b)=>a[2]-b[2])){
      panel(a,c,cursor,bottom)
      cursor=head
     }
     panel(a,c,cursor,top)
    }
    if(entry&&south){
     band(L*.55,b.base+6.62,.28,1.21,13.24,.72,'#884e3d')
     band(L*.55,b.base+13.24,.28,1.44,.18,.92,'#614339')
    }
   }
   if(south){
    const X=x-1.32,Z=z+w-1.64
    for(let n=0;n<8;n++){
     const a=n*Math.PI/4,c=a+Math.PI/4
     const p=(t,y)=>[X+2.23*Math.cos(t),y,Z+2.23*Math.sin(t)]
     const m=(a+c)/2
     box(X+1.99*Math.cos(m),top+.29,Z+1.99*Math.sin(m),.17,1.14,1.68,-m,wall)
     const tip=[X,peak+.62,Z]
     tri(p(c,top+.86),p(a,top+.86),tip,'#765040')
     tri(p(a,top+.86),p(c,top+.86),tip,'#765040')
    }
    for(let n=0;n<12;n++){
     const Z=z+w*(.36+.048*n),X=x+.89+.13*Math.sin(n),g=ground(X,Z)
     box(X,g+.59,Z,1.05,1.17+.14*Math.sin(n),.72,0,n%2?'#425338':'#536039')
     for(let m=0;m<5;m++){
      const A=X+.88+m*.56
      box(A,ground(A,Z),Z,.57,.055,w*.05,0,'#657343')
     }
    }
   }else for(let n=0;n<24;n++){
    const Z=z+w*.57*(n+.5)/24,X=x+4.4
    box(X,ground(X,Z)+.82,Z,.11,1.64,.57*w/24-.012,0,n%3?'#644638':'#785546')
   }
  }
  replaceDefault(cell,h,{id:'benvenue-'+id,height:south?9.32:4.1,draw,blockedAt})
 }
}

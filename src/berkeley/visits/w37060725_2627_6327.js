// EFTO-4327. OSM durantBuildings, Esri World Imagery, Street View Mar/Apr 2025.
// Heights, entry depths, north and back elevations inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'
const sites=[
 [37060725, [5916,-7365,6104,-5848,6284,-4408,5901,-4331,5966,-3805,4956,-3603,2711,-3153,2849,-2048,2198,-1918,2277,-1285,1876,-1204,642,-958,-247,-780,-350,-1607,-500,-1577,-765,-3704,-1047,-5978]],
 [43047671,[5361,-351,3116,98,2928,-1414,2849,-2048,2711,-3153,4956,-3603,5219,-1489]]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,p] of sites){
  const pts=[]
  for(let k=0;k<p.length;k+=2)pts.push(frame.position(37.867+p[k]/1e7,-122.259+p[k+1]/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   // The packed zoom-14 tile simplifies collinear survey corners.
   // Accept only its exact ring, then draw the surveyed bays.
   const packed=way===37060725
    ?'3373,1715;3428,1706;3430,1715;3440,1714;3452,1791;3472,1787;3475,1803;3487,1801;3496,1860;3481,1863;3481,1866;3399,1879'
    :'3504,1728;3512,1781;3452,1791;3443,1738'
   if(h.rim[0].length!==pts.length){
    const scale=4096/frame.span
    const X=(i-frame.ox)*frame.span,Z=(j-frame.oz)*frame.span
    const signature=h.rim[0].map(([x,z])=>[Math.round((x-X)*scale),Math.round((z-Z)*scale)]).join(';')
    if(signature===packed)matches.push({cell,h,r:pts})
    continue
   }
   const r=pts.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<.55))
   if(r.every(Boolean)&&new Set(r).size===r.length)matches.push({cell,h,r})
  }
  if(matches.length!==1)continue
  const {cell,h,r}=matches[0]
  if(preserved(h)||h.authored||h.campusArt||h.part||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.hidden||h.lift||h.tiered||h.plan||h.owner||h.reserved||h.claimed||
   h.mappedEntry||h.doors?.length||h.entry||h.arrivalDoor||h.anchor||h.fittings?.length||
   h.styleInfo?.spec||![4,null,undefined].includes(h.detailTier)||![4,null,undefined].includes(h.coverageTier))continue
  const garage=way===37060725,height=garage?18:8.2
  const edges=r.map(([x,z],n)=>{
   const [X,Z]=r[(n+1)%r.length],L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L
   const front=garage?n===14||n===15:n===0
   const N=front?(garage?3:6):Math.max(1,Math.round(L/5.6)),w=L/N
   const door=k=>front&&(garage?k===1:k===1||k===4)
   return {x,z,L,c,s,front,N,w,door,n}
  })
  function blockedAt(X,Z){
   return edges.some(({x,z,c,s,L,w,door,front})=>{
    const t=(X-x)*c+(Z-z)*s,d=(Z-z)*c-(X-x)*s
    if(t<0||t>L)return false
    if(!front)return Math.abs(d)<.16
    const mid=Math.abs(t%w-w/2)
    return mid>w/2-.24&&Math.abs(d)<.35||Math.abs(d-(garage?2.4:.72))<.15&&(!door(Math.floor(t/w))||mid>1)
   })
  }
  function draw(b,{T,box,tri,signs}){
   const Y=b.base,stone='#b3aaa0',red='#a42636',cream='#e3c78f',glass='#39454c'
   const faces=T.ShapeUtils.triangulateShape(r.map(([x,z])=>new T.Vector2(x,z)),[])
   function slab(y,color){
    for(const [a,b,c] of faces)tri(...[a,c,b].map(k=>[r[k][0],Y+y,r[k][1]]),color)
   }
   slab(height,garage?'#aba797':'#484544')
   if(garage)for(let f=0;f<5;f++)slab(4.5+2.7*f,'#837e79')
   for(const {x,z,c,s,L,w,N,n,door,front} of edges){
    const point=(t,y,d)=>[x+t*c-d*s,Y+y,z+t*s+d*c]
    function bar(t,y,d,W,H,D,color){
     const [a,b,g]=point(t,y,d)
     box(a,b,g,W,H,D,-Math.atan2(s,c),color,color===glass?'pane':undefined)
    }
    function beam(a,u,b,v,color){
     const depth=color===stone?.42:-.28
     const A=point(a,u-.16,depth),B=point(b,v-.16,depth),C=point(b,v+.16,depth),D=point(a,u+.16,depth)
     tri(A,B,C,color);tri(A,C,D,color);tri(C,B,A,color);tri(D,C,A,color)
    }
    const trim=garage?stone:cream
    bar(L/2,height+.23,0,L,.46,.24,trim)
    if(!garage&&!front){bar(L/2,height/2,0,L,height,.24,'#ba9979');continue}
    if(garage){
     for(let f=0;f<=5;f++){
      const y=4.5+2.7*f
      bar(L/2,y,0,L,.43,.46,front?red:stone)
      if(f<5)for(let j=1;j<=3;j++)bar(L/2,y+j*.26,0,L,.045,.07,'#575555')
     }
     if(n===16)for(let k=1;k<27;k++)for(const d of [3,14])
      bar(1+k*2.55,height+.025,d,.105,.04,4.5,'#eee7d9')
    }else{
     bar(L/2,4.32,0,L,1.46,.36,cream)
     bar(L/2,5.9,0,L,1.7,.12,glass)
     for(let k=0;k<=30;k++)bar(k*L/30,5.9,-.1,.085,1.74,.16,'#a49e74')
     bar(L/2,7.48,0,L,1.46,.32,cream)
     bar(L/2,8,-.2,L,.29,.56,'#646c54')
     bar(L/2,8.32,-.28,L,.21,.67,'#ae5940')
    }
    for(let k=0;k<N;k++){
     const a=k*w,t=a+w/2,d=front?(garage?2.4:.72):0
     bar(a,height/2,0,.39,height,.45,front&&garage?red:trim)
     if(front){
      const label=garage?(n===15&&k===0?'TELEGRAPH CHANNING SHOPS':''):(k===1?'ANASTASIA':'')
      if(label&&signs){
       const [A,,C]=point(t,0,-.42)
       signs.push({name:label,engraved:true,light:true,theme:{tint:'#362f4e'},
        plaque:Y+(garage?4.52:3.98),projection:.08,letterHeight:.31,
        front:{a:A,c:C,nx:s,nz:-c,l:w-.25}})
      }
      if(!garage){
       bar(a,1.84,.26,.4,3.68,.98,cream)
       bar(t,3.56,.25,w,.17,1.08,'#d4b789')
       if(k<3){
        for(let row=0;row<10;row++){
         bar(a,.23+row*.32,-.27,.22,.2,.07,row%2?'#8b654b':'#a68f62')
         bar(a,.23+row*.32,-.32,.095,.09,.04,'#ebd6ac')
        }
       }
       if(!door(k)){
        bar(t,2.65,d-.09,w,.12,.14,'#8f815e')
        bar(t,.72,d-.12,w,.12,.27,'#ebd8b5')
       }
      }
     }
     if(garage&&front){
      bar(a,.49,0,.72,.98,.74,'#736357')
      bar(a,.18,0,.92,.36,.94,red)
      bar(a,1.26,.48,.52,2.52,.52,stone)
      bar(a,4.47,-.29,.47,.45,.12,'#978c81')
      for(let level=0;level<5;level++){
       bar(t,5.85+level*2.7,.14,.09,2.64,.12,'#cfb587')
       bar(t,4.9+level*2.7,1.45,w,.76,.32,'#595552')
      }
      for(let f=0;f<6;f++){
       const y=f?4.5+(f-1)*2.7:.75,Y=f?y+2.7:4.5
       const peak=f%2?y:Y
       for(const u of [a,a+w])beam(u,f%2?Y:y,t,peak,red)
      }
      for(let j=0;j<10;j++){
       const curve=q=>[a+w*q/10,1.5+2.35*Math.sin(Math.PI*q/10)]
       beam(...curve(j),...curve(j+1),stone)
      }
     }
     const H=garage?4.5:3.6
     if(!front){bar(t,H/2,0,w,H,.24,'#96594c');continue}
     bar(t,H-.36,d,w,.72,.28,trim)
     if(door(k)){
      for(const side of [-1,1]){
       bar(t+side*(w/4+.5),1.44,d,w/2-1,2.88,.16,trim)
       bar(t+side,1.44,d,.12,2.88,.28,'#534533')
       bar(t+side*1.05,1.38,d+.5,.09,2.76,1,glass)
      }
      bar(t,2.72,d,2,.32,.15,glass)
     }else{
      bar(t,.33,d,w,.66,.28,trim)
      bar(t,H/2,d,w,H-1.32,.14,glass)
      for(const u of [a,t])bar(u,H/2,d-.1,.1,H,.18,'#574838')
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'southside/telegraph/'+way,height,draw,blockedAt})
 }
}

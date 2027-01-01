// OSM contributors, Shattuck Square. Esri World Imagery 37.87153,-122.26805.
// Street View Mar 2025 Shattuck looking E, Jul 2024 Kala Bagai looking W.
// Heights, rear of recesses, roof slopes, plant species and southern elevation inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [34616246,[[1795,726],[1849,717],[1854,788],[1805,794]],9.5],
 [31780791,[[1805,794],[1854,788],[1859,838],[1809,845]],11.1],
 [1158061437,[[1799,796],[1805,795],[1809,843],[1803,844]],4.15]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,pts,height] of sites){
  const target=pts.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||Math.hypot(h.x-target[0][0],h.z-target[0][1])>32)continue
   const ring=target.map(([a,b])=>h.rim[0].find(([x,z])=>Math.hypot(x-a,z-b)<.82))
   if(ring.every(Boolean)&&new Set(ring).size===4&&h.rim[0].every(([x,z])=>ring.some(([a,b],k)=>{
    const [c,d]=ring[(k+1)%4],s=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)))
    return Math.hypot(x-a-s*(c-a),z-b-s*(d-b))<.82
   })))hits.push({cell,h,ring})
  }
  if(hits.length!==1)continue
  const [{cell,h,ring}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.anchor||h.mappedEntry||h.doors?.length||h.outlets?.length||
   h.residence||h.booked||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
  const roos=id===34616246,cover=id===1158061437
  const edges=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%4],L=Math.hypot(a-x,b-z),u=(a-x)/L,v=(b-z)/L
   const p=(s,y,o=0)=>[x+s*u+v*o,y,z+s*v-u*o]
   const front=!cover&&(k===1||k===3||(!roos&&k===2))
   return {x,z,u,v,L,p,front,k,g:front?L*(roos?.5:k===1?.42:.5):null}
  })
  function blockedAt(a,b){
   return !cover&&edges.some(({x,z,u,v,L,g})=>{
    const s=(a-x)*u+(b-z)*v,t=(a-x)*v-(b-z)*u
    if(s<-.13||s>L+.13)return false
    if(g!==null&&Math.abs(s-g)<1.6)return Math.abs(s-g)>1.29&&t> -1.18&&t<.2
    return Math.abs(t)<.23
   })
  }
  const item=replaceDefault(cell,h,{id:'square-'+id,height,blockedAt,draw(b,kit){
   drawSquare(b,kit,edges,roos,cover)
  }})
  if(cover)continue
  item.doors=edges.filter(e=>e.front).map(({p,g,u,v,k})=>{
   const [x,,z]=p(g,0)
   return {x,z,length:2.56,normal:Math.atan2(v,-u),primary:k===3}
  })
  const {x,z}=item.doors.find(d=>d.primary)
  item.anchor={x,z}
 }
}
function drawSquare(b,{box,tri,quad,ground},edges,r,cover){
 const y=b.base,H=b.eave-y,cream='#e1cfb7',wall=r?'#ac8b80':'#d8c8b7',iron='#393537',tile='#ae6045'
 const center=edges.reduce(([a,c],e)=>[a+e.x/4,c+e.z/4],[0,0])
 const roof=(e,f,h)=>[e.x+(center[0]-e.x)*f,y+h,e.z+(center[1]-e.z)*f]
 edges.forEach((e,k)=>{
  const {L,p,g,front,u,v}=e,n=edges[(k+1)%4],yaw=-Math.atan2(v,u)
  const band=(s,h,w,t,d,o,c)=>{if(w>0&&t>0)box(...p(s,y+h,o),w,t,d,yaw,c)}
  const bar=(a,b,l,h,c=wall,d=.26,o=-.13)=>band((a+b)/2,(l+h)/2,b-a,h-l,d,o,c)
  const mid=L/2
  if(cover){
   tri(roof(e,0,H),roof(e,1,H),roof(n,0,H),'#615e58')
   band(mid,H-.25,L,.5,.16,0,'#514d49')
   band(mid,H-.09,L,.09,.21,0,cream)
   if(k===3)for(let i=0;i<9;i++)band((i+.5)*L/9,H-.28,L/9-.11,.24,.04,.1,'#7a898a')
   return
  }
  const inset=r?.29:.41
  quad(roof(e,0,H-.56),roof(e,inset,H+.34),roof(n,inset,H+.34),roof(n,0,H-.56),tile)
  tri(roof(e,inset,H+.34),roof(e,1,H+.34),roof(n,inset,H+.34),r?'#c9c8be':'#64615b')
  bar(0,L,4,H-.55)
  band(mid,H-.55,L+.18,.19,.48,0,cream)
  band(mid,H-.82,L,.09,.38,0,r?'#80564c':'#516d84')
  if(!front){bar(0,L,-1,4);return}
  bar(0,g-1.55,-1,4);bar(g+1.55,L,-1,4)
  for(const side of [-1,1]){
   band(g+side*1.5,1.6,.12,4.8,1.18,-.53,cream)
   band(g+side*1.38,1.55,.11,3.1,.15,-1,iron)
  }
  band(g,3.55,3,.9,1.18,-.53,iron)
  band(g,3.55,2.78,.63,.05,.08,'#708894')
  band(mid,4.38,L,.51,.17,.04,r?'#804b48':cream)
  band(mid,4.72,L,.13,.36,.05,cream)
  const count=r?9:7,w=L/count
  for(let i=0;i<count;i++){
   const s=(i+.5)*w
   if(Math.abs(s-g)>w/2+1.4){
    band(s,1.83,w-.26,2.95,.12,.05,iron)
    for(const sign of [-1,1])band(s+sign*(w-.34)/4,1.82,(w-.48)/2,2.72,.05,.13,i%3?'#55717e':'#8398a1')
   }
   if(!(k===3&&!r)){
    const aw=r?(k===3?'#586173':'#633d41'):'#345774'
    quad(p(s-w*.48,y+3.94,.05),p(s-w*.48,y+3.18,1.18),p(s+w*.48,y+3.18,1.18),p(s+w*.48,y+3.94,.05),aw)
    band(s,3.09,w*.96,.2,.09,1.18,aw)
   }
   const top=r?8:8.95,W=w-(r?.09:.65)
   band(s,(5+top)/2,W,top-5,.14,.04,r?iron:cream)
   for(let j=0;j<3;j++){
    const a=s+(j-1)*W/3
    band(a,(top+4.53)/2,W/3-.09,top-5.68,.055,.135,['#577587','#859caa','#78909a'][(i+j)%3])
    band(a,top-.31,W/3-.1,.45,.05,.135,'#435967')
   }
   if(!r){
    band(s,9.41,W+.17,.82,.21,.07,'#587994')
    for(let j=-2;j<=2;j++)band(s+j*.42,9.43,.17,j?.16:.46,.08,.21,'#d1a45b')
    for(const sign of [-1,1]){
     const a=s+sign*W/2
     band(a,7.1,.15,4.32,.22,.13,cream)
     for(let j=0;j<6;j++)band(a-sign*j*W/12,9.03+.5*Math.sqrt(j/5),W/12+.02,.13,.15,.24,cream)
    }
   }
  }
  if(r){
   for(let j=0;j<=3;j++)band(j*L/3,4.28,.61,9.46,.48,.14,cream)
   band(mid,9.22,L/3+.45,1.8,.55,.1,cream)
   band(mid,9.17,L/3-.55,1.04,.09,.43,'#766965')
   band(mid,10.14,L/3+.7,.18,.71,.1,cream)
   for(let sign of [-1,1])band(mid+sign*L*.124,9.19,.84,.35,.1,.51,'#cd985e')
   // Small cast ROOS BROS capitals on the central tablet.
   const glyph={R:[6,5,6,5,5],O:[7,5,5,5,7],S:[7,4,7,1,7],B:[6,5,6,5,6]}
   Array.from('ROOS BROS').forEach((letter,m)=>glyph[letter]?.forEach((row,j)=>{
    for(let bit=0;bit<3;bit++)if(row&(4>>bit))
     band(mid-(m-4)*.49-(bit-1)*.107,9.19+(2-j)*.11,.111,.113,.045,.49,'#342e2c')
   }))
   band(mid,12.2,.06,4.2,.06,0,iron)
   for(let i=0;i<3;i++)band((i+1)*L/4,H+1,2.5,.67,3.4,-6,'#acb8b9')
  }
  if(k!==2)plant(e,ground,tri,box,r)
 })
}

function plant({p,L,k,u,v},ground,tri,box,r){
 const west=k===3
 const polar=([x,y,z],a,d,h)=>[x+Math.cos(a)*d,y+h,z+Math.sin(a)*d]
 const wood=(a,b,w)=>{
  for(let i=0;i<5;i++){
   const t=i*Math.PI*.4,n=t+Math.PI*.4
   const A=polar(a,t,w,0),B=polar(a,n,w,0),C=polar(b,n,w*.61,0),D=polar(b,t,w*.61,0)
   tri(A,D,C,'#766254');tri(A,C,B,'#654f43')
  }
 }
 function leaves(a,d,seed){
  for(let j=0;j<19;j++){
   const t=j*2.4+seed,b=polar(a,t,d*(.3+.65*Math.sin(j)**2),d*Math.cos(j*3.25)*.6)
   const tip=polar(b,t,d*.49,d*.37),c=polar(b,t+1.57,d*.3,.05),e=polar(b,t-1.57,d*.3,.05)
   const paint=['#718648','#839752','#516f3c','#618147'][j%4]
   tri(c,tip,e,paint);tri(e,tip,c,paint)
  }
 }
 for(const f of west?(r?[.22,.85]:[]):r?[.18,.55,.91]:[.39,.86]){
  const [x,,z]=p(L*f,0,west?5.2:3.16),floor=ground(x,z),base=[x,floor-.09,z]
  const fork=polar(base,f,.12,2.55)
  box(x,floor+.018,z,1.24,.04,1.24,-Math.atan2(v,u),'#625443')
  wood(base,fork,.16)
  for(let i=0;i<9;i++){
   const a=i*2.4+f,b=polar(fork,a,1.16-i*.08,1.25+i*.29)
   wood(fork,b,.074)
   for(const s of [-1,1]){
    const tip=polar(b,a+s*.57,1.05-i*.055,.85+Math.cos(a)*.38)
    wood(b,tip,.036);leaves(tip,.87,a)
    const twig=polar(tip,a+s,.43,.53)
    wood(tip,twig,.016);leaves(twig,.62,a+s)
   }
  }
 }
 if(west&&r)for(const f of [.06,.61]){
  const [x,,z]=p(L*f,0,5.28),y=ground(x,z)
  box(x,y+.34,z,1.02,.68,1.02,-Math.atan2(v,u),'#403d40')
  for(let i=0;i<28;i++){
   const a=i*2.4,root=[x,y+.64,z],tip=polar(root,a,.72-i*.017,.31+i*.028)
   tri(polar(root,a-1.5,.12,0),tip,polar(root,a+1.5,.12,0),i%2?'#97a643':'#536e31')
  }
 }
}

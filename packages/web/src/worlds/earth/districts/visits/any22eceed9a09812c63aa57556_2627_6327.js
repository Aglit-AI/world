// OSM ways, z14/4096. Kala Bagai Way, Google panorama cLY0b-KKZQW2vgXnoHalxQ.
// Esri aerial predates the apartment. Upper count, east walls, roofs, recesses
// and branch structure inferred. Keep the public walk and shared party wall.
import {installed,replaceDefault} from '../outline.js'

const shops=[
 [35089966,8.2,[[1902,715],[1954,707],[1957,730],[1903,738]]],
 [418454544,19.7,[[1903,738],[1950,731],[1954,762],[1906,769]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,height,pins] of shops){
  const pts=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const r=h.rim[0]
   const corners=pts.map(([a,b])=>r.find(([x,z])=>Math.hypot(x-a,z-b)<.78))
   if(!corners.every(Boolean)||new Set(corners).size!==pts.length)continue
   const walls=corners.map(([x,z],k)=>{
    const [a,b]=corners[(k+1)%corners.length],L=Math.hypot(a-x,b-z),u=(a-x)/L,v=(b-z)/L
    return {x,z,L,u,v,at:(s,y,d=0)=>[x+s*u+d*v,y,z+s*v-d*u]}
   })
   if(r.every(([a,b])=>walls.some(({x,z,L,u,v})=>{
    const t=Math.min(L,Math.max(0,(a-x)*u+(b-z)*v))
    return Math.hypot(a-x-t*u,b-z-t*v)<.78
   })))hits.push({cell,h,walls})
  }
  if(hits.length!==1)continue
  const [{cell,h,walls}]=hits
  if(installed(h)||h.part||h.hidden||h.lift||h.tiered||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.anchor||h.mappedEntry||h.doors?.length||h.outlets?.length||h.residence||
   h.booked||[h.detailTier,h.coverageTier].some(n=>n!=null&&n!==4))continue
  const tall=id===418454544,front=walls.at(-1),count=tall?4:3,w=front.L/count
  const doors=tall?[w*.36,front.L-w*.58]:[w*1.5]
  const tree=tall?front.at(front.L*.56,0,3.95):null
  function blockedAt(a,b){
   if(tree&&Math.hypot(a-tree[0],b-tree[2])<.29)return true
   return walls.some(e=>{
    const {x,z,u,v,L}=e,s=(a-x)*u+(b-z)*v,d=(a-x)*v-(b-z)*u
    if(s<-.1||s>L+.1)return false
    if(e!==front)return Math.abs(d)<.23
    const delta=Math.min(...doors.map(t=>Math.abs(t-s)))
    return delta<1.07?delta>.91&&d>=-1.04&&d<=.14:d>=-.38&&d<=.17
   })
  }
  const item=replaceDefault(cell,h,{id:'kala-'+id,height,blockedAt,draw(b,kit){
   shell(b,kit,walls,tall,count,doors,tree)
  }})
  item.doors=doors.map((s,k)=>{
   const [x,,z]=front.at(s,0)
   return {x,z,length:1.82,normal:Math.atan2(front.v,-front.u),primary:k===doors.length-1}
  })
  const {x,z}=item.doors.at(-1)
  item.anchor={x,z}
 }
}

function shell(b,{box,tri,ground},walls,tall,count,doors,tree){
 const Y=b.base,H=b.eave-Y,ink='#25272a',stone='#716962',ivory='#ebe8df'
 const center=walls.reduce(([a,c],e)=>[a+e.x/walls.length,c+e.z/walls.length],[0,0])
 walls.forEach(({L,u,v,at},k)=>{
  const yaw=-Math.atan2(v,u)
  const slab=(s,y,w,h,d,o,c)=>{if(w>0&&h>0)box(...at(s,Y+y,o),w,h,d,yaw,c)}
  const strip=(a,b,lo,hi,c,d=.22,o=-.11)=>slab((a+b)/2,(lo+hi)/2,b-a,hi-lo,d,o,c)
  const top=Y+H-.42
  tri(at(0,top),[center[0],top,center[1]],at(L,top),'#918f87')
  tri(at(0,Y+.015),[center[0],Y+.015,center[1]],at(L,Y+.015),'#968a7d')
  strip(0,L,H-.08,H+.04,ink,.38,-.08)
  if(k!==walls.length-1){
   strip(0,L,-1.5,H-.08,tall?'#c5bbae':ivory)
   if(k===1)for(let j=0;j<4;j++)for(let n=0;n<(tall?5:2);n++){
    const s=L*(j+.5)/4,y=1.85+n*3.15
    slab(s,y,L*.15,1.88,.09,.04,ink)
    slab(s,y,L*.15-.17,1.68,.04,.1,'#67818a')
   }
   return
  }
  const w=L/count
  strip(0,L,3.8,H-.08,tall?'#874533':ivory)
  let a=0
  for(const g of [...doors,L+1]){
   strip(a,g-1,-1.5,.52,stone,.18,-.22)
   strip(a,g-1,.52,3.8,'#304249',.12,-.24)
   strip(a,g-1,3,3.13,ink,.12,-.14)
   for(let t=a+.82;t<g-1.05;t+=.86)slab(t,2.12,.065,3.28,.16,-.13,ink)
   if(g<L){
    const [x,,z]=at(g,0),grade=ground(x,z)-Y
    for(const side of [-1,1])slab(g+side*.98,1.47,.12,3.18,1,-.45,ink)
    slab(g,3.44,2,.8,1,-.45,ink)
    slab(g,grade-.055,1.86,.1,1,-.43,stone)
   }
   a=g+1
  }
  for(let j=0;j<=count;j++)slab(j*w,1.74,.31,4.14,.53,-.1,tall?stone:ivory)
  if(!tall){
   slab(L/2,4.04,L-.8,1,.31,.13,ink)
   slab(L/2,4.04,L-1,.87,.06,.32,ivory)
   // Red block lettering, read north to south from the sidewalk.
   const glyphs={T:'72222',A:'25755',S:'74617',Y:'55222',W:'55575',O:'75557',K:'55655'}
   Array.from('TASTY WOK').forEach((ch,i)=>{
    if(ch===' ')return
    Array.from(glyphs[ch]).forEach((r,y)=>{
     for(let x=0;x<3;x++)if(Number(r)&(4>>x))slab(L*.6+(17-i*4-x)*.152,4.29-y*.124,.153,.125,.04,.38,'#b3322c')
    })
   })
   for(let n=0;n<3;n++)slab(L/2,5.25+n*.96,L,.018,.02,.01,'#cdcac4')
   return
  }
  for(let j=0;j<count;j++){
   const s=w*(j+.5),c=['#873e30','#a2492d','#b75a30','#ce782e'][j]
   strip(j*w,(j+1)*w,3.8,H-.1,c,.08,.05)
   for(let i=1;i<6;i++)slab(j*w+w*i/6,(H+3.8)/2,.014,H-4,.025,.1,'#753e32')
   for(let n=0;n<5;n++){
    const y=6.23+3.02*n
    slab(s,y,w*.76,3,.52,.33,ink)
    for(let q=-1;q<=1;q++){
     slab(s+q*w*.228,y,w*.214,2.43,.045,.61,q===1?'#506b73':'#617c82')
     slab(s+q*w*.228,y+.65,w*.22,.062,.065,.66,ink)
    }
    slab(s,y-1.29,w*.79,.12,.72,.36,'#343638')
   }
   for(const t of [-.15,.15])slab(s+t,4.47,.16,.16,.06,.14,ink)
  }
 })
 if(tree)sycamore(tree,ground,tri)
}

function sycamore([x,,z],ground,tri){
 const root=[x,ground(x,z)-.08,z]
 const shift=([a,b,c],t,r,h)=>[a+Math.cos(t)*r,b+h,c+Math.sin(t)*r]
 function limb(p,q,r,end){
  const angle=Math.atan2(q[2]-p[2],q[0]-p[0])
  for(let i=0;i<6;i++){
   const t=angle+i*Math.PI/3,f=t+Math.PI/3
   const ring=(a,d,s)=>shift(a,s,d,Math.cos(s-angle)*d*-.42)
   const a=ring(p,r,t),b=ring(p,r,f),c=ring(q,end,t),d=ring(q,end,f)
   const bark=i%2?'#796c5d':'#918574'
   tri(a,c,b,bark);tri(b,c,d,bark)
  }
 }
 const foot=shift(root,0,.02,.42),fork=shift(root,1,.13,3.25)
 limb(root,foot,.39,.22);limb(foot,fork,.22,.16)
 for(let i=0;i<8;i++){
  const t=i*2.4,p=shift(fork,t,1.43-i*.12,1.5+i*.42)
  limb(fork,p,.105,.068)
  for(const side of [-1,1]){
   const q=shift(p,t+side*.66,1.14,1.36)
   limb(p,q,.068,.032)
   for(let j=0;j<4;j++){
    const a=t+j*2.4,b=shift(q,a,.83,.46+j*.32)
    limb(q,b,.03,.008)
    for(let k=0;k<16;k++){
     const d=a+k*2.4,m=shift(b,d,.73*Math.sin(k*5),.58*Math.cos(k*3.5))
     const l=shift(m,d+1.57,.29,0),r=shift(m,d-1.57,.29,.08),tip=shift(m,d,.54,.38)
     const color=['#617938','#819943','#526b38','#91a94b'][k%4]
     tri(l,r,tip,color);tri(r,l,tip,color)
    }
   }
  }
 }
}

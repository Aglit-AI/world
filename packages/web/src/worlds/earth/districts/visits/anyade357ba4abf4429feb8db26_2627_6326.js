// EFTO-4557. OSM contributors, ways 826280046 and 826280048.
// Scenic/Cedar aerial: grey and white roofs, dark panel arrays. No published
// plans confirmed. All floor counts, openings, finishes and rooms are inferred.
import {installed,replaceDefault} from '../outline.js'
const rings=[[[2603,2994],[2605,3012],[2635,3010],[2634,3000],[2638,2999],[2638,2989],[2607,2992],[2607,2994]],[[2617,3017],[2618,3026],[2621,3026],[2622,3031],[2618,3032],[2619,3043],[2629,3042],[2630,3047],[2620,3048],[2620,3054],[2626,3053],[2627,3060],[2634,3059],[2635,3062],[2645,3061],[2644,3053],[2641,3053],[2639,3036],[2643,3036],[2642,3027],[2625,3029],[2624,3026],[2629,3025],[2628,3016]]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((ring,k)=>{
  const points=ring.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const near=(a,b)=>a.every(([x,z])=>b.some(([u,v])=>Math.hypot(x-u,z-v)<.85))
   if(near(points,h.rim[0])&&near(h.rim[0],points))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.part||h.planOnly||h.model||h.draw||h.profile||h.edited||h.reviewedShell||
    h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.lift||h.tiered||h.entryId||h.entry||
    h.front?.entrance!=null||h.doors?.length||h.interiorDoors?.length||h.reconstruction||h.mountedFloor||
    h.interior||h.interiorMap||h.rooms?.length||h.residence||h.heritage||h.outlets?.length||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  fit(cell,h,points,k)
 })
}
function fit(cell,h,points,k){
 const id=k?'scenic826280048':'scenic826280046',name=(k?'Cedar corner':'Scenic Avenue')+' · inferred'
 const [X,Z]=points[0],yaw=Math.atan(.1),c=Math.cos(yaw),s=Math.sin(yaw)
 const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 const world=(x,d)=>[X+c*x+s*d,Z-s*x+c*d]
 const ring=points.map(p=>local(...p)),rise=3.15
 function inside(x,d){
  let yes=false
  ring.forEach(([a,b],n)=>{
   const [u,v]=ring[(n+1)%ring.length]
   if((b>d)!==(v>d)&&x<a+(u-a)*(d-b)/(v-b))yes=!yes
  })
  return yes
 }
 const front=k?18:2
 const edges=ring.map(([x,d],i)=>{
  const [u,v]=ring[(i+1)%ring.length],L=Math.hypot(u-x,v-d),a=(u-x)/L,b=(v-d)/L
  return {x,d,L,a,b,at:(t,r=0)=>[x+a*t+b*r,d+b*t-a*r]}
 })
 const entry=edges[front],mid=entry.L/2,[dx,dz]=world(...entry.at(mid))
 const plans=[],parts=[],obstacles=[],walls=[[],[]]
 const stair=(x,d)=>k?[d-10,x-8.27]:[10-x,d-5.95]
 const flight=(x,d)=>{const [t,v]=stair(x,d);return Math.abs(v)<.78&&t>=0&&t<=4.8}
 for(let f=0;f<2;f++){
  const y=f*rise,p={building:id,id:'F'+(f+1),floorLabel:'Floor '+(f+1)+' · inferred',revision:1,y,estimated:true,
   source:name,rooms:[],doors:[],features:[],windows:[],glazingLines:[],furniture:[],footprints:[]}
  plans.push(p)
  function put(x,d,b,w,t,l,color,solid=false){
   parts.push([x,d,y+b+t/2,w,t,l,color])
   if(!solid)return
   walls[f].push([x,d,w/2,l/2])
   obstacles.push([x,y+b,-d,w,t,l])
   p.footprints.push({kind:t>1.8?'partition':'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,-d+b*l/2])})
  }
  function room(label,l,r,t,b,kind='room'){
   p.rooms.push({id:p.id+'-'+p.rooms.length,name:label,kind,x:l,z:-b,w:r-l,d:b-t})
  }
  function wall(x1,d1,x2,d2,gap){
   const horizontal=d1===d2,lo=horizontal?x1:d1,hi=horizontal?x2:d2
   const segment=(a,b,y,h,color,solid)=>{if(b>a)put(horizontal?(a+b)/2:x1,horizontal?d1:(a+b)/2,y,horizontal?b-a:.12,h,horizontal?.12:b-a,color,solid)}
   if(gap==null)return segment(lo,hi,0,rise-.06,'#e6ddcb',true)
   segment(lo,gap-.74,0,rise-.06,'#e6ddcb',true)
   segment(gap+.74,hi,0,rise-.06,'#e6ddcb',true)
   segment(gap-.74,gap+.74,2.32,rise-2.38,'#c7ad90',false)
   p.doors.push([horizontal?gap:x1,horizontal?-d1:-gap,1.48,horizontal?0:Math.PI/2])
  }
  function bath(l,r,t,b){
   room('Bathroom',l,r,t,b)
   put((l+r)/2,(t+b)/2,.005,r-l,.02,b-t,'#90b8b5')
   put(l+.5,t+.55,0,.66,.83,.52,'#efece3',true)
   put(l+.54,b-.48,0,.54,.43,.62,'#fcfcf4',true)
  }
  if(!k){
   room('Stairs',5.2,10,5.17,6.73,'stairs')
   room('Cross hall',.25,14,3.06,5.1,'hall')
   const cuts=[.24,3.8,6.35,10.3,14.05]
   for(let n=0;n<4;n++){
    const l=cuts[n],r=cuts[n+1]
    if(n===1)bath(l,r,.35,3.06)
    else room(f?'Bedroom '+(n===0?1:n):['Kitchen','','Dining room','Study'][n],l,r,.35,3.06)
    wall(l,3.06,r,3.06,(l+r)/2)
    if(n)wall(l,.26,l,3.06)
   }
   room(f?'Bedroom 4':'Living room',.28,4.1,5.1,8.26)
   room(f?'Bedroom 5':'Reading room',11.3,14,5.1,8.45)
   for(const [l,r] of [[.28,4.1],[11.3,14]])wall(l,5.1,r,5.1,(l+r)/2)
   wall(4.1,5.1,4.1,8.45)
   wall(11.3,5.1,11.3,8.48)
  }else{
   room('Stairs',7.49,9.05,10,14.8,'stairs')
   room('Hall',5.1,7.46,6.4,18,'hall')
   room(f?'Study':'Sitting room',.3,5,.3,4.1)
   wall(.18,4.15,5.1,4.15,2.34)
   room(f?'Bedroom':'Common room',.22,5.1,7.24,9.76)
   bath(.22,5.1,9.76,12.02)
   wall(.15,9.76,5.1,9.76)
   wall(5.1,7.1,5.1,9.76,8.45)
   wall(5.1,9.76,5.1,12.12,10.9)
   room(f?'Bedroom':'Kitchen',.3,5.1,14.96,17.25)
   wall(5.1,14.9,5.1,17.25,16.1)
   wall(2.7,17.25,5.1,17.25)
   room(f?'Reading room':'Dining room',3,9.2,18.1,20.28)
   wall(2.94,18,9.35,18,6.12)
  }
  if(!f)p.doors.push([entry.at(mid)[0],-entry.at(mid)[1],1.8,Math.PI/2])
 }

 let level=0,base,datum,threshold=0
 function support(x,d){
  return flight(x,d)?rise*stair(x,d)[0]/4.8:level*rise
 }
 function blockedAt(u,v){
  const [x,d]=local(u,v)
  if(edges.some(({x:a,d:b,L,a:c,b:s},n)=>{
   const t=(x-a)*c+(d-b)*s,r=(x-a)*s-(d-b)*c
   return t>-.1&&t<L+.1&&Math.abs(r)<.17&&(level||n!==front||Math.abs(t-mid)>.86)
  }))return true
  if(!inside(x,d))return false
  const [t,w]=stair(x,d)
  if(t>.05&&t<4.75&&Math.abs(Math.abs(w)-.78)<.1)return true
  if(level&&Math.abs(w)<.85&&t>-.1&&t<.05)return true
  return walls[level].some(([a,b,c,e])=>Math.abs(x-a)<c+.08&&Math.abs(d-b)<e+.08)
 }
 function draw(B,{box,tri,ground,visualOnly}){
  const Y=B.base
  if(!visualOnly){base=Y;datum=ground(dx,dz)}
  const put=(x,d,y,w,h,l,color,angle=yaw)=>{
   const [u,v]=world(x,d)
   box(u,Y+y,v,w,h,l,angle,color)
  }
  const approach=ground(...world(...entry.at(mid,-1.6)))-Y
  if(!visualOnly)threshold=approach
  for(let n=0;n<8;n++){
   const h=approach*(n+.5)/8
   put(...entry.at(mid,-.2*n-.1),h-.06,1.85,.12,.21,'#ac9f8c',yaw-Math.atan2(entry.b,entry.a))
  }
  const skin=k?'#e5dfd2':'#b9b6a8',trim=k?'#59646a':'#515c61'
  for(const [n,{L,a,b,at}] of edges.entries()){
   const angle=yaw-Math.atan2(b,a)
   const panel=(t,r,bottom,width,height,depth,color)=>put(...at(t,r),bottom+height/2,width,height,depth,color,angle)
   const count=n===front?1:Math.max(1,Math.floor(L/2.6)),span=L/count
   const low=Math.min(-.16,ground(...world(...at(0)))-Y-.14,ground(...world(...at(L)))-Y-.14)
   panel(L/2,0,low,L+.04,-low,.22,trim)
   for(let f=0;f<2;f++)for(let m=0;m<count;m++){
    const door=n===front&&!f,t=(m+.5)*span,y=f*rise
    if(span<2){panel(t,0,y,span+.02,rise,.17,skin);continue}
    const width=door?1.8:Math.min(1.66,span-.72),side=(span-width)/2
    for(const sign of [-1,1])panel(t+sign*(width+side)/2,0,y,side+.01,rise,.17,skin)
    panel(t,0,y+2.4,width,rise-2.4,.18,skin)
    if(door){
     panel(t,-.38,2.45,2.22,.13,.94,trim)
     continue
    }
    panel(t,0,y,width,.97,.18,skin)
    panel(t,0,y+.97,width,1.43,.05,'#748f99')
    panel(t,0,y+.97,.07,1.43,.16,trim)
    for(const h of [.93,2.38])panel(t,0,y+h,width+.12,.09,.26,trim)
   }
   panel(L/2,0,2*rise,L+.06,.23,.28,trim)
  }
  // Scan strips clip each slab to concave returns and leave the stairwell open.
  function slab(y,color,cut){
   const [l,r,t,b]=k?[7.49,9.05,10,14.8]:[5.2,10,5.17,6.73]
   const rows=[...new Set([...ring.map(p=>p[1]),t,b])].sort((a,b)=>a-b)
   for(let i=1;i<rows.length;i++){
    const a=rows[i-1],e=rows[i],m=(a+e)/2
    const xs=edges.filter(q=>(q.d>m)!==(q.d+q.L*q.b>m)).map(q=>z=>q.x+q.a*(z-q.d)/q.b).sort((p,q)=>p(m)-q(m))
    function strip(left,right){
     const pt=(x,z)=>{const [u,v]=world(x,z);return [u,Y+y,v]}
     const A=pt(left(a),a),B=pt(right(a),a),C=pt(right(e),e),D=pt(left(e),e)
     tri(A,D,C,color,true);tri(A,C,B,color,true)
    }
    for(let j=0;j+1<xs.length;j+=2){
     const left=xs[j],right=xs[j+1]
     if(cut&&m>t&&m<b&&left(m)<l&&right(m)>r){strip(left,()=>l);strip(()=>r,right)}
     else strip(left,right)
    }
   }
  }
  slab(0,'#be946e',false);slab(rise,'#caa681',true);slab(2*rise+.12,k?'#efece2':'#95999d',false)
  for(const [x,d] of k?[[3.6,8],[6.8,8],[7.4,16.8]]:[[5.4,6.2],[10.8,6.2],[6,1.8]]){
   for(let m=-1;m<=1;m++)put(x+m*.97,d,2*rise+.2,.93,.09,1.68,'#334356')
  }
  for(const part of parts)put(...part)
  for(let n=0;n<18;n++){
   const t=(n+.5)*4.8/18,y=(n+1)*rise/18
   const step=(w,h,width,height,color)=>put(k?8.27+w:10-t,k?10+t:5.95+w,h,k?width:.272,height,k?.272:width,color)
   step(0,y-.07,1.56,.14,'#946740')
   for(const sign of [-1,1]){
    if(n%2===0)step(sign*.78,y+.43,.055,.9,trim)
    step(sign*.78,y+.9,.08,.19,'#6f5039')
   }
  }
 }
 const b=replaceDefault(cell,h,{id,height:2*rise+.23,draw,blockedAt})
 b.detailTier=0
 Object.assign(b.campusArt,{
  door:{x:dx,z:dz,length:1.8,primary:true,normal:Math.atan2(-entry.b*c+entry.a*s,entry.b*s+entry.a*c)},
  tickEntry(u,v){
   const [x,d]=local(u,v)
   if(!inside(x,d))level=0
   else if(flight(x,d))level=Number(stair(x,d)[0]>2.4)
  },
  walkAt(u,v){
   const [x,d]=local(u,v)
   if(base==null)return
   const r=(x-entry.x)*entry.b-(d-entry.d)*entry.a
   if(r<0&&r>=-1.6&&Math.abs((x-entry.x)*entry.a+(d-entry.d)*entry.b-mid)<.92)return base-r*threshold/1.6
   if(inside(x,d))return base+support(x,d)
  },
  mapAt(u,v,height){
   const [x,d]=local(u,v)
   if(base==null||!inside(x,d)||Math.abs(height+datum-base-support(x,d))>1.8)return
   const p=plans[level],room=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d)
   return {name,plans,id:p.id,x,z:-d,room:room?.name??'Passage',obstacles,planAngle:-yaw,outline:true}
  }
 })
}

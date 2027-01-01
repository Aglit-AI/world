// Telegraph at Haste. OSM contributors, durantBuildings.js offsets.
// Google satellite 37.86629,-122.25899 and March 2025 Street View looking NW.
// Upper floor heights, rear glazing, courtyard entries and roof equipment inferred.
import {replaceDefault,installed} from '../outline.js'

const sites=[
 [431330566,[[-6711,-4698],[-9533,-4039],[-9355,-2813],[-6532,-3472]]],
 [43047363,[[-5464,1666],[-6505,1876],[-6754,-75],[-5718,-297]]],
 [186108889,[[-9065,2400],[-9677,-2392],[-7127,-2915],[-6879,-975],[-8402,-663],[-8287,239],[-6754,-75],[-6505,1876]]]
]
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
function untouched(h){
 return !installed(h)&&h.rim?.length===1&&!h.doors?.length&&
   [h.detailTier,h.coverageTier].every(v=>v==null||v===4)&&
   !['part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight',
    'colonnade','mappedCanopy','mappedPost','entryId','hidden','lift','tiered','claimed',
    'owner','reserved','anchor','plan','residence','reconstruction'].some(k=>h[k])
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,offsets] of sites){
  const pins=offsets.map(([a,b])=>frame.position(37.867+a/1e7,-122.259+b/1e7))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const ring=h.rim?.[0]
   if(!ring||ring.length<pins.length||ring.length>pins.length+1)continue
   const p=pins.map(v=>ring.find(q=>distance(v,q)<.85))
   if(p.every(Boolean)&&new Set(p).size===pins.length&&ring.every(q=>p.some(v=>distance(q,v)<.1)))hits.push({cell,h,p})
  }
  if(hits.length!==1||!untouched(hits[0].h))continue
  const {cell,h,p}=hits[0]
  if(id===431330566&&(h.entry||h.arrivalDoor||h.shape||h.roofHeight))continue
  const {height,draw,blockedAt}=id===431330566?haste(p):shell(p,id===186108889)
  replaceDefault(cell,h,{id:'southside/telegraph/'+id,height,draw,blockedAt})
 }
}

function shell(p,tall){
 const height=tall?14.8:5.15,front=tall?7:0
 const plaster='#e8e2d5',sage='#aaa68e',oxide='#a64739',iron='#464347',glass='#364750'
 const parts=[],lines=[],plants=[]
 p.forEach(([x,z],n)=>{
  const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
  const pos=(t,d)=>[x+c*t+s*d,z+s*t-c*d]
  const put=(t,d,y,w,h,b,col)=>{
   const [a,k]=pos(t,d)
   parts.push([a,y,k,w,h,b,-Math.atan2(s,c),col])
  }
  const band=(y,h,b,col)=>put(L/2,0,y,L+.025,h,b,col)
  const east=n===front, south=tall&&n===0, retail=east||south
  const bays=east?(tall?7:3):Math.round(L/3.6),w=L/bays
  const entry=k=>east?(tall?k===1||k===5:k===1):south?k===3||k===9:tall&&n===4&&k===1
  const base=tall?4.65:4.35
  for(let k=0;k<bays;k++){
   const t=w*(k+.5),door=entry(k),a=t-w/2,b=t+w/2
   const solid=(l,r)=>{
    const [ax,az]=pos(l,0)
    lines.push([ax,az,c,s,r-l])
    put((l+r)/2,-.105,1.9,r-l,4.8,.22,retail?iron:sage)
   }
   if(door){
    solid(a,t-.87);solid(t+.87,b)
    for(const side of [-1,1])put(t+side*.9,-.51,1.46,.1,3.15,1.08,plaster)
    put(t,-.48,3.55,1.75,1.36,1.12,iron)
    put(t,-.48,2.86,1.78,.08,1.1,plaster)
   }else solid(a,b)
   if(retail){
    if(!door){
     put(t,.03,1.7,w-.26,2.65,.09,glass)
     put(t,.09,.32,w-.23,.5,.12,tall?'#987253':'#667968')
     put(t,.11,1.76,.055,2.5,.09,iron)
     for(let m=0;m<4;m++)put(t,.12,.83+m*.14,w-.3,.045,.055,'#a37959')
    }
    put(t,.05,3.57,w-.24,.78,.14,'#52616a')
    put(t,.15,3.56,.055,.83,.08,plaster)
    put(t,.15,3.1,w,.1,.16,plaster)
    put(a+.08,.09,1.95,.16,4.35,.3,tall?iron:plaster)
   }
  }
  band((base+4.2)/2,base-4.2,.32,retail?iron:sage)
  if(retail){
   put(L/2,.56,3.04,L,.085,1.18,'#8b9490')
   put(L/2,1.13,3.04,L,.095,.08,plaster)
  }
  if(tall){
   band((height+base)/2,height-base,.29,plaster)
   band(4.59,.33,.42,oxide)
   band(4.2,.51,.37,iron)
   for(let k=0;k<bays;k++){
    const t=(k+.5)*w,accent=east||south
    if(accent&&k%4!==0)put(t,.18,9.51,w+.01,9.55,.14,sage)
    for(let f=0;f<3;f++){
     const y=6.36+3.17*f,wide=k%3===1
     const mid=t+(wide?0:(k%2?.16:-.16)*w),width=wide?1.85:1.03
     put(mid,.285,y,width+.24,2.27,.19,accent?oxide:'#b8b1a0')
     put(mid,.39,y,width,2.04,.09,iron)
     put(mid,.445,y,width-.13,1.92,.04,f===2?'#506176':glass)
     put(mid,.49,y+.28,width,.063,.08,plaster)
     if(wide)put(mid,.49,y,.064,2,.07,plaster)
     put(mid,.425,y-1.1,width+.31,.12,.38,plaster)
    }
   }
  }else band((height+base)/2,height-base,.34,'#89756b')
  band(height+.18,.44,.27,plaster)
  band(height+.43,.09,.42,iron)
  if(east&&tall){
   for(const t of [2.2,10.1,19.3])plants.push(pos(t,3.22))
   plants.push(pos(6.1,3.18))
  }
  if((tall&&(east||n===1))||(!tall&&east)){
   for(const t of [L*.28,L*.69]){
    put(t,-5,height+.36,2.1,.72,1.62,'#bbbcb5')
    put(t,-5,height+.75,1.32,.08,1.24,'#666a69')
   }
  }
 })
 function blockedAt(x,z){
  return lines.some(([a,b,c,s,l])=>{
   const d=Math.max(0,Math.min(l,(x-a)*c+(z-b)*s))
   return Math.hypot(x-a-c*d,z-b-s*d)<.19
  })||plants.slice(0,3).some(q=>distance(q,[x,z])<.17)
 }
 function draw(b,{box,tri,ground}){
  const base=b.base??ground(b.x,b.z)
  for(const [x,y,z,w,h,d,r,col] of parts)box(x,base+y,z,w,h,d,r,col)
  const faces=tall?[[0,1,5],[1,4,5],[1,2,4],[2,3,4],[5,6,7],[5,7,0]]:[[0,1,2],[0,2,3]]
  for(const [y,col] of [[height,'#dddcd2'],[.02,'#8a8176']]){
   const a=p.map(([x,z])=>[x,base+y,z])
   for(const [i,j,k] of faces)tri(a[i],a[k],a[j],col)
  }
  // Tapered street-tree forks and separated sprays. Keep the shop walk clear.
  plants.forEach(([x,z],i)=>{
   const y=ground(x,z),small=i===3,H=small?.84:6.1+i*.37
   const ring=(a,h,d,r,j)=>[x+a+r*Math.cos(j*Math.PI/3),y+h,z+d+r*Math.sin(j*Math.PI/3)]
   function stem(a,b,r,t,col){
    for(let j=0;j<6;j++){
     const A=ring(...a,r,j),B=ring(...a,r,j+1),C=ring(...b,t,j),D=ring(...b,t,j+1)
     tri(A,C,B,col);tri(B,C,D,col)
    }
   }
   if(!small){
    stem([0,0,0],[0,.43,0],.235,.14,'#66584b')
    stem([0,.43,0],[.09,2.45,0],.14,.105,'#776756')
   }
   for(let k=0;k<9;k++){
    const a=k*2.4+i,r=(small?.34:1.85)*(.55+.19*(k%3)),dx=r*Math.cos(a),dz=r*Math.sin(a),h=H*(.65+.033*k)
    if(!small){
     stem([.09,2.2+k*.024,0],[dx*.56,h*.82,dz*.56],.071,.04,'#756655')
     stem([dx*.56,h*.82,dz*.56],[dx,h,dz],.04,.009,'#766450')
    }
    for(let m=0;m<3;m++){
     const R=small?.18:.64,A=dx+R*.7*Math.cos(m*2.1),B=dz+R*.7*Math.sin(m*2.1)
     const color=['#627845','#778855','#50683f'][(k+i+m)%3]
     stem([A,h-R,B],[A,h+m*.12*R,B],.02,R,color)
     stem([A,h+m*.12*R,B],[A+.14*R,h+R,B],R,.01,color)
    }
   }
  })
 }
 return {height,draw,blockedAt}
}

// 431330566. Esri 37.8662,-122.25938 and July 2025 Haste panorama
// (tony tran). Inferred height, rear lights, entry position behind cypress.
function haste(p){
 const [x,z]=p[1], [u,v]=p[2], W=distance(p[1],p[2]), D=distance(p[1],p[0])
 const c=(u-x)/W,s=(v-z)/W, yaw=-Math.atan2(s,c)
 const at=(a,d)=>[x+c*a+s*d,z+s*a-c*d]
 const gate=W-3,tree=W*.5,cream='#e0d5c1',rail='#474652',pane='#34404b'
 const height=8.65
 function blockedAt(X,Z){
  const a=(X-x)*c+(Z-z)*s,d=(X-x)*s-(Z-z)*c
  if(Math.hypot(a-tree,d+1.55)<.32)return true
  if(a<-.16||a>W+.16)return false
  if(d>=-.16&&d<=D+.16&&(a<.16||a>W-.16||d>D-.16))return true
  if(Math.abs(a-gate)<.86)return false
  return Math.abs(d)<.16||Math.abs(d+2.55)<.11&&a>3.55||
    Math.abs(a-3.55)<.1&&d<0&&d> -2.55
 }
 function draw(b,{box,tri,ground}){
  const base=b.base??ground(b.x,b.z)
  function put(a,d,y,w,l,h,col){
   const [X,Z]=at(a,d)
   box(X,base+y,Z,w,h,l,yaw,col)
  }
  put(W/2,D/2,.015,W,D,.03,'#928879')
  for(const a of [0,W]){
   put(a,D/2,height/2,.22,D,height,cream)
   for(let j=0;j<8;j++)for(const y of [3.75,6.68]){
    const d=2+j*(D-4)/7
    put(a,d,y,.28,1.46,1.54,pane)
    put(a,d,y,.32,.063,1.56,'#ebe7df')
    put(a,d,y-.8,.4,1.58,.08,'#afa899')
   }
  }
  put(W/2,D,height/2,W,.23,height,cream)
  for(let j=0;j<4;j++)for(const y of [3.75,6.68])
   put((j+.5)*W/4,D,y,1.58,.3,1.5,pane)
  put(W/2,0,5.52,W,.3,6.26,cream)
  put(gate+1+(W-gate-1)/2,0,1.2,W-gate-1,.26,2.4,cream)
  put((gate-1)/2,0,1.2,gate-1,.26,2.4,cream)
  for(const a of [gate-1,gate+1])put(a,.48,1.2,.15,1.15,2.4,rail)
  put(gate,.48,2.34,2,1.15,.12,rail)
  put(1.77,-.18,1.15,3.32,.12,2.3,'#242127')
  for(let j=0;j<17;j++)put(.22+.195*j,-.28,1.14,.038,.045,2.28,rail)
  for(const a of [1.42,W-1.43]){
   put(a,-.36,5.15,2.75,.78,5.62,cream)
   for(const y of [4.06,6.94]){
    put(a,-.77,y,1.94,.1,1.94,pane)
    for(const t of [-.97,-.32,.32,.97])put(a+t,-.85,y,.056,.08,2,'#eae8e0')
    put(a,-.86,y+.58,2,.06,.05,rail)
    put(a,-.84,y-1,2.14,.24,.11,'#aba799')
   }
  }
  for(const y of [8.13,8.49])put(W/2,D/2,y,W+.31,D+.32,.15,'#777468')
  put(W/2,D/2,8.3,W+.12,D+.12,.25,'#999687')
  put(.95,13,8.88,1.9,2.9,.72,'#b6afa0')
  for(const [lo,hi] of [[3.55,gate-.93],[gate+.93,W]]){
   for(const a of [lo,hi])put(a,-2.55,1.21,.09,.09,2.42,rail)
   for(const y of [.11,2.38])put((lo+hi)/2,-2.55,y,hi-lo,.09,.075,rail)
   for(let a=lo+.16;a<hi;a+=.17)put(a,-2.55,1.2,.035,.035,2.31,rail)
  }
  put(3.55,-1.27,.37,.17,2.54,.74,'#868174')
  put(tree,-1.55,.11,2.55,1.42,.22,'#695441')
  const point=(a,y,d)=>{const [X,Z]=at(tree+a,d-1.55);return [X,base+y,Z]}
  function taper(A,B,r,R,col){
   const rim=([a,y,d],q,k)=>point(a+q*Math.cos(k*Math.PI/3),y,d+q*Math.sin(k*Math.PI/3))
   for(let k=0;k<6;k++){
    const l=rim(A,r,k),m=rim(A,r,k+1),n=rim(B,R,k)
    tri(l,n,m,col);tri(m,n,rim(B,R,k+1),col)
   }
  }
  taper([0,0,0],[.1,5,0],.32,.08,'#574537')
  for(let j=0;j<21;j++){
   const a=j*2.4,h=2+j*.21,k=1.3+.3*Math.sin(j)
   const t=k*Math.cos(a),d=.48*Math.sin(a)
   taper([.06,h*.66,0],[t,h,d],.095,.025,'#534534')
   for(let m=-1;m<=1;m++){
    const q=t+m*.43,y=h+.37*Math.cos(j+m)
    const tip=[q*1.42,y+1.31+.24*Math.sin(a+m),d*1.4]
    taper([t,h-.4,d],tip,.042,.009,'#554438')
    for(let n=0;n<5;n++){
     const f=n*.19,bend=Math.sin(a*7+m*2+n*4)
     const X=q*(.82+.64*f)+bend*.23,Y=y+.07+f*1.54,Z=d+.31*Math.cos(a+m+n*4)
     const rad=.35-.13*f+.045*bend
     const col=['#3c562e','#577042','#405932','#627943'][(j+n+m+1)%4]
     taper([X-.09,Y-.34,Z],[X,Y,Z],.06,rad,col)
     taper([X,Y,Z],[X+q*.18,Y+.43+.15*bend,Z+.11],rad,.032,col)
    }
   }
  }
 }
 return {height,draw,blockedAt}
}

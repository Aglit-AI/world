// East Shattuck. OSM contributors, ODbL, ways 315996907 and 315996905.
// Maps aerial 37.86803,-122.26745 and March 2025 median panorama facing 82°.
// Inferred heights, arch radii, concealed doors, rear elevations and roof equipment.
// Existing public sidewalk, median planting and trees remain in the street layer.
import {replaceDefault,installed} from '../outline.js'
const rows=[
 [315996907,37.868187,-122.2675665,37.8680903,-122.2675541,28.2],
 [315996905,37.8680841,-122.2675729,37.868006,-122.2675609,30.3]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,end,east,depth] of rows){
  const [x,z]=frame.position(lat,lon),[u,v]=frame.position(end,east)
  const width=Math.hypot(u-x,v-z),c=(u-x)/width,s=(v-z)/width
  const local=([a,b])=>[(a-x)*c+(b-z)*s,(a-x)*s-(b-z)*c]
  const matches=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(!h.rim?.[0]?.length)continue
   const pts=h.rim[0].map(local),U=pts.map(p=>p[0]),V=pts.map(p=>p[1])
   if(Math.abs(Math.min(...U))<1.65&&Math.abs(Math.max(...U)-width)<1.65&&
      Math.abs(Math.min(...V))<3&&Math.abs(Math.max(...V)-depth)<2.5)matches.set(h,cell)
  }
  if(matches.size!==1)continue
  const [[h,cell]]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.plan||h.model||
   h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
   h.mappedPost||h.entryId||h.claimed||h.owner||h.reserved||h.hold||h.doors?.length||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const tile=way===315996907,H=tile?8.65:6.45,D=depth,W=width,yaw=-Math.atan2(s,c)
  const doors=(tile?[.15,.85]:[.36,.65]).map(p=>W*p)
  const at=(a,d)=>[x+c*a+s*d,z+s*a-c*d]
  function blockedAt(X,Z){
   const [a,d]=local([X,Z])
   if(a<0||a>W||d<0||d>D)return false
   if(a<.19||a>W-.19||d>D-.2)return true
   return doors.some(k=>Math.abs(d-3.2)<.1&&Math.abs(k-a)<1.14 ||
     Math.abs(d-.96)<.1&&Math.abs(k-a)>.55&&Math.abs(k-a)<.83)||
     d<.23&&!doors.some(k=>Math.abs(k-a)<.78)||
     d<1.1&&doors.some(k=>Math.abs(Math.abs(k-a)-.83)<.08)
  }
  function draw(b,{box,quad,ground}){
   // Inferred curb offsets, planting density and species from the median panorama.
   // Keep the continuous sidewalk and the gaps opposite each door untouched.
   function planting(a,d,tree,seed){
    const [X,Z]=at(a,d),y=ground(X,Z)
    const point=(p,h,q)=>[X+p,y+h,Z+q]
    function twig(A,B,r,t){
     const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz)
     const v=Math.hypot(dx,dy),u=[dy/v,-dx/v,0],w=[dz*dx/v/L,dz*dy/v/L,-v/L]
     const rim=(P,R,i)=>P.map((p,k)=>p+R*(u[k]*Math.cos(i*Math.PI/3)+w[k]*Math.sin(i*Math.PI/3)))
     for(let i=0;i<6;i++)quad(rim(A,r,i),rim(A,r,i+1),rim(B,t,i+1),rim(B,t,i),i%3?'#695243':'#826858')
    }
    function leaves(P,R,H,n){
     const ring=(i,j)=>{
      const f=i*Math.PI/4+n,h=j*Math.PI/4,l=R*Math.sin(h)*(1+.13*Math.sin(5*f+j))
      return [P[0]+l*Math.cos(f),P[1]+H*Math.cos(h),P[2]+l*Math.sin(f)]
     }
     for(let j=0;j<4;j++)for(let i=0;i<8;i++)
      quad(ring(i,j),ring(i+1,j),ring(i+1,j+1),ring(i,j+1),
        ['#637e40','#507436','#345831','#25452d'][Math.min(3,j+(i%3===0?1:0))])
    }
    if(!tree){
     leaves(point(0,.35,.06*Math.sin(seed)),.81,.44+.06*Math.cos(seed),seed)
     leaves(point(.18,.51,-.08),.59,.35+.08*Math.sin(seed),seed+1)
     return
    }
    const fork=point(.16,2.65,-.08)
    twig(point(0,-.08,0),point(.04,.44,0),.31,.19)
    twig(point(.04,.44,0),fork,.19,.145)
    for(let n=0;n<6;n++){
     const angle=n*2.4+seed,k=Math.cos(angle),l=Math.sin(angle)
     const joint=point(k*.78,3.5+n*.32,l*.78)
     twig(fork,joint,.11,.073)
     for(const side of [-1,1]){
      const tip=point(k*1.45-l*side*.56,4.5+n*.34+side*.28,l*1.45+k*side*.56)
      twig(joint,tip,.07,.024)
      leaves(tip,.82,.85,angle+side)
     }
    }
    leaves(point(0,6.5,0),1.13,1.06,seed)
   }
   if(tile)planting(W-.22,-3.45,true,1)
   else planting(W-.34,-4.85,true,2)
   for(let m=0;m<5;m++){
    const a=1.12+m*1.72,d=tile?-17.9:-16.35
    const [X,Z]=at(a,d)
    box(X,ground(X,Z)+.025,Z,1.72,.075,1.54,yaw,'#63533d')
    // Clipped groups separated by open mulch, as seen from the median.
    const offsets=tile?[.1,1.26,2.42,3.65,7.05]:[.18,1.46,2.7,5.73,6.97]
    planting(1.12+offsets[m],d,false,m)
   }
   const put=(a,y,d,w,h,t,color,role)=>{
    const [X,Z]=at(a,d)
    box(X,b.base+y,Z,w,h,t,yaw,color,role)
   }
   const wall=tile?'#e0bf98':'#29282a',wood=tile?'#493128':'#19191d'
   const pane='#31434a',metal=tile?'#836651':'#d0c6af'
   for(const a of [.095,W-.095])put(a,H/2,D/2,.19,H,D,wall)
   put(W/2,H/2,D-.1,W,H,.2,wall)
   put(W/2,-.08,D/2,W,.16,D,'#a39788')
   put(W/2,H-.37,D/2,W,.22,D,'#85817a')
   put(W/2,3.88,D/2,W,.18,D,wood)
   put(W/2,3.62,.09,W,.54,.25,wood)
   // Separate glazed bays stop at the two walkable vestibules.
   let start=.18
   for(const k of [...doors,W+.65]){
    const stop=k-.83,span=stop-start,n=Math.max(1,Math.round(span/1.15))
    for(let r=0;r<n;r++){
     const w=span/n,a=start+w*(r+.5)
     put(a,.21,.14,w,.42,.25,wood)
     put(a,1.87,.17,w-.045,2.91,.05,pane,'pane')
     put(a-w/2,1.88,.07,.06,2.96,.12,metal)
     put(a,2.87,.08,w,.065,.12,metal)
    }
    start=k+.83
   }
   for(const k of doors){
    for(const side of [-1,1])put(k+side*.83,1.68,.56,.11,3.36,1.13,wood)
    put(k,2.98,.98,1.64,.73,.08,pane,'pane')
    put(k,2.59,.99,1.7,.1,.14,metal)
    // Visible glazed sidelights leave the centre of each entrance clear.
    for(const side of [-1,1]){
     put(k+side*.706,1.28,.96,.235,2.55,.055,pane,'pane')
     put(k+side*.575,1.28,.95,.052,2.56,.1,metal)
     put(k+side*.708,.21,.95,.24,.42,.09,wood)
    }
    put(k,1.89,3.2,2.28,3.8,.16,'#51433c')
    put(k,.016,1.52,1.58,.032,2.94,'#88796d')
    const [X,Z]=at(k,.98)
    b.doors.push({x:X,z:Z,normal:yaw,length:1.1,primary:k===doors[0]})
   }
   if(tile){
    put(W/2,4.46,.1,W,1.19,.26,wall)
    put(W/2,7.94,.1,W,1.42,.26,wall)
    put(W/2,3.96,-.11,W,.21,.55,wood)
    let left=0
    for(const k of [.315,.5,.685].map(p=>p*W)){
     const R=.79,l=k-R
     put((left+l)/2,6.14,.1,l-left,2.18,.26,wall)
     put(k,5.74,.24,2*R,1.4,.055,k===W*.5?'#91aeb7':'#635949','pane')
     for(let m=0;m<14;m++){
      const w=2*R/14,a=(m+.5)*w-R,rise=Math.sqrt(R*R-a*a)
      put(k+a,6.44+rise/2,.24,w,rise,.055,k===W*.5?'#a6bdc2':'#817560','pane')
      put(k+a,6.44+(R+rise)/2,.1,w,R-rise,.26,wall)
      put(k+a,6.44+rise,0,w,.09,.18,wood)
     }
     put(k,5.01,0,1.75,.12,.37,'#a57b60')
     put(k,6.44,.16,1.58,.07,.08,metal)
     put(k,5.45,.16,1.58,.06,.08,metal)
     for(const side of [-1,1])put(k+side*.76,5.74,.12,.07,1.42,.13,wood)
     left=k+R
    }
    put((W+left)/2,6.14,.1,W-left,2.18,.26,wall)
    for(let m=0;m<20;m++)put(W/2,8.15+m*.057,m*.18-.54,W+.41,.16,.21,m%2?'#8b4935':'#a85b41')
    for(let r=0;r<46;r++){
     const a=(r+.5)*W/46
     put(a,8.15,-.61,.18,.21,.27,r%3?'#994d37':'#b46446')
    }
    for(const a of [.11*W,.89*W]){
     put(a,6.07,-.08,.44,1.24,.24,wood)
     put(a,6.07,-.23,.27,.98,.1,'#d6ae79')
    }
    for(const a of [.315*W,.5*W,.685*W]){
     for(let n=-7;n<=7;n++)put(a+n*.14,7.36+.51*(1-Math.abs(n)/7),-.06,.145,.15,.15,'#cda783')
     for(const sign of [-1,1])put(a+sign*.8,5.73,.02,.08,1.45,.17,wood)
    }
    put(W/2,8.04,-.4,W+.43,.18,.42,wood)
   }else{
    put(W/2,5.12,.11,W,2.67,.3,wall)
    put(W/2,6.43,.1,W+.05,.11,.43,'#17181a')
    for(let m=0;m<32;m++){
     const a=W*.535+(m+.5)*W*.014
     const fabric=m%2?'#ece5d6':'#22232b'
     put(a,3.78,-.48,W*.014,.1,1.1,fabric)
     put(a,3.46,-1,W*.014,.62,.08,fabric)
    }
    put(W*.25,3.63,-.4,W*.46,.4,.87,'#192d43')
   }
   // Close the roof gap above the stepped eaves and the back of the fascia.
   put(W/2,H-.16,D/2,W,.13,D,'#918b82')
   put(W*.63,H+.03,D*.67,2.35,.65,1.74,'#aca9a0')
  }
  replaceDefault(cell,h,{id:'shattuck/'+way,height:H,draw,blockedAt})
 }
}

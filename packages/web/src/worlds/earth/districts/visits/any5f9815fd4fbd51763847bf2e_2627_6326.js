// Virginia Street. Preserve the two surveyed shells even if visits load alphabetically.
import {apply as exterior} from './bend4264G4_2627_6326.js'
// https://www.loopnet.com/Listing/2452-Virginia-St-Berkeley-CA/26089790/
// Two office suites per level at 2452. All partitions, fixtures, stair locations,
// upper levels of the north house and room uses there are conjectural.
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 exterior(data,frame,key,i,j)
 const houses=new Set()
 for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
 for(const [k,id] of ['virginia826209434','virginia826243094'].entries()){
  const hits=[...houses].filter(h=>h.campusArt?.id===id)
  if(hits.length!==1)continue
  const h=hits[0],a=h.campusArt
  if(h.hidden||!h.reconstruction||a.mapAt||a.walkAt||a.tickEntry||h.mountedFloor||h.interior||h.interiorMap||h.rooms?.length)continue
  const point=(u,v)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180)
  const [X,Z]=k?point(3030,3399):point(3019,3458)
  const [U,V]=k?point(3014,3402):point(3040,3454)
  const yaw=Math.atan2(Z-V,U-X),c=Math.cos(yaw),s=Math.sin(yaw),W=Math.hypot(U-X,V-Z)
  const at=(x,d)=>[X+c*x+s*d,Z-s*x+c*d]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const ring=h.rim[0].map(p=>local(...p))
  function inside(x,d){
   let yes=false
   for(let n=0,m=ring.length-1;n<ring.length;m=n++){
    const [l,t]=ring[m],[r,b]=ring[n]
    if((t>d)!==(b>d)&&x<l+(r-l)*(d-t)/(b-t))yes=!yes
   }
   return yes
  }
  const entry=k?[W*.22,0]:local(...sideEntry())
  function sideEntry(){
   const [x,z]=point(3048,3500),L=Math.hypot(x-U,z-V)
   return [U+3.4*(x-U)/L,V+3.4*(z-V)/L]
  }
  const [dx,dz]=at(...entry),rise=3.63,start=k?4.2:6,end=start+6
  const stair=k?5.95:8.12,left=k? .18:1.55,right=k?7.26:9.46,D=k?15.92:21.6
  const hall=k?2.45:4.2,edge=hall+1.95,cut=end+2.1
  const plans=[],parts=[],blocks=[[],[]],obstacles=[]
  for(let n=0;n<2;n++){
   const y=n*rise,label='F'+(n+1)
   const p={building:id,id:label,floorLabel:label+' · Inferred',revision:1,y,estimated:true,partial:true,
    source:'Virginia Street · inferred layout',rooms:[],features:[],doors:[],windows:[],glazingLines:[],footprints:[],furniture:[]}
   plans.push(p)
   const room=(name,l,r,t,b,kind='room')=>p.rooms.push({id:label+'-'+p.rooms.length,name,kind,x:l,z:-b,w:r-l,d:b-t})
   function box(x,d,b,w,t,l,color,solid=false){
    parts.push([x,d,y+b+t/2,w,t,l,color])
    if(!solid)return
    blocks[n].push([x,d,w/2,l/2])
    obstacles.push([x,y+b,-d,w,t,l])
    p.footprints.push({kind:t>1.8?'partition':'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,-d+v*l/2])})
   }
   const wall=(l,r,d)=>box((l+r)/2,d,0,r-l,rise-.1,.12,'#e8dfcd',true)
   const divider=(x,t,b)=>box(x,(t+b)/2,0,.12,rise-.1,b-t,'#d7e0d6',true)
   const door=(x,d)=>{
    p.doors.push([x,-d,1.46,0])
    for(const f of [-1,1])box(x+.76*f,d,0,.08,2.45,.2,'#80573c')
    box(x,d,2.42,1.6,rise-2.52,.14,'#dacbb6')
   }
   room(k?(n?'Reading room':'Living room'):'Suite '+(2*n+1),left,right,.12,start-1)
   room('Passage',hall,edge,start-1,cut,'hall')
   room('Stairs',edge,right,start-1,cut,'stairs')
   room(k?'Study':'Records',left,hall,start-1,cut-3)
   room('Restroom',left,hall,cut-3,cut)
   room(k?(n?'Bedroom':'Kitchen'):'Suite '+(2*n+2),left,right,cut,D)
   const mid=(hall+edge)/2
   for(const d of [start-1,cut]){
    wall(left,mid-.73,d);wall(mid+.73,right,d);door(mid,d)
   }
   wall(left,hall,cut-3)
   divider(hall,start-1,start-.58);divider(hall,start+.94,cut-2.24);divider(hall,cut-.76,cut)
   for(const d of [start+.18,cut-1.5])p.doors.push([hall,-d,0,1.48])
   p.features.push({id:label+'-wc',name:'Restroom',kind:'restroom',x:hall-1,z:1.5-cut,to:[]})
   box(left+.64,cut-.55,0,.62,.45,.76,'#fffaf3',true)
   box(left+.64,cut-.26,.45,.6,.42,.22,'#f9f6ef')
   box(left+.35,cut-2.4,.72,.64,.18,.7,'#eef6f4',true)
   for(const d of [1.1,D-1.15]){
    const x=k?right-1.45:left+1.5
    box(x,d,0,2,.72,.74,'#78533d',true)
    box(x,d,.72,2.1,.08,.84,'#c69967')
    box(x,d,.8,.7,.04,.42,'#faf1d7')
    for(const f of [-1,1])box(x+f*.78,d,.8,.18,.21,.3,'#406664')
   }
   for(const center of k?[W*.68]:[W*.23,W*.77])for(const q of [-1,0,1]){
    const x=center+q*(k? .97:.91),r=k? .425:q? .31:.505
    p.glazingLines.push([x-r,0,x+r,0])
   }
   if(k)p.glazingLines.push(n?[entry[0]-.325,0,entry[0]+.325,0]:[.18,0,.6,0])
   if(!n){
    p.doors.push([entry[0],-entry[1],1.66,k?0:Math.PI/2])
    p.features.push({id:id+'-entry',name:'Virginia Street',kind:'exit',x:entry[0],z:-entry[1],publicEntry:true,outdoors:true,to:[]})
   }
   p.features.push({id:'flight',kind:'stairs',name:'Stairs',x:stair,z:n?-end-.5:-start+.5,to:[n?'F1':'F2']})
   const slab=(l,r,t,b)=>box((l+r)/2,(t+b)/2,-.13,r-l,.15,b-t,'#b99370')
   if(n){
    slab(left,right,.12,start);slab(left,right,end,D)
    slab(left,stair-.85,start,end);slab(stair+.85,right,start,end)
   }else slab(left,right,.12,D)
   for(const f of [-1,1]){
    const x=stair+f*.88
    box(x,start+3,0,.085,n?1.04:.1,6,'#764f36',true)
    if(!n)for(let m=0;m<22;m++){
     const d=start+(m+.5)*6/22,b=rise*(m+1)/22
     if(f===1)box(stair,d,0,1.68,b,6/22+.001,'#a67c53')
     box(x,d,b,.05,.98,.05,'#49403a')
     box(x,d,b+.94,.095,.1,.29,'#754b32')
    }
   }
   if(n)box(stair,start-.06,0,1.84,1.04,.1,'#734f36',true)
  }
  let base,datum,level=0
  const flight=(x,d)=>Math.abs(x-stair)<.84&&d>=start&&d<=end
  const support=(x,d)=>rise*(flight(x,d)?(d-start)/6:level)
  const shell=h.reconstruction
  h.reconstruction=(b,kit)=>{
   shell(b,kit)
   if(!kit.visualOnly){base=b.base;datum=kit.ground(dx,dz)}
   for(const [x,d,y,w,t,l,color] of parts){
    const [u,v]=at(x,d)
    kit.box(u,b.base+y,v,w,t,l,yaw,color)
   }
  }
  h.campusArt={...a,door:{x:dx,z:dz,length:1.66,normal:yaw+(k?0:Math.PI/2),primary:true},
   tickEntry(u,v){
    const [x,d]=local(u,v)
    if(!inside(x,d))level=0
    else if(flight(x,d))level=Number(d>start+3)
   },
   walkAt(u,v){
    const [x,d]=local(u,v)
    if(base!=null&&inside(x,d))return base+support(x,d)
   },
   blockedAt(u,v){
    if(a.blockedAt(u,v))return true
    const [x,d]=local(u,v)
    if(!inside(x,d))return false
    if(level&&(x<left||x>right||d<.15||d>D))return true
    if(!level&&Math.abs(x-stair)<.85&&d>end&&d<end+.16)return true
    return blocks[level].some(([l,t,w,b])=>Math.abs(x-l)<w&&Math.abs(d-t)<b)
   },
   mapAt(u,v,height){
    const [x,d]=local(u,v)
    if(base==null||!inside(x,d)||Math.abs(height+datum-base-support(x,d))>1.9)return
    const p=plans[level],room=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d)
    return {name:'Virginia Street · inferred',plans,id:p.id,x,z:-d,room:room?.name??'Passage',obstacles,planAngle:-yaw,outline:true}
   }}
  h.detailTier=0
 }
}

// OpenStreetMap contributors (ODbL), way 819914950. Esri World Imagery
// 19/202485/84085: east street, grey hip. One level, all rooms, access,
// finishes and windows inferred. No surveyed plan. 819915593 held separately.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const [X,Z]=frame.position(37.8631742,-122.2628503)
 const [U,V]=frame.position(37.8630879,-122.262835)
 const W=Math.hypot(U-X,V-Z),c=(U-X)/W,s=(V-Z)/W,yaw=-Math.atan2(s,c)
 const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
 const local=(u,v)=>[(u-X)*c+(v-Z)*s,(v-Z)*c-(u-X)*s]
 const D=15.65,B=5.9,H=W+1.98,m=W/2
 const rim=[[0,0],[W,0],[W,B],[H,B],[H,D],[0,D]]
 const hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||h.rim[0].length!==6)continue
  const ring=h.rim[0].map(p=>local(...p))
  if(rim.every(([x,z])=>ring.some(([u,v])=>Math.hypot(x-u,z-v)<.9)))hits.push([cell,h])
 }
 if(hits.length!==1)return
 const [cell,h]=hits[0]
 if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor entry plan campusArt'.split(' ').some(k=>h[k]))return
 const id='berkeley/819914950',parts=[],walls=[]
 const plan={building:id,id:'1',floorLabel:'1',estimated:true,partial:true,trainingEligible:false,
  revision:1,y:0,rooms:[],doors:[[m,0,1.7,0]],windows:[],glazingLines:[],footprints:[],features:[],furniture:[]}
 const add=(x,z,w,d,y,t,color)=>parts.push({x,z,w,d,y,t,color})
 const trim='#eee4cd',sage='#84958c',oak='#a37955'
 function wall(x,z,w,d,color=sage){
  walls.push([x,z,w,d])
  add(x,z,w,d,0,3.25,color)
  const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
  plan.footprints.push({kind:'partition',points:[[a,l],[b,l],[b,r],[a,r]]})
 }
 const side=(m-.85)/2
 wall(side,0,2*side,.18);wall(W-side,0,2*side,.18)
 add(m,0,1.7,.18,2.43,.82,sage)
 wall(0,D/2,.18,D);wall(W,B/2,.18,B);wall((H+W)/2,B,H-W,.18)
 wall(H,(B+D)/2,.18,D-B);wall(H/2,D,H,.18)
 for(const x of [m-.88,m+.88])add(x,0,.13,.29,0,2.48,trim)
 add(m,0,1.98,.32,2.42,.14,trim)
 function sash(x,z,vertical){
  const pane=(a,y,w,t,color)=>add(x+(vertical?0:a),z+(vertical?a:0),vertical?.23:w,vertical?w:.23,y,t,color)
  pane(0,.85,1.72,1.69,trim)
  for(const a of [-.39,.39])for(const y of [.95,1.72])
   add(x+(vertical?0:a),z+(vertical?a:0),vertical?.25:.72,vertical?.72:.25,y,.7,'#486170')
  if(!z)plan.windows.push({x,width:1.72})
  else plan.glazingLines.push(vertical?[x,z-.86,x,z+.86]:[x-.86,z,x+.86,z])
 }
 for(const x of [side,W-side])sash(x,0,false)
 for(const z of [2.6,7.7,13.4])sash(0,z,true)
 sash(W,2.6,true);sash(H,8,true);sash(H,13,true)
 for(const x of [2.2,8.3])sash(x,D,false)
 const L=m-1,R=m+1
 function room(name,x,z,w,d){
  plan.rooms.push({name,x,z,w,d,kind:'room',id:id+'/'+plan.rooms.length})
 }
 room('Living room',0,0,W,B)
 room('Hall',L,B,2,D-B)
 for(const [x,a,b,name] of [[L,B,9.25,'Bathroom'],[L,9.25,D,'Bedroom'],[R,B,10.6,'Kitchen'],[R,10.6,D,'Dining room']]){
  const left=x===L,start=left?0:R,w=left?L:H-R,mid=(a+b)/2,len=(b-a-1.4)/2
  room(name,start,a,w,b-a)
  wall(start+w/2,a,w,.12,trim)
  for(const z of [a+len/2,b-len/2])wall(x,z,.12,len,trim)
  plan.doors.push([x,mid,0,1.4])
 }
 plan.doors.push([m,B,2,0])
 add(1.1,6.5,1.85,.88,0,.5,'#eeeae1')
 add(2.9,8.78,1.1,.65,0,.82,'#d4dcd9')
 add(H-.49,8.25,.78,4.3,0,.91,oak)
 add(1.5,12.7,1.72,2.2,0,.52,'#75899a')
 for(const [x,z,w,d] of [[W/2,B/2,W,B],[H/2,(D+B)/2,H,D-B]]){
  add(x,z,w,d,-.24,.24,oak)
  add(x,z,w+.56,d+.56,3.22,.18,trim)
 }
 const inside=(x,z)=>z>=0&&z<=D&&x>=0&&x<=(z<B?W:H)
 let floor
 function blockedAt(u,v){
  const [x,z]=local(u,v)
  return walls.some(([a,b,w,d])=>Math.abs(x-a)<=w/2+.035&&Math.abs(z-b)<=d/2+.035)
 }
 function draw(b,{box,ground,tri}){
  const y=ground(...at(m,0))
  floor=y
  for(const p of parts){
   const [u,v]=at(p.x,p.z)
   box(u,y+p.y+p.t/2,v,p.w,p.t,p.d,yaw,p.color)
  }
  const point=(x,z,t)=>{const [u,v]=at(x,z);return [u,y+t,v]}
  const corners=rim.map(([x,z])=>point(x,z,3.4))
  const a=point(m,4.5,5.36),b1=point(m,10.8,5.36)
  // Keep the re-entrant eave out of the front hip.
  for(const [k,r] of [a,a,b1,b1,b1,b1].entries())
   tri(corners[k],r,corners[(k+1)%6],k%2?'#65645f':'#77766e')
  tri(corners[2],a,b1,'#65645f');tri(corners[0],b1,a,'#65645f')
 }
 const house=replaceDefault(cell,h,{id,height:5.36,draw,blockedAt})
 house.detailTier=0
 house.campusArt.walkAt=(u,v)=>inside(...local(u,v))?floor:undefined
 house.campusArt.mapAt=(u,v)=>{
  const [x,z]=local(u,v)
  if(!inside(x,z))return
  const room=plan.rooms.find(r=>x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.d)
  return {building:id,name:'Berkeley (estimated)',id:'1',plans:[plan],x,z,room:room?.name||'Hall',
   planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
 }
}

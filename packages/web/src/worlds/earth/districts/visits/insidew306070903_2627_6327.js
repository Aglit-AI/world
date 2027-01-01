// EFTO-4512. Inferred one-storey layouts. Only 2345's 2 bed/1 bath
// count supported by Friends Real Estate search snippet:
// https://www.google.com/search?q=2343+2345+2347+Ellsworth+Berkeley+floor+plan
const sites=[[306070903,2708,1941,2,15,29,-5],
 [306070914,2711,1958,2,14,29,-5],[306070912,2713,1974,2,14,29,-4]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,u,v,a,b,p,q] of sites){
  const id='ellsworth/'+way,hits=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
   if(h.campusArt?.id===id)hits.add(h)
  if(hits.size!==1)continue
  const [host]=hits,src=host.campusArt,draw=host.reconstruction
  if(!draw||!src.blockedAt||src.mapAt||src.door||src.interior||src.tickEntry||
     host.hidden||host.plan||host.doors?.length||host.levels!==1)continue
  const scale=frame.span/4096,X=(i-frame.ox)*frame.span+u*scale,Z=(j-frame.oz)*frame.span+v*scale
  const W=Math.hypot(a,b)*scale,D=Math.hypot(p,q)*scale
  const c=a*scale/W,s=b*scale/W,yaw=-Math.atan2(s,c)
  const local=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
  const left=way===306070912,door=W*(left?.155:.845),hall=.31*W
  const wide=W-hall,start=left?hall:0,edge=left?hall:wide
  const rooms=[],doors=[[door,-1.38,1.3,0]],windows=[],walls=[],items=[]
  const room=(name,kind,x,z,w,d)=>rooms.push({id:id+'/'+rooms.length,name,kind,x,z,w,d})
  const wall=(x,z,w,d)=>walls.push([x,0,z,w,2.95,d])
  room('Entry hall','hall',left?0:wide,-D,hall,D-1.38)
  const two=way===306070914
  const bands=[['Living room','living',two?.24:.33],['Kitchen','kitchen',two?.41:.55],
    ...(two?[['Bedroom 2','bedroom',.61]]:[]),['Bathroom','bathroom',two?.77:.72],['Bedroom','bedroom',1]]
  let l=0
  for(const [name,kind,end] of bands){
   const r=end*D,center=(l+r)/2,len=(r-l-1.18)/2
   room(name,kind,start,-r,wide,r-l)
   if(l){
    wall(start+wide/2,-l,wide,.1)
    for(const sign of [-1,1])wall(edge,-center+sign*(len+1.18)/2,.1,len)
    doors.push([edge,-center,1.18,Math.PI/2])
   }
   const x=left?W-.8:.8
   if(kind==='bedroom')items.push([x,-center,1.26,.42,2,'#a97653'],
    [x,-center,1.22,.55,1.94,'#769597'],[x,-center-.67,1,.64,.44,'#fff1d9'])
   if(kind==='bathroom')items.push([x,-center,1.12,.52,1.45,'#d7e7df'],[x,-center,.91,.54,1.22,'#81b5bb'])
   if(kind==='kitchen')items.push([x,-center,.86,.86,r-l-.35,'#bd9166'],[x,-center,.9,.92,r-l-.3,'#ede1cb'])
   l=r
  }
  for(const x of [0,W])for(let n=0;n<4;n++)windows.push([x,-2.7-n*(D-4)/4,1.23,Math.PI/2])
  const plan={building:id,id:'1',floorLabel:'1 · inferred',revision:1,partial:true,estimated:true,
   trainingEligible:false,y:0,rooms,doors,windows,features:[],footprints:[],furniture:[]}
  const art={...src},h={...host,campusArt:art}
  // The street map looks up a floor from its recessed sill.
  art.entryId=id+'/ellsworth'
  art.door={x:X+c*door+s*1.38,z:Z+s*door-c*1.38,normal:yaw,
   length:1.3,primary:true,id:art.entryId,thresholdDepth:1.38}
  art.blockedAt=(x,z)=>{
   if(src.blockedAt(x,z))return true
   const [m,n]=local(x,z)
   return walls.some(([a,,b,w,,d])=>Math.abs(m-a)<w/2+.04&&Math.abs(n-b)<d/2+.04)
  }
  h.reconstruction=(building,k)=>{
   draw(building,k)
   const base=building.base??k.ground(X,Z)
   const box=(x,z,w,H,d,color,y=0)=>k.box(X+c*x-s*z,base+y+H/2,Z+s*x+c*z,w,H,d,yaw,color)
   box(W/2,-(D+1.38)/2,W-.2,.05,D-1.38,'#bb916e',-.05)
   box(start+wide/2,-.72,wide-.15,.05,1.32,'#bb916e',-.05)
   for(const [x,,z,w,H,d] of walls)box(x,z,w,H,d,'#e6dac2')
   for(const item of items)box(...item)
  }
  art.mapAt=(x,z,y)=>{
   const [m,n]=local(x,z)
   if(y<-.75||y>4)return
   const room=rooms.find(r=>m>=r.x&&m<=r.x+r.w&&n>=r.z&&n<=r.z+r.d)
   if(room)return {building:id,id:'1',name:'Ellsworth · inferred',x:m,z:n,plans:[plan],room:room.name,
    planAngle:-yaw,outline:true,partial:true,trainingEligible:false,obstacles:walls}
  }
  for(const cell of data.cells.values())if(cell.houses.includes(host))
   cell.houses=cell.houses.map(o=>o===host?h:o)
 }
}

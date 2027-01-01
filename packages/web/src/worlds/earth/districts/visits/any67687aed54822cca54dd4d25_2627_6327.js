// OSM contributors, ways 186108889 and 43047363, via durantBuildings.
// Match the Telegraph shell only. All interior partitions, uses, floor heights
// and stair positions are illustrative, not surveyed apartment or access plans.
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const houses=new Set()
 for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
 for(const way of [186108889,43047363]){
  const hosts=[...houses].filter(h=>h.campusArt?.id==='southside/telegraph/'+way)
  if(hosts.length===1)fit(hosts[0],way,frame)
 }
}
function fit(h,way,frame){
 const art=h.campusArt,shell=h.reconstruction,tall=way===186108889
 if(h.detailTier!==1||!shell||!art.blockedAt||art.mapAt||art.walkAt||art.tickEntry||h.mountedFloor||h.hidden)return
 const ring=h.rim[0]
 function pin(a,b){
  const [x,z]=frame.position(37.867+a/1e7,-122.259+b/1e7)
  return ring.find(([u,v])=>Math.hypot(x-u,z-v)<.85)
 }
 const A=tall?pin(-6505,1876):pin(-5464,1666),B=tall?pin(-9065,2400):pin(-6505,1876)
 if(!A||!B||tall&&(!pin(-8402,-663)||!pin(-8287,239)))return
 const [X,Z]=A,yaw=Math.atan2(Z-B[1],B[0]-X),c=Math.cos(yaw),s=Math.sin(yaw)
 const at=(u,d)=>[X+c*u+s*d,Z-s*u+c*d]
 const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 const W=local(...B)[0],D=Math.max(...ring.map(p=>local(...p)[1]))
 if(Math.abs(W-(tall?28.8:11.7))>1||Math.abs(D-(tall?42.7:17.4))>1)return
 const inside=(u,d)=>u>0&&u<W&&d>0&&d<D&&(!tall||u>17.35||d<17.3||d>25.5)
 const heights=tall?[0,4.65,7.82,10.99]:[0],parts=[],plans=[],obstacles=[],hits=[]
 const entries=tall?[[1.5*W/7,0],[5.5*W/7,0],[W,D*3.5/12],[W,D*9.5/12],local(...pin(-8402,-663)).map((v,k)=>v*.25+local(...pin(-8287,239))[k]*.75)]:[[W/2,0]]
 const stairs=tall?[19.5,21.6,23.7]:[]
 for(const [n,y] of heights.entries()){
  const id=String(n+1),blocks=[],H=tall?(n?3.03:4.51):4.7
  hits.push(blocks)
  const p={id,building:art.id,y,floorLabel:id+' · Inferred',estimated:true,partial:true,
   source:'OSM '+way+' and Telegraph exterior. Interior inferred.',rooms:[],doors:[],features:[],windows:[],glazingLines:[],footprints:[],furniture:[]}
  plans.push(p)
  // Street elevations use the host's alternating wide and offset panes.
  for(const side of (tall?[0,1]:[0])){
   const count=side?Math.round(D/3.6):tall?7:3,bay=(side?D:W)/count
   for(let k=0;k<count;k++){
    if(!n&&(side?k===3||k===9:tall?k===1||k===5:k===1))continue
    const wide=k%3===1,t=(k+.5+(n&&!wide?(k%2?.16:-.16):0))*bay
    p.windows.push([side?W:t,side?t:0,n?(wide?1.85:1.03):bay-.26,side?Math.PI/2:0])
   }
  }
  function room(name,x,z,w,d,kind='room'){
   p.rooms.push({id:id+'-'+p.rooms.length,name,kind,x,z,w,d})
  }
  function box(x,z,w,d,b,h,color,solid=false){
   if(w<=0||d<=0)return
   parts.push([...at(x,z),y+b+h/2,w,h,d,color])
   if(!solid)return
   blocks.push([x,z,w/2,d/2])
   obstacles.push([x,y+b,z,w,h,d])
   const l=x-w/2,r=x+w/2,t=z-d/2,f=z+d/2
   p.footprints.push({kind:h>2?'partition':'furniture',points:[[l,t],[r,t],[r,f],[l,f]]})
  }
  function slab(l,r,t,f){box((l+r)/2,(t+f)/2,r-l,f-t,-.13,.13,'#c8b59b')}
  if(n){
   slab(.3,17.5,.25,17.1);slab(.3,17.5,25.7,D-.25)
   slab(17.5,W-.25,.25,4);slab(17.5,W-.25,12,D-.25)
   const x=stairs[n-1]
   slab(17.5,x-.9,4,12);slab(x+.9,W-.25,4,12)
  }else entries.forEach(([x,z],k)=>{
   p.doors.push([x,z,1.74,k>=2?Math.PI/2:0])
   p.features.push({id:art.id+'-'+k,name:k<2?'Telegraph Avenue':k===4?'Court':'Haste Street',kind:'exit',x,z,outdoors:true,publicEntry:true,to:[]})
  })
  function suite(l,r,t,f,name,back=false){
   const m=(l+r)/2,z=back?t:f,d=back?f-.8:t+.8
   room(name,l,t,r-l,f-t)
   for(const x of [l,r])box(x,(t+f)/2,.12,f-t,0,H,'#b9c7bd',true)
   for(const x of [(l+m-.8)/2,(m+.8+r)/2])box(x,z,(r-l)/2-.8,.14,0,H,'#eadac7',true)
   box(m,z,1.6,.14,2.3,H-2.3,'#a78767')
   p.doors.push([m,z,1.6,0])
   if(name==='Bathroom'){
    box(l+.8,d,.63,.74,0,.46,'#f6f4ef',true)
    box(r-.46,d,.61,.85,0,.83,'#dae6e2',true)
    p.features.push({id:'wc-'+id+'-'+l,name,kind:'restroom',x:m,z:(t+f)/2,to:[]})
   }else if(name==='Bedroom'){
    box(l+1.35,d+(back?-.65:.65),1.65,2.22,0,.49,'#577d83',true)
    box(l+1.35,d,1.45,.46,.49,.13,'#fff1db')
   }else box(m,d,r-l-1,.72,0,1.04,'#886244',true)
  }
  const rear=tall?16.8:D-.35
  suite(.45,4,12.6,rear,'Bathroom',true)
  suite(4,10.35,12.6,rear,n?'Kitchen':'Stockroom',true)
  if(n){
   suite(.45,7,.36,6.2,'Bedroom');suite(7,14,.36,6.2,'Bedroom')
  }
  // https://studiokda.com/project/the-new-sequoia/ confirms dining below
  // student housing. https://www.kpaarch.com/2428-telegraph-avenue-berkeley-ca
  // documents the adjoining retail frontage, not current tenant identities.
  room(n?'Common room':tall?'Dining room':'Shop',0,0,tall?17.4:W,tall?17.4:D,'hall')
  if(tall&&!n){
   for(const x of [2.35,10.2,14.3]){
    for(const z of [2.7,6.1]){
     box(x,z,1.55,.84,.72,.09,'#ae7647',true)
     for(const side of [-1,1]){
      box(x+.57*side,z,.12,.54,0,.72,'#384148')
      box(x,z+side*.93,1.32,.4,0,.46,'#466561',true)
     }
    }
   }
  }
  box(2.2,8.6,2.7,1,0,.85,'#865938',true)
  box(2.2,8.6,2.82,1.1,.85,.09,'#d7b784')
  if(!tall)continue
  suite(.45,6, D-6,D-.4,n?'Bedroom':'Storage',true)
  suite(6,10,D-6,D-.4,'Bathroom',true)
  suite(10,16,D-6,D-.4,n?'Bedroom':'Staff room',true)
  room(n?'Lounge':'Rear shop',0,25.5,17.4,D-25.5,'hall')
  room('Stair hall',17.4,0,W-17.4,14,'hall')
  room('Gallery',17.4,14,W-17.4,D-14,'hall')
  for(const [k,x] of stairs.entries()){
   if(n!==k&&n!==k+1)continue
   p.features.push({id:'flight-'+k+'-'+id,name:n===k?'Stairs up':'Stairs down',kind:'stairs',x,z:n===k?4:12,to:[String(n===k?n+2:n)]})
   if(n!==k)continue
   const rise=heights[n+1]-y
   for(let j=0;j<26;j++){
    const a=(j+1)/26,b=4+8*(j+.5)/26
    box(x,b,1.8,8/26,rise*a-.2,.2,'#a57854')
    for(const side of [-.87,.87])box(x+side,b,.065,.32,rise*a+.93,.08,'#364948')
    if(j%5===0)for(const side of [-.87,.87])box(x+side,b,.06,.06,rise*a,1,'#364948')
   }
  }
 }
 let base,datum,level=0
 const primary=at(...entries[0])
 h.reconstruction=(b,kit)=>{
  shell(b,kit)
  const floor=b.base??kit.ground(b.x,b.z)
  if(!kit.visualOnly){base=floor;datum=kit.ground(...primary)}
  for(const [x,z,y,w,H,d,color] of parts)kit.box(x,floor+y,z,w,H,d,yaw,color)
 }
 function flight(u,d){
  if(d<4||d>12)return -1
  return stairs.findIndex((x,k)=>Math.abs(u-x)<.9&&(level===k||level===k+1))
 }
 function support(u,d){
  const k=flight(u,d)
  return k<0?heights[level]:heights[k]+(heights[k+1]-heights[k])*(d-4)/8
 }
 h.campusArt={...art,
  tickEntry(x,z){
   const [u,d]=local(x,z),k=flight(u,d)
   if(!inside(u,d))level=0
   else if(k>=0)level=k+Number(d>=8)
  },
  walkAt(x,z){
   const [u,d]=local(x,z)
   if(base!=null&&inside(u,d))return base+support(u,d)
  },
  blockedAt(x,z){
   if(art.blockedAt(x,z))return true
   const [u,d]=local(x,z)
   if(level&&u>-.2&&u<W+.2&&d>-.2&&d<D+.2&&
     (u<.35||d<.35||u>W-.35||d>D-.35||u<17.65&&d>17.05&&d<25.9))return true
   if(!inside(u,d))return false
   for(const [k,a] of stairs.entries()){
    if(level!==k&&level!==k+1)continue
    const dx=Math.abs(u-a)
    if(d>4&&d<12&&dx>.75&&dx<1.04)return true
    if(dx<1.04&&(level===k&&d>11.8&&d<12.15||level===k+1&&d>3.85&&d<4.2))return true
   }
   return hits[level].some(([a,b,w,l])=>Math.abs(u-a)<w+.09&&Math.abs(d-b)<l+.09)
  },
  mapAt(x,z,height){
   const [u,d]=local(x,z)
   if(base==null||!inside(u,d)||Math.abs(height+datum-base-support(u,d))>1.9)return
   const plan=plans[level],room=plan.rooms.find(r=>u>=r.x&&u<=r.x+r.w&&d>=r.z&&d<=r.z+r.d)
   return {name:(tall?'New Sequoia':'2426–2428 Telegraph')+' · Inferred',plans,id:plan.id,x:u,z:d,room:room?.name??'Passage',obstacles,planAngle:-yaw,outline:true}
  }}
 h.detailTier=0
}

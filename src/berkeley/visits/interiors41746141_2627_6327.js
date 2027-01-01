// Durant east · OSM contributors, ODbL (durantBuildings.js). Metres east
// along each sill, then inward. LoopNet 2515/2517, Yelp 2515½ and
// USmenuguide Cafe Durant show frontage/use, not surveyed interiors.
// Every partition, WC, landing and level assignment is inferred. No lift
// was verified. Stair symbols are study notes, never travel destinations.
const sites=[
 [41746141,9780,4089,10023,5982,'2515 · Market'],
 [41746134,11208,5737,11251,6118,'2515½ · Post office'],
 [41746138,10068,6359,10299,8127,'2517 · Café']
]
export function floorStudy(h,frame){
 const row=sites.find(([id])=>h.campusArt?.id==='southside/durant-east/'+id)
 if(!row||h.rim?.length!==1)return
 const [way,a,b,c,d,name]=row
 const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
 const near=([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.85)
 const A=near(point(a,b)),B=near(point(c,d))
 if(!A||!B)return
 const L=Math.hypot(B[0]-A[0],B[1]-A[1]),C=(B[0]-A[0])/L,S=(B[1]-A[1])/L
 const local=(x,z)=>[(x-A[0])*C+(z-A[1])*S,(x-A[0])*S-(z-A[1])*C]
 const world=(x,z)=>[A[0]+C*x+S*z,A[1]+S*x-C*z]
 const ring=h.rim[0].map(p=>local(...p)),D=Math.max(...ring.map(p=>p[1]))
 const post=way===41746134,west=way===41746141,split=L*.47
 if(post?L<2.8||L>4.5||D<13:L<13||L>19||D<(west?11:30))return
 const entries=post?[[L/2,1.85]]:west?[[split*.48,2.2],[split+1.65,1.52]]:[[2,1.65],[L*.57,2.35]]
 function floor(upper){
  const id=upper?'2':'1',y=upper?(west?3.85:4.05):0
  const rooms=[],features=[],doors=[],walls=[],glazingLines=[]
  const room=(name,x,z,w,d,kind='room')=>rooms.push({name,x,z,w,d,kind,inferred:true})
  const wall=(x,z,w,d)=>walls.push([x,z,w,d])
  const feature=(kind,x,z,name)=>features.push({kind,x,z,name,inferred:true})
  const edge=upper&&west?split:0
  const rear=D-(post?3.3:west?3.6:6)
  const left=post?Math.min(...ring.map(p=>p[0]))+1:edge+.4
  const right=L-.45,aisle=post?L/2:west?split+1.65:L*.57
  if(!upper){
   let cursor=0
   for(const [x,w] of entries){
    if(!post&&x-w/2-cursor>=1.25)glazingLines.push([cursor+.2,0,x-w/2-.2,0])
    cursor=x+w/2
    doors.push([x,0,w,0])
    features.push({kind:'entrance',publicEntry:true,name:'Durant Ave',x,z:0})
   }
   if(!post&&L-cursor>=1.25)glazingLines.push([cursor+.2,0,L-.2,0])
  }else{
   const bays=west?2:4,span=(L-edge)/bays
   for(let i=0;i<bays;i++)glazingLines.push([edge+i*span+.22,west ? .08:4.5,edge+(i+1)*span-.22,west ? .08:4.5])
  }
  if(post){
   room('Box lobby',.1,0,L-.35,rear)
   // Most of this parcel widens west behind the market.
   room('Counter hall',left,2,.1-left,rear-2)
   wall(.1,2.9,.12,1.8)
   doors.push([.1,4.7,0,1.8])
   wall(.1,(rear+5.6)/2,.12,rear-5.6)
  }else{
   if(!west&&upper)room('Terrace',.4,.3,right-.4,4.2,'terrace')
   const start=upper&&!west?4.5:0
   if(west&&!upper){
    room('Market',.4,0,split-.4,rear)
    wall(split,(rear-2)/2,.13,rear-2)
    doors.push([split,rear-1,0,2])
   }
   const startX=west?split:left
   room(upper?(west?'Studio':'Dining'):(west?'Shop':'Dining hall'),startX,start,right-startX,rear-start)
   const sx=right-1.25
   feature('stairs',sx,rear-1.8,'Possible stair')
   Object.assign(features.at(-1),{planOnly:true,id:'stair',to:[upper?'1':'2']})
   // The upper wall is glazed continuously. Do not invent terrace access.
  }
  const wc=post?left+2.6:right-2.65,end=D-.7
  const mid=post?wc-1.3:wc+1.32,service=post?aisle:Math.min(aisle,wc-1.1)
  room('WC',post?left:wc,rear,2.6,end-rear,'restroom')
  feature('restroom',mid,rear+1.3,'WC · inferred')
  room(post?'Sorting':upper?'Storage':'Prep',post?wc:left,rear,post?right-wc:wc-left,end-rear)
  wall(wc,(rear+end)/2,.13,end-rear)
  let last=left
  for(const x of [mid,service].sort((a,b)=>a-b)){
   const w=x-.7-last
   if(w>0)wall(last+w/2,rear,w,.13)
   doors.push([x,rear,1.4,0])
   last=x+.7
  }
  if(right>last)wall((last+right)/2,rear,right-last,.13)
  return {id,y,name:'Level '+id+' · inferred',rooms,doors,features,glazingLines,walls,
   // World paints footprints as solid obstacles, not floor outlines.
   footprints:walls.map(([x,z,w,d])=>({kind:'partition',points:[
    [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]
   ]})),
   outline:upper?[[edge,0],[L,0],[L,D-.28],[edge,D-.28]]:ring,inferred:true,planOnly:upper}
 }
 return {name,way,local,world,yaw:-Math.atan2(S,C),plans:post?[floor(false)]:[floor(false),floor(true)]}
}

// A directory inside each lobby. Never mount stairs through the existing slab.
export function directory(ctx,study){
 const {plans,name}=study
 ctx.fillStyle='#f8f3e6';ctx.fillRect(0,0,1080,920)
 ctx.fillStyle='#103e41';ctx.fillRect(0,0,1080,110)
 ctx.fillStyle='white';ctx.font='bold 46px sans-serif';ctx.textAlign='left'
 ctx.fillText(name,36,72)
 ctx.textAlign='center'
 plans.forEach((p,i)=>{
  const points=p.outline,xs=points.map(v=>v[0]),zs=points.map(v=>v[1])
  const left=Math.min(...xs),w=Math.max(...xs)-left,d=Math.max(...zs)
  const span=1080/plans.length,k=Math.min((span-80)/w,575/d)
  const mid=(i+.5)*span,X=x=>mid+(x-left-w/2)*k,Z=z=>478+(d/2-z)*k
  ctx.fillStyle='#103e41';ctx.font='bold 30px sans-serif'
  ctx.fillText(p.planOnly?'2   ·   Plan only':'1   ·   Durant Ave',mid,160)
  ctx.strokeStyle='#15494c';ctx.lineWidth=5;ctx.beginPath()
  points.forEach(([x,z],j)=>j?ctx.lineTo(X(x),Z(z)):ctx.moveTo(X(x),Z(z)))
  ctx.closePath();ctx.stroke()
  for(const r of p.rooms){
   ctx.fillStyle=r.kind==='restroom'?'#efba64':r.kind==='terrace'?'#d7d2b2':'#c8dfdb'
   ctx.fillRect(X(r.x),Z(r.z+r.d),r.w*k,r.d*k)
   ctx.fillStyle='#143d41';ctx.font='bold 23px sans-serif'
   ctx.fillText(r.name,X(r.x+r.w/2),Z(r.z+r.d/2)+7,r.w*k-4)
  }
  ctx.fillStyle='#143d41'
  for(const [x,z,w,d] of p.walls)ctx.fillRect(X(x)-Math.max(5,w*k)/2,Z(z)-Math.max(5,d*k)/2,Math.max(5,w*k),Math.max(5,d*k))
  ctx.fillStyle='#2783a5'
  for(const [x,z,u] of p.glazingLines)ctx.fillRect(X(x),Z(z)-3,(u-x)*k,6)
  ctx.fillStyle='#b64a25'
  for(const [x,z,w,d] of p.doors)ctx.fillRect(X(x)-Math.max(7,w*k)/2,Z(z)-Math.max(7,d*k)/2,Math.max(7,w*k),Math.max(7,d*k))
  for(const f of p.features)if(f.kind==='stairs'){
   ctx.fillStyle='#356269'
   for(let j=-2;j<=2;j++)ctx.fillRect(X(f.x)-10,Z(f.z)+j*6,20,3)
  }
 })
 ctx.fillStyle='#143d41';ctx.font='26px sans-serif'
 ctx.fillText('Inferred layout   ·   Orange openings   /   Blue glazing   /   Gold WC',540,843)
 ctx.fillText(plans.length>1?'Striped marks show possible stairs only':'Public entry from Durant Avenue',540,885)
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const cell of new Set(data.cells.values()))for(const h of cell.houses){
  if(!h.campusArt||h.floorStudy||h.plan||h.hidden||typeof h.reconstruction!=='function')continue
  const study=floorStudy(h,frame)
  if(!study)continue
  const shell=h.reconstruction,block=h.campusArt.blockedAt
  const {plans,local,world,yaw}=study,ground=plans[0]
  h.floorStudy=study
  h.campusArt={...h.campusArt,blockedAt(x,z){
   if(block(x,z))return true
   const [a,b]=local(x,z)
   return ground.walls.some(([u,v,w,d])=>Math.abs(a-u)<w/2+.18&&Math.abs(b-v)<d/2+.18)
  }}
  h.reconstruction=(b,api)=>{
   shell(b,api)
   const {box,parent,T}=api
   for(const [u,v,w,d] of ground.walls){
    const [x,z]=world(u,v)
    box(x,b.base+1.4,z,w,2.8,d,yaw,'#e8deca')
    box(x,b.base+.14,z,w+.025,.28,d+.025,yaw,'#275859')
   }
   if(!parent||!T||typeof document==='undefined')return
   const wall=ground.walls.filter(r=>r[2]>2).sort((a,b)=>b[2]-a[2])[0]
   if(!wall)return
   const canvas=document.createElement('canvas')
   canvas.width=1080;canvas.height=920
   directory(canvas.getContext('2d'),study)
   const map=new T.CanvasTexture(canvas)
   map.colorSpace=T.SRGBColorSpace
   const board=new T.Mesh(new T.PlaneGeometry(1.89,1.61),new T.MeshBasicMaterial({map}))
   const [x,z]=world(wall[0],wall[1]-.08)
   board.rotation.y=yaw;board.position.set(x,b.base+1.56,z)
   parent.add(board)
  }
 }
}

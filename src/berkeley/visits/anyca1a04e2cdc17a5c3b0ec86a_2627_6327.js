// OSM contributors via w43047672. Street View lBxBjbA79xV0adZxHDpucw, 260°, March 2025.
// Ground level only. Estimated tenant splits, fixtures and service rooms, no surveyed vertical routes.
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const cells=[...new Set(data.cells.values())]
 const front=[[3116,98],[2064,308],[830,555],[-230,767]].map(([a,b])=>frame.position(37.867+a/1e7,-122.259+b/1e7))
 for(let n=0;n<3;n++){
  const id='southside/telegraph/'+(43047672+n)
  const hosts=new Set(cells.flatMap(c=>c.houses).filter(h=>h.campusArt?.id===id))
  if(hosts.size!==1)continue
  const [host]=hosts,art={...host.campusArt}
  if(!host.reconstruction||host.plan||host.doors?.length||art.mapAt||art.walkAt||art.interior||art.door||art.tickEntry)continue
  const [X,Z]=front[n],[U,V]=front[n+1],W=Math.hypot(U-X,V-Z)
  const c=(U-X)/W,s=(V-Z)/W,yaw=-Math.atan2(s,c)
  const local=(u,v)=>[(u-X)*c+(v-Z)*s,(v-Z)*c-(u-X)*s]
  const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const ring=host.rim[0].map(p=>local(...p))
  const inside=(x,z)=>ring.reduce((hit,[a,b],k)=>{
   const [p,q]=ring[(k+1)%ring.length]
   return (b>z)!==(q>z)&&x<a+(p-a)*(z-b)/(q-b)?!hit:hit
  },false)
  const entries=[[.39,.73],[.19,.835],[.34,.76]][n].map(t=>t*W)
  const depth=[.62,.81,1.16][n],split=W*[.56,.685,.55][n]
  const rooms=[],parts=[],windows=[],doors=entries.map(x=>[x,depth,1.76,0])
  const room=(name,x,z,w,d,kind='room')=>rooms.push({id:id+'/'+rooms.length,name,x,z,w,d,kind})
  const add=(x,z,w,d,h,color,y=0)=>parts.push({x,z,w,d,h,color,y})
  const wall=(x,z,w,d)=>add(x,z,w,d,3.15,'#e4dac5')
  const wood=['#865637','#634435','#695449'][n],accent=['#90a05c','#d7a449','#934939'][n]
  wall(split,6.47,.12,12.7)
  for(const [k,x] of entries.entries()){
   const l=k?split:.26,r=k?W-.26:split
   const mid=(l+r)/2
   room(['Shop','Shoe displays','Shop'][n]+(k?' B':' A'),l,0,r-l,9)
   room(k?'Restroom':'Stockroom',l,9,r-l,3.8,k?'bathroom':'room')
   for(const [a,b] of [[l,mid-.76],[mid+.76,r]])wall((a+b)/2,9,b-a,.12)
   doors.push([mid,9,1.52,0])
   for(const [a,b] of [[l,x-1],[x+1,r]])if(b>a)windows.push([(a+b)/2,.12,b-a,0])
   const shelf=x<mid?r-.46:l+.46
   add(shelf,4.45,.58,4.1,.75,wood)
   for(let row=0;row<3;row++){
    add(shelf,4.45,.64,4.15,.07,wood,.75+row*.42)
    for(let t=0;t<5;t++)add(shelf,2.95+t*.74,.39,.56,.23,(row+t)%2?accent:'#ede1c9',.82+row*.42)
   }
   if(k){
    add(r-.85,12,.72,.75,.46,'#f6f1e6')
    add(r-.85,12.36,.72,.18,.9,'#e3e8e5')
    add(l+.65,11,.72,1,.86,'#b7ced1')
   }else for(let t=0;t<3;t++)add(l+.62,9.8+t, .76,.85,1.3-t*.28,wood)
  }
  const plan={building:id,id:'1',floorLabel:'Ground · inferred',estimated:true,partial:true,
   trainingEligible:false,revision:2,y:0,rooms,doors,windows:[],
   features:entries.map((x,k)=>({id:id+'/entry/'+k,kind:'entrance',name:'Entrance',x,z:depth,outdoors:true})),
   glazingLines:windows.map(([x,z,w])=>[x-w/2,z,x+w/2,z]),
   footprints:parts.filter(p=>p.h===3.15).map(({x,z,w,d})=>({
    kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
   })),
   furniture:parts.filter(p=>!p.y&&p.h<3.15).map(p=>[p.x,p.z,p.w,p.d])}
  const h={...host,campusArt:art}
  let base
  art.blockedAt=(u,v)=>{
   const [x,z]=local(u,v)
   return host.campusArt.blockedAt(u,v)||parts.some(p=>!p.y&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
  }
  art.walkAt=(u,v)=>inside(...local(u,v))?base:undefined
  art.mapAt=(u,v)=>{
   const [x,z]=local(u,v)
   if(!inside(x,z))return
   const r=rooms.find(a=>x>=a.x&&x<a.x+a.w&&z>=a.z&&z<a.z+a.d)
   return {building:id,id:'1',name:'Telegraph shops (inferred)',x,z,plans:[plan],room:r?.name||'Passage',
    planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
  }
  h.reconstruction=(b,k)=>{
   host.reconstruction(b,k)
   base=(b.base??k.ground(b.x,b.z))+.025
   for(const p of parts){
    const [u,v]=world(p.x,p.z)
    k.box(u,base+p.y+p.h/2,v,p.w,p.h,p.d,yaw,p.color)
   }
  }
  for(const cell of cells)if(cell.houses.includes(host))cell.houses=cell.houses.map(o=>o===host?h:o)
 }
}

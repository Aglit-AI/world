// EFTO-4308. OpenFreeMap 20261227 and EFTO-4263 shell openings.
// No verified floor plan. All partitions, uses, stairs and finishes inferred.
// Local metres: s north along Euclid, d inward. Keep the south passage clear.
const sites=[
 ['3310-3564',5,3,[[1,7,1,7],[1,7,17,23],[1,7,23,29],[12,18,1,8],[12,18,8,15],[12,18,15,22],[12,18,22,29]]],
 ['3246-3481',7,2,[[1,8,1,6],[1,8,6,11],[13,19,1,6],[13,19,6,11],[15,19,12,17],[15,19,17,22]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [suffix,edge,count,bays] of sites){
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
   if(h.campusArt?.id==='northside4218G3-'+suffix)matches.push(h)
  if(matches.length!==1)continue
  const [h]=matches
  if(h.hidden||h.interior||h.interiorMap||h.rooms?.length||h.entry||h.entryId||h.doors?.length||
     typeof h.reconstruction!=='function'||typeof h.campusArt.blockedAt!=='function')continue
  const r=h.rim[0],origin=edge===5?[3246,3574]:[3254,3525]
  function corner([u,v]){
   const [a,b]=frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(6326+v/4096)/16384)))*180/Math.PI,(2627+u/4096)*360/16384-180)
   return r.find(([x,z])=>Math.hypot(a-x,b-z)<.7)
  }
  const start=corner(origin),end=corner(edge===5?[3239,3533]:[3246,3481])
  if(!start||!end)continue
  const [x,z]=start,w=Math.hypot(end[0]-x,end[1]-z),u=(end[0]-x)/w,v=(end[1]-z)/w
  const yaw=Math.atan2(-v,u),rise=h.height/count,parts=[],rooms=[]
  const wall=(a,b,c,d)=>parts.push([a,b,c,d])
  bays.forEach(([a,b,c,d],k)=>{
   const left=b<10,s=left?b:a,m=(c+d)/2
   wall(s,s,c,m-.85);wall(s,s,m+.85,d)
   if(!bays.some(([l,t,,f])=>l===a&&t===b&&f===c))wall(a,b,c,c)
   wall(a,b,d,d)
   rooms.push({use:k===1?'bathroom':k===0?'common room':'room',bounds:[a,b,c,d],door:[s,m]})
  })
  const stairs=edge===5?[9.6,23]:[13.6,16]
  const floors=Array.from({length:count},(_,k)=>({level:k+1,elevation:k*rise,rooms,stairs}))
  const shell=h.reconstruction,outer=h.campusArt.blockedAt
  h.interiorMap={inferred:true,floors,origin:start,axis:[u,v]}
  h.campusArt={...h.campusArt,blockedAt(X,Z){
   if(outer(X,Z))return true
   const s=(X-x)*u+(Z-z)*v,d=(Z-z)*u-(X-x)*v
   return parts.some(([a,b,c,e])=>s>a-.15&&s<b+.15&&d>c-.15&&d<e+.15)
  }}
  h.reconstruction=(building,ctx)=>{
   shell(building,ctx)
   for(const {level,elevation} of floors){
    const put=(s,d,y,W,H,D,color)=>ctx.box(x+s*u-d*v,building.base+elevation+y,z+s*v+d*u,W,H,D,yaw,color)
    for(const [a,b,c,e] of parts){
     const s=(a+b)/2,d=(c+e)/2
     put(s,d,rise/2,b-a+.1,rise-.04,e-c+.1,'#e4dcca')
     put(s,d,.1,b-a+.14,.18,e-c+.14,'#79563f')
    }
    for(const {bounds:[a,b,c,e],use,door:[s,d]} of rooms){
     const bath=use==='bathroom'
     put((a+b)/2,(c+e)/2,-.035,b-a,.09,e-c,bath?'#aac3bd':'#ba926c')
     put(s,d,(rise+2.32)/2,.12,rise-2.32,1.7,'#dfd4bf')
     for(const side of [-1,1])put(s,d+.84*side,1.16,.17,2.32,.09,'#835e43')
     if(bath){
      put(a+.65,c+.65,.41,.82,.82,.6,'#f4f1e9')
      put(a+.65,c+1.8,.24,.55,.48,.72,'#f4f1e9')
     }
    }
    if(level<count)for(let k=0;k<18;k++)put(stairs[0],stairs[1]+k*.27,(k+1)*rise/18-.05,1.45,.1,.29,'#946e4e')
   }
  }
 }
}

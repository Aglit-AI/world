// EFTO-4353. OpenFreeMap 20261227. Door axes and rises follow the existing shells.
// No verified plans. All interior geometry, uses, stairs and finishes inferred.
// The visit index sorts bend before northside. Use the owner's guarded installer.
import {apply as install} from './northside4218G4_2627_6326.js'
const sites=[
 ['3145-3563',3168,3538,3169,3549,3.16,[-.6,6],[
  [-9,-3,-5,1,'living',1],[-9,-2,3,6,'kitchen'],[-9,-2,6,11,'bedroom'],
  [5,9,2,6,'bathroom'],[5,10,6,11,'bedroom'],
  [6,12,-8,-1,'living',1],[12,17,-8,-1,'kitchen',1]]],
 ['3173-3476',3173,3476,3177,3503,9.65/3,[6.1,14],[
  [1,5,1,7,'living'],[1,5,7,12,'kitchen'],[1,5,12,16,'bathroom'],[1,5,16,20,'bedroom'],
  [9,12,1,8,'bedroom'],[9,12,8,12,'bathroom'],[9,12,12,20,'living']]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 install(data,frame,key,i,j)
 const point=(a,b)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+b/4096)/16384)))*180/Math.PI,(i+a/4096)*360/16384-180)
 for(const [id,a,b,c,d,rise,stairs,bays] of sites){
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
   if(h.campusArt?.id==='northside4218G4-'+id)found.push(h)
  const [h]=found
  if(found.length!==1||h.hidden||h.interiorMap||h.interior||h.rooms?.length||h.entry||h.entryId||h.doors?.length)continue
  const [x,z]=point(a,b),[X,Z]=point(c,d),len=Math.hypot(X-x,Z-z)
  const u=(X-x)/len,v=(Z-z)/len,yaw=Math.atan2(-v,u)
  const shell=h.reconstruction,art=h.campusArt
  const floors=[0,1,2].map(f=>{
   const walls=[],rooms=[]
   for(const [l,r,t,k,use,wing] of bays){
    if(f&&wing&&l>0)continue
    const mid=(t+k)/2,s=l<4?r:l,m=(l+r)/2
    rooms.push({use,bounds:[l,r,t,k],door:wing?[m,k]:[s,mid]})
    walls.push([l,r,t,t])
    if(wing)walls.push([l,l,t,k],[r,r,t,k],[l,m-.82,k,k],[m+.82,r,k,k])
    else{
     const back=s===r?l:r
     walls.push([back,back,t,k],[l,r,k,k],[s,s,t,mid-.82],[s,s,mid+.82,k])
    }
   }
   return {level:f+1,elevation:f*rise,rooms,walls,stairs}
  })
  h.interiorMap={inferred:true,origin:[x,z],axis:[u,v],floors,entrance:[len*(a===3173 ? .56 : .53),0]}
  h.campusArt={...art,blockedAt(X,Z){
   if(art.blockedAt(X,Z))return true
   const s=(X-x)*u+(Z-z)*v,q=(Z-z)*u-(X-x)*v
   return floors[0].walls.some(([l,r,t,k])=>s>l-.13&&s<r+.13&&q>t-.13&&q<k+.13)
  }}
  h.reconstruction=(building,ctx)=>{
   shell(building,ctx)
   for(const {level,elevation,rooms,walls} of floors){
    const put=(s,q,y,w,H,D,color)=>ctx.box(x+s*u-q*v,building.base+elevation+y,z+s*v+q*u,w,H,D,yaw,color)
    for(const [l,r,t,k] of walls){
     put((l+r)/2,(t+k)/2,rise/2,r-l+.1,rise-.04,k-t+.1,'#eadfca')
     put((l+r)/2,(t+k)/2,.09,r-l+.14,.18,k-t+.14,'#76533d')
    }
    for(const {bounds:[l,r,t,k],use,door:[s,q]} of rooms){
     const bath=use==='bathroom',wing=k<=1
     put((l+r)/2,(t+k)/2,-.035,r-l,.09,k-t,bath?'#a3bfbc':'#c29b74')
     put(s,q,(rise+2.28)/2,wing?1.66:.13,rise-2.28,wing ? .13 : 1.66,'#dbceb7')
     if(bath||use==='kitchen')put(r-.55,t+.55,.44,.8,.88,.74,'#eff1e7')
     if(bath)put(r-.55,k-.6,.23,.56,.46,.76,'#fffaf0')
    }
    const [p,y]=stairs
    if(level<3)for(let n=0;n<18;n++)put(p,y+n*.26,(n+1)*rise/18-.05,1.42,.1,.27,'#997251')
    if(level>1)put(p+1.7,y+2.3,-.05,1.95,.1,6.8,'#c29b74')
   }
  }
 }
}

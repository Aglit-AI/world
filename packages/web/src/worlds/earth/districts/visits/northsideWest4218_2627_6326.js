// EFTO-4226. OpenFreeMap 20261227_080001_pt. Esri World Imagery:
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=-122.26115,37.87495,-122.2598,37.87616&bboxSR=4326&imageSR=3857&size=640,720&format=jpg&f=image
// Roof tones and equipment clusters observed. Dimensions, offsets and heights estimated.
// Northern facade awaits street evidence. No shared wall edits.
import {installed,replaceDefault} from '../outline.js'
const plans=[[[3184,3899],[3176,3851],[3243,3840],[3251,3888]],[[3230,3961],[3262,3955],[3272,4013],[3272,4019],[3268,4026],[3262,4029],[3241,4031]]]
const equipment=[[.52,.13,1.6,1.4],[.44,.31,2,1.3],[.53,.46,1.4,1.3],[.38,.74,1.8,1.5],[.33,.89,1,1]]
function point(frame,[x,y]){
 const n=Math.PI*(1-2*(6326+y/4096)/16384)
 return frame.position(Math.atan(Math.sinh(n))*180/Math.PI,(2627+x/4096)*360/16384-180)
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 // 3184-3899 remains stock until street evidence supports the entire shell.
 const points=plans[1].map(p=>point(frame,p)),matches=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  const ring=h.rim?.[0]
  if(h.rim?.length!==1||ring.length!==points.length)continue
  if(points.every(([x,z])=>ring.some(([u,v])=>Math.hypot(u-x,v-z)<.75)))matches.push({cell,h})
 }
 if(matches.length!==1)return
 const [{cell,h}]=matches
 if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.model||h.profile||h.draw||
    h.residence||h.edited||h.interior||h.interiorMap||h.rooms?.length||h.entry||h.entryId||h.anchor||h.mappedEntry||h.front?.entrance!=null||
    h.doors?.length||h.measured||h.reviewedShell||h.outlets?.length||h.heritage||h.planOnly||
    h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.reconstruction||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
 const shop=storefront(h,points)
 if(!shop)return
 const ring=h.rim[0],walls=[]
 const add=(x,z,u,v)=>walls.push([x,z,u-x,v-z])
 for(let n=0;n<ring.length;n++){
  if(!shop.splitContact(n,add))add(...ring[n].slice(0,2),...ring[(n+1)%ring.length].slice(0,2))
 }
 function blockedAt(x,z){
  return walls.some(([a,b,dx,dz])=>{
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
   return Math.hypot(x-a-t*dx,z-b-t*dz)<.17
  })
 }
 // One retail floor with tall transoms. Height and unseen party walls inferred.
 function draw(b,{box,tri,ground,T,parent}){
  const rim=b.rim[0],top=b.eave,base=b.base
  const cx=rim.reduce((s,p)=>s+p[0],0)/rim.length
  const cz=rim.reduce((s,p)=>s+p[1],0)/rim.length
  const clockwise=rim.reduce((s,[x,z],i)=>{
   const [u,v]=rim[(i+1)%rim.length]
   return s+x*v-z*u
  },0)>0
  for(let n=0;n<rim.length;n++){
   const [x,z]=rim[n],[u,v]=rim[(n+1)%rim.length]
   const w=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
   const low=Math.min(base,ground(x,z),ground(u,v))-.12
   const a=[x,top,z],c=[u,top,v]
   tri([cx,top,cz],clockwise?c:a,clockwise?a:c,'#ddd9cc',true)
   if(n===shop.edge)continue
   // Chamfered southeast corner follows every short segment of the footprint.
   const mx=(x+u)/2,mz=(z+v)/2
   box(mx,(top+low)/2,mz,w,top-low,.16,yaw,'#cfc1a4')
   box(mx,top-.075,mz,w,.15,.21,yaw,'#8e5545')
   box(mx,base+.27,mz,w,.54,.18,yaw,'#55423a')
  }
  const panes=[]
  function glassSheet(a,c,h){
   const p=[a[0],a[1]+h,a[2]],q=[c[0],c[1]+h,c[2]]
   panes.push(...a,...c,...q,...a,...q,...p)
  }
  shop.draw(b,{box,glassSheet,base,top})
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(panes,3))
  geometry.computeVertexNormals()
  const pane=new T.MeshStandardMaterial({color:'#739399',roughness:.21,transparent:true,
   opacity:.47,depthWrite:false,side:T.DoubleSide})
  parent.add(new T.Mesh(geometry,pane))
  const [a,c,,,,,d]=points,yaw=Math.atan2(a[1]-c[1],c[0]-a[0])
  const put=(u,v,y,w,t,depth,color)=>box(a[0]+u*(c[0]-a[0])+v*(d[0]-a[0]),
   top+y,a[1]+u*(c[1]-a[1])+v*(d[1]-a[1]),w,t,depth,yaw,color)
  for(const [u,v,w,d] of equipment){
   put(u,v,.1,w+.24,.2,d+.24,'#716e65')
   put(u,v,.48,w,.56,d,'#bbb9ac')
   put(u,v,.79,w*.72,.06,d*.74,'#595c57')
  }
 }
 replaceDefault(cell,h,{id:'northsideWest4218-3230-3961',height:5.35,draw,blockedAt})
}
// 1854 Euclid, March 2025. https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.87536,-122.26019&heading=280
// Door offsets, bay widths and recess depths estimated from the oblique street view.
// The clipped corner keeps its own wall. No changes to the shared north edge.
function storefront(h,points){
 const ring=h.rim[0]
 const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.75
 const a=ring.find(p=>near(p,points[1])),b=ring.find(p=>near(p,points[2]))
 if(!a||!b)return
 const edge=ring.findIndex((p,i)=>{
  const q=ring[(i+1)%ring.length]
  return p===a&&q===b||p===b&&q===a
 })
 if(edge<0)return
 const length=Math.hypot(b[0]-a[0],b[1]-a[1])
 const dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length
 const yaw=Math.atan2(-dz,dx)
 const at=(s,d=0)=>[a[0]+dx*s+dz*d,a[1]+dz*s-dx*d]
 const doors=[.13,.417].map(f=>length*f)
 const half=.86
 return {
  edge,
  splitContact(i,wall){
   if(i!==edge)return false
   let cursor=0
   for(const s of doors){
    wall(...at(cursor),...at(s-half))
    for(const j of [-half,half])wall(...at(s+j),...at(s+j,-.76))
    cursor=s+half
   }
   wall(...at(cursor),...at(length))
   return true
  },
  draw(building,{box,glassSheet,base,top}){
   if(!Number.isFinite(base)||!(top-base>3.7))return false
   const cream='#d4c4a4',red='#914f3d',bronze='#50453b',tile='#412e2c'
   const put=(s,y,d,w,t,depth,color)=>{
    const [x,z]=at(s,d)
    box(x,base+y,z,w,t,depth,yaw,color)
   }
   const glass=(l,r,y,t,d)=>{
    const [x,z]=at(l,d),[u,v]=at(r,d)
    glassSheet([u,base+y,v],[x,base+y,z],t)
   }
   const cap=top-base,rail=Math.min(3.18,cap*.63),head=rail+Math.min(1.14,(cap-rail)*.55)
   // The lower wall alternates actual openings and tiled plinths.
   let cursor=0
   for(const end of [...doors.map(s=>s-half),length]){
    const bays=Math.max(1,Math.round((end-cursor)/2.48)),w=(end-cursor)/bays
    for(let n=0;n<bays;n++){
     const l=cursor+n*w,r=l+w
     put(l+w/2,.32,-.095,w,.64,.19,tile)
     put(l+w/2,.66,.035,w,.07,.17,red)
     put(l+.065,rail/2,-.055,.13,rail,.23,bronze)
     glass(l+.11,r,.68,rail-.68,-.09)
     put(l+w/2,rail-.38,-.04,w,.055,.1,bronze)
    }
    cursor=end+2*half
   }
   for(const [n,s] of doors.entries()){
    for(const j of [-half,half]){
     put(s+j,rail/2,-.38,.12,rail,.76,cream)
     put(s+j,rail/2,.02,.14,rail,.12,bronze)
    }
    put(s,rail-.21,-.38,half*2,.42,.76,bronze)
    put(s,.025,-.38,half*2,.05,.76,'#918675')
    const [x,z]=at(s,-.76)
    building.doors.push({x,z,y:base,normal:Math.atan2(dz,-dx),length:half*2-.12,primary:n===1})
   }
   put(length/2,rail,-.06,length,.22,.28,bronze)
   const count=Math.round(length/1.08),pitch=length/count
   for(let j=0;j<count;j++){
    const x=j*pitch
    glass(x,x+pitch,rail+.1,head-rail-.1,-.08)
    put(x+.04,(head+rail)/2,.01,.08,head-rail,.15,red)
    put(x+pitch/2,head-.1,.025,pitch,.09,.13,red)
   }
   put(length/2,(head+cap)/2,-.12,length,cap-head,.24,cream)
   for(const y of [head,cap])put(length/2,y,.02,length,.115,.2,red)
   put(length*.58,cap+.12,-.1,2.45,.24,.24,cream)
   put(length*.58,cap+.255,-.08,2.57,.075,.32,red)
   put(length*.13,rail+.03,.5,length*.24,.14,1.08,'#254e78')
   return true
  }
 }
}

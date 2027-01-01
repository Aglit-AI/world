// Entry studies only. Coordinates and clearance from w482840642_2627_6327.
// https://housing.berkeley.edu/explore-housing-options/residence-halls/blackwell-hall/
// Housing confirms eight stories and study lounges on each floor, not their
// positions. No private layouts, upper travel links or new collision surfaces.
const sites=[
 ['w482840642','Blackwell Hall',[
 [13519,-23424,14122,-18398,.35,.58,.86],
 [6833,-18652,6430,-22018,.087],
 [9577,-22666,13519,-23424,.64]]],
 ['w431330559','2411 Durant',[[7801,-17034,7602,-18318,.5]]]
]
export function entries(frame,id){
 const row=sites.find(s=>s[0]===id)
 if(!row)return []
 const pos=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
 return row[2].flatMap(([a,b,c,d,...stops])=>{
  const [x,z]=pos(a,b),[X,Z]=pos(c,d),dx=X-x,dz=Z-z,L=Math.hypot(dx,dz)
  return stops.map(t=>({yaw:-Math.atan2(dz,dx),
   point:(u,v)=>[x+t*dx+(dx*u-dz*v)/L,z+t*dz+(dz*u+dx*v)/L]}))
 })
}
function directory(T,name,big){
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=768
 const g=canvas.getContext('2d')
 g.fillStyle='#112e39';g.fillRect(0,0,640,768)
 g.textAlign='center'
 const label=(text,y,size,color='#fffaf0')=>{
  g.fillStyle=color;g.font='bold '+size+'px sans-serif';g.fillText(text,320,y,598)
 }
 label(name,78,54);label('ENTRY   /   GROUND LEVEL',144,32,'#eac079')
 // U-shaped recess in the shell. The back edge is the travel limit.
 g.fillStyle='#e7e2d4';g.fillRect(136,198,368,269)
 g.fillStyle='#244e59';g.fillRect(154,218,332,249)
 label('Door',277,35)
 g.fillStyle='#eac079';g.beginPath();g.moveTo(320,315);g.lineTo(284,361);g.lineTo(356,361);g.fill()
 g.fillRect(310,355,20,61)
 label('You are here',516,37)
 label(big?'8 stories · Study lounges on each floor':'Residential entrance',618,29,'#eac079')
 label('Route ends at the door',697,34)
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.PlaneGeometry(.72,.864),new T.MeshBasicMaterial({map:texture}))
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const houses=new Set()
 for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
 for(const [id,name] of sites){
  const matches=[...houses].filter(h=>h.campusArt?.id===id)
  if(matches.length!==1)continue
  const h=matches[0],shell=h.reconstruction,blocked=h.campusArt.blockedAt
  // replaceDefault marks the two assigned shells protected. Keep the flag,
  // shell and collision intact and only add the entry overlay to this pair.
  if(!h.authored||h.detailTier!==1||h.height!==(id===sites[0][0]?27.4:12.45))continue
  if(h.hidden||h.claimed||h.reserved||h.plan||h.floorStudy||h.entry||h.entryId||h.arrivalDoor||h.doors?.length||typeof shell!=='function'||typeof blocked!=='function')continue
  const doors=entries(frame,id)
  if(!doors.every(({point})=>[0.2,.8,1.5].every(v=>!blocked(...point(0,v)))&&blocked(...point(0,1.9))))continue
  h.floorStudy={partial:true,entries:doors.map(({point})=>[point(0,0),point(0,1.5)]),levels:id===sites[0][0]?8:null}
  h.reconstruction=function(b,api){
   const result=shell.call(this,b,api)
   const {parent,T,ground}=api
   if(parent&&T?.CanvasTexture&&typeof document!=='undefined'){
    const big=id===sites[0][0]
    for(const {point,yaw} of doors){
     const [x,z]=point(big?.5:-.5,1.61),board=directory(T,name,big)
     board.rotation.y=yaw+Math.PI
     board.position.set(x,(b.base??ground(h.x,h.z))+(big?1.52:2.65),z)
     parent.add(board)
    }
   }
   return result
  }
 }
}

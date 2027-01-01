// EFTO-4317. Interior wayfinding only. All positions, stairs and levels inferred.
// https://bsc.coop/housing/our-houses-apartments/euclid-hall (14 singles, 5 doubles)
// https://youriguide.com/17_1799_euclid_ave_berkeley_ca/ (one unit only)
function directory(T,hall){
 const canvas=document.createElement('canvas')
 canvas.width=1440
 canvas.height=960
 const c=canvas.getContext('2d')
 const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function label(s,x,y,size=22,color='#183b41',align='center',width=1400){
  c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.textAlign=align;c.textBaseline='middle'
  c.fillText(s,x,y,width)
 }
 const ink='#183b41',paper='#faf6eb',wet='#a4d6d7',common='#f6d09a',sleep='#d9e5ca'
 fill(0,0,1440,960,ink)
 label(hall?'1777 EUCLID   /   EUCLID HALL':'1799 EUCLID   /   GARDEN COURT',50,57,44,paper,'left')
 label('INFERRED LAYOUT',1385,57,27,'#ffce86','right')
 function room(x,y,w,h,name,color,door){
  fill(x,y,w,h,ink);fill(x+3,y+3,w-6,h-6,color)
  if(door)fill(x+w/2-11,door>0?y+h-4:y-1,22,5,paper)
  label(name,x+w/2,y+h/2,21,ink,'center',w-12)
 }
 for(let i=0;i<3;i++){
  const y=110+i*247
  fill(36,y,1368,231,paper)
  label('0'+(i+1),97,y+111,48)
  if(hall){
   const row=i===0?['Lounge / piano','Dining','Kitchen','Single','Double','Bath','Stairs']:
    ['Double','Single','Single','Single','Single','Bath','Stairs']
   const lower=i===0?['Study','Games','Laundry','Storage','Single','WC']:['Single','Double','Single','WC']
   for(const [r,dy,d] of [[row,13,1],[lower,140,-1]]){
    const w=1218/r.length
    r.forEach((s,j)=>room(165+j*w,y+dy,w,78,s,/Bath|WC|Laundry/.test(s)?wet:/Single|Double/.test(s)?sleep:common,d))
   }
   label(i?'WEST     —     SHARED HALL     —     STAIRS':'EUCLID ENTRY    →    SHARED HALL    →    STAIRS',770,y+116)
  }else{
   room(165,y+12,190,75,'Living',sleep,1)
   room(355,y+12,128,75,'Sunroom',common,1)
   room(483,y+12,112,75,'Closet',sleep,1)
   room(595,y+12,124,75,'Bath',wet,1)
   room(719,y+12,177,75,'Kitchen',common,1)
   label('Foyer    →    Hall    /    Unit 17 type',530,y+113)
   room(165,y+140,275,78,'West wing flats',sleep,-1)
   room(440,y+140,164,78,'Stairs',common,-1)
   room(604,y+140,292,78,i?'Corridor':'Euclid entry',paper,-1)
   room(896,y+12,487,93,'Courtyard  /  open to sky','#ebedde')
   room(896,y+105,487,43,'South gallery',paper)
   room(896,y+148,254,70,'Flats + baths',wet,-1)
   room(1150,y+148,233,70,i?'Landing':'Ridge entry',common,-1)
  }
 }
 label(hall?'14 singles   /   5 doubles   /   24 residents     •     Berkeley Student Cooperative':'Apartment diagram adapted from iGUIDE unit 17     •     Other units and floor assignments inferred',720,901,25,paper)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.PlaneGeometry(2.7,1.8),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const cell of data.cells.values())for(const h of cell.houses){
  const id=h.campusArt?.id,hall=id==='euclid1777'
  if(!hall&&id!=='euclidRidgeCourt')continue
  const shell=h.reconstruction
  if(!shell||shell.ridgeGuide||h.interior||h.interiorMap||h.entry||h.rooms?.length||h.doors?.length||h.hidden)continue
  const vertex=([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(6326+y/4096)/16384)))*180/Math.PI,(2627+x/4096)*360/16384-180)
  const [x,z]=vertex(hall?[3263,3711]:[3276,3785])
  const [u,v]=vertex(hall?[3260,3694]:[3265,3718])
  const L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
  if(!h.rim?.[0]?.some(([p,q])=>Math.hypot(p-x,q-z)<.55))continue
  const pitch=L/(hall?3:Math.round(L/2.6))
  const n=hall?L-pitch/2:L-3.5*pitch
  const at=(s,d)=>[x+a*s-b*d,z+b*s+a*d]
  const yaw=Math.atan2(-b,a)
  // Parallel to the entry route, clear of the full opening and both jambs.
  const side=n-1.85
  h.reconstruction=Object.assign(function(build,ctx){
   shell.call(this,build,ctx)
   const {box,parent,T}=ctx
   if(!parent||!T?.CanvasTexture||typeof document==='undefined')return
   const put=(s,d,w,y,height,t,color)=>{
    const [px,pz]=at(s,d)
    box(px,build.base+y,pz,w,height,t,yaw,color)
   }
   put(side,3.1,.13,1.37,2.74,3.2,'#e3d6bd')
   put(side,3.1,.18,.09,.18,3.25,'#6d5040')
   put(side,3.1,.18,2.59,.12,3.25,'#795d49')
   const board=directory(T,hall),[px,pz]=at(side+.08,3.1)
   board.position.set(px,build.base+1.49,pz)
   board.rotation.y=yaw+Math.PI/2
   parent.add(board)
  },{ridgeGuide:true})
 }
}

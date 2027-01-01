// EFTO-4302. Interior guides for northside4218G2 only.
// OFM 20261227 z14/2627/6326 and Google Maps at 37.876718,-122.260206.
// 2510 Le Conte as-built sheets https://www.2510leconte.com/ (rotated 180°
// to north up). Adapted circulation and dimensions to the authored footprint.
// South unit types informed by https://discover.matterport.com/space/quDo89HsE8F
// All south layouts, wall thicknesses and interior finishes are estimates.
// Coordinates are metres inward and northward from each existing Euclid door.
// Rectangles x0,n0,x1,n1,unit,bedroom end,wet corner. A zero bed is a studio.
const south = floor => [
 [0,1.25,8.9,5.8,2*floor-1,0,'SE'],
 [0,-5.8,8.9,-1.25,2*floor,1,'NE'],
 [9,1.25,13.2,3.9,'Kitchen'], [9,-3.5,16.2,-1.25,'Bedroom'],
 [13.4,-1.1,16.2,2.5,'Living'], [9.3,-1.1,13.2,1.1,'Stair']
]
// Survey rectangles digitised from the three plan sheets. The basement
// covers only part of the upper footprint. Euclid access stays as modelled.
const north = [
 [[0,-7.3,11.8,-3.3,101,-1,'NW'],[0,-1.9,11.8,2.1,102,-1,'SE'],
  [16.8,3.6,24.8,7,103,0,'SE'],[18,-5.2,24.8,3.5,104,1,'SW'],
  [19,-14.5,24,-5.3,105,0,'SW'],[12.5,-14.5,18.9,-7.6,106,-1,'NE'],
  [12.5,-5.9,14.2,-2.1,'Stair'],[14.3,3.6,16.7,7,'Entry']],
 [[0,-7.3,11.8,-3.3,201,1,'NW'],[0,-1.9,8,2.1,202,0,'SW'],
  [8.1,-1.9,15.6,2.1,203,0,'SE'],[16.8,-1.9,20,7,204,0,'NE'],
  [21.4,-1.9,24.7,7,205,0,'NW'],[19,-14.5,24,-3.3,206,1,'NW'],
  [12.5,-14.5,18.9,-7.6,207,-1,'NE'],[12.5,-5.9,14.2,-2.1,'Stair']],
 [[2,-7.5,11.8,-4.8,'Lockers'],[2,-3.4,11.8,0,'Lockers'],
  [12.4,-2.7,14.2,1.6,'Stair'],[12.5,-12,18.5,-7.6,'Storage'],
  [18.6,-12,22,-7.6,'Storage'],[18,-3.4,24,1,'Storage'],[22.1,-12,24,-7.6,'Laundry']]
]
function guide(T,levels,k){
 const canvas=document.createElement('canvas')
 canvas.width=1536;canvas.height=696
 const c=canvas.getContext('2d'),ink='#163d42'
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function label(str,x,y,size,color=ink){
  c.fillStyle=color;c.font='600 '+size+'px sans-serif';c.textAlign='center'
  c.fillText(str,x,y)
 }
 rect(0,0,1536,696,ink)
 label(k?'2510 LE CONTE   /   AS-BUILT GUIDE':'EUCLID   /   ESTIMATED LAYOUT',768,58,36,'#fff4d7')
 levels.forEach((rooms,i)=>{
  const cx=260+508*i,scale=k?18:26
  rect(cx-244,91,488,534,'#fcf7e9')
  label(i===2&&k?'LOWER LEVEL':'FLOOR '+(i+1),cx,131,24)
  for(const [l,t,r,b,id,bed,wet] of rooms){
   const x=cx+scale*(l-(k?12.5:8.5)),y=374-scale*(b+(k?3.75:0))
   const w=(r-l)*scale,h=(b-t)*scale
   rect(x,y,w,h,ink)
   rect(x+2,y+2,w-4,h-4,id==='Stair'?'#ebb96a':wet?'#d5e3da':'#e3d6bf')
   if(wet){
    const u=wet.endsWith('W')?x+3:x+w-29,v=wet.startsWith('N')?y+3:y+h-27
    rect(u,v,26,24,'#74acbd');label('B',u+13,v+18,16)
    label('K',u+13,v+(v===y+3?42:-5),14)
    if(bed){
     const x0=x+w*(bed===1?.69:.31)
     rect(x0,y,2,h*.62,ink)
     label('BR',x+w*(bed===1?.84:.16),y+h*.55,13)
    }
    // Face the central halls. The two northern studios use a shared spur.
    const edge=({103:'W',104:'W',105:'W',106:'N',204:'E',205:'W',206:'W',207:'N'})[id]||
     ((k?t < -3:b<0)?'N':'S')
    if(edge==='W'||edge==='E'){
     const cy=y+h*({105:.12,206:.16,207:.84,204:.8,205:.8}[id]??.5)
     rect(edge==='W'?x:x+w-3,cy-9,3,18,'#fcf7e9')
    }else rect(x+w*.5-9,edge==='N'?y:y+h-3,18,3,'#fcf7e9')
   }
   label(id==='Stair'?'UP/DN':id,cx+scale*((l+r)/2-(k?12.5:8.5)),y+h*.5+6,Math.min(19,w/(String(id).length*.66)))
  }
 })
 label('NORTH UP     •     B  BATH     /     K  KITCHEN     /     BR  BEDROOM     •     PARTITIONS AND ACCESS ESTIMATED',768,669,21,'#fff4d7')
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.PlaneGeometry(2.65,1.2),new T.MeshBasicMaterial({map,toneMapped:false}))
}

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const cell of data.cells.values())for(const h of cell.houses){
  const k=['northside4218G2-3283-3663','northside4218G2-3310-3607'].indexOf(h.campusArt?.id)
  if(k<0||h.reconstruction?.euclidGuide||h.interiorMap||h.entry||h.interior||h.rooms?.length||h.doors?.length||!h.reconstruction)continue
  const ring=h.rim[0]
  const point=([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180)
  const [x,z]=point(k?[3263,3649]:[3268,3691]),[u,v]=point(k?[3259,3627]:[3264,3666])
  const w=Math.hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w,d=w*(k?.78:.5)
  if(!ring.some(([p,q])=>Math.hypot(p-x,q-z)<.62)||ring.length!==(k?10:12))continue
  const local=(s,n)=>[x+a*(d+n)-b*s,z+b*(d+n)+a*s]
  const levels=k?north:[south(1),south(2),south(3)]
  const shell=h.reconstruction,blocked=h.campusArt.blockedAt
  // Interior partition runs stop short of each room entrance. Both door
  // reveals, full entrance width and the centre aisle remain unobstructed.
  const spans=k?[[.95,4.15,-1.5],[5.6,9,-1.5],[10.5,11.6,-1.5],
    [1,4.5,-3.28],[6,11.5,-3.28],[14.6,17.5,-7.65],[19,23.9,-7.65]]:
    [[.95,4.15,-1.5],[5.6,8.8,-1.5],[1,3,1.5],[4.5,8.8,1.5],
     [10.4,13,1.5],[10.4,15.9,-1.5]]
  h.campusArt={...h.campusArt,blockedAt(px,pz){
   if(blocked(px,pz))return true
   const s=(px-x)*-b+(pz-z)*a,n=(px-x)*a+(pz-z)*b-d
   return spans.some(([l,r,t])=>s>l-.06&&s<r+.06&&Math.abs(n-t)<.095)
  }}
  h.reconstruction=function(build,ctx){
   shell.call(this,build,ctx)
   const {box,T,parent}=ctx,y=build.base,yaw=Math.atan2(a,b)
   for(const [l,r,t] of spans){
    const [px,pz]=local((l+r)/2,t)
    box(px,y+1.42,pz,r-l,2.84,.13,yaw,k?'#e2d3bc':'#d2ded8')
    box(px,y+.09,pz,r-l,.18,.16,yaw,'#695145')
    box(px,y+2.76,pz,r-l,.12,.16,yaw,'#947353')
   }
   if(!parent||!T?.CanvasTexture||typeof document==='undefined')return
   const [mx,mz]=local(2.55,-1.395),board=guide(T,levels,k)
   board.position.set(mx,y+1.53,mz)
   board.rotation.y=yaw
   parent.add(board)
  }
  h.reconstruction.euclidGuide=true
 }
}

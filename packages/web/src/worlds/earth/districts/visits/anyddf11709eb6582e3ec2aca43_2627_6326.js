// Le Roy Avenue. Footprint anchors and addresses © OpenStreetMap contributors,
// https://www.openstreetmap.org/way/826209203 and /way/826209382.
// Listing photos for 1718/1720 show connected living and dining rooms.
// All partitions, glazing, stairs and unit distribution are estimates.
// 1700: 15 flats, three residential levels assumed. No verified lift.
const sites=[
  [826209203,"1718–1720 Le Roy Avenue",3495,3456,[[3521,3451],[3497,3481]],2],
  [826209382,"1700 Le Roy Avenue",3457,3387,[[3510,3370],[3467,3448]],3]
]
function level(id,n,count,apartments){
  const rooms=[],doors=[],features=[],glazingLines=[]
  const room=(name,x,z,w,d,kind="room")=>rooms.push({
    id:id+"-"+n+"-"+rooms.length,name,x,z,w,d,kind})
  const feature=(name,kind,x,z,to=[])=>features.push({
    id:id+"-"+n+"-p"+features.length,name,kind,x,z,to})
  if(apartments){
    // Coordinates follow the west spine and both wings around the court.
    room("West corridor",5,1,2,27,"hall")
    room("North gallery",7,4,18,1.5,"hall")
    room("South gallery",7,25,18,1.5,"hall")
    room("Stair landing",1,12,4,5,"hall")
    doors.push([5,14,0,1.3],[7,4.75,0,1.3],[7,25.75,0,1.3])
    for(const [x,z,side] of [[7,.4,1],[16,-2,1],[10,26.5,-1],[17,26.5,-1]]){
      const w=side===1?9:7,edge=side===1?4:26.5
      const depth=side===1?edge-z:3.6,bath=1.65
      room("Living / kitchen",x,z,w-3,depth)
      room("Bedroom",x+w-3,z+(side===1?0:bath),3,depth-bath)
      room("Bathroom",x+w-3,z+(side===1?depth-bath:0),3,bath)
      doors.push([x+1.5,edge,1,0],[x+w-3,edge-side*.8,0,.9],[x+w-3,edge-side*2.7,0,.9])
      glazingLines.push([x+1,edge-side*depth,x+3,edge-side*depth])
    }
    room("Studio",1,3,4,6)
    room("Bathroom",1,9,4,2)
    doors.push([5,6,0,1],[3,9,1,0])
  }else{
    room("Living room",.5,.5,6,4.5)
    room("Dining room",6.5,.5,2.7,4.5)
    room("Kitchen",9.2,.5,2.4,4.5)
    room("Hall",.5,5,11.1,1.7,"hall")
    room("Passage",11.6,5.7,2.2,1,"hall")
    room("Landing",.5,6.7,3,4.3,"hall")
    room("Bedroom",3.5,6.7,4,4.3)
    room("Bathroom",7.5,6.7,2.5,4.3)
    room("Bedroom",10,6.7,3.8,4.3)
    doors.push([11.6,6.2,0,.9],[6.5,3,0,2],[9.2,3,0,1],[3,5,1.5,0],[10.5,5,1,0])
    for(const x of [2,5,8.7,11])doors.push([x,6.7,1,0])
    glazingLines.push([.5,1,.5,3],[4,11,6,11],[11,11,13,11])
  }
  for(const r of rooms)if(r.name==="Bathroom")feature(r.name,"restroom",r.x+r.w/2,r.z+r.d/2)
  const links=[]
  if(n>1)links.push("F"+(n-1))
  if(n<count)links.push("F"+(n+1))
  feature("Stairs (estimated)","stairs",2,apartments?14:9,links)
  return {building:id,id:"F"+n,floorLabel:"F"+n+" (inferred)",revision:1,
    estimated:true,partial:true,y:(n-1)*3,rooms,doors,features,glazingLines,
    windows:[],footprints:[],furniture:[]}
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  const point=(u,v)=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]
  for(const [way,name,u,v,corners,count] of sites){
    const origin=point(u,v),anchors=[origin,...corners.map(p=>point(...p))]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.rim?.length===1&&anchors.every(([a,b])=>h.rim[0].some(([x,z])=>Math.hypot(x-a,z-b)<1)))hits.push(h)
    if(hits.length!==1)continue
    const [h]=hits
    if(h.hidden||h.interior||h.interiorMap||h.rooms?.length||h.campusArt?.mapAt)continue
    const id=h.campusArt?.id||"leroy-"+way
    const plans=Array.from({length:count},(_,k)=>level(id,k+1,count,way===826209382))
    const angle=Math.atan2(10,61),c=Math.cos(angle),s=Math.sin(angle)
    const local=(a,b)=>[(a-origin[0])*c-(b-origin[1])*s,(a-origin[0])*s+(b-origin[1])*c]
    const door=h.campusArt?.door
    if(door&&Number.isFinite(door.x+door.z)){
      const [x,z]=local(door.x,door.z)
      plans[0].features.push({id:id+"-entry",name:"Entrance",kind:"exit",publicEntry:true,outdoors:true,x,z,to:[]})
    }
    h.campusArt={...h.campusArt,mapAt(a,b,height){
      const f=plans[Math.floor((height+.45)/3)]
      if(!f)return
      const [x,z]=local(a,b)
      const room=f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(room)return {building:id,name,plans,id:f.id,room:room.name,x,z,planAngle:-angle,outline:true}
    }}
  }
}

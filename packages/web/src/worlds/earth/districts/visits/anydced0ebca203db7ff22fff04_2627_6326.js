// Spruce: inferred ground plans, relative to the existing west entry jambs.
// Keep the authored roof, gate, porch, garage and perimeter collision intact.
import {G} from "../../../../core.js"
const plans = [
  {
    id:"spruce-dc4e994a-3cc6-47ea-a961-db05dc0f65a4", corner:7, angle:.0907,
    // Along the street, depth from the facade, width, depth, finish.
    rooms:[
      ["Living room",.22,.22,5.72,5.1,0], ["Kitchen",.22,5.32,5.72,4.93,1],
      ["Hall",5.94,.22,2.55,10.03,0], ["Bedroom",8.49,.22,2.35,6.6,2],
      ["Bath",8.49,7.45,3.96,2.8,1]
    ],
    walls:[[5.94,.15,5.94,2],[5.94,3.75,5.94,6.5],[5.94,8.25,5.94,10.4],
      [.15,5.32,2,5.32],[3.9,5.32,5.94,5.32],
      [8.49,.15,8.49,3.55],[8.49,5.35,8.49,7.45],[8.49,7.45,12.6,7.45],
      [8.49,9.15,8.49,10.4]]
  },
  {
    id:"spruce-371fd58f-a910-4038-a0b3-c18a076311b9", corner:4, angle:.062,
    rooms:[
      ["Garage",-3.45,-4.67,3.22,4.67,3], ["Kitchen",-3.45,.12,3.2,4.43,1],
      ["Bath",-3.45,4.55,3.2,2.82,1], ["Hall",-.25,.32,2.42,7.05,0],
      ["Living room",2.17,.55,2.52,3.68,0], ["Bedroom",2.17,4.23,2.52,3.14,2]
    ],
    walls:[[-.25,-4.85,-.25,.8],[-3.6,0,-2.85,0],[-1.15,0,-.25,0],[-.25,2.5,-.25,5],
      [-.25,6.65,-.25,7.48],[-3.55,4.55,-.25,4.55],
      [2.17,.29,2.17,.56],[2.17,1.8,2.17,5.7],[2.17,7.12,2.17,7.5],
      [2.17,4.23,4.83,4.23]]
  }
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const {id,corner,angle,rooms,walls} of plans){
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.campusArt?.id===id)matches.push(h)
    if(matches.length!==1)continue
    const [h]=matches
    if(h.hidden||h.interior||h.interiorMap||h.rooms?.length||h.campusArt.sprucePlan||
      typeof h.reconstruction!=="function"||typeof h.campusArt.blockedAt!=="function")continue
    // Ring order can differ between tile versions. Select the surveyed corner.
    const [u,v]=corner===7?[2285,3167]:[2291,3207]
    const X=(i-frame.ox+u/4096)*frame.span,Z=(j-frame.oz+v/4096)*frame.span
    if(!h.rim[0].some(([x,z])=>Math.hypot(x-X,z-Z)<.32))continue
    const A=Math.sin(angle),B=Math.cos(angle),shell=h.reconstruction,perimeter=h.campusArt.blockedAt
    const at=(s,d)=>[X+s*A+d*B,Z+s*B-d*A]
    const segments=walls.map(([a,b,c,d])=>[(a+c)/2,(b+d)/2,c-a||.12,d-b||.12])
    if(h.campusArt.mapAt)continue
    // Map axes are south and west, so the street is below the front door.
    const south=corner===4,entry=south?1.42:7.35,[dx,dz]=at(entry,0)
    const mapped=rooms.map(([name,x,depth,w,d],i)=>({
      id:id+"-"+i,name,x,z:-depth-d,w,d,kind:name==="Hall"?"hall":"room"
    }))
    const doors=south?
      [[-2,0,1.7,0],[-.25,-1.65,0,1.7],[-.25,-5.825,0,1.65],
       [2.17,-1.18,0,1.24],[2.17,-6.41,0,1.42]]:
      [[5.94,-2.875,0,1.75],[5.94,-7.375,0,1.75],[2.95,-5.32,1.9,0],
       [8.49,-4.45,0,1.8],[8.49,-8.3,0,1.7]]
    const bath=mapped.find(r=>r.name==="Bath")
    const floor={building:id,id:"F1",floorLabel:"F1",revision:1,y:0,
      estimated:true,partial:true,rooms:mapped,doors:[[entry,0,1.5,0],...doors],
      windows:[],glazingLines:south?[[3.06,-.55,4.51,-.55]]:[[1.635,-.22,4.485,-.22]],
      footprints:[],furniture:[],features:[
        {id:id+"-exit",name:"Front door",x:entry,z:0,kind:"exit",publicEntry:true,outdoors:true,to:[]},
        {id:id+"-bath",name:"Bathroom",x:bath.x+bath.w/2,z:bath.z+bath.d/2,kind:"restroom",to:[]}
      ]}
    // The upper windows suggest a second storey and a smaller attic.
    // No surveyed plan: stair runs, rooms and under-eave limits are inferred.
    const rise=2.82,run=3.84,steps=16
    const [left,right,front,rear,rail,toe]=south?
      [-3.32,4.55,.85,7.26,-.34,1.62]:[1.65,9.38,3.15,7.78,5.02,2.45]
    const lip=toe+run,far=rail+1.12,split=far+1.35
    const upperRooms=[]
    function upstairs(name,a,b,c,e,kind="room"){
      upperRooms.push({id:id+"-up-"+upperRooms.length,name,x:a,z:-e,w:c-a,d:e-b,kind})
    }
    const cut=south?4.1:5.55
    upstairs("Bedroom",left,front,rail,cut)
    upstairs("Bathroom",left,cut,rail,rear)
    upstairs("Landing",rail,front,split,rear,"hall")
    upstairs("Study",split,front,right,rear)
    if(south)upstairs("Bedroom alcove",-3.28,-4.55,-.48,front)
    const pass1=(cut+front)/2,pass2=(cut+rear)/2
    const up={...floor,id:"F2",floorLabel:"F2",y:rise,rooms:upperRooms,
      glazingLines:south?[[-2.75,4.55,-1.1,4.55]]:[],
      doors:[[rail,-pass1,0,1.2],[rail,-pass2,0,1.2],[split,-(lip+rear)/2,0,1.2]],
      features:[{id:id+"-up-bath",kind:"restroom",name:"Bathroom",x:(left+rail)/2,z:-pass2,to:[]}]}
    // The stair well occupies the right side of the landing. Keep its
    // bedroom and bathroom doors on the opposite side of the passage.
    const width=far-rail
    const stairX=split-width,stairEnd=split
    const stair=(x,d)=>x>=stairX&&x<=stairEnd&&d>=toe&&d<=lip
    const onPlan=(list,x,d)=>list.find(r=>x>=r.x&&x<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d)
    const flights=[floor,up]
    for(const [n,f] of flights.entries())f.features.push({id:id+"-flight-"+n,
      name:"Stairs",kind:"stairs",x:stairX+width/2,z:-(n?lip:toe),to:[n?"F1":"F2"]})
    const partitions=[]
    function divider(x,gaps){
      let prev=front
      for(const gap of gaps){
        partitions.push([x,(prev+gap-.6)/2,.1,gap-.6-prev])
        prev=gap+.6
      }
      partitions.push([x,(prev+rear)/2,.1,rear-prev])
    }
    divider(rail,[pass1,pass2])
    divider(split,[(lip+rear)/2])
    partitions.push([(left+rail)/2,cut,rail-left,.1])
    let base,offsetY=0,anchor=0
    const feet=()=>base==null?0:(G.player?.pos?.y??base+offsetY)-offsetY-base
    const local=(x,z)=>[(x-X)*A+(z-Z)*B,(x-X)*B-(z-Z)*A]
    const floors=flights
    h.campusArt={...h.campusArt,door:{x:dx,z:dz},walkAt(px,pz){
      if(base==null)return
      const [x,d]=local(px,pz)
      if(stair(x,d))return base+rise*Math.ceil((d-toe)/run*steps)/steps
      if(feet()>rise-.45&&onPlan(upperRooms,x,d))return base+rise
      if(onPlan(mapped,x,d))return base+.03
    },mapAt(px,pz,height){
      const y=height+anchor
      if(!Number.isFinite(y)||y< -1.2||y>rise+2.55)return
      const [x,d]=local(px,pz),z=-d,f=y>=rise-.45?up:floor
      const room=onPlan(f.rooms,x,d)
      if(!room)return
      return {building:id,name:south?"1605 Spruce Street":"1601 Spruce Street",
        plans:floors,id:f.id,room:stair(x,d)?"Stairs":room.name,x,z,planAngle:Math.PI/2-angle,outline:true}
    },sprucePlan:rooms.map(([name,s,d,w,l])=>({
      name,outline:[at(s,d),at(s+w,d),at(s+w,d+l),at(s,d+l)]
    })),blockedAt(x,z){
      if(perimeter(x,z))return true
      const s=(x-X)*A+(z-Z)*B,d=(x-X)*B-(z-Z)*A
      const hit=([a,b,w,l])=>Math.abs(s-a)<=w/2+.06&&Math.abs(d-b)<=l/2+.06
      if(d>toe+.08&&d<lip-.06&&Math.min(Math.abs(s-stairX),Math.abs(s-stairEnd))<.09)return true
      if(feet()>rise-.45){
        if(stair(s,d))return false
        if(!onPlan(upperRooms,s,d))return upperRooms.some(r=>
          s>r.x-.17&&s<r.x+r.w+.17&&-d>r.z-.17&&-d<r.z+r.d+.17)
        if(Math.abs(d-toe)<.14&&s>=stairX&&s<=stairEnd)return true
        return partitions.some(hit)
      }
      return segments.some(hit)
    }}
    h.reconstruction=(build,ctx)=>{
      shell(build,ctx)
      function block(s,d,w,l,y,height,color){
        const [x,z]=at(s,d)
        ctx.box(x,build.base+y,z,w,height,l,angle-Math.PI/2,color)
      }
      base=build.base
      offsetY=ctx.offset?.y??0
      anchor=ctx.ground(dx,dz)-base
      function slab(a,b,c,e){
        if(c>a&&e>b)block((a+c)/2,(b+e)/2,c-a,e-b,rise-.075,.15,"#ad845f")
      }
      slab(left,front,stairX,rear)
      slab(stairEnd,front,right,rear)
      slab(stairX,lip,stairEnd,rear)
      slab(stairX,front,stairEnd,toe)
      if(south)slab(-3.28,-4.55,-.48,front)
      for(const [s,d,w,l] of partitions)block(s,d,w,l,rise+1.02,2.04,"#efe0c9")
      for(let k=0;k<steps;k++){
        const d=toe+run*(k+.5)/steps,y=rise*(k+1)/steps
        block(stairX+width/2,d,width,run/steps,y/2,y,"#996641")
        block(stairX+width/2,d,width+.03,run/steps+.018,y-.022,.044,"#d4ae7c")
        for(const x of [stairX,stairEnd]){
          if(k%2===0)block(x,d,.045,.045,y+.43,.86,"#664932")
          block(x,d,.062,run/steps+.01,y+.88,.08,"#69422c")
        }
      }
      for(const [name,s,d,w,l,finish] of rooms){
        block(s+w/2,d+l/2,w,l,.015,.03,["#b88c66","#96b6ae","#bfaa91","#928e86"][finish])
        if(name==="Bath"){
          block(s+w/2,d+l-.46,w-.32,.74,.27,.49,"#ede9d9")
          block(s+w/2,d+l-.46,w-.52,.54,.525,.03,"#accaca")
        }else if(name==="Bedroom"){
          block(s+w/2,d+l-1.12,1.41,1.96,.26,.47,"#775b48")
          block(s+w/2,d+l-1.12,1.37,1.9,.56,.15,"#759593")
          block(s+w/2,d+l-.44,1.15,.41,.69,.13,"#ffefdc")
        }else if(name==="Kitchen"){
          block(s+.39,d+l/2,.61,l-.24,.45,.87,"#637871")
          block(s+.39,d+l/2,.68,l-.19,.92,.07,"#f4dfc3")
        }else if(name==="Living room"){
          const side=corner===7?s+.62:s+w-.62
          block(side,d+1.92,.85,2.25,.29,.52,"#87604a")
          block(side,d+1.92,.79,2.18,.6,.14,"#cc985c")
        }
      }
      for(const [s,d,w,l] of segments){
        block(s,d,w,l,1.24,2.46,"#eddec6")
        block(s,d,w+.04,l+.04,.105,.16,"#805f49")
        block(s,d,w+.04,l+.04,2.46,.08,"#a88362")
      }
    }
  }
}

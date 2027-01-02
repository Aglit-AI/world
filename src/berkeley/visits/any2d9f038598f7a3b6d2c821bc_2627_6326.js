// EFTO-4702. OpenStreetMap contributors, ways 827135719 and 827135723.
// Google Maps aerial, 37.88023,-122.25810: 1542 is behind 1544. The rear
// cottage has no verified internal connection. Do not route through the yard.
// No public floor plan confirmed. Openings, rooms, stair runs and finishes
// are gameplay estimates. Keep surveyed shells and existing interiors intact.
import {G} from "../../core.js"
import {preserved} from "../handmade.js"
import {introductions} from "../guide.js"

const sites=[
  [827135719,"1542–1544 La Loma Avenue",[[3657,2827],[3655,2814],[3651,2815],[3648,2801],[3660,2799],[3661,2804],[3670,2803],[3671,2811],[3669,2812],[3671,2830],[3662,2831],[3661,2827],[3658,2827],[3660,2837],[3648,2839],[3647,2828]],8],
  [827135723,"1546 La Loma Avenue",[[3681,2832],[3700,2830],[3700,2832],[3710,2830],[3713,2849],[3703,2850],[3702,2849],[3684,2851]],3]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [way,name,ring,edge] of sites){
    const p=ring.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
    const close=([a,b],[x,z])=>Math.hypot(a-x,b-z)<.85
    const hits=new Set()
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const outline=h.rim[0]
      // Dev geography pack 5f1c6080 omits the two south-wall jogs at 1546.
      // Match that exact six-corner variant too. The entrance edge is unchanged.
      const matches=points=>outline.length===points.length&&points.every(a=>outline.some(b=>close(a,b)))&&
        outline.every(b=>points.some(a=>close(a,b)))
      if(matches(p)||way===827135723&&matches([...p.slice(0,5),p[7]]))hits.add(h)
    }
    if(hits.size!==1)continue
    const [h]=hits
    if(preserved(h)||h.campusArt||h.authored||h.hidden||h.part||h.model||h.edited||
       h.reconstruction||h.lift||h.entry||h.interior||h.rooms?.length||h.interiorMap||
       h.mountedFloor||h.residence||h.reviewedShell||h.interiorDoors||h.entryId)continue
    const r=h.rim[0],a=r.find(q=>close(q,p[edge])),b=r.find(q=>close(q,p[edge+1]))
    const side=r.findIndex((q,n)=>q===a&&r[(n+1)%r.length]===b||q===b&&r[(n+1)%r.length]===a)
    if(side<0)continue
    mount(h,way,name,side,a,b)
  }
}
function mount(h,way,name,side,[ax,az],[bx,bz]){
  const X=(ax+bx)/2,Z=(az+bz)/2,angle=Math.atan2(bz-az,bx-ax)
  const C=Math.cos(angle),S=Math.sin(angle)
  const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
  const local=(a,b)=>[(a-X)*C+(b-Z)*S,(b-Z)*C-(a-X)*S]
  const id="laloma-"+way,north=way===827135719
  const requested=h.levels||Math.max(1,Math.round((h.height||3)/3.4))
  if(!Number.isInteger(requested)||requested<1||requested>4)return
  // The uphill sill can leave less headroom than the nominal shell height.
  // Keep the street level and omit any inferred floor that cannot fit.
  let count=requested
  function fit(base,eave){
    const clear=eave-base-.12
    count=Math.max(1,Math.min(requested,Math.floor(clear/2.42)))
    return clear/count
  }
  const door={id:id+"-entry",x:X,z:Z,width:1.6,length:1.6,normal:Math.atan2(S,-C),primary:true}
  const plans=[],state={}
  const wood="#936445",cream="#ece3cf",iron="#344941",tile="#a6beb1"
  // Rotated return flight for the uphill house, straight rear approach at 1546.
  const stair=(u,v)=>north?[-3.95-v,4.85+u]:[u,8+v]
  const stairCoords=(x,z)=>north?[z-4.85,-x-3.95]:[x,z-8]
  const run=3.65,depth=run+1.1
  const within=(x,z,r)=>x>=r.x&&z>=r.z&&x<=r.x+r.w&&z<=r.z+r.d
  const locate=(x,z)=>plans[0]?.rooms.find(r=>within(x,z,r))
  const panes=north?[-2.5,2.55]:[-2.6,2.45]
  h.name ||= name
  if(h.name===name&&!introductions.has(name))introductions.set(name,{title:name,
    text:north?"The two addresses share this hillside lot. La Vereda Road branches off just uphill.":"Cedar Street ends at La Loma. Look across the bend for Cedar Path.",
    url:"https://www.openstreetmap.org/way/"+way})
  h.campusArt={id,door,plans,entryId:door.id,streetEdges:new Set([side]),
    splitContact(n,wall){
      if(n!==side||!state.pitch)return false
      wall(ax,az,...world(-.8,0));wall(...world(.8,0),bx,bz)
      return true
    },
    mapAt(a,b,y){
      if(!state.pitch||y<-.45||y>=count*state.pitch)return
      const [x,z]=local(a,b),f=plans[Math.max(0,Math.round(y/state.pitch))]
      const r=f?.rooms.find(q=>within(x,z,q))
      if(r)return {building:id,name,plans,id:f.id,room:r.name,x,z,planAngle:angle,
        outline:true,estimated:true,trainingEligible:false,obstacles:[]}
    },
    walkAt(a,b){
      const [x,z]=local(a,b)
      if(!state.pitch||!locate(x,z))return
      const y=G.player?.pos?.y-state.offset-state.base
      if(!Number.isFinite(y))return
      const [u,v]=stairCoords(x,z)
      let best
      for(let k=0;k<count;k++){
        let level=k
        if(count>1&&Math.abs(u)<1.25&&v>.01&&v<=depth){
          if(k===count-1)continue
          level+=v>=run?.5:u<0?v/(2*run):1-v/(2*run)
        }
        const top=level*state.pitch
        if(Math.abs(top-y)<1.05&&(best==null||Math.abs(top-y)<Math.abs(best-y)))best=top
      }
      if(best!=null)return state.base+best
    },
    wall(b,{ground,box,openings}){
      const base=ground(X,Z),pitch=fit(base,b.eave)
      if(!(pitch>=2.42))return
      function trim(x,y,w,height,color,role){
        const [a,c]=world(x,0)
        box(a,base+y,c,w,height,.13,-angle,color,role)
      }
      openings.push({x:X,z:Z,nx:S,nz:-C,w:1.6,lo:base-.12,hi:base+2.24})
      for(const x of [-.85,.85])trim(x,1.13,.1,2.26,wood)
      trim(0,2.29,1.8,.1,wood)
      for(let k=0;k<count;k++)for(const x of panes){
        const [a,c]=world(x,0),lo=k*pitch+.85
        openings.push({x:a,z:c,nx:S,nz:-C,w:1.65,lo:base+lo,hi:base+lo+1.3})
        trim(x,lo+.65,1.65,1.3,"#6d898d","pane")
        for(const dx of [-.84,0,.84])trim(x+dx,lo+.65,.065,1.36,cream,"windowFrame")
        for(const dy of [0,1.3])trim(x,lo+dy,1.78,.09,cream,"windowFrame")
      }
    },
    interior(b,{ground,box,offset,store,solid}){
      const base=ground(X,Z),pitch=fit(base,b.eave)
      plans.length=0
      state.pitch=0
      if(!(pitch>=2.42))return
      Object.assign(state,{base,pitch,offset:offset?.y||0})
      b.doors.push({...door,y:base})
      for(let k=0;k<count;k++){
        const y=k*pitch,code="F"+(k+1),rooms=[],doors=[],features=[],furniture=[]
        const plan={building:id,id:code,index:k,y,floorLabel:code+" · inferred",estimated:true,
          partial:true,trainingEligible:false,rooms,doors,features,furniture,links:[],footprints:[],
          windows:panes.map(x=>[x,0,1.65,0])}
        plans.push(plan)
        function block(x,z,w,d,h,color,lift=0){
          const [a,c]=world(x,z)
          box(a,base+y+lift+h/2,c,w,h,d,-angle,color)
          if(store&&offset)store.add(solid(offset.x+a,offset.z+c,w/2,d/2,-angle,
            offset.y+base+y+lift,offset.y+base+y+lift+h,"smooth",{noGrip:true}))
        }
        function room(label,x,z,w,d,kind="room",surface="#c3a486"){
          rooms.push({id:code+"-"+rooms.length,name:label,x,z,w,d,kind,
            visitRings:[[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]})
          if(surface)block(x+w/2,z+d/2,w,d,.11,surface,-.11)
        }
        function partition(x,z,len,alongX,gap){
          const strip=(center,length)=>block(x+(alongX?center:0),z+(alongX?0:center),
            alongX?length:.09,alongX?.09:length,pitch,cream)
          if(gap==null)return strip(len/2,len)
          strip((gap-.55)/2,gap-.55)
          strip((gap+.55+len)/2,len-gap-.55)
          doors.push([x+(alongX?gap:0),z+(alongX?0:gap),alongX?1.1:0,alongX?0:1.1])
        }
        if(!k){
          doors.push([0,0,1.6,0])
          features.push({kind:"exit",name:"La Loma Avenue",x:0,z:0,outdoors:true,to:[]})
        }else block(0,0,1.6,.11,pitch,cream)
        const end=north?3.6:6.6
        room("Hall",-.85,0,1.7,end,"hall")
        room(k?"Study":"Living room",-3.95,0,3.1,north?3.6:3.5)
        room(k?"Bedroom":"Kitchen",.85,0,north?3.15:2.45,north?2.8:3.5)
        partition(-.85,0,north?3.6:3.5,false,1.7)
        partition(.85,0,north?2.8:3.5,false,1.45)
        const bathX=.85,bathZ=north?2.8:3.5,bathD=north?2.8:3.1
        room("Bathroom",bathX,bathZ,north?1.25:2.45,bathD,"room",tile)
        partition(.85,bathZ,north?3.15:2.45,true)
        partition(.85,bathZ,bathD,false,1.5)
        features.push({kind:"restroom",name:"Bathroom",x:1.45,z:bathZ+1.5,to:[]})
        block(1.48,bathZ+.45,.58,.72,.43,"#f2f4ee")
        block(1.48,bathZ+.15,.56,.18,.86,"#f2f4ee")
        block(1.48,bathZ+bathD-.3,.75,.48,.82,"#eef5f0")
        block(north?-2.6:-3.32,north?.55:1.85,north?2.1:.95,north?.82:2.1,.46,north?"#728b79":"#577482")
        block(north?-2.6:-3.78,north?.14:1.85,north?2.1:.16,north?.16:2.1,.85,wood)
        block(2.9,1.42,.64,2.1,k?.5:.86,wood)
        if(north){
          room("Cross passage",-3.95,3.6,4.8,2.5,"hall")
          partition(-3.95,3.6,3.1,true,1.65)
          partition(2.1,2.8,2.8,false)
          
          room("Bedroom",-8.05,1,4.1,2.6)
          partition(-8.05,3.6,4.1,true)
          partition(-3.95,1,2.6,false,1.3)
          partition(-8.05,1,4.1,true)
          block(-6.75,2.1,2.1,1.25,.49,"#7a9388")
        }else{
          room("Bedroom",-3.95,3.5,3.1,3.1)
          partition(-3.95,3.5,3.1,true)
          partition(-.85,3.5,3.1,false,1.5)
          block(-3,5.05,1.4,2.08,.49,"#8b999f")
          room("Landing",-3.95,end,7.25,1.4,"hall")
          partition(-3.95,end,3.1,true)
          partition(.85,end,2.45,true)
          for(const [left,width,label] of [[-3.95,2.7,"Bedroom"],[1.25,2.05,"Laundry"]]){
            room(label,left,8,width,depth)
            partition(left,8,width,true,width/2)
          }
        }
        const flight=(u,v,w,d,h,color,lift=0)=>block(...stair(u,v),north?d:w,north?w:d,h,color,lift)
        room(count>1?"Stairs":"Dining room",...stair(-1.25,north?depth:0),
          north?depth:2.5,north?2.5:depth,count>1?"hall":"room",count>1?null:wood)
        if(count===1){
          flight(0,2.6,1.15,1.65,.75,wood)
          continue
        }
        for(const dir of [-1,1]){
          flight(dir*1.25,depth/2,.09,depth,1.02,iron)
          const next=k+dir
          if(next<0||next>=count){flight(-dir*.62,0,1.24,.09,1,iron);continue}
          const [x,z]=stair(-dir*.62,0)
          features.push({kind:"stairs",name:dir>0?"Up":"Down",x,z,id:code+dir,
            connectionId:id+"-"+Math.min(k,next),to:["F"+(next+1)]})
        }
        if(k+1<count){
          flight(0,run+.55,2.5,1.1,.14,wood,pitch/2-.14)
          // Enclose the downhill edge without obstructing the turn.
          flight(0,depth-.045,2.5,.09,1.12,iron,pitch/2)
          for(const side of [-1,1])flight(side*1.25,run+.55,.09,1.1,1.12,iron,pitch/2)
          const steps=Math.ceil(pitch/.35)
          for(let n=0;n<steps;n++)for(const sign of [-1,1]){
            const v=(n+.5)*run/steps,top=pitch*(sign<0?(n+1)/(2*steps):1-n/(2*steps))
            flight(sign*.625,v,1.25,run/steps,.14,wood,top-.14)
            flight(sign*.045,v,.08,run/steps,.95,iron,top)
          }
        }
      }
    }
  }
}

// OSM contributors, ways 819914982 and 819915114, z14/2627/6327.
// 2227–2229 Parker: multifamily listing, off-street parking only.
// These are partial inferred ground plans, not surveyed apartments.
// The rear structure's use, upper levels and below-grade spaces are unknown.
// Keep private thresholds and all exterior work under the shell's control.
const sites = [
  {way:819914982, name:'2227–2229 Parker Street', front:[[2649,2847],[2670,2844]], back:[2665,2815]},
  {way:819915114, name:'Parker Street rear building', front:[[2638,2777],[2653,2775]], back:[2652,2766]}
]

function fit(h,site,frame){
  const ring=h.rim?.[0]
  if(!ring || h.rim.length!==1) return
  const pins=[...site.front,site.back].map(([u,v])=>{
    const x=(2627-frame.ox+u/4096)*frame.span
    const z=(6327-frame.oz+v/4096)*frame.span
    return ring.find(([a,b])=>Math.hypot(x-a,z-b)<.8)
  })
  if(pins.some(p=>!p)) return
  const [[x,z],[a,b],[r,t]]=pins
  const yaw=Math.atan2(z-b,a-x), c=Math.cos(yaw), s=Math.sin(yaw)
  const width=Math.hypot(a-x,b-z), depth=(a-r)*s+(b-t)*c
  if(!(width>6 && depth>3.4 && width<11 && depth<16)) return
  return {width,depth,yaw,at:(u,d)=>[x+c*u-s*d,z-s*u-c*d],
    local:(X,Z)=>[(X-x)*c-(Z-z)*s,(x-X)*s+(z-Z)*c]}
}

function groundPlan(site,w,d){
  const plan={building:String(site.way),id:'ground',floorLabel:'Ground · inferred',
    y:0,estimated:true,partial:true,source:'https://www.openstreetmap.org/way/'+site.way+' · footprint only. Layout inferred.',
    rooms:[],doors:[],windows:[],glazingLines:[],features:[],footprints:[],furniture:[]}
  const parts=[],obstacles=[]
  function room(name,l,r,start,end){
    plan.rooms.push({id:'ground-'+plan.rooms.length,name,kind:'room',x:l,z:-end,w:r-l,d:end-start})
  }
  function part(l,r,start,end,height,color){
    const u=(l+r)/2,v=(start+end)/2
    parts.push([u,v,r-l,end-start,height,color])
    obstacles.push([u,0,-v,r-l,height,end-start])
    plan.footprints.push({kind:height>1.8?'partition':'furniture',
      points:[[l,-end],[r,-end],[r,-start],[l,-start]]})
  }
  if(site.way===819915114){
    room('Layout unknown',0,w,0,d)
    return {plan,parts,obstacles}
  }
  // A central service core keeps the entire frontage and perimeter glazing clear.
  const left=w/2-1.25,right=w/2+1.25,near=d*.39,far=near+2.45
  room('Living area',0,w,0,near)
  room('Bathroom',left,right,near,far)
  room('Passage',0,left,near,far)
  room('Kitchen',right,w,near,far)
  room('Rear room',0,w,far,d)
  const plaster='#e2d9c7', oak='#92684c', stone='#b6b4aa'
  for(const x of [left,right]) part(x-.055,x+.055,near,far,2.35,plaster)
  part(left,right,far,far+.11,2.35,plaster)
  part(left,w/2-.53,near-.11,near,2.35,plaster)
  part(w/2+.53,right,near-.11,near,2.35,plaster)
  plan.doors.push([w/2,-near,1.06,0])
  part(left+.12,left+.88,far-.56,far-.05,.84,stone)
  part(right-.69,right-.2,far-.8,far-.05,.45,'#edece6')
  part(right+.06,right+.64,near+.14,far-.14,.91,oak)
  part(left-.82,left-.12,near-1.9,near-.38,.73,'#7b9285')
  return {plan,parts,obstacles}
}

export function apply(data,frame,key,i,j){
  if(i!==2627 || j!==6327) return
  const houses=new Set()
  for(const cell of data.cells.values()) for(const h of cell.houses) houses.add(h)
  for(const site of sites){
    const matches=[]
    for(const h of houses){
      const art=h.campusArt
      if(!art || h.detailTier!==1 || !h.reconstruction || !art.blockedAt ||
         h.mountedFloor || h.plan || art.mapAt || art.walkAt || art.tickEntry || art.interior) continue
      const basis=fit(h,site,frame)
      if(basis) matches.push([h,basis])
    }
    if(matches.length!==1) continue
    const [[h,{width,depth,yaw,at,local}]]=matches
    if(site.way===819914982 && (depth<11 || width<8.4 || h.height<2.7)) continue
    const {plan,parts,obstacles}=groundPlan(site,width,depth)
    const shell=h.reconstruction, art=h.campusArt
    let datum
    h.reconstruction=function(b,kit){
      shell.call(this,b,kit)
      if(!kit.visualOnly) datum=b.base-kit.ground(...at(width/2,0))
      for(const [u,v,w,d,height,color] of parts){
        const [x,z]=at(u,v)
        kit.box(x,b.base+height/2,z,w,height,d,yaw,color)
      }
    }
    h.campusArt={...art,
      blockedAt(x,z){
        if(art.blockedAt(x,z)) return true
        const [u,v]=local(x,z)
        return parts.some(([a,b,w,d])=>Math.abs(u-a)<w/2 && Math.abs(v-b)<d/2)
      },
      mapAt(x,z,height){
        if(!Number.isFinite(datum) || Math.abs(height-datum)>1.6) return
        const [u,v]=local(x,z)
        const room=plan.rooms.find(r=>u>=r.x && u<r.x+r.w && -v>=r.z && -v<r.z+r.d)
        if(!room) return
        return {name:site.name+' · inferred',plans:[plan],id:plan.id,x:u,z:-v,
          room:room.name,obstacles,planAngle:-yaw,outline:true}
      }}
  }
}

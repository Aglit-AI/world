// map-ref: q4719402-slwa-cultural-centre
// Alexander Library Building, Perth. Research 2026-12-28. OSM contributors
// way 42506693, OpenFreeMap 20261220_080001_pt 14/13464/9727, metres E/S.
// Entry tie: indoor path 1313236189 meets approach at (18.9,35.6).
// https://slwa.wa.gov.au/sites/default/files/2024-07/CMD809_Venues%20pack%20for%20Priava_2023.pdf#page=6
// CMD453 Aug 2023 p6 indexed plan labels: Cultural Centre entry, Welcome
// Desk, Discovery Lounge. Not a dimensioned survey. 2025 plan image unavailable:
// https://slwa.wa.gov.au/sites/default/files/2025-09/State%20Library%20of%20Western%20Australia%20Wayfinder%20Map_0.pdf
// https://slwa.wa.gov.au/plan-my-visit/hours-transport-access/access-inclusion/state-library-building
// Official access notes: level tactile path, one outer slider, two inner
// sliders (southern wider), low soft seats and a lowered reception section.
// Entrance photographs, captures undated: dark sign band, short dark bollards,
// carpet tiles, soffit lights and glazed screens. WheelEasy and Miles Noel:
// https://files.wheeleasy.org/media/places/67cb5f958773fe00e0c8a55e/6Mxhh9a7uAgrsN86GRwHRk8B1mMNwrvc.webp
// https://avr-assets.fringeworld.com.au/uploads/avr/image_venue/image/3c392d42-8abe-464b-9557-5d4beb6a9f7e/user_crop_SLWA_High_Res_Miles_Noel_Studio__20_of_140__Visitors_at_front_entrance.jpg?ts=1757903621
// Ground only. High confidence in entry sequence, estimated westward turn,
// internal extents, seat/desk poses, finishes, lighting and grade. No claimed
// link to theatre, Francis St, cafe, security gates, lifts or other floors.
// Temporary precinct fencing and artwork anchors unverified.
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q4719402',name='State Library of Western Australia'
const ties=[[25.5,35.6],[-18.1,34.6],[-44.9,30.1],[-44.4,-13],
  [11.3,-38.3],[49.8,-4.9],[33.1,14.3],[38.2,20.4]]
const buff='#b6a38c',cream='#e4d9c5',slate='#383638',oak='#b37b4e'
const sides=[-1,1],half=3,back=-12,edge=1,end=14,clear=1.25,left=-16
function libraryOutline(frame){
  const [cx,cz]=frame.position(-31.94897,115.86057)
  const near=([x,z],[a,b])=>Math.hypot(x-cx-a,z-cz-b)<1.2
  const matches=h=>h.rim?.[0]&&ties.every(t=>h.rim[0].some(p=>near(p,t)))
  return {near,matches}
}

// OFM marks way 42506693 hide_3d without a supporting tower at 22 m.
// Move the original polygon including any holes, only for a unique match.
export function restoreLibrary(hidden,at,frame){
  const {near,matches}=libraryOutline(frame)
  const candidates=hidden.filter(matches)
  if(candidates.length!==1)return
  const h=candidates[0],ring=h.rim[0]
  if(h.lift||h.height!==22||!ring.some((p,i)=>near(p,ties[0])&&near(ring[(i+1)%ring.length],ties[1])))return
  const {houses}=at(h.x,h.z)
  if(houses.some(matches))return
  hidden.splice(hidden.indexOf(h),1)
  houses.push(h)
}

export function apply(data,frame,key,i,j){
  if(i!==13464||j!==9727)return
  const {near,matches}=libraryOutline(frame)
  let owner
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!matches(h))continue
    if(owner||h.lift||h.campusArt||h.authored||h.protected||
      h.detailTier===1||h.part||h.tiered||h.model||h.profile||h.residence)return
    owner=h
  }
  if(!owner)return
  const ring=owner.rim[0],next=i=>(i+1)%ring.length
  const front=ring.findIndex((p,i)=>near(p,ties[0])&&near(ring[next(i)],ties[1]))
  if(front<0)return
  const [a,b]=ring[front],[u,v]=ring[next(front)],length=Math.hypot(a-u,b-v)
  const c=(a-u)/length,s=(v-b)/length,yaw=Math.atan2(s,c)
  // Keep the mapped 6.6 m offset from the SE corner. Door is recessed
  // two metres from the edge. Map glazing shares the standard z=-1 line.
  const ox=a-6.6*c-s*edge,oz=b+6.6*s-c*edge
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const [rim,...holes]=owner.rim.map(r=>r.map(p=>local(...p))),[dx,dz]=world(0,-1)
  function within(poly,x,z){
    let hit=false
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[u,v]=poly[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
    }
    return hit
  }
  const voidAt=(x,z)=>holes.some(r=>within(r,x,z))
  const door={id:id+'-plaza',x:dx,z:dz,normal:yaw,length:2*clear,width:2*clear,primary:true,glazedEntry:true}
  const air={id:'airlock',name:'Entrance',kind:'hall',x:-half,z:back,w:2*half,d:-1-back}
  const foyer={id:'foyer',name:'Foyer',kind:'hall',x:left,z:back,w:-half-left,d:air.d}
  const inside=(x,z)=>x>=left&&x<=half&&z>=back&&z< -1&&!voidAt(x,z)
  const paved=(x,z)=>Math.abs(x)<=half&&z>=-1&&z<=end
  const plan={building:id,id:'G',floorLabel:'G',revision:2,y:0,estimated:true,partial:true,
    source:'https://slwa.wa.gov.au/plan-my-visit/hours-transport-access/floor-plans-level',
    rooms:[air,foyer],doors:[],windows:[],glazingLines:[],footprints:[],furniture:[],
    features:[{id:id+'-plaza',name:'Perth Cultural Centre',kind:'exit',x:0,z:-1,
      outdoors:true,publicEntry:true,to:[]},
      {id:id+'-welcome',name:'Welcome Desk',kind:'service',x:-12.4,z:-6.5,to:[]}]}
  const plans=[plan],parts=[],blocks=[],obstacles=[],lamps=[]
  function box(x,z,y,w,h,d,color,solid=false){
    if(color)parts.push({x,z,y,w,h,d,color})
    if(!solid)return
    blocks.push({x,z,y,w,h,d,screen:color==='glass'})
    if(y+h/2<=0||y-h/2>2||z>-.5)return
    obstacles.push([x,y-h/2,z,w,h,d])
    plan.footprints.push({kind:h>2?'partition':'furniture',points:
      [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  const mid=(back-1)/2
  for(const r of plan.rooms){
    box(r.x+r.w/2,mid,-.18,r.w,.36,r.d,null,true)
    box(r.x+r.w/2,mid,4.92,r.w,.24,r.d,cream,true)
  }
  box((left+half)/2,back-.12,2.4,half-left,.24+4.56,.24,cream,true)
  box(left-.12,mid,2.4,.24,4.8,air.d,buff,true)
  box(half+.12,mid,2.4,.24,4.8,air.d,cream,true)
  // Frontage beyond the worked bay remains solid to the original corners.
  for(const [a,b] of [[6.6-length,left],[half,6.6]])
    box((a+b)/2,edge-.2,2.4,b-a,4.8,.4,buff,true)
  box((left+half)/2,0,4.92,half-left,.24,2,slate,true)
  for(const x of [left,half])box(x,0,2.4,.22,4.8,2,buff,true)
  for(let j=0;j<5;j++){
    const w=foyer.w/5,x=left+(j+.5)*w
    box(x,-1,1.88,w,3.4,.03,'glass',true)
    box(x,-1,.09,w,.18,.21,slate,true)
    box(x,-1,4.19,w,1.22,.2,cream,true)
    box(x-w/2,-1,1.87,.085,3.45,.11,slate)
    plan.windows.push({x,z:-1,width:w})
  }
  const portals=[{x:0,z:-1,half:clear,side:false},
    {x:-half,z:-3.85,half:1.08,side:true},{x:-half,z:-9.25,half:.9,side:true}]
  const leaves=[]
  for(const p of portals){
    plan.doors.push([p.x,p.z,p.side?0:2*p.half,p.side?2*p.half:0])
    for(const k of sides){
      const u=k*p.half/2
      leaves.push({portal:p,k,x:p.x+(p.side ? .09 : u),z:p.z+(p.side?u:.09),
        w:p.side ? .065 : p.half,d:p.side?p.half:.065})
      if(p.side)box(-half,p.z+k*(p.half+.04),1.39,.11,2.78,.08,slate)
      else{
        const w=half-clear,x=k*(clear+w/2)
        box(x,-1,1.39,w,2.78,.04,'glass',true)
        box(k*(clear+.04),-1,1.39,.08,2.78,.11,slate)
        box(x,-.97,.96,w,.085,.02,'#d6e3e4')
        plan.windows.push({x,z:-1,width:w})
      }
    }
  }
  const [,south,north]=portals
  for(const [a,b] of [[back,north.z-north.half],[north.z+north.half,south.z-south.half],[south.z+south.half,-1]]){
    plan.glazingLines.push([-half,a,-half,b])
    box(-half,(a+b)/2,1.39,.04,2.78,b-a,'glass',true)
    box(-half+.03,(a+b)/2,.95,.02,.075,b-a,'#bacfd3')
  }
  box(-half,mid,3.79,.16,2.02,air.d,slate,true)
  box(0,-1,3.79,air.w,2.02,.28,slate,true)
  for(const k of sides){
    box(k*2.93,-1,1.39,.14,2.78,.24,slate,true)
    box(k*2.7,.6,2.4,.38,4.8,.52,buff,true)
  }
  // Low upholstered seating and recessed knee space at the welcome desk.
  const seats=[[-8.4,-10.9],[-8.4,-2.13]]
  for(const [x,z] of seats){
    const k=z<mid?-1:1
    box(x,z,.23,2.78,.4,.82,'#43575a')
    box(x,z+k*.36,.6,2.78,.65,.16,'#44696c')
    for(let i=-1;i<=1;i++)box(x+.92*i,z,.45,.9,.14,.68,'#719493')
    box(x,z,.44,2.78,.88,.86,null,true)
    plan.furniture.push([x,z,2.78,.86])
  }
  const counter=-13.65
  for(const k of sides){
    box(counter,mid+k*1.94,.51,1.42,1.02,2.44,oak,true)
    box(counter,mid+k*1.94,1.06,1.5,.08,2.44,cream)
    box(counter,mid+k*1.94,1.33,.1,.45,.69,slate)
    for(let j=0;j<12;j++)box(counter+.718,mid+k*(.8+j*.2),.51,.018,.9,.035,'#805439')
  }
  box(counter,mid,.77,1.5,.075,1.44,cream,true)
  plan.furniture.push([counter,mid,1.5,6.32])
  // Leaflet shelves along the staffed side. Keep the return loop free.
  for(let j=0;j<4;j++){
    box(left+.28,mid,.62+j*.63,.55,.045,5.6,oak)
    for(let n=0;n<20;n++)box(left+.32,mid-2.6+n*.27,.84+j*.63,.22,.4,.23,
      ['#798d93','#c89146','#793c38','#6d7661'][(n+3*j)%4])
  }
  box(left+.28,mid,1.45,.55,2.9,5.6,null,true)
  for(const z of [-3.1,-6.5,-9.9])for(const x of [-13,-8,-4.6,0])lamps.push([x,4.39,z])
  for(const x of [-1.65,1.65])lamps.push([x,4.39,.28])
  // Tall dark fascia, ribbed returns and sheltered arrival lights.
  for(let i=0;i<22;i++){
    const x=half+.4+.14*i
    box(x,edge+.025,2.4,.048,4.8,.052,'#c7bba7')
  }
  for(const k of sides)blocks.push({x:k*2.24,z:2.4,y:.5,w:.15,h:1,d:.15})
  const contacts=[...blocks.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2),...leaves]
  const mask=data.mask
  if(mask){
    const previous=mask.paving
    mask.paving=(x,z)=>{
      if(previous?.(x,z))return true
      if(Math.abs(x-ox)>22||Math.abs(z-oz)>22)return false
      const [a,b]=local(x,z)
      return inside(a,b)||paved(a,b)
    }
  }
  let floor,ground,origin
  // Live contacts for play. Only review the fully open route if mounted.
  const opened=obstacles.slice()
  function pose(leaf,t){
    const {portal:p,k}=leaf
    const u=k*(p.half/2+(p.half+.09)*t)
    return [p.x+(p.side ? .09 : u),p.z+(p.side?u:.09)]
  }
  for(const leaf of leaves){
    const [x,z]=pose(leaf,1)
    opened.push([x,0,z,leaf.w,2.74,leaf.d])
    leaf.row=[leaf.x,0,leaf.z,leaf.w,2.74,leaf.d]
    obstacles.push(leaf.row)
  }
  const reviewObstacles=()=>leaves.every(p=>p.hit&&p.group?.parent)?opened:obstacles
  function tickEntry(px,pz){
    const [x,z]=local(px,pz)
    for(const leaf of leaves){
      const p=leaf.portal
      const t=Math.max(0,Math.min(1,(4.2-Math.hypot(x-p.x,z-p.z))/2.2))
      const [u,v]=pose(leaf,t)
      leaf.x=leaf.row[0]=u
      leaf.z=leaf.row[2]=v
      if(leaf.group)leaf.group.position.set(leaf.x,0,leaf.z)
      if(leaf.hit){
        const [a,b]=world(leaf.x,leaf.z)
        leaf.hit.x=origin.x+a;leaf.hit.z=origin.z+b
      }
    }
  }
  // Sample the existing ten-metre ground triangles at their break lines.
  function datum(base){
    let y=base
    const sample=(x,z)=>{y=Math.max(y,ground(x,z))}
    const corners=[[left,back],[half,back],[half,-1],[left,-1]].map(p=>world(...p))
    for(let i=0;i<4;i++){
      const [x,z]=corners[i],[u,v]=corners[(i+1)%4]
      sample(x,z)
      for(const [a,b] of [[x,u],[z,v],[x+z,u+v]]){
        for(let q=Math.ceil(Math.min(a,b)/10)*10;q<Math.max(a,b);q+=10){
          const t=(q-a)/(b-a)
          sample(x+(u-x)*t,z+(v-z)*t)
        }
      }
    }
    for(let x=Math.ceil((ox-18)/10)*10;x<=ox+18;x+=10)
      for(let z=Math.ceil((oz-18)/10)*10;z<=oz+18;z+=10)
        if(inside(...local(x,z)))sample(x,z)
    return y+.09
  }
  const rows=30,cols=12,grid=[]
  function grade(x,z){
    const u=(x+half)*cols/air.w,v=(z+1)*rows/(end+1)
    const i=Math.min(cols-1,Math.max(0,Math.floor(u))),j=Math.min(rows-1,Math.max(0,Math.floor(v)))
    const a=u-i,b=v-j,p=grid[j],q=grid[j+1]
    return p[i]*(1-Math.max(a,b))+q[i+1]*Math.min(a,b)+
      (a>b?p[i+1]*(a-b):q[i]*(b-a))
  }
  const art={id,door,entryId:id+'-plaza',approach:10,pitch:-.12,tickEntry,
    streetEdges:new Set([front]),roof(){return false},
    fixtures:true,
    wall(b,k){
      if(k.fixtureKit)art.drawElevation(b,{...k,T:k.fixtureKit.T})
    },
    components:[{id:id+'-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:id+'-light-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffebce',control:'always',groupId:id}}))],
    splitContact(i){return i===front},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>105||Math.abs(z)>105||voidAt(x,z))return false
      for(const p of contacts)if(Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)return true
      if(inside(x,z)||paved(x,z))return false
      return within(rim,x,z)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(!inside(x,z)&&!paved(x,z))return
      return z>=-1?grade(x,z):floor
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(!inside(x,z)||z>=-1.13)return
      const h=y+ground(dx,dz)-floor
      if(h<-.45||h>4.28)return
      return {name,plans,id:'G',room:(x< -half?foyer:air).name,x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(b,k){
      origin=k.offset;ground=k.ground;floor=datum(b.base??ground(dx,dz))
      // Level the recessed landing to the outside face. Keep the same
      // terrain allowance, approach footprint and tie-in at the square.
      const step=(end+1)/rows,landing=Math.round((edge+1)/step)
      for(let j=0;j<=rows;j++){
        const z=-1+j*step
        grid[j]=Array.from({length:cols+1},(_,i)=>{
          const h=ground(...world(-half+i*air.w/cols,z))+.035
          if(j<=landing)floor=Math.max(floor,h)
          return h
        })
      }
      // Straight runs over the minimum terrain profile. Remove dips
      // between crests without ever lowering a paving vertex into grass.
      for(let i=0;i<=cols;i++){
        for(let j=0;j<=landing;j++)grid[j][i]=floor
        const hull=[landing]
        for(let j=landing+1;j<=rows;j++){
          while(hull.length>=2){
            const a=hull[hull.length-2],b=hull[hull.length-1]
            if((grid[b][i]-grid[a][i])*(j-b)>(grid[j][i]-grid[b][i])*(b-a))break
            hull.pop()
          }
          hull.push(j)
        }
        for(let n=1;n<hull.length;n++){
          const a=hull[n-1],b=hull[n]
          for(let j=a+1;j<b;j++)grid[j][i]=grid[a][i]+(grid[b][i]-grid[a][i])*(j-a)/(b-a)
        }
      }
      for(const leaf of leaves)leaf.hit=null
      const pos=G.player?.pos
      if(pos&&origin)tickEntry(pos.x-origin.x,pos.z-origin.z)
      if(!k.store||!origin)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=origin.y+(p.z>edge?grade(p.x,p.z):floor)+p.y
        k.store.add(k.solid(origin.x+x,origin.z+z,p.w/2,p.d/2,yaw,y-p.h/2,y+p.h/2,p.screen?'smooth':p.y<=0||p.y>4.8?'roof':'wall',p.screen?{noGrip:true}:undefined))
      }
      // Rebuild at the live offset even if the next tick has no motion.
      for(const p of leaves){
        const [x,z]=world(p.x,p.z),y=origin.y+floor
        p.hit=k.store.add(k.solid(origin.x+x,origin.z+z,p.w/2,p.d/2,yaw,y,y+2.74,
          'smooth',{sweepRadius:2.8,noGrip:true}))
      }
    },
    drawElevation(b,{i,T,parent,box:put,tri,signs,base,top}){
      if(i!==front)return false
      const y=floor??base
      // Keep the door-width approach from the slider at z=-1 to the paving edge.
      b.doors.push({...door,y,thresholdDepth:end+1})
      const slab=(x,z,h,w,r,d,color,turn=0)=>{
        const [u,v]=world(x,z)
        put(u,y+h,v,w,r,d,yaw+turn,color)
      }
      const header=Math.max(.3,(top??base+b.height)-y-4.8)
      const center=6.6-length/2
      slab(center,edge-.19,4.8+header/2,length,header,.38,buff)
      for(let j=1;j<10;j++){
        const x=6.6-length*j/10
        slab(x,edge+.04,4.8+header/2,.14,header,.12,'#998569')
      }
      for(let j=1;j<header/.33;j++)slab(center,edge+.009,4.8+j*.33,length,.017,.023,'#ad9476')
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=yaw;parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      if(!holes.length)rain.set(root,[{x:(left+half)/2,z:mid,w:half-left,t:air.d,bottom:-.36,top:5.04},
        {x:(left+half)/2,z:0,w:half-left,t:2,bottom:-.36,top:5.04}])
      const glass=new T.MeshStandardMaterial({color:0xabc8cf,transparent:true,
        opacity:.17,depthWrite:false,roughness:.15,side:T.DoubleSide})
      const frameMat=new T.MeshStandardMaterial({color:0x484e50,metalness:.32})
      const panel=new T.PlaneGeometry(),bar=new T.BoxGeometry()
      panel.addEventListener('dispose',()=>rain.delete(root))
      function mesh(host,geo,mat,x,h,z,w=1,r=1,d=1){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,h,z);m.scale.set(w,r,d);host.add(m)
        return m
      }
      for(const p of parts){
        if(p.color==='glass'){
          const side=p.d>p.w
          const screen=mesh(root,panel,glass,p.x,p.y,p.z,side?p.d:p.w,p.h)
          if(side)screen.rotation.y=Math.PI/2
        }
        else slab(p.x,p.z,p.y,p.w,p.h,p.d,p.color)
      }
      for(const p of leaves){
        const group=p.group=new T.Group()
        root.add(group);group.position.set(p.x,0,p.z)
        if(p.portal.side)group.rotation.y=Math.PI/2
        const width=p.portal.half
        mesh(group,panel,glass,0,1.37,0,width-.06,2.64)
        for(const k of sides){
          mesh(group,bar,frameMat,k*(width/2-.015),1.37,0,.03,2.64,.06)
          mesh(group,bar,frameMat,0,1.37+k*1.345,0,width,.05,.06)
        }
        mesh(group,bar,frameMat,0,.9,0,width,.045,.07)
      }
      // Flecked carpet tiles continue to the inner door tracks.
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=128
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#54545a';ctx.fillRect(0,0,128,128)
      for(let j=0;j<490;j++){
        ctx.fillStyle=j%2?'#393e45':'#737a84'
        ctx.fillRect(j*37%128,(j*j+17*j)%131,1,1)
      }
      ctx.strokeStyle='#474951';ctx.strokeRect(0,0,128,128)
      const tile=new T.CanvasTexture(canvas)
      tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(12,22);tile.colorSpace=T.SRGBColorSpace
      const polish=new T.MeshStandardMaterial({map:tile,roughness:.91})
      mesh(root,panel,polish,0,0,mid,air.w,air.d).rotation.x=-Math.PI/2
      const vinyl=new T.MeshStandardMaterial({color:0xd5ceba,roughness:.48})
      mesh(root,panel,vinyl,foyer.x+foyer.w/2,0,mid,foyer.w,foyer.d).rotation.x=-Math.PI/2
      if(grid.length){
        const vertex=(i,j)=>{
          const [x,z]=world(-half+i*air.w/cols,-1+j*(end+1)/rows)
          return [x,grid[j][i],z]
        }
        for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
          const a=vertex(i,j),b=vertex(i,j+1),c=vertex(i+1,j+1),d=vertex(i+1,j)
          const color=(i===5||i===6)?'#454347':(i+j)%2?'#ad9281':'#b49a86'
          tri(a,b,c,color);tri(a,c,d,color)
        }
      }
      if(grid.length){
        for(const k of sides){
          const x=k*2.24,z=2.4,h=grade(x,z)-y
          slab(x,z,h+.5,.15,1,.15,'#253953')
          slab(x,z,h+.91,.16,.065,.16,cream)
        }
        // SLWA DSCF1829. Keep all five longitudinal guides within the
        // dark strip. Split each rib on the very diagonal used by grade()
        // and the paving triangles. Relief stays below a movement step.
        const rib=(x,z)=>{
          const [u,v]=world(x,z),h=grade(x,z)
          return [[u,h,v],[u,h+.019,v]]
        }
        for(let j=0;j<rows;j++)for(let i=-2;i<=2;i++){
          const x=i*.155,z=-1+j*(end+1)/rows
          const l=x-.018,r=x+.018,a=z+.04,b=z+.46
          const bl=rib(l,a),tl=rib(l,b),tr=rib(r,b),br=rib(r,a)
          const side=(p,q)=>{
            tri(p[0],q[0],q[1],'#776f5e')
            tri(p[0],q[1],p[1],'#776f5e')
          }
          const cap=(p,q,u,v)=>{
            tri(p[1],q[1],u[1],'#938d79')
            tri(p[1],u[1],v[1],'#938d79')
          }
          if(i===0){
            // Across x=0 the two diagonals miss the ends of this rib.
            const low=rib(0,a),high=rib(0,b)
            cap(bl,tl,high,low);cap(low,high,tr,br)
            side(bl,tl);side(tr,br)
            side(tl,high);side(high,tr);side(br,low);side(low,bl)
          }else{
            const d=z+(x<0?air.w/cols:0)
            const m=rib(l,d+l),n=rib(r,d+r)
            cap(bl,m,n,br);cap(m,tl,tr,n)
            side(bl,m);side(m,tl);side(tr,n);side(n,br)
            side(tl,tr);side(br,bl)
          }
        }
      }
      if(signs){
        const label=(name,x,z,h,length,size,turn)=>{
          const [a,c]=world(x,z)
          signs.push({name,engraved:true,theme:{tint:'#fff6e0'},plaque:y+h,letterHeight:size,projection:.012,
            front:{a,c,nx:Math.sin(yaw+turn),nz:Math.cos(yaw+turn),l:length}})
        }
        label(name,0,-.848,3.64,5.12,.235,0)
        label('State Archives',0,-.848,3.22,2.6,.205,0)
        label('Welcome Desk',counter+.728,mid+1.94,.66,1.88,.156,Math.PI/2)
      }
      const lamp=new T.MeshStandardMaterial({color:0xfff3d9,emissive:0xffdfaa,emissiveIntensity:1.5})
      const drum=new T.CylinderGeometry(.16,.16,.36,12)
      lamps.forEach(([x,h,z],j)=>{
        mesh(root,drum,frameMat,x,h+.18,z)
        const bulb=mesh(root,drum,lamp,x,h-.016,z,.85,.08,.85)
        bulb.userData={componentId:id+'-light-'+j,lightSource:true}
        if(j===5||j===7||j===12){
          const light=new T.PointLight(0xffebcf,j===12?10:26,j===12?5:9,2)
          light.position.set(x,h-.18,z);root.add(light)
        }
      })
      if(origin)for(const seat of seats){
        const [x,z]=world(...seat)
        const mount=origin,face=seat[1]>mid?-1:1
        const matrix=new T.Matrix4().makeRotationY(yaw+(face<0?Math.PI:0)).setPosition(x,y,z)
        addBench(parent,matrix,mount,{get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||origin!==mount||root.parent!==parent||Math.abs(pos.y-mount.y-y)>.16)return false
          const [u,v]=local(pos.x-mount.x,pos.z-mount.z)
          const across=Math.abs(u-seat[0]),front=face*(v-seat[1])
          if(!inside(u,v)||u>=-half||across>1.39)return false
          return player.seat?.bench?Math.abs(front)<.2:front>=.68&&front<=1.24
        }})
      }
      root.addEventListener('removed',()=>{
        rain.delete(root)
        for(const p of leaves)if(p.group?.parent===root)p.group=null
        for(const resource of [glass,frameMat,panel,bar,tile,polish,vinyl,lamp,drum])resource.dispose()
      })
      return true
    }}
  Object.assign(owner,handmade,{name,anchor:door,campusArt:art,shape:'flat',pitched:false,
    unknown:false,colour:buff,tile:'#958d81'})
}

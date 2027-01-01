// 2369 Telegraph Avenue · way 37061291 © OpenStreetMap contributors, ODbL
// OpenFreeMap 20261227_080001_pt 14/2627/6327, 849023a835afd12d1bc8.
// USGS USGSImageryOnly/MapServer/tile/16/25309/10511: nine colour samples.
// https://www.mosaicboulders.com/images/inside-mosaic/exterior-dusk.jpeg
// https://www.mosaicboulders.com/images/inside-mosaic/wide-gym.jpg
// Estimated front hall, sill, panel travel and ridge. No plan for rear rooms.
// Slab sampling and guarded leaf motion adapted from the Fall Rush visit.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='w37061291'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const pins=[[3543,1742],[3549,1769],[3611,1759],[3607,1732]]
  const unit=frame.span/4096
  const mark=(u,v)=>[(i-frame.ox)*frame.span+u*unit,(j-frame.oz)*frame.span+v*unit]
  const refs=pins.map(([a,b])=>mark(a,b))
  let host,edge
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length!==4)continue
    const ix=refs.map(([a,b])=>r.findIndex(([u,v])=>Math.hypot(u-a,v-b)<.21))
    if(ix.includes(-1))continue
    if(host||preserved(h)||h.claimed||h.owner||h.reserved||h.hidden||h.draw||h.plan||
      h.mappedEntry||h.doors?.length||h.styleInfo?.spec||h.fittings?.length||h.lift||h.part||h.tiered||h.campusArt||h.protected||h.authored||h.edited||
      h.profile||h.model||h.residence||h.rim.length!==1)return
    edge=(ix[0]+1)%4===ix[1]?ix[0]:(ix[1]+1)%4===ix[0]?ix[1]:-1
    host=h
  }
  if(!host||edge<0)return
  const match=v=>/^mosaic boulders$/i.test(v?.trim?.())
  if(host.name&&!match(host.name)||host.tenants?.some(t=>t.name&&!match(t.name)))return
  const [[X,Z],[U,V]]=refs,w=Math.hypot(U-X,V-Z)
  if(w<12||w>14)return
  const yaw=Math.atan2(Z-V,U-X),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[(X+U)/2+c*x+s*z,(Z+V)/2-s*x+c*z]
  const local=(u,v)=>[c*(u-(X+U)/2)-s*(v-(Z+V)/2),s*(u-(X+U)/2)+c*(v-(Z+V)/2)]
  const art=gym('Mosaic Boulders',world,local,yaw,edge,w/2,host.rim[0])
  Object.assign(host,handmade,{anchor:art.door,campusArt:art,unknown:false,shape:'flat',pitched:false,height:5.86,levels:1})
  const old=data.mask?.paving
  if(data.mask)data.mask.paving=(u,v)=>art.paved(...local(u,v))||old?.call(data.mask,u,v)
}
function gym(name,world,local,yaw,edge,half,ring){
  const H=5.8,end=-16,rise=.06,sill=-1.05,dark='#292527',brick='#ad5030'
  const [x,z]=world(0,sill)
  const door={x,z,length:2.4,normal:yaw,thresholdDepth:0,id:id+'-west',primary:true,glazedEntry:true}
  const rooms=[{id:'gym',name:'Climbing hall · estimated',kind:'hall',x:-5.25,z:end,w:10.5,d:-end}]
  const plans=[{building:id,id:'1',floorLabel:'1',revision:1,partial:true,estimated:true,trainingEligible:false,
    source:'https://www.mosaicboulders.com/',
    y:0,rooms,doors:[[0,sill,2.4,0]],features:[
      {id:door.id,x:0,z:sill,name:'Telegraph Avenue',kind:'exit',publicEntry:true,outdoors:true,to:[]}],
    windows:[],footprints:[],furniture:[]}]
  const boxes=[],solids=[],obstacles=[],leaves=[],lights=[[0,-4],[0,-11]],panes=[]
  const fixtures=lights.map(([x,z],i)=>({id:id+'/light/'+i,glass:null,lightSource:true,
    light:{kind:'downlight',position:[x,H-.12,z],floorId:'1',color:'#ffefcb',control:'always',groupId:id+'/lamp/'+i}}))
  function windowPane(x,z,y,w,h){
    panes.push({x,z,y,w,h})
    solids.push({x,z,y,w,t:.06,h})
    if(y-h/2<2)obstacles.push([x,y-h/2,z,w,h,.06])
  }
  const sides=[-1,1]
  function add(x,z,y,w,t,h,color,solid=false){
    const box={x,z,y,w,t,h,color}
    boxes.push(box)
    if(solid){
      solids.push(box)
      if(y-h/2<2&&y+h/2>.05&&z<=sill)obstacles.push([x,y-h/2,z,w,h,t])
    }
  }
  const oak='#bb8755',chalk='#e8d8be'
  add(0,end/2,-.16,10.5,-end,.32,'#998f82',true)
  add(0,end-.09,H/2,10.5,.18,H,chalk,true)
  add(0,-.09,3.02,8.3,.3,.24,dark,true)
  add(0,-.55,2.96,5,1.1,.12,oak)
  for(const k of sides){
    add(k*5.34,end/2,H/2,.18,-end,H,chalk,true)
    add(k*(half+4)/2,-.12,H/2,half-4,.24,H,brick,true)
    add(k*(half+4)/2,-.02,.44,half-4,.09,.88,dark,true)
    add(k*4,-.03,H/2,.2,.26,H,dark,true)
    add(k*2.5,-.55,1.45,.12,1.1,2.9,dark,true)
    windowPane(k*3.25,-.09,1.45,1.5,2.9)
    windowPane(k*1.85,sill-.16,1.45,1.3,2.9)
    plans[0].windows.push([k*3.25,-.09,1.5,0],[k*1.85,sill-.16,1.3,0])
    add(k*1.24,sill-.16,1.45,.08,.1,2.9,dark,true)
    for(const a of [1,3])windowPane(k*a,-.06,4.45,2,2.7)
    const rect=[k*.6,0,sill,1.2,2.9,.14]
    leaves.push({k,rect});obstacles.push(rect)
    for(const a of [1,3,5])add(k*a,end/2,H-.14,.14,-end,.24,oak)
    for(const depth of [3,7,11,15])add(k*2.55,-depth,H-.4,5.1,.12,.16,dark)
  }
  for(const a of [-2,0,2])add(a,0,4.45,.08,.14,2.7,dark)
  for(const h of [3.92,4.84,5.76])add(0,0,h,8,.14,.09,dark)
  // Reception, cubbies and a clear central aisle between padded bays.
  add(-3.38,-3.9,.51,1,3.4,1.02,'#30323a',true)
  add(-3.38,-3.9,1.06,1.1,3.5,.08,oak)
  add(-4.9,-4.5,1.14,.6,4.8,2.28,oak,true)
  for(let j=0;j<8;j++)for(let n=0;n<4;n++)
    add(-4.585,-2.45-j*.58,.31+n*.55,.04,.5,.47,'#826044')
  const holds=['#b44450','#489a83','#45415c','#dda938','#5993ae']
  for(const k of sides){
    const start=k<0?8:3,len=-end-start,mid=end+len/2
    add(k*3.62,mid,.12,3.2,len,.24,'#645f61',true)
    add(k*4.86,mid,2.34,.74,len,4.2,chalk,true)
    for(let j=0;j<len;j++)for(let n=0;n<5;n++){
      const a=(j*13+n*7)%17
      add(k*4.42,-start-j-.16-a*.04,.68+n*.76+(a%3)*.12,.16,.18+a*.012,.13+a*.009,holds[(j+n*2)%5])
    }
  }
  for(const p of solids)if(p.y-p.h/2>=0&&p.y-p.h/2<1.9&&p.z<-1.3&&p.z>end&&Math.abs(p.x)<5.25)
    plans[0].footprints.push({kind:'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
      .map(([u,v])=>[p.x+u*p.w/2,p.z+v*p.t/2])})
  let floor,offset,ground,time=0
  const inside=(a,b)=>Math.abs(a)<=5.25&&b>=end&&b<=0
  const apron=(a,b)=>Math.abs(a)<=1.7&&b>=0&&b<=1.9
  const paved=(a,b)=>inside(a,b)||apron(a,b)
  const strips=[[-1.7,1.7,0,1.9,8,8]]
  // Piecewise planar approach. Re-sample the entire width on each bake.
  function apronGrid([x0,x1,z0,z1,n,m],datum,terrain){
    const dx=(x1-x0)/n,dz=(z1-z0)/m
    const rows=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>{
      const a=x0+dx*i,b=z0+dz*j,[u,v]=world(a,b)
      const t=Math.max(0,(j-2)/(m-2))
      const lo=datum
      return [u,lo+t*((terrain?terrain(u,v)+.025:datum)-lo),v]
    }))
    return {rows,at(a,b){
      const x=Math.max(0,Math.min(n,(a-x0)/dx)),z=Math.max(0,Math.min(m,(b-z0)/dz))
      const i=Math.min(n-1,Math.floor(x)),j=Math.min(m-1,Math.floor(z))
      const u=x-i,v=z-j,A=rows[i][j][1],B=rows[i+1][j][1],C=rows[i][j+1][1],D=rows[i+1][j+1][1]
      return u+v<=1?A+(B-A)*u+(C-A)*v:D+(C-D)*(1-u)+(B-D)*(1-v)
    }}
  }
  let grids
  function grade(a,b){
    if(inside(a,b))return floor
    if(apron(a,b))return grids[0].at(a,b)
  }
  const slide=(p,t)=>p.k*(.6+t*1.23)
  // Body and sill are in the same streaming frame. Include pulls and
  // panel frames. Union over the entire linear sweep is one box per leaf.
  function occupant(){
    const player=G.player,pos=player?.pos
    if(!pos||!offset||floor==null)return
    const feet=pos.y-offset.y-floor
    if(feet>=2.9||feet+(player.shape?.h??1.85)<=0)return
    const [a,b]=local(pos.x-offset.x,pos.z-offset.z)
    return {a,b,r:player.shape?.r??.4}
  }
  function clear(body,start,end){
    if(!body)return true
    const {a,b,r}=body,dz=Math.max(0,Math.abs(b-sill)-.07)
    return leaves.every(p=>{
      const u=slide(p,start),v=slide(p,end)
      const dx=Math.max(0,Math.min(u,v)-.6-a,a-Math.max(u,v)-.6)
      return dx*dx+dz*dz>=(r+.005)**2
    })
  }
  function attachPose(){
    const person=occupant()
    // Never replay travel on remount. Retain a safe intermediate pose.
    // If reloaded at the centre use the open pair, at a pocket use closed.
    if(!clear(person,time,time)){
      const safe=[1,0].find(t=>clear(person,t,t))
      // A player already in the fixed jamb has no valid alternative.
      // Never force a motion through the player or move the avatar.
      if(safe!==undefined)time=safe
    }
    for(const p of leaves)p.rect[0]=slide(p,time)
  }
  function sync(p){
    const a=p.rect[0]=slide(p,time)
    if(p.node)p.node.position.x=a
    if(p.hit){
      const [u,v]=world(a,sill)
      p.hit.x=u+offset.x
      p.hit.z=v+offset.z
    }
  }
  const reviewObstacles=()=>obstacles.map(r=>{
    const p=leaves.find(p=>p.rect===r)
    return p?.hit&&p.node?[slide(p,1),...r.slice(1)]:r
  })
  return {id,door,entryId:door.id,paved,edgeHall:true,approach:2.2,pitch:-.06,
    components:[...leaves.map(p=>({id:id+'/light-panel/'+p.k,glass:true,lightSource:false})),
      ...panes.map((_,i)=>({id:id+'/pane/'+i,glass:true,lightSource:false})),
      ...fixtures,...fixtures.map(f=>({id:f.id+'/housing',glass:false,lightSource:false}))],
    fixtures:true,streetEdges:new Set([edge]),splitContact:i=>i===edge,
    roof(){return false},
    wall(b,k){if(k.i===edge&&k.fixtureKit)b.campusArt.drawElevation(b,{...k,...k.fixtureKit})},
    tickEntry(px,pz){
      const [a,b]=local(px,pz)
      const goal=Math.abs(a)<2.35&&Math.abs(b-sill)<3.8?1:0
      if(goal===time)return
      const body=occupant()
      if(!clear(body,time,goal))return
      if(!clear({a,b,r:G.player?.shape?.r??.4},time,goal))return
      const dt=Math.min(.08,Math.max(0,G.time.dt||0))
      time=goal?Math.min(1,time+3*dt):Math.max(0,time-2*dt)
      leaves.forEach(sync)
    },
    walkAt(px,pz){if(ground)return grade(...local(px,pz))},
    blockedAt(px,pz){
      const [a,b]=local(px,pz)
      if(!paved(a,b)){
        if(b>0||b< -39||Math.abs(a)>8)return false
        let inHost=false
        for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const [u,v]=ring[i],[m,n]=ring[j]
          if((v>pz)!==(n>pz)&&px<u+(pz-v)*(m-u)/(n-v))inHost=!inHost
        }
        return inHost
      }
      return leaves.some(p=>Math.abs(p.rect[0]-a)<.6&&Math.abs(b-sill)<.07)||
        solids.some(p=>p.y+p.h/2>.08&&p.y-p.h/2<2&&Math.abs(a-p.x)<p.w/2&&Math.abs(b-p.z)<p.t/2)
    },
    mapAt(px,pz,y){
      if(!ground)return
      const [a,b]=local(px,pz)
      if(!inside(a,b)||b>sill||Math.abs(y+ground(x,z)-floor)>2)return
      return {name,building:id,partial:true,trainingEligible:false,id:'1',x:a,z:b,plans,room:rooms[0].name,obstacles,reviewObstacles,planAngle:-yaw,outline:true}
    },
    interior(b,k){
      ground=k.ground
      floor=b.base+rise
      grids=strips.map(r=>apronGrid(r,floor,ground))
      offset=k.offset
      if(!k.store||!offset)return
      attachPose()
      function hit(a,b,w,t,lo,hi,opts={}){
        const [u,v]=world(a,b)
        return k.store.add(k.solid(u+offset.x,v+offset.z,w/2,t/2,yaw,
          floor+offset.y+lo,floor+offset.y+hi,'smooth',opts))
      }
      hit(0,0,half*2,.22,2.9,b.height)
      for(const p of solids)hit(p.x,p.z,p.w,p.t,p.y-p.h/2,p.y+p.h/2,
        Math.abs(p.z-sill)<=.21&&Math.abs(p.x)<1.31?{noGrip:true}:{})
      for(const [a,b,f,g] of strips)hit((a+b)/2,(f+g)/2,b-a,g-f,-3,1,{
        sampleTop:(u,v)=>{
          const [i,j]=local(u-offset.x,v-offset.z)
          return offset.y+grade(Math.max(a,Math.min(b,i)),Math.max(f,Math.min(g,j)))
        }})
      for(const p of leaves)p.hit=hit(p.rect[0],sill,1.2,.14,0,2.9,{noGrip:true,sweepRadius:2.6})
    },
    drawElevation(b,{i,T,parent,box,tri,base,top,x:ax,z:az,u:bx,v:bz,l}){
      if(i!==edge)return false
      const y=base+rise
      b.doors.push({...door,y})
      for(const strip of strips){
        const {rows}=apronGrid(strip,y,ground)
        for(let i=0;i<rows.length-1;i++)for(let j=0;j<rows[i].length-1;j++){
          const A=rows[i][j],B=rows[i+1][j],C=rows[i][j+1],D=rows[i+1][j+1]
          const color=(i+j)%2?'#cbbb9e':'#c5b499'
          tri(A,C,B,color)
          tri(B,C,D,color)
        }
      }
      for(const p of boxes){
        const [u,v]=world(p.x,p.z)
        box(u,y+p.y,v,p.w,p.h,p.t,yaw,p.color)
      }
      // Project the ridge between the actual midpoints of the short walls.
      const back=ring.filter(([u,v])=>local(u,v)[1]< -20).sort((a,b)=>local(...a)[0]-local(...b)[0])
      const peak=(a,b)=>[(a[0]+b[0])/2,y+7.34,(a[2]+b[2])/2]
      const front=sides.map(k=>{const [u,v]=world(k*half,.68);return [u,y+H,v]})
      const rear=back.map(([u,v])=>[u,y+H,v])
      const A=peak(...front),B=peak(...rear)
      for(const [j,k] of sides.entries()){
        const P=front[j],Q=rear[j]
        const face=(a,b,c,color)=>{tri(a,b,c,color);tri(c,b,a,oak)}
        if(k<0){face(P,A,B,'#c5c4c0');face(P,B,Q,'#c5c4c0')}
        else {face(A,P,Q,'#c5c4c0');face(A,Q,B,'#c5c4c0')}
      }
      tri(front[0],front[1],A,oak)
      tri(rear[1],rear[0],B,brick)
      const [u,v]=world(0,0)
      const root=new T.Group()
      root.position.set(u,y,v)
      root.rotation.y=yaw
      parent.add(root)
      const cube=new T.BoxGeometry()
      const pane=new T.MeshPhongMaterial({color:0xbdd4db,transparent:true,opacity:.26,depthWrite:false})
      const timber=new T.MeshStandardMaterial({color:dark,roughness:.74})
      const brass=new T.MeshStandardMaterial({color:'#ab8a50',metalness:.48,roughness:.4})
      const emit=new T.MeshBasicMaterial({color:'#ffefcb'})
      function piece(g,a,h,b,w,H,t,mat){
        const m=new T.Mesh(cube,mat)
        m.position.set(a,h,b)
        m.scale.set(w,H,t)
        m.userData.glass=mat===pane
        m.userData.lightSource=mat===emit
        g.add(m)
        return m
      }
      for(const [index,p] of panes.entries()){
        const sheet=piece(root,p.x,p.y,p.z,p.w,p.h,.06,pane)
        sheet.userData.componentId=id+'/pane/'+index
      }
      const bound=[]
      for(const p of leaves){
        const g=new T.Group()
        g.position.set(p.rect[0],0,sill)
        root.add(g)
        if(offset)p.node=g
        bound.push([p,g,p.hit])
        const sheet=piece(g,0,1.45,0,1.12,2.78,.035,pane)
        sheet.userData.componentId=id+'/light-panel/'+p.k
        for(const k of sides){
          piece(g,k*.58,1.45,0,.04,2.9,.09,timber)
          piece(g,0,1.45+k*1.42,0,1.12,.06,.09,timber)
          piece(g,-p.k*.48,1.22,k*.05,.035,.84,.04,brass)
        }
      }
      for(const f of fixtures){
        const [a,h,b]=f.light.position
        const trim=piece(root,a,H-.09,b,.27,.04,.27,timber)
        trim.userData.componentId=f.id+'/housing'
        const lens=piece(root,a,h,b,.19,.02,.19,emit)
        lens.userData.componentId=f.id
        lens.userData.glass=f.glass
      }
      for(const [index,[a,b]] of lights.entries()){
        const l=new T.PointLight(0xfff3dc,42,8,2)
        l.position.set(a,H-.18,b)
        l.userData.lightSource=true
        l.userData.groupId=id+'/lamp/'+index
        root.add(l)
      }
      const unbind=ground&&bindVisitSlab(ground,parent,[u,v,Math.cos(yaw),Math.sin(yaw)],
        [[-5.25,5.25,0,-end]])
      const covers=G.sys.rainCovers??=new Map()
      if(offset)covers.set(root,[{x:0,z:end/2,w:10.5,t:-end,bottom:-.32,top:H+.2}])
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        unbind?.()
        for(const [p,g,hit] of bound)if(p.node===g){
          p.node=null
          if(p.hit===hit)p.hit=null
        }
        for(const m of root.children)if(m.isLight)m.dispose?.()
        for(const m of [cube,pane,timber,brass,emit])m.dispose()
      })
      return true
    }
  }
}

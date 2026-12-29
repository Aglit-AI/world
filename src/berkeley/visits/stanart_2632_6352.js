// map-ref: stanford-03-001 · Stanford Art Gallery, 419 Lasuen Mall
// Stanford ADAMAP03-001.pdf (2015-10-19 p1) west door, south ramp.
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=03-001
// https://art.stanford.edu/exhibitions/exhibition-spaces/stanford-art-gallery
// Exhibition configuration. No specific show, basement or staff access.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
const id='stanford-03-001',name='Stanford Art Gallery'
const stone='#ccac83',wood='#674434',ivory='#eeeae2',dark='#413934'
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6352)return
  const [cx,cz]=frame.position(37.42805772,-122.16804385)
  const matches=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==5||Math.hypot(b.x-cx,b.z-cz)>50)continue
    const r=b.rim[0]
    if([[-10,2782],[6,2776],[118,2806],[107,2845],[-18,2813]].every(([x,z])=>
      r.some(([a,d])=>Math.hypot(a-cx-(x+14)*.474,d-cz-(z-2797.5)*.474)<.85)))matches.add(b)
  }
  if(matches.size!==1)return
  const [b]=matches
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered)return
  const ring=b.rim[0],edge=ring.findIndex(([a,d],k)=>{
    const [x,z]=ring[(k+1)%5]
    return Math.hypot((a+x)/2-cx,(z+d)/2-cz)<.8
  })
  if(edge<0)return
  const [a,d]=ring[edge],[p,q]=ring[(edge+1)%5],X=(a+p)/2,Z=(d+q)/2
  const yaw=Math.atan2(q-d,a-p),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const art=gallery(world,local,yaw,edge,Math.hypot(p-a,q-d)/2)
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(...local(x,z))||!!prior?.(x,z)
  }
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,kind:'museum',height:7.6,
    colour:stone,tile:'#a9563f',levels:1,shape:'flat',pitched:false,unknown:false})
}
function gallery(world,local,yaw,edge,half){
  const sill=-1.8,split=-6.4,end=-21.1,H=6.4,rise=.6
  const [x,z]=world(0,sill)
  const door={x,z,length:2.4,normal:yaw,thresholdDepth:-sill,id:id+'-west',primary:true}
  const room=(name,x,z,w,d)=>({name,x,z,w,d,kind:'hall'})
  const rooms=[room('Entrance hall',-2.5,split,5,sill-split),room('Stanford Art Gallery',-6,end,12,split-end)]
  const plans=[{building:id,id:'1',floorLabel:'L',y:0,revision:1,partial:true,estimated:true,
    source:'https://maps.stanford.edu/ada/pdf/ADAMAP03-001.pdf',rooms,doors:[[0,sill,2.4,0],[0,split,3,0]],
    features:[{id:door.id,x:0,z:sill,name:'Lasuen Mall',kind:'exit',publicEntry:true,outdoors:true,to:[]}],
    windows:[],footprints:[],furniture:[]}]
  const boxes=[],solids=[],obstacles=[],leaves=[],lights=[[0,-4],[0,-9],[-3,-14],[3,-14],[0,-19]]
  const sides=[-1,1]
  function add(x,z,y,w,t,h,color,solid=false){
    const box={x,z,y,w,t,h,color}
    boxes.push(box)
    if(solid){
      solids.push(box)
      if(y-h/2<2&&y+h/2>.05&&z<=sill)obstacles.push([x,y-h/2,z,w,h,t])
    }
  }
  add(0,-2.2,-.16,5,8.4,.32,stone,true)
  add(0,(end+split)/2,-.16,12,split-end,.32,'#73675d',true)
  add(0,(end+split)/2,H+.1,12,split-end,.2,ivory,true)
  add(0,-3.2,H+.1,5,6.4,.2,ivory,true)
  add(0,end,H/2,12,.16,H,ivory,true)
  for(const k of sides){
    add(k*(half+2.5)/2,0,3.5,half-2.5,.24,8.2,stone,true)
    add(k*2.58,split/2,H/2,.16,-split,H,stone,true)
    add(k*6.08,(end+split)/2,H/2,.16,split-end,H,ivory,true)
    add(k*3.75,split,H/2,4.5,.18,H,ivory,true)
    add(k*1.9,sill-.20,H/2,1.2,.18,H,wood,true)
    add(k*1.25,sill-.20,1.5,.1,.2,3,dark,true)
    for(let j=0;j<13;j++)add(k*(half+2.5)/2,.124,.28+j*.55,half-2.5,.014,.018,'#9c805f')
    for(let j=0;j<3;j++){
      const u=k*(2.08+j*.19)
      add(u,.1,1.65,.18,.48-j*.08,3.3,j===1?'#b29269':stone,true)
      add(u,.1,3.34,.21,.56,.12,stone)
    }
    const rect=[k*.6,0,sill,1.2,2.9,.14]
    leaves.push({k,rect})
    obstacles.push(rect)
  }
  add(0,sill-.20,(H+2.9)/2,2.4,.18,H-2.9,wood,true)
  add(0,split,(H+3.3)/2,3,.18,H-3.3,ivory,true)
  // The central arch has open air behind the archivolts to the door.
  for(let j=0;j<40;j++){
    const u=-2.5+(j+.5)/8,low=3.4+Math.sqrt(Math.max(0,4-u*u))
    add(u,0,(low+7.6-rise)/2,.125,.24,7.6-rise-low,stone,true)
  }
  for(let j=1;j<12;j++)add(-6+j,(split+end)/2,.002,.012,14.45,.004,'#605750')
  for(let j=1;j<15;j++)add(0,end+j,.002,11.98,.012,.004,'#605750')
  // Exhibition changeover. Low white plinth and exposed hanging grid
  // from the department views. No attribution to a current exhibition.
  add(-2.9,-14,.21,3.5,2,.42,'#f6f3eb',true)
  plans[0].furniture.push([-2.9,-14,3.5,2])
  plans[0].features.push({id:id+'-display',name:'Exhibition platform',kind:'display',x:-2.9,z:-12.05,to:[]})
  for(let i=0;i<5;i++){
    add(0,-8-2.8*i,H-.09,12,.12,.18,ivory)
    for(const k of sides){
      add(4*k,-8-2.8*i,H-.48,.04,.04,.78,ivory)
      add(4*k,-8-2.8*i,H-.87,.46,.05,.05,ivory)
    }
  }
  const bench={x:3.9,z:-15,w:2.2,d:.6,h:.46}
  add(bench.x,bench.z,.41,bench.w,bench.d,.1,wood,true)
  for(const k of sides)add(bench.x+k*.78,bench.z,.18,.11,.48,.36,dark,true)
  plans[0].furniture.push([bench.x,bench.z,bench.w,bench.d])
  for(const [a,b] of lights){
    add(a,b,5.94,.045,.045,.92,dark)
    add(a,b,5.44,1.6,.16,.08,dark)
    add(a,b,5.38,1.45,.13,.04,'#fff3ce')
  }
  const steps=4
  for(let j=0;j<steps;j++)add(0,2.2+j*.4,-.15*j-.46,4,.4,.92,j%2?stone:'#c7b18c',true)
  let floor,offset,ground,time=0
  const apron=(a,b)=>Math.abs(a)<=2&&b>=3.6&&b<=12
  const ramp=(a,b)=>a>=2.5&&a<=12&&b>=0&&b<=2
  const inside=(a,b)=>b>=end&&b<=2&&Math.abs(a)<=(b<=split?6:2.5)
  const paved=(a,b)=>inside(a,b)||apron(a,b)||ramp(a,b)||(Math.abs(a)<=2&&b>=2&&b<=3.6)
  const strips=[[2.5,12,0,2,10,2],[ -2,2,3.6,12,4,9]]
  // Piecewise planar approach. Re-sample the entire width on each bake.
  function apronGrid([x0,x1,z0,z1,n,m],datum,terrain){
    const dx=(x1-x0)/n,dz=(z1-z0)/m
    const rows=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>{
      const a=x0+dx*i,b=z0+dz*j,[u,v]=world(a,b)
      const t=x0>0?i/n:j/m
      const lo=datum-(x0>0?0:rise)
      return [u,lo+t*((terrain?terrain(u,v)+.025:datum-rise)-lo),v]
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
    if(ramp(a,b))return grids[0].at(a,b)
    if(apron(a,b))return grids[1].at(a,b)
    if(Math.abs(a)<=2&&b>2&&b<3.6)return floor-.15*Math.floor((b-2)/.4)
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
  const roofKits=new WeakMap()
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
  return {id,door,entryId:door.id,paved,approach:13.8,pitch:-.06,
    components:[...leaves.map(p=>({id:id+'/light-panel/'+p.k,glass:true,lightSource:false})),
      ...lights.map((_,i)=>({id:id+'/lamp/'+i,glass:false,lightSource:true}))],
    fixtures:true,streetEdges:new Set([edge]),splitContact:i=>i===edge,
    // Preserve the chamfer. Overture 2026-12-16 height 12.9 m
    // (USGS lidar source), estimated eave and clay ridge positions.
    roof(b,cap,{tri}){
      // Suppress stock rise reservation via the flat base mode. Remove
      // the captured triangulation in place before drawing the hip.
      b.faces.length=0
      const row=b.rim[0],pts=row.map((_,i)=>{
        const [x,z]=row[(edge+i)%5]
        return [x,cap,z]
      })
      for(const d of [-10,-51]){
        const [x,z]=world(-2,d)
        pts.push([x,cap+5.3,z])
      }
      const faces=[[0,1,5],[1,2,5],[2,3,6],[2,6,5],[3,4,6],[4,0,5],[4,5,6]]
      const thickness=.22
      const below=pts.map(([x,y,z])=>[x,y-thickness,z])
      for(const [i,j,k] of faces){
        tri(pts[i],pts[k],pts[j],i%2?'#a24f35':'#b66241')
        tri(below[i],below[j],below[k],'#94775e')
      }
      function surface(x,z){
        for(const [i,j,k] of faces){
          const [a,y,b]=pts[i],[u,h,v]=pts[j],[p,q,r]=pts[k]
          const det=(u-a)*(r-b)-(v-b)*(p-a)
          const m=((x-a)*(r-b)-(z-b)*(p-a))/det,n=((z-b)*(u-a)-(x-a)*(v-b))/det
          if(m>=-1e-6&&n>=-1e-6&&m+n<=1.000001)return y+m*(h-y)+n*(q-y)
        }
      }
      const kit=roofKits.get(b)
      roofKits.delete(b)
      if(kit){
        const {store,solid,offset:o}=kit
        const xs=row.map(p=>p[0]),zs=row.map(p=>p[1])
        const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
        const sample=(x,z)=>surface(x-o.x,z-o.z)
        // A separate non-boundary solid samples the same facets, including
        // the underside. The district perimeter alone has a flat bound.
        store.add(solid(o.x+(x0+x1)/2,o.z+(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,
          0,o.y+cap-thickness,o.y+cap+5.3,'roof',{
            thick:thickness,footprint:(x,z)=>sample(x,z)!=null,
            sampleTop:(x,z)=>o.y+(sample(x,z)??cap)
          }))
      }
      return {clipped:true,height:(x,z)=>surface(x,z)??cap}
    },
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
      if(!paved(a,b))return b<=0&&b>=-58&&Math.abs(a)<7.5
      return leaves.some(p=>Math.abs(p.rect[0]-a)<.6&&Math.abs(b-sill)<.07)||
        solids.some(p=>p.y+p.h/2>.08&&p.y-p.h/2<2&&Math.abs(a-p.x)<p.w/2&&Math.abs(b-p.z)<p.t/2)
    },
    mapAt(px,pz,y){
      if(!ground)return
      const [a,b]=local(px,pz)
      if(!inside(a,b)||b>sill||Math.abs(y+ground(x,z)-floor)>2)return
      return {name,id:'1',x:a,z:b,plans,room:rooms[b<=split?1:0].name,obstacles,reviewObstacles,planAngle:-yaw,outline:true}
    },
    interior(b,k){
      ground=k.ground
      floor=b.base+rise
      grids=strips.map(r=>apronGrid(r,floor,ground))
      offset=k.offset
      if(!k.store||!offset)return
      roofKits.set(b,{store:k.store,solid:k.solid,offset})
      attachPose()
      function hit(a,b,w,t,lo,hi,opts={}){
        const [u,v]=world(a,b)
        return k.store.add(k.solid(u+offset.x,v+offset.z,w/2,t/2,yaw,
          floor+offset.y+lo,floor+offset.y+hi,'smooth',opts))
      }
      for(const p of solids)hit(p.x,p.z,p.w,p.t,p.y-p.h/2,p.y+p.h/2,
        Math.abs(p.z-sill)<.21?{noGrip:true}:{})
      for(const [a,b,f,g] of strips)hit((a+b)/2,(f+g)/2,b-a,g-f,-3,1,{
        sampleTop:(u,v)=>{
          const [i,j]=local(u-offset.x,v-offset.z)
          return offset.y+grade(Math.max(a,Math.min(b,i)),Math.max(f,Math.min(g,j)))
        }})
      for(let i=0;i<9;i++){
        const a=2.6+i*1.15
        const h=grids[0].at(a,1.93)-floor
        hit(a,1.93,.05,.05,h,h+.92,{noGrip:true,crossbar:true})
        if(i<8){
          const dh=grids[0].at(a+1.15,1.93)-floor-h
          hit(a+.575,1.93,1.15,.06,h+.89+Math.min(0,dh),h+.95+Math.max(0,dh),{crossbar:true,noGrip:true})
        }
      }
      for(const p of leaves)p.hit=hit(p.rect[0],sill,1.2,.14,0,2.9,{noGrip:true,sweepRadius:2.6})
    },
    drawElevation(b,{i,T,parent,box,tri,base}){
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
      const [u,v]=world(0,0)
      const root=new T.Group()
      root.position.set(u,y,v)
      root.rotation.y=yaw
      parent.add(root)
      const cube=new T.BoxGeometry()
      const pane=new T.MeshPhongMaterial({color:0xbdd4db,transparent:true,opacity:.26,depthWrite:false})
      const timber=new T.MeshStandardMaterial({color:wood,roughness:.74})
      const brass=new T.MeshStandardMaterial({color:'#ab8a50',metalness:.48,roughness:.4})
      const stoneMat=new T.MeshStandardMaterial({color:'#d5b48c'})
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
      for(let j=0;j<32;j++){
        const theta=(j+.5)*Math.PI/32
        for(const radius of [2.09,2.28,2.47]){
          const m=piece(root,radius*Math.cos(theta),3.4+radius*Math.sin(theta),.16,
            .18,radius*.097,.38-(radius-2)*.4,stoneMat)
          m.rotation.z=theta
        }
      }
      const route=apronGrid(strips[0],y,ground)
      for(let i=0;i<9;i++){
        const a=2.6+i*1.15,h=route.at(a,1.93)-y
        piece(root,a,h+.46,1.93,.05,.92,.05,timber)
        if(i<8){
          const dy=route.at(a+1.15,1.93)-y-h
          piece(root,a+.575,h+.92+dy/2,1.93,Math.hypot(1.15,dy),.06,.06,timber)
            .rotation.z=Math.atan2(dy,1.15)
        }
      }
      const bound=[]
      for(const p of leaves){
        const g=new T.Group()
        g.position.set(p.rect[0],0,sill)
        root.add(g)
        if(offset)p.node=g
        bound.push([p,g,p.hit])
        for(const k of sides)piece(g,k*.39,1.45,0,.42,2.9,.08,timber)
        piece(g,0,.46,0,.36,.92,.08,timber)
        piece(g,0,2.66,0,.36,.48,.08,timber)
        piece(g,0,1.67,0,.36,1.5,.025,pane)
        for(const k of sides)piece(g,-p.k*.48,1.2,k*.053,.036,.45,.026,brass)
      }
      for(const [a,b] of lights){
        piece(root,a,5.34,b,1.44,.04,.1,emit)
        const l=new T.PointLight(0xfff3dc,112,12,2)
        l.position.set(a,5.26,b)
        l.userData.lightSource=true
        root.add(l)
      }
      const unbind=ground&&bindVisitSlab(ground,parent,[u,v,Math.cos(yaw),Math.sin(yaw)],
        [[-6,6,-split,-end],[-2.5,2.5,-2,-split]])
      const covers=G.sys.rainCovers??=new Map()
      if(offset){
        covers.set(root,[{x:0,z:split/2,w:5,t:-split,bottom:-.32,top:H+.2},
          {x:0,z:(end+split)/2,w:12,t:split-end,bottom:-.32,top:H+.2}])
        const [bx,bz]=world(bench.x,bench.z),o=offset
        addBench(parent,new T.Matrix4().makeRotationY(yaw)
          .scale(new T.Vector3(bench.w/2.78,bench.h/.52,1)).setPosition(bx,y,bz),o,
          {get inside(){
            const pos=G.player?.pos
            if(!pos||Math.abs(pos.y-o.y-y)>.6)return false
            const [a,b]=local(pos.x-o.x,pos.z-o.z)
            const dz=b-bench.z
            return Math.abs(a-bench.x)<bench.w/2&&b<split&&
              (dz>.31&&dz<1.5||!!G.player.seat?.bench&&Math.abs(dz)<.31)
          }})
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        unbind?.()
        for(const [p,g,hit] of bound)if(p.node===g){
          p.node=null
          if(p.hit===hit)p.hit=null
        }
        for(const m of root.children)if(m.isLight)m.dispose?.()
        for(const m of [cube,pane,timber,brass,stoneMat,emit])m.dispose()
      })
      return true
    }
  }
}

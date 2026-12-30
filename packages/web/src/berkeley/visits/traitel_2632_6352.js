// map-ref: stanford-03-130 · David and Joan Traitel Building, 435 Lasuen Mall
// https://maps.stanford.edu/ada/pdf/ADAMAP03-130.pdf p1 · 2019-06-30
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=03-130
// https://rawnarch.com/projects/stanford-traitel.html
// Event visitor pavilion only. No access claim for the auditorium or offices.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='stanford-03-130',name='David and Joan Traitel Building'
const stone='#ccac83',wood='#674434',ivory='#eeeae2',dark='#413934'
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6352)return
  const [cx,cz]=frame.position(37.42768497,-122.16790974)
  const matches=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==16||Math.hypot(b.x-cx,b.z-cz)>50)continue
    const r=b.rim[0]
    if([[-57,2938],[-41,2879],[9,2893],[13,2877],[10,2876],[21,2836],[52,2845],[41,2885],[39,2884],[34,2900],[111,2920],[108,2932],[120,2935],[109,2976],[97,2972],[95,2979]].every(([x,z])=>
      r.some(([a,d])=>Math.hypot(a-cx-(x-11)*.474,d-cz-(z-2885)*.474)<.85)))matches.add(b)
  }
  if(matches.size!==1)return
  const [b]=matches
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered)return
  const ring=b.rim[0],edge=ring.findIndex(([a,d],k)=>{
    const [x,z]=ring[(k+1)%16]
    return Math.hypot((a+x)/2-cx,(z+d)/2-cz)<.8
  })
  if(edge<0)return
  const [a,d]=ring[edge],[p,q]=ring[(edge+1)%16],X=(a+p)/2,Z=(d+q)/2
  const yaw=q<d?Math.atan2(q-d,a-p):Math.atan2(d-q,p-a),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const rear=(edge+(q<d?6:10))%16
  const art=pavilion(world,local,yaw,edge,rear,Math.hypot(p-a,q-d)/2)
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(...local(x,z))||!!prior?.(x,z)
  }
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,kind:'university',height:16.1,
    colour:stone,tile:'#bba989',levels:2,shape:'flat',pitched:false,unknown:false})
}
function pavilion(world,local,yaw,edge,rear,half){
  const sill=0,end=-11.9,H=6.6,rise=0
  // Stanford 03-130, ADA sheet 1. Only the landing is public at events.
  // 00 and 2 require credentials. No callable car or public floor links.
  const south=12.25,span=south+12,mid=(south-12)/2
  const bank={face:south-.16,z:-5.1,width:1.6,head:2.35}
  const [x,z]=world(0,sill)
  const door={x,z,length:2.4,normal:yaw,thresholdDepth:0,id:id+'-west',primary:true}
  const room=(name,x,z,w,d)=>({name,x,z,w,d,kind:'hall'})
  const rooms=[room('Entrance pavilion',-3.8,end,7.6,-end),room('Lounge',-12,end,8.2,-end),room('Reception',3.8,end,south-3.8,-end)]
  const plans=[{building:id,id:'1',floorLabel:'1',y:0,revision:2,partial:true,estimated:true,
    source:'https://maps.stanford.edu/ada/pdf/ADAMAP03-130.pdf',rooms,doors:[[0,sill,2.4,0],[-3.8,-6,0,6],[3.8,-6,0,6]],
    features:[{id:door.id,x:0,z:sill,name:'Lasuen Mall',kind:'exit',publicEntry:true,outdoors:true,to:[]}],
    windows:[],footprints:[],furniture:[]}]
  const boxes=[],solids=[],obstacles=[],leaves=[],lights=[[-6.5,-6],[-.5,-2],[-.5,-10],[8.5,-6]]
  const panes=[],seats=[]
  const fixtures=Array.from({length:21},(_,i)=>{
    const x=-9.5+3*(i%7),z=-2-4*Math.floor(i/7)
    const group=lights.reduce((best,[a,b],j)=>{
      const [u,v]=lights[best]
      return Math.hypot(x-a,z-b)<Math.hypot(x-u,z-v)?j:best
    },0)
    return {id:id+'/downlight/'+i,glass:null,lightSource:true,
      light:{kind:'downlight',position:[x,H-.12,z],floor:'1',color:'#ffefcb',
        control:'always',groupId:id+'/lamp/'+group}}
  })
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
  add(mid,end/2,-.16,span,-end,.32,'#b88456',true)
  add(mid,end/2,H+.1,span,-end,.2,'#c49261',true)
  for(let i=1;i<span*4;i++)add(-12+i*.25,end/2,.001,.009,-end,.002,'#98653e')
  for(let i=0;i<span*4;i++)add(-11.875+i*.25,end/2,H-.035,.19,-end,.07,i%3?'#dfa76c':'#d49b60')
  add(-11.92,end/2,H/2,.16,-end,H,wood,true)
  // The public approach continues around the desk. Stop at the closed
  // stainless leaves. The reveal and lintel surround a real recess.
  const red='#862935',halfBank=bank.width/2,trim=.11
  const back=bank.face+.08
  const low=bank.z-halfBank-trim,high=bank.z+halfBank+trim
  add(back,(end+low)/2,H/2,.16,low-end,H,red,true)
  add(back,high/2,H/2,.16,-high,H,red,true)
  add(back,bank.z,(H+bank.head+trim)/2,.16,bank.width+2*trim,H-bank.head-trim,red,true)
  add(back-.02,bank.z,bank.head+trim/2,.20,bank.width+2*trim,trim,dark,true)
  for(const side of sides){
    add(back-.02,bank.z+side*(halfBank+trim/2),bank.head/2,.20,trim,bank.head,dark,true)
    add(back+.02,bank.z+side*halfBank/2,bank.head/2,.12,halfBank,bank.head,
      side<0?'#a8a9a5':'#b9b9b2',true)
  }
  add(bank.face+.035,bank.z,bank.head/2,.01,.014,bank.head,dark)
  // Flush credential reader and trim. No simulated public call control.
  add(bank.face-.025,high+.23,1.08,.05,.15,.26,dark,true)
  add(bank.face-.054,high+.23,1.08,.008,.105,.15,'#717675')
  plans[0].features.push({id:id+'-lift-1',name:'Elevator · Card access required',
    x:bank.face-1.1,z:bank.z,kind:'lift',planOnly:true,to:[]})
  for(const k of sides){
    const width=k<0?12:south
    add(k*(width+half)/2,-.08,H/2,width-half,.16,H,ivory,true)
    add(k*(width+3.2)/2,end+.08,H/2,width-3.2,.16,H,ivory,true)
    windowPane(k*(half+1.2)/2,-.21,H/2,half-1.2,H)
    for(const a of [1.25,2.56,half-.05])add(k*a,-.21,H/2,.10,.14,H,dark,true)
    for(const b of [-1.6,-10.4]){
      solids.push({x:k*3.8,z:b,y:H/2,w:.44,t:.44,h:H})
      obstacles.push([k*3.8,0,b,.44,H,.44])
    }
    const rect=[k*.6,0,sill,1.2,2.9,.14]
    leaves.push({k,rect})
    obstacles.push(rect)
  }
  windowPane(0,-.21,(H+2.9)/2,2.4,H-2.9)
  add(0,-.21,2.98,2*half,.18,.16,dark,true)
  windowPane(0,end+.08,H/2,6.4,H)
  for(const a of [-3.2,-1.6,0,1.6,3.2])add(a,end+.08,H/2,.09,.15,H,dark,true)
  add(0,end+.08,3,6.4,.15,.12,dark)
  add(8,-6,.52,1.25,5,1.04,ivory,true)
  add(8,-6,1.065,1.25,5,.05,'#faf5ec',true)
  add(bank.face-.03,-8.8,2.45,.06,3.3,1.7,dark,true)
  plans[0].furniture.push([8,-6,1.25,5])
  plans[0].features.push({id:id+'-desk',name:'Visitor desk',kind:'service',x:6.3,z:-6})
  for(const a of [-9,-6]){
    add(a,-6,.2,1.25,1.25,.4,'#78503b',true)
    plans[0].furniture.push([a,-6,1.25,1.25])
    for(const k of sides){
      const b=-6-k*2.75
      seats.push({x:a,z:b,w:2.2,d:.64,h:.46,k})
      add(a,b,.37,2.2,.64,.18,'#393638',true)
      add(a,b-k*.29,.68,2.2,.12,.44,'#453e3e',true)
      for(const l of sides)for(const m of sides)add(a+l*.94,b+m*.22,.14,.06,.06,.28,dark)
      plans[0].furniture.push([a,b,2.2,.7])
    }
  }
  let floor,offset,ground,time=0
  const inside=(a,b)=>a>=-12&&a<=south&&b>=end&&b<=0
  const apron=(a,b)=>Math.abs(a)<=2.75&&b>=0&&b<=32
  const paved=(a,b)=>inside(a,b)||apron(a,b)
  const strips=[[-2.75,2.75,0,32,10,32]]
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
  return {id,door,entryId:door.id,paved,approach:15,pitch:-.06,
    components:[...leaves.map(p=>({id:id+'/light-panel/'+p.k,glass:true,lightSource:false})),
      ...panes.map((_,i)=>({id:id+'/pane/'+i,glass:true,lightSource:false})),
      ...fixtures,...fixtures.map(f=>({id:f.id+'/housing',glass:false,lightSource:false}))],
    fixtures:true,streetEdges:new Set([edge,rear]),splitContact:i=>i===edge,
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
      if(!paved(a,b))return false
      return leaves.some(p=>Math.abs(p.rect[0]-a)<=.6&&Math.abs(b-sill)<.07)||
        solids.some(p=>p.y+p.h/2>.08&&p.y-p.h/2<2&&Math.abs(a-p.x)<p.w/2&&Math.abs(b-p.z)<p.t/2)
    },
    mapAt(px,pz,y){
      if(!ground)return
      const [a,b]=local(px,pz)
      if(!inside(a,b)||b>sill||Math.abs(y+ground(x,z)-floor)>2)return
      return {name,id:'1',x:a,z:b,plans,room:rooms[a<-3.8?1:a>3.8?2:0].name,obstacles,reviewObstacles,planAngle:-yaw,outline:true}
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
      hit(0,0,half*2,.22,H,b.height)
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
      if(i!==edge&&i!==rear)return false
      const yawWall=Math.atan2(az-bz,bx-ax)
      const cap=top??base+b.height
      if(cap>base+H)box((ax+bx)/2,(cap+base+H)/2,(az+bz)/2,l,cap-base-H,.22,yawWall,'#e5cfaa')
      if(i===rear){
        // Recess the courtyard glass into a lined reveal.
        for(const side of sides){
          const A=local(ax,az),B=local(bx,bz)
          const [X,Z]=side*A[0]>side*B[0]?A:B
          const [j,k]=world((X+side*3.2)/2,(Z+end)/2)
          box(j,base+H/2,k,Math.abs(X)-3.2,H,end-Z,yaw,stone)
        }
        const [j,k]=world(0,end-.525)
        box(j,base+H,k,7,.18,1.05,yaw,ivory)
        box(j,base-.12,k,7,.24,1.05,yaw,stone)
        return true
      }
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
      const post=new T.CylinderGeometry(.22,.22,H,24)
      const oak=new T.MeshStandardMaterial({color:'#bd8354',roughness:.64})
      for(const k of sides)for(const b of [-1.6,-10.4]){
        const column=new T.Mesh(post,oak)
        column.position.set(k*3.8,H/2,b)
        root.add(column)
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
        const l=new T.PointLight(0xfff3dc,112,12,2)
        l.position.set(a,H-.18,b)
        l.userData.lightSource=true
        l.userData.groupId=id+'/lamp/'+index
        root.add(l)
      }
      const unbind=ground&&bindVisitSlab(ground,parent,[u,v,Math.cos(yaw),Math.sin(yaw)],
        [[-12,south,0,-end]])
      const covers=G.sys.rainCovers??=new Map()
      if(offset){
        covers.set(root,[{x:mid,z:end/2,w:span,t:-end,bottom:-.32,top:H+.2}])
        for(const bench of seats){
          const [bx,bz]=world(bench.x,bench.z),o=offset
          addBench(parent,new T.Matrix4().makeRotationY(yaw+(bench.k<0?Math.PI:0))
            .scale(new T.Vector3(bench.w/2.78,bench.h/.52,1)).setPosition(bx,y,bz),o,
            {get inside(){
              const pos=G.player?.pos
              if(!pos||Math.abs(pos.y-o.y-y)>.6)return false
              const [a,b]=local(pos.x-o.x,pos.z-o.z)
              const dz=(b-bench.z)*bench.k
              return Math.abs(a-bench.x)<bench.w/2&&a<-3.8&&inside(a,b)&&
                (dz>.71&&dz<1.5||!!G.player.seat?.bench&&Math.abs(dz)<.36)
            }})
        }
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
        for(const m of [post,oak,cube,pane,timber,brass,emit])m.dispose()
      })
      return true
    }
  }
}

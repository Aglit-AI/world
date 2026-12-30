// map-ref: Bancroft 2470, historic Fall Rush retail fit, north sales area only.
// https://www.telegraphberkeley.org/telegraph_business/fall-rush/
// https://www.gordoncommercial.com/wp-content/uploads/2026/05/2470_BancroftWay_F2v1a.pdf
// OSM contributors, OpenFreeMap 20261220_080001_pt. Do not claim current occupancy.
// Estimated furnishing, grade and door travel. Reuse Traitel's guarded panel motion.
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='bancroft-2470'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const pins=[[3359,1489],[3333,1494],[3346,1569],[3372,1565]]
  const unit=frame.span/4096
  const mark=(u,v)=>[(i-frame.ox)*frame.span+u*unit,(j-frame.oz)*frame.span+v*unit]
  const refs=pins.map(([a,b])=>mark(a,b))
  let host,edge
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length!==4)continue
    const ix=refs.map(([a,b])=>r.findIndex(([u,v])=>Math.hypot(u-a,v-b)<.21))
    if(ix.includes(-1))continue
    if(host||h.lift||h.part||h.tiered||h.campusArt||h.protected||h.authored||h.edited||
      h.profile||h.model||h.residence||h.rim.length!==1)return
    edge=(ix[0]+1)%4===ix[1]?ix[0]:(ix[1]+1)%4===ix[0]?ix[1]:-1
    host=h
  }
  if(!host||edge<0)return
  const [a,b]=mark(3349,1505)
  const match=v=>/^fall\s*rush(?: berkeley)?$/i.test(v?.trim?.())
  const label=data.names?.find(([n,u,v])=>match(n)&&Math.hypot(u-a,v-b)<1)?.[0]
  if(!label&&!match(host.name))return
  if(host.name&&!match(host.name)||host.tenants?.some(t=>t.name&&!match(t.name)))return
  const [[X,Z],[U,V]]=refs,w=Math.hypot(U-X,V-Z)
  if(w<12||w>13)return
  const yaw=Math.atan2(Z-V,U-X),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[(X+U)/2+c*x+s*z,(Z+V)/2-s*x+c*z]
  const local=(u,v)=>[c*(u-(X+U)/2)-s*(v-(Z+V)/2),s*(u-(X+U)/2)+c*(v-(Z+V)/2)]
  const art=retail(host.name||label,world,local,yaw,edge,w/2,host.rim[0])
  Object.assign(host,handmade,{anchor:art.door,campusArt:art,unknown:false,shape:'flat',pitched:false,height:5,levels:1})
  const old=data.mask?.paving
  if(data.mask)data.mask.paving=(u,v)=>art.paved(...local(u,v))||old?.call(data.mask,u,v)
}
function retail(name,world,local,yaw,edge,half,ring){
  const H=3.75,end=-15,rise=.06,sill=0,dark='#263235',brick='#9a5446'
  const [x,z]=world(0,0)
  const door={x,z,length:2.4,normal:yaw,thresholdDepth:0,id:id+'-north',primary:true,glazedEntry:true}
  const rooms=[{id:'sales',name:'Sales floor · historical layout',kind:'hall',x:-5.25,z:end,w:10.5,d:-end}]
  const plans=[{building:id,id:'1',floorLabel:'1',revision:1,partial:true,estimated:true,trainingEligible:false,
    source:'https://www.gordoncommercial.com/wp-content/uploads/2026/05/2470_BancroftWay_F2v1a.pdf',
    y:0,rooms,doors:[[0,0,2.4,0]],features:[
      {id:door.id,x:0,z:0,name:'Bancroft Way',kind:'exit',publicEntry:true,outdoors:true,to:[]}],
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
  const ivory='#e9e3d6',navy='#21354c',ochre='#e6b54e',oak='#b98657'
  add(0,end/2,-.16,10.5,-end,.32,'#c6b99f',true)
  add(0,end/2,H+.08,10.5,-end,.16,ivory,true)
  add(0,end-.09,H/2,10.5,.18,H,ivory,true)
  for(let j=1;j<15;j++)add(0,-j,.002,10.5,.012,.004,'#ab9d89')
  for(const k of sides){
    add(k*5.34,end/2,H/2,.18,-end,H,ivory,true)
    add(k*(5.25+half)/2,-.12,H/2,half-5.25,.24,H,brick,true)
    add(k*3.225,-.21,.2,4.05,.16,.4,'#514d49',true)
    windowPane(k*3.225,-.21,1.65,4.05,2.5)
    plans[0].windows.push([k*3.225,-.21,4.05,0])
    for(const a of [1.25,2.56,3.9,5.2])add(k*a,-.21,1.45,.10,.14,2.9,dark,true)
    const rect=[k*.6,0,0,1.2,2.9,.14]
    leaves.push({k,rect});obstacles.push(rect)
    for(const d of [4.6,8.1,11.6]){
      const a=k*4.93
      add(a,-d,1.13,.56,2.95,2.26,oak,true)
      for(let m=0;m<4;m++){
        add(a-k*.04,-d,.25+m*.51,.62,2.9,.055,ivory)
        for(let j=0;j<6;j++)add(a-k*.13,-d-1.12+j*.45,.45+m*.51,.38,.38,.32,
          [navy,ochre,'#84888a',ivory][(m+j)%4])
      }
    }
    for(const d of [4.5,9.1]){
      const a=k*2.45
      add(a,-d,.44,1.46,2.18,.88,oak,true)
      add(a,-d,.92,1.55,2.25,.08,dark,true)
      for(let j=-1;j<=1;j++)for(const f of sides)for(let n=0;n<3;n++)
        add(a+f*.34,-d+j*.62,1.02+n*.13,.56,.46,.115,n===1?ochre:navy)
    }
    for(const d of [3.2,7,10.8,14])add(k*2.72,-d,H-.1,3.8,.13,.11,'#fff4d7')
  }
  add(0,-.17,3.325,10.5,.25,.85,dark,true)
  for(const p of solids)if(p.y-p.h/2>=0&&p.y-p.h/2<1.9&&p.z<-1&&p.z>end)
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
      if(i!==edge)return false
      const cap=top??base+b.height
      if(cap>base+rise+H)box((ax+bx)/2,(cap+base+rise+H)/2,(az+bz)/2,l,cap-base-rise-H,.24,yaw,brick)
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
      const board=document.createElement('canvas')
      board.width=768;board.height=80
      const ctx=board.getContext('2d')
      let label
      if(ctx){
        ctx.fillStyle=dark;ctx.fillRect(0,0,768,80)
        ctx.fillStyle='#ede8d9';ctx.textAlign='center';ctx.font='bold 52px sans-serif'
        ctx.fillText(name,384,57,736)
        label=new T.Mesh(new T.PlaneGeometry(6.4,.66),new T.MeshBasicMaterial({map:new T.CanvasTexture(board)}))
        label.position.set(0,3.325,-.029)
        root.add(label)
      }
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
        if(label){label.material.map.dispose();label.geometry.dispose();label.material.dispose()}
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

// map-ref: taihemen-ground
// 太和门, Palace Museum, Beijing. Reviewed 2026-12-28. Not Wumen or Taihe Dian.
// https://www.dpm.org.cn/explore/building/236439.html  Nine bays, double eaves, marble terrace.
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg  Open-area plan, no room sheet.
// https://self.kepu.net.cn/self_yj/202109/t20210930_495305.html 2021 visitor sequence.
// https://img.dpm.org.cn/Uploads/Picture/2020/04/16/s5e980c9308131.jpg  South columns and beams.
// https://www.travelchinaguide.com/images/photogallery/2024/gate-suprem-harmony.jpg  South stair.
// https://i0.wp.com/leightontravels.com/wp-content/uploads/2025/07/Gate-of-Supreme-Harmony-Beijings-Forbidden-City.jpg  North view from passage.
// https://ak-d.tripcdn.com/images/1i6612215cz0ndz9d1E8F_W_640_0_R5_Q80.jpg  Axial panel.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// Three paired stair polygons, three tunnel paths and the deck and gate rings.
// Side routes follow the two outer paths. Riser count, platform elevation,
// pier spacing, leaf motion and finishes estimated. No glass or emitters
// inferred from daylight. No access to upper structure or ceremonial panel.
import {handmade} from '../handmade.js'
import {C,G} from '../../../../core.js'

const id='taihemen',name='Gate of Supreme Harmony · 太和门'
const angle=Math.atan2(1.8,56.4),c=Math.cos(angle),s=Math.sin(angle)
const stone='#d1c3ab',red='#a33727',wood='#78281e',blue='#193b57',gold='#daab58'
const level=3.6,steps=20,sides=[-1,1],lanes=[-7.4,7.4]
const half=10.25,deck=14.84,run=11.32,opening=4.4
// Door study, Taihemen. Red boards, bronze bosses and painted beams.
// https://img.redocn.com/sheying/20150518/taihemenzhuqidamen_4350192.jpg
// https://img.redocn.com/sheying/20150518/taihemenzhuqidamenmending_4350190.jpg
// https://m.bjnews.com.cn/detail/166841308614901.html
// Hinge on the north arris. A narrow meeting gap clears both leading
// corners throughout the swing, including the first few degrees.
const roofTop=15,soffit=roofTop-level-.22
const blade=opening/2-.016,depth=.22,leafHeight=5.52,sill=.02
function transform(lane,side,turn){
  const a=-side*turn,co=Math.cos(a),si=Math.sin(a)
  return {a,co,si,x:lane+side*(opening/2-blade/2*co)+depth/2*si,
    z:side*blade/2*si+depth/2*(co-1)}
}

// One shared geometry for the four leaves. Faces meet at the board
// joints. The straps and stud crowns stay within the moving contact.
function gateLeaf(T){
  const positions=[],colors=[]
  function append(g,t,x,y,z){
    const c=new T.Color(t),p=g.attributes.position
    for(let i=0;i<(g.index?.count??p.count);i++){
      const j=g.index?g.index.getX(i):i
      positions.push(x+p.getX(j),y+p.getY(j),z+p.getZ(j))
      colors.push(c.r,c.g,c.b)
    }
  }
  const board=new T.BoxGeometry(blade/9,leafHeight,.112)
  const strap=new T.BoxGeometry(blade,.145,.04)
  const boss=new T.SphereGeometry(.068,10,5,0,Math.PI*2,0,Math.PI/2)
  boss.rotateX(Math.PI/2)
  const collar=new T.CylinderGeometry(.078,.086,.012,12)
  collar.rotateX(Math.PI/2)
  // South is +Z. Wood occupies [-.07,.042], north rails [-.11,-.07].
  boss.scale(1,1,.056/.068)
  for(let i=-4;i<=4;i++){
    const x=i*blade/9
    append(board,i%2?'#a32b20':'#aa3123',x,0,-.014)
    for(let j=-4;j<=4;j++){
      append(collar,'#714020',x,j*.595,.048)
      append(boss,'#d5a044',x,j*.595,.054)
    }
  }
  for(const y of [-2.38,-1.19,0,1.19,2.38])append(strap,wood,0,y,-.09)
  for(const g of [board,strap,boss,collar])g.dispose()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}

const common={...handmade,unknown:false,shape:'flat',pitched:false}
const plain={wall(){},roof(){return null},blockedAt(){return false}}

export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6207)return
  const [cx,cz]=frame.position(39.9158956,116.3908139)
  const ox=cx+6.75,oz=cz+215.15
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const rows=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.abs(h.x-ox)>35||Math.abs(h.z-oz)>31||h.rim?.length!==1)continue
    const points=h.rim[0].map(p=>local(...p))
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
    rows.push({h,l:Math.min(...xs),r:Math.max(...xs),n:Math.min(...zs),f:Math.max(...zs)})
  }
  const find=(x,z,w,d)=>rows.find(q=>Math.max(Math.abs(q.l-x+w/2),Math.abs(q.r-x-w/2),
    Math.abs(q.n-z+d/2),Math.abs(q.f-z-d/2))<1.35)?.h
  const podium=find(0,0,56.35,29.68),gate=find(0,0,48.1,20.6)
  const flights=sides.flatMap(sign=>[...lanes,0].map(x=>({
    sign,x,h:find(x,sign*20.5,x?3.35:6.35,x?run:12)
  })))
  const owners=[podium,gate,...flights.map(q=>q.h)]
  if(new Set(owners).size!==8||owners.some(h=>!h||h.lift||h.campusArt||h.protected||
    h.detailTier===1||h.authored||h.edited||h.model||h.profile||h.steps||h.colonnade))return
  const art=passage(world,local)
  // Keep podium and gate as separate registered volumes. The existing
  // elevated roof skins and the flanking gates retain their own owners.
  Object.assign(podium,common,{height:level,colour:stone,tile:stone,
    campusArt:{...plain,splitContact(){return true}}})
  Object.assign(gate,common,{name,height:roofTop,lift:level,anchor:art.door,
    campusArt:art,colour:red,tile:'#554131'})
  for(const {h,x,sign} of flights){
    const width=x?3.35:6.25
    // Align the stair contact outline to its drawn edges. Tile corners
    // are quantised independently from the podium and can leave a gap.
    const z=sign*(deck+run/2)
    h.rim=[[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>world(x+a*width/2,z+b*run/2))]
    // The district's staircase hook replaces the flat cap and returns
    // the same height used by its roof contact. Never emit a stair shell.
    Object.assign(h,common,{height:level,colour:stone,tile:stone,
      campusArt:{...plain,splitContact(){return true}},
      steps:{flight(b,{box}){
        // Keep the protected stone centre visibly separate from the stairs.
        if(!x){
          const [u,v]=world(0,sign*(deck+run))
          box(u,b.base+.45,v,width,.9,.16,angle,'#aa8b55')
        }
        for(let k=0;k<steps;k++){
          const z=sign*(deck+run-(k+.5)*run/steps)
          const y=level*(k+1)/steps
          const [a,t]=world(x,z)
          box(a,b.base+y/2,t,width,y,run/steps,angle,k%2?stone:'#daccb6')
          for(const side of sides){
            const [u,v]=world(x+side*(width/2-.13),z)
            box(u,b.base+y+.34,v,.26,.68,run/steps,angle,'#e9dfca')
          }
        }
        return (a,t)=>b.base+tread(sign*local(a,t)[1])
      }}})
  }
}

function tread(z){
  const n=Math.min(steps,Math.max(0,Math.floor((deck+run-z)*steps/run)+1))
  return n*level/steps
}

function passage(world,local){
  // A rejected tile must never redirect live hinges to a detached store.
  const staged=new WeakMap(),seed=build()
  let live=null
  return {...seed,
    tickEntry(){live?.tickEntry?.()},
    blockedAt(x,z){return (live||seed).blockedAt(x,z)},
    walkAt(x,z){return live?.walkAt(x,z)},
    mapAt(x,z,h){return live?.mapAt(x,z,h)},
    interior(host,ctx){
      const parent=ctx.parent,next=build(live?.angles())
      staged.set(parent,next)
      next.interior(host,ctx)
      const accept=()=>{
        if(parent.parent&&staged.get(parent)===next&&ctx.store)live=next
      }
      const retire=()=>{
        if(live===next)live=null
        if(staged.get(parent)===next)staged.delete(parent)
        parent.removeEventListener('added',accept)
        parent.removeEventListener('removed',retire)
      }
      parent.addEventListener('added',accept)
      parent.addEventListener('removed',retire)
      accept()
    },
    drawElevation(host,ctx){
      let view=staged.get(ctx.parent)
      if(!view){
        // A facade preview skips interior(). Prepare its own elevation
        // without registering player contacts or activating a second map.
        view=build(live?.angles())
        view.interior(host,{})
        staged.set(ctx.parent,view)
      }
      return view.drawElevation(host,ctx)
    }
  }
  function build(turns=[]){
    return gateModel(world,local,turns)
  }
}

function gateModel(world,local,turns){
  const [dx,dz]=world(lanes[1],half)
  const door={x:dx,z:dz,normal:angle,length:opening,primary:true}
  const features=[],doors=[],footprints=[],obstacles=[],pieces=[],blocks=[]
  const room={id:'gate',name:'Covered gate passage',kind:'hall',x:-24,z:-half,w:48,d:2*half}
  const plans=[{building:id,id:'G',floorLabel:'G',revision:3,y:0,partial:true,estimated:true,
    source:'https://img.dpm.org.cn/static/themes/image/xf/map3.jpg',
    rooms:[room],features,doors,footprints,windows:[],furniture:[]}]
  function add(x,z,w,d,lo,hi,color,hit=false){
    const p={x,z,w,d,lo,hi,color}
    pieces.push(p)
    if(hit)blocks.push(p)
    if(!hit||lo>1.9||hi<=0||Math.abs(z)>half)return
    obstacles.push([x,lo,z,w,hi-lo,d])
    const a=x-w/2,b=x+w/2,n=z-d/2,f=z+d/2
    footprints.push({kind:'partition',points:[[a,n],[b,n],[b,f],[a,f]]})
  }
  for(const sign of sides){
    blocks.push({x:0,z:sign*(deck+run),w:6.25,d:.16,lo:-level,hi:.9-level})
    for(const x of lanes){
      features.push({id:id+'-'+features.length,kind:'exit',x,z:sign*half,
        name:sign>0?'Golden Water Bridges':'Hall of Supreme Harmony court',
        publicEntry:sign>0,outdoors:true,to:[]})
      doors.push([x,sign*half,opening,0])
    }
    // Exterior post line and painted bracket sets. Open bays stay open.
    const z=sign*(half-.5)
    for(const side of sides)for(const u of [3.4,10.3,15.2,19.65,23.52]){
      const x=u*side
      add(x,z,.86,.86,0,.48,stone,true)
      add(x,z,.62,.62,.48,8.6,red,true)
      for(let n=0;n<3;n++){
        const lo=8.6+n*.45
        add(x,z,1.02+n*.56,.94+n*.39,lo,n===2?9.94:lo+.45,n===1?blue:'#25665b')
      }
      add(x,z+sign*.92,.48,.12,9.5,9.8,gold)
    }
    add(0,z,48.1,1.08,9.94,soffit,blue,true)
    for(const y of [10.02,11.02])add(0,z+sign*.59,48,.1,y,y+.12,gold)
    for(let k=-4;k<=4;k++)add(k*5.27,z+sign*.61,3.9,.14,10.36,10.95,'#297067')
    // Keep the end return clear of the corner column shoes.
    add(sign*23.74,0,.5,17.78,0,soffit,red,true)
    for(const end of sides)add(sign*23.74,end*9.105,.5,.43,0,8.6,red,true)
    // Match the side stairs at both edges. Keep the imperial panel off
    // the visitor path, with a rail across its upper landing.
    for(const [a,b] of [[-28,-9.2],[-5.6,5.6],[9.2,28]]){
      add((a+b)/2,sign*(deck-.34),b-a,.48,0,.84,stone,true)
      const count=Math.ceil((b-a)/2)
      for(let i=0;i<=count;i++)add(a+i*(b-a)/count,sign*(deck-.34),.32,.32,.84,1.13,'#e8d9c2')
    }
    for(const x of [...lanes,0])for(const side of sides){
      const width=x?3.35:6.25
      for(let k=0;k<steps;k++){
        const z=sign*(deck+run-(k+.5)*run/steps)
        const top=level*(k+1)/steps-level
        blocks.push({x:x+side*(width/2-.13),z,w:.26,d:run/steps,lo:top,hi:top+.68})
      }
    }
  }
  // The centre is screened. Only the two measured side passages open.
  for(const [a,b] of [[-23.49,-9.6],[-5.2,5.2],[9.6,23.49]]){
    add((a+b)/2,0,b-a,.56,0,10.92,wood,true)
    for(let x=a+.45;x<b-.045;x+=.92)for(const side of sides)
      add(x,side*.325,.09,.09,.16,6.5,red)
  }
  for(const x of lanes){
    doors.push([x,0,opening,0])
    add(x,0,opening,.56,5.6,5.86,gold,true)
    add(x,0,opening,.56,5.86,10.92,red,true)
    // Bracketed lintel on each face of the same opening.
    for(const sign of sides){
      add(x,sign*.35,opening,.14,5.86,6.62,blue)
      add(x,sign*.45,opening-.38,.06,6,6.48,'#257467')
      for(const side of sides){
        add(x+side*(opening/2-.15),sign*.36,.3,.16,5.61,5.86,gold)
        add(x+side*1.68,sign*.50,.18,.04,6.06,6.42,gold)
      }
      for(let k=-3;k<=3;k++)add(x+k*.38,sign*.50,.19,.04,6.18,6.30,gold)
    }
  }
  // The registered roof is +11.40 above this floor. The underside
  // of each painted beam stays above the screen heads at +10.92.
  for(let k=-5;k<=5;k++){
    const z=k*1.72
    add(0,z,46.98,.28,10.92,soffit,blue)
    for(const sign of sides)add(0,z+sign*.155,46.98,.03,10.98,11.04,gold)
    if(k)for(const x of lanes){
      add(x,z,opening,.22,10.87,10.92,'#296c5e')
      for(const side of sides)add(x+side*1.55,z,.44,.19,10.84,10.87,gold)
    }
  }

  let floor,origin,last=0
  const opened=obstacles.slice()
  let hinge=0
  const leaves=lanes.flatMap(lane=>sides.map(side=>{
    const polygon={kind:'partition',points:[]}
    // Connection analysis uses the clear aperture at full travel. Live
    // footprints and contacts use the current rotation, including stops.
    const open=transform(lane,side,Math.PI/2)
    opened.push([open.x,sill,open.z,depth,leafHeight,blade])
    const obstacle=[0,sill,0,blade,leafHeight,depth]
    obstacles.push(obstacle)
    footprints.push(polygon)
    return {lane,side,polygon,obstacle,turn:turns[hinge++]??0}
  }))
  function reviewObstacles(){
    return leaves.every(p=>p.solid&&p.mesh?.parent?.parent)?opened:obstacles
  }
  function pose(p){
    const {a,co,si,x,z}=transform(p.lane,p.side,p.turn),h=blade/2,r=depth/2
    p.x=x;p.z=z;p.co=co;p.si=si
    p.obstacle[0]=x;p.obstacle[2]=z
    p.obstacle[3]=blade*Math.abs(co)+depth*Math.abs(si)
    p.obstacle[5]=blade*Math.abs(si)+depth*Math.abs(co)
    const [u,v]=world(x,z)
    if(p.mesh){
      p.mesh.position.set(u,floor+sill+leafHeight/2,v)
      p.mesh.rotation.y=angle+a
    }
    if(p.solid){
      p.solid.x=origin.x+u;p.solid.z=origin.z+v
      p.solid.c=Math.cos(angle+a);p.solid.s=Math.sin(angle+a)
    }
    p.polygon.points=[[-h,-r],[h,-r],[h,r],[-h,r]].map(([i,j])=>
      [x+i*co+j*si,z+j*co-i*si])
  }
  function gap(q,x,z){
    const u=Math.abs((x-q.x)*q.co-(z-q.z)*q.si)-blade/2
    const v=Math.abs((z-q.z)*q.co+(x-q.x)*q.si)-depth/2
    return Math.hypot(Math.max(0,u),Math.max(0,v))
  }
  // Bound each leading-corner sweep to 1 cm. Stop a leaf independently
  // before contact, allowing a visitor already beside it to move away.
  function advance(p,target,x,z,r){
    const n=Math.ceil(Math.abs(target-p.turn)*Math.hypot(blade,depth)/.01)
    if(!n)return
    const from=p.turn
    let before=gap(p,x,z)
    for(let j=1;j<=n;j++){
      const turn=from+(target-from)*j/n
      const next=gap(transform(p.lane,p.side,turn),x,z)
      if(next<r+.01&&next<before)break
      p.turn=turn
      before=next
    }
    if(p.turn!==from)pose(p)
  }
  function update(){
    const player=G.player?.pos
    if(!origin||!player||floor==null)return
    const now=performance.now()
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    // Guest placement may follow the tile bind in the same frame. Clear
    // an occupied sill before throttling, including both tips at the seam.
    if(Math.abs(z)<1.1&&Math.abs(player.y-origin.y-floor)<3.2){
      const r=(G.player.shape?.r??C.HERO_RADIUS)+.08
      for(const p of leaves){
        if(p.turn===Math.PI/2||gap(p,x,z)>=r)continue
        if(gap(transform(p.lane,p.side,Math.PI/2),x,z)<r)continue
        p.turn=Math.PI/2
        pose(p)
        p.mesh?.updateMatrixWorld(true)
      }
    }
    if(now-last<4)return
    const step=Math.min(.08,(now-last)/1000)*3.5
    last=now
    for(const p of leaves){
      const near=Math.abs(x-p.lane)<3.9&&Math.abs(z)<6.8&&Math.abs(player.y-origin.y-floor)<3.2
      const next=near?Math.min(Math.PI/2,p.turn+step):Math.max(0,p.turn-step)
      if(next!==p.turn)advance(p,next,x,z,G.player.shape?.r??C.HERO_RADIUS)
    }
  }
  function blocked(x,z){
    return blocks.some(p=>p.lo<1.95&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
      leaves.some(p=>gap(p,x,z)===0)
  }
  for(const p of leaves)pose(p)
  const corners=sides.flatMap(a=>sides.map(b=>world(a*28.3,b*(deck+run))))
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  return {id,door,entryId:'taihemen-east-stair',approach:22,pitch:-.13,
    floorMapBounds:{minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)},
    components:[{id:'painted-wood',glass:false,lightSource:false},{id:'marble',glass:false,lightSource:false}],
    wall(){},roof(){return null},splitContact(){return true},
    tickEntry:update,blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>29||Math.abs(z)>27)return false
      update()
      return blocked(x,z)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),d=Math.abs(z)
      if(Math.abs(x)>28||d>deck+run)return
      update()
      if(d<=deck)return floor
      if(lanes.some(a=>Math.abs(a-x)<1.42))return floor-level+tread(d)
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz)
      if(floor==null||Math.abs(x)>=24||Math.abs(z)>=half||y<level-.36||y>level+3.4)return
      update()
      if(blocked(x,z))return
      return {name,id:'G',room:room.name,plans,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    angles:()=>leaves.map(p=>p.turn),
    interior(b,{store,solid,offset}){
      floor=b.base;origin=offset
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z)
        store.add(solid(offset.x+x,offset.z+z,p.w/2,p.d/2,angle,
          offset.y+floor+p.lo,offset.y+floor+p.hi,'wall',{noGrip:true}))
      }
      const player=G.player?.pos
      for(const p of leaves){
        // A cold bind can occur with the avatar inside a doorway.
        // Place each leaf clear before registering its first contact.
        p.solid=null
        if(player&&Math.abs(player.y-offset.y-floor)<3.2){
          const [a,b]=local(player.x-offset.x,player.z-offset.z)
          const radius=(G.player.shape?.r??C.HERO_RADIUS)+.05
          if(gap(p,a,b)<radius)for(let i=90;i>=0;i--){
            const turn=i*Math.PI/180
            if(gap(transform(p.lane,p.side,turn),a,b)>=radius){p.turn=turn;break}
          }
        }
        pose(p)
        const [x,z]=world(p.x,p.z)
        p.solid=store.add(solid(offset.x+x,offset.z+z,blade/2,depth/2,angle-p.side*p.turn,
          offset.y+floor+sill,offset.y+floor+sill+leafHeight,'smooth',{noGrip:true,sweepRadius:4.6}))
        pose(p)
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==0)return true
      // Downward-facing fields between beams, never a second top face.
      // The roof triangles and the 22 cm roof contact belong to district.
      const underside=(x,z)=>{
        const [u,v]=world(x,z)
        return [u,b.base+soffit,v]
      }
      const edges=[-9.21,...Array.from({length:11},(_,j)=>(j-5)*1.72),9.21]
      for(let j=0;j<edges.length-1;j++){
        const n=edges[j]+(j ? .14 : 0),f=edges[j+1]-(j===11?0:.14)
        const columns=[-23.49,-19.65,-15.2,-10.3,-3.4,3.4,10.3,15.2,19.65,23.49]
        for(let k=0;k<columns.length-1;k++){
          const l=columns[k],r=columns[k+1]
          quad(underside(l,n),underside(r,n),underside(r,f),underside(l,f),
            (j+k)%2?'#653729':'#6c392d')
        }
      }
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,b.base+(p.lo+p.hi)/2,z,p.w,p.hi-p.lo,p.d,angle,p.color)
      }
      for(const x of lanes)for(const side of sides){
        const [a,t]=world(x,side*half)
        b.doors.push({x:a,z:t,length:opening,normal:side>0?angle:angle+Math.PI,
          y:b.base,primary:x>0&&side>0})
      }
      const geo=gateLeaf(T)
      const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.65})
      for(const p of leaves){
        p.mesh=new T.Mesh(geo,paint)
        p.mesh.onBeforeRender=update
        parent.add(p.mesh)
        pose(p)
      }
      return true
    }}
}

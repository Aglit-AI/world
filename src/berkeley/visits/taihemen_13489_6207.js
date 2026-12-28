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
import {G} from '../../core.js'

const id='taihemen',name='Gate of Supreme Harmony · 太和门'
const angle=Math.atan2(1.8,56.4),c=Math.cos(angle),s=Math.sin(angle)
const stone='#d1c3ab',red='#a33727',wood='#78281e',blue='#193b57',gold='#daab58'
const level=3.6,steps=20,sides=[-1,1],lanes=[-7.4,7.4]
const half=10.25,deck=14.84,run=11.32,opening=4.4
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
  Object.assign(gate,common,{name,height:15,lift:level,anchor:art.door,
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
  const [dx,dz]=world(lanes[1],half)
  const door={x:dx,z:dz,normal:angle,length:opening,primary:true}
  const features=[],doors=[],footprints=[],obstacles=[],pieces=[],blocks=[]
  const room={id:'gate',name:'Covered gate passage',kind:'hall',x:-24,z:-half,w:48,d:2*half}
  const plans=[{building:id,id:'G',floorLabel:'G',revision:1,y:level,partial:true,estimated:true,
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
      add(x,z,.62,.62,.48,8.9,red,true)
      for(let n=0;n<3;n++)add(x,z,1.02+n*.56,.94+n*.39,8.6+n*.46,9+n*.46,n===1?blue:'#25665b')
      add(x,z+sign*.93,.48,.12,9.5,9.8,gold)
    }
    add(0,z,48.1,1.08,9.94,11.38,blue,true)
    for(const y of [10.02,11.13])add(0,z+sign*.58,48,.1,y,y+.12,gold)
    for(let k=-4;k<=4;k++)add(k*5.27,z+sign*.58,3.9,.14,10.36,10.95,'#297067')
    add(sign*23.74,0,.5,18.64,0,11.36,red,true)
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
    for(let x=a+.45;x<b;x+=.92)for(const side of sides)
      add(x,side*.32,.09,.09,.16,6.5,red)
  }
  for(const x of lanes){
    doors.push([x,0,opening,0])
    add(x,0,opening,.56,5.6,10.92,red,true)
    add(x,0,opening+.64,.82,5.6,5.86,gold)
  }
  for(let k=-5;k<=5;k++)add(0,k*1.72,47,.28,10.94,11.35,'#5b3226')

  let floor,origin,last=0
  const leaves=lanes.flatMap(lane=>sides.map(side=>{
    const polygon={kind:'partition',points:[]},hit=[0,0,0,0,5.52,0]
    obstacles.push(hit)
    footprints.push(polygon)
    return {lane,side,polygon,hit,turn:0}
  }))
  function pose(p){
    const a=-p.side*p.turn,co=Math.cos(a),si=Math.sin(a)
    const h=opening/4,x=p.lane+p.side*(2*h-h*co),z=p.side*h*si
    p.x=x;p.z=z;p.co=co;p.si=si
    const [u,v]=world(x,z)
    if(p.mesh){
      p.mesh.position.set(u,floor+2.78,v)
      p.mesh.rotation.y=angle+a
    }
    if(p.solid){
      p.solid.x=origin.x+u;p.solid.z=origin.z+v
      p.solid.c=Math.cos(angle+a);p.solid.s=Math.sin(angle+a)
    }
    p.polygon.points=[[-h,-.09],[h,-.09],[h,.09],[-h,.09]].map(([i,j])=>
      [x+i*co+j*si,z+j*co-i*si])
    // Static connection diagnostics use the same hinge at its full
    // quarter turn. The polygon, mesh and physical solid stay live.
    p.hit[0]=p.lane+p.side*2*h;p.hit[2]=-h
    p.hit[3]=.18;p.hit[5]=2*h
  }
  function update(){
    const player=G.player?.pos
    if(!origin||!player)return
    const now=performance.now()
    if(now-last<4)return
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    const step=Math.min(.08,(now-last)/1000)*3.5
    last=now
    for(const p of leaves){
      const near=Math.abs(x-p.lane)<3.9&&Math.abs(z)<6.8&&Math.abs(player.y-origin.y-floor)<3.2
      const next=near?Math.min(Math.PI/2,p.turn+step):Math.max(0,p.turn-step)
      if(next!==p.turn){p.turn=next;pose(p)}
    }
  }
  function blocked(x,z){
    return blocks.some(p=>p.lo<1.95&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
      leaves.some(p=>Math.abs((x-p.x)*p.co-(z-p.z)*p.si)<opening/4&&
        Math.abs((z-p.z)*p.co+(x-p.x)*p.si)<.09)
  }
  for(const p of leaves)pose(p)
  const corners=sides.flatMap(a=>sides.map(b=>world(a*28.3,b*(deck+run))))
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  return {id,door,entryId:'taihemen-east-stair',approach:22,pitch:-.13,
    floorMapBounds:{minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)},
    components:[{id:'painted-wood',glass:false,lightSource:false},{id:'marble',glass:false,lightSource:false}],
    wall(){},roof(){return null},splitContact(){return true},
    blockedAt(px,pz){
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
      return {name,id:'G',room:room.name,plans,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{store,solid,offset}){
      floor=b.base;origin=offset
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z)
        store.add(solid(offset.x+x,offset.z+z,p.w/2,p.d/2,angle,
          offset.y+floor+p.lo,offset.y+floor+p.hi,'wall',{noGrip:true}))
      }
      for(const p of leaves){
        pose(p)
        const [x,z]=world(p.x,p.z)
        p.solid=store.add(solid(offset.x+x,offset.z+z,opening/4,.09,angle-p.side*p.turn,
          offset.y+floor+.02,offset.y+floor+5.54,'smooth',{noGrip:true,sweepRadius:4.6}))
        pose(p)
      }
    },
    drawElevation(b,{i,box,T,parent}){
      if(i!==0)return true
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,b.base+(p.lo+p.hi)/2,z,p.w,p.hi-p.lo,p.d,angle,p.color)
      }
      for(const x of lanes)for(const side of sides){
        const [a,t]=world(x,side*half)
        b.doors.push({x:a,z:t,length:opening,normal:side>0?angle:angle+Math.PI,
          y:b.base,primary:x>0&&side>0})
      }
      const geo=new T.BoxGeometry(opening/2,5.52,.18)
      const paint=new T.MeshStandardMaterial({color:wood,roughness:.7})
      for(const p of leaves){
        p.mesh=new T.Mesh(geo,paint)
        p.mesh.onBeforeRender=update
        parent.add(p.mesh)
        pose(p)
      }
      return true
    }}
}

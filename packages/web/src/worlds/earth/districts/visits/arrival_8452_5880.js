// La Casemate, place Saint-Laurent, Grenoble. OSM via OpenMapTiles and
// Overture 8e9d4b2a-2ca7-4a94-bc71-c1cb5fb2b4b2. Front elevation references:
// https://lacasemate.fr/qui-sommes-nous/la-casemate/
// https://commons.wikimedia.org/wiki/File:La_Casemate_de_Grenoble.jpg
// Checked 2026-12-31. Two masonry registers, deep round reveals and coping.
// Bay dimensions and door motion are approximations, not a survey.
import {preserved,handmade} from '../handmade.js'
import {G} from '../../../../core.js'

const ring=[[3624,4015],[3627,4017],[3632,4007],[3608,4000],[3536,4014],
  [3531,3993],[3529,3994],[3528,3969],[3531,3968],[3533,3986],[3608,3971],
  [3651,3985],[3631,4026],[3630,4030],[3619,4026]]
const id='grenoble-casemate',name='La Casemate'

export function apply(data,frame,key,i,j){
  if(i!==8452||j!==5880)return
  const unit=frame.span/4096,x0=(i-frame.ox)*frame.span,z0=(j-frame.oz)*frame.span
  let b,points
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==ring.length)continue
    const r=h.rim[0],near=([x,z],[a,d])=>Math.hypot(x-x0-a*unit,z-z0-d*unit)<.001
    const start=r.findIndex(p=>near(p,ring[0]))
    if(start<0)continue
    const ordered=ring.map((_,n)=>r[(start+n)%r.length])
    if(!ordered.every((p,n)=>near(p,ring[n])))continue
    if(b&&b!==h)return
    b=h
    points=ordered
  }
  if(!b||preserved(b)||b.detailTier<3||b.coverageTier<3||b.claimed||b.owner||
     b.reserved||b.authored||b.edited||b.model||b.campusArt||b.profile||b.part||
     b.lift||b.tiered||b.hidden||b.measured||b.reviewedShell||b.glass||b.draw||
     b.structureKind||b.residence||b.plan||b.anchor||b.entryId||b.mappedEntry||
     b.doors?.length||b.openings?.length||b.outlets?.length||b.fittings?.length||
     b.heritage||b.styleInfo?.spec||b.roofEvidence||b.roofPhoto||b.shape||
     b.name&&b.name!==name||!b.unknown||b.levels>2)return

  // The long south face runs east to west. Positive local Z is indoors.
  const [ax,az]=points[3],[bx,bz]=points[4]
  const width=Math.hypot(bx-ax,bz-az),yaw=Math.atan2(az-bz,bx-ax)
  if(width<28||width>34)return
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[ax+c*x+s*z,az-s*x+c*z]
  const local=(x,z)=>[c*(x-ax)-s*(z-az),s*(x-ax)+c*(z-az)]
  const outline=points.map(p=>local(...p))
  const bay=width/6,entry=bay*4.5,gap=1.96,recess=.42,height=8.4
  const [dx,dz]=world(entry,recess)
  const door={id:id+'-south',x:dx,z:dz,normal:yaw+Math.PI,length:gap,primary:true,floorId:'G'}
  const windows=[],walls=[]
  for(let n=0;n<outline.length;n++){
    if(n===3)continue
    const [x,z]=outline[n],[u,v]=outline[(n+1)%outline.length]
    walls.push([(x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),.28,Math.atan2(z-v,u-x)])
  }
  for(let k=0;k<6;k++){
    const x=bay*(k+.5)
    for(const side of [-1,1]){
      const a=k===4?gap/2:0
      windows.push([x+side*a,recess,x+side*1.84,recess])
    }
  }
  for(const [l,r] of [[0,entry-gap/2],[entry+gap/2,width]])
    walls.push([(l+r)/2,recess/2,r-l,.56,0])
  const plans=[{building:id,id:'G',floorLabel:name,y:0,estimated:true,trainingEligible:false,
    rooms:[{name,x:0,z:recess,w:width,d:10,kind:'hall'}],footprints:[],links:[],
    furniture:[],windows:[],glazingLines:windows,doors:[[entry,recess,gap,0]],
    features:[{id:door.id,kind:'exit',name,x:entry,z:recess,outdoors:true,publicEntry:true,to:[]}]}]
  function inside(x,z){
    let hit=false
    for(let i=0,j=outline.length-1;i<outline.length;j=i++){
      const [a,b]=outline[i],[u,v]=outline[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
    }
    return hit
  }
  let floor,offset,slide=0,last=0
  const leaves=[-1,1].map(side=>({side}))
  const center=p=>entry+p.side*(gap/4+slide)
  function tickEntry(){
    const pos=G.player?.pos
    if(!pos||!offset)return
    const [x,z]=local(pos.x-offset.x,pos.z-offset.z)
    const now=performance.now(),step=Math.min(.12,(now-last)/1000)*2.4
    last=now
    const near=Math.abs(x-entry)<2.7&&Math.abs(z-recess)<2.9
    slide=Math.min(gap/2+.04,Math.max(0,slide+(near?step:-step)))
    for(const p of leaves){
      const u=center(p),[px,pz]=world(u,recess-.1)
      if(p.mesh)p.mesh.position.x=u
      if(p.hit){p.hit.x=offset.x+px;p.hit.z=offset.z+pz}
    }
  }
  const art={id,door,plans,entryId:door.id,approach:3,edgeHall:true,tickEntry,
    components:[{id:id+'-arcade',glass:true,lightSource:false}],
    splitContact:()=>true,wall(){},roof(){return false},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(z-recess+.1)<.05&&leaves.some(p=>Math.abs(x-center(p))<gap/4))return true
      return walls.some(([u,v,w,d,a])=>{
        const C=Math.cos(a),S=Math.sin(a)
        return Math.abs(C*(x-u)-S*(z-v))<=w/2&&Math.abs(S*(x-u)+C*(z-v))<=d/2
      })
    },
    walkAt(px,pz){if(inside(...local(px,pz)))return floor},
    mapAt(px,pz){
      const [x,z]=local(px,pz)
      if(inside(x,z))return {building:id,name,id:'G',room:name,x,z,plans,planAngle:-yaw,
        obstacles:[],outline:true,estimated:true,trainingEligible:false}
    },
    interior(host,{ground,offset:o,store,solid}){
      floor=ground(dx,dz)+.035
      offset=o
      host.doors.push({...door,y:floor})
      if(!store)return
      function contact(x,z,w,d,a,hi,type){
        const [u,v]=world(x,z)
        return store.add(solid(o.x+u,o.z+v,w/2,d/2,yaw+a,o.y+floor-.12,o.y+floor+hi,
          type,type==='smooth'?{noGrip:true,sweepRadius:1.2}:undefined))
      }
      for(const wall of walls)contact(...wall,height,'wall')
      for(const p of leaves)p.hit=contact(center(p),recess-.1,gap/2,.08,0,2.36,'smooth')
    },
    drawElevation(host,{i,parent,T,top}){
      if(host.rim[0][i]!==points[3])return false
      const y=floor??host.base+.035,H=top-y
      const root=new T.Group(),resources=new Set()
      root.position.set(ax,y,az)
      root.rotation.y=yaw
      parent.add(root)
      const material=(color,opts={})=>new T.MeshStandardMaterial({color,side:T.DoubleSide,...opts})
      const glass=material(0x91b6c4,{transparent:true,opacity:.29,roughness:.14,depthWrite:false})
      const stone=material(0x988f80),trim=material(0xc3b9a6),iron=material(0x373d40)
      function put(group,geo,mat,x,h,z){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,h,z)
        m.userData.glass=mat===glass
        group.add(m)
        resources.add(geo);resources.add(mat)
        return m
      }
      const cube=new T.BoxGeometry()
      function bar(group,x,h,z,w,t,d,mat){
        put(group,cube,mat,x,h,z).scale.set(w,t,d)
      }
      const slab=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
      put(root,new T.ShapeGeometry(slab),material(0xaaa297),0,0,0).rotation.x=-Math.PI/2
      const face=new T.Shape()
      face.moveTo(0,-2);face.lineTo(width,-2);face.lineTo(width,H);face.lineTo(0,H);face.closePath()
      function arch(x,low,spring,r){
        const path=new T.Shape()
        path.moveTo(x-r,low);path.lineTo(x+r,low);path.lineTo(x+r,spring)
        path.absarc(x,spring,r,0,Math.PI,false)
        path.closePath()
        return path
      }
      for(let k=0;k<6;k++)for(let row=0;row<2;row++){
        const x=bay*(k+.5),low=row?4.65:-.04,spring=row?5.93:2.04,r=row?1.58:1.84
        face.holes.push(arch(x,low,spring,r))
        const band=new T.Shape()
        band.absarc(x,spring,r+.19,0,Math.PI,false)
        band.absarc(x,spring,r,Math.PI,0,true)
        band.closePath()
        put(root,new T.ExtrudeGeometry(band,{depth:.09,bevelEnabled:false}),trim,0,0,-.08)
        const entryBay=!row&&k===4
        if(entryBay){
          // Trim the transom to the round head above the moving leaves.
          const angle=Math.asin((2.36-spring)/r)
          const transom=new T.Shape()
          transom.absarc(x,spring,r,angle,Math.PI-angle,false)
          transom.closePath()
          put(root,new T.ShapeGeometry(transom),glass,0,0,recess)
          for(const side of [-1,1]){
            const w=r-gap/2
            bar(root,x+side*(gap/2+w/2),1.18,recess,w,2.36,.035,glass)
            bar(root,x+side*gap/2,1.18,recess,.07,2.36,.08,iron)
          }
        }else put(root,new T.ShapeGeometry(arch(x,low,spring,r)),glass,0,0,recess)
        const rail=entryBay?2.36:spring
        bar(root,x,rail,recess,2*r,.075,.085,iron)
        bar(root,x,(spring+r+rail)/2,recess,.065,spring+r-rail,.08,iron)
        if(!entryBay)bar(root,x,(low+rail)/2,recess,.065,rail-low,.08,iron)
        for(const side of [-1,1])
          bar(root,x+side*(r+.095),(low+spring)/2,-.035,.19,spring-low,.09,trim)
      }
      put(root,new T.ExtrudeGeometry(face,{depth:recess,bevelEnabled:false}),stone,0,0,0)
      for(const [h,t,d] of [[4.26,.17,.62],[H-.21,.12,.56],[H,.19,.76]])
        bar(root,width/2,h,.18,width,t,d,trim)
      for(const p of leaves){
        const group=p.mesh=new T.Group()
        group.position.set(center(p),0,recess-.1)
        root.add(group)
        bar(group,0,1.18,0,gap/2,2.36,.035,glass)
        for(const side of [-1,1]){
          bar(group,side*(gap/4-.025),1.18,0,.05,2.36,.07,iron)
          bar(group,0,1.18+side*1.14,0,gap/2,.08,.07,iron)
        }
      }
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        for(const p of leaves)if(p.mesh?.parent===root)p.mesh=null
        for(const resource of resources)resource.dispose()
      })
      return true
    }}
  Object.assign(b,handmade,{name,campusArt:art,anchor:door,height,levels:2,
    pitched:false,shape:'flat',colour:b.colour||'#988f80'})
}

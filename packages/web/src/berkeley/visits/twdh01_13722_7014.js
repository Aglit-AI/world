// map-ref: twdh01 東和禪寺 / 觀音禪堂. Heritage designation 10230301300.
// https://taiwangods.moi.gov.tw/html/Cultural/3_0011.aspx?i=219
// OpenFreeMap 20261227, © OpenStreetMap contributors. Local +Z to footway.
// Mapped perimeter only. Bay spacing, rooms, furnishings and heights inferred.
// The surviving detached bell tower is outside this study.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='twdh01',name='東和禪寺',entryId=id+'-court'
const brick='#9b4f3d',line='#b4755b',tile='#8c4933',shadow='#713724'
const timber='#693829',red='#913329',stone='#a6a7a0',pale='#ddd4bf',gold='#cb994a'
const sides=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==13722||j!==7014)return
  const [a,b]=frame.position(25.039362291258314,121.52244687080383)
  const [u,v]=frame.position(25.039299107924634,121.52284383773804)
  const yaw=Math.atan2(b-v,u-a),c=Math.cos(yaw),s=Math.sin(yaw),ox=(a+u)/2,oz=(b+v)/2
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||Math.hypot(h.x-ox,h.z-oz)>16)continue
    const ring=h.rim[0].map(p=>local(...p))
    if(ring.every(([x,z])=>Math.abs(x)<21.5&&z<=1&&z>=-28.6)&&
      [-20,20].every(x=>[0,-27.4].every(z=>ring.some(([p,q])=>Math.hypot(p-x,q-z)<1.35))))found.push(h)
  }
  if(found.length!==1)return
  const h=found[0]
  if(preserved(h)||h.authored||h.edited||h.model||h.profile||h.tiered||h.part||
     h.steps||h.lift||h.campusArt||h.reviewedShell||h.colonnade||h.residence)return
  const art=complex(world,local,yaw)
  Object.assign(h,handmade,{campusArt:art,name,anchor:art.door,colour:brick,tile,
    height:9.15,levels:1,shape:'flat',unknown:false,pitched:false})
}

// x,z centre, ridge half-length, slope run, spring, rise, longitudinal
const roofs=[[0,-17.5,12.8,5.6,5.35,3.05,false],[0,-24.75,12.6,2.7,4.1,1.5,false],
  [-16,-13.65,13.75,4.2,3.8,1.98,true],[16,-13.65,13.75,4.2,3.8,1.98,true],
  [0,-10,6.5,2.1,4.18,1.38,false],[0,-.7,4.9,1.1,3.78,1.04,false]]
function surface(r,u,v){
  const [x,z,l,d,h,rise,turn]=r
  const y=h+rise*(1-Math.abs(v))**1.4+.52*Math.abs(u)**6
  return turn?[x-v*d,y,z+u*l]:[x+u*l,y,z+v*d]
}
function complex(world,local,yaw){
  const [dx,dz]=world(0,0)
  const door={id:entryId,x:dx,z:dz,normal:yaw,length:4,primary:true}
  const pieces=[],hits=[],seats=[],obstacles=[]
  const plan={building:id,id:'1F',floorLabel:'1F',y:0,revision:2,estimated:true,
    source:'https://taiwangods.moi.gov.tw/html/Cultural/3_0011.aspx?i=219',
    rooms:[],features:[],footprints:[],doors:[],windows:[],furniture:[]}
  const plans=[plan]
  const room=(id,name,x,z,w,d)=>plan.rooms.push({id,name,x,z,w,d,kind:'hall'})
  room('guanyin','觀音殿',-12,-27.3,12,5.3)
  room('ancestors','祖師堂',0,-27.3,12,5.3)
  room('main','正殿',-12,-22,24,9.5)
  room('porch','拜亭',-6.5,-12.5,13,4.5)
  room('west','西廂',-20,-27.3,8,27.3)
  room('east','東廂',12,-27.3,8,27.3)
  room('court','前埕',-12,-12.5,24,12.5)
  plan.features.push({id:entryId,kind:'exit',x:0,z:0,name:'前埕',outdoors:true,publicEntry:true,to:[]})
  plan.doors.push([0,0,4,0])
  function part(x,z,lo,w,h,d,color,kind){
    const p={x,z,lo,w,h,d,color}
    pieces.push(p)
    if(!kind)return
    hits.push(p)
    if(lo>=2||lo+h<=0)return
    obstacles.push([x,lo,z,w,h,d,0])
    plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  const wall=(x,z,w,d,h,color=brick)=>part(x,z,0,w,h,d,color,'partition')
  const item=(x,z,w,d,h,color)=>part(x,z,0,w,h,d,color,'furniture')
  const beam=(x,z,y,w,h,d,color=timber)=>part(x,z,y,w,h,d,color,'lintel')
  function pillar(x,z,h){
    wall(x,z,.43,.43,h,red)
    wall(x,z,.66,.66,.33,stone)
    for(let k=0;k<3;k++)beam(x,z,h-.56+k*.18,.65+.31*k,.17,.68+.16*k,k===1?gold:timber)
  }
  part(0,-13.65,-.18,40,.18,27.3,pale,'deck')
  part(0,-6.2,.002,23.9,.012,12.35,'#bab3a3')
  for(let i=-5;i<=5;i++)part(i*2,-6.2,.014,.02,.004,12.35,stone)
  for(let i=1;i<=6;i++)part(0,-i*2,.014,24,.004,.02,stone)
  wall(0,-27.14,40,.32,4)
  wall(0,-24.6,.25,5.2,4)
  wall(0,-22,16.6,.3,5.35)
  for(const side of sides){
    wall(side*11.3,-22,1.4,.3,5.35)
    plan.doors.push([side*9.45,-22,2.3,0])
    beam(side*9.45,-22,3,2.32,2.35,.3)
    wall(side*19.84,-13.65,.32,27.3,3.8)
    wall(side*16,-.17,8,.34,3.8)
    wall(side*12,-20,.32,14.6,5.35)
    wall(side*12,-10.1,.32,4.9,3.8)
    wall(side*12,-2.55,.32,5.1,3.8)
    beam(side*12,-6.35,2.9,.35,.9,2.6)
    plan.doors.push([side*12,-6.35,2.55,Math.PI/2])
    wall(side*7.34,-.17,9.32,.34,1.81)
    pillar(side*2.34,-.65,3.78)
    pillar(side*4.4,-.65,3.78)
    pillar(side*4.65,-8.7,4.18)
    for(const x of [4,11.55])pillar(side*x,-12.5,5.35)
    for(const z of [-5,-14,-22]){
      const x=side*17
      part(x,z,.43,3,.1,.52,timber,'furniture')
      for(const k of sides)item(x+k*1.22,z,.15,.52,.43,timber)
      seats.push({x,z,w:3})
    }
    // A stone lantern, set away from the centre aisle.
    const lx=side*7.65
    item(lx,-5,.72,.72,.22,stone)
    part(lx,-5,.22,.33,1,.33,stone,'furniture')
    part(lx,-5,1.22,.87,.14,.87,stone,'furniture')
    for(const u of sides)for(const v of sides)
      part(lx+u*.273,-5+v*.273,1.36,.068,.45,.068,stone)
    for(const u of sides){
      part(lx,-5+u*.277,1.54,.51,.035,.026,stone)
      part(lx+u*.277,-5,1.54,.026,.035,.51,stone)
    }
    part(lx,-5,2.21,.14,.16,.14,stone)
    part(lx,-5,1.36,.54,.45,.54,pale,'furniture')
    for(let k=0;k<4;k++)part(lx,-5,1.81+.1*k,1.07-.23*k,.1,1.07-.23*k,stone,k===0?'furniture':null)
    for(let k=0;k<7;k++){
      const z=-26+k*.64
      part(side*19.63,z,.82,.16,1.35,.55,timber)
      part(side*19.53,z,.94,.08,1.11,.39,pale)
    }
  }
  beam(0,-.65,3.1,9.34,.65,.6)
  beam(0,-8.7,3.62,12.8,.55,.47)
  beam(0,-12.5,3.5,24,1.84,.32)
  // Three bays with paired timber shutters and open doorways.
  for(const x of [-7.8,0,7.8]){
    plan.doors.push([x,-12.5,3.1,0])
    for(const side of sides){
      const a=x+side*2.68
      wall(a,-12.5,2.26,.25,3.5,timber)
      part(a,-12.34,1.08,2.02,2.19,.06,pale)
      for(let k=-4;k<=4;k++)part(a+k*.219,-12.28,1.08,.048,2.19,.05,red)
      for(let k=0;k<=5;k++)part(a,-12.26,1.08+k*.437,2.05,.05,.07,timber)
    }
    const w=x===0?5.8:3.2,altar=x===0?0:Math.sign(x)*7.04
    item(altar,-20.45,w,1.74,.98,timber)
    part(altar,-20.45,.98,w+.2,.1,1.92,gold)
    wall(altar,-21.68,w,.18,4.16,timber)
    for(const sign of sides){
      part(altar+sign*(w/2-.2),-21.49,.93,.12,3,.12,gold)
      part(altar+sign*(w/2-.53),-19.91,1.08,.17,.45,.17,gold)
      part(altar+sign*(w/2-.53),-19.91,1.53,.11,.3,.11,red)
    }
    for(const z of [-14.4,-16.3])for(const k of sides)
      part(x+1.67*k,z,0,.78,.075,.58,red)
  }
  // Wooden central screen, platform and offering table. Sacred figures
  // require a separate sculptural pass from verified images.
  part(0,-21.49,3.57,3.5,.69,.16,gold)
  part(0,-21.39,3.63,3.35,.57,.09,'#332922')
  item(0,-18.3,3.65,.9,.81,timber)
  for(let k=-1;k<=1;k++)part(k*.81,-18.3,.81,.3,.18,.3,gold)
  item(-6,-26.1,6.6,1.25,1.16,timber)
  item(6,-26.1,7.5,1.25,1.16,timber)
  for(let k=0;k<13;k++){
    const x=3+k*.5
    part(x,-26.25,1.16,.36,.75,.12,red)
    part(x,-26.17,1.25,.09,.56,.04,gold)
  }
  for(const r of roofs){
    const [cx,cz,l,d,h,rise,turn]=r
    for(let k=-8;k<8;k++){
      const u=(k+.5)/8
      const [x,y,z]=surface(r,u,0)
      part(x,z,y-.1,turn?.34:l/8+.02,.33,turn?l/8+.02:.34,shadow)
    }
    for(const side of sides){
      const [x,y,z]=surface(r,side,0)
      part(x,z,y-.09,.4,.41,.4,shadow)
    }
  }
  // Ministry of the Interior, Donghe gallery captions 37 and 41.
  // Typeset substitutes for the inscription and plaque, not facsimiles.
  function inscriptions({T,parent}){
    if(typeof document==='undefined')return
    const group=new T.Group()
    function script(text,x,y,z,w,h,ink){
      const canvas=document.createElement('canvas')
      canvas.width=192*text.length
      canvas.height=192
      const g=canvas.getContext('2d')
      if(!g)return
      g.font='bold 156px "Noto Serif TC","Songti TC",serif'
      g.fillStyle=ink
      g.textAlign='center'
      g.textBaseline='middle'
      Array.from(text).forEach((ch,i)=>g.fillText(ch,96+192*i,101))
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      const mesh=new T.Mesh(new T.PlaneGeometry(w,h),
        new T.MeshBasicMaterial({map,alphaTest:.38}))
      const [u,v]=world(x,z)
      mesh.position.set(u,base+y,v)
      mesh.rotation.y=yaw
      group.add(mesh)
    }
    script('滿圓德萬',0,3.915,-21.338,2.42,.5,'#e3b55c')
    for(const side of sides)script('禪',side*7.65,.85,-4.83,.225,.225,'#47453f')
    parent.add(group)
    const release=()=>{
      parent.removeEventListener('removed',release)
      group.removeFromParent()
      for(const m of group.children){
        m.material.map.dispose()
        m.material.dispose()
        m.geometry.dispose()
      }
    }
    parent.addEventListener('removed',release)
  }
  let base,ground
  const inside=(x,z)=>Math.abs(x)<=20&&z<=0&&z>=-27.3
  return {id,name,plans,door,entryId,approach:8,pitch:-.1,
    wall(){},splitContact(){return true},
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      return hits.some(p=>p.lo<1.8&&p.lo+p.h>.22&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
    },
    walkAt(X,Z){
      if(base==null)return
      const [x,z]=local(X,Z)
      if(inside(x,z))return base+(Math.abs(x)<11.95&&z>= -12.375&&z<=-.025?.014:0)
      if(z>0&&z<4&&Math.abs(x)<2)return base+(ground(X,Z)-base)*z/4
    },
    mapAt(X,Z,height){
      if(base==null||Math.abs(height+ground(dx,dz)-base)>1.6)return
      const [x,z]=local(X,Z)
      if(!inside(x,z))return
      const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {id:plan.id,name,plans,room:room?.name||name,x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,k){
      ground=k.ground
      const origin=k.offset
      base=ground(dx,dz)+.035
      if(k.T&&k.parent){
        inscriptions(k)
        const v=[]
        for(let j=0;j<=4;j++)for(const x of [-2,2]){
          const [a,b]=world(x,j)
          v.push(a,base+(ground(a,b)-base)*j/4,b)
        }
        const geom=new k.T.BufferGeometry()
        geom.setAttribute('position',new k.T.Float32BufferAttribute(v,3))
        const index=[]
        for(let n=0;n<8;n+=2)index.push(n,n+2,n+1,n+1,n+2,n+3)
        geom.setIndex(index)
        geom.computeVertexNormals()
        k.parent.add(new k.T.Mesh(geom,new k.T.MeshStandardMaterial({color:pale})))
      }
      if(!k.store)return
      for(const p of hits){
        const [X,Z]=world(p.x,p.z),y=base+origin.y+p.lo
        k.store.add(k.solid(origin.x+X,origin.z+Z,p.w/2,p.d/2,yaw,
          y,y+p.h,'smooth',{noGrip:true,stair:false}))
      }
      for(const {x,z,y=0,w} of seats){
        const [a,b]=world(x,z)
        const matrix=new k.T.Matrix4().makeRotationY(yaw)
          .scale(new k.T.Vector3(w/2.78,.53/.52,1)).setPosition(a,y+base,b)
        const offset=origin
        addBench(k.parent,matrix,offset,{get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||Math.abs(pos.y-offset.y-base-y)>.25)return false
          const [u,v]=local(pos.x-offset.x,pos.z-offset.z)
          return Math.abs(u-x)<=w/2&&v-z>.55&&v-z<1.42
        }})
      }
    },
    roof(b,cap,{box,quad}){
      const y=base??b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,y+p.lo+p.h/2,z,p.w,p.h,p.d,yaw,p.color)
      }
      for(const r of roofs){
        const pt=(u,v,dy=0)=>{
          const [x,h,z]=surface(r,u,v),[a,b]=world(x,z)
          return [a,y+h+dy,b]
        }
        for(let i=-18;i<18;i++){
          const a=i/18,b=(i+1)/18
          for(let j=-5;j<5;j++){
            const c=j/5,d=(j+1)/5
            quad(pt(a,c),pt(a,d),pt(b,d),pt(b,c),i%2?tile:line)
            quad(pt(b,c,-.14),pt(b,d,-.14),pt(a,d,-.14),pt(a,c,-.14),timber)
          }
          for(const side of sides){
            const u=a*side,v=b*side
            quad(pt(u,side,-.14),pt(v,side,-.14),pt(v,side),pt(u,side),shadow)
          }
        }
        for(const side of sides)for(let j=-5;j<5;j++){
          const a=side*(j+1)/5,b=side*j/5
          const down=v=>pt(side,v,-.52-r[5]*(1-Math.abs(v))**1.4)
          quad(down(a),down(b),pt(side,b),pt(side,a),brick)
        }
      }
      return {clipped:true,contactBounds:{underside:y+3.65,top:y+9.24},
        height(X,Z){
          const [x,z]=local(X,Z)
          let top
          for(const r of roofs){
            const [a,b,l,d,,,turn]=r,u=(turn?z-b:x-a)/l,v=(turn?a-x:z-b)/d
            if(Math.abs(u)>1||Math.abs(v)>1)continue
            top=Math.max(top??-Infinity,y+surface(r,u,v)[1]+(Math.abs(v*d)<.17?.23:0))
          }
          return top
        }}
    },
    drawElevation(b,{i}){
      if(i===0&&!b.doors.some(d=>d.id===entryId))b.doors.push({...door,y:base??b.base})
      return true
    }}
}

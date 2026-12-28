// map-ref: q4796833-agwa-welcome
// Perth Cultural Centre, reviewed 2026-12-28. OpenFreeMap 20261220_080001_pt,
// 14/13464/9727. Main Gallery Building at (-.1,3.5) in the ring below.
// https://artgallery.wa.gov.au/wp-content/uploads/2026/03/WEB__March-2026_AGWA_Map_A3.pdf
// March 2026 p2 ground axonometric: plaza, common foyer, information/cloak.
// https://artgallery.wa.gov.au/wp-content/uploads/2024/12/AGWA_Visual-Story.pdf
// pp4-6 plaza approaches, buff masonry, paired automatic glass doors;
// pp8-11 desk to visitor left, recessed counter, triangular coffers.
// Measured from tile: NW edge and bearing. Recess, grade, room extent,
// fixtures, bench and lighting estimated. Foyer only: no access claims for
// store/cafe entry (p7), toilets, galleries, stairs, lift or roof terrace.
import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'

const id='Q4796833',name='Art Gallery of Western Australia'
const ties=[[-32.5,-19.3],[-13.8,-31],[5.5,-20.3],[17.1,-27.9],[31.3,4.5],
  [31.8,30.3],[-2.1,36.9],[-31,17.7],[-40.6,-3.1]]
const buff='#c9aa81',cream='#eee5ce',slate='#36383b',oak='#a57857',white='#f5f1e8'
const sides=[-1,1],half=5.4,back=-15,edge=1.6,end=10,clear=1.25
export function apply(data,frame,key,i,j){
  if(i!==13464||j!==9727)return
  const [cx,cz]=frame.position(-31.950588,115.860943)
  const near=([x,z],[a,b])=>Math.hypot(x-cx-a,z-cz-b)<1.2
  let owner
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(!ring||!ties.every(t=>ring.some(p=>near(p,t))))continue
    if(owner||h.rim.length!==1||h.lift||h.campusArt||h.authored||h.protected||
      h.detailTier===1||h.part||h.tiered||h.model||h.profile||h.residence)return
    owner=h
  }
  if(!owner)return
  const ring=owner.rim[0],next=i=>(i+1)%ring.length
  const front=ring.findIndex((p,i)=>near(p,ties[0])&&near(ring[next(i)],ties[1]))
  if(front<0)return
  const [a,b]=ring[front],[u,v]=ring[next(front)],length=Math.hypot(a-u,b-v)
  const c=(a-u)/length,s=(v-b)/length,yaw=Math.atan2(s,c)
  // Both map renderers draw street windows at z=-1. The canopy lip is +1.6.
  const ox=(a+u)/2-s*edge,oz=(b+v)/2-c*edge
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const rim=ring.map(p=>local(...p)),[dx,dz]=world(0,-1)
  const door={x:dx,z:dz,normal:yaw,length:2*clear,width:2*clear,primary:true,glazedEntry:true}
  const room={id:'welcome',name:'Foyer',kind:'hall',x:-half,z:back,w:2*half,d:-1-back}
  const inside=(x,z)=>Math.abs(x)<=half&&z>=back&&z< -1
  const paved=(x,z)=>Math.abs(x)<=half&&z>=-1&&z<=end
  const plan={building:id,id:'G',floorLabel:'G',revision:1,y:0,estimated:true,partial:true,
    source:'https://artgallery.wa.gov.au/wp-content/uploads/2026/03/WEB__March-2026_AGWA_Map_A3.pdf#page=2',
    rooms:[room],doors:[[0,-1,2*clear,0]],windows:[],footprints:[],furniture:[],
    features:[{id:id+'-plaza',name:'Perth Cultural Centre',kind:'exit',x:0,z:-1,
      outdoors:true,publicEntry:true,to:[]},
      {id:id+'-info',name:'Information Desk',kind:'service',x:-3.15,z:-8,to:[]}]}
  const plans=[plan],parts=[],blocks=[],obstacles=[],lamps=[]
  function box(x,z,y,w,h,d,color,solid=false){
    if(color)parts.push({x,z,y,w,h,d,color})
    if(!solid)return
    blocks.push({x,z,y,w,h,d})
    if(y+h/2<=0||y-h/2>2)return
    obstacles.push([x,y-h/2,z,w,h,d])
    plan.footprints.push({kind:h>2?'partition':'furniture',points:
      [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  // Same room drives floor support, ceiling, walls and the indoor marker.
  const mid=back+room.d/2
  box(0,mid,-.15,room.w,.3,room.d,null,true)
  box(0,back-.1,2.4,room.w,4.8,.2,buff,true)
  box(0,(back+edge)/2,4.94,room.w,.28,edge-back,cream,true)
  for(const k of sides){
    box(k*(half+.1),(back+edge)/2,2.4,.2,4.8,edge-back,cream,true)
    box(k*(half+length/2)/2,edge-.19,2.4,length/2-half,4.8,.38,buff,true)
    box(k*4.6,-1,2.4,1.6,4.8,.34,buff,true)
    box(k*2.525,-1.11,1.38,2.55,2.76,.04,'glass',true)
    plan.windows.push({x:k*2.525,z:-1,width:2.55})
    for(const x of [1.29,3.76])box(k*x,-1.11,1.38,.08,2.76,.09,slate)
    box(k*1.28,-1,4.02,.07,1.56,.1,slate)
    box(k*2.52,-1.06,.9,2.45,.06,.045,slate)
  }
  box(0,-1,3,7.6,.48,.22,white,true)
  box(0,-1,4.02,7.6,1.56,.025,'glass')
  // Recessed black service opening and joined low counter on the left.
  box(-5.26,-8.55,2.4,.25,4.8,8.7,white,true)
  box(-5.12,-8.4,1.53,.045,1.82,2.55,slate)
  box(-4.4,-8,.47,1.36,.94,6.6,'#b9ada2',true)
  box(-4.4,-8,.985,1.42,.09,6.68,oak)
  plan.furniture.push([-4.4,-8,1.36,6.6])
  // Rest position inferred along the opposite wall, off the arrival line.
  const seat=[4.46,-7.9]
  box(...seat,.46,.57,.12,2.78,oak)
  for(const k of sides)box(seat[0],seat[1]+k,.2,.49,.4,.18,slate)
  box(...seat,.26,.57,.52,2.78,null,true)
  plan.furniture.push([...seat,.57,2.78])
  for(let row=0;row<5;row++)for(const x of [-3.6,0,3.6]){
    const z=-.08-row*3.22
    lamps.push([x,4.39,z])
    box(x,z,4.74,3.6,.12,.15,buff)
  }
  const leaves=sides.map(k=>({k,x:k*clear/2,z:-.94,w:clear,d:.065}))
  const contacts=[...blocks.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2),...leaves]
  const mask=data.mask
  if(mask){
    const previous=mask.paving
    mask.paving=(x,z)=>{
      if(previous?.(x,z))return true
      if(Math.abs(x-ox)>18||Math.abs(z-oz)>18)return false
      const [a,b]=local(x,z)
      return inside(a,b)||paved(a,b)
    }
  }
  let floor,ground,origin,slide=0
  function tickEntry(px,pz){
    const [x,z]=local(px,pz)
    const t=Math.max(0,Math.min(1,(4.35-Math.hypot(x,z+1))/2.2))
    if(slide===t)return
    slide=t
    for(const p of leaves){
      p.x=p.k*(clear/2+(clear+.11)*slide)
      if(p.group)p.group.position.x=p.x
      if(p.hit){
        const [a,b]=world(p.x,p.z)
        p.hit.x=origin.x+a;p.hit.z=origin.z+b
      }
    }
  }
  // Sample the existing ten-metre ground triangles at their break lines.
  function datum(base){
    let y=base
    const sample=(x,z)=>{y=Math.max(y,ground(x,z))}
    const corners=[[-half,back],[half,back],[half,-1],[-half,-1]].map(p=>world(...p))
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
  const rows=22,cols=12,grid=[]
  function grade(x,z){
    const u=(x+half)*cols/room.w,v=(z+1)*rows/(end+1)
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
      if(Math.abs(x)>95||Math.abs(z)>95)return false
      for(const p of contacts)if(Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)return true
      if(inside(x,z)||paved(x,z))return false
      let hit=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
      }
      return hit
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
      return {name,plans,id:'G',room:room.name,x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,k){
      origin=k.offset;ground=k.ground;floor=datum(b.base??ground(dx,dz))
      for(let j=0;j<=rows;j++){
        const z=-1+j*(end+1)/rows
        grid[j]=Array.from({length:cols+1},(_,i)=>{
          const x=-half+i*room.w/cols,t=j/rows,h=ground(...world(x,z))+.035
          return j?Math.max(h,floor+(h-floor)*t):floor
        })
      }
      if(!k.store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=origin.y+floor+p.y
        k.store.add(k.solid(origin.x+x,origin.z+z,p.w/2,p.d/2,yaw,y-p.h/2,y+p.h/2,p.y<=0||p.y>4.8?'roof':'wall'))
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
      slab(0,edge-.19,4.8+header/2,length,header,.38,buff)
      for(let j=-2;j<=2;j++){
        const x=j*length/4
        slab(x,edge+.045,4.8+header/2,.18,header,.12,'#997e60')
        if(Math.abs(j)===1)slab(x,edge,2.4,.24,4.8,.33,'#968167')
      }
      for(let j=1;j<header/.34;j++)slab(0,edge+.006,4.8+j*.34,length,.012,.018,'#b49874')
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=yaw;parent.add(root)
      const glass=new T.MeshStandardMaterial({color:0xabc8cf,transparent:true,
        opacity:.17,depthWrite:false,roughness:.15,side:T.DoubleSide})
      const frameMat=new T.MeshStandardMaterial({color:0x484e50,metalness:.32})
      const panel=new T.PlaneGeometry(),bar=new T.BoxGeometry()
      function mesh(host,geo,mat,x,h,z,w=1,r=1,d=1){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,h,z);m.scale.set(w,r,d);host.add(m)
        return m
      }
      for(const p of parts){
        if(p.color==='glass')mesh(root,panel,glass,p.x,p.y,p.z,p.w,p.h)
        else slab(p.x,p.z,p.y,p.w,p.h,p.d,p.color)
      }
      for(const p of leaves){
        const group=p.group=new T.Group()
        root.add(group);group.position.set(p.x,0,p.z)
        mesh(group,panel,glass,0,1.37,0,p.w-.06,2.64)
        for(const k of sides){
          mesh(group,bar,frameMat,k*(p.w/2-.015),1.37,0,.03,2.64,.06)
          mesh(group,bar,frameMat,0,1.37+k*1.345,0,p.w,.05,.06)
        }
        mesh(group,bar,frameMat,0,.9,0,p.w,.045,.07)
      }
      // Polished pale floor with fine aggregate and joints.
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=128
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#e3d8c5';ctx.fillRect(0,0,128,128)
      for(let j=0;j<490;j++){
        ctx.fillStyle=j%2?'#c4b49b':'#f0eadd'
        ctx.fillRect(j*37%128,(j*j+17*j)%131,1,1)
      }
      ctx.strokeStyle='#c6b8a5';ctx.strokeRect(0,0,128,128)
      const tile=new T.CanvasTexture(canvas)
      tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(9,12);tile.colorSpace=T.SRGBColorSpace
      const polish=new T.MeshStandardMaterial({map:tile,roughness:.34})
      mesh(root,panel,polish,0,0,mid,room.w,room.d).rotation.x=-Math.PI/2
      if(grid.length){
        const vertex=(i,j)=>{
          const [x,z]=world(-half+i*room.w/cols,-1+j*(end+1)/rows)
          return [x,grid[j][i],z]
        }
        for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
          const a=vertex(i,j),b=vertex(i,j+1),c=vertex(i+1,j+1),d=vertex(i+1,j)
          const color=i===5||i===6?'#938e87':(i+j)%2?'#c0ada0':'#c9b5a7'
          tri(a,b,c,color);tri(a,c,d,color)
        }
      }
      if(signs){
        const label=(name,x,z,h,length,size,turn)=>{
          const [a,c]=world(x,z)
          signs.push({name,engraved:true,theme:{tint:'#262729'},plaque:y+h,letterHeight:size,projection:.012,
            front:{a,c,nx:Math.sin(yaw+turn),nz:Math.cos(yaw+turn),l:length}})
        }
        label(name,0,-.88,3,6.5,.23,0)
        label('AGWA',-5.125,-6.1,3.06,2.35,.47,Math.PI/2)
      }
      const lamp=new T.MeshStandardMaterial({color:0xfff3d9,emissive:0xffdfaa,emissiveIntensity:1.5})
      const drum=new T.CylinderGeometry(.16,.16,.36,12)
      lamps.forEach(([x,h,z],j)=>{
        const turn=(j%2?1:-1)*Math.atan2(3.22,3.6)
        slab(x,z,4.65,Math.hypot(3.6,3.22),.26,.16,cream,turn)
        slab(x-1.8,z,4.65,.15,.26,3.22,cream)
        mesh(root,drum,frameMat,x,h+.18,z)
        const bulb=mesh(root,drum,lamp,x,h-.016,z,.85,.08,.85)
        bulb.userData={componentId:id+'-light-'+j,lightSource:true}
        if(j===4||j===10){
          const light=new T.PointLight(0xffebcf,26,9,2)
          light.position.set(x,h-.18,z);root.add(light)
        }
      })
      if(origin){
        const [x,z]=world(...seat)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI/2).setPosition(x,y,z),origin)
      }
      root.addEventListener('removed',()=>{
        for(const p of leaves)if(p.group?.parent===root)p.group=null
        for(const resource of [glass,frameMat,panel,bar,tile,polish,lamp,drum])resource.dispose()
      })
      return true
    }}
  Object.assign(owner,handmade,{name,anchor:door,campusArt:art,shape:'flat',pitched:false,
    height:Math.max(12.5,owner.height||0),unknown:false,colour:buff,tile:'#9b9186'})
}

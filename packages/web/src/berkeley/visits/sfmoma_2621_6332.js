// map-ref: sfmoma-howard · SFMOMA 151 Third Street · Roberts Family Gallery only
// SFMOMA Visitor Map EN, Apr 2026 p4, Floor 1. Howard at top, Third to right.
// https://d1hhug17qm51in.cloudfront.net/www-media/2026/04/22163254/VisitorMap_EN_web.pdf#page=4
// Diagram anchors in PDF points (bottom left origin): corner 54.95,476.08,
// arrows y464.24/416.48, Roman Steps y405.08. Approx .41 m per point.
// https://www.sfmoma.org/visit/getting-here/ · Matthew Millman
// https://www.sfmoma.org/visit/free-to-see/
// https://www.metalocus.es/sites/default/files/07_SFMOMA_Snohetta_final%20Howard%20entrance.jpg
// https://d1hhug17qm51in.cloudfront.net/www-media/2018/08/03011537/HowardStreetLandscape_HK_1_w-1024x576.jpg
// OpenFreeMap 20261220_080001_pt 14/2621/6332. Seven-point visible wing,
// not hidden nine-point relation, garage, hotel or Botta rotunda.
// Footprint fit only. Glass bays, paired sliding motion, light positions,
// finishes, stage heights and chair pitch estimated. No seasonal installation,
// public connection through the core, F2 route or exterior stairs claimed.
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {roomContains} from '../../maps/submaps/access.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'

const id='sfmoma',name='SFMOMA',gallery='Roberts Family Gallery'
const marks=[[22.26,-73.96],[53.41,-47.06],[61.91,-38.09],[72.29,-26.77],
  [97.3,3.91],[78.9,23.26],[2.44,-54.14]]
const white='#edece6',metal='#494e51',oak='#ce985e',stone='#595854'
const L=-11.45,R=10.35,end=-35.95,foot=-29.1,H=8.6,aisle=13.1,approach=5.2,outer=R+approach+.7
const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6332)return
  const [cx,cz]=frame.position(37.7857,-122.401)
  const close=([x,z],[X,Z])=>Math.hypot(x-cx-X,z-cz-Z)<.72
  let host,edge,side
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(!ring?.length)continue
    houses.add(h)
    const a=ring.findIndex(p=>close(p,marks[0]))
    if(a<0||ring.length!==7||!marks.every((m,n)=>close(ring[(a+n)%7],m)))continue
    if(host||h.rim.length!==1||h.authored||h.protected||h.detailTier===1||h.profile||
       h.model||h.campusArt||h.part||h.tiered||h.lift||h.residence)return
    host=h;edge=(a+4)%7;side=(a+3)%7
  }
  if(!host)return
  const r=host.rim[0],[a,b]=r[edge],[u,v]=r[(edge+1)%7]
  const half=Math.hypot(a-u,b-v)/2,c=(a-u)/(2*half),s=(v-b)/(2*half)
  const yaw=Math.atan2(s,c),ox=(a+u)/2,oz=(b+v)/2
  const at=(x,z)=>[ox+x*c+z*s,oz-x*s+z*c]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const shape={x:-60,z:-130,w:110,d:160,visitRings:[r.map(p=>local(...p))]}
  // Check the full slab union, not just the two launch points. A restored
  // outline enclosing a slab has no crossing edge, so test its center too.
  const slabs=[[L,R,end,0],[R,outer,foot,0],[R,aisle,0,7]]
  // Howard sidewalk node at local (15.0,2.4), OFM 20261227.
  // Never displace another footprint or invalidate the original shopfront.
  let turn=3
  function crosses([x,z],[u,v],[l,r,a,b]){
    let lo=0,hi=1
    for(const [p,d,min,max] of [[x,u-x,l,r],[z,v-z,a,b]]){
      if(!d){if(p<min||p>max)return false;continue}
      const t=(min-p)/d,q=(max-p)/d
      lo=Math.max(lo,Math.min(t,q));hi=Math.min(hi,Math.max(t,q))
      if(hi<lo)return false
    }
    return true
  }
  for(const h of houses)if(h!==host&&!(h.lift>2.5)&&h.rim?.length){
    const rings=h.rim.map(loop=>loop.map(p=>local(...p)))
    const shape2={x:-200,z:-200,w:400,d:400,visitRings:rings}
    if(turn){
      const patch=[aisle,outer,0,turn]
      if(roomContains(shape2,(aisle+outer)/2,turn/2)||
          rings.some(loop=>loop.some((p,i)=>crosses(p,loop[(i+1)%loop.length],patch))))turn=0
    }
    for(const bounds of slabs){
      const [l,r,a,b]=bounds
      if(roomContains(shape2,(l+r)/2,(a+b)/2))return
      for(const ring of rings)if(ring.some((p,i)=>crosses(p,ring[(i+1)%ring.length],bounds)))return
    }
  }
  const [Xside,Zside]=local(...r[side])
  const facade=z=>half+(Xside-half)*z/Zside
  const gates=[-4.85,-24.45].map((z,n)=>{
    const [x,Z]=at(R,z)
    return {z,t:0,door:{id:id+'-howard-'+n,x,z:Z,normal:yaw+Math.PI/2,length:2.3,
      primary:!n,thresholdDepth:outer-R,side:'Howard Street'}}
  })
  const door=gates[0].door
  const inside=(x,z)=>x>=L&&x<=R&&z>=end&&z<=0
  const outside=(x,z)=>x>=R&&x<=(z<=turn?outer:aisle)&&z>=foot&&z<=7
  const mask=data.mask.paving
  data.mask.paving=(X,Z)=>{
    const [x,z]=local(X,Z)
    return inside(x,z)||outside(x,z)||!!mask?.(X,Z)
  }
  const plan={building:id,id:'F1',floorLabel:'F1',revision:2,partial:true,estimated:true,y:0,
    source:'https://d1hhug17qm51in.cloudfront.net/www-media/2026/04/22163254/VisitorMap_EN_web.pdf#page=4',
    rooms:[{id:'roberts',name:gallery,kind:'room',x:L,z:end,w:R-L,d:-end,
      visitRings:[rect(L,end,R-L,-end)],labelAt:[-.55,-14.6]}],
    doors:gates.map(g=>[R,g.z,0,2.3]),windows:[],footprints:[],furniture:[],
    features:[...gates.map(g=>({id:g.door.id,kind:'exit',name:'Howard Street',x:R,z:g.z,
      publicEntry:true,outdoors:true,to:[]})),
      {id:'roman-base',kind:'activity',name:'Roman Steps',x:-1,z:foot+1.45,to:[]}]}
  const blocks=[],obs=[],boxes=[],panes=[],lamps=[],benches=[]
  function solid(x,z,w,d,h,kind='partition'){
    blocks.push({x,z,w,d,h})
    obs.push([x,0,z,w,h,d])
    plan.footprints.push({kind,points:rect(x-w/2,z-d/2,w,d)})
  }
  const box=(x,y,z,w,h,d,tint)=>boxes.push([x,y,z,w,h,d,tint])
  const mid=(L+R)/2
  // Corner glazing and two breaks in the long return. Tracks offset
  // to the plaza side so moving panels slide past the fixed panes.
  function screen(lo,hi,long,n){
    const step=(hi-lo)/n
    const section=(center,y,length,h,t,tint)=>{
      const args=long?[R,y,center,t,h,length]:[center,y,0,length,h,t]
      if(tint)box(...args,tint)
      else panes.push(args)
    }
    for(let k=0;k<n;k++){
      const x=lo+step*(k+.5)
      for(const [y,h] of [[1.52,2.84],[5.76,5.48]])section(x,y,step-.072,h,.028)
    }
    for(let k=0;k<=n;k++)section(lo+step*k,H/2,.072,H,.125,metal)
    for(const [y,h] of [[.05,.1],[2.98,.08],[H-.05,.1]])section((lo+hi)/2,y,hi-lo,h,.11,metal)
    if(long)solid(R,(lo+hi)/2,.125,hi-lo,H)
    else solid(mid,0,R-L,.125,H)
  }
  screen(L,R,false,10)
  screen(foot,gates[1].z-1.19,true,2)
  screen(gates[1].z+1.19,gates[0].z-1.19,true,8)
  screen(gates[0].z+1.19,-.065,true,2)
  for(const {z} of gates){
    box(R,2.98,z,.18,.08,2.38,metal)
    panes.push([R,5.76,z,.028,5.48,2.308])
    box(R,H-.05,z,.14,.1,2.38,metal)
  }
  for(const [x,z,w,d] of [[L,end/2,.2,-end],[mid,end,R-L,.2],[R,(end+foot)/2,.2,foot-end]]){
    box(x,H/2,z,w,H,d,white);solid(x,z,w,d,H)
  }
  // Seat faces and side aisle share a 3:1 rise, fixed plan depth.
  // Only the lower tier is a seat action. No implied destination above.
  const gap=-5.3,run=(foot-end)/8
  for(let n=0;n<8;n++){
    const top=(n+1)*.46,z=foot-run*(n+.5)
    solid((gap+R)/2,z,R-gap,run,top,'furniture')
    box((gap+R)/2,top/2,z,R-gap,top,run,n%2?oak:'#dbab76')
    for(let k=1;k<9;k++)box(gap+(R-gap)*k/9,top-.23,z+run/2+.002,.008,.45,.004,'#815738')
    for(let k=0;k<3;k++){
      const y=.46*(n+(k+1)/3),Z=foot-run*(n+(k+.5)/3)
      box((L+gap)/2,y/2,Z,gap-L,y,run/3,stone)
      box((L+gap)/2,y-.02,Z+run/6+.004,gap-L,.027,.008,'#cec7b5')
    }
  }
  // Rear boundary of the studied return at the foot of the exterior rise.
  box((R+facade(foot))/2,H/2,foot,facade(foot)-R,H,.16,white)
  blocks.push({x:(R+facade(foot))/2,z:foot,w:facade(foot)-R,d:.16,h:H})
  for(let i=0;i<5;i++)benches.push([gap+1.6+i*2.98,foot-.13])
  const stair=(x,z)=>x>=L&&x<gap&&z<foot&&z>=end
  const rise=z=>Math.min(24,Math.max(1,Math.ceil((foot-z)*3/run)))*.46/3
  const railX=-8.4
  // The rail climbs .46 per three treads. Use the sloping handrail's
  // vertical envelope over each tread and a separate post from its tread.
  const rail=[],railY=z=>.96+(foot-z)*.46/run
  for(let n=0;n<24;n++){
    const front=foot-n*run/3,back=front-run/3
    rail.push([(front+back)/2,run/3,.069,railY(front)-.04,railY(back)+.04])
    // Riser ink only, never an obstacle or fictitious F2 link.
    plan.footprints.push({kind:'furniture',points:rect(L+.12,front-.045,gap-L-.14,.045)})
  }
  plan.footprints.push({kind:'partition',points:rect(railX-.0345,end,.069,foot-end)})
  for(let j=0;j<8;j++){
    const z=foot-(j+.83)*run,lo=rise(z),hi=railY(z)-.04
    rail.push([z,.055,.055,lo,hi])
    box(railX,(lo+hi)/2,z,.055,hi-lo,.055,'#ad8453')
  }
  for(const [z,d,w,lo,hi] of rail)obs.push([railX,lo,z,w,hi-lo,d])
  for(let x=-10;x<10;x+=3.2)for(const z of [-5,-15,-25,-32]){
    box(x,H-.055,z,.125,.11,5.52,metal)
    lamps.push([x,H-.119,z])
  }
  const leaves=gates.flatMap(g=>[-1,1].map(side=>({g,side,z:g.z+side*.575})))
  let floor,origin,ground,parentFor,last=0,edgeY,strip
  // Both gate centerlines are explicit grid lines. Keep the sheltered
  // apron flat. Grade beyond it to the actual approach and outside edge.
  const columns=[aisle,R+approach,outer]
  const rows=[foot]
  for(const target of [gates[1].z,gates[0].z,0]){
    const start=rows.at(-1),n=Math.ceil(target-start)
    for(let j=1;j<=n;j++)rows.push(j===n?target:start+(target-start)*j/n)
  }
  for(let z=1;z<=turn;z++)rows.push(z)
  function sampleStrip(f,sample){
    return rows.map(z=>columns.map((x,i)=>{
      if(!sample)return f
      if(!i)return grade(z,f,edgeY)
      const y=sample(...at(x,z))
      return Number.isFinite(y)?y+.018:f
    }))
  }
  function surface(x,z,grid){
    const i=x<=columns[1]?0:1
    const row=rows.findIndex(t=>z<=t)
    const j=row<0?rows.length-2:Math.max(0,row-1)
    const clamp=t=>Math.min(1,Math.max(0,t))
    const u=clamp((x-columns[i])/(columns[i+1]-columns[i]))
    const v=clamp((z-rows[j])/(rows[j+1]-rows[j]))
    const a=grid[j][i],b=grid[j+1][i],c=grid[j+1][i+1],d=grid[j][i+1]
    // district.quad uses ABC, ACD.
    return v>=u?a+(b-a)*v+(c-b)*u:a+(d-a)*u+(c-d)*v
  }
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.12,(now-last)/1000)
    if(dt<.002)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    for(const g of gates){
      const open=Math.abs(x-R)<3.5&&Math.abs(z-g.z)<3.2&&Math.abs(p.y-origin.y-floor)<2.6
      g.t=Math.max(0,Math.min(1,g.t+dt*(open?2.8:-1.24)))
    }
    for(const q of leaves){
      q.z=q.g.z+q.side*(.575+1.16*q.g.t)
      if(q.group)q.group.position.z=q.z
      if(q.hit){
        const [X,Z]=at(R+.158,q.z)
        q.hit.x=origin.x+X;q.hit.z=origin.z+Z
      }
    }
  }
  const evidence=open=>obs.concat(leaves.map(q=>[R+.158,0,open?q.g.z+q.side*1.735:q.z,.068,2.93,1.15]))
  const grade=(z,f,e)=>f+(e-f)*Math.min(1,Math.max(0,z/7))
  const models=[plan]
  const art={id,entryId:door.id,door,approach,pitch:-.09,streetEdges:new Set([edge,side]),
    components:[{id:id+'-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:id+'-strip-'+n,glass:false,lightSource:true,light:{kind:'lamp',position,
        floorId:'F1',color:'#fff2d9',control:'always',groupId:id}}))],
    tickEntry:update,
    splitContact(n,emit){
      if(n===edge){
        emit(...at(-half,0),...at(L,0))
        return true
      }
      if(n===side){
        const [X,Z]=local(...r[side])
        emit(...r[side],...at(half+(X-half)*foot/Z,foot))
        return true
      }
      return false
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(x< -25||x>30||z< -120||z>8)return false
      update()
      if(blocks.some(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2))return true
      if(leaves.some(q=>Math.abs(x-R-.158)<.034&&Math.abs(z-q.z)<.575))return true
      if(Math.abs(x-railX)<.0345&&z>=end&&z<=foot){
        const y=origin&&G.player?.pos?G.player.pos.y-origin.y-floor:rise(z)
        if(rail.some(([Z,d,w,lo,hi])=>Math.abs(x-railX)<w/2&&Math.abs(z-Z)<=d/2&&y<hi&&y+1.65>lo))return true
      }
      if(x>outer&&z>=foot&&z<=0)return false
      return !inside(x,z)&&!outside(x,z)&&roomContains(shape,x,z)
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(!inside(x,z)&&!outside(x,z))return
      update()
      if(stair(x,z))return floor+rise(z)
      if(inside(x,z)&&z<foot)return
      if(x>aisle)return surface(x,z,strip)
      return grade(z,floor,edgeY)
    },
    mapAt(X,Z,y){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(!inside(x,z))return
      const h=y+ground(door.x,door.z)-floor
      if(h<-.42||h>5.5)return
      update()
      return {building:id,name,plans:models,id:'F1',room:gallery,x,z,planAngle:-yaw,
        outline:true,obstacles:evidence(false),reviewObstacles:()=>evidence(true)}
    },
    roof(){return false},
    wall(){},
    interior(b,k){
      ground=k.ground;origin=k.offset;parentFor=k.parent
      const h=ground(...at(11.72,7))
      edgeY=Number.isFinite(h)?h+.018:b.base+.04
      floor=edgeY+.052
      strip=sampleStrip(floor,ground)
      const o=origin,f=floor,e=edgeY,grid=strip
      if(!k.store||!o)return
      function add(x,z,w,d,y,t,kind='smooth',extra={}){
        const [X,Z]=at(x,z)
        return k.store.add(k.solid(o.x+X,o.z+Z,w/2,d/2,yaw,o.y+f+y,o.y+f+t,kind,{noGrip:true,...extra}))
      }
      add(mid,end/2,R-L,-end,-.24,0,'floor')
      add((R+aisle)/2,foot/2,aisle-R,-foot,-.24,0,'floor')
      add((R+aisle)/2,3.5,aisle-R,7,e-f-.24,0,'floor',{
        sampleTop:(X,Z)=>o.y+grade(local(X-o.x,Z-o.z)[1],f,e)})
      const heights=grid.flat()
      add((aisle+outer)/2,(foot+turn)/2,outer-aisle,turn-foot,Math.min(...heights)-f-.24,Math.max(...heights)-f,'floor',{
        sampleTop:(X,Z)=>o.y+surface(...local(X-o.x,Z-o.z),grid),noGrip:true})
      for(const [z,d,w,lo,hi] of rail)add(railX,z,w,d,lo,hi,'smooth',{crossbar:true})
      add((L+aisle)/2,foot/2,aisle-L,-foot,H,H+.24)
      add(mid,(foot+end)/2,R-L,foot-end,H,H+.24)
      for(const b of blocks)add(b.x,b.z,b.w,b.d,0,b.h)
      for(const g of gates)add(R,g.z,.18,2.38,2.94,H)
      for(let n=0;n<24;n++)add((L+gap)/2,foot-(n+.5)*run/3,gap-L,run/3,0,(n+1)*.46/3,'floor',{stair:true})
      for(const q of leaves)q.hit=add(R+.158,q.z,.068,1.15,0,2.93,'smooth',{sweepRadius:1.85})
    },
    drawElevation(b,k){
      if(k.i!==edge&&k.i!==side)return false
      const active=k.parent===parentFor&&floor!=null
      const base=active?floor:b.base+.07
      const shell=(p,q,lo,hi)=>k.quad([p[0],lo,p[1]],[p[0],hi,p[1]],[q[0],hi,q[1]],[q[0],lo,q[1]],white)
      shell(r[k.i],r[(k.i+1)%7],base+H,k.top)
      shell(r[k.i],r[(k.i+1)%7],Math.min(b.base,base)-3,base-.24)
      if(k.i===side){
        const [X,Z]=local(...r[side])
        shell(r[side],at(half+(X-half)*foot/Z,foot),base-.24,base+H)
        return true
      }
      shell(at(-half,0),at(L,0),base-.24,base+H)
      for(const g of gates)b.doors.push({...g.door,y:base})
      const {T,parent}=k
      const [sx,sz]=at(-.5,.09)
      k.signs.push({name,theme:{tint:'#c4322c'},plate:true,eave:base+H+2.6,
        front:{nx:s,nz:c,a:sx,c:sz,l:8.3}})
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=yaw;parent.add(root)
      for(const [x,y,z,w,h,d,tint] of boxes){
        const [X,Z]=at(x,z)
        k.box(X,base+y,Z,w,h,d,yaw,tint)
      }
      const cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xbad5dc,transparent:true,opacity:.18,roughness:.09,depthWrite:false})
      const trim=new T.MeshStandardMaterial({color:0x474b4a,metalness:.52})
      const glow=new T.MeshStandardMaterial({color:0xfff4e4,emissive:0xffefd3,emissiveIntensity:1.55})
      const plaster=new T.MeshLambertMaterial({color:white})
      function mesh(group,mat,x,y,z,w,h,d){
        const m=new T.Mesh(cube,mat)
        m.position.set(x,y,z);m.scale.set(w,h,d)
        m.userData.glass=mat===glass;m.userData.lightSource=mat===glow
        group.add(m)
        return m
      }
      // Honed concrete. Align the polished slab and exposed return at both doors.
      const pixels=new Uint8Array(128*128*4)
      for(let i=0;i<128*128;i++){
        const v=i%128===0||i<128?132:174+Math.round(6*Math.cos(i*42.3))
        const offset=4*i
        pixels[offset]=v
        pixels[offset+1]=v-2
        pixels[offset+2]=v-6
        pixels[offset+3]=255
      }
      const tile=new T.DataTexture(pixels,128,128)
      tile.colorSpace=T.SRGBColorSpace;tile.wrapS=tile.wrapT=T.RepeatWrapping
      tile.minFilter=T.LinearMipmapLinearFilter;tile.generateMipmaps=true;tile.needsUpdate=true
      const concrete=new T.MeshStandardMaterial({map:tile,roughness:.56})
      const resources=[tile,cube,glass,trim,glow,plaster,concrete]
      for(const [x,z,w,d] of [[mid,end/2,R-L,-end],[(R+aisle)/2,foot/2,aisle-R,-foot]]){
        const m=mesh(root,concrete,x,-.12,z,w,.24,d)
        const geo=m.geometry=cube.clone(),{position:p,uv}=geo.attributes
        for(let i=0;i<p.count;i++)uv.setXY(i,(x+p.getX(i)*w)/1.25,(z+p.getZ(i)*d)/1.25)
        resources.push(geo)
      }
      // Use the same slab datum, texture scale and diagonal as the
      // adjoining gallery and sampled sidewalk. No second paving overlay.
      const grid=active?strip:sampleStrip(base,null)
      const xyz=[],uvs=[],faces=[]
      function sheet(xs,zs,height){
        const start=xyz.length/3,w=xs.length
        for(let j=0;j<zs.length;j++)for(let i=0;i<w;i++){
          const x=xs[i],z=zs[j]
          xyz.push(x,height(i,j,z)-base,z)
          uvs.push(x/1.25,z/1.25)
          if(i+1<w&&j+1<zs.length){
            const a=start+j*w+i,b=a+w
            faces.push(a,b,b+1,a,b+1,a+1)
          }
        }
      }
      sheet([R,aisle],[0,1,2,3,4,5,6,7],(i,j,z)=>active?grade(z,base,edgeY):base)
      sheet(columns,rows,(i,j)=>grid[j][i])
      const paving=new T.BufferGeometry()
      paving.setIndex(faces)
      paving.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      paving.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
      paving.computeVertexNormals()
      const path=new T.Mesh(paving,concrete)
      path.receiveShadow=true
      root.add(path)
      resources.push(paving)
      mesh(root,plaster,(L+aisle)/2,H+.12,foot/2,aisle-L,.24,-foot)
      mesh(root,plaster,mid,H+.12,(end+foot)/2,R-L,.24,foot-end)
      for(const args of panes)mesh(root,glass,...args)
      // Close the soffit at the oblique outer edge without capping the sidewalk.
      const top=(x,z)=>{const [X,Z]=at(x,z);return [X,base+H,Z]}
      k.quad(top(aisle,foot),top(aisle,0),top(half,0),top(facade(foot),foot),white)
      const handrail=mesh(root,trim,railX,railY((end+foot)/2),(end+foot)/2,.069,.07,Math.hypot(8*run,3.68))
      handrail.rotation.x=Math.atan2(.46,run)
      lamps.forEach(([x,y,z],n)=>{
        mesh(root,glow,x,y,z,.092,.018,5.42).name=id+'-strip-'+n
        if([4,7,17,22].includes(n)){
          const light=new T.PointLight(0xfff2d9,85,15,2)
          light.position.set(x,y-.08,z);root.add(light);resources.push(light)
        }
      })
      for(const q of leaves){
        const g=new T.Group()
        if(active)q.group=g
        g.position.set(R+.158,0,q.z);root.add(g)
        mesh(g,glass,0,1.465,0,.026,2.79,1.07).onBeforeRender=update
        for(const sign of [-1,1]){
          mesh(g,trim,0,1.465,sign*.555,.068,2.93,.04)
          mesh(g,trim,0,1.465+sign*1.43,0,.068,.07,1.07)
        }
      }
      const release=active?bindVisitSlab(ground,parent,[ox,oz,c,s],[[L,R,0,-end],[R,outer,0,-foot]]):null
      const releaseApron=active?bindVisitSlab(ground,parent,[ox,oz,c,s],[[R,aisle,-7,0],...(turn?[[aisle,outer,-turn,0]]:[])]):null
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:mid,z:end/2,w:R-L,t:-end,bottom:-.24,top:H},
        {x:(R+aisle)/2,z:foot/2,w:aisle-R,t:-foot,bottom:-.24,top:H}])
      if(active&&origin)for(const [x,z] of benches){
        const [X,Z]=at(x,z)
        const m=new T.Matrix4().makeRotationY(yaw)
        m.scale(new T.Vector3(2.65/2.78,.46/.52,1));m.setPosition(X,base,Z)
        const o=origin
        addBench(parent,m,o,{get inside(){
          const p=G.player?.pos
          if(!p||!root.parent||Math.abs(p.y-o.y-base)>.7)return false
          const [a,b]=local(p.x-o.x,p.z-o.z)
          return Math.abs(a-x)<1.39&&b>=foot-.19&&b<foot+1.7
        }})
      }
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('removed',retire)
        release?.();releaseApron?.();covers.delete(root)
        for(const q of leaves)if(q.group?.parent===root){q.group=null;q.hit=null}
        for(const m of resources)m.dispose?.()
      })
      return true
    }}
  Object.assign(host,handmade,{name,anchor:door,campusArt:art,pitched:false,shape:'flat',unknown:false,colour:white})
}

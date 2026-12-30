// map-ref: Q18347770 · 573 Hay Street, Perth · ground public foyer.
// OSM 147035269. Retain Captain James Stirling 10711181654 and Hay footway.
// https://perth.wa.gov.au/community/community-services-and-facilities/city-of-perth-library/about-your-library
// https://architectureau.com/articles/cathedral-square/
// https://perthdailyphoto.blogspot.com/2016/03/city-of-perth-library-reflections.html
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q18347770',name='City of Perth Library',sides=[-1,1]
function within(r,x,z){
  let hit=false
  for(let j=r.length-1,i=0;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==13464||j!==9728)return
  const [cx,cz]=frame.position(-31.95517,115.86123)
  const [sx,sz]=frame.position(-31.9550113,115.8612695)
  const cells=[...data.cells.values()]
  const matches=cells.flatMap(c=>c.houses).filter(h=>!h.lift&&h.rim?.[0]&&within(h.rim[0],cx,cz))
  const reject=reason=>{
    if(globalThis.location?.origin==='http://localhost:8801'&&globalThis.document?.getElementById('dev-version'))
      console.warn('[Q18347770] Hay Street registration declined:',reason)
  }
  if(matches.length!==1)return reject('centre hosts '+matches.length)
  const b=matches[0],ring=b.rim[0]
  if(b.campusArt||b.authored||b.protected||b.detailTier===1||b.part||b.tiered||
    b.profile||b.model||b.residence||b.inferred)return reject('owned or non-primary host')
  // A library POI may be stored separately from the first (cafe) tenant.
  const library=value=>typeof value==='string'&&value.trim().toLowerCase()===name.toLowerCase()
  // streets.js stores a building label at a perimeter vertex. Its paths
  // contain the actual outer ring used for this host, even for multipart
  // shapes. Never use that vertex as a POI for a neighbouring footprint.
  const sameOutline=r=>r===ring||(r.length===ring.length&&
    r.every(([x,z],n)=>x===ring[n][0]&&z===ring[n][1]))
  if(!library(b.name)&&!data.names?.some(([label,x,z,,kind,,paths])=>{
    if(!library(label))return false
    if(kind==='building')return paths?.some(sameOutline)
    return (kind==='poi'||kind==='shop')&&within(ring,x,z)&&
      !b.rim.slice(1).some(r=>within(r,x,z))
  }))return reject('missing library identity inside host')
  if(!(b.height>=6))return reject('height '+b.height+' unknown='+!!b.unknown)
  if(ring.length<10||within(ring,sx,sz))return reject('ring or statue containment')
  const radii=ring.map(([x,z])=>Math.hypot(x-cx,z-cz))
  const R=radii.reduce((a,v)=>a+v,0)/radii.length
  if(!(R>=10&&R<=20)||radii.some(r=>Math.abs(r-R)>R*.25))return reject('round footprint')
  const next=n=>(n+1)%ring.length
  // City works notice and detour, 2024–25. Main entrance on Hay Street.
  // https://yoursay.perth.wa.gov.au/stone-cladding-remediation-works-at-the-city-of-perth-library
  // Project the registered perth-james-stirling view south onto the north
  // arc. This is an estimated entry axis, not a surveyed door node.
  const [X,viewZ]=frame.position(-31.9550135,115.8612313)
  if(Math.abs(X-cx)>4||Math.abs(X-sx)<2.85||within(ring,X,viewZ))return reject('approach clearance')
  const crossings=[]
  for(let n=0;n<ring.length;n++){
    const [a,h]=ring[n],[u,v]=ring[next(n)]
    if((a>X)===(u>X))continue
    const depth=h+(X-a)*(v-h)/(u-a)
    if(depth>=cz)continue
    if(depth<=viewZ||depth>cz-8||Math.abs(h-v)>Math.abs(a-u))return reject('north arc slope or depth')
    crossings.push(depth)
  }
  if(crossings.length!==1)return reject('north crossings '+crossings.length)
  const ox=X,oz=crossings[0]+1.6
  // +Z points out to Hay Street, +X west. Keep the complete radius of
  // the statue clear even where the pavement flares along the street.
  const world=(x,z)=>[ox-x,oz-z],yaw=Math.PI
  const edges=new Map()
  for(let n=0;n<ring.length;n++){
    const [a,h]=ring[n],[u,v]=ring[next(n)]
    if(Math.max(h,v)>cz-5||Math.min(a,u)>=X+2.6||Math.max(a,u)<=X-2.6)continue
    if(Math.max(h,v)>oz+.68||Math.abs(a-u)<.05||Math.hypot(a-u,h-v)>7)return reject('arc span '+n)
    // streets.footprint normally emits one segment per rim edge.
    if(b.segments&&b.segments[n]!==1)return reject('subdivided edge '+n)
    edges.set(n,[ox-a,oz-h,ox-u,oz-v])
  }
  const ends=[...edges.values()].flatMap(([x,z,u,v])=>[[x,z],[u,v]]).sort((a,b)=>a[0]-b[0])
  if(!ends.length)return reject('no entry edges')
  const [lo,lz]=ends[0],[hi,hz]=ends[ends.length-1]
  if(lo< -6.4||hi>6.4||lo> -2.6||hi<2.6||lz<=-1||hz<=-1)return reject('returns '+lo+','+hi)
  const half=6.4,back=-10,clear=1.12
  let end=Math.min(5,oz-sz+.85)
  // Clip the paving to the near edge of any surface traffic strip.
  // Each tuple is midpoint + full delta. Neither bend flags nor clipped
  // polyline ends establish a building entrance. No road edits.
  for(const cell of cells)for(const seg of cell.roads){
    const [x,z,ux,uz,w,,,bridge]=seg
    if(bridge||!seg.road?.drivable)continue
    const length=Math.hypot(ux,uz)
    if(!length||Math.abs(x-ox)>1.65+Math.abs(ux)/2+w/2||Math.abs(z-oz)>5+Math.abs(uz)/2+w/2)continue
    const rx=(Math.abs(ux)+w*Math.abs(uz)/length)/2
    const rz=(Math.abs(uz)+w*Math.abs(ux)/length)/2
    if(Math.abs(x-ox)<=1.65+rx&&oz-z+rz>=-1)end=Math.min(end,oz-z-rz-.05)
  }
  if(!(end>=2))return reject('apron length '+end)
  for(const x of [-half,half])for(const z of [back,-1])
    if(!within(ring,...world(x,z)))return reject('foyer corner '+x+','+z)
  for(const r of b.rim.slice(1))if(!(r.every(([x])=>x<ox-half)||r.every(([x])=>x>ox+half)||
    r.every(([,z])=>z>oz-back)||r.every(([,z])=>z<oz-end)))return reject('courtyard conflict')
  const [dx,dz]=world(0,-1)
  const door={x:dx,z:dz,normal:yaw,length:2*clear,width:2*clear,primary:true,glazedEntry:true}
  const inside=(x,z)=>Math.abs(x)<=half&&z>=back&&z< -1
  const apron=(x,z)=>x>=lo&&x<=hi&&z>=-1&&z<=end&&Math.abs(x)<=1.65
  const plan={building:id,id:'G',floorLabel:'Ground Floor',revision:2,estimated:true,partial:true,y:0,
    source:'https://architectureau.com/articles/cathedral-square/',
    rooms:[{id:'foyer',name:'Foyer',kind:'hall',x:-half,z:back,w:2*half,d:-1-back}],
    features:[{id:id+'-hay',name:'Hay Street',kind:'exit',publicEntry:true,outdoors:true,x:0,z:-1,to:[]},
      {id:id+'-desk',name:'Customer Service',kind:'service',x:-3.7,z:-5.5,to:[]}],
    doors:[[0,-1,clear*2,0]],windows:[],furniture:[],footprints:[]}
  const plans=[plan],parts=[],blocks=[],obstacles=[]
  const oak='#ad794a',stone='#b9b3a6',cream='#ede2d1',metal='#373e40'
  function box(x,z,y,w,h,d,color,solid=false,indoor=true){
    const p={x,z,y,w,h,d,color}
    if(color)parts.push(p)
    if(!solid)return
    blocks.push(p)
    if(y-h/2>=2||y+h/2<=0)return
    obstacles.push([x,y-h/2,z,w,h,d])
    // Keep exterior cheek contacts in both the world and the clearance
    // review, but do not draw those outdoor walls across the Hay St map.
    if(!indoor)return
    plan.footprints.push({kind:h>2?'partition':'furniture',points:
      [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  box(0,-5.5,-.14,2*half,.28,9,null,true)
  box(0,-5.5,4.42,2*half,.24,9,oak,true)
  box(0,back-.1,2.15,2*half,4.3,.2,cream,true)
  for(const k of sides){
    box(k*(half+.1),-5.5,2.15,.2,4.3,9,cream,true)
    const a=k<0?lo:hi,w=Math.abs(a)-clear,x=(a+k*clear)/2
    box(x,-1,2.15,w,4.3,.038,'glass',true)
    plan.windows.push({x,z:-1,width:w})
    for(const p of [a,k*clear,x])box(p,-1,2.15,.055,4.3,.08,metal,true)
    const lip=k<0?lz:hz
    box(a,(lip-1)/2,2.15,.14,4.3,lip+1,stone,true,false)
    if(Math.abs(a)<half)box((a+k*half)/2,-1,2.15,half-Math.abs(a),4.3,.22,stone,true)
  }
  box(0,-1,3.55,2*clear,1.5,.04,'glass',true)
  box(0,-1,2.84,2*clear,.12,.18,metal,true)
  box(0,-.92,3.7,5,.52,.09,metal,true)
  // Two counter heights and a lower central worktop.
  for(const k of sides){
    const z=-5.5+k*1.53
    box(-4.7,z,.5,1.1,1,1.56,oak,true)
    box(-4.7,z,1.04,1.24,.08,1.56,cream,true)
    for(let n=0;n<12;n++)box(-4.14,z-.715+n*.13,.51,.025,.92,.034,'#7f5638')
    // A visible foot on the 1.08 m counter, short upright and display.
    // Keep their faces flush and the full lowered centre span clear.
    box(-4.74,z,1.095,.29,.03,.36,metal)
    box(-4.74,z,1.1625,.09,.105,.14,metal)
    box(-4.74,z,1.41,.08,.39,.56,metal)
    box(-4.695,z,1.41,.01,.34,.51,'#223039')
  }
  box(-4.7,-5.5,.76,1.24,.08,1.5,cream,true)
  plan.furniture.push([-4.7,-5.5,1.24,4.62])
  const seats=[[3.72,-2.06,1],[3.72,-8.94,-1]]
  for(const [x,z,k] of seats){
    box(x,z,.225,2.72,.45,.74,'#64734c')
    box(x,z+.31*k,.61,2.72,.59,.13,'#758857')
    box(x,z,.45,2.72,.9,.76,null,true)
    plan.furniture.push([x,z,2.72,.76])
    const t=z-2.32*k
    box(x,t,.76,2.9,.08,.88,oak,true)
    for(const sign of sides)box(x+sign*1.29,t,.36,.09,.72,.78,metal,true)
    box(x,t,.82,.42,.04,.29,'#704438')
    box(x,t,.845,.39,.012,.25,cream)
    plan.furniture.push([x,t,2.9,.88])
  }
  const leaves=sides.map(k=>({k,x:k*clear/2,z:-.89,w:clear,d:.068,row:null,group:null,hit:null}))
  // Live plan records follow the moving solids. A separate fully open
  // pose is available to the connectivity review only while mounted.
  const opened=obstacles.concat(leaves.map(p=>[p.k*(1.5*clear+.1),0,p.z,p.w,2.78,p.d]))
  for(const p of leaves){
    p.row=[p.x,0,p.z,p.w,2.78,p.d]
    obstacles.push(p.row)
  }
  const reviewObstacles=()=>leaves.every(p=>p.hit&&p.group?.parent)?opened:obstacles
  const solid=blocks.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2).concat(leaves)
  const lights=[[-4.7,-5.5],[0,-2],[0,-7.5],[3.72,-4.38],[3.72,-6.62]]
  let origin,floor,ground,overhead
  function tickEntry(px,pz){
    const t=Math.max(0,Math.min(1,(4.4-Math.hypot(px-dx,pz-dz))/2.4))
    for(const p of leaves){
      p.x=p.k*(clear/2+t*(clear+.1))
      p.row[0]=p.x
      if(p.group)p.group.position.x=p.x
      if(p.hit)p.hit.x=origin.x+ox-p.x
    }
  }
  const grid=[]
  function outY(x,z){
    const a=Math.max(0,Math.min(6,x/.55+3)),v=Math.max(0,Math.min(8,8*(z+1)/(end+1)))
    const i=Math.min(5,Math.floor(a)),j=Math.min(7,Math.floor(v))
    const u=a-i,t=v-j,p=grid[j],q=grid[j+1]
    return p[i]*(1-Math.max(u,t))+q[i+1]*Math.min(u,t)+(u>t?p[i+1]*(u-t):q[i]*(t-u))
  }
  const old=data.mask?.paving
  if(data.mask)data.mask.paving=(x,z)=>old?.(x,z)||inside(ox-x,oz-z)||apron(ox-x,oz-z)
  const art={id,door,entryId:id+'-hay',approach:3.8,pitch:-.1,tickEntry,fixtures:true,
    streetEdges:new Set(edges.keys()),splitContact:n=>edges.has(n),roof(){return false},
    wall(b,k){if(!k.courtyard&&k.fixtureKit)art.drawElevation(b,{...k,T:k.fixtureKit.T})},
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map(([x,z],n)=>({
      id:id+'-lamp-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,4.18,z],floorId:'G',color:'#ffe9c4',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const x=ox-px,z=oz-pz
      if(solid.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      if(inside(x,z)||apron(x,z))return false
      return within(ring,px,pz)&&!b.rim.slice(1).some(r=>within(r,px,pz))
    },
    walkAt(px,pz){
      const x=ox-px,z=oz-pz
      if(floor==null)return
      if(inside(x,z))return floor
      if(apron(x,z))return outY(x,z)
    },
    mapAt(px,pz,y){
      const x=ox-px,z=oz-pz
      if(floor==null||!inside(x,z)||z>=-1.13)return
      const h=y+ground(dx,dz)-floor
      if(h>=-.45&&h<4.22)return {name,plans,id:'G',room:'Foyer',x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(b,k){
      origin=k.offset;ground=k.ground
      let high=ground(dx,dz)
      for(let x=-half;x<=half+.01;x+=.4)for(let z=back;z<=-1;z+=.5)
        high=Math.max(high,ground(...world(x,z)))
      floor=high+.12
      for(let j=0;j<=8;j++){
        const t=j/8,z=-1+t*(end+1)
        grid[j]=Array.from({length:7},(_,i)=>{
          const x=(i-3)*.55
          return j?Math.max(ground(...world(x,z))+.085*(1-t),
            floor*(1-t)+(ground(...world(x,end)))*t):floor
        })
      }
      overhead=null
      for(const p of leaves)p.hit=null
      if(!k.store||!origin)return
      // The rendered edge receives the exact cap and the same parent.
      // Register fascia, fins and soffit only on the owning physical mount.
      const offset=k.offset,datum=offset.y+floor
      overhead=(host,x,z,w,d,turn,low,high)=>{
        if(host!==k.parent||high<=low)return
        k.store.add(k.solid(offset.x+x,offset.z+z,w/2,d/2,turn,datum+low,datum+high,
          low>=4.3&&high<=4.54?'roof':'smooth',{noGrip:true}))
      }
      function hit(p,lo,hi,kind,options){
        const [x,z]=world(p.x,p.z),y=origin.y+floor
        return k.store.add(k.solid(origin.x+x,origin.z+z,p.w/2,p.d/2,yaw,y+lo,y+hi,kind,options))
      }
      for(const p of blocks)hit(p,p.y-p.h/2,p.y+p.h/2,p.y<=0||p.y>4.3?'roof':'smooth',{noGrip:true})
      for(const p of leaves)p.hit=hit(p,0,2.78,'smooth',{noGrip:true,sweepRadius:2.6})
    },
    drawElevation(b,{i,T,parent,box:put,tri,base,top,signs}){
      if(!edges.has(i))return false
      const [a,h,u,v]=edges.get(i),y=floor??base+.12
      const run=Math.hypot(a-u,h-v),turn=yaw+Math.atan2(h-v,u-a)
      const [mx,mz]=world((a+u)/2,(h+v)/2),high=Math.max(4.7,(top??base+b.height)-y)
      put(mx,y+(4.3+high)/2,mz,run,high-4.3,.2,turn,stone)
      overhead?.(parent,mx,mz,run,.2,turn,4.3,high)
      const soffit=(x,z)=>{const [a,c]=world(x,z);return [a,y+4.3,c]}
      const p=soffit(a,h),q=soffit(u,v),r=soffit(u,-1),s=soffit(a,-1)
      if(a<u){tri(p,q,r,oak);tri(p,r,s,oak)}
      else{tri(p,r,q,oak);tri(p,s,r,oak)}
      const count=Math.ceil(run/.68)
      for(let n=0;n<count;n++){
        const t=(n+.5)/count,[x,z]=world(a+(u-a)*t,h+(v-h)*t)
        put(x,y+(high+4.3)/2,z,.115,high-4.3,.48,turn,'#d6d3c6')
        overhead?.(parent,x,z,.115,.48,turn,4.3,high)
        const reach=1+h+(v-h)*t
        const [bx,bz]=world(a+(u-a)*t,reach/2-1)
        overhead?.(parent,bx,bz,Math.abs(u-a)/count,reach,yaw,4.3,4.4)
      }
      if(i!==edges.keys().next().value)return true
      b.doors.push({...door,y,thresholdDepth:end+1})
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=yaw;parent.add(root)
      const weather=G.sys.rainCovers??=new Map()
      weather.set(root,[{x:0,z:-5.5,w:2*half,t:9,bottom:-.28,top:4.54}])
      const pane=new T.PlaneGeometry(),bar=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xbdd9dc,transparent:true,opacity:.2,roughness:.14,depthWrite:false,side:T.DoubleSide})
      const trim=new T.MeshStandardMaterial({color:0x47443f})
      const glow=new T.MeshStandardMaterial({color:0xffedd3,emissive:0xffe0a5,emissiveIntensity:1.25})
      function mesh(host,geo,mat,x,h,z,w,r,d=1){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,h,z);m.scale.set(w,r,d);host.add(m)
        return m
      }
      function slab(x,z,h,w,r,d,color){
        const [a,c]=world(x,z)
        put(a,y+h,c,w,r,d,yaw,color)
      }
      for(const p of parts){
        if(p.color==='glass')mesh(root,pane,glass,p.x,p.y,p.z,p.w,p.h)
        else slab(p.x,p.z,p.y,p.w,p.h,p.d,p.color)
      }
      for(const p of leaves){
        const g=p.group=new T.Group()
        root.add(g);g.position.set(p.x,0,p.z)
        mesh(g,pane,glass,0,1.39,0,p.w-.07,2.66)
        for(const k of sides){
          mesh(g,bar,trim,k*(p.w/2-.0175),1.39,0,.035,2.66,.06)
          mesh(g,bar,trim,0,1.39+k*1.36,0,p.w,.06,.06)
        }
        mesh(g,bar,trim,0,.95,0,p.w,.065,.068)
      }
      for(let n=0;n<16;n++){
        const x=(n-7.5)*.8
        for(let j=0;j<12;j++)slab(x,back+(j+.5)*.75,-.05,.8,.1,.75,
          n<10?((n+j)%2?'#b5afa3':'#b9b3a9'):((n+j)%2?'#796f60':'#72695b'))
        slab(x,-5.5,4.255,.054,.09,9,'#785336')
        const [bx,bz]=world(x,-5.5)
        overhead?.(parent,bx,bz,.054,9,yaw,4.21,4.3)
      }
      if(floor!=null){
        const vertex=(i,j)=>{
          const x=i*.55,z=-1+j*(end+1)/8,[a,b]=world(x,z)
          return [a,outY(x,z),b]
        }
        for(let n=-3;n<3;n++)for(let j=0;j<8;j++){
          const a=vertex(n,j),b=vertex(n,j+1),c=vertex(n+1,j+1),d=vertex(n+1,j)
          tri(a,b,c,stone);tri(a,c,d,stone)
        }
      }
      if(signs)signs.push({name,engraved:true,theme:{tint:cream},plaque:y+3.7,letterHeight:.21,
        projection:.01,front:{a:dx,c:dz-.12,nx:0,nz:-1,l:4.9}})
      lights.forEach(([x,z],n)=>{
        const bulb=mesh(root,bar,glow,x,4.18,z,.55,.06,.22)
        const [lx,lz]=world(x,z)
        overhead?.(parent,lx,lz,.55,.22,yaw,4.15,4.21)
        bulb.userData={componentId:id+'-lamp-'+n,lightSource:true}
        const light=new T.PointLight(0xffe9c4,16,7,2)
        light.position.set(x,4.08,z);root.add(light)
      })
      const mount=origin
      if(mount&&floor!=null)for(const [x,z,k] of seats){
        const [a,b]=world(x,z)
        const matrix=new T.Matrix4().makeRotationY(yaw+(k>0?Math.PI:0))
          .scale(new T.Vector3(2.72/2.78,.45/.52,1)).setPosition(a,y,b)
        addBench(parent,matrix,mount,{get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||root.parent!==parent||origin!==mount||Math.abs(pos.y-mount.y-y)>.16)return false
          const u=ox-(pos.x-mount.x),v=oz-(pos.z-mount.z)
          if(!inside(u,v)||Math.abs(u-x)>1.05)return false
          // Only the clear strip between the cushion and its own reading table.
          const reach=(z-v)*k
          if(player.seat?.bench&&Math.abs(reach)<.2)return true
          return reach>=.7&&reach<=1.26
        }})
      }
      pane.addEventListener('dispose',()=>weather.delete(root))
      root.addEventListener('removed',()=>{
        weather.delete(root)
        for(const p of leaves)if(p.group?.parent===root)p.group=null
        for(const item of [glass,pane,trim,bar,glow])item.dispose()
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',pitched:false})
}

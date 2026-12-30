// map-ref: uc-davis-buehler · 530 Alumni Lane · 2026-12-28
// https://ces.ucdavis.edu/sites/g/files/dgvnsk1856/files/media/documents/alumni_center_floorplans.pdf
// https://ces.ucdavis.edu/sites/g/files/dgvnsk1856/files/inline-images/alumni_ext.jpg
// https://saa.ucdavis.edu/about/alumni-center
// https://alumni.ucdavis.edu/about/art-gallery
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2651/6288.pbf
// Southern recess between the wings. Public centre only. Artwork below
// is original landscape geometry, not a reproduction of an exhibition.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
const id='uc-davis-buehler',name='Walter A. Buehler Alumni Center'
const sides=[-1,1],gap=2.2,H=4.4,pale='#d4c4af',white='#f4efe4'
const stone='#c4b299',iron='#364844',fir='#876043',brick='#9d5944'
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}


export function apply(data,frame,key,i,j){
  if(i!==2651||j!==6288)return
  const [cx,cz]=frame.position(38.5350723965,-121.7481976748)
  const shells=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.rim?.[0]&&Math.hypot(b.x-cx,b.z-cz)<105)shells.add(b)
  // Use adjacent vertices, not just a centroid or a shared MVT feature ID.
  const matches=[]
  for(const host of shells){
    const ring=host.rim[0]
    if(![[19.2,-22.7],[-21.95,8.64],[23.8,-1.64]].every(([u,v])=>
      ring.some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.4)))continue
    for(let n=0;n<ring.length;n++){
      const a=ring[n],b=ring[(n+1)%ring.length]
      if(Math.hypot((a[0]+b[0])/2-cx,(a[1]+b[1])/2-cz)<.85&&
        Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-10.54)<.55)
        matches.push([host,...(a[0]>b[0]?[a,b]:[b,a])])
    }
  }
  if(matches.length!==1)return
  const [[host,[ax,az],[bx,bz]]]=matches
  if(host.protected||host.authored||host.model||host.part||host.lift||host.profile||
    host.residence||host.tiered||host.campusArt)return
  const ox=(ax+bx)/2,oz=(az+bz)/2,yaw=Math.atan2(az-bz,bx-ax)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const [shell,...holes]=host.rim.map(r=>r.map(p=>local(...p)))
  const overlaps=r=>{
    if(inside(r,0,3))return true
    return r.some(([x,z],n)=>{
      const [a,b]=r[(n+1)%r.length]
      if(Math.max(x,a)<-4.55||Math.min(x,a)>4.55||
         Math.max(z,b)<-7||Math.min(z,b)>13.2)return false
      return true
    })
  }
  if(holes.some(overlaps))return
  for(const b of shells)if(b!==host&&overlaps(b.rim[0].map(p=>local(...p))))return
  const art=visit(world,local,shell,holes,yaw,c,s)
  for(const cell of data.cells.values())if(cell.trees?.length)
    cell.trees=cell.trees.filter(([a,b,k])=>{
      const [x,z]=local(a,b)
      return k==='mapped'||Math.abs(x)>4.5||z< -7||z>13
    })
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,height:8,
    pitched:false,unknown:false,shape:'flat',tile:'#897f73',colour:stone})
}
function visit(world,local,shell,holes,yaw,c,s){
  const track=.08,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,normal:yaw+Math.PI,length:gap,primary:true,id:id+'-main'}
  const pieces=[],glass=[],blocks=[],lights=[],obstacles=[],furnishings=[]
  const seat=[-2.35,8.1,2.78,.58]
  const spans=[{x:-4.5,z:0,w:9,d:6.5,kind:'hall',name:'Entrance lobby'},
    {x:-4.5,z:6.5,w:9,d:6.5,kind:'hall',name:'Alumni art gallery'}]
  const outline=[[-4.5,0],[4.5,0],[4.5,13],[-4.5,13]]
  const plans=[{building:id,id:'G',floorLabel:'Ground · Alumni Center',y:0,revision:1,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms:spans,footprints:[],doors:[[0,track,gap,0],[0,6.5,3.2,0]],
    features:[{id:id+'-main',kind:'exit',name:'Alumni Lane',outdoors:true,publicEntry:true,x:0,z:track,to:[]},
      {id:id+'-seat',kind:'seat',name:'Gallery bench',x:seat[0],z:9.1,to:[]}],
    furniture:furnishings,windows:[],links:[],source:'https://ces.ucdavis.edu/sites/g/files/dgvnsk1856/files/media/documents/alumni_center_floorplans.pdf'}]
  function piece(x,z,w,d,lo,hi,color,hit=false,a=0){
    const row={x,z,w,d,lo,hi,color,a}
    const batch=(color==='glass'?glass:pieces)
    batch.push(row)
    if(hit)blocks.push(row)
    return row
  }
  const line=(p,q,t,lo,hi,color,hit=false)=>{
    const [x,z]=p,[u,v]=q
    return piece((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),t,lo,hi,color,hit,-Math.atan2(v-z,u-x))
  }

  for(const ring of [shell,...holes])for(let n=0;n<ring.length;n++){
    const a=ring[n],b=ring[(n+1)%ring.length]
    if(ring===shell&&Math.abs(a[1])<.01&&Math.abs(b[1])<.01&&Math.abs(a[0]-b[0])>9){
      for(const p of [a,b])line(p,[Math.sign(p[0])*4.5,0],.2,-1,8,brick,true)
      piece(0,0,9,.18,H,8,stone)
    }else line(a,b,.18,-1,8,brick,true)
  }
  function fixed(x,z,w,d,h,color,show=false){
    const part=piece(x,z,w,d,0,h,color,true)
    obstacles.push([x,0,z,w,h,d])
    if(show)furnishings.push([x,z,w,d])
    return part
  }
  for(const k of sides){
    fixed(k*4.42,6.5,.16,13,H,white)
    fixed(k*3.05,6.5,2.9,.18,H,white)
    fixed(k*2.85,0,3.3,.055,H,'glass')
    fixed(k*1.175,0,.05,.15,2.9,iron).noGrip=true
    for(const x of [2.3,3.4,4.42])piece(k*x,0,.07,.15,0,H,iron)
    // Square brick bases, sandstone capitals and green metal entry canopy.
    fixed(k*2.64,-3.26,.62,.62,.94,brick,true)
    piece(k*2.64,-3.26,.55,.55,.94,3.32,stone,true)
    for(let j=1;j<8;j++)piece(k*2.64,-3.26,.63,.63,.11*j,.11*j+.012,pale)
    piece(k*2.64,-3.26,.77,.77,3.17,3.32,iron)
    for(const z of [1.6,4.65,8.9,11.5]){
      piece(k*4.31,z,.055,1.15,.88,2.07,iron)
      blocks.push({x:k*4.27,z,w:.14,d:1.15,lo:.88,hi:2.07,a:0})
      obstacles.push([k*4.27,.88,z,.14,1.19,1.15])
      piece(k*4.277,z,.015,1.06,.94,2.01,white)
      piece(k*4.265,z,.013,.84,1.07,1.87,'#a6ccda')
      piece(k*4.254,z,.012,.84,1.07,1.36,'#82935e')
      piece(k*4.245,z+.15,.012,.39,1.29,1.55,'#537468')
      piece(k*4.233,z-.19,.011,.15,1.59,1.74,'#f7d786')
    }
    for(const z of [2.1,4.8,8.6,11.6])lights.push([k*2.55,H-.037,z])
    lights.push([k*1.8,3.285,-2.64])
    piece(seat[0]+k*1.04,seat[1],.12,.52,0,.435,iron)
  }
  fixed(0,12.92,9,.16,H,white)
  piece(0,6.5,3.2,.18,3.15,H,white)
  piece(0,0,9,.16,-1,0,stone)
  piece(0,0,2.4,.055,2.86,H,'glass')
  piece(0,0,9,.15,2.85,2.92,iron)
  piece(0,-1.97,8.45,3.94,3.32,3.45,iron,true)
  piece(0,-3.87,8.55,.16,3.45,3.91,'#74837e')
  for(let j=-6;j<=6;j++)piece(j*.64,-1.92,.055,3.84,3.45,3.63,iron)
  for(let j=-4;j<=4;j++)piece(j,6.5,.011,13,.001,.003,stone)
  for(let j=1;j<13;j++)piece(0,j,9,.012,.001,.003,stone)
  piece(...seat,.435,.52,fir)
  blocks.push({x:seat[0],z:seat[1],w:seat[2],d:seat[3],lo:0,hi:.52,a:0})
  obstacles.push([seat[0],0,seat[1],seat[2],.52,seat[3]])
  furnishings.push(seat)
  let base,ground,origin,last=0
  // Two millimetres at the meeting stile keep even the outer corner
  // on its side of centre throughout the arc.
  const leaves=sides.map(k=>({k,opening:0,x:k*gap/4,z:track,w:gap/2-.002,d:.086,a:0}))
  function pose(l){
    const angle=l.opening*Math.PI/2
    l.a=-l.k*angle
    const C=Math.cos(angle),S=Math.abs(Math.sin(angle))
    l.x=l.k*(gap/2-C*l.w/2)
    l.z=track-Math.sin(angle)*l.w/2
    Object.assign(l.row,{0:l.x,2:l.z,3:l.w*C+l.d*S,5:l.d*C+l.w*S})
    if(l.mesh){
      l.mesh.position.set(l.x,0,l.z)
      l.mesh.rotation.y=l.a
    }
  }
  const route=obstacles.slice()
  const firstLeaf=route.length
  for(const l of leaves)route.push(l.row=[l.x,0,l.z,l.w,2.85,l.d])
  function reviewObstacles(){
    if(!leaves.every(l=>l.mesh&&l.hit))return route
    const snapshot=route.slice()
    for(const [i,l] of leaves.entries()){
      const direction=l.opening<0?-1:1
      snapshot[firstLeaf+i]=[l.k*gap/2,0,track-direction*l.w/2,l.d,2.85,l.w]
    }
    return snapshot
  }
  // Hinge axes point toward the closed tip and out onto Alumni Lane.
  function clearPose(l,x,z,t,r){
    const u=gap/2-l.k*x,v=track-z,a=t*Math.PI/2
    const C=Math.cos(a),S=Math.sin(a)
    const along=u*C+v*S
    return Math.hypot(Math.max(0,-along,along-l.w),
      Math.max(0,Math.abs(v*C-u*S)-l.d/2))+1e-7>=r
  }
  // Distance to the whole radial sector, including both limiting rays.
  // Thickening it by half the frame depth includes both moving corners.
  function clearSweep(l,x,z,to,r){
    const u=gap/2-l.k*x,v=track-z,bearing=Math.atan2(v,u)
    const lo=Math.min(l.opening,to)*Math.PI/2,hi=Math.max(l.opening,to)*Math.PI/2
    const pad=r+l.d/2+.005
    if(bearing>=lo&&bearing<=hi)return Math.hypot(u,v)>l.w+pad
    function clearRay(a){
      const C=Math.cos(a),S=Math.sin(a),t=Math.max(0,Math.min(l.w,u*C+v*S))
      return Math.hypot(u-t*C,v-t*S)>pad
    }
    return clearRay(lo)&&clearRay(hi)
  }
  function inHeight(feet){
    return feet<2.85&&feet+(G.player?.shape?.h??1.85)>0
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p||!leaves[0].hit)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const overlaps=inHeight(p.y-origin.y-base),r=G.player.shape?.r??.4
    const near=overlaps&&Math.abs(x)<2.25&&Math.abs(z-track)<4.1
    for(const leaf of leaves){
      const target=near?(leaf.opening<0?-1:1):0
      if(target===leaf.opening||!leaf.hit)continue
      if(overlaps&&!clearSweep(leaf,x,z,target,r))continue
      leaf.opening+=Math.sign(target-leaf.opening)*Math.min(Math.abs(target-leaf.opening),dt*3.2)
      pose(leaf)
      const [a,b]=world(leaf.x,leaf.z)
      leaf.hit.x=origin.x+a
      leaf.hit.z=origin.z+b
      leaf.hit.c=Math.cos(yaw+leaf.a);leaf.hit.s=Math.sin(yaw+leaf.a)
    }
  }
  const contains=(p,x,z)=>{
    const u=x-p.x,v=z-p.z,C=Math.cos(p.a),S=Math.sin(p.a)
    return Math.abs(C*u-S*v)<p.w/2&&Math.abs(S*u+C*v)<p.d/2
  }
  const lower=blocks.filter(p=>p.lo<1.9)
  // One sampled plaza grid, with both the walk and the paving using the
  // same triangle diagonal. Feather back into the district at the edges.
  const grid=new Map()
  const plaza=(x,z)=>Math.abs(x)<=4&&z>=-7&&z<=0
  function level(x,z){
    const key=x+100*z
    if(!grid.has(key)){
      const g=ground(...world(x,z))
      const f=Math.max(0,Math.min(1,(4-Math.abs(x)),(7+z)/3))
      grid.set(key,g+.015+(base-g-.015)*f)
    }
    return grid.get(key)
  }
  function grade(x,z){
    const i=Math.min(3,Math.floor(x)),j=Math.min(-1,Math.floor(z)),u=x-i,v=z-j
    return u+v<=1?level(i,j)*(1-u-v)+level(i+1,j)*u+level(i,j+1)*v:
      level(i+1,j+1)*(u+v-1)+level(i,j+1)*(1-u)+level(i+1,j)*(1-v)
  }
  return {id,door,plans,entryId:id+'-main',approach:6.6,pitch:-.12,edgeHall:true,
    components:[{id:'lobby-front',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,lightSource:true,glass:false,light:{position,kind:'lamp',floorId:'G',
        groupId:id,control:'always',color:'#ffedcd'}}))],
    wall(){},roof(){return false},splitContact:()=>true,tickEntry:update,
    innerRingArt:{splitContact:()=>true,drawElevation:()=>true},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>60||Math.abs(z)>90)return false
      update()
      if(lower.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      if(Math.abs(x)<gap/2&&z>=-7&&z<track)return false
      return inside(shell,x,z)&&!inside(outline,x,z)&&!holes.some(r=>inside(r,x,z))
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>4.5||z>13||z< -7)return
      update()
      if(inside(outline,x,z))return base
      if(plaza(x,z))return grade(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      if(feet<-.45||feet>=H||!inside(outline,x,z)||Math.abs(x)<=gap/2&&z<=track)return
      return {building:id,name,id:'G',room:spans[z<6.5?0:1].name,x,z,plans,planAngle:-yaw,
        obstacles:route,reviewObstacles,outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid}){
      ground=sample;origin=offset;grid.clear()
      base=Math.max(b.base,sample(dx,dz))+.085
      for(const x of [-4.5,-3,-2,-1.175,0,1.175,2,3,4.5])for(let v=-4;v<=13;v++)
        base=Math.max(base,sample(...world(x,v))+.05)
      const previous=b.doors.find(d=>d.id===door.id)
      if(previous)previous.y=base
      else b.doors.push({...door,y:base})
      if(!store){origin=null;return}
      for(const p of blocks){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw+p.a,
          offset.y+base+p.lo,offset.y+base+p.hi,'wall',p.noGrip?{noGrip:true}:null))
      }
      for(const r of spans){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,yaw,
          offset.y+base+H,offset.y+base+H+.12,'roof'))
      }
      // A continuous slab across the gallery opening. The apron has the
      // same diagonal and vertex heights as the mesh and walkAt.
      const [fx,fz]=world(0,6.5),floor=base+offset.y
      store.add(solid(offset.x+fx,offset.z+fz,4.5,6.5,yaw,floor-.16,floor,'roof'))
      const [px,pz]=world(0,-3.5)
      let low=Infinity,high=-Infinity
      for(let x=-4;x<=4;x++)for(let z=-7;z<=0;z++){
        const h=level(x,z)+offset.y
        low=Math.min(low,h);high=Math.max(high,h)
      }
      store.add(solid(offset.x+px,offset.z+pz,4,3.5,yaw,low-.22,high,'roof',{
        sampleTop(X,Z){
          const [x,z]=local(X-offset.x,Z-offset.z)
          return offset.y+grade(Math.max(-4,Math.min(4,x)),Math.max(-7,Math.min(0,z)))
        }
      }))
      // Keep an already clear pose. Only rebind a conflicting panel,
      // before publishing the new store. Never move the player.
      last=performance.now()
      const player=G.player?.pos
      if(player&&inHeight(player.y-floor)){
        const [x,z]=local(player.x-offset.x,player.z-offset.z),r=G.player.shape?.r??.4
        for(const l of leaves){
          if(clearPose(l,x,z,l.opening,r))continue
          const safe=[0,1,-1].find(t=>clearPose(l,x,z,t,r))
          if(safe!==undefined)l.opening=safe
        }
      }
      for(const leaf of leaves){
        pose(leaf)
        const [x,z]=world(leaf.x,leaf.z)
        leaf.hit=store.add(solid(offset.x+x,offset.z+z,leaf.w/2,.043,yaw+leaf.a,
          offset.y+base,offset.y+base+2.85,'smooth',{noGrip:true,sweepRadius:2.3}))
      }
    },
    drawElevation(b,{i,box,tri,parent,T}){
      if(i)return true
      const y=base??b.base+.085
      for(const p of pieces){
        const [a,v]=world(p.x,p.z)
        box(a,y+(p.lo+p.hi)/2,v,p.w,p.hi-p.lo,p.d,yaw+p.a,p.color)
      }
      const point=(x,z,h)=>{const [a,v]=world(x,z);return [a,h,v]}
      for(const face of T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(...p)),[])){
        const [a,v,d]=face.map(n=>outline[n])
        tri(point(...a,y),point(...d,y),point(...v,y),'#8d8981')
        tri(point(...a,y+H),point(...v,y+H),point(...d,y+H),white)
      }
      if(ground)for(let x=-4;x<4;x++)for(let z=-7;z<0;z++){
        if(!plaza(x+.5,z+.5))continue
        const p=(u,v)=>point(u,v,level(u,v))
        const color=(x+z)%3?pale:'#aaa194'
        tri(p(x,z),p(x,z+1),p(x+1,z),color)
        tri(p(x+1,z),p(x,z+1),p(x+1,z+1),color)
      }
      const root=new T.Group()
      const [ax,az]=world(0,0)
      root.position.set(ax,y,az);root.rotation.y=yaw
      parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:6.5,w:9,t:13,bottom:-.2,top:H},
        {x:0,z:-1.97,w:8.45,t:3.94,bottom:-.2,top:3.45}])
      const release=ground&&bindVisitSlab(ground,parent,[ax,az,c,s],[[-4.5,4.5,-13,0]])
      const geo=new T.BoxGeometry()
      const canvas=document.createElement('canvas')
      canvas.width=1024;canvas.height=64
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#42534e';ctx.fillRect(0,0,1024,64)
      ctx.fillStyle='#f5e5c4';ctx.font='38px serif';ctx.textAlign='center'
      ctx.fillText('WALTER A. BUEHLER ALUMNI CENTER',512,46)
      const letters=new T.CanvasTexture(canvas)
      letters.colorSpace=T.SRGBColorSpace
      const sign=new T.MeshBasicMaterial({map:letters})
      const plaque=new T.Mesh(new T.PlaneGeometry(6.72,.42),sign)
      plaque.rotation.y=Math.PI;plaque.position.set(0,3.68,-3.96)
      root.add(plaque)
      const retire=()=>geo.dispose()
      parent.addEventListener('removed',retire)
      const clear=new T.MeshStandardMaterial({color:0xadc6ce,transparent:true,opacity:.2,depthWrite:false,roughness:.14})
      const frame=new T.MeshStandardMaterial({color:0x697172,metalness:.45,roughness:.31})
      const glow=new T.MeshStandardMaterial({color:0xfff3db,emissive:0xffedcd,emissiveIntensity:.85})
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        parent.removeEventListener('removed',retire)
        rain.delete(root);release?.()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
        plaque.geometry.dispose();letters.dispose();sign.dispose()
        clear.dispose();frame.dispose();glow.dispose()
      })
      function mesh(owner,x,h,z,w,t,d,mat,key,a=0){
        const item=new T.Mesh(geo,mat)
        item.position.set(x,h,z);item.rotation.y=a;item.scale.set(w,t,d)
        item.userData={componentId:id+'-'+key,glass:mat===clear,lightSource:mat===glow}
        owner.add(item)
        return item
      }
      for(const [n,p] of glass.entries()){
        const pane=mesh(root,p.x,(p.lo+p.hi)/2,p.z,p.w,p.hi-p.lo,p.d,clear,'pane-'+n,p.a)
        pane.userData.glazing={kind:'clear',collision:'fixed',transmission:.8}
        if(!n)pane.onBeforeRender=update
      }
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        pose(leaf);root.add(group)
        mesh(group,0,1.42,0,leaf.w,2.84,.036,clear,'door-'+leaf.k).userData.glazing=
          {kind:'clear',collision:'moving',transmission:.8}
        for(const k of sides){
          mesh(group,k*(leaf.w/2-.022),1.42,0,.044,2.84,.082,frame,'stile-'+leaf.k+'-'+k)
          mesh(group,0,1.42+k*1.37,0,leaf.w-.088,.1,.082,frame,'rail-'+leaf.k+'-'+k)
        }
      }
      for(const [n,[x,h,z]] of lights.entries()){
        mesh(root,x,h,z,.17,.075,.17,glow,'downlight-'+n)
      }
      for(const [x,h,z] of [lights[0],lights[2],lights[8]]){
        const lamp=new T.PointLight(0xffecd3,11,7,2)
        lamp.position.set(x,h-.06,z);root.add(lamp)
      }
      if(origin){
        const [x,z]=world(seat[0],seat[1])
        const matrix=new T.Matrix4().makeRotationY(yaw)
        matrix.setPosition(x,y,z)
        // Keep the prompt and the stand-up pose inside the curtain wall.
        const offset=origin
        addBench(parent,matrix,offset,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-offset.y-y)>.65)return false
          const [u,v]=local(p.x-offset.x,p.z-offset.z)
          return inside(outline,u,v)&&v>=seat[1]-.02&&u> -4.2
        }})
      }
      return true
    }}
}

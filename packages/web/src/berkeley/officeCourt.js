// Office courts in Showplace Square. Local +Z faces the street.
// OpenStreetMap contributors via OpenFreeMap 20261220_080001_pt, z14.
import {handmade} from './handmade.js'
import {bindVisitSlab} from './terrain.js'
import {G} from '../core.js'
import {addBench,benchPrompt} from '../worlds/earth/benches.js'
import {roomContains} from '../maps/submaps/access.js'

// Original decorative wood inlays for the game. No real installation or
// artist attribution implied. All strips use the owner's existing box batch.
export function inlay(box,side,x,y,z,theme,variant){
  const ink=0x203448,ivory=0xffe7be,gold=0xf3af4c,orange=0xd95735
  const strip=(u,v,w,h,depth,color)=>box(x-side*depth,y+v,z+side*u,.013,h,w,color)
  box(x,y,z,.074,2.27,3.91,0x633d2d)
  strip(0,0,3.82,2.18,.044,ivory)
  const disc=(u,v,r,depth,color)=>{
    for(let i=0;i<20;i++){
      const t=(i+.5)/10-1
      strip(u+t*r,v,r*.102,2*r*Math.sqrt(1-t*t),depth,color)
    }
  }
  if(theme==='ridge'){
    const colors=[[0xffcc91,0xfe653c,0xb66b6c,0x714b68,ink],
      [0xd9e8d7,0xef8745,0x86abb2,0x416481,0x212f53],
      [0xffddbb,0xfff1c8,0xdb8570,0x9a4f58,0x402f4a]][variant%3]
    strip(0,0,3.62,1.96,.059,colors[0])
    disc(variant%2?.91:-.83,.46,.373,.074,colors[1])
    for(let j=0;j<3;j++)for(let i=0;i<40;i++){
      const u=(i-19.5)*.09
      const h=1.13-.31*j+.18*Math.sin(u*2.4+j*2+variant)+.07*Math.cos(u*5-j)
      strip(u,h/2-.97,.091,h,.09+j*.015,colors[j+2])
    }
  }else if(theme==='leaves'){
    strip(0,0,3.62,1.96,.059,0x143f40)
    for(let i=-2;i<=2;i++){
      const u=i*.69,b=i%2?.16:-.18
      strip(u,b,.025,1.42,.078,gold)
      for(let j=0;j<3;j++)for(const k of [-1,1]){
        for(let m=0;m<9;m++){
          const t=(m+.5)/9
          strip(u+k*(.022+t*.295),b-.52+j*.4+t*.29,.034,.25*Math.sin(Math.PI*t),.094,
            [0x5caa87,0xa6c777,0xe9d574][(j+i+variant+3)%3])
        }
      }
      disc(u,b+.57,.145,.11,i%2?orange:ivory)
    }
  }else{
    strip(0,0,3.62,1.96,.059,ink)
    for(let j=0;j<3;j++){
      const u=(j-1)*1.14
      for(let k=0;k<4;k++){
        const r=.54-k*.12
        for(let m=0;m<16;m++){
          const t=(m+.5)/8-1,h=.9+r*Math.sqrt(1-t*t)
          strip(u+r*t,h/2-.74,r*.127,h,.075+k*.015,
            [0x329193,ivory,orange,gold][(k+j+variant)%4])
        }
      }
    }
  }
}

export function parcel(data,frame,marks){
  const project=([x,z])=>[(2621-frame.ox+x/4096)*frame.span,(6332-frame.oz+z/4096)*frame.span]
  const targets=marks.map(project),found=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.tiered||b.lift)continue
    const ring=b.rim[0]
    const index=targets.map(([x,z])=>ring.findIndex(([a,d])=>Math.hypot(x-a,z-d)<.32))
    if(index.every(n=>n>=0))found.push({cell,b,index,project})
  }
  if(found.length===1)return found[0]
}

export function court(data,b,edge,{id,name,address,source,levels,H,W,D,brick,green,decorate}){
  const ring=b.rim[0],streetEdges=new Set(ring.keys())
  const [u,v]=ring[edge],[a,d]=ring[(edge+1)%ring.length],len=Math.hypot(u-a,v-d)
  const c=(u-a)/len,s=(d-v)/len,angle=Math.atan2(s,c),ox=(u+a)/2,oz=(v+d)/2
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={x:ox,z:oz,normal:angle,length:2.2,primary:true,side:address}
  const shell=b.rim.map(r=>r.map(p=>local(...p)))
  const shape={x:-250,z:-250,w:500,d:500,visitRings:shell}
  const inShell=(x,z)=>roomContains(shape,...local(x,z))
  const room={id:id+'-court',name:address,kind:'room',x:-W,z:-D,w:2*W,d:D,labelAt:[0,-D*.55],
    visitRings:[[[-W,0],[-W,-D],[W,-D],[W,0]]]}
  const rooms=[room],inRoom=(x,z)=>Math.abs(x)<=W&&z>=-D&&z<=0?room:null
  const prior=data.mask.paving
  const apron=(x,z)=>Math.abs(x)<=2.45&&z>=0&&z<=3
  data.mask.paving=(px,pz)=>{
    const [x,z]=local(px,pz)
    return !!inRoom(x,z)||apron(x,z)||!!prior?.(px,pz)
  }
  const plan={building:id,id:'F1',floorLabel:'F1',revision:2,y:0,estimated:true,partial:true,
    source,rooms,doors:[[0,0,2.2,0]],windows:[-1,1].map(k=>[k*(W+1.1)/2,0,W-1.1,0]),
    footprints:[],furniture:[],features:[{id:id+'-out',name:address,x:0,z:0,kind:'exit',outdoors:true,publicEntry:true,to:[]}]}
  const plans=[plan],pieces=[],panes=[],blocks=[],lights=[],obstacles=[],seats=[]
  const paper='#eee4d1',metallic='#334755',wood='#b57c4d'
  const box=(x,y,z,w,h,t,color,yaw=0)=>pieces.push({x,y,z,w,h,t,color,yaw})
  function contact(x,z,w,t,h,kind='furniture'){
    blocks.push({x,z,w,t,h})
    obstacles.push([x,0,z,w,h,t])
    plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*t/2])})
  }
  const mass=(x,z,w,t,h,color,kind)=>{
    box(x,h/2,z,w,h,t,color)
    contact(x,z,w,t,h,kind)
  }
  let seed=650
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  // Wrap the entire footprint. Glazing backing ends at the open lobby bay.
  for(const n of streetEdges){
    const [x,z]=shell[0][n],[X,Z]=shell[0][(n+1)%ring.length]
    const L=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x)
    const run=(at,y,out,w,h,t,color)=>box(x+(X-x)*at/L-Math.sin(yaw)*out,y,z+(Z-z)*at/L-Math.cos(yaw)*out,w,h,t,color,yaw)
    const top=b.height-.085,step=(top-4)/ (levels-1)
    if(n===edge){
      for(const k of [-1,1]){
        run(L/2+k*(L/2+W)/2,1.6,-.09,L/2-W,4.8,.18,brick)
        contact(k*(L/2+1.1)/2,-.06,L/2-1.1,.12,4,'partition')
        panes.push([k*(W+1.1)/2,1.94,0,W-1.1,3.88,0])
        for(let t=1.1;t<W;t+=1.48)box(k*t,1.95,0,.076,3.9,.14,metallic)
      }
      panes.push([0,3.21,0,2.2,1.34,0])
      box(0,2.57,0,2.25,.095,.14,metallic)
      box(0,3.94,1,10,.16,2.6,metallic)
      box(0,3.83,1,9.85,.06,2.5,wood)
      run(L/2,(top+3.88)/2,-.09,L,top-3.88,.18,brick)
    }else run(L/2,(top-.8)/2,-.09,L,top+.8,.18,brick)
    run(L/2,top-.12,.08,L,.24,.34,paper)
    const N=Math.max(1,Math.round(L/5.4)),bay=L/N
    if(bay<2)continue
    for(let f=0;f<levels;f++){
      const bottom=f?4+(f-1)*step:0,h=f?step:4
      for(let j=0;j<N;j++){
        const at=(j+.5)*bay
        if(n===edge&&f===0&&Math.abs(at-L/2)<W+bay/2)continue
        const width=bay*.83
        run(at,bottom+h*.51,.026,width,h*.76,.05,(j+f)%3?'#406278':'#52778b')
        run(at,bottom+h*.14,.13,width+.14,.12,.28,paper)
        run(at,bottom+h*.65,.07,width,.06,.09,metallic)
        for(const k of [-1,0,1])run(at+k*width/4,bottom+h*.51,.07,.065,h*.76,.09,metallic)
      }
    }
  }
  mass(0,-D+.1,W*2,.2,H,paper,'partition')
  for(const k of [-1,1]){
    mass(k*(W-.1),-D/2,.2,D,H,paper,'partition')
    for(let z=-3;z>-D+1;z-=5){
      const span=Math.min(5,2*(D+z))
      mass(k*(W-.64),z,.74,.74,H,paper,'partition')
      for(let f=1;f<levels;f++){
        const y=f*H/levels
        box(k*(W-.24),y-1.46,z,.065,2.55,span-.22,'#446470')
        box(k*(W-1),y,z,1.85,.32,span,paper)
        panes.push([k*(W-1.88),y+.65,z,span-.04,1.05,Math.PI/2])
        for(const dz of [-1.6,0,1.6])box(k*(W-1.88),y+.65,z+dz,.07,1.1,.055,metallic)
        box(k*(W-1.88),y+1.2,z,.085,.08,span,metallic)
      }
    }
    for(let z=-5;z>-D+3;z-=8){
      const x=k*(W-3.25)
      mass(x,z,1.44,1.44,.68,'#b4a490')
      box(x,.7,z,1.33,.08,1.33,'#403934')
      for(let j=0;j<18;j++){
        const t=j*2.4,r=.54*rand()
        box(x+r*Math.sin(t),.94+rand()*.48,z+r*Math.cos(t),.16,.45+rand(),.36,['#38553c','#567844','#89a14d'][j%3],t)
      }
      mass(x,z-2.35,.82,2.78,.46,wood)
      box(x,.48,z-2.35,.84,.08,2.78,green)
      seats.push([x,z-2.35,-k*Math.PI/2])
      lights.push([x,3.55,z-2.35])
      box(x+1.03*k,3.93,z-2.35,2.1,.08,.09,metallic)
      box(x,3.74,z-2.35,.035,.38,.035,metallic)
    }
  }
  const feature=(key,name,x,z,kind='service')=>plan.features.push({id:id+'-'+key,name,x,z,kind,to:[]})
  decorate({box,mass,panes,lights,wood,paper,metallic,green,W,D,H,len,feature,plan,seats})
  // Reserved seats use the same furniture coordinates as player benches.
  plan.audience={}
  for(const [x,z,yaw,guest,height] of seats){
    if(!guest)continue
    const [X,Z]=world(x,z)
    plan.audience[id+'_'+guest]={x:X,z:Z,yaw:angle+yaw,height}
  }
  function pose(leaf,t){
    leaf.turn=leaf.k*t
    leaf.x=leaf.k*(1.1-.55*Math.cos(t))
    leaf.z=.55*Math.sin(t)
    return leaf
  }
  const leaves=[-1,1].map(k=>pose({k},0))
  // Dev reviews the fully opened threshold, even down an aisle.
  // Never move a mounted leaf or substitute this pose for live travel.
  const opened=leaves.map(({k})=>pose({k},Math.PI/2))
  let floor,ground,origin,last=0,swing=0
  const landing=(x,z)=>floor+(ground(...world(x,z))-floor)*Math.max(0,(z-1.2)/1.8)
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
    if(dt<.003)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const open=Math.abs(x)<2.35&&Math.abs(z)<3.5&&Math.abs(p.y-origin.y-floor)<2
    swing=Math.min(Math.PI/2,Math.max(0,swing+(open?1:-1)*dt*3.8))
    for(const leaf of leaves){
      const {group,hit}=pose(leaf,swing)
      if(group)group.rotation.y=leaf.turn
      if(hit){
        const [px,pz]=world(leaf.x,leaf.z)
        hit.x=origin.x+px;hit.z=origin.z+pz
        hit.c=Math.cos(angle+leaf.turn);hit.s=Math.sin(angle+leaf.turn)
      }
    }
  }

  function clearance(pair){
    // Access raster accepts only axial boxes. Trace each leaf in short
    // slices instead of filling the entire swept quadrant.
    const moving=[]
    for(const q of pair){
      const C=Math.cos(q.turn),S=Math.sin(q.turn)
      for(let j=0;j<10;j++){
        const a=(j-4.5)*.11
        moving.push([q.x+a*C,0,q.z-a*S,.11*C+.064*Math.abs(S),2.54,.11*Math.abs(S)+.064*C])
      }
    }
    return obstacles.concat(moving)
  }

  const art={id,entryId:id+'-entry',door,approach:3,streetEdges,pitch:-.1,
    components:[{id:id+'-masonry',glass:false,lightSource:false},
      {id:id+'-glass',glass:true,lightSource:false},
      ...lights.map((position,n)=>({
      id:id+'-pendant-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'F1',color:'#fff1da',control:'always',groupId:id}}))],
    tickEntry:update,
    splitContact(n){return n===edge},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>220||Math.abs(z)>220)return false
      update()
      if(blocks.some(q=>Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.t/2))return true
      for(const q of leaves){
        const X=x-q.x,Z=z-q.z,C=Math.cos(q.turn),S=Math.sin(q.turn)
        if(Math.abs(X*C-Z*S)<.55&&Math.abs(X*S+Z*C)<.035)return true
      }
      if(Math.abs(x)<1.06&&Math.abs(z)<.02)return false
      return !inRoom(x,z)&&inShell(px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>W+3||Math.abs(z)>D+2)return
      update()
      if(inRoom(x,z))return floor
      if(apron(x,z))return landing(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-floor
      if(!inRoom(x,z)||z>=0||feet<-.42||feet>3.48)return
      update()
      return {building:id,name,plans,id:'F1',room:inRoom(x,z).name,x,z,planAngle:-angle,outline:true,
        obstacles:clearance(leaves),reviewObstacles:()=>clearance(opened)}
    },
    interior(host,kit){
      ground=kit.ground;origin=kit.offset;floor=host.base+.085
      // Anchor to the curb-facing door. Limit correction to low relief in
      // the court. A high terrain return cannot set the entry datum.
      const street=ground(...world(0,3))
      const limit=Math.max(floor,Math.min(host.base+.18,street+.18))
      for(const r of rooms)for(let i=0;i<=Math.ceil(r.w);i++)for(let j=0;j<=Math.ceil(r.d);j++){
        const X=r.x+Math.min(r.w,i),Z=r.z+Math.min(r.d,j)
        if(!inRoom(X,Z))continue
        const y=ground(...world(X,Z))
        if(Number.isFinite(y))floor=Math.min(limit,Math.max(floor,y+.045))
      }
      const {store,solid}=kit
      if(!store||!origin)return
      const y=origin.y+floor
      function add(x,z,w,t,lo,hi,kind,more){
        const [X,Z]=world(x,z)
        return store.add(solid(origin.x+X,origin.z+Z,w/2,t/2,angle,y+lo,y+hi,kind,more))
      }
      store.add(solid(ox+origin.x,oz+origin.z,D+W,D+W,0,y-.21,y,'floor',{
        noGrip:true,footprint:(px,pz)=>!!inRoom(...local(px-origin.x,pz-origin.z))
      }))
      add(0,.6,4.9,1.2,-.21,0,'floor',{noGrip:true})
      add(0,0,2.2,.12,2.54,3.95,'smooth',{noGrip:true})
      for(const q of blocks)add(q.x,q.z,q.w,q.t,0,q.h,'smooth',{noGrip:true})
      for(const q of leaves){
        q.hit=add(q.x,q.z,1.1,.064,0,2.54,'smooth',{noGrip:true,sweepRadius:2.4})
        q.hit.c=Math.cos(angle+q.turn);q.hit.s=Math.sin(angle+q.turn)
      }
    },
    roof(host,top){return {clipped:true,height:()=>top}},
    wall(host,{x,z,u,v,base,wall,quad}){
      quad([x,base-.45,z],[x,wall,z],[u,wall,v],[u,base-.45,v],paper)
    },
    drawElevation(host,kit){
      const {i,T,parent,signs,quad}=kit
      if(!streetEdges.has(i))return false
      if(i!==edge)return true
      const base=floor??host.base+.085
      host.doors.push({...door,y:base})
      signs.push({name:address,theme:{tint:green},plate:true,eave:base+3.81,
        front:{nx:s,nz:c,a:ox+2.32*s,c:oz+2.32*c,l:4.95}})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        kit.box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      if(ground){
        const corner=(x,z)=>{
          const [u,v]=world(x,z)
          return [u,landing(x,z),v]
        }
        for(let i=-2;i<2;i++)for(let j=0;j<10;j++){
          const x=i*1.225,z=j*.3
          quad(corner(x,z),corner(x,z+.3),corner(x+1.225,z+.3),corner(x+1.225,z),(i+j)%2?'#bdbcb6':'#c8c7c1')
        }
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=angle
      parent.add(root)
      const cube=new T.BoxGeometry()
      // One diffuse contribution from the court lightwell, shared by all bays.
      const skylight=new T.PointLight(0xfff6e4,155,Math.min(26,D*.7),1.6)
      skylight.position.set(0,Math.min(H*.52,8),-D*.56)
      root.add(skylight)
      const glass=new T.MeshStandardMaterial({color:0xb3d6e9,roughness:.14,transparent:true,opacity:.22,depthWrite:false})
      const metal=new T.MeshStandardMaterial({color:0x465264,metalness:.42})
      const lamp=new T.MeshStandardMaterial({color:0xffeed3,emissive:0xffe9c7,emissiveIntensity:1.7})
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        glass.dispose();metal.dispose();lamp.dispose()
      })
      function mesh(parent,mat,x,y,z,w,h,t){
        const m=new T.Mesh(cube,mat)
        m.scale.set(w,h,t);m.position.set(x,y,z)
        m.userData.glass=mat===glass;m.userData.lightSource=mat===lamp
        parent.add(m)
        return m
      }
      // The cap and walkable floor share the same cut line and holes.
      const contours=room.visitRings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
      const indices=T.ShapeUtils.triangulateShape(contours[0],contours.slice(1)).flat()
      const pts=contours.flat(),slab=new T.BufferGeometry()
      slab.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x,0,p.y]),3))
      slab.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x*.5,p.y*.5]),2))
      slab.setIndex(indices);slab.computeVertexNormals()
      const pixels=new Uint8Array(128*128*4)
      for(let i=0;i<128*128;i++){
        const joint=i%64===0||Math.floor(i/128)%64===0
        const tone=joint?143:170+Math.floor(16*rand())
        pixels.set([tone+6,tone+2,tone-7,255],4*i)
      }
      const tile=new T.DataTexture(pixels,128,128)
      tile.wrapS=tile.wrapT=T.RepeatWrapping
      tile.colorSpace=T.SRGBColorSpace;tile.generateMipmaps=true
      tile.minFilter=T.LinearMipmapLinearFilter;tile.needsUpdate=true
      slab.addEventListener('dispose',()=>tile.dispose())
      root.add(new T.Mesh(slab,new T.MeshStandardMaterial({map:tile,roughness:.64,side:T.DoubleSide})))
      // Cut the same daylight opening through the roof and the court ceiling.
      // The transparent deck remains solid underfoot for rooftop traversal.
      const left=2-W,right=W-2,front=-8,back=2-D
      const aperture=[[left,front],[left,back],[right,back],[right,front]]
      const top=host.eave-base
      function lid(outline,y){
        const loops=[outline,aperture].map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
        const geo=new T.BufferGeometry()
        geo.setIndex(T.ShapeUtils.triangulateShape(loops[0],loops.slice(1)).flat())
        geo.setAttribute('position',new T.Float32BufferAttribute(loops.flat().flatMap(p=>[p.x,y,p.y]),3))
        geo.computeVertexNormals()
        root.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:0xe2dfd8,side:T.DoubleSide})))
      }
      lid(shell[0],top)
      lid(room.visitRings[0],H)
      for(const x of [left,right])mesh(root,metal,x,(H+top)/2,(front+back)/2,.09,top-H,front-back)
      for(const z of [front,back])mesh(root,metal,0,(H+top)/2,z,right-left,top-H,.09)
      mesh(root,glass,0,top,(front+back)/2,right-left,.055,front-back)
      for(let x=left;x<=right;x+=2)boxBeam(x,(front+back)/2,.1,front-back)
      function boxBeam(x,z,w,d){mesh(root,metal,x,top-.095,z,w,.14,d)}
      for(let z=back;z<front;z+=3)boxBeam(0,z,right-left,.08)
      const sheets=new T.InstancedMesh(cube,glass,panes.length)
      const transform=new T.Matrix4()
      panes.forEach(([x,y,z,w,h,a],n)=>{
        transform.makeRotationY(a).scale(new T.Vector3(w,h,.023)).setPosition(x,y,z)
        sheets.setMatrixAt(n,transform)
      })
      sheets.userData.glass=true;sheets.userData.lightSource=false
      root.add(sheets)
      if(ground)bindVisitSlab(ground,parent,[ox,oz,c,s],[[-W,W,.01,D]])
      if(origin){
        // Indoor seating uses the native short reach and return-to-approach
        // behavior. The shared prompt has no per-chair label parameter.
        const chairRoom={get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-origin.y-base)<1.05&&
            !!inRoom(...local(p.x-origin.x,p.z-origin.z))
        }}
        const chairs=[]
        for(const [x,z,yaw,guest] of seats){
          if(guest)continue
          const [X,Z]=world(x,z)
          const m=new T.Matrix4().makeRotationY(angle+yaw)
          m.setPosition(X,base,Z)
          addBench(parent,m,origin,chairRoom)
          chairs.push([X+origin.x,Z+origin.z])
        }
        // Delegate only this batch's nearest chair to the native sit action.
        // Keep its focus position and radius. Never relabel the shared prompt.
        let mounted=true
        function selected(){
          if(!mounted||!chairRoom.inside)return
          const p=benchPrompt()
          if(p?.id==='bench-sit'&&chairs.some(([x,z])=>Math.abs(p.x-x)<.001&&Math.abs(p.z-z)<.001))return p
        }
        const chair={
          id:id+'-chair',kind:'seat',prompt:'Sit',label:'Chair',radius:.4,
          get enabled(){return !!selected()},
          get x(){return selected()?.x??Infinity},
          get y(){return base+origin.y},
          get z(){return selected()?.z??Infinity},
          use(){return selected()?.use()??false}
        }
        G.interactables.push(chair)
        parent.addEventListener('removed',function retire(){
          mounted=false
          parent.removeEventListener('removed',retire)
          const n=G.interactables.indexOf(chair)
          if(n>=0)G.interactables.splice(n,1)
        })
      }
      for(const q of leaves){
        const g=q.group=new T.Group(),k=q.k
        g.position.x=k*1.1;g.rotation.y=q.turn;root.add(g)
        mesh(g,glass,-k*.55,1.27,0,1.04,2.42,.025).onBeforeRender=update
        for(const x of [.017,1.083])mesh(g,metal,-k*x,1.27,0,.034,2.54,.064)
        for(const y of [.035,2.505])mesh(g,metal,-k*.55,y,0,1.06,.07,.064)
        for(const side of [-1,1])mesh(g,metal,-k*.95,1.2,side*.044,.035,.65,.065)
      }
      lights.forEach(([x,y,z],n)=>{
        mesh(root,lamp,x,y,z,1.16,.025,.22).name=id+'-pendant-'+n
        if(n===0||n===3||n===7){
          const light=new T.PointLight(0xffeedb,24,8,2)
          light.position.set(x,y-.06,z);root.add(light)
        }
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',
    pitched:false,unknown:false,colour:b.colour||paper})
}

// map-ref: q1431995-mam-rio
// Museu de Arte Moderna, Av. Infante Dom Henrique 85. Visitor study 2026-12-28.
// OSM relation 13767188 v2 (2026-06-22), east end way 30626467. Keep school and theatre.
// Reidy, 1953 design account, 130 x 26 m column-free hall over public pilotis:
// https://artsandculture.google.com/story/fAVx-bNEjbB2Jw
// Gallery plan, north down: https://arquitecturayempresa.es/sites/default/files/content/arquitectura_reidy_museo_01.jpg
// UFRGS fig 81/descriptive dimensions (drawing not retrieved):
// https://lume.ufrgs.br/bitstream/10183/230395/1/001131919.pdf#page=183
// Pilotis to glazed door, 2015 publication:
// https://arxiubak.blogspot.com/2015/11/museo-de-arte-moderno-de-rio-de-janeiro.html
// Reverse view https://www.wearch.eu/wp-content/uploads/2019/02/12_reidy_mam_rio_janeiro_filippopoli__FPL7873.jpg
// Stair foot https://i0.wp.com/brazilianconcrete.wordpress.com/wp-content/uploads/2016/06/img_2228.jpg
// Landing https://encontrable.com/assets/places/279/0.webp
// Estimated entrance offset, door motion, fixture/equipment positions, stair fit and rise.
// Only public foyer and first exhibition level. No claims for lift, offices or mezzanine.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q1431995',name='Museu de Arte Moderna do Rio de Janeiro'
const source='https://arquitecturayempresa.es/sites/default/files/content/arquitectura_reidy_museo_01.jpg'
const concrete='#968e83',dark='#373634',wood='#a16946',white='#e6e1d6',bronze='#53483e'
const signs=[-1,1],pi=Math.PI
export function apply(data,frame,key,i,j){
  if(i!==6227||j!==9263)return
  // Local X runs east along the exhibition block. Z runs toward the bay.
  const [ox,oz]=frame.position(-22.91367345,-43.17168405)
  const [ex,ez]=frame.position(-22.9136464,-43.17115275)
  const yaw=Math.atan2(oz-ez,ex-ox),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const east=Math.hypot(ex-ox,ez-oz)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==1)continue
    const rim=b.rim[0].map(p=>local(...p))
    // Both corners, long north elevation and west return of the actual museum.
    // The detached theatre and the two narrow roof polygons fail these tests.
    if(!signs.every(k=>rim.some(([x,z])=>Math.hypot(x-east,z-k*12.5)<2.2)))continue
    if(!rim.some(([x,z])=>x< -67&&Math.abs(z+12.5)<2.8))continue
    const art=visit(rim,world,local,yaw,east)
    // A walkable floor is not exposed soil. Compose with existing pavement
    // before the street tile becomes available to sampleSites and planting.
    const previous=data.mask.paving,treeFits=data.treeFits
    data.mask.paving=(x,z)=>art.paved(x,z)||!!previous?.(x,z)
    data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&treeFits(x,z,r)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:13.2,
      levels:3,shape:'flat',pitched:false,unknown:false,colour:concrete,tile:'#88847c'})
    return
  }
}

function visit(rim,world,local,yaw,east){
  const west=-83,side=12.5,doorZ=5.45,half=1.32,rise=4.08,soffit=3.65
  const [ox,oz]=world(0,0),[dx,dz]=world(0,doorZ)
  const door={x:dx,z:dz,length:2*half,normal:yaw-pi/2,primary:true}
  const edges=rim.map(([x,z],i)=>{
    const [u,v]=rim[(i+1)%rim.length]
    return Math.max(x,u)>west+1&&Math.max(Math.abs(z),Math.abs(v))<15
  })
  const start=edges.indexOf(true)
  const pieces=[],panes=[],blocks=[],lamps=[],seats=[],braces=[]
  function sheet(code,y){
    return {building:id,id:code,floorLabel:code,revision:2,estimated:true,partial:true,y,
      source,rooms:[],features:[],doors:[],links:[],footprints:[],furniture:[],mapOrigin:'generated-collision'}
  }
  const g=sheet('T',0),f=sheet('1',rise),plans=[g,f]
  function room(level,x,z,w,d,label,kind='hall'){
    level.rooms.push({x,z,w,d,name:label,kind})
  }
  function mark(level,key,x,z,kind,title,to=[]){
    level.features.push({id:id+'-'+key,x,z,kind,name:title,to,connectionId:kind==='stairs'?id+'-helix':undefined,publicEntry:kind==='exit',outdoors:kind==='exit'})
  }
  function put(x,z,y,w,d,h,col,hit=false,a=0){
    const p={x,z,y,w,d,h,col,a}
    if(col==='glass')panes.push(p)
    else pieces.push(p)
    if(hit)blocks.push(p)
    return p
  }
  function wall(level,x,z,w,d,h,col,base=level.y){
    put(x,z,base+h/2,w,d,h,col,true)
    level.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],
      [x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  const hallEnd=37,front=9.2
  room(g,0,-front,13,front*2,'Recepção')
  room(g,13,-front,hallEnd-13,front*2,'Foyer')
  g.doors.push([0,doorZ,0,half*2])
  mark(g,'door',.32,doorZ,'exit','Entrada')
  mark(g,'ticket',8,1,'service','Bilheteria')
  // Transparent sheets own their own contacts. No second opaque infill.
  function glassRun(x,z,len,alongX,y,h){
    const n=Math.ceil(len/2.32),pitch=len/n
    for(let i=0;i<n;i++){
      const o=(i+.5)*pitch
      put(x+(alongX?o:0),z+(alongX?0:o),y+h/2,alongX?pitch:.03,alongX?.03:pitch,h,'glass',true)
    }
    for(let i=0;i<=n;i++)
      put(x+(alongX?i*pitch:0),z+(alongX?0:i*pitch),y+h/2,.073,.073,h,dark)
    for(const dy of [.09,h-.08])
      put(x+(alongX?len/2:0),z+(alongX?0:len/2),y+dy,alongX?len:.085,alongX?.085:len,.13,dark)
  }
  wall(g,0,(-front+2.1)/2,.3,front+2.1,soffit,'#895842')
  glassRun(0,2.1,doorZ-half-2.1,false,0,soffit)
  glassRun(0,doorZ+half,front-doorZ-half,false,0,soffit)
  glassRun(0,doorZ-half,2*half,false,2.8,soffit-2.8)
  wall(g,hallEnd,0,.24,front*2,soffit,'#864b37')
  for(const k of signs)glassRun(0,k*front,hallEnd,true,0,soffit)
  put(hallEnd+(east-hallEnd)/2,0,soffit/2,east-hallEnd,front*2,soffit,concrete,true)
  // A single continuous upper gallery, open over the helical stair.
  const sx=27,R=4.05,L=sx-R,U=sx+R
  function deck(x,z,w,d,label){
    put(x+w/2,z+d/2,(soffit+rise)/2,w,d,rise-soffit,'#928f88',true)
    room(f,x,z,w,d,label)
  }
  deck(west,-side,L-west,2*side,'Galeria')
  deck(U,-side,east-U,2*side,'Exposições')
  deck(L,-side,R*2,side-R,'')
  deck(L,R,R*2,side-R,'')
  const inner=1.62,outer=3.78
  // The lower flight faces incoming visitors from the west. Its upper end
  // runs south onto the west quadrant, clear of the lower approach.
  deck(L,0,R-inner,R,'Patamar')
  for(const k of signs){
    glassRun(west,k*side,east-west,true,rise,7.85)
    put((west+east)/2,k*side,12.57,east-west,.32,1.26,concrete,true)
    wall(f,k<0?west:east,0,.32,side*2,9.12,concrete)
  }
  // Guard the opening, leaving the top landing open to the south and west.
  for(const [x,z,w,d] of [[sx,-R,2*R,.065],[U,0,.065,2*R],
    [L,-R/2,.065,R],[sx+(R-inner)/2,R,R+inner,.065],[sx-inner,R/2,.065,R]]){
    put(x,z,rise+.55,w,d,1.1,'glass',true)
    put(x,z,rise+1.1,Math.max(.08,w),Math.max(.08,d),.065,dark)
  }
  const count=24,da=1.5*pi/count,mid=(inner+outer)/2
  for(let i=0;i<count;i++){
    const a=(i+.5)*da,h=rise*(i+1)/count
    const at=r=>[sx+r*Math.sin(a),r*Math.cos(a)]
    // Two radial bands approximate a wedge without blocking the inner turn.
    for(const r of [(inner+mid)/2,(mid+outer)/2]){
      const [x,z]=at(r)
      const width=2*(r+(outer-inner)/4)*Math.tan(da/2)
      const step=put(x,z,h-.108,width,mid-inner,.18,concrete,true,a)
      step.stair=true
      put(x,z,h-.009,width,mid-inner,.018,dark,false,a)
    }
    for(const r of [inner,outer]){
      const [x,z]=at(r)
      put(x,z,h+.51,.033,.033,1.02,dark,false,a)
      const span=2*r*Math.tan(da/2)
      put(x,z,h+1.02,span+.024,.055,.065,dark,false,a)
      put(x+span*.5*Math.cos(a),z-span*.5*Math.sin(a),h+1.02+rise/count/2,
        .047,.047,rise/count+.046,dark,false,a)
      blocks.push({x,z,y:h+.51,w:2*r*Math.tan(da/2),d:.05,h:1.02,a})
    }
  }
  // Exact tread outlines instead of overlapping room rectangles across the well.
  for(let i=0;i<count;i++){
    const at=(n,r)=>[sx+r*Math.sin(n*da),r*Math.cos(n*da)]
    const level=i===count-1?f:g
    level.footprints.push({kind:'step',points:[at(i,inner),at(i,outer),at(i+1,outer),at(i+1,inner)]})
  }
  mark(g,'up',sx-.8,mid,'stairs','Galeria',['1'])
  mark(f,'down',sx-mid,.72,'stairs','Recepção',['T'])
  // The helix has open landings. Mark its transitions at the clear
  // approach edge beyond the tread's nosing and the player's toe radius.
  const landingWidth=outer-inner
  g.doors.push([sx-.42,mid,0,landingWidth])
  f.doors.push([sx-mid,.42,landingWidth,0])
  // Flush contrasting strips mark each approach without a raised sill.
  put(sx-.42,mid,.014,.09,landingWidth,.006,white)
  put(sx-mid,.42,rise+.002,landingWidth,.004,white)
  // Low timber counter and millwork. No path into the back-of-house block.
  put(7,-.22,.51,6,.86,1.02,wood,true)
  put(7,-.22,1.05,6.18,.98,.06,white)
  g.furniture.push([7,-.22,6,.86])
  for(const x of [5.4,8.6]){
    put(x,-.22,1.23,.07,.09,.3,dark)
    put(x,-.22,1.43,.58,.075,.35,dark)
  }
  for(let i=0;i<19;i++)put(4.22+i*.31,.217,.51,.028,.028,.98,bronze)
  for(const [level,x,z] of [[g,16,-6],[f,15,5.8],[f,40,-6.3]]){
    for(const k of signs)put(x+k*1.01,z,level.y+.217,.1,.43,.434,dark)
    for(let i=-2;i<=2;i++)put(x,z+i*.11,level.y+.477,2.78,.1,.086,wood)
    blocks.push({x,z,y:level.y+.26,w:2.78,d:.54,h:.52,a:0})
    level.furniture.push([x,z,2.78,.54])
    seats.push([x,level.y,z])
  }
  // Temporary display screens, freestanding and clear of the glass.
  for(const x of [-57,-35,-12,8,43]){
    const z=x<0?Math.sign(x+36)*4:0
    wall(f,x,z,.24,7.2,3.2,white)
    for(const k of signs)for(let i=0;i<3;i++){
      put(x+k*.145,z-2.2+i*2.2,rise+1.62,.055,1.5,1.7,bronze)
      put(x+k*.18,z-2.2+i*2.2,rise+1.62,.02,1.38,1.58,['#965347','#41626a','#c7a455'][i])
      put(x+k*.2,z-2.2+i*2.2,rise+1.53,.022,.58,.96,white)
    }
  }
  // Repeated exposed concrete supports outside the glass.
  for(let i=0;i<=13;i++){
    const x=east-1.7-i*10
    for(const k of signs){
      const z=k*10.8
      for(const [end,h] of [[k*14.65,13.08],[k*7.7,soffit]]){
        braces.push([x,z,end,h])
        for(let j=0;j<Math.ceil(h/.48);j++){
          const dy=h/Math.ceil(h/.48),u=(j+.5)*dy/h
          blocks.push({x,z:z+(end-z)*u,y:u*h,w:.48,d:.64,h:dy,a:0})
        }
      }
      put(x,0,13.21,.48,29.8,.35,concrete)
    }
  }
  for(let i=-7;i<5;i++)for(const z of [-5,0,5]){
    const x=i*8+3
    if(x>0&&x<hallEnd&&Math.abs(x-sx)<R&&Math.abs(z)<R)continue
    if(x>hallEnd)continue
    put(x,z,soffit-.04,.31,.31,.065,LANTERN)
    lamps.push([x,soffit-.11,z])
  }
  for(let x=-73;x<east;x+=8){
    put(x,0,11.82,.18,22,.15,concrete)
    for(const z of [-6,6]){
      put(x,z,11.69,.16,6,.08,LANTERN)
      lamps.push([x,11.69,z])
    }
  }
  const leaves=signs.map(k=>({k,z:doorZ+k*half/2}))
  let ground,base,offset,slide=0,last=0
  function tick(){
    if(!offset||!G.player?.pos)return
    const now=performance.now(),p=G.player.pos
    if(now-last<5)return
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    const feet=p.y-offset.y-base
    const open=Math.abs(x)<4.6&&Math.abs(z-doorZ)<2.65&&feet>=-1.1&&feet<2.8
    const speed=Math.min(.12,(now-last)/1000)*3.6
    last=now
    slide=Math.max(0,Math.min(1,slide+(open?speed:-speed)))
    for(const leaf of leaves){
      leaf.z=doorZ+leaf.k*(half/2+(half+.04)*slide)
      if(leaf.group)leaf.group.position.z=leaf.z
      if(leaf.hit){
        const [a,b]=world(-.095,leaf.z)
        leaf.hit.x=a+offset.x;leaf.hit.z=b+offset.z
      }
    }
  }
  const inHall=(x,z)=>x>0&&x<hallEnd&&Math.abs(z)<front
  function tread(x,z){
    const r=Math.hypot(x-sx,z)
    if(r<inner||r>outer)return
    const u=(Math.atan2(x-sx,z)+2*pi)%(2*pi)
    if(u<1.5*pi)return rise*Math.min(count,1+Math.floor(u/da))/count
  }
  const onDeck=(x,z)=>x>=west&&x<=east&&Math.abs(z)<=side&&
    (Math.abs(x-sx)>=R||Math.abs(z)>=R||(x<=sx-inner&&z>=0))
  function levelAt(x,z,y){
    if(y<-.34||y>11.8)return
    const h=tread(x,z)
    if(h!=null&&Math.abs(y-h)<.55)return h>=rise-.1?f:g
    if(y<soffit)return inHall(x,z)?g:undefined
    return y>=rise-.2&&onDeck(x,z)?f:undefined
  }
  // Fade the slab to sampled terrain on the open sides of the pilotis.
  function paving(x,z){
    const [u,v]=world(x,z)
    const mix=Math.min(1,Math.max(0,-x/10))
    const sideBlend=Math.max(0,(Math.abs(z)-front)/(side-front))
    return base+(ground(u,v)-base)*Math.min(1,Math.max(mix,sideBlend))
  }
  // Trace all glazing on the same map plane, leaving the moving threshold clear.
  for(const p of panes){
    const level=p.y>=rise?f:g
    if(p.y-p.h/2>level.y+1.8)continue
    level.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [p.x+u*Math.max(.09,p.w)/2,p.z+v*Math.max(.09,p.d)/2])})
  }
  const walkBlocks=blocks.filter(p=>p.y-p.h/2<1.9)
  const obstacles=blocks.map(p=>{
    const a=Math.abs(Math.cos(p.a)),b=Math.abs(Math.sin(p.a))
    return [p.x,p.y-p.h/2,p.z,p.w*a+p.d*b,p.h,p.d*a+p.w*b]
  })
  const leafObstacles=leaves.map(l=>[-.095,0,l.z,.08,2.8,half])
  obstacles.push(...leafObstacles)
  // The upper deck spans the foyer and extends west over the pilotis.
  // Project all four corners once, in the same frame as the entry and slabs.
  const corners=[world(west,-side),world(west,side),world(east,-side),world(east,side)]
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),
    minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  const art={id,door,floorMapBounds,paved(px,pz,pad=0){
    const [x,z]=local(px,pz)
    return x>=west-pad&&x<=east+pad&&Math.abs(z)<=side+pad
  },entryId:id+'-pilotis',approach:11,pitch:-.04,wall(){},
    components:[{id:'foyer-glass',glass:true,lightSource:false},...lamps.map((position,i)=>({
      id:'lamp-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:position[1]>rise?'1':position[0]<0?null:'T',color:'#ffe7c8',control:'always',groupId:id}}))],
    splitContact:i=>edges[i],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x<west||x>east||Math.abs(z)>side){
        // Keep the attached school wing solid outside the fitted exhibition bar.
        let inside=false
        for(let i=0,j=rim.length-1;i<rim.length;j=i++){
          const [a,b]=rim[i],[u,v]=rim[j]
          if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
        }
        return inside
      }
      tick()
      return walkBlocks.some(p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)||
        leaves.some(p=>Math.abs(x+.095)<.04&&Math.abs(z-p.z)<half/2)
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(x<west||x>east||Math.abs(z)>side)return
      tick()
      // Only admit the adjoining riser relative to actual foot height.
      // A person below the return or its landing keeps the ground plane.
      const p=G.player?.pos
      if(p&&offset&&Math.hypot(px+offset.x-p.x,pz+offset.z-p.z)<1.2){
        const feet=p.y-offset.y-base,h=tread(x,z)
        if(h!=null&&Math.abs(feet-h)<=rise/count+.045)return base+h
        if(onDeck(x,z)&&Math.abs(feet-rise)<=.22)return base+rise
      }
      if(x>=-12&&x<=hallEnd)return paving(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      const level=levelAt(x,z,feet)
      if(!level)return
      leaves.forEach((l,i)=>{leafObstacles[i][2]=l.z})
      const room=level.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {name,plans,id:level.id,x,z,room:tread(x,z)!=null?'Escada':room?.name||'Galeria',planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,ctx){
      ground=ctx.ground;offset=ctx.offset
      // Support a level floor above the highest local DEM sample, not
      // just the door sample. Preserve the outside grade on all open edges.
      let high=ground(dx,dz)
      for(let a=0;a<=20;a++)for(let b=0;b<=10;b++){
        const [u,v]=world(hallEnd*a/20,front*(b/5-1))
        const h=ground(u,v)
        if(Number.isFinite(h))high=Math.max(high,h)
      }
      base=high+.095
      if(!ctx.store)return
      for(const p of blocks){
        const [u,v]=world(p.x,p.z),y=offset.y+base+p.y
        ctx.store.add(ctx.solid(u+offset.x,v+offset.z,p.w/2,p.d/2,yaw+p.a,
          y-p.h/2,y+p.h/2+(p.stair ? .018 : 0),p.stair?'smooth':'wall',
          p.stair?{stair:true,noGrip:true}:null))
      }
      for(const l of leaves){
        const [u,v]=world(-.095,doorZ+l.k*half/2),y=base+offset.y
        l.hit=ctx.store.add(ctx.solid(u+offset.x,v+offset.z,.04,half/2,yaw,y,y+2.8,'smooth',
          {sweepRadius:2.4,noGrip:true}))
        const [x,z]=world(-.095,l.z)
        l.hit.x=x+offset.x;l.hit.z=z+offset.z
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(!edges[i])return false
      if(i!==start)return true
      const y0=base??b.base
      b.doors.push({...door,y:y0})
      for(const p of pieces){
        const [u,v]=world(p.x,p.z)
        box(u,y0+p.y,v,p.w,p.h,p.d,yaw+p.a,p.col)
      }
      const root=new T.Group()
      root.position.set(ox,y0,oz);root.rotation.y=yaw
      parent.add(root)
      // Score the exterior paving in contrasting wave bands and continue
      // the dark polished floor through the threshold. No tile over the stair.
      const vertex=(x,z)=>{
        const [u,v]=world(x,z)
        return [u,(ground?paving(x,z):y0)+.012,v]
      }
      for(let i=0;i<60;i++){
        const a=-12+i*49/60,b=-12+(i+1)*49/60
        const line=(x,j)=>-side+2*side*j/28+(x<0?.29*Math.sin(x*.84)*Math.sin(j*pi/28):0)
        for(let j=0;j<28;j++){
          const paint=a<0?(j%2?'#aca89d':'#908d84'):(i+j)%2?'#494640':'#4b4944'
          quad(vertex(a,line(a,j)),vertex(a,line(a,j+1)),vertex(b,line(b,j+1)),vertex(b,line(b,j)),paint)
        }
      }
      const glass=new T.MeshStandardMaterial({color:0xb1d5d9,roughness:.18,
        opacity:.2,transparent:true,side:T.DoubleSide,depthWrite:false})
      const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
      const sheets=new T.InstancedMesh(plane,glass,panes.length)
      const matrix=new T.Matrix4()
      panes.forEach((p,i)=>{
        matrix.makeRotationY(p.w<p.d?pi/2:0)
        matrix.scale(new T.Vector3(Math.max(p.w,p.d),p.h,1))
        sheets.setMatrixAt(i,matrix.setPosition(p.x,p.y,p.z))
      })
      sheets.userData.lightSource=false;sheets.onBeforeRender=tick;root.add(sheets)
      const cement=new T.MeshStandardMaterial({color:concrete,roughness:.91})
      const supports=new T.InstancedMesh(cube,cement,braces.length)
      braces.forEach(([x,z,end,h],i)=>{
        matrix.makeRotationX(Math.atan2(end-z,h))
        matrix.scale(new T.Vector3(.48,Math.hypot(h,end-z),.64))
        supports.setMatrixAt(i,matrix.setPosition(x,h/2,(z+end)/2))
      })
      root.add(supports)
      const metal=new T.MeshStandardMaterial({color:dark,roughness:.37})
      for(const leaf of leaves){
        const group=leaf.group=new T.Group()
        group.position.set(-.095,0,leaf.z);root.add(group)
        const panel=new T.Mesh(plane,glass)
        panel.rotation.y=pi/2;panel.position.y=1.4;panel.scale.set(half-.09,2.67,1);group.add(panel)
        const bar=(z,y,d,h)=>{
          const m=new T.Mesh(cube,metal)
          m.position.set(0,y,z);m.scale.set(.073,h,d);group.add(m)
        }
        for(const k of signs){
          bar(k*(half-.045)/2,1.4,.045,2.8)
          bar(0,1.4+k*1.3675,half,.065)
        }
        bar(-leaf.k*.48,1.13,.035,.58)
      }
      for(const [x,y,z] of [[1,3.42,doorZ],[25,3.42,1],[34,9,3]]){
        const bulb=new T.PointLight(0xffedd4,y>5?32:16,y>5?10:7,2)
        bulb.position.set(x,y,z);root.add(bulb)
      }
      if(offset)for(const [x,y,z] of seats){
        const [u,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(u,y0+y,v),offset)
      }
      sheets.addEventListener('dispose',()=>{
        plane.dispose();cube.dispose();glass.dispose();metal.dispose();cement.dispose()
      })
      return true
    }
  }
  return art
}

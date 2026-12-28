// map-ref: q7864026-fowler-main
// UCLA Fowler Museum, Q7864026. Public route study 2026-12-28.
// 2020-10-28 UC seismic report p5: aerial, entry elevation and survey origin.
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/FOWLERMUSM.pdf#page=5
// https://fowler.ucla.edu/wp-content/uploads/2025/09/Fowler-Map-Card-scaled.jpeg
// https://fowler.ucla.edu/visit/ Wilson Plaza ramp to lobby and main exhibition floor.
// https://wp.dailybruin.com/images/2021/07/web.news_.fowlerreopening.JJ_.jpg
// https://onthegrid.city/imager/s3_amazonaws_com/onthegrid.city/assets/grid/los-angeles/westwood/fowler-museum/2016-03-05-01.03.08_299006722e285f47655d17d1c9136337.jpg
// https://fowler.ucla.edu/wp-content/uploads/2023/07/Courtyard-1-scaled.jpg
// https://fowler.ucla.edu/wp-content/uploads/2023/07/Courtyard-2-scaled.jpg
// https://fowler.ucla.edu/venue-rental/ Davis Courtyard, not the private Goldenberg Terrace.
// High confidence exterior, court, plaza path. OpenFreeMap 20261220, OSM contributors.
// No dimensioned interior sheet. West circulation, bay choice, fixtures, hinge
// motion and furniture placement estimated. No other levels or gallery shortcuts.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='Q7864026',name='Fowler Museum at UCLA'
const brick='#a25d49',sand='#e1caa4',cream='#f3ead8',metal='#424d4d',oak='#835439'
const sides=[-1,1]

export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6540)return
  const [cx,cz]=frame.position(34.07293982,-118.44317091)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim.length!==2||b.rim[0].length!==20||b.rim[1].length!==4)continue
    const [outer,hole]=b.rim.map(r=>r.map(([x,z])=>[x-cx,z-cz]))
    const near=([x,z],u,v)=>Math.hypot(x-u,z-v)<.6
    if(!near(outer[6],-19.61,16.09)||!near(outer[7],-19.11,8.18)||
      !near(outer[8],-35.93,8.18)||!near(hole[1],-6.25,-5.67)||!near(hole[3],6.11,6.69))continue
    const art=museum(cx,cz,outer,hole)
    Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',pitched:false,
      unknown:false,colour:brick,tile:'#ae705d'})
    return
  }
}

function museum(cx,cz,outer,hole){
  const [left,north]=hole[1],[right,south]=hole[3]
  const [west,start]=outer[8],end=outer[6][1],mid=(north+south)/2,axis=(left+right)/2
  const entry=start+2.07,front=outer[7][0]+(outer[6][0]-outer[7][0])*(entry-start)/(end-start)
  const door={x:cx+front,z:cz+entry,length:2,primary:true,normal:-Math.PI/2}
  const rooms=[],doors=[],features=[],footprints=[],obstacles=[],pieces=[],hits=[],glass=[],lights=[],leaves=[]
  const plan={building:id,id:'G',floorLabel:'Main exhibition floor',revision:1,y:0,estimated:true,
    partial:true,rooms,doors,features,footprints,furniture:[],windows:[],obstacles,source:'https://fowler.ucla.edu/visit/'}
  const plans=[plan],join=-12.2
  function space(key,label,x,z,u,v,kind='hall'){
    rooms.push({id:key,name:label,x,z,w:u-x,d:v-z,kind,estimated:true})
  }
  space('lobby','Fowler Lobby',front,start,join,end)
  space('west','West passage',join,north,left,end)
  space('davis','Elizabeth and W. Thomas Davis Courtyard',left,north,right,south,'room')
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  features.push({id:'wilson',name:'Wilson Plaza',kind:'exit',x:front,z:entry,to:[],outdoors:true,publicEntry:true},
    {id:'desk',name:'Reception',kind:'service',x:join-1.4,z:13,to:[],estimated:true})
  function add(x,z,y,w,h,d,color,kind){
    const p={x,z,y,w,h,d,color}
    if(color==='glass')glass.push(p)
    else pieces.push(p)
    if(!kind)return
    hits.push(p)
    if(kind==='slab'||y-h/2>1.85)return
    obstacles.push([x,y-h/2,z,w,h,d])
    footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  function partition(x,z,w,d,h=4.5,color=cream){
    add(x,z,h/2,w,h,d,color,'partition')
  }
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    add(x,z,-.12,r.w,.24,r.d,r.id==='davis'?'#a79787':'#bd9f7d','slab')
    if(r.id!=='davis')add(x,z,4.62,r.w,.24,r.d,cream,'slab')
    for(let n=1;n<r.d;n++)add(x,r.z+n,.002,r.w,.004,.016,'#867361')
  }
  // Lobby and west passage. A full-height partition closes the unstudied wing.
  partition((front+join)/2,start+.09,join-front,.18)
  partition((front+left)/2,end-.09,left-front,.18)
  partition((join+left)/2,north+.09,left-join,.18)
  partition(left-.09,(end+south)/2,.18,end-south)
  partition(join+.09,(north+start)/2,.18,start-north)
  for(const [a,b] of [[start,entry-1.23],[entry+1.23,end]])partition(join,(a+b)/2,.2,b-a)
  add(join,entry,3.7,.2,1.6,2.46,cream,'partition')
  doors.push([join,entry,0,2.46])
  // Reception beside the clear eastward sight line.
  add(join-1.42,13.66,.51,2.45,1.02,.87,oak,'furniture')
  add(join-1.42,13.66,1.06,2.54,.08,.95,sand)
  for(let i=0;i<14;i++)add(join-2.54+i*.17,13.21,.51,.037,.94,.035,'#573827')
  add(join-1.12,13.72,1.28,.45,.36,.09,metal)
  const seats=[-2.85,3.86]
  for(const z of seats){
    add(join+.8,z,.26,.55,.52,2.14,oak,'furniture')
    for(let i=-2;i<=2;i++)add(join+.8+i*.106,z,.515,.09,.03,2.12,sand)
  }
  // Each glazed pair shares one hinge line with the matching wall break.
  function gate(x,z,lo,hi,outside){
    doors.push([x,z,0,2])
    const jamb=outside?1.48:1.38
    for(const k of sides){
      add(x,z+k*(1+jamb)/2,1.17,.035,2.34,jamb-1,'glass','partition')
      for(const shift of [1,jamb])partition(x,z+k*shift,.16,.06,2.34,metal)
      // M and route planning show the open pose. Live solids follow the swing.
      const hinge=z+k
      obstacles.push([x+.5,0,hinge,1,2.34,.088])
      footprints.push({kind:'partition',points:[[x,hinge-.044],[x+1,hinge-.044],
        [x+1,hinge+.044],[x,hinge+.044]]})
      leaves.push({x,z,k,turn:0})
    }
    add(x,z,2.39,.19,.1,2*jamb,metal,'partition')
    // Arched transom and alternating stone voussoirs.
    for(let i=0;i<24;i++){
      const u=(i+.5)/12-1,top=2.44+1.3*Math.sqrt(1-u*u),w=jamb/12
      add(x,z+u*jamb,(2.44+top)/2,.035,top-2.44,w,'glass')
      add(x,z+u*jamb,(4.5+top)/2,.29,4.5-top,w,brick)
      add(x,z+u*jamb,top+.09,.37,.18,w,i%4?sand:brick)
    }
    for(const [a,b] of [[lo,z-jamb],[z+jamb,hi]]){
      if(outside)partition(x,(a+b)/2,.36,b-a,4.5,brick)
      else{
        const pitch=(b-a)/2
        for(let i=0;i<2;i++){
          const c=a+(i+.5)*pitch
          for(const k of sides)partition(x,c+k*(pitch-.2)/2,.28,.2,4.5,sand)
          partition(x,c,.3,pitch-.4,.48,brick)
          add(x,c,1.85,.045,2.74,pitch-.4,'glass','partition')
          add(x,c,3.86,.3,1.28,pitch-.4,brick,'partition')
          plan.windows.push([x,c,0,pitch-.4])
        }
      }
    }
  }
  gate(front,entry,start,end,true)
  gate(left,mid,north,south,false)
  // Court central basin, tile lip and low fountain. Leave the perimeter open.
  add(axis,mid,.21,3.5,.42,3.5,'#39637b','furniture')
  for(const k of sides){
    add(axis+k*1.64,mid,.47,.22,.1,3.5,sand)
    add(axis,mid+k*1.64,.47,3.06,.1,.22,sand)
  }
  for(const [y,w,h] of [[.54,.72,.24],[.93,.26,.54],[1.25,1.08,.1],[1.38,.18,.16]])
    add(axis,mid,y,w,h,w,'#96804a')
  for(const x of [left+1.24,right-1.24])for(const z of [north+1.24,south-1.24]){
    add(x,z,.41,1.18,.82,1.18,sand,'furniture')
    add(x,z,1.16,.16,.68,.16,oak)
    for(let i=0;i<4;i++)add(x,z,1.46+i*.19,1.72-i*.34,.24,1.75-i*.31,i%2?'#517448':'#335742')
  }
  for(const z of [north+.14,south-.14])for(let n=0;n<5;n++){
    const x=left+1.22+n*2.47
    add(x,z,1.78,2.13,3.1,.13,'#604f44')
    for(const k of sides)add(x+k*1.11,z,1.83,.1,3.36,.22,sand)
    add(x,z,3.46,2.32,.18,.23,sand)
  }
  for(const [x,z] of [[front+2,entry],[join-1.5,12.25],[join+3,entry],[join+3,5],[join+3,0]]){
    add(x,z,4.43,.5,.14,.42,metal)
    add(x,z,4.345,.4,.03,.33,LANTERN)
    lights.push([x,4.3,z])
  }
  // Brick and cream bands on the west approach. The full-height masonry
  // behind the portal is cut on the original edge, not masked with glass.
  for(const k of sides)add(front-.23,entry+k*1.57,2.25,.18,4.5,.18,sand)
  add(front-.25,entry,4.18,.18,.48,3.32,sand)
  for(let n=0;n<3;n++)add(west+3.5+n*4.8,start+.11,2.54,.86,.18,.22,LANTERN)
  for(let i=0;i<21;i++){
    const t=i*2*Math.PI/21
    add(front-.19,entry+.67*Math.cos(t),5.57+.67*Math.sin(t),.2,.2,.2,cream)
  }
  for(const h of [7.1,10.6])add(front-.16,(start+end)/2,h,.12,.15,end-start,sand)
  let floor,terrain,origin,last=0
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    for(const leaf of leaves){
      const {x,z,k,hit,mesh}=leaf
      const near=Math.abs(p.x-origin.x-cx-x)<3&&Math.abs(p.z-origin.z-cz-z)<1.85&&Math.abs(p.y-origin.y-floor)<3
      const target=near?Math.PI/2:0
      leaf.turn+=Math.max(-4*dt,Math.min(4*dt,target-leaf.turn))
      const angle=-k*leaf.turn
      const a=x+.5*Math.sin(leaf.turn),b=z+k*(1-.5*Math.cos(leaf.turn))
      if(mesh){mesh.position.set(a,0,b);mesh.rotation.y=angle}
      if(hit){
        hit.x=cx+origin.x+a;hit.z=cz+origin.z+b
        hit.c=Math.cos(angle);hit.s=Math.sin(angle)
      }
    }
  }
  const groundHits=hits.filter(p=>p.y+p.h/2>.1&&p.y-p.h/2<1.85)
  function approach(x,z){
    if(x<west-.001||x>front+.001||Math.abs(z-entry)>1.861)return
    return floor+(terrain(cx+west,cz+z)-floor)*(front-x)/(front-west)
  }
  function upper(b,{x,z,u,v,quad,top},edge){
    const base=floor??b.base,y=base+4.5
    quad([x,top,z],[u,top,v],[edge,y,v],[edge,y,z],brick)
    quad([edge,base,z],[edge,base,v],[edge,base-9,v],[edge,base-9,z],brick)
  }
  const art={id,entryId:id+'-west',approach:12,door,plans,wall(){},
    components:lights.map((position,i)=>({id:id+'-light-'+i,glass:false,lightSource:true,
      light:{kind:'downlight',position,floorId:'G',color:'#ffe8c9',control:'always',groupId:id}})),
    splitContact:i=>i===6,
    innerRingArt:{
      splitContact:i=>i===1,
      drawElevation(b,k){
        if(k.i!==1)return false
        upper(b,k,cx+left)
        return true
      }
    },
    walkAt(px,pz){
      if(floor==null)return
      const x=px-cx,z=pz-cz
      if(locate(x,z))return floor
      return approach(x,z)
    },
    blockedAt(px,pz){
      const x=px-cx,z=pz-cz
      if(Math.abs(x)>40||Math.abs(z)>36)return false
      update()
      if(groundHits.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      if(leaves.some(({hit})=>{
        if(!hit)return false
        const a=px+origin.x-hit.x,b=pz+origin.z-hit.z
        return Math.abs(a*hit.c-b*hit.s)<.044&&Math.abs(a*hit.s+b*hit.c)<.5
      }))return true
      if(locate(x,z)||x<=front&&x>=west&&Math.abs(z-entry)<1.86)return false
      let inside=false
      for(let i=0,j=outer.length-1;i<outer.length;j=i++){
        const [a,b]=outer[i],[u,v]=outer[j]
        if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
      }
      return inside
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const x=px-cx,z=pz-cz,r=locate(x,z)
      const feet=y+terrain(door.x,door.z)-floor
      if(!r||x<=front||feet<-.38||feet>3.5)return
      return {name,plans,id:'G',room:r.name,x,z,planAngle:0,obstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground;origin=offset
      floor=Math.max(b.base,...rooms.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>
        [r.z,r.z+r.d].map(z=>ground(cx+x,cz+z)))))+.06
      if(!store)return
      const y=offset.y+floor
      // Match the approach surface without a flat collision lid over the low end.
      store.add(solid(cx+offset.x+(west+front)/2,cz+offset.z+entry,(front-west)/2,1.86,0,
        -Infinity,y,'roof',{sampleTop:(x,z)=>offset.y+(approach(x-cx-offset.x,z-cz-offset.z)??floor)}))
      for(const p of hits)store.add(solid(cx+offset.x+p.x,cz+offset.z+p.z,p.w/2,p.d/2,0,
        y+p.y-p.h/2,y+p.y+p.h/2,'smooth',{noGrip:true}))
      for(const leaf of leaves)leaf.hit=store.add(solid(cx+offset.x+leaf.x,cz+offset.z+leaf.z+leaf.k*.5,
        .044,.5,0,y,y+2.34,'smooth',{sweepRadius:1.6,noGrip:true}))
    },
    drawElevation(b,k){
      if(k.i!==6)return false
      const {box,quad,T,parent}=k,base=floor??b.base
      upper(b,k,cx+front)
      b.doors.push({...door,y:base})
      for(const p of pieces)box(cx+p.x,base+p.y,cz+p.z,p.w,p.h,p.d,0,p.color)
      if(terrain){
        const at=(i,j)=>{
          const x=west+(front-west)*i/24,z=entry+j*.465
          return [cx+x,approach(x,z)??base,cz+z]
        }
        for(let i=0;i<24;i++)for(let j=-4;j<4;j++)
          quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),i%4===0||j===-4||j===3?brick:sand)
      }
      const root=new T.Group()
      root.position.set(cx,base,cz)
      parent.add(root)
      const geo=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:0x89abb1,opacity:.23,transparent:true,depthWrite:false,roughness:.2})
      const rail=new T.MeshStandardMaterial({color:metal})
      function mount(group,x,y,z,w,h,d,material){
        const obj=new T.Mesh(geo,material)
        obj.position.set(x,y,z);obj.scale.set(w,h,d)
        obj.userData.glass=material===pane
        obj.userData.lightSource=false
        group.add(obj)
        return obj
      }
      const sheets=new T.InstancedMesh(geo,pane,glass.length)
      glass.forEach((p,n)=>sheets.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.d).setPosition(p.x,p.y,p.z)))
      sheets.userData.glass=true
      sheets.userData.lightSource=false
      sheets.onBeforeRender=update
      root.add(sheets)
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        group.position.set(leaf.x,0,leaf.z+.5*leaf.k)
        root.add(group)
        mount(group,0,1.17,0,.025,2.23,.9,pane)
        for(const k of sides)mount(group,0,1.17,.475*k,.078,2.34,.05,rail)
        for(const h of [.055,.98,2.285])mount(group,0,h,0,.08,.11,.9,rail)
      }
      update()
      if(origin)for(const z of seats)addBench(parent,new T.Matrix4().makeRotationY(Math.PI/2)
        .scale(new T.Vector3(2.14/2.78,1,1)).setPosition(cx+join+.8,base,cz+z),origin)
      for(const i of [0,3]){
        const light=new T.PointLight(0xffe8c9,14,8,2)
        light.position.set(...lights[i])
        light.userData.lightSource=true
        root.add(light)
      }
      sheets.addEventListener('dispose',()=>{geo.dispose();pane.dispose();rail.dispose()})
      return true
    }}
  return art
}

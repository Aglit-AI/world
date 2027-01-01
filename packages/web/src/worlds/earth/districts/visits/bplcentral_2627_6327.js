// map-ref: bplcentral-kittredge-1
// Central Branch, 2090 Kittredge Street. OpenStreetMap contributors via
// OpenFreeMap 20261220_080001_pt 14/2627/6327. North is DOWN on sheet 2.
// Noll & Tam, 29 March 2019 plan (May 1 trustees packet, p8, existing p7).
// https://www.berkeleypubliclibrary.org/sites/default/files/files/inline/2019_05_01_bolt_agenda_packet.pdf#page=8
// https://www.berkeleypubliclibrary.org/central-library-space-improvement-project-update-january-2020
// https://www.berkeleypubliclibrary.org/topics/berkeley-history/berkeley-public-library-history/central-library
// https://www.berkeleypubliclibrary.org/locations/central-library-commons
// https://www.berkeleypubliclibrary.org/locations/central-teen-room
// https://www.nollandtam.com/portfolio/berkeley_central_public_library
// https://www.nollandtam.com/sites/default/files/styles/full_rectangle/public/projects/images/BCL06_photo.jpg?itok=kCRA1X7f
// https://www.nollandtam.com/sites/default/files/styles/full_rectangle/public/projects/images/BCL05_photo.jpg?itok=WqAs_0QC
// https://livedoor.blogimg.jp/madoatberkeley/imgs/f/a/fa694145dc2ba5f28b70.jpg
// Historic steps are NOT the accessible entrance. Three paired openings
// under the glazed canopy lead through a second bank into browsing.
// 0.072 m/px estimated from the 51.1 m historic edge and 10.1 m lobby.
// Estimated door travel, structure heights, fixtures and finish colors.
// Public 1F excerpt. No upper floors, staff rooms, Friends' Store,
// lateral stair/lift access, toilets or continuation past the west stacks.
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../../../characters/look/palette.js'
import {bindReadingSlab} from '../terrain.js'

const id='bplcentral',name='Berkeley Public Library · Central Library'
const source='https://www.berkeleypubliclibrary.org/sites/default/files/files/inline/2019_05_01_bolt_agenda_packet.pdf#page=8'
const ringRef=[[-40.66,-13.5],[-35.01,20.44],[-64.23,25.15],[-69.42,-5.96],[-43.02,-10.21],[-43.49,-12.56],[-46.32,-12.09],[-51.03,-40.85],[-38.78,-43.2],[-38.78,-41.32],[-28.88,-43.2],[-30.76,-53.1],[19.68,-61.12],[23.92,-33.78],[-41.61,-22.93],[-39.72,-13.5]]
const cream='#eee7d9',oak='#915633',amber='#c88b53',dark='#49372f',blue='#426271'
const pewter='#8a9997',stone='#bdc8b8',ink='#2f4045',glass='glass'
const left=-54.6,right=4.7,rear=16.7,corner=-5.7,north=-9.4
const bays=[-3.1,0,3.1],half=.88,shift=.96,deep=13.3
const palette=['#87473b','#435862','#bea366','#356158','#dfcda0','#6d5263']
function inside(x,z,ring){
  let yes=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}
// Reference details only. BCL05 shows wood-framed bays and bronze-banded
// lamps. BCL06 shows the Commons pier caps, framed soffit and strip lights.
// The library's design views also show the paired beam and panel rhythms:
// https://www.berkeleypubliclibrary.org/sites/default/files/placestogatherandlearn.jpg
// https://www.berkeleypubliclibrary.org/sites/default/files/resize/comfortablespaces-800x450.jpg
// Original procedural bindings and grain, with no borrowed image assets.
// One atlas and one mesh for all shelf runs, joinery and service headings.
function casework(T,root,faces,pendants){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const ctx=canvas.getContext('2d')
  let seed=2090
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const rect=(x,y,w,h,color)=>{
    ctx.fillStyle=color
    ctx.fillRect(x,y,w,h)
  }
  rect(0,0,1024,1024,'#36251f')
  const colors=['#344259','#a54733','#315b54','#d6c3a3','#694135','#567d8e','#b38445',
    '#252d35','#725071','#ece3cf','#4f6242','#872d39','#3c526b','#a76c52','#acaba0']
  for(let row=0;row<10;row++){
    const foot=row*64+61
    for(let x=0;x<1024;){
      const w=5+Math.floor(rnd()*10),h=36+Math.floor(rnd()*23),y=foot-h
      const color=colors[Math.floor(rnd()*colors.length)]
      rect(x,y,w-1,h,color)
      rect(x,y,1,h,'#ffffff52')
      rect(x+w-2,y,1,h,'#0b0a0a65')
      rect(x+1,y+1,w-3,1,'#fff6d375')
      const foil=rnd()<.4?'#f3ce82':'#f7f2e0'
      if(rnd()<.4)rect(x+1,y+4,w-3,1,foil)
      const n=3+Math.floor(rnd()*6)
      for(let j=0;j<n;j++)rect(x+Math.floor(w/2)-1,y+7+j*2,1+Math.floor(rnd()*3),1,foil)
      if(rnd()<.85){
        rect(x+1,foot-10,w-3,8,'#eee9d9')
        rect(x+2,foot-9,w-5,1,'#49463d')
        rect(x+2,foot-7,2,1,'#59564b')
        rect(x+1,foot-4,w-3,2,rnd()<.55?'#cd9250':'#83a199')
      }
      x+=w+(rnd()<.048?5:0)
    }
    rect(0,foot-2,1024,4,'#1e110e61')
  }
  rect(0,640,1024,256,'#905d3e')
  for(let j=0;j<1800;j++){
    const x=rnd()*1024,y=641+rnd()*251
    rect(x,y,20+rnd()*240,.5+rnd(),rnd()<.45?'#58271235':'#fcc48a33')
  }
  for(const [i,title] of ['INFORMATION','SELF CHECKOUT','MEDIA','TEEN ROOM'].entries()){
    const x=i*256
    rect(x,896,256,128,'#304e55')
    rect(x+7,912,242,3,'#deb577')
    ctx.fillStyle='#fff4de'
    ctx.font='bold 26px sans-serif'
    ctx.textAlign='center'
    ctx.fillText(title,x+128,972,225)
  }
  const points=[],uv=[],indices=[]
  for(const [x,d,y,w,h,nx,nz,tile] of faces){
    const base=points.length/3
    const books=tile===0,wood=tile===1
    const width=books?Math.min(1018,Math.round(w*208)):wood?940:248
    const left=books?3+Math.floor((1018-width)*rnd()):wood?12:(tile-2)*256+4
    const top=books?Math.floor(rnd()*10)*64+1:wood?646:900
    const height=books?61:wood?243:120
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      points.push(x+(u-.5)*nz*w,y+(v-.5)*h,-d-(u-.5)*nx*w)
      uv.push((left+u*width)/1024,1-(top+(1-v)*height)/1024)
    }
    indices.push(base,base+1,base+2,base,base+2,base+3)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const finish=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x565656})
  root.add(new T.Mesh(geometry,finish))
  // Tiered opal glass and bronze bands share one pair of instanced batches.
  const profile=new T.CylinderGeometry(1,1,1,20)
  const mounts=[]
  for(const [material,rings] of [
    [new T.MeshStandardMaterial({color:0x62452c,roughness:.42,metalness:.22}),
      [[.13,3.335,.055],[.026,3.195,.27],[.229,3.064,.066],[.222,2.959,.036],[.161,2.882,.027]]],
    [new T.MeshBasicMaterial({color:0xffebbf}),[[.207,3.004,.085],[.149,2.922,.075]]]
  ]){
    const batch=new T.InstancedMesh(profile,material,pendants.length*rings.length)
    let i=0
    for(const [x,d] of pendants)for(const [r,y,h] of rings)
      batch.setMatrixAt(i++,new T.Matrix4().makeScale(r,h,r).setPosition(x,y,-d))
    root.add(batch)
    mounts.push(batch)
  }
  return ()=>{
    geometry.dispose()
    map.dispose()
    finish.dispose()
    profile.dispose()
    for(const batch of mounts)batch.material.dispose()
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [ox,oz]=frame.position(37.8678,-122.2684),scale=frame.span/1930.93187274
  const candidates=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length!==ringRef.length||Math.hypot(b.x-ox,b.z-oz)>105)continue
    const idx=ringRef.map(([u,v])=>r.findIndex(([x,z])=>Math.hypot(x-ox-u*scale,z-oz-v*scale)<.38))
    if(idx.includes(-1))continue
    const dir=(idx[1]-idx[0]+r.length)%r.length
    if((dir===1||dir===r.length-1)&&idx.every((n,k)=>n===(idx[0]+dir*k)%r.length))
      candidates.push({b,cell,idx,dir})
  }
  if(candidates.length!==1)return
  const [{b,cell,idx,dir}]=candidates
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
  const r=idx.map(k=>b.rim[0][k]),dx=(r[9][0]+r[10][0])/2,dz=(r[9][1]+r[10][1])/2
  const angle=Math.atan2(r[12][1]-r[11][1],r[11][0]-r[12][0]),c=Math.cos(angle),s=Math.sin(angle)
  const world=(x,z)=>[dx+x*c+z*s,dz+z*c-x*s]
  const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c]
  const edge=k=>idx[dir===1?k:(k+1)%r.length]
  const art=library(world,local,angle,edge,b.rim.map(path=>path.map(p=>local(...p))))
  // One slab painted on the existing road mesh as far as the parallel
  // footway. The mapped walk crosses the door normal about 13 m out.
  const path=[world(-4.42,0),world(4.42,0),world(4.42,deep),world(-4.42,deep)]
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  const box={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},...box})
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>(x>=box.x0&&x<=box.x1&&z>=box.z0&&z<=box.z1&&inside(x,z,path))||previous?.(x,z)||false
  Object.assign(b,handmade,{name,anchor:art.door,kind:'library',campusArt:art,unknown:false,
    shape:'flat',height:18.6,levels:5,pitched:false,colour:stone,tile:'#777770'})
}
function library(world,local,angle,edge,rings){
  const [dx,dz]=world(0,0)
  const door={x:dx,z:dz,normal:angle,length:2*half,primary:true,id:id+'-main'}
  const rooms=[],features=[],doors=[],windows=[],footprints=[],fixed=[]
  const plan={id:'1',building:id,floorLabel:'1',y:0,partial:true,estimated:true,revision:3,
    rooms,features,doors,glazingLines:windows,footprints,obstacles:fixed,furniture:[],source}
  const plans=[plan],pieces=[],blocks=[],panes=[],leaves=[],lights=[],seats=[]
  const room=(key,label,a,b,u,v,kind='room')=>rooms.push({id:key,name:label,x:a,z:-v,w:b-a,d:v-u,kind})
  room('lobby','Lobby',-4.7,right,0,4.35,'hall')
  room('browse','Browsing',-9.2,right,4.35,11,'hall')
  room('media','Media',-9.2,right,11,rear)
  room('desk','Information and checkout',-23.7,-9.2,4.35,12.6,'hall')
  room('holds','Holds',-23.7,-18.6,12.6,rear)
  room('teen','Teen Room',-23.7,corner,north,4.35)
  room('commons','The Commons',-35.7,-23.7,north,rear,'hall')
  room('reading','Reading Room',left,-35.7,north,rear)
  // Setbacks at the vestibule flank and closed circulation office.
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w+.0001&&z>=r.z&&z<=r.z+r.d+.0001)
  function add(x,d,y,w,h,t,color,block=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color===glass)panes.push(p)
    else pieces.push(p)
    if(block)blocks.push(p)
  }
  const wall=(x,d,w,t,h=3.65,color=cream)=>add(x,d,h/2,w,h,t,color,true)
  const gap=(x,d,w,side=false)=>doors.push([x,-d,side?0:w,side?w:0])
  const service=(key,title,x,d)=>features.push({id:key,name:title,x,z:-d,kind:'service',to:[]})
  const cut=[[left,right,0,rear],[left,corner,north,0]]
  for(const [a,b,u,v] of cut){
    add((a+b)/2,(u+v)/2,-.11,b-a,.22,v-u,'#c6bba6')
    add((a+b)/2,(u+v)/2,3.8,b-a,.30,v-u,cream)
  }
  for(let k=0;k<17;k++)add(left+(.5+k)*1.11,3.65,.004,1.104,.008,rear-north,'#d7be96')
  for(const x of [-33,-31,-29])add(x,4.7,.009,.67,.016,18,x===-31?'#8a8f79':'#c8b66c')
  wall(left,3.65,.22,rear-north)
  wall(right,8.35,.2,rear)
  wall((left+right)/2,rear,right-left,.24)
  wall((left+corner)/2,north,corner-left,.21)
  wall(corner,(north+4.35)/2,.2,4.35-north)
  wall(-5.2,2.175,1,4.35)
  // Staff circulation office beyond checkout.
  wall(-13.9,14.65,9.4,4.1)
  // Three exterior pairs, three inner pairs. Adjacent pockets slide on
  // separate tracks so the leaves cannot intersect in the open position.
  // Shorter outward track at the end jambs. Leave the fitted bay centers
  // and both banks of glass in place. The exterior trim starts at 4.535.
  const travel=(bay,k)=>bay*k>0?.53:shift
  const stop=(bay,k,f)=>bay+k*(half/2+travel(bay,k)*f)
  const aperture=bay=>{
    const lo=bay-Math.min(half,travel(bay,-1))
    const hi=bay+Math.min(half,travel(bay,1))
    return [(lo+hi)/2,hi-lo]
  }
  for(const d of [0,4.35]){
    let start=-4.7
    for(const bay of bays){
      const w=bay-half-start,x=start+w/2
      add(x,d,1.32,w,2.64,.055,glass,true)
      windows.push([start,-d,bay-half,-d])
      const [center,width]=aperture(bay)
      gap(center,d,width)
      if(!d)features.push({id:bay?id+'-entry-'+bay:door.id,name:'Kittredge Street · '+(bay<0?'east bay':bay>0?'west bay':'center bay'),kind:'exit',publicEntry:true,outdoors:true,x:center,z:0,to:[]})
      for(const k of [-1,1]){
        add(bay+k*(half+.025),d,1.32,.05,2.64,.13,pewter)
        leaves.push({bay,k,x:stop(bay,k,1),z:-d-(bay===0?.14:.24),w:half,t:.06,y:1.3,h:2.6})
      }
      start=bay+half
    }
    add((start+4.7)/2,d,1.32,4.7-start,2.64,.055,glass,true)
    windows.push([start,-d,4.7,-d])
    add(0,d,2.71,9.4,.22,.45,pewter,true)
    add(0,d,3.22,9.4,.8,.07,glass)
    add(0,d,3.635,9.4,.03,.15,pewter)
    for(let k=-3;k<=3;k++)add(k*1.55,d,3.24,.07,.88,.15,pewter)
  }
  for(const [a,b] of [[-23.7,-18.3],[-15.5,corner]]){
    add((a+b)/2,4.35,1.8,b-a,3.6,.065,glass,true)
    for(let k=a;k<=b;k+=1.2)add(k,4.35,1.8,.06,3.6,.11,ink)
    windows.push([a,-4.35,b,-4.35])
  }
  // Frame the existing Teen Room opening and tie both glazed runs
  // into the ceiling. The jamb faces finish at the clear opening.
  for(const x of [-18.34,-15.46])add(x,4.35,1.8,.08,3.6,.122,ink)
  add((-23.7+corner)/2,4.35,3.618,corner+23.7,.064,.137,ink)
  add(-16.9,4.35,3.51,2.8,.152,.119,oak)
  gap(-16.9,4.35,2.8)
  wall(-23.7,(north+4.35)/2,.18,4.35-north)
  for(const [u,v] of [[north,-2.7],[.1,4.3],[7.3,13.2],[15.5,rear]])
    wall(-35.7,(u+v)/2,.29,v-u)
  for(const [a,b] of [[-2.7,.1],[4.3,7.3],[13.2,15.5]])gap(-35.7,(a+b)/2,b-a,true)
  for(const [x,d,w,h] of [[-23.7,8.4,8.1,1],[-9.2,8.4,8.1,1],[-21.15,12.6,5.1,0],[-2.25,11,13.9,0]])gap(x,d,w,!!h)
  for(const x of [-32.2,-28.6])for(const d of [.55,4,10.6]){
    wall(x,d,.73,.73,3.68,'#85847c')
    add(x,d,3.45,.99,.36,.99,pewter)
  }
  // Service and media aisles leave the continuous cross-route at d=6.
  wall(-12,8.8,3.6,1.05,1.04,oak)
  add(-12,8.8,1.08,3.74,.08,1.1,amber)
  for(const x of [-13,-11])add(x,8.8,1.33,.57,.41,.12,ink)
  service('info','Information',-12,7.35)
  for(const x of [-14.5,-12,-9.9]){
    wall(x,12.42,1.4,.4,.95,oak)
    add(x,12.3,1.28,.72,.49,.13,ink)
    add(x,12.22,1.28,.62,.39,.025,'#91c0bd')
  }
  for(const x of [-18,-16]){
    wall(x,10.1,1.23,1.13,.95,pewter)
    add(x,10.13,1.1,1.02,.28,.74,ink)
  }
  service('self','Self checkout',-17,8.3)
  const faces=[],pendants=[]
  // Two-sided wood stacks. Alternating bound volumes and periodicals.
  function shelf(x,d,w,side=false,rows=4){
    const h=.14+rows*.32
    const part=(u,y,v,a,b,t,color,hit=false)=>{
      if(side)add(x+v,d+u,y,t,b,a,color,hit)
      else add(x+u,d+v,y,a,b,t,color,hit)
    }
    // Include the projecting shelves and end trim in both the aisle
    // contacts and the plan, keeping the original book faces visible.
    part(0,h/2,0,w,h,.6,oak)
    blocks.push({x,z:-d,y:(h+.0375)/2,h:h+.0375,
      w:side?.71:w+.076,t:side?w+.076:.71})
    const bays=Math.ceil(w/1.08),bay=w/bays
    for(let j=0;j<rows;j++){
      const y=.14+j*.32
      part(0,y,0,w,.045,.71,amber)
      for(let n=0;n<bays;n++)for(const k of [-1,1]){
        const u=(n+.5)*bay-w/2
        faces.push(side?[x+k*.314,d+u,y+.162,bay-.042,.282,k,0,0]:
          [x+u,d+k*.314,y+.162,bay-.042,.282,0,-k,0])
      }
    }
    for(let n=0;n<=bays;n++)part(n*bay-w/2,.5*h,0,.042,h,.68,oak)
    for(const k of [-1,1]){
      const u=k*(w/2+.023)
      faces.push(side?[x,d+u,.5*h,.635,h-.065,0,-k,1]:[x+u,d,.5*h,.635,h-.065,k,0,1])
      for(const v of [-.27,.27])part(u,h/2,v,.024,h-.06,.041,amber)
      part(u,.12,0,.03,.074,.62,dark)
      part(u,h-.084,0,.03,.066,.62,amber)
    }
    part(0,h+.015,0,w,.045,.69,dark)
  }
  for(const x of [-50,-41.6])for(const d of [-7.8,-5.9,-4,-2.1,1,3,9.2,11.2,13.2,15.1])shelf(x,d,5.9,false,5)
  for(const x of [-22.75,-19.45])shelf(x,13.7,4.3,true)
  for(const x of [-7.5,-5,-2.5,0,2.5])shelf(x,13.75,3.1,true)
  for(const x of [-6.8,-4.4,-2,.4,2.8])shelf(x,9.25,1.55,true,3)
  for(const d of [-7.6,-5.7,-3.8,-1.9,1.2,3])shelf(-8.4,d,3.34)
  for(const x of [-21,-17.7,-14.4])shelf(x,-6.4,2.5,true,3)
  function chair(x,d,k,color){
    // Cushioned seat above a four-legged frame. One continuous footprint
    // through the rail prevents climbing into the gap under a chair.
    add(x,d,.41,.59,.10,.56,color)
    add(x,d,.335,.55,.05,.51,oak)
    for(const side of [-1,1]){
      add(x+side*.239,d-k*.211,.16,.047,.32,.047,dark)
      add(x+side*.239,d+k*.22,.407,.047,.814,.047,dark)
    }
    add(x,d+k*.255,.714,.59,.328,.074,color)
    add(x,d+k*.255,.887,.59,.026,.08,oak)
    blocks.push({x,z:-d,y:.23,w:.59,h:.46,t:.56})
    blocks.push({x,z:-d-k*.25,y:.68,w:.59,h:.44,t:.09})
    seats.push([x,d,k])
  }
  function table(x,d,w,color){
    add(x,d,.745,w,.09,1,amber,true)
    for(const k of [-1,1]){
      for(const n of [-1,1])add(x+n*(w/2-.12),d+k*.4,.35,.09,.7,.09,dark,true)
      for(const n of [-1,1])chair(x+n*w*.24,d+k*.93,k,color)
    }
    // Reading copies sit on the .79 m tabletop, clear of the chair approaches.
    // Keep these loose objects within the existing table contact and map outline.
    const end=x< -35?1:-1
    const bx=x+end*w*.24,bd=d+(d>0?.21:-.21)
    add(bx,bd,.794,.436,.008,.284,blue)
    for(const k of [-1,1]){
      const leaf=bx+k*.105
      add(leaf,bd,.807,.198,.018,.264,cream)
      add(leaf-k*.089,bd,.818,.014,.004,.257,'#cfbea1')
      for(let j=0;j<5;j++)
        add(leaf,bd-.085+j*.035,.817,j===4?.094:.148,.002,.008,'#948879')
    }
    add(bx,bd,.805,.009,.014,.332,'#993e32')
    // Offset cloth bindings, exposed page edges and a continuous spine.
    for(let j=0;j<(w>2.2?3:2);j++){
      const xx=x-end*(.29+j*.019),zz=d+(j%2?.019:-.012),y=.79+j*.052
      const cloth=[dark,'#466b62','#913f34'][j]
      for(const dy of [.004,.048])add(xx,zz,y+dy,.32,.008,.235,cloth)
      add(xx,zz,y+.026,.302,.036,.217,cream)
      add(xx,zz-.112,y+.026,.32,.036,.011,cloth)
    }
  }
  // Table seats face away from their backs toward the table.
  for(const x of [-50.7,-46.4,-42.1,-38.43])table(x,7.51,2.3,oak)
  for(const x of [-21,-17.6,-14.2])table(x,-.47,2.12,'#57766d')
  for(const d of [-4.8,13.75])table(-26.1,d,2.63,blue)
  for(const x of [-34.25,-25.15])for(const d of [1.7,3,9.85,11.35])chair(x,d,1,'#864c45')
  // Preserve each passage and the solid bookcase backs. Finish both
  // elevations of the wall between the Commons and the reading stacks.
  function panelRun(x,a,b,k,books){
    const n=Math.ceil((b-a)/1.15),step=(b-a)/n
    for(let i=0;i<n;i++){
      const d=a+step*(i+.5)
      faces.push([x+k*.016,d,.96,step-.035,1.86,k,0,1])
      if(books)for(let j=0;j<5;j++){
        const y=.18+j*.325
        faces.push([x+k*.033,d,y+.165,step-.063,.286,k,0,0])
        add(x+k*.034,d,y,.073,.034,step,amber)
      }
      add(x+k*.028,d-step/2,.96,.061,1.92,.04,dark)
    }
    add(x+k*.026,(a+b)/2,.09,.066,.18,b-a,dark)
    add(x+k*.043,(a+b)/2,1.92,.094,.09,b-a,oak)
    add(x+k*.03,(a+b)/2,3.48,.075,.17,b-a,cream)
  }
  for(const [a,b] of [[north,-2.7],[.1,4.3],[7.3,13.2],[15.5,rear]]){
    panelRun(-35.845,a,b,-1,true)
    panelRun(-35.555,a,b,1,false)
  }
  panelRun(left+.11,north+.12,rear-.12,1,true)
  panelRun(right-.1,4.5,rear-.12,-1,true)
  // Borrowed light over the existing cross-aisles. No new openings in
  // exterior walls and no dropped transom below 2.55 m.
  for(const [a,b] of [[-2.7,.1],[4.3,7.3],[13.2,15.5]]){
    const d=(a+b)/2
    add(-35.7,d,3.075,.025,.98,b-a,glass)
    for(const y of [2.60,3.56])add(-35.7,d,y,.29,.087,b-a,dark)
    for(let j=0;j<=4;j++)add(-35.7,a+j*(b-a)/4,3.08,.115,.95,.043,ink)
  }
  // Warm panelled circulation office face and mounted wayfinding.
  for(let j=0;j<8;j++)faces.push([-18+j*1.17,12.58,1.16,1.14,2.27,0,1,1])
  for(const [x,d,y,w,tile] of [[-12,12.56,2.46,2.7,2],[-16.7,12.56,2.46,2.83,3],
    [-2.3,rear-.14,2.52,1.54,4],[-11,4.402,2.45,1.78,5]]){
    add(x,d,y,w+.06,.49,.056,dark)
    faces.push([x,d-.032,y,w,.44,0,1,tile])
  }
  for(let j=0;j<26;j++)add(-13.72+j*.137,8.265,.52,.093,.96,.035,amber)
  for(const x of [-13,-11])add(x,8.8,1.15,.076,.16,.07,ink)
  for(const k of [-1,1])add(-12+k*1.76,8.8,.56,.1,1,1.06,dark)
  // Joists bear on the longitudinal beams. The dark bronze suspension
  // rods and glass drums are instanced with the shelf atlas below.
  for(let j=0;j<=26;j++)add(-45.15,north+.25+j*.984,3.595,18.9,.15,.09,'#ead5b0')
  for(const x of [-52,-46.4,-40.8])add(x,3.65,3.49,.31,.35,26.1,dark)
  for(const x of [-52,-46.4,-40.8,-31,-25.9,-16,-7,0])for(const d of [-4.5,6,13.8]){
    if(d<0&&x>corner||x===-31&&d===6)continue
    if(x<-36){
      pendants.push([x,d])
      lights.push([x,2.84,-d])
    }else{
      add(x,d,3.61,1.37,.115,.67,pewter)
      add(x,d,3.542,1.24,.034,.54,LANTERN)
      for(const k of [-1,0,1])add(x+k*.31,d,3.518,.024,.025,.56,cream)
      lights.push([x,3.46,-d])
    }
  }
  add(0,2.2,3.607,.83,.122,.83,pewter)
  add(0,2.2,3.53,.7,.04,.7,LANTERN)
  lights.push([0,3.4,-2.2])
  for(const d of [4,10.6])add(-29.7,d,3.407,11.92,.5,.65,cream)
  for(const x of [-32.2,-28.6])add(x,7.3,3.423,.57,.46,6.6,'#756d62')
  for(let k=0;k<4;k++){
    const d=4.825+k*1.65
    add(-30.4,d,3.585,3.09,.16,1.61,'#d4e3e5')
    add(-30.4,d-.82,3.51,3.18,.14,.063,pewter)
    for(const x of [-31.94,-28.86])add(x,d,3.46,.082,.18,1.65,ink)
  }
  // Column caps and linear ceiling channels at browsing and media.
  for(const x of [-21,-11,-3])add(x,10.47,3.55,.32,.24,12.17,cream)
  for(const d of [4.6,8,11.7,16.23])add(-9.5,d,3.59,28.3,.16,.25,'#ded6c8')
  // Full-height central window wall and cantilevered clear canopy.
  for(const sign of [-1,1]){
    add(sign*4.88,0,8.1,.46,21,.7,cream,true)
    add(sign*4.62,0,8.9,.17,17.9,.6,pewter)
  }
  add(0,0,-1.02,9.44,2,.27,stone)
  add(0,0,4.18,9.6,1.12,.5,cream)
  add(0,-1.51,4.83,9.42,.08,3.3,glass,true)
  for(let k=-4;k<=4;k++)add(k*1.15,-1.47,4.76,.085,.16,3.3,ink)
  add(0,2.5,11.3,9.55,13.7,.25,blue)
  for(let k=-4;k<=4;k++)add(k*1.14,0,11.32,.107,13.5,.29,pewter)
  for(let j=0;j<4;j++){
    add(0,0,6.48+j*3.37,9.24,3.33,.045,glass)
    add(0,0,4.88+j*3.37,9.44,.16,.32,pewter)
  }
  add(0,0,18.28,9.56,.66,.44,cream)
  // Original colored geometric frieze beside the Teen Room.
  for(let k=0;k<16;k++)add(-23.56,-8+k*.68,1.66,.058,.74+.52*Math.sin(k*.8),.64,palette[k%6])
  const contains=(p,x,z)=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.t/2
  const contacts=blocks.filter(p=>p.y-p.h/2<2.3&&p.y+p.h/2>0)
  // Static access checks use the same fully open stop as the live leaves.
  for(const p of contacts)for(const r of rooms){
    const a=Math.max(r.x,p.x-p.w/2),b=Math.min(r.x+r.w,p.x+p.w/2)
    const u=Math.max(r.z,p.z-p.t/2),v=Math.min(r.z+r.d,p.z+p.t/2)
    if(a>=b||u>=v)continue
    footprints.push({kind:p.h>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    fixed.push([(a+b)/2,p.y-p.h/2,(u+v)/2,b-a,p.h,v-u])
  }
  const row=(q,x)=>[x,0,q.z,q.w,q.h,q.t]
  const obstacles=fixed.concat(leaves.map(q=>q.row=row(q,q.x)))
  function reviewObstacles(){
    if(!leaves.every(q=>q.hit&&q.node))return obstacles
    return fixed.concat(leaves.map(q=>row(q,stop(q.bay,q.k,1))))
  }
  let floor,origin,terrain,f=1,last=0
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!pos||!origin||now-last<5)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const target=Math.abs(x)<5.1&&z<6.5&&z> -8.3&&Math.abs(pos.y-origin.y-floor)<2.5?1:0
    const step=Math.min(.2,(now-last)/1000)*3.35
    last=now
    if(f===target)return
    // Hold both banks if the complete remaining sweep contains the body.
    // Start parked upon mounting, so a threshold arrival can walk out.
    if(Math.abs(pos.y-origin.y-floor)<2.65){
      const r=Math.max(.4,G.player?.shape?.r||0)+.008
      for(const q of leaves){
        const end=stop(q.bay,q.k,target)
        // Only skip an opening sweep when the whole leaf is moving
        // away from the body. Closed meeting stiles can otherwise hold
        // both banks shut if a low-rate frame reaches the glass first.
        if(target===1&&q.k*(q.x-x)>=q.w/2)continue
        const gap=Math.max(0,Math.min(end,q.x)-x-q.w/2,x-Math.max(end,q.x)-q.w/2)
        if(Math.hypot(gap,Math.max(0,Math.abs(z-q.z)-q.t/2))<=r)return
      }
    }
    f+=Math.max(-step,Math.min(step,target-f))
    for(const q of leaves){
      q.row[0]=q.x=stop(q.bay,q.k,f)
      if(q.node)q.node.position.x=q.x
      if(q.hit){
        const [u,v]=world(q.x,q.z)
        q.hit.x=u+origin.x
        q.hit.z=v+origin.z
      }
    }
  }
  const front=edge(9)
  // Edge 7 is the straight Kittredge frontage west of the recessed bank.
  // Keep frontagePosts on that wall. Entrances still use the primary sill.
  const wing=edge(7)
  return {id,door,entryId:door.id,approach:9,pitch:-.06,wall(){},roof(){return false},
    components:[{id:'kittredge-glass',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'reading-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1',groupId:id,color:'#ffead2',control:'always'}}))],
    splitContact:i=>i===front,tickEntry:update,
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(x< -58||x>43||z>14||z< -64)return false
      if(rings.slice(1).some(path=>inside(x,z,path)))return false
      update()
      if(leaves.some(p=>contains(p,x,z))||contacts.some(p=>contains(p,x,z)))return true
      if(z>=0&&Math.abs(x)<4.46)return false
      return !locate(x,z)&&inside(x,z,rings[0])
    },
    // The library owns only its mounted apron, from the inner edge of
    // the footway to the door. Keep all shops and other grades discoverable.
    outdoorTitleAt(a,b,feet){
      if(!terrain||!Number.isFinite(feet))return
      const [x,z]=local(a,b)
      if(z<0||z>deep||Math.abs(x)>4.42)return
      if(Math.abs(feet-terrain(a,b)-.082)<.8)return name
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(x<left||x>right||z>deep||z< -rear||rings.slice(1).some(path=>inside(x,z,path)))return
      if(z>=0&&Math.abs(x)<=4.42)return terrain(a,b)+.082
      if(locate(x,z))return floor
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b),r=locate(x,z)
      if(!r||Math.abs(y+terrain(dx,dz)-floor)>2.45||rings.slice(1).some(path=>inside(x,z,path)))return
      if(z>=-.09&&x>corner)return
      return {name,building:id,id:plan.id,plans,room:r.name,x,z,planAngle:-angle,outline:true,obstacles,reviewObstacles}
    },
    interior(b,{ground,store,offset,solid}){
      origin=offset
      terrain=ground
      floor=ground(dx,dz)+.09
      // A cell may survive its previous parent. Seed new leaves and
      // obstacle rows together before registering any new solid.
      f=1
      last=0
      for(const q of leaves){
        q.hit=null
        q.node=null
        q.row[0]=q.x=stop(q.bay,q.k,f)
      }
      if(!store)return
      const contact=(p,extra)=>{
        const [a,v]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(a+offset.x,v+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,'smooth',
          {noGrip:true,...extra}))
      }
      for(const p of blocks)contact(p)
      for(const q of leaves)q.hit=contact(q,{sweepRadius:1.95})
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(i!==front)return false
      const base=floor??b.base+.09
      if(!b.front){
        // A reversed polygon reverses the segment too. Orient its tangent
        // in increasing local X so both windings face the street.
        const ring=b.rim[0]
        let A=ring[wing],B=ring[(wing+1)%ring.length]
        if(local(...A)[0]>local(...B)[0])[A,B]=[B,A]
        const yaw=Math.atan2(A[1]-B[1],B[0]-A[0])
        b.front={i:wing,a:(A[0]+B[0])/2,c:(A[1]+B[1])/2,
          l:Math.hypot(B[0]-A[0],B[1]-A[1]),yaw,nx:Math.sin(yaw),nz:Math.cos(yaw)}
      }
      for(const bay of bays){
        const [center,length]=aperture(bay)
        const [x,z]=world(center,0)
        b.doors.push({...door,id:bay?id+'-entry-'+bay:door.id,x,z,length,y:base,primary:bay===0})
      }
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      // Historic wing, recessed vertical bays and stepped relief bands.
      function detail(x,y,z,w,h,d,color){
        const [u,v]=world(x,z)
        box(u,base+y,v,w,h,d,angle,color)
      }
      for(let i=0;i<10;i++){
        const x=-7.7-i*4.81
        detail(x,9.1,10.46,4.03,17.6,.33,stone)
        for(const k of [-1,1]){
          detail(x+2.03*k,9,10.66,.34,18.4,.52,cream)
          detail(x+1.86*k,9,10.91,.095,17.9,.12,pewter)
        }
        for(const y of [5.45,10.15,14.85]){
          detail(x,y,10.69,3.27,3.68,.13,ink)
          for(let j=-1;j<=1;j++)detail(x+j*1.04,y,10.79,.96,3.49,.08,'#668084')
          detail(x,y+.78,10.85,3.3,.09,.08,ink)
          detail(x,y-1.97,10.8,3.45,.19,.26,cream)
          for(let j=-3;j<=3;j++)detail(x+j*.44,y+2.21,10.76,.29,.36+.16*(j%2===0),.15,pewter)
        }
      }
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      // Same local rectangles as the two ceiling slabs. The canopy stops
      // at its front edge, leaving the rest of Kittredge open to weather.
      const covers=G.sys.rainCovers??=new Map()
      const shelter=cut.map(([a,b,u,v])=>({
        x:(a+b)/2,z:-(u+v)/2,w:b-a,t:v-u,bottom:-.22,top:3.95
      }))
      shelter.push({x:0,z:1.51,w:9.42,t:3.3,bottom:-.22,top:4.87})
      covers.set(root,shelter)
      const releaseCasework=casework(T,root,faces,pendants)
      const geo=new T.BoxGeometry()
      const clear=new T.MeshStandardMaterial({color:0xc2d7d4,transparent:true,opacity:.21,depthWrite:false,roughness:.18})
      const trim=new T.MeshStandardMaterial({color:0x839794})
      const mesh=new T.InstancedMesh(geo,clear,panes.length)
      panes.forEach((p,n)=>mesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      mesh.userData.lightSource=false
      mesh.onBeforeRender=update
      root.add(mesh)
      for(const q of leaves){
        const node=q.node=new T.Group()
        node.position.set(q.x,0,q.z)
        root.add(node)
        for(const [x,y,w,h,mat] of [[0,1.3,q.w,q.h,clear],[-q.k*.412,1.3,.056,2.6,trim],
          [q.k*.412,1.3,.056,2.6,trim],[0,.097,q.w,.194,trim],[0,2.54,q.w,.12,trim],[0,1.06,q.w,.067,trim]]){
          const part=new T.Mesh(geo,mat)
          part.position.set(x,y,0)
          part.scale.set(w,h,mat===trim?q.t:.025)
          node.add(part)
        }
      }
      const canvas=document.createElement('canvas')
      canvas.width=1024
      canvas.height=96
      const ctx=canvas.getContext('2d')
      ctx.fillStyle=cream
      ctx.fillRect(0,0,1024,96)
      ctx.fillStyle=ink
      ctx.font='52px Georgia, serif'
      ctx.textAlign='center'
      ctx.fillText('B E R K E L E Y    P U B L I C    L I B R A R Y',512,66,966)
      const texture=new T.CanvasTexture(canvas)
      texture.colorSpace=T.SRGBColorSpace
      const sign=new T.Mesh(new T.PlaneGeometry(9.35,.9),new T.MeshBasicMaterial({map:texture}))
      sign.position.set(0,4.15,.267)
      root.add(sign)
      // One pool per zone at the actual diffuser, including the lower
      // bronze pendant above the Reading Room table.
      for(const [x,h,z] of lights){
        if(!(x===0&&z===-2.2)&&!(z===-6&&[-16,-25.9,-46.4].includes(x)))continue
        const bulb=new T.PointLight(0xffe6bd,17,9,2)
        bulb.position.set(x,h,z)
        root.add(bulb)
      }
      if(origin)for(const [x,d,k] of seats){
        const [a,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+(k>0?0:Math.PI))
        m.scale(new T.Vector3(.65/2.78,.46/.52,1)).setPosition(a,base,v)
        const room=locate(x,-d)
        addBench(parent,m,origin,{get inside(){
          const pos=G.player?.pos
          return !!room&&!!pos&&Math.abs(pos.y-origin.y-base)<1.3&&
            canReach(pos)
          function canReach(p){
            const [u,z]=local(p.x-origin.x,p.z-origin.z)
            if(locate(u,z)!==room)return false
            const front=(z+d)*k,side=Math.abs(u-x)
            // Retain the seated center across a streamed rebuild. Otherwise
            // approach from the free side or front, never across the desk.
            if(Math.hypot(front,side)<.19)return true
            if(front<-.19)return false
            if(room.id==='commons'&&(x===-34.25||x===-25.15))return side<=1.12&&front<=.87
            return side<=1.12&&front<.42
          }
        }})
      }
      if(terrain)bindReadingSlab(terrain,parent,[dx,dz,Math.cos(angle),Math.sin(angle)],cut)
      mesh.addEventListener('dispose',()=>{
        covers.delete(root)
        releaseCasework()
        geo.dispose()
        clear.dispose()
        trim.dispose()
        sign.geometry.dispose()
        sign.material.dispose()
        texture.dispose()
      })
      return true
    }}
}

// map-ref: q486449-folk-seoul-f1. National Folk Museum of Korea, Seoul.
// Checked 2026-12-28, not the Paju branch or National Palace Museum.
// https://www.nfm.go.kr/site/home/pdf/nfm-visitor-guide-en.pdf
// 2026-12-22 pp 1-2: forecourt view, floor plan, museum map, Hall 1 photo.
// https://www.nfm.go.kr/english/subIndex/475.do (1F information desk)
// https://www.nfm.go.kr/user/bbs/english/16/439/bbsDataView/25799.do
// Hall 1 renovation through Dec 21. Use the new World Cultures display.
// https://commons.wikimedia.org/wiki/File:Main_entrance_of_the_National_Folk_Museum_of_Korea_in_April_2025.jpg
// OpenStreetMap contributors / OpenFreeMap 20261220_080001_pt 14/13970/6343.
// West canopy 55015190, main ring 55015210, north hall 3071489190,
// approach 4477961612. Main entrance faces south, left of monumental stairs.
// High confidence in layout sequence, moderate in fit: visitor diagram is
// schematic. Leaf action, exhibit spacing, furniture, rise and lights estimated.
// Partial: no unverified continuation into staff areas, WC cubicles, tower,
// children's museum, other galleries or secondary exit. Street View unverified.
// Start 37.58133855,126.97855646 -> 37.58149115,126.97856413 entrance
// -> 37.58188037,126.97876520 inside World Cultures. Return via same gate.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q486449',name='National Folk Museum of Korea',gallery='World Cultures'
const angle=-Math.atan2(1,25.1),c=Math.cos(angle),s=Math.sin(angle),signs=[-1,1]
const stone='#d6cebf',cream='#f2ecd9',trim='#373838',oak='#9c623d',ink='#252628'
const apron=17,half=8.8,source='https://www.nfm.go.kr/site/home/pdf/nfm-visitor-guide-en.pdf#page=2'

export function apply(data,frame,key,i,j){
  if(i!==13970||j!==6343)return
  const [cx,cz]=frame.position(37.58167,126.97917),ox=cx-53.45,oz=cz+19.91
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const houses=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(!h.lift&&h.rim?.length===1&&Math.hypot(h.x-cx,h.z-cz)<90)houses.push(h)
  const match=points=>houses.find(h=>points.every(([u,v])=>h.rim[0].some(
    ([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.1)))
  const main=match([[-66.2,19.4],[-41.1,20.4],[-61.5,-69.1],[43.6,36.4]])
  const hall=match([[-53.4,-20.3],[-52,-44],[-18.9,-42.6],[-19.8,-18.5]])
  if(main===hall||[main,hall].some(h=>!h||h.protected||h.authored||h.campusArt||h.model||h.profile||h.part||h.residence))return
  const rings=[main,hall].map(h=>h.rim[0].map(p=>local(...p)))
  const edge=(r,d)=>r.findIndex((p,n)=>Math.abs(p[1]+d)<.65&&Math.abs(r[(n+1)%r.length][1]+d)<.65&&
    Math.abs(p[0]-r[(n+1)%r.length][0])>22)
  const front=edge(rings[0],0),seam=edge(rings[1],40)
  if(front<0||seam<0)return
  const art=visit(world,local,rings[0],front)
  Object.assign(main,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',pitched:false,unknown:false,
    height:7,colour:stone,tile:'#545859'})
  // The north gallery is a taller mapped footprint over the main envelope.
  // Keep the cap and three outside elevations. Replace the internal face
  // with a clerestory above the shared ceiling and real gallery portals.
  Object.assign(hall,handmade,{shape:'flat',pitched:false,unknown:false,colour:stone,
    campusArt:{id:id+'-north',wall(){},roof(){return false},interior(){},
      splitContact:n=>n===seam,blockedAt:art.blockedAt,
      drawElevation(b,{i,box,x,z,u,v,l,base,top}){
        if(i!==seam)return false
        const lo=base+4.6
        if(top>lo)box((x+u)/2,(top+lo)/2,(z+v)/2,l,top-lo,.22,-Math.atan2(v-z,u-x),stone)
        return true
      }}})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||!!prior?.(x,z)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
}

function visit(world,local,rim,front){
  // Leave the original envelope and grade datum at the exterior reveal.
  // Both map layers use the recessed track shared with the moving leaves.
  const [dx,dz]=world(0,0),track=-.34,opening=2.16
  const [sx,sz]=world(0,track)
  const door={id:id+'-west',x:sx,z:sz,length:opening,normal:angle,primary:true}
  const pieces=[],blocks=[],panes=[],doors=[],rooms=[],features=[],lights=[],seats=[]
  const plan={building:id,id:'1F',floorLabel:'1F',revision:4,y:0,estimated:true,partial:true,
    source,rooms,features,doors,doorIds:[door.id],footprints:[],furniture:[],windows:[],mapOrigin:'generated-collision'}
  const plans=[plan]
  // x right, d inward. One rectangle per space; only actual partitions
  // and furnishings contribute ink, including at the two gallery gaps.
  function room(key,left,right,a,b,label,kind='hall'){
    rooms.push({id:key,x:left,z:-b,w:right-left,d:b-a,kind,name:label})
  }
  room('lobby',-10,12,0,14,'Lobby')
  room('services',-2,12,14,32,'Museum Shop')
  room('approach',-2,39.2,32,40,'Exhibitions')
  room('lounge',32.6,39.2,40,63,'Museum Lounge')
  room('world',-.5,31,40,63,gallery,'room')
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  function add(x,d,y,w,h,t,color,solid=false){
    const row={x,z:-d,y,w,h,t,color,yaw:0}
    if(color==='glass')panes.push(row)
    else pieces.push(row)
    if(solid)blocks.push(row)
  }
  const wall=(x,d,w,t,col=cream)=>add(x,d,2.12,w,4.24,t,col,true)
  doors.push([0,track,opening,0],[16,-40,4,0],[26,-40,3.6,0])
  function mark(key,x,d,kind,title){
    features.push({id:id+'-'+key,x,z:-d,kind,name:title,to:[],publicEntry:kind==='exit',outdoors:kind==='exit'})
  }
  mark('west',0,-track,'exit',name)
  mark('info',8,8,'service','Information · Stroller loans')
  mark('cafe',-6,11,'cafe','Café')
  mark('locker',9,16,'service','Lockers')
  // April 2025 arrival: keep the mapped overhang; two narrow posts, deep
  // metal returns, paired sliding leaves and transparent fixed sidelights.
  for(const k of signs){
    wall(k*8.83,0,7.4,.48,stone)
    for(let n=0;n<3;n++){
      const x=k*(opening/2+(n+.5)*1.35)
      plan.windows.push([x,0,1.35,0])
      add(x,0,1.55,1.35,3.1,.056,'glass',true)
      add(x+k*.65,0,1.55,.061,3.1,.13,trim)
      add(x,0,1.02,1.35,.062,.14,cream)
    }
    add(k*6.85,-7.9,2.44,.34,5.12,.34,'#85827b',true)
    add(k*1.12,0,1.54,.07,3.08,.14,trim,true)
  }
  add(0,0,2.88,2.16,.44,.15,trim,true)
  add(0,0,3.67,10.26,1.14,.37,stone,true)
  add(0,0,5.725,25.2,2.55,.47,stone,true)
  for(let j=0;j<8;j++)add(0,-.253,4.52+j*.32,25,.014,.026,'#a39c91')
  add(-8.1,-.27,1.69,5.55,1.72,.11,cream)
  add(0,-8.47,4.95,18.8,.18,.46,trim)
  wall(-10,7,.24,14);wall(12,16,.24,32)
  wall(-6,14,8,.24);wall(-2,27,.24,26)
  wall(25.6,32,27.2,.24);wall(39.2,36,.24,8)
  wall(6,40,16,.26,ink);wall(21.1,40,6.2,.26,ink);wall(29.4,40,3.2,.26,ink)
  for(const x of [16,26])add(x,40,3.63,x===16?4:3.6,1.22,.28,ink,true)
  for(const x of [-.5,31])wall(x,51.5,.27,23,ink)
  wall(15.25,63,31.5,.26,ink)
  // The café and visitor desk are service fronts, not rooms. Preserve
  // the open central line past the shop and lockers to the right turn.
  for(const [x,d,w,t] of [[10,8,1.35,6],[-6,12.7,6,1.3],[10,24,1.35,8]]){
    add(x,d,.48,w,.96,t,oak,true)
    add(x,d,1,w+.12,.08,t+.12,stone,true)
    for(let k=0;k<5;k++)add(x,d,.11+k*.17,w+.02,.025,t+.02,'#75442f')
  }
  add(10,8,1.27,.22,.46,.64,trim,true)
  add(11.43,16.4,1.05,.84,2.1,4.32,trim,true)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    add(10.99,14.6+i*.72,.27+j*.52,.055,.49,.69,stone)
    add(10.94,14.78+i*.72,.28+j*.52,.06,.08,.1,trim)
  }
  function bench(x,d,turn=0){
    seats.push([x,-d,turn])
    add(x,d,.45,turn ? .57:2.78,.14,turn?2.78:.57,oak,true)
    for(const k of signs)add(x+(turn?0:k*1.08),d+(turn?k*1.08:0),.19,turn ? .5:.12,.38,turn ? .12:.5,ink,true)
  }
  for(const [x,d] of [[-5.5,5],[6,35],[22,58]])bench(x,d)
  // Guide 1F, number 11. Enter from the same south exhibition concourse
  // as Hall 1. The hall's mapped east return stays between the two rooms.
  wall(39.2,51.5,.24,23)
  wall(32.6,51.5,.24,23)
  wall(35.9,63,6.36,.24)
  wall(31.8,40,1.6,.26,ink)
  doors.push([35.9,-40,6.36,0])
  // Low seating along the outer wall leaves the centre open.
  for(const d of [45,51,57]){
    bench(38.38,d,-Math.PI/2)
    add(35.88,d,4.18,.32,.12,1.42,trim)
    add(35.88,d,4.09,.22,.06,1.32,LANTERN)
    lights.push([35.88,4.03,-d])
  }
  add(35.9,62.77,2.28,3.7,.92,.20,oak,true)
  // The guide shows a projecting divider between the two directional
  // openings. Keep a clear turn at its head before both island cases.
  wall(21.1,44.02,3.24,7.78,ink)
  for(const k of signs)for(let j=0;j<4;j++){
    const x=21.1+1.62*k,d=41.22+j*1.82
    add(x+k*.045,d,1.71,.09,1.39,1.03,oak,true)
    add(x+k*.101,d,1.71,.022,1.23,.87,cream)
    add(x+k*.119,d,1.49,.014,.51,.61,j%2?'#585e69':'#945e45')
    add(x+k*.119,d,1.91,.014,.33,.28,'#b99474')
  }
  // Public MU:DS displays in the existing shop. The central through
  // route, the locker approach and the turn into exhibitions stay clear.
  // https://www.nfm.go.kr/home/subIndex/1239.do
  // https://www.hanchao.com/contents/spot_detail.html?id=1926
  // https://ameblo.jp/mana-manadon/entry-12938801240.html
  const bindings=['#486a71','#b76346','#eee1c7','#454044','#d59e63']
  function books(x,d,y,n){
    for(let i=0;i<n;i++){
      const h=.21+.025*(i%3)
      add(x,d+.068*(i-(n-1)/2),y+h/2,.18,h,.062,bindings[i%5])
    }
  }
  // Rear cubbies sit inside the shop wall, behind the counter.
  add(11.805,24,1.21,.15,2.42,7.8,oak,true)
  for(let j=0;j<6;j++){
    const y=.16+j*.44
    add(11.57,24,y-.02,.32,.04,7.8,stone,true)
    if(j===5)continue
    for(let k=0;k<10;k++){
      const d=20.49+k*.78
      add(11.57,d-.37,y+.2,.32,.4,.04,oak)
      if((j+k)%2)books(11.57,d,y,8)
      else{
        add(11.56,d,y+.105,.21,.21,.34,bindings[(k+j)%5])
        add(11.56,d,y+.24,.13,.06,.2,cream)
      }
    }
  }
  for(const d of [20.8,26.7]){
    add(5.7,d,.36,1.22,.72,3.18,oak,true)
    add(5.7,d,.75,1.32,.06,3.28,stone,true)
    for(const side of signs){
      add(5.7+side*.646,d,1.025,.028,.49,3.28,'glass',true)
      add(5.7,d+side*1.626,1.025,1.264,.49,.028,'glass',true)
      for(let i=0;i<5;i++){
        const u=d+(i-2)*.56,x=5.7+side*.31
        add(x,u,.81,.43,.06,.41,cream)
        add(x,u,.91,.24,.14,.21,bindings[i])
        add(x,u,1.01,.16,.06,.15,oak)
      }
    }
    add(5.7,d,1.285,1.32,.03,3.28,'glass',true)
    add(5.7,d,4.17,.22,.14,3,trim)
    for(const k of [-1,0,1]){
      add(5.7,d+k,4.06,.16,.08,.16,LANTERN)
      lights.push([5.7,4,-d-k])
    }
  }
  mark('shop',8,24,'counter','Museum Shop')
  // Leaflet racks and the standing information screen at the lobby desk.
  for(const d of [6.1,9.9])books(9.86,d,1.04,9)
  add(10,8,1.80,.115,.6,1.12,trim,true)
  add(9.937,8,1.80,.011,.52,1.04,'#598082')
  for(let i=0;i<3;i++)add(9.929,8,1.94-i*.12,.005,.026,.79-i*.14,cream)

  // World Cultures, FACES/FACETS OF THE WORLD. Abstract studies of the
  // displayed masks and garments, not records of specific collection objects.
  for(const x of [4.5,12,19.5,27]){
    add(x,61.7,1.86,7.4,3.72,.34,'#94775a',true)
    add(x,60.7,.34,7.3,.68,1.68,stone,true)
    add(x,59.88,2.0975,7.3,2.835,.05,'glass',true)
    for(const k of signs){
      const a=x+2.04*k
      add(a,61.4,2.36,1.13,1.34,.12,cream)
      add(a,61.27,2.38,.71,.92,.2,k===1?'#9b4630':'#b58f52')
      for(const side of signs)add(a+.16*side,61.15,2.49,.13,.07,.08,ink)
      add(a,61.1,2.29,.12,.23,.18,oak)
      add(a,61.14,2.1,.28,.07,.075,ink)
    }
    add(x,60.92,1.68,.78,1.86,.42,'#485567')
    add(x,60.92,2.22,1.65,.45,.42,'#485567')
    add(x,60.68,1.9,.07,1.38,.06,'#c4a55f')
    add(x,60.6925,3.55,7.3,.07,1.675,trim)
    for(const side of signs){
      add(x+side*3.635,60.7175,2.0975,.03,2.835,1.625,'glass',true)
    }
  }
  for(const x of [6,22]){
    add(x,51,.44,5,.88,2,trim,true)
    for(const k of signs){
      add(x,51+k*.975,1.535,4.96,1.31,.03,'glass',true)
      add(x+k*2.465,51,1.535,.03,1.31,1.92,'glass',true)
    }
    add(x,51,2.205,4.96,.03,1.98,'glass',true)
    for(let j=-2;j<=2;j++){
      add(x+j*.86,51,1.06,.51,.36,.49,oak)
      add(x+j*.86,51,1.27,.41,.08,.41,cream)
    }
  }
  for(const [x,d] of [[0,6],[8,9],[3,20],[4,30],[16,36],[16,45],[6,54],[23,54],
    [4.5,60.8],[12,60.8],[19.5,60.8],[27,60.8]]){
    const h=d>60?3.45:4.05
    add(x,d,h,.47,.07,.74,LANTERN)
    lights.push([x,h-.1,-d])
  }
  let floor,terrain,origin,slide=0,last=0
  const moving=signs.map(k=>({k,x:k*opening/4,z:track,w:opening/2,t:.056}))
  function sync(leaf){
    leaf.row[0]=leaf.x
    if(leaf.group)leaf.group.position.x=leaf.x
    if(leaf.hit&&origin){
      const [x,z]=world(leaf.x,leaf.z)
      leaf.hit.x=x+origin.x
      leaf.hit.z=z+origin.z
    }
  }
  function nearTrack(p){
    if(!p||!origin||floor==null)return false
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    return Math.abs(x)<2.7&&Math.abs(z-track)<3.4&&Math.abs(p.y-origin.y-floor)<2.7
  }
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(now-last<5)return
    const target=nearTrack(p)?1:0
    const amount=Math.min(.1,(now-last)/1000)*3
    last=now
    if(slide===target)return
    slide+=Math.max(-amount,Math.min(amount,target-slide))
    for(const leaf of moving){
      leaf.x=leaf.k*(opening/4+1.24*slide)
      sync(leaf)
    }
  }
  const contains=(p,x,z)=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2
  const groundBlocks=blocks.filter(p=>p.y-p.h/2<1.95)
  // Ground contacts are axis-aligned in plan space. Clip both map layers
  // to each room, never the physical shell or its collision boxes.
  const obstacles=[]
  for(const p of groundBlocks)for(const r of rooms){
    const x0=Math.max(p.x-p.w/2,r.x),x1=Math.min(p.x+p.w/2,r.x+r.w)
    const z0=Math.max(p.z-p.t/2,r.z),z1=Math.min(p.z+p.t/2,r.z+r.d)
    if(x1<x0-.0001||z1<z0-.0001)continue
    // A wall flush against the outside of a slab has only an edge in
    // common. Ink that edge inside the plan without obstructing the room.
    const edgeX=x1-x0<.001,edgeZ=z1-z0<.001
    if(edgeX&&edgeZ)continue
    const a=edgeX?Math.max(r.x,x0-.04):x0,b=edgeX?Math.min(r.x+r.w,x1+.04):x1
    const u=edgeZ?Math.max(r.z,z0-.04):z0,v=edgeZ?Math.min(r.z+r.d,z1+.04):z1
    const points=[[a,u],[b,u],[b,v],[a,v]]
    plan.footprints.push({kind:p.h>2?'partition':'furniture',points})
    if(edgeX||edgeZ)continue
    obstacles.push([(x0+x1)/2,Math.max(0,p.y-p.h/2),(z0+z1)/2,x1-x0,p.h,z1-z0])
  }

  // Live map contacts travel with the same transforms as the glass.
  // Connectivity review can traverse an installed automatic door at full travel.
  const leafBox=(leaf,x)=>[x,0,leaf.z,leaf.w,2.66,leaf.t]
  const openPath=obstacles.concat(moving.map(l=>leafBox(l,l.k*(opening/4+1.24))))
  for(const l of moving)obstacles.push(l.row=leafBox(l,l.x))
  const reviewObstacles=()=>moving.every(l=>l.hit&&l.group?.parent)?openPath:obstacles
  plan.obstacles=obstacles
  const corners=rooms.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>[r.z,r.z+r.d].map(z=>world(x,z))))
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs)-.1,maxX:Math.max(...xs)+.1,
    minZ:Math.min(...zs)-.1,maxZ:Math.max(...zs)+.1}
  function inside(x,z){
    let hit=false
    for(let i=0,j=rim.length-1;i<rim.length;j=i++){
      const [a,b]=rim[i],[u,v]=rim[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
    }
    return hit
  }
  const snapshots=new WeakMap()
  // Sample once per bake. The two drawn triangles share the (0,0)–(1,1)
  // diagonal. Interpolate the identical triangle on the walking path.
  let apronMesh
  function apronHeight(x,z,mesh){
    const u=x*8/half+8,i=Math.min(15,Math.max(0,Math.floor(u)))
    const j=Math.min(apron-1,Math.floor(z)),a=u-i,b=z-j,n=j*17+i
    return mesh[n]*(1-Math.max(a,b))+mesh[n+18]*Math.min(a,b)
      +(a>b?mesh[n+1]*(a-b):mesh[n+17]*(b-a))
  }
  function approach(x,z,sample=terrain,sill=floor){
    const [u,v]=world(x,z)
    return sill+(sample(u,v)+.012-sill)*Math.max(0,(z-1)/(apron-1))
  }
  const art={id,door,entryId:door.id,approach:apron-track,pitch:-.08,plans,floorMapBounds,
    wall(){},roof(){return false},splitContact:n=>n===front,
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'downlight-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1F',color:'#ffe3bb',control:'always',groupId:id}}))],
    paved(px,pz,r=0){
      const [x,z]=local(px,pz)
      if(x< -11-r||x>40+r||z>apron+r||z< -64-r)return false
      if(z>=-r&&z<=apron+r&&Math.abs(x)<=half+r)return true
      return rooms.some(b=>x>=b.x-r&&x<=b.x+b.w+r&&z>=b.z-r&&z<=b.z+b.d+r)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x< -20||x>110||z>75||z< -100)return false
      update()
      if(groundBlocks.some(p=>contains(p,x,z))||moving.some(p=>Math.abs(x-p.x)<=p.w/2+1e-8&&Math.abs(z-p.z)<=p.t/2))return true
      if(locate(x,z)||z>=0&&Math.abs(x)<half)return false
      return inside(x,z)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(x< -11||x>40||z>apron||z< -64)return
      update()
      if(locate(x,z))return floor
      if(z>=0&&Math.abs(x)<=half)return apronHeight(x,z,apronMesh)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,z)
      const feet=y+terrain(door.x,door.z)-floor
      if(!r||z>=track||feet<-.5||feet>3.85)return
      return {name,plans,id:'1F',room:r.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      // Ground-level visitor gate. Ignore the monumental stair and tower
      // elevation when setting the continuous exhibition floor.
      floor=ground(dx,dz)+.16
      const mesh=[]
      for(let j=0;j<=apron;j++)for(let i=-8;i<=8;i++)
        mesh.push(approach(i*half/8,j,ground,floor))
      snapshots.set(b,{base:floor,ground,offset,mesh})
      apronMesh=mesh
      origin=offset
      if(!store)return
      function contact(x,z,w,d,lo,hi){
        const [u,v]=world(x,z),y=offset.y+floor
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,angle,y+lo,y+hi,'wall',{noGrip:true}))
      }
      for(const p of blocks)contact(p.x,p.z,p.w,p.t,p.y-p.h/2,p.y+p.h/2)
      for(const r of rooms){
        const x=r.x+r.w/2,z=r.z+r.d/2
        contact(x,z,r.w,r.d,-.36,0)
        contact(x,z,r.w,r.d,4.24,4.45)
      }
      slide=nearTrack(G.player?.pos)?1:0
      for(const leaf of moving){
        leaf.x=leaf.k*(opening/4+1.24*slide)
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,leaf.w/2,leaf.t/2,angle,y,y+2.66,'smooth',
          {sweepRadius:2.4,noGrip:true}))
        sync(leaf)
      }
    },
    drawElevation(b,{i,box,quad,T,parent,signs:labels}){
      if(i!==front)return false
      // The original two forum rectangles cover the circulation spine
      // passes through lobby, shop and approach. The adjoining gallery
      // uses its actual outline. Leave the exterior garden and porch intact.
      // Streets retires this mask on disposal of the owning block.
      const wing=rooms.find(r=>r.id==='world')
      const spine=rooms.find(r=>r.id==='services')
      const mid=spine.x+spine.w/2
      parent.userData.forumCut=[...world(mid,-20),c,s,spine.w/2,20,
        wing.x+wing.w/2-mid,wing.z+wing.d/2+20,wing.w/2,wing.d/2]
      const releases=[]
      const snapshot=snapshots.get(b)
      const base=snapshot?.base??b.base+.16
      // The two forum rectangles omit the outer lobby and the eastern
      // turn. Register only supported extensions with this streamed parent.
      if(snapshot){
        const axes=[dx,dz,c,s]
        const band=r=>[r.x,r.x+r.w,-r.z-r.d,-r.z]
        const byId=key=>band(rooms.find(r=>r.id===key))
        releases.push(bindVisitSlab(snapshot.ground,parent,axes,[[-10,-2,0,14],byId('approach')]))
        releases.push(bindVisitSlab(snapshot.ground,parent,axes,[byId('lounge')]))
      }
      b.doors.push({...door,y:base})
      function draw(x,z,y,w,h,d,col){
        const [a,r]=world(x,z)
        box(a,base+y,r,w,h,d,angle,col)
      }
      for(const p of pieces)draw(p.x,p.z,p.y,p.w,p.h,p.t,p.color)
      for(const r of rooms){
        const x=r.x+r.w/2,z=r.z+r.d/2,hall=r.kind==='room'
        draw(x,z,-.18,r.w,.36,r.d,hall?'#967355':'#cebfac')
        draw(x,z,4.345,r.w,.21,r.d,hall?ink:stone)
        for(let n=.6;n<r.d;n+=hall ? .48 : 1.2)
          draw(x,r.z+n,.002,r.w,.004,.013,hall?'#674932':'#a39585')
        for(let n=1;n<r.w;n+=3.2)draw(r.x+n,z,4.18,.08,.12,r.d,trim)
      }
      if(snapshot){
        const pt=(x,z)=>{const [u,v]=world(x,z);return [u,apronHeight(x,z,snapshot.mesh),v]}
        for(let j=0;j<apron;j++)for(let k=-8;k<8;k++){
          const x=k*half/8,u=(k+1)*half/8
          quad(pt(x,j),pt(x,j+1),pt(u,j+1),pt(u,j),j%2?'#b8afa1':'#bcb4aa')
        }
      }
      for(const [title,x,z,y,w,tint] of [[name,-8.1,.34,1.72,5.33,cream],[gallery,9,-39.8,2.25,5.76,ink],['Museum Lounge',35.9,-62.65,2.28,3.45,cream]]){
        const [a,b]=world(x,z)
        labels.push({name:title,engraved:true,theme:{tint},plaque:base+y,letterHeight:.19,
          projection:.03,front:{a,c:b,nx:s,nz:c,l:w}})
      }
      if(snapshot?.offset)for(const [x,z,turn] of seats){
        const [a,b]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(angle+turn).setPosition(a,base,b),snapshot.offset)
      }
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      // Local volumes match the five room slabs. The apron stays outdoors.
      const covers=G.sys.rainCovers??=new Map()
      const volumes=rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.36,top:4.45}))
      const mount=()=>{if(root.parent===parent&&parent.parent)covers.set(root,volumes)}
      const retire=()=>covers.delete(root)
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      mount()
      const material=new T.MeshStandardMaterial({color:0xaac5ca,opacity:.23,transparent:true,
        roughness:.16,depthWrite:false})
      const geo=new T.BoxGeometry()
      const lightsMesh=new T.InstancedMesh(geo,material,panes.length)
      panes.forEach((p,n)=>lightsMesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t)
        .setPosition(p.x,p.y,p.z)))
      lightsMesh.userData.lightSource=false
      lightsMesh.onBeforeRender=update
      root.add(lightsMesh)
      const rail=new T.MeshStandardMaterial({color:0x503f35})
      for(const leaf of moving){
        const group=leaf.group=new T.Group()
        group.position.set(leaf.x,0,leaf.z)
        root.add(group)
        for(const [x,y,w,h,mat] of [[0,1.33,1.08,2.66,material],[-leaf.k*.51,1.33,.05,2.66,rail],
          [0,.08,1.08,.12,rail],[0,2.61,1.08,.08,rail]]){
          const mesh=new T.Mesh(geo,mat)
          mesh.position.set(x,y,0)
          mesh.scale.set(w,h,mat===rail ? .056 : .026)
          group.add(mesh)
        }
      }
      for(const n of [1,4,7,9,12,14,19]){
        const [x,y,z]=lights[n]
        const light=new T.PointLight(0xffe2b9,13,8,2)
        light.position.set(x,y-.16,z)
        root.add(light)
      }
      lightsMesh.addEventListener('dispose',()=>{
        retire()
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        root.removeEventListener('removed',retire)
        for(const release of releases)release?.()
        for(const leaf of moving)if(leaf.group?.parent===root)leaf.group=null
        geo.dispose();material.dispose();rail.dispose()
      })
      return true
    }}
  return art
}

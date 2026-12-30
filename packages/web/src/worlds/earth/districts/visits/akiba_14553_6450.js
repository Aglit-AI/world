// Akihabara 1F • Electric Town unpaid passage • 2026-12-28
// OSM contributors / OpenFreeMap 20261220_080001_pt, 14/14553/6450.
// Level 0 tunnel footway (-43,-30.7) → (-45,.9) → (-44.5,5.2)
// and Electric Town gate (-34.8,-11.3) in metres from the tile witness.
// https://www.jreast.co.jp/en/e/stations/e41.html (1F, undated)
// https://www.atre.co.jp/storage/pdf/newsrelease/519_0612akihabara.pdf p1, 2019-06-12
// https://ascii.jp/img/2019/02/15/717534/l/031b2df510dd295f.jpg (station board)
// https://machi-ga.com/13_tokyo/akihabarast/akihabarast044.jpg
// https://img.bigfang.tw/2023/12/1702389019-f99687dd719c4e8bc6a39e946c3d9ef7-768x512.jpg
// https://assets.st-note.com/img/1769880507-2RBvS64fnblQA1uEycHXJkOw.png?width=1200
// Both ends are open passages. Bay widths, furnishings, palette and grade
// transitions estimated. Only the atré entrance cluster is included.
// https://www.atre.co.jp/akihabara/floorguide/27/112/
// https://www.atre.co.jp/storage/img/floormap/tni1260925133009.svg
// JR gate aligned at plan y250. East entrance y218. Fit and casework estimated.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const id='akiba-electric-town',name='Akihabara Station · Electric Town'
const granite='#c1b9af',cream='#e6ded0',pink='#b98e80',bronze='#504037'
const steel='#758087',dark='#263037',yellow='#efb83d',green='#238d61'
const W=10,gate=14.4,portal=7.5,head=4.25
const near=(a,b,t=1.15)=>Math.abs(a-b)<t

export function apply(data,frame,key,i,j){
  if(i!==14553||j!==6450)return
  const [cx,cz]=frame.position(35.6983,139.773)
  const marks=[[-49.8,-31.6],[-19.2,-29.2],[-37.2,4.3],[-99.3,2.8],[-55.6,-24.8]]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.protected||h.authored||h.campusArt||h.profile||h.model||h.part||h.lift||
      h.residence||h.tiered||h.rim.length!==1||Math.hypot(h.x-cx,h.z-cz)>90)continue
    const ring=h.rim[0],n=ring.length
    const ids=marks.map(([a,b])=>ring.findIndex(([x,z])=>near(x,cx+a)&&near(z,cz+b)))
    if(ids.includes(-1))continue
    const edge=(a,b)=>(a+1)%n===b?a:(b+1)%n===a?b:-1
    const north=edge(ids[0],ids[1]),south=edge(ids[2],ids[3])
    if(north<0||south<0)continue
    const left=cx-49.2
    function crossing(k,x){
      const [u,v]=ring[k],[m,nz]=ring[(k+1)%n]
      return v+(nz-v)*(x-u)/(m-u)
    }
    const z0=crossing(north,left+W/2),L=crossing(south,left+W/2)-z0
    if(!near(L,35.4,1.5))continue
    const world=(x,z)=>[left+x,z0+z],local=(x,z)=>[x-left,z-z0]
    stationSpans(data,left+W/2,z0,L)
    const art=passage(world,local,ring,north,south,L,cz-11.3-z0)
    Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',
      unknown:false,pitched:false})
    return
  }
}

// OpenFreeMap 20261220_080001_pt, metres from the north opening.
// Layer 2/4/6 paths (including 13932214150 and 13955237482) end
// upstairs. The street fitter otherwise brings each short run back to
// the pavement. Keep their shared nodes and solids above the 4.47 m cap.
// Deck heights and transition lengths are estimates, not public routes.
function stationSpans(data,cx,cz,L){
  const clearance=(x,z)=>Math.min(
    Math.max(0,Math.abs(x-cx-2.2)-11,cz-z,z-cz-L),
    Math.max(0,cx-21-x,x-cx+5,cz+7-z,z-cz-31))
  const deckFloor=(x,z)=>Math.max(0,5.45-clearance(x,z)*.32)
  const railFloor=(ground,x,z)=>{
    // A route can continue well beyond the station. Blend down to the
    // ordinary track datum, with no override past the transition.
    const d=clearance(x,z)
    if(d>=52)return -Infinity
    const level=ground(cx,cz)+6.15-d*.12
    return d<=40?level:Math.min(level,ground(x,z)+(52-d)*.25)
  }
  const bearing=(ground,x,z)=>clearance(x,z)===0?ground(cx,cz)+.075+head+.22:ground(x,z)-.5
  const span={railFloor,bearing}
  const surface=ground=>(x,z)=>Math.max(ground(x,z),railFloor(ground,x,z)+.79)
  for(const cell of data.cells.values()){
    for(const s of cell.roads){
      const r=s[7]
      if(r?.bridge&&(r.kind==='footway'||r.kind==='steps')&&
         s[4]===2.3&&clearance(s[0],s[1])<20)s.deckFloor=deckFloor
    }
    // The two east-west rail bridges (1815799250). Their crossheads
    // bear on the hall roof within the span. Leave other lines alone.
    for(const [x,z,dx,dz,,,,r] of cell.rails){
      if(r?.kind!=='rail'||!r.bridge||Math.abs(x-cx)>2||Math.abs(dx)<5*Math.abs(dz))continue
      const intercept=z-cz-(x-cx)*dz/dx
      if(near(intercept,16.75)||near(intercept,20.93))r.stationSpan=span
    }
    // Layer 8 polygons 890287422 and 605388922. Retain all four edges
    // and place the setback stripe on the side facing the pair of tracks.
    for(const site of cell.sites){
      const ring=site.ring
      if(site.kind!=='platform'||ring?.length!==4)continue
      const edges=[]
      for(let i=0;i<4;i++){
        const [x,z]=ring[i],[u,v]=ring[(i+1)%4]
        const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
        if(Math.min(x,u)>cx-45||Math.max(x,u)<cx+165||!near(len,230,5))continue
        const intercept=z-cz-(x-cx)*dz/dx
        const side=near(intercept,14.4)?-1:near(intercept,22.6)?1:0
        if(side)edges[i]=[-dz*side*Math.sign(dx)/len,Math.abs(dx)*side/len]
      }
      if(edges.length)site.stationPlatform={surface,edges,lift:.31}
    }
  }
}

function passage(world,local,ring,north,south,L,mid){
  const a=mid-6,b=mid+6
  const stops=[{edge:north,z:0,sign:-1,label:'Electric Town North Exit'},
    {edge:south,z:L,sign:1,label:'Electric Town South Exit'}]
  const rooms=[],features=[],doors=[],footprints=[],obstacles=[],components=[]
  const plan={building:id,id:'1',floorLabel:'1F',revision:3,y:0,estimated:true,excerpt:true,
    source:'https://www.jreast.co.jp/en/e/stations/e41.html',trainingEligible:false,
    mapOrigin:'generated-collision',rooms,features,doors,footprints,furniture:[],windows:[],
    stairs:[],lifts:[],screens:[],cuts:[]}
  const plans=[plan]
  function room(code,label,x,z,w,d){
    rooms.push({id:id+'-'+code,name:label,kind:'hall',x,z,w,d,estimated:true})
  }
  room('north','North passage',0,0,W,a)
  room('hall','Electric Town concourse',0,a,W,b-a)
  room('south','South passage',0,b,W,L-b)
  room('gate','Ticket gates',W,a,gate-W,b-a)
  doors.push([W/2,a,W,0],[W/2,b,W,0],[W,mid,0,b-a])
  for(const p of stops){
    const [x,z]=world(W/2,p.z),key=id+(p.sign<0?'-north':'-south')
    p.door={id:key,x,z,normal:p.sign<0?Math.PI:0,length:portal,primary:p.sign<0}
    if(p.sign>0)Object.assign(p.door,{mapSide:p.label,approach:4})
    doors.push([W/2,p.z,portal,0])
    features.push({id:key,kind:'exit',publicEntry:true,outdoors:true,to:[],
      x:W/2,z:p.z,name:p.label})
  }
  const door=stops[0].door
  const mouth=mid-3.55,front=mid-12,back=mid+10.6
  const bays=[[0,mouth-2],[mouth+2,L]]
  room('atre','アトレ秋葉原1・食品',-15.5,front,15.5,back-front)
  rooms[rooms.length-1].labelAt=[-3,mouth]
  doors.push([0,mouth,0,4])
  plan.doorIds=[null,null,null,door.id,stops[1].door.id,null]
  for(const [key,label,x,z] of [
    ['coffee','猿田彦珈琲',-5,mid-7],['donq','ドンク',-13,mid-2],
    ['milk','Cow Cow Kitchen',-5.7,mid+4],['cake','キャトル',-7,mid+2]
  ])features.push({id:id+'-'+key,kind:'info',name:label,x,z,to:[]})
  const staging=new WeakMap()
  const mountedState=()=>floor==null?null:{floor,terrain}
  let active887
  function release(state){
    if(active887!==state)return
    active887=undefined
    floor=undefined
    terrain=undefined
    footprints.length=obstacles.length=components.length=0
  }
  function accept(state){
    active887=state
    floor=state.floor
    terrain=state.terrain
    for(const list of [footprints,obstacles,components])list.length=0
    footprints.push(...state.footprints)
    obstacles.push(...state.obstacles)
    components.push(...state.components)
  }
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const blocked=(x,z)=>obstacles.some(([u,y,v,w,h,d])=>y<2&&y+h>.08&&
    Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)
  const rim=ring.map(p=>local(...p))
  let floor,terrain
  // Keep the full mapped wall except the actual opening, including the
  // part of Atre 1 west of the concourse. Wall and visual use the same cuts.
  function cut(i){
    const stop=stops.find(p=>p.edge===i)
    if(!stop)return
    const l=rim[i],r=rim[(i+1)%rim.length]
    const point=x=>[x,l[1]+(r[1]-l[1])*(x-l[0])/(r[0]-l[0])]
    const start=point((W-portal)/2),end=point((W+portal)/2)
    return l[0]<r[0]?[l,start,end,r]:[l,end,start,r]
  }
  const run=5
  function apron(x,z){
    const d=Math.max(-z,z-L,0)
    return floor+(terrain(...world(x,z))+.018-floor)*Math.min(1,d/run)
  }
  return {id,door,entryId:door.id,edgeHall:true,approach:6,plans,components,
    site:{retainShops:true},streetEdges:new Set(rim.map((_,i)=>i).filter(i=>!cut(i))),
    wall(){},
    splitContact(i,wall){
      const q=cut(i)
      if(!q)return false
      for(const k of [0,2])wall(...world(...q[k]),...world(...q[k+1]))
      return true
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(Math.abs(x)>100||Math.abs(z)>65)return false
      if(locate(x,z))return blocked(x,z)
      if(Math.abs(x-W/2)<portal/2&&z>=-run&&z<=L+run)return false
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [x0,z0]=rim[i],[x1,z1]=rim[j]
        if((z0>z)!==(z1>z)&&x<x0+(x1-x0)*(z-z0)/(z1-z0))inside=!inside
      }
      return inside
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      if(locate(x,z))return floor
      if(Math.abs(x-W/2)<=portal/2&&z>=-run&&z<=L+run)return apron(x,z)
    },
    mapAt(u,v,y){
      if(floor==null||!Number.isFinite(y))return
      const [x,z]=local(u,v)
      if(z<=0||z>=L||x< -15.5||x>gate||blocked(x,z))return
      // campusFloor subtracts the current north threshold terrain, which
      // may have refreshed since the slab and contacts were built.
      const above=y+terrain(door.x,door.z)-floor
      if(above<-.45||above>2.75)return
      const r=locate(x,z)
      if(r)return {name,building:id,plans,obstacles,id:plan.id,x,z,room:r.name,planAngle:0,outline:true}
    },
    interior(host,{ground,box,store,offset,solid,parent,T}){
      // Both approaches share the corrected plaza mesh in terrain.js.
      // Rise from paving to slab is 57 mm over 5 m at either end.
      const floor=ground(...world(W/2,-run))+.075
      const obstacles=[],components=[],footprints=[]
      const state={floor,terrain:ground,obstacles,components,footprints}
      staging.set(parent,state)
      parent.addEventListener('added',()=>accept(state))
      parent.addEventListener('removed',()=>release(state))
      bindVisitSlab(ground,parent,[...world(0,0),1,0],[[-15.5,0,-back,-front]])
      for(const p of stops)host.doors.push({...p.door,y:floor})
      function part(x,y,z,w,h,d,c,role){
        const [u,v]=world(x,z)
        box(u,floor+y,v,w,h,d,0,c,role)
      }
      function solidPart(x,z,w,d,lo,hi,c,kind='wall'){
        part(x,(lo+hi)/2,z,w,hi-lo,d,c)
        const [u,v]=world(x,z)
        if(store)store.add(solid(offset.x+u,offset.z+v,w/2,d/2,0,offset.y+floor+lo,offset.y+floor+hi,kind))
        if(kind!=='wall'||lo>2||hi<=.08)return
        obstacles.push([x,lo,z,w,hi-lo,d])
        for(const r of rooms){
          const l=Math.max(x-w/2,r.x),right=Math.min(x+w/2,r.x+r.w)
          const n=Math.max(z-d/2,r.z),s=Math.min(z+d/2,r.z+r.d)
          if(right-l<.001||s-n<.001)continue
          footprints.push({kind:hi>2?'partition':'furniture',points:[[l,n],[right,n],[right,s],[l,s]]})
        }
      }
      for(const r of rooms){
        const x=r.x+r.w/2,z=r.z+r.d/2
        solidPart(x,z,r.w,r.d,-.22,0,granite,'roof')
        solidPart(x,z,r.w,r.d,head,head+.22,cream,'roof')
      }
      // Granite grid, darker bands and the continuous ribbed guidance strip.
      for(let i=1;i<Math.floor(L);i++){
        const width=i>a&&i<b?gate:W
        part(width/2,.002,i,width,.004,i%5?.016:.19,'#938f88')
      }
      for(let i=1;i<W;i++)part(i,.005,L/2,.014,.004,L,'#928b84')
      const lane=4.6
      part(lane,.012,L/2,.35,.012,L,yellow)
      for(let k=-2;k<=2;k++)part(lane+k*.066,.021,L/2,.026,.007,L,'#f6d761')
      part((gate-1+lane)/2,.012,mid,gate-1-lane,.012,.35,yellow)
      for(const p of stops){
        for(const sign of [-1,1]){
          const x=W/2+sign*(W+portal)/4
          solidPart(x,p.z-p.sign*.34,(W-portal)/2,.68,-.22,head,cream)
        }
      }
      for(const [lo,hi] of bays)solidPart(.09,(lo+hi)/2,.18,hi-lo,0,head,bronze)
      solidPart(.09,mouth,.18,4,3.32,head,bronze)
      for(const z of [front+.08,back-.08])solidPart(-7.75,z,15.5,.16,0,head,cream)
      solidPart(-15.42,(front+back)/2,.16,back-front-.32,0,head,bronze)
      for(let i=1;i<16;i++)part(-i,.002,(front+back)/2,.018,.004,back-front-.32,'#99877b')
      for(let i=1;i<23;i++)part(-7.67,.003,front+i,15.34,.003,.018,'#9c8c7f')
      // Retail blocks follow the directory, with clear customer aisles on both sides of the island.
      const oak='#ba8755',milk='#ede4cf',coffee='#46372f'
      function display(x,z,w,d,side,c,product){
        solidPart(x,z,w,d,0,.72,c)
        const dx=side===0?0:side, dz=side===0?1:0
        const len=dz?w:d
        const u=x+dx*(w/2-.35),v=z+dz*(d/2-.35)
        const at=(t,y,k,width,h,depth,col)=>part(u+dz*t+dx*k,y,v+dx*t+dz*k,
          dz?width:depth,h,dz?depth:width,col)
        at(0,.1,.354,len,.16,.02,coffee)
        at(0,.73,0,len,.045,.72,milk)
        at(0,1.24,0,len,.042,.71,bronze)
        at(0,1.209,0,len-.08,.014,.06,LANTERN)
        const [px,pz]=world(u,v)
        const cover=new T.Mesh(new T.BoxGeometry(dz?len:.68,.47,dz ? .68 : len),
          new T.MeshStandardMaterial({color:0xd8eff4,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide}))
        cover.position.set(px,floor+.986,pz)
        cover.geometry.addEventListener('dispose',()=>cover.material.dispose())
        parent.add(cover)
        if(store)store.add(solid(px+offset.x,pz+offset.z,(dz?len:.72)/2,(dz ? .72 : len)/2,0,
          floor+offset.y+.72,floor+offset.y+1.265,'wall'))
        obstacles.push([u,.72,v,dz?len:.72,.545,dz ? .72 : len])
        const count=Math.ceil(len/.55)
        for(let j=0;j<count;j++){
          const t=(j+.5)*len/count-len/2
          at(t,.775,0,.42,.035,.48,bronze)
          for(const k of [-.11,.11])at(t,.847,k,.31,.11,.18,j%3?product:milk)
          at(t,.81,.27,.155,.075,.018,cream)
          if(j%3===0)at(t-len/count/2,.982,.325,.035,.49,.035,steel)
        }
        at(0,2.91,0,len,.25,.8,c)
        at(0,2.77,.23,len-.12,.024,.04,LANTERN)
        for(const sign of [-1,1])at(sign*(len/2-.22),(head+3.035)/2,0,.045,head-3.035,.045,bronze)
      }
      display(-2.45,mid+4.54,4.85,11.8,-1,'#435d72','#d6a762')
      display(-9.65,mid+2.54,3.72,5.76,1,coffee,'#c28a52')
      display(-9.65,mid+7.93,3.72,5.02,1,oak,'#bd6959')
      display(-8.7,mid-8.13,5.36,7.32,1,coffee,'#965439')
      display(-13.3,mid-6,3.84,3.72,0,oak,'#d79447')
      for(const x of [-13.4,-6.35,-2.5])for(const z of [mouth+1,mid+3,mid+8,mid-9]){
        part(x,head-.055,z,.46,.11,.46,bronze)
        part(x,head-.118,z,.36,.02,.36,LANTERN)
        components.push({id:id+'-atre-light-'+components.length,lightSource:true,glass:false,
          light:{kind:'downlight',position:[x,head-.118,z],floorId:'1',color:'#ffe5be',control:'dusk',groupId:id}})
      }
      for(const [n,s] of [[0,a],[b,L]])solidPart(W-.09,(n+s)/2,.18,s-n,0,head,cream)
      for(const z of [a,b])solidPart((W+gate)/2,z,gate-W,.22,0,head,steel)
      // Keep both banks of windows outside the open portal. Displays and translucent glazing are
      // separate from the lights, behind the public side of the arcade.
      for(let n=2;n<L-2;n+=2.5){
        if(Math.abs(n-mouth)<3.25)continue
        part(.21,1.52,n,.05,2.94,2.42,'#876346')
        for(const y of [.68,1.33,1.98])part(.33,y,n,.22,.06,2.3,cream)
        part(.51,1.6,n,.065,3.2,.073,bronze)
        part(.37,3.34,n,.4,.36,2.5,n<a?bronze:'#995e42')
      }
      for(const [lo,hi] of bays){
        const z=(lo+hi)/2,d=hi-lo
        solidPart(.33,z,.3,d,0,.25,steel)
        obstacles.push([.5,.25,z,.07,2.95,d])
        footprints.push({kind:'partition',points:[[.465,lo],[.535,lo],[.535,hi],[.465,hi]]})
        const [u,v]=world(.5,z)
        if(store)store.add(solid(u+offset.x,v+offset.z,.035,d/2,0,floor+offset.y+.25,floor+offset.y+3.2))
      }
      for(const z of [mid-5,mid+5]){
        solidPart(7.55,z,1.14,1.14,0,head,bronze)
        part(6.966,2.04,z,.036,1.93,.83,dark)
        part(6.937,2.04,z,.023,1.69,.67,'#5182a3')
        part(7.55,3.85,z,1.22,.045,1.22,steel)
      }
      // The public map and walk both end at the paid boundary.
      solidPart(gate-.12,mid,.24,b-a,0,1.12,dark)
      // Stop the route at the gate line even if the player jumps the paddles.
      // A recessed backing closes the unmodelled paid side, not a destination.
      solidPart(gate+.06,mid,.12,b-a,0,head,'#343c40')
      part(gate-.17,3.39,mid,.36,.54,b-a,green)
      for(let j=1;j<6;j++)part(gate-.04,2.1,a+j*2,.08,1.96,.06,steel)
      for(let k=0;k<10;k++){
        const z=a+.6+k*1.2
        solidPart(gate-.77,z,1.3,.34,0,.97,steel)
        part(gate-.77,1,z,1.31,.1,.36,dark)
        part(gate-1.44,.73,z,.04,.18,.24,green)
        part(gate-1.02,1.07,z,.26,.04,.27,'#62afbd')
      }
      for(let z=1.6;z<L;z+=3.1)for(const x of [2.2,5.5,8.8]){
        part(x,head-.03,z,.43,.06,.43,steel)
        part(x,head-.07,z,.32,.032,.32,LANTERN)
        components.push({id:id+'-light-'+components.length,lightSource:true,glass:false,
          light:{kind:'downlight',position:[x,head-.07,z],floorId:'1',color:'#fff3d9',control:'dusk',groupId:id}})
      }
      components.push({id:id+'-west-glass',glass:true,lightSource:false})
      // Suspended yellow wayfinding blades, each pointing out to its own plaza.
      for(const p of stops){
        const z=p.z-p.sign*4
        for(const x of [3.7,6.3])part(x,3.96,z,.047,.58,.047,dark)
        part(5,3.42,z,3.6,.54,.13,dark)
        part(5,3.42,z-p.sign*.07,3.5,.44,.035,yellow)
        for(const sign of [-1,1]){
          const x=5+sign*1.4
          part(x,3.41,z-p.sign*.092,.05,.28,.018,dark)
          for(let k=0;k<3;k++)for(const dir of [-1,1])
            part(x+dir*k*.04,3.55-k*.04,z-p.sign*.092,.05,.05,.018,dark)
        }
      }
      if(parent.parent)accept(state)
    },
    drawElevation(host,{i,T,box,quad,parent,top}){
      const points=cut(i)
      if(!points)return false
      const state=staging.get(parent)??mountedState()
      if(!state)return false
      const floor=state.floor
      const apron=(x,z)=>floor+(state.terrain(...world(x,z))+.018-floor)*Math.min(1,Math.max(-z,z-L,0)/run)
      const p=stops.find(v=>v.edge===i)
      const [first,l,r,last]=points
      const point=([x,z],y)=>{
        const [u,v]=world(x,z)
        return [u,y,v]
      }
      const wall=(a,b,lo,hi,c)=>quad(point(a,hi),point(b,hi),point(b,lo),point(a,lo),c)
      wall(first,l,floor-4,floor+head,cream)
      wall(r,last,floor-4,floor+head,cream)
      wall(first,last,floor+head,top,cream)
      const slope=(last[1]-first[1])/(last[0]-first[0]),angle=-Math.atan(slope)
      function strip(x,y,out,w,h,d,c){
        const [u,v]=world(x,p.z+(x-W/2)*slope+out*p.sign)
        box(u,floor+y,v,w,h,d,angle,c)
      }
      const northFace=p.sign<0
      strip(5,5.64,.14,17,2.78,.24,pink)
      for(let k=-8;k<=8;k++)strip(5+k,5.64,.27,.018,2.76,.02,'#89695e')
      for(const y of [4.29,5.15,6.1,7])strip(5,y,.268,17,.018,.02,'#93766e')
      for(let x=Math.min(first[0],last[0])+1.6;x<Math.max(first[0],last[0])-1;x+=3){
        for(const y of [8.4,12.3,16.2]){
          if(floor+y+1>top)continue
          strip(x,y,.06,1.4,1.83,.1,steel)
          strip(x,y,.124,1.26,1.69,.04,northFace?'#57727b':'#448983')
        }
      }
      // Ordinary station lettering, no advertising artwork.
      const canvas=document.createElement('canvas')
      canvas.width=1024;canvas.height=180
      const ctx=canvas.getContext('2d')
      ctx.textAlign='center';ctx.fillStyle='#fffdf4'
      ctx.shadowColor='#4c3936';ctx.shadowBlur=6;ctx.shadowOffsetY=4
      ctx.font='bold 88px sans-serif';ctx.fillText('秋 葉 原 駅',512,87)
      ctx.font='bold 62px sans-serif';ctx.fillText('Akihabara Station',512,158)
      const tex=new T.CanvasTexture(canvas)
      tex.colorSpace=T.SRGBColorSpace
      const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
      const label=new T.Mesh(new T.PlaneGeometry(8,1.41),mat)
      label.position.set(...point([5,p.z+.33*p.sign],floor+5.68))
      label.rotation.y=angle+(northFace?Math.PI:0)
      label.geometry.addEventListener('dispose',()=>{tex.dispose();mat.dispose()})
      parent.add(label)
      if(northFace){
        const board=document.createElement('canvas')
        board.width=768;board.height=128
        const g=board.getContext('2d')
        g.fillStyle=bronze;g.fillRect(0,0,768,128)
        g.textAlign='center';g.font='64px sans-serif';g.fillStyle='#fff3cf'
        g.fillText('atré  秋葉原 1',384,86)
        const map=new T.CanvasTexture(board)
        map.colorSpace=T.SRGBColorSpace
        const sign=new T.Mesh(new T.PlaneGeometry(3.84,.64),new T.MeshBasicMaterial({map}))
        sign.position.set(...point([.198,mouth],floor+3.76))
        sign.rotation.y=Math.PI/2
        sign.geometry.addEventListener('dispose',()=>{map.dispose();sign.material.dispose()})
        parent.add(sign)
      }
      if(northFace)for(const [lo,hi] of bays){
        const glass=new T.Mesh(new T.BoxGeometry(.032,2.95,hi-lo),
          new T.MeshStandardMaterial({color:0xb7d6da,opacity:.32,transparent:true,depthWrite:false}))
        glass.position.set(...point([.5,(lo+hi)/2],floor+1.725))
        glass.geometry.addEventListener('dispose',()=>glass.material.dispose())
        glass.name=id+'-west-glass'
        parent.add(glass)
      }
      const paving=(x,d)=>{
        const z=p.z+p.sign*d
        return point([x,z],apron(x,z))
      }
      for(let j=0;j<10;j++)for(let k=0;k<10;k++){
        const x=(W-portal)/2+k*portal/10,d=j*run/10
        const pts=[paving(x,d),paving(x,d+.5),paving(x+.75,d+.5),paving(x+.75,d)]
        if(northFace)pts.reverse()
        quad(...pts,k===4?yellow:(j+k)%2?'#aca39a':'#bcb3ab')
      }
      return true
    }
  }
}

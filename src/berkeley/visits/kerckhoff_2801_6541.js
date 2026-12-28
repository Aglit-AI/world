// map-ref: ucla-kerckhoff-2 · ASUCLA public route study, 2026-12-28
// UCLA Institute of Archaeology, 7–8 Feb 2020, p7 ASUCLA north-up F2 plan.
// https://ioa.ucla.edu/sites/default/files/media/assets/Program%20with%20Abstracts%20-%208th%20Graduate%20Archaeology%20Research%20Conference.pdf#page=7
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/KERCKHOFF.pdf (survey origin)
// https://www.asucla.ucla.edu/accessibility (west F2 bridge, first-floor path below)
// https://www.asucla.ucla.edu/ucla/kerckhoff-coffeehouse (F2, stained glass, brick, wood)
// https://images.squarespace-cdn.com/content/v1/61b244bd3419a10c6b5ea8d7/e539b96a-ca76-477d-a168-80efb0ab27bc/Kerckhoff%2BCoffeehouse.jpg
// https://newsletter.alumni.ucla.edu/connect/2022/march/campus-eats/images/Kerckhoff%20Coffee%20House.jpg
// https://images.squarespace-cdn.com/content/v1/61b244bd3419a10c6b5ea8d7/d8a2630f-50c0-405e-8644-708661790a2c/KH-Coffeehouse-Patio-2.jpg
// https://cdn.shopify.com/s/files/1/0296/9062/6101/files/220326_RAD_UCLA-0002_1024x1024.jpg?v=1708968189
// OpenFreeMap 20261220, OSM contributors, z14/2801/6541. Confirmed topology,
// estimated partitions, patio arch, hinge motions, counter, furniture and section.
// Ackerman east lobby is separately owned. No access to galleries, lift, stairs or other levels.
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'
import {handmade} from '../handmade.js'

const id='ucla-kerckhoff',name='Kerckhoff Hall',sides=[-1,1]
const cream='#efdbb5',brick='#9c5040',oak='#684332',iron='#393434',stone='#caa77f'
const available=b=>!b.protected&&!b.authored&&!b.campusArt&&!b.profile&&!b.model&&!b.part&&
  !b.lift&&!b.residence&&!b.tiered&&b.rim?.length===1

export async function apply(data,frame,key,i,j){
  if(i!==2801||j!==6541)return
  const [cx,cz]=frame.position(34.070548,-118.443600)
  const near=([x,z],a,b)=>Math.hypot(x-cx-a,z-cz-b)<.65
  const matches=[],links=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!available(b)||b.height!==26)continue
    const r=b.rim[0]
    if(r.length===57&&near(r[0],-17.64,-4.32)&&near(r[22],28.37,4.58)&&
      near(r[23],11.05,4.58)&&near(r[24],11.05,20.41)&&near(r[56],-17.64,-.36))matches.push(b)
    if(r.length===4&&near(r[0],-32.48,-4.32)&&near(r[1],-17.64,-4.32)&&
      near(r[2],-17.64,-.36)&&near(r[3],-32.48,-.36))links.push({cell,b})
  }
  if(matches.length!==1||links.length!==1)return
  const hall=matches[0],{cell,b}=links[0],ring=hall.rim[0],bridge=b.rim[0]
  if(![0,56].every((n,k)=>ring[n].every((v,m)=>Math.abs(v-bridge[k+1][m])<.01)))return
  const local=r=>r.map(([x,z])=>[x-cx,z-cz])
  // Keep one tile registration for the pair. A missing adjacent module
  // leaves the guarded Kerckhoff span fully usable.
  const union=await import('../ackermanEast.js').catch(()=>null)
  const art=visit(cx,cz,local(ring),local(bridge),
    deck=>union?.attachUnion(data,cx,cz,bridge,deck))
  // The connector is encoded as a solid 26 m tower. Its four surveyed
  // corners now define the deck and both parapets under the same owner.
  // https://www.openstreetmap.org/way/422876519 (layer 1, entrances at
  // both ends). Direct OSM adds nodes along the four tile edges. Match the
  // same corners and edge envelope, never an adjoining wing or a courtyard.
  const [[left,top],,[right,bottom]]=bridge
  ;(data.authoredSpans??=[]).push({rim:b.rim,matchesSpan(source){
    if(source.direct&&Number(source.id)!==422876519)return false
    if(source.rim.length!==1)return false
    const [points]=source.rim,t=.65
    return bridge.every(([a,b])=>points.some(([x,z])=>Math.hypot(x-a,z-b)<t))&&
      points.every(([x,z])=>x>=left-t&&x<=right+t&&z>=top-t&&z<=bottom+t&&
        Math.min(Math.abs(x-left),Math.abs(x-right),Math.abs(z-top),Math.abs(z-bottom))<t)
  }})
  cell.houses.splice(cell.houses.indexOf(b),1)
  Object.assign(hall,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',
    unknown:false,pitched:false,colour:brick,tile:'#805349'})
  const mask=data.mask
  if(mask){
    const prior=mask.paving
    mask.paving=(x,z)=>art.paved(x-cx,z-cz)||!!prior?.(x,z)
  }
}

function visit(cx,cz,r,bridge,connect){
  const [east,south]=r[22],[patio]=r[23],[west,lo]=r[0],hi=r[56][1]
  const end=bridge[0][0],mid=(lo+hi)/2,entry=south+1.94,limit=entry+1.73
  const cafe=8.55,turn=4.65,north=-10.85,deckEnd=east,flat=patio+7.25
  const door={x:cx+patio,z:cz+entry,length:2.66,normal:Math.PI/2,primary:true}
  const rooms=[],doors=[],features=[],footprints=[],obstacles=[],pieces=[],hits=[],panes=[],seats=[],lamps=[],leaves=[]
  const plan={id:'2',building:id,revision:2,floorLabel:'2',partial:true,estimated:true,y:0,
    rooms,doors,features,footprints,obstacles,windows:[],furniture:[],
    source:'https://ioa.ucla.edu/sites/default/files/media/assets/Program%20with%20Abstracts%20-%208th%20Graduate%20Archaeology%20Research%20Conference.pdf#page=7'}
  const plans=[plan]
  function room(key,label,x,z,u,v,kind='hall'){
    rooms.push({id:key,name:label,x,z,w:u-x,d:v-z,kind,estimated:true})
  }
  room('bridge','Student Union walkway',west,lo,turn,hi)
  room('turn','',turn,lo,cafe,limit)
  room('patio','',cafe,south,patio,limit)
  room('coffee','Kerckhoff Coffeehouse',cafe,north,east,south,'room')
  const locate=(x,z)=>rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  const outdoors=(x,z)=>x>=patio&&x<=deckEnd&&z>=south&&z<=south+11
  const onBridge=(x,z)=>x>=end&&x<=west&&z>=lo&&z<=hi
  function exit(key,label,x,z,width){
    features.push({id:key,name:label,kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]})
    doors.push([x,z,0,width])
  }
  exit('patio','Kerckhoff Patio',patio,entry,door.length)
  // Both landings share the existing deck datum even across cell bakes.
  const deck=surface=>Math.max(surface(door.x,door.z)+.07,surface(cx-23.6,cz+mid)+4.05)
  const joined=connect(deck)
  // The west passage is not a street entrance.
  features.push({id:'west',name:'Ackerman Union bridge',kind:'passage',x:west,z:mid,to:[]})
  doors.push([west,mid,0,2.16])
  doors.push([turn,mid,0,hi-lo],[cafe,entry,0,limit-south],[cafe,-.45,0,2.16])
  features.push({id:'order',name:'Coffee counter',kind:'service',x:20,z:-7.85,to:[],estimated:true})
  function footprint(x,z,w,d,kind,y,h){
    obstacles.push([x,y,z,w,h,d])
    footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  function add(x,z,y,w,h,d,color,kind){
    const p={x,z,y,w,h,d,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(!kind)return
    hits.push(p)
    if(kind==='partition'||kind==='furniture')footprint(x,z,w,d,kind,y-h/2,h)
  }
  const wall=(x,z,w,d,h=4.5,color=cream)=>add(x,z,h/2,w,h,d,color,'partition')
  const furnishing=(x,z,w,d,h,color)=>add(x,z,h/2,w,h,d,color,'furniture')
  for(const q of rooms){
    const x=q.x+q.w/2,z=q.z+q.d/2
    add(x,z,-.14,q.w,.28,q.d,q.kind==='hall'?'#c4af98':'#936b51','slab')
    add(x,z,4.62,q.w,.24,q.d,cream,'slab')
    for(let n=1;n<q.w;n++)add(q.x+n,z,.002,.014,.004,q.d,'#735643')
  }
  wall((west+cafe)/2,lo+.09,cafe-west,.18)
  wall((west+turn)/2,hi-.09,turn-west,.18)
  wall(turn+.09,(hi+limit)/2,.18,limit-hi)
  wall((turn+patio)/2,limit-.09,patio-turn,.18)
  wall((east+cafe)/2,north+.1,east-cafe,.2,4.5,brick)
  wall(east-.11,(north+south)/2,.22,south-north,4.5,brick)

  // Paired hinged doors swing toward the cafe and into the bridge lobby.
  // Keep cached access geometry at the full open pose.
  function pose(p,angle){
    return [p.x+.54*Math.sin(angle),p.z+p.side*(1.08-.54*Math.cos(angle)),-p.side*angle]
  }
  function pair(x,z,a,b){
    for(const [u,v] of [[a,z-1.08],[z+1.08,b]])wall(x,(u+v)/2,.23,v-u,4.5,brick)
    add(x,z,3.58,.23,1.84,2.16,oak,'lintel')
    for(const side of sides){
      const p={x,z,side,angle:0}
      leaves.push(p)
      const [a,b]=pose(p,Math.PI/2)
      footprint(a,b,1.08,.09,'partition',0,2.66)
    }
  }
  pair(west,mid,lo,hi)
  pair(cafe,-.45,north,south)
  // Open patio arch. The intact brickwork above all three cuts carries
  // the original upper facade. There is no generated room at the portal.
  for(const [a,b] of [[south,entry-1.33],[entry+1.33,limit]])wall(patio,(a+b)/2,.36,b-a,4.5,stone)
  add(patio,entry,4.15,.34,.7,2.66,cream,'lintel')
  for(let i=0;i<20;i++){
    const y=2.88+.92*Math.sqrt(1-((i+.5)/10-1)**2)
    add(patio,entry+(i-9.5)*.133,(3.8+y)/2,.38,3.8-y,.133,stone,'lintel')
    add(patio+.21,entry+(i-9.5)*.133,y,.09,.14,.133,cream)
  }
  wall(patio,(limit+r[24][1])/2,.24,r[24][1]-limit,4.5,brick)
  // Patio-facing leaded bays, each with one translucent sheet and one contact.
  const pitch=(east-patio)/4
  for(let i=0;i<4;i++){
    const x=patio+pitch*(i+.5)
    wall(x,south,pitch,.32,.86,brick)
    add(x,south,4.01,pitch,.98,.32,brick,'lintel')
    for(const k of sides)wall(x+k*(pitch/2-.35),south,.7,.32,4.5,brick)
    add(x,south,2.19,pitch-1.4,2.66,.035,'glass','partition')
    plan.windows.push([x,south,pitch-1.4,0])
    for(let j=-2;j<=2;j++)add(x+j*(pitch-1.4)/4,south,2.19,j%2?.06:.12,2.66,.21,cream)
    for(const y of [.84,2.82,3.54])add(x,south,y,pitch-1.27,.12,.44,cream)
  }
  wall((cafe+patio)/2,south,patio-cafe,.23,4.5,brick)

  // Counter at the brick wall. The equipment stands on the worktop.
  furnishing(19,-8.9,10,.94,1.04,oak)
  add(19,-8.9,1.09,10.1,.1,1.03,stone)
  for(let n=0;n<20;n++)add(14.25+n*.5,-8.41,.56,.43,.76,.045,'#825238')
  for(const x of [16,20,23]){
    add(x,-8.94,1.46,1.1,.64,.59,iron)
    add(x,-8.63,1.47,.93,.3,.06,stone)
    add(x,north+.2,2.65,2.9,1.03,.12,oak)
    add(x,north+.28,2.65,2.7,.89,.055,'#293432')
    for(let j=0;j<4;j++)add(x,north+.32,2.9-j*.17,1.7+.15*(j%2),.025,.02,cream)
  }
  for(const x of [14,22])wall(x,-2.55,.62,.62,4.5,cream)
  function table(x,z,out=false){
    const kind=out?'outside':'furniture'
    add(x,z,.39,1.26,.78,.75,out?iron:oak,kind)
    add(x,z,.79,1.3,.06,.78,out?cream:'#bc8d61')
    for(const side of sides){
      const a=z+side*1.03
      add(x,a,.23,1.39,.46,.43,iron,kind)
      add(x,a,.49,1.45,.06,.47,oak)
      seats.push([x,a,side===1?Math.PI:0])
    }
  }
  for(const x of [12.3,17.1,21.4,25.75])table(x,2.23)
  for(const x of [11.4,17.1,25.75])table(x,-4.68)
  for(const z of [10,13.6])for(const x of [13.2,16.65])table(x,z,true)
  for(const x of [12.3,17.1,21.4,25.75])for(const z of [2.23,-4.68]){
    add(x,z,3.99,.04,1.02,.04,iron)
    add(x,z,3.49,.94,.065,.94,iron)
    add(x,z,3.36,.78,.2,.78,LANTERN)
    add(x,z,3.22,.52,.08,.52,LANTERN)
    lamps.push([x,3.1,z])
  }
  for(const x of [-15,-9,-3,3,6.5])add(x,mid,4.44,.79,.12,.45,LANTERN)
  // Bridge deck is supported above the lower north-south path. It is
  // deliberately not a campusWalk override at the same horizontal position.
  const span=west-end
  add(end+span/2,mid,-.22,span,.44,hi-lo,stone,'slab')
  for(const z of [lo+.12,hi-.12]){
    add(end+span/2,z,.54,span,1.08,.24,brick,'outside')
    add(end+span/2,z,1.12,span,.08,.31,cream)
  }
  // Keep the end of the supported span bounded until the adjacent owner
  // supplies an Ackerman landing. Do not create a destination on bare air.
  if(!joined)add(end+.06,mid,.55,.12,1.1,hi-lo,iron,'outside')
  const touching=hits.filter(p=>p.y+p.h/2>.12&&p.y-p.h/2<1.85)
  let level,ground,origin,last=0
  function sync(p){
    const [x,z,yaw]=pose(p,p.angle)
    if(p.group){p.group.position.set(x,0,z);p.group.rotation.y=yaw}
    if(p.hit)Object.assign(p.hit,{x:origin.x+cx+x,z:origin.z+cz+z,c:Math.cos(yaw),s:Math.sin(yaw)})
  }
  function move(){
    const player=G.player?.pos
    if(!origin||!player)return
    const now=performance.now(),step=Math.min(.1,(now-last)/1000)*4
    last=now
    for(const p of leaves){
      const near=Math.abs(player.x-origin.x-cx-p.x)<3.45&&Math.abs(player.z-origin.z-cz-p.z)<2.1&&
        Math.abs(player.y-origin.y-level)<2.9
      p.angle=Math.min(Math.PI/2,Math.max(0,p.angle+(near?step:-step)))
      sync(p)
    }
  }
  function patioHeight(x,z){
    if(x<=flat)return level
    const t=(x-flat)/(deckEnd-flat)
    return level+(ground(cx+deckEnd,cz+z)-level)*t
  }
  const cut=i=>i===22||i===23||i===56
  const art={id,entryId:id+'-patio',door,plans,approach:9,pitch:-.09,
    wall(){},roof(){return null},splitContact:cut,
    paved:(x,z)=>!!locate(x,z)||outdoors(x,z),
    components:lamps.map((position,i)=>({id:id+'-pendant-'+i,glass:false,lightSource:true,
      light:{kind:'pendant',position,floorId:'2',color:'#ffe3b6',control:'always',groupId:id}})),
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz
      if(Math.abs(x)>42||Math.abs(z)>45)return false
      move()
      if(onBridge(x,z)&&origin&&G.player?.pos.y<origin.y+level-1.7)return false
      if(touching.some(p=>Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.d/2))return true
      for(const p of leaves){
        const [a,b,yaw]=pose(p,p.angle),c=Math.cos(yaw),s=Math.sin(yaw)
        if(Math.abs((x-a)*c-(z-b)*s)<.045&&Math.abs((z-b)*c+(x-a)*s)<.54)return true
      }
      if(locate(x,z)||onBridge(x,z)||outdoors(x,z))return false
      let inside=false
      for(let i=0,j=r.length-1;i<r.length;j=i++){
        const [a,b]=r[i],[u,v]=r[j]
        if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
      }
      return inside
    },
    walkAt(X,Z){
      if(level==null)return
      const x=X-cx,z=Z-cz
      if(locate(x,z)){move();return level}
      if(outdoors(x,z))return patioHeight(x,z)
    },
    mapAt(X,Z,height){
      if(level==null)return
      const x=X-cx,z=Z-cz,q=locate(x,z),feet=height+ground(door.x,door.z)-level
      if(!q||feet<-.42||feet>3.7||x<=west||x>=patio&&z>=south)return
      return {name,plans,id:'2',room:q.name||name,x,z,planAngle:0,obstacles,outline:true}
    },
    interior(b,kit){
      ground=kit.ground;origin=kit.offset
      // ASUCLA identifies the path under the bridge as F1. Use its grade
      // and the patio threshold, not roof returns in the middle of the hall.
      level=deck(ground)
      const {store,solid}=kit
      if(!store||!origin)return
      const ox=cx+origin.x,oz=cz+origin.z,y=level+origin.y
      // The three substituted facade spans retain solid spandrels and
      // foundations, including the west wall beside the lower footpath.
      for(const n of [22,23,56]){
        const [x,z]=r[n],[u,v]=r[(n+1)%r.length]
        for(const [lower,upper] of [[y-12,y],[y+4.5,origin.y+b.eave]])
          store.add(solid(ox+(x+u)/2,oz+(z+v)/2,Math.max(.09,Math.abs(u-x)/2),
            Math.max(.09,Math.abs(v-z)/2),0,lower,upper,'smooth',{noGrip:true}))
      }
      for(const p of hits)store.add(solid(ox+p.x,oz+p.z,p.w/2,p.d/2,0,
        y+p.y-p.h/2,y+p.y+p.h/2,'smooth',{noGrip:true}))
      store.add(solid(ox+(patio+deckEnd)/2,oz+south+5.5,(deckEnd-patio)/2,5.5,0,-Infinity,y,'roof',
        {sampleTop:(x,z)=>origin.y+patioHeight(x-ox,z-oz)}))
      for(const p of leaves){
        const [x,z,yaw]=pose(p,p.angle)
        p.hit=store.add(solid(ox+x,oz+z,.045,.54,yaw,y,y+2.66,'smooth',{noGrip:true,sweepRadius:1.8}))
        sync(p)
      }
    },
    drawElevation(b,k){
      if(!cut(k.i))return false
      const {i,x,z,u,v,top,box,quad,parent,T}=k,y=level??b.base
      const face=(lo,hi,color)=>quad([x,hi,z],[u,hi,v],[u,lo,v],[x,lo,z],color)
      face(y+4.5,top,brick)
      face(y-12,y,brick)
      if(i===22){
        for(let n=0;n<4;n++){
          const a=cx+patio+(n+.5)*pitch
          for(const h of [7.35,11.65]){
            box(a,y+h,z+.085,2.55,2.8,.17,0,stone)
            for(const j of [-1,0,1])box(a+j*.77,y+h,z+.19,.66,2.49,.055,0,'#393e43')
            box(a,y+h+.55,z+.23,2.4,.11,.1,0,cream)
          }
        }
      }
      if(i!==23)return true
      b.doors.push({...door,y},{id:id+'-west',x:cx+west,z:cz+mid,y,normal:-Math.PI/2,length:2.16})
      for(const p of pieces)box(cx+p.x,y+p.y,cz+p.z,p.w,p.h,p.d,0,p.color)
      if(ground){
        const point=(m,n)=>{
          const a=m<=8?patio+(flat-patio)*m/8:flat+(deckEnd-flat)*(m-8)/10,d=south+n
          return [cx+a,patioHeight(a,d),cz+d]
        }
        for(let m=0;m<18;m++)for(let n=0;n<11;n++)
          quad(point(m,n),point(m,n+1),point(m+1,n+1),point(m+1,n),
            ['#a79484','#877d73','#918f89','#a99b89'][(m*3+n+n*m)%4])
      }
      const root=new T.Group()
      root.position.set(cx,y,cz);parent.add(root)
      const cube=new T.BoxGeometry(),frame=new T.MeshStandardMaterial({color:oak})
      const glass=new T.MeshStandardMaterial({color:0x9dc1c2,opacity:.28,transparent:true,roughness:.23,depthWrite:false})
      function mesh(group,x,y,z,w,h,d,mat){
        const obj=new T.Mesh(cube,mat)
        obj.position.set(x,y,z);obj.scale.set(w,h,d)
        obj.userData.glass=mat===glass;obj.userData.lightSource=false
        group.add(obj)
        return obj
      }
      for(const p of panes)mesh(root,p.x,p.y,p.z,p.w,p.h,p.d,glass).onBeforeRender=move
      for(const p of leaves){
        const group=p.group=new T.Group()
        root.add(group)
        mesh(group,0,1.33,0,.028,2.44,.9,glass).onBeforeRender=move
        for(const side of sides)mesh(group,0,1.33,side*.495,.086,2.66,.09,frame)
        for(const h of [.055,1.03,2.605])mesh(group,0,h,0,.09,.11,.9,frame)
        sync(p)
      }
      if(origin)for(const [a,d,yaw] of seats)addBench(parent,new T.Matrix4().makeRotationY(yaw)
        .scale(new T.Vector3(1.45/2.78,1,1)).setPosition(cx+a,y,cz+d),origin)
      for(const n of [2,5]){
        const light=new T.PointLight(0xffe3b6,17,8,2)
        light.position.set(...lamps[n]);light.userData.lightSource=true
        root.add(light)
      }
      return true
    }}
  return art
}

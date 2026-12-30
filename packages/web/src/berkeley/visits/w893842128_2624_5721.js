// Seattle SDCI 3026858, Graphite A22–28, A80–81 (2017 recommendation).
// 17-storey communicating stair and open plates confirmed by Cushing Terrell.
// This is an estimated circulation model, not a current public access guide.
import {install} from '../../worlds/earth/regions/us/seattle/seattleFronts.js'
import {LANTERN} from '../../characters/look/palette.js'
import {handmade} from '../handmade.js'
import {installLifts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {roomContains} from '../../maps/submaps/access.js'
import {G} from '../../core.js'
import {t} from '../../i18n.js'

const source='https://www.seattle.gov/dpd/AppDocs/GroupMeetings/DRProposal3026858AgendaID6641.pdf#page=26'
const name='Amazon Frontier',id='frontier-base'
const H=70.71,sill=.08,entry=-6.34,half=1.1,run=9.2,Z=-2.15,SW=2.4,LX=-6.7,LZ=-12.9
const iron='#283c46',wood='#bf7341',brass='#e3b375',stone='#b6b6ae',paper='#eff0e8'
const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]
const stepHole=rect(-run/2,Z-SW/2,run,SW),well=rect(LX-1.5,LZ-2.55,3,2.55)
const specs=[
    ['base',70.71,16,'#718571',[-141.5,-125.8],[-120.6,-150],[-84.3,-75.6]],
    ['park',75.29,17,'#768e6a',[-87.5,-94.1],[-114.5,-117.8],[-103.2,-131.1]],
    ['cap',81.42,18,'#788287',[-131.8,-117],[-123.8,-126.2],[-87.5,-94.1]]
]

export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  const [cx,cz]=frame.position(47.6157,-122.3395),scale=frame.span/1648.9
  const houses=[...data.cells.values()].flatMap(c=>c.houses)
  function match([key,h,n,tile,...pins]){
    const found=houses.filter(b=>b.rim?.length===1&&pins.every(([a,b0])=>
      b.rim[0].some(([x,z])=>Math.hypot(x-cx-a*scale,z-cz-b0*scale)<.93)))
    if(found.length!==1)return
    const b=found[0]
    if(!b.campusArt&&!b.protected&&!b.authored&&!b.model&&!b.part&&!b.residence&&
        (key==='base'?!b.lift:Math.abs(b.lift-70)<.1))return b
  }
  const [host,park,cap]=specs.map(match)
  if(!host||!park||!cap||host.rim[0].length!==8||new Set([host,park,cap]).size!==3){
    // Incomplete survey: keep the existing exterior rather than cut an open shaft.
    install(data,frame,'frontier',name,[-102,-111],specs,draw)
    return
  }
  const ring=host.rim[0]
  const edge=ring.findIndex(([a,b],i)=>{
    const [x,z]=ring[(i+1)%ring.length]
    return Math.hypot(a-cx+100.7*scale,b-cz+127.2*scale)<.93&&
      Math.hypot(x-cx+87.5*scale,z-cz+115.5*scale)<.93
  })
  if(edge<0){install(data,frame,'frontier',name,[-102,-111],specs,draw);return}
  const [ax,az]=ring[edge],[bx,bz]=ring[(edge+1)%ring.length]
  const ox=(ax+bx)/2,oz=(az+bz)/2,yaw=Math.atan2(bz-az,ax-bx),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(X,V)=>[(X-ox)*c-(V-oz)*s,(X-ox)*s+(V-oz)*c]
  const [dx,dz]=world(entry,0),anchor={x:dx,z:dz}
  const door={...anchor,id:'frontier-seventh',normal:yaw,width:half*2,length:half*2,primary:true,thresholdDepth:2.6}
  const outline=ring.map(p=>local(...p)),pent=park.rim[0].map(p=>local(...p))
  const parkEdge=pent.findIndex(([x,z],n)=>Math.abs(x-13)<1&&z< -15&&Math.abs(pent[(n+1)%pent.length][0]-13)<1)
  if(parkEdge<0){install(data,frame,'frontier',name,[-102,-111],specs,draw);return}
  const mechanical=cap.rim[0].map(p=>local(...p))
  const lobby=rect(-8.55,-7.75,17.1,7.75)
  const levels=Array.from({length:17},(_,n)=>H*(n<=4?n*16:64+(n-4)*14)/232)
  const shaft='frontier-high'
  const plans=levels.map((y,n)=>{
    const floor=String(n+1),rings=n?[outline,stepHole,well]:[lobby]
    if(n===16)rings.push(mechanical)
    const room={id:'floor-'+floor,name:n===0?t('sea45.foyer','Foyer'):n===1?t('frontier.reception','Reception'):
      n===16?t('frontier.terrace','Roof terrace'):t('frontier.commons','Commons'),kind:'hall',visitRings:rings,
      x:n?-39:-8.55,z:n?-29:-7.75,w:n?79:17.1,d:n?34:7.75,labelAt:n?[0,-8]:[0,-5]}
    return {building:id,id:floor,floorLabel:floor,y,source,revision:1,partial:true,estimated:true,trainingEligible:false,
      rooms:[room],features:[],windows:[],doors:[],furniture:[],footprints:[],cuts:n?[[-run/2,Z-SW/2,run,SW],[LX-1.5,LZ-2.55,3,2.55]]:[]}
  })
  plans[0].doors.push([entry,0,half*2,0])
  plans[0].features.push({id:door.id,name,kind:'exit',x:entry,z:0,to:[],publicEntry:true,outdoors:true})
  const stops=plans.slice(1).map(f=>f.id),flights=[]
  for(let n=0;n<16;n++){
    const f=plans[n],g=plans[n+1],h=g.y-f.y,count=Math.ceil(h/.176)
    const feature={id:'frontier-flight-'+n,kind:'stairs',name:'',estimated:true,z:Z}
    f.features.push({...feature,x:-run/2,to:[g.id],flights:[{to:g.id,runs:[[-run/2,Z,run/2,Z,SW,h,count]]}]})
    g.features.push({...feature,x:run/2,to:[f.id]})
    flights.push({y:f.y,h,count})
    g.features.push({id:shaft,kind:'lift',name:t('frontier.lift','Lift'),x:LX,z:LZ,estimated:true,shaftClear:true,liftDir:1,to:stops.filter(v=>v!==g.id)})
    g.doors.push([LX,LZ,1.56,0])
  }
  const [pa,pb]=[pent[parkEdge],pent[(parkEdge+1)%pent.length]]
  const portal=[(pa[0]+pb[0])/2,(pa[1]+pb[1])/2]
  plans[16].doors.push([...portal,0,2.6])
  const leaves=[-1,1].map(k=>({k})),obstacles=[]
  let org,ground,Y,base,bank,car,open=0,last=0
  const feet=()=>G.player?.pos&&org?G.player.pos.y-base:0
  function step(x,z,y){
    if(Math.abs(x)>run/2||Math.abs(z-Z)>SW/2)return
    for(const f of flights){
      const top=f.y+(x/run+.5)*f.h
      if(Math.abs(top-y)<.85)return top
    }
  }
  function nearest(y){
    let i=0
    while(i<16&&y>(levels[i]+levels[i+1])/2)i++
    return plans[i]
  }
  function update(){
    if(!org||!G.player?.pos)return
    const p=G.player.pos,[x,z]=local(p.x-org.x,p.z-org.z),y=feet()
    const now=performance.now(),dt=Math.min(.09,(now-last)/1000)
    last=now
    const near=Math.abs(x-entry)<2.2&&Math.abs(z)<3&&Math.abs(y)<2.6
    const amount=Math.max(0,Math.min(1,open+(near?4:-2)*dt))
    if(amount===open&&leaves.every(q=>q.ready))return
    open=amount
    for(const q of leaves){
      const u=entry+q.k*half*(.5+open),[a,b]=world(u,.18)
      if(q.mesh)q.mesh.position.set(u,0,.18)
      if(q.hit){q.hit.x=org.x+a;q.hit.z=org.z+b}
      q.ready=!!q.mesh&&!!q.hit
    }
  }
  const art={id,door,entryId:door.id,plans,approach:4,
    components:[{id:id+'-curtain',glass:true,lightSource:false},{id:id+'-iron',glass:false,lightSource:false}],
    roof(b,top){return {clipped:true,height:()=>top}},
    wall(){},splitContact:i=>i===edge,innerRingArt:{drawElevation:()=>true,splitContact:()=>true,wall(){}},
    tickEntry(){
      if(!org||!bank||!G.player?.pos)return
      const p=G.player.pos,[x,z]=local(p.x-org.x,p.z-org.z)
      update()
      bank.lift.tick(x,z,feet(),true)
      car.top=base+bank.lift.surface(LX,LZ-1.25);car.lo=car.top-.17
    },
    mapAt(a,b,height){
      if(!bank)return
      const [x,z]=local(a,b),y=height+ground(dx,dz)-Y
      if(y<-.6||y>H+3.9)return
      const ride=bank.lift.ridingFrom(x,z),f=ride||nearest(y)
      if(!ride&&step(x,z,y)==null&&!roomContains(f.rooms[0],x,z)&&bank.lift.surface(x,z,null,y)==null)return
      return {building:id,name,plans,id:f.id,room:f.rooms[0].name,x,z,planAngle:-yaw,obstacles,outline:true,
        estimated:true,partial:true,trainingEligible:false,liftStops:bank.lift.stops}
    },
    walkAt(a,b){
      if(!bank)return
      const [x,z]=local(a,b),y=feet(),f=nearest(y)
      const support=bank.lift.surface(x,z,null,y)??step(x,z,y)
      if(support!=null)return Y+support
      if(Math.abs(y-f.y)<.85&&roomContains(f.rooms[0],x,z))return Y+f.y
    },
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(Math.abs(x)>40||z>5||z< -29)return false
      const y=feet()
      if(y<2.5&&z<0&&z>-.18&&Math.abs(x)<8.8)return Math.abs(x-entry)>=open*half
      if(y<2.5&&roomContains({x:-40,z:-29,w:80,d:34,visitRings:[outline]},x,z))return !roomContains(plans[0].rooms[0],x,z)
      return false
    },
    interior(b,k){
      const {T,store,offset,solid,parent,box,tri}=k
      org=offset;ground=k.ground;Y=b.base+sill
      b.doors.push({...door,y:Y})
      if(!store||!org)return
      base=org.y+Y
      obstacles.length=0
      const root=new T.Group()
      root.position.set(ox,Y,oz);root.rotation.y=yaw
      parent.add(root)
      const hit=(x,z,w,d,lo,hi,angle=0,kind='smooth',extra={})=>{
        const [a,v]=world(x,z)
        return store.add(solid(a+org.x,v+org.z,w/2,d/2,yaw+angle,base+lo,base+hi,kind,{noGrip:true,...extra}))
      }
      const paint=(x,y,z,w,h,d,col,angle=0,role)=>{
        const [a,v]=world(x,z)
        box(a,Y+y,v,w,h,d,yaw+angle,col,role)
      }
      function wall(x,y,z,w,h,d,col){
        paint(x,y+h/2,z,w,h,d,col)
        hit(x,z,w,d,y,y+h)
        obstacles.push([x,y,z,w,h,d])
      }
      // A80–81. Only the entrance lobby is open at street level.
      wall(0,0,-7.75,17.1,levels[1]-.2,.16,iron)
      for(const side of [-1,1])wall(side*8.55,0,-3.875,.16,levels[1]-.2,7.75,stone)
      const halfEdge=Math.hypot(bx-ax,bz-az)/2
      for(const [l,r] of [[-halfEdge,entry-half],[entry+half,halfEdge]])hit((l+r)/2,0,r-l,.15,-3,H)
      hit(entry,0,half*2,.15,3.22,H)
      for(const q of leaves){
        q.ready=false;q.hit=hit(entry+q.k*half/2,.18,half,.09,0,3.22,0,'smooth',{sweepRadius:2.9})
      }
      bindVisitSlab(ground,parent,[ox,oz,c,s],[[-8.55,8.55,.005,7.75]])
      // Floors share the same outer contour and two physical voids as M.
      // The original triangulated building roof supplies level 17's top.
      for(const f of plans){
        const rings=f.rooms[0].visitRings,pts=rings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
        const indices=T.ShapeUtils.triangulateShape(pts[0],pts.slice(1)),points=rings.flat().map(([x,z])=>world(x,z))
        const pt=(i,dy)=>[points[i][0],Y+f.y+dy,points[i][1]]
        for(const [a,b,v] of indices){
          if(f.y<H)tri(pt(a,0),pt(v,0),pt(b,0),f.y?'#8d8981':'#c4c4bd')
          tri(pt(a,-.2),pt(b,-.2),pt(v,-.2),paper)
        }
        if(f.y<H)hit(0,-12,82,36,f.y-.2,f.y,0,'floor',{footprint:(a,b)=>roomContains(f.rooms[0],...local(a-offset.x,b-offset.z))})
        if(f.y){
          for(const x of [-28,-18,18,28])for(const z of [-20,-6]){
            if(f.y===H)continue
            wall(x,f.y,z,.36,levels[+f.id]-f.y-.2,.36,iron)
          }
        }
      }
      // Communicating stair. A continuous rising flight per storey,
      // clear end landings and a parallel return aisle on every slab.
      for(const {y,h,count} of flights){
        hit(0,Z,SW,run,y-.22,y,Math.PI/2,'floor',{tilt:h,thick:.25,stair:true})
        for(let j=0;j<count;j++){
          const X=-run/2+(j+.5)*run/count,Tread=y+h*(j+1)/count
          paint(X,Tread-.11,Z,run/count,.22,SW,wood,0,'windowFrame')
        }
        for(const side of [-1,1]){
          const z=Z+side*SW/2
          hit(0,z,run,.085,y,y+h+1.09)
          for(let j=0;j<12;j++){
            const u=(j+.5)/12,X=run*(u-.5)
            paint(X,y+u*h+.44,z,run/12,1.43,.072,j%3?iron:wood,0,'windowFrame')
            paint(X,y+u*h+1.14,z,run/12,.06,.095,brass,0,'windowFrame')
          }
        }
      }
      // Close the exposed low end at the top only.
      wall(-run/2,H,Z,.12,1.12,SW,iron)
      const next=levels[1]
      // Frontier treehouse lighting. Use the shared luminous batch and keep
      // the full stair and landing volume clear. Motif positions are fitted.
      for(const x of [-3,0,3])paint(x,next-.28,-5.83,.14,.08,2.32,LANTERN)
      for(let i=0;i<20;i++){
        const x=-4.75+i*.5
        const h=.43+(i*5%7)*.18
        paint(x,next-.21-h/2,-7.62,.36,h,.07,i%3?wood:brass)
        if(i%4===1)paint(x,next-1.02,-7.57,.029,1.18,.021,LANTERN)
      }
      for(const f of plans){
        f.furniture.length=0
        const bench=(x,z,angle=0)=>{
          const [a,v]=world(x,z)
          paint(x,f.y+.21,z,2.78,.42,.78,wood,angle)
          const lounge=f.id==='2'||f.id==='17'
          const cloth=lounge?(x<0||x===18?'#236264':'#ce922f'):(+f.id%2?'#42766c':'#b37345')
          paint(x,f.y+.46,z,2.78,.08,.79,cloth,angle)
          hit(x,z,2.78,.78,f.y,f.y+.5,angle)
          obstacles.push([x,f.y,z,2.78,.5,.78])
          if(lounge){
            // The registered sitting line is centred, facing local +Z.
            const back=z-.323*Math.cos(angle)
            wall(x,f.y+.50,back,2.78,.47,.135,cloth)
            for(const dx of [-.91,0,.91])
              paint(x+dx,f.y+.741,back+.071*Math.cos(angle),.897,.428,.032,cloth)
          }
          f.furniture.push([x,z,2.78,.78])
          addBench(parent,new T.Matrix4().makeRotationY(yaw+angle).scale(new T.Vector3(1,.5/.52,1)).setPosition(a,Y+f.y,v),offset,
            {get inside(){return Math.abs(feet()-f.y)<.86}})
        }
        if(f.id==='1')continue
        if(f.id==='2'){
          // A81 city submittal: reception on the Bell side of the stairs.
          wall(21,f.y,-10,5.4,1.04,1.05,wood)
          paint(21,f.y+1.07,-10,5.48,.06,1.12,paper)
          f.features.push({id:'frontier-reception',name:t('frontier.reception','Reception'),kind:'service',x:21,z:-9,to:[]})
        }
        if(f.id==='17'){
          for(const x of [18,23])bench(x,-8)
          f.features.push({id:'frontier-view',name:t('frontier.terrace','Roof terrace'),kind:'service',x:16,z:-7,to:[]})
          for(const x of [16,21,27]){
            wall(x,H,-12,3,.58,1.4,'#685c51')
            paint(x,H+.48,-11.29,2.86,.034,.025,LANTERN)
            for(let i=0;i<7;i++){
              const h=.22+(i*3%5)*.087
              paint(x-1.18+.39*i,H+.57+h/2,-12+(i%2?.15:-.15),.49,h,.85,
                ['#4d733d','#80964e','#345a42'][i%3],i%2?.22:-.26)
            }
          }
          continue
        }
        // Amenity furniture only. No invented enclosed tenant suites.
        for(const side of [-1,1]){
          const x=side*12
          bench(x,-7.7)
          bench(x,-4.1,Math.PI)
          wall(x,f.y,-5.9,2.1,.71,.83,wood)
          f.furniture.push([x,-5.9,2.1,.83])
          paint(x,f.y+.735,-5.9,2.18,.05,.9,paper)
          if(f.id==='2'){
            // Branch pendants over the reception level's conversation groups.
            const y=levels[2]-1.29
            for(const k of [-1,1]){
              paint(x+k*.72,y+.49,-5.9,.024,.98,.024,iron)
              for(const side of [-1,1]){
                const a=-side*k*.63
                paint(x+k*.68,y,-5.9+side*.28,.99,.09,.083,wood,a)
                paint(x+k*.68,y-.053,-5.9+side*.28,.94,.02,.051,LANTERN,a)
              }
            }
            paint(x,y,-5.9,1.44,.09,.09,wood)
          }else paint(x,levels[+f.id]-.36,-5.9,2.15,.09,.12,paper,0,'windowFrame')
          for(let i=0;i<8;i++)paint(x-1.75+i*.5,levels[+f.id]-.28,-5.9,.19,.13,4.9,wood)
        }
      }
      // High bank starts at the Level 2 landing. The passenger shaft,
      // floors and map stops share the same 3 by 2.55 metre clear cut.
      if(!bank||bank.base!==base){
        bank?.lift.dispose()
        const liftRoot=new T.Group(),fixed=[],gates=[]
        const capture=contact=>(...args)=>fixed.push({contact,args})
        const lift=installLifts({fittedJambs:true,G,T,root:liftRoot,base,plans,wall:capture(true),box:capture(false),zone(){},
          liftBanks:[{id:shaft,name,levels:stops,xs:[LX],z:LZ,dir:1}]})
        lift.bind((x,z,depth=.12)=>{
          const [a,v]=world(x,z),q=solid(a+org.x,v+org.z,.78,depth/2,yaw,base,base+2.56,'smooth',{noGrip:true})
          gates.push(q);return q
        })
        bank={base,lift,root:liftRoot,fixed,gates}
      }
      const session=bank
      for(const q of bank.fixed)(q.contact?wall:paint)(...q.args)
      for(const q of bank.gates)store.add(q)
      const at=bank.lift.surface(LX,LZ-1.275)
      car=hit(LX,LZ-1.275,2.78,2.55,at-.17,at,0,'floor')
      root.add(bank.root)
      // One shared pane batch. No second wall behind the glazed tower.
      const panes=[]
      function window(a,z,b,v,low,hi){
        if(hi<=low)return
        panes.push([(a+b)/2,(z+v)/2,Math.hypot(a-b,z-v),-Math.atan2(v-z,b-a),low,hi])
      }
      const rim=outline
      for(let i=0;i<rim.length;i++){
        const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
        const len=Math.hypot(u-x,v-z),angle=-Math.atan2(v-z,u-x),count=Math.ceil(len/1.64)
        if(i===edge){
          window(-halfEdge,0,entry-half,0,0,3.22)
          window(entry+half,0,halfEdge,0,0,3.22)
          window(-halfEdge,0,halfEdge,0,3.29,H)
          paint(0,3.255,0,halfEdge*2,.07,.15,iron,0,'windowFrame')
          for(const k of [-1,1])paint(entry+k*(half+.047),1.61,0,.094,3.22,.15,iron,0,'windowFrame')
        }else{
          paint((x+u)/2,levels[1]/2-.1,(z+v)/2,len,levels[1]-.2,.22,'#435e6c',angle)
          window(x,z,u,v,levels[1]-.2,H)
        }
        for(let n=0;n<count;n++){
          const m=n/count,X=x+(u-x)*m,V=z+(v-z)*m,low=i===edge&&Math.abs(X-entry)<half+.08?3.29:0
          paint(X,(H+low)/2,V,.085,H-low,.23,iron,angle,'windowFrame')
        }
        for(const y of levels){
          paint((x+u)/2,y-.12,(z+v)/2,len,.24,.33,iron,angle)
          if(i!==edge||y>0)paint((x+u)/2,y+.035,(z+v)/2,len,.07,.36,'#9daba8',angle,'windowFrame')
        }
        if(i!==edge)paint((x+u)/2,-1.54,(z+v)/2,len,2.84,.33,iron,angle)
        else paint(0,-1.54,0,len,2.84,.26,iron)
        // Roof edge rail with a matching continuous contact.
        paint((x+u)/2,H+1.11,(z+v)/2,len,.085,.11,iron,angle,'windowFrame')
        hit((x+u)/2,(z+v)/2,len,.11,H,H+1.15,angle)
        window(x,z,u,v,H+.1,H+1.075)
      }
      const geo=new T.BoxGeometry(),glass=new T.MeshStandardMaterial({color:0x74a8bb,transparent:true,opacity:.32,depthWrite:false,roughness:.21})
      const finish=new T.MeshStandardMaterial({color:0x404344})
      const glazing=new T.InstancedMesh(geo,glass,panes.length),pose=new T.Object3D()
      panes.forEach(([x,z,w,a,low,hi],i)=>{
        pose.position.set(x,(low+hi)/2,z);pose.rotation.y=a;pose.scale.set(w,hi-low,.034)
        pose.updateMatrix();glazing.setMatrixAt(i,pose.matrix)
      })
      glazing.userData.glass=true;root.add(glazing)
      for(const q of leaves){
        const group=q.mesh=new T.Group()
        root.add(group)
        const pane=new T.Mesh(geo,glass)
        pane.scale.set(half-.06,3.12,.043);pane.position.y=1.61;pane.userData.glass=true;group.add(pane)
        for(const k of [-1,1]){
          const stile=new T.Mesh(geo,finish)
          stile.position.set(k*(half-.03)/2,1.61,0);stile.scale.set(.03,3.22,.09);group.add(stile)
          const rail=new T.Mesh(geo,finish)
          rail.position.y=1.61+k*1.585;rail.scale.set(half,.05,.09);group.add(rail)
        }
      }
      update()
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:-13.7,w:75,t:27.4,bottom:-.15,top:H}])
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        rain.delete(root);glazing.dispose();geo.dispose();glass.dispose();finish.dispose()
        if(session.root.parent===root){
          session.lift.dispose()
          for(const m of session.root.children){m.dispose?.();m.geometry?.dispose();m.material?.dispose()}
          if(session===bank)bank=null
        }
      })
    },
    drawElevation(){return true}
  }
  // Both cuts pass through the top deck. Interior slabs are cut separately.
  const hole=r=>r.map(([x,z])=>world(x,z)).reverse()
  Object.assign(host,handmade,{name,height:H+sill,anchor,levels:17,tile:'#9d998f',shape:'flat',pitched:false,
    fittings:null,unknown:false,campusArt:art,rim:[ring,hole(stepHole),hole(well)]})
  // Both surveyed pieces start at 70 m in the tile. Preserve their lifted
  // contacts, fitted to the actual roof slab. No second +70.71 m translation.
  for(const [piece,label,high] of [[park,'park',75.29],[cap,'cap',81.42]]){
    const service=piece===cap
    const shell={id:'frontier-'+label,wall(){},drawElevation(b,k){
      const {x,z,u,v,i,l,box}=k,angle=-Math.atan2(v-z,u-x),span=high-H
      const bar=(a,y,w,h,d,tint,role)=>box(x+(u-x)*a/l,k.base+y,z+(v-z)*a/l,w,h,d,angle,tint,role)
      if(service){
        bar(l/2,span/2,l,span,.24,iron)
        for(let n=0;n<30;n++)bar(l/2,.25+n*.34,l,.1,.4,'#8c9494','windowFrame')
      }else{
        const {T,parent}=k,opening=i===parkEdge
        const material=new T.MeshStandardMaterial({color:0x688c9b,roughness:.25,transparent:true,opacity:.38,depthWrite:false})
        const geo=new T.BoxGeometry()
        const pane=(a,w,h)=>{
          const q=new T.Mesh(geo,material);q.userData.glass=true
          q.position.set(x+(u-x)*a/l,k.base+h/2,z+(v-z)*a/l)
          q.scale.set(w,h,.048);q.rotation.y=angle;parent.add(q)
        }
        if(opening){
          const w=l/2-1.3
          for(const side of [-1,1]){
            pane(l/2+side*(w/2+1.3),w,span)
            bar(l/2+side*1.35,1.65,.10,3.3,.18,iron,'windowFrame')
          }
          bar(l/2,(span+3.3)/2,2.6,span-3.3,.17,iron)

        }else pane(l/2,l,span)
        for(let n=0;n<l;n+=1.7)if(!opening||Math.abs(n-l/2)>1.4)bar(n,span/2,.084,span,.18,iron,'windowFrame')
        parent.addEventListener('removed',function remove(){
          parent.removeEventListener('removed',remove)
          geo.dispose();material.dispose()
        })
      }
      bar(l/2,span-.13,l,.26,.35,'#9daba8')
      return true
    }}
    if(!service){
      shell.interior=(b,{solid,offset,store})=>{
        if(!offset||!store)return
        const [a,v]=world(...portal),r=piece.rim[0],[x,z]=r[parkEdge],[u,w]=r[(parkEdge+1)%r.length]
        store.add(solid(a+offset.x,v+offset.z,1.3,.085,-Math.atan2(w-z,u-x),b.base+offset.y+3.3,b.eave+offset.y,'smooth',{noGrip:true}))
      }
      shell.splitContact=(n,wall)=>{
        if(n!==parkEdge)return false
        const r=piece.rim[0],[x,z]=r[n],[u,v]=r[(n+1)%r.length],w=1.3/Math.hypot(u-x,v-z)
        wall(x,z,x+(u-x)*(.5-w),z+(v-z)*(.5-w))
        wall(x+(u-x)*(.5+w),z+(v-z)*(.5+w),u,v)
        return true
      }
    }
    Object.assign(piece,handmade,{anchor,lift:H+sill,height:high+sill,shape:'flat',pitched:false,
      fittings:null,tile:service?'#788287':'#768e6a',unknown:false,campusArt:shell})
  }
}
function draw({bar,l,height:h,key,dx,dz}){
  const top=key!=='base',y=top?70.71:0,n=Math.ceil(l/1.64)
  const frame='#283c46',glass=['#435e6c','#546975','#3b5362','#526c77']
  if(key==='cap'){
    bar(l/2,(y+h)/2,l,h-y,.24,frame)
    for(let j=0;j<30;j++)bar(l/2,y+.25+j*.34,l,.1,.4,'#8c9494')
    return
  }
  const stair=!top&&l>69&&dx<0&&dz<0
  for(let j=0;j<n;j++){
    const a=l*(j+.5)/n
    bar(a,(y+h)/2,l/n,h-y,.22,glass[j%4])
    bar(l*j/n,(y+h)/2,.085,h-y,.39,frame)
    if(!top&&j%3===0)bar(a,3,.25,7,.49,'#96a29f')
  }
  if(!top){
    bar(l/2,-1,l,4,.24,frame)
    bar(l/2,5,l,.18,1.9,'#9eaeb1',.7)
    for(let j=0;j<16;j++){
      const floor=6+j*4.04
      bar(l/2,floor,l,.42,.35,frame)
      if(stair){
        const mid=l*.54
        for(let k=0;k<22;k++){
          const d=(j%2?-1:1)*((k+.5)/22-.5)
          bar(mid+d*8,floor+(k+.5)*4.04/22,.39,.28,.56,'#d49053',.36)
          bar(mid+d*8,floor+1+(k+.5)*4.04/22,.38,.12,.18,'#e9caa4',.52)
        }
        for(const d of [-1,1])bar(mid+4.6*d,floor,1.4,.26,.67,'#c58850',.35)
      }
    }
  }
  bar(l/2,h-.16,l,.32,.48,'#9daba8')
}

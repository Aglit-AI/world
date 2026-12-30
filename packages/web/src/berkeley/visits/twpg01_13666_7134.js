// map-ref: twpg01  普高精舍, 11 Dayong Road, Yancheng, Kaohsiung.
// https://www.ctworld.org.tw/108/pugao1/index.htm (1,6,7)
// https://www.ctworld.org.tw/108/pugao1/intro01.htm (10 and room photography)
// OpenFreeMap 20261227 z14 13666/7134, © OpenStreetMap contributors.
// Fit to one chamfered street block. Keep the separate rear shrine clear.
// Placement inside each floor, service floors, stair and heights inferred.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {installLifts} from '../libraryLifts.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='twpg01',name='普高精舍',rise=3.6
const ivory='#eee4cf',oak='#884b32',walnut='#542f27',tile='#a88a70',gold='#d6a343'
const steel='#53616b',red='#943749',linen='#e4c994',white='#f8f6e9'
// Estimated stairs. A tread exceeds the 0.4 m walking radius so the
// leading contact only meets the next 0.15 m rise along either run.
const tread=.425,landing=-17-12*tread,back=landing-2,depth=-17-back
const programs=[
 ['B1','設備室','儲藏室'],['1F','知客室','門廳'],['2F','講堂','教室'],
 ['3F','駁二共創基地','共用辦公室'],['4F','辦公室','會議室'],['5F','研習室','辦公室'],
 ['6F','圖書館','兒童圖書室'],['7F','上雲藝術中心','展覽室'],
 ['8F','研經室','會議室'],['9F','大雄寶殿','禮佛堂'],['10F','殿堂','佛堂'],
 ['RF','屋頂','機房']
]
export function apply(data,frame,key,i,j){
  if(i!==13666||j!==7134)return
  const [a,b]=frame.position(22.62101279764707,120.28152287006378)
  const [u,v]=frame.position(22.620765210966468,120.28207540512085)
  const yaw=Math.atan2(b-v,u-a),c=Math.cos(yaw),s=Math.sin(yaw),ox=(a+u)/2,oz=(b+v)/2
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const outline=[[-35,-4.5],[-34.5,-37.7],[-18.8,-38],[-18.4,-29.6],[16.4,-28.7],
    [16,-37.1],[36.6,-37.4],[36.8,-4.4],[31.6,0],[-31.6,0]]
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||Math.hypot(h.x-ox,h.z-oz)>43)continue
    const ring=h.rim[0].map(p=>local(...p))
    if(outline.every(([x,z])=>ring.some(([a,b])=>Math.hypot(a-x,b-z)<1.3)))matches.push(h)
  }
  if(matches.length!==1)return
  const h=matches[0]
  if(preserved(h)||h.authored||h.edited||h.model||h.profile||h.tiered||h.part||
     h.steps||h.lift||h.campusArt||h.reviewedShell||h.colonnade||h.residence)return
  const art=temple(world,local,yaw)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,colour:ivory,tile:steel,
    height:10*rise,levels:10,shape:'flat',unknown:false,pitched:false})
}

function temple(world,local,yaw){
  const pieces=[],hits=[],seats=[],plans=[],entryId=id+'-dayong'
  const entryZ=-2.77
  const [dx,dz]=world(24,entryZ)
  const door={id:entryId,x:dx,z:dz,normal:yaw,length:4,primary:true}
  let origin,base,ground
  const add=(x,z,lo,w,h,d,color,kind='',turn=0)=>{
    const p={x,z,lo,w,h,d,color,kind,turn}
    pieces.push(p)
    if(kind)hits.push(p)
  }
  const deck=(x,z,w,d,y,color,step=false)=>add(x,z,y-.17,w,.17,d,color,step?'step':'deck')
  const wall=(x,z,y,w,d,h,color=ivory)=>add(x,z,y,w,h,d,color,'wall')
  function seat(x,z,y,w=2.4,turn=0){
    add(x,z,y+.41,w,.11,.52,oak,'seat')
    for(const k of [-1,1])add(x+k*(w/2-.16),z,y,.12,.41,.45,walnut)
    seats.push({x,z,y,w,turn})
  }
  function table(x,z,y,w=3){
    add(x,z,y+.73,w,.09,1.05,oak)
    for(const k of [-1,1])add(x+k*(w/2-.18),z,y,.12,.73,.9,walnut)
    hits.push({x,z,lo:y,w,h:.82,d:1.05,kind:'table',turn:0})
  }
  function shelf(x,z,y,h){
    wall(x,z,y,3.3,.54,h,walnut)
    for(let n=0;n<Math.floor(h/.39);n++){
      const level=y+.065+.39*n
      for(let j=0;j<8;j++){
        const tint=[linen,'#a96644','#779589','#bda67a','#9b5040'][(j+2*n)%5]
        add(x-1.37+.39*j,z+.286,level,.36,.25+.025*(j%4),.065,tint)
      }
    }
  }
  function altar(x,z,y){
    wall(x,z,y,12,.25,3.35,oak)
    for(const k of [-1,0,1]){
      const a=x+k*3.85
      add(a,z+.15,y+1,3.55,2.21,.1,gold)
      wall(a,z+.87,y,3.35,1.35,.98,walnut)
      add(a,z+.87,y+.96,3.5,.11,1.49,linen)
      for(let n=0;n<3;n++)add(a,z+.86,y+1.07+n*.15,1.56-n*.23,.15,.85,gold)
      for(const sign of [-1,1])add(a+sign*1.29,z+1.19,y+1.07,.16,.54,.16,red)
      add(a,z+3,y,1.3,.19,.83,red,'cushion')
    }
  }
  // Pier-2 Base 1 lists the lift lobby by the Taisugar convenience store.
  // The shaft position and stop pattern are estimates. No B1 or roof stop.
  const liftZ=-7.25,shaftBack=liftZ+2.55,liftId=id+'-passenger'
  const publicLevels=programs.slice(1,-1).map(row=>row[0])
  const bank={id:liftId,name:'華運大樓',dir:-1,xs:[0],z:liftZ,
    levels:publicLevels,labels:Object.fromEntries(publicLevels.map((level,i)=>[level,String(i+1)]))}
  let lift
  function liftLanding(plan,y,floor){
    // Substitute four strips for the whole -17 .. -4 central slab.
    deck(0,(-17+liftZ)/2,4,17+liftZ,y,floor)
    for(const x of [-1.75,1.75])deck(x,liftZ+1.275,.5,2.55,y,floor)
    deck(0,(shaftBack-4)/2,4,-4-shaftBack,y,floor)
    plan.features.push({id:liftId,name:'電梯',kind:'lift',x:0,z:liftZ,liftDir:-1,shaftClear:true,
      to:publicLevels.filter(level=>level!==plan.id)})
    plan.doors.push([0,liftZ,1.56,0])
    // Shared shaft dimensions from libraryLifts. Physical walls come from
    // installLifts, so here only the map and coarse walk query need them.
    for(const [x,z,w,d] of [[0,shaftBack-.06,2.8,.12],[-1.44,liftZ+1.275,.12,2.55],
      [1.44,liftZ+1.275,.12,2.55],[-1.11,liftZ-.055,.66,.03],[1.11,liftZ-.055,.66,.03]]){
      plan.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
    }
  }
  // The 4 m Dayong Road opening has no tracked as-built leaf specification.
  // Reversible paired leaves slide outside the two wall returns. The grid
  // registers the complete swept range once, then follows each leaf centre.
  function entryLeaves(k,root,datum){
    const {T,offset,store}=k
    const clear=new T.MeshStandardMaterial({color:0x99bcca,transparent:true,opacity:.29,
      roughness:.18,depthWrite:false})
    const frame=new T.MeshStandardMaterial({color:0x58514b,metalness:.48,roughness:.41})
    const brass=new T.MeshStandardMaterial({color:0xbd9558,metalness:.54,roughness:.38})
    const cube=new T.BoxGeometry(1,1,1),leaves=[]
    const plane=entryZ
    for(const side of [-1,1]){
      const group=new T.Group()
      function part(x,y,z,w,h,d,m){
        const mesh=new T.Mesh(cube,m)
        mesh.scale.set(w,h,d);mesh.position.set(x,y,z)
        group.add(mesh)
      }
      part(0,1.37,0,1.89,2.58,.025,clear)
      for(const x of [-.964,.964])part(x,1.37,0,.067,2.72,.075,frame)
      for(const y of [.087,2.683])part(0,y,0,1.89,.12,.075,frame)
      for(const z of [-.044,.044])part(0,1.04,z,1.89,.052,.012,brass)
      part(-side*.85,1.24,.077,.046,.56,.052,brass)
      root.add(group)
      const [u,v]=world(24+side,plane)
      const q=store.add(k.solid(offset.x+u,offset.z+v,1,.06,yaw,datum,datum+2.73,'smooth',
        {noGrip:true,sweepRadius:3.2}))
      leaves.push({group,side,q})
    }
    let progress=0,hold=0
    function pose(t){
      progress=t
      for(const {group,side,q} of leaves){
        const x=24+side*(1+2.08*t),[u,v]=world(x,plane)
        group.position.set(x,0,plane)
        q.x=u+offset.x;q.z=v+offset.z
      }
    }
    pose(0)
    return {
      tick(x,z,y,dt){
        const across=Math.abs(x-24),away=Math.abs(z-plane)
        const near=y>-.85&&y<2.74&&((across<2.64&&away<3.25)||(across<4.7&&away<.8))
        hold=near ? .9 : Math.max(0,hold-dt)
        const next=hold?Math.min(1,progress+dt*3):Math.max(0,progress-dt*1.5)
        if(next===progress)return
        const radius=G.player?.shape?.r||.4
        if(y> -1.65&&y<2.74&&away<radius+.075){
          const current=Math.abs(across-1-2.08*progress)
          const proposed=Math.abs(across-1-2.08*next)
          if(proposed<1+radius&&proposed<current)return
        }
        pose(next)
      },
      blocked(x,z,y){
        return y> -1.6&&y<2.73&&Math.abs(z-plane)<.06&&Math.abs(Math.abs(x-24)-1-2.08*progress)<=1.00001
      },
      dispose(){clear.dispose();frame.dispose();brass.dispose();cube.dispose()}
    }
  }
  function mountLift(k){
    const {T,parent,offset,store}=k
    const datum=base+offset.y,[x0,z0]=world(0,0)
    const root=new T.Group()
    root.position.set(x0,base,z0)
    root.rotation.y=yaw
    parent.add(root)
    function paint(x,y,z,w,h,d,color){
      const [u,v]=world(x,z)
      k.box(u,base+y,v,w,h,d,yaw,typeof color==='number'?'#'+color.toString(16).padStart(6,'0'):color)
    }
    function solid(x,z,lo,w,h,d){
      const [u,v]=world(x,z)
      return store.add(k.solid(offset.x+u,offset.z+v,w/2,d/2,yaw,datum+lo,datum+lo+h,'smooth',{noGrip:true}))
    }
    function shaftWall(x,y,z,w,h,d,color){
      paint(x,y+h/2,z,w,h,d,color)
      solid(x,z,y,w,h,d)
    }
    const car=installLifts({G,T,root,wall:shaftWall,box:paint,zone(){},base:datum,
      plans,liftBanks:[bank]})
    const gates=[]
    car.bind((x,z)=>{
      const gate=solid(x,z,-.2,1.56,10*rise+.2,.08)
      gates.push(gate)
      return gate
    })
    const entry=entryLeaves(k,root,datum)
    lift={car,gates,entry,frame:-1}
    function release(){
      parent.removeEventListener('removed',release)
      entry.dispose()
      car.dispose()
      root.traverse(m=>{if(m.isInstancedMesh){m.geometry.dispose();m.material.dispose()}})
      if(lift?.car===car)lift=undefined
    }
    parent.addEventListener('removed',release)
  }
  const inShaft=(x,z)=>Math.abs(x)<1.5&&z>liftZ&&z<shaftBack
  function shaftBlocked(x,z,y){
    if(y<-.25||y>9*rise+3.4||Math.abs(x)>1.5||z<liftZ-.08||z>shaftBack)return false
    if(Math.abs(x)>1.38||z>=shaftBack-.12)return true
    if(z<=liftZ+.08){
      if(Math.abs(x)>.78||!lift)return true
      return lift.gates.some(g=>g.lo<origin.y+base+y+1.65&&g.top>origin.y+base+y+.18)
    }
    return lift?.car.surface(x,z,undefined,y)==null
  }
  for(let n=0;n<programs.length;n++){
    const [level,left,right]=programs[n],y=(n-1)*rise,roof=level==='RF'
    const plan={building:id,id:level,floorLabel:level,y,revision:4,estimated:true,
      source:'https://www.ctworld.org.tw/108/pugao1/intro01.htm',
      rooms:[],features:[],footprints:[],doors:[],windows:[],furniture:[]}
    plans.push(plan)
    const room=(key,title,x,z,w,d,kind='hall')=>plan.rooms.push({id:key,name:title,x,z,w,d,kind})
    room('west',left,-34,-29,28,25)
    if(n===1)room('entry','門廳',22,-4,4,4+entryZ)
    room('east',right,6,-29,29,25)
    room('stair','樓梯',-2,back,4,depth,'stairs')
    room('landing','走廊',-6,-17,12,13)
    room('rear-west','西側廊',-34.5,-37,15.6,8)
    room('rear-east','東側廊',17,-37,19,8)
    const floor=roof?steel:n===1?'#cfc9bd':n===10?oak:tile
    // Continuous floor plates around a 4 m wide stairwell. The two rear wings
    // flank the temple behind the main block and never cross its footprint.
    deck(-18.25,-16.5,32.5,25,y,floor)
    deck(19,-16.5,34,25,y,floor)
    deck(0,(back-29)/2,4,back+29,y,floor)
    if(n===0||roof)deck(0,-10.5,4,13,y,floor)
    else liftLanding(plan,y,floor)
    deck(-26.7,-33,15.6,8,y,floor)
    deck(26.5,-33,19,8,y,floor)
    deck(0,-2,63,4,y,floor)
    // Stair-step the two small perimeter wedges under the angled wall.
    for(let j=0;j<16;j++){
      const d=(j+.5)*.25
      for(const side of [-1,1]){
        const w=d*(side<0?.75:1.125)
        deck(side*(31.5+w/2),-d,w,.25,y,floor)
      }
    }
    if(n===0)deck(0,(back-17)/2,4,depth,y,floor)
    if(n>0){
      const lower=plans[n-1],connectionId=id+'-'+lower.id+'-'+level
      const link={id:connectionId,connectionId,kind:'stairs',name:'樓梯'}
      lower.features.push({...link,x:1,z:-16.6,to:[level],flights:[{to:level,
        runs:[[1,-17,1,landing,2,1.8,12],[-1,landing,-1,-17,2,1.8,12]]}]})
      plan.features.push({...link,x:-1,z:-16.6,to:[lower.id]})
      deck(0,landing-1,4,2,y-1.8,'#b4a899',true)
      for(let k=0;k<12;k++)for(const side of [-1,1]){
        const z=-17-(k+.5)*tread,t=side>0?y-rise+(k+1)*.15:y-k*.15
        deck(side,z,2,tread,t,'#c3b7a5',true)
        add(side*1.86,z,t+.95,.065,.065,tread,oak)
        if(k%3===0)add(side*1.86,z,t,.05,.95,.05,steel)
      }
    }
    for(const side of [-1,1])wall(side*2,(back-17)/2,y,.12,depth,roof?1.05:rise,ivory)
    wall(0,back,y,4,.12,roof?1.05:rise)
    wall(0,(landing-17)/2,y,.1,12*tread,roof?1.05:rise)
    if(!n)wall(-1,-17,y,2,.12,1.04)
    if(roof)wall(1,-17,y,2,.12,1.05)
    const H=roof?1.07:rise
    for(const [x,z,w,d] of [[-34.5,-20.5,.22,33],[36,-20.5,.22,33],
      [-26.7,-37,15.6,.22],[26.5,-37,19,.22],[-18.9,-33,.22,8],[17,-33,.22,8],[-.95,-29,35.9,.22]]){
      wall(x,z,y,w,d,H)
    }
    if(roof){
      for(const [a,b] of [[-34.5,-31.5],[36,31.5]])
        add((a+b)/2,-2,y,Math.hypot(4,b-a),H,.22,ivory,'wall',-Math.atan2(4,b-a))
      wall(0,0,y,63,.22,H)
      for(const x of [-24,23])for(let j=0;j<3;j++){
        wall(x+j*2,-26,y,1.65,1.45,1.25,steel)
        for(let k=0;k<4;k++)add(x+j*2,-25.25,y+.21+k*.21,1.5,.075,.08,ivory)
      }
      continue
    }
    // Chamfered street corners, with a recessed portico below the sign.
    for(const [a,b] of [[-34.5,-31.5],[36,31.5]]){
      const angle=-Math.atan2(4,b-a)
      add((a+b)/2,-2,y,Math.hypot(4,b-a),H,.22,ivory,'wall',angle)
    }
    if(n===1){
      wall(-4.75,-3,y,53.5,.24,3.6,walnut)
      wall(28.75,-3,y,5.5,.24,3.6,walnut)
      for(const x of [-31.5,31.5])wall(x,-1.5,y,.2,3,3.6)
      wall(24,-3,y+2.75,4,.25,.85,walnut)
      for(const x of [-30,-20,-10,0,10,20,30])wall(x,-.45,y,.68,.68,3.6,'#c9bcae')
      add(24,-.13,y+2.82,14.6,.87,.52,'#e89a31')
      plan.features.push({id:entryId,name,kind:'exit',x:24,z:entryZ,outdoors:true,publicEntry:true,to:[]})
      plan.doors.push([24,entryZ,4,0])
      wall(13,-9,y,12,1,1.06,oak)
      for(let x=8;x<=18;x+=2)seat(x,-7.85,y,.85,Math.PI)
    }else{
      wall(0,0,y,63,.26,.96)
      wall(0,0,y+2.95,63,.26,.65)
      for(let j=0;j<15;j++){
        const x=(j-7)*4.2
        wall(x,0,y+.96,4.2,.13,1.99,n?'#61808a':steel)
        for(const d of [-2.04,0])add(x+d,.12,y+.96,.11,2,.16,ivory)
      }
    }
    // Open central gallery with one 3 m portal into either side.
    for(const x of [-6,6]){
      wall(x,-21.25,y,.18,15.5,3.6)
      wall(x,-6.76,y,.18,7.48,3.6)
      wall(x,-12,y+2.7,.18,3,.9)
      plan.doors.push([x,-12,3,Math.PI/2])
    }
    if(n===6){
      for(let row=0;row<4;row++)for(let col=0;col<4;col++){
        shelf(-30+5*col,-24+row*3.6,y,2.05)
        shelf(11+5*col,-25+row*2.9,y,1.29)
      }
      for(const x of [-27,-18,12,19,26])for(const z of [-10,-5]){
        table(x,z,y);seat(x,z+1.25,y,2.4,Math.PI);seat(x,z-1.25,y)
      }
    }else if(n===7){
      for(const x of [-26,-16,15,25])for(const z of [-23,-9]){
        wall(x,z,y,5,.32,2.8,white)
        add(x,z+.2,y+.65,3.6,1.66,.08,linen)
        add(x,z+.26,y+.86,1.27,1.24,.05,steel)
      }
    }else if(n===3){
      // Pier-2 Base 1 shares the address. Room numbers are not levels.
      // 204 and 403 fit-out from the operator's space2/1 and space1/1 photos.
      // This reversible table layout is an estimate, as are all partitions.
      plan.source='https://www.pier2base.tw/space2/1'
      const graphite='#292e37',chairRed='#df6335',frame='#444447',stone='#cacbc8'
      const roomWall=(x,z,w,d)=>wall(x,z,y,w,d,3.42,white)
      function chair(x,z,turn,color,back){
        const c=Math.cos(turn),s=Math.sin(turn)
        const at=(u,v,lo,w,h,d,t,kind='')=>add(x+u*c+v*s,z+v*c-u*s,y+lo,w,h,d,t,kind,turn)
        at(0,0,.39,.5,.085,.48,color,'seat')
        at(0,.22,.46,.5,.44,.06,back)
        for(const i of [-1,1])for(const j of [-1,1])at(.2*i,.18*j,0,.026,.39,.026,frame)
        seats.push({x,z,y,w:.5,turn:turn+Math.PI,seatH:.475})
        plan.furniture.push({id:'chair-'+plan.furniture.length,name:'座椅',x,z,w:.5,d:.48,turn})
      }
      function desk(x,z,w,d){
        add(x,z,y+.71,w,.06,d,'#caab83')
        for(const a of [-1,1])for(const b of [-1,1])
          add(x+a*(w/2-.08),z+b*(d/2-.1),y,.05,.71,.05,frame)
        hits.push({x,z,lo:y,w,h:.77,d,turn:0,kind:'table'})
        plan.furniture.push({id:'desk-'+plan.furniture.length,name:'桌子',x,z,w,d})
      }
      // Street windows, projection wall to the west and entry at the rear.
      room('class204','204 共學教室',-31.35,-10.2,15.35,10.1)
      roomWall(-31.35,-5.16,.16,10.1)
      roomWall(-16,-5.16,.16,10.1)
      roomWall(-25.48,-10.2,11.74,.16)
      roomWall(-16.8,-10.2,1.6,.16)
      plan.doors.push([-18.605,-10.2,2.01,0])
      add(-23.68,-5.15,y+.002,15.15,.015,9.91,stone)
      add(-23.68,-5.15,y+3.315,15.15,.08,9.91,graphite)
      for(const x of [-30,-27,-24,-21,-18]){
        add(x,-5.15,y+3.08,.18,.24,9.89,graphite)
        for(const z of [-8,-2])add(x,z,y+3.03,.14,.05,1.28,white)
      }
      for(const z of [-9,-1.25])add(-31.08,z,y+2.24,.28,.54,.32,graphite)
      add(-31.21,-5.1,y+.72,.09,2.12,4.08,white)
      add(-31.11,-5.1,y+2.83,.15,.13,4.25,steel)
      add(-25,-5.1,y+2.76,.48,.24,.52,graphite)
      add(-25.26,-5.1,y+2.81,.08,.1,.12,white)
      add(-25,-5.1,y+3,.06,.33,.06,steel)
      for(const x of [-30.8,-26.9,-22.7,-18.5,-16.48]){
        for(let j=0;j<5;j++)add(x+j*.06,-.22-(j%2)*.07,y+.21,.08,2.74,.09,'#82818b')
      }
      for(let i=0;i<6;i++)for(const z of [-7.46,-2.74]){
        const x=-28.38+i*1.87
        desk(x,z,.62,2.28)
        for(const d of [-.51,.51])chair(x+.63,z+d,Math.PI/2,chairRed,'#d6d5cf')
      }
      // Eight-place room with timber table, dark chairs and a wall display.
      room('meet403','403 共議空間',-28.8,-24,7.2,8)
      for(const x of [-28.8,-21.6])roomWall(x,-20,.14,8)
      roomWall(-25.2,-24,7.2,.14)
      roomWall(-27.4,-16,2.8,.14)
      roomWall(-23,-16,2.8,.14)
      plan.doors.push([-25.2,-16,1.6,0])
      desk(-25.2,-20,1.62,3.25)
      for(const side of [-1,1]){
        for(let j=-1;j<=1;j++)chair(-25.2+side*1.17,-20+j,side*Math.PI/2,graphite,graphite)
        chair(-25.2,-20+side*1.99,side>0?0:Math.PI,graphite,graphite)
      }
      add(-25.2,-23.81,y+1.08,2.28,1.29,.12,graphite)
      add(-25.2,-23.735,y+1.13,2.17,1.18,.035,'#334555')
      for(const dx of [-.15,.15])add(-25.2+dx,-20,y+.77,.08,.19,.08,'#abc2be')
      room('dining203','203 共享食堂',10,-26,20,10)
      for(const x of [13,19,25])for(const z of [-23,-18.6]){
        table(x,z,y,3.8)
        seat(x,z-1.1,y,3.5);seat(x,z+1.1,y,3.5,Math.PI)
      }
      wall(34.8,-20,y,1.1,12,.9,oak)
      for(let i=0;i<6;i++)add(34.8,-24+i*1.6,y+.9,1,.05,1.55,steel)
      for(const x of [13,19,25])for(const z of [-9,-4]){
        desk(x,z,3.1,.83)
        for(const d of [-.76,.76]){
          chair(x+d,z+.78,0,graphite,graphite)
          add(x+d,z,y+.77,.08,.28,.11,frame)
          add(x+d,z,y+1.05,.62,.36,.06,graphite)
        }
      }
      // Put specific rooms before wider wing bounds in the map lookup.
      plans[n].rooms.sort((a,b)=>a.w*a.d-b.w*b.d)
    }else if(n===9||n===10){
      for(const x of [-21,20]){
        altar(x,-26,y)
        for(let k=0;k<5;k++){
          add(x,-21+3*k,y+3.3,4.9,.1,2.8,linen)
          add(x,-21+3*k,y+3.23,1.7,.09,1.7,gold)
        }
      }
    }else if(n!==1){
      for(const x of [-28,-19,15,24])for(const z of [-23,-17,-10,-5]){
        if(n===0)wall(x,z,y,3.4,1.3,2.05,steel)
        else{table(x,z,y,4.2);seat(x,z+1.24,y,2.4,Math.PI);if(n===4)seat(x,z-1.24,y)}
      }
    }
    for(const x of [-32.8,-9.15,8,32.6])for(const z of [-26,-15,-5.5]){
      wall(x,z,y,.46,.46,3.6,ivory)
      add(x,z,y+3.32,2.5,.05,.35,white)
    }
  }
  const obstacles=plans.map(plan=>{
    const rows=[]
    for(const p of hits){
      if(p.kind==='deck'||p.kind==='step'||p.lo>=plan.y+2||p.lo+p.h<=plan.y)continue
      const c=Math.cos(p.turn),s=Math.sin(p.turn)
      const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[
        p.x+(a*p.w*c+b*p.d*s)/2,p.z+(b*p.d*c-a*p.w*s)/2])
      plan.footprints.push({kind:p.kind==='wall'?'partition':'furniture',points})
      rows.push([p.x,p.lo,p.z,p.w,p.h,p.d,p.turn])
    }
    return rows
  })
  const inside=(x,z)=>z<=0&&z>=-37&&x>=-34.5&&x<=36&&
    (z>=-29||x<=-18.9||x>=17)&&
    (z<=-4||x>=-31.5+.75*z&&x<=31.5-1.125*z)
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-base:0
  function surface(x,z,y){
    if(!inside(x,z)||y< -rise-1.4||y>10*rise+1.6)return
    if(inShaft(x,z)&&y>-.8&&y<9*rise+2.3)return lift?.car.surface(x,z,undefined,y)
    const inFlight=Math.abs(x)<2&&z< -17&&z>back
    if(!inFlight)return rise*Math.max(-1,Math.min(10,Math.round(y/rise)))
    const k=Math.max(0,Math.min(11,Math.floor((-17-z)/tread)))
    const h=z<=landing?1.8:x>0?(k+1)*.15:rise-k*.15
    const level=Math.max(-1,Math.min(9,Math.round((y-h)/rise)))
    const result=level*rise+h
    return Math.abs(y-result)<1.35?result:undefined
  }
  return {id,name,plans,door,entryId,approach:8,pitch:-.14,
    wall(){},splitContact(){return true},
    liftStops(){return lift?.car.stops()||[]},
    tickEntry(X,Z){
      if(!lift||!origin||!G.player?.pos)return
      if(lift.frame===G.time.frame)return
      lift.frame=G.time.frame
      const pos=G.player.pos
      const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
      lift.entry.tick(x,z,feet(),Math.min(.06,G.time.dt||0))
      lift.car.tick(x,z,feet(),inside(x,z))
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(x< -35||x>36.5||z< -37.5||z>.5)return false
      const y=feet()
      if(lift?.entry.blocked(x,z,y)||shaftBlocked(x,z,y))return true
      return hits.some(p=>{
        if(p.kind==='deck'||p.kind==='step'||p.lo>=y+1.7||p.lo+p.h<=y+.24)return false
        const a=x-p.x,b=z-p.z,c=Math.cos(p.turn),s=Math.sin(p.turn)
        return Math.abs(a*c-b*s)<p.w/2&&Math.abs(a*s+b*c)<p.d/2
      })
    },
    walkAt(X,Z){
      if(base==null)return
      const [x,z]=local(X,Z),y=feet()
      if(Math.abs(x-24)<2&&z>=0&&z<4&&Math.abs(y)<1.6)
        return base+(ground(X,Z)-base)*z/4
      const h=surface(x,z,y)
      if(h!=null)return base+h
    },
    mapAt(X,Z,height){
      if(base==null)return
      const [x,z]=local(X,Z),y=height+ground(dx,dz)-base
      if(z>entryZ&&y>-1.8&&y<1.8)return
      const h=surface(x,z,y)
      if(h==null||Math.abs(y-h)>1.45)return
      const from=lift?.car.ridingFrom(x,z)
      const n=from?plans.indexOf(from):Math.max(0,Math.min(11,Math.floor(h/rise+1.500001)))
      const plan=plans[n],room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {id:plan.id,name,plans,room:room?.name||'走廊',x,z,planAngle:-yaw,
        obstacles:obstacles[n],outline:true}
    },
    interior(b,k){
      ground=k.ground;origin=k.offset;base=ground(...world(24,0))+.035
      if(!k.store)return
      mountLift(k)
      for(const p of hits){
        const [X,Z]=world(p.x,p.z),y=base+origin.y+p.lo
        k.store.add(k.solid(origin.x+X,origin.z+Z,p.w/2,p.d/2,yaw+p.turn,
          y,y+p.h,'smooth',{noGrip:true,stair:p.kind==='step'}))
      }
      for(const {x,z,y,w,turn=0,seatH=.52} of seats){
        const [a,b]=world(x,z)
        const matrix=new k.T.Matrix4().makeRotationY(yaw+turn)
          .scale(new k.T.Vector3(w/2.78,seatH/.52,1)).setPosition(a,y+base,b)
        const offset=origin
        addBench(k.parent,matrix,offset,{get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||Math.abs(pos.y-offset.y-base-y)>.25)return false
          const [u,v]=local(pos.x-offset.x,pos.z-offset.z)
          if(w<.6){
            if(Math.hypot(u-x,v-z)>=1.22)return false
            for(const p of hits){
              if(p.kind!=='table'&&p.kind!=='wall'&&p.kind!=='seat')continue
              if(p.lo>=y+1.7||p.lo+p.h<=y+.12||Math.abs(p.x-x)>3+p.w/2||Math.abs(p.z-z)>3+p.d/2)continue
              if(p.kind==='seat'&&p.x===x&&p.z===z)continue
              const c=Math.cos(p.turn),s=Math.sin(p.turn)
              for(let i=1;i<13;i++){
                const a=u+(x-u)*i/13-p.x,b=v+(z-v)*i/13-p.z
                if(Math.abs(c*a-s*b)<p.w/2&&Math.abs(s*a+c*b)<p.d/2)return false
              }
            }
            return true
          }
          return Math.abs(u-x)<=w/2&&Math.abs(v-z)<1.42
        }})
      }
    },
    roof(b,cap,{box}){
      const y=base??b.base
      for(const p of pieces){
        const [u,v]=world(p.x,p.z)
        box(u,y+p.lo+p.h/2,v,p.w,p.h,p.d,yaw+p.turn,p.color)
      }
      return {clipped:true,height(){return y+10*rise},
        contactBounds:{underside:y+10*rise-.17,top:y+10*rise}}
    },
    drawElevation(b,{i}){
      if(i===0&&!b.doors.some(d=>d.id===entryId))b.doors.push({...door,y:base??b.base})
      return true
    }}
}

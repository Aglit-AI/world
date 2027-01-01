// OSM contributors, ways 43047361 and 43047362. Portal positions and
// window courses follow w43047361_2627_6327. No surveyed interior plans.
// https://www.telegraphcommons.com/gallery and property amenities at 2490 Channing.
// Shared spaces inferred within the public core. Second building's levels follow its shell.
// Local metres: u along the street edge, v inward from the main entrance.
const sites=[
  [43047361,-2180,-3076,-1648,947,7,18.8],
  [43047362,-3237,1284,-4831,1618,4,18.15]
]
export function lobbyPlans(height){
  return Array.from({length:5},(_,level)=>({
    inferred:true,level:level+1,y:level?4.65+(level-1)*(height-4.65)/4:0
  }))
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,a,b,c,d,bays,height] of sites){
    const found=[]
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.campusArt?.id==='southside/channing/'+way)found.push(h)
    if(found.length!==1)continue
    const h=found[0],art=h.campusArt,draw=h.reconstruction
    if(h.plan||h.entry||h.doors?.length||h.detailTier!==1||art.lobbyPlans||
       typeof draw!=='function'||typeof art.blockedAt!=='function')continue
    const point=(lat,lon)=>frame.position(37.867+lat/1e7,-122.259+lon/1e7)
    const [x,z]=point(a,b),[X,Z]=point(c,d),L=Math.hypot(X-x,Z-z)
    if(!(L>15&&L<40))continue
    const C=(X-x)/L,S=(Z-z)/L,t=L*1.5/bays+.22,yaw=Math.atan2(-S,C)
    if(art.mapAt||art.walkAt||art.tickEntry||h.mountedFloor)continue
    const floors=lobbyPlans(height),parts=[],plans=[],obstacles=[],contacts=[]
    const local=(px,pz)=>[(px-x)*C+(pz-z)*S-t,(pz-z)*C-(px-x)*S]
    const start=3,end=8.8,run=end-start
    const flights=floors.slice(1).map(({y},n)=>({
      n,u:n%2?4.25:2.55,from:n%2?end:start,to:n%2?start:end,
      lo:floors[n].y,hi:y
    }))
    for(const [n,{y}] of floors.entries()){
      const H=(floors[n+1]?.y??height)-y,id=String(n+1)
      const plan={building:art.id,id,y,floorLabel:id+' · Inferred',estimated:true,partial:true,
        source:'OSM way '+way+' · entrance and window rows from Channing shell. Room divisions and stairs inferred.',
        rooms:[],features:[],doors:[],windows:[],glazingLines:[],footprints:[],furniture:[]}
      plans.push(plan)
      const walls=[]
      contacts.push(walls)
      function add(u,v,w,D,base,H,color,solid=false){
        parts.push([x+C*(u+t)-S*v,z+S*(u+t)+C*v,w,D,y+base,H,color])
        if(!solid)return
        walls.push([u,v,w/2+.04,D/2+.04])
        obstacles.push([u,y+base,-v,w,H,D])
        const a=u-w/2,b=u+w/2,c=-v-D/2,d=-v+D/2
        plan.footprints.push({kind:H>1.8?'partition':'furniture',points:[[a,c],[b,c],[b,d],[a,d]]})
      }
      function room(name,l,r,f,k,kind='room'){
        plan.rooms.push({id:id+'-'+plan.rooms.length,name,kind,x:l,z:-k,w:r-l,d:k-f})
      }
      const commons=bays===7&&n>0
      const lounge=commons&&n%2===0
      room(commons?(lounge?'Study lounge':'Shared kitchen'):n?'Common room':'Shop',-4.55,-1.45,2.2,6)
      room('Restroom',-4.55,-1.45,6,9.2)
      room('Hall',-1.45,1.7,2.2,8.8,'hall')
      room('Landing',1.7,5.1,2.2,start,'hall')
      room('Stairwell',1.7,5.1,start,end,'hall')
      room(n?'Window landing':'Entrance',-4.55,5.1,.15,2.2,'hall')
      room('Rear landing',-1.45,5.1,end,10.6,'hall')
      const slab=(a,b,f,k,color='#c9aa80')=>add((a+b)/2,(f+k)/2,b-a,k-f,-.14,.14,color)
      slab(-4.55,5.1,.15,2.2)
      slab(1.7,5.1,2.2,start)
      slab(-4.55,-1.45,2.2,6)
      slab(-4.55,-1.45,6,9.2,'#8eb4ad')
      slab(-1.45,1.7,2.2,end)
      slab(-1.45,5.1,end,10.6)
      const wall=(u,v,w,d)=>add(u,v,w,d,0,H-.14,'#e4d7c1',true)
      wall(-4.55,5.7,.12,7)
      wall(-3,6,3.1,.12)
      wall(-3,9.2,3.1,.12)
      for(const [a,b] of [[2.2,3],[4.6,6.5],[8.1,9.2]])wall(-1.45,(a+b)/2,.12,b-a)
      for(const v of [3.8,7.3]){
        plan.doors.push([-1.45,-v,1.6,Math.PI/2])
        add(-1.45,v,.14,1.6,2.3,H-2.44,'#835f46')
      }
      add(-3.9,8.78,.9,.58,0,.84,'#f3efe6',true)
      add(-3.9,9.1,.81,.05,1,.91,'#abc5cb')
      add(-2.46,8.75,.48,.65,0,.42,'#faf8ec',true)
      add(-3.1,8.51,.09,1.24,0,1.92,'#386968',true)
      if(lounge){
        // Gallery seating vignette. Plant species and placement inferred.
        add(-4.47,4.1,.035,3.68,0,H-.15,'#566c80')
        for(const v of [2.85,4.94]){
          add(-3.94,v,.74,.72,.33,.16,'#848c9a',true)
          add(-4.25,v,.15,.72,.49,.57,'#727d8e')
          for(const i of [-1,1])for(const j of [-1,1])
            add(-3.94+.28*i,v+.26*j,.055,.055,0,.33,'#634835')
        }
        for(const v of [3.61,4.17]){
          add(-3.96,v,.49,.47,.51,.06,'#cc9256',true)
          for(const i of [-1,1])add(-3.96,v+.17*i,.36,.045,0,.51,'#a37246')
        }
        add(-4.43,3.9,.045,1.18,1.25,.77,'#292d34')
        add(-4.4,3.9,.018,1.11,1.29,.69,'#d6c396')
        add(-4,5.65,.33,.33,0,.47,'#ebe5da',true)
        for(let k=0;k<5;k++){
          const u=-4+.17*Math.sin(2.4*k),v=5.65+.16*Math.cos(2.4*k)
          add(-4,5.65,.026,.026,.47,.48+.11*k,'#495c32')
          add((u-4)/2,5.65,Math.abs(u+4)+.025,.025,.92+.11*k,.03,'#495c32')
          add(u,(v+5.65)/2,.025,Math.abs(v-5.65)+.025,.92+.11*k,.03,'#495c32')
          add(u,v,.16,.09,.87+.11*k,.32,k%2?'#537139':'#778644')
        }
      }else{
        add(-4.04,4,.73,2.3,0,.86,commons?'#a49a89':'#724833',true)
        add(-4.04,4,.8,2.4,.86,.08,'#e8cfac')
        if(commons){
          add(-4.04,3.36,.52,.55,.94,.025,'#76828a')
          add(-4.33,3.36,.035,.035,.95,.31,'#afbcca')
          add(-4.2,3.36,.28,.035,1.24,.035,'#afbcca')
          add(-4.04,4.65,.59,.64,.94,.035,'#30363a')
          for(const v of [4.49,4.81])add(-4.04,v,.19,.19,.975,.01,'#747577')
          add(-4.15,5.56,.65,.66,0,1.89,'#ced2cf',true)
          add(-3.81,5.79,.035,.035,.72,.67,'#49535a')
          for(const v of [3.3,4.1,4.9])add(-4.28,v,.4,.78,1.59,.77,'#eeeae4')
        }
      }
      plan.features.push({id:'wc-'+id,name:'Restroom',kind:'restroom',x:-2.6,z:-7.2,to:[]})
      if(!n){
        plan.doors.push([0,0,bays===7?2.65:1.85,0])
        plan.features.push({id:art.id+'-entry',name:bays===7?'Channing Way':'Telegraph Avenue',kind:'exit',x:0,z:0,outdoors:true,publicEntry:true,to:[]})
      }else{
        const count=bays===7?4:2,spacing=(L/bays-(bays===7?.75:1.05))/count
        for(let j=0;j<count;j++){
          const u=-.08+(j-(count-1)/2)*spacing,w=spacing*(bays===7?.87:.74)/2
          plan.glazingLines.push([u-w,0,u+w,0])
        }
        wall(-4.55,1.18,.12,2.06)
        wall(5.1,5.38,.12,10.45)
        wall(1.82,10.6,6.56,.12)
        wall(-1.45,9.9,.12,1.4)
      }
      for(const u of [1.7,3.4,5.1])add(u,(start+end)/2,.085,run,0,1.03,'#70543c',true)
      for(const u of [2.55,4.25]){
        const flight=flights.find(f=>f.u===u&&(f.n===n||f.n+1===n))
        if(!flight){slab(u-.85,u+.85,start,end);continue}
        const up=flight.n===n,front=(up?flight.from:flight.to)===start
        plan.features.push({id:'stairs-'+flight.n,name:up?'Stairs up':'Stairs down',kind:'stairs',
          x:u,z:front?-start+.55:-end-.55,to:[String(n+(up?2:0))]})
        add(u,front?end+.045:start-.045,1.65,.09,0,1.06,'#634b39',true)
        if(!up)continue
        const steps=Math.ceil(H/.18)
        for(let k=1;k<=steps;k++){
          const v=flight.from+(flight.to-flight.from)*(k-.5)/steps,rise=H*k/steps
          add(u,v,1.61,run/steps+.002,0,rise,'#ad845b')
          for(const side of [-1,1]){
            if(k%3===1)add(u+side*.79,v,.05,.05,rise,.99,'#403f40')
            add(u+side*.79,v,.075,run/steps+.01,rise+.94,.09,'#64462f')
          }
        }
      }
    }
    let level=0,base,datum
    const inside=(u,v)=>v>=0&&v<=10.6&&u>=-4.55&&u<=5.1&&(u>=-1.45||v<=9.2)
    const flightAt=(u,v)=>flights.find(f=>Math.abs(u-f.u)<.85&&v>=start&&v<=end&&(f.n===level||f.n+1===level))
    function support(u,v){
      const f=flightAt(u,v)
      return f?f.lo+(f.hi-f.lo)*(v-f.from)/(f.to-f.from):floors[level].y
    }
    h.campusArt={...art,door:{x:x+C*t,z:z+S*t},
      tickEntry(px,pz){
        const [u,v]=local(px,pz)
        if(!inside(u,v)){level=0;return}
        const f=flightAt(u,v)
        if(f)level=f.n+Number((v-f.from)/(f.to-f.from)>.5)
      },
      walkAt(px,pz){
        const [u,v]=local(px,pz)
        if(base!=null&&inside(u,v))return base+support(u,v)
      },
      blockedAt(px,pz){
        if(art.blockedAt(px,pz))return true
        const [u,v]=local(px,pz)
        if(level&&inside(u,v)&&(v<.27||v>10.48||u< -4.43||u>4.98))return true
        return contacts[level].some(([p,q,w,D])=>Math.abs(u-p)<w&&Math.abs(v-q)<D)
      },
      mapAt(px,pz,elevation){
        const [u,v]=local(px,pz)
        if(base==null||!inside(u,v)||Math.abs(elevation+datum-base-support(u,v))>1.9)return
        const plan=plans[level],room=plan.rooms.find(r=>u>=r.x&&u<=r.x+r.w&&-v>=r.z&&-v<=r.z+r.d)
        return {name:(bays===7?'Channing Way':'2404 Telegraph Avenue')+' · Inferred',plans,id:plan.id,
          x:u,z:-v,room:room?.name??'Passage',obstacles,planAngle:-yaw,outline:true}
      }
    }
    h.detailTier=0
    h.reconstruction=function(building,ctx){
      draw.call(this,building,ctx)
      const ground=ctx.ground(x+C*t,z+S*t),origin=building.base??ground
      if(!ctx.visualOnly){base=origin;datum=ground}
      for(const [px,pz,w,D,y,H,color] of parts)
        ctx.box(px,origin+y+H/2,pz,w,H,D,yaw,color)
    }
  }
}

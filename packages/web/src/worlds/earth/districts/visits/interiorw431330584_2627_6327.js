// OSM contributors ODbL. March 2025 Durant Street View: covered arcade and twin recessed bays.
// Both plans estimated. No confirmed lift, basement, rear service wing or measured partitions.
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...new Set(data.cells.values())]
  const pos=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [way,a,b,c,d] of [[431330584,8113,-8383,8343,-6603],[431330563,8343,-6603,8576,-4823]]){
    const id='southside/sather-lane/'+way
    const hosts=new Set(cells.flatMap(cell=>cell.houses).filter(h=>h.campusArt?.id===id))
    if(hosts.size!==1)continue
    const [host]=hosts,art={...host.campusArt}
    if(!host.reconstruction||host.plan||host.doors?.length||art.mapAt||art.interior||art.walkAt||art.door||art.tickEntry)continue
    const [X,Z]=pos(a,b),[U,V]=pos(c,d),W=Math.hypot(U-X,V-Z)
    const C=(U-X)/W,S=(V-Z)/W,yaw=-Math.atan2(S,C)
    const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S]
    const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
    const shop=way===431330584,rise=shop?3.75:4.18
    const entries=shop?[[.48*W,-9]]:[[.1525*W,-2.8],[.84*W,-2.3]]
    const [door,depth]=entries[0],[dx,dz]=world(door,depth)
    art.door={x:dx,z:dz,length:1.7,normal:yaw+Math.PI,thresholdDepth:.7,primary:true,id:id+'/entry'}
    art.entryId=art.door.id
    const h={...host,campusArt:art},parts=[],plans=[]
    const sx=shop?door:entries[1][0],start=shop?13:3.4,end=start+7
    const add=(x,z,w,d,y,t,color)=>parts.push([x,z,w,d,y,t,color])
    const oak=shop?'#c39b70':'#89543d',trim=shop?'#245577':'#483330'
    // Keep the inferred ground floor east of the public passage and display bays.
    for(let n=0;n<2;n++){
      const shift=shop&&!n?4.5:0
      const y=n*rise,rooms=[],features=[],doors=n?[]:entries.map(([x,z])=>[x,z,1.7,0])
      const room=(name,x,z,w,d,kind='room')=>rooms.push({id:id+'/'+n+'/'+rooms.length,name,x,z,w,d,kind})
      const front=n?.2:shop?9:2.8
      const deck=(l,r,a,b)=>add((l+r)/2,-(a+b)/2,r-l,b-a,y-.14,.14,oak)
      if(n){
        deck(.4,15,front,start)
        deck(.4,sx-.94,start,end)
        deck(sx+.94,15,start,end)
        deck(.4,15,end,26)
      }else deck(.4+shift,15,front,26)
      room('Stairs',sx-.94,-end,1.88,7,'stairs')
      features.push({id:id+'/stairs/'+n,name:'Stairs',kind:'stairs',x:sx,z:n?-end-.6:-start+.6,to:[n?'1':'2']})
      room('Restroom',1+shift,-26,3,3,'bathroom')
      add(2.5+shift,-25.94,3,.12,y,2.6,'#ece1c8')
      for(const x of [1,4])add(x+shift,-24.5,.12,3,y,2.6,'#ece1c8')
      for(const x of [1.45,3.55])add(x+shift,-23,.9,.12,y,2.6,'#ece1c8')
      doors.push([2.5+shift,-23,1.2,0])
      add(1.65+shift,-25.4,.68,.7,y,.45,'#fcf7ea')
      add(3.4+shift,-25.5,.8,.55,y,.85,'#ddebed')
      room(shop?(n?'Upper shops':'Shop arcade'):(n?'Bar and seating':'Dining'),.4+shift,-23,14.6-shift,23-front)
      room('Rear hall',4+shift,-26,11-shift,3,'hall')
      const counter=shop?11:8
      add(counter,-16,1,6,y,1,trim)
      add(counter,-16,1.14,6.2,y+1,.08,'#d2af79')
      for(const z of [-14,-16,-18]){
        add(counter-1.1,z,.48,.48,y,.62,'#994933')
        add(2.4+shift,z,1.3,.8,y,.77,trim)
      }
      plans.push({building:id,id:String(n+1),floorLabel:String(n+1),estimated:true,partial:true,
        trainingEligible:false,revision:1,y,rooms,doors,features,windows:[],footprints:[],furniture:[]})
    }
    for(let k=1;k<=23;k++)add(sx,-start-(k-.5)*7/23,1.86,7/23,rise*k/23-.14,.14,oak)
    let base,datum
    art.blockedAt=(u,v)=>{
      const [x,z]=local(u,v)
      if(entries.some(([p,q])=>Math.abs(x-p)<.85&&Math.abs(z-q)<.32))return false
      return host.campusArt.blockedAt(u,v)||parts.some(([a,b,w,d,y,t])=>y===0&&t>.25&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    }
    const inside=(x,z,upper=false)=>x>(shop&&!upper?4.9:.4)&&x<15&&z>=-26&&z<0
    art.walkAt=(u,v)=>inside(...local(u,v))?base:undefined
    art.mapAt=(u,v,y)=>{
      const [x,z]=local(u,v),height=y+datum-base
      if(base==null||!inside(x,z,height>rise/2)||height<-.65||height>rise+2)return
      const plan=plans[height>rise/2?1:0]
      const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {building:id,id:plan.id,name:(shop?'Sather Lane':'Kip’s')+' (inferred)',x,z,plans,
        room:room?.name||'Entry',planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
    }
    h.reconstruction=(b,k)=>{
      base=b.base??k.ground(dx,dz)
      datum=k.ground(dx,dz)
      host.reconstruction(b,{...k,box:(u,y,v,w,t,d,...rest)=>{
        const [x,z]=local(u,v)
        if(d===.18&&entries.some(([p,q])=>Math.hypot(x-p,z-q)<.01)){
          const side=(w-1.7)/2
          for(const sign of [-1,1]){
            const [a,c]=world(x+sign*(.85+side/2),z)
            k.box(a,y,c,side,t,d,...rest)
          }
          k.box(u,base+(rise+2.5)/2,v,1.7,rise-2.5,d,...rest)
        }else k.box(u,y,v,w,t,d,...rest)
      }})
      const o=k.offset,store=!k.visualOnly&&o&&k.parent&&(k.parent.userData.climb??=createStore())
      for(const [x,z,w,d,y,t,color] of parts){
        const [u,v]=world(x,z)
        k.box(u,base+y+t/2,v,w,t,d,yaw,color)
        if(store)store.add(solid(u+o.x,v+o.z,w/2,d/2,yaw,base+y+o.y,base+y+o.y+t,'smooth',{}))
      }
    }
    for(const cell of cells)if(cell.houses.includes(host))cell.houses=cell.houses.map(item=>item===host?h:item)
  }
}

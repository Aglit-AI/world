// Durant Avenue. OSM contributors (ODbL), ways 431330583 and 431330586.
// Match the installed exterior, including its estimated levels and entry recesses.
// Speculative interiors only. No measured plans, tenants or lift locations verified.
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...new Set(data.cells.values())]
  for(const [way,a,b,c,d] of [[431330583,7861,6506,8274,9693],[431330586,8112,10012,8286,11349]]){
    const id='southside/durant-blue-sky/'+way,hotel=way===431330586
    const hosts=new Set(cells.flatMap(cell=>cell.houses).filter(h=>h.campusArt?.id===id))
    if(hosts.size!==1)continue
    const [host]=hosts,art={...host.campusArt}
    if(!host.reconstruction||host.plan||art.interior||art.mapAt||art.walkAt||art.tickEntry)continue
    const [X,Z]=frame.position(37.867+a/1e7,-122.259+b/1e7)
    const [U,V]=frame.position(37.867+c/1e7,-122.259+d/1e7)
    const W=Math.hypot(U-X,V-Z),C=(U-X)/W,S=(V-Z)/W,yaw=-Math.atan2(S,C)
    const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S]
    const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
    const ring=host.rim[0].map(p=>local(...p))
    const D=Math.min(...ring.filter(p=>p[1]>10).map(p=>p[1]))-.35
    if(!(hotel?W>11&&W<13&&D>26&&D<30:W>27&&W<30&&D>36&&D<40))continue
    const entries=hotel?[[W/2,0]]:[]
    if(!hotel)ring.forEach(([x,z],k)=>{
      const [u,v]=ring[(k+1)%ring.length]
      if(Math.min(z,v)>1.5&&Math.max(z,v)<4.2&&Math.abs(x-u)>2)
        entries.push([(x+u)/2,(z+v)/2])
    })
    if(entries.length!==(hotel?1:2))continue
    entries.sort((p,q)=>p[0]-q[0])
    const parts=[],plans=[],rise=3.52,m=W/2
    const oak='#a77953',cream='#ece1cb',teal='#315759'
    for(let n=0;n<(hotel?3:1);n++){
      const y=n*rise,rooms=[],features=[],doors=n?[]:entries.map(([x,z])=>[x,z,1.82,0])
      const room=(name,x,z,w,d,kind='room')=>rooms.push({id:id+'/'+n+'/'+rooms.length,name,x,z,w,d,kind})
      const add=(x,z,w,d,h,color=cream,l=0)=>parts.push([x,z,w,d,y+l,h,color])
      const deck=(l,r,f,t)=>add((l+r)/2,(f+t)/2,r-l,t-f,.13,n?'#b89471':'#ccbda6',-.13)
      const wall=(x,f,t)=>add(x,(f+t)/2,.12,t-f,hotel?3.35:3.7)
      const across=(l,r,z,gap)=>{
        if(gap==null)add((l+r)/2,z,r-l,.12,hotel?3.35:3.7)
        else{
          across(l,gap-.68,z);across(gap+.68,r,z)
          doors.push([gap,z,1.36,0])
        }
      }
      const bath=(l,f)=>{
        room('Restroom',l,f,2.8,3,'bathroom')
        wall(l,f,f+3);wall(l+2.8,f,f+3)
        across(l,l+2.8,f,l+1.4);across(l,l+2.8,f+3)
        add(l+.65,f+2.4,.66,.8,.45,'#fafafa')
        add(l+2.2,f+2.6,.8,.58,.86,'#d8e9e8')
      }
      if(!hotel){
        deck(.25,W-.25,4.1,D)
        wall(m,.25,D)
        for(const [k,[x,z]] of entries.entries()){
          const l=k*m+.3,r=(k+1)*m-.3
          deck(x-1,x+1,z,4.1)
          room('Entrance',x-1,z,2,4.1-z,'hall')
          room(k?'Billiards':'Dining',l,4.1,r-l,D-12)
          room('Service hall',l,D-7.9,r-l,3.9,'hall')
          bath(l+.3,D-3.8)
          room('Storage',l+3.5,D-4,r-l-3.5,4)
          across(l,r,D-7.9,x)
          across(l+3.5,r,D-4,r-2);wall(l+3.5,D-4,D)
          add(l+2,12,1.1,7,1,teal);add(l+2,12,1.25,7.2,.08,oak,1)
          for(const t of [10,15,20,25]){
            if(k){
              add(r-3,t,1.65,2.9,.8,'#59382a')
              add(r-3,t,1.47,2.72,.035,'#226b54',.8)
              for(const s of [-1,1])add(r-3+s*.78,t,.09,2.9,.1,oak,.8)
            }else{
              add(r-3,t,1.2,3,.76,oak)
              for(const s of [-1,1])add(r-3+s,t,.44,2.8,.45,'#68442c')
            }
          }
        }
      }else{
        const end=D-3,start=end-7,sx=1.63
        if(n){
          deck(.25,W-.25,.2,start);deck(3,W-.25,start,end)
          deck(.25,W-.25,end,D)
          for(const x of [.45,2.96]){
            add(x,(start+end)/2,.09,7,.09,teal,.99)
            for(let t=start;t<end;t+=.5)add(x,t,.06,.06,1,teal)
          }
        }else deck(.25,W-.25,0,D)
        room('Stairs',.25,start,2.75,7,'stairs')
        room('Landing',.25,end,W-.5,3,'hall')
        if(n)features.push({id:id+'/down/'+n,name:'Down',kind:'stairs',x:sx,z:end+.6,to:[String(n)]})
        if(n<2){
          features.push({id:id+'/up/'+n,name:'Up',kind:'stairs',x:sx,z:start-.6,to:[String(n+2)]})
          for(let k=1;k<=22;k++)add(1.63,start+(k-.5)*7/22,2.66,7/22,.14,oak,k*rise/22-.14)
        }
        bath(W-3.5,end-4)
        room('Hall',3,start,W-6.5,7,'hall')
        if(!n){
          room('Dining and entry',.25,0,W-.5,8)
          add(2.4,5,3.5,.95,1,'#753456');add(2.4,5,3.65,1.1,.1,oak,1)
        }
        const front=n?.2:8,count=n?3:1,len=(start-2-front)/count
        room('Corridor',m-1.2,front,2.4,start-2-front,'hall')
        room('Stair approach',.25,start-2,W-.5,2,'hall')
        for(let k=0;k<count;k++)for(const side of [-1,1]){
          const f=front+k*len,t=f+len,x=m+side*1.2,l=side<0?.25:x,r=side<0?x:W-.25
          room(n?'Guest room '+(100*(n+1)+2*k+(side<0?1:2)):'Dining',l,f,r-l,len)
          if(!k&&!n)across(l,r,f)
          across(l,r,t);wall(x,f,f+1);wall(x,f+2.4,t)
          doors.push([x,f+1.7,1.4,Math.PI/2])
          const cx=x+side*2.55
          if(!n){
            for(const z of [f+2.5,t-2]){
              add(cx,z,1.35,.95,.78,oak)
              for(const sign of [-1,1]){
                add(cx,z+sign*.9,.48,.48,.46,'#995328')
                add(cx,z+sign*1.12,.48,.06,.48,'#995328',.46)
              }
            }
            continue
          }
          add(cx,t-1.65,1.65,2.2,.38,oak)
          add(cx,t-1.65,1.65,2.2,.17,n?'#fbf4e7':teal,.38)
          add(cx,t-.91,1.25,.45,.12,'#ded5bf',.55)
        }
      }
      plans.push({building:id,id:String(n+1),floorLabel:String(n+1),estimated:true,partial:true,
        trainingEligible:false,revision:1,y,rooms,doors,features,windows:hotel&&n?[0,1,2].flatMap(k=>(n===1?[-.78,.78]:[0]).map(dx=>[W*(k+.5)/3+dx,0,n===1?1.04:1.15,0])):[],footprints:[],furniture:[]})
    }
    let base,datum
    const inside=(x,z)=>x>.18&&x<W-.18&&z<D&&(z>=(hotel?0:4.1)||entries.some(([a,b])=>Math.abs(x-a)<1&&z>=b))
    art.mapAt=(u,v,y)=>{
      const [x,z]=local(u,v),level=y+datum-base
      if(!inside(x,z)||!Number.isFinite(level)||level<-.6||level>host.height)return
      const plan=plans[Math.min(plans.length-1,Math.round(level/rise))]
      const room=plan.rooms.find(r=>x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.d)
      return {building:id,id:plan.id,name:(hotel?'2520':'2516–2518')+' Durant Ave (inferred)',x,z,plans,
        room:room?.name||'Passage',planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
    }
    art.walkAt=(u,v)=>inside(...local(u,v))?base:undefined
    const h={...host,campusArt:art,reconstruction(b,k){
      host.reconstruction(b,k)
      base=b.base
      datum=k.ground(...world(...entries[0]))
      const o=k.offset,store=!k.visualOnly&&o&&k.parent&&(k.parent.userData.climb??=createStore())
      for(const [x,z,w,d,y,t,color] of parts){
        const [u,v]=world(x,z)
        k.box(u,base+y+t/2,v,w,t,d,yaw,color)
        if(store)store.add(solid(u+o.x,v+o.z,w/2,d/2,yaw,base+y+o.y,base+y+o.y+t,'smooth',{}))
      }
    }}
    for(const cell of cells)if(cell.houses.includes(host))cell.houses=cell.houses.map(item=>item===host?h:item)
  }
}

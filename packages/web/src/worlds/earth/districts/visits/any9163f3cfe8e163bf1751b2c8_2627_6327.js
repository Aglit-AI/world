// OSM contributors, ODbL: openstreetmap.org/way/1080852427 and /way/109193722.
// Uses and common wall confirmed. All interiors are estimates, not surveyed plans.
// Run the original guarded installer first even when 'any' sorts before 'w'.
import {apply as exterior} from './w1080852427_2627_6327.js'
import {box as contact,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  exterior(data,frame,key,i,j)
  for(const way of [1080852427,109193722]){
    const id='southside/channing/'+way,shop=way===1080852427
    const matches=new Set()
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.campusArt?.id===id)matches.add(h)
    if(matches.size!==1)continue
    const [host]=matches,source=host.campusArt,draw=host.reconstruction
    if(!draw||!source.blockedAt||source.mapAt||source.interior||source.tickEntry||
       host.hidden||host.plan||host.doors?.length||source.door)continue
    const art={...source},h={...host,campusArt:art}
    const name=shop?'Channing Way shop':'Beverly Cleary Hall'
    const pos=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
    const [X,Z]=shop?pos(-2373,-4251):pos(-3032,-7178)
    const [U,V]=shop?pos(-2324,-3819):pos(-2654,-4194)
    const width=Math.hypot(U-X,V-Z),c=(U-X)/width,s=(V-Z)/width,yaw=-Math.atan2(s,c)
    const world=(x,z)=>[X+x*c-z*s,Z+x*s+z*c]
    const local=(u,v)=>[(u-X)*c+(v-Z)*s,(v-Z)*c-(u-X)*s]
    const rim=host.rim[0].map(p=>local(...p))
    function inside(x,z){
      let hit=false
      for(let a=0,b=rim.length-1;a<rim.length;b=a++){
        const [l,t]=rim[a],[r,d]=rim[b]
        if((t>z)!==(d>z)&&x<l+(z-t)*(r-l)/(d-t))hit=!hit
      }
      return hit
    }
    const [x,z]=world(width/2,.55)
    art.door={id:id+'/front',x,z,length:1.85,normal:yaw+Math.PI,primary:true,thresholdDepth:1.1}
    art.entryId=art.door.id
    h.name ||= name
    const plans=[],parts=[],rise=3.45,count=shop?1:4
    const put=(x,y,z,w,H,d,color,kind='wall')=>parts.push([x,y,z,w,H,d,color,kind])
    for(let n=0;n<count;n++){
      const y=n*rise,rooms=[],doors=[],features=[],windows=[]
      const room=(name,kind,x,z,w,d)=>rooms.push({id:id+'/'+n+'/'+rooms.length,name,kind,x,z,w,d})
      const wall=(x,z,w,d)=>put(x,y,z,w,shop?4.3:3.31,d,'#e6dcc8')
      function portal(l,r,z){
        const mid=(l+r)/2,w=(r-l-1.4)/2
        wall(l+w/2,z,w,.12)
        wall(r-w/2,z,w,.12)
        doors.push([mid,z,1.4,0])
      }
      function bath(l,t){
        room('Bathroom','bathroom',l,t,3,3)
        wall(l,t+1.5,.12,3)
        wall(l+3,t+1.5,.12,3)
        wall(l+1.5,t+3,3,.12)
        portal(l,l+3,t)
        put(l+.75,y,t+2.4,.54,.46,.7,'#faf9ef','fixture')
        put(l+2.25,y,t+2.6,.76,.84,.51,'#b2cfc9','fixture')
      }
      if(!n)doors.push([width/2,0,1.85,0])
      if(shop){
        bath(.45,30)
        portal(.3,5.3,25)
        for(const t of [6,11,16,21])put(4.85,0,t,.55,1.28,3.4,'#946949','fixture')
        room('Sales floor','room',0,0,5.7,25)
        room('Stockroom','room',0,25,5.7,10.6)
        room('Rear passage','hall',0,35.6,11.3,6.3)
        windows.push([.45,0,.9,0],[width-.45,0,.9,0])
      }else{
        // Three stacked flights. Leave the same opening on each upper floor.
        const sx=6,start=12,end=18
        if(n){
          const slab=(a,b,t,u)=>put((a+b)/2,y-.14,(t+u)/2,b-a,.14,u-t,'#bc976e','floor')
          slab(.25,26.2,.32,start)
          slab(.25,5,start,end)
          slab(7,26.2,start,end)
          slab(.25,26.2,end,36)
          slab(.25,11.55,36,39.8)
          slab(-6.2,11.55,39.8,74.8)
          features.push({id:id+'/down/'+n,name:'Stairs down',kind:'stairs',x:sx,z:19,to:[String(n)]})
        }
        if(n<count-1){
          for(let k=0;k<20;k++){
            const H=(k+1)*rise/20,t=start+(k+.5)*.3
            put(sx,y,t,1.95,H,.3,'#977250','step')
            for(const a of [5.09,6.91])put(a,y+H,t,.09,.92,.3,'#634639','rail')
          }
          features.push({id:id+'/up/'+n,name:'Stairs up',kind:'stairs',x:sx,z:11,to:[String(n+2)]})
        }
        room('Stairs','stairs',5,12,2,6)
        bath(21,26)
        bath(-5,66)
        for(const [l,r,t] of [[.5,10.5,1],[16,26,1],[-5.8,1,43],[5,11.4,43]]){
          const left=l<1.1,edge=left?r:l
          for(let k=0;k<3;k++){
            const a=t+6*k
            if(t===1&&left&&k>0)continue
            room(n?'Dorm room':'Study room','room',l,a,r-l,6)
            wall((l+r)/2,a+6,r-l,.12)
            if(!k)wall((l+r)/2,a,r-l,.12)
            for(const d of [1.15,4.85])wall(edge,a+d,.12,2.3)
            doors.push([edge,a+3,1.4,Math.PI/2])
            // UC Berkeley Housing, Units 1–3 sample double_top-250px.jpg.
            // Mirror each pair across the aisle, keeping the entry clear.
            const fromWindow=d=>left?l+d:r-d
            for(const side of [-1,1]){
              const t=a+3+side*1.95
              if(n){
                put(fromWindow(1.65),y,t,2.1,.32,1.05,'#805639','fixture')
                put(fromWindow(1.65),y+.32,t,2.04,.19,1,'#577684','fixture')
                put(fromWindow(.91),y+.51,t,.44,.12,.78,'#f4ecdc','fixture')
                put(edge+(left?-.55:.55),y,t,.86,2.04,1.47,'#a37d5c','fixture')
              }
              put(fromWindow(1.8+side*.65),y,a+3,1.26,.76,.67,'#b98659','fixture')
              put(fromWindow(1.8+side*.65),y,a+3+side*.69,.46,.45,.46,'#44526c','fixture')
            }
          }
        }
        room('Central hall','hall',10.5,0,5.5,19)
        room(n?'Floor lounge':'Entry lounge','room',0,0,27,36.5)
        for(const t of [21,25]){
          put(16.2,y,t,3,.45,.95,'#416c70','fixture')
          put(16.2,y+.45,t+(t===21?-.4:.4),3,.48,.15,'#305158','fixture')
        }
        put(16.2,y,23,1.8,.38,.76,'#976846','fixture')
        room('Connecting hall','hall',0,36.5,12,3)
        room('South hall','hall',-7,39.5,19,36.2)
        for(let k=0;k<9;k++)if(n||k!==4)windows.push([(k+.5)*width/9,0,width/9*.55,0])
      }
      plans.push({building:id,id:String(n+1),floorLabel:String(n+1)+' (estimated)',revision:1,
        partial:true,estimated:true,trainingEligible:false,y,rooms,doors,features,windows,footprints:[],furniture:[]})
    }
    let base,datum
    art.blockedAt=(u,v)=>{
      if(source.blockedAt(u,v))return true
      const [a,b]=local(u,v)
      return parts.some(([x,y,z,w,H,d,,kind])=>y===0&&kind!=='step'&&Math.abs(a-x)<w/2+.04&&Math.abs(b-z)<d/2+.04)
    }
    art.interior=(b,k)=>{
      if(!k.offset||!k.store)return
      const o=k.offset
      for(const [a,y,t,w,H,d] of parts){
        const [u,v]=world(a,t),lo=b.base+o.y+y
        k.store.add(k.solid(u+o.x,v+o.z,w/2,d/2,yaw,lo,lo+H,'smooth',{}))
      }
    }
    h.reconstruction=(b,k)=>{
      base=b.base
      datum=k.ground(x,z)
      draw(b,k)
      b.doors?.push({...art.door,y:base})
      for(const [a,y,t,w,H,d,color] of parts){
        const [u,v]=world(a,t)
        k.box(u,base+y+H/2,v,w,H,d,yaw,color)
      }
      if(!k.visualOnly&&k.parent&&k.offset){
        const store=k.parent.userData.climb??=createStore()
        art.interior(b,{offset:k.offset,store,solid:contact})
      }
    }
    art.mapAt=(u,v,y)=>{
      const [x,z]=local(u,v),height=y+datum-base
      if(base==null||!inside(x,z)||height<-.7||height>(count-1)*rise+2.3)return
      const plan=plans[Math.min(count-1,Math.max(0,Math.round(height/rise)))]
      const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {building:id,id:plan.id,name,x,z,plans,room:room?.name||'Passage',planAngle:-yaw,
        outline:true,partial:true,trainingEligible:false,obstacles:parts.filter(p=>p[1]===plan.y&&p[7]==='wall').map(p=>p.slice(0,6))}
    }
    for(const cell of data.cells.values())if(cell.houses.includes(host))
      cell.houses=cell.houses.map(q=>q===host?h:q)
  }
}

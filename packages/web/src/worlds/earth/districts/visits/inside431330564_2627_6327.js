// OSM contributors. Frontages match w431330564. Interior partitions, uses,
// stairs and floor heights inferred from the authored shell, no measured plan.
import {box as contact,createStore} from '../../../../mechanics/climb/solids.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,a,b,c,d] of [[431330564,7634,4993,7804,6339],[431330593,1349,7266,1191,6136]]){
    const id='durant-channing-'+way,shop=way===431330564
    const matches=new Set()
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.campusArt?.id===id)matches.add(h)
    if(matches.size!==1)continue
    const [host]=matches,old=host.reconstruction,original=host.campusArt
    if(!old||!original.blockedAt||original.mapAt||original.interior||original.tickEntry||
       host.plan||host.doors?.length||host.hidden)continue
    const [X,Z]=frame.position(37.867+a/1e7,-122.259+b/1e7)
    const [U,V]=frame.position(37.867+c/1e7,-122.259+d/1e7)
    const L=Math.hypot(U-X,V-Z),C=(U-X)/L,S=(V-Z)/L,yaw=-Math.atan2(S,C)
    const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
    const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S]
    const rim=host.rim[0].map(p=>local(...p))
    const inside=(x,z)=>{
      let hit=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[c,d]=rim[j]
        if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
      }
      return hit
    }

    // Inscribe the two-floor core inside the rim. Stop at the first setback.
    let back=.6
    const depth=Math.max(...rim.map(p=>p[1]))
    outer: for(;back<depth;back+=.15){
      for(let x=.38;x<L-.25;x+=.16)if(!inside(x,back))break outer
    }
    back-=.32
    if(back<8.7)continue
    const art={...original},h={...host,campusArt:art}
    const name=shop?'Durant storefront':'Channing house'
    const bays=shop?[[.353,.626]]:[[.27,.4]]
    const entries=bays.map(([l,r],index)=>{
      const [x,z]=world(L*(l+r)/2,.95)
      return {x,z,length:L*(r-l),normal:yaw+Math.PI,thresholdDepth:1.1,
        id:id+'/street/'+index,primary:true,glazedEntry:true}
    })
    art.door=entries.find(d=>d.primary)
    art.entryId=art.door.id
    h.name ||= name

    const plans=[],solids=[],levels=[0,shop?4.25:3.18]
    const put=(x,y,z,w,H,d,color,kind='wall')=>solids.push([x,y,z,w,H,d,color,0,kind])
    const sx=L-1.42,start=1.65,end=7.05,cut=back-3.1
    // The exterior draws a floor but supplies no walkable contact surface.
    // Keep the sill clear and carry the walking surface through the rear rooms.
    put(L/2,-.12,(back+.12)/2,L-.36,.16,back-.12,shop?'#aa927c':'#b88f68','floor')
    for(const [n,y] of levels.entries()){
      const rooms=[],doors=[],features=[],windows=[]
      const room=(name,kind,x,z,w,d)=>rooms.push({id:id+'/'+n+'/'+rooms.length,name,kind,x,z,w,d})
      const H=n?2.91:levels[1]-.14
      const wood='#966847',wall='#eadfc8'
      if(n){
        function slab(a,b,c,d){put((a+b)/2,y-.14,(c+d)/2,b-a,.14,d-c,'#b79169','floor')}
        slab(.27,L-.27,.35,start)
        slab(.27,sx-.82,start,end)
        slab(sx+.82,L-.27,start,end)
        slab(.27,L-.27,end,back)
      }else{
        const count=Math.ceil(levels[1]/.18),run=(end-start)/count
        for(let k=0;k<count;k++)put(sx,0,start+(k+.5)*run,1.6,(k+1)*levels[1]/count,run,wood,'step')
        doors.push([L*(shop?.4895:.335),0,L*(shop?.273:.13),0])
      }
      features.push({id:id+'/stairs/'+n,name:n?'Stairs down':'Stairs up',kind:'stairs',x:sx,z:n?end+.65:start-.6,to:[String(2-n)]})
      room('Stairs','stairs',sx-.82,start,1.64,end-start)
      const divider=2.8,limit=sx-1.1
      for(const [l,r,t] of [[.35,divider,1.65],[divider,limit,(divider+limit)/2]]){
        for(const [a,b] of [[l,t-.66],[t+.66,r]])if(b>a)put((a+b)/2,y,cut,b-a,H,.12,wall)
        doors.push([t,cut,1.32,0])
        put(t,y+2.21,cut,1.32,H-2.21,.12,wall,'lintel')
      }
      for(const x of [divider,limit])put(x,y,cut+1.55,.12,H,3.1,wall)
      put(1.1,y,back-.6,.55,.44,.69,'#f5f4ed','fixture')
      put(1.1,y+.44,back-.84,.56,.43,.2,'#dedfd9','fixture')
      put(2.34,y,back-.52,.65,.83,.5,'#d0ded9','fixture')
      put(divider+1.12,y,back-.65,1.84,.8,.78,wood,'fixture')
      room('Bathroom','bathroom',.3,cut,divider-.3,3.1)
      room(shop?(n?'Office':'Stockroom'):(n?'Bedroom':'Kitchen'),'room',divider,cut,limit-divider,3.1)
      room('Landing','hall',limit,cut,L-limit,3.1)
      room(shop?(n?'Studio':'Shop'):(n?'Sitting room':'Living room'),'room',0,0,L,cut)
      plans.push({building:id,id:String(n+1),floorLabel:String(n+1),revision:1,partial:true,
        estimated:true,trainingEligible:false,y,rooms,doors,features,windows,footprints:[],furniture:[]})
    }
    let base,datum
    art.blockedAt=(u,v)=>{
      const [x,z]=local(u,v)
      return original.blockedAt(u,v)||solids.some(([a,y,b,w,H,d,,angle,type])=>
        !y&&type!=='step'&&Math.abs(x-a)<w/2+.04&&Math.abs(z-b)<d/2+.04)
    }
    art.interior=(b,k)=>{
      if(!k.offset||!k.store)return
      const o=k.offset
      for(const [x,y,z,w,H,d,,angle] of solids){
        const [u,v]=world(x,z),lo=b.base+o.y+y
        k.store.add(k.solid(u+o.x,v+o.z,w/2,d/2,yaw+angle,lo,lo+H,'smooth',{}))
      }
    }
    h.reconstruction=(b,k)=>{
      const y=b.base??k.ground(X,Z)
      base=y;datum=k.ground(art.door.x,art.door.z)

      old(b,k)
      for(const entry of entries)b.doors?.push({...entry,y})
      for(const [x,lo,z,w,H,d,color,angle] of solids){
        const [u,v]=world(x,z)
        k.box(u,y+lo+H/2,v,w,H,d,yaw+angle,color)
      }
      if(!k.visualOnly&&k.parent&&k.offset){
        const store=k.parent.userData.climb??=createStore()
        art.interior({base:y},{offset:k.offset,store,solid:contact})
      }
    }
    art.mapAt=(u,v,y)=>{
      if(base==null)return
      const [x,z]=local(u,v),height=y+datum-base
      if(!inside(x,z)||height<-.65||height>levels.at(-1)+2.2)return
      const n=levels.findLastIndex((a,i)=>!i||height>=(a+levels[i-1])/2)
      const plan=plans[n],room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(!room)return
      return {building:id,id:plan.id,name,x,z,plans,room:room.name,planAngle:-yaw,outline:true,
        partial:true,trainingEligible:false,obstacles:solids.filter(s=>s[1]===plan.y&&s[8]==='wall').map(s=>s.slice(0,6))}
    }
    for(const cell of data.cells.values())if(cell.houses.includes(host))
      cell.houses=cell.houses.map(item=>item===host?h:item)
  }
}
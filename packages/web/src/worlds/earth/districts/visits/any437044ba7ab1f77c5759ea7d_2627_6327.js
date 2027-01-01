// Addresses: https://www.openstreetmap.org/way/515314958 and /way/672832560.
// Two window rows and thresholds from the Durant shell. All interiors,
// room uses, stairs and floor elevations inferred. No surveyed unit plans.
import {apply as shells} from './w515314958_2627_6327.js'
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 shells(data,frame,key,i,j)
 const cells=[...data.cells.values()]
 for(const [way,address,lat,lon,W,D,yaw,rise] of [
  [515314958,'2214',37.8668797,-122.2651587,10.28,24.1,.171,4.25],
  [672832560,'2216–2218',37.8668977,-122.2650159,14.1,14.5,.159,3.35]
 ]){
  const id='durant/'+way
  const hosts=new Set(cells.flatMap(c=>c.houses).filter(h=>h.campusArt?.id===id))
  if(hosts.size!==1)continue
  const [host]=hosts,art={...host.campusArt}
  if(host.detailTier!==1||!host.reconstruction||host.plan||host.entry||host.doors?.length||
     art.mapAt||art.walkAt||art.door||art.interior||art.tickEntry)continue
  const [X,Z]=frame.position(lat,lon),c=Math.cos(yaw),s=Math.sin(yaw),m=W/2
  const world=(x,z)=>[X+c*x+s*z,Z+c*z-s*x]
  const local=(u,v)=>[(u-X)*c-(v-Z)*s,(u-X)*s+(v-Z)*c]
  const L=m-1.15,R=m+1.15,A=3,B=A+rise*1.65,S=L-1.55
  const parts=[],paint='#eee2ce',oak='#b58a60',rail='#654232'
  function add(x,z,w,d,y,t,color=paint){parts.push({x,z,w,d,y,t,color})}
  const plans=[0,1].map(n=>{
   const y=n*rise,p={building:id,id:String(n+1),floorLabel:String(n+1),estimated:true,
    partial:true,trainingEligible:false,revision:1,y,rooms:[],doors:[],windows:[],
    footprints:[],features:[],furniture:[]}
   // Mirror symmetric shell openings and furniture in each floor map.
   // Indoor map doors are centred vectors. Side and rear glazing uses endpoints.
   p.glazingLines=[]
   for(const x of [0,W])for(let z=2;z<D-1;z+=3.5)
    p.glazingLines.push([x,z-.635,x,z+.635])
   for(const x of [1.7,W-1.7])p.glazingLines.push([x-.85,D,x+.85,D])
   if(n)for(const x of [m-1,m+1])p.glazingLines.push([x-.625,0,x+.625,0])
   const east=way===672832560,bay=east?4.38:3.63
   for(const sign of [-1,1])for(const u of [-1,0,1])
    p.windows.push({x:m+sign*(east?4.75:3.03)+u*bay*.285,width:bay*.26})
   const start=parts.length
   const room=(name,x,z,w,d)=>p.rooms.push({name,x,z,w,d,id:id+'/'+n+'/'+p.rooms.length,kind:'room'})
   const deck=(x,z,w,d)=>add(x+w/2,z+d/2,w,d,y-.14,.14,oak)
   if(!n)deck(.1,0,W-.2,D)
   else{
    deck(.1,0,W-.2,A);deck(.1,B,W-.2,D-B)
    deck(.1,A,S-.1,B-A);deck(L,A,W-L-.1,B-A)
   }
   const height=n?(W>12?2.95:3.25):rise-.14
   function partition(x,a,b){
    const mid=(a+b)/2
    for(const [lo,hi] of [[a,mid-.65],[mid+.65,b]])add(x,(lo+hi)/2,.12,hi-lo,y,height)
    p.doors.push([x,mid,0,1.3])
   }
   const cuts=[2,D*.42,D*.42+2.7,D-2]
   for(let k=0;k<3;k++){
    const a=cuts[k],b=cuts[k+1]
    partition(R,a,b)
    room(['Living room','Bathroom','Bedroom'][k],R,a,W-R,b-a)
    add((W+R)/2,a,W-R,.12,y,height)
   }
   add((W+R)/2,D-2,W-R,.12,y,height)
   add(W-.55,cuts[1]+.65,.8,.85,y,.84,'#faf6ed')
   add(W-.55,cuts[1]+.65,.52,.45,y+.84,.02,'#abc7cd')
   add(W-1.2,D-3.6,1.7,2.1,y,.48,'#779398')
   add(W-1.2,D-2.82,1.35,.42,y+.48,.14,'#faf6ed')
   add(W-.68,3.9,1,2.45,y,.78,'#47686c')
   const kitchen=B+1.3
   partition(L,kitchen,D-2)
   for(const z of [kitchen,D-2])add(L/2,z,L,.12,y,height)
   room('Kitchen',0,kitchen,L,D-2-kitchen)
   add(.51,(kitchen+D-2)/2,.76,D-2-kitchen-.2,y,.91,rail)
   add(.51,(kitchen+D-2)/2,.8,D-2-kitchen-.2,y+.91,.06,'#e2d7bf')
   room('Stairs',S,A,L-S,B-A)
   room('Hall',L,0,R-L,D)
   p.features.push({id:id+'/stairs/'+n,name:'Stairs',kind:'stairs',x:(S+L)/2,z:n?B+.5:A-.5,to:[n?'1':'2']})
   for(const q of parts.slice(start)){
    if(q.y!==y)continue
    const {x,z,w,d,t}=q
    if(t!==height){p.furniture.push([x,z,w,d]);continue}
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2
    p.footprints.push({kind:'partition',points:[[l,a],[r,a],[r,b],[l,b]]})
   }
   // 2214 Durant apartment 1 listing photos show dark casing, white
   // panel rails and warm hardwood. Panel spacing and locations inferred.
   if(way===515314958){
    const span=W-R-.22,center=R+span/2+.06
    add(center,2.085,span,.035,y,.99,'#938e88')
    for(const h of [.06,.98])add(center,2.11,span,.055,y+h,.085,'#f4ead8')
    for(let k=0;k<=5;k++)add(R+.06+k*span/5,2.11,.055,.055,y+.1,.86,'#f4ead8')
    for(let z=2;z<D-1;z+=3.5){
     const mid=(n?8.8-1.72:2.39)-1.075
     for(const edge of [-1,1])add(W-.19,z+edge*.69,.065,.085,mid-.99,1.98,'#844527')
     for(const edge of [-1,1])add(W-.19,z,.07,1.46,mid+edge*.95,.085,'#844527')
    }
   }
   p.revision=2
   return p
  })
  const steps=Math.ceil(rise/.175)
  for(let k=0;k<steps;k++){
   const d=(B-A)/steps,z=A+(k+.5)*d,y=rise*(k+1)/steps
   add((S+L)/2,z,L-S,d+.003,0,y,oak)
   for(const x of [S,L])add(x,z,.07,d,y,.93,rail)
  }
  for(const x of [S,L])add(x,(A+B)/2,.09,B-A,rise,.98,rail)
  add((S+L)/2,A,L-S,.09,rise,.98,rail)
  const [ex,ez]=world(m,1.75)
  art.entryId=id+'/front'
  art.door={id:art.entryId,x:ex,z:ez,length:2.3,normal:yaw+Math.PI,primary:true,thresholdDepth:.7}
  plans[0].doors.push([m,1.75,2.3,0])
  plans[0].features.push({id:art.entryId,name:'Durant Avenue',kind:'exit',x:m,z:1.75,publicEntry:true,outdoors:true})
  let base,datum
  const inside=(x,z)=>x>.15&&x<W-.15&&z>.15&&z<D-.15
  const approach=(x,z)=>Math.abs(x-m)<1.12&&z>=-3.57&&z<=1.85
  art.blockedAt=(u,v)=>{
   const [x,z]=local(u,v)
   if(approach(x,z))return false
   if(!inside(x,z))return host.campusArt.blockedAt(u,v)
   if(z>D-1.88&&Math.abs(x-m)<1.44)return true
   return parts.some(p=>p.y===0&&p.color!==oak&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
  }
  art.walkAt=(u,v)=>{
   if(base==null)return
   const [x,z]=local(u,v)
   if(approach(x,z))return z<0?base-1.075+.085+.156*Math.min(6,Math.floor((z+3.57)/.49)):base
   if(!inside(x,z))return
   if(x>S&&x<L&&z>=A&&z<=B)return base+rise*(z-A)/(B-A)
   return base
  }
  art.mapAt=(u,v,y)=>{
   const [x,z]=local(u,v)
   if(base==null||!inside(x,z))return
   const p=plans[y+datum-base>rise*.62?1:0]
   const room=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
   return {building:id,id:p.id,name:address+' Durant Ave (estimated)',x,z,plans,
    room:room?.name||'Landing',planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
  }
  const h={...host,campusArt:art,detailTier:0}
  h.reconstruction=(b,k)=>{
   base=(b.base??k.ground(X,Z))+1.075;datum=k.ground(ex,ez)
   host.reconstruction(b,{...k,box:(u,y,v,w,t,d,...rest)=>{
    const [x,z]=local(u,v)
    // Clear only the front door slab and its two panes.
    if(Math.abs(x-m)<.8&&Math.abs(z-1.7)<.09&&(w===2.7||w===.68))return
    k.box(u,y,v,w,t,d,...rest)
   }})
   const o=k.offset,store=!k.visualOnly&&o&&k.parent&&(k.parent.userData.climb??=createStore())
   for(const p of parts){
    const [u,v]=world(p.x,p.z),y=base+p.y
    k.box(u,y+p.t/2,v,p.w,p.t,p.d,yaw,p.color)
    if(store)store.add(solid(u+o.x,v+o.z,p.w/2,p.d/2,yaw,y+o.y,y+o.y+p.t,'smooth',{}))
   }
  }
  for(const cell of cells)if(cell.houses.includes(host))cell.houses=cell.houses.map(q=>q===host?h:q)
 }
}

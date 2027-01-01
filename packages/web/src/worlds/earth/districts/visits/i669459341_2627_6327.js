// EFTO-4444. Local axes reproduce the two authored Haste shells.
// July 2025 street imagery supports garage and balcony levels only.
// Residential use, internal partitions, facilities, circulation and heights inferred.
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,a,b,c,d,e,f] of [[669459341,4856,-19012,5162,-16501,1944,-18444],[669459342,5207,-16046,5317,-15088,3917,-15808]]){
  const id='haste-'+way, hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.campusArt?.id===id)hosts.add(h)
  if(hosts.size!==1)continue
  const [host]=hosts,src=host.campusArt,draw=host.reconstruction,large=way===669459341
  if(!draw||!src.blockedAt||src.mapAt||src.interior||src.door||src.tickEntry||host.hidden||host.plan||host.doors?.length||host.height!==(large?11.9:6.7))continue
  const pin=(a,b)=>frame.position(37.865+a/1e7,-122.26+b/1e7)
  const [X,Z]=pin(a,b),[A,B]=pin(c,d),[C,D]=pin(e,f)
  const W=Math.hypot(A-X,B-Z),L=Math.hypot(C-X,D-Z),m=W/2
  const u=(A-X)/W,v=(B-Z)/W,yaw=-Math.atan2(v,u)
  const at=(x,z)=>[X+u*x-v*z,Z+v*x+u*z],local=(x,z)=>[u*(x-X)+v*(z-Z),u*(z-Z)-v*(x-X)]
  const art={...src},h={...host,campusArt:art},door=large?m:.36*W,front=large?1.35:1.4
  const [ex,ez]=at(door,front),[rx,rz]=at(m,L)
  art.entryId=id+'/front'
  art.door={x:ex,z:ez,id:art.entryId,length:large?5.4:1.68,normal:yaw+Math.PI,primary:true,thresholdDepth:1}
  const levels=large?[0,2.56,5.6,8.64]:[0,3.38],runs=large?[3,13.6,23]:[4]
  const sx=large?3:W-1.55,plans=[],parts=[],cream='#eee4cd',wood='#ab754c',green='#396667'
  for(const [n,y] of levels.entries()){
   const rooms=[],doors=[],windows=[],features=[],H=(levels[n+1]??host.height)-y-.17
   const piece=(x,z,w,d,t,col,lo=0,type='wall')=>parts.push([x,y+lo,z,w,t,d,col,type])
   const room=(name,kind,x,z,w,d)=>rooms.push({id:id+'/'+n+'/'+rooms.length,name,kind,x,z,w,d})
   const slab=(a,b,l,r)=>piece((a+b)/2,(l+r)/2,b-a,r-l,.14,'#ba9774',-.14,'floor')
   if(n){
    const cut=runs[n-1]
    for(const [a,b,l,r] of large?[[.15,W-.15,1.5,12],[.15,5.88,12,21],[W-5.88,W-.15,12,21],[.15,W-.15,21,L-.15]]:[[.15,W-.15,1.5,L-.15]]){
     if(sx<a||sx>b||cut<l||cut>=r)slab(a,b,l,r)
     else{
      slab(a,b,l,cut);slab(a,b,cut+5.7,r)
      slab(a,sx-.92,cut,cut+5.7);slab(sx+.92,b,cut,cut+5.7)
      for(const x of [sx-.96,sx+.96])piece(x,cut+2.85,.08,5.7,.94,green)
     }
    }
   }else{
    doors.push([door,front,art.door.length,0],[m,L,1.72,0])
    if(large)for(const z of [12,21])doors.push([m,z,1.8,0])
   }
   if(n||!large){
    for(const x of [0,W])for(let t=0;t<(large?9:4);t++)windows.push([x,L*(t+.5)/(large?9:4),1.45,Math.PI/2])
    for(let t=0;t<(large?6:3);t++)windows.push([W*(t+.5)/(large?6:3),L,1.8,0])
    for(const x of large?[W*.25-1.7,W*.25+1.7,W*.75-1.7,W*.75+1.7]:n?[1.7,4.3,6.8]:[5.6,7.15])windows.push([x,1.3,large?2.59:1.45,0])
   }
   for(const k of [n-1,n])if(k>=0&&k<runs.length){
    const z=runs[k],up=k===n
    if(up)for(let t=0;t<19;t++)piece(sx,z+.15+t*.3,1.82,.3,(levels[n+1]-y)*(t+1)/19,wood,0,'step')
    room(up?'Stairs up':'Stairs down','stairs',sx-.92,z,1.84,5.7)
    features.push({kind:'stairs',name:up?'Up':'Down',id:id+'/'+n+'/flight'+k,x:sx,z:z+(up?-.5:6.2),to:[String(up?n+2:n)]})
   }
   // Each room opens onto the unpartitioned through route.
   function bay(x,end,a,b,name,kind,first){
    const z=(a+b)/2,dir=Math.sign(end-x),w=Math.abs(end-x),back=end-dir*.68
    for(const [l,r] of [[a,z-.78],[z+.78,b]])piece(x,(l+r)/2,.12,r-l,H,cream)
    if(!first)piece((x+end)/2,a,w,.12,H,cream)
    doors.push([x,z,1.56,Math.PI/2])
    room(name,kind,Math.min(x,end),a,w,b-a)
    if(kind==='bathroom'){
     piece(back,z-.75,.65,.66,.46,'#faf7ea')
     piece(back,z+.72,.74,.83,.83,green)
     piece(back,z+.72,.78,.86,.09,cream,.83,'fixture')
    }else if(name==='Bedroom'){
     piece(end-dir*1.23,z,1.85,2.25,.5,green)
     piece(end-dir*1.23,z-.76,1.55,.45,.13,cream,.5,'fixture')
    }else{
     piece(back,z,.79,2.3,.8,wood)
     piece(back,z,.86,2.35,.08,cream,.8,'fixture')
    }
   }
   if(large){
    for(const [a,b] of [[1.5,12],[21,L-.16]]){
     bay(W-7,W-.18,a,a+4,n?'Kitchen':'Laundry','room',true)
     bay(W-7,W-.18,a+4,b-3.3,n?'Bedroom':'Storage','room')
     bay(W-7,W-.18,b-3.3,b,'Bathroom','bathroom')
     piece(W-3.6,a===21?a:b,6.8,.13,H,cream)
     room(n?'Living hall':'Garage hall','hall',.15,a,W-7.15,b-a)
    }
    room('West passage','hall',0,12,6,9);room('East passage','hall',W-6,12,6,9)
    if(!n)room('Open court','hall',6,12,W-12,9)
   }else{
    bay(2.1,.15,1.55,5.4,'Kitchen','room',true)
    bay(2.1,.15,5.4,9.8,n?'Study':'Laundry','room')
    bay(2.1,.15,9.8,L-.15,'Bathroom','bathroom')
    room(n?'Sleeping loft':'Living hall','hall',2.1,1.5,W-2.1,L-1.5)
   }
   plans.push({building:id,id:String(n+1),floorLabel:String(n+1),revision:1,partial:true,estimated:true,trainingEligible:false,y,rooms,doors,windows,features,footprints:[],furniture:[]})
  }
  let base,datum
  art.blockedAt=(x,z)=>{
   if(src.blockedAt(x,z))return true
   const [a,b]=local(x,z)
   return parts.some(([x,y,z,w,,d,,type])=>!y&&type==='wall'&&Math.abs(x-a)<w/2+.035&&Math.abs(z-b)<d/2+.035)
  }
  art.interior=(b,k)=>{
   if(!k.store||!k.offset)return
   for(const [x,y,z,w,t,d] of parts){
    const [a,c]=at(x,z),lo=b.base+k.offset.y+y
    k.store.add(k.solid(a+k.offset.x,c+k.offset.z,w/2,d/2,yaw,lo,lo+t,'smooth',{}))
   }
  }
  h.reconstruction=(b,k)=>{
   draw(b,k)
   base=b.base??k.ground(X,Z);datum=k.ground(ex,ez)
   b.doors?.push({...art.door,y:base},{id:id+'/rear',x:rx,y:base,z:rz,length:1.72,normal:yaw})
   for(const [x,y,z,w,t,d,col] of parts){
    const [a,c]=at(x,z)
    k.box(a,base+y+t/2,c,w,t,d,yaw,col)
   }
   if(!k.visualOnly&&k.parent&&k.offset)art.interior({base},{offset:k.offset,store:k.parent.userData.climb??=createStore(),solid})
  }
  art.mapAt=(a,b,elevation)=>{
   const [x,z]=local(a,b),dy=elevation+datum-base
   if(base==null||x<0||x>W||z<front||z>L||dy<-.7||dy>host.height)return
   const p=plans[levels.findLastIndex((y,k)=>!k||dy>=(y+levels[k-1])/2)]
   if(large&&p.y&&x>6&&x<W-6&&z>12&&z<21)return
   const room=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
   return {building:id,id:p.id,name:(large?'2330':'2332')+' Haste · inferred',x,z,plans,room:room?.name??'Hall',planAngle:-yaw,outline:true,partial:true,trainingEligible:false,
    obstacles:parts.filter(q=>q[1]===p.y&&q[7]==='wall').map(q=>q.slice(0,6))}
  }
  for(const cell of data.cells.values())if(cell.houses.includes(host))cell.houses=cell.houses.map(q=>q===host?h:q)
 }
}

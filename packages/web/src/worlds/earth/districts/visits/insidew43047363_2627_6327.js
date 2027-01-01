// EFTO-4406. Only Haste 431330566. The other two ways have a separate claim.
// OSM rim and existing shell apertures. Esri World Imagery 37.8662,-122.25938.
// Residential use, partitions, facilities, stair runs and floor datums inferred.
import {box as contact,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const id='southside/telegraph/431330566', hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.campusArt?.id===id)hosts.add(h)
  if(hosts.size!==1)return
  const [host]=hosts,src=host.campusArt,draw=host.reconstruction
  if(!draw||!src.blockedAt||src.mapAt||src.interior||src.door||src.tickEntry||
    host.plan||host.doors?.length||host.hidden||host.height!==8.65)return
  const rim=host.rim[0]
  const pin=(a,b)=>{
    const [u,v]=frame.position(37.867+a/1e7,-122.259+b/1e7)
    return rim.find(([x,z])=>Math.hypot(x-u,z-v)<.85)
  }
  const A=pin(-9355,-2813),B=pin(-9533,-4039),C=pin(-6711,-4698)
  if(!A||!B||!C)return
  const [X,Z]=A,W=Math.hypot(B[0]-X,B[1]-Z),D=Math.hypot(C[0]-B[0],C[1]-B[1])
  if(W<9||W>12.5||D<28||D>35)return
  const c=(B[0]-X)/W,s=(B[1]-Z)/W,yaw=-Math.atan2(s,c)
  const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const local=(u,v)=>[(u-X)*c+(v-Z)*s,(v-Z)*c-(u-X)*s]
  const art={...src},h={...host,campusArt:art},[ex,ez]=at(3,.52)
  art.entryId=id+'/haste'
  art.door={x:ex,z:ez,length:1.72,normal:yaw+Math.PI,primary:true,id:art.entryId,thresholdDepth:1}
  const plans=[],parts=[],sx=W-1.42,levels=[0,2.72,5.61]
  const oak='#966544',ivory='#eee3d0',teal='#486b6c'
  for(const [n,y] of levels.entries()){
    const rooms=[],doors=[],features=[],windows=[],H=(levels[n+1]??8.5)-y-.14
    const part=(x,z,w,d,h,color,lo=0,type='wall')=>parts.push([x,y+lo,z,w,h,d,color,type])
    const room=(name,kind,x,z,w,d)=>rooms.push({id:id+'/'+n+'/'+rooms.length,name,kind,x,z,w,d})
    const cut=D-4,split=3.05
    if(!n)doors.push([3,0,1.72,0])
    if(n){
      const a=4+(n-1)*8
      const slab=(l,r,t,b)=>part((l+r)/2,(t+b)/2,r-l,b-t,.14,'#bf9974',-.14,'floor')
      slab(.14,W-.14,.16,a)
      slab(.14,sx-.9,a,a+5.4)
      slab(sx+.9,W-.14,a,a+5.4)
      slab(.14,W-.14,a+5.4,D-.16)
      for(const x of [sx-.94,sx+.94])part(x,a+2.7,.08,5.4,.9,teal)
      for(const x of [0,W])for(let k=0;k<8;k++)windows.push([x,2+k*(D-4)/7,1.46,Math.PI/2])
      for(let k=0;k<4;k++)windows.push([(k+.5)*W/4,D,1.58,0])
      for(const x of [1.42,W-1.43])windows.push([x,0,1.94,0])
    }
    for(const k of [n-1,n])if(k>=0&&k<2){
      const a=4+k*8,up=k===n
      if(up)for(let t=0;t<18;t++)part(sx,a+.15+.3*t,1.78,.3,(levels[n+1]-y)*(t+1)/18,oak,0,'step')
      room(up?'Stairs up':'Stairs down','stairs',sx-.9,a,1.8,5.4)
      features.push({id:id+'/stair/'+n+'/'+k,name:up?'Up':'Down',kind:'stairs',x:sx,z:a+(up?-.55:5.95),to:[String(up?n+2:n)]})
    }
    // Each bay opens onto the same uninterrupted hall.
    const side=W*.46
    for(const [a,b,label] of [[.16,8,n?'Living room':'Common room'],[8,16,n?'Bedroom':'Laundry'],[16,cut,'Kitchen']]){
      const mid=(a+b)/2
      if(a>1)part(side/2,a,side,.12,H,ivory)
      for(const z of [mid-(b-a)/4-.36,mid+(b-a)/4+.36])part(side,z,.12,(b-a)/2-.72,H,ivory)
      doors.push([side,mid,1.44,Math.PI/2])
      room(label,'room',.16,a,side-.16,b-a)
      if(a===8&&n){
        part(1.44,10,1.75,2.2,.46,teal)
        part(1.44,9.25,1.42,.42,.13,ivory,.46,'fixture')
      }else{
        part(.69,mid,.78,3,.76,a===.16?teal:oak)
        part(.69,mid,.86,3.08,.07,ivory,.76,'fixture')
      }
    }
    for(const [l,r,door] of [[.14,split,1.55],[split,W-.14,W*.64]]){
      for(const [a,b] of [[l,door-.72],[door+.72,r]])part((a+b)/2,cut,b-a,.12,H,ivory)
      doors.push([door,cut,1.44,0])
    }
    part(split,D-2,.12,4,H,ivory)
    part(.84,D-.86,.56,.75,.46,'#faf8eb')
    part(.84,D-.58,.6,.23,.4,'#e4e5dc',.46,'fixture')
    part(2.32,D-.61,.79,.55,.82,teal)
    part(2.32,D-.61,.82,.58,.1,ivory,.82,'fixture')
    part(W-1.15,D-.75,1.68,.7,.8,oak)
    room('Bathroom','bathroom',0,cut,split,4)
    room(n?'Study':'Storage','room',split,cut,W-split,4)
    room(n?'Landing':'Entry hall','hall',side,0,W-side,cut)
    room('Threshold','hall',0,0,side,.16)
    plans.push({building:id,id:String(n+1),floorLabel:String(n+1),revision:1,partial:true,
      estimated:true,trainingEligible:false,y,rooms,doors,windows,features,footprints:[],furniture:[]})
  }
  let base,datum
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    return src.blockedAt(u,v)||parts.some(([a,y,b,w,,d,,type])=>y===0&&type!=='step'&&Math.abs(x-a)<w/2+.04&&Math.abs(z-b)<d/2+.04)
  }
  art.interior=(b,k)=>{
    if(!k.offset||!k.store)return
    for(const [x,y,z,w,H,d] of parts){
      const [u,v]=at(x,z),lo=b.base+k.offset.y+y
      k.store.add(k.solid(u+k.offset.x,v+k.offset.z,w/2,d/2,yaw,lo,lo+H,'smooth',{}))
    }
  }
  h.reconstruction=(b,k)=>{
    draw(b,k)
    base=b.base??k.ground(X,Z)
    datum=k.ground(ex,ez)
    b.doors?.push({...art.door,y:base})
    for(const [x,y,z,w,H,d,color] of parts){
      const [u,v]=at(x,z)
      k.box(u,base+y+H/2,v,w,H,d,yaw,color)
    }
    if(!k.visualOnly&&k.parent&&k.offset)
      art.interior({base},{offset:k.offset,store:k.parent.userData.climb??=createStore(),solid:contact})
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),height=y+datum-base
    if(base==null||x<0||x>W||z<0||z>D||height<-.6||height>8.65)return
    const plan=plans[height>=4.165?2:height>=1.36?1:0]
    const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
    return {building:id,id:plan.id,name:'Haste Street · estimated',x,z,plans,room:room?.name??'Hall',
      planAngle:-yaw,outline:true,partial:true,trainingEligible:false,
      obstacles:parts.filter(p=>p[1]===plan.y&&p[7]==='wall').map(p=>p.slice(0,6))}
  }
  for(const cell of data.cells.values())if(cell.houses.includes(host))
    cell.houses=cell.houses.map(v=>v===host?h:v)
}

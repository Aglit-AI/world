// 2222 Durant and rear dwelling. Both layouts are fictional estimates based on
// the two window rows and entrance axes of the authored shells. No unit survey.
import {apply as exterior} from './w311794185_2627_6327.js'
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 exterior(data,frame,key,i,j)
 const cells=[...data.cells.values()], yaw=.155,c=Math.cos(yaw),s=Math.sin(yaw)
 const [X,Z]=frame.position(37.8668,-122.2648)
 for(const rear of [false,true]){
  const id='durant/'+(rear?311794186:311794185)
  const hosts=new Set(cells.flatMap(q=>q.houses).filter(h=>h.campusArt?.id===id))
  if(hosts.size!==1)continue
  const [h]=hosts,a={...h.campusArt}
  if(h.detailTier!==1||!h.reconstruction||h.entry||h.plan||h.doors?.length||
     a.mapAt||a.walkAt||a.door||a.interior||a.tickEntry)continue
  const left=rear?-17.6:2.45,top=rear?11:-9,W=rear?14:10.8,D=rear?6.7:12.8
  const entrance=(rear?-7:7.55)-left,rise=rear?2.95:3.7
  const world=(x,z)=>[X+c*(left+x)+s*(top+z),Z+c*(top+z)-s*(left+x)]
  const local=([u,v])=>[(u-X)*c-(v-Z)*s-left,(u-X)*s+(v-Z)*c-top]
  const ring=h.rim[0].map(local)
  const edges=ring.map(([x,z],n)=>{
   const [u,v]=ring[(n+1)%ring.length]
   return {x,z,u,v}
  })
  const threshold=Math.min(...edges.filter(e=>(e.x>entrance)!==(e.u>entrance))
   .map(e=>e.z+(e.v-e.z)*(entrance-e.x)/(e.u-e.x)))
  if(!Number.isFinite(threshold))continue
  const inside=(x,z)=>edges.filter(e=>(e.z>z)!==(e.v>z)&&x<e.x+(e.u-e.x)*(z-e.z)/(e.v-e.z)).length%2
  const parts=[],oak='#b48b62',white='#eee6d7',rail='#594739'
  function add(x,z,w,d,y,t,color=white){parts.push({x,z,w,d,y,t,color})}
  const L=1.45,R=L+rise*1.6,F=rear?3.35:5.6,B=F+1.4
  const split=rear?7:4.3,plans=[]
  for(let n=0;n<2;n++){
   const y=n*rise,p={building:id,id:String(n+1),floorLabel:String(n+1),y,estimated:true,
    partial:true,trainingEligible:false,revision:2,glazingLines:[],rooms:[],features:[],doors:[],windows:[],furniture:[],footprints:[]}
   plans.push(p)
   function room(name,x,z,w,d){p.rooms.push({id:id+'/'+n+'/'+name,name,kind:name==='Stairs'?'stairs':name==='Hall'||name==='Landing'?'hall':'room',x,z,w,d})}
   room('Stairs',L,F,R-L,B-F)
   room('Bathroom',0,0,2.55,F-1.5)
   room(n?'Study':'Kitchen',2.55,0,split-2.55,F-1.5)
   room(n?'Bedroom':'Living room',split,0,W-split,F-1.5)
   room('Hall',0,F-1.5,W,1.5)
   room('Landing',R,F,W-R,B-F)
   room(n?'Bedroom 2':'Dining room',0,B,W,D-B)
   const t=rise-.13,z=F-1.5
   add(2.55,z/2,.12,z,y,t)
   add(split,z/2,.12,z,y,t)
   for(const [l,r,m] of [[0,2.55,1.25],[2.55,split,(2.55+split)/2],[split,W,entrance>split+.7?entrance:split+1.4]]){
    add((l+m-.6)/2,z,m-.6-l,.12,y,t)
    add((r+m+.6)/2,z,r-m-.6,.12,y,t)
    p.doors.push([m,z,1.2,0])
   }
   add(.52,.49,.78,.68,y,.8,'#eeeae5')
   add(.52,.49,.55,.43,y+.8,.025,'#9bbec2')
   add(3.1,.53,.74,.82,y,.86,rail)
   add(3.1,.53,.79,.84,y+.86,.05,'#d8c7ac')
   add(W-1.1,.98,1.6,1.55,y,.43,'#638484')
   add(W-1.1,.45,1.4,.36,y+.43,.12,white)
   p.features.push({id:id+'/stairs/'+n,name:'Stairs',kind:'stairs',x:n?R+.55:L-.55,z:F+.7,to:[n?'1':'2']})
   // Project the same walls and fixtures used by the collision model.
   for(const q of parts)if(q.y===y){
    const {x,z,w,d}=q
    if(q.color===white){
     const l=x-w/2,r=x+w/2,f=z-d/2,b=z+d/2
     p.footprints.push({kind:'partition',points:[[l,f],[r,f],[r,b],[l,b]]})
    }else p.furniture.push([x,z,w,d])
   }
   if(!n)add(W/2,D/2,W,D,-.12,.12,oak)
   if(n)for(const [x,q,w,d] of [[W/2,F/2,W,F],[W/2,(D+B)/2,W,D-B],[L/2,F+.7,L,1.4],[(W+R)/2,F+.7,W-R,1.4]])add(x,q,w,d,y-.13,.13,oak)
  }
  const count=Math.ceil(rise/.17),dx=(R-L)/count
  for(let k=0;k<count;k++){
   const x=L+(k+.5)*dx,y=rise*(k+1)/count
   add(x,F+.7,dx+.001,1.4,0,y,oak)
   for(const z of [F,B])add(x,z,dx,.07,y,.92,rail)
  }
  for(const z of [F,B])add((L+R)/2,z,R-L,.09,rise,.95,rail)
  add(L,F+.7,.09,1.4,rise,.95,rail)
  const [ex,ez]=world(entrance,threshold)
  a.entryId=id+'/front'
  a.door={id:a.entryId,x:ex,z:ez,length:1.56,normal:yaw+Math.PI,primary:true,thresholdDepth:.65}
  plans[0].doors.push([entrance,threshold,1.56,0])
  plans[0].features.push({id:a.entryId,kind:'exit',name:rear?'Yard':'Durant Avenue',x:entrance,z:threshold,publicEntry:true,outdoors:true})
  let base,datum
  a.blockedAt=(u,v)=>{
   if(h.campusArt.blockedAt(u,v))return true
   const [x,z]=local([u,v])
   return parts.some(q=>q.y===0&&q.color!==oak&&Math.abs(q.x-x)<q.w/2&&Math.abs(q.z-z)<q.d/2)
  }
  a.walkAt=(u,v)=>{
   const [x,z]=local([u,v])
   if(base==null||!inside(x,z))return
   return base+(x>L&&x<R&&z>F&&z<B?rise*(x-L)/(R-L):0)
  }
  a.mapAt=(u,v,y)=>{
   const [x,z]=local([u,v])
   if(base==null||!inside(x,z))return
   const p=plans[y+datum-base>rise*.55?1:0]
   return {building:id,id:p.id,name:(rear?'Rear dwelling':'2222 Durant')+' (estimated)',x,z,plans,
    room:p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)?.name||'Hall',
    planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
  }
  const next={...h,campusArt:a,detailTier:0}
  next.reconstruction=(b,k)=>{
   base=b.base??k.ground(X,Z)
   datum=k.ground(ex,ez)
   // Trace the original painted glass, including side walls and bay angles.
   for(const p of plans)p.glazingLines.length=0
   h.reconstruction(b,{...k,box(...args){
    const [u,y,v,w,t,d,angle,color]=args
    if(color==='#455462'&&y<base+2*rise){
     const [x,z]=local([u,v]),a=yaw-angle,dx=w*Math.cos(a)/2,dz=w*Math.sin(a)/2
     plans[y>=base+rise?1:0].glazingLines.push([x-dx,z-dz,x+dx,z+dz])
    }
    k.box(...args)
   }})
   const o=k.offset,store=!k.visualOnly&&o&&k.parent&&(k.parent.userData.climb??=createStore())
   for(const q of parts){
    const [u,v]=world(q.x,q.z),y=base+q.y
    k.box(u,y+q.t/2,v,q.w,q.t,q.d,yaw,q.color)
    if(store)store.add(solid(u+o.x,v+o.z,q.w/2,q.d/2,yaw,y+o.y,y+o.y+q.t,'smooth',{}))
   }
  }
  for(const cell of cells)if(cell.houses.includes(h))cell.houses=cell.houses.map(q=>q===h?next:q)
 }
}

// Shattuck Square. Existing square-* shells provide the surveyed rim and modeled doors.
// No verified plan. Both floors, rooms, furniture and stairs inferred.
// Stair and map conventions adapted from shattuck43178115t0.
const ways=[34616246,31780791]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const houses=new Set()
 for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
 ways.forEach((way,k)=>{
  const matches=[...houses].filter(h=>h.campusArt?.id==='square-'+way)
  if(matches.length!==1)return
  const [h]=matches,a=h.campusArt
  if(!h.reconstruction||a.mapAt||a.walkAt||a.tickEntry||h.mountedFloor||h.detailTier!==1)return
  const rim=h.rim[0],primary=h.doors?.find(d=>d.primary)
  if(!primary||rim.length!==4)return
  const [first,last]=[...rim].sort((a,b)=>a[0]-b[0]).slice(0,2).sort((a,b)=>a[1]-b[1])
  const [x,z]=first,w=Math.hypot(last[0]-x,last[1]-z)
  const yaw=Math.atan2(z-last[1],last[0]-x),c=Math.cos(yaw),s=Math.sin(yaw)
  const at=(u,d)=>[x+c*u-s*d,z-s*u-c*d]
  const local=(X,Z)=>[(X-x)*c-(Z-z)*s,-(X-x)*s-(Z-z)*c]
  const rear=rim.filter(p=>p!==first&&p!==last).map(p=>local(...p)).sort((a,b)=>a[0]-b[0])
  const D=Math.min(...rear.map(p=>p[1]))-.26
  const L=Math.max(0,rear[0][0])+.18,R=Math.min(w,rear[1][0])-.18
  if(!(D>13&&R-L>6.1))return
  const entries=[local(primary.x,primary.z)[0]]
  const levels=[0,4.45],id=a.id
  const parts=[],obstacles=[],plans=[],contacts=[],flights=[]
  const cut=D-4,split=L+3.5,run=7,end=cut-2.2,start=end-run
  const edge=L+8
  flights.push({n:0,x:L+1.6,lo:0,hi:levels[1]})
  for(const [n,y] of levels.entries()){
   const label=String(n+1),blocks=[]
   contacts.push(blocks)
   const plan={building:id,id:label,floorLabel:label+' · Inferred',y,estimated:true,partial:true,
    source:'OSM '+way+' · Shattuck exterior. Internal layout inferred.',
    rooms:[],doors:[],windows:[],glazingLines:[],features:[],footprints:[],furniture:[]}
   plans.push(plan)
   const room=(name,l,r,a,b,kind='room')=>plan.rooms.push({id:label+'-'+plan.rooms.length,
    name,kind,x:l,z:-b,w:r-l,d:b-a})
   function box(u,d,bottom,width,height,depth,color,solid=false){
    if(width<=0||depth<=0)return
    parts.push([u,d,y+bottom+height/2,width,height,depth,color])
    if(!solid)return
    blocks.push([u,d,width/2,depth/2])
    obstacles.push([u,y+bottom,-d,width,height,depth])
    const l=u-width/2,r=u+width/2,t=-d-depth/2,b=-d+depth/2
    plan.footprints.push({kind:height>1.8?'partition':'furniture',points:[[l,t],[r,t],[r,b],[l,b]]})
   }
   const wall=(l,r,d)=>box((l+r)/2,d,0,r-l,4.1,.13,'#e7dcc6',true)
   const door=(u,d)=>plan.doors.push([u,-d,1.4,0])
   const wc=(L+split)/2,service=(split+edge)/2
   room(n?'Workspace':'Shop',L,R,0,start,'hall')
   room('Stair hall',L,R,start,cut,'hall')
   room('Restroom',L,split,cut,D)
   room(n?'Records':'Stockroom',split,edge,cut,D)
   room(n?'Reading area':'Passage',edge,R,cut,D,'hall')
   wall(L,wc-.7,cut);wall(wc+.7,service-.7,cut);wall(service+.7,edge,cut)
   door(wc,cut);door(service,cut)
   for(const x of [L,split,edge])box(x,(cut+D)/2,0,.13,3.6,D-cut,'#b4c6bf',true)
   box(wc,D-.64,0,.54,.43,.72,'#faf8ef',true)
   box(wc,D-.35,.43,.58,.45,.22,'#f1f6f4')
   box(split-.3,cut+1,.68,.46,.18,.66,'#f4f4ea',true)
   box(service,D-.6,0,3,1.8,.7,'#755237',true)
   plan.features.push({id:'wc-'+label,name:'Restroom',kind:'restroom',x:wc,z:-cut-1,to:[]})
   for(const [q,p] of h.doors.entries()){
    const [m,d]=local(p.x,p.z)
    if(!n){
     plan.doors.push([m,-d,p.length,p.normal-yaw])
     plan.features.push({id:id+'-entry-'+q,name:p.primary?'Shattuck Avenue':'Square',kind:'exit',x:m,z:-d,outdoors:true,publicEntry:true,to:[]})
    }
    const [[l,t],[r,b]]=rim.map(pt=>local(...pt)).sort(([x,y],[u,v])=>Math.hypot(x-m,y-d)-Math.hypot(u-m,v-d))
    const N=k?7:9,len=Math.hypot(r-l,b-t)
    for(let j=0;j<N;j++){
     const f=(j+.5)/N,g=.41/N,x=l+(r-l)*f,z=t+(b-t)*f
     if(n||Math.hypot(x-m,z-d)>len/N/2+1.4)
      plan.glazingLines.push([x-g*(r-l),-z+g*(b-t),x+g*(r-l),-z-g*(b-t)])
    }
   }
   // Keep the landing clear between the stair and the service rooms.
   const slab=(l,r,a,b)=>box((l+r)/2,(a+b)/2,-.135,r-l,.16,b-a,'#cfb08a')
   if(n){
    const m=flights[n-1].x
    slab(L,R,.12,start);slab(L,R,end,D)
    slab(L,m-.83,start,end);slab(m+.83,R,start,end)
   }
   for(const f of flights){
    if(f.n!==n&&f.n+1!==n)continue
    const up=f.n===n
    plan.features.push({id:'stair-'+f.n,name:'Stairs',kind:'stairs',x:f.x,
     z:up?-start+.55:-end-.55,to:[String(up?n+2:n)]})
    for(const side of [-1,1]){
     const post=f.x+side*.88
     box(post,(start+end)/2,0,.09,up?.1:1.06,run,'#805638',true)
     if(up)for(let i=0;i<26;i++){
      const d=start+(i+.5)*run/26,y=(f.hi-f.lo)*(i+1)/26
      if(i%2===0)box(post,d,y-.2,.065,1.15,.065,'#463d36')
     }
    }
    if(up)for(const u of [wc,service]){
     for(const sign of [-1,1])box(u+sign*.75,cut,0,.1,2.4,.22,'#79503a')
     box(u,cut,2.4,1.6,.13,.22,'#79503a')
     box(u,cut,2.53,1.4,1.58,.13,'#e7dcc6')
     box(u,cut-.085,2.65,1.1,.34,.05,u===wc?'#326365':'#856441')
    }
    if(!up)box(f.x,start-.08,0,1.84,1.06,.09,'#805638',true)
    if(up){
     for(let step=1;step<=26;step++){
      const h=(f.hi-f.lo)*step/26
      box(f.x,start+(step-.5)*run/26,0,1.68,h,run/26+.002,'#997151')
     }
    }
   }
   for(const u of [w*.26,w*.73])for(let d=3;d<start-1;d+=3.6){
    box(u,d,0,1.25,.8,2,n?'#486963':'#92654a',true)
    box(u,d,.8,1.34,.08,2.1,'#e1c79f')
    if(n)box(u,d,.88,.14,.55,.86,'#383f45')
   }
  }
  const [dx,dz]=at(entries[0],0),shell=h.reconstruction,perimeter=a.blockedAt
  let base,datum,level=0
  // Keep thresholds on the actual skewed shell, including the south entry.
  const boundary=[[0,0],[w,0],rear[1],rear[0]]
  const edges=boundary.map(([u,d],i)=>{
   const [x,z]=boundary[(i+1)%4],len=Math.hypot(x-u,z-d)
   return [u,d,(x-u)/len,(z-d)/len]
  })
  const inside=(u,d)=>edges.every(([x,z,a,b])=>a*(d-z)-b*(u-x)>=-.001)
  const stair=(u,d)=>flights.find(f=>Math.abs(f.x-u)<.84&&d>=start&&d<=end&&(f.n===level||f.n+1===level))
  const support=(u,d)=>{
   const f=stair(u,d)
   return f?f.lo+(f.hi-f.lo)*(d-start)/run:levels[level]
  }
  h.reconstruction=(b,kit)=>{
   shell(b,kit)
   if(!kit.visualOnly){base=b.base;datum=kit.ground(dx,dz)}
   // Four long faces per rail follow the flight continuously.
   for(const side of [-1,1]){
    const point=(i,j)=>{
     const [X,Z]=at(flights[0].x+side*.88+(j===0||j===3?-.055:.055),i?end:start)
     return [X,b.base+levels[i]+(j<2?.99:1.10),Z]
    }
    for(let j=0;j<4;j++){
     const k=(j+1)%4
     kit.quad(point(0,j),point(0,k),point(1,k),point(1,j),'#754629')
    }
   }
   for(const [u,d,y,width,height,depth,color] of parts){
    const [X,Z]=at(u,d)
    kit.box(X,b.base+y,Z,width,height,depth,yaw,color)
   }
  }
  h.campusArt={...a,door:primary,
   tickEntry(X,Z){
    const [u,d]=local(X,Z)
    if(!inside(u,d)){level=0;return}
    const f=stair(u,d)
    if(f)level=f.n+Number(d>(start+end)/2)
   },
   walkAt(X,Z){
    const [u,d]=local(X,Z)
    if(base!=null&&inside(u,d))return base+support(u,d)
   },
   blockedAt(X,Z){
    if(perimeter(X,Z))return true
    const [u,d]=local(X,Z)
    if(!inside(u,d))return false
    if(level&&(d<.24||d>D-.1||u<L+.1||u>R-.1))return true
    for(const f of flights)if(Math.abs(u-f.x)<.84&&(
     level===f.n&&d>end&&d<end+.15||
     level===f.n+1&&d<start&&d>start-.15))return true
    return contacts[level].some(([x,z,w,h])=>Math.abs(u-x)<w&&Math.abs(d-z)<h)
   },
   mapAt(X,Z,height){
    const [u,d]=local(X,Z)
    if(base==null||!inside(u,d)||Math.abs(height+datum-base-support(u,d))>1.9)return
    const plan=plans[level],room=plan.rooms.find(r=>u>=r.x&&u<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d)
    return {name:'Shattuck Square · inferred',plans,id:plan.id,x:u,z:-d,room:room?.name??'Passage',obstacles,planAngle:-yaw,outline:true}
   }}
  h.detailTier=0
 })
}

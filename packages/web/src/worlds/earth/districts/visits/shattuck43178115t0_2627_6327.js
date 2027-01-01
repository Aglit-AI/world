// EFTO-4326. OSM footprints and apertures from the installed Tier 1 visit.
// https://www.google.com/search?q=%222237+Shattuck%22+Berkeley+restaurant+interior&udm=2
// 2237 Zhangliang photos (Yelp and MapQuest): timber posts, light tables,
// red chairs, long refrigerated display. No verified plans. Tenant extents,
// room uses, fixtures, partitions, stair locations and upper levels inferred.
// x runs south along the shopfront. Inward depth d corresponds to map z=-d.
const corners=[[37.8689937,-122.267675],[37.8688874,-122.2676564],
 [37.8688165,-122.2676474],[37.8686253,-122.2676167]]
const ways=[43178115,43178117,43178137]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const houses=new Set()
 for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
 ways.forEach((way,k)=>{
  const matches=[...houses].filter(h=>h.campusArt?.id==='shattuck-'+way)
  if(matches.length!==1)return
  const [h]=matches,a=h.campusArt
  if(!h.reconstruction||a.mapAt||a.walkAt||a.tickEntry||h.mountedFloor||h.detailTier!==1)return
  const rim=h.rim[0],point=n=>{
   const [x,z]=frame.position(...corners[n])
   return rim.find(([u,v])=>Math.hypot(x-u,z-v)<1.25)
  }
  const first=point(k),last=point(k+1)
  if(!first||!last||rim.length!==4)return
  const [x,z]=first,w=Math.hypot(last[0]-x,last[1]-z)
  const yaw=Math.atan2(z-last[1],last[0]-x),c=Math.cos(yaw),s=Math.sin(yaw)
  const at=(u,d)=>[x+c*u-s*d,z-s*u-c*d]
  const local=(X,Z)=>[(X-x)*c-(Z-z)*s,-(X-x)*s-(Z-z)*c]
  const rear=rim.filter(p=>p!==first&&p!==last).map(p=>local(...p)).sort((a,b)=>a[0]-b[0])
  const D=Math.min(...rear.map(p=>p[1]))-.26
  const L=Math.max(0,rear[0][0])+.18,R=Math.min(w,rear[1][0])-.18
  if(!(D>13&&R-L>6.1))return
  const bays=[[0,.34,.68,1],[0,1],[0,.11,.38,.7,1]][k].map(v=>v*w)
  const entries=bays.slice(1).map((r,n)=>(r+bays[n])/2)
  const levels=[[0],[0,3.68],[0,3.68,7.64]][k],id=a.id
  const parts=[],obstacles=[],plans=[],contacts=[],flights=[]
  const cut=D-2.65,split=R-2.5,run=5.8,end=cut-2.2,start=end-run
  for(let n=0;n<k;n++)flights.push({n,x:L+1+n*2,lo:levels[n],hi:levels[n+1]})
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
   const wall=(l,r,d)=>box((l+r)/2,d,0,r-l,3.47,.13,'#e7dcc6',true)
   const door=(u,d)=>plan.doors.push([u,-d,1.3,0])
   const service=(L+split)/2,wc=(split+R)/2
   room(n?'Studio':k===2?'Dining room':'Shop',L,R,0,start,'hall')
   room('Passage',L,R,start,cut,'hall')
   room(n?'Meeting room':k===2?'Preparation':'Stockroom',L,split,cut,D)
   room('Restroom',split,R,cut,D)
   wall(L,service-.65,cut);wall(service+.65,wc-.65,cut);wall(wc+.65,R,cut)
   door(wc,cut);door(service,cut)
   box(split,(cut+D)/2,0,.13,3.47,D-cut,'#b4c6bf',true)
   box(wc,D-.48,0,.54,.43,.72,'#faf8ef',true)
   box(wc,D-.2,.43,.58,.45,.22,'#f1f6f4')
   box(R-.27,cut+.85,.68,.46,.18,.66,'#f4f4ea',true)
   box(R-.14,cut+.85,1.1,.04,.78,.69,'#8aaeb4')
   plan.features.push({id:'wc-'+label,name:'Restroom',kind:'restroom',x:wc,z:-cut-1,to:[]})
   if(!n)entries.forEach((m,q)=>{
    door(m,0)
    plan.features.push({id:id+'-entry-'+(q+1),name:'Shattuck Avenue',kind:'exit',x:m,z:0,outdoors:true,publicEntry:true,to:[]})
    for(const [l,r] of [[bays[q]+.19,m-.68],[m+.68,bays[q+1]-.19]])
     if(r>l)plan.glazingLines.push([l,0,r,0])
   })
   else{
    const N=k===1?3:12,pitch=w/N,half=pitch*(k===1?.405:.325)
    for(let j=0;j<N;j++){
     const m=(j+.5)*pitch
     plan.glazingLines.push([m-half,0,m+half,0])
    }
   }
   if(k===2&&D>22){
    const count=n?10:7,gap=n?.5:.26
    for(let j=0;j<count;j++)plan.glazingLines.push([w,-j*D/count-gap,w,-(j+1)*D/count+gap])
   }
   // Cut out only the incoming stair. A two metre cross aisle links the
   // upper landing to the next flight and both rear rooms.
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
    for(const side of [-1,1])box(f.x+side*.88,(start+end)/2,0,.09,1.06,run,'#805638',true)
    if(up){
     for(let step=1;step<=22;step++){
      const h=(f.hi-f.lo)*step/22
      box(f.x,start+(step-.5)*run/22,0,1.68,h,run/22+.002,'#997151')
     }
    }
   }
   if(!n&&k===2){
    const len=Math.min(9,start-3)
    box(R-.72,2+len/2,0,1.1,1.05,len,'#393c3d',true)
    box(R-.72,2+len/2,1.05,1.14,.09,len,'#f4e6bd')
    for(let d=2.4;d<2+len;d+=.8)for(let t=0;t<2;t++)
     box(R-.49-t*.48,d,1.14,.4,.07,.65,t?'#758541':'#c89561')
    for(let d=3;d<start-1.35;d+=3.18){
     for(const m of [w*.115,w*.385,w*.69]){
      if(m<L+.9||m>R-2.4)continue
      box(m,d,0,.18,.74,.18,'#604637')
      box(m,d,.74,1.32,.08,.85,'#f3ead6',true)
      for(const a of [-1,1]){
       box(m,d+a*.76,0,.5,.46,.47,'#b84c36',true)
       box(m,d+a*.97,.46,.52,.38,.065,'#993c2c')
      }
     }
     box(w*.55,d,0,.32,3.55,.32,'#946341',true)
     box(w*.55,d,3.45,.55,.14,.55,'#bc9668')
    }
   }else{
    for(let d=3;d<start-1.6;d+=3.6){
     box(R-.78,d,0,1.07,.84,2.1,'#8e6146',true)
     box(R-.78,d,.84,1.12,.075,2.14,'#e1c79f')
     if(n)box(L+1,d,0,1.4,.76,.85,'#647b79',true)
    }
   }
  }
  const [dx,dz]=at(entries[0],0),shell=h.reconstruction,perimeter=a.blockedAt
  let base,datum,level=0
  const inside=(u,d)=>u>=0&&u<=w&&d>=0&&d<=D+.15
  const stair=(u,d)=>flights.find(f=>Math.abs(f.x-u)<.84&&d>=start&&d<=end&&(f.n===level||f.n+1===level))
  const support=(u,d)=>{
   const f=stair(u,d)
   return f?f.lo+(f.hi-f.lo)*(d-start)/run:levels[level]
  }
  h.reconstruction=(b,kit)=>{
   shell(b,kit)
   if(!kit.visualOnly){base=b.base;datum=kit.ground(dx,dz)}
   for(const [u,d,y,width,height,depth,color] of parts){
    const [X,Z]=at(u,d)
    kit.box(X,b.base+y,Z,width,height,depth,yaw,color)
   }
  }
  h.campusArt={...a,door:{x:dx,z:dz,normal:yaw,length:1.25},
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
    if(level&&d<.24)return true
    for(const f of flights)if(Math.abs(u-f.x)<.84&&(
     level===f.n&&d>end&&d<end+.15||
     level===f.n+1&&d<start&&d>start-.15))return true
    return contacts[level].some(([x,z,w,h])=>Math.abs(u-x)<w&&Math.abs(d-z)<h)
   },
   mapAt(X,Z,height){
    const [u,d]=local(X,Z)
    if(base==null||!inside(u,d)||Math.abs(height+datum-base-support(u,d))>1.9)return
    const plan=plans[level],room=plan.rooms.find(r=>u>=r.x&&u<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d)
    return {name:'Shattuck Avenue · inferred',plans,id:plan.id,x:u,z:-d,room:room?.name,obstacles,planAngle:-yaw,outline:true}
   }}
  h.detailTier=0
 })
}

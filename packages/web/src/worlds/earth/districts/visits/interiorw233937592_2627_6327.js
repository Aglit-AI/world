// EFTO-4382. OSM contributors. Parent bancroft-ellsworth, separate visit.
// https://stmarksberkeley.org/visiting-st-marks/ (uses and streets only)
// https://bancrofthouse.com/floorplans/ (unit mix, mirrored plan and stairs)
// All heights, partitions, furniture and church room positions approximate.
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const cells=[...data.cells.values()]
 const [X,Z]=frame.position(37.8680184,-122.2635597),[A,B]=frame.position(37.8680574,-122.2632585)
 const yaw=Math.atan2(Z-B,A-X),c=Math.cos(yaw),s=Math.sin(yaw)
 const local=(a,b)=>[(a-X)*c-(b-Z)*s,(a-X)*s+(b-Z)*c]
 const world=(x,z)=>[X+x*c+z*s,Z+z*c-x*s]
 for(const way of [233937592,233937593]){
  const id='bancroft-ellsworth/'+way,church=way===233937592
  const hosts=new Set(cells.flatMap(t=>t.houses).filter(h=>h.campusArt?.id===id))
  if(hosts.size!==1)continue
  const [host]=hosts,art={...host.campusArt}
  if(host.detailTier!==1||!host.authored||!host.reconstruction||host.plan||host.doors?.length||art.door||art.mapAt||art.walkAt||art.interior||art.tickEntry)continue
  const h={...host,campusArt:art},parts=[],zones=[],flights=[],entries=[]
  const rise=church?4.5:3.3,oak='#ac7951',paint='#efdec4',dark='#603f32'
  const plans=[0,1].map(n=>({building:id,id:String(n+1),floorLabel:String(n+1),estimated:true,partial:true,trainingEligible:false,revision:1,y:n*rise,rooms:[],doors:[],features:[],windows:[],footprints:[],furniture:[]}))
  const add=(x,z,w,d,y,t,color=paint)=>parts.push({x,z,w,d,y,t,color})
  const deck=(l,r,a,b,y=0)=>{
   zones.push({l,r,a,b,y})
   add((l+r)/2,(a+b)/2,r-l,b-a,y-.14,.14,oak)
  }
  const wall=(l,r,z,y=0,t=rise-.14)=>add((l+r)/2,z,r-l,.14,y,t)
  const side=(x,a,b,y=0,t=rise-.14)=>add(x,(a+b)/2,.14,b-a,y,t)
  const room=(n,name,x,z,w,d,kind='room')=>{
   const p=plans[n]
   p.rooms.push({id:id+'/'+n+'/'+p.rooms.length,name,x,z,w,d,kind})
  }
  const entry=(x,z,west=false)=>{
   entries.push([x,z,west])
   plans[0].doors.push([x,z,1.45,west?Math.PI/2:0])
   plans[0].features.push({id:id+'/entry/'+entries.length,name:west?'Ellsworth Street':'Bancroft Way',kind:'exit',x,z,publicEntry:true,outdoors:true})
  }
  const stairs=(x,a,b,w,l,r,front,rear)=>{
   flights.push({x,a,b,w})
   deck(l,r,front,a,rise);deck(l,r,b,rear,rise)
   deck(l,x-w/2,a,b,rise);deck(x+w/2,r,a,b,rise)
   const count=Math.ceil(rise/.18),step=(b-a)/count
   for(let k=1;k<=count;k++)add(x,a+(k-.5)*step,w,step,k*rise/count-.14,.14,dark)
   for(const n of [0,1]){
    room(n,'Stairs',x-w/2,a,w,b-a,'stairs')
    plans[n].features.push({id:id+'/stairs/'+x+'/'+n,name:'Stairs',kind:'stairs',x,z:n?b+.45:a-.45,to:[n?'1':'2']})
   }
  }
  if(church){
   deck(0,41,2.8,23);deck(41,56.7,-.81,25.29);deck(35.95,41,-.8,2.8)
   deck(-2,0,2.45,4.95);deck(-2,0,18.75,21.25);deck(0,2.2,.35,2.8)
   // Inferred shared landing and a 1:12 approach parallel to Bancroft.
   deck(36.2,41,-2.55,-.8)
   for(let k=0;k<72;k++)add(41+(k+.5)*.18,-1.72,.18,1.64,-.015*k-.12,.12,'#cdb89b')
   for(const x of [37.2,39.7])for(let k=0;k<6;k++)add(x,-2.71-k*.32,1.6,.32,-.18*(k+1),.18,'#cdb89b')
   entry(1,1.67);entry(-.71,3.7,true);entry(-.71,20,true);entry(37.2,-.8);entry(39.7,-.8)
   wall(2.2,35.95,2.8,0,11.3);wall(0,41,23,0,11.3);side(0,4.95,18.75,0,11.3)
   side(0,21.25,23,0,11.3);side(41,-.81,.2);side(41,2,10);side(41,12,23)
   wall(41,56.7,-.81);wall(41,56.7,25.29);side(56.7,-.81,25.29)
   stairs(55.15,7,15,1.9,41,56.7,-.81,25.29)
   room(0,'Chapel',27,2.8,8.9,6);room(0,'Nave',0,2.8,35.95,20.2)
   wall(27,30,8.8);wall(32,35.9,8.8);side(27,2.8,8.8)
   room(0,'Bancroft passage',35.95,-.8,5.05,23.8,'hall')
   for(let k=0;k<11;k++)for(const z of [8.7,17.1]){
    const x=6+k*1.75
    add(x,z,.62,5.35,0,.45,dark);add(x-.26,z,.1,5.35,.45,.55,oak)
   }
   add(31.4,12.9,1.45,4.1,0,1,dark);add(31.4,12.9,1.7,4.3,1,.13,paint)
   for(const n of [0,1]){
    const y=n*rise
    if(n){wall(41,56.7,-.81,y);wall(41,56.7,25.29,y);side(41,-.81,25.29,y);side(56.7,-.81,25.29,y)}
    room(n,n?'Meeting room':'Offices',41,-.81,10,6.81)
    room(n,n?'Parish hall':'Library',41,6,10,11)
    room(n,'Restroom (inferred)',41,17,5,8.29)
    room(n,'Landing',51,-.81,5.7,26.1,'hall')
    wall(41,49,6,y);wall(41,46,17,y);side(46,17,19,y);side(46,20.6,25.29,y)
    plans[n].doors.push([46,19.8,1.6,Math.PI/2],[50,6,2,0])
    add(42,24,.8,1,y,.52,'#e9ebe7')
    for(let k=0;k<3;k++)add(43+2.5*k,4,1.8,.86,y,.78,oak)
   }
  }else for(const m of [62.5,71.3]){
   const sign=m<67?1:-1,l=m-3.91,r=m+3.91,sx=m+sign*2.75
   deck(l,r,-.86,19.7)
   stairs(sx,.75,6.25,1.56,l,r,-.86,19.7)
   for(const t of [-1,1]){
    const u=m+t*2.75
    entry(u,-.87);deck(u-.82,u+.82,-2.55,-.86)
    for(let k=0;k<7;k++)add(u,-2.42-k*.32,2.02,.32,-.16*k-.16,.16,'#bda78a')
   }
   wall(l,l+.36,-.86);wall(m-1.95,m+1.95,-.86);wall(r-.36,r,-.86)
   side(sx-sign*.89,-.86,6.25)
   for(const n of [0,1]){
    const y=n*rise,unit=m<67?(n?2336:2334):(n?2338:2340)
    side(l,-.86,19.7,y);side(r,-.86,19.7,y);wall(l,r,19.7,y)
    if(n)wall(l,r,-.86,y)
    const label=unit+' · '
    const bay=(t,a,b,name)=>{
     const x=m+t*.85,left=t<0?l:x,mid=(a+b)/2
     room(n,label+name,left,a,3.06,b-a)
     side(x,a,mid-.65,y);side(x,mid+.65,b,y)
     wall(left,left+3.06,b,y)
     plans[n].doors.push([x,mid,1.3,Math.PI/2])
     const bath=name.startsWith('Bath')
     add(m+t*3.14,mid,1.06,bath?.85:2,y,.48,bath?'#e8ebea':'#5c8490')
     if(!bath)add(m+t*3.14,mid-.68,.91,.42,y+.48,.12,paint)
    }
    if(n)bay(-sign,-.86,3.9,'Bedroom 5')
    else room(n,label+'Living room',l,-.86,7.82,4.76)
    room(n,label+'Kitchen and dining',l,3.9,7.82,4.3)
    add(m-sign*3.45,6,.8,3.7,y,.91,oak)
    for(const t of [-1,1]){
     wall(t<0?l:m+.85,t<0?m-.85:r,8.2,y)
     bay(t,8.2,12.2,t<0?'Bedroom 1':'Bedroom 2')
     bay(t,12.2,15.3,t<0?'Bath 1':'Bath 2')
     bay(t,15.3,19.7,t<0?'Bedroom 3':'Bedroom 4')
    }
    room(n,label+'Hall',m-.85,8.2,1.7,11.5,'hall')
   }
  }
  let base,datum
  const within=(x,z)=>zones.some(q=>!q.y&&x>=q.l&&x<=q.r&&z>=q.a&&z<=q.b)
  const [ex,ez]=world(...entries[0])
  art.door={id:id+'/entry/1',x:ex,z:ez,length:1.45,normal:yaw+Math.PI,primary:true,thresholdDepth:.7}
  art.entryId=art.door.id
  const approach=(x,z)=>entries.some(([a,b,west])=>west?Math.abs(z-b)<1.15&&x<=a&&x>=-4:Math.abs(x-a)<.79&&z<=b&&z>=b-4)
  const ramp=(x,z)=>church&&x>=41&&x<=53.960001&&Math.abs(z+1.72)<.82
  art.blockedAt=(u,v)=>{
   const [x,z]=local(u,v)
   if(ramp(x,z)||approach(x,z))return false
   if(!within(x,z))return host.campusArt.blockedAt(u,v)
   return parts.some(p=>p.y===0&&p.t>.24&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
  }
  art.walkAt=(u,v)=>{
   if(base==null)return
   const [x,z]=local(u,v)
   if(ramp(x,z))return base-(x-41)/12
   if(approach(x,z)){
    if(church&&x>35)return base-.18*Math.min(6,Math.max(0,Math.floor((-z-2.55)/.32)))
    if(!church)return base-.16*Math.min(7,Math.max(0,Math.floor((-z-2.26)/.32)))
    if(x< -2)return base-.18*Math.min(6,Math.floor((-x-2)/.31))
    if(x<2.3&&z<2)return base-.16*Math.min(7,Math.max(0,Math.floor((.55-z)/.32)))
   }
   const f=flights.find(q=>Math.abs(x-q.x)<q.w/2&&z>=q.a&&z<=q.b)
   if(f)return base+rise*(z-f.a)/(f.b-f.a)
   if(within(x,z))return base
  }
  art.mapAt=(u,v,y)=>{
   const [x,z]=local(u,v)
   if(base==null||!within(x,z))return
   const level=y+datum-base>rise*.62&&(!church||x>=41)?1:0
   const room=plans[level].rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
   return {building:id,id:plans[level].id,name:church?'Saint Mark’s (estimated)':'Bancroft House',x,z,plans,room:room?.name||'Hall',planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
  }
  h.reconstruction=(b,k)=>{
   base=b.base+(church?1.08:1.12);datum=k.ground(ex,ez)
   host.reconstruction(b,{...k,box:(u,y,v,w,t,d,...rest)=>{
    const [x,z]=local(u,v),near=(a,b)=>Math.abs(a-b)<.01
    if(church){
     if((near(w,40)&&near(d,20.2))||(near(w,8.9)&&near(d,25.5))||(near(w,15.7)&&near(d,26.1))||(near(w,4.55)&&near(d,4.92))){
      const top=y+t/2
      k.box(u,top-.1,v,w,.2,d,...rest);return
     }
     if(y<b.base+4.1&&((x<0&&x>-.99&&(Math.abs(z-3.7)<1.2||Math.abs(z-20)<1.2))||(Math.abs(x-1)<1.15&&Math.abs(z-1.6)<.25)))return
    }else{
     if(near(w,7.82)&&near(d,20.56)){k.box(u,y+t/2-.1,v,w,.2,d,...rest);return}
     if(near(w,8.14)&&near(d,22.32)&&near(y-b.base,4.3))return
     if(near(w,8.14)&&near(d,22.32)&&near(y-b.base,4.55))return
     if(Math.abs(z+.94)<.3&&entries.some(([a])=>Math.abs(x-a)<.78)&&y<b.base+4)return
    }
    k.box(u,y,v,w,t,d,...rest)
   }})
   const o=k.offset,store=!k.visualOnly&&o&&k.parent&&(k.parent.userData.climb??=createStore())
   // Hollowing the host removes its solid base. Support only ground decks
   // and exterior approaches, leaving the upper stairwell and yard open.
   for(const p of parts){
    const [u,v]=world(p.x,p.z),y=base+p.y
    if(p.y<0){
     let foot=y
     for(const sign of [-1,1]){
      const nx=Math.ceil(p.w/2),nz=Math.ceil(p.d/2)
      for(let i=0;i<=nx;i++)foot=Math.min(foot,k.ground(...world(p.x+p.w*(i/nx-.5),p.z+sign*p.d/2))-.15)
      for(let i=1;i<nz;i++)foot=Math.min(foot,k.ground(...world(p.x+sign*p.w/2,p.z+p.d*(i/nz-.5)))-.15)
     }
     if(foot<y)k.box(u,(foot+y)/2,v,p.w,y-foot,p.d,yaw,'#bba58b')
    }
    k.box(u,y+p.t/2,v,p.w,p.t,p.d,yaw,p.color)
    if(store)store.add(solid(u+o.x,v+o.z,p.w/2,p.d/2,yaw,y+o.y,y+o.y+p.t,'smooth',{}))
   }
  }
  for(const cell of cells)if(cell.houses.includes(host))cell.houses=cell.houses.map(item=>item===host?h:item)
 }
}

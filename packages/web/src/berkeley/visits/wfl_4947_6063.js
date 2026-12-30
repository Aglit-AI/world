// map-ref: wellesley-free-library-main
// 530 Washington St, Wellesley MA. Partial first floor, 2026-12-28.
// https://www.wellesleyfreelibrary.org/blog/branch/main-library/
// OpenFreeMap 2026-12-20 z14/4947/6063, OSM contributors. Main POI,
// lot service drive and 27-corner shell. No surveyed door node or height.
// https://www.westsuburbanveterans.com/AgendaCenter/ViewFile/Agenda/_09082026-9593#page=26
// 8 Sep 2026, first floor. Parking at sheet top, Arrival Door, lobby,
// Welcome Area and Children's Room on sheet left. Rotate lot to bottom
// (round corner toward Washington at NE). Topological fit only. Plan
// description available, no dimensioned raster fit. Door offset follows
// the opposing curved bay axis, not a measured parking-lot jamb.
// https://www.wellesleyfreelibrary.org/wp-content/uploads/2022/03/Library-tour.pdf
// Mar 2022 pp1–3: honey paneling and art, welcome desk, display, holds,
// glass children's entrance. Photos do not establish clearance or furniture poses.
// https://wellesleyma.gov/AgendaCenter/ViewFile/Minutes/_04142026-9323#page=2
// Brick pavers settling at lot entry. Use a flush simulated threshold.
// https://wellesleyma.gov/AgendaCenter/ViewFile/Minutes/_12032025-8789#page=1
// Children's automatic door. Both sliding mechanisms, offsets, light,
// colours and room extents are estimates. Public room portions only.
// https://wellesleyma.gov/Facilities/Facility/Details/Wellesley-Free-Library-8
// Two-storey red brick and stone. Washington steps are a different entry.
// No routes to meeting rooms, second floor, toilets, lift, garage or street steps.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='wellesley-free-library-main',name='Wellesley Free Library'
const source='https://www.westsuburbanveterans.com/AgendaCenter/ViewFile/Agenda/_09082026-9593#page=26'
const sides=[-1,1],oak='#af7446',wood='#805237',ivory='#ede3d0',blue='#32647a',brick='#994a38'
export function apply(data,frame,key,i,j){
 if(i!==4947||j!==6063)return
 const [a,b]=frame.position(42.29683381830824,-71.29064798355103)
 const matches=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.part||h.lift||h.rim?.length!==1)continue
   const ring=h.rim[0]
   const near=([x,z],u,v)=>Math.hypot(x-a-u,z-b-v)<.85
   if(![[-38,-16.8],[7.5,-42],[32.7,7.1],[-14.6,30.9]].every(([u,v])=>ring.some(p=>near(p,u,v))))continue
   const edge=ring.findIndex((p,n)=>near(p,25.18,15.90)&&near(ring[(n+1)%ring.length],-5.30,30.92))
   if(edge>=0)matches.push({h,ring,edge})
 }
 if(matches.length!==1)return
 const {h,ring,edge}=matches[0]
 if(h.campusArt||h.authored||h.protected||h.profile||h.model||h.residence||h.tiered)return
 const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length],length=Math.hypot(x-u,v-z)
 const c=(x-u)/length,s=(v-z)/length,angle=Math.atan2(s,c)
 const X=(x+u)/2-3*c,Z=(z+v)/2+3*s
 const world=(a,b)=>[X+a*c+b*s,Z-a*s+b*c]
 const local=(p,q)=>[(p-X)*c-(q-Z)*s,(p-X)*s+(q-Z)*c]
 // Parking entrance: follow its normal, not due north. Dev 3b4463ccd0
 // showed a single mounted shell and the walker at the right fixed light.
 const clear=2.4,post=.32,bay=4,outer=bay+post
 // Plan openings follow the moving track. Only the fixed panes enter
 // the partition list. The foyer throat is an open passage.
 const track=.065,portals=[{x:0,z:-.14,side:false},{x:7,z:-14,side:true}]
 const axis=(p,a,t)=>p.side?[p.x+t,p.z+a]:[p.x+a,p.z+t]
 const opening=p=>[...axis(p,0,track),p.side?0:clear,p.side?clear:0]
 const rooms=[],doors=[opening(portals[0]),[0,-7,5,0],opening(portals[1])],furniture=[],obstacles=[],glazingLines=[]
 // Use the center of the actual moving opening for both HUD paths.
 // The authored apron and its support grid still start at structural z=0.
 const [doorX,doorZ]=world(doors[0][0],doors[0][1])
 const door={x:doorX,z:doorZ,normal:angle,width:clear,length:clear,primary:true}
 const features=[{kind:'exit',name:'Parking plaza',publicEntry:true,outdoors:true,x:doors[0][0],z:doors[0][1],to:[]}]
 const plan={building:id,id:'1',floorLabel:'First floor',revision:3,y:0,partial:true,estimated:true,
   source,rooms,doors,glazingLines,features,furniture,footprints:[]}
 const pieces=[],panes=[],solids=[],lamps=[],seats=[]
 const piece=(x,z,y,w,d,h,color)=>pieces.push({x,z,y,w,d,h,color})
 function body(x,z,w,d,h,color,kind='wall'){
   if(color)piece(x,z,h/2,w,d,h,color)
   solids.push([x,z,w,d,h])
   // Clip plan ink to each room. The scene contact retains its full extent.
   for(const r of rooms){
     const a=Math.max(r.x,x-w/2),b=Math.min(r.x+r.w,x+w/2)
     const m=Math.max(r.z,z-d/2),n=Math.min(r.z+r.d,z+d/2)
     if(a>=b-1e-6||m>=n-1e-6)continue
     obstacles.push([(a+b)/2,0,(m+n)/2,b-a,h,n-m])
     if(kind!=='furniture')plan.footprints.push({kind:'partition',points:[[a,m],[b,m],[b,n],[a,n]]})
   }
   if(kind==='furniture')furniture.push([x,z,w,d])
 }
 const H=3.8
 function room(label,x,z,w,d,kind,color){
   rooms.push({name:label,x,z,w,d,kind})
   piece(x+w/2,z+d/2,-.11,w,d,.22,color)
   piece(x+w/2,z+d/2,H+.1,w,d,.2,ivory)
 }
 room('James E. Mahoney Foyer',-4,-7,8,7,'hall','#c7ad91')
 room('Welcome Center',-6,-21,13,14,'room','#afa58e')
 room('Children’s Room',7,-25,15,16,'room','#728e94')
 const locate=(a,b)=>rooms.find(r=>a>=r.x&&a<=r.x+r.w&&b>=r.z&&b<=r.z+r.d)
 const rim=ring.map(p=>local(...p))
 function inside(a,b){
   let hit=false
   for(let k=0,n=rim.length-1;k<rim.length;n=k++){
     const [l,r]=rim[k],[m,t]=rim[n]
     if((r>b)!==(t>b)&&a<(m-l)*(b-r)/(t-r)+l)hit=!hit
   }
   return hit
 }
 for(const r of rooms)for(const a of [r.x+.1,r.x+r.w-.1])for(const b of [r.z+.1,r.z+r.d-.1])
   if(!inside(a,b))return
 const wall=(x,z,w,d,color=ivory)=>body(x,z,w,d,H,color)
 for(const k of sides){
   wall(k*4.09,-3.5,.18,7,oak)
   for(let n=1;n<14;n++)piece(k*3.995,-n*.5,1.9,.01,.012,3.8,wood)
   for(const d of [1.8,4.9]){
     piece(k*3.967,-d,1.62,.05,1.38,1.04,wood)
     piece(k*3.936,-d,1.62,.014,1.25,.91,ivory)
     piece(k*3.925,-d,1.62,.012,1.08,.74,k>0?blue:'#ad795a')
   }
 }
 wall(-4.25,-7,3.5,.18);wall(4.75,-7,4.5,.18)
 wall(-6.09,-14,.18,14);wall(.5,-21.09,13,.18)
 wall(14.5,-8.91,15,.18);wall(14.5,-25.09,15,.18);wall(22.09,-17,.18,16)
 wall(7,-9,.18,4);wall(7,-21,.18,8)
 // Two pairs of leaves. Fixed lights have their own parallel tracks.
 const leaves=[]
 for(const p of portals){
   const at=(a,t)=>axis(p,a,t)
   const panel=(a,t,y,w,d,h,color)=>piece(...at(a,t),y,p.side?d:w,p.side?w:d,h,color)
   const half=p.side?3:bay
   panel(0,0,3.31,half*2,.22,.98,oak)
   panel(0,.035,2.755,half*2,.24,.13,wood)
   for(const k of sides){
     const span=half-clear/2,mid=k*(clear+span)/2
     const [a,b]=at(mid,-.08)
     panes.push([a,b,p.side?.028:span,p.side?span:.028])
     body(a,b,p.side?.13:span,p.side?span:.13,2.69)
     for(const q of [1.24,half-.05])panel(k*q,-.08,1.345,.08,.13,2.69,wood)
     panel(mid,-.08,.08,span,.13,.16,wood)
     // Contrast strips sit on the fixed glass only, clear of the moving track.
     if(p.side)for(const y of [.84,1.24])panel(mid,-.061,y,span-.18,.008,.038,ivory)
     // Both plan renderers pin legacy windows to z=-1. Preserve the
     // two perpendicular fixed-glass lines, with the clear gap between.
     glazingLines.push([...at(mid-span/2,-.08),...at(mid+span/2,-.08)])
     leaves.push({p,k,at,slide:0,group:null,hit:null})
   }
 }
 function stacks(a,b,n){
   const w=n*1.05
   body(a,b,w,.54,1.38,oak,'furniture')
   for(let j=0;j<3;j++){
     piece(a,b+.274,.31+j*.41,w-.1,.018,.35,wood)
     for(let k=0;k<n*9;k++){
       const h=.22+.024*((k+3*j)%5)
       piece(a-w/2+.11+k*(w-.13)/(n*9),b+.295,.14+j*.41+h/2,.091,.035,h,
         [blue,'#d29a42','#aa5541',ivory,'#52877c'][(k*7+j)%5])
     }
   }
 }
 stacks(-2.7,-20.6,5);stacks(12,-23.9,5);stacks(18,-20.3,4);stacks(18,-17.5,4)
 body(-4.3,-13.5,2.5,1.1,1.02,blue,'furniture')
 piece(-4.3,-13.5,1.055,2.6,1.16,.07,oak)
 features.push({kind:'service',name:'Welcome desk',x:-4.3,z:-11.9,to:[]})
 for(const a of [11,17]){
   body(a,-10.4,2.2,.7,.45,'#b66a42','furniture')
   piece(a,-10.09,.71,2.2,.08,.52,oak)
   seats.push([a,-10.4,2.2,.45])
 }
 body(13,-17,2.4,1,.67,oak,'furniture')
 for(const a of [12.3,13.1,13.65])piece(a,-17,.701,.36,.28,.062,a===13.1?blue:ivory)
 // WFL 2021 renovation, children's interactive play photograph.
 // Fit a play counter and two round upholstered stools inside the existing
 // room. Keep the east-west door aisle and both faces of the stacks clear.
 const playX=10,playZ=-19,pods=[]
 body(playX,playZ,2.18,1.04,.65,null,'furniture')
 for(const k of sides){
   piece(playX+k*.89,playZ,.29,.09,.84,.58,oak)
   piece(playX+k*.89,playZ+.43,.29,.09,.026,.58,wood)
 }
 piece(playX,playZ-.32,.32,1.69,.08,.38,oak)
 piece(playX,playZ,.615,2.18,1.04,.07,oak)
 piece(playX,playZ,.656,2,.88,.012,'#9cb65a')
 // Raised building plates and a sample construction, no fixed artwork.
 for(const k of sides){
   const x=playX+k*.48
   piece(x,playZ,.677,.76,.62,.03,'#668944')
   for(let j=0;j<3;j++)piece(x+k*(j-1)*.18,playZ,.742+j*.1,.36-j*.06,.24,.1,
     ['#e1a22b',blue,'#b94637'][j])
 }
 for(const k of sides){
   const x=playX+k*.59,z=playZ+1.1,w=.64,h=.42
   body(x,z,w,w,h,null,'furniture')
   seats.push([x,z,w,h])
   pods.push({x,z,w,h,color:k<0?0x297fb7:0xe6812b})
 }
 features.push({kind:'service',name:'Play table',x:playX,z:playZ+2.2,to:[]})
 for(const [a,b] of [[0,-3],[0,-10],[2,-15],[10,-14],[16,-14],[14,-21],[playX,playZ]]){
   piece(a,b,H-.04,.86,.44,.08,wood);lamps.push([a,H-.09,b])
 }
 const plaza=(x,z)=>Math.abs(x)<=4&&z>=0&&z<=8
 if(data.mask){
   const old=data.mask.paving
   data.mask.paving=(a,b)=>plaza(...local(a,b))||old?.(a,b)
 }
 let floor,origin,ground,last=0,grid,initialized=false
 function sync(l){
   const [a,b]=l.at(l.k*(clear/4+(clear/2+.11)*l.slide),track)
   l.x=a;l.z=b
   if(l.group)l.group.position.set(a,0,b)
   if(l.hit){
     const [p,q]=world(a,b)
     l.hit.x=p+origin.x;l.hit.z=q+origin.z
   }
 }
 leaves.forEach(sync)
 function tick(){
   const pos=G.player?.pos
   if(!origin||!pos)return
   const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
   if(dt<.004)return
   last=now
   const [a,b]=local(pos.x-origin.x,pos.z-origin.z)
   for(const l of leaves){
     const open=Math.abs(pos.y-origin.y-floor)<2.6&&Math.hypot(a-l.p.x,b-l.p.z)<3.65
     const next=Math.max(0,Math.min(1,l.slide+(open?1:-1)*dt*3.8))
     if(next!==l.slide){l.slide=next;sync(l)}
   }
 }
 function height(a,b){
   const i=Math.max(0,Math.min(15,Math.floor((a+4)*2))),j=Math.max(0,Math.min(15,Math.floor(b*2)))
   const u=(a+4)*2-i,v=b*2-j,A=grid[j][i],B=grid[j][i+1],C=grid[j+1][i+1],D=grid[j+1][i]
   return u>=v?A*(1-u)+B*(u-v)+C*v:A*(1-v)+D*(v-u)+C*u
 }
 // District wall() creates a grippable 36 cm thick box. Stop the two
 // brick runs at the outer faces of the stone posts. Inside this band
 // the fixed lights, posts, overhead wall and leaves own their contacts.
 const [left,right]=[-outer,outer].map(a=>world(a,0))
 const art={id,door,entryId:id+'-lot',approach:4,pitch:-.12,tickEntry:tick,
   components:[{id:'entry-glass',glass:true,lightSource:false},{id:'children-glass',glass:true,lightSource:false},
     ...lamps.map((position,n)=>({id:'light-'+n,glass:false,lightSource:true,
       light:{position,kind:'lamp',floorId:'1',color:'#ffe7bf',control:'always',groupId:id}}))],
   splitContact(n,emit){
     if(n!==edge)return false
     emit(u,v,...left);emit(...right,x,z);return true
   },
   blockedAt(p,q){
     const [a,b]=local(p,q)
     if(Math.abs(a)>52||Math.abs(b)>75)return false
     tick()
     if(solids.some(([x,z,w,d])=>Math.abs(a-x)<w/2&&Math.abs(b-z)<d/2))return true
     if(leaves.some(l=>Math.abs(a-l.x)<(l.p.side?.035:.6)&&Math.abs(b-l.z)<(l.p.side?.6:.035)))return true
     // Keep the side of each post solid on the plaza as well.
     if(Math.abs(a)>=bay&&Math.abs(a)<=outer&&Math.abs(b+.05)<=.24)return true
     return !locate(a,b)&&inside(a,b)
   },
   walkAt(p,q){
     if(floor==null)return
     const [a,b]=local(p,q)
     if(locate(a,b))return floor
     if(plaza(a,b))return height(a,b)
   },
   mapAt(p,q,y){
     if(floor==null)return
     const [a,b]=local(p,q),r=locate(a,b),feet=y+ground(door.x,door.z)-floor
     if(!r||b>doors[0][1]||feet<-.55||feet>2.65)return
     return {name,plans:[plan],id:'1',room:r.name,x:a,z:b,planAngle:-angle,obstacles,outline:true}
   },
   interior(b,ctx){
     const {store,offset,solid,tri}=ctx
     ground=ctx.ground
     // Sample inside the actual rooms only. No terrain cut across the lot.
     floor=Math.max(b.base,ground(X,Z))+.12
     for(const r of rooms)for(let i=0;i<=r.w;i++)for(let j=0;j<=r.d;j++)
       floor=Math.max(floor,ground(...world(r.x+i,r.z+j))+.12)
     grid=Array.from({length:17},(_,j)=>Array.from({length:17},(_,i)=>{
       const a=i*.5-4,d=j*.5,t=Math.max(d/8,Math.abs(a)-3,0),g=ground(...world(a,d))
       return Math.max(g+.014,floor+(g-floor)*t+.014*t)
     }))
     // Match the entire threshold including the two fixed sidelight bays.
     grid[0].fill(floor)
     function pt(i,j){
       const [p,q]=world(i*.5-4,j*.5)
       return [p,grid[j][i],q]
     }
     for(let j=0;j<16;j++)for(let i=0;i<16;i++){
       const A=pt(i,j),B=pt(i+1,j),C=pt(i+1,j+1),D=pt(i,j+1)
       // Two metres of lighter brick lead to the 2.4 m opening.
       // Colour only: same triangles, no extra step or overlapping plane.
       const course=i>=6&&i<10?['#bb8068','#c68b72','#b47d64']:['#a56450','#a96852','#9d5f4c']
       const color=course[(i+Math.floor(j/2))%3]
       tri(A,D,C,color);tri(A,C,B,color)
     }
     b.doors.push({...door,y:floor})
     if(!store||!offset)return
     origin=offset
     // Re-entering a freshly loaded tile while straddling an opening must
     // not insert a stationary closed contact around the player.
     const pos=G.player?.pos
     if(!initialized&&pos&&Math.abs(pos.y-origin.y-floor)<2.6){
       const [a,d]=local(pos.x-origin.x,pos.z-origin.z)
       for(const l of leaves)if(Math.hypot(a-l.p.x,d-l.p.z)<3.65)l.slide=1
     }
     initialized=true
     function hit(a,b,w,d,lo,hi,kind,extra){
       const [p,q]=world(a,b)
       return store.add(solid(offset.x+p,offset.z+q,w/2,d/2,angle,
         offset.y+floor+lo,offset.y+floor+hi,kind,extra))
     }
     for(const [a,b,w,d,h] of solids)hit(a,b,w,d,0,h,'smooth',{noGrip:true})
     for(const r of rooms){
       const a=r.x+r.w/2,d=r.z+r.d/2
       hit(a,d,r.w,r.d,-.22,0,'roof')
       hit(a,d,r.w,r.d,H,H+.2,'roof')
     }
     for(const k of sides)hit(k*(bay+post/2),-.05,post,.48,-.22,H,'smooth',{noGrip:true})
     for(const p of portals)hit(p.x,p.z,p.side?.24:2*bay,p.side?6:.24,2.69,H,'roof',{noGrip:true})
     // Restore the masonry above the entire bay and the buried plinth.
     // Neither may intrude into the opening at walking height.
     hit(0,-.16,2*outer,.32,H,b.base+b.height-floor,'wall')
     hit(0,-.16,2*outer,.32,-9,-.22,'smooth',{noGrip:true})
     for(const l of leaves){
       l.hit=null;sync(l)
       l.hit=hit(l.x,l.z,l.p.side?.07:1.2,l.p.side?1.2:.07,0,2.69,'smooth',{noGrip:true,sweepRadius:2.7})
       sync(l)
     }
   },
   wall(b,{x,z,u,v,l,wall,box}){
     if(l>.3)box((x+u)/2,wall-.16,(z+v)/2,l,.26,.34,-Math.atan2(v-z,u-x),ivory)
   },
   roof(b,cap,{box}){
     // District retains its roof polygon. Cap the lot-facing parapet.
     const [p,q]=world(3,-.13)
     box(p,cap+.06,q,length,.12,.38,angle,ivory)
   },
   drawElevation(b,{i,top,base,box,parent,T,signs}){
     if(i!==edge)return false
     const y=floor??base+.12
     function put(a,b,h,w,d,t,col){
       const [p,q]=world(a,b)
       box(p,y+h,q,w,t,d,angle,col)
     }
     for(const p of pieces)put(p.x,p.z,p.y,p.w,p.d,p.h,p.color)
     put(3,-.16,-4.61,length,.32,8.78,brick)
     const left=3-length/2,right=3+length/2
     for(const [a,b] of [[left,-4],[4,right]])put((a+b)/2,-.16,1.79,b-a,.32,4.02,brick)
     put(3,-.16,(top-y+H)/2,length,.32,top-y-H,brick)
     put(0,-.15,4.27,8.45,.54,.79,ivory)
     for(let n=0;n<10;n++)put(3,-.003,5+n*.38,length,.018,.016,'#814333')
     for(const k of sides)put(k*(bay+post/2),-.05,H/2,post,.48,H,ivory)
     const [p,q]=world(0,.13)
     signs.push({name:'WELLESLEY FREE LIBRARY',engraved:true,letterHeight:.4,plaque:4.27,
       theme:{tint:ivory},front:{a:p,c:q,nx:s,nz:c,l:7.7}})
     const root=new T.Group()
     root.position.set(X,y,Z);root.rotation.y=angle;parent.add(root)
     // Register only the three actual floor/ceiling pairs. The lot and
     // setbacks outside their union remain exposed, even from indoors.
     const covers=G.sys.rainCovers??=new Map()
     covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,
       bottom:-.22,top:H+.2})))
     const unit=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xaccdd7,transparent:true,
       opacity:.24,depthWrite:false,shininess:40}),rail=new T.MeshLambertMaterial({color:0x643430})
     const glow=new T.MeshBasicMaterial({color:0xffebc9})
     function mesh(owner,x,y,z,w,h,d,m,key){
       const obj=new T.Mesh(unit,m)
       obj.position.set(x,y,z);obj.scale.set(w,h,d);owner.add(obj)
       obj.name=id+'/'+key
       Object.assign(obj.userData,{componentId:obj.name,estimated:true,glass:m===glass,lightSource:m===glow})
       return obj
     }
     const drum=new T.CylinderGeometry(.5,.5,1,24)
     const cloth=new T.MeshLambertMaterial({color:0xffffff})
     const stools=new T.InstancedMesh(drum,cloth,pods.length*3)
     pods.forEach(({x,z,w,h,color},i)=>{
       // Shared height with the seat prompt. A dark recessed foot and
       // welt separate the upholstered cushion from the body.
       const layer=(j,y,r,t,tint)=>{
         stools.setMatrixAt(i*3+j,new T.Matrix4().makeScale(r,t,r).setPosition(x,y,z))
         stools.setColorAt(i*3+j,new T.Color(tint))
       }
       layer(0,.03,w-.09,.06,0x403933)
       layer(1,h/2,w,h-.12,color)
       layer(2,h-.03,w-.014,.06,color)
     })
     Object.assign(stools.userData,{componentId:id+'/play-seats',glass:false,lightSource:false})
     root.add(stools)
     panes.forEach(([a,b,w,d],n)=>mesh(root,a,1.345,b,w,2.69,d,glass,'fixed-'+n))
     leaves.forEach((l,n)=>{
       const g=l.group=new T.Group()
       root.add(g);g.rotation.y=l.p.side?-Math.PI/2:0;sync(l)
       mesh(g,0,1.34,0,1.14,2.54,.028,glass,'leaf-'+n)
       for(const k of sides){
         mesh(g,k*.58,1.34,0,.04,2.68,.066,rail,'stile-'+n+'-'+k)
         mesh(g,0,1.34+k*1.3,0,1.16,.08,.066,rail,'rail-'+n+'-'+k)
       }
     })
     lamps.forEach(([a,h,b],n)=>{
       mesh(root,a,h,b,.78,.02,.38,glow,'light-'+n)
       if(n===0||n===2||n===4||n===6){
         const light=new T.PointLight(0xffe7bf,n===6?14:19,n===6?6:10,2)
         Object.assign(light.userData,{componentId:id+'/light-'+n,glass:false,lightSource:true})
         light.position.set(a,h-.13,b);root.add(light)
       }
     })
     if(origin&&floor!=null){
       const room={get inside(){
         const p=G.player?.pos
         return !!p&&Math.abs(p.y-origin.y-y)<1.1&&locate(...local(p.x-origin.x,p.z-origin.z))===rooms[2]
       }}
       const playArea={get inside(){
         if(!room.inside)return false
         const p=G.player.pos
         return local(p.x-origin.x,p.z-origin.z)[1]>=playZ+.75
       }}
       for(const [a,b,w,h] of seats){
         const [x,z]=world(a,b)
         addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI)
           .scale(new T.Vector3(w/2.78,h/.52,1)).setPosition(x,y,z),origin,b<playZ+2?playArea:room)
       }
     }
     parent.addEventListener('removed',function release(){
       parent.removeEventListener('removed',release)
       covers.delete(root)
       stools.dispose();cloth.dispose();drum.dispose()
       for(const child of root.children)if(child.isLight)child.dispose?.()
       unit.dispose();glass.dispose();rail.dispose();glow.dispose()
     })
     return true
   }
 }
 Object.assign(h,handmade,{name,anchor:door,campusArt:art,height:10.6,levels:2,
   shape:'flat',pitched:false,unknown:false,colour:brick,tile:'#686364'})
}

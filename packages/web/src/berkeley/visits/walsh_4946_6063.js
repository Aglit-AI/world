// map-ref: wellesley-walsh-alumnae-hall • 4946/6063 • north arrival
// https://www.fisherdachs.com/portfolio/wellesley-college-barstow-stage-at-alumnae-hall/
// https://sladenfeinstein.com/index.php/projects/details/wellesley-college
// College Access Map 2026 B/C2, Davis circle. Ground floor only.
// The glassed-in arcade opens onto the inner lobby. Audience to apron only. No backstage or
// lower ballroom route. Bay spacing, seats, door operation and depth fitted.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='wellesley-walsh-alumnae-hall',name='Diana Chapman Walsh Alumnae Hall'
const stone='#d9c5a7',brick='#8b4937',wood='#824930',brass='#9f743d',green='#394b47'
const H=5.1,B=15.5,D=7,track=-.63,gap=1.12,sides=[-1,1]
export function apply(data,frame,key,i,j){
 if(i!==4946||j!==6063)return
 const [a,b]=frame.position(42.2948221,-71.31002155)
 const found=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.authored||h.protected||h.campusArt||h.model||h.profile||h.lift||h.part||h.tiered||h.residence||h.rim?.length!==1)continue
   const r=h.rim[0]
   if(r.length!==14)continue
   const edge=r.findIndex(([x,z],k)=>{
     const [u,v]=r[(k+1)%14]
     return Math.hypot((x+u)/2-a,(z+v)/2-b)<.65&&Math.abs(x-u+31.36)<.45&&Math.abs(v-z-7.95)<.45
   })
   if(edge!==-1)found.push({h,r,edge})
 }
 if(found.length!==1)return
 const {h,r,edge}=found[0],[x,z]=r[edge],[u,v]=r[(edge+1)%14]
 const X=(x+u)/2,Z=(z+v)/2,L=Math.hypot(x-u,z-v),C=(x-u)/L,S=(v-z)/L,yaw=Math.atan2(S,C)
 const at=(a,d)=>[X+a*C+d*S,Z-a*S+d*C],local=(p,q)=>[(p-X)*C-(q-Z)*S,(p-X)*S+(q-Z)*C]
 for(const [k,A,F] of [[3,-23.9,-3.51],[4,-23.89,-34.05],[9,27.76,-29.83],[13,15.85,-3.11]]){
   const [s,t]=local(...r[(edge+k)%14])
   if(Math.hypot(s-A,t-F)>.55)return
 }
 // The fixed 2.24 m opening is unchanged. Park each 1.12 m panel
 // behind its guard with > one standard body diameter between end poses.
 const travel=1.96,pocket=travel+.07,railSpan=2*(gap+pocket),skin=.036
 const door={id:id+'-north',x:X,z:Z,width:2*gap,length:2*gap,normal:yaw,primary:true,thresholdDepth:4}
 // Fisher Dachs: level lobby corridor and staggered auditorium seating.
 // Opening, rake, row pitch and proscenium profile are fitted.
 const bay=10.5,run=16,mid=-D-run/2,end=-D-run,portal=1.1
 // Re-raked orchestra approximated by four shallow drops. Each
 // tread carries a whole row and the aisle in front of that row.
 const decks=[[ -D,-13,0 ],[-13,-14.9,-.08],[-14.9,-16.8,-.16],
   [-16.8,-18.7,-.24],[-18.7,end,-.32]]
 const grade=d=>d>=-13?0:d>=-14.9?-.08:d>=-16.8?-.16:d>=-18.7?-.24:-.32
 // Inferred side gallery section. Keep the stair outside the
 // orchestra footprint so even a height-free query has one answer.
 const rise=3.24,high=7.35,sx=12.96,half=1.12,foot=-7.6,head=-13.6,far=-20.6
 const inFlight=(a,d)=>Math.abs(a-sx)<=half&&d< -D&&d>=head
 const onDeck=(a,d)=>a>=10.7&&a<=15&&d<=head&&d>=far
 const stepAt=d=>rise*Math.min(18,Math.max(0,Math.ceil((foot-d)*3)))/18
 // Fitted balcony over the rear orchestra. At the side join the
 // existing .20 m dividing wall is capped at the same walking height.
 const rear=-7.2,front=-15.8,depth=rear-front,center=(rear+front)/2
 const overRows=(a,d)=>Math.abs(a)<=bay&&d>=front&&d<=rear
 const join=(a,d)=>a>bay&&a<10.7&&d>=front&&d<=head
 // The legacy 2-D probes carry no floor. Only follow a guest already
 // on the upper level for nearby queries. Distant probes stay downstairs.
 function upstairs(a,d){
   if(onDeck(a,d))return true
   if(!join(a,d)&&!overRows(a,d))return false
   const p=G.player?.pos
   if(!p||!origin||floor==null||p.y-origin.y-floor<rise-.24||
      p.y-origin.y-floor>rise+2.2)return false
   const [u,v]=local(p.x-origin.x,p.z-origin.z)
   return (u-a)**2+(v-d)**2<16
 }
 const stairs=id+'-balcony-stair',upperChairs=[],upperStops=[]
 const rooms=[{name:'North arcade',kind:'hall',x:-B,z:-3.3,w:2*B,d:3.3},
  {name:'Auditorium foyer 200A',kind:'room',x:-B,z:-D,w:2*B,d:D-3.3},
  {name:'Auditorium 201',kind:'room',x:-bay,z:end,w:2*bay,d:run,
   estimated:true,confidence:'inferred',source:'https://www.fisherdachs.com/portfolio/wellesley-college-barstow-stage-at-alumnae-hall/'}]
 const inside=(a,d)=>join(a,d)||inFlight(a,d)||onDeck(a,d)||d<=0&&(d>=-D?Math.abs(a)<=B:d>=end&&Math.abs(a)<=bay)
 const paved=(a,d)=>Math.abs(a)<=3&&d>=0&&d<=4
 const doors=[[0,track,2*gap,0]],windows=[],furniture=[],obstacles=[],fixed=[],parts=[],glass=[],lamps=[]
 const plan={building:id,revision:7,id:'1',floorLabel:'Main floor',partial:true,estimated:true,y:0,
  rooms,doors,windows,furniture,features:[{id:door.id,kind:'exit',name:'North entrance',publicEntry:true,outdoors:true,x:0,z:track,to:[]}]}
 const put=(a,y,d,w,r,t,color)=>parts.push([a,y,d,w,r,t,color])
 function stop(a,d,w,t,lo,hi,kind='wall'){
   fixed.push([a,d,w,t,lo,hi,kind])
   if(lo<2)obstacles.push([a,lo,d,w,hi-lo,t])
 }
 function wall(a,d,w,t,color){
   put(a,H/2,d,w,H,t,color);stop(a,d,w,t,0,H)
 }
 doors.push([0,-D,2*portal,0],[sx,-D,2*half,0])
 rooms.push({kind:'stairs',name:'Balcony stair',estimated:true,x:sx-half,z:head,w:2*half,d:-D-head})
 plan.features.push({kind:'stairs',id:stairs,name:'Balcony',x:sx,z:foot+.2,to:['2'],estimated:true})
 for(const k of sides){
   const width=B+.2-portal
   const u=k*(portal+width/2)
   for(const [l,r] of k<0?[[-B-.2,-portal]]:[[portal,sx-half],[sx+half,B+.2]]){
     put((l+r)/2,high/2,-D-.1,r-l,high,.2,'#ddb477')
     stop((l+r)/2,-D-.1,r-l,.2,0,high,'smooth')
   }
   put(k*(portal+.055),1.4,-D-.1,.11,2.8,.24,wood)
   put(k*(portal+.018),1.4,-D-.1,.036,2.8,.25,brass)
   const side=(z,t,h)=>{
     put(k*(bay+.1),(h-.4)/2,z,.2,h+.4,t,'#e1bc7d')
     stop(k*(bay+.1),z,.2,t,-.4,h,'smooth')
   }
   if(k<0)side(mid-.1,run-.2,high)
   else{
     side(-10.4,6.4,high)
     side(-17.1,7,rise)
     side(-21.8,2.4,high)
   }
   for(const h of [.16,1.04])put(k*(bay-.025),h,mid-.1,.05,.095,run-.2,wood)
   for(let j=0;j<5;j++)put(k*(bay-.025),.59,-D-.74-j*1.15,.05,.76,.064,wood)
 }
 put(0,(high+H)/2,-D-.1,2*portal,high-H,.2,wood)
 put(0,(H+2.8)/2,-D-.1,2*portal,H-2.8,.2,wood)
 stop(0,-D-.1,2*portal,.2,2.8,H,'roof')
 put(0,.002,-D,2*portal,.004,.12,brass)
 // Audience-side limit at the lip of Barstow Stage. No route
 // through the curtain. The cross aisle stays level across both banks.
 const lip=grade(end),deck=.52,back=end-1.2
 put(0,(deck+lip)/2,end-.6,2*bay,deck-lip,1.2,wood)
 stop(0,end-.6,2*bay,1.2,lip,H,'smooth')
 put(0,deck-.04,end+.008,2*bay,.08,.016,'#bc874b')
 for(let j=-10;j<=10;j++)put(j*.59,.06,end+.006,.038,.61,.012,brass)
 put(0,(H+deck)/2,back,2*bay,H-deck,.12,'#4d2130')
 for(let j=-21;j<=21;j++)put(j*.25,(H+deck)/2,back+.12,.15,H-deck,.13,'#84293a')
 put(0,(high+H)/2,end-.1,2*bay,high-H,.2,stone)
 put(0,H+.1,end-.6,2*bay,.2,1.2,stone)
 for(const k of sides){
   put(k*7.89,(H+deck)/2,end-.6,5.22,H-deck,1.2,'#ecc686')
   for(const a of [5.36,5.52,6.27])put(k*a,2.42,end+.024,.075,3.8,.048,brass)
   for(const y of [.68,4.23])put(k*5.89,y,end+.035,1.22,.24,.07,stone)
   for(let n=0;n<4;n++){
     const d=-14.1-2.3*n
     for(const h of [1.36,3.05])put(k*(bay-.03),h,d,.06,.048,2.08,stone)
     for(const j of sides)put(k*(bay-.03),2.205,d+j*1.02,.06,1.67,.045,stone)
   }
 }
 put(0,4.71,end-.59,10.56,.78,1.18,'#e7c88e')
 for(const y of [4.36,4.49])put(0,y,end+.025,10.56,.055,.05,brass)
 plan.features.push({id:id+'-barstow',kind:'service',name:'Barstow Stage',
   x:0,z:end+1.1,to:[],estimated:true})
 // Clear soffit above the foyer opening and a single flight to
 // the return landing. No overhead slab across the climbing path.
 put(sx,(high+2.8)/2,-D-.1,half*2,high-2.8,.2,wood)
 stop(sx,-D-.1,half*2,.2,2.8,high,'roof')
 put(sx,.002,-D,half*2,.004,.11,brass)
 for(const k of sides){
   const a=sx+k*(half+.08)
   put(a,high/2,-10.4,.16,high,6.4,stone)
   stop(a,-10.4,.16,6.4,0,high,'smooth')
   for(const [l,r] of [[10.7,sx-half],[sx+half,15]]){
     if(k<0)break
     put((l+r)/2,(rise+high)/2,head+.08,r-l,high-rise,.16,stone)
     stop((l+r)/2,head+.08,r-l,.16,rise,high,'smooth')
   }
 }
 const slab=(a,d,w,t,h)=>{
   put(a,h-.11,d,w,.22,t,'#7e4140')
   fixed.push([a,d,w,t,h-.22,h,'roof'])
 }
 slab(sx,-7.3,2*half,.6,0)
 for(let n=0;n<18;n++){
   const d=foot-(n+.5)/3,h=stepAt(d)
   slab(sx,d,half*2,1/3,h)
   put(sx,h+.002,d+.14,half*2,.004,.036,brass)
   for(const k of sides){
     put(sx+k*(half-.045),h+.025,d,.09,.05,1/3,wood)
     put(sx+k*(half-.045),h+.47,d,.04,.92,.04,brass)
   }
 }
 slab(12.85,-17.1,4.3,7,rise)
 for(const k of sides){
   const a=sx+k*(half-.045)
   put(a,rise+1.02,head-.18,.09,.07,.36,wood)
   put(a,rise+.51,head-.32,.05,1.02,.05,brass)
   put(a,1.02,foot+.17,.09,.07,.34,wood)
   put(a,.51,foot+.30,.05,1.02,.05,brass)
   stop(a,head-.18,.09,.36,rise,rise+1.06,'smooth')
   upperStops.push([a,rise,head-.18,.09,1.06,.36])
   stop(a,foot+.17,.09,.34,0,1.06,'smooth')
 }
 for(const d of [head-.09,head-.21])put(sx,rise+.003,d,1.98,.006,.045,brass)
 put(10.6,rise+.003,(head+front)/2,.11,.006,head-front,brass)
 slab(sx,-10.3,half*2,6.6,high+.22)
 slab(12.85,-17.1,4.3,7,high+.22)
 function gallerySolid(a,d,w,t,h,color){
   put(a,rise+h/2,d,w,h,t,color)
   stop(a,d,w,t,rise,rise+h,'smooth')
   upperStops.push([a,rise,d,w,h,t])
 }
 gallerySolid(15.08,-17.1,.16,7,high-rise,'#deb879')
 gallerySolid(12.85,far-.08,4.3,.16,high-rise,wood)
 // Keep the 2.20 m top landing clear right through to the cross aisle.
 const railLength=front-far,railZ=(front+far)/2
 gallerySolid(10.74,railZ,.08,railLength,.45,wood)
 put(10.74,rise+1.03,railZ,.11,.08,railLength,brass)
 for(let j=0;j<24;j++)put(10.74,rise+.72,front-.1-j*.2,.024,.54,.024,brass)
 stop(10.74,railZ,.1,railLength,rise+.45,rise+1.08,'smooth')
 fixed.push([0,center,2*bay,depth,rise-.22,rise,'roof'])
 gallerySolid(0,front+.065,2*bay,.13,.52,wood)
 put(0,rise+1.03,front+.065,2*bay,.13,.13,brass)
 stop(0,front+.065,2*bay,.13,rise+.52,rise+1.10,'smooth')
 for(let i=0;i<84;i++)put(-bay+.125+i*.25,rise+.74,front+.065,.026,.45,.026,brass)
 put(0,rise-.11,front-.02,2*bay,.18,.04,wood)
 put(0,rise-.04,front-.045,2*bay,.024,.012,brass)
 for(const d of [-16.35,-17.27,-18.19,-19.11]){
   const a=13.04
   upperChairs.push([a,d,.64,.7])
   upperStops.push([a,rise,d,.64,1.02,.7])
   stop(a,d,.64,.7,rise,rise+1.02,'smooth')
   put(a,rise+.2,d,.34,.4,.38,wood)
   put(a-.05,rise+.43,d,.52,.1,.59,'#984846')
   put(a+.26,rise+.67,d,.12,.62,.60,'#79353a')
   put(a+.26,rise+1,d,.13,.04,.62,wood)
   for(const k of sides){
     put(a,rise+.36,d+k*.32,.12,.60,.05,wood)
     put(a,rise+.66,d+k*.32,.48,.05,.06,brass)
   }
 }
 for(const d of [-20.95])put(0,(H+high)/2,d,.036,high-H,.036,brass)
 lamps.push([14.72,-17.5],[sx,-10.7])
 for(const [a,d] of lamps)put(a,high-.34,d,.036,.68,.036,brass)
 const rows201=[],rearSeats=[]
 for(const k of sides)for(let row=0;row<6;row++)for(let i=0;i<7;i++){
   const a=k*((i<4?1.72+.78*i:7.12+.78*(i-4))+.18*(row%2))
   const d=row<2?-9.3-1.9*row:-13.65-1.9*(row-2),g=grade(d)
   rows201.push([a,d,g])
   furniture.push([a,d,.7,.64])
   chair201(a,d,g)
 }
 function chair201(a,d,g){
   stop(a,d,.7,.64,g,g+1.02,'smooth')
   put(a,g+.2,d,.38,.4,.36,'#433736')
   put(a,g+.43,d-.05,.59,.1,.52,'#974641')
   put(a,g+.67,d+.26,.6,.62,.12,'#783431')
   put(a,g+1,d+.26,.62,.04,.13,wood)
   for(const j of sides){
     put(a+j*.32,g+.36,d,.05,.60,.12,wood)
     put(a+j*.32,g+.66,d,.06,.05,.48,'#976343')
   }
 }
 // Two four-seat blocks each side of a central and two lateral aisles.
 for(const k of sides)for(let j=0;j<3;j++)for(let n=0;n<8;n++){
   const a=k*((n<4?1.65+.79*n:6.65+.79*(n-4))+.14*(j%2))
   const d=-9.25-j*1.9
   rearSeats.push([a,d,.7,.64])
   upperStops.push([a,rise,d,.7,1.02,.64])
   rows201.push([a,d,rise])
   chair201(a,d,rise)
 }
 for(const [seat,key,label] of [[rows201[42],'201-aisle','Auditorium seating'],
   [rows201[35],'201-front','Front row'],[rows201[60],'201-side','Side seating']]){
   plan.features.push({id:id+'-'+key,kind:'service',name:label,
     x:seat[0],z:seat[1]-.95,to:[],estimated:true})
 }
 // Existing rear pendant plus an orchestra chandelier with a
 // registered central emitter and brass tiers below the cornice.
 lamps.push([0,-10],[0,-20.95],[-5.4,-12.4],[5.4,-12.4])
 for(const h of [high-.68,high-1.15])put(0,h,-10,.42,.05,.42,brass)
 put(0,high-.34,-10,.036,.68,.036,brass)
 put(0,H-.34,-20.95,.036,.68,.036,brass)
 for(const w of [.92,.62]){
   const h=w>.8?H-.74:H-1.14
   for(const k of sides){
     put(k*w/2,h,-20.95,.04,.06,w,brass)
     put(0,h,-20.95+k*w/2,w,.06,.04,brass)
   }
 }

 for(const k of sides)wall(k*(B+.1),-D/2,.2,D,stone)
 const pitch=4.32,R=1.54,spring=2.95
 // North limestone arcade and the earlier inner line of piers.
 for(let n=-3;n<=3;n++){
   const a=n*pitch
   doors.push([a,-3.3,2*R,0])
   for(const d of [-.24,-3.3]){
     const t=d===-.24?.48:.42
     stop(a,d,2*R,t,spring,H,'roof')
     for(const k of sides){
       put(a+k*(R+.08),spring/2,d,.16,spring,t+.04,stone)
       put(a+k*(R+.13),.18,d,.26,.36,t+.12,'#c4ac89')
       put(a+k*(R+.13),spring-.08,d,.26,.16,t+.12,stone)
     }
   }
   if(n){
     glass.push([a,spring/2,-.2,2*R,spring])
     stop(a,-.2,2*R,.12,0,spring)
     windows.push({x:a,z:-.2,width:2*R})
     put(a,spring/2,-.2,.065,spring,.105,brass)
     put(a,.11,-.2,2*R,.22,.14,stone)
   }else{
     for(const k of sides){
       const m=k*(gap+R)/2
       glass.push([m,spring/2,-.2,R-gap,spring])
       stop(m,-.2,R-gap,.14,0,spring,'smooth')
       put(k*(gap+.034),spring/2,-.2,.068,spring,.14,brass)
       // Guard the opening sweep on its room side. The clear fixed screen
       // and the limestone return leave no occupiable pocket behind a leaf.
       glass.push([k*(gap+pocket/2),1.25,-.745,pocket,2.5])
       stop(k*(gap+pocket/2),-.745,pocket,.078,0,2.5,'smooth')
       put(k*(gap+.025),1.25,-.745,.05,2.5,.078,brass)
       put(k*(gap+pocket-.025),1.25,-.745,.05,2.5,.078,brass)
       windows.push({x:m,z:-.2,width:R-gap})
     }
     put(0,2.55,-.2,2*gap,.1,.14,brass)
     glass.push([0,2.775,-.2,2*gap,.35])
     stop(0,-.2,2*gap,.14,2.5,spring,'roof')
     put(0,2.56,track,railSpan,.12,.14,brass)
     stop(0,track,railSpan,.14,2.5,2.62,'roof')
   }
   put(a,spring,-.2,2*R,.1,.14,brass)
   if(n%2===0){
     lamps.push([a,-1.73],[a,-4.96])
     for(const d of [-1.73,-4.96]){
       put(a,H-.34,d,.032,.68,.032,brass)
       for(const y of [H-.68,H-1.15])put(a,y,d,.35,.05,.35,brass)
       for(const k of sides)for(const l of sides)put(a+k*.143,H-.915,d+l*.143,.022,.47,.022,brass)
     }
   }
 }
 for(let n=-4;n<=3;n++){
   const lo=n===-4?-L/2:n*pitch+R,hi=n===3?L/2:(n+1)*pitch-R
   for(const d of [-.24,-3.3]){
     const w=hi-lo,t=d===-.24?.48:.42
     wall((lo+hi)/2,d,w,t,d===-.24?brick:stone)
     if(d===-.24)for(let j=1;j<24;j++)put((lo+hi)/2,j*.21,.005,w-.32,.012,.012,'#bb8060')
   }
 }
 const seats=[-2,-1,1,2].map(n=>[pitch*n,-6.48,1.86,.5])
 for(const [a,d,w,t] of seats){
   furniture.push([a,d,w,t]);stop(a,d,w,t,0,.46)
   for(const k of sides)put(a+k*.71,.19,d,.09,.38,.44,wood)
   for(let n=-1;n<=1;n++)put(a,.42,d+n*.167,w,.08,.166,wood)
 }
 for(let n=-12;n<=12;n++)put(n*1.2,.002,-3.5,.012,.004,7,'#bfb7a9')
 for(const d of [-.91,-2.81,-3.81,-5.93])put(0,.003,d,2*B,.006,.078,green)
 // Register the standing side of the first bench in the right-hand bay.
 const [seatX,seatZ]=seats[2]
 plan.features.push({id:id+'-foyer-seating',kind:'service',name:'Foyer seating',
   x:seatX,z:seatZ+1.18,to:[],estimated:true})
 plan.doorIds=doors.map((_,i)=>i===0?door.id:'')
 const leaves=sides.map(k=>{
   const obstacle=[k*gap/2,0,track,gap,2.5,2*skin]
   const index=obstacles.length
   obstacles.push(obstacle)
   return {k,obstacle,index}
 })
 const mounted=new WeakMap()
 let floor,origin,grid,terrain,slide=0,last=0
 // Work in the very same frame as both leaf meshes and store contacts.
 function occupant(){
   const player=G.player,p=player?.pos
   if(!origin||!p)return null
   const y=p.y-origin.y-floor
   if(y>2.5||y+(player.shape?.height??1.85)<0)return null
   const [a,d]=local(p.x-origin.x,p.z-origin.z)
   return {a,d,r:player.shape?.r??.4}
 }
 function nearby(p){
   return p&&Math.abs(p.a)<gap+pocket+p.r+.5&&Math.abs(p.d-track)<3.35
 }
 // In mirrored leaf coordinates the union over a translation is exactly
 // [min offset, max offset + panel width] × [track-skin, track+skin].
 // A zero-length sweep is a stationary pose, used only during binding.
 function clear(p,from,to){
   if(!p)return true
   const low=travel*Math.min(from,to),high=travel*Math.max(from,to)+gap
   const dz=Math.max(0,Math.abs(p.d-track)-skin)
   for(const k of sides){
     const x=p.a*k,dx=Math.max(0,low-x,x-high)
     if(dx*dx+dz*dz+1e-8<p.r*p.r)return false
   }
   return true
 }
 function sync(l){
   const a=l.k*(gap/2+slide*travel)
   l.obstacle[0]=a
   mapStops[l.index][0]=a
   if(l.node)l.node.position.x=a
   if(l.hit){
     const [p,q]=at(a,track)
     l.hit.x=p+origin.x;l.hit.z=q+origin.z
   }
 }
 function tickEntry(){
   if(!origin)return
   const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
   if(dt<.003)return
   last=now
   const p=occupant(),goal=nearby(p)?1:0
   if(slide===goal||!clear(p,slide,goal))return
   // Limit linear travel even after a stalled frame or reversal.
   const delta=dt*(goal?4.7:2.35)/travel
   slide=goal?Math.min(1,slide+delta):Math.max(0,slide-delta)
   leaves.forEach(sync)
 }
 function level(a,d){
   const i=Math.min(11,Math.max(0,Math.floor((a+3)*2))),j=Math.min(7,Math.max(0,Math.floor(d*2)))
   const u=2*(a+3)-i,v=d*2-j,A=grid[j][i],B=grid[j][i+1],C=grid[j+1][i+1],D=grid[j+1][i]
   return u>=v?A*(1-u)+B*(u-v)+C*v:A*(1-v)+D*(v-u)+C*u
 }
 // The shared frontage renderer places window ink at -1.
 const shift=-.8,mark=p=>({...p,z:p.z+shift}),rect=([x,z,w,t])=>[x,z+shift,w,t]
 const shown={...plan,rooms:rooms.map(mark),doors:doors.map(rect),windows:windows.map(mark),
   furniture:furniture.map(rect),features:plan.features.map(mark)}
 const balcony={building:id,id:'2',revision:7,y:rise,floorLabel:'Balcony',estimated:true,partial:true,
   rooms:[{x:-bay,z:front,w:2*bay,d:depth,name:'Rear balcony',kind:'room',estimated:true,
     confidence:'inferred',source:'https://www1.wellesley.edu/sites/default/files/assets/departments/facilities/files/1998_landscape_master_planpt2.pdf',
     visitRings:[[[-bay,front+shift],[10.7,front+shift],[10.7,head+shift],
       [bay,head+shift],[bay,rear+shift],[-bay,rear+shift]]]},
     {x:10.7,z:far,w:4.3,d:7,name:'Balcony',kind:'room'},
     {x:sx-half,z:head,w:2*half,d:-D-head,name:'Balcony stair',kind:'stairs'}].map(mark),
   doors:[[sx,head,2*half,0],[10.7,(head+front)/2,0,head-front]].map(rect),
   windows:[],furniture:upperChairs.concat(rearSeats).map(rect),
   features:[{kind:'stairs',name:'Main floor',id:stairs,x:sx,z:head-.6,to:['1']},
     {kind:'service',name:'Rear balcony seating',id:id+'-rear-seats',
       x:rearSeats[40][0],z:rearSeats[40][1]-1.05,to:[],estimated:true},
     {kind:'service',name:'Balcony seating',id:id+'-gallery',x:12,z:-16.35,to:[]}].map(mark)}
 const plans=[shown,balcony]
 const allStops=upperStops.map(([x,y,z,w,h,t])=>[x,y,z+shift,w,h,t])
 const mapStops=obstacles.map(([x,y,z,w,h,t])=>[x,y,z+shift,w,h,t]).concat(allStops)
 const lampHeight=(a,d)=>d===-12.4?rise-.31:(a>12&&d< -7||d===-10?high:H)-.915
 const art={id,name,door,plans,components:lamps.map(([x,z],n)=>({
     id:'lantern-'+n,glass:false,lightSource:true,light:{position:[x,lampHeight(x,z),z],floorId:z===-10||z< -13&&x>12?'2':'1',kind:'lamp',control:'always',groupId:id,color:'#ffdfad'}})),
   entryId:door.id,approach:4,pitch:-.06,tickEntry,
   splitContact(n){return n===edge},
   paved(p,q){return paved(...local(p,q))},
   blockedAt(p,q){
     const [a,d]=local(p,q)
     if(!inside(a,d)){
       if(d>=0||d< -40||Math.abs(a)>32)return false
       let inRing=false
       for(let n=0,k=r.length-1;n<r.length;k=n++){
         const [x,z]=r[n],[u,v]=r[k]
         if((z>q)!==(v>q)&&p<x+(u-x)*(q-z)/(v-z))inRing=!inRing
       }
       return inRing
     }
     if(upstairs(a,d))return upperStops.some(([x,,z,w,,t])=>Math.abs(a-x)<=w/2&&Math.abs(d-z)<=t/2)
     return obstacles.some(([x,,z,w,,t])=>Math.abs(a-x)<=w/2&&Math.abs(d-z)<=t/2)
   },
   walkAt(p,q){
     if(floor==null)return
     const [a,d]=local(p,q)
     if(upstairs(a,d))return floor+rise
     if(inFlight(a,d))return floor+stepAt(d)
     if(inside(a,d))return floor+grade(d)
     if(paved(a,d))return level(a,d)
   },
   mapAt(p,q,y){
     if(floor==null||!Number.isFinite(y))return
     const [a,d]=local(p,q),feet=y+terrain(X,Z)-floor-grade(d)
     const isRear=(overRows(a,d)||join(a,d))&&Math.abs(y+terrain(X,Z)-floor-rise)<=.85
     if(isRear||onDeck(a,d)||inFlight(a,d)){
       const up=isRear||onDeck(a,d),height=up?rise:stepAt(d)
       if(Math.abs(y+terrain(X,Z)-floor-height)>.85)return
       return {id:up?'2':'1',name,plans,room:isRear?'Rear balcony':up?'Balcony':'Balcony stair',
         obstacles:mapStops,x:a,z:d+shift,planAngle:-yaw,outline:true}
     }
     if(!inside(a,d)||d>track||feet<-.55||feet>2.6)return
     return {id:'1',name,plans,room:rooms[d< -D?2:d< -3.3?1:0].name,obstacles:mapStops,x:a,z:d+shift,planAngle:-yaw,outline:true}
   },
   interior(b,{ground,store,offset,solid,tri}){
     const sample=(a,d)=>ground(...at(a,d))
     let sill=sample(0,0)+.06
     for(let a=-B;a<=B;a+=.5)for(let d=-D;d<=0;d+=.5)sill=Math.max(sill,sample(a,d)+.04)
     for(let a=-bay;a<=bay;a+=.5)for(let d=end;d< -D;d+=.5)sill=Math.max(sill,sample(a,d)+.04-grade(d-.25))
     for(let a=sx-half;a<=sx+half+.01;a+=.32)for(let n=0;n<=22;n++){
       const d=-D-n*.3
       sill=Math.max(sill,sample(a,d)+.05-stepAt(d+.17))
     }
     for(let a=10.7;a<=15.01;a+=.43)for(let d=far;d<=head+.01;d+=.5)
       sill=Math.max(sill,sample(a,d)+.05-rise)
     const rows=Array.from({length:9},(_,j)=>Array.from({length:13},(_,i)=>{
       const g=sample(i/2-3,j/2)+.014
       return j?Math.max(g,sill+(g-sill)*j/8):sill
     }))
     const point=(i,j)=>{const [p,q]=at(i/2-3,j/2);return [p,rows[j][i],q]}
     for(let j=0;j<8;j++)for(let i=0;i<12;i++){
       const A=point(i,j),B=point(i+1,j),C=point(i+1,j+1),D=point(i,j+1),tone=(i+j)%2?'#bcafa1':'#c4b6a6'
       tri(A,D,C,tone);tri(A,C,B,tone)
     }
     b.doors.push({...door,y:sill})
     if(!store||!offset)return
     mounted.set(b,offset)
     origin=offset;floor=sill;terrain=ground;grid=rows;door.y=floor
     function hit(a,d,w,t,lo,hi,kind,extra){
       const [p,q]=at(a,d)
       return store.add(solid(offset.x+p,offset.z+q,w/2,t/2,yaw,offset.y+floor+lo,offset.y+floor+hi,kind,extra))
     }
     for(const [a,d,w,t,lo,hi,k] of fixed)hit(a,d,w,t,lo,hi,k,k==='smooth'?{noGrip:true}:undefined)
     hit(0,-D/2,2*B,D,-.22,0,'roof')
     hit(0,-D/2,2*B,D,H,H+.2,'roof')
     for(const [hi,lo,g] of decks)hit(0,(hi+lo)/2,2*bay,hi-lo,g-.22,g,'roof')
     hit(0,mid,2*bay,run,high,high+.2,'roof')
     hit(0,-.22,L,.44,H,b.base+b.height-floor,'wall')
     hit(0,-.22,L,.44,-9,-.22,'wall')
     // Preserve a clear partial pose. If the old pose would spawn a
     // panel on the guest, choose a clear stationary endpoint BEFORE
     // creating contacts. Never force an open pose into the side pocket.
     const guest=occupant()
     if(!clear(guest,slide,slide)){
       if(clear(guest,1,1))slide=1
       else if(clear(guest,0,0))slide=0
     }
     last=performance.now()
     for(const l of leaves){
       l.hit=null;sync(l)
       l.hit=hit(l.obstacle[0],track,gap,2*skin,0,2.5,'smooth',{noGrip:true,sweepRadius:travel+gap/2+.1})
     }
   },
   wall(b,{x,z,u,v,l,wall,box}){
     if(l>1)box((x+u)/2,wall-.23,(z+v)/2,l,.32,.38,-Math.atan2(v-z,u-x),stone)
   },
   roof(){return null},
   drawElevation(b,{i,box,parent,T,base,top}){
     if(i!==edge)return false
     const y=floor??(base+.16)
     function block(a,h,d,w,r,t,color){
       const [p,q]=at(a,d)
       box(p,y+h,q,w,r,t,yaw,color)
     }
     block(0,-4.61,-.23,L,8.78,.46,brick)
     block(0,H+.1,-D/2,2*B,.2,D,stone)
     block(0,high+.1,mid,2*bay,.2,run,stone)
     const upper=top-y-H
     if(upper>0)block(0,H+upper/2,-.24,L,upper,.48,brick)
     for(const k of [H+.08,H+.33])block(0,k,.04,L,.15,.24,stone)
     for(const p of parts)block(...p)
     const root=new T.Group()
     root.position.set(X,y,Z);root.rotation.y=yaw;parent.add(root)
     const unit=new T.BoxGeometry(),pane=new T.MeshPhongMaterial({color:0xb9d3d5,transparent:true,opacity:.21,depthWrite:false,shininess:55,side:T.DoubleSide})
     const metal=new T.MeshLambertMaterial({color:brass}),trim=new T.MeshLambertMaterial({color:stone})
     const glow=new T.MeshBasicMaterial({color:0xffe4ad})
     function add(owner,g,m,a,h,d,k){
       const obj=new T.Mesh(g,m)
       obj.position.set(a,h,d);owner.add(obj)
       Object.assign(obj.userData,{componentId:id+'/'+k,glass:m===pane,lightSource:m===glow,estimated:true})
       return obj
     }
     function cub(owner,m,a,h,d,w,r,t,k){
       const mesh=add(owner,unit,m,a,h,d,k)
       mesh.scale.set(w,r,t)
       return mesh
     }
     for(const k of sides){
       const rail=cub(root,metal,sx+k*(half-.045),rise/2+1.02,(foot+head)/2,
         .09,.07,Math.hypot(foot-head,rise),'return-rail-'+k)
       rail.rotation.x=Math.atan2(rise,foot-head)
     }
     // Fitted light stone aggregate between the existing dark inlays.
     // Top UV spans 31 x 7 metres. Keep the original slab at y=0.
     const pixels=new Uint8Array(128*128*4)
     let grain=890
     for(let k=0;k<pixels.length;k+=4){
       grain=(Math.imul(grain,1664525)+1013904223)>>>0
       const tone=grain>>>24,shade=tone<8?160:225+(tone%31)
       pixels[k]=pixels[k+1]=pixels[k+2]=shade
       pixels[k+3]=255
     }
     const aggregate=new T.DataTexture(pixels,128,128)
     aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping
     aggregate.repeat.set(B,D/2)
     aggregate.generateMipmaps=true
     aggregate.minFilter=T.LinearMipmapLinearFilter
     aggregate.magFilter=T.LinearFilter
     aggregate.needsUpdate=true
     const paving=new T.MeshLambertMaterial({color:0xd4cbb8,map:aggregate})
     cub(root,paving,0,-.11,-D/2,2*B,.22,D,'foyer-stone')
     const weave=aggregate.clone()
     weave.repeat.set(bay,1)
     weave.needsUpdate=true
     const carpet=new T.MeshLambertMaterial({color:0x743e3d,map:weave})
     cub(root,carpet,0,rise-.11,center,2*bay,.22,depth,'rear-gallery-carpet')
     for(const [hi,lo,g] of decks){
       cub(root,carpet,0,g-.11,(hi+lo)/2,2*bay,.22,hi-lo,'201-carpet-'+hi)
       if(hi!==-D)for(const k of sides)
         cub(root,metal,k*1.05,g+.003,hi-.065,.085,.006,.095,'aisle-stud-'+k+'-'+hi)
     }
     // Solid spandrel above a true semicircular void. No wall across a light.
     const shape=new T.Shape()
     shape.moveTo(-R,0);shape.absarc(0,0,R,Math.PI,0,true)
     shape.lineTo(R,H-spring);shape.lineTo(-R,H-spring);shape.closePath()
     const arch=new T.ExtrudeGeometry(shape,{depth:.42,bevelEnabled:false,curveSegments:16})
     const fan=new T.CircleGeometry(R,32,0,Math.PI)
     for(let n=-3;n<=3;n++){
       const a=n*pitch
       for(const d of [-.24,-3.3])add(root,arch,trim,a,spring,d-.21,'arch-'+n+'-'+d)
       add(root,fan,pane,a,spring,-.2,'fanlight-'+n)
       for(const k of [-1,0,1]){
         const q=k*Math.PI/4
         cub(root,metal,a+R*.5*Math.sin(q),spring+R*.5*Math.cos(q),-.2,.044,R,.075,'bar-'+n+'-'+k).rotation.z=-q
       }
     }
     glass.forEach(([a,h,d,w,r],n)=>cub(root,pane,a,h,d,w,r,.028,'fixed-'+n))
     const nodes=[],ownerOffset=mounted.get(b)
     for(const l of leaves){
       const node=new T.Group();root.add(node);nodes.push(node)
       node.position.set(l.obstacle[0],0,track)
       if(ownerOffset)l.node=node
       cub(node,pane,0,1.25,0,gap-.1,2.32,.03,'leaf-'+l.k)
       for(const k of sides){
         cub(node,metal,k*(gap/2-.025),1.25,0,.05,2.5,2*skin,'stile-'+l.k+'-'+k)
         cub(node,metal,0,1.25+k*1.205,0,gap-.1,.09,2*skin,'rail-'+l.k+'-'+k)
       }
     }
     lamps.forEach(([a,d],n)=>{
       const h=lampHeight(a,d),flush=d===-12.4
       if(flush)cub(root,metal,a,h+.055,d,.46,.065,.46,'recess-'+n)
       cub(root,glow,a,h,d,flush?.38:.266,flush?.08:.42,flush?.38:.266,'lantern-'+n)
       if(ownerOffset&&(flush||Math.abs(a)<1||a>12&&d< -7)){
         const light=new T.PointLight(0xffdfad,flush?14:33,flush?6:9,2)
         light.position.set(a,h-(flush?.12:.285),d)
         Object.assign(light.userData,{componentId:id+'/light-'+n,lightSource:true,glass:false})
         root.add(light)
       }
     })
     const covers=G.sys.rainCovers??=new Map()
     if(ownerOffset){
       covers.set(root,[{x:0,z:-D/2,w:2*B,t:D,bottom:-.22,top:H+.2},
         {x:0,z:mid,w:2*bay,t:run,bottom:-.54,top:high+.2},
         {x:sx,z:-10.3,w:2*half,t:6.6,bottom:-.22,top:high+.22},
         {x:12.85,z:-17.1,w:4.3,t:7,bottom:rise-.22,top:high+.22}])
       const offset=ownerOffset
       for(const [a,d] of upperChairs){
         const seat=a-.05
         const room={get inside(){
           const p=G.player?.pos
           if(!p)return false
           const [u,v]=local(p.x-offset.x,p.z-offset.z)
           if(G.player.seat?.bench)return (u-seat)**2+(v-d)**2<.04
           const r=Math.max(.4,G.player.shape?.r||0)+.01
           return Math.abs(p.y-offset.y-y-rise)<.08&&Math.abs(v-d)<.4&&
             u>=10.8+r&&a-u>=.32+r&&a-u<1.45
         }}
         const [p,q]=at(seat,d)
         addBench(parent,new T.Matrix4().makeRotationY(yaw-Math.PI/2)
           .scale(new T.Vector3(.56/2.78,.48/.52,1)).setPosition(p,y+rise,q),offset,room)
       }
       for(const [a,d,g] of rows201){
         const z0=d-.05
         const room={get inside(){
           const p=G.player?.pos
           if(!p||Math.abs(p.y-offset.y-y-g)>1.05)return false
           const [u,v]=local(p.x-offset.x,p.z-offset.z)
           if(G.player.seat?.bench)return (u-a)**2+(v-z0)**2<.04
           const r=Math.max(.4,G.player.shape?.r||0)+.01
           const level=g===rise?overRows(u,v)&&v>front+.13+r:grade(v)===g
           return level&&Math.abs(p.y-offset.y-y-g)<.07&&Math.abs(u-a)<.36&&
             d-v>=.32+r&&d-v<=1.32&&v>=Math.max(end+.05,d-1.9+.32)+r
         }}
         const [p,q]=at(a,z0)
         addBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI)
           .scale(new T.Vector3(.56/2.78,.48/.52,1)).setPosition(p,y+g,q),offset,room)
       }
       for(const [a,d,w,t] of seats){
         const room={get inside(){
           const p=G.player?.pos
           if(!p||Math.abs(p.y-offset.y-y)>.8)return false
           const [u,v]=local(p.x-offset.x,p.z-offset.z)
           // Stand restores the precise approach. Never capture a
           // point on the seat top or in the narrow gap behind it.
           if(G.player.seat?.bench)return Math.abs(u-a)<=w/2&&Math.abs(v-d)<.2
           const radius=Math.max(.4,G.player.shape?.r||0)+.01
           return Math.abs(p.y-offset.y-y)<=.12&&Math.abs(u-a)<=w/2&&
             v-d>=t/2+radius&&v-d<=1.45&&v+radius<=-3.57
         }}
         const [p,q]=at(a,d)
         addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w/2.78,.46/.52,1))
           .setPosition(p,y,q),offset,room)
       }
     }
     parent.addEventListener('removed',function release(){
       parent.removeEventListener('removed',release);covers.delete(root)
       for(const l of leaves)if(nodes.includes(l.node))l.node=null
       for(const obj of root.children)if(obj.isLight)obj.dispose?.()
       for(const obj of [unit,arch,fan,pane,metal,trim,glow,paving,aggregate,carpet,weave])obj.dispose()
     })
     return true
   }
 }
 Object.assign(h,handmade,{name,anchor:door,campusArt:art,height:11.8,levels:2,
   colour:brick,tile:'#61584d',shape:'flat',pitched:false,unknown:false})
 if(data.mask){
   const before=data.mask.paving
   data.mask.paving=(p,q)=>art.paved(p,q)||!!before?.(p,q)
 }
}

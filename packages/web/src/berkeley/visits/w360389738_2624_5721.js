// SIFF Cinema Downtown, Seattle. OFM 20261227 14/2624/5721, way 360389738.
// Studio 440 https://www.studio440.com/vulcan-cinerama 8 Aug 2014
// A0101 west route, A1011 floor, A2001 section and A2005 interior elevations.
// https://www.siff.net/cinema/venue-rentals/siff-cinema-downtown-rental
// https://www.siff.net/cinema/cinema-venues/siff-cinema-downtown
// Fitted public route only. No assigned seat numbers or accessible routing.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='siff-downtown',name='SIFF Cinema Downtown',entryId=id+'-fourth'
const pi=Math.PI,blue='#193348',steel='#a2adb1',red='#a12437',ink='#151925',trim='#d59e68'
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  const pins=[[47.61398201,-122.34130919],[47.61420622,-122.34102488],
    [47.61441958,-122.34138966],[47.61419899,-122.34167397]].map(a=>frame.position(...a))
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==4)continue
    const corners=pins.map(([a,b])=>h.rim[0].find(([x,z])=>Math.hypot(x-a,z-b)<.85))
    if(corners.every(Boolean))found.push({h,corners})
  }
  if(found.length!==1)return
  const {h,corners:[[X,Z],[U,V],,[A,B]]}=found[0]
  if(h.campusArt||h.authored||h.protected||h.model||h.profile||h.part||h.lift||h.tiered||h.measured||h.edited||h.private)return
  // Local x runs along Lenora, d up Fourth. Three and M use -d as z.
  const yaw=Math.atan2(Z-V,U-X),c=Math.cos(yaw),s=Math.sin(yaw)
  const at=(x,d)=>[X+c*x-s*d,Z-s*x-c*d]
  const inv=(u,v)=>[c*(u-X)-s*(v-Z),-s*(u-X)-c*(v-Z)]
  const W=Math.hypot(U-X,V-Z),D=inv(A,B)[1]
  if(Math.abs(W-32.84)>.65||Math.abs(D-36.5)>.7)return
  const art=cinema(X,Z,at,inv,yaw,c,s,W,D)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',pitched:false,
    height:14.35,levels:2,unknown:false,colour:blue})
  if(data.mask){
    const prev=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(...inv(x,z))||!!prev?.(x,z)
  }
}

function cinema(X,Z,at,inv,yaw,c,s,W,D){
  const sill=.55,mid=4.15,H=2.18
  const [dx,dz]=at(sill,mid),door={id:entryId,x:dx,z:dz,normal:yaw-pi/2,length:3.6,primary:true}
  const plans=['1','2'].map((key,k)=>({id:key,floorLabel:key,building:id,revision:1,
    source:'https://www.studio440.com/vulcan-cinerama',estimated:true,partial:true,y:k*H,
    rooms:[],features:[],doors:[],windows:[],footprints:[],furniture:[],obstacles:[]}))
  const [lo,hi]=plans
  const parts=[],blocks=[],decks=[],lamps=[],chairs=[],leaves=[],glass=[],covers=[]
  let ground,base,origin,last=0
  function rect(p,key,title,a,b,l,r,kind='hall',ring){
    const room={id:key,name:title,x:a,z:-r,w:b-a,d:r-l,kind,estimated:true}
    if(ring)room.visitRings=[ring.map(([x,d])=>[x,-d])]
    p.rooms.push(room)
  }
  rect(lo,'west','West lobby',sill,6.5,.14,6.15)
  rect(lo,'lobby','Main lobby',6.5,27.45,.14,11.7,'hall',
    [[6.5,.14],[27.45,.14],[27.45,11.7],[9,11.7],[9,3],[6.5,3]])
  rect(lo,'flight','Auditorium stairs',.2,9,3,7.95,'stairs',
    [[6.5,3],[9,3],[9,7.95],[.2,7.95],[.2,6.15],[6.5,6.15]])
  rect(hi,'flight','Lobby stairs',.4,2.8,7.95,10.35,'stairs')
  rect(hi,'landing','West hall',.2,4.8,10.35,19.55)
  rect(hi,'house','Auditorium',4.8,28.1,1,35.85)
  lo.doors.push([sill,-mid,0,3.6],[7.75,-3,2.5,0],[1.6,-7.95,2.4,0])
  hi.doors.push([1.6,-7.95,2.4,0],[1.6,-10.35,2.4,0],[4.8,-16.85,0,2.1])
  lo.glazingLines=[[9.1,-.07,23.6,-.07]]
  lo.features.push({id:entryId,name:'Fourth Avenue',kind:'exit',x:sill,z:-mid,publicEntry:true,outdoors:true,to:[]},
    {id:'snacks',name:'Concessions',kind:'service',x:16.4,z:-4.45,to:[]})
  for(const p of plans)p.features.push({id:'west-stair',connectionId:id+'-west',
    name:p===lo?'Auditorium':'Lobby',kind:'stairs',x:1.6,z:p===lo?-6.98:-10.95,to:[p===lo?'2':'1']})
  hi.features.push({id:'screen',name:'Screen',kind:'landmark',x:16.45,z:-32,to:[]})
  function box(x,y,d,w,h,t,col,a=0){parts.push([x,y,d,w,h,t,col,a])}
  function hit(p,x,d,w,t,y,h,kind='partition',a=0){
    const f={x,d,w,t,y,h,a}
    blocks.push(f)
    if(p){
      p.obstacles.push([x,y,-d,w,h,t,a])
      p.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
        [x+(u*w*Math.cos(a)-v*t*Math.sin(a))/2,-d-(u*w*Math.sin(a)+v*t*Math.cos(a))/2])})
    }
    return f
  }
  function wall(p,x,d,w,t,y,h,col=blue,a=0){
    box(x,y+h/2,d,w,h,t,col,a)
    hit(p,x,d,w,t,y,h,'partition',a)
  }
  function deck(a,b,l,r,y,col=blue,t=.16){
    const x=(a+b)/2,d=(l+r)/2
    box(x,y-t/2,d,b-a,t,r-l,col)
    decks.push({a,b,l,r,y})
  }
  function light(x,y,d,power,radius,level=1){
    lamps.push({x,y,d,power,radius,level})
  }
  // West entrance reveal, lobby windows and continuous, opaque upper box.
  // Lower bands end at the underside of the canopy, never across the glass.
  wall(null,.08,1.175,.16,2.35,-3,6.1)
  wall(null,.08,(D+5.95)/2,.16,D-5.95,-3,6.1)
  for(const d of [2.29,6.01])wall(null,.355,d,.39,.12,0,3.1,steel)
  wall(null,.08,D/2,.16,D,3.1,11.25)
  wall(null,W-.08,D/2,.16,D,-3,17.35)
  wall(null,W/2,D-.08,W-.32,.16,-3,17.35)
  // Close the rectangular interior below the skewed mapped roof.
  box(W/2,14.15,D/2,W-.28,.12,D-.26,blue)
  wall(null,4.63,.07,8.94,.14,-3,6.1)
  wall(null,(23.6+W-.16)/2,.07,W-.16-23.6,.14,-3,6.1)
  wall(null,W/2,.07,W-.32,.14,3.1,11.25)
  wall(null,16.35,.07,14.5,.14,-3,3.53,steel)
  for(let i=0;i<8;i++){
    const x=9.1+(i+.5)*14.5/8
    glass.push([x,1.81,.07,14.5/8-.06,2.5])
    box(x-14.5/16,1.81,.07,.06,2.56,.17,steel)
  }
  box(23.6,1.81,.07,.06,2.56,.17,steel)
  for(const y of [.545,3.08])box(16.35,y,.07,14.5,.05,.17,steel)
  hit(null,16.35,.07,14.5,.14,.53,2.57)
  box(.55,2.74,mid,.14,.72,3.6,steel)
  hit(null,.55,mid,.14,3.6,2.38,.72)
  box(.355,3.02,mid,.39,.16,3.6,steel)
  // Projecting marquee on both street elevations. Keep its trim above the jambs.
  box(W/2,3.36,-1.18,W+4.2,.52,2.36,ink)
  box(-1.05,3.36,4.35,2.1,.52,8.7,ink)
  hit(null,W/2,-1.18,W+4.2,2.36,3.1,.52)
  hit(null,-1.05,4.35,2.1,8.7,3.1,.52)
  for(const y of [3.18,3.53]){
    box(W/2,y,-2.39,W+4.2,.045,.06,'#ff6444')
    box(-2.13,y,3.17,.06,.045,11.06,'#ff6444')
  }
  for(let i=0;i<9;i++)box(-1,3.08,.4+i,.14,.04,.49,'#ffde9b')
  light(-.65,2.86,mid,14,6)
  // Keep the main lobby ceiling clear of the raked house above.
  deck(.55,6.5,.14,6.15,0)
  deck(6.5,9,.14,3,0)
  deck(9,27.45,.14,11.7,0,'#ada79e')
  wall(lo,27.53,5.92,.16,11.56,0,2.48)
  wall(lo,18.225,11.78,18.45,.16,0,2.48)
  wall(lo,9,7.35,.14,8.7,0,2.48)
  box(18.225,2.53,5.92,18.45,.1,11.56,'#c9c3b8')
  hit(null,18.225,5.92,18.45,11.56,2.48,.1)
  box(4.78,2.64,1.57,8.44,.12,2.86,steel)
  box(3.525,2.64,4.575,5.95,.12,3.15,steel)
  hit(null,4.78,1.57,8.44,2.86,2.58,.12)
  hit(null,3.525,4.575,5.95,3.15,2.58,.12)
  for(let k=1;k<23;k++)box(9+k*.8,.002,5.92,.012,.004,11.56,'#777978')
  for(let k=1;k<15;k++)box(18.225,.003,.14+k*.8,18.45,.004,.012,'#777978')
  for(const x of [13.35,19.55]){
    wall(null,x,6.25,.68,.68,1.09,1.39,steel)
    box(x,2.36,6.25,.78,.1,.78,ink)
  }
  // Bowed concession island segmented between the two lobby columns.
  for(let k=-5;k<=5;k++){
    const x=16.45+k*1.09,d=6.27+.021*k*k
    box(x,.49,d,1.089,.98,1.22,steel)
    box(x,1.035,d,1.089,.11,1.36,ink)
    hit(lo,x,d,1.09,1.36,0,1.09,'furniture')
    for(const y of [.16,.84])box(x,y,d-.62,1.085,.045,.025,'#83949d')
    if(k%2===0){
      box(x,1.33,d,.69,.48,.47,trim)
      box(x,1.34,d-.24,.58,.35,.018,'#ffcf73')
      box(x,1.62,d,.74,.1,.51,red)
    }else if(Math.abs(k)!==3){
      box(x,1.19,d,.07,.2,.1,steel)
      box(x,1.36,d,.46,.24,.07,ink)
    }
    if(k===0||Math.abs(k)===4){
      box(x,2.12,d-.18,1.5,.54,.11,ink)
      for(let n=0;n<4;n++)box(x,2.29-.105*n,d-.24,1.19-.1*n,.029,.015,n?'#ddd5bb':'#efa34b')
    }
  }
  wall(lo,16.45,8,12,.16,0,2.48,'#324b58')
  for(const x of [10.53,22.37])wall(lo,x,7.45,.16,1,0,1.09,steel)
  for(const x of [2.3,5,11,14.5,18,21.5,25]){
    const d=x<9?1.95:3.32
    box(x,2.43,d,1.15,.06,.23,'#fff2d9')
    if(x!==5&&x!==14.5&&x!==21.5)light(x,2.28,d,19,7)
  }
  // A0101 west stair. Two straight flights linked by the transverse landing.
  const stair=(l,r,a,b,y)=>{
    for(let i=0;i<7;i++){
      const d=l+(r-l)*i/7,t=y+H*(i+1)/14
      deck(a,b,d,l+(r-l)*(i+1)/7,t,i%2?'#334863':blue)
      box((a+b)/2,t+.003,d+.023,b-a,.006,.042,trim)
    }
  }
  stair(3,6.15,6.5,9,0)
  deck(.2,9,6.15,7.95,H/2)
  stair(7.95,10.35,.4,2.8,H/2)
  deck(.2,4.8,10.35,19.55,H)
  wall(lo,6.45,4.575,.1,3.15,0,2.58)
  wall(lo,3.35,6.15,6.3,.1,0,2.58)
  wall(lo,5.9,7.95,6.2,.12,H/2,2.83)
  wall(null,2.86,9.15,.12,2.4,H/2,3.28)
  wall(null,.3,9.15,.2,2.4,H/2,3.28)
  wall(null,3.8,10.35,2,.1,H,2.19)
  wall(null,2.5,19.63,4.6,.16,H,3.6)
  for(const [x,l,r,y] of [[6.68,3,6.15,0],[2.61,7.95,10.35,H/2]]){
    for(let n=0;n<7;n++){
      const d=l+(r-l)*(n+.5)/7,h=y+H*(n+1)/14
      box(x,h+.47,d,.042,.94,.042,steel)
      box(x,h+.94,d,.075,.16,(r-l)/7,trim)
    }
    hit(null,x,(l+r)/2,.075,r-l,y,H/2+1)
  }
  box(2.47,5.84,13.74,4.62,.12,11.58,ink)
  hit(null,2.47,13.74,4.62,11.58,5.78,.12)
  box(2.48,5.24,7.05,4.64,.12,1.8,blue)
  hit(null,2.48,7.05,4.64,1.8,5.18,.12)
  light(7.65,2.98,5.45,17,6)
  light(1.72,3.73,8.2,17,6,2)
  light(2.48,4.99,15.85,20,7,2)
  // The cross aisle meets the hall without an extra threshold step.
  // The transverse landing passes below the western seat bank. Do not
  // extend the side wall into the landing's 2.08 m clear headroom.
  for(const [l,r,y] of [[.14,6.15,2.7],[6.15,7.95,3.17],[7.95,15.8,H],[17.9,35.9,0]])
    wall(null,4.8,(l+r)/2,.16,r-l,y,11.2-y,'#70463c')
  wall(null,4.8,16.85,.16,2.1,H+2.36,11.2-H-2.36,'#70463c')
  wall(null,28.1,18,.18,35.8,0,11.2,'#70463c')
  // The rear projection enclosure and soffit never continue through the aisle.
  for(const x of [4.91,27.99])for(let k=0;k<17;k++){
    const d=1.65+2*k
    box(x,8.05,d,.055,6,1.94,k%2?'#9c6348':'#805344')
    if(k%2)box(x+(x<10?.16:-.16),7.1,d,.29,.74,.52,ink)
  }
  // A2001. Allow continuous floor under each seat bank and through both aisles.
  // Straight tread noses are an approximation of the shallow surveyed arcs.
  deck(4.8,28.1,15.8,17.9,H)
  const pitch=.626
  function bank(x,d,n,y){
    const w=n*pitch
    hit(hi,x,d,w,.55,y,1.07,'furniture')
    for(let i=0;i<n;i++)chairs.push([x+pitch*(i-(n-1)/2),y,d])
  }
  for(let i=0;i<6;i++){
    const d=17.9+i*1.45,y=H-(i+1)*.3
    deck(4.8,28.1,d,d+.725,y+.15)
    deck(4.8,28.1,d+.725,d+1.45,y)
    for(const x of [8.42,24.48])bank(x,d+.99,7,y)
    bank(16.45,d+.99,14,y)
  }
  deck(4.8,28.1,26.6,27.2,.22)
  deck(4.8,28.1,27.2,27.8,.08)
  deck(4.8,28.1,27.8,35.85,0)
  for(let i=0;i<9;i++){
    const d=15.8-i*1.6,y=H+(i+1)*.23
    deck(4.8,28.1,d-.8,d,y-.115)
    deck(4.8,28.1,d-1.6,d-.8,y)
    for(const x of [8.36,24.54])bank(x,d-1.2,i<6?8:6,y)
    if(i<6)bank(16.45,d-1.2,14,y)
  }
  deck(4.8,28.1,.14,1.4,H+9*.23)
  wall(hi,16.45,2.965,7.65,5.65,4.25,2.55,ink)
  hit(null,16.45,2.965,7.65,5.65,3.48,.77)
  box(16.45,3.87,2.965,7.64,.76,5.65,ink)
  for(const x of [14.7,16.45,18.2])box(x,5.53,5.81,.87,.52,.04,'#516477')
  // Balcony edge, projection wall and ceiling are overhead scenery only.
  box(16.45,7.04,3.65,23.1,.48,7.02,ink)
  hit(null,16.45,3.65,23.1,7.02,6.8,.48)
  box(16.45,7.52,7.14,23.1,.96,.13,'#945849')
  box(16.45,8.03,7.14,23.1,.06,.17,trim)
  box(16.45,11.29,18,23.1,.18,35.7,ink)
  for(let k=0;k<10;k++){
    const d=1.7+3.45*k
    box(16.45,11.05,d,22.9,.29,1.91,k%2?'#262738':'#38313e')
    for(let n=0;n<12;n++)box(6.3+n*1.83,10.88,d,.068,.045,.068,'#fff5d5')
  }
  // SIFF rental screen 67 by 30 ft. Its curved face is a chain of chords.
  for(let k=0;k<22;k++){
    const a=(k-11)*.048,b=a+.048
    const x=t=>16.45+19.34*Math.sin(t),d=t=>14.45+19.34*Math.cos(t)
    const u=(x(a)+x(b))/2,v=(d(a)+d(b))/2,w=Math.hypot(x(b)-x(a),d(b)-d(a))
    wall(null,u,v,w,.12,0,10.42,ink,-(a+b)/2)
    box(u,5.45,v-.105,w,9.14,.025,'#d4d8dc',-(a+b)/2)
  }
  for(const x of [5.82,27.08])for(let k=-5;k<=5;k++)
    wall(null,x+k*.18,31.05+.09*Math.cos(k*pi),.18,.24,0,10.47,k%2?red:'#661e37')
  light(16.45,6,28,34,17,2)
  for(const x of [7,25.9])light(x,6.2,16.85,24,13,2)
  // Separate leaf poses update both broad-phase contacts and the map.
  function leaf(p,x,d,size,dir,sign,y,clear){
    const obstacle=[x,y,-d,.1,2.36,size,0]
    p.obstacles.push(obstacle)
    leaves.push({x,d,size,dir,sign,y,clear,obstacle,angle:0})
  }
  for(let k=0;k<3;k++)leaf(lo,sill,2.35+k*1.2,1.2,1,1,0,true)
  leaf(hi,4.8,15.8,1.05,1,-1,H,false)
  leaf(hi,4.8,17.9,1.05,-1,-1,H,false)
  function pose(l,a){
    const q=-l.dir*l.sign*a
    const x=l.x+l.sign*l.size*Math.sin(a)/2,d=l.d+l.dir*l.size*Math.cos(a)/2
    Object.assign(l,{angle:a,u:x,v:d,q})
    const C=Math.abs(Math.cos(q)),S=Math.abs(Math.sin(q))
    Object.assign(l.obstacle,{0:x,2:-d,3:.124*C+l.size*S,5:.124*S+l.size*C})
    if(l.mesh){
      l.mesh.position.set(x,l.y,-d)
      l.mesh.rotation.y=q
    }
    if(l.hit){
      const [u,v]=at(x,d)
      Object.assign(l.hit,{x:u+origin.x,z:v+origin.z,c:Math.cos(yaw+q),s:Math.sin(yaw+q)})
    }
  }
  for(const l of leaves)pose(l,0)
  const obstacles=plans.flatMap(p=>p.obstacles)
  const reviewObstacles=()=>obstacles.map(o=>{
    const l=leaves.find(q=>q.obstacle===o)
    return l?[l.x+l.sign*l.size/2,l.y,-l.d,l.size,2.36,.124]:o
  })
  function tickEntry(){
    const pos=G.player?.pos
    if(!pos||!origin)return
    const [x,d]=inv(pos.x-origin.x,pos.z-origin.z)
    const now=performance.now(),dt=clamp((now-last)/1000,0,.08)
    last=now
    for(const l of leaves){
      const dx=x-l.x,dd=d-l.d
      const active=Math.abs(pos.y-origin.y-base-l.y)<1.65
      const near=active&&Math.abs(dx)<3.75&&Math.abs(d-(l.clear?mid:16.85))<(l.clear?2.55:1.95)
      const goal=clamp(l.angle+(near?4.2:-2.1)*dt,0,pi/2)
      if(goal===l.angle)continue
      const dist=a=>{
        const u=l.sign*Math.sin(a),v=l.dir*Math.cos(a),k=clamp(dx*u+dd*v,0,l.size)
        return Math.hypot(dx-k*u,dd-k*v)
      }
      let a=l.angle
      while(Math.abs(a-goal)>1e-6){
        const next=a+clamp(goal-a,-.024,.024)
        if(active&&dist(next)<.49&&dist(next)<=dist(a))break
        a=next
      }
      pose(l,a)
    }
  }
  const apron=(x,d)=>x>=-3.15&&x<sill&&Math.abs(d-mid)<=1.8
  function grade(x,d){
    const a=ground(...at(-3.15,2.35))+.035,b=ground(...at(-3.15,5.95))+.035
    // Shared diagonal from outer low-d corner to inner high-d corner.
    const u=clamp((sill-x)/3.7,0,1),v=clamp((d-2.35)/3.6,0,1)
    return base+u*(a-base)+Math.max(0,u+v-1)*(b-a)
  }
  function floorAt(x,d,feet){
    let best,err=Infinity
    for(const f of decks)if(x>=f.a&&x<=f.b&&d>=f.l&&d<=f.r){
      const dy=Math.abs(feet-f.y)
      if(dy<err){err=dy;best=f}
    }
    return best
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-base:0
  function inside(x,d,u,v,w,t,a){
    return Math.abs((x-u)*Math.cos(a)+(d-v)*Math.sin(a))<w/2&&
      Math.abs((d-v)*Math.cos(a)-(x-u)*Math.sin(a))<t/2
  }
  function paved(x,d){return apron(x,d)||(x>=0&&x<=W&&d>=0&&d<=D)}
  const levels=new WeakMap()
  function interior(b,{ground:g,offset,store,solid}){
    ground=g
    base=g(dx,dz)+.055
    levels.set(b,base)
    if(!store)return
    origin=offset
    const Y=offset.y+base
    function contact(x,d,w,t,a,y,h,kind='smooth',more={noGrip:true}){
      const [u,v]=at(x,d)
      return store.add(solid(offset.x+u,offset.z+v,w/2,t/2,yaw+a,Y+y,Y+y+h,kind,more))
    }
    for(const p of blocks)contact(p.x,p.d,p.w,p.t,p.a,p.y,p.h)
    for(const {a,b,l,r,y} of decks)contact((a+b)/2,(l+r)/2,b-a,r-l,0,y-.16,.16,'roof')
    const edge=Math.max(base,...[2.35,5.95].map(d=>g(...at(-3.15,d))+.035))
    contact(-1.3,mid,3.7,3.6,0,-3,3+edge-base,'roof',
      {sampleTop:(x,z)=>offset.y+grade(...inv(x-offset.x,z-offset.z))})
    for(const l of leaves){
      l.hit=contact(l.u,l.v,.124,l.size,l.q,l.y,2.36,'smooth',{sweepRadius:2.6,noGrip:true})
      pose(l,l.angle)
    }
  }
  covers.push({x:W/2,z:-D/2,w:W,t:D,bottom:-.1,top:14.35},
    {x:-1.05,z:-4.35,w:2.1,t:8.7,bottom:-1,top:3.62},
    {x:W/2,z:1.18,w:W+4.2,t:2.36,bottom:-1,top:3.62})
  function drawElevation(b,{i,parent,T,box:emit,tri}){
    if(i!==0)return true
    const level=levels.get(b)??b.base+.055
    b.doors.push({...door,y:level})
    for(const [x,y,d,w,h,t,col,a] of parts){
      const [u,v]=at(x,d)
      emit(u,y+level,v,w,h,t,yaw+a,col)
    }
    if(ground){
      bindVisitSlab(ground,parent,[X,Z,c,s],[[.16,W-.16,.14,D-.16]])
      const pt=(x,d)=>{const [u,v]=at(x,d);return [u,grade(x,d),v]}
      const a=pt(-3.15,2.35),u=pt(sill,2.35),v=pt(sill,5.95),r=pt(-3.15,5.95)
      tri(a,u,v,'#a19f98');tri(a,v,r,'#a19f98')
    }
    const root=new T.Group()
    root.position.set(X,level,Z);root.rotation.y=yaw;parent.add(root)
    const rain=G.sys.rainCovers??=new Map()
    rain.set(root,covers)
    const plane=new T.PlaneGeometry(),unit=new T.BoxGeometry()
    const metal=new T.MeshStandardMaterial({color:steel,metalness:.42,roughness:.34})
    const fabric=new T.MeshStandardMaterial({color:red,roughness:.94})
    const black=new T.MeshStandardMaterial({color:ink})
    const clear=new T.MeshStandardMaterial({color:'#c3dada',transparent:true,opacity:.19,
      roughness:.12,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
    const resources=[plane,metal,fabric,black,clear]
    function mesh(parent,x,y,d,w,h,t,m,a=0){
      const o=new T.Mesh(t?unit:plane,m)
      o.position.set(x,y,-d);o.scale.set(w,h,t||1);o.rotation.y=a
      o.userData.glass=m===clear;o.userData.lightSource=false;parent.add(o)
    }
    for(const [x,y,d,w,h] of glass)mesh(root,x,y,d,w,h,0,clear)
    for(const l of leaves){
      const g=l.mesh=new T.Group()
      root.add(g);pose(l,l.angle)
      if(l.clear)mesh(g,0,1.18,0,l.size-.065,2.24,0,clear,pi/2)
      else mesh(g,0,1.18,0,.055,2.24,l.size-.065,fabric)
      for(const k of [-1,1]){
        mesh(g,0,1.18,k*(l.size/2-.018),.078,2.36,.034,metal)
        mesh(g,0,1.18+1.15*k,0,.078,.06,l.size-.07,metal)
        mesh(g,k*.05,1.04,0,.023,.059,l.size-.1,metal)
      }
    }
    // One seat line per chair, one instanced draw per shared component.
    const matrix=new T.Matrix4()
    function batch(x,y,d,w,h,t,m){
      const pack=new T.InstancedMesh(unit,m,chairs.length)
      chairs.forEach(([a,b,c],i)=>pack.setMatrixAt(i,matrix.makeScale(w,h,t).setPosition(a+x,b+y,-c-d)))
      pack.userData.lightSource=false;root.add(pack);resources.push(pack)
    }
    batch(0,.24,0,.44,.44,.35,black)
    batch(0,.42,0,.52,.12,.47,fabric)
    batch(0,.77,-.225,.546,.712,.1,fabric)
    for(const k of [-1,1])batch(k*.282,.585,0,.054,.1,.495,black)
    if(origin)for(const [x,y,d] of chairs){
      const [u,v]=at(x,d)
      addBench(parent,new T.Matrix4().makeRotationY(yaw+pi)
        .scale(new T.Vector3(.58/2.78,.48/.52,1)).setPosition(u,level+y,v),origin,
        {get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(feet()-y)>.65)return false
          const [a,b]=inv(p.x-origin.x,p.z-origin.z)
          return b>=d-.04&&b<=d+1.16&&Math.abs(a-x)<.53
        }})
    }
    for(const l of lamps){
      const lamp=new T.PointLight(0xffe6c1,l.power,l.radius,2)
      lamp.position.set(l.x,l.y,-l.d);lamp.userData.lightSource=true;root.add(lamp)
    }
    // Original graphic study of the current red, white and blue street wrap.
    // No photograph, film still, character, scheduled screening or showtime.
    function paint(w,h,fn){
      const cv=document.createElement('canvas')
      cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h)
      const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
      const mat=new T.MeshBasicMaterial({map})
      resources.push(map,mat);return mat
    }
    const mural=paint(1536,448,(g,w,h)=>{
      g.fillStyle='#142d46';g.fillRect(0,0,w,h)
      const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
      for(let k=1;k<240;k++)disc((k*773)%w,k*k*31%h,k%3+.7,'#ebdec7')
      disc(596,208,191,'#e54931');disc(596,208,128,'#f0e3cb')
      disc(1210,95,65,'#efdec5');disc(1239,86,62,'#142d46')
      g.strokeStyle='#e44830';g.lineWidth=13;g.beginPath();g.ellipse(596,208,409,62,-.34,0,pi*2);g.stroke()
      for(let k=0;k<30;k++){
        const x=k*54,t=(k*187)%173
        g.fillStyle=k%3?'#c63c31':'#e7653d';g.fillRect(x,h-t,51,t)
        for(let j=0;j<t/23;j++){g.fillStyle=blue;g.fillRect(x+7,h-t+6+j*23,28,11)}
      }
      for(let k=0;k<w;k+=22){g.fillStyle='#10142133';g.fillRect(k,0,1,h)}
      for(let k=0;k<h;k+=10)g.fillRect(0,k,w,1)
    })
    mesh(root,W/2,8.975,-.012,W,10.65,0,mural)
    mesh(root,-.013,8.975,D/2,D,10.65,0,mural,-pi/2)
    const blade=paint(128,1024,g=>{
      g.fillStyle='#122032';g.fillRect(0,0,128,1024)
      g.fillStyle='#fff1cf';g.font='bold 120px sans-serif';g.textAlign='center'
      ;[...'siffcinema'].forEach((a,i)=>g.fillText(a,64,105+i*94+(i>3?34:0)))
    })
    const sign=paint(1024,100,g=>{
      g.fillStyle='#130f14';g.fillRect(0,0,1024,100)
      g.font='bold 73px monospace';g.textAlign='center';g.fillStyle='#fdb07b';g.fillText('SIFF CINEMA DOWNTOWN',512,78)
    })
    for(const x of [.42,W-.42]){
      mesh(root,x,8.82,-.94,.24,10.34,1.86,black)
      for(const k of [-1,1])mesh(root,x+k*.124,8.82,-.94,1.8,10.31,0,blade,k*pi/2)
      mesh(root,x<W/2?4.4:W-4.4,4.1,-.31,8.1,.94,.59,black)
      mesh(root,x<W/2?4.4:W-4.4,4.1,-.61,8,.82,0,sign)
    }
    mesh(root,-.32,4.1,4.09,.6,.94,8.18,black)
    mesh(root,-.631,4.1,4.09,8,.82,0,sign,-pi/2)
    unit.addEventListener('dispose',()=>{
      rain.delete(root)
      for(const obj of resources)obj.dispose()
      for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
    })
    return true
  }
  return {id,name,entryId,door,plans,approach:4,pitch:-.09,paved,interior,tickEntry,drawElevation,
    wall(){},roof(){return null},splitContact:()=>true,
    components:[{id:id+'-windows',glass:true,lightSource:false},...lamps.map((l,k)=>{
      const [x,z]=at(l.x,l.d)
      return {id:id+'-'+k,glass:false,lightSource:true,light:{kind:'lamp',color:'#ffe6c1',
        position:[x,l.y,z],floorId:String(l.level),groupId:id,control:'always'}}
    })],
    blockedAt(u,v){
      const [x,d]=inv(u,v)
      if(!paved(x,d))return false
      const y=feet()
      if(!apron(x,d)&&!floorAt(x,d,y))return true
      return blocks.some(p=>p.y<y+1.87&&p.y+p.h>y+.14&&inside(x,d,p.x,p.d,p.w,p.t,p.a))||
        leaves.some(l=>Math.abs(y-l.y)<1.65&&inside(x,d,l.u,l.v,.124,l.size,l.q))
    },
    walkAt(u,v){
      if(!ground)return
      const [x,d]=inv(u,v)
      if(!paved(x,d))return
      if(apron(x,d))return grade(x,d)
      const f=floorAt(x,d,feet())
      if(f)return base+f.y
    },
    mapAt(u,v,y){
      if(!ground)return
      const [x,d]=inv(u,v),h=y+ground(dx,dz)-base
      if(x<=sill+.08&&d<6.15)return
      const f=floorAt(x,d,h)
      if(!f||Math.abs(f.y-h)>.67)return
      const p=f.y>H/2||f.a===4.8?hi:lo
      const room=p===hi?(f.a===4.8?'Auditorium':d<10.35?'Lobby stairs':'West hall'):
        f.y>0?'Auditorium stairs':x<6.5?'West lobby':'Main lobby'
      return {name,id:p.id,room,plans,x,z:-d,planAngle:-yaw,outline:true,obstacles,reviewObstacles}
    }}
}

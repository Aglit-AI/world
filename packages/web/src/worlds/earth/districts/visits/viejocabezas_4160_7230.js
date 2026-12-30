// 5C3, Chichén Viejo. Taube et al., Fig. 5. Doyle 2016, The Met, 1978.412.24.
// Open bays, roof, relief and furnishings interpreted. Original head shown alongside a larger relief.
const id='viejocabezas',name='Templo de las Cabecitas · 5C3',owner=4160,lat=20.6713109,lon=-88.572374,angle=.33
const W=4.3,D=4.3,H=1.08,toe=6.31,round=false,high=5.14,entry=3.72,axis=0
const grove=[[-7.62,5.63],[5.14,6.84],[4.81,11.29],[-7.46,-4.42],[9.56,2.61]]
const layout=[["G","Casa de las Cabecitas",1.08,[["Umbral de los atlantes",-3.32,2.76,6.64,1.54],["Sala de las cabezas",-3.32,-0.47,6.64,3.23],["Rincón de preparación",-3.32,-3.32,2.05,2.85],["Altar de la lluvia",-1.27,-3.32,2.54,2.85],["Aposento oriental",1.27,-3.32,2.05,2.85]],[[0,4.3,3.72,0],[0,2.76,1.87,0],[-1.96,-0.47,1.22,0],[0,-0.47,1.28,0],[1.96,-0.47,1.22,0]]]]
const stone=["#c5b495","#b0947c","#d1c5ad","#a89781","#afa287"]

import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==7230)return
  const k=frame.span/2288.338860893
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  const [a,b]=world(0,0)
  const part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
  if(!part||part.sites.some(site=>site.id===id))return
  const ring=[world(-W,-D),world(W,-D),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:4*W*D,lift:0,part:false}
  part.houses.push(item)
  const host={cell:part,h:item}
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:Math.min(2*W,7),primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(dy<p.y-.39||dy>p.y+3.8)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>28||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    let best
    for(const f of state.walk){
      const t=f(x,z,y)
      if(t!=null&&abs(y-t)<1.12&&(best==null||abs(y-t)<abs(y-best)))best=t
    }
    if(best!=null)return state.Y+best
  }
  Object.assign(h,handmade,{name,height:high,shape:'flat',unknown:false,pitched:false,levels:plans.length,
    fittings:null,colour:'#ac9c82',tile:'#b4a892',campusArt:{id,entryId:door.id,door,plans,mapAt,walkAt,
      splitContact:()=>true,wall(){},drawElevation(){return true},blockedAt:()=>false,
      roof(b){if(Array.isArray(b.faces))b.faces.length=0
        return {clipped:true,height:()=>b.base-8,contactBounds:{underside:b.base-8.1,top:b.base-8}}},
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    if(x< -4.5&&x> -17.5&&abs(z+7.8-1.08*(x+5.55))<1.72)return true
    if(abs(x)<3.1&&z>0&&z<15||x<0&&x>-6.4&&z>7&&z<9.5||x>-6.55&&x<-4.52&&z>-11&&z<8)return true
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
  }
  for(const c of data.cells.values())c.houses=c.houses.filter(o=>
    !o.inferred||preserved(o)||o.authored||o.edited||o.campusArt||o.entryId||o.outlets?.length||!clear(o.x,o.z))
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b,...rest)=>clear(a,b)||prior?.call(data.mask,a,b,...rest)
  }
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    const u=axis,v=toe+10,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const [x,z] of grove){
    const [a,b]=world(x,z),part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
    if(part?.trees&&!part.trees.some(([u,v])=>hypot(u-a,v-b)<2.37*k))part.trees.push([a,b,'garden'])
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,-D+.02,D-.02]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,toe)),walk=[]
  if(offset)Object.assign(state,{ground,Y,walk,offset})
  let seed=Math.round(lat*1e7)
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=(a=stone)=>a[Math.floor(rnd()*a.length)]
  const old=['#877968','#a09178','#716b5c','#8f856e','#afa089','#978465']
  const light='#dbceb3',shadow='#665948',joint='#786c59'
  const P=(x,y,z)=>{const [a,b]=world(x,z);return [a,Y+y,b]}
  function block(x,y,z,w,h,d,color,t=0){box(...P(x,y,z),w*k,h,d*k,-angle-t,color)}
  function hit(x,z,w,d,lo,hi,t=0,extra={}){
    if(!store||!offset)return
    const [a,b]=world(x,z)
    store.add(solid(a+offset.x,b+offset.z,w*k/2,d*k/2,-angle-t,Y+lo+offset.y,Y+hi+offset.y,'smooth',{noGrip:true,...extra}))
  }
  function deck(x,z,w,d,h,bottom,color){
    block(x,(bottom+h)/2,z,w,h-bottom,d,color)
    hit(x,z,w,d,bottom,h)
    walk.push((a,b)=>{
      return abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null
    })
  }
  function stairs(t,x,z,from,to,w,lo,hi,count,cheeks=0){
    const c=cos(t),s=sin(t),length=from-to
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const level=v=>lo+(hi-lo)*min(1,max(0,(from-v)/length))
    const slope=(a,b)=>level((b-z)*c-(a-x)*s)
    const mid=(from+to)/2
    hit(...at(0,mid),w,length,lo-.28,hi,t,{stair:true,sampleTop:(a,b)=>Y+offset.y+slope(...local(a-offset.x,b-offset.z))})
    walk.push((a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      return abs(u)<=w/2&&v<=from&&v>=to?level(v):null
    })
    for(let i=0;i<count;i++){
      const run=length/count,v=from-(i+.5)*run,y=lo+(hi-lo)*(i+1)/count
      const [a,b]=at(0,v)
      block(a,(lo+y)/2-.15,b,w,y-lo+.3,run+.006,pick(),t)
      const [u,r]=at(0,v+run*.44)
      block(u,y-.048,r,w+.02,.078,.075,light,t)
      if(cheeks)for(const sign of sides){
        const [cx,cz]=at(sign*(w+cheeks)/2,v)
        block(cx,(lo+y)/2,cz,cheeks,y-lo+.55,run+.015,pick(old),t)
      }
    }
  }
  function courses(x,z,w,d,lo,hi,rows,wear=0){
    for(let f=0;f<4;f++){
      const t=f*PI/2,c=cos(t),s=sin(t),len=f%2?d:w,b=(f%2?w:d)/2
      for(let j=0;j<rows;j++){
        const rh=(hi-lo)/rows
        let u=-len/2
        while(u<len/2-.02){
          let end=min(len/2,u+.37+rnd()*.86)
          if(len/2-end<.23)end=len/2
          const p=(end+u)/2,v=b+.016+rnd()*.03
          if(rnd()>=wear)block(x+c*p-s*v,lo+rh*(j+.5),z+s*p+c*v,end-u-.015,rh-.019,.097,pick(rnd()<.21?old:stone),t)
          u=end
        }
      }
    }
  }
  function path(points){
    pave(points.map(p=>{const [x,z]=world(...p);return [x,ground(x,z)+.042,z]}),.042,'#c3b294',ground,tri,0,2.3)
  }
  // Faceted limestone drums with independent chipped rims and bedding joints.
  function drum(x,z,y,r,h,n){
    const count=12
    for(let j=0;j<n;j++){
      const base=y+h*j/n,top=y+h*(j+1)/n-.012,rad=r*(.95+rnd()*.08)
      const edge=(i,v)=>P(x+rad*cos(i*PI/6),v,z+rad*sin(i*PI/6))
      const color=pick(j%3===2?old:stone)
      for(let i=0;i<count;i++){
        quad(edge(i,base),edge(i,top),edge(i+1,top),edge(i+1,base),i%5?color:pick())
        tri(P(x,top,z),edge(i+1,top),edge(i,top),color)
      }
    }
    hit(x,z,r*1.78,r*1.78,y,y+h)
  }
  function rubble(x,z,w,d,y,h){
    block(x,y+h/2,z,w,h,d,joint)
    hit(x,z,w,d,y,y+h)
    courses(x,z,w,d,y,y+h,Math.ceil(h/.27),.06)
    const n=Math.ceil(max(w,d)/.34)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5
      block(x+(w>d?w*t:0),y+h,z+(w>d?0:d*t),min(w,.36),.05+rnd()*.17,min(d,.36),pick(old),rnd()*.32)
    }
  }
  // Ashlar walls split at each actual opening. Segment over the doorway
  // starts above the standing capsule on both the mesh and collision side.
  function wall(x,z,w,d,lo,hi,face=stone){
    if(w<.02||d<.02)return
    block(x,(lo+hi)/2,z,w,hi-lo,d,pick(face))
    hit(x,z,w,d,lo,hi)
    // Short, irregular reclaimed blocks with broken vertical joints.
    const L=max(w,d),m=Math.ceil((hi-lo)/.287),dy=(hi-lo)/m
    for(let j=0;j<m;j++){
      let edge=-L/2
      while(edge<L/2-.005){
        let next=min(L/2,edge+.247+rnd()*.539)
        if(L/2-next<.185)next=L/2
        const u=(edge+next)/2,len=next-edge-.019,lip=.028+rnd()*.066
        block(x+(w>d?u:0),lo+(j+.5)*dy,z+(w>d?0:u),w>d?len:w+lip,dy-.022,w>d?d+lip:len,pick(rnd()<.23?old:face))
        edge=next
      }
    }
  }
  function row(a,b,z,doors,side=false,thick=.54,top=3.36){
    const part=(from,to,y)=>side?wall(z,(from+to)/2,thick,to-from,y,H+top):wall((from+to)/2,z,to-from,thick,y,H+top)
    for(const [x,w] of doors){
      part(a,x-w/2,H);part(x-w/2,x+w/2,H+2.37);a=x+w/2
    }
    part(a,b,H)
  }
  function finish(x,z,w,d){
    const n=Math.ceil(w/1.3),m=Math.ceil(d/1.1)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      block(x+w*((i+.5)/n-.5),H+.011,z+d*((j+.5)/m-.5),w/n-.016,.026,d/m-.015,pick(['#b19c80','#bba98a','#b9a489','#b5a184']))
  }
  const dark='#605445',chalk='#e3d3af',jade='#679587',red='#93482e'
  // The relief helper works along the tangent of each wall.
  function face(x,z,t){
    const c=cos(t),s=sin(t)
    return (u,h,v,w,b,d,col)=>block(x+c*u-s*v,H+h,z+s*u+c*v,w,b,d,col,t)
  }
  function eyes(f,x,h,v,r){
    for(const s of sides){
      f(x+s*r,h,v,r*1.32,r*1.48,.092,chalk)
      f(x+s*r,h,v+.053,r*.64,r*.81,.057,dark)
    }
  }
  function scroll(f,x,h,v,r,col){
    for(let j=0;j<13;j++){
      const a=j*.422,b=r*(1-.043*j)
      f(x+b*cos(a),h+b*sin(a),v,.064,.063,.064,col)
    }
  }
  for(const [x,z] of grove){
    const y=ground(...world(x,z))-Y
    for(let i=0;i<14;i++){
      const t=i*2.4,h=.42+rnd()*.76,dx=cos(t),dz=sin(t)
      const leaf=(a,b,u)=>P(x+dx*h*a-dz*u,y+h*b,z+dz*h*a+dx*u)
      const p=leaf(0,0,0),q=leaf(.39,.43,.104),r=leaf(.74,.52,0),s=leaf(.39,.43,-.104)
      const tint=pick(['#456936','#366137','#77914b'])
      quad(p,q,r,s,tint);quad(s,r,q,p,tint)
    }
  }
  function bearer(x,z,t=0){
    const f=face(x,z,t)
    hit(x,z,.74,.74,H,H+3)
    for(const [y,w,h,d,c] of [[.16,.76,.32,.74,light],[.64,.64,.63,.61,pick()],[1.12,.72,.29,.69,pick(old)],[1.57,.64,.61,.57,pick()],[2.14,.51,.51,.47,light],[2.5,.76,.21,.74,pick()],[2.8,.95,.4,.91,light]])f(0,y,0,w,h,d,c)
    for(const s of sides){
      f(.17*s,.12,.36,.26,.24,.27,pick())
      for(let j=0;j<3;j++)f(s*(.09+.077*j),.077,.51,.064,.13,.08,light)
      f(.306*s,1.71,.169,.175,.324,.28,pick())
      f(.204*s,1.62,.319,.29,.141,.16,light)
      f(.28*s,2.08,.143,.104,.151,.176,pick(old))
      f(.114*s,2.178,.25,.135,.037,.045,dark)
      f(.135*s,2.24,.245,.171,.041,.08,pick())
      f(.398*s,2.466,.126,.077,.16,.32,pick())
      for(let i=0;i<4;i++)f(s*(.052+.069*i),1.32,.349,.05,.07,.04,jade)
    }
    f(0,2.111,.29,.09,.132,.124,light)
    f(0,2.013,.259,.142,.031,.057,joint)
    f(0,1.51,.317,.138,.171,.131,jade)
    f(0,.641,.311,.035,.57,.03,joint)
  }
  // The two square posts of Fig. 5 sit behind the carved doorway supports.
  deck(0,0,8.6,8.6,H,-4,joint)
  finish(0,0,8.6,8.6)
  courses(0,0,8.6,8.6,-1.4,H,8)
  stairs(0,0,0,toe,D,entry,0,H,7,.26)
  wall(0,-2.99,6.64,.66,H,H+3.36)
  for(const s of sides){
    wall(2.99*s,0,.66,5.33,H,H+3.36)
    wall(2.452*s,2.99,1.736,.66,H,H+3.36)
    bearer(1.29*s,3.04)
    wall(s*1.048,0,.532,.78,H,H+3.29)
    for(const h of [.14,2.98,3.23])block(1.048*s,H+h,0,.687,.22,.92,pick())
    // Furnished bays remain open to the single room.
    wall(2.11*s,-2.178,1.01,.71,H,H+.51)
    if(s>0){
      for(let j=0;j<11;j++)block(1.659+j*.09,H+.544,-2.178,.086,.066,.693,j%4?red:chalk)
      block(2.48,H+.607,-2.178,.19,.12,.63,old[3])
    }else{
      for(let i=0;i<2;i++)for(let j=0;j<5;j++)
        drum(-2.38+i*.46,-2.178,H+.514+j*.058,.095+sin(j*.68)*.118,.067,1)
    }
    for(let j=0;j<4;j++){
      const z=1.83-j*.69
      block(s*2.523,H+.643,z,.29,1.17,.5,old[3])
      block(s*2.483,H+1.26,z,.412,.1,.55,light)
      hit(s*2.48,z,.42,.53,H,H+1.31)
      const f=face(s*2.49,z,s*PI/2)
      f(0,1.51,0,.318,.372,.297,pick())
      eyes(f,0,1.542,.152,.073)
      f(0,1.583,.184,.289,.045,.055,pick())
      f(0,1.492,.184,.063,.115,.071,light)
      f(0,1.396,.168,.142,.041,.034,dark)
      f(0,1.716,0,.368,.076+j*.019,.346,pick(old))
      for(const t of sides)f(t*.179,1.45,.082,.065,.122,.107,j%2?jade:chalk)
    }
  }
  wall(0,2.99,3.18,.74,H+3,H+3.36)
  for(let j=0;j<13;j++)block((j-6)*.493,H+3.342,0,.432,.17,6.43,'#624a36')
  block(0,H+3.65,0,6.99,.49,6.99,joint)
  hit(0,0,6.99,6.99,H+3.4,H+3.91)
  for(let j=0;j<4;j++){
    const f=face(0,0,j*PI/2)
    for(const [h,v,b,d,col] of [[3.27,3.39,.144,.34,light],[3.51,3.36,.34,.23,old[0]],[3.75,3.46,.166,.35,chalk],[3.928,3.37,.193,.26,stone[1]]])
      for(let i=-4;i<=4;i++)f(i*.799,h,v,.785,b,d,i%3?col:pick())
    for(let i=-6;i<=6;i++){
      f(i*.481,3.504,3.518,.357,.223,.094,pick())
      f(i*.481,3.511,3.581,.174,.132,.044,i%3?dark:red)
    }
  }
  // Reference 1978.412.24, limestone. Hand-shaped planes, spiral pupils and ear spools.
  function chahk(x,z,y,r){
    const f=(a,b,c,w,h,d,col)=>block(x+a*r,H+y+b*r,z+c*r,w*r,h*r,d*r,col)
    const tone='#d0b789',shade='#584338'
    f(0,.193,0,.224,.266,.18,tone)
    f(0,.068,.018,.17,.111,.139,stone[1])
    f(0,.042,.094,.163,.063,.043,shade)
    for(let i=-3;i<=3;i++)f(i*.021,.043,.118,.018,.036,.013,chalk)
    for(const s of sides){
      f(s*.058,.208,.095,.103,.096,.041,shade)
      f(s*.058,.207,.113,.084,.069,.022,light)
      f(s*.057,.258,.111,.121,.032,.046,tone)
      for(let i=0;i<20;i++){
        const a=i*.52,t=.028-i*.00122
        f(s*(.056+t*cos(a)),.207+t*sin(a),.129,.011,.012,.008,red)
      }
      for(let i=0;i<8;i++){
        const a=PI*i/4
        f(s*(.129+.021*cos(a)),.122+.033*sin(a),.046,.019,.029,.054,tone)
        f(s*(.092+.019*cos(a)),.068+.023*sin(a),.109,.014,.016,.018,light)
      }
      for(let i=0;i<3;i++)f(s*(.034+.019*i),.128,.101,.012,.015,.015,chalk)
    }
    for(let i=-4;i<=4;i++){
      f(i*.026,.302,.089,.024,.036,.028,light)
      f(i*.024,.225,-.097,.011,.18,.017,shade)
    }
    f(0,.305,.117,.061,.072,.045,stone[1])
    f(0,.305,.144,.042,.043,.012,chalk)
    f(0,.148,.114,.043,.073,.039,tone)
  }
  wall(0,-2.11,1.74,.86,H,H+.98)
  block(0,H+1.025,-2.11,1.85,.113,.94,light)
  chahk(0,-1.94,1.085,1)
  // Large relief on the inner wall lets the eye and headband read at walking distance.
  chahk(0,-2.465,1.51,3.9)
  for(const s of sides){
    for(let i=0;i<6;i++)block(s*(.22+i*.087),H+.99,-1.621,.069,.127,.043,i%3?jade:chalk)
    const f=face(s*2.456,3.39,0)
    for(let j=0;j<3;j++){
      f(0,.62+j*.86,0,.71,.69,.119,pick(old))
      for(const t of sides)scroll(f,t*.146,.62+j*.86,.104,.154,light)
    }
  }
  // Paved margins leave the Dev arrival lane visible down the middle.
  for(const s of sides){
    for(let j=0;j<12;j++){
      const z=6.32+j*.64
      const margin=[[s*1.83,z],[s*2.31,z],[s*2.31,z+.614],[s*1.83,z+.614]]
      path(s>0?margin.reverse():margin)
    }
  }
  path([[-1.98,7.2],[-6.36,7.2],[-6.36,9.39],[-1.98,9.39]])
  path([[-6.36,7.2],[-4.7,7.2],[-4.7,-8.15],[-6.36,-8.15]])
  path([[-6.22,-7.18],[-4.88,-8.42],[-15.98,-20.38],[-17.32,-19.14]])
  for(let i=0;i<9;i++){
    const x=-6.77-i*1.13,z=-7.8+1.08*(x+5.55)
    for(const s of sides){
      const u=x+s*.76,v=z-s*.7
      block(u,ground(...world(u,v))-Y+.045,v,.56,.139,.21,pick(old),.825)
    }
  }
  for(let i=0;i<6;i++){
    const x=5.29+i*2.02,z=-3.86
    rubble(x,z,2.01,.76,ground(...world(x,z))-Y-.44,1.06+.24*rnd())
  }
}

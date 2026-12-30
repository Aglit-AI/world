// 5C12, Grupo de la Serie Inicial. González de la Mata et al. 2014, pp. 1039, 1041, figs 9–10.
// Restored vault. Side uses, viewing panel, decorative relief and route widths interpreted.
const id='viejotumba',name='Santuario de la Tumba · 5C12',owner=4160,lat=20.67152352,lon=-88.57268904,angle=-1.486
const W=3,D=2.1,H=.84,toe=4.4,round=false,high=4.98,entry=2.74,axis=0
const grove=[[-5.73,3.01],[6.89,1.48],[10.26,10.15],[-4.94,12.26],[13.12,1.13]]
const layout=[["G","Santuario funerario",0.84,[["Adoratorio",-1.5,-1.5,3,3],["Aposento norte",1.5,-1.5,1.5,3],["Preparación de ofrendas",-3,-1.5,1.5,3],["Atrio oriental",-3,1.5,6,0.6]],[[0,1.5,1.55,0],[1.5,0,0,1.48],[-1.5,0,0,1.48],[0,2.1,2.74,0]]]]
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
    if(abs(x)<2.01&&z>0&&z<25||x>0&&x<19&&abs(z-8.18+x*.146)<1.74||abs(x)<13&&abs(z+1.37)<.82||abs(x-2.91)<1.33&&abs(z-4.63)<.83)return true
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
    pave(points.slice().reverse().map(p=>{const [x,z]=world(...p);return [x,ground(x,z)+.042,z]}),.042,'#c3b294',ground,tri,0,2.3)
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
  // Six covers over the east-west cist. Two slid aside under a flush viewing panel.
  deck(0,0,6,4.2,H-.85,-4,shadow)
  walk.length=0
  walk.push((x,z)=>abs(x)<=W&&abs(z)<=D?H:null)
  hit(0,0,6,4.2,H-.85,H)
  for(const s of sides){
    block(s*1.6875,H-.442,0,2.625,.813,4.2,joint)
    finish(s*1.6875,0,2.625,4.2)
    block(0,H-.441,s*1.575,.75,.817,1.05,joint)
    finish(0,s*1.575,.75,1.05)
    for(let i=0;i<7;i++)for(let j=0;j<4;j++)
      block(s*.389,H-.741+j*.185,(i-3)*.3,.046,.178,.292,pick(old))
  }
  courses(0,0,6,4.2,-1.56,H,8)
  for(let j=0;j<6;j++){
    const open=j===2||j===3
    block(open?.808:0,H+(open?.071:-.043),(j-2.5)*.35,.834,.126,.342,pick())
  }
  for(let j=0;j<4;j++)for(let i=0;i<38;i++){
    const a=i*PI/19
    block((.21+j*.031)*cos(a),H-.82+j*.014,.39*sin(a)+.043*j,.046,.046,.054,pick(['#46cfc2','#2f8788','#6cc3ba']),a)
  }
  for(const s of sides){
    const p=ground(...world(0,toe))-Y
    if(s===1)stairs(0,0,0,toe,D,entry,p,H,Math.max(6,Math.ceil((H-p)/.157)),.21)
    // The narrow side bays open off the north and south portals.
    for(const a of sides)wall(s*1.34,a*1.082,.32,.684,H,H+2.48)
    wall(s*1.34,0,.34,1.48,H+2.07,H+2.48)
    wall(s*1.068,1.344,.586,.312,H,H+2.48)
    rubble(s*2.17,-1.53,1.34,.38,H,.73)
    rubble(s*2.84,0,.31,3.27,H,.51)
    rubble(s*2.3,1.49,.98,.3,H,.39)
    // Mat and shallow offering dishes on opposite ledges.
    block(s*2.159,H+.212,-.998,.892,.424,.59,pick())
    hit(s*2.159,-.998,.892,.59,H,H+.424)
    if(s>0)for(let j=0;j<8;j++)block(1.77+j*.11,H+.458,-.998,.108,.06,.58,j%3?red:chalk)
    else for(let j=0;j<2;j++)for(let r=0;r<4;r++)drum(-2.39+j*.45,-.998,H+.424+r*.055,.092+r*.027,.06,1)
  }
  wall(0,-1.344,3,.312,H,H+2.48)
  wall(0,1.344,1.56,.32,H+2.07,H+2.48)
  for(let j=0;j<7;j++){
    const r=1.34-j*.156
    for(const s of sides){
      for(let i=0;i<5;i++)block(s*r,H+2.602+j*.202,(i-2)*.619,.45,.2,.61,pick())
      block(0,H+2.602+j*.202,s*1.357,2*r,.21,.33,pick())
    }
  }
  for(let j=0;j<6;j++)block(0,H+4,(j-2.5)*.557,1.08,.236,.55,pick())
  hit(0,0,3,3,H+2.47,H+4.12)
  for(const [y,w,h,col] of [[2.39,3.31,.12,light],[2.53,3.23,.16,dark],[2.67,3.43,.132,light]]){
    for(const s of sides){
      block(0,H+y,s*(w-.22)/2,w,h,.22,col)
      block(s*(w-.22)/2,H+y,0,.22,h,w-.44,col)
    }
  }
  // Ten dots and an antlered profile recall the proposed Ten Deer attribution.
  const relief=face(0,-1.144,0)
  relief(0,1.38,0,1.46,1.31,.129,old[0])
  for(const s of sides){
    for(let j=0;j<5;j++)scroll(relief,.54*s,.951+j*.218,.101,.078,light)
    for(let j=0;j<8;j++)relief(s*(.11+j*.032),1.58+j*.052,.12,.067,.082,.095,chalk)
    for(let j=0;j<4;j++)relief(s*(.22+j*.003),1.76+j*.059,.12,.062,.072,.09,chalk)
  }
  relief(0,1.354,.1,.48,.48,.124,stone[1])
  eyes(relief,0,1.411,.17,.123)
  relief(0,1.154,.204,.268,.244,.15,light)
  relief(0,1.113,.29,.171,.076,.052,dark)
  // Reclining chacmool on east apron, feet to north, damaged head.
  const u=2.91,v=4.63,y=ground(...world(u,v))-Y
  block(u,y-.31,v,2.16,1.12,1.03,old[1])
  block(u,y+.274,v,2.24,.13,1.1,light)
  hit(u,v,2.24,1.1,y-.8,y+1.11)
  const sc=(x,h,z,w,b,d,col)=>block(u+x,y+.34+h,v+z,w,b,d,col)
  sc(-.14,.132,0,1.07,.276,.69,old[2])
  for(let j=0;j<8;j++)sc(-.43-j*.056,.22+j*.063,0,.26,.25,.72-j*.016,pick())
  sc(-.875,.747,0,.33,.204,.401,old[3])
  for(const side of sides){
    for(let j=0;j<6;j++){
      sc(.2+.057*j,.22+j*.082,side*.188,.195,.219,.28,pick())
      sc(.53+.052*j,.637-j*.094,side*.188,.18,.194,.26,pick())
      sc(-.682+.102*j,.491-j*.021,side*.355,.148,.151,.147,pick())
    }
    sc(.868,.091,.188*side,.318,.182,.28,old[1])
  }
  drum(u-.112,v,y+.65,.316,.121,1)
  drum(u-.112,v,y+.77,.358,.081,1)
  drum(u-.112,v,y+.851,.26,.008,1)
  // Paved joins to the south apron of El Portón and the west of the turtle.
  function ribbon(x,z,a,b,width){
    const len=hypot(a-x,b-z),dx=(b-z)*width/(2*len),dz=(x-a)*width/(2*len)
    const q=(f,s)=>[x+f*(a-x)+s*dx,z+f*(b-z)+s*dz]
    const n=Math.ceil(len/1.65)
    for(let j=0;j<n;j++)path([q(j/n,-1),q(j/n,1),q((j+1)/n,1),q((j+1)/n,-1)])
  }
  ribbon(0,4.3,0,8.35,3.32)
  ribbon(0,8.18,18.56,5.48,3.14)
  ribbon(0,8.19,.12,24.91,2.24)
  for(const s of sides)for(let j=0;j<5;j++){
    const x=s*(4.06+2.08*j),z=-1.37
    const h=ground(...world(x,z))-Y
    rubble(x,z,2.09,1.22,h-.57,1.12+rnd()*.56)
  }
}

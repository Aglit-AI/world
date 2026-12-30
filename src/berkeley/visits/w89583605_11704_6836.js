// Balban settlement · OpenStreetMap contributors w89583605.
// Standage urban ruins photos 1286–1288. House positions and functions interpreted.
const id='w89583605',name='Balban Settlement',owner=11704,lat=28.5191478,lon=77.1880163,angle=0
const W=28,D=21,H=0,toe=-21,round=false,high=3.66,entry=2.8,axis=0
const grove=[[-5,-9],[10,-12],[6,9],[-5,14],[-20,11],[17,16],[-31,-15],[-33,6],[-35,16],[33,-14],[30,6],[27,22],[13,25],[-24,23],[6,-26],[-9,-27],[-28,-32],[23,-29],[37,-30],[41,-19],[-41,-11],[-50,15],[-47,23],[44,14],[52,-8],[50,19]]
const layout=[["G", "Courtyard houses", 0, [["Gate lane", -3, -21, 6, 42], ["West lane", -28, -2, 25, 4], ["East lane", 3, -2, 25, 4], ["Hearth court", -13, -12, 10, 10], ["Kitchen", -25, -9, 12, 7], ["Grain store", -25, -18, 12, 9], ["Family room", -13, -18, 10, 6], ["Arched court", 3, -15, 10, 13], ["Reception room", 13, -9, 13, 7], ["Inner chamber", 13, -21, 13, 12], ["Staff room", 3, -21, 10, 6], ["Well court", -13, 2, 10, 13], ["Water room", -28, 2, 15, 7], ["Private chamber", -28, 9, 15, 12], ["Workroom", -13, 15, 10, 6], ["Stone court", 3, 2, 10, 10], ["Store", 13, 2, 10, 7], ["Workshop", 13, 9, 10, 9], ["Sleeping room", 3, 12, 10, 6]], [[0, -21, 2.8, 0], [0, 21, 3, 0], [-28, 0, 0, 4], [28, 0, 0, 4], [-3, -5.5, 0, 2.4], [-13, -5.5, 0, 2], [-19.0, -9, 2, 0], [-8, -12, 2.2, 0], [3, -5.5, 0, 2.4], [13, -5.5, 0, 2], [19.5, -9, 2, 0], [8, -15, 2.2, 0], [-3, 5.5, 0, 2.4], [-13, 5.5, 0, 2], [-20.5, 9, 2, 0], [-8, 15, 2.2, 0], [3, 5.5, 0, 2.4], [13, 5.5, 0, 2], [18.0, 9, 2, 0], [8, 12, 2.2, 0]]]]
const courts=[[-1, -1, 22, 16], [1, -1, 23, 19], [-1, 1, 25, 19], [1, 1, 20, 16]]
import {box as solid} from '../../climb/solids.js'
import {handmade} from '../handmade.js'

import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==6836)return
  const k=frame.span/2149.1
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
  const door={id:id+'-main',x:dx,z:dz,normal:PI,width:entry,length:Math.min(2*W,7),primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))

  function mapAt(a,b){
    const [x,z]=local(a,b)
    const r=plans[0].rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
    if(r)return {name,id:'G',room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
  }
  // Follow the hillside rather than levelling the complex.
  function walkAt(){}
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
    return abs(x)<29&&abs(z)<22||abs(x)<2.8&&z> -39&&z<38||abs(x)<61&&abs(z)<2.2
  }
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b,...rest)=>{
      const [x,z]=local(a,b)
      return abs(x)<1.34&&abs(z)<36||abs(z)<1.28&&abs(x)<48||prior?.call(data.mask,a,b,...rest)
    }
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
    if(part?.trees&&!part.trees.some(([u,v])=>hypot(u-a,v-b)<2.37*k))part.trees.push([a,b,'garden',{id:id+':tree:'+x+':'+z}])
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}
function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  let seed=89583605
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const point=(x,z)=>{const [a,b]=world(x,z);return [a,ground(a,b)+.036,b]}
  function strip(x,z,w,d,col){
    const a=w/2,b=d/2
    pave([point(x-a,z-b),point(x+a,z-b),point(x+a,z+b),point(x-a,z+b)],.036,col,ground,tri,0,2)
  }
  function lump(x,z,h,w,r,d,color,t=0){
    const [a,y,b]=point(x,z)
    box(a,y+h,b,w*k,r,d*k,-angle-t,color)
  }

  const rock=['#866651','#987f63','#62574b','#b09276','#ab8661','#beb099','#a6927f','#776a5d']
  const sand='#bfa47b',lime='#bda584',joint='#645745'
  const pick=()=>rock[Math.floor(rnd()*rock.length)]
  const floor=(x,z)=>ground(...world(x,z))
  function piece(x,z,w,d,lo,hi,colour,t=0){
    const [a,b]=world(x,z)
    box(a,(hi+lo)/2,b,w*k,hi-lo,d*k,-t,colour)
  }
  function contact(x,z,w,d,lo,hi){
    if(!store||!offset)return
    const [a,b]=world(x,z)
    store.add(solid(a+offset.x,b+offset.z,w*k/2,d*k/2,0,lo+offset.y,hi+offset.y,'smooth',{noGrip:true}))
  }
  // Each stretch is independently bedded into the slope. Uneven gaps expose lime mortar.
  function ruin(vertical,axis,from,to,height,end=height){
    const length=to-from,N=Math.ceil(length/1.14)
    const at=(u,v=0)=>vertical?[axis+v,u]:[u,axis+v]
    for(let i=0;i<N;i++){
      const span=length/N,u=from+(i+.5)*span,[x,z]=at(u)
      const m=floor(x,z),n=Math.max(1,Math.round((height+(end-height)*(i+.5)/N)/.39+rnd()*.8-.4))
      const h=n*.39,w=vertical?.63:span,d=vertical?span:.63
      contact(x,z,w,d,m-.48,m+h)
      piece(x,z,w+.006,d+.006,m-.41,m+h-.085,joint)
      for(let j=0;j<n;j++){
        const count=rnd()<.29?1:2
        for(let q=0;q<count;q++){
          const r=span/count,px=u+(q-(count-1)/2)*r
          const depth=.68+.16*rnd(),[X,Z]=at(px,(rnd()-.5)*.056),lo=m+j*.39
          piece(X,Z,vertical?depth:r-.02,vertical?r-.02:depth,lo+.006,lo+.324+.06*rnd(),pick(),(rnd()-.5)*.126)
        }
        if(j===n-1&&rnd()<.55)piece(x,z,.45,.37,m+h-.05,m+h+.12,pick(),rnd())
      }
    }
  }
  function arch(x,z,t,r,shoulder){
    const h=floor(x,z),c=cos(t),s=sin(t)
    const p=(u,v,y)=>{const [a,b]=world(x+c*u-s*v,z+s*u+c*v);return [a,h+y,b]}
    const face=(a,b,c,d,col)=>{quad(a,b,c,d,col);quad(d,c,b,a,col)}
    for(const a of sides){
      for(let j=0;j<7;j++){
        const q=j/7,v=(j+1)/7,arc=(f,l)=>[a*(r+l)*sin(f*PI/2),shoulder+(r+l)*cos(f*PI/2)*(1.18-.18*f)]
        const [u,b]=arc(q,0),[U,B]=arc(v,0),[m,y]=arc(q,.41),[M,Y]=arc(v,.41),col=pick()
        for(const depth of [-.425,.425])face(p(u,depth,b),p(U,depth,B),p(M,depth,Y),p(m,depth,y),col)
        face(p(u,-.425,b),p(u,.425,b),p(U,.425,B),p(U,-.425,B),joint)
        face(p(m,-.425,y),p(m,.425,y),p(M,.425,Y),p(M,-.425,Y),col)
      }
      for(let n=0;n<5;n++)piece(x+c*a*(r+.19),z+s*a*(r+.19),.38,.87,h+shoulder*n/5,h+shoulder*(n+1)/5-.012,pick(),t)
    }
  }
  // From the interpretation board to the shared track and the separate southern gumti.
  for(let j=-9;j<=8;j++)strip(0,j*4+1,2.55,4.06,sand)
  for(let j=-12;j<12;j++)strip(j*4+2,0,4.01,2.37,sand)
  for(let a of sides){
    ruin(false,-21,a<0?-6:1.4,a<0?-1.4:6,a<0?.81:2.18,a<0?2.18:.8)
    for(let j=0;j<5;j++)lump(a*(2.75+rnd()*1.9),-22-rnd()*3,.09,.42,.23,.37,pick(),rnd())
  }
  arch(0,-21,0,1.4,1.83)
  for(const [a,b,w,h] of courts){
    const edge=3+w,k=8+w/2
    const V=(x,i,j,l,r=l)=>ruin(true,a*x,b>0?i:-j,b>0?j:-i,b>0?l:r,b>0?r:l)
    const U=(z,i,j,l,r=l)=>ruin(false,b*z,a>0?i:-j,a>0?j:-i,a>0?l:r,a>0?r:l)
    const tall=a!==b
    V(3,2,4.3,.72,tall?2.23:1.07)
    V(3,6.7,h+2,tall?2.18:1.38,.37)
    if(tall)arch(a*3,b*5.5,PI/2,1.2,1.77)
    V(13,2,4.5,2.85,2.14)
    V(13,6.5,h+2,2.29,.66)
    arch(a*13,b*5.5,PI/2,1,1.85)
    V(edge,2,h+2,.43,tall?2.11:1.08)
    U(2,3,edge,.93,1.18)
    U(h+2,3,edge,.53,tall?2.61:1.06)
    U(9,13,k-1,2.27,1.24)
    U(9,k+1,edge,1.11,2.18)
    U(h-4,3,6.9,.71,1.31)
    U(h-4,9.1,13,1.73,1.1)
    if(a===-1&&b===-1){
      // Brick ring and the remnants of a cooking slab.
      for(let i=0;i<13;i++){
        const t=i*PI/7
        lump(-15+.65*cos(t),-3.52+.65*sin(t),.21,.28,.42,.2,'#8b5139',t+PI/2)
      }
      lump(-15,-3.52,.084,1.15,.14,1.12,'#403531')
      contact(-15,-3.52,1.47,1.47,floor(-15,-3.52)-.1,floor(-15,-3.52)+.4)
    }
    for(let i=0;i<4;i++){
      const x=a*(15+i*1.18),z=b*(h+.82)
      lump(x,z,.2,1.12,.46,.91,pick())
      lump(x,z,.47,1.15,.12,.95,lime)
      contact(x,z,1.12,.91,floor(x,z)-.17,floor(x,z)+.53)
    }
    // Beam sockets in the inner wall. Isolated inlaid stone thresholds.
    for(let i=0;i<5;i++)lump(a*12.571,b*(7.11+i*.69),1.39,.084,.186,.233,'#3e3428')
    for(let j=0;j<9;j++)strip(a*(4+2.25*j),b*5.5,2.26,1.7,'#ab9171')
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)strip(a*(5+i*1.51),b*(h-2.8+1.62*j),1.482,1.58,pick())
    for(let i=0;i<6;i++)for(let j=0;j<3;j++)lump(a*(5+i*1.15),b*(7.91+j*1.1),.029,1.127,.068,1.065,pick(),rnd()*.023)
    for(const x of [3,13])for(let j=0;j<4;j++)lump(a*(x-.21),b*(4.84+j*.44),.036,1.04,.085,.42,lime)
    for(let i=0;i<12;i++){
      const x=a*(edge-.9-rnd()*2),z=b*(10+rnd()*(h-9))
      lump(x,z,.11,.32+.3*rnd(),.19+rnd()*.22,.32,pick(),rnd()*PI)
    }
    // Sink a stone trough into the rear yard, away from the through path.
    const x=a*(edge-2.4),z=b*3.28
    lump(x,z,.12,2.31,.29,1.04,rock[2])
    for(const u of sides){
      lump(x+u*1.05,z,.33,.23,.23,1.03,rock[1])
      lump(x,z+u*.45,.33,1.94,.23,.16,rock[4])
    }
    contact(x,z,2.31,1.04,floor(x,z)-.09,floor(x,z)+.46)
    if(a<0&&b>0)contact(-10,12,2.18,2.18,floor(-10,12)-.1,floor(-10,12)+.58)
    if(a<0&&b>0)for(let j=0;j<16;j++){
      const t=j*PI/8
      lump(-10+cos(t),12+sin(t),.26,.432,.59,.37,pick(),t+PI/2)
    }
    for(let j=0;j<10;j++){
      const x=a*(7+j*1.81),z=b*(h+3.72+rnd()*2)
      lump(x,z,.13,.55,.29,.43,pick(),rnd())
    }
  }
}

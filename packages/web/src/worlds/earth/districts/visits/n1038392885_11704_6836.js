// Metcalfe Guest House, Mehrauli. OSM contributors n1038392885.
// DDA conservation report pp 3–5. Gallery order, service annex and roof access interpreted.
const id='n1038392885',name='Metcalfe Guest House',owner=11704,lat=28.5230419,lon=77.1863121,angle=.025
const W=9.3,D=7.6,H=.51,toe=9.43,round=false,high=8.62,entry=2.04,axis=0
const grove=[[-13.66,8.1],[16.5,2.33],[12,15.4],[-11.7,23.21],[-9.77,34.13],[12.07,40.24],[-12.7,-13.2],[16.9,-10.2]]
const layout=[["G", "Interpretation Centre", 0.51, [["Kahani Delhi Ki", -9.3, 3.4, 18.6, 4.2], ["Sufiyana", -9.3, -3.4, 4.7, 6.8], ["Zikr-e-Delhi", -9.3, -7.6, 18.6, 4.2], ["Ecology", 4.6, -3.4, 4.7, 6.8], ["Conservation", -4.6, -3.4, 9.2, 6.8], ["Staff room", 9.3, -7.6, 4.9, 3.7], ["Pantry", 9.3, -3.9, 4.9, 3.9], ["Terrace stair", 9.3, 0, 2.2, 7.6], ["Service court", 11.5, 0, 2.7, 7.6], ["Bath steps", -1.1, -11.2, 2.2, 3.6]], [[0, 7.6, 2.04, 0], [0, 3.4, 2.15, 0], [0, -3.4, 2.15, 0], [0, -7.6, 2, 0], [9.3, -5.4, 0, 1.6], [11.8, -3.9, 1.6, 0]]], ["B1", "Plunge bath", -1.48, [["Bath stair", -1.1, -11.2, 2.2, 3.6], ["Plunge bath", -3.6, -14.3, 7.2, 3.1]], [[0, -11.2, 2.2, 0]]], ["R", "Terrace", 4.92, [["Landing", 9.3, -2, 2.2, 2], ["East terrace", 4.6, -7.6, 4.7, 15.2], ["South parapet", -9.3, 3.4, 13.9, 4.2], ["West terrace", -9.3, -7.6, 4.7, 11], ["North parapet", -4.6, -7.6, 9.2, 4.2], ["Staff terrace", 9.3, -7.6, 4.9, 5.6]], [[9.3, -1, 0, 1.65]]], ["R2", "Upper roof", 6.38, [["Roof steps", -1.2, 3.4, 2.4, 2.6], ["Gateway roof", -4.6, -3.4, 9.2, 6.8]], [[0, 3.4, 2.4, 0]]]]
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
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:Math.min(2*W,7),primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  for(const [i,j,x,z,label] of [[0,1,0,-9.5,'Bath steps'],[0,2,10.4,3.8,'Terrace stair'],[2,3,0,4.7,'Roof steps']]){
    for(const [a,b] of [[i,j],[j,i]])plans[a].features.push({kind:'stairs',name:label,x,z,id:id+a+b,connectionId:id+'-'+i+j,to:[plans[b].id]})
  }
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(dy<p.y-.39||dy>p.y+3.8||(p.id==='B1'&&dy>-.46))continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>28||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(abs(x-10.4)<.91&&z>=0&&z<=7.6)return state.Y+H+4.41*(7.6-z)/7.6
    if(abs(x)<1.11&&z>=3.4&&z<=6&&y>4)return state.Y+4.92+1.46*(6-z)/2.6
    if(abs(x)<1.1&&z<=-7.6&&z>=-11.2)return state.Y+H+1.99*(z+7.6)/3.6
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
    if(abs(x)<2.45&&z>4&&z<49)return true
    return (round?hypot(x,z)<4.66:(x>-9.48&&x<14.42&&abs(z)<7.84)||(abs(x)<4&&z<0&&z>-14.5))||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-9.29,14.19,-7.59,7.59],[-3.59,3.59,7.58,14.29]])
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
    hit(x,z,w,d-.32,bottom,h,0,{noGrip:false,masonry:true})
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


  const buff='#dec199',red='#a85e46',trim='#edd9ae',dark='#635548',moss='#77745c'
  function wall(x,z,w,d,y,h,c){
    block(x,y+h/2,z,w,h,d,c)
    hit(x,z,w,d,y,y+h,0,{noGrip:false,masonry:true})
  }
  // Pointed archivolts. Local u follows the facade and v is the face offset.
  function bay(x,z,y,w,h,t,col){
    const c=cos(t),s=sin(t)
    const Q=(u,r,v)=>P(x+u*c-v*s,y+r,z+u*s+v*c)
    const face=(A,B,C,E,k)=>{quad(A,B,C,E,k);quad(E,C,B,A,k)}
    const arch=u=>h*(.54+.395*Math.sqrt(max(0,1-u*u*.76-u*.24)))
    for(const a of sides){
      for(let j=0;j<5;j++){
        const f=j/5,g=(j+1)/5,u=a*w*f*.5,v=a*w*g*.5,b=arch(f),d=arch(g)
        for(const l of [-.17,.17]){
          face(Q(u,b,l),Q(v,d,l),Q(v,h,l),Q(u,h,l),col)
          face(Q(u,b,l*1.04),Q(v,d,l*1.04),Q(v,d+.082,l*1.04),Q(u,b+.082,l*1.04),trim)
        }
        face(Q(u,b,-.17),Q(u,b,.17),Q(v,d,.17),Q(v,d,-.17),dark)
      }
    }
  }


  const timber='#683e2b',iron='#42342e',paper='#f9e6bf',glass=['#377c79','#39929a','#8bac79','#6bafb7'],ash='#a69a85',tile='#ad6c50'
  // Small alternating stones and lime joints on the garden elevation.
  function facade(x,z,w,h,y=H){
    wall(x,z,w,.54,y,h,joint)
    const n=Math.ceil(h/.29)
    for(let j=0;j<n;j++){
      let a=-w/2
      while(a<w/2-.01){
        let b=min(w/2,a+.24+rnd()*.62)
        if(w/2-b<.17)b=w/2
        block(x+(a+b)/2,y+(j+.5)*h/n,z+.267,b-a-.014,h/n-.016,.064+rnd()*.034,pick(old))
        a=b
      }
    }
  }
  deck(0,0,18.6,15.2,H,-1.62,ash)
  deck(11.75,0,4.9,15.2,H,-1.62,ash)
  deck(0,0,18.6,15.2,4.92,4.65,stone[1])
  deck(11.75,-3.8,4.9,7.6,4.92,4.65,stone[1])
  for(let j=0;j<15;j++)for(let i=0;i<19;i++){
    const x=-9.3+(i+.5)*18.6/19,z=-7.6+(j+.5)*15.2/15
    block(x,H+.005,z,.974,.016,1.007,pick(['#bbb2a2','#bdb5a7','#b7af9f','#c1b6a6']))
    block(x,4.926,z,.966,.019,1.001,pick())
  }
  stairs(0,0,0,toe,D,3.61,0,H,3)
  stairs(0,11.71,0,toe,D,4.06,0,H,3)
  stairs(0,10.4,0,7.6,0,1.82,H,4.92,25,.12)
  stairs(0,0,0,6,3.4,2.22,4.92,6.38,9)
  // Rear plunge bath. The empty stone bed meets the foot of the flight.
  stairs(PI,0,0,11.2,7.6,2.2,-1.48,H,12)
  deck(0,-12.75,7.2,3.1,-1.48,-1.86,joint)
  for(let i=0;i<10;i++)for(let j=0;j<5;j++)block(-3.24+.72*i,-1.474,-14+.62*j,.705,.02,.607,pick(old))
  for(const a of sides){
    wall(a*2.35,-9.4,2.5,3.6,-1.65,2.16,stone[1])
    wall(a*3.48,-12.76,.24,3.1,-1.52,2.29,joint)
    block(a*3.48,.82,-12.76,.39,.11,3.2,buff)
    wall(a*2.69,-11.28,1.76,.16,-1.46,1.83,moss)
  }
  wall(0,-14.14,7.2,.32,-1.52,2.29,joint)
  block(0,.81,-14.14,7.4,.13,.46,trim)
  // Central opening and two coloured glazed doors on either side.
  for(const [x,w] of [[-8.95,.7],[-6.73,2.06],[-2.46,2.88],[2.46,2.88],[6.73,2.06],[8.95,.7]])facade(x,7.33,w,4.17)
  for(const [x,w] of [[-8.18,.84],[-4.8,1.8],[0,2.04],[4.8,1.8],[8.18,.84]]){
    const h=w<1?2.89:3.74
    bay(x,7.4,H,w,h,0,stone[1])
    block(x,H+(h+4.17)/2,7.33,w,4.17-h,.54,'#967961')
    if(x===0)continue
    const bottom=w<1?H+1:H
    wall(x,7.32,w,.14,H,bottom-H+1.01,timber)
    hit(x,7.32,w,.17,H,H+2.71)
    for(let j=0;j<4;j++)for(let n=0;n<4;n++){
      const u=x-w/2+(j+.5)*w/4
      block(u,bottom+1.16+.29*n,7.32,w/4-.037,.255,.093,pick(glass))
    }
    for(let j=-2;j<=2;j++)block(x+w*j/4,bottom+1.55,7.32,.044,1.31,.122,timber)
  }

  for(const z of [-7.33,-3.4,3.4]){
    const rear=z< -6
    for(const a of sides){
      const wallEnd=rear?9.3:5.87
      wall(a*(1.09+wallEnd)/2,z,wallEnd-1.09,rear ? .54 : .36,H,4.14,stone[3])
      if(!rear){
        wall(a*8.47,z,1.66,.36,H,4.14,stone[3])
        bay(a*6.755,z,H,1.77,3.67,0,buff)
        block(a*6.755,4.4,z,1.78,.51,.36,joint)
      }
    }
    bay(0,z,H,2.18,3.79,0,buff)
    block(0,4.49,z,2.19,.35,.42,joint)
  }
  for(const a of sides){
    for(const b of sides)wall(a*4.6,b*2.24,.4,2.32,H,4.14,stone[1])
    bay(a*4.6,0,H,2.16,3.86,PI/2,buff)
    block(a*4.6,4.48,0,.4,.35,2.16,stone[1])
    for(let j=0;j<4;j++){
      const z=-6.94+j*4.62
      block(a*4.12,4.46,z,8.14,.19,.19,timber)
    }
    wall(a*9.14,1.45,.32,12.29,H,4.14,stone[1])
    wall(a*9.14,-6.96,.32,1.27,H,4.14,stone[1])
    if(a<0)wall(a*9.14,-5.51,.32,1.7,H,4.14,stone[3])
    else bay(a*9.14,-5.51,H,1.63,3.65,PI/2,stone[1])
    for(let i=0;i<4;i++){
      const z=-4.8+3.05*i
      block(a*8.95,2.57,z,.07,2.59,1.25,dark)
      for(let k=0;k<3;k++)for(let n=0;n<4;n++)block(a*8.87,2+.37*n,z+.34*(k-1),.053,.336,.31,pick(glass))
      bay(a*8.76,z,H+1.1,1.26,2.45,PI/2,buff)
    }
    wall(a*9.15,3.71,.24,7.46,4.92,.38,stone[2])
    wall(0,a*7.45,18.6,.29,4.92,.42,stone[1])
    block(0,5.37,a*7.45,18.76,.075,.42,trim)
  }
  // Former principal room, high parapet, fireplace and remaining upper wall.
  deck(0,0,9.2,6.8,6.38,6.14,stone[1])
  for(const a of sides){
    wall(a*4.48,0,.24,6.76,4.92,1.48,stone[3])
    wall(a*2.89,3.28,3.42,.24,4.92,1.48,stone[1])
    block(a*2.89,6.47,3.28,3.47,.13,.38,trim)
  }
  wall(0,-3.24,9.2,.32,4.92,1.48,joint)
  for(let j=0;j<12;j++){
    const h=2.51-.107*j-.19*rnd()
    wall(-3.23+.29*j,-1.87,.291,.54,6.38,h,pick(old))
  }
  for(const x of [-3.82,-2.08])block(x,1.44,-3.04,.26,1.86,.5,trim)
  block(-2.95,1.25,-3.17,1.52,1.54,.24,'#352e2b')
  block(-2.95,2.39,-3,2.38,.2,.68,buff)
  block(-2.95,2.55,-3,2.51,.12,.72,trim)
  hit(-2.95,-3,2.41,.6,H,2.59)
  // Staff wing and pantry on the service court.
  wall(14.04,-3.8,.32,7.6,H,4.14,stone[3])
  wall(11.68,-7.44,4.9,.32,H,4.14,joint)
  for(const z of [-3.9,-.13]){
    wall(10.16,z,1.72,.26,H,4.14,stone[3])
    wall(13.86,z,.66,.26,H,4.14,stone[3])
    block(12.28,3.9,z,2.5,1.46,.26,stone[3])
  }
  wall(13.28,-6.63,1.14,.65,H,1.47,timber)
  wall(10.27,-2.18,1.02,2.75,H,.89,'#855c3f')

  block(10.27,1.44,-2.18,1.15,.075,2.79,trim)
  block(10.3,1.49,-2.05,.73,.049,1.01,iron)
  for(let n=0;n<8;n++)block(13.28,.68+n*.16,-6.29,.78,.05,.07,'#e4dbc2')

  // Freestanding illuminated exhibits. Each panel has different framed compositions.
  function display(x,z,t,n){
    const c=cos(t),s=sin(t),face=(u,y,v,w,h,d,k)=>block(x+u*c-v*s,H+y,z+u*s+v*c,w,h,d,k,t)
    face(0,1.37,0,1.49,2.24,.095,iron)
    face(0,1.36,.061,1.38,2.11,.028,paper)
    face(0,2.24,.09,1.32,.23,.03,['#77412f','#315874','#934929','#46744f','#805d3c'][n])
    for(const a of sides){
      face(.61*a,.24,0,.053,.48,.056,iron)
      face(.61*a,.041,0,.078,.082,.45,iron)
      face(.32*a,1.66,.085,.57,.62,.025,pick(old))
      for(let j=0;j<5;j++)face(.32*a,.59+.113*j,.09,.52-.055*(j%2),.028,.014,stone[3])
    }
    for(let j=0;j<7;j++)face(-.49+j*.165,1.55+.025*j,.113,.111,.17+.21*rnd(),.029,pick([paper,trim,tile]))
    hit(x,z,1.49,.26,H,H+2.51,t)
  }
  for(const a of sides){
    for(let j=0;j<2;j++){
      const x=a*(2.04+j*2.28)
      display(x,3.86,0,0)
      display(x,-3.86,PI,2)
    }
    for(const z of [-2.1,2.13])display(a*8.19,z,a*PI/2,a>0?3:1)
    display(3.01,2.79*a,a>0?PI:0,4)
  }
  // Timber rafters, suspended lights and ceiling fans.
  for(let j=-6;j<=6;j++)block(j*1.38,4.58,0,.1,.14,14.85,timber)
  for(let j=-4;j<=4;j++)block(0,4.43,j*1.61,17.94,.19,.17,timber)
  for(const [x,z] of [[0,0],[6.7,0],[-6.7,0],[0,5.27],[0,-5.27]]){
    block(x,4.15,z,.09,.65,.09,iron)
    for(let j=0;j<3;j++)block(x,3.88,z,1.62,.061,.091,iron,j*PI/3)
    for(const a of sides)block(x+a*1.33,4.34,z,.095,.073,1.35,'#fff3b4')
  }
  for(const a of sides){
    stairs(0,a*4.8,0,9.43,D,2.57,0,H,3)
    for(let i=0;i<2;i++){
      const x=a*(6.93+i*1.43)
      wall(x,8.35,1.71,.68,0,.42,stone[3])
      block(x,.46,8.35,1.82,.09,.74,trim)
      for(let j=0;j<4;j++)block(x-.4+j*.26,.56+.07*j,8.35,.29,.15+.13*j,.43,pick(old))
    }
    for(let j=0;j<3;j++){
      const x=a*(6.02+j*.62),z=14.5+8.83*j
      for(const u of sides)block(x+.83*u,.19,z,.23,.49,.65,stone[3])
      wall(x,z,2.38,.72,.39,.17,stone[1])
    }
  }
  for(let i=0;i<13;i++){
    const z=9.39+4.51*i,end=i===12?z+4.53:9.39+4.51*(i+1)
    path([[-1.38,z],[1.38,z],[1.38,end],[-1.38,end]])
  }
}

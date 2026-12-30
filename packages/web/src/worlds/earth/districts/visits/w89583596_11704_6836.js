// Jamali Kamali Mosque. OSM contributors way 89583596 traces the precinct, not a building.
// ASI 87960 p162, INTACH Mehrauli booklet and p0, p2 in masjid. Ancillary rooms, access and heights interpreted.
const id='w89583596',name='Jamali Kamali Mosque',owner=11704,lat=28.5194572,lon=77.187025,angle=-1.56
const W=17.4,D=5.6,H=.55,toe=7.27,round=false,high=12.94,entry=4.9,axis=0
const grove=[[-18.8,23.8],[19.8,22.3],[18.75,11.3],[13.3,31.7],[-12.82,30.6]]
const layout=[["G", "Prayer hall", 0.55, [["Central bay", -4.2, -5.6, 8.4, 11.2], ["South arcade", -10.8, -5.6, 6.6, 11.2], ["North arcade", 4.2, -5.6, 6.6, 11.2], ["South end bay", -17.4, -2.62, 6.6, 8.22], ["North end bay", 10.8, -2.62, 6.6, 8.22], ["Caretaker’s room", -17.4, -5.6, 6.6, 2.98], ["Prayer mat store", 10.8, -5.6, 6.6, 2.98], ["South stair", -19.54, -4, 2.14, 9.6]], [[0, 5.2, 4.9, 0], [-7.5, 5.2, 4.32, 0], [7.5, 5.2, 4.32, 0], [-14.1, 5.2, 4.32, 0], [14.1, 5.2, 4.32, 0], [-4.2, 0, 0, 4.4], [4.2, 0, 0, 4.4], [-10.8, 0, 0, 4.4], [10.8, 0, 0, 4.4], [-14.1, -2.62, 1.68, 0], [14.1, -2.62, 1.68, 0]]], ["R", "Roof terrace", 7.31, [["South landing", -19.54, -5.6, 2.14, 2.8], ["Terrace", -17.4, -5.6, 34.8, 11.2]], [[-17.4, -4.18, 0, 2.35]]]]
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
  for(const p of plans)p.features.push({kind:'stairs',id:id+p.id,name:'South stair',x:-18.47,z:-3.86,connectionId:id+'-stair',to:[p.id==='G'?'R':'G']})
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(dy<p.y-.6||dy>p.y+6.36)continue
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
    if(abs(x)<17.5&&z>4&&z<31||abs(x)<2.2&&z>30&&z<49||x>15&&x<35&&abs(z-18)<2.1||x< -17&&x> -20&&abs(z)<10)return true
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
    hit(x,z,w,d,bottom,h,0,{noGrip:false,masonry:true})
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

  const red='#9e5037',sand='#dbad88',white='#f1dec2',dark='#633b2d',roof=7.31
  const tint=()=>pick([red,'#ac5843','#985141','#944631','#ad6047'])
  const panel=(a,b,c,d,col)=>{quad(a,b,c,d,col);quad(d,c,b,a,col)}
  const bays=[-14.1,-7.5,0,7.5,14.1]
  function mass(x,z,w,d,y,h,c){
    block(x,y+h/2,z,w,h,d,c);hit(x,z,w,d,y,y+h,0,{noGrip:false,masonry:true})
  }
  // Masonry ring with pointed apex and recessed soffit. Same spring lines across the aisle.
  function arch(x,z,r,depth,base,spring,rise,cap,cross=false,trim=white){
    const point=(u,h,v)=>cross?P(x+v,h,z+u):P(x+u,h,z+v)
    for(const sign of sides){
      const pt=(i,g,v)=>{const q=i/12
        return point(sign*(r+g)*(1-q*q),base+spring+(rise+g)*q,v)}
      for(let i=0;i<12;i++){
        const a=depth/2,b=-a
        panel(pt(i,0,b),pt(i+1,0,b),pt(i+1,0,a),pt(i,0,a),pick(old))
        for(const v of [a,b]){
          const top=j=>point(sign*(r+.32)*(1-(j/12)**2),cap,v)
          panel(pt(i,0,v),pt(i+1,0,v),top(i+1),top(i),cross?pick():red)
          for(const [lo,hi,col] of [[0,.21,trim],[.21,.32,i%2?stone[2]:sand]]){
            const d=v+Math.sign(v)*.026
            panel(pt(i,lo,d),pt(i+1,lo,d),pt(i+1,hi,d),pt(i,hi,d),col)
          }
        }
      }
      const u=sign*(r+.144)
      block(cross?x:x+u,base+spring/2,cross?z+u:z,cross?depth+.11:.286,spring,cross?.286:depth+.11,trim)
    }
    if(cross)hit(x,z,depth,2*r,base+spring+.39,cap)
    else hit(x,z,2*r,depth,base+spring+.39,cap)
  }
  function rosette(x,y,z,r){
    for(let i=0;i<16;i++){
      const a=i*PI/8,b=(i+1)*PI/8
      const p=(t,w)=>P(x+r*w*cos(t),y+r*w*sin(t),z)
      panel(p(a,.6),p(a,1),p(b,1),p(b,.6),i%2?sand:white)
      tri(p(a,.64),p(b,.64),P(x,y,z+.049),i%2?red:dark)
    }
  }
  deck(0,0,34.8,11.2,H,-1.21,joint)
  for(let i=0;i<35;i++)for(let j=0;j<12;j++){
    const x=(i-17)*34.8/35,z=(j-5.5)*11.2/12
    block(x,H+.012,z,.98,.027,.917,pick(['#ceb596','#ceb295','#d7bfa6','#e0caaa']))
    if(!(j%3))block(x,H+.029,z-.429,.986,.009,.056,red)
  }
  mass(0,-5.31,34.8,.58,H,6.5,pick(old))
  for(const s of sides){
    mass(s*17.1,0,.6,11.2,H,6.5,stone[1])
    for(const u of [4.2,10.8]){
      for(const v of sides)mass(s*u,3.65*v,.77,2.9,H,6.49,pick())
      arch(s*u,0,2.2,.77,H,2.62,2.47,7.05,true,stone[0])
    }
    for(const t of sides)mass(s*14.1+t*1.97,-2.62,2.26,.24,H,6.5,stone[1])
    mass(s*14.1,-2.62,1.68,.24,H+2.48,4.02,stone[0])
    for(let j=0;j<3;j++){
      mass(s*14.1,-4.69,4.37,.49,H+.29+j*.57,.096,dark)
      for(let i=-3;i<=3;i++)block(s*14.1+i*.56,H+.46+j*.57,-4.69,.49,.23,.39,i%2?red:stone[1])
    }
  }
  let left=-17.4
  for(const x of bays){
    const r=x?2.16:2.45,b=x-r
    mass((left+b)/2,5.18,b-left,.84,H,6.5,pick(old))
    if(x!==-14.1){
      const u=(left+b)/2
      for(let i=0;i<7;i++)block(u,H+.45+i*.9,5.62,b-left-.034,.87,.08,pick())
      for(const y of [1.12,3.92]){
        block(u,H+y,5.69,1.05,1.72,.065,red)
        block(u,H+y,5.74,.76,1.49,.066,sand)
      }
    }
    left=x+r
    arch(x,5.18,r,.84,H,2.39,x?2.1:2.68,7.08)
    stairs(0,x,0,toe,D,x?3.93:4.86,ground(...world(x,toe))-Y,H,4)
    for(const s of sides)rosette(x+s*1.79,H+4.36,5.67,.279)
    // Recessed west wall niche, flanking pilasters and contrasting bands.
    block(x,H+1.72,-4.987,2.18,3.44,.095,red)
    block(x,H+1.58,-4.91,1.71,3.16,.11,shadow)
    arch(x,-4.78,.88,.21,H,2.09,1.21,H+3.79,false,sand)
    for(let j=-3;j<=3;j++)block(x+j*.258,H+.58,-4.68,.12,.51,.05,j%2?stone[2]:red)
  }
  mass(16.83,5.18,1.14,.84,H,6.5,stone[1])
  for(let i=-18;i<=18;i++){
    block(i*.934,6.45,5.651,.912,.91,.16,red)
    block(i*.934,6.46,5.748,.638,.68,.067,sand)
    block(i*.934,6.47,5.803,.29,.54,.053,dark)
  }
  for(const y of [5.93,6.978])block(0,y,5.68,34.82,.134,.26,white)
  for(const s of sides){
    mass(s*3.94,5.77,.98,1.26,H,9.01,red)
    for(let j=0;j<12;j++){
      block(s*4.24,H+.38+j*.748,6.455,.36,.729,.26,tint())
      if(j%3===0)block(s*4.24,H+.69+j*.748,6.518,.49,.082,.41,sand)
    }
    rosette(2.72*s,8.36,6.41,.44)
  }
  arch(0,5.9,3.45,.91,H,4.44,3.74,9.56,false,sand)
  block(0,9.56,5.9,8.93,.178,1.33,white)
  block(0,6.39,5.96,2.03,.27,.68,red)
  for(let j=-3;j<=3;j++)block(j*.231,6.91,5.925,.112,.86,.36,sand)
  block(0,7.41,6,2.15,.164,.85,dark)
  // Open central drum, shallow stone dome and interior shell.
  for(const s of sides){
    deck(s*10.8,0,13.2,11.2,roof,7,stone[1])
    deck(0,s*4.9,8.4,1.4,roof,7,stone[1])
    mass(s*16.78,-5.32,1.34,1.23,roof,.94,red)
    for(let j=0;j<17;j++)block(s*16.78,.25+j*.504,-5.46,1.49,.48,1.49,pick(old),PI/4*(j%2))
  }
  function skin(i,j){
    const a=i*PI/16,t=j*PI/26
    return P(4.24*cos(a)*cos(t),8.29+3.69*sin(t),4.24*sin(a)*cos(t))
  }
  for(let i=0;i<32;i++){
    for(let j=0;j<13;j++)panel(skin(i,j),skin(i,j+1),skin(i+1,j+1),skin(i+1,j),pick(old))
    // Close the square terrace corners into the circular drum at both slab faces.
    const edge=(t,y,outer)=>{
      const r=outer?4.2/max(abs(cos(t)),abs(sin(t))):4.13
      return P(r*cos(t),y,r*sin(t))
    }
    const u=i*PI/16,v=(i+1)*PI/16
    for(const y of [7,roof])panel(edge(u,y,true),edge(v,y,true),edge(v,y,false),edge(u,y,false),stone[1])
    block(4.13*cos(u),7.53,4.13*sin(u),.26,1.61,.832,pick(),u)
  }
  hit(0,0,8.41,8.41,6.78,12.04)
  for(let j=0;j<5;j++)block(0,11.99+j*.145,0,.97-j*.19,.159,.97-j*.19,red)
  deck(-18.47,-4.2,2.14,2.8,roof,-.5,stone[1])
  stairs(0,-18.47,0,11.22,-2.8,1.94,ground(...world(-18.47,11.22))-Y,roof,48,.08)
  for(const s of sides)for(let j=0;j<16;j++){
    const z=7.25+(j+.5)*1.55
    path([[s*16.9,z-.79],[s*16.9,z+.79],[0,z+.79],[0,z-.79]])
  }
  path([[-1.49,31.92],[1.49,31.92],[1.64,49],[-1.58,49]])
  path([[15.8,17],[15.8,19],[34.3,19.63],[34.3,17.6]])
  for(const s of sides)for(let j=0;j<17;j++){
    const x=17.21*s,z=7+j*1.43
    if(s>0&&z>15&&z<21||s<0&&j<3)continue
    const y=ground(...world(x,z))-Y
    mass(x,z,.53,1.43,y-.4,1.25,pick(old))
    block(x,y+.914,z,.69,.139,1.43,pick())
  }
}

// Ahinsa Sthal · OSM contributors n6153087587, n10873416705, n6153129085.
// Marble terrace and granite figure based on Commons Ahinsa Sthal.jpg and Ahinsa Sthal mehrauli.jpg.
// Grade, scale of court and undercroft rooms inferred.
const id='n6153087587',name='Ahinsa Sthal',owner=11705,lat=28.5205885,lon=77.1902316,angle=-1.57
const W=9,D=5.8,H=3.32,toe=2,round=false,high=8.82,entry=3.2,axis=17
const grove=[[-13,-6],[-10,-9],[3,-10],[7,-9],[16,-6],[-15,4],[20,-7]]
const layout=[["G", "Hill entrance", 0.12, [["Wall stair", 9, 0.4, 8, 3.2], ["Shoe room", 4.5, -5.8, 4.5, 5.8], ["Staff room", 0, -5.8, 4.5, 5.8], ["Store", -4.5, -5.8, 4.5, 5.8], ["Water room", -9, -5.8, 4.5, 5.8]], [[9, -2.81, 0, 1.795], [4.5, -2.81, 0, 1.795], [0, -2.81, 0, 1.795], [-4.5, -2.81, 0, 1.795]]], ["T", "Mahavira terrace", 3.32, [["Viewpoint", 5.4, -5.8, 3.6, 11.6], ["Marble court", -5.4, 2.35, 10.8, 3.45], ["Lion platform", -5.4, -1.7, 10.8, 4.05], ["West walk", -5.4, -5.8, 10.8, 4.1], ["Flag terrace", -9, -5.8, 3.6, 11.6]], [[9, 2, 0, 3.2]]]]
const stone=["#8b7569","#846558","#ae9282","#785e52","#a27d65"]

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
  const door={id:id+'-main',x:dx,z:dz,normal:-angle+PI/2,width:entry,length:Math.min(2*W,7),primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:code==="G"?2:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  for(const [i,j,x,z,label] of [[0,1,9,2,'Wall stair']]){
    for(const [a,b] of [[i,j],[j,i]])plans[a].features.push({kind:'stairs',name:label,x,z,id:id+a+b,connectionId:id+'-'+i+j,to:[plans[b].id]})
  }
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(p.id==='G'&&abs(z-2)<1.6&&x>9&&x<17)return {name,id:'G',room:'Wall stair',plans,x,z,outline:true,planAngle:angle,obstacles:[]}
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
    if(abs(z-2)<1.6&&x>=9&&x<=17)return state.Y+H*(17-x)/8
    // A direct arrival above the solid eastern retaining wall has only one floor.
    if(abs(x)<8.95&&z>.25&&z<5.75)return state.Y+H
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
    return abs(x)<9.45&&abs(z)<6.1||x>8&&x<20&&z> -4.1&&z<4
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-9,9,-5.8,5.8],[9,17,-3.6,-.4]])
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
    hit(x,z,w-.32,d-.32,bottom,h)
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
    hit(x,z,w,d,y,y+h)
  }

  const marble=['#e5e2d8','#dcdcd1','#cfcec5','#e1dfd4'],iron='#474038'
  deck(0,0,18,11.6,H,3.02,marble[1])
  deck(0,-2.9,18,5.8,.12,-.47,light)
  stairs(-PI/2,0,2,17,9,3.2,0,H,20,.17)
  wall(0,2.9,18,5.8,-.59,3.61,joint)
  // Dressed granite at the eastern retaining wall and the north entry.
  for(const [start,end] of [[-5.8,-3.83],[-1.81,.29],[3.74,5.8]]){
    for(let j=0;j<9;j++)for(let i=0;i<3;i++){
      const dz=(end-start)/3
      block(9.015,.19+.335*j,start+dz*(i+.5),.074,.317,dz-.013,pick(old))
    }
  }
  for(const z of [-3.79,-1.84])block(9.04,1.25,z,.24,2.5,.13,stone[2])
  block(9.1,2.56,-2.82,.31,.19,2.36,light)
  for(let i=0;i<12;i++)block(9.04,2.83,-3.8+i*.177,.12,.29,.152,pick())
  for(let i=-9;i<9;i++)for(let j=0;j<10;j++){
    block(i+.5,j*.319-.015,5.81,.987,.302,.069,pick(old))
  }
  for(const z of [-5.63,-.17]){
    wall(0,z,18,.34,.12,2.9,light)
    for(let i=0;i<16;i++)block(i*1.1-8.25,.58,z+(z<-1?.18:-.18),1.09,.89,.05,pick())
  }
  wall(-8.83,-2.9,.34,5.8,.12,2.9,light)
  for(const x of [-4.5,0,4.5,8.83]){
    wall(x,-4.76,.32,2.08,.12,2.9,light)
    wall(x,-.95,.32,1.9,.12,2.9,light)
    wall(x,-2.81,.32,1.82,2.46,.56,light)
    for(const z of [-3.75,-1.87])block(x,1.3,z,.37,2.35,.085,iron)
    block(x,2.44,-2.81,.37,.13,1.97,iron)
  }
  for(let i=0;i<4;i++){
    const x=6.75-4.5*i
    wall(x,-4.81,3.1,.68,.12,.56,pick())
    for(let j=0;j<(i===0?5:2);j++){
      block(x,.75+j*.31,-4.78,3.12,.066,.69,iron)
      for(let q=0;q<5;q++)block(x-1.22+.61*q,.896+j*.31,-4.72,.42,.203,.41,pick(old))
    }
    block(x,2.97,-2.87,1.52,.09,.36,'#fff9c9')
    wall(x,-.76,2.41,.65,.12,.47,pick())
    block(x,.62,-.76,2.5,.12,.73,i===1?'#9b5345':light)
    for(let n=0;n<5;n++)for(let m=0;m<6;m++)block(x-1.8+n*.9,.127,-5.27+m*.94,.891,.024,.93,pick(marble))
  }
  for(let i=0;i<24;i++)for(let j=0;j<6;j++){
    block(-8.625+.75*i,H+.008,-4.835+1.934*j,.742,.018,1.923,pick(marble))
  }
  for(const a of sides){
    wall(0,a*5.71,18,.19,H,.59,joint)
    for(let i=0;i<20;i++)block(i*.9-8.55,H+.63,a*5.71,.894,.107,.27,pick(marble))
    for(const z of [-2.78,4.68]){
      const len=z<0?6.06:2.18
      wall(a*8.89,z,.22,len,H,.77,stone[2])
      block(a*8.89,H+.81,z,.29,.11,len,light)
    }
  }
  wall(-8.89,2,.22,3.2,H,.77,stone[2])
  // Deep mouldings, dark polished apron, incised petals and low railing.
  wall(0,0,10.62,3.33,H,.23,'#383131')
  for(let j=0;j<7;j++){
    const t=[0,.19,.12,.31,.27,.19,.27][j]
    block(0,H+.31+j*.16,0,5.35-t,.162,2.82-t,j%2?'#9e7563':'#bd9d85')
  }
  hit(0,0,5.36,2.82,H,H+5.43)
  for(let j=0;j<26;j++){
    block(-2.43+j*.194,H+.81,1.32,.16,.27,.095,pick(old))
    block(-2.43+j*.194,H+.39,1.365,.113,.1,.073,light)
  }
  for(let j=0;j<=10;j++)block(-5.1+1.02*j,H+.33,1.68,.038,.65,.038,light)
  block(0,H+.65,1.68,10.21,.041,.04,light)
  path([[17,.35],[23,.35],[23,3.65],[17,3.65]])
  path([[9,-3.8],[20,-3.8],[20,-1.8],[9,-1.8]])
  path([[18.5,-1.8],[20,-1.8],[20,.35],[18.5,.35]])
  // Mahavira. Elliptical sections, with independent forearms, shins, hands and facial planes.
  const granite='#9b7260',shade='#785245',shine='#b18b77',lip='#67463d',black='#392f31',rose='#ba897b'
  const pad=H+1.35
  function carved(x,z,levels,col,n=16){
    const q=(j,[y,a,b,u=0,v=0])=>P(x+u+a*sin(j*2*PI/n),pad+y,z+v+b*cos(j*2*PI/n))
    for(let i=1;i<levels.length;i++)for(let j=0;j<n;j++){
      const a=levels[i-1],b=levels[i]
      quad(q(j,a),q(j+1,a),q(j+1,b),q(j,b),col)
    }
  }
  function oval(x,y,z,w,h,d,col,lean=0,n=10){
    carved(x,z,Array.from({length:7},(_,i)=>{
      const t=PI*(i-3)/6
      return [y+h*sin(t),max(.001,w*cos(t)),max(.001,d*cos(t)),lean*sin(t)]
    }),col,n)
  }
  // Folded legs, soft taper at waist and an upright neck.
  carved(0,0,[[0,.03,.03],[.05,1.74,.79],[.24,2.02,.93],[.48,2.01,.86],[.62,1.5,.72],[.69,.72,.52],[.97,.76,.49],[1.45,.73,.45],[1.96,.91,.52],[2.36,1.01,.52],[2.59,.98,.47],[2.73,.66,.39],[2.82,.32,.31],[3.2,.31,.3],[3.23,.01,.01]],granite,24)
  for(const a of sides){
    oval(a*1.22,.35,.43,.93,.35,.58,granite)
    oval(a*.48,.39,.926,.83,.19,.15,shine,-a*.56,16)
    oval(a*.71,.665,.86,.35,.106,.19,granite)
    for(let j=0;j<5;j++)oval(a*(.49+.066*j),.707,1.02,.045,.053,.055,shine,0,6)
    carved(0,0,[[.86,.077,.13,a*.31,.81],[.94,.19,.18,a*.51,.82],[1.12,.208,.21,a*.78,.68],[1.32,.198,.2,a*1.035,.33],[1.53,.191,.21,a*1.06,.18],[2.31,.251,.29,a*1.035,.028],[2.54,.243,.252,a*.975],[2.68,.077,.1,a*.858]],granite)
    oval(a*.084,.961+a*.073,.864,.47,.1,.228,shine)
    for(let j=0;j<4;j++)oval(a*.062,.96+a*.071,.95+.043*j,.32,.034,.028,granite,0,8)
  }
  carved(0,0,[[2.92,.15,.2,0,.098],[3.01,.336,.362,0,.056],[3.23,.439,.48],[3.51,.464,.47],[3.78,.443,.423],[3.96,.34,.37],[4.07,.08,.1]],granite,24)
  oval(0,3.876,-.033,.464,.245,.454,shade,0,22)
  for(let i=0;i<3;i++)for(let j=0;j<19;j++){
    const t=(j+.5*(i%2))*2*PI/19,r=.43-.047*i
    oval(sin(t)*r,3.823+i*.103,cos(t)*r-.028,.068,.068,.068,shade,0,6)
  }
  for(const a of sides){
    oval(a*.458,3.329,0,.093,.266,.102,granite,a*.029)
    oval(a*.471,3.364,.081,.041,.14,.03,shade)
    oval(a*.193,3.43,.43,.129,.04,.028,shade)
    oval(a*.197,3.457,.432,.124,.033,.027,shine)
    oval(a*.189,3.55,.43,.15,.024,.029,lip)
    oval(a*.201,3.298,.399,.132,.109,.035,granite)
  }
  oval(0,3.356,.465,.065,.173,.092,shine)
  oval(0,3.242,.491,.083,.045,.069,granite)
  oval(0,3.138,.442,.145,.021,.036,lip)
  oval(0,3.103,.443,.13,.026,.035,shine)
  for(const a of sides){
    const x=a*4.39
    wall(x,0,1.68,2.13,H,.44,rose)
    oval(x,-.51,0,.55,.48,.94,light)
    oval(x,-.11,.51,.425,.48,.4,'#c6aa87')
    oval(x,-.095,.792,.324,.329,.25,light)
    for(const l of sides){
      oval(x+l*.217,-.677,.63,.127,.237,.4,light)
      oval(x+l*.156,-.097,1,.042,.038,.038,black)
      oval(x+l*.28,.163,.721,.1,.114,.084,light)
    }
    oval(x,-.205,1.047,.081,.047,.044,shade)
    for(let j=0;j<9;j++)block(x-.71+.178*j,H+.654,1.13,.055,.53,.055,rose)
    block(x,H+.93,1.13,1.64,.088,.105,rose)
  }

  // Tricolour on the open terrace.
  block(-7.8,H+2.95,3.87,.066,5.91,.066,light)
  for(let j=0;j<3;j++)for(let n=0;n<12;n++)
    block(-7.8+(n+.5)*.149,H+5.68-.385*j,3.87+.13*sin(n*.52),.158,.39,.067,['#e98c40',light,'#328041'][j])
  oval(-6.9,3.95,3.91,.133,.133,.044,'#32396a')
}

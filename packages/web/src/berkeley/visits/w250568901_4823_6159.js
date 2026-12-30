// map-ref: w250568901 Stuyvesant High School, 345 Chambers Street
// Geometry © OpenStreetMap contributors https://www.openstreetmap.org/copyright
import {handmade,preserved} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {installLifts,liftMounts} from '../libraryLifts.js'
const id='w250568901',name='Stuyvesant High School',rise=5,H=50
const source='https://insideinside.org/project/stuyvesant-high-school/'
const tau=Math.PI*2,turn=-Math.atan(.6),C=Math.cos(turn),S=Math.sin(turn)
const cream='#ede5d2',oak='#bb8149',black='#252832',iron='#57626a',green='#225458',tile='#b4c9c2',red='#953f37'
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
function contains(r,x,z){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[c,d]=r[j]
    if((b>z)!=(d>z)&&x<a+(c-a)*(z-b)/(d-b))yes=!yes
  }
  return yes
}
const rect=(x,z,w,d,r=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
  [x+(a*w*Math.cos(r)+b*d*Math.sin(r))/2,z+(b*d*Math.cos(r)-a*w*Math.sin(r))/2])
export function apply(data,frame,key,i,j){
  if(i!==4823||j!==6159)return
  const [ox,oz]=frame.position(40.7177575,-74.013874)
  const world=(x,z)=>[ox+C*x+S*z,oz-S*x+C*z]
  const local=(a,b)=>[C*(a-ox)-S*(b-oz),S*(a-ox)+C*(b-oz)]
  const found=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||!(Math.abs(h.height-54)<1.2))continue
    const ring=h.rim[0].map(v=>local(...v))
    if(![[-67,0],[-67,-37],[19.7,-69.4],[31.6,-38],[35,-27],[46,0]].every(
      ([x,z])=>ring.some(([a,b])=>Math.hypot(x-a,z-b)<1.25)))continue
    if(preserved(h)||h.model||h.part||h.lift||h.reviewedShell||h.tiered||h.outlets?.length||h.campusArt)return
    found.set(h,ring)
  }
  if(found.size!==1)return
  const [[h,ring]]=found
  const art=school(ring,world,local)
  if(!art)return
  Object.assign(h,handmade,{name,levels:10,shape:'flat',pitched:false,anchor:art.door,campusArt:art})
  for(const [x,z] of [[-66.2,3.4],[-44.8,3.3],[-37.1,3.3],[-28.1,3.1],[-12.7,3.1],[19.8,3],[28.2,3.1],[37.7,3.1],[45.9,3.1]]){
    const [a,b]=world(x,z),cell=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
    if(cell?.trees&&![...data.cells.values()].some(c=>c.trees?.some(([u,v])=>Math.hypot(u-a,v-b)<3.5)))
      cell.trees.push([a,b,'garden',{kind:'tree_round_b',height:7.1+Math.abs(x)%2,spread:.82,rise:1.08}])
  }
}
function school(ring,world,local){
  const edges=new Set(ring.keys()),inside=(x,z)=>contains(ring,x,z)
  const plans=Array.from({length:10},(_,i)=>({id:String(i+1),floorLabel:String(i+1),building:id,
    revision:1,y:i*rise,estimated:true,trainingEligible:false,source,mapOrigin:'generated-collision',
    rooms:[{id:'hall',name:i?'Gallery':'Chambers lobby',kind:'hall',x:-68,z:-70,w:115,d:71,visitRings:[ring],labelAt:[0,-9]}],
    doorIds:[],doors:[],features:[],footprints:[],windows:[],glazingLines:[],obstacles:[],furniture:[]}))
  const blocks=[],parts=[],panes=[],seats=[],entries=[],steps=[],lights=[]
  const stair=[-3,-18,11,3.2],shaft=[10,-18,3,2.55],liftId=id+'-lift'
  const within=([a,b,w,d],x,z)=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2
  let p
  function piece(x,y,z,w,h,d,color,r=0){parts.push([x,y,z,w,h,d,color,r])}
  function block(x,y,z,w,h,d,color,r=0,kind='partition'){
    blocks.push([x,y,z,w,h,d,r])
    if(color)piece(x,y+h/2,z,w,h,d,color,r)
    if(kind){
      p.footprints.push({kind,points:rect(x,z,w,d,r)})
      if(!r)p.obstacles.push([x,y-p.y,z,w,h,d])
    }
  }
  function aperture(key,x,z,w,r=0){
    p.doors.push([x,z,w*Math.cos(r),-w*Math.sin(r)])
    p.doorIds.push(key)
  }
  function room(label,x,z,w,d,kind='room'){
    const key=id+'-'+p.id+'-'+p.rooms.length
    p.rooms.push({name:label,id:key,x:x-w/2,z:z-d/2,w,d,kind,visitRings:[rect(x,z,w,d)],estimated:true,trainingEligible:false,source})
    return key
  }
  const sid=[-1,1]
  function bench(x,z,w,dir=1,color=green){
    block(x,p.y,z,w,.47,.5,null,0,'furniture')
    piece(x,p.y+.2,z,w,.4,.5,color)
    piece(x,p.y+.44,z,w+.02,.06,.52,oak)
    piece(x,p.y+.7,z-dir*.225,w,.47,.06,color)
    seats.push([x,p.y,z,w,dir])
    p.features.push({kind:'seat',id:id+'-seat-'+seats.length,name:'Bench',x,z,to:[]})
  }
  function desk(x,z,w=2.2,color=oak){
    block(x,p.y,z,w,.78,.84,null,0,'furniture')
    piece(x,p.y+.74,z,w,.08,.84,color)
    for(const k of sid)piece(x+k*(w/2-.12),p.y+.35,z,.09,.7,.73,iron)
  }
  function lamp(x,z,w){
    piece(x,p.y+4.66,z,w,.12,.48,iron)
    lights.push([x,p.y+4.59,z,w-.08,.045,.41])
  }
  function divider(x,z,w,key){
    for(const k of sid){
      block(x+k*(w+2)/4,p.y,z,(w-2)/2,4.78,.14,cream)
      piece(x+k*1.01,p.y+1.43,z,.1,2.86,.21,green)
    }
    piece(x,p.y+3.78,z,2,2,.14,cream)
    piece(x,p.y+2.81,z,2.14,.12,.21,green)
    aperture(key,x,z,1.92)
  }
  function suite(label,a,b,front,back,mode){
    const w=b-a,d=Math.abs(front-back),x=(a+b)/2,z=(front+back)/2,y=p.y,s=Math.sign(back-front)
    const key=room(label,x,z,w,d)
    divider(x,front,w,key)
    // Each suite owns its left return. Adjacent suites share one wall.
    block(a,y,z,.14,4.78,d-.14,cream)
    if(back< -1)block(x,y,back,w,4.78,.14,cream)
    piece(x,y+.013,z,w-.18,.025,d-.21,mode==='library'?'#395d9b':mode==='bath'?tile:mode==='gym'?'#dfaf70':mode==='theatre'?'#725057':'#d8c9af')
    for(let j=0;j<Math.ceil(d/6);j++)lamp(x,front+s*(j+.5)*d/Math.ceil(d/6),Math.min(w*.55,5))
    const item=(u,v,W,h,D,col)=>block(u,y,v,W,h,D,col,0,'furniture')
    if(mode==='bath'){
      p.features.push({kind:'restroom',id:key+'-wc',name:label,x,z,to:[]})
      for(let j=0;j<3;j++){
        const u=a+1.12+2.1*j
        item(u,back-s*1.05,.54,.43,.82,'#fbfaf3')
        piece(u,y+.64,back-s*1.36,.56,.51,.21,cream)
        piece(u,y+.45,back-s*.91,.39,.025,.49,'#8ba7a5')
        if(j<2)item(u+1.05,back-s*1.85,.08,2.08,3.4,green)
      }
      item(b-.64,z,.89,.87,3.8,cream)
      for(let j=-1;j<=1;j++){
        piece(b-.65,y+.88,z+j*1.21,.62,.03,.83,'#739998')
        piece(b-.35,y+1.04,z+j*1.21,.09,.34,.07,iron)
      }
      piece(b-.1,y+1.74,z,.04,1.1,3.85,'#98b3bc')
      item(a+1.14,front+s*2,2.1,2.32,.15,green)
    }else if(mode==='theatre'){
      for(let j=0;j<5;j++)for(const k of sid)bench(x+k*4.7,front+s*(3.4+2.4*j),6.8,s)
      item(x,back-s*2.7,w-4,.24,4.8,'#87553c')
      for(const k of sid)for(let j=0;j<8;j++)
        piece(x+k*(w/2-1.4-j*.36),y+2.32,back-s*1.2,.37,4.5,.42+j%2*.24,j%2?red:'#692235')
      piece(x,y+2.61,back-s*.25,11,3.55,.08,cream)
      for(const k of sid)for(let j=0;j<6;j++)
        piece(x+k*(w/2-.18),y+2.37,z+1.6*(j-3),.19,3.46,1.35,oak)
    }else if(mode==='pool'){
      // Dry viewing deck with a flush, lane-marked water surface.
      piece(x,y+.04,z,w-4,.045,d-4,'#388eab')
      for(let j=-3;j<=3;j++)piece(x+j*(w-4)/6,y+.07,z,.08,.03,d-4,j%2?cream:'#182f56')
      for(let j=-2;j<=2;j++)bench(a+1,z+j*4,1.45)
    }else if(mode==='gym'){
      for(const k of sid){
        piece(x+k*(w/2-2),y+.041,z,.09,.03,d-4,cream)
        piece(x,y+.041,z+k*(d/2-2),w-4,.03,.09,cream)
        piece(x,y+3.28,z+k*(d/2-2),2,1.13,.12,cream)
        piece(x,y+2.96,z+k*(d/2-2.41),.55,.05,.7,red)
      }
      for(let j=0;j<32;j++)piece(x+2.4*Math.cos(j*tau/32),y+.05,z+2.4*Math.sin(j*tau/32),.48,.026,.08,green,-j*tau/32-Math.PI/2)
      piece(x,y+.043,z,w-4,.025,.08,cream)
    }else if(mode==='library'){
      // River-blue carpet and the suspended biplane above the reading tables.
      const lime='#a3c72d',maple='#ecc471',cx=b-5
      for(let j=0;j<3;j++)piece(b-2-j*3.4,y+.03,z,1.46,.009,d-.4,j===0?lime:'#3c88ab')
      for(const sign of sid){
        piece(cx,y+3.65+sign*.29,z,4.4,.066,.91,maple)
        piece(cx+sign*1.85,y+3.65,z,.048,.59,.048,iron)
        piece(cx+sign*1.1,y+4.35,z,.018,.85,.018,iron)
        piece(cx,y+3.6,z+sign*.67,.16,.13,1.38,oak)
      }
      piece(cx,y+3.65,z-1.25,1.33,.055,.37,maple)
      piece(cx,y+3.8,z-1.25,.07,.38,.31,red)
      piece(cx,y+3.62,z+1.39,.084,.91,.075,black)
      for(let j=0;j<4;j++){
        const u=a+2.3+j*3.2
        item(u,z,.68,2.2,d-6,oak)
        for(const k of sid)for(let n=0;n<5;n++)for(let m=0;m<9;m++)
          piece(u+k*.36,y+.29+n*.41,z+(m-4)*(d-6)/9,.07,.31,(d-6)/9-.05,[red,green,iron,'#d8ae61'][(j+m+3*n)%4])
      }
      for(const k of sid){
        const v=z+k*2.35
        desk(b-4,v,4,maple)
        for(const j of sid)bench(b-4+j*1.13,v-k*1.74,1.4,k,lime)
      }
    }else{
      const lab=mode==='lab',office=mode==='office',cafe=mode==='cafe'
      if(!cafe){
        piece(a+.1,y+1.86,z,.045,1.86,Math.min(6,d-2),green)
        piece(a+.16,y+.94,z,.16,.06,Math.min(6,d-2),iron)
      }
      const cols=office?1:Math.max(2,Math.floor((w-2)/4)),rows=office?1:Math.max(2,Math.floor((d-2)/4))
      for(let j=0;j<cols;j++)for(let n=0;n<rows;n++){
        const u=a+1+(j+.5)*(w-2)/cols,v=front+s*(1.9+(n+.5)*(d-2.5)/rows)
        desk(u,v,2.34,lab?iron:oak)
        bench(u,v-s*1.74,1.88,s)
        if(lab||office){
          piece(u,y+1.04,v,.09,.54,.11,black)
          piece(u,y+1.26,v,.84,.48,.09,black)
          piece(u,y+1.26,v-s*.055,.76,.4,.025,'#779ca9')
        }else piece(u-.58,y+.809,v,.51,.05,.39,cream)
      }
      if(office||cafe)item(b-.6,z,.85,1.28,d-3,green)
    }
  }
  const lessons=['Seminar','English','Social studies','Mathematics','Robotics','World languages','Biology','Physics','Chemistry','Technology']
  for(const [i,f] of plans.entries()){
    p=f
    const y=f.y,topic=lessons[i]
    // Chambers windows, entrance axis, and transverse gallery.
    const bays=[[-65,-53,'Faculty workroom','office'],[-53,-41,topic+' classroom','teach'],
      [-41,-29,'Tutorial room','teach'],[-29,-17,'Department office','office'],[-17,-6,'Restroom','bath'],
      [6,18,i?'Study room':'Main office',i?'teach':'office'],[18,30,topic+' studio',i>=6?'lab':'teach']]
    if(i===5)bays.splice(0,2,[-65,-41,'Library 615','library'])
    for(const [a,b,label,m] of bays)suite(label,a,b,-10,-.32,m)
    for(const x of [-6,30])block(x,y,-5.16,.14,4.78,9.54,cream)
    for(const x of [-58,-46,-34,-22,-10,0,12,24,35])lamp(x,-13,4.6)
    for(const x of [-55,-30,22])bench(x,-16,2.65)
    for(let j=0;j<16;j++){
      const x=-63+j*3.3
      piece(x,y+.02,-12.6,3.28,.026,.17,green)
      piece(x,y+.02,-15.4,3.28,.026,.17,green)
    }
    // Recessed glass memory boxes on the gallery wall.
    for(const x of [-51,-43,-39,-31,-27,-19,-15,-8,8,16,20,28]){
      piece(x,y+1.63,-10.105,.59,.59,.07,iron)
      piece(x,y+1.63,-10.151,.5,.5,.035,'#8eadab')
      piece(x,y+1.6,-10.19,.21,.18,.05,[oak,cream,green,red][(i+Math.abs(x))%4])
      panes.push([x,y+1.63,-10.23,.51,.51,.018,0])
    }
    for(const x of [-4.8,4.8]){
      block(x,y,-5.8,.68,4.78,.68,black)
      for(const h of [.19,3.36,4.46])piece(x,y+h,-5.8,.76,.1,.76,oak)
    }
    for(let n=-2;n<=2;n++){
      piece(n*.61,y+3.95,-6,.06,1.54,.06,black)
      lights.push([n*.61,y+3.29,-6,.34,.83,.34])
    }
    if(i===0){
      suite('Music studio',-63,-43,-22,-35,'teach')
      block(-43,y,-28.5,.14,4.78,13,cream)
      suite('Auditorium',-39,-13,-22,-42,'theatre')
      block(-13,y,-32,.14,4.78,20,cream)
      suite('Athletics office',-9,4,-22,-36,'office')
      block(4,y,-29,.14,4.78,14,cream)
      suite('Natatorium',8,23,-22,-51,'pool')
      block(23,y,-36.5,.14,4.78,29,cream)
    }else{
      suite(i===4?'Cafeteria':i===5?'English classroom':i===2?'Gymnasium':topic+' workshop',-61,-37,-22,-36,
        i===4?'cafe':i===5?'teach':i===2?'gym':i>=6?'lab':'teach')
      block(-37,y,-29,.14,4.78,14,cream)
      suite(topic+' classroom',-33,-16,-22,-39,i>=6?'lab':'teach')
      suite('Staff room',-16,-5,-22,-39,'office')
      block(-5,y,-30.5,.14,4.78,17,cream)
      suite(topic+' lab',1,22,-22,-39,'lab')
      block(22,y,-30.5,.14,4.78,17,cream)
    }
    suite(i===0?'Equipment room':'Project room',-26,-12,-46,-50.8,'office')
    block(-12,y,-48.4,.14,4.78,4.8,cream)
    suite(i===4?'Kitchen':'Resource room',-8,4,-46,-55,'office')
    block(4,y,-50.5,.14,4.78,9,cream)
    if(i){
      suite('Research studio',8,20,-46,-59,'lab')
      block(20,y,-52.5,.14,4.78,13,cream)
    }
    for(const x of [-30,-10,6,23])lamp(x,-44,3.2)
    for(const x of [-35,25])for(let n=0;n<12;n++){
      const z=-24-n*.73
      block(x,y,z,.58,2.18,.71,n%2?'#547674':'#597f7c',0,'furniture')
      piece(x+.31,y+1.3,z,.06,.25,.08,cream)
    }
    aperture(liftId+'-'+p.id,10,-16.725,1.56)
    p.features.push({kind:'lift',id:liftId,connectionId:liftId,name:'Elevator',x:10,z:-16.725,liftDir:1,shaftClear:true,to:plans.filter(q=>q!==p).map(q=>q.id)})
    for(const k of sid){
      const dest=plans[i+k],link=id+'-stairs-'+Math.min(i,i+k)
      if(dest)p.features.push({kind:'stairs',id:link,connectionId:link,name:dest.id,x:-3-6.2*k,z:-18,to:[dest.id]})
      block(-3,y,-18+k*1.64,11,1.12,.1,black)
      piece(-3,y+1.14,-18+k*1.64,11,.08,.15,oak)
    }
    if(i===9)block(-8.5,y,-18,.1,1.12,3.2,black)
    if(i<9)flight(y)
  }
  function flight(y){
    for(let n=0;n<30;n++){
      const x=-8.5+11*(n+.5)/30,t=y+(n+1)*rise/30
      steps.push([x,t-.19,-18,11/30,.19,3.18])
      piece(x,t-.095,-18,11/30,.19,3.18,cream)
      piece(x-.15,t+.003,-18,.053,.006,3.17,iron)
      for(const k of sid){
        piece(x,t+.98,-18+k*1.51,.38,.085,.09,black)
        piece(x,t+.49,-18+k*1.51,.055,.98,.055,iron)
      }
    }
  }
  const lower=rect(-2,-19,42,30)
  p={...plans[0],id:'B1',floorLabel:'B1',y:-5,rooms:[{id:'service',name:'Service hall',kind:'hall',
    x:-23,z:-34,w:42,d:30,visitRings:[lower]}],features:[],doorIds:[],doors:[],footprints:[],obstacles:[],glazingLines:[],furniture:[],windows:[]}
  plans.push(p)
  for(const f of plans.slice(0,10))f.features.find(q=>q.kind==='lift').to.push('B1')
  p.features.push({kind:'lift',id:liftId,connectionId:liftId,name:'Elevator',x:10,z:-16.725,liftDir:1,shaftClear:true,to:plans.slice(0,10).map(f=>f.id)})
  aperture(liftId+'-B1',10,-16.725,1.56)
  for(const [f,x,dest] of [[p,-9.2,'1'],[plans[0],3.2,'B1']]){
    const link=id+'-lower'
    f.features.push({kind:'stairs',id:link,connectionId:link,name:dest,x,z:-18,to:[dest]})
  }
  for(const k of sid){
    block(-2,-5,-19+k*15,42,4.79,.2,iron)
    block(-2+k*21,-5,-19,.2,4.79,30,iron)
    block(-3,-5,-18+k*1.64,11,1.12,.1,black)
  }
  block(2.5,-5,-18,.1,1.12,3.2,black)
  flight(-5)
  suite('Maintenance shop',-20,-6,-22,-32,'lab')
  suite('Facilities office',-6,5,-22,-32,'office')
  suite('Restroom',5,16,-22,-32,'bath')
  block(16,-5,-27,.14,4.78,10,cream)
  for(const x of [-17,-9,0,10]){
    lamp(x,-13,4);bench(x,-7,2.8,-1)
    for(let j=0;j<4;j++)block(x+j*.74,-5,-4.5,.72,2,.6,green,0,'furniture')
  }
  // Cut both thresholds from the live ring, even if its winding changes.
  for(const n of edges){
    const [a,b]=ring[n],[u,v]=ring[(n+1)%ring.length]
    const L=Math.hypot(u-a,v-b)
    if(L<.02)continue
    let c=(u-a)/L,s=(b-v)/L
    const X=(u+a)/2,Z=(v+b)/2
    if(inside(X+s*.08,Z+c*.08)){c=-c;s=-s}
    const r=Math.atan2(s,c),at=(t,q=0)=>[X+c*t+s*q,Z-s*t+c*q]
    const front=L>100&&Math.abs(Z)<1,bridge=X>39&&L>23&&Math.abs(Z+12)<2
    const brick=['#a56848','#aa6949','#a15e40','#ae7050']
    for(const [i,f] of plans.entries()){
      if(f.y<0)continue
      p=f
      const y=p.y,col=i===0?cream:brick[(n+i)%4]
      function bar(t,h,w,H,d,color,q=0){
        const [x,z]=at(t,q);piece(x,y+h,z,w,H,d,color,r)
      }
      function span(lo,hi){
        if(hi-lo<.015)return
        const bays=Math.max(1,Math.round((hi-lo)/(front?3.46:4.04))),w=(hi-lo)/bays
        const t=(lo+hi)/2,[x,z]=at(t)
        block(x,y,z,hi-lo,rise,.27,null,r,null)
        bar(t,.52,hi-lo,1.04,.32,col)
        bar(t,4.15,hi-lo,1.7,.32,col)
        bar(t,3.34,hi-lo,.12,.4,i===0?iron:'#754b39')
        bar(t,1,hi-lo,.1,.42,i===0?iron:'#c18156')
        for(let j=0;j<bays;j++){
          const k=lo+(j+.5)*w,ww=w*(j%5===0?.42:.7)
          if(w<1.3){bar(k,2.17,w,2.26,.32,col);continue}
          for(const sign of sid)bar(k+sign*(w+ww)/4,2.17,(w-ww)/2,2.26,.32,brick[(i+j+n)%4])
          const [x,z]=at(k)
          panes.push([x,y+2.17,z,ww,2.26,.035,r])
          p.glazingLines.push([...at(k-ww/2),...at(k+ww/2)])
          bar(k,2.77,ww,.09,.15,iron)
          if(ww>2)bar(k,2.17,.075,2.26,.16,iron)
          if(front&&j%5===1)bar(k-w*.46,2.5,.26,5,.51,i?brick[1]:cream)
        }
      }
      if((front&&i===0)||(bridge&&i===1)){
        const t=front?-X*c+Z*s:(41.37-X)*c-(-12.44-Z)*s
        if(Math.abs(t)>L/2-3.8)return
        span(-L/2,t-3.6);span(t+3.6,L/2)
        const [x,z]=at(t),[a,b]=world(x,z),key=id+(front?'-chambers':'-tribeca')
        const side=front?'Chambers Street':'Tribeca Bridge'
        const door={id:key,primary:front,side,name:side,x:a,z:b,length:2.4,normal:r+turn}
        entries.push({door,p,x,z,c,s,r,at:(u,q)=>at(t+u,q),open:0,leaves:[]})
        aperture(key,x,z,2.4,r)
        p.features.push({kind:'exit',id:key,entryId:key,name:side,x,z,publicEntry:true,outdoors:true,to:[]})
        bar(t,3.98,7.2,2.04,.44,cream)
        bar(t,4.93,7.2,.14,.59,iron)
        for(const k of sid){
          const [a,b]=at(t+k*2.4)
          block(a,y,b,2.4,2.96,.13,null,r)
          for(const j of [1.8,3]){
            bar(t+k*j,1.48,1.19,2.96,.11,iron)
            for(const h of [.71,1.83])bar(t+k*j,h,.8,.62,.13,black)
            bar(t+k*j,1.17,.66,.06,.19,cream)
          }
        }
      }else span(-L/2,L/2)
    }
    const [x,z]=at(0)
    blocks.push([x,50,z,L,.96,.4,r])
    piece(x,50.48,z,L,.96,.4,brick[1],r)
    piece(x,51,z,L,.1,.51,cream,r)
    piece(x,-.52,z,L,1.04,.28,iron,r)
  }
  if(entries.length!==2)return
  const main=entries.find(q=>q.door.primary),upper=entries.find(q=>!q.door.primary)
  if(!main||!upper)return
  entries.sort((a,b)=>a.p.y-b.p.y)
  // Copper coping along the shallow roof arc above Chambers Street.
  for(let j=0;j<24;j++){
    const t=(j+.5)/24,x=-20+54*t,z=-6-8*(2*t-1)**2
    const r=Math.atan(32*(2*t-1)/54)
    piece(x,50.37,z,2.26/Math.cos(r),.74,.48,'#b78056',r)
    piece(x,50.79,z,2.26/Math.cos(r),.11,.64,cream,r)
    blocks.push([x,50,z,2.26/Math.cos(r),.84,.52,r])
  }
  for(const [x,z,w,d] of [[-39,-21,12,7],[10,-18,8,6],[1,-37,16,7]]){
    blocks.push([x,50,z,w,3.6,d,0])
    piece(x,51.8,z,w,3.6,d,'#985b40')
    piece(x,53.66,z,w+.32,.12,d+.32,iron)
    for(let n=0;n<9;n++)piece(x,51+n*.21,z+d/2,w*.72,.11,.25,black)
  }
  const [ox,oz]=world(0,0)
  const corners=ring.map(q=>world(...q))
  const xs=corners.map(q=>q[0]),zs=corners.map(q=>q[1])
  const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  const mounts=liftMounts()
  let base,origin,car,cabin,gates=[],last=0,attach,live,apron
  function clearLeaves(){
    for(const q of entries){
      for(const leaf of q.leaves){
        const rows=q.p.obstacles,i=rows.indexOf(leaf.row)
        if(i>=0)rows.splice(i,1)
      }
      q.leaves=[]
    }
  }
  function acceptMount(m){
    clearLeaves()
    live=m.root;origin=m.offset;base=m.Y-origin.y;apron=m.apron
    car=m.unit.lift;cabin=m.cabin;gates=m.gates;attach=m.attach
    last=performance.now()
    tickEntry()
  }
  function releaseMount(){
    clearLeaves()
    live=origin=car=cabin=attach=apron=base=undefined
    gates=[]
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-base:0
  function level(x,z,y){
    if(within(stair,x,z)){
      const t=(x+8.5)/11,i=clamp(Math.round(y/rise-t),-1,8)
      return [i===-1&&t<.5?10:i+(t>=.5?1:0),(i+Math.ceil(t*30)/30)*rise]
    }
    if(y< -2.5&&contains(lower,x,z))return [10,-5]
    const i=clamp(Math.round(y/rise),0,9)
    return [i,i*rise]
  }
  function relative(q,x,z){return [(x-q.x)*q.c-(z-q.z)*q.s,(x-q.x)*q.s+(z-q.z)*q.c]}
  function tickEntry(){
    if(!origin||!G.player?.pos||!attach)return
    const pos=G.player.pos,[x,z]=local(pos.x-origin.x,pos.z-origin.z),y=feet()
    const now=performance.now(),dt=clamp((now-last)/1000,0,.09);last=now
    if(car){
      car.tick(x,z,y,inside(x,z)&&y<H)
      const h=car.surface(10,-18)
      if(Number.isFinite(h)){cabin.top=origin.y+base+h;cabin.lo=cabin.top-.17}
    }
    for(const q of entries){
      const [u,v]=relative(q,x,z),active=y+1.85>q.p.y&&y<q.p.y+2.96
      const goal=active&&Math.abs(u)<1.95&&Math.abs(v)<2.5?1:0
      const safe=(a,b)=>!active||sid.every(k=>Math.hypot(
        Math.max(0,1.2*Math.min(a,b)-k*u,k*u-1.2*(1+Math.max(a,b))),
        Math.max(0,Math.abs(v-.18)-.08))>(G.player.shape?.r??.4)+.02)
      if(!q.leaves.length){
        const initial=[goal,1,0].find(a=>safe(a,a))
        if(initial===undefined)continue
        q.open=initial;attach(q)
      }else{
        const next=q.open+clamp(goal-q.open,-dt*1.64,dt*1.64)
        if(safe(q.open,next))q.open=next
      }
      for(const {k,mesh,hit,row} of q.leaves){
        const [a,b]=q.at(k*(.6+1.2*q.open),.18),[u,v]=world(a,b)
        mesh.position.set(a,q.p.y,b);hit.x=origin.x+u;hit.z=origin.z+v
        row[0]=a;row[2]=b
      }
    }
  }
  return {id,name,door:main.door,entryId:main.door.id,plans,approach:4,pitch:-.1,fixtures:true,
    floorMapBounds,streetEdges:edges,wall(){},splitContact:()=>true,tickEntry,
    roof(h){h.faces.length=0;return {clipped:true,height:()=> (base??h.base)+H}},
    drawElevation(h,{i,signs}){
      if(i===0)for(const q of entries){
        if(!h.doors.some(d=>d.id===q.door.id))h.doors.push({...q.door,y:(base??h.base)+q.p.y})
      }
      if(i===0&&signs)for(const f of plans){
        for(const room of f.rooms.slice(1)){
          const n=f.doorIds.indexOf(room.id)
          if(n<0)continue
          const [x,z]=f.doors[n],dir=z>room.z+room.d/2?1:-1,[a,c]=world(x,z+dir*.09)
          signs.push({name:room.name,theme:{tint:green},plate:true,eave:(base??h.base)+f.y+3.3,
            front:{a,c,l:3.25,nx:S*dir,nz:C*dir}})
        }
      }
      if(i===0&&signs)for(const q of entries){
        const [x,z]=world(...q.at(0,.23))
        signs.push({name:'STUYVESANT HIGH SCHOOL',engraved:true,theme:{tint:cream},letterHeight:.32,
          plaque:(base??h.base)+q.p.y+3.62,projection:.02,front:{a:x,c:z,l:6.92,nx:Math.sin(q.door.normal),nz:Math.cos(q.door.normal)}})
      }
      return true
    },
    walkAt(a,b){
      if(!origin)return
      const [x,z]=local(a,b),y=feet()
      if(y>H-.3||x< -69||x>48||z< -71||z>5)return
      if(within(shaft,x,z)){
        const value=car?.surface(x,z,null,y)
        return Number.isFinite(value)?base+value:undefined
      }
      if(inside(x,z))return base+level(x,z,y)[1]
      const [u,v]=relative(main,x,z)
      if(Math.abs(u)<=4&&v>=0&&v<=4)return apron(u,v)
      const [t,d]=relative(upper,x,z)
      if(y>3&&Math.abs(t)<2&&d>=0&&d<=1.5)return base+rise
    },
    blockedAt(a,b){
      const [x,z]=local(a,b),y=feet()
      if(x< -69||x>48||z>5||z< -71)return false
      for(const [u,h,v,w,t,d,r] of blocks){
        if(y>=h+t-.04||y+1.75<=h)continue
        if(Math.abs((x-u)*Math.cos(r)-(z-v)*Math.sin(r))<w/2&&Math.abs((x-u)*Math.sin(r)+(z-v)*Math.cos(r))<d/2)return true
      }
      if(within(shaft,x,z)&&origin&&y<H){
        if(Math.abs(x-10)>1.38||z< -19.15)return true
        if(z> -16.85&&(Math.abs(x-10)>.78||gates.some(g=>g.top>base+origin.y+y+.05&&g.lo<base+origin.y+y+1.72)))return true
      }
      return entries.some(q=>{
        const [t,d]=relative(q,x,z)
        return y+1.75>q.p.y&&y<q.p.y+2.96&&q.leaves.length&&Math.abs(d-.18)<.08&&Math.abs(Math.abs(t)-.6-q.open*1.2)<.6
      })
    },
    mapAt(a,b,h){
      if(!origin||h< -5.75||h>=H)return
      const [x,z]=local(a,b)
      if(!inside(x,z)||(h< -2.5&&!contains(lower,x,z)))return
      const f=car?.ridingFrom(x,z)??plans[level(x,z,h)[0]]
      const r=f.rooms.slice(1).find(q=>contains(q.visitRings[0],x,z))
      return {building:id,name,plans,id:f.id,room:(r??f.rooms[0]).name,x,z,planAngle:-turn,outline:true,obstacles:f.obstacles,liftStops:()=>car?.stops()??[]}
    },
    interior(host,k){
      const {T,parent,store,offset,solid,tri,ground}=k
      if(!store||!offset)return
      // Terrain shader depth is negative local z. Reverse both interval endpoints.
      const bands=[[-65,31,-35,-.28],[-31,22,-49,-35]]
      bindVisitSlab(ground,parent,[ox,oz,C,S],bands.map(([l,r,a,b])=>[l,r,-b,-a]))
      const base=ground(main.door.x,main.door.z)+.062
      function apron(u,v){
        const g=ground(...world(...main.at(u,v)))
        return base+clamp((v-.55)/3.45,0,1)*(g+.04-base)
      }
      const Y=base+offset.y,root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=turn;parent.add(root)
      function hit(x,y,z,w,h,d,r=0,kind='smooth',opt={noGrip:true}){
        const [a,b]=world(x,z)
        const shape=solid(a+offset.x,b+offset.z,w/2,d/2,turn+r,Y+y,Y+y+h,kind,opt)
        const value=store.add(shape)
        return value&&Number.isFinite(value.x)?value:shape
      }
      for(const q of blocks)hit(...q)
      for(const q of steps)hit(...q,0,'floor',{stair:true})
      const paint=parts.slice()
      const pt=(x,y,z)=>{const [a,b]=world(x,z);return [a,base+y,b]}
      for(const f of [...plans,{y:H}]){
        const cuts=f.y===H?[]:f.y>=0?[shaft,stair]:[shaft]
        const boundary=f.y<0?lower:ring
        const contour=boundary.map(([a,b])=>new T.Vector2(a,b))
        const holes=cuts.map(q=>rect(...q).map(([a,b])=>new T.Vector2(a,b)))
        const faces=T.ShapeUtils.triangulateShape(contour,holes),verts=contour.concat(...holes)
        const v=(n,y)=>pt(verts[n].x,y,verts[n].y)
        for(const [a,b,c] of faces){
          tri(v(a,f.y),v(c,f.y),v(b,f.y),f.y===H?'#746e66':'#d2c8b8')
          tri(v(a,f.y-.21),v(b,f.y-.21),v(c,f.y-.21),cream)
        }
        hit(-11,f.y-.21,-34.5,116,.21,72,0,'floor',{fixedDeck:true,footprint:(a,b)=>{
          const [x,z]=local(a-offset.x,b-offset.z)
          return contains(boundary,x,z)&&!cuts.some(q=>within(q,x,z))
        }})
      }
      function pavement(u,v){const [x,z]=world(...main.at(u,v));return [x,apron(u,v),z]}
      for(let j=0;j<8;j++)for(let n=-8;n<8;n++){
        const x=n*.5,z=j*.5,color=Math.abs(n+.5)>6?iron:['#c6bbaa','#cdbfae','#c9bcab'][(j+n+9)%3]
        const a=pavement(x,z),b=pavement(x+.5,z),c=pavement(x+.5,z+.5),d=pavement(x,z+.5)
        tri(a,d,c,color);tri(a,c,b,color)
      }
      hit(main.x+2*main.s,-.8,main.z+2*main.c,8,1.6,4,main.r,'floor',{
        sampleTop:(a,b)=>offset.y+apron(...relative(main,...local(a-offset.x,b-offset.z)))})
      const landing=upper.at(0,.75)
      paint.push([landing[0],rise-.12,landing[1],4,.24,1.5,iron,upper.r])
      for(const side of sid){
        const [x,z]=upper.at(side*1.98,.75)
        paint.push([x,rise+.59,z,.08,1.18,1.5,iron,upper.r])
        hit(x,rise,z,.08,1.18,1.5,upper.r)
      }
      hit(landing[0],rise-.24,landing[1],4,.24,1.5,upper.r,'floor')
      const resources=[],geo=new T.BoxGeometry()
      resources.push(geo)
      function material(mat){resources.push(mat);return mat}
      const glass=material(new T.MeshStandardMaterial({color:0x81aaba,transparent:true,opacity:.34,depthWrite:false,roughness:.17}))
      const steel=material(new T.MeshStandardMaterial({color:0x92918a,metalness:.45,roughness:.34}))
      const attach=q=>{
        for(const k of sid){
          const mesh=new T.Group(),u=k*(.6+1.2*q.open),[a,b]=q.at(u,.18)
          mesh.rotation.y=q.r;root.add(mesh)
          function panel(x,y,z,w,h,d,mat){
            const m=new T.Mesh(geo,mat)
            m.position.set(x,y,z);m.scale.set(w,h,d);mesh.add(m)
          }
          panel(0,1.48,0,1.18,2.96,.045,glass)
          for(const s of sid)panel(s*.54,1.48,0,.105,2.96,.1,steel)
          for(const [y,h] of [[.17,.34],[1.18,.43],[2.55,.82]])panel(0,y,0,1,h,.1,steel)
          panel(0,1.18,0,.72,.06,.16,steel)
          const contact=hit(a,q.p.y,b,1.2,2.96,.16,q.r,'smooth',{sweepRadius:2.65,noGrip:true})
          const row=[a,0,b,1.2,2.96,.16,q.r]
          q.p.obstacles.push(row);q.leaves.push({k,mesh,hit:contact,row})
        }
      }
      // The detached block owns only its new contacts and static geometry.
      // The accepted block keeps its controller, moving rig and gate bindings.
      const previous=mounts.current
      const oldY=previous?.Y
      const aligned=previous&&previous.offset.x===offset.x&&previous.offset.z===offset.z
      if(previous&&!aligned&&G.player?.pos){
        const pos=G.player.pos,[x,z]=local(pos.x-previous.offset.x,pos.z-previous.offset.z)
        if(within(shaft,x,z)||previous.unit.lift.ridingFrom(x,z))
          throw new Error('Defer school reframe during elevator use')
      }
      function newUnit(){
        const rig=new T.Group(),fixed=[]
        const record=wall=>(...args)=>fixed.push([wall,args])
        const lift=installLifts({fittedJambs:true,T,root:rig,base:Y,plans,zone(){},
          liftBanks:[{id:liftId,xs:[10],z:-16.725,dir:1,name:'Elevator',levels:plans.map(f=>f.id)}],
          box:record(false),wall:record(true)})
        root.add(rig)
        return {rig,lift,fixed}
      }
      const unit=aligned?previous.unit:newUnit()
      for(const [wall,[x,y,z,w,h,d,col]] of unit.fixed){
        paint.push([x,wall?y+h/2:y,z,w,h,d,col,0])
        if(wall)hit(x,y,z,w,h,d)
      }
      const gates=[]
      const activate=unit.lift.prepareBind((x,z,d=.12)=>{
        const g=hit(x,-5.2,z,1.56,H+5.2,d)
        gates.push(g);return g
      },Y)
      const deck=unit.lift.surface(10,-18)
      const cabin=hit(10,deck-.17,-18,2.78,.17,2.55,0,'floor')
      const candidate={parent,store,root,unit,offset,Y,apron,attach,gates,cabin}
      function batch(rows,mat,tinted){
        const mesh=new T.InstancedMesh(geo,mat,rows.length),m=new T.Matrix4(),v=new T.Vector3()
        rows.forEach(([x,y,z,w,h,d,col,r=0],n)=>{
          mesh.setMatrixAt(n,m.makeRotationY(r).scale(v.set(w,h,d)).setPosition(x,y,z))
          if(tinted)mesh.setColorAt(n,new T.Color(col))
        })
        root.add(mesh);resources.push(mesh)
      }
      batch(paint,material(new T.MeshStandardMaterial({roughness:.8})),true)
      batch(panes.map(([x,y,z,w,h,d,r])=>[x,y,z,w,h,d,null,r]),glass,false)
      batch(lights,material(new T.MeshBasicMaterial({color:0xffefcf})),false)
      const glow=new T.PointLight(0xffe6be,12,10,2)
      glow.position.set(0,3,-6);root.add(glow)
      mounts.stage(candidate,()=>{
        const pos=G.player?.pos
        if(aligned&&oldY!==Y&&pos&&Math.abs(G.player.vel?.y??0)<.01){
          const [x,z]=local(pos.x-offset.x,pos.z-offset.z),feet=pos.y-oldY
          const surface=unit.lift.surface(x,z,undefined,feet)
          if(Number.isFinite(surface)&&Math.abs(feet-surface)<.08&&
             (G.player.grounded||unit.lift.ridingFrom(x,z)))pos.y+=Y-oldY
        }
        activate()
        acceptMount(candidate)
        for(const q of entries){
          const existing=host.doors.find(d=>d.id===q.door.id)
          if(existing)existing.y=base+q.p.y
          else host.doors.push({...q.door,y:base+q.p.y})
        }
        for(const [x,y,z,w,dir] of seats){
          const [a,b]=world(x,z),matrix=new T.Matrix4().makeRotationY(turn+(dir<0?Math.PI:0))
          matrix.scale(new T.Vector3(w/2.78,.47/.52,1)).setPosition(a,base+y,b)
          addBench(parent,matrix,offset,{get inside(){
            const pos=G.player?.pos
            if(!pos||live!==root||Math.abs(pos.y-Y-y)>.6)return false
            const [u,v]=local(pos.x-offset.x,pos.z-offset.z),front=(v-z)*dir
            return Math.abs(u-x)<w/2+.18&&(G.player.seat?.bench?Math.abs(front)<.32:front>.53&&front<1.28)
          }})
        }
      },owned=>{
        if(owned)releaseMount()
        for(const r of resources)r.dispose?.()
      })
    }
  }
}

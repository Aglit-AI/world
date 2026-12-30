// Q18153439 · Stanford Lathrop Library · 08-350 · OFM 262495230
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=08-350
// https://maps.stanford.edu/ada/pdf/ADAMAP08-350.pdf
// https://web.stanford.edu/class/engr110/2023/jpg/FloorPlan.jpg
// https://web.stanford.edu/class/engr110/2023/jpg/Lathrop3.jpg
// https://web.stanford.edu/class/engr110/2023/jpg/LathropOutside2.jpg
// https://library.stanford.edu/libraries/east-asia-library
// Local +X faces Memorial Auditorium. FloorPlan.jpg has north on the left.
// Align second floor to the west stair, twin lifts and EAL. Other plans,
// scope of upper bridge, roof and service partitions inferred.
import {handmade,preserved} from '../handmade.js'
import {installLifts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {plantId} from '../../worlds/earth/ecology/plantIdentity.js'
import {ginkgo} from '../ginkgo.js'
import {gardenForm} from '../gardenForms.js'
import {canopy} from '../../wildlife/canopy.js'
import {round} from '../../mechanics/climb/solids.js'
import {LANTERN} from '../../characters/look/palette.js'
import {addBench} from '../../worlds/earth/benches.js'

const angle=.262,c=Math.cos(angle),s=Math.sin(angle)
const name='Lathrop Library',id='stanford-lathrop'
const shell='#d8b88d',wood='#916142',metal='#3e3735',slate='#434953',tile='#ad5136'
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6352)return
  const [X,Z]=frame.position(37.4292003,-122.1673247)
  const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
  const found=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(preserved(b)||b.profile||b.model||b.part||b.lift||b.residence||b.tiered||b.campusArt||b.rim?.length!==1)continue
    const r=b.rim[0]
    if(r.length===14&&[[-28,-54],[28.6,-52.5],[28.6,-8.8],[15,25.3],[30,53.2],[-28,53.5],[-22,26],[-22.6,-7.3]]
      .every(([x,z])=>{const [a,d]=world(x,z);return r.some(([u,v])=>Math.hypot(u-a,v-d)<1.1)}))found.add(b)
  }
  if(found.size!==1)return
  const [b]=found,art=library(X,Z,world,local,plantingSites(data,world))
  Object.assign(b,handmade,{name,anchor:{x:art.door.x,z:art.door.z},campusArt:art,
    shape:'flat',pitched:false,unknown:false,height:18,colour:shell,tile})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(...local(x,z))||!!old?.(x,z)
  }

}

function library(X,Z,world,local,trees){
  const pieces=[],obstacles=[],solids=[],decks=[],seats=[],lights=[],glass=[]
  const plans=[['B',-4.1],['1',0],['2',4.4],['3',8.8],['4',12.9],['R',17]].map(([key,y])=>({
    id:key,floorLabel:key==='B'?'Lower level':key,y,building:id,revision:4,estimated:true,partial:true,
    rooms:[],features:[],doors:[],windows:[],footprints:[],furniture:[],obstacles}))
  const [basement,first,second,third,fourth,roof]=plans
  const add=(x,y,z,w,h,d,col,a=0)=>pieces.push([x,y,z,w,h,d,col,a])
  const banks=[[-16,-39,'East Asia'],[3.6,30,'South'],[6.8,30,'South']]
  const stairs=[[-25,-22,-36,-24],[-24,-21,35,47]]
  const wings=[[-28,28,-53,-8],[-28,29,25,53]]
  const bridge=[-22,-4,-8,25]
  const inBand=([l,r,a,b],x,z)=>x>=l&&x<=r&&z>=a&&z<=b
  const paved=(x,z)=>wings.some(q=>inBand(q,x,z))||inBand([-35,26,-8,25],x,z)||aprons.some(b=>inBand(b,x,z))
  const portals=[[-22,22,-1,'Lasuen Mall'],[-4,22,1,'Lower courtyard'],[-22,-5,-1,'North arcade'],[-4,-5,1,'East arcade']]
  function room(p,key,label,l,a,r,b,kind='room'){
    p.rooms.push({x:l,z:a,w:r-l,d:b-a,kind,id:key,name:label,estimated:true})
  }
  const head=p=>p===roof?3.55:plans[plans.indexOf(p)+1].y-p.y-.24
  function block(p,x,z,w,d,h,c,kind='partition',up=0){
    const y=p.y+up
    if(c)add(x,y+h/2,z,w,h,d,c)
    solids.push([x,y,z,w,h,d])
    obstacles.push([x,y,z,w,h,d])
    p.footprints.push({kind,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  // Both wall axes share the same list of measured openings as the maps.
  function wall(p,vertical,k,a,b,open=[],c=shell,h=head(p)){
    const lintel=p===first&&vertical&&(k===-22||k===-4)?3:2.7
    const span=(l,r,t=h,y=0)=>{
      if(r-l<.01||t<=0)return
      const m=(l+r)/2
      block(p,vertical?k:m,vertical?m:k,vertical?.16:r-l,vertical?r-l:.16,t,c,'partition',y)
    }
    let l=a
    for(const [m,w=2] of open){
      span(l,m-w/2)
      p.doors.push(vertical?[k,m,0,w]:[m,k,w,0])
      span(m-w/2,m+w/2,h-lintel,lintel);l=m+w/2
    }
    span(l,b)
  }
  const across=(p,...args)=>wall(p,false,...args),along=(p,...args)=>wall(p,true,...args)
  const desk=(p,x,z,w=3.6,seat=false)=>{
    block(p,x,z,w,1.16,.78,null,'furniture')
    add(x,p.y+.725,z,w,.11,1.16,'#c99864')
    for(const s of [-1,1])add(x+s*(w/2-.18),p.y+.34,z,.13,.68,1,metal)
    if(seat){
      block(p,x,z+1.04,1.46,.5,.49,null,'furniture')
      seats.push([x,p.y,z+1.04])
      add(x,p.y+.46,z+1.04,1.46,.1,.5,wood)
      add(x,p.y+1.03,z,.04,.5,.04,metal)
      add(x,p.y+1.29,z,.44,.31,.44,LANTERN)
    }
  }
  function shelf(p,x,z,d=5){
    block(p,x,z,.81,d,2.27,slate,'furniture')
    for(let n=0;n<5;n++){
      add(x,p.y+.29+n*.42,z,.85,.36,d-.14,[wood,'#4f675c','#784e44','#575970','#968566'][(n+Math.floor(Math.abs(x)))%5])
      add(x,p.y+.075+n*.42,z,.9,.053,d,metal)
    }
    for(const s of [-1,1])add(x,p.y+1.76,z+s*d/2,.52,.22,.035,shell)
  }
  function lamps(p,x,z,w=3){
    const position=[x,p.y+head(p)-.13,z]
    add(...position,w,.09,.29,LANTERN)
    lights.push({position,floorId:p.id})
  }


  function plate(p,rect,holes=[]){
    let spans=[rect]
    for(const [u,v,s,t] of holes)spans=spans.flatMap(([l,r,a,b])=>{
      if(l>=v||r<=u||a>=t||b<=s)return [[l,r,a,b]]
      const i=Math.max(a,s),j=Math.min(b,t)
      return [[l,r,a,i],[l,r,j,b],[l,u,i,j],[v,r,i,j]].filter(([x,y,z,w])=>y>x&&w>z)
    })
    for(const [l,r,a,b] of spans){
      decks.push({l,r,a,b,y:p.y})
      add((l+r)/2,p.y-.12,(a+b)/2,r-l,.24,b-a,p===roof?'#c28a67':p===second?'#b89d80':'#a38b71')
    }
  }
  function flight(p,q,[l,r,a,b],key,reverse=false){
    const rise=q.y-p.y,n=Math.ceil(rise/.17),x=(l+r)/2
    const height=(u,z)=>p.y+rise*(reverse?z-a:b-z)/(b-a)
    decks.push({l,r,a,b,y:q.y,lo:p.y-.2,height})
    for(let i=0;i<n;i++){
      const z=a+(b-a)*(i+.5)/n
      add(x,height(x,z)-.06,z,r-l,.21,(b-a)/n,i%2?shell:'#c5b49d')
      for(const u of [l,r])add(u,height(u,z)+1,z,.07,.09,(b-a)/n+.02,metal)
    }
    for(const f of [p,q]){
      const z=f===q?(reverse?b:a):(reverse?a:b)
      f.features.push({id:key,connectionId:id+key,kind:'stairs',name:key.startsWith('court')?'Courtyard stair':'West stair',x,z,to:[f===p?q.id:p.id]})
      f.doors.push([x,z,r-l,0])
    }
  }
  for(const [n,p] of plans.entries()){
    const holes=banks.map(([x,z])=>[x-1.5,x+1.5,z-2.55,z])
    if(n)holes.push(...stairs)
    for(const rect of wings)plate(p,rect,holes)
    if(p!==second)plate(p,bridge)
    for(const [k,st] of stairs.entries()){
      const [l,r,a,b]=st
      if(n)flight(plans[n-1],p,st,'west-'+k+'-'+n)
      room(p,'stair'+k,'West stair',l,a,r,b,'stairs')
      for(const u of [l,r])along(p,u,a,b,[],metal,p===roof?1.1:head(p))
      if(p===roof)across(p,b,l,r,[],metal,1.1)
      if(!n)across(p,a,l,r)
    }
    for(const [i,[x,z,label]] of banks.entries()){
      p.features.push({id:id+'-lift'+i,kind:'lift',x,z,name:label+' elevator',shaftClear:true,liftDir:1,to:plans.filter(f=>f!==p).map(f=>f.id)})
      p.doors.push([x,z,1.56,0])
      p.footprints.push({kind:'partition',points:[[x-1.5,z],[x+1.5,z],[x+1.5,z-2.55],[x-1.5,z-2.55]]})
    }
    if(p!==roof)for(const z of [-47,-34,-19,-11,28,34,49])for(const x of [-17,-5,9,21])lamps(p,x,z)
  }
  // Exposed upper court. The east wing at the lower level is glazed
  // along the entire west side. Two flights rise away from the centre.
  plate(first,[-4,26,-8,25])
  plate(second,[-22,26,-8,25],[[5,22,-2,19]])
  flight(first,second,[5,8,-2,7],'court-n')
  flight(first,second,[5,8,10,19],'court-s',true)
  for(const x of [5,8])for(const [a,b] of [[-2,7],[10,19]]){
    block(first,x,(a+b)/2,.13,b-a,4.35,null)
    for(let n=0;n<10;n++){
      const z=a+(b-a)*(n+.5)/10,h=(a<0?9.5-n:n+.5)*.44
      glass.push([x,h+.4,z,.06,1.12,.89])
    }
  }
  function rail(p,x,z,w,d){
    block(p,x,z,w,d,1.11,null)
    for(const h of [.17,1.08])add(x,p.y+h,z,w,.08,d,metal)
    const n=Math.ceil(Math.max(w,d)/.62)
    for(let i=0;i<=n;i++)add(x+w*(i/n-.5),p.y+.61,z+d*(i/n-.5),.046,.9,.046,metal)
  }
  for(const x of [5,22,26])rail(second,x,8.5,.1,21)
  for(const z of [-2,19])rail(second,15,z,14,.1)
  for(const [a,b] of [[-8,5],[12,25]])rail(second,-22,(a+b)/2,.13,b-a)
  room(second,'court-west','Upper courtyard',-22,-8,5,25,'hall')
  room(second,'court-east','East terrace',22,-8,26,25,'hall')
  room(second,'court-north','East Asia Library terrace',5,-8,22,-2,'hall')
  room(second,'court-south','Classroom terrace',5,19,22,25,'hall')
  for(const [k,a,b] of [['north',-2,7],['south',10,19]]){
    for(const p of [first,second])room(p,'court-flight-'+k,'Courtyard stair',5,a,8,b,'stairs')
  }
  for(const p of [first,second])room(p,'west-flight','Lasuen stairs',-34,5,-22,12,'stairs')
  room(first,'study','24-hour study area',16,-8,26,25)
  room(first,'court','Lower courtyard',-4,-8,16,25,'hall')
  along(first,26,-8,25,[[1,3],[17,3]])
  for(const [a,b] of [[-8,-.5],[2.5,15.5],[18.5,25]]){
    block(first,16,(a+b)/2,.12,b-a,head(first),null)
    glass.push([16,2.05,(a+b)/2,.06,4.1,b-a])
    for(let z=a;z<b;z+=1.8)add(16,2.06,z,.1,4.12,.087,metal)
  }
  for(const z of [1,17])first.doors.push([16,z,0,3])
  for(const z of [-4,5,11,21])desk(first,21,z,4,true)
  for(const z of [0,8,16]){
    desk(second,24,z,2.3,true)
    add(24,5.85,z,.073,2.9,.073,metal)
    for(let n=0;n<6;n++)add(24,7.17+n*.095,z,3.4-n*.52,.11,3.4-n*.52,'#efe9d9')
  }
  // Exterior Lasuen stair. Two flights and a generous intermediate walk.
  const westTread=(x,z)=>Math.max(0,Math.min(1,(x+34)/5))*1.45+Math.max(0,Math.min(1,(x+27)/5))*2.95
  decks.push({l:-34,r:-22,a:5,b:12,y:4.4,lo:-.25,height:westTread})
  for(let i=0;i<36;i++){
    const x=-34+(i+.5)/3,h=westTread(x,8.5)
    add(x,h-.135,8.5,.334,.27,7,'#c6b7a6')
    for(const z of [5.08,11.92]){
      add(x,h+1,z,.34,.08,.08,metal)
      if(i%3===0)add(x,h+.48,z,.075,1,.075,metal)
    }
  }
  second.doors.push([-22,8.5,0,7])
  // Bishop occupies the middle of the through block rather than a
  // terminal north wing. The open rear row connects both side aisles.
  for(const x of [-22,-4])along(first,x,-8,25,[[-5,3.2],[22,3.2]])
  for(const z of [-2,19])across(first,z,-22,-4,[[-20,2.2],[-6,2.2]],wood)
  room(first,'bishop','Bishop Auditorium',-22,-2,-4,19)
  block(first,-13,.06,10,.35,2.7,slate)
  add(-13,1.74,.26,8.6,2.25,.06,'#f4efdf')
  for(let n=0;n<15;n++)for(const x of [-16.6,-9.4]){
    const z=3+n*.98
    block(first,x,z,5.85,.56,.82,null,'furniture')
    add(x,.43,z,5.85,.14,.56,'#473d3c')
    for(let k=0;k<10;k++)add(x-2.63+k*.584,.57,z+.24,.53,.64,.11,'#68433c')
  }
  for(const z of [3,7,11,15])lamps(first,-13,z,12)
  room(first,'north-cross','North arcade',-22,-8,-4,-2,'hall')
  room(first,'south-cross','South arcade',-22,19,-4,25,'hall')
  for(const [x,z] of [[-21.3,-4.9],[-5.2,-5.7]])add(x,3.55,z,1.4,.13,.42,LANTERN)
  for(const p of [third,fourth]){
    room(p,'west-wing',p===third?'Metadata Department':'Preservation lab',-22,-8,-4,25)
    along(p,-9,-8,25,[[0],[16]])
    for(const z of [-4,3,10,17,22])desk(p,-15,z,6,true)
  }
  room(basement,'link','Study corridor',-22,-8,-4,25,'hall')
  for(const z of [0,6,12,18])desk(basement,-18,z,4,true)

  // Window modules: real glazed planes, recessed bronze frames and
  // narrow reveals below each opening. Shared piers continue above.
  function front(p,vert,k,l,r){
    const n=Math.max(1,Math.round((r-l)/7)),bay=(r-l)/n
    const skin=(u,y,w,h,d,col)=>add(vert?k:u,p.y+y,vert?u:k,vert?d:w,h,vert?w:d,col)
    block(p,vert?k:(l+r)/2,vert?(l+r)/2:k,vert?.21:r-l,vert?r-l:.21,head(p),null)
    if(p===basement){skin((l+r)/2,head(p)/2,r-l,head(p),.24,shell);return}
    skin((l+r)/2,.57,r-l,1.14,.34,shell)
    skin((l+r)/2,(3.18+head(p))/2,r-l,head(p)-3.18,.4,shell)
    for(let j=0;j<n;j++){
      const x=l+j*bay,u=x+bay/2
      skin(x,head(p)/2,.44,head(p),.65,shell)
      const span=bay-.44
      glass.push([vert?k:u,p.y+2.16,vert?u:k,vert?.056:span,2.04,vert?span:.056])
      p.windows.push(vert?[k,u,0,span]:[u,k,span,0])
      for(let t=0;t<4;t++){
        const a=x+.22+span*t/4
        skin(a,2.16,.13,2.04,.21,metal)
        skin(a,.61,.09,.78,.37,'#b59570')
      }
      skin(u,1.57,span,.09,.21,metal)
    }
  }
  for(const p of plans.slice(0,-1)){
    for(const [l,r,a,b] of wings){
      front(p,true,l,a,b);front(p,true,r,a,b)
    }
    front(p,false,-53,-28,28)
    if(p===first){
      front(p,false,53,-28,-12);front(p,false,53,-8,29)
      p.doors.push([-10,53,4,0])
    }else front(p,false,53,-28,29)
    const openings=p===first?[[-13,3.2],[0,3.4],[21,3]]:p===second?[[0,3.4]]:[[-7,3]]
    for(const z of [-8,25]){
      if(p===second){
        across(p,z,-28,z<0?28:29,openings)
      }else{
        front(p,false,z,-28,-22)
        if(p===first)across(p,z,-22,z<0?28:29,openings)
        else {
          across(p,z,-22,-4,openings)
          front(p,false,z,-4,z<0?28:29)
        }
      }
    }
    if(p!==first&&p!==second)for(const x of [-22,-4])front(p,true,x,-8,25)
  }
  for(const z of [-6,1,8,15,22])for(const x of [-21,-5]){
    if(z===-6||z===22)continue
    block(second,x,z,.58,.58,4.16,shell)
    add(x,8.23,z,.86,.65,.86,'#c5a477')
  }
  // Frosted bamboo screen by the EAL doors.
  for(const x of [-4.35,4.35]){
    add(x,6.17,-7.86,5.25,3.52,.1,'#e7e4d7')
    for(let k=0;k<4;k++){
      const u=x-1.8+k*1.15
      add(u,6.2,-7.79,.036,3.13,.039,'#788564')
      for(let j=0;j<5;j++)add(u+(j%2?.15:-.15),5+j*.5,-7.77,.39,.06,.027,'#829173')
    }
  }
  // North services and the teaching range. The two courts share
  // independent cross corridors rather than a solid central floor.
  function row(p,xs,a,b,names,face,prefix){
    for(let k=0;k<names.length;k++){
      const l=xs[k],r=xs[k+1],m=(l+r)/2
      room(p,prefix+k,names[k],l,a,r,b)
      across(p,face,l,r,[[m,2.1]],wood)
      if(k)along(p,l,a,b)
      if(names[k]==='Restrooms'){
        for(const x of [m-1.2,m+1.2])block(p,x,(a+b)/2,1,.65,.86,shell,'furniture')
      }else{
        desk(p,m,(a+b)/2,Math.min(4,r-l-2.4),true)
        if(prefix==='class')add(m,p.y+1.74,b-.16,r-l-1.5,1.5,.08,'#dbddd4')
      }
    }
  }
  for(const [index,p] of plans.slice(0,-1).entries()){
    const northNames=[
      ['Book storage','Periodicals','Restrooms','Workshop','Archives'],
      ['Staff office','Equipment store','Restrooms','Recording booth','Service desk'],
      ['Cataloging','Rare books','Restrooms','Special Collections','Seminar room'],
      ['Study room','Group study','Restrooms','Group study','Seminar room'],
      ['Serials','Processing','Conservation','Workroom','Restrooms']
    ][index]
    row(p,[-28,-18,-9,0,14,28],-53,-42,northNames,-42,'north')
    const southNames=[
      ['Mechanical room','Electrical room','Restrooms','Lower classroom'],
      ['Restrooms','Classroom 180','Classroom 182','Classroom 184'],
      ['Classroom 299','Classroom 298','Classroom 296','Classroom 294'],
      ['Restrooms','Staff room','Project room','Systems office'],
      ['Mailroom','Staff kitchen','Conference room','Receiving']
    ][index]
    row(p,[-19,-13,-6,1,8],39,53,southNames,39,'class')
    along(p,-19,39,53)
    along(p,8,39,53)
    const label=['Lower classroom','Classroom 198','Classroom 282','Library Technology','Acquisitions'][index]
    room(p,'southeast',label,10,32,29,53)
    along(p,10,32,53,[[40,2.7]])
    across(p,32,10,29,[[23,2.5]])
    for(const x of [15,22,26])for(const z of [36,41,46,50])desk(p,x,z,x===15?5:3,true)
    add(10.15,p.y+1.95,46,.11,2.36,6,slate)
    if(p===second||p===first){
      room(p,'south-wc','Restrooms',2,33,7,38)
      across(p,33,2,7,[[4.5,2]])
      across(p,38,2,7)
      for(const x of [2,7])along(p,x,33,38)
      block(p,4.5,37,2,.7,.8,shell,'furniture')
    }
    room(p,'south-lobby','South elevator lobby',-28,25,29,53,'hall')
  }
  for(const [p,title] of [[basement,'Lower-level study area'],[first,'Academic Computing Services'],
    [second,'East Asia Library'],[third,'East Asia Library stacks'],[fourth,'Preservation Department']]){
    if(p===first){
      room(p,'lab','Digital Language Lab',5,-37,28,-19)
      along(p,5,-37,-19,[[-28,2.5]])
      for(const z of [-37,-19])across(p,z,5,28,[[17,2.5]])
      for(const x of [10,17,24])for(const z of [-33,-28,-23]){
        desk(p,x,z,4.4,true)
        for(const u of [-1.3,1.3])add(x+u,1.14,z,1.12,.68,.1,slate)
      }
      room(p,'tech','Tech Desk',-7,-18,7,-8)
      block(p,-4,-13,5.4,1.04,1.1,wood,'furniture')
      add(-4,1.14,-13,5.6,.09,1.16,shell)
      for(const z of [-30,-21])desk(p,-14,z,7,true)
    }else{
      for(const x of [-17,-13,-9,-5,5,9,13])for(const z of [-30,-20])shelf(p,x,z,7)
      for(const z of [-33,-25,-17])desk(p,21,z,8,true)
      for(const x of [-16,15])desk(p,x,-12,6,true)
    }
    room(p,'north-hall',title,-28,-53,28,-8,'hall')
  }
  // Clerestory service court and low-pitch tile ridges. Leave the roof
  // runs from both stairs and lift houses flat and continuous.
  room(roof,'plant','Mechanical room',-6,-38,14,-20)
  for(const x of [-6,14])along(roof,x,-38,-20,[[-29,2.6]])
  for(const z of [-38,-20])across(roof,z,-6,14)
  for(const x of [-2,4,10])block(roof,x,-33,3.7,3.5,2.1,metal,'furniture')
  add(4,20.65,-29,20,.2,18,shell)
  for(const [i,[l,r,a,b]] of [...wings,bridge].entries()){
    room(roof,'terrace'+i,'Roof terrace',l,a,r,b,'hall')
    for(const x of [l,r]){
      rail(roof,x,(a+b)/2,.12,b-a)
      for(let n=0;n<9;n++){
        const u=x+(x===l?1:-1)*(n*.25-.65)
        add(u,17.18+n*.074,(a+b)/2,.29,.12,b-a,n%2?tile:'#bc6345')
      }
      block(roof,x+(x===l?.67:-.67),(a+b)/2,1.64,b-a,.83,null)
    }
    if(i<2){
      const z=i?b:a
      rail(roof,(l+r)/2,z,r-l,.13)
      for(let n=0;n<9;n++)add((l+r)/2,17.18+n*.074,z+(i?-1:1)*(n*.25-.65),r-l,.12,.29,tile)
    }
  }
  // Courtyard landmark at Lasuen. Two offset weathered piers in a
  // circular bed, traced against R. Siegel's February 2015 oblique.
  // https://web.stanford.edu/~siegelr/stanford/lathrop.html
  const artX=-38,artZ=5.4
  const [ax,az]=world(artX,artZ)
  const relief={id:id+'-lasuen',x:ax,z:az,radius:1.6,view:world(-43,8.5),
    get viewBase(){return ground?.(ax,az)},edgeAt:(x,z)=>Math.hypot(x,z)}
  // Keep the approach slab free between the two beds. Place the
  // climbing screens along the outside of the upper terrace, away
  // from the parasol tables and both courtyard stair landings.
  const beds=[
    {key:'lasuen-n',x:-30.5,z:3.98,w:6.4,d:1.6,kind:'stair'},
    {key:'lasuen-s',x:-30.5,z:13.03,w:6.4,d:1.6,kind:'stair'},
    {key:'lower-n',x:10.65,z:3.75,w:3.4,d:.95,kind:'court'},
    {key:'lower-s',x:10.65,z:14.25,w:3.4,d:.95,kind:'court'},
    {key:'screen-n',x:25.48,z:4,w:.77,d:3.4,kind:'vine'},
    {key:'screen-s',x:25.48,z:12,w:.77,d:3.4,kind:'vine'}
  ]
  for(const {x,z,w,d,kind} of beds){
    if(kind==='stair')continue
    const p=kind==='vine'?second:first
    block(p,x,z,w,d,.42,shell,'furniture')
    add(x,p.y+.42,z,w-.14,.04,d-.14,'#64533d')
    if(p===second){
      block(p,x+.06,z,.08,d,1.96,null,'partition',.42)
      for(let n=0;n<7;n++)add(x+.06,p.y+1.4,z+(n-3)*.54,.054,1.96,.054,wood)
      for(let n=0;n<6;n++)add(x+.06,p.y+.55+n*.35,z,.056,.045,3.27,metal)
    }
  }
  const exits=[
    ...portals.map(([x,z,dir,label],i)=>({x,z,normal:dir*Math.PI/2,label,key:'arcade'+i,w:3.2,level:first})),
    ...[1,17].map(z=>({x:26,z,normal:Math.PI/2,label:'Memorial Way',key:'east'+z,w:3,level:first})),
    {x:-10,z:53,normal:0,label:'Jane Stanford Way',key:'south',w:4,level:first},
    {x:-22,z:8.5,normal:-Math.PI/2,label:'Lasuen stairs',key:'lasuen',w:7,level:second}
  ]
  for(const {x,z,key,label,level} of exits)level.features.push({id:key,kind:'exit',name:label,x,z,publicEntry:true,outdoors:true,to:[]})
  const doors=exits.map(({x,z,key,normal,label,w,level},i)=>{
    const [u,v]=world(x,z)
    return {id:i<4?id+'-'+i:id+'-'+key,x:u,z:v,length:w,normal:normal-angle,primary:i===0,
      mapSide:label,approach:i===0?11:i===7?14:4,level:level.y}
  })
  const powered=[...exits.slice(0,6),{x:0,z:-8,w:3.4,normal:0,level:second}]
  const gates=powered.flatMap(({x,z,w,normal,level})=>[-1,1].map(sign=>{
    const across=normal===0,h=x===-22||x===-4?3:2.7
    const row=[x,level.y,z,across?w/2:.1,h,across?.1:w/2]
    row[across?0:2]+=sign*w/4
    const review=row.slice()
    review[across?0:2]+=sign*w/2
    return {x,z,sign,w,h,t:0,across,row,review}
  }))
  const live=obstacles.concat(gates.map(g=>g.row))
  const open=obstacles.concat(gates.map(g=>g.review))
  let origin,ground,floor,lift,cars=[]
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  function move(x,z,y){
    for(const g of gates){
      const near=Math.abs(x-g.x)<(g.across?2.5:3.5)&&Math.abs(z-g.z)<(g.across?3.5:2.5)&&Math.abs(y-g.row[1])<2.45
      g.t=Math.max(0,Math.min(1,g.t+(near?1:-1)*Math.min(.08,G.time.dt||0)*3))
      const travel=g.sign*g.w*(.25+.5*g.t)
      g.row[0]=g.x+(g.across?travel:0)
      g.row[2]=g.z+(g.across?0:travel)
      if(g.mesh)g.mesh.position.set(g.row[0],g.row[1],g.row[2])
      const [a,b]=world(g.row[0],g.row[2])
      if(g.hit){g.hit.x=origin.x+a;g.hit.z=origin.z+b}
    }
  }
  const treeLevel=({x,z})=>{
    const apron=aprons.find(b=>inBand(b,x,z))
    return apron?grade(apron,x,z):ground(...world(x,z))-floor
  }
  const bedLevel=bed=>bed.kind==='stair'?treeLevel(bed):bed.kind==='vine'?second.y:0
  // A landing outside each opening, plus the gently descending path
  // that ties the south doors to Jane Stanford Way.
  const aprons=[[-29,-22,-8,3,'w'],[-29,-22,14,25,'w'],[26,31,-8,25,'e'],
    [-12,-8,53,60,'s'],[-36,-34,5,12,'w']]
  function grade([l,r,a,b,dir],x,z){
    const t=dir==='s'?(z-a)/(b-a):dir==='w'?(r-x)/(r-l):(x-l)/(r-l)
    const [u,v]=dir==='s'?world(x,b):world(dir==='w'?l:r,z)
    return (ground(u,v)-floor)*Math.max(0,Math.min(1,t))
  }
  const surface=(x,z,h)=>{
    const ride=lift?.surface(x,z,null,h)
    if(ride!=null)return ride
    let best,dist=Infinity
    for(const d of decks)if(x>=d.l&&x<=d.r&&z>=d.a&&z<=d.b){
      const v=d.height?d.height(x,z):d.y
      if(Math.abs(v-h)<dist){best=v;dist=Math.abs(v-h)}
    }
    if(best!=null)return best
    const band=aprons.find(b=>inBand(b,x,z))
    if(band)return grade(band,x,z)
  }
  return {id,door:doors[0],entryId:doors[0].id,approach:11,pitch:-.09,art:relief,plans,
    wall(){},streetEdges:new Set(),splitContact:()=>true,paved,
    components:[{id:'window-bays',glass:true,lightSource:false},...lights.map(({position,floorId},n)=>({
      id:'strip'+n,glass:false,lightSource:true,light:{position,floorId,kind:'pendant',control:'always',color:'#ffeacc',groupId:id}}))],
    tickEntry(a,b){
      if(!lift||!origin)return
      const [x,z]=local(a,b),y=feet()
      move(x,z,y)
      lift.tick(x,z,y,true)
      banks.forEach(([x,z],i)=>{
        const h=lift.surface(x,z-1.27)
        if(h!=null){cars[i].top=origin.y+floor+h;cars[i].lo=cars[i].top-.17}
      })
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(x< -39||x>31||z< -54||z>61)return
      const v=surface(x,z,feet())
      if(v!=null)return floor+v
    },
    blockedAt(a,b){
      const [x,z]=local(a,b),h=feet()
      if(x< -39||x>31||z< -54||z>61)return false
      return live.some(([u,y,v,w,t,d])=>h<y+t&&h+1.8>y&&Math.abs(u-x)<w/2&&Math.abs(v-z)<d/2)
    },
    mapAt(a,b,height){
      if(floor==null)return
      const [x,z]=local(a,b),h=height+ground(doors[0].x,doors[0].z)-floor
      if(!paved(x,z))return
      const y=surface(x,z,h)
      if(y==null||h<y-.5||h>y+2.6)return
      const p=lift?.ridingFrom(x,z)??plans.reduce((a,b)=>Math.abs(y-b.y)<Math.abs(y-a.y)?b:a)
      const q=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(!q)return
      return {name,plans,id:p.id,x,z,room:q.name,planAngle:angle,obstacles:live,outline:true,
        liftStops:lift?.stops,reviewObstacles:()=>gates.every(g=>g.hit&&g.mesh)?open:live}
    },
    roof(b){
      const y=(floor??b.base)+17
      return {ownsDeck:true,clipped:true,contactBounds:{underside:y-.24,top:y},
        height(a,b){
          const [x,z]=local(a,b)
          if(![...wings,bridge].some(r=>inBand(r,x,z))||stairs.some(r=>inBand(r,x,z))||
             banks.some(([u,v])=>Math.abs(x-u)<=1.5&&z<=v&&z>=v-2.55))return y-5
          return y
        }}
    },
    interior(b,kit){
      const {offset,ground:g,T,parent,solid,store}=kit
      ground=g;origin=offset;floor=g(...world(-29,22))+.18
      if(!store)return
      const base=offset.y+floor
      const root=new T.Group();root.rotation.y=-angle;root.position.set(X,floor,Z);parent.add(root)
      function hit(x,z,w,d,lo,hi,opts={}){
        const [u,v]=world(x,z)
        return store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-angle,base+lo,base+hi,'smooth',{noGrip:true,...opts}))
      }
      function box(x,y,z,w,h,d,t){
        const [u,v]=world(x,z)
        kit.box(u,floor+y,v,w,h,d,-angle,t)
      }
      function slab(x,z,w,d,lo,hi,height){
        const [u,v]=world(x,z)
        const options=height?{sampleTop:(a,b)=>base+height(...local(a-offset.x,b-offset.z))}:{}
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-angle,base+lo,base+hi,'roof',options))
      }
      for(const [x,y,z,w,h,d] of solids)hit(x,z,w,d,y,y+h)
      for(const p of decks)slab((p.l+p.r)/2,(p.a+p.b)/2,p.r-p.l,p.b-p.a,p.lo??p.y-.24,p.y,p.height)
      slab(4,-29,20,18,20.55,20.75)
      for(const band of aprons){
        const [l,r,a,b,dir]=band,w=r-l,d=b-a
        slab((l+r)/2,(a+b)/2,w,d,-Infinity,8,(x,z)=>grade(band,x,z))
        for(let j=0;j<20;j++)for(let k=0;k<6;k++){
          const u=dir==='s'?6:20,v=dir==='s'?20:6
          const x=l+(dir==='s'?k+.5:j+.5)*w/u,z=a+(dir==='s'?j+.5:k+.5)*d/v
          box(x,grade(band,x,z)-.2,z,w/u,.4,d/v,j%2?'#bcb09a':'#b7ab95')
        }
      }
      for(const z of [5.08,11.92])for(let n=0;n<24;n++){
        const x=-33.75+n*.5,h=westTread(x,z)
        hit(x,z,.5,.08,h-.05,h+1.04)
      }
      for(const tree of trees){
        const [u,v]=world(tree.x,tree.z),y=treeLevel(tree)+base
        const data=tree.observed?{tree:plantId(tree.species),form:'tree',base:y}:{}
        store.add(round(offset.x+u,offset.z+v,tree.r,y-.15,y+tree.h*.64,'wall',data))
      }
      for(const bed of beds)if(bed.kind==='stair'){
        const h=bedLevel(bed),{x,z,w,d}=bed
        box(x,h+.09,z,w,.66,d,shell)
        box(x,h+.42,z,w-.15,.04,d-.15,'#705743')
        hit(x,z,w,d,h-.24,h+.44)
      }
      const api=installLifts({fittedJambs:true,G,T,root,base,box,plans,zone(){},
        wall(x,y,z,w,h,d,col){box(x,y+h/2,z,w,h,d,col);hit(x,z,w,d,y,y+h)},
        liftBanks:banks.map(([x,z,label],i)=>({id:id+'-lift'+i,name:label+' elevator',xs:[x],z,dir:1,levels:['1','B','2','3','4','R']}))})
      api.bind((x,z,d)=>hit(x,z,1.56,d,-4.3,20.5))
      lift=api;cars=banks.map(([x,z])=>hit(x,z-1.275,2.78,2.55,-.17,0))
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('removed',retire)
        if(lift===api){lift=null;cars=[]}
        api.dispose()
      })
      for(const g of gates){
        const [x,h,z,w,t,d]=g.row
        g.hit=hit(x,z,w,d,h,h+t,{sweepRadius:2})
      }
      const sill=g(ax,az)-floor
      hit(artX+.04,artZ-.63,.8,.74,sill,sill+3.26)
      hit(artX-.15,artZ+.59,1.18,.8,sill,sill+3.48)
      hit(artX,artZ,.8,.62,sill+2.57,sill+3.33)
    },
    drawElevation(b,{i,box,T,parent}){
      if(i!==0)return true
      const y=floor??b.base
      for(const {level,...d} of doors)b.doors.push({...d,y:y+level})
      for(const [x,h,z,w,t,d,col,r] of pieces){
        const [u,v]=world(x,z)
        box(u,y+h,v,w,t,d,r-angle,col)
      }
      if(ground){
        bindVisitSlab(ground,parent,[X,Z,c,-s],[[-28,28,8,53],[-28,29,-53,-25]])
        bindVisitSlab(ground,parent,[X,Z,c,-s],[[-22,26,-25,8],[-34,-22,-12,-5]])
        bindVisitSlab(ground,parent,[X,Z,c,-s],[[-29,-22,-3,8],[-29,-22,-25,-14]])
        bindVisitSlab(ground,parent,[X,Z,c,-s],[[26,31,-25,8],[-12,-8,-60,-53]])
        bindVisitSlab(ground,parent,[X,Z,c,-s],[[-36,-34,-12,-5]])
      }
      const root=new T.Group();root.position.set(X,y,Z);root.rotation.y=-angle;parent.add(root)
      const unit=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:0x839ea8,transparent:true,opacity:.4,depthWrite:false,roughness:.24})
      const trim=new T.MeshStandardMaterial({color:metal})
      function mesh(group,x,h,z,w,t,d,material){
        const m=new T.Mesh(unit,material)
        m.position.set(x,h,z);m.scale.set(w,t,d);group.add(m)
        m.userData.glass=material===pane;m.userData.lightSource=false
        return m
      }
      for(const dims of glass)mesh(root,...dims,pane)
      for(const p of gates){
        const group=p.mesh=new T.Group()
        root.add(group);group.position.set(p.row[0],p.row[1],p.row[2])
        if(p.across)group.rotation.y=Math.PI/2
        const w=p.w/2
        mesh(group,0,p.h/2,0,.05,p.h-.1,w-.08,pane)
        for(const d of [-1,1])mesh(group,0,p.h/2,d*(w/2-.04),.1,p.h,.08,trim)
        for(const h of [.08,1,p.h-.05])mesh(group,0,h,0,.1,.09,w-.05,trim)
      }
      if(ground)drawPlanting(T,root,trees,beds,treeLevel,bedLevel)
      if(origin)for(const [x,h,z] of seats){
        const [a,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(Math.PI-angle).scale(new T.Vector3(1.45/2.78,1,1)).setPosition(a,y+h,v),origin)
      }
      if(ground)lasuenSculpture(T,root,ground(ax,az)-y,artX,artZ)
      return true
    }}
}

export function lasuenSculpture(T,root,y=0,artX=0,artZ=0){
  // Siegel, 2015-02-15 and 2015-12-20. The view from Lasuen
  // separates the north collar and the two blades on the south pier.
  // https://web.stanford.edu/~siegelr/stanford/lathrop.html
  // https://web.stanford.edu/class/engr110/2019/jpg/LathropFront4.jpg
  const group=new T.Group()
  group.position.set(artX,y,artZ);root.add(group)
  function mount(geometry,material){
    const m=new T.Mesh(geometry,material)
    m.userData.glass=false;m.userData.lightSource=false
    group.add(m)
    return m
  }
  const cast=hex=>new T.MeshStandardMaterial({color:hex,metalness:.46,roughness:.72,flatShading:true})
  const dark=cast('#343b3e'),grey=cast('#555954'),patina=cast('#485750'),split=cast('#202626')
  const coping=new T.MeshStandardMaterial({color:'#c9ad93'})
  mount(new T.CylinderGeometry(2.24,2.25,.35,48),coping).position.y=-.005
  mount(new T.CylinderGeometry(1.96,1.96,.06,48),split).position.y=.171
  // The pebble fill is one draw call. Its seed stays fixed through reload.
  const count=570,rock=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshStandardMaterial({roughness:1,flatShading:true}),count)
  const pose=new T.Object3D(),tones=['#827c72','#8d918e','#687075','#636466','#a8a193']
  for(let i=0;i<count;i++){
    const a=i*2.399963,r=Math.sqrt((i+.5)/count)*1.886,size=.093+.018*Math.cos(i*14)
    pose.position.set(r*Math.sin(a),.211+.012*Math.cos(i*17),r*Math.cos(a))
    pose.rotation.set(.22*Math.cos(i),a,.22*Math.sin(i))
    pose.scale.set(size,.063,size*.96)
    pose.updateMatrix()
    rock.setMatrixAt(i,pose.matrix);rock.setColorAt(i,new T.Color(tones[(17*i+Math.floor(i/8))%5]))
  }
  rock.userData.glass=false;rock.userData.lightSource=false;group.add(rock)

  // Traced elevations use horizontal distance south and height. Each
  // independent extrusion advances toward the viewer on the west.
  function casting(x,d,outline,material,lip=.016){
    const shape=new T.Shape()
    outline.forEach(([u,h],n)=>n?shape.lineTo(u,h):shape.moveTo(u,h))
    shape.closePath()
    const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:1,bevelThickness:lip,bevelSize:lip})
    const m=mount(geo,material)
    m.rotation.y=-Math.PI/2;m.position.x=x+d/2
  }
  casting(.04,.71,[[-.94,.18],[-.95,.66],[-.91,1.54],[-.87,2.02],[-.39,1.99],[-.32,.74],[-.31,.18]],dark)
  casting(.02,.77,[[-.92,2],[-.93,2.57],[-.34,2.47],[-.32,1.95]],grey)
  casting(.17,.59,[[.15,.18],[.18,1.45],[.25,2.24],[.15,2.38],[.22,2.76],[.27,3.21],[.7,3.46],[.82,.18]],dark)
  // Facets return into the deep opening beneath the saddle.
  casting(-.02,.78,[[-1.05,2.62],[-.97,3.13],[-.88,3.26],[-.68,3.27],[-.27,3.2],[0,3.22],[.31,3.35],[.45,2.8],[.08,2.87],[-.11,2.84],[-.27,2.73],[-.36,2.49]],patina)
  casting(.12,.67,[[.04,3.22],[.38,3.48],[.58,3.36],[.35,2.72],[.2,2.87]],grey)
  casting(-.31,.22,[[.09,2.51],[.27,2.8],[.48,2.81],[.31,2.43]],dark)
  // Recessed blackened core remains visible between the broken faces.
  casting(-.38,.49,[[.29,.18],[.31,2.46],[.45,3.08],[.62,3.32],[.84,3.11],[.92,.18]],split)
  casting(-.55,.32,[[.29,.18],[.28,.92],[.57,.91],[.58,.18]],grey)
  casting(-.56,.31,[[.27,.98],[.29,2.87],[.56,2.85],[.64,2.64],[.63,1.54],[.54,1.37],[.54,1.02]],patina)
  casting(-.57,.29,[[.66,.18],[.62,1.29],[.69,1.48],[.77,1.55],[.93,1.41],[.94,.18]],grey)
  casting(-.52,.33,[[.69,1.62],[.7,2.61],[.63,2.84],[.82,2.82],[.94,2.49],[.92,1.54],[.79,1.63]],dark)
  casting(-.52,.31,[[.3,2.92],[.39,3.14],[.57,3.32],[.78,3.15],[.89,2.9],[.67,2.94],[.58,2.89]],grey)
}

// The north planting, the individual cork oak and the east birches are
// documented by Trees of Stanford. The distribution within each group,
// and the choice of species in the stair and terrace planters, are fits.
// https://trees.stanford.edu/ENCYC/PODgra.htm
// https://trees.stanford.edu/ENCYC/QUEsuber.htm
// https://trees.stanford.edu/ENCYC/BETpe-ntb.htm
function plantingSites(data,world){
  const trees=[]
  function place(key,species,x,z,h,r,observed=true){
    const [a,b]=world(x,z)
    for(const i of [-3,3])for(const j of [-3,3]){
      const cell=data.cells.get(Math.floor((a+i)/128)+','+Math.floor((b+j)/128))
      if(cell?.trees?.some(([u,v])=>Math.hypot(u-a,v-b)<2.4))return
    }
    trees.push({key,species,x,z,h,r,observed})
  }
  place('lasuen-oak','Quercus suber',-43,-11,15.4,.48)
  for(const [i,[x,z,h]] of [[-32,-2,9],[-32,16,10],[-36,18,9]].entries())
    place('lasuen-ginkgo-'+i,'Ginkgo biloba',x,z,h,.2,false)
  for(const [i,[x,z,h]] of [[30,-4,8],[30,22,9]].entries())
    place('memorial-birch-'+i,'Betula pendula',x,z,h,.2)
  for(let i=0;i<18;i++){
    const x=[-23,-16,-9,9,16,23][i%6],z=-56-3.35*Math.floor(i/6)
    place('north-'+i,'Afrocarpus falcatus',x,z,10.5+Math.sin(i*13.7)*1.6,.21)
  }
  return trees
}

// Single district mesh. Keep unverified plant choices out of the journal.
function drawPlanting(T,root,trees,beds,base,level){
  const points=[],colors=[],palette=new Map(),keys=[]
  function face(a,b,c,tint){
    let color=palette.get(tint)
    if(!color){color=new T.Color(tint).toArray();palette.set(tint,color)}
    points.push(...a,...b,...c);colors.push(...color,...color,...color)
  }
  const polar=([x,y,z],a,r,h)=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r]
  const shifted=(x,y,z)=>(a,b,c,t)=>{
    const at=p=>[p[0]+x,p[1]+y,p[2]+z]
    face(at(a),at(b),at(c),t)
  }
  function shoot(p,q,r,t,color,n=4){
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n
      const u=polar(p,a,r,0),v=polar(p,b,r,0),w=polar(q,a,t,0)
      face(u,w,v,color);face(w,polar(q,b,t,0),v,color)
    }
  }
  function blade(p,a,length,h,r,tint){
    const q=polar(p,a,length,h),m=polar(p,a,length*.47,h*.62)
    for(const s of [-1,1])face(p,q,polar(m,a+s*Math.PI/2,r,0),tint)
  }
  // Smooth grey leaders and bunched soft needles, with lime tips
  // on the outside of the darker drooping sprays.
  function yellowwood(p,h,phase){
    const tip=polar(p,phase,.18,h)
    shoot(p,tip,.24,.042,0x817b6e,8)
    for(let i=0;i<19;i++){
      const k=i/19,a=i*2.39996+phase,r=(1.34+.18*Math.sin(i*9+phase))*(1-k*k*.79)
      const joint=polar(p,phase,k*.18,h*(.29+.66*k)),end=polar(joint,a,r,.58+k*.23)
      shoot(joint,end,.058,.015,0x796955,3)
      for(let j=-2;j<=2;j++){
        const u=a+j*.61,bud=polar(end,u,.34,.13+j*.04)
        const lo=polar(bud,u,.17,-.49),col=j%2?0x477341:0x385e38
        for(let n=0;n<5;n++){
          const left=polar(bud,n*1.257,.3,0),right=polar(bud,(n+1)*1.257,.3,0)
          face(lo,left,right,col);face(left,right,polar(bud,a,.05,.42),0x628445)
          blade(left,u+n*.53,.18,-.24,.039,col)
        }
        for(let n=0;n<4;n++)blade(bud,u+n*1.57,.12,.46,.034,j===2?0xa9be5d:0x74944d)
      }
    }
  }
  for(const [i,p] of trees.entries()){
    const {x,z,h,species,key}=p,y=base(p)-.06
    keys.push({key,species})
    if(species==='Ginkgo biloba')ginkgo(x,y,z,face,null,{spread:.73+i*.035,rise:h/8.85,phase:i*2.4})
    else if(species==='Afrocarpus falcatus')yellowwood([x,y,z],h,i*1.9)
    else {
      const birch=species==='Betula pendula'
      canopy(species,shifted(x,y,z),{height:h,diameter:p.r*2,stems:birch?2:1,
        green:0x709846,bark:0xe5dfcb,pendulous:birch,narrow:birch,seed:350+i},true)
      if(birch)for(let n=0;n<17;n++){
        const a=n*2.4,u=polar([x,y+.24+n*.14,z],a,.175,0)
        blade(u,a+1.57,.14,.035,.024,0x584e45)
      }
    }
  }
  // Blue passionflower. Siegel, 17 Aug 2019, Lathrop. White recurved
  // perianth, violet filaments, central column and yellow anthers.
  // https://web.stanford.edu/~siegelr/stanford/lathrop.html
  function flower([x,y,z]){
    const point=(r,a,h)=>[x-h,y+r*Math.sin(a),z+r*Math.cos(a)]
    const center=point(0,0,0)
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,m=point(.042,a,.01),q=point(.069,a,-.023)
      for(const s of [-1,1]){
        const edge=point(.04,a+s*.28,0)
        face(center,m,edge,0xf3efda);face(m,q,edge,0xfff6e2)
      }
    }
    for(let i=0;i<34;i++){
      const a=i*Math.PI/17,q=point(.021,a,.014)
      face(center,q,point(.021,a+.18,.014),0x50224f)
      face(q,point(.021,a+.14,.014),point(.056,a+.09,.02),i%2?0x8870e2:0x6840c2)
    }
    for(let n=0;n<5;n++){
      const a=n*1.2566
      face(center,point(.006,a,.048),point(.006,a+1.26,.048),0xe1dd91)
      face(point(.005,a,.048),point(.022,a-.4,.046),point(.022,a+.4,.05),0xe9b83f)
    }
  }
  for(const bed of beds){
    const {key,x,z,w,d,kind}=bed,y=level(bed)+.43
    const vine=kind==='vine'
    keys.push({key,species:vine?'Passiflora caerulea':'Dietes bicolor'})
    if(!vine){
      const count=Math.floor(Math.max(w,d)/.97)
      for(let i=0;i<count;i++){
        const u=i-(count-1)/2
        gardenForm('Yellow fortnight lily',shifted(x+u,y,z),i+31)
      }
      continue
    }
    for(let i=0;i<6;i++){
      let p=[x,y,z+(i-2.5)*.53]
      for(let j=1;j<=13;j++){
        const v=p[2]+.07*Math.cos(j+i)
        const q=[x+.073*Math.cos(j*2),y+j*.14,v]
        shoot(p,q,.012,.01,0x596831,3)
        const a=(j%2?1:-1)*1.43+i*.22
        for(let k=-2;k<=2;k++)blade(q,a+.46*k,.135-.02*Math.abs(k),.06-.014*k*k,.035,
          [0x486f36,0x588741,0x789648][(j+i)%3])
        if((3*j+i*5)%8===0)flower([x-.136,q[1],v])
        p=q
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.userData.plantIds=keys.map(p=>p.key)
  mesh.userData.planting=keys
  mesh.name='Lathrop · Lasuen and courtyard planting'
  mesh.receiveShadow=true
  root.add(mesh)
}

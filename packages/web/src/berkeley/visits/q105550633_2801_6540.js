// map-ref: Q105550633 · Melnitz Hall. East Melnitz is a separate shell.
// UCLA TFT Facility & Program Report p114 (2011), two floors, partial
// basement, double-height stages and theater. Room sizes inferred.
// https://fallinglizard.com/visit/ Animation Workshop route and hall photos
// https://www.tft.ucla.edu/app/uploads/2024/08/JBT-Spect-Sheet-2019.pdf
// OFM 20261227 14/2801/6540 measured from the Broad plaza landmark.
// Opening, floor plate, grade and seating geometry are estimates.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {installLifts} from '../libraryLifts.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='q105550633',name='Melnitz Hall'
const white='#ebe9df',clay='#a25d47',ink='#25252c',steel='#555967',cement='#b6b3a9'
const blue='#182846',wood='#946440',burgundy='#631831'
const top=10,gate=16,liftX=44,shaft=[42.5,45.5,13.45,16]
const stairs=[[18,21,3,15.8],[51,54,3,15.8]]
const tower=[0,75,0,36.5],leg=[4,20,36.5,64],east=[75,77.5,12,36.5]
const above=[tower,leg,east],approaches=[[-5.4,4,39,61]]
const contains=([l,r,a,b],x,z)=>x>=l&&x<=r&&z>=a&&z<=b
const inside=(x,z)=>above.some(r=>contains(r,x,z))
const approach=(x,z)=>approaches.find(r=>contains(r,x,z))
const paved=(x,z)=>inside(x,z)||!!approach(x,z)
export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6540)return
  const [u,v]=frame.position(34.0755957,-118.4407094)
  const match=new Set()
  const pins=[[26,-111.7],[26.5,-75.1],[30.4,-49.3],[46.2,-47.4],[46.2,-74.1],[101.6,-112.2],[104.1,-99.8]]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered||b.residence)continue
    if(b.rim?.length!==1||b.rim[0].length<10)continue
    if(pins.every(([a,d])=>b.rim[0].some(([x,z])=>Math.hypot(x-u-a,z-v-d)<1.6)))match.add(b)
  }
  if(match.size!==1)return
  const [b]=match,cx=u+26.4,cz=v-111.6,art=centre(cx,cz)
  Object.assign(b,handmade,{name,height:10.9,colour:clay,tile:cement,shape:'flat',pitched:false,
    unknown:false,anchor:{x:cx+4,z:cz+50},campusArt:art})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>paved(x-cx,z-cz)||!!old?.(x,z)
  }
}
function centre(cx,cz){
  const doors=[],seats=[],boxes=[],solids=[],decks=[],glass=[],components=[],tracks=[]
  const plans=[['B',-4.25],['1',0],['2',5],['R',top]].map(([level,y])=>({
    building:id,id:level,floorLabel:level,y,estimated:true,revision:1,partial:true,
    rooms:[],doors:[],windows:[],features:[],furniture:[],footprints:[],obstacles:solids}))
  const [basement,one,two,roof]=plans
  const height=p=>p===roof?3.1:plans[plans.indexOf(p)+1].y-p.y-.24
  const put=(x,y,z,w,h,d,color)=>boxes.push([x,y,z,w,h,d,color])
  function room(p,label,[x,r,z,b],kind='room'){
    p.rooms.push({id:p.id+'-'+p.rooms.length,name:label,kind,x,z,w:r-x,d:b-z,estimated:true})
  }
  function block(p,x,z,w,d,h,c=white,up=0,kind='partition'){
    if(c)put(x,p.y+up+h/2,z,w,h,d,c)
    solids.push([x,p.y+up,z,w,h,d])
    p.footprints.push({kind,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  // Openings come from the same intervals for the model, map and solids.
  function wall(p,vertical,k,l,r,holes=[],color=white,h=height(p)){
    const section=(a,b,up=0,t=h,c=color)=>{
      if(b-a<.001||t<=0)return
      const m=(a+b)/2
      block(p,vertical?k:m,vertical?m:k,vertical?.18:b-a,vertical?b-a:.18,t,c,up)
    }
    let left=l
    for(const [m,w=2,kind] of holes){
      const a=m-w/2,b=m+w/2
      section(left,a)
      if(kind==='pane'){
        section(a,b,0,.8);section(a,b,h-.51,.51)
        section(a,b,.8,h-1.31,null)
        glass.push([vertical?k:m,p.y+.8+(h-1.31)/2,vertical?m:k,vertical?.052:w,h-1.31,vertical?w:.052])
        p.windows.push(vertical?[k,m,0,w]:[m,k,w,0])
        for(let i=1;i<Math.ceil(w/2);i++){
          const t=a+w*i/Math.ceil(w/2)
          put(vertical?k:t,p.y+h/2,vertical?t:k,vertical?.14:.055,h,vertical?.055:.14,steel)
        }
      }else{
        p.doors.push(vertical?[k,m,0,w]:[m,k,w,0])
        section(a,b,2.94,h-2.94)
      }
      left=b
    }
    section(left,r)
  }
  const across=(p,...args)=>wall(p,false,...args),along=(p,...args)=>wall(p,true,...args)
  function lamp(p,x,z,w=2.4){
    const position=[x,p.y+height(p)-.43,z]
    put(...position,w,.095,.21,LANTERN)
    components.push({id:'bar-'+components.length,glass:false,lightSource:true,
      light:{kind:'pendant',position,color:'#fff1df',control:'always',floorId:p.id,groupId:id}})
  }
  function plate(p,rect,cuts){
    let fill=[rect]
    for(const [u,v,s,t] of cuts)fill=fill.flatMap(([l,r,a,b])=>{
      if(l>=v||r<=u||a>=t||b<=s)return [[l,r,a,b]]
      const i=Math.max(s,a),j=Math.min(t,b)
      return [[l,r,a,i],[l,r,j,b],[l,u,i,j],[v,r,i,j]].filter(([x,y,z,w])=>x<y&&z<w)
    })
    for(const [l,r,a,b] of fill){
      decks.push({l,r,a,b,y:p.y})
      put((l+r)/2,p.y-.12,(a+b)/2,r-l,.24,b-a,p===roof?cement:'#aaa69e')
    }
  }
  function flight(p,q,index){
    const [l,r,a,b]=stairs[index],x=(l+r)/2,rise=q.y-p.y,n=Math.ceil(rise/.165)
    const sample=z=>p.y+(b-z)*rise/(b-a)
    decks.push({l,r,a,b,y:q.y,lo:p.y-.18,sample})
    for(let j=0;j<n;j++){
      const z=a+(j+.5)*(b-a)/n
      put(x,sample(z)-.06,z,r-l,.205,(b-a)/n,j%2?cement:white)
    }
    const key=id+'-'+index+'-'+p.id
    for(const f of [p,q]){
      const z=f===p?b:a
      f.doors.push([x,z,r-l,0])
      f.features.push({id:key,connectionId:key,kind:'stairs',x,z,name:index?'East stair':'West stair',to:[f===p?q.id:p.id]})
    }
  }

  function prop(p,x,z,w,d,h,c=wood){
    block(p,x,z,w,d,h,c,0,'furniture')
    p.furniture.push([x,z,w,d])
  }
  // Chairs face east. One interaction per place, preserving both
  // cross aisles and the two wheelchair spaces at the back.
  function row(p,x,z,n,pitch,skip=false){
    const left=z-pitch*(n-1)/2
    for(let i=0;i<n;i++){
      if(skip&&i===0)continue
      const a=left+i*pitch
      seats.push([x,p.y,a,Math.PI/2,pitch])
      put(x,p.y+.425,a,.422,.105,pitch-.05,burgundy)
      put(x-.188,p.y+.73,a,.092,.6,pitch-.042,ink)
      put(x+.01,p.y+.21,a,.24,.42,.13,steel)
      put(x,p.y+.608,a+pitch/2-.035,.35,.063,.053,wood)
    }
    const len=(n-Number(skip))*pitch
    prop(p,x-.012,z+(skip?pitch/2:0),.455,len,1.04,null)
  }
  function desk(p,x,z,w){
    prop(p,x,z,w,.88,.8,wood)
    put(x,p.y+.82,z,w,.042,.9,white)
    put(x,p.y+1.04,z+.12,.08,.44,.07,steel)
    put(x,p.y+1.31,z+.12,.9,.52,.07,ink)
    put(x,p.y+1.31,z+.078,.81,.43,.016,'#4c7681')
    put(x,p.y+.86,z-.19,.54,.032,.18,ink)
  }
  function rack(p,x,z,w){
    prop(p,x,z,w,.57,2.04,steel)
    for(let j=0;j<4;j++){
      put(x,p.y+.23+j*.47,z-.295,w-.1,.38,.04,ink)
      for(let n=0;n<5;n++)put(x+(n-2)*w*.18,p.y+.23+j*.47,z-.324,w*.157,.31,.046,[blue,cement,wood][(n+j)%3])
    }
  }
  function studio(p,label,l,r,a,b){
    room(p,label,[l,r,a,b])
    rack(p,l+2.1,b-.5,3.3)
    desk(p,r-2.3,a+2,3)
    lamp(p,(l+r)/2,(a+b)/2)
    for(const z of [a+3,b-3])for(const x of [l+2,r-2])put(x,p.y+height(p)-.2,z,1.1,.12,.4,steel)
  }
  for(const [i,p] of plans.entries()){
    const B=p===basement,R=p===roof
    const cuts=B?[shaft,stairs[1]]:[shaft,...stairs]
    if(B)plate(p,[14,57,0,36.5],cuts)
    else{
      if(p===two)plate(p,[0,75,0,21],cuts)
      else for(const r of above)plate(p,r,cuts)
    }
    for(const j of B?[1]:[0,1]){
      const [l,r,a,b]=stairs[j]
      room(p,j?'East stair':'West stair',stairs[j],'stairs')
      if(i>1||i===1&&j)flight(plans[i-1],p,j)
      for(const x of [l,r]){
        along(p,x,a,b,[],white,R?1.15:height(p))
        if(!R)for(let t=0;t<24;t++)put(x+(x===l?.145:-.145),p.y+1.02+5*(t+.5)/24,b-(t+.5)*(b-a)/24,.065,.22,.56,steel)
      }
      if(R)across(p,b,l,r,[],steel,1.1)
      if(B||i===1&&!j)across(p,a,l,r)
    }
    p.features.push({id:id+'-car',kind:'lift',name:'East elevator',x:liftX,z:gate,liftDir:1,shaftClear:true,to:plans.filter(q=>p!==q).map(q=>q.id)})
    p.doors.push([liftX,gate,1.56,0])
    p.footprints.push({kind:'partition',points:[[42.5,16],[42.5,13.45],[45.5,13.45],[45.5,16]]})
    if(B){
      for(const z of [0,36.5])across(p,z,14,57)
      for(const x of [14,57])along(p,x,0,36.5)
      across(p,21,14,57,[[20],[34],[49]])
      along(p,28,21,36.5);along(p,41,21,36.5)
      studio(p,'Theater mechanical room',14,28,21,36.5)
      studio(p,'Film storage',28,41,21,36.5)
      studio(p,'Equipment workshop',41,57,21,36.5)
      across(p,15,14,39,[[26]])
      along(p,39,0,15)
      room(p,'Air handling',[14,39,0,15])
      for(const x of [18,24,30,36]){
        prop(p,x,6,3.1,8,2.24,steel)
        put(x,p.y+2.58,6,1.43,.72,8,cement)
      }
      room(p,'Service corridor',[14,57,15,21],'hall')
      room(p,'East landing',[39,57,0,15],'hall')
      lamp(p,29,18);lamp(p,45,18)
      continue
    }
    const h=R?1.12:5
    across(p,0,0,75,R?[]:[[8,10,'pane'],[30,12,'pane'],[44,6,'pane'],[64,13,'pane']],clay,h)
    along(p,0,0,36.5,R?[]:[[10,7,'pane'],[25,6,'pane']],clay,h)
    along(p,75,0,12,[],clay,h);across(p,12,75,77.5,[],clay,h)
    along(p,77.5,12,36.5,[],clay,h)
    across(p,36.5,20,77.5,[],clay,h)
    across(p,36.5,0,4,[],clay,h)
    along(p,20,36.5,64,[],clay,h)
    across(p,64,4,20,[],clay,h)
    if(R){
      along(p,4,36.5,64,[],white,h)
      room(p,'Main roof',tower,'terrace')
      room(p,'Lobby roof',leg,'terrace')
      room(p,'East parapet',east,'terrace')
      for(const x of [8,31,65])for(const z of [7,28]){
        prop(p,x,z,5,3,1.9,cement)
        for(let k=0;k<7;k++)put(x,p.y+.22+k*.235,z+1.52,4.65,.08,.12,steel)
      }
      continue
    }
    // Corridor turns east from the west lobby. Two independent stair runs
    // open off its north side with a return route at the upper landings.
    room(p,'Main hallway',[0,75,16,21],'hall')
    for(const x of [7,15,24,32,40,49,57,67,72]){
      lamp(p,x,18.6)
      put(x,p.y+.009,18.6,.085,.016,4.74,cement)
      put(x,p.y+4.42,18.6,6.7,.08,.12,steel)
    }
    for(const z of [16.91,20.58])put(37,p.y+.009,z,73.7,.015,.094,ink)
    for(const [l,r] of [[0,18],[21,42],[54,75]]){
      if(r===42)along(p,r,0,16)
      across(p,16,l,r,[[l+4.5,2.14],[r-4.2,2.14]])
      if(l===54)along(p,54,0,3)
      if(l===21)along(p,21,0,3,[[1.47,1.98]])
      if(!l)along(p,18,0,3)
    }
    room(p,'Elevator landing',[42,51,0,16],'hall')
    for(const x of [43,49])lamp(p,x,6,1.5)
    room(p,'West stair landing',[18,21,0,3],'hall')
    room(p,'East stair landing',[51,54,0,3],'hall')
    // Open the upper landing routes through the ends of the stair enclosures.
    if(p===one){
      room(p,'Darren Star Screening Room',[0,18,0,16])
      put(17.72,2.13,7.8,.136,3.35,9.85,white)
      for(let i=0;i<6;i++)row(p,4.8+i*1.51,7.7,9,.77)
      for(const z of [2,13])lamp(p,8,z)
    }else studio(p,'Editing laboratory',0,18,0,16)
    for(const [l,r,tag] of [[21,42,'Editing'],[54,75,'Production']]){
      const mid=(l+r)/2
      along(p,mid,0,16)
      studio(p,p===two&&l===54?'Animation Workshop 2487':tag+' studio',l,mid,0,16)
      studio(p,p===two&&l===54?'Animation camera room':tag+' office',mid,r,0,16)
    }
    if(p===two){
      across(p,21,0,75,[[14.5,2]])
      along(p,75,12,21)
      continue
    }
  }
  // Three pairs of glazed west doors, concrete piers and recessed ticket
  // window. The middle opening is the travel point. Fixed lights share
  // the same plane with the moving leaves and their closed contacts.
  room(one,'James Bridges Theater lobby',[4,20,36.5,61.55],'hall')
  room(one,'Poster gallery',[7,16,21,36.5],'hall')
  along(one,4,36.5,39,[],clay,top)
  along(one,4,61,64,[],clay,top)
  for(const z of [43,50,57]){
    const entryId=id+'-west-'+z,primary=z===50
    const sill={id:entryId,x:cx+4,z:cz+z,normal:-Math.PI/2,length:3.4,primary,
      approach:8,thresholdDepth:3.9,mapSide:'James Bridges Theater'}
    if(primary)doors.unshift(sill);else doors.push(sill)
    one.doors.push([4,z,0,3.4])
    one.features.push({id:entryId,entryId,x:4,z,name:sill.mapSide,kind:'exit',publicEntry:true,outdoors:true,to:[]})
    for(const side of [-1,1]){
      tracks.push({vertical:true,side,k:4,m:z,rect:[4,0,z+side*.85,.09,2.94,1.7]})
      const u=z+side*2.6
      glass.push([4,1.47,u,.05,2.94,1.8])
      one.windows.push([4,u,0,1.8])
      block(one,4,u,.11,1.8,2.94,null)
      put(4,1.47,z+side*1.72,.17,2.94,.085,white)
    }
    for(let k=0;k<3;k++){
      const a=2.94+2.28*k
      glass.push([4,a+1.14,z,.065,2.28,7])
      put(4,a,z,.18,.095,7,white)
      for(const q of [-1,0,1])put(4,a+1.14,z+q*2.32,.12,2.28,.075,white)
    }
    block(one,4,z,.085,7,7.06,null,2.94)
    lamp(one,9,z)
  }
  for(const z of [39.25,46.5,53.5,60.75]){
    block(one,3.8,z,.52,.58,10,white)
    block(one,1.11,z,.48,.51,9.69,white)
  }
  for(const z of [38.66,61.34])block(one,2,z,4,.67,9.8,clay)
  put(2,9.82,50,4.26,.36,23.25,cement)
  for(const z of [39.25,60.75])block(one,4,z,.18,.5,10,clay)
  for(const z of [39.06,60.94]){
    const side=z>50?-1:1
    const outer=z+.045*side
    if(z>50){
      put(2.18,1.74,outer,1.51,1.68,.13,blue)
      glass.push([2.18,1.74,outer+.088*side,1.32,1.46,.05])
      put(2.18,.94,outer+.15*side,1.71,.12,.34,steel)
    }else for(const x of [.83,1.97,3.11]){
      put(x,1.78,outer,.99,1.51,.11,steel)
      put(x,1.78,outer+.082*side,.86,1.38,.069,blue)
      for(let n=0;n<4;n++)put(x-.25+.144*n,1.69+.09*n,outer+.126*side,.097,.46,.03,n%2?cement:wood)
    }
  }
  // Projection frame and sound panels stop outside the door sweeps.
  // Original graphics in the display cases. Repeated cases run along
  // the wall opposite the three pairs of doors.
  for(let i=0;i<11;i++){
    const z=39.1+i*2.12,c=[blue,burgundy,'#295858',wood][i%4]
    put(19.79,1.89,z,.18,2.56,1.81,ink)
    put(19.68,1.89,z,.052,2.42,1.66,c)
    for(let j=0;j<8;j++)put(19.64,1.57+j*.15,z+.31*Math.sin(i+j*.57),.025,.148,.31+.12*Math.sin(j),white)
    put(19.64,.97,z,.03,.113,1.39,white)
    put(19.64,2.88,z,.03,.082,1.18,cement)
    put(19.55,3.23,z,.53,.085,1.82,LANTERN)
  }
  prop(one,8,62.25,6.65,1.21,1.11,wood)
  glass.push([8,1.97,62.07,6.55,1.72,.055])
  for(const x of [5,8,11])put(x,1.98,62.07,.052,1.83,.07,steel)
  room(one,'Box office',[4.78,11.42,61.55,64])
  for(const x of [13,16])for(const z of [43,56])put(x,9.43,z,1.88,.16,.29,LANTERN)
  // The 2019 spec gives a 42 by 18 foot screen and a 65 foot throw.
  // Leave the projection and two accessible rear bays clear.
  room(one,'James Bridges Theater 1409',[16,40,21,36.5])
  across(one,21,16,40,[[18,2],[37.7,2]],ink,top)
  along(one,16,21,36.5,[[23,2.1],[34.83,2.1]],ink,5)
  along(two,16,34,36.5,[],ink)
  along(one,40,21,36.5,[],ink,top)
  across(one,36.5,16,20,[],ink,top)
  const mid=28.75
  put(39.63,4.29,mid,.21,6.05,13.55,ink)
  put(39.51,4.29,mid,.055,5.4864,12.8016,white)
  for(let i=0;i<112;i++){
    const z=mid+(i-55.5)*.12
    put(39.21+.081*Math.sin(i*1.49),4.26,z,.155,5.89,.128,
      ['#af0e27','#d51a32','#b5102b','#860c21'][i%4])
  }
  prop(one,39.15,mid,1.41,13.66,1.2,ink)
  for(let i=0;i<14;i++){
    const x=18+i*1.395
    for(const side of [-1,1])row(one,x,mid+side*3.59,10,.57,i===0)
    for(const z of [21.2,36.3]){
      if(z<25&&(i===0||i===13))continue
      put(x,4.79,z,1.35,9.4,.14,i%2?'#39282e':'#423036')
      put(x,.25,z+(z<25?.092:-.092),.27,.092,.05,LANTERN)
    }
  }
  // Keep wall panels off the two north exits.
  for(const z of [23,34.5])for(const x of [19,24,29,34])put(x,9.62,z,.43,.16,.43,LANTERN)
  // Projection room at the upper edge of the auditorium.
  plate(two,[13,20,23,34],[])
  room(two,'Projection booth',[13,20,23,34])
  plate(two,[13,16,21,23],[])
  room(two,'Projection passage',[13,16,21,23],'hall')
  along(two,13,21,34);along(two,16,21,23)
  across(two,23,13,20,[[14.5,2]])
  across(two,34,13,20)
  along(two,20,23,34,[[mid,3.62,'pane']],ink)
  prop(two,18.66,mid,1.6,1.44,1.45,steel)
  put(19.52,6.32,mid,.41,.46,.46,ink)
  lamp(two,15,28)
  // South stages and supporting rooms
  for(const x of [54,66])along(one,x,21,36.5,[],clay,top)
  across(one,21,40,77.5,[[46,3.2],[60,3.2],[71,2.5]],white,top)
  for(const [l,r,label] of [[40,54,'Sound Stage 1'],[54,66,'Sound Stage 2'],[66,77.5,'Scenery workshop']]){
    room(one,label,[l,r,21,36.5])
    for(let j=0;j<5;j++){
      const z=23+j*2.8
      put((l+r)/2,8.3,z,r-l-.34,.17,.17,ink)
      for(const x of [l+1.4,r-1.4])put(x,7.85,z,.53,.79,.63,steel)
    }
    desk(one,r-2.8,33.5,3.2)
    rack(one,l+2.5,35.5,3.5)
    put((l+r)/2,3.9,35.95,r-l-.7,7.66,.075,'#a2aa99')
  }
  // Ground service rooms west of the turn.
  room(one,'Restrooms',[0,7,21,36.5])
  along(one,7,21,36.5,[[25,2],[33,2]])
  across(one,21,0,7);across(one,29,0,7)
  for(const z of [23,26,31,34]){
    prop(one,1,z,1.13,.8,.59,white)
    block(one,1.61,z+1.12,3,.135,2.16,cement)
    prop(one,5,z-1,.97,.67,.88,white)
  }
  // Finalize after the flights have added their two landing tuples.
  for(const p of plans)p.doorIds=p.doors.map(([x,z])=>
    p.features.find(f=>f.x===x&&f.z===z)?.id??null)

  let ground,origin,floor,lift,car,last=0
  const relative=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const live=solids.concat(tracks.map(t=>t.rect))
  const open=solids.concat(tracks.map(t=>{
    const q=t.rect.slice();q[t.vertical?2:0]=t.m+2.55*t.side;return q
  }))
  function slide(){
    const v=G.player?.pos,now=performance.now(),dt=Math.min(.08,(now-last)*.001)
    last=now
    if(!origin||!v)return
    const x=v.x-origin.x-cx,z=v.z-origin.z-cz
    for(const t of tracks){
      const along=t.vertical?z:x,normal=t.vertical?x:z
      const near=Math.abs(relative())<2.8&&Math.abs(along-t.m)<3.65&&Math.abs(normal-t.k)<3.7
      t.f=Math.max(0,Math.min(1,(t.f||0)+(near?1:-1)*dt*3.2))
      const axis=t.vertical?'z':'x',a=t.m+t.side*(.85+1.7*t.f)
      t.rect[t.vertical?2:0]=a
      if(t.group)t.group.position[axis]=a
      if(t.hit)t.hit[axis]=origin[axis]+(t.vertical?cz:cx)+a
    }
  }
  function surface(x,z,h){
    const riding=lift?.surface(x,z,null,h)
    if(riding!=null)return riding
    let y,delta=Infinity
    for(const d of decks){
      if(x<d.l||x>d.r||z<d.a||z>d.b)continue
      const a=d.sample?d.sample(z):d.y
      if(Math.abs(h-a)<delta){y=a;delta=Math.abs(h-a)}
    }
    return y
  }
  // Keep the last metre flush at all three west thresholds.
  function approachY(r,x,z){
    const f=Math.max(0,Math.min(1,(3-x)/8.4))
    return floor+(ground(cx-5.4,cz+z)-floor)*f
  }
  function mount({T,parent,box,solid,store},ox,oz,y){
    const root=new T.Group()
    root.position.set(cx,floor,cz);parent.add(root)
    const paint=(x,h,z,w,t,d,c)=>box(cx+x,floor+h,cz+z,w,t,d,0,c)
    const contact=(x,z,w,d,a,b)=>store.add(solid(ox+x,oz+z,w/2,d/2,0,y+a,y+b,'smooth',{noGrip:true}))
    const api=installLifts({fittedJambs:true,G,T,root,base:y,box:paint,zone(){},plans,
      wall(x,h,z,w,t,d,c){paint(x,h+t/2,z,w,t,d,c);contact(x,z,w,d,h,h+t)},
      liftBanks:[{id:id+'-car',xs:[liftX],z:gate,dir:1,levels:['1','B','2','R']}]})
    api.bind((x,z,d)=>contact(x,z,1.56,d,basement.y-.2,top+3.65))
    lift=api
    car=contact(liftX,gate-1.275,2.78,2.55,-.17,0)
    parent.addEventListener('removed',function retire(){
      parent.removeEventListener('removed',retire)
      if(lift===api){lift=null;car=null}
      api.dispose()
    })
  }
  return {id,door:doors[0],plans,entryId:doors[0].id,approach:doors[0].approach,pitch:-.08,paved,
    components:[{id:'envelope',glass:false,lightSource:false},...glass.map((_,n)=>({id:'pane-'+n,glass:true,lightSource:false})),
      ...tracks.map((_,n)=>({id:'leaf-'+n,glass:true,lightSource:false})),...components],
    streetEdges:new Set(),wall(){},splitContact:()=>true,
    roof(b){
      const base=floor??b.base
      return {clipped:true,ownsDeck:true,contactBounds:{underside:base+top-.24,top:base+top},
        height(X,Z){
          const x=X-cx,z=Z-cz
          let h=top
          if(stairs.some(s=>contains(s,x,z))||contains(shaft,x,z))h-=5
          return base+h
        }}
    },
    tickEntry(X,Z){
      slide()
      if(!lift||!origin)return
      lift.tick(X-cx,Z-cz,relative(),true)
      const h=lift.surface(liftX,gate-1.27)
      if(h!=null){car.top=origin.y+floor+h;car.lo=car.top-.17}
    },
    walkAt(X,Z){
      if(floor==null)return
      const x=X-cx,z=Z-cz,r=approach(x,z)
      if(!r&&!inside(x,z))return
      slide()
      if(r&&!inside(x,z))return approachY(r,x,z)
      const y=surface(x,z,relative())
      if(y!=null)return floor+y
    },
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz,h=relative()
      if(x< -6||x>78||z< -1||z>65)return false
      slide()
      return live.some(([a,y,b,w,t,d])=>h<y+t&&h+1.8>y&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    mapAt(X,Z,height){
      const x=X-cx,z=Z-cz
      if(floor==null||!inside(x,z))return
      const h=height+ground(doors[0].x,doors[0].z)-floor,y=surface(x,z,h)
      if(y==null||h<y-.55||h>y+2.6)return
      const p=lift?.ridingFrom(x,z)??plans.reduce((a,b)=>Math.abs(y-b.y)<Math.abs(y-a.y)?b:a)
      const r=p.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
      return {name,plans,id:p.id,x,z,room:r?.name||'Elevator lobby',planAngle:0,obstacles:live,
        liftStops:lift?.stops,outline:true,reviewObstacles:()=>tracks.every(t=>t.hit&&t.group)?open:live}
    },
    interior(b,kit){
      const {ground:g,store,offset,solid}=kit
      ground=g;origin=offset
      floor=Math.max(...doors.map(d=>g(d.x,d.z)))+.12
      if(!store)return
      const ox=offset.x+cx,oz=offset.z+cz,y=offset.y+floor
      mount(kit,ox,oz,y)
      for(const [x,h,z,w,t,d] of solids)store.add(solid(ox+x,oz+z,w/2,d/2,0,y+h,y+h+t,'smooth',{noGrip:true}))
      for(const d of decks)store.add(solid(ox+(d.l+d.r)/2,oz+(d.a+d.b)/2,(d.r-d.l)/2,(d.b-d.a)/2,0,
        y+(d.lo??d.y-.24),y+d.y,'roof',d.sample?{sampleTop:(X,Z)=>y+d.sample(Z-oz)}:{}))
      for(const t of tracks)t.hit=store.add(solid(ox+t.rect[0],oz+t.rect[2],t.rect[3]/2,t.rect[5]/2,0,
        y,y+2.94,'smooth',{noGrip:true,sweepRadius:2}))
      for(const r of approaches){
        const [l,right,a,b]=r
        store.add(solid(ox+(l+right)/2,oz+(a+b)/2,(right-l)/2,(b-a)/2,0,-Infinity,y,'roof',
          {sampleTop:(X,Z)=>offset.y+approachY(r,X-ox,Z-oz)}))
      }

    },
    drawElevation(b,{i,box,T,parent}){
      if(i!==0)return true
      const y=floor??b.base
      for(const door of doors){
        const existing=b.doors.find(d=>d.id===door.id)
        if(existing)Object.assign(existing,door,{y})
        else b.doors.push({...door,y})
      }
      for(const [x,h,z,w,t,d,c] of boxes)box(cx+x,y+h,cz+z,w,t,d,0,c)
      if(ground){
        const bands=[...above,...approaches].map(([l,r,a,b])=>[l,r,-b,-a])
        for(let n=0;n<bands.length;n+=2)bindVisitSlab(ground,parent,[cx,cz,1,0],bands.slice(n,n+2))
        for(const r of approaches){
          const [l,right,a,b]=r,w=(right-l)/14,d=(b-a)/14
          for(let j=0;j<14;j++)for(let i=0;i<14;i++){
            const x=l+(i+.5)*w,z=a+(j+.5)*d,h=approachY(r,x,z)
            box(cx+x,h-.22,cz+z,w,.44,d,0,i%7===0||j%7===0?clay:cement)
          }
        }
      }
      const root=new T.Group();root.position.set(cx,y,cz);parent.add(root)
      const panel=new T.BoxGeometry()
      const glazing=new T.MeshStandardMaterial({color:0x819ea8,transparent:true,opacity:.39,roughness:.24,depthWrite:false})
      const frame=new T.MeshStandardMaterial({color:0x515a60})
      function mesh(group,x,h,z,w,t,d,mat){
        const m=new T.Mesh(panel,mat)
        m.position.set(x,h,z);m.scale.set(w,t,d);group.add(m)
        m.userData.glass=mat===glazing;m.userData.lightSource=false
        return m
      }
      if(origin)for(const [a,base,b,yaw,width] of seats){
        const area={get inside(){
          const pos=G.player?.pos
          if(!pos||Math.abs(pos.y-origin.y-y-base)>.23)return false
          const front=pos.x-origin.x-cx-a,side=pos.z-origin.z-cz-b
          return Math.abs(side)<width*.56&&(G.player?.seat?.bench?Math.abs(front)<.28:front>.48&&front<1.04)
        }}
        addBench(parent,new T.Matrix4().makeRotationY(yaw)
          .scale(new T.Vector3(width/2.78,.477/.52,1)).setPosition(cx+a,y+base,cz+b),origin,area)
      }
      panel.addEventListener('dispose',()=>{glazing.dispose();frame.dispose()})
      // Entrance lettering sits above the center pair and is only
      // visible on the building. Compact markers remain graphical.
      const canvas=document.createElement('canvas')
      canvas.width=768;canvas.height=96
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#182330';ctx.fillRect(0,0,768,96)
      ctx.font='600 64px sans-serif';ctx.fillStyle='#f8f8ec'
      ctx.textAlign='center';ctx.fillText('Melnitz Hall',384,71)
      const label=new T.CanvasTexture(canvas)
      label.colorSpace=T.SRGBColorSpace
      const sign=new T.Mesh(new T.PlaneGeometry(3.65,.46),new T.MeshStandardMaterial({map:label}))
      sign.rotation.y=-Math.PI/2;sign.position.set(3.879,3.23,50);root.add(sign)
      panel.addEventListener('dispose',()=>{label.dispose();sign.geometry.dispose();sign.material.dispose()})
      const lights=[]
      for(const [x,h,z,power,range] of [[10,5.6,50,135,16],[12,3.92,28,64,11],
        [23,7.4,29,64,15],[36,6.9,29,96,13],[44,4.35,18,76,11],[44,9.35,18,76,11],
        [59,9.28,9,48,10],[44,-.62,18,45,9]]){
        const light=new T.PointLight(0xffeace,power,range,2)
        light.position.set(x,h,z);light.userData.lightSource=true
        root.add(light);lights.push(light)
      }
      panel.addEventListener('dispose',()=>{for(const light of lights)light.dispose?.()})
      for(const dims of glass)mesh(root,...dims,glazing)
      for(const t of tracks){
        const group=t.group=new T.Group()
        root.add(group);group.position.set(t.rect[0],0,t.rect[2])
        if(t.vertical)group.rotation.y=-Math.PI/2
        mesh(group,0,1.47,0,1.64,2.84,.05,glazing).onBeforeRender=slide
        for(const s of [-1,1])mesh(group,s*.815,1.47,0,.07,2.94,.09,frame)
        for(const h of [.06,1.05,2.88])mesh(group,0,h,0,1.63,.11,.09,frame)
      }
      return true
    }}
}

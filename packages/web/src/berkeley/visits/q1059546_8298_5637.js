// map-ref: q1059546 · 123 rue Saint-Jacques. © OpenStreetMap contributors.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
import {installLifts,liftMounts} from '../libraryLifts.js'

const id='q1059546',name='Lycée Louis-le-Grand',source='https://louislegrand.fr/jpo/'
const yaw=-Math.atan(1/3),c=Math.cos(yaw),s=Math.sin(yaw),rise=3.84
const {abs,PI,hypot}=Math
export function apply(data,frame,key,i,j){
  if(i!==8298||j!==5637)return
  const [a,b]=frame.position(48.8480743,2.3441925)
  const world=(x,z)=>[a+c*x+s*z,b-s*x+c*z]
  const local=(X,Z)=>[c*(X-a)-s*(Z-b),s*(X-a)+c*(Z-b)]
  const found=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==6||!(abs(h.height-19)<.9))continue
    const rings=h.rim.map(r=>r.map(p=>local(...p)))
    const near=(r,x,z)=>r.some(([u,v])=>hypot(x-u,z-v)<2.4)
    if([[1,-64],[121,-63],[121,9],[87,79],[-2,81],[0,-20]].every(q=>near(rings[0],...q))&&
       [[15,-51],[12,34],[45,-10],[57,-9],[95,-9]].every(q=>rings.slice(1).some(r=>near(r,...q))))found.add(h)
  }
  if(found.size!==1)return
  const [h]=found
  if(preserved(h)||h.model||h.part||h.profile||h.authored||h.edited||h.reviewedShell||
     h.campusArt||h.steps||h.lift||h.tiered||h.residence||h.colonnade||h.outlets?.length)return
  const art=school(world,local,h.rim[0])
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,levels:5,height:19.2,shape:'flat',pitched:false,unknown:false})
}

function school(world,local,ring){
  const [a,b]=world(0,0),door={id:id+'-jacques',primary:true,x:a,z:b,normal:yaw-PI/2,length:3}
  const stone='#e3d7bf',trim='#fbefd7',oak='#86543c',iron='#36414a',slate='#465369',green='#265846'
  const shapes=[],hits=[],seats=[],flights=[],doors=[],glass=[],roofs=[]
  const shaft=[3,6,-25,-22.45],liftId=id+'-asc'
  const inside=([l,r,t,b],x,z)=>x>=l&&x<=r&&z>=t&&z<=b
  const north=[[2,15,-63,-20],[0,15,-20,-9],[15,91,-63,-51],[91,121,-63,-9],[15,91,-20,-9]]
  const south=[[0,13,-9,80],[45,57,-9,23],[13,81,23,33],[81,88,23,79],
    [13,49,68,80],[49,81,62,79],[84,94,-9,9],[113,121,-9,9],[94,113,2,9],[84,91,9,23]]
  const yards=[[-1,[15,91,-51,-20],'Cour Molière'],[0,[13,45,-9,23],"Cour d’honneur"],
    [0,[13,49,33,68],'Cour Victor Hugo'],[0,[49,81,33,62],'Cour Victor Hugo'],
    [0,[57,84,-9,23],'Cour des sports'],[0,[94,113,-9,2],'Courette']]
  const plans=[-1,0,1,2,3,4].map(n=>({
    id:'LLG'+(n+1),building:id,y:n*rise,n,floorLabel:n<0?'M RDC':n===0?'VH RDC · M 1':String(n),
    revision:1,source,estimated:true,trainingEligible:false,mapOrigin:'generated-collision',
    plates:[...n<4?north:[[2,15,-27,-20],[0,15,-20,-9]],...n>=0?south:[]],rooms:[],features:[],doors:[],doorIds:[],windows:[],glazingLines:[],
    furniture:[],footprints:[],obstacles:[],stairs:[],lifts:[]
  }))
  // North and south plates meet along the rue Saint-Jacques gallery.
  const piece=(x,y,z,w,h,d,color,kind='',angle=0)=>{
    const q={x,y,z,w,h,d,color,kind,angle}
    if(color)shapes.push(q)
    if(kind)hits.push(q)
    return q
  }
  function block(p,x,z,w,d,h,color,kind='partition',up=0){
    piece(x,p.y+up,z,w,h,d,color,'wall')
    p.obstacles.push([x,up,z,w,h,d])
    p.footprints.push({kind,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
    if(kind==='furniture')p.furniture.push([x,z,w,d])
  }
  function room(p,label,[l,r,t,b],kind='hall'){
    const key=p.id+'-'+p.rooms.length
    p.rooms.push({id:key,name:label,x:l,z:t,w:r-l,d:b-t,kind,source,estimated:true,trainingEligible:false})
    return key
  }
  function opening(p,key,x,z,width,alongZ){
    p.doorIds.push(key)
    p.doors.push(alongZ?[x,z,0,width]:[x,z,width,0])
  }
  function chair(p,x,z,angle=0,w=.57){
    const side=abs(Math.sin(angle))>.5
    seats.push({x,z,y:p.y,angle,w})
    block(p,x,z,side?.5:w,side?w:.5,.48,null,'furniture')
    for(const u of [-1,1]){
      const t=u*(w/2-.071)
      piece(x+t*Math.cos(angle),p.y,z-t*Math.sin(angle),.065,.48,.42,iron,'',angle)
    }
    piece(x,p.y+.48,z,w,.055,.5,'#c7945d','',angle)
    piece(x-.21*Math.sin(angle),p.y+.71,z-.21*Math.cos(angle),w,.21,.065,oak,'',angle)
  }
  function suite(p,label,l,r,t,b,face,type='study'){
    const key=room(p,label,[l,r,t,b],'room'),X=(l+r)/2,Z=(t+b)/2
    const wall=(x,z,w,d)=>block(p,x,z,w,d,rise-.18,'#e9dec9')
    for(const [f,x,z,len,v] of [['N',X,t,r-l,false],['S',X,b,r-l,false],['W',l,Z,b-t,true],['E',r,Z,b-t,true]]){
      if(f!==face&&((f==='W'&&(l===.3||l===45.3))||(f==='E'&&(r===120.7||r===87.8))||
        (f==='N'&&(t===-62.7||t===-19.7))||(f==='S'&&[32.7,79.7,78.7].includes(b))))continue
      if(f!==face){wall(x,z,v?.13:len,v?len:.13);continue}
      opening(p,key+'-porte',x,z,1.8,v)
      for(const sign of [-1,1]){
        const u=sign*(len+1.8)/4,j=(len-1.8)/2
        wall(x+(v?0:u),z+(v?u:0),v?.13:j,v?j:.13)
        piece(x+(v?0:sign*.93),p.y,z+(v?sign*.93:0),v?.22:.08,2.48,v?.08:.22,oak)
      }
      piece(x,p.y+2.42,z,v?.19:1.85,rise-2.6,v?1.85:.19,oak,'wall')
    }
    const prop=(x,z,w,d,h,color)=>block(p,x,z,w,d,h,color,'furniture')
    piece(X,p.y+.006,Z,r-l-.14,.016,b-t-.14,type==='wc'?'#b4cdc7':'#cdac87')
    for(const z of [t+1.6,b-1.6])piece(X,p.y+rise-.27,z,2,.07,.22,'#fff1bf')
    if(type==='service'){
      for(const x of (face==='W'?[r-1.2]:[l+1.2,r-1.2]))for(let z=t+1.6;z<b-1;z+=1.7){
        prop(x,z,1.45,1.36,1.05,'#9aa6a6')
        piece(x,p.y+1.05,z,1.32,.1,1.3,iron)
        piece(x,p.y+.5,z+.695,.74,.62,.05,'#516473')
      }
      return
    }
    if(type==='office'||type==='clinic'){
      prop(X,Z,2.65,1,.76,oak);chair(p,X,Z-1.14)
      piece(X,p.y+.77,Z,.84,.54,.09,iron)
      prop(l+.5,t+1.8,.61,2.72,2.25,oak)
      if(type==='clinic')for(const x of [l+2,r-2]){
        prop(x,b-.95,2.35,1.15,.59,'#a1c6c6')
        piece(x-.77,p.y+.59,b-.95,.56,.1,.82,trim)
      }
      return
    }
    if(type==='wc'){
      for(const x of [l+1.05,l+2.85]){
        prop(x,t+.72,.56,.79,.46,'#fffaf2');prop(x,t+.25,.6,.27,.93,trim)
        prop(x+.88,t+1.22,.08,2.4,2.12,'#668d89')
      }
      prop(r-.45,b-1.3,.74,1.95,.82,trim)
      piece(r-.1,p.y+1.02,b-1.3,.05,1.06,1.94,'#94b3bb')
      return
    }
    if(type==='dorm'){
      for(const x of [l+.86,r-.86]){
        prop(x,t+1.56,1.18,2.26,.45,'#6686a2')
        piece(x,p.y+.46,t+.72,.94,.13,.43,trim)
      }
      prop(l+1.5,b-.55,2.5,.76,.76,oak);chair(p,l+1.5,b-1.65)
      return
    }
    if(type==='library'){
      for(const x of [l+.49,r-.49]){
        prop(x,Z,.65,b-t-.9,2.85,oak)
        for(let m=0;m<6;m++)for(let j=0;j<30;j++)
          piece(x+(x<X?.34:-.34),p.y+.15+m*.44,t+.6+j*(b-t-1.2)/30,.05,.31+.025*(j%4),.16,[green,iron,'#9b4832',oak][(m+j*3)%4])
      }
      prop(X,Z,1.5,b-t-3,.8,oak)
      for(let z=t+2;z<b-1.6;z+=1.65){
        for(const d of [-1,1])chair(p,X+d*1.48,z,-d*PI/2)
        piece(X,p.y+.8,z,.045,.48,.045,'#c09646')
        piece(X,p.y+1.26,z,.42,.18,.28,'#197349')
      }
      return
    }
    const lab=type==='lab',food=type==='food',lecture=type==='amphi'
    if(!food){
      const width=Math.min(4,r-l-1),z=face==='N'?b-.1:t+.1
      piece(X,p.y+.87,z,width,1.55,.06,green)
      piece(X,p.y+.83,z,width+.15,.064,.18,oak)
      if(label==='Salle de classe VH 02'){
        for(let j=-12;j<=12;j++)piece(X+j*.115,p.y+1.42+.006*j*j,z+.035,.109,.027,.016,trim)
        piece(X,p.y+1.34,z+.035,3.6,.018,.016,trim)
        piece(X,p.y+1.08,z+.035,.018,1.21,.016,trim)
        prop(r-1.4,t+.7,2,.72,.94,oak)
      }
    }
    if(lecture)prop(X,t+.88,r-l-1,1.48,.19,oak)
    for(let z=t+2;z<b-1.7;z+=2.85)for(let x=l+1.62;x<r-1.15;x+=3.26){
      if((face==='S'||face==='N')&&abs(x-X)<1.35&&r-l>6)continue
      if((face==='E'||face==='W')&&abs(z-Z)<1.4)continue
      if(!lecture)prop(x,z,1.46,.68,.76,lab?'#688284':oak)
      chair(p,x,z+.86,PI,lecture?1.95:.64)
      if(food)chair(p,x,z-.8)
      if(lab)for(let k=0;k<4;k++)piece(x+k*.12,p.y+.76,z,.066,.26,.066,['#4cb0a3','#79bece'][k%2])
    }
  }
  for(const p of plans){
    const n=p.n
    if(n<4){
      suite(p,['CDI','Bibliothèque générale','Salle de lecture','Archives','Étude'][n+1],2.25,12,-62.7,-46,'S',n<1?'library':'study')
      suite(p,'Sanitaires Molière',1,7,-19.6,-12,'E','wc')
      for(let j=0;j<5;j++){
        const x=17+j*14
        suite(p,n<0?['Laverie','Intendance','Réserve','Cuisine','Réfectoire'][j]:
          n>=3?'Internat A'+(n+1)+' · '+(j+1):'Salle M'+(n+1)+'0'+(j+1),
          x,x+12,-62.7,-54,'S',n<0?['service','office','service','service','food'][j]:n>=3?'dorm':'study')
      }
      for(let j=0;j<4;j++){
        const z=-60+j*12
        suite(p,n<0?'Cantine · '+(j+1):'Chimie · '+(j+1),96,118,z,z+10,'W',n<0?'food':'lab')
      }
      for(let j=0;j<4;j++){
        const x=18+j*18
        suite(p,n<0?['Documentation','Lecture','TP d’optique','TP d’électricité'][j]:'Physique M'+(n+1)+'0'+(j+1),
          x,x+15,-19.7,-12,'S',j>1?'lab':'study')
      }
    }
    if(n===4)suite(p,'Bureau de l’internat',1,8,-19.6,-12,'E','office')
    if(n>=0){
      room(p,n?'Galerie Saint-Jacques':'Hall',[0,13,-7,7])
      suite(p,'Sanitaires Victor Hugo',1,8,23,31,'E','wc')
      suite(p,n?'Salle VH'+n+'01':'Parloir',.3,9,35,45,'E')
      suite(p,n===0?'Salle de classe VH 02':'Salle VH'+n+'02',.3,9,47,60,'E')
      suite(p,n===0?'Foyer des élèves':'Étude',.3,9,62,76,'E','food')
      suite(p,n===0?'Chapelle':'Salle de musique',45.3,54,-6,10,'S','amphi')
      suite(p,n===0?'Vie scolaire':'Préparation',45.3,54,13,21,'N')
      for(let j=0;j<4;j++){
        const x=15+j*16
        suite(p,n?['Mathématiques','Histoire','Langues','Sciences'][j]:['Secrétariat','Direction','Infirmerie','Salle des professeurs'][j],
          x,x+13,25.8,32.7,'N',n?(j===3?'lab':'study'):(j===2?'clinic':'office'))
      }
      suite(p,n>=3?'Internat O'+n:'Salle de lettres',16,33,70.8,79.7,'N',n>=3?'dorm':'study')
      suite(p,'Sanitaires',36,46,70.8,79.7,'N','wc')
      suite(p,n===0?'Amphithéâtre':'Salle VH'+n+'10',52,78,65,78.7,'N',n===0?'amphi':'study')
      suite(p,'Atelier',84,87.8,37,51,'W')
      suite(p,'Local technique',87,93,-6,6,'W','service')
      suite(p,'Réserve',115.8,120.7,-6,5,'W','service')
    }
    for(const [k,q,label] of yards)if(n===k)room(p,label,q)
    for(const q of p.plates)room(p,'Galerie',q)
    {
      const front=shaft[3]
      p.features.push({kind:'lift',connectionId:liftId,id:liftId,x:4.5,z:front,name:'Ascenseur',liftDir:1,shaftClear:true,to:plans.filter(q=>q!==p).map(q=>q.id)})
      opening(p,liftId+'-'+p.id,4.5,front,1.56,false)
      for(const [x,z,w,d] of [[3,-23.725,.12,2.55],[6,-23.725,.12,2.55],[4.5,-25,3,.12],[3.36,front,.72,.12],[5.64,front,.72,.12]]){
        p.obstacles.push([x,0,z,w,rise,d])
        p.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
      }
    }
  }
  // Stair 11 on the Molière side, and the rue Saint-Jacques stair at the hall.
  for(const p of plans.slice(0,-1)){
    const x=p.n<0?8:5,z=p.n<0?-40:9,next=plans[p.n+2],link=id+'-escalier-'+p.id
    flights.push({p,x,z})
    for(const q of [p,next]){
      q.features.push({id:link,connectionId:link,name:'Escalier',kind:'stairs',x,z:q===p?z-.7:z+9.7,to:[q===p?next.id:p.id]})
      if(q===p||p.n===-1||p.n===3)for(const u of [x-1.26,x+1.26])block(q,u,z+4.5,.1,9,1.05,iron)
      if(q===next&&(p.n===-1||p.n===3))block(q,x,z,2.43,.12,1.05,iron)
    }
    for(let k=1;k<=24;k++){
      const t=z+(k-.5)*.375,y=p.y+rise*k/24
      piece(x,y-.19,t,2.4,.19,.375,k%2?stone:trim,'step')
      for(const u of [x-1.17,x+1.17]){
        piece(u,y,t,.05,.97,.05,iron)
        piece(u,y+.94,t,.08,.08,.385,oak)
      }
    }
  }
  function plate(p,rect,color){
    let pieces=[rect]
    const cuts=flights.filter(f=>f.p.n+1===p.n).map(({x,z})=>[x-1.2,x+1.2,z,z+9])
    cuts.push(shaft)
    for(const [a,b,c,d] of cuts)pieces=pieces.flatMap(([l,r,t,u])=>
      a>=l&&b<=r&&c>=t&&d<=u?[[l,a,t,u],[b,r,t,u],[a,b,t,c],[a,b,d,u]]:[[l,r,t,u]])
    for(const [l,r,t,u] of pieces)if(r>l&&u>t)
      piece((l+r)/2,p.y-.18,(t+u)/2,r-l,.18,u-t,color,'floor')
  }
  // Exterior runs are the exposed portions of the union of the teaching wings.
  function outside(p,x,z){return !p.plates.some(q=>inside(q,x,z))}
  function facade(p,v,line,lo,hi,sign){
    const at=(u,off=0)=>v?[line+sign*off,u]:[u,line+sign*off]
    function bar(u,y,len,h,th,color,off=0){
      const [x,z]=at(u,off)
      piece(x,p.y+y,z,v?th:len,h,v?len:th,color)
    }
    const spans=[]
    const street=v&&sign<0&&line<=2
    if((p.n===0&&(street||(!v&&line>=78)||v&&line>=88))||
       (p.n===-1&&(street||(!v&&line===-63)||v&&line===121))){
      bar((lo+hi)/2,-5,hi-lo,5,.31,'#b1a187')
    }
    if(v&&line===0&&p.n===0)spans.push([0,3,door.id])
    if(v&&line===13&&p.n===0)spans.push([0,3,id+'-honneur'],[46,2.4,id+'-hugo'])
    if(v&&line===15&&p.n===-1)spans.push([-29,2.4,id+'-moliere'])
    if(v&&line===57&&p.n===0)spans.push([11.5,2.2,id+'-sport'])
    if(v&&line===113&&p.n===0)spans.push([.1,2.1,id+'-courette'])
    function windows(l,r){
      if(r-l<.001)return
      const m=(l+r)/2,[x,z]=at(m)
      block(p,x,z,v?.24:r-l,v?r-l:.24,rise-.18,null)
      const count=Math.max(1,Math.round((r-l)/3.38)),pitch=(r-l)/count
      if(pitch<2){bar(m,0,r-l,rise-.18,.28,stone);return}
      const width=Math.min(1.86,pitch-.62),sill=.81
      bar(m,0,r-l,sill,.29,stone);bar(m,3,r-l,rise-3,.29,stone)
      bar(m,3.53,r-l,.14,.44,trim)
      for(let k=0;k<count;k++){
        const u=l+(k+.5)*pitch,[x,z]=at(u)
        const gap=(pitch-width)/2
        for(const side of [-1,1])bar(u+side*(width+gap)/2,sill,gap,3-sill,.29,k%3?stone:'#d8cbb2')
        bar(u,sill,width,3-sill,.081,iron);bar(u,2.22,width,.065,.09,iron)
        bar(u,.72,width+.28,.1,.49,trim)
        glass.push([x,p.y+1.905,z,v?.025:width,2.19,v?width:.025])
        p.glazingLines.push(v?[x,z-width/2,x,z+width/2]:[x-width/2,z,x+width/2,z])
      }
    }
    let start=lo
    for(const [u,w,key] of spans){
      if(u-w/2<lo||u+w/2>hi)continue
      if(key===door.id){
        windows(start,-8.75);start=8.75
        for(const t of [-5.125,5.125])block(p,0,t,.25,7.25,rise-.18,null)
        for(const t of [-7,-3.5,3.5,7]){
          bar(t,0,3.5,.58,.37,stone)
          bar(t,2.98,3.5,.86,.37,stone)
          glass.push([0,1.78,t,.03,2.4,2.72])
          p.glazingLines.push([0,t-1.36,0,t+1.36])
          for(let m=-4;m<=4;m++)for(let n=0;n<8;n++)for(const d of [-1,1])
            piece(-.144,.708+n*.287,t+m*.288,.027,.019,.407,iron).tilt=d*PI/4
          for(let j=-5;j<=5;j++)bar(t+j*.25,.58,.032,2.4,.085,iron,.09)
          for(let j=1;j<9;j++)bar(t,.59+j*.26,2.76,.033,.087,iron,.1)
        }
        for(let j=-2;j<=3;j++){
          bar(j*3.5-1.75,0,.68,3.52,.54,stone)
          bar(j*3.5-1.75,2.22,.87,.18,.69,trim)
        }
      }else{windows(start,u-w/2);start=u+w/2}
      const [x,z]=at(u)
      opening(p,key,x,z,w,v)
      p.features.push({id:key,name:key===door.id?name:'Passage',kind:'exit',x,z,outdoors:true,publicEntry:key===door.id,to:[]})
      bar(u,2.93,w,rise-2.93,.36,stone)
      piece(x,p.y+2.93,z,.36,rise-2.93,w,null,'wall')
      for(const side of [-1,1]){
        bar(u+side*(w/2+.15),0,.29,3.29,.64,trim)
        bar(u+side*(w/2+.15),3.04,.49,.19,.78,trim)
      }
      if(key===door.id||key===id+'-honneur')doors.push({x:x-.27,z,w,key,slide:0,leaves:[]})
      else for(const side of [-1,1])block(p,x-sign*.53,z+side*(w/2+.06),1.06,.09,2.69,oak)
    }
    windows(start,hi)
    if(p.n===(line===-63||hi<=-9||(!v&&line<=-9&&sign>0)?3:4)){
      const m=(lo+hi)/2
      bar(m,rise,hi-lo,.2,.64,trim)
    }
  }
  for(const p of plans){
    for(const [l,r,t,u] of p.plates){
      plate(p,[l,r,t,u],p.n%2?'#dac7ad':'#e4d8c4')
      for(const [v,line,a,b,sign] of [[true,l,t,u,-1],[true,r,t,u,1],[false,t,l,r,-1],[false,u,l,r,1]]){
        const open=k=>v?outside(p,line+.1*sign,k+.5):outside(p,k+.5,line+.1*sign)
        for(let k=a;k<b;){
          if(!open(k)){k++;continue}
          let j=k+1
          while(j<b&&open(j))j++
          facade(p,v,line,k,j,sign);k=j
        }
      }
    }
    for(const [n,q] of yards)if(n===p.n)plate(p,q,'#cabda6')
  }
  // Four slopes on each slate pavilion. The shorter galleries have zinc ridges.
  for(const rect of [[2,15,-63,-27],...north.slice(2),[2,15,-27,-20],north[1],...south]){
    const [l,r,t,u]=rect,y=((north.includes(rect)&&rect!==north[1])||rect[2]===-63?4:5)*rise
    const h=Math.min(4.2,(r-l)*.32,(u-t)*.32)
    roofs.push({rect,y,h})
    piece((l+r)/2,y-.18,(t+u)/2,r-l,.18,u-t,stone,'floor')
    if(l===0||l===2){
      for(let z=t+2;z<u-1;z+=3.4){
        piece(l+1.1,y,z,1.57,1.62,1.22,slate)
        piece(l+.29,y+.14,z,.08,1.36,.9,'#899ca5')
        piece(l+.22,y+.14,z,.08,1.36,.065,trim)
        piece(l+1.1,y+1.61,z,1.88,.13,1.48,iron)
      }
    }
  }
  // Portal archivolts, voussoirs, consoles and raised stone courses.
  function arch(x,z,y,w,depth,color){
    for(let k=0;k<15;k++){
      const t=PI*(k+.5)/15,r=w/2
      for(let j=0;j<2;j++){
        const v=t+(j-.5)*PI/30
        piece(x,y+r*Math.sin(v),z+r*Math.cos(v),depth,.18,.18,j?color:stone)
      }
    }
  }
  for(const x of [-.22,12.8]){
    for(const z of x<0?[-7,-3.5,0,3.5,7]:[-3.5,0,3.5]){
      arch(x-.18,z,2.27,2.81,.29,trim)
      piece(x-.18,3.47,z,.4,.38,.27,trim)
      for(const side of [-1,1])piece(x,0,z+side*1.58,.54,2.55,.28,stone)
    }
    piece(x,3.77,0,.97,.19,x<0?18:11,trim)
    for(const z of x<0?[-8.75,8.75]:[-5.25,5.25])for(let j=0;j<9;j++)piece(x,.46*j,z,.81,.445,.62,stone)
  }
  const groundPlan=plans[1]
  block(groundPlan,8.8,-4.1,3.35,.8,1.02,oak,'furniture')
  piece(8.8,1.02,-4.1,3.49,.09,.98,trim)
  piece(9.6,1.11,-4.1,.66,.45,.075,iron)
  chair(groundPlan,8.8,-5.17)
  for(let j=0;j<4;j++){
    piece(3+j*.76,1.3,6,.72,1.32,.08,iron)
    piece(3+j*.76,1.36,5.95,.58,1.17,.04,j%2?stone:'#b99a67')
  }
  block(groundPlan,4.14,6,3.05,.12,1.3,oak,'furniture')
  for(const z of [-3,-2.1,2.1,3]){
    piece(-2.6,-.22,z,.087,1.12,.087,iron,'wall')
    piece(-2.6,.9,z,.12,.08,.12,iron)
  }
  for(const z of [-4.4,4.4]){
    block(groundPlan,5,z,1.32,.98,3.65,stone)
    piece(5,3.23,z,1.62,.31,1.28,trim)
    piece(5,2.2,z-Math.sign(z)*.56,.38,.41,.19,'#fff1bf')
  }
  for(let x=.5;x<13;x++)for(let z=-3;z<=3;z++)
    piece(x,.002,z,.99,.008,.99,(x+.5+z)%2?'#e9d7b6':'#c0a988')
  function tree(p,x,z,k){
    block(p,x,z,.43,.43,4.9,'#765f4c','tree')
    for(let j=0;j<5;j++){
      const v=j*2.4+k
      piece(x+Math.cos(v)*.93,p.y+3.48+j*.42,z+Math.sin(v)*.94,3.38,3.7,3.45,
        ['#526c37','#708943','#627940','#79954b','#527547'][j],'',v)
    }
  }
  for(let k=0;k<8;k++)for(const z of [39,56])tree(groundPlan,18+8*k,z,k)
  for(let k=0;k<7;k++)for(const z of [-43,-28])tree(plans[0],24+9*k,z,k)
  for(const z of [42,53])piece(47,.006,z,54,.017,.09,trim)
  for(const x of [20,47,74])piece(x,.006,47.5,.09,.017,11,trim)
  for(const z of [42,53])block(groundPlan,47,z,.1,.1,1.57,iron)
  block(groundPlan,47,47.5,.045,11,1.52,null)
  piece(47,1.48,47.5,.04,.055,11,trim)
  for(let j=0;j<10;j++)piece(47,.41+j*.11,47.5,.019,.013,11,iron)
  for(let j=0;j<55;j++)piece(47,.4,42+j*.2,.014,1.1,.014,iron)
  for(const z of [-3,16])for(let j=0;j<5;j++)chair(groundPlan,18+j*5,z,z<0?0:PI,2.45)
  for(const z of [4,11]){
    block(groundPlan,28,z,15,4,.43,'#657c36','garden')
    piece(28,.44,z,14.1,.12,3.2,'#889b49')
    for(const x of [22,34])for(let j=0;j<7;j++)
      piece(x,.56+j*.32,z,1.54-j*.19,.33,1.54-j*.19,green,'',j*.45)
    for(let j=0;j<19;j++)piece(23.5+j*.5,.56,z+Math.sin(j)*.78,.31,.22,.27,j%2?'#e49891':trim)
  }
  for(const [p,x,t,u] of [[groundPlan,42,-7,21],[groundPlan,78,34,61],[plans[0],88,-50,-21]]){
    const w=(u-t)/7
    for(let j=0;j<=7;j++){
      block(p,x,t+j*w,.58,.58,3.72,stone)
      piece(x,p.y+2.41,t+j*w,.76,.18,.86,trim)
      if(j<7)arch(x,t+(j+.5)*w,p.y+2.5,w-.46,.55,stone)
    }
    piece(x+1.42,p.y+4.49,(t+u)/2,3.55,.26,u-t+.6,slate)
    piece(x,p.y+4.12,(t+u)/2,.74,.41,u-t+.6,stone)
  }
  const mounts=liftMounts()
  let base,origin,terrain,car,cabin,active
  function canReuseLift(offset){
    const previous=mounts.current
    if(!previous)return false
    const {frameX,frameZ,unit}=previous
    if(frameX===offset.x&&frameZ===offset.z)return true
    const pos=G.player?.pos
    if(pos){
      const [x,z]=local(pos.x-frameX,pos.z-frameZ)
      if(inside(shaft,x,z)||unit.lift.ridingFrom(x,z))
        throw new Error('Defer Paris school reframe during lift use')
    }
    return false
  }
  function publish(next){
    active=next
    base=next?.base;origin=next?.offset;terrain=next?.ground
    car=next?.unit.lift;cabin=next?.cabin
  }
  function restoreMarker(q){
    if(!q.deferred)return
    const [line,key,feature]=q.deferred
    groundPlan.doors.push(line);groundPlan.doorIds.push(key);groundPlan.features.push(feature)
    q.deferred=null
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-base:0
  const nearest=y=>plans[Math.max(0,Math.min(5,Math.round(y/rise)+1))]
  function locate(x,z,y){
    const p=nearest(y)
    if(inside(shaft,x,z))return car?.surface(x,z,null,y)
    for(const f of flights)if(abs(x-f.x)<=1.2&&z>=f.z&&z<f.z+9){
      const h=f.p.y+rise*(Math.floor((z-f.z)/.375)+1)/24
      if(abs(h-y)<1.05)return h
    }
    if(!outside(p,x,z)||yards.some(([n,r])=>n===p.n&&inside(r,x,z)))return p.y
  }
  const approach=(x,z)=>x>=-3.8&&x<=0&&abs(z)<3.3
  const apron=(x,z)=>base+(terrain(...world(x,z))+.025-base)*(-x/3.8)
  function tick(){
    const pos=G.player?.pos
    if(!active||!pos)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z),y=feet(),rad=(G.player.shape?.r||.4)+.06
    car?.tick(x,z,y,x>=0&&x<=121&&z>=-63&&z<=80)
    const at=car?.surface(4.5,-23.7)
    if(cabin&&Number.isFinite(at)){cabin.top=origin.y+base+at;cabin.lo=cabin.top-.17}
    for(const q of active.panels){
      const w=q.w/2,u=abs(z-q.z),v=abs(x-q.x),level=y<3&&y> -1.85
      const wanted=level&&u<w+.85&&v<3.7
      const free=(a,b)=>!level||hypot(Math.max(0,v-.065),Math.max(0,w*Math.min(a,b)-u,u-w*(1+Math.max(a,b))))>rad
      if(!q.leaves.length){
        const init=wanted?1:0
        if(free(init,init))q.slide=init
        else if(free(1-init,1-init))q.slide=1-init
        else{
          const i=groundPlan.doorIds.indexOf(q.key)
          if(i>=0)q.deferred=[groundPlan.doors.splice(i,1)[0],groundPlan.doorIds.splice(i,1)[0],
            groundPlan.features.splice(groundPlan.features.findIndex(f=>f.id===q.key),1)[0]]
          continue
        }
        q.mount()
        restoreMarker(q)
      }
      const next=Math.max(0,Math.min(1,q.slide+(wanted?1:-1)*Math.min(.06,G.time?.dt||0)*2.2))
      if(free(q.slide,next))q.slide=next
      for(const leaf of q.leaves){
        const t=q.z+leaf.side*w*(.5+q.slide)
        leaf.mesh.position.z=t
        const [X,Z]=world(q.x,t)
        leaf.hit.x=origin.x+X;leaf.hit.z=origin.z+Z
      }
    }
  }
  const bins=new Map()
  for(const h of hits)if(h.kind==='wall'){
    for(let i=Math.floor((h.x-h.w/2)/6);i<=Math.floor((h.x+h.w/2)/6);i++)
      for(let j=Math.floor((h.z-h.d/2)/6);j<=Math.floor((h.z+h.d/2)/6);j++){
        const k=i*100+j
        if(!bins.has(k))bins.set(k,[])
        bins.get(k).push(h)
      }
  }
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  return {id,name,door,entryId:door.id,approach:3.1,pitch:-.16,plans,tickEntry:tick,
    floorMapBounds:{minX:Math.min(...xs)-3,maxX:Math.max(...xs)+3,minZ:Math.min(...zs)-3,maxZ:Math.max(...zs)+3},
    streetEdges:new Set(ring.keys()),wall(){},splitContact(){return true},
    walkAt(X,Z){
      if(!active)return
      const [x,z]=local(X,Z),y=feet()
      if(y>=19)return
      if(approach(x,z)&&abs(y)<1.7)return apron(x,z)
      const v=locate(x,z,y)
      if(Number.isFinite(v))return base+v
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z),y=feet()
      if(inside(shaft,x,z)&&!Number.isFinite(car?.surface(x,z,null,y)))return true
      if(y<2.94&&y> -1.7&&active?.panels.some(q=>q.leaves.length&&abs(x-q.x)<.07&&abs(abs(z-q.z)-q.w*(.25+q.slide/2))<=q.w/4+.001))return true
      return (bins.get(Math.floor(x/6)*100+Math.floor(z/6))||[]).some(q=>
        q.y<y+1.73&&q.y+q.h>y+.24&&abs(q.x-x)<q.w/2&&abs(q.z-z)<q.d/2)
    },
    mapAt(X,Z,h){
      if(!active)return
      const [x,z]=local(X,Z),y=h+terrain(a,b)-base
      if(y>=19||y< -5.6)return
      const level=locate(x,z,y)
      if(!Number.isFinite(level))return
      const p=nearest(level),r=p.rooms.find(q=>x>=q.x&&z>=q.z&&x<=q.x+q.w&&z<=q.z+q.d)
      return {building:id,name,id:p.id,plans,room:r?.name||'Escalier',x,z,planAngle:-yaw,outline:true,obstacles:p.obstacles}
    },
    drawElevation(h,{i}){
      if(i===0&&!h.doors.some(d=>d.id===door.id))h.doors.unshift({...door,y:base??h.base})
      return true
    },
    roof(h,top){
      return {clipped:true,height(X,Z){
        const [x,z]=local(X,Z)
        for(const {rect,y,h} of roofs)if(inside(rect,x,z)){
          const [l,r,t,b]=rect
          return (base??top-19.2)+y+Math.min(h,Math.min(x-l,r-x,z-t,b-z)*.8)
        }
      }}
    },
    interior(h,k){
      const {T,parent,offset,ground,store,solid,tri}=k
      if(!store||!offset||!parent)return
      if(mounts.has(parent))return
      // Check the accepted frame before allocating any replacement resources.
      const aligned=canReuseLift(offset)
      const base=ground(a,b)+.055,Y=offset.y+base
      const apron=(x,z)=>base+(ground(...world(x,z))+.025-base)*(-x/3.8)
      const root=new T.Group()
      root.position.set(a,base,b);root.rotation.y=yaw
      parent.add(root)
      const unbind=bindVisitSlab(ground,parent,[a,b,c,s],[[0,121,-9,63],[0,88,-79,-9]])
      function contact(x,y,z,w,h,d,kind='wall',angle=0){
        const [X,Z]=world(x,z),lo=offset.y+base+y
        return store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,yaw+angle,lo,lo+h,
          kind==='step'?'floor':kind,{noGrip:true,stair:kind==='step',fixedDeck:kind==='floor'}))
      }
      for(const q of hits)contact(q.x,q.y,q.z,q.w,q.h,q.d,q.kind,q.angle)
      const xyz=(x,y,z)=>{const [X,Z]=world(x,z);return [X,y,Z]}
      for(const {rect:[l,r,t,u],y,h} of roofs){
        const d=h/.8
        const corners=(a,b,c,e,f)=>[xyz(a,f,c),xyz(a,f,e),xyz(b,f,e),xyz(b,f,c)]
        const low=corners(l,r,t,u,base+y),high=corners(l+d,r-d,t+d,u-d,base+y+h)
        for(let j=0;j<4;j++){
          const n=(j+1)%4,color=j%2?'#58657a':slate
          tri(low[j],low[n],high[n],color);tri(low[j],high[n],high[j],color)
        }
        tri(high[0],high[1],high[2],'#76808a');tri(high[0],high[2],high[3],'#76808a')
      }
      for(let i=0;i<5;i++)for(let j=0;j<8;j++){
        const corner=(m,n)=>{const x=-.76*m,z=.825*(n-4);return xyz(x,apron(x,z),z)}
        const A=corner(i,j),B=corner(i+1,j),C=corner(i+1,j+1),D=corner(i,j+1)
        const col=(i+j)%2?'#afa598':'#b6b0a4'
        tri(A,B,C,col);tri(A,C,D,col)
      }
      const cube=new T.BoxGeometry(),opaque=new T.MeshStandardMaterial({roughness:.78})
      const clear=new T.MeshStandardMaterial({transparent:true,opacity:.21,depthWrite:false,roughness:.32})
      const light=new T.MeshBasicMaterial({toneMapped:false})
      const meshes=[],rows=shapes.slice()
      function box(x,y,z,w,h,d,color){rows.push({x,y:y-h/2,z,w,h,d,color})}
      // Fixed stop heights allow the same moving rig to survive a rebuild.
      // Only candidate-owned geometry and contacts are prepared detached.
      const oldY=aligned?mounts.current.Y:null
      let unit=aligned?mounts.current.unit:null
      if(!unit){
        const rig=new T.Group(),fixed=[]
        const record=hit=>(...args)=>fixed.push([hit,args])
        const lift=installLifts({T,root:rig,base:Y,plans,zone(){},box:record(false),
          wall:record(true),fittedJambs:true,
          liftBanks:[{id:liftId,xs:[4.5],z:shaft[3],dir:1,name:'Ascenseur',levels:plans.map(p=>p.id)}]})
        unit={rig,lift,fixed}
        root.add(rig)
      }
      for(const [hit,args] of unit.fixed){
        if(!hit){box(...args);continue}
        const [x,y,z,w,h,d,col]=args
        box(x,y+h/2,z,w,h,d,col);contact(x,y,z,w,h,d)
      }
      const {lift}=unit
      const activate=lift.prepareBind((x,z,depth=.1)=>
        contact(x,-rise-.2,z,1.56,6*rise+.2,depth,'smooth'),Y)
      const deck=lift.surface(4.5,-23.725)
      const cabin=contact(4.5,deck-.17,-23.725,2.78,.17,2.55,'floor')
      const panels=doors.map(({x,z,w,key})=>({x,z,w,key,slide:0,leaves:[]}))
      const next={parent,root,store,offset,frameX:offset.x,frameZ:offset.z,ground,base,Y,unit,cabin,panels}
      const matrix=new T.Matrix4(),tone=new T.Color()
      function batch(list,mat){
        if(!list.length)return
        const mesh=new T.InstancedMesh(cube,mat,list.length)
        list.forEach(({x,y,z,w,h,d,color,angle=0,tilt=0},i)=>{
          if(tilt)matrix.makeRotationX(tilt)
          else matrix.makeRotationY(angle)
          matrix.scale(new T.Vector3(w,h,d)).setPosition(x,y+h/2,z)
          mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tone.set(color))
        })
        mesh.castShadow=mat===opaque;mesh.receiveShadow=mat===opaque
        root.add(mesh);meshes.push(mesh)
      }
      batch(rows.filter(q=>q.color!=='#fff1bf'),opaque)
      batch(rows.filter(q=>q.color==='#fff1bf'),light)
      batch(glass.map(([x,y,z,w,h,d])=>({x,y:y-h/2,z,w,h,d,color:'#83afbd'})),clear)
      for(const z of [-4,4]){
        const lamp=new T.PointLight(0xffde9f,22,7)
        lamp.position.set(5,2.48,z);root.add(lamp)
      }
      const timber=new T.MeshStandardMaterial({color:oak}),pane=new T.MeshStandardMaterial({color:'#91b8bc',transparent:true,opacity:.29,depthWrite:false})
      for(const q of panels){
        q.mount=()=>{
          for(const side of [-1,1]){
            const mesh=new T.Group(),w=q.w/2,z=q.z+side*w*(.5+q.slide)
            mesh.position.set(q.x,0,z);root.add(mesh)
            function rail(y,d,h,z=0,mat=timber){
              const m=new T.Mesh(cube,mat)
              m.scale.set(mat===pane?.044:.115,h,d);m.position.set(0,y,z);mesh.add(m)
            }
            rail(.38,w,.76);rail(1.8,w-.11,2.08,0,pane)
            for(const y of [.8,1.23,2.25,2.88])rail(y,w,.079)
            for(const dz of [-w/2+.04,0,w/2-.04])rail(1.83,.075,2.18,dz)
            const hit=contact(q.x,0,z,.125,2.93,w,'smooth')
            q.leaves.push({mesh,side,hit})
          }
        }
      }
      for(const {x,z,y,angle,w} of seats){
        const [X,Z]=world(x,z)
        const pose=new T.Matrix4().makeRotationY(yaw+angle).scale(new T.Vector3(w/2.78,1,1)).setPosition(X,base+y,Z)
        addBench(parent,pose,offset,{get inside(){
          const p=G.player?.pos
          return active===next&&!!p&&abs(feet()-y)<.68&&hypot(p.x-offset.x-X,p.z-offset.z-Z)<Math.max(1.45,w*.72)
        }})
      }
      mounts.stage(next,()=>{
        const pos=G.player?.pos
        if(aligned&&pos&&oldY!==Y&&abs(G.player.vel?.y??0)<.01){
          const [x,z]=local(pos.x-offset.x,pos.z-offset.z),y=pos.y-oldY
          const floor=lift.surface(x,z,undefined,y)
          if(inside(shaft,x,z)&&Number.isFinite(floor)&&abs(y-floor)<.08&&
             (G.player.grounded||lift.ridingFrom(x,z)))pos.y+=Y-oldY
        }
        activate()
        publish(next)
        tick()
      },owned=>{
        if(owned&&active===next){
          panels.forEach(restoreMarker)
          publish(null)
        }
        unbind?.()
        for(const item of [cube,opaque,clear,light,timber,pane])item.dispose()
      })
    }
  }
}

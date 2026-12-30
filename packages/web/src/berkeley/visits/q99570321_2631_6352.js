// map-ref: stanford-04-080. 475 Via Ortega, OpenFreeMap 20261227_080001_pt
// z14 2631/6352. Register 2921,2828 at the bridge, x along the south wall.
// https://maps.stanford.edu/ada/pdf/ADAMAP04-080.pdf 2015-08-10 p1
// https://maps.stanford.edu/ada/building-ada.cfm?facil_id=04-080
// https://campus-map.stanford.edu/images_repo/bldg/04-080/04-080-1.jpg
// https://web.stanford.edu/class/archive/cs/cs109/cs109.1178/lectures/01-counting.pdf#page=45
// https://stanford-cs161.github.io/winter2022/assets/files/lecture2-slides.pdf#page=5
// https://aises.stanford.edu/static/files/directions-saturday.pdf
// https://engineering.stanford.edu/students-academics/support-and-resources/terman-engineering-library
// B: CS109 p45, north up in campus axes. South block 243..501 x 323..439
// projected between the service road corners. F1..3: ADA entrances and
// lifts, Stanford course directory and AISES rotunda view. Positions of
// rooms above grade, heights, finishes and hardware are approximations.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {installLifts} from '../libraryLifts.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='stanford-04-080',name='Huang Engineering Center',H=4.55
const sand='#d8c6a9',wood='#a56337',iron='#383d44',red='#923834',wall='#efe9dc'
const yaw=-Math.atan2(39,146),c=Math.cos(yaw),s=Math.sin(yaw)
const oct=[[-7,-37],[7,-37],[14.6,-29],[14.6,-18],[6.4,-10],[-6.4,-10],[-14.6,-18],[-14.6,-29]]
const rect=(a,b,l,r)=>[[a,l],[b,l],[b,r],[a,r]]
function inside(x,z,ring){
  let ok=false
  for(let j=ring.length-1,i=0;i<ring.length;j=i++){
    const [u,v]=ring[j],[a,b]=ring[i]
    if((v>z)!==(b>z)&&x<u+(a-u)*(z-v)/(b-v))ok=!ok
  }
  return ok
}
// Science & Engineering Quad. Stanford Facilities 04-080-1 / 04-040-1
// (2010-06-18), Y2E2 court panorama and RMA.studio / Huang, HEC2-083.
// https://rma.studio/huang
// https://icme.stanford.edu/get-involved/visit
// https://oceansolutions.stanford.edu/about/contact
// OSM 8963717 and 307382708. Two east stair runs land on the terrace.
// Lawn tiers, step divisions and 4.55 m rise are inferred, not surveyed.
const court=(x,z)=>x>=14.6&&x<=47.1&&z>=-34&&z<=-3.5
const beds=[[-33.3,-30.6,8.8],[-25.8,-12.1,5.4],[-10.8,-58.2,7.55],[10.9,-68.8,7.5]]
function landscape(data,world,local){
  // Keep the axial pedestrian path, cycleway, terrain and mapped trees.
  // The two authored flights own only the descending path fragments.
  for(const part of data.cells.values()){
    if(part.roads)part.roads=part.roads.filter(([a,b,,,w])=>w>=4.8||!court(...local(a,b)))
    if(part.trees)part.trees=part.trees.filter(([a,b,k])=>k==='mapped'||!court(...local(a,b)))
  }
  for(const [u,v] of beds){
    const [x,z]=world(u,v),cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
    if(!cell?.trees)continue
    if(!cell.trees.some(([a,b])=>Math.hypot(x-a,z-b)<4))
      cell.trees.push([x,z,'garden',{kind:'tree_round_a',height:u< -30?9:6.4}])
  }
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b)=>court(...local(a,b))||!!prior?.(a,b)
  }
}
export function apply(data,frame,key,i,j){
  if(i!==2631||j!==6352)return
  const [u,v]=frame.position(37.4279277884,-122.1742719412)
  const world=(x,z)=>[u+x*c+z*s,v-x*s+z*c]
  const local=(a,b)=>[(a-u)*c-(b-v)*s,(a-u)*s+(b-v)*c]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.model||b.authored||b.protected||b.part||b.lift||b.tiered||b.profile||b.residence)continue
    if(b.rim?.length!==1||b.size<2650||b.size>3450||Math.hypot(b.x-u,b.z-v)>42)continue
    const ring=b.rim[0].map(p=>local(...p))
    if(![[-41,31],[31,31],[-7,-37],[7,-37],[6.4,-10],[-6.4,0]].every(
      ([x,z])=>ring.some(([a,d])=>Math.hypot(a-x,d-z)<1.25)))continue
    const art=build(world,local)
    landscape(data,world,local)
    Object.assign(b,handmade,{name,kind:'university',campusArt:art,levels:3,
      anchor:art.door,height:3*H+.14,lift:0,shape:'flat',pitched:false,unknown:false,colour:sand,tile:'#ba6544'})
    return
  }
}
function build(world,local){
  const levels=['B','1','2','3'],source='https://maps.stanford.edu/ada/pdf/ADAMAP04-080.pdf'
  const plans=levels.map((key,i)=>({id:key,building:id,y:(i-1)*H,floorLabel:i?'F'+i:'B',
    source:i?source:'https://web.stanford.edu/class/archive/cs/cs109/cs109.1178/lectures/01-counting.pdf#page=45',
    estimated:true,revision:4,rooms:[],features:[],windows:[],footprints:[],furniture:[],doors:[]}))
  const blocks=[],pieces=[],panes=[],leaves=[],exits=[],flights=[],obstacles=[]
  const banks=[{id:id+'-rotunda',x:3.6,z:-15.9},{id:id+'-west',x:-35,z:23}]
  function add(x,y,z,w,h,d,tint,solid=true,r=0){
    const p={x,y,z,w,h,d,tint,r}
    if(tint)(tint==='glass'?panes:pieces).push(p)
    if(solid)blocks.push(p)
  }
  function label(f,title,ring,kind='hall'){
    const a=ring.map(p=>p[0]),d=ring.map(p=>p[1]),x=Math.min(...a),z=Math.min(...d)
    f.rooms.push({name:title,x,z,w:Math.max(...a)-x,d:Math.max(...d)-z,kind,visitRings:[ring]})
  }
  function floor(f,a,b,l,r,holes=[]){
    const cut=holes.find(([x,u,z,v])=>a<u&&b>x&&l<v&&r>z)
    if(!cut){
      if(b-a>.001&&r-l>.001)add((a+b)/2,f.y-.125,(l+r)/2,b-a,.25,r-l,f.id==='B'?'#ad9e8f':f.id==='2'?'#d6bd97':'#ddd1bb')
      return
    }
    const [x,u,z,v]=cut,rest=holes.filter(h=>h!==cut)
    for(const box of [[a,x,l,r],[u,b,l,r],[Math.max(a,x),Math.min(b,u),l,z],[Math.max(a,x),Math.min(b,u),v,r]])
      if(box[0]<box[1]&&box[2]<box[3])floor(f,...box,rest)
  }
  // Tangent in campus axes. All dimensions are metres. The wall and
  // plan opening end at the same jambs. The leaves keep one live contact.
  function span(f,x,z,len,r,open=false,outer=false,finish=wall){
    const C=Math.cos(r),S=Math.sin(r),y=f.y,h=H-.25
    const part=(t,b,w,a,tint,d=.17,solid=true)=>
      add(x+C*t,y+b+a/2,z-S*t,w,a,d,tint,solid,r)
    const gap=open?1.28:0
    if(open){
      f.doors.push([x,z,Math.abs(C)*2*gap,Math.abs(S)*2*gap])
      part(0,2.83,2*gap,h-2.83,finish)
      const key=id+'-'+f.id+'-'+leaves.length
      if(outer){
        const [a,b]=world(x,z),normal=yaw+r
        const entry={id:key,x:a,z:b,normal,primary:z===-37,rise:y,length:2*gap,thresholdDepth:2.5}
        exits.push(entry)
        f.features.push({id:key,name:'Exit',kind:'exit',x,z,to:[],outdoors:true,publicEntry:true})
      }
      for(const dir of [-1,1])leaves.push({key:key+'-'+dir,x,z,y,r,C,S,dir,t:0})
    }
    for(const [l,a] of open?[[-len/2,-gap],[gap,len/2]]:[[-len/2,len/2]]){
      const width=a-l
      if(width<=.01)continue
      const n=Math.max(1,Math.round(width/4.4)),step=width/n
      if(!outer||width<2.3){part((l+a)/2,0,width,h,finish);continue}
      for(let j=0;j<n;j++){
        const m=l+(j+.5)*step,w=step*.68
        part(m,0,step,.85,sand)
        part(m,3.48,step,h-3.48,sand)
        for(const sign of [-1,1])part(m+sign*(step+w)/4,.85,(step-w)/2,2.63,sand)
        part(m,.85,w,2.63,'glass',.045)
        for(const k of [-1,0,1])part(m+k*w*.5,.85,.07,2.63,iron,.11,false)
        for(const a of [.85,2.9,3.4])part(m,a,w,.08,iron,.11,false)
      }
    }
    if(!outer)for(const [l,a] of open?[[-len/2,-gap],[gap,len/2]]:[[-len/2,len/2]]){
      if(a-l>.04)f.footprints.push({kind:'partition',points:rect(l,a,-.085,.085).map(([u,d])=>[x+u*C+d*S,z-u*S+d*C])})
    }
  }
  function table(f,x,z,w=2,d=1,computer=false){
    f.furniture.push([x,z,w,d])
    add(x,f.y+.77,z,w,.09,d,wood,false)
    add(x,f.y+.38,z,w,.76,d,null)
    for(const k of [-1,1])add(x+k*(w/2-.12),f.y+.37,z,.1,.74,d*.87,iron,false)
    if(computer){
      add(x,f.y+1.07,z,.78,.42,.08,iron,false)
      add(x,f.y+.84,z+.23,.48,.04,.14,'#807e76',false)
    }
  }
  function row(f,xs,l,r,side,names){
    for(let j=0;j<names.length;j++){
      const a=xs[j],b=xs[j+1],x=(a+b)/2,z=(l+r)/2
      label(f,names[j],rect(a,b,l,r))
      span(f,x,side,b-a,0,true)
      if(j)span(f,a,z,r-l,Math.PI/2)
      if(names[j].includes('restroom')){
        mark(f,names[j],x,z,names[j].startsWith('All-')?'accessibleRestroom':'restroom')
        for(const k of [-1,1]){
          add(x+k*.92,f.y+.44,z,.62,.88,.53,'#faf9f2')
          add(x+k*.92,f.y+1.35,z-.28,.67,.88,.06,'#829da7',false)
        }
      }else{
        table(f,x,z,Math.min(3.8,b-a-2),1.1,f.id==='2'||f.id==='3')
        if(b-a>7)for(const k of [-1,1])table(f,x+k*(b-a)*.26,z+2.6)
      }
    }
  }
  // Floor assignments and exhibit subjects from Stanford Engineering.
  // https://engineering.stanford.edu/about/visit/inside-engineering-quad
  // https://engineering.stanford.edu/about/visit/pillars
  // https://pgnet.stanford.edu/get/file/g2sdoc/highlights/W09_HuangCenter_p10.pdf
  // https://srcc.stanford.edu/hive
  // Exact fixtures, positions within each floor and hardware are estimates.
  function mark(f,name,x,z,kind='art'){
    f.features.push({name,id:id+'-'+f.id+'-'+kind+'-'+f.features.length,x,z,kind,to:[]})
  }
  function stack(f,x,z){
    f.furniture.push([x,z,.86,4.8])
    add(x,f.y+1.01,z,.86,2.02,4.8,wood)
    for(let p=0;p<5;p++)for(const side of [-1,1])for(let q=0;q<8;q++)
      add(x+side*.43,f.y+.24+p*.38,z+q*.56-1.96,.04,.29,.52,[iron,red,'#50685c','#c2a062'][(p+q)%4],false)
  }
  function vitrine(f,x,z,name,subject){
    const y=f.y,books=subject==='books',w=books?4.5:2.2,h=books?.46:1.34
    mark(f,name,x,z)
    f.furniture.push([x,z,w,1])
    add(x,y+.42,z,w,.84,1,wood)
    add(x,y+.85,z,w,.05,1,wall,false)
    add(x,y+.87+h/2,z,w,h,1,'glass')
    for(const k of [-1,1])for(const side of [-1,1])add(x+k*(w/2-.02),y+.87+h/2,z+side*.49,.03,h,.03,iron,false)
    if(books){
      for(let i=0;i<6;i++){
        const a=x+(i-2.5)*.71
        add(a,y+.91,z,.64,.07,.47,red,false)
        for(const k of [-1,1]){
          add(a+k*.155,y+.976,z,.297,.074,.44,'#f5e8cb',false)
          for(let j=0;j<5;j++)add(a+k*.155,y+1.016,z-.15+j*.064,.18,.006,.011,'#91765a',false)
        }
      }
    }else if(subject==='lego'){
      for(let j=0;j<10;j++){
        for(const side of [-1,1])add(x+side*.48,y+.951+j*.111,z,.15,.111,.74,
          ['#bb3432','#e6b72c','#398950','#2b639d'][(j+(side+1))%4],false)
        add(x,y+.951+j*.111,z,.81,.086,.69,iron,false)
      }
    }else if(subject==='rack'){
      for(let j=0;j<5;j++){
        add(x,y+1.03+j*.23,z,1.51,.21,.72,j%2?'#bab8b2':iron,false)
        for(const k of [-1,1])add(x-.45,y+1.034+j*.23,z+k*.375,.31,.053,.03,'#76a28d',false)
      }
    }else{
      add(x,y+1.53,z,1.98,1.22,.08,wall,false)
      for(let j=0;j<6;j++)for(let k=0;k<3;k++){
        const a=x+(j-2.5)*.302,b=y+1.5+(k-1)*.32
        add(a,b,z,.239,.238,.119,subject==='chips'?'#406354':iron,false)
        add(a,b,z,.115,.115,.147,subject==='chips'?'#b89a5b':'#78808c',false)
      }
    }
  }
  function displays(f,i){
    const y=f.y
    const titles=[['Leland and Jane Stanford','Brotherhood of Engineers'],['Engineering Corner','Jen-Hsun Huang'],
      ['Frederick E. Terman','Stanford Engineering Venture Fund'],['Palm Drive','Jen-Hsun Huang Engineering Center']]
    for(const [j,title] of titles[i].entries()){
      const x=(2*j-1)*5.8,z=i?-31.5:-19
      mark(f,title,x,z)
      add(x,y+2.15,z,.75,4.3,.75,wood)
      for(const h of [.12,4.18])add(x,y+h,z,.97,.24,.97,sand,false)
      for(const k of [-1,1]){
        add(x,y+1.64,z+k*.39,.64,1.37,.04,iron,false)
        add(x,y+1.79,z+k*.418,.51,.71,.02,'#c9ad88',false)
        for(let p=0;p<4;p++)add(x,y+1.11+.065*p,z+k*.418,.48,.018,.018,sand,false)
      }
    }
    if(i===1){
      vitrine(f,-34,15,'Materials Science and Engineering books','books')
      vitrine(f,-25,15,'The Art of Computer Programming','books')
      vitrine(f,-13,15,'Networking','rack')
      vitrine(f,9,15,'Yahoo! servers','rack')
      vitrine(f,18,15,'Stanford microprocessors','chips')
      mark(f,'Forbes Family Café counter',10.5,-23,'service')
      add(11,y+.51,-23.5,1.35,1.02,8.4,wood)
      add(11,y+1.05,-23.5,1.53,.07,8.55,iron,false)
      add(11,y+1.42,-22,1.12,.71,3.8,'glass')
      for(let j=0;j<5;j++)add(13.9,y+2.41,-26.5+1.5*j,.15,.86,1.34,iron,false)
      for(const x of [-9,5])for(const z of x<0?[-29,-18]:[-27,-23,-19]){
        table(f,x,z,2.1,1.05)
        for(const side of [-1,1])add(x,y+.25,z+side*.98,1.65,.5,.43,wood)
      }
    }else if(i===2){
      for(const x of [-12.6,-9.7,-6.8])stack(f,x,-24)
      for(const z of [-27,-23,-19])table(f,8,z,3.6,1.24,true)
      table(f,-8,-17.6,3.8,1.16,true)
      mark(f,'Library service desk',-8,-17.6,'service')
      mark(f,'Library workstations',8,-23,'computer')
      vitrine(f,-22,15,'Durand books','books')
      vitrine(f,13,15,'Nanocharacterization','samples')
      mark(f,'Durand propeller',-12,15)
      add(-12,y+.14,15,1.44,.28,.97,iron)
      add(-12,y+1.9,15,.18,3.36,.18,iron)
      for(const side of [-1,1])for(let j=0;j<18;j++){
        const t=j/17
        add(-12+side*.26*Math.sin(t*2.95),y+1.92+side*(.12+j*.09),15,
          .14+.29*Math.sin(t*Math.PI),.11,.15,wood,false,side*t*.8)
      }
      add(-12,y+1.92,15,.47,.47,.38,'#bdaf94',false)
    }else if(i===3){
      for(const x of [-9,8])for(const z of [-27,-23,-19]){
        table(f,x,z,3.6,1.24)
        for(const k of [-1,1])for(const dx of [-1,0,1]){
          add(x+dx,y+.24,z+k*1.12,.55,.48,.52,iron)
          add(x+dx,y+.7,z+k*1.36,.55,.51,.08,red,false)
        }
      }
      add(-14.2,y+2.35,-23,.18,2.43,5.4,'#faf9f3')
      add(-12.45,y+.61,-27,.7,1.22,.96,wood)
    }else{
      vitrine(f,7,-9,'Google storage server','lego')
      mark(f,'Engineering Heroes',20.8,5.5)
      for(let j=0;j<16;j++)for(let k=0;k<3;k++){
        add(20.86,y+1+k*.63,.72+j*.64,.1,.51,.47,'#d3b18e',false)
        add(20.78,y+1.04+k*.63,.72+j*.64,.05,.32,.33,iron,false)
      }
      // HP Garage. Open double doors at the south end, gable and bench.
      label(f,'HP Garage',rect(2,8,-33,-27))
      mark(f,'HP Garage and workbench',5,-30)
      f.doors.push([5,-27,4,0])
      add(5,y+1.36,-33,6,2.72,.16,wood)
      add(5,y+1.62,-32.89,1.5,1.26,.06,'#84a1ab',false)
      for(const k of [-1,1]){
        add(5,y+1.62+k*.61,-32.84,1.55,.07,.09,wall,false)
        add(5+k*.73,y+1.62,-32.84,.08,1.27,.09,wall,false)
        add(5+3*k,y+1.36,-30,.15,2.72,6,wood)
        add(5+2.5*k,y+1.36,-27,1,2.72,.17,wood)
        add(5+2*k,y+1.29,-26.07,.14,2.58,1.9,'#bf845a')
        for(let j=0;j<13;j++){
          add(5+3.09*k,y+.11+j*.21,-30,.048,.185,6,'#b97c4c',false)
          add(5+(.125+j*.25)*k,y+3.63-j*.073,-30,.27,.125,6.41,iron,false)
        }
      }
      table(f,6,-32,3.37,1.02)
      for(let j=0;j<3;j++)add(5+j,y+1.07,-32,.66,.5,.45,j%2?iron:'#918474',false)
      for(const x of [4.7,6.44])add(x,y+.33,-30.93,.45,.66,.45,wood)
      // Seven columns by five rows, approx. 24 by 10 ft in a shallow arc.
      mark(f,'HIVE visualization wall',-23.5,30,'computer')
      for(let j=-3;j<=3;j++){
        const r=j*.137,x=-23.5+7.6*Math.sin(r),z=22.61+7.6*Math.cos(r)
        add(x,y+1.89,z,1.04,3.08,.16,iron,true,r)
        for(let k=0;k<5;k++)add(x-.1*Math.sin(r),y+.68+.606*k,z-.1*Math.cos(r),1.015,.585,.03,
          ['#224c69','#286281','#417995','#366b89','#205070'][k],false,r)
      }
    }
  }
  const stairs=[[-3,-27,'Rotunda stair'],[26,20,'East stair'],[-38.6,20,'West stair']]
  for(const [i,f] of plans.entries()){
    const y=f.y
    const cuts=banks.map(({x,z})=>[x-1.5,x+1.5,z,z+2.55])
    for(const [x,z,title] of stairs){
      if(i)cuts.push([x-1.5,x+1.5,z,z+8])
      if(i<3)flights.push({x,z,y})
      if(i<3)f.doors.push([x,z,3,0])
      if(i)f.doors.push([x,z+8,3,0])
      for(const k of [-1,1])f.footprints.push({kind:'partition',points:rect(x+k*1.53-.05,x+k*1.53+.05,z,z+8)})
      f.features.push({id:id+'-stair-'+x,connectionId:id+'-stair-'+x,name:title,kind:'stairs',x,z:z+4,
        to:levels.filter((_,k)=>Math.abs(i-k)===1)})
      label(f,title,rect(x-1.5,x+1.5,z,z+8),'stairs')
      for(const side of [-1,1]){
        add(x+side*1.53,y+1.98,z+4,.1,4.46,8,wall)
        add(x+side*1.46,y+1.03,z+4,.045,.08,8,wood,false)
      }
      if(!i)add(x,y+.66,z+8,3,1.32,.15,wood)
      if(i===3)add(x,y+.56,z,3,1.12,.12,wood)
    }
    for(const b of banks){
      f.features.push({kind:'lift',id:b.id,connectionId:b.id,name:b.x<0?'West elevator':'Rotunda elevator',x:b.x,z:b.z,
        liftDir:-1,to:levels.filter(key=>key!==f.id)})
      label(f,b.x<0?'West elevator':'Rotunda elevator',rect(b.x-1.5,b.x+1.5,b.z,b.z+2.55),'lift')
      f.doors.push([b.x,b.z,1.56,0])
      for(const side of [-1,1])f.footprints.push({kind:'partition',points:rect(b.x+side*1.44-.06,b.x+side*1.44+.06,b.z,b.z+2.55)})
    }
    floor(f,-41,31,0,31,cuts)
    for(const [x,r] of [[-41,-Math.PI/2],[31,Math.PI/2]])span(f,x,15.5,31,r,i===1,i>0,sand)
    span(f,-5,31,72,0,false,i>0,sand)
    if(i===1){
      span(f,0,0,62,Math.PI,true,true,sand)
      span(f,-36,0,10,Math.PI,false,true,sand)
    }
    else{
      const gap=i?6.4:11
      if(i)span(f,(-41-gap)/2,0,41-gap,Math.PI,false,true,sand)
      else span(f,-38.5,0,5,Math.PI)
      span(f,(31+gap)/2,0,31-gap,Math.PI,false,i>0,sand)
      f.doors.push([i?0:3.5,0,i?12.8:15,0])
    }
    label(f,i?'Main corridor':'Forum',rect(-41,31,11,19))
    label(f,'East stair hall',rect(20,31,19,31))
    label(f,'West elevator lobby',rect(-41,-29,19,31))
    for(const x of [-29,20])span(f,x,25,12,Math.PI/2)
    if(i){
      const front=i===1?['Administration','Student services','Huang 136','Huang 138','Huang 139']:
        i===2?['Offices','Study commons','Huang 203','Huang 218','Huang 219']:
        ['Stanford Technology Ventures Program','Faculty offices','Huang 304','Huang 305','Huang 306']
      row(f,[-41,-21,-4.4],0,11,11,front.slice(0,2))
      row(f,[4.4,13,22,31],0,11,11,front.slice(2))
      for(const x of [-4.4,4.4])span(f,x,5.5,11,Math.PI/2)
      label(f,'Lobby',rect(-4.4,4.4,0,11))
      row(f,[-29,-18,-10,-4,2,12,20],19,31,19,[
        i===2?'Computer lab':'Offices','Copy room','Men’s restroom','Women’s restroom','Seminar room','Staff room'])
      label(f,i===1?'Forbes Family Café':i===2?'Terman Engineering Library':'Mackenzie Room',oct)
      floor(f,-6.4,6.4,-37,-10,cuts)
      for(const sign of [-1,1]){
        floor(f,sign<0?-14.6:6.4,sign<0?-6.4:14.6,-29,-18)
        // Splayed corner walks share the octagonal boundary and floor.
        for(let k=0;k<16;k++){
          const m=6.4+(k+.5)*8.2/16,q=Math.max(0,(m-7)/7.6)
          add(sign*m,y-.125,-33+4*q,8.2/16,.25,8*(1-q),'#ddd1bb')
          add(sign*m,y-.125,-14-4*(m-6.4)/8.2,8.2/16,.25,8*(1-(m-6.4)/8.2),'#ddd1bb')
        }
      }
      for(const [k,[a,b]] of oct.entries()){
        const [q,r]=oct[(k+1)%8]
        if(k===4&&i!==1)continue
        span(f,(a+q)/2,(b+r)/2,Math.hypot(a-q,b-r),Math.atan2(r-b,a-q),
          i===1&&(k===0||k===4),true,sand)
      }
      if(i!==1){
        label(f,'Bridge',rect(-6.4,6.4,-10,0))
        floor(f,-6.4,6.4,-10,0)
        for(const k of [-1,1])span(f,k*6.4,-5,10,k*Math.PI/2,false,true,sand)
        f.doors.push([0,-10,12.8,0])
      }else{
        label(f,'All-gender restroom',rect(-12,-6.7,-27,-21))
        span(f,-9.35,-21,5.3,0,true)
        span(f,-9.35,-27,5.3,0)
        for(const x of [-12,-6.7])span(f,x,-24,6,Math.PI/2)
        mark(f,'All-gender restroom',-9.35,-24,'accessibleRestroom')
        add(-10,y+.48,-25,.7,.96,.7,'#f4eee5')
      }
    }else{
      // Engineering Heroes wall and the teaching cluster on CS109 p45.
      floor(f,-36,11,-45,0,cuts)
      span(f,-36,-22.5,45,Math.PI/2)
      span(f,11,-37,16,Math.PI/2)
      span(f,11,-9,18,Math.PI/2)
      for(const z of [-29,-18])span(f,12.8,z,3.6,0)
      floor(f,11,14.6,-29,-18)
      label(f,'Terrace entrance',rect(11,14.6,-29,-18))
      f.doors.push([11,-23.5,0,11])
      span(f,14.6,-23.5,11,Math.PI/2,true,true,sand)
      span(f,-12.5,-45,47,0)
      label(f,'Terrace lobby',rect(-6,11,-33,0))
      label(f,'NVIDIA Auditorium',rect(-36,-16,-29,-11))
      for(const z of [-29,-11])span(f,-26,z,20,0)
      span(f,-16,-20,18,Math.PI/2,true,false,red)
      add(-34,y+.26,-20,3.5,.52,13,wood)
      add(-35.7,y+2.38,-20,.13,3,9,'#eeeae2',false)
      for(let j=0;j<15;j++)for(let k=0;k<20;k++){
        const x=-31+j*.92,z=-27.8+k*.71+(k>=10?2:0)
        add(x,y+.47,z,.48,.13,.55,red,false)
        add(x+.24,y+.69,z,.11,.8,.56,red,false)
        if(k===0||k===10)add(x,y+.53,z+3.195,.59,1.06,6.95,null)
      }
      for(const [l,r,q,names] of [[-45,-35,-35,['Storage','Huang 010','Huang B007','Huang B008','Huang 004']],
        [-8,0,-8,['Mechanical room','Huang 018','Huang B019','Huang B020']]]){
        row(f,names.length===5?[-36,-23,-12,-6,0,11]:[-36,-23,-12,-6,0],l,r,q,names)
        if(!r)span(f,0,-4,8,Math.PI/2)
      }
      for(const [l,r,names] of [[-29,-24,['Huang B013','Huang B011']],[-16,-11,['Huang B015','Huang B016']]]){
        row(f,[-16,-11,-6],l,r,l===-29?r:l,names)
        span(f,-6,(l+r)/2,r-l,Math.PI/2)
        span(f,-11,l===-29?l:r,10,0)
      }
      row(f,[-41,-32,-25,-18,-11,-4],0,11,11,['Service','All-gender restroom','Men’s restroom','Women’s restroom','Storage'])
      span(f,-4,5.5,11,Math.PI/2)
      span(f,-20,0,32,0)
      label(f,'Engineering Heroes',rect(-4,19,0,11))
      span(f,21,5.5,11,Math.PI/2,false,false,red)
      span(f,26,11,10,0,true)
      label(f,'Study room',rect(21,31,0,11))
      for(const x of [3,9,15])for(const z of [4,8])table(f,x,z,3.5)
      row(f,[-29,-18,-8,3,12,20],19,31,19,['HIVE · Huang 050','Workshop','Student lounge','Equipment room','Facilities'])
    }
    displays(f,i)
    f.rooms.sort((a,b)=>b.w*b.d-a.w*a.d)
  }
  // The east door meets the lower court, below the rotunda balcony.
  // Shared step edges supply the grade lookup and all box contacts.
  const terrace=[],chairs=[]
  function strip(a,b,l,r,y,tint,depth=.29){
    terrace.push([a,b,l,r,y])
    add((a+b)/2,y-depth/2,(l+r)/2,b-a,depth,r-l,tint)
  }
  const stone='#d3c5ad',rail='#636567'
  strip(14.6,20,-34,-3.5,-H,stone)
  for(const [z,last] of [[-31.75,47.1],[-5.75,43.6]]){
    const run=(last-20)/6
    for(let i=0;i<6;i++){
      const x=20+i*run
      for(let j=0;j<5;j++){
        const y=-H+(i*5+j+1)*H/30
        strip(x+j*.39,x+(j+1)*.39,z-2.25,z+2.25,y,j%2?'#c8b69b':stone)
        add(x+j*.39+.035,y+.008,z,.07,.016,4.5,'#ede0cc',false)
      }
      const top=-H+(i+1)*H/6
      strip(x+1.95,x+run,z-2.25,z+2.25,top,stone)
      for(const side of [-1,1]){
        const sideZ=z+side*2.11
        for(const off of [.05,1.91,run-.06]){
          const h=off<1?top-4*H/30:top
          add(x+off,h+.48,sideZ,.05,.96,.05,rail)
        }
        add(x+(run+1.95)/2,top+.94,sideZ,run-1.95,.056,.05,rail,false)
      }
    }
  }
  strip(43.6,47.1,-8,-3.5,0,stone)
  // Treads of the central lawn are seat ledges, with narrow stone risers.
  for(let j=0;j<6;j++){
    const a=20+j*4.15,h=-H+(j+1)*H/6
    strip(a,a+4.15,-29.5,-8,h,j%2?'#71834b':'#819055',.84)
    add(a+.18,h-.4,-18.75,.36,.82,21.5,stone)
    for(const z of [-29.34,-8.16])add(a+2.075,h-.38,z,4.15,.81,.3,stone)
    for(let k=0;k<4;k++)add(a+.85+k*.86,h+.004,-18.75,.78,.009,20.96,
      (j+k)%2?'#75894d':'#809456',false)
  }
  strip(44.9,47.1,-29.5,-8,0,stone)
  for(const z of [-34,-3.5]){
    add(29.75,-H/2,z,30.3,H,.23,stone)
    add(29.75,.11,z,30.3,.22,.47,sand)
    for(let k=0;k<=18;k++)add(14.75+k*1.66,.63,z,.055,.98,.055,rail,false)
    for(const h of [.46,1.12])add(29.75,h,z,30.3,.05,.055,rail,false)
    add(29.75,.56,z,30.3,1.12,.1,null)
  }
  for(const z of [-31.5,-15.25]){
    const x=17.23
    add(x,-H+1.38,z,.075,2.76,.075,rail)
    add(x,-H+.75,z,1.35,.09,1.35,'#d1d2cd')
    for(const k of [-1,1]){
      add(x+k*1.16,-H+.46,z,.56,.11,.58,iron)
      add(x+k*1.4,-H+.74,z,.08,.53,.58,iron)
      add(x+k*1.16,-H+.21,z,.11,.42,.11,iron)
      chairs.push([x+k*1.16,z,-H,k<0?Math.PI/2:-Math.PI/2,.56,.515])
    }
  }
  add(15.28,.025,-23.5,1.36,.21,8.15,red)
  for(const h of [.28,.59,.88,1.15])add(15.94,h,-23.5,.055,.043,8.15,rail,false)
  for(let j=0;j<=8;j++)add(15.94,.62,-27.55+j*1.01,.07,1.09,.07,rail,false)
  // The lower wall returns into the rotunda under the side wings.
  for(const z of [-31.5,-10.75])add(14.58,-H/2,z,.2,H,z< -30?5:14.5,sand)
  // The open F1 passage is the roof of the B corridor. Only the upper
  // storeys have a glazed connection on this axis.
  floor(plans[1],-6.4,6.4,-10,0)
  for(const {x,z,y} of flights)for(let j=0;j<26;j++){
    const t=8/26,h=y+(j+1)*H/26
    add(x,h-.11,z+(j+.5)*t,3,.22,t,wood)
  }
  for(const sign of [-1,1]){
    add(sign*5.3,4.3,-37.68,.64,.25,1.52,red,false)
    add(sign*6.6,6.73,-37.12,.66,13.48,.52,sand)
  }
  add(0,3.17,-37.5,10.9,.41,1.3,red,false)
  for(let j=-6;j<=6;j++)add(j*.77,3.93,-38.08,.055,1.06,.06,iron,false)
  add(0,4.44,-38.08,9.32,.08,.09,iron,false)
  for(const y of [H,2*H,3*H]){
    for(let j=0;j<oct.length;j++){
      const [a,b]=oct[j],[q,r]=oct[(j+1)%8]
      if(j===4&&y!==3*H)continue
      add((a+q)/2,y-.11,(b+r)/2,Math.hypot(q-a,r-b),.26,.42,sand,false,Math.atan2(b-r,q-a))
    }
    for(const z of [0,31])add(-5,y-.11,z,72,.3,.43,sand,false)
  }
  // Room plate data is retained independently of rendering and map scale.
  const door=exits.find(e=>e.primary)
  // The two inward-facing thresholds meet across the level F1 passage.
  // Perimeter approaches alone transition onto the surrounding terrain.
  const aprons=exits.filter(e=>e.primary||Math.abs(local(e.x,e.z)[0])>30)
  function paving(e,x,z){
    const d=(x-e.x)*Math.sin(e.normal)+(z-e.z)*Math.cos(e.normal)
    return datum+(terrain(x,z)+.025-datum)*Math.min(1,Math.max(0,d/3))
  }
  let terrain,datum,base,offset,car,hit,platforms=[]
  const onWing=(x,z)=>x>=-41&&x<=31&&z>=0&&z<=31
  const onFloor=(x,z,i)=>onWing(x,z)||i===0&&x>=11&&x<=14.6&&z>=-29&&z<=-18||(i===0?x>=-36&&x<=11&&z>=-45&&z<=0:
    inside(x,z,oct)||i!==1&&Math.abs(x)<=6.4&&z>=-10&&z<=0)
  const feet=()=>G.player?.pos?G.player.pos.y-base:0
  const level=y=>Math.max(0,Math.min(3,Math.round(y/H)+1))
  function height(x,z,h){
    if(court(x,z)){
      const t=terrace.find(([a,b,l,r])=>x>=a&&x<=b&&z>=l&&z<=r)
      if(t)return t[4]
    }
    const lift=car?.surface(x,z,null,h)
    if(lift!=null)return lift
    for(const b of banks)if(Math.abs(x-b.x)<1.4&&z>b.z&&z<b.z+2.5)return
    for(const [a,d] of stairs)if(Math.abs(x-a)<1.5&&z>=d&&z<d+8){
      const rise=(1+Math.floor((z-d)*26/8))*H/26
      const y=Math.max(-1,Math.min(1,Math.round((h-rise)/H)))*H+rise
      if(Math.abs(h-y)<2.4)return y
    }
    const i=level(h)
    if(onFloor(x,z,i)||i===1&&Math.abs(x)<=6.4&&z>=-10&&z<=0)return plans[i].y
  }
  function move(p){
    const m=p.dir*(.64+1.32*p.t),x=p.x+p.C*m,z=p.z-p.S*m
    p.a=x;p.b=z
    p.group?.position.set(x,p.y,z)
    if(p.hit){
      const [u,v]=world(x,z)
      p.hit.x=offset.x+u;p.hit.z=offset.z+v
    }
  }
  const art={id,entryId:door.id,door,approach:8,pitch:-.11,splitContact:()=>true,wall(){},
    components:[...panes.map((_,k)=>({id:id+'/glass/'+k,glass:true,lightSource:false})),
      ...leaves.map(p=>({id:p.key,glass:true,lightSource:false})),
      ...['stone','deck','timber','frame','iron','tile','planting','umbrellas','court','terrace','rails'].map(part=>({id:id+'/'+part,glass:false,lightSource:false}))],
    tickEntry(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz),h=feet(),dt=Math.min(.08,G.time.dt||0)
      car?.tick(x,z,h,true)
      for(const p of platforms){
        const y=car?.surface(p.b.x,p.b.z+1)
        if(y!=null){p.box.top=base+y;p.box.lo=base+y-.17}
      }
      for(const p of leaves){
        const a=(x-p.x)*p.C-(z-p.z)*p.S,d=(x-p.x)*p.S+(z-p.z)*p.C
        const open=Math.abs(d)<3.1&&Math.abs(a)<2.65&&Math.abs(h-p.y)<1.8
        const t=Math.max(0,Math.min(1,p.t+dt*(open?2.8:-1.8)))
        if(t===p.t)continue
        if(t<p.t&&Math.abs(d)<.46&&Math.abs(h-p.y)<2.7&&p.dir*a>Math.min(t,p.t)*1.32-.41&&p.dir*a<1.7+Math.max(t,p.t)*1.32)continue
        p.t=t;move(p)
      }
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(x< -44||x>48||z< -46||z>32)return
      const y=height(x,z,feet())
      if(y!=null)return datum+y
      for(const d of aprons){
        const a=(px-d.x)*Math.sin(d.normal)+(pz-d.z)*Math.cos(d.normal)
        if(a>=0&&a<=3&&Math.abs((px-d.x)*Math.cos(d.normal)-(pz-d.z)*Math.sin(d.normal))<2.15)
          return paving(d,px,pz)
      }
    },
    blockedAt(px,pz){
      if(base==null)return false
      const [x,z]=local(px,pz)
      if(x< -42||x>48||z< -46||z>32)return false
      const h=height(x,z,feet())
      if(h==null)return false
      if(leaves.some(p=>Math.abs(h-p.y)<1.7&&Math.abs((x-p.a)*p.C-(z-p.b)*p.S)<.64&&Math.abs((x-p.a)*p.S+(z-p.b)*p.C)<.05))return true
      return blocks.some(p=>{
        if(p.y+p.h/2<=h+.095||p.y-p.h/2>=h+1.94)return false
        const C=Math.cos(p.r),S=Math.sin(p.r)
        return Math.abs((x-p.x)*C-(z-p.z)*S)<p.w/2&&Math.abs((x-p.x)*S+(z-p.z)*C)<p.d/2
      })
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),h=y+terrain(door.x,door.z)-datum
      const ride=car?.ridingFrom(x,z),i=level(ride?.y??h),plan=plans[i]
      if(!onFloor(x,z,i)||!ride&&Math.abs(h-plan.y)>H*.51)return
      const rooms=plan.rooms.filter(r=>inside(x,z,r.visitRings[0]))
      const room=rooms.sort((a,b)=>a.w*a.d-b.w*b.d)[0]
      return {id:plan.id,name,x,z,plans,room:ride?'Elevator':room?.name??name,
        planAngle:-yaw,outline:true,obstacles,liftStops:()=>car?.stops()??[]}
    },
    interior(b,kit){
      terrain=kit.ground;offset=kit.offset;datum=b.base+.14
      if(!offset||!kit.store)return
      base=datum+offset.y
      obstacles.length=0
      hit=(x,z,w,d,lo,hi,r=0,extra={})=>{
        const [u,v]=world(x,z)
        return kit.store.add(kit.solid(u+offset.x,v+offset.z,w/2,d/2,yaw+r,base+lo,base+hi,'smooth',{noGrip:true,...extra}))
      }
      for(const e of aprons){
        const [x,z]=local(e.x+1.5*Math.sin(e.normal),e.z+1.5*Math.cos(e.normal))
        hit(x,z,4.3,3,-2,1.6,e.normal-yaw,{
          sampleTop:(a,d)=>offset.y+paving(e,a-offset.x,d-offset.z)
        })
      }
      for(const p of blocks){
        hit(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2,p.r)
        if(p.h>.3&&Math.abs(p.r)<.01)obstacles.push([p.x,p.y-p.h/2,p.z,p.w,p.h,p.d])
      }
      for(const p of leaves){
        p.hit=hit(p.x,p.z,1.28,.08,p.y,p.y+2.83,p.r,{sweepRadius:2.7})
        move(p)
      }
    },
    drawElevation(b,{i,box,T,parent,quad,tri,signs}){
      if(i!==0)return true
      const [u,v]=world(0,0),y=b.base+.14
      const put=(x,h,z,w,t,d,tint,r=0)=>{
        const [a,l]=world(x,z)
        box(a,y+h,l,w,t,d,yaw+r,tint)
      }
      for(const p of pieces)put(p.x,p.y,p.z,p.w,p.h,p.d,p.tint,p.r)
      for(const d of exits)b.doors.push({...d,y:y+d.rise})
      const pt=(x,z,h)=>{const [a,d]=world(x,z);return [a,y+h,d]}
      // A shallow hipped tile roof over the southern classroom wing.
      const roof=3*H
      for(const [z,k] of [[-.84,1],[31.84,-1]]){
        const a=pt(-41.8,z,roof),d=pt(31.8,z,roof),e=pt(16,15.5,roof+2.14),g=pt(-26,15.5,roof+2.14)
        quad(a,d,e,g,k>0?'#ad553f':'#c26c4a')
        for(let j=0;j<145;j++){
          const x=-41.8+j*.5
          quad(pt(x,z,roof+.016),pt(x+.06,z,roof+.016),pt(-26+42*(j+.12)/145,15.5,roof+2.156),
            pt(-26+42*j/145,15.5,roof+2.156),'#df9167')
        }
      }
      for(const [x,a] of [[-41.8,-26],[31.8,16]])tri(pt(x,-.84,roof),pt(x,31.84,roof),pt(a,15.5,roof+2.14),'#a74d3a')
      if(terrain)for(const e of aprons){
        const n=Math.sin(e.normal),a=Math.cos(e.normal)
        const at=(x,z)=>{
          const X=e.x+a*x+n*z,Z=e.z-n*x+a*z
          return [X,paving(e,X,Z),Z]
        }
        for(let j=0;j<8;j++){
          const l=3*j/8,r=l+.375
          quad(at(-2.15,l),at(-2.15,r),at(2.15,r),at(2.15,l),j%2?'#ccbfa8':'#d2c5ac')
        }
      }
      if(terrain&&hit){
        // Continuous limestone caps and slatted seats around mapped
        // planting islands. Offsets and flower clusters are photo estimates.
        for(const [j,[x,z,r]] of beds.entries()){
          const count=40
          const edge=(k,R,h)=>{
            const t=k*2*Math.PI/count,[a,b]=world(x+R*Math.cos(t),z+R*Math.sin(t))
            return [a,terrain(a,b)+h,b]
          }
          for(let k=0;k<count;k++){
            const t=(k+.5)*2*Math.PI/count
            const a=x+r*Math.cos(t),d=z+r*Math.sin(t)
            const height=terrain(...world(a,d))-y
            quad(edge(k,r+.15,.055),edge(k,r+.15,.25),edge(k+1,r+.15,.25),edge(k+1,r+.15,.055),stone)
            quad(edge(k,r+.15,.25),edge(k,r-.15,.25),edge(k+1,r-.15,.25),edge(k+1,r+.15,.25),sand)
            quad(edge(k,r-.15,.25),edge(k,r-.15,.045),edge(k+1,r-.15,.045),edge(k+1,r-.15,.25),stone)
            hit(a,d,.31,2*r*Math.sin(Math.PI/count),height-.06,height+.25,-t)
            const mid=edge(k+.5,r-.9,.43)
            tri(edge(k,r-.15,.105),mid,edge(k+1,r-.15,.105),k%3?'#596e35':'#748342')
            tri(edge(k,r-1.8,.09),edge(k+1,r-1.8,.09),mid,'#637640')
            if(j===2||j===1)for(const ds of [.43,.82]){
              const u=x+(r-ds)*Math.cos(t),v=z+(r-ds)*Math.sin(t)
              put(u,height+.43,v,.24,.25,.32,k%3?'#af3547':'#d65866',-t)
            }
          }
          if(j===1||j===2)continue
          for(const side of [-1,1]){
            const a=x+side*(r+1.1),b=z,q=side*Math.PI/2
            const h=terrain(...world(a,b))-y+.09
            for(const k of [-1,1]){
              put(a,h+.24,b+k*.88,.41,.47,.1,wood)
              put(a-side*.24,h+.68,b+k*.88,.08,.82,.1,wood)
            }
            for(let k=-2;k<=2;k++)put(a+k*.1,h+.48,b,.087,.09,2.47,wood)
            for(const k of [0,1,2])put(a-side*.23,h+.68+k*.133,b,.065,.1,2.47,wood)
            hit(a,b,.54,2.45,h,h+.53)
            hit(a-side*.23,b,.08,2.45,h+.53,h+1.06)
            const [X,Z]=world(a,b)
            addBench(parent,new T.Matrix4().makeRotationY(yaw+q)
              .scale(new T.Vector3(2.47/2.78,.525/.52,1)).setPosition(X,y+h,Z),offset)
          }
        }
        for(const [x,z,h,q,w,t] of chairs){
          const [a,d]=world(x,z)
          addBench(parent,new T.Matrix4().makeRotationY(yaw+q)
            .scale(new T.Vector3(w/2.78,t/.52,1)).setPosition(a,y+h,d),offset)
          if(q<0)continue
          const top=pt(17.23,z,-H+3)
          const rim=j=>pt(17.23+1.72*Math.cos(j*Math.PI/4),z+1.72*Math.sin(j*Math.PI/4),-H+2.39)
          for(let j=0;j<8;j++)tri(rim(j),top,rim(j+1),j%2?'#f2ede1':'#e1daca')
        }
        for(const [z,last] of [[-31.75,47.1],[-5.75,43.6]]){
          for(let j=0;j<6;j++)for(const side of [-1,1]){
            const a=20+j*(last-20)/6,d=z+side*2.11,h=-H+j*H/6
            const low=pt(a,d,h+.94),high=pt(a+1.95,d,h+H/6+.94)
            quad(low,high,[high[0],high[1]+.06,high[2]],[low[0],low[1]+.06,low[2]],rail)
          }
        }
        // Pale masonry reveal inside each recessed head of the rotunda.
        for(let j=0;j<12;j++){
          const arc=k=>pt(-4.82+k*9.64/12,-37.18,2*H+2.96+.66*Math.sin(k*Math.PI/12))
          const a=arc(j),b=arc(j+1)
          quad(a,b,[b[0],y+3*H-.22,b[2]],[a[0],y+3*H-.22,a[2]],j%3?sand:stone)
        }
      }
      const [sx,sz]=world(0,-38.21)
      signs?.push({name:'HUANG ENGINEERING CENTER',engraved:true,letterHeight:.18,plaque:.34,
        theme:{tint:iron},front:{a:sx,c:sz,nx:-s,nz:-c,l:10}})
      if(offset){
        // End seats beside the central aisle. Preserve the player's approach
        // on standing, with the common indoor seat owner and mount lifetime.
        const room={get inside(){
          const p=G.player?.pos
          if(!p||base==null||Math.abs(p.y-base+H)>1.15)return false
          const [x,z]=local(p.x-offset.x,p.z-offset.z)
          return x> -36&&x< -16&&z> -29&&z< -11
        }}
        for(let j=0;j<15;j++)for(const k of [9,10]){
          const [a,d]=world(-31+j*.92,-27.8+k*.71+(k>=10?2:0))
          addBench(parent,new T.Matrix4().makeRotationY(yaw-Math.PI/2)
            .scale(new T.Vector3(.56/2.78,.535/.52,1)).setPosition(a,y-H,d),offset,room)
        }
      }
      const root=new T.Group()
      root.position.set(u,y,v);root.rotation.y=yaw;parent.add(root)
      const unit=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:'#94bcc7',opacity:.31,transparent:true,depthWrite:false})
      const metal=new T.MeshLambertMaterial({color:iron}),pose=new T.Object3D()
      const batch=new T.InstancedMesh(unit,glass,panes.length)
      batch.userData.glass=true;batch.userData.lightSource=false
      batch.userData.components=panes.map((p,k)=>{
        pose.position.set(p.x,p.y,p.z);pose.rotation.y=p.r;pose.scale.set(p.w,p.h,p.d);pose.updateMatrix()
        batch.setMatrixAt(k,pose.matrix)
        return {...art.components[k],instance:k}
      })
      root.add(batch)
      for(const p of leaves){
        const g=p.group=new T.Group()
        g.rotation.y=p.r;root.add(g);move(p)
        const panel=(x,h,w,t,m,part)=>{
          const mesh=new T.Mesh(unit,m)
          mesh.position.set(x,h,0);mesh.scale.set(w,t,m===glass?.035:.08)
          mesh.userData.components=[{id:p.key+'/'+part,glass:m===glass,lightSource:false}]
          g.add(mesh)
        }
        panel(0,1.4,1.22,2.74,glass,'pane')
        for(const k of [-1,1])panel(k*.61,1.41,.06,2.82,metal,'stile'+k)
        for(const h of [.05,1.05,2.77])panel(0,h,1.23,.1,metal,'rail'+h)
      }
      if(!hit)return true
      const release=bindVisitSlab(terrain,parent,[u,v,c,s],[[-41,31,-31,0],[-6.4,6.4,0,37]])
      const eastCut=bindVisitSlab(terrain,parent,[u,v,c,s],[[14.6,47.1,3.5,34],[11,14.6,18,29]])
      car=installLifts({T,root,base,plans,zone(){},box:put,fittedJambs:true,
        wall(x,h,z,w,t,d,color){put(x,h+t/2,z,w,t,d,color);hit(x,z,w,d,h,h+t)},
        liftBanks:banks.map(b=>({id:b.id,name:b.x<0?'Huang west':'Huang rotunda',
          labels:{B:'B · Terrace',1:'1 · Forbes',2:'2 · Library',3:'3 · Mackenzie'},xs:[b.x],z:b.z,dir:-1,levels:['1','B','2','3']}))})
      car.bind((x,z,d=.1)=>hit(x,z,1.56,d,-H-.2,3*H))
      platforms=banks.map(b=>({b,box:hit(b.x,b.z+1.275,2.77,2.53,-.17,0)}))
      const mounted=car
      parent.addEventListener('removed',function detach(){
        parent.removeEventListener('removed',detach)
        release();eastCut();mounted.dispose();batch.dispose();unit.dispose();glass.dispose();metal.dispose()
        if(car===mounted){car=null;base=null;hit=null}
      })
      return true
    }
  }
  return art
}

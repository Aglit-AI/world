// Q5077208 · Charles E. Young Research Library · OFM 4228765350
// North is -Z. The southern projection is a canopy, not another stack bay.
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/YoungLibrary.pdf pp 1–3
// https://commons.wikimedia.org/wiki/File:2019_UCLA_Charles_E._Young_Research_Library.jpg
// https://bruingivingday.ucla.edu/campaigns/young-research-library-fund
// https://www.ioes.ucla.edu/wp-content/uploads/2019/06/Midterm-Presentation-Option-2.pdf p10
// https://www.ala.org/sites/default/files/acrl/content/conferences/confsandpreconfs/2013/papers/Brunner_etal_Transformation.pdf pp 593–594
// https://www.library.ucla.edu/visit/locations/research-library/
// https://guides.library.ucla.edu/universitystudies/books
// Fit and elevations estimated. Upper carrels, plant, archive and roof
// partitions inferred from the two banks and the service core.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {installLifts} from '../libraryLifts.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const name='Charles E. Young Research Library',id='ucla-yrl'
const shell='#e2dcd0',slate='#37434b',wood='#a16b45',metal='#61635e',bronze='#735548'
const west=-35.5,east=37.5,north=-36,south=19.5,axis=16,canopy=33.5
const banks=[-26,11],gate=-8,top=21.6
export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6540)return
  const [cx,cz]=frame.position(34.0749,-118.4415)
  const matches=new Set()
  for(const c of data.cells.values())for(const b of c.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    const r=b.rim?.[0]
    if(!r||b.rim.length!==1)continue
    if([[38,-36.27],[38,19.62],[31.59,33.47],[11.31,33.47],[-35.67,20.12],[-36.17,-36.27]]
      .every(([x,z])=>r.some(([a,b])=>Math.hypot(a-cx-x,b-cz-z)<.8)))matches.add(b)
  }
  if(matches.size!==1)return
  const [b]=matches,art=library(cx,cz)
  Object.assign(b,handmade,{name,height:top,anchor:{x:cx+axis,z:cz+south},
    colour:shell,tile:shell,shape:'flat',pitched:false,unknown:false,campusArt:art})
  if(data.mask){
    const paving=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x-cx,z-cz)||!!paving?.(x,z)
  }
  for(const [x,z,h] of [[7,29,13],[34,26,11],[-8,25,14],[-27,28,15]]){
    const u=x+cx,v=z+cz,c=data.cells.get(Math.floor(u/128)+','+Math.floor(v/128))
    if(c?.trees&&!c.trees.some(([a,b])=>Math.hypot(u-a,v-b)<4))c.trees.push([u,v,'garden',{kind:'tree_round_a',height:h}])
  }
}

function library(cx,cz){
  const door={x:cx+axis,z:cz+south,normal:0,length:3.4,primary:true}
  const obstacles=[],pieces=[],solids=[],decks=[],seats=[],glass=[],lights=[]
  const plans=[['B',-8.4],['A',-4.35],['1',0],['2',5.1],['3',9.45],['4',13.5],['5',17.55],['R',top]].map(([level,y])=>({
    building:id,id:level,floorLabel:level,y,estimated:true,revision:1,partial:true,
    rooms:[],doors:[],windows:[],features:[],furniture:[],footprints:[],obstacles}))
  const [basement,garden,first,second,,,,roof]=plans
  const inside=(x,z)=>x>=west&&x<=east&&z>=north&&z<=south
  const approach=(x,z)=>x>=11.25&&x<=31.25&&z>=south&&z<=canopy+3
  const paved=(x,z)=>inside(x,z)||approach(x,z)
  const add=(x,h,z,w,t,d,c)=>pieces.push([x,h,z,w,t,d,c])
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
    const span=(l,r,t=h,y=0)=>{
      if(r-l<.01||t<=0)return
      const m=(l+r)/2
      block(p,vertical?k:m,vertical?m:k,vertical?.16:r-l,vertical?r-l:.16,t,c,'partition',y)
    }
    let l=a
    for(const [m,w=2] of open){
      span(l,m-w/2)
      p.doors.push(vertical?[k,m,0,w]:[m,k,w,0])
      span(m-w/2,m+w/2,h-2.7,2.7);l=m+w/2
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

  // Floor plates exclude both lift shafts and the stair on every level.
  // No overlapping slab or hidden ceiling over the last tread.
  const stair=[-34.7,-31.6,-29,-18],central=[8,12,-4,5]
  function deck(p){
    let bands=[[west,east,north,south]]
    const cuts=[...banks.map(x=>[x-1.5,x+1.5,gate-2.55,gate])]
    if(p!==basement)cuts.push(stair)
    if(p===first)cuts.push(central)
    for(const [u,v,s,t] of cuts)bands=bands.flatMap(([l,r,a,b])=>{
      if(l>=v||r<=u||a>=t||b<=s)return [[l,r,a,b]]
      const i=Math.max(a,s),j=Math.min(b,t)
      return [[l,r,a,i],[l,r,j,b],[l,u,i,j],[v,r,i,j]].filter(([x,y,z,w])=>y>x&&w>z)
    })
    for(const [l,r,a,b] of bands){
      decks.push({l,r,a,b,y:p.y})
      add((l+r)/2,p.y-.12,(a+b)/2,r-l,.24,b-a,p===roof?shell:p===first?'#a59382':'#958c80')
    }
  }
  function steps(p,q,[l,r,a,b],key){
    const x=(l+r)/2,w=r-l,rise=q.y-p.y,n=Math.ceil(rise/.17)
    const height=z=>p.y+rise*(b-z)/(b-a)
    decks.push({l,r,a,b,y:q.y,lo:p.y-.18,height})
    for(let i=0;i<n;i++){
      const z=a+(b-a)*(i+.5)/n
      add(x,height(z)-.06,z,w,.22,(b-a)/n,i%2?shell:'#b8ae9f')
    }
    for(const plan of [p,q]){
      const upper=plan===q,z=upper?a:b
      plan.doors.push([x,z,w,0])
      plan.features.push({id:key,kind:'stairs',connectionId:id+'-'+key,x,z,name:key==='central'?'Central stair':'West stair',to:[upper?p.id:q.id]})
    }
    if(key==='central'){
      for(const x of [l,r])block(q,x,(a+b)/2,.13,b-a,1.1,metal)
      block(q,x,b,w,.15,1.1,metal)
      for(const x of [l,r])block(p,x,(a+b)/2,.13,b-a,head(p),wood)
      block(p,x,a,w,.15,head(p),wood)
    }
  }
  for(const [n,p] of plans.entries()){
    deck(p)
    room(p,'west-stair','West stair',-34.7,-29,-31.6,-18,'stairs')
    if(n)steps(plans[n-1],p,stair,'west-'+n)
    for(const x of [stair[0],stair[1]])along(p,x,stair[2],stair[3],[],metal,p===roof?1.1:head(p))
    if(p===roof)across(p,stair[3],stair[0],stair[1],[],metal,1.1)
    if(!n)across(p,stair[2],stair[0],stair[1])
    for(const x of banks){
      const key=x<0?'west':'east'
      p.features.push({id:id+'-'+key,kind:'lift',name:(x<0?'West':'East')+' elevator',x,z:gate,liftDir:1,shaftClear:true,to:plans.filter(q=>q!==p).map(q=>q.id)})
      p.doors.push([x,gate,1.56,0])
      p.footprints.push({kind:'partition',points:[[x-1.5,gate],[x+1.5,gate],[x+1.5,gate-2.55],[x-1.5,gate-2.55]]})
    }
    if(p!==roof)for(const x of [-28,-9,3,18,30])for(const z of [-30,-17,-6,8,16])lamps(p,x,z)
  }
  steps(garden,first,central,'central')
  for(const p of [garden,first])room(p,'central','Central stair',8,-4,12,5,'stairs')
  // Ground plan registered to the west and east elevator centres,
  // the reading room frontage and the glass doors below the canopy.
  function suites(p,a,b,ends,names,face,key){
    for(let i=0;i<names.length;i++){
      const l=ends[i],r=ends[i+1],z=(a+b)/2
      room(p,key+i,names[i],l,a,r,b)
      across(p,face,l,r,[[(l+r)/2,2.2]],wood)
      if(i)along(p,l,a,b)
      if(r-l>=5)desk(p,(l+r)/2,z,Math.min(3,r-l-3))
    }
  }
  room(first,'reading','Reading Room · 11720',west,-2,2.5,south)
  across(first,-2,west,2.5,[[-26,3],[-13,3],[-3,3]],wood)
  along(first,2.5,-2,south,[[8,3.5]],wood)
  for(const x of [-32,-29,-26,-23,-20,-17,-14,-11,-8,-5])shelf(first,x,3.5,6)
  for(const x of [-30,-22,-14,-6])for(const z of [10.5,15.3])desk(first,x,z,5,true)
  for(const x of [-26,-13,-3])add(x,3.24,-2,3.3,.53,.32,wood)
  room(first,'street','The Street',west,-8,22,-2,'hall')
  room(first,'lobby','Changing exhibit',2.5,-2,22,south,'hall')
  room(first,'info','Research help',22,-2,east,south)
  room(first,'cafe','Café 451',22,-17,30,-2)
  room(first,'gallery','Exhibit gallery',16,-36,22,-8)
  suites(first,-36,-27,[-30,-21,-14,-7,2,8,15],
    ['Study rooms','Instruction room','Heritage room','Experimental technology','Project room','Seminar room'],-27,'commons-')
  along(first,-30,-36,-27)
  along(first,15,-36,-8,[[-21,3]])
  along(first,-30,-27,-10,[[-18,2.4]])
  room(first,'commons','Research Commons',west,north,15,-8)
  for(const x of [-25,-17,-9,-1,7])for(const z of [-22,-15]){
    // Low, folded orange surrounds and white wings from ACRL figure 3.
    block(first,x,z,3.1,1.36,.86,'#d46931','furniture')
    add(x,.9,z,3.23,.11,1.42,shell)
    for(const s of [-1,1]){
      add(x+s*1.41,1.14,z,.15,.62,1.41,shell)
      add(x+s*.76,.55,z+.89,.52,.61,.47,'#9dac52')
    }
    add(x,1.29,z,.97,.62,.13,slate)
  }
  room(first,'conference','Library Conference Center',22,north,east,-17)
  along(first,22,north,-17,[[-22,3]])
  across(first,-17,22,east,[[26,2.6]])
  for(const z of [-31,-27,-23])for(const x of [26.5,33.5])desk(first,x,z,4)
  block(first,29,-11,1.4,8,1.15,wood,'furniture')
  for(const z of [-14,-10,-6])desk(first,24.6,z,2.25)
  along(first,31,-17,south,[[-10],[3],[14]])
  for(const z of [-3,9])across(first,z,31,east)
  for(const [a,b,label] of [[-17,-3,'Café kitchen'],[-3,9,'Lending services'],[9,south,'Library office']]){
    first.rooms.unshift({id:'office'+a,x:31,z:a,w:6.5,d:b-a,name:label,kind:'room',estimated:true})
    desk(first,34,(a+b)/2,3)
  }
  block(first,24,9,1.57,8,1.09,wood,'furniture')
  add(24,1.15,9,1.7,.12,8.16,shell)
  for(const z of [6,9,12])add(24,1.5,z,.18,.68,.85,slate)
  for(const x of [6,19.7])block(first,x,12,2,1.25,1.12,bronze,'furniture')
  first.features.push({id:'plaza',kind:'exit',name:'South plaza',publicEntry:true,outdoors:true,x:axis,z:south,to:[]})

  // Map of Level A and the second floor, UCLA sustainability study.
  room(garden,'access','Access Services',west,north,-5,-8)
  room(garden,'special','Library Special Collections',west,-2,-5,south)
  room(garden,'garden','Garden Commons',15,-12,east,south)
  room(garden,'digital','Digital collections',15,north,east,-12)
  across(garden,-2,west,-5,[[-21,3]])
  across(garden,-8,west,-28,[[-31,2.2]])
  across(garden,-8,-24.5,-5,[[-13,3]])
  along(garden,-5,north,south,[[-18],[-5,4],[10]])
  along(garden,15,north,south,[[-22],[-5,4],[13,3]])
  across(garden,-12,15,east,[[26]])
  for(const x of [-31,-27,-23,-19,-15,-11])shelf(garden,x,4)
  for(const x of [-28,-19,-10])for(const z of [13,-19,-27])desk(garden,x,z,4,true)
  for(const x of [20,28,34])for(const z of [-29,-20,-8,2,12])desk(garden,x,z,3,true)
  room(garden,'hall','Collections lobby',-5,north,15,south,'hall')
  room(second,'rudolph','Richard C. Rudolph East Asian Library',west,-2,13,south)
  across(second,-2,west,13,[[-26,3],[-3,3]])
  along(second,13,-2,south,[[4,3]])
  for(const x of [-31,-27,-23,-19,-15,-11,-7,-3,1,5,9])shelf(second,x,5,8)
  for(const x of [-29,-20,-11,-2,7])desk(second,x,14,5,true)
  suites(second,north,-13,[-30,-19,-7,8,17,28,east],
    ['Staff lounge','Administration','Human Resources & Business Services','Meeting room','Library offices','Records'],-13,'admin-')
  along(second,-30,north,-13,[[-24,2]])
  suites(second,0,south,[16,23,30,east],['Processing','Cataloging','Acquisitions'],0,'office-')
  along(second,16,0,south)
  for(const p of [basement,...plans.slice(4,7)]){
    const lower=p===basement
    const range={3:'A–E',4:'F–P',5:'PA–Z'}[p.id]
    const title=lower?'Archives':'Book stacks · '+range
    room(p,'north',title,-30,north,23,-12)
    room(p,'south',lower?'Preservation storage':title,west,0,23,south)
    for(const x of [-27,-23,-19,-15,-11,-7,-3,1,5,9,13,17])for(const z of [-28,-17,5])shelf(p,x,z,7.4)
    for(const x of [-31,-24,-17,-10,-3,4,11,18])desk(p,x,15.5,3.1,!lower)
    along(p,23,north,south,[[-18,2.4],[-5,3.4],[8,2.4]])
    for(let i=0;i<6;i++){
      const a=north+i*9.25,b=a+9.25
      const label=lower?['Electrical room','Ventilation plant','Workshop','Receiving','Conservation lab','Service office'][i]:'Faculty carrel '+p.id+'0'+(i+1)
      room(p,'east'+i,label,27,a,east,b)
      if(i)across(p,a,27,east)
      along(p,27,a,b,[[(a+b)/2]])
      desk(p,33,(a+b)/2,3,!lower)
      if(lower&&i<3)block(p,36,(a+b)/2,1.22,5,2.3,metal,'furniture')
    }
    room(p,'east-gallery',lower?'Service corridor':'Carrel gallery',23,north,27,south,'hall')
  }
  for(const p of plans){
    if(p===roof)continue
    for(const x of [-23,14]){
      const z=gate-1.45
      block(p,x,z,2.52,2.7,head(p),wood)
    }
    const x=p===first||p===garden?-.5:19.5
    const a=p===first||p===garden?-24:-11
    if(p===first){
      across(p,-12.2,-22,-15)
      along(p,-15,-12.2,-8)
      along(p,-22,-12.2,-8)
      across(p,-8,-22,-15,[[-18.5]])
      room(p,'wash','Restrooms',-22,-12.2,-15,-8)
      p.rooms.unshift(p.rooms.pop())
      block(p,-18.5,-11.65,2.5,.7,.9,shell,'furniture')
    }else{
      const l=p===garden?-4:17,r=p===garden?4:22
      across(p,a,l,r)
      along(p,l,a,a+5)
      along(p,r,a,a+5)
      across(p,a+5,l,r,[[x,1.8]])
      p.rooms.unshift({id:'wash',name:'Restrooms',x:l,z:a,w:r-l,d:5,kind:'room',estimated:true})
      block(p,x,a+.6,2,.64,.85,shell,'furniture')
    }
    room(p,'hall-'+p.id,'Elevator lobby',west,north,east,south,'hall')
  }
  room(roof,'plant','Mechanical penthouse',-15,-22,17,2)
  along(roof,-15,-22,2,[[-6,2.5]])
  along(roof,17,-22,2,[[-6,2.5]])
  across(roof,-22,-15,17)
  across(roof,2,-15,17,[[1,3]])
  add(1,top+3.66,-10,32.4,.22,24.4,shell)
  for(const x of [-11,-5,1,7])for(const z of [-17,-2]){
    block(roof,x,z,3.7,3.5,2,metal,'furniture')
    for(let k=0;k<5;k++)add(x,top+2.05,z-1.4+k*.7,3.3,.11,.34,slate)
  }
  room(roof,'roof','Roof terrace',west,north,east,south,'hall')
  // The white vertical screen projects beyond the glass. Keep one clear
  // plane per bay span and place metal mullions forward of it.
  for(const p of plans){
    const h=p===roof?1.13:head(p)
    for(const [side,k,l,r] of [[true,west,north,south],[true,east,north,south],[false,north,west,east],[false,south,west,east]]){
      const front=!side&&k===south&&p===first
      const skin=front?k-.36:k
      const panel=(a,b,up,t,d,c)=>{
        const m=(a+b)/2
        add(side?k:m,p.y+up+t/2,side?m:skin,side?d:b-a,t,side?b-a:d,c)
      }
      const glazing=(a,b)=>{
        if(p===roof||p.y<0){
          block(p,side?k:(a+b)/2,side?(a+b)/2:k,side?.2:b-a,side?b-a:.2,h,shell)
          return
        }
        const sill=p===first?.21:.69
        block(p,side?k:(a+b)/2,side?(a+b)/2:k,side?.18:b-a,side?b-a:.18,h,null)
        panel(a,b,0,sill,.32,p===first?bronze:shell)
        panel(a,b,h-.24,.48,.45,shell)
        const m=(a+b)/2
        glass.push([side?k:m,p.y+(h-.24+sill)/2,side?m:skin,side?.052:b-a,h-.24-sill,side?b-a:.052])
        p.windows.push(side?[k,m,0,b-a]:[m,k,b-a,0])
        const count=Math.round((b-a)/(p===first?2.25:1.63))
        for(let n=0;n<=count;n++){
          const x=a+(b-a)*n/count
          panel(x-.083,x+.083,0,h,.56,p===first?bronze:shell)
        }
        if(p!==first)panel(a,b,.94,.095,.26,slate)
      }
      if(front){
        glazing(l,axis-1.7);glazing(axis+1.7,r)
        panel(axis-1.7,axis+1.7,2.94,h-2.7,.9,bronze)
        p.doors.push([axis,south,3.4,0])
      }else glazing(l,r)
    }
  }
  // Portico, stepped forecourt and the planted west edge.
  add(21.25,4.13,26.5,20,.26,14,shell)
  for(const z of [22,26,30,33.25])for(const x of [11.45,18.03,24.61,31.05]){
    if(z===26||z===30)continue
    block(first,x,z,.32,.32,4,shell)
  }
  for(const z of [21.6,25,28.4,31.8])for(const x of [14.7,21.3,27.9])add(x,3.96,z,2,.076,.21,LANTERN)
  for(const x of [11.56,30.96]){
    block(first,x,27,.32,8.7,.8,bronze)
    for(let i=0;i<9;i++)add(x,1.21,23+i,.68,.6,.83,i%2?'#566634':'#607a48')
  }
  for(const x of [12.25,18.25,24.25,30.25])for(let n=0;n<6;n++){
    const z=canopy+n*.5+.25
    obstacles.push([x,-4,z,.075,4.94,.5])
  }
  const tracks=[-1,1].map(s=>({s,rect:[axis+s*.85,0,south,1.7,2.94,.09]}))
  const live=obstacles.concat(tracks.map(t=>t.rect))
  const reviewed=obstacles.concat(tracks.map(t=>[axis+t.s*2.55,0,south,1.7,2.94,.09]))
  let ground,origin,floor,lift,cars=[],last=0,opening=0
  const relative=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  function slide(){
    const now=performance.now(),v=G.player?.pos
    const near=origin&&v&&Math.abs(relative())<2.6&&Math.abs(v.x-origin.x-cx-axis)<2.6&&Math.abs(v.z-origin.z-cz-south)<3.7
    opening=Math.max(0,Math.min(1,opening+(near?1:-1)*Math.min(.08,(now-last)/1000)*3.5))
    last=now
    for(const p of tracks){
      const x=p.rect[0]=axis+p.s*(.85+opening*1.7)
      if(p.group)p.group.position.x=x
      if(p.hit)p.hit.x=origin.x+cx+x
    }
  }
  const grade=(x,z)=>floor+(ground(cx+x,cz+canopy+3)-floor)*Math.max(0,Math.min(1,(z-canopy)/3))
  function surface(x,z,h){
    const ride=lift?.surface(x,z,null,h)
    if(ride!=null)return ride
    let best,delta=Infinity
    for(const d of decks)if(x>=d.l&&x<=d.r&&z>=d.a&&z<=d.b){
      const y=d.height?d.height(z):d.y
      if(Math.abs(h-y)<delta){best=y;delta=Math.abs(h-y)}
    }
    return best
  }
  function mount({T,parent,box,solid,store},ox,oz,y){
    const root=new T.Group();root.position.set(cx,floor,cz);parent.add(root)
    const paint=(x,h,z,w,t,d,c)=>box(cx+x,floor+h,cz+z,w,t,d,0,c)
    const contact=(x,z,w,d,lo,hi)=>store.add(solid(ox+x,oz+z,w/2,d/2,0,y+lo,y+hi,'smooth',{noGrip:true}))
    const api=installLifts({fittedJambs:true,G,T,root,base:y,box:paint,zone(){},plans,
      wall(x,h,z,w,t,d,c){paint(x,h+t/2,z,w,t,d,c);contact(x,z,w,d,h,h+t)},
      liftBanks:banks.map(x=>({id:id+(x<0?'-west':'-east'),xs:[x],z:gate,dir:1,levels:['1','A','B','2','3','4','5','R']}))})
    api.bind((x,z,d)=>contact(x,z,1.56,d,basement.y-.2,top+3.5))
    lift=api
    cars=banks.map(x=>contact(x,gate-1.275,2.78,2.55,-.17,0))
    parent.addEventListener('removed',function retire(){
      parent.removeEventListener('removed',retire)
      if(lift===api){lift=null;cars=[]}
      api.dispose()
    })
  }
  return {id,door,plans,entryId:id+'-south',approach:20,pitch:-.07,paved,
    streetEdges:new Set(),wall(){},splitContact:()=>true,
    components:[{id:'curtain-wall',glass:true,lightSource:false},...lights.map(({position,floorId},i)=>({
      id:'linear-'+i,glass:false,lightSource:true,light:{position,floorId,kind:'pendant',control:'always',color:'#ffe4ba',groupId:id}}))],
    roof(b,cap){
      const y=(floor??b.base)+top
      return {clipped:true,ownsDeck:true,contactBounds:{underside:y-.24,top:y},
        height(X,Z){
          const x=X-cx,z=Z-cz
          if(!inside(x,z)||x>=stair[0]&&x<=stair[1]&&z>=stair[2]&&z<=stair[3]||
            banks.some(a=>Math.abs(x-a)<=1.5&&z<=gate&&z>=gate-2.55))return y-5
          return y
        }}
    },
    tickEntry(X,Z){
      slide()
      if(!lift||!origin)return
      lift.tick(X-cx,Z-cz,relative(),true)
      banks.forEach((x,i)=>{
        const h=lift.surface(x,gate-1.27)
        if(h!=null){cars[i].top=origin.y+floor+h;cars[i].lo=cars[i].top-.17}
      })
    },
    walkAt(X,Z){
      if(floor==null)return
      const x=X-cx,z=Z-cz
      if(!paved(x,z))return
      slide()
      if(approach(x,z))return grade(x,z)
      const y=surface(x,z,relative())
      if(y!=null)return floor+y
    },
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz,h=relative()
      if(x<west-.5||x>east+.5||z<north-.5||z>canopy+3)return false
      slide()
      return live.some(([a,y,b,w,t,d])=>h<y+t&&h+1.8>y&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    mapAt(X,Z,height){
      if(floor==null)return
      const x=X-cx,z=Z-cz
      if(!inside(x,z))return
      const h=height+ground(door.x,door.z)-floor,y=surface(x,z,h)
      if(y==null||h<y-.5||h>y+2.6)return
      const p=lift?.ridingFrom(x,z)??plans.reduce((a,b)=>Math.abs(y-b.y)<Math.abs(y-a.y)?b:a)
      const q=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {name,plans,id:p.id,x,z,room:q?.name||'Elevator lobby',planAngle:0,obstacles:live,
        liftStops:lift?.stops,outline:true,reviewObstacles:()=>tracks.every(t=>t.hit&&t.group)?reviewed:live}
    },
    interior(b,kit){
      const {ground:g,store,offset,solid}=kit
      ground=g;origin=offset
      floor=Math.max(g(cx+axis,cz+south)+.2,...[12,21,30].map(x=>g(cx+x,cz+canopy+3)+.55))
      if(!store)return
      const ox=offset.x+cx,oz=offset.z+cz,y=offset.y+floor
      mount(kit,ox,oz,y)
      for(const x of [12.25,18.25,24.25,30.25])for(let n=0;n<6;n++){
        const z=canopy+n*.5+.25,h=offset.y+grade(x,z)
        store.add(solid(ox+x,oz+z,.038,.25,0,h-.1,h+.97,'smooth',{noGrip:true}))
      }
      for(const [x,h,z,w,t,d] of solids)store.add(solid(ox+x,oz+z,w/2,d/2,0,y+h,y+h+t,'smooth',{noGrip:true}))
      for(const p of decks)store.add(solid(ox+(p.l+p.r)/2,oz+(p.a+p.b)/2,(p.r-p.l)/2,(p.b-p.a)/2,0,
        y+(p.lo??p.y-.24),y+p.y,'roof',p.height?{sampleTop:(X,Z)=>y+p.height(Z-oz)}:{}))
      for(const t of tracks)t.hit=store.add(solid(ox+t.rect[0],oz+south,.85,.045,0,y,y+2.94,'smooth',{noGrip:true,sweepRadius:2}))
      store.add(solid(ox+axis,oz+south,1.7,.13,0,y+2.94,y+5.1,'smooth',{noGrip:true}))
      store.add(solid(ox+21.25,oz+28,10,8.5,0,-Infinity,y,'roof',{sampleTop:(X,Z)=>offset.y+grade(X-ox,Z-oz)}))
      store.add(solid(ox+21.25,oz+26.5,10,7,0,y+4,y+4.26,'roof'))
      store.add(solid(ox+1,oz-10,16.2,12.2,0,y+top+3.55,y+top+3.77,'roof'))
    },
    drawElevation(b,{i,box,T,parent}){
      if(i!==0)return true
      const y=floor??b.base
      b.doors.push({...door,y})
      for(const [x,h,z,w,t,d,c] of pieces)box(cx+x,y+h,cz+z,w,t,d,0,c)
      if(ground){
        bindVisitSlab(ground,parent,[cx,cz,1,0],[[west,east,-south,-north],[11.25,31.25,-canopy-3,-south]])
        box(cx+21.25,y-.15,cz+26.5,20,.3,14,0,shell)
        for(let i=0;i<6;i++)for(let j=0;j<10;j++){
          const x=12.25+j*2,z=canopy+i*.5+.25,h=grade(x,z)
          box(cx+x,h-.45,cz+z,2,.9,.5,0,i%2?shell:'#c2b9aa')
          if([0,3,6,9].includes(j)){
            box(cx+x,h+.93,cz+z,.07,.07,.51,0,metal)
            if(i===0||i===5)box(cx+x,h+.45,cz+z,.07,.95,.07,0,metal)
          }
        }
      }
      const root=new T.Group();root.position.set(cx,y,cz);parent.add(root)
      const panel=new T.BoxGeometry()
      const glazing=new T.MeshStandardMaterial({color:0x78949d,roughness:.26,transparent:true,opacity:.42,depthWrite:false})
      const frame=new T.MeshStandardMaterial({color:bronze})
      function mesh(group,x,h,z,w,t,d,mat){
        const m=new T.Mesh(panel,mat)
        m.scale.set(w,t,d);m.position.set(x,h,z);group.add(m)
        m.userData.glass=mat===glazing;m.userData.lightSource=false
        return m
      }
      for(const dims of glass)mesh(root,...dims,glazing)
      for(const p of tracks){
        const group=p.group=new T.Group()
        root.add(group);group.position.set(p.rect[0],0,south)
        mesh(group,0,1.47,0,1.62,2.86,.05,glazing).onBeforeRender=slide
        for(const s of [-1,1])mesh(group,s*.814,1.47,0,.072,2.94,.09,frame)
        for(const h of [.08,1,2.88])mesh(group,0,h,0,1.62,.11,.09,frame)
      }
      if(origin)for(const [x,h,z] of seats)addBench(parent,new T.Matrix4().makeRotationY(Math.PI)
        .scale(new T.Vector3(1.45/2.78,1,1)).setPosition(cx+x,y+h,cz+z),origin)
      return true
    }}
}

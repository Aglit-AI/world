// map-ref: q7864026-fowler-main
// UCLA Fowler Museum, Q7864026. Public route study 2026-12-28.
// 2020-10-28 UC seismic report p5: aerial, entry elevation and survey origin.
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/FOWLERMUSM.pdf#page=5
// https://fowler.ucla.edu/wp-content/uploads/2025/09/Fowler-Map-Card-scaled.jpeg
// https://fowler.ucla.edu/visit/ Wilson Plaza ramp to lobby and main exhibition floor.
// https://wp.dailybruin.com/images/2021/07/web.news_.fowlerreopening.JJ_.jpg
// https://onthegrid.city/imager/s3_amazonaws_com/onthegrid.city/assets/grid/los-angeles/westwood/fowler-museum/2016-03-05-01.03.08_299006722e285f47655d17d1c9136337.jpg
// https://fowler.ucla.edu/wp-content/uploads/2023/07/Courtyard-1-scaled.jpg
// https://fowler.ucla.edu/wp-content/uploads/2023/07/Courtyard-2-scaled.jpg
// https://fowler.ucla.edu/venue-rental/ Davis Courtyard, not the private Goldenberg Terrace.
// High confidence exterior, court, plaza path. OpenFreeMap 20261220, OSM contributors.
// No dimensioned interior sheet. West circulation, bay choice, fixtures, hinge
// motion and furniture placement estimated. Additional storeys fitted from the reported building count.
import {installLifts,liftMounts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q7864026',name='Fowler Museum at UCLA'
const brick='#a25d49',sand='#e1caa4',cream='#f3ead8',metal='#424d4d',oak='#835439'
const sides=[-1,1]

export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6540)return
  const [cx,cz]=frame.position(34.07293982,-118.44317091)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim.length!==2||b.rim[0].length!==20||b.rim[1].length!==4)continue
    const [outer,hole]=b.rim.map(r=>r.map(([x,z])=>[x-cx,z-cz]))
    const near=([x,z],u,v)=>Math.hypot(x-u,z-v)<.6
    if(!near(outer[6],-19.61,16.09)||!near(outer[7],-19.11,8.18)||
      !near(outer[8],-35.93,8.18)||!near(hole[1],-6.25,-5.67)||!near(hole[3],6.11,6.69))continue
    const art=museum(cx,cz,outer,hole)
    Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',pitched:false,
      unknown:false,colour:brick,tile:'#ae705d'})
    return
  }
}

function museum(cx,cz,outer,hole){
  const [left,north]=hole[1],[right,south]=hole[3]
  const [west,start]=outer[8],end=outer[6][1],mid=(north+south)/2,axis=(left+right)/2
  const entry=start+2.07,front=outer[7][0]+(outer[6][0]-outer[7][0])*(entry-start)/(end-start)
  const door={x:cx+front,z:cz+entry,length:2,primary:true,normal:-Math.PI/2}
  const rooms=[],doors=[],features=[],footprints=[],obstacles=[],pieces=[],hits=[],glass=[],lights=[],leaves=[]
  const plan={building:id,id:'G',floorLabel:'Exhibitions · Level 2',revision:4,y:0,estimated:true,
    partial:true,rooms,doors,features,footprints,furniture:[],windows:[],obstacles,source:'https://fowler.ucla.edu/visit/'}
  const plans=[plan],join=-12.2
  function space(key,label,x,z,u,v,kind='hall'){
    rooms.push({id:key,name:label,x,z,w:u-x,d:v-z,kind,estimated:true})
  }
  space('lobby','Fowler Lobby',front,start,join,end)
  // Arnold C. Savrann / John Carl Warnecke & Associates, proposed
  // second floor, Progressive Architecture, May 1988 p89 (PDF p93).
  // https://www.usmodernist.org/PA/PA-1988-05.pdf#page=93
  // North points left on the sheet. Register the 4 courtyard corners
  // and the west entry to 20261227 OpenFreeMap 62875863. Gallery axes,
  // circulation and administration follow the design plan. Boundaries,
  // fixture placement and actual present-day room use remain estimates.
  const n=-9.45,e=9.65,s=10.58,back=29.25,edge=24,admin=-22.94
  space('west','West passage',join,north,left,s)
  space('north','North passage',join,n,e,north)
  space('east','East passage',right,north,e,s)
  space('south','South passage',left,south,right,s)
  space('west-gallery','West Gallery',-35.35,-16.95,join,start,'room')
  space('north-gallery','North Gallery',-12.2,-32.25,e,n,'room')
  space('north-hall','Gallery vestibule',-17.1,-32.25,join,-16.95)
  space('east-gallery','East Gallery',e,north,edge,south,'room')
  space('east-hall','Exhibition hall',e,south,edge,s)
  space('south-gallery','South Gallery',left,s,edge,back,'room')
  space('south-bay','South Gallery · West bay',join,20.8,left,back,'room')
  space('store','Museum Store',join,s,left,20.8,'room')
  space('office-hall','Administration',e,-12.2,edge,north)
  space('office-cross','Office passage',15.5,admin,18.1,-12.2)
  for(const [i,label] of ['Director’s office','Museum office','Meeting room'].entries())
    space('admin-'+i,label,e,admin+3.58*i,15.5,admin+3.58*(i+1),'room')
  space('work','Staff workroom',18.1,admin,edge,-17.5,'room')
  space('archive','Archive',18.1,-17.5,edge,-12.2,'room')

  space('davis','Elizabeth and W. Thomas Davis Courtyard',left,north,right,south,'room')
  features.push({id:'wilson',name:'Wilson Plaza',kind:'exit',x:front,z:entry,to:[],outdoors:true,publicEntry:true},
    {id:'desk',name:'Reception',kind:'service',x:join-1.4,z:13,to:[],estimated:true})
  function add(x,z,y,w,h,d,color,kind){
    const p={x,z,y,w,h,d,color}
    if(color==='glass')glass.push(p)
    else pieces.push(p)
    if(!kind)return
    hits.push(p)
    if(kind==='slab'||y-h/2>1.85)return
    obstacles.push([x,y-h/2,z,w,h,d])
    footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  function partition(x,z,w,d,h=4.5,color=cream){
    add(x,z,h/2,w,h,d,color,'partition')
  }
  // UCLA KPFF survey pp5–7 counts three above grade plus one basement.
  // https://ioa.ucla.edu/node/567 places Cotsen at grade. The published
  // exhibition plan is on the second level. Other divisions and both
  // returning flights are fitted to this footprint, not surveyed.
  const storey=4.74
  // The slab edge and the level apron meet on survey edge 7. Two 1 m
  // leaves hinge at the clear edges, inside the metal returns.
  const lowerDoor={id:'lower-entrance',x:-27,z:start,width:2,y:-storey,height:2.34}
  const portal=lowerDoor.x
  const stairwells=[
    {id:'north-stairs',name:'North stairs',x:0,z:-25,dir:-1},
    {id:'south-stairs',name:'South stairs',x:2,z:22.45,dir:1}
  ]
  const wellAt=(x,z)=>stairwells.find(q=>Math.abs(x-q.x)<=1.86&&
    (z-q.z)*q.dir>=0&&(z-q.z)*q.dir<=6.3)
  // Four stops share one physical cut. No surveyed shaft position. Place
  // behind the clear aisle east of the south stair, facing the galleries.
  const liftX=11.75,sill=26.55,liftID=id+'-passenger',mounts=liftMounts()
  const shaft=(x,z)=>Math.abs(x-liftX)<1.5&&z>=sill&&z<=sill+2.55
  const cutsAtStairs=stairwells.map(q=>{
    const t=Math.min(q.z,q.z+q.dir*6.3)
    return [q.x-1.86,q.x+1.86,t,t+6.3]
  })
  const elevatorCut=[liftX-1.5,liftX+1.5,sill,sill+2.55]
  // Subtract every opening, including where both cores share a single slab.
  function plate(x,z,w,d,y,color,trim=false){
    const holes=y< -2*storey?[elevatorCut]:[elevatorCut,...cutsAtStairs]
    function emit(a,b,c,e,n){
      if(b-a<=.001||e-c<=.001)return
      if(n===holes.length){
        add((a+b)/2,(c+e)/2,y,b-a,trim ? .004 : .24,e-c,color,trim?undefined:'slab')
        return
      }
      const [l,r,t,u]=holes[n]
      if(l>=b||r<=a||t>=e||u<=c)return emit(a,b,c,e,n+1)
      emit(a,l,c,e,n+1);emit(r,b,c,e,n+1)
      emit(Math.max(a,l),Math.min(b,r),c,t,n+1)
      emit(Math.max(a,l),Math.min(b,r),u,e,n+1)
    }
    emit(x-w/2,x+w/2,z-d/2,z+d/2,0)
  }
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    plate(x,z,r.w,r.d,-.12,r.id==='davis'?'#a79787':'#bd9f7d')
    if(r.id!=='davis')plate(x,z,r.w,r.d,4.62,cream)
    for(let n=1;n<r.d;n++)plate(x,r.z+n,r.w,.016,.002,'#867361',true)
  }
  // Draw only the solids between openings. The map and live contacts
  // share each aperture, including the four axes of the exhibition ring.
  function divide(vertical,c,a,b,...gaps){
    const rect=(mid,length,h,y,color,hit)=>{
      const args=vertical?[c,mid,y,.16,h,length]:[mid,c,y,length,h,.16]
      add(...args,color,hit)
    }
    function wall(to){
      if(to<=a)return
      const mid=(a+to)/2,length=to-a
      rect(mid,length,4.5,2.25,cream,'partition')
      const q=vertical?[c,mid,.2,length]:[mid,c,length,.2]
      add(q[0],q[1],.085,q[2],.17,q[3],oak)
    }
    for(const [at,w] of gaps){
      wall(at-w/2)
      doors.push(vertical?[c,at,0,w]:[at,c,w,0])
      rect(at,w,1.4,3.8,cream,'partition')
      rect(at,w,.08,3.1,metal)
      a=at+w/2
    }
    wall(b)
  }
  const across=(...a)=>divide(false,...a),along=(...a)=>divide(true,...a)
  across(start,-35.35,join)
  along(-35.35,-16.95,start)
  across(-16.95,-35.35,join,[-14.6,2.04])
  along(join,-32.25,start,[-20,2.5],[mid,2.5])
  along(-17.1,-32.25,-16.95)
  across(-32.25,-17.1,e)
  across(n,join,e,[axis,2.54])
  along(e,-32.25,south,[-10.9,1.9],[mid,2.54])
  across(admin,e,edge)
  across(-12.2,e,15.5)
  across(-12.2,18.1,edge)
  along(15.5,admin,-12.2,[-21.15,1.33],[-17.57,1.33],[-13.99,1.33])
  along(18.1,admin,-12.2,[-20.22,1.45],[-14.85,1.45])
  across(admin+3.58,e,15.5)
  across(admin+7.16,e,15.5)
  across(-17.5,18.1,edge)
  across(north,e,edge)
  across(south,e,edge,[18.4,2.54])
  along(edge,admin,back)
  across(s,left,edge,[axis,2.54],[18.4,2.54])
  across(back,join,edge)
  along(join,end,back)
  along(left,s,20.8)
  across(20.8,join,left)
  across(s,join,left,[-8.94,2.14])
  across(end,front,join)
  along(join,start,end,[entry,2.46])
  features.push({id:'museum-store',name:'Museum Store',kind:'service',x:-9.1,z:12.6,to:[]})
  // https://fowler.ucla.edu/wp-content/uploads/2023/07/4N3A9515-scaled.jpg
  // White stepped plinths, stud rails, pale gallery walls. Avoid assigning
  // collection items to unverified rooms or recreating temporary exhibits.
  function casework(x,z,w,d){
    add(x,z,.39,w,.78,d,'#e4dfd4','furniture')
    add(x,z,.81,w+.035,.06,d+.035,'#fffdf6')
    add(x,z,1.23,w-.06,.78,d-.06,'glass','furniture')
    for(const a of sides)for(const b of sides)
      add(x+a*(w/2-.04),z+b*(d/2-.04),1.23,.025,.81,.025,metal)
    plan.furniture.push([x,z,w,d])
  }
  for(const a of [-30,-21])for(const b of [-12,-5,4.3])casework(a,b,3.4,1.25)
  for(const a of [-7.4,4.9])for(const b of [-27.8,-18.6,-13])casework(a,b,1.3,2.5)
  for(const a of [13.25,20.52])for(const b of [-3.2,4.2])casework(a,b,2.18,1.04)
  for(const a of [-2.65,6.3,14.7,21.2])for(const b of [15.35,24.45])casework(a,b,1.48,2.37)
  // Partition returns retain the long views from the four entrance bays.
  for(const x of [-26,-17])along(x,-9.6,-4.2)
  across(-22,-9.5,-1.94)
  across(-22,1.94,7.45)
  along(16.8,1.98,5.32)
  across(19.84,-4.1,6.7)
  across(19.84,11.3,21.86)
  for(const [x,z,w,d] of [[-11.45,15.53,.72,7],[-6.92,16.26,.67,6.88],
      [10.8,-21.1,1.2,2],[10.8,-17.5,1.2,2],[11.84,-14,2.18,.83],
      [21.3,-20.2,3.25,1.22],[23.27,-14.8,.86,4.04]]){
    add(x,z,.39,w,.78,d,oak,'furniture')
    add(x,z,.805,w+.08,.05,d+.08,sand)
    plan.furniture.push([x,z,w,d])
  }
  for(const x of [-11.45,-6.92])for(const y of [1.1,1.47,1.84]){
    add(x,16,y,.6,.065,6.4,oak)
    for(let j=0;j<19;j++)add(x,13.18+j*.31,y+.16,.385,.26,.265,[brick,oak,sand,metal][j%4])
  }
  for(const r of rooms){
    if(r.id==='davis')continue
    const nx=Math.ceil(r.w/7),nz=Math.ceil(r.d/7)
    for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
      const x=r.x+(a+.5)*r.w/nx,z=r.z+(b+.5)*r.d/nz
      if((Math.abs(x-liftX)<2.5&&z>sill-.5)||stairwells.some(q=>Math.abs(x-q.x)<3&&Math.abs(z-q.z)<6.5))continue
      add(x,z,4.415,1.7,.11,.106,metal)
      for(const k of sides){
        add(x+.63*k,z,4.28,.18,.19,.17,metal)
        add(x+.63*k,z,4.17,.142,.034,.14,LANTERN)
      }
      lights.push([x,4.12,z])
    }
  }
  // Reception beside the clear eastward sight line.
  add(join-1.42,13.66,.51,2.45,1.02,.87,oak,'furniture')
  add(join-1.42,13.66,1.06,2.54,.08,.95,sand)
  for(let i=0;i<14;i++)add(join-2.54+i*.17,13.21,.51,.037,.94,.035,'#573827')
  add(join-1.12,13.72,1.28,.45,.36,.09,metal)
  const seats=[-2.85,3.86]
  for(const z of seats){
    add(join+.8,z,.26,.55,.52,2.14,oak,'furniture')
    for(let i=-2;i<=2;i++)add(join+.8+i*.106,z,.515,.09,.03,2.12,sand)
  }
  // Each glazed pair shares one hinge line with the matching wall break.
  function gate(x,z,lo,hi,outside,cross=false){
    const starts=[pieces.length,glass.length,obstacles.length,footprints.length,plan.windows.length]
    // For the two transverse faces, author in the same hinge frame and
    // transpose once. Hit records reference these exact piece objects.
    gateFrame(x,z,lo,hi,outside,cross)
    if(!cross)return
    const swap=r=>[r[1],r[0],r[3],r[2]]
    for(const p of [...pieces.slice(starts[0]),...glass.slice(starts[1])]){
      const a=p.x,b=p.w
      p.x=p.z;p.z=a;p.w=p.d;p.d=b
    }
    for(const p of obstacles.slice(starts[2])){
      [p[0],p[2],p[3],p[5]]=[p[2],p[0],p[5],p[3]]
    }
    for(const p of footprints.slice(starts[3]))p.points=p.points.map(([a,b])=>[b,a]).reverse()
    for(let i=starts[4];i<plan.windows.length;i++)plan.windows[i]=swap(plan.windows[i])
    doors[doors.length-1]=swap(doors[doors.length-1])
  }
  function gateFrame(x,z,lo,hi,outside,cross){
    doors.push([x,z,0,2])
    const jamb=outside?1.48:1.38
    for(const k of sides){
      add(x,z+k*(1+jamb)/2,1.17,.035,2.34,jamb-1,'glass','partition')
      for(const shift of [1,jamb])partition(x,z+k*shift,.16,.06,2.34,metal)
      // M and route planning show the open pose. Live solids follow the swing.
      const hinge=z+k
      obstacles.push([x+.5,0,hinge,1,2.34,.088])
      footprints.push({kind:'partition',points:[[x,hinge-.044],[x+1,hinge-.044],
        [x+1,hinge+.044],[x,hinge+.044]]})
      leaves.push({x,z,k,turn:0,cross})
    }
    add(x,z,2.39,.19,.1,2*jamb,metal,'partition')
    // Arched transom and alternating stone voussoirs.
    for(let i=0;i<24;i++){
      const u=(i+.5)/12-1,top=2.44+1.3*Math.sqrt(1-u*u),w=jamb/12
      add(x,z+u*jamb,(2.44+top)/2,.035,top-2.44,w,'glass')
      add(x,z+u*jamb,(4.5+top)/2,.29,4.5-top,w,brick)
      add(x,z+u*jamb,top+.09,.37,.18,w,i%4?sand:brick)
    }
    for(const [a,b] of [[lo,z-jamb],[z+jamb,hi]]){
      if(outside)partition(x,(a+b)/2,.36,b-a,4.5,brick)
      else{
        const pitch=(b-a)/2
        for(let i=0;i<2;i++){
          const c=a+(i+.5)*pitch
          for(const k of sides)partition(x,c+k*(pitch-.2)/2,.28,.2,4.5,sand)
          partition(x,c,.3,pitch-.4,.48,brick)
          add(x,c,1.85,.045,2.74,pitch-.4,'glass','partition')
          add(x,c,3.86,.3,1.28,pitch-.4,brick,'partition')
          plan.windows.push([x,c,0,pitch-.4])
        }
      }
    }
  }
  gate(front,entry,start,end,true)
  gate(left,mid,north,south,false)
  gate(right,mid,north,south,false)
  for(const z of [north,south])gate(z,axis,left,right,false,true)
  // Court central basin, tile lip and low fountain. Leave the perimeter open.
  add(axis,mid,.21,3.5,.42,3.5,'#39637b','furniture')
  for(const k of sides){
    add(axis+k*1.64,mid,.47,.22,.1,3.5,sand)
    add(axis,mid+k*1.64,.47,3.06,.1,.22,sand)
  }
  for(const x of [left+1.24,right-1.24])for(const z of [north+1.24,south-1.24]){
    const planter={x,z,y:.43,w:1.18,h:.86,d:1.18}
    hits.push(planter)
    obstacles.push([x,0,z,1.18,.86,1.18])
    plan.furniture.push([x,z,1.18,1.18])
    add(x,z,1.55,.13,1.55,.13,oak,'furniture')
  }
  // 2021 Daily Bruin entry and UCLA Arts oblique view: pale alternating
  // corner courses, paired slots, blue hanging banner and a tiled lip.
  // https://arts.ucla.edu/data/assets/arts/Fowler.jpg
  // https://s3.amazonaws.com/cms.ipressroom.com/173/files/20215/60cd1a192cfac272342b0317_Fowler/Fowler_hero.jpg
  const tx=outer[5][0],tz=(outer[5][1]+outer[4][1])/2
  for(let j=0;j<10;j++)add(west-.025,start-.44,j*.48+.28,.14,.19,.93,sand)
  for(const h of [.29,5.03])add((front+west)/2,start+.02,h,front-west,.22,.13,sand)
  for(const h of [1.04,6.15,10.33])add(tx-.05,tz,h,.22,.23,4.93,sand)
  add(tx-.08,tz,3.65,.15,4.2,3.82,sand)
  for(const side of sides){
    const z=tz+side*.81
    add(tx-.071,z,12.1,.16,3.26,1.44,sand)
    add(tx-.17,z,11.68,.08,2.4,1.14,'#3d342c')
    for(let j=0;j<16;j++){
      const u=(j+.5)/8-1
      add(tx-.17,z+u*.57,12.88,.08,1.2*Math.sqrt(1-u*u),.072,'#3d342c')
    }
  }
  add(tx-.235,tz,8.48,.065,3.67,2.88,'#167b96')
  for(const h of [6.62,10.34])add(tx-.24,tz,h,.11,.092,3.18,metal)
  add(tx-.21,tz,13.83,.47,.23,5.14,'#7a4333')
  for(let j=0;j<24;j++)add(tx-.37,tz-2.45+j*.212,13.96,.32,.14,.135,'#bf704d')
  // Blue tile joints, raised sandstone coping and a cast bronze bowl.
  for(let j=-7;j<=7;j++){
    add(axis+j*.2,mid,.422,.008,.005,3.03,'#5989a2')
    add(axis,mid+j*.2,.422,3.03,.005,.008,'#5989a2')
  }
  function courtDetails({quad,tri},base){
    const point=(x,z,h)=>[cx+x,base+h,cz+z]
    function lathe(x,z,profile,tint){
      const at=([r,h],j)=>point(x+r*Math.cos(j*Math.PI/12),z+r*Math.sin(j*Math.PI/12),h)
      for(let j=0;j<24;j++)for(let i=1;i<profile.length;i++){
        const a=profile[i-1],b=profile[i]
        quad(at(a,j),at(b,j),at(b,j+1),at(a,j+1),tint)
      }
    }
    const raised=profile=>profile.map(([r,h])=>[r,h+storey])
    for(const {x,z,shade} of terraceTables){
      const h=shade ? .78:1.08,r=shade ? .76:.58
      lathe(x,z,raised([[.34,0],[.22,.36],[.27,h-.22],[r,h-.05],[r,h],[0,h]]),'#202338')
      if(shade){
        lathe(x,z,raised([[.035,h],[.035,2.89]]),oak)
        lathe(x,z,raised([[0,2.82],[1.72,2.46],[1.72,2.55],[.14,3],[0,3.05]]),'#efdac0')
      }else{
        lathe(x,z,raised([[.12,h],[.15,h+.22],[0,h+.23]]),'#516347')
        lathe(x,z,raised([[.18,h+.2],[.22,h+.3],[0,h+.38]]),'#f9e6ba')
      }
    }
    for(const [x,z] of pots)for(let j=0;j<15;j++){
      const t=j*2.4,c=Math.cos(t),s=Math.sin(t),d=.31+.08*(j%5)
      const at=(u,v,h)=>point(x+c*u+s*v,z+s*u-c*v,storey+h)
      const a=at(.15,0,.9),b=at(d,.09,1.27),e=at(d+.18,0,1.36+.19*(j%4))
      const tint=['#714448','#493438','#6b593f'][j%3]
      tri(a,b,e,tint);tri(e,b,a,tint)
    }
    lathe(axis,mid,[[.39,.42],[.39,.55],[.21,.63],[.26,.78],[.13,.92],[.14,1.04],
      [.46,1.15],[.56,1.21],[.57,1.29],[.5,1.32],[.11,1.28],[.1,1.43],[0,1.48]],'#978152')
    for(const x of [left+1.24,right-1.24])for(const z of [north+1.24,south-1.24]){
      lathe(x,z,[[.45,0],[.58,.77],[.65,.8],[.65,.88],[.56,.91],[.5,.8],[0,.8]],'#d2bc95')
      for(let j=0;j<16;j++){
        const a=j*2.4,dx=Math.cos(a),dz=Math.sin(a),h=1.76+(j%4)*.18
        const at=(u,v,y)=>point(x+dx*u+dz*v,z+dz*u-dx*v,y)
        const tint=['#486a3a','#628541','#315839','#7b934c'][j%4]
        for(let i=0;i<8;i++){
          const t=i/8,b=t+.125,r=.94+.09*(j%3)
          const q=k=>h+1.55*k-1.95*k*k
          const p=at(t*r,0,q(t)),m=at(b*r,0,q(b))
          for(const side of sides)tri(p,m,at(b*r+.14,side*.19*Math.sin(b*Math.PI),q(b)-.16),tint)
        }
      }
    }
  }
  for(const [x,z] of [[front+2,entry],[join-1.5,12.25],[join+3,entry],[join+3,5],[join+3,0]]){
    add(x,z,4.43,.5,.14,.42,metal)
    add(x,z,4.345,.4,.03,.33,LANTERN)
    lights.push([x,4.3,z])
  }
  // Brick and cream bands on the west approach. The full-height masonry
  // behind the portal is cut on the original edge, not masked with glass.
  for(const k of sides)add(front-.23,entry+k*1.57,2.25,.18,4.5,.18,sand)
  add(front-.25,entry,4.18,.18,.48,3.32,sand)
  for(let n=0;n<3;n++)add(west+3.5+n*4.8,start+.11,2.54,.86,.18,.22,LANTERN)
  for(let i=0;i<21;i++){
    const t=i*2*Math.PI/21
    add(front-.19,entry+.67*Math.cos(t),5.57+.67*Math.sin(t),.2,.2,.2,cream)
  }
  for(const h of [7.1,10.6])add(front-.16,(start+end)/2,h,.12,.15,end-start,sand)
  // Keep treads out of the ground-floor wall filter. The stair surfaces own their rises.
  const mainEnd=hits.length
  const newPlan=(id,floorLabel,y)=>({building:plan.building,id,floorLabel,revision:4,y,
    estimated:true,partial:true,rooms:[],doors:[],features:[],footprints:[],furniture:[],
    windows:[],obstacles:[],source:'https://fowler.ucla.edu/venue-rental/'})
  const basement=newPlan('B','Basement',-2*storey),groundPlan=newPlan('1','Ground floor',-storey)
  groundPlan.revision=5
  const topPlan=newPlan('3','Upper floor',storey)
  plans.unshift(basement,groundPlan)
  plans.push(topPlan)
  const levelAt=y=>plans[Math.max(0,Math.min(3,2+Math.round(y/storey)))]
  const levelRoom=(p,x,z)=>p.rooms.find(r=>x>=r.x-.001&&x<=r.x+r.w+.001&&z>=r.z-.001&&z<=r.z+r.d+.001)
  function block(p,x,z,y,w,h,d,color,kind='partition'){
    add(x,z,p.y+y+h/2,w,h,d,color,'slab')
    if(!kind||y>=1.85)return
    p.obstacles.push([x,p.y+y,z,w,h,d])
    p.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
    if(kind==='furniture')p.furniture.push([x,z,w,d])
  }
  const terraceEdge=-17.23
  // UCLA venue rental, IMG_1184-copy-scaled.jpg (July 2023 upload).
  // Arch rhythm and event furnishings observed. Roof bay and offsets inferred
  // from the view toward Wilson Plaza and the UCLA Arts tower photograph.
  const terraceTables=[],pots=[]
  function terrace(){
    const p=topPlan,y=p.y,x0=-35.35,z0=-16.95,depth=start-z0
    const parapet=(x,z,w,d)=>{
      block(p,x,z,0,w,1.08,d,brick)
      add(x,z,y+1.13,w+.08,.14,d+.08,sand,'slab')
    }
    parapet(x0,(start+z0)/2,.32,depth)
    parapet((x0+front)/2,start-.16,front-x0,.32)
    for(const z of [-1.14,5])for(const k of sides){
      leaves.push({x:terraceEdge,z,k,turn:0,cross:false,low:y})
      p.footprints.push({kind:'partition',points:[[0,-1],[1,-1],[1,1],[0,1]].map(
        ([a,b])=>[terraceEdge+a,z+k+.044*b])})
    }
    const width=terraceEdge-x0,pitch=width/3
    for(let j=0;j<=3;j++){
      const col=x0+j*pitch,span=j===0||j===3 ? .7 : 1.4
      const x=col+(j===0?.35:j===3?-.35:0)
      block(p,x,2,0,span,5.45,.52,brick)
      for(const h of [.17,2.35,2.58,5.43])add(x,2,y+h,span+.08,.17,.61,sand)
      if(j===3)continue
      const center=col+pitch/2,r=pitch/2-.7
      p.doors.push([center,2,2*r,0])
      for(let k=0;k<32;k++){
        const u=(k+.5)/16-1,h=2.6+r*Math.sqrt(1-u*u),w=r/16
        add(center+r*u,2,y+(5.45+h)/2,w,5.45-h,.52,brick,'slab')
        add(center+r*u,2,y+h+.08,w,.18,.61,cream)
      }
      add(center,2,y+5.45,pitch,.15,.6,sand)
    }
    // Dark pergola beams project from the northern return across the arcade.
    for(let j=0;j<5;j++)add(x0+1.35+j*3.88,-6.72,y+5.64,.18,.25,20.46,'#49362b')
    for(let j=0;j<4;j++)add(x0+j*5.25+1.7,-4.38,y+.009,.29,.018,depth-.12,brick)
    for(let j=0;j<6;j++)add((terraceEdge+x0)/2,-15.2+j*4.28,y+.011,width,.018,.27,brick)
    for(const x of [-32,-26.6,-21.2])for(const z of [-13,-7.6,-2,5]){
      const shade=z===5||z===-13
      terraceTables.push({x,z,shade})
      const mark=(x,z,w,h)=>{
        hits.push({x,z,y:y+h/2,w,h,d:w})
        p.obstacles.push([x,y,z,w,h,w])
        p.furniture.push([x,z,w,w])
      }
      mark(x,z,shade?1.45:1.08,shade ? .78:1.08)
      for(const k of sides){
        const u=x+k*1.03
        mark(u,z,.39,.69)
        for(const a of sides)for(const b of sides)add(u+a*.13,z+b*.13,y+.32,.052,.64,.052,oak)
        add(u,z,y+.66,.4,.08,.4,'#c79558')
      }
    }
    for(const x of [-34.2,-29.28,-23.65,-18.25])for(const z of [-15.64,.98,6.88]){
      pots.push([x,z])
      block(p,x,z,0,.87,.83,.87,sand,'furniture')
      add(x,z,y+.83,.94,.1,.94,cream)
      add(x,z,y+.9,.78,.04,.78,'#59453a')
    }
  }
  // Main slab and ceiling double as the first-floor lid and third-floor deck.
  for(const [i,p] of [basement,groundPlan,topPlan].entries()){
    const entryFloor=p===groundPlan
    const room=(id,title,x,z,u,v,kind='room')=>{
      const w=u-x,d=v-z,a=(x+u)/2,b=(z+v)/2
      p.rooms.push({id,name:title,x,z,w,d,kind,estimated:true})
      if(id==='terrace')return
      if(i===0)plate(a,b,w,d,p.y-.12,'#998e83')
      if(i===1)plate(a,b,w,d,p.y-.12,'#c4b9a7')
      if(i===2)add(a,b,p.y+4.62,w,.24,d,cream,'slab')
      for(let xx=x+Math.min(3,w/2);xx<u-1;xx+=6)for(let zz=z+Math.min(3,d/2);zz<v-1;zz+=6){
        if((Math.abs(xx-liftX)<2.5&&zz>sill-.5)||stairwells.some(q=>Math.abs(xx-q.x)<3&&Math.abs(zz-q.z)<6.5))continue
        add(xx,zz,p.y+4.43,1.34,.14,.41,metal)
        add(xx,zz,p.y+4.34,1.27,.04,.36,LANTERN)
      }
    }
    const wall=(across,c,a,b,...gaps)=>{
      function section(u,v,y,h,color){
        if(v-u<=.001)return
        const m=(u+v)/2
        block(p,across?m:c,across?c:m,y,across?v-u:.18,h,across ? .18 : v-u,color)
      }
      for(const [mid,width] of gaps){
        const l=mid-width/2,r=mid+width/2
        section(a,l,0,4.5,cream)
        section(l,r,2.6,1.9,cream)
        section(l,r,2.5,.1,oak)
        for(const j of [l,r])section(j-.045,j+.045,0,2.6,oak)
        p.doors.push(across?[mid,c,width,0]:[c,mid,0,width])
        a=r
      }
      section(a,b,0,4.5,cream)
    }
    const row=(...args)=>wall(true,...args),col=(...args)=>wall(false,...args)
    const choose=(a,b,c)=>[a,b,c][i]
    if(i===2){
      room('terrace','Barbara and Joseph Goldenberg Terrace',-35.35,-16.95,terraceEdge,start)
      room('western','Exhibition workshop',terraceEdge,-16.95,join,2)
      room('foyer','Design studio',terraceEdge,2,join,start)
      terrace()
    }else{
      room('western',entryFloor?'Harry and Yvonne Lenart Auditorium':'Collection storage',-35.35,-16.95,join,2)
      room('foyer',entryFloor?'Auditorium foyer':'Receiving',-35.35,2,join,start,'hall')
    }
    room('north-wing',choose('Study collection','Cotsen Institute of Archaeology','Research library'),join,-32.25,e,n)
    room('north-link','North hall',-17.1,-32.25,join,-16.95,'hall')
    room('east-wing',choose('Registrar’s workroom','Research laboratory','Collections office'),e,admin,edge,north)
    room('east',choose('Photography studio','Classroom','Seminar room'),e,north,edge,s)
    room('south',choose('Preparation room','Archaeology study room','Staff workroom'),join,s,edge,back)
    room('west','West passage',join,north,left,s,'hall')
    room('north','North passage',join,n,e,north,'hall')
    room('east-link','East passage',right,north,e,s,'hall')
    room('south-link','South passage',left,south,right,s,'hall')
    room('lobby',choose('Packing room','Institute reception','Staff lounge'),front,start,join,end)
    if(i<2)room('court',choose('Storage','Reading room'),left,north,right,south)
    const gap=i===2?[]:[[mid,2.1]]
    col(left,north,south,...gap)
    col(right,north,south,...gap)
    row(north,left,right)
    row(south,left,right)
    row(-32.25,-17.1,e)
    col(-17.1,-32.25,-16.95)
    row(-16.95,-35.35,join,[-14.6,2.2])
    if(i===2){
      col(terraceEdge,-16.95,start,[-1.14,2],[5,2])
      row(2,terraceEdge,join,[-14.6,2])
    }else{
      col(-35.35,-16.95,start)
      row(2,-35.35,join,[-32.75,2.1],[-21.66,2.1])
      if(!entryFloor)row(start,-35.35,front)
    }
    row(start,front,join,[-15.6,2.15])
    col(front,start,end)
    row(end,front,join)
    col(join,-32.25,end,[-20,2.1],[-1.14,2.15],[5,2.1],[9.3,1.85])
    col(join,end,back)
    row(n,join,e,[axis,2.32])
    col(e,-32.25,s,[-11.85,2.12],[1,2.12])
    row(admin,e,edge)
    row(north,e,edge)
    col(edge,admin,back)
    row(s,join,edge,[-8.7,2.2],[2,2.3],[18,2.2])
    row(back,join,edge)
    const table=(x,z,w,d)=>{
      block(p,x,z,0,w,.82,d,oak,'furniture')
      add(x,z,p.y+.85,w+.06,.06,d+.06,sand)
    }
    for(const a of [-7,5.7])for(const b of [-27,-20,-14])table(a,b,2.6,1.22)
    for(const a of [13.3,20])for(const b of [-20,-15.3])table(a,b,2.42,.99)
    for(const a of [-7,8.3,15.6,21.3])for(const b of [15,19,25])table(a,b,2.5,1.25)
    if(i<2)for(const b of [-2.8,3.86])table(axis,b,6.8,1.2)
    table(-16,14,3.2,.83)
    if(!entryFloor){
      for(const a of (i===2?[-14.7]:[-31,-26,-21,-16]))for(const b of (i===2?[-12,-7]:[-12,-7,-3]))table(a,b,2.3,1.1)
      for(const b of [-2.1,5.1])table(16.8,b,7.1,1.14)
      if(i===0)for(let j=0;j<5;j++){
        const x=-32+j*3.9
        block(p,x,5,0,.74,2.3,3.34,metal,'furniture')
        for(let h=0;h<5;h++)add(x,5,p.y+.23+.44*h,.82,.1,3.42,sand)
      }
      continue
    }
    // https://fowler.ucla.edu/venue-rental/ — dark seats, timber dais,
    // two side aisles. UCLA specifies 96 places in the smaller classroom.
    const seats=(x,z,rows,count,pitch,tint)=>{
      for(let a=0;a<rows;a++)for(let b=0;b<count;b++){
        const u=x+(b-(count-1)/2)*.61+Math.sign(b-(count-1)/2)*.69,v=z+a*pitch
        block(p,u,v,0,.54,.46,.48,tint,'furniture')
        block(p,u,v+.23,.46,.54,.46,.085,tint,null)
        add(u-.27,v,p.y+.61,.04,.075,.42,oak)
      }
    }
    seats(-25.9,-10,9,18,1.12,'#343435')
    seats(16.8,-1.56,8,12,1.15,'#b59a7f')
    for(const [x,z,w] of [[-25.9,-15.05,12],[16.8,-4.7,7.8]]){
      block(p,x,z,0,w,.15,1.27,oak,null)
      add(x,z-.68,p.y+2.35,w*.8,3,.1,metal)
      add(x,z-.61,p.y+2.35,w*.8-.14,2.86,.06,'#fdf9ed')
    }
  }
  // 30 risers per storey. The landing and both routes use exactly the
  // same tread indexing for contacts, visible nosings and grade sampling.
  const step=storey/30
  for(const q of stairwells)for(const [i,p] of plans.entries()){
    const {x,z,dir,id,name}=q
    const at=t=>z+dir*t
    p.rooms.unshift({id,name,x:x-1.86,z:Math.min(z,at(6.3)),w:3.72,d:6.3,kind:'stairs'})
    p.features.push({id,connectionId:id,kind:'stairs',name,x,z:at(-.48),
      to:[plans[i-1],plans[i+1]].filter(Boolean).map(t=>t.id)})
    for(const side of sides){
      block(p,x+side*1.86,at(3.15),0,.14,storey,6.3,cream)
      const lane=x+side*.93
      if(side<0?i===3:i===0)block(p,lane,z,0,1.86,1.14,.12,metal)
      else p.doors.push([lane,z,1.73,0])
    }
    block(p,x,at(6.3),0,3.72,storey,.14,cream)
    block(p,x,at(2.25),0,.12,storey,4.5,sand)
    if(i===3)continue
    block(p,x,at(5.4),storey/2-.22,3.72,.22,1.8,'#c3af98',null)
    for(let j=0;j<15;j++)for(const side of sides){
      const h=(side<0?j+1:30-j)*step,v=at((j+.5)*.3)
      block(p,x+side*.93,v,h-.22,1.86,.22,.3,'#c8b7a4',null)
      add(x+side*.93,v+side*dir*.122,p.y+h+.004,1.83,.008,.052,oak)
      add(x+side*1.74,v,p.y+h+.93,.078,.09,.32,metal)
    }
  }
  function stairDeck(q,x,z,y){
    const t=(z-q.z)*q.dir,j=Math.min(14,Math.floor(t/.3))
    const h=t>=4.5?storey/2:(x<q.x?j+1:30-j)*step
    return h+storey*Math.max(-2,Math.min(0,Math.round((y-h)/storey)))
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const lowerWidth=2.65,apronEnd=20
  const apron=(x,z)=>Math.abs(x-portal)<=lowerWidth&&z>=start&&z<=apronEnd
  const apronY=(x,z)=>floor-storey+(terrain(cx+x,cz+apronEnd)-floor+storey)*
    Math.max(0,(z-13)/(apronEnd-13))
  const cuts=[[-35.42,-12.19,-start,17.04],[-17.18,9.72,16.94,32.32],
    [-12.28,24.08,-29.31,16.98],[9.62,24.08,16.95,23],
    [front-.08,join,-end,-start],[portal-lowerWidth,portal+lowerWidth,-apronEnd,-start]]
  // A single wall replaces the foyer partition and the old offset facing.
  // Keep the aperture clear of the trim as well as the brick contacts.
  {
    const {x,z,width,height,id}=lowerDoor
    const half=width/2,jamb=.12,span=width+jamb*2
    const [westFace]=outer[8],[innerFace]=outer[7]
    for(const [l,r] of [[westFace,x-span/2],[x+span/2,innerFace]])
      block(groundPlan,(l+r)/2,z,0,r-l,4.5,.24,brick)
    for(const k of sides)
      block(groundPlan,x+k*(half+jamb/2),z,0,jamb,height,.28,metal)
    block(groundPlan,x,z,height,span,.12,.28,sand)
    block(groundPlan,x,z,height+.12,span,4.5-height-.12,.24,brick)
    groundPlan.doors.push([x,z,width,0])
    groundPlan.features.push({id,name:'Amphitheater',kind:'exit',x,z,to:[],outdoors:true,publicEntry:true})
  }
  // The ramp deck is also the ceiling over the lower portal.
  function lowerRoute(x,z){
    return apron(x,z)&&(!(Math.abs(z-entry)<=1.86)||feet()<-2.37)
  }
  for(const p of plans){
    p.features.push({id:liftID,connectionId:liftID,kind:'lift',name:'Passenger elevator',
      x:liftX,z:sill,liftDir:-1,shaftClear:true,to:plans.filter(t=>p!==t).map(t=>t.id)})
    p.rooms.unshift({id:liftID,name:'Passenger elevator',kind:'lift',estimated:true,x:liftX-1.5,z:sill,w:3,d:2.55})
    p.doors.push([liftX,sill,1.56,0])
    const outline=(x,z,w,d)=>{
      p.obstacles.push([x,p.y,z,w,3.65,d])
      p.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
    }
    for(const k of sides){
      outline(liftX+k*1.44,sill+1.275,.12,2.55)
      outline(liftX+k*1.11,sill+.045,.66,.23)
    }
    outline(liftX,sill+2.49,2.8,.12)
  }
  add(liftX,sill+1.275,basement.y-.58,3,.24,2.55,metal,'slab')
  add(liftX,sill+1.275,topPlan.y+3.76,3,.22,2.55,metal,'slab')
  function fitElevator({parent,T,solid,box,store,offset}){
    const root=new T.Group(),rig=new T.Group(),base=offset.y+floor
    root.position.set(cx,floor,cz)
    parent.add(root)
    const draw=(x,y,z,w,h,d,color)=>box(cx+x,floor+y,cz+z,w,h,d,0,color)
    const contact=(x,z,w,d,y,h)=>store.add(solid(cx+offset.x+x,cz+offset.z+z,w/2,d/2,0,
      base+y,base+y+h,'smooth',{noGrip:true}))
    const wall=(x,y,z,w,h,d,color)=>{
      draw(x,y+h/2,z,w,h,d,color)
      contact(x,z,w,d,y,h)
    }
    let trip=mounts.current?.lift.singleTrip()
    const rider=G.player?.pos
    if(rider&&shaft(rider.x-offset.x-cx,rider.z-offset.z-cz)){
      const stop=plans.find(p=>Math.abs(rider.y-base-p.y)<.25)
      if(stop&&(!trip||trip.y===stop.y&&!trip.to))
        trip={from:stop.id,y:stop.y,open:1,riding:false,protectClosing:true}
    }
    const lift=installLifts({G,T,root:rig,base,plans,fittedJambs:true,zone(){},box:draw,wall,
      liftBanks:[{id:liftID,name:'Fowler Museum',xs:[liftX],z:sill,dir:-1,singleTrip:trip,
        levels:['G','1','B','3'],labels:{B:'Basement',1:'1 · Auditorium',G:'2 · Galleries',3:'3 · Terrace'}}]})
    const accept=lift.prepareBind((x,z,d)=>contact(x,z,1.57,d,0,2.56),base)
    const car=contact(liftX,sill+1.275,2.76,2.55,lift.surface(liftX,sill+1.275)-.17,.17)
    mounts.stage({parent,root,store,unit:{rig,lift},lift,base,car},accept,()=>{})
  }
  function tickEntry(px,pz){
    const active=mounts.current
    if(active&&G.player?.pos){
      active.lift.tick(px-cx,pz-cz,G.player.pos.y-active.base,true)
      active.car.top=active.base+active.lift.surface(liftX,sill+1.275)
      active.car.lo=active.car.top-.17
    }
    update()
  }
  const liftStops=()=>mounts.current?.lift.stops()??[]
  const fixedLower=groundPlan.obstacles.slice()
  const fixedTop=topPlan.obstacles.slice()
  for(const leaf of leaves)if(leaf.low===storey)
    topPlan.obstacles.push([leaf.x+.5,storey,leaf.z+leaf.k,1,2.34,.088])
  for(const k of sides){
    const {x,z,width,y,height}=lowerDoor,reach=width/2,hinge=x+k*reach
    leaves.push({x:z,z:x,k,turn:0,cross:true,low:y})
    groundPlan.obstacles.push([hinge,y,z+reach/2,.088,height,reach])
    groundPlan.footprints.push({kind:'partition',points:[[-1,0],[1,0],[1,1],[-1,1]].map(
      ([a,b])=>[hinge+a*.044,z+b*reach])})
  }
  let floor,terrain,origin,last=0
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    for(const leaf of leaves){
      const {x,z,k,hit,mesh,cross,low=0}=leaf
      const dx=p.x-origin.x-cx,dz=p.z-origin.z-cz
      const a0=(cross?dz:dx)-x,b0=(cross?dx:dz)-z
      const near=Math.abs(a0)<3&&Math.abs(b0)<(leaf.turn?2.16:1.85)&&Math.abs(p.y-origin.y-floor-low)<2.25
      const target=near?Math.PI/2:0
      const next=leaf.turn+Math.max(-4*dt,Math.min(4*dt,target-leaf.turn))
      let safe=true
      if(leaf.turn!==next&&Math.abs(a0)<1.6&&Math.abs(b0-k)<1.6&&Math.abs(p.y-origin.y-floor-low)<2.25){
        for(let j=0;j<=8;j++){
          const t=leaf.turn+(next-leaf.turn)*j/8,cs=Math.cos(t),sn=Math.sin(t)
          const along=a0*sn-k*(b0-k)*cs,away=a0*cs+k*(b0-k)*sn
          if(Math.hypot(Math.max(0,-along,along-1),Math.max(0,Math.abs(away)-.044))<.41)safe=false
        }
      }
      if(safe)leaf.turn=next
      const angle=cross?Math.PI/2+k*leaf.turn:-k*leaf.turn
      const u=x+.5*Math.sin(leaf.turn),v=z+k*(1-.5*Math.cos(leaf.turn))
      const a=cross?v:u,b=cross?u:v
      if(mesh){mesh.position.set(a,low,b);mesh.rotation.y=angle}
      if(hit){
        hit.x=cx+origin.x+a;hit.z=cz+origin.z+b
        hit.c=Math.cos(angle);hit.s=Math.sin(angle)
      }
    }
  }
  const groundHits=hits.slice(0,mainEnd).filter(p=>p.y+p.h/2>.1&&p.y-p.h/2<1.85)
  function approach(x,z){
    if(x<west-.001||x>front+.001||Math.abs(z-entry)>1.861)return
    const foot=terrain(cx+west,cz+z),lip=portal-lowerWidth
    const over=Math.max(floor-1.92,floor+(foot-floor)*(front-lip)/(front-west))
    return x<lip?foot+(over-foot)*(x-west)/(lip-west):floor+(over-floor)*(front-x)/(front-lip)
  }
  function upper(b,{x,z,u,v,quad,top},edge){
    const base=floor??b.base,y=base+4.5
    quad([x,top,z],[u,top,v],[edge,y,v],[edge,y,z],brick)
    quad([edge,base,z],[edge,base,v],[edge,base-9,v],[edge,base-9,z],brick)
  }
  const art={id,entryId:id+'-west',approach:12,door,plans,wall(){},
    components:lights.map((position,i)=>({id:id+'-light-'+i,glass:false,lightSource:true,
      light:{kind:'downlight',position,floorId:'G',color:'#ffe8c9',control:'always',groupId:id}})).concat(['Davis basin','foliage','tower','Wilson approach','walls','plinths'].map(key=>({
        id:id+'/'+key,glass:false,lightSource:false}))),
    tickEntry,splitContact:i=>i===6||i===7||i===8,
    roof(b,cap){
      // The district triangulates the remaining deck and removes the same
      // opening from its roof contact. Keep the survey contour independent.
      const l=west+.05,r=terraceEdge,t=-16.95,u=start-.04
      return {clipped:true,height:()=>cap,
        deckOpening:[[l,t],[r,t],[r,u],[l,u]].map(([x,z])=>[x+cx,z+cz])}
    },
    innerRingArt:{
      splitContact:()=>true,
      drawElevation(b,k){
        const {x,z,u,v,quad,top}=k,base=floor??b.base
        quad([x,top,z],[u,top,v],[u,base+4.5,v],[x,base+4.5,z],brick)
        quad([x,base,z],[u,base,v],[u,base-9,v],[x,base-9,z],brick)
        return true
      }
    },
    walkAt(px,pz){
      if(floor==null)return
      const x=px-cx,z=pz-cz
      if(Math.abs(x)>40||Math.abs(z)>36)return
      const h=feet(),q=wellAt(x,z)
      if(shaft(x,z)){
        const car=mounts.current?.lift.surface(x,z,undefined,h)
        return floor+(car??levelAt(h).y)
      }
      if(q)return floor+stairDeck(q,x,z,h)
      if(lowerRoute(x,z))return apronY(x,z)
      const p=levelAt(h)
      if(levelRoom(p,x,z))return floor+p.y
      return approach(x,z)
    },
    blockedAt(px,pz){
      const x=px-cx,z=pz-cz
      if(Math.abs(x)>40||Math.abs(z)>36)return false
      update()
      const p=levelAt(feet())
      if((p!==plan||wellAt(x,z)||shaft(x,z))&&levelRoom(p,x,z)&&(p===groundPlan?fixedLower:p===topPlan?fixedTop:p.obstacles).some(([a,,b,w,,d])=>
        Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2))return true
      if(shaft(x,z)&&mounts.current?.lift.surface(x,z,undefined,feet())==null)return true
      if(p===plan&&groundHits.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      if(leaves.some(({hit,low=0})=>{
        if(!hit||Math.abs(feet()-low)>2.25)return false
        const a=px+origin.x-hit.x,b=pz+origin.z-hit.z
        return Math.abs(a*hit.c-b*hit.s)<.044&&Math.abs(a*hit.s+b*hit.c)<.5
      }))return true
      if(levelRoom(p,x,z)||apron(x,z)||x<=front&&x>=west&&Math.abs(z-entry)<1.86)return false
      let inside=false
      for(let i=0,j=outer.length-1;i<outer.length;j=i++){
        const [a,b]=outer[i],[u,v]=outer[j]
        if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
      }
      return inside
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const x=px-cx,z=pz-cz,h=y+terrain(door.x,door.z)-floor
      const riding=mounts.current?.lift.ridingFrom(x,z)
      const p=riding??levelAt(h),r=levelRoom(p,x,z)
      if(!r||(!riding&&Math.abs(h-p.y)>(r.kind==='stairs'?2.48:1.95)))return
      return {name,plans,id:p.id,room:r.name,x,z,planAngle:0,obstacles:p.obstacles,outline:true,liftStops}
    },
    interior(b,kit){
      const {ground,store,offset,solid,parent}=kit
      terrain=ground;origin=offset
      floor=Math.max(b.base,ground(cx+portal,cz+apronEnd)+storey,...rooms.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>
        [r.z,r.z+r.d].map(z=>ground(cx+x,cz+z)))))+.06
      for(let i=0;i<cuts.length;i+=2)bindVisitSlab(ground,parent,[cx,cz,1,0],cuts.slice(i,i+2))
      if(!store)return
      fitElevator(kit)
      const y=offset.y+floor
      // Match the approach surface without a flat collision lid over the low end.
      const edges=[west,portal-lowerWidth,portal+lowerWidth,front]
      for(let j=0;j<3;j++){
        const a=edges[j],b=edges[j+1]
        store.add(solid(cx+offset.x+(a+b)/2,cz+offset.z+entry,(b-a)/2,1.86,0,
          j===1?y-storey+2.5:-Infinity,y,'roof',
          {sampleTop:(x,z)=>offset.y+(approach(x-cx-offset.x,z-cz-offset.z)??floor)}))
      }
      store.add(solid(cx+offset.x+portal,cz+offset.z+(start+apronEnd)/2,lowerWidth,(apronEnd-start)/2,0,
        -Infinity,Math.max(y-storey,offset.y+ground(cx+portal,cz+apronEnd))+.16,'roof',
        {sampleTop:(x,z)=>offset.y+apronY(x-cx-offset.x,z-cz-offset.z)}))
      for(const p of hits)store.add(solid(cx+offset.x+p.x,cz+offset.z+p.z,p.w/2,p.d/2,0,
        y+p.y-p.h/2,y+p.y+p.h/2,'smooth',{noGrip:true}))
      for(const leaf of leaves){
        const a=leaf.x,b=leaf.z+leaf.k*.5
        leaf.hit=store.add(solid(cx+offset.x+(leaf.cross?b:a),cz+offset.z+(leaf.cross?a:b),
          .044,.5,leaf.cross?Math.PI/2:0,y+(leaf.low??0),y+(leaf.low??0)+2.34,'smooth',{sweepRadius:1.6,noGrip:true}))
      }
    },
    drawElevation(b,k){
      if(k.i===8){
        const {x,z,u,v,quad}=k,f=floor??b.base,lip=f+storey
        quad([x,lip,z],[u,lip,v],[u,f-12,v],[x,f-12,z],brick)
        quad([x,lip,z],[x,lip,v],[cx-35.35,lip,v],[cx-35.35,lip,z],sand)
        return true
      }
      if(k.i===7){
        const {x,z,u,v,quad}=k,f=floor??b.base,top=f+storey
        quad([x,top,z],[u,top,v],[u,f,v],[x,f,z],brick)
        quad([x,f-storey,z],[u,f-storey,v],[u,f-12,v],[x,f-12,z],brick)
        return true
      }
      if(k.i!==6)return false
      const {box,quad,T,parent}=k,base=floor??b.base
      upper(b,k,cx+front)
      courtDetails(k,base)
      b.doors.push({...door,y:base})
      for(const p of pieces)box(cx+p.x,base+p.y,cz+p.z,p.w,p.h,p.d,0,p.color)
      if(terrain){
        b.doors.push({id:lowerDoor.id,x:cx+lowerDoor.x,z:cz+lowerDoor.z,
          y:base+lowerDoor.y,length:lowerDoor.width,normal:0})
        const yard=(j,t)=>{
          const x=portal+j*lowerWidth/3,z=start+t*(apronEnd-start)/16
          return [cx+x,apronY(x,z),cz+z]
        }
        for(let t=0;t<16;t++)for(let j=-3;j<3;j++)
          quad(yard(j,t),yard(j,t+1),yard(j+1,t+1),yard(j+1,t),t%4&&j!==0?sand:brick)
        for(const side of sides)for(let t=0;t<16;t++){
          const a=yard(side*3,t),b=yard(side*3,t+1)
          const cap=p=>[p[0],Math.max(terrain(p[0],p[2]),p[1])+.1,p[2]]
          quad(a,b,cap(b),cap(a),brick)
          quad(b,a,cap(a),cap(b),brick)
        }
        // OSM 446313280 joins Wilson Plaza at (-43.35,10.16).
        // Sample terrain through the bend and tie into the ramp edge.
        const path=(i,j)=>{
          const t=i/12,x=west*t-43.35*(1-t),z=10.16+(entry-10.16)*t+j*(1.25+.61*t)
          return [cx+x,terrain(cx+x,cz+z)+.086*(1-t),cz+z]
        }
        for(let i=0;i<12;i++)for(let j=-2;j<2;j++)
          quad(path(i,j/2),path(i,(j+1)/2),path(i+1,(j+1)/2),path(i+1,j/2),i%3? sand:brick)

        const at=(i,j)=>{
          const x=west+(front-west)*i/24,z=entry+j*.465
          return [cx+x,approach(x,z)??base,cz+z]
        }
        for(let i=0;i<24;i++)for(let j=-4;j<4;j++)
          quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),i%4===0||j===-4||j===3?brick:sand)
      }
      const root=new T.Group()
      root.position.set(cx,base,cz)
      parent.add(root)
      const geo=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:0x89abb1,opacity:.23,transparent:true,depthWrite:false,roughness:.2})
      const rail=new T.MeshStandardMaterial({color:metal})
      function mount(group,x,y,z,w,h,d,material){
        const obj=new T.Mesh(geo,material)
        obj.position.set(x,y,z);obj.scale.set(w,h,d)
        obj.userData.glass=material===pane
        obj.userData.lightSource=false
        group.add(obj)
        return obj
      }
      const sheets=new T.InstancedMesh(geo,pane,glass.length)
      glass.forEach((p,n)=>sheets.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.d).setPosition(p.x,p.y,p.z)))
      sheets.userData.components=glass.map((p,i)=>({id:id+'/glazing/'+i,instance:i,glass:true,lightSource:false}))
      sheets.userData.glass=true
      sheets.userData.lightSource=false
      sheets.onBeforeRender=update
      root.add(sheets)
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        const a=leaf.x,b=leaf.z+.5*leaf.k
        group.position.set(leaf.cross?b:a,leaf.low??0,leaf.cross?a:b)
        group.rotation.y=leaf.cross?Math.PI/2:0
        root.add(group)
        mount(group,0,1.17,0,.025,2.23,.9,pane)
        for(const k of sides)mount(group,0,1.17,.475*k,.078,2.34,.05,rail)
        for(const h of [.055,.98,2.285])mount(group,0,h,0,.08,.11,.9,rail)
      }
      update()
      if(origin)for(const z of seats)addBench(parent,new T.Matrix4().makeRotationY(Math.PI/2)
        .scale(new T.Vector3(2.14/2.78,1,1)).setPosition(cx+join+.8,base,cz+z),origin)
      for(const i of [lights.length-5,lights.length-2]){
        const light=new T.PointLight(0xffe8c9,14,8,2)
        light.position.set(...lights[i])
        light.userData.lightSource=true
        root.add(light)
      }
      sheets.addEventListener('dispose',()=>{geo.dispose();pane.dispose();rail.dispose()})
      return true
    }}
  return art
}

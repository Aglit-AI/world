// Tokyo Metropolitan Theatre • OSM way 155289370, OpenFreeMap 14/14550/6448.
// https://www.geigeki.jp/facilities/pdf/f-map.pdf (July 2025, public B1F–9F)
// https://livedoor.blogimg.jp/ikebukuro_hamburg/imgs/3/8/3831f42c.jpg
// https://cdn-ak.f.st-hatena.com/images/fotolife/m/mayurin2018/20190425/20190425132709.jpg
// Draft metres. The park corner is (0,0), +x runs SW and +z NW.
import {ShapeUtils,Vector2} from 'three'
import {G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {defaultLiftBanks} from '../../../../maps/submaps/liftReview.js'
import {installLifts} from '../libraryLifts.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../../../characters/look/palette.js'
import {buildCirculation} from '../../../../maps/submaps/buildCirculation.js'

const id='Q1956181',name='Tokyo Metropolitan Theatre',head=3.5
const stone='#c7c3b8',metal='#455560',silver='#a6afb0',oak='#a8522b'
const seats=[[13,2,2.78,.56],[17,2,2.78,.56],[15,30,2.78,.56]]
const room=(id,name,x,z,w,d)=>({id,name,x,z,w,d,kind:'hall',estimated:true})
// map-ref: Q1956181 • July 2025 visitor sheets, public plans plus production wings.
// /facilities/floor_map/, /accessibility/barrierfree/ and /rent/pdf/
// ph-200-1..3, ch_1_200, te_a, tw_a. Seating is a reduced, walkable
// arrangement. Escalator paths use steps. Dimensions are not surveyed.
// 1F visitor route, checked 2026-12-28 against f-map.pdf and
// https://www.geigeki.jp/facilities/shop/ (1F art shop and café photos)
// https://www.geigeki.jp/wp-content/uploads/2025/06/シアターアートショップ.jpg
// https://www.geigeki.jp/wp-content/uploads/2025/06/cafedemomo.jpg
// The guide locates the uses. Bay limits, open trading passages, furniture
// and fixture positions are estimates. No additional street opening.
const park={mid:6,span:5}
const parkStart=park.mid-park.span/2,parkEnd=park.mid+park.span/2
const shopFront={axis:'x',fixed:33,a:0,b:10,lo:7.3,hi:9.6}
const cafeFront={axis:'z',fixed:33,a:22,b:30,lo:25,hi:27}
const frontages=[shopFront,cafeFront]
// https://www.geigeki.jp/rent/pdf/gallery1_drawing.pdf
// https://www.geigeki.jp/rent/pdf/gallery2_drawing.pdf
// Public pairs on the long faces. Production rooms use the stage-side circulation.
const exhibitionDoors=[
  {x:68,z:8.97,turn:-Math.PI/2,glass:false},
  {x:68,z:24.03,turn:-Math.PI/2,glass:false},
  {x:71.755,z:30,turn:0,glass:true},
  {x:80.755,z:30,turn:0,glass:true}
]
// Playhouse. July 2025 02_geigeki_MiddleHall_BF_2507n, page 1.
// Two outer panels remain parked in the central-pair entry configuration.
const loungeSeats=[7,8.9,10.8,12.7,14.6]
const playEntry={x:40,z:20,turn:-Math.PI/2,foyer:true}
const production=['B4','B3','B2','B1','1','2','3','4','5','6','7','8','9','10']
const banks=[
  ['production',108.6,19,1,production],
  ['studio',35,14,1,['B2','B1','1']],
  ['atrium',17,37,-1,['1','2','5']],
  ['concert',46,5,1,['5','7','8','9']]
]
const links=[
  ['B1','1',28,16,18,16,4],
  ['1','2',20,5,32,5,4],['1','2',5,20,5,32,4],
  ['2','3',46,3,54,3,3],['2','3',46,37,54,37,3],
  ['2','5',12,29,32,29,3],
  ['5','6',90,20,98,20,3],
  ['5','7',46,12,60,12,3],
  ['7','8',49,20,57,20,3]
]
const insideCut=(x,z,[a,b,w,d])=>x>a&&x<a+w&&z>b&&z<b+d
const inRect=(x,z,[a,b,w,d])=>x>=a&&x<=a+w&&z>=b&&z<=b+d
const covers=(r,x,z)=>inRect(x,z,[r.x,r.z,r.w,r.d])
const mainHall=[60,5,34,30],playhouse=[56,5,35,30]
function theatrePlans(){
  const plans=[]
  const add=(code,y,areas)=>{
    const rooms=areas.map(([title,...r],i)=>room(code+'-'+i,title,...r))
    const f={building:id,revision:9,id:code,y,rooms,floorLabel:code+'F',estimated:true,
      trainingEligible:false,doors:[],features:[],footprints:[],furniture:[],cuts:[],screens:[]}
    plans.push(f)
    return f
  }
  const parking=add('B2',-9.5,[['',20,5,20,30],['Parking',40,5,20,30]])
  const b=add('B1',-5.5,[['',14,6,26,28],['Atelier East',14,1,26,5],['Atelier West',14,34,26,5],['Theatre East',40,2,32,17],
    ['Theatre West',40,21,32,17]])
  const g=add('1',0,[['Atrium',0,0,33,33],['',0,33,22,7],['Café',22,33,8,7],['',30,33,10,7],
    ['Theatre Art Shop',33,0,7,10],['',33,10,7,23]])
  g.features.push({kind:'entrance',id:id+'-park',x:park.mid,z:.24,name:'East entrance',publicEntry:true,outdoors:true},
    {kind:'entrance',id:id+'-north',x:.24,z:park.mid,name:'North entrance',publicEntry:true,outdoors:true},
    {kind:'counter',id:'tickets',x:11,z:24,name:'Box Office'})
  g.doors.push([park.mid,.24,park.span,0],[.24,park.mid,0,park.span])
  for(const {axis,fixed,lo,hi} of frontages){
    const mid=(lo+hi)/2
    g.doors.push(axis==='x'?[fixed,mid,0,hi-lo]:[mid,fixed,hi-lo,0])
  }
  g.furniture.push(...seats,[11,24,6.6,8])
  const p=add('2',6,[['',32,0,8,40],['',0,32,32,8],['',8,27,4,5],
    ['Playhouse Foyer',40,0,16,40],['Playhouse',...playhouse]])
  const balcony=add('3',9.75,[['Playhouse',54,1,12,38]])
  const exhibition=add('5',16,[['',12,32,20,8],['',32,24,8,16],
    ['Concert Hall',40,1,28,25],['',40,26,28,14],
    ['Gallery 1',68,5,17.14,23],['Gallery 2',68,30,15.71,9],
    ['',68,1,17.14,4],['',68,28,17.14,2],['',83.71,30,1.43,9],
    ['',85.14,1,16.86,38],['Symphony Space',68,-7,17,8]])
  const meeting=add('6',19.5,[['Meeting Rooms 5–7',98,5,7,30]])
  const c=add('7',23,[['',42,1,18,39],['Concert Hall',...mainHall]])
  const middle=add('8',27,[['',42,1,18,39],['Concert Hall',60,6,8,28]])
  const high=add('9',31,[['',42,1,18,39],['Concert Hall',60,7,6,26]])
  // Rear wing. Envelope fit and circulation inferred. Dressing-room
  // areas from the Aug 2025 Playhouse hire schedule, page 1.
  // https://www.geigeki.jp/rent/playhouse/pdf/ph_price.pdf
  add('B4',-17.5,[])
  add('B3',-13.5,[])
  add('4',12.875,[])
  add('10',34.15,[])
  plans.sort((a,b)=>a.y-b.y)
  const sets={
    B4:['Electrical plant','Pump room','Water services','Maintenance'],
    B3:['Parking','Parking equipment','Ventilation','Stores'],
    B2:['Rehearsal L','Rehearsal M1','Rehearsal M2','Rehearsal M3','Rehearsal S1','Rehearsal S2'],
    B1:['East 1','East 2','East 3','East 4','West 1','West 2','West 3','West 4'].map(s=>'Dressing room '+s),
    1:['Stage door office','Staff room','Security','Receiving','Scenery store','Workshop'],
    2:Array.from({length:7},(_,i)=>'Dressing room '+(i+1)),
    3:['Dressing room 8','Dressing room 9','Dressing room 10','Dressing room 11'],
    4:['Fly gallery control','Lighting store','Sound workshop','Costumes','Laundry'],
    5:['Meeting room 1','Meeting room 2','Meeting room 3','Meeting room 4','Childcare','Gallery store'],
    6:['Conference office','Equipment store','Staff kitchen','Administration'],
    7:['Conductor','Dressing room A','Dressing room B','Dressing room C','Dressing room D','Instrument store'],
    8:['Music library','Wardrobe','Sound control','Lighting control'],
    9:['Follow spots','Technical office','Rigging store','Projection'],
    10:['Lift machinery','Air handling','Electrical switchroom','Roof maintenance']
  }
  const passages={
    B2:[[60,15,4]],B1:[[72,3,3],[72,34,3]],1:[[40,18,4]],
    2:[[91,31.6,3.2]],3:[[66,1,3]],5:[[102,31,3]],6:[[105,23,4]],
    7:[[94,31.6,3.2]],8:[[60,36,3]],9:[[60,36,3]]
  }
  for(const f of plans){
    f.support=[]
    f.bridges=[]
    const include=(label,x,z,w,d)=>{
      const q=room(f.id+'-wing-'+f.rooms.length,label,x,z,w,d)
      q.wing=true
      f.rooms.push(q)
      return q
    }
    include('Stage lift lobby',106,1,6,8)
    const wc=include('Staff washroom',106,9,3,4)
    include('',109,9,3,4)
    include('',106,13,6,26)
    f.features.push({id:'crew-wc-'+f.id,kind:'restroom',name:wc.name,x:108,z:11,to:[]})
    for(const z of [9,13])screen(f,'z',z,106,109,[])
    screen(f,'x',109,9,13,[[10.13,11.87]])
    for(const [x,z,d] of passages[f.id]||[]){
      const q=include('',x,z,106-x,d)
      f.bridges.push(q)
      for(const a of [x,106])f.doors.push([a,z+d/2,0,d])
    }
    const labels=sets[f.id]
    const weights=f.id==='2'?[60.1,24.5,20.3,22.7,19.9,17.4,30.9]:
      f.id==='3'?[84.9,39.4,42.2,60.6]:labels.map(()=>1)
    const total=weights.reduce((a,b)=>a+b,0)
    const depth=['2','3'].includes(f.id)?total/38:f.id==='B2'?17:10
    let z=1
    for(let i=0;i<labels.length;i++){
      const end=i+1===labels.length?39:z+38*weights[i]/total
      const q=include(labels[i],112,z,depth,end-z)
      f.support.push(q)
      const mid=(z+end)/2
      screen(f,'x',112,z,end,[[mid-.94,mid+.94]])
      if(i)screen(f,'z',z,112,112+depth,[])
      z=end
    }
  }
  for(const [key,x,z,liftDir,levels] of banks)for(const code of levels){
    const f=plans.find(f=>f.id===code)
    f.features.push({id:key,kind:'lift',name:'Lift',x,z,liftDir,shaftClear:true,
      estimated:true,to:levels.filter(k=>k!==code)})
    f.cuts.push([x-1.5,liftDir>0?z-2.55:z,3,2.55])
    f.doors.push([x,z,1.56,0])
  }
  links.forEach(([from,to,x,z,u,v,w],i)=>{
    const a=plans.find(f=>f.id===from),b=plans.find(f=>f.id===to)
    const h=b.y-a.y,run=[x,z,u,v,w,h,Math.ceil(h/.17)]
    const stair={kind:'stairs',id:'flight-'+i,name:'',estimated:true}
    a.features.push({...stair,x,z,to:[to],flights:[{to,runs:[run]}]})
    b.features.push({...stair,x:u,z:v,to:[from]})
    b.cuts.push([Math.min(x,u)-(x===u?w/2:0),Math.min(z,v)-(z===v?w/2:0),
      Math.abs(u-x)||w,Math.abs(v-z)||w])
  })
  // Partitions and apertures are shared with the map. Each list is the
  // clear intervals along the wall, not separate door art over a solid.
  function screen(f,axis,fixed,a,b,openings){
    f.screens.push({axis,fixed,a,b,openings})
    for(const [start,end] of openings){
      const m=(start+end)/2,w=end-start
      f.doors.push(axis==='x'?[fixed,m,0,w]:[m,fixed,w,0])
    }
  }
  screen(parking,'x',40,5,35,[[15,19]])
  for(const z of [6,34])screen(b,'z',z,14,40,[[24,27]])
  screen(b,'x',40,2,19,[[6,8],[13,15]])
  screen(b,'x',40,21,38,[[25,27],[32,34]])
  p.doors.push([playEntry.x,playEntry.z,0,1.8])
  p.features.push({kind:'counter',id:'play-bar',x:42,z:32,name:'Bar Corner',estimated:true},
    {kind:'counter',id:'play-cloak',x:53,z:26.9,name:'Cloakroom',estimated:true})
  screen(p,'x',56,5,35,[[9,11],[15,17],[23,25],[29,31]])
  screen(balcony,'x',59,5,35,[[10,13],[27,30]])
  screen(exhibition,'x',40,24,40,[[27,33]])
  // Keep the 2 m transverse passage continuous to the meeting stair.
  for(const {x,z,glass} of exhibitionDoors)
    exhibition.doors.push(glass?[x,z,1.8,0]:[x,z,0,1.8])
  screen(exhibition,'z',1,68,85,[[72,75]])
  for(const z of [5,28])screen(exhibition,'z',z,68,85.14,[])
  screen(exhibition,'x',85.14,5,28,[])
  for(const x of [68,83.71])screen(exhibition,'x',x,30,39,[])
  for(const f of [c,middle,high])screen(f,'x',60,5,35,[[10,13],[27,30]])
  for(const [f,x,z] of [[parking,26,27],[b,18,30],[p,25,35],[balcony,56,30],[exhibition,60,33],
    [meeting,101,28],[c,52,33],[middle,52,33],[high,52,33]]){
    f.features.push({id:'wc-'+f.id,kind:'restroom',name:'Restroom',x,z,estimated:true})
    screen(f,'z',z-2,x-2,x+2,[[x-1,x+1]])
    screen(f,'z',z+2,x-2,x+2,[])
    for(const a of [x-2,x+2])screen(f,'x',a,z-2,z+2,[])
  }
  return plans
}

// Subtract each shaft from the floor pieces before drawing or colliding.
function cut(rects,[a,b,w,d]){
  return rects.flatMap(r=>{
    const [x,z,l,h]=r,u=x+l,v=z+h
    if(a>=u||b>=v||x>=a+w||z>=b+d)return [r]
    const lo=Math.max(x,a),hi=Math.min(u,a+w)
    return [[x,z,lo-x,h],[hi,z,u-hi,h],[lo,z,hi-lo,b-z],[lo,b+d,hi-lo,v-b-d]]
      .filter(t=>t[2]>.001&&t[3]>.001)
  })
}
// Common local metres for floor maps, gates, seats and the district solid store.
function buildRooms({plans,slab,contact,wall,piece,at}){
  const paint=[],chairs=[],lights=[]
  const box=(...args)=>paint.push(args)
  const emit=(x,y,z,w,h,d,group)=>{
    piece(x,y,z,w,h,d,LANTERN)
    lights.push({id:id+'/'+group+'/'+lights.length,group,kind:'panel',control:'dusk',
      position:[x,y,z],floorId:plans.filter(f=>f.y<=y).at(-1)?.id,lightSource:true})
  }
  const board=(x,y,z,w,h,d,c)=>{
    box(x,y+h/2,z,w,h,d,c)
    contact(x,z,w,d,y,y+h)
  }
  const circulation=buildCirculation(plans,{slab,wall,covered:(_,r)=>r.kind==='hall'})
  const contours={B4:3.8,B3:3.8,1:5.8,4:2.925,10:3.4,B2:3.8,B1:5.34,'2':9.8,'3':5.7,'5':6.8,'6':3.3,'7':14.7,'8':3.8,'9':6.7}
  function panel(f,axis,fixed,a,b,h,tint,mark=true){
    if(b-a<.01)return
    const x=axis==='x'?fixed:(a+b)/2,z=axis==='x'?(a+b)/2:fixed
    const w=axis==='x'?.16:b-a,d=axis==='x'?b-a:.16
    board(x,f.y,z,w,h,d,tint)
    if(mark)f.footprints.push({kind:'partition',points:[
      [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  for(const f of plans){
    const y=f.y,H=contours[f.id]
    const pieces=f.cuts.reduce(cut,f.rooms.map(r=>[r.x,r.z,r.w,r.d]))
    for(const [x,z,w,d] of pieces){
      if(f.id!=='1'||x>=40)box(x+w/2,y-.1,z+d/2,w,.2,d,f.id==='B1'?'#a66145':
        f.id==='5'?(x===68&&(z===5||z===30)?'#eae6da':'#dfd8c7'):f.id==='2'?stone:'#966343')
      contact(x+w/2,z+d/2,w,d,y-.2,y,'roof',true)
    }
    const ceiling=({B4:3.8,B3:3.8,B2:3.8,B1:5.3,1:5.8,2:3.55,3:2.925,4:2.925,5:3.3,6:3.3,7:3.8,8:3.8,9:3.05,10:3.4})[f.id]
    const fit=(x,z,w,d,h,tint)=>{
      board(x,y,z,w,h,d,tint)
      f.furniture.push([x,z,w,d])
    }
    for(const r of f.rooms.filter(q=>q.wing)){
      const m=r.z+r.d/2
      // Ceiling below next slab, never across lift shaft.
      for(const [x,z,w,d] of f.cuts.reduce(cut,[[r.x,r.z,r.w,r.d]])){
        box(x+w/2,y+ceiling-.055,z+d/2,w,.11,d,'#d9d4ca')
        contact(x+w/2,z+d/2,w,d,y+ceiling-.11,y+ceiling,'roof',true)
      }
      if(r.x===106||r.x===109){
        for(let z=3;z<39;z+=4)if(z>=r.z&&z<r.z+r.d&&r.x+r.w>110)emit(110.8,y+ceiling-.16,z,.34,.08,1.62,'worklight')
      }else if(r.x<106){
        for(let x=r.x+1.5;x<105;x+=5)emit(x,y+ceiling-.16,m,1.18,.075,.32,'worklight')
      }
    }
    for(const q of f.support){
      const mid=q.z+q.d/2,back=q.x+q.w
      const dress=/Dressing|Conductor|Costume|Wardrobe/.test(q.name)
      const tech=/store|plant|maintenance|equipment|handling|services|machinery|switchroom|Ventilation|Receiving|Pump|Stores|Laundry/i.test(q.name)
      emit(q.x+q.w/2,y+ceiling-.17,mid,1.62,.09,.42,'worklight')
      if(q.name==='Parking'){
        for(const dz of [-3,0,3])box(back-3,y+.006,mid+dz,5.5,.012,.09,stone)
        fit(back-.6,mid,.6,.6,ceiling-.12,metal)
      }else if(tech){
        for(const z of [mid-1.22,mid+1.22]){
          fit(back-.86,z,1.32,1.86,1.94,metal)
          for(let j=0;j<5;j++)box(back-1.55,y+.28+j*.34,z,.07,.15,1.6,j===4?'#bf8141':silver)
        }
      }else{
        const rehearsal=q.name.startsWith('Rehearsal')
        const count=Math.max(1,Math.floor((q.d-.55)/2.25))
        for(let j=0;j<count;j++){
          const z=mid+(j-(count-1)/2)*2.25
          fit(back-.55,z,.82,1.96,.78,oak)
          box(back-.55,y+.8,z,.93,.05,2.04,'#dcb98a')
          box(back-.13,y+1.51,z,.08,1.21,1.9,metal)
          box(back-.186,y+1.51,z,.04,1.08,1.77,dress||rehearsal?'#a9bcc0':'#375066')
          if(dress)for(const side of [-1,1])for(let j=0;j<4;j++)
            emit(back-.235,y+1.09+j*.27,z+side*.83,.08,.108,.108,'mirror')
          fit(back-1.86,z,.55,.66,.48,metal)
          box(back-1.86,y+.485,z,.57,.68*.075,.68,'#8c3431')
          chairs.push([back-1.86,y,z,1,q])
        }
        if(rehearsal)for(let i=0;i<3;i++){
          const x=back-5-i*2.5
          fit(x,mid,.44,.58,1.08,metal)
          box(x,y+1.19,mid,.095,.35,.66,'#28282a')
        }
      }
    }
    if(f.id==='B2'){
      // The cut B1 deck is also the ceiling over the parking approach.
      for(const z of [8,12,16,20,24,28,32])
        box(48,y+.008,z,6,.015,.1,'#efe4c5')
      for(const z of [8,32])board(54,y,z,.66,3.7,.66,stone)
    }
    // Subtract adjacent rooms from each perimeter. Leave the atrium,
    // balcony fronts and upper flight arrivals open.
    for(const r of f.rooms){
      if(f.id==='1'&&!r.wing)continue
      for(const axis of ['x','z'])for(const sign of [-1,1]){
        const along=axis==='x',a=along?r.z:r.x,b=a+(along?r.d:r.w)
        const fixed=(along?r.x:r.z)+(sign>0?(along?r.w:r.d):0)
        const cuts=[a,b]
        for(const q of f.rooms){
          const c=along?q.z:q.x
          for(const v of [c,c+(along?q.d:q.w)])if(v>a&&v<b)cuts.push(v)
        }
        for(const [,to,,,u,v,w] of links)if(to===f.id&&(along?u:v)===fixed){
          for(const t of [-1,1]){
            const p=(along?v:u)+t*w/2
            if(p>a&&p<b)cuts.push(p)
          }
        }
        cuts.sort((a,b)=>a-b)
        for(let j=1;j<cuts.length;j++){
          const start=cuts[j-1],end=cuts[j],m=(start+end)/2,k=fixed+sign*.01
          if(end-start<.01||f.rooms.some(q=>covers(q,along?k:m,along?m:k)))continue
          if(links.some(([,to,,,u,v,w])=>to===f.id&&(along?u:v)===fixed&&Math.abs(m-(along?v:u))<w/2))continue
          if(r.wing){
            if(f.id==='1'&&along&&fixed===40)continue
            panel(f,axis,fixed,start,end,ceiling-.11,stone)
            continue
          }
          if(f.id==='2'&&((along&&fixed<=32)||(!along&&fixed<=32&&m<40)||(!along&&fixed===40&&m<40)))continue
          if(f.id==='5'&&along&&fixed===102){panel(f,axis,fixed,start,end,3.3,stone);continue}
          if(f.id==='5'&&((along&&fixed<=32)||(!along&&m<40))){
            if(fixed!==40)panel(f,axis,fixed,start,end,1.05,metal)
            continue
          }
          if(['3','8','9'].includes(f.id)){
            if((along&&sign>0)||(!along&&(f.id==='3'||m>=60)))panel(f,axis,fixed,start,end,1.08,oak)
            else if(f.id==='3'&&along&&fixed===54)panel(f,axis,fixed,start,end,1.1,oak)
            continue
          }
          if(f.id==='5'&&((along&&fixed>98)||(!along&&m>98))){
            panel(f,axis,fixed,start,end,3.3,stone)
            continue
          }
          const dark=f.id==='B1'&&r.x>=40||f.id==='2'&&r.x>=56
          panel(f,axis,fixed,start,end,H,dark?'#29232a':stone,false)
        }
      }
    }
    for(const {axis,fixed,a,b,openings} of f.screens){
      let start=a
      const h=fixed>=106||a>=106?ceiling-.11:Math.min(H,3.7)
      for(const [lo,hi] of openings){
        panel(f,axis,fixed,start,lo,h,stone)
        const x=axis==='x'?fixed:(lo+hi)/2,z=axis==='x'?(lo+hi)/2:fixed
        board(x,y+2.8,z,axis==='x'?.23:hi-lo,h-2.8,axis==='x'?hi-lo:.23,oak)
        for(const t of [lo,hi])box(axis==='x'?fixed:t,y+1.4,axis==='x'?t:fixed,.24,2.8,.24,metal)
        start=hi
      }
      panel(f,axis,fixed,start,b,h,stone)
    }
    for(const {x,z,kind} of f.features)if(kind==='restroom'){
      if(x===108){
        fit(106.55,10.14,.77,.54,.44,'#e4e3de')
        box(106.26,y+.72,10.14,.18,.53,.57,stone)
        box(106.91,y+1.04,9.16,1.24,.055,.06,silver)
        fit(106.65,12.34,.92,.68,.81,stone)
        box(106.65,y+.84,12.34,.96,.06,.72,'#faf8ee')
        box(106.14,y+1.54,12.34,.05,1,.82,'#a5bec0')
        emit(106.41,y+2.18,12.34,.28,.08,.83,'crew-wash')
        continue
      }
      board(x,y,z+1.55,2.7,.84,.72,stone)
      box(x,y+.86,z+1.55,2.76,.1,.74,'#eeeadd')
      box(x,y+1.6,z+1.86,2.7,1,.045,'#9eb5c2')
      emit(x,y+2.3,z+1.73,2,.08,.14,'vanity')
    }
    for(const r of f.rooms)if(f.id!=='1'&&!r.wing&&r.w>=9&&r.d>=8&&r.x<56){
      for(let x=r.x+4;x<r.x+r.w-1;x+=6)for(let z=r.z+4;z<r.z+r.d-1;z+=6){
        if(f.cuts.some(q=>inRect(x,z,q))||links.some(([from,,a,b,u,v,w])=>from===f.id&&x>=a-w/2&&x<=u+w/2&&z>=b-w/2&&z<=v+w/2))continue
        const ceiling=Math.min(H,3.75)
        box(x,y+ceiling-.38,z,.04,.72,.04,metal)
        emit(x,y+ceiling-.78,z,.48,.12,.48,'foyer')
      }
    }
  }
  // Stair stringers, open ends at both levels. The basement flight also
  // needs a guard on three sides of the opening in the street floor.
  for(const [a,b,x,z,u,v,w] of links){
    const low=plans.find(f=>f.id===a),high=plans.find(f=>f.id===b)
    const span=Math.abs(u-x)||Math.abs(v-z),n=Math.ceil(span*2)
    for(const f of [low,high])f.footprints.push({kind:'step',points:x===u?
      [[x-w/2,z],[x+w/2,z],[u+w/2,v],[u-w/2,v]]:
      [[x,z-w/2],[x,z+w/2],[u,v+w/2],[u,v-w/2]]})
    if(a==='1')continue
    for(const sign of [-1,1]){
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,h=low.y+(high.y-low.y)*t
        const p=x+t*(u-x)+(x===u?sign*w/2:0),q=z+t*(v-z)+(z===v?sign*w/2:0)
        board(p,h-.2,q,x===u?.11:span/n,1.15,z===v?.11:span/n,metal)
      }
      if(a==='B1')board(23,0,z+sign*w/2,10,1.08,.12,oak)
      if(a==='2'&&b==='5'&&sign<0)board(10,6,z+sign*w/2,4,1,.12,metal)
    }
    if(a==='B1')board(x,0,z,.12,1.08,w,oak)
    // Where a run cuts an upper deck, protect the long edges and the
    // drop over its foot. Keep the head flush and clear for the return.
    if((a==='5'&&b==='7')||a==='7'){
      for(const s of [-1,1])board((x+u)/2,high.y,z+s*w/2,u-x,1.04,.12,oak)
      board(x,high.y,z,.12,1.04,w,oak)
    }
    if(a==='2'&&b==='5')board(8,6,29.5,.12,1.1,5,metal)
  }
  // Visitor seating blocks, with cross aisles and breaks at the rear portals.
  // All seats look along +x toward their own stage.
  function rows(code,x,z,count,blocks,tint,arc){
    const f=plans.find(f=>f.id===code),y=f.y
    for(let j=0;j<count;j++)for(const [l,r] of blocks){
      const row=x+j*1.46+(j>=6?1.25:0)
      const center=(l+r)/2
      f.furniture.push([row+arc*center*center,z+center,.55,r-l])
      contact(row+arc*center*center,z+center,.38,r-l-.2,y,y+.95,'smooth')
      for(let t=l+.38;t<r;t+=.81){
        const a=row+arc*t*t,b=z+t
        chairs.push([a,y,b])
        box(a,y+.435,b,.53,.15,.68,tint)
        box(a-.25,y+.69,b,.12,.66,.69,tint)
        box(a,y+.19,b,.23,.38,.37,metal)
        box(a,y+.63,b-.35,.55,.08,.055,'#422c26')
      }
    }
  }
  const wide=[[-12,-8],[-6,-1],[1,6],[8,12]],small=[[-7,-4],[-2.4,2.4],[4,7]]
  rows('B1',44,10.5,10,small,'#393840',0)
  rows('B1',44,29.5,9,small,'#27242b',.012)
  rows('5',76,-3,4,[[-3,-1],[1,3]],'#37393d',0)
  rows('2',60,20,11,wide,'#9c363a',.011)
  rows('3',61,20,3,wide,'#a43a40',.007)
  rows('7',64,20,10,wide,'#8c2c25',.011)
  rows('8',62,20,3,wide,'#a43a2e',.006)
  rows('9',61,20,2,wide,'#b54333',.006)
  for(const [y,x,z,w,d,h,kind] of [[-5.5,60,10.5,12,17,5.25,'east'],
    [-5.5,60,29.5,12,17,5.25,'west'],[6,79,20,12,30,9.6,'play'],[23,82,20,12,30,14,'concert']]){
    const concert=kind==='concert',black='#211f26',face=concert?'#ebbd83':'#3a363c'
    const plan=plans.find(f=>f.y===y)
    const stage={x:x+.05,z:z-d*.37,w:w-.7,d:d*.74}
    plan.stages??=[]
    plan.stages.push(stage)
    const side=kind==='east'?-1:1
    const edge=z+side*d*.37
    plan.features.push({kind:'activity',id:'stage-'+kind,name:'Stage',x:x+5,z,to:[]})
    plan.footprints.push({kind:'step',points:[[x+4,edge],[x+6,edge],[x+6,edge+side*.99],[x+4,edge+side*.99]]})
    for(let i=0;i<3;i++){
      const h=(i+1)*.1375
      const t=edge+side*(2.5-i)*.33
      box(x+5,y+h/2,t,2,h,.33,face)
      contact(x+5,t,2,.33,y,y+h,'roof')
    }
    box(x+w/2-.3,y+.275,z,w-.7,.55,d*.74,face)
    contact(x+w/2-.3,z,w-.7,d*.74,y,y+.55,'roof')
    for(const s of [-1,1]){
      const half=kind==='west'?4:d*.35
      if(kind!=='east')board(x,y,z+s*(half+1),.65,h-1,2,concert?'#d4a674':black)
      for(let i=0;i<10;i++){
        const u=x-19+i*2.8
        box(u,y+h/2,z+s*(d/2-.24),.32,h,.28,concert?'#ede5d1':black)
        if(concert)emit(u,y+h*.6,z+s*(d/2-.5),.75,2,.18,'sconce')
      }
    }
    box(x+w-.3,y+h*.48,z,.22,h*.94,d*.72,concert?'#be804c':kind==='west'?'#dfd3b4':black)
    box(x-4,y+h,z,32,.15,d,concert?'#be9363':black)
    for(let j=0;j<5;j++){
      box(x-16+6*j,y+h-.18,z,.18,.23,d,metal)
      for(let i=-2;i<=2;i++)emit(x-16+6*j,y+h-.37,z+i*d*.16,.32,.2,.28,'stage')
    }
    if(concert)for(let j=-19;j<=19;j++){
      const h=3+3*Math.abs(Math.cos(j*.23))
      box(x+w-.6,y+4+h/2,z+j*.35,.29,h,.27,'#dfceac')
    }
  }
  for(const z of [1,34]){
    box(27,-.34,z+2.5,26,.18,5,'#f7e6d8')
    for(let j=0;j<10;j++)emit(15+j*2.6,-.47,z+2.5,.3,.07,.3,'atelier')
  }
  for(let i=0;i<16;i++)box(76.5,16.012,-6.75+i*.5,17,.024,.49,i%2?'#ba8755':'#c9915e')
  const ph=plans.find(f=>f.id==='2'),y2=ph.y
  const fixture=(x,z,w,d,h,c)=>{
    board(x,y2,z,w,h,d,c)
    ph.furniture.push([x,z,w,d])
  }
  const walnut='#603329',rib='#8e5438'
  // The original wall gap was six metres across. Give it one walkable
  // centre, inboard and outboard sightlines and continuous side contact.
  for(const sign of [-1,1]){
    panel(ph,'x',40,sign<0?0:21.8,sign<0?18.2:40,3.7,'#59382e')
    contact(40,20+sign*1.35,.07,.9,y2,y2+2.7,'smooth')
    ph.footprints.push({kind:'partition',points:[[39.965,20+sign*.9],
      [40.035,20+sign*.9],[40.035,20+sign*1.8],[39.965,20+sign*1.8]]})
    for(let j=0;j<22;j++){
      const z=20+sign*(1.91+j*.219)
      box(39.85,y2+1.85,z,.15,3.7,.062,j%3?walnut:rib)
    }
    box(40,y2+1.35,20+sign*1.777,.21,2.7,.05,metal)
  }
  board(40,y2+2.7,20,.21,1,3.6,walnut)
  box(39.71,y2+3.04,20,.21,.64,4.62,'#211c20')
  for(let j=-10;j<=10;j++)box(39.83,y2+3.54,20+j*.212,.12,.33,.06,rib)
  // A strip of tactile ribs on the existing landing stops at the sill.
  for(let j=-2;j<=2;j++)box(36,y2+.007,20+j*.064,7.94,.014,.028,'#c6a665')
  // The foyer soffit ends before the balcony slab and misses both flights.
  box(47,y2+3.78,20,14,.16,30,'#563b31')
  for(const z of [6,34])emit(47,y2+3.68,z,13.4,.04,.07,'play-cove')
  for(let j=-6;j<=6;j++)emit(39.46,y2+3.674,20+j*.42,.09,.055,.09,'play-entry')
  box(39.17,y2+3.78,20,1.66,.16,6.4,walnut)
  // Quiet woven colour changes, with a clear, centred path to the house.
  const carpet=['#986e57','#9d735b','#905f4f','#a3775c','#936851']
  for(let i=0;i<17;i++)for(let j=0;j<37;j++)
    box(40.6+i*.8,y2+.003,5.6+j*.8,.799,.006,.799,carpet[(i*7+j*3+i*j)%5])
  // Rounded ottomans face across the foyer, away from the entrance queue.
  // One seat transform per cushion. Keep both ends of the stairs clear.
  for(const z of loungeSeats){
    ph.furniture.push([42.6,z,2.08,.72])
    contact(42.6,z,2.08,.72,y2,y2+.51,'smooth')
    for(const sign of [-1,1]){
      chairs.push([42.6+sign*.68,y2,z,sign])
    }
  }
  // Public counter fronts. Production circulation is stage-side.
  for(const [x,z,d] of [[41.68,32,4],[53.3,26.9,2.5]]){
    fixture(x,z,.8,d,1.02,walnut)
    box(x,y2+1.055,z,.94,.07,d+.08,'#ebd7b6')
    const dir=x<45?1:-1
    for(let i=0;i<18;i++)box(x+dir*.409,y2+.53,z+d*((i+.5)/18-.5),.018,.83,d/23,rib)
    emit(x+dir*.43,y2+.955,z,.03,.042,d,'play-counter')
  }
  const fifth=plans.find(f=>f.id==='5'),y5=fifth.y
  // One solid run between successive window reveals. Sidelights have
  // continuous contact up to their head, with a real aperture for each pair.
  for(const glass of [false,true]){
    const axis=glass?'z':'x',line=glass?30:68,H=glass?3.3:3.6
    let start=glass?68:5
    for(const q of exhibitionDoors.filter(q=>q.glass===glass)){
      const center=glass?q.x:q.z,edge=glass?.9:3.14
      panel(fifth,axis,line,start,center-edge,H,'#e4e0d6')
      if(!glass)for(const sign of [-1,1]){
        const z=center+sign*2.02
        board(68,y5,z,.14,.42,2.24,'#a69887')
        contact(68,z,.06,2.24,y5+.42,y5+2.7,'smooth')
        fifth.footprints.push({kind:'partition',points:[[67.93,z-1.12],[68.07,z-1.12],[68.07,z+1.12],[67.93,z+1.12]]})
      }
      board(q.x,y5+2.7,q.z,glass?1.8:.16,H-2.7,glass?.16:6.28,'#e4e0d6')
      for(const sign of [-1,1])box(q.x+(glass?sign*.935:0),y5+1.35,
        q.z+(glass?0:sign*.935),glass?.07:.19,2.7,glass?.19:.07,silver)
      start=center+edge
    }
    panel(fifth,axis,line,start,glass?83.71:28,H,'#e4e0d6')
  }
  // The 6 x 8 ceiling modules, gallery 2 track rectangle and contrasting
  // flush vents follow the hire sheets and both empty-room photographs.
  box(76.57,y5+3.66,16.5,17.14,.12,23,'#b6ad9c')
  for(let i=1;i<24;i++)box(68+17.14*i/24,y5+3.56,16.5,i%4?.018:.075,.07,23, i%4?stone:metal)
  for(let j=1;j<32;j++)box(76.57,y5+3.53,5+23*j/32,17.14,.05,j%4?.018:.075,j%4?stone:metal)
  for(let i=0;i<6;i++)for(let j=0;j<8;j++)
    emit(68+17.14*(i+.5)/6,y5+3.49,5+23*(j+.5)/8,.48,.045,.48,'gallery-grid')
  box(75.855,y5+3.36,34.5,15.71,.12,9,'#f1eee5')
  for(const z of [31.5,34.5,37.5]){
    box(75.855,y5+3.26,z,12,.08,.044,silver)
    for(let i=0;i<4;i++){
      const x=71.355+i*3
      box(x,y5+3.14,z,.13,.19,.13,'#e6e3db')
      emit(x,y5+3.025,z,.12,.045,.12,'gallery-track')
      if(z<37)for(const offset of [-.06,.06])box(x,y5+3.292,z+1.5+offset,2.15,.014,.032,metal)
    }
  }
  for(let i=0;i<=4;i++)box(69.855+i*3,y5+3.26,34.5,.04,.07,6,silver)
  return {paint,chairs,lights,circulation,contact,at}
}
// Keep an occupied moving car across district replacement. Only the car
// batch and its controller travel. Static walls and gate contacts belong
// to the new store. The controller uses theatre-relative heights.
const rides=new WeakMap()
function createCars(T,plans,x,z,y){
  const carrier=new T.Group(),parts=[],gates=[]
  const state={carrier,parts,gates,datum:0}
  const banks=defaultLiftBanks(plans)
  let prime=false
  const stops=new Map(plans.map(f=>[f.id,f.y]))
  for(const bank of banks){
    const depth=(bank.z-z)*bank.dir
    const near=Math.abs(x-bank.xs[0])<1.48&&depth>-.55&&depth<2.5
    const landing=near&&bank.levels.find(code=>Math.abs(stops.get(code)-y)<1.1)
    const first=landing||bank.levels.find(code=>code==='1')
    if(first)bank.levels=[first,...bank.levels.filter(code=>code!==first)]
    if(landing)prime=true
  }
  const game=Object.create(G)
  Object.defineProperties(game,{
    mode:{get:()=>prime?'mount':G.mode},
    time:{get:()=>prime?{dt:.06}:G.time},
    player:{value:{pos:{set y(value){G.player.pos.y=state.datum+value}},get vel(){return G.player.vel}}}
  })
  const api=state.api=installLifts({G:game,T,root:carrier,base:0,plans,liftBanks:banks,
    wall:(...args)=>parts.push([true,args]),box:(...args)=>parts.push([false,args]),zone:()=>{}})
  api.bind((x,z)=>{const gate={x,z};gates.push(gate);return gate})
  // Pose an occupied landing before exposing either the doors or the gates.
  // At 1.95/s the ninth 60 ms step reaches full travel. No destination set.
  if(prime)for(let i=0;i<9;i++)api.tick(x,z,y,true)
  prime=false
  return state
}
function discardCars(state){
  state.api.dispose()
  state.carrier.traverse(m=>{
    m.geometry?.dispose()
    m.material?.dispose()
    m.dispose?.()
  })
}
function mountCars(T,plans,root,wall,box,contact,datum,x,z,y){
  const player=G.player
  let state=rides.get(player)
  if(state&&(!state.api.ridingFrom(x,z)||!(Math.abs(state.api.surface(x,z,null,y)-y)<.1))){
    if(!state.carrier.parent)discardCars(state)
    rides.delete(player)
    state=null
  }
  state??=createCars(T,plans,x,z,y)
  if(player)rides.set(player,state)
  state.datum=datum
  const {api,carrier,gates,parts}=state
  for(const [fixed,args] of parts)(fixed?wall:box)(...args)
  const solids=gates.map(g=>contact(g.x,g.z,1.6,.14,g.lo,g.top,'smooth'))
  root.add(carrier)
  return {...api,
    tick(u,v,feet,inside){
      if(carrier.parent!==root)return
      x=u;z=v
      api.tick(u,v,feet,inside)
      for(let i=0;i<solids.length;i++){
        const gate=solids[i]
        if(!gate)continue
        gate.lo=datum+gates[i].lo
        gate.top=datum+gates[i].top
      }
    },
    dispose(){
      if(carrier.parent!==root)return
      carrier.removeFromParent()
      if(rides.get(player)===state){
        if(api.ridingFrom(x,z)){api.dispose();return}
        rides.delete(player)
      }
      discardCars(state)
    }
  }
}

function attachRooms({T,parent,origin,base,A,B,plans,rooms}){
  const {chairs,paint,at,contact}=rooms
  const root=new T.Group(),[ox,oz]=at(0,0)
  root.matrixAutoUpdate=false
  root.matrix.set(A.dx,0,B.dx,ox, 0,1,0,base, A.dz,0,B.dz,oz, 0,0,0,1)
  root.matrixWorldNeedsUpdate=true
  root.name=name
  parent.add(root)
  const box=(...args)=>paint.push(args)
  const wall=(x,y,z,w,h,d,c)=>{
    box(x,y+h/2,z,w,h,d,c)
    contact(x,z,w,d,y,y+h,'smooth')
  }
  // Round café light in a solid panel, backed by the continuous fixed
  // pane. Keep both faces and the reveal in the same local basis.
  const surround=new T.Shape()
  surround.moveTo(-1.5,-1.52)
  surround.lineTo(1.5,-1.52)
  surround.lineTo(1.5,1.52)
  surround.lineTo(-1.5,1.52)
  surround.closePath()
  const aperture=new T.Path()
  aperture.absarc(0,0,1,0,2*Math.PI,true)
  surround.holes.push(aperture)
  const frame=new T.Mesh(new T.ExtrudeGeometry(surround,{
    depth:.12,bevelEnabled:false,curveSegments:28
  }),new T.MeshStandardMaterial({color:0xe4daca,roughness:.78}))
  frame.position.set(28.5,1.52,32.94)
  frame.userData={componentId:id+'/cafe-frame',glass:false,lightSource:false}
  root.add(frame)
  const rim=new T.Mesh(new T.TorusGeometry(1,.045,8,56),
    new T.MeshStandardMaterial({color:0x494444,metalness:.42,roughness:.38}))
  rim.position.set(28.5,1.52,32.93)
  rim.userData={componentId:id+'/cafe-rim',glass:false,lightSource:false}
  root.add(rim)
  // Permanent exhibition pairs. Hinge frame in plan metres, including
  // the local rotation of the long gallery. Contacts use that same pivot.
  const fifth=plans.find(f=>f.id==='5'),level=fifth.y
  // The cover owner carries the full local basis, including the survey shear.
  const shelter=G.sys.rainCovers??=new Map()
  const volumes=fifth.rooms.filter(r=>r.name==='Gallery 1'||r.name==='Gallery 2')
    .map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:level-.2,
      top:level+(r.name==='Gallery 1'?3.72:3.42)}))
  const foyer=plans.find(f=>f.id==='2')
  volumes.push({x:48,z:20,w:16,t:40,bottom:foyer.y-.2,top:foyer.y+3.9})
  volumes.push({x:117.5,z:20,w:23,t:38,bottom:-17.7,top:37.55})
  const cover=()=>{if(root.parent===parent)shelter.set(root,volumes)}
  const uncover=()=>shelter.delete(root)
  cover()
  parent.addEventListener('added',cover)
  parent.addEventListener('removed',uncover)
  root.addEventListener('removed',uncover)
  const cube=new T.BoxGeometry()
  const clear=new T.MeshPhongMaterial({color:0xb3ced3,side:T.DoubleSide,transparent:true,opacity:.23,depthWrite:false})
  const paneGlass=clear.clone()
  paneGlass.side=T.DoubleSide
  const bronze=new T.MeshStandardMaterial({color:0x342725,roughness:.47})
  const trim=new T.MeshStandardMaterial({color:0x98928a,metalness:.55,roughness:.34})
  const shape=new T.Shape()
  shape.moveTo(-.422,0)
  shape.lineTo(.422,0)
  shape.lineTo(.422,2.68)
  shape.lineTo(-.422,2.68)
  shape.closePath()
  const eye=new T.Path()
  eye.absarc(0,1.51,.228,0,Math.PI*2,true)
  shape.holes.push(eye)
  const leafBody=new T.ExtrudeGeometry(shape,{depth:.065,bevelEnabled:false,curveSegments:24})
  const light=new T.CircleGeometry(.228,32)
  // Brushed flutes and plain poster bands. No campaign artwork.
  const drum=new T.CylinderGeometry(1,1,1,40)
  const weave=new Uint8Array(32*32*4)
  for(let k=0;k<1024;k++){
    const a=(k%32),b=k>>5,v=210+((a*7+b*3)%17)+((a+b)%2)*24
    weave.set([v,v,v,255],k*4)
  }
  const cloth=new T.DataTexture(weave,32,32)
  cloth.wrapS=cloth.wrapT=T.RepeatWrapping
  cloth.repeat.set(10,3)
  cloth.minFilter=T.LinearMipmapLinearFilter
  cloth.magFilter=T.LinearFilter
  cloth.generateMipmaps=cloth.needsUpdate=true
  const plum=new T.MeshStandardMaterial({color:0x81273f,map:cloth,roughness:.96})
  const timber=new T.MeshStandardMaterial({color:0x72402c,roughness:.54})
  const round=(x,h,z,r,d,material)=>{
    const mesh=new T.Mesh(drum,material)
    mesh.position.set(x,foyer.y+h,z)
    mesh.scale.set(r,d,r)
    mesh.userData={componentId:id+'/playhouse/finish/'+root.children.length,
      glass:false,lightSource:false}
    root.add(mesh)
  }
  const cushion=new T.Shape()
  cushion.moveTo(-.68,-.36)
  cushion.lineTo(.68,-.36)
  cushion.absarc(.68,0,.36,-Math.PI/2,Math.PI/2,false)
  cushion.lineTo(-.68,.36)
  cushion.absarc(-.68,0,.36,Math.PI/2,Math.PI*1.5,false)
  const seatBody=new T.ExtrudeGeometry(cushion,{depth:.47,bevelThickness:.015,bevelSize:.008,bevelSegments:2,curveSegments:12})
  for(const z of loungeSeats){
    const seat=new T.Mesh(seatBody,plum)
    seat.rotation.x=-Math.PI/2
    seat.position.set(42.6,foyer.y+.025,z)
    seat.userData={componentId:id+'/playhouse/seat/'+z,glass:false,lightSource:false}
    root.add(seat)
  }
  for(const sign of [-1,1]){
    for(const [x,off,r] of [[38.84,2.96,.57],[44.95,2.62,.43],[50.94,2.62,.43]]){
      const z=20+sign*off
      rooms.column(x,z,r,foyer.y)
      foyer.furniture.push([x,z,2*r,2*r])
      round(x,.39,z,r,.78,trim)
      round(x,1.59,z,r+.008,1.62,timber)
      round(x,3.05,z,r,1.3,trim)
      for(const y of [.07,.78,2.4])round(x,y,z,r+.02,.035,bronze)
      if(x<40)for(let j=0;j<48;j++){
        const a=Math.PI*j/24
        for(const [y,h] of [[.41,.68],[3.06,1.26]])
          box(x+r*Math.cos(a),foyer.y+y,z+r*Math.sin(a),.014,h,.014,'#6b635e')
      }
    }
  }
  const face=document.createElement('canvas')
  face.width=768
  face.height=112
  const ctx=face.getContext('2d')
  ctx.fillStyle='#19161a'
  ctx.fillRect(0,0,768,112)
  ctx.textAlign='center'
  ctx.fillStyle='#fff6ec'
  ctx.font='bold 65px sans-serif'
  ctx.fillText('Playhouse',384,69)
  ctx.font='22px sans-serif'
  ctx.fillText('プレイハウス',384,100)
  const label=new T.CanvasTexture(face)
  label.colorSpace=T.SRGBColorSpace
  const plaque=new T.Mesh(new T.PlaneGeometry(4.58,.62),new T.MeshBasicMaterial({map:label}))
  plaque.rotation.y=-Math.PI/2
  plaque.position.set(39.595,foyer.y+3.04,20)
  plaque.userData={componentId:id+'/playhouse/name',glass:false,lightSource:false}
  root.add(plaque)
  const moves=[]
  for(const [i,q] of [...exhibitionDoors,playEntry].entries()){
    const level=q.foyer?foyer.y:fifth.y
    const frame=new T.Group()
    root.add(frame)
    frame.position.set(q.x,level,q.z)
    frame.rotation.y=q.turn
    const add=(parent,geometry,material,x,y,z,w=1,h=1,d=1)=>{
      const mesh=new T.Mesh(geometry,material)
      mesh.position.set(x,y,z)
      mesh.scale.set(w,h,d)
      mesh.userData={componentId:id+(q.foyer?'/playhouse/':'/gallery/')+i+'/'+parent.name+'/'+parent.children.length,
        glass:material===clear||material===paneGlass,lightSource:false}
      parent.add(mesh)
      return mesh
    }
    const pair=[]
    for(const sign of [-1,1]){
      const hinge=new T.Group()
      hinge.name=sign<0?'left':'right'
      // Attach the moving pair only once both leaves clear the occupant.
      hinge.position.x=sign*.852
      const center=-sign*.426
      if(q.glass){
        add(hinge,cube,clear,center,1.35,0,.844,2.56,.025)
        for(const y of [.04,2.66])add(hinge,cube,trim,center,y,0,.844,.07,.06)
        add(hinge,cube,trim,center,1.12,0,.844,.026,.036)
      }else{
        if(q.foyer){
          add(frame,leafBody,bronze,sign*1.35,.01,-.0325)
          add(frame,light,paneGlass,sign*1.35,1.52,0)
        }else add(frame,cube,clear,sign*2.02,1.56,0,2.24,2.28,.032)
        add(hinge,leafBody,bronze,center,.01,-.0325)
        add(hinge,light,paneGlass,center,1.52,0)
      }
      const pull=-sign*.755
      for(const side of [-1,1])add(hinge,cube,trim,pull,1.2,side*.054,.035,.96,.052)
      if(q.glass)for(const h of [.78,1.62])
        add(hinge,cube,trim,pull,h,0,.032,.04,.066)
      // Project the handles into the walking column. No climbable step at
      // the top of a pull or ankle-height gap in the horizontal solver.
      // Keep the thin edge at the jamb, not a full-width handle envelope.
      const parts=[
        {u:center,w:.422,d:.0325,gate:null},
        {u:pull,w:.0175,d:.08,gate:null}
      ]
      pair.push({sign,hinge,parts})
    }
    let t=0
    const swing=k=>1.55*k*k*(3-2*k)
    // A and B need not be perpendicular. Transform both leaf vectors,
    // then bound the resulting parallelogram in its long-axis frame.
    const pose=(angle,commit,px,pz,radius)=>{
      for(const {sign,hinge,parts} of pair){
        const turn=sign*(q.glass?1:-1)*angle
        if(commit)hinge.rotation.y=turn
        const c=Math.cos(q.turn+turn),s=Math.sin(q.turn+turn)
        const ux=A.dx*c-B.dx*s,uz=A.dz*c-B.dz*s
        const vx=A.dx*s+B.dx*c,vz=A.dz*s+B.dz*c
        const length=Math.hypot(ux,uz),a=ux/length,b=uz/length
        const hx=q.x+hinge.position.x*Math.cos(q.turn)
        const hz=q.z-hinge.position.x*Math.sin(q.turn)
        const ox=hx*A.dx+hz*B.dx,oz=hx*A.dz+hz*B.dz
        for(const part of parts){
          const {u,w,d}=part
          const x=ox+u*ux,z=oz+u*uz
          const half=w*length+d*Math.abs(a*vx+b*vz),depth=d*Math.abs(a*vz-b*vx)
          if(!commit){
            const dx=px-x,dz=pz-z
            if(Math.hypot(Math.max(0,Math.abs(dx*a+dz*b)-half),
              Math.max(0,Math.abs(dz*a-dx*b)-depth))<radius)return false
          }else{
            const wx=origin.x+root.matrix.elements[12]+x,wz=origin.z+root.matrix.elements[14]+z
            const gate=part.gate??=rooms.galleryGate(wx,wz,half,depth,a,b,level+.005,2.69)
            if(!gate)continue
            gate.x=wx
            gate.z=wz
            gate.c=a
            gate.s=-b
            gate.hx=half
            gate.hz=depth
          }
        }
      }
      return true
    }
    let ready=false
    const mount=()=>{
      const player=G.player?.pos
      if(player&&Math.abs(player.y-origin.y-base-level)<2.7){
        const px=player.x-origin.x-ox,pz=player.z-origin.z-oz
        const r=Math.max(.4,G.player.shape?.r||0)+.015
        let selected=-1
        if(pose(0,false,px,pz,r))selected=0
        else for(let i=20;i>0;i--)if(pose(swing(i/20),false,px,pz,r)){selected=i/20;break}
        if(selected<0){rooms.pending.add(q);return false}
        t=selected
      }
      pose(swing(t),true)
      for(const {hinge} of pair)frame.add(hinge)
      rooms.pending.delete(q)
      return ready=true
    }
    const update=(x,z,y,dt)=>{
      if(!ready&&!mount())return
      const d=Math.hypot(x-q.x,z-q.z)
      const near=y>=level-1.85&&y<level+2.7
      const goal=near&&d<(t>0?3.8:3.4)?1:0
      const next=Math.max(0,Math.min(1,t+(goal?1:-1)*Math.min(.08,dt)*3.35))
      if(next===t)return
      const start=swing(t),end=swing(next)
      if(near&&d<3){
        // Check the pair before moving either leaf. Midpoint intervals
        // bound every swept corner, even on the longest accepted frame.
        const n=Math.ceil(Math.abs(end-start)/.04),step=(end-start)/n
        const px=x*A.dx+z*B.dx,pz=x*A.dz+z*B.dz
        const radius=Math.max(.4,G.player.shape?.r||0)+.5*Math.abs(step)
        for(let j=0;j<n;j++)if(!pose(start+(j+.5)*step,false,px,pz,radius))return
      }
      t=next
      pose(end,true)
    }
    mount()
    moves.push(update)
  }
  rooms.galleryTick=(x,z,y)=>{for(const update of moves)update(x,z,y,G.time.dt)}
  const pos=G.player?.pos,datum=base+origin.y
  const dx=pos?.x-origin.x-ox,dz=pos?.z-origin.z-oz,det=A.dx*B.dz-A.dz*B.dx
  const lifts=mountCars(T,plans,root,wall,box,contact,datum,
    (dx*B.dz-dz*B.dx)/det,(dz*A.dx-dx*A.dz)/det,pos?.y-datum)
  for(const [x,y,z,sign=1,q] of chairs){
    const [u,v]=at(x,z)
    const m=new T.Matrix4().makeRotationY(A.yaw+sign*Math.PI/2)
    m.scale(new T.Vector3(.68/2.78,.51/.52,1)).setPosition(u,base+y,v)
    addBench(parent,m,origin,q?{get inside(){
      const p=G.player?.pos
      if(!p||Math.abs(p.y-origin.y-base-y)>.62)return false
      const u=p.x-origin.x-ox,v=p.z-origin.z-oz
      const det=A.dx*B.dz-A.dz*B.dx
      const a=(u*B.dz-v*B.dx)/det,b=(v*A.dx-u*A.dz)/det
      return covers(q,a,b)&&Math.abs(b-z)<.78&&a<=x+.05&&a>=x-1.45
    }}:undefined)
  }
  const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({
    roughness:.68,metalness:.04}),paint.length)
  const matrix=new T.Matrix4(),color=new T.Color()
  paint.forEach(([x,y,z,w,h,d,c],i)=>{
    batch.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z))
    batch.setColorAt(i,color.set(c))
  })
  batch.userData={componentId:id+'/interiors',glass:false,lightSource:false}
  root.add(batch)
  parent.addEventListener('removed',()=>{
    label.dispose()
    plaque.geometry.dispose()
    seatBody.dispose()
    drum.dispose()
    cloth.dispose()
    rooms.galleryTick=null
    cube.dispose()
    leafBody.dispose()
    light.dispose()
    frame.geometry.dispose()
    rim.geometry.dispose()
    lifts.dispose()
    batch.geometry.dispose()
    batch.dispose()
    root.traverse(obj=>obj.material?.dispose())
  })
  return lifts
}
export function apply(data,frame,key,i,j){
  if(i!==14550||j!==6448)return
  const marks=[[35.73020992,139.70851064],[35.72985283,139.70833361],
    [35.73037539,139.70808685],[35.72906027,139.70800638],[35.72925187,139.70744848]]
    .map(p=>frame.position(...p))
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.protected||b.model||b.profile||b.part||b.lift||
      b.residence||b.inferred||b.tiered||b.rim?.length!==1)continue
    const r=b.rim[0],n=r.length
    const indices=marks.map(([x,z])=>r.findIndex(([a,c])=>Math.hypot(a-x,c-z)<.9))
    if(indices.includes(-1))continue
    const [o,e,w]=indices
    if(![e,w].every(k=>k===(o+1)%n||o===(k+1)%n))continue
    install(b,r,o,e,w)
    return
  }
}
function install(b,r,o,e,w){
  const [ox,oz]=r[o],n=r.length
  const axis=k=>{
    const dx=r[k][0]-ox,dz=r[k][1]-oz,l=Math.hypot(dx,dz)
    return {dx:dx/l,dz:dz/l,l,edge:k===(o+1)%n?o:k,yaw:-Math.atan2(dz,dx)}
  }
  const A=axis(e),B=axis(w),det=A.dx*B.dz-A.dz*B.dx
  if(det<.98)return
  const at=(x,z)=>[ox+A.dx*x+B.dx*z,oz+A.dz*x+B.dz*z]
  const local=(p,q)=>[((p-ox)*B.dz-(q-oz)*B.dx)/det,((q-oz)*A.dx-(p-ox)*A.dz)/det]
  const sides=[A,B].map((a,i)=>{
    const point=(s,d=0)=>i?at(d,s):at(s,d)
    const [x,z]=point(park.mid,.24),sign=i?-1:1
    const nx=sign*a.dz,nz=-sign*a.dx
    // The two park bays share the same pier layout in facade metres.
    const piers=[2.6,9.5,a.l-1].map(s=>({s,center:point(s,-.65),width:1.1}))
    return {...a,point,nx,nz,piers,door:{x,z,normal:Math.atan2(nx,nz),width:park.span,length:park.span,id:id+(i?'-north':'-park'),primary:!i}}
  })
  const door=sides[0].door,plans=theatrePlans()
  let floor,terrain,origin,circulation,lifts,rooms,leaves=[],parkPairs=[]
  // Center the streaming map query between the park and production wing.
  // From the exterior sill its 80 m culling box misses the far galleries.
  const [mapX,mapZ]=at(65,20)
  function safeSlide(side,sign,old,next,p,q,feet,mount=false){
    if(feet< -1.85||feet>=head)return next
    const u=p-side.door.x,v=q-side.door.z
    const dx=sign*(u*side.dx+v*side.dz)
    const gap=Math.max(0,Math.abs(u*side.nx+v*side.nz)-.055)
    const rad=Math.max(.4,G.player?.shape?.r||0)+.035
    if(gap>=rad)return next
    const reach=Math.sqrt(rad*rad-gap*gap)
    const lo=(dx-reach-2.5)/2.55,hi=(dx+reach)/2.55
    if(old<=lo)return Math.min(next,lo)
    if(old>=hi)return Math.max(next,hi)
    return mount?(hi<=1?1:lo>=0?0:null):old
  }
  const feetNow=()=>G.player.pos.y-origin.y-floor
  const inside=(x,z)=>x>=0&&x<=129&&z>=-7&&z<=40&&(
    x<=40&&z>=0||plans.some(f=>f.rooms.some(r=>covers(r,x,z))))
  function levelAt(x,z,feet){
    const riding=lifts?.ridingFrom(x,z)
    if(riding)return riding
    for(const run of circulation.made){
      const t=run.dx?(x-run.x)/run.dx:(z-run.z)/run.dz
      if(t<0||t>1||Math.abs(run.dx?z-run.z:x-run.x)>run.w/2||Math.abs(feet-run.y-t*run.h)>1.5)continue
      return plans.find(f=>f.id===(t<.5?run.id:run.to))
    }
    let best,dist=3.6
    for(const f of plans){
      const d=Math.abs(feet-f.y)
      if(d<dist&&f.rooms.some(r=>covers(r,x,z))){dist=d;best=f}
    }
    return best
  }
  function paving(x,z){
    const d=Math.max(-x,-z,0),t=Math.min(1,d/8)
    return floor+(terrain(...at(x,z))+.018-floor)*t
  }
  Object.assign(b,{name,anchor:door,height:38,shape:'flat',pitched:false,unknown:false,
    detailTier:1,protected:true,authored:true,tile:'#8b949e'})
  b.campusArt={id,entryId:id+'-park',edgeHall:true,door:{x:mapX,z:mapZ},plans,approach:9,
    streetEdges:new Set([A.edge,B.edge]),
    splitContact(i,wall){
      const s=sides.find(s=>s.edge===i)
      if(!s)return false
      wall(ox,oz,...s.point(parkStart))
      wall(...s.point(parkEnd),...s.point(s.l))
      return true
    },
    blockedAt(p,q){
      const [x,z]=local(p,q)
      if(inside(x,z))return (x<.22&&Math.abs(z-park.mid)>park.span/2-.15)||(x<=40&&z<.22&&Math.abs(x-park.mid)>park.span/2-.15)
      let hit=false
      for(let i=0,j=n-1;i<n;j=i++){
        const [a,c]=r[i],[u,v]=r[j]
        if((c>q)!==(v>q)&&p<(u-a)*(q-c)/(v-c)+a)hit=!hit
      }
      return hit
    },
    tickEntry(p,q){
      if(!lifts||!origin)return
      const [x,z]=local(p,q)
      const feet=feetNow()
      lifts.tick(x,z,feet,inside(x,z))
      rooms?.galleryTick?.(x,z,feet)
      for(const mount of parkPairs)mount()
      for(const leaf of leaves){
        if(!leaf.mesh)continue
        const {side,sign,mesh,gate}=leaf
        const d=Math.hypot(p-side.door.x,q-side.door.z)
        // Keep the full opening while occupied, including a jump at the sill.
        const approach=feet>=-1.15&&feet<head?Math.min(1,Math.max(0,(6-d)/2.5)):0
        const target=approach*approach*(3-2*approach)
        const next=safeSlide(side,sign,leaf.open,leaf.open+Math.sign(target-leaf.open)*Math.min(Math.abs(target-leaf.open),G.time.dt*3.6),p,q,feet)
        if(next===leaf.open)continue
        leaf.open=next
        const [a,c]=side.point(park.mid+sign*(park.span/4+next*(park.span/2+.05)),.24)
        mesh.position.set(a,floor+1.71,c)
        gate.x=origin.x+a
        gate.z=origin.z+c
      }
    },
    walkAt(p,q){
      if(floor==null||!origin)return
      const [x,z]=local(p,q)
      if(inside(x,z)){
        const feet=feetNow()
        const car=lifts?.surface(x,z,null,feet)
        if(car!=null)return floor+car
        const step=circulation.surface(x,z,feet)
        if(step!=null)return floor+step
        // The district calls this with only a horizontal position. Never
        // make an overhead slab the ground while walking underneath it.
        const f=levelAt(x,z,feet)
        if(f&&Math.abs(feet-f.y)<1.15){
          if(f.cuts.some(r=>insideCut(x,z,r)))return
          for(const s of f.stages||[]){
            if(covers(s,x,z))return floor+f.y+.55
            const dz=s.z<6&&f.id==='B1'?s.z-z:z-s.z-s.d
            if(dz>=0&&dz<.99&&Math.abs(x-s.x-4.95)<=1)
              return floor+f.y+.1375*(3-Math.floor(dz/.33))
          }
          return floor+f.y
        }
        if(x>=0&&x<=40&&z>=0&&z<=40&&feet>=-1.15&&feet<2.5&&
          !plans.find(q=>q.id==='1').cuts.some(r=>insideCut(x,z,r)))return floor
        return
      }
      if(x>=-9&&z>=-9&&x<=16&&z<=16)return paving(x,z)
    },
    mapAt(p,q,feet){
      if(floor==null)return
      feet+=terrain(mapX,mapZ)-floor
      if(feet< -18.5||feet>37.8)return
      const [x,z]=local(p,q)
      const f=levelAt(x,z,feet)
      if(!f)return
      const room=f.rooms.find(r=>covers(r,x,z))
      const visiblePlans=rooms.pending.size?plans.map(level=>{
        const hidden=[...rooms.pending].filter(q=>level.id===(q.normal!=null?'1':q.foyer?'2':'5'))
        if(!hidden.length)return level
        return {...level,doors:level.doors.filter(([a,b])=>!hidden.some(q=>{
          const [u,v]=q.normal!=null?local(q.x,q.z):[q.x,q.z]
          return Math.hypot(u-a,v-b)<.01
        })),features:level.features.filter(p=>!hidden.some(q=>q.id&&p.id===q.id))}
      }):plans
      return {name,plans:visiblePlans,x,z,id:f.id,planAngle:-A.yaw,circulation,
        liftStops:lifts?.stops,room:room?.name||name,building:id}
    },
    roof(host,cap){
      // Leave the corner triangle to the sloping curtain wall. Keep the
      // remaining cap on its original vertices and use the same climb plane.
      const ids=r.map((_,i)=>i).filter(i=>i!==o)
      const triangles=ShapeUtils.triangulateShape(ids.map(i=>new Vector2(...r[i])),[])
      host.faces.splice(0,host.faces.length,...triangles.flat().map(i=>ids[i]))
      return {clipped:true,height(p,q){
        const [x,z]=local(p,q)
        return cap-30*Math.max(0,1-x/A.l-z/B.l)
      }}
    },
    interior(host,{box,tri,ground,store,offset,solid}){
      floor=host.base+.075
      terrain=ground
      origin=offset

      const piece=(x,y,z,w,h,d,c)=>box(...xyz(x,y,z),w,h,d,w>=d?A.yaw:B.yaw+Math.PI/2,c)
      function xyz(x,y,z){const [p,q]=at(x,z);return [p,floor+y,q]}
      function contact(x,z,w,d,lo,hi,type='wall',deck=false){
        if(!store)return
        const [p,q]=at(x,z)
        if(deck){
          // Exact nearest point on the four sheared edges. Preserve the
          // radius of the foot query at the rim without extending the deck.
          const cx=offset.x+p,cz=offset.z+q
          const hx=(Math.abs(A.dx)*w+Math.abs(B.dx)*d)/2
          const hz=(Math.abs(A.dz)*w+Math.abs(B.dz)*d)/2
          const edges=[[-1,A,B,w,d],[1,A,B,w,d],[-1,B,A,d,w],[1,B,A,d,w]]
            .map(([sign,u,v,l,h])=>[sign*v.dx*h/2,sign*v.dz*h/2,u.dx,u.dz,l/2])
          function project(a,b,out){
            const u=a-cx,v=b-cz
            let i=u,j=v
            if(Math.abs(u*B.dz-v*B.dx)>w*det/2||Math.abs(v*A.dx-u*A.dz)>d*det/2){
              let best=Infinity
              for(let k=0;k<4;k++){
                const e=edges[k]
                const t=Math.max(-e[4],Math.min(e[4],(u-e[0])*e[2]+(v-e[1])*e[3]))
                const m=e[0]+t*e[2],n=e[1]+t*e[3],dist=(m-u)**2+(n-v)**2
                if(dist<best){best=dist;i=m;j=n}
              }
            }
            out.u=i;out.v=j;out.x=cx+i;out.z=cz+j
            return Math.hypot(u-i,v-j)
          }
          return store.add(solid(cx,cz,hx,hz,0,offset.y+floor+lo,offset.y+floor+hi,type,{project}))
        }
        return store.add(solid(offset.x+p,offset.z+q,w/2,d/2,w>=d?A.yaw:B.yaw+Math.PI/2,
          offset.y+floor+lo,offset.y+floor+hi,type))
      }
      const wall=(x,z,w,d,lo,hi,c)=>{
        piece(x,(lo+hi)/2,z,w,hi-lo,d,c)
        contact(x,z,w,d,lo,hi)
      }
      const slab=(x,y,z,w,d)=>{
        piece(x,y-.1,z,w,.2,d,stone)
        contact(x,z,w,d,y-.2,y,'roof')
      }
      for(const f of plans){
        f.stages=[]
        f.features=f.features.filter(p=>!p.id?.startsWith("stage-"))
        f.footprints.length=0
        f.furniture.length=f.id==='1'?seats.length+1:0
      }
      rooms=buildRooms({plans,slab,contact,wall,piece,at})
      const atrium=plans.find(f=>f.id==='1')
      for(const side of sides)for(const {s,center:[a,c],width} of side.piers){
        const h=width/2
        if(store)store.add(solid(offset.x+a,offset.z+c,h,h,side.yaw,
          offset.y+host.base,offset.y+host.base+4.8,'wall'))
        if(s<16)atrium.footprints.push({kind:'partition',points:[
          [-h,-h],[h,-h],[h,h],[-h,h]
        ].map(([u,v])=>local(a+u*side.dx-v*side.dz,c+u*side.dz+v*side.dx))})
      }
      leaves=[]
      parkPairs=[]
      rooms.pending=new Set()
      const pending=rooms.pending
      if(store)for(const side of sides){
        const pair=[-1,1].map(sign=>({side,sign}))
        leaves.push(...pair)
        pending.add(side.door)
        const mount=()=>{
          if(!pending.has(side.door))return
          const p=G.player?.pos
          for(const l of pair){
            l.open=p?safeSlide(side,l.sign,0,0,p.x-offset.x,p.z-offset.z,p.y-offset.y-floor,true):0
            if(l.open==null)return
          }
          for(const l of pair){
            const [a,c]=side.point(park.mid+l.sign*(park.span/4+l.open*2.55),.24)
            l.a=a;l.c=c
            l.gate=store.add(solid(offset.x+a,offset.z+c,1.25,.055,side.yaw,
              offset.y+floor,offset.y+floor+3.42,'smooth',{sweepRadius:5.6,noGrip:true}))
            l.attach?.()
          }
          const d={...side.door,y:floor}
          if(side===sides[0])host.doors.unshift(d)
          else host.doors.push(d)
          if(pair[0].owner)(pair[0].owner.userData.miniDoorways??=[]).push(d)
          pending.delete(side.door)
        }
        mount()
        if(pending.has(side.door))parkPairs.push(mount)
      }
      rooms.column=(x,z,r,y)=>{
        if(!store)return
        const [p,q]=at(x,z)
        store.add({x:offset.x+p,z:offset.z+q,r:r+.04,lo:offset.y+floor+y,
          top:offset.y+floor+y+3.7,kind:'smooth',noGrip:true})
      }
      rooms.galleryGate=(x,z,w,d,a,b,y,h)=>{
        if(!store)return
        return store.add(solid(x,z,w,d,-Math.atan2(b,a),
          offset.y+floor+y,offset.y+floor+y+h,'smooth',{sweepRadius:2.35,noGrip:true}))
      }
      circulation=rooms.circulation
      contact(park.mid,0,park.span,.3,head,8)
      contact(0,park.mid,.3,park.span,head,8)
      // Granite bands continue through both sills. Use the same grade blend
      // on the park side as the walking surface.
      function point(x,z){
        const [p,q]=at(x,z)
        return [p,x>=0&&z>=0?floor:paving(x,z),q]
      }
      const groundCuts=plans.find(f=>f.id==='1').cuts
      for(let x=-9;x<40;x++)for(let z=-9;z<40;z++){
        if((x<0||z<0)&&(x>=16||z>=16))continue

        const outside=x<0||z<0
        const tint=outside?(Math.floor(Math.hypot(x+.5,z+.5))%4===0?'#88898a':'#cfcbc3'):
          ['#d6d0c4','#ddd8cb','#d9d4c8','#dad6ca'][(x*13+z*7+x*z)%4]
        for(const [u,v,w,d] of groundCuts.reduce(cut,[[x,z,1,1]])){
          const a=point(u,v),b=point(u+w,v),c=point(u+w,v+d),e=point(u,v+d)
          tri(a,e,c,tint);tri(a,c,b,tint)
        }
      }
      for(const swap of [false,true]){
        const bar=(x,z,w,d,...args)=>swap?wall(z,x,d,w,...args):wall(x,z,w,d,...args)
        if(swap)bar(40,20,.24,40,0,38,stone)
        else{
          bar(40,9,.24,18,0,6,stone)
          bar(40,31,.24,18,0,6,stone)
          bar(40,20,.24,4,3.1,6,stone)
          bar(40,20,.24,40,9.7,16,stone)
          bar(40,12,.24,24,16,19.7,stone)
          bar(40,20,.24,40,19.7,38,stone)
        }
        for(const [a,b] of (swap?[[0,3],[7,8],[12,32]]:[[0,3],[7,32]])){
          bar(32,(a+b)/2,.12,b-a,6,7.05,silver)
          const x=swap?(a+b)/2:32,z=swap?32:(a+b)/2
          piece(x,5.46,z,swap?b-a:.19,1,swap?.19:b-a,oak)
        }
        for(const side of [3,7])for(let k=0;k<24;k++){
          const y=(k+1)/4
          bar(20.25+k/2,side,.51,.12,0,y+.94,metal)
        }
        for(let i=0;i<14;i++){
          const a=1.5+i*2.82
          piece(swap?a:39.8,13,swap?39.8:a,swap?2.76:.16,4,swap?.16:2.76,'#526477')
          piece(swap?a:39.8,21,swap?39.8:a,swap?2.76:.16,3,swap?.16:2.76,'#82919b')
        }
      }
      // The guide marks dining on this side of 1F. The nearest public WC
      // symbols are on B1 and 2F, not behind this opening.
      // The shop sits below the 2F gallery. Its front returns before
      // the lift shaft at z=11.45. Keep the stair side clear through z=7.
      const partition=(x,z,w,d)=>{
        atrium.footprints.push({kind:'partition',points:[
          [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
      }
      for(const [x,z,w,d] of [[22,36.5,.16,7],[30,36.5,.16,7],[36.5,10,7,.16]]){
        wall(x,z,w,d,0,5.8,stone)
        partition(x,z,w,d)
      }
      rooms.shopGlass=[]
      for(const {axis,fixed,a,b,lo,hi} of frontages){
        const along=axis==='x'
        const rect=(u,v,t)=>along?[fixed,(u+v)/2,t,v-u]:[(u+v)/2,fixed,v-u,t]
        wall(...rect(a,b,.16),3.15,5.8,stone)
        wall(...rect(a,b,.18),3.04,3.15,metal)
        for(const [u,v] of [[a,lo],[hi,b]]){
          const frame=rect(u,v,.12)
          partition(...frame)
          contact(...frame,0,3.04)
          const strip=(s,y)=>along?[fixed,y,s]:[s,y,fixed]
          rooms.shopGlass.push([strip(u,.16),strip(v,.16),strip(v,3.04),strip(u,3.04)])
          if(!along&&u===hi)continue // round surround built by attachRooms
          const [x,z,w,d]=frame
          piece(x,.08,z,w,.16,d,metal)
          const count=Math.ceil((v-u)/1.85)
          for(let j=0;j<=count;j++){
            const s=u+.04+(v-u-.08)*j/count
            piece(...strip(s,1.6),.08,2.88,.08,silver)
          }
        }
      }
      // Keep the entry lane and both sides of the print table walkable.
      const display=(x,z,w,d,h)=>{
        wall(x,z,w,d,0,h,oak)
        piece(x,h+.025,z,w+.04,.05,d+.04,stone)
        atrium.furniture.push([x,z,w,d])
      }
      display(36.3,4.4,1.25,3.2,.85)
      display(39.35,5,.66,7,1)
      const inks=['#b44b39','#2e5867','#dba349','#749284']
      const paint=(...args)=>rooms.paint.push(args)
      for(let j=0;j<6;j++){
        const z=2+j*1.15
        paint(39.81,2.2,z,.07,1.18,.86,metal)
        paint(39.76,2.2,z,.04,1.08,.76,'#f7eed9')
        paint(39.73,2.24,z,.03,.8,.56,inks[j%4])
        paint(39.71,2.07,z,.02,.2,.34,inks[(j+2)%4])
        for(const sign of [-1,1]){
          paint(36.3+sign*.3,.94,3.15+j*.5,.43,.08,.35,inks[(j+sign+4)%4])
          paint(39.35,1.19,z+sign*.23,.32,.28,.31,inks[(j+sign+5)%4])
        }
      }
      // Suspended fixtures above the prints and café tables.
      const pendant=(x,z,y)=>{
        piece(x,(5.78+y)/2,z,.035,5.78-y,.035,metal)
        piece(x,y,z,.36,.14,.36,metal)
        piece(x,y-.09,z,.31,.04,.31,LANTERN)
        rooms.lights.push({id:id+'/retail/'+x+'/'+z,kind:'panel',position:[x,y-.09,z],
          floorId:'1',control:'dusk',group:'retail',lightSource:true})
      }
      for(const z of [3,4.4,5.8])pendant(36.3,z,3)
      display(26,39.38,3,.8,1)
      for(let i=0;i<7;i++)paint(24.8+i*.4,1.12,39.38,.31,.14,.42,i%2?stone:'#d79b53')
      for(const x of [23.5,28.5])for(const z of [35,38]){
        wall(x,z,1.1,.74,.74,.81,'#c58b58')
        piece(x,.37,z,.16,.74,.16,metal)
        pendant(x,z,2.6)
        atrium.furniture.push([x,z,1.1,.74])
        for(const sign of [-1,1]){
          const seat=x+sign*.84
          piece(seat,.46,z,.51,.12,.58,oak)
          piece(seat+sign*.23,.49,z,.08,.98,.58,metal)
          for(const dz of [-.21,.21])piece(seat,.2,z+dz,.32,.4,.055,metal)
          contact(seat,z,.51,.58,0,.52)
          rooms.chairs.push([seat,0,z,-sign])
          atrium.furniture.push([seat,z,.51,.58])
        }
      }
      for(const [x,z] of seats){
        for(let j=-2;j<=2;j++)piece(x,.47,z+j*.112,2.78,.1,.1,'#99633f')
        for(const s of [-1,1])piece(x+s,.21,z,.14,.42,.5,metal)
        contact(x,z,2.78,.56,0,.52)
      }
      // Oval ticket island with a backlit fluted skirt.
      for(let k=0;k<32;k++){
        const a=k*Math.PI/16,x=11+3.3*Math.cos(a),z=24+4*Math.sin(a)
        const yaw=-Math.atan2(4*Math.cos(a),-3.3*Math.sin(a))-Math.atan2(A.dz,A.dx)
        for(const [y,h,d,c] of [[.51,1.02,.18,oak],[1.8,1.55,.09,'#97a7a7'],[2.82,.5,.4,LANTERN],[3.16,.19,.48,metal]])
          box(...xyz(x,y,z),.81,h,d,yaw,c)
        contact(x,z,.73,.73,0,3.25)
      }
      for(const x of [4,12,20,28,36])for(const z of [4,12,20,28,36]){
        if(x<32&&z<32)continue
        piece(x,5.77,z,.64,.07,.64,metal)
        piece(x,5.72,z,.48,.04,.48,LANTERN)
      }
    },
    wall(){},
    drawElevation(host,k){
      const {box,i,x,z,u,v,l,base,parent,T,signs}=k
      const side=sides.find(s=>s.edge===i)
      if(!side){
        const yaw=-Math.atan2(v-z,u-x)
        const strip=(y,h,d,c)=>box((x+u)/2,base+y,(z+v)/2,l,h,d,yaw,c)
        strip(16.5,43,.35,stone)
        for(const y of [5,11,17,23,29])strip(y,.12,.43,'#938e88')
        if(l>12){
          strip(19,3,.42,'#617584')
          for(let j=0;j<l/2;j++){
            const t=j/Math.ceil(l/2)
            box(x+(u-x)*t,base+19,z+(v-z)*t,.14,3,.5,yaw,silver)
          }
        }
        return true
      }
      const band=(s,y,d,w,h,t,c)=>{
        const [p,q]=side.point(s,d)
        box(p,base+y,q,w,h,t,side.yaw,c)
      }
      band(l/2,-2.5,0,l,5,.35,stone)
      band(l/2,6.5,-.4,l,3,1.25,stone)
      for(const y of [5,5.24,7.93])band(l/2,y,-.44,l,.11,1.38,metal)
      band(l/2,4.77,-.82,l,.23,2,oak)
      for(const a of [parkStart,parkEnd])band(a,2.41,0,.16,4.82,.24,metal)
      // Bridge the transom to the moving track behind the fixed glass.
      band(park.mid,3.57,.12,park.span,.16,.44,metal)
      for(let a=1;a<l;a+=2){
        if(a<parkStart||a>parkEnd)band(a,2.4,0,.12,4.8,.2,metal)
        band(a,4.62,-1.2,.36,.07,.36,LANTERN)
      }
      for(const {s,width} of side.piers){
        band(s,2.4,-.65,width,4.8,width,stone)
        if(s>=16)continue
        // Original playbill colours on the park-facing cases, clear of the tracks.
        band(s,2.18,-1.22,.98,3.14,.04,metal)
        band(s,2.18,-1.25,.88,2.98,.02,'#eee5df')
        for(let k=0;k<7;k++)
          band(s+.13*Math.sin(k),1.38+k*.29,-1.265,.54,.22,.01,k%3?'#a52559':'#385575')
      }
      const [a,c]=side.point(7.5)
      signs.push({name:side===sides[0]?'東京芸術劇場':name,engraved:true,theme:{tint:metal},
        plaque:base+6.52,letterHeight:.75,projection:1.12,
        front:{a,c,nx:side.nx,nz:side.nz,l:12}})
      if(i!==A.edge)return true
      if(rooms&&origin&&!rooms.attached){
        // Shader axes are orthonormal, with depth opposite B. Project
        // all corners to contain the sheared holes under the landing rims.
        const shear=A.dx*B.dx+A.dz*B.dz
        const masks=plans.find(f=>f.id==='1').cuts.map(([x,z,w,d])=>[
          x+Math.min(z*shear,(z+d)*shear)-.04,x+w+Math.max(z*shear,(z+d)*shear)+.04,
          -(z+d)*det-.04,-z*det+.04])
        const unbind=[]
        for(let j=0;j<masks.length;j+=2)
          unbind.push(bindVisitSlab(terrain,parent,[ox,oz,A.dx,-A.dz],masks.slice(j,j+2)))
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          for(const off of unbind)off?.()
        })
        rooms.attached=true
        lifts=attachRooms({T,parent,origin,base:floor,A,B,plans,rooms})
      }
      const panes=[],beams=[]
      const lamps=[]
      const lamp=(group,x,y,z)=>lamps.push({id:id+'/'+group+'/'+lamps.length,
        kind:'panel',position:[x,y,z],floorId:'1',control:'dusk',group,lightSource:true})
      for(const x of [4,12,20,28,36])for(const z of [4,12,20,28,36])
        if(x>=32||z>=32)lamp('gallery',x,5.72,z)
      for(let j=0;j<32;j++)lamp('tickets',11+3.3*Math.cos(j*Math.PI/16),2.82,24+4*Math.sin(j*Math.PI/16))
      for(const s of sides)for(let a=1;a<s.l;a+=2)
        lamp('canopy',s===sides[0]?a:-1.2,4.62,s===sides[0]?-1.2:a)
      parent.userData[id]={revision:'production-9',lamps:[...lamps,...(rooms?.lights||[])]}
      const p=(x,y,z)=>{const [a,c]=at(x,z);return new T.Vector3(a,base+y,c)}
      const pane=(a,b,c,d)=>{
        for(const v of d?[a,b,c,a,c,d]:[a,b,c])panes.push(v.x,v.y,v.z)
      }
      // Same registered glass batch as the park curtain, independent of map state.
      for(const corners of rooms?.shopGlass||[]){
        const [a,b,c,d]=corners.map(([x,y,z])=>p(x,y+floor-base,z))
        pane(a,b,c,d)
      }
      function beam(a,b,w=.115){
        const dir=b.clone().sub(a)
        if(dir.length()<.01)return
        const scale=new T.Vector3(w,dir.length(),w)
        const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
        beams.push(new T.Matrix4().compose(a.clone().lerp(b,.5),rotation,scale))
      }
      for(const side of sides){
        const pt=(s,y)=>side===sides[0]?p(s,y,0):p(0,y,s)
        const end=side.l
        for(const [a,b,y] of [[0,parkStart,.075],[parkStart,parkEnd,3.65],[parkEnd,end,.075]])
          pane(pt(a,y),pt(b,y),pt(b,4.8),pt(a,4.8))
        pane(pt(0,8),pt(end,8),pt(end,38))
        for(let j=1;j<=24;j++){
          const s=end*j/24
          beam(pt(s,8),pt(s,8+1.25*j),.18)
          if(j%2===0)beam(pt(s,8+1.25*j),pt(end,8+1.25*j))
          if(j%4===0){
            beam(pt(s,8),pt(s-end/6,3+1.25*j))
            beam(pt(s,3+1.25*j),pt(s-end/6,8))
          }
        }
        beam(pt(0,8),pt(end,38),.46)
      }
      const roof=(x,z)=>p(A.l*x,8+30*(x+z),B.l*z)
      pane(roof(0,0),roof(1,0),roof(0,1))
      for(let j=0;j<24;j++){
        const f=j/24
        beam(roof(f,0),roof(f,1-f))
        beam(roof(0,f),roof(1-f,f))
        if(j%4===0)beam(roof(f,1-f),roof(0,0),.24)
      }
      beam(roof(1,0),roof(0,1),.45)
      const glass=new T.BufferGeometry()
      glass.setAttribute('position',new T.Float32BufferAttribute(panes,3))
      glass.computeVertexNormals()
      const skin=new T.Mesh(glass,new T.MeshPhongMaterial({color:0x88b7ce,transparent:true,
        opacity:.29,side:T.DoubleSide,depthWrite:false,shininess:78}))
      skin.userData={componentId:id+'/glass',glass:true,lightSource:false}
      // Fine brushed grain on the galvanized lattice, shared by all struts.
      const texels=new Uint8Array(32*32*4)
      for(let j=0;j<1024;j++){
        const tone=216+((j*17+(j%32)*9+Math.floor(j/32))%40)
        texels.set([tone,tone,tone,255],4*j)
      }
      const grain=new T.DataTexture(texels,32,32)
      grain.needsUpdate=true
      const steel=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({
        map:grain,color:0x546470,roughness:.42,metalness:.33}),beams.length)
      beams.forEach((m,i)=>steel.setMatrixAt(i,m))
      steel.userData={componentId:id+'/truss',glass:false,lightSource:false}
      parent.add(skin,steel)
      for(const leaf of leaves){
        const mesh=new T.Group()
        const panel=new T.Mesh(new T.BoxGeometry(2.48,3.4,.04),skin.material)
        panel.userData={componentId:id+'/sliding-glass',glass:true,lightSource:false}
        mesh.add(panel)
        for(const sign of [-1,1]){
          const jamb=new T.Mesh(new T.BoxGeometry(.065,3.42,.095),steel.material)
          jamb.position.x=sign*1.21
          mesh.add(jamb)
          const rail=new T.Mesh(new T.BoxGeometry(2.48,.07,.095),steel.material)
          rail.position.y=sign*1.66
          mesh.add(rail)
        }
        // A waist rail follows the leaf so the moving glass reads from either side.
        const mid=new T.Mesh(new T.BoxGeometry(2.36,.055,.075),steel.material)
        mid.position.y=-.68
        mesh.add(mid)
        leaf.owner=parent
        leaf.attach=()=>{
          mesh.position.set(leaf.a,floor+1.71,leaf.c)
          mesh.rotation.y=leaf.side.yaw
          parent.add(mesh)
          leaf.mesh=mesh
        }
        if(leaf.gate)leaf.attach()
      }
      parent.addEventListener('removed',()=>{
        skin.material.dispose()
        steel.material.dispose()
        grain.dispose()
      })
      for(const [x,z] of seats){
        const [a,c]=at(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(A.yaw).setPosition(a,base+.075,c),origin)
      }
      // Recessed main hall over the long southern wing.
      for(const [x,y,z,w,h,d,tint] of [[80,41,19,67,6,31,'#98a2ad'],
        [80,45,19,62,2,28,'#727f94'],[46.3,41,19,.5,6,27,'#6989a4']]){
        const pos=p(x,y,z)
        box(pos.x,pos.y,pos.z,w,h,d,A.yaw,tint)
      }
      for(let j=0;j<14;j++){
        const pos=p(46,41,6+j*2)
        box(pos.x,pos.y,pos.z,.3,6,.12,A.yaw,silver)
      }
      return true
    }
  }
}


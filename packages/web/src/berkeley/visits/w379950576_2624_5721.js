// Amazon Meeting Center, SEA45, 2031 Seventh Avenue, OSM way 379950576.
// https://interaction19.ixda.org/venues/ — 2019 street and end elevations.
// The planted field and the rear service strip are at different elevations.
import {install} from '../../worlds/earth/regions/us/seattle/seattleFronts.js'

import {C,G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {installLifts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'
import {t} from '../../i18n.js'

export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  install(data,frame,'sea45','Amazon Meeting Center',[44,42],[
    ['hall',22.4,7,'#747e54',[8,55.9],[53.9,3.7],[80.9,27],[35.3,79.2]]
  ],front,{hall:[[56.5,50.5],66,4.8,2.55,.854]})
  const hall=[...data.cells.values()].flatMap(c=>c.houses).find(h=>h.campusArt?.id==='sea45-hall')
  if(hall&&!hall.campusArt.entryId)fit(hall,frame)
}

// Frame each vision tier on the already registered elevation. The
// upper louver screen and planted roof retain their own finishes.
// https://interaction19.ixda.org/img/photos/VenueExterior3.jpg
// https://interaction19.ixda.org/img/photos/VenueInterior4.jpg
function front({bar,along,midpoint:[x],height:h,l,dx,dz,sea,T,parent,x:X,z:Z,base,i}){
  if(sea){
    const root=new T.Group(),post='#26383d',silver='#a0a8a2'
    root.position.set(X,sea.y,Z);root.rotation.y=Math.atan2(-dz,dx)
    parent.add(root)
    const glass=new T.MeshStandardMaterial({color:0x83acb7,transparent:true,opacity:.32,
      depthWrite:false,side:T.DoubleSide,roughness:.21,metalness:.09})
    const unit=new T.PlaneGeometry(1,1)
    const crown=base+15.6-sea.y,panels=[]
    function beam(x,y,w,H,d,col,out=0){bar(x,y+sea.y-base,w,H,d,col,out)}
    function pane(left,right,low,high,key){
      panels.push([left,right,low,high,key])
    }
    // The glass plane is .15 m behind the threshold. The outermost
    // surface of every fixed stile stays behind the sliding track.
    function run(left,right,y0,y1,row){
      const count=Math.max(1,Math.round((right-left)/2.35)),w=(right-left)/count
      for(let j=0;j<count;j++){
        const a=left+j*w
        pane(a,a+w,y0,y1,row+'-'+j)
        if(j)beam(a,(y0+y1)/2,.075,y1-y0,.14,post,-.15)
      }
    }
    const gate=sea.entry
    const lower=base-4.5-sea.y
    if(gate){
      for(const k of [-1,1]){
        const a=l/2+k*(l/4+.75)
        beam(a,lower/2,l/2-1.5,-lower,.26,post)
        run(k<0?0:l/2+1.5,k<0?l/2-1.5:l,0,2.85,'sidelight'+k)
        beam(a,.072,l/2-1.5,.144,.15,post,-.15)
        beam(a,1.13,l/2-1.5,.038,.022,silver,-.126)
      }
      beam(l/2,(lower-.002)/2,3,-lower-.002,.2,post,-.11)
      beam(l/2,2.91,l,.12,.25,post,-.12)
      run(0,l,2.96,5.4,'transom')
    }else{
      beam(l/2,lower/2,l,-lower,.26,post)
      run(0,l,0,5.4,'ground')
      beam(l/2,.10,l,.2,.24,post,-.12)
    }
    for(const k of [.05,l-.05])beam(k,crown/2,.10,crown,.35,post,-.05)
    for(const [bottom,cap] of [[5.4,8],[8,10.6],[10.6,13.2],[13.2,crown]]){
      run(0,l,bottom,cap,'upper'+bottom)
      beam(l/2,bottom,l,bottom===5.4?.34:.135,.36,post,-.025)
    }
    beam(l/2,3.7,l,.14,.29,post,-.04)
    beam(l/2,crown,l,.22,.34,post)
    // Narrow blades project in front of real transparent panes.
    for(let j=0;j<7;j++)beam(l/2,6.1+j*1.38,l,.11,.85,post,.48)
    beam(l/2,4.85,l,.2,1.5,'#35454b',.7)
    if(gate){
      const a=along([58.4,52.5])
      beam(a,4.2,10,.24,2.2,post,1.1)
      for(const d of [-4.8,-2.4,0,2.4,4.8])beam(a+d,4.35,.1,.19,2.2,silver,1.1)
    }
    // One transparent instance batch per actual elevation.
    const panes=new T.InstancedMesh(unit,glass,panels.length),matrix=new T.Matrix4()
    panes.userData.glazing={id:'sea45-fixed-'+i,kind:'tinted',estimated:true,
      transmission:null,visibility:null,collision:'fixed',panels:panels.map(row=>row[4])}
    panels.forEach(([l,r,b,t],index)=>{
      matrix.makeScale(r-l,t-b,1).setPosition((l+r)/2,(t+b)/2,.15)
      panes.setMatrixAt(index,matrix)
    })
    panes.instanceMatrix.needsUpdate=true
    root.add(panes)
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release);panes.dispose?.();unit.dispose();glass.dispose()
    })
  }
  const rear=dx<-.5&&dz>.5,street=dx>.5&&dz<-.5
  const frame='#223137',aluminium='#a0a8a2'
  const bays=Math.round(l/2.35),w=l/bays
  const panes=['#385865','#40626b','#304950','#496873','#324e58']
  if(!sea)bar(l/2,-2,l,5,.36,frame)
  for(let k=0;k<bays;k++){
    const a=w*(k+.5)
    if(!sea&&!rear)bar(a,2.95,w,5.1,.21,k%3?'#203a42':'#36535b')
    if(!sea)bar(a,10.55,w,10.1,.24,panes[(k*3+Math.floor(x))%5])
    bar(a,18.9,w,6.6,.26,k%3?'#687570':'#84918a')
    if(!sea)bar(k*w,rear?h/2+2:h/2,.092,rear?h-4:h,.33,frame,.08)
    else bar(k*w,18.9,.092,6.6,.33,frame,.08)
    if(!sea&&!rear&&k%3===0)bar(k*w,2.3,.25,7.6,.46,'#929793',.17)
    for(let n=0;n<3;n++){
      const t=(k*7+n*3)%5
      bar(a+(n-1)*w/3,18.45,w/3-.04,5.6,.13,
        ['#645a4e','#877764','#907e63','#706858','#a5957b'][t],.24+t*.037)
    }
  }
  for(const y of sea?[20.9,22.2]:[3.7,5.4,8,10.6,13.2,15.7,20.9,22.2])
    bar(l/2,y,l,.17,.38,frame,.14)
  if(!sea)for(let k=0;k<7;k++)bar(l/2,6.1+k*1.38,l,.11,.85,frame,.48)
  for(let k=0;k<5;k++)bar(l/2,21+k*.21,l,.085,.55,frame,.3)
  if(!sea)bar(l/2,4.85,l,.2,1.5,'#35454b',.7)
  bar(l/2,h,l,.24,.52,aluminium)
  if(rear&&!sea){
    for(const k of [-1,1])bar(l/2+k*(l/4+.75),2.95,l/2-1.5,5.1,.21,'#29464e')
    bar(l/2,4.1,3,2.6,.24,frame)
    for(let j=2;j<l/2;j+=2.3)for(const k of [-1,1])bar(l/2+j*k,2,.11,4,.34,aluminium)
    // Event-side glazing follows the mapped entrance on the through-block walk.
    const a=along([58.4,52.5])
    bar(a,4.2,10,.24,2.2,frame,1.1)
    for(const d of [-4.8,-2.4,0,2.4,4.8])bar(a+d,4.35,.1,.19,2.2,aluminium,1.1)
    for(let k=0;k<8;k++)bar(l/2,h+.22+k*.29,l-1,.09,.14,frame,-.05)
  }
  if(sea?.entry)for(let k=0;k<8;k++)bar(l/2,h+.22+k*.29,l-1,.09,.14,frame,-.05)
  if(street){
    // Ground cover on a continuous roof, divided by narrow maintenance paths.
    const greens=['#839055','#7d894e','#73814a','#8e975d','#778652']
    const n=Math.floor(l/2)
    for(let k=0;k<n;k++)for(let r=0;r<6;r++)
      bar((k+.5)*l/n,h+.055,l/n-.018,.11,4.56,greens[(k*7+r*r+3*r)%5],-3.65-r*4.65)
  }
}

// Block 14, NBBJ proposal dated Aug 14 2012, sheet 14. Event spaces only.
// The risers, partitions and furnishings are fitted estimates.
function fit(h,frame){
  const ring=h.rim[0]
  // Normalize winding without mutating shared tile vertices or edge IDs.
  const reverse=ring.reduce((n,[x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length]
    return n+x*v-z*u
  },0)<0
  const ends=i=>reverse?[ring[(i+1)%ring.length],ring[i]]:[ring[i],ring[(i+1)%ring.length]]
  const edge=ring.findIndex((_,i)=>{
    const [[x,z],[u,v]]=ends(i)
    return u-x< -40&&v-z>45
  })
  if(edge<0)return
  const [[a,b],[u,v]]=ends(edge),span=Math.hypot(a-u,b-v)
  const ox=(a+u)/2,oz=(b+v)/2,yaw=Math.atan2(v-b,a-u),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const art=h.campusArt,draw=art.drawElevation,id=art.id
  const door={id:id+'-entry',x:ox,z:oz,width:3,length:3,normal:yaw,primary:true,thresholdDepth:2.95}
  const foyer=t('sea45.foyer','Foyer'),aud=t('sea45.hall','Auditorium'),room=t('sea45.room','Meeting room')
  const bays=[-13.5,-4.5,4.5,13.5],rise=5.4
  const plans=[0,1].map(i=>({building:id,id:'F'+(i+1),floorLabel:'F'+(i+1),y:i*rise,
    revision:4,partial:true,estimated:true,trainingEligible:false,mapOrigin:'generated-collision',
    source:'https://www.seattle.gov/dpd/AppDocs/GroupMeetings/DRProposal3013153AgendaID3754.pdf#page='+(13+i),
    rooms:[{id:'foyer'+i,name:foyer,kind:'hall',x:-22,z:-16,w:44,d:16},
      ...i?[{id:'aud',name:aud,kind:'hall',x:-22,z:-34,w:44,d:18}]:
        bays.map((x,j)=>({id:'room'+j,name:room+' '+(j+1),kind:'room',x:x-4.5,z:-34,w:9,d:18}))],
    doors:i?[[-12,-16,4,0],[12,-16,4,0]]:[[0,0,3,0],...bays.map(x=>[x,-16,3,0])],
    features:[{id:'steps'+i,kind:'stairs',connectionId:id+'-event-stair',name:t('sea45.stair','Stairs'),x:20,z:i?-13:-2,to:[i?'F1':'F2']},
      ...i?[]:[{id:door.id,kind:'exit',name:h.name,x:0,z:0,outdoors:true,publicEntry:true,to:[]}]],
    links:[],windows:[],furniture:[],footprints:[],doorIds:i?[]:[door.id],
    glazingLines:i?[[-22,0,22,0]]:[[-22,0,-1.5,0],[1.5,0,22,0]]}))
  const pieces=[],obstacles=[],seats=[]
  function add(x,z,w,d,y,H,color,hit='wall'){
    pieces.push({x,z,w,d,y,H,color,hit})
    if(hit==='wall')obstacles.push([x,y,z,w,H,d])
  }
  const wood='#b67f52',ink='#263842',stone='#e3dcd1',teal='#286364'
  // Block 14 sheet 13 locates passenger circulation toward Sixth.
  // One schematic event bank, not a claim about as-built cab positions.
  const liftId=id+'-guest',lx=-20.25,lz=-8.5,left=lx-1.5,right=lx+1.5,rear=lz-2.55
  const stops={F1:t('sea45.down','1 · Check-in'),F2:t('sea45.up','2 · Auditorium')}
  const liftName=t('sea45.lift','Guest elevator'),wcName=t('sea45.wc','Restroom')
  function cutDeck(east,level,thick,color){
    function patch(a,b,f,g){
      if(b>a&&g>f)add((a+b)/2,(f+g)/2,b-a,g-f,level-thick,thick,color,'roof')
    }
    patch(-22,east,-34,rear)
    patch(-22,left,rear,lz);patch(right,east,rear,lz)
    patch(-22,east,lz,0)
  }
  cutDeck(22,0,.2,'#aea9a1')
  cutDeck(18,rise,.23,'#827e76')
  add(lx,lz-1.275,3,2.55,rise+3.65,.14,stone,'roof')
  const wcX=-16.55,wcZ=-8.50,wcW=3.80,wcD=3.55,wcClear=1.18
  for(const [i,p] of plans.entries()){
    p.rooms.unshift({id:liftId+'-'+p.id,kind:'lift',name:liftName,x:left,z:rear,w:3,d:2.55,estimated:true})
    p.doors.push([lx,lz,1.56,0])
    p.features.push({kind:'lift',id:liftId,connectionId:liftId,name:liftName+' → '+stops[i?'F1':'F2'],x:lx,z:lz,
      liftDir:1,shaftClear:true,estimated:true,to:[i?'F1':'F2']})
    // Plan and collision outlines from the same libraryLifts dimensions.
    for(const [x,z,w,d] of [[lx,rear+.06,2.8,.12],...[-1,1].flatMap(k=>
      [[lx+1.44*k,lz-1.275,.12,2.55],[lx+1.11*k,lz+.055,.66,.03]])]){
      p.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
      obstacles.push([x,p.y,z,w,3.65,d])
    }
  }
  // Single generic event amenity. Its game placement is estimated.
  const upper=plans[1],wcRear=wcZ-wcD
  upper.rooms.unshift({id:id+'-wc',name:wcName,kind:'restroom',estimated:true,
    x:wcX-wcW/2,z:wcRear,w:wcW,d:wcD})
  upper.features.push({kind:'restroom',id:id+'-wc-service',name:wcName,
    x:wcX,z:wcZ-1.53,to:[],estimated:true})
  upper.doors.push([wcX,wcZ+.12,wcClear,0])
  // One contiguous foyer with two service footprints cut out.
  const holes=[[left,rear,right,lz],[wcX-wcW/2,wcRear,wcX+wcW/2,wcZ]]
  for(const [i,p] of plans.entries()){
    const room=p.rooms.find(r=>r.id==='foyer'+i)
    room.visitRings=[[[-22,-16],[22,-16],[22,0],[-22,0]],
      ...holes.slice(0,i+1).map(([a,f,b,g])=>[[a,f],[a,g],[b,g],[b,f]])]
  }
  const wcFinish='#d1d7d2',porcelain='#f4f3eb',trim='#697875'
  const sideWidth=(wcW-wcClear)/2
  for(const k of [-1,1]){
    add(wcX+k*(wcW/2-.065),wcZ-wcD/2,.13,wcD,rise,2.9,wcFinish)
    add(wcX+k*(wcClear+sideWidth)/2,wcZ,sideWidth,.13,rise,2.9,wood)
  }
  add(wcX,wcRear+.065,wcW-.26,.13,rise,2.9,wcFinish)
  add(wcX,wcZ,wcClear,.13,rise+2.34,.56,wood)
  add(wcX,wcZ-wcD/2,wcW,wcD+.13,rise+2.9,.12,wcFinish,'roof')
  // Pan, cistern and seat. Clear approach in front, no seat interaction.
  const panX=wcX-1.05,panZ=wcRear+.70
  add(panX,panZ,.48,.72,rise,.42,porcelain)
  add(panX,panZ-.435,.49,.15,rise,.86,porcelain)
  add(panX,panZ,.50,.73,rise+.42,.05,stone,false)
  add(panX,panZ,.31,.45,rise+.47,.012,trim,false)
  add(panX,panZ-.435,.11,.05,rise+.86,.015,trim,false)
  const basinX=wcX+1.39,basinZ=wcZ-2.28
  add(basinX,basinZ,.72,1.12,rise,.84,stone)
  add(basinX,basinZ,.73,1.14,rise+.84,.052,porcelain,false)
  add(basinX-.06,basinZ,.42,.64,rise+.892,.008,trim,false)
  add(basinX+.235,basinZ,.05,.05,rise+.89,.19,trim,false)
  add(basinX+.16,basinZ,.20,.05,rise+1.08,.045,trim,false)
  add(basinX+.366,basinZ,.025,.93,rise+1.13,.91,'#afbfbe',false)
  for(let j=1;j<6;j++)add(wcX,wcRear+.135,wcW-.26,.01,rise+j*.44,.012,'#acb8b2',false)
  add(wcX,wcZ-1.7,1.06,.26,rise+2.84,.06,'#fff3d8',false)
  // Flush contrasting nosings. Preserve the existing stair run.
  for(let j=0;j<30;j++)add(20,-3.036-j*.36,3.73,.064,(j+1)*.18,.004,'#dbc59c',false)
  for(const [z,d] of [[-23.9,20.2],[-1.5,3]])add(20,z,4,d,rise-.23,.23,stone,'roof')
  add(0,-17,44,34,13,.2,stone,'roof')
  add(0,-34,44,.3,0,13,wood)
  for(const k of [-1,1]){
    add(k*22,-17,.28,34,0,13,stone)
    add(k*18,-25,.2,18,0,rise,stone)
    // Fixed contact only. Do not draw a backing wall through the glass.
    obstacles.push([k*11.75,0,-.15,20.5,13,.14])
    add(k*1.54,-.15,.08,.14,0,2.85,wood)
    add(k*18,-16,8,.25,rise,7.6,wood)
    for(let i=0;i<2;i++){
      add(k*9,-7,5,1.2,i*rise,.45,teal)
      add(k*9,-7,5,1.2,i*rise+.45,.07,wood)
    }
  }
  obstacles.push([0,2.85,-.15,3,10.15,.14])
  add(0,-16,20,.25,rise,7.6,wood)
  for(const x of [-9,0,9])add(x,-25,.19,18,0,rise,stone)
  for(const x of bays){
    for(const k of [-1,1]){
      add(x+k*3,-16,3,.23,0,rise,wood)
      for(let j=0;j<7;j++)add(x+k*(1.61+j*.205),-15.83,.06,.1,0,5.1,ink,false)
      for(let j=0;j<5;j++){
        const a=x+k*1.6,z=-21-j*1.7
        add(a,z,.6,.65,0,.46,teal)
        add(a+k*.265,z,.07,.65,.46,.38,teal)
        seats.push([a,z,0,.65,.46,-k*Math.PI/2])
      }
    }
    add(x,-16,3,.23,3,rise-3,wood)
    add(x,-24.4,2.3,8,0,.78,'#846048')
    add(x,-33.76,5,.14,1.3,2.7,stone,false)
  }
  for(let j=0;j<30;j++)add(20,-3-(j+.5)*.36,4,.36,0,(j+1)*.18,wood,'roof')
  add(18,-8.4,.14,10.8,0,6.5,ink)
  add(18,-8.4,.2,10.8,6.5,.07,wood,false)
  add(0,-31,28,5,rise,.36,ink)
  add(0,-33.7,18,.14,6.7,5,stone,false)
  // Interaction19 VenueInterior1/2/3: warm acoustic fields with irregular
  // pale vertical bands, dark service ceiling and long linear lights.
  // Refit to our hall. Panel module and positions are estimates. Existing
  // side walls, projection surface, contacts and both aisle mouths stay put.
  for(const side of [-1,1]){
    for(let j=0;j<8;j++){
      const z=-17.32-j*2.04
      add(side*21.825,z,.062,2.015,rise+.1,2.14,'#464649',false)
      add(side*21.825,z,.062,2.015,rise+2.27,4.58,
        ['#b46d3b','#c37c43','#ae6235'][j%3],false)
      for(let k=0;k<3;k++){
        const a=(j*5+k*3)%7
        add(side*21.782,z-.69+k*.59,.02,.11+.036*(a%3),
          rise+2.36+.23*a,1.85+.34*((j+k)%4),'#ecc18a',false)
      }
    }
  }
  // Tie the inherited hall lamps into the dark overhead grid.
  for(const z of [-22,-30]){
    add(-2,z,38,.44,12.636,.364,'#282c30',false)
    for(const k of [-1,1])add(-2,z+k*.32,38,.085,12.37,.63,ink,false)
  }
  for(let j=0;j<11;j++)add(-19+j*3.8,-24.93,.12,17.24,12.18,.16,'#34383e',false)
  const rowAt=j=>-17.75-j*1.56
  for(const x of [-15,0,15])for(let j=0;j<7;j++){
    add(x,rowAt(j),10,.66,rise,.46,ink)
    // Existing banks face the screen. Board from the front or aisle end.
    seats.push([x,rowAt(j),rise,10,.46,Math.PI])
    add(x,rowAt(j)+.31,10,.12,rise+.46,.51,teal)
  }
  for(let j=0;j<32;j++)add(j*.45-7,-15.8,.095,.19,5.5,7.35,ink,false)
  // Temporary guest registration, not an office reception installation.
  // IGNITE Worldwide, April 2025 guest guide p1. Keep both ends open.
  const deskZ=-10.5
  for(const x of [-1.2,1.2]){
    add(x,deskZ,2.36,.82,0,.76,wood)
    add(x,deskZ,2.36,.82,.76,.045,stone)
    for(let i=0;i<12;i++)add(x+(i-5.5)*.19,deskZ+.416,.135,.012,.06,.63,
      ['#9e6947','#b77b52','#b2764f'][i%3],false)
    add(x,deskZ,.38,.28,.805,.027,'#eae6d8',false)
    add(x+.39,deskZ,.19,.24,.805,.045,ink,false)
  }
  plans[0].features.push({id:id+'-checkin',kind:'service',name:t('sea45.checkin','Event check-in'),
    x:0,z:deskZ+1.14,to:[]})
  // Use the existing two banks per foyer, with stitched cushions,
  // a recessed base, and enough width for a seated return.
  for(const p of plans)for(const k of [-1,1]){
    seats.push([k*9,-7,p.y,5,.555,0])
    for(let j=-2;j<=2;j++)add(k*9+j,-7,.975,1.18,p.y+.52,.035,teal)
  }
  // Expose only the existing meeting furniture and fitted benches.
  for(const p of plans){
    for(const piece of pieces){
      const {x,z,w,d,H,y,hit}=piece
      if(hit!=='wall'||y>=p.y+(p===plans[0]?rise:7.6)||y+H<=p.y)continue
      if(H<1.1){
        if(Math.abs(y-p.y)<.01)p.furniture.push([x,z,w,d])
        continue
      }
      if(y>p.y+1.8)continue
      const l=Math.max(-22,x-w/2),r=Math.min(22,x+w/2),f=Math.max(-34,z-d/2),b=Math.min(0,z+d/2)
      if(l<r&&f<b)p.footprints.push({kind:'partition',points:[[l,f],[r,f],[r,b],[l,b]]})
    }
  }
  let base,origin,ground,last=0,open=0
  const leaves=[{k:-1},{k:1}]
  const maxTravel=1.55,leavesMap=leaves.map(({k})=>[k*.75,0,0,1.5,2.85,.1])
  const wcTrack=wcZ+.12,wcDoor=[wcX,rise,wcTrack,wcClear,2.32,.065]
  const parked=obstacles.concat(leavesMap.map(row=>[Math.sign(row[0])*(.75+maxTravel),...row.slice(1)]))
  obstacles.push(...leavesMap,wcDoor)
  parked.push([wcX+1.23,...wcDoor.slice(1)])
  for(const p of plans)p.obstacles=obstacles
  let held=false
  const reviewObstacles=()=>!held&&bank&&!bank.held&&leaves.every(l=>l.mesh?.parent&&l.hit)?parked:obstacles
  function update(mount=false){
    const p=G.player?.pos
    const active=p&&origin
    const [x,z]=active?local(p.x-origin.x,p.z-origin.z):[Infinity,Infinity]
    const now=performance.now(),dt=Math.min(100,now-last)
    const height=active?p.y-origin.y-base:Infinity
    const near=Math.abs(x)<(open?3.4:2.55)&&Math.abs(z)<3.6&&Math.abs(height)<3
    const radius=(G.player?.shape?.r??C.HERO_RADIUS)+.012
    const depth=Math.max(0,Math.abs(z)-.05),at=Math.abs(x)
    let travel=open*maxTravel
    let next=mount===true?(near?maxTravel:0):Math.max(0,Math.min(maxTravel,travel+dt*(near?.0062:-.0031)))
    last=now;held=false
    if(height> -C.HERO_HEIGHT&&height<2.86&&depth<radius){
      const reach=Math.sqrt(radius*radius-depth*depth)
      const before=at-1.5-reach,after=at+reach
      // Keep each translating interval on its original side for the
      // complete sweep. Remounts can park farther along the fixed pane.
      if(mount===true)next=after<=maxTravel?maxTravel:before>=0?0:Math.min(3.1,after)
      else if(travel<=before)next=Math.min(before,next)
      else if(travel>=after)next=Math.max(after,next)
      else next=at<travel+.75?Math.max(travel,next):Math.min(travel,next)
      held=(travel<=before&&before<maxTravel)||next>maxTravel||next<after&&next>before
    }
    open=next/maxTravel
    for(const [i,leaf] of leaves.entries()){
      const X=leaf.k*(.75+next),[a,b]=world(X,0)
      leavesMap[i][0]=X
      if(leaf.mesh)leaf.mesh.position.set(X,0,0)
      if(leaf.hit)Object.assign(leaf.hit,{x:a+origin.x,z:b+origin.z})
    }
  }
  const apron=[]
  const [cx,cz]=frame.position(47.6157,-122.3395),scale=frame.span/1648.9
  const canopyX=local(cx+58.4*scale,cz+52.5*scale)[0]
  function approach(x,z){
    for(const [l,r,a,b] of apron)if(x>=l&&x<=r){
      const t=z/2,f=(x-l)/(r-l)
      return base+(a-base)*Math.max(t-f,0)+(b-base)*Math.min(t,f)
    }
  }
  // Use the Berkeley elevator batch and stop selector, not a second
  // travel mechanism. The car, landing gates and slab cut share one basis.
  let bank
  function mountBank(parent,T,store,solid,offset,Y){
    if(bank&&bank.Y===Y&&bank.ox===offset.x&&bank.oz===offset.z){
      for(const q of bank.contacts)store.add(q)
      parent.add(bank.root)
    }else{
      bank?.lift.dispose()
      const root=new T.Group(),contacts=[],items=[]
      root.position.set(ox,base,oz);root.rotation.y=yaw;parent.add(root)
      function contact(x,z,w,d,lo,hi,kind='smooth',extra={}){
        const [a,b]=world(x,z)
        const q=solid(a+offset.x,b+offset.z,w/2,d/2,yaw,Y+lo,Y+hi,kind,{noGrip:true,...extra})
        contacts.push(q);store.add(q);return q
      }
      // Seattle DRB 3013153 pp13–14 and NatureBridge guest instructions
      // support visitor lift circulation. Trim, readouts and in-car controls
      // are game fittings, no verified SEA45 make or dispatch technology.
      const lift=installLifts({T,root,base:Y,plans,zone(){},
        brass:0xc3c7c5,iron:0x252e34,stone:0xbebcb6,oak:0xb47243,
        // The shared bank supplies the header plate, jambs and call station.
        plaque(label,x,y,z){
          items.push([x,y,z, .53,.36,.028,0x0b141b])
          for(const side of [-1,1]){
            items.push([x+side*.584,y,z,.52,.022,.016,0xc57a43])
            for(let j=0;j<5;j++)items.push([x+side*1.13,y+.31+j*.038,z-.075,
              .56,.013,.028,0x53595b])
          }
        },
        wall(x,y,z,w,h,d,color){
          items.push([x,y+h/2,z,w,h,d,color])
          contact(x,z,w,d,y,y+h)
        },
        box(x,y,z,w,h,d,color){items.push([x,y,z,w,h,d,color])},
        liftBanks:[{id:liftId,name:liftName,xs:[lx],z:lz,dir:1,levels:['F1','F2'],
          labels:stops,
          rideStatus:(y,from,to,label)=>(to.y>from.y?'↑ ':'↓ ')+label}]})
      lift.bind((x,z)=>contact(x,z,1.56,.085,-.2,rise+3.5))
      const car=contact(lx,lz-1.275,2.78,2.55,-.17,0,'roof')
      const roof=contact(lx,lz-1.275,2.78,2.5,2.585,2.715,'roof')
      const geom=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.58})
      const fixed=new T.InstancedMesh(geom,mat,items.length),matrix=new T.Matrix4()
      items.forEach(([x,y,z,w,h,d,color],i)=>{
        fixed.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z))
        fixed.setColorAt(i,new T.Color(color))
      })
      fixed.userData={glass:false,lightSource:false,estimated:true}
      root.add(fixed)
      // Two landing readouts, cab indicator and ceiling diffusers share one
      // small luminous batch. Only the actual moving surface changes them.
      const leds=new T.InstancedMesh(geom,new T.MeshBasicMaterial(),28)
      leds.userData={estimated:true,glass:false,lightSource:true}
      leds.name=liftId+'-indicators'
      const amber=new T.Color(0xffb55c),white=new T.Color(0xfff0d4),dark=new T.Color(0x192428)
      const two=[[0,.12,.144,.026],[.059,.06,.026,.093],[0,0,.144,.026],
        [-.059,-.06,.026,.093],[0,-.12,.144,.026]]
      const one=[[0,0,.03,.253],[-.023,.093,.022,.033],[0,-.12,.125,.026]]
      let previous=-1
      function indicators(height){
        if(height===previous)return
        const arrow=height>0&&height<rise?Math.sign(height-previous):0
        previous=height
        let n=0
        function led(x,y,z,w,h,d,color){
          leds.setMatrixAt(n,matrix.makeScale(w,h,d).setPosition(x,y,z))
          leds.setColorAt(n++,color)
        }
        function readout(y,z){
          if(!arrow){
            for(const [u,v,w,h] of height===0?one:two)led(lx+u,y+v,z,w,h,.009,amber)
          }else{
            led(lx,y-.02*arrow,z,.029,.19,.009,amber)
            for(let i=0;i<3;i++)for(const side of [-1,1])
              led(lx+side*(.014+.031*i),y+arrow*(.098-.031*i),z,.036,.036,.009,amber)
          }
        }
        readout(2.9,lz+.182)
        readout(rise+2.9,lz+.182)
        // Back-wall face is 2.340 behind the sill. Keep existing COP clear.
        led(lx,height+1.88,lz-2.323,.54,.37,.032,dark)
        readout(height+1.88,lz-2.298)
        for(const k of [-1,1])led(lx+k*.82,height+2.575,lz-1.23,.105,.018,1.72,white)
        leds.count=n
        leds.instanceMatrix.needsUpdate=true
        leds.instanceColor.needsUpdate=true
      }
      indicators(0)
      leds.computeBoundingSphere()
      leds.boundingSphere.radius+=rise
      root.add(leds)
      const lamp=new T.PointLight(0xfff1d5,14,4.1,2)
      lamp.position.set(wcX,rise+2.77,wcZ-1.7);root.add(lamp)
      const panel=new T.Mesh(geom,new T.MeshStandardMaterial({color:0x755339,roughness:.62}))
      panel.scale.set(wcClear,2.32,.065)
      root.add(panel)
      const gate=contact(wcX,wcTrack,wcClear,.065,rise,rise+2.32,'smooth',{sweepRadius:1.9})
      bank={root,contacts,Y,ox:offset.x,oz:offset.z,lift,car,roof,panel,gate,indicators,travel:0,held:false}
      setPanel(bank,0)
    }
    const session=bank
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release)
      if(session.root.parent!==parent)return
      session.lift.dispose()
      if(bank===session)bank=null
    })
  }
  function setPanel(b,t){
    const x=wcDoor[0]=wcX+t,[a,v]=world(x,wcTrack)
    b.travel=t;b.panel.position.set(x,rise+1.16,wcTrack)
    b.gate.x=b.ox+a;b.gate.z=b.oz+v
  }
  function services(mount=false){
    const b=bank,p=G.player?.pos
    if(!b||!p)return
    const [x,z]=local(p.x-b.ox,p.z-b.oz),y=p.y-b.Y
    const near=Math.abs(x-lx)<4&&Math.abs(z-lz)<5
    if(near||b.running||b.wasNear||b.tail>0){
      b.lift.tick(x,z,y,near)
      const h=b.lift.surface(lx,lz-1.275)
      b.indicators(h)
      b.car.top=b.Y+h;b.car.lo=b.car.top-.17
      b.roof.lo=b.car.top+2.585;b.roof.top=b.car.top+2.715
      b.running=h>0&&h<rise
      b.tail=near ? .65 : Math.max(0,(b.tail||0)-Math.min(.06,G.time.dt||0))
      b.wasNear=near
    }
    const u=x-wcX,d=z-wcTrack,atLevel=Math.abs(y-rise)<2.4
    const opening=atLevel&&Math.abs(u)<1.25&&Math.abs(d)<1.32
    const dt=Math.min(.06,G.time.dt||0),t=b.travel
    let next=mount?(opening?1.23:0):Math.min(1.23,Math.max(0,t+dt*(opening?3.6:-1.45)))
    b.held=false
    const radius=(G.player.shape?.r??C.HERO_RADIUS)+.01,depth=Math.max(0,Math.abs(d)-.0325)
    if(atLevel&&depth<radius){
      const reach=Math.sqrt(radius*radius-depth*depth)+wcClear/2
      if(mount)next=u+reach<=1.23?1.23:0
      else if(t<=u-reach)next=Math.min(next,u-reach)
      else if(t>=u+reach)next=Math.max(next,u+reach)
      else next=u<t?Math.max(t,next):Math.min(t,next)
      b.held=next<1.23&&u+reach>next
    }
    if(mount||next!==t)setPanel(b,next)
  }
  h.anchor={x:ox,z:oz}
  Object.assign(art,{door,plans,entryId:door.id,tickEntry(){update();services()},edgeHall:true,
    splitContact:i=>i===edge,
    components:[...art.components,
      {id:id+'-wc-lamp',glass:false,lightSource:true,light:{position:[world(wcX,wcZ-1.7)[0],rise+2.77,world(wcX,wcZ-1.7)[1]],
        color:'#fff1d5',kind:'lamp',floorId:'F2',control:'always',groupId:id}},{id:id+'-entry-leaves',glass:true,lightSource:false},
      ...[[4,-9],[10,-23]].map(([y,z],i)=>{
        const [x,v]=world(0,z)
        return {id:id+'-light-'+i,glass:false,lightSource:true,
          light:{kind:'lamp',position:[x,y,v],floorId:'F'+(i+1),color:'#ffebcb',control:'always',groupId:id}}
      })],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(z>0||z< -35||Math.abs(x)>34.6)return false
      update()
      if(Math.abs(x)>22||z< -34)return true
      if(bank&&Math.abs(x-lx)<1.38&&z<lz&&z>rear+.12)
        return bank.lift.surface(x,z,undefined,(G.player?.pos.y??bank.Y)-bank.Y)==null
      if(bank&&Math.abs((G.player?.pos.y??0)-bank.Y-rise)<2.3&&
        Math.abs(z-wcTrack)<.033&&Math.abs(x-wcDoor[0])<wcClear/2)return true
      return z>=-.22&&Math.abs(x)>=1.5||Math.abs(z)<=.05&&
        leavesMap.some(row=>Math.abs(row[0]-x)<=.75)
    },
    walkAt(px,pz){
      const [x,z]=local(px,pz)
      if(base==null||Math.abs(x)>22||z< -34)return
      if(z>0)return z<=2?approach(x,z):undefined
      update()
      const feet=(G.player?.pos.y??0)-(bank?.Y??0)
      if(bank&&Math.abs(x-lx)<1.43&&z<lz&&z>rear){
        const y=bank.lift.surface(x,z,undefined,feet)
        return y==null?undefined:base+y
      }
      if(x>18&&z<=-3&&z>=-13.8)return base+.18*Math.min(30,Math.ceil((-z-3)/.36))
      return bank&&Math.abs(feet-rise)<1.12?base+rise:base
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz)
      if(base==null||Math.abs(x)>22||z>=0||z< -34)return
      const feet=y+ground(ox,oz)-base
      if(feet<-.45||feet>=13)return
      const plan=bank?.lift.ridingFrom(x,z)??plans[feet>=rise-.28?1:0],r=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(!r)return
      return {building:id,name:h.name,id:plan.id,room:r.name,x,z,plans,planAngle:-yaw,
        obstacles,reviewObstacles,liftStops:bank?.lift.stops,outline:true,partial:true,estimated:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid,parent,T,tri}){
      ground=sample;base=sample(ox,oz)+.09
      const old=b.doors.find(d=>d.id===door.id)
      if(old)old.y=base
      else b.doors.push({...door,y:base})
      if(!store)return
      origin=offset
      const Y=base+offset.y
      const bounds=(x,z,w,d,lo,hi,extra={})=>{
        const [u,v]=world(x,z)
        return store.add(solid(u+offset.x,v+offset.z,w/2,d/2,yaw,Y+lo,Y+hi,'smooth',{noGrip:true,...extra}))
      }
      mountBank(parent,T,store,solid,offset,Y)
      services(true)
      const cap=b.eave-base
      for(const k of [-1,1])bounds(k*(span/4+.75),-.15,span/2-1.5,.14,b.base-base-4.5,cap)
      bounds(0,-.12,3,.25,2.85,cap)
      bounds(canopyX,1.1,10,2.2,4.08,4.32)
      bounds(0,-.11,3,.20,b.base-base-4.5,-.002)
      // One sampled, continuous transition from the covered passage.
      apron.length=0
      for(let j=0;j<12;j++){
        const l=-2.4+.4*j,r=-2.4+.4*(j+1)
        const a=sample(...world(l,2))+.028,b=sample(...world(r,2))+.028
        apron.push([l,r,a,b])
        function pt(x,y,z){const [u,v]=world(x,z);return [u,y,v]}
        const A=pt(l,base,0),B=pt(l,a,2),D=pt(r,b,2),E=pt(r,base,0)
        tri(A,B,D,j%2?'#aba9a2':'#b4b2ab');tri(A,D,E,j%2?'#aba9a2':'#b4b2ab')
        const [u,v]=world((l+r)/2,1)
        store.add(solid(u+offset.x,v+offset.z,.2,1,yaw,Math.min(Y,a+offset.y,b+offset.y)-.2,
          Math.max(Y,a+offset.y,b+offset.y),'roof',{noGrip:true,sampleTop:(m,n)=>
            offset.y+(approach(...local(m-offset.x,n-offset.z))??base)}))
      }
      for(const [x,z,y,w,H,turn] of seats){
        const [u,v]=world(x,z),m=new T.Matrix4().makeRotationY(yaw+turn)
        m.scale(new T.Vector3(w/2.78,H/.52,1)).setPosition(u,base+y,v)
        addBench(parent,m,offset,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-Y-y)>1.01)return false
          const [a,b]=local(p.x-offset.x,p.z-offset.z)
          if(turn===Math.PI)return Math.abs(a-x)<=w/2+1.12&&b-z>-.81&&b-z<.56
          return Math.abs(a-x)<=w/2+.85&&Math.abs(b-z)<=1.48&&
            (!turn||(a-x)*Math.sin(turn)>-.38)
        }})
      }
      for(const p of pieces)if(p.hit){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,Y+p.y,Y+p.y+p.H,p.hit,{noGrip:true}))
      }
      for(const leaf of leaves)leaf.hit=null
      update(true)
      for(const [i,leaf] of leaves.entries())leaf.hit=bounds(leavesMap[i][0],0,1.5,.1,0,2.85,{sweepRadius:3.9})
    },
    drawElevation(b,k){
      const [[x,z],[u,v]]=ends(k.i)
      draw(b,{...k,x,z,u,v,sea:{entry:k.i===edge,y:base??b.base}})
      if(k.i===edge&&!b.doors.some(d=>d.id===door.id))b.doors.push({...door,y:base??b.base})
      if(k.i!==edge)return true
      const {box,T,parent}=k,Y=base??b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,Y+p.y+p.H/2,z,p.w,p.H,p.d,yaw,p.color)
      }
      const root=new T.Group()
      root.position.set(ox,Y,oz);root.rotation.y=yaw;parent.add(root)
      const release=ground&&bindVisitSlab(ground,parent,[ox,oz,c,s],[[-22,22,0,34]])
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:-17,w:44,t:34,bottom:-.25,top:13},
        {x:canopyX,z:1.1,w:10,t:2.2,bottom:-.25,top:4.32}])
      const geo=new T.BoxGeometry(),frame=new T.MeshStandardMaterial({color:0xb5c6c5})
      const glass=new T.MeshStandardMaterial({color:0x8cafbd,transparent:true,opacity:.22,depthWrite:false})
      const glow=new T.MeshBasicMaterial({color:0xffedd3})
      function mesh(g,m,x,y,z,w,H,d){
        const obj=new T.Mesh(geo,m)
        obj.scale.set(w,H,d);obj.position.set(x,y,z);g.add(obj);return obj
      }
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        root.add(group)
        const pane=mesh(group,glass,0,1.425,0,1.42,2.72,.04)
        pane.userData.glazing={id:id+'-leaf-'+leaf.k,kind:'clear',estimated:true,
          visibility:null,collision:'moving',transmission:.78}
        for(const y of [1.02,1.09])mesh(group,frame,0,y,0,1.42,.017,.035)
        pane.onBeforeRender=()=>update()
        for(const k of [-1,1]){
          mesh(group,frame,k*.73,1.425,0,.04,2.85,.1)
          mesh(group,frame,0,1.425+k*1.385,0,1.5,.08,.1)
        }
      }
      update()
      for(const y of [5,12.6])for(const z of [-5,-12,-22,-30]){
        mesh(root,glow,-2,y,z,38,.06,.18)
      }
      for(const [y,z] of [[4,-9],[10,-23]]){
        const lamp=new T.PointLight(0xffebcb,100,25,1.65)
        lamp.position.set(0,y,z);root.add(lamp)
      }
      parent.addEventListener('removed',()=>{
        rain.delete(root);release?.()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
        for(const child of root.children)if(child.isLight)child.dispose?.()
        for(const r of [geo,frame,glass,glow])r.dispose()
      })
      return true
    }
  })
}

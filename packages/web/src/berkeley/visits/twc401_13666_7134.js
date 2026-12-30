// map-ref: twc401 C4, Dayong warehouse district, Kaohsiung
// https://www.jp.pier2.org/stores/info/34/ and https://meet.eslite.com/tw/tc/store/20180220036
// OpenFreeMap 20261227, © OpenStreetMap contributors. Fit four vertices,
// not the merged polygon ID. Interior and door positions inferred.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='twc401',name='誠品生活駁二',entryId=id+'-south'
const gray='#a59f93',metal='#394546',oak='#a8764a',wood='#694e37',cream='#efe6ce'
export function apply(data,frame,key,i,j){
  if(i!==13666||j!==7134)return
  const [a,b]=frame.position(22.620458202863432,120.28122246265411)
  const [u,v]=frame.position(22.62020071166782,120.28178572654724)
  const ox=(a+u)/2,oz=(b+v)/2,yaw=Math.atan2(b-v,u-a)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||Math.hypot(h.x-ox,h.z-oz)>14)continue
    const ring=h.rim[0].map(p=>local(...p))
    if(ring.every(([x,z])=>Math.abs(x)<33.4&&z<1&&z> -20.8)&&
       [-32.3,32.3].every(x=>[0,-19.7].every(z=>ring.some(([p,q])=>Math.hypot(p-x,q-z)<1))))found.push(h)
  }
  if(found.length!==1)return
  const h=found[0]
  if(preserved(h)||h.authored||h.edited||h.model||h.profile||h.tiered||h.part||
     h.steps||h.lift||h.campusArt||h.reviewedShell||h.colonnade||h.residence)return
  const art=warehouse(world,local,yaw)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,colour:gray,tile:metal,
    height:7.4,levels:1,shape:'flat',unknown:false,pitched:false})
}
function warehouse(world,local,yaw){
  const pieces=[],hits=[],seats=[],obstacles=[]
  const [dx,dz]=world(5,0)
  const door={id:entryId,x:dx,z:dz,normal:yaw,length:4,primary:true}
  const plan={building:id,id:'1F',floorLabel:'1F',y:0,revision:4,estimated:true,
    source:'https://www.jp.pier2.org/stores/info/34/',
    rooms:[],features:[],footprints:[],doors:[],windows:[],furniture:[]}
  plan.features.push({id:entryId,name,kind:'exit',x:5,z:0,outdoors:true,publicEntry:true,to:[]})
  plan.doors.push([5,0,4,0])
  const plans=[plan]
  function room(id,name,x,z,w,d){plan.rooms.push({id,name,x,z,w,d,kind:'hall'})}
  room('anchor','Studio Anchor',-32,-19.7,11,19.7)
  room('books','書區',-21,-19.7,22,19.7)
  room('reading','閱讀區',1,-19.7,9,13)
  room('entry','入口',1,-6.7,9,6.7)
  room('design','文具與設計',10,-19.7,12,19.7)
  room('cafe','咖啡區',22,-19.7,10,19.7)
  function part(x,z,lo,w,h,d,color,kind){
    const p={x,z,lo,w,h,d,color}
    pieces.push(p)
    if(!kind)return
    hits.push(p)
    if(lo>=2||lo+h<=0)return
    obstacles.push([x,lo,z,w,h,d,0])
    plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  const wall=(x,z,w,d,h,color=gray)=>part(x,z,0,w,h,d,color,'partition')
  const item=(x,z,w,d,h,color)=>part(x,z,0,w,h,d,color,'furniture')
  part(0,-9.85,-.16,64.6,.16,19.7,'#c4b8a7','deck')
  part(5,.4,-.16,4,.16,.8,'#999990','deck')
  wall(0,-19.55,64.6,.3,5.4)
  wall(-32.15,-9.85,.3,19.7,5.4)
  // Preserve the uninterrupted fixed-glass collision and existing map outline.
  wall(32.15,-9.85,.3,19.7,5.4)
  pieces.pop()
  const lights=[[-3.34,.09,1.73,3.14],[3.34,.09,1.73,3.14],[0,5.68,1.31,1.02]]
  // Cut the masonry and every outer layer on the same local datum.
  const revealBox=(u,y,w,h,color,x,d)=>{
    const emit=(a,b,lo,hi)=>{
      if(b-a>.0001&&hi-lo>.0001)part(x,-9.85-(a+b)/2,lo,d,hi-lo,b-a,color)
    }
    let left=u-w/2
    const right=u+w/2
    for(const [c,lo,span,height] of lights){
      const l=Math.max(left,c-span/2),r=Math.min(right,c+span/2)
      if(l>=r||lo>=y+h||lo+height<=y)continue
      emit(left,l,y,y+h)
      emit(l,r,y,lo)
      emit(l,r,lo+height,y+h)
      left=r
    }
    emit(left,right,y,y+h)
  }
  revealBox(0,0,19.7,5.4,gray,32.15,.3)
  wall(-14.65,-.15,35.3,.3,5.4)
  wall(19.65,-.15,25.3,.3,5.4)
  part(5,-.15,3.3,4,2.1,.3,gray,'lintel')
  // NLSC PHOTO2, GoogleMapsCompatible z19, rows 228309–10, columns
  // 437316–17. The dark grid is on the plaza pitch alone. Its exact
  // module count and the ridge height are estimates. No power simulation.
  const roofBands=[]
  const band=(x,z,w,d,lo,h,color)=>{
    part(x,z,lo,w,h,d,color,'roof')
    roofBands.push({x,z,w,d,top:lo+h})
  }
  // The walkable contact is the top of each actual overlapping band.
  for(const side of [-1,1])for(let n=0;n<20;n++){
    const z=-9.85+side*(n+.5)*.5,y=7.25-n*.1
    band(0,z,64.9,.52,y,.15,'#c2c3ae')
    if(side>0&&n>=1&&n<=17){
      // Narrow aluminium seams between the long banks. Keep one common
      // contact strip per row, including the backing in every seam.
      band(1.15,z,52.6,.50,y+.15,.065,'#909c9f')
      for(let j=0;j<24;j++){
        const a=1.15+52.6*((j+.5)/24-.5)
        const tint=(j+Math.floor(n/4))%3===0?'#344757':'#304252'
        part(a,z,y+.215,52.6/24-.04,.002,n%4===0?.453:.49,tint)
      }
    }
    part(-32.15,z,5.35,.3,y-5.33,.51,gray)
    revealBox(-9.85-z,5.35,.51,y-5.33,gray,32.15,.3)
  }
  for(let x=-30;x<=30;x+=6){
    part(x,-9.85,5.07,.17,.23,19.6,metal)
    part(x,-9.85,5.3,.12,1.95,.12,metal)
    for(const z of [-4,-10,-16]){
      part(x,z,4.7,.03,.38,.03,metal)
      part(x,z,4.6,1.8,.1,.26,'#fff4c8')
    }
    if(x!==6)part(x,.04,0,.36,5.38,.18,'#858277')
  }
  // Recessed entrance framed by corrugated steel and an extended canopy.
  for(const x of [1.9,8.1]){
    wall(x,.35,2,.9,3.28,'#365956')
    for(let n=0;n<9;n++)part(x-.88+n*.22,.84,.08,.085,3.14,.08,'#517775')
  }
  part(5,.96,3.28,8.3,.21,2.7,metal,'canopy')
  // Dayong-facing gable inferred from the street and parking sign.
  // Eslite branch 182, photo 1567675788844. The two panes read as
  // display glazing. Keep the inferred plaza passage until surveyed.
  const red='#b9352f',edge='#762822',steel='#c1c6bf'
  const face=(u,y,w,h,color,x=32.39,d=.07)=>part(x,-9.85-u,y,d,h,w,color)
  for(const u of [-9.46,-5.66,-1.94,1.94,5.66,9.46]){
    const top=7.22-Math.abs(u)*.2
    face(u,0,.36,top,'#999990',32.39,.18)
    face(u,0,.46,.29,'#898a81',32.41,.21)
  }
  face(0,4.35,19.46,.16,'#d5d0bf',32.48,.19)
  for(const u of [-3.34,3.34]){
    revealBox(u,0,2.17,3.55,'#dad6c7',32.39,.07)
    revealBox(u,.03,1.99,3.36,metal,32.46,.07)
    face(u-.63,.14,.09,3.02,'#546c6b',32.56)
    for(let j=0;j<4;j++)face(u,1.89-j*.103,.58-j*.07,.03,cream,32.285,.012)
  }
  revealBox(0,5.59,1.52,1.18,cream,32.4,.07)
  for(let j=0;j<3;j++)face(0,6.83+j*.093,.56-j*.1,.08,steel,32.45)
  const rows=['1110010','1000110','1001010','1001111','1110010']
  rows.forEach((row,i)=>[...row].forEach((bit,j)=>{
    if(bit==='1')face((j-3)*.14,5.22-i*.14,.142,.142,cream,32.49)
  }))
  for(const side of [-1,1]){
    for(let j=0;j<8;j++)face(side*7.5+(j-3.5)*.16,2.19,.072,.078,
      ['#cf6048','#e09a39','#dcc15b','#639762','#56aca7','#5487bb','#7b6396',cream][j])
  }
  // Cargo doors, lock rods, threshold and a steel surround. The volume
  // is solid. Keep the sightline and the sidewalk clear to its east.
  part(33.38,-9.85,0,2.18,3.34,2.86,edge,'furniture')
  for(let i=0;i<12;i++)for(const side of [-1,1])
    part(32.42+i*.17,-9.85+side*1.444,.08,.085,3.18,.046,red)
  face(0,0,3.03,.12,metal,34.49,.15)
  for(const side of [-1,1]){
    face(side*.698,.13,1.35,3.14,red,34.50)
    for(const y of [.29,1.34,2.29,3.12])face(side*.698,y,1.3,.057,'#d05a47',34.56)
    for(const j of [.22,.83]){
      face(side*j,.16,.041,3.06,steel,34.63)
      for(const y of [.2,1.35,2.3,3.13])face(side*j,y,.081,.085,cream,34.665)
      face(side*(j+.071),.68,.18,.052,metal,34.68)
    }
    for(const y of [.3,1.33,2.26,3.02])face(side*1.33,y,.14,.11,metal,34.62)
  }
  face(-1.08,.46,.32,.32,'#e7b945',34.58)
  face(-.52,1.61,.33,.36,metal,34.58)
  for(let i=0;i<6;i++)face(.55,2.05-i*.087,.34,.026,cream,34.59)
  band(33.42,-9.85,2.38,3.23,3.34,.13,metal)
  // Eslite branch 182, frame 1567675788844. Relief on the existing
  // closed gable only. Leave the display panes and cargo contact intact.
  const cement='#a5a7a3',lime='#c4c5bc',reveal='#626d6b'
  for(const side of [-1,1]){
    const u=3.34*side
    for(const j of [-1,1]){
      face(u+j*.94,.06,.078,3.33,reveal,32.55,.12)
      face(u+j*1.05,.08,.096,3.52,lime,32.50,.13)
      face(side*1.64,3.58,.047,.78,steel,32.61+j*.032,.037)
    }
    face(u,3.41,2.17,.16,lime,32.53,.21)
    face(u,3.28,1.83,.058,metal,32.56,.073)
    face(u,3.13,1.81,.029,steel,32.56,.053)
    face(u,.025,2.12,.054,steel,32.54,.18)
    face(side*7.56,.015,3.42,.225,cement,32.36,.11)
    face(side*7.56,.246,3.42,.035,reveal,32.38,.09)
    for(const col of [1.94,5.66,9.46]){
      face(side*col,3.87,.15,.23,metal,32.54,.1)
      face(side*col,4.02,.21,.08,steel,32.61,.14)
      face(side*col,3.98,.18,.04,cream,32.66,.07)
    }
    // Vary repair patches only on the blank concrete fields.
    for(let j=0;j<19;j++){
      const a=side*(6.11+(j*47%31)*.092),h=.44+(j*17%29)*.116
      face(a,h,.11+(j%4)*.096,.055+(j%3)*.057,
        [cement,'#b3b2a8','#959891'][j%3],32.32+j*.0005,.022)
    }
    face(.705*side,5.67,.07,1.08,lime,32.52,.12)
  }
  face(0,5.57,1.54,.09,lime,32.52,.15)
  face(0,4.27,19.46,.072,reveal,32.48,.16)
  face(0,4.51,19.46,.064,lime,32.51,.2)
  face(0,3.55,3.38,.1,steel,32.66,.32)
  // Plaza bays inferred from the handmade C4 gable's pilasters, plinth
  // and drip edges. Fit to the existing 6 m grid, omitting the portal.
  for(let i=0;i<10;i++){
    const x=-27+i*6
    if(x+3>.85&&x-3<9.15)continue
    part(x,.038,.01,5.64,.26,.076,cement)
    part(x,.058,.27,5.64,.044,.084,reveal)
    part(x,.044,4.27,5.64,.11,.088,reveal)
    part(x,.065,4.38,5.64,.14,.13,lime)
    for(const side of [-1,1]){
      part(x+side*2.76,.041,.32,.09,3.95,.082,'#8a8c83')
      part(x+side*2.42,.036,4.53,.088,.78,.072,reveal)
    }
    for(let j=0;j<3;j++){
      const a=x+(j-1)*1.47
      part(a,.028,4.62,1.32,.52,.056,metal)
      for(let k=0;k<4;k++)part(a,.08,4.66+.118*k,1.34,.045,.086,steel)
    }
  }
  // Continuous folded edge across the portal, above the clear opening.
  part(0,.078,5.20,64.6,.09,.15,reveal)
  part(0,.085,5.29,64.6,.085,.17,steel)
  part(5,2.30,3.30,8.28,.067,.085,'#74817b')
  part(5,2.30,3.39,8.28,.068,.09,steel)
  // C4 rear service lane. Carry the measured gable returns around the
  // corner on the same truss grid. End panels terminate at the shell.
  const rear=(x,lo,w,h,d,color)=>part(x,-19.7-d/2,lo,w,h,d,color)
  const grid=[-32.3,-30,-24,-18,-12,-6,0,6,12,18,24,30,32.3]
  for(let i=1;i<grid.length;i++){
    const a=grid[i-1],b=grid[i],x=(a+b)/2,w=b-a-.34
    rear(x,.018,w,.235,.077,cement)
    rear(x,.253,w,.046,.098,reveal)
    rear(x,4.27,w,.09,.09,reveal)
    rear(x,4.36,w,.13,.134,lime)
    if(w<4)continue
    // Folded metal weather caps over recessed, solid louvre banks.
    // C4 fascia proportions and Pugao rooftop equipment blade spacing.
    const span=w*.59
    rear(x,4.57,span,.57,.027,metal)
    for(let j=0;j<4;j++)rear(x,4.61+.135*j,span-.08,.045,.102,steel)
    for(const sign of [-1,1])rear(x+sign*span/2,4.56,.07,.61,.114,reveal)
    rear(x,5.14,span+.18,.048,.15,steel)
  }
  for(const x of grid.slice(1,-1)){
    rear(x,0,.34,5.2,.116,cement)
    rear(x,.02,.42,.28,.133,reveal)
    rear(x,4.19,.42,.31,.143,lime)
    if(x%18===0){
      rear(x,.21,.115,5.06,.17,metal)
      for(const y of [.4,2.49,4.76])rear(x,y,.172,.055,.184,steel)
    }
  }
  rear(0,5.205,64.6,.094,.137,reveal)
  rear(0,5.299,64.6,.075,.17,steel)
  // Regional books by the gallery and two port signal lamps.
  item(-22.4,-18.91,4.4,.49,2.14,wood)
  for(let j=0;j<5;j++){
    part(-22.4,-18.88,.08+j*.41,4.46,.05,.58,oak)
    for(let i=0;i<21;i++)part(-24.4+i*.20,-18.84,.13+j*.41,.18,
      .24+.04*((i+j)%3),.46,[red,cream,metal,steel,oak][(i+j*3)%5])
  }
  for(const side of [-1,1]){
    const x=5+side*2.56
    part(x,-2.6,3.86,.045,1.27,.045,metal)
    part(x,-2.6,3.42,.34,.44,.34,side<0?'#bc3931':'#368276')
    for(const h of [3.36,3.53,3.69,3.86])part(x,-2.6,h,.42,.047,.42,metal)
  }
  const colors=['#cd835f','#93a79c','#efd2a5','#a94934','#395970','#dbba55']
  for(const x of [-18,-13,-8,-3,13,18])for(const z of [-15,-9,-3.6]){
    const levels=x<0?4:2
    item(x,z,3.36,.84,.41*levels,wood)
    for(let k=0;k<levels;k++){
      part(x,z,k*.41,3.46,.055,1,oak)
      for(let n=0;n<9;n++){
        const color=colors[(Math.abs(x)+k+n)%colors.length]
        part(x-1.46+n*.365,z,k*.41+.055,.346,.26+.028*((n+k)%3),.9,color)
      }
    }
    part(x,z,.41*levels,3.46,.065,1,oak)
  }
  function bench(x,z,w,side){
    seats.push({x,z,w,side})
    part(x,z,.4,w,.1,.53,oak,'furniture')
    for(const side of [-1,1])part(x+side*(w/2-.16),z,0,.12,.4,.48,metal)
  }
  for(const z of [-15.7,-10.2]){
    part(5,z,.72,5.3,.12,1.44,'#b2b0aa','furniture')
    for(const x of [3.1,6.9]){
      item(x,z,.98,1.2,.26,gray)
      item(x,z,.51,.8,.72,gray)
      part(x,z,.84,.52,.04,.34,cream)
      part(x,z,.88,.02,.01,.36,wood)
    }
    for(const k of [-1,1])bench(5,z+k*1.37,3.8,k)
  }
  for(const z of [-15,-10,-5]){
    wall(-31.5,z,.18,3.8,3.5,cream)
    part(-31.38,z,1.1,.08,1.48,1.92,wood)
    part(-31.31,z,1.18,.07,1.32,1.76,'#a1b3ae')
    item(-26,z,1.35,1.35,.91,cream)
    part(-26,z,.91,.72,.38,.42,metal)
  }
  item(27,-15.5,7.2,1.26,1.08,wood)
  part(27,-15.5,1.08,7.45,.09,1.36,cream)
  part(29,-15.5,1.17,1.15,.57,.74,metal)
  for(const x of [24,29])for(const z of [-9,-4]){
    item(x,z,.24,.24,.72,metal)
    part(x,z,.72,1.8,.08,.95,oak,'furniture')
    for(const k of [-1,1])bench(x,z+k*1.02,1.55,k)
    part(x+.43,z,.8,.12,.14,.12,cream)
  }
  let base,ground
  const inside=(x,z)=>Math.abs(x)<=32.3&&z<=0&&z>=-19.7
  return {id,name,plans,door,entryId,approach:8,pitch:-.1,
    wall(){},splitContact(){return true},
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      return hits.some(p=>p.lo<1.8&&p.lo+p.h>.22&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
    },
    walkAt(X,Z){
      if(base==null)return
      const [x,z]=local(X,Z)
      if(inside(x,z))return base
      if(z>0&&z<4&&Math.abs(x-5)<2)return z<=.8?base:base+(ground(X,Z)-base)*(z-.8)/3.2
    },
    mapAt(X,Z,height){
      if(base==null||Math.abs(height+ground(dx,dz)-base)>1.6)return
      const [x,z]=local(X,Z)
      if(!inside(x,z))return
      const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {id:plan.id,name,plans,room:room?.name||name,x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,k){
      ground=k.ground
      const origin=k.offset
      base=ground(dx,dz)+.035
      if(!k.store)return
      for(const p of hits){
        const [X,Z]=world(p.x,p.z),y=base+origin.y+p.lo
        k.store.add(k.solid(origin.x+X,origin.z+Z,p.w/2,p.d/2,yaw,
          y,y+p.h,'smooth',{noGrip:true,stair:false}))
      }
      for(const {x,z,y=0,w,side} of seats){
        const [a,b]=world(x,z)
        const matrix=new k.T.Matrix4().makeRotationY(yaw+(side>0?Math.PI:0))
          .scale(new k.T.Vector3(w/2.78,.5/.52,1)).setPosition(a,y+base,b)
        const offset=origin
        addBench(k.parent,matrix,offset,{get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||Math.abs(pos.y-offset.y-base-y)>.25)return false
          const [u,v]=local(pos.x-offset.x,pos.z-offset.z)
          return Math.abs(u-x)<=w/2&&(v-z)*side>.5&&(v-z)*side<1.39
        }})
      }
    },
    roof(b,cap,{box,quad}){
      const y=base??b.base
      for(const p of pieces){
        const [u,v]=world(p.x,p.z)
        box(u,y+p.lo+p.h/2,v,p.w,p.h,p.d,yaw,p.color)
      }
      // Donghe's paired edge strips adapted to C4's straight 1:5 rake.
      // Orient each quad outwards. Keep the ridge below the roof contact.
      if(quad)for(const side of [-1,1]){
        const pt=(u,drop,x)=>{
          const [a,b]=world(x,-9.85-u)
          return [a,y+7.39-Math.abs(u)*.2-drop,b]
        }
        const l=side<0?-9.94:0,r=side<0?0:9.94
        for(const [top,bottom,x,tint] of [[0,.106,32.53,'#819392'],[.106,.178,32.51,metal],[.178,.253,32.49,'#694845']]){
          quad(pt(l,bottom,x),pt(r,bottom,x),pt(r,top,x),pt(l,top,x),tint)
        }
        quad(pt(l,0,32.29),pt(l,0,32.53),pt(r,0,32.53),pt(r,0,32.29),steel)
      }
      return {clipped:true,height(X,Z){
        const [x,z]=local(X,Z)
        let top
        for(const b of roofBands){
          if(Math.abs(x-b.x)>b.w/2||Math.abs(z-b.z)>b.d/2)continue
          top=Math.max(top??-Infinity,b.top)
        }
        if(top!=null)return y+top
        if(Math.abs(x-5)<=4.15&&z>=-.39&&z<=2.31)return y+3.49
      },contactBounds:{underside:y+3.28,top:y+7.4}}
    },
    drawElevation(b,{i,T,parent}){
      if(i===0&&T&&parent){
        // The elevation kit omits glassSheet. Reuse the district material
        // when mounted, otherwise share its exact optical settings locally.
        const shared=parent.children.find(m=>m.name==='Facade glazing'&&m.userData.glass)?.material
        const mat=shared||new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,
          opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
        const group=new T.Group()
        for(const [u,lo,w,h] of lights){
          const [x,z]=world(32.28,-9.85-u)
          const pane=new T.Mesh(new T.PlaneGeometry(w,h),mat)
          pane.name=id+(u===0?'-attic':u<0?'-display-south':'-display-north')
          pane.userData.glass=true
          pane.position.set(x,(base??b.base)+lo+h/2,z)
          pane.rotation.y=yaw+Math.PI/2
          group.add(pane)
        }
        parent.add(group)
        const release=()=>{
          parent.removeEventListener('removed',release)
          group.removeFromParent()
          for(const pane of group.children)pane.geometry.dispose()
          if(!shared)mat.dispose()
        }
        parent.addEventListener('removed',release)
      }
      if(i===0&&!b.doors.some(d=>d.id===entryId))b.doors.push({...door,y:base??b.base})
      return true
    }}
}

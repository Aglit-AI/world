// map-ref: q4796833-agwa-welcome
// Perth Cultural Centre, reviewed 2026-12-28. OpenFreeMap 20261220_080001_pt,
// 14/13464/9727. Main Gallery Building at (-.1,3.5) in the ring below.
// https://artgallery.wa.gov.au/wp-content/uploads/2026/03/WEB__March-2026_AGWA_Map_A3.pdf
// March 2026 p2 ground axonometric: plaza, common foyer, information/cloak.
// https://artgallery.wa.gov.au/wp-content/uploads/2024/12/AGWA_Visual-Story.pdf
// pp4-6 plaza approaches, buff masonry, paired automatic glass doors;
// pp8-11 desk to visitor left, recessed counter, triangular coffers.
// Measured from tile: NW edge and bearing. Recess, grade, room extent,
// fixtures, seating and lighting estimated. Partial floor plans.
// Gallery 01 reading area after the Mar-Aug 2026 installation, p3:
// https://slficaa.artgallery.wa.gov.au/wp-content/uploads/2025/11/260325_Tran-Luong_Sensory-Access-Map.pdf
// Continue into Gallery 01 projection and AV spaces. No Gallery 02 or Centenary link.
// Visitor circulation excerpt, March–August 2026. Visual Story pp15–17.
// Main lift (not the external shuttle) and curved stair. Positions and
// rises estimated from the operator axonometric and existing ceiling.
// Only the internal lift lobby is represented on R, not the terrace.
import {installLifts} from '../libraryLifts.js'
import {G} from '../../core.js'
import {DIALOGUES} from '../../worlds/dwamptopia/content/data.js'
import {collectArt} from '../../journal/artCollection.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q4796833',name='Art Gallery of Western Australia'
let activeHat
const ties=[[-32.5,-19.3],[-13.8,-31],[5.5,-20.3],[17.1,-27.9],[31.3,4.5],
  [31.8,30.3],[-2.1,36.9],[-31,17.7],[-40.6,-3.1]]
const buff='#c9aa81',cream='#eee5ce',slate='#36383b',oak='#a57857',white='#f5f1e8'
const sides=[-1,1],half=5.4,back=-15,edge=1.6,end=10,clear=1.25
export function apply(data,frame,key,i,j){
  if(i!==13464||j!==9727)return
  const [cx,cz]=frame.position(-31.950588,115.860943)
  const near=([x,z],[a,b])=>Math.hypot(x-cx-a,z-cz-b)<1.2
  let owner
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(!ring||!ties.every(t=>ring.some(p=>near(p,t))))continue
    if(owner||h.rim.length!==1||h.lift||h.campusArt||h.authored||h.protected||
      h.detailTier===1||h.part||h.tiered||h.model||h.profile||h.residence)return
    owner=h
  }
  if(!owner)return
  const ring=owner.rim[0],next=i=>(i+1)%ring.length
  const front=ring.findIndex((p,i)=>near(p,ties[0])&&near(ring[next(i)],ties[1]))
  if(front<0)return
  const [a,b]=ring[front],[u,v]=ring[next(front)],length=Math.hypot(a-u,b-v)
  const c=(a-u)/length,s=(v-b)/length,yaw=Math.atan2(s,c)
  // Both map renderers draw street windows at z=-1. The canopy lip is +1.6.
  const ox=(a+u)/2-s*edge,oz=(b+v)/2-c*edge
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const rim=ring.map(p=>local(...p)),[dx,dz]=world(0,-1)
  const door={id:id+'-plaza',x:dx,z:dz,normal:yaw,length:2*clear,width:2*clear,primary:true,glazedEntry:true}
  // A detached street build must not overwrite any live slab or movable.
  let active=null,sharedBank=null
  const pending=new WeakMap()
  function makeVisit(first=false){
  const room={id:'welcome',name:'Foyer',kind:'hall',x:-half,z:back,w:2*half,d:-1-back}
  // Visual Story pp9,12. Public return beside Information, ending at
  // the leaflet cabinet. No access behind the desk or through the brick.
  const bay={id:'guides',name:'Visitor guides',kind:'hall',x:-10.1,z:-5.8,w:4.7,d:4.45}
  const bx=bay.x+bay.w/2,bz=bay.z+bay.d/2,frontZ=bay.z+bay.d
  const from=-4.1,to=-1.8
  const guides=(x,z)=>x>=bay.x&&x< -half&&z>=bay.z&&z<=frontZ
  // Continue beyond Information to a level left turn, keeping the
  // entrance axis and aisle independent of the reading table.
  const depth=10.8,rear=back-depth,centre=back-depth/2
  const link={id:'concourse',name:'Concourse',kind:'hall',x:-half,z:rear,w:room.w,d:depth}
  const gallery={id:'gallery01',name:'Gallery 01',kind:'room',x:-half-11.8,z:rear,w:11.8,d:depth}
  const gx=gallery.x+gallery.w/2,pass=3.6,opening=3.2
  // AGWA sensory map p.3 stops 3–4, March–August 2026.
  // https://slficaa.artgallery.wa.gov.au/wp-content/uploads/2025/11/260324_Tran-Luong_Large-Print-Labels.pdf
  // Projection layout and adjacent equipment bay are interpretive.
  const cinema={id:'g01-video',name:'Projection room',kind:'room',x:-25.35,z:rear,w:8.15,d:6.3}
  const booth={id:'g01-av',name:'AV equipment',kind:'service',x:-28,z:rear,w:2.65,d:cinema.d}
  const zone=(x,z)=>z>=rear&&z<=rear+cinema.d&&x>=booth.x&&x<gallery.x?
    (x<cinema.x?booth:cinema):null
  const dark='#28282e',aisle=-23.95,filmSeat=[-19.55,-21.6]
  const inGallery=(x,z)=>x>=gallery.x&&x< -half&&z>=rear&&z<back
  const inside=(x,z)=>!!zone(x,z)||guides(x,z)||inGallery(x,z)||Math.abs(x)<=half&&z>=rear&&z< -1
  const readingSeat=[gx-3.3,centre],tableX=gx-1.1
  const paved=(x,z)=>Math.abs(x)<=half&&z>=-1&&z<=end
  const plan={building:id,id:'G',floorLabel:'G',revision:5,y:0,estimated:true,partial:true,
    source:'https://artgallery.wa.gov.au/wp-content/uploads/2026/03/WEB__March-2026_AGWA_Map_A3.pdf#page=2',
    rooms:[room,bay,link,gallery,cinema,booth],doors:[[gallery.x-.1,aisle,0,2.2],[cinema.x-.1,aisle,0,1.6],[0,-1,2*clear,0],[-half,(from+to)/2,0,to-from],
      [0,back-.1,pass,0],[-half-.1,centre,0,opening]],windows:[],footprints:[],furniture:[],
    features:[{id:id+'-plaza',name:'Perth Cultural Centre',kind:'exit',x:0,z:-1,
      outdoors:true,publicEntry:true,to:[]},
      {id:id+'-info',name:'Information Desk',kind:'service',x:-2.95,z:-8,to:[]},
      {id:id+'-books',name:'Reading table',kind:'service',x:tableX+1.5,z:centre,to:[]},
      {id:id+'-leaflets',name:'Gallery guides',kind:'service',x:bay.x+1.4,z:bz,to:[]}]}
  const rise=5.08,roof=2*rise,lx=-2.45,lz=rear,shaft=id+'-main'
  const stairX=1,stairZ=-18.8,rin=1.65,rout=3.35,steps=30
  const slabLeft=stairX-rout,slabRight=stairX+rout,slabBack=stairZ-rout
  function upper(key,label,height,l,r,z,front){
    return {...plan,id:key,floorLabel:key,y:height,doors:[],features:[],footprints:[],furniture:[],windows:[],
      rooms:[{id:'landing-'+key,kind:'hall',name:label,x:l,z,w:r-l,d:front-z}]}
  }
  const one=upper('1','Level One concourse',rise,-half,half,rear,back)
  const terrace=upper('R','Rooftop lift lobby',roof,-half,.8,rear,-21.3)
  const plans=[plan,one,terrace],parts=[],blocks=[],obstacles=[],lamps=[]
  for(const f of plans){
    f.rooms.push({id:'car-'+f.id,name:'Main Gallery lift',kind:'hall',x:lx-1.38,z:lz-2.43,w:2.76,d:2.43})
    f.features.push({id:shaft,kind:'lift',name:'Main Gallery lift',x:lx,z:lz,liftDir:1,
      shaftClear:true,to:plans.filter(a=>a!==f).map(a=>a.id)})
    f.doors.push([lx,lz,1.56,0])
    if(f===terrace)continue
    const low=f===plan
    f.features.push({id:id+'-stair',kind:'stairs',name:'Spiral staircase',
      x:stairX+(low?2.5:-2.5),z:stairZ+.63,to:[low?'1':'G']})
    const arc=[]
    for(let j=0;j<=steps;j++)arc.push([stairX+rout*Math.cos(j*Math.PI/steps),stairZ-rout*Math.sin(j*Math.PI/steps)])
    for(let j=steps;j>=0;j--)arc.push([stairX+rin*Math.cos(j*Math.PI/steps),stairZ-rin*Math.sin(j*Math.PI/steps)])
    f.footprints.push({kind:'stairs',points:arc})
  }
  let bank
  const onLanding=(f,x,z)=>f.rooms.some(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  function stairs(x,z){
    const u=x-stairX,v=stairZ-z,r=Math.hypot(u,v)
    if(v<0||r<rin||r>rout)return
    return rise*Math.min(steps,1+Math.floor(Math.atan2(v,u)*steps/Math.PI))/steps
  }
  const inWell=(x,z)=>z<stairZ&&z>=slabBack&&x>=slabLeft&&x<=slabRight
  const carAt=(x,z)=>Math.abs(x-lx)<1.43&&z<lz&&z>lz-2.53
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  function box(x,z,y,w,h,d,color,solid=false){
    if(color)parts.push({x,z,y,w,h,d,color})
    if(!solid)return
    blocks.push({x,z,y,w,h,d})
    if(y-h/2>=rise-.01&&y+h/2>rise+.1)obstacles.push([x,y-h/2,z,w,h,d])
    if(y+h/2<=0||y-h/2>2)return
    obstacles.push([x,y-h/2,z,w,h,d])
    plan.footprints.push({kind:h>2?'partition':'furniture',points:
      [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  // Same room drives floor support, ceiling, walls and the indoor marker.
  const mid=back+room.d/2
  box(0,mid,-.15,room.w,.3,room.d,null,true)
  for(const k of sides){
    const run=half-pass/2
    box(k*(pass/2+run/2),back-.1,2.4,run,4.8,.2,buff,true)
  }
  box(0,back-.1,4.1,pass,1.4,.2,buff,true)
  for(const space of [link,gallery]){
    const x=space.x+space.w/2
    box(x,centre,-.15,space.w,.30,depth,null,true)
    if(space===gallery){
      box(x,centre,4.94,space.w,.28,depth,white,true)
      box(x,rear-.1,2.4,space.w,4.8,.2,white,true)
    }
  }
  // Leave the stairwell open and the full car footprint behind z=rear
  // clear on every floor. The stair opens on opposite ends of its arc.
  for(const f of plans){
    const room=f===plan?link:f.rooms[0],l=room.x,r=l+room.w
    const front=rear+room.d,h=f===terrace?3.52:rise
    for(const [a,b] of [[l,lx-1.5],[lx+1.5,r]])
      box((a+b)/2,rear-.1,f.y+h/2,b-a,h,.2,white,true)
    if(f===plan)continue
    for(const x of [l-.1,r+.1])box(x,centre+(room.d-depth)/2,f.y+h/2,.2,h,room.d,white,true)
    box((l+r)/2,front+.1,f.y+h/2,r-l,h,.2,white,true)
    const deck=(a,b,t,v)=>box((a+b)/2,(t+v)/2,f.y-.14,b-a,.28,v-t,cream,true)
    if(f===one){
      deck(l,r,rear,slabBack);deck(l,r,stairZ,front)
      deck(l,slabLeft,slabBack,stairZ);deck(slabRight,r,slabBack,stairZ)
      box((.8+r)/2,centre,roof-.14,r-.8,.28,depth,cream,true)
      box((l+.8)/2,(-21.3+front)/2,roof-.14,.8-l,.28,front+21.3,cream,true)
      // Guard the upper void on three sides and across the lower start.
      for(const [x,z,w,d] of [[stairX,slabBack,2*rout,.08],[slabLeft,(slabBack+stairZ)/2,.08,rout],
          [slabRight,(slabBack+stairZ)/2,.08,rout],[stairX+(rout-rin)/2,stairZ,rout+rin,.08]]){
        box(x,z,rise+.55,w,1.1,d,cream,true)
        box(x,z,rise+1.13,w,.06,d,oak)
        f.furniture.push([x,z,w,d])
      }
    }else{
      deck(l,r,rear,front)
      box((l+r)/2,(rear+front)/2,roof+3.6,r-l,.16,room.d,cream,true)
    }
  }
  box(half+.1,centre,2.4,.2,4.8,depth,buff,true)
  // One level floor through both openings, including partition thickness.
  const filmMid=(gallery.x+booth.x)/2,filmWidth=gallery.x-booth.x,filmZ=rear+cinema.d/2
  box(filmMid,filmZ,-.15,filmWidth,.30,cinema.d,dark,true)
  box(filmMid,filmZ,4.94,filmWidth,.28,cinema.d,dark,true)
  box(booth.x-.1,filmZ,2.4,.2,4.8,cinema.d,dark,true)
  for(const k of sides)box(filmMid-(k>0? .1:0),filmZ+k*(cinema.d/2+.1),2.4,filmWidth-(k>0? .2:0),4.8,.2,dark,true)
  for(const [x,gap,last] of [[gallery.x,2.2,back],[cinema.x,1.6,rear+cinema.d]]){
    for(const [l,r] of [[rear,aisle-gap/2],[aisle+gap/2,last]]){
      box(x-.1,(l+r)/2,2.4,.2,4.8,r-l,dark,true)
      if(x===gallery.x)box(x+.025,(l+r)/2,.085,.05,.17,r-l,slate,true)
    }
    box(x-.1,aisle,3.95,.2,1.7,gap,dark,true)
  }
  // Hung display frames and projectors. Abstract light only, no video assets.
  const displays=[[-25.01,-22.2,1.68],[-25.01,-20.35,1.48],[-22.5,-19.78,2.8]]
  for(const [x,z,w] of displays){
    const side=x< -24
    box(x,z,1.92,side? .08:w,1.48,side?w:.08,slate,true)
    for(const k of sides)box(x+(side?0:k*w*.4),z+(side?k*w*.4:0),3.73,.025,2.14,.025,slate,true)
    const px=x+(side?3.42:0),pz=z-(side?0:3.42)
    box(px,pz,4.17,.045,1.26,.045,slate,true)
    box(px,pz,3.43,.46,.22,.38,slate,true)
    box(px-(side? .26:0),pz+(side?0:.22),3.43,.1,.11,.1,cream,true)
  }
  box(...filmSeat,.46,.57,.12,2.78,slate)
  for(const k of sides)box(filmSeat[0],filmSeat[1]+k,.2,.49,.4,.18,dark)
  box(...filmSeat,.26,.57,.52,2.78,null,true)
  plan.furniture.push([...filmSeat,.57,2.78])
  // Rack, patch bays and preparation surface along the back wall.
  box(-27.64,-21.04,1,.65,2,1.26,slate,true)
  for(let j=0;j<10;j++){
    box(-27.305,-21.04,.16+j*.18,.02,.13,1.16,dark)
    box(-27.29,-21.47,.16+j*.18,.01,.04,.12,'#a4b890')
  }
  box(-27.6,-23.98,.82,.72,.08,2.18,oak)
  for(const k of sides)box(-27.6,-23.98+k,.39,.66,.78,.09,slate)
  box(-27.6,-23.98,.43,.72,.86,2.18,null,true)
  box(-27.73,-23.98,1.1,.18,.48,.78,dark,true)
  box(-27.63,-23.98,1.1,.02,.39,.69,slate,true)
  box(-26.7,-22.5,4.74,.24,.12,1.35,cream,true)
  plan.features.push({id:id+'-moving-image',kind:'art',name:'Tầm Tã · Moving image',x:-21.55,z:-22,to:[]})
  box(gx-.1,back+.1,2.4,gallery.w-.2,4.8,.2,white,true)
  // Existing foyer side wall occupies x=-5.6..-5.4 at the corner.
  for(const k of sides){
    const run=(depth-opening)/2
    box(-half-.1,centre+k*(opening+run)/2,2.4,.2,4.8,run,white,true)
  }
  box(-half-.1,centre,4.1,.2,1.4,opening,white,true)
  // The public reading table, with the outer end free for a chair.
  box(tableX,centre,.735,1.18,.09,3.28,oak)
  for(const k of sides)for(const j of sides)
    box(tableX+k*.49,centre+j*1.52,.345,.078,.69,.078,slate)
  box(tableX,centre,.39,1.18,.78,3.28,null,true)
  plan.furniture.push([tableX,centre,1.18,3.28])
  for(let i=-2;i<=2;i++){
    const z=centre+i*.57,x=tableX+(i%2?.18:-.15)
    const cover=['#435362','#a06847','#787640',slate,'#975957'][i+2]
    box(x,z,.784,.39,.008,.29,cover)
    box(x,z,.801,.38,.026,.28,cream)
    if(i)box(x,z,.818,.39,.008,.29,cover)
    else{
      box(x,z,.815,.009,.002,.28,oak)
      for(const k of sides)for(let j=-3;j<=3;j++)
        box(x+k*.09,z+j*.029,.815,.13,.002,.005,'#88837b')
    }
    box(x,z,.801,.39,.042,.29,null,true)
  }
  box(...readingSeat,.46,.57,.12,2.78,oak)
  for(const k of sides)box(readingSeat[0],centre+k,.2,.49,.4,.18,slate)
  box(...readingSeat,.26,.57,.52,2.78,null,true)
  plan.furniture.push([...readingSeat,.57,2.78])
  // Gallery 01, first stop in the dated sensory guide. A woven hat
  // rests on a low display support outside the through route.
  const hatX=gx+2.65,hatZ=centre+3.45
  box(hatX,hatZ,.43,1.14,.86,1.14,white,true)
  box(hatX,hatZ,.89,1.18,.06,1.18,oak,true)
  box(hatX,hatZ,1.035,.83,.23,.83,null,true)
  plan.furniture.push([hatX,hatZ,1.18,1.18])
  const station={id:id+'-hat-2026',name:'Trần Lương · Straw hat (2026)',kind:'art',
    x:hatX,z:hatZ-1.24,to:[]}
  plan.features.push(station)
  // Sensory access map p3, stops 1 and 2. Record the exhibition,
  // not a new catalogue title for the visitor prop.
  const work={name:'Tầm Tã – Soaked in the Long Rain',artist:'Trần Lương',place:name,
    type:'Exhibition',fact:'In 2026, visitors to Trần Lương’s exhibition could try on this straw hat. The next stop was the reading table across the aisle, where they could sit with the books.'}
  let followHat,releaseHat
  function mountHat(root,parent,mount,y,panel){
    releaseHat?.()
    const [a,b]=world(hatX,hatZ)
    const near=()=>{
      const p=G.player,pos=p?.pos
      if(!pos||!p.grounded||p.seat||p.ride||p.climb?.on||p.action||
         !parent.parent||!parent.visible||root.parent!==parent||!root.visible||
         mount!==origin||Math.abs(pos.y-mount.y-y)>.28)return false
      const [x,z]=local(pos.x-mount.x,pos.z-mount.z)
      return inGallery(x,z)&&z<=hatZ-.92&&Math.hypot(x-station.x,z-station.z)<.78
    }
    const item={kind:'artwork',id:'art_'+station.id,ref:station.id,label:station.name,
      x:a+mount.x,y:y+mount.y,z:b+mount.z,radius:.42,prompt:'Examine',auto:false,enabled:false,
      use(){
        if(!item.enabled||!near()||G.mode!=='play'||G.uiHold||G.dialogue.active)return false
        DIALOGUES[station.id]={indoorView:true,lines:[[work.name,work.fact]]}
        if(!G.sys.quests.startDialogue(station.id))return false
        collectArt(station.id,work,ready=>ready(null))
        return true
      }}
    function detach(){
      item.enabled=false
      if(G.focus===item)G.focus=null
      const i=G.interactables.indexOf(item)
      if(i>=0)G.interactables.splice(i,1)
      if(activeHat===detach){
        activeHat=null
        delete DIALOGUES[station.id]
      }
    }
    function follow(){
      if(!near()){
        if(activeHat===detach&&!G.dialogue.active)detach()
        else item.enabled=false
        return
      }
      if(activeHat!==detach){
        activeHat?.()
        activeHat=detach
        G.interactables.push(item)
      }
      item.enabled=true
    }
    function release(){
      parent.removeEventListener('removed',detach)
      root.removeEventListener('removed',release)
      panel.removeEventListener('dispose',release)
      if(followHat===follow){followHat=null;releaseHat=null}
      detach()
    }
    releaseHat=release
    followHat=follow
    parent.addEventListener('removed',detach)
    root.addEventListener('removed',release)
    panel.addEventListener('dispose',release)
  }
  for(const k of sides){
    for(let n=1;n<19;n++)box(half-.006,centre+k*2.6,n*.24,.012,.009,5.2,'#af906b')
  }
  box(0,(back+edge)/2,4.94,room.w,.28,edge-back,cream,true)
  for(const k of sides){
    for(const [p,q] of k<0?[[back,from],[to,edge]]:[[back,edge]])
      box(k*(half+.1),(p+q)/2,2.4,.2,4.8,q-p,cream,true)
    box(k*(half+length/2)/2,edge-.19,2.4,length/2-half,4.8,.38,buff,true)
    box(k*4.6,-1,2.4,1.6,4.8,.34,buff,true)
    box(k*2.525,-1,1.38,2.55,2.76,.04,'glass',true)
    plan.windows.push({x:k*2.525,z:-1,width:2.55})
    for(const x of [1.29,3.76])box(k*x,-1,1.38,.08,2.76,.09,slate,true)
    box(k*1.28,-1,4.02,.07,1.56,.1,slate,true)
    box(k*2.52,-.97,.9,2.45,.06,.018,slate)
  }
  box(0,-1,3,7.6,.48,.22,white,true)
  box(0,-1,4.02,7.6,1.56,.025,'glass',true)
  // Continuous slab and ceiling through the opening, with a high lintel.
  box(bx,bz,-.15,bay.w,.3,bay.d,null,true)
  box(bx,bz,4.94,bay.w,.28,bay.d,cream,true)
  box(-half-.1,(from+to)/2,4,.2,1.6,to-from,cream,true)
  for(const z of [bay.z-.1,frontZ+.1])box(bx-.1,z,2.4,bay.w-.2,4.8,.2,buff,true)
  box(bay.x-.1,bz,2.4,.2,4.8,bay.d,buff,true)
  // Buff returns flank a recessed grey cabinet. Keep the approaches
  // visually distinct from doors to the facilities beyond this study.
  const wing=(bay.d-1.68)/2
  for(const k of sides){
    const z=bz+k*(.84+wing/2)
    box(bay.x+.25,z,2.4,.5,4.8,wing,buff,true)
    for(let j=1;j<24;j++)box(bay.x+.504,z,j*.2,.008,.012,wing,'#ad916e')
  }
  box(bay.x+.25,bz,3.6,.5,2.4,1.68,buff,true)
  box(bay.x+.22,bz,.42,.44,.84,1.68,'#797c7c',true)
  plan.furniture.push([bay.x+.22,bz,.44,1.68])
  for(let n=0;n<3;n++){
    const y=.84+n*.39
    box(bay.x+.15,bz,y+.02,.30,.04,1.66,slate,true)
    for(let j=0;j<6;j++){
      const z=bz+(j-2.5)*.26
      box(bay.x+.12,z,y+.185,.12,.29,.21,[white,'#b26345','#5d8181'][(n+j)%3])
      box(bay.x+.183,z,y+.245,.006,.026,.15,slate)
    }
  }
  // Recessed black service opening and joined low counter on the left.
  box(-5.26,-8.55,2.4,.25,4.8,8.7,white,true)
  box(-5.12,-8.4,1.53,.045,1.82,2.55,slate)
  box(-4.4,-8,.47,1.36,.94,6.6,'#b9ada2',true)
  box(-4.4,-8,.985,1.42,.09,6.68,'#989892',true)
  plan.furniture.push([-4.4,-8,1.42,6.68])
  // Rest position inferred along the opposite wall, off the arrival line.
  const seat=[4.46,-7.9]
  box(...seat,.46,.57,.12,2.78,oak)
  for(const k of sides)box(seat[0],seat[1]+k,.2,.49,.4,.18,slate)
  box(...seat,.26,.57,.52,2.78,null,true)
  plan.furniture.push([...seat,.57,2.78])
  for(let row=0;row<5;row++)for(const x of [-3.6,0,3.6]){
    const z=-.08-row*3.22
    lamps.push([x,4.39,z])
    box(x,z,4.74,3.6,.12,.15,buff,true)
  }
  lamps.push([bx,4.39,bz])
  const firstTrack=lamps.length
  for(const x of [-4.56,tableX,gx+2.65]){
    box(x,centre,4.755,.12,.09,depth-.6,slate,true)
    for(const dz of [-3.45,0,3.45])lamps.push([x,4.33,centre+dz])
  }
  // Fixed frame ends at -.955. The nearest moving surface is -.915.
  const leaves=sides.map(k=>({k,x:k*clear/2,z:-.88,w:clear,d:.07}))
  const opened=obstacles.concat(leaves.map(p=>[p.k*(1.5*clear+.11),0,p.z,p.w,2.74,p.d]))
  for(const p of leaves){
    p.row=[p.x,0,p.z,p.w,2.74,p.d]
    obstacles.push(p.row)
  }
  const reviewObstacles=()=>leaves.every(p=>p.hit&&p.group?.parent)?opened:obstacles
  const contacts=[...blocks.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2),...leaves]
  const mask=data.mask
  if(first&&mask){
    const previous=mask.paving
    mask.paving=(x,z)=>{
      if(previous?.(x,z))return true
      if(Math.abs(x-ox)>42||Math.abs(z-oz)>42)return false
      const [a,b]=local(x,z)
      return inside(a,b)||paved(a,b)
    }
  }
  let floor,ground,origin,overhead,slide=0
  function serviceLift(){
    const pos=G.player?.pos
    if(!bank||!bank.root.parent?.parent||!pos)return
    const [x,z]=local(pos.x-bank.mount.x,pos.z-bank.mount.z)
    const near=Math.abs(x-lx)<4&&Math.abs(z-lz)<5
    if(!near&&!bank.running&&bank.tail<=0)return
    bank.tail=near ? .75:Math.max(0,bank.tail-Math.min(.06,G.time.dt||0))
    bank.lift.tick(x,z,pos.y-bank.base,near)
    const h=bank.lift.surface(lx,lz-1.275)
    bank.car.top=bank.base+h;bank.car.lo=bank.car.top-.17
    bank.cap.lo=bank.car.top+2.585;bank.cap.top=bank.car.top+2.715
    bank.running=!plans.some(f=>f.y===h)
  }
  function mountLift(k,base){
    const {parent,T,offset,store}=k
    if(sharedBank&&sharedBank.base===base&&sharedBank.mount.x===offset.x&&sharedBank.mount.z===offset.z){
      bank=sharedBank
      for(const q of bank.hits)store.add(q)
    }else{
      const root=new T.Group(),hits=[]
      root.position.set(ox,floor,oz);root.rotation.y=yaw;parent.add(root)
      function hit(x,z,w,d,lo,hi,kind='smooth'){
        const [u,v]=world(x,z)
        const q=k.solid(offset.x+u,offset.z+v,w/2,d/2,yaw,base+lo,base+hi,kind,{noGrip:true})
        hits.push(q);store.add(q);return q
      }
      const cube=new T.BoxGeometry(),materials=new Map()
      function fixed(x,y,z,w,h,d,color){
        if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color}))
        const m=new T.Mesh(cube,materials.get(color))
        m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m)
      }
      for(const f of plans)for(const side of sides){
        const x=lx+side*1.83
        fixed(x,f.y+1.65,lz+.01,.65,3.3,.025,0xcdd45a)
      }
      const lift=installLifts({T,root,base,plans,zone(){},box:fixed,
        wall(x,y,z,w,h,d,color){
          fixed(x,y+h/2,z,w,h,d,color);hit(x,z,w,d,y,y+h)
        },
        liftBanks:[{id:shaft,name:'Main Gallery',xs:[lx],z:lz,dir:1,levels:['G','1','R'],
          labels:{G:'G · Concourse','1':'1 · Level One',R:'R · Rooftop lift lobby'}}]})
      lift.bind((x,z)=>hit(x,z,1.56,.085,-.2,roof+3.5))
      const car=hit(lx,lz-1.275,2.78,2.55,-.17,0,'roof')
      const cap=hit(lx,lz-1.275,2.78,2.5,2.585,2.715,'roof')
      bank={root,base,mount:offset,hits,lift,car,cap,tail:.75}
    }
    const session=bank
    function accept(){
      if(!parent.parent)return
      sharedBank=session
      if(session.root.parent!==parent)parent.add(session.root)
      session.owner=parent
    }
    parent.addEventListener('added',accept)
    parent.addEventListener('removed',function retire(){
      parent.removeEventListener('added',accept)
      parent.removeEventListener('removed',retire)
      if(session.owner&&session.owner!==parent)return
      if(session.root.parent===parent)parent.remove(session.root)
      // streets removes the old block immediately before adding the new
      // one. Reserve the car for that synchronous handover.
      queueMicrotask(()=>{
      if(session.root.parent||session.disposed)return
      session.disposed=true
      if(sharedBank===session)sharedBank=null
      session.lift.dispose()
      const geos=new Set(),mats=new Set()
      session.root.traverse(m=>{
        if(m.geometry)geos.add(m.geometry)
        if(m.material)mats.add(m.material)
        if(m.isInstancedMesh)m.dispose()
      })
      for(const item of [...geos,...mats])item.dispose()
      })
    })
  }
  function tickEntry(px,pz){
    if(active===art){serviceLift();followHat?.()}
    const [x,z]=local(px,pz)
    const h=feet()
    let t=h>=-.65&&h<=2.77?Math.max(0,Math.min(1,(4.35-Math.hypot(x,z+1))/2.2)):0
    if(h>=-1.67&&h<=2.77&&Math.abs(z+.88)<.44){
      const swept=(a,b)=>leaves.some(p=>{
        const l=p.k*(clear/2+(clear+.11)*a),r=p.k*(clear/2+(clear+.11)*b)
        return Math.hypot(Math.max(0,Math.min(l,r)-p.w/2-x,x-Math.max(l,r)-p.w/2),
          Math.max(0,Math.abs(z-p.z)-p.d/2))<=.402
      })
      if(swept(slide,slide)){
        if(swept(t,t))t=swept(1,1)?0:1
      }else if(swept(slide,t))t=slide
    }
    if(slide===t)return
    slide=t
    for(const p of leaves){
      p.x=p.k*(clear/2+(clear+.11)*slide)
      p.row[0]=p.x
      if(p.group)p.group.position.x=p.x
      if(p.hit){
        const [a,b]=world(p.x,p.z)
        p.hit.x=origin.x+a;p.hit.z=origin.z+b
      }
    }
  }
  // Sample the existing ten-metre ground triangles at their break lines.
  function datum(base){
    let y=base
    const sample=(x,z)=>{y=Math.max(y,ground(x,z))}
    for(const {x:l,z:t,w,d} of plan.rooms){
      const corners=[[l,t],[l+w,t],[l+w,t+d],[l,t+d]].map(p=>world(...p))
      for(let i=0;i<4;i++){
        const [x,z]=corners[i],[u,v]=corners[(i+1)%4]
        sample(x,z)
        for(const [a,b] of [[x,u],[z,v],[x+z,u+v]]){
          for(let q=Math.ceil(Math.min(a,b)/10)*10;q<Math.max(a,b);q+=10){
            const t=(q-a)/(b-a)
            sample(x+(u-x)*t,z+(v-z)*t)
          }
        }
      }
    }
    for(let x=Math.ceil((ox-42)/10)*10;x<=ox+42;x+=10)
      for(let z=Math.ceil((oz-42)/10)*10;z<=oz+42;z+=10)
        if(inside(...local(x,z)))sample(x,z)
    return y+.09
  }
  const rows=22,cols=12,grid=[]
  function grade(x,z){
    const u=(x+half)*cols/room.w,v=(z+1)*rows/(end+1)
    const i=Math.min(cols-1,Math.max(0,Math.floor(u))),j=Math.min(rows-1,Math.max(0,Math.floor(v)))
    const a=u-i,b=v-j,p=grid[j],q=grid[j+1]
    return p[i]*(1-Math.max(a,b))+q[i+1]*Math.min(a,b)+
      (a>b?p[i+1]*(a-b):q[i]*(b-a))
  }
  const art={id,door,entryId:id+'-plaza',approach:10,pitch:-.12,tickEntry,
    streetEdges:new Set([front]),roof(){return false},
    fixtures:true,
    wall(b,k){
      if(k.fixtureKit)art.drawElevation(b,{...k,T:k.fixtureKit.T})
    },
    components:[{id:id+'-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:id+'-light-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffebce',control:'always',groupId:id}}))],
    splitContact(i){return i===front},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>95||Math.abs(z)>95)return false
      if(carAt(x,z))return !bank||bank.lift.surface(x,z,undefined,feet())==null
      if(feet()>rise-.55&&onLanding(feet()>roof-.55?terrace:one,x,z))return false
      for(const p of contacts)if(Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)return true
      if(inside(x,z)||paved(x,z))return false
      let hit=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
      }
      return hit
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      const h=feet()
      if(carAt(x,z)){
        const car=bank?.lift.surface(x,z,undefined,h)
        return car==null?undefined:floor+car
      }
      if(h>roof-1.3&&onLanding(terrace,x,z))return floor+roof
      const tread=stairs(x,z)
      if(tread!=null&&Math.abs(h-tread)<.76)return floor+tread
      if(h>rise-1.2&&h<rise+2&&onLanding(one,x,z)&&!inWell(x,z))return floor+rise
      if(!inside(x,z)&&!paved(x,z))return
      return z>=-1?grade(x,z):floor
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz)
      const h=y+ground(dx,dz)-floor
      if(z>=-1.13||h<-.45||h>roof+2.8)return
      const car=carAt(x,z),t=stairs(x,z)
      const f=(car&&bank?.lift.ridingFrom(x,z))||(h>=roof-.35?terrace:h>=rise-.35?one:plan)
      if(!car&&!(f===plan?inside(x,z):onLanding(f,x,z)))return
      if(!car&&h-f.y>2.6&&t==null)return
      const label=car?'Main Gallery lift':t!=null&&Math.abs(t-h)<.76?'Spiral staircase':
        f!==plan?f.rooms[0].name:guides(x,z)?bay.name:zone(x,z)?zone(x,z).name:inGallery(x,z)?gallery.name:z<back?link.name:room.name
      return {name,plans,id:f.id,room:label,x,z,planAngle:-yaw,obstacles,reviewObstacles,
        liftStops:bank?.lift.stops,outline:true}
    },
    interior(b,k){
      origin=k.offset;ground=k.ground;floor=datum(b.base??ground(dx,dz))
      for(let j=0;j<=rows;j++){
        const z=-1+j*(end+1)/rows
        grid[j]=Array.from({length:cols+1},(_,i)=>{
          const x=-half+i*room.w/cols,t=j/rows,h=ground(...world(x,z))+.035
          return j?Math.max(h,floor+(h-floor)*t):floor
        })
      }
      for(const p of leaves)p.hit=null
      const pos=G.player?.pos
      if(origin&&pos)tickEntry(pos.x-origin.x,pos.z-origin.z)
      overhead=null
      if(!k.store||!origin)return
      const mount=origin,base=mount.y+floor
      mountLift(k,base)
      overhead=(host,x,z,y,w,h,d,turn=0)=>{
        if(host!==k.parent)return
        const [a,b]=world(x,z)
        k.store.add(k.solid(mount.x+a,mount.z+b,w/2,d/2,yaw+turn,
          base+y-h/2,base+y+h/2,'smooth',{noGrip:true}))
      }
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=origin.y+floor+p.y
        k.store.add(k.solid(origin.x+x,origin.z+z,p.w/2,p.d/2,yaw,y-p.h/2,y+p.h/2,p.y<=0||p.y>4.8&&p.h<=.3?'roof':'smooth',{noGrip:true}))
      }
      // Rebuild at the live offset even if the next tick has no motion.
      for(const p of leaves){
        const [x,z]=world(p.x,p.z),y=origin.y+floor
        p.hit=k.store.add(k.solid(origin.x+x,origin.z+z,p.w/2,p.d/2,yaw,y,y+2.74,
          'smooth',{sweepRadius:2.8,noGrip:true}))
      }
    },
    drawElevation(b,{i,T,parent,box:put,tri,signs,base,top}){
      if(i!==front)return false
      const y=floor??base
      // Keep the door-width approach from the slider at z=-1 to the paving edge.
      b.doors.push({...door,y,thresholdDepth:end+1})
      const slab=(x,z,h,w,r,d,color,turn=0)=>{
        const [u,v]=world(x,z)
        put(u,y+h,v,w,r,d,yaw+turn,color)
        if(h-r/2>=4.3&&r>=.2)overhead?.(parent,x,z,h,w,r,d,turn)
      }
      // Stair structure is also emitted during a visual re-bake. Collision
      // belongs only to the mount that supplied the solid helper.
      const railGeo=new T.BoxGeometry(),railFinish=new T.MeshStandardMaterial({color:oak,roughness:.44})
      const railGroup=new T.Group()
      railGroup.position.set(ox,y,oz);railGroup.rotation.y=yaw;parent.add(railGroup)
      railGroup.addEventListener('removed',()=>{railGeo.dispose();railFinish.dispose()})
      const stepPoint=(r,theta,h)=>{
        const [x,z]=world(stairX+r*Math.cos(theta),stairZ-r*Math.sin(theta))
        return [x,y+h,z]
      }
      function surface(a,b,c,d,color){
        tri(a,b,c,color);tri(a,c,d,color)
      }
      for(let n=0;n<steps;n++){
        const a=n*Math.PI/steps,b=(n+1)*Math.PI/steps,m=(a+b)/2
        const topStep=(n+1)*rise/steps,low=n*rise/steps
        const p=(r,h)=>stepPoint(r,a,h),q=(r,h)=>stepPoint(r,b,h)
        surface(p(rin,topStep),p(rout,topStep),q(rout,topStep),q(rin,topStep),n%2?cream:'#ddd3bc')
        surface(p(rin,low),p(rout,low),p(rout,topStep),p(rin,topStep),'#aea598')
        surface(p(rin,0),q(rin,0),q(rout,0),p(rout,0),buff)
        const length=2*2.5*Math.sin(Math.PI/steps/2)
        const sx=stairX+2.5*Math.cos(m),sz=stairZ-2.5*Math.sin(m)
        overhead?.(parent,sx,sz,topStep/2,rout-rin,topStep,length,m)
        for(const r of [rin,rout]){
          const x=stairX+r*Math.cos(m),z=stairZ-r*Math.sin(m),span=2*r*Math.sin(Math.PI/steps/2)
          if(r===rout)surface(p(r,0),q(r,0),q(r,topStep),p(r,topStep),white)
          else surface(q(r,0),p(r,0),p(r,topStep),q(r,topStep),cream)
          slab(x,z,topStep+.485,.04,.97,.04,slate,m)
          // Handrail joins adjacent risers, tilted along the arc chord.
          const rail=new T.Mesh(railGeo,railFinish)
          rail.position.set(x,topStep+.99, z)
          rail.rotation.order='YXZ';rail.rotation.y=m
          rail.rotation.x=Math.atan2(rise/steps,span)
          rail.scale.set(.075,.065,Math.hypot(span,rise/steps)+.009)
          railGroup.add(rail)
          overhead?.(parent,x,z,topStep+.5,.068,1.02,span+.01,m)
        }
      }
      // Enclose the solid centre and upper end riser, leaving both
      // approach tangents unobstructed at their respective elevations.
      slab(stairX,stairZ-.05,1.3,rin*2,2.6,.1,cream)
      overhead?.(parent,stairX,stairZ-.05,1.3,rin*2,2.6,.1)
      slab(stairX-2.5,stairZ-.04,(rise-.28)/2,rout-rin,rise-.28,.08,white)
      overhead?.(parent,stairX-2.5,stairZ-.04,(rise-.28)/2,rout-rin,rise-.28,.08)
      const header=Math.max(.3,(top??base+b.height)-y-4.8)
      slab(0,edge-.19,4.8+header/2,length,header,.38,buff)
      for(let j=-2;j<=2;j++){
        const x=j*length/4
        slab(x,edge+.045,4.8+header/2,.18,header,.12,'#997e60')
        if(Math.abs(j)===1)slab(x,edge,2.4,.24,4.8,.33,'#968167')
      }
      for(let j=1;j<header/.34;j++)slab(0,edge+.006,4.8+j*.34,length,.012,.018,'#b49874')
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=yaw;parent.add(root)
      const weather=G.sys.rainCovers??=new Map()
      const cover=[room,bay,link,gallery,{...cinema,x:booth.x,w:filmWidth}]
      const coverRows=cover.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.3,top:r===link?roof+3.68:rise}))
      const glass=new T.MeshStandardMaterial({color:0xabc8cf,transparent:true,
        opacity:.17,depthWrite:false,roughness:.15,side:T.DoubleSide})
      const frameMat=new T.MeshStandardMaterial({color:0x484e50,metalness:.32})
      const panel=new T.PlaneGeometry(),bar=new T.BoxGeometry()
      function mesh(host,geo,mat,x,h,z,w=1,r=1,d=1){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,h,z);m.scale.set(w,r,d);host.add(m)
        return m
      }
      for(const p of parts){
        if(p.color==='glass')mesh(root,panel,glass,p.x,p.y,p.z,p.w,p.h)
        else slab(p.x,p.z,p.y,p.w,p.h,p.d,p.color)
      }
      for(const p of leaves){
        const group=p.group=new T.Group()
        root.add(group);group.position.set(p.x,0,p.z)
        mesh(group,panel,glass,0,1.37,0,p.w-.06,2.64)
        for(const k of sides){
          mesh(group,bar,frameMat,k*(p.w/2-.015),1.37,0,.03,2.64,.06)
          mesh(group,bar,frameMat,0,1.37+k*1.345,0,p.w,.05,.06)
        }
        mesh(group,bar,frameMat,0,.9,0,p.w,.045,.07)
      }
      // Polished pale floor with fine aggregate and joints.
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=128
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#e3d8c5';ctx.fillRect(0,0,128,128)
      for(let j=0;j<490;j++){
        ctx.fillStyle=j%2?'#c4b49b':'#f0eadd'
        ctx.fillRect(j*37%128,(j*j+17*j)%131,1,1)
      }
      ctx.strokeStyle='#c6b8a5';ctx.strokeRect(0,0,128,128)
      const tile=new T.CanvasTexture(canvas)
      tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.colorSpace=T.SRGBColorSpace
      const polish=new T.MeshStandardMaterial({map:tile,roughness:.34})
      const tiles=[]
      for(const r of plan.rooms.slice(0,4)){
        const patch=new T.PlaneGeometry(r.w,r.d),uv=patch.attributes.uv
        for(let i=0;i<uv.count;i++)uv.setXY(i,(r.x+r.w*uv.getX(i))/1.2,(-r.z-r.d+r.d*uv.getY(i))/1.2)
        tiles.push(patch)
        mesh(root,patch,polish,r.x+r.w/2,0,r.z+r.d/2).rotation.x=-Math.PI/2
      }
      for(const f of [one,terrace]){
        const lamp=new T.PointLight(0xffedd4,34,10,2)
        lamp.position.set(lx,f.y+2.85,lz+2.3);root.add(lamp)
        slab(lx,lz+2.3,f.y+3.1,.54,.065,.54,white)
        overhead?.(parent,lx,lz+2.3,f.y+3.1,.54,.065,.54)
      }
      // Visual Story pp6, 8 and 9. Flush dark mat and the upright display
      // on the Information return. No asynchronous poster textures.
      slab(0,-2.06,.005,2.58,.01,1.9,'#403f42')
      slab(-5.235,-4.17,2.15,.28,2.64,.04,slate)
      for(let j=0;j<4;j++)slab(-5.233,-4.146,1.25+j*.52,.246,.48,.007,
        ['#df996b','#5f6178','#ac6677','#a0cad1'][j])
      const straw=new T.MeshStandardMaterial({color:0xd2ab6c,roughness:.92})
      const brim=new T.CylinderGeometry(.41,.415,.025,32)
      const crown=new T.CylinderGeometry(.12,.182,.177,24)
      mesh(root,brim,straw,hatX,.9325,hatZ)
      mesh(root,crown,straw,hatX,1.0335,hatZ)
      mesh(root,brim,frameMat,hatX,.97,hatZ,.441,1.3,.441)
      if(grid.length){
        const vertex=(i,j)=>{
          const [x,z]=world(-half+i*room.w/cols,-1+j*(end+1)/rows)
          return [x,grid[j][i],z]
        }
        for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
          const a=vertex(i,j),b=vertex(i,j+1),c=vertex(i+1,j+1),d=vertex(i+1,j)
          const color=i===5||i===6?'#938e87':(i+j)%2?'#c0ada0':'#c9b5a7'
          tri(a,b,c,color);tri(a,c,d,color)
        }
      }
      if(signs){
        const label=(name,x,z,h,length,size,turn)=>{
          const [a,c]=world(x,z)
          signs.push({name,engraved:true,theme:{tint:'#262729'},plaque:y+h,letterHeight:size,projection:.012,
            front:{a,c,nx:Math.sin(yaw+turn),nz:Math.cos(yaw+turn),l:length}})
        }
        label(name,0,-.88,3,6.5,.23,0)
        label('AGWA',-5.125,-6.1,3.06,2.35,.47,Math.PI/2)
      }
      const lamp=new T.MeshStandardMaterial({color:0xfff3d9,emissive:0xffdfaa,emissiveIntensity:1.5})
      // Distinct luminous surfaces, no reproductions or recorded soundtrack.
      const washes=[]
      for(const [x,z,w] of displays){
        const side=x< -24
        const mat=new T.MeshBasicMaterial({color:side?(z< -21?0xb4c3ca:0xd7c1aa):0xc9c6c1})
        washes.push(mat)
        const face=mesh(root,panel,mat,x+(side? .041:0),1.92,z-(side?0:.041),w-.09,1.39)
        face.rotation.y=side?Math.PI/2:Math.PI
      }
      for(const [x,z,power] of [[-24,-21,8],[-26.7,-22.5,14]]){
        const light=new T.PointLight(0xe3eeff,power,5,2)
        light.position.set(x,3.15,z);root.add(light)
      }
      const drum=new T.CylinderGeometry(.16,.16,.36,12)
      lamps.forEach(([x,h,z],j)=>{
        const turn=(j%2?1:-1)*Math.atan2(3.22,3.6)
        if(j>=firstTrack){
          slab(x,z,4.70,.052,.02,.052,slate)
        }else if(x===bx)slab(x,z,4.65,bay.w,.26,.16,cream)
        else{
          slab(x,z,4.65,Math.hypot(3.6,3.22),.26,.16,cream,turn)
          slab(x-1.8,z,4.65,.15,.26,3.22,cream)
        }
        mesh(root,drum,frameMat,x,h+.18,z)
        overhead?.(parent,x,z,h+.165,.32,.39,.32)
        const bulb=mesh(root,drum,lamp,x,h-.016,z,.85,.08,.85)
        bulb.userData={componentId:id+'-light-'+j,lightSource:true}
        if(j===4||j===10||x===bx||j>=firstTrack&&(j-firstTrack)%3===1){
          const light=new T.PointLight(0xffebcf,26,9,2)
          light.position.set(x,h-.18,z);root.add(light)
        }
      })
      const mount=origin
      function activate(){
      if(!parent.parent||root.parent!==parent||active!==art)return
      weather.set(root,coverRows)
      if(mount&&floor!=null)mountHat(root,parent,mount,y,panel)
      if(mount&&floor!=null)for(const [line,facing] of [[seat,-1],[readingSeat,1],[filmSeat,-1]]){
        const [x,z]=world(...line)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+facing*Math.PI/2).setPosition(x,y,z),mount,{get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||active!==art||!parent.parent||root.parent!==parent||origin!==mount||Math.abs(pos.y-mount.y-y)>.16)return false
          const [u,v]=local(pos.x-mount.x,pos.z-mount.z)
          if(!inside(u,v)||(zone(u,v)===cinema)!==(line===filmSeat)||inGallery(u,v)!==(line===readingSeat)||Math.abs(v-line[1])>1.08)return false
          const reach=facing*(u-line[0])
          return player.seat?.bench&&Math.abs(reach)<.2||reach>=.68&&reach<=(line===readingSeat?1.12:1.24)
        }})
      }
      }
      parent.addEventListener('added',activate)
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('added',activate)
        parent.removeEventListener('removed',retire)
        releaseHat?.()
        if(root.parent===parent)parent.remove(root)
      })
      panel.addEventListener('dispose',()=>weather.delete(root))
      root.addEventListener('removed',()=>{
        weather.delete(root)
        for(const p of leaves)if(p.group?.parent===root)p.group=null
        for(const resource of [glass,frameMat,panel,bar,tile,polish,lamp,drum,brim,crown,straw,...tiles,...washes])resource.dispose()
      })
      return true
    }}
  return art
  }
  const template=makeVisit(true)
  const art={...template,
    interior(b,k){
      const candidate=makeVisit(),parent=k.parent
      const entries=b.doors
      pending.set(parent,candidate)
      function accept(){
        if(!parent.parent)return
        candidate.host=b
        candidate.entries=entries
        active=candidate
        pending.delete(parent)
      }
      parent.addEventListener('added',accept)
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('added',accept)
        parent.removeEventListener('removed',retire)
        pending.delete(parent)
        if(active===candidate)active=null
        else if(active?.host===b&&b.doors===entries)b.doors=active.entries
      })
      candidate.interior(b,k)
    },
    drawElevation(b,k){
      const candidate=pending.get(k.parent)
      // Visual-only enrichment never binds movement to a detached mesh.
      if(!candidate)return false
      return candidate.drawElevation(b,k)
    },
    wall(b,k){pending.get(k.parent)?.wall(b,k)},
    tickEntry(...args){active?.tickEntry(...args)},
    blockedAt(...args){return active?.blockedAt(...args)??false},
    walkAt(...args){return active?.walkAt(...args)},
    mapAt(...args){return active?.mapAt(...args)}
  }
  Object.assign(owner,handmade,{name,anchor:door,campusArt:art,shape:'flat',pitched:false,
    height:Math.max(14.4,owner.height||0),unknown:false,colour:buff,tile:'#9b9186'})
}

// map-ref: q10333874-amanha
// Museu do Amanhã, Praça Mauá 1. Visitor study 2026-12-28.
// https://api.openstreetmap.org/api/0.6/way/372720167/full.json (2026-01-03)
// OSM envelope is the outer wing. Calatrava opening account (2015), 75/45 m projections:
// https://prod.calatrava.com/news/reader/santiago-calatrava-designed-museum-of-tomorrow-opens-in-rio-de-janeiro.html
// Museum archive p119 (source below, plan issue date unknown): ground services,
// axial atrium and two stairs to first landing. No presumed onward admission.
// Plaza, threshold, desk, reverse view respectively:
// https://multimidia.boavontade.com/sites/default/files/museu_do_amanha10_1.jpg
// https://www.jornalcruzeiro.com.br/_midias/jpg/2024/01/06/800x600/1_museu_do_amanha_reabre_na_praca_maua20200905_0527-1258757.jpg
// https://cdn.getyourguide.com/img/tour/620e944a6e736.jpeg/97.jpg
// https://cdn.modlar.com/photos/5073/img/s_1920_x/museu_do_amanha_579aefc1e8e0b.jpg
// Approximate rectification, service bays, opening motion, stair rise, finishes,
// roof ribs and rear envelope. No exhibits, auditorium, lifts or WC route surveyed.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {DIALOGUES,NPCS} from '../../data.js'
import {collectArt} from '../../artCollection.js'
import {retireVisitor} from '../residents.js'
import {dressStudent} from '../studentLooks.js'

// https://acervo.museudoamanha.org.br/conheca-nosso-acervo/museologico/1123/instalacao-expositiva-esfera
// 2025 replacement. Display study, not the museum film or live data.
const sphereId='mda-mus-00001',hostId='mda_atrio_info'
const sphereWork={name:'Esfera',place:'Museu do Amanhã',type:'Instalação',
  fact:'A Esfera tem quatro metros de diâmetro. No museu, painéis de LED mostram como as correntes oceânicas e outras mudanças conectam lugares distantes da Terra.'}
let releaseActive
function earthScreen(T){
  // Equirectangular UVs on the standard sphere. Hand-drawn coastlines and
  // animated longitude are illustrative. No copied imagery or data feed.
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=384
  const p=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  const water=p.createLinearGradient(0,0,0,h)
  for(const [u,col] of [[0,'#9ceaff'],[.19,'#1457a3'],[.43,'#05358e'],[.66,'#092c79'],[.9,'#1e6ca7'],[1,'#bbeffc']])water.addColorStop(u,col)
  p.fillStyle=water;p.fillRect(0,0,w,h)
  p.lineWidth=1.15
  for(let j=0;j<52;j++){
    p.beginPath()
    for(let i=0;i<=384;i++){
      const a=i*Math.PI/192
      p.lineTo(i*2,28+j*6.4+6*Math.sin(4*a+j*.24)+3*Math.sin(11*a+j*.4))
    }
    p.strokeStyle=j%5?'#32a3dd55':'#68f6f5b0';p.stroke()
  }
  const land=(col,pts)=>{
    p.beginPath()
    pts.forEach(([x,y],i)=>p[i?'lineTo':'moveTo']((180+x)*w/360,(90-y)*h/180))
    p.closePath();p.fillStyle=col;p.fill();p.strokeStyle='#87eee3';p.stroke()
  }
  land('#57ae88',[[-81,8],[-71,12],[-51,4],[-49,-1],[-35,-6],[-40,-21],[-50,-28],[-58,-37],[-67,-55],[-74,-51],[-72,-19],[-81,-5]])
  land('#7fac8e',[[-168,65],[-150,71],[-121,69],[-98,74],[-82,68],[-92,55],[-76,62],[-54,48],[-74,40],[-81,25],[-86,30],[-97,26],[-90,18],[-82,9],[-92,14],[-107,22],[-123,43],[-130,55],[-151,59]])
  land('#e3f3ee',[[-73,78],[-34,84],[-17,78],[-30,66],[-46,60],[-56,72]])
  land('#cfab67',[[-17,15],[-10,30],[9,37],[32,31],[44,12],[51,11],[41,-3],[34,-24],[19,-35],[12,-17],[9,4],[-5,5]])
  land('#65ae81',[[8,5],[20,8],[33,4],[38,-9],[28,-19],[14,-12]])
  land('#8ab396',[[-10,36],[-6,49],[9,55],[21,71],[36,65],[78,73],[114,73],[176,64],[164,52],[144,55],[126,39],[115,22],[105,9],[96,20],[86,21],[78,8],[68,24],[52,26],[44,14],[34,34],[20,40],[12,45]])
  land('#d1a16d',[[113,-22],[136,-12],[145,-11],[154,-28],[145,-39],[129,-32],[115,-35]])
  land('#d8f6fa',[[-180,-73],[-122,-72],[-64,-64],[-52,-79],[0,-72],[40,-67],[90,-65],[180,-73],[180,-90],[-180,-90]])
  p.fillStyle='#04193944'
  for(let y=0;y<h;y+=3)p.fillRect(0,y,w,.5)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return map
}
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const source='https://acervo-museu-do-amanha.s3.sa-east-1.amazonaws.com/9837ed411a5afad083b5e88d0a5c5f96.pdf#page=119'
const name='Museu do Amanhã',id='Q10333874',signs=[-1,1]
const white='#f4f3eb',stone='#ded9cd',metal='#64747a',wood='#ac714a'
export function apply(data,frame,key,i,j){
  if(i!==6226||j!==9262)return
  const [tx,tz]=frame.position(-22.8954643,-43.1799469)
  const [bx,bz]=frame.position(-22.8926149,-43.1788213)
  const yaw=Math.atan2(tx-bx,tz-bz),c=Math.cos(yaw),s=Math.sin(yaw)
  const ox=tx-75*s,oz=tz-75*c
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const length=Math.hypot(tx-bx,tz-bz)
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1)continue
    const rim=b.rim[0].map(p=>local(...p))
    if(![75,75-length].every(t=>rim.some(([x,z])=>Math.hypot(x,z-t)<3)))continue
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
    if(!matches.some(m=>m.b===b))matches.push({b,rim})
  }
  if(matches.length!==1)return
  const [{b,rim}]=matches
  const art=visit(rim,world,local,yaw,75-length+45)
  const previous=data.mask.paving,treeFits=data.treeFits
  data.mask.paving=(x,z)=>art.paved(x,z)||!!previous?.(x,z)
  data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&treeFits(x,z,r)
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:18,
    levels:3,shape:'flat',pitched:false,unknown:false,colour:white,tile:white})
}

function visit(rim,world,local,yaw,rear){
  const [ox,oz]=world(0,0),half=1.45,entryH=3,side=14,back=-39
  // One already modeled middle threshold, not a count of the visitor
  // queues in the 2024 guide. Keep its moving panels on the plan sill.
  const jamb=.075,clear=2*half-jamb,track=0,fixedZ=-.11,travel=half+.05
  const door={x:ox,z:oz,id:id+'-maua',floorId:'0',length:clear,normal:yaw,primary:true}
  const rise=4.8,n=30,run=.36,foot=-23,top=foot-n*run,axis=8,sw=3.6
  const pieces=[],blocks=[],panes=[],seats=[],lamps=[],rails=[]
  const put=(x,z,y,w,d,h,col,a=0)=>pieces.push({x,z,y,w,d,h,col,a})
  function sheet(code,y){
    return {building:id,id:code,floorLabel:code==='0'?'Térreo':'Patamar',revision:7,estimated:true,partial:true,y,
      source,rooms:[],features:[],doors:[],links:[],footprints:[],furniture:[],mapOrigin:'generated-collision'}
  }
  const g=sheet('0',0),f=sheet('1',rise),plans=[g,f]
  // https://museudoamanha.org.br/visite/livraria-e-cafe
  // Janela, April 2026. Adapt the existing cafe bay. Fit-out estimated.
  const hall=6.2,janela='Janela · Livraria e Café',windows=[]
  const readingX=9.1,readingZ=-13.95,tableZ=readingZ-2.15
  function readingBay(mid){
    // Open centre span. Fixed transparent sidelights share the contact line.
    for(const j of signs){
      const z=mid+j*3.7
      windows.push(z)
      wall(hall,z,.10,3.6,3.1,null)
      g.glazingLines.push([hall,z-1.8,hall,z+1.8])
      for(const t of signs)put(hall,z+t*1.77,1.55,.1,.06,3.1,metal)
      for(const h of [.05,1.12,3.05])put(hall,z,h,.1,3.48,.06,wood)
    }
    fixed(hall,mid,3.8,.18,11,1.4,white)
    put(hall-.105,mid,3.18,.03,10.94,.1,'#efbd53')
    seats.push([readingX,readingZ,Math.PI])
    g.features.push({id:id+'-leitura',name:'Leitura',kind:'service',x:readingX,z:readingZ-.95,to:[]})
    g.furniture.push([readingX,readingZ,2.78,.64],[readingX,tableZ,1.94,.84])
    fixed(readingX,readingZ,.26,2.78,.64,.52,null)
    for(const j of signs){
      put(readingX+j*1.04,readingZ,.22,.12,.55,.44,wood)
      put(readingX+j*.78,tableZ,.36,.09,.74,.72,wood)
    }
    put(readingX,readingZ,.48,2.78,.64,.08,wood)
    put(readingX,tableZ,.75,1.94,.84,.06,wood)
    fixed(readingX,tableZ,.44,1.94,.84,.88,null)
    const covers=['#127876','#cf6249','#e8b748','#305168']
    for(let i=0;i<5;i++)for(const j of signs){
      const u=readingX+(i-2)*.355,v=tableZ+j*.185
      put(u,v,.827,.232,.313,.094,white)
      put(u,v,.877,.24,.32,.006,covers[(i+j+5)%4])
      put(u,v+.075,.881,.16,.026,.002,white)
    }
  }
  // At grade the full landing underside is open from the centre aisle.
  // Stop the side returns at the last riser and the inside face of the
  // rear wall. The expanded bounding box is not a room membership test.
  const outerEdge=axis+sw/2,rearFace=back+.12
  const atrium={id:'atrio',name:'Átrio',kind:'hall',x:-outerEdge,z:rearFace,
    w:2*outerEdge,d:-rearFace,labelAt:[0,-11.5],
    visitRings:[[[-outerEdge,rearFace],[outerEdge,rearFace],[outerEdge,top],
      [hall,top],[hall,0],[-hall,0],[-hall,top],[-outerEdge,top]]]}
  const inAtrium=(x,z)=>z>=rearFace&&z<0&&Math.abs(x)<=(z<=top?outerEdge:hall)
  g.rooms.push(atrium)
  f.rooms.push({name:'Patamar',kind:'hall',x:-axis-sw/2,z:back,w:2*axis+sw,d:top-back})
  g.doorIds=[door.id]
  g.doors.push([0,track,clear,0])
  g.glazingLines=[]
  g.features.push({id:id+'-maua',name:'Praça Mauá',kind:'exit',publicEntry:true,outdoors:true,x:0,z:-.6,to:[]},
    {id:id+'-info',name:'Informações',kind:'service',x:0,z:-7.5,to:[]})
  function fixed(x,z,y,w,d,h,col,stair=false){
    blocks.push({x,z,y,w,d,h,stair})
    if(col)put(x,z,y,w,d,h,col)
  }
  function wall(x,z,w,d,h,col=white,y=0){
    fixed(x,z,y+h/2,w,d,h,col)
    if(y<2&&z>=back)g.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],
      [x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  function pane(x,z,y,w,h){
    panes.push({x,z,y,w,h})
    if(y-h/2<2)wall(x,z,w,.08,h,null,y-h/2)
  }
  function desk(x,z,w,d,h){
    g.furniture.push([x,z,w+.06,d+.06])
    fixed(x,z,(h+.035)/2,w+.06,d+.06,h+.035,null)
    put(x,z,h/2,w,d,h,white)
    put(x,z,h,w+.06,d+.06,.07,wood)
    put(x,z,.13,w+.01,d+.01,.06,metal)
  }
  desk(0,-9,4.4,1.35,1.05)
  wall(0,back,2*side,.24,14)
  put(0,back/2,-.152,2*side,-back,.28,stone)
  put(0,(back+top)/2,rise-.18,2*axis+sw,top-back,.36,white)
  fixed(0,(back+top)/2,rise-.18,2*axis+sw,top-back,.36,null,true)
  // One contact up to the top of the metal cap at the viewing edge.
  fixed(0,top,rise+.545,2*hall,.19,1.09,null)
  put(0,top,rise+.52,2*hall,.15,1.04,white)
  put(0,top,rise+1.06,2*hall,.19,.06,metal)
  f.footprints.push({kind:'partition',points:[[-hall,top-.095],[hall,top-.095],[hall,top],[-hall,top]]})
  const fan=10.5
  fixed(0,0,8.5,2*side,.12,11,null)
  for(const k of signs)put(k*(side+fan)/2,0,8.5,side-fan,.2,11,white)
  put(0,0,entryH,2*side,.2,.15,metal)
  for(const k of signs){
    // Include the jamb faces in both the entry contact and map.
    fixed(k*half,fixedZ,1.5,jamb,.11,entryH,null)
    const edge=half+jamb/2
    pane(k*(side+edge)/2,fixedZ,1.5,side-edge,entryH)
    g.glazingLines.push([k*edge,fixedZ,k*side,fixedZ])
    for(let t=0;t<=5;t++)put(k*(half+t*(side-half)/5),fixedZ,1.5,jamb,.11,entryH,metal)
    // Radial mullions converge above the glass, see drawElevation.
    wall(k*side,back/2,.24,-back,14)
    // Two open service bays per side, full-width openings facing the atrium.
    for(const [z0,z1,label] of [[-12,0,k<0?'Loja':'Guarda-volumes'],[foot,-12,k<0?'Bilheteria':janela]]){
      const mid=(z0+z1)/2,w=side-hall
      g.rooms.push({x:k<0?-side:hall,z:z0,w,d:z1-z0,kind:'room',name:label})
      // p.119: paired public flights behind the ground service areas.
      // The old 7.8 m partition sealed both first treads. End at the
      // outer stringer, leaving the full flight and return unobstructed.
      if(z0===foot){
        const outer=axis+sw/2
        wall(k*(outer+side)/2,z0,side-outer,.22,4.5)
        g.doors.push([k*axis,foot,sw-.25,0])
        f.doors.push([k*axis,top,sw-.25,0])
      }else wall(k*(hall+w/2),z0,w,.22,4.5)
      if(label===janela)readingBay(mid)
      else for(const j of signs)wall(k*hall,mid+j*((z1-z0)/4+.95),.18,(z1-z0)/2-1.9,4.5)
      g.doors.push([k*hall,mid,0,3.8])
      desk(k*11.7,mid,1.25,5,1.03)
      // Service joinery and floor contact share the same finished depth.
      const bank=k*13.55
      g.furniture.push([bank,mid,.62,5])
      fixed(bank,mid,1.2,.62,5,2.4,null)
      put(bank+k*.27,mid,1.2,.08,5,2.4,wood)
      for(let t=-2;t<=2;t++){
        const z=mid+t
        put(bank,z-.48,1.2,.62,.04,2.4,white)
        for(let j=0;j<4;j++){
          const y=.6*j
          put(bank,z,y+.025,.62,.98,.05,wood)
          if(label==='Guarda-volumes'){
            put(bank-k*.26,z,y+.32,.06,.928,.522,j%2?stone:white)
            put(bank-k*.30,z+.32,y+.33,.02,.08,.09,metal)
          }else if(label==='Loja'){
            for(let q=-1;q<=1;q++){
              put(bank-k*.08,z+.29*q,y+.23,.19,.235,.36,
                [metal,'#af5f42','#668781'][(j+q+4)%3])
              put(bank-k*.18,z+.29*q,y+.31,.012,.17,.03,white)
            }
          }else if(label===janela){
            for(let b=0;b<7;b++){
              const v=z+(b-3)*.13,h=.29+((b+t+j+2)%4)*.044
              put(bank-.12,v,y+.05+h/2,.34,.118,h,
                ['#167378','#e6b854','#9c503e',stone][(b+t+j+2)%4])
              put(bank-.294,v,y+.12,.008,.088,.021,white)
            }
          }else put(bank,z,y+.285,.56,.935,.47,j%2?wood:stone)
        }
      }
      put(bank,mid,2.37,.62,5,.06,white)
      lamps.push([k*9,4.26,mid])
    }
    put(k*(side+hall)/2,foot/2,4.62,side-hall,-foot,.24,white)
    wall(k*(side+axis+sw/2)/2,(foot+back)/2,side-axis-sw/2,foot-back,14)
    for(const z of [-14,-18]){
      seats.push([k*3.8,z,-k*Math.PI/2])
      g.furniture.push([k*3.8,z,.64,2.78])
      fixed(k*3.8,z,.26,.64,2.78,.52,null)
      // Inward-facing backless seats, standard bench anchor at finished floor.
      for(const end of signs)put(k*3.8,z+end*1.03,.215,.49,.16,.43,white)
      put(k*3.8,z,.455,.64,2.78,.05,metal)
      for(let j=-2;j<=2;j++)put(k*3.8+j*.13,z,.50,.12,2.78,.04,wood)
    }
    const x=k*axis,connectionId=id+'-escada-'+(k<0?'oeste':'leste')
    for(const level of plans){
      const up=level===g
      level.features.push({id:connectionId+'-'+level.id,connectionId,kind:'stairs',
        x,z:up?foot+.62:top-.62,name:up?'Subir':'Descer',to:[up?'1':'0']})
    }
    for(let i=0;i<n;i++){
      const h=(i+1)*rise/n,z=foot-(i+.5)*run
      g.footprints.push({kind:'step',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*sw/2,z+b*run/2])})
      fixed(x,z,h/2,sw,run,h,stone,true)
      put(x,z+run/2-.024,h+.004,sw,.048,.008,metal)
      for(const j of signs){
        const u=x+j*(sw/2-.08)
        // Continuous white cheeks, anchored to each tread up to the rail.
        put(u,z,h+.37,.09,run,.74,white)
        const hand=1.05-rise/(2*n)
        put(u,z,h+(.74+hand)/2,.052,.052,hand-.74,metal)
        fixed(u,z,h+.5,.09,run,1.04,null)
      }
    }
    for(const j of signs){
      const u=x+j*(sw/2-.08)
      rails.push([[u,1.05,foot],[u,rise+1.05,top],.075,metal])
      for(const [sheet,z] of [[g,foot],[f,top]]){
        const end=sheet===g?top:top+.36
        sheet.footprints.push({kind:'partition',points:[[u-.045,z],[u+.045,z],[u+.045,end],[u-.045,end]]})
      }
    }
    for(const z of [-4,-11,-18,-25,-32,-37]){
      // The last two ribs previously sprang below the upper walking plane.
      const spring=z<=foot?rise+2.85:4.6
      rails.push([[k*hall,spring,z],[k*3,13.9,z],.55,white])
      lamps.push([k*3,13.68,z])
    }
  }

  // The central viewing spot is a discovery, not a new room or door.
  const globeZ=-27.8,globeY=8.5,standZ=-21.9,overlookZ=top-1.4
  f.features.push({id:sphereId+'-patamar',name:'Esfera · vista do patamar',kind:'service',x:0,z:overlookZ,to:[]})
  g.features.push({id:sphereId,name:'Esfera · observação',kind:'service',x:0,z:standZ,to:[]})
  for(const k of signs)lamps.push([k*axis,rise+3.6,top-2.4])
  // Close the unsurveyed rear volume well behind the visitor circuit.
  for(const k of signs)wall(k*side,(rear+back)/2,.24,back-rear,14)
  wall(0,rear,2*side,.26,14)
  for(const k of signs)for(let z=-43;z>rear;z-=7){
    put(k*(side+.16),z,7,.36,.46,14,white)
    put(k*(side+.14),z,7,.04,6.4,9,metal)
  }
  put(0,rear/2,14.1,2*side,-rear,.2,white)
  for(const [x,y,z] of lamps)put(x,z,y,.45,.45,.12,LANTERN)
  const leaves=signs.map(k=>({k,x:k*half/2}))
  let ground,offset,base,slide=0,last=0
  function sync(l){
    l.row[0]=l.x
    if(l.group)l.group.position.x=l.x
    if(l.hit){
      const [x,z]=world(l.x,track)
      l.hit.x=x+offset.x;l.hit.z=z+offset.z
    }
  }
  // The suspension is on the atrium axis between the two public flights.
  // Interpret the 8.5 m catalogue height as centre height. Set the viewing
  // point back from the globe, clear of the benches, not on the floor above.
  let resident
  function mountAtrium(parent,offsetY){
    const [ax,az]=world(0,standZ),[gx,gz]=world(0,-10.3)
    const y=offsetY+base
    const state={parent,ball:null,installed:false}
    resident?.release()
    resident=state
    const x=ax+offset.x,z=az+offset.z
    // Two places to look at the same installation, one collection entry.
    const [ux,uz]=world(0,overlookZ)
    const lower={x,y,z},upper={x:ux+offset.x,y:y+rise,z:uz+offset.z}
    function viewingPoint(){
      const player=G.player,p=player?.pos
      if(!state.installed||!p||!parent.parent||!parent.visible||player.seat||player.ride||player.climb?.on)return
      if(Math.abs(p.y-y)<.65&&Math.hypot(p.x-x,p.z-z)<2.55)return lower
      if(player.grounded===false||Math.abs(p.y-upper.y)>=.3||Math.hypot(p.x-upper.x,p.z-upper.z)>=1.55)return
      const [a,b]=local(p.x-offset.x,p.z-offset.z)
      if(deck(a,b)&&b<=top-.5)return upper
    }
    const item={id:'art_'+sphereId,kind:'artwork',ref:sphereId,prompt:'Examine',
      label:sphereWork.name,x,y,z,radius:.32,auto:false,enabled:false,use(){
        const at=viewingPoint()
        if(!at||item.y!==at.y||G.mode!=='play'||G.uiHold||G.dialogue.active)return false
        const lines=[[sphereWork.name,sphereWork.fact]]
        if(at===upper)lines.unshift([sphereWork.name,'Olhe de volta para a entrada. O globo azul gira entre as duas escadas, diante da janela em leque. Imagine uma corrente levando água quente de um continente a outro.'])
        DIALOGUES[sphereId]={indoorView:true,lines}
        if(!G.sys.quests.startDialogue(sphereId))return false
        collectArt(sphereId,sphereWork,ready=>ready(null))
        return true
      }}
    // A fictional attendant on the staff side of the photographed desk.
    // Use the same NPC roster and lifecycle as other mounted indoor posts.
    const model={height:1.69,skin:'#bd7955',hair:{style:'bun',color:'#352a2f'},
      extras:[],outfit:{style:'jacket',top:'#305372'}}
    dressStudent(hostId,'Lia','meet',model,1,{base:'F',color:'#352a2f',eye:'#42352b'})
    const line=['Para ver a Esfera de cima, suba por qualquer uma das escadas e olhe para a entrada no centro do patamar. A loja fica à esquerda de quem entra pela praça, e a Janela fica à direita. A livraria nasceu no Jardim Botânico. Aqui você pode ler junto ao café.']
    const guide={id:hostId,name:'Lia',title:'Informações',x:gx+offset.x,z:gz+offset.z,
      yaw,model,floorBuilding:id,floorId:'0',floorY:base,services:[],line,
      talk:[{when:null,dialogue:hostId}],guideVisible:()=>state.installed&&Math.abs(G.player.pos.y-y)<1.35,
      routine:{pedestrian:true,ownDialogue:true,move(n){
        if(n.down)return
        n.y=n._it.y=y
        if(n.humanoid)n.humanoid.root.position.y=y
      },animate(h,dt){
        const pose=G.dialogue.active&&G.dialogue.npcId===hostId?'talk':'idle'
        if(h.anim!==pose)h.setAnim(pose)
        h.update(dt,0)
      }}}
    state.release=()=>{
      parent.removeEventListener('removed',state.release)
      if(resident===state)resident=null
      if(releaseActive!==state.release)return
      releaseActive=null
      state.installed=false
      if(NPCS[hostId]===guide)retireVisitor(hostId,guide)
      if(G.focus===item)G.focus=null
      item.enabled=false
      const i=G.interactables.indexOf(item)
      if(i!==-1)G.interactables.splice(i,1)
      delete DIALOGUES[sphereId]
    }
    parent.addEventListener('removed',state.release)
    state.update=()=>{
      if(!state.ball||!parent.parent||!parent.visible||!G.sys.real){
        item.enabled=false
        return
      }
      if(!state.installed){
        releaseActive?.()
        releaseActive=state.release
        state.installed=true
        if(!NPCS[hostId]){
          NPCS[hostId]=guide
          DIALOGUES[hostId]={lines:[[hostId,line[0]]]}
        }
        G.interactables.push(item)
      }
      const at=viewingPoint()
      item.enabled=!!at
      if(at){
        item.x=at.x
        item.y=at.y
        item.z=at.z
      }else if(G.focus===item)G.focus=null
      state.ball.rotation.y=2.45+.024*(G.time.playSec??0)
    }
  }
  function followLobby(){
    tick()
    resident?.update()
  }
  function tick(){
    const p=G.player?.pos,now=performance.now()
    if(!offset||!p||now-last<5)return
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    const feet=p.y-offset.y-base
    const open=Math.abs(x)<4&&Math.abs(z-track)<3.4&&Math.abs(feet)<2.9
    const step=Math.min(.12,(now-last)/1000)*3.8
    last=now
    const next=Math.max(0,Math.min(1,slide+(open?step:-step)))
    if(next===slide)return
    // Absolute X covers both mirrored leaves from their inner to outer
    // edges over the complete step, including the pocket on opening.
    if(feet> -1.65&&feet<entryH&&Math.abs(z-track)<.45&&
      Math.abs(x)>=Math.min(next,slide)*travel-.41&&
      Math.abs(x)<=Math.max(next,slide)*travel+half+.41)return
    slide=next
    for(const l of leaves){
      l.x=l.k*(half/2+travel*slide)
      sync(l)
    }
  }
  const apron=14
  // Shared finish at the glass and apron. Follow district.quad's a-c
  // diagonal on the plaza, including the final row meeting raw grade.
  const heights=new Map()
  function corner(x,z){
    if(z<=0)return base
    const key=z*32+x
    if(heights.has(key))return heights.get(key)
    const soil=ground(...world(x,z))
    const mix=Math.min(1,Math.max((z-1)/(apron-1),(Math.abs(x)-4)/10))
    const y=Math.max(soil,base+(soil-base)*mix)
    heights.set(key,y)
    return y
  }
  function level(x,z){
    if(z<=0)return base
    const i=Math.min(side-1,Math.floor(x)),j=Math.min(apron-1,Math.floor(z))
    const u=x-i,v=z-j,a=corner(i,j),c=corner(i+1,j+1)
    return v>=u?(1-v)*a+(v-u)*corner(i,j+1)+u*c:
      (1-u)*a+(u-v)*corner(i+1,j)+v*c
  }
  function tread(x,z){
    if(Math.abs(Math.abs(x)-axis)>sw/2||z>foot||z<=top)return
    return Math.min(n,1+Math.floor((foot-z)/run))*rise/n
  }
  const deck=(x,z)=>z<=top&&z>=back&&Math.abs(x)<=axis+sw/2
  // Circumscribed horizontal bands bound the suspended shell. No step or
  // map furniture under it. Entire ground route has >6 m clearance.
  for(let j=0;j<8;j++){
    const dy=(j-3.5)*.5,r=Math.sqrt(4-(Math.abs(dy)-.25)**2)
    fixed(0,globeZ,globeY+dy,r*2,r*2,.5,null)
  }
  const low=blocks.filter(p=>!p.stair&&p.y-p.h/2<1.85)
  const obstacles=blocks.filter(p=>p.z>=back-.01&&p.y-p.h/2<rise+1.65).map(p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.d])
  const opened=obstacles.concat(signs.map(k=>[k*(half/2+travel),0,track,half,entryH,.08]))
  for(const l of leaves)obstacles.push(l.row=[l.x,0,track,half,entryH,.08])
  const reviewObstacles=()=>leaves.every(l=>l.hit&&l.group)?opened:obstacles
  const corners=signs.flatMap(k=>[world(k*side,0),world(k*side,back)])
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  return {id,door,entryId:door.id,approach:11,pitch:-.045,floorMapBounds,
    wall(){},roof(){return true},splitContact:()=>true,tickEntry:followLobby,
    components:[{id:sphereId,glass:false,lightSource:true,light:{kind:'lamp',position:[0,globeY-1.95,globeZ],floorId:'0',color:'#77c6ff',control:'always',groupId:id}},{id:'maua-glass',glass:true,lightSource:false},...lamps.map((position,i)=>({
      id:'lamp-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:position[2]<top?'1':'0',
        color:'#fff1da',control:'always',groupId:id}}))],
    paved(px,pz,pad=0){
      const [x,z]=local(px,pz)
      return Math.abs(x)<=side+pad&&z>=back-pad&&z<=apron+pad
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      tick()
      return (z<back&&z>=rear&&Math.abs(x)<=side)||
        low.some(p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)||
        leaves.some(l=>Math.abs(x-l.x)<=half/2&&Math.abs(z-track)<=.04)
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>side||z<back||z>apron)return
      tick()
      // Solid risers have no lower passage. Two treads per frame used to
      // drop the walker to grade when the old .22 height gate failed.
      // Under the landing keep the ground route distinct.
      const h=tread(x,z)
      if(h!=null)return base+h
      const p=G.player?.pos
      if(deck(x,z)&&p&&offset&&p.y-offset.y-base>=rise-.38&&
        Math.hypot(px+offset.x-p.x,pz+offset.z-p.z)<1.2)return base+rise
      return level(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-base
      if(z>=0||z<back||Math.abs(x)>side||feet<-.32||feet>rise+2.6)return
      const h=tread(x,z)
      if(h!=null&&Math.abs(feet-h)>.6)return
      const plan=deck(x,z)&&feet>=rise-.2?f:g
      if(plan===g&&h==null&&feet>4.42)return
      const room=plan.rooms.find(r=>r===atrium?inAtrium(x,z):
        x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(!room&&h==null)return
      return {name,plans,id:plan.id,x,z,room:h!=null?'Escada':room.name,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(b,ctx){
      ground=ctx.ground;offset=ctx.offset
      let high=ground(ox,oz)
      for(let i=-7;i<=7;i++)for(let j=0;j<=20;j++){
        const h=ground(...world(i*2,back*j/20))
        if(Number.isFinite(h))high=Math.max(h,high)
      }
      for(let i=-4;i<=4;i++)high=Math.max(high,ground(...world(i,1)))
      heights.clear()
      base=high+.09
      if(!ctx.store)return
      mountAtrium(ctx.parent,offset.y)
      for(const p of blocks){
        const [u,v]=world(p.x,p.z),y=base+offset.y+p.y
        ctx.store.add(ctx.solid(u+offset.x,v+offset.z,p.w/2,p.d/2,yaw,
          y-p.h/2,y+p.h/2,p.stair?'smooth':'wall',p.stair?{stair:true,noGrip:true}:null))
      }
      for(const l of leaves){
        const [u,v]=world(l.k*half/2,track),y=base+offset.y
        l.hit=ctx.store.add(ctx.solid(u+offset.x,v+offset.z,half/2,.04,yaw,y,y+entryH,
          'smooth',{sweepRadius:2.5,noGrip:true}))
        sync(l)
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==0)return true
      const y0=base??b.base
      b.doors.push({...door,y:y0})
      for(const p of pieces){
        const [u,v]=world(p.x,p.z)
        box(u,y0+p.y,v,p.w,p.h,p.d,yaw+p.a,p.col)
      }
      const pt=(x,y,z)=>{
        const [u,v]=world(x,z)
        return [u,y0+y,v]
      }
      const tile=(x,z)=>pt(x,ground?corner(x,z)-y0:0,z)
      for(let i=-side;i<side;i++)for(let j=back;j<apron;j++){
        const col=j<0?((i+j)%2?'#eeeae1':'#ebe6dd'):((i+j)%2?'#bbb7ae':'#b5b2ab')
        quad(tile(i,j),tile(i,j+1),tile(i+1,j+1),tile(i+1,j),col)
      }
      // Taper measured along the two OSM edges. Ridge is lifted above the hall.
      const levels=[...new Set(rim.map(p=>p[1]))].sort((a,b)=>a-b)
      const span=z=>{
        const xx=[]
        rim.forEach(([x,t],i)=>{
          const [u,v]=rim[(i+1)%rim.length]
          if(z===t)xx.push(x)
          if((t-z)*(v-z)<0)xx.push(x+(u-x)*(z-t)/(v-t))
        })
        return [Math.min(...xx),Math.max(...xx)]
      }
      const ridge=z=>18-3.6*Math.max(0,z/75,(rear-z)/45)
      for(let j=1;j<levels.length;j++){
        const a=levels[j-1],b=levels[j],left=span(a),right=span(b)
        for(let k=0;k<2;k++){
          const p=pt(0,ridge(a),a),q=pt(0,ridge(b),b),u=pt(left[k],14.25,a),v=pt(right[k],14.25,b)
          quad(p,q,v,u,white);quad(u,v,q,p,'#d3dce0')
        }
      }
      const root=new T.Group()
      root.rotation.y=yaw;root.position.set(ox,y0,oz);parent.add(root)
      const glass=new T.MeshStandardMaterial({color:0x9aced9,roughness:.18,
        opacity:.22,transparent:true,side:T.DoubleSide,depthWrite:false})
      const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
      const trim=new T.MeshStandardMaterial({color:metal,roughness:.34})
      const frame=new T.MeshStandardMaterial({color:white,roughness:.58})
      const panel=(group,x,y,z,w,h)=>{
        const mesh=new T.Mesh(plane,glass)
        mesh.scale.set(w,h,1);mesh.position.set(x,y,z);mesh.onBeforeRender=tick
        group.add(mesh)
      }
      for(const p of panes)panel(root,p.x,p.y,p.z,p.w,p.h)
      for(const z of windows){
        const pane=new T.Mesh(plane,glass)
        pane.rotation.y=-Math.PI/2
        pane.position.set(hall,1.55,z)
        pane.scale.set(3.48,2.94,1)
        root.add(pane)
      }
      // Original lettering on the solid fascia, facing the central aisle.
      const sign=document.createElement('canvas')
      sign.width=1024;sign.height=128
      const ink=sign.getContext('2d')
      ink.fillStyle='#f3c451';ink.fillRect(0,0,1024,128)
      ink.fillStyle='#174747';ink.font='bold 68px sans-serif'
      ink.textAlign='center';ink.textBaseline='middle'
      ink.fillText(janela,512,64,970)
      const lettering=new T.CanvasTexture(sign)
      lettering.colorSpace=T.SRGBColorSpace
      const fascia=new T.Mesh(plane,new T.MeshStandardMaterial({map:lettering}))
      fascia.rotation.y=-Math.PI/2
      fascia.position.set(hall-.095,3.76,-17.5)
      fascia.scale.set(5.6,.7,1)
      root.add(fascia)
      for(const l of leaves){
        const group=l.group=new T.Group()
        group.position.set(l.x,0,track);root.add(group)
        panel(group,0,1.5,0,half-.07,2.9)
        for(const k of signs){
          for(const [x,y,w,h] of [[k*(half-.035)/2,1.5,.035,3],[0,1.5+k*1.475,half,.05]]){
            const bar=new T.Mesh(cube,trim)
            bar.scale.set(w,h,.072);bar.position.set(x,y,0);group.add(bar)
          }
        }
      }
      // Single 4 m LED surface and three taut support cables to the ceiling.
      const globe=new T.Mesh(new T.SphereGeometry(2,64,40),
        new T.MeshBasicMaterial({map:earthScreen(T),toneMapped:false}))
      globe.name=sphereId
      globe.position.set(0,globeY,globeZ)
      root.add(globe)
      if(resident?.parent===parent)resident.ball=globe
      const ribs=rails.slice(),fanOutline=new T.Shape()
      fanOutline.moveTo(-fan,14)
      let lastArc
      for(let i=0;i<=32;i++){
        const a=i*Math.PI/32,u=-fan*Math.cos(a),h=14-fan*Math.sin(a)
        if(i)fanOutline.lineTo(u,h)
        if(lastArc){
          const [x,y]=lastArc
          for(const z of [-.10,.10]){
            const points=[pt(x,3,z),pt(u,3,z),pt(u,h,z),pt(x,y,z)]
            if(z<0)points.reverse()
            quad(...points,white)
          }
        }
        if(i%2===0)ribs.push([[0,14,-.08],[u,h,-.08],.14,white])
        lastArc=[u,h]
      }
      fanOutline.closePath()
      root.add(new T.Mesh(new T.ShapeGeometry(fanOutline),glass))
      for(let i=0;i<3;i++){
        const a=i*Math.PI*2/3,c=Math.cos(a),s=Math.sin(a)
        ribs.push([[.6*c,globeY+1.89,globeZ+.6*s],[1.1*c,14,globeZ+1.1*s],.024,metal])
      }
      const spill=new T.PointLight(0x77c6ff,23,8,2)
      spill.position.set(0,globeY-1.95,globeZ)
      root.add(spill)
      for(let z=Math.ceil(levels[0])+3;z<levels.at(-1);z+=5){
        for(const x of span(z))ribs.push([[0,ridge(z)-.23,z],[x,14.04,z],.48,white])
      }
      const up=new T.Vector3(0,1,0)
      for(const col of [white,metal]){
        const parts=ribs.filter(p=>p[3]===col)
        const mesh=new T.InstancedMesh(cube,col===white?frame:trim,parts.length)
        parts.forEach(([a,b,w],i)=>{
          const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A)
          const size=new T.Vector3(w,dir.length(),w)
          const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
          mesh.setMatrixAt(i,new T.Matrix4().compose(A.lerp(B,.5),q,size))
        })
        root.add(mesh)
      }
      if(offset)for(const [x,z,a] of seats){
        const [u,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+a).setPosition(u,y0,v),offset)
      }
      for(const [x,y,z] of lamps){
        if(y>10&&!(x===3&&z===-11||x===-3&&z===-32))continue
        const light=new T.PointLight(0xfff1da,y>6?95:20,y>6?18:8,2)
        light.position.set(x,y-.085,z);root.add(light)
      }
      return true
    }
  }
}

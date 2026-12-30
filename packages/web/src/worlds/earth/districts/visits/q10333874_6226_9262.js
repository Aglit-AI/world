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
import {G} from '../../../../core.js'
import {DIALOGUES,NPCS} from '../../../dwamptopia/content/data.js'
import {collectArt} from '../../../../journal/artCollection.js'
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
import {LANTERN} from '../../../../characters/look/palette.js'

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
  // Owner visitor narrative pp11–12. Two outside arrivals flank the
  // centre pair. Single outboard slide per side is an approximation.
  const jamb=.075,clear=2*half-jamb,track=0,fixedZ=-.11,travel=half+.05
  const door={x:ox,z:oz,id:id+'-maua',floorId:'0',length:clear,normal:yaw,primary:true}
  const rise=4.8,n=30,run=.36,foot=-23,top=foot-n*run,axis=8,sw=3.6
  const pieces=[],blocks=[],panes=[],seats=[],lamps=[],rails=[]
  const put=(x,z,y,w,d,h,col,a=0)=>pieces.push({x,z,y,w,d,h,col,a})
  function sheet(code,y){
    return {building:id,id:code,floorLabel:code==='0'?'Térreo':'Patamar',revision:12,estimated:true,partial:true,y,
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
  const outerA=4,outerB=5.92,outerX=(outerA+outerB)/2
  const width=outerB-outerA,stroke=width+.10
  const sideEntries=signs.map(k=>{
    const [x,z]=world(k*outerX,track)
    const portal={x,z,id:id+(k<0?'-eventos':'-ingressos'),floorId:'0',normal:yaw,length:width-jamb,primary:false}
    return {k,portal,t:0,x:k*outerX}
  })
  g.doorIds=[door.id,...sideEntries.map(a=>a.portal.id)]
  g.doors.push([0,track,clear,0])
  g.glazingLines=[]
  g.features.push({id:id+'-maua',name:'Praça Mauá',kind:'exit',publicEntry:true,outdoors:true,x:0,z:-.6,to:[]},
    {id:id+'-info',name:'Informações',kind:'service',x:0,z:-7.5,to:[]})
  for(const {k,portal} of sideEntries){
    g.doors.push([k*outerX,track,width-jamb,0])
    g.features.push({id:portal.id,name:k<0?'Eventos':'Ingressos',kind:'exit',
      publicEntry:true,outdoors:true,x:k*outerX,z:-.6,to:[]})
  }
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

  put(0,rear/2,-.152,2*side,-rear,.28,stone)
  put(0,(back+top)/2,rise-.18,2*axis+sw,top-back,.36,white)
  fixed(0,(back+top)/2,rise-.18,2*axis+sw,top-back,.36,null,true)
  // One contact up to the top of the metal cap at the viewing edge.
  fixed(0,top,rise+.545,2*hall,.19,1.09,null)
  put(0,top,rise+.52,2*hall,.15,1.04,white)
  put(0,top,rise+1.06,2*hall,.19,.06,metal)
  f.footprints.push({kind:'partition',points:[[-hall,top-.095],[hall,top-.095],[hall,top],[-hall,top]]})
  const fan=10.5
  // Recessed central threshold. The cast return deepens towards the
  // shoulders. Use the fan tessellation for the front, lip and soffit.
  const mouth=[]
  for(let n=0;n<=32;n++){
    const a=n*Math.PI/32,x=-fan*Math.cos(a)
    mouth.push([x,14-fan*Math.sin(a),.52+2.08*(x/fan)**2])
  }
  for(let i=1;i<=5;i++){
    const x=fan+(side-fan)*i/5,z=2.6-2.24*i/5
    mouth.unshift([-x,14,z])
    mouth.push([x,14,z])
  }
  for(let n=1;n<mouth.length;n++){
    const [x,y,z]=mouth[n-1],[u,h,v]=mouth[n]
    // Inscribed overhead contacts. The continuous base wall at z=0
    // still closes the high glazing. Nothing below the 3 m header.
    const d=Math.min(z,v)-.10,H=Math.min(y,h)-entryH
    if(d>.001)fixed((x+u)/2,.10+d/2,entryH+H/2,u-x,d,H,null)
  }
  fixed(0,0,8.5,2*side,.12,11,null)
  for(const k of signs)put(k*(side+fan)/2,0,8.5,side-fan,.2,11,white)
  put(0,0,entryH,2*side,.2,.15,metal)
  for(const k of signs){
    // Include the jamb faces in both the entry contact and map.
    fixed(k*half,fixedZ,1.5,jamb,.11,entryH,null)
    // Praça Mauá. Narrow glazed band below the broader fan. Preserve the
    // validated middle passage and both pockets, close the concrete cheeks.
    const edge=half+jamb/2,end=8.4
    for(const [a,b] of [[edge,outerA-jamb/2],[outerB+jamb/2,end]]){
      pane(k*(a+b)/2,fixedZ,1.5,b-a,entryH)
      g.glazingLines.push([k*a,fixedZ,k*b,fixedZ])
    }
    for(const u of [half,2.72,end])put(k*u,fixedZ,1.5,jamb,.11,entryH,metal)
    for(const u of [outerA,outerB])fixed(k*u,fixedZ,1.5,jamb,.11,entryH,metal)
    wall(k*(side+end)/2,-.025,side-end,.25,entryH,white)
    put(k*hall,fixedZ,1.5,.09,.11,entryH,metal)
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
      } // The facade, not a second service wall, closes the front bays.
      if(label===janela)readingBay(mid)
      else for(const j of signs){
        // Stop the front return at the back of the fixed pane. It used
        // to run through both the glazing and the new outboard pocket.
        const setback=(z1===0&&j===1) ? .15 : 0
        wall(k*hall,mid+j*((z1-z0)/4+.95)-setback/2,.18,(z1-z0)/2-1.9-setback,4.5)
      }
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
  // UNIPAR fig. section p45, sea datum 2.70. Keep the existing viewing
  // platform and make up the remaining 1.12 m in seven short rises.
  const show=5.92,lip=back-7*run,cz=-59,rx=7.13,rz=10.245
  const mezz=sheet('M',2.92),expo=sheet('2',show),tech=sheet('T',9.86)
  mezz.floorLabel='Mezanino';expo.floorLabel='Exposição principal';tech.floorLabel='Galerias técnicas'
  plans.push(mezz,expo,tech)
  const zone=(L,name,x,z,w,d,kind='room')=>L.rooms.push({name,x,z,w,d,kind})
  function rect(L,x,z,w,d,kind='partition'){
    L.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  function screen(L,x,z,w,d,h,col=white){
    fixed(x,z,L.y+h/2,w,d,h,col);rect(L,x,z,w,d)
  }
  function casework(L,x,z,w,d,h,col){
    fixed(x,z,L.y+h/2,w,d,h,null)
    put(x,z,L.y+h/2-.03,w,d,h-.06,col)
    put(x,z,L.y+h-.03,w,.98*d,.06,metal)
    L.furniture.push([x,z,w,d])
  }
  function slabAt(L,x0,x1,z0,z1){
    if(x1<=x0||z1<=z0)return
    fixed((x0+x1)/2,(z0+z1)/2,L.y-.13,x1-x0,z1-z0,.26,stone,true)
  }
  function cross(L,z,gap,h,extent=side){
    for(const k of signs)screen(L,k*(extent+gap)/2,z,extent-gap,.18,h)
    L.doors.push([0,z,2*gap,0])
  }
  cross(g,back,2.4,4.36)
  cross(f,back,2.1,8.9)

  for(const k of signs){
    screen(f,k*2.17,(lip+back)/2,.14,back-lip,1.92,metal)

    screen(expo,k*5.92,lip,7.64,.14,1.15)
    screen(expo,k*11.85,lip,4.3,.14,1.15)
  }
  for(let i=0;i<7;i++){
    const z=back-(i+.5)*run,y=rise+(i+1)*.16
    fixed(0,z,y-.15,4.2,run,.30,stone,true)
    put(0,z+run/2-.025,y+.004,4.2,.05,.008,metal)
    rect(f,0,z,4.2,run,'step')
  }
  for(const L of [f,expo]){
    const up=L===f
    L.features.push({id:'cosmos-flight-'+L.id,connectionId:id+'-cosmos',kind:'stairs',x:0,
      z:up?back+.7:lip-.7,name:up?'Cosmos':'Átrio',to:[up?'2':'1']})
  }
  expo.doors.push([0,lip,4.2,0])
  // Two service wings around the public spine. Keep crossing points flush.
  zone(g,'Foyer',-14,-52,28,13)
  g.rooms.at(-1).visitRings=[[[-14,-39],[14,-39],[14,-42],[6,-42],[6,-50],[14,-50],[14,-52],[-14,-52],[-14,-50],[-6,-50],[-6,-42],[-14,-42]]]
  g.rooms.at(-1).labelAt=[0,-47]
  for(const k of signs){
    zone(g,k<0?'Produção':'Sanitários',k<0?-14:6,-50,8,8)
    for(const z of [-50,-42])screen(g,k*10,z,8,.16,5.66)
    for(const z of [-48.55,-43.45])screen(g,k*6,z,.16,2.9,5.66)
    g.doors.push([k*6,-46,0,2.2])
    casework(g,k*12,-46,1,4,1,wood)
    if(k>0){
      g.features.push({id:id+'-wc',kind:'restroom',name:'Sanitários',x:8,z:-46,to:[]})
      for(const j of [-1,1]){
        casework(g,9,-46+j*2.9,.62,.85,.49,white)
        screen(g,10,-46+j*2.9,.1,2.1,2.1,stone)
      }
    }
  }
  // Visitor narrative pp.35–37, 67–68. East return beside the garden.
  // All positions on the existing piazza axis, relative to the lobby datum.
  const startRamp=-112,endRamp=-184,inside=10.5,rampX=(inside+side)/2
  const rampH=z=>show*(startRamp-z)/(startRamp-endRamp)
  const onRamp=(x,z)=>x>=inside&&x<=side&&z<=startRamp&&z>=endRamp
  const rampLights=[]
  const eastDoors=[[-151.5,'Saída leste'],[-179.5,'Casa do Saulo']].map(([z,name],i)=>{
    const [u,v]=world(side,z),key=id+'-east-'+i
    g.doorIds[g.doors.length]=key
    g.doors.push([side,z,0,3.2])
    g.features.push({id:key,name,kind:'exit',x:side-.55,z,publicEntry:true,outdoors:true,to:[]})
    return {x:u,z:v,id:key,floorId:'0',length:3.2,normal:yaw+Math.PI/2,primary:false}
  })
  for(const L of [g,expo]){
    const up=L===g
    L.features.push({id:id+'-ramp-'+L.id,connectionId:id+'-ramp',kind:'stairs',
      x:rampX,z:up?startRamp+.8:endRamp-.8,name:'Rampa leste',to:[up?'2':'0']})
    L.doors.push([rampX,up?startRamp:endRamp,side-inside-.36,0])
  }
  // Floor plates stop at the slot. Both runs remain connected at their ends.
  rect(expo,inside,(startRamp+endRamp)/2,.14,startRamp-endRamp)
  rect(g,inside,-127,.14,30)
  fixed(inside,-127,show/2,.14,30,show,white)
  // Close the low wedge below the slope, preserving the lateral crossing
  // at -143. The top of this return meets only the ramp underside.
  const wedge=rampH(-142)-.21
  screen(g,rampX,-142,3.5,.12,wedge)
  g.doors.push([inside,-143,0,1.78])
  g.features.push({id:id+'-return',kind:'service',name:'Devolução do cartão',x:11.48,z:-149,to:[]})
  casework(g,10.96,-149,.62,.62,1.13,metal)
  put(10.96,-148.68,.95,.36,.02,.06,'#233846')
  screen(expo,inside,-148,.14,72,1.13)
  screen(expo,rampX,startRamp,side-inside,.14,1.13)
  put(inside,-148,show+1.14,.16,72,.04,metal)
  for(let j=0;j<72;j++){
    const z=startRamp-j-.5,h=rampH(z)
    // Segment rails kept below the exhibition floor guard.
    fixed(inside+.13,z,h+.52,.10,1,1.04,null)
    if(j%2===0){
      const mid=z-.5
      for(const u of [inside+.32,side-.265])
        fixed(u,mid,rampH(mid)+.865,.058,2,.33,null)
    }
    if(j%4===0)rect(expo,rampX,z,side-inside,.045,'step')
  }
  // Continuous coping and paired rails follow the same grade as the deck.
  rails.push([[inside+.13,.99,startRamp],[inside+.13,show+.99,endRamp],.10,white])
  for(const k of signs){
    const edge=k<0?inside+.175:side-.12,x=edge-k*.145
    rails.push([[x,.91,startRamp],[x,show+.91,endRamp],.056,metal])
    for(let j=0;j<=36;j++){
      const z=startRamp-2*j,y=rampH(z)+.91
      rails.push([[edge,y-.095,z],[x,y-.095,z],.037,metal],[[x,y-.095,z],[x,y,z],.037,metal])
    }
  }
  const stages=[['Auditório',-77],['Exposição temporária',-108],['Oficinas',-128],
    ['Laboratório',-146],['Restaurante',rear]]
  let edge=-52
  for(const [label,end] of stages){
    if(edge===-128){
      screen(g,-8,edge,12,.18,5.66)
      screen(g,6.25,edge,8.5,.18,5.66)
      g.doors.push([0,edge,4,0])
    }else if(edge===-146){
      // End the museum in the exit passage and enter the dining room outside.
      screen(g,-1.75,edge,24.5,.18,5.66)
      screen(g,inside,-153,.14,18,5.66)
      screen(g,rampX,-162,3.5,.14,3.1)
    }else cross(g,edge,2,5.66)
    zone(g,label==='Restaurante'?'Casa do Saulo':label,-14,end,28,edge-end)
    if(label==='Laboratório'){
      g.rooms.at(-1).visitRings=[[[-14,-128],[inside,-128],[inside,-142],[side,-142],[side,-146],[-14,-146]]]
    }
    if(label==='Restaurante'){
      g.rooms.at(-1).visitRings=[[[-14,rear],[side,rear],[side,-162],[inside,-162],[inside,-146],[-14,-146]]]
      g.rooms.at(-1).labelAt=[0,-166]
      zone(g,'Corredor leste',inside,-162,3.5,16,'hall')
    }
    for(const k of signs){
      if(label==='Auditório'||label==='Restaurante'){
        if(label==='Auditório'){
          casework(g,k*5,-74.6,5.8,2,.4,wood)
          put(k*5,-76.79,3,5.8,.07,3.6,'#233846')
        }
        for(let j=0;j<4;j++){
          const x=k*5,z=edge-4-j*3.45
          seats.push([x,z,Math.PI])
          if(label==='Restaurante')casework(g,x,z-1.8,2.48,.76,.78,wood)
          casework(g,x,z,2.78,.64,.52,wood)
        }
      }
      casework(g,k*(label==='Restaurante'?9:7),(edge+end)/2,1.35,7,1.06,wood)
      lamps.push([k*4,edge===-77?2.56:5.34,(edge+end)/2])
    }
    edge=end
  }
  // Separate shaft cuts through all occupied plates, front of car faces +z.
  const lifts=signs.map(k=>({x:k*11.55,z:-88,stops:[g,mezz,expo,tech]}))
  for(const L of [mezz,expo,tech]){
    const start=L===expo?lip:-80,end=L===expo?rear:-99
    slabAt(L,-side,side,-86.7,start)
    if(L===expo){
      slabAt(L,-side,side,startRamp,-89.3)
      slabAt(L,-side,inside,endRamp,startRamp)
      slabAt(L,-side,side,end,endRamp)
    }else slabAt(L,-side,side,end,-89.3)
    for(const [a,b] of [[-14,-12.85],[-10.25,10.25],[12.85,14]])slabAt(L,a,b,-89.3,-86.7)
    if(L!==expo){
      // Transverse service galleries in the interval before Terra.
      zone(L,L===mezz?'Administração':'Manutenção',-14,-93,28,13)
      zone(L,L===mezz?'Sala de reunião':'Equipamentos',-14,end,28,6)
      cross(L,-93,1.24,L===mezz?2.74:4.14)
      for(const k of signs)casework(L,k*5,-96,4,1.35,L===mezz?.85:2.14,L===mezz?wood:metal)
      for(const z of [start,end])screen(L,0,z,28,.15,1.24,metal)
      for(const k of signs)casework(L,k*6,-84,3,.9,1.1,wood)
    }
  }
  // MDA archive 1279. Two opposing openings in the 14.26 x 20.49 m ovoid.
  const dark='#171927',ice='#71c4df',exhibits=[],cubeList=[]
  function marker(label,x,z,text){
    const code='mda-ex-'+exhibits.length
    expo.features.push({id:code,kind:'service',name:label,x,z,to:[]})
    exhibits.push({code,label,x,z,text})
  }
  for(let i=0;i<48;i++){
    if((i+2)%24<4)continue
    const a=i*Math.PI/24,b=a+Math.PI/24
    const x=rx*Math.sin(a),z=cz+rz*Math.cos(a),u=rx*Math.sin(b),v=cz+rz*Math.cos(b)
    const angle=Math.atan2(z-v,u-x),w=Math.hypot(x-u,z-v)
    put((x+u)/2,(z+v)/2,show+1.5,w,.16,3,dark,angle)
    blocks.push({x:(x+u)/2,z:(z+v)/2,w,d:.16,y:show+1.5,h:3,a:angle})
    expo.footprints.push({kind:'partition',points:[[x,z],[u,v],[u*.98,cz+(v-cz)*.98],[x*.98,cz+(z-cz)*.98]]})
  }
  for(const k of signs){
    expo.doors.push([0,cz+k*rz*Math.cos(Math.PI/12),2*rx*Math.sin(Math.PI/12),0])
    for(const j of [-1,1]){
      const x=k*4.4,z=cz+j*2
      seats.push([x,z,-k*Math.PI/2,show])
      casework(expo,x,z,.64,2.78,.52,dark)
    }
  }
  zone(expo,'Cosmos',-rx,cz-rz,2*rx,2*rz)
  expo.rooms.at(-1).visitRings=[Array.from({length:48},(_,i)=>[rx*Math.sin(i*Math.PI/24),cz+rz*Math.cos(i*Math.PI/24)])]
  marker('Portal Cósmico',0,cz,'O ferro do nosso sangue e o cálcio dos ossos nasceram em estrelas. Olhe para a cúpula e procure os pontos de luz.')
  for(const k of signs)for(let j=0;j<3;j++){
    const x=k*(3+j*2.7)
    casework(expo,x,-75,.72,.72,1.45,dark)
    put(x,-74.63,show+1.1,.58,.018,.55,ice)
  }
  zone(expo,'Horizontes Cósmicos',-10,-79,20,9)
  for(const [i,title] of ['Matéria','Vida','Pensamento'].entries()){
    const z=-105-i*11
    cubeList.push(z)
    zone(expo,title,-3.5,z-3.5,7,7)
    for(const k of signs){
      screen(expo,k*3.44,z,.12,7,7,dark)
      for(const j of signs)screen(expo,j*2.45,z+k*3.44,1.86,.12,7,dark)
      expo.doors.push([0,z+k*3.44,3.04,0])
    }
    fixed(0,z,show+6.94,6.76,6.76,.12,dark)
    marker(title,0,z,['A água muda de estado e transporta calor pelos oceanos.','Folhas, algas e bactérias transformam luz em energia química.','A linguagem permite que uma ideia viaje entre gerações.'][i])
  }
  // Six inward-facing displays with traversable gaps between the pairs.
  zone(expo,'Antropoceno',-9,-151,18,17)
  for(const k of signs)for(let j=-1;j<=1;j++){
    const z=-142+j*5
    screen(expo,k*5,z,1.2,3,7.8,dark)
    put(k*4.38,z,show+4,.035,2.8,7,'#b55732')
  }
  marker('Antropoceno',0,-142,'O uso do solo, a produção de energia e os transportes alteram a composição da atmosfera.')
  zone(expo,'Amanhãs',-10,-174,20,20)
  for(const k of signs)for(let j=0;j<3;j++)casework(expo,k*4,-158-5*j,2,1.4,.94,ice)
  zone(expo,'Nós',-10,-188,20,13)
  marker('Nós',0,-180,'Que escolha você pode fazer hoje para mudar o futuro da sua cidade?')
  for(const k of signs)casework(expo,k*4,-180,1.1,1.1,1.24,wood)
  zone(expo,'Belvedere',-side,rear,2*side,-188-rear)
  // Visitor narrative, pp.37,41. One continuous west gallery. The path
  // steps around the west lift rather than running through the car.
  const timeName='Galeria do Tempo'
  const timeRing=[[-14,-49],[-9,-49],[-9,-80],[-7.6,-80],[-7.6,-95],
    [-9,-95],[-9,-186],[-14,-186],[-14,-89.3],[-10.25,-89.3],
    [-10.25,-86.7],[-14,-86.7]]
  const inTime=(x,z)=>z<=-49&&z>=-186&&x>=-14&&x<=(z<=-80&&z>=-95?-7.6:-9)&&
    !(z>=-89.3&&z<=-86.7&&x<=-10.25)
  zone(expo,timeName,-14,-186,6.4,137,'hall')
  expo.rooms.at(-1).visitRings=[timeRing]
  expo.rooms.at(-1).labelAt=[-11.35,-100]
  // Trim neighboring display footprints at the shared circulation line.
  for(const r of expo.rooms)if(r.x===-10&&r.w===20){
    r.x=-9;r.w=19
  }
  // Museum visitor guide pp37–41: west Lounge before the time gallery.
  // Keep the stair approach and the route west from Cosmos open.
  const loungeEdge=-3.45
  zone(expo,'Lounge',-side,-49,side+loungeEdge,lip+49,'hall')
  expo.rooms.at(-1).labelAt=[-5.15,-45.4]
  zone(expo,'Galeria',-side,rear,28,lip-rear,'hall')
  expo.rooms.at(-1).visitRings=[[[loungeEdge,lip],[side,lip],[side,rear],[-side,rear],
    [-side,-186],[-9,-186],[-9,-95],[-7.6,-95],[-7.6,-80],[-9,-80],[-9,-49],[loungeEdge,-49]]]
  expo.rooms.at(-1).labelAt=[0,-46]
  // Align three daylight runs to the retained 7 m facade bays.
  const timeRuns=[-60.5,-116.5,-158.5],timeWindows=[]
  for(const k of signs)for(let z=-48;z>rear;z-=12){
    const y=z<=-80&&z>=-99?9.45:13.5
    lamps.push([k*9,y,z])
  }
  for(const L of [mezz,tech])for(const k of signs)lamps.push([k*5,L.y+2.5,-90])
  for(const k of signs){
    if(k<0){
      let end=-50
      const low=show+.72,high=show+5.7
      // Extend the 7 m west glazing module to the next pier. The shared
      // jamb at -50 is already drawn by the first Galeria do Tempo run.
      wall(-side,-41,.24,4,14)
      wall(-side,-46.5,.24,7,low)
      fixed(-side,-46.5,(high+14)/2,.24,7,14-high,white)
      fixed(-side,-46.5,(low+high)/2,.12,7,high-low,null)
      timeWindows.push({z:-46.5,y:(low+high)/2,h:high-low})
      put(-side,-46.5,(low+high)/2,.14,.058,high-low,metal)
      put(-side,-43,(low+high)/2,.2,.14,high-low,white)
      for(const h of [low,high])put(-side,-46.5,h,.31,7,.085,metal)
      for(const z of timeRuns){
        const a=z+10.5,b=z-10.5
        if(end>a)wall(-side,(end+a)/2,.24,end-a,14)
        wall(-side,z,.24,21,low)
        fixed(-side,z,(high+14)/2,.24,21,14-high,white)
        // One plane per bay, single continuous glass contact and reveal.
        fixed(-side,z,(low+high)/2,.12,21,high-low,null)
        for(const j of [-1,0,1]){
          timeWindows.push({z:z+j*7,y:(low+high)/2,h:high-low})
          put(-side,z+j*7,(low+high)/2,.14,.058,high-low,metal)
        }
        for(const j of [-1.5,-.5,.5,1.5])put(-side,z+j*7,(low+high)/2,.2,.14,high-low,white)
        for(const h of [low,high])put(-side,z,h,.31,21,.085,metal)
        end=b
      }
      wall(-side,(end+rear)/2,.24,end-rear,14)
    }
    else{
      // Shift the wall off both clear spans; under-ramp headroom at
      // the closer jamb is over 2.9 m. Open passages, no swinging leaves.
      // East descent, urbe p11. One closed glass plane per stepped
      // light. Break the spandrels at the actual ground passages.
      for(const [a,b] of [[rear,endRamp],[startRamp,back]]){
        screen(g,side,(a+b)/2,.24,b-a,5.66)
        fixed(side,(a+b)/2,9.96,.24,b-a,8.08,white)
      }
      const openings=[-151.5,-179.5]
      for(let j=0;j<18;j++){
        const a=endRamp+j*4,b=a+4,z=a+2,lo=rampH(a)+.52,hi=lo+3.66
        const cuts=[a,...openings.flatMap(t=>[t-1.6,t+1.6]).filter(t=>t>a&&t<b),b].sort((u,v)=>u-v)
        for(let i=1;i<cuts.length;i++){
          const u=cuts[i-1],v=cuts[i],mid=(u+v)/2
          const sill=openings.some(t=>Math.abs(t-mid)<1.6)?2.8:0
          fixed(side,mid,(lo+sill)/2,.24,v-u,lo-sill,white)
          if(!sill)rect(g,side,mid,.24,v-u)
        }
        fixed(side,z,(hi+14)/2,.24,4,14-hi,white)
        fixed(side,z,(hi+lo)/2,.12,4,hi-lo,null)
        rampLights.push({z,y:(hi+lo)/2,h:hi-lo})
        for(const h of [lo,hi])put(side,z,h,.28,4,.085,metal)
        for(const t of [a,z])put(side,t,(lo+hi)/2,.22,.09,hi-lo,metal)
        if(j===17)put(side,b,(lo+hi)/2,.22,.09,hi-lo,metal)
        if(j>=9)g.glazingLines.push([side,a,side,b])
      }
      for(const z of openings){
        for(const j of signs)put(side,z+j*1.655,1.4,.38,.11,2.8,metal)
        put(side,z,2.84,.38,3.42,.08,metal)
        put(side,z,.006,.49,3.2,.012,metal)
        put(side+.185,z,2.83,.03,3.14,.036,LANTERN)
        lamps.push([12.24,2.61,z])
      }
    }
    // Rear dining windows under the existing lookout.
    fixed(k*7,rear,.28,14,.22,.56,white)
    fixed(k*7,rear,5.1,14,.22,1.12,white)
    fixed(k*7,rear,2.55,14,.09,3.98,null)
    panes.push({x:k*7,z:rear,y:2.55,w:14,h:3.98})
    g.glazingLines.push([k<0?-14:0,rear,k<0?0:14,rear])
    fixed(k*side*.5,rear,show+3.98,side,.1,7.96,null)
    pane(k*side*.5,rear,show+3.98,side,7.96)
  }
  for(let x=-14;x<=14;x+=2)put(x,rear,2.55,.085,.18,3.98,metal)
  // Bay-facing dining: keep a central sightline and an aisle behind
  // each seat. Place settings are original, built from the same table axes.
  const settings=[]
  for(const k of signs)for(const dz of [5,11,17]){
    const x=k*5,z=rear+dz
    seats.push([x,z+1.88,Math.PI])
    fixed(x,z+1.88,.26,2.78,.64,.52,null)
    g.furniture.push([x,z+1.88,2.78,.64])
    for(const j of signs)put(x+j, z+1.88,.225,.15,.54,.45,metal)
    for(let j=-2;j<=2;j++)put(x,z+1.88+.13*j,.485,2.78,.12,.07,wood)
    fixed(x,z,.395,2.45,.88,.79,null)
    g.furniture.push([x,z,2.45,.88])
    put(x,z,.74,2.45,.88,.1,wood)
    for(const j of signs){
      put(x+j*.91,z,.345,.09,.68,.69,metal)
      settings.push([x+j*.64,z+.09])
    }
    lamps.push([x,3.13,z])
    put(x,z,4.43,.024,.024,2.46,metal)
  }
  // End-of-gallery tactile model and an east return marker.
  const reliefZ=rear+7
  casework(expo,-5,reliefZ,3.8,2.16,.81,wood)
  put(-5,reliefZ,show+.823,3.72,2.1,.026,'#327c94')
  for(let j=0;j<18;j++){
    const x=-6.7+j*.2
    for(const k of signs){
      const d=.16+.27*(1+Math.sin(.71*j+k))*.5
      put(x,reliefZ+k*(1.02-d*.5),show+.88,.198,d,.088,stone)
    }
  }
  marker('Baía em Movimento',-5,reliefZ+1.84,'A água doce dos rios encontra o mar na Baía de Guanabara. Procure a passagem entre a baía e o oceano e observe as ilhas pela janela.')
  for(const z of [-110,-121,-132]){
    casework(expo,8.15,z,1.12,3,.86,wood)
    for(let j=-2;j<=2;j++)put(8.15,z+j*.42,show+.98,.62-.13*Math.abs(j),.35,.24,white)
  }
  marker('Galeria das Formas',7,-121,'As maquetes convidam a explorar com as mãos as formas da exposição. Para chegar à horta, siga até a rampa junto ao Belvedere.')
  expo.glazingLines=[[side,endRamp,side,(startRamp+endRamp)/2],[-side,rear,side,rear],[-side,-50,-side,-43],...timeRuns.map(z=>[-side,z-10.5,-side,z+10.5])]
  for(let x=-14;x<=14;x+=2)put(x,rear,show+4,.09,.18,8,white)
  // Galeria do Tempo, west side, one linked narrative from Cosmos to Nós.
  // Grouping of the final two subjects on one table is interpretive.
  const timeX=-11.22,timePanels=[]
  const timeline=[
    [
      ['Matéria','Estrelas','A luz que chega de uma estrela distante partiu há muito tempo. Ao olhar para longe, também olhamos para o passado.'],
      ['Matéria','Elementos','O carbono se forma no interior de estrelas. Parte desse material volta ao espaço, onde pode compor novas estrelas e planetas.']
    ],[
      ['Vida','Oceanos','A vida microscópica já existia muito antes dos grandes animais. Nos oceanos, organismos minúsculos ainda sustentam cadeias alimentares.'],
      ['Vida','Fotossíntese','Ao usar a luz para produzir alimento, as cianobactérias liberaram oxigênio. Com o tempo, a composição da atmosfera mudou.']
    ],[
      ['Pensamento','Memória','Desenhos, histórias e escrita guardam experiências além da vida de quem as criou. Que lembrança da sua cidade você deixaria para outra geração?'],
      ['Futuro distante','A próxima paisagem','Em milhões de anos, o movimento das placas muda a posição dos continentes. Imagine onde ficaria a costa que vemos pela janela.']
    ]
  ]
  for(const [i,centre] of timeRuns.entries()){
    const z=centre+1.5,length=i===0?12:14,w=1.08
    const tone=['#256282','#337361','#995132'][i]
    fixed(timeX,z,show+.47,w,length,.94,null)
    expo.furniture.push([timeX,z,w,length])
    put(timeX,z,show+.08,.68,length-.44,.16,metal)
    put(timeX,z,show+.45,.61,length-.53,.58,white)
    put(timeX,z,show+.78,.94,length-.12,.08,tone)
    put(timeX,z,show+.873,w,length,.106,white)
    for(const [j,[topic,title,story]] of timeline[i].entries()){
      const v=z+(j===0?1:-1)*length/4
      timePanels.push({i,j,v,topic,title,tone,len:length/2-.085})
      const label=i===2?topic:topic+' · '+title
      marker(label,timeX+1.32,v,story)
      exhibits.at(-1).counter=true
      put(timeX+.545,v,show+.853,.01,length/2-.12,.038,LANTERN)
    }
    // Paired ceiling drops and a diffusing strip above the reading surface.
    const rail=show+3.02
    for(const k of signs)put(timeX,z+k*(length/2-.94),(14+rail)/2,.025,.025,14-rail,metal)
    put(timeX,z,rail,.17,length-1.4,.09,metal)
    put(timeX,z,rail-.055,.14,length-1.46,.02,LANTERN)
    // Recess the resting point longitudinally beyond the display ends.
    const seatZ=centre-8.5
    seats.push([timeX,seatZ,-Math.PI/2,show])
    expo.furniture.push([timeX,seatZ,.64,2.78])
    fixed(timeX,seatZ,show+.26,.64,2.78,.52,null)
    for(const k of signs)put(timeX,seatZ+k*1.02,show+.22,.54,.17,.44,white)
    for(let t=-2;t<=2;t++)put(timeX+t*.13,seatZ,show+.48,.12,2.78,.08,wood)
  }
  // Original interpretive study of the changing waterfront. No borrowed
  // photos, film or permanent attribution to a temporary exhibition.
  const projectionX=-7.1,projectionZ=-42.04,seatZ=-47.67
  const chapters=[
    ['Perimetral','Antes da reurbanização, o elevado da Perimetral separava a cidade do cais. Veja como a faixa de concreto corta a paisagem.'],
    ['Praça Mauá','Sem o elevado, a praça se abre para a água. Encontre o píer onde foi construído o Museu do Amanhã.'],
    ['Orla','Imagine o caminho de quem chega a pé ou de bicicleta. Onde você pararia para descansar junto à baía?']
  ]
  let chapter=0
  marker('Porto em transformação',projectionX,-43.65,chapters[0][1])
  exhibits.at(-1).panorama=true
  screen(expo,projectionX,projectionZ,5.84,.22,3.54,dark)
  for(const j of signs){
    put(projectionX+j*2.875,projectionZ-.116,show+1.77,.065,.012,3.54,metal)
    put(projectionX+j*2.45,projectionZ,show+3.87,.06,.085,.66,metal)
  }
  put(projectionX,projectionZ,show+4.22,5.52,.13,.08,metal)
  put(projectionX,projectionZ-.055,show+4.164,5.35,.065,.025,LANTERN)
  // Slatted bench and stone supports share the standard seating transform.
  fixed(projectionX,seatZ,show+.26,2.78,.64,.52,null)
  seats.push([projectionX,seatZ,0,show])
  expo.furniture.push([projectionX,seatZ,2.78,.64])
  for(const j of signs)put(projectionX+j*1.07,seatZ,show+.21,.15,.51,.42,stone)
  put(projectionX,seatZ,show+.44,2.76,.57,.04,metal)
  for(let j=-2;j<=2;j++)put(projectionX,seatZ+j*.13,show+.49,2.78,.118,.06,wood)
  // Small relief of the pier next to the window. Read from the inner aisle.
  const reliefX=-12.43,pierZ=-46.15
  fixed(reliefX,pierZ,show+.54,1.03,2.96,1.08,null)
  expo.furniture.push([reliefX,pierZ,1.03,2.96])
  put(reliefX,pierZ,show+.39,.76,2.68,.78,white)
  put(reliefX,pierZ,show+.815,1.03,2.96,.07,metal)
  put(reliefX,pierZ,show+.862,.99,2.92,.024,'#33758a')
  put(reliefX,pierZ+1.2,show+.898,.99,.52,.048,stone)
  put(reliefX,pierZ-.12,show+.898,.39,2.12,.048,stone)
  for(let j=-10;j<=10;j++){
    const q=1-(j/11)**2
    put(reliefX,pierZ+j*.112-.12,show+.922+.075*q,.55*q,.091,.15*q,white)
  }
  marker('Píer Mauá',-11.24,pierZ,'A cobertura se prolonga além das paredes do museu. Na maquete, siga as nervuras brancas da praça até a ponta do píer.')
  exhibits.at(-1).pierModel=true
  // Stacked four-panel gates. One car and one set of walls per well.
  for(const lift of lifts){
    const {x,z,stops}=lift
    lift.y=0;lift.goal=0
    lift.gates=stops.map((L,i)=>{
      const h=(stops[i+1]?.y??14)-L.y
      for(const k of signs){
        screen(L,x+k*1.25,z,.1,2.6,h,metal)
        screen(L,x+k*.95,z+1.25,.5,.1,h,metal)
      }
      screen(L,x,z-1.25,2.4,.1,h,metal)
      fixed(x,z+1.25,L.y+2.28+(h-2.28)/2,1.4,.1,h-2.28,metal)
      L.doors.push([x,z+1.25,1.4,0])
      const key=id+'-lift-'+x
      L.features.push({id:key+L.id,connectionId:key,kind:'elevator',name:'Elevador',x,z,to:stops.filter(q=>q!==L).map(q=>q.id)})
      return {y:L.y,open:i?0:1,row:[x,L.y,z+1.25,1.4,2.28,.1]}
    })
  }
  function doorSpace(a,b,h,y){
    return h<y+2.28&&h+1.98>y&&Math.hypot(Math.max(0,Math.abs(a)-.7),Math.max(0,Math.abs(b-1.25)-.05))<.47
  }
  function syncCar(l){
    if(l.car)l.car.position.y=l.y
    if(l.hit){
      l.hit.top=base+offset.y+l.y;l.hit.lo=l.hit.top-.14
      l.lid.lo=l.hit.top+2.24;l.lid.top=l.hit.top+2.36
    }
    for(const g of l.gates){
      const low=g.y+g.open*2.28
      g.row[1]=low;g.row[4]=2.28-1.71*g.open
      if(g.hit){g.hit.lo=base+offset.y+low;g.hit.top=g.hit.lo+g.row[4]}
      g.bars?.forEach((m,j)=>m.position.y=g.y+.285+.57*j+g.open*(2.28-.57*j))
    }
  }
  function stageCar(l,m){
    const [u,v]=world(l.x,l.z)
    const solid=(d,w,r,lo,hi)=>m.store.add(m.solid(
      u+m.offset.x+Math.sin(yaw)*d,v+m.offset.z+Math.cos(yaw)*d,w,r,yaw,
      m.datum+lo,m.datum+hi,'smooth',{noGrip:true}))
    return {hit:solid(0,1.2,1.2,l.y-.14,l.y),
      lid:solid(0,1.2,1.2,l.y+2.24,l.y+2.36),
      hits:l.gates.map(g=>solid(1.25,.7,.05,g.y+2.28*g.open,g.y+2.28+.57*g.open))}
  }
  function liftChoice(l){
    const player=G.player,p=player.pos,[x,z]=local(p.x-offset.x,p.z-offset.z)
    const a=x-l.x,b=z-l.z,h=p.y-base-offset.y
    if(!player.grounded||player.seat||player.ride||player.climb?.on||l.goal!==l.y||Math.abs(a)>.68)return
    const i=l.gates.findIndex(g=>Math.abs(h-g.y)<.2)
    if(i<0)return
    const gate=l.gates[i]
    if(b>1.8&&b<2.85&&gate.y!==l.y)return {goal:gate.y,prompt:'Chamar elevador'}
    if(Math.abs(b)>.65||gate.y!==l.y||gate.open!==1)return
    const j=i===0?1:i===3?2:i+(a<0?-1:1)
    return {goal:l.stops[j].y,prompt:(i<j?'Subir · ':'Descer · ')+l.stops[j].floorLabel,inside:true}
  }
  function moveCar(l,dt){
    const p=G.player.pos,[x,z]=local(p.x-offset.x,p.z-offset.z)
    const a=x-l.x,b=z-l.z,h=p.y-base-offset.y
    if(l.goal!==l.y&&l.gates.some(g=>g.y===l.y&&g.open>0&&doorSpace(a,b,h,g.y))){
      l.goal=l.y;l.rider=false
    }
    for(const g of l.gates){
      if(g.y===l.y&&l.goal===l.y)g.open=Math.min(1,g.open+dt*2)
      else if(!doorSpace(a,b,h,g.y))g.open=Math.max(0,g.open-dt*2)
    }
    if(l.rider&&(Math.abs(a)>1.1||Math.abs(b)>1.1||Math.abs(h-l.y)>1.6)){
      if(l.gates.some(g=>g.open>0))l.goal=l.y
      l.rider=false
    }
    if(l.gates.every(g=>!g.open)){
      const d=l.goal-l.y
      l.y=Math.abs(d)<=dt*2.1?l.goal:l.y+Math.sign(d)*dt*2.1
    }
    if(l.rider){
      p.y=base+offset.y+l.y;G.player.vel.y=0;G.player.airTime=0
      G.player.fallStart=p.y;G.player.grounded=true
      if(l.y===l.goal)l.rider=false
    }
    syncCar(l)
  }

  for(const k of signs)for(let z=-43;z>rear;z-=7){
    put(k*(side+.16),z,7,.36,.46,14,white)
    if(k<0&&(z===-43||timeRuns.some(c=>Math.abs(z-c)<=10.51))){
      put(-side-.14,z,4.42,.04,6.4,3.84,metal)
      continue
    }
    if(k<0||z> -147||z< -185)put(k*(side+.14),z,7,.04,6.4,9,metal)
    else put(k*(side+.14),z,8,.04,6.4,7,metal)
  }
  for(const [start,end] of [[0,-46],[-72,rear]])fixed(0,(start+end)/2,14.1,2*side,start-end,.2,white)
  for(const k of signs)fixed(k*11,-59,14.1,6,26,.2,white)


  
  for(const [x,y,z] of lamps)put(x,z,y,.45,.45,.12,LANTERN)
  // Match the three real routes, with the boxes wholly above the tracks.
  // A deep skirt bridges the curve to the flat outward-reading faces.
  const portals=[[0,3.18,.64,'Com ingresso'],
    ...sideEntries.map(a=>[a.k*outerX,2.62,1.36,a.k<0?'Eventos':'Ingressos'])]
  for(const [x,w,z] of portals){
    const depth=z-.42
    fixed(x,z-depth/2,3.26,w,depth,.42,'#153e4e')
    put(x,z-.04,3.026,w-.08,.075,.048,LANTERN)
    lamps.push([x,3.01,z-.04])
  }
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
  // Geometry is prepared before streets retires the previous group.
  // Do not publish the candidate's transforms, controls or hardware here.
  const pending=new WeakMap(),roofData=new WeakMap()
  let owner,retired
  const valid=m=>!!(m&&m.parent.parent&&m.parent.userData.climb===m.store)
  function removeOwner(m){
    if(owner!==m)return
    owner=null
    pendingEntry=null
    resident?.release()
    for(const l of lifts){
      l.hit=null;l.lid=null;l.car=null
      for(const g of l.gates){g.hit=null;g.bars=null}
    }
    for(const l of leaves){l.hit=null;l.group=null}
    for(const a of sideEntries){a.hit=null;a.group=null}
    // Only a synchronous remove/add handoff may translate supported feet.
    retired=m
    queueMicrotask(()=>{if(retired===m)retired=null})
  }
  function support(m){
    const player=G.player,p=player?.pos
    if(!p||player.ride||player.climb?.on||player.seat)return
    const [x,z]=local(p.x-m.offset.x,p.z-m.offset.z)
    const h=p.y-m.datum
    if(eastPath(x,z)&&player.grounded&&x<=20&&z>=-185&&z<=-146&&Math.abs(h)<.065)return {}
    if(z<rear||z>0||Math.abs(x)>side)return
    for(const l of lifts){
      if(Math.abs(x-l.x)>=1.2||Math.abs(z-l.z)>=1.2)continue
      if((l.rider||player.grounded)&&Math.abs(h-l.y)<.065)return {l}
      return
    }
    if(!player.grounded)return
    const y=z<back?galleryHeight(x,z,h):tread(x,z)??(deck(x,z)&&h>rise-.38?rise:0)
    if(y!=null&&Math.abs(h-y)<.065)return {}
    // A circle can already stand on a nosing ahead of the centre probe.
    const r=G.player.shape?.r||.4
    if(blocks.some(q=>q.stair&&Math.abs(h-q.y-q.h/2)<.065&&
      Math.hypot(Math.max(0,Math.abs(x-q.x)-q.w/2),Math.max(0,Math.abs(z-q.z)-q.d/2))<=r))return {}
  }
  function accept(m){
    if(!valid(m)||!m.ready||owner===m)return
    const prev=owner||retired,supported=prev&&support(prev)
    if(owner)removeOwner(owner)
    retired=null
    owner=m;ground=m.ground;offset=m.offset;base=m.base
    m.paintPort?.(chapter)
    heights.clear();last=performance.now()
    if(supported){
      const dy=m.datum-prev.datum
      G.player.pos.y+=dy
      G.player.fallStart+=dy
    }
    for(const [i,l] of lifts.entries()){
      const rig=m.rigs[i]
      if(!prev)l.rider=false
      l.car=rig.car;l.hit=rig.hit;l.lid=rig.lid
      for(const [j,g] of l.gates.entries()){
        g.hit=rig.hits[j];g.bars=rig.bars[j]
      }
      syncCar(l)
    }
    for(const [i,l] of leaves.entries()){
      const j=obstacles.indexOf(l.row)
      if(j>=0)obstacles.splice(j,1)
      l.hit=null;l.group=m.groups[i]
    }
    for(const [i,a] of sideEntries.entries()){
      const j=obstacles.indexOf(a.row)
      if(j>=0)obstacles.splice(j,1)
      a.hit=null;a.group=m.groups[leaves.length+i]
      a.keep=!!prev
    }
    m.keepEntry=!!prev
    pendingEntry=m
    bindEntry()
    for(const matrix of m.benches)addBench(m.parent,matrix,m.offset)
    mountAtrium(m.parent,m.offset.y)
    resident.ball=m.ball
    if(G.player)resident.update()
  }
  function stage(m){
    pending.set(m.parent,m)
    const attach=()=>accept(m)
    function removed(){
      m.parent.removeEventListener('removed',removed)
      m.parent.removeEventListener('added',attach)
      if(pending.get(m.parent)===m)pending.delete(m.parent)
      removeOwner(m)
    }
    m.parent.addEventListener('added',attach)
    m.parent.addEventListener('removed',removed)
  }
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
    const line=['No patamar, siga pelos sete degraus centrais para o Cosmos. No elevador, fique à esquerda para descer e à direita para subir. Para ver a Esfera de cima, suba por qualquer uma das escadas e olhe para a entrada no centro do patamar. A loja fica à esquerda de quem entra pela praça, e a Janela fica à direita. A livraria nasceu no Jardim Botânico. Aqui você pode ler junto ao café.']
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
    const extras=[]
    function target(code,x,z,label,action){
      const [a,b]=world(x,z)
      const it={id:code,kind:'examine',radius:.35,label,x:a+offset.x,z:b+offset.z,y,enabled:false,auto:false,
        use(){
          if(!state.installed||!parent.visible||!parent.parent||!it.enabled||G.mode!=='play'||G.uiHold||G.dialogue.active)return false
          return action(it,true)
        }}
      extras.push({it,action})
    }
    for(const l of lifts)target(id+'-control-'+l.x,l.x,l.z,'Elevador',(it,use)=>{
      const c=liftChoice(l)
      if(!c)return false
      const [a,b]=world(l.x,l.z+(c.inside?0:1.9))
      it.prompt=c.prompt;it.x=a+offset.x;it.z=b+offset.z;it.y=G.player.pos.y
      if(use){l.goal=c.goal;l.rider=!!c.inside;it.enabled=false}
      return true
    })
    for(const e of exhibits)target(e.code,e.x,e.z,e.label,(it,use)=>{
      const p=G.player.pos
      it.y=y+show;it.prompt='Examinar'
      if(Math.abs(p.y-it.y)>.45||Math.hypot(p.x-it.x,p.z-it.z)>2||G.player.seat)return false
      if(e.panorama||e.pierModel){
        const [u,v]=local(p.x-offset.x,p.z-offset.z)
        if(v<=-49||v>=lip||u>loungeEdge||u<=-side||!valid(owner))return false
        if(e.pierModel&&u<reliefX+.515)return false
        if(e.panorama){
          if(v>projectionZ-.52||!owner.paintPort)return false
          it.prompt='Mudar a vista'
          if(!use)return true
          const next=(chapter+1)%chapters.length
          DIALOGUES[e.code]={indoorView:true,lines:[[e.label,chapters[next][1]]]}
          if(!G.sys.quests.startDialogue(e.code))return false
          chapter=next
          owner.paintPort(chapter)
          return true
        }
      }
      if(e.counter){
        const [u,v]=local(p.x-offset.x,p.z-offset.z)
        if(u<timeX+.55||!inTime(u,v))return false
        it.prompt='Ler'
      }
      if(!use)return true
      DIALOGUES[e.code]={indoorView:true,lines:[[e.label,e.text]]}
      return !!G.sys.quests.startDialogue(e.code)
    })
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
      for(const {it} of extras){
        it.enabled=false
        if(G.focus===it)G.focus=null
        const j=G.interactables.indexOf(it)
        if(j>=0)G.interactables.splice(j,1)
        delete DIALOGUES[it.id]
      }
      delete DIALOGUES[sphereId]
    }
    parent.addEventListener('removed',state.release)
    state.update=()=>{
      if(!state.ball||!parent.parent||!parent.visible||!G.sys.real){
        item.enabled=false
        for(const {it} of extras)it.enabled=false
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
        G.interactables.push(item,...extras.map(e=>e.it))
      }
      for(const {it,action} of extras)it.enabled=action(it,false)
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
    if(valid(owner))resident?.update()
  }
  function tick(){
    if(!valid(owner))return
    const p=G.player?.pos,now=performance.now()
    if(!offset||!p||now-last<5)return
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    const feet=p.y-offset.y-base
    if(pendingEntry)bindEntry()
    const open=Math.abs(x)<4&&Math.abs(z-track)<3.4&&Math.abs(feet)<2.9
    const step=Math.min(.12,(now-last)/1000)*3.8
    for(const l of lifts)moveCar(l,Math.min(.06,(now-last)/1000))
    last=now
    if(pendingEntry)return
    for(const a of sideEntries)moveOutside(a,x,z,feet,step)
    const next=slide>1?Math.max(1,slide-step):Math.max(0,Math.min(1,slide+(open?step:-step)))
    if(next===slide)return
    // Absolute X covers both mirrored leaves from their inner to outer
    // edges over the complete step, including the pocket on opening.
    if(feet> -1.98&&feet<entryH&&Math.abs(z-track)<.52&&
      Math.abs(x)>=Math.min(next,slide)*travel-.48&&
      Math.abs(x)<=Math.max(next,slide)*travel+half+.48)return
    slide=next
    for(const l of leaves){
      l.x=l.k*(half/2+travel*slide)
      sync(l)
    }
  }
  // 2024 visitor guide p35: seasonal raised beds, timber tables and benches.
  // Keep x=15..17 clear throughout. Only the outside rim tapers to the pier.
  const eastPath=(x,z)=>x>=side&&x<=22&&z>=-187&&z<=-144
  function pierVertex(x,z,y,soil){
    const u=Math.min(1,Math.max(0,(x-20)/2,(-185-z)/2,(z+146)/2))
    if(!u||x===side)return y
    const h=soil(...world(x,z))
    return Number.isFinite(h)?y+(h-y)*u:y
  }
  function pierAt(x,z){
    const i=Math.min(21,Math.floor(x)),j=Math.min(-145,Math.floor(z))
    const h=(a,b)=>pierVertex(a,b,base,ground)
    const u=x-i,v=z-j,a=h(i,j),c=h(i+1,j+1)
    return v>=u?(1-v)*a+(v-u)*h(i,j+1)+u*c:(1-u)*a+(u-v)*h(i+1,j)+v*c
  }
  const herbs=[]
  for(const z of [-149,-157,-171,-182]){
    fixed(19,z,.27,1.64,4,.54,null)
    put(19,z,.24,1.54,3.9,.48,'#574535')
    for(const k of signs){
      put(19+k*.79,z,.27,.06,4,.54,wood)
      put(19,z+k*1.97,.27,1.52,.06,.54,wood)
    }
    for(let i=0;i<9;i++)for(let j=-1;j<=1;j++)
      herbs.push([19+j*.47,z+(i-4)*.425,.19+.09*Math.cos(i*5+j)])
  }
  for(const z of [-162,-166]){
    seats.push([19,z,-Math.PI/2])
    fixed(19,z,.26,.64,2.78,.52,null)
    fixed(17.22,z,.39,.76,2.72,.78,null)
    for(const k of signs){
      put(19,z+k*1.08,.22,.56,.12,.44,metal)
      put(17.22,z+k*1.08,.35,.64,.12,.70,metal)
    }
    for(let i=-2;i<=2;i++){
      put(19+i*.13,z,.48,.12,2.78,.08,wood)
      put(17.22+i*.15,z,.74,.14,2.72,.08,wood)
    }
  }
  const apron=14
  // Gradil at Praça Mauá (2024 Visitas Cognitivas p9). Four freestanding
  // runs, both end cross-aisles open. Sample the exact paving vertices.
  const laneAxes=[-7,-3,3,7]
  function arrivalRuns(y0,terrain,cache,draw){
    for(const x of laneAxes){
      let y=corner(x,3,y0,terrain,cache)
      for(let j=3;j<9;j++){
        const next=corner(x,j+1,y0,terrain,cache)
        draw(x,j,y,next)
        y=next
      }
    }
  }
  // Shared finish at the glass and apron. Follow district.quad's a-c
  // diagonal on the plaza, including the final row meeting raw grade.
  const heights=new Map()
  function corner(x,z,baseY=base,terrain=ground,cache=heights){
    if(z<=0)return baseY
    const key=z*32+x
    if(cache.has(key))return cache.get(key)
    const soil=terrain(...world(x,z))
    const mix=Math.min(1,Math.max((z-1)/(apron-1),(Math.abs(x)-7)/7))
    const y=Math.max(soil,baseY+(soil-baseY)*mix)
    cache.set(key,y)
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
  function galleryHeight(x,z,h){
    for(const l of lifts)if(Math.abs(x-l.x)<1.2&&Math.abs(z-l.z)<1.2)return Math.abs(h-l.y)<1.2?l.y:undefined
    if(onRamp(x,z)){
      const hRamp=rampH(z)
      return z> -142||h>hRamp-1? hRamp:0
    }
    if(z>lip){
      if(h<rise-.42)return 0
      if(Math.abs(x)<=2.1)return rise+Math.min(7,1+Math.floor((back-z)/run))*.16
      return 0
    }
    if(z<=-80&&z>=-99){
      if(h>=tech.y-.38)return tech.y
      if(h>=show-.38)return show
      if(h>=mezz.y-.38)return mezz.y
    }
    return h>=show-.38?show:0
  }
  const obstacles=blocks.filter(p=>p.y-p.h/2<tech.y+1.85).map(p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.d])
  for(const l of lifts)for(const g of l.gates)obstacles.push(g.row)
  const opened=obstacles.concat(signs.map(k=>[k*(half/2+travel),0,track,half,entryH,.08]),
    sideEntries.map(a=>[a.k*(outerX+stroke),0,track,width,entryH,.08]))
  let pendingEntry
  function bindEntry(){
    if(!pendingEntry||pendingEntry!==owner||!valid(owner)||!G.player?.pos)return
    const p=G.player.pos,[x,z]=local(p.x-offset.x,p.z-offset.z),feet=p.y-offset.y-base
    const near=Math.abs(x)<4&&Math.abs(z)<3.4&&Math.abs(feet)<2.9
    const free=t=>feet>=entryH||feet<=-1.98||Math.abs(z-track)>.52||
      Math.abs(x)<travel*t-.48||Math.abs(x)>travel*t+half+.48
    // Preserve a valid prior pose. The small extra pocket travel is only
    // needed for a cold start straddling a jamb (x=1.45, inner edge 2.04).
    const next=[...(pendingEntry.keepEntry?[slide]:[]),near?1:0,1,0,1.36].find(free)
    if(next==null)return
    slide=next
    for(const l of leaves){
      l.x=l.k*(half/2+travel*slide)
      const [u,v]=world(l.x,track),y=base+offset.y
      l.hit=pendingEntry.store.add(pendingEntry.solid(u+offset.x,v+offset.z,half/2,.04,yaw,y,y+entryH,
        'smooth',{sweepRadius:3.6,noGrip:true}))
      obstacles.push(l.row=[l.x,0,track,half,entryH,.08])
      if(l.group)l.group.visible=true
      sync(l)
    }
    pendingEntry=null
    for(const a of sideEntries)moveOutside(a,x,z,feet,0)
  }
  function moveOutside(a,x,z,feet,step){
    const u=a.k*x
    const want=Math.abs(u-outerX)<1.78&&Math.abs(z)<3.4&&Math.abs(feet)<2.9
    const free=(t,v=t)=>feet>=entryH||feet<=-1.98||Math.abs(z-track)>.52||
      u<outerA+stroke*Math.min(t,v)-.48||u>outerB+stroke*Math.max(t,v)+.48
    if(!a.hit){
      const t=[...(a.keep?[a.t]:[]),want?1:0,1,0].find(t=>free(t))
      // A person straddling the outer jamb can occupy BOTH possible poses.
      // In that case wait to mount mesh, contact and map obstacle together.
      if(t==null||!a.group)return
      a.t=t
      a.x=a.k*(outerX+stroke*t)
      const [cx,cz]=world(a.x,track),y=base+offset.y
      a.hit=owner.store.add(owner.solid(cx+offset.x,cz+offset.z,width/2,.04,yaw,y,y+entryH,
        'smooth',{sweepRadius:3.6,noGrip:true}))
      obstacles.push(a.row=[a.x,0,track,width,entryH,.08])
      sync(a)
      a.group.visible=true
      return
    }
    const next=Math.max(0,Math.min(1,a.t+(want?step:-step)))
    if(next===a.t||!free(a.t,next))return
    a.t=next;a.x=a.k*(outerX+stroke*next);sync(a)
  }
  const reviewObstacles=()=>leaves.concat(sideEntries).every(l=>l.hit&&l.group)?opened:obstacles
  const corners=signs.flatMap(k=>[world(k*side,0),world(k*side,rear)])
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  return {id,door,entryId:door.id,approach:11,pitch:-.045,floorMapBounds,
    wall(){},roof(b,cap){
      const y=roofData.get(b)??b.base
      return {clipped:true,contactBounds:{underside:y+14.18,top:y+18},height(px,pz){
        const [x,z]=local(px,pz)
        let span=0
        for(let j=0;j<rim.length;j++){
          const [a,t]=rim[j],[u,v]=rim[(j+1)%rim.length]
          if(t!==v&&(t-z)*(v-z)<=0)span=Math.max(span,Math.abs(a+(u-a)*(z-t)/(v-t)))
        }
        const ridge=18-3.6*Math.max(0,z/75,(rear-z)/45)
        return y+ridge+(14.25-ridge)*Math.min(1,Math.abs(x)/Math.max(.01,span))
      }}
    },splitContact:()=>true,tickEntry:followLobby,
    components:[{id:sphereId,glass:false,lightSource:true,light:{kind:'lamp',position:[0,globeY-1.95,globeZ],floorId:'0',color:'#77c6ff',control:'always',groupId:id}},{id:'maua-glass',glass:true,lightSource:false},...lamps.map((position,i)=>({
      id:'lamp-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:position[1]>9.86&&position[2]>=-99&&position[2]<=-80?'T':position[1]>=show?'2':position[1]>rise&&position[2]<top?'1':position[2]>=-99&&position[2]<=-80&&position[1]>2.92?'M':'0',
        color:'#fff1da',control:'always',groupId:id}}))],
    paved(px,pz,pad=0){
      const [x,z]=local(px,pz)
      if(x>=side-pad&&x<=22+pad&&z>=-187-pad&&z<=-144+pad)return true
      return Math.abs(x)<=side+pad&&z>=rear-pad&&z<=apron+pad
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      tick()
      return Math.abs(z-8)<.11&&Math.abs(Math.abs(x)-3)<.46||
        z>=2.95&&z<=9.05&&laneAxes.some(u=>Math.abs(x-u)<=.14)||
        lifts.some(l=>Math.abs(x-l.x)<.7&&Math.abs(z-l.z-1.25)<.05&&l.gates[0].open<.84)||
        low.some(p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)||
        sideEntries.some(a=>a.hit&&Math.abs(x-a.x)<=width/2&&Math.abs(z-track)<=.04)||
        leaves.some(l=>l.hit&&Math.abs(x-l.x)<=half/2&&Math.abs(z-track)<=.04)
    },
    walkAt(px,pz){
      if(base==null||!valid(owner))return
      const [x,z]=local(px,pz)
      if(eastPath(x,z))return pierAt(x,z)
      if(Math.abs(x)>side||z<rear||z>apron)return
      tick()
      // Solid risers have no lower passage. Two treads per frame used to
      // drop the walker to grade when the old .22 height gate failed.
      // Under the landing keep the ground route distinct.
      const h=tread(x,z)
      if(h!=null)return base+h
      const p=G.player?.pos
      if(z<back){const h=galleryHeight(x,z,p&&offset&&Math.hypot(px+offset.x-p.x,pz+offset.z-p.z)<1.2?p.y-offset.y-base:0);return h==null?undefined:base+h}
      if(deck(x,z)&&p&&offset&&p.y-offset.y-base>=rise-.38&&
        Math.hypot(px+offset.x-p.x,pz+offset.z-p.z)<1.2)return base+rise
      return level(x,z)
    },
    mapAt(px,pz,y){
      if(base==null||!valid(owner))return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-base
      if(z>=0||z<rear||Math.abs(x)>side||feet<-.32||feet>tech.y+3)return
      if(z<back){
        if(onRamp(x,z)&&Math.abs(feet-rampH(z))<.85)
          return {name,plans,id:feet>show/2?'2':'0',x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true,room:'Rampa leste'}
        const inCar=lifts.some(l=>Math.abs(x-l.x)<1.2&&Math.abs(z-l.z)<1.2)
        const L=inCar?lifts[0].stops.reduce((a,b)=>Math.abs(feet-b.y)<Math.abs(feet-a.y)?b:a):
          feet>=tech.y-.2&&z<=-80&&z>=-99?tech:feet>=show-.11?expo:feet>=rise-.2&&z>lip?f:
          feet>=mezz.y-.2&&z<=-80&&z>=-99?mezz:g
        const room=L.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d&&
          (r.name!=='Cosmos'||(x/rx)**2+((z-cz)/rz)**2<=1))
        return {name,plans,id:L.id,x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true,
          room:L===expo&&inTime(x,z)?timeName:L===g&&x>inside&&z< -146&&z> -162?'Corredor leste':inCar?'Elevador':L===f?'Escada':L===g&&z<=-42&&z>=-50&&Math.abs(x)>6?(x<0?'Produção':'Sanitários'):room?.name||L.floorLabel}
      }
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
      const ground=ctx.ground,offset=ctx.offset&&{x:ctx.offset.x,y:ctx.offset.y,z:ctx.offset.z}
      let high=ground(ox,oz)
      for(let i=-7;i<=7;i++)for(let j=0;j<=20;j++){
        const h=ground(...world(i*2,back*j/20))
        if(Number.isFinite(h))high=Math.max(h,high)
      }
      for(let i=-7;i<=7;i++)high=Math.max(high,ground(...world(i,1)))
      const rows=Math.ceil((back-rear)/2)
      for(let i=-7;i<=7;i++)for(let j=1;j<=rows;j++){
        const h=ground(...world(2*i,back+(rear-back)*j/rows))
        if(Number.isFinite(h))high=Math.max(high,h)
      }
      for(let i=15;i<=20;i++)for(let j=-185;j<=-146;j++){
        const h=ground(...world(i,j))
        if(Number.isFinite(h))high=Math.max(h,high)
      }
      const base=high+.09
      roofData.set(b,base)
      if(!ctx.store)return
      const m={parent:ctx.parent,offset,base,ground,datum:base+offset.y,store:ctx.store,solid:ctx.solid,groups:[],rigs:[],benches:[]}
      stage(m)
      m.rigs=lifts.map(l=>stageCar(l,m))
      // Sphere-section roof, same local radii and spring as the dome mesh.
      const [dx,dz]=world(0,cz),spring=base+offset.y+show+3
      const aperture=(x,z)=>{
        const [a,b]=local(x-offset.x,z-offset.z)
        return (a/rx)**2+((b-cz)/rz)**2
      }
      ctx.store.add(ctx.solid(dx+offset.x,dz+offset.z,rz,rz,yaw,spring-.16,spring+7.96,'roof',{
        footprint:(x,z)=>aperture(x,z)<=1,
        sampleTop:(x,z)=>spring+7.96*Math.sqrt(Math.max(0,1-aperture(x,z)))
      }))
      for(const p of blocks){
        const [u,v]=world(p.x,p.z),y=base+offset.y+p.y
        ctx.store.add(ctx.solid(u+offset.x,v+offset.z,p.w/2,p.d/2,yaw+(p.a||0),
          y-p.h/2,y+p.h/2,p.stair?'smooth':'wall',p.stair?{stair:true,noGrip:true}:null))
      }
      const [ru,rv]=world(rampX,(startRamp+endRamp)/2)
      ctx.store.add(ctx.solid(ru+offset.x,rv+offset.z,(side-inside)/2,36,yaw,
        base+offset.y-.2,base+offset.y+show,'smooth',{tilt:-show,thick:.2,stair:true,noGrip:true}))
      arrivalRuns(base,ground,new Map(),(x,j,a,b)=>{
        if(Math.abs(x)===3&&j===8){
          const [sx,sz]=world(x,j)
          ctx.store.add(ctx.solid(sx+offset.x,sz+offset.z,.46,.11,yaw,
            a+offset.y,a+offset.y+2.42,'wall'))
        }
        const [u,v]=world(x,j+.5)
        ctx.store.add(ctx.solid(u+offset.x,v+offset.z,.14,.55,yaw,
          offset.y+Math.min(a,b),offset.y+Math.max(a,b)+1.10,'wall'))
      })
      // Dynamic references are published only on verified scene attachment.
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==0)return true
      const m=pending.get(parent)
      const y0=m?.base??roofData.get(b)??b.base,cache=new Map()
      const offset=m?.offset,ground=m?.ground
      b.doors.push({...door,y:y0},...sideEntries.map(a=>({...a.portal,y:y0})),...eastDoors.map(d=>({...d,y:y0})))
      for(const p of pieces){
        const [u,v]=world(p.x,p.z)
        box(u,y0+p.y,v,p.w,p.h,p.d,yaw+p.a,p.col)
      }
      const pt=(x,y,z)=>{
        const [u,v]=world(x,z)
        return [u,y0+y,v]
      }
      const tile=(x,z)=>pt(x,ground?corner(x,z,y0,ground,cache)-y0:0,z)
      for(let i=-side;i<side;i++)for(let j=Math.ceil(rear);j<0;j++){
        const col=(i+j)%2?'#eeeae1':'#ebe6dd'
        quad(tile(i,j),tile(i,j+1),tile(i+1,j+1),tile(i+1,j),col)
      }
      for(let i=-side;i<side;i++){
        const j=Math.ceil(rear)
        if(j>rear)quad(tile(i,rear),tile(i,j),tile(i+1,j),tile(i+1,rear),stone)
      }
      for(const h of [0,-.2]){
        quad(pt(inside,h,startRamp),pt(inside,show+h,endRamp),pt(side,show+h,endRamp),pt(side,h,startRamp),stone)
      }
      for(const x of [inside,side])quad(pt(x,0,startRamp),pt(x,-.2,startRamp),pt(x,show-.2,endRamp),pt(x,show,endRamp),white)
      for(let j=1;j<72;j++){
        const z=startRamp-j
        quad(pt(inside+.2,rampH(z)+.005,z),pt(inside+.2,rampH(z-.025)+.005,z-.025),
          pt(side,rampH(z-.025)+.005,z-.025),pt(side,rampH(z)+.005,z),metal)
      }
      // Fold the cheek down to the ramp along the full grade, avoiding
      // 72 individual horizontal ledges along the visitor's sight line.
      for(const x of [inside+.085,inside+.175]){
        const points=[pt(x,0,startRamp),pt(x,show,endRamp),
          pt(x,show+1.04,endRamp),pt(x,1.04,startRamp)]
        if(x<inside+.13)points.reverse()
        quad(...points,white)
      }
      for(const z of [startRamp,endRamp]){
        const y=rampH(z),x=inside+.085
        const cap=[pt(x,y,z),pt(x+.09,y,z),pt(x+.09,y+1.04,z),pt(x,y+1.04,z)]
        if(z===endRamp)cap.reverse()
        quad(...cap,white)
      }
      // Pier finish shares the apron material below.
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
      // IDG granite specification, Praça Mauá 1. Keep the district's
      // a-c diagonal, sampling and apron limits. Only UVs use 90 cm bays.
      const paving=document.createElement('canvas')
      paving.width=paving.height=512
      const stonePen=paving.getContext('2d')
      let seed=372720167
      const grain=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      stonePen.fillStyle='#807b72';stonePen.fillRect(0,0,512,512)
      const shades=['#d2c7b1','#cabfa9','#d8cebc','#d4cbb8','#cfc4b3']
      for(let j=0;j<8;j++)for(let i=0;i<8;i++){
        const x=i*64,z=j*64
        stonePen.fillStyle=shades[Math.floor(grain()*shades.length)]
        stonePen.fillRect(x+.35,z+.35,63.30,63.30)
        for(let n=0;n<280;n++){
          stonePen.fillStyle=n%3?'#fff7e540':'#5c514554'
          stonePen.fillRect(x+1+61*grain(),z+1+61*grain(),.5+grain(),.85)
        }
      }
      const stoneMap=new T.CanvasTexture(paving)
      stoneMap.colorSpace=T.SRGBColorSpace
      stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping
      stoneMap.anisotropy=4
      const pos=[],uv=[],idx=[],stride=side*2+1
      for(let j=0;j<=apron;j++)for(let i=-side;i<=side;i++){
        const h=ground?corner(i,j,y0,ground,cache)-y0:0
        pos.push(i,h,j);uv.push(i/7.2,j/7.2)
        if(i===side||j===apron)continue
        const a=j*stride+i+side,b=a+stride
        idx.push(a,b,b+1,a,b+1,a+1)
      }
      const eastStart=pos.length/3
      for(let j=-187;j<=-144;j++)for(let i=14;i<=22;i++){
        const h=ground?pierVertex(i,j,y0,ground)-y0:0
        pos.push(i,h,j);uv.push(i/7.2,j/7.2)
        if(i===22||j===-144)continue
        const a=eastStart+(j+187)*9+i-14,b=a+9
        idx.push(a,b,b+1,a,b+1,a+1)
      }
      const pavingGeo=new T.BufferGeometry()
      pavingGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      pavingGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      pavingGeo.setIndex(idx);pavingGeo.computeVertexNormals()
      const granite=new T.MeshStandardMaterial({map:stoneMap,roughness:.87})
      const plaza=new T.Mesh(pavingGeo,granite)
      plaza.receiveShadow=true;root.add(plaza)
      parent.addEventListener('removed',function clearStone(){
        parent.removeEventListener('removed',clearStone)
        pavingGeo.dispose();granite.dispose();stoneMap.dispose()
      })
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
      for(const p of rampLights){
        const light=new T.Mesh(plane,glass)
        light.rotation.y=Math.PI/2
        light.position.set(side,p.y,p.z)
        light.scale.set(4,p.h,1)
        light.userData.glass=true
        root.add(light)
      }
      for(const p of timeWindows){
        const opening=new T.Mesh(plane,glass)
        opening.rotation.y=Math.PI/2
        opening.position.set(-side,p.y,p.z)
        opening.scale.set(6.86,p.h,1)
        opening.userData.glass=true
        root.add(opening)
      }
      for(const z of windows){
        const pane=new T.Mesh(plane,glass)
        pane.rotation.y=-Math.PI/2
        pane.position.set(hall,1.55,z)
        pane.scale.set(3.48,2.94,1)
        root.add(pane)
      }
      // One texture per bake. Paint only when the selected view changes.
      const port=document.createElement('canvas')
      port.width=1536;port.height=768
      const brush=port.getContext('2d')
      const viewMap=new T.CanvasTexture(port)
      viewMap.colorSpace=T.SRGBColorSpace
      const view=new T.Mesh(plane,new T.MeshBasicMaterial({map:viewMap,toneMapped:false}))
      view.rotation.y=Math.PI;view.scale.set(5.54,2.77,1)
      view.position.set(projectionX,show+1.91,projectionZ-.115);root.add(view)
      const wash=new T.PointLight(0x87cbe0,15,5.4,2)
      wash.position.set(projectionX,show+2.05,projectionZ-.62);root.add(wash)
      const spot=new T.PointLight(0xffe6b4,9,3.8,2)
      spot.position.set(reliefX,show+2.76,pierZ);root.add(spot)
      let painted=-1
      function paintPort(i){
        if(painted===i)return
        painted=i
        const c=brush
        const sky=c.createLinearGradient(0,0,0,420)
        sky.addColorStop(0,['#213e54','#267ba0','#304376'][i])
        sky.addColorStop(1,['#d1c9ac','#ffe3a3','#fa9666'][i])
        c.fillStyle=sky;c.fillRect(0,0,1536,768)
        const disk=(x,y,r,color)=>{
          c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
        }
        disk(1150,160+i*39,72,'#ffe8a8')
        for(let n=0;n<3;n++){
          c.fillStyle=['#8fa9ad','#577989','#295262'][n]
          c.beginPath();c.moveTo(0,420)
          for(let x=0;x<=1536;x+=4){
            const y=277+n*47+32*Math.sin(x/91+n)+20*Math.sin(x/45+n)-104*Math.exp(-(((x-955)/85)**2))
            c.lineTo(x,y)
          }
          c.lineTo(1536,420);c.fill()
        }
        c.fillStyle=['#447082','#278da0','#305979'][i];c.fillRect(0,403,1536,365)
        for(let n=0;n<670;n++){
          const x=(n*919)%1536,y=408+(n*173)%359
          c.fillStyle=Math.abs(x-1150)<120?'#ffdf9066':'#c1efec55'
          c.fillRect(x,y,7+n%35,1+n%3)
        }
        const polygon=(color,...points)=>{
          c.beginPath();c.fillStyle=color
          for(const [x,y] of points)c.lineTo(x,y)
          c.closePath();c.fill()
        }
        polygon('#d7b685',[0,415],[480,447],[865,768],[0,768])
        polygon('#95876e',[419,473],[1272,487],[1172,525],[491,529])
        for(let n=0;n<18;n++){
          const x=n*26,h=42+n*57%123
          c.fillStyle=n%3?'#b07955':'#fff0c1';c.fillRect(x,440-h,24,h)
          c.fillStyle='#3e5157'
          for(let j=12;j<h;j+=18)c.fillRect(x+5,440-j,11,6)
        }
        if(i===0){
          for(let n=0;n<6;n++){
            c.fillStyle='#515861';c.fillRect(80+n*140,455+n*26,32,78+n*12)
          }
          polygon('#303d4b',[0,383],[955,546],[955,609],[0,452])
          polygon('#a9a296',[0,373],[955,536],[955,546],[0,383])
        }else{
          polygon('#e1eee8',[430,481],[589,407],[1070,418],[1236,492])
          for(let n=0;n<42;n++){
            const x=403+20*n,h=104*Math.sin(Math.PI*n/42)
            polygon('#fffce9',[x,444],[x+14,444],[x+66,437-h],[x+58,437-h])
            polygon('#4c808a',[x+112,468],[x+119,468],[x+91,443])
          }
          if(i===2){
            polygon('#ad5639',[0,534],[492,512],[722,768],[644,768],[470,544],[0,581])
            for(let j=0;j<8;j++){
              const x=52+j*65,y=639+j%3*36
              c.fillStyle='#23434d';c.fillRect(x-3,y,7,37)
              disk(x,y-7,8,'#23434d');disk(x+23,y+17,14,'#417867')
            }
          }
        }
        c.fillStyle='#102738';c.fillRect(0,0,710,100)
        c.fillStyle='#f9f0d1';c.font='bold 42px sans-serif'
        c.fillText('0'+(i+1)+'   /   '+chapters[i][0],38,66,630)
        wash.color.setHex([0x87cbe0,0x97e4db,0xffb184][i])
        viewMap.needsUpdate=true
      }
      paintPort(chapter)
      if(m)m.paintPort=paintPort
      parent.addEventListener('removed',function releasePort(){
        parent.removeEventListener('removed',releasePort)
        viewMap.dispose();view.material.dispose()
      })
      // Original diagram cards. Canvas X maps to local -Z when read
      // looking west from the inside lane. Only the display carries type.
      for(const {i,j,v,topic,title,tone,len} of timePanels){
        const paper=document.createElement('canvas')
        paper.width=2048;paper.height=320
        const pen=paper.getContext('2d')
        pen.fillStyle='#f1ece0';pen.fillRect(0,0,2048,320)
        pen.fillStyle=tone;pen.fillRect(0,0,620,320)
        pen.fillStyle='#ffffff';pen.font='bold 54px sans-serif'
        pen.fillText(topic,42,110,540)
        pen.font='38px sans-serif';pen.fillText(title,42,190,540)
        pen.fillStyle=tone;pen.fillRect(650,248,1360,4)
        for(let t=0;t<=40;t++){
          const a=656+t*33
          pen.fillRect(a,247,3,t%5?12:30)
        }
        pen.lineWidth=4;pen.strokeStyle=tone
        for(let t=0;t<8;t++){
          const x=755+t*163,y=129+30*Math.sin(t+j)
          pen.beginPath()
          if(i===0){
            pen.arc(x,y,9+6*t,0,2*Math.PI);pen.fill()
            pen.beginPath();pen.arc(x,y,22+6*t,0,2*Math.PI)
          }else if(i===1){
            pen.ellipse(x,y,35,64,.42*t,0,2*Math.PI)
            pen.moveTo(x+13,y);pen.arc(x,y,13,0,2*Math.PI)
          }else{
            for(let q=0;q<=20;q++)pen.lineTo(x-76+q*7.6,y+48*Math.sin(.23*q+t))
          }
          pen.stroke()
        }
        const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace
        const card=new T.Mesh(plane,new T.MeshStandardMaterial({map,roughness:.56}))
        card.rotation.order='YXZ';card.rotation.set(-Math.PI/2,Math.PI/2,0)
        card.position.set(timeX,show+.93,v);card.scale.set(len,1,1);root.add(card)
        const beam=new T.PointLight(0xfff2dc,11,5,2)
        beam.position.set(timeX,show+2.86,v);root.add(beam)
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
      for(const l of leaves.concat(sideEntries)){
        const leafWidth=l.portal?width:half
        const group=new T.Group()
        if(m)m.groups.push(group)
        group.visible=!m;group.position.set(l.x,0,track);root.add(group)
        panel(group,0,1.5,0,leafWidth-.07,2.9)
        for(const k of signs){
          for(const [x,y,w,h] of [[k*(leafWidth-.035)/2,1.5,.035,3],[0,1.5+k*1.475,leafWidth,.05]]){
            const bar=new T.Mesh(cube,trim)
            bar.scale.set(w,h,.072);bar.position.set(x,y,0);group.add(bar)
          }
        }
      }
      // Horta do Amanhã. School garden exchange, ABCMC p100.
      // Upright leek fans, paired basil leaves and lower mint groundcover.
      const foliage=new T.InstancedMesh(new T.OctahedronGeometry(1),
        new T.MeshStandardMaterial({color:0xffffff,roughness:.86}),herbs.length*9)
      const leaf=new T.Object3D()
      let count=0
      for(const [x,z,h] of herbs){
        const leek=z< -179,basil=z> -160,purple=z< -153&&basil
        const H=leek ? .46+h : basil ? .25+h : .15+h*.6
        const grow=(a,tilt,y,w,len,color)=>{
          leaf.rotation.set(0,-a,-tilt,'YXZ')
          const shift=len*Math.sin(tilt)
          leaf.position.set(x+shift*Math.cos(a),.48+y+len*Math.cos(tilt),z+shift*Math.sin(a))
          leaf.scale.set(w,len,w*1.65);leaf.updateMatrix()
          foliage.setMatrixAt(count,leaf.matrix)
          foliage.setColorAt(count++,new T.Color(color))
        }
        grow(0,0,0,.016,H/2,purple?0x643042:0x587136)
        for(let j=0;j<8;j++){
          const n=j>>1,a=n*1.57+(j%2)*Math.PI+z*2
          if(leek)grow(a,.23+n*.14,0,.022,H*(.52-.045*n),j%2?0x537d65:0x87a476)
          else grow(a,1.14-.08*n,H*(.13+n*.22),basil ? .052 : .045,.105-n*.009,
            purple?(j%2?0x74345d:0x532c4a):basil?(j%2?0x63862b:0x80a73f):(j%2?0x38945d:0x65aa6c))
        }
      }
      foliage.castShadow=true;root.add(foliage)
      for(const [x,z] of settings){
        const plate=new T.Mesh(new T.CylinderGeometry(.165,.129,.027,24),frame)
        plate.position.set(x,.804,z);root.add(plate)
      }
      for(const z of [-151.5,-179.5, rear+5,rear+11,rear+17]){
        const lamp=new T.PointLight(0xffdfaa,28,9,2)
        lamp.position.set(z> -182?12:0,z> -182?2.49:3.5,z);root.add(lamp)
      }
      // Original point field and luminous wall studies. No museum film.
      const darkSkin=new T.MeshStandardMaterial({color:0x18172a,roughness:.41,side:T.DoubleSide})
      const dome=new T.Mesh(new T.SphereGeometry(1,64,24,0,2*Math.PI,0,Math.PI/2),darkSkin)
      dome.scale.set(rx,7.96,rz);dome.position.set(0,show+3,cz);root.add(dome)
      const dots=[]
      for(let i=0;i<1800;i++){
        const a=i*2.399963,h=((i*617)%1801)/1801,r=Math.sqrt(1-h*h)
        dots.push((rx-.11)*r*Math.cos(a),show+3+(7.96-.13)*h,cz+(rz-.11)*r*Math.sin(a))
      }
      const stars=new T.BufferGeometry()
      stars.setAttribute('position',new T.Float32BufferAttribute(dots,3))
      root.add(new T.Points(stars,new T.PointsMaterial({size:.046,color:0xaadaff})))
      for(const [z,h,col] of [[cz,show+3,0x6889ff],[-116,show+4,0x86dba1],[-142,show+4,0xff9764]]){
        const accent=new T.PointLight(col,32,10,2)
        accent.position.set(0,h,z);root.add(accent)
      }
      const glow=new T.MeshBasicMaterial({color:0x9adaff})
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9
        const lens=new T.Mesh(cube,glow)
        lens.scale.set(.26,.11,.22);lens.position.set(5.9*Math.cos(a),show+3.3,cz+8.7*Math.sin(a));root.add(lens)
      }
      for(const [i,z] of cubeList.entries()){
        const canvas=document.createElement('canvas')
        canvas.width=canvas.height=512
        const c=canvas.getContext('2d')
        c.fillStyle='#151b28';c.fillRect(0,0,512,512)
        for(let j=0;j<64;j++){
          const x=j%8*64,v=Math.floor(j/8)*64
          c.fillStyle='hsl('+(185-65*i+Math.sin(j*2)*19)+',55%,'+(30+j*31%38)+'%)'
          c.fillRect(x+2,v+2,60,60)
          c.strokeStyle='#ffffff86';c.beginPath()
          for(let k=0;k<18;k++)c.lineTo(x+4+3*k,v+32+20*Math.sin(j+k*(i+1)*.3))
          c.stroke()
        }
        const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
        const skin=new T.MeshBasicMaterial({map,side:T.DoubleSide})
        for(const k of signs)for(const r of [3.369,3.511]){
          const m=new T.Mesh(plane,skin);m.rotation.y=Math.PI/2
          m.position.set(k*r,show+3.45,z);m.scale.set(6.73,6.73,1);root.add(m)
        }
      }
      for(const [index,l] of lifts.entries()){
        const rig=m?.rigs[index]??{}
        const car=rig.car=new T.Group()
        car.position.set(l.x,l.y,l.z);root.add(car)
        for(const [h,d] of [[-.07,.14],[2.3,.12]]){
          const m=new T.Mesh(cube,frame);m.scale.set(2.4,d,2.4);m.position.y=h;car.add(m)
        }
        rig.bars=l.gates.map(g=>Array.from({length:4},(_,i)=>{
          const bar=new T.Mesh(cube,trim)
          bar.scale.set(1.4,.57,.02);bar.position.set(l.x,g.y+.285+.57*i+g.open*(2.28-.57*i),l.z+1.25+(i-1.5)*.023);root.add(bar)
          return bar
        }))
      }
      // Single 4 m LED surface and three taut support cables to the ceiling.
      const globe=new T.Mesh(new T.SphereGeometry(2,64,40),
        new T.MeshBasicMaterial({map:earthScreen(T),toneMapped:false}))
      globe.name=sphereId
      globe.position.set(0,globeY,globeZ)
      root.add(globe)
      if(m)m.ball=globe
      const ribs=rails.slice(),fanOutline=new T.Shape()
      if(ground)arrivalRuns(y0,ground,cache,(x,j,a,b)=>{
        const y=a-y0,h=b-y0
        for(const dy of [.23,1.07])ribs.push([[x,y+dy,j],[x,h+dy,j+1],.052,metal])
        for(let t=1;t<5;t++){
          const u=t/5,v=y+(h-y)*u
          ribs.push([[x,v+.23,j+u],[x,v+1.07,j+u],.024,metal])
        }
        const post=(z,v)=>{
          ribs.push([[x,v,z],[x,v+1.10,z],.06,metal])
          ribs.push([[x-.14,v+.026,z],[x+.14,v+.026,z],.052,metal])
          ribs.push([[x,v+.89,z],[x,v+1.03,z],.071,white])
        }
        post(j,y)
        if(j===8)post(9,h)
      })
      // Praça Mauá. Direction boards sit on existing divider axes and
      // leave the full-width cross aisle behind the rail ends.
      const wayfinding=[]
      function directions(x,y,z,w,h,paint){
        const surface=document.createElement('canvas')
        surface.width=h>w?384:1024;surface.height=h>w?1024:192
        const pen=surface.getContext('2d')
        pen.textAlign='center';pen.textBaseline='middle'
        paint(pen,surface.width,surface.height)
        const map=new T.CanvasTexture(surface)
        map.colorSpace=T.SRGBColorSpace
        const face=new T.MeshStandardMaterial({map,roughness:.68})
        const panelFace=new T.Mesh(plane,face)
        panelFace.scale.set(w,h,1);panelFace.position.set(x,y,z)
        root.add(panelFace);wayfinding.push(face,map)
      }
      const marine=new T.MeshStandardMaterial({color:0x153e4e,roughness:.62})
      wayfinding.push(marine)
      if(ground)for(const k of signs){
        const x=3*k,h=corner(x,8,y0,ground,cache)-y0
        const board=new T.Mesh(cube,marine)
        board.scale.set(.92,2.42,.22);board.position.set(x,h+1.21,8)
        board.castShadow=true;root.add(board)
        directions(x,h+1.21,8.114,.91,2.41,(p,w,d)=>{
          p.fillStyle='#153e4e';p.fillRect(0,0,w,d)
          p.fillStyle='#83ddd4';p.fillRect(0,0,w,20)
          p.font='bold 37px sans-serif';p.fillStyle='#fbf9e9'
          p.fillText('MUSEU DO',192,88);p.fillText('AMANHÃ',192,135)
          for(const [j,word,dir] of [[0,k<0?'Eventos':'Ingressos',k],[1,'Com ingresso',-k]]){
            const v=252+335*j
            p.fillStyle='#83ddd4';p.fillRect(32,v-48,320,4)
            p.fillStyle='#fbf9e9';p.font='bold 49px sans-serif'
            p.fillText(word,192,v+20,336)
            p.save();p.translate(192,v+150);p.scale(dir,1)
            p.strokeStyle='#83ddd4';p.lineWidth=17
            p.beginPath();p.moveTo(-70,0);p.lineTo(70,0)
            p.moveTo(10,-60);p.lineTo(70,0);p.lineTo(10,60);p.stroke();p.restore()
          }
        })
      }
      for(const [x,w,z,word] of portals){
        directions(x,3.26,z+.005,w-.03,.41,(p,W,H)=>{
          p.fillStyle='#153e4e';p.fillRect(0,0,W,H)
          p.fillStyle='#f7f6ef';p.font='bold 112px sans-serif'
          p.fillText(word,W/2,H/2,818)
          p.fillStyle='#83ddd4'
          for(const u of [32,W-88]){
            p.beginPath();p.moveTo(u,80);p.lineTo(u+56,80)
            p.lineTo(u+28,117);p.fill()
          }
        })
      }
      parent.addEventListener('removed',function clearDirections(){
        parent.removeEventListener('removed',clearDirections)
        for(const part of wayfinding)part.dispose()
      })
      fanOutline.moveTo(-fan,14)
      for(let n=1;n<mouth.length;n++){
        const [x,y,z]=mouth[n-1],[u,h,v]=mouth[n]
        const a=pt(x,entryH,z),b=pt(u,entryH,v),c=pt(u,h,v),d=pt(x,y,z)
        quad(a,b,c,d,white)
        quad(pt(x,entryH,.10),pt(u,entryH,.10),b,a,'#c8d0cd')
        const inner=(n<=5||n>37) ? .10 : -.10
        quad(d,c,pt(u,h,inner),pt(x,y,inner),'#e2e6e3')
        if(n===1)quad(a,d,pt(x,y,.10),pt(x,entryH,.10),white)
        if(n===mouth.length-1)quad(b,pt(u,entryH,.10),pt(u,h,.10),c,white)
        // Only the arc has an indoor face. Side piers are already boxes.
        if(n<=5||n>37)continue
        quad(pt(x,y,-.10),pt(u,h,-.10),pt(u,entryH,-.10),pt(x,entryH,-.10),white)
        fanOutline.lineTo(u,h)
      }
      for(let n=5;n<=37;n+=2){
        const [x,h]=mouth[n]
        ribs.push([[0,14,-.08],[x,h,-.08],.14,white])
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
      // MDA, Instituto de Engenharia (2015), IBRACON (2016). Preserve
      // the registered envelope. The two cantilevers have different runs.
      const zSouth=levels.at(-1),zNorth=levels[0]
      const reach=z=>Math.min(1,Math.max(0,z/zSouth,(z-rear)/(zNorth-rear)))
      const beam=(a,b,w,col=white)=>{
        const len=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
        if(Number.isFinite(len)&&len>.05)ribs.push([a,b,w,col])
      }
      // A dropped longitudinal chord on each side of the fan window.
      // Diagonals converge towards the noses, leaving clear space below.
      function prow(start,end,n){
        const stations=[]
        for(let i=0;i<=n;i++){
          const f=i/n,z=start+(end-start)*f
          const edges=span(z)
          stations.push(edges.map(x=>{
            const spine=[x*.16,ridge(z)-.62,z]
            const knuckle=[x*.62,14.1-2.54*Math.sin(f*Math.PI)-.58*(1-f),z]
            const tip=[x*.994,14.02,z]
            return {spine,knuckle,tip}
          }))
        }
        for(let i=0;i<n;i++)for(let k=0;k<2;k++){
          const a=stations[i][k],b=stations[i+1][k]
          const w=.56-.22*i/n
          beam(a.spine,b.spine,w)
          beam(a.knuckle,b.knuckle,w)
          beam(a.tip,b.tip,.36)
          beam(a.knuckle,b.spine,.29)
          beam(a.knuckle,b.tip,.25)
          beam(a.spine,a.knuckle,.29)
          beam(a.knuckle,a.tip,.22)
          if(!k)beam(a.spine,stations[i][1].spine,.32)
        }
      }
      prow(.62,zSouth,18)
      prow(rear-.62,zNorth,11)
      for(let z=rear+2;z<0;z+=5){
        for(const x of span(z))beam([0,ridge(z)-.23,z],[x,14.04,z],.48)
      }
      // Static deployed state of the documented 24 roof wings and
      // 12 per facade. A single transverse sample controls each blade,
      // its pivot and its photovoltaic face. No per-frame sun simulation.
      const spars=[],collectors=[]
      const axisSpacing=(zSouth-zNorth)/12,shoreSpacing=-rear/12
      const matrixFor=(x,y,z,a,length,height,width)=>{
        const M=new T.Matrix4().makeRotationZ(a)
        M.scale(new T.Vector3(length,height,width))
        return M.setPosition(x,y,z)
      }
      function blade(x,y,z,X,Y,w,pv){
        const d=Math.hypot(X-x,Y-y)
        if(!(d>1.5&&Number.isFinite(d)))return
        const a=Math.atan((Y-y)/(X-x)),midX=(x+X)*.5,midY=(y+Y)*.5
        spars.push(matrixFor(midX,midY,z,a,d,.16,w))
        if(pv){
          // Lift the cell face along the blade normal to keep a white rim.
          collectors.push(matrixFor(midX-.086*Math.sin(a),midY+.086*Math.cos(a),
            z,a,d*.91,.014,w*.71))
        }
      }
      for(let module=0;module<12;module++){
        const centre=zNorth+(module+.5)*axisSpacing
        for(let j=0;j<30;j++){
          const z=centre+((j+.5)/30-.5)*(axisSpacing-.32)
          const edges=span(z)
          const spread=Math.sin((j+.5)*Math.PI/30)
          for(const k of signs){
            const width=Math.abs(edges[k>0?1:0])
            if(!Number.isFinite(width))continue
            const run=Math.min(23,Math.max(2.1,width*(.83+.16*spread)))
            const lift=(1-reach(z))*(1.45+1.8*spread)
            blade(k*.42,ridge(z)+.3,z,k*(run+.42),ridge(z)+.38+lift,.67,true)
          }
        }
        for(const k of signs){
          const a=zNorth+module*axisSpacing,b=a+axisSpacing
          beam([k*.42,ridge(a)+.26,a],[k*.42,ridge(b)+.26,b],.31)
          // Side spindles run just outside the bay uprights. The open
          // angle clears the verandah, garden and both east thresholds.
          const low=rear+module*shoreSpacing,high=low+shoreSpacing
          const pivot=k*(side+.61)
          beam([pivot,14.37,low],[pivot,14.37,high],.34)
          const count=27+module%2
          for(let j=0;j<count;j++){
            const u=(j+.5)/count,z=low+.16+(shoreSpacing-.32)*u
            const fan=Math.sin(Math.PI*u)
            const flare=2.12+2.88*fan
            const bottom=9.45-4.1*fan
            blade(pivot,14.34,z,pivot+k*flare,bottom,.46,false)
          }
          for(const u of [.12,.88]){
            const z=low+u*shoreSpacing
            beam([k*(side+.12),12.44,z],[pivot,14.31,z],.18)
          }
        }
      }
      // Draw the complete comb in two instanced batches in addition to
      // the existing rib batches. The cell grid is generated locally.
      const cellCanvas=document.createElement('canvas')
      cellCanvas.width=256;cellCanvas.height=32
      const cellInk=cellCanvas.getContext('2d')
      cellInk.fillStyle='#afc4cb';cellInk.fillRect(0,0,256,32)
      for(let j=0;j<8;j++){
        cellInk.fillStyle=j%2?'#294a60':'#32576b'
        cellInk.fillRect(32*j+1,1,30,30)
        cellInk.fillStyle='#668da3'
        for(let t=1;t<5;t++)cellInk.fillRect(32*j+6*t,1,.7,30)
      }
      const cells=new T.CanvasTexture(cellCanvas)
      cells.colorSpace=T.SRGBColorSpace
      const solar=new T.MeshStandardMaterial({map:cells,metalness:.26,roughness:.48})
      for(const [mats,mat] of [[spars,frame],[collectors,solar]]){
        const batch=new T.InstancedMesh(cube,mat,mats.length)
        mats.forEach((m,i)=>batch.setMatrixAt(i,m))
        batch.castShadow=mat===frame;batch.receiveShadow=true
        root.add(batch)
      }
      parent.addEventListener('removed',function releaseSolar(){
        parent.removeEventListener('removed',releaseSolar)
        cells.dispose();solar.dispose()
      })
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
      if(offset)for(const [x,z,a,h=0] of seats){
        const [u,v]=world(x,z)
        m.benches.push(new T.Matrix4().makeRotationY(yaw+a).setPosition(u,y0+h,v))
      }
      for(const [x,y,z] of lamps){
        if(z<back||y>10&&!(x===3&&z===-11||x===-3&&z===-32))continue
        const light=new T.PointLight(0xfff1da,y>6?95:20,y>6?18:8,2)
        light.position.set(x,y-.085,z);root.add(light)
      }
      if(m){m.ready=true;accept(m)}
      return true
    }
  }
}

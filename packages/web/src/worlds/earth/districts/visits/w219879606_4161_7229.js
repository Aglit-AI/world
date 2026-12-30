// Hotel Villas Arqueológicas, Chichén Itzá. © OpenStreetMap contributors ways 219879606, 353667021.
// Two floors, 42 standard keys and family suite. Interior distribution and service uses inferred.
const id='w219879606',name='Hotel Villas Arqueológicas',owner=4161,lat=20.6765401,lon=-88.5666053,angle=.117
const H=.38,U=3.87,high=8.26,entry=3.2,round=false
const anchors=[[0,0],[0,6.97],[7.73,6.97],[7.71,41.26],[-.01,41.26],[-.01,47.1],[-34.09,47.09],[-34.09,38.2],[-1.33,38.21],[-1.33,7.42],[-36.45,7.41],[-36.46,32.95],[-38.61,32.94],[-38.61,37.1],[-57.18,37.1],[-57.18,34.43],[-60.49,34.42],[-60.48,14.81],[-55.75,14.81],[-55.76,26.63],[-45.81,26.64],[-45.8,7.67],[-47.86,7.67],[-47.86,-24.69],[-57.35,-24.7],[-57.34,-34.51],[-52.64,-34.51],[-52.64,-36.54],[-43.91,-36.53],[-43.92,-32.57],[-37.9,-32.57],[-37.9,-.01]]
// Origin at exterior corner, length, depth, facing in quarter turns.
const wings=[[-35,0,35,7.4,0],[7.72,7.4,30.8,9.04,1],[0,47.1,34.1,8.9,2]]
function wingPoint([x,z,,,q],u,v){return q===0?[x+u,z+v]:q===1?[x-v,z+u]:[x-u,z-v]}
const layout=[0,1].map(f=>{
  const rooms=[],doors=[[f?-26:-33.55,10.68,0,1.87]]
  const r=v=>Math.round(v*10000)/10000
  for(const [j,g] of wings.entries()){
    const [,,L,D,q]=g,w=L/7
    const room=(n,a,b,c,d)=>{
      const [x,z]=wingPoint(g,a,b),[u,v]=wingPoint(g,c,d)
      rooms.push([n,...[Math.min(x,u),Math.min(z,v),Math.abs(u-x),Math.abs(v-z)].map(r)])
    }
    for(let i=0;i<7;i++){
      const key=101+100*f+7*j+i
      room('Habitación '+key,i*w,2.04,(i+1)*w,D)
      room('Baño '+key,i*w,0,(i+1)*w,2.04)
      for(const z of [D,2.04])doors.push([...wingPoint(g,(i+.5)*w,z).map(r),q===1?0:1.22,q===1?1.22:0])
    }
  }
  rooms.push(['Corredor norte',-38,7.4,36.68,2.36],['Corredor este',-3.68,9.76,2.36,26.08],['Corredor sur',-34.1,35.84,32.78,2.36],['Escalera del patio',-33.6,9.76,9.6,1.9])
  if(f){
    rooms.push(['Ropería',-40,0,5,7.4])
    doors.push([-36.54,7.4,1.42,0])
  }else{
    rooms.push(['Recepción',-48,0,13,7.4],['Suite familiar',-48,-6,10,6],['Baño familiar',-48,-8,10,2],
      ['Restaurante',-48,-25,10,17],['Cocina',-48,-34.5,10,9.5],['Despensa',-57.35,-34.5,9.35,4.8],['Comedor del personal',-57.35,-29.7,9.35,4.7],
      ['Biblioteca',-45.8,7.4,9.35,8.6],['Sala de billar',-45.8,16,9.35,10.6],
      ['Bar del jardín',-55.75,26.6,17.14,10.5],['Lavandería',-60.49,14.81,4.74,11.79],['Almacén',-60.49,26.6,4.74,7.83],
      ['Patio de servicio',-55.75,14.81,9.95,11.79],['Alberca',-18.53,27,10.19,6.98],['Alberca',-12.36,21.18,4.02,5.82],['Jardín central',-36.45,9.76,32.77,26.08])
    doors.push([-48,3.7,0,3.2],[-36.5,7.4,2.7,0],[-42.8,7.4,2,0],[-43,0,1.75,0],[-43,-6,1.45,0],[-48,-14,0,2.5],[-43,-25,1.65,0],[-48,-32,0,1.6],[-48,-27.4,0,1.6],[-41,16,1.8,0],[-36.45,20.6,0,2.4],[-38.61,31,0,2.6],[-45.8,20,0,1.6],[-55.75,19,0,1.6],[-55.75,30,0,1.6],[-50,26.6,2,0])
  }
  return [f?'1':'G',f?'Planta alta':'Planta baja',f?U:H,rooms,doors]
})
const stone=['#d19673','#bd7750','#ad714d','#c98760']
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==7229)return
  const k=frame.span/2288.338860893
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||r.length<20||!r.every(p=>anchors.some(([a,b])=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.82
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(-63.6,3.7)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle-Math.PI/2,width:entry,length:7,primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  for(const plan of plans){
    const [x,z]=plan.doors[0]
    plan.features.push({kind:'stairs',name:plan.floorLabel,id:id+'-'+plan.id,x,z,
      connectionId:id+'-stairs',to:plans.filter(p=>p!==plan).map(p=>p.id)})
  }
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(dy<p.y-.39||dy>p.y+3.8)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(x< -66||x>11||z< -37||z>50)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(x>=-33.6&&x<=-26.94&&abs(z-10.71)<.95)return state.Y+H+(U-H)*(x+33.6)/6.66
    let best
    for(const f of state.walk){
      const t=f(x,z,y)
      if(t!=null&&abs(y-t)<1.12&&(best==null||abs(y-t)<abs(y-best)))best=t
    }
    if(best!=null)return state.Y+best
  }
  Object.assign(h,handmade,{name,height:high,shape:'flat',unknown:false,pitched:false,levels:plans.length,
    fittings:null,colour:'#ac9c82',tile:'#b4a892',campusArt:{id,entryId:door.id,door,plans,mapAt,walkAt,
      splitContact:()=>true,wall(){},drawElevation(){return true},blockedAt:()=>false,
      roof(b){if(Array.isArray(b.faces))b.faces.length=0
        return {clipped:true,height:()=>b.base-8,contactBounds:{underside:b.base-8.1,top:b.base-8}}},
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    return x>=-61&&x<=8&&z>=-.5&&z<47.5||x>=-58&&x< -37&&z<0&&z> -35||x>=-69&&x< -60&&abs(z-3.7)<3.8
  }
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b,...rest)=>clear(a,b)||prior?.call(data.mask,a,b,...rest)
  }
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    return !(x< -57&&x> -74&&abs(z-3.7)<4.4)
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-60.47,7.73,-47.08,0],[-57.33,-38.02,0,34.48]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(-63.6,3.7)),walk=[]
  if(offset)Object.assign(state,{ground,Y,walk,offset})
  let seed=Number(id.slice(1))
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=(a=stone)=>a[Math.floor(rnd()*a.length)]
  const old=['#877968','#a09178','#716b5c','#8f856e','#afa089','#978465']
  const light='#dbceb3',shadow='#665948',joint='#786c59'
  const P=(x,y,z)=>{const [a,b]=world(x,z);return [a,Y+y,b]}
  function block(x,y,z,w,h,d,color,t=0){box(...P(x,y,z),w*k,h,d*k,-angle-t,color)}
  function hit(x,z,w,d,lo,hi,t=0,extra={}){
    if(!store||!offset)return
    const [a,b]=world(x,z)
    store.add(solid(a+offset.x,b+offset.z,w*k/2,d*k/2,-angle-t,Y+lo+offset.y,Y+hi+offset.y,'smooth',{noGrip:true,...extra}))
  }
  function deck(x,z,w,d,h,bottom,color){
    block(x,(bottom+h)/2,z,w,h-bottom,d,color)
    hit(x,z,w,d,bottom,h)
    walk.push((a,b)=>abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null)
  }
  function stairs(t,x,z,from,to,w,lo,hi,count,cheeks=0){
    const c=cos(t),s=sin(t),length=from-to
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const level=v=>lo+(hi-lo)*min(1,max(0,(from-v)/length))
    const slope=(a,b)=>level((b-z)*c-(a-x)*s)
    const mid=(from+to)/2
    hit(...at(0,mid),w,length,lo-.28,hi,t,{stair:true,sampleTop:(a,b)=>Y+offset.y+slope(...local(a-offset.x,b-offset.z))})
    walk.push((a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      return abs(u)<=w/2&&v<=from&&v>=to?level(v):null
    })
    for(let i=0;i<count;i++){
      const run=length/count,v=from-(i+.5)*run,y=lo+(hi-lo)*(i+1)/count
      const [a,b]=at(0,v)
      block(a,(lo+y)/2-.15,b,w,y-lo+.3,run+.006,pick(),t)
      const [u,r]=at(0,v+run*.44)
      block(u,y-.048,r,w+.02,.078,.075,light,t)
      if(cheeks)for(const sign of sides){
        const [cx,cz]=at(sign*(w+cheeks)/2,v)
        if(lo===0)hit(cx,cz,cheeks,run+.015,lo-.275,y+.275,t)
        block(cx,(lo+y)/2,cz,cheeks,y-lo+.55,run+.015,pick(old),t)
      }
    }
  }
  function courses(x,z,w,d,lo,hi,rows,wear=0){
    for(let f=0;f<4;f++){
      const t=f*PI/2,c=cos(t),s=sin(t),len=f%2?d:w,b=(f%2?w:d)/2
      for(let j=0;j<rows;j++){
        const rh=(hi-lo)/rows
        let u=-len/2
        while(u<len/2-.02){
          let end=min(len/2,u+.37+rnd()*.86)
          if(len/2-end<.23)end=len/2
          const p=(end+u)/2,v=b+.016+rnd()*.03
          if(rnd()>=wear)block(x+c*p-s*v,lo+rh*(j+.5),z+s*p+c*v,end-u-.015,rh-.019,.097,pick(rnd()<.21?old:stone),t)
          u=end
        }
      }
    }
  }
  function path(points){
    pave(points.map(p=>{const [x,z]=world(...p);return [x,ground(x,z)+.042,z]}),.042,'#c3b294',ground,tri,0,2.3)
  }
  const clay='#b65532',rose='#b75a44',peach='#dd8d68',cream='#ffe3b2',tile='#aa513a',white='#fff4d9',wood='#663621',dark='#402820',green='#226859',aqua='#2bb7be'
  const accents=[green,'#bc422f','#174f73','#cd8325','#6b3858']
  const panel=(a,b,c,d,col)=>{quad(a,b,c,d,col);quad(d,c,b,a,col)}
  function solidBox(x,z,w,d,y,h,col){
    block(x,y+h/2,z,w,h,d,col)
    hit(x,z,w,d,y,y+h)
  }
  function part(x,z,w,d,y=H,h=3.28,col=peach){
    solidBox(x,z,w,d,y,h,col)
    block(x,y+.122,z,w+.021,.243,d+.021,rose)
  }
  function opening(a,b,line,c,w,vertical=false,y=H,col=peach){
    const piece=(u,v,h,k)=>{if(v-u>.01)part(vertical?line:(u+v)/2,vertical?(u+v)/2:line,vertical?.18:v-u,vertical?v-u:.18,y+h,k,col)}
    piece(a,c-w/2,0,3.28);piece(c+w/2,b,0,3.28);piece(c-w/2,c+w/2,2.42,.86)
    for(const s of sides)block(vertical?line:c+s*w/2,y+1.2,vertical?c+s*w/2:line,vertical?.255:.085,2.4,vertical?.085:.255,wood)
  }
  // West entrance onto a level courtyard, with a separate service court.
  deck(-26.37,23.55,68.24,47.1,H,-9,'#cc835d')
  deck(-47.675,-17.25,19.35,34.5,H,-9,'#c58562')
  stairs(Math.PI/2,0,3.7,63.6,60.49,3.22,0,H,4,.23)
  path([[-68,1.8],[-63.6,2.09],[-63.6,5.31],[-68,5.57]])
  const strip=(x,z,w,d,col,y=H)=>block(x,y+.018,z,w,.034,d,col)
  strip(-54.22,3.7,12.5,4.24,'#e1ae7c')
  strip(-49.37,-12.5,15.53,24.88,'#d4a371')
  for(let i=0;i<20;i++){
    for(const s of sides)strip(-59.96+i*.60,3.7+s*1.712,.492,.39,i%2?tile:cream,H+.026)
  }
  // The three bedroom blocks and perimeter balconies.
  for(const [j,g] of wings.entries()){
    const [,,L,D,q]=g,w=L/7
    const rect=(u,v,a,b)=>{const [x,z]=wingPoint(g,u,v);return [x,z,q===1?b:a,q===1?a:b]}
    deck(...rect(L/2,D/2,L,D),U,U-.21,'#e2a278')
    solidBox(...rect(L/2,D/2,L+.38,D+.39),U+3.28,.235,cream)
    const ridge=U+4.71
    const roof=(u,v,dy=0)=>P(wingPoint(g,u,v)[0],ridge-1.23*abs(v-D/2)/(D/2+.41)+dy,wingPoint(g,u,v)[1])
    for(const v of [-.41,D+.41]){
      panel(roof(-.32,v),roof(L+.32,v),roof(L+.32,D/2),roof(-.32,D/2),tile)
      for(let i=0;i<=L*3;i++){
        const a=i/3
        panel(roof(a,v,.03),roof(a+.061,v,.087),roof(a+.061,D/2,.087),roof(a,D/2,.03),'#df784e')
      }
    }
    for(const y of [H,U]){
      const B=(u,h,v,a,b,d,col)=>{const [x,z,p,r]=rect(u,v,a,d);block(x,y+h,z,p,b,r,col)}
      const S=(u,v,a,b,l,h,col)=>solidBox(...rect(u,v,a,b),y+l,h,col)
      const color=y===H?rose:peach
      S(L/2,.077,L,.154,0,3.28,cream)
      for(let n=0;n<=7;n++)S(n*w,D/2,.158,D,0,3.28,cream)
      for(let n=0;n<7;n++){
        const u=(n+.5)*w,accent=accents[(n+j*2+(y===U?3:0))%5]
        for(const z of [2.04,D]){
          const len=(w-1.22)/2
          for(const s of sides)S(u+s*(.61+len/2),z,len,.146,0,3.28,z===D?color:white)
          S(u,z,1.22,.146,2.36,.92,color)
          for(const s of sides)B(u+s*.622,1.18,z,.085,2.36,.252,wood)
          B(u,2.415,z,1.4,.148,.26,wood)
        }
        // Shuttered windows, clay sills and glazed transoms.
        for(const s of sides){
          const x=u+s*(w*.25+.31)
          B(x,1.666,D+.104,.947,1.202,.08,wood)
          B(x,1.662,D+.156,.788,1.076,.04,green)
          for(let i=0;i<7;i++)B(x,1.247+i*.14,D+.195,.759,.044,.038,'#438375')
          B(x,1.046,D+.19,1.078,.11,.29,cream)
        }
        B(u,2.675,D+.109,.516,.206,.09,cream)
        B(u,2.674,D+.162,.192,.12,.031,accent)
        for(const s of sides){
          const a=s<0?1.417:.973,x=u+s*(w/2-a/2-.157),z=3.66
          S(x,z,a,2.076,0,.397,wood)
          B(x,.487,z,a+.015,.18,2.06,white)
          B(x,.596,z+.59,a+.038,.065,.656,accent)
          B(x,.653,z-.677,a*.799,.16,.4,cream)
          B(x,.69,z-1.082,a+.054,1.126,.117,wood)
          B(x,1.477,2.165,.58,.462,.052,accent)
          B(x,1.477,2.201,.214,.211,.046,cream)
        }
        S(u-w*.5+.598,.731,.89,1.126,0,.346,white)
        B(u-w*.5+.59,1.423,.167,.97,1.15,.081,'#89bdc6')
        S(u+w*.5-.48,.987,.73,1.169,0,.818,wood)
        B(u+w*.5-.481,.879,.966,.755,.121,1.207,white)
        B(u+w*.5-.481,.938,.966,.451,.024,.551,aqua)
        B(u,.018,1.03,w-.18,.034,1.83,'#daa677')
        B(u,.022,D-.694,.89,.028,.576,accent)
      }
      // Arches across the shaded walk. Each reveal curves in eleven voussoirs.
      const v=D+2.11
      for(let i=0;i<=7;i++){
        if(j===0&&i===7||j===2&&i===0)continue
        const a=i*w
        S(a,v,.33,.35,0,3.32,color)
        B(a,.212,v,.499,.424,.507,cream)
        B(a,2.222,v,.472,.137,.457,cream)
      }
      for(let i=0;i<7;i++){
        const u=(i+.5)*w
        for(let m=0;m<13;m++){
          const h=2.208+.786*Math.sqrt(1-((m-6)/6.55)**2)
          B(u+(m-6)*w/13,(3.321+h)/2,v,w/13+.005,3.321-h,.311,color)
          B(u+(m-6)*w/13,h,v,w/13+.011,.107,.352,cream)
        }
        if(y===U&&!(j===0&&i===1)){
          // Corner connections stay clear where walks meet.
          const cut=j===0&&i===6||j===1&&(i===0||i===6)||j===2&&i===0
          if(!cut){
            S(u,v,w,.119,.836,.102,wood)
            for(let m=0;m<11;m++)B(u+(m-5)*w/11,.445,v,.061,.85,.061,wood)
          }
        }
      }
    }
  }
  deck(-19.66,8.58,36.68,2.36,U,U-.21,tile)
  deck(-2.5,22.8,2.36,26.08,U,U-.21,tile)
  deck(-17.71,37.02,32.78,2.36,U,U-.21,tile)
  deck(-25.47,10.71,2.94,1.9,U,U-.21,tile)
  stairs(PI/2,0,10.71,33.6,26.94,1.9,H,U,20,.08)
  solidBox(-25.47,11.62,2.94,.12,U,.93,rose)
  solidBox(-24.063,10.71,.124,1.9,U,.93,rose)
  solidBox(-34.08,37.02,.14,2.36,U,.93,rose)
  // Main wing from the street through the lobby to the pool.
  opening(0,7.4,-47.91,3.7,3.2,true)
  opening(-48,-35,0,-43,1.75)
  opening(-45.8,-37.93,7.4,-42.8,2)
  part(-37.91,7.4,.16,.2,H,3.28,rose)
  deck(-37.5,3.7,5,7.4,U,U-.21,clay)
  opening(-40,-35,7.4,-36.54,1.42,false,U)
  part(-39.91,3.7,.18,7.4,U)
  part(-37.5,.1,5,.2,U)
  part(-37.58,1.12,4.14,.95,U,1.46,wood)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)
    block(-39.12+i*.741,U+1.554+j*.154,1.12,.604,.137,.576,j%2?cream:white)
  solidBox(-37.5,3.7,5.32,7.76,U+3.28,.25,cream)
  solidBox(-39,1.825,4.13,.781,H,1.04,wood)
  block(-39,H+1.114,1.825,4.31,.157,.949,cream)
  for(let i=0;i<11;i++)block(-40.816+i*.361,H+.587,2.242,.25,.663,.043,i%3?green:tile)
  block(-39,H+1.391,1.833,.67,.429,.067,dark)
  for(let j=0;j<5;j++)for(let i=0;i<9;i++)
    block(-40.87+i*.393,H+1.081+j*.288,.123,.354,.257,.142,wood)
  for(const x of [-46.86,-39.31]){
    part(x,6.414,1.244,.66,H,.58,green)
    block(x,H+.77,6.743,1.263,.442,.123,wood)
  }
  // Arched street canopy, pink pilasters and a tiled parapet.
  solidBox(-50.06,3.7,4.98,6.203,H+3.18,.237,cream)
  for(const z of [1.02,6.38]){
    part(-52.11,z,.49,.49,H,3.18,rose)
    block(-52.11,H+.231,z,.71,.462,.71,cream)
    block(-52.11,H+2.324,z,.688,.17,.682,cream)
    for(let i=0;i<7;i++)block(-52.113,H+2.578+i*.092,z+(z<3?1:-1)*i*.163,.524,.21,.459,peach)
    for(let i=0;i<7;i++)strip(-59.31+i*.953,z,.89,.318,cream)
  }
  block(-52.517,H+3.242,3.7,.227,.575,6.34,rose)
  block(-52.543,H+3.59,3.7,.364,.158,6.66,tile)
  // North annex with family suite, dining hall, kitchen and staff rooms.
  for(const z of [-6,-25])opening(-48,-38,z,-43,1.55)
  part(-43,-8,10,.18)
  part(-38.09,-17.25,.18,34.5)
  part(-47.91,-4,.18,8)
  opening(-25,-8,-47.91,-14,2.5,true)
  opening(-34.5,-29.7,-48,-32,1.6,true)
  opening(-29.7,-25,-48,-27.4,1.6,true)
  part(-47.65,-34.41,19.4,.18)
  part(-57.26,-29.75,.18,9.5)
  for(const z of [-29.7,-25])part(-52.675,z,9.35,.18)
  for(let i=0;i<3;i++){
    const x=[-46.76,-45.13,-39.68][i],w=i===2?1.86:1.24
    solidBox(x,-4.523,w,2.17,H,.447,wood)
    block(x,H+.524,-4.523,w,.155,2.18,white)
    block(x,H+.626,-3.891,w,.067,.633,accents[i])
    block(x,H+.68,-5.269,w-.167,.177,.461,cream)
  }
  solidBox(-45.73,-7.16,2.89,1.141,H,.443,white)
  solidBox(-39.34,-7,1.62,1.01,H,.848,green)
  solidBox(-40.99,-29.78,1.28,6.44,H,.889,wood)
  for(let i=0;i<6;i++)block(-40.962,H+.956,-32.33+i*1.033,.824,.134,.846,i%2?dark:white)
  for(const x of [-56.52,-55.12])for(let i=0;i<3;i++){
    solidBox(x,-32.02,1.02,3.72,H+.63*i,.084,wood)
    for(let j=0;j<5;j++)block(x,H+.63*i+.283,-33.45+j*.705,.71,.38,.52,j%2?clay:green)
  }
  function dining(x,z){
    solidBox(x,z,1.226,1.268,H+.724,.103,wood)
    block(x,H+.392,z,.19,.734,.19,dark)
    for(const s of sides){
      solidBox(x+.997*s,z,.55,.65,H,.434,green)
      block(x+1.22*s,H+.737,z,.084,.71,.672,wood)
      block(x+.313*s,H+.851,z,.437,.037,.486,white)
    }
    block(x,H+.996,z+.35,.156,.33,.153,tile)
  }
  for(const i of [0,2,3])for(const x of [-45.68,-40.25])dining(x,-10.12-i*4.068)
  dining(-52.91,-27.37)
  // Public rooms overlooking the pool and service yard.
  opening(7.4,16,-36.53,12.6,2.04,true)
  opening(16,26.6,-36.53,20.6,2.4,true)
  opening(-45.8,-36.45,16,-41,1.8)
  part(-45.71,11.7,.18,8.6)
  opening(16,26.6,-45.71,20,1.6,true)
  for(let j=0;j<4;j++){
    solidBox(-44.95,11.94,.669,5.99,H+j*.55,.074,wood)
    for(let i=0;i<28;i++)block(-44.92,H+j*.55+.274,9.12+i*.209,.54,.32+.15*rnd(),.157,accents[(j+i)%5])
  }
  dining(-39.014,11.61)
  solidBox(-41.44,22.326,3.19,1.72,H,.817,wood)
  block(-41.44,H+.834,22.326,2.977,.081,1.51,green)
  for(let i=0;i<9;i++)block(-42.36+rnd()*1.82,H+.93,22.33+rnd()-.5,.086,.085,.086,i%2?white:tile)
  part(-42.03,26.6,7.58,.18)
  opening(-55.75,-45.8,26.6,-50,2)
  opening(26.6,37.1,-38.61,31,2.6,true)
  part(-47.89,37.03,18.64,.14)
  for(const z of [28.73,34.58])for(const x of [-52.91,-47.54,-42.31])dining(x,z)
  solidBox(-53.881,31.62,1.04,3.62,H,1.08,wood)
  for(let j=0;j<11;j++)block(-53.886,H+1.266,30.09+j*.294,.134,.369,.131,accents[j%5])
  part(-60.41,24.62,.16,19.62)
  for(const z of [14.9,26.6,34.33])part(-58.12,z,4.74,.18)
  opening(14.81,26.6,-55.75,19,1.6,true)
  opening(26.6,34.43,-55.75,30,1.6,true)
  for(const z of [16.4,17.6,21.3,22.5,23.7,28,32])solidBox(-59.53,z,1.127,1.083,H,1.173,z<27?white:wood)
  for(const [x,z,w,d] of [[-43,-12.5,10,25],[-47.68,-29.75,19.35,9.5],[-44,3.7,8,7.4],[-41.12,17,9.35,19.2],[-47.2,31.85,17.2,10.5],[-58.12,24.62,4.74,19.62]]){
    solidBox(x,z,w+.22,d+.24,H+3.28,.191,cream)
    block(x,H+3.492,z,w+.41,.199,d+.418,tile)
    for(let j=0;j<w*3;j++)block(x-w/2+j/3,H+3.613,z,.117,.099,d+.338,clay)
  }
  // L-shaped pool, waterline, ceramic surround and stainless ladder rails.
  for(const [x,z,w,d] of [[-13.435,30.49,10.19,7],[-10.35,24.08,4.02,5.84]]){
    strip(x,z,w+.52,d+.52,cream)
    strip(x,z,w,d,aqua,H+.025)
    for(let j=0;j<32;j++)block(x+(rnd()-.5)*(w-.8),H+.066,z+(rnd()-.5)*(d-.1),.11+rnd()*.61,.006,.025,'#6dd9d4')
  }
  for(const s of sides){
    block(-18.84,H+.332,30+s*.345,.077,.656,.076,white)
    block(-18.532,H+.646,30+s*.345,.69,.072,.074,white)
    block(-18.23,H+.348,30+s*.345,.072,.61,.071,white)
  }
  for(let i=0;i<5;i++){
    const x=-18.21-i*2.641
    solidBox(x,23.92,.942,2.123,H,.236,white)
    block(x,H+.29,23.92,.868,.124,2.051,accents[i])
    for(let k=0;k<6;k++)block(x,H+.352+k*.085,23.232-k*.104,.882,.108,.124,accents[i])
  }
  for(const [x,z] of [[-28,26.7],[-21,26.36],[-6.32,19.12]]){
    solidBox(x,z,.112,.12,H,2.55,wood)
    const edge=i=>P(x+1.49*cos(i*PI/6),H+2.116,z+1.49*sin(i*PI/6))
    for(let i=0;i<12;i++){
      const c=i%2?cream:green,p=P(x,H+2.651,z)
      tri(p,edge(i),edge(i+1),c);tri(p,edge(i+1),edge(i),c)
    }
  }
  for(const [x,z] of [[-30,15.6],[-29.7,31.72],[-23.3,31.98],[-14.1,16.3],[-7.1,14.69],[-57.8,9.51],[-51.01,20.41],[-54.5,-4.15],[-52.66,-21.04]]){
    solidBox(x,z,2.77,2.59,H,.311,cream)
    block(x,H+.339,z,2.58,.07,2.41,'#547637')
    for(let i=0;i<10;i++)block(x+.038*i,H+.554+i*.468,z,.314,.49,.337,i%3?wood:'#92664a',i*.72)
    for(let j=0;j<12;j++){
      const a=j*2.4,l=2.16+rnd()*1.26
      const leaf=(r,h,v)=>P(x+.38+cos(a)*r-sin(a)*v,H+5.025+h,z+sin(a)*r+cos(a)*v)
      const tint=pick(['#427737','#558d36','#2d6535','#78a743'])
      for(let i=0;i<6;i++){
        const tip=(f,s)=>leaf(l*f,1.98*f-2.53*f*f,s*.364*sin(PI*f))
        panel(tip(i/6,-1),tip((i+1)/6,-1),tip((i+1)/6,1),tip(i/6,1),tint)
      }
      const dx=cos(a)*.911,dz=sin(a)*.93
      block(x+dx,H+.537,z+dz,.327,.383,.322,'#447834',a)
      block(x+dx,H+.789,z+dz,.199,.142,.23,j%3?rose:'#f7b12c',a)
    }
  }
}

// Mayaland, south rooms. © OpenStreetMap contributors, way 474664897.
// Three levels, balconies, checkerboard floors and blue runners from hotel photographs.
// Partitioning, stair core, staff spaces and key allocation inferred. See mayaland receipt.
const id='w474664897',name='Mayaland · Ala Sur',owner=4161,lat=20.678873475,lon=-88.56804045,angle=1.5508
const W=36.16,D=5.19,H=.54,rise=3.49,high=11.55,entry=2.3,round=false
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const bay=(W-4.2)/7
const keys=Array.from({length:14},(_,i)=>i<7?-W+(i+.5)*bay:4.2+(i-6.5)*bay)
const layout=[0,1,2].map(f=>{
  const rooms=[],doors=[[f===2?1.92:-1.92,0,1.76,0]]
  const room=(n,...p)=>rooms.push([n,...p.map(v=>+v.toFixed(4))])
  keys.forEach((x,i)=>{
    const k=(f+1)*100+i+1
    room('Baño '+k,x-bay/2,-3.21,bay/2+.32,2.04)
    room('Entrada '+k,x+.32,-3.21,bay/2-.32,2.04)
    room('Habitación '+k,x-bay/2,-1.17,bay,5.07)
    room('Balcón '+k,x-bay/2,3.9,bay,1.29)
    doors.push([x+1.22,-3.21,1.32,0],[x+.32,-2.19,0,1.12],[x+1.22,-1.17,1.32,0],[x,3.9,2.1,0])
  })
  for(const s of [-1,1]){
    room(s<0?'Ropería':'Cuarto de limpieza',s<0?-4.2:2.94,-3.21,1.26,5.99)
    doors.push([s*3.57,-3.21,1.04,0])
  }
  room(f===2?'Almacén':'Escalera norte',-2.94,-3.21,2.04,5.99)
  room(f===0?'Almacén':'Escalera sur',.9,-3.21,2.04,5.99)
  room('Galería del jardín',-W,-D,2*W,1.98)
  room('Mirador',-4.2,2.78,8.4,2.41)
  room('Vestíbulo',-.9,-3.21,1.8,5.99)
  if(f!==1)doors.push([f?-1.92:1.92,-3.21,1.27,0])
  if(!f)doors.push([0,-D,entry,0],[0,D,entry,0])
  return [f?String(f):'G',['Planta baja','Primer piso','Segundo piso'][f],H+rise*f,rooms,doors]
})
const stone=['#d5b999','#bc9d77','#e3cba8','#c49b7d']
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
    if(!r||r.length!==4||!r.every(p=>anchors.some(([a,b])=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.82
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(0,6.71)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:7,primary:true}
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
    if(abs(x)>38||abs(z)>8)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(z>=-3.21&&z<=2.78&&abs(abs(x)-1.92)<.92){
      const h=H+(x>0?rise:0)+rise*(z+3.21)/5.99
      if(abs(y-h)<1.1)return state.Y+h
    }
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
    return abs(x)<W+.25&&abs(z)<D+.36||abs(x)<3.31&&abs(z)<15||abs(x)<36&&abs(abs(z)-11.67)<1.13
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
    return abs(x)>3.6||abs(z)>22
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,-D+.02,D-.02]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(0,6.71)),walk=[]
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
        block(cx,(lo+y)/2,cz,cheeks,y-lo+.55,run+.015,pick(old),t)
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
  const milk='#fff2cf',rail='#49312a',sand='#d79b70',blue='#3c7393',ebony='#392924'
  function fence(x,z,w,y){
    solidBox(x,z,w,.078,y+.94,.074,rail)
    block(x,y+.14,z,w,.07,.078,rail)
    for(let i=0;i<w*4;i++)block(x-w/2+.081+i*.25,y+.52,z,.034,.88,.043,rail)
    hit(x,z,w,.08,y,y+.94)
  }
  function bed(x,z,y){
    solidBox(x,z,2.02,1.27,y,.43,wood)
    block(x,y+.5,z,2.06,.23,1.31,white)
    block(x-.64,y+.66,z,.48,.17,1.09,milk)
    block(x+.57,y+.628,z,.47,.032,1.32,blue)
    block(x+.57,y+.65,z,.054,.015,1.32,'#86afbd')
    block(x-.997,y+.94,z,.11,.85,1.36,wood)
    for(let j=-3;j<=3;j++)block(x-.929,y+1.08,z+j*.176,.052,.39,.133,'#97532e')
  }
  for(let f=0;f<3;f++){
    const y=H+rise*f,cut=f===1?-1.92:1.92
    const floor=(a,b,c,d)=>deck((a+b)/2,(c+d)/2,b-a,d-c,y,y-(f?.21:2.1),'#dbbd98')
    if(!f)floor(-W,W,-D,D)
    else{
      floor(-W,cut-.99,-D,D);floor(cut+.99,W,-D,D)
      floor(cut-.99,cut+.99,-D,-3.21);floor(cut-.99,cut+.99,2.78,D)
    }
    if(f<2){
      const u=f?1.92:-1.92
      stairs(PI,u,0,3.21,-2.78,1.84,y,y+rise,20)
    }
    for(const s of sides){
      const x=s*1.92
      for(const v of [.94,2.9])part(s*v,-.215,.12,5.99,y,3.28,milk)
      const a=s<0?-4.2:2.94
      opening(a,a+1.26,-3.21,s*3.57,1.04,false,y,cream)
      part(s*3.57,2.78,1.26,.16,y,3.28,cream)
      for(let j=0;j<4;j++){
        block(s*3.57,y+.37+j*.48,2.22,1.07,.08,.65,wood)
        for(let n=0;n<3;n++)block(s*3.57,y+.46+j*.48+n*.098,2.22,.83,.091,.51,s<0?milk:blue)
      }
      hit(s*3.57,2.22,1.07,.65,y,y+2.03)
      if(f&&x===cut)fence(x,-3.18,1.83,y)
      if(f===0&&s===1||f===2&&s===-1){
        opening(x-.92,x+.92,-3.21,x,1.27,false,y,milk)
        part(x,2.78,1.84,.12,y,3.28,milk)
        for(const z of [1.04,2.04])solidBox(x,z,1.45,.72,y,1.35,wood)
      }
      for(const z of [-D+.09,D-.09])fence(s*2.73,z,2.94,y)
      part(s*(W-.08),0,.16,2*D,y,3.28,milk)
    }
    if(f)for(const z of [-D+.09,D-.09])fence(0,z,2.6,y)
    for(const [i,x] of keys.entries()){
      const l=x-bay/2,r=x+bay/2
      part(l+.074,.36,.148,7.32,y,3.28,milk)
      if(i===6)part(r-.074,.36,.148,7.32,y,3.28,milk)
      opening(l,r,-3.21,x+1.22,1.32,false,y,milk)
      opening(l,r,-1.17,x+1.22,1.32,false,y,milk)
      opening(-3.21,-1.17,x+.32,-2.19,1.12,true,y,white)
      opening(l,r,3.9,x,2.1,false,y,milk)
      // The bathroom is beside a separate entry passage.
      solidBox(l+.53,-2.81,.79,.48,y,.81,wood)
      block(l+.53,y+.84,-2.81,.73,.1,.47,white)
      block(l+.53,y+1.49,-3.08,.73,.92,.05,'#a8c5bf')
      block(x-.28,y+.041,-2.7,.84,.06,.83,'#94bebb')
      block(x-.28,y+2.12,-2.89,.24,.06,.42,'#939a94')
      solidBox(l+.43,-1.58,.49,.55,y,.42,white)
      // Alternating cream and brown marble. Keep the landing under the stairs open.
      for(let j=0;j<7;j++)for(let n=j%2;n<8;n+=2)
        block(l+(j+.5)*bay/7,y+.012,-1.17+(n+.5)*5.07/8,bay/7-.014,.022,.619,'#985e40')
      for(const z of [.22,2.69])bed(l+1.22,z,y)
      solidBox(l+.46,1.25,.72,.75,y,.62,wood)
      block(l+.46,y+.83,1.25,.074,.432,.075,ebony)
      block(l+.46,y+1.13,1.25,.32,.32,.32,'#ffcc71')
      block(l+.163,y+1.92,1.25,.079,.86,1.31,wood)
      for(let n=0;n<6;n++)block(l+.214,y+1.92,.77+.19*n,.031,.72,.179,accents[(i+n+f)%5])
      solidBox(r-.42,1.64,.58,1.5,y,.83,wood)
      block(r-.26,y+1.41,1.64,.066,.77,1.24,'#322e2e')
      for(const s of sides){
        block(x+s*1.22,y+1.27,3.74,.22,2.51,.097,white)
        for(let j=0;j<9;j++)block(x+s*1.46,y+.63+j*.175,4.047,.62,.148,.084,wood)
      }
      block(x,y+2.87,1.43,.09,.75,.09,rail)
      for(let n=0;n<3;n++)block(x,y+2.58,1.43,1.37,.056,.114,wood,n*PI/3)
      for(const z of [-D+.1,D-.1]){
        fence(x,z,bay,y)
        part(l+.114,z,.229,.23,y,3.28,milk)
        block(l+.114,y+3.07,z,.46,.31,.46,sand)
      }
    }
    for(const s of sides){
      block(0,y+3.37,s*D,2*W+.36,.23,.36,sand)
      block(0,y+3.2,s*D,2*W+.3,.11,.29,milk)
    }
  }
  // Shallow pitched eaves and diagonal timber brackets.
  const roof=H+rise*3
  solidBox(0,0,W*2,2*D,roof-.21,.21,milk)
  for(const s of sides){
    for(let i=0;i<25;i++)block(0,roof+.86-i*.034,s*i*.251,2*W+.87,.13,.275,i%2?'#a04f35':'#b36241')
    for(let x=-35;x<=35;x+=2.5)for(let i=0;i<7;i++)
      block(x,roof-1.06+i*.145,s*(D+i*.131),.119,.219,.19,wood)
    stairs(s>0?0:PI,0,0,D+1.52,D,2.46,ground(...world(0,s*(D+1.52)))-Y,H,4)
    path([[-1.2,s*6.71],[1.2,s*6.71],[1.2,s*10.8],[-1.2,s*10.8]])
    path([[-36,s*10.8],[32,s*10.8],[32,s*12.55],[-36,s*12.55]])
    for(const x of [-31,-19,-8,7,18,30]){
      const z=s*8.87,g=ground(...world(x,z))-Y
      solidBox(x,z,1.78,1.71,g,.34,sand)
      const h=5.46+rnd()*3.24
      for(let j=0;j<14;j++)block(x,g+(j+.5)*h/14,z,.36,h/14+.04,.37,j%2?'#967557':'#85513b',j*.41)
      for(let i=0;i<14;i++){
        const a=i*2.4,l=1.8+rnd()*1.61
        const leaf=(u,v)=>P(x+cos(a)*l*u-sin(a)*v,g+h+2.7*u-3.1*u*u,z+sin(a)*l*u+cos(a)*v)
        for(let j=0;j<5;j++){
          const p=j/5,q=(j+1)/5
          panel(leaf(p,0),leaf(q,0),leaf(q,.34*sin(q*PI)),leaf(p,.34*sin(p*PI)),pick(['#4c782a','#2f6135','#668b31']))
        }
      }
    }
  }
}

// Mayaland east garden · © OpenStreetMap contributors way 474664892.
// Inferred guest use and two-floor plan. References cacao/bg3, bg7, Mayaland ref1, ref8.
const id='w474664892',name='Mayaland · Casa de las Palmas',owner=4161,lat=20.679177833,lon=-88.567515583,angle=0
const H=.54,rise=3.49,high=10.8,entry=2.2,round=false
const anchors=[[-10.72,-7.12],[7.43,-7.08],[7.42,.45],[3.31,.44],[3.3,6.67],[-10.75,6.64]]
const layout=[0,1].map(f=>{
  const rooms=[],doors=[[-3,5.57,6.44,0],[5.27,.44,1.44,0],[3.3,-1.24,0,1.37]]
  for(const [i,x] of [-7.22,-.2].entries()){
    const k=(f+1)*10+i+1
    rooms.push(['Baño '+k,x-3.51,-7.1,3.74,2.71],['Vestidor '+k,x+.23,-7.1,3.28,2.71],
      ['Dormitorio '+k,x-3.51,-4.39,7.02,5.08],['Sala '+k,x-3.51,.69,7.02,1.87])
    doors.push([x,2.56,1.72,0],[x,.69,2.33,0],[x-1.36,-4.39,1.3,0],[x+1.71,-4.39,1.32,0])
  }
  rooms.push(['Escalera',-6.23,4.56,6.46,2.05],['Terraza',-10.73,2.56,14.04,4.09],
    [f?'Ropería':'Lavandería',3.31,-3.54,4.11,3.98],['Cuarto del personal',3.31,-7.1,4.11,3.56])
  if(f)doors.splice(1,1)
  doors.push([5.27,-3.54,1.32,0])
  return [f?'1':'G',f?'Planta alta':'Planta baja',H+rise*f,rooms,doors]
})
const stone=['#ceb795','#aa8f6a','#d8bc92','#bc9c7a']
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
    if(!r||r.length!==6||!r.every(p=>anchors.some(([a,b])=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.82
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(-7.76,8.13)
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
    if(abs(x)>12||abs(z)>9)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(x>=-6.23&&x<=.23&&abs(z-5.57)<.95)return state.Y+H+rise*(x+6.23)/6.46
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
    return abs(x-9.48)<1.05&&z>-10&&z<7.6||abs(z+9.43)<1.02&&x>-1.7&&x<10||abs(x+1.04)<1.17&&z< -9&&z> -35||x>=-10.81&&x<=7.55&&z>=-7.17&&z<=(x<3.45?6.72:.55)||abs(x+7.76)<1.38&&z>6&&z<16||abs(x-5.27)<1.28&&z>0&&z<16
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
    return abs(x+7.76)>2.32||z<6||z>20
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-10.71,3.29,-6.63,7.08],[3.29,7.4,-.42,7.08]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(-7.76,8.13)),walk=[]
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
  const tileFloor=(a,b,c,d,y)=>{
    deck((a+b)/2,(c+d)/2,b-a,d-c,y,y-(y===H?1.92:.21),'#ceaf84')
    const n=Math.floor((b-a)/.68),m=Math.floor((d-c)/.68)
    for(let i=0;i<n;i++)for(let j=i%2;j<m;j+=2)
      block(a+(i+.5)*(b-a)/n,y+.011,c+(j+.5)*(d-c)/m,(b-a)/n-.021,.021,(d-c)/m-.021,'#9a6649')
  }
  const shutter=(x,z,y)=>{
    solidBox(x,z,1.38,.17,y,.84,white)
    solidBox(x,z,1.38,.17,y+2.37,.91,white)
    for(const s of sides)for(let j=0;j<12;j++)
      block(x+s*.75,y+.87+j*.132,z+.13,.33,.112,.093,wood)
    for(let j=-3;j<=3;j++)block(x+j*.186,y+1.61,z,.042,1.55,.079,rail)
    hit(x,z,1.38,.17,y,y+2.44)
  }
  for(let f=0;f<2;f++){
    const y=H+rise*f
    tileFloor(-10.73,3.31,-7.1,4.56,y)
    tileFloor(3.31,7.42,-7.1,.44,y)
    if(!f)tileFloor(-10.73,3.31,4.56,6.65,y)
    else{
      tileFloor(-10.73,-6.23,4.56,6.65,y)
      tileFloor(.23,3.31,4.56,6.65,y)
      fence(-8.48,6.56,4.5,y);fence(1.77,6.56,3.08,y)
      solidBox(-6.23,5.55,.12,1.98,y,.98,wood)
      for(const x of [-10.61,3.2])solidBox(x,4.59,.108,4.04,y,1.05,wood)
    }
    part(-1.655,-7.02,18.15,.16,y,3.28,milk)
    for(const x of [-10.64,-3.71])part(x,-2.18,.17,9.56,y,3.28,milk)
    opening(-7.1,2.56,3.31,-1.24,1.37,true,y,milk)
    part(7.34,-3.33,.16,7.54,y,3.28,milk)
    opening(3.31,7.42,-3.54,5.27,1.32,false,y,milk)
    if(!f)opening(3.31,7.42,.36,5.27,1.44,false,y,milk)
    else part(5.365,.36,4.11,.16,y,3.28,milk)
    solidBox(6.74,-1.42,.86,2.26,y,.97,white)
    for(const z of [-2.01,-.87])block(6.28,y+.53,z,.077,.56,.65,blue)
    solidBox(5.19,-6.36,2.83,.93,y,.48,wood)
    for(let j=0;j<5;j++)block(5.19,y+.57+j*.144,-6.36,1.33,.12,.71,j%2?white:blue)
    for(const x of [-7.22,-.2]){
      opening(x-3.51,x+.23,-4.39,x-1.36,1.3,false,y,cream)
      opening(x+.23,x+3.51,-4.39,x+1.71,1.32,false,y,cream)
      part(x+.23,-5.745,.14,2.71,y,3.28,cream)
      opening(x-3.51,x+3.51,.69,x,2.33,false,y,cream)
      opening(x-1.67,x+1.67,2.56,x,1.72,false,y,wood)
      for(const s of sides){
        shutter(x+s*2.36,2.56,y)
        part(x+s*3.28,2.56,.46,.17,y,3.28,milk)
        solidBox(x+s*2.65,1.58,.84,.82,y,.45,wood)
        block(x+s*2.65,y+.77,1.27,.82,.68,.131,blue)
      }
      solidBox(x-2.73,-6.58,1.16,.59,y,.87,white)
      block(x-2.73,y+1.53,-6.96,.92,1.01,.065,'#809eac')
      solidBox(x-3.04,-4.92,.53,.59,y,.44,white)
      block(x-.48,y+.04,-6.35,.98,.067,.94,'#83afbe')
      block(x-.48,y+2.2,-6.52,.18,.063,.38,rail)
      solidBox(x+1.89,-6.62,2.42,.6,y,2.26,wood)
      for(let j=-3;j<=3;j++)block(x+1.89+j*.31,y+1.19,-6.306,.255,1.81,.049,'#985838')
      for(const z of [-2.68,-.44])bed(x-2.29,z,y)
      solidBox(x-3.02,-1.7,.65,.57,y,.64,rail)
      block(x-3.02,y+.84,-1.7,.093,.42,.093,wood)
      block(x-3.02,y+1.12,-1.7,.32,.33,.35,'#ffda89')
      solidBox(x+2.9,-3.33,.62,1.43,y,.84,wood)
      for(let i=0;i<3;i++)block(x,y+2.69,-1.7,.113,.054,1.56,wood,i*PI/3)
      block(x,y+2.97,-1.7,.083,.6,.083,rail)
    }
    for(const x of [-10.57,-6.38,.41,3.17]){
      solidBox(x,6.47,.18,.18,y,3.3,wood)
      for(let i=0;i<5;i++)block(x,y+2.89+i*.063,6.47,.23,.032,.23,'#be9253')
    }
    block(-3.71,y+3.29,6.48,14.51,.26,.27,wood)
  }
  stairs(PI/2,0,5.57,6.23,-.23,1.9,H,H+rise,20)
  for(const z of [4.58,6.56])for(let i=0;i<=20;i++){
    const x=-6.22+i*.322,y=H+rise*i/20
    solidBox(x,z,.075,.077,y,.97,wood)
    block(x,y+.97,z,.357,.098,.129,wood)
  }
  stairs(0,-7.76,0,8.13,6.65,2.2,ground(...world(-7.76,8.13))-Y,H,4)
  stairs(0,5.27,0,1.81,.44,1.76,ground(...world(5.27,1.81))-Y,H,4)
  path([[-8.86,8.13],[-6.66,8.13],[-6.66,13.53],[-8.86,13.53]])
  path([[-10.7,13.53],[6.37,13.53],[6.37,15.34],[-10.7,15.34]])
  path([[4.21,1.81],[6.37,1.81],[6.37,13.53],[4.21,13.53]])
  // Hipped palm roof. Two overlapping pitches shelter the laundry and veranda.
  function thatch(x,z,w,d,h){
    const y=H+2*rise
    solidBox(x,z,w-.89,d-.89,y-.21,.21,wood)
    for(let j=0;j<32;j++){
      const u=j/32
      block(x,y+h*u,z,w*(1-.85*u),h/32+.045,d*(1-.94*u),pick(['#86613c','#775639','#926c43']))
    }
    for(const s of sides)for(let j=0;j<95;j++){
      const u=(j/95-.5)
      block(x+u*w,y-.12,z+s*d/2,.131,.26+rnd()*.44,.14,pick(stone))
      block(x+s*w/2,y-.12,z+u*d,.14,.26+rnd()*.44,.131,pick(stone))
    }
  }
  thatch(-3.71,-.22,15.53,15.02,3.29);thatch(5.34,-3.31,5.47,8.72,2.27)
    for(const x of [-10,-4,2,8]){
      const z=x===8?3.34:9.26,g=ground(...world(x,z))-Y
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
  // Way 161293713 already supplies water. Trace the garden side of its east bank.
  const bank=[[5.27,6.7],[9.48,6.7],[9.48,-9.43],[-.8,-9.43],[-.8,-12.79],[-1.25,-29.45],[-1.25,-34.92]]
  for(let i=1;i<bank.length;i++){
    const [a,b]=bank[i-1],[c,d]=bank[i],len=hypot(c-a,d-b)
    const edge=(t,w)=>[a+((c-a)*t+(d-b)*w)/len,b+((d-b)*t-(c-a)*w)/len]
    path([edge(-.075,-.86),edge(-.075,.86),edge(len+.075,.86),edge(len+.075,-.86)])
  }
  // Pool ladder with raised metal rails, tile edging, garden torches and leaves.
  for(let i=0;i<26;i++){
    const z=-12.91-i*.631,x=-2.01-i*.0173,g=ground(...world(x,z))-Y
    block(x,g+.061,z,.366,.114,.609,i%2?'#c1b18f':'#edcf9c',-.028)
  }
  for(const z of [-17.44,-16.73]){
    const g=ground(...world(-1.99,z))-Y
    for(const x of [-2.06,-2.84])block(x,g+.39,z,.067,.86,.067,'#bcc3c5')
    block(-2.45,g+.821,z,.831,.068,.068,'#cbd6d4')
  }
  for(const z of [-13.57,-20.1,-27.36]){
    const x=1.18,g=ground(...world(x,z))-Y
    solidBox(x,z,.16,.16,g,1.53,wood)
    block(x,g+1.45,z,.31,.39,.31,'#ffd693')
    for(let i=0;i<4;i++)block(x,g+1.67+i*.061,z,.6-i*.14,.067,.6-i*.14,wood)
    for(let i=0;i<16;i++){
      const a=i*2.4,dx=cos(a),dz=sin(a),u=rnd()*.6+.68
      const tip=(r,v,h)=>P(x+dx*r-dz*v,g+h,z+dz*r+dx*v)
      panel(tip(0,0,0),tip(.55,.14,.72),tip(u,0,.83),tip(.55,-.14,.72),pick(['#55813c','#3a5d32','#81a03d']))
    }
  }
}

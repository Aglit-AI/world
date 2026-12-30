// © OpenStreetMap contributors way 1043279340, southeast Hacienda Chichén.
// gr9, gr16, gr18, gr19, gr28, gr32 in southeast receipt. Use and plans inferred.
const id='w1043279340',name='Hacienda Chichén · Casa de los Tintes',owner=4161,lat=20.67535875,lon=-88.568263,angle=Math.PI
const W=23.25,D=9.3,H=.48,rise=3.51,entry=3,axis=-4.625,round=false,high=13.25,F=-2.4,R=-8.4
const anchors=[[4.853,-.006],[4.853,9.301],[-14.112,9.301],[-14.112,.195],[-23.256,.195],[-23.256,-11.794],[23.256,-11.783],[23.256,.006]]
const stone=['#ccaf8e','#ad8767','#8d6750','#e0c4a5']
const bays=[-19.375,-11.625,-3.875,3.875,11.625,19.375]
const flights=[-9.1,-.15]
const layout=[0,1,2].map(f=>{
  const rooms=[],doors=[[axis,D,3,0],[axis,0,3.2,0]]
  for(const [i,x] of bays.entries()){
    const n=100*f+i+1
    const titles=['Cuarto del personal','Taller de fibras','Sala de tintes','Estudio de dibujo','Sala de lectura','Oficina']
    const left=['Aseo','Lavadero','Preparación','Archivo','Fondo de libros','Almacén']
    const right=['Vestuario','Secadero','Armario de pigmentos','Materiales','Depósito','Cuarto técnico']
    rooms.push([f?'Habitación '+n:titles[i],x-3.875,R,7.75,6],
      [f?'Baño '+n:left[i],x-3.875,-11.79,3.875,3.39],[f?'Vestidor '+n:right[i],x,-11.79,3.875,3.39])
    doors.push([x,F,1.8,0],[x-1.92,R,1.44,0],[x+1.92,R,1.44,0])
  }
  for(const [j,c] of flights.entries())if(f===j||f===j+1)rooms.push(['Escalera '+(j+1),c-3.38,4.3,6.76,2.04])
  rooms.push(['Galería',-W,F,2*W,2.4],[f?'Mirador':'Vestíbulo',-14.1,0,18.95,7.4],['Portal',-14.1,7.4,18.95,1.9])
  return [f?String(f):'G',['Planta baja','Primer piso','Segundo piso'][f],H+rise*f,rooms,doors]
})
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
// North garden walk, joining Casa de la Lima approach on the west.
const gardenPaths=[[[-4.625,10.59],[-4.625,18.71],[9,21],[23,20],[37,23],[50,29],[67,35],[86,38],[110.2,32.9]] ]
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==7229)return
  const k=frame.span/2288.338860893
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||r.length!==anchors.length||!r.every(p=>anchors.some(([a,b])=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.82
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,D+1.31)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:7,primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  for(const [j,c] of flights.entries())for(const f of [j,j+1]){
    plans[f].features.push({kind:'stairs',name:'Escalera '+(j+1),id:id+'-'+j+'-'+f,x:c,z:5.32,
      connectionId:id+'-stairs-'+j,to:[plans[f===j?j+1:j].id]})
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
    if(abs(x)>25||abs(z)>13)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    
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
    for(const path of gardenPaths)for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],u=c-a,v=d-b
      const q=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
      if(hypot(x-a-q*u,z-b-q*v)<1.04)return true
    }
    return abs(x)<W+.2&&z> -12&&z<.25||abs(x-axis)<9.75&&z>0&&z<10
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
    return abs(abs(x)-abs(axis))>2.27||z<D||z>17
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,.01,11.77],[-14.08,4.83,-9.28,.02]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,D+1.31)),walk=[]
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
  const milk='#fff2d6',honey='#dca149',walnut='#543124',jade='#296c61',coral='#ba5033'
  const rect=(x,z,w,d,y,h,col)=>solidBox(x,z,w,d,y,h,col)
  function rack(x,z,w,y,shade){
    for(let j=0;j<4;j++){
      block(x,y+.31+j*.49,z,w,.083,.53,walnut)
      const count=Math.floor(w/.54)
      for(let m=0;m<count;m++){
        const u=x+(m-(count-1)/2)*.536
        for(let k=0;k<2+(j+m)%2;k++)
          block(u,y+.413+j*.49+k*.107,z,.472,.099,.432,k===1?shade:milk)
      }
    }
    for(const t of sides)block(x+t*(w/2-.04),y+1,z,.084,2,.53,walnut)
    hit(x,z,w,.53,y,y+2.02)
  }
  function lantern(x,z,y){
    block(x,y+2.92,z,.042,.73,.042,walnut)
    for(let j=0;j<6;j++){
      const d=.41-j*.037
      block(x,y+2.49+j*.062,z,d,.062,d,j%2?'#ffd383':honey,j*.1)
    }
  }
  function windowPair(x,z,w,y){
    const b=(w-1.62)/2
    for(const s of sides){
      part(x+s*(.81+b/2),z,b,.17,y,3.28,milk)
      block(x+s*.79,y+1.61,z,.083,1.41,.27,walnut)
      for(let j=0;j<12;j++)block(x+s*1.075,y+1.045+j*.103,z+.12,.48,.087,.093,j%3?wood:walnut)
    }
    rect(x,z,1.62,.17,y,.96,cream)
    rect(x,z,1.62,.17,y+2.31,.97,cream)
    block(x,y+.981,z,1.91,.109,.35,walnut)
    for(let i=-3;i<=3;i++)block(x+i*.202,y+1.62,z,.046,1.34,.086,wood)
    hit(x,z,1.62,.15,y,y+2.31)
  }
  function floorFinish(y,tone){
    const n=Math.ceil(W*3),m=Math.ceil(D*3)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=-W+(i+.5)*2*W/n,z=-D+(j+.5)*2*D/m
      block(x,y+.009,z,2*W/n-.017,.021,2*D/m-.017,pick(tone))
      if(!(i%2||j%2))block(x,y+.023,z,.089,.012,.089,jade,PI/4)
    }
  }
  function palms(x,z){
    const g=ground(...world(x,z))-Y
    rect(x,z,1.38,1.44,g,.34,stone[0])
    const h=5.25+rnd()*2.9
    for(let j=0;j<17;j++)block(x,g+(j+.5)*h/17,z,.328,h/17+.017,.357,j%2?'#a66942':'#835239',j*.73)
    for(let i=0;i<12;i++){
      const a=i*2.4,l=1.76+rnd()*1.54
      const p=(u,v)=>P(x+cos(a)*l*u-sin(a)*v,g+h+u*(3.17-3.68*u)+v*.44,z+sin(a)*l*u+cos(a)*v)
      for(let j=0;j<6;j++)for(const t of sides){
        const u=j/6,v=(j+1)/6
        panel(p(u,0),p(v,0),p(v,.26*t*sin(v*PI)),p(u,.26*t*sin(u*PI)),pick(['#355c2d','#427530','#629335']))
      }
    }
  }
  const ochre='#d99c44',indigo='#334e77',linen='#fcf0db'
  function sample(x,z,y,w,col){
    block(x,y+1.65,z,w,1.45,.11,walnut)
    block(x,y+1.65,z+.061,w-.11,1.34,.04,linen)
    for(let j=-4;j<=4;j++){
      const u=j*w/12
      for(const s of sides)block(x+u,y+1.65+s*(.408-.088*abs(j)),z+.091,w/12,.146,.04,j%2?col:clay)
    }
  }
  function bed(x,y,t){
    const u=x+t*2.39
    solidBox(u,-5.61,1.92,2.45,y,.49,walnut)
    block(u,y+.527,-5.61,1.99,.1,2.47,white)
    block(u,y+.61,-4.84,2.03,.086,.45,indigo)
    block(u,y+.676,-6.46,1.61,.19,.59,cream)
    for(let i=-3;i<=3;i++){
      block(u+i*.29,y+1.03,-6.91,.055,1.1,.067,dark)
      block(u+i*.29,y+1.61+.13*cos(i),-6.91,.105,.11,.1,honey)
    }
    block(u,y+1.38,-6.91,1.86,.082,.08,dark)
    for(let i=-1;i<=1;i++){
      block(u+i*.51,y+.892,-6.25,.47,.414,.218,i?jade:clay)
      block(u+i*.51,y+.9,-6.12,.22,.208,.046,i?cream:honey)
    }
  }
  function tiles(x,z,w,d,y){
    const nx=Math.ceil(w/1.12),nz=Math.ceil(d/1.12)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      block(x+w*((i+.5)/nx-.5),y+.01,z+d*((j+.5)/nz-.5),w/nx-.016,.023,d/nz-.016,pick(['#b86b47','#c77c55','#ad5c3e','#bb724f']))
  }
  for(const [f,[,,y]] of layout.entries()){
    function slab(x,z,w,d){
      deck(x,z,w,d,y,f?y-.23:-1.7,stone[1])
      tiles(x,z,w,d,y)
    }
    slab(0,-5.895,46.5,11.79)
    slab(axis,2.15,18.95,4.3)
    slab(axis,7.82,18.95,2.96)
    const cuts=flights.filter((_,j)=>f===j||f===j+1)
    let a=-14.1
    for(const b of [...cuts.map(c=>c-3.38),4.85]){
      slab((a+b)/2,5.32,b-a,2.04)
      a=b+6.76
    }
    part(0,-11.7,46.5,.18,y,3.28,cream)
    for(const s of sides){
      part(s*23.16,-5.895,.18,11.79,y,3.28,milk)
      part(axis+s*9.385,3.7,.18,7.4,y,3.28,ochre)
      windowPair(axis+s*5.485,7.4,7.98,y)
      for(let i=0;i<3;i++)solidBox(axis+s*(1.95+i*3.56),9.07,.27,.28,y,3.28,cream)
      if(f)solidBox(axis+s*4.73,9.21,9.46,.16,y,.96,milk)
      sample(axis+s*3.15,.124,y,1.97,s<0?jade:indigo)
      solidBox(axis+s*5.43,.73,2.46,.68,y,.85,wood)
      for(let m=-2;m<=2;m++){
        const x=axis+s*5.43+m*.435
        block(x,y+.94,.73,.361,.146,.46,accents[m+2])
        block(x,y+1.04,.73,.123,.076,.48,cream)
      }
    }
    solidBox(axis,7.4,3,.18,y+2.56,.72,ochre)
    opening(-14.1,4.85,0,axis,3.2,false,y,milk)
    for(const [x,w] of [[-18.675,9.15],[9.45,9.2],[18.65,9.2]])windowPair(x,0,w,y)
    for(const [i,x] of bays.entries()){
      if(i)part(x-3.875,-7.095,.18,9.39,y,3.28,cream)
      part(x,-10.095,.16,3.39,y,3.28,milk)
      opening(x-3.875,x,R,x-1.92,1.44,false,y,milk)
      opening(x,x+3.875,R,x+1.92,1.44,false,y,milk)
      opening(x-3.875,x+3.875,F,x,1.8,false,y,ochre)
      for(let k=0;k<5;k++)block(x,y+3.18,-7.89+1.21*k,7.7,.176,.145,walnut)
      lantern(x,-3.9,y)
      if(f||i===0){
        bed(x,y,-1)
        if(i%2)bed(x,y,1)
        else {
          solidBox(x+2.58,-5.2,1.78,.87,y,.92,walnut)
          block(x+2.58,y+1.36,-5.43,1.34,.87,.079,stone[2])
          block(x+2.58,y+1.36,-5.37,1.2,.75,.041,'#a5bfc1')
        }
      }else{
        for(const s of sides){
          solidBox(x+s*2.55,-5.47,1.86,1.27,y,.86,walnut)
          block(x+s*2.55,y+.88,-5.47,1.98,.09,1.34,cream)
          for(let j=0;j<5;j++){
            const u=x+s*2.55+.35*(j-2)
            block(u,y+1.05,-5.47,.29,.25,.48,accents[(j+i)%5])
            block(u,y+1.21,-5.47,.16,.11,.15,wood)
          }
        }
      }
      if(f||i===0){
        solidBox(x-1.92,-11.13,3.16,.71,y,.89,stone[1])
        block(x-1.92,y+.92,-11.13,.9,.09,.54,linen)
        block(x-1.92,y+1.72,-11.56,1.19,1.11,.08,'#8caeae')
      }else rack(x-1.92,-11.29,3.15,y,honey)
      rack(x+1.92,-11.26,3.12,y,accents[i%5])
    }
    for(let j=-6;j<=6;j++)block(axis+j*1.47,y+3.18,4.54,.145,.18,9.89,walnut)
    for(let j=0;j<3;j++)lantern(axis,1.67+j*2.38,y)
  }
  for(const [j,c] of flights.entries()){
    const y=H+rise*j
    stairs(PI/2,c,5.32,3.38,-3.38,1.97,y,y+rise,20)
    for(const z of [4.33,6.27])for(let k=0;k<=20;k++){
      const x=c-3.38+k*.338
      solidBox(x,z,.064,.074,y+rise*k/20,.96,wood)
      block(x,y+.96+rise*k/20,z,.336,.088,.104,walnut)
    }
    // The top landing is accessed from the gallery, with a guard along the opening.
    for(const z of [4.33,6.27])solidBox(c,z,6.76,.073,y+rise,.94,walnut)
    solidBox(c-3.35,5.32,.073,2,y+rise,.94,walnut)
  }
  const roof=H+3*rise
  for(const [x,z,w,d] of [[0,-5.895,47.52,12.74],[axis,4.65,19.98,10.48]]){
    solidBox(x,z,w,d,roof-.23,.23,cream)
    for(let j=0;j<24;j++)block(x,roof+.081*j,z,w+.12,.103,d*(1-j/24),j%3?rose:clay)
    for(const s of sides)for(let j=0;j<17;j++)
      block(x+s*(w/2-.12),roof+.18,z+.52*(j-8),.22,.21,.154,wood)
  }
  for(const x of [-18.43,-12.7,3.73,11.4,19.81])palms(x,abs(x-axis)<10?13.8:4.77)
  stairs(0,axis,0,D+1.31,D,3,0,H,3)
  // Split long stretches for terrain sampling and keep lanterns outside the tread.
  for(const pts of gardenPaths)for(let j=1;j<pts.length;j++){
    const [a,b]=pts[j-1],[c,d]=pts[j],len=hypot(c-a,d-b)
    const point=(q,v)=>[a+((c-a)*q-(d-b)*v)/len,b+((d-b)*q+(c-a)*v)/len]
    // Share one cross-section at each bend, including the outside edge.
    function edge(index,v){
      const [x,z]=pts[index]
      let nx=0,nz=0
      for(const i of [index-1,index]){
        if(i<0||i+1>=pts.length)continue
        const dx=pts[i+1][0]-pts[i][0],dz=pts[i+1][1]-pts[i][1]
        const l=hypot(dx,dz)
        nx-=dz/l
        nz+=dx/l
      }
      const scale=v*len/(nz*(c-a)-nx*(d-b))
      return [x+nx*scale,z+nz*scale]
    }
    const n=Math.ceil(len/2.8)
    for(let i=0;i<n;i++){
      const left=v=>i?point(i*len/n,v):edge(j-1,v)
      const right=v=>i+1<n?point((i+1)*len/n,v):edge(j,v)
      path([left(-.94),right(-.94),right(.94),left(.94)])
    }
    if(len>5.4){
      const [x,z]=point(len*.51,j%2?1.39:-1.39)
      const g=ground(...world(x,z))-Y
      solidBox(x,z,.233,.233,g,.69,wood)
      block(x,g+.784,z,.246,.227,.246,'#ffd582')
      block(x,g+.942,z,.338,.098,.338,wood)
      block(x,g+1.018,z,.211,.067,.211,wood)
      for(let i=0;i<11;i++){
        const t=i*2.4,u=cos(t),v=sin(t)
        const p=(r,w,h)=>P(x+u*r-v*w,g+h,z+v*r+u*w)
        panel(p(0,0,.03),p(.22,-.086,.36),p(.414,0,.396+rnd()*.27),p(.22,.086,.36),pick(['#448137','#739633','#387742']))
      }
    }
  }
}

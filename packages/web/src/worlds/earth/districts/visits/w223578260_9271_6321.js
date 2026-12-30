// Adrianou 52. © OpenStreetMap contributors w223578260 and rear wing w223578276.
// Athens venue presentation 2019, ground and first floor plans. Fitted openings and circulation inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const s=-.284,c=-Math.sqrt(1-s*s)
const site={id:'w223578260',name:'Hard Rock Cafe Athens',height:8.86,
 origin:[37.9756015,23.7253037,c,s],shift:[-1.49,-8.975],
 anchors:[[7.92,7.03],[4.16,6.09],[4.63,3.27],[3.69,2.8],[4.16,0.44],[3.22,-0.03],[2.75,0.91],[-0.08,-0.03],[-1.49,4.21],[-5.73,3.27],[-3.84,-3.32],[-16.08,-7.09],[-14.2,-12.74],[11.22,-5.21]],source:'https://cafe.hardrock.com/athens/files/5301/Corporate_Presentation_2019.pdf'}
const levels=[["G",0,[[-13.22,-13.8,2.1,13.8,"Side passage"],[-11.12,-5.62,9.57,5.62,"Rock Shop"],[-11.12,-10.6,3.23,4.98,"Apparel"],[-2.1,-4,4,4,"Reception"],[1.9,-5.96,11.32,5.96,"Adrianou lounge"],[-7.89,-10.6,4.7,4.98,"Atrium"],[-11.12,-13.8,7.93,3.2,"Courtyard dining"],[-3.19,-13.8,1.64,8.18,"Service aisle"],[-1.55,-10.8,2.1,6.8,"Stair"],[0.55,-5.96,1.35,1.96,"Lounge passage"],[-1.55,-12.56,2.1,1.76,"Staff landing"],[-13.22,-19.05,3.82,5.25,"Bar preparation"],[-9.4,-19.05,7.54,5.25,"Bar"]]],["1",4.16,[[-13.22,-5.62,26.44,5.62,"Dining hall"],[-13.22,-11.6,2.1,5.98,"West stair hall"],[-11.12,-7.94,3.22,2.32,"Washrooms"],[-11.12,-11.6,3.22,3.66,"Office"],[-3.5,-10.8,1.95,5.18,"Service station"],[-3.5,-12.56,4.05,1.76,"Upper landing"],[-13.22,-13.8,9.72,2.2,"Balcony"],[-3.5,-13.8,1.64,1.24,"Pantry"],[-13.22,-19.05,3.5,5.25,"Goods store"],[-9.72,-19.05,4.52,5.25,"Kitchen"],[-5.2,-19.05,3.34,5.25,"Cold room"]]]]
const {PI,abs,sin,cos}=Math,sides=[-1,1],steps=[[-.52,0,-4.05,4.16,-10.79,1.84],[-12.11,0,-5.64,4.16,-11.51,1.58]]
const decks=[[0,-2.98,26.44,5.96,0],[-6.335,-9.26,13.77,6.6,0],[-7.54,-15.805,11.36,6.49,0],
 [0,-2.01,26.44,4.02,4.16],[-7.385,-4.82,11.67,1.6,4.16],[6.885,-4.82,12.67,1.6,4.16],[-9.51,-8.61,3.22,5.98,4.16],[-12.17,-11.55,2.10,.12,4.16],[-2.525,-8.21,1.95,5.18,4.16],
 [-1.475,-11.68,4.05,1.76,4.16],[-8.36,-12.08,9.72,.96,4.16],[-7.54,-15.805,11.36,6.49,4.16]]
const walls=[],ivory=0xf4e9dc,blue=0x233140,red=0x8d3328
function wall(x,z,w,d,b=0,h=8.24,t=ivory){walls.push([x,z,w,d,b,h,t])}
wall(-13.1,-9.525,.24,19.05)
wall(13.1,-2.98,.24,5.96)
wall(6.88,-5.85,12.68,.22)
wall(.45,-9.22,.2,6.66)
wall(-.65,-12.49,2.42,.14)
wall(-1.96,-15.81,.2,6.49)
wall(-7.54,-18.93,11.36,.24)
for(const [l,r] of [[-13.22,-13.06],[-11.26,-1.16],[1.16,5.76],[7.76,13.22]])wall((l+r)/2,-.12,r-l,.24)
wall(0,-.12,26.44,.24,3.24,5)
wall(-1.56,-7.39,.11,6.78,0,4.16,blue)
wall(-1.56,-8.21,.11,5.18,4.16,1.13,blue)
wall(-3.53,-8.62,.1,6.04,4.16,1.08,blue)
wall(-5.7,-5.64,4.4,.1,4.16,1.08,blue)
wall(-5.7,-11.62,4.4,.1,4.16,1.08,blue)
wall(-7.94,-8.63,.1,5.98,4.16,4.08)
wall(-11.13,-8.61,.12,5.98,4.16,4.08)
wall(-9.55,-7.94,3.15,.12,4.16,4.08)
for(const z of [-5.64,-11.58])for(const x of [-10.72,-8.37])wall(x,z,.81,.14,4.16,4.08)
for(const x of [-9.72,-5.2])wall(x,-17.32,.14,3.38,4.16,4.08)
for(const x of [-11.62,-7.38,-3.57])wall(x,-13.84,1.34,.18,4.16,4.08)
wall(-6.4,-16.36,5.94,.77,0,1.12,blue)
wall(-5.72,-9.13,1.01,1.01,0,.61,blue)
wall(-10.28,-6.48,.87,5.73,0,1.42,blue)
wall(-4.9,-2.1,2.4,.98,0,1.05,blue)
const planters=[-9.97,-1.87,1.87,9.62]
for(const x of planters)wall(x,.85,.71,.71,0,.68,0x403a3a)
function layout({entry,room}){
 entry(0,0,2.32);entry(-12.16,0,1.8);entry(6.76,0,2)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set(),env={}
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===14)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,(T,root)=>draw(T,root,env))
  for(const h of hosts)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,env)
    // Rear bar and kitchen fitted to the separate annex behind the court.
    for(const [id,anchors] of [
      ['w223578276',[[-3.37,5.62],[6.51,8.92],[4.63,13.62],[-5.26,9.86]]]
    ]){
      const nested=new Set()
      for(const cell of data.cells.values())for(const a of cell.houses)if(a.rim?.[0]?.length===4)nested.add(a)
      mount({cells:new Map([[0,{houses:nested}]])},frame,{...site,id,anchors,height:8.56},({entry})=>entry(0,0,2.68),()=>{})
      for(const t of nested)if(t.campusArt?.id===id){
        t.campusArt.interior=()=>{}
        t.campusArt.walkAt=()=>undefined
        t.campusArt.mapAt=()=>undefined
      }
    }
  }
}
function adapt(a,frame,g){
  const [ax,az]=frame.position(...site.origin.slice(0,2)),X=ax+site.shift[0],Z=az+site.shift[1]
  const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
  const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const base=a.interior,render=a.drawElevation,plans=a.plans
  for(const [id,y,rooms] of levels.slice(1))plans.push({...plans[0],id,y,floorLabel:id,doors:[],features:[],footprints:[],
    rooms:rooms.map(([x,z,w,d,name],j)=>({id:site.id+'-'+id+'-'+j,name,x,z,w,d,kind:'hall'}))})
  for(const [flight,[x,y,z,h,b]] of steps.entries())for(const k of [0])for(const n of [k,k+1])plans[n].features.push({id:site.id+'-flight-'+flight+'-'+n,name:'Stairs',kind:'stairs',x,z:n===k?z:b,to:[plans[n===k?k+1:k].id]})
  let floor,oy=0
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    for(const [k,[u,l,t,h,b,w]] of steps.entries())if(abs(u-x)<w/2&&z<=t&&z>=b){
      const r=(z-t)/(b-t),v=l+r*(h-l)
      if(abs(y-v)<1.13)return [r<.5?0:1,v]
    }
    for(const [u,t,w,d,h] of decks)if(abs(x-u)<=w/2&&abs(z-t)<=d/2&&abs(y-h)<1.19)return [h===0?0:h<5?1:2,h]
  }
  a.walkAt=(u,v)=>{
    if(floor==null)return
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  a.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(!r)return
    const p=plans[r[0]],room=p.rooms.find(o=>x>=o.x&&x<=o.x+o.w&&z>=o.z&&z<=o.z+o.d)
    return {name:site.name,id:p.id,plans,x,z,room:room?.name??'Stairs',planAngle:Math.atan2(s,c),obstacles:[]}
  }
  a.blockedAt=(u,v)=>{
    const [x,z]=local(u,v),y=feet()
    return walls.some(([l,t,w,d,b,h])=>abs(x-l)<w/2&&abs(z-t)<d/2&&b+h>y+.36&&b<y+1.74)
  }
  a.interior=(house,kit)=>{
    base(house,{...kit,store:null})
    floor=kit.ground(...world(0,0))+.05;g.ground=kit.ground
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,b,h,extra={}){
      const [u,v]=world(x,z)
      store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-Math.atan2(s,c),oy+floor+b,oy+floor+b+h,'smooth',{noGrip:true,...extra}))
    }
    for(const [x,z,w,d,y,h] of walls)hit(x,z,w,d,y,h)
    for(const [x,z,w,d,y] of decks)hit(x,z,w,d,y-.22,.22)
    for(const [x,y,z,h,t,w] of steps)for(let k=0;k<32;k++)
      hit(x,z+(t-z)*(k+.5)/32,w,(z-t)/32,y+(h-y)*(k+1)/32-.32,.32,{stair:true,
        sampleTop:(u,v)=>oy+floor+y+(h-y)*(local(u-offset.x,v-offset.z)[1]-z)/(t-z)})
  }
  a.drawElevation=(house,kit)=>{
    if(!kit.i){
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-13.22,13.22,0,5.96],[-13.22,.55,5.96,12.56],[-13.22,-1.86,12.56,19.05]])
      kit.parent.addEventListener('removed',function retire(){release?.();this.removeEventListener('removed',retire)})
    }
    return render(house,kit)
  }
}
function draw(T,root,g){
  const p=new T.Object3D(),parts=[],cream=0xf2dfbb,stone=0xc6b093,wood=0x67462f,terra=0x995338,ink=0x3c3030,gold=0xb28247
  let seed=900
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  function box(x,y,z,w,h,d,t,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ');p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),t])
  }
  const slate=0x403a3a
  for(const [x,z,w,d,b,h,t] of walls)box(x,b+h/2,z,w,h,d,t)
  for(const [x,z,w,d,b] of decks){
    box(x,b-.132,z,w,.238,d,slate)
    const n=Math.ceil(w/(b?1.83:.61)),m=Math.ceil(d/(b?.22:.61))
    for(let j=0;j<n;j++)for(let i=0;i<m;i++){
      const u=x+w*((j+.5)/n-.5),v=z+d*((i+.5)/m-.5)
      box(u,b-.009,v,w/n-.011,.024,d/m-.011,b?(rnd()<.54?wood:0x895537):j%3===1&&i%3===1?ivory:slate)
    }
  }
  for(let j=0;j<24;j++)box(-12.11,(j+1)*4.16/24-.084,-5.64-(j+.5)*5.87/24,1.61,.18,.26,wood)
  for(let j=0;j<24;j++)box(-.52,(j+1)*4.16/24-.084,-4.05-(j+.5)*6.74/24,1.91,.18,.29,wood)
  for(const [x,z,w,d] of [[0,-2.82,26.62,5.64],[-10.56,-8.61,5.32,5.98],[-1.48,-8.61,4.06,5.98],[-7.54,-15.34,11.36,7.48]]){
    box(x,8.24,z,w,.21,d,ivory);box(x,8.41,z,w+.16,.15,d+.12,slate)
  }
  for(let j=0;j<8;j++)box(-7.89+j*.626,8.36,-8.61,.081,.17,6.21,blue)
  const glass=new T.Mesh(new T.BoxGeometry(4.41,.063,6.1),new T.MeshStandardMaterial({color:0xcde5e9,transparent:true,opacity:.26}))
  glass.position.set(-5.7,8.36,-8.61);root.add(glass)
  // Adrianou stone courses, iron lamps, curved canopy and clipped street trees.
  for(const y of [3.61,3.92,7.85,8.23])box(0,y,.09,26.84,.167,.46,ivory)
  for(let j=-5;j<=5;j++){
    const x=j*2.31
    for(const y of j===0||j===3||j===-5?[5.87]:[1.61,5.87]){
      box(x,y,.025,1.43,2.67,.095,blue)
      box(x,y,.086,.055,2.67,.061,slate)
      box(x,y+.63,.086,1.46,.071,.061,slate)
      for(const q of sides)box(x+.84*q,y,.079,.151,2.85,.15,cream)
      box(x,y+1.43,.083,2.03,.22,.29,ivory)
      if(y>5)box(x,y,-.28,1.37,2.66,.16,0x55727e)
    }
  }
  for(const x of planters){
    box(x,2.62,.37,.077,.12,.76,ink)
    box(x,2.47,.71,.31,.46,.33,ink)
    box(x,2.47,.72,.32,.32,.34,0xffdc98)
    box(x,1,.85,.093,1.03,.09,wood)
    for(let j=0;j<40;j++)box(x+.84*rnd()-.42,1.22+.75*rnd(),.85+.77*rnd()-.385,.23,.27,.24,j%2?0x4c6738:0x758431,j*.59,j)
  }
  for(let j=0;j<18;j++){
    const a=(j+.5)*PI/18
    box(1.43*cos(a),3.15+.62*sin(a),.79,.26,.071,1.59,j%4?0x709699:ink,-.41*cos(a))
  }
  function table(x,y,z,w=1.07){
    box(x,y+.796,z,w,.073,.82,y?ink:ivory)
    box(x,y+.392,z,.14,.79,.14,ink)
    for(const q of sides){
      box(x,y+.48,z+q*.65,.51,.079,.46,wood)
      box(x,y+.74,z+q*.859,.54,.53,.067,blue)
      for(const t of sides)box(x+t*.201,y+.24,z+q*.65,.051,.48,.22,wood)
      box(x,y+.852,z+q*.239,.32,.024,.235,ivory)
      box(x+.31,y+.918,z+q*.22,.089,.141,.087,cream)
    }
  }
  for(let j=0;j<10;j++){
    const x=-11.63+j*2.54
    table(x,4.16,-1.16,1.47)
    if(abs(x+.52)>2&&abs(x+9.5)>1.3) table(x,4.16,-4.39,1.47)
  }
  for(const x of [3.06,5.36,8.69,11.36])table(x,0,-4.1)
  for(const x of [-9.58,-7.49,-4.14])table(x,0,-12.39)
  for(const x of [-7.46,-4.01])table(x,0,-8.12)
  for(let j=0;j<8;j++){
    const x=-8.83+j*.72
    box(x,.77,-15.27,.472,.142,.43,0x753a52);box(x,.39,-15.27,.09,.78,.09,ink)
    box(x,2.86,-16.32,.046,2.34,.046,ink)
    box(x,1.93,-16.32,.485,.176,.46,0xd59841)
    for(let t=0;t<4;t++)for(let i=0;i<3;i++){
      box(x+i*.176,1.27+t*.473,-18.55,.127,.32,.141,[gold,blue,red][(i+t)%3])
      box(x+i*.176,1.47+t*.473,-18.55,.055,.12,.064,cream)
    }
  }
  for(let j=0;j<22;j++){
    const y=1.61+.042*j
    box(-10.28,y,-9.1+j*.237,.72,.35,.12,j%2?red:ivory)
  }
  for(const x of [-11.98,-7.38,-3.24]){
    box(x,4.65,-18.31,2.14,.98,.71,slate)
    box(x,5.19,-18.31,2.27,.091,.83,ivory)
    for(let j=0;j<6;j++)box(x-.88+j*.31,5.41,-18.31,.177,.37,.216,wood)
  }
  box(-5.72,2.7,-9.13,.21,5,.19,wood)
  for(let i=0;i<102;i++)box(-5.72+2.43*rnd()-1.215,4.3+rnd()*2.66,-9.13+2.48*rnd()-1.24,.48,.65,.41,i%2?0x6d8439:0x506f31,rnd(),i)
  for(let i=0;i<18;i++){
    box(-7.88+i*.244,4.71,-11.537,.052,.91,.061,ivory,i%2?.32:-.32)
    box(-7.88+i*.244,4.71,-5.716,.052,.91,.061,ivory,i%2?.32:-.32)
  }
  // Gold discs along the long first-floor dining room.
  for(let j=-5;j<=5;j++){
    const x=j*2.28
    if(x<.83&&x>-3.47||x<-8)continue
    box(x,6.13,-5.67,.98,1.46,.081,ink)
    for(let i=0;i<16;i++)box(x,6.27,-5.61,.71,.104,.06,gold,i*PI/16)
    box(x,5.67,-5.59,.47,.131,.05,ivory)
    box(x,7.98,-2.83,1.85,.084,.143,0xfbeec8)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}

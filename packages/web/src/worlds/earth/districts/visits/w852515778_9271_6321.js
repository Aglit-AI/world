// © OpenStreetMap contributors w852515778 n6472138954 n2836994811.
// stoneathens.com dining and atrium images. Inferred partitioning, 33 frontage, residential wing and stairs.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const site={"id":"w852515778","name":"Stone & 33 Adrianou","origin":[37.9759482,23.724293,0.9806127339009302,0.19595577590707364],"shift":[-5.77,0.675],"anchors":[[-3.65,-16.04],[-5.53,-8.51],[-1.77,-7.57],[-2.71,-2.86],[1.06,-2.39],[0.11,1.85],[-11.65,-0.5],[-8.36,-17.45]],"height":8.89,"source":"https://stoneathens.com/"}
const [,,c,s]=site.origin,levels=[["G",0,[[-6,-9,2.2,9,"Gallery stairs"],[-3.8,-4.2,6.1,4.2,"Stone dining room"],[-3.8,-9,6.1,4.8,"Fountain court"],[2.3,-2.5,3.7,2.5,"33 All Day"],[2.3,-4.2,3.7,1.7,"33 service bar"],[-6,-13,4.5,4,"Kitchen"],[-6,-17,2.3,4,"Pantry"],[-3.7,-17,2.2,4,"Staff room"]]],["1",4.05,[[-6,-9,2.2,9,"Stair gallery"],[-3.8,-4.2,6.1,4.2,"Adrianou salon"],[-3.8,-9,2.4,4.8,"Fountain overlook"],[2.3,-4.2,3.7,4.2,"Private dining"],[-6,-12,4.5,3,"Landing"],[-6,-17,2.5,5,"Bedroom"],[-3.5,-14.5,2,2.5,"Kitchenette"],[-3.5,-17,2,2.5,"Bath"]]]]
const {PI,abs,sin,cos}=Math,sides=[-1,1],steps=[[-4.9,0,-2,4.05,-8.4,1.93]]
const ivory=0xf6f1e9,iron=0x302c2b,leaf=0x587241,oak=0xa26742,water=0x79a4a4
const walls=[],decks=[],H=8.2
function wall(x,z,w,d,b=0,h=H,t=ivory){walls.push([x,z,w,d,b,h,t])}
for(const [l,r] of [[-6,-3.19],[-.81,3.07],[5.11,6]])wall((l+r)/2,-.11,r-l,.22)
wall(0,-.11,12,.22,3,H-3)
wall(-5.9,-8.5,.2,17)
wall(-3.75,-16.9,4.5,.2)
wall(-1.6,-13,.2,8)
wall(.4,-8.9,3.8,.2)
wall(2.2,-6.45,.2,4.9)
wall(4.15,-4.1,3.7,.2)
wall(5.9,-2,.2,4)
for(const z of [-.55,-3.65])wall(2.3,z,.16,1.1)
wall(-3.8,-5.16,.1,6.38,0,4.98,oak)
wall(-4.9,-8.49,2.2,.16,0,3.99)

wall(-3.69,-15,.13,4,0,3.95)
for(const x of [-5.65,-3.72,-1.94])wall(x,-13,.57,.12,0,4)
wall(-3.5,-15,.13,4,4.05,4)
wall(-2.01,-14.5,.82,.13,4.05,4)
wall(-5.58,-12,.8,.13,4.05,4)
wall(-3.48,-12,.8,.13,4.05,4)
wall(-1.42,-6.6,.09,4.8,4.05,.96,iron)
wall(.42,-4.22,3.8,.09,4.05,.96,iron)
decks.push([0,-2.1,12,4.2,0],[-1.85,-6.6,8.3,4.8,0],[-3.75,-13,4.5,8,0],
 [0,-1,12,2,4.05],[1.1,-3.1,9.8,2.2,4.05],[-2.6,-6.6,2.4,4.8,4.05],[-4.9,-8.7,2.2,.6,4.05],[-3.75,-13,4.5,8,4.05])
wall(1.78,-6.66,.74,3.4,0,.55,water)
for(const y of [0,4.05]){
 wall(4.44,-3.61,2.37,.71,y,1,oak)
 wall(-2.02,-11.04,.63,1.59,y,.89,oak)
}
wall(-4.97,-15.49,1.29,2.38,4.05,.55,oak)
wall(-2.55,-16.33,1.47,.7,4.05,.61,ivory)
wall(-5.45,-15.42,.6,2.65,0,2.22,oak)
wall(-2.06,-15.6,.44,2.21,0,1.75,oak)
const tables=[[.58,-2.98,0],[.11,-5.21,0],[.11,-7.56,0],[.65,-3,4.05],[-4.85,-.99,4.05],[4.09,-1,4.05],[-4.78,1.5,0],[.55,1.5,0]]
for(const [x,z,y] of tables)wall(x,z,1.02,.79,y,.78,oak)
function layout({entry,room}){
 entry(-2,0,2.38);entry(4.09,0,2.04)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set(),env={}
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===8)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,(T,root)=>draw(T,root,env))
  for(const h of hosts)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,env)
  }
}
function adapt(a,frame,g){
  const [ax,az]=frame.position(...site.origin.slice(0,2)),X=ax+site.shift[0],Z=az+site.shift[1]
  const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
  const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const base=a.interior,render=a.drawElevation,plans=a.plans
  const obstacles=walls.map(([x,z,w,d,b,h])=>[x,b,z,w,h,d])
  for(const [id,y,rooms] of levels.slice(1))plans.push({...plans[0],id,y,floorLabel:id,doors:[],features:[],footprints:[],
    rooms:rooms.map(([x,z,w,d,name],j)=>({id:site.id+'-'+id+'-'+j,name,x,z,w,d,kind:'hall'}))})
  for(const [k,[x,y,z,h,b]] of steps.entries())for(const n of [k,k+1])plans[n].features.push({id:site.id+'-flight-'+k+'-'+n,connectionId:site.id+'-flight-'+k,name:'Stairs',kind:'stairs',x,z:n===k?z:b,to:[plans[n===k?k+1:k].id]})
  let floor,oy=0
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    for(const [k,[u,l,t,h,b,w]] of steps.entries())if(abs(u-x)<w/2&&z<=t&&z>=b){
      const r=(z-t)/(b-t),v=l+r*(h-l)
      if(abs(y-v)<1.13)return [r<.5?k:k+1,v]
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
    return {name:site.name,id:p.id,plans,x,z,room:room?.name??'Stairs',planAngle:Math.atan2(s,c),obstacles}
  }
  a.blockedAt=(u,v)=>{
    const [x,z]=local(u,v),y=feet()
    return walls.some(([l,t,w,d,b,h])=>abs(x-l)<w/2&&abs(z-t)<d/2&&b+h>y+.36&&b<y+1.74)
  }
  a.interior=(house,kit)=>{
    base(house,{...kit,store:null})
    floor=kit.ground(...world(-2,0))+.05;g.ground=kit.ground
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
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-6,6,0,4.2],[-6,2.3,4.2,9],[-6,-1.5,9,17]])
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
  for(const [x,z,w,d,b,h,t] of walls)box(x,b+h/2,z,w,h,d,t)
  for(const [x,z,w,d,b] of decks){
    box(x,b-.126,z,w,.23,d,stone)
    const n=Math.ceil(w/.5),m=Math.ceil(d/.5)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=x-w/2+(i+.5)*w/n,v=z-d/2+(j+.5)*d/m
      box(u,b-.004,v,w/n-.009,.024,d/m-.009,b?(i%3&&j%3?cream:(i+j)%2?ink:ivory):rnd()>.45?0xd6c4ab:0xe3d1ba)
      if(b&&!(i%3||j%3))for(const k of sides)for(const l of sides)box(u+k*.082,b+.011,v+l*.082,.102,.008,.102,ink,0,.785)
    }
    if(!b){box(x,8.18,z,w,.2,d,ivory);box(x,8.34,z,w,.12,d,terra)}
  }
  for(let j=0;j<24;j++)box(-4.9,4.05*(j+1)/24-.104,-2-(j+.5)*6.4/24,1.99,.209,.272,oak)
  for(const y of [0,4.05]){
    for(const x of [-4.6,-2,.01,1.49,4.11]){
      const w=x===-4.6||x===4.11?2.17:1.09
      if(!y&&x===-2||!y&&x===4.11)continue
      for(const z of [.035,-.25]){
        box(x,y+1.91,z,w,1.77,.075,iron)
        for(const i of sides)for(const j of sides)box(x+i*w*.234,y+1.91+j*.403,z,w*.404,.713,.085,j===1?0x748086:0x504943)
        box(x,y+.998,z,w+.14,.09,.24,ivory)
      }
    }
    box(0,y+3.85,.13,12,.23,.41,ivory)
    for(const x of [-3.19,-.81,3.07,5.11])box(x,y+1.48,.036,.081,2.96,.099,iron)
    for(let j=0;j<8;j++){
      box(3.41+j*.29,y+1.165,-3.63,.105,.33,.12,j%2?leaf:terra)
      box(3.41+j*.29,y+1.368,-3.63,.057,.13,.061,gold)
    }
    for(let j=0;j<3;j++)box(-2,y+1,-11.53+j*.49,.44,.253,.36,ivory)
    for(let j=0;j<6;j++){
      const z=-1.7-j*1.35
      box(-2,y+3.2,z,.025,1.4,.025,iron)
      box(-2,y+2.51,z,.36,.173,.36,cream)
    }
  }
  // Raised metal letters and the cane balcony above the lane.
  const glyph={S:'111100111001111',T:'111010010010010',O:'111101101101111',N:'101111111111101',E:'111100110100111',3:'111001111001111'}
  function sign(x,y,str){
    Array.from(str).forEach((ch,k)=>Array.from(glyph[ch]).forEach((v,i)=>{
      if(v==='1')box(x+k*.323+i%3*.07,y-Math.floor(i/3)*.074,.064,.072,.075,.063,gold)
    }))
  }
  sign(-.12,4.81,'STONE');sign(3.86,3.51,'33')
  box(-4.6,4,.54,2.74,.19,1.07,ivory)
  for(let j=0;j<17;j++)box(-5.88+j*.16,4.56,1,.033,1.03,.04,iron)
  box(-4.6,5.06,1,2.7,.055,.065,iron)
  for(let j=0;j<48;j++)box(-5.88+j*.25,8.35,.02,.168,.157,.43,terra)
  for(const [x,z,y] of tables){
    box(x,y+.784,z,1.06,.066,.82,oak)
    for(const i of sides){
      box(x+i*.31,y+.832,z,.278,.028,.27,ivory)
      box(x+i*.79,y+.44,z,.47,.07,.51,oak)
      box(x+i, y+.79,z,.058,.415,.48,z>0?0x697358:0xe3bc80)
      for(const j of sides){
        box(x+i,z>0?.51:y+.51,z+j*.231,.053,1.02,.053,wood)
        box(x+i*.61,y+.236,z+j*.231,.043,.47,.043,wood)
      }
    }
    box(x,y+.927,z,.123,.22,.115,water);box(x,y+1.09,z,.167,.138,.172,0xb33c42)
  }
  for(let j=0;j<18;j++)for(let i=0;i<9;i++)box(-5.66+j*.65+(i%2)*.17,-.08,.19+i*.385,.633,.15,.369,rnd()>.5?0x958b83:0x847f79)
  for(let i=0;i<15;i++){
    const z=-8.1+i*.204
    box(1.99,2.37,z,.08,3.92,.176,rnd()>.5?water:0xabc5bc)
    box(1.91,.61,z,.35,.075,.135,ivory)
  }
  for(const [x,y,z] of [[1.24,0,-8.11],[1.24,0,-5.08],[-1.5,4.05,-6.3],[-1.5,4.05,-8],[-4.55,4.05,.61],[1.69,0,.56]]){
    box(x,y+.34,z,.51,.68,.52,terra)
    for(let j=0;j<16;j++){
      const a=j*PI/8
      for(let i=0;i<7;i++){
        const r=.082*i
        box(x+r*cos(a),y+.74+.54*sin(i*.4)+.12*cos(j*2),z+r*sin(a),.16,.047,.076,j%2?leaf:0x809b48,.99-i*.314,-a)
      }
    }
  }
  for(let j=0;j<7;j++){
    box(-1.84,7.98,-1-j*1.14,7.92,.21,.13,oak)
    for(let i=0;i<9;i++)box(-.63+.08*sin(i),7.8-i*.106,-1-j*1.14,.135,.162,.136,leaf)
  }
  box(-4.97,4.75,-15.45,1.37,.31,2.36,cream)
  box(-4.97,4.96,-16.23,.91,.163,.49,ivory)
  box(-4.97,4.94,-14.97,1.37,.21,1.43,water)
  for(let j=0;j<4;j++)for(let i=0;i<6;i++)box(-5.11,.29+j*.51,-16.43+i*.39,.19,.343,.31,i%2?cream:terra)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}

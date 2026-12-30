// map-ref: peranakan267 · Former Tao Nan School, 39 Armenian Street
// OpenFreeMap 20261220_080001_pt 14/12918/8133 grouped 23044220,
// POI 1273485262. straits-visit owns the sculpture and central balcony.
// https://www.nhb.gov.sg/peranakanmuseum/-/media/tpm2023/documents/edu/anak-anak-activity-trail_tpm_21feb23-low-res.pdf#page=2
// https://www.singaporeartmuseum.sg/-/media/sam/files/exhibitions/sb2016/sb2016-shortguide-lowres.pdf?inline=1#page=30
// https://wonderwall.sg/places/peranakan-museum-reopens
// https://www.venuexplorer.com.sg/uploads/lobby.png
// https://www.theblueandgold.sg/post/looking-for-my-peranakan-muse-um
// 2016 plan, 2023 trail and photographs. Room dimensions, door track,
// furniture positions, stair proportions and display arrangement estimated.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='peranakan267',name='Peranakan Museum',entryId=id+'-armenian'
const white='#fff5df',jade='#98c8b8',gold='#b99454',ink='#2e3132',wood='#72462f',sides=[-1,1]
export function apply(data,frame,key,i,j){
 if(i!==12918||j!==8133)return
 const [a,b]=frame.position(1.2943,103.8492),matches=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  const r=h.rim?.[0]
  if(!r||Math.hypot(h.x-a,h.z-b)>38)continue
  const at=(x,z)=>r.findIndex(([p,q])=>Math.hypot(p-a-x,q-b-z)<1.05)
  const l=at(-1.8,13.5),u=at(3.6,5.1)
  if([l,u,at(-32.2,4.5),at(-9,-11),at(10.2,2.1),at(-3,21.2)].includes(-1))continue
  const edge=(l+1)%r.length===u?l:(u+1)%r.length===l?u:-1
  if(edge>=0)matches.push({h,r,l,u,edge})
 }
 if(matches.length!==1)return
 const [{h,r,l,u,edge}]=matches
 if(h.authored||h.protected||h.campusArt||h.model||h.profile||h.part||h.tiered||h.residence||h.lift||h.rim.length!==1)return
 const [x,z]=r[l],[p,q]=r[u],X=(x+p)/2,Z=(z+q)/2,yaw=Math.atan2(z-q,p-x)
 const c=Math.cos(yaw),s=Math.sin(yaw),W=Math.hypot(p-x,z-q)/2
 const world=(a,b)=>[X+a*c+b*s,Z+b*c-a*s]
 const local=(a,b)=>[(a-X)*c-(b-Z)*s,(a-X)*s+(b-Z)*c]
 const ring=r.map(t=>local(...t))
 function inside(x,z){
  let v=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[p,q]=ring[j]
   if((b>z)!==(q>z)&&x<a+(p-a)*(z-b)/(q-b))v=!v
  }
  return v
 }
 if(W<4.8||![[-12,-16],[-12,-4.6],[4.6,-17.5],[-4.6,-17.5]].every(t=>inside(...t)))return
 const art=museum({world,local,inside,X,Z,c,s,W,yaw,edge})
 Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,height:Math.max(15.6,h.height),shape:'flat',pitched:false,unknown:false,colour:jade})
 const fits=data.treeFits,old=data.mask?.paving
 function paved(a,b,r=0){
  const [x,z]=local(a,b)
  return (Math.abs(x)<=1.8+r&&z>=-r&&z<=5+r)||(Math.abs(x)<=4.6+r&&z<=0&&z>=-17.5-r)||
   (x>=-12-r&&x<=-4.6&&z<=-4.6+r&&z>=-16-r)
 }
 if(fits)data.treeFits=(a,b,r=0)=>!paved(a,b,r)&&fits(a,b,r)
 if(data.mask)data.mask.paving=(a,b)=>paved(a,b)||!!old?.(a,b)
}

function museum({world,local,inside,X,Z,c,s,W,yaw,edge}){
 const H=4.8,cap=9.55,door={id:entryId,x:X,z:Z,normal:yaw,length:2.4,primary:true}
 const pieces=[],contacts=[],obstacles=[],lights=[],leaves=[],glass=[]
 const level=(key,y)=>({building:id,id:key,y,floorLabel:key,partial:true,estimated:true,revision:2,
  source:'https://www.nhb.gov.sg/peranakanmuseum/-/media/tpm2023/documents/edu/anak-anak-activity-trail_tpm_21feb23-low-res.pdf#page=2',
  rooms:[],features:[],doors:[],footprints:[],windows:[],furniture:[]})
 const lobby=level('1',0),landing=level('2',H),plans=[lobby,landing]
 function room(f,id,name,x,z,w,d,kind='hall'){
  f.rooms.push({id,name,x,z,w,d,kind})
 }
 room(lobby,'lobby','Lobby',-4.6,-17.5,9.2,17.5)
 room(lobby,'origins','Origins',-12,-16,7.4,11.4)
 room(landing,'landing','Upper Landing',-4.6,-17.5,9.2,1.9)
 lobby.doors.push([0,0,2.4,0],[-4.6,-6.6,0,2.6])
 lobby.features.push({id:entryId,kind:'exit',name:'Armenian Street',x:0,z:0,publicEntry:true,outdoors:true,to:[]},
  {id:id+'-desk',kind:'service',name:'Visitor Services',x:1.95,z:-4,to:[]})
 function piece(x,z,w,d,lo,hi,color,type){
  const p={x,z,w,d,lo,hi,color}
  if(color)pieces.push(p)
  if(!type)return
  contacts.push({...p,type})
  if(type!=='smooth')return
  obstacles.push([x,lo,z,w,hi-lo,d])
  for(const f of plans){
   if(lo>=f.y+1.85||hi<=f.y+.13)continue
   if(f===landing&&(z-d/2> -11.9||x+w/2< -4.6))continue
   if(hi<f.y+1.5)f.furniture.push([x,z,w,d])
   else f.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*d/2])})
  }
 }
 const wall=(...a)=>piece(...a,'smooth')
 const floor=(x,z,w,d,y,col)=>piece(x,z,w,d,y-.18,y,col,'roof')
 function pane(x,z,w,lo,hi){
  glass.push({x,z,w,lo,hi})
  wall(x,z,w,.036,lo,hi,null)
 }
 floor(0,-8.75,9.2,17.5,0,null)
 floor(-8.3,-10.3,7.4,11.4,0,'#634f41')
 floor(-8.4,-10.3,7.2,11.4,H,ink)
 floor(-4.7,-6.6,.2,2.6,H,ink)
 floor(0,-8.75,9.2,17.5,cap+.18,white)
 floor(0,-16.55,9.2,1.9,H,wood)
 wall(0,-17.6,9.2,.2,0,cap,white)
 wall(4.7,-8.75,.2,17.5,0,cap,white)
 wall(-4.7,-2.65,.2,5.3,0,cap,white)
 wall(-4.7,-12.7,.2,9.6,0,cap,white)
 wall(-4.7,-6.6,.2,2.6,3.25,H-.18,white)
 wall(-4.7,-6.6,.2,2.6,H,cap,white)
 for(const z of [-4.5,-16.1])wall(-8.4,z,7.2,.2,0,H-.18,ink)
 wall(-12.1,-10.3,.2,11.4,0,H-.18,ink)
 // Keep this edge's upper centre back from the existing sculpture slab.
 for(const k of sides){
  wall(k*(W+2.65)/2,0,W-2.65,.32,-1,15.6,jade)
  pane(k*1.95,-.135,1.4,0,2.9)
  for(const x of [1.225,2.625])wall(k*x,-.135,.05,.09,0,2.9,ink)
  const outline={kind:'partition',points:[]}
  lobby.footprints.push(outline)
  leaves.push({k,x:k*.6,outline})
  for(const x of [2.98,4.28]){
   piece(k*x,.22,.36,.26,0,13.72,white)
   for(const y of [0,4.43,9.19,13.45])piece(k*x,.25,.55,.36,y,y+.24,white)
  }
 }
 pane(0,-.135,5.3,2.9,3.38)
 piece(0,-.135,5.3,.1,2.89,2.96,ink)
 wall(0,-1.44,5.3,.2,3.38,6.95,jade)
 floor(0,-.75,4.9,1.18,6.95,jade)
 for(const k of sides)wall(k*2.55,-.75,.2,1.18,3.38,6.95,white)
 floor(0,-.67,4.9,1.34,3.56,white)
 piece(0,-.13,5.3,.08,3.33,3.38,white)
 wall(0,0,5.3,.32,6.95,15.6,jade)
 for(const y of [9.25,13.72,14.45,15.38])piece(0,.21,W*2,.26,y,y+.16,white)
 for(const x of [-1.72,0,1.72]){
  piece(x,.2,1.28,.08,9.86,12.77,'#355956')
  for(const k of sides)piece(x+k*.69,.24,.1,.19,9.8,12.8,white)
  for(let i=0;i<16;i++)piece(x,.265,1.26,.05,10+.165*i,10.065+.165*i,jade)
 }
 // Twin stair runs around the atrium. Only the connecting landing upstairs.
 const start=8.4,run=7.2,count=28,rise=H/count,step=run/count
 const splitZ=-(start+run/2),topZ=-(start+run)
 // Exclude both solid flights but keep the entire L1 bench bay below
 // the connecting landing, linked to the entrance by the central aisle.
 lobby.rooms[0].visitRings=[[[-4.6,0],[4.6,0],[4.6,-start],[2.45,-start],
  [2.45,topZ],[4.6,topZ],[4.6,-17.5],[-4.6,-17.5],[-4.6,topZ],
  [-2.45,topZ],[-2.45,-start],[-4.6,-start]]]
 const stair=(x,z)=>Math.abs(x)>=2.45&&Math.abs(x)<=4.6&&z<=-start&&z>topZ
 for(const k of sides){
  const x=k*3.525,key=id+'-stair-'+k
  room(lobby,key,'Stairs',x-1.075,splitZ,2.15,run/2,'stairs')
  room(landing,key,'Stairs',x-1.075,topZ,2.15,run/2,'stairs')
  for(const f of plans)f.features.push({id:key+f.id,connectionId:key,kind:'stairs',name:'Stairs',
   x,z:f===lobby?-8.05:-16.18,to:[f===lobby?'2':'1']})
  for(let i=0;i<count;i++){
   const y=(i+1)*rise,z=-start-(i+.5)*step
   piece(x,z,2.15,step,0,y,wood,'thing')
   piece(x,z+.105,2.1,.028,y,y+.008,gold)
   piece(k*2.5,z,.13,step,0,y+1,null,'smooth')
   piece(k*2.5,z,.1,.105,y,y+.93,white)
   piece(k*2.5,z,.13,step,y+.93,y+1,wood)
  }
 }
 wall(0,-15.66,4.9,.12,H,H+1.04,null)
 for(let i=-13;i<=13;i++)piece(i*.18,-15.66,.085,.085,H,H+.97,white)
 piece(0,-15.66,4.9,.12,H+.97,H+1.04,wood)
 // Brown visitor bench behind the stair, clear beneath the upper landing.
 const seatZ=-17.06
 wall(0,seatZ,2.78,.56,0,.52,null)
 for(const k of sides)piece(k*1.14,seatZ,.12,.46,0,.42,wood)
 for(let i=-1;i<=1;i++)piece(0,seatZ+.185*i,2.78,.175,.42,.52,wood)
 wall(0,seatZ-.29,2.78,.07,.52,1.02,null)
 for(let i=-8;i<=8;i++)piece(i*.16,seatZ-.29,.09,.07,.52,.96,wood)
 piece(0,seatZ-.29,2.78,.07,.96,1.02,wood)
 wall(3.18,-4,1,3.3,0,1.06,null)
 piece(3.18,-4,.9,3.2,0,.96,wood)
 piece(3.18,-4,1,3.3,.96,1.06,white)
 for(let i=-7;i<=7;i++)piece(2.71,-4+.2*i,.04,.035,.08,.92,gold)
 piece(3.18,-4,.18,.35,1.06,1.28,ink)
 piece(3.18,-4,.08,.66,1.28,1.69,ink)
 for(const k of sides)for(const z of [-2.2,-7.96]){
  wall(k*2.07,z,.5,.5,0,cap,white)
  for(const h of [0,4.3,8.98])piece(k*2.07,z,.62,.62,h,h+.35,jade)
 }
 // Origins family wall. Original schematic portraits, no archival imagery.
 for(let j=0;j<5;j++)for(let i=-5;i<=5;i++){
  if(Math.abs(i)<=1&&j>=1&&j<=2)continue
  const x=-8.3+i*.595,y=.72+j*.60
  const w=i%2?.5:.54,h=i%2?.53:.47
  piece(x,-15.95,w,.1,y,y+h,(i+j)%3?wood:gold)
  piece(x,-15.89,w-.065,.02,y+.036,y+h-.036,white)
  piece(x,-15.87,w-.13,.02,y+.07,y+h-.07,(i+j)%2?'#c3a982':'#a29487')
  for(const n of i%2?[0]:[-.09,.09]){
   piece(x+n,-15.85,.14,.02,y+.07,y+.20,ink)
   piece(x+n,-15.85,.084,.02,y+.20,y+.297,'#67483b')
  }
 }
 piece(-8.3,-15.95,1.7,.1,1.31,2.44,ink)
 piece(-8.3,-15.89,1.6,.02,1.36,2.39,'#d5b985')
 for(let i=-2;i<=2;i++){
  piece(-8.3+i*.28,-15.87,.225,.02,1.39,1.91-.06*Math.abs(i),i%2?wood:ink)
  piece(-8.3+i*.28,-15.87,.132,.02,1.91-.06*Math.abs(i),2.095-.06*Math.abs(i),'#866147')
 }
 wall(-8.3,-15.915,6.5,.17,.72,3.65,null)
 for(let j=0;j<6;j++){
  const z=-6.75-j*1.34
  piece(-11.96,z,.08,1.08,.66,3.57,j%2?'#967860':'#795b4b')
  for(let i=0;i<6;i++)piece(-11.91,z,.02,.74-.03*i,1.54+.095*i,1.56+.095*i,white)
 }
 for(const [x,y,z] of [[0,3.1,-2.25],[0,6.6,-7],[0,7.4,-12.8],[0,8.55,-16.5],
   [-8.3,4,-7],[-8.3,4,-13.8]]){
  lights.push([x,y,z])
  piece(x,z,.045,.045,y+.28,x===0?cap:H-.18,ink)
  for(const k of sides)piece(x,z,.48,.48,y+k*.29-.02,y+k*.29+.02,gold)
 }
 let origin,base,terrain,grid,last=0,open=0,live
 function sync(){
  for(const l of leaves){
   l.x=l.k*(.6+1.32*open)
   l.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[l.x+a*.6,b*.04])
   if(l.group)l.group.position.x=l.x
   if(l.hit){
    const [x,z]=world(l.x,0)
    l.hit.x=origin.x+x;l.hit.z=origin.z+z
   }
  }
  live=obstacles.concat(leaves.map(l=>[l.x,0,0,1.2,2.88,.08]))
  plans[0]={...lobby}
 }
 sync()
 function tick(initial=false){
  const p=G.player?.pos
  if(!origin||!p||base==null)return
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
  if(!initial&&dt<.004)return
  last=now
  const [x,z]=local(p.x-origin.x,p.z-origin.z)
  const target=Math.abs(p.y-origin.y-base)<2.5&&Math.abs(x)<2.2&&Math.abs(z)<3.9?1:0
  const next=initial?target:open+Math.max(-4*dt,Math.min(4*dt,target-open))
  if(next!==open||initial){open=next;sync()}
 }
 const artRoom=(x,z)=>x< -4.6&&x>=-12&&z<=-4.6&&z>=-16
 const hall=(x,z)=>Math.abs(x)<=4.6&&z<=0&&z>=-17.5
 const apron=(x,z)=>Math.abs(x)<=1.8&&z>=0&&z<=5
 function height(x,z,y){
  if(artRoom(x,z))return 0
  if(!hall(x,z))return
  if(stair(x,z))return Math.min(count,1+Math.floor((-z-start)/step))*rise
  if(z<=-15.6&&y>H/2)return H
  return 0
 }
 function feet(){return origin&&G.player?.pos?G.player.pos.y-origin.y-base:0}
 function grade(x,z){
  const i=Math.max(0,Math.min(5,Math.floor((x+1.8)/.6))),u=(x+1.8)/.6-i,t=z/5
  return u>t?base*(1-t)+grid[i+1]*t:base*(1-t)+grid[i]*(t-u)+grid[i+1]*u
 }
 return {id,name,door,entryId,approach:8,pitch:-.1,streetEdges:new Set([edge]),splitContact:i=>i===edge,
  wall(){},roof(){return false},tickEntry:()=>tick(),
  components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
   id:id+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:i===3?'2':'1',control:'always',groupId:id,color:'#ffe5bd'}}))],
  blockedAt(a,b){
   const [x,z]=local(a,b)
   if(Math.abs(x)>40||z>6||z< -40)return false
   tick()
   const h=height(x,z,feet())
   if(h==null&&!apron(x,z)&&inside(x,z))return true
   if(Math.abs(z)<.04&&leaves.some(l=>Math.abs(x-l.x)<.6))return true
   return contacts.some(p=>p.type==='smooth'&&p.lo<(h??0)+1.75&&p.hi>(h??0)+.13&&
    Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
  },
  walkAt(a,b){
   if(base==null)return
   const [x,z]=local(a,b)
   tick()
   if(apron(x,z))return grade(x,z)
   const h=height(x,z,feet())
   if(h!=null)return base+h
  },
  mapAt(a,b,y){
   if(base==null)return
   const [x,z]=local(a,b),rel=y+terrain(X,Z)-base,h=height(x,z,rel)
   if(h==null||z>=0||rel<h-.6||rel>h+2.2)return
   const upper=stair(x,z)?z<=splitZ:h>H/2
   const f=upper?landing:lobby
   return {name,plans,id:f.id,room:artRoom(x,z)?'Origins':stair(x,z)?'Stairs':f.rooms[0].name,
    planAngle:-yaw,x,z,obstacles:live,outline:true}
  },
  interior(b,{ground,offset,store,solid,tri}){
   terrain=ground;origin=offset
   base=ground(...world(0,5))+.055
   grid=Array.from({length:7},(_,i)=>ground(...world(-1.8+.6*i,5))+.015)
   function node(i,t){
    const [x,z]=world(-1.8+.6*i,5*t)
    return [x,t?grid[i]:base,z]
   }
   for(let i=0;i<6;i++){
    const a=node(i,0),b=node(i+1,0),c=node(i+1,1),d=node(i,1)
    tri(a,d,c,white);tri(a,c,b,white)
   }
   b.doors.push({...door,y:base})
   for(const l of leaves)l.hit=null
   if(!store||!origin)return
   tick(true)
   function hit(x,z,w,d,lo,hi,type,extra){
    const [a,b]=world(x,z),y=origin.y+base
    return store.add(solid(a+origin.x,b+origin.z,w/2,d/2,yaw,y+lo,y+hi,type,{noGrip:true,...extra}))
   }
   for(const p of contacts)hit(p.x,p.z,p.w,p.d,p.lo,p.hi,p.type,{stair:p.type==='thing'})
   hit(0,2.5,3.6,5,Math.min(base,...grid)-base-.18,Math.max(base,...grid)-base,'smooth',{
    sampleTop(a,b){
     const [x,z]=local(a-offset.x,b-offset.z)
     return offset.y+grade(x,z)
    }
   })
   for(const l of leaves)l.hit=hit(l.x,0,1.2,.08,0,2.88,'smooth',{sweepRadius:2.6})
  },
  drawElevation(b,{i,T,box,parent,base:groundY,signs}){
   if(i!==edge)return false
   const y=base??groundY
   const top=(b.base??groundY)+b.height
   if(top>y+15.6)box(X,(top+y+15.6)/2,Z,2*W,top-y-15.6,.32,yaw,jade)
   for(const p of pieces){
    const [x,z]=world(p.x,p.z)
    box(x,y+(p.lo+p.hi)/2,z,p.w,p.hi-p.lo,p.d,yaw,p.color)
   }
   const root=new T.Group()
   root.position.set(X,y,Z);root.rotation.y=yaw;parent.add(root)
   const release=terrain&&bindVisitSlab(terrain,parent,[X,Z,c,s],[[-4.6,4.6,0,17.5],[-12,-4.6,4.6,16]])
   const covers=G.sys.rainCovers??=new Map()
   covers.set(root,[{x:0,z:-8.75,w:9.2,t:17.5,bottom:-.18,top:cap+.18},
    {x:-8.3,z:-10.3,w:7.4,t:11.4,bottom:-.18,top:H}])
   const benchRoom={get inside(){
    const pos=G.player?.pos
    if(!origin||!pos||Math.abs(feet())>.62)return false
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    return Math.abs(x)<2.25&&z>=seatZ-.04&&z< -15.45
   }}
   const [bx,bz]=world(0,seatZ)
   if(origin)addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(bx,y,bz),origin,benchRoom)
   const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(1,1,1,12)
   const clear=new T.MeshStandardMaterial({color:0xbadbe0,transparent:true,opacity:.23,side:T.DoubleSide,
    depthWrite:false,roughness:.14,forceSinglePass:true})
   const marbleTrim=new T.MeshStandardMaterial({color:white})
   const metal=new T.MeshStandardMaterial({color:gold,metalness:.42,roughness:.39})
   const glow=new T.MeshBasicMaterial({color:'#ffe8c1'})
   function mesh(parent,g,m,x,y,z,w,h,d){
    const o=new T.Mesh(g,m)
    o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o)
    if(m===clear)o.userData={componentId:id+'-glass',glass:true,lightSource:false}
    return o
   }
   for(const p of glass)mesh(root,plane,clear,p.x,(p.lo+p.hi)/2,p.z,p.w,p.hi-p.lo,1)
   const groups=[]
   for(const l of leaves){
    const g=l.group=new T.Group()
    groups.push(g);root.add(g);g.position.x=l.x
    mesh(g,plane,clear,0,1.44,0,1.12,2.76,1).onBeforeRender=()=>tick()
    for(const k of sides){
     mesh(g,cube,metal,k*.58,1.44,0,.04,2.88,.08)
     mesh(g,cube,metal,0,1.44+k*1.41,0,1.12,.06,.08)
    }
   }
   // The arched head over the open Origins passage starts above 2.4 m.
   const arch=new T.Shape()
   arch.moveTo(-1.3,.86);arch.lineTo(-1.3,0)
   for(let n=1;n<=25;n++){
    const t=Math.PI*n/25
    arch.lineTo(-1.3*Math.cos(t),.85*Math.sin(t))
   }
   arch.lineTo(1.3,.86);arch.closePath()
   mesh(root,new T.ExtrudeGeometry(arch,{depth:.2,bevelEnabled:false}),marbleTrim,-4.8,2.39,-6.6,1,1,1).rotation.y=Math.PI/2
   const pixels=new Uint8Array(128*128*4)
   for(let i=0;i<128;i++)for(let j=0;j<128;j++){
    const q=214+Math.round(4*Math.sin(i*.22+j*.13)-19*Math.exp(-65*Math.sin((i+2*j)*Math.PI/128)**2))-(i===0||j===0?32:0)
    pixels.set([q+9,q+6,q,255],4*(i*128+j))
   }
   const tex=new T.DataTexture(pixels,128,128)
   tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.repeat.set(12,23);tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true
   const marble=new T.MeshStandardMaterial({map:tex,roughness:.33})
   mesh(root,cube,marble,0,-.09,-8.75,9.2,.18,17.5)
   lights.forEach(([x,h,z],n)=>{
    mesh(root,drum,glow,x,h,z,.21,.54,.21).userData={componentId:id+n,lightSource:true}
    const light=new T.PointLight(0xffe5bd,n<4?45:31,11,2)
    light.position.set(x,h-.36,z);light.userData={componentId:id+n,lightSource:true};root.add(light)
   })
   // Geometric flower panel above the reception counter.
   const petal=new T.CircleGeometry(1,16)
   const rose=new T.MeshStandardMaterial({color:'#bf5367'})
   const leaf=new T.MeshStandardMaterial({color:'#2b756b'})
   for(let n=0;n<12;n++){
    const t=Math.PI*n/6
    const o=mesh(root,petal,n%2?rose:leaf,4.58,2.53+.54*Math.sin(t),-4+.54*Math.cos(t),.41,.126,1)
    o.rotation.y=-Math.PI/2;o.rotateZ(t)
   }
   mesh(root,petal,metal,4.575,2.53,-4,.16,.16,1).rotation.y=-Math.PI/2
   const [a,d]=world(0,-1.335)
   signs.push({name:'PERANAKAN MUSEUM',engraved:true,projection:.012,letterHeight:.26,plaque:y+3.95,
    theme:{tint:jade},front:{a,c:d,nx:s,nz:c,l:4.38}})
   plane.addEventListener('dispose',function cleanup(){
    plane.removeEventListener('dispose',cleanup)
    release?.();covers.delete(root)
    for(const m of [clear,metal,glow,marble,marbleTrim,tex,rose,leaf])m.dispose()
    for(const l of leaves)if(groups.includes(l.group))l.group=null
   })
   return true
  }}
}

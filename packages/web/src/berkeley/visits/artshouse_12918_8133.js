// map-ref: sg-arts-house-west-stair · 2026-12-28
// 1 Old Parliament Lane, Singapore. OpenFreeMap 20261220_080001_pt
// 14/12918/8133. 38998200 is shared. Match the 26-corner hall, not the
// south annex, including the 22.18 m portico and both stepped returns.
// Arts House Group kit, 10 Dec 2025, PDF pp4–5, facade and Chamber:
// https://www.artshousegroup.sg/images/venues-microsite/venues-hire-general/ahg-venue-info-kit.pdf
// FY22/23 Camp Lit p7, marble floor beside carpeted stair:
// https://static1.squarespace.com/static/5720ac2f1bbee05e96bf51fb/t/6543617cc6b11d5f4c828867/1698914756036/FY22%2BAnnual%2BReport.pdf
// 2023 facade, red flight and upper timber gallery:
// https://wonderwall.sg/images/default-source/content/dam/wonderwall/images/2023/07/national-monuments-of-singapore-the-arts-house/national_monuments_arts_house_lead.jpg?sfvrsn=57ab8c95_1
// https://wonderwall.sg/images/default-source/content/dam/wonderwall/images/2023/07/national-monuments-of-singapore-the-arts-house/national_monuments_art_house_corridor.jpg
// Front and lobby photographs, undated. Lettering at the central rail
// points left to Chamber and Living Room, right to Gallery II and Play Den.
// https://t1.daumcdn.net/brunch/service/user/17BS/image/dWjbUI-kYTwp-5SIA4hgJ0NqZjo.png
// https://ak-d.tripcdn.com/images/1mi27224x91o1asukFB97_C_1000_10000_Q70.webp?proc=source%2Ftrip
// https://thesmartlocal.com/read/singapore-writers-festival-2026/ · Chamber L2.
// No measured floor plan recovered. Estimated run, rise, landing extent,
// door motion, seat and lighting. Stop at the upper approach. No access
// asserted to auditorium, right wing, lift, toilets or gallery seating.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'

const name='The Arts House at the Old Parliament',id='sg-arts-house'
const cream='#f7f0df',stone='#d6cbbb',lemon='#edda9c',iron='#323236',oak='#754a36'
const carpet='#8a2938',brass='#bb995c',sides=[-1,1]
export function apply(data,frame,key,i,j){
 if(i!==12918||j!==8133)return
 const [a,b]=frame.position(1.2886,103.851)
 const found=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  const r=h.rim?.[0]
  if(!r||r.length!==26||Math.hypot(h.x-a,h.z-b)>35)continue
  const near=([x,z],u,v)=>Math.hypot(x-a-u,z-b-v)<1.25
  if(![[-18.2,19.5],[23.6,-41.4],[-9.9,-13.3],[33.7,-10.3]]
    .every(([u,v])=>r.some(p=>near(p,u,v))))continue
  if(h.protected||h.authored||h.model||h.profile||h.lift||h.campusArt||h.residence||h.tiered||h.part)return
  const p=r.findIndex(t=>near(t,30.7,-3.2)),q=r.findIndex(t=>near(t,17.6,14.7))
  if(p<0||q<0)continue
  const edge=(p+1)%r.length===q?p:(q+1)%r.length===p?q:-1
  if(edge>=0)found.push({h,r,p,q,edge})
 }
 if(found.length!==1)return
 const [{h,r,p,q,edge}]=found
 const [u,v]=r[p],[m,n]=r[q],angle=Math.atan2(n-v,u-m)
 const X=(u+m)/2,Z=(v+n)/2,c=Math.cos(angle),s=Math.sin(angle),half=Math.hypot(u-m,n-v)/2
 const world=(x,z)=>[X+c*x+s*z,Z+c*z-s*x]
 const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
 const inside=(x,z)=>{
  const [px,pz]=world(x,z)
  let on=false
  for(const ring of h.rim)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[d,f]=ring[j]
   if((b>pz)!==(f>pz)&&px<a+(pz-b)*(d-a)/(f-b))on=!on
  }
  return on
 }
 if(![[-13.2,-7.6],[-13.2,-16],[-9.6,-4.1],[3.6,-10.4],[0,-4]].every(t=>inside(...t)))return
 const art=house({angle,X,Z,c,s,world,local,inside,half,edge})
 Object.assign(h,handmade,{campusArt:art,name,anchor:art.door,height:14.8,shape:'flat',
  pitched:false,unknown:false,colour:cream,tile:'#a39d8d'})
 const previous=data.mask?.paving
 if(data.mask)data.mask.paving=(px,pz)=>{
  const [x,z]=local(px,pz)
  return (z>=-4&&z<=0&&Math.abs(x)<=half)||(z>=0&&z<=3&&Math.abs(x)<=1.5)||
   (z>=-10.4&&z<=-4&&x>=-9.6&&x<=3.6)||!!previous?.(px,pz)
 }
 const fits=data.treeFits
 if(fits)data.treeFits=(px,pz,r=0)=>{
  const [x,z]=local(px,pz)
  if(z>=-4-r&&z<=r&&Math.abs(x)<half+r||z>=-r&&z<=3+r&&Math.abs(x)<1.5+r)return false
  return fits(px,pz,r)
 }
}

function house({angle,X,Z,c,s,world,local,inside,half,edge}){
 const [dx,dz]=world(0,-4)
 const door={id:id+'-main',x:dx,z:dz,length:2.4,normal:angle,primary:true,thresholdDepth:7}
 const H=4.8,thick=.2,under=H-thick,ceiling=9.2,step=.28,rise=.16
 const finishes=[]
 const pieces=[],contacts=[],obstacles=[],lights=[],leaves=[],arches=[]
 const source='https://www.artshousegroup.sg/images/venues-microsite/venues-hire-general/ahg-venue-info-kit.pdf#page=4'
 function level(key,y,title,ring){
  const xs=ring.map(t=>t[0]),zs=ring.map(t=>t[1]),x=Math.min(...xs),z=Math.min(...zs)
  return {id:key,building:id,floorLabel:key,y,source,revision:3,partial:true,estimated:true,
   rooms:[{id:id+key,name:title,kind:'hall',x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,visitRings:[ring]}],
   features:[],doors:[],footprints:[],furniture:[],windows:[]}
 }
 const lower=level('1',0,'Entrance Hall',[[-9.6,-4],[3.6,-4],[3.6,-10.4],[-5.4,-10.4],[-5.4,-8],[-9.6,-8]])
 const upper=level('2',H,'Chamber Approach',[[-13.2,-7.6],[-9.6,-7.6],[-9.6,-8],[-5.4,-8],
   [-5.4,-10.4],[-9.6,-10.4],[-9.6,-16],[-13.2,-16]])
 const plans=[lower,upper]
 lower.features.push({id:door.id,kind:'exit',name:'Old Parliament Lane',x:0,z:-4,
   outdoors:true,publicEntry:true,to:[]})
 lower.doors.push([0,-4,2.4,0])
 for(const f of plans)f.features.push({id:id+'-stairs-'+f.id,connectionId:id+'-flight',
   name:'Chamber stairs',kind:'stairs',x:f===lower?-.7:-10.1,z:-9.2,to:[f===lower?'2':'1']})
 function put(x,z,w,d,lo,hi,color,type){
  const p={x,z,w,d,lo,hi,color}
  if(color)pieces.push(p)
  if(type)contacts.push({...p,type})
  if(type!=='smooth'||z> -3.8)return
  obstacles.push([x,lo,z,w,hi-lo,d])
  for(const f of plans){
   if(hi<=f.y+.13||lo>=f.y+1.85)continue
   const r=f.rooms[0]
   if(x+w/2<r.x||x-w/2>r.x+r.w||z+d/2<r.z||z-d/2>r.z+r.d)continue
   if(hi<f.y+1.5)f.furniture.push([x,z,w,d])
   else f.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
     .map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
 }
 const wall=(...args)=>put(...args,'smooth')
 const slab=(x,z,w,d,y,color)=>put(x,z,w,d,y-thick,y,color,'roof')
 // Single skins for stone, timber and carpet. Tile colours divide the
 // finish in plan. There is no coplanar decorative sheet on any slab.
 slab(0,-2,2*half,4,0,'#b38669')
 for(const row of [[-3,-6,13.2,4,0],[1.2,-9.2,4.8,2.4,0],[-11.4,-11.8,3.6,8.4,H]]){
  slab(...row,null)
  finishes.push(row)
 }
 slab(0,-2,2*half,4,H,cream)
 slab((half-9.6)/2,-6,half+9.6,4,H,cream)
 slab(-11.4,-11.8,3.6,8.4,ceiling+thick,cream)
 slab(-3,-9.2,13.2,2.4,ceiling+thick,cream)
 // Leave a full-height slot above the stair. Underside of L2 is 4.60.
 for(let i=0;i<30;i++){
  const x=-1.2-(i+.5)*step,y=(i+1)*rise
  put(x,-9.2,step,2.4,-thick,y,carpet,'thing')
  for(const k of sides){
   const z=-9.2+k*1.15
   put(x,z,step,.065,y,y+1,null,'smooth')
   if(i%2===0)put(x,z,.035,.035,y,y+1,iron)
  }
 }
 // Guard the front of the flight and its return, away from the foot.
 wall(-5.4,-7.94,8.4,.12,0,under,cream)
 wall(-5.4,-7.94,8.4,.12,H,ceiling,cream)
 slab(-3,-7.94,13.2,.12,ceiling+thick,cream)
 wall(-11.4,-7.51,3.6,.18,H,ceiling,cream)
 wall(-13.29,-11.8,.18,8.4,H,ceiling,cream)
 wall(-11.4,-16.09,3.6,.18,H,ceiling,cream)
 wall(-9.51,-13.29,.18,5.42,H,ceiling,cream)
 wall(-9.69,-6,.18,4,0,under,cream)
 wall(3.69,-6,.18,4,0,under,cream)
 wall(3.69,-9.2,.18,2.4,0,ceiling,cream)
 wall(-3,-10.49,13.2,.18,0,ceiling,cream)
 wall(1.2,-7.94,4.8,.12,H,ceiling,cream)
 // Flush jambs and clear opening at the back of the arcade.
 for(const k of sides){
  wall(k*(half+1.2)/2,-3.9,half-1.2,.2,0,under,cream)
  put(k*1.3,-3.76,.2,.08,0,3.12,stone)
  const outline={kind:'partition',points:[]}
  lower.footprints.push(outline)
  leaves.push({k,x:k*.6,z:-4,open:0,outline})
 }
 wall(0,-3.9,2.4,.2,2.9,under,cream)
 // Covered arcade, three elliptical heads. Continuous piers reach the
 // soffit. Fill above each arch with one extruded profile.
 const bays=[[-6.8,3.8],[0,5.6],[6.8,3.8]]
 let start=-half
 for(const [x,w] of [...bays,[half,0]]){
  const end=x-w/2
  wall((start+end)/2,-.7,end-start,1.4,0,under,cream)
  for(let j=0;j<7;j++)put((start+end)/2,.012,end-start,.024,.22+j*.4,.245+j*.4,stone)
  start=x+w/2
  if(!w)continue
  arches.push([x,w])
  put(x,-.7,w,1.4,3.05,under,null,'roof')
 }
 // Side returns at portico ends, the historic wings stay in district.
 for(const k of sides)wall(k*(half-.09),-2.6,.18,2.4,0,under,cream)
 // The facade over the arcade is independent of the landing.
 // Existing three framed bays. Recess, pane material and muntin depths
 // inferred from the candidate grid, not surveyed. No upper room implied.
 const windows=[-6.8,0,6.8].map((x,i)=>({x,w:x?1.98:4.25,id:id+'-bay-'+i}))
 wall(0,-.2,2*half,.4,H,5.92,lemon)
 wall(0,-.2,2*half,.4,10.36,14.8,lemon)
 let left=-half
 for(const {x,w} of windows){
  const right=x-w/2
  wall((left+right)/2,-.2,right-left,.4,5.92,10.36,lemon)
  put(x,-.213,w-.18,.026,6.01,10.27,null,'smooth')
  for(const k of sides){
   put(x+k*(w/2-.045),-.05,.09,.30,5.92,10.36,null,'smooth')
   put(x,-.05,w-.18,.30,8.14+k*2.175-.045,8.14+k*2.175+.045,null,'smooth')
  }
  left=x+w/2
 }
 wall((left+half)/2,-.2,half-left,.4,5.92,10.36,lemon)
 for(const y of [5.02,11.5,12.7,14.48])put(0,.21,2*half,.42,y,y+.18,cream)
 for(const x of [-10,-9.3,-4,-3.3,3.3,4,9.3,10]){
  put(x,.28,.62,.56,5.2,5.58,stone)
  put(x,.22,.43,.44,5.58,11.18,cream)
  put(x,.32,.63,.64,11.18,11.5,cream)
 }
 for(const {x,w} of windows){
  for(const k of sides){
   put(x+k*(w/2-.045),-.05,.09,.30,5.92,10.36,iron)
   put(x,-.05,w-.18,.30,8.14+k*2.175-.045,8.14+k*2.175+.045,iron)
  }
  for(const k of sides)put(x+k*(w/2+.09),.11,.18,.22,5.92,10.36,cream)
  // National Heritage Board, Former Parliament House and Annex Building.
  // Palladian centre with lower rectangular side lights. Spring estimated.
  if(x===0){
   for(const k of sides){
    put(k*1.095,-.05,.15,.30,6.01,9.25,cream)
    put(k*1.6025,-.05,.865,.30,9.25,10.27,cream)
    put(k*1.6025,-.05,.865,.30,9.14,9.25,stone)
   }
   put(0,-.05,.06,.30,6.01,9.25,stone)
   for(let j=1;j<=4;j++){
    const y=6.01+j*.79
    for(const k of sides)put(k*.525,-.05,.99,.30,y,y+.03,cream)
    if(j<4)for(const k of sides)put(k*1.6025,-.05,.865,.30,y,y+.03,cream)
   }
   put(x,.19,w+.65,.38,5.73,5.92,cream)
   continue
  }
  for(let n=-1;n<=1;n++)put(x+n*w/4,-.04,.06,.32,6.01,10.27,stone)
  for(let n=1;n<=4;n++)for(let j=0;j<4;j++){
   const a=j===0?x-w/2+.09:x+(j-2)*w/4+.03
   const b=j===3?x+w/2-.09:x+(j-1)*w/4-.03
   put((a+b)/2,-.05,b-a,.30,5.92+.86*n,5.95+.86*n,cream)
  }
  put(x,.19,w+.65,.38,5.73,5.92,cream)
 }
 // Dark balustrade beside the upper return, as in the corridor photograph.
 // This corridor excerpt does not assert a door into the seating bowl.
 for(let j=0;j<22;j++){
  const z=-10.65-.24*j
  put(-9.79,z,.04,.04,H,H+1.03,iron)
 }
 put(-9.79,-13.2,.08,5.6,H+1.03,H+1.1,oak)
 wall(-9.79,-13.2,.08,5.6,H,H+1.1,null)
 // Timber waiting bench on the lobby wall.
 const seat=[-6.5,-4.42]
 wall(...seat,2.78,.56,0,.52,null)
 for(const k of sides)put(seat[0]+k*1.08,seat[1],.11,.44,0,.42,iron)
 for(let j=0;j<3;j++)put(seat[0],seat[1]+(j-1)*.18,2.78,.17,.42,.52,oak)
 // Framed artwork and stair direction on the wall beyond the entry.
 put(0,-10.36,1.15,.08,1.49,2.43,brass)
 put(0,-10.30,1.03,.04,1.55,2.37,stone)
 for(let j=0;j<4;j++)put(-.36+j*.24,-10.27,.17,.02,1.63,1.81+.11*j,oak)
 for(let i=0;i<4;i++)put(-1.16-i*.2,-10.375,.2,.05,1.37+i*.12,1.41+i*.12,iron)
 const show=put
 for(let i=0;i<5;i++){
  const x=-8.7+i*1.32
  show(x,-4.08,.73,.16,1.32,2.54,brass)
  show(x,-4.18,.64,.04,1.37,2.49,i%2?oak:stone)
 }
 for(const [x,z,y,cap] of [[0,-2.6,3.55,under],[0,-6.55,3.76,under],[-5.5,-6.4,3.76,under],
    [-4.6,-9.2,7.55,ceiling],[-11.4,-9.2,8.34,ceiling],[-11.4,-14,8.34,ceiling]]){
  show(x,z,.05,.05,y+.22,cap,iron)
  show(x,z,.4,.4,y+.14,y+.22,brass)
  lights.push([x,y,z])
 }
 let origin,floor,terrain,last=0,grid,mounted=false
 // Hinge at the inside arris of each jamb. One transform drives both
 // edges, the room map and the live collision box through the full arc.
 function pose(k,t){
  const a=-k*t*1.535
  return {a,x:k*(1.2-.6*Math.cos(a)),z:-4+k*.6*Math.sin(a)}
 }
 function bounds({x,z,a}){
  const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a))
  return [x,0,z,1.2*c+.1*s,2.87,1.2*s+.1*c]
 }
 const reviewObstacles=()=>obstacles.concat(leaves.map(l=>bounds(pose(l.k,1))))
 let live
 function sync(l){
  const {a,x,z}=pose(l.k,l.open)
  Object.assign(l,{a,x,z})
  l.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
   [x+i*.6*Math.cos(a)+j*.05*Math.sin(a),z-i*.6*Math.sin(a)+j*.05*Math.cos(a)])
  if(l.group){
   l.group.position.set(l.x,0,l.z)
   l.group.rotation.y=a
  }
  if(l.hit){
   const [x,z]=world(l.x,l.z)
   l.hit.x=x+origin.x;l.hit.z=z+origin.z
   l.hit.c=Math.cos(angle+a);l.hit.s=Math.sin(angle+a)
  }
 }
 function update(init=false){
  const p=G.player?.pos
  if(!origin||!p)return
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
  if(!init&&dt<.004)return
  last=now
  const [x,z]=local(p.x-origin.x,p.z-origin.z)
  // Keep clear of the full sweep during a reversal or streamed return.
  const open=Math.abs(p.y-origin.y-floor)<2.8&&Math.hypot(x,z+4)<3.95
  let changed=false
  for(const l of leaves){
   const next=init?(open&&Math.abs(x)<1.55&&Math.abs(z+4)<1.6?1:mounted?l.open:Number(open)):Math.max(0,Math.min(1,l.open+(open?1:-1)*dt*3.5))
   if(!init&&l.open===next)continue
   l.open=next
   sync(l)
   changed=true
  }
  if(changed){
   live=obstacles.concat(leaves.map(bounds))
   plans[0]={...lower}
  }
 }
 for(const l of leaves)sync(l)
 live=obstacles.concat(leaves.map(bounds))
 function path(x,z){
  if(z>0)return
  if(z>=-4&&Math.abs(x)<=half)return 0
  if(x<=-9.6&&x>=-13.2&&z>=-16&&z<=-7.6)return H
  if(x< -9.6||x>3.6||z< -10.4)return
  if(z<=-8&&x< -1.2)return Math.min(H,(1+Math.floor((-x-1.2)/step))*rise)
  return 0
 }
 const approach=(x,z)=>Math.abs(x)<=1.5&&z>=0&&z<=3
 function grade(x,z){
  const i=Math.min(5,Math.floor((x+1.5)*2)),j=Math.min(5,Math.floor(z*2))
  const u=(x+1.5)*2-i,v=z*2-j
  const A=grid[j][i],B=grid[j][i+1],D=grid[j+1][i],C=grid[j+1][i+1]
  return u>v?A*(1-u)+B*(u-v)+C*v:A*(1-v)+D*(v-u)+C*u
 }
 return {id,door,entryId:door.id,approach:11,pitch:-.08,wall(){},streetEdges:new Set([edge]),
  roof(){return false},splitContact:i=>i===edge,tickEntry:()=>update(),
  components:[...windows.map(({id})=>({id,glass:true,lightSource:false,estimated:true})),
   ...leaves.map(l=>({id:door.id+'/'+l.k,glass:false,lightSource:false})),
   ...lights.map((position,n)=>({id:id+n,lightSource:true,glass:false,
    light:{position,kind:'lamp',groupId:id,floorId:n<4?'1':'2',color:'#ffeac5',control:'always'}}))],
  walkAt(px,pz){
   if(floor==null)return
   const [x,z]=local(px,pz),h=path(x,z)
   if(h!=null){update();return floor+h}
   if(approach(x,z))return grade(x,z)
  },
  blockedAt(px,pz){
   const [x,z]=local(px,pz)
   if(Math.abs(x)>42||z>4||z< -42)return false
   update()
   const h=path(x,z)
   if(h==null&&!approach(x,z)&&inside(x,z))return true
   for(const l of leaves){
    const a=l.a,u=x-l.x,v=z-l.z
    if(Math.abs(u*Math.cos(a)-v*Math.sin(a))<.6&&Math.abs(u*Math.sin(a)+v*Math.cos(a))<.05)return true
   }
   return contacts.some(p=>p.type==='smooth'&&p.lo<(h??0)+1.85&&p.hi>(h??0)+.13&&
    Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
  },
  mapAt(px,pz,y){
   if(floor==null)return
   const [x,z]=local(px,pz),h=path(x,z),feet=y+terrain(dx,dz)-floor
   if(h==null||z>=-4||feet<h-.6||feet>h+2.4)return
   const f=h>H/2?upper:lower
   return {name,plans,id:f.id,room:f.rooms[0].name,x,z,planAngle:-angle,obstacles:live,reviewObstacles,outline:true}
  },
  interior(b,{ground,store,offset,solid,tri}){
   terrain=ground
   floor=ground(...world(0,3))+.045
   grid=Array.from({length:7},(_,j)=>Array.from({length:7},(_,i)=>
    floor+(ground(...world(i*.5-1.5,3))-floor)*j/6))
   const node=(i,j)=>{
    const [x,z]=world(i*.5-1.5,j*.5)
    return [x,grid[j][i],z]
   }
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const A=node(i,j),B=node(i+1,j),C=node(i+1,j+1),D=node(i,j+1)
    const color=(i+j)%2?'#b99579':'#ae8d74'
    tri(A,D,C,color);tri(A,C,B,color)
   }
   b.doors.push({...door,y:floor})
   if(!offset||!store)return
   function hit(x,z,w,d,lo,hi,type,extra={}){
    const [a,b]=world(x,z),y=offset.y+floor
    return store.add(solid(offset.x+a,offset.z+b,w/2,d/2,angle,y+lo,y+hi,type,{noGrip:true,...extra}))
   }
   for(const p of contacts)hit(p.x,p.z,p.w,p.d,p.lo,p.hi,p.type,p.type==='thing'?{stair:true}:{})
   // Same triangular grid as the visible apron and walkAt. Only the
   // centre approach is paved. Never extend this contact to the side bays.
   const toe=Math.max(...grid[6])
   hit(0,1.5,3,3,Math.min(...grid[6],floor)-thick,Math.max(toe,floor),'smooth',{
    sampleTop(a,b){
     const [x,z]=local(a-offset.x,b-offset.z)
     return offset.y+grade(Math.max(-1.5,Math.min(1.5,x)),Math.max(0,Math.min(3,z)))
    }
   })
   origin=offset
   for(const l of leaves)l.hit=null
   update(true)
   mounted=true
   for(const l of leaves){
    l.hit=hit(l.x,l.z,1.2,.1,0,2.87,'smooth',{sweepRadius:2.5})
    sync(l)
   }
  },
  drawElevation(b,{i,box,tri,T,parent,base,signs,top}){
   if(i!==edge)return false
   const level=floor??base
   for(const p of pieces){
    const [a,d]=world(p.x,p.z)
    box(a,level+(p.lo+p.hi)/2,d,p.w,p.hi-p.lo,p.d,angle,p.color)
   }
   const root=new T.Group()
   root.rotation.y=angle;root.position.set(X,level,Z);parent.add(root)
   const release=terrain&&bindVisitSlab(terrain,parent,[X,Z,c,s],
    [[-half,half,0,4],[-9.6,3.6,4,10.4]])
   const covers=G.sys.rainCovers??=new Map()
   covers.set(root,[{x:0,z:-2,w:2*half,t:4,bottom:-thick,top:H},
    {x:-3,z:-6,w:13.2,t:4,bottom:-thick,top:H},
    {x:-3,z:-9.2,w:13.2,t:2.4,bottom:-thick,top:ceiling+thick},
    {x:-11.4,z:-11.8,w:3.6,t:8.4,bottom:under,top:ceiling+thick}])
   const [bx,bz]=world(...seat)
   // The seat is only 42 cm inside the arcade wall. Test the lobby side
   // on discovery and use, including reattachment to a streamed bench.
   const lobby={get inside(){
    const p=G.player?.pos
    if(!p||!origin||floor==null)return false
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    return z< -4&&z> -8&&x> -9.6&&x<3.6&&path(x,z)===0&&
     Math.abs(p.y-origin.y-floor)<.65
   }}
   addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI).setPosition(bx,level,bz),origin,lobby)
   const white=new T.MeshStandardMaterial({color:cream}),dark=new T.MeshStandardMaterial({color:iron})
   const gold=new T.MeshStandardMaterial({color:brass,metalness:.34,roughness:.45})
   const glow=new T.MeshBasicMaterial({color:0xffebbe})
   const cube=new T.BoxGeometry(),bulb=new T.SphereGeometry(1,12,9)
   function mesh(owner,g,m,x,y,z,w=1,h=1,d=1){
    const o=new T.Mesh(g,m)
    o.position.set(x,y,z);o.scale.set(w,h,d);owner.add(o)
    return o
   }
   const materials=[]
   const glazing=new T.MeshStandardMaterial({color:0x9caeaf,transparent:true,opacity:.36,roughness:.23,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
   for(const {x,w,id} of windows){
    const pane=mesh(root,new T.PlaneGeometry(),glazing,x,8.14,-.213,w-.18,4.26)
    if(x===0){
     const cap=new T.Shape()
     cap.moveTo(-1.02,1.02)
     cap.lineTo(-1.02,0)
     for(let j=1;j<=31;j++){
      const t=Math.PI*j/31
      cap.lineTo(-1.02*Math.cos(t),1.02*Math.sin(t))
     }
     cap.lineTo(1.02,1.02)
     cap.closePath()
     mesh(root,new T.ExtrudeGeometry(cap,{depth:.30,bevelEnabled:false}),white,0,9.25,-.20)
     for(let j=1;j<=5;j++){
      const t=j*Math.PI/6
      mesh(root,cube,white,.525*Math.cos(t),9.25+.525*Math.sin(t),-.05,.99,.038,.30).rotation.z=t
     }
    }
    pane.userData={componentId:id,glass:true,lightSource:false}
   }
   for(const [x,z,w,d,y] of finishes){
    // The structural mesh carries its finish. No second upper face.
    const timber=y===H, pixels=new Uint8Array(128*128*4)
    for(let i=0;i<128;i++)for(let j=0;j<128;j++){
     const u=i*Math.PI/64,v=j*Math.PI/64
     const grain=timber?Math.sin(31*u+Math.sin(2*v)+2*Math.cos(u+v)):
      Math.cos(u+v+1.5*Math.cos(3*v)+.08*Math.sin(29*u))
     const line=timber?i%16===0:i%64===0||j%64===0
     const shade=Math.round(7*grain-(line?32:0)-(!timber?23*Math.exp(-25*Math.abs(grain)):0))
     const rgb=timber?[145,91,57]:[219,209,193]
     pixels.set([...rgb.map(v=>v+shade),255],(j*128+i)*4)
    }
    const tex=new T.DataTexture(pixels,128,128)
    tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.repeat.set(w/1.2,d/(timber?3:1.2));tex.generateMipmaps=true
    tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
    const mat=new T.MeshStandardMaterial({map:tex,roughness:timber?.55:.38})
    materials.push(mat)
    mesh(root,cube,mat,x,y-thick/2,z,w,thick,d)
   }
   for(const [x,w] of arches){
    const shape=new T.Shape()
    shape.moveTo(-w/2,under)
    shape.lineTo(-w/2,3.05)
    for(let j=1;j<=24;j++){
     const a=Math.PI*j/24
     shape.lineTo(-w/2*Math.cos(a),3.05+.86*Math.sin(a))
    }
    shape.lineTo(w/2,under)
    shape.closePath()
    mesh(root,new T.ExtrudeGeometry(shape,{depth:1.4,bevelEnabled:false}),white,x,0,-1.4)
   }
   // Pediment and cornice rise from the central bay only.
   const peak=new T.Shape()
   peak.moveTo(-half,0);peak.lineTo(half,0);peak.lineTo(0,3.65);peak.closePath()
   mesh(root,new T.ExtrudeGeometry(peak,{depth:1.1,bevelEnabled:false}),white,0,14.8,-1.1)
   for(const k of sides){
    mesh(root,cube,white,k*half/2,16.73,-.55,Math.hypot(half,3.65),.21,1.34)
     .rotation.z=-k*Math.atan2(3.65,half)
   }
   // Each lettering plane is offset from the real wall by the signs API.
   function sign(title,x,z,y,w,h,tint){
    const [a,d]=world(x,z)
    signs.push({name:title,engraved:true,projection:.012,plaque:level+y,letterHeight:h,
     theme:{tint},paint(ctx){
      ctx.fillStyle='#372e28';ctx.font='bold 40px Georgia, serif'
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,256,32,480)
     },front:{a,c:d,nx:s,nz:c,l:w}})
   }
   sign('THE ARTS HOUSE AT THE OLD PARLIAMENT',0,0,13.67,17.1,.85,cream)
   sign('THE ARTS HOUSE',0,-3.8,3.44,2.83,.46,cream)
   sign('Chamber',-1.77,-10.4,2.1,1.36,.39,cream)
   const groups=[]
   for(const l of leaves){
    const g=new T.Group()
    l.group=g;groups.push(g);root.add(g);sync(l)
    const panel=mesh(g,cube,white,0,1.435,0,1.2,2.87,.066)
    panel.userData={componentId:door.id+'/'+l.k,glass:false,lightSource:false}
    for(const k of sides){
     mesh(g,cube,gold,-l.k*.48,1.19,k*.045,.045,.43,.024)
     for(const y of [.68,2.05]){
      for(const side of sides){
       mesh(g,cube,white,.43*side,y,k*.047,.04,1.08,.028)
       mesh(g,cube,white,0,y+.52*side,k*.047,.82,.04,.028)
      }
     }
    }
   }
   for(const k of sides){
    const z=-9.2+k*1.15
    const bar=mesh(root,cube,dark,-5.4,1+H/2+.08,z,Math.hypot(8.4,H),.065,.065)
    bar.rotation.z=-Math.atan2(H,8.4)
   }
   lights.forEach(([x,y,z],n)=>{
    mesh(root,bulb,glow,x,y,z,.155,.19,.155).userData={componentId:id+n,glass:false,lightSource:true}
    const light=new T.PointLight(0xffeac5,21,10,2)
    light.position.set(x,y-.21,z);light.userData={componentId:id+n,lightSource:true}
    root.add(light)
   })
   cube.addEventListener('dispose',function cleanup(){
    cube.removeEventListener('dispose',cleanup)
    release?.();covers.delete(root)
    for(const m of materials){m.map.dispose();m.dispose()}
    for(const m of [white,dark,gold,glow,glazing])m.dispose()
    for(const l of leaves)if(groups.includes(l.group))l.group=null
   })
   return true
  }
 }
}

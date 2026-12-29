// Quwwat-ul-Islam court. © OpenStreetMap contributors, way 818709477, node 1486895412.
// https://artsandculture.google.com/story/6gVRxQeDgg8A8A
// https://commons.wikimedia.org/wiki/File:Quwwat-al-Islam_Mosque,_Delhi.jpg
// https://commons.wikimedia.org/wiki/File:Iron_Pillar,_Delhi,_May_2008.jpg
// https://commons.wikimedia.org/wiki/File:Intricate_stone_carvings_in_the_cloister_of_Quwwat_ul-Islam_mosque,_near_Qutub_Minar.jpg
import {handmade} from '../handmade.js'
const {sin,cos,abs,PI}=Math,a=.101,c=cos(a),s=sin(a)
const name='Quwwat-ul-Islam Masjid',id='q15059100'
export function apply(data,frame,key,i,j){
 if(i!==11704||j!==6836)return
 const [X,Z]=frame.position(28.5247493,77.1849651)
 let host
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(!h.rim?.[0]||![[-12.25,-22.78],[41.79,-28.55],[47.04,24.96],[-5.95,30.21]].every(([x,z])=>h.rim[0].some(([u,v])=>Math.hypot(u-X-x,v-Z-z)<.9)))continue
  if(host||h.protected||h.campusArt||h.model||h.authored||h.lift)return
  host=h
 }
 if(!host)return
 const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
 const local=(x,z)=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
 const blocks=[],parts=[]
 const room=(id,name,x,z,w,d)=>({id,name,x,z,w,d,kind:'hall'})
 const rooms=[room('court',name,-9.5,-15.4,42.7,37),room('north','North cloister',-9.5,-24,53.8,8.6),room('south','South cloister',-9.5,21.6,53.8,8),room('east','East cloister',33.2,-15.4,11.1,37)]
 const stone=['#a56947','#b48961','#976344','#845233','#cd9f70','#b37954'],shadow='#614330',light='#ddbd94'
 let seed=15059100
 const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 const pick=()=>stone[Math.floor(6*rnd())]
 const put=(x,y,z,w,h,d,t,yaw=0)=>parts.push({x,y,z,w,h,d,t,yaw})
 const hit=(x,z,w,d,h)=>blocks.push({x,z,w,d,h})
 function aisle(x,z,n,dx,dz){
  for(let k=0;k<=n;k++){
   const u=x+k*dx,v=z+k*dz
   hit(u,v,.64,.64,4.6)
   put(u,1.89,v,.43,4.42,.43,pick())
   for(const [y,w,h] of [[.12,.8,.25],[.37,.62,.28],[.68,.52,.29],[1.55,.53,.16],[2.36,.54,.22],[2.67,.49,.13],[3.42,.61,.2],[3.68,.78,.31],[3.92,1.06,.19]])
     put(u,y,v,w,h,w,pick(),y===2.67?PI/4:0)
   for(const l of [-1,1])for(const b of [-1,1])put(u+.19*l,1.16,v+.19*b,.09,2.12,.09,light)
   if(k<n){
    put(u+dx/2,4.23,v+dz/2,dx||.63,.48,dz||.63,pick())
    put(u+dx/2,4.56,v+dz/2,dx||3.63,.21,dz||3.62,pick())
   }
  }
 }
 for(const v of [-22.4,-19.2,-16,22.4,25.4,28.4])aisle(-8.8,v,14,3.06,0)
 for(const u of [34.05,37.17,40.29,43.41])aisle(u,-12.8,10,0,3.2)
 // West screen. Three surviving lower openings flank the great arch.
 const arches=[[0,3.35,16],[-8.5,1.86,8.75],[8.55,1.91,8.7],[14.72,1.9,8.45]]
 for(const [start,end,H] of [[-15.5,-10.36,8.6],[-6.64,-3.35,14.9],[3.35,6.64,14.7],[10.46,12.82,8.82],[16.62,19.4,8.36]]){
  hit(-9.2,(start+end)/2,2.4,end-start,H)
  put(-9.2,H/2-1,(start+end)/2,2.32,H+2,end-start,shadow)
  for(let j=0;j<H/.52;j++){
   const len=(end-start)/3
   for(let k=0;k<3;k++)put(-8.03,.245+j*.52,start+(k+.5)*len,.15+rnd()*.15,.51,len-.01,pick())
  }
  for(const t of [start+.16,end-.16])for(let j=0;j<17;j++)put(-7.86,.21+j*.42,t,.17,.407,.19,j%4?stone[0]:light)
 }
 for(const [z,r,h] of arches){
  const spring=h*.55
  for(let k=0;k<42;k++){
   const v=r*((k+.5)/21-1),y=spring+(h*.385)*(1-(abs(v)/r)**1.85)**.61
   put(-9.2,(h+y)/2,z+v,2.4,h-y,r/21+.003,pick())
   put(-7.93,y+.14,z+v,.21,.31,r/21+.01,k%4?stone[0]:light)
   put(-7.88,y+.47,z+v,.18,.15,r/21+.01,shadow)
  }
 }
 hit(0,0,3.12,3.12,1.34)
 const iron='#302723'
 put(0,.16,0,2.96,.32,2.96,light)
 for(let k=0;k<8;k++)put(0,.4+k*.056,0,1.57-k*.077,.064,1.57-k*.077,stone[1],k*.31)
 for(let k=0;k<8;k++)put(0,3.45,0,.036,5.42,.412,iron,k*PI/8)
 for(let i=0;i<8;i++){
  const w=[.48,.56,.54,.44,.53,.48,.44,.39][i]
  put(0,6.14+.11*i,0,w,.115,w,i%3?iron:'#48362b',i*.46)
 }
 for(let u of [-1,1]){
  for(let k=-7;k<=7;k++){
   put(u*1.52,.76,k*.217,.047,1.4,.047,light)
   put(k*.217,.76,u*1.52,.047,1.4,.047,light)
  }
  for(let y of [.36,1.29]){put(u*1.52,y,0,.06,.06,3.14,light);put(0,y,u*1.52,3.14,.06,.06,light)}
 }
 const obstacles=blocks.map(b=>[b.x,0,b.z,b.w,b.h,b.d])
 const plans=[{building:id,id:'G',floorLabel:'G',revision:1,y:0,estimated:true,partial:true,trainingEligible:false,rooms,
  doors:[],windows:[],features:[],furniture:[],footprints:blocks.map(({x,z,w,d})=>({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]}))}]
 let ground
 const art={id,plans,wall(){},splitContact:()=>true,roof(h,cap){h.faces.length=0;return {clipped:true,height:()=>cap}},
  blockedAt(x,z){const [u,v]=local(x,z);return blocks.some(b=>abs(u-b.x)<b.w/2&&abs(v-b.z)<b.d/2)},
  mapAt(p,q,y){
   const [x,z]=local(p,q),r=rooms.find(b=>x>=b.x&&z>=b.z&&x<=b.x+b.w&&z<=b.z+b.d)
   if(r)return {name,plans,obstacles,id:'G',room:r.name,x,z,planAngle:-a,outline:true}
  },
  interior(h,kit){
   const {store,offset,solid}=kit
   ground=kit.ground
   if(!store||!offset)return
   for(const b of blocks){
    const [x,z]=world(b.x,b.z),y=ground(x,z)+offset.y
    store.add(solid(x+offset.x,z+offset.z,b.w/2,b.d/2,a,y-2,y+b.h,'smooth',{noGrip:true}))
   }
  },
  drawElevation(h,{i,box}){
   if(i!==0)return true
   for(const b of parts){
    const [x,z]=world(b.x,b.z)
    const g=ground?(b.x< -7.4&&b.x> -10.5&&b.z<20&&b.z> -15.6?ground(...world(-9.2,0)):Math.hypot(b.x,b.z)<2.4?ground(X,Z):ground(x,z)):h.base
    box(x,g+b.y,z,b.w,b.h,b.d,a+b.yaw,b.t)
   }
   return true
  }}
 Object.assign(host,handmade,{name,campusArt:art,height:4.75,shape:'flat',levels:1,unknown:false,pitched:false,fittings:null})
 if(data.mask){
  const old=data.mask.paving
  data.mask.paving=(x,z,...args)=>{const [u,v]=local(x,z);return u>=-10.5&&u<=44&&v>=-24&&v<=29.5||!!old?.(x,z,...args)}
 }
}

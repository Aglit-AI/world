// © OpenStreetMap contributors w852515802 n6765186442. Ifaistou photos i2, i3, i5 inform street and canopy. Individual fit-out and staff rooms inferred.
import {mount} from "../tuscanVisit.js"
import {bindVisitSlab} from "../terrain.js"
const site={"anchors":[[-4.28,-3.66],[1.37,-2.72],[-0.05,3.4],[-2.4,8.58],[-7.11,7.63]],"id":"w852515802","name":"Anastasiadis Optica Stores","origin":[37.9761524,23.7243753,-0.9864410700491331,-0.16411585944180265],"shift":[-1.455,-3.1900000000000004],"height":5.26,"source":"https://www.aetoitisorasis.eu/profile-285-anastasiadis-opticastores"},levels=[["G",0,[[-2.78,-3.72,5.63,3.72,"Frame gallery"],[-2.35,-7.2,3.07,3.48,"Fitting salon"],[0.72,-7.2,2.45,3.48,"Adjustments"],[-1.28,-11.6,2.47,4.4,"Private consultation"],[1.19,-11.6,2.22,4.4,"Staff workshop"]]]]
const [,,c,s]=site.origin
const ink=0x282629,cream=0xf4e6ca,oak=0x91542c,brass=0xc79757,slate=0x566167,
  milk=0xfff8ed,green=0x3a684d,brick=0x993e2b,peach=0xeeb078
const blocks=[],slices=[]
function block(x,z,w,d,h=4.77,t=cream){blocks.push([x,z,w,d,h,t])}
const L=11.6,W=2.85,accent=0x234557,trim=0x466474
const left=q=>-W+.063*q+.207*Math.max(0,q-6.26),right=q=>W+.08*q
const tile=(i,j)=>j===2||i%12===0?0xb29876:(i+j)%4?0xe1dace:cream
const title="OPTICA",letters={O:"111101101101111",P:"111101111100100",T:"111010010010010",I:"111010010010111",C:"111100100100111",A:"010101111101101"}
block(.75,-7.21,1.49,.15)
block(-1.76,-7.21,.84,.15)
block(3.06,-7.21,.72,.15)
block(1.19,-9.42,.14,4.31)
block(.77,-4.45,.58,2.02,1.05,oak)
block(-.81,-9.65,.52,.64,.5,accent)
block(2.73,-10.02,.71,2.15,.92,oak)
block(-2.08,-3.39,.41,4.4,2.53,oak)
block(2.49,-2.3,.55,3.19,2.4,oak)
for(let i=0;i<40;i++){
  const q=(i+.5)*L/40,l=left(q),r=right(q)
  slices.push([(l+r)/2,-q,r-l,L/40])
  block(l+.078,-q,.16,L/40+.009)
  block(r-.078,-q,.16,L/40+.009)
}
block((left(L)+right(L))/2,-L+.08,right(L)-left(L),.16)
for(const k of [-1,1])block(k*(W+1)/2,-.12,W-1,.24,4.76,ink)
function layout({room,entry,block}){
 entry(0,0,2)
 for(const [x,z,w,d,name] of levels[0][2])room(name,x+w/2,z+d/2,w,d)
 for(const b of blocks)block(...b)
}
export function apply(data,frame,key,i,j){
 if(i!==9271||j!==6321)return
 const hosts=new Set()
 for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===site.anchors.length)hosts.add(h)
 mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,draw)
 for(const h of hosts)if(h.campusArt?.id===site.id){
   const a=h.campusArt,base=a.interior,render=a.drawElevation
   let ground
   a.interior=(house,kit)=>{ground=kit.ground;return base(house,kit)}
   a.drawElevation=(house,kit)=>{
     if(!kit.i){
       const release=bindVisitSlab(ground,kit.parent,[h.anchor.x,h.anchor.z,c,-s],[[left(4),right(1),0,6],[left(10),right(6),6,L]])
       kit.parent.addEventListener('removed',function retire(){release?.();this.removeEventListener('removed',retire)})
     }
     return render(house,kit)
   }
 }
}
function draw(T,root){
 const p=new T.Object3D(),parts=[]
 function box(x,y,z,w,h,d,t,roll=0,yaw=0,pitch=0){
   p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ');p.scale.set(w,h,d);p.updateMatrix()
   parts.push([p.matrix.clone(),t])
 }
 const sides=[-1,1]
 for(const [x,z,w,d,h,t] of blocks)box(x,h/2,z,w,h,d,t)
 for(const [i,[x,z,w,d]] of slices.entries()){
   box(x,4.83,z,w,.21,d+.003,slate)
   box(x,-.11,z,w,.196,d+.002,slate)
   const n=Math.ceil(w/.49)
   for(let j=0;j<n;j++)box(x-w/2+(j+.5)*w/n,0,z,w/n-.011,.018,d-.009,tile(i,j))
   if(i%6===2)box(x,4.68,z,2.28,.12,.22,milk)
 }
 // Ifaistou photographs i2, i3, i5. Narrow paving joints, drainage course, sloped cloth and lit display cases.
 const n=Math.ceil(W*3.5)
 for(let j=0;j<n;j++)for(let i=0;i<6;i++)box(-W+(j+.5)*2*W/n,-.081,.171+i*.342,2*W/n-.012,.15,.334,i===4?0x656566:[0x969490,0x9e9b95,0xaaa69b][(j*13+i*7)%3])
 for(const k of sides){
   const x=k*(W+1)/2
   for(const face of [.024,-.264]){
     box(x,1.63,face,W-1.18,2.48,.038,slate)
     for(const y of [.51,1.23,1.95,2.67])box(x,y,face+.055*Math.sign(face),W-1.09,.061,.26,brass)
   }
   box(k,1.61,.027,.078,3.22,.13,brass)
   box(k*(W-.28),3.23,.66,.051,.061,1.6,ink,0,0,.37)
 }
 box(0,3.89,-.12,2.04,1.8,.24,cream)
 box(0,4.67,.055,2*W,.28,.29,cream)
 box(0,4.09,.095,2*W,.84,.23,accent)
 for(let j=0;j<17;j++){
   const x=-W+(j+.5)*2*W/17,t=j%4===0?trim:accent
   box(x,3.27,.78,2*W/17,.055,1.61,t,0,0,.33)
   box(x,2.92,1.53,2*W/17,.21,.045,t)
 }
 for(let j=0;j<title.length;j++){
   const glyph=letters[title[j]]
   for(let i=0;i<15;i++)if(glyph[i]==='1')box((j-(title.length-1)/2)*.397+(i%3-1)*.096,4.29-Math.floor(i/3)*.099,.236,.097,.1,.062,milk)
 }
 for(let i=0;i<5;i++){
   box(.09+i*.26,1.37,-L+.18,.213,1.96,.12,oak)
   box(.09+i*.26,1.42,-L+.26,.07,.054,.054,brass)
 }
 function specs(x,y,z,a,t){
   function piece(u,v,w,h,color,r=0){box(x+u*Math.cos(a),y+v,z-u*Math.sin(a),w,h,.024,color,r,a)}
   for(const k of sides){
     piece(k*.079,0,.128,.085,t)
     for(const q of sides){
       piece(k*.08,q*.044,.112,.012,brass)
       piece(k*.08+q*.059,0,.012,.079,ink)
     }
   }
   piece(0,.022,.049,.015,ink)
 }
 for(const k of sides)for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   specs(k*1.92+(i-1.5)*.38,.63+.72*j,.144,0,[ink,brick,trim,green][(i+j)%4])
   specs(k*1.92+(i-1.5)*.38,.63+.72*j,-.38,0,ink)
 }
 for(const k of sides)for(let j=0;j<5;j++){
   const x=k===1?2.16:-1.83
   box(x,.74+.355*j,-2.34,.18,.046,2.91,brass)
   for(let i=0;i<7;i++)specs(x-k*.07,.84+.355*j,-1.16-i*.395,-k*1.57,[ink,slate,brick,accent][(j+i)%4])
 }
 box(.77,1.09,-4.45,.67,.073,2.1,cream)
 for(let i=0;i<3;i++)specs(.77,1.21,-3.81-i*.52,0,ink)
 box(-.81,.88,-10,.52,.83,.077,accent)
 box(.23,1.72,-11.22,1.12,1.53,.12,milk)
 for(let j=0;j<6;j++)for(let i=0;i<=j;i++){
   const r=.17/(j+1)**.5,x=.23+(i-j/2)*.157,y=2.24-j*.204
   for(let h=0;h<3;h++)box(x,y+(h-1)*r*.43,-11.14,r,r*.18,.02,ink)
   box(x+(j%2?1:-1)*r*.44,y,-11.14,.172*r,r,.02,ink)
 }
 for(let i=0;i<7;i++)box(2.73,1.05,-9.24-i*.24,.48,.22,.16,i%2?accent:cream)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}

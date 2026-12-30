// © OpenStreetMap contributors w852515800 n4320429787. Ifaistou photos i2, i3, i5 inform street and canopy. Individual fit-out and staff rooms inferred.
import {mount} from "../tuscanVisit.js"
import {bindVisitSlab} from "../terrain.js"
const site={"anchors":[[-8.52,-4.6],[-4.28,-3.66],[-7.11,7.63],[-10.87,6.69]],"id":"w852515800","name":"Ginger","origin":[37.9761524,23.7243753,-0.976295295262794,-0.21644282489316652],"shift":[-6.4,-4.13],"height":5.26,"source":"https://www.openstreetmap.org/node/4320429787"},levels=[["G",0,[[-2.1,-3.9,4.2,3.9,"Ginger"],[-2,-7,2.43,3.1,"Juice counter"],[0.43,-7,1.55,3.1,"Preparation"],[-1.86,-9.4,3.8,2.4,"Cold store"],[-1.83,-11.54,3.76,2.14,"Staff room"]]]]
const [,,c,s]=site.origin
const ink=0x282629,cream=0xf4e6ca,oak=0x91542c,brass=0xc79757,slate=0x566167,
  milk=0xfff8ed,green=0x3a684d,brick=0x993e2b,peach=0xeeb078
const blocks=[],slices=[]
function block(x,z,w,d,h=4.77,t=cream){blocks.push([x,z,w,d,h,t])}
const L=11.54,W=2.16,accent=0x35654b,trim=0xe29139
const left=q=>-W+.027*q,right=q=>W-.012*q
const tile=(i,j)=>(i+j)%5?0xca9771:0xd69f75
const title="GINGER",letters={G:"111100101101111",I:"111010010010111",N:"101111111111101",E:"111100110100111",R:"110101110101101"}
block(-1.48,-7,.92,.14)
block(1.17,-7,1.81,.14)
block(.9,-9.4,2.12,.14)
block(-1.56,-9.4,.67,.14)
block(.52,-4.32,.6,2.71,1.02,oak)
block(1.61,-4.4,.45,3.58,.97,green)
block(-1.57,-4.36,.49,3.56,.89,oak)
block(1.38,-8.21,.83,1.67,2.27,slate)
block(-1.4,-10.65,.49,.76,.5,oak)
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
 function fruit(x,y,z,i){
   box(x,y,z,.135,.135,.135,[0xf69722,0xdf522a,0xb0bf4c,0xffc94c][i%4],i*.718,i)
   box(x+.031,y+.083,z,.071,.021,.044,green,.39)
 }
 for(const k of sides)for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   const x=k*1.57+(i-2)*.183
   fruit(x,.645+.72*j,.163,i+j)
   box(x,.702+.72*j,-.353,.097,.286,.1,j===1?peach:green)
   box(x,.86+.72*j,-.353,.059,.033,.065,cream)
 }
 for(let j=0;j<4;j++){
   const z=-3.1-j*.789
   for(const k of sides)box(-1.57+k*.22,1.009,z,.045,.19,.735,brass)
   for(let i=0;i<8;i++)fruit(-1.65+i%2*.164,1.05,z-.26+Math.floor(i/2)*.17,j)
   box(1.56,1.17,z,.29,.38,.31,slate)
   box(1.56,1.54,z,.21,.41,.22,j%2?peach:brick)
   box(1.56,1.77,z,.26,.058,.27,ink)
 }
 box(.52,1.06,-4.32,.69,.083,2.82,cream)
 for(let j=0;j<5;j++){
   box(.52,1.23,-3.4-j*.435,.142,.27,.146,j%2?peach:green)
   box(.52,1.41,-3.4-j*.435,.025,.19,.024,milk,.26)
 }
 for(let i=0;i<10;i++){
   const x=-1.58+i*.35
   box(x,3.74,-2.11,.021,1.63,.025,ink)
   box(x,2.91,-2.11,.19,.21,.19,i%2?peach:cream)
 }
 box(1.38,1.21,-7.345,.73,1.96,.055,cream)
 box(1.62,1.23,-7.28,.047,.47,.06,ink)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}

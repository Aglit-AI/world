// © OpenStreetMap contributors w852515805 n6472139985. Ifaistou photos i2, i3, i5 inform street and canopy. Individual fit-out and staff rooms inferred.
import {mount} from "../tuscanVisit.js"
import {bindVisitSlab} from "../terrain.js"
const site={"anchors":[[6.07,-2.25],[17.37,-0.37],[16.43,8.58],[5.6,6.22],[6.07,3.87],[4.66,3.87]],"id":"w852515805","name":"Aphrodite Jewellery","origin":[37.9761524,23.7243753,-0.9864410700491331,-0.16411585944180265],"shift":[11.72,-1.31],"height":5.26,"source":"https://www.xo.gr/profile/profile-906255696/el/"},levels=[["G",0,[[-5.7,-5.6,3.86,5.6,"Bracelets and rings"],[-1.84,-5.6,3.68,5.6,"Aphrodite"],[1.84,-5.6,3.86,5.6,"Necklace gallery"],[-5.8,-8.6,3.8,3,"Private fitting"],[-2,-8.6,3.8,3,"Jeweller’s bench"],[1.8,-8.47,2.85,2.87,"Staff room"]]]]
const [,,c,s]=site.origin
const ink=0x282629,cream=0xf4e6ca,oak=0x91542c,brass=0xc79757,slate=0x566167,
  milk=0xfff8ed,green=0x3a684d,brick=0x993e2b,peach=0xeeb078
const blocks=[],slices=[]
function block(x,z,w,d,h=4.77,t=cream){blocks.push([x,z,w,d,h,t])}
const L=8.57,W=5.71,accent=0x743139,trim=0xad7057
const left=q=>-W-.06*q,right=q=>q<6.06?W+.056*q:4.72
const tile=(i,j)=>j%6===0||i%11===0?0xb49c78:(i+j)%7?cream:milk
const title="APHRODITE",letters={A:"010101111101101",P:"111101111100100",H:"101101111101101",R:"110101110101101",O:"111101101101111",D:"110101101101110",I:"111010010010111",T:"111010010010010",E:"111100110100111"}
block(5.34,-6.11,1.43,.18)
for(const [x,w] of [[-5.29,1.27],[-1.98,2.41],[1.61,1.72],[4.87,1.85]])block(x,-5.6,w,.15)
for(const x of [-2,1.8])block(x,-7.08,.14,3)
for(const k of [-1,1]){
 block(k*2.36,-2.94,.82,2.78,1.01,oak)
 block(k*5.24,-3.09,.67,3.67,2.41,ink)
 block(-4.51,-7.05+k*.64,.61,.56,.52,accent)
}
block(-.23,-7.94,2.81,.65,.94,oak)
block(4.16,-7.49,.66,1.42,1.86,oak)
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
   box(k*1.039,1.61,.027,.078,3.22,.13,brass)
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
 function chain(x,y,z,r,t){
   for(let i=0;i<=18;i++){
     const a=Math.PI*i/18
     box(x+r*Math.cos(a),y-r*1.35*Math.sin(a),z,.042,.047,.036,i%3?t:cream,a)
   }
   box(x,y-r*1.35-.061,z,.125,.125,.037,brass,.785)
   box(x,y-r*1.35-.061,z+.022,.079,.079,.036,0x2f9795,.785)
 }
 for(const k of sides){
   for(let i=0;i<6;i++){
     const x=k*(1.42+i*.77)
     for(const z of [.138,-.381]){
       box(x,1.94,z,.59,1.23,.06,accent)
       chain(x,2.34,z+Math.sign(z)*.066,.218,brass)
       for(let j=0;j<2;j++)chain(x,.96+j*1.51,z+.06,.122,brass)
     }
   }
   box(k*2.36,1.058,-2.94,.87,.086,2.84,ink)
   for(let i=0;i<6;i++)for(let j=0;j<2;j++){
     const x=k*2.36+j*.37-.19,z=-1.89-i*.42
     box(x,1.12,z,.311,.043,.351,accent)
     for(let n=0;n<10;n++){
       const a=n*Math.PI/5,r=j?.113:.063
       box(x+r*Math.sin(a),1.156,z+r*Math.cos(a),.08,.041,.042,i%2?brass:cream,0,a)
     }
     box(x,1.195,z+.093,.055,.058,.061,i%2?green:brick)
   }
   for(let j=0;j<5;j++){
     box(k*4.87,.62+j*.412,-3.11,.24,.048,3.58,brass)
     for(let m=0;m<8;m++)box(k*4.81,.78+j*.412,-1.65-.42*m,.21,.249,.34,m%2?accent:cream)
   }
   for(let i=0;i<4;i++){
     box(k*2.37,3.94,-1.8-i*.75,.026,1.45,.027,brass)
     box(k*2.37,3.15,-1.8-i*.75,.27,.22,.26,milk)
   }
 }
 for(let j=0;j<10;j++)box(-1.35+.245*j,1.027,-7.9,.16,.18,.39,j%2?slate:brass)
 box(-5.62,1.47,-7.1,.121,2.25,1.72,slate)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}

// © OpenStreetMap contributors w784803674, n13830648628. Ifestou market context.
// Gift categories, shop fit-out and staff partitions inferred. Centre opening replaces generic wall.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {sheet} from '../glazing.js'
const site={"anchors":[[4.61,-1.51],[5.55,14.96],[-1.04,18.73],[-3.86,9.32],[-4.8,-0.57]],"id":"w784803674","name":"Dimitra","origin":[37.9761675,23.7250464,-0.9950476543693045,0.09939902179672117],"shift":[-0.095,-1.04],"height":4.58,"source":"https://www.openstreetmap.org/node/13830648628"},levels=[["G",0,[[-4.55,-5.25,3.11,5.25,"Ceramics"],[-1.44,-5.25,2.88,5.25,"Dimitra"],[1.44,-5.25,3.16,5.25,"Textiles"],[-4.33,-10.15,4.33,4.9,"Postcards and prints"],[0,-10.15,4.53,4.9,"Wrapping counter"],[-4.16,-14,4.16,3.85,"Workshop"],[0,-14,3.88,3.85,"Stockroom"],[-4,-16.6,4,2.6,"Private office"],[0,-18.61,2.96,4.61,"Staff room"]]]]
const [,,c,s]=site.origin
const ink=0x222c36,cream=0xf4deb3,oak=0x975c31,gold=0xb48b4e,blue=0x20476a,
  milk=0xf8f2e2,slate=0x6a6863,sage=0x387966,ox=0xa55839
const walls=[],panes=[],L=19.5
function block(x,z,w,d,h=4.17,t=cream){walls.push([x,z,w,d,h,t])}
const left=q=>q<16.48?-4.72+.042*q:-4.028+(q-16.48)*2.24,right=q=>4.72-.19*Math.max(0,q-9.94)
for(let i=0;i<65;i++){
 const q=(i+.5)*.3
 block(left(q)+.08,-q,.16,.3)
 block(right(q)-.08,-q,.16,.3)
 if(q>16.5)block((left(q)+left(q+.3))/2,-q+.13,.68,.09)
}
block(2.597,-19.4,.56,.15)
for(const k of [-1,1]){
 for(let i=0;i<2;i++){
   const x=k*(2.02+1.678*i)
   panes.push(['display-'+k+'-'+i,x,-.12,1.61,2.55,1.7])
   block(x,-.12,1.677,.18,.425,blue)
 }
 for(const z of [-2.82,-7.58])block(k*3.94,z,.458,3.78,2.5,oak)
 block(k*1.963,-3.15,1.07,2.51,.84,oak)
}
block(2.04,-7.12,.78,3.62,1.04,oak)
for(const z of [-10.14,-14]){
 block(.03,z,2.09,.139)
 block(-3.66,z,1.01,.139)
 block(3.39,z,z===-14?1.02:1.93,.139)
}
block(0,-13.62,.14,4.34)
block(0,-17.11,.14,1.93)
for(const [x,z,w,d,h] of [[-3.47,-12.12,.74,2.41,.96],[3.28,-11.9,.55,2.36,2.4],[-2.65,-15.96,1.91,.61,.85],[2.52,-16.07,.56,2.48,.81]])block(x,z,w,d,h,oak)
function layout({room,entry,block,slab}){
 entry(0,0,2.32)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
 for(let i=0;i<65;i++){
   const q=(i+.5)*.3
   slab((left(q)+right(q))/2,-q,right(q)-left(q),.3,0)
 }
 for(const b of walls)block(...b)
 for(const [,x,z] of panes){
   block(x,z,1.677,.12,4.16)
   block(x,-.471,1.57,.419,1.5675,oak)
 }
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
       const release=bindVisitSlab(ground,kit.parent,[h.anchor.x,h.anchor.z,c,-s],[[left(8),right(12),0,14],[left(17),right(17),14,L]])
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
 for(const [x,z,w,d,h,t] of walls)box(x,h/2,z,w,h,d,t)
 for(let i=0;i<65;i++){
   const q=(i+.5)*.3,w=right(q)-left(q),x=(left(q)+right(q))/2
   box(x,4.27,-q,w,.2,.3,slate)
   box(x,-.104,-q,w,.18,.3,slate)
   const n=Math.ceil(w/.74)
   for(let j=0;j<n;j++)box(left(q)+(j+.5)*w/n,-.004,-q,w/n-.011,.02,.291,(i+j)%3?0xcbb597:0xddccac)
   if(i%10===2)box(x,4.09,-q,.83,.136,.232,milk)
 }
 for(const [id,x,z,w,h,y] of panes){
   const pane=sheet({mesh(parent){
     const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:0xb4ccda,roughness:.19}))
     m.position.set(x,y,z);parent.add(m);return m
   }},root,[{id:site.id+'/'+id,first:0,count:6}])
   pane.userData.glazing.evidence='dimitra/materials.json'
   for(const k of sides)box(x+k*.795,y,z,.079,h,.141,oak)
   box(x,2.441,z,1.51,.073,.142,oak)
   for(const b of [.73,1.53])box(x,b,-.471,1.57,.075,.419,oak)
 }
 box(0,3.582,-.119,9.16,1.214,.209,cream)
 box(0,3.78,.029,9.22,.641,.111,sage)
 const letters={D:'110101101101110',I:'111010010010111',M:'101111111101101',T:'111010010010010',R:'110101110101101',A:'010101111101101'}
 Array.from('DIMITRA').forEach((v,j)=>Array.from(letters[v]).forEach((a,i)=>{
   if(a==='1')box((j-3)*.37+(i%3-1)*.082,3.942-Math.floor(i/3)*.082,.108,.083,.084,.04,milk)
 }))
 const palette=[blue,ox,milk,cream,sage,slate,gold]
 for(let i=0;i<21;i++){
   const x=(i-10)*.438
   box(x,3.14,.642,.438,.067,1.34,i%3===1?cream:blue,0,0,.196)
   box(x,2.919,1.286,.438,.155,.049,i%3===1?cream:blue)
   for(let j=0;j<6;j++)box(x,-.077,.172+j*.34,.429,.138,.33,j===5?slate:(i+j)%3?0xa69a85:0x91897c)
 }
 const pots=[]
 function round(x,y,z,r,h,t,rt=r){
   pots.push([x,y,z,r,h,t,rt])
 }
 function jug(x,y,z,t){
   round(x,y+.088,z,.094,.176,t,.144)
   round(x,y+.236,z,.144,.12,t,.071)
   round(x,y+.331,z,.071,.07,t)
   round(x,y+.366,z,.085,.02,blue)
   for(const k of sides){
     box(x+k*.147,y+.248,z,.027,.16,.032,t,-k*.29)
     box(x+k*.115,y+.316,z,.089,.027,.032,t)
   }
 }
 for(const k of sides){
   for(let j=0;j<8;j++){
     const x=k*(1.468+j*.406)
     jug(x,.769,-.47,j%2?milk:ox)
     round(x,1.77,-.46,.12,.38,j%2?blue:milk)
     round(x,1.974,-.46,.093,.042,gold)
   }
   for(let i=0;i<4;i++)for(let j=0;j<6;j++){
     const x=k*1.965+(i-1.5)*.236,z=-2.16-j*.402
     if(k<0&&i%2===0)jug(x,.84,z,j%2?ox:cream)
     if(k>0)for(let n=0;n<3;n++)box(x,.889+n*.083,z,.217,.079,.352,palette[(i+j+n)%7])
   }
   for(const z of [-2.82,-7.58])for(let i=0;i<4;i++){
     box(k*3.59,.44+i*.544,z,.277,.053,3.75,cream)
     for(let j=0;j<9;j++){
       const t=palette[(i+j)%7],v=z-1.61+j*.4
       box(k*3.591,.684+i*.544,v,.157,.399,.336,t)
       box(k*3.504,.693+i*.544,v,.019,.229,.265,cream)
       box(k*3.481,.673+i*.544,v,.018,.117,.158,blue,0,0,.785)
     }
   }
 }
 for(let j=0;j<7;j++){
   box(2.008,1.181,-5.74-j*.445,.551,.268,.369,palette[j])
   box(-3.39,1.136,-11.18-j*.301,.54,.331,.242,palette[j])
   for(let i=0;i<4;i++)box(2.96,.336+i*.554,-10.97-j*.319,.15,.485,.301,palette[(i+j)%7])
 }
 for(const ratio of new Set(pots.map(a=>a[6]/a[3]))){
   const batch=pots.filter(a=>a[6]/a[3]===ratio)
   const mesh=new T.InstancedMesh(new T.CylinderGeometry(ratio,1,1,14),new T.MeshStandardMaterial({roughness:.48}),batch.length)
   batch.forEach(([x,y,z,r,h,t],i)=>{p.position.set(x,y,z);p.rotation.set(0,0,0);p.scale.set(r,h,r);p.updateMatrix();mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,new T.Color(t))})
   root.add(mesh)
 }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}

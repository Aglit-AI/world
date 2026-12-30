// © OpenStreetMap contributors w854166479 n4052883991. Ifestou 18.
// Athens24 interior and To Xantradiko product photos. Storefront, staff layout and depth inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {sheet} from '../glazing.js'
const site={"anchors":[[-1.28,-26.02],[2.96,-26.02],[2.48,-0.6],[-1.28,-0.13]],"id":"w854166479","name":"To Chantradiko","origin":[37.9762222,23.7250331,1,0],"shift":[0.6,-0.365],"height":5.26,"source":"https://www.athens24.gr/directory/to-chantradiko-athens.html"},levels=[["G",0,[[-1.85,-6,3.7,6,"To Chantradiko"],[-1.85,-11.8,3.86,5.8,"Gemstone cases"],[-1.85,-15.7,3.96,3.9,"Silver findings"],[-1.85,-19.4,4,3.7,"Stringing studio"],[-1.85,-22.5,4.11,3.1,"Stockroom"],[-1.85,-25.6,4.12,3.1,"Staff room"]]]]
const [,,c,s]=site.origin
const ink=0x27202b,cream=0xf6e7c3,oak=0x986332,gold=0xcb9e51,blue=0x154f77,
  milk=0xfff8e8,slate=0x6a6363,sage=0x387966,ox=0x992c3b
const walls=[],panes=[],L=25.65
function block(x,z,w,d,h=4.71,t=cream){walls.push([x,z,w,d,h,t])}
const left=()=>-1.88,right=q=>1.88+.018*q
block(-1.805,-L/2,.15,L)
for(let i=0;i<50;i++){
 const q=(i+.5)*L/50
 block(right(q)-.075,-q,.15,L/50)
}
block(.235,-25.57,4.08,.16)
for(const k of [-1,1]){
 panes.push([k<0?'earrings':'chains',k*1.384,-.098,.986,3.04,1.67,0])
 block(k*1.384,-.098,.986,.151,.15,oak)
 for(const z of [-3.02,-8.61,-13.64]){
   const x=k*1.37,w=.494,d=3.63
   block(x,z,w,d,1.05,null)
   panes.push(['counter-'+k+'-'+z,x,z,w,d,1.05,1],['case-'+k+'-'+z,x-k*.246,z,d,.57,.746,2])
 }
}
for(const z of [-15.71,-19.4,-22.5]){
 block(-1.34,z,1.08,.155)
 block(1.55,z,1.19,.155)
}
for(const [x,z,w,d,h] of [[1.25,-17.51,.72,2.4,.97],[-1.33,-21,.49,2.19,2.48],[1.61,-21,.66,2.19,2.3],[1.62,-24,.52,1.67,1.82],[-1.23,-24.34,.68,1.52,.64]])block(x,z,w,d,h,oak)
function layout({room,entry,block}){
 entry(0,0,1.782)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
 for(const b of walls)block(...b)
 for(const [,x,z,w,h,y,r] of panes)if(!r)block(x,z,w,.124,4.71)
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
       const release=bindVisitSlab(ground,kit.parent,[h.anchor.x,h.anchor.z,c,-s],[[left(8),right(12),0,20],[left(33),right(32),20,L]])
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
 for(const [x,z,w,d,h,t] of walls)if(t!==null)box(x,h/2,z,w,h,d,t)
 for(let i=0;i<50;i++){
   const q=(i+.5)*L/50,w=right(q)-left(q),x=(left(q)+right(q))/2
   box(x,4.82,-q,w,.22,L/50,slate)
   box(x,-.104,-q,w,.18,L/50,slate)
   for(let j=0;j<8;j++)box(left(q)+(j+.5)*w/8,-.004,-q,w/8-.009,.02,L/50-.008,(i+j)%3?milk:cream)
   if(i%4===2)box(x,4.64,-q,1.92,.14,.19,milk)
 }
 for(const [id,x,z,w,h,y,r] of panes){
   const pane=sheet({mesh(parent){
     const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:0xbddefa,roughness:.16}))
     m.position.set(x,y,z)
     if(r===1)m.rotation.x=-Math.PI/2
     if(r===2)m.rotation.y=Math.PI/2
     parent.add(m)
     return m
   }},root,[{id:site.id+'/'+id,first:0,count:6}])
   pane.userData.glazing.evidence='beads/materials.json'
   if(!r){
     for(const k of sides)box(x+k*.464,1.67,z,.058,3.04,.124,gold)
     box(x,2.58,z,.87,.044,.12,gold)
   }
 }
 box(0,3.95,-.089,3.76,1.52,.155,cream)
 box(0,3.97,.062,3.69,.72,.135,blue)
 const letters={B:'110101110101110',E:'111100110100111',A:'010101111101101',D:'110101101101110',S:'111100111001111'}
 Array.from('BEADS').forEach((v,j)=>Array.from(letters[v]).forEach((a,i)=>{
   if(a==='1')box((j-2)*.441+(i%3-1)*.102,4.15-Math.floor(i/3)*.097,.164,.103,.098,.063,milk)
 }))
 const colors=[gold,0x208b86,0xf490ab,0x768daf,0x5f316c,ox,sage,0xc67c35,milk,blue]
 for(let j=0;j<10;j++){
   const x=(j-4.5)*.372
   box(x,3.34,.5,.372,.058,1.12,j%2?cream:ox,0,0,.295)
   box(x,3.09,1.02,.372,.184,.05,j%2?cream:ox)
   for(let i=0;i<6;i++)box(x,-.077,.156+i*.31,.363,.139,.301,i===5?slate:(i+j)%3?0x908e89:0xa89d90)
 }
 // Multi-coloured hanging strands and packed trays, from the Athens24 interior.
 for(const k of sides){
   for(let j=0;j<5;j++)box(1.642*k,1.17+j*.49,-7.87,.124,.054,14.71,oak)
   for(let j=0;j<63;j++){
     const z=-.61-j*.231
     for(let n=0;n<4;n++){
       const t=colors[(j+3*n+(k+1))%10]
       box(1.612*k,1.416+n*.49,z,.093,.405,.19,t)
       box(1.553*k,1.56+n*.49,z,.026,.084,.134,cream)
       box(1.55*k,1.346+n*.49,z,.031,.17,.034,gold)
     }
   }
   for(const z of [-3.02,-8.61,-13.64]){
     const x=k*1.37
     box(x,.221,z,.494,.442,3.63,oak)
     for(const j of sides)box(x,.743,z+j*1.798,.49,.6,.033,gold)
     for(let i=0;i<11;i++){
       const u=z+(i-5)*.321
       box(x,.487,u,.445,.078,.297,ink)
       for(let j=0;j<4;j++)box(x+(j-1.5)*.093,.564,u,.084,.076,.246,colors[(j+i)%10])
     }
   }
   for(let j=0;j<3;j++){
     const x=k*(1.11+j*.231)
     box(x,2.25,-.35,.014,.53,.019,gold)
     for(let i=0;i<16;i++){
       const a=i*Math.PI/8
       box(x+.098*Math.cos(a),1.85+.15*Math.sin(a),-.35,.044,.059,.045,i%2?gold:colors[j+2],a)
     }
     box(x,1.62,-.35,.124,.138,.11,colors[j+1],.6)
   }
 }
 for(let i=0;i<16;i++){
   const z=-.85-i*.92
   box(0,3.99,z,3.44,.039,.043,gold)
   for(let j=0;j<5;j++){
     const x=(j-2)*.611+.082*Math.sin(i+j),t=colors[(i*3+j)%10]
     box(x,3.77,z,.021,.415,.022,gold)
     for(let n=0;n<14;n++){
       const a=n*Math.PI/7
       box(x+.145*Math.cos(a),3.31+.26*Math.sin(a),z,.069,.112,.08,n%4?t:gold,a)
     }
     box(x,2.903,z,.136,.246,.131,t,.16)
   }
 }
 for(let j=0;j<8;j++){
   box(1.25,1.05,-18.47+j*.27,.46,.159,.217,colors[j])
   for(const k of sides)for(let i=0;i<5;i++)box(k<0?-1.033:1.245,.32+i*.41,-21.91+j*.261,.091,.34,.239,colors[(j+i)%10])
 }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}

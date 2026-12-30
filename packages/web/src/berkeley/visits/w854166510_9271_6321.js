// © OpenStreetMap contributors w854166510, n13677656197, n7796123821.
// Zaharias official history, This Is Athens record store guide. Arcade plan and staff rooms inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {sheet} from '../glazing.js'
const site={"anchors":[[-0.2,-33.13],[9.21,-33.13],[9.68,7.82],[-2.56,9.23]],"id":"w854166510","name":"Zaharias Records","origin":[37.9762894,23.7248545,1,0],"shift":[3.56,8.525],"height":5.26,"source":"https://zaharias-records.gr/en/contact/zaharias/"},levels=[["G",0,[[-6,-13,4.85,13,"Zaharias Records"],[-1.15,-20,2.3,20,"Ifestou arcade"],[1.15,-10.5,4.78,10.5,"Zaharias café"],[1.15,-15.8,4.7,5.3,"Café kitchen"],[1.15,-20,4.65,4.2,"Coffee store"],[-5,-20,3.85,7,"Singles and cassettes"],[-4.8,-29,4.8,9,"CD gallery"],[0,-29,5.56,9,"Listening room"],[-4.14,-35,5.21,6,"Grading bench"],[1.07,-35,4.45,6,"Private office"],[-3.76,-41.6,4.81,6.6,"Sleeve archive"],[1.05,-41.6,4.51,6.6,"Staff room"]]]]
const [,,c,s]=site.origin
const ink=0x25262c,cream=0xddd5bd,walnut=0x774729,gold=0xbe8e4b,blue=0x243957,ox=0x812f29,
  milk=0xfffae5,slate=0x58585a,sage=0x547569
const walls=[],panes=[],stock=[],tables=[]
function block(x,z,w,d,h=4.71,t=cream){walls.push([x,z,w,d,h,t])}
function windowBay(id,x,z,w,side=false,b=.44,h=2.82){
 panes.push([id,x,z,w,side,b,h])
}
const L=41.65
const left=q=>-6.08+.056*q,right=q=>6.08-.011*q
for(let i=0;i<84;i++){
 const q=(i+.5)*L/84
 for(const [x,k] of [[left(q),1],[right(q),-1]])block(x+k*.095,-q,.19,L/84)
}
block(.94,-41.55,9.42,.2)
windowBay('vinyl-front',-3.59,-.12,4.58)
windowBay('cafe-front',3.59,-.12,4.58)
for(const k of [-1,1]){
 windowBay(k<0?'record-side':'cafe-side',k*1.21,-1.51,2.75,true)
 windowBay(k<0?'vinyl-side':'table-side',k*1.21,-7.72,5.45,true)
 block(k*1.21,-12.57,.16,4.26)
 block(k*1.21,-18.45,.16,3.1)
}
for(const [x,z,w] of [[-4.95,-13,.78],[2.33,-10.5,2.22],[5.49,-10.5,.86],[2.21,-15.8,2.04],[5.27,-15.8,1.12],[-4.32,-20,1.04],[-1.86,-20,1.31],[3.49,-20,4.62],[-3.87,-29,1.14],[.11,-29,3.24],[4.82,-29,1.86],[-3.51,-35,1.14],[.47,-35,3.44],[4.68,-35,1.96]])block(x,z,w,.17)
windowBay('blue-transom',-2.32,-13,2.36,false,1.16,2.29)
block(0,-25.63,.14,6.74)
block(1.06,-32,.14,6)
block(1.06,-38.23,.14,6.44)
for(const [x,z,n] of [[-3.64,-6.47,10],[-4.94,-7.67,8],[-1.66,-7.67,8],[-4.49,-16.44,6],[-1.68,-17.98,3],[-3.91,-24.77,8],[-.57,-25.68,6],[-3.02,-38.32,6],[.35,-38.32,6]]){
 stock.push([x,z,n])
 block(x,z,.52,n*.68,1.264,null)
}
for(const x of [2.32,4.85])for(const z of [-1.71,-6.12,-8.74]){
 tables.push([x,z])
 block(x,z,.91,.74,.82,walnut)
}
for(const [x,z,w,d] of [[5.2,-13,.65,3.23],[2,-12.76,.72,3.45],[5.09,-18.26,.68,2.76],[4.63,-25.11,.78,4.92],[-3.51,-32,.63,3.72],[4.94,-32.6,.82,3.32],[4.81,-38.22,.85,4.67]])block(x,z,w,d,1.02,walnut)
function layout({room,entry,block,slab}){
 entry(0,0,2.26)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
 for(let i=0;i<84;i++){
   const q=(i+.5)*L/84
   slab((left(q)+right(q))/2,-q,right(q)-left(q),L/84,0)
 }
 for(const b of walls)block(...b)
 for(const [,x,z,w,side] of panes)block(x,z,side?.12:w,side?w:.12,4.71)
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
 for(let i=0;i<84;i++){
   const q=(i+.5)*L/84,w=right(q)-left(q),x=(left(q)+right(q))/2
   box(x,4.82,-q,w,.22,L/84,slate)
   box(x,-.104,-q,w,.18,L/84,slate)
   for(let j=0;j<17;j++)box(left(q)+(j+.5)*w/17,-.004,-q,w/17-.009,.02,L/84-.008,j%5?i%3?0xaba493:0xb9af9e:0x938779)
   if(i%7===2)for(const k of [-1,1])box(x+2.6*k,4.63,-q,1.97,.16,.21,milk)
 }
 // Permanent open arcade, independently solid framed shop glass on each side.
 for(const [id,x,z,w,side,b,h] of panes){
   const n=Math.round(w/.88)
   function bar(u,y,span,height,d,t=ink){box(side?x:x+u,y,side?z+u:z,side?d:span,height,side?span:d,t)}
   bar(0,b/2,w,b,.19,cream)
   bar(0,(4.71+b+h)/2,w,4.71-b-h,.19,cream)
   if(id==='blue-transom')bar(0,b+.82,w,.05,.14)
   for(const y of [b+.04,b+h-.04,b+h-.63])bar(0,y,w,.08,.14)
   for(let j=0;j<=n;j++)bar((j/n-.5)*(w-.068),b+h/2,.068,h-.16,.14)
   const pane=sheet({mesh(parent){
     const geom=new T.PlaneGeometry(w-.125,h-.13)
     const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:id==='blue-transom'?0x364887:0x88afc5,roughness:.19}))
     m.position.set(x,b+h/2,z)
     if(side)m.rotation.y=Math.PI/2
     parent.add(m)
     return m
   }},root,[{id:site.id+'/'+id,first:0,count:6}])
   pane.userData.glazing.evidence='zaharias/materials.json'
 }
 box(0,4,-.12,2.6,1.42,.19,cream)
 for(const k of [-1,1]){
   box(k*1.23,1.64,-.12,.14,3.28,.19,ink)
   box(k*5.91,2.35,-.12,.15,4.7,.2,cream)
   for(const z of [-3.94,-15.8])box(k*1.21,4,z,.16,1.42,2.19,cream)
 }
 box(0,4.06,.04,11.88,.98,.11,blue)
 const alphabet={Z:'111001010100111',A:'010101111101101',H:'101101111101101',R:'110101110101101',I:'111010010010111',S:'111100111001111',E:'111100110100111',C:'111100100100111',O:'111101101101111',D:'110101101101110'}
 Array.from('ZAHARIAS RECORDS').forEach((v,j)=>Array.from(alphabet[v]||'').forEach((a,i)=>{
   if(a==='1')box((j-7.5)*.52+(i%3-1)*.111,4.29-Math.floor(i/3)*.115,.123,.112,.116,.055,milk)
 }))
 for(let i=0;i<32;i++){
   const x=(i-15.5)*.37
   box(x,3.39,.55,.37,.057,1.25,i%4===0?cream:ox,0,0,.225)
   box(x,3.16,1.16,.37,.133,.043,i%4===0?cream:ox)
   for(let j=0;j<6;j++)box(x,-.077,.181+j*.36,.36,.136,.35,j===5?slate:(i+j)%3?0x979389:0x938d81)
 }
 const palette=[milk,cream,ox,slate,sage,blue,gold]
 for(const [x,z,n] of stock){
   for(const k of [-1,1]){
     box(x+k*.244,.93,z,.032,.298,.68*n,cream)
     if(k<0)box(x,.22,z,.5,.042,.68*n,blue)
     for(let j=0;j<=n;j+=2)box(x+k*.211,.39,z+(j-n/2)*.675,.052,.78,.048,blue)
   }
   box(x,.76,z,.495,.07,n*.68,blue)
   for(let i=0;i<n;i++){
     const r=z+(i+.5-n/2)*.68
     box(x,.931,r-.319,.459,.29,.038,cream)
     box(x,.402,r,.399,.31,.51,walnut)
     for(let j=0;j<12;j++)box(x,1.002,r-.261+.048*j,.418,.404+.006*((i+j)%4),.039,j%5===1?palette[(i+j)%7]:milk,0,0,-.094)
     box(x,1.22,r-.2,.257,.088,.023,cream)
   }
 }
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){
   const z=-5.05-i*.763,x=left(-z)+.226,y=1.56+j*.63
   box(x,y,z,.097,.58,.558,palette[(i+j)%7])
   box(x+.069,y,z,.05,.248,.248,ink,.0,0,.785)
   box(x+.109,y,z,.038,.108,.108,gold)
   box(x,y-.32,z,.167,.052,.743,walnut)
 }
 for(const k of [-1,1]){
   box(-3.3+1.39*k,3.53,-12.73,.33,.71,.32,ink)
   box(-3.3+1.39*k,3.43,-12.55,.224,.22,.058,slate)
 }
 box(-3.3,4.23,-12.7,1.92,.45,.38,milk)
 box(-3.3,4.08,-12.5,1.68,.081,.038,slate)
 for(const [x,z] of tables){
   box(x,.85,z,.98,.068,.81,cream)
   for(const k of [-1,1]){
     box(x,.48,z+k*.63,.44,.066,.42,walnut)
     box(x,.49,z+k*.82,.47,.98,.055,blue)
     box(x,.23,z+k*.46,.39,.46,.05,blue)
     box(x,.96,z+k*.22,.11,.151,.11,milk)
   }
 }
 for(const [x,z,w,d,h,t] of walls)if(h===1.02)for(let i=0;i<5;i++){
   box(x,1.24,z+(i-2)*.43,.37,.44,.34,palette[i])
   box(x,1.49,z+(i-2)*.43,.18,.059,.17,slate)
 }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}

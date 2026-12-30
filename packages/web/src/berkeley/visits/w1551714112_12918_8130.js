// Raffles Institution · © OpenStreetMap contributors, ways 1551714112 and 790617691.
// RI 2026 campus plan, Raffles Press Raja foyer photograph, TODAY gate view.
import {handmade,preserved} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='w1551714112', name='Raffles Institution',H=26/7
const source='https://www.ri.edu.sg/about-us/visitor-information/'
const cream='#ede8d9',green='#125247',ink='#233b39',gold='#cda453',oak='#b98251'
const west=[[0,-20.7],[19.7,-20.7],[19.7,8.5],[0,8.5]]
const east=[[19.7,-20.7],[33.4,-20.7],[33.4,-12.4],[120.6,-12.4],[120.6,-11.2],
 [123,-11.2],[123,-7.6],[113.4,-7.6],[113.4,6.7],[23.9,6.7],[23.9,-7.6],[19.7,-7.6]]
export function apply(data,frame,key,i,j){
 if(i!==12918||j!==8130)return
 const [X,Z]=frame.position(1.3462392,103.8435297)
 const at=(x,z)=>[X+x,Z+z],inv=(u,v)=>[u-X,v-Z]
 const targets=[new Set(),new Set()]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||preserved(h)||h.model||h.campusArt||h.part||h.lift||
    h.tiered||h.reviewedShell||h.outlets?.length||h.authored||h.edited||h.private)continue
  const pts=h.rim[0].map(p=>inv(...p))
  for(const [k,shape] of [west,east].entries()){
   if(!(Math.abs(h.height-[5,26][k])<.7))continue
   if(shape.every(([x,z])=>pts.some(([a,b])=>Math.hypot(x-a,z-b)<.85))&&
     pts.every(([x,z])=>shape.some(([a,b],n)=>{
       const [c,d]=shape[(n+1)%shape.length]
       const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)))
       return Math.hypot(x-a-t*(c-a),z-b-t*(d-b))<.85
     })))targets[k].add(h)
  }
 }
 if(targets.some(s=>s.size!==1))return
 const [admin,raja]=targets.map(s=>[...s][0])
 const art=school(at,inv)
 Object.assign(admin,handmade,{name,campusArt:art,anchor:art.door,levels:2,height:H*2,shape:'flat',pitched:false})
 // A single assembly owns the seam, both sets of contacts and every level.
 Object.assign(raja,handmade,{name:'S. Rajaratnam Block',levels:7,height:26,shape:'flat',pitched:false,
   campusArt:{id:'w790617691',wall(){},roof(){return null},splitContact:()=>true,drawElevation:()=>true,
    interior(){},blockedAt:art.blockedAt,walkAt:art.walkAt}})
 if(data.mask){
  const old=data.mask.paving
  data.mask.paving=(u,v)=>art.paved(...inv(u,v))||!!old?.(u,v)
 }
}

function school(at,inv){
 const plans=Array.from({length:7},(_,k)=>({building:id,id:String(k+1),floorLabel:String(k+1),
   y:k*H,revision:1,source,estimated:true,partial:true,trainingEligible:false,mapOrigin:'generated-collision',
   rooms:[],windows:[],glazingLines:[],features:[],footprints:[],furniture:[],obstacles:[],doors:[],doorIds:[]}))
 const parts=[],hits=[],glass=[],seats=[],slabs=[],lights=[],panels=[],stairs=[]
 let p,y,base,ground,origin
 const [dx,dz]=at(9.85,-20.7)
 const door={id:id+'-north',primary:true,x:dx,z:dz,normal:Math.PI,length:3.2}
 const box=(x,b,z,w,h,d,c)=>parts.push([x,y+b+h/2,z,w,h,d,c])
 function hit(x,b,z,w,h,d,kind='wall'){
  const row=[x,y+b,z,w,h,d]
  hits.push([...row,kind])
  if(kind==='wall'){
   p.obstacles.push(row)
   if(b<1.5)p.footprints.push({kind:h<.9?'furniture':'partition',points:[
    [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
 }
 function solid(x,b,z,w,h,d,c){box(x,b,z,w,h,d,c);hit(x,b,z,w,h,d)}
 function room(key,title,a,b,l,r,kind='room'){
  p.rooms.push({id:p.id+'-'+key,name:title,x:a,z:l,w:b-a,d:r-l,kind,source,estimated:true,trainingEligible:false})
 }
 function cut(key,x,z,w,d){
  p.doors.push([x,z,w,d]);p.doorIds.push(key)
 }
 function slab(a,b,l,r,col,offset=0){
  const x=(a+b)/2,z=(l+r)/2
  box(x,offset-.17,z,b-a,.17,r-l,col)
  hit(x,offset-.17,z,b-a,.17,r-l,'roof')
  if(offset===0)slabs.push([a,b,l,r,y])
 }
 function bench(x,z,w=2.78){
  seats.push([x,y,z,w]);solid(x,.41,z,w,.11,.5,green)
  for(const s of [-1,1])box(x+s*w*.39,0,z,.08,.41,.41,ink)
  p.furniture.push({kind:'bench',x:x-w/2,z:z-.25,w,d:.5})
 }
 function table(x,z,w=2.8,d=1){
  hit(x,0,z,w,.74,d)
  for(const s of [-1,1])box(x+s*w*.41,0,z,.095,.74,d*.83,ink)
  box(x,.74,z,w+.06,.045,d+.06,'#ded0aa')
 }
 function lamp(x,z){
  box(x,H-.27,z,1.45,.1,.28,'#fff5cf')
  lights.push([x,y+H-.34,z,p.id])
 }
 function windowRow(a,b,z){
  const n=Math.round((b-a)/2.5),w=(b-a)/n
  solid((a+b)/2,0,z,b-a,.91,.21,cream)
  solid((a+b)/2,2.97,z,b-a,H-2.97,.21,cream)
  hit((a+b)/2,.91,z,b-a,2.06,.07)
  glass.push([(a+b)/2,y+1.94,z,b-a,2.06,.028])
  p.glazingLines.push([a,z,b,z])
  for(let j=0;j<=n;j++)box(a+j*w,.9,z,.088,2.08,.22,ink)
  for(const h of [.91,2.42,2.92])box((a+b)/2,h,z,b-a,.055,.15,green)
  box((a+b)/2,3.08,z,b-a,.14,.89,cream)
  box((a+b)/2,3.1,z,b-a,.074,.94,green)
 }
 function slider(key,x,z,w){
  cut(key,x,z,w,0)
  solid(x,2.6,z,w,H-2.6,.2,cream)
  for(const s of [-1,1]){
   box(x+s*(w/2+.045),0,z,.09,2.6,.32,green)
   const row=[x+s*w/4,y,z+.18,w/2,2.57,.08]
   p.obstacles.push(row)
   panels.push({key,plan:p,x,z:z+.18,y,s,w:w/2,row,t:0})
  }
 }
 function wc(x,z,w,d){
  room('wc-'+x,'Washroom',x,x+w,z,z+d,'restroom')
  solid(x+w,0,z+d/2,.15,H,d,cream)
  solid(x+w/2,0,z+d,w,H,.15,cream)
  solid(x+w*.32,0,z,w*.64,H,.16,cream)
  cut(p.id+'-wc-'+x,x+w*.82,z,w*.36,0)
  for(const u of [x+1.1,x+3.35]){
   solid(u,0,z+d-.72,.68,.46,.94,'#fafafa')
   box(u,.46,z+d-.38,.66,.59,.26,cream)
   box(u,.46,z+d-.9,.42,.02,.49,'#839b99')
   solid(u+1.08,0,z+d-1.25,.09,2.1,2.5,green)
   solid(u-.59,0,z+d-2.5,1,2.1,.09,green)
   cut(p.id+'-stall-'+u,u+.52,z+d-2.5,1.04,0)
  }
  solid(x+1.5,0,z+.52,2.7,.85,.81,'#9ba6a3')
  for(const a of [x+.8,x+2.1]){
   box(a,.85,z+.54,.85,.09,.53,cream)
   box(a,.94,z+.29,.075,.24,.08,ink)
   box(a,1.28,z+.12,.94,.86,.05,'#b8d5d3')
  }
  lamp(x+3,z+2)
 }
 function core(k){
  // A continuous gallery along the south side returns to each lower landing.
  const a=24.2,b=31.4,l=-18.7,r=-16.3
  if(k) {
   slab(19.7,33.4,-20.7,l,cream);slab(19.7,33.4,r,-12.4,cream)
   slab(19.7,a,l,r,cream);slab(b,33.4,l,r,cream)
  }else slab(19.7,33.4,-20.7,-12.4,cream)
  room('run','Stairs',a,b,l,r,'stairs')
  room('landing','Stair gallery',19.7,33.4,r,-12.4,'hall')
  room('bottom','West landing',19.7,a,l,r,'hall')
  room('top','East landing',b,33.4,l,r,'hall')
  room('north','Tower walk',19.7,33.4,-20.7,l,'hall')
  p.features.push({id:'raja-stair-'+p.id,connectionId:'raja-stair',kind:'stairs',name:'Stairs',
    x:27.8,z:-17.5,to:[k,k+2].filter(n=>n>0&&n<=7).map(String)})
  // Narrow stack of reveals in the north stair tower.
  solid(23.55,0,-20.7,7.7,H,.25,'#d6d4c6')
  solid(31.55,0,-20.7,3.7,H,.25,'#d6d4c6')
  windowRow(27.4,29.7,-20.7)
  for(let n=0;n<6;n++){
   box(23.55,n*H/6,-20.83,7.68,.023,.017,'#afa996')
   box(31.55,n*H/6,-20.83,3.69,.023,.017,'#afa996')
  }
  if(k>=2){
   box(28.55,0,-21.07,2.36,1.06,.72,'#cbba91')
   for(let n=0;n<22;n++)box(19.55,n*H/22,-17,.28,.08,7.2,'#33423d')
  }
  solid(33.4,0,-16.55,.18,H,8.3,cream)
  if(k>1)solid(19.7,0,-14.15,.18,H,13.1,cream)
  for(const z of [l,r]){
   solid(27.8,0,z,7.2,k<6?H:1.12,.086,green)
   box(27.8,k<6?H-.09:1.12,z,7.22,.09,.13,oak)
  }
  lamp(22,-17.5);lamp(32.4,-14)
  if(k<6)for(let j=0;j<22;j++){
   const w=7.2/22,x=a+(j+.5)*w,h=(j+1)*H/22
   slab(x-w/2,x+w/2,l,r,j%2?'#cec6af':'#dcd4bf',h)
   stairs.push([x-w/2,x+w/2,l,r,y+h])
   box(x-w/2+.025,h,zMid(l,r),.05,.004,r-l,gold)
   for(const z of [l+.12,r-.12]){
    box(x,h+.94,z,w,.075,.08,oak)
    if(j%3===0)box(x,h,z,.045,.94,.045,ink)
   }
  }
 }
 function zMid(a,b){return (a+b)/2}
 function admin(k){
  slab(0,19.7,-20.7,8.5,'#d6d3c7')
  solid(0,0,-6.1,.21,H,29.2,cream)
  solid(19.7,0,.45,.18,H,16.1,cream)
  windowRow(0,19.7,8.5)
  if(!k){
   windowRow(0,8.25,-20.7);windowRow(11.45,19.7,-20.7)
   slider(door.id,9.85,-20.7,3.2)
   p.features.push({id:door.id,name:'Main entrance',kind:'exit',x:9.85,z:-20.7,outdoors:true,publicEntry:true,to:[]})
   for(const x of [4.5,15.2])solid(x,-.5,-24.5,.46,4,.46,cream)
   box(9.85,3.42,-23,12,.21,4.85,green)
   for(let j=0;j<15;j++)box(4.25+j*.8,3.32,-23,.12,.11,4.7,oak)
  }else windowRow(0,19.7,-20.7)
  room('centre',k?'Administrative Centre':'Student Affairs Centre',0,19.7,-20.7,-6,'hall')
  for(const x of [3.2,6.1]){table(x,-13);bench(x,-14.8,1.8)}
  for(const x of [3.2,10,16])for(const z of [-17,-9])lamp(x,z)
  bench(14,-11)
  box(4.6,.79,-12.55,5.5,.06,.1,gold)
  for(const x of [3,6]){
   box(x,.8,-13,.09,.42,.1,ink);box(x,1.06,-13,.83,.48,.08,ink)
  }
  solid(19.7,0,-18.35,.18,H,4.7,cream)
  solid(19.7,0,-10.2,.18,H,5.2,cream)
  cut('link-'+p.id,19.7,-14.4,0,3.2)
  wc(.15,-6,6.6,14.4)
  room('office',k?'Meeting room':'School office',6.75,19.7,-6,8.5)
  solid(8.1,0,-6,2.7,H,.18,cream);solid(15.6,0,-6,8.2,H,.18,cream)
  slider('office-'+p.id,10.475,-6,2.05)
  for(const z of [-1,4]){
   table(13,z,5,1.35);bench(13,z-1.86);lamp(13,z)
  }
  if(k)slab(0,19.7,-20.7,8.5,'#8a948c',H)
 }
 function classroom(a,b,j,k){
  const x=(a+b)/2,w=b-a,library=k===1&&j===0
  const label=library?'Reading hall':j===5?'Staff room':j===4?'Science lab':'Classroom '+p.id+'0'+(j+1)
  room('bay-'+j,label,a,b,-7.6,6.7)
  solid(b,0,-.45,.19,H,14.3,cream)
  solid(a+1.2,0,-7.6,2.4,H,.18,cream)
  solid((b+a+4.6)/2,0,-7.6,w-4.6,H,.18,cream)
  slider(p.id+'-bay-'+j,a+3.5,-7.6,2.2)
  windowRow(a,b,6.7)
  for(const z of [-4,2.8])lamp(x,z)
  if(library){
   for(const u of [a+1.4,a+4.7,a+8]){
    solid(u,0,2.4,.62,2.12,5,oak)
    for(let n=0;n<5;n++){
     box(u,.1+n*.4,2.4,.79,.065,5,ink)
     for(let m=0;m<19;m++)box(u,.17+n*.4,.09+m*.254,.73,.24+.035*(m%3),.216,
       [green,gold,'#864833','#536986',cream][(m+n*3)%5])
    }
   }
   for(const z of [-3.5,1.5,5]){table(b-3.4,z);bench(b-3.4,z-1.72)}
   bench(a+6,-4.6)
  }else{
   box(x,.88,-7.45,5.2,1.62,.09,green)
   box(x,.84,-7.34,5.35,.07,.21,oak)
   for(let n=0;n<4;n++)box(x-1.2+n*.69,.92,-7.32,.28,.028,.03,cream)
   table(x,-5.15,2)
   for(const z of [-2.35,.35,3.05])for(const u of [a+3.5,x,b-3.5]){
    table(u,z,2.35,.83);bench(u,z-1.55,2.18)
    if(j===4)box(u,.79,z,.43,.24,.24,'#7baaa8')
   }
  }
 }
 for(let k=0;k<7;k++){
  p=plans[k];y=p.y
  if(k<2)admin(k)
  core(k)
  slab(19.7,120.6,-12.4,-7.6,'#c1bfb2');slab(120.6,123,-11.2,-7.6,cream)
  room('walk','Linkway',19.7,120.6,-12.4,-7.6,'hall')
  room('end','East landing',120.6,123,-11.2,-7.6)
  solid(120.6,0,-11.8,.15,H,1.2,cream);solid(121.8,0,-11.2,2.4,H,.15,cream)
  solid(123,0,-9.4,.17,H,3.6,cream);solid(118.2,0,-7.6,9.6,H,.16,cream)
  windowRow(33.4,120.6,-12.4)
  if(k>0){
   box(77,.02,-12.88,87.2,.19,1.04,cream)
   for(let n=0;n<10;n++){
    const x=37.76+n*8.72
    if(k<3){
     box(x,0,-13.44,.12,H,.14,ink)
     for(let m=0;m<14;m++)box(x,m*H/14,-13.34,8.7,.065,.19,'#53615b')
    }else if(n%2)box(x,.24,-12.92,1.65,H-.34,.89,'#cbbb95')
    else for(let m=0;m<16;m++)box(x,m*H/16,-13.16,1.87,.10,.3,'#515956')
   }
  }
  slab(23.9,113.4,-7.6,6.7,k?'#d4cebc':'#877967')
  for(let j=0;j<6;j++){
   const a=30.3+j*13.85,b=a+13.85
   if(k)classroom(a,b,j,k)
   else{
    for(const x of [a+2,a+8.9]){
     for(const z of [-5.9,5.8]){
      solid(x,0,z,.69,H,.71,cream)
      for(const h of [0,2.74])box(x,h,z,.725,h?.8:.32,.745,green)
      box(x,.64,z-.38,.6,1.9,.06,ink)
      for(let n=0;n<5;n++)box(x,.93+n*.23,z-.416,.49,.06,.018,n?cream:gold)
     }
     for(const z of [-2.6,2.55]){table(x,z);bench(x,z-1.76);lamp(x,z)}
    }
   }
   lamp(a+6,-10)
  }
  solid(23.9,0,-.45,.18,H,14.3,cream)
  wc(24,-7.6,6.3,14.3)
  if(!k){
   room('foyer','Rajaratnam Study Hall',30.3,113.4,-7.6,6.7,'hall')
   for(let n=0;n<47;n++)box(71.85,.001,-7.42+n*.3,83.05,.004,.013,'#655b51')
   box(71.85,H-.44,5.8,83.1,.25,.77,cream)
  }
  if(k===6){
   for(const [a,b,l,r] of [[19.7,33.4,-20.7,-12.4],[19.7,120.6,-12.4,-7.6],[120.6,123,-11.2,-7.6],[23.9,113.4,-7.6,6.7]])
    slab(a,b,l,r,'#899795',H)
   for(const z of [-12.32,6.62])box(z<0?77:68.65,H,z,z<0?87.2:89.5,.47,.18,cream)
   for(let x=25;x<113;x+=2)box(x,H,-.43,.063,.06,14.2,'#b7c1bd')
  }
 }
 const clamp=t=>Math.min(1,Math.max(0,t))
 const player=()=>{
  const q=G.player?.pos
  return q&&origin?[...inv(q.x-origin.x,q.z-origin.z),q.y-origin.y-base]:[Infinity,Infinity,0]
 }
 // Begin inside G3. Leave the public footway and both carriageways intact.
 // OSM 630437418 to 644911537, then the pedestrian turn to the north sill.
 const lane=[[-117.5,-20.7],[-101.4,-11.3],[-98.1,-9.8],[-90.6,-6.4],
   [-82.8,-3.8],[-77.5,-3.1],[-72.8,-.7],[-61.8,4.5],[-55.5,5.1],
   [-43.8,5.9],[-29.8,6.1],[-20.7,9.85]]
 function axis(z){
  for(let k=1;k<lane.length;k++){
   const [a,x]=lane[k-1],[b,u]=lane[k]
   if(z<=b)return x+(u-x)*clamp((z-a)/(b-a))
  }
  return 9.85
 }
 const start=-117,rows=107,step=.9
 const apron=(x,z)=>z>=start&&z< -20.7&&Math.abs(x-axis(z))<=4
 function grade(x,z,sample=ground,datum=base){
  const t=clamp((-20.7-z)/9)
  return datum+(sample(...at(x,z))+.045-datum)*t
 }
 const contains=(x,z,[a,b,l,r])=>x>=a-1e-6&&x<=b+1e-6&&z>=l-1e-6&&z<=r+1e-6
 const paved=(x,z)=>apron(x,z)||slabs.some(f=>!f[4]&&contains(x,z,f))
 function support(x,z,h){
  if(x>=24.2&&x<=31.4&&z>=-18.7&&z<=-16.3){
   let best,dist=1.1
   for(const f of stairs)if(contains(x,z,f)&&Math.abs(f[4]-h)<dist){best=f[4];dist=Math.abs(best-h)}
   if(best!=null)return best
  }
  const k=Math.max(0,Math.min(6,Math.round(h/H)))
  if(slabs.some(f=>f[4]===k*H&&contains(x,z,f)))return k*H
 }
 const obstacles=plans.flatMap(q=>q.obstacles)
 const mounts=new WeakMap()
 let last=0,live
 function pose(l,t){
  l.t=t
  const x=l.x+l.s*l.w*(.5+t)
  l.row[0]=x
  if(l.hit)l.hit.x=origin.x+at(x,l.z)[0]
  if(l.group)l.group.position.set(x,l.y,l.z)
 }
 // Resolve both leaves together, including the full swept strip on reversal.
 function publishPair(k,show){
  const l=panels[k],p=l.plan
  if(show&&l.hidden){
   const {line,feature}=l.hidden
   p.doors.push(line);p.doorIds.push(l.key)
   if(feature)p.features.push(feature)
   l.hidden=null
  }else if(!show&&!l.hidden){
   const i=p.doorIds.indexOf(l.key),j=p.features.findIndex(f=>f.id===l.key)
   if(i>=0){
    l.hidden={line:p.doors.splice(i,1)[0],feature:j<0?null:p.features.splice(j,1)[0]}
    p.doorIds.splice(i,1)
   }
  }
  for(const leaf of [l,panels[k+1]]){
   leaf.group.visible=show
   for(const list of [p.obstacles,obstacles]){
    const i=list.indexOf(leaf.row)
    if(show&&i<0)list.push(leaf.row)
    if(!show&&i>=0)list.splice(i,1)
   }
  }
 }
 function tickEntry(){
  if(!live)return
  const [x,z,h]=player(),now=performance.now(),dt=Math.min(.08,(now-last)/1000)
  last=now
  const radius=Math.max(.4,G.player?.shape?.r||0)+.06
  for(let k=0;k<panels.length;k+=2){
   const l=panels[k],u=Math.abs(x-l.x),v=Math.abs(z-l.z)
   const active=h<l.y+l.row[4]&&h+1.9>l.y
   const near=active&&u<l.w+1.5&&v<3.6
   const clear=(a,b)=>!active||Math.hypot(Math.max(0,v-l.row[5]/2),
    Math.max(0,l.w*Math.min(a,b)-u,u-l.w*(1+Math.max(a,b))))>radius
   if(!live.tracks[k].mounted){
    let t=near?1:0
    if(!clear(t,t))t=1-t
    if(!clear(t,t)){publishPair(k,false);continue}
    for(const j of [k,k+1]){
     const leaf=panels[j]
     pose(leaf,t)
     leaf.hit=live.makePanel(leaf.row)
     live.tracks[j].mounted=true
    }
    publishPair(k,true)
    continue
   }
   const t=clamp(l.t+dt*(near?2.9:-1.35))
   if(t!==l.t&&clear(l.t,t)){pose(l,t);pose(panels[k+1],t)}
  }
 }
 function interior(b,{parent,ground:g,offset,store,solid:make}){
  const origin=offset,base=g(dx,dz)+.055
  const m={origin,base,ground:g,tracks:[],surface:(x,z)=>grade(x,z,g,base)}
  mounts.set(parent,m)
  if(!store)return
  function contact(x,y,z,w,h,d,kind='smooth',extra={}){
   const [u,v]=at(x,z),lo=origin.y+base+y
   return store.add(make(u+origin.x,v+origin.z,w/2,d/2,0,lo,lo+h,kind,{noGrip:true,...extra}))
  }
  for(const [x,y,z,w,h,d,k] of hits)contact(x,y,z,w,h,d,k==='roof'?k:'smooth')
  // Defer contact creation until acceptance so the current avatar pose wins.
  m.makePanel=row=>contact(...row,'smooth',{sweepRadius:3.6})
  m.tracks=panels.map(()=>({mounted:false}))
  for(const a of [-109,-101,-91,-66]){
   for(const s of [-1,1]){
    const u=axis(a)+s*5
    contact(u,g(...at(u,a))-base,a,.39,6,.39)
   }
  }
  for(let j=0;j<rows;j++){
   const v=start+(j+.5)*step,u=axis(v),high=Math.max(...[-4,0,4].flatMap(s=>[-.45,.45].map(t=>m.surface(u+s,v+t))))
   contact(u,high-base-1.6,v,8,1.6,.9,'roof',{sampleTop:(x,z)=>origin.y+m.surface(...inv(x-origin.x,z-origin.z))})
  }
  for(const [u,v,w,d,h] of gate)contact(u,g(...at(u,v))-base,v,w,h,d)
 }
 const gate=[[-25.9,-114,4.2,.45,1.55],[-13.2,-117,3.2,4,3.05]]
 function drawElevation(b,{i,parent,T,box:emit,tri,signs}){
  if(i!==0)return true
  const m=mounts.get(parent)
  const level=m?.base??base??b.base+.055
  const sample=m?.ground??ground,groups=[]
  const ready=m?.tracks.length===panels.length
  b.doors.unshift({...door,y:level})
  const [X,Z]=at(0,0)
  for(const [x,h,z,w,t,d,c] of parts)emit(X+x,level+h,Z+z,w,t,d,0,c)
  for(const [name,y,h] of [['RAFFLES INSTITUTION',19.2,.37],['FOUNDED 1823',18.62,.3]])
   signs.push({name,engraved:true,theme:{tint:ink},plaque:level+y,projection:.036,letterHeight:h,
    front:{a:X+23.55,c:Z-20.86,nx:0,nz:-1,l:6.2}})
  // Polychrome shield with a stepped point and flanking gold scrollwork.
  for(let n=0;n<13;n++){
   const w=1.04+Math.min(1,n/5)*1.42
   emit(X+23.55,level+20.18+n*.212,Z-20.93,w,.211,.14,0,gold)
   for(const d of [-1,1]){
    emit(X+23.55+d*w*.23,level+20.18+n*.212,Z-21.02,w*.45,.21,.052,0,
      (n<6)===(d<0)?'#852526':green)
    emit(X+23.55+d*(w*.55+.25*Math.sin(n*.9)),level+20.18+n*.212,Z-21.06,.28,.22,.13,0,gold)
   }
  }
  const releases=[]
  if(sample){
   // Five real ground plates, two bands per terrain frame. Depth is local -Z.
   const bands=slabs.filter(f=>f[4]===0).map(([a,b,l,r])=>[a,b,-r,-l])
   for(let n=0;n<bands.length;n+=2){
    const release=bindVisitSlab(sample,parent,[X,Z,1,0],bands.slice(n,n+2))
    if(typeof release==='function')releases.push(release)
   }
   const point=(s,z)=>[X+axis(z)+s,grade(axis(z)+s,z,sample,level),Z+z]
   for(let j=0;j<rows;j++){
    const z=start+j*step
    for(let n=0;n<8;n++){
     const a=point(n-4,z),b=point(n-4,z+step),c=point(n-3,z+step),d=point(n-3,z)
     const col=n===0||n===7?'#d5c8b6':j%9===0?'#c5ae8d':(n+j)%2?'#a96852':'#985f50'
     tri(a,b,c,col);tri(a,c,d,col)
    }
   }
   for(const [x,z,w,d,h] of gate){
    const foot=sample(X+x,Z+z)
    emit(X+x,foot+h/2-.1,Z+z,w,h+.2,d,0,cream)
    emit(X+x,foot+h,Z+z,w+.45,.18,d+.44,0,green)
    if(h>2)emit(X+x,foot+1.85,Z+z,w+.04,1.19,d+.04,0,'#3e6267')
    else signs.push({name:'Raffles Institution',engraved:true,theme:{tint:ink},plaque:foot+.94,
      projection:.03,letterHeight:.23,front:{a:X+x,c:Z+z-d/2,nx:0,nz:-1,l:w-.32}})
   }
   for(const z of [-109,-101,-91,-66])for(const s of [-1,1]){
    const x=X+axis(z)+5*s,v=Z+z,h=sample(x,v),top=h+6+s*.44
    emit(x,(h+top)/2-.12,v,.34,top-h+.24,.34,0,'#806e56')
    for(let n=0;n<9;n++)emit(x,top-.2-n*.36,v,.36,.048,.36,0,'#a89c7a')
    for(let n=0;n<14;n++){
     const a=n*2.4,c=Math.cos(a),d=Math.sin(a),r=2.3+.45*Math.sin(n),rise=n%3*.53
     const pt=(t,w)=>[x+c*r*t-w*d,top+rise*t+Math.sin(t*3.14)*1.06-t*t*.76,v+d*r*t+w*c]
     for(let j=0;j<7;j++){
      const u=j/7,t=(j+1)/7,l=pt(u,0),m=pt(t,0)
      for(const side of [-1,1]){
       const tip=pt(t+.12,side*.47*Math.sin(t*2.96))
       const col=['#437447','#749446','#336044'][n%3]
       tri(l,m,tip,col);tri(m,l,tip,col)
      }
     }
    }
   }
  }
  const root=new T.Group()
  root.position.set(X,level,Z);parent.add(root)
  const cube=new T.BoxGeometry(),clear=new T.MeshStandardMaterial({color:'#abd7dc',transparent:true,
   opacity:.24,depthWrite:false,roughness:.12}),metal=new T.MeshStandardMaterial({color:green})
  const batch=new T.InstancedMesh(cube,clear,glass.length)
  glass.forEach(([x,y,z,w,h,d],k)=>batch.setMatrixAt(k,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)))
  batch.userData.glass=true;root.add(batch)
  for(const l of panels){
   const g=new T.Group(),opening=l.t
   g.visible=!ready&&!l.hidden&&!panels[groups.length-groups.length%2].hidden
   groups.push(g);root.add(g)
   g.position.set(l.x+l.s*l.w*(.5+opening),l.y,l.z)
   function add(x,h,w,d,m){
    const obj=new T.Mesh(cube,m);obj.position.set(x,h,0);obj.scale.set(w,d,.065)
    obj.userData.glass=m===clear;g.add(obj)
   }
   add(0,1.28,l.w-.07,2.48,clear)
   for(const s of [-1,1])add(s*(l.w/2-.02),1.28,.04,2.56,metal)
   for(const h of [.025,1.1,2.535])add(0,h,l.w-.08,.05,metal)
  }
  if(ready)for(const [x,h,z,w] of seats){
   const [u,v]=at(x,z)
   addBench(parent,new T.Matrix4().makeScale(w/2.78,1,1).setPosition(u,level+h,v),m.origin,
    {get inside(){
     if(live!==m)return false
     const [a,d,f]=player()
     return Math.abs(a-x)<w/2+.16&&Math.abs(f-h)<.64&&d>=z-.12&&d<z+1.1
    }})
  }
  for(const [x,y,z] of [[10,3,-15],[46,3,0],[41,H+3,-2]]){
   const light=new T.PointLight(0xffecd0,22,10)
   light.position.set(x,y,z);root.add(light)
  }
  // Only the accepted parent publishes its contacts, meshes and map rows.
  function accept(){
   if(!parent.parent||mounts.get(parent)!==m)return
   parent.removeEventListener('added',accept)
   live=m;origin=m.origin;base=m.base;ground=m.ground
   panels.forEach((l,k)=>{
    l.hit=null;l.group=groups[k]
   })
   tickEntry()
  }
  function retire(){
   parent.removeEventListener('added',accept)
   parent.removeEventListener('removed',retire)
   if(mounts.get(parent)===m)mounts.delete(parent)
   if(!ready||live!==m)return
   for(let k=0;k<panels.length;k+=2)if(panels[k].hidden)publishPair(k,true)
   live=origin=ground=base=null
   for(const l of panels){l.hit=null;l.group=null}
  }
  if(ready){
   parent.addEventListener('added',accept)
   parent.addEventListener('removed',retire)
   if(parent.parent)accept()
  }
  cube.addEventListener('dispose',()=>{
   retire()
   for(const release of releases.splice(0))release()
   batch.dispose();clear.dispose();metal.dispose()
  })
  return true
 }
 return {id,name,door,entryId:door.id,approach:9,pitch:-.08,plans,paved,interior,drawElevation,tickEntry,
  wall(){},roof(){return null},splitContact:()=>true,
  components:[{id:id+'-glazing',glass:true,lightSource:false},...lights.map(([x,y,z,f],n)=>{
   const [u,v]=at(x,z)
   return {id:id+'-lamp-'+n,glass:false,lightSource:true,light:{kind:'lamp',position:[u,y,v],
     color:'#ffefd2',floorId:f,control:'always',groupId:id}}
  })],
  blockedAt(u,v){
   const [x,z]=inv(u,v)
   if(!paved(x,z))return false
   const h=player()[2]
   return obstacles.some(([a,b,c,w,t,d])=>b<h+1.83&&b+t>h+.14&&Math.abs(x-a)<=w/2+.0001&&Math.abs(z-c)<=d/2+.0001)
  },
  walkAt(u,v){
   if(!ground)return
   const [x,z]=inv(u,v)
   if(apron(x,z))return grade(x,z)
   const h=support(x,z,player()[2])
   if(h!=null)return base+h
  },
  mapAt(u,v,h){
   if(!ground)return
   const [x,z]=inv(u,v),feet=h+ground(dx,dz)-base,f=support(x,z,feet)
   if(f==null||Math.abs(f-feet)>.8)return
   const plan=plans[Math.round(f/H)]
   const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
   return {name,id:plan.id,room:room?.name??name,plans,x,z,planAngle:0,outline:true,obstacles}
  }}
}

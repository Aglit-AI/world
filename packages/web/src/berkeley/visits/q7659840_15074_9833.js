// Sydney Boys High School. © OpenStreetMap contributors, ODbL.
// r4656443, w331769945, w331769934, w331769902. One shared metric frame.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
const school='Sydney Boys High School', source='https://sydneyhigh.school/publications/document-library/doc_download/7752-school-map'
const angle=Math.atan2(.514,-.858),C=Math.cos(angle),S=Math.sin(angle)
const plaster='#efdcba',limestone='#fff1d1',ink='#354953',blue='#7393a8',oak='#ae7349',tile='#bd623e'
const blocks=[
 // rectangles [left, north, right, south], stair bottom, exterior portals [axis, constant, centre, outward]
 ['A','Main Building',2,4.5,[
 [-41,-38,-32,2.4],[-32,-38,-30,0],[30,-38,32,0],[32,-38,41,2.4],[-30,-11,30,0],[-30,-38,30,-27.5],[-19,-45,19,-38],[-2,-27.5,2,-11]],
 [-39,-21],[[0,0,0,1],[0,-11,9,-1],[0,-11,-9,-1],[0,-27.5,9,1],[0,-27.5,-9,1],[1,-41,-5,-1],[1,41,-6,1],[1,-19,-41,-1],[1,19,-41,1]]],
 ['B','Killip Wing',2,3.8,[[-111,-36,-100,5],[-100,-12.5,-51,-2],[-51,-7,-41,-3]],[-98,-10],
 [[0,-12.5,-74,-1],[1,-100,-24,1],[1,-41,-5,1]]],
 ['C','McDonald Wing',3,3.7,[[-69,-62,-26,-51],[-65,-82,-55,-62],[-99,-92,-55,-82],[-99,-101,-89,-92],[-99,-82,-89,-66]],[-66,-59.5],
 [[0,-51,-43,1],[1,-65,-72,-1],[1,-89,-73,1],[0,-82,-77,1]]],
 ['E','Gymnasium',1,8,[[49,-85,95,-49],[95,-81,103,-55],[103,-71,111,-55]],null,
 [[0,-49,69,1],[1,49,-66,-1],[1,111,-62,1]]]
]
const fits=(r,x,z)=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]
const unique=a=>[...new Set(a)].sort((a,b)=>a-b)
export function apply(data,frame,key,i,j){
 if(i!==15074||j!==9833)return
 const [a,b]=frame.position(-33.892,151.218)
 const X=a-C*106.4+S*49.8,Z=b-S*106.4-C*49.8
 const at=(x,z)=>[X+C*x-S*z,Z+S*x+C*z],local=(u,v)=>[C*(u-X)+S*(v-Z),C*(v-Z)-S*(u-X)]
 const houses=new Set()
 for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
 const targets=[]
 for(const spec of blocks){
  const [letter,,,,rects]=spec
  const bounds=pts=>[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))]
  const wanted=bounds(rects.flatMap(([a,b,c,d])=>[[a,b],[c,d]]))
  if(letter==="A")wanted[3]=4.4
  const matches=[...houses].filter(h=>{
   if(h.rim?.length!==(letter==='A'?2:1))return false
   const ring=h.rim[0].map(p=>local(...p))
   if(!bounds(ring).every((n,k)=>Math.abs(n-wanted[k])<1.65))return false
   if(letter==='A'&&!bounds(h.rim[1].map(p=>local(...p))).every((n,k)=>Math.abs(n-[-30,-27.5,30,-11][k])<1.4))return false
   const anchors={A:[[-41,-38],[41,2.4],[19,-45],[-18,4.4]],B:[[-111,5],[-100,-36],[-51,-12.5],[-41,-3]],C:[[-99,-101],[-89,-66],[-55,-92],[-26,-51]],E:[[49,-85],[95,-49],[111,-55],[103,-81]]}
   return anchors[letter].every(([x,z])=>ring.some(([u,v])=>Math.hypot(x-u,z-v)<2))
  })
  if(matches.length!==1)return
  const h=matches[0]
  if(preserved(h)||h.model||h.part||h.campusArt||h.lift||h.tiered||h.reviewedShell||h.outlets?.length)return
  targets.push([h,spec])
 }
 const all=targets.map(([h,s])=>[h,s,build(s,at,local)])
 for(const [h,[letter,title,n,H],art] of all)Object.assign(h,handmade,{
  name:letter==='A'?school:school+' · '+title,levels:n,height:n*H+.08,shape:'flat',pitched:false,
  anchor:art.door,steps:null,fittings:[],campusArt:art})
}
function build([letter,title,n,H,rects,stair,ports],at,local){
 const id=letter==='A'?'q7659840':'q7659840-'+letter.toLowerCase(),name=school+' · '+title
 const parts=[],walls=[],glass=[],seats=[],sliders=[],roofs=[],lamps=[],plans=[],trees=[],paths=[]
 const inside=(x,z)=>rects.some(r=>fits(r,x,z))
 let origin,floor,ground,last=0
 const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
 const height=n*H
 const part=(x,z,w,d,y,h,c,hard=false)=>{
  if(w<=0||d<=0||h<=0)return
  parts.push([x,z,w,d,y,h,c])
  if(hard)walls.push([x,y,z,w,h,d])
 }
 const doors=ports.map(([axis,line,t,sign],i)=>{
  const [x,z]=at(...(axis?[line,t]:[t,line]))
  return {id:id+'-entry-'+i,x,z,normal:-angle+(axis?Math.PI/2:0)+(sign<0?Math.PI:0),length:2.1,primary:i===0}
 })
 const face=(axis,line,t)=>axis?[line,t]:[t,line]
 const band=(axis,line,t,w,d,...args)=>part(...face(axis,line,t),axis?d:w,axis?w:d,...args)
 const stairs=[]
 for(let f=0;f<n;f++){
  const y=f*H,p={building:id,id:String(f+1),floorLabel:f?'Level '+f:'Ground',y,revision:3,source,estimated:true,
   trainingEligible:false,mapOrigin:'generated-collision',rooms:[],doors:[],doorIds:[],obstacles:[],features:[],windows:[],glazingLines:[],footprints:[],furniture:[]}
  plans.push(p)
  const room=(label,x,z,w,d,kind='room')=>p.rooms.push({id:id+'-'+f+'-'+p.rooms.length,name:label,x,z,w,d,kind,source,estimated:true,trainingEligible:false})
  function threshold(axis,line,t,key,width=2.1,external=false){
   p.doors.push([...face(axis,line,t),axis?0:width,axis?width:0]);p.doorIds.push(key)
   const [x,z]=face(axis,line,t)
   if(external)p.features.push({id:key,entryId:key,kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]})
   band(axis,line,t,width,.24,y+2.65,H-2.65,plaster,true)
   for(const sign of [-1,1])band(axis,line,t+sign*(width/2+.045),.09,.3,y,2.65,ink,true)
   if(external)sliders.push({key,x,z,axis,q:0,leaves:[]})
  }
  const slab=(a,b,c,d)=>part((a+c)/2,(b+d)/2,c-a,d-b,y-.2,.2,letter==='E'?'#c99357':f?'#c7a987':'#d3c5ad',true)
  for(const [a,b,c,d] of rects){
   if(f===n-1)part((a+c)/2,(b+d)/2,c-a,d-b,height-.18,.18,'#f2e7ce',true)
   if(f&&stair&&fits([a,b,c,d],...stair)){
    const [x,z]=stair
    slab(a,b,c,z-1.1);slab(a,z+1.1,c,d);slab(a,z-1.1,x,z+1.1);slab(x+7,z-1.1,c,z+1.1)
   }else slab(a,b,c,d)
   for(let x=a+2;x<c;x+=5)for(let z=b+2;z<d;z+=5){
    if(stair&&x>=stair[0]&&x<=stair[0]+7&&Math.abs(z-stair[1])<1.2)continue
    part(x,z,1.2,.38,y+H-.29,.075,'#ffefc2');lamps.push([x,z,y+H-.4])
   }
  }
  if(stair){
   const [x,z]=stair
   if(f===n-1)part(x,z,.09,2.2,y,.96,ink,true)
   p.features.push({kind:'stairs',id:id+'-stair-'+f,name:'Stairs',x:x+3.5,z,w:7,d:2.2,to:[f,f+2].filter(i=>i>0&&i<=n).map(String)})
   room('Stairs',x,z-1.1,7,2.2,'stairs')
   if(f<n-1){
    const count=Math.ceil(H/.17)
    stairs.push({x,z,y,count})
    for(let k=0;k<count;k++){
     const u=x+(k+.5)*7/count,h=y+(k+1)*H/count
     part(u,z,7/count,2.16,h-.18,.18,oak,true)
     for(const s of [-1,1]){
      part(u,z+s*1.05,.045,.045,h,.93,ink,true)
      part(u,z+s*1.05,7/count,.085,h+.91,.08,oak)
     }
    }
   }
   if(f===n-1)for(const s of [-1,1])part(x+3.5,z+s*1.07,7,.07,y,.96,ink,true)
  }
  // Resolve the union boundary before dividing each exposed run into bays.
  for(const axis of [0,1]){
   const cuts=unique(rects.flatMap(r=>[r[axis],r[axis+2]]))
   for(const line of unique(rects.flatMap(r=>[r[1-axis],r[3-axis]]))){
    const side=t=>Number(inside(...face(axis,line-.01,t)))-Number(inside(...face(axis,line+.01,t)))
    for(let k=0;k<cuts.length-1;k++){
     const a=cuts[k],s=side((a+cuts[k+1])/2)
     if(!s)continue
     while(k+2<cuts.length&&side((cuts[k+1]+cuts[k+2])/2)===s)k++
     const b=cuts[k+1]
     const fill=(a,b)=>{
      const portico=letter==='A'&&!axis&&line===0&&!f
      const count=portico?Math.round((b-a)/5):Math.max(1,Math.round((b-a)/3.55)),pitch=(b-a)/count
      for(let l=0;l<count;l++){
       const t=portico&&b-a>20?(a<0?-1:1)*(l+1)*5:a+(l+.5)*pitch,w=Math.min(1.75,pitch-.8),h=letter==='E'?2.3:H-1.78,lo=letter==='E'?4.5:.87
       const wall=(t,w,v,h)=>band(axis,line,t,w,.32,y+v,h,plaster,true)
       if(w<.85){wall(t,pitch,0,H);continue}
       const left=portico&&b-a>20?(t===5?1.05:t===-30?-32:t-2.5):a+l*pitch
       const right=portico&&b-a>20?(t===-5?-1.05:t===30?32:t+2.5):a+(l+1)*pitch
       wall((left+t-w/2)/2,t-w/2-left,0,H);wall((right+t+w/2)/2,right-t-w/2,0,H)
       wall(t,w,0,lo);wall(t,w,lo+h,H-lo-h)
       const [x,z]=face(axis,line,t)
       glass.push([x,z,axis?.05:w,axis?w:.05,y+lo,h])
       walls.push([x,y+lo,z,axis?.05:w,h,axis?w:.05])
       p.glazingLines.push([...face(axis,line,t-w/2),...face(axis,line,t+w/2)])
       for(const u of [-.5,0,.5])band(axis,line,t+w*u,.067,.17,y+lo,h,limestone)
       for(const v of [0,.52,.77,1])band(axis,line,t,w,.17,y+lo+h*v,.058,limestone)
       band(axis,line+.07*s,t,w+.26,.46,y+lo-.1,.12,limestone)
      }
     }
     let cur=a
     const openings=ports.map(([u,v,t],i)=>({u,v,t,i})).filter(o=>!f&&o.u===axis&&o.v===line&&o.t>a&&o.t<b).sort((a,b)=>a.t-b.t)
     for(const {i,t} of openings){
      fill(cur,t-1.05)
      if(letter==='B'&&line===-41){
       p.doors.push([line,t,0,2.1]);p.doorIds.push('q7659840-entry-5')
      }else threshold(axis,line,t,doors[i].id,2.1,true)
      cur=t+1.05
     }
     fill(cur,b)
     band(axis,line+s*.12,(a+b)/2,b-a,.32,y+H-.34,.21,limestone)
     if(!f)band(axis,line,(a+b)/2,b-a,.31,-1.4,1.4,'#a38a6b')
    }
   }
  }
  function seat(x,z,w=2,dir=1){
   part(x,z,w,.53,y+.37,.1,oak,true)
   for(const s of [-1,1])part(x+s*(w/2-.14),z,.09,.44,y,.37,ink)
   part(x,z-dir*.235,w,.07,y+.46,.43,oak,true)
   seats.push([x,z,w,y,dir]);p.furniture.push([x,z,w,.53])
  }
  function desk(x,z,w,d=.78,h=.76){
   part(x,z,w,d,y+.09,h-.09,'#876548',true);part(x,z,w+.05,d+.06,y+h,.055,oak)
   p.furniture.push([x,z,w,d])
  }
  function suite(label,a,b,c,d,front=1,type='class'){
   const x=(a+c)/2,z=(b+d)/2,w=c-a,entry=front>0?d:b,back=front>0?b:d
   room(label,a,b,w,d-b)
   for(const u of [a,c])part(u,z,.14,d-b,y,H-.2,'#decfb5',true)
   const exterior=!inside(x,back-front*.8)
   if(!exterior)part(x,back,w,.14,y,H-.2,plaster,true)
   for(const s of [-1,1])part(x+s*(w+1.6)/4,entry,(w-1.6)/2,.14,y,H-.2,plaster,true)
   threshold(0,entry,x,id+'-'+f+'-room-'+p.rooms.length,1.6)
   if(type==='wc'){
    for(const u of [a+1,a+2.5]){
     part(u,back+front*.75,.54,.8,y,.43,'#fffef0',true)
     part(u,back+front*.26,.55,.22,y+.43,.52,limestone)
     part(u+.68,back+front*.98,.09,1.86,y,2.05,blue,true)
     part(u+.42,back+front*1.9,.54,.09,y+.15,1.85,blue,true)
    }
    part(c-.48,z,.78,1.6,y,.85,limestone,true)
    for(const v of [-.43,.43])part(c-.48,z+v,.46,.55,y+.85,.02,'#84adbb')
    part(c-.09,z,.045,1.58,y+1.15,1,blue)
   }else if(type==='office'){
    desk(x,z,w*.51,.88,1);seat(x,z-front*1.3,1.3,front)
    if(!exterior)part(x,back+front*.12,w*.72,.07,y+1.2,1.1,'#485f62')
    for(const s of [-1,1])part(x+s*.45,z,.6,.1,y+1.08,.4,ink)
   }else{
    if(type==='library'){
     for(const u of [a+.45,c-.45]){
      part(u,z,.53,d-b-1,y,2.05,oak,true)
      for(let j=0;j<5;j++)for(let k=0;k<15;k++)part(u,z+(k-7)*.26,.59,.23,y+.12+j*.38,.22+.04*(k%3),[blue,ink,'#b45139','#e8c679'][(j+k)%4])
     }
    }
    if(exterior)part(a+.11,z,.08,3.1,y+.92,1.45,'#305757')
    else part(x,back+front*.12,w*.61,.07,y+.92,1.45,'#305757')
    part(x,back+front*.19,w*.62,.15,y+.84,.07,limestone)
    for(const s of [-1,1])for(const v of [-1,1]){
     const u=x+s*w*.235,t=z+v*1.03
     desk(u,t-.43*front,1.65,.64);seat(u,t+.52*front,1.55,-front)
     part(u,t-.43*front,.42,.29,y+.82,.028,limestone)
    }
   }
  }
  if(letter==='A'){
   suite(f?'English':'Staff Common Room',-27,-10.7,-18,-3.6,1,f?'class':'office')
   suite(f?'Mathematics':'Reception Office',-17,-10.7,-10.5,-3.6,1,f?'class':'office')
   suite(f?'History':'High Store',11,-10.7,20,-3.6,1,f?'class':'office')
   suite('Toilets',21,-10.7,27,-3.6,1,'wc')
   suite(f?'Art Studio':'Classroom',30.4,-25.8,37,-18,1,'class')
   suite(f?'Faculty Office':'Student Services',-39.6,-33.9,-32,-26,1,'office')
   for(const s of [-1,1])suite(f?'Science':'Administration',s<0?-28:20,-37.6,s<0?-20:28,-31,1,f?'class':'office')
   if(!f){
    for(let j=0;j<25;j++)part(0,-44.3+j*.54,37.3,.535,.001,.014,j%2?'#ae7549':'#b67f50')
    for(let j=0;j<11;j++)for(const sign of [-1,1]){
     const x=-19+(j+.5)*38/11+sign*1.06
     part(x,-44.74,.22,.13,.22,3.7,'#305279')
    }
    for(const u of [-8.8,8.8])part(u,-43.6,.46,2.5,.32,3.66,'#273d5c',true)
    desk(6,-42.95,1.2,.72,1.3)
    room('Great Hall',-18.9,-44.9,37.8,13.5,'hall')
    part(0,-43.65,17,2.3,0,.32,oak,true)
    part(0,-42.25,12,.5,0,.16,oak,true)
    for(let i=-24;i<=24;i++)part(i*.36,-44.7,.35,.15,0,3.8,i%2?'#223f63':'#35567c')
    for(const x of [-13,-5,5,13])for(let j=0;j<5;j++)seat(x,-39.8+j*1.5,5.7,-1)
    for(const x of [-6,6])seat(x,-5,2.5)
   }else{
    for(const [j,t] of ['Visual Arts','Music','Languages','Geography'].entries())suite(t,-18+j*9,-44.6,-9.2+j*9,-37.6)
   }
   room('Cross passage',-2,-27.5,4,16.5,'hall')
  }else if(letter==='B'){
   for(const [j,t] of (f?['English','Languages','Debating','Toilets']:['Learning support','Staff Room','Tutorial','Toilets']).entries())
    suite(t,-89+j*9.3,-8.8,-80+j*9.3,-2.35,-1,j===3?'wc':j===1&&!f?'office':'class')
   suite(f?'Reading Room':'Junior Library',-110.6,-34,-101,-25.6,1,'library')
   suite(f?'History':'Study Room',-110.6,-20,-101,-12)
  }else if(letter==='C'){
   suite(['Canteen','Food Technology','Staff Room'][f],-52,-61.5,-44.6,-54.6,1,f===1?'class':'office')
   suite(['Dining Room','Mathematics','Senior Study'][f],-41,-61.5,-33,-54.6)
   suite('Toilets',-32.7,-61.5,-26.4,-54.6,1,'wc')
   suite(['Computer Room','Senior Library','Research Library'][f],-87,-91.6,-78.6,-85.1,1,f?'library':'class')
   suite(['Design','Physics','Chemistry'][f],-75,-91.6,-66,-85.1)
   suite(['Workshop','Tutorial','Biology'][f],-98.6,-100.7,-89.5,-93)
   suite('Staff Workroom',-98.6,-71.3,-90,-66.4,-1,'office')
  }else{
   room('Basketball court',54,-77,35,21,'hall')
   for(const s of [-1,1]){
    part(72+s*14,-67,.09,15,0,.016,limestone)
    part(72,-67+s*7.5,28,.09,0,.016,limestone)
    part(72+s*14.7,-67,.14,.14,0,3.8,ink,true)
    part(72+s*14,-67,.1,1.85,2.95,1.15,limestone)
    for(const v of [-.25,.25])part(72+s*13.64,-67+v,.62,.05,3.05,.05,'#b6442d')
    for(let j=0;j<4;j++)seat(60+j*8,-67+s*10,6,-s)
   }
   part(72,-67,.085,15,0,.017,limestone)
   suite('Changing Room',95.4,-80.6,102.6,-73)
   suite('Toilets',103.5,-70.6,110.6,-64,1,'wc')
   suite('Sports Office',95.4,-61,102.5,-55.5,-1,'office')
  }
  for(const [a,b,c,d] of rects)room(title,a,b,c-a,d-b,'hall')
 }
 const hip=(a,b,c,d,rise)=>{
  const x=(a+c)/2,z=(b+d)/2,inset=Math.min(c-a,d-b)*.41
  const ends=c-a>d-b?[[a+inset,rise,z],[c-inset,rise,z]]:[[x,rise,b+inset],[x,rise,d-inset]]
  const corners=[[a,0,b],[c,0,b],[c,0,d],[a,0,d]]
  const near=([u,,v])=>ends[Number(c-a>d-b?u>x:v>z)]
  for(let i=0;i<4;i++){
   const l=corners[i],r=corners[(i+1)%4],m=near(l),q=near(r)
   roofs.push([l,m,r]);if(m!==q)roofs.push([m,q,r])
  }
  const [l,r]=ends
  part(x,z,r[0]-l[0]+.2,r[2]-l[2]+.2,height+rise-.08,.18,'#9d492e')
 }
 if(letter==='A'){
  hip(-32.4,-11,32.4,0,2.55);hip(-18,-.1,18,4.5,1.2)
  for(const s of [-1,1])hip(s<0?-41:30,-38,s<0?-30:41,2.4,2.6)
  hip(-30,-38,30,-27.5,2.6);hip(-19,-45,19,-38,2.15);hip(-2,-27.5,2,-11,1)
  for(const x of [-12.5,-7.5,-2.5,2.5,7.5,12.5]){
   for(const [lo,h,w] of [[0,.31,1.1],[.31,.28,.94],[.59,7.48,.77],[8.07,.23,.91],[8.3,.26,1.18]])
    part(x,3.65,w,w,lo,h,limestone,true)
   for(const s of [-1,1])part(x+s*.51,4.09,.22,.2,8.1,.28,limestone)
  }
  for(const s of [-1,1]){
   part(s*17.6,2.2,1,4.4,0,8.56,plaster,true)
   for(let j=0;j<13;j++)part(s*17.6,4.42,1.08,.13,j*.65,.075,limestone)
  }
  part(0,2.22,36,4.45,8.56,.44,plaster,true);part(0,4.46,36.5,.38,8.89,.17,limestone)
  for(let i=-3;i<=3;i++){
   const x=i*5
   for(let k=0;k<17;k++){
    const t=k*Math.PI/16
    part(x+1.19*Math.cos(t),.26,.24,.24,2.67+1.19*Math.sin(t),.23,limestone)
   }
   if(i)for(const s of [-1,1]){
    part(x+s*.54,.19,1.04,.075,.06,.77,blue)
    part(x+s*1.055,.19,.085,.075,.06,2.53,blue)
   }
  }
  trees.push([-8.8,5.55,7.1],[10,5.65,4.9],[47.7,1.4,7],[46.5,-15.8,8],[47,-33.4,6],[25.6,-24.8,5.8])
  // Apron, approach, courts and teaching-wing walks. Heights blend to the live ground.
  paths.push([-18,0,18,6.7,1],[18,0,32,6.7,1],[-32,0,-18,6.7,1],
   [32,2.4,41,6.7,1],[-41,2.4,-32,6.7,1],[41,-8,46,6.7,2],
   [-30,-27.5,-2,-11,3],[2,-27.5,30,-11,3],[-24,-43,-19,-39,-2],[19,-43,24,-39,2],
   [-45,-43,-24,-39,0],[-45,-47,-41,-43,0],[-45,-39,-41,-21,0],[-72,-24,-45,-21,0],
   [24,-44,49,-40,0],[43,-40,46,-8,0],[41,6.7,114,8.4,0],[37,6.7,41,8.4,0],
   [114,4,121,8.4,0],[121,2.4,128,6,0],[128,1.2,137,3.4,0],[46,-8,48,-4,0])
 }else{
  for(const [a,b,c,d] of rects)hip(a,b,c,d,letter==='E'?1.6:2.1)
  if(letter==='B')paths.push([-76,-17,-72,-12.5,-1],[-100,-26,-96,-22,2],[-76,-21,-72,-17,0],[-96,-26,-72,-21,0])
  if(letter==='C')paths.push([-45,-51,-41,-47,1],[-69,-74,-65,-70,-2],[-89,-75,-85,-71,2],[-79,-82,-75,-78,1])
  if(letter==='E')paths.push([67,-49,71,-44,1],[49,-44,71,-40,0],[44,-68,49,-64,-2],[111,-64,116,-60,2])
 }
 const profile=(r,x,z)=>{
  const [a,b,c,d,t]=r
  const amount=t===1?(z-b)/(d-b):t===-1?(d-z)/(d-b):t===2?(x-a)/(c-a):t===-2?(c-x)/(c-a):t===3?0:1
  const blend=letter==='A'&&b===0?Math.max(0,(z-4.5)/2.2):amount
  return floor+(ground(...at(x,z))+.045-floor)*blend
 }
 for(const p of plans)for(const [x,y,z,w,h,d] of walls){
  if(y+h<=p.y+.03||y>=p.y+1.9)continue
  p.obstacles.push([x,y-p.y,z,w,h,d])
  p.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
 }
 function tick(){
  if(!origin)return
  const now=performance.now(),first=!last,dt=Math.min(.12,(now-last)/1000);last=now
  const [x,z]=G.player?.pos?local(G.player.pos.x-origin.x,G.player.pos.z-origin.z):[Infinity,Infinity]
  for(const g of sliders){
   const near=Math.abs(feet())<2.3&&Math.hypot(g.x-x,g.z-z)<3.7
   g.q=first&&near?1:Math.min(1,Math.max(0,g.q+(near?3.8:-1.55)*dt))
   for(const l of g.leaves){
    const r=l.sign*(.525+1.14*g.q)
    const [u,v]=at(g.x+(g.axis?.19:r),g.z+(g.axis?r:.19))
    if(l.mesh)l.mesh.position.set(u,floor+1.3,v)
    if(l.hit){l.hit.x=origin.x+u;l.hit.z=origin.z+v}
   }
  }
 }
 const stairY=(x,z,h)=>{
  for(const s of stairs){
   if(x<s.x||x>s.x+7||Math.abs(z-s.z)>1.05)continue
   const top=s.y+Math.min(s.count,1+Math.floor((x-s.x)*s.count/7))*H/s.count
   if(Math.abs(h-top)<.75)return top
  }
 }
 const corners=rects.flatMap(([a,b,c,d])=>[at(a,b),at(a,d),at(c,b),at(c,d)])
 const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
 const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
 return {id,name,floorMapBounds,door:doors[0],entryId:doors[0].id,approach:6,plans,edgeHall:true,
  splitContact:()=>true,wall(){},tickEntry:tick,
  walkAt(u,v){
   if(!origin)return
   const [x,z]=local(u,v),h=feet()
   if(inside(x,z)&&h<height-.25){
    const step=stairY(x,z,h)
    if(step!=null)return floor+step
    if(stair&&x>stair[0]&&x<stair[0]+7&&Math.abs(z-stair[1])<1.1)return h<.4?floor:undefined
    return floor+Math.min(n-1,Math.max(0,Math.round(h/H)))*H
   }
   const r=paths.find(r=>fits(r,x,z))
   if(r)return profile(r,x,z)
  },
  blockedAt(u,v){
   const [x,z]=local(u,v),h=feet()
   if(!rects.some(([a,b,c,d])=>x>a-1&&x<c+1&&z>b-1&&z<d+5))return false
   if(trees.some(([a,b])=>Math.hypot(a-x,b-z)<.2))return true
   for(const g of sliders)if(h<2.6&&h>-1.7){
    const a=g.axis?z-g.z:x-g.x,b=g.axis?x-g.x:z-g.z
    if(Math.abs(b-.19)<.05&&Math.abs(Math.abs(a)-.525-1.14*g.q)<.525)return true
   }
   return walls.some(([a,y,b,w,t,d])=>y+t>h+.19&&y<h+1.72&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
  },
  mapAt(u,v,Y){
   if(!origin)return
   const [x,z]=local(u,v)
   if(letter==='A'||letter==='B')Y=feet()
   if(!inside(x,z)||Y<-.85||Y>=height)return
   const p=plans[Math.max(0,Math.min(n-1,Math.round(Y/H)))]
   const r=p.rooms.find(r=>fits([r.x,r.z,r.x+r.w,r.z+r.d],x,z))
   return {building:id,name,plans,id:p.id,x,z,planAngle:angle,room:r?.name||title,obstacles:p.obstacles,outline:true}
  },
  roof(host,cap){
   host.faces.splice(0,host.faces.length)
   return {clipped:true,height(u,v){
    const [x,z]=local(u,v)
    const eave=floor==null?cap:floor+height
    let top=eave
    for(const [[a,h,b],[c,k,d],[e,l,f]] of roofs){
     const det=(c-a)*(f-b)-(e-a)*(d-b)
     if(Math.abs(det)<1e-6)continue
     const s=((x-a)*(f-b)-(e-a)*(z-b))/det,t=((c-a)*(z-b)-(x-a)*(d-b))/det
     if(s>=0&&t>=0&&s+t<=1)top=Math.max(top,eave+h+s*(k-h)+t*(l-h))
    }
    return top
   }}
  },
  interior(host,{ground:g,offset,store,solid}){
   // Both linked wings sample the same landing independently of mount order.
   ground=g;origin=offset;last=0
   floor=(letter==='A'||letter==='B'?g(...at(-41,-5)):host.base)+.08
   for(const door of doors){
    if(letter==='B'&&door===doors[2])continue
    const prior=host.doors.find(d=>d.id===door.id)
    if(prior)Object.assign(prior,door,{y:floor})
    else host.doors.push({...door,y:floor})
   }
   if(!store)return
   function contact(x,z,w,d,y,h,kind,extra={}){
    const [u,v]=at(x,z),lo=offset.y+y
    return store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-angle,lo,lo+h,kind,{noGrip:true,...extra}))
   }
   for(const [x,y,z,w,h,d] of walls)contact(x,z,w,d,floor+y,h,h===.2||h===.18?'floor':'wall')
   for(const r of paths){
    const [a,b,c,d]=r,sampleTop=(u,v)=>offset.y+profile(r,...local(u-offset.x,v-offset.z))
    const ys=[]
    for(let x=a;x<=c+.5;x++)for(let z=b;z<=d+.5;z++)ys.push(profile(r,Math.min(x,c),Math.min(z,d)))
    const low=Math.min(...ys)-.25
    contact((a+c)/2,(b+d)/2,c-a,d-b,low,Math.max(...ys)-low,'floor',{sampleTop})
   }
   for(const [x,z,h] of trees){
    const y=ground(...at(x,z))
    contact(x,z,.36,.36,y,.7*h,'wall')
   }
   for(const g of sliders)g.leaves=[-1,1].map(sign=>({sign,hit:contact(g.x+(g.axis?.19:sign*.525),g.z+(g.axis?sign*.525:.19),g.axis?.09:1.05,g.axis?1.05:.09,floor,2.6,'smooth',{sweepRadius:1.4})}))
   tick()
  },
  drawElevation(host,{i,base,T,parent,box,tri,night}){
   if(i)return true
   const level=floor??(base+.08),point=(x,y,z)=>{const [u,v]=at(x,z);return [u,level+y,v]}
   for(const [x,z,w,d,y,h,c] of parts){
    if(letter==='A'&&z===3.65&&w===d){
     const column=new T.Mesh(new T.CylinderGeometry(w*.47,w*.52,h,18),new T.MeshStandardMaterial({color:c}))
     column.position.set(...point(x,y+h/2,z));parent.add(column)
    }else box(...point(x,y+h/2,z),w,h,d,-angle,c)
   }
   for(const [j,f] of roofs.entries())tri(...f.map(([x,y,z])=>point(x,height+y,z)),[tile,'#cc7350','#ad5137','#c06947'][j%4])
   if(ground)for(const r of paths){
    const [a,b,c,d]=r,P=(x,z)=>{const [u,v]=at(x,z);return [u,profile(r,x,z),v]}
    for(let x=a;x<c;x+=1.25)for(let z=b;z<d;z+=1.25){
     const u=Math.min(c,x+1.25),v=Math.min(d,z+1.25),color=(Math.round((x+z)/1.25)%2?'#c6baaa':'#c1b4a3')
     tri(P(x,z),P(x,v),P(u,v),color);tri(P(x,z),P(u,v),P(u,z),color)
    }
   }
   const unit=new T.BoxGeometry(),pane=new T.MeshStandardMaterial({color:0x97c5d7,transparent:true,opacity:.23,roughness:.17,depthWrite:false})
   const panes=new T.InstancedMesh(unit,pane,glass.length)
   glass.forEach(([x,z,w,d,y,h],i)=>panes.setMatrixAt(i,new T.Matrix4().makeRotationY(-angle).scale(new T.Vector3(w,h,d)).setPosition(...point(x,y+h/2,z))))
   parent.add(panes)
   if(letter==='A'){
    const fan=new T.MeshStandardMaterial({color:0xf3e5c9})
    for(let i=-3;i<=3;i++)for(let j=1;j<8;j++){
     const t=j*Math.PI/8,m=new T.Mesh(unit,fan)
     m.rotation.order='YXZ';m.rotation.y=-angle;m.rotation.z=t
     m.position.set(...point(i*5+Math.cos(t)*.55,2.67+Math.sin(t)*.55,.26))
     m.scale.set(1.12,.046,.055);parent.add(m)
    }
   }
   const doorPaint=new T.MeshStandardMaterial({color:0x7696ad}),trim=new T.MeshStandardMaterial({color:0xe7dbc0})
   for(const g of sliders)for(const l of g.leaves){
    const group=l.mesh=new T.Group();group.rotation.y=-angle+(g.axis?-Math.PI/2:0)
    group.userData={entryId:g.key,id:g.key+'-'+l.sign}
    for(const [x,y,w,h,mat] of [[0,0,1.05,2.6,doorPaint],[0,.38,.81,1.43,trim],[0,-.81,.81,.68,trim],[0,.38,.73,1.35,doorPaint],[0,-.81,.73,.6,doorPaint],[-l.sign*.4,-.2,.045,.42,trim]]){
     const m=new T.Mesh(unit,mat)
     m.position.set(x,y,0);m.scale.set(w,h,w===1.05?.06:w===.81?.07:w===.73?.08:.13);group.add(m)
    }
    parent.add(group)
   }
   tick()
   if(origin)for(const [x,z,w,y,dir] of seats){
    const m=new T.Matrix4().makeRotationY(-angle+(dir<0?Math.PI:0)).scale(new T.Vector3((w-.14)/2.78,.47/.52,1)).setPosition(...point(x,y,z))
    addBench(parent,m,origin,{get inside(){return Math.abs(feet()-y)<.62}})
   }
   if(ground)for(const [x,z,h] of trees){
    const [u,v]=at(x,z),y=ground(u,v)
    const trunk=new T.Mesh(new T.CylinderGeometry(.095,.23,h*.71,8),new T.MeshStandardMaterial({color:0x695338}))
    trunk.position.set(u,y+h*.355,v);parent.add(trunk)
    for(let k=0;k<13;k++){
     const t=k*2.4,r=(12-k)*.085
     const crown=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:[0x485f35,0x556c40,0x75874c][k%3]}))
     crown.position.set(u+r*Math.cos(t),y+h*(.39+.043*k),v+r*Math.sin(t));crown.scale.set(.6+r,h*.18,.69+r);parent.add(crown)
    }
   }
   if(night)for(let f=0;f<n;f++){
    const q=lamps.filter(l=>Math.floor(l[2]/H)===f),[x,z,y]=q[Math.floor(q.length/2)]
    const light=new T.PointLight(0xffe5ae,8,8);light.position.set(...point(x,y,z));parent.add(light)
   }
   return true
  }
 }
}

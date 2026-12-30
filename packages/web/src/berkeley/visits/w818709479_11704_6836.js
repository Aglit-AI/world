// © OpenStreetMap contributors, way 818709479
// map-ref: w818709479-mehrauli
// ASI 99(2), p.134. Three tomb chambers, axial openings, surviving west cells, court. Archnet site 5794. Lost eastern and northern wings unresolved.
// Whole-site artwork. Measurements other than the registered footprint are
// photographic or plan estimates. Courses and interior finishes interpreted.
import {handmade} from '../handmade.js'
const {cos,sin,PI,abs}=Math
const stone='#a17960',brick='#964a35',ochre='#c78354',ivory='#dfc397',iron='#4c3730',ash='#746455'
export function apply(data,frame,key,i,j){
  if(i!==11704||j!==6836)return
  const [X,Z]=frame.position(28.5240386,77.1844557)
  const id='w818709479',name='Alauddin Khalji’s Tomb and Madrasa',rot=0.09,c=cos(rot),s=sin(rot)
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const path=[[-17.4, -31], [-9.64, -31], [-9.64, 4], [26, 4], [26, 27.6], [-17.4, 27.6]]
  // One of several polygons encoded in the same OpenFreeMap feature.
  // Keep the actual six-vertex footprint for the building and the courtyard
  // open within its L. Do not claim unrelated outlines at the same centre.
  const survey=[[-19.6,-31.1],[-11.7,-31.6],[-8.6,4.6],[25,3],[28.7,28.2],[-14.4,26.6]]
  const scale=frame.span/2149.08355
  let host
  function within(x,z){
    let inside=false
    for(let j=0,k=path.length-1;j<path.length;k=j++){
      const [u,v]=path[j],[r,t]=path[k]
      if((v>z)!==(t>z)&&x<(r-u)*(z-v)/(t-v)+u)inside=!inside
    }
    return inside
  }
  const displace=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id===id)return
    if(!h.inferred&&Math.hypot(h.x-X,h.z-Z)<.5){
      if(host||h.protected||h.authored||h.campusArt||h.model||h.profile||h.lift||h.part||
        h.tiered||h.edited||h.residence||h.reviewedShell||h.entryId||h.detailTier<=2||
        h.rim?.length!==1||h.rim[0].length!==6||
        !survey.every(([a,b])=>h.rim[0].some(([x,z])=>Math.hypot(x-X-a*scale,z-Z-b*scale)<.75)))return
      host=h
      continue
    }
    if(abs(h.x-X)>58||abs(h.z-Z)>58||h.lift)continue
    const centered=within(...local(h.x,h.z))
    if(!centered&&!h.rim?.[0]?.some(p=>within(...local(...p))))continue
    if(!h.inferred||h.protected||h.authored||h.campusArt||h.profile||h.model||h.edited||h.part||
      h.tiered||h.detailTier<=2||h.reviewedShell||h.residence||h.entryId){
      if(centered)return
      continue
    }
    displace.push([cell,h])
  }
  const parts=[],walls=[],decks=[],domes=[],plans=[],ports=[]
  const pick=(k,list=[stone,'#8e664f','#b68769','#97715b','#a87e59'])=>list[Math.abs(k)%list.length]
  const box=(x,y,z,w,h,d,t,a=0)=>parts.push({x,y,z,w,h,d,t,a})
  function place(x,z,a,u,v){return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]}
  function wall(x,z,w,d,h,t=stone,a=0,y=0){
    walls.push({x,z,w,d,h,a,y})
    box(x,y+h/2,z,w,h,d,t,a)
    if(w<2)return
    for(let j=0;j<Math.ceil(h/.49);j++){
      const n=Math.ceil(w/1.17)+(j%2),b=h/Math.ceil(h/.49)
      for(let k=0;k<n;k++)for(const q of [-1,1]){
        const [u,v]=place(x,z,a,w*((k+.5)/n-.5),q*(d/2+.018))
        box(u,y+b*(j+.5),v,w/n-.018,b-.017,.045,pick(j*7+k*3),a)
      }
    }
  }
  function deck(x,z,w,d,y=0,t=stone,step=false,a=0){
    decks.push({x,z,w,d,y,a,step})
    box(x,y-.105,z,w,.21,d,t,a)
  }
  function pier(x,z,h,r,t=brick,y=0){
    wall(x,z,r,r,h,t,0,y)
    for(const [dy,k] of [[.12,1.38],[.3,1.17],[h-.57,1.12],[h-.38,1.36],[h-.18,1.57]])
      box(x,y+dy,z,r*k,.16,r*k,dy===.3?ivory:t)
  }
  function arch(x,z,w,d,h,a=0,t=brick,y=0,lobes=0){
    const P=(u,v)=>place(x,z,a,u,v)
    for(let j=0;j<24;j++){
      const f=(j+.5)/12-1,u=f*w/2
      const m=h*(.555+.39*Math.pow(1-abs(f)**1.45,.67))-(lobes?.085*(1+cos(lobes*PI*f)):0)
      const [p,q]=P(u,0)
      box(p,y+(m+h)/2,q,w/24+.002,h-m,d,t,a)
      for(let l of [-1,1]){
        const [r,v]=P(u,l*(d/2+.024))
        box(r,y+m+.052,v,w/24-.004,.104,.054,j%4?ochre:ivory,a)
      }
    }
  }
  function canopy(x,z,y,r,h,t=ash){domes.push({x,z,y,r,h,t})}
  function plan(label,y,rooms){
    const p={building:id,id:label,floorLabel:label,y,revision:1,source:'https://ignca.gov.in/Asi_data/87960.pdf#page=153',estimated:true,trainingEligible:false,
      rooms:rooms.map(([title,x,z,w,d],i)=>({id:label+'-'+i,name:title,x,z,w,d,kind:'hall'})),
      features:[],doors:[],furniture:[],windows:[],footprints:[]}
    plans.push(p);return p
  }
  function entry(x,z,width,yaw){
    const [u,v]=world(x,z),eid=id+'-'+ports.length
    ports.push({x:u,z:v,normal:rot+yaw,length:width,id:eid,primary:ports.length===0})
    plans[0].doors.push([x,z,width,yaw])
    plans[0].features.push({id:eid,x,z,name,kind:'exit',publicEntry:true,outdoors:true,to:[]})
  }
  function stair(x,z,w,d,h){
    const n=Math.ceil(h/.17)
    for(let i=0;i<n;i++)deck(x,z-(i+.5)*d/n,w,d/n,h*(i+1)/n,stone,true)
    const [p,q]=plans,l={kind:'stairs',name:'Terrace stair',id:'stairs',connectionId:id+'-stairs'}
    p.features.push({...l,x,z,to:[q.id],flights:[{to:q.id,runs:[[x,z,x,z-d,w,h,n]]}]})
    q.features.push({...l,x,z:z-d,to:[p.id]})
  }
  // Three surviving chambers with the larger open burial chamber between.
  const rooms=[]
  deck(5,15.8,42.8,23.6,0,'#c3a078')
  for(let n=0;n<3;n++){
    const x=[-6.9,5.25,17.4][n],w=n===1?13.6:10.7
    rooms.push([['West chamber','Alauddin Khalji’s tomb','East chamber'][n],x-w/2,8,w,12])
    for(const q of [-1,1]){
      wall(x+q*(w/4+.67),8,w/2-1.34,1.04,4.55+n*.3)
      if(n===1)for(let k=0;k<6;k++)box(x+q*(1.45+.52*k),5.14-k*.11,8,.55,.44,1.06,pick(k))
      wall(x+q*(w/4+.56),19.75,w/2-1.12,1.2,3.91-.32*n)
    }
    arch(x,8,2.68,1,4.91,0,ash)
    arch(x,19.75,2.24,1,3.22,0,stone)
    for(let k=0;k<4;k++)box(x,.063+k*.118,14,1.67-.21*k,.12,3.12-.21*k,k%2?ivory:stone)
    walls.push({x,y:0,z:14,w:1.67,d:3.12,h:.49,a:0})
    for(const z of [8.9,18.7])for(const s of [-1,1])for(let k=0;k<4;k++)
      box(x+s*(w*.5-1.04-.21*k),3.28+k*.251,z,1.48+.25*k,.247,.66,pick(k))
  }
  for(let x of [-12.25,-1.55,12.05,22.75]){
    for(let z of [10.4,17.6])wall(x,z,4.5,.76,4.79,ash,PI/2)
    arch(x,14,2.7,.76,4.3,PI/2,stone)
  }
  for(let i=0;i<13;i++)wall(-14.6+i*3.25,26,3.245,.83,1.04+.27*(i%4))
  deck(-13.515,-13.5,7.63,35,0,ochre)
  wall(-17.16,-13.5,35,.54,3.4,ash,PI/2)
  for(let j=0;j<7;j++){
    const z=-28.5+j*5
    rooms.push(['Madrasa cell '+(j+1),-17.3,z-2.5,7.6,5])
    wall(-13.5,z-2.5,7.6,.51,3.54)
    for(const q of [-1,1])wall(-10,z+q*1.76,1.41,.55,3.47,ash,PI/2)
    arch(-10,z,2.1,.55,3.5,PI/2,stone)
    if(j===1||j===4){canopy(-13.54,z,3.46,2.47,1.7);box(-15.97,3.46,z,2.3,.19,4.9,stone)}
  }
  rooms.push(['South passage',-16.4,4,42.8,23.6],['College court',-9.7,-31,36,35])
  deck(8.15,-13.5,35.7,35,0,'#949647')
  for(let j=0;j<35;j++)box(5.25,.018,-30.5+j,2.51,.036,.99,pick(j))
  plan('G',0,rooms)
  entry(5.25,-31,2.5,PI)
  entry(26,-6,3,PI/2)

  const contains=(p,x,z)=>{const u=x-p.x,v=z-p.z
    return abs(u*cos(p.a)-v*sin(p.a))<=p.w/2+.001&&abs(v*cos(p.a)+u*sin(p.a))<=p.d/2+.001}
  const room=(p,x,z)=>p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const door=ports[0],obstacles=walls.map(q=>[q.x,q.y,q.z,q.w,q.h,q.d,q.a])
  let floor
  const art={id,door,plans,entryId:door.id,wall(){},splitContact:()=>true,
    roof(h){h.faces.length=0;return {clipped:true,height:()=>-1e6}},
    blockedAt(x,z){return walls.some(w=>w.y<1.5&&contains(w,...local(x,z)))},
    walkAt(x,z){const [u,v]=local(x,z)
      if(floor!=null&&decks.some(q=>q.y===0&&contains(q,u,v)))return floor},
    mapAt(x,z,y){
      const [u,v]=local(x,z)
      if(floor==null||y<-.8||y>6.4+1)return
      const p=plans[1]&&y>plans[1].y-.29?plans[1]:plans[0],r=room(p,u,v)
      if(r&&decks.some(q=>contains(q,u,v)))return {name,id:p.id,room:r.name,x:u,z:v,planAngle:-rot,plans,outline:true,obstacles}
    },
    interior(h,{offset,solid,ground,store}){
      floor=ground(door.x,door.z)+.07
      for(const e of ports)h.doors.push({...e,y:floor})
      if(!store||!offset)return
      function contact(q,a,b,kind){
        const [x,z]=world(q.x,q.z)
        store.add(solid(x+offset.x,z+offset.z,q.w/2,q.d/2,rot+q.a,offset.y+floor+a,offset.y+floor+b,kind,{noGrip:true,stair:!!q.step}))
      }
      for(const p of walls)contact(p,p.y,p.y+p.h,'smooth')
      for(const p of decks)contact(p,p.y-.21,p.y,'roof')
    },
    drawElevation(h,{i,box:draw,quad}){
      if(i!==0)return true
      const Y=floor??h.base
      for(const p of parts){const [x,z]=world(p.x,p.z);draw(x,Y+p.y,z,p.w,p.h,p.d,rot+p.a,p.t)}
      for(const {x,z,y,r,h,t} of domes){
        function point(k,j,inset=0){
          const b=j*PI/24,a=k*PI/20,R=(r-inset)*cos(b),[u,v]=world(x+R*sin(a),z+R*cos(a))
          return [u,Y+y+(h-inset)*sin(b),v]
        }
        for(let j=0;j<12;j++)for(let k=0;k<40;k++){
          quad(point(k,j),point(k+1,j),point(k+1,j+1),point(k,j+1),j===0||j===2?ochre:t)
          quad(point(k,j,.15),point(k,j+1,.15),point(k+1,j+1,.15),point(k+1,j,.15),j<2?stone:ivory)
        }
        const [a,b]=world(x,z)
        for(let i=0;i<5;i++)draw(a,Y+y+h+.07+i*.13,b,.36-.064*i,.14,.36-.064*i,rot,ochre)
      }
      return true
    }}
  for(const [cell,h] of displace)cell.houses.splice(cell.houses.indexOf(h),1)
  for(const cell of data.cells.values())if(cell.trees?.length)cell.trees=cell.trees.filter(([x,z,kind])=>
    kind==='mapped'||abs(x-X)>58||abs(z-Z)>58||!within(...local(x,z)))
  if(host){
    Object.assign(host,handmade,{name,anchor:door,height:6.4,levels:plans.length,shape:'flat',
      pitched:false,unknown:false,colour:stone,tile:brick,fittings:null,campusArt:art})
  }else{
  const k=key(X,Z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],trees:[],roads:[],rails:[],sites:[]})
  data.cells.get(k).houses.push({...handmade,name,x:X,z:Z,anchor:door,rim:[path.map(p=>world(...p))],
    height:6.4,size:1600,lift:0,shape:'flat',levels:plans.length,pitched:false,unknown:false,colour:stone,tile:brick,campusArt:art})
  }
  if(data.mask){const old=data.mask.paving;data.mask.paving=(x,z,...args)=>{
    const [u,v]=local(x,z)
    return abs(u)<55&&abs(v)<55&&decks.some(q=>q.y===0&&contains(q,u,v))||!!old?.(x,z,...args)
  }}
}

// © OpenStreetMap contributors, way 1594542672
// map-ref: w1594542672-mehrauli
// ARCOM Jharna p161. Central baradari, north red pavilion, pool and linking channel from inspected photographs. Pool layout inferred.
// Whole-site artwork. Measurements other than the registered footprint are
// photographic or plan estimates. Courses and interior finishes interpreted.
import {handmade} from '../handmade.js'
const {cos,sin,PI,abs}=Math
const stone='#a17960',brick='#964a35',ochre='#c78354',ivory='#dfc397',iron='#4c3730',ash='#746455'
export function apply(data,frame,key,i,j){
  if(i!==11704||j!==6837)return
  const [X,Z]=frame.position(28.5133343,77.1792412)
  const id='w1594542672',name='Mughal Jharna',rot=0.009,c=cos(rot),s=sin(rot)
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const path=[[-16, -22.85], [31.7, -22.85], [31.7, 6.6], [17.85, 6.6], [17.85, 11.65], [-16, 11.65]]
  // OpenFreeMap carries no building at this monument. Inferred roadside
  // lots may cover it before the visit pass. Replace those lots only.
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
    const p={building:id,id:label,floorLabel:label,y,revision:1,source:'https://arcom.ac.uk/-docs/workshops/2011-12_Leeds_Workshop.pdf#page=161',estimated:true,trainingEligible:false,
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
  // Jharna. North pavilion looks toward the pool and the freestanding baradari.
  deck(1,-5.6,33.7,34.5,0,'#b99b71')
  deck(24.775,-7.9,13.85,29,0,'#94975d')
  wall(7,-22.18,48,.86,3.76)
  wall(-15.78,-6,32,.84,3.03,stone,PI/2)
  wall(31.33,-8,28.2,.8,2.16,ochre,PI/2)
  for(const [x,z,w,d] of [[-8,-8,9,10],[6,-9,5,7],[10,-17,8,2]]){
    box(x,.041,z,w,.082,d,'#619278')
    for(const t of [-1,1]){
      box(x+t*w/2,.091,z,.34,.18,d+.32,ivory)
      box(x,.091,z+t*d/2,w,.18,.34,ivory)
    }
    for(let j=0;j<18;j++)box(x+sin(j*5)*w*.41,.085,z+cos(j*7)*d*.43,.26,.011,.052,'#94ad7b',j)
  }
  box(-1.69,.045,-8,3.61,.086,.82,'#63897c')
  box(-8,.043,-14.7,.93,.084,3.48,'#628f7e')
  for(const [x,z,n,w,h] of [[-7,-18.7,5,2.93,4.1],[7,-.14,3,2.68,3.52]]){
    for(const q of [-1,1])for(let j=0;j<=n;j++){
      const u=x+(j-n/2)*w,v=z+q*2.43
      pier(u,v,h,.45)
      if(j<n)arch(u+w/2,v,w-.45,.45,h,0,brick,0,5)
    }
    for(let t=0;t<3;t++)box(x,h+.11+t*.16,z,n*w+.64+t*.36,.175,5.35+t*.31,t===1?ochre:brick)
    for(let t=-5;t<=5;t++)box(x+t*n*w/11,.012,z,n*w/11-.025,.024,4.84,t%2?stone:ivory)
  }
  for(let j=0;j<7;j++)box(-8,1.63,-21.69+j*.015,1.72-j*.17,3.15-j*.19,.09,j%2?ash:ochre)
  plan('G',0,[['North pavilion',-15,-21.4,16,5.65],['Baradari',2.5,-2.9,9,5.55],['Water garden',-15.9,-22.8,33.8,34.5],['East garden',17.86,-22.4,13.85,29]])
  entry(23,6.6,3.7,0)
  entry(1,11.65,4,0)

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
      if(floor==null||y<-.8||y>5+1)return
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
  const k=key(X,Z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],trees:[],roads:[],rails:[],sites:[]})
  data.cells.get(k).houses.push({...handmade,name,x:X,z:Z,anchor:door,rim:[path.map(p=>world(...p))],
    height:5,size:1520,lift:0,shape:'flat',levels:plans.length,pitched:false,unknown:false,colour:stone,tile:brick,campusArt:art})
  if(data.mask){const old=data.mask.paving;data.mask.paving=(x,z,...args)=>{
    const [u,v]=local(x,z)
    return abs(u)<55&&abs(v)<55&&decks.some(q=>q.y===0&&contains(q,u,v))||!!old?.(x,z,...args)
  }}
}

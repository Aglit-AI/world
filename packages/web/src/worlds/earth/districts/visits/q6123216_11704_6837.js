// © OpenStreetMap contributors, way 1594542671
// map-ref: q6123216-mehrauli
// ASI 96 p.130, NMA Jahaz Mahal heritage bye-laws pp40,70,73,75. East gate, west mihrab, blue tile, three corner chattris follow NMA. Stair position inferred.
// Whole-site artwork. Measurements other than the registered footprint are
// photographic or plan estimates. Courses and interior finishes interpreted.
import {handmade} from '../handmade.js'
const {cos,sin,PI,abs}=Math
const stone='#a17960',brick='#964a35',ochre='#c78354',ivory='#dfc397',iron='#4c3730',ash='#746455'
export function apply(data,frame,key,i,j){
  if(i!==11704||j!==6837)return
  const [X,Z]=frame.position(28.5142994,77.1785243)
  const id='q6123216',name='Jahaz Mahal',rot=0.123,c=cos(rot),s=sin(rot)
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const path=[[-11, -12.7], [11, -12.7], [11, 12.7], [-11, 12.7]]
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
    const p={building:id,id:label,floorLabel:label,y,revision:1,source:'https://ignca.gov.in/Asi_data/87960.pdf#page=149',estimated:true,trainingEligible:false,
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
  // The east gateway, prayer wall to the west and three-sided ambulatory.
  const blue='#366c7a',H=5.22
  deck(0,0,22,25.4,0,stone)
  for(let j=-6;j<=6;j++)for(let i=-7;i<=7;i++)box(i*.76,.012,j*1.04,.74,.024,1.02,pick(i*3+j))
  wall(-10.57,0,25.4,.86,H,ash,PI/2)
  for(const s of [-1,1]){
    wall(0,s*12.23,21,.94,H,stone)
    wall(10.57,s*7.19,10.98,.86,H,ash,PI/2)
    for(let j=0;j<=4;j++){
      pier(-9.6+4*j,s*8.4,H,.72,ash)
      if(j<4)arch(-7.6+j*4,8.4*s,3.28,.76,H,0,stone)
    }
    for(let j=0;j<=3;j++){
      pier(6.37,s*(1.89+2.17*j),H,.55,brick)
      if(j<3)arch(6.37,s*(2.975+2.17*j),1.62,.61,H,PI/2,stone)
    }
    box(10.98,H-.35,s*7.21,.11,.17,10.81,blue)
    for(let j=0;j<14;j++)box(j*1.48-9.65,H-.42,s*12.74,1.44,.13,.08,j%2?blue:ivory)
  }
  for(let x of [6.37,10.56])arch(x,0,3.38,.84,H,PI/2)
  arch(-9.71,0,2.41,.56,4.7,PI/2,brick)
  for(const q of [-1,1])pier(-9.65,1.45*q,4.7,.47,brick)
  deck(0,-10.48,22,4.44,H,ash)
  deck(0,10.48,22,4.44,H,ash)
  deck(8.43,0,5.14,16.52,H,stone)
  // Rise along the west face, with the last step against the north slab.
  for(const [x,z,r,n] of [[9,0,2.61,8],[-9,0,1.94,8],[9,10.31,1.47,4],[9,-10.31,1.47,4],[-9,-10.31,1.47,4]]){
    if(x<0&&z===0){deck(x,z,3.76,4.3,H,stone);deck(-10.09,-5.205,1.82,6.11,H,stone)}
    for(let j=0;j<n;j++){
      const a=j*2*PI/n+PI/n
      pier(x+r*sin(a),z+r*cos(a),2.72,.28,brick,H)
    }
    for(let j=0;j<3;j++)box(x,H+2.81+.144*j,z,r*2+.19*j,.146,r*2+.19*j,j===1?blue:brick)
    canopy(x,z,H+3.22,r+.12,r*.79,ash)
  }
  plan('G',0,[['East gate',6,-2,5,4],['West prayer niche',-11,-2,3,4],['North gallery',-11,-12.7,22,4.5],['South gallery',-11,8.2,22,4.5],['East gallery',6,-8.2,5,16.4],['Court',-11,-8.2,17,16.4]])
  plan('T',H,[['North terrace',-11,-12.7,22,4.44],['South terrace',-11,8.26,22,4.44],['East terrace',5.86,-8.26,5.14,16.52],['West pavilion',-11,-8.26,4,10.41]])
  stair(-7.59,2.1,1.58,10.36,H)
  entry(11,0,3.35,PI/2)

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
      if(floor==null||y<-.8||y>11+1)return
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
    height:11,size:560,lift:0,shape:'flat',levels:plans.length,pitched:false,unknown:false,colour:stone,tile:brick,campusArt:art})
  if(data.mask){const old=data.mask.paving;data.mask.paving=(x,z,...args)=>{
    const [u,v]=local(x,z)
    return abs(u)<55&&abs(v)<55&&decks.some(q=>q.y===0&&contains(q,u,v))||!!old?.(x,z,...args)
  }}
}

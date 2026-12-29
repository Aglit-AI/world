// © OpenStreetMap contributors, way 1594542670
// map-ref: w1594542670-mehrauli
// ASI 94 pp127–128 red pavilion and plan, twelve pillars, water tank, projecting approach. Water line unverified.
// Whole-site artwork. Measurements other than the registered footprint are
// photographic or plan estimates. Courses and interior finishes interpreted.
import {handmade} from '../handmade.js'
const {cos,sin,PI,abs}=Math
const stone='#a17960',brick='#964a35',ochre='#c78354',ivory='#dfc397',iron='#4c3730',ash='#746455'
export function apply(data,frame,key,i,j){
  if(i!==11704||j!==6837)return
  const [X,Z]=frame.position(28.5132211,77.1769544)
  const id='w1594542670',name='Shamsi Talab Pavilion',rot=0.24,c=cos(rot),s=sin(rot)
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const path=[[-2.28, -7.56], [12.84, -7.56], [12.84, 7.56], [-2.28, 7.56], [-2.28, 1.13], [-8.62, 1.13], [-8.62, -1.13], [-2.28, -1.13]]
  const previous=[...data.cells.values()].flatMap(cell=>cell.houses)
  if(previous.some(h=>h.campusArt?.id===id||!h.lift&&Math.hypot(h.x-X,h.z-Z)<5))return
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
    const p={building:id,id:label,floorLabel:label,y,revision:1,source:'https://ignca.gov.in/Asi_data/87960.pdf#page=147',estimated:true,trainingEligible:false,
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
  // The projecting western stone causeway meets a twelve-column baradari.
  const x=5.28,z=.01
  deck(x,z,15.12,15.12,0,stone)
  box(x,-1.62,z,15.08,2.8,15.08,brick)
  for(let j=0;j<12;j++)for(let k=0;k<12;k++)
    box(x+(j-5.5)*1.26,.009,z+(k-5.5)*1.26,1.25,.018,1.25,pick(j*5+k*7))
  for(let i=0;i<4;i++){
    const a=i*PI/2,p=(u,v)=>place(x,z,a,u,v)
    for(const u of [-3,-1,1]){
      pier(...p(u,3.0),3.73,.35)
      const [b,d]=p(u+1,3.0)
      box(b,3.61,d,2,.3,.42,ochre,a)
      for(const s of [-1,1])for(let j=0;j<3;j++)box(...[p(u+1+s*.78,3.0)[0],3.11+.11*j,p(u+1+s*.78,3.0)[1]],.29+.27*j,.115,.49,brick,a)
    }
    for(let j=0;j<3;j++){
      const [u,v]=p(0,3.01)
      box(u,3.82+j*.13,v,6.56,.122,.85+.22*j,j===1?ivory:brick,a)
    }
    for(let j=-8;j<=8;j++){
      const [u,v]=p(.83*j,7.54)
      box(u,-.31,v,.812,.41,.2,pick(i+j),a)
    }
  }
  canopy(x,z,4.13,3.47,3.06,'#9f503b')
  deck(-5.45,0,6.34,2.26,0,brick)
  for(let i=0;i<10;i++)box(-8.27+i*.62,.02,0,.607,.04,2.25,pick(i))
  for(let side of [-1,1])wall(-5.45,side*1.09,6.34,.18,.44,brick)
  for(let j=0;j<4;j++)box(x,.07+.135*j,z,1.26-j*.14,.134,1.34-j*.14,j%2?ochre:brick)
  walls.push({x,z,w:1.26,d:1.34,h:.54,a:0,y:0})
  plan('G',0,[['Pavilion',2.28,-3,6,6],['Causeway',-8.62,-1.14,6.34,2.28],['Lake terrace',-2.28,-7.56,15.12,15.12]])
  entry(-8.62,0,1.96,-PI/2)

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
      if(floor==null||y<-.8||y>8+1)return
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
  const k=key(X,Z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],trees:[],roads:[],rails:[],sites:[]})
  data.cells.get(k).houses.push({...handmade,name,x:X,z:Z,anchor:door,rim:[path.map(p=>world(...p))],
    height:8,size:244,lift:0,shape:'flat',levels:plans.length,pitched:false,unknown:false,colour:stone,tile:brick,campusArt:art})
  if(data.mask){const old=data.mask.paving;data.mask.paving=(x,z,...args)=>{
    const [u,v]=local(x,z)
    return abs(u)<55&&abs(v)<55&&decks.some(q=>q.y===0&&contains(q,u,v))||!!old?.(x,z,...args)
  }}
}

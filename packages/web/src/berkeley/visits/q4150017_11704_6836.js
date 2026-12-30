// © OpenStreetMap contributors, way 97228608
// map-ref: q4150017-mehrauli
// ASI 101 pp145. Octagonal plan, grave, four axial openings and three arches per side. Dome curvature inferred.
// Whole-site artwork. Measurements other than the registered footprint are
// photographic or plan estimates. Courses and interior finishes interpreted.
import {handmade} from '../handmade.js'
const {cos,sin,PI,abs}=Math
const stone='#a17960',brick='#964a35',ochre='#c78354',ivory='#dfc397',iron='#4c3730',ash='#746455'
export function apply(data,frame,key,i,j){
  if(i!==11704||j!==6836)return
  const [X,Z]=frame.position(28.5230665,77.1819549)
  const id='q4150017',name='Adham Khan’s Tomb',rot=0,c=cos(rot),s=sin(rot)
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const path=[[6.72, -16.23], [16.23, -6.72], [16.23, 6.72], [6.72, 16.23], [-6.72, 16.23], [-16.23, 6.72], [-16.23, -6.72], [-6.72, -16.23]]
  const previous=[...data.cells.values()].flatMap(cell=>cell.houses)
  if(previous.some(h=>h.campusArt?.id===id||!h.lift&&Math.hypot(h.x-X,h.z-Z)<15))return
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
    const p={building:id,id:label,floorLabel:label,y,revision:1,source:'https://ignca.gov.in/Asi_data/87960.pdf#page=164',estimated:true,trainingEligible:false,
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
  // ASI inventory 101. Eight three-bay verandahs. The diagram shows
  // an axial grave and four through axes with a thick octagonal drum.
  const rooms=[['Tomb chamber',-6.65,-6.65,13.3,13.3]]
  for(let k=0;k<8;k++){
    const a=k*PI/4,p=(x,z)=>place(0,0,a,x,z)
    const along=(x,z,w,d,h,y,t)=>{const [u,v]=p(x,z);box(u,y,v,w,h,d,t,a)}
    const shaft=(x,z,r)=>{
      const [u,v]=p(x,z)
      wall(u,v,r,r,8.6,ash,a)
      for(const [y,f] of [[.22,1.28],[.55,1.14],[4.69,1.21],[4.91,1.34]])
        along(x,z,f*r,f*r,.19,y,ivory)
    }
    const [u,v]=p(0,12)
    rooms.push(['Verandah',u-5,v-5,10,10])
    for(let j=-1;j<=1;j++)arch(...p(j*4.15,15.22),3.33,.84,8.1,a,stone)
    for(const x of [-2.075,2.075,6.3])shaft(x,15.22,x===6.3?1.03:.82)
    const [b,t]=p(0,8.61)
    if(k%2===0){
      for(const l of [-1,1])wall(...p(2.46*l,8.61),2.56,3.77,10.7,stone,a)
      arch(b,t,2.38,3.77,7.8,a,ash)
      along(0,8.61,2.4,3.77,2.9,9.25,stone)
    }else wall(b,t,7.14,3.77,10.7,stone,a)
    for(const [y,h,d,m] of [[8.24,.37,1.13,brick],[8.52,.21,1.45,ivory],[9.11,.91,.74,stone],[9.65,.16,.89,ivory]])
      along(0,15.22,12.63,d,h,y,m)
    for(let j=-7;j<=7;j++){
      along(j*.82,15.69,.64,.13,.59,9.09,ash)
      along(j*.82,15.69,.41,.2,.33,9.11,stone)
      along(j*.82,15.97,.22,.35,.44,8.12,ochre)
    }
    for(let j=0;j<6;j++){
      const z=10.42+j*.91
      along(0,z,z*.82,.91,.28,8.38,ash)
    }
    for(let j=0;j<13;j++)along(0,.6+1.28*j,(.6+1.28*j)*.819,1.268,.16,-.08,pick(j+k))
    const [tx,tz]=p(6.295,15.22)
    box(tx,9.93,tz,.69,3.06,.69,stone,a)
    canopy(tx,tz,11.44,.5,.47,brick)
    along(0,8.42,7.02,3.47,.33,10.72,ivory)
  }
  for(let j=-16;j<=16;j++){
    const w=Math.min(16.65,23.5-abs(j))
    decks.push({x:0,z:j,w:2*w,d:1.01,y:0,a:0})
  }
  for(let j=0;j<5;j++)wall(0,0,1.75-j*.18,3.38-j*.27,.166,j%2?stone:ivory,0,.003+j*.168)
  canopy(0,0,10.86,9.24,8.63,'#af9176')
  plan('G',0,rooms)
  for(let k=0;k<4;k++)entry(15.35*sin(k*PI/2),15.35*cos(k*PI/2),3.28,k*PI/2)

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
      if(floor==null||y<-.8||y>20.3+1)return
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
    height:20.3,size:820,lift:0,shape:'flat',levels:plans.length,pitched:false,unknown:false,colour:stone,tile:brick,campusArt:art})
  if(data.mask){const old=data.mask.paving;data.mask.paving=(x,z,...args)=>{
    const [u,v]=local(x,z)
    return abs(u)<55&&abs(v)<55&&decks.some(q=>q.y===0&&contains(q,u,v))||!!old?.(x,z,...args)
  }}
}

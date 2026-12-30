// Tomb of Iltutmish. © OpenStreetMap contributors, way 1267633674.
// https://www.openstreetmap.org/way/1267633674
// https://www.archnet.org/sites/1569
// https://commons.wikimedia.org/wiki/File:Tomb_of_Altamash.jpg
// https://commons.wikimedia.org/wiki/File:Tomb_of_Iltutmish_at_the_Qutb_Minar_complex_-_Mehrauli_-_Delhi_DSC003.jpg
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'

const id='w1267633674',name='Tomb of Iltutmish',a=.134
const {cos,sin,abs,max,min,PI}=Math,c=cos(a),s=sin(a)
const R=6.75,I=4.55,D=3.24,axes=[[1,0],[0,1],[0,-1],[-1,0]]
const red='#9c4c34',amber='#bd734e',dark='#663626',cream='#eddbc1',gold='#d29064'
const stone=['#bd885d','#ad7751','#c59569','#975839','#d0a97d','#9b644d']
const inside=(r,x,z)=>abs(x-r.x)<=r.w/2&&abs(z-r.z)<=r.d/2
const room=(id,name,x,z,w,d)=>({id,name,kind:'room',x,z,w,d})
const stair=(x,z)=>abs(x-2.6)<=.75&&z>=-12.15&&z<=-6.75
function plan(key,y,rooms){
  return {building:id,id:key,revision:1,floorLabel:key,rooms,y,doors:[],windows:[],furniture:[],footprints:[],features:[],
    source:'https://www.archnet.org/sites/1569',trainingEligible:false,estimated:true}
}
export function apply(data,frame,key,i,j){
  if(i!==11704||j!==6836)return
  const [X,Z]=frame.position(28.5251747,77.1845557)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id===id||Math.hypot(h.x-X,h.z-Z)<7)return
  }
  const upper=plan('G',0,[room('tomb',name,-I,-I,I*2,I*2)])
  const lower=plan('B1',-D,[room('burial','Burial chamber',-3.4,-3.4,6.8,6.8),
    room('passage','Passage',1.85,-6.75,1.5,3.35),room('steps','North stairs',1.85,-12.15,1.5,5.4)])
  const plans=[upper,lower],entries=[],hits=[],baseHits=[],parts=[]
  const add=(x,y,z,w,h,d,t,yaw=0)=>parts.push([x,y,z,w,h,d,t,yaw])
  function wall(x,z,w,d,h,b=false){
    const set=b?baseHits:hits
    set.push({x,z,w,d,h})
    ;(b?lower:upper).footprints.push({kind:h<1.8?'furniture':'partition',
      points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  for(const [k,[u,v]] of axes.entries()){
    if(k===3){wall(-5.65,0,2.2,13.5,8.4);continue}
    for(const t of [-1,1])wall(u*5.65+v*t*3.975,v*5.65-u*t*3.975,u?2.2:5.55,v?2.2:5.55,8.4)
    const x=u*R,z=v*R,[p,q]=world(x,z),normal=a+Math.atan2(u,v)
    entries.push({x:p,z:q,normal,length:2.4,width:2.4,primary:k===0})
    upper.rooms.push(room('gate'+k,name,u*5.65-1.1,v*5.65-1.1,2.2,2.2))
    upper.doors.push([x,z,2.4,normal-a])
    upper.features.push({id:id+'-'+k,name,kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]})
  }
  for(const [f,to,z] of [[upper,'B1',-12.15],[lower,'G',-6.75]])f.features.push({
    id:id+'-stairs-'+f.id,name:'North stairs',kind:'stairs',x:2.6,z,to:[to]})
  upper.rooms.push(room('stairs','North stairs',1.85,-12.15,1.5,5.4))
  wall(0,0,1.94,3.17,1.34)
  wall(0,0,1.21,2.3,.51,true)
  for(const t of [-1,1]){
    wall(t*3.56,0,.32,7.1,3,true)
    wall(2.6+t*.855,-7.775,.21,8.75,3.5,true)
    add(2.6+t*.855,-1.44,-7.775,.21,3.6,8.75,amber)
    wall(2.6+t*.855,-9.45,.21,5.4,.36)
  }
  wall(-.775,-3.56,5.25,.32,3,true)
  wall(0,3.56,7.1,.32,3,true)
  add(0,-D-.15,0,7.16,.3,7.16,dark)
  add(2.6,-D-.15,-5.075,1.5,.3,3.35,dark)
  add(0,-.15,0,13.51,.3,13.51,dark)
  // Foundation carried below local terrain. The north apron is discontinuous
  // at the 1.50 m stair and its underground return into the burial chamber.
  for(const side of [-1,1])add(6.55*side,-2.46,0,.4,4.52,13.5,'#9b644d')
  add(0,-2.46,6.55,12.7,4.52,.40,'#9b644d')
  add(-2.25,-2.46,-6.55,8.2,4.52,.4,'#9b644d')
  add(4.85,-2.46,-6.55,3,4.52,.4,'#9b644d')
  for(const b of [-1,1])add(2.6+b*.855,-2.48,-9.45,.202,4.46,5.4,'#9b644d')
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
    add(i*1.038,-.035,j*1.038,1.033,.072,1.033,stone[(i*i+3*j*j+3*i+30)%6])
    if(abs(i)<4&&abs(j)<4)add(i*.97,-D+.008,j*.97,.966,.028,.966,stone[(i*i+j*j)%6])
  }
  for(let k=0;k<10;k++){
    const y=-D+.16+k*.306
    for(const b of [-1,1])add(b*3.55,y,0,.31,.302,7.1,stone[(k+2)%6])
    add(0,y,3.55,7.1,.302,.31,stone[k%6])
    add(-.775,y,-3.55,5.25,.302,.31,stone[(k+3)%6])
  }
  add(0,-D+.2,0,1.21,.37,2.3,amber)
  add(0,-D+.43,0,1.06,.11,2.17,cream)
  for(let k=0;k<9;k++){
    const trim=[.98,.91,.86,.82,.76,.78,.69,.62,.45][k]
    add(0,.074+.143*k,0,1.94*trim,.142,1.29+1.89*trim,k===1||k===4?'#c4a075':cream)
  }
  for(let k=-7;k<=7;k++)for(const b of [-1,1])add(.797*b,.5,k*.167,.042,.146,.096,gold)
  const obstacles=[hits,baseHits].map((list,k)=>list.map(r=>[r.x,k?-D:0,r.z,r.w,r.h,r.d]))
  let ground,floor,origin,steps=[]
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const art={id,door:entries[0],entryId:id+'-0',approach:12,plans,wall(){},splitContact:()=>true,
    roof(h,cap){h.faces.length=0;return {clipped:true,height:()=>cap}},
    blockedAt(p,q){
      const [x,z]=local(p,q)
      return (feet()< -1.55?baseHits:hits).some(r=>inside(r,x,z))
    },
    walkAt(p,q){
      if(floor==null)return
      const [x,z]=local(p,q),step=steps.find(r=>inside(r,x,z))
      if(step)return floor+step.y
      if(feet()< -1.55&&((abs(x)<3.45&&abs(z)<3.45)||(abs(x-2.6)<=.75&&z>=-6.8&&z<=-3.36)))return floor-D
      if(abs(x)<=R&&abs(z)<=R)return floor
    },
    mapAt(p,q,y){
      if(floor==null)return
      const [x,z]=local(p,q),k=feet()< -1.55?1:0,f=plans[k]
      const r=f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,plans,obstacles:obstacles[k],id:f.id,room:r.name,x,z,planAngle:-a,outline:true}
    },
    interior(h,kit){
      ground=kit.ground;origin=kit.offset
      const {store,offset,solid}=kit
      floor=max(...entries.map(e=>ground(e.x,e.z)),ground(X,Z))+.27
      steps=[]
      function flight(x,z,u,v,w,d,from,to,n){
        for(let i=0;i<n;i++)steps.push({x:x+u*(i+.5)/n,z:z+v*(i+.5)/n,w,d,y:from+(to-from)*(i+1)/n})
      }
      const start=ground(...world(2.6,-12.15))-floor,N=max(18,Math.ceil((D+start)/.18))
      flight(2.6,-12.15,0,5.4,1.5,5.4/N+.002,start,-D,N)
      for(const [u,v] of axes.slice(0,3)){
        const low=ground(...world(8.1*u,8.1*v))-floor
        const n=max(4,Math.ceil(abs(low)/.17))
        flight(8.1*u,8.1*v,-1.35*u,-1.35*v,u?1.35/n+.002:2.66,v?1.35/n+.002:2.66,low,0,n)
      }
      for(const e of entries)h.doors.push({...e,y:floor})
      if(!store||!offset)return
      function contact(r,b,t,kind,stair=false){
        const [x,z]=world(r.x,r.z)
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,a,offset.y+floor+b,offset.y+floor+t,kind,{noGrip:true,stair}))
      }
      for(const r of hits)contact(r,0,r.h,'smooth')
      for(const r of baseHits)contact(r,-D,r.h-D,'smooth')
      contact({x:0,z:0,w:13.5,d:13.5},-.3,0,'roof')
      contact({x:0,z:0,w:7.16,d:7.16},-D-.3,-D,'roof')
      contact({x:2.6,z:-5.075,w:1.5,d:3.35},-D-.3,-D,'roof')
      for(const r of steps)contact(r,r.y-.7,r.y,'roof',true)
    },
    drawElevation(h,{i,parent,box,quad}){
      if(i!==0)return true
      const Y=floor??h.base+.27
      const release=ground&&bindVisitSlab(ground,parent,[X,Z,c,s],[[-6.73,6.73,-6.73,6.73],[1.84,3.36,6.7,12.15]])
      parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
      function draw(x,y,z,w,h,d,t,angle=0){
        const [p,q]=world(x,z);box(p,Y+y,q,w,h,d,a+angle,t)
      }
      for(const part of parts)draw(...part)
      for(const r of steps)draw(r.x,r.y-.35,r.z,r.w,.7,r.d,amber)
      for(const [k,[u,v]] of axes.entries()){
        function slab(x,y,z,w,h,d,t){draw(v*x+u*z,y,-u*x+v*z,w,h,d,t,Math.atan2(u,v))}
        function pt(x,y,z){const [p,q]=world(v*x+u*z,-u*x+v*z);return [p,Y+y,q]}
        face(k,slab,pt,quad)
      }
      return true
    }}
  const k=key(X,Z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  data.cells.get(k).houses.push({...handmade,name,x:X,z:Z,size:182.25,rim:[[world(-R,-R),world(R,-R),world(R,R),world(-R,R)]],
    height:8.41,lift:0,shape:'flat',levels:1,pitched:false,unknown:false,anchor:art.door,campusArt:art,colour:red,tile:amber})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z,...args)=>{
      const [u,v]=local(x,z)
      return stair(u,v)||max(abs(u),abs(v))<7.3||!!old?.(x,z,...args)
    }
  }
}
function face(k,slab,P,quad){
  const west=k===3,high=8.41
  const half=west?1.05:1.2
  function arch(center,y,r,h,z,t,front=1,detail=true){
    for(let n=-16;n<16;n++){
      const point=(i,d,q=0)=>{
        const a=i*PI/32
        return P(center+sin(a)*(r+d),y+cos(a)*(h+d)*(1-.31*abs(sin(a))),z+front*q)
      }
      const bands=detail?[[0,.11,t],[.11,.22,dark],[.22,.34,n%3?amber:gold],[.34,.41,t]]:[[0,.13,t]]
      for(const [l,b,col] of bands){
        const d=.041+l*.16
        const v=[point(n,l,d),point(n+1,l,d),point(n+1,b,d),point(n,b,d)]
        if(front<0)v.reverse()
        quad(...v,col)
      }
    }
  }
  // Worn quartzite courses stop at the tall arch framing the entrance.
  // Each face has its own bond and variable-width end stones.
  const ash=['#d0aa82','#c6a07a','#cfaa86','#cfa882','#cba47c','#d6b28d','#c69e76']
  let seed=18437+k*9127
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const portal=1.76
  function course(l,r,y,h){
    let start=l
    while(start<r-.001){
      let end=min(r,start+.45+rand()*.84)
      if(r-end<.31)end=r
      slab((start+end)/2,y,R+.026+rand()*.007,end-start-.007,h-.006,.067,ash[Math.floor(rand()*ash.length)])
      start=end
    }
  }
  for(let i=0;i<24;i++){
    const h=high/24,y=h*(i+.5)
    if(west||i===23)course(-R,R,y,h)
    else{
      course(-R,-portal,y,h)
      course(portal,R,y,h)
    }
  }
  if(!west){
    arch(0,6.35,portal,1.38,R+.109,'#8d4f37')
    slab(0,6.27,R+.066,2*portal,.121,.074,'#87442f')
    for(let i=-10;i<=10;i++)slab(.157*i,6.47,R+.075,.049,.113,.07,'#c58a5b')
    slab(0,6.91,R+.079,.28,.39,.098,'#78402e')
    slab(0,6.91,R+.136,.162,.271,.033,'#ad6340')
  }
  for(const b of [-1,1]){
    slab(b*(R+half)/2,high/2,5.65,R-half,high,2.2,'#ac7653')
    for(let j=0;j<4;j++)slab(b*(half+.08+j*.135),1.91,I-.095,.105,3.82,.18,j%2?amber:dark)
    for(let j=0;j<14;j++){
      const y=.28+j*.521
      slab(b*2.05,y,I-.025,.39,.499,.15,j%3?amber:gold)
      slab(b*2.05,y,I-.125,.16,.27,.064,shadeColor(j))
      for(let t=0;t<3;t++)slab(b*(2.52+t*.74),y,I-.016,.73,.508,.119,stone[(j+t)%6])
    }
    for(let t of [1.88,2.27,3.86,4.18])slab(b*t,3.75,I-.125,.087,7.47,.21,amber)
    if(!west){
      slab(b*3.13,2.28,I-.12,1.14,3.72,.12,dark)
      slab(b*3.13,2.24,I-.198,.92,3.4,.047,red)
      arch(b*3.13,3.72,.5,.97,I-.194,amber,-1,false)
      for(let j=0;j<10;j++)slab(b*3.13,.86+j*.29,I-.251,.52,.131,.065,j%3?amber:gold)
    }
    for(const y of [.24,.52,4.97,5.31,6.58,7.14,8.05]){
      slab(b*3.18,y,I-.12,2.77,.135,.227,shadeColor(Math.floor(y*4)))
      slab(b*3.18,y+.09,I-.09,2.77,.045,.273,gold)
    }
    if(!west){
      for(const [dx,w,z,t] of [[.064,.128,.118,amber],[.202,.104,.09,dark],[.32,.123,.149,'#ad6448'],[.437,.09,.11,'#935132']])
        slab(b*(half+dx),1.9,R+z,w,3.8,.124,t)
      for(const [dx,w,t] of [[.035,.075,'#79432e'],[.128,.102,'#a46443'],[.246,.131,'#a7724d'],[.36,.09,'#8c5036']])
        slab(b*(portal+dx),3.175,R+.13,w,6.35,.154,t)
      for(let i=0;i<19;i++)slab(b*(portal+.247),.14+.331*i,R+.209,.104,.081,.04,'#cb8c5e')
      for(const h of [.24,3.68,6.24])slab(b*(portal+.2),h,R+.146,.49,.133,.182,'#874e38')
    }
    for(const y of [2.91,5.91,8.31]){
      const left=west?0:portal+.41
      slab(b*(R+left)/2,y,R+.084,R-left,.082,.14,'#955c40')
      slab(b*(R+left)/2,y+.07,R+.099,R-left,.058,.173,'#d19d6d')
    }
    for(let j=0;j<7;j++){
      const w=.48+j*.21
      slab(b*(I-w/2),5.91+j*.33,I-w/2,w,.317,w,j%2?red:amber)
    }
  }
  // Through arch, full-depth stepped soffit and sunken outer reveal.
  const rise=2.12
  for(let j=0;j<40;j++){
    const x=(j-19.5)*half/20,v=x/half,y=3.8+rise*Math.sqrt(1-v*v)*(1-.31*abs(v))
    slab(x,(high+y)/2,5.65,half/20+.002,high-y,2.2,'#a86848')
  }
  arch(0,3.8,half,rise,I-.186,west?cream:gold,-1)
  if(!west)arch(0,3.8,half,rise,R+.13,red)
  for(let j=0;j<7;j++)slab(0,6.24+j*.307,I-.058,3.34,.228,.146,j%3?red:amber)
  if(west){
    slab(0,3.06,5.93,2.1,6.12,1.26,dark)
    for(const x of [-3,0,3]){
      const d=x?I-.2:I+.45,r=x?.55:.93,h=x?2.39:3.1
      slab(x,h*.5,d,r*2,h,.12,dark)
      for(let i=0;i<22;i++){
        const q=(i-10.5)/11
        const H=h+1.32*Math.sqrt(1-q*q)*(1-.31*abs(q))
        slab(x+q*r,H/2,d-.069,r/11,H,.055,shadeColor(i))
      }
      for(const side of [-1,1])for(let i=0;i<9;i++)slab(x+side*(r+.11),h/9*(i+.5),d-.203,.18,h/9-.012,.238,i%4?cream:gold)
      arch(x,h,r,1.32,d-.203,cream,-1)
      for(let i=0;i<3;i++)slab(x,.07+.13*i,d-.17,2*r+.4-i*.11,.123,.36,cream)
    }
  }
}
function shadeColor(i){return i%2?'#7e3c29':'#8f432a'}

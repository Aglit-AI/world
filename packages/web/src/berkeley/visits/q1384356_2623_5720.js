// map-ref: Q1384356, MoPOP west, Seattle Center. Only the L2 arrival.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q1384356',name='Museum of Pop Culture'
const source='https://cdn.prod.website-files.com/660b0c9bcd7ca28941eef70b/6b11ca72ce42e890fbde4eed_MOPOP-GalleryMap_12.01.2026.pdf'
// West silver skin OSM 1534908989. Keep the second polygon, Sky Church,
// monorail and lower 5th Avenue arrival independent of this fit.
// https://www.mopop.org/plan-your-visit
// https://gobackpacking.com/wp-content/uploads/2025/07/Museum-of-Pop-Culture.jpg
// https://cdn.prod.website-files.com/660b0c9bcd7ca28941eef70b/66e29728387f378691f3edc4_Sensory%20friendly%20program%20hero.webp
// Door travel, fittings, stair run, lobby depth and panel courses estimated.
export function apply(data,frame,key,i,j){
  if(i!==2623||j!==5720)return
  const grid=(a,b)=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span]
  const anchors=[[3170,3891],[3169,3905],[3180,3872],[3173,3913],[3190,3926],[3212,3850]].map(p=>grid(...p))
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(!r||Math.hypot(b.x-anchors[0][0],b.z-anchors[0][1])>55)continue
    const [a,k,n,t,d,e]=anchors.map(([x,z])=>r.findIndex(([u,v])=>Math.hypot(x-u,z-v)<.32))
    if(Math.min(a,k,n,t,d,e)<0)continue
    if(b.campusArt||b.authored||b.protected||b.model||b.profile||b.part||b.lift||b.tiered||b.measured||b.residence)return
    const next=h=>(h+1)%r.length
    if(next(k)!==a||next(a)!==n)return
    const [ax,az]=r[a],[bx,bz]=r[k],half=Math.hypot(bx-ax,bz-az)/2
    if(half<2.68||half>3.05)return
    const c=(bx-ax)/(2*half),s=(az-bz)/(2*half),ex=(ax+bx)/2,ez=(az+bz)/2
    const world=(x,z)=>[ex+c*x+s*z,ez+c*z-s*x]
    const local=(x,z)=>[c*(x-ex)-s*(z-ez),s*(x-ex)+c*(z-ez)]
    const art=lobby(world,local,r.map(p=>local(...p)),Math.atan2(s,c),half,k,a,n)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:20,
      colour:'#aeb4bc',tile:'#959da6',shape:'flat',pitched:false,unknown:false})
    const old=data.mask?.paving
    if(data.mask)data.mask.paving=(x,z)=>old?.call(data.mask,x,z)||art.paved(...local(x,z))
    return
  }
}

function lobby(world,local,rim,angle,H,front,wing,n){
  const [L,F]=rim[n],D=11.6,high=8.25,run=.36,rise=.155,count=8,landing=4,foot=landing+count*run
  const edge=x=>x< -H?F*(x+H)/(L+H):0
  const inside=(x,z)=>x>=L&&x<=H&&z>=-D&&z<=edge(x)
  const stair=(x,z)=>x>=-4&&x<=5.2&&z>=0&&z<=foot
  const apron=(x,z)=>x>=-16&&x< -4&&z>=.55&&z<=3.75
  const paved=(x,z)=>inside(x,z)||stair(x,z)||apron(x,z)
  const centers=[1.49,-.75],w=.96
  const entries=centers.map((x,i)=>{
    const [u,v]=world(x,0)
    return {x:u,z:v,length:2*w,normal:angle,primary:i===0}
  })
  const ring=[[L,-D],[H,-D],[H,0],[-H,0],[L,F]]
  const room={name:'West lobby',kind:'hall',id:'west',x:L,z:-D,w:H-L,d:D,labelAt:[-2,-8],visitRings:[ring]}
  const plan={building:id,id:'2',floorLabel:'2',revision:1,y:0,estimated:true,partial:true,source,
    rooms:[room],features:centers.map((x,i)=>({id:id+(i?'-north':'-west'),name:'Seattle Center',x,z:0,
      kind:'exit',publicEntry:true,outdoors:true,to:[]})),doors:centers.map(x=>[x,0,2*w,0]),
    footprints:[],windows:[],furniture:[],glazingLines:[[L,F,-H,0]]}
  const plans=[plan],parts=[],blocks=[],steps=[],obstacles=[],leaves=[],lights=[]
  const steel='#88969e',iron='#243242',blue='#254784',oak='#a8603f',trim='#623728'
  function add(x,z,y,b,h,t,color,r=0,solid=false){
    const p={x,z,y,w:b,h,t,color,r}
    parts.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function bar(x,z,u,v,y,h,t,col,hit=false){
    return add((x+u)/2,(z+v)/2,y,Math.hypot(u-x,v-z),h,t,col,-Math.atan2(v-z,u-x),hit)
  }
  // A double-height curtain wall. The entire two lower stretches are
  // replaced, including the angled jamb return. No backing behind panes.
  function curtain(x,z,u,v,lo){
    const length=Math.hypot(u-x,v-z),bays=Math.ceil(length/1.55)
    const pt=f=>[x+(u-x)*f,z+(v-z)*f]
    bar(x,z,u,v,(lo+high)/2,high-lo,.035,'glass',lo===0)
    for(let j=0;j<=bays;j++){
      const [px,pz]=pt(j/bays)
      add(px,pz,(lo+high)/2,.105,high-lo,.105,steel)
    }
    for(const y of [2.62,3.68,6.9,high-.09])bar(x,z,u,v,y,.105,.16,steel)
  }
  curtain(-H,0,H,0,2.62)
  curtain(L,F,-H,0,0)
  for(const [a,b] of [[-H,centers[1]-w],[centers[1]+w,centers[0]-w],[centers[0]+w,H]]){
    bar(a,0,b,0,1.31,2.62,.08,'glass',true)
    for(const x of [a,b])add(x,0,1.31,.08,2.62,.18,steel)
    plan.glazingLines.push([a,0,b,0])
  }
  for(const mid of centers)for(const k of [-1,1])
    leaves.push({groups:new Set(),mid,k,pivot:mid+k*w,x:mid+k*w/2,z:0,w,t:.105,h:2.57,y:1.285,r:0,open:0})
  // Queue and admission zone. Bound the study at the rear of the public
  // counter, not a guessed door into any ticketed or staff space.
  add(L+.09,(-D+F)/2,high/2,.18,high,D+F,iron,0,true)
  add(H-.09,-D/2,high/2,.18,high,D,blue,0,true)
  add((L+H)/2,-D+.09,high/2,H-L-.36,high,.18,'#353742',0,true)
  for(let j=0;j<10;j++){
    const dz=(j+.5)*D/10
    add(H-.205,-dz,3.9,.05,7.8,D/10-.025,j%2?'#315791':'#355c97')
  }
  for(let j=0;j<8;j++){
    const x=-6.93+.045*(j-3.5)**2,z=-3.68-.84*j
    add(x,z,.53,1.03,1.06,.84,j%2?oak:'#ad6748',0,true)
    add(x,z,1.105,1.16,.09,.84,trim)
    add(x+.524,z,.125,.02,.16,.83,trim)
    for(let k=0;k<5;k++)add(x+.523,z+.16*(k-2),.61,.016,.78,.012,trim)
    if(j%2){
      add(x,z,1.26,.075,.22,.085,iron)
      add(x,z,1.51,.08,.34,.55,iron)
      add(x-.045,z,1.51,.012,.29,.49,'#3686aa')
      add(x+.37,z,1.19,.22,.08,.16,iron)
    }
  }
  // Screening arch and short belt queue. The long lane parallel to the
  // ticket desk connects around either end of the rope.
  for(const x of [.64,2.34])add(x,-1.98,1.13,.12,2.26,.45,iron,0,true)
  add(1.49,-1.98,2.32,1.82,.12,.45,iron)
  for(let i=0;i<3;i++){
    add(-3.65,-4.53-i*1.92,.48,.075,.96,.075,iron)
    add(-3.65,-4.53-i*1.92,.035,.34,.07,.34,iron)
  }
  add(-3.65,-6.45,.885,.055,.09,3.84,iron,0,true)
  // Lower plaza seating beside the stair, outside the museum.
  const seat={x:-7.3,z:5.35}
  add(seat.x,seat.z,.43,2.78,.12,.52,oak,0,true)
  for(const k of [-1,1])add(seat.x+k*1.04,seat.z,.185,.13,.37,.45,iron)
  // Exposed roof trusses, cool lamps, folded reflector above reception.
  for(let i=0;i<4;i++){
    const z=-4.02-2.12*i
    add((L+H)/2,z,7.97,H-L-.36,.32,.18,steel)
    add((L+H)/2,z,7.16,H-L-.36,.09,.11,steel)
    for(let j=0;j<8;j++)add(L+.22+(j+.5)*(H-L-.44)/8,z,7.5,.075,.76,.075,steel)
    for(const x of [-7.5,-1.8]){
      add(x,z,7.015,1.14,.14,.25,'lamp')
      lights.push([x,6.8,z])
    }
  }
  for(let i=0;i<17;i++){
    const u=(i-8)/8
    add(-7,-6.65+u*3.18,3.82+1.37*u*u,2.33,.14,.377,i%2?'#b2afad':'#9fa4ac')
  }
  // Wide Seattle Center stair and adjoining sloped north approach.
  for(let j=0;j<count;j++){
    const top=-j*rise,z=landing+(j+.5)*run
    steps.push(add(.6,z,top-.1,9.2,.2,run,'#99958f'))
    add(.6,z+run/2+.005,top-.025,9.2,.05,.01,'#e5b94e')
  }
  for(const x of [-3.9,-.68,2.69,5.1]){
    for(let j=0;j<count;j+=2)add(x,landing+(j+.5)*run,.48-j*rise,.055,.96,.055,steel)
    for(let j=0;j<count;j++)for(let k=0;k<4;k++){
      const t=j+(k+.5)/4
      add(x,landing+t*run,1.035-t*rise,.055,.055,run/4,steel)
    }
    blocks.push({x,z:(foot+landing)/2,y:(1-count*rise)/2,w:.07,h:1+count*rise,t:foot-landing,r:0})
  }
  const indoorBlocks=blocks.filter(p=>p.z<=0&&p.y-p.h/2<2)
  for(const p of indoorBlocks){
    const c=Math.cos(p.r),s=Math.sin(p.r)
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      [p.x+(c*i*p.w+s*j*p.t)/2,p.z+(c*j*p.t-s*i*p.w)/2])
    plan.footprints.push({kind:p.h>2?'partition':'furniture',points})
    const num=p.r?12:1
    for(let i=0;i<num;i++){
      const u=p.w*((i+.5)/num-.5)
      obstacles.push([p.x+c*u,p.y-p.h/2,p.z-s*u,Math.abs(c)*p.w/num+Math.abs(s)*p.t,p.h,
        Math.abs(s)*p.w/num+Math.abs(c)*p.t])
    }
  }
  const fixed=obstacles.length
  function project(){
    obstacles.length=fixed
    for(const p of leaves){
      const c=Math.cos(p.r),s=Math.sin(p.r)
      for(let i=0;i<6;i++){
        const u=((i+.5)/6-.5)*w
        obstacles.push([p.x+c*u,0,p.z-s*u,Math.abs(c)*w/6+Math.abs(s)*p.t,p.h,
          Math.abs(s)*w/6+Math.abs(c)*p.t])
      }
    }
  }
  project()
  let terrain,origin,mount,floor,last=0
  function update(){
    const pos=G.player?.pos
    if(!origin||!pos)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z),y=pos.y-origin.y-floor
    if(y>-.45&&y<high&&z<0&&inside(x,z))G.env.indoors=true
    const now=performance.now()
    if(now-last<5)return
    const step=Math.min(.08,(now-last)/1000)*4
    last=now
    let changed=false
    for(const p of leaves){
      const near=Math.abs(x-p.mid)<2.2&&z> -3.15&&z<3.6&&Math.abs(y)<2.75
      const target=near?1:0
      if(target===p.open)continue
      const prev=p.open
      p.open+=Math.max(-step,Math.min(step,target-p.open))
      const r=p.k*Math.PI/2*p.open*p.open*(3-2*p.open)
      // Sweep around each outer jamb. Hold when a body intersects any
      // intermediate leaf position, including an off-centre remount.
      if(Math.abs(y)<2.75&&[0,.25,.5,.75,1].some(f=>{
        const a=p.r+(r-p.r)*f,dx=x-p.pivot
        const along=-p.k*(dx*Math.cos(a)-z*Math.sin(a))
        return Math.hypot(along-Math.max(0,Math.min(w,along)),dx*Math.sin(a)+z*Math.cos(a))<.49
      })){p.open=prev;continue}
      changed=true
      p.r=r
      p.x=p.pivot-p.k*w/2*Math.cos(r)
      p.z=p.k*w/2*Math.sin(r)
      for(const group of p.groups)group.rotation.y=r
      if(p.hit){
        const [u,v]=world(p.x,p.z)
        p.hit.x=origin.x+u
        p.hit.z=origin.z+v
        p.hit.c=Math.cos(angle+r)
        p.hit.s=Math.sin(angle+r)
      }
    }
    if(changed)project()
  }
  function level(x,z){
    if(apron(x,z)){
      const u=Math.max(0,Math.min(1,(-4-x)/12))
      return floor+(terrain(...world(x,z))+.035-floor)*u
    }
    if(z<=landing)return floor
    if(z>=foot)return terrain(...world(x,z))+.035
    return floor-rise*Math.floor((z-landing)/run)
  }
  function inShell(x,z){
    let hit=false
    for(let i=0,j=rim.length-1;i<rim.length;j=i++){
      const [a,b]=rim[i],[u,v]=rim[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
    }
    return hit
  }
  return {id,door:entries[0],entryId:id+'-west',approach:10,pitch:-.12,paved,
    wall(){},roof(){return false},splitContact:i=>i===front,
    components:[{id:'curtain',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'beam-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'2',color:'#a5beff',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>45||z>foot+1||z< -45)return false
      update()
      if(Math.abs(x-seat.x)<1.39&&Math.abs(z-seat.z)<.26)return true
      if(!paved(x,z)&&!(z>0&&z<1.2&&Math.abs(x)<H))return inShell(x,z)
      if(apron(x,z)&&z>3.665)return true
      const touches=p=>{
        const dx=x-p.x,dz=z-p.z,c=Math.cos(p.r),s=Math.sin(p.r)
        return Math.abs(dx*c-dz*s)<p.w/2&&Math.abs(dx*s+dz*c)<p.t/2
      }
      return blocks.some(touches)||leaves.some(touches)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(!paved(x,z))return
      update()
      return level(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+terrain(...world(0,0))-floor
      if(!inside(x,z)||z>=0||feet<-.55||feet>high)return
      return {name,plans,id:'2',room:room.name,x,z,planAngle:-angle,obstacles,outline:true,
        reviewObstacles:()=>leaves.every(p=>p.hit&&p.groups.size)?
          obstacles.slice(0,fixed).concat(leaves.map(p=>[p.pivot,0,w/2,p.t,p.h,w])):obstacles}
    },
    interior(b,{ground,store,offset,solid,parent}){
      terrain=ground
      mount=parent
      origin=offset
      floor=ground(...world(.6,foot))+count*rise+.035
      for(let i=0;i<=8;i++)for(let j=0;j<=7;j++){
        const x=L+(H-L)*i/8,z=edge(x)-(D+edge(x))*j/7
        floor=Math.max(floor,ground(...world(x,z))+.08)
      }
      for(const p of leaves)p.hit=null
      if(!store)return
      for(let j=0;j<24;j++){
        const x=-15.75+j*.5,z=3.71,[u,v]=world(x,z),y=offset.y+level(x,z)
        store.add(solid(u+offset.x,v+offset.z,.25,.045,angle,y-.1,y+1.03,'smooth',{noGrip:true}))
      }
      for(const p of [...blocks,...steps,...leaves]){
        const [u,v]=world(p.x,p.z),y=offset.y+(p.z===seat.z?terrain(...world(seat.x,seat.z)):floor)+p.y
        const stair=steps.includes(p),moving=leaves.includes(p)
        const hit=store.add(solid(offset.x+u,offset.z+v,p.w/2,p.t/2,angle+p.r,y-p.h/2,y+p.h/2,
          'smooth',stair?{noGrip:true,stair:true}:moving?{noGrip:true,sweepRadius:1.6}:{noGrip:true}))
        if(moving)p.hit=hit
      }
    },
    drawElevation(b,{i,x,z,u,v,l,base,top,box,quad,T,parent}){
      const yaw=-Math.atan2(v-z,u-x),mx=(x+u)/2,mz=(z+v)/2
      const glass=i===front||i===wing,datum=floor??base+count*rise
      const bottom=glass?datum+high:base
      if(glass&&datum>base)box(mx,(base+datum)/2,mz,l,datum-base,.14,yaw,'#686e75')
      const rows=Math.max(1,Math.ceil((top-bottom)/1.45)),cols=Math.ceil(l/1.68)
      // Staggered brushed-metal courses, flush joints rather than decals.
      for(let a=0;a<rows;a++){
        const h=(top-bottom)/rows
        for(let j=0;j<cols+(a%2);j++){
          const left=Math.max(0,(j-(a%2)*.5)/cols),right=Math.min(1,(j+1-(a%2)*.5)/cols)
          const f=(left+right)/2
          box(x+(u-x)*f,bottom+(a+.5)*h,z+(v-z)*f,l*(right-left),h,.21,yaw,
            ['#abb1ba','#b7bec4','#aeb6bf','#b3b8bf'][(j+3*a+i)%4])
        }
      }
      if(glass){
        // Folded lip outside the atrium glass. Keep the view through
        // the trusses clear from both the approach and ticket queue.
        const outside=(f,d,h)=>[x+(u-x)*f+(v-z)*d/l,datum+h,z+(v-z)*f-(u-x)*d/l]
        const crease=f=>outside(f,.92+.27*Math.sin(f*Math.PI),high-.56*Math.sin(f*Math.PI*2))
        for(let j=0;j<16;j++){
          const a=j/16,b=(j+1)/16
          quad(outside(a,0,high),crease(a),crease(b),outside(b,0,high),j%2?'#aab2bc':'#b8bdc6')
          quad(crease(a),outside(a,0,high+.94),outside(b,0,high+.94),crease(b),'#bac0c9')
        }
      }
      if(i!==front)return true
      for(const d of entries)b.doors.push({...d,y:datum})
      const mounted=mount===parent
      const point=(x,y,z)=>{const [a,b]=world(x,z);return [a,y,b]}
      for(let j=0;j<16;j++){
        const a=L+(H-L)*j/16,b=L+(H-L)*(j+1)/16
        for(const [x,u] of a< -H&&b> -H?[[a,-H],[-H,b]]:[[a,b]]){
          for(let k=0;k<12;k++){
            const p=(t,r)=>point(t,datum,-D+(D+edge(t))*r/12)
            quad(p(x,k),p(x,k+1),p(u,k+1),p(u,k),['#737477','#78797a','#777777'][(j+2*k)%3])
          }
          quad(point(x,datum+high,-D),point(u,datum+high,-D),point(u,datum+high,edge(u)),point(x,datum+high,edge(x)),'#52637d')
        }
      }
      box(...point(.6,datum-.12,landing/2),9.2,.24,landing,angle,'#aaa59d')
      if(terrain){
        const wall=(x,z,a,b,y,h)=>{
          const low=Math.min(terrain(...world(x,z)),terrain(...world(a,b)),y,h)-.08
          quad(point(x,y,z),point(a,h,b),point(a,low,b),point(x,low,z),'#868482')
        }
        for(const x of [-4,5.2]){
          for(let j=0;j<count;j++)wall(x,landing+j*run,x,landing+(j+1)*run,datum-j*rise,datum-j*rise)
          if(x>0)wall(x,0,x,landing,datum,datum)
          else for(const [a,b] of [[0,.55],[3.75,landing]])wall(x,a,x,b,datum,datum)
          wall(x,0,Math.sign(x)*H,0,datum,datum)
        }
        for(let j=0;j<24;j++){
          const a=-16+j*.5,b=a+.5
          if(j%2===0)box(...point(a,level(a,3.71)+.51,3.71),.058,1.02,.058,angle,steel)
          for(let k=0;k<2;k++){
            const x=a+.125+.25*k
            for(const y of [.34,.68,1.01])box(...point(x,level(x,3.71)+y,3.71),.25,.043,.042,angle,steel)
          }
          for(const z of [.55,3.75])wall(a,z,b,z,level(a,z),level(b,z))
        }
      }
      if(terrain)for(let j=0;j<24;j++){
        const a=-16+j*.5,b=a+.5,p=(x,z)=>point(x,level(x,z),z)
        quad(p(a,.55),p(a,3.75),p(b,3.75),p(b,.55),'#a39f99')
      }
      const root=new T.Group(),[ox,oz]=world(0,0)
      root.position.set(ox,datum,oz)
      root.rotation.y=angle
      parent.add(root)
      const unit=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:0x92bfcc,transparent:true,opacity:.26,roughness:.14,
        side:T.DoubleSide,depthWrite:false})
      const metal=new T.MeshStandardMaterial({color:0x8d999f,metalness:.5,roughness:.32})
      const lamp=new T.MeshStandardMaterial({color:0xe4f2ff,emissive:0xa4c5ff,emissiveIntensity:1.4})
      function mesh(group,x,y,z,b,h,t,m,r=0){
        const part=new T.Mesh(unit,m)
        part.position.set(x,y,z)
        part.rotation.y=r
        part.scale.set(b,h,t)
        group.add(part)
        return part
      }
      for(const p of parts){
        if(p.color==='glass'||p.color==='lamp')
          mesh(root,p.x,p.y,p.z,p.w,p.h,p.t,p.color==='glass'?pane:lamp,p.r)
        else box(...point(p.x,(terrain&&p.z===seat.z?terrain(...world(seat.x,seat.z)):datum)+p.y,p.z),p.w,p.h,p.t,angle+p.r,p.color)
      }
      const pairs=[]
      for(const p of leaves){
        const g=new T.Group()
        g.position.set(p.pivot,0,0)
        g.rotation.y=p.r
        root.add(g)
        p.groups.add(g)
        pairs.push([p,g])
        const m=-p.k*w/2
        mesh(g,m,p.h/2,0,w-.09,p.h-.12,.025,pane)
        for(const k of [-1,1]){
          mesh(g,m+k*(w-.045)/2,p.h/2,0,.045,p.h,.088,metal)
          mesh(g,m,p.h/2+k*(p.h-.06)/2,0,w-.09,.06,.088,metal)
          mesh(g,m,1.06,k*.04,w-.12,.055,.04,metal)
        }
      }
      if(mounted){
        const covers=G.sys.rainCovers??=new Map()
        const cover=[{x:0,z:-D/2,w:2*H,t:D,bottom:-.18,top:high}]
        for(let j=0;j<10;j++){
          const width=(-H-L)/10,x=L+width*(j+.5),f=edge(x-width/2)
          cover.push({x,z:(f-D)/2,w:width,t:D+f,bottom:-.18,top:high})
        }
        covers.set(root,cover)
        for(const j of [0,3,6]){
          const light=new T.PointLight(j===0?0xffdebc:0x9ebaff,65,13,2)
          light.position.set(...lights[j])
          root.add(light)
        }
        if(origin){
          const [sx,sz]=world(seat.x,seat.z),offset=origin,benchY=terrain(sx,sz)
          const matrix=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(1,.49/.52,1)).setPosition(sx,benchY,sz)
          addBench(parent,matrix,offset,{get inside(){
            const p=G.player?.pos
            if(!p||Math.abs(p.y-offset.y-benchY)>.18)return false
            const [a,b]=local(p.x-offset.x,p.z-offset.z),d=b-seat.z
            return Math.abs(a-seat.x)<1.1&&((d>=.62&&d<=1.28)||(G.player.seat?.bench&&Math.abs(d)<.25))
          }})
        }
      }
      root.children[0].onBeforeRender=update
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        for(const [p,g] of pairs)p.groups.delete(g)
        G.sys.rainCovers?.delete(root)
        for(const child of root.children)if(child.isLight)child.dispose?.()
        for(const m of [unit,pane,metal,lamp])m.dispose()
      })
      return true
    }
  }
}

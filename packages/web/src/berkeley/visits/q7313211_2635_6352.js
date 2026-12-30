// map-ref: Q7313211 · Rengstorff House, 3070 N Shoreline Blvd, Mountain View
// © OpenStreetMap contributors ODbL https://www.openstreetmap.org/way/199282348
// OFM 20261220_080001_pt 14/2635/6352. Four corners of the main house only.
// https://friendsofrhouse.org/about-r-house/r-house/ describes four parlors,
// marble surrounds, paired bays, portico, hip and matching chimneys.
// https://www.mountainview.gov/home/showpublisheddocument/4644/638204583183130000
// 11 ft ground storey. Consulted 2026-12-28. Fitted symmetric plan, inferred
// room order, clearances, hinges, furniture and risers. No staff stair access.
import {G,C} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q7313211',name='Rengstorff House',entryId='rengstorff-portico'
const ivory='#f7efda',cream='#ebd9ad',pine='#385753',oak='#884e34',brass='#bb904a',roof='#525b63'
const H=3.353,half=.72,sides=[-1,1],B=5.84
// Only one mapped house owns this module. Carry its last clear angle across cell reloads.
let savedTravel=0
export function apply(data,frame,key,i,j){
  if(i!==2635||j!==6352)return
  const [x,z]=frame.position(37.4314556,-122.0871)
  const candidates=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.protected||h.authored||h.detailTier===1||h.campusArt||h.part||h.model||
       h.profile||h.tiered||h.lift||h.residence||h.rim?.length!==1)continue
    const r=h.rim[0]
    if(r.length!==4)continue
    const idx=[[0,-12.73],[10.42,-5.15],[-2.86,12.4],[-12.82,4.81]].map(
      ([a,b])=>r.findIndex(([u,v])=>Math.hypot(u-x-a,v-z-b)<.85))
    if(idx.includes(-1)||new Set(idx).size!==4)continue
    candidates.push({h,r,idx})
  }
  if(candidates.length!==1)return
  const [{h,r,idx:[a,b]}]=candidates
  const edge=(a+1)%4===b?a:(b+1)%4===a?b:-1
  if(edge<0)return
  const [u,v]=r[b],[m,n]=r[a],l=Math.hypot(m-u,n-v)
  const ox=(u+m)/2,oz=(v+n)/2,c=(m-u)/l,s=(v-n)/l,A=Math.atan2(s,c)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(X,Z)=>[c*(X-ox)-s*(Z-oz),s*(X-ox)+c*(Z-oz)]
  const art=house(world,local,A,edge,l,r)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,levels:2,height:7.85,
    shape:'flat',pitched:false,unknown:false,colour:cream,tile:roof})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(X,Z)=>{
      const [a,b]=local(X,Z)
      return Math.abs(a)<=1.65&&b>=0&&b<=8||!!prior?.(X,Z)
    }
  }
}

function house(world,local,A,edge,l,rim){
  const [ox,oz]=world(0,0),door={x:ox,z:oz,length:1.56,normal:A,primary:true}
  const mapZ=z=>z-1
  const rooms=[],doors=[[0,0,1.56,0]],obstacles=[],footprints=[],furniture=[],windows=[]
  const room=(id,name,x,z,w,d)=>rooms.push({id,name,x,z,w,d,kind:'room'})
  room('hall','Entrance Hall',-1.35,-11,2.7,11)
  const parlors=[]
  for(const k of sides)for(const j of [0,1]){
    const z=j?-8.25:-2.75
    const label=k<0?(j?'Family Parlor':'Formal Parlor'):(j?'Gentlemen’s Parlor':'Library Parlor')
    room('parlor'+parlors.length,label,k<0?-B:1.35,z-2.75,B-1.35,5.5)
    doors.push([k*1.35,z,0,1.72])
    parlors.push({k,z,j})
  }
  room('dining','Dining Room',-B,-16.8,2*B,5.8)
  doors.push([0,-11,2,0])
  const plan={building:id,id:'1',y:0,revision:2,estimated:true,partial:true,trainingEligible:false,
    source:'https://friendsofrhouse.org/about-r-house/r-house/',floorLabel:'1',
    rooms:rooms.map(r=>({...r,z:mapZ(r.z)})),doors:doors.map(([x,z,w,d])=>[x,mapZ(z),w,d]),
    footprints,furniture,windows,features:[{id:entryId,kind:'exit',publicEntry:true,
      outdoors:true,name:'Front portico',x:0,z:mapZ(0),to:[]}],links:[]}
  const plans=[plan]
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<r.z+r.d)
  const seats=[],lamps=[[0,-4],[0,-9],[0,-14]]
  for(const {k,z} of parlors){
    seats.push([k*3.25,z-1.78,0,1.88])
    lamps.push([k*3.55,z])
  }
  for(const k of sides)seats.push([k*2.6,-14,-k*Math.PI/2,1.85])
  let floor,ground,base,step,count,rows,pivot,origin,travel=savedTravel,last=0
  // The front is z=0 in the fitted frame. Both map renderers draw sashes at -1.
  const outline=rim.map(([X,Z])=>local(X,Z))
  function inShell(x,z){
    let inside=false
    for(let i=0,j=outline.length-1;i<outline.length;j=i++){
      const [u,v]=outline[i],[a,b]=outline[j]
      if((v>z)!==(b>z)&&x<u+(a-u)*(z-v)/(b-v))inside=!inside
    }
    return inside
  }
  // One pivot-local definition for the leaf, panel faces and both pulls.
  const moving=[
    [half,0,half,.04,0,2.45],
    [half,0,.59,.054,.09,2.27],
    [1.29,0,.04,.112,1.01,.14]
  ].map(([u,v,w,d,y,h])=>({u,v,w,d,y,h,rect:[0,y,-1,w*2,h,d*2]}))
  const fixed=[]
  function separation(x,z,t){
    const a=t*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    const u=(x+half)*c-z*s,v=(x+half)*s+z*c
    let best=Infinity
    for(const p of moving)best=Math.min(best,Math.hypot(
      Math.max(0,Math.abs(u-p.u)-p.w),Math.max(0,Math.abs(v-p.v)-p.d)))
    return best
  }
  function pose(){
    savedTravel=travel
    const a=travel*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    if(pivot)pivot.rotation.y=a
    for(const p of moving){
      const x=-half+c*p.u+s*p.v,z=-s*p.u+c*p.v
      const r=p.rect
      r[0]=x;r[2]=mapZ(z);r[3]=2*(p.w*c+p.d*s);r[5]=2*(p.w*s+p.d*c)
      if(p.contact){
        const [X,Z]=world(x,z)
        Object.assign(p.contact,{x:X+origin.x,z:Z+origin.z,c:Math.cos(A+a),s:Math.sin(A+a)})
      }
    }
  }
  function advance(x,z,next){
    // Every point lies within 1.45 m of the hinge. Cover each arc by its
    // midpoint plus half its arc length, also on a reversal or long frame.
    const n=Math.ceil(Math.abs(next-travel)*100)
    if(!n)return
    const dt=(next-travel)/n
    const radius=G.player?.shape?.r||C.HERO_RADIUS
    for(let i=0;i<n;i++){
      if(separation(x,z,travel+dt/2)<=radius+.005+1.45*Math.abs(dt)*Math.PI/4)break
      travel+=dt
    }
    travel=Math.abs(next-travel)<1e-8?next:travel
    pose()
  }
  function restore(){
    const p=G.player?.pos
    if(p&&origin){
      const [x,z]=local(p.x-origin.x,p.z-origin.z)
      const r=G.player.shape?.r||C.HERO_RADIUS
      // Keep the previous clear pose across a rebake. A fresh visit on
      // the sill starts open without animating through the arriving body.
      if(separation(x,z,travel)<r){
        if(separation(x,z,1)>=r)travel=1
        else if(separation(x,z,0)>=r)travel=0
      }
    }
    last=performance.now()
    pose()
  }
  function blockedAt(X,Z){
    if(Math.abs(X-ox)>28||Math.abs(Z-oz)>28)return false
    const [x,z]=local(X,Z)
    if(!rows)return inShell(x,z)
    if(z<0&&inShell(x,z)&&(Math.abs(x)>B||z< -16.8))return true
    for(const [u,,v,w,,d] of fixed)
      if(Math.abs(x-u)<=w/2&&Math.abs(mapZ(z)-v)<=d/2)return true
    return separation(x,z,travel)<=1e-7
  }
  function path(x,z){
    if(z<=2)return floor
    if(z<3.8)return floor-step*Math.min(count,Math.ceil((z-2)*count/1.8))
    const a=Math.max(0,Math.min(4,2+x/.75)),b=Math.max(0,Math.min(7,(z-3.8)/.6))
    const i=Math.min(3,Math.floor(a)),j=Math.min(6,Math.floor(b))
    const u=a-i,v=b-j,r=rows[j],q=rows[j+1]
    return r[i]*(1-Math.max(u,v))+q[i+1]*Math.min(u,v)+(u>v?r[i+1]*(u-v):q[i]*(v-u))
  }
  return {id,name,plans,door,entryId,blockedAt,approach:7.6,pitch:-.12,
    components:[{id:'sashes',glass:true,lightSource:false},...lamps.map(([x,z],i)=>({
      id:'pendant-'+i,glass:false,lightSource:true,light:{kind:'lamp',color:LANTERN,
        position:[world(x,z)[0],2.72,world(x,z)[1]],floorId:'1',control:'always',groupId:id}}))],
    drawElevation(b,{i}){return i===edge},
    splitContact:i=>i===edge,
    wall(b,{x,z,u,v,l,base,box}){
      const a=-Math.atan2(v-z,u-x)
      box((x+u)/2,b.eave-.14,(z+v)/2,l,.27,.4,a,ivory)
      for(let i=0;i<l/3;i++){
        const t=(i+.5)/Math.ceil(l/3)
        box(x+(u-x)*t,b.eave-.5,z+(v-z)*t,.12,.45,.42,a,ivory)
      }
    },
    roof(b,cap,{tri,quad,box}){
      const pt=(x,z,y)=>{const [u,v]=world(x,z);return [u,cap+y,v]}
      const a=pt(-6.85,.45,0),d=pt(6.85,.45,0),e=pt(6.85,-22.55,0),f=pt(-6.85,-22.55,0)
      const m=pt(0,-5,1.9),n=pt(0,-17,1.9)
      tri(a,d,m,roof);quad(d,e,n,m,roof);tri(e,f,n,roof);quad(f,a,m,n,roof)
      tri(pt(-1.85,.47,0),pt(1.85,.47,0),pt(0,.47,1.44),cream)
      for(const k of sides) {
        const end=pt(k*1.85,.47,0),high=pt(0,.47,1.44)
        if(k>0)tri(end,m,high,roof)
        else tri(end,high,m,roof)
        box(...pt(k*4,-7,1.45),.78,2.9,.85,A,'#994f3d')
        box(...pt(k*4,-7,2.93),.95,.18,1,A,cream)
      }
      for(const k of sides){
        box(...pt(k*.96,-9,2.4),.07,.08,4,A,ivory)
        box(...pt(0,-9+k*2,2.4),2,.08,.07,A,ivory)
        for(let j=-4;j<=4;j++)box(...pt(k*.96,-9+j*.5,1.88),.06,1.04,.06,A,ivory)
      }
      return true
    },
    tickEntry(X,Z){
      const [x,z]=local(X,Z),now=performance.now(),dt=Math.min(.1,(now-last)/1000)
      last=now
      const target=Math.abs(x)<2.3&&Math.abs(z)<3.45?1:0
      if(travel!==target)advance(x,z,travel+Math.sign(target-travel)*Math.min(dt*3,Math.abs(target-travel)))
    },
    walkAt(X,Z){
      if(!rows)return
      const [x,z]=local(X,Z)
      if(z>=0&&z<=8&&Math.abs(x)<=1.5)return path(x,z)
      if(locate(x,z))return floor
    },
    mapAt(X,Z,y){
      if(!rows||Math.abs(y+ground(ox,oz)-floor)>.62)return
      const [x,z]=local(X,Z),r=locate(x,z)
      if(r)return {name,id:'1',room:r.name,x,z:mapZ(z),plans,planAngle:-A,obstacles,outline:true}
    },
    interior(b,{ground:g,box,tri,offset,store,solid,parent,T}){
      ground=g;origin=offset
      fixed.length=obstacles.length=footprints.length=furniture.length=windows.length=0
      const sample=(x,z)=>g(...world(x,z))
      base=sample(0,3.8)+.06
      for(let i=-2;i<=2;i++)for(let j=0;j<=5;j++)base=Math.max(base,sample(i*.75,2+j*.36)+.05)
      floor=Math.max(base+.7,b.base+.6,sample(-.78,0)+.09,sample(.78,0)+.09)
      for(let x=-B;x<=B;x+=.6)for(let z=-16.8;z<=2;z+=.6)
        floor=Math.max(floor,sample(x,z)+.09)
      count=Math.max(5,Math.ceil((floor-base)/.175))
      step=(floor-base)/count
      rows=Array.from({length:8},(_,j)=>Array.from({length:5},(_,i)=>{
        const y=sample((i-2)*.75,3.8+.6*j)+.025
        return j?Math.max(y,base+(y-base)*j/7):base
      }))
      const axes=[ox,oz,Math.cos(A),Math.sin(A)]
      bindVisitSlab(g,parent,axes,[[-B,B,0,16.8],[-1.5,1.5,-8,0]])
      const pt=(x,z,y)=>{const [u,v]=world(x,z);return [u,floor+y,v]}
      function put(x,z,w,d,y,h,col){box(...pt(x,z,y+h/2),w,h,d,A,col)}
      function hit(x,z,w,d,y,h,more={}){
        if(!store||!offset)return
        const [X,Z]=world(x,z)
        return store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,A,offset.y+floor+y,offset.y+floor+y+h,more.noGrip?'smooth':'wall',more))
      }
      function block(x,z,w,d,y,h,col,chair=false){
        put(x,z,w,d,y,h,col)
        hit(x,z,w,d,y,h,z===0&&Math.abs(Math.abs(x)-w/2-.78)<.001?{noGrip:true}:{})
        if(y>=1.9||y+h<=0)return
        const box=[x,y,mapZ(z),w,h,d]
        fixed.push(box);obstacles.push(box)
        if(chair)furniture.push([x,mapZ(z),w,d])
        else footprints.push({kind:'partition',points:[[x-w/2,mapZ(z-d/2)],[x+w/2,mapZ(z-d/2)],[x+w/2,mapZ(z+d/2)],[x-w/2,mapZ(z+d/2)]]})
      }

      const root=new T.Group()
      root.position.set(ox,floor,oz);root.rotation.y=A;parent.add(root)
      const geo=new T.BoxGeometry(),glass=new T.MeshStandardMaterial({
        color:'#aed5da',transparent:true,opacity:.3,depthWrite:false,roughness:.17})
      const wood=new T.MeshStandardMaterial({color:oak}),gold=new T.MeshStandardMaterial({color:brass})
      function mesh(group,mat,x,y,z,w,h,d){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m)
      }
      geo.addEventListener('dispose',()=>{glass.dispose();wood.dispose();gold.dispose()})
      b.doors.push({...door,y:floor})
      const covers=G.sys.rainCovers??=new Map()
      const mount=()=>{if(parent.parent&&root.parent===parent)
        covers.set(root,[{x:0,z:-8.4,w:2*B,t:16.8,bottom:-.24,top:H}])}
      const retire=()=>covers.delete(root)
      parent.addEventListener('added',mount);parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire);mount()
      const brick='#aa6047'
      block(0,-8.4,2*B,16.8,-.24,.24,'#b17a51')
      block(0,-8.4,2*B,16.8,H,.23,ivory)
      block(0,-16.88,2*B+.32,.16,0,H,cream)
      for(const k of sides){
        block(k*(B+.08),-8.4,.16,16.8,0,H,'#86aba2')
        for(const y of [.14,1,3.17])put(k*(B-.025),-8.4,.05,16.8,y,.09,ivory)
        for(const j of [0,1]){
          const z=-2.75-j*5.5
          for(const t of sides)block(k*1.35,z+t*1.805,.16,1.89,0,H,cream)
          block(k*1.35,z,.16,1.72,2.45,H-2.45,ivory)
          block(k*5.51,z,.53,1.64,0,1.28,k>0&&j?'#343136':ivory,true)
          put(k*5.23,z,.035,1.03,.04,.91,'#453639')
          put(k*5.49,z,.62,1.79,1.28,.09,oak)
          put(k*5.79,z,.06,1.14,1.61,1.12,brass)
          put(k*5.75,z,.035,.98,1.7,.94,'#73918a')
        }
        block(k*(B+1.43)/2,-5.5,B-1.43,.16,0,H,'#8da99f')
        block(k*(B+1)/2,-11,B-1,.16,0,H,cream)
      }
      block(0,-11,2,.16,2.45,H-2.45,ivory)
      put(0,-5.5,1.6,10.94,.001,.007,'#924143')
      for(const k of sides)put(k*.71,-5.5,.04,10.94,.008,.004,brass)
      // Straight portico stair and a ground-sampled, triangulated brick walk.
      put(0,1,3,2,-1.2,1.2,brick)
      hit(0,1,3,2,-1.2,1.2)
      for(let i=0;i<count;i++){
        const y=-(i+1)*step,d=1.8/count,z=2+(i+.5)*d
        put(0,z,3,d,y-.26,.26,brick);hit(0,z,3,d,y-.26,.26)
      }
      const node=(i,j)=>pt((i-2)*.75,3.8+.6*j,rows[j][i]-floor)
      for(let j=0;j<7;j++)for(let i=0;i<4;i++){
        const a=node(i,j),b=node(i,j+1),c=node(i+1,j+1),d=node(i+1,j)
        const tint=(i+j)%2?brick:'#b16a50'
        tri(a,b,c,tint);tri(a,c,d,tint)
      }
      for(const k of sides){
        block(k*1.33,1.74,.24,.24,0,3.06,ivory)
        put(k*1.33,1.74,.34,.34,2.84,.18,cream)
      }
      block(0,1.12,3.52,2.04,3.06,.24,ivory)
      put(0,1.12,3.68,2.1,3.3,.09,roof)
      const span=.78
      function jamb(a,b,k){block(k*(a+b)/2,0,b-a,.2,0,H,cream)}
      for(const k of sides){
        jamb(span,2.55,k);jamb(4.65,l/2,k)
        const x=k*3.6
        block(x,0,2.1,.2,0,.64,cream)
        block(x,0,2.1,.2,2.8,H-2.8,cream)
        mesh(root,glass,x,1.72,0,2.1,2.16,.038)
        hit(x,0,2.1,.04,.64,2.16)
        windows.push({x,width:2.1})
        for(const t of [-1,0,1])put(x+t*1.025,0,.05,.15,.64,2.16,ivory)
        put(x,0,2.1,.14,1.72,.06,ivory)
        put(x,0,2.26,.32,.56,.08,ivory)
        put(k*.86,.123,.15,.046,0,2.6,ivory)
      }
      block(0,0,span*2,.2,2.45,H-2.45,cream)
      put(0,0,l,.2,-1.5,1.5,brick)
      const upper=b.eave-floor-H
      if(upper>0){
        put(0,0,l,.2,H,upper,cream)
        put(0,0,l+.12,.36,H,.18,ivory)
        for(const x of [-4,-2.6,0,2.6,4]){
          put(x,.13,1.12,.06,H+.73,1.97,ivory)
          put(x,.17,.95,.035,H+.82,1.78,pine)
          put(x,.2,.96,.035,H+1.67,.06,ivory)
        }
      }
      pivot=new T.Group();pivot.position.x=-half;root.add(pivot)
      mesh(pivot,wood,half,1.225,0,2*half,2.45,.08)
      for(const k of sides){
        for(let i=0;i<5;i++)mesh(pivot,wood,half,.275+i*.475,k*.047,1.18,.37,.014)
        mesh(pivot,gold,1.29,1.08,k*.077,.08,.14,.07)
      }
      for(const m of moving){
        m.contact=hit(m.u-half,m.v,m.w*2,m.d*2,m.y,m.h,{noGrip:true,sweepRadius:2.5})
        obstacles.push(m.rect)
      }
      restore()
      parent.addEventListener('added',restore)
      block(0,-14,1.35,2.5,0,.78,oak,true)
      for(const [x,z,yaw,w] of seats){
        const W=yaw ? .6 : w,D=yaw?w:.6
        put(x,z,W,D,0,.41,oak)
        put(x,z,W,D,.41,.11,'#7c3843')
        hit(x,z,W,D,0,.52)
        const seat=[x,0,mapZ(z),W,.52,D]
        furniture.push([x,mapZ(z),W,D]);fixed.push(seat);obstacles.push(seat)
        const [X,Z]=world(x,z),a=A+yaw,room=locate(x,z)
        if(offset)addBench(parent,new T.Matrix4().makeRotationY(a)
          .scale(new T.Vector3(w/2.78,1,1)).setPosition(X,floor,Z),offset,{
          get inside(){
            const p=G.player?.pos
            if(!p||Math.abs(p.y-offset.y-floor)>.25)return false
            const [u,v]=local(p.x-offset.x,p.z-offset.z)
            const along=(u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw)
            const front=(u-x)*Math.sin(yaw)+(v-z)*Math.cos(yaw)
            return room===locate(u,v)&&Math.abs(along)<=w/2&&
              (front>=.73&&front<=1.12||G.player.seat?.bench&&Math.abs(front)<.1)
          }
        })
      }
      for(const [x,z] of lamps){
        put(x,z,.04,.04,2.84,H-2.84,brass)
        put(x,z,.39,.39,2.6,.24,LANTERN)
        const light=new T.PointLight(LANTERN,3,5)
        light.position.set(x,2.57,z);light.userData.lightSource=true;root.add(light)
      }
    }
  }
}

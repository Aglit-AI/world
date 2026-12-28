// Museo di Roma in Trastevere, Q3868182, Piazza di Sant'Egidio 1/B.
// map-ref: Q3868182-PT. Inspected 2026-12-28. OSM contributors, way
// 203295310 museum, garden 203295312, OpenFreeMap 20261220_080001_pt
// 14/8759/6088. Official location 41.889926,12.469065 is a piazza pin.
// https://www.museodiromaintrastevere.it/it/orari-indirizzi/museo-di-roma-trastevere
// https://www.museodiromaintrastevere.it/it/infopage/accessibilit-disabili
// https://museodiromaintrastevere.it/it/infopage/il-chiostro
// Operator confirms eight exterior steps, tactile plan inside left,
// glazed exhibition walk and benches. Lawn opens only for special events.
// Front (2020 filename) and reverse oblique (February 2024 upload path):
// https://www.museodiromaintrastevere.it/sites/default/files/f_didattica/2020_10_08%20immagine_MRT_%20outside_piazza%20Sant%27Egidio_2_1050.jpg
// https://www.visitlazio.com/app/uploads/2024/02/museo_di_roma_in_trastevere-Foto-Italia.it_.jpg
// Interior and courtyard, capture years unknown:
// https://www.museodiromaintrastevere.it/sites/default/files/f_infopage/Chiostro%20S.Egidio.jpg
// https://www.museodiromaintrastevere.it/sites/default/files/f_infopage/Chiostro_1050_0.jpg
// https://image.wmsm.co/3a02ef066c6ab08882e3a7c1b18aae6e/museo-di-roma-in-trastevere-4.jpg?quality=80&width=1280
// Partial PT. No dimensioned public floor sheet or Street View verified.
// Estimate entrance station from the piazza information point and photos.
// Bay pitch, vestibule, display arrangement, hinges, heights and stair
// runs are estimates. Keep No. 1's staffed platform, lift, upper floor,
// WC and other exhibition wings outside this visit until routes are known.
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {handmade} from '../handmade.js'

const id='Q3868182',name='Museo di Roma in Trastevere'
const peach='#d29474',stone='#e2cfb1',cream='#f5e8cc',wood='#634235'
const iron='#403936',wine='#852f39',tile='#a56149',grey='#756e67'
const sides=[-1,1],rise=1.32,run=.34,landing=1.7,end=landing+8*run,depth=1.96

export function apply(data,frame,key,i,j){
  if(i!==8759||j!==6088)return
  const [X,Z]=frame.position(41.889926,12.469065)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.authored||b.protected||b.campusArt||b.model||b.profile||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==1||Math.hypot(b.x-X,b.z-Z)>65)continue
    const ring=b.rim[0]
    const find=(x,z)=>ring.findIndex(([p,q])=>Math.hypot(p-X-x,q-Z-z)<1.4)
    const north=find(-9.4,-17.4),south=find(3.9,20.8),a=find(-14.3,-4.1),bEnd=find(-7.2,15.5)
    if(Math.min(north,south,a,bEnd,find(-20.5,33.3))<0)continue
    const edge=(p,q)=>(p+1)%ring.length===q?p:(q+1)%ring.length===p?q:-1
    const front=edge(north,south),rear=edge(a,bEnd)
    if(front<0||rear<0)continue
    const [nx,nz]=ring[north],[sx,sz]=ring[south],length=Math.hypot(nx-sx,nz-sz)
    const c=(nx-sx)/length,s=(sz-nz)/length,angle=Math.atan2(s,c)
    const ox=nx-12*c,oz=nz+12*s
    const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
    const local=(p,q)=>[(p-ox)*c-(q-oz)*s,(p-ox)*s+(q-oz)*c]
    const rim=ring.map(p=>local(...p))
    const link=viaPaglia(data,X,Z)
    const art=museum(world,local,angle,rim,front,rear,north,south,a,bEnd,link)
    Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,height:11.12,
      levels:2,shape:'flat',pitched:false,unknown:false,colour:peach,tile:'#995d46'})
    if(data.mask){
      const prior=data.mask.paving
      data.mask.paving=(x,z)=>art.paved(x,z)||prior?.(x,z)
    }
    return
  }
}

function museum(world,local,angle,rim,front,rear,north,south,a,bEnd,link){
  const [dx,dz]=world(0,0),half=.98,head=3.12
  const door={x:dx,z:dz,normal:angle,length:half*2,width:half*2,primary:true,thresholdDepth:depth-.08}
  const L=rim[bEnd][0],R=rim[a][0],back=(rim[a][1]+rim[bEnd][1])/2
  const wallZ=-4.6,hallLeft=-4.35,hallRight=2.4,H=4.72,top=11.12-rise
  // QA 136fd4775d: the estimated vestibule return ended at x=-.15,
  // directly across the portal axis. End the opening at the inside face
  // of the mapped arcade return. The span is inferred, not surveyed.
  const left=-3.15,right=R-.12,span=right-left,midDoor=(right+left)/2
  const rooms=[
    {id:'entry',name:'Ingresso',kind:'hall',x:hallLeft,z:wallZ,w:hallRight-hallLeft,d:-wallZ},
    {id:'portico',name:'Chiostro',kind:'room',x:L,z:back,w:R-L,d:wallZ-back}
  ]
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  const parts=[],blocks=[],lights=[],seats=[],panes=[]
  const plan={id:'PT',building:id,revision:2,floorLabel:'PT',y:0,rooms,estimated:true,
    partial:true,trainingEligible:false,source:'https://www.museodiromaintrastevere.it/it/infopage/accessibilit-disabili',
    doors:[[0,0,2*half,0],[midDoor,wallZ,span,0]],windows:[],furniture:[],footprints:[],
    features:[{id:id+'-1b',kind:'exit',name:"Piazza di Sant’Egidio",x:0,z:0,
      publicEntry:true,outdoors:true,to:[]}]}
  const plans=[plan]
  function box(x,y,z,w,h,d,col,solid=false,roll=0,yaw=0){
    const p={x,y,z,w,h,d,col,roll,yaw}
    if(col==='glass')panes.push(p)
    else parts.push(p)
    if(solid)blocks.push(p)
  }
  const wall=(x,z,w,d,height=H,col=cream)=>box(x,height/2,z,w,height,d,col,true)
  // Street wall. Every sash replaces masonry over the full wall thickness.
  function skin(l,r,y,h,col){
    if(r>l)box((l+r)/2,y+h/2,0,r-l,h,.42,col,true)
  }
  function sash(x,y,w,h){
    box(x,y+h/2,0,w,h,.045,'glass',true)
    for(const k of sides){
      box(x+k*w/2,y+h/2,0,.105,h,.49,stone)
      box(x,y+h/2+k*h/2,0,w+.2,.12,.51,stone)
    }
    for(let j=-3;j<=3;j++)box(x+j*w/8,y+h/2,.17,.034,h,.035,iron)
    box(x,y+h*.52,.17,w,.045,.04,iron)
    if(y<2&&x>hallLeft&&x<R)plan.windows.push([x,0,w,0])
  }
  const west=rim[south][0],east=rim[north][0]
  let cursor=west
  for(const x of [-23,-13,-7.25,-2.65,0,3.9,8.3]){
    const radius=x===0?half:.71
    skin(cursor,x-radius,-3,H+3,peach)
    if(x===0){
      skin(-half,half,head,H-head,peach)
      for(const k of sides)box(k*(half+.1),head/2,.225,.2,head,.16,stone)
      box(0,head+.12,.23,2.48,.24,.22,stone)
    }else{
      skin(x-radius,x+radius,-3,3.93,peach)
      sash(x,.93,radius*2,2.25)
      skin(x-radius,x+radius,3.18,H-3.18,peach)
    }
    cursor=x+radius
  }
  skin(cursor,east,-3,H+3,peach)
  cursor=west
  for(const x of [-22,-12,2.5]){
    const w=x>0?2.4:1.55
    skin(cursor,x-w/2,H,top-H,peach)
    skin(x-w/2,x+w/2,H,1.32,peach)
    sash(x,H+1.32,w,2.36)
    skin(x-w/2,x+w/2,H+3.68,top-H-3.68,peach)
    cursor=x+w/2
  }
  skin(cursor,east,H,top-H,peach)
  box((west+east)/2,top-.11,0,east-west,.23,.89,wood)
  box(-10.25,2,.265,2.85,2.3,.1,wine)
  for(let j=0;j<3;j++){
    box(-5.92+j*.87,1.95,.265,.78,2.65,.095,[wood,wine,grey][j])
    box(-5.92+j*.87,2.6,.32,.61,.1,.03,cream)
  }
  // Keep unvisited street bays separate from the public vestibule.
  for(const [x,w] of [[(west+hallLeft)/2,hallLeft-west],[(hallRight+east)/2,east-hallRight]]){
    box(x,-.12,-2.3,w,.24,4.6,tile)
    box(x,H+.11,-2.3,w,.22,4.6,cream)
  }
  // Ground floor. The partial lobby opens into a single glazed arcade.
  wall(hallLeft,-2.3,.22,4.6)
  wall(hallRight,-2.3,.24,4.6)
  wall(R,(wallZ+back)/2,.24,wallZ-back)
  wall(L,(wallZ+back)/2,.3,wallZ-back)
  for(const [l,r] of [[L,left],[right,hallRight]])wall((l+r)/2,wallZ,r-l,.27)
  box(midDoor,4.14,wallZ,span,1.16,.27,cream,true)
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    box(x,-.12,z,r.w,.24,r.d,tile)
    box(x,H+.11,z,r.w,.22,r.d,cream,true)
  }
  // Six arch bays face the garden. Each round head is segmented into
  // translucent and opaque portions on opposite sides of the same curve.
  const pitch=(R-L)/6,w=pitch-.49,spring=2.86
  box((L+R)/2,-1.5,back,R-L,3,.45,peach,true)
  box((L+R)/2,(H+top)/2,back,R-L,top-H,.45,peach,true)
  for(let i=0;i<=6;i++){
    const x=L+i*pitch
    wall(x,back,.49,.48,H,peach)
    if(i===6)break
    const m=x+pitch/2
    plan.windows.push([m,back,w,0])
    box(m,spring/2,back,w,spring,.056,'glass',true)
    for(let j=0;j<16;j++){
      const u=(j+.5)/16-.5,h=Math.sqrt(.25-u*u)*w
      box(m+w*u,spring+h/2,back,w/16,h,.056,'glass')
      box(m+w*u,(spring+h+H)/2,back,w/16,H-spring-h,.44,peach)
    }
    for(const k of [-1,0,1])box(m+k*w*.46,spring/2,back,.082,spring,.115,iron)
    for(const y of [.23,1.07,spring])box(m,y,back,w,.105,.14,iron)
    // Rib bands spring inwards from both sides of the vaulted walk.
    for(const k of sides)for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI/16,z=(back+wallZ)/2+k*1.99*Math.cos(a)
      parts.push({x,y:2.65+1.99*Math.sin(a),z,w:.23,h:.18,d:.405,col:stone,
        roll:0,yaw:0,tilt:k*(Math.PI/2-a)})
    }
  }
  // Low tactile orientation stand inside the left jamb.
  wall(-3.68,-1.57,.74,1.42,.94,wood)
  box(-3.68,1,-1.57,.84,.09,1.62,stone)
  for(let j=0;j<6;j++)box(-3.76,1.065,-2.09+.2*j,.39,.045,.052,iron)
  // Freestanding, removable exhibition panels and slatted resting benches.
  // Interpretive monochrome architectural studies, no claim of current works.
  for(let j=0;j<6;j++){
    const x=L+1.53+j*2.54
    wall(x,wallZ-.26,2.24,.18,2.61,grey)
    box(x,1.52,wallZ-.37,2.12,1.94,.05,cream)
    box(x,1.1,wallZ-.41,2.08,.06,.045,wine)
    for(let i=0;i<5;i++){
      const h=.39+.12*((j+i)%4)
      box(x+.35*(i-2),1.23+h/2,wallZ-.42,.32,h,.036,i%2?iron:grey)
    }
  }
  for(const x of [-15.3,-6.3]){
    const z=back+.73
    seats.push([x,z])
    blocks.push({x,z,w:2.78,d:.57,y:.54,h:1.08,yaw:0})
    for(let i=0;i<4;i++){
      box(x,.47,z-.21+.14*i,2.78,.1,.12,wood)
      box(x,.68+.13*i,z-.25,2.78,.095,.07,wood)
    }
    for(const k of sides){
      box(x+k*.98,.23,z,.13,.47,.42,iron)
      box(x+k*.98,.76,z-.29,.09,.7,.055,iron)
    }
  }
  const mid=(wallZ+back)/2
  box((L+R)/2,4.11,mid,R-L,.065,.065,grey)
  for(const [x,z] of [[-.7,-2.8],...Array.from({length:6},(_,i)=>[L+pitch*(i+.5),mid])]){
    lights.push([x,3.86,z])
    box(x,4.32,z,.04,.74,.04,iron)
    box(x,3.98,z,.26,.25,.24,grey)
    box(x,3.84,z,.21,.05,.2,'light')
  }
  let floor,origin,terrain,obstacles,travel=0,last=0
  // Positive z faces the square. Two lateral flights meet a single landing.
  // Walk from (-6.7,1.07) along +x to (0,1.07), then turn toward -z.
  const stairs=(x,z)=>Math.abs(x)<=end&&z>=0&&z<=depth
  const stepAt=x=>Math.min(8,Math.max(1,Math.ceil((end-Math.abs(x))/run)))
  const flights=[]
  function buildStairs(){
    flights.length=0
    for(const k of sides){
      const foot=terrain(...world(k*end,depth/2))+.016
      const dy=(floor-foot)/8
      flights.push({k,foot,dy})
    }
  }
  const stepHeight=(f,n)=>n===8?floor:f.foot+n*f.dy
  // Inward door pair. The original assembly's exact swing is undocumented.
  // Pivot, leaf centre, render yaw and contacts use one opening parameter.
  function pose(k,t){
    const yaw=-k*t*Math.PI/2
    return {x:k*half*(1-.5*Math.cos(yaw)),z:-.26+k*half*.5*Math.sin(yaw),
      yaw,w:half,d:.09,h:head,y:head/2}
  }
  const leaves=sides.map(k=>({k,...pose(k,0)}))
  function update(mount=false){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(mount!==true&&now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const open=Math.abs(x)<3.35&&z> -3.65&&z<2.9&&Math.abs(p.y-origin.y-floor)<2.2
    const delta=Math.min(.1,(now-last)/1000)*3.8
    last=now
    const next=mount===true&&open?1:open?Math.min(1,travel+delta):Math.max(0,travel-delta)
    if(next===travel)return
    travel=next
    for(const leaf of leaves){
      Object.assign(leaf,pose(leaf.k,travel))
      if(leaf.mesh){
        leaf.mesh.position.set(leaf.x,0,leaf.z)
        leaf.mesh.rotation.y=leaf.yaw
      }
      if(leaf.hit){
        const [x,z]=world(leaf.x,leaf.z)
        Object.assign(leaf.hit,{x:x+origin.x,z:z+origin.z,
          c:Math.cos(angle+leaf.yaw),s:Math.sin(angle+leaf.yaw)})
      }
    }
  }
  const groundBlocks=blocks.filter(p=>p.y-p.h/2<1.85&&p.y+p.h/2>.13)
  // At the 90 degree stop the same leaf spans exchange axes in plan.
  const openBlocks=[...groundBlocks,...sides.map(k=>{
    const p=pose(k,1)
    return {...p,w:p.d,d:p.w,yaw:0}
  })]
  for(const p of openBlocks)for(const r of rooms){
    const l=Math.max(p.x-p.w/2,r.x),u=Math.min(p.x+p.w/2,r.x+r.w)
    const a=Math.max(p.z-p.d/2,r.z),b=Math.min(p.z+p.d/2,r.z+r.d)
    if(l>=u||a>=b)continue
    plan.footprints.push({kind:p.h>1.8?'partition':'furniture',points:[[l,a],[u,a],[u,b],[l,b]]})
  }
  const contains=(p,x,z)=>{
    const u=x-p.x,v=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    return Math.abs(u*c-v*s)<p.w/2&&Math.abs(u*s+v*c)<p.d/2
  }
  const art={id,door,entryId:id+'-1b',approach:7,plans,streetEdges:new Set([front,rear]),
    components:[{id:'chiostro',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'lamp-'+i,glass:false,lightSource:true,light:{position,floorId:'PT',groupId:id,kind:'lamp',
        color:'#ffe5bf',control:'always'}}))],
    wall(){},
    roof(host,cap){return {clipped:true,height:()=>cap}},
    splitContact:i=>i===front||i===rear,
    tickEntry:update,
    paved(p,q){
      const [x,z]=local(p,q)
      return stairs(x,z)||!!locate(x,z)
    },
    blockedAt(p,q){
      if(link.blocked(p,q))return true
      const [x,z]=local(p,q)
      if(x< -35||x>14||z>3||z< -52)return false
      update()
      if(groundBlocks.some(r=>contains(r,x,z))||leaves.some(r=>contains(r,x,z)))return true
      if(stairs(x,z))return z>depth-.07
      if(locate(x,z))return false
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    walkAt(p,q){
      if(floor==null)return
      const [x,z]=local(p,q)
      if(x<L-1||x>5||z>depth+.2||z<back-.5)return
      update()
      if(stairs(x,z))return stepHeight(flights[x>0?1:0],stepAt(x))
      if(locate(x,z))return floor
    },
    mapAt(p,q,y){
      if(floor==null)return
      const [x,z]=local(p,q),room=locate(x,z)
      const feet=y+terrain(dx,dz)-floor
      if(!room||z>=-.24||feet<-.55||feet>3.45)return
      return {name,plans,obstacles,id:'PT',room:room.name,x,z,planAngle:-angle,outline:true}
    },
    interior(host,{ground,offset,store,solid}){
      floor=host.base+rise;terrain=ground;origin=offset
      buildStairs()
      // Lateral approach is exterior. Keep one actual door and its true
      // clear width. Only the built landing and tread surfaces own the name.
      const thresholdSteps=[{from:-landing,to:landing,y:floor}]
      for(const f of flights)for(let j=1;j<=8;j++){
        const x=f.k*(end-(j-.5)*run)
        thresholdSteps.push({from:x-run/2,to:x+run/2,y:stepHeight(f,j)})
      }
      host.doors.push({...door,y:floor,thresholdSteps})
      obstacles=undefined
      if(!store)return
      link.contacts(store,solid,offset,ground)
      function contact(x,z,w,d,lo,hi,kind='wall',yaw=0,extra){
        const [u,v]=world(x,z)
        return store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle+yaw,
          offset.y+floor+lo,offset.y+floor+hi,kind,extra))
      }
      // Physical plaster and glazing remain solid but have no handholds.
      for(const p of blocks){
        const smooth=p.z<=.25&&p.z>=wallZ-.5&&p.x+p.w/2>=hallLeft&&p.x-p.w/2<=hallRight
        contact(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2,
          smooth?'smooth':'wall',p.yaw,smooth?{noGrip:true}:undefined)
      }
      for(const r of rooms)contact(r.x+r.w/2,r.z+r.d/2,r.w,r.d,-.24,0,'roof')
      for(const leaf of leaves)leaf.hit=null
      update(true)
      for(const leaf of leaves)leaf.hit=contact(leaf.x,leaf.z,half,.09,0,head,'smooth',leaf.yaw,
        {sweepRadius:1.25,noGrip:true})
      obstacles=openBlocks.map(p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.d])
      contact(0,depth/2,landing*2,depth,-3,0,'roof',0,{stair:true,noGrip:true})
      contact(0,depth-.04,landing*2,.08,-3,.98,'smooth',0,{noGrip:true})
      for(const f of flights)for(let j=1;j<=8;j++){
        const x=f.k*(end-(j-.5)*run),h=stepHeight(f,j)-floor
        contact(x,depth/2,run,depth,Math.min(-3,h-.3),h,'roof',0,{stair:true,noGrip:true})
        contact(x,depth-.04,run,.08,h-.18,h+.94,'smooth',0,{noGrip:true})
      }
    },
    drawElevation(host,{i,T,parent,signs}){
      if(i===rear)return true
      if(i!==front)return false
      link.draw(T,parent,terrain,origin)
      const y=floor??host.base+rise
      const root=new T.Group()
      root.position.set(dx,y,dz);root.rotation.y=angle;parent.add(root)
      const [a,b]=world(-10.25,.33)
      signs.push({name,engraved:true,theme:{tint:cream},plaque:y+2.04,letterHeight:.16,
        projection:.02,front:{a,c:b,nx:Math.sin(angle),nz:Math.cos(angle),l:2.78}})
      const steps=[]
      function step(x,h,z,w,t,d,col,roll=0){steps.push({x,y:h,z,w,h:t,d,col,roll,yaw:0})}
      step(0,-1.545,depth/2,2*landing,2.91,depth,peach)
      step(0,-.045,depth/2,2*landing+.01,.09,depth+.015,stone)
      step(0,.97,depth-.04,2*landing,.062,.062,iron)
      for(let j=-6;j<=6;j++)step(j*landing/6,.49,depth-.04,.033,.98,.033,iron)
      for(const f of flights){
        const roll=-f.k*Math.atan2(f.dy,run)
        for(let n=1;n<=8;n++){
          const x=f.k*(end-(n-.5)*run),h=stepHeight(f,n)-y
          step(x,(h-3.08)/2,depth/2,run,3+h-.08,depth,peach)
          step(x,h-.04,depth/2,run,.08,depth+.015,stone)
          step(x,h+.47,depth-.04,.038,.94,.038,iron)
        }
        step(f.k*(end+landing)/2,.97-4*f.dy,depth-.04,
          8*Math.hypot(f.dy,run),.065,.065,iron,roll)
      }
      const geometry=new T.BoxGeometry()
      const timber=new T.MeshStandardMaterial({color:wood})
      const trim=new T.MeshStandardMaterial({color:iron})
      for(const leaf of leaves){
        const g=leaf.mesh=new T.Group()
        root.add(g)
        g.position.set(leaf.x,0,leaf.z);g.rotation.y=leaf.yaw
        for(const [x,h,w,t,d,mat] of [[0,head/2,half,head,.064,timber],
          [0,.2,half,.16,.083,trim],[0,1.49,half,.09,.085,trim],
          [-leaf.k*.36,1.14,.05,.29,.12,trim]]){
          const m=new T.Mesh(geometry,mat)
          m.scale.set(w,t,d);m.position.set(x,h,0);g.add(m)
        }
      }
      for(const [i,row] of lights.entries()){
        if(i!==0&&i!==2&&i!==5)continue
        const light=new T.PointLight(0xffe2be,16,7,2)
        light.position.set(row[0],row[1]-.12,row[2])
        root.add(light)
      }
      for(const [x,z] of seats){
        const [u,v]=world(x,z)
        if(origin)addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(u,y,v),origin)
      }
      const colors=parts.filter(p=>p.col!=='light').concat(steps)
      const sources=parts.filter(p=>p.col==='light')
      for(const rows of [colors,panes,sources]){
        const glass=rows===panes,lit=rows===sources
        const mat=glass?new T.MeshPhongMaterial({transparent:true,opacity:.31,depthWrite:false}):
          lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
        if(rows===colors){
          mat.onBeforeCompile=shader=>{
            shader.vertexShader='varying vec3 pt;\n'+shader.vertexShader.replace('#include <begin_vertex>',
              '#include <begin_vertex>\npt=(instanceMatrix*vec4(position,1.)).xyz;')
            shader.fragmentShader='varying vec3 pt;\n'+shader.fragmentShader.replace('#include <color_fragment>',
              `#include <color_fragment>
              float grain=sin(dot(pt,vec3(71.,29.,13.)))*cos(pt.z*64.+pt.y*59.);
              diffuseColor.rgb*=1.+.023*grain;
              if(abs(pt.y)<.004){
                vec2 uv=vec2(pt.x+pt.z,pt.x-pt.z)*1.65;
                vec2 joint=abs(fract(uv)-.5);
                vec2 fade=smoothstep(vec2(.006),vec2(.02)+fwidth(uv),joint);
                diffuseColor.rgb*=.72+.28*min(fade.x,fade.y);
              }`)
          }
        }
        const mesh=new T.InstancedMesh(geometry,mat,rows.length),pose=new T.Object3D()
        rows.forEach((p,n)=>{
          pose.position.set(p.x,p.y,p.z)
          pose.rotation.set(p.tilt||0,p.yaw,p.roll)
          pose.scale.set(p.w,p.h,p.d);pose.updateMatrix()
          mesh.setMatrixAt(n,pose.matrix)
          mesh.setColorAt(n,new T.Color(glass?'#acc5d4':lit?'#ffe7b7':p.col))
        })
        mesh.userData.lightSource=lit;mesh.userData.glass=glass
        if(glass)mesh.onBeforeRender=update
        mesh.addEventListener('dispose',()=>{
          mat.dispose()
          if(glass){geometry.dispose();timber.dispose();trim.dispose()}
        })
        root.add(mesh)
      }
      return true
    }}
  return art
}

// Public street furniture, 2026-12-28. Separate from the museum plan.
// © OSM contributors OpenFreeMap 20261220_080001_pt 14/8759/6088.
// https://www.openstreetmap.org/way/4951285 ; way 33654389 ; square 27362703
// Way 203295672 joins Via della Paglia. Go past Vicolo del Piede, turn
// south after the last return (74.2,20.8), then west to gate 2737611207.
// https://tonnarello.it/ Via della Paglia 1-3. Node 5834021814.
// https://www.lacanonicaristorante.it/ Vicolo del Piede 13A, pergola.
// https://www.whatsonrome.com/media/eventimages/ChIJm4cuFqNhLxMRykjKTgH4uu4_01_ebaa87c82d.jpg
// https://img3.restaurantguru.com/c8ea-Ristorante-La-Canonica-Roma-interior-1.jpg
// https://upload.wikimedia.org/wikipedia/commons/8/81/Roma%2C_Via_della_Paglia_%281%29.jpg
// https://www.romanhomes.com/your_roman_vacation/quarters/trastevere-quarter-images/trastevere-caffe-degli-aranci.jpg
// https://ioviaggioeasy.wordpress.com/wp-content/uploads/2015/12/1-2391.jpg?w=768
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/12/61/00/8c/laranjas-expostas-no.jpg?h=1200&s=1&w=1200
// Undated except Dec 2015 upload. Strong street alignment, materials
// and orange display. Seasonal furniture, vines and fittings estimated.
// Preserve generated storefronts, door clearances, signs and shop props.
// No assumption of access inside the restaurants. No Street View capture.
function viaPaglia(data,X,Z){
  const route=[[4.3,.4,2],[7,9,2.2],[11,20.4,2.2],[28.4,15.1,1.86],
    [49.3,15.9,1.78],[74.2,17.7,1.62],[79.4,18.3,1.68]]
  const faces=[[14.6,15.9,26.6,11.1],[52.4,4.4,51.5,12.8],[73.3,14.6,91.9,16.4]]
  const active=faces.map(([a,b,c,d])=>{
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r||h.authored||h.protected||h.campusArt||h.lift||h.part||h.model||h.profile)continue
      const near=([x,z],u,v)=>Math.hypot(x-X-u,z-Z-v)<.94
      if(r.some((p,i)=>near(p,a,b)&&sides.some(k=>near(r[(i+k+r.length)%r.length],c,d))))return h
    }
  })
  const rows=[],hits=[],seating=[],lit=[]
  const at=(x,z)=>[X+x,Z+z]
  function bay(n,u){
    const [a,b,c,d]=faces[n],yaw=Math.atan2(b-d,c-a)
    const co=Math.cos(yaw),si=Math.sin(yaw)
    const point=(x,z)=>at(a+(u+x)*co+z*si,b+z*co-(u+x)*si)
    const [x,z]=point(0,0)
    function part(i,h,j,w,t,l,col,roll=0){
      const [p,q]=point(i,j)
      rows.push({x:p,z:q,h,w,t,l,col,roll,yaw,base:[x,z]})
    }
    return {point,part,yaw}
  }
  function light(n,u){
    const {part,point}=bay(n,u)
    part(0,4.28,.62,.065,.08,1.24,iron)
    part(0,4.1,1.15,.065,.4,.065,iron)
    part(0,3.88,1.15,.38,.09,.38,iron)
    part(0,3.63,1.15,.23,.42,.23,'glow')
    part(0,3.39,1.15,.3,.06,.3,iron)
    for(const k of sides)part(k*.135,3.63,1.15,.035,.48,.28,iron)
    lit.push(point(0,1.15))
  }
  function vines(n,start,len){
    const {part}=bay(n,start)
    for(let j=0;j<len;j++){
      const h=4.67-.62*Math.sin(Math.PI*j/len)
      part(j*.32,h,.47,.41,.065,.06,wood)
      for(let k=0;k<4;k++)part(j*.32+.09*k,h-.12*k+.12*Math.sin(j*k),.51+.055*k,
        .28,.19,.16,['#466035','#678144','#35563a','#81904b'][(j+k)%4],Math.sin(j+k))
      if(j%3===1)part(j*.32,h-.62,.55,.088,.124,.088,'glow')
    }
  }
  if(active[0]){
    light(0,1.35);light(0,11.6)
    const {part}=bay(0,6.5)
    for(const k of sides){
      part(k*1.7,3.98,.35,.07,.07,.7,iron)
      part(k*1.7,3.91,.72,.34,.18,.25,iron)
      part(k*1.7,3.81,.72,.3,.04,.21,'glow')
    }
  }
  if(active[1]){vines(1,.8,20);light(1,1.08)}
  if(active[2]){
    vines(2,10.4,22)
    // Outer row on the square, beyond fitted cafe props at 2.1 metres.
    for(const u of [10.9,14.5]){
      const {part,point,yaw}=bay(2,u)
      part(0,.4,5,.12,.8,.12,iron)
      part(0,.78,5,.86,.09,.86,cream)
      part(0,.84,5,.91,.04,.91,'#d26b28')
      for(const k of sides)part(k*.445,.7,5,.03,.28,.91,'#c75b1b')
      hits.push([...point(0,5),.91,.91,.86,yaw])
      for(const k of sides){
        const i=k*.91
        part(i,.48,5,.48,.075,.48,iron)
        part(i+k*.22,.73,5,.07,.51,.47,iron)
        for(const a of sides)for(const b of sides)part(i+a*.19,.22,5+b*.19,.043,.45,.043,iron)
        seating.push([...point(i,5),yaw-k*Math.PI/2])
        hits.push([...point(i,5),.48,.48,.97,yaw])
      }
    }
    const {part,point,yaw}=bay(2,17.2)
    for(let j=0;j<3;j++){
      const h=.49+j*.29
      part(0,h,1.45,1.32,.08,.48,wood)
      part(0,h+.12,1.72,1.32,.045,.04,iron)
      for(let k=-5;k<=5;k++)part(.11*k,h+.11,1.6,.102,.108,.112,k%2?'#ed9026':'#f9ad23',k)
    }
    for(const k of sides)part(k*.65,.69,1.66,.05,1.38,.055,iron)
    hits.push([...point(0,1.45),1.36,.55,1.38,yaw])
  }
  const blocked=(p,q)=>hits.some(([x,z,w,d,h,a])=>
    Math.abs((p-x)*Math.cos(a)-(q-z)*Math.sin(a))<w/2&&
    Math.abs((q-z)*Math.cos(a)+(p-x)*Math.sin(a))<d/2)
  function contacts(store,solid,o,ground){
    for(const [x,z,w,d,h,a] of hits){
      const y=o.y+ground(x,z)+.082
      store.add(solid(o.x+x,o.z+z,w/2,d/2,a,y,y+h,'smooth',{noGrip:true}))
    }
  }
  function draw(T,parent,ground,o){
    if(!ground||!o)return
    const dispose=[],geo=new T.BoxGeometry()
    dispose.push(geo)
    for(const glow of [false,true]){
      const parts=rows.filter(p=>(p.col==='glow')===glow)
      if(!parts.length)continue
      const mat=glow?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
      const mesh=new T.InstancedMesh(geo,mat,parts.length),pose=new T.Object3D()
      parts.forEach((r,i)=>{
        pose.position.set(r.x,ground(...r.base)+.082+r.h,r.z)
        pose.rotation.set(0,r.yaw,r.roll,'YXZ');pose.scale.set(r.w,r.t,r.l);pose.updateMatrix()
        mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(glow?'#ffe1a4':r.col))
      })
      mesh.userData.lightSource=glow;parent.add(mesh);dispose.push(mesh,mat)
    }
    for(const [x,z] of lit){
      const lamp=new T.PointLight(0xffd996,10,6,2)
      lamp.position.set(x,ground(x,z)+3.51,z);parent.add(lamp)
    }
    for(const [x,z,a] of seating)addBench(parent,new T.Matrix4().makeRotationY(a)
      .scale(new T.Vector3(.22,1,1)).setPosition(x,ground(x,z)+.082,z),o)
    // Flush sampietrini finish on the existing .082 road ribbon.
    // Adjacent sections share each cross-section. Leave navigation alone.
    const pos=[],uv=[],idx=[]
    let dist=0
    for(let i=0;i<route.length;i++){
      const [x,z,w]=route[i],prev=route[Math.max(0,i-1)],next=route[Math.min(route.length-1,i+1)]
      const a=Math.atan2(next[1]-prev[1],next[0]-prev[0])
      const len=Math.hypot(x-prev[0],z-prev[1]),n=Math.max(1,Math.ceil(len/.65))
      const before=route[Math.max(0,i-2)],b=Math.atan2(z-before[1],x-before[0])
      for(let j=1;j<=n;j++){
        const t=j/n
        for(let k=-3;k<=3;k++){
          const s=k/6
          const [p,q]=at(prev[0]+t*(x-prev[0])-s*((1-t)*prev[2]*Math.sin(b)+t*w*Math.sin(a)),
            prev[1]+t*(z-prev[1])+s*((1-t)*prev[2]*Math.cos(b)+t*w*Math.cos(a)))
          const m=pos.length/3
          pos.push(p,ground(p,q)+.087,q);uv.push(s*((1-t)*prev[2]+t*w),dist+t*len)
          if(m>=7&&k> -3)idx.push(m-8,m-7,m,m-8,m,m-1)
        }
      }
      dist+=len
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    const mat=new T.MeshLambertMaterial({color:'#827c77',polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec2 lane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlane=uv;')
      s.fragmentShader='varying vec2 lane;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=lane*7.5;
        vec2 aa=fwidth(p);
        p.x+=mod(floor(p.y+.5),2.)*.5;
        vec2 seam=smoothstep(vec2(.014),aa+.046,abs(fract(p)-.5));
        float grain=fract(sin(dot(floor(p+.5),vec2(39.1,78.2)))*753.1);
        diffuseColor.rgb*=mix(.73+.22*min(seam.x,seam.y)+.16*grain,1.,smoothstep(.2,.9,max(aa.x,aa.y)));`)
    }
    parent.add(new T.Mesh(g,mat));dispose.push(g,mat)
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release);for(const p of dispose)p.dispose()
    })
  }
  return {draw,contacts,blocked}
}

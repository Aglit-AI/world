// Via6, 2121 Sixth Avenue. OSM 241729443, 488730930 and 488730931.
// https://hewittseattle.com/project/via6/ and https://www.gglo.com/project/via6/
// Two distinct footprints above one podium. The surveyed podium roof is ~55 m,
// tower decks ~108 m and service cores ~115 m in the 2021 point cloud.
import {install} from '../../worlds/earth/regions/us/seattle/seattleFronts.js'

import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'

// Commercial Brokers Association Via6 v14 (Jan 2025), pp 2,4. Only the
// Sixth Ave common entrance. No access to residences, tenants or garages.
const sheet='https://img-resized-cache.catylist.com/o/OG/media/user_uploads/679969f3ace0647c9f583c24_via6_v14_spreads.pdf#page=4'
export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  const houses=[...new Set([...data.cells.values()].flatMap(cell=>cell.houses))]
  const fresh=houses.filter(h=>!h.campusArt&&!h.profile&&!h.entryId&&!h.entry)
  install({cells:new Map([[key,{houses:fresh}]])},frame,'via6','Via6',[-77,39],[
    ['shops',21.2,7,'#788574',[-108.1,-9.2],[-25.5,63.6],[-47.6,88.1]],
    ['north',74.5,24,'#8e9597',[-124.6,18.1],[-105.3,-3.6],[-81.5,17.3]],
    ['south',74.5,24,'#8e9597',[-71.4,64],[-52.1,42.3],[-28.7,63.2]]
  ],()=>{},{
    north:[[-103,18],10,11,6.6,-.724],south:[[-50,64],10,11,6.6,-.724]
  })
  for(const h of fresh){
    const art=h.campusArt
    if(!['via6-shops','via6-north','via6-south'].includes(art?.id))continue
    const ring=h.rim[0],pod=art.id==='via6-shops'
    // Retain the measured roof callback and all original pin guards.
    const site=h.campusArt={id:art.id,components:art.components,roof:art.roof,
      edgeHall:true,wall(){},drawElevation(b,kit){
        if(kit.i===0)skin(b,kit,site,ring,pod)
        return true
      }}
    if(!pod)continue
    const [cx,cz]=frame.position(47.6157,-122.3395),m=frame.span/1648.9
    const i=ring.findIndex(([x,z])=>Math.hypot(x-cx+108.1*m,z-cz+9.2*m)<.93)
    if(i<0)continue
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    if(Math.hypot(u-cx+25.5*m,v-cz-63.6*m)>.93)continue
    foyer(h,site,i,x,z,u,v)
  }
}

const ink='#293940',wood='#a36540',chalk='#e2dfd4'
function skin(b,{parent,T,box,tri,base},site,ring,pod){
  const h=b.height,high=pod?5.3:21.2,rows=pod?5:17,step=(h-high)/rows
  const trim=site.id==='via6-north'?'#d7aa50':'#d2d1c3'
  const panes=[]
  // Keep daylight through the curtain wall. Horizontal decks terminate at
  // the mapped perimeter. Private floors carry no destinations or plans.
  const faces=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])
  for(let f=0;f<rows;f++){
    if(!pod&&!f)continue // shared podium roof already caps this level
    const Y=base+high+step*f
    for(const face of faces){
      const [a,b,c]=face.map(i=>[ring[i][0],Y,ring[i][1]])
      tri(a,c,b,'#8b8780')
      tri(a.map((n,i)=>i===1?n-.16:n),b.map((n,i)=>i===1?n-.16:n),c.map((n,i)=>i===1?n-.16:n),'#b6afa3')
    }
  }
  for(const [i,[x,z]] of ring.entries()){
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z)
    if(l<.01)continue
    const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
    function bar(a,y,w,t,d,color,out=0){
      const X=x+a*dx+out*dz,Z=z+a*dz-out*dx
      if(color==='glass')panes.push([X,base+y,Z,w,t,d,yaw])
      else box(X,base+y,Z,w,t,d,yaw,color,
        Math.min(w,t,d)<.2&&(t>1.5||w>1.5||color===ink)?'windowFrame':undefined)
    }
    if(pod){
      const a=site.edge===i?site.along:null
      const sections=a==null?[[0,l]]:[[0,a-site.R],[a-site.L,l]]
      for(const [start,end] of sections){
        const len=end-start,mid=(start+end)/2,count=Math.ceil(len/2.7),w=len/count
        bar(mid,-2.5,len,5,.24,ink)
        bar(mid,4.97,len,.66,.26,ink)
        bar(mid,4.27,len,.18,2.1,'#4d4640',.86)
        bar(mid,4.44,len,.12,2.1,'#809597',.86)
        for(let j=0;j<count;j++){
          const a=start+j*w
          bar(a+.09,2.32,.18,4.64,.36,'#594b3f',.05)
          bar(a+(w+.18)/2,2.32,w-.18,4.64,.06,'glass')
          bar(a+w/2,3.32,w,.09,.22,ink)
          if(!(j%3))bar(a+.09,4.08,.17,.32,2.12,ink,.9)
        }
      }
    }
    const bays=Math.max(1,Math.round(l/2.68)),w=l/bays
    for(let n=0;n<bays;n++){
      const a=(n+.5)*w
      const stripe=pod?n%11===1:(dx>.6&&dz>.5&&n===0||i===2||i===6)
      bar(n*w+.055,(high+h)/2,.11,h-high,.26,ink)
      if(stripe)bar(a+.055,(high+h)/2,w-.11,h-high,.16,trim,.04)
      else{
        bar(a+.055,(high+h)/2,.057,h-high,.19,ink)
        for(const k of [-1,1])bar(a+.055+k*(w-.053)/4,(high+h)/2,(w-.167)/2,h-high,.052,'glass')
      }
    }
    for(let f=0;f<rows;f++){
      const y=high+step*f
      bar(l/2,y+.21,l,.74,.31,pod?'#888b85':'#37434a',.1)
      bar(l/2,y+.615,l,.07,.37,'#bac2be',.12)
      if(!pod&&l>4&&l<7.5){
        bar(l/2,y+.12,l,.24,1.12,'#a6a69e',.52)
        bar(l/2,y+.72,l,.94,.09,'glass',1.02)
        bar(l/2,y+1.23,l,.075,.13,ink,1.02)
        for(const d of [.08,l-.08])bar(d,y+.71,.08,1.07,1.04,ink,.52)
      }
    }
    bar(l/2,h-.2,l,.4,.48,pod?'#b3b1a7':trim)
  }
  const geo=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({color:pod?0x84a5ae:0x54778d,
    transparent:true,opacity:pod ? .29 : .46,depthWrite:false,roughness:.19,metalness:.12})
  const batch=new T.InstancedMesh(geo,mat,panes.length),M=new T.Matrix4(),size=new T.Vector3()
  panes.forEach(([x,y,z,w,h,d,a],i)=>batch.setMatrixAt(i,M.makeRotationY(a).scale(size.set(w,h,d)).setPosition(x,y,z)))
  batch.userData={componentId:site.id+'-glazing',glass:true,glazing:{kind:'clear',collision:'fixed',transmission:1-mat.opacity}}
  parent.add(batch)
  parent.addEventListener('removed',function release(){
    parent.removeEventListener('removed',release);batch.dispose();geo.dispose();mat.dispose()
  })
}

function foyer(h,site,edge,a,b,u,v){
  const id=site.id,l=Math.hypot(u-a,v-b),along=.493*l
  const c=(a-u)/l,s=(v-b)/l,yaw=Math.atan2(s,c)
  const ox=a-c*along,oz=b+s*along
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const L=-2.1,R=3,D=7.4,H=4.8,S=-1.45,W=1.1,mid=(L+R)/2
  const [dx,dz]=world(0,S)
  const door=h.anchor={id:id+'-street',x:dx,z:dz,normal:yaw,primary:true,width:W,length:W,floorId:'G',thresholdDepth:1.45}
  const name='Sixth Avenue · Via6',seat=[.78,-6.69,2.78,.58]
  const plan={building:id,id:'G',floorLabel:'G',revision:2,y:0,partial:true,estimated:true,trainingEligible:false,
    source:sheet,mapOrigin:'generated-collision',rooms:[{id:'foyer',kind:'hall',name,x:L,z:-D,w:R-L,d:D+S}],
    doors:[[0,S,W,0]],doorIds:[door.id],windows:[],glazingLines:[],links:[],footprints:[],furniture:[seat,[-1.5,-4.43,.84,2.15]],
    features:[{id:door.id,kind:'exit',name:'Sixth Avenue',x:0,z:S,outdoors:true,publicEntry:true,to:[]},
      {id:id+'-seat',kind:'seat',name:'Bench',x:seat[0],z:seat[1]+1.05,to:[]},
      {id:id+'-desk',kind:'service',name:'Reception',x:-.38,z:-4.43,to:[]}]}
  const plans=[plan],pieces=[],obstacles=[],lights=[]
  function part(x,z,w,d,y,t,color,kind='wall'){
    pieces.push({x,z,w,d,y,t,color,kind})
    if(kind==='wall'&&y<2&&y+t>0)obstacles.push([x,y,z,w,t,d])
  }
  const detail=(...args)=>part(...args,false)
  part(mid,-D/2,R-L,D,-.18,.18,'#98948b','roof')
  part(mid,-D/2,R-L,D,H,.18,wood,'roof')
  // Limit of this partial model, before the turn and stair.
  part(mid,-D,R-L,.16,0,H,ink)
  part(L,-D/2,.16,D,0,H,'#5a5650')
  // Unit 1 steel and glass boundary, stopping before the curved return.
  part(R,S/2,.16,-S,0,H,ink)
  part(R,(S-D)/2,.055,D+S,0,H,'glass')
  plan.glazingLines.push([R,S,R,-D])
  for(let j=0;j<=4;j++)detail(R,S-j*(D+S)/4,.13,.065,0,H,ink)
  for(const [lo,hi] of [[L+.08,-W/2-.045],[W/2+.045,R-.08]]){
    const n=Math.ceil((hi-lo)/1.5),w=(hi-lo)/n
    for(let j=0;j<n;j++){
      const x=lo+w*j
      part(x+w/2,S,w-.09,.05,0,H,'glass')
      plan.glazingLines.push([x+.045,S,x+w-.045,S])
    }
    for(let j=0;j<=n;j++)part(lo+j*w,S,.09,.145,0,H,ink)
  }
  part(0,S,W,.05,2.85,H-2.85,'glass')
  part(mid,S,R-L,.18,2.76,.09,ink)
  part(mid,0,R-L,.25,4.98,.32,ink,false)
  part(mid,1.025,R-L,2.05,3.65,.16,'#504942','roof')
  for(let j=0;j<19;j++)detail(L+.21+j*.26,-D+.11,.225,.055,0,H,j%3?wood:'#bd8053')
  for(let j=1;j<30;j++)detail(mid,-j*.245,R-L-.16,.011,H-.012,.012,'#573826')
  for(const x of [-.96,1.7])for(const z of [-.68,-2.54,-4.45,-6.4])lights.push([x,H-.055,z])
  for(let j=1;j<8;j++)detail(mid,-j*.91,R-L-.16,.009,.001,.002,'#746e66')
  for(let j=1;j<5;j++)detail(L+j*1.02,-D/2,.009,D,.001,.002,'#746e66')
  // Retain the previous service and seating functions off the centreline.
  part(-1.5,-4.43,.84,2.15,0,1.01,wood)
  part(-1.5,-4.43,.84,2.15,1.01,.065,chalk)
  for(let n=0;n<15;n++)detail(-1.071,-5.4+n*.14,.018,.026,.08,.86,'#693e2d')
  detail(-1.57,-4.43,.08,.52,1.075,.34,ink)
  part(...seat,0,.52,'#60584b')
  detail(seat[0],seat[1]+.30,seat[2],.02,.39,.11,wood)
  // Match the stained wood ceiling and transverse seams in the common area.
  for(let j=0;j<3;j++)detail(mid,-1.52-j*2.18,R-L-.16,.085,H-.096,.08,'#744834')
  const lamps=lights.map((position,i)=>({id:id+'-lamp-'+i,glass:false,lightSource:true,
    light:{position,kind:'lamp',floorId:'G',groupId:id,control:'always',color:'#ffe5c5'}}))
  let origin,base,ground,leaf,hit,angle=0,last=0,toe
  // Hinge at the outward stile corner. Three mm each side leaves
  // room for the diagonal at the latch. One pose for all consumers.
  const width=W-.006,P=width/2,Q=.037
  const row=[0,0,S,width,2.74,2*Q],moving=[...obstacles,row]
  function pose(){
    const C=Math.cos(angle),A=Math.sin(angle),x=P*(1-C)-Q*A,z=S+Q*(1-C)+P*A
    row[0]=x;row[2]=z;row[3]=width*C+2*Q*A;row[5]=width*A+2*Q*C
    if(leaf){leaf.position.set(x,0,z);leaf.rotation.y=angle}
    if(hit&&origin){
      const [X,Z]=world(x,z)
      Object.assign(hit,{x:X+origin.x,z:Z+origin.z,c:Math.cos(yaw+angle),s:Math.sin(yaw+angle)})
    }
  }
  function clearance(x,z,t){
    const C=Math.cos(t),A=Math.sin(t),u=(x-P)*C-(z-S-Q)*A
    return Math.hypot(Math.max(0,u,-width-u),Math.max(0,Math.abs((x-P)*A+(z-S-Q)*C+Q)-Q))
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p||!hit)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),y=p.y-origin.y-base
    const now=performance.now(),dt=Math.min(.08,(now-last)/1000);last=now
    const r=G.player.shape?.r??.4,over=y<2.74&&y+(G.player.shape?.h??1.85)>0
    const target=over&&Math.abs(x)<2.1&&Math.abs(z-S)<4?Math.PI/2:0
    const delta=Math.max(-4*dt,Math.min(4*dt,target-angle))
    if(!delta)return
    const count=Math.ceil(Math.abs(delta)/.02),step=delta/count
    for(let j=0;j<count;j++){
      if(over&&clearance(x,z,angle+step/2)<r+Math.hypot(width,2*Q)*Math.abs(step)/2)break
      angle+=step
    }
    angle=Math.min(Math.PI/2,Math.max(0,angle));pose()
  }
  Object.assign(site,{edge,along,L,R,door,entryId:door.id,plans,approach:5,tickEntry:update,
    components:[...site.components,...lamps],splitContact:i=>i===edge,
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(z>0||z< -34||x<along-l||x>along)return false
      let inside=false
      const ring=h.rim[0]
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,b]=ring[i],[u,v]=ring[j]
        if((b>Z)!==(v>Z)&&X<a+(u-a)*(Z-b)/(v-b))inside=!inside
      }
      if(!inside)return false
      if(x<L||x>R||z< -D)return true
      update()
      return clearance(x,z,angle)<.001||obstacles.some(([a,y,b,w,t,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    walkAt(X,Z){
      if(base==null)return
      const [x,z]=local(X,Z)
      if(x>=L&&x<=R&&z<=0&&z>=-D)return base
      if(Math.abs(x)<=1.55&&z>=0&&z<=2.5)return base+(toe-base)*z/2.5
    },
    mapAt(X,Z,y){
      const [x,z]=local(X,Z)
      if(base==null||x<L||x>R||z>=S||z< -D)return
      const feet=y+ground(dx,dz)-base
      if(feet<-.45||feet>=H)return
      return {building:id,name:h.name,id:'G',room:name,x,z,plans,planAngle:-yaw,obstacles:moving,reviewObstacles:site.reviewObstacles,
        outline:true,partial:true,estimated:true,trainingEligible:false}
    },

    reviewObstacles(){return hit&&leaf?[...obstacles,[P-Q,0,S+Q+P,2*Q,2.74,width]]:moving},
    interior(b,{ground:sample,offset,store,solid,tri,box,parent,T}){
      ground=sample
      base=ground(dx,dz)+.045
      for(const x of [L,-1,0,1,R])for(const z of [0,S,-3,-5,-D])
        base=Math.max(base,ground(...world(x,z))+.035)
      toe=ground(...world(0,2.5))+.02
      const prior=b.doors.find(d=>d.id===door.id)
      if(prior)Object.assign(prior,door,{y:base})
      else b.doors.push({...door,y:base})
      origin=offset;hit=null
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=yaw;parent.add(root)
      const release=bindVisitSlab(sample,parent,[ox,oz,c,s],[[L,R,0,D]])
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:mid,z:-D/2,w:R-L,t:D,bottom:-.2,top:H+.18},
        {x:mid,z:1.025,w:R-L,t:2.05,bottom:-.2,top:3.81}])
      const geo=new T.BoxGeometry(),glass=new T.MeshStandardMaterial({color:0xa3c2cc,transparent:true,opacity:.19,depthWrite:false,roughness:.14})
      const metal=new T.MeshStandardMaterial({color:0x374246,metalness:.48,roughness:.3})
      const glow=new T.MeshBasicMaterial({color:0xffebc9})
      function mesh(group,m,x,y,z,w,t,d){
        const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);obj.scale.set(w,t,d);group.add(obj)
        if(m===glass)obj.userData={componentId:id+'-glazing',glass:true,
          glazing:{kind:'clear',collision:group===root?'fixed':'moving',transmission:.81}}
        return obj
      }
      function contact(x,z,w,d,y,t,kind,extra={}){
        if(!store||!offset)return
        const [X,Z]=world(x,z),Y=offset.y+base+y
        return store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,yaw,Y,Y+t,kind,{noGrip:true,...extra}))
      }
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        if(p.color==='glass')mesh(root,glass,p.x,p.y+p.t/2,p.z,p.w,p.t,p.d)
        else box(x,base+p.y+p.t/2,z,p.w,p.t,p.d,yaw,p.color,
          p.color===ink&&p.t>=H?'windowFrame':undefined)
        if(p.kind)contact(p.x,p.z,p.w,p.d,p.y,p.t,p.kind)
      }
      for(const [lo,hi] of [[along-l,L],[R,along]])contact((lo+hi)/2,0,hi-lo,.22,-5,26.2,'wall')
      contact(mid,0,R-L,.22,4.98,16.22,'wall')
      const pt=(x,z,y)=>{const [a,b]=world(x,z);return [a,y,b]}
      const A=pt(-1.55,0,base),B=pt(1.55,0,base),C=pt(-1.55,2.5,toe),D1=pt(1.55,2.5,toe)
      tri(A,C,B,'#aca99f');tri(B,C,D1,'#aca99f')
      const low=Math.min(base,toe),high=Math.max(base,toe)
      contact(0,1.25,3.1,2.5,low-base-.16,high-low+.16,'roof',{
        sampleTop(X,Z){return offset.y+base+(toe-base)*Math.max(0,Math.min(1,local(X-offset.x,Z-offset.z)[1]/2.5))}})
      leaf=new T.Group();root.add(leaf)
      const mounted=leaf
      mesh(leaf,glass,0,1.37,0,width-.11,2.56,.042).onBeforeRender=update
      for(const k of [-1,1]){
        mesh(leaf,metal,k*(width-.055)/2,1.37,0,.055,2.74,2*Q)
        mesh(leaf,metal,0,1.37+k*1.325,0,width-.11,.09,2*Q)
      }
      hit=contact(P,S+Q,width,2*Q,0,2.74,'smooth',{sweepRadius:1.4})
      const p=G.player?.pos
      if(hit&&p&&p.y<offset.y+base+2.74&&p.y+(G.player.shape?.h??1.85)>offset.y+base){
        const [x,z]=local(p.x-offset.x,p.z-offset.z),r=G.player.shape?.r??.4
        if(clearance(x,z,angle)<r){
          const safe=[Math.PI/2,0].find(t=>clearance(x,z,t)>=r)
          if(safe!==undefined)angle=safe
        }
      }
      last=performance.now();pose()
      lights.forEach(([x,y,z],i)=>{
        mesh(root,glow,x,y,z,.18,.11,.18).userData={componentId:lamps[i].id,lightSource:true}
      })
      const lamp=new T.PointLight(0xffe4be,26,8,1.8)
      lamp.position.set(.5,3.94,-4);root.add(lamp)
      if(offset){
        const [X,Z]=world(seat[0],seat[1]),matrix=new T.Matrix4().makeRotationY(yaw)
        matrix.setPosition(X,base,Z)
        addBench(parent,matrix,offset,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-offset.y-base)>.65)return false
          const [x,z]=local(p.x-offset.x,p.z-offset.z)
          return x>L+.98&&x<R-.15&&z>=seat[1]-.03&&z<S
        }})
      }
      parent.addEventListener('removed',function remove(){
        parent.removeEventListener('removed',remove)
        if(leaf===mounted){leaf=null;hit=null;origin=null}
        rain.delete(root);release?.();geo.dispose();glass.dispose();metal.dispose();glow.dispose()
      })
    }
  })
}

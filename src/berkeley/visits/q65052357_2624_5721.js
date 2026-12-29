// Amazon re:Invent, 2101 Westlake. OSM 584763258 with six visible parts.
// https://www.geekwire.com/2024/portrait-of-tech-and-art-together-emerges-as-seattle-school-makes-its-new-home-in-an-amazon-hq-tower/
// WA_KingCo_1_2021 returns at 42.5, 165, 174, 177.4 and 187 m.
// Setback strips retain independent contacts. Common datum near Westlake.
import {installLifts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {install} from '../seattleFronts.js'

export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  // OFM 20261220: three raised rectangles, NOT the hidden 150 m
  // whole-block outline. Fit through a private view of the installer.
  const houses=[...data.cells.values()].flatMap(c=>c.houses)
  const [ox,oz]=frame.position(47.6157,-122.3395),scale=frame.span/1648.9
  const raised=new Map()
  const view=houses.map(h=>{
    if(h.lift!==14||h.rim?.length!==1||h.rim[0].length!==4||h.authored||
       h.edited||h.profile||h.protected||h.model||h.campusArt||h.part||h.residence)return h
    const rect={137:[35.8,77.2,-106.5,-55.5],132:[30.9,35.8,-101.7,-60.7],
      125:[77.2,81.3,-101.7,-60.3]}[h.height]
    if(!rect)return h
    const [a,b,c,d]=rect
    if(![[a,c],[b,c],[b,d],[a,d]].every(([u,v])=>h.rim[0].some(([x,z])=>
      Math.hypot(x-ox-u*scale,z-oz-v*scale)<.55)))return h
    const proxy={...h,lift:0}
    raised.set(proxy,h)
    return proxy
  })
  const before=new Set(houses.filter(h=>h.campusArt))
  install({cells:new Map([[0,{houses:view}]])},frame,'reinvent','Amazon re:Invent',[80,-80],[
    ['shaft',152.3,37,'#80888f',[77.2,-106.5],[77.2,-55.5],[35.8,-55.5]],
    ['west',149,36,'#70777d',[35.8,-101.7],[35.8,-60.7],[30.9,-60.7],[30.9,-101.7]],
    ['east',140,34,'#70777d',[77.2,-101.7],[81.3,-101.7],[81.3,-60.3],[77.2,-60.3]],
    ['south',17.4,4,'#849080',[37.4,-50.2],[36.6,-55.5],[77.2,-55.5]],
    ['avenue',17.4,4,'#849080',[89.3,-95.7],[92.6,-72.3],[77.2,-55.5]],
    ['plaza',17.4,4,'#849080',[29.3,-58.7],[22.9,-105.3],[40.2,-107.7]]
  ],draw,{shaft:[[48,-75],10,17,9.4,0]})
  for(const [proxy,h] of raised){
    if(proxy.campusArt)Object.assign(h,proxy,{lift:14})
  }
  for(const h of houses){
    if(before.has(h)||!h.campusArt?.id?.startsWith('reinvent-'))continue
    curtain(h)
  }
  offices(houses,before)
}

// Use the installed opening and contacts. Shared foyer clips the incoming
// bars at its own ceiling, including the glass spans marked here.
const lite=Symbol('reinvent glass')
function curtain(h){
  const art=h.campusArt,drawFront=art.drawElevation,door=art.door
  if(door&&art.plans){
    const plan=art.plans[0],inside=art.interior
    plan.revision=2
    const yaw=door.normal,c=Math.cos(yaw),s=Math.sin(yaw)
    function ink(x,z,w,d){
      plan.footprints.push({kind:'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
        .map(([a,b])=>[x+a*w/2,z+b*d/2])})
    }
    ink(0,-2.72,4.08,.83)
    for(const k of [-1,1]){
      ink(k*5.7,-1.924,2.7,.75)
      ink(k*7.44,-.8,.66,.66)
      plan.windows.push([k*4.75,0,6.5,0])
    }
    art.interior=(b,ctx)=>{
      const {solid,parent,T,offset,store}=ctx
      // Keep the sliding track at +.24 clear of both fixed jambs.
      inside(b,{...ctx,solid:(x,z,w,d,...args)=>{
        if(Math.abs(w-.06)<1e-6&&Math.abs(d-.175)<1e-6)
          return solid(x-s*.07,z-c*.07,w,.10,...args)
        return solid(x,z,w,d,...args)
      }})
      if(!store)return
      const Y=b.doors.find(d=>d.id===door.id)?.y
      if(!Number.isFinite(Y))return
      const room={get inside(){
        const p=G.player?.pos
        if(!p)return false
        const x=p.x-offset.x-door.x,z=p.z-offset.z-door.z
        return Math.abs(c*x-s*z)<7.91&&s*x+c*z<-.15&&s*x+c*z> -3.6&&Math.abs(p.y-offset.y-Y)<1
      }}
      for(const k of [-1,1]){
        const x=5.7*k,z=-1.86
        const mat=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(.86,.45/.52,1))
        mat.setPosition(door.x+x*c+z*s,Y,door.z-x*s+z*c)
        addBench(parent,mat,offset,room)
      }
    }
  }
  art.drawElevation=(b,kit)=>{
    const {T,parent,box}=kit,panels=[]
    function pane(x,y,z,w,t,yaw){
      if(w>.01&&t>.01)panels.push([x,y,z,w,t,yaw])
    }
    const ok=drawFront(b,{...kit,box(x,y,z,w,t,d,yaw,color,...rest){
      if(color===lite){
        if(kit.i===art.officeReturn){
          const lo=Math.max(kit.base+4.8,y-t/2),hi=y+t/2
          if(hi>lo)pane(x,(lo+hi)/2,z,w,hi-lo,yaw)
          return
        }
        return pane(x,y,z,w,t,yaw)
      }
      if(door&&color==='#284451'&&Math.abs(t-9.8)<.001){
        const floor=y+.1,k=Math.sign((x-door.x)*Math.cos(yaw)-(z-door.z)*Math.sin(yaw))
        const span=Math.min(6.5,w),tail=w-span
        const along=(a,H,Y,W,D,col)=>box(x+a*Math.cos(yaw),floor+Y,z-a*Math.sin(yaw),W,H,D,yaw,col)
        if(tail>.01){
          const q=k*span/2
          along(q,5.12,-2.44,tail,d,'#303c40')
          pane(x+q*Math.cos(yaw),floor+2.46,z-q*Math.sin(yaw),tail,4.68,yaw)
        }
        const a=-k*tail/2
        along(a,5.12,-2.44,span,d,'#303c40')
        pane(x+a*Math.cos(yaw),floor+2.46,z-a*Math.sin(yaw),span,4.68,yaw)
        along(a,.10,3.23,span,.15,'#66787c')
        for(let j=1;j<=4;j++)along(a+k*(j*span/4-span/2),4.68,2.46,.065,.14,'#a3abad')
        return
      }
      if(door&&color==='#27383c'&&d===.29&&w===3){
        pane(x,y,z,w,t,yaw)
        return box(x,y,z,.065,t,.12,yaw,'#9baaad')
      }
      if(door&&d===.35&&w===.12&&t===3.25)
        return box(x-.07*Math.sin(yaw),y,z-.07*Math.cos(yaw),w,t,.2,yaw,color)
      if(door&&d===.19&&t===6&&color==='#27383c'){
        const a=Math.abs((x-door.x)*Math.cos(yaw)-(z-door.z)*Math.sin(yaw))
        if(a<8)return
      }
      box(x,y,z,w,t,d,yaw,color,...rest)
    }})
    if(!panels.length)return ok
    const geo=new T.PlaneGeometry(1,1)
    const mat=new T.MeshStandardMaterial({color:door?0x92b4bf:0x51798b,roughness:.24,
      metalness:.18,transparent:true,opacity:door ? .32 : .62,depthWrite:false,side:T.DoubleSide})
    const mesh=new T.InstancedMesh(geo,mat,panels.length)
    const m=new T.Matrix4(),v=new T.Vector3()
    panels.forEach(([x,y,z,w,t,a],i)=>{
      m.makeRotationY(a).scale(v.set(w,t,1)).setPosition(x,y,z)
      mesh.setMatrixAt(i,m)
    })
    mesh.userData.glazing={kind:'clear',collision:'fixed',transmission:1-mat.opacity}
    parent.add(mesh)
    parent.addEventListener('removed',function dispose(){
      parent.removeEventListener('removed',dispose)
      mesh.dispose();geo.dispose();mat.dispose()
    })
    return ok
  }
}

function draw({key,l,bar,levels,height,i,dz,base,top}){
  const h=top-base
  const raised=height-h>10
  if(raised)levels-=3
  const podium=levels===4,frame='#242f38'
  const count=Math.max(1,Math.round(l/(podium?2.45:1.86))),w=l/count
  const copper=['#955447','#c68261','#834735','#c26949','#a75e46']
  if(!raised)bar(l/2,-2.94,l,6.12,.32,frame)
  else bar(l/2,.09,l,.18,.32,frame)
  // Recessed slab edges give depth through the curtain. No inferred offices.
  const bands=podium?[5.45,11.45,15.2]:Array.from({length:levels-1},(_,j)=>5+(h-5)*j/(levels-1))
  for(const y of bands){
    bar(l/2,y,l,.19,1.18,'#687477',-.66)
    bar(l/2,y-.115,l,.04,1.02,'#bbc0ba',-.67)
  }
  for(let n=0;n<count;n++){
    const a=(n+.5)*w,k=n*13+i*7
    const sill=raised ? .18 : .12
    bar(a,(h+sill)/2,w,h-sill,.04,lite)
    bar(n*w,h/2,.078,h,.34,podium?'#c2c5bf':frame,.05)
    if(podium){
      bar(a,3.2,w,.09,.16,'#a1a8a6',.04)
      bar(n*w,2.73,.16,5.46,.22,'#c2c5bf',.29)
      // The irregular skirt is divided by pale slanting blades.
      if(l>6&&n%2===0){
        for(let j=0;j<2;j++){
          const d=j?-.55:.55
          for(let t=0;t<10;t++)
            bar(a+d*(t/10-.5),5.6+(t+.5)*.58,.14,.61,.45,'#c7c7bf',.32)
        }
      }
    }else{
      const side=key!=='shaft'
      if(l<6||side&&(key==='east'?dz<0:dz>0))continue
      for(let row=0;row<levels-1;){
        const run=Math.min(2+((k+row*3)%6),levels-1-row)
        const rise=(h-5)/(levels-1)
        bar(n*w,5+rise*(row+run*.5),.21,run*rise-.15,.35,
          (row+k)%5?copper[(k+row)%5]:frame,.22)
        row+=run
      }
    }
  }
  if(podium){
    bar(l/2,4.98,l,.25,2.05,frame,.82)
    bar(l/2,5.14,l,.085,1.94,'#7f9b9f',.83)
    for(let n=0;n<count;n++)bar((n+.5)*w,4.79,.13,.22,2.1,frame,.85)
    for(const y of [3.6,5.45,11.45,15.2,17.24])bar(l/2,y,l,.26,.44,frame,.12)
  }else{
    for(let f=1;f<levels;f++)
      bar(l/2,5+(h-5)*(f-1)/(levels-1),l,.34,.26,'#1c303f',.03)
    bar(l/2,h-.32,l,.64,.43,'#424b51')
  }
}

// Seattle DRB 3013153, sheets 37–39. Game circulation, not surveyed
// tenancy. One mounted shaft and no flight-only interior replacement.
function offices(houses,owned){
  const find=k=>houses.find(h=>!owned.has(h)&&h.campusArt?.id==='reinvent-'+k)
  const foyer=find('plaza'),tower=find('shaft')
  if(!foyer?.campusArt.door||!tower||tower.lift!==14)return
  const A=foyer.campusArt,B=tower.campusArt,D=A.door,c=Math.cos(D.normal),s=Math.sin(D.normal)
  const ring=tower.rim[0],X=ring.reduce((v,p)=>v+p[0]/4,0),Z=ring.reduce((v,p)=>v+p[1]/4,0)
  const W=Math.abs(ring[0][0]-X),L=Math.abs(ring[0][1]-Z)
  if(W<20||W>21||L<25||L>26||s>-.95)return
  const P=(u,v)=>[D.x-X+c*u+s*v,D.z-Z-s*u+c*v]
  const uv=(x,z)=>[(x+X-D.x)*c-(z+Z-D.z)*s,(x+X-D.x)*s+(z+Z-D.z)*c]
  const end=(u,x)=>(x+X-D.x-c*u)/s
  const link=(x,z)=>{
    const [u,v]=uv(x,z)
    return u>2.12&&u<4.32&&v<=-3.69&&x<=-W+.01
  }
  const rim=foyer.rim[0],edge=rim.findIndex(([x,z],i)=>{
    const [u,v]=rim[(i+1)%rim.length]
    return Math.abs(x-X+25.6)<.65&&Math.abs(x-u)<.1&&Math.abs(v-z)>39
  })
  if(edge<0)return
  const wx=rim[edge][0]-X,at=u=>P(u,end(u,wx))[1]
  const left=at(2.06),right=at(4.38)
  if(!(right>left&&right-left<2.6))return
  const old={...A},front=old.plans[0]
  // sharedFront clears its own fixed pane scratch list on draw.
  front.glazingLines=[[-8,0,-1.5,0],[1.5,0,8,0]]
  const jambs=[[-2.94,10.12],[6.16,3.68]]
  let state
  A.splitContact=(i,wall)=>{
    if(i!==edge)return old.splitContact(i,wall)
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
    wall(x,z,x,Z+(z<v?left:right))
    wall(u,Z+(z<v?right:left),u,v)
    return true
  }
  A.interior=(b,ctx)=>old.interior(b,{...ctx,store:ctx.store&&{add(item){
    if(item)return ctx.store.add(item)
  }},solid(x,z,w,d,yaw,...rest){
    if(w===8&&d===.1){
      for(const [u,width] of jambs)ctx.store.add(ctx.solid(x+u*c,z-u*s,width/2,d,yaw,...rest))
      return
    }
    return ctx.solid(x,z,w,d,yaw,...rest)
  }})
  A.drawElevation=(b,k)=>{
    if(k.i===edge){
      const y=k.base+4.8
      const a=Math.min(k.z,k.v),d=Math.max(k.z,k.v)
      for(const [lo,hi] of [[a,Z+left],[Z+right,d]])
        k.box(k.x,y-4.9,(lo+hi)/2,.17,9.8,hi-lo,0,'#5e6664')
      return old.drawElevation(b,{...k,box(x,h,z,w,t,...args){
        const low=Math.max(y,h-t/2),top=h+t/2
        if(top>low)k.box(x,(top+low)/2,z,w,top-low,...args)
      }})
    }
    return old.drawElevation(b,{...k,box(x,y,z,w,t,d,a,...args){
      if(w===16&&d===.2&&t===4.8){
        for(const [u,width] of jambs)k.box(x+u*c,y,z-u*s,width,t,d,a,...args)
        return
      }
      const u=(x-D.x)*c-(z-D.z)*s
      if(w===.28&&d===.12&&u>1.98&&u<4.46)return
      k.box(x,y,z,w,t,d,a,...args)
    }})
  }
  const ID=i=>i?'F'+(i+1):'G'
  const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
  const envelope=(x,z)=>Math.abs(x)<=W&&Math.abs(z)<=L
  const tier=(y,H)=>Math.max(0,Math.min(36,y<H[3]?y<H[1]?0:y<H[2]?1:2:y<H[4]?3:4+Math.floor((y-H[4])/(H[5]-H[4])+1e-6)))
  function surface(q,x,z,y){
    const h=q.H,car=q.car.surface(x,z,undefined,y)
    if(car!=null)return car
    if(Math.abs(x)<1.5&&z<0&&z> -2.55)return
    if(x>=-8&&x<=-4&&z<0&&z>=-7){
      const t=z<=-5?.5:x< -6?-z/10:1+z/10
      let i=tier(y+.05,h)
      if(i>0&&Math.abs(y-h[i-1]-(h[i]-h[i-1])*t)<Math.abs(y-h[i]-(h[i+1]-h[i])*t))i--
      if(i>=36)return
      return h[i]+(h[i+1]-h[i])*t
    }
    return h[tier(y+.3,h)]
  }
  const feet=q=>G.player.pos.y-q.Y
  A.tickEntry=(u,v)=>{
    old.tickEntry(u,v)
    const q=state
    if(q&&G.player){
      q.car.tick(u-X,v-Z,feet(q),Math.abs(u-X)<3&&Math.abs(v-Z)<4)
      q.gauge?.update()
    }
  }
  A.walkAt=(u,v)=>{
    const q=state,x=u-X,z=v-Z
    if(q&&envelope(x,z)&&G.player){
      const y=feet(q)
      if(y>=-.75&&y<q.H[37]-.5){
        const f=surface(q,x,z,y)
        if(f!=null)return q.base+f
      }
      return
    }
    if(q&&link(x,z))return q.base
    return old.walkAt(u,v)
  }
  A.blockedAt=(u,v)=>link(u-X,v-Z)?false:envelope(u-X,v-Z)?false:old.blockedAt(u,v)
  A.officeReturn=edge
  A.mapAt=(u,v,y)=>{
    const q=state,x=u-X,z=v-Z
    if(!q)return old.mapAt(u,v,y)
    const inside=envelope(x,z),lobby=!inside&&old.mapAt(u,v,y)
    if(!inside&&!lobby&&!link(x,z))return
    const t=y-.08
    if(t<-.45||t>=q.H[37]||!inside&&t>4.8)return
    const ride=q.car.ridingFrom(x,z),i=ride?ride.index:tier(t+.22,q.H)
    const p=q.plans[i]
    const room=lobby?lobby.room:!i&&x>8&&x<16&&z> -4&&z<0?'Lounge':x>4&&x<8&&z<0&&z> -4?'Restroom':x>=-8&&x<=-4&&z<0&&z>=-7?'Stairs':i?'Office':'Lobby'
    return {building:A.id,name:foyer.name,id:p.id,x,z,plans:q.plans,room,obstacles:q.obstacles,
      liftStops:q.stops,planAngle:0,outline:true,partial:true,estimated:true,trainingEligible:false}
  }
  B.interior=(b,{T,parent,ground,store,offset,solid,tri})=>{
    if(!store)return
    const base=ground(D.x,D.z)+.08,Y=offset.y+base,delta=b.base-base
    const H=[0,Math.max(5.25,(delta+5)*.28),Math.max(8.6,(delta+5)*.515),delta+.08]
    for(let i=0;i<=33;i++)H.push(delta+5+(b.eave-b.base-5)*i/33)
    const root=new T.Group()
    root.position.set(X,base,Z);parent.add(root)
    const parts=[],plans=[]
    const hit=(x,y,z,w,h,d,a=0,opts={})=>store.add(solid(offset.x+X+x,offset.z+Z+z,w/2,d/2,a,Y+y,Y+y+h,'smooth',{noGrip:true,...opts}))
    const box=(x,y,z,w,h,d,color,a=0)=>parts.push([x,y,z,w,h,d,color,a])
    const wall=(x,y,z,w,h,d,color,a=0)=>{
      box(x,y+h/2,z,w,h,d,color,a)
      hit(x,y,z,w,h,d,a)
    }
    const ivory=0xe1ddd3,oak=0xab7852,metal=0x34444b,teal=0x376666
    // N12 shows 1 at the street. Keep the canonical G ID on the map.
    const bank={id:A.id+'-office',name:'re:Invent',xs:[0],dir:1,z:0,
      levels:H.slice(0,37).map((_,i)=>ID(i)),
      labels:Object.fromEntries(H.slice(0,37).map((_,i)=>[ID(i),i?String(i+1):'1 · Lobby'])),
      rideStatus(y,from,to,label){
        return 're:Invent  '+(to.y>y?'↑ ':to.y<y?'↓ ':'')+label
      }}
    const low=P(2.12,-3.7),high=P(4.32,-3.7)
    const aperture=[low,high,[-W,P(4.32,end(4.32,-W))[1]],[-W,P(2.12,end(2.12,-W))[1]]]
    for(const y of [0,3.16]){
      const pts=aperture.map(([x,z])=>[X+x,base+y,Z+z])
      if(y)pts.reverse()
      const color=y?'#ede7dc':'#bfb9ad'
      tri(pts[0],pts[1],pts[2],color);tri(pts[0],pts[2],pts[3],color)
    }
    for(const u of [2.12,4.32]){
      const v=end(u,-W),[x,z]=P(u,(v-3.7)/2)
      wall(x,0,z,.12,3.16,-v-3.7,ivory,D.normal)
    }
    const midEnd=end(3.22,-W),[mx,mz]=P(3.22,(midEnd-3.7)/2)
    box(mx,3.1,mz,.24,.08,4,0xffedc2,D.normal)
    hit(mx,-.18,mz,2.18,.18,-midEnd-3.7,D.normal)
    const release=bindVisitSlab(ground,parent,[X,Z,1,0],[[-W,W,-L,L]])
    const releaseLink=bindVisitSlab(ground,parent,[D.x,D.z,c,s],[[2.12,4.32,3.7,10.5]])

    // Continuous perimeter under the elevated rectangle, except the link.
    const panes=[]
    for(let i=0;i<37;i++){
      const y=H[i],rise=H[i+1]-y,ceiling=rise-.22
      const p={building:A.id,id:ID(i),floorLabel:i?String(i+1):'G',index:i,y,revision:5,
        partial:true,estimated:true,trainingEligible:false,source:front.source,mapOrigin:'generated-collision',
        rooms:[],features:[],doors:[[0,0,1.56,0],[6,0,1.6,0]],links:[],windows:[],glazingLines:[],
        furniture:[],footprints:[],obstacles:[]}
      plans.push(p)
      function room(x,z,w,d,name,kind='hall'){
        p.rooms.push({x,z,w,d,name,kind})
      }
      function mark(x,z,w,d,h,kind='furniture'){
        p.footprints.push({kind,points:rect(x,z,w,d)})
        if(h)p.obstacles.push([x,y,z,w,h,d])
      }
      function deck(x1,x2,z1,z2,name){
        const w=x2-x1,d=z2-z1,x=x1+w/2,z=z1+d/2
        if(w<=0||d<=0)return
        box(x,y-.11,z,w,.22,d,i===0?0xd2c6b2:i%3===1?0xaba69d:0x999e9e)
        hit(x,y-.22,z,w,.22,d)
        room(x1,z1,w,d,name)
      }
      deck(-W,W,-L,-7)
      deck(-W,-8,-7,0)
      deck(-4,-1.5,-7,0)
      deck(-1.5,1.5,-7,-2.55)
      deck(1.5,4,-7,0)
      deck(4,8,-7,-4)
      deck(4,8,-4,0,'Restroom')
      if(i)deck(8,W,-7,0)
      else{
        deck(8,W,-7,-4)
        deck(8,16,-4,0,'Lounge')
        deck(16,W,-4,0)
      }
      deck(-W,W,0,L,i?'Office':'Lobby')
      room(-8,-7,4,7,'Stairs','stairs')
      p.features.push({id:bank.id,kind:'lift',x:0,z:0,liftDir:1,shaftClear:true,name:'Elevator',
        estimated:true,to:bank.levels.filter(id=>id!==p.id)},
        {id:p.id+'-wc',kind:'restroom',x:6,z:-1.55,name:'Restroom',estimated:true,to:[]},
        {id:A.id+'-stairs',kind:'stairs',x:-6,z:.8,name:'Stairs',estimated:true,
          to:bank.levels.slice(Math.max(0,i-1),i+2).filter(id=>id!==p.id)})
      mark(0,-1.275,3,2.55,0,'shaft')
      if(!i){
        const add=(points,name)=>{
          const xs=points.map(v=>v[0]),zs=points.map(v=>v[1])
          room(Math.min(...xs),Math.min(...zs),Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs),name)
          p.rooms.at(-1).visitRings=[points]
        }
        add(rect(0,-1.85,16,3.7).map(q=>P(...q)),front.rooms[0].name)
        add(aperture)
        for(const f of front.footprints)p.footprints.push({...f,points:f.points.map(q=>P(...q))})
        const [dx,dz]=P(0,0)
        p.features.push({...front.features[0],x:dx,z:dz})
        p.doors.push([dx,dz,0,3],[...P(3.22,-3.7),0,2.2])
        for(const u of [-4.75,4.75])p.glazingLines.push([...P(u-3.25,0),...P(u+3.25,0)])
      }
      function facade(x,z,w,d){
        p.glazingLines.push([x-w/2,z-d/2,x+w/2,z+d/2])
        if(i>2)return
        const a=w===0?Math.PI/2:0,length=w||d
        const ht=i===2?delta-y:rise
        panes.push([x,y+ht/2,z,length,ht,a])
        hit(x,y,z,w||.11,ht,d||.11)
        const count=Math.ceil(length/2.4)
        for(let n=0;n<count;n++){
          const t=n/count-.5
          box(x+t*w,y+ht/2,z+t*d,.095,ht,.095,metal)
        }
        box(x,y+.13,z,w||.16,.26,d||.16,metal)
      }
      for(const z of [-L,L])facade(0,z,W*2,0)
      facade(W,0,0,L*2)
      if(i)facade(-W,0,0,L*2)
      else{
        const a=aperture[3][1],b=aperture[2][1]
        facade(-W,(a-L)/2,0,a+L)
        facade(-W,(b+L)/2,0,L-b)
      }
      function fixed(x,z,w,d,h,color,kind){
        wall(x,y,z,w,h,d,color)
        mark(x,z,w,d,h,kind)
      }
      for(const x of [-8,-4])fixed(x,-3.5,.1,7,rise,ivory,'partition')
      fixed(-6,-7,4,.12,rise,ivory,'partition')
      fixed(-6,-2.48,.1,4.96,rise,metal,'partition')
      if(!i)fixed(-5,0,1.9,.1,1.12,metal,'partition')
      if(i===36)fixed(-7,0,1.9,.1,1.12,metal,'partition')
      if(i<36){
        const N=Math.ceil(rise/.34),run=5/N
        for(const k of [-1,1]){
          const x=-6+k
          for(let n=0;n<N;n++){
            const z=-run*(n+.5),h=rise*(k<0?(n+1)/(2*N):1-n/(2*N))
            box(x,y+h-.11,z,1.9,.22,run,oak)
            box(x,y+h-.036,z-k*run*.5,1.87,.06,.035,metal)
          }
          hit(x,y-.22,-2.5,1.9,rise+.22,5,0,{sampleTop:(_,pz)=>{
            const t=Math.max(0,Math.min(.5,(Z+offset.z-pz)/10))
            return Y+y+rise*(k<0?t:1-t)
          }})
        }
        box(-6,y+rise/2-.11,-6,3.9,.22,2,oak)
        hit(-6,y+rise/2-.22,-6,3.9,.22,2)
      }
      for(const x of [4,8])fixed(x,-2,.14,4,ceiling,ivory,'partition')
      fixed(6,-4,4,.14,ceiling,ivory,'partition')
      for(const x of [4.6,7.4])fixed(x,0,1.2,.14,ceiling,teal,'partition')
      fixed(5,-3.42,.52,.83,.44,0xf4f5f5)
      box(5,y+.69,-3.77,.52,.5,.26,ivory)
      box(5,y+.45,-3.32,.34,.02,.43,0x96b9c6)
      fixed(7.54,-2.4,.72,1.28,.85,0xd5d1c5)
      box(7.53,y+.86,-2.4,.48,.025,.72,0x9db1b7)
      box(7.8,y+1.03,-2.4,.09,.34,.06,metal)
      box(7.91,y+1.68,-2.4,.025,1,1.15,0xb1cbd1)
      // Zones vary with floor, circulation lanes on both sides stay open.
      for(const k of [-1,1]){
        const z=k*(i%3===0?14:16)
        for(const x of [-13,-5,5,13]){
          const table=!i||((i+Math.abs(x)+k)%4===0)
          const width=table?3.3:2.6
          fixed(x,z,width,1.2,.72,table?oak:ivory)
          box(x,y+.74,z,width+.04,.04,1.24,table?0xcfa376:0xf4eee5)
          if(!table){
            box(x,y+.96,z,.09,.41,.13,metal)
            box(x,y+1.21,z,1.05,.55,.075,0x233546)
            box(x,y+.78,z+.36,.72,.04,.2,metal)
          }
          for(const side of table?[-1,1]:[1]){
            const a=z+side*1.38
            fixed(x,a,1.86,.68,.46,teal)
            box(x,y+.69,a+side*.3,1.86,.46,.085,teal)
            const angle=side===1?Math.PI:0
            const mat=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(.61,.46/.52,1))
            mat.setPosition(X+x,base+y,Z+a)
            addBench(parent,mat,offset,{get inside(){
              const pos=G.player?.pos
              return !!pos&&Math.abs(pos.y-Y-y)<.75&&Math.abs(pos.x-offset.x-X-x)<1.9&&Math.abs(pos.z-offset.z-Z-a)<1.6
            }})
          }
        }
        for(const x of [-12,0,12])box(x,y+ceiling-.06,k*10,5,.09,.2,0xffedc1)
      }
      // Sellen Craft 10 p21: dark ceiling, continuous cove, metallic
      // relief. Moz Block 20 N12: gold lobby at 1 with white portals.
      // One representative office car, not the pictured parking bank.
      const cap=3.28,trim=i?0x272c32:0xf4f0e6
      for(const k of [-1,1]){
        const x=k*2.62
        fixed(x,-.12,2.24,.24,ceiling,i?0x45464a:0xaf8040,'partition')
        // Narrow solid borders with a fluted highlight and dark kick.
        box(x,y+.069,.025,2.24,.138,.05,metal)
        box(k*.92,y+1.3,.135,.12,2.60,.09,trim)
        box(k*2.85,y+cap-.092,1.51,.065,.04,2.98,0xffedc1)
        for(let j=0;j<8;j++){
          const u=x-1.12+(j+.5)*.28
          box(u,y+1.663,.042,.269,3.036,.028,
            i?[0x76726c,0x999188,0x655f5b,0x92897e][j%4]:
              [0xb58a47,0xc39750,0xd1a558,0xdcb36a,0xe4c487,0xe5c383,0xd4a765,0xc79b55][j],
            (j%2?1:-1)*.15)
        }
      }
      box(0,y+2.716,.141,1.96,.114,.095,trim)
      box(0,y+cap,1.5,7.48,.14,3,i?0x303238:ivory)
      box(0,y+cap-.09,2.94,5.60,.04,.08,0xffedc1)
      // The clear landing aisle remains continuous from either side.
      if(!i){
        // Seneca / NBBJ entrance vignette. Location, seating centres,
        // widths and fixture sizes are game fits, not a survey.
        const orange=0xdc672f,melon=0xf29b51
        fixed(12,-4,7.8,.16,3.36,orange,'partition')
        for(const x of [8.18,15.82])fixed(x,-2,.16,4,3.36,orange,'partition')
        box(12,y+3.42,-2,7.8,.12,4,orange)
        box(12,y+3.33,-3.74,7.34,.06,.085,0xffedc1)
        box(12,y+3.33,-.28,7.34,.06,.085,0xffedc1)
        // NBBJ reInvent-6374 and Seneca 6115 show two curved seats,
        // a small round table and a low drum. Retain the G game fit.
        // Profiles are estimates. A single indexed mesh shares seams.
        const vertices=[],colors=[],faces=[],sides=32
        function profile(x,z,w,d,h,back,rows){
          const start=vertices.length/3
          for(const [j,[radius,level,lift,tint]] of rows.entries()){
            const color=new T.Color(tint)
            for(let k=0;k<sides;k++){
              const a=k*2*Math.PI/sides,dx=Math.cos(a),dz=Math.sin(a)
              const shoulder=Math.max(0,(-dz+.28)/1.28)**1.45
              vertices.push(x+dx*radius*w/2,y+h*level+back*lift*shoulder,z+dz*radius*d/2)
              colors.push(color.r,color.g,color.b)
              if(!j)continue
              const lo=start+(j-1)*sides,hi=lo+sides,q=(k+1)%sides
              faces.push(lo+k,hi+k,lo+q,lo+q,hi+k,hi+q)
            }
          }
        }
        function footprint(x,z,w,d,h){
          // Inscribed strips keep the approaches around the curved ends.
          const points=[]
          for(let k=0;k<sides;k++){
            const a=k*Math.PI*2/sides
            points.push([x+Math.cos(a)*w/2,z+Math.sin(a)*d/2])
          }
          p.footprints.push({kind:'furniture',points})
          for(let j=0;j<7;j++){
            const depth=d/7,center=z+(j-3)*depth
            const width=w*Math.sqrt(1-((j-3)*2/7)**2)
            hit(x,y,center,width,h,depth)
            p.obstacles.push([x,y,center,width,h,depth])
          }
        }
        function loungeSeat(x,z,w,d,h,back){
          profile(x,z,w,d,h,back,[
            [.82,0,0,0x924129],[.83,.09,0,0x9e4422],[.96,.12,0,orange],
            [1,.25,0,0xf2893a],[1,.78,.75,0xf19449],[.98,.89,.95,melon],
            [.92,.97,1,0xffb666],[.85,.98,.98,0xffb563],[.8,.965,.87,melon],
            [.75,.94,.38,0xe57b38],[.71,.95,0,0xda6c2f],
            [.65,.99,0,melon],[.49,1,0,0xffad60],[0,1,0,melon]])
          footprint(x,z,w,d,h)
          if(back){
            hit(x,y+h,z-.396,.78,back,.15)
            p.obstacles.push([x,y+h,z-.396,.78,back,.15])
          }
          const seatZ=z+(back ? .09 : 0)
          const m=new T.Matrix4().makeScale(.36,h/.52,1)
          m.setPosition(X+x,base+y,Z+seatZ)
          addBench(parent,m,offset,{get inside(){
            const pos=G.player?.pos
            if(!pos)return false
            const across=pos.x-offset.x-X-x,along=pos.z-offset.z-Z-seatZ
            return Math.abs(pos.y-Y-y)<.75&&Math.abs(across)<w*.65&&
              along>-.12&&along<1.52
          }})
        }
        for(const x of [9.65,11.45])loungeSeat(x,-3,1.18,1,.44,.43)
        loungeSeat(13.64,-2.75,1.12,.96,.35,0)
        profile(10.55,-2.98,.48,.48,.46,0,[
          [.73,0,0,oak],[.74,.05,0,oak],[.12,.08,0,0xa2522f],
          [.10,.92,0,0xb46439],[1,.94,0,oak],[1,1,0,0xf9a454],[0,1,0,0xffb467]])
        footprint(10.55,-2.98,.48,.48,.46)
        const shape=new T.BufferGeometry()
        shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
        shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
        shape.setIndex(faces)
        shape.computeVertexNormals()
        root.add(new T.Mesh(shape,new T.MeshStandardMaterial({vertexColors:true,roughness:.84})))
        for(const x of [12.85,13.58,14.31]){
          box(x,y+2.99,-2.75,.018,.72,.018,metal)
          box(x,y+2.55,-2.75,.21,.21,.21,0xffedc1,Math.PI/4)
        }
        p.doors.push([12,0,7.48,0])
      }
      box(6,y+ceiling-.06,-2,1.4,.09,.28,0xffedc1)
    }
    const car=installLifts({T,root,base:Y,plans,liftBanks:[bank],zone(){},wall,box,
      iron:0x282a2d,stone:0x575757,brass:0xb89860,oak:0x80573e})
    car.bind((x,z)=>hit(x,0,z,1.56,2.56,.12))
    // The library now fits a backlit key matrix to the rear plate.
    // Read its translation only. Keep all shared keys and highlights.
    function instruments(){
      const lift=root.children.find(o=>o.isInstancedMesh&&o.name==='Public elevators')
      if(!lift)return
      const a=lift.instanceMatrix.array,n=bank.levels.length,start=lift.count-n
      const near=(v,w)=>Math.abs(v-w)<.001
      const plate=(start-1)*16
      if(start<1||!near(a[plate],.34)||!near(a[plate+5],.68)||
         !near(a[plate+12],.93)||!near(a[plate+13],1.44)||!near(a[plate+14],-2.315))return
      for(let i=0;i<n;i++){
        const o=(start+i)*16
        if(Math.abs(a[o+12]-.93)+a[o]/2>.17||Math.abs(a[o+13]-1.44)+a[o+5]/2>.34||
           !near(a[o+14],-2.265))return
      }
      const canvas=document.createElement('canvas')
      canvas.width=192;canvas.height=128
      const ctx=canvas.getContext('2d')
      if(!ctx)return
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      map.generateMipmaps=false;map.minFilter=T.LinearFilter
      const dial=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map}),n+1)
      dial.name='re:Invent lift position'
      const m=new T.Matrix4()
      H.slice(0,n).forEach((y,i)=>dial.setMatrixAt(i,m.makeScale(.53,.353,1).setPosition(0,y+2.99,.102)))
      const at=(start-1)*16+13,initial=a[at]
      const panel=y=>m.makeScale(.304,.203,1).setPosition(.93,1.965+y,-2.330)
      dial.setMatrixAt(n,panel(0))
      dial.computeBoundingSphere()
      dial.boundingSphere.radius+=2
      root.add(dial)
      let last=NaN,code=''
      function update(){
        const y=a[at]-initial
        if(y===last)return
        const dir=Number.isFinite(last)?Math.sign(y-last):0
        last=y
        dial.setMatrixAt(n,panel(y))
        const attr=dial.instanceMatrix
        attr.clearUpdateRanges();attr.addUpdateRange(n*16,16);attr.needsUpdate=true
        const below=tier(y+.002,H)
        const i=below<36&&y>(H[below]+H[below+1])/2?below+1:below
        const arrow=Math.abs(y-H[i])<.01?0:dir
        const key=i+':'+arrow
        if(key===code)return
        code=key
        ctx.fillStyle='#141a20';ctx.fillRect(0,0,192,128)
        ctx.fillStyle='#ffe6aa';ctx.textAlign='center'
        ctx.font='bold 78px sans-serif'
        ctx.fillText(String(i+1),arrow?72:96,92)
        if(arrow){
          ctx.beginPath();ctx.moveTo(151,64-arrow*25)
          ctx.lineTo(130,64+arrow*13);ctx.lineTo(172,64+arrow*13)
          ctx.closePath();ctx.fill()
        }
        map.needsUpdate=true
      }
      update()
      return {update,map}
    }
    const gauge=instruments()
    function batch(rows,geo,mat,flat=false){
      const mesh=new T.InstancedMesh(geo,mat,rows.length)
      const m=new T.Matrix4(),v=new T.Vector3()
      rows.forEach(([x,y,z,w,h,d,col,a],i)=>{
        m.makeRotationY(flat?d:a||0).scale(v.set(w,h,flat?1:d)).setPosition(x,y,z)
        mesh.setMatrixAt(i,m)
        if(!flat)mesh.setColorAt(i,new T.Color(col))
      })
      root.add(mesh)
    }
    batch(parts.filter(p=>p[6]!==0xffedc1),new T.BoxGeometry(),new T.MeshStandardMaterial())
    batch(parts.filter(p=>p[6]===0xffedc1),new T.BoxGeometry(),new T.MeshBasicMaterial())
    batch(panes,new T.PlaneGeometry(),new T.MeshStandardMaterial({color:0x79a5af,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false}),true)
    const q=state={base,Y,H,car,gauge,plans,obstacles:plans.flatMap(p=>p.obstacles),stops:()=>car.stops()}
    parent.addEventListener('removed',function remove(){
      parent.removeEventListener('removed',remove)
      if(state===q)state=null
      car.dispose();gauge?.map.dispose();release?.();releaseLink?.()
      for(const obj of root.children){obj.geometry?.dispose();obj.material?.dispose();obj.dispose?.()}
    })
  }
}

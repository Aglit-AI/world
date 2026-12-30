// The Summit on Block 20. OSM 584763255/6, 2122 Seventh Avenue / Blanchard.
// https://www.seattle.gov/dpd/AppDocs/GroupMeetings/DRProposal3013153AgendaID3754.pdf#page=38
import {install} from '../../worlds/earth/regions/us/seattle/seattleFronts.js'

export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  install(data,frame,'summit','Amazon The Summit',[4,-117],[
    ['long',32.31,8,'#859389',[19.2,-115],[5.5,-98.9],[-11,-113.4],[23.7,-153.2]],
    ['end',34.75,9,'#768884',[5.5,-98.9],[-5.7,-86.4],[-22.3,-100.5],[-11,-113.4]]
  ],({l,height:h,levels,bar})=>{
    const count=Math.ceil(l/1.7),w=l/count
    bar(l/2,-1,l,4,.31,'#33424b')
    for(let j=0;j<count;j++){
      bar(w*(j+.5),h/2,w,h,.18,['#395863','#456575','#47616e'][j%3])
      bar(w*j,h/2,.095,h,.3,'#283d46')
      if(j%3===0)bar(w*j,2.8,.29,6.6,.52,'#a1aaac')
      if(j%4===1)bar(w*j,(h+5)/2,.13,h-5,.56,'#ad7858',.21)
    }
    for(let j=0;j<levels;j++){
      const y=5+(h-5)*j/(levels-1)
      bar(l/2,y-.28,l,.56,.29,'#203945')
      bar(l/2,y,l,.11,.44,'#a9b5b4')
    }
    bar(l/2,4.3,l,.15,1.65,'#a1b1b3',.73)
  })
  const hosts=[...data.cells.values()].flatMap(c=>c.houses).filter(h=>h.campusArt?.id==='summit-long')
  if(hosts.length===1&&!hosts[0].campusArt.mapAt)fit(hosts[0],frame)
}

import {G} from '../../core.js'
import {installLifts,liftMounts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'

// SEA47. Seattle #3013153 pp.37–38, proposal only. Lobby side and
// long-wing offices follow that scheme. Eight levels on OSM 584763255.
// Game-only inferred fit, not tenant plans, actual access or training data.
// The short parking end has a different roof and remains a separate shell.
function fit(h,frame){
  const ring=h.rim[0],art=h.campusArt,draw=art.drawElevation,id=art.id
  const [cx,cz]=frame.position(47.6157,-122.3395),scale=frame.span/1648.9
  const edge=ring.findIndex(([x,z],i)=>{
    const [a,b]=ring[(i+1)%ring.length]
    return Math.hypot(a-cx-5.5*scale,b-cz+98.9*scale)<.93&&x-a>8&&b-z>10
  })
  if(edge<0)return
  const [ax,az]=ring[edge],[bx,bz]=ring[(edge+1)%ring.length]
  const yaw=Math.atan2(bz-az,ax-bx),c=Math.cos(yaw),s=Math.sin(yaw)
  const ox=bx+c*7,oz=bz-s*7
  const world=(x,z)=>[ox+x*c+z*s,oz-x*s+z*c]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={id:id+'-court',x:ox,z:oz,normal:yaw,primary:true,width:3,length:3,thresholdDepth:3}
  const L=-6.45,R=43,D=20.5,X=-2,Z=-8,bankId=id+'-lift'
  const ids=Array.from({length:8},(_,i)=>'F'+(i+1))
  // City of Seattle 7093339-CN, completed 2025-12-04. Both phone
  // booth floors are documented. Fit and number are gameplay estimates.
  const booth=i=>i===3||i===4
  const labels=Object.fromEntries(ids.map((f,i)=>[f,f+' · '+(!i?'Lobby':i===1?'Meetings':'Office')]))
  const pod=i=>({id:'phone',kind:'room',name:'Phone booth',x:6.1,z:i===3?-14.9:-6.2,w:1.88,d:2.15})
  const plans=ids.map((f,i)=>({
    building:id,id:f,floorLabel:f,y:0,revision:2,estimated:true,partial:true,trainingEligible:false,
    mapOrigin:'generated-collision',source:'https://www.seattle.gov/dpd/AppDocs/GroupMeetings/DRProposal3013153AgendaID3754.pdf#page='+(i?38:37),
    rooms:[{id:'hall',name:i?'Lift lobby':'Lobby',kind:'hall',x:L,z:-D,w:6-L,d:D},
      {id:'office',name:i===1?'Meeting space':'Office',kind:i===1?'hall':'office',x:6,z:-D,w:R-6,d:D}],
    features:[{kind:'lift',name:'Lift',id:bankId,x:X,z:Z,liftDir:1,to:ids.filter(k=>k!==f),estimated:true},
      ...i?[]:[{kind:'exit',id:door.id,name:'Plaza',x:0,z:0,outdoors:true,publicEntry:true,to:[]}]],
    doors:[[X,Z,1.56,0],...(i?[]:[[0,0,3,0]]),
      ...(booth(i)?[[pod(i).x+pod(i).w,pod(i).z+pod(i).d/2,0,1.25]]:[])],
    windows:[],links:[],footprints:[],furniture:[],obstacles:[]
  }))
  for(const [i,p] of plans.entries())if(booth(i)){
    const r=pod(i)
    p.rooms.push(r)
    p.features.push({id:id+'-phone-'+p.id,kind:'room',name:r.name,x:r.x+r.w/2,z:r.z+r.d/2,estimated:true})
  }
  const metal='#28424a',wood='#ae6c43',stone='#d8d6cb'
  const templates=plans,mounts=liftMounts()
  function coldTrip(plans,off,Y){
    const p=G.player?.pos
    if(!p)return
    const [x,z]=local(p.x-off.x,p.z-off.z)
    const r=Math.max(.4,G.player.shape?.r||0),height=Math.max(1.65,G.player.shape?.h||0)
    const dx=Math.abs(x-X),depth=Z-z
    // Circle against the entire fitted gate, including the corner beyond
    // a fixed jamb. Include a returning body already inside the cabin.
    const sill=Math.hypot(Math.max(0,dx-.785),Math.max(0,-.06-depth,depth-.13))<=r+.0175
    if(!sill&&!(dx<=1.38-r&&depth>0&&depth<=2.43-r))return
    const floor=plans.find(f=>{
      const y=p.y-Y-f.y
      return y>-.2&&y+height<2.56
    })
    if(floor)return {from:floor.id,y:floor.y,open:1,riding:false,protectClosing:true}
  }
  function regrade(old,plans){
    const t=old.lift.singleTrip()
    const i=old.plans.findIndex(f=>f.y>=t.y)
    if(i<0)throw new Error('Summit car above last stop')
    // Map the same adjacent-stop interval, including express travel.
    if(old.plans[i].y===t.y)t.y=plans[i].y
    else{
      if(!i||!t.to)throw new Error('Invalid Summit trip')
      const a=old.plans[i-1].y,u=(t.y-a)/(old.plans[i].y-a)
      t.y=plans[i-1].y+u*(plans[i].y-plans[i-1].y)
    }
    return t
  }
  function createUnit(T,Y,plans,singleTrip){
    const rig=new T.Group(),fixed=[]
    const record=hit=>(...args)=>fixed.push([hit,args])
    const lift=installLifts({fittedJambs:true,G,T,root:rig,base:Y,plans,wall:record(true),box:record(false),zone(){},
      liftBanks:[{singleTrip,id:bankId,name:h.name,levels:ids,labels,xs:[X],z:Z,dir:1}]})
    return {rig,lift,fixed}
  }
  function slide(bank,initial=false){
    const {off,leaves,store}=bank,p=G.player?.pos,shape=G.player?.shape
    const [x,z]=p?local(p.x-off.x,p.z-off.z):[Infinity,Infinity]
    const y=p?p.y-bank.y:Infinity,now=performance.now()
    const near=Math.abs(x)<3.7&&Math.abs(z)<3.65&&Math.abs(y)<3.2
    const r=Math.max(.4,shape?.r||0)+.0175
    const overlap=y<3.15&&y+Math.max(1.65,shape?.h||0)>0&&Math.abs(z-.25)<r+.05
    const clear=(a,b)=>!overlap||Math.abs(x)<1.55*Math.min(a,b)-r||Math.abs(x)>1.5+1.55*Math.max(a,b)+r
    let f=bank.open
    if(!bank.bound){
      // Never materialize a leaf on a returning player, including the pocket.
      if(!clear(f,f))f=clear(1,1)?1:0
      if(!clear(f,f))return
      for(const leaf of leaves){store.add(leaf.hit);leaf.mesh.visible=true}
      bank.bound=true
    }else if(!initial){
      const next=Math.max(0,Math.min(1,f+Math.min(90,now-bank.last)*(near ? .004 : -.002)))
      if(clear(f,next))f=next
    }
    bank.last=now;bank.open=f
    for(const leaf of leaves){
      const a=leaf.k*(.75+1.55*f),[u,v]=world(a,.25)
      leaf.mesh.position.set(a,0,.25)
      Object.assign(leaf.hit,{x:off.x+u,z:off.z+v})
    }
  }
  const inRoom=(x,z)=>x>=L&&x<=R&&z<=0&&z>=-D
  Object.assign(art,{door,entryId:door.id,plans,splitContact:i=>i===edge,
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(z>0||z< -D||x<L||x>R)return false
      const bank=mounts.current
      return z>-.16&&!!bank?.bound&&Math.abs(x)>=bank.open*1.55
    },
    tickEntry(u,v){
      const bank=mounts.current
      if(!bank||!G.player?.pos)return
      slide(bank)
      const [x,z]=local(u,v)
      bank.lift.tick(x,z,G.player.pos.y-bank.y,true)
      bank.car.top=bank.y+bank.lift.surface(X,Z-1)
      bank.car.lo=bank.car.top-.17
    },
    walkAt(u,v){
      const bank=mounts.current
      if(!bank)return
      const {base}=bank
      const [x,z]=local(u,v)
      if(!inRoom(x,z))return
      const feet=G.player?.pos?.y-bank.y
      const car=bank.lift.surface(x,z,undefined,feet)
      if(car!=null)return base+car
      if(Math.abs(x-X)<1.38&&z<Z&&z>Z-2.55)return
      return base
    },
    mapAt(u,v,y){
      const bank=mounts.current
      if(!bank)return
      const {base,grade,plans}=bank
      const [x,z]=local(u,v)
      if(!inRoom(x,z))return
      const feet=y+grade-base
      const p=bank.lift.ridingFrom(x,z)||plans.find((p,i)=>feet>=p.y-.28&&feet<(plans[i+1]?.y??p.y+3.65)-.28)
      if(!p)return
      return {building:id,id:p.id,name:h.name,x,z,plans,planAngle:-yaw,outline:true,
        room:Math.abs(x-X)<1.4&&z<Z&&z>Z-2.55?'Lift':
          p.rooms.slice(2).find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)?.name??p.rooms[x<6?0:1].name,
        obstacles:p.obstacles,liftStops:bank.lift.stops,partial:true,estimated:true,trainingEligible:false}
    },
    drawElevation(b,k){
      if(k.i!==edge||!mounts.has(k.parent))return draw(b,k)
      return true
    },
    interior(b,{T,parent,box,store,ground,offset:off,solid}){
      const grade=ground(ox,oz),base=grade+.08
      const prior=b.doors.find(d=>d.id===door.id)
      if(prior)prior.y=base
      else b.doors.push({...door,y:base})
      if(!store)return
      const plans=templates.map(p=>({...p}))
      const Y=off.y+base,cap=(b.eave??b.base+32.31)-base
      const pitch=(cap-4.65-4.05)/6
      for(const [i,p] of plans.entries()){
        p.y=i?4.65+(i-1)*pitch:0
        p.obstacles=[];p.windows=[]
      }
      function paint(x,y,z,w,H,d,col,role){
        const [u,v]=world(x,z)
        box(u,base+y,v,w,H,d,yaw,col,role)
      }
      function contact(x,y,z,w,H,d,type='wall'){
        const [u,v]=world(x,z)
        const q=solid(u+off.x,v+off.z,w/2,d/2,yaw,Y+y,Y+y+H,type,{noGrip:true})
        store.add(q)
        if(type==='wall')for(const [i,p] of plans.entries()){
          if(y<(plans[i+1]?.y??cap)-.25&&y+H>p.y+.02)p.obstacles.push([x,y,z,w,H,d])
        }
        return q
      }
      function wall(x,y,z,w,H,d,col){
        paint(x,y+H/2,z,w,H,d,col,'windowFrame')
        contact(x,y,z,w,H,d)
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=yaw;parent.add(root)
      const release=bindVisitSlab(ground,parent,[ox,oz,c,s],[[L,R,0,D]])
      const rain=G.sys.rainCovers??=new Map()
      let old=mounts.current
      const aligned=!!old&&old.off.x===off.x&&old.off.z===off.z&&
        plans.every((p,i)=>p.id===old.plans[i].id)
      const same=aligned&&plans.every((p,i)=>Math.abs(p.y-old.plans[i].y)<1e-8)
      const unit=same?old.unit:createUnit(T,Y,plans,aligned?regrade(old,plans):coldTrip(plans,off,Y))
      if(!same)root.add(unit.rig)
      const oldY=old?.y
      let priorLift=aligned?old.lift:null
      const active={parent,root,store,unit,off,grade,base,y:Y,plans,lift:unit.lift,
        leaves:[{k:-1},{k:1}],open:old?.open??0}
      old=undefined
      for(const [hit,args] of unit.fixed)(hit?wall:paint)(...args)
      const activate=unit.lift.prepareBind((x,z,depth=.12)=>{
        const [u,v]=world(x,z)
        return store.add(solid(u+off.x,v+off.z,.785,depth/2,yaw,Y,Y+2.56,'smooth',{noGrip:true}))
      },Y)
      active.car=contact(X,active.lift.surface(X,Z-1)-.17,Z-1.275,2.78,.17,2.55,'roof')
      const geo=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0x89b5bf,transparent:true,opacity:.27,depthWrite:false})
      const steel=new T.MeshStandardMaterial({color:0x344652})
      const light=new T.MeshBasicMaterial({color:0xffefce})
      function mesh(group,m,x,y,z,w,H,d){
        const o=new T.Mesh(geo,m)
        o.scale.set(w,H,d);o.position.set(x,y,z);group.add(o)
        if(m===glass){
          o.userData.glass=true
          o.userData.glazing={kind:'clear',transmission:.73,collision:group===root?'fixed':'moving'}
        }
      }
      // Visible game-floor number above each landing. The existing
      // landing skin ends at +.075 and the brass lintel at 2.645 m.
      function levelNumber(i,y){
        paint(X,y+2.98,Z+.105,.65,.55,.05,metal,'windowFrame')
        const segments=['bc','abged','abgcd','fgbc','afgcd','afgcde','abc','abcdefg'][i]
        for(const k of segments){
          const [dx,dy,h]=({a:[0,.18,1],b:[.105,.09],c:[.105,-.09],
            d:[0,-.18,1],e:[-.105,-.09],f:[-.105,.09],g:[0,0,1]})[k]
          paint(X+dx,y+2.98+dy,Z+.142,h ? .187 : .028,h ? .028 : .15,.02,stone,'windowFrame')
        }
      }
      function phone(p,y){
        const {x,z,w,d}=p.rooms[2],center=z+d/2
        // Prefabricated acoustic shell. Its east aperture is continuously
        // open, with two narrow glazed returns rather than a sealed decal.
        wall(x+.055,y,center,.11,2.33,d,wood)
        for(const k of [-1,1]){
          wall(x+w/2,y,center+k*(d/2-.055),w,2.33,.11,metal)
          const a=x+w-.05,b=center+k*.805
          mesh(root,glass,a,y+1.165,b,.046,2.2,.36)
          contact(a,y,b,.08,2.33,.36)
          paint(a,y+1.165,center+k*.625,.1,2.33,.045,metal,'windowFrame')
          paint(x+.55,y+1.25,center+k*.948,.8,1.86,.03,'#69807c','windowFrame')
        }
        paint(x+w/2,y+2.375,center,w,.09,d,metal,'windowFrame')
        contact(x+w/2,y+2.33,center,w,.09,d,'roof')
        mesh(root,light,x+w/2,y+2.30,center,.13,.04,1.04)
        wall(x+.315,y,center,.42,.99,1.18,wood)
        paint(x+.32,y+1.02,center,.48,.06,1.21,stone,'windowFrame')
        for(let j=-4;j<=4;j++)paint(x+.119,y+1.56,center+j*.158,.016,.87,.114,'#708983','windowFrame')
      }
      const far=Math.hypot(ax-bx,az-bz)-7
      wall(L,-.2,-D/2,.16,cap+.2,D,stone)
      wall(R,-.2,-D/2,.16,cap+.2,D,stone)
      wall((L+R)/2,-.2,-D,R-L,.16+cap,.18,metal)
      // Existing return continues beyond far. Do not overlap its glazing.
      if(R>far)wall((R+far)/2,-.2,0,R-far,cap+.2,.2,metal)
      wall((-7+L)/2,-.2,0,L+7,cap+.2,.2,metal)
      function slab(a,b,m,n,y){
        paint((a+b)/2,y-.11,(m+n)/2,b-a,.22,n-m,stone)
        contact((a+b)/2,y-.22,(m+n)/2,b-a,.22,n-m,'roof')
      }
      for(const [i,p] of plans.entries()){
        const y=p.y,next=plans[i+1]?.y??cap
        slab(L,R,Z,.03,y)
        slab(L,R,-D,Z-2.55,y)
        slab(L,X-1.38,Z-2.55,Z,y)
        slab(X+1.38,R,Z-2.55,Z,y)
        const finish=['#be7950','#476a76','#75815b','#a35442'][i%4]
        const strip=(a,b)=>{
          const span=b-a,x=(a+b)/2
          mesh(root,glass,x,(y+next)/2,0,span,next-y-.32,.05)
          contact(x,y,0,span,next-y,.12)
          p.windows.push({x,width:span})
          paint(x,y+.09,0,span,.18,.24,metal,'windowFrame')
          paint(x,next-.17,0,span,.34,.26,metal)
          const count=Math.ceil(span/1.7)
          for(let j=0;j<=count;j++)
            paint(a+j*span/count,(y+next)/2,0,.085,next-y,.23,j%4?metal:wood,'windowFrame')
        }
        if(i)strip(L,far)
        else{
          strip(L,-1.5);strip(1.5,far)
          wall(0,3.15,0,3,next-3.15,.2,metal)
          paint(0,3.6,1.05,7,.18,2.45,wood,'windowFrame')
          paint((far-7)/2,-1.51,0,far+7,3,.2,metal)
        }
        levelNumber(i,y)
        if(booth(i))phone(p,y)
        if(i===1){
          // Public 2024 event reference supports F2 meeting use only.
          // Estimated presentation wall and lectern clear the middle aisle.
          wall(24,y,-20.32,6.1,2.87,.14,metal)
          paint(24,y+1.72,-20.23,4.1,2.08,.035,stone,'windowFrame')
          wall(20,y,-18.85,.72,1.06,.52,wood)
          paint(20,y+1.09,-18.85,.78,.06,.56,metal,'windowFrame')
        }
        // Clear longitudinal circulation between bench rows and the car.
        wall(4,y,-13,.2,2.88,7,finish)
        wall(3.25,y,-13,1.25,.49,5,wood)
        paint(3.64,y+.75,-13,.22,.52,5,finish)
        if(!i){
          wall(4,y,-4.35,4,1.04,1,wood)
          paint(4,y+1.08,-4.35,4.1,.08,1.12,stone,'windowFrame')
        }
        for(const x of [11,21,31,39]){
          for(const z of [-4.7,-15.4]){
            const w=i===1?5.5:4.8
            wall(x,y,z,w,.77,1.45,i===1?wood:stone)
            for(const side of [-1,1])for(const dx of [-1.45,0,1.45]){
              const v=z+side*1.23
              wall(x+dx,y,v,.55,.48,.55,finish)
              paint(x+dx,y+.71,v+side*.23,.55,.52,.085,metal,'windowFrame')
            }
            if(i!==1)for(const dx of [-1.45,0,1.45]){
              paint(x+dx,y+.91,z,.1,.32,.1,metal)
              paint(x+dx,y+1.21,z,.78,.42,.09,metal,'windowFrame')
            }
          }
        }
        for(const z of [-4,-10,-16]){
          mesh(root,light,22,next-.39,z,35,.06,.16)
          mesh(root,light,-.45,next-.39,z===-10?-6:z,6,.06,.16)
        }
      }
      paint((R+L)/2,cap-.16,-D/2,R-L,.18,D,stone)
      for(const leaf of active.leaves){
        const g=leaf.mesh=new T.Group()
        g.visible=false
        root.add(g)
        mesh(g,glass,0,1.575,0,1.42,3.07,.04)
        for(const k of [-1,1]){
          mesh(g,steel,k*.73,1.575,0,.04,3.15,.1)
          mesh(g,steel,0,1.575+k*1.55,0,1.5,.05,.1)
        }
        const [a,b]=world(leaf.k*.75,.25)
        leaf.hit=solid(a+off.x,b+off.z,.75,.05,yaw,Y,Y+3.15,'smooth',{noGrip:true,sweepRadius:3})
      }
      mounts.stage(active,()=>{
        const p=G.player?.pos
        if(aligned&&(!same||oldY!==Y)&&p&&Math.abs(G.player.vel?.y??0)<.01){
          const [x,z]=local(p.x-off.x,p.z-off.z),feet=p.y-oldY
          const deck=priorLift.surface(x,z,undefined,feet)
          if(deck!=null&&Math.abs(feet-deck)<.08&&(G.player.grounded||priorLift.ridingFrom(x,z))){
            const next=unit.lift.surface(x,z)
            if(next!=null)p.y+=(Y+next)-(oldY+deck)
          }
        }
        priorLift=null
        activate()
        art.plans=plans
        rain.set(root,[{x:(L+R)/2,z:-D/2,w:R-L,t:D,bottom:-.2,top:cap}])
        slide(active,true)
      },owned=>{
        if(owned)art.plans=templates
        rain.delete(root);release?.()
        for(const r of [geo,glass,steel,light])r.dispose()
      })
    }
  })
}

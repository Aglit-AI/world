// map-ref: q10333874-amanha
// Museu do Amanhã, Praça Mauá 1. Visitor study 2026-12-28.
// https://api.openstreetmap.org/api/0.6/way/372720167/full.json (2026-01-03)
// OSM envelope is the outer wing. Calatrava opening account (2015), 75/45 m projections:
// https://prod.calatrava.com/news/reader/santiago-calatrava-designed-museum-of-tomorrow-opens-in-rio-de-janeiro.html
// Museum archive p119 (source below, plan issue date unknown): ground services,
// axial atrium and two stairs to first landing. No presumed onward admission.
// Plaza, threshold, desk, reverse view respectively:
// https://multimidia.boavontade.com/sites/default/files/museu_do_amanha10_1.jpg
// https://www.jornalcruzeiro.com.br/_midias/jpg/2024/01/06/800x600/1_museu_do_amanha_reabre_na_praca_maua20200905_0527-1258757.jpg
// https://cdn.getyourguide.com/img/tour/620e944a6e736.jpeg/97.jpg
// https://cdn.modlar.com/photos/5073/img/s_1920_x/museu_do_amanha_579aefc1e8e0b.jpg
// Approximate rectification, service bays, opening motion, stair rise, finishes,
// roof ribs and rear envelope. No exhibits, auditorium, lifts or WC route surveyed.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const source='https://acervo-museu-do-amanha.s3.sa-east-1.amazonaws.com/9837ed411a5afad083b5e88d0a5c5f96.pdf#page=119'
const name='Museu do Amanhã',id='Q10333874',signs=[-1,1]
const white='#f4f3eb',stone='#ded9cd',metal='#64747a',wood='#ac714a'
export function apply(data,frame,key,i,j){
  if(i!==6226||j!==9262)return
  const [tx,tz]=frame.position(-22.8954643,-43.1799469)
  const [bx,bz]=frame.position(-22.8926149,-43.1788213)
  const yaw=Math.atan2(tx-bx,tz-bz),c=Math.cos(yaw),s=Math.sin(yaw)
  const ox=tx-75*s,oz=tz-75*c
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const length=Math.hypot(tx-bx,tz-bz)
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1)continue
    const rim=b.rim[0].map(p=>local(...p))
    if(![75,75-length].every(t=>rim.some(([x,z])=>Math.hypot(x,z-t)<3)))continue
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
    if(!matches.some(m=>m.b===b))matches.push({b,rim})
  }
  if(matches.length!==1)return
  const [{b,rim}]=matches
  const art=visit(rim,world,local,yaw,75-length+45)
  const previous=data.mask.paving,treeFits=data.treeFits
  data.mask.paving=(x,z)=>art.paved(x,z)||!!previous?.(x,z)
  data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&treeFits(x,z,r)
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:18,
    levels:3,shape:'flat',pitched:false,unknown:false,colour:white,tile:white})
}

function visit(rim,world,local,yaw,rear){
  const [ox,oz]=world(0,0),half=1.45,entryH=3,side=14,back=-39
  const door={x:ox,z:oz,length:2*half,normal:yaw,primary:true}
  const rise=4.8,n=30,run=.36,foot=-23,top=foot-n*run,axis=8,sw=3.6
  const pieces=[],blocks=[],panes=[],seats=[],lamps=[],rails=[]
  const put=(x,z,y,w,d,h,col,a=0)=>pieces.push({x,z,y,w,d,h,col,a})
  function sheet(code,y){
    return {building:id,id:code,floorLabel:code,revision:3,estimated:true,partial:true,y,
      source,rooms:[],features:[],doors:[],links:[],footprints:[],furniture:[],mapOrigin:'generated-collision'}
  }
  const g=sheet('0',0),f=sheet('1',rise),plans=[g,f]
  const hall=6.2
  // At grade the full landing underside is open from the centre aisle.
  // Stop the side returns at the last riser and the inside face of the
  // rear wall. The expanded bounding box is not a room membership test.
  const outerEdge=axis+sw/2,rearFace=back+.12
  const atrium={id:'atrio',name:'Átrio',kind:'hall',x:-outerEdge,z:rearFace,
    w:2*outerEdge,d:-rearFace,labelAt:[0,-11.5],
    visitRings:[[[-outerEdge,rearFace],[outerEdge,rearFace],[outerEdge,top],
      [hall,top],[hall,0],[-hall,0],[-hall,top],[-outerEdge,top]]]}
  const inAtrium=(x,z)=>z>=rearFace&&z<0&&Math.abs(x)<=(z<=top?outerEdge:hall)
  g.rooms.push(atrium)
  f.rooms.push({name:'Patamar',kind:'hall',x:-axis-sw/2,z:back,w:2*axis+sw,d:top-back})
  g.doors.push([0,0,2*half-.075,0])
  g.features.push({id:id+'-maua',name:'Praça Mauá',kind:'exit',publicEntry:true,outdoors:true,x:0,z:-.6,to:[]},
    {id:id+'-info',name:'Informações',kind:'service',x:0,z:-7.5,to:[]})
  function fixed(x,z,y,w,d,h,col,stair=false){
    blocks.push({x,z,y,w,d,h,stair})
    if(col)put(x,z,y,w,d,h,col)
  }
  function wall(x,z,w,d,h,col=white,y=0){
    fixed(x,z,y+h/2,w,d,h,col)
    if(y<2&&z>=back)g.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],
      [x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  function pane(x,z,y,w,h){
    panes.push({x,z,y,w,h})
    if(y-h/2<2)wall(x,z,w,.08,h,null,y-h/2)
  }
  function desk(x,z,w,d,h){
    g.furniture.push([x,z,w+.06,d+.06])
    fixed(x,z,(h+.035)/2,w+.06,d+.06,h+.035,null)
    put(x,z,h/2,w,d,h,white)
    put(x,z,h,w+.06,d+.06,.07,wood)
    put(x,z,.13,w+.01,d+.01,.06,metal)
  }
  desk(0,-9,4.4,1.35,1.05)
  wall(0,back,2*side,.24,14)
  put(0,back/2,-.152,2*side,-back,.28,stone)
  put(0,(back+top)/2,rise-.18,2*axis+sw,top-back,.36,white)
  fixed(0,(back+top)/2,rise-.18,2*axis+sw,top-back,.36,null,true)
  fixed(0,top,rise+.52,2*hall,.15,1.04,white)
  put(0,top,rise+1.06,2*hall,.19,.06,metal)
  f.footprints.push({kind:'partition',points:[[-hall,top-.08],[hall,top-.08],[hall,top],[-hall,top]]})
  pane(0,0,8.5,2*side,11)
  put(0,0,entryH,2*side,.2,.15,metal)
  for(const k of signs){
    // Include the jamb faces in both the entry contact and map.
    fixed(k*half,0,1.5,.075,.11,3,null)
    pane(k*(side+half)/2,0,1.5,side-half,3)
    for(let t=0;t<=5;t++)put(k*(half+t*(side-half)/5),0,1.5,.075,.11,3,metal)
    for(let t=0;t<=6;t++)rails.push([[0,3,-.12],[k*side*t/6,14,-.12],.17,white])
    wall(k*side,back/2,.24,-back,14)
    // Two open service bays per side, full-width openings facing the atrium.
    for(const [z0,z1,label] of [[-12,0,k<0?'Loja':'Guarda-volumes'],[foot,-12,k<0?'Bilheteria':'Café']]){
      const mid=(z0+z1)/2,w=side-hall
      g.rooms.push({x:k<0?-side:hall,z:z0,w,d:z1-z0,kind:'room',name:label})
      // p.119: paired public flights behind the ground service areas.
      // The old 7.8 m partition sealed both first treads. End at the
      // outer stringer, leaving the full flight and return unobstructed.
      if(z0===foot){
        const outer=axis+sw/2
        wall(k*(outer+side)/2,z0,side-outer,.22,4.5)
        g.doors.push([k*axis,foot,sw-.25,0])
        f.doors.push([k*axis,top,sw-.25,0])
      }else wall(k*(hall+w/2),z0,w,.22,4.5)
      for(const j of signs)wall(k*hall,mid+j*((z1-z0)/4+.95),.18,(z1-z0)/2-1.9,4.5)
      g.doors.push([k*hall,mid,0,3.8])
      desk(k*11.7,mid,1.25,5,1.03)
      // Service joinery and floor contact share the same finished depth.
      const bank=k*13.55
      g.furniture.push([bank,mid,.62,5])
      fixed(bank,mid,1.2,.62,5,2.4,null)
      put(bank+k*.27,mid,1.2,.08,5,2.4,wood)
      for(let t=-2;t<=2;t++){
        const z=mid+t
        put(bank,z-.48,1.2,.62,.04,2.4,white)
        for(let j=0;j<4;j++){
          const y=.6*j
          put(bank,z,y+.025,.62,.98,.05,wood)
          if(label==='Guarda-volumes'){
            put(bank-k*.26,z,y+.32,.06,.928,.522,j%2?stone:white)
            put(bank-k*.30,z+.32,y+.33,.02,.08,.09,metal)
          }else if(label==='Loja'){
            for(let q=-1;q<=1;q++){
              put(bank-k*.08,z+.29*q,y+.23,.19,.235,.36,
                [metal,'#af5f42','#668781'][(j+q+4)%3])
              put(bank-k*.18,z+.29*q,y+.31,.012,.17,.03,white)
            }
          }else put(bank,z,y+.285,.56,.935,.47,j%2?wood:stone)
        }
      }
      put(bank,mid,2.37,.62,5,.06,white)
      lamps.push([k*9,4.26,mid])
    }
    put(k*(side+hall)/2,foot/2,4.62,side-hall,-foot,.24,white)
    wall(k*(side+axis+sw/2)/2,(foot+back)/2,side-axis-sw/2,foot-back,14)
    for(const z of [-14,-18]){
      seats.push([k*3.8,z,-k*Math.PI/2])
      g.furniture.push([k*3.8,z,.64,2.78])
      fixed(k*3.8,z,.26,.64,2.78,.52,null)
      // Inward-facing backless seats, standard bench anchor at finished floor.
      for(const end of signs)put(k*3.8,z+end*1.03,.215,.49,.16,.43,white)
      put(k*3.8,z,.455,.64,2.78,.05,metal)
      for(let j=-2;j<=2;j++)put(k*3.8+j*.13,z,.50,.12,2.78,.04,wood)
    }
    const x=k*axis,connectionId=id+'-escada-'+(k<0?'oeste':'leste')
    for(const level of plans){
      const up=level===g
      level.features.push({id:connectionId+'-'+level.id,connectionId,kind:'stairs',
        x,z:up?foot+.62:top-.62,name:up?'Subir':'Descer',to:[up?'1':'0']})
    }
    for(let i=0;i<n;i++){
      const h=(i+1)*rise/n,z=foot-(i+.5)*run
      g.footprints.push({kind:'step',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*sw/2,z+b*run/2])})
      fixed(x,z,h/2,sw,run,h,stone,true)
      put(x,z+run/2-.024,h+.004,sw,.048,.008,metal)
      for(const j of signs){
        const u=x+j*(sw/2-.08)
        // Continuous white cheeks, anchored to each tread up to the rail.
        put(u,z,h+.37,.09,run,.74,white)
        const hand=1.05-rise/(2*n)
        put(u,z,h+(.74+hand)/2,.052,.052,hand-.74,metal)
        fixed(u,z,h+.5,.09,run,1.04,null)
      }
    }
    for(const j of signs){
      const u=x+j*(sw/2-.08)
      rails.push([[u,1.05,foot],[u,rise+1.05,top],.075,metal])
      for(const [sheet,z] of [[g,foot],[f,top]]){
        const end=sheet===g?top:top+.36
        sheet.footprints.push({kind:'partition',points:[[u-.045,z],[u+.045,z],[u+.045,end],[u-.045,end]]})
      }
    }
    for(const z of [-4,-11,-18,-25,-32,-37]){
      // The last two ribs previously sprang below the upper walking plane.
      const spring=z<=foot?rise+2.85:4.6
      rails.push([[k*hall,spring,z],[k*3,13.9,z],.55,white])
      lamps.push([k*3,13.68,z])
    }
  }

  for(const k of signs)lamps.push([k*axis,rise+3.6,top-2.4])
  // Close the unsurveyed rear volume well behind the visitor circuit.
  for(const k of signs)wall(k*side,(rear+back)/2,.24,back-rear,14)
  wall(0,rear,2*side,.26,14)
  for(const k of signs)for(let z=-43;z>rear;z-=7){
    put(k*(side+.16),z,7,.36,.46,14,white)
    put(k*(side+.14),z,7,.04,6.4,9,metal)
  }
  put(0,rear/2,14.1,2*side,-rear,.2,white)
  for(const [x,y,z] of lamps)put(x,z,y,.45,.45,.12,LANTERN)
  const leaves=signs.map(k=>({k,x:k*half/2}))
  let ground,offset,base,slide=0,last=0
  function sync(l){
    l.row[0]=l.x
    if(l.group)l.group.position.x=l.x
    if(l.hit){
      const [x,z]=world(l.x,.11)
      l.hit.x=x+offset.x;l.hit.z=z+offset.z
    }
  }
  function tick(){
    const p=G.player?.pos,now=performance.now()
    if(!offset||!p||now-last<5)return
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    const open=Math.abs(x)<4&&Math.abs(z)<3.4&&Math.abs(p.y-offset.y-base)<2.9
    const step=Math.min(.12,(now-last)/1000)*3.8
    last=now
    slide=Math.max(0,Math.min(1,slide+(open?step:-step)))
    for(const l of leaves){
      l.x=l.k*(half/2+(half+.05)*slide)
      sync(l)
    }
  }
  const apron=14
  // Shared finish at the glass and apron. Follow district.quad's a-c
  // diagonal on the plaza, including the final row meeting raw grade.
  const heights=new Map()
  function corner(x,z){
    if(z<=0)return base
    const key=z*32+x
    if(heights.has(key))return heights.get(key)
    const soil=ground(...world(x,z))
    const mix=Math.min(1,Math.max((z-1)/(apron-1),(Math.abs(x)-4)/10))
    const y=Math.max(soil,base+(soil-base)*mix)
    heights.set(key,y)
    return y
  }
  function level(x,z){
    if(z<=0)return base
    const i=Math.min(side-1,Math.floor(x)),j=Math.min(apron-1,Math.floor(z))
    const u=x-i,v=z-j,a=corner(i,j),c=corner(i+1,j+1)
    return v>=u?(1-v)*a+(v-u)*corner(i,j+1)+u*c:
      (1-u)*a+(u-v)*corner(i+1,j)+v*c
  }
  function tread(x,z){
    if(Math.abs(Math.abs(x)-axis)>sw/2||z>foot||z<=top)return
    return Math.min(n,1+Math.floor((foot-z)/run))*rise/n
  }
  const deck=(x,z)=>z<=top&&z>=back&&Math.abs(x)<=axis+sw/2
  const low=blocks.filter(p=>!p.stair&&p.y-p.h/2<1.85)
  const obstacles=blocks.filter(p=>p.z>=back-.01).map(p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.d])
  const opened=obstacles.concat(signs.map(k=>[k*(1.5*half+.05),0,.11,half,entryH,.08]))
  for(const l of leaves)obstacles.push(l.row=[l.x,0,.11,half,entryH,.08])
  const reviewObstacles=()=>leaves.every(l=>l.hit&&l.group)?opened:obstacles
  const corners=signs.flatMap(k=>[world(k*side,0),world(k*side,back)])
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  return {id,door,entryId:id+'-maua',approach:11,pitch:-.045,floorMapBounds,
    wall(){},roof(){return true},splitContact:()=>true,tickEntry:tick,
    components:[{id:'maua-glass',glass:true,lightSource:false},...lamps.map((position,i)=>({
      id:'lamp-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:position[2]<top?'1':'0',
        color:'#fff1da',control:'always',groupId:id}}))],
    paved(px,pz,pad=0){
      const [x,z]=local(px,pz)
      return Math.abs(x)<=side+pad&&z>=back-pad&&z<=apron+pad
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      tick()
      return (z<back&&z>=rear&&Math.abs(x)<=side)||
        low.some(p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)||
        leaves.some(l=>Math.abs(x-l.x)<=half/2&&Math.abs(z-.11)<=.04)
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>side||z<back||z>apron)return
      tick()
      // Solid risers have no lower passage. Two treads per frame used to
      // drop the walker to grade when the old .22 height gate failed.
      // Under the landing keep the ground route distinct.
      const h=tread(x,z)
      if(h!=null)return base+h
      const p=G.player?.pos
      if(deck(x,z)&&p&&offset&&p.y-offset.y-base>=rise-.38&&
        Math.hypot(px+offset.x-p.x,pz+offset.z-p.z)<1.2)return base+rise
      return level(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-base
      if(z>=0||z<back||Math.abs(x)>side||feet<-.32||feet>rise+2.6)return
      const h=tread(x,z)
      if(h!=null&&Math.abs(feet-h)>.6)return
      const plan=deck(x,z)&&feet>=rise-.2?f:g
      if(plan===g&&h==null&&feet>4.42)return
      const room=plan.rooms.find(r=>r===atrium?inAtrium(x,z):
        x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(!room&&h==null)return
      return {name,plans,id:plan.id,x,z,room:h!=null?'Escada':room.name,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(b,ctx){
      ground=ctx.ground;offset=ctx.offset
      let high=ground(ox,oz)
      for(let i=-7;i<=7;i++)for(let j=0;j<=20;j++){
        const h=ground(...world(i*2,back*j/20))
        if(Number.isFinite(h))high=Math.max(h,high)
      }
      for(let i=-4;i<=4;i++)high=Math.max(high,ground(...world(i,1)))
      heights.clear()
      base=high+.09
      if(!ctx.store)return
      for(const p of blocks){
        const [u,v]=world(p.x,p.z),y=base+offset.y+p.y
        ctx.store.add(ctx.solid(u+offset.x,v+offset.z,p.w/2,p.d/2,yaw,
          y-p.h/2,y+p.h/2,p.stair?'smooth':'wall',p.stair?{stair:true,noGrip:true}:null))
      }
      for(const l of leaves){
        const [u,v]=world(l.k*half/2,.11),y=base+offset.y
        l.hit=ctx.store.add(ctx.solid(u+offset.x,v+offset.z,half/2,.04,yaw,y,y+entryH,
          'smooth',{sweepRadius:2.5,noGrip:true}))
        sync(l)
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==0)return true
      const y0=base??b.base
      b.doors.push({...door,y:y0})
      for(const p of pieces){
        const [u,v]=world(p.x,p.z)
        box(u,y0+p.y,v,p.w,p.h,p.d,yaw+p.a,p.col)
      }
      const pt=(x,y,z)=>{
        const [u,v]=world(x,z)
        return [u,y0+y,v]
      }
      const tile=(x,z)=>pt(x,ground?corner(x,z)-y0:0,z)
      for(let i=-side;i<side;i++)for(let j=back;j<apron;j++){
        const col=j<0?((i+j)%2?'#eeeae1':'#ebe6dd'):((i+j)%2?'#bbb7ae':'#b5b2ab')
        quad(tile(i,j),tile(i,j+1),tile(i+1,j+1),tile(i+1,j),col)
      }
      // Taper measured along the two OSM edges. Ridge is lifted above the hall.
      const levels=[...new Set(rim.map(p=>p[1]))].sort((a,b)=>a-b)
      const span=z=>{
        const xx=[]
        rim.forEach(([x,t],i)=>{
          const [u,v]=rim[(i+1)%rim.length]
          if(z===t)xx.push(x)
          if((t-z)*(v-z)<0)xx.push(x+(u-x)*(z-t)/(v-t))
        })
        return [Math.min(...xx),Math.max(...xx)]
      }
      const ridge=z=>18-3.6*Math.max(0,z/75,(rear-z)/45)
      for(let j=1;j<levels.length;j++){
        const a=levels[j-1],b=levels[j],left=span(a),right=span(b)
        for(let k=0;k<2;k++){
          const p=pt(0,ridge(a),a),q=pt(0,ridge(b),b),u=pt(left[k],14.25,a),v=pt(right[k],14.25,b)
          quad(p,q,v,u,white);quad(u,v,q,p,'#d3dce0')
        }
      }
      const root=new T.Group()
      root.rotation.y=yaw;root.position.set(ox,y0,oz);parent.add(root)
      const glass=new T.MeshStandardMaterial({color:0x9aced9,roughness:.18,
        opacity:.22,transparent:true,side:T.DoubleSide,depthWrite:false})
      const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
      const trim=new T.MeshStandardMaterial({color:metal,roughness:.34})
      const frame=new T.MeshStandardMaterial({color:white,roughness:.58})
      const panel=(group,x,y,z,w,h)=>{
        const mesh=new T.Mesh(plane,glass)
        mesh.scale.set(w,h,1);mesh.position.set(x,y,z);mesh.onBeforeRender=tick
        group.add(mesh)
      }
      for(const p of panes)panel(root,p.x,p.y,p.z,p.w,p.h)
      for(const l of leaves){
        const group=l.group=new T.Group()
        group.position.set(l.x,0,.11);root.add(group)
        panel(group,0,1.5,0,half-.07,2.9)
        for(const k of signs){
          for(const [x,y,w,h] of [[k*(half-.035)/2,1.5,.035,3],[0,1.5+k*1.475,half,.05]]){
            const bar=new T.Mesh(cube,trim)
            bar.scale.set(w,h,.072);bar.position.set(x,y,0);group.add(bar)
          }
        }
      }
      const ribs=rails.slice()
      for(let z=Math.ceil(levels[0])+3;z<levels.at(-1);z+=5){
        for(const x of span(z))ribs.push([[0,ridge(z)-.23,z],[x,14.04,z],.48,white])
      }
      const up=new T.Vector3(0,1,0)
      for(const col of [white,metal]){
        const parts=ribs.filter(p=>p[3]===col)
        const mesh=new T.InstancedMesh(cube,col===white?frame:trim,parts.length)
        parts.forEach(([a,b,w],i)=>{
          const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A)
          const size=new T.Vector3(w,dir.length(),w)
          const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
          mesh.setMatrixAt(i,new T.Matrix4().compose(A.lerp(B,.5),q,size))
        })
        root.add(mesh)
      }
      if(offset)for(const [x,z,a] of seats){
        const [u,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+a).setPosition(u,y0,v),offset)
      }
      for(const [x,y,z] of lamps){
        if(y>10&&!(x===3&&z===-11||x===-3&&z===-32))continue
        const light=new T.PointLight(0xfff1da,y>6?95:20,y>6?18:8,2)
        light.position.set(x,y-.085,z);root.add(light)
      }
      return true
    }
  }
}

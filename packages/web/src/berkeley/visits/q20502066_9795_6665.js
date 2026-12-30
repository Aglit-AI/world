import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {handmade,preserved} from '../handmade.js'
// New Imperial Hotel, Jerusalem. © OpenStreetMap contributors.
// https://www.openstreetmap.org/way/290812336 and /way/551972654
// https://www.newimperial.com/wp-content/uploads/2018/11/homepage-location.jpg
// https://static.timesofisrael.com/www/uploads/2016/04/jaffa-gate-8894-imperial-e1574974725508-1024x640.jpg
// Five balcony axes and a narrow corner return. Levels and soffit inferred.
// Keep the mapped Samara tenant in the district's retail system.
import {recipe} from '../shops.js'
const id='jerusalem-new-imperial',name='New Imperial Hotel'
const stone='#d1b994',light='#eddec0',sand='#dfcba8',shade='#ad9473'
const rail='#403b39',recess='#443932',pane='#53606a',wood='#694839'
const height=13.2,head=4.05,half=1.52
export function apply(data,frame,key,i,j){
  if(i!==9795||j!==6665)return
  const front=frame.position(31.7767762,35.2280863)
  const back=frame.position(31.7768416,35.2280619)
  const west=frame.position(31.7767634,35.2279540)
  const east=frame.position(31.7767833,35.2281785)
  const near=([x,z],[u,v])=>Math.hypot(u-x,v-z)<1.15
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(preserved(h)||h.campusArt||h.model||h.profile||h.part||h.lift||h.residence||h.tiered||h.rim?.length!==1)continue
    const rim=h.rim[0]
    if(!rim.some(p=>near(p,back)))continue
    const edge=rim.findIndex((p,k)=>{
      const q=rim[(k+1)%rim.length]
      return near(p,east)&&near(q,west)||near(q,east)&&near(p,west)
    })
    if(edge<0)continue
    const cafe=frame.position(31.7767974,35.2281645)
    const art=hotel(rim,edge,front,west,back,cafe)
    if(!art)return
    Object.assign(h,handmade,{name,shape:'flat',pitched:false,unknown:false,levels:3,
      anchor:art.door,colour:stone,tile:sand,height,campusArt:art})
    pave(data,key,art,frame)
    return
  }
}
// The vector road bake skips the path tagged tunnel. Keep the mapped sett
// walkway on the terrain between ways 551972655 and 1084515001.
function pave(data,key,art,frame){
  const {path}=art
  const lane=frame.position(31.7768875,35.2280543)
  const [l,r,R,L]=path
  const ring=[l,r,R,[lane[0]+1.1,lane[1]],[lane[0]-1.1,lane[1]],L,...art.treadPath]
  const plaza={paths:[ring],surface:'paved',finish(ctx){
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(...ring[0])
    for(const p of ring.slice(1))ctx.lineTo(...p)
    ctx.closePath()
    ctx.fillStyle='#b9ac97'
    ctx.fill()
    ctx.lineWidth=.21
    ctx.strokeStyle='#847660'
    ctx.stroke()
    ctx.restore()
  }}
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  const west=Math.min(...xs)-.2,east=Math.max(...xs)+.2,north=Math.min(...zs)-.2,south=Math.max(...zs)+.2
  for(let x=Math.floor(west/128)*128;x<east;x+=128)for(let z=Math.floor(north/128)*128;z<south;z+=128){
    const k=key(x,z)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    data.cells.get(k).sites.push({kind:'plaza',siteId:id+'-walk',plaza,
      x0:Math.max(west,x),x1:Math.min(east,x+128),z0:Math.max(north,z),z1:Math.min(south,z+128)})
  }
}
function hotel(rim,edge,front,west,back,cafe){
  let a=rim[edge],b=rim[(edge+1)%rim.length]
  if(Math.hypot(a[0]-west[0],a[1]-west[1])>2)[a,b]=[b,a]
  const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),c=Math.cos(yaw),s=Math.sin(yaw)
  const t=c*(front[0]-a[0])-s*(front[1]-a[1]),X=a[0]+t*c,Z=a[1]-t*s
  const local=([x,z])=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const outline=rim.map(local)
  const [left]=local(a),[right]=local(b)
  const [rear,end]=local(rim.find(p=>Math.hypot(p[0]-back[0],p[1]-back[1])<1.15))
  if(end> -6||end< -9||Math.abs(rear)>2.7||left> -10||right<7)return
  const slope=rear/end,length=Math.hypot(rear,end)
  const inHall=(x,z)=>z>=end-.08&&z<=.08&&Math.abs(x-slope*z)<half
  const portal=(u,v,primary)=>{
    const [x,z]=world(u,v)
    return {id:id+(primary?'-square':'-lane'),x,z,length:half*2,normal:yaw+(primary?0:Math.PI),primary}
  }
  const door=portal(0,0,true),exit=portal(rear,end,false)
  const hall=[[-half,0],[half,0],[rear+half,end],[rear-half,end]]
  const room='Hotel passage'
  const plan={building:id,id:'G',floorLabel:'G',revision:1,estimated:true,partial:true,y:0,
    source:'https://www.openstreetmap.org/way/551972654',footprints:[],windows:[],furniture:[],
    rooms:[{id:'passage',name:room,kind:'hall',x:Math.min(0,rear)-half,z:end,
      w:2*half+Math.abs(rear),d:-end,visitRings:[hall]}],
    doors:[[0,0,2*half,0],[rear,end,2*half,0]],doorIds:[door.id,exit.id],
    features:[{id:door.id,x:0,z:0,kind:'exit',outdoors:true,publicEntry:true,to:[],name:'Omar Ibn El-Khattab Square'},
      {id:exit.id,x:rear,z:end,kind:'exit',outdoors:true,publicEntry:true,to:[],name:'Lane'}]}
  const bounds=[...rim,world(left,1.25),world(right,1.25)]
  const xs=bounds.map(p=>p[0]),zs=bounds.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  const contacts=[]
  // The through path is skew to the storefront. Split only its two thresholds.
  function segment(x,z,u,v,top=height){
    const l=Math.hypot(u-x,v-z)
    if(l>.05)contacts.push([(x+u)/2,(z+v)/2,l,.19,Math.atan2(z-v,u-x),top])
  }
  const spans=[]
  function span(x,z,u,v,lo){
    spans.push([x,z,u,v,lo])
    if(lo<0)segment(x,z,u,v,Math.max(Math.abs(z),Math.abs(v))<.05?4.92:height)
  }
  for(let k=0;k<outline.length;k++){
    let [x,z]=outline[k],[u,v]=outline[(k+1)%outline.length]
    if(x>u){[x,u]=[u,x];[z,v]=[v,z]}
    if(k===edge||Math.max(z,v)< -6){
      const center=k===edge?0:rear
      const at=p=>z+(v-z)*(p-x)/(u-x)
      const l=Math.max(x,center-half),r=Math.min(u,center+half)
      if(r>l){
        if(x<l)span(x,z,l,at(l),-2)
        span(l,at(l),r,at(r),head)
        if(u>r)span(r,at(r),u,v,-2)
        continue
      }
    }
    span(x,z,u,v,-2)
  }
  const lobby=reception(plan,slope,world,yaw,right,local,outline,left)
  const walls=[[1,0,end],[-1,0,lobby.hi],[-1,lobby.lo,end]]
  for(const [side,z,v] of walls)segment(side*half+slope*z,z,side*half+slope*v,v,head)
  return {id,door,roof:lobby.deck,tickEntry:lobby.tick,
    treadPath:[world(slope*lobby.lo-half,lobby.lo),world(-3.4,lobby.lo),
      world(-3.4,lobby.hi),world(slope*lobby.hi-half,lobby.hi)],path:hall.map(p=>world(...p)),entryId:door.id,approach:9,pitch:-.16,floorMapBounds,
    site:{retainShops:true},streetEdges:new Set([edge]),wall(){},splitContact:()=>true,
    blockedAt(px,pz){
      const [x,z]=local([px,pz])
      if(inHall(x,z)||lobby.inside(x,z))return false
      let hit=false
      for(let i=0,j=outline.length-1;i<outline.length;j=i++){
        const [a,b]=outline[i],[u,v]=outline[j]
        if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit
      }
      return hit
    },
    mapAt(px,pz,y){
      const [x,z]=local([px,pz])
      const zone=lobby.at(x,z,y)||(inHall(x,z)&&y>=-2&&y<=head?['G',room]:null)
      if(!zone)return
      return {name,id:zone[0],plans:lobby.plans,room:zone[1],x,z,planAngle:-yaw,obstacles:lobby.obstacles,outline:true}
    },
    interior(h,{ground,store,offset,solid,T,parent}){
      // OSM node 7090301385 lies in the eastern shop. Retain a loaded
      // listing, otherwise supply the same venue to the normal storefront
      // pass when local business details have not arrived with the tile.
      if(h.outlets&&!h.outlets.length){
        const title='Samara Restaurant Cafe'
        const existing=h.tenants?.find(t=>t.listing?.node===7090301385||t.name===title)
        const tenant=existing||{name:title,x:cafe[0],z:cafe[1],style:'coffee',
          theme:recipe('restaurant',null,title),listing:{node:7090301385,amenity:'restaurant',name:title}}
        const [a,b]=world((right+2.2)/2,0)
        h.outlets.push({...tenant,eave:h.eave,design:h.design,
          front:{a,c:b,nx:s,nz:c,yaw,i:edge,l:right-2.2,space:2.4}})
      }
      if(!store)return
      lobby.contacts(h,ground,store,offset,solid,T,parent)
      for(const [x,z,w,d,turn,top] of contacts){
        const [u,v]=world(x,z),base=offset.y+h.base
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,yaw+turn,base-2,base+top,'wall',{noGrip:true}))
      }
    },
    drawElevation(h,{i,box,signs}){
      if(i!==edge)return true
      for(const e of [door,exit])h.doors.push({...e,y:h.base})
      function put(x,y,z,w,H,d,color,turn=0){
        const [u,v]=world(x,z)
        box(u,h.base+y,v,w,H,d,yaw+turn,color)
      }
      function panel(x,z,u,v,lo,hi,tone){
        const span=Math.hypot(u-x,v-z)
        put((x+u)/2,(lo+hi)/2,(z+v)/2,span+.018,hi-lo,.1,tone,Math.atan2(z-v,u-x))
      }
      for(const [x,z,u,v,lo] of spans){
        if(Math.abs(z)+Math.abs(v)>.05){
          panel(x,z,u,v,lo,height,stone)
          continue
        }
        panel(x,0,u,0,lo,4.92,stone)
      }
      for(const [y,top] of [[4.92,8.83],[8.83,height]]){
        panel(left,0,right,0,y+2.76,top,stone)
        let prev=left
        for(const bay of lobby.bays){
          const r=bay===0?1.05:.89
          panel(prev,0,bay-r,0,y,y+2.76,stone)
          prev=bay+r
        }
        panel(prev,0,right,0,y,y+2.76,stone)
      }
      lobby.draw(put)
      for(const [side,start,finish] of walls){
        const x=side*half
        panel(x+slope*start,start,x+slope*finish,finish,-2,head,shade)
        const count=Math.max(1,Math.round(start-finish))
        for(let row=-3;row<9;row++){
          const shift=(row&1)*.5
          for(let k=0;k<count+shift;k++){
            const a=Math.max(0,k-shift)/count,b=Math.min(count,k+1-shift)/count
            const z=start+(finish-start)*(a+b)/2
            put(x+slope*z-side*.05,.225+row*.45,z,.078,.43,length*(start-finish)/-end*(b-a)-.021,
              [sand,stone,'#c4ae8c','#ccb898','#d7c6a7'][(k*3+2*row+10)%5],Math.atan(slope))
          }
        }
      }
      const mid=(lobby.hi+lobby.lo)/2
      put(slope*mid-half,3.81,mid,.29,.47,(lobby.hi-lobby.lo)*length/-end,sand,Math.atan(slope))
      put(rear/2,head+.09,end/2,2*half+Math.abs(rear)+.1,.18,-end,sand)
      for(const f of [.16,.5,.84]){
        put(rear*f,head-.08,end*f,.49,.17,.49,rail)
        put(rear*f,head-.2,end*f,.35,.13,.35,'#ffe9ab')
      }
      signs.push({name:"Imperial Hotel",theme:{tint:"#493d32"},plate:true,eave:h.base+5.1,front:{nx:s,nz:c,a:X+s*.43,c:Z+c*.43,l:3.12}})
      frontage(put,left,right,h.outlets?.length>0)
      return true
    }}
}

function facadeAxes(left,right){
  return [(left-2)*.75+1,(left-2)*.25-1,0,2+(right-2)*.25,2+(right-2)*.75]
}
function frontage(put,left,right,cafe){
  const width=right-left,mid=(left+right)/2
  function balcony(x,y,w){
    const d=w>2?1.16:.72
    put(x,y,d/2,w+.18,.18,d+.1,shade)
    put(x,y+.09,d/2,w+.24,.09,d+.14,light)
    for(const h of [.23,.92,1.1])put(x,y+h,d,w,.045,.05,rail)
    const count=Math.ceil(w/.18)
    for(let k=0;k<=count;k++)put(x+w*(k/count-.5),y+.63,d,.034,.94,.045,rail)
    for(const side of [-1,1]){
      put(x+side*w/2,y+1.1,d/2,.045,.055,d,rail)
      for(let k=0;k<6;k++)put(x+side*w/2,y+.63,d*(k+.5)/6,.035,.94,.035,rail)
    }
  }
  // Narrow outer pilasters, deep central order and continuous string courses.
  for(const y of [4.55,8.75,12.98]){
    put(mid,y,.075,width,.24,.23,sand)
    put(mid,y+.14,.15,width+.08,.084,.31,light)
  }
  for(let k=0;k<=6;k++){
    const x=left+k*width/6
    put(x,13.64,-.15,.39,.93,.42,sand)
    put(x,14.12,-.15,.51,.12,.54,light)
    if(k===0||k===6||k===3)put(x,14.33,-.15,.19,.32,.22,stone)
  }
  put(mid,13.92,-.15,width,.06,.07,rail)
  for(let k=0;k<115;k++)put(left+(k+.5)*width/115,13.55,-.15,.032,.75,.043,rail)
  for(const side of [-1,1]){
    for(const y of [0,4.73,8.93]){
      const x=side*1.83
      put(x,y+2.02,.22,.42,4.1,.47,sand)
      for(const dy of [.24,3.83])put(x,y+dy,.24,.65,.28,.59,light)
      put(x,y+3.6,.22,.53,.16,.51,shade)
    }
  }
  // Rusticated joints between the paired western shopfronts and the portico.
  for(const [l,r] of [[left,-2.16],[2.16,right]]){
    for(let row=0;row<10;row++){
      const y=.23+row*.445
      for(let k=0;k<5;k++){
        const w=(r-l)/5
        put(l+(k+.5)*w,y,.04,w-.025,.421,.088,[stone,'#d6bf9e','#d1bb99'][((row+2)*k+row)%3])
      }
    }
  }
  const bays=facadeAxes(left,right)
  for(const [index,x] of bays.entries()){
    const w=x===0?2.26:1.94
    for(const y of [4.78,8.98]){
      for(const side of [-1,1])put(x+side*(w/2+.12),y+1.5,.18,.19,3,.24,sand)
      put(x,y+2.98,.19,w+.59,.21,.33,sand)
      put(x,y+3.15,.23,w+.78,.12,.46,light)
      put(x,y+3.32,.15,.31,.22,.22,stone)
      balcony(x,(y<5?4.92:8.83)-.135,w+.2)
    }
    if(x===0||cafe&&index>=3)continue
    const span=x<0?3.46:2.57
    put(x,1.55,.05,span,3.3,.16,recess)
    put(x,1.4,.16,span-.3,2.84,.08,'#746353')
    for(let k=0;k<15;k++)put(x,.15+k*.18,.21,span-.34,.029,.034,'#9b8870')
    for(let k=-8;k<=8;k++){
      const dx=span*k/17,h=.68-.54*(k/8)**2
      put(x+dx,3.03+h/2,.08,span/17+.01,h,.17,rail)
      put(x+dx,3.04+h,.16,span/17+.016,.21,.29,sand)
    }
    put(x,2.93,.57,span+.22,.13,1.14,'#3b4b4a')
    put(x,2.84,1.1,span+.21,.17,.09,'#2d3939')
  }
  put(0,4.32,.24,3.3,.48,.53,sand)
  put(0,4.54,.31,3.56,.1,.68,light)
  // The narrow corner bays carry tall round-headed windows.
  for(const y of [4.78,8.98]){
    const x=left+1.05
    put(x,y+1.15,.12,1.05,2.34,.18,recess)
    put(x,y+1.1,.23,.86,2.16,.08,pane)
    put(x,y+1.13,.3,.06,2.25,.08,rail)
    for(let n=-6;n<=6;n++){
      const dx=n*.084,H=Math.sqrt(.55*.55-dx*dx)
      put(x+dx,y+2.27+H/2,.11,.086,H,.23,rail)
      put(x+dx,y+2.27+H,.2,.09,.17,.27,sand)
    }
    balcony(x,y,1.36)
  }
  // The west return faces Latin Patriarchate Road.
  for(const z of [-2.05,-5.04]){
    const x=left+.182*z
    for(const y of [4.8,9]){
      put(x,y+1.36,z,.27,2.82,2.17,sand,.18)
      for(const side of [-1,1]){
        put(x-.16+side*.09,y+1.35,z+side*.51,.09,2.55,.88,pane,.18)
        put(x-.23+side*.09,y+2.43,z+side*.51,.11,.31,.96,rail,.18)
      }
      put(x-.32,y,z,.69,.17,2.43,light,.18)
      put(x-.63,y+.94,z,.05,.06,2.35,rail,.18)
      for(let j=-6;j<=6;j++)put(x-.63+j*.032,y+.5,z+j*.18,.035,.92,.035,rail)
    }
  }
}

// Reviews describe the approach through the alley and about thirty steps
// to the front desk. West orientation and floor divisions are inferred.
// https://www.tripadvisor.co.uk/Hotel_Review-g293983-d308469-Reviews-or10-New_Imperial_Hotel-Jerusalem_Jerusalem_District.html
function reception(plan,slope,world,yaw,right,local,outline,left){
  const lo=-5.44,hi=-3.16,zMid=(lo+hi)/2
  const first=-3.18,last=-10.38,outer=-12.18,level=4.92,roof=8.83
  const jamb=z=>slope*z-half,stairId=id+'-main-stair'
  const feature=(x,to)=>({id:stairId,kind:'stairs',name:'Main stair',x,z:zMid,to:[to]})
  const flight={id:'steps',name:'Main stair',kind:'stairs',x:last,z:lo,w:first-last,d:hi-lo}
  plan.revision=2
  plan.rooms.push({...flight,x:last,w:jamb(hi)-last,visitRings:[[[last,lo],[jamb(lo),lo],[jamb(hi),hi],[last,hi]]]})
  plan.features.push(feature(first-.22,'1'))
  plan.doors.push([jamb(zMid),zMid,0,hi-lo])
  plan.doorIds.push(stairId+'-foot')
  const upper={building:id,id:'1',floorLabel:'1',revision:2,estimated:true,partial:true,y:level,
    rooms:[flight,{id:'reception',name:'Reception',kind:'hall',x:outer,z:lo,w:13.78,d:-lo,
      visitRings:[[[outer,lo],[last,lo],[last,hi],[1.6,hi],[1.6,0],[outer,0]]]}],
    doors:[[last,zMid,0,hi-lo]],doorIds:[stairId+'-head'],features:[feature(last+.23,'G')],
    footprints:[],windows:[],furniture:[[-5.05,-2.52,2.92,.77],[-7.2,-.51,2.18,.76]]}
  const pieces=[],blocks=[],obstacles=[]
  const add=(x,y,z,w,h,d,tone,kind)=>{
    pieces.push([x,y,z,w,h,d,tone])
    if(kind){
      blocks.push([x,y,z,w,h,d,kind])

    }
  }
  const slab=(x0,x1,z0,z1,y,thick,color,kind)=>add((x0+x1)/2,y-thick/2,(z0+z1)/2,
    x1-x0,thick,z1-z0,color,kind)
  const brass='#bc9354',oak='#754832',tile='#d4bda2',dark='#442e29',cream='#ede0c9'
  // The landing and lobby use separate slabs to leave the whole stairwell open.
  slab(outer,last,lo,hi,level,.2,tile,'roof')
  slab(outer,1.6,hi,0,level,.2,tile,'roof')
  slab(outer,1.6,lo,0,roof,.16,cream,'roof')
  slab(first,1.6,lo,hi,level,.2,tile,'roof')
  for(const z of [lo,hi]){
    const end=last
    add((end+jamb(z))/2,(roof-1)/2,z,jamb(z)-end,roof+1,.14,sand,'wall')
  }
  add(-12.22,6.75,-2.76,.12,4.08,5.52,stone,'wall')


  add((first+1.6)/2,6.75,hi,1.6-first,4.08,.14,sand,'wall')
  add(first,6.81,zMid,.1,3.81,hi-lo,cream,'wall')
  // A tiled gallery with a dark border, a long woven runner and wall lights.
  for(let k=0;k<22;k++){
    const x=outer+.31+k*.62
    for(let j=0;j<5;j++)add(x,level+.006,-2.85+j*.6,.609,.012,.586,
      (j+k)%2?'#d6c6ae':'#e0d2bb')
  }
  add(-7.48,level+.024,-1.47,7.8,.022,1.18,'#71372e')
  for(const z of [-1.98,-.96])add(-7.48,level+.04,z,7.68,.012,.05,brass)
  for(let k=0;k<22;k++)add(-11.09+k*.34,level+.04,-1.47,.12,.012,.24,'#b88050')
  for(const x of [-11.25,-8.4,-5.5,-2.6,.48]){
    add(x,roof-.21,-1.52,.53,.15,.53,dark)
    add(x,roof-.32,-1.52,.41,.13,.41,'#fff1c4')
    if(x!==-2.6&&x!==-11.25)continue
    add(x,level+1.67,-.17,1.12,1.65,.11,oak)
    add(x,level+1.67,-.24,.98,1.48,.05,brass)
    add(x,level+1.67,-.28,.9,1.39,.04,'#72554a')
    for(let k=0;k<5;k++)add(x-.32+k*.16,level+1.67,-.31,.058,1.23,.02,k%2?brass:'#a75e3d')
  }
  // Desk, workstation, pigeonholes and the coffee shelf.
  add(-5.05,level+.52,-2.52,2.92,1.04,.77,oak,'wall')
  add(-5.05,level+1.07,-2.52,3.05,.12,.86,dark)
  for(let k=0;k<7;k++)add(-6.28+k*.41,level+.55,-2.12,.34,.77,.055,'#965d3e')
  add(-5.2,level+1.35,-2.55,.08,.5,.09,rail)
  add(-5.2,level+1.56,-2.55,.74,.44,.08,rail)
  add(-5.2,level+1.56,-2.5,.65,.35,.02,'#708d97')
  add(-4.06,level+1.2,-2.39,.22,.13,.19,brass)
  for(let i=0;i<6;i++)add(-5.14,level+1.44+i*.19,-3.01,2.25,.035,.18,oak)
  for(let i=0;i<9;i++)add(-6.24+i*.275,level+1.91,-3.01,.032,1,.18,dark)
  add(-1.65,level+.5,-2.78,1.64,1,.58,oak,'wall')
  add(-1.88,level+1.32,-2.8,.59,.64,.41,rail)
  for(let i=0;i<3;i++)add(-1.46+i*.16,level+1.07,-2.66,.12,.14,.12,cream)
  add(-7.2,level+.23,-.51,2.18,.46,.76,'#354b60','wall')
  add(-7.2,level+.68,-.25,2.18,.65,.23,'#384f6a','wall')
  for(const x of [-8.16,-6.24])add(x,level+.61,-.51,.22,.32,.76,'#425f76')
  // Twin room above the eastern shops. Furnishing reference:
  // https://www.newimperial.com/wp-content/uploads/2018/11/homepage-roomswithhistpry.jpg
  // The room position, bathroom and partition positions are inferred.
  const bays=facadeAxes(left,right)
  const windows=[]
  const partitions=[{x:1.64,z:-1.57,axis:1,width:1.52,travel:-1.6,progress:0},
    {x:3.17,z:hi,axis:0,width:1.38,travel:1.46,progress:0}]
  upper.rooms.push({id:'twin',name:'Twin room',kind:'bedroom',x:1.64,z:lo,w:6.66,d:-lo,
    visitRings:[[[1.64,hi],[4.8,hi],[4.8,lo],[8.3,lo],[8.3,0],[1.64,0]]]},
    {id:'bath',name:'Bathroom',kind:'bathroom',x:1.64,z:lo,w:3.16,d:hi-lo})
  upper.windows=windows
  upper.doors.push([1.64,-1.57,0,1.52],[3.17,hi,1.38,0])
  upper.doorIds.push(id+'-twin',id+'-bath')
  upper.furniture.push([5.63,-4.26,1.09,2.07],[7.45,-4.26,1.09,2.07],
    [6.54,-4.93,.52,.65],[2.13,-4.9,.56,.86],[4.31,-4.87,.88,.92])
  const roomAt=(x,z)=>x>=1.6&&x<8.3&&z>lo&&z<0?(z<hi&&x<4.8?'Bathroom':'Twin room'):null
  slab(1.6,8.34,lo,0,level,.19,tile,'roof')
  slab(1.6,8.34,lo,0,roof,.17,cream,'roof')
  const wall=(x,z,w,d)=>add(x,(level+roof)/2,z,w,roof-level,d,cream,'wall')
  wall(8.34,lo/2,.12,-lo)
  wall(4.98,lo,6.7,.12)
  wall(4.8,(hi+lo)/2,.12,hi-lo)
  wall(1.64,-.405,.17,.81)
  wall(1.64,(lo-2.33)/2,.17,-2.33-lo)
  wall(2.06,hi,.84,.17)
  wall(4.33,hi,.94,.17)
  for(const {x,z,width,axis} of partitions){
    add(x,(level+2.4+roof)/2,z,axis ? .18:width,roof-level-2.4,axis?width:.18,cream,'wall')
    add(x,level+2.42,z,axis ? .225:width+.19,.13,axis?width+.19:.225,oak)
    for(const s of [-1,1])add(x+(axis?0:s*width/2),level+1.2,z+(axis?s*width/2:0),
      axis ? .21:.083,2.4,axis ? .083:.21,oak)
  }
  for(let i=0;i<11;i++)for(let j=0;j<9;j++)
    add(1.92+i*.61,level+.006,-.31-j*.6,.596,.012,.588,j%2?'#e3d7c3':'#ddd1bd')
  for(const x of [5.63,7.45]){
    add(x,level+.23,-4.26,1.09,.46,2.07,oak,'wall')
    add(x,level+.66,-5.28,1.16,1.32,.11,dark,'wall')
    add(x,level+.52,-4.26,1.11,.2,2.02,'#fff6df')
    add(x,level+.73,-4.92,.86,.22,.43,'#fffaec')
    add(x,level+.635,-3.78,1.14,.14,1.08,'#a84237')
    for(let k=-4;k<=4;k++)add(x+k*.115,level+.71,-3.78,.035,.014,1.07,
      k%2?'#e39556':'#782b2c')
    add(x,level+1.7,-5.31,.75,.58,.07,oak)
    add(x,level+1.7,-5.26,.66,.49,.06,'#b08c60')
  }
  add(6.54,level+.32,-4.93,.52,.64,.65,oak,'wall')
  add(6.54,level+.88,-4.93,.062,.48,.06,brass)
  add(6.54,level+1.14,-4.93,.34,.32,.32,'#ffeab6')
  add(5.36,level+.023,-2,2.6,.03,1.32,'#862f29')
  for(const z of [-2.54,-1.46])add(5.36,level+.045,z,2.41,.02,.07,brass)
  // Sink, mirror, WC and a tiled shower recess.
  add(2.08,level+.44,-4.91,.6,.88,.89,oak,'wall')
  add(2.1,level+.91,-4.91,.65,.14,.91,'#fffbee')
  add(1.8,level+1.09,-4.91,.09,.23,.08,brass)
  add(1.76,level+1.66,-4.91,.06,.86,.78,'#a7bec3')
  add(3.19,level+.24,-4.98,.51,.48,.71,'#faf8ed','wall')
  add(3.19,level+.65,-5.22,.54,.69,.2,'#fffef2')
  add(4.27,level+.056,-4.85,.9,.09,.98,'#afa696')
  add(4.34,level+1.35,-5.34,.058,1.6,.072,rail)
  add(4.34,level+2.15,-5.18,.23,.07,.32,rail)
  for(const [x,z] of [[3.2,-4.1],[5.52,-2.18]]){
    add(x,roof-.22,z,.59,.1,.59,oak)
    add(x,roof-.31,z,.48,.11,.48,'#fff2d6')
  }
  // The rear return and room divisions are estimates. Keep both flights
  // independent of the passage walls and leave the roof stair open to sky.
  const rear=-7.14,mid=(rear+lo)/2,start=-1.26,finish=5.7,east=8.34
  const flights=[[last,first,level,roof],[start,finish,roof,height]]
  const rect=(id,name,kind,x,u,z,v)=>({id,name,kind,x,z,w:u-x,d:v-z})
  const stair=(n,x,to)=>({id:id+'-return-'+n,kind:'stairs',name:n?'Terrace stair':'Upper stair',x,z:mid,to:[to]})
  const steps=flights.map(([a,b],k)=>rect('flight'+k,stair(k).name,'stairs',a,b,rear,lo))
  const floor=(label,y)=>({building:id,id:label,floorLabel:label,revision:4,estimated:true,partial:true,y,
    rooms:[],doors:[],doorIds:[],features:[],footprints:[],windows:[],furniture:[]})
  const second=floor('2',roof),terrace=floor('R',height)
  upper.revision=4
  upper.rooms.push(rect('turn','Landing','hall',outer,last,rear,lo),steps[0])
  upper.features.push(stair(0,last+.18,'2'))
  upper.doors.push([(outer+last)/2,lo,last-outer,0])
  upper.doorIds.push(id+'-turn')
  second.rooms.push(...steps,rect('landing','Landing','hall',first,start,rear,lo),
    rect('hall','Gallery','hall',first,1.52,lo,0))
  second.features.push(stair(0,first-.18,'1'),stair(1,start+.18,'R'))
  terrace.features.push(stair(1,finish-.21,'2'))
  terrace.rooms.push(steps[1],{...rect('deck','Roof terrace','hall',outer,east,rear,0),
    visitRings:[[[outer,rear],[start,rear],[start,lo],[finish,lo],[finish,rear],[east,rear],[east,0],[outer,0]]]})
  slab(outer,last,rear,lo,level,.18,tile,'roof')
  slab(first,start,rear,lo,roof,.18,tile,'roof')
  const partition=(a,b,z,v,y,top)=>add((a+b)/2,(top+y)/2,(z+v)/2,b-a,top-y,v-z,cream,'wall')
  partition(outer-.1,outer,rear,-.1,level,height)
  partition(east,east+.1,rear,0,roof,height)
  partition(outer,east,rear-.09,rear,level,height)
  partition(outer,first,lo-.06,lo+.06,roof,height)
  partition(start,east,lo-.06,lo+.06,roof,height)
  partition(first,start,lo-.06,lo+.06,roof+2.72,height)
  partition(outer,last,lo-.06,lo+.06,level+2.72,roof)
  for(const [a,b,y,top] of flights){
    const tread=(b-a)/26
    for(let i=0;i<26;i++){
      const x=a+(i+.5)*tread,r=y+(top-y)*(i+1)/26
      add(x,r-.15,mid,tread,.3,lo-rear,kStone(i),'stair')
      add(x-.41*tread,r-.023,mid,.046,.046,lo-rear,light)
      if(i%4===0)for(const z of [rear+.1,lo-.1])add(x,r+.47,z,.045,.95,.045,brass)
      if(i%9===3&&r+2.1<height){
        add(x,r+1.7,rear+.06,.26,.4,.13,rail)
        add(x,r+1.7,rear+.14,.18,.31,.06,'#ffe7ae')
      }
    }
  }
  function kStone(i){return i%2?tile:sand}
  // Two rooms off a common gallery. Reuse the moving panel transform.
  for(const [a,b,x,label,key,beds] of [[outer,first,first,'Family room','family',[-11,-9.22,-7.44]],
    [1.52,east,1.52,'Double room','double',[5.68]]]){
    second.rooms.push(rect(key,label,'bedroom',a,b,lo,0))
    second.doors.push([x,-2.6,0,1.6])
    second.doorIds.push(id+'-'+key)
    partitions.push({x,z:-2.6,y:roof,axis:1,width:1.6,travel:-1.66,progress:0})
    for(const [z,v,y] of [[lo,-3.4,roof],[-1.8,0,roof],[-3.4,-1.8,roof+2.38]])
      partition(x-.07,x+.07,z,v,y,height)
    for(const u of beds){
      const w=beds.length===1?1.98:1.12
      second.furniture.push([u,-4.18,w,2.12])
      add(u,roof+.28,-4.18,w,.56,2.12,dark,'wall')
      add(u,roof+.64,-4.18,w,.19,2.12,'#fff5df')
      add(u,roof+.79,-5.24,w+.1,1.58,.12,oak)
      add(u,roof+.79,-4.8,w-.23,.14,.47,light)
      add(u,roof+.75,-3.81,w+.04,.08,1.39,'#902f39')
      for(let i=0;i<7;i++)add(u,roof+.795,-3.22-i*.19,w,.014,.031,'#e3ae7a')
    }
    for(const u of [beds[0]-(beds.length===1?1.42:.88),beds.at(-1)+(beds.length===1?1.42:.88)]){
      add(u,roof+.32,-4.87,.51,.64,.62,oak,'wall')
      add(u,roof+.87,-4.87,.06,.46,.06,brass)
      add(u,roof+1.12,-4.87,.32,.28,.32,'#ffe3ac')
    }
    const u=x+(x<0?-1:1)*1.33
    add(u,roof+1.22,-4.91,1.88,2.44,.72,oak,'wall')
    for(const sign of [-1,1]){
      add(u+sign*.46,roof+1.24,-4.54,.87,2.25,.06,wood)
      add(u+sign*.08,roof+1.17,-4.48,.045,.28,.07,brass)
    }
    second.furniture.push([u,-4.91,1.88,.72])
  }
  // Main balcony axes from the square photographs. Depth, thresholds and
  // bi-parting glazed sliders are inferred. Both leaves share a sensor.
  const balconies=[]
  for(const [floor,y] of [[upper,level],[second,roof]]){
    let prev=outer
    for(const [i,x] of bays.entries()){
      const w=x===0?2.26:1.94,r=w/2-.08,halfDeck=w/2+.1
      const key=id+'-balcony-'+floor.id+'-'+i
      const deck=rect(key,'Balcony','balcony',x-halfDeck,x+halfDeck,0,1.18)
      floor.rooms.push(deck)
      floor.doors.push([x,0,r*2,0])
      floor.doorIds.push(key)
      floor.windows.push([x,0,2*r,0])
      balconies.push({x,y,r,halfDeck,floor:floor.id})
      // The decorative outer surround and the collision opening share limits.
      blocks.push([(prev+x-r)/2,y+1.19,0,x-r-prev,2.38,.12,'wall'])
      prev=x+r
      blocks.push([x,y+2.7,0,2*r,.64,.12,'wall'])
      blocks.push([x,y-.11,.56,2*halfDeck,.22,1.24,'roof'])
      blocks.push([x,y+.49,1.16,2*halfDeck,.98,.06,'wall'])
      for(const side of [-1,1]){
        blocks.push([x+side*halfDeck,y+.49,.58,.06,.98,1.16,'wall'])
        partitions.push({x:x+side*r/2,z:0,y,axis:0,width:r,travel:side*(r+.02),progress:0,sensor:x})
        add(x+side*(r+.038),y+1.35,-.065,.073,2.7,.14,oak)
        for(let j=0;j<4;j++)add(x+side*(r+.11+j*.068),y+1.42,-.22-.055*(j%2),
          .081,2.78,.099,j%2?'#945046':'#c38467')
      }
      add(x,y+2.42,-.05,w,.079,.16,oak)
      add(x,y+2.6,-.05,.06,.3,.13,oak)
      add(x,y+2.79,-.05,w,.074,.15,oak)
      add(x,y+2.93,-.23,w+.88,.056,.058,brass)
    }
    blocks.push([(prev+east)/2,y+1.19,0,east-prev,2.38,.12,'wall'])
  }
  add(-1.32,roof+.015,-2.75,1.7,.03,5.09,'#893537')
  for(const x of [-2.08,-.56])add(x,roof+.034,-2.75,.04,.012,5.06,brass)
  // Iron balusters on stone curbs, including a return at the stair opening.
  function guard(a,b,z,v){
    const w=b-a,d=v-z,n=Math.ceil((w+d)/.19)
    add((a+b)/2,height+.14,(z+v)/2,w+.13,.28,d+.13,sand)
    for(const y of [.31,.91,1.01])add((a+b)/2,height+y,(z+v)/2,w+.06,.056,d+.06,rail)
    for(let i=0;i<=n;i++)add(a+i*w/n,height+.64,z+i*d/n,.036,.74,.037,rail)
    blocks.push([(a+b)/2,height+.51,(z+v)/2,w+.1,1.02,d+.1,'wall'])
  }
  guard(outer,east,rear,rear)
  for(const x of [outer,east])guard(x,x,rear,-.16)
  guard(start,finish,lo,lo)
  guard(start,start,rear,lo)
  blocks.push([(outer+east)/2,height+.4,-.15,east-outer,.8,.15,'wall'])
  const tables=[-9.7,-5.71,-1.72,2.27]
  for(const x of tables){
    terrace.furniture.push([x,-2.74,.98,.98])
    blocks.push([x,height+.39,-2.74,.88,.78,.88,'wall'])
    for(const side of [-1,1]){
      const u=x+side*.97
      terrace.furniture.push([u,-2.74,.52,.54])
      add(u,height+.43,-2.74,.52,.09,.54,light,'wall')
      for(const k of [-1,1])for(const j of [-1,1])
        add(u+k*.21,height+.2,-2.74+j*.22,.044,.4,.044,cream)
      for(let i=0;i<6;i++)add(u+side*.24,height+.69,-2.96+i*.088,.046,.48,.055,light)
      add(u+side*.24,height+.94,-2.74,.067,.06,.55,cream)
    }
    add(x,height+.26,-.68,1.08,.52,.48,'#9b5f45','wall')
    for(let i=-2;i<=2;i++)add(x+i*.19,height+.55,-.68,.2,.26+.09*(i%2),.39,i%2?'#577135':'#678047')
  }
  function deck(b,cap,{tri}){
    // Trim the surveyed outline into four fields around the stairwell.
    function clip(poly,axis,t,sign){
      const out=[]
      poly.forEach((p,i)=>{
        const q=poly[(i+1)%poly.length],d=p[axis]-t,e=q[axis]-t
        if(sign*d>=0)out.push(p)
        if(d*e<0)out.push(p.map((v,j)=>v+(q[j]-v)*d/(d-e)))
      })
      return out
    }
    const middle=clip(clip(outline,0,start,1),0,finish,-1)
    const point=p=>{const [x,z]=world(...p);return [x,cap+.034,z]}
    for(const ring of [clip(outline,0,start,-1),clip(outline,0,finish,1),
      clip(middle,1,rear,-1),clip(middle,1,lo,1)]){
      for(let i=2;i<ring.length;i++){
        const a=ring[0],p=ring[i-1],q=ring[i]
        const flip=(p[0]-a[0])*(q[1]-a[1])>(p[1]-a[1])*(q[0]-a[0])
        tri(point(a),point(flip?q:p),point(flip?p:q),'#64844a',false)
      }
    }
    return {clipped:true,height(x,z){
      const [u,v]=local([x,z])
      return u>start&&u<finish&&v>rear&&v<lo?-1e6:cap
    }}
  }
  slab(outer,east,lo,0,height-.02,.15,cream)
  slab(outer,start,rear,lo,height-.02,.15,cream)
  slab(finish,east,rear,lo,height-.02,.15,cream)
  // Map access uses lower elevations, while render boxes use centers.
  for(const [x,y,z,w,h,d,kind] of blocks){
    if(kind==='wall')obstacles.push([x,y-h/2,z,w,h,d])
  }
  let lastTime=0,origin,datum
  function sync(leaf){
    const dx=leaf.axis?0:leaf.progress*leaf.travel,dz=leaf.axis?leaf.progress*leaf.travel:0
    const x=leaf.x+dx,z=leaf.z+dz
    leaf.node.position.set(x,leaf.y??level,z)
    const [a,b]=world(x,z)
    leaf.hit.x=a+origin.x;leaf.hit.z=b+origin.z
  }
  function tick(px,pz){
    if(!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-lastTime)*.001)
    lastTime=now
    const p=G.player?.pos
    if(!p)return
    const [x,z]=local([p.x-origin.x,p.z-origin.z])
    for(const leaf of partitions){
      const dx=x-(leaf.sensor??leaf.x),dz=z-leaf.z
      const near=Math.abs(p.y-origin.y-datum-(leaf.y??level))<1.9&&Math.abs(leaf.axis?dx:dz)<(leaf.sensor!=null?1.75:2.6)&&Math.abs(leaf.axis?dz:dx)<1.37
      const next=Math.max(0,Math.min(1,leaf.progress+dt*(near?4:-2)))
      if(leaf.progress!==next){leaf.progress=next;sync(leaf)}
    }
  }
  function install(T,parent,h,offset,store,solid,foot){
    origin=offset;datum=h.base
    const root=new T.Group()
    const [a,b]=world(0,0)
    root.position.set(a,h.base,b);root.rotation.y=yaw;parent.add(root)
    const unit=new T.BoxGeometry(),timber=new T.MeshLambertMaterial({color:oak})
    const bronze=new T.MeshLambertMaterial({color:brass})
    const glass=new T.MeshPhongMaterial({color:0xb5c7d3,transparent:true,opacity:.26,depthWrite:false})
    function mesh(node,x,y,z,w,h,d,mat){
      const part=new T.Mesh(unit,mat)
      part.position.set(x,y,z);part.scale.set(w,h,d);node.add(part)
      return part
    }
    for(const {x,y,r} of balconies)mesh(root,x,y+2.59,0,r*2,.36,.036,glass)
    for(const [x,u,y,v] of flights)for(const z of [rear+.1,lo-.1]){
      const bar=mesh(root,(x+u)/2,(y+v)/2+1,z,Math.hypot(u-x,v-y),.082,.08,timber)
      bar.rotation.z=Math.atan2(v-y,u-x)
    }
    function seat(x,y,z,ang,w,allowed){
      const [u,v]=world(x,z)
      const matrix=new T.Matrix4().makeRotationY(yaw+ang)
        .scale(new T.Vector3(w/2.78,.46/.52,1)).setPosition(u,h.base+y,v)
      addBench(parent,matrix,offset,{get inside(){
        const p=G.player?.pos
        return p&&allowed(...local([p.x-offset.x,p.z-offset.z]))
      }})
    }
    seat(-7.2,level,-.51,Math.PI,2.18,(x,z)=>x<1.57&&z>hi&&z<0)
    const ivory=new T.MeshLambertMaterial({color:'#f7ecd3',side:T.DoubleSide})
    function round(x,y,r,t,d){
      const m=new T.Mesh(new T.CylinderGeometry(t,r,d,16),ivory)
      m.position.set(x,height+y,-2.74);root.add(m)
    }
    for(const x of tables){
      round(x,.745,.5,.5,.068)
      round(x,.38,.056,.056,.71)
      round(x,.04,.29,.25,.08)
      round(x,1.55,.026,.026,1.65)
      round(x,2.39,x===tables[2]?.17:1.43,.036,x===tables[2]?1.44:.58)
      for(const side of [-1,1])seat(x+side*.97,height,-2.74,-side*Math.PI/2,.52,
        (u,v)=>v>lo&&v<-.18&&side*(u-x)>.32)
    }
    const run=first-last,rise=level-foot
    for(const z of [lo+.12,hi-.12]){
      const bar=mesh(root,(first+last)/2,(level+foot)/2+1,z,Math.hypot(run,rise),.089,.086,timber)
      bar.rotation.z=-Math.atan2(rise,run)
    }
    for(const leaf of partitions){
      const {x,z,width,axis}=leaf
      const node=leaf.node=new T.Group()
      root.add(node)
      node.rotation.y=axis?-Math.PI/2:0
      if(leaf.sensor!=null){
        mesh(node,0,1.19,0,width-.04,2.32,.03,glass)
        for(const side of [-1,1])mesh(node,side*(width/2-.023),1.19,0,.046,2.38,.06,timber)
        for(const y of [.045,.78,1.57,2.34])mesh(node,0,y,0,width,.062,.06,timber)
        mesh(node,-Math.sign(leaf.travel)*(width/2-.095),1.1,-.05,.034,.24,.078,bronze)
      }else{
      mesh(node,0,1.19,0,width,2.38,.06,timber)
      for(const side of [-1,1]){
        for(const y of [.56,1.78])for(const k of [-1,1]){
          mesh(node,k*(width/2-.17),y,.038*side,.033,.81,.017,bronze)
          mesh(node,0,y+k*.405,.038*side,width-.31,.033,.017,bronze)
        }
        mesh(node,-Math.sign(leaf.travel)*(width/2-.11),1.13,.062*side,.041,.28,.062,bronze)
      }
      }
      const [u,v]=world(x,z),y=offset.y+h.base+(leaf.y??level)
      leaf.hit=store.add(solid(u+offset.x,v+offset.z,axis ? .03:width/2,axis?width/2:.03,yaw,y,y+2.38,
        'wall',{noGrip:true,sweepRadius:2.6}))
      sync(leaf)
    }
  }
  const fixed=pieces.length,contacts=blocks.length
  return {lo,hi,tick,bays,obstacles,deck,plans:[plan,upper,second,terrace],
    inside(x,z){return x>=outer&&x<=east&&z>=rear&&z<=0||!!roomAt(x,z)||z>=lo&&z<=hi&&x>=outer&&x<=jamb(z)+.1||
      x>=outer&&x<=1.6&&z>=hi&&z<=0},
    at(x,z,y){
      if(z>0&&z<=1.23){
        const bay=balconies.find(b=>Math.abs(b.x-x)<b.halfDeck&&y>=b.y-.2&&y<b.y+3)
        if(bay)return [bay.floor,'Balcony']
      }
      if(x>=outer-.1&&x<=east+.1&&z>=rear-.1&&z<=.1){
        if(y>=height-.14&&y<height+3)return ['R','Roof terrace']
        if(z<lo&&y>=level-.24&&y<height){
          if(x<=first)return [y>=roof-.15?'2':'1',x<last?'Landing':'Upper stair']
          if(y>=roof-.25)return ['2',x<start?'Landing':'Terrace stair']
        }
        if(y>=roof-.12&&y<height&&z>=lo)return ['2',x<first?'Family room':x>1.52?'Double room':'Gallery']
      }
      if(y>=level-.5&&y<roof&&roomAt(x,z))return ['1',roomAt(x,z)]
      if(z>=lo&&z<=hi&&x>=outer&&x<=jamb(z)+.1&&y<roof){
        if(x<last)return y>=level-.5?['1','Reception']:null
        if(x>first&&y>level-.3)return null
        return [y>=level-.55?'1':'G','Main stair']
      }
      if(x>=outer&&x<=1.6&&z>=hi&&z<=0&&y>level-.5&&y<roof)return ['1','Reception']
    },
    contacts(h,ground,store,offset,solid,T,parent){
      pieces.length=fixed;blocks.length=contacts
      const foot=ground(...world(first,zMid))-h.base
      install(T,parent,h,offset,store,solid,foot)
      const count=30,tread=(first-last)/count,rise=(level-foot)/count
      for(let k=0;k<count;k++){
        const x=first-tread*(k+.5),y=foot+rise*(k+1)
        add(x,y-.15,zMid,tread,.3,hi-lo-.14,k%2?tile:sand,'stair')
        add(x+tread*.41,y-.027,zMid,.052,.055,hi-lo-.14,light)
        for(const z of [lo+.12,hi-.12]){
          if(k%4===0)add(x,y+.51,z,.056,.98,.057,brass)
        }
        if(k%8===4){
          add(x,y+1.72,lo+.13,.29,.45,.18,rail)
          add(x,y+1.72,lo+.22,.22,.35,.05,'#ffe4a6')
        }
      }
      for(const [x,y,z,w,H,d,kind] of blocks){
        const [u,v]=world(x,z),top=offset.y+h.base+y+H/2
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,yaw,top-H,top,kind==='wall'?'wall':'roof',
          {noGrip:true,stair:kind==='stair'}))
      }
    },
    draw(put){for(const p of pieces)put(...p)}
  }
}

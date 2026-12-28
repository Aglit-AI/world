// map-ref: chishakuin-treasury-1 | 智積院 展示収蔵庫 宝物館, Kyoto, 2026-12-28
// https://chisan.or.jp/access/guide/ and https://chisan.or.jp/wp-content/uploads/2023/05/map_202305.png
// https://chisan.or.jp/wp-content/uploads/2023/05/houmotsukan.jpg north-west exterior
// https://chisan.or.jp/worship/artifact/facility/ June 2023 floor plan and operator
// photos DSC1154, IMG00121, IMG00124: grey tile, pale slats, reception,
// guidance, benches, lockers and dark transition chamber. West is sheet bottom.
// https://karasumagaien2.hatenablog.com/entry/2023/05/10/104243 confirms move.
// https://tanseiken.jp/works/10_chisyakuin.html conservation and lighting.
// https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/18/229940/103845.jpg
// GSI aerial, capture unknown. OSM contributors ODbL. OpenFreeMap 20261220
// 14/14371/6490. Way 100610904 is an older outline at the NEW site.
// Do not claim 457378573 (old treasury) or adjacent Kaikan 1016800964.
// Align west wing and forecourt with the aerial and path 578935302. Approx
// .052 m per plan pixel. No surveyed sill, track, grade, door node or panorama.
// Sliding entrance, opening into anteroom, roof section, paths, placements
// and heights estimated. Lobby scope ends before cases, WCs and staff space.
// Interpretive panels are original diagrams, not a copy of the temple film.
import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'
import {G} from '../../core.js'

const id='chishakuin-treasury',name='智積院 宝物館'
const angle=-Math.PI/2-.096,c=Math.cos(angle),s=Math.sin(angle)
const wood='#885233',ash='#ceab77',slate='#43454a',ivory='#eee5d4'
const metal='#3a3530',dark='#272228',sides=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==14371||j!==6490)return
  const [u,v]=frame.position(34.9887,135.776)
  let host
  const points=[[-53.3,90.49],[-48.4,95.38],[-50.36,116.88],[-75.33,116.39],
    [-82.67,107.59],[-80.22,86.09],[-68.96,87.07]]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-u+65,b.z-v-102)>42)continue
    if(!points.every(([x,z])=>b.rim[0].some(([a,d])=>Math.hypot(a-u-x,d-v-z)<1.15)))continue
    if(host||b.protected||b.authored||b.model||b.campusArt||b.residence||b.lift||
       b.profile||b.entryId||b.tiered||b.draw)return
    host=b
  }
  if(!host)return
  const X=u-81.25,Z=v+99.3
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(a,b)=>[c*(a-X)-s*(b-Z),s*(a-X)+c*(b-Z)]
  const art=museum(world,local)
  const perimeter=[[-12.4,.7],[-12.4,-5.7],[-10.3,-5.7],[-10.3,-18.3],
    [18,-18.3],[18,-5.7],[7.8,-5.7],[7.8,.7],[3.35,.7],[3.35,0],[-3.35,0],[-3.35,.7]]
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,
    rim:[perimeter.map(p=>world(...p)),...host.rim.slice(1)],levels:2,
    height:9.5,shape:'flat',pitched:false,unknown:false,colour:ivory,tile:slate})
  if(data.mask){
    const previous=data.mask.paving
    data.mask.paving=(a,b)=>art.paved(a,b)||!!previous?.(a,b)
  }
  const fit=data.treeFits
  if(fit)data.treeFits=(a,b,r)=>!art.paved(a,b,r)&&fit(a,b,r)
}

function museum(world,local){
  const [X,Z]=world(0,0),H=3.62,bay=1.1
  const door={x:X,z:Z,normal:angle,length:2*bay,primary:true}
  const pieces=[],panes=[],contacts=[],seats=[],lamps=[],obstacles=[]
  const rooms=[
    {id:'lobby',name:'エントランスホール',kind:'hall',x:-12.4,z:-5.7,w:17.8,d:5.7},
    {id:'buffer',name:'前室',kind:'room',x:-10.3,z:-11.7,w:4.1,d:6}
  ]
  const plan={building:id,id:'1',floorLabel:'1F',revision:1,y:0,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',
    source:'https://chisan.or.jp/worship/artifact/facility/',rooms,
    doors:[[0,0,2*bay,0],[-7.55,-5.7,1.7,0]],
    features:[{id:id+'-west',kind:'exit',name,x:0,z:0,publicEntry:true,outdoors:true,to:[]}],
    footprints:[],furniture:[],windows:[]}
  const plans=[plan]
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  function part(x,y,z,w,h,d,color,hit=false){
    const p=[x,y,z,w,h,d,color]
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(hit)contacts.push(p)
  }
  const wall=(x,z,w,d,color,h=H)=>part(x,h/2,z,w,h,d,color,true)
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    part(x,-.16,z,r.w,.32,r.d,r===rooms[0]?slate:wood)
    part(x,H+.1,z,r.w,.2,r.d,r===rooms[0]?ivory:dark)
  }
  for(let i=1;i<27;i++)part(-12.4+i*.66,.002,-2.85,.009,.004,5.7,'#68676a')
  for(let i=1;i<9;i++)part(-3.5,.002,-i*.66,17.8,.004,.009,'#68676a')
  // Recessed front. Fixed panes are behind the leaf travel plane.
  for(const [l,r] of [[-12.4,-bay],[bay,5.4]]){
    wall((l+r)/2,-.15,r-l,.052,'glass',2.86)
    const count=Math.ceil((r-l)/1.54)
    for(let j=0;j<=count;j++){
      const x=l+(r-l)*j/count
      part(x,1.42,-.15,.048,2.84,.087,metal)
    }
  }
  part(-3.5,3.24,-.15,17.8,.76,.22,wood,true)
  wall(-12.4,-2.85,.1,5.7,'glass')
  wall(5.4,-2.85,.16,5.7,ivory)
  wall(6.65,-2.55,2.34,6.18,wood)
  for(const [l,r] of [[-12.4,-8.4],[-6.7,5.4]])wall((l+r)/2,-5.7,r-l,.16,ivory)
  part(-7.55,3.14,-5.7,1.7,.96,.16,metal,true)
  wall(-6.2,-8.7,.16,6,dark)
  part(-8.25,3.96,-8.7,4.1,.32,6,metal)
  wall(-8.25,-11.7,4.1,.17,dark)
  wall(-8.25,-11.04,1.83,.82,metal,1)
  part(-8.25,1.86,-11.51,1.36,1.58,.08,'#453632')
  for(let i=0;i<18;i++)part(-10.12+i*.22,.003,-8.7,.012,.006,5.9,'#694333')
  // L-shaped pale desk, ticket unit, cloak boundary and oak slat soffit.
  wall(.94,-3.58,3.34,.67,ash,1.02)
  part(.94,1.055,-3.58,3.46,.07,.77,ivory)
  wall(-.62,-4.42,.24,1.08,ash,1)
  wall(2.85,-4.52,.16,2.26,ivory)
  wall(4.12,-3.6,2.42,.52,wood,1.13)
  part(3.81,1.39,-3.51,.54,.5,.21,metal)
  part(3.81,1.43,-3.396,.43,.24,.027,'#a7c6c1')
  for(let n=0;n<37;n++)part(-.66+n*.089,.51,-3.23,.03,.96,.05,wood)
  for(let i=0;i<64;i++)part(-9+i*.225,3.46,-3.47,.095,.26,4.22,ash)
  for(let i=0;i<6;i++){
    const x=3.41+i*.33
    wall(x,-.43,.326,.52,ivory,1.82)
    for(let j=0;j<4;j++){
      part(x,.29+j*.43,-.702,.302,.4,.03,metal)
      part(x+.106,.32+j*.43,-.726,.056,.12,.025,ash)
    }
  }
  for(const x of [-10.6,-7.67,-4.74]){
    seats.push([x,-.96])
    wall(x,-.96,2.12,.59,'#303136',.46)
    part(x,.48,-.96,2.18,.07,.62,'#373941')
  }
  // Side guidance screen, display panels and the short return wall.
  wall(-9.08,-4.61,.15,2.12,ash)
  wall(-6.29,-3.46,5.68,.14,ivory)
  part(-10.82,1.65,-5.54,2.68,1.62,.1,metal)
  part(-6.31,1.51,-3.36,4.84,1.4,.06,ash)
  part(-10.14,1.6,-8.62,.09,1.6,3.64,ivory)
  // The east block remains closed beyond the scope of this floor plan.
  for(const x of [-10.3,18])part(x,5,-12,.24,10,12.6,ivory,true)
  part(3.85,5,-18.3,28.5,10,.25,ivory,true)
  part(11.7,5,-5.7,12.6,10,.22,ivory,true)
  part(-2.45,6.9,-5.7,16,6.2,.25,ivory)
  part(3.85,9.92,-12,29.6,.36,14.1,slate)
  for(let n=0;n<6;n++)for(let j=0;j<17;j++)
    part(-9.15+n*4.94+j*.135,7.5,-5.52,.083,3.68,.12,wood)
  part(-2.3,3.95,-2.63,21.7,.31,8.52,slate)
  for(let i=0;i<10;i++)part(-2.3,4.15+i*.125,1.36-i*.746,21.7-i*.69,.18,.76,i%2?slate:'#535559')
  for(const x of [-12.2,-9.3,-6.4,-3.5,3.5,6.3,7.7]){
    wall(x,1.26,.22,.22,wood,3.83)
    part(x,.14,1.26,.26,.28,.26,metal)
  }
  // One level landing across the sill and both side bays. Its foundation
  // is drawn after sampling grade, independently of indoor room membership.
  const left=-12.4,right=7.8,edge=1.6,opening=3.3
  const landing=(x,z,p=0)=>x>=left-p&&x<=right+p&&z>=-p&&z<=edge+p
  let footing=.42
  for(const [l,r] of [[-12.2,-3.5],[3.5,7.7]]){
    for(const y of [.38,.85])part((l+r)/2,y,1.26,r-l,.065,.08,metal)
    contacts.push([(l+r)/2,.44,1.26,r-l,.88,.08])
  }
  for(const x of [-10.8,-7,-2,1,4])for(const z of [-2.1,-4.94]){
    lamps.push([x,3.24,z])
    part(x,3.3,z,.25,.09,.25,metal)
  }
  lamps.push([-8.25,3.25,-9.4])
  // Clip to real rooms; no overhead fixtures or adjacent volume on M.
  for(const [x,y,z,w,h,d] of contacts)for(const r of rooms){
    if(y-h/2>=1.97)continue
    const l=Math.max(x-w/2,r.x),a=Math.max(z-d/2,r.z)
    const u=Math.min(x+w/2,r.x+r.w),b=Math.min(z+d/2,r.z+r.d)
    if(l>=u||a>=b)continue
    obstacles.push([(l+u)/2,0,(a+b)/2,u-l,h,b-a])
    plan.footprints.push({kind:h>2?'partition':'furniture',points:[[l,a],[u,a],[u,b],[l,b]]})
  }
  let floor,ground,origin,last=0,slide=0
  const leaves=sides.map(k=>({k}))
  const stop=(k,t)=>k*(bay/2+1.19*t)
  function sync(l){
    l.x=stop(l.k,slide)
    if(l.group)l.group.position.x=l.x
    if(l.hit){
      const [x,z]=world(l.x,0)
      l.hit.x=origin.x+x
      l.hit.z=origin.z+z
    }
  }
  for(const l of leaves){
    sync(l)
    obstacles.push([stop(l.k,1),0,0,bay,2.8,.07])
  }
  function near(){
    const p=G.player?.pos
    if(!p||!origin||Math.abs(p.y-origin.y-floor)>2.6)return false
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    return Math.abs(x)<2.6&&Math.abs(z)<3.4
  }
  function tick(){
    if(!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(dt<.004)return
    last=now
    const next=Math.min(1,Math.max(0,slide+(near()?1:-1)*dt*3.8))
    if(slide===next)return
    slide=next
    leaves.forEach(sync)
  }
  // Keep the 2.2 m centre path. Grade its shoulders through the open
  // space between the last two rail posts. All three share end courses.
  const strips=[[-bay,bay,edge,4.4,4,7],[-opening,-bay,edge,4.4,4,7],
    [bay,opening,edge,4.4,4,7],[-bay,bay,4.4,6.6,4,4],[-15.4,-bay,4.4,6.6,26,4]]
  function stripAt(x,z,p=0){
    return strips.find(([l,r,a,b])=>x>=l-p&&x<=r+p&&z>=a-p&&z<=b+p)
  }
  function surface(x,z,t){
    const [l,r,a,b,w,d,grid]=t
    const u=(x-l)*w/(r-l),v=(z-a)*d/(b-a)
    const i=Math.max(0,Math.min(w-1,Math.floor(u))),j=Math.max(0,Math.min(d-1,Math.floor(v)))
    const f=u-i,g=v-j,A=grid[j][i],B=grid[j][i+1],C=grid[j+1][i+1],D=grid[j+1][i]
    return f>=g?A*(1-f)+B*(f-g)+C*g:A*(1-g)+D*(g-f)+C*f
  }
  function paved(a,b,p=0){
    const [x,z]=local(a,b)
    return landing(x,z,p)||!!stripAt(x,z,p)||rooms.some(r=>x>=r.x-p&&x<=r.x+r.w+p&&z>=r.z-p&&z<=r.z+r.d+p)
  }
  return {id,door,entryId:id+'-west',paved,approach:5.5,pitch:-.1,tickEntry:tick,
    components:[{id:id+'/entrance',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:id+'/lamp/'+n,glass:false,lightSource:true,
      light:{position,kind:'lamp',floorId:'1',color:'#ffe7bf',control:'always',groupId:id}}))],
    wall(){},roof(b,top){return {clipped:true,height:()=>top}},splitContact:()=>true,
    blockedAt(a,b){
      const [x,z]=local(a,b)
      tick()
      return contacts.some(([p,y,q,w,h,d])=>y-h/2<1.97&&Math.abs(p-x)<w/2&&Math.abs(q-z)<d/2)||
        leaves.some(l=>Math.abs(x-l.x)<bay/2&&Math.abs(z)<.035)
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      tick()
      if(landing(x,z)||locate(x,z))return floor
      const strip=stripAt(x,z)
      if(strip)return surface(x,z,strip)
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b),room=locate(x,z)
      const feet=y+ground(X,Z)-floor
      if(!room||z>=0||feet<-.5||feet>H-.1)return
      return {name,plans,id:'1',room:room.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,ctx){
      ground=ctx.ground
      origin=ctx.offset
      const apron=ground(...world(0,2))
      floor=apron+.07
      for(const r of rooms){
        const w=Math.ceil(r.w),d=Math.ceil(r.d)
        for(let i=0;i<=w;i++)for(let j=0;j<=d;j++){
          const y=ground(...world(r.x+r.w*i/w,r.z+r.d*j/d))
          if(Math.abs(y-apron)<2)floor=Math.max(floor,y+.075)
        }
      }
      footing=.42
      for(let i=0;i<=40;i++)for(const z of [0,edge/2,edge]){
        const grade=ground(...world(left+(right-left)*i/40,z))
        footing=Math.max(footing,floor-grade+.09)
      }
      for(const t of strips){
        const [l,r,a,end,w,d]=t
        const pt=(i,j)=>[l+(r-l)*i/w,a+(end-a)*j/d]
        t[6]=Array.from({length:d+1},(_,j)=>Array.from({length:w+1},(_,i)=>{
          const [x,z]=pt(i,j),y=ground(...world(x,z))+.023
          if(j===0&&a===edge)return floor
          const progress=Math.min(1,(z-edge)/(4.4-edge))
          return Math.max(y,floor+(y-floor)*progress)
        }))
        function vertex(i,j){
          const [x,z]=world(...pt(i,j))
          return [x,t[6][j][i],z]
        }
        for(let i=0;i<w;i++)for(let j=0;j<d;j++){
          const A=vertex(i,j),B=vertex(i+1,j),C=vertex(i+1,j+1),D=vertex(i,j+1)
          const shoulder=a===edge&&l!==-bay
          const color=shoulder?'#b7aa96':(i+j)%3?'#beb9ae':'#b3afa8'
          ctx.tri(A,D,C,color);ctx.tri(A,C,B,color)
        }
        // Close the exposed returns down to grade on the two outer flanks.
        if(a===edge&&l!==-bay){
          const i=l<0?0:w
          const bottom=([x,y,z])=>[x,Math.min(y,ground(x,z))-.06,z]
          for(let j=0;j<d;j++){
            const A=vertex(i,j),B=vertex(i,j+1)
            const [P,Q]=i===0?[A,B]:[B,A]
            ctx.tri(P,bottom(P),bottom(Q),'#978c7a')
            ctx.tri(P,bottom(Q),Q,'#978c7a')
          }
        }
      }
      b.doors.push({...door,y:floor})
      if(!ctx.store||!origin)return
      function hit(x,z,w,d,lo,hi,kind='smooth',extra={noGrip:true}){
        const [a,b]=world(x,z),y=origin.y+floor
        return ctx.store.add(ctx.solid(a+origin.x,b+origin.z,w/2,d/2,angle,y+lo,y+hi,kind,extra))
      }
      for(const [x,y,z,w,h,d] of contacts)hit(x,z,w,d,y-h/2,y+h/2)
      for(const r of rooms){
        const x=r.x+r.w/2,z=r.z+r.d/2
        hit(x,z,r.w,r.d,-.32,0,'roof')
        hit(x,z,r.w,r.d,H,H+.2,'roof')
      }
      hit((left+right)/2,edge/2,right-left,edge,-footing,0,'smooth',{noGrip:true})
      // Solid queries use world coordinates including the current cell offset.
      // Sample the exact same triangle as walkAt, even on diagonal crossings.
      const {x:ox,y:oy,z:oz}=origin
      for(const t of strips){
        const [l,r,a,end,,,grid]=t,ys=grid.flat()
        hit((l+r)/2,(a+end)/2,r-l,end-a,Math.min(...ys)-floor-.32,
          Math.max(...ys)-floor,'smooth',{noGrip:true,stair:true,sampleTop(u,v){
            const [x,z]=local(u-ox,v-oz)
            return oy+surface(Math.max(l,Math.min(r,x)),Math.max(a,Math.min(end,z)),t)
          }})
      }
      if(near())slide=1
      for(const l of leaves){
        l.hit=null
        sync(l)
        l.hit=hit(l.x,0,bay,.07,0,2.8,'smooth',{noGrip:true,sweepRadius:2.5})
      }
    },
    drawElevation(b,{i,box,T,parent}){
      if(i!==0)return true
      const y=floor??b.base
      const [lx,lz]=world((left+right)/2,edge/2)
      box(lx,y-footing/2,lz,right-left,footing,edge,angle,'#b7aa96')
      for(const [x,h,z,w,t,d,color] of pieces){
        const [a,q]=world(x,z)
        box(a,y+h,q,w,t,d,angle,color)
      }
      const root=new T.Group()
      root.position.set(X,y,Z)
      root.rotation.y=angle
      parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.32,top:H+.2})))
      const unit=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xc5d7db,
        transparent:true,depthWrite:false,opacity:.2,shininess:65})
      const rail=new T.MeshLambertMaterial({color:0x403930})
      const glow=new T.MeshBasicMaterial({color:0xffefd6})
      function mesh(owner,x,h,z,w,t,d,m,key){
        const o=new T.Mesh(unit,m)
        o.position.set(x,h,z)
        o.scale.set(w,t,d)
        o.name=id+'/'+key
        Object.assign(o.userData,{componentId:o.name,glass:m===glass,lightSource:m===glow})
        owner.add(o)
        return o
      }
      panes.forEach(([x,h,z,w,t,d],n)=>mesh(root,x,h,z,w,t,d,glass,'pane-'+n))
      for(const l of leaves){
        const g=l.group=new T.Group()
        root.add(g)
        sync(l)
        mesh(g,0,1.4,0,bay-.06,2.7,.03,glass,'slider-'+l.k)
        for(const k of sides){
          mesh(g,k*(bay/2-.018),1.4,0,.036,2.8,.07,rail,'post-'+l.k+'-'+k)
          mesh(g,0,1.4+k*1.37,0,bay,.06,.068,rail,'rail-'+l.k+'-'+k)
        }
      }
      lamps.forEach(([x,h,z],n)=>{
        mesh(root,x,h,z,.21,.04,.21,glow,'lamp-'+n)
        if([0,4,7,10].includes(n)){
          const lamp=new T.PointLight(0xffdfa9,n===10?5:12,7,2)
          lamp.position.set(x,h-.12,z)
          root.add(lamp)
        }
      })
      // Original visitor graphics. Dates from the temple's chronology:
      // https://chisan.or.jp/worship/artifact/chronology/
      const owned=[unit,glass,rail,glow]
      function panel(key,x,h,z,w,d,turn,paint){
        const canvas=document.createElement('canvas')
        canvas.width=1024
        canvas.height=Math.round(1024*d/w)
        const ctx=canvas.getContext('2d')
        if(!ctx)return
        paint(ctx,canvas.height)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const mat=new T.MeshBasicMaterial({map})
        const geom=new T.PlaneGeometry(w,d)
        owned.push(map,mat,geom)
        const p=new T.Mesh(geom,mat)
        p.position.set(x,h,z)
        p.rotation.y=turn
        p.name=id+'/'+key
        root.add(p)
      }
      function history(ctx,h){
        ctx.fillStyle='#eee6cf'
        ctx.fillRect(0,0,1024,h)
        ctx.fillStyle='#392f2f'
        ctx.font='42px serif'
        ctx.fillText('智積院の歩み',44,70)
        ctx.fillStyle='#945134'
        ctx.fillRect(40,h*.43,938,3)
        const events=['1601 智積院再興','1615 祥雲寺拝領','1975 金堂再建','1995 講堂再建','2023 宝物館開館']
        events.forEach((line,i)=>{
          const x=45+190*i
          ctx.fillStyle='#945134'
          ctx.fillRect(x,h*.43-5,12,12)
          ctx.font='bold 34px serif'
          ctx.fillText(line.slice(0,4),x,h*.43+56)
          ctx.fillStyle='#302629'
          ctx.font='24px serif'
          ctx.fillText(line.slice(5),x,h*.43+100)
        })
      }
      panel('history',-6.31,1.51,-3.323,4.7,1.31,0,history)
      panel('chronology',-10.086,1.6,-8.62,3.55,1.49,Math.PI/2,history)
      panel('seasons',-10.82,1.65,-5.481,2.54,1.47,0,(ctx,h)=>{
        const tones=['#f0cec4','#819773','#bd6535','#aabccc']
        tones.forEach((tone,i)=>{
          ctx.fillStyle=tone
          ctx.fillRect(i*256,0,256,h)
          for(let n=0;n<17;n++){
            ctx.fillStyle=n%2?'#faf1db50':'#42362f39'
            ctx.beginPath()
            ctx.arc(i*256+42+(n*83)%165,30+(n*67)%250,24+n%4*5,0,Math.PI*2)
            ctx.fill()
          }
        })
        ctx.fillStyle='#2c3640'
        ctx.beginPath()
        ctx.moveTo(0,h);ctx.lineTo(0,h*.78);ctx.lineTo(390,h*.54)
        ctx.lineTo(690,h*.68);ctx.lineTo(1024,h*.49);ctx.lineTo(1024,h);ctx.fill()
        ctx.font='60px serif'
        ctx.fillStyle='#fff5dc'
        ctx.fillText('智積院の四季',58,h-52)
      })
      panel('desk',1,1.84,-5.603,2.9,.65,0,(ctx,h)=>{
        ctx.fillStyle='#eee5d4'
        ctx.fillRect(0,0,1024,h)
        ctx.fillStyle='#433429'
        ctx.font='76px serif'
        ctx.fillText('智積院　宝物館',260,100)
        ctx.font='34px serif'
        ctx.fillText('CHISHAKU-IN   /   TREASURY MUSEUM',180,172)
      })
      if(origin&&floor!=null){
        const room={get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-origin.y-y)<1.1&&locate(...local(p.x-origin.x,p.z-origin.z))===rooms[0]
        }}
        for(const [a,d] of seats){
          const [x,z]=world(a,d)
          addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI)
            .scale(new T.Vector3(2.12/2.78,.515/.52,1)).setPosition(x,y,z),origin,room)
        }
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        for(const item of owned)item.dispose()
        for(const l of leaves)if(l.group?.parent===root)l.group=null
      })
    return true
    }}
}

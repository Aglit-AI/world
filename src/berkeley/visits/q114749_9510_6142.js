// Sultan I. Ahmed Türbesi, Q114749. Site review 2026-12-28.
// https://www.openstreetmap.org/way/103953125 (entrance 41.0070559,28.9772482)
// OpenStreetMap contributors, OpenFreeMap 20261220_080001_pt 14/9510/6142.
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/196555/304344
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/196555/304345
// https://www.archnet.org/publications/1521 complex plan, mausoleum 3. No measured interior plan.
// Ministry (undated) confirms chamfered square, three porch bays, west iwan and 36 burials.
// https://kvmgm.ktb.gov.tr/tr-44099/istanbul-turbeler-muze-mudurlugu.html
// Gate, marble step, portico and door alignment, then rail, carpet and hanging lamps:
// https://www.turkiyenintarihieserleri.com/foto_y/2021/04/b/1619273105.jpg
// https://life-globe.com/image/cache/catalog/asia/istanbul/mavzolej-sultana-ahmeda/sultan-ahmet-tgrbesi-1-915x497.jpg
// https://www.nextleveloftravel.com/data/blog/5290/visit-the-sultan-ahmed-tomb-in-istanbul-23.jpg
// https://www.turkiyenintarihieserleri.com/foto_y/2021/04/b/1619272639.jpg
// https://cdn.4travel.jp/img/thumbnails/imk/tips_pict/18/56/53/650x450_18565300.jpg?updated_at=1700296219
// Estimated dimensions, finishes, sightlines and cenotaph groups. Outer gate held open. Inner hinge travel estimated.
// Karaca, Sultan I. Ahmed Türbesi, photos 1–6, pp. 221–223. Only the viewing strip is mapped. No access behind the rail or to annexes.
// No survey date for photos, no Street View or current opening schedule confirmed.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='q114749',name='Sultan I. Ahmed Türbesi',entryId=id+'-revak'
const marble='#ece1cd',sand='#cbbba2',iron='#34383a',oak='#623827',blue='#193e65'
const gold='#c6a258',lead='#69747e',carpet='#88243a',signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==9510||j!==6142)return
  const pt=(x,z)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,
    (i+x/4096)*360/16384-180)
  const gate=frame.position(41.0070559,28.9772482)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||
       b.residence||b.tiered||b.edited||b.detailTier===1||b.rim?.length!==1)continue
    const r=b.rim[0],index=p=>r.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<.85)
    const a=index(pt(3242,1500)),e=index(pt(3205,1471))
    if(a<0||e<0||index(pt(3180,1523))<0||index(pt(3200,1554))<0)continue
    const next=n=>(n+1)%r.length,front=next(a)===e?a:next(e)===a?e:-1
    if(front<0)continue
    const yaw=Math.atan2(r[a][1]-r[e][1],r[e][0]-r[a][0]),c=Math.cos(yaw),s=Math.sin(yaw)
    const u=(gate[0]-r[a][0])*c-(gate[1]-r[a][1])*s
    const ox=r[a][0]+u*c-6*s,oz=r[a][1]-u*s-6*c
    const at=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
    const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    // Retain the irregular rear shell. End the generic roof at the inner
    // threshold so it cannot span the open strip behind the street gate.
    const ring=r.slice()
    for(const n of [a,e]){
      const q=n===front?r[(n+r.length-1)%r.length]:r[next(n)]
      const [x,z]=local(...r[n]),[v,w]=local(...q)
      if(w>=-10)return
      ring[n]=at(x+(v-x)*z/(z-w),0)
    }
    const left=local(...ring[a])[0],right=local(...ring[e])[0]
    if(left> -9||right<9)return
    const art=build(at,local,yaw,front,left,right)
    Object.assign(b,handmade,{rim:[ring],name,anchor:art.door,campusArt:art,colour:sand,
      tile:lead,height:10,unknown:false,shape:'flat',pitched:false})
    const paved=(x,z)=>{const [p,q]=local(x,z);return p>=left&&p<=right&&q>=-18&&q<=6}
    if(data.mask){
      const old=data.mask.paving
      data.mask.paving=(x,z)=>paved(x,z)||!!old?.(x,z)
    }
    for(const block of data.cells.values())if(block.trees)
      block.trees=block.trees.filter(([x,z])=>!paved(x,z))
    return
  }
}

function build(at,local,yaw,front,left,right){
  const pivot=1.1,leafDepth=.10,sill=-.25,clear=2*pivot-leafDepth
  const [dx,dz]=at(0,sill),door={id:entryId,x:dx,z:dz,length:clear,normal:yaw,
    primary:true,doorType:'hinged',openShell:true}
  const room={id:id+'-view',name:'Ziyaret alanı',kind:'hall',x:-8,z:-3.6,w:16,d:3.6,estimated:true}
  const plan={building:id,id:'G',floorLabel:'G',revision:2,y:0,estimated:true,partial:true,
    source:'https://kvmgm.ktb.gov.tr/tr-44099/istanbul-turbeler-muze-mudurlugu.html',
    trainingEligible:false,mapOrigin:'generated-collision',rooms:[room],doors:[[0,sill,clear,0]],
    features:[{id:entryId,kind:'exit',name:'Revak',publicEntry:true,outdoors:true,x:0,z:sill,to:[]}],
    windows:[],footprints:[],furniture:[],stairs:[],lifts:[],cuts:[],screens:[]}
  const pieces=[],hits=[],obstacles=[],lights=[],panes=[]
  // Store angles in the building frame. Local negative Z goes into the tomb.
  const leaves=signs.map(k=>({k,x:k*pivot/2,z:sill,c:1,s:0}))
  let origin,progress=0,last
  function pose(l){
    const a=-l.k*progress*Math.PI/2
    l.c=Math.cos(a);l.s=Math.sin(a)
    l.x=l.k*pivot*(1-l.c/2);l.z=sill+l.k*pivot*l.s/2
    if(l.group)l.group.rotation.y=a
    if(l.hit){
      const [x,z]=at(l.x,l.z)
      Object.assign(l.hit,{x:origin.x+x,z:origin.z+z,c:Math.cos(yaw+a),s:Math.sin(yaw+a)})
    }
  }
  function tickEntry(u,v){
    const now=performance.now(),dt=Math.min(.08,(now-(last??now))*.001)
    last=now
    const [x,z]=local(u,v)
    // Stay open across the entire visitor strip and both swept quadrants.
    const open=(z<=0&&z>=-3.65&&Math.abs(x)<=8)||
      (Math.abs(x)<2.65&&Math.abs(z-sill)<(progress?4.4:3.9))
    const next=Math.max(0,Math.min(1,progress+(open?1:-1)*dt*2))
    if(next===progress)return
    progress=next
    for(const l of leaves)pose(l)
  }
  function leafAt(x,z){
    return leaves.some(l=>Math.abs((x-l.x)*l.c-(z-l.z)*l.s)<pivot/2&&
      Math.abs((x-l.x)*l.s+(z-l.z)*l.c)<leafDepth/2)
  }
  function add(x,z,w,d,lo,hi,color,kind=''){
    if(color)pieces.push([x,z,w,d,lo,hi,color])
    if(!kind)return
    hits.push([x,z,w,d,lo,hi,kind])
    if(kind!=='wall'||lo>=2||hi<=0)return
    const a=Math.max(-8,x-w/2),b=Math.min(8,x+w/2),m=Math.max(-3.6,z-d/2),n=Math.min(0,z+d/2)
    if(a>=b||m>=n)return
    obstacles.push([(a+b)/2,lo,(m+n)/2,b-a,hi-lo,n-m])
    plan.footprints.push({kind:'partition',points:[[a,m],[b,m],[b,n],[a,n]]})
  }
  const wall=(x,z,w,d,h,color,lo=0)=>add(x,z,w,d,lo,h,color,'wall')
  add(0,-9,17,18,-.38,0,carpet,'roof')
  add((left+right)/2,1.8,right-left,3.6,-.48,0,marble,'roof')
  add((left+right)/2,4.8,right-left,2.4,-.48,-.15,sand,'roof')
  for(let k=1;k<6;k++)add(0,k*.6,16,.012,0,.003,sand)
  for(const k of signs){
    const edge=k<0?-left:right
    // Retain the four grilled bays. Carry wall load around each aperture.
    for(const [a,b] of [[pivot,2.55],[4.25,5.35],[7.05,edge]])
      wall(k*(a+b)/2,0,b-a,.4,10,marble)
    wall(k*(edge+1.4)/2,5.9,edge-1.4,.2,1,sand,-.15)
    wall(k*(edge+1.4)/2,5.9,edge-1.4,.23,3.6,marble,3)
    wall(k*(edge-.12),3,.24,6,3.6,sand,-.15)
    for(let x=1.5;x<edge;x+=.22)add(k*x,5.9,.035,.04,1,3,iron)
    for(let y=1.2;y<3;y+=.3)add(k*(edge+1.4)/2,5.9,edge-1.4,.04,y,y+.035,iron)
    for(let x=1.6;x<edge;x+=2.06)wall(k*x,5.9,.34,.36,3.55,marble,-.15)
    wall(k*1.34,5.17,.12,1.4,3.12,oak,-.15)
    // Open-position envelopes for route planning. Live solids follow pose().
    const a=k*pivot
    obstacles.push([a,0,sill-pivot/2,leafDepth,3.06,pivot])
    plan.footprints.push({kind:'partition',points:[[a-.05,sill],[a+.05,sill],
      [a+.05,sill-pivot],[a-.05,sill-pivot]]})
    for(const x of [2.7,8.1]){
      wall(k*x,3.24,.44,.44,5.35,marble)
      add(k*x,3.24,.7,.7,4.65,5.2,sand)
    }
    for(const x of [3.4,6.2]){
      wall(k*x,0,1.7,.4,.6,marble)
      wall(k*x,0,1.7,.4,10,marble,3.15)
      wall(k*x,0,1.7,.036,3.15,null,.6)
      panes.push(k*x)
      plan.windows.push([k*x,0,1.7,0])
      for(const side of signs){
        add(k*x+side*.81,0,.08,.15,.6,3.15,oak)
        add(k*x,0,1.54,.15,side<0?.6:3.07,side<0?.68:3.15,oak)
      }
      add(k*x,0,1.54,.09,1.91,1.97,oak)
      for(let t=-3;t<=3;t++)add(k*x+t*.21,.0925,.035,.035,.6,3.15,iron)
      for(let y=.7;y<3.14;y+=.26)add(k*x,.13,1.7,.04,y,y+.03,iron)
    }
    wall(k*8.12,-9,.24,18,9.8,marble)
    add(k*5,-.24,6,.06,3.24,3.85,blue)
    for(let z=-1;z> -17;z-=2){
      add(k*7.98,z,.06,1.25,.5,3.1,blue)
      for(let y=.75;y<3;y+=.45)add(k*7.94,z,.04,.29,y,y+.23,'#65a8ac')
      add(k*7.98,z,.06,1.2,4,6.5,'#95babb')
      for(let y=4;y<6.5;y+=.4)add(k*7.93,z,.05,1.2,y,y+.04,gold)
    }
  }
  wall(0,0,2.2,.4,10,marble,3.1)
  wall(0,5.9,2.8,.36,3.8,marble,3.15)
  add(0,.25,2.5,.12,3.32,3.94,gold)
  add(0,.32,2.3,.05,3.42,3.84,blue)
  add(0,1.72,17.1,3.6,5.36,5.62,lead,'roof')
  for(const x of [-5.4,0,5.4])for(let n=-10;n<=10;n++){
    const y=3.95+1.35*Math.sqrt(1-(n/10.5)**2)
    add(x+n*.25,3.24,.251,.45,y,5.36,n%2?sand:marble,'wall')
  }
  wall(0,-17.88,16,.24,10,sand)
  // Continue the cobalt tile band around the room. Abstract floral border,
  // no imitation inscription or lettering.
  for(const y of [3.19,3.27,3.82,3.90]){
    const tint=y<3.25||y>3.85?'#317b84':gold
    add(0,-17.715,16,.03,y,y+.04,tint)
    for(const k of signs)add(k*7.955,-8.96,.03,17.48,y,y+.04,tint)
  }
  add(0,-17.74,16,.04,3.16,3.98,blue)
  for(const k of signs)add(k*7.98,-8.96,.04,17.48,3.16,3.98,blue)
  for(let j=-17;j<=17;j++){
    const x=j*.44
    for(const y of [3.40,3.58])add(x,-17.699,.038,.042,y,y+.12,'#53b0a7')
    add(x,-17.699,.28,.042,3.52,3.58,marble)
    add(x,-17.663,.106,.03,3.49,3.61,'#bb4835')
  }
  // Continuous low timber enclosure. The burial area is never a walkable room.
  wall(0,-3.54,16,.17,1.04,null)
  for(let i=-39;i<=39;i++)add(i*.2,-3.54,.048,.08,0,.96,oak)
  add(0,-3.54,16,.12,0,.14,oak)
  add(0,-3.54,16,.17,.96,1.04,iron)
  for(let n=-9;n<=9;n++)add(n*.83,-3.54,.12,.16,.9,1.16,gold)
  for(let row=0;row<4;row++)for(let n=-4;n<=4;n++){
    const x=n*1.58,z=-5.15-row*3.18,h=row===0?.62:1.12
    const cloth=n%2?'#235445':'#214040'
    wall(x,z,1.04,2.32,h,cloth)
    for(let j=0;j<7;j++)add(x,z,1.05-j*.14,2.32,h+j*.06,h+(j+1)*.06,cloth)
    for(let j=-4;j<=4;j++)add(x,z+j*.25,.1,.042,h+.42,h+.43,gold)
    add(x,z+1,.29,.34,h+.37,h+.88,marble)
  }
  for(let n=0;n<16;n++){
    const t=n*Math.PI/8,x=5.8*Math.cos(t),z=-8+5.8*Math.sin(t)
    add(x,z,.024,.024,3.55,9.85,iron)
    add(x,z,.16,.16,3.28,3.55,LANTERN)
    if(n%4===0)lights.push([x,3.415,z])
  }
  let floor,ground
  const blocked=(x,z)=>leafAt(x,z)||hits.some(([a,b,w,d,lo,hi,kind])=>kind==='wall'&&lo<1.9&&hi>.05&&
    Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
  const level=z=>z>3.6?-.15:0
  const plans=[plan]
  return {id,door,entryId,plans,tickEntry,approach:11,pitch:-.08,wall(){},roof(){return false},
    components:lights.map((position,n)=>({id:id+'-lamp-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffe0ad',control:'always',groupId:id}})),
    splitContact:i=>i===front,
    blockedAt(u,v){
      const [x,z]=local(u,v)
      return blocked(x,z)||(Math.abs(x)<8&&z< -3.6&&z>=-18)
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      if(z>=0&&z<=6&&x>=left&&x<=right)return floor+level(z)
      if(z<0&&z>=-3.6&&Math.abs(x)<=8)return floor
    },
    mapAt(u,v,y){
      if(floor==null||!Number.isFinite(y))return
      const [x,z]=local(u,v)
      if(z>=sill||z< -3.6||Math.abs(x)>8||blocked(x,z)||Math.abs(y+ground(dx,dz)-floor)>1.1)return
      return {name,building:id,plans,id:'G',room:room.name,x,z,planAngle:-yaw,obstacles,
        estimated:true,partial:true,outline:true,trainingEligible:false}
    },
    interior(b,ctx){
      ground=ctx.ground
      floor=ground(...at(0,6))+.19
      const {store,offset,solid}=ctx
      origin=offset
      for(const l of leaves){
        l.hit=null
        if(!store)continue
        const [x,z]=at(l.x,l.z)
        l.hit=store.add(solid(offset.x+x,offset.z+z,pivot/2,leafDepth/2,yaw,
          offset.y+floor,offset.y+floor+3.06,'smooth',{noGrip:true,sweepRadius:2.5}))
        pose(l)
      }
      if(!store)return
      for(const [x,z,w,d,lo,hi,kind] of hits){
        const [p,q]=at(x,z),y=offset.y+floor
        store.add(solid(offset.x+p,offset.z+q,w/2,d/2,yaw,y+lo,y+hi,kind,
          {noGrip:true,crossbar:kind==='wall'&&lo>=2}))
      }
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(i!==front)return false
      const base=floor??b.base
      b.doors.push({...door,y:base})
      if(ground)bindVisitSlab(ground,parent,[...at(0,0),Math.cos(yaw),Math.sin(yaw)],
        [[left+.02,right-.02,-5.99,0],[-8.45,8.45,0,17.98]])
      for(const [x,z,w,d,lo,hi,color] of pieces){
        const [u,v]=at(x,z)
        const end=hi===10?Math.max(hi,top-base):hi
        box(u,base+(lo+end)/2,v,w,end-lo,d,yaw,color)
      }
      const root=new T.Group(),geometry=new T.BoxGeometry()
      const [px,pz]=at(0,0)
      root.position.set(px,base,pz);root.rotation.y=yaw;parent.add(root)
      const pane=new T.MeshStandardMaterial({color:0x9ccace,transparent:true,opacity:.22,
        roughness:.16,depthWrite:false})
      const ebony=new T.MeshStandardMaterial({color:0x3d2620,roughness:.58})
      const inlay=new T.MeshStandardMaterial({color:0xe9d8ae,roughness:.32})
      const bronze=new T.MeshStandardMaterial({color:0xbc9053,metalness:.34,roughness:.4})
      function mesh(host,material,x,y,z,w,h,d){
        const m=new T.Mesh(geometry,material)
        m.position.set(x,y,z);m.scale.set(w,h,d);host.add(m)
        return m
      }
      for(const x of panes)for(const y of [1.295,2.52])
        mesh(root,pane,x,y,0,1.54,y<2?1.23:1.1,.036)
      for(const l of leaves){
        const g=l.group=new T.Group(),x=-l.k*pivot/2
        g.position.set(l.k*pivot,0,sill);root.add(g)
        mesh(g,ebony,x,1.54,0,pivot,3.04,.08)
        for(const side of signs){
          for(const y of [.22,1.04,2.13,2.88])mesh(g,bronze,x,y,side*.045,1.04,.036,.01)
          for(const y of [.63,1.58,2.5])
            mesh(g,inlay,x,y,side*.045,.21,.21,.01).rotation.z=Math.PI/4
        }
        pose(l)
      }
      for(const [x,y,z] of lights){
        const [u,v]=at(x,z),lamp=new T.PointLight(0xffe0ad,18,10,2)
        lamp.position.set(u,base+y,v)
        parent.add(lamp)
      }
      const [u,v]=at(0,-9)
      const dome=new T.Mesh(new T.SphereGeometry(7.9,32,14,0,Math.PI*2,0,Math.PI/2),
        new T.MeshStandardMaterial({color:lead,roughness:.78}))
      dome.position.set(u,top,v)
      dome.scale.y=.84
      parent.add(dome)
      box(u,top+7,v,.15,1.28,.15,yaw,gold)
      return true
    }}
}

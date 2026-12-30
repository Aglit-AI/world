// map-ref: q65337156-chandigarh-office
// Le Corbusier Centre, Sector 19-B, Chandigarh. Partial G, checked 2026-12-28.
// https://chandigarhtourism.gov.in/museums/le_corbusier_centre (museum identity)
// https://www.openstreetmap.org/way/225024308 (2026-10-25), OSM contributors.
// OpenFreeMap 20261220_080001_pt z14/11687/6721: one ring, north drive recess.
// https://commons.wikimedia.org/wiki/File:Porch_at_Le_Corbusier_Centre_in_Chandigarh.jpg
// 2015-12-26: stone piers, wave shell, bench, shop opposite. East-side fit
// inferred from looking down the north recess. No surveyed sill or door type.
// https://repository.nottingham.ac.uk/server/api/core/bitstreams/8fa4c47a-9e51-4b27-a818-917306d62119/content#page=114
// Fig 13 (Oct 2017): opposing portraits, green reveals, twin spot tracks,
// brick floor, team photo at end. Artwork below is original schematic detail.
// https://indianexpress.com/article/news-archive/web/the-corbusier-blueprint/
// 2009 account: single storey, photo corridor, archives, models and maps.
// No measured sheet verified. Dimensions, first pair of room assignments,
// automatic door travel, furniture and finishes inferred. No access added to
// the other rooms, shop, offices or separate rear canteen.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q65337156',name='Le Corbusier Centre'
const angle=-Math.atan2(13.4,2.1),c=Math.cos(angle),s=Math.sin(angle)
const plaster='#eee9d8',stone='#948e82',green='#264e44',iron='#363938'
const wood='#704932',clay='#a35940',paper='#f9eed4',ink='#514c48'
const signs=[-1,1]
const paved=(x,z)=>z>=0&&z<=6.1&&x>=-13&&x<=6.4
const indoor=(x,z)=>Math.abs(x)<=6.1&&z>=-13&&z<=0

export function apply(data,frame,key,i,j){
  if(i!==11687||j!==6721)return
  const [X,Z]=frame.position(30.72955,76.79955)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.part||b.lift||b.profile||b.model||b.residence||b.tiered||b.rim?.length!==1)continue
    if(Math.hypot(b.x-X,b.z-Z)>42)continue
    const ring=b.rim[0]
    const corners=[[-4,-46.5],[-1.9,-33.1],[-8.6,-32.1],[-42,-49],[32.5,-51.1],[8.8,.8]]
      .map(([u,v])=>ring.find(([x,z])=>Math.hypot(x-X-u,z-Z-v)<1.2))
    if(!corners.every(Boolean))continue
    const [a,h]=corners
    const front=ring.findIndex((p,k)=>p===a&&ring[(k+1)%ring.length]===h||p===h&&ring[(k+1)%ring.length]===a)
    if(front<0)continue
    const ox=(a[0]+h[0])/2,oz=(a[1]+h[1])/2
    const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
    const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    const art=office(world,local,ring.map(p=>local(...p)),front)
    Object.assign(b,handmade,{campusArt:art,anchor:art.door,name,height:4.35,levels:1,
      shape:'flat',pitched:false,unknown:false,colour:plaster,tile:stone})
    if(data.mask){
      const prev=data.mask.paving
      data.mask.paving=(x,z)=>{
        const [a,h]=local(x,z)
        return paved(a,h)||indoor(a,h)||!!prev?.(x,z)
      }
    }
    return
  }
}

function office(world,local,rim,front){
  const [dx,dz]=world(0,0)
  // Centre both map marks on the moving track, not the outer sill.
  const track=-.23,entryId=id+'-porch',opening=2
  const [entryX,entryZ]=world(0,track)
  const door={id:entryId,x:entryX,z:entryZ,normal:angle,primary:true,length:opening,thresholdDepth:2.5-track}
  const rooms=[{x:-1.5,z:-13,w:3,d:13,name:'Portrait gallery',kind:'hall'},
    {x:-6.1,z:-13,w:4.6,d:13,name:'Archives',kind:'room'},
    {x:1.5,z:-13,w:4.6,d:13,name:'Maps and models',kind:'room'}]
  const plan={building:id,id:'G',floorLabel:'G',revision:6,y:0,estimated:true,partial:true,
    source:'https://repository.nottingham.ac.uk/server/api/core/bitstreams/8fa4c47a-9e51-4b27-a818-917306d62119/content#page=114',
    rooms,doors:[[0,track,opening,0]],windows:[],glazingLines:[],footprints:[],furniture:[],
    features:[{kind:'exit',id:entryId,name,x:0,z:track,to:[],publicEntry:true,outdoors:true}]}
  const plans=[plan],rows=[],panes=[],solids=[],lights=[]
  function add(x,y,z,w,h,d,t,solid=false){
    const p={x,y,z,w,h,d,t}
    if(t==='glass')panes.push(p)
    else rows.push(p)
    if(solid)solids.push(p)
  }
  const wall=(x,z,w,d,h=3.6,t=plaster,y=0)=>add(x,y+h/2,z,w,h,d,t,true)
  // One continuous tiled plate and jute-coloured soffit, no room swaps.
  const bench={x:-3.8,z:-1.58,w:2.78,d:.55,top:.52}
  const decks=[[0,-6.5,12.2,13],[-.3,3.05,13.4,6.1]]
  add(0,-.11,-6.5,12.2,.22,13,'#794a39')
  add(-.3,-.11,3.05,13.4,.22,6.1,'#78766e')
  add(-.3,.004,.74,13.4,.008,1.48,stone)
  add(0,3.68,-6.5,12.2,.16,13,'#bd9b72')
  for(let k=0;k<26;k++){
    for(let j=0;j<13;j++)add((j-6)*.936,.003,-.25-k*.5,.922,.009,.488,
      [clay,'#a55f44','#99503e'][(j*7+k*5)%3])
    if(k%2===0)add(0,3.55,-.25-k*.5,12.2,.1,.065,wood)
  }
  wall(0,-13,12.4,.16)
  wall(0,0,13.6,.32,1.7,plaster,2.65)
  for(const k of signs){
    wall(6.1*k,-6.5,.16,13)
    wall(6.4*k,0,.84,.52,2.65)
    wall(k*1.25,0,.5,.22,2.65,green)
    // Fixed glass is set outside the sliding tracks.
    wall(k*3.75,0,4.5,.2,.76)
    wall(k*3.75,0,4.5,.035,1.89,'glass',.76)
    plan.glazingLines.push([k*1.5,0,k*6,0])
    for(let j=0;j<=5;j++)add(k*(1.5+j*.9),1.7,0,.065,1.94,.16,green)
    add(k*3.75,.77,0,4.5,.08,.26,stone)
    add(k*1.02,1.33,0,.04,2.66,.22,green)
    // Recess both returns behind the entire slider and pull sweep.
    // Keep the portal-side end at -3.8 and bridge only above the track.
    wall(k*1.5,-2.1,.14,3.4)
    wall(k*1.5,-.28,.14,.24,.95,plaster,2.65)
    wall(k*1.5,-9.2,.14,7.6)
    wall(k*1.5,-4.6,.14,1.6,.95,plaster,2.65)
    for(const z of [-3.83,-5.37])wall(k*1.5,z,.22,.06,2.65,green)
    add(k*1.5,2.61,-4.6,.22,.08,1.6,green)
    plan.doors.push([k*1.5,-4.6,0,1.48])
    add(k*.99,3.18,-6.5,.055,.06,12.3,iron)
    for(const z of [-1.4,-3,-6.35,-8,-9.65,-11.3]){
      add(k*.99,3.39,z,.03,.38,.03,iron)
      add(k*1.06,3.06,z,.24,.21,.19,iron)
      add(k*1.16,2.95,z,.09,.045,.14,LANTERN)
      // Sepia portrait studies on either side of the entrance walk.
      const x=k*1.39
      solids.push({x:k*1.35,y:1.61,z,w:.16,h:1.35,d:1.02})
      add(x,1.61,z,.065,1.35,1.02,wood)
      add(x-k*.04,1.61,z,.02,1.22,.89,paper)
      add(x-k*.06,1.64,z,.023,1,.72,'#c3b49b')
      add(x-k*.08,1.83,z,.023,.4,.32,ink)
      add(x-k*.1,1.79,z+k*.036,.025,.28,.28,'#937962')
      add(x-k*.08,1.36,z,.023,.42,.57,k>0?iron:'#64554b')
      add(x-k*.06,.83,z,.018,.12,.31,paper)
    }
    for(const z of [-2,-7,-11]){
      add(k*3.8,3.2,z,1.45,.17,.27,green)
      add(k*3.8,3.1,z,1.32,.05,.21,LANTERN)
      lights.push([k*3.8,3,z])
    }
    for(let j=0;j<4;j++){
      const z=-2-j*2.9
      solids.push({x:k*5.92,y:1.62,z,w:.2,h:1.62,d:2.1})
      add(k*5.96,1.62,z,.1,1.62,2.1,wood)
      add(k*5.89,1.62,z,.05,1.49,1.96,paper)
      for(let n=0;n<7;n++)add(k*5.85,2.14-.16*n,z,.018,.04,1.5-.12*((n+j)%4),ink)
      if(k>0)for(let n=0;n<5;n++)add(5.83,1.66,z-.6+n*.3,.02,1.1,.033,green)
    }
    // Timber exhibition screens and low cases, after Sector 19 hall photos.
    // The stepped display order and fitted dimensions are interpretive.
    add(k*3.78,.435,-8.7,1.5,.87,3.05,wood)
    solids.push({x:k*3.78,y:.67,z:-8.7,w:1.5,h:1.34,d:3.05,furnishing:true})
    add(k*3.78,1.333,-8.7,1.5,.014,3.05,'glass')
    for(const side of signs){
      add(k*3.78+side*.742,1.13,-8.7,.016,.39,3.018,'glass')
      add(k*3.78,1.13,-8.7+side*1.517,1.5,.39,.016,'glass')
      for(const end of signs)add(k*3.78+side*.73,1.13,-8.7+end*1.505,.04,.39,.04,wood)
      add(k*3.78+side*.73,1.31,-8.7,.04,.03,3.01,wood)
    }
    // Freestanding double-sided panel beyond the opening's turning area.
    if(k>0){
      const x=3.78,z=-2.18
      add(x,1.06,z,1.8,1.92,.19,wood)
      solids.push({x,y:1.06,z:z+.016,w:1.8,h:1.92,d:.28})
      wall(x,z,1.8,.45,.1,wood)
      for(const side of signs){
        add(x,1.27,z+side*.101,1.66,1.34,.012,paper)
        add(x,1.81,z+side*.111,1.48,.04,.008,green)
        // Original schematic elevation and sector study on opposite faces.
        if(side>0){
          add(x,1.26,z+.116,1.39,.5,.016,stone)
          for(let j=-6;j<=6;j++)add(x+j*.105,1.21,z+.13,.031,.66,.018,plaster)
          for(let i=0;i<4;i++)add(x,1+i*.16,z+.145,1.42,.024,.019,wood)
        }else{
          for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)
            add(x+i*.19,1.25+j*.17,z-.115,.169,.149,.016,
              i===0||i===j+1?green:(i+j)%2?stone:'#c39669')
        }
      }
    }
    add(k*3.78,.9,-8.7,1.5,.07,3.05,paper)
    for(let j=0;j<5;j++)for(let n=0;n<2;n++){
      const x=k*3.78-.33+n*.66,z=-9.8+j*.55
      if(k>0){
        const h=.08+.06*((j+n)%4)
        add(x,.94+h/2,z,.49,h,.37,j===1?green:stone)
      }else{
        // Archived correspondence, not facsimiles. Vary paper, address
        // block and paragraph lengths inside the existing protected case.
        add(x,.942,z,.53,.014,.46,wood)
        add(x,.954,z,.49,.01,.42,(j+n)%2?'#e2cda6':'#ecdfbf')
        add(x+.11,.961,z-.146,.15,.004,.022,green)
        for(let l=0;l<5;l++){
          const span=.36-.038*((j+2*l+n)%4)
          add(x-.18+span/2,.961,z-.078+l*.039,span,.004,.009,ink)
        }
        add(x+.1,.961,z+.137,.105,.004,.013,clay)
      }
    }
  }
  solids.push({x:0,y:1.64,z:-12.83,w:2.02,h:1.1,d:.18})
  add(0,1.64,-12.86,2.02,1.1,.09,wood)
  add(0,1.64,-12.8,1.89,.97,.04,paper)
  for(let j=-3;j<=3;j++){
    add(j*.24,1.72+(j%2)*.04,-12.76,.14,.2,.04,ink)
    add(j*.24,1.42,-12.76,.21,.37,.04,j%2?green:stone)
  }
  add(bench.x,bench.top-.065,bench.z,bench.w,.13,bench.d,wood)
  for(const side of signs)add(bench.x+side*1.08,(bench.top-.13)/2,bench.z,.12,bench.top-.13,.49,green)
  solids.push({...bench,y:bench.top/2,h:bench.top,furnishing:true})
  for(const z of [-2.4,-7.8,-11.4]){
    add(0,3.19,z,2.04,.075,.13,iron)
    add(0,3.11,z,1.69,.085,.115,LANTERN)
    lights.push([0,2.92,z])
  }
  // Paired rows of coursed piers. The drive between them remains open.
  for(const x of [-5.85,-2.5,2.5,5.85])for(const z of [1.76,5.62]){
    wall(x,z,.54,.54,3.13,'#626260')
    for(let j=0;j<13;j++)add(x,.12+j*.234,z,.54,.213,.54,j%2?stone:'#878077')
    add(x,3.09,z,.65,.17,.65,plaster)
  }
  add(0,2.88,3.69,.07,.44,2.26,green)
  for(const z of [2.86,4.52])add(0,3.32,z,.026,.48,.026,iron)
  const leaves=signs.map(k=>({k,x:k*.5,y:1.32,z:track,w:opening/2,h:2.64,d:.065}))
  const leafX=(k,t)=>k*(.5+1.11*t)
  const contact=p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.d]
  const obstacles=solids.map(contact)
  const opened=obstacles.concat(leaves.map(p=>contact({...p,x:leafX(p.k,1)})))
  for(const p of leaves)obstacles.push(p.row=contact(p))
  const reviewObstacles=()=>leaves.every(p=>p.hit&&p.group)?opened:obstacles
  for(const p of solids){
    // Keep free-standing furniture out of the wall trace on both maps.
    if(p.furnishing){
      plan.furniture.push([p.x,p.z,p.w,p.d])
      continue
    }
    if(p.y-p.h/2>=2||p.z>0)continue
    const a=Math.max(-6.1,p.x-p.w/2),b=Math.min(6.1,p.x+p.w/2)
    const l=Math.max(-13,p.z-p.d/2),h=Math.min(0,p.z+p.d/2)
    if(a<b&&l<h)plan.footprints.push({kind:p.h>1?'partition':'furniture',
      points:[[a,l],[b,l],[b,h],[a,h]]})
  }
  const hit=(p,x,z)=>p.y-p.h/2<2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2
  let floor,origin,ground,open=0,last=0
  function tickEntry(X,Z){
    if(!origin)return
    const [x,z]=local(X,Z),now=performance.now()
    const dt=Math.min(.08,(now-last)*.001)
    last=now
    const y=G.player?.pos?.y-origin.y-floor
    const goal=Math.abs(x)<1.36&&z> -3.4&&z<4.25&&Math.abs(y)<2.9?1:0
    if(goal===open)return
    const next=open+Math.max(-dt*4,Math.min(dt*4,goal-open))
    // Test the whole interval, including reversal and the two projecting
    // handles. Allow a pre-existing overlap to separate on remount.
    if(y<2.64&&y> -1.65){
      const r=G.player?.shape?.r??.4
      function crosses(a,b,half,depth){
        const gap=Math.max(0,Math.abs(z-track)-depth)
        if(gap>=r)return false
        const reach=half+Math.sqrt(r*r-gap*gap)
        if(Math.abs(x-a)<=reach)return (x-a)*(b-a)>0
        return x>Math.min(a,b)-reach&&x<Math.max(a,b)+reach
      }
      for(const p of leaves){
        const to=leafX(p.k,next),handle=p.k*.37
        if(crosses(p.x,to,p.w/2,p.d/2)||crosses(p.x-handle,to-handle,.019,.065))return
      }
    }
    open=next
    for(const p of leaves){
      p.row[0]=p.x=leafX(p.k,open)
      if(p.group)p.group.position.x=p.x
      if(p.hit){
        const [u,v]=world(p.x,p.z)
        p.hit.x=u+origin.x
        p.hit.z=v+origin.z
      }
    }
  }
  function surface(x,z){
    if(indoor(x,z)||x>=-7&&paved(x,z))return floor
    if(x< -7&&x>=-13&&z>=0&&z<=6.1){
      // Same A-C diagonal as district.quad, including the sloping
      // outer edge. The deck seam at x=-7 is level across all ten strips.
      const n=Math.min(9,Math.floor(z/.61)),t=z/.61-n,u=(x+13)/6
      const a=ground(...world(-13,n*.61))+.012
      if(t<=u)return a+(floor-a)*u
      const b=ground(...world(-13,(n+1)*.61))+.012
      return (1-t)*a+(t-u)*b+u*floor
    }
  }
  return {id,door,entryId,approach:3.3-track,wall(){},roof(){return false},
    splitContact:i=>i===front,tickEntry,
    components:[{id:'porch-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'track-'+i,lightSource:true,glass:false,
      light:{kind:'lamp',position,floorId:'G',control:'always',groupId:id,color:'#ffedcb'}}))],
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(Math.abs(x)>45||Math.abs(z)>41)return false
      if(solids.some(p=>hit(p,x,z))||leaves.some(p=>hit(p,x,z)))return true
      if(indoor(x,z)||paved(x,z))return false
      let occupied=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[m,n]=rim[j]
        if((b>z)!==(n>z)&&x<(m-a)*(z-b)/(n-b)+a)occupied=!occupied
      }
      return occupied
    },
    walkAt(X,Z){
      if(floor!=null)return surface(...local(X,Z))
    },
    mapAt(X,Z,Y){
      if(floor==null)return
      const [x,z]=local(X,Z),y=Y+ground(door.x,door.z)-floor
      if(!indoor(x,z)||z>=track-.033||y<-.45||y>2.95)return
      const r=rooms.find(r=>x>=r.x&&x<=r.x+r.w)
      return {name,plans,id:'G',room:r.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,k){
      ground=k.ground
      origin=k.offset
      floor=b.base
      for(const [x,z,w,d] of decks){
        for(let a=-4;a<=4;a++)for(let t=-4;t<=4;t++)
          floor=Math.max(floor,ground(...world(x+a*w/8,z+t*d/8)))
      }
      floor+=.075
      if(!k.store)return
      for(const [x,z,w,d] of decks){
        const [a,h]=world(x,z),y=origin.y+floor
        k.store.add(k.solid(a+origin.x,h+origin.z,w/2,d/2,angle,y-.22,y,'smooth',{noGrip:true}))
      }
      const [cx,cz]=world(0,-6.5)
      k.store.add(k.solid(cx+origin.x,cz+origin.z,6.1,6.5,angle,origin.y+floor+3.6,
        origin.y+floor+3.76,'smooth',{noGrip:true}))
      for(const p of [...solids,...leaves]){
        const [a,h]=world(p.x,p.z),y=origin.y+floor+p.y
        const leaf=leaves.includes(p)
        const q=k.store.add(k.solid(a+origin.x,h+origin.z,p.w/2,p.d/2,angle,
          y-p.h/2,y+p.h/2,'smooth',leaf?{noGrip:true,sweepRadius:1.85}:{noGrip:true}))
        if(leaf)p.hit=q
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==front)return false
      const base=floor??b.base
      b.doors.push({...door,y:base})
      for(const p of rows){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.d,angle,p.t)
      }
      if(ground)for(let n=0;n<10;n++){
        const pt=(x,z)=>{
          const [a,v]=world(x,z)
          return [a,surface(x,z),v]
        }
        const z=n*.61,end=Math.min(6.1,(n+1)*.61)
        quad(pt(-13,z),pt(-13,end),pt(-7,end),pt(-7,z),stone)
      }
      // Cast wave shell extruded along the driveway with two visible faces.
      const edge=(x,z,h)=>{
        const [a,v]=world(x,z)
        return [a,base+3.44+.32*Math.cos((z-3.69)*Math.PI/1.93)+h,v]
      }
      for(let j=0;j<30;j++){
        const z=.7+j*.196,q=z+.196
        for(const h of [0,.13]){
          const pts=[edge(-6.3,z,h),edge(-6.3,q,h),edge(6.3,q,h),edge(6.3,z,h)]
          if(!h)pts.reverse()
          quad(...pts,h?plaster:stone)
        }
        for(const x of [-6.3,6.3]){
          const pts=[edge(x,z,0),edge(x,z,.13),edge(x,q,.13),edge(x,q,0)]
          if(x<0)pts.reverse()
          quad(...pts,plaster)
        }
      }
      for(const z of [.7,6.58]){
        const pts=[edge(-6.3,z,0),edge(6.3,z,0),edge(6.3,z,.13),edge(-6.3,z,.13)]
        if(z<1)pts.reverse()
        quad(...pts,plaster)
      }
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      const retire=ground&&bindVisitSlab(ground,parent,[dx,dz,c,s],[[-6.1,6.1,0,13],[-7,6.4,-6.1,0]])
      // Seen along +X from the covered drive. Left here is local -Z.
      const board=document.createElement('canvas')
      board.width=768
      board.height=144
      const ctx=board.getContext('2d')
      ctx.fillStyle=green
      ctx.fillRect(0,0,768,144)
      ctx.fillStyle=paper
      ctx.font='bold 82px sans-serif'
      ctx.textBaseline='middle'
      ctx.fillText('←  GALLERIES',54,76,670)
      const texture=new T.CanvasTexture(board)
      texture.colorSpace=T.SRGBColorSpace
      const marker=new T.Mesh(new T.PlaneGeometry(2.24,.42),new T.MeshBasicMaterial({map:texture}))
      marker.position.set(-.04,2.88,3.69)
      marker.rotation.y=-Math.PI/2
      root.add(marker)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:-6.5,w:12.2,t:13,bottom:-.22,top:3.76},
        {x:0,z:3.64,w:12.6,t:5.88,bottom:-.22,top:3.12}])
      // Closed boxes already have an outward face for each viewing side.
      // Render one pane per ray, without a second transparent back pass.
      const glass=new T.MeshStandardMaterial({side:T.FrontSide,color:0xc9e6e2,opacity:.24,transparent:true,depthWrite:false,roughness:.2})
      const trim=new T.MeshStandardMaterial({color:0x264e44})
      const geo=new T.BoxGeometry()
      function panel(owner,x,y,z,w,h,d,mat){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,y,z)
        m.scale.set(w,h,d)
        m.userData.glass=mat===glass
        owner.add(m)
      }
      for(const p of panes)panel(root,p.x,p.y,p.z,p.w,p.h,p.d,glass)
      for(const p of leaves){
        const group=p.group=new T.Group()
        group.position.set(p.x,0,p.z)
        root.add(group)
        panel(group,0,p.y,0,p.w,p.h,.024,glass)
        for(const k of signs)panel(group,k*.478,p.y,0,.044,p.h,p.d,trim)
        for(const y of [.08,2.56])panel(group,0,y,0,p.w,.16,p.d,trim)
        panel(group,-p.k*.37,1.15,0,.038,.6,.13,trim)
      }
      for(const n of [0,1,4,7]){
        const lamp=new T.PointLight(0xffe4bc,18,8,2)
        lamp.position.set(...lights[n])
        root.add(lamp)
      }
      if(origin){
        const [a,v]=world(bench.x,bench.z),offset=origin
        const access={get inside(){
          const player=G.player,p=player?.pos
          if(!p||Math.abs(p.y-offset.y-base)>.16)return false
          const [x,z]=local(p.x-offset.x,p.z-offset.z),ahead=bench.z-z
          return Math.abs(x-bench.x)<=1.1&&ahead<=1.55&&
            ahead>=(player.seat?.bench?-.01:bench.d/2+(player.shape?.r??.4)-.01)
        }}
        const matrix=new T.Matrix4().makeRotationY(angle+Math.PI).setPosition(a,base,v)
        let attached=false
        const attach=()=>{
          if(attached)return
          attached=true
          addBench(parent,matrix,offset,access)
        }
        const detach=()=>{attached=false}
        parent.addEventListener('added',attach)
        parent.addEventListener('removed',detach)
        if(parent.parent)attach()
        geo.addEventListener('dispose',function unbind(){
          geo.removeEventListener('dispose',unbind)
          parent.removeEventListener('added',attach)
          parent.removeEventListener('removed',detach)
        })
      }
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        texture.dispose()
        marker.geometry.dispose()
        marker.material.dispose()
        retire?.()
        rain.delete(root)
        glass.dispose()
        trim.dispose()
        for(const p of leaves)if(p.group?.parent===root)p.group=null
      })
      return true
    }}
}

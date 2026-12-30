import {handmade} from '../handmade.js'
// map-ref: q312812-jaffa-plaza
// Jaffa Gate, Jerusalem. © OpenStreetMap contributors, way 158437683.
// https://www.openstreetmap.org/way/158437683
// https://commons.wikimedia.org/wiki/File:Jaffa_Gate_Jerusalem.jpg
// Herwig Reidlinger, 2005. Wall signage survey, Yair Wallach 2011 p.24.
// Joint direction follows the outer threshold. Slab sizes and tones estimated.
const boundary=[
  [31.7763972, 35.2271028],
  [31.7763971, 35.2271911],
  [31.776397, 35.2272756],
  [31.7763993, 35.2274362],
  [31.7764174, 35.2274557],
  [31.7764345, 35.2274742],
  [31.7764842, 35.2275272],
  [31.7765284, 35.2275743],
  [31.7765949, 35.2275031],
  [31.7766282, 35.2275435],
  [31.776657, 35.2275798],
  [31.7767904, 35.2274186],
  [31.7767582, 35.2273818],
  [31.7766925, 35.227308],
  [31.7766195, 35.2272262],
  [31.7766175, 35.2271829],
  [31.7766139, 35.2271068],
  [31.7766113, 35.2270514],
  [31.7765254, 35.2269665],
  [31.7765062, 35.2269475],
  [31.7765046, 35.2269459],
  [31.7764752, 35.2270927]
]
// Omar Ibn El-Khattab Square, © OpenStreetMap contributors, way 1544960780.
// Paving reference: Bahnfrend, 2019, Wikimedia Commons, Omar Ibn El-Khattab Square (01, 02).
const square=[
  [31.7766664, 35.2276596],
  [31.7766822, 35.2277081],
  [31.7767274, 35.2276814],
  [31.7767506, 35.2277393],
  [31.7767000, 35.2277741],
  [31.7767412, 35.2278776],
  [31.7767472, 35.2278919],
  [31.7767502, 35.2278993],
  [31.7767616, 35.2279257],
  [31.7767634, 35.2279540],
  [31.7767762, 35.2280863],
  [31.7767833, 35.2281785],
  [31.7767931, 35.2281848],
  [31.7767949, 35.2282339],
  [31.7767977, 35.2282590],
  [31.7767563, 35.2282697],
  [31.7767634, 35.2283906],
  [31.7767457, 35.2284370],
  [31.7767449, 35.2287161],
  [31.7766622, 35.2287155],
  [31.7765426, 35.2287156],
  [31.7765447, 35.2287916],
  [31.7765210, 35.2287922],
  [31.7765193, 35.2287773],
  [31.7763352, 35.2287919],
  [31.7763334, 35.2287457],
  [31.7763988, 35.2287397],
  [31.7764333, 35.2287315],
  [31.7764696, 35.2287190],
  [31.7765624, 35.2286685],
  [31.7766018, 35.2286402],
  [31.7766347, 35.2286084],
  [31.7766588, 35.2285805],
  [31.7766759, 35.2285517],
  [31.7766885, 35.2285190],
  [31.7767000, 35.2284783],
  [31.7767123, 35.2284003],
  [31.7767148, 35.2283563],
  [31.7767121, 35.2283166],
  [31.7767005, 35.2282710],
  [31.7766659, 35.2281288],
  [31.7766386, 35.2280342],
  [31.7766099, 35.2279301],
  [31.7765660, 35.2277723],
  [31.7765625, 35.2277415],
  [31.7765592, 35.2277221],
  [31.7766293, 35.2276436],
  [31.7766409, 35.2276289],
  [31.7766534, 35.2276629]
]
const palette=['#b5a48d','#baab94','#c5b49b','#b09e86','#b4a28b','#c2b199']
const site='jerusalem-jaffa-gate'
export function apply(data,frame,key,i,j){
  if(i!==9795||j!==6665)return
  for(const cell of data.cells.values())if(cell.houses.some(h=>h.campusArt?.id===site))return
  const ring=boundary.map(([lat,lon])=>frame.position(lat,lon))
  const [x,z]=ring[9], [endX,endZ]=ring[10]
  const length=Math.hypot(endX-x,endZ-z)
  if(!(length>4.4&&length<5))return
  const c=(endX-x)/length,s=(endZ-z)/length
  const outerPaved=pave(ring,site,false)
  const innerPaved=pave(square.map(([lat,lon])=>frame.position(lat,lon)),site+'-square',true)
  // Extend the paving from the inner sill to the mapped square at the steps.
  const apron=[[4.7,4.05],[6.87,4.48],[7.01,6.37],[7.11,10],[4.7,10]]
  const sillPaved=pave(apron.map(([u,v])=>[x+c*u-s*v,z+s*u+c*v]),site+'-sill',false)
  function pave(ring,siteId,inner){
    const local=ring.map(([a,b])=>[c*(a-x)+s*(b-z),c*(b-z)-s*(a-x)])
    const extent=(points,k)=>[Math.min(...points.map(p=>p[k])),Math.max(...points.map(p=>p[k]))]
    const [left,right]=extent(local,0),[near,far]=extent(local,1)
    const inside=(u,v)=>{
      if(u<west||u>east||v<north||v>south)return false
      let hit=false
      for(let a=0,b=ring.length-1;a<ring.length;b=a++){
        const [x0,z0]=ring[a],[x1,z1]=ring[b]
        if((z0>v)!==(z1>v)&&u<x0+(v-z0)*(x1-x0)/(z1-z0))hit=!hit
      }
      return hit
    }
    // Orient the small setts along sidewalk 1393445771. Bound each course
    // by its two extreme edge intersections before clipping the concavities.
    const angle=inner ? Math.atan2(22.34-10.46,35.71-8.30) : 0
    const ca=Math.cos(angle),sa=Math.sin(angle)
    const outline=local.map(([u,v])=>[u*ca+v*sa,v*ca-u*sa])
    // The 2.5 px/m ground atlas blends subpixel joints. Group the tones of
    // neighbouring setts into runs, leaving the smooth curb band distinct.
    const step=inner ? .78 : .62,pitch=inner ? 1.44 : .98
    const tones=inner ? ['#b7ac9d','#aa9f92','#b4a797','#bdb1a2','#ae9f8b','#afa396'] : palette
    const courses=new Map()
    outline.forEach(([u,v],i)=>{
      const [a,b]=outline[(i+1)%outline.length]
      for(let row=Math.floor(Math.min(v,b)/step);row*step<=Math.max(v,b);row++){
        const at=h=>u+(a-u)*Math.min(1,Math.max(0,(h-v)/(b-v)))
        const lo=v===b ? u : at(row*step),hi=v===b ? a : at((row+1)*step)
        const [min,max]=courses.get(row)||[Infinity,-Infinity]
        courses.set(row,[Math.min(min,lo,hi),Math.max(max,lo,hi)])
      }
    })
    const plaza={paths:[ring],surface:'paved',finish(ctx){
      ctx.save()
      ctx.transform(c,s,-s,c,x,z)
      ctx.beginPath()
      local.forEach(([u,v],n)=>n?ctx.lineTo(u,v):ctx.moveTo(u,v))
      ctx.closePath()
      ctx.clip()
      ctx.fillStyle='#908370'
      ctx.fillRect(left,near,right-left,far-near)
      ctx.save()
      ctx.rotate(angle)
      for(const [row,[min,max]] of courses){
        const shift=row%2*pitch/2
        for(let col=Math.floor((min-shift)/pitch);col*pitch+shift<max;col++){
          const hash=(Math.imul(row,73856093)^Math.imul(col,19349663))>>>0
          ctx.fillStyle=tones[hash%tones.length]
          ctx.fillRect(col*pitch+shift+.012,row*step+.012,pitch-.024,step-.024)
        }
      }
      ctx.restore()
      if(inner){
        ctx.lineJoin='round'
        ctx.beginPath()
        ctx.moveTo(...local[27])
        for(let n=28;n<=45;n++)ctx.lineTo(...local[n])
        // The plaza clip keeps the road half of each stroke off the asphalt.
        ctx.strokeStyle='#83776b'
        ctx.lineWidth=1.66
        ctx.stroke()
        ctx.strokeStyle='#e6d7bf'
        ctx.lineWidth=1.15
        ctx.stroke()
      }
      ctx.restore()
    }}
    // The existing road canvas follows the terrain. No new floor above the tunnel.
    const [west,east]=extent(ring,0),[north,south]=extent(ring,1)
    for(let a=Math.floor(west/128)*128;a<east;a+=128){
      for(let b=Math.floor(north/128)*128;b<south;b+=128){
        const k=key(a,b)
        if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
        const cell=data.cells.get(k)
        if(cell.sites.some(p=>p.siteId===siteId))continue
        cell.sites.push({kind:'plaza',siteId,plaza,
          x0:Math.max(a,west),x1:Math.min(a+128,east),
          z0:Math.max(b,north),z1:Math.min(b+128,south)})
      }
    }
    return inside
  }
  const clear=(u,v,r=0)=>{
    if(outerPaved(u,v)||innerPaved(u,v)||sillPaved(u,v))return true
    const a=(u-x)*c+(v-z)*s,b=-(u-x)*s+(v-z)*c
    if(a>=1.62-r&&a<=6.7+r&&b>=-21.26-r&&b<=r)return true
    return a>=-5.3-r&&a<=4.7+r&&b>=-r&&b<=10+r
  }
  if(data.mask){
    const paved=data.mask.paving
    data.mask.paving=(u,v)=>clear(u,v)||!!paved?.(u,v)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(u,v,r)=>!clear(u,v,r)&&fits(u,v,r)
  // The measured edge runs northeast. World yaw is measured toward negative Z.
  gatehouse(data,key,x,z,c,-s)
}

// Gatehouse footprint and dogleg: OSM way 391433915 and path 472110707.
// Heights, reveal depths and coursing are estimates. Both portals stay open.
function gatehouse(data,key,X,Z,c,s){
  const yaw=Math.atan2(s,c)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const rim=[[-5.3,0],[4.34,0],[4.34,-8.7],[1.62,-8.7],[1.62,-16.95],
    [3.69,-16.95],[3.69,-21.26],[6.7,-21.26],[6.7,0],[4.7,0],[4.7,10],[-5.3,10]].map(p=>world(...p))
  const size=rim.reduce((sum,[x,z],i)=>{
    const [a,b]=rim[(i+1)%rim.length]
    return sum+(x-X)*(b-Z)-(z-Z)*(a-X)
  },0)/2
  const [cx,cz]=world(-.3,5)
  const k=key(cx,cz)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  const houses=data.cells.get(k).houses
  if(houses.some(h=>h.campusArt?.id===site||Math.hypot(h.x-cx,h.z-cz)<4.8))return
  const pieces=[],contacts=[],faces=[]
  const stone=['#d3bd99','#ceba9d','#d9c8ab','#c7b394','#decfb4','#cdb898']
  const chalk='#e0cdaa',shadow='#9e8a71'
  function put(x,y,z,w,h,d,color,hit=false){
    const p={x,y,z,w,h,d,color}
    pieces.push(p)
    if(hit)contacts.push(p)
  }
  const base=-2.2,top=11.8
  const piers=[[-5.3,-2.12,0,10],[2.12,4.7,0,4.05],[-2.12,4.7,8.15,10]]
  // Keep the public passage free of automatic climbing. Subdivide each
  // pier at its interior reveals without moving its visible boundaries.
  function pierContact(l,r,a,b,noGrip){
    contacts.push({x:(l+r)/2,y:(base+top)/2,z:(a+b)/2,w:r-l,h:top-base,d:b-a,noGrip})
  }
  for(const [l,r,a,b] of piers)put((l+r)/2,(base+top)/2,(a+b)/2,r-l,top-base,b-a,shadow)
  pierContact(-5.3,-3.15,0,10,false)
  pierContact(-3.15,-2.12,0,8.95,true)
  pierContact(-3.15,-2.12,8.95,10,false)
  pierContact(2.12,3.15,0,4.05,true)
  pierContact(3.15,4.7,0,3.05,false)
  pierContact(3.15,4.7,3.05,4.05,true)
  pierContact(-2.12,4.7,8.15,9.15,true)
  pierContact(-2.12,4.7,9.15,10,false)
  // Walkable clearance follows the same L as the ground plan.
  const inHall=(x,z)=>x>=-2.12&&x<=4.7&&z>=0&&z<=8.15&&(x<=2.12||z>=4.05)
  put(0,9.5,4.075,4.24,4.6,8.15,shadow,true)
  put(3.41,9.5,6.1,2.58,4.6,4.1,shadow,true)
  function courses(l,r,z,y0,y1,side,axis=false){
    const rows=Math.ceil((y1-y0)/.55),h=(y1-y0)/rows
    for(let i=0;i<rows;i++){
      const n=Math.max(1,Math.round((r-l)/1.28)+(i%2)),w=(r-l)/n
      for(let j=0;j<n;j++){
        const u=l+(j+.5)*w,t=z+side*(.027+.005*((i+j)%3)),y=y0+(i+.5)*h
        put(axis?t:u,y,axis?u:t,axis ? .074:w-.019,h-.019,axis?w-.019:.074,stone[(i*7+j*3+Math.floor(i/3))%6])
      }
    }
  }
  courses(-5.3,-2.12,0,-1,top,-1)
  courses(2.12,4.7,0,-1,top,-1)
  courses(-5.3,4.7,10,-1,top,1)
  courses(0,10,-5.3,-1,top,-1,true)
  courses(0,4.05,4.7,-1,top,1,true)
  courses(8.15,10,4.7,-1,top,1,true)
  courses(0,8.15,-2.12,-1,5.2,1,true)
  courses(0,4.05,2.12,-1,5.2,-1,true)
  courses(-2.12,4.7,8.15,-1,5.2,-1)
  courses(2.12,4.7,4.05,-1,5.2,1)
  // Curved underside over the turn, with transverse ribs at each threshold.
  for(let n=0;n<20;n++){
    const u=-2.12+n*.212,v=u+.212
    const arch=t=>5.2+1.91*Math.sqrt(Math.max(0,1-(t/2.12)**2))
    faces.push([[u,arch(u),0],[u,arch(u),8.15],[v,arch(v),8.15],[v,arch(v),0],n%2?'#bfa98b':'#b5a184'])
  }
  for(const inner of [false,true]){
    const r=inner?2.05:2.12
    const at=(u,y,t)=>inner?[4.7-t,y,6.1-u]:[u,y,t]
    const block=(u,y,t,w,h,d,col,hit=false)=>put(...at(u,y,t),inner?d:w,h,inner?w:d,col,hit)
    const spring=4.95
    for(let i=0;i<28;i++){
      const w=2*r/28,u=(i+.5)*w-r,h=spring+.34*(1-(u/r)**2)
      block(u,(h+7.2)/2,.65,w,7.2-h,1.3,stone[i%6],true)
    }
    if(inner)courses(4.05,8.15,4.7,5.3,top,1,true)
    else courses(-r,r,0,5.3,top,-1)
    // Pointed recessed surround with paired voussoirs and a projecting drip edge.
    for(const sign of [-1,1]){
      const profile=(t,band)=>at(sign*(2.65+band)*(1-t*t),4.86+(3.16+band)*(1.5*t-.5*t*t),-.146-band*.12)
      for(let n=0;n<14;n++){
        const a=n/14,b=(n+1)/14
        for(const [lo,hi,col] of [[0,.35,stone[n%6]],[.35,.47,chalk]]){
          const pts=[profile(a,lo),profile(b,lo),profile(b,hi),profile(a,hi)]
          faces.push([...pts,col],[...pts.reverse(),col])
        }
      }
      for(let j=0;j<12;j++)block(sign*(r+.115),(j+.5)*spring/12,-.075,.23,spring/12-.012,.17,stone[(j+2)%6])
      block(sign*(r+.12),spring,-.094,.48,.19,.23,chalk)
    }
  }
  // Breastwork, merlons, arrow slits and the twin consoles above the west approach.
  put(-.3,11.94,5,10.12,.28,10.12,chalk,true)
  for(const side of [-1,1]){
    put(-.3,12.46,5+side*4.74,10,.76,.52,stone[0],true)
    put(-.3+side*4.74,12.46,5,.52,.76,9,stone[1],true)
    for(let i=0;i<4;i++){
      const t=(i-1.5)*2.72
      put(t-.3,13.32,5+side*4.74,1.84,.96,.52,stone[i],true)
      if(i===1||i===2)put(-.3+side*4.74,13.32,5+t,.52,.96,1.84,stone[i],true)
    }
    put(side*2.6,9.65,-.092,.115,1.18,.052,'#675341')
    for(let i=0;i<4;i++)put(side*.49,9.52+i*.23,-.2-i*.08,.32,.24,.41+i*.16,stone[i])
  }
  put(0,10.98,-.43,1.7,1.38,.98,stone[2],true)
  put(0,11.74,-.43,1.86,.16,1.09,chalk)
  put(0,10.91,-.93,.09,.58,.04,'#6b5641')
  // North return to the plaza edge. OSM way 391433919 and the outer
  // square share a 21.28 m edge. The projecting bay and arch depths are
  // photo fits, not surveyed dimensions. Leave the southern breach open.
  // https://commons.wikimedia.org/wiki/File:Jerusalem._DSC06579_(28181541345).jpg
  // https://commons.wikimedia.org/wiki/File:Jaffa_Gate,_Jerusalem_04.jpg
  const joint='#aa967c',recess='#b8a388'
  function ashlar(left,right,start,end,high,face){
    const h=high+3.5
    put((left+right)/2,high-h/2,(start+end)/2,right-left,h,end-start,joint,true)
    courses(start,end,left,-2.5,high,-1,true)
    courses(start,end,right,-2.5,high,1,true)
    if(face)courses(left,right,start,-2.5,high,-1)
    put((left+right)/2,high+.085,(start+end)/2,right-left+.12,.17,end-start+.04,chalk,true)
  }
  ashlar(4.34,6.7,-8.7,0,10.65,false)
  ashlar(1.62,6.7,-16.95,-8.7,12.16,true)
  courses(1.62,4.34,-8.7,-2.5,12.16,1)
  courses(4.92,6.12,-8.7,10.82,11.52,1)
  courses(4.34,6.7,-8.7,11.52,12.16,1)
  ashlar(3.69,6.7,-21.26,-16.95,10.65,true)
  // A notched parapet over the projecting tower and the flanking stretches.
  for(const [x,a,b,h,count] of [[4.34,-8.7,0,10.82,5],[1.62,-16.95,-8.7,12.33,4],[3.69,-21.26,-16.95,10.82,2]]){
    const spacing=(b-a)/count
    for(const cx of [x+.29,6.41]){
      put(cx,h+.35,(a+b)/2,.58,.7,b-a,stone[1],true)
      for(let j=0;j<count;j++){
        const u=a+(j+.5)*spacing,w=spacing*.72
        put(cx,h+1.17,u,.58,.94,w,stone[(j+3)%6],true)
        put(cx,h+1.68,u,.64,.09,w+.04,chalk)
        if(x===1.62&&cx<3)put(x-.018,h+1.16,u,.045,.47,.095,'#625444')
      }
    }
  }
  for(const z of [-16.65,-9]){
    put(4.16,12.68,z,3.92,.7,.58,stone[0],true)
    for(const x of [2.99,4.16,5.33])put(x,13.5,z,.91,.94,.58,stone[2],true)
  }
  for(const z of [-14.7,-11]){
    put(1.541,8.75,z,.05,1.35,.095,'#5a4b3e')
    put(1.51,8.05,z,.14,.085,.36,chalk)
  }
  // The blind arch is a solid wall, recessed behind the two masonry returns.
  const niche=-4.18
  for(const dir of [-1,1]){
    const edge=niche+dir*2.9
    put(4.15,2.03,edge,.4,7.44,.84,stone[1],true)
    courses(edge-.42,edge+.42,3.95,-1.69,5.75,-1,true)
    put(4.07,5.82,edge,.69,.26,.97,chalk)
    const point=(t,r,x)=>[x,5.9+(2.64+r)*(1.5*t-.5*t*t),niche+dir*(2.5+r)*(1-t*t)]
    for(let j=0;j<12;j++){
      const a=j/12,b=(j+1)/12
      for(const [r,R,x,X,col] of [[0,.43,3.87,3.87,stone[(j+1)%6]],[0,0,3.87,4.33,recess],[.43,.51,3.8,3.8,chalk],[.51,.51,3.8,4.33,stone[1]]]){
        const pts=[point(a,r,x),point(b,r,x),point(b,R,X),point(a,R,X)]
        faces.push([...pts,col],[...pts.reverse(),col])
      }
    }
  }
  // Recessed stone inscription fields. Lettering awaits a verified relief.
  for(const [y,w,h] of [[6.35,1.68,.7],[7.04,.98,.66],[4.89,.86,.75]]){
    put(4.246,y,niche,.095,h+.11,w+.11,joint)
    put(4.188,y,niche,.065,h,w,chalk)
  }
  function boss(pos,r){
    for(let i=0;i<16;i++){
      const polar=(n,d,k)=>pos(Math.cos(n*Math.PI/8)*d,Math.sin(n*Math.PI/8)*d,k)
      for(const [a,b,m,n,col] of [[.01,.78,.08,.08,stone[2]],[.78,1,.08,.02,chalk],[1,1,.02,-.08,joint]]){
        const pts=[polar(i,a*r,m),polar(i+1,a*r,m),polar(i+1,b*r,n),polar(i,b*r,n)]
        faces.push([...pts,col],[...pts.reverse(),col])
      }
    }
  }
  for(const side of [-1,1]){
    boss((a,b,d)=>[side*3.51+a,5.07+b,-.11-d],.27)
    boss((a,b,d)=>[4.23-d,6.6+b,niche+side*1.57+a],.19)
    boss((a,b,d)=>[-5.41-d,7.41+b,5+side*1.62+a],.21)
  }
  boss((a,b,d)=>[4.23-d,7.8+b,niche+a],.2)
  const entry=(u,v,normal,length,primary)=>{
    const [x,z]=world(u,v)
    return {x,z,normal,length,primary,id:site+(primary?'-plaza':'-city')}
  }
  const door=entry(0,0,yaw+Math.PI,4.24,true),exit=entry(4.7,6.1,yaw+Math.PI/2,4.1,false)
  const name='Jaffa Gate',room='Gate passage'
  const plan={building:site,id:'G',floorLabel:'G',revision:2,estimated:true,partial:true,y:0,
    source:'https://www.openstreetmap.org/way/472110707',
    // One continuous vaulted room. Door tuples encode spans along X and Z.
    rooms:[{id:'passage',name:room,kind:'hall',x:-2.12,z:0,w:6.82,d:8.15,
      visitRings:[[[-2.12,0],[2.12,0],[2.12,4.05],[4.7,4.05],[4.7,8.15],[-2.12,8.15]]]}],
    footprints:[],doors:[[0,0,4.24,0],[4.7,6.1,0,4.1]],doorIds:[door.id,exit.id],
    windows:[],features:[
      {id:door.id,x:0,z:0,kind:'exit',outdoors:true,publicEntry:true,to:[],name:'Jaffa Gate Plaza'},
      {id:exit.id,x:4.7,z:6.1,kind:'exit',outdoors:true,publicEntry:true,to:[],name:'Old City'}
    ],furniture:[]}
  const xs=rim.map(p=>p[0]),zs=rim.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  const art={id:site,door,entryId:door.id,approach:14.45,pitch:-.14,floorMapBounds,
    wall(){},roof(){return false},splitContact:()=>true,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(z<0&&z>=-21.26&&x<=6.7)return x>=(z< -16.95?3.69:z< -8.7?1.62:4.34)
      return x>=-5.3&&x<=4.7&&z>=0&&z<=10&&!inHall(x,z)
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz)
      if(!inHall(x,z)||y>5||y< -2)return
      return {name,id:'G',plans:[plan],room,x,z,planAngle:-yaw,obstacles:[],outline:true}
    },
    interior(b,{store,offset,solid}){
      if(!store)return
      for(const p of contacts){
        const [x,z]=world(p.x,p.z),y=offset.y+b.base+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,y-p.h/2,y+p.h/2,'wall',{noGrip:!!p.noGrip}))
      }
    },
    drawElevation(b,{i,box,quad}){
      if(i)return true
      for(const e of [door,exit])b.doors.push({...e,y:b.base})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,b.base+p.y,z,p.w,p.h,p.d,yaw,p.color)
      }
      const pt=([u,y,v])=>{const [x,z]=world(u,v);return [x,b.base+y,z]}
      for(const [a,b1,d,e,color] of faces)quad(pt(a),pt(b1),pt(d),pt(e),color)
      return true
    }}
  houses.push({...handmade,name,x:cx,z:cz,rim:[rim],size,height:top,lift:0,levels:1,
    shape:'flat',pitched:false,unknown:false,colour:stone[0],tile:chalk,anchor:door,campusArt:art})
}

// map-ref: usbg-maryland-garden-court
// US Botanic Garden, 100 Maryland Avenue SW. Ground level, 2026-12-28.
// https://www.usbg.gov/sites/default/files/2025-03/VISITOR%20GUIDE%20DIGITAL-spring2025-closure.pdf#page=2
// Spring 2025 visitor plan, spaces 1 and 3, north entrance, three passage
// bays, elongated pools and two separate open courts behind Garden Court.
// https://www.usbg.gov/visit/hours-and-location
// https://www.usbg.gov/gardens-plants/conservatory
// North stone elevation and fanlights, dates of photography unknown:
// https://www.attractionsofamerica.com/images/washingtondc/20210719065518_united-states-botanic-gardens.jpg
// https://www.botanicalartandartists.com/uploads/4/6/6/0/46602337/337463702.JPG
// Pool, seating, cobalt planters and glasshouse views (capture dates unknown):
// https://gardentravelguide.com/wp-content/uploads/2022/12/IMG_0823.jpeg
// https://ihitthebutton.com/wp-content/uploads/2016/07/us-botanic-garden-in-washington-dc-4-scaled.jpg
// https://cdn.thecollector.com/wp-content/uploads/2024/05/garden-court-botanic-garden.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/4687/6268.pbf
// Strong evidence for rooms, pools and circulation. Door motion, section,
// exact clearances, display plants and furniture are fitted estimates.
// 2025 plan also shows the three paired exterior doors, two lateral
// openings and galleries 4 and 17. Gallery installations change.
// https://www.usbg.gov/sites/default/files/attachments/usbg-general-sensory-tip-sheet.pdf
// No invented access to the classroom, Tropics or canopy walk.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='usbg-maryland',name='United States Botanic Garden · Conservatory'
const lobby='Entrance and Information',court='Garden Court'
const stone='#d5c9b3',ivory='#eee9dc',iron='#58736b',pale='#cbc6bb'
const gap=2.24,sides=[-1,1],H=5.55
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}



export function apply(data,frame,key,i,j){
  if(i!==4687||j!==6268)return
  const [cx,cz]=frame.position(38.888,-77.0129)
  const stock=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.rim?.[0]&&Math.hypot(b.x-cx,b.z-cz)<86)stock.add(b)
  // The short stone returns have vertices just 0.46 m apart.
  function at(r,[x,z]){
    let p,best=1.24
    for(const v of r){
      const d=Math.hypot(v[0]-cx-x,v[1]-cz-z)
      if(d<best){p=v;best=d}
    }
    return p
  }
  const A=[-30.2,-26.2],B=[29.8,-26.2],C=[-41.8,-33.2],D=[41.4,-33.6]
  const match=(...v)=>[...stock].find(b=>v.every(p=>at(b.rim[0],p)))
  const front=match(C,D,A,B),rear=match(A,B,[27.5,33.3],[-40.4,23.1])
  if(!front||!rear||front===rear||[front,rear].some(b=>b.campusArt||b.authored||b.protected||b.part||
    b.tiered||b.lift||b.profile||b.model||b.residence))return
  const f=front.rim[0],r=rear.rim[0],a=at(f,A),b=at(f,B)
  function edge(r,a,b){
    return r.findIndex((p,n)=>{
      const q=r[(n+1)%r.length]
      return p===a&&q===b||p===b&&q===a
    })
  }
  const face=edge(f,at(f,C),at(f,D)),joint=edge(f,a,b),cut=edge(r,at(r,A),at(r,B))
  if(Math.min(face,joint,cut)<0)return
  const ox=(a[0]+b[0])/2,oz=(at(f,C)[1]+at(f,D)[1])/2
  const world=(x,z)=>[ox+x,oz+z],local=(x,z)=>[x-ox,z-oz]
  const seam=a[1]-oz,half=(b[0]-a[0])/2,end=seam+14
  const holes=[...front.rim.slice(1),...rear.rim.slice(1)].map(q=>q.map(p=>local(...p)))
  // Keep every courtyard as an inner ring. Never draw the new slab over
  // an opening, or displace the greenhouse wings around it.
  if(holes.some(q=>q.some(([x,z])=>Math.abs(x)<half&&z<end&&z>=0)||inside(q,0,seam)))return
  const inFloor=(x,z)=>z>=0&&z<=end&&(Math.abs(x)<=(z<seam?9.4:half)||
    Math.abs(x)>=half&&Math.abs(x)<=39.1)
  const plaza=(x,z)=>z>=-4&&z<=0&&Math.abs(x)<=8
  const paved=(u,v)=>{
    const [x,z]=local(u,v)
    return inFloor(x,z)||plaza(x,z)
  }
  if([...stock].some(h=>h!==front&&h!==rear&&!h.lift&&
    (h.rim[0].some(p=>paved(...p))||inside(h.rim[0],ox,oz+seam))))return
  // Move just the north edge of the opaque rear roof to the far sill.
  // Its former 60 x 14 m strip is now the vaulted, glazed Court.
  const trimmed=r.map(p=>p===at(r,A)||p===at(r,B)?[p[0],oz+end]:p)
  const closed=(x,z)=>inside(f,x,z)&&!front.rim.slice(1).some(q=>inside(q,x,z))
  const returns=new Set([edge(f,a,at(f,[-30.2,-11.8])),edge(f,b,at(f,[29.8,-11.8]))])
  if(returns.has(-1)||returns.size!==2)return
  const depth=at(f,[-30.2,-11.8])[1]-a[1]
  const art=visit(world,local,inFloor,plaza,closed,face,joint,returns,depth,seam,end,half,(at(f,D)[0]-at(f,C)[0])/2)
  Object.assign(front,handmade,{name,campusArt:art,anchor:art.door,height:6.55,shape:'flat',
    levels:1,unknown:false,pitched:false,colour:stone,tile:'#b8b4aa'})
  // Keep the original rendered rear volume and the exterior limits of the courts.
  rear.rim=[trimmed,...rear.rim.slice(1)]
  rear.campusArt={id:id+'-south',streetEdges:new Set([cut]),wall(){},roof(){return false},
    splitContact:n=>n===cut,drawElevation:(b,{i})=>i===cut,interior(){}}
  Object.assign(rear,handmade,{shape:'flat',pitched:false})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>paved(x,z)||!!prior?.(x,z)
  }
  for(const cell of data.cells.values())if(cell.trees?.length)
    cell.trees=cell.trees.filter(([x,z,k])=>k==='mapped'||!paved(x,z))
}
function visit(world,local,inFloor,plaza,closed,face,joint,returns,depth,seam,end,half,width){
  const yaw=0,track=0,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,normal:Math.PI,length:gap,width:gap,thresholdDepth:2.95,primary:true,id:id+'-main'}
  const pieces=[],glass=[],blocks=[],lights=[],obstacles=[],furnishings=[]
  const rooms=[{id:'entrance',x:-9.4,z:0,w:18.8,d:seam,kind:'hall',name:lobby},
    {id:'court',x:-half,z:seam,w:half*2,d:end-seam,kind:'hall',name:court}]
  const bays=[-6.55,0,6.55],poolZ=seam+7.1
  const arc=j=>[seam+7-7*Math.cos(Math.PI*j/20),6.55+5.3*Math.sin(Math.PI*j/20)]
  const sideZ=seam+7.7
  // Keep both end galleries within the stone wings. Their rear walls
  // end before the first notch, leaving the two open courts unroofed.
  rooms.push({id:'west',name:'West Gallery',kind:'room',x:-39.1,z:0,w:39.1-half,d:end},
    {id:'east',name:'East Gallery',kind:'room',x:half,z:0,w:39.1-half,d:end})
  const entries=bays.map((x,n)=>{
    if(!x)return door
    const [u,v]=world(x,track)
    return {...door,x:u,z:v,primary:false,id:id+'-north-'+n}
  })
  const plans=[{building:id,id:'G',floorLabel:'Ground',y:0,revision:1,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms,footprints:[],
    doors:[...bays.map(x=>[x,track,gap,0]),...bays.map(x=>[x,seam,2.72,0]),
      ...sides.map(k=>[k*half,sideZ,0,2.8])],
    features:[...entries.map((e,i)=>({id:e.id,kind:'exit',name:'Maryland Avenue',outdoors:true,
        publicEntry:true,x:bays[i],z:track,to:[]})),
      {id:id+'-info',kind:'service',name:'Information',x:3.8,z:4.56,to:[]}],
    furniture:furnishings,windows:[],links:[],source:'https://www.usbg.gov/sites/default/files/2025-03/VISITOR%20GUIDE%20DIGITAL-spring2025-closure.pdf#page=2'}]
  function piece(x,z,w,d,lo,hi,color,hit=false,a=0){
    const row={x,z,w,d,lo,hi,color,a}
    const batch=(color==='glass'?glass:pieces)
    if(color!=null)batch.push(row)
    if(hit)blocks.push(row)
    return row
  }

  function fixed(x,z,w,d,h,color,show=false){
    piece(x,z,w,d,0,h,color,true).noGrip=true
    obstacles.push([x,0,z,w,h,d])
    if(show)furnishings.push([x,z,w,d])
  }
  // Flanking sash windows and entrances. Independent panes
  // meet the stone piers, clear of all three outward-swinging pairs.
  for(const k of sides){
    let last=gap/2+.12
    const outer=6.55
    fixed(k*(last+outer-gap/2-.12)/2,0,outer-gap/2-.12-last,.45,6.55,stone)
    for(const side of sides)fixed(k*(outer+side*(gap/2+.06)),0,.12,.45,4.45,iron)
    piece(k*outer,0,gap,.05,2.85,4.45,'glass',true).noGrip=true
    piece(k*outer,0,gap+.24,.45,4.45,6.55,stone,true)
    last=outer+gap/2+.12
    for(let j=2;j<=6;j++){
      const x=j===6?37.55:6.42*j,w=2.56
      fixed(k*(last+x-w/2)/2,0,x-w/2-last,.45,6.55,stone)
      fixed(k*x,0,w,.07,4.45,'glass')
      piece(k*x,0,w,.45,4.45,6.55,stone,true)
      piece(k*x,-.08,w,.09,0,.38,ivory)
      for(const v of [-1,-.5,0,.5,1])piece(k*x+v*1.23,-.075,.048,.08,.38,4.41,ivory)
      for(const h of [1.58,2.88,4.36])piece(k*x,-.133,w,.036,h,h+.05,ivory)
      last=x+w/2
    }
    fixed(k*(last+width)/2,0,width-last,.45,6.55,stone)
    fixed(k*9.4,(seam+.115)/2,.19,seam-.335,H,ivory)
    fixed(k*(gap/2+.06),0,.12,.45,4.45,iron)
    // Paired lateral openings align with the long pool aisles.
    const lo=sideZ-1.4,hi=sideZ+1.4
    fixed(k*half,(lo+.225)/2,.2,lo-.225,6.55,ivory)
    fixed(k*half,(hi+depth+seam)/2,.2,depth+seam-hi,6.55,ivory)
    piece(k*half,sideZ,.2,2.8,3.4,6.55,stone,true).noGrip=true
    fixed(k*39.01,(end+.225)/2,.18,end-.225,H,ivory)
    fixed(k*(39.1+half)/2,end-.1,39.1-half,.2,H,stone)
    piece(k*(39.1+half)/2,(end+.225)/2,39.1-half-.2,end-.225,H,H+.15,ivory,true)
    for(const z of [3,8,13,18])lights.push([k*34.6,H-.05,z])
  }
  piece(0,0,gap,.05,2.85,4.45,'glass',true).noGrip=true
  piece(0,0,gap+.24,.45,4.45,6.55,stone,true)
  piece(0,-.29,2*width,.13,5.82,6.02,ivory)
  piece(0,-.315,2*width,.18,6.37,6.54,stone)
  piece(0,(seam+.115)/2,18.99,seam-.335,H,H+.15,ivory,true)
  // Pendant fixtures over the water axes.
  for(const k of sides){
    const z=seam+7
    piece(k*16,z,.038,.038,6.22,11.85,iron)
    piece(k*16,z,.49,.49,6.13,6.22,iron)
    lights.push([k*16,6.0925,z])
  }
  let left=-half
  for(const x of bays){
    const stop=x-1.36
    fixed((left+stop)/2,seam,stop-left,.22,6.55,ivory)
    piece(x,seam,2.72,.22,3.4,6.55,stone,true)
    for(const k of sides)piece(x+k*1.41,seam+.135,.09,.05,0,3.4,iron)
    left=x+1.36
  }
  fixed((left+half)/2,seam,half-left,.22,6.55,ivory)
  fixed(0,end,half*2,.22,6.55,stone)
  piece(0,end,half*2,.2,6.55,8.05,stone,true)
  fixed(3.65,5.54,2.67,.84,1.01,'#876443',true)
  piece(3.65,5.54,2.77,.92,1.01,1.08,'#bba57c')
  for(const x of [-7,-3,0,3,7])for(const z of [1.9,5.1])lights.push([x,H-.06,z])
  const seats=[],plants=[],pools=[]
  function plant(x,z,tall){
    plants.push([x,z,tall])
  }
  for(const k of sides){
    // Freestanding botanical displays and timber seating leave a clear
    // cross aisle. The subject and arrangement are interpretive.
    seats.push([34.5*k,end-2])
    for(const z of [4,8.6]){
      fixed(k*34.5,z,4.6,1.38,.51,'#b1a189',true)
      for(let n=-2;n<=2;n++)plant(34.5*k+n*.84,z,n===0)
    }
    const x=k*15.6,z=poolZ-k*.34
    pools.push([x,z])
    obstacles.push([x,0,z,14,.43,1.84])
    furnishings.push([x,z,14,1.84])
    piece(x,z,14,1.84,0,.43,null,true).noGrip=true
    piece(x,z,14,1.84,0,.34,'#456978')
    for(const v of sides){
      piece(x,z+v*.86,14,.16,.34,.43,stone)
      piece(x+v*6.92,z,.16,1.56,.34,.43,stone)
      for(let i=-3;i<=3;i++){
        const u=x+i*1.94,b=z+v*1.58
        fixed(u,b,.84,.84,.68,null,true)
        plant(u,b,Math.abs(i)===3)
      }
    }
    for(let i=0;i<5;i++){
      const u=x-5.44+i*2.72
      for(let j=0;j<5;j++)piece(u-1.08+j*.54,z,.53,1.52,.34,.348,j%2?'#2c728f':'#4699a4')
    }
    for(const v of sides){
      const a=k*17.8,b=v<0?seam+1.31:end-1.31
      fixed(a,b,19,2.02,.51,'#b1a189',true)
      for(let n=-6;n<=6;n++)plant(a+n*1.42,b,n%3===0)
    }
    for(const u of [11.5,20.2])seats.push([u*k,end-2.88])
  }
  for(const [x,z] of seats){
    fixed(x,z,2.78,.58,.52,null,true)
    for(let j=0;j<5;j++)piece(x,z-.23+j*.115,2.78,.103,.445,.52,'#ac6d37')
    for(const k of sides)piece(x+k*1.15,z,.135,.56,0,.445,'#81542f')
  }
  let base,ground,origin,last=0
  // Same hinge, centre and two edges for rendering, physics and M.
  // Opening sides from the 2025 visitor drawing; timing is illustrative.
  const leaves=[],route=obstacles.slice()
  function pair(x,z,width,yaw,swing){
    for(const k of sides){
      const w=width/2,leaf={k,w,d:.082,x,z,a:yaw,cx:x,cz:z,yaw,swing,t:0}
      route.push(leaf.row=[x,0,z,w,2.84,.082])
      positionDoor(leaf);leaves.push(leaf)
    }
  }
  function positionDoor(l){
    const a=l.a=l.yaw+l.swing*l.k*l.t*Math.PI/2
    const C=Math.cos(a),S=Math.sin(a),m=l.k*l.w
    l.x=l.cx+m*(Math.cos(l.yaw)-C*.5)
    l.z=l.cz-m*(Math.sin(l.yaw)-S*.5)
    if(l.mesh){l.mesh.position.set(l.x,0,l.z);l.mesh.rotation.y=a}
    if(l.hit){
      const [u,v]=world(l.x,l.z)
      Object.assign(l.hit,{x:origin.x+u,z:origin.z+v,c:C,s:S})
    }
    // Plan obstacles use axis-aligned envelopes even during the swing.
    l.row[0]=l.x;l.row[2]=l.z
    l.row[3]=Math.abs(C)*l.w+Math.abs(S)*l.d
    l.row[5]=Math.abs(S)*l.w+Math.abs(C)*l.d
  }
  for(const x of bays){
    pair(x,track,gap,0,-1)
    pair(x,seam,2.72,0,x?1:-1)
  }
  for(const k of sides)pair(k*half,sideZ,2.8,Math.PI/2,k)
  function reviewObstacles(){update();return route}
  function nearLeaf(l,x,z){
    const u=x-l.cx,v=z-l.cz,c=Math.cos(l.yaw),s=Math.sin(l.yaw)
    return Math.abs(c*u-s*v)<l.w+.85&&Math.abs(s*u+c*v)<3.25
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p||!leaves[0].hit)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    for(const l of leaves){
      const target=nearLeaf(l,x,z)&&Math.abs(p.y-origin.y-base)<2.8?1:0
      if(target===l.t)continue
      l.t+=Math.sign(target-l.t)*Math.min(Math.abs(target-l.t),dt*(target?3.5:1.9))
      positionDoor(l)
    }
  }
  const contains=(p,x,z)=>{
    const u=x-p.x,v=z-p.z,C=Math.cos(p.a),S=Math.sin(p.a)
    return Math.abs(C*u-S*v)<=p.w/2+1e-9&&Math.abs(S*u+C*v)<p.d/2
  }
  const lower=blocks.filter(p=>p.lo<1.9)
  // One sampled plaza grid, with both the walk and the paving using the
  // same triangle diagonal. Feather back into the district at the edges.
  const grid=new Map()

  function level(x,z){
    const key=x+100*z
    if(!grid.has(key)){
      const g=ground(...world(x,z))
      const f=Math.max(0,Math.min(1,(4+z)/2))
      grid.set(key,g+.082+(base-g-.082)*f)
    }
    return grid.get(key)
  }
  function grade(x,z){
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    return u+v<=1?level(i,j)*(1-u-v)+level(i+1,j)*u+level(i,j+1)*v:
      level(i+1,j+1)*(u+v-1)+level(i,j+1)*(1-u)+level(i+1,j)*(1-v)
  }

  return {id,door,plans,entryId:id+'-main',approach:3,pitch:-.1,edgeHall:true,
    components:[{id:'entry',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,lightSource:true,glass:false,light:{position,kind:'lamp',floorId:'G',
        groupId:id,control:'always',color:'#ffedcd'}}))],
    streetEdges:new Set([face,joint,...returns]),wall(){},roof(){return false},
    splitContact:n=>n===face||n===joint||returns.has(n),tickEntry:update,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>48||z< -16||z>26)return false
      update()
      if(lower.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      return !inFloor(x,z)&&!plaza(x,z)&&closed(px,pz)
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(!inFloor(x,z)&&!plaza(x,z))return
      update()
      return inFloor(x,z)?base:grade(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      if(feet<-.45||feet>=(z<seam?H:6.55)||!inFloor(x,z)||bays.some(u=>Math.abs(x-u)<=gap/2)&&z<=track)return
      return {building:id,name,id:'G',room:Math.abs(x)>=half?rooms[x<0?2:3].name:z<seam?lobby:court,x,z,plans,planAngle:0,
        obstacles:route,reviewObstacles,outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid}){
      ground=sample;origin=offset;grid.clear()
      base=Math.max(b.base,sample(dx,dz))+.085
      for(const r of rooms)for(let x=r.x;x<=r.x+r.w;x+=2)for(let v=r.z;v<=r.z+r.d;v+=2)
        base=Math.max(base,sample(...world(x,v))+.06)
      for(let x=-8;x<=8;x++)for(let v=-3;v<=0;v++)base=Math.max(base,sample(...world(x,v))+.11)
      for(const e of entries){
        const previous=b.doors.find(d=>d.id===e.id)
        if(previous)previous.y=base
        else b.doors.push({...e,y:base})
      }
      if(!store){origin=null;return}
      for(const p of blocks){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw+p.a,
          offset.y+base+p.lo,offset.y+base+p.hi,'wall',p.noGrip?{noGrip:true}:null))
      }

      for(const r of rooms){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,0,offset.y+base-.17,offset.y+base,'roof'))
      }
      // Thin overhead bands, never a filled box through the room.
      for(let j=0;j<20;j++){
        const p=arc(j),q=arc(j+1),[x,z]=world(0,(p[0]+q[0])/2)
        store.add(solid(x+offset.x,z+offset.z,half,(q[0]-p[0])/2,0,
          offset.y+base+Math.min(p[1],q[1])-.07,offset.y+base+Math.max(p[1],q[1])+.07,'roof'))
      }
      // Both end panes close the vault above the gallery piers.
      for(const k of sides)for(let j=0;j<20;j++){
        const [a,h]=arc(j),[b,t]=arc(j+1)
        const [x,z]=world(k*half,(a+b)/2)
        store.add(solid(x+offset.x,z+offset.z,.038,(b-a)/2,0,
          offset.y+base+6.55,offset.y+base+Math.max(h,t),'smooth',{noGrip:true}))
      }
      // Rebind to the current leaf pose even when the animation is idle.
      const p=G.player?.pos
      for(const l of leaves){
        if(p&&Math.abs(p.y-offset.y-base)<2.8&&nearLeaf(l,...local(p.x-offset.x,p.z-offset.z)))l.t=1
        l.hit=null;positionDoor(l)
        const [x,z]=world(l.x,l.z)
        l.hit=store.add(solid(offset.x+x,offset.z+z,l.w/2,l.d/2,l.a,
          offset.y+base,offset.y+base+2.84,'smooth',{noGrip:true,sweepRadius:3}))
      }
    },
    drawElevation(b,{i,box,tri,parent,T}){
      if(i!==face)return i===joint||returns.has(i)
      const y=base??b.base+.085
      for(const p of pieces){
        const [a,v]=world(p.x,p.z)
        box(a,y+(p.lo+p.hi)/2,v,p.w,p.hi-p.lo,p.d,yaw+p.a,p.color)
      }

      for(const r of rooms){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        box(x,y-.085,z,r.w,.17,r.d,0,'#d1c8b7')
      }
      const point=(x,z,h)=>{const [a,v]=world(x,z);return [a,h,v]}
      if(ground)for(let x=-8;x<8;x++)for(let z=-4;z<0;z++){
        if(!plaza(x+.5,z+.5))continue
        const p=(u,v)=>point(u,v,level(u,v))
        const color=(x+z)%3?pale:'#c4bdaf'
        tri(p(x,z),p(x,z+1),p(x+1,z),color)
        tri(p(x+1,z),p(x,z+1),p(x+1,z+1),color)
      }
      const root=new T.Group(),[ax,az]=world(0,0)
      root.position.set(ax,y,az);parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:seam/2,w:18.8,t:seam,bottom:-.17,top:H+.15},
        ...sides.map(k=>({x:k*(half+39.1)/2,z:end/2,w:39.1-half,t:end,bottom:-.17,top:H})),
        ...[0,6,14].map((j,i)=>{
          const [a,h]=arc(j),[b,v]=arc([6,14,20][i])
          return {x:0,z:(a+b)/2,w:2*half,t:b-a,bottom:-.17,top:Math.min(h,v)}
        })])
      const release=ground&&bindVisitSlab(ground,parent,[ax,az,1,0],[[-9.4,9.4,-seam,0],[-half,half,-end,-seam]])
      const releaseWings=ground&&bindVisitSlab(ground,parent,[ax,az,1,0],
        [[-39.1,-half,-end,0],[half,39.1,-end,0]])
      const resources=new Set()
      const own=o=>{resources.add(o);return o}
      const geo=new T.BoxGeometry()
      root.addEventListener('removed',()=>geo.dispose())
      const clear=new T.MeshStandardMaterial({color:0xadc6ce,transparent:true,opacity:.2,depthWrite:false,roughness:.14})
      const frame=new T.MeshStandardMaterial({color:0x697172,metalness:.45,roughness:.31})
      const glow=new T.MeshStandardMaterial({color:0xfff3db,emissive:0xffedcd,emissiveIntensity:.85})
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        rain.delete(root);release?.();releaseWings?.()
        for(const o of resources)o.dispose()
        clear.dispose();frame.dispose();glow.dispose()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
      })
      function mesh(owner,x,h,z,w,t,d,mat,key,a=0){
        const item=new T.Mesh(geo,mat)
        item.position.set(x,h,z);item.rotation.y=a;item.scale.set(w,t,d)
        item.userData={componentId:id+'-'+key,glass:mat===clear,lightSource:mat===glow}
        owner.add(item)
        return item
      }

      for(const [n,p] of glass.entries()){
        const pane=mesh(root,p.x,(p.lo+p.hi)/2,p.z,p.w,p.hi-p.lo,p.d,clear,'pane-'+n,p.a)
        pane.userData.glazing={kind:'clear',collision:'fixed',transmission:.8}
        if(!n)pane.onBeforeRender=update
      }
      for(const [index,leaf] of leaves.entries()){
        const group=leaf.mesh=new T.Group()
        root.add(group);positionDoor(leaf)
        mesh(group,0,1.42,0,leaf.w-.088,2.64,.036,clear,'door-'+index).userData.glazing=
          {kind:'clear',collision:'moving',transmission:.8}
        for(const k of sides){
          mesh(group,k*(leaf.w/2-.022),1.42,0,.044,2.84,.082,frame,'stile-'+index+'-'+k)
          mesh(group,0,1.42+k*1.37,0,leaf.w-.088,.1,.082,frame,'rail-'+index+'-'+k)
        }
      }
      for(const [n,[x,h,z]] of lights.entries()){
        mesh(root,x,h,z,.17,.075,.17,glow,'downlight-'+n)
      }

      const finish=color=>own(new T.MeshStandardMaterial({color,roughness:.66}))
      const paint=finish(0xe4e9df),sage=finish(0x476459)
      const roofGlass=own(new T.MeshStandardMaterial({color:0xc4e4eb,roughness:.22,
        transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide}))
      const sheet=own(new T.PlaneGeometry(1,1))
      const put=(g,m,x,h,z,w,t,d)=>{
        const p=new T.Mesh(g,m)
        p.position.set(x,h,z);p.scale.set(w,t,d);root.add(p);return p
      }
      const ribs=own(new T.InstancedMesh(geo,paint,420))
      const ribPose=new T.Object3D()
      let rib=0
      // Vault sheets share their endpoints and a common axis with the ribs.
      for(let j=0;j<20;j++){
        const [a,h]=arc(j),[b,v]=arc(j+1),z=(a+b)/2,Y=(h+v)/2
        const run=Math.hypot(b-a,v-h),pitch=Math.atan2(b-a,v-h)
        const panel=put(sheet,roofGlass,0,Y,z,2*half,run,1)
        panel.rotation.x=pitch
        panel.userData={glass:true,lightSource:false,glazing:{kind:'clear',collision:'fixed'}}
        if(j%2===0)mesh(root,0,h,a,2*half,.082,.082,paint,'purlin')
        for(let k=-10;k<=10;k++){
          const t=k%2?.051:.105
          ribPose.position.set(k*half/10,Y,z);ribPose.scale.set(t,run,t)
          ribPose.rotation.x=pitch;ribPose.updateMatrix()
          ribs.setMatrixAt(rib++,ribPose.matrix)
        }
      }
      root.add(ribs)
      const endShape=new T.Shape()
      endShape.moveTo(-7,0)
      for(let j=1;j<=20;j++){const [z,h]=arc(j);endShape.lineTo(z-seam-7,h-6.55)}
      endShape.closePath()
      const endPane=own(new T.ShapeGeometry(endShape))
      for(const k of sides)put(endPane,roofGlass,k*half,6.55,seam+7,1,1,1).rotation.y=-Math.PI/2
      // Fanlight muntins on the public north elevation.
      for(let n=-6;n<=6;n++){
        const x=Math.abs(n)===6?Math.sign(n)*37.55:Math.abs(n)===1?n*6.55:n*6.42,r=Math.abs(n)>1?1.23:gap/2
        const arch=own(new T.TorusGeometry(r,.054,6,32,Math.PI))
        put(arch,n?paint:sage,x,2.9,-.151,1,1,1)
        for(let j=1;j<10;j++){
          const a=Math.PI*j/10
          mesh(root,x+r*.5*Math.cos(a),2.9+r*.5*Math.sin(a),-.151,.032,r,.046,n?paint:sage,'fan').rotation.z=a-Math.PI/2
        }
      }
      // Batch repeated planting and the low jets to avoid per-leaf draw calls.
      const leavesGeo=own(new T.SphereGeometry(1,9,6)),potGeo=own(new T.CylinderGeometry(1,.7,1,14))
      const foliage=finish(0xffffff),pose=new T.Object3D(),instances=[]
      function leaf(x,h,z,w,t,d,angle,tilt,color){
        pose.position.set(x,h,z);pose.rotation.set(0,angle,tilt,'YXZ')
        pose.scale.set(w,t,d);pose.updateMatrix()
        instances.push([pose.matrix.clone(),color])
      }
      const blue=finish(0x213d80),wood=finish(0x745337)
      for(const [n,[x,z,tall]] of plants.entries()){
        const inPot=Math.abs(x)<half&&Math.abs(z-poolZ)<2.4,h=inPot?.68:.51
        if(inPot)put(potGeo,blue,x,.34,z,.42,.68,.42)
        for(let j=0;j<10;j++){
          const a=n+j*2.4
          leaf(x+.21*Math.cos(a),h+.18,z-.21*Math.sin(a),.13,.39,.067,a,-1.07,
            [0x296540,0x679638,0x357951][j%3])
        }
        if(tall){
          const rise=inPot?2.45:3.8
          put(potGeo,wood,x,h+rise/2,z,.084,rise,.084)
          for(let j=0;j<13;j++){
            const a=n+j*2.4
            leaf(x+.56*Math.cos(a),h+rise+.12*(j%4),z-.56*Math.sin(a),.24,.99,.089,a,-1.16-j%4*.19,j%2?0x457532:0x356940)
          }
        }else for(let j=0;j<8;j++){
          const a=n+j*2.4
          leaf(x+.22*Math.cos(a),h+.41+.06*(j%3),z-.22*Math.sin(a),.073,.09,.073,a,.34,n%2?0xd85a87:0xffdaad)
        }
      }
      for(const [x,z] of pools)for(let n=-2;n<=2;n++){
        const u=x+n*2.7
        put(potGeo,sage,u,.39,z,.038,.09,.038)
        leaf(u,.535,z,.018,.112,.018,0,0,0xd5f5ff)
        for(let j=0;j<6;j++)leaf(u+.032*Math.cos(j),.62+.026*(j%3),z+.032*Math.sin(j),.016,.034,.016,j,.4,0xd5f5ff)
      }
      const batch=new T.InstancedMesh(leavesGeo,foliage,instances.length)
      instances.forEach(([m,color],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,new T.Color(color))})
      root.add(own(batch))
      for(const [x,z,h] of [[0,5.1,H-.17],[-34.6,13,H-.16],[34.6,13,H-.16],[-16,seam+7,6.03],[16,seam+7,6.03]]){
        const lamp=new T.PointLight(0xfff3d4,18,11,2)
        lamp.position.set(x,h,z);root.add(lamp)
      }
      if(origin)for(const [u,v] of seats){
        const [x,z]=world(u,v)
        // The only usable side faces north, into the open aisle.
        // No selection across the pool, raised planter or gallery wall.
        const room={get inside(){
          const p=G.player?.pos
          if(!p||!origin||Math.abs(p.y-y-origin.y)>.65)return false
          const [a,b]=local(p.x-origin.x,p.z-origin.z)
          return Math.abs(a-u)<1.48&&b<=v&&b>=v-1.55&&inFloor(a,b)
        }}
        addBench(parent,new T.Matrix4().makeRotationY(Math.PI).setPosition(x,y,z),origin,room)
      }
      return true
    }}
}

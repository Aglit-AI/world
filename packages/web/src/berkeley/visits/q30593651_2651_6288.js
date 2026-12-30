// map-ref: q30593651-mondavi-lobby
// Jan Shrem and Maria Manetti Shrem Museum of Art, 254 Old Davis Road.
// Checked 2026-12-28. Official 2024 access map, main plaza approach:
// https://manettishremmuseum.ucdavis.edu/sites/g/files/dgvnsk10466/files/styles/sf_large_width/public/media/images/map-msm-parking-2024.jpg?itok=JfdPdldN
// SO–IL / BCJ ground and roof drawings, 2016 project. Fit is estimated.
// https://images.ctfassets.net/6v3ra0uy9tu9/58tNN7INsLHb3HoKXyakPH/e44b771ca3241e46715839c3d3ae41db/11_Shrem_UCD_GF-Plan_bw_SV1.png?fm=png&h=1068&q=100&w=1600
// https://images.ctfassets.net/6v3ra0uy9tu9/3GjHMffzXOYcWjORNg0Oa5/c8e7443af70c104f7d48b3bc8ab62d0d/10_Roof-Plan_SO-IL_Traverse-01-01.png?fm=png&h=1035&q=80&w=1600
// Architectural Record Dec 2016 ground floor, areas 1 and 2:
// https://www.architecturalrecord.com/ext/resources/Issues/2016/Dec/1612-Arts-Centers-SO-IL-Bohlin-Cywinski-Jackson-Davis-California-Jan-Shrem-Maria-Manett-Shrem-Museum-of-Art-12.jpg
// Views looking out and in, publication/capture year unresolved:
// https://oss.gooood.cn/uploads/2016/08/01-photos-05-Lobby-viewing-into-the-Events-Plaza.jpg
// https://www.baunetzwissen.de/imgs/2/1/5/5/7/1/6/Shrem_16-11_SO-IL_BCJ_44993-a73e4378a7a7b4ac.jpg
// https://images.ctfassets.net/6v3ra0uy9tu9/D2A6j5LYddo858NA5LDsq/8afbe1b343f8403ba097744b6e53433b/Shrem_16-11_SO-IL_BCJ_4537.jpg?fl=progressive&fm=jpg&h=1280&q=80&w=1920
// https://manettishremmuseum.ucdavis.edu/accessibility
// The adjacent gallery, education, offices and courtyard stay closed.
// Power assist is documented. Motion timing, furniture and heights are studies.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'

const id='Q30593651',name='Manetti Shrem Museum of Art',lobby='Robert and Margrit Mondavi Lobby'
const yaw=.222,c=Math.cos(yaw),s=Math.sin(yaw)
const white='#eeefe9',smoke='#54585b',zinc='#999fa0',pale='#d7d8d1'
const sides=[-1,1],gap=2.24,H=5.8
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==2651||j!==6288)return
  const [cx,cz]=frame.position(38.5335,-121.7478)
  const ox=cx-5.3,oz=cz-.5
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  // OpenFreeMap 20261220 groups the shade structure and roof openings
  // as one building. Match all five corners, never a nearby address.
  const nearby=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.[0]||Math.hypot(b.x-cx,b.z-cz)>105)continue
    nearby.push(b)
  }
  const host=nearby.find(b=>[[-42.1,-37],[10.7,-41.2],[35.4,-.1],[-21.6,56],[-34.2,.4]]
    .every(([u,v])=>b.rim[0].some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.6)))
  if(!host||host.protected||host.authored||host.model||host.part||host.lift||host.profile||host.residence||host.tiered||host.campusArt)return
  const rings=host.rim.map(r=>r.map(p=>local(...p)))
  const court=rings.slice(1).find(r=>inside(r,9,18))
  const lawn=rings.slice(1).find(r=>inside(r,-12,-29))
  if(!court||!lawn)return
  // Separate the outdoor canopy outline from the enclosed roof. The
  // mapped court stays a roof hole. The plaza lawn has no building walls.
  const curve=[[2.6,-.11],[4,-.42],[5.4,-1.02],[6.6,-1.94],[7.7,-3.25],[8.55,-4.85],[9,-6.55]]
  const shell=[[-2.8,0],[gap/2,0],...curve,[13,-21],[27,-17],[23,-2],
    [37,9],[15,32],[-4,32],[-4,51],[-28,51],[-28,3.2],[-17,3.2],[-17,0]]
  if(nearby.some(b=>b!==host&&b.rim[0].some(p=>{
    const [x,z]=local(...p)
    return inside(shell,x,z)||Math.abs(x)<8&&z>=-23&&z<0
  })))return
  const art=visit(world,local,rings,shell,curve,court,lawn)
  // Only remove automatic trees from the interior and plaza paving.
  for(const cell of data.cells.values())if(cell.trees?.length){
    cell.trees=cell.trees.filter(([a,b,kind])=>{
      if(kind==='mapped')return true
      const [x,z]=local(a,b)
      if(Math.abs(x)>50||Math.abs(z)>60)return true
      if(inside(lawn,x,z)||inside(court,x,z))return true
      return !inside(shell,x,z)&&!(Math.abs(x)<8&&z>=-26&&z<0)
    })
  }
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,levels:1,height:H,
    rim:[shell.map(p=>world(...p)),court.map(p=>world(...p))],
    pitched:false,unknown:false,shape:'flat',tile:'#d4d4ce',colour:smoke})
}

function visit(world,local,rings,shell,curve,court,lawn){
  const track=.13,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,normal:yaw+Math.PI,length:gap,primary:true,id:id+'-main'}
  const pieces=[],glass=[],blocks=[],lights=[],footprints=[],rooms=[],obstacles=[]
  const furnishings=[]
  const plan={building:id,id:'G',floorLabel:'G',y:0,revision:2,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms,footprints,doors:[[0,track,gap,0]],
    features:[{id:id+'-main',kind:'exit',name:'Event Plaza',outdoors:true,publicEntry:true,x:0,z:track,to:[]},
      {id:id+'-services',kind:'service',name:'Visitor Services',x:-.75,z:8.92,to:[]}],
    furniture:furnishings,windows:[],links:[],source:'https://images.ctfassets.net/6v3ra0uy9tu9/58tNN7INsLHb3HoKXyakPH/e44b771ca3241e46715839c3d3ae41db/11_Shrem_UCD_GF-Plan_bw_SV1.png?fm=png&h=1068&q=100&w=1600'}
  const plans=[plan]
  function piece(x,z,w,d,lo,hi,color,hit=false,a=0){
    const row={x,z,w,d,lo,hi,color,a}
    const batch=(color==='glass'?glass:pieces)
    batch.push(row)
    if(hit)blocks.push(row)
    return row
  }
  const line=(p,q,t,lo,hi,color,hit=false)=>{
    const [x,z]=p,[u,v]=q
    return piece((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),t,lo,hi,color,hit,-Math.atan2(v-z,u-x))
  }
  const boundaries=[]
  function edge(p,q,thickness){
    boundaries.push({p,q,thickness})
    const [x,z]=p,[u,v]=q,a=Math.atan2(v-z,u-x)
    const X=thickness/2*Math.sin(a),Z=-thickness/2*Math.cos(a)
    footprints.push({kind:'partition',points:[[x-X,z-Z],[u-X,v-Z],[u+X,v+Z],[x+X,z+Z]]})
  }
  const outline=[[-2.8,0],[gap/2,0],...curve,[9,1],[6.5,3.5],[3.6,6.4],[3.6,11.6],[-2.8,11.6]]
  // One public room. Its named rectangle runs from the west wall to the
  // right jamb, spanning the entry and the approach to Visitor Services.
  // Extend the fill east in depthwise bands. Each crosses open floor, even
  // at the window bay where horizontal slices ended in the glass reveal.
  // The outline still owns the exact perimeter, contacts and indoor test.
  const west=outline[0][0],rear=outline.at(-1)[1],corner=outline.at(-2)[0]
  rooms.push({id:'mondavi-lobby',x:west,z:0,w:gap/2-west,d:rear,kind:'hall',name:lobby})
  function bay(left,right,count){
    const w=(right-left)/count
    for(let i=0;i<count;i++){
      const x=left+(i+.5)*w,zs=[]
      for(let j=0;j<outline.length;j++){
        const [a,z]=outline[j],[b,v]=outline[(j+1)%outline.length]
        if((a>x)!==(b>x))zs.push(z+(v-z)*(x-a)/(b-a))
      }
      zs.sort((a,b)=>a-b)
      for(let j=1;j<zs.length;j+=2)
        rooms.push({x:left+i*w,z:zs[j-1],w,d:zs[j]-zs[j-1],kind:'hall',name:''})
    }
  }
  bay(gap/2,corner,6)
  const east=curve.at(-1)[0]
  bay(corner,east-.8,11)
  bay(east-.8,east,1)

  // Preserve the finer structural sampling for the ceiling and floor
  // datum. These pieces are not separate places a visitor can select.
  const spans=[]
  for(let k=-26;k<47;k++){
    const z=k*.25+.125,xs=[]
    for(let i=0;i<outline.length;i++){
      const [x,a]=outline[i],[u,b]=outline[(i+1)%outline.length]
      if((a>z)!==(b>z))xs.push(x+(u-x)*(z-a)/(b-a))
    }
    xs.sort((a,b)=>a-b)
    for(let j=1;j<xs.length;j+=2)
      spans.push({x:xs[j-1],z:k*.25,w:xs[j]-xs[j-1],d:Math.min(.25,rear-k*.25)})
  }
  function glazing(p,q){
    line(p,q,.052,0,4.12,'glass',true)
    line(p,q,.18,4.12,H,white,true)
    for(const y of [0,4.04])line(p,q,.09,y,y+.08,smoke)
    piece(p[0],p[1],.047,.047,.05,4.1,zinc)
    edge(p,q,.052)
  }
  glazing([-2.8,0],[-gap/2,0])
  for(let i=1;i<=curve.length;i++)glazing(shell[i],shell[i+1])
  piece(0,0,gap,.15,2.85,H,white,true)
  for(const k of sides)piece(k*(gap/2+.041),0,.082,.18,0,2.86,zinc,true)
  // Actual gallery and education limits. The fixed garage door remains
  // closed. The exterior runs end where the lobby touches them.
  for(let i=curve.length+1;i<shell.length;i++){
    const p=shell[i],q=shell[(i+1)%shell.length]
    const garage=i===shell.length-1
    if(garage){
      line(p,q,.088,0,4.1,'glass',true)
      for(let y=0;y<4.1;y+=.81)line(p,q,.13,y,y+.05,smoke)
      line(p,q,.22,4.1,H,white,true)
    }else{
      line(p,q,.28,-1,H,smoke,true)
      const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/.43)
      for(let j=0;j<n;j++)piece(p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n,.3,.3,-.4,H-.09,'#737679')
    }
  }
  for(let i=curve.length+1;i<outline.length;i++){
    const p=outline[i],q=outline[(i+1)%outline.length]
    // Smooth lobby finish. Stop walking at the wall without engaging climb.
    line(p,q,.18,0,4.3,white,true).noGrip=true
    line(p,q,.205,.025,.125,zinc)
    edge(p,q,.18)
  }
  for(let i=0;i<court.length;i++){
    const p=court[i],q=court[(i+1)%court.length]
    line(p,q,.19,-.8,H,p[0]<4&&q[0]<4?zinc:white,true)
  }
  // Visitor services, backless seating and floor vents along the glass.
  function furnishing(x,z,w,d,h,color){
    piece(x,z,w,d,0,h,color,true)
    furnishings.push([x,z,w,d])
    obstacles.push([x,0,z,w,h,d])
  }
  furnishing(-1.8,8.92,1.22,3.55,1.01,white)
  piece(-1.8,8.92,1.32,3.64,1.01,1.07,'#bbb7aa')
  piece(-1.82,9.34,.12,.53,1.07,1.46,smoke)
  piece(-1.9,8.4,.32,.44,1.07,1.13,'#677f93')
  const seat=[5.6,.86,2.78,.58]
  furnishing(...seat,.46,'#394f75')
  piece(seat[0],seat[1],2.8,.59,.46,.52,'#486699')
  for(const [x,z] of curve)for(let j=-2;j<=2;j++)
    piece(x-.43+j*.038,z+.41,.018,.145,.006,.012,zinc)
  for(const x of [-1.5,1.6,4.8,7])for(const z of [-2,1.6,4.4,7.6,10]){
    if(inside(outline,x,z))lights.push([x,4.06,z])
  }
  // Clip each louver to the outdoor roof polygon and its real voids.
  // Pair all crossings, including the two runs beside the oculus.
  const cover=(x,z)=>inside(rings[0],x,z)&&!inside(lawn,x,z)&&!inside(court,x,z)
  for(let j=-80;j<58;j++){
    const z=j*.55,xs=[]
    for(const r of [rings[0],lawn,court])for(let i=0;i<r.length;i++){
      const [x,a]=r[i],[u,b]=r[(i+1)%r.length]
      if((a>z)!==(b>z))xs.push(x+(u-x)*(z-a)/(b-a))
    }
    xs.sort((a,b)=>a-b)
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i],x=(a+b)/2
      if(b-a<.1||!cover(x,z))continue
      const h=7.68+.94*Math.sin(z*.123)
      piece(x,z,b-a,.34,h,h+.27,j%4?white:pale)
    }
  }
  for(const ring of [lawn,rings[0],court])for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.9)
    const at=k=>p.map((v,m)=>v+(q[m]-v)*k/n)
    for(let k=0;k<n;k++){
      const h=7.68+.94*Math.sin(at(k+.5)[1]*.123)
      line(at(k),at(k+1),.16,h-.21,h+.31,white)
    }
  }
  // The narrow white trusses run across the shade blades. Keep the
  // open lawn clear of both overhead bars and ground-level contacts.
  for(const x of [-20,-6,5,13]){
    for(let j=-43;j<29;j++){
      if(!cover(x,j+.5))continue
      const h=7.68+.94*Math.sin((j+.5)*.123)
      piece(x,j+.5,.19,1.02,h-.38,h+.01,white)
    }
  }
  const columns=[[-6,-5],[5,-9],[-6,-14],[9,-18],[1.9,-22],[11,-26],[-21,-20],[-20,-32],[-3,-36]]
  for(const [x,z] of columns)if(cover(x,z)){
    const h=7.68+.94*Math.sin(z*.123)
    piece(x,z,.32,.32,-1,h,white,true)
    piece(x,z,3.7,.34,h-.32,h,white)
  }
  for(const [x,z] of [[-4.8,-8],[6.2,-12],[-3.5,-18]]){
    piece(x,z,.12,.12,-.25,4.15,'#eab424',true)
    for(const k of sides){
      piece(x+k*.2,z,.4,.07,3.32+k*.35,3.39+k*.35,'#eab424')
      piece(x+k*.35,z,.17,.2,3.18+k*.35,3.36+k*.35,'#ffd647')
    }
  }

  let base,ground,origin,last=0,progress=0
  const leaves=sides.map(k=>({k,x:k*gap/4,z:track,w:gap/2,d:.086,a:0}))
  const openX=gap*3/4
  const openLeaves=leaves.map(({k,w,z})=>[k*openX,0,z,w,2.85,.086])
  const route=obstacles.slice()
  const fixed=route.length
  for(const l of leaves)route.push(l.row=[l.x,0,l.z,l.w,2.85,l.d])
  function reviewObstacles(){
    if(!leaves.every(l=>l.mesh&&l.hit))return route
    const snapshot=route.slice()
    snapshot.splice(fixed,leaves.length,...openLeaves)
    return snapshot
  }
  // Fixed returns around the threshold and the interior side of each
  // partition. Keep only the segment in the mapped room.
  for(const {p,q,thickness} of boundaries){
    const x=q[0]-p[0],z=q[1]-p[1],length=Math.hypot(x,z)
    // Axis-aligned review boxes follow the physical centreline. Split
    // only diagonal runs, retaining the thickness on their normal.
    const n=x&&z?Math.ceil(length/.16):1
    const w=Math.abs(x)/n+thickness*Math.abs(z)/length
    const d=Math.abs(z)/n+thickness*Math.abs(x)/length
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      route.push([p[0]+t*x,0,p[1]+t*z,w,4.1,d])
    }
  }
  for(const k of sides)route.push([k*(gap/2+.041),0,0,.082,2.86,.18])
  function update(){
    const p=G.player?.pos
    if(!origin||!p||!leaves[0].hit)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.25&&Math.abs(z-track)<3.8&&Math.abs(p.y-origin.y-base)<2.8?1:0
    if(target===progress)return
    progress+=Math.sign(target-progress)*Math.min(Math.abs(target-progress),dt*3.2)
    for(const leaf of leaves){
      leaf.row[0]=leaf.x=leaf.k*(gap/4+progress*(openX-gap/4))
      if(leaf.mesh)leaf.mesh.position.x=leaf.x
      const [a,b]=world(leaf.x,leaf.z)
      leaf.hit.x=origin.x+a
      leaf.hit.z=origin.z+b
    }
  }
  const contains=(p,x,z)=>{
    const u=x-p.x,v=z-p.z,C=Math.cos(p.a),S=Math.sin(p.a)
    return Math.abs(C*u-S*v)<p.w/2&&Math.abs(S*u+C*v)<p.d/2
  }
  const lower=blocks.filter(p=>p.lo<1.9)
  // One sampled plaza grid, with both the walk and the paving using the
  // same triangle diagonal. Feather back into the district at the edges.
  const grid=new Map()
  const plaza=(x,z)=>x>=-8&&x<=8&&z>=-26&&z<=0&&!inside(shell,x,z)&&!inside(lawn,x,z)
  function level(x,z){
    const key=x+100*z
    if(!grid.has(key)){
      const g=ground(...world(x,z))
      const f=Math.max(0,Math.min(1,(8-Math.abs(x))/2,(26+z)/4))
      grid.set(key,g+.015+(base-g-.015)*f)
    }
    return grid.get(key)
  }
  function grade(x,z){
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    return u+v<=1?level(i,j)*(1-u-v)+level(i+1,j)*u+level(i,j+1)*v:
      level(i+1,j+1)*(u+v-1)+level(i,j+1)*(1-u)+level(i+1,j)*(1-v)
  }
  return {id,door,plans,entryId:id+'-main',approach:16,pitch:-.12,edgeHall:true,
    components:[{id:'lobby-front',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,lightSource:true,glass:false,light:{position,kind:'lamp',floorId:'G',
        groupId:id,control:'always',color:'#ffedcd'}}))],
    wall(){},splitContact:()=>true,tickEntry:update,
    innerRingArt:{splitContact:()=>true,drawElevation:()=>true},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>55||Math.abs(z)>60)return false
      update()
      if(lower.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      return inside(shell,x,z)&&!inside(outline,x,z)&&!inside(court,x,z)
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>12||z>12||z< -26)return
      update()
      if(inside(outline,x,z))return base
      if(plaza(x,z))return grade(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      if(feet<-.45||feet>=4.1||!inside(outline,x,z)||Math.abs(x)<=gap/2&&z<=track)return
      return {building:id,name,id:'G',room:lobby,x,z,plans,planAngle:-yaw,
        obstacles:route,reviewObstacles,outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid}){
      ground=sample;origin=offset;grid.clear()
      base=Math.max(b.base,sample(dx,dz))+.085
      for(const r of spans)for(const x of [r.x,r.x+r.w])
        base=Math.max(base,sample(...world(x,r.z))+.05)
      b.doors.push({...door,y:base})
      if(!store){origin=null;return}
      for(const p of blocks){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw+p.a,
          offset.y+base+p.lo,offset.y+base+p.hi,'wall',p.noGrip?{noGrip:true}:null))
      }
      for(const r of spans){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,yaw,
          offset.y+base+4.1,offset.y+base+4.2,'roof'))
      }
      progress=0
      for(const leaf of leaves){
        leaf.row[0]=leaf.x=leaf.k*gap/4
        const [x,z]=world(leaf.x,leaf.z)
        leaf.hit=store.add(solid(offset.x+x,offset.z+z,leaf.w/2,.043,yaw,
          offset.y+base,offset.y+base+2.85,'smooth',{noGrip:true,sweepRadius:2.3}))
      }
    },
    drawElevation(b,{i,box,tri,parent,T}){
      if(i)return true
      const y=base??b.base+.085
      for(const p of pieces){
        const [a,v]=world(p.x,p.z)
        box(a,y+(p.lo+p.hi)/2,v,p.w,p.hi-p.lo,p.d,yaw+p.a,p.color)
      }
      const point=(x,z,h)=>{const [a,v]=world(x,z);return [a,h,v]}
      for(const face of T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(...p)),[])){
        const [a,v,d]=face.map(n=>outline[n])
        tri(point(...a,y),point(...d,y),point(...v,y),'#c3c4bf')
        tri(point(...a,y+4.1),point(...v,y+4.1),point(...d,y+4.1),white)
      }
      if(ground)for(let x=-8;x<8;x++)for(let z=-26;z<0;z++){
        if(!plaza(x+.5,z+.5))continue
        const p=(u,v)=>point(u,v,level(u,v))
        const color=(x+z)%3?pale:'#d2d2cc'
        tri(p(x,z),p(x,z+1),p(x+1,z),color)
        tri(p(x+1,z),p(x,z+1),p(x+1,z+1),color)
      }
      const root=new T.Group()
      const [ax,az]=world(0,0)
      root.position.set(ax,y,az);root.rotation.y=yaw
      parent.add(root)
      const geo=new T.BoxGeometry()
      const clear=new T.MeshStandardMaterial({color:0xadc6ce,transparent:true,opacity:.2,depthWrite:false,roughness:.14})
      const frame=new T.MeshStandardMaterial({color:0x697172,metalness:.45,roughness:.31})
      const glow=new T.MeshStandardMaterial({color:0xfff3db,emissive:0xffedcd,emissiveIntensity:.85})
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        clear.dispose();frame.dispose();glow.dispose()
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
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        group.position.set(leaf.x,0,leaf.z);root.add(group)
        mesh(group,0,1.42,0,leaf.w,2.84,.036,clear,'door-'+leaf.k).userData.glazing=
          {kind:'clear',collision:'moving',transmission:.8}
        for(const k of sides){
          mesh(group,k*(leaf.w/2-.022),1.42,0,.044,2.84,.082,frame,'stile-'+leaf.k+'-'+k)
          mesh(group,0,1.42+k*1.37,0,leaf.w,.1,.082,frame,'rail-'+leaf.k+'-'+k)
        }
      }
      for(const [n,[x,h,z]] of lights.entries()){
        mesh(root,x,h,z,.17,.075,.17,glow,'downlight-'+n)
      }
      for(const [x,z] of [[1,2],[.2,8]]){
        const lamp=new T.PointLight(0xffecd3,11,7,2)
        lamp.position.set(x,3.94,z);root.add(lamp)
      }
      if(origin){
        const [x,z]=world(seat[0],seat[1])
        const matrix=new T.Matrix4().makeRotationY(yaw)
        matrix.setPosition(x,y,z)
        addBench(parent,matrix,origin)
      }
      return true
    }}
}

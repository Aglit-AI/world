// Rinconada Library, 1213 Newell Road. Evidence checked 2026-12-28.
// https://mapcarta.com/W231246596 https://www.openstreetmap.org/way/231246596
// OpenFreeMap 20261220 tile 2633/6351, two recessed edges and path ends.
// https://paloaltolibrarycampaign.hberg.com/images/libraries/main_schematic.jpg
// 2008 proposal only. The City ADA inventory (2021 p42) confirms children's
// books, play and computers here, distinct from the Harriet St library.
// https://www.cityofpaloalto.org/files/assets/public/v/2/agendas-minutes-reports/reports/city-manager-reports-cmrs/year-archive/2021/id-12292.pdf#page=42
// https://www.paloaltoonline.com/news/2015/02/13/a-library-for-everyone-palo-alto-branch-reopens-with-new-name-new-features/
// Weber 2015 40771 looks from children's area into atrium, 40774 lobby,
// 40789 reading. No documented barrier between the two collections.
// https://g4arch.net/portfolio/rinconada-library/ Rubio, 2015 renovation:
// grove, glazing, redwood soffit, bench planters, grid and luminous discs.
// https://paloalto.bibliocommons.com/locations/uploads/images/full/467cd743c8ce02b7d956637d54556185/20170630_rinconada_front_sm.jpg
// Partial interpretation. Interior extents, heights, shelving, motion and
// glass divisions estimated. No claim of an as-built survey or staff access.
import {pave} from '../pavement.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const survey=[[-7.19,-80.96],[-37.06,-80.96],[-37.06,-135.96],[-6.72,-135.96],[-6.72,-118.89],[-.08,-118.89],[-.08,-121.73],[7.03,-121.73],[7.03,-118.89],[10.83,-118.89],[10.83,-123.16],[19.36,-123.16],[19.36,-118.89],[21.26,-118.89],[21.26,-116.99],[24.1,-116.99],[24.1,-100.4],[21.26,-100.4],[21.26,-98.5],[19.36,-98.5],[19.83,-89.97],[18.41,-89.97],[18.41,-79.06],[-2.45,-79.06],[-2.45,-83.81],[-7.19,-83.81]]
const id='Q66375424',name='Rinconada Library',H=4.55,half=.89
const wood='#985434',cream='#efe6ce',iron='#384547',terra='#ba6246'
export function apply(data,frame,key,i,j){
  if(i!==2633||j!==6351)return
  const [ox,oz]=frame.position(37.444,-122.139),matches=[]
  for(const part of data.cells.values())for(const h of part.houses){
    const ring=h.rim?.[0]
    if(!ring||ring.length!==survey.length)continue
    const pins=survey.map(([a,b])=>ring.find(([x,z])=>Math.hypot(x-ox-a,z-oz-b)<.65))
    if(new Set(pins).size===26&&!pins.includes(undefined))matches.push({h,pins})
  }
  if(matches.length!==1)return
  const [{h,pins}]=matches
  if(h.protected||h.campusArt||h.part||h.authored||h.lift||h.tiered||h.model||h.profile||h.residence)return
  const art=library(ox,oz,pins,h.rim)
  if(!art)return
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,levels:1,height:5.6,
    pitched:false,shape:'flat',colour:cream,tile:'#cec1a9',unknown:false})
  // Defer the whole side bay to surveyed planting if it ever overlaps.
  for(const part of data.cells.values())for(const [x,z,kind] of part.trees||[])
    if(kind==='mapped'&&art.atGarden(x,z))art.reserveGarden()
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>art.hard(x,z)||previous?.(x,z)
  for(const part of data.cells.values())if(part.trees?.length)
    part.trees=part.trees.filter(([x,z])=>!art.hard(x,z))
}

function library(ox,oz,pins,rings){
  const [outer,...holes]=rings.map(poly=>poly.map(([x,z])=>[x-ox,z-oz]))
  function inside(poly,x,z){
    let hit=false
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[c,d]=poly[j]
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
    }
    return hit
  }
  const entries=[24,4].map((n,i)=>{
    const p=pins[n],q=pins[n+1]
    const index=rings[0].findIndex((a,j)=>{
      const b=rings[0][(j+1)%rings[0].length]
      return a===p&&b===q||a===q&&b===p
    })
    return {index,x:i?-4.35:-4.82,z:(p[1]+q[1])/2-oz,
      a:Math.min(p[0],q[0])-ox,b:Math.max(p[0],q[0])-ox,
      sign:i?-1:1,depth:i?4:5,title:i?'North entrance':'Redwood Grove'}
  })
  const [south,north]=entries,L=north.a,R=north.b
  if(entries.some(e=>e.index<0||Math.min(e.x-e.a,e.b-e.x)<1.86))return
  const plan={building:id,id:'G',floorLabel:'G',revision:2,y:0,partial:true,estimated:true,
    source:'https://g4arch.net/portfolio/rinconada-library/',
    rooms:[],doors:[],features:[],windows:[],furniture:[],footprints:[]}
  const plans=[plan],pieces=[],obstacles=[],leaves=[],seats=[],lights=[],fixed=[]
  function room(name,x,z,u,v,color){
    plan.rooms.push({name,x,z,w:u-x,d:v-z,kind:'room',color})
  }
  room('Lobby',L,north.z,R,south.z,'#c49775')
  room('Reading atrium',-23,-115,L,-102,'#adbaa3')
  room("Children’s area",-19,-102,L,-89,'#d2b377')
  const locate=(x,z)=>plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  // Preserve inner rings. Fail only for a void intersecting a proposed slab.
  if(holes.some(poly=>plan.rooms.some(r=>{
    const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1])
    return Math.min(...xs)<r.x+r.w&&Math.max(...xs)>r.x&&Math.min(...zs)<r.z+r.d&&Math.max(...zs)>r.z
  })))return
  let ground,offset,floor,last=0,occupied=false
  function put(x,y,z,w,h,d,c){pieces.push([x,y,z,w,h,d,0,c])}
  function block(x,z,w,d,h,c,furn=false){
    const row=[x,0,z,w,h,d]
    obstacles.push(row)
    if(c)put(x,h/2,z,w,h,d,c)
    if(furn)plan.furniture.push([x,z,w,d])
    return row
  }
  const run=(x,a,b)=>block(x,(a+b)/2,.16,b-a,H,cream)
  const end=(a,b,z)=>block((a+b)/2,z,b-a,.16,H,cream)
  run(R,north.z,south.z)
  const reveals=new Set([run(L,north.z,-111),run(L,-106,south.z)])
  end(south.b,R,south.z)
  run(-23,-115,-102)
  end(-23,L,-115)
  reveals.add(end(-23,-15,-102))
  reveals.add(end(-10,L,-102))
  run(-19,-102,-89)
  end(-19,L,-89)
  plan.doors.push([L,-108.5,0,5],[-12.5,-102,5,0])
  put(L,3.86,-108.5,.24,1.38,5,wood)
  put(-12.5,3.86,-102,5,1.38,.24,wood)
  for(const x of [-15.08,-9.92])put(x,1.585,-102,.16,3.17,.22,wood)
  // District splitContact skips both recessed portal edges. The fixed
  // glazing, moving leaves and header own the entire section.
  const jambs=new Set()
  const doors=entries.map((e,i)=>{
    const key=id+(i?'-north':'-grove')
    plan.features.push({id:key,name:e.title,kind:'exit',publicEntry:true,outdoors:true,x:e.x,z:e.z,to:[]})
    plan.doors.push([e.x,e.z,half*2,0])
    for(const s of [-1,1]){
      const edge=s<0?e.a:e.b,start=e.x+s*half,w=Math.abs(edge-start),x=(start+edge)/2
      const fixedRow=block(x,e.z,w,.12,2.6)
      jambs.add(fixedRow)
      fixed.push([x,1.3,e.z,w,2.6])
      plan.windows.push({x,z:e.z,width:w})
      for(const a of [edge-s*.03,start+s*.03])put(a,1.3,e.z,.06,2.6,.12,iron)
      put(x,.09,e.z,w,.18,.12,iron)
      put(x,1.04,e.z,w,.036,.105,cream)
      const row=[e.x+s*half/2,0,e.z-e.sign*.115,half,2.56,.075]
      obstacles.push(row)
      leaves.push({row,e,s,t:0})
    }
    return {id:key,x:ox+e.x,z:oz+e.z,normal:i?Math.PI:0,width:2*half,length:2*half,
      primary:!i,gallery:true,thresholdDepth:.65}
  })
  // Low shelving keeps the long children's sight line open.
  for(const [x,z,h] of [[-19,-113,1.81],[-13,-113,1.81],[-17,-97,1.1],[-13,-91,1.1]]){
    // Twin outward-facing rows with a clear gap below each shelf.
    // The former solid carcass enclosed the books and most of each shelf.
    block(x,z,3.2,.68,h,null,true)
    put(x,.035,z,3.2,.07,.62,iron)
    for(const s of [-1,1])put(x+s*1.57,h/2,z,.06,h,.68,wood)
    put(x,h-.022,z,3.08,.044,.68,wood)
    const count=h>1.5?5:3,pitch=(h-.114)/count
    for(let j=0;j<count;j++){
      const y=.07+j*pitch
      put(x,y+.017,z,3.08,.034,.68,cream)
      for(let i=0;i<22;i++){
        const b=.178+.021*((i*7+j)%5)
        put(x-1.46+.139*i,y+.034+b/2,z,.126,b,.61,
          [terra,iron,'#be9842','#568887',cream][(i+3*j)%5])
      }
    }
  }
  for(const [x,z] of [[-19,-108],[-16,-94]]){
    block(x,z,2.6,1.2,.72,null,true)
    put(x,.68,z,2.6,.08,1.2,'#d5aa72')
    for(const u of [-1,1])put(x+u,.32,z,.12,.64,1,iron)
  }
  function bench(x,z,w,tint){
    seats.push([x,z,w])
    block(x,z,w,.64,.85,null,true)
    for(const side of [-1,1])put(x+side*(w/2-.12),.16,z,.085,.32,.53,iron)
    put(x,.35,z,w,.06,.6,wood)
    put(x,.42,z+.04,w,.08,.56,tint)
    put(x,.615,z-.28,w,.47,.08,wood)
    put(x,.684,z-.223,w-.08,.24,.034,tint)
  }
  for(const [x,z] of [[-19,-109.5],[-16,-95.5],[-1.7,-98],[-1.7,-112]]){
    // The bench prompt is only an interaction. Give each existing
    // contact a visible seat at its actual sit height and a rear backrest.
    bench(x,z,2.25,x>-3?wood:x===-16?'#58837c':'#8d6c54')
    if(x>-3){
      block(x,z-.83,2.3,.73,.62,terra,true)
      for(let j=-3;j<=3;j++)put(x+j*.29,.8,z-.83,.25,.45-.05*Math.abs(j),.46,'#54724b')
    }
  }
  // 2019 City ADA inventory p30 (2021 packet, PDF p42) lists toys,
  // play area and computers in this branch's children's collection.
  // Estimated furniture stations. Preserve the full five-metre passage
  // to the atrium and an unobstructed return along x=-12.5.
  const pc=-9.25,desk=-93
  block(pc,desk,2.3,1,.72,null,true)
  put(pc,.68,desk,2.3,.08,1,'#d5aa72')
  for(const s of [-1,1])put(pc+s*.97,.32,desk,.09,.64,.89,wood)
  bench(pc,desk-1.16,.64,'#36837c')
  // Face the chair. One casing, a screen recessed inside its trim, and
  // an anchored foot. No suggestion of an interactive public terminal.
  put(pc,.735,desk+.16,.4,.03,.24,iron)
  put(pc,.83,desk+.16,.06,.16,.06,iron)
  put(pc,1.125,desk+.16,.71,.43,.055,iron)
  put(pc,1.125,desk+.13,.65,.37,.005,'#8ab9c2')
  for(let i=0;i<4;i++)put(pc-.22+.14*i,1.135,desk+.125,.106,.15,.005,
    [terra,cream,'#37746d','#d8b652'][i])
  put(pc,.736,desk-.23,.49,.032,.17,iron)
  for(let i=0;i<3;i++)put(pc,.755,desk-.28+i*.05,.43,.006,.024,cream)
  put(pc+.39,.74,desk-.22,.072,.04,.11,iron)
  // Tabletop construction toys and an open picture book sit on the
  // existing low table. No extra floor patch or collision under the toys.
  for(const [i,h] of [1,3,2,1].entries())for(let j=0;j<h;j++)
    put(-16.93+i*.135,.78+j*.12,-93.9,.12,.12,.12,[terra,'#488e8d','#daa139'][(i+j)%3])
  put(-15.49,.732,-94.16,.62,.024,.37,'#366783')
  for(const s of [-1,1]){
    put(-15.49+s*.15,.748,-94.16,.29,.008,.35,cream)
    put(-15.49+s*.15,.754,-94.16,.185,.004,.19,s<0?terra:'#518b77')
  }
  for(const r of plan.rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    put(x,-.11,z,r.w,.22,r.d,r.color)
    put(x,H+.09,z,r.w,.18,r.d,cream)
    for(let t=r.x+1;t<r.x+r.w;t+=2)put(t,H-.04,z,.055,.08,r.d,wood)
    for(let t=r.z+1;t<r.z+r.d;t+=2)put(x,H-.048,t,r.w,.08,.055,wood)
    const count=Math.ceil(r.d/7)
    for(let j=0;j<count;j++)lights.push([x,H-.17,r.z+(j+.5)*r.d/count])
  }
  // The City map and approach photos (2021 pp5,15) show the shared drive,
  // planter seat and black lamp. SCVURPPP pp15-16 shows the slab joints.
  // https://www.cityofpaloalto.org/files/content/public/v/10/departments/community-services/arts-sciences/palo-alto-art-center/about-the-art-center/access/paac-social-narrative-2021-final.pdf
  // https://scvurppp.org/wp-content/uploads/2019/05/Rinconada_SCVURPP_Presentation_DRAFT_v3.pdf
  // https://www.paloalto.gov/Departments/Community-Services/Arts-Sciences/Public-Art-Program/Collection/Brilliance
  // Six interactive sculptures documented, individual anchors unresolved.
  // OFM 20261220 z14/2633/6351. Keep the existing 2.3 m footways and the
  // parking aisle in pavement.js. Only extend the east edge into the plaza.
  // Positions of furniture, bed size and lamp output estimated. No survey
  // grades. The crossing remains at the rendered driveway elevation.
  const link=[[6.56,-28.33],[5.61,-64.84],[-2.45,-64.84],[-4.82,-83.33]]
  function onPath(x,z){
    if(x< -6||x>8||z< -79||z> -34.31)return false
    for(let i=1;i<link.length;i++){
      const [a,b]=link[i-1],[u,v]=link[i],dx=u-a,dz=v-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      if(Math.hypot(x-a-t*dx,z-b-t*dz)<=1.15)return true
    }
    return false
  }
  let gardenClear=true
  const px=.55,pz=-74.3,lx=1.9,lz=-71
  const west=z=>-4.82+(z+83.33)*2.37/18.49+1.16
  const east=z=>3.2-Math.max(0,Math.abs(z+73.5)-2.5)*.75
  const plaza=(x,z)=>z>=-78&&z<=-69&&x>=west(z)&&x<=east(z)
  const fittings=[]
  // Inscribed bands approximate the circular seat without enclosing its
  // corners in a square collision box. Keep both exit directions clear.
  for(let j=-3;j<=3;j++){
    const d=j*.4
    fittings.push([px,pz+d,2*Math.sqrt(1.4**2-d*d),.4,.47])
  }
  fittings.push([lx,lz,.26,.26,3.84])
  const fixtureAt=(x,z)=>fittings.some(([a,b,w,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
  function terrace(k){
    // Narrow overlap with the painted border only. Lift 15 mm above the
    // pavement to avoid coplanar fragments. Split at terrain diagonals.
    const cuts=[-78,-76,-74.5,-73,-71,-69]
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i]
      const pts=[[west(a),a],[west(b),b],[east(b),b],[east(a),a]]
        .map(([x,z])=>[x+ox,ground(x+ox,z+oz)+.097,z+oz])
      pave(pts,.097,i%2?'#c9c5ba':'#cecabe',ground,k.tri)
    }
  }
  function garden(T,parent,root,y,glow,frame){
    const stone=new T.MeshLambertMaterial({color:0xc2b9a9})
    const leaf=new T.MeshLambertMaterial({color:0x668242})
    const red=new T.MeshLambertMaterial({color:0x9d4034})
    const drum=new T.CylinderGeometry(1,1,1,36),bud=new T.IcosahedronGeometry(1,0)
    const base=ground(ox+px,oz+pz)+.097
    function part(x,h,z,w,t,d,m,g=drum){
      const item=new T.Mesh(g,m)
      item.position.set(x,h-y,z);item.scale.set(w,t,d);root.add(item)
      return item
    }
    part(px,base+.11,pz,1.29,.46,1.29,stone)
    part(px,base+.405,pz,1.4,.13,1.4,stone)
    part(px,base+.478,pz,.83,.025,.83,frame)
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,s=Math.sin(a),c=Math.cos(a)
      part(px+s*.62,base+.57,pz+c*.62,.19,.16,.19,leaf,bud)
      const shoot=part(px+s*.23,base+.8,pz+c*.23,.095,.38+.08*(i%3),.085,red,bud)
      shoot.rotation.set(c*.54,0,-s*.54)
    }
    if(offset)for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      addBench(parent,new T.Matrix4().makeRotationY(a).scale(new T.Vector3(.87/2.78,.47/.52,1))
        .setPosition(ox+px+1.14*Math.sin(a),base,oz+pz+1.14*Math.cos(a)),offset)
    }
    const h=ground(ox+lx,oz+lz)+.097
    part(lx,h+.11,lz,.13,.32,.13,frame)
    part(lx,h+1.86,lz,.074,3.52,.074,frame)
    part(lx,h+3.66,lz,.23,.20,.23,glow)
    part(lx,h+3.8,lz,.29,.08,.29,frame)
    const light=new T.PointLight(0xffe7be,28,10,2)
    light.position.set(lx,h+3.54-y,lz);root.add(light)
    return [drum,bud,stone,leaf,red]
  }
  const landing=(x,z)=>entries.find(e=>Math.abs(x-e.x)<=half+.12&&(z-e.z)*e.sign>=0&&(z-e.z)*e.sign<=e.depth)
  const pose=(l,t)=>l.e.x+l.s*(half/2+(half+.035)*t)
  function move(l){
    const x=l.row[0]=pose(l,l.t)
    if(l.hit)l.hit.x=ox+offset.x+x
    if(l.group)l.group.position.set(x,0,l.row[2])
  }
  function tickEntry(px,pz){
    const x=px-ox,z=pz-oz,now=performance.now(),dt=Math.min(.12,(now-last)/1000)
    last=now;occupied=!!locate(x,z)
    for(const l of leaves){
      const near=Math.abs(x-l.e.x)<2.35&&Math.abs(z-l.e.z)<3.8
      l.t=near?Math.min(1,l.t+dt*4):Math.max(0,l.t-dt*1.3)
      move(l)
    }
  }
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.group))return obstacles
    return obstacles.map(row=>{
      const l=leaves.find(p=>p.row===row)
      return l?[pose(l,1),...row.slice(1)]:row
    })
  }
  function ramp(e,x,z){
    const v=(z-e.z)*e.sign*2,u=(x-e.x)/(2*(half+.12))+.5
    const j=Math.max(0,Math.min(e.grid.length-2,Math.floor(v))),t=v-j
    const [a,b]=e.grid[j],[d,c]=e.grid[j+1]
    return a*(1-Math.max(t,u))+b*Math.max(0,u-t)+c*Math.min(t,u)+d*Math.max(0,t-u)
  }
  return {id,door:doors[0],entryId:doors[0].id,approach:4,pitch:-.1,tickEntry,
    components:[{id:'entry',glass:true,lightSource:false},...lights.filter((_,i)=>i%2===0).map((position,i)=>({
      id:'disc-'+i,lightSource:true,glass:false,light:{kind:'lamp',position,floorId:'G',
        color:'#ffebcd',control:'always',groupId:id}}))],
    reserveGarden(){gardenClear=false},
    atGarden(x,z){return plaza(x-ox,z-oz)},
    hard(x,z){
      return !!(locate(x-ox,z-oz)||landing(x-ox,z-oz)||(gardenClear&&plaza(x-ox,z-oz)))
    },
    wall(){},roof(){return false},
    splitContact(index){return entries.some(e=>e.index===index)},
    blockedAt(px,pz){
      const x=px-ox,z=pz-oz
      if(gardenClear&&fixtureAt(x,z))return true
      if(x< -38||x>25||z< -137||z> -78)return false
      if(leaves.some(({row:[a,,b,w,,d]})=>Math.abs(x-a)<=w/2+1e-9&&Math.abs(z-b)<=d/2))return true
      if(obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2))return true
      return !locate(x,z)&&inside(outer,x,z)&&!holes.some(p=>inside(p,x,z))
    },
    walkAt(px,pz){
      if(floor==null)return
      const x=px-ox,z=pz-oz
      if(locate(x,z))return floor
      const e=landing(x,z)
      if(e)return ramp(e,x,z)
      if(gardenClear&&plaza(x,z))return ground(px,pz)+.097
      if(onPath(x,z))return ground(px,pz)+.082
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const x=px-ox,z=pz-oz,r=locate(x,z),feet=y+ground(doors[0].x,doors[0].z)-floor
      if(!r||feet<-.45||feet>H)return
      return {name,plans,id:'G',room:r.name,x,z,planAngle:0,obstacles,reviewObstacles,outline:true}
    },
    interior(b,k){
      ground=k.ground;if(k.offset)offset=k.offset
      floor=b.base+.12
      for(const r of plan.rooms)for(let a=0;a<=Math.ceil(r.w);a++)
        for(let c=0;c<=Math.ceil(r.d);c++)
          floor=Math.max(floor,ground(ox+r.x+Math.min(a,r.w),oz+r.z+Math.min(c,r.d))+.12)
      b.doors.push(...doors.map(d=>({...d,y:floor})))
      function solid(x,z,w,d,lo,hi,kind='wall',more={}){
        const y=offset.y+floor
        return k.store.add(k.solid(ox+offset.x+x,oz+offset.z+z,w/2,d/2,0,y+lo,y+hi,kind,more))
      }
      if(gardenClear)terrace(k)
      if(k.store&&k.offset){
        if(gardenClear)for(const [x,z,w,d,h] of fittings){
          const dy=ground(ox+x,oz+(x===px?pz:z))+.097-floor
          solid(x,z,w,d,dy-.12,dy+h,'smooth',{noGrip:true})
        }
        for(const r of plan.rooms){
          const x=r.x+r.w/2,z=r.z+r.d/2
          solid(x,z,r.w,r.d,-.22,0,'roof')
          solid(x,z,r.w,r.d,H,H+.18,'roof')
        }
        for(const row of obstacles){
          const [x,y,z,w,h,d]=row,l=leaves.find(p=>p.row===row)
          if(l){
            l.hit=solid(x,z,w,d,y,y+h,'smooth',{noGrip:true,sweepRadius:1.6})
            move(l)
          }else if(jambs.has(row)){
            // Same lateral limits as the visible frames and map. Carry the
            // barrier below grade and meet the continuous header at 2.60 m.
            solid(x,z,w,d,-Infinity,y+h,'smooth',{noGrip:true})
          }else if(reveals.has(row)){
            solid(x,z,w,d,y,y+h,'smooth',{noGrip:true})
          }else solid(x,z,w,d,y,y+h)
        }
        solid(L,-108.5,.24,5,3.17,H)
        solid(-12.5,-102,5,.24,3.17,H)
        for(const e of entries){
          const top=Math.max(H,b.eave-floor)
          solid((e.a+e.b)/2,e.z,e.b-e.a,.2,2.6,top)
        }
      }
      for(const e of entries){
        const x=ox+e.x,z=oz+e.z,u=half+.12,v=z+e.depth*e.sign
        // Door-width strip only. Rejoin the mapped walkway at its paving
        // height, leaving the grove and the Art Center's north apron intact.
        const lift=.082 // pavement.js, both mapped walkways
        e.grid=Array.from({length:e.depth*2+1},(_,j)=>[-u,u].map(dx=>{
          const f=j/(e.depth*2),h=ground(x+dx,z+j*.5*e.sign)+lift+(f<1 ? .012 : 0)
          return Math.max(h,floor*(1-f)+f*(ground(x+dx,v)+lift))
        }))
        e.grid[0].fill(floor)
        for(let j=0;j<e.grid.length-1;j++){
          const a=z+j*.5*e.sign,b=a+.5*e.sign,c=j%2?'#cfbfa7':'#d9cbb6'
          const p=[x-u,e.grid[j][0],a],q=[x+u,e.grid[j][1],a]
          const r=[x+u,e.grid[j+1][1],b],s=[x-u,e.grid[j+1][0],b]
          if(e.sign<0){k.tri(p,q,r,c);k.tri(p,r,s,c)}
          else{k.tri(p,r,q,c);k.tri(p,s,r,c)}
        }
      }
    },
    drawElevation(b,{i,T,parent,box,top,signs}){
      const e=entries.find(p=>p.index===i)
      if(!e)return false
      const x=ox+(e.a+e.b)/2,z=oz+e.z,w=e.b-e.a,y=floor??b.base+.12
      box(x,y-1,z,w,2,.18,0,wood)
      box(x,(top+y+2.6)/2,z,w,top-y-2.6,.2,0,cream)
      box(x,y+2.6,z,w,.08,.24,0,iron)
      for(let a=0;a<10;a++)box(x,y+3.36,z+e.sign*(.12+a*.22),w,.15,.215,0,a%2?wood:'#ae6847')
      box(x,y+3.62,z+e.sign*2.21,w,.5,.14,0,iron)
      signs.push({name:'LIBRARY',engraved:true,letterHeight:.28,plaque:3.62,
        theme:{tint:cream},front:{a:x,c:z+e.sign*2.29,nx:0,nz:e.sign,l:w}})
      if(e!==south)return true
      for(const [a,h,c,...args] of pieces)box(ox+a,y+h,oz+c,...args)
      const root=new T.Group()
      root.position.set(ox,y,oz);parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,plan.rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.22,top:H+.18})))
      const plane=new T.PlaneGeometry(),unit=new T.BoxGeometry(),disc=new T.CylinderGeometry(.67,.67,.1,32)
      const glass=new T.MeshPhongMaterial({color:0x97bbc0,transparent:true,opacity:.22,
        depthWrite:false,side:T.DoubleSide,shininess:48})
      glass.forceSinglePass=true
      const frame=new T.MeshLambertMaterial({color:iron}),glow=new T.MeshBasicMaterial({color:0xffebcf})
      function mesh(owner,shape,m,a,h,c,w=1,t=1,d=1){
        const obj=new T.Mesh(shape,m)
        obj.position.set(a,h,c);obj.scale.set(w,t,d);owner.add(obj)
      }
      for(const p of fixed)mesh(root,plane,glass,...p)
      for(const l of leaves){
        const g=l.group=new T.Group()
        root.add(g);move(l)
        mesh(g,plane,glass,0,1.28,0,half-.06,2.46)
        for(const s of [-1,1]){
          mesh(g,unit,frame,s*(half-.03)/2,1.28,0,.03,2.56,.075)
          mesh(g,unit,frame,0,1.28+s*1.255,0,half,.05,.075)
        }
        mesh(g,unit,frame,0,1.04,0,half,.04,.06)
      }
      lights.forEach(([a,h,c],j)=>{
        mesh(root,disc,glow,a,h,c)
        if(j%2===0){
          const lamp=new T.PointLight(0xffe7bf,21,10,2)
          lamp.position.set(a,h-.12,c);root.add(lamp)
        }
      })
      const outdoor=gardenClear?garden(T,parent,root,y,glow,frame):[]
      const room={get inside(){return occupied}}
      if(offset)for(const [a,c,w] of seats)addBench(parent,new T.Matrix4().makeScale(w/2.78,.46/.52,1)
        .setPosition(ox+a,y,oz+c),offset,room)
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        for(const item of [plane,unit,disc,glass,frame,glow,...outdoor])item.dispose()
        for(const l of leaves)if(l.group?.parent===root)l.group=null
      })
      return true
    }
  }
}

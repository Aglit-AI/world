// map-ref: unam-50508032-pb
// Sala Nezahualcóyotl, Centro Cultural Universitario. Draft 2026-12-28.
// https://www.openstreetmap.org/way/50508032 and node 4158677166.
// Bridge 848187107 starts at the MUAC side. OpenFreeMap 20261220_080001_pt,
// West 3677/7295 has the footbridge and a clipped 18-point copy. Its
// vertex mean falls east of the seam, so streets.parse discards that copy.
// East 3678/7295 owns the full 22-point shell (30f053975c, cell 47,46).
// Retain the original module URL. Only one tile can register the visit.
// https://tesiunamdocumentos.dgb.unam.mx/pd2006/0603659/0603659.pdf#page=14
// Laura Rodríguez Islas, UNAM, plan on printed p7: 1 access, 2 vestibule,
// 3 stairs, 4 cloakroom. Academic reference, not a surveyed door schedule.
// https://tesiunamdocumentos.dgb.unam.mx/ptd2018/junio/0775455/0775455.pdf#page=19
// UNAM 2018, diagonal axis and change from high portico to lower entrance.
// https://musica.unam.mx/uploads/files/OFUNAM_11DIC_Navidad_2026.pdf#page=26
// 2026 anniversary program identifies venue, not a measured foyer plan.
// Public approach views, dates uncertain. Deep soffit, ribbed concrete,
// red rails, steps and two bronze-framed banks around one corner pier.
// https://static.wixstatic.com/media/3e8667_36a5594226a8481ea0f6e03815ef1fd1~mv2_d_2592_1944_s_2.jpg/v1/fit/w_1000%2Ch_1000%2Cal_c%2Cq_80/file.jpg
// https://2.bp.blogspot.com/-wrjImj9zJAY/WACJDUvqFxI/AAAAAAAAABY/TFObeCYJL58tNLEXiYyBFNwJoOYa-37iQCK4B/s1600/Sala%2BNezahualc%25C3%25B3yotl%2B2.jpg
// https://escapadas.mexicodesconocido.com.mx/wp-content/uploads/2021/03/Sala-Nezahualcoyotl_Nicolas-Triedo_ok2-700x438.jpg
// https://www.imer.mx/rmi/wp-content/uploads/sites/3/2016/12/721.jpg
// Estimated run, rise, pier spacing, furniture and assisted opening.
// Ends at the public foyer. No assertion of admission to the auditorium,
// service areas or upper stairs. No change to La Espiga, plaza or bridge.
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='unam-50508032',name='Sala Nezahualcóyotl'
const angle=Math.atan2(-.999,-.041),c=Math.cos(angle),s=Math.sin(angle)
const source='https://tesiunamdocumentos.dgb.unam.mx/pd2006/0603659/0603659.pdf#page=14'
const concrete='#aa9e90',seam='#857b71',pale='#cec3af',stone='#746f6c',bronze='#ab804e'
const walnut='#674637',black='#312f2d',red='#aa4934',signs=[-1,1]
const onSlab=(x,d)=>d>=0&&d<=19&&Math.abs(x)<=(d<4.25?3.16:d<12?4.5:8.5)
export function apply(data,frame,key,i,j){
  if((i!==3677&&i!==3678)||j!==7295)return
  const [ox,oz]=frame.position(19.314308,-99.1847635)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  // The actual stair and foyer (d <= 19 m) end before the seam at
  // 20.3 m east. Apply their hardscape only on the ground-owning tile.
  if(i===3677){
    if(data.mask){
      const prior=data.mask.paving
      data.mask.paving=(px,pz)=>{
        const [x,z]=local(px,pz)
        return onSlab(x,-z)||!!prior?.(px,pz)
      }
    }
    return
  }
  const candidates=[]
  for(const cell of data.cells.values()){
    for(const b of cell.houses){
      if(!b.rim?.length||Math.hypot(b.x-ox,b.z-oz)>70)continue
      const [ring,...holes]=b.rim.map(r=>r.map(p=>local(...p)))
      if(![[-3.32,-.13],[14.16,.02],[-10.42,8.04],[13.83,7.91],[33.24,16.03],[-12.37,69.42],[14.15,68.82]].every(
        ([a,d])=>ring.some(([x,z])=>Math.hypot(x-a,z+d)<1.15)))continue
      if(b.authored||b.protected||b.model||b.part||b.lift||b.campusArt||b.profile||b.tiered||b.residence)return
      if(holes.some(r=>r.some(([x,z])=>x>-9&&x<24&&z>-20&&z<0)))return
      const face=ring.findIndex(([x,z],n)=>{
        const [u,v]=ring[(n+1)%ring.length]
        return Math.min(x,u)<-3&&Math.max(x,u)>13&&Math.max(Math.abs(z),Math.abs(v))<.7
      })
      if(face>=0)candidates.push({b,face,ring})
    }
  }
  if(candidates.length!==1)return
  const [{b,face,ring}]=candidates,art=foyer(world,local,face,ring)
  Object.assign(b,handmade,{campusArt:art,name,anchor:art.door,height:16,shape:'flat',
    pitched:false,unknown:false,colour:concrete,tile:'#746e69',fittings:[]})
}

// South exhibition landing, same level as the main entrance. UNAM 2018
// Villanueva Molina, p73, planta primer nivel, rooms 17 and 19:
// https://tesiunamdocumentos.dgb.unam.mx/ptd2018/febrero/0770768/0770768.pdf#page=74
// Pendant cluster, ribbed piers, freestanding display and dark floor:
// https://www.minube.com.mx/rincon/sala-nezahualcoyotl--a3618013
// Retain the existing floor ID. Limit this excerpt to the first glazed bay.
// Use the actual 3678 ring, including a possible intermediate mullion node.
function southBay(ring){
  const near=(x,d)=>ring.findIndex(([u,z])=>Math.hypot(x-u,d+z)<1.15)
  const start=near(13.83,7.91),end=near(23.4,16.3)
  if(start<0||end<0)return
  for(const dir of signs){
    let i=start
    const edges=new Set(),path=[[ring[i][0],-ring[i][1]]]
    for(let j=0;j<5;j++){
      const n=(i+dir+ring.length)%ring.length,[x,z]=ring[n]
      const [a,b]=path[path.length-1]
      if(x<=a||-z<=b||x>24.6||-z>17.5)break
      edges.add(dir===1?i:n)
      path.push([x,-z])
      if(n===end)return {edges,path}
      i=n
    }
  }
}
function foyer(world,local,face,ring){
  const bay=southBay(ring)
  const [ox,oz]=world(0,0),[dx,dz]=world(2.45,-7.55)
  const door={x:dx,z:dz,normal:angle-Math.PI/4,length:2.2,width:2.2,primary:true,thresholdDepth:1.75}
  const pieces=[],panes=[],blocks=[],slabs=[],obstacles=[],leaves=[],seats=[],lights=[]
  const rooms=[],features=[],doors=[],footprints=[]
  const plan={id:'PB',building:id,y:0,floorLabel:'Planta baja',revision:2,
    partial:true,excerpt:true,estimated:true,source,trainingEligible:false,mapOrigin:'generated-collision',
    rooms,features,doors,footprints,stairs:[],lifts:[],windows:[],furniture:[]}
  const plans=[plan]
  // Local x to the right, d inward. Door planes d = 10 - |x|.
  const outline=[[-4.5,-5.5],[0,-10],[4.5,-5.5],[4.5,-12],[8.5,-12],
    [8.5,-19],[-8.5,-19],[-8.5,-12],[-4.5,-12]]
  rooms.push({id:'vest',name:'Vestíbulo',kind:'hall',x:-8.5,z:-19,w:17,d:13.5,
    visitRings:[outline],labelAt:[0,-14.8]})
  const inside=(x,d)=>d<=19&&d>=10-Math.abs(x)&&Math.abs(x)<=(d<12?4.5:8.5)
  const wing=[]
  if(bay){
    const [a,b]=bay.path[0],[u,v]=bay.path[bay.path.length-1]
    wing.push([8.5,12],[11.6,12],[11.6,b],...bay.path,[u-(19-v)*(v-b)/(u-a),19],[8.5,19])
    rooms.push({id:'expo',name:'Exposición',kind:'hall',x:8.5,z:-19,w:u-8.5,d:19-b,
      visitRings:[wing.map(([x,d])=>[x,-d])],labelAt:[14,-15.5]})
    doors.push([8.5,-15.5,0,6.56])
  }
  function inWing(x,d){
    if(!bay||x<8.5||x>24.6||d>19||d<6.7)return false
    let ok=false
    for(let i=0,j=wing.length-1;i<wing.length;j=i++){
      const [a,b]=wing[i],[u,v]=wing[j]
      if((b>d)!==(v>d)&&x<a+(u-a)*(d-b)/(v-b))ok=!ok
    }
    return ok
  }
  const turn=(x,d,r,u,v)=>[x+u*Math.cos(r)-v*Math.sin(r),d+u*Math.sin(r)+v*Math.cos(r)]
  function evidence(p){
    const {x,d,y,w,h,t,r}=p,count=r?Math.ceil(w/.22):1,rows=[]
    const a=Math.abs(Math.cos(r)),b=Math.abs(Math.sin(r))
    for(let j=0;j<count;j++){
      const [u,v]=turn(x,d,r,w*((j+.5)/count-.5),0)
      rows.push([u,y-h/2,-v,a*w/count+b*t,h,b*w/count+a*t])
    }
    return rows
  }
  function add(x,d,y,w,h,t,color,kind,r=0){
    const p={x,d,y,w,h,t,color,r}
    if(color==='glass')panes.push(p)
    else if(color)pieces.push(p)
    if(kind==='floor')slabs.push(p)
    else if(kind){
      blocks.push(p)
      if(kind!=='outside'&&y-h/2<2){
        obstacles.push(...evidence(p))
        if(kind==='wall'||kind==='seat'||kind==='display')footprints.push({kind:kind==='wall'?'partition':'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
          const [u,v]=turn(x,d,r,a*w/2,b*t/2)
          return [u,-v]
        })})
      }
    }
    return p
  }
  const count=13,rise=.155*count,run=4.25/count
  for(let i=0;i<count;i++){
    const d=(i+.5)*run,y=(i+1)*.155-rise
    add(0,d,y-.18,6.32,.36,run,stone,'floor')
    add(0,d-run/2+.026,y+.003,6.29,.006,.05,pale)
    for(const k of signs){
      add(k*3.05,d,y+.46,.095,1.04,run,red,'outside')
      add(k*3.05,d,y+1,.13,.08,run,red)
    }
  }
  add(0,8.125,-.13,9,.26,7.75,stone,'floor')
  add(0,15.5,-.13,17,.26,7,pale,'floor')
  for(let i=0;i<7;i++)add(0,12+i,.003,17,.006,.018,seam)
  for(let i=-8;i<=8;i++)add(i,15.5,.003,.018,.006,7,seam)
  // Only the identified front span is replaced. The stair begins at the
  // bridge tip. Nothing projects out over the arriving walker at d < 0.
  add(8.66,.18,5.9,11.02,16,.33,concrete,'outside')
  add(0,.28,11.19,6.4,5.4,.53,concrete,'outside')
  add(0,3.05,8.59,6.32,.22,5.88,pale,'floor')
  add(0,8.75,5.37,9,.25,6.5,concrete,'floor')
  add(0,15.5,5.37,17,.25,7,pale,'floor')
  for(const k of signs){
    add(k*3.25,2.13,3.25,.2,10.5,4.26,concrete,'outside')
    add(k*3.87,4.36,4.12,1.34,8.76,.2,concrete,'outside')
    add(k*4.39,8.75,2.65,.22,5.3,6.5,concrete,'wall')
    add(k*6.5,12.11,2.65,4,.22+5.08,.22,concrete,'wall')
    if(!bay||k<0)add(k*8.39,15.5,2.65,.22,5.3,7,concrete,'wall')
    for(let j=0;j<16;j++)add(k*3.138,.2+j*.255,3.2,.036,10,.052,seam)
    for(let j=0;j<4;j++)add(k*3.13,2.13,j*2.1,.045,.026,4.22,seam)
    for(const d of [1.32,3.47])add(k*1.68,d,8.45,.21,.06,.21,LANTERN)
    
    const x=k>0&&bay?6.82:k*6.9,d=k>0&&bay?12.99:15.63
    const across=k>0&&!!bay
    const w=across?2.78:.68,t=across ? .68:2.78
    add(x,d,.26,w,.52,t,null,'seat')
    add(x,d,.477,w,.086,t,walnut)
    for(const side of signs)add(x+(across?1:0)*side,d+(across?0:1)*side,.217,
      across ? .12:.56,.434,across ? .56:.12,black)
    seats.push([x,d,across?Math.PI:-k*Math.PI/2])
  }
  add(0,18.89,2.65,17,5.3,.22,concrete,'wall')
  for(let i=-18;i<=18;i++)add(i*.38,18.74,2.62,.28,5.16,.085,walnut)
  for(const x of [-4.8,4.8]){
    add(x,18.64,1.42,2.48,2.84,.14,black,'wall')
    for(const k of signs){
      add(x+k*.59,18.55,1.37,1.14,2.69,.09,walnut)
      add(x+k*.12,18.48,1.2,.05,.54,.09,bronze)
    }
  }
  const lamps=[]
  if(bay){
    // One room polygon drives the paving, map and floor contacts.
    // Its outer faces end on real wall vertices. No second exterior gate.
    for(let j=0;j<wing.length-1;j++){
      const [a,b]=wing[j],[u,v]=wing[j+1]
      const len=Math.hypot(u-a,v-b),r=Math.atan2(v-b,u-a)
      const pane=j>=3&&j<bay.path.length+2
      const strip=(at,y,w,h,t,col,kind,off=0)=>{
        const [x,d]=turn(a,b,r,at,off)
        add(x,d,y,w,h,t,col,kind,r)
      }
      if(!pane){
        strip(len/2,2.62,len,5.24,.18,j===wing.length-2?walnut:concrete,'wall')
        if(j===wing.length-2)for(let p=.17;p<len;p+=.22)
          strip(p,2.61,.085,5.2,.08,black,null,.116)
        continue
      }
      strip(len/2,.14,len,.28,.28,stone,'wall')
      strip(len/2,2.66,len,4.76,.072,'glass','wall')
      strip(len/2,5.14,len,.20,.23,concrete,'wall')
      strip(len/2,9.61,len,8.74,.32,concrete,'wall')
      strip(len/2,-3.1,len,6.2,.26,concrete,'outside')
      const n=Math.max(1,Math.round(len/1.58))
      for(let q=0;q<n;q++)strip(q*len/n,2.66,.085,4.76,.18,black,'wall')
      for(const y of [1.36,3.88])strip(len/2,y,len,.065,.13,black)
      strip(.15,2.62,.3,5.24,.46,concrete,'wall')
      for(let k=0;k<4;k++)strip(.039+.073*k,2.62,.032,5.22,.04,seam,null,.24)
    }
    const start=wing[2][1],n=Math.ceil((19-start)/.16),step=(19-start)/n
    for(let j=0;j<n;j++){
      const d=start+(j+.5)*step
      let hi=0
      for(let k=3;k<wing.length-2;k++){
        const [x,z]=wing[k],[u,v]=wing[k+1]
        if(d>=z&&d<=v)hi=x+(u-x)*(d-z)/(v-z)
      }
      const lo=d<12?11.6:8.5
      if(hi<=lo)continue
      add((lo+hi)/2,d,-.13,hi-lo,.26,step,null,'floor')
      add((lo+hi)/2,d,5.365,hi-lo,.25,step,null,'floor')
    }
    // The slim weighted base and glazed display share the same line.
    for(const [x,d,r] of [[12.74,12.98,-.27],[17.96,17.94,.13]]){
      const part=(u,y,w,h,t,col,off=0)=>{
        const [a,b]=turn(x,d,r,u,off)
        add(a,b,y,w,h,t,col,null,r)
      }
      add(x,d,.065,1.62,.13,.54,null,'display',r)
      add(x,d,1.19,1.552,2.12,.125,null,'display',r)
      part(0,.065,1.62,.13,.54,stone)
      for(const k of signs)part(k*.744,1.19,.064,2.12,.11,bronze)
      for(const y of [.38,2.22])part(0,y,1.43,.066,.11,bronze)
      part(0,1.3,1.42,1.78,.058,'#1b374b')
      for(const k of signs){
        part(0,1.3,1.42,1.78,.015,'glass',k*.055)
        for(let i=0;i<17;i++)
          part((i-8)*.072,1.32,.037,.28+.78*Math.pow(Math.sin(i*.48),2),.014,
            i%3?bronze:pale,k*.039)
      }
    }
    for(const [x,d] of [[11,15.5],[15,14.25],[18.6,15.65]]){
      lights.push([x,3.37,-d])
      for(let j=0;j<7;j++){
        const r=j===0?0:.52,t=j*Math.PI/3
        const a=x+r*Math.cos(t),b=d+r*Math.sin(t),y=3.62+.28*(j%3)
        add(a,b,(5.24+y+.15)/2,.021,5.24-y-.15,.021,black)
        lamps.push([a,y,-b])
      }
    }
  }
  // Central pier and mirrored bronze/glass banks. The leaf opens into
  // the room. Its hinge and map evidence use the same pose as its collider.
  add(0,9.61,3.97,1.19,8,.94,concrete,'wall')
  for(const k of signs){
    const x=k*2.45,d=7.55,r=-k*Math.PI/4
    features.push({id:id+(k>0?'-main':'-return'),x,z:-d,kind:'exit',
      publicEntry:k>0,outdoors:true,name:k>0?name:'Salida',to:[]})
    doors.push([x,-d,2.2*Math.cos(r),-2.2*Math.sin(r)])
    add(x,d,5.77,5.8,5.44,.28,concrete,'wall',r)
    add(x,d,3.06,5.8,.11,.24,bronze,null,r)
    add(x,d,2.84,2.2,.34,.055,'glass','wall',r)
    for(const side of signs){
      const [a,b]=turn(x,d,r,side*1.94,0)
      add(a,b,1.51,1.68,3.02,.065,'glass','wall',r)
      for(const u of [1.12,1.94,2.75]){
        const [px,pd]=turn(x,d,r,side*u,0)
        add(px,pd,1.5,.061,3,.13,bronze,null,r)
      }
      const [hx,hd]=turn(x,d,r,side*1.1,0)
      leaves.push({hx,hd,side,r,bank:k,w:1.1,t:.07,h:2.67,y:1.335})
    }
  }
  for(const x of [-3,0,3])for(const d of [11,14,17]){
    add(x,d,5.18,.87,.14,.87,black)
    add(x,d,5.09,.72,.06,.72,LANTERN)
    lights.push([x,5.04,-d])
  }
  let floor,terrain,origin,last=0,phase=0
  function pose(l,f){
    const r=l.r-l.side*f*Math.PI/2
    const [x,d]=turn(l.hx,l.hd,r,-l.side*.55,0)
    return {x,d,r,w:l.w,t:l.t,h:l.h,y:l.y}
  }
  function handle(l,p){
    const [x,d]=turn(p.x,p.d,p.r,-l.side*.43,0)
    return {x,d,r:p.r,w:.055,h:.56,t:.16,y:1.15}
  }
  const live=obstacles.slice()
  function refresh(){
    live.length=obstacles.length
    for(const l of leaves){
      const p=l.pose=pose(l,phase)
      const pull=handle(l,p)
      live.push(...evidence(p),...evidence(pull))
      if(l.pull){
        const [x,z]=world(pull.x,-pull.d)
        Object.assign(l.pull,{x:x+origin.x,z:z+origin.z,c:Math.cos(angle+p.r),s:Math.sin(angle+p.r)})
      }
      if(l.group){
        l.group.position.set(p.x,0,-p.d)
        l.group.rotation.y=p.r
      }
      if(l.hit){
        const [x,z]=world(p.x,-p.d)
        Object.assign(l.hit,{x:x+origin.x,z:z+origin.z,c:Math.cos(angle+p.r),s:Math.sin(angle+p.r)})
      }
    }
  }
  refresh()
  function reviewObstacles(){
    if(!leaves.every(l=>l.group&&l.hit&&l.pull))return live
    return obstacles.concat(leaves.flatMap(l=>{
      const p=pose(l,1)
      return evidence(p).concat(evidence(handle(l,p)))
    }))
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const now=performance.now()
    if(now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.hypot(Math.abs(x)-2.45,z+7.55)<4.35&&Math.abs(p.y-origin.y-floor)<2.65?1:0
    const step=Math.min(.1,(now-last)/1000)*2.25
    last=now
    if(phase===target)return
    phase+=Math.max(-step,Math.min(step,target-phase))
    refresh()
  }
  function contains(p,x,d){
    const [u,v]=turn(0,0,-p.r,x-p.x,d-p.d)
    return Math.abs(u)<p.w/2&&Math.abs(v)<p.t/2
  }
  const front=i=>i===face
  return {id,door,entryId:id+'-main',approach:3.2,pitch:-.04,wall(){},
    components:[{id:'entrance',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'recess-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'PB',color:'#ffefd6',control:'always',groupId:id}}))],
    splitContact:i=>front(i)||!!bay?.edges.has(i),tickEntry:update,
    paved(px,pz){
      const [x,z]=local(px,pz)
      return onSlab(x,-z)||inWing(x,-z)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(z>.3||z< -20||Math.abs(x)>25)return false
      update()
      return blocks.some(p=>p.y-p.h/2<1.96&&contains(p,x,-z))||leaves.some(l=>contains(l.pose,x,-z)||contains(handle(l,l.pose),x,-z))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),d=-z
      if(!onSlab(x,d)&&!inWing(x,d))return
      update()
      return d<4.25?floor-rise+.155*(1+Math.floor(d/run)):floor
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+terrain(dx,dz)-floor
      const expo=inWing(x,-z)
      if(feet<-.5||feet>3.4||(!expo&&!inside(x,-z)))return
      return {name,building:id,plans,id:'PB',room:expo?'Exposición':'Vestíbulo',x,z,planAngle:-angle,
        obstacles:live,reviewObstacles,outline:true}
    },
    interior(b,{ground,offset,store,solid}){
      origin=offset
      terrain=ground
      // The west road cell is not in this tile. At the isolated final
      // node viaduct.fitDecks has dist=0. renderDeck adds .082 m to its
      // ground sample. Match that decoded terminal even on a cold mount.
      floor=ground(...world(.06,-.01))+.082+rise
      if(!store)return
      for(const p of [...blocks,...slabs]){
        const [x,z]=world(p.x,-p.d),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle+p.r,
          y-p.h/2,y+p.h/2,p.deck?'roof':'smooth',{noGrip:true}))
      }
      for(const l of leaves){
        const p=l.pose,[x,z]=world(p.x,-p.d),y=offset.y+floor
        l.hit=store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle+p.r,
          y,y+p.h,'smooth',{sweepRadius:2.3,noGrip:true}))
        const h=handle(l,p),[a,bz]=world(h.x,-h.d)
        l.pull=store.add(solid(a+offset.x,bz+offset.z,h.w/2,h.t/2,angle+p.r,
          y+h.y-h.h/2,y+h.y+h.h/2,'smooth',{sweepRadius:2.3,noGrip:true}))
      }
    },
    roof(b,top){return {clipped:true,height:()=>top}},
    drawElevation(b,{i,box,parent,T}){
      if(!front(i))return !!bay?.edges.has(i)
      const base=floor??b.base+rise+.082
      b.doors.push({...door,y:base})
      for(const p of pieces){
        const [x,z]=world(p.x,-p.d)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.r,p.color)
      }
      const root=new T.Group()
      root.position.set(ox,base,oz)
      root.rotation.y=angle
      parent.add(root)
      const release=terrain&&bindVisitSlab(terrain,parent,[ox,oz,c,s],
        [[-4.5,4.5,4.25,12],[-8.5,8.5,12,19]])
      const assets=[]
      const wingRelease=bay&&terrain&&bindVisitSlab(terrain,parent,[ox,oz,c,s],
        [[8.5,17,12,19],[17,20,15,19]])
      if(bay){
        const shape=new T.Shape(wing.map(([x,d])=>new T.Vector2(x,d)))
        const deck=new T.ShapeGeometry(shape)
        for(const y of [0,5.24]){
          const mat=new T.MeshStandardMaterial({color:y?walnut:'#74635d',roughness:y ? .78:.34,side:T.DoubleSide})
          const plane=new T.Mesh(deck,mat)
          plane.rotation.x=-Math.PI/2
          plane.position.y=y
          root.add(plane)
          assets.push(mat)
        }
        assets.push(deck)
        for(const lit of [false,true]){
          const geo=new T.CylinderGeometry(lit ? .147:.166,lit ? .147:.166,lit ? .024:.30,20)
          const material=lit?new T.MeshBasicMaterial({color:0xffedc8}):
            new T.MeshStandardMaterial({color:bronze,metalness:.58,roughness:.32})
          const cluster=new T.InstancedMesh(geo,material,lamps.length)
          lamps.forEach(([x,y,z],i)=>cluster.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y-(lit ? .162:0),z)))
          root.add(cluster)
          assets.push(cluster,geo,material)
        }
      }
      const plaque=document.createElement('canvas')
      plaque.width=1024
      plaque.height=128
      const ctx=plaque.getContext('2d')
      ctx.fillStyle='#574530'
      ctx.font='bold 68px sans-serif'
      ctx.textAlign='center'
      ctx.fillText('SALA NEZAHUALCÓYOTL',512,91,990)
      const texture=new T.CanvasTexture(plaque)
      texture.colorSpace=T.SRGBColorSpace
      const label=new T.Mesh(new T.PlaneGeometry(4.05,.51),
        new T.MeshStandardMaterial({map:texture,transparent:true,alphaTest:.35}))
      label.rotation.y=-Math.PI/4
      label.position.set(2.34,3.63,-7.44)
      root.add(label)
      const covers=G.sys.rainCovers??=new Map()
      // Four rain volumes at most. Keep the fine collision slices out of
      // the weather selector. Overlap the portico and hall at both seams.
      const east=bay?bay.path[0][0]:0
      const near=bay?east:4.5,far=bay?east:8.5
      covers.set(root,[{x:0,z:-2.8,w:6.32,t:5.6,bottom:-2.23,top:8.7},
        {x:(near-4.5)/2,z:-8.75,w:near+4.5,t:6.8,bottom:-.26,top:5.51},
        {x:(far-8.5)/2,z:-15.425,w:far+8.5,t:7.15,bottom:-.26,top:5.51}])
      if(bay){
        // Orient the last volume along the glazing. Project the actual
        // intermediate pier too, so a slight kink cannot leave a wet strip.
        const [a,b]=bay.path[0],[u,v]=bay.path[bay.path.length-1]
        const r=Math.atan2(v-b,u-a),length=Math.hypot(u-a,v-b)
        const edge=Math.min(...bay.path.map(([x,d])=>turn(0,0,-r,x-a,d-b)[1]))
        const depth=(19-b)*Math.cos(r)+.12
        const canopy=new T.Group()
        canopy.position.set(a,0,-b)
        canopy.rotation.y=r
        root.add(canopy)
        covers.set(canopy,[{x:(length-.15)/2,z:-(depth+edge)/2,
          w:length+.15,t:depth-edge,bottom:-.26,top:5.49}])
        assets.push({dispose(){covers.delete(canopy)}})
      }
      for(const [x,d,yaw] of seats){
        const room={get inside(){
          const p=G.player?.pos
          if(!p||!origin||Math.abs(p.y-origin.y-floor)>.76)return false
          const [u,z]=local(p.x-origin.x,p.z-origin.z)
          if(!inside(u,-z))return false
          const [along,back]=turn(0,0,-yaw,u-x,-z-d)
          return Math.abs(along)<1.52&&back<=.04&&back>=-1.5
        }}
        const [a,z]=world(x,-d)
        addBench(parent,new T.Matrix4().makeRotationY(angle+yaw).setPosition(a,base,z),origin,room)
      }
      const glass=new T.MeshStandardMaterial({color:0x809a9b,opacity:.32,transparent:true,
        roughness:.2,depthWrite:false})
      const trim=new T.MeshStandardMaterial({color:0xb48a54,metalness:.53,roughness:.4})
      const geo=new T.BoxGeometry(),mesh=new T.InstancedMesh(geo,glass,panes.length)
      panes.forEach((p,j)=>mesh.setMatrixAt(j,new T.Matrix4().makeRotationY(p.r)
        .scale(new T.Vector3(p.w,p.h,p.t)).setPosition(p.x,p.y,-p.d)))
      mesh.userData.lightSource=false
      mesh.onBeforeRender=update
      root.add(mesh)
      for(const leaf of leaves){
        const g=leaf.group=new T.Group()
        root.add(g)
        for(const [x,y,w,h,t,mat] of [[0,1.335,1.1,2.67,.035,glass],
          [-.52,1.335,.055,2.67,.07,trim],[.52,1.335,.055,2.67,.07,trim],
          [0,.1,1.1,.2,.07,trim],[0,2.62,1.1,.1,.07,trim],
          [-leaf.side*.43,1.15,.055,.56,.16,trim]]){
          const m=new T.Mesh(geo,mat)
          m.position.set(x,y,0)
          m.scale.set(w,h,t)
          g.add(m)
        }
      }
      refresh()
      if(bay)for(const x of [11,18.6]){
        const lamp=new T.PointLight(0xffe2c2,12,7,2)
        lamp.position.set(x,3.37,x===11?-15.5:-15.65)
        root.add(lamp)
      }
      for(const d of [11,17]){
        const lamp=new T.PointLight(0xffe2c2,18,9,2)
        lamp.position.set(0,4.96,-d)
        root.add(lamp)
      }
      mesh.addEventListener('dispose',()=>{
        covers.delete(root)
        release?.()
        if(wingRelease)wingRelease()
        for(const asset of assets)asset.dispose()
        label.geometry.dispose()
        label.material.dispose()
        texture.dispose()
        geo.dispose()
        glass.dispose()
        trim.dispose()
      })
      return true
    }}
}

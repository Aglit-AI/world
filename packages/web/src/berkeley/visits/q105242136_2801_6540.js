// map-ref: Q105242136 · UCLA Kaplan Hall (Humanities), 415 Portola Plaza
// https://www.openstreetmap.org/way/422876575  south pair 652165002,
// 9802660299 west of staircase 9802660298. OFM 20261220 14/2801/6540.
// https://slavic.ucla.edu/wp-content/uploads/2024/04/2024-California-Slavic-Graduate-Colloquium-Program-with-updated-Zoom.pdf#page=12
// https://dts.ucla.edu/classroom/kaplan-a65
// https://dts.ucla.edu/sites/default/files/media/images/KAPLAN_A65-Full_Room-320x213.jpg
// https://commons.wikimedia.org/wiki/File:2019_UCLA_Kaplan_Hall_2.jpg
import {installLifts} from '../libraryLifts.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'

const id='Q105242136',name='Kaplan Hall',sides=[-1,1]
const stone='#c2ac8d',brick='#94513d',oak='#653525',white='#eeeae0',ink='#282b32',grey='#939897',blue='#213b5b'
function inside(r,x,z){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6540)return
  const [cx,cz]=frame.position(34.0721,-118.442182)
  const found=[],houses=[]
  const refs=[[0,91.02,107.6],[2,67.77,119.97],[11,83.6,47.75],[18,66.78,22.03],
    [19,106.85,22.03],[20,107.34,107.6],[23,95.97,108.59],[24,94.98,107.6]]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r)continue
    houses.push(h)
    if(r.length!==25||h.rim.length!==1)continue
    const k=r.findIndex((_,k)=>refs.every(([n,a,b])=>{
      const [x,z]=r[(k+n)%25]
      return Math.hypot(x-cx-a,z-cz-b)<.6
    }))
    if(k>=0)found.push({h,r,edge:(k+24)%25})
  }
  if(found.length!==1)return
  const [{h,r,edge}]=found
  if(h.authored||h.protected||h.campusArt||h.profile||h.model||h.part||h.lift||h.tiered||h.residence)return
  const [a,b]=r[edge],[u,v]=r[(edge+1)%25]
  if(Math.abs(b-v)>.01||a-u<3.8)return
  const X=(a+u)/2-.23,Z=b
  const spans=[[-1.65,1.65,-16.65,0],[-24,-1.65,-16.65,-1.2],[-1.52,1.52,0,6]]
  for(const [l,t,n,s] of spans){
    for(const x of [l,t])for(const z of [n,s])if(z<0&&!inside(r,X+x,Z+z))return
    for(const other of houses){
      if(other===h)continue
      const q=other.rim[0]
      // Segment-box clipping catches a long side wing with both endpoints outside.
      for(let i=0;i<q.length;i++){
        const [x,z]=q[i],[u,v]=q[(i+1)%q.length]
        let low=0,high=1
        for(const [a,d,min,max] of [[x,u-x,X+l,X+t],[z,v-z,Z+n,Z+s]]){
          if(!d){if(a<min||a>max)high=-1;continue}
          const s0=(min-a)/d,s1=(max-a)/d
          low=Math.max(low,Math.min(s0,s1));high=Math.min(high,Math.max(s0,s1))
        }
        if(low<=high)return
      }
      for(const x of [l,(l+t)/2,t])for(const z of [n,(n+s)/2,s])
        if(inside(q,X+x,Z+z)&&!other.rim.slice(1).some(o=>inside(o,X+x,Z+z)))return
    }
  }
  const art=visit(X,Z,edge,u-X,a-X,r,spans)
  // Local beds along the landing. The upper walk, existing mapped trees
  // and Dickson Court remain separate. Species and spacing unverified.
  for(let k=0;k<9;k++){
    const x=X+9.35+.27*Math.sin(k*2.3),z=Z+1.45+k*1.26
    const trees=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))?.trees
    if(trees&&!trees.some(([a,b])=>Math.hypot(x-a,z-b)<.84))
      trees.push([x,z,'garden',{kind:k===4?'tree_round_a':'shrub',height:k===4?5.3:.68+.08*(k%3)}])
  }
  Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,height:20,levels:4,colour:brick,
    shape:'flat',pitched:false,unknown:false})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x-X,z-Z)||!!prior?.(x,z)
  }
}

function visit(X,Z,edge,left,right,ring,spans){
  const door={id:id+'-south',primary:true,x:X,z:Z-.17,normal:0,length:2.72,thresholdDepth:spans[2][3]+.17}
  const parts=[],hits=[],obstacles=[],footprints=[],chairs=[],lamps=[],leaves=[]
  const rooms=spans.slice(0,2).map(([x,u,z,v],i)=>({id:i?'A65':'south',name:i?'Kaplan A65':'South entrance',
    x,z,w:u-x,d:v-z,kind:i?'room':'hall',estimated:true}))
  const locate=(x,z)=>rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  const approach=(x,z)=>z>=0&&z<=6&&Math.abs(x)<=1.52
  const paved=(x,z)=>approach(x,z)||core(x,z)||onSteps(x,z)||z<=1&&z>=0&&Math.abs(x-flightX)<1.98
  const split=-1.65,center=-4.92,half=.74,H=3.34
  const fixed=[],openRows=[]
  function add(x,z,w,d,y,h,col,kind,trim=false){
    if(col)parts.push({x,z,w,d,y,h,col})
    if(!kind)return
    hits.push({x,z,w,d,y,h,trim})
    if(kind==='slab'||y>1.85)return
    const row=[x,y,z,w,h,d]
    fixed.push(row);obstacles.push(row)
    footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  const wall=(x,z,w,d,col=white,trim=false)=>add(x,z,w,d,0,H,col,'partition',trim)
  const fixture=(x,z,w,d,h)=>add(x,z,w,d,0,h,null,'furniture')
  // The room meshes below own the exposed top and soffit. Keep
  // contacts here and avoid covering the textures with a second box.
  for(const q of rooms){
    const x=q.x+q.w/2,z=q.z+q.d/2,classroom=q.id==='A65'
    add(x,z,q.w,q.d,-.21,.21,classroom?null:stone,'slab')
    add(x,z,q.w,q.d,H,.19,classroom?null:white,'slab')
  }
  wall(-12.825,-16.55,22.35,.2)
  wall(-23.9,-8.825,.2,15.25)
  wall(-12.825,-1.3,22.35,.2)
  for(const k of sides){
    const jamb=center+k*half,end=k<0?-16.45:0
    wall(split,jamb+k*.12,.18,.24,oak,true)
    wall(split,(jamb+k*.24+end)/2,.18,Math.abs(end-jamb)-.24)
  }
  add(split,center,.18,1.48,2.32,H-2.32,oak,'partition',true)
  // Base of the original recessed edge only. No change to the adjacent stairs.
  for(const [l,r] of [[left,-1.36],[1.36,right]])wall((l+r)/2,0,r-l,.24,stone,true)
  add((left+right)/2,0,right-left,.24,2.56,H-2.56,stone,'partition',true)
  add(0,.16,2.9,.12,2.6,.17,oak)
  for(const k of sides){
    add(k*1.46,.16,.18,.13,0,2.6,stone,'partition',true)
    add(k*1.46,.19,.26,.19,2.44,.15,stone)
  }
  // The hinge offset leaves the frame outside the return for every angle.
  function leaf(inner,k,width){
    const size=width-.06
    const rows=Array.from({length:5},()=>[0,0,0,0,inner?2.32:2.56,0])
    const p={inner,k,width,size,rows,t:0}
    leaves.push(p);obstacles.push(...rows)
    const [x,z,a]=pose(p,Math.PI/2)
    openRows.push([x,0,z,size*Math.abs(Math.cos(a))+.08*Math.abs(Math.sin(a)),
      rows[0][4],size*Math.abs(Math.sin(a))+.08*Math.abs(Math.cos(a))])
  }
  function pose(p,a){
    const arm=p.width-p.size/2-(p.inner?0:.004)
    return p.inner?[split-.14-arm*Math.sin(a),center+half-arm*Math.cos(a),Math.PI/2+a]:
      [p.k*(p.width-arm*Math.cos(a)),-.17-arm*Math.sin(a),-p.k*a]
  }
  for(const k of sides)leaf(false,k,1.36)
  leaf(true,1,1.48)
  // DTS A65 shows separate movable shells with a right-hand tablet.
  // Preserve the fitted layout. Use the shell and writing arm envelopes
  // for collision and M, leaving the open ends accessible off the aisle.
  const pitch=1.86,seatDepth=.55,seatTop=.48,backEdge=-.236-.068/2
  const tabletX=.325,tabletZ=.155,tabletW=.42,tabletD=.46
  const frontEdge=tabletX+tabletW/2,armEdge=.12-.065/2
  const chairFront=pitch+backEdge
  for(let i=0;i<10;i++)for(const start of [-15,-7.25]){
    const x=-5.82-i*pitch
    for(let j=0;j<5;j++){
      const z=start+j
      fixture(x+(backEdge+.26)/2,z,.26-backEdge,seatDepth,1.02)
      fixture(x+(armEdge+frontEdge)/2,z+tabletZ,frontEdge-armEdge,tabletD,.785)
      const aisleSide=start===-15&&j===4?1:start===-7.25&&j===0?-1:0
      chairs.push({x,z,aisleSide})
      add(x,z,.52,seatDepth,seatTop-.075,.075,'#626a74')
      // White shell and dark inset. The two shoulders leave the
      // central finger recess visible from the following row.
      add(x-.236,z,.068,.53,.48,.405,white)
      add(x-.236,z,.068,.39,.885,.087,white)
      for(const k of sides)add(x-.236,z+k*.135,.068,.12,.972,.048,white)
      add(x-.199,z,.006,.414,.55,.29,'#626a74')
      add(x,z,.085,.085,.08,.325,ink)
      add(x,z,.50,.44,0,.08,ink)
      add(x+.12,z+.31,.065,.055,.405,.32,ink)
      add(x+.12,z+.16,.075,.35,.33,.075,ink)
      add(x+tabletX,z+tabletZ,tabletW,tabletD,.725,.052,ink)
      add(x+tabletX,z+tabletZ,tabletW-.03,tabletD-.03,.777,.008,'#44474c')
    }
  }
  // Front writing wall, AV cart, projector and clear central presentation aisle.
  for(const z of [-12.85,-9.8,-6.75]){
    // Leave the full 24 cm jamb clear, including the marker tray.
    const a=z-1.495,b=Math.min(z+1.495,center-half-.24),d=b-a,m=(a+b)/2
    add(-1.785,m,.09,d,.86,1.47,grey,'partition')
    add(-1.84,m,.02,d-.08,.92,1.35,'#faf9ee','partition')
    add(-1.91,m,.16,d-.06,.83,.045,ink,'partition')
  }
  // DTS places a wired presentation station, clip-on and Catchbox
  // at the AV credenza. Keep everything inside its guarded footprint.
  fixture(-2.42,-6.58,.83,1.36,1.425)
  add(-2.42,-6.58,.81,1.32,0,1,ink)
  add(-2.42,-6.58,.83,1.36,1,.065,grey)
  add(-2.35,-6.58,.23,.42,1.065,.034,ink)
  add(-2.35,-6.58,.067,.098,1.099,.116,grey)
  add(-2.35,-6.58,.064,.61,1.215,.21,ink)
  add(-2.385,-6.58,.006,.565,1.232,.176,blue)
  add(-2.665,-6.58,.19,.49,1.065,.022,ink)
  for(let n=0;n<4;n++)add(-2.731+n*.044,-6.58,.029,.45,1.087,.004,grey)
  add(-2.43,-7.045,.21,.21,1.065,.21,blue)
  add(-2.43,-7.045,.14,.14,1.275,.008,ink)
  add(-2.38,-6.09,.19,.24,1.065,.033,grey)
  add(-2.38,-6.09,.05,.146,1.098,.025,ink)
  for(let j=0;j<8;j++)add(-2.827,-6.58,.004,.48,.39+j*.05,.023,grey)
  // The felt wall in the DTS view is perpendicular to the boards,
  // on the audience's left (north in this existing fitted room).
  const cells=[]
  for(let j=0;j<3;j++)for(let i=0;i<14;i++){
    if((i*5+j*3)%7===1)continue
    const x=-14.25+i*.8+(j%2)*.4,y=1.06+j*.696
    cells.push([x,y,(i+2*j)%3])
    add(x,-16.42,.8,.06,y-.462,.924,null,'partition')
  }
  add(-1.83,-9.75,.16,4.28,2.67,.17,ink)
  add(-7.3,-9.75,.09,.09,2.97,.37,ink)
  add(-7.3,-9.75,.54,.65,2.72,.25,white)
  for(let n=0;n<8;n++)add(0,-1.9-1.85*n,3,.016,0,.006,'#987c5c')
  for(const k of sides)add(-2.95,-9.75+k*2.55,.42,.42,H-.048,.048,grey)
  for(const x of [-9.6,-14.8])add(x,-8.8,.45,.45,H-.05,.05,white)
  for(const x of [-4.4,-9.6,-14.8,-20])for(const z of [-14.2,-10.6,-7,-3.4]){
    add(x,z,3.78,.41,H-.065,.065,ink)
    lamps.push([x,z])
  }
  for(const z of [-2,-7,-12]){
    add(0,z,1.4,.41,H-.065,.065,ink);lamps.push([0,z])
  }
  const review=fixed.concat(openRows)
  const plan={id:'A',floorLabel:'A',building:id,y:0,estimated:true,partial:true,revision:5,
    source:'https://slavic.ucla.edu/wp-content/uploads/2024/04/2024-California-Slavic-Graduate-Colloquium-Program-with-updated-Zoom.pdf#page=12',
    rooms,doors:[[0,-.17,2.72,0],[split-.14,center,0,1.48]],obstacles,footprints,windows:[],furniture:[],
    features:[{id:door.id,name:'Portola Plaza',kind:'exit',x:0,z:-.17,publicEntry:true,outdoors:true,to:[]},
      {id:'presentation',kind:'service',name:'Presentation area',x:-3.6,z:-8.9,to:[]},
      {id:'av',kind:'service',name:'AV credenza',x:-3.6,z:-6.58,to:[]}]}
  const plans=[plan]
  // Published routes, 2024 and 2026. Floor IDs and event rooms are from
  // UCLA. Room boundaries, core location and storey datums are inferred.
  // https://slavic.ucla.edu/event/undergraduate-conference-on-slavic-east-central-european-studies-2/
  // https://english.ucla.edu/author-in-residence/diana-khoi-nguyen/
  // https://complit.ucla.edu/event/meet-the-chair-and-director-of-undergraduate-studies/
  // https://complit.ucla.edu/event/work-in-progress-workshop-featuring-allison-kanner-botan-and-moises-machuca/
  const rise=4.56,north=-84.8,east=13.8,west=-22,pass=1.65
  const sx=-4,low=-27,high=-36,car=4.85,gate=-19.5,bankId=id+'-east'
  const inStair=(x,z)=>Math.abs(x-sx)<1.14&&z<=low&&z>=high
  const inLift=(x,z)=>Math.abs(x-car)<1.43&&z<gate&&z>gate-2.53
  const exterior=(edge+23)%25
  const landing=3.1,toe=14.3,flightZ=1,flightX=5.2
  const onSteps=(x,z)=>Math.abs(x-flightX)<=2.5&&z>=flightZ&&z<=toe
  const outsideDoor=id+'-steps'
  let bank,foot,stepDoor,stepContact,slide=0
  const stepsY=z=>rise+(foot-rise)*Math.min(1,Math.max(0,(z-landing)/(toe-landing)))
  const core=(x,z)=>z>=north&&z<=0&&x<=east&&x>=(z>=-16.65?-24:z< -64.9?-25.45:z< -59.2?-8.3:west)
  const bankSpec={id:bankId,levels:['A','1','2','3'],xs:[car],dir:1,z:gate,
    labels:{A:'A · A65',1:'1 · 135',2:'2 · Hunt Reading Room',3:'3 · Comparative Literature'}}
  const coords=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
  for(let n=0;n<4;n++){
    const y=n*rise,top=rise-.22,f=n===0?plan:{building:id,id:String(n),floorLabel:String(n),y,
      estimated:true,partial:true,revision:1,source:plan.source,rooms:[],features:[],doors:[],obstacles:[],footprints:[],furniture:[],windows:[]}
    if(n)plans.push(f)
    function area(name,a,b,l,r,kind='room'){
      f.rooms.push({name,x:a,z:l,w:b-a,d:r-l,kind,estimated:true})
    }
    function draw(x,z,w,d,h,t,color,collide=false){
      parts.push({x,z,w,d,y:y+h,h:t,col:color})
      if(collide)hits.push({x,z,w,d,y:y+h,h:t,trim:true})
    }
    function wall(x,z,w,d,c=white){
      draw(x,z,w,d,0,top,c,true)
      f.footprints.push({kind:'partition',points:coords(x,z,w,d)})
      f.obstacles.push([x,0,z,w,top,d])
    }
    function opening(x,z,w,side=false){
      f.doors.push([x,z,side?0:w,side?w:0])
      draw(x,z,side?.15:w,side?w:.15,2.54,top-2.54,white,true)
      for(const k of sides)draw(x+(side?0:k*w/2),z+(side?k*w/2:0),side?.2:.06,side?.06:.2,0,2.55,oak)
    }
    function item(x,z,w,d,h,c){
      draw(x,z,w,d,0,h,c,true)
      f.furniture.push([x,z,w,d])
      f.obstacles.push([x,0,z,w,h,d])
    }
    function slab(l,r,a,b){
      draw((l+r)/2,(a+b)/2,r-l,b-a,-.22,.22,n?'#b7ab95':'#99938b',true)
    }
    // Partition horizontal slabs in depth. Stairs and the two lift
    // landings use the same cuts throughout, right up to the top floor.
    for(const [a,b,l] of [[north,-64.9,-25.45],[-64.9,-59.2,-8.3],[-59.2,high,west],[low,gate-2.55,west],[gate,-16.65,west]]){
      slab(l,east,a,b)
    }
    slab(west,sx-1.14,high,low);slab(sx+1.14,east,high,low)
    slab(west,car-1.38,gate-2.55,gate);slab(car+1.38,east,gate-2.55,gate)
    if(n)slab(-24,east,-16.65,0)
    else slab(pass,east,-16.65,0)
    if(n===3)for(const [a,b,l] of [[north,-64.9,-25.45],[-64.9,-59.2,-8.3],[-59.2,-16.65,west],[-16.65,0,-24]])draw((l+east)/2,(a+b)/2,east-l,b-a,top,.18,white,true)
    // Continuous central hall. A65 owns the older southern stretch on A.
    area('Stair landing',sx-1.14,sx+1.14,high,low,'stairs')
    area('Elevator',car-1.38,car+1.38,gate-2.55,gate,'hall')
    area('Elevator lobby',pass,east,gate,-16.65,'hall')
    area('Central hall',-pass,pass,north,n?0:-16.65,'hall')
    area('Stair hall',-7,-pass,-39,-16.65,'hall')
    area('North passage',-8.3,-pass,-64.9,-59.2,'hall')
    f.doors.push([car,gate,1.56,0])
    f.features.push({id:bankId,kind:'lift',name:'Elevator',x:car,z:gate,liftDir:1,to:bankSpec.levels.filter(v=>v!==f.id)})
    for(const k of sides){
      f.footprints.push({kind:'partition',points:coords(car+k*1.44,gate-1.275,.12,2.55)})
      wall(sx+k*1.14,(low+high)/2,.11,low-high)
    }
    f.footprints.push({kind:'partition',points:coords(car,gate-2.49,2.8,.12)})
    if(n<3){
      f.features.push({id:id+'-up-'+n,kind:'stairs',name:'Stairs up',x:sx,z:low,to:[String(n+1)]})
      for(let j=0;j<26;j++)draw(sx,low+(high-low)*(j+.5)/26,2.28,(low-high)/26,
        rise*(j+.5)/26-.22,.22,j%2?'#ac9b86':'#b9a995')
    }else wall(sx,low,2.28,.12)
    if(n)f.features.push({id:id+'-down-'+n,kind:'stairs',name:'Stairs down',x:sx,z:high,to:[n===1?'A':String(n-1)]})
    else wall(sx,high,2.28,.12)
    // Each suite has a clear line from the central aisle to its opening.
    // Furnish along perimeter walls and preserve the transverse routes.
    function suite(label,l,r,a,b,style='office'){
      const right=l>0,entry=right?l:r,m=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a
      area(label,l,r,a,b)
      wall(m,a,w,.16)
      for(const sign of sides)wall(entry,z+sign*(d+1.72)/4,.16,(d-1.72)/2)
      opening(entry,z,1.72,true)
      const tail=right?r-1.15:l+1.15
      if(style==='books'){
        for(const sign of sides)for(const row of [-1,1]){
          const x=m+row*w*.26,q=z+sign*d*.28
          item(x,q,3.8,1.1,.76,'#9a6542')
          for(const u of [-1.35,0,1.35]){
            draw(x+u,q,.045,.045,.76,.35,ink)
            draw(x+u,q,.37,.26,1.11,.07,'#f5e1ae')
          }
        }
        for(let k=0;k<5;k++){
          const x=l+1.4+k*(w-2.8)/4
          item(x,a+.5,2.32,.54,2.48,oak)
          for(let j=0;j<5;j++)for(let q=0;q<7;q++)
            draw(x-.94+.312*q,a+.78,.286,.09,.18+.45*j,.28+.032*((j+q)%3),[blue,brick,'#897554','#4b654d'][(k+j+q)%4])
        }
      }else if(style==='class'){
        for(const sign of sides)for(let j=0;j<3;j++){
          const x=m+(j-1)*w*.24,q=z+sign*d*.26
          item(x,q,1.65,.64,.77,'#a67f5c')
          item(x-.65*(right?-1:1),q+.79,.48,.5,.46,blue)
        }
        draw(tail,z,.08,d*.45,.84,1.62,white)
      }else if(style==='wc'){
        for(const sign of sides){
          item(tail,z+sign*1.3,.68,.6,.5,white)
          item(m,z+sign*(d*.5-.54),1.52,.64,.86,white)
          draw(m,z+sign*(d*.5-.54),1.16,.49,.86,.042,'#9faebb')
        }
        f.features.push({id:id+'-wc-'+n,kind:'restroom',name:label,x:m,z,to:[]})
      }else for(const sign of sides){
        item(m,z+sign*d*.29,Math.min(3.6,w*.44),.88,.8,'#976740')
        draw(m,z+sign*d*.29,.77,.1,.8,.55,ink)
        draw(m,z+sign*d*.29+.06,.69,.026,.86,.38,'#406580')
        item(tail,z+sign*d*.28,.72,2.26,1.94,oak)
      }
      draw(m,z,2.24,.37,top-.08,.08,'#f3edda')
    }
    if(n){
      const course=['','135 · Classroom','235 · Hunt Memorial English Reading Room','348 · Seminar room'][n]
      suite(course,-24,-pass,-16.65,0,n===2?'books':'class')
      wall(-12.825,-.1,22.35,.18)
    }
    if(n===1){
      area('Portola Plaza entrance',pass,east,-16.65,flightZ,'hall')
      slab(2.2,8.1,0,flightZ)
      f.doors.push([flightX,flightZ,2.72,0])
      f.features.push({id:outsideDoor,name:'Portola Plaza steps',kind:'exit',x:flightX,z:flightZ,publicEntry:true,outdoors:true,to:[]})
      for(const sign of sides)item(10.7,-7+sign*3.3,3.5,.76,.48,oak)
    }else{
      suite(['Equipment room','','Reading room office','350A · Comparative Literature'][n],pass,east,-16.65,0,n===3?'class':'office')
    }
    const eastRooms=n===0?['Study room','Media lab','Restrooms','Seminar room','Workroom','Storage']:
      ['Seminar room','Study room','Restrooms','Faculty offices','Department office','Meeting room']
    for(let j=0;j<6;j++){
      const d=62.75/6
      suite(eastRooms[j],pass,east,-22.05-(j+1)*d,-22.05-j*d,j===2?'wc':j===0||j===3?'class':'office')
    }
    for(let j=0;j<2;j++)suite(j?'Teaching studio':'Tutorial room',west,-7,-16.65-(j+1)*11.175,-16.65-j*11.175,'class')
    for(let j=0;j<2;j++)suite(j?'Faculty offices':'Workroom',west,-pass,-39-(j+1)*10.1,-39-j*10.1)
    for(let j=0;j<2;j++)suite(j?'North seminar room':'Department office',-25.45,-pass,-64.9-(j+1)*9.95,-64.9-j*9.95,j?'class':'office')
    for(const [a,b,l] of [[north,-64.9,-25.45],[-64.9,-59.2,-8.3],[-59.2,-16.65,west],[-16.65,0,-24]])if(n||b!==0)wall(l,(a+b)/2,.16,b-a)
    wall(-16.875,-64.9,17.15,.16)
    wall(-15.15,-59.2,13.7,.16)
    wall(-4.325,-39,5.35,.16)
    if(n)wall(-23,-16.65,2,.16)
    wall(0,north,3.3,.16)
    for(let j=0;j<10;j++)draw(0,-3.7-j*8.48,1.34,.29,top-.1,.08,'#fff4db')
  }

  let origin,level,ground,last=0,grid
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-level:0
  function datum(x,z,y){
    if(onSteps(x,z))return stepsY(z)
    if(z>0&&Math.abs(x-flightX)<1.98)return rise
    if(inLift(x,z)){
      const h=bank?.unit.surface(x,z,null,y)
      if(h!=null)return h
    }
    if(inStair(x,z)){
      const frac=(z-low)/(high-low)
      return rise*(Math.max(0,Math.min(2,Math.round(y/rise-frac)))+frac)
    }
    return rise*Math.max(0,Math.min(3,Math.round(y/rise)))
  }
  function sync(p){
    const [x,z,a]=pose(p,p.t),c=Math.cos(a),s=Math.sin(a)
    if(p.group){
      p.group.position.set(x,0,z);p.group.rotation.y=a
    }
    if(p.hit)Object.assign(p.hit,{x:origin.x+X+x,z:origin.z+Z+z,c,s})
    for(let j=0;j<5;j++){
      const row=p.rows[j],d=p.size*(j-2)/5
      row[0]=x+d*c;row[2]=z-d*s
      row[3]=p.size*Math.abs(c)/5+.08*Math.abs(s)
      row[5]=p.size*Math.abs(s)/5+.08*Math.abs(c)
    }
  }
  // Signed clearance from the player's horizontal disc to the complete
  // framed panel, in the same axes used by sync and the collision store.
  function clearance(p,t,x,z,r){
    const [a,b,yaw]=pose(p,t),c=Math.cos(yaw),s=Math.sin(yaw)
    const u=Math.abs((x-a)*c-(z-b)*s)-p.size/2
    const v=Math.abs((x-a)*s+(z-b)*c)-.04
    return Math.hypot(Math.max(0,u),Math.max(0,v))-r
  }
  function occupies(p,y){
    return y<p.rows[0][4]&&y+1.8>0
  }
  function safe(p,goal,x,z,r){
    // Each half interval can move any point by at most R * delta/2.
    // Subdivide until clear. Hold the current pose on any uncertainty.
    const R=Math.hypot(p.width,.04)
    function clear(a,b,depth){
      const mid=(a+b)/2,d=clearance(p,mid,x,z,r)
      if(d<=.002)return false
      if(d>Math.abs(b-a)*R/2+.002)return true
      return depth>0&&clear(a,mid,depth-1)&&clear(mid,b,depth-1)
    }
    return clear(p.t,goal,9)
  }
  function mountAngle(p,ox,oz,y){
    const player=G.player,pos=player?.pos
    if(!pos||!occupies(p,pos.y-y))return
    const x=pos.x-ox,z=pos.z-oz,r=player.shape?.r??.4
    if(clearance(p,p.t,x,z,r)>=0)return
    // A restored guest can straddle the former threshold. Choose the
    // free endpoint before creating the new solid, never relocate them.
    const a=clearance(p,0,x,z,r),b=clearance(p,Math.PI/2,x,z,r)
    p.t=b>a?Math.PI/2:0
  }
  function move(){
    const pos=G.player?.pos
    if(!origin||!pos)return
    const t=performance.now(),step=Math.min(.08,(t-last)/1000)*4.6
    if(step<.002)return
    last=t
    const x=pos.x-origin.x-X,z=pos.z-origin.z-Z
    for(const p of leaves){
      const present=occupies(p,pos.y-origin.y-level)
      const near=present&&(p.inner?
        Math.abs(x-split)<3.55&&Math.abs(z-center)<2.1:Math.abs(x)<2.25&&Math.abs(z)<3.5)
      const goal=Math.min(Math.PI/2,Math.max(0,p.t+(near?step:-step)))
      if(goal===p.t)continue
      if(present&&!safe(p,goal,x,z,G.player.shape?.r??.4))continue
      p.t=goal
      sync(p)
    }
  }
  // Sample every strip along the full approach. Same a-c diagonal as quad.
  const dx=1.52/4
  function surface(x,z){
    const a=Math.min(8,Math.max(0,x/dx+4)),b=Math.min(12,Math.max(0,z*2))
    const i=Math.min(7,Math.floor(a)),j=Math.min(11,Math.floor(b)),u=a-i,v=b-j
    const l=grid[i],r=grid[i+1]
    return l[j]+(r[j]-l[j])*u+(l[j+1]-l[j])*v+Math.min(u,v)*(r[j+1]+l[j]-r[j]-l[j+1])
  }
  return {id,plans,door,entryId:door.id,approach:6,pitch:-.06,paved,
    floorMapBounds:{minX:X-29,maxX:X+15,minZ:Z-86,maxZ:Z+2},
    tickEntry(a,b){
      if(bank&&origin&&G.player?.pos){
        const x=a-X,z=b-Z,y=G.player.pos.y-bank.base
        bank.unit.tick(x,z,y,core(x,z))
        const h=bank.unit.surface(car,gate-1.275)
        bank.floor.top=bank.base+h;bank.floor.lo=bank.floor.top-.16
        if(stepDoor&&stepContact){
          const open=Math.abs(x-flightX)<2.5&&Math.abs(z-flightZ)<3&&Math.abs(y-rise)<1.65
          const t=Math.max(0,Math.min(1,slide+Math.min(.08,G.time.dt||0)*(open?1.35:-1.1)))
          const r=(G.player?.shape?.r??.4)+.055
          if(Math.abs(y-rise)>2.9||Math.abs(z-flightZ+.18)>r||x<flightX+Math.min(t,slide)*2.84-1.36-r||x>flightX+Math.max(t,slide)*2.84+1.36+r){
            slide=t
            stepDoor.position.x=flightX+t*2.84
            stepContact.x=origin.x+X+stepDoor.position.x
          }
        }
      }
      if(Math.abs(a-X)<7&&Math.abs(b-Z)<10||leaves.some(p=>p.t>0))move()
    },
    wall(){},roof(){return null},splitContact:i=>i===edge||i===exterior,
    blockedAt(a,b){
      const x=a-X,z=b-Z
      if(Math.abs(x)>45||Math.abs(z)>100)return false
      move()
      const floor=datum(x,z,feet())
      if(hits.some(p=>p.y<floor+1.8&&p.y+p.h>floor+.13&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      if(floor<.5)for(const p of leaves){
        const [u,v,t]=pose(p,p.t),c=Math.cos(t),s=Math.sin(t)
        if(Math.abs((x-u)*c-(z-v)*s)<p.size/2&&Math.abs((x-u)*s+(z-v)*c)<.04)return true
      }
      return !paved(x,z)&&inside(ring,a,b)
    },
    walkAt(a,b){
      if(!grid)return
      const x=a-X,z=b-Z
      if(!paved(x,z))return
      move()
      return approach(x,z)?surface(x,z):level+datum(x,z,feet())
    },
    mapAt(a,b,h){
      if(!origin)return
      const x=a-X,z=b-Z,y=h+ground(door.x,door.z)-level
      if(!core(x,z)||y<-.5||y>3*rise+3.9)return
      const f=bank?.unit.ridingFrom(x,z)??plans[Math.max(0,Math.min(3,Math.round(y/rise)))]
      if(f===plan&&Math.abs(x)<1.65&&z>-.17)return
      const r=f.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
      return {name,plans,id:f.id,room:r?.name??name,x,z,planAngle:0,obstacles:f.obstacles,outline:true,
        liftStops:bank?.unit.stops,reviewObstacles:f===plan?()=>leaves.every(p=>p.hit&&p.group?.parent)?review:obstacles:undefined}
    },
    interior(b,kit){
      origin=kit.offset;ground=kit.ground
      const {store,solid}=kit
      const xs=Array.from({length:9},(_,i)=>(i-4)*dx)
      level=Math.max(...xs.concat([-1.36,1.36]).map(x=>ground(X+x,Z)))+.10
      grid=xs.map(x=>Array.from({length:13},(_,n)=>{
        const g=ground(X+x,Z+n*.5)+.09
        return n===0?level:Math.max(g,level+(g-level)*n/12)
      }))
      foot=ground(X+flightX,Z+toe)+.085-level
      if(!origin||!store)return
      const ox=origin.x+X,oz=origin.z+Z,y=origin.y+level
      const hit=(x,z,w,d,a,t,trim=false)=>store.add(solid(ox+x,oz+z,w/2,d/2,0,y+a,y+t,'smooth',trim?{noGrip:true}:{}))
      if(!bank||bank.base!==y){
        bank?.unit.dispose()
        const root=new kit.T.Group(),fixed=[]
        root.position.set(X,level,Z)
        const remember=wall=>(...args)=>fixed.push([wall,args])
        const unit=installLifts({G,T:kit.T,root,base:y,plans,liftBanks:[bankSpec],fittedJambs:true,
          wall:remember(true),box:remember(false),zone(){}})
        bank={root,base:y,unit,fixed}
      }
      const live=bank
      for(const [wall,[a,h,d,w,t,l,c]] of live.fixed){
        kit.box(X+a,level+h+(wall?t/2:0),Z+d,w,t,l,0,c)
        if(wall)hit(a,d,w,l,h,h+t,true)
      }
      live.unit.bind((a,d,t)=>hit(a,d,1.57,t,0,3*rise+3.65,true))
      const carY=live.unit.surface(car,gate-1.275)
      live.floor=hit(car,gate-1.275,2.76,2.43,carY-.16,carY,true)
      kit.parent.add(live.root)
      kit.parent.addEventListener('removed',function release(){
        kit.parent.removeEventListener('removed',release)
        if(live.root.parent===kit.parent)live.unit.dispose()
      })
      for(let n=0;n<3;n++)store.add(solid(ox+sx,oz+(high+low)/2,1.14,(low-high)/2,0,y+n*rise-.22,y+(n+1)*rise,'smooth',{
        thick:.22,noGrip:true,sampleTop:(u,v)=>y+rise*(n+Math.max(0,Math.min(1,(v-oz-low)/(high-low))))}))
      store.add(solid(ox+flightX,oz+(flightZ+toe)/2,2.5,(toe-flightZ)/2,0,-Infinity,y+Math.max(rise,foot),'smooth',
        {sampleTop:(u,v)=>y+stepsY(v-oz)}))
      stepContact=store.add(solid(ox+flightX+slide*2.84,oz+flightZ-.18,1.36,.05,0,y+rise,y+rise+2.86,
        'smooth',{noGrip:true,sweepRadius:4.45}))
      hit(flightX,flightZ,3.96,.24,-10,rise,true)
      hit(flightX,flightZ,3.96,.24,rise+2.86,b.eave-level,true)
      for(const k of sides)hit(flightX+k*1.67,flightZ,.62,.24,rise,rise+2.86,true)
      for(const k of [-1,0,1])for(let j=0;j<11;j++){
        const z=landing+(j+.5)*(toe-landing)/11
        hit(flightX+k*2.39,z,.07,(toe-landing)/11,stepsY(z)-.24,stepsY(z)+.96,true)
      }
      for(const p of hits)hit(p.x,p.z,p.w,p.d,p.y,p.y+p.h,p.trim)
      hit((left+right)/2,0,right-left,.24,-10,0,true)
      hit((left+right)/2,0,right-left,.24,H,b.eave-level)
      store.add(solid(ox,oz+3,1.52,3,0,-Infinity,origin.y+Math.max(...grid.flat()),'roof',
        {sampleTop:(a,b)=>origin.y+surface(a-ox,b-oz)}))
      for(const p of leaves){
        mountAngle(p,ox,oz,y)
        const [x,z,t]=pose(p,p.t)
        p.hit=store.add(solid(ox+x,oz+z,p.size/2,.04,t,y,y+p.rows[0][4],'smooth',
          {noGrip:true,sweepRadius:1.7}))
        sync(p)
      }
    },
    drawElevation(b,{i,parent,T,box,quad,top}){
      if(!grid)return false
      if(i===exterior)return true
      if(i===(edge+20)%25){
        const [a,b0]=ring[i],[c,d]=ring[(i+1)%25]
        const point=(z,h)=>[a+(c-a)*(Z+z-b0)/(d-b0),h,Z+z]
        const face=(l,r,h,t)=>quad(point(l,h),point(l,t),point(r,t),point(r,h),brick)
        let start=b0-Z
        for(let j=0;j<14;j++){
          const z=-82+j*5.98
          for(const k of sides){
            const l=z+.77*k-.66,r=l+1.32
            face(start,l,level-9,top)
            let base=level-9
            for(let n=0;n<4;n++){
              const low=level+n*rise+.94
              face(l,r,base,low)
              base=low+2.32
            }
            face(l,r,base,top)
            start=r
          }
        }
        face(start,d-Z,level-9,top)
        return true
      }
      if(i!==edge)return false
      b.doors.push({...door,y:level})
      const block=(x,z,w,d,y,h,c)=>box(X+x,level+y+h/2,Z+z,w,h,d,0,c)
      block((left+right)/2,0,right-left,.24,-10,10,stone)
      block((left+right)/2,0,right-left,.24,H,top-level-H,brick)
      for(let n=0;n<4;n++){
        const y=H+.1+n*3.76
        if(y+3.42>top-level)break
        block((left+right)/2,.16,right-left,.16,y,.18,stone)
        for(const k of sides){
          block(.23+k*.73,.15,1.26,.1,y+.62,2.06,stone)
          block(.23+k*.73,.22,1.04,.055,y+.76,1.88,ink)
          for(const j of sides)block(.23+k*.73+j*.232,.26,.416,.03,y+.84,1.7,'#53677b')
          block(.23+k*.73,.285,1.04,.05,y+1.96,.055,stone)
        }
      }
      for(const p of parts)block(p.x,p.z,p.w,p.d,p.y,p.h,p.col)
      function pt(i,j){return [X+(i-4)*dx,grid[i][j],Z+j*.5]}
      for(let i=0;i<8;i++)for(let j=0;j<12;j++)
        quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),(i+j)%3?'#baaf9d':'#b7ac9a')
      const root=new T.Group()
      root.position.set(X,level,Z);parent.add(root)
      const cube=new T.BoxGeometry(),hex=new T.CylinderGeometry(1,1,1,6)
      const wood=new T.MeshStandardMaterial({color:oak}),rail=new T.MeshStandardMaterial({color:grey})
      const clear=new T.MeshStandardMaterial({color:'#a4c3cf',transparent:true,opacity:.27,depthWrite:false,roughness:.15})
      const glow=new T.MeshStandardMaterial({color:0xfff4dc,emissive:0xffecc0,emissiveIntensity:.83})
      const felt=[blue,'#606b7c',white].map(color=>new T.MeshStandardMaterial({color}))
      // A65 only. BoxGeometry top/bottom UVs run across x and z.
      // The texture includes alternating courses of carpet tiles
      // or four pale acoustic ceiling panels. No external texture IO.
      const finishes=[]
      function finish(q,ceiling){
        const canvas=document.createElement('canvas')
        canvas.width=canvas.height=256
        const ctx=canvas.getContext('2d')
        ctx.fillStyle=ceiling?'#a19d93':'#645f57';ctx.fillRect(0,0,256,256)
        for(let i=0;i<2;i++)for(let j=0;j<2;j++){
          ctx.save()
          ctx.translate(64+i*128,64+j*128)
          if(i!==j&&!ceiling)ctx.rotate(Math.PI/2)
          ctx.fillStyle=ceiling?'#e4e1d9':i===j?'#938877':'#908675'
          ctx.fillRect(-63,-63,126,126)
          for(let n=0;n<900;n++){
            ctx.fillStyle=ceiling?'#635e521c':n%2?'#453e3526':'#faf0db34'
            ctx.fillRect((n*71%1187)/10-60,(n*37%1201)/10-60,ceiling?1:4,1)
          }
          ctx.restore()
        }
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        map.wrapS=map.wrapT=T.RepeatWrapping
        map.repeat.set(q.w/(ceiling?2.4:1.2),q.d/1.2)
        const mat=new T.MeshStandardMaterial({map,roughness:.96})
        finishes.push(mat)
        form(root,q.x+q.w/2,ceiling?H+.095:-.105,q.z+q.d/2,q.w,ceiling?.19:.21,q.d,mat)
      }
      const classroom=rooms.find(q=>q.id==='A65')
      finish(classroom,false);finish(classroom,true)
      function form(group,x,y,z,w,h,d,mat,geo=cube){
        const o=new T.Mesh(geo,mat)
        o.scale.set(w,h,d);o.position.set(x,y,z);group.add(o)
        o.userData.glass=mat===clear
        return o
      }
      for(const p of leaves){
        const group=p.group=new T.Group(),h=p.rows[0][4]
        root.add(group)
        // The photographed A65 room door is opaque, with a bar.
        // Only the street pair retains glazing.
        if(p.inner){
          form(group,0,h/2,0,p.size,h,.062,wood).onBeforeRender=move
          for(const k of sides){
            form(group,0,1.03,k*.035,p.size-.18,.067,.008,rail)
            form(group,0,h-.17,k*.035,.44,.09,.008,rail)
          }
          sync(p)
          continue
        }
        const width=p.size-.21
        for(const k of sides)form(group,k*(p.size+width)/4,h/2,0,(p.size-width)/2,h,.08,wood)
        form(group,0,.49,0,width,.98,.08,wood)
        form(group,0,h-.07,0,width,.14,.08,wood)
        form(group,0,(h+.84)/2,0,width,h-1.12,.029,clear).onBeforeRender=move
        for(const k of sides)form(group,0,1.03,k*.031,p.size-.18,.071,.018,rail)
        sync(p)
      }
      for(const [x,y,k] of cells)
        form(root,x,y,-16.42,.46,.06,.46,felt[k],hex).rotation.x=Math.PI/2
      // 10 Oct 2019, Beyond My Ken, UCLA Kaplan Hall 1–3 (Commons).
      // Portola portal, iron handrails, upper arched openings and brick
      // strings. Keep the A-level path and its doors beside this flight.
      const plane=flightZ
      block(flightX,plane,3.96,.24,-10,rise+10,stone)
      for(const k of sides)block(flightX+1.67*k,plane,.62,.24,rise,2.86,stone)
      block(flightX,plane,3.96,.24,rise+2.86,top-level-rise-2.86,stone)
      block(flightX,(landing+plane)/2,5,landing-plane,rise-.24,.24,'#c5ad8c')
      for(let j=0;j<26;j++){
        const d=(toe-landing)/26,z=landing+d*(j+.5),h=stepsY(z)
        block(flightX,z,5,d,h-.29,.29,j<7?'#d8c6ac':j%2?brick:'#9f5947')
      }
      for(const k of [-1,0,1]){
        const x=flightX+k*2.39
        for(let j=0;j<=11;j++){
          const z=landing+j*(toe-landing)/11
          block(x,z,.047,.047,stepsY(z)-.07,1.03,ink)
        }
      }
      const fade='#cfb89b'
      for(const k of sides){
        block(flightX+k*1.72,1.23,.34,.38,rise,3.38,fade)
        block(flightX+k*1.72,1.28,.51,.43,rise+3.28,.28,stone)
        block(flightX+k*1.7,1.54,.21,.16,rise+2.21,.55,ink)
        block(flightX+k*1.7,1.63,.14,.08,rise+2.29,.36,'#fff1cb')
      }
      for(const n of [2,3]){
        const y=n*rise+.78,count=n===2?1:3,r=n===2?.77:.405
        for(let i=0;i<count;i++){
          const a=flightX+(i-(count-1)/2)*1.01
          block(a,1.14,r*2,.06,y,1.62,'#4c6074')
          block(a,1.19,.046,.06,y,1.62,stone)
          for(let j=0;j<16;j++){
            const w=r/8,u=-r+(j+.5)*w,h=Math.sqrt(r*r-u*u)
            block(a+u,1.14,w,.06,y+1.62,h,'#4c6074')
            block(a+u,1.17,w,.16,y+1.62+h,.18,fade)
          }
        }
      }
      for(let j=0;j<4;j++)block(flightX-1.52+j,1,.55,.6,top-level,.59,stone)
      // Glazed landings on the court side. One repeated sash per bay,
      // maintaining the measured slant of the long eastern edge.
      const eastPane=(z)=>14.08+.495*(z+85.57)/85.57
      for(let j=0;j<14;j++){
        const z=-82+j*5.98
        for(let n=0;n<4;n++){
          const y=n*rise+.94
          for(const k of sides){
            const d=z+k*.77,x=eastPane(d)
            block(x+.09,d,.15,1.39,y-.12,.14,stone)
            block(x+.09,d,.15,1.39,y+2.32,.14,stone)
            block(x+.11,d,.08,.046,y,2.32,stone)
            for(const t of sides)block(x+.09,d+t*.665,.14,.085,y,2.32,stone)
            for(let h=1;h<4;h++)block(x+.11,d,.07,1.36,y+.58*h,.047,ink)
          }
        }
      }
      const landingDoor=new T.Group()
      landingDoor.position.set(flightX+slide*2.84,rise,plane-.18)
      landingDoor.name=outsideDoor
      root.add(landingDoor)
      if(origin)stepDoor=landingDoor
      for(const k of sides){
        form(landingDoor,k*.68,1.43,0,1.25,2.74,.032,clear)
        form(landingDoor,k*1.315,1.43,0,.09,2.86,.096,wood)
        form(landingDoor,0,1.43+k*1.38,0,2.72,.1,.096,wood)
        form(landingDoor,k*.12,1.15,.054,.036,.52,.035,rail)
      }
      form(landingDoor,0,1.43,0,.09,2.86,.095,wood)
      const railLength=Math.hypot(toe-landing,rise-foot)
      for(const k of [-1,0,1])form(root,flightX+k*2.39,(rise+foot)/2+.96,(toe+landing)/2,.055,.065,railLength,rail)
        .rotation.x=Math.atan2(rise-foot,toe-landing)
      for(let j=0;j<14;j++)for(let n=0;n<4;n++){
        const z=-82+j*5.98
        for(const k of sides){
          const d=z+k*.77,x=eastPane(d)
          const pane=form(root,x+.025,n*rise+.94+1.16,d,.04,2.32,1.32,clear)
          pane.name=id+'/east/'+n+'/'+j+'/'+k
          pane.rotation.y=.00578
          pane.userData.lightSource=false
        }
      }
      for(const [x,z] of lamps){
        form(root,x,H-.08,z,x?3.58:1.28,.03,.24,glow)
        if(x&&z!==-10.6&&z!==-7)continue
        const light=new T.PointLight(0xfff1de,x?21:15,7,2)
        light.position.set(x,H-.14,z);light.userData.lightSource=true;root.add(light)
      }
      if(origin)for(const {x:a,z:d,aisleSide} of chairs){
        const area={get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||Math.abs(pos.y-origin.y-level)>.22)return false
          const x=pos.x-origin.x-X,z=pos.z-origin.z-Z
          const along=x-a,across=z-d
          if(Math.abs(along)>1.55||Math.abs(across)>1.1||locate(x,z)?.id!=='A65')return false
          // Only reattach the occupied place. Stand uses the room's
          // saved approach point, including a lateral aisle approach.
          if(player.seat?.bench)return Math.abs(along)<.29&&Math.abs(across)<.2
          const r=player.shape?.r??.40
          if(Math.abs(across)<=.42&&along>=frontEdge+r-.01&&along<=chairFront-r+.01)return true
          if(!aisleSide||Math.abs(along)>.26)return false
          const sideEdge=aisleSide>0?tabletZ+tabletD/2:seatDepth/2
          return across*aisleSide>=sideEdge+r&&across*aisleSide<=1.1
        }}
        addBench(parent,new T.Matrix4().makeRotationY(Math.PI/2)
          .scale(new T.Vector3(seatDepth/2.78,seatTop/.52,1)).setPosition(X+a,level,Z+d),origin,area)
      }
      const release=bindVisitSlab(ground,parent,[X,Z,1,0],[[west,east,0,59.2],[-8.3,east,59.2,84.8]])
      const releaseWing=bindVisitSlab(ground,parent,[X,Z,1,0],[[-25.45,-8.3,64.9,84.8],[-24,west,1.2,16.65]])
      const covers=G.sys.rainCovers??=new Map()
      const bounds=rooms.map(q=>({x:q.x+q.w/2,z:q.z+q.d/2,w:q.w,t:q.d,bottom:-.21,top:H+.19}))
      const retire=()=>covers.delete(root)
      const mount=()=>{if(root.parent===parent)covers.set(root,bounds)}
      mount()
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        parent.removeEventListener('removed',retire)
        parent.removeEventListener('added',mount)
        root.removeEventListener('removed',retire)
        retire();release?.();releaseWing?.()
        if(stepDoor===landingDoor)stepDoor=null
        for(const p of leaves)if(p.group?.parent===root)p.group=null
        for(const m of [wood,rail,clear,glow,...felt])m.dispose()
        for(const o of root.children)if(o.isLight)o.dispose?.()
        for(const m of finishes){m.map.dispose();m.dispose()}
        hex.dispose()
      })
      return true
    }}
}

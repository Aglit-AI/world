// map-ref: versailles-marbre-rdc · Cour royale, Cour de Marbre and vestibule.
// OpenStreetMap contributors, ODbL. OpenFreeMap 20261227_080001_pt 14/8288/5640.
// Threshold aligned to the long court's closing edge, grid (2094,577)–(2071,632).
// https://en.chateauversailles.fr/sites/default/files/file/av-archi-020519-planchebd.pdf#page=10
// https://en.chateauversailles.fr/marvels-palace
// https://bienvenue.chateauversailles.fr/fr/chateau/a-voir (Vestibule de Marbre)
// https://bienvenue.chateauversailles.fr/uploads/pointofinterest/photos_POI/chateau/chateau_lieu_vestibuleMarbre.jpg
// https://commons.wikimedia.org/wiki/File:Cour_de_Marbre_panoramic.jpg
// https://commons.wikimedia.org/wiki/File:Versailles_Château_de_Versailles_Cour_de_Marbre.jpg
// https://commons.wikimedia.org/wiki/File:Cour_royale_de_Versailles.jpg
// Historical view below the King's chamber. The room, material and column
// counts are documented. Dimensions, spacings, court grade, clock relief,
// seat positions and open centre leaves are estimates. The visitor map
// locates Entrance A at Dufour. No onward garden or ticketing route here.
// Galerie basse. The palace explicitly directs visitors across this room:
// https://www.chateauversailles.fr/sites/default/files/images/numerique-mesdames.pdf#page=7
// https://www.tanniou.com/versailles/plans/rdc02aa.jpg rooms 31 to 33
// https://www.tanniou.com/versailles/photos/vestmarbre1401.JPG (open axis)
// https://www.tanniou.com/versailles/photos/galbasse1401.JPG (vault and lanterns)
// https://www.tanniou.com/versailles/photos/galbasse1402.JPG (raised statue walk)
// https://www.tanniou.com/versailles/photos/galbasse1403.JPG (opposite view)
// Scale by the mapped 23.4 m court, not the bitmap's nominal print size.
// Fit the lower aisle inside the rear wall. No garden break or exit into
// Mesdames. Four risers and axial widths estimated from these views.
import {LANTERN} from '../../characters/look/palette.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='versailles-marbre',name='Château de Versailles · Vestibule de Marbre'
const source='https://bienvenue.chateauversailles.fr/fr/chateau/a-voir'
const sides=[-1,1],pi=Math.PI
const cream='#ebdbba',sand='#c1a888',pale='#e8e3d7',ink='#302e32',slate='#414b5e'
const red='#a45d48',rance='#7c3f41',gold='#e9b345',bronze='#955625',shade='#655550'
const glass='#4f6570',chalk='#d5cbae',steel='#5f7179'
function inside(r,x,z){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==8288||j!==5640)return
  const [cx,cz]=frame.position(48.804727716,2.120546401)
  let match
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(!ring||ring.length<80||b.hidden||b.part||b.lift||b.tiered||b.campusArt||
      b.authored||b.protected||b.profile||b.model||b.residence||b.reviewedShell)continue
    const front=ring.findIndex(([x,z],n)=>{
      const [u,v]=ring[(n+1)%ring.length]
      return Math.hypot((x+u)/2-cx,(z+v)/2-cz)<1.2&&
        Math.abs(Math.hypot(x-u,z-v)-23.43)<1&&x>u&&v>z
    })
    if(front<0)continue
    const [x,z]=ring[front],[u,v]=ring[(front+1)%ring.length]
    const X=(x+u)/2,Z=(z+v)/2,len=Math.hypot(x-u,v-z)
    const c=(x-u)/len,s=(v-z)/len,angle=Math.atan2(s,c)
    const world=(a,d)=>[X+c*a+s*d,Z-s*a+c*d]
    const local=(a,d)=>[(a-X)*c-(d-Z)*s,(d-Z)*c+(a-X)*s]
    const rings=b.rim.map(r=>r.map(p=>local(...p))),r=rings[0]
    if(![[12.4,29.1],[-10.9,29.5],[20.9,54.5],[-28.8,54.9],[31.4,102.1],[-27.6,102.5]]
      .every(([a,d])=>r.some(([q,t])=>Math.hypot(q-a,t-d)<1.65)))continue
    if(match)return
    match={b,front,world,local,angle,c,s,rings,len}
  }
  if(!match)return
  const {b}=match,art=fit(match)
  if(data.mask){
    const paved=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||!!paved?.(x,z)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
  // Preserve the tile's 11 m main envelope and holes. The attics and
  // roofs are individual court elevations, not a global rescale.
  Object.assign(b,handmade,{name,anchor:art.door,entryEdge:match.front,campusArt:art,
    tile:slate,colour:sand,shape:'flat',pitched:false})
}

function fit({world,local,angle,c,s,front,rings,len}){
  const [dx,dz]=world(0,0),r=rings[0],gap=1.22,W=5.08,D=10.65
  const bay=3.36,A=5.5*bay,step=.355,rise=.156,top=14.15,foot=top+4*step
  const end=24,low=-4*rise,axes=Array.from({length:11},(_,i)=>(i-5)*bay)
  const lintels=[[-1.8275,1.305],[1.8275,1.305],[-4.66,.84],[4.66,.84]]
  const piers=axes.slice(1).map(x=>x-bay/2)
  const statues=axes.filter(x=>Math.abs(x)>W)
  const lamps=[-4,-2,0,2,4].map(i=>[i*bay,3.26,-(foot+21.74)/2])
  const treads=Array.from({length:4},(_,i)=>[top+(i+.5)*step,-(i+1)*rise])
  const deck=z=>-rise*Math.max(0,Math.min(4,Math.ceil((-z-top)/step)))
  const door={id:id+'-cour',x:dx,z:dz,normal:angle,length:2*gap,primary:true}
  const plan={building:id,id:'RDC',revision:4,floorLabel:'RDC',y:0,source,
    estimated:true,partial:true,mapOrigin:'generated-collision',
    rooms:[{id:'vestibule',x:-W,z:-D,w:2*W,d:D,name:'Vestibule de Marbre',kind:'hall'}],
    features:[{id:door.id,x:0,z:0,kind:'exit',name:'Cour de Marbre',to:[],outdoors:true,publicEntry:true}],
    doorIds:[door.id],doors:[[0,0,gap*2,0]],windows:[],footprints:[],furniture:[],obstacles:[]}
  // One level with a short internal change in grade, not a lift or a
  // second floor. The eleven gaps share the same risers and footprint.
  const stairLabel='Galerie basse · 4 marches'
  plan.rooms.push(
    {id:'statues',x:-A,z:-top,w:2*A,d:top-D,kind:'hall',name:'Galerie basse · Sculptures'},
    {id:'descent',x:-A,z:-foot,w:2*A,d:foot-top,kind:'stairs',name:stairLabel},
    {id:'gallery',x:-A,z:-end,w:2*A,d:end-foot,kind:'hall',name:'Galerie basse'})
  for(const x of [-bay,0,bay])plan.doors.push([x,-D,x===0?2.35:1.76,0])
  for(const x of axes)plan.windows.push([x,-end,2.12,0])
  // One full-width flight split by the arcade. Keep the central marker
  // on the level lower landing. Both sides are RDC, with no floor link.
  const upper={floor:plan.id,x:0,z:-top+.5},lower={floor:plan.id,x:0,z:-foot-.5}
  plan.features.push({id:id+'-marches-5',kind:'stairs',x:lower.x,z:lower.z,
    name:stairLabel,to:[],estimated:true,steps:treads.length,sameFloorFlight:{upper,lower}})
  const blocks=[],seats=[],columns=[],obstacles=plan.obstacles
  function obstacle(x,z,w,d,lo,hi,kind='partition'){
    blocks.push({x,z,w,d,lo,hi})
    if(lo>=1.9||hi<.12)return
    obstacles.push([x,lo,z,w,hi-lo,d])
    plan.footprints.push({kind,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],
      [x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  for(const k of sides){
    obstacle(k*(W+.13),-D/2,.26,D,0,5.1)
    plan.windows.push([3.6*k,0,2.36,0])
    // Three jambs, only the middle opening is traversable. The regular
    // shell contact remains continuous across both closed lights.
    obstacle(k*(gap+W)/2,0,W-gap,.24,0,5.1)
    for(const u of [gap+.085,2.42,4.78])obstacle(k*u,.14,.17,.38,.01,5)
    // Parked leaf and its three vertical stiles.
    obstacle(k*(gap+.055),-.6175,.092,1.235,.02,4.21)
    for(const a of [1.69,4.43]){
      for(const z of [-1.44,-4.02,-6.62,-9.21]){
        columns.push([k*a,z])
        obstacle(k*a,z,.76,.76,0,5.1)
      }
      obstacle(k*(a<2?1.82:5.14),1.26,.59,.59,0,5.12)
    }
    for(const z of [6.8,15.1,23.4]){
      const x=k*(len/2-.99)+z*(k>0?.023:.027)
      seats.push([x,z,-k*pi/2])
    }
  }
  for(const [x,w] of lintels)obstacle(x,-D,w,.54,0,5.1)
  for(const k of sides){
    obstacle(k*(W+A)/2,-D,A-W,.48,0,5.1)
    obstacle(k*(A+.12),-(end+D)/2,.24,end-D,low,5.1)
    obstacle(k*(A-.345),-(foot+21.74)/2,.69,1.33,low,low+.99)
    obstacle(k*(A-.235),-(top+foot)/2,.47,foot-top,low,5.2)
    obstacle(k*(A-.235),-22.87,.47,2.26,low,5.2)
  }
  for(const x of piers){
    obstacle(x,-(top+foot)/2,.94,foot-top,low,5.2)
    obstacle(x,-22.87,.94,2.26,low,5.2)
  }
  for(const [i,x] of statues.entries()){
    obstacle(x,-11.55,1.13,1.06,0,2.87,'exhibit')
    plan.features.push({id:id+'-figure-'+i,x,z:-11.55,kind:'exhibit',
      name:'Sculpture',to:[],outdoors:false,estimated:true})
  }
  obstacle(0,-end-.12,2*A,.24,low,5.3)
  obstacle(0,-D/2,W*2,D,5.03,5.37)
  obstacle(0,-(D+end)/2,2*A,end-D,5.42,5.63)
  const inRoom=(x,z)=>z<=0&&z>=-end&&Math.abs(x)<(z<=-D?A:W)
  const inCourt=(x,z)=>Math.abs(x)<=11.6&&z>=0&&z<=29
  let floor,terrain,origin,samples
  const groundAt=(x,z)=>terrain(...world(x,z))
  // Match the rendered diagonals at the marble court. Keep the first
  // metre level at the central opening and blend to streamed ground.
  const nx=32,nz=40,pitch=.725
  function height(x,z){
    if(!samples)return floor
    const u=Math.max(0,Math.min(nx,x/pitch+nx/2)),v=Math.max(0,Math.min(nz,z/pitch))
    const i=Math.min(nx-1,Math.floor(u)),j=Math.min(nz-1,Math.floor(v))
    const a=u-i,b=v-j,q=j*(nx+1)+i
    return samples[q]*(1-Math.max(a,b))+samples[q+nx+2]*Math.min(a,b)+
      (a>b?samples[q+1]*(a-b):samples[q+nx+1]*(b-a))
  }
  const art={id,components:lamps.map((position,i)=>({id:id+'-lantern-'+i,glass:false,lightSource:true,
    light:{kind:'lamp',position,floorId:'RDC',color:'#ffdfae',control:'always',groupId:id}})),entryId:door.id,door,plans:[plan],approach:18,pitch:-.28,
    wall(){},roof(){return false},
    paved(px,pz,pad=0){
      const [x,z]=local(px,pz)
      if(z<=-D&&z>=-end-pad&&Math.abs(x)<=A+pad)return true
      return z>=-D-pad&&z<=130+pad&&Math.abs(x)<(z<30?12:z<55?18:27)+pad
    },
    splitContact(n,wall){
      if(n!==front)return false
      for(const k of sides)wall(...world(k*gap,0),...world(k*len/2,0))
      return true
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(inRoom(x,z)||inCourt(x,z)){
        return blocks.some(b=>b.lo<1.9&&Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2)||
          seats.some(([a,d])=>Math.abs(x-a)<.29&&Math.abs(z-d)<1.39)||
          (z>0&&inside(r,x,z))
      }
      return inside(r,x,z)&&!rings.slice(1).some(h=>inside(h,x,z))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(inRoom(x,z))return floor+deck(z)
      if(inCourt(x,z))return height(x,z)
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz)
      if(floor==null||!inRoom(x,z)||Math.abs(y+terrain(dx,dz)-floor-deck(z))>1.9)return
      return {name,plans:[plan],id:plan.id,x,z,room:plan.rooms[z> -D?0:z> -top?1:z> -foot?2:3].name,planAngle:-angle,
        obstacles,outline:true,
        // Sample the mounted walking surface in plan-relative metres.
        flightHeight(level,u,v){
          if(level===plan&&floor!=null&&inRoom(u,v))return art.walkAt(...world(u,v))-floor
        }}
    },
    outdoorTitleAt(px,pz,feet){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(z<=0||z>133||Math.abs(x)>(z<29?11:z<54?18:26)||Math.abs(feet-groundAt(x,z))>2)return
      return z<=29?'Cour de Marbre':'Cour royale'
    },
    interior(b,{store,offset,solid,ground,parent}){
      origin=offset;terrain=ground;floor=ground(dx,dz)+.31
      samples=[]
      for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
        const x=(i-nx/2)*pitch,z=j*pitch
        const t=Math.min(1,Math.max(0,(z-1.45)/6))
        const weight=Math.max(t,Math.min(1,Math.max(0,(Math.abs(x)-1.6)/4.6)))
        samples.push(floor+(groundAt(x,z)+.117-floor)*weight)
      }
      bindVisitSlab(ground,parent,[dx,dz,c,s],[[-W,W,0,D],[-1.47,1.47,-1.42,0]])
      bindVisitSlab(ground,parent,[dx,dz,c,s],[[-A,A,D,end]])
      if(!store||!offset)return
      function hit(x,z,w,d,a,h){
        const [u,v]=world(x,z)
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,angle,a+offset.y,h+offset.y,'smooth',{noGrip:true}))
      }
      for(const {x,z,w,d,lo,hi} of blocks)hit(x,z,w,d,floor+lo,floor+hi)
      hit(0,-D/2,W*2,D,floor-.3,floor)
      hit(0,-(D+top)/2,2*A,top-D,floor-.32,floor)
      for(const [d,y] of treads)hit(0,-d,2*A,step,floor+low-.29,floor+y)
      hit(0,-(foot+end)/2,2*A,end-foot,floor+low-.34,floor+low)
      for(const [x,z] of seats){
        const h=height(x,z)
        hit(x,z,.54,2.78,h-.19,h+.52)
      }
    },
    drawElevation(b,k){
      const [a,d]=r[k.i],[u,v]=r[(k.i+1)%r.length]
      const m=(a+u)/2,n=(d+v)/2
      if(k.i===front){
        pavilion(b,k,floor??k.base+.31)
        return true
      }
      // Only the actual court chain. Leave the rest of the palace and
      // all its interior courtyards to the normal footprint renderer.
      const distance=(k.i-front+r.length)%r.length
      if(distance>13&&distance<r.length-17)return false
      if(n<-.2||n>123||Math.abs(m)>42)return false
      wing(k,a,d,u,v)
      return true
    }
  }
  function wing(k,a,d,u,v){
    const l=Math.hypot(u-a,v-d)
    if(l<.03)return
    const ax=(u-a)/l,az=(v-d)/l,turn=angle-Math.atan2(az,ax)
    const point=(x,z)=>world(a+ax*x+az*z,d+az*x-ax*z)
    const near=(d+v)<113
    const datum=terrain?Math.max(k.base,terrain(...point(l/2,0))):k.base
    const h=near?10.95:12.3
    const put=(x,z,w,t,b,e,col)=>{
      const [X,Z]=point(x,z)
      k.box(X,datum+(b+e)/2,Z,w,e-b,t,turn,col)
    }
    put(l/2,0,l,.29,Math.min(-2,k.base-datum-.7),h,near?red:sand)
    for(const [y,t] of [[.45,.32],[5.22,.22],[h-.63,.14],[h-.39,.22],[h,.23]])
      put(l/2,.132,l+.03,.49,y-t,y,cream)
    if(l<2.8)return
    const count=Math.max(1,Math.round(l/(near?3.38:4.14))),w=l/count
    const roofPoint=(x,y,z)=>{
      const [X,Z]=point(x,z)
      return [X,datum+y,Z]
    }
    const ridge=near?3.81:2.44
    k.quad(roofPoint(0,h,.09),roofPoint(l,h,.09),roofPoint(l,h+ridge,-2.32),
      roofPoint(0,h+ridge,-2.32),slate)
    k.quad(roofPoint(0,h+ridge,-2.32),roofPoint(l,h+ridge,-2.32),
      roofPoint(l,h,-5.47),roofPoint(0,h,-5.47),'#4e5360')
    for(const x of [0,l])k.tri(roofPoint(x,h,.09),roofPoint(x,h+ridge,-2.32),roofPoint(x,h,-5.47),slate)
    put(l/2,-2.31,l,.15,h+ridge-.09,h+ridge+.08,near?gold:cream)
    for(let i=0;i<count;i++){
      const x=w*(i+.5),f=w*.51
      put(i*w+.12,.21,near?.21:.51,.27,.43,h-.61,cream)
      for(const y of [.76,5.69]){
        const H=y>3?h-6.74:3.78
        put(x,.17,f+.32,.18,y-.16,y+H+.14,cream)
        put(x,.285,f,.095,y,y+H,glass)
        put(x,.354,.065,.06,y,y+H,near?gold:chalk)
        for(let j=1;j<=3;j++)put(x,.352,f,.05,y+j*H/4-.031,y+j*H/4+.031,cream)
        put(x,.342,f+.43,.31,y-.16,y-.05,sand)
        if(near){
          // Bracket, neck and bust between the brick-panel openings.
          put(i*w+.12,.35,.39,.39,y+1.1,y+1.28,stoneTone)
          put(i*w+.12,.43,.42,.27,y+1.28,y+1.5,pale)
          put(i*w+.12,.43,.234,.22,y+1.5,y+1.81,cream)
        }
      }
      if(near){
        put(x,-.42,1.28,1.04,h+.25,h+1.87,bronze)
        put(x,.119,1.11,.16,h+.34,h+1.73,gold)
        put(x,.218,.82,.073,h+.42,h+1.61,ink)
        put(x,.27,.05,.04,h+.42,h+1.61,gold)
        for(let j=-3;j<=3;j++)put(x+j*.19,.17,.2,.21,h+1.66,h+2.13-Math.abs(j)*.11,gold)
      }
    }
  }
  const stoneTone='#bea986'
  function pavilion(b,k,F){
    const {T,parent,box,quad}=k
    const panes=[],shafts=[],marble=[],paving=[]
    function put(x,z,w,d,y,t,col,yaw=0){
      const [a,h]=world(x,z)
      box(a,F+(y+t)/2,h,w,t-y,d,angle+yaw,col)
    }
    function pt(x,y,z){
      const [a,d]=world(x,z)
      return [a,F+y,d]
    }
    function arc(x,y,z,rx,ry,thick,start,end,col,n=24){
      const p=(i,d)=>{const a=start+(end-start)*i/n;return pt(x+(rx-d)*Math.cos(a),y+(ry-d)*Math.sin(a),z)}
      for(let i=0;i<n;i++)quad(p(i,0),p(i+1,0),p(i+1,thick),p(i,thick),col)
    }
    function pair(x,z,base,h,capital,interior){
      const w=interior?.72:.57
      put(x,z,w,w,base,base+.26,shade)
      put(x,z,w+.04,w+.04,base+.26,base+.37,cream)
      for(const [y,end,r,col] of [[.37,.48,.32,chalk],[.48,h-.49,.266,rance],
        [h-.49,h-.345,.296,bronze],[h-.345,h-.19,.343,capital]]){
        const row=[x,base+y,z,r,end-y,col]
        if(col===rance)marble.push(row)
        else shafts.push(row)
      }
      put(x,z,w+.09,w+.09,base+h-.2,base+h,capital)
    }
    // A single room behind three separate lights. The centre pair is
    // held open against the reveals. Never put a pane across its clear path.
    b.doors.push({...door,y:F})
    for(const k of sides){
      put(k*(len/2+4.78)/2,0,len/2-4.78,.38,-2,11,red)
      for(const x of [gap+.085,2.42,4.78])put(k*x,.14,.17,.38,.01,5,cream)
      put(k*(gap+2.42)/2,0,2.42-gap,.35,-.33,5.04,cream)
      panes.push([k*3.6,2.11,.02,2.36,4.22,.021,0])
      for(let i=-2;i<=2;i++)put(k*3.6+i*.393,.045,.047,.076,.07,4.21,gold)
      for(let i=0;i<=7;i++)put(k*3.6,.052,2.36,.066,.04+i*.59,.094+i*.59,cream)
      // The open leaves park inside the entry, parallel to the path.
      put(k*(gap+.055),-.61,.087,1.21,.035,.46,bronze)
      panes.push([k*(gap+.055),2.28,-.61,.02,3.64,1.21,0])
      for(const d of [-1.195,-.605,-.04])put(k*(gap+.055),d,.092,.08,.02,4.21,gold)
      for(const y of [.49,1.4,2.31,3.22,4.13])put(k*(gap+.055),-.61,.09,1.2,y,y+.062,cream)
      for(const x of [1.82,5.14])pair(k*x,1.26,0,5.12,cream,false)
      for(const x of [6.82,9.97]){
        put(k*x,0.22,2.03,.14,.42,10.65,cream)
        for(const y of [.66,5.81]){
          put(k*x,.327,1.72,.07,y,y+4.02,steel)
          for(let m=-1;m<=1;m++)put(k*x+m*.43,.38,.05,.055,y,y+4.03,cream)
          for(let m=1;m<6;m++)put(k*x,.38,1.73,.055,y+m*.67,y+m*.67+.055,chalk)
        }
      }
    }
    put(0,0,10.22,.34,4.21,5.19,cream)
    put(0,.1,11.28,.36,5.19,11,cream)
    for(const y of [5.04,5.26,10.56,10.86])put(0,.15,len+.34,.74,y,y+.145,cream)
    put(0,-.4,10.82,.242,10.98,14.36,sand)
    for(const x of [-3.6,0,3.6]){
      put(x,.315,2.06,.09,5.6,8.77,glass)
      arc(x,8.77,.367,1.03,1.055,1.03,0,pi,glass)
      arc(x,8.77,.408,1.18,1.21,.15,0,pi,gold)
      for(let j=-2;j<=2;j++)put(x+.412*j,.4,.055,.05,5.6,8.79,cream)
      for(let j=1;j<=5;j++)put(x,.41,2.09,.05,5.6+j*.53,5.65+j*.53,cream)
      for(let j=1;j<6;j++){
        const a=j*pi/6
        quad(pt(x-.027,8.77,.418),pt(x+.027,8.77,.418),
          pt(x+Math.cos(a)+.025,8.77+Math.sin(a),.418),pt(x+Math.cos(a)-.025,8.77+Math.sin(a),.418),gold)
      }
      put(x,-.04,3.25,.72,11,14.24,cream)
      put(x,.346,1.58,.075,11.17,13.97,'#937d59')
      for(const j of [-1,0,1])put(x+j*.46,.401,.05,.065,11.18,13.98,gold)
    }
    // Gilded wrought balcony above the paired Rance shafts.
    put(0,.77,11.37,1.98,5.02,5.38,sand)
    put(0,.79,11.48,2.02,5.38,5.51,cream)
    for(const y of [5.56,6.33,6.46])put(0,1.737,11.13,.081,y,y+.057,bronze)
    for(let n=-25;n<=25;n++)put(n*.22,1.74,.038,.064,5.5,6.5,n%4?ink:gold)
    for(let n=-6;n<=6;n++)arc(n*.86,5.96,1.785,.308,.32,.042,0,2*pi,gold,12)
    for(const k of sides){
      put(k*5.54,.95,.066,1.61,5.51,6.47,bronze)
      for(const x of [1.8,5.25]){
        put(k*x,.418,.45,.32,6.5,9.79,chalk)
        put(k*x,.45,.75,.42,9.76,10,cream)
        put(k*x,.45,.64,.35,10,10.23,gold)
      }
    }
    // Mansard apron, round dormers and roof clock between paired returns.
    const L=len/2+.2
    quad(pt(-L,10.91,.22),pt(L,10.91,.22),pt(L,16.45,-2.47),pt(-L,16.45,-2.47),slate)
    quad(pt(-L,16.45,-2.47),pt(L,16.45,-2.47),pt(L,11,-8),pt(-L,11,-8),'#344152')
    for(const k of sides) {
      closeGable(k)
      for(const x of [6.91,9.94]){
        put(k*x,-1.1,1.42,1.26,12.52,14.58,slate)
        arc(k*x,13.56,-.4,.704,.88,.702,0,2*pi,ink)
        arc(k*x,13.56,-.376,.84,1.05,.157,0,2*pi,gold)
        put(k*x,-.34,.069,.061,12.72,14.43,gold)
        put(k*x,-.41,.28,.15,14.51,14.95,gold)
      }
    }
    function closeGable(k){
      const x=k*L
      quad(pt(x,10.91,.22),pt(x,16.45,-2.47),pt(x,11,-8),pt(x,10.89,-8),slate)
    }
    put(0,-2.45,len+.6,.25,16.35,16.56,gold)
    for(let i=-19;i<=19;i++)put(i*.617,-2.45,.139,.16,16.55,i%3?16.798:17.08,gold)
    put(0,.032,11.51,.87,14.09,14.48,cream)
    put(0,.12,11.6,.82,14.48,14.61,gold)
    for(let i=-18;i<=18;i++){
      const x=i*.286,y=.26+1.58*Math.exp(-x*x*.193)+.18*Math.cos(i*.86)
      put(x,0,.291,.67,14.55,14.56+y,i%4?cream:sand)
    }
    arc(0,15.35,.56,.87,.87,.869,0,2*pi,ink,40)
    arc(0,15.35,.584,1.05,1.05,.215,0,2*pi,gold,40)
    for(let i=0;i<12;i++){
      const a=i*pi/6
      arc(0,15.35,.599,.8,.8,.155,a-.048,a+.048,gold,2)
    }
    // Small finial sockets and limestone balusters above the cornice.
    for(const k of sides){
      for(const y of [11.03,11.84])put(k*8.5,.335,6.5,.255,y,y+.13,cream)
      for(let n=0;n<15;n++){
        const x=k*(5.53+n*.426)
        put(x,.32,.113,.155,11.14,11.85,cream)
        put(x,.32,.186,.192,11.34,11.52,chalk)
      }
      for(const x of [6,8.52,11]){
        put(k*x,.29,.47,.44,11.94,12.13,sand)
        put(k*x,.29,.25,.24,12.13,12.47,cream)
        put(k*x,.29,.436,.39,12.38,12.64,pale)
      }
    }
    // Decorative fixed hands, not an assertion of local time.
    for(const a of [.65,2.39]){
      const X=.62*Math.cos(a),Y=.62*Math.sin(a)
      quad(pt(-.033,15.35,.62),pt(.033,15.35,.62),pt(X+.03,15.35+Y,.62),pt(X-.03,15.35+Y,.62),gold)
    }
    // White stone panels, four files of Rance marble columns and sixteen
    // engaged pilasters. The gallery opens on the three plan openings.
    for(const k of sides){
      put(k*(W+.13),-D/2,.26,D,0,5.1,pale)
      for(let j=0;j<8;j++){
        const z=-(j+.5)*D/8
        put(k*(W-.071),z,.144,.41,0,5,rance)
        for(const y of [.12,.48,4.48,4.77])put(k*(W-.081),z,.2,.55,y,y+.11,cream)
      }
      for(const y of [.18,.42,4.47,4.9])put(k*(W-.024),-D/2,.084,D,y,y+.089,rance)
    }
    put(0,-D/2,2*W,D,5.03,5.37,cream)
    for(const z of [-1.44,-4.02,-6.62,-9.21])put(0,z,2*W,.55,4.88,5.03,chalk)
    for(const [x,w] of lintels){
      put(x,-D,w,.54,0,5.1,pale)
      for(const k of sides)put(x,-D+k*.285,w-.18,.042,.14,4.54,rance)
      for(const h of [.06,.31,4.34,4.54])put(x,-D,w+.02,.65,h,h+.11,chalk)
    }
    put(0,-D,2*W,.58,4.52,5.1,cream)
    for(const [x,z] of columns)pair(x,z,0,4.91,chalk,true)
    // The marble pavement and its darker double border share vertices
    // with the walking surface. The streamed Royal Court remains uncovered.
    function floorTile(x,z,w,d,heightAt,col){
      const v=(u,t)=>{const [a,b]=world(u,t);return [a,heightAt(u,t),b]}
      quad(v(x,z),v(x,z+d),v(x+w,z+d),v(x+w,z),col)
    }
    for(let j=0;j<20;j++)for(let i=0;i<18;i++)
      paving.push([-W+i*2*W/18,-D+j*D/20,2*W/18,D/20,0,(i+j)%2?ink:pale])
    // Galerie basse. Full-depth radial reveals, not flat arch decals.
    const limestone='#dfd3bc',vault='#e8e2d4',trim='#cbbfa8'
    const crown=5.42
    function arcade(z,depth){
      for(const x of piers){
        put(x,z,.94,depth,low,3.04,limestone)
        for(const y of [.07,1.56,2.95])put(x,z,.969,depth+.026,y-.043,y+.032,trim)
      }
      for(const x of axes){
        const radius=(bay-.94)/2
        const on=(i,k,cap=false)=>{
          const t=i*pi/16
          return pt(x+radius*Math.cos(t),cap?crown:3.04+1.23*Math.sin(t),z+k*depth/2)
        }
        for(let i=0;i<16;i++){
          for(const k of sides)quad(on(i,k),on(i+1,k),on(i+1,k,true),on(i,k,true),limestone)
          quad(on(i,-1),on(i+1,-1),on(i+1,1),on(i,1),i%3?chalk:trim)
        }
      }
      for(const x of piers)put(x,z,.94,depth,3.04,crown,limestone)
      for(const k of sides)put(k*(A-.235),z,.47,depth,low,crown,limestone)
    }
    arcade(-(top+foot)/2,foot-top)
    arcade(-22.87,2.26)
    // The long axis is transverse to the vestibule. Roll a pale barrel
    // vault over the lower aisle and put the lanterns on its centre line.
    const hy=-(foot+21.74)/2,radius=(21.74-foot)/2
    function ceiling(x,i){
      const t=i*pi/28
      return pt(x,4.27+1.135*Math.sin(t),hy+radius*Math.cos(t))
    }
    for(let i=0;i<28;i++)quad(ceiling(-A,i),ceiling(A,i),ceiling(A,i+1),ceiling(-A,i+1),
      [vault,'#ebe5d9','#ebe5d7',vault][i%4])
    put(0,-(end+D)/2,2*A,end-D,crown,5.63,vault)
    for(const [x,y,z] of lamps){
      put(x,z,.034,.034,y+.72,5.38,bronze)
      for(const k of sides)for(const j of sides){
        put(x+k*.303,z+j*.303,.032,.032,y-.48,y+.48,bronze)
        put(x+k*.137,z+j*.137,.047,.047,y-.27,y+.038,cream)
        put(x+k*.137,z+j*.137,.056,.056,y+.038,y+.148,LANTERN)
      }
      for(const h of [y-.49,y+.42])for(const k of sides){
        put(x+k*.301,z,.038,.64,h,h+.049,gold)
        put(x,z+k*.301,.64,.038,h,h+.049,gold)
      }
      put(x,z,.08,.08,y-.48,y+.75,bronze)
      put(x,z,.47,.47,y+.47,y+.55,bronze)
      put(x,z,.22,.22,y+.54,y+.73,gold)
      put(x,z,.43,.43,y-.323,y-.27,bronze)
    }
    // A light coloured closed rear reveal. No access beyond the active
    // model, and no views that pretend to be live garden geometry.
    put(0,-end-.12,A*2,.24,low,crown,stoneTone)
    for(const x of axes){
      put(x,-end+.022,2.42,.056,low,3.21,'#bec7ca')
      arc(x,3.19,-end+.073,1.204,1.1,1.099,0,pi,'#bec7ca')
      arc(x,3.19,-end+.08,1.18,1.06,.11,0,pi,cream)
      for(const a of [-1.08,0,1.08])put(x+a,-end+.118,.10,.13,low,3.23,pale)
      for(let n=0;n<6;n++)put(x,-end+.115,2.25,.108,low+.63*n,low+.63*n+.066,cream)
    }
    // Restrained carved volumes on square pedestals. Interpret the
    // posture and scale of the reliefs without naming individual works.
    function figure(x,z,y,turn,index){
      const pose=index%2?1:-1
      function course(h,t,a,d,b=x){
        shafts.push([b,y+h,z,a,t,d])
      }
      put(x,z,1.13,1.06,y,y+.47,chalk)
      put(x,z,1.16,1.08,y+.47,y+.544,pale)
      course(.54,.15,.42,cream)
      course(.68,.83,.31,vault)
      course(1.49,.63,.273,pale,x+pose*.056)
      course(2.09,.13,.303,cream,x+pose*.062)
      course(2.2,.15,.114,pale,x+pose*.071)
      course(2.32,.297,.176,vault,x+pose*.08)
      course(2.6,.078,.14,chalk,x+pose*.092)
      for(const k of sides){
        put(x+k*.302,z,.111,.155,y+1.59,y+2.074,cream,turn)
        for(let i=1;i<=3;i++)put(x+k*i*.076,z+.236,.05,.108,y+.67,y+1.38-i*.05,pale)
      }
    }
    for(const k of sides){
      put(k*(W+A)/2,-D,A-W,.48,low,5.42,limestone)
      put(k*(A+.12),-(end+D)/2,.24,end-D,low,crown,limestone)
      // The ends are closed in this visit. Retain the paired panel rhythm.
      for(const t of sides){
        const z=hy+t*1.84
        put(k*(A-.054),z,.11,1.71,low,3.39,cream)
        put(k*(A-.128),z,.062,1.47,low,3.16,'#958c7d')
        for(const h of [low+.14,low+1.22,low+2.51])put(k*(A-.172),z,.057,1.29,h,h+.92,'#ada696')
      }
      put(k*(A-.345),hy,.69,1.33,low,low+.99,chalk)
      for(const h of [.34,.49,3.89,4.15])put(k*(A-.362),hy,.713,1.39,h,h+.105,cream)
    }
    for(const [i,x] of statues.entries()){
      put(x,-D-.264,2.32,.09,0,3.38,trim)
      arc(x,3.36,-D-.322,1.16,1.05,1.045,0,pi,trim)
      arc(x,3.36,-D-.337,1.26,1.15,.104,0,pi,pale)
      figure(x,-11.55,0,pi,i)
    }
    // Same 4 rises, landings and centre lines as the collision and map.
    for(const [d,y] of treads){
      put(0,-d,2*A,step,low-.2,y,pale)
      put(0,-d-step/2+.019,2*A,.038,y-.047,y+.002,trim)
    }
    function checkers(z,d,n,y){
      for(let j=0;j<n;j++)for(let i=0;i<66;i++){
        const q=.56
        paving.push([-A+i*q,z+j*d/n,q,d/n,y,(i+j)%2?'#49454b':'#ebe7de'])
      }
    }
    checkers(-top,top-D,6,0)
    checkers(-end,end-foot,15,low)
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const b=Math.min(i,j,nx-1-i,nz-1-j)
      const dark=b===1||b===3||b>4&&((i%4===1||i%4===2)===(j%4===1||j%4===2))
      floorTile(-11.6+i*pitch,j*pitch,pitch,pitch,height,dark?'#555156':(i+j)%2?'#ded7c8':'#ebe2d4')
    }
    // Benches face each other across the walk. Always register at the
    // visible stone seat, never at the building centroid or estimated POI.
    if(origin)for(const [x,z,a] of seats){
      const [u,v]=world(x,z),y=height(x,z)
      box(u,y+.449,v,2.78,.142,.54,angle+a,stoneTone)
      for(const t of sides){
        const [X,Z]=world(x,z+t*1.04)
        box(X,y+.093,Z,.27,.578,.48,angle+a,shade)
      }
      addBench(parent,new T.Matrix4().makeRotationY(angle+a).setPosition(u,y,v),origin)
    }
    const root=new T.Group()
    root.position.set(dx,F,dz)
    root.rotation.y=angle
    parent.add(root)
    function batch(rows,geo,material,post){
      const mesh=new T.InstancedMesh(geo,material,rows.length)
      const matrix=new T.Matrix4(),color=new T.Color()
      rows.forEach(([x,y,z,w,h,d],i)=>{
        mesh.setMatrixAt(i,matrix.makeScale(w,h,post?w:d).setPosition(x,y+(post?h/2:0),z))
        if(post)mesh.setColorAt(i,color.set(d))
      })
      mesh.userData.lightSource=false
      root.add(mesh)
    }
    batch(panes,new T.BoxGeometry(),new T.MeshStandardMaterial({transparent:true,opacity:.22,
      color:0xabc6ce,roughness:.16,depthWrite:false}),false)
    batch(shafts,new T.CylinderGeometry(.96,1,1,14),new T.MeshStandardMaterial({roughness:.44}),true)
    // One local, non-emissive vein field. Cut stone samples different
    // regions of it. Replace the old faces rather than overlaying them.
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=256
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#fdfdfd'
    ctx.fillRect(0,0,256,256)
    let seed=1679
    const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
    for(let i=0;i<46;i++){
      let y=rnd()*354-120,slope=rnd()*.52+.19
      ctx.beginPath()
      ctx.moveTo(0,y)
      for(let u=4;u<=256;u+=4){
        slope=slope*.91+.036+(rnd()-.5)*.41
        y+=4*slope+(rnd()-.5)*3
        ctx.lineTo(u,y)
      }
      ctx.strokeStyle='rgba(81,70,68,.037)'
      ctx.lineWidth=4+rnd()*9
      ctx.stroke()
      ctx.strokeStyle='rgba(83,70,65,.126)'
      ctx.lineWidth=.7+rnd()*1.5
      ctx.stroke()
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const stone=new T.MeshStandardMaterial({map,roughness:.38,vertexColors:true})
    const pos=[],uv=[],rgb=[],indices=[],shadeTile=new T.Color()
    for(const [x,z,w,d,y,col] of paving){
      const n=pos.length/3,u=rnd()*.72,v=rnd()*.72
      const du=rnd()<.5?.25:-.25,dv=rnd()<.5?.25:-.25
      const a=u+Math.max(0,-du),b=v+Math.max(0,-dv)
      pos.push(x,y,z,x,y,z+d,x+w,y,z+d,x+w,y,z)
      uv.push(a,b,a,b+dv,a+du,b+dv,a+du,b)
      shadeTile.set(col).multiplyScalar(.98+rnd()*.056)
      for(let j=0;j<4;j++)rgb.push(shadeTile.r,shadeTile.g,shadeTile.b)
      indices.push(n,n+1,n+2,n,n+2,n+3)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const pavement=new T.Mesh(geo,stone)
    pavement.userData.lightSource=false
    root.add(pavement)
    const polished=new T.MeshStandardMaterial({map,roughness:.34})
    batch(marble,new T.CylinderGeometry(.96,1,1,14),polished,true)
    geo.addEventListener('dispose',()=>{stone.dispose();polished.dispose();map.dispose()})
  }
  return art
}

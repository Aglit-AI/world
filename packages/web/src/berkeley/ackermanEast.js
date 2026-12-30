// map-ref: Q105725129 · UCLA Ackerman Union, UCLA Store through Reflection Space · 2026-12-29
// https://www.openstreetmap.org/way/422876518 · east recess and connector
// node 652165012. OpenFreeMap 20261220 14/2801/6541, OSM contributors.
// https://www.asucla.ucla.edu/accessibility · public east F1 under bridge,
// F2 via Kerckhoff, public elevators B–3.
// https://static1.squarespace.com/static/61b244bd3419a10c6b5ea8d7/t/68363bace04c2d4a52b06e3c/1748384690395/Ackerman%2BUnion%2BMexican%2BQSR%2BRFP.pdf#page=7
// ASUCLA May 2025 A-1, east at bottom. East passage, public lift bank,
// food court seating and counter. P8 before/after finishes, plus corridor:
// https://images.squarespace-cdn.com/content/v1/61b244bd3419a10c6b5ea8d7/ad9348e0-bae3-479b-ab96-f2298f178157/Ackerman+Union.jpg
// https://www.asucla.ucla.edu/ucla/ackerman-union
// https://www.asucla.ucla.edu/venues-ackerman-union · AGB, BRR, 2408,
// 3508, Viewpoint and terrace event views (240629). Door positions,
// non-A-1 rooms, service circulation and floor heights are inferred.
import {installLifts} from './libraryLifts.js'
import {G} from '../core.js'
import {handmade} from './handmade.js'
import {addBench} from '../worlds/earth/benches.js'
// ASUCLA A-1 p7, dining tables south of the east concourse.
// https://dailybruin.com/2011/11/18/asucla_considering_interior_redesign_for_ackerman
// https://alumni.ucla.edu/campus-eats
import {bindReadingSlab,bindVisitSlab} from './terrain.js'

const id='Q105725129',name='Ackerman Union',source='https://static1.squarespace.com/static/61b244bd3419a10c6b5ea8d7/t/68363bace04c2d4a52b06e3c/1748384690395/Ackerman%2BUnion%2BMexican%2BQSR%2BRFP.pdf#page=7'
const stone='#d1bda0',oak='#985c36',steel='#54565b',blue='#224d79',cream='#efe6d3'
const signs=[-1,1]
function inside(x,z,r){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit
  }
  return hit
}

// Called only from the existing tile owner after both bridge corners match.
// Leave its end rail in place if the actual east recess cannot be acquired.
export function attachUnion(data,cx,cz,bridge,deck){
  const [X,n]=bridge[0],Z=(n+bridge[3][1])/2
  const candidates=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.protected||h.authored||h.campusArt||h.model||h.part||h.profile||h.lift||h.tiered)continue
    const ring=h.rim?.[0]
    if(!ring||![4,37].includes(ring.length))continue
    // OpenFreeMap 20261220 hides the 37-point parent (4228765182).
    // The mounted east food court is the four-point ring in 3315420.
    // Its NE corner starts the same wall but the edge continues south
    // another 56 m. Keep that return separate from both portal cuts.
    const edge=ring.findIndex(([x,z])=>Math.abs(x-X)<.02&&Math.abs(z-cz+13.72)<.6)
    if(edge<0)continue
    const at=k=>ring[(edge+k)%ring.length]
    const near=([x,z],a,b)=>Math.hypot(x-cx-a,z-cz-b)<.65
    if(ring.length===4){
      if(!near(at(1),-32.48,56.03)||Math.abs(at(1)[0]-X)>.02||
        !near(at(2),-75.51,55.53)||!near(at(3),-76.01,-13.23))continue
    }else if(Math.hypot(at(1)[0]-X,at(1)[1]-bridge[3][1])>.02||
      !ring.some(p=>near(p,-79.47,-41.92)))continue
    const holes=h.rim.slice(1)
    if(holes.some(r=>r.some(([x,z])=>x>=X-28&&x<=X&&z>=Z-7&&z<=Z+2)||inside(X-16,Z,r)))continue
    candidates.push({h,edge})
  }
  if(candidates.length!==1)return false
  const [{h,edge:corner}]=candidates
  let edge=corner,westWing
  // Insert the surveyed end of the recess as a collinear vertex.
  // district.js consumes one segment for both splitContact and drawElevation.
  // Keep the survey rings of alternate imports and resolve the roof level
  // for the east part, which has a nominal 5 m pre-enrichment height.
  // Only extend into the verified convex east block. Other host variants
  // retain the prior two-level visit, including any interior rings.
  const dining=h.rim.length===1&&h.rim[0].length===4
  if(h.rim[0].length===4){
    const [outer,...holes]=h.rim,ring=outer.slice()
    ring.splice(edge+1,0,[X,bridge[3][1]])
    h.rim=[ring,...holes]
  }
  // OpenFreeMap splits the store into two polygons sharing a 51 m
  // return. Join only the exact surveyed pair, once. The lower northern
  // apron carries the terrace rather than a second tower over its seats.
  if(dining){
    const matches=[]
    for(const cell of data.cells.values())for(const b of cell.houses){
      if(b===h||b.protected||b.authored||b.campusArt||b.model||b.part||b.profile||b.lift||b.tiered||b.rim?.length!==1)continue
      const ring=b.rim[0]
      if(ring.length!==27)continue
      const n=ring.findIndex(([a,d])=>Math.hypot(a-X+43.54,d-Z+10.89)<.65)
      if(n<0)continue
      const v=ring.slice(n).concat(ring.slice(0,n))
      if([[1,-43.04,40.56],[2,-66.8,41.55],[4,-68.8,34.64],[5,-69.3,8.9],[18,-47,-39.6]]
        .every(([k,x,z])=>Math.hypot(v[k][0]-X-x,v[k][1]-Z-z)<.7))matches.push({b,cell,v})
    }
    if(matches.length===1){
      const {b,cell,v}=matches[0]
      const ring=h.rim[0],east=ring.slice(edge).concat(ring.slice(0,edge))
      if(Math.hypot(east[4][0]-v[0][0],east[4][1]-v[0][1])<.05){
        westWing=v
        h.rim=[[...east.slice(0,4),...v.slice(1,9),[v[8][0],east[0][1]]]]
        cell.houses.splice(cell.houses.indexOf(b),1)
        edge=0
      }
    }
    h.height=16.9
    h.levels=3
  }
  const art=union(X,Z,h.rim,edge,deck,dining,westWing)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',pitched:false,unknown:false,colour:stone})
  // parks.flowerSite rechecks existing patches through roads.surface.
  // Use the same two slab bands as the local terrain cut and chain the
  // prior tile owner. The F1 path outside the sill stays untouched.
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x-X,z-Z)||!!prior?.(x,z)
  }
  // Layer-2 footway 511259480 is the same span already carried by
  // Kerckhoff. Its isolated viaduct tips slope back down to the F1 walk.
  // Retire only this deck's generated rails and support, leaving the
  // lower crossing, entrance paths and steps in their own cells.
  for(const cell of data.cells.values()){
    for(let k=cell.roads.length-1;k>=0;k--){
      const route=cell.roads[k][7]
      if(!route?.bridge||route.layer!==2||route.kind!=='footway'||route.path.length!==2)continue
      const [[x,z],[u,v]]=route.path
      if(Math.hypot(x-X,z-cz+1.85)<.08&&Math.hypot(u-bridge[1][0],v-Z)<.08)cell.roads.splice(k,1)
    }
  }
  return true
}

function union(X,Z,rings,edge,deck,dining,westWing){
  // Terrarium 14/2801/6541: about 126 m at the east sill, 127.4 m
  // under mid-span, 130.6 m at Kerckhoff Patio. Evaluate the mounted
  // triangle mesh at runtime; never use the street as the bridge datum.
  const door={x:X-.26,z:Z,length:2.4,normal:Math.PI/2,primary:true}
  const terraceBays=[-41.45,-36.55,-31.65,-26.75,-21.85]
  const terracePiers=[-43.9,-39,-34.1,-29.2,-24.3,-19.4]
  const plans=[],parts=[],lights=[],seats=[],leaves=[]
  const south=rings[0][(edge+1)%rings[0].length][1]-Z,north=rings[0][edge][1]-Z
  const far=south+14
  const inDining=(x,z)=>dining&&x>=-28&&x<=-12&&z>south&&z<=far
  const lift=-16,front=-4,back=-7
  const bank='ackerman-east-lift',service='ackerman-service-lift',storeLift='ackerman-store-lift'
  // ASUCLA accessibility, B exterior steps 1–4 and B interior steps
  // 3–6. IMG_1860 shows two steel cars in a shared sienna surround.
  // The NW car, exact bay spacing and common A landing are inferred.
  const pharmacy=-44.3,second=pharmacy+3.64
  const lowerBanks=[[-60,'ackerman-northwest-lift','Northwest lift'],
    [pharmacy,storeLift,'Store lift'],[second,'ackerman-store-east-lift','East store lift']]
  const bands=[[-28,0,-south,-front],[lift-1.6,lift+1.6,-front,-back]]

  function part(i,x,z,w,d,y,h,color,kind){
    parts.push({i,x,z,w,d,y,h,color,kind})
    if(!kind||kind==='slab')return
    const p=plans[i]
    p.obstacles.push([x,y,z,w,h,d])
    p.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  for(const i of [0,1]){
    const west=i?-19:-28,len=-west
    const p={building:id,id:String(i+1),floorLabel:String(i+1),revision:dining?3:2,estimated:true,partial:true,source,y:0,
      rooms:[{id:'east',name:i?'Bridge lobby':'Food court concourse',kind:'hall',x:west,z:front,w:len,d:south-front},
        {id:'cab',name:'Public lift',kind:'lift',x:lift-1.6,z:back,w:3.2,d:3}],
      doors:[[-.26,0,0,2.4],[lift,front,1.56,0]],features:[
        {id:'east-'+i,name:i?'Kerckhoff bridge':'East walk',kind:'exit',x:-.26,z:0,publicEntry:true,outdoors:true,to:[]},
        {id:bank,connectionId:bank,kind:'lift',name:'Public elevator',x:lift,z:front,to:[i?'1':'2']}],
      obstacles:[],footprints:[],windows:[],furniture:[]}
    plans.push(p)
    const wall=(x,z,w,d,c=cream)=>part(i,x,z,w,d,0,3,c,'partition')
    part(i,west/2,(front+south)/2,len,south-front,-.22,.22,i?oak:stone,'slab')
    if(!dining)wall(west+.1,(front+south)/2,.2,south-front)
    else p.doors.push([west,-.83,0,4.3])
    if(!dining)wall(west/2,south-.1,len,.2)
    else if(i){
      wall(-15,south-.1,8,.2);wall(-3.5,south-.1,7,.2)
      p.doors.push([-9,south,4,0])
    }
    else{
      // Leave a clear throat directly opposite the public lift, between
      // the existing southern bench backs and the east return.
      for(const [a,b] of [[west,-19.8],[-12.2,0]]){
        wall((a+b)/2,south-.1,b-a,.2)
        part(i,(a+b)/2,south-.22,b-a,.09,1.2,.16,blue)
        part(i,(a+b)/2,south-.22,b-a,.09,1.39,.045,'#e7b748')
        part(i,(a+b)/2,south-.215,b-a,.038,.02,.105,steel)
      }
      p.rooms.push({id:'dining',name:'Food court seating',kind:'room',x:-28,z:south,w:16,d:14,estimated:true})
      p.doors.push([-16,south,7.6,0])
      const center=south+7
      part(0,-20,center,16,14,-.22,.22,stone,'slab')
      part(0,-20,center,16,14,3,.2,cream,'slab')
      for(const k of signs)wall(-20+7.9*k,center,.2,14)
      for(const x of [-24.9,-15.1])wall(x,far-.1,5.8,.2)
      p.doors.push([-20,far,4,0])
    }
    for(const [a,b] of dining?[[west,lift-1.5],[lift+1.5,-10],[-7,0]]:[[west,lift-1.5],[lift+1.5,0]])
      wall((a+b)/2,front+.09,b-a,.18)
    if(dining)p.doors.push([-8.5,front,3,0])
    for(const k of signs){
      wall(-.08,k*1.5,.16,.6,steel)
      leaves.push({i,k,x:-.26,z:0,t:0})
    }
    for(let a=-2;a>west;a-=4){
      lights.push([i,a,-1])
      part(i,a,-1,1.6,.48,2.89,.08,'#fff0c7')
      part(i,a,-1,1.84,.68,2.97,.03,steel)
    }
    if(i)for(let x=-1;x>west;x--)part(i,x,(front+south)/2,.014,south-front,.001,.003,'#957e64')
    if(i)for(let z=-3;z<south;z++)part(i,west/2,z,len,.014,.004,.003,'#957e64')
    for(const x of i?[-7,-11]:[-6,-10,-21,-25]){
      seats.push([i,x,1.12])
      part(i,x,1.12,2,.66,0,.45,oak,'furniture')
      part(i,x,1.41,2,.1,.45,.46,blue,'furniture')
    }
    if(!dining){
      part(i,west/2,south-.22,len,.09,1.2,.16,blue)
      part(i,west/2,south-.22,len,.09,1.39,.045,'#e7b748')
    }
  }
  // Preserve the six existing sitting positions and their full footprints.
  // The cushion tops coincide with the registered .52 m seat height.
  const detail=(x,z,w,d,y,h,c)=>part(0,x,z,w,d,y,h,c)
  const espresso='#513628',linen='#ece3cf',aluminium='#a5a29b'
  for(const [i,x,z] of seats){
    for(const k of signs){
      part(i,x+k*.493,z-.055,.972,.535,.45,.07,'#384451')
      part(i,x+k*.493,z+.222,.972,.065,.52,.36,'#384451')
    }
  }
  // The public aisle stays open. Recess all fittings behind the counter edge.
  part(0,-24,-3,6,1.48,0,1.02,espresso,'furniture')
  detail(-24,-3,6,1.48,1.02,.1,linen)
  detail(-24,-2.245,5.96,.035,.13,.83,oak)
  for(let j=0;j<30;j++)detail(-26.9+j*.2,-2.215,.036,.03,.14,.81,'#c9925e')
  detail(-24,-2.216,6,.072,.96,.06,aluminium)
  detail(-24,-3.04,6.32,1.48,2.5,.36,espresso)
  detail(-24,-2.286,6.32,.04,2.56,.24,oak)
  for(const k of signs)detail(-24+k*2.93,-3.08,.14,1.34,1.12,1.38,oak)
  for(const x of [-26,-24,-22]){
    detail(x,-3.72,1.88,.12,1.54,.89,steel)
    detail(x,-3.647,1.78,.03,1.595,.78,'#253039')
    detail(x,-3.626,1.7,.02,2.22,.085,'#edb94d')
    for(let j=0;j<4;j++){
      detail(x-.21,-3.625,1.08-j*.11,.022,1.7+j*.13,.036,linen)
      detail(x+.65,-3.625,.21,.022,1.7+j*.13,.036,linen)
    }
    for(const k of signs)detail(x+k*.86,-2.58,.034,.04,1.12,.46,aluminium)
    detail(x,-2.58,1.76,.055,1.55,.035,aluminium)
    for(let j=0;j<3;j++){
      const a=x+(j-1)*.54
      detail(a,-2.98,.48,.55,1.12,.09,aluminium)
      detail(a,-2.98,.405,.48,1.21,.016,['#ce8c47','#859457','#b45131'][j])
    }
  }
  // May 2025 A-1 p8, post-vacancy view. White gridded ceiling and
  // painted utility runs step down just above the service canopy.
  for(const z of [-3.55,-2.86]){
    detail(-21.6,z,12.4,.16,2.88,.115,linen)
    for(const x of [-27,-24.5,-22,-19.5,-17])
      detail(x,z,.09,.25,2.87,.12,aluminium)
  }
  // Lower ceiling bays and timber over the access corridor. No beam
  // projects below 2.8 m over a walking surface.
  for(let a=-27;a<=-1;a+=2)detail(a,-1,.085,5.55,2.86,.14,linen)
  for(const z of [-3.42,-1.85,-.15,1.36])detail(-14,z,27.6,.095,2.84,.16,linen)
  for(let a=-12.5;a<0;a++)for(const z of [-2.64,.6])
    detail(a,z,.98,1.39,2.95,.05,a%2===-.5?'#b77545':'#a26540')
  for(const [a,b] of [[-14.4,-10],[-7,-.6],[-20.7,-17.6]]){
    detail((a+b)/2,-3.784,b-a,.08,.08,1.07,'#ad7951')
    detail((a+b)/2,-3.73,b-a,.06,1.15,.045,espresso)
    for(let x=a+.15;x<b;x+=.65)detail(x,-3.735,.028,.03,.08,1.07,espresso)
  }
  if(!dining)detail(-14,south-.215,27.6,.038,.02,.105,steel)
  if(dining){
    // Shared local centres for collision, map, seat registration and lights.
    // Two aisles around paired dining groups and a full-width cross aisle.
    for(const x of [-24,-16])for(const z of [south+4,south+10]){
      part(0,x,z,1.8,1.06,0,.77,null,'furniture')
      detail(x,z,1.8,1.06,.705,.065,linen)
      detail(x,z,1.73,1,.65,.055,espresso)
      for(const k of signs){
        detail(x+k*.64,z,.12,.59,.04,.61,steel)
        detail(x+k*.64,z,.46,.84,0,.04,steel)
        const a=x+k*2.46
        seats.push([0,a,z,-k*Math.PI/2,1.56])
        part(0,a,z,.62,1.56,0,.52,null,'furniture')
        part(0,a+k*.275,z,.07,1.56,.52,.42,blue,'furniture')
        for(const j of signs){
          detail(a,z+j*.58,.49,.065,0,.38,steel)
          detail(a,z+j*.386,.6,.758,.45,.07,'#384451')
        }
        detail(a,z,.62,1.56,.38,.07,oak)
        detail(a+k*.22,z,.04,1.52,.55,.34,'#384451')
      }
      lights.push([0,x,z])
      detail(x,z,1.78,.56,2.905,.095,steel)
    }
    for(const k of signs){
      const x=-20+k*7.75
      detail(x,south+7,.1,13.6,0,.11,steel)
      for(let j=0;j<17;j++)detail(x,south+.4+.8*j,.075,.78,.11,1.03,'#ad7951')
      detail(x,south+7,.12,13.6,1.14,.06,espresso)
    }
    for(let j=0;j<8;j++)detail(-27+2*j,south+7,.065,13.6,2.95,.05,linen)
    for(let j=0;j<7;j++)detail(-20,south+1+2*j,15.6,.065,2.9,.05,linen)
  }
  plans[0].features.push({id:'counter',name:'Food counter',kind:'service',x:-24,z:-1.6,to:[]})
  // Lower concourse ceiling ends at the shaft face. The second level
  // is supported by its own slab above this service space.
  part(0,-14,(front+south)/2,28,south-front,3,.2,cream,'slab')
  const left=westWing?-65.8:-42,links=[],slopes=[],portals=[],stairX=-35
  const east=-.42,run=10.8,start=4,end=start+run
  const stops=dining?['B','A','1','2','3']:['1','2']
  function space(i,key,label,a,b,c,d,kind='room'){
    plans[i].rooms.push({id:key,name:label,kind,x:a,z:c,w:b-a,d:d-c,estimated:true})
  }
  function slab(i,a,b,c,d,tone=stone){
    part(i,(a+b)/2,(c+d)/2,b-a,d-c,-.22,.22,tone,'slab')
  }
  function wall(i,a,b,c,d,h=3.75,tone=cream){
    part(i,(a+b)/2,(c+d)/2,b-a,d-c,0,h,tone,'partition')
  }
  function fixture(i,x,z,w,d,h,tone=oak){
    part(i,x,z,w,d,0,h,tone,'furniture')
    plans[i].furniture.push([x,z,w,d])
  }
  function gate(i,x,z,w=2.4,side=false){
    plans[i].doors.push([x,z,side?0:w,side?w:0])
    part(i,x,z,side?.18:w,side?w:.18,2.56,.4,blue,'slab')
    for(const k of signs)part(i,x+(side?0:k*(w/2+.055)),z+(side?k*(w/2+.09):0),.11,.18,0,2.56,steel,'partition')
  }
  function suite(i,key,label,a,b,c,d,style,face=-1){
    const x=(a+b)/2,z=(c+d)/2,l=face<0?c:d
    space(i,key,label,a,b,c,d)
    wall(i,a,a+.12,c,d)
    wall(i,b-.12,b,c,d)
    wall(i,a+.12,x-1.2,l-.075,l+.075)
    wall(i,x+1.2,b-.12,l-.075,l+.075)
    gate(i,x,l)
    const f=face<0?d-.15:c+.15
    wall(i,a+.12,b-.12,f-.075,f+.075,3.75,style==='meeting'?'#3384ac':cream)
    lights.push([i,x,z])
    part(i,x,z,1.84,.64,2.94,.04,steel)
    if(style==='meeting'||style==='office'){
      const span=Math.min(5,b-a-3.4)
      fixture(i,x,z,span,1.6,.75,'#d3b085')
      for(const k of signs)for(let q=0;q<Math.floor(span);q++){
        const u=x+q-(Math.floor(span)-1)/2
        fixture(i,u,z+k*1.31,.58,.55,.49,'#297da0')
        part(i,u,z+k*1.56,.58,.06,.49,.46,'#297da0')
      }
      part(i,x,f+.13*face,Math.min(b-a-1.4,4.5),.08,1.08,1.21,'#eceee9')
      part(i,x,z,.44,.4,2.65,.21,steel)
    }else if(style==='wc'){
      for(const k of signs){
        fixture(i,x+k*1.04,f+face*.8,.65,1.1,.48,'#efefeb')
        fixture(i,x+k*1.25,z,.86,.54,.83,stone)
      }
    }else if(style==='quiet'){
      for(const k of signs)for(let j=0;j<3;j++)
        part(i,x+1.7*k,z+(j-1)*1.45,1,1.2,.002,.014,'#5e7885')
      fixture(i,a+.52,z,.68,4,.75)
    }else if(style==='game'){
      fixture(i,x,z,1.52,2.74,.76,'#287972')
      part(i,x,z,1.72,.03,.76,.15,'#efe9db')
    }else if(style==='shop'||style==='plant'){
      for(const k of signs){
        const u=x+k*(b-a)*.31
        fixture(i,u,z,.88,d-c-3.5,1.49,style==='shop'?oak:steel)
        for(let j=0;j<4;j++)part(i,u,z,.94,d-c-3.4,.18+j*.34,.05,linen)
        if(style==='shop')for(let j=0;j<6;j++)for(let s=0;s<3;s++)
          part(i,u,z+(d-c-3.5)*((j+.5)/6-.5),.91,.49,.24+s*.34,.25,[blue,cream,'#ceab55'][(s+j)%3])
      }
    }else{
      const span=b-a-3.55
      fixture(i,x,z,span,1.02,1,style==='kitchen'?steel:oak)
      part(i,x,z,span+.12,1.14,1,.09,linen)
      for(const k of signs){
        part(i,x+k*span/4,z,span*.44,.13,1.16,.52,'#303946')
        fixture(i,x+k*span/4,f+face*.77,span*.45,.81,1.41,steel)
      }
    }
  }
  function row(i,list,a,b,c,d,face=-1){
    const width=(b-a)/list.length
    list.forEach(([label,style],k)=>suite(i,'bay-'+c+'-'+k,label,a+k*width,a+(k+1)*width,c,d,style,face))
  }
  function opening(n,i,label,a,along=false){
    const [u,v]=rings[0][n],[q,t]=rings[0][(n+1)%rings[0].length]
    const x=along?a:u-X+(q-u)*(Z+a-v)/(t-v)
    const z=along?v-Z+(t-v)*(X+a-u)/(q-u):a
    const key=id+'-'+n+'-'+plans[i].id
    // Cut the surveyed wall at x,z. Register the actual sliding track,
    // set inside the jamb, on both plans and on the exterior marker.
    const track={x:x+(along?0:n===1?-.16:.16),z:z+(along?.16:0)}
    portals.push({n,i,key,x,z,along,track})
    plans[i].features.push({id:key,name:label,...track,kind:'exit',publicEntry:true,outdoors:true,to:[]})
    plans[i].doors.push([track.x,track.z,along?2.4:0,along?0:2.4])
    for(const k of signs)leaves.push({i,k,...track,along,t:0})
    return {x,z}
  }
  if(dining){
    for(const label of ['B','A','3','R'])plans.push({building:id,id:label,floorLabel:label,revision:7,
      estimated:true,partial:true,source:'https://www.asucla.ucla.edu/ucla/ackerman-union',y:0,
      rooms:[],doors:[],features:[],footprints:[],windows:[],furniture:[],obstacles:[]})
    for(const i of [2,3,0,1,4]){
      const p=plans[i],finish=i===2?blue:i===1?'#c4bbae':stone
      p.revision=7
      if(i>1){
        space(i,'cab','Public lift',lift-1.5,lift+1.5,back,front,'lift')
        p.features.push({id:bank,connectionId:bank,kind:'lift',name:'Public elevator',x:lift,z:front})
        p.doors.push([lift,front,1.56,0])
      }
      const link=p.features.find(q=>q.id===bank)
      link.to=stops.filter(a=>a!==p.id);link.liftDir=1
      space(i,'north','North passage',left,east,-10.5,front,'hall')
      const banks=[[-31,service,'Service lift']]
      if(westWing&&[2,3].includes(i))banks.unshift(...lowerBanks)
      let u=left
      for(const [x,key,label] of banks){
        const ids=key===service?stops:['B','A']
        slab(i,u,x-1.5,-10.5,front,finish)
        slab(i,x-1.5,x+1.5,-10.5,-6.54,finish)
        space(i,key,label,x-1.5,x+1.5,-6.54,front,'lift')
        p.features.push({id:key,connectionId:key,kind:'lift',name:label,x,z:front,liftDir:1,to:ids.filter(id=>id!==p.id)})
        p.doors.push([x,front,1.56,0])
        u=x+1.5
      }
      slab(i,u,lift-1.5,-10.5,front,finish)
      slab(i,lift+1.5,east,-10.5,front,finish)
      slab(i,lift-1.5,lift+1.5,-10.5,-6.54,finish)
      const w=i===0?-28:i===1?-19:0
      slab(i,left,w,front,south,finish)
      space(i,'main','Main concourse',left,w,front,south,'hall')
      slab(i,left,-36.36,south,40,finish)
      slab(i,-33.64,i===0?-28:east,south,i===4?9:i===0?far:40,finish)
      if(i===4)slab(i,-33.64,-30,9,40,finish)
      if(i===0){
        slab(i,-12,east,south,far)
        slab(i,-33.64,east,far,40)
      }
      if(i!==4)slab(i,-41.95,east,40,57,finish)
      slab(i,-36.36,-33.64,south,start,finish)
      slab(i,-36.36,-33.64,end,40,finish)
      if(i===2)slab(i,-36.36,-33.64,start,end,finish)
      for(const x of [-36.4,-33.6]){
        wall(i,x-.04,x+.04,start,end,1,steel)
        part(i,x,(start+end)/2,.11,run,1,.08,oak)
      }
      space(i,'stairs','Union stair',-36.5,-33.5,start,end,'stairs')
      space(i,'upper','Stair landing',-39,-31,south,start,'hall')
      space(i,'lower','Stair landing',-39,-31,end,18,'hall')
      if(westWing){
        row(i,[
          [['Panda Express','kitchen'],['Dining service','kitchen'],['Kitchen','kitchen']],
          [['2408','meeting'],['2410','meeting'],['2412','meeting']],
          [['BearWear','shop'],['Academic essentials','shop'],['U See LA Optometry','office']],
          [['BookZone','shop'],['Campus Photo Studio','office'],['Bruin Health Pharmacy','counter']],
          [['3508','meeting'],['3608','meeting'],['3517','meeting']]
        ][i],left,-40,3.2,16.7)
        if(i!==1){
          row(i,[
            [['Food preparation','kitchen'],['Stockroom','plant'],['Dispatch','office']],
            [],
            [['Joe n’ Go','counter'],['UCLA Store Market','shop'],['Home and office','shop']],
            [['University Credit Union','office'],['Wescom Credit Union','office'],['Post Office','counter']],
            [['Student services','office'],['Conference office','meeting'],['Storage','plant']]
          ][i],left,-41,26,39.8)
        }
        space(i,'west','West arcade',left,-39,south,40,'hall')
      }
      if(i!==4)space(i,'rear','South passage',-41.95,east,40,57,'hall')
      space(i,'east-hall','East passage',-33.64,east,south,i===4?9:40,'hall')
      space(i,'stair-hall','Stair hall',-41.95,-30,south,40,'hall')
      if(i===2){
        for(let x=-65;x< -1;x+=2.8)if(x>=left)part(i,x,-1,.135,5.64,.003,.009,'#dbb453')
        for(const z of [-3.65,-.86,1.7])part(i,left/2,z,-left,.12,.004,.01,'#dbb453')
        for(const x of [-32,-27,-22,-17,-12,-7]){
          part(i,x,-1,.06,.06,2.96,.58,steel)
          part(i,x,-1,.37,.37,2.82,.18,'#ffefd7')
        }
      }
    }
    row(2,[['Apparel','shop'],['Beauty','shop'],['Gifts','shop']],-30,-.8,6,17)
    row(2,[['UCLA Store','shop'],['Course supplies','shop'],['Checkout','counter']],-30,-.8,21,36)
    row(2,[['Receiving','plant'],['Inventory','shop'],['Store office','office'],['Electrical','plant']],-41,-.8,43,56)
    row(3,[['Viewpoint Conference A','meeting'],['Viewpoint Conference B','meeting'],['Bruin Fun Zone','game']],-30,-.8,6,17)
    row(3,[['Bruin Custom Print','counter'],['Graduation Etc.','shop'],['Blood and Platelet Center','office']],-30,-.8,21,36)
    row(3,[['Bruin Buzz','counter'],['Taco Bell','kitchen'],['Carl’s Jr.','kitchen'],['Kikka Sushi','kitchen']],-41,-.8,43,56)
    row(0,[['Food preparation','kitchen'],['Panda Express kitchen','kitchen'],['Pantry','plant']],-31,-.8,43,56)
    row(0,[['Jamba','counter'],['Sweetspot','counter'],['Epicuria','kitchen']],-29,-.8,26,36)
    row(0,[['Restroom','wc']],-10,-.8,6,14)
    row(4,[['Bruin Reflection Space','quiet'],['Meditation room','quiet'],['Restroom','wc']],-30,-.8,2.8,8.75)
    row(4,[['Mechanical room','plant']],-42,-36.8,26,39)
    // Blue drapes and a broad unbroken floor under the two-storey hall.
    // AU venue views AG1 and BRR1 show the contrasting fields and piers.
    for(const i of [0,1,2,3,4]){
      if(westWing&&[0,2,3].includes(i)){
        const a=i===3?-20:i===0?-44:-29
        // The open portal runs directly through the shell at the north.
        wall(i,left,a-1.23,-10.54,-10.42,3.76)
        wall(i,a+1.23,east,-10.54,-10.42,3.76)
      }else wall(i,left,east,-10.54,-10.42,3.76,cream)
      if(i!==4)wall(i,-41.95,east,56.8,57,3.77)
    }
    space(4,'side','Service corridor',-33.64,-30,9,40,'hall')
    space(1,'ballroom','Ackerman Grand Ballroom',-30,east,9,54)
    wall(1,-30,-29.8,9,54,10)
    wall(1,-30,-10.6,9,9.2,10)
    wall(1,-7.4,east,9,9.2,10)
    gate(1,-9,9.1,3.2)
    wall(1,-30,east,53.8,54,10)
    for(let j=0;j<28;j++)part(1,-29.62,10+j*1.56,.25+(j%2)*.17,1.6,0,8.82,'#234d7b')
    for(const z of [14,23,32,41]){
      part(1,-15,z,6.6,6.6,.002,.008,'#5c5855')
      for(const x of [-25,-15,-5]){
        part(1,x,z,2,.54,9.12,.1,linen)
      }
    }
    part(1,-15,49,19,6,0,.32,'#4b3830','slab')
    part(1,-15,51,14,.28,1.17,5.9,linen)
    for(const x of [-24.5,-5.5])part(1,x,50,4,3,.32,7.88,blue,'partition')
    space(1,'stage','Stage access',-19,-11,44,51)
    for(let k=0;k<2;k++)part(1,-15,45.25+k*.5,4,.5,0,.11*(1+k),oak,'slab')
    if(westWing){
      space(1,'reception','Bruin Reception Room',left,-41,26,39.8)
      wall(1,left,-55,26,26.17,3.86,blue)
      wall(1,-52,-41,26,26.17,3.86,blue)
      gate(1,-53.5,26,3)
      wall(1,-41,-40.82,26,39.8)
      for(const x of [-61,-46])for(const z of [29,36]){
        wall(1,x-.4,x+.4,z-.4,z+.4,3.92,'#edc041')
        lights.push([1,x,z])
      }
    }
    // The south wing beyond the stage is reached around the west wall.
    row(1,[['Dressing room','office']],-40.9,-31.5,43,55)
    // Service openings and the large room clear of the stair landing.
    for(const i of [0,1,2,3,4])for(const z of [-8,-1.4,19]){
      for(let x=left+3;x< -27;x+=7){
        lights.push([i,x,z]);part(i,x,z,1.9,.61,2.94,.05,steel)
      }
    }
    if(westWing){
      // The pharmacy and studio face the student seating across
      // the A concourse. Leave both lift lobbies and door lanes clear.
      space(3,'student-lounge','Student lounge',-56,-46.6,-8.1,-3.25)
      for(const x of [-54.6,-51.3,-48]){
        seats.push([3,x,-5.05,0,2.14])
        fixture(3,x,-5.05,2.14,.69,.46,'#224d79')
        part(3,x,-5.34,2.14,.11,.46,.5,'#214163')
        for(const k of signs){
          part(3,x+k*.531,-4.994,1.04,.54,.46,.06,'#5582a6')
          part(3,x+k*.531,-5.254,1.04,.075,.52,.4,'#477498')
        }
        part(3,x,-5.06,2.18,.61,2.88,.055,steel)
        lights.push([3,x,-5.06])
      }
      for(const x of [-52.95,-49.65]){
        fixture(3,x,-5.05,.77,.72,.49,oak)
        part(3,x,-5.05,.8,.75,.49,.04,linen)
      }
      // ASUCLA IMG_1860. Tile stripes meet the two sills. Keep the
      // surround outside the moving brass returns and clear of the aisle.
      const post=(pharmacy+second)/2
      for(const i of [2,3]){
        wall(i,pharmacy+1.5,second-1.5,front-.16,front,3.32,'#965b46')
        for(const x of [pharmacy,second]){
          part(i,x,front+.08,1.87,.13,2.58,.74,'#a26450')
          part(i,x,front+.156,1.85,.046,2.56,.055,'#d7d5cd')
          for(const k of signs){
            part(i,x+.916*k,front+.156,.067,.046,0,2.59,'#d7d5cd')
            for(let j=0;j<4;j++)part(i,x+1.153*k,front+.083,.4,.14,j*.83,.82,
              j%2?'#a0614c':'#a76751')
          }
          if(i===2){
            part(i,x,-2.64,.22,2.64,.015,.004,'#efbf50')
            for(let j=0;j<11;j++)for(const k of signs)
              part(i,x+k*(.33+.135*(j%3)),front+.24+j*.231,.083,.083,.015,.004,'#81a0b4')
          }
        }
        for(let j=0;j<4;j++)part(i,post,front+.083,.93,.14,j*.83,.82,'#a3634e')
        part(i,post,front+.18,.16,.065,.91,.46,steel)
        part(i,post,front+.218,.062,.016,1.12,.062,'#eab848')
        part(i,post,front+.17,.3,.055,1.51,.26,blue)
        part(i,post,front+.206,.26,.02,1.56,.034,'#efbf50')
        part(i,post,front+.18,.029,.03,1.77,1.55,steel)
        part(i,post,-3.13,.025,.025,3.07,.37,steel)
        lights.push([i,post,-3.13,.34,.32])
        part(i,post,-3.13,.41,.39,2.94,.13,steel)
        if(i===2)part(i,post,-1.32,6.82,.23,.015,.004,'#efbf50')
      }
      // The second, service entrance faces the lower east path.
      opening(1,0,'Service entrance',19.5)
      space(0,'delivery','Delivery passage',east,0,18.3,20.7,'hall')
      slab(0,east,0,18.3,20.7)
      slopes.push({i:0,x:0,z:19.5,span:6,reverse:true})
      for(const [n,i,label,d] of [[7,2,'West Plaza',21.3],[7,0,'West dining entrance',21.3],[9,2,'UCLA Store',-.8]]){
        const {x,z}=opening(n,i,label,d)
        space(i,label,label,x-.18,left,z-1.22,z+1.22,'hall')
        slab(i,x-.18,left,z-1.22,z+1.22)
        if(i===2)slopes.push({x,z,i,span:x+75})
      }
      // The clear north facade east of the terrace doors faces the
      // canopy. Reserve the uninterrupted wall for the artwork owner.
      for(const [i,a,key] of [[0,-44,'Wescom Student Terrace'],[3,-20,'North ramp']]){
        const {z}=opening(12,i,key,a,true)
        space(i,key,key,a-1.24,a+1.24,z-.18,-10.5,'hall')
        slab(i,a-1.24,a+1.24,z-.18,-10.5)
      }
      for(const i of [2,3,0]){
        space(i,'terrace',i===0?'Wescom Student Terrace':i===3?'Bruin Viewpoint Room':'UCLA Store annex',-46,-18,-35,north,'hall')
        slab(i,-46,-18,-35,north)
        for(const x of [-45.9,-18.1]){
          if(i===3&&x===-18.1){
            wall(i,x-.09,x+.09,-35,-24.2,4,stone)
            wall(i,x-.09,x+.09,-21.8,north,4,stone)
            gate(i,x,-23,2.4,true)
          }else wall(i,x-.09,x+.09,-35,north,i===0?1:4,stone)
        }
        wall(i,-46,-18,-35,-34.8,i===0?1:4,stone)
      }
      opening(12,2,'Store annex',-29,true)
      space(2,'annex-entry','Annex entrance',-30.25,-27.75,north,-10.5,'hall')
      slab(2,-30.25,-27.75,north,-10.5)
      for(const x of [-36,-32,-28,-24]){
        fixture(2,x,-24,1.1,13,1.42,oak)
        for(const z of [-31,-29,-27,-25]){
          fixture(3,x,z,.86,.64,.47,steel)
          part(3,x,z+.29,.83,.06,.47,.55,steel)
        }
      }
      fixture(3,-29,-33,1.3,.81,1.18,oak)
      for(const x of [-34,-24])part(3,x,-34.66,3,.13,1.37,1.61,linen)
      // ASUCLA 240629_EVNT_0545 and 0531: concrete piers beneath bent
      // timber, blue bistro groups, potted greenery and parasols.
      for(const x of terracePiers){
        for(const z of [-34,-27]){
          wall(0,x-.48,x+.48,z-.48,z+.48,3.17,stone)
          for(let j=1;j<4;j++)part(0,x,z,1,1,j*.75,.034,'#94826c')
        }
        fixture(0,x,-32.94,1.32,.8,.65,'#ac6044')
        part(0,x,-32.94,1.39,.87,.62,.08,'#ce8057')
        part(0,x,-32.94,1.25,.73,.7,.008,'#543d2e')
        for(const z of [-34,-27]){
          part(0,x,z,.69,.78,3.15,.11,steel)
          for(const k of signs)part(0,x+k*.17,z,.055,.72,3.23,.47,steel)
        }
      }
      for(const x of terraceBays){
        for(const z of [-30.6,-20]){
          fixture(0,x,z,1.35,1.2,.78,null)
          part(0,x,z,1.35,1.2,.72,.06,z===-20?blue:aluminium)
          for(const k of signs){
            const a=x+k*1.14
            fixture(0,a,z,.52,.52,.47,null)
            part(0,a,z,.52,.52,.42,.05,blue)
            for(let n=0;n<3;n++)part(0,a+k*.23,z,.05,.5,.53+n*.13,.095,blue)
            for(const q of signs){
              part(0,x+k*.56,z+q*.49,.05,.05,0,.72,steel)
              for(const side of signs)part(0,a+side*.22,z+q*.21,.033,.033,0,side===k ? .88 : .42,aluminium)
            }
          }
          if(z===-20){
            part(0,x,z,.07,.07,.78,2.23,steel)
            part(0,x,z,.14,.14,2.98,.09,aluminium)
          }
        }
        seats.push([0,x,-33.55,0,2.04])
        fixture(0,x,-33.55,2.04,.64,.52,null)
        for(let j=0;j<5;j++){
          part(0,x,-33.79+j*.119,2.04,.104,.46,.06,oak)
          part(0,x,-33.83,2.04,.052,.53+j*.105,.093,oak)
        }
        for(const k of signs){
          part(0,x+k*.92,-33.55,.06,.58,0,.46,aluminium)
          part(0,x+k*.92,-33.83,.065,.065,.42,.64,aluminium)
        }
      }
      // West dining walk continues south to the plaza without obstructing
      // the lower entry. Steps meet the surveyed path at their foot.
      slab(0,-72.45,-68.6,19.8,22.8)
      space(0,'west-landing','West landing',-72.45,-68.6,19.8,22.8,'hall')
      slopes.push({i:0,x:-71.1,z:22.8,span:13,along:true})
      // Lower annex faces the NE path. Independent open landing and ramp.
      space(3,'ramp','North ramp',-18.1,-15.32,-24.24,-21.76,'hall')
      plans[3].features.push({id:'viewpoint-ramp',name:'North ramp',x:-18.1,z:-23,kind:'exit',publicEntry:true,outdoors:true,to:[]})
      for(const k of signs)leaves.push({i:3,k,x:-18.1,z:-23,t:0})
      slab(3,-18,-15.32,-24.24,-21.76)
      for(const z of [-24.3,-21.7])wall(3,-18,-15.3,z-.06,z+.06,1,steel)
      slopes.push({i:3,x:-15.32,z:-23,span:12,reverse:true})
    }
    const roof=plans[5],foot=rings[0].map(([a,d])=>[a-X,d-Z])
    roof.rooms.push({id:'roof',name:'Union roof',kind:'hall',x:left-4,z:north,w:4-left,d:70,visitRings:[foot]})
    wall(5,-36.36,-36.26,start,end,1.08,steel)
    wall(5,-33.74,-33.64,start,end,1.08,steel)
    wall(5,-36.36,-33.64,start,start+.1,1.08,steel)
    for(const x of [-25,-18,-11]){
      fixture(5,x,32,4,6,1.62,steel)
      for(let j=0;j<10;j++)part(5,x,28.97,3.7,.12,.12+.14*j,.055,linen)
    }
    for(const [a,b] of [[2,3],[3,0],[0,1],[1,4],[4,5]]){
      const key='union-stair-'+plans[a].id
      links.push({a,b})
      for(const [i,j,z] of [[a,b,start],[b,a,end]]){
        const p=plans[i]
        p.features.push({id:key+'-'+p.id,connectionId:key,name:'Union stair',kind:'stairs',x:stairX,z,to:[plans[j].id]})
        p.doors.push([stairX,z,2.56,0])
      }
    }
  }
  let origin,ground,low,rise,last=0,lifts,hit
  const height=i=>low+plans[i].y
  const shaft=(x,z)=>z>=-6.53&&z<front&&(Math.abs(x-lift)<=1.44||
    dining&&(Math.abs(x+31)<=1.44||westWing&&feet()< -2&&lowerBanks.some(([u])=>Math.abs(x-u)<=1.44)))
  const atFloor=y=>plans.reduce((best,p,i)=>Math.abs(height(i)-y)<Math.abs(height(best)-y)?i:best,0)
  const feet=()=>G.player.pos.y-origin.y-low
  const room=(x,z,i)=>plans[i].rooms.find(r=>r.id==='roof'?inside(x+X,z+Z,rings[0]):
    x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const inHall=(x,z,i)=>!!room(x,z,i)
  const live=[],reviewed=[],steps=[]
  function stair(x,z,h){
    if(Math.abs(x-stairX)>1.36||z<start||z>end)return
    for(const {a,b,n} of links){
      const y=plans[a].y+(plans[b].y-plans[a].y)*Math.min(n,1+Math.floor((z-start)/run*n))/n
      if(Math.abs(h-y)<1.63)return y
    }
  }
  function ramp(x,z,h){
    for(const p of slopes){
      const d=p.along?z-p.z:p.reverse?x-p.x:p.x-x
      if(d<0||d>p.span||Math.abs(p.along?x-p.x:z-p.z)>1.25)continue
      const y=plans[p.i].y+(p.to-plans[p.i].y)*d/p.span
      if(Math.abs(h-y)<1.9)return y
    }
  }
  function sync(p){
    const s=p.k*(.6+1.2*p.t)
    p.a=p.x+(p.along?s:0);p.d=p.z+(p.along?0:s)
    p.row[0]=p.a;p.row[2]=p.d
    if(p.mesh)p.mesh.position.set(p.a,plans[p.i].y+1.28,p.d)
    if(p.hit)Object.assign(p.hit,{x:origin.x+X+p.a,z:origin.z+Z+p.d})
  }
  function move(){
    if(!origin||!G.player?.pos)return
    const now=performance.now(),dt=Math.min(.06,(now-last)/1000)
    if(dt<.002)return
    last=now
    const pos=G.player.pos,x=pos.x-origin.x-X,z=pos.z-origin.z-Z,h=feet()
    for(const p of leaves){
      const near=Math.abs(p.along?z-p.z:x-p.x)<3.14&&Math.abs(p.along?x-p.x:z-p.z)<1.9&&Math.abs(h-plans[p.i].y)<1.68
      p.t=Math.max(0,Math.min(1,p.t+(near?1:-1)*dt*2.6))
      sync(p)
    }
  }
  for(const p of plans)p.rooms.sort((a,b)=>(a.kind==='hall')-(b.kind==='hall')||a.w*a.d-b.w*b.d)
  const ordered=dining?[2,3,0,1,4,5].map(i=>plans[i]):plans
  const level=()=>atFloor(feet()+low)
  function spans(n,emit,cap){
    const horizontal=n===12,A=rings[0][n],B=rings[0][(n+1)%rings[0].length]
    const begin=horizontal?A[0]-X:A[1]-Z,finish=horizontal?B[0]-X:B[1]-Z
    const stations=portals.filter(p=>p.n===n).sort((p,q)=>height(p.i)-height(q.i))
    const center=horizontal?null:stations[0].z
    const strip=(l,r,a,b)=>{
      if(r-l<.01||b-a<.01)return
      const t=((l+r)/2-begin)/(finish-begin)
      emit(A[0]-X+t*(B[0]-A[0]),A[1]-Z+t*(B[1]-A[1]),horizontal?r-l:.24,horizontal?.24:r-l,a,b-a,stone)
    }
    let y=-14
    for(const p of stations){
      const t=horizontal?p.x:center,h=plans[p.i].y
      strip(Math.min(begin,finish),Math.max(begin,finish),y,h)
      strip(Math.min(begin,finish),t-1.2,h,h+2.56)
      strip(t+1.2,Math.max(begin,finish),h,h+2.56)
      y=h+2.56
    }
    strip(Math.min(begin,finish),Math.max(begin,finish),y,cap)
  }
  // Estimated rear of the first-floor Panda Express checkout line.
  // Extend the mounted terrace anchor so the block owns both works.
  const experience=westWing?{id:'ucla-black-experience',x:X-61.5,z:Z+16.68,
    radius:4.115,courtRadius:7.4,indoorArtwork:true,view:[X-61.5,Z+21.55],
    get viewBase(){return low},
    edgeAt(dx,dz){return dz<0?Infinity:Math.hypot(Math.max(0,Math.abs(dx)-4.115),dz)}
  }:null
  if(experience)plans[0].features.push({id:experience.id,kind:'art',name:'The Black Experience',x:-61.5,z:16.68,to:[]})
  const mural=westWing?{otherWorks:[experience],id:'ucla-baca-tierra',x:X-30.3,z:Z+north-.245,
    radius:12.07,courtRadius:14.5,view:[X-30.3,Z-16.65],
    get viewBase(){return low},
    edgeAt(dx,dz){return dz>0?Infinity:Math.hypot(Math.max(0,Math.abs(dx)-12.07),dz)}
  }:null
  if(mural)plans[0].features.push({kind:'art',name:'La Memoria de la Tierra: UCLA',x:-30.3,z:north-.245,to:[]})
  return {id,art:mural,entryId:id+'-east',door,plans:ordered,approach:5,pitch:-.06,
    paved:(x,z)=>dining?(x>=left&&x<=0&&z>=-10.5&&z<40||westWing&&x>=-46&&x<=-18&&z>=-35&&z<=north):
      bands.some(([a,b,c,d])=>x>=a&&x<=b&&-z>=c&&-z<=d),
    wall(){},
    roof(b,cap){
      if(!dining)return null
      return {clipped:true,height:()=>cap,deckOpening:[[-36.36,start],[-33.64,start],[-33.64,end],[-36.36,end]].map(([x,z])=>[X+x,Z+z])}
    },
    splitContact:j=>j===edge||portals.some(p=>p.n===j),
    tickEntry(x,z){
      move()
      if(lifts&&origin&&G.player?.pos)lifts.tick(x-X,z-Z,feet(),true)
    },
    walkAt(u,v){
      if(!origin||!G.player?.pos)return
      const x=u-X,z=v-Z,h=feet()
      if(x>6||x< -76||z< -41||z>59)return
      move()
      if(shaft(x,z)){
        const y=lifts?.surface(x,z,undefined,h)
        if(y!=null)return low+y
        return
      }
      const step=stair(x,z,h)??ramp(x,z,h)
      if(step!=null)return low+step
      const i=level()
      if(inHall(x,z,i)){
        if(i===1&&dining&&Math.abs(x+15)<9.5&&z>=45&&z<=52)
          return height(i)+(z>=46?.32:Math.abs(x+15)<2?(z>=45.5?.22:.11):0)
        return height(i)
      }
    },
    blockedAt(u,v){
      if(!origin||!G.player?.pos||u>X+6||u<X-76||Math.abs(v-Z)>84)return false
      const x=u-X,z=v-Z,i=level(),h=feet()
      move()
      for(const p of leaves)if(p.i===i&&Math.abs(x-p.a)<p.row[3]/2&&Math.abs(z-p.d)<p.row[5]/2)return true
      if(shaft(x,z))return lifts?.surface(x,z,undefined,h)==null
      if(inHall(x,z,i))return plans[i].obstacles.some(([a,y,b,w,t,d])=>y+t+plans[i].y>h+.13&&y+plans[i].y<h+1.85&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
      return inside(u,v,rings[0])&&!rings.slice(1).some(r=>inside(u,v,r))
    },
    mapAt(u,v,h){
      if(!origin)return
      const x=u-X,z=v-Z,y=h+ground(door.x,Z),i=atFloor(y),ride=lifts?.ridingFrom(x,z),p=ride??plans[i]
      const q=room(x,z,i),s=stair(x,z,y-low)
      const eastLimit=q?.id==='delivery'?-.16:-.26
      if(!ride&&(!q||x>eastLimit||s==null&&Math.abs(y-height(i))>2.1))return
      return {name,plans:ordered,id:p.id,room:ride||shaft(x,z)?'Elevator':s!=null?'Union stair':q.name,x,z,
        planAngle:0,obstacles:live,liftStops:()=>lifts?.stops()??[],reviewObstacles:()=>leaves.every(l=>l.hit&&l.mesh)?reviewed:live,outline:true}
    },
    interior(b,kit){
      ground=kit.ground;origin=kit.offset
      low=Math.min(ground(X,Z)+.055,deck(ground)-3.56)
      rise=deck(ground)-low
      plans[1].y=rise
      if(dining){
        plans[2].y=-8.32;plans[3].y=-4.16;plans[4].y=rise+4.54;plans[5].y=b.eave-low
      }
      live.length=reviewed.length=steps.length=0
      for(const p of plans)for(const [x,y,...rest] of p.obstacles){
        const row=[x,y+p.y,...rest]
        live.push(row);reviewed.push(row)
      }
      if(!origin||!kit.store)return
      const a=X+origin.x,bz=Z+origin.z,y=low+origin.y
      hit=(x,z,w,d,l,t,r=0)=>kit.store.add(kit.solid(a+x,bz+z,w/2,d/2,0,y+l,y+t,'smooth',{noGrip:true,sweepRadius:r||undefined}))
      for(const x of [-26,-24,-22])hit(x,-2.58,1.7,.022,1.12,1.55)
      for(const p of parts)if(p.kind){
        const h=plans[p.i].y+p.y
        hit(p.x,p.z,p.w,p.d,h,h+p.h)
      }
      for(const p of leaves){
        const h=plans[p.i].y,w=p.along?1.2:.09,d=p.along?.09:1.2
        p.row=[0,h,0,w,2.56,d]
        sync(p)
        live.push(p.row)
        reviewed.push([p.x+(p.along?p.k*1.8:0),h,p.z+(p.along?0:p.k*1.8),w,2.56,d])
        p.hit=hit(p.a,p.d,w,d,h,h+2.56,2.1)
      }
      for(const n of new Set(portals.map(p=>p.n)))spans(n,(x,z,w,d,l,t)=>hit(x,z,w,d,l,l+t),b.eave-low)
      for(const f of links){
        const lo=plans[f.a].y,dy=plans[f.b].y-lo,n=f.n=Math.ceil(dy/.17)
        for(let j=0;j<n;j++){
          const z=start+run*(j+.5)/n,h=lo+dy*(j+1)/n
          steps.push([stairX,z,2.72,run/n,h-.18,.18,stone])
          hit(stairX,z,2.72,run/n,h-.18,h)
          for(const k of signs){
            const x=stairX+k*1.28
            steps.push([x,z,.05,.05,h,1.06,steel],[x,z,.09,run/n,h+1,.09,oak])
            hit(x,z,.08,run/n,h,h+1.07)
          }
        }
      }
      if(dining){
        // The deck and guard follow the exterior turns, including the
        // return above the dining hall. Collision uses the same yaw.
        const outline=rings[0]
        for(let j=0;j<outline.length;j++){
          const [x,z]=outline[j],[u,v]=outline[(j+1)%outline.length]
          const width=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
          kit.store.add(kit.solid(origin.x+(u+x)/2,origin.z+(z+v)/2,width/2,.12,yaw,
            origin.y+b.eave,origin.y+b.eave+.96,'smooth',{noGrip:true}))
        }
      }
      for(const s of slopes){
        const x=s.x+(s.along?0:s.reverse?s.span:-s.span),z=s.z+(s.along?s.span:0)
        s.to=ground(X+x,Z+z)+.034-low
        const n=Math.ceil(Math.abs(s.to-plans[s.i].y)/.16)+1
        for(let j=0;j<n;j++){
          const t=(j+.5)/n,h=plans[s.i].y+t*(s.to-plans[s.i].y)
          const args=[s.x+(x-s.x)*t,s.z+(z-s.z)*t,s.along?2.5:s.span/n,s.along?s.span/n:2.5]
          steps.push([...args,h-.17,.17,stone]);hit(...args,h-.17,h)
        }
      }
      const center=(north+south)/2
      hit(0,center,.2,south-north,-14,0)
      hit(0,center,.2,south-north,rise+2.56,b.eave-low)
      hit(0,center,.2,south-north,2.56,rise)
      for(const [l,t] of [[north,-1.2],[1.2,south]])hit(0,(l+t)/2,.2,t-l,0,rise+2.56)
    },
    drawElevation(b,{i,box,parent,T,top}){
      if(!ground)return false
      const block=(x,z,w,d,y,h,c)=>box(X+x,low+y+h/2,Z+z,w,h,d,0,c)
      if(i!==edge){
        const openings=portals.filter(p=>p.n===i)
        if(!openings.length)return false
        spans(i,block,top-low)
        if(mural&&i===12)tierra(T,parent,X-30.3,low,Z+north-.18)
        for(const {x,z,key,i:j,along,track} of openings){
          const y=plans[j].y
          b.doors.push({id:key,x:X+track.x,z:Z+track.z,y:height(j),normal:along?Math.PI:i===1?Math.PI/2:-Math.PI/2,length:2.4})
          for(const k of signs)block(x+(along?k*1.305:0),z+(along?0:k*1.305),.21,.21,y,2.56,steel)
          block(x,z,along?2.88:.41,along?.41:2.88,y+2.56,.28,blue)
          if(!along&&i!==1){
            for(const k of signs)for(let m=0;m<4;m++)block(x-.2,z+k*2.65,.39,2.53,y+.12+m*.96,.21,'#ae6f5c')
            block(x-.2,z,.21,2.8,y+2.89,.74,blue)
            block(x-.21,z,.23,2.8,y+2.89,.14,'#e6b944')
          }
        }
        return true
      }
      for(const p of parts)if(p.color)block(p.x,p.z,p.w,p.d,plans[p.i].y+p.y,p.h,p.color)
      for(const s of steps)block(...s)
      if(experience)blackExperience(T,parent,experience.x,low+.11,experience.z)
      if(westWing)b.doors.push({id:'viewpoint-ramp',x:X-18.1,z:Z-23,y:height(3),normal:Math.PI/2,length:2.4})
      if(dining){
        const outline=rings[0]
        for(let j=0;j<outline.length;j++){
          const [x,z]=outline[j],[u,v]=outline[(j+1)%outline.length]
          const width=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
          box((x+u)/2,top+.43,(z+v)/2,width,.86,.22,yaw,stone)
          box((x+u)/2,top+.91,(z+v)/2,width+.04,.1,.28,yaw,steel)
        }
        for(const z of [13,18,23,28,33,38,43,48]){
          block(-.32,z,.16,4.81,rise+.15,8.8,steel)
          for(const j of [-1,0,1])for(let k=0;k<4;k++)
            block(-.435,z+1.54*j,.07,1.46,rise+.25+k*2.17,2.08,'#8eaab4')
          block(-.58,z+2.36,.56,.39,rise,9.36,blue)
        }
      }
      for(const p of [0,1]){
        b.doors.push({...door,y:height(p),primary:!p,id:id+'-'+(p?'bridge':'east')})
        for(const k of signs)block(.13,k*1.29,.23,.18,p*rise,2.56,steel)
        block(.14,0,.26,2.76,p*rise+2.56,.22,blue)
      }
      for(const [l,t] of [[north,-1.2],[1.2,south]])block(0,(l+t)/2,.2,t-l,0,rise+2.56,stone)
      for(const [l,t] of [[-14,0],[2.56,rise],[rise+2.56,top-low]])block(0,(north+south)/2,.2,south-north,l,t-l,stone)
      for(let y=rise+4;y<top-low-2;y+=3.4)for(let z=north+1.6;z<south-1;z+=3){
        block(.12,z,.12,1.78,y,1.64,steel)
        for(const k of signs)block(.19,z+k*.415,.04,.76,y+.1,1.44,'#70838a')
      }
      bindReadingSlab(ground,parent,[X,Z,1,0],bands)
      const cuts=dining?[[left,0,-40,10.5],[-41.95,east,-57,-40]]:[]
      if(westWing)cuts.push([-46,-18,-north,35],[-69,left,-22.52,-20.08],[-67.1,left,-.42,2.02])
      const releases=[]
      for(let k=0;k<cuts.length;k+=2)releases.push(bindVisitSlab(ground,parent,[X,Z,1,0],cuts.slice(k,k+2)))
      const root=new T.Group()
      root.position.set(X,low,Z);parent.add(root)
      if(westWing&&dining)releases.push(terraceGarden(T,root,plans[0].y,terracePiers,terraceBays))
      // Root-local volumes, excluding the open rooftop and terrace.
      // Stop exactly at the exterior face, never shelter the open span.
      const put=(x,y,z,w,h,d,c)=>box(X+x,low+y,Z+z,w,h,d,0,c)
      const banks=[{id:bank,name,xs:[lift],z:front,dir:1,levels:['1','2',...stops.filter(f=>f!=='1'&&f!=='2')]}]
      if(dining)banks.push({id:service,name:'Service lift',xs:[-31],z:front,dir:1,levels:stops})
      if(westWing)for(const [x,key,label] of lowerBanks)
        banks.push({id:key,name:label,xs:[x],z:front,dir:1,levels:['B','A']})
      const mountedLifts=lifts=installLifts({fittedJambs:true,T,G,root,base:low+origin.y,plans:ordered,box:put,zone(){},
        wall(x,y,z,w,h,d,c){put(x,y+h/2,z,w,h,d,c);hit(x,z,w,d,y,y+h)},
        liftBanks:banks})
      lifts.bind((x,z,d)=>hit(x,z,1.56,d,ordered[0].y-.2,ordered.at(-1).y+3.5))
      const covers=G.sys.rainCovers??=new Map()
      const bounds=[{x:lift,z:(back+front)/2,w:3.2,t:front-back,bottom:ordered[0].y-.22,top:ordered.at(-1).y+3}]
      for(const plan of plans)for(const room of plan.rooms)if(room.id!=='cab'&&room.id!=='roof'&&room.name!=='Wescom Student Terrace'){
        bounds.push({x:room.x+room.w/2,z:room.z+room.d/2,w:room.w,t:room.d,
          bottom:plan.y-.22,top:plan.y+3.2})
      }
      const retire=()=>covers.delete(root)
      const mount=()=>{if(root.parent===parent)covers.set(root,bounds)}
      mount()
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      const cube=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:steel}),
        pane=new T.MeshStandardMaterial({color:0x93bdce,transparent:true,opacity:.3,depthWrite:false})
      cube.addEventListener('dispose',function release(){
        cube.removeEventListener('dispose',release)
        retire()
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        root.removeEventListener('removed',retire)
        for(const release of releases)release?.()
        mountedLifts.dispose()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
        for(const child of root.children)if(child.isLight)child.dispose?.()
        metal.dispose();pane.dispose()
      })
      function mesh(group,x,y,z,w,h,d,m=metal){
        const o=new T.Mesh(cube,m)
        o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o)
        o.userData.glass=m===pane
        return o
      }
      // ASUCLA RFP pp. 7–8: pale field tiles with inset darker squares,
      // exposed ceiling grid, illuminated menu panels and counter canopy.
      // The corridor reference shows timber soffits and dark padded seating.
      // Placement and patterns are estimates, no historical tenant claim.
      const finish=document.createElement('canvas')
      finish.width=1792;finish.height=384
      const ctx=finish.getContext('2d')
      ctx.fillStyle='#9f9082';ctx.fillRect(0,0,1792,384)
      let seed=104
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      for(let j=0;j<12;j++)for(let i=0;i<56;i++){
        const inset=(i+2)%4===0&&j%4===1
        ctx.fillStyle=inset?'#99816a':['#ede1cc','#e5d8bf','#e9dcc6','#eaddc8'][Math.floor(rand()*4)]
        ctx.fillRect(i*32,j*32,31,31)
        for(let k=0;k<26;k++){
          ctx.fillStyle=k%2?'#67432315':'#ffffff36'
          ctx.fillRect(i*32+rand()*29,j*32+rand()*30,1+rand()*2,1)
        }
      }
      const tile=new T.CanvasTexture(finish)
      tile.colorSpace=T.SRGBColorSpace
      tile.anisotropy=4
      const limestone=new T.MeshStandardMaterial({map:tile,roughness:.63})
      const diffuser=new T.MeshStandardMaterial({color:0xfff1cb,emissive:0xffda92,emissiveIntensity:.85})
      const floor=new T.Mesh(new T.PlaneGeometry(28,south-front),limestone)
      floor.rotation.x=-Math.PI/2;floor.position.set(-14,.003,(front+south)/2)
      root.add(floor)
      if(dining){
        // Match the original half-metre pitch and continue the grout phase.
        const ext=new T.PlaneGeometry(16,14)
        const uv=ext.attributes.uv
        for(let n=0;n<uv.count;n++)uv.setXY(n,uv.getX(n)*16/28,1+(uv.getY(n)-1)*14/(south-front))
        tile.wrapT=T.RepeatWrapping
        const inset=new T.Mesh(ext,limestone)
        inset.rotation.x=-Math.PI/2;inset.position.set(-20,.003,south+7)
        root.add(inset)
      }
      floor.geometry.addEventListener('dispose',()=>{tile.dispose();limestone.dispose();diffuser.dispose()})
      for(const [i,x,z,w=1.55,d=.43] of lights){
        mesh(root,x,plans[i].y+2.894,z,w,.022,d,diffuser)
      }
      for(const x of [-26,-24,-22]){
        mesh(root,x,2.47,-2.83,1.68,.036,.14,diffuser)
        mesh(root,x,1.335,-2.58,1.7,.43,.022,pane)
      }
      for(const p of leaves){
        const g=p.mesh=new T.Group()
        root.add(g);sync(p)
        if(p.along)g.rotation.y=Math.PI/2
        {
          mesh(g,0,0,0,.034,2.36,1.08,pane).onBeforeRender=move
          for(const k of signs)mesh(g,0,0,k*.57,.09,2.56,.06)
          for(const h of [-1.23,-.23,1.23])mesh(g,0,h,0,.09,.1,1.08)
        }
      }
      for(const [i,x,z,yaw=Math.PI,w=2] of seats){
        const area={get inside(){
          const pos=G.player?.pos
          if(!pos||!origin||Math.abs(pos.y-origin.y-height(i))>.24)return false
          const a=pos.x-origin.x-X,b=pos.z-origin.z-Z
          if(!inHall(a,b,i)||inDining(a,b)!==(z>south))return false
          const dx=a-x,dz=b-z
          const across=dx*Math.cos(yaw)-dz*Math.sin(yaw)
          const forward=dx*Math.sin(yaw)+dz*Math.cos(yaw)
          if(Math.abs(across)>w/2)return false
          if(G.player?.seat?.bench&&Math.abs(forward)<.28)return true
          const radius=G.player?.shape?.r??.4
          // Only the free strip in front, never through a table or back.
          const table=z>south
          return forward>=(table ? .31:.33)+radius-.01&&
            forward<=(table?2.46-.9-radius+.01:1.2)
        }}
        addBench(parent,new T.Matrix4().makeRotationY(yaw)
          .scale(new T.Vector3(w/2.78,1,1)).setPosition(X+x,height(i),Z+z),origin,area)
      }
      for(const [i,x,z] of lights)if(i===0&&(x===-6||x===-14||x===-22||z>south&&z<far)){
        const lamp=new T.PointLight(0xffe8bf,19,7,2)
        lamp.position.set(x,plans[i].y+2.8,z);lamp.userData.lightSource=true;root.add(lamp)
      }
      return true
    }}
}

// Judy Baca and SPARC, La Memoria de la Tierra: UCLA.
// https://www.asucla.ucla.edu/art-around-the-union (panels 01–06)
// https://newsroom.ucla.edu/stories/judy-baca-mural-unveiled (April 2022)
// Original brush studies from the installation photographs. No image assets.
// North elevation, viewer's left is east. 26 ft per panel, aspect estimated.
export function tierra(T,parent,x=0,y=0,z=0,preview=false){
  const root=new T.Group()
  root.position.set(x,y,z);root.rotation.y=Math.PI
  parent.add(root)
  let seed=9202
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const width=7.9248,height=2.94
  for(let n=0;n<3;n++){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=384
    const g=canvas.getContext('2d')
    g.scale(2,2)
    function grad(a,b,c,d,...colors){
      const fill=g.createLinearGradient(a,b,c,d)
      colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color))
      return fill
    }
    function shape(fill,path,line=0){
      const p=new Path2D(path)
      if(line){g.lineWidth=line;g.strokeStyle=fill;g.stroke(p)}
      else {g.fillStyle=fill;g.fill(p)}
    }
    function oval(color,u,v,a,b,tilt=0){
      g.fillStyle=color;g.beginPath();g.ellipse(u,v,a,b,tilt,0,Math.PI*2);g.fill()
    }
    const ink='#2a1d24',sun='#f3cd83',earth='#8d482d'
    g.fillStyle=grad(0,0,0,192,'#7ca6b0','#ffe5ac','#be7552','#d3914a')
    g.fillRect(0,0,512,192)
    if(n===2){
      const globe=g.createRadialGradient(92,595,358,92,595,607)
      ;['#33232b','#56312b','#936744','#cd9759','#fadd99'].forEach((c,i)=>globe.addColorStop([0,.52,.85,.98,1][i],c))
      oval(globe,92,595,606,606)
      for(let i=0;i<4750;i++){
        const a=rnd()*512,b=rnd()*192
        if(Math.hypot(a-92,b-595)<605)oval(rnd()<.5?'#2e1c242e':'#fadd8e37',a,b,.5+rnd()*2,.46,.36)
      }
      for(let j=0;j<9;j++){
        const end=24+j*53
        for(let k=0;k<98;k++){
          const t=k/98,u=22+t*end,v=181-160*t+15*Math.sin(t*9+j)+j*14*t
          const size=.7+2.2*rnd()
          oval(ink,u,v+1,size*1.4,size*2.1,.55)
          oval(['#f7d192','#6c9ca4','#7592a1','#e8dfc9'][k%4],u,v,size,size*1.68,.63)
          oval(sun,u+1,v-3,size*.53,size*.61)
        }
      }
      shape('#fbe8c0','M270 0L467 49 452 48Z')
      shape('#fbe8c0','M220 88Q329 39 460 19',.8)
    }else{
      for(let j=0;j<5;j++){
        g.fillStyle=['#754544','#592f37','#854634','#9e583d','#cb8749'][j]
        g.beginPath();g.moveTo(0,192)
        for(let u=0;u<=512;u+=2)g.lineTo(u,12+j*14+8*Math.sin(.017*u+j)+4*Math.sin(.052*u+j)+rnd()*1.8)
        g.lineTo(512,192);g.fill()
      }
      for(let k=0;k<2300;k++){
        const a=rnd()*512,b=24+rnd()*168
        oval(k%2?'#3f17252c':'#f9c56639',a,b,.5+rnd()*2,.3+rnd()*.6,-.18)
      }
    }
    if(!n){
      shape('#6d9699','M0 134Q93 111 212 132T413 157L512 168 512 178Q429 161 397 168T192 136Q95 117 0 141Z')
      shape(sun,'M0 133Q93 110 212 131T413 156L512 167',1.4)
      for(const [u,v] of [[96,102],[138,94],[161,108]]){
        oval('#69361f',u,v,15,10)
        for(let i=-13;i<=13;i+=2)shape('#d3a34d','M'+u+' '+(v-12)+'l'+i+' 15',1)
        oval(ink,u+3,v+4,3,5)
      }
      g.strokeStyle='#d3e5d6';g.lineWidth=.78
      for(const u of [168,251]){
        g.strokeRect(u,108,16,26);g.strokeRect(u-2,106,20,3)
        for(let j=0;j<3;j++)g.strokeRect(u+2+j*4.7,111,2,8)
      }
      for(let j=0;j<9;j++){
        const a=185+j*7.3
        g.strokeRect(a,122,7.3,12)
        g.beginPath();g.arc(a+3.6,130,2.5,Math.PI,Math.PI*2);g.stroke()
      }
      shape('#4b2a26','M307 48Q328 47 343 27L339 41 359 43 352 46 366 54 344 50 335 60 336 50Z')
      for(let k=0;k<160;k++){
        const u=rnd()*125,v=154+38*rnd()+u*.11
        shape('#63512b','M'+u+' '+v+'l2 28',.8)
        oval(k%4?'#f9a62a':'#47416b',u,v,2.8,4,rnd())
      }
    }
    if(n===1){
      shape('#fbe1aa','M139 192C59 145 239 117 169 67C245 119 88 151 162 192Z')
      for(let j=0;j<5;j++){
        g.strokeStyle='#734737';g.lineWidth=9;g.beginPath()
        g.arc(403+j*27,72,13.9,Math.PI,2*Math.PI);g.stroke()
        g.fillStyle='#593330';g.fillRect(386+j*27,72,7,49)
      }
      for(let j=0;j<82;j++){
        const u=j*6.3,v=52+Math.pow(Math.abs(u-244)/49,2)*2+rnd()*8,h=23+Math.abs(u-244)*.13
        g.save();g.translate(u,v);g.scale(h/30,h/30)
        const coat=[ink,'#d19b62','#754437','#e6bd7c','#604642'][j%5]
        oval(ink,0,-3,3,4);oval('#c78050',.7,-2,2,3)
        shape(coat,'M-3 0L3 0 6 14 3 17 4 29 1 29 0 16 -2 29 -4 29 -3 16 -6 14Z')
        shape(sun,'M-2 0L0 6 2 0Z');g.restore()
      }
      function portrait(u,v,s,hair,coat,skin){
        g.save();g.translate(u,v);g.scale(s,s)
        oval(hair,0,4,33,45)
        shape(hair,'M-32 -5L-42 66H43L32 -7Z')
        shape(coat,'M-69 109Q-63 49 -21 46L-16 18H16L21 46Q64 52 69 109Z')
        shape(grad(-26,0,23,27,'#693425',skin,'#f2bd79','#8d4c32'),'M-27 -9Q-21 -33 0 -32Q24 -29 27 -9L23 19 10 36Q0 42 -10 36L-24 18Z')
        for(const k of [-1,1]){
          g.save();g.scale(k,1)
          shape(hair,'M0 -32Q24 -27 28 1Q6 -16 0 -32')
          shape(ink,'M4 1Q13 -6 22 1Q13 -2 4 3')
          oval('#e6c499',12,6,6,2.3);oval(ink,12,6,2.7,2.9);oval('#fff1d5',11,5,.7,.8)
          shape('#663426','M5 7Q13 1 20 6',1)
          g.restore()
        }
        shape('#884731','M0 4L-5 17 6 17 2 15Z')
        shape('#673029','M-11 25Q-3 21 0 23Q4 21 11 25Q0 30 -11 25')
        shape('#efb479','M-8 25H9',.9);g.restore()
      }
      portrait(229,68,1.25,ink,earth,'#b67141')
      portrait(54,148,.57,'#3a2722','#6b3226','#9b633e')
      oval('#241d21',142,137,38,37)
      portrait(144,146,.65,'#21191e','#916440','#975537')
      portrait(315,144,.64,'#38221f','#572427','#cd8650')
      portrait(382,143,.55,'#908073','#90583b','#be784a')
      portrait(444,137,.61,'#362422','#664132','#d1925d')
      shape(sun,'M246 133Q279 154 320 158L300 169 257 147Z')
    }
    for(let j=0;j<3200;j++)oval(j%2?'#ffdfa11c':'#2913251f',rnd()*512,rnd()*192,.58,.69)
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture,toneMapped:false}))
    panel.position.set((n-1)*(width+.18),height/2+.14,.065)
    panel.userData={artId:'ucla-baca-tierra',lightSource:false,glass:true}
    root.add(panel)
    for(const dx of [-.5,-.25,0,.25,.5]){
      const join=new T.Mesh(new T.BoxGeometry(dx%0.5===0?.055:.012,height+.06,.075),new T.MeshStandardMaterial({color:0x393136}))
      join.position.set(panel.position.x+width*dx,panel.position.y,.04)
      root.add(join)
    }
    for(const a of [-1,1]){
      const trim=new T.Mesh(new T.BoxGeometry(width+.055,.065,.09),new T.MeshStandardMaterial({color:0x665345}))
      trim.position.set(panel.position.x,panel.position.y+a*height/2,.04)
      root.add(trim)
    }
  }
  if(!preview)parent.addEventListener('removed',function releaseTierra(){
    parent.removeEventListener('removed',releaseTierra)
    root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
  })
}

// The Black Experience, 1970. UCLA's 2014 conservation photographs,
// the pre-renovation image (08_The_Black_Experience_edited), and the
// reopened dining room in Hyperallergic, June 2014. Original drawing:
// approximate the large silhouettes and smaller scenes, no photo textures.
export function blackExperience(T,parent,x=0,y=0,z=0,preview=false){
  const root=new T.Group()
  root.position.set(x,y,z)
  parent.add(root)
  const W=8.2296,H=3.048
  const canvas=document.createElement('canvas')
  canvas.width=1458;canvas.height=540
  const g=canvas.getContext('2d')
  g.scale(3,540/195)
  const paper='#eee4d3',sepia='#ab693d',dark='#241b1c',rust='#764329'
  function paint(c,path){
    g.fillStyle=c;g.fill(new Path2D(path))
  }
  function disk(c,a,b,r,t=r,angle=0){
    g.fillStyle=c;g.beginPath();g.ellipse(a,b,r,t,angle,0,Math.PI*2);g.fill()
  }
  let seed=1970
  function rnd(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
  g.fillStyle=paper;g.fillRect(0,0,486,195)
  // Within each bust, alternate strokes of ink, slivers of architectural
  // detail and the crowd, following the photographic montage in the mural.
  function montage(path){
    paint(rust,path)
    g.save();g.clip(new Path2D(path))
    for(let k=0;k<96;k++){
      const u=rnd()*138-69,v=rnd()*195-65
      g.fillStyle=[dark,sepia,'#37201c','#c3824e'][k%4]
      g.fillRect(u,v,1+rnd()*14,6+rnd()*28)
    }
    for(let j=0;j<15;j++){
      g.save()
      g.translate(rnd()*110-55,rnd()*159-50)
      const scale=.35+rnd()*.88
      g.scale(scale,scale)
      disk(dark,0,0,4,5)
      paint(dark,'M-5 4L-11 -2 -13 -15 -16 -12 -15 1 -6 13 -8 30 6 30 5 12 12 21 15 18 7 5Z')
      paint(sepia,'M-4 5L0 18 5 6 0 9Z')
      g.restore()
    }
    for(let k=0;k<680;k++){
      const a=rnd()*135-67,b=rnd()*187-55
      disk(k%3?'#2b1815aa':'#f3c58580',a,b,.17+rnd()*.68,.2+rnd()*1.29)
    }
    g.restore()
  }
  function eye(x,y){
    paint(dark,'M'+(x-8)+' '+y+'q6 -7 15 -1l-4 3 -7 1z')
    disk(paper,x-.6,y,4.6,1.35)
    disk(dark,x,y,2.6,2.15)
    disk(paper,x+.56,y-.67,.63)
  }
  function portrait(x,y,s,turn,hair,shade,glasses=false){
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(turn)
    montage('M-15 15L-19 34 -51 48Q-67 56 -68 133L77 133 67 64Q66 53 51 47L17 32 14 17Z')
    montage(hair)
    paint(paper,'M-26 -22Q-23 -39 4 -39Q27 -37 28 -16L24 9Q20 28 5 33Q-11 35 -23 13Z')
    if(shade>0)montage('M-23 -21Q-20 -45 2 -39L23 -31 27 -6 17 -14 14 -26 3 -16 -5 -22 -17 -8Z')
    if(shade>1)montage('M-26 -20L-11 -15 -7 0 -18 -2 -11 17 4 23 17 15 26 0 18 26 6 34 -14 29 -26 10Z')
    if(shade===3)montage('M8 -18L27 -14 25 10 18 16 13 0 5 -7Z')
    paint(dark,'M-23 -9L-12 -14 -4 -10 -5 -7 -16 -9ZM3 -9L12 -14 22 -10 24 -8 10 -10 6 -6Z')
    eye(-12,-4);eye(12,-4)
    paint(dark,'M-3 -5L-4 4 -9 11 -2 9 6 11 9 9 3 7 1 0 1 7 -3 7Z')
    paint(dark,'M-12 18L-4 14 0 15 4 14 13 18 4 20 -6 20Z')
    paint(sepia,'M-8 21L7 21 2 24 -4 23Z')
    if(glasses){
      for(const k of [-1,1]){
        g.save();g.translate(k*17,-5)
        disk(dark,0,0,17.8,15.5)
        disk(paper,0,0,16.7,14.4)
        disk(sepia,0,0,15.1,13.2)
        g.strokeStyle=rust;g.lineWidth=.65
        for(let a=4;a<14;a+=2.6){g.beginPath();g.arc(0,1,a,Math.PI,Math.PI*2);g.stroke()}
        for(let a=-6;a<=6;a+=2)g.fillRect(-8,a,16,.36)
        disk(dark,0,-2,2.4,3.1)
        paint(dark,'M-2 1L-6 6 -8 3 -9 5 -5 10 6 10 8 4 5 3 3 1Z')
        paint(rust,'M-2 1L1 7 3 1 0 3Z')
        g.restore()
      }
      paint(dark,'M-41 -13L-30 -15 -29 -12 -42 -10ZM-5 -11H5V-7H-5ZM31 -13L40 -17 43 -12 32 -9Z')
    }
    g.restore()
  }
  const full='M-32 4Q-51 -49 -13 -59Q33 -72 40 -27L31 10 20 22 17 -9 -23 -5Z'
  const crown='M-31 2Q-41 -14 -30 -42Q-2 -66 26 -44L36 -27 31 3 22 20 17 -22 -24 -19Z'
  const high='M-28 6C-35 -17 -64 -44 -29 -70Q9 -91 37 -67L46 -48Q45 -22 27 4L22 -19 -22 -18Z'
  portrait(32,91,1.03,-.09,crown,3)
  portrait(193,62,1.04,.07,full,3)
  portrait(120,135,1.22,.12,full,2,true)
  portrait(435,37,.68,.06,high,0)
  portrait(372,67,.8,.18,crown,0)
  portrait(471,112,1,-.14,full,0)
  portrait(307,101,.83,.12,crown,1)
  portrait(394,141,.96,-.11,full,1)
  // Preserve the bright divide and the two open, reaching foreground hands.
  paint(paper,'M255 99Q282 103 294 125L280 127 291 195H274Q274 119 255 99Z')
  paint(paper,'M293 195L307 162 288 148 310 155 321 140 320 157 332 152 339 135 340 153 354 157 338 160 326 181 322 165 315 168 314 195Z')
  paint(paper,'M49 195L65 180 83 181 104 165 88 188 121 184 105 195ZM133 195L160 168 173 167 151 195ZM178 195L184 165 188 166 189 195Z')
  for(let k=0;k<9600;k++)disk(k%2?'#341b0f14':'#fffde312',rnd()*486,rnd()*195,.23,.44)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const surface=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map,toneMapped:false}))
  surface.position.y=H/2
  surface.userData={artId:'ucla-black-experience',glass:false,lightSource:false}
  root.add(surface)
  const trim=[]
  function frame(a,h,d,w,b,t,color){
    trim.push([a,h,d,w,b,t,color])
  }
  frame(0,H/2,-.042,W+.06,H+.03,.068,0x413836)
  frame(0,-.03,.012,W+.1,.06,.12,0x35302c)
  if(!preview){
    // Restoration view, 2014. Six heads left of the gap and four
    // to the right. Stay below the lowest F2 soffit (3.34 above F1).
    const steel=0x37404a,rail=H+.098
    const lamps=[-3.62,-2.8,-2.02,-1.29,-.6,.02,1.23,1.86,2.55,3.35]
    frame(0,rail,.82,W,.036,.047,steel)
    for(const a of [-3.66,-1.81,.02,1.86,3.41])
      frame(a,rail+.047,.82,.027,.07,.027,steel)
    for(const d of [1.25,1.53,1.76]){
      frame(0,rail,d,W+.15,.066,.088,0x677982)
      for(const a of [-3.23,-1.08,1.07,3.22])frame(a,rail,d,.043,.086,.116,steel)
    }
    // Tilt a shared set of cylindrical heads toward the painted wall.
    // The emissive lenses use no additional realtime lights.
    const heads=new T.InstancedMesh(new T.CylinderGeometry(.065,.081,.16,16),
      new T.MeshStandardMaterial({color:steel}),lamps.length)
    const lenses=new T.InstancedMesh(new T.CylinderGeometry(.065,.065,.012,16),
      new T.MeshStandardMaterial({color:0xfff2df,emissive:0xffdfb4,emissiveIntensity:.72}),lamps.length)
    const matrix=new T.Matrix4().makeRotationX(.54)
    lamps.forEach((a,i)=>{
      frame(a,rail-.053,.82,.032,.088,.032,steel)
      heads.setMatrixAt(i,matrix.setPosition(a,rail-.151,.785))
      lenses.setMatrixAt(i,matrix.setPosition(a,rail-.222,.742))
    })
    root.add(heads,lenses)
    // Recessed entrance mat at the west end, outside the portrait field.
    frame(-3.44,-.105,1.58,1.68,.008,2.93,0x303436)
    frame(-2.79,-.099,1.58,.029,.004,2.93,0x606267)
    frame(-3.98,-.099,1.58,.029,.004,2.93,0x606267)
    parent.addEventListener('removed',function retire(){
      parent.removeEventListener('removed',retire)
      heads.dispose();lenses.dispose();frames.dispose()
      root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
      map.dispose()
    })
  }
  const frames=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),trim.length)
  trim.forEach(([a,h,d,w,b,t,color],i)=>{
    frames.setMatrixAt(i,new T.Matrix4().makeScale(w,b,t).setPosition(a,h,d))
    frames.setColorAt(i,new T.Color(color))
  })
  root.add(frames)
}

// Clipped evergreen container plantings. The model registry describes
// geometry only. These are not inventory records for individual specimens.
const terraceModels=new Map([['Podocarpus macrophyllus',yewPine]])
function yewPine(T,face,x,y,z,seed){
  const up=new T.Vector3(0,1,0)
  function stem(base,tip,r){
    const axis=tip.clone().sub(base).normalize()
    const u=new T.Vector3(1,0,0).cross(axis).normalize().multiplyScalar(r)
    const v=axis.clone().cross(u)
    const a=[u,v,u.clone().negate(),v.clone().negate()]
    for(let j=0;j<4;j++){
      const p=a[j],q=a[(j+1)%4]
      face(base.clone().add(p),base.clone().add(q),tip.clone().addScaledVector(q,.55),tip.clone().addScaledVector(p,.55),0x795944)
    }
  }
  const foot=new T.Vector3(x,y,z),h=1.9+.12*Math.sin(seed*4)
  for(let i=0;i<3;i++){
    const angle=seed+2.094*i
    const head=foot.clone().add(new T.Vector3(.14*Math.cos(angle),i?h*.84:h,.14*Math.sin(angle)))
    stem(foot,head,.038)
    for(let j=0;j<17;j++){
      const t=.09+.049*j,a=angle+j*2.4,r=.29-.13*t+.055*Math.cos(j+seed)
      const branch=foot.clone().lerp(head,t)
      const end=branch.clone().add(new T.Vector3(r*Math.cos(a),.2+.13*t,r*Math.sin(a)))
      stem(branch,end,.012)
      const dir=end.clone().sub(branch).normalize(),side=dir.clone().cross(up).normalize(),across=dir.clone().cross(side)
      for(let k=0;k<21;k++){
        const b=k*2.4+angle,radial=side.clone().multiplyScalar(Math.cos(b)).addScaledVector(across,Math.sin(b))
        const start=branch.clone().lerp(end,.16+.042*k)
        const tip=start.clone().addScaledVector(dir,.105).addScaledVector(radial,.092)
        const mid=start.clone().lerp(tip,.59),edge=dir.clone().cross(radial).multiplyScalar(.012)
        face(start,mid.clone().add(edge),tip,mid.clone().sub(edge),k>17?0x779452:k%2?0x345634:0x466c40)
      }
    }
  }
}

function terraceGarden(T,root,y,sites,bays){
  const points=[],colors=[],color=new T.Color()
  function face(a,b,c,d,tint){
    color.setHex(tint)
    for(const p of [a,b,c,a,c,d]){
      points.push(p.x,p.y,p.z)
      colors.push(color.r,color.g,color.b)
    }
  }
  for(const x of bays){
    const rim=(i,r,h)=>new T.Vector3(x+r*(i===0||i===3?-1:1),y+h,-20+r*(i<2?-1:1))
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      for(const [r,h,u,v] of [[1.94,2.34,1.1,2.55],[1.1,2.55,.52,2.77],[.58,2.81,.05,3]]){
        face(rim(i,r,h),rim(j,r,h),rim(j,u,v),rim(i,u,v),i%2?0xe5dbc2:0xf5efdb)
        face(rim(i,r,h),rim(i,u,v),rim(i,u,v-.034),rim(i,r,h-.034),0x9e947b)
      }
    }
  }
  const plant=terraceModels.get('Podocarpus macrophyllus')
  for(const [i,x] of sites.entries()){
    for(const k of [-1,1])plant(T,face,x+.29*k,y+.704,-32.94,i*2+k*.47)
    // Continuous fabric bays with a timber fascia and exposed steel shoes.
    const point=(dx,j,dy)=>new T.Vector3(x+dx,y+3.14+1.27*Math.sin(j*Math.PI/24)+dy,-34.8+8.6*j/24)
    for(let j=0;j<24;j++){
      for(const [l,r,h,c] of [[-.12,.12,0,0x71402a],[-.12,.12,.31,0xa86940],[-.16,.16,.35,0x677077],...(i<sites.length-1?[[.12,4.78,.08,0xe8deca],[.12,4.78,.15,0xeee7d9]]:[])]){
        face(point(l,j,h),point(l,j+1,h),point(r,j+1,h),point(r,j,h),c)
      }
      for(const dx of [-.12,.12])face(point(dx,j,0),point(dx,j,.31),point(dx,j+1,.31),point(dx,j+1,0),0xa96942)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
  const tree=new T.Mesh(geo,mat)
  tree.receiveShadow=true
  root.add(tree)
  return ()=>{geo.dispose();mat.dispose()}
}

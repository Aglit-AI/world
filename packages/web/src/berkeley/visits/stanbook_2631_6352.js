// map-ref: stanford-02-010
// 519 Lasuen Mall. Store before the Commons conversion, December 2026.
// https://campuscenter.stanford.edu/faqs (works projected summer 2027)
// https://maps.stanford.edu/ada/pdf/ADAMAP02-010.pdf 07/13/07 p1
// 792 pt page: door 353,270; lift 395,317; west corners 369,214 and
// 339,326. Projected on the mall edge, about 15 m right and 23 m in.
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=02-010
// https://campus-map.stanford.edu/images_repo/bldg/02-010/02-010-1.jpg
// stairs between bypasses, posts and tiled slope, automatic glass pairs.
// https://commons.wikimedia.org/wiki/File:Stanford_Bookstore.jpg (2017-09-09)
// gallery above merchandise, timber display tables, white beams, registers.
// https://stanforddaily.com/2012/10/17/stanford-bookstore-undergoes-minor-remodeling/
// https://www.openstreetmap.org/way/232805686 v5 entrance n6408446843
// OpenFreeMap 20261220 2631/6352, café level 1 at 3941,3510.
// Overture 20261216 ad5d1cf8-1af6-4fb9-ba2a-1b3972d351be, two above
// grade, no parts, ML 6.29 m not measured. Negative tile min is basement.
// No dimensioned retail plans. Estimated opening widths, datum, heights,
// gallery perimeter, furnishings, lift orientation and cafe service line.
// Stanford Access Guide 2022-06-20 confirms B2, B1, 1, 2 and the
// restrooms near the cafe. The 2017 photo shows stairs to the left,
// displays above the checkout and the open central sales volume.
// December 2026 study, registered to west corners and elevator on
// sheet 02-010. Floor plates, stair runs, service rooms, basement uses
// and partitions are inferred within the measured exterior setbacks.
import {handmade} from '../handmade.js'
import {installLifts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='stanford-02-010',name='Stanford Bookstore',bank=id+'-lift'
const H=4.15,X=15,Z=-22,lip=3,iron='#343536',oak='#aa7143',sand='#d4bf9d',cream='#f0e8d9',red='#91232c'
export function apply(data,frame,key,i,j){
  if(i!==2631||j!==6352)return
  const [cx,cz]=frame.position(37.42488397,-122.16905773)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift>0||b.residence||b.tiered)continue
    if(b.rim?.length!==1||Math.hypot(b.x-cx,b.z-cz)>60)continue
    const ring=b.rim[0],near=([x,z],a,d)=>Math.hypot(x-cx-a,z-cz-d)<1.15
    const edge=ring.findIndex((p,k)=>near(p,-3.79,14.93)&&near(ring[(k+1)%ring.length],3.79,-14.93))
    // z14 2631/6352, feature 2328056862. Preserve paired tile coordinates:
    // (4014,3509) and (4034,3543) are distinct corners on the stepped wing.
    // Check cyclically from the White Plaza face, regardless of start vertex.
    const outline=[[3885,3574],[3901,3511],[3910,3513],[3916,3492],
      [3963,3505],[3966,3496],[4014,3509],[4006,3536],[4034,3543],
      [4016,3612],[3991,3605],[3987,3619],[3949,3608],[3947,3612],
      [3888,3597],[3893,3576]]
    if(edge<0||ring.length!==outline.length)continue
    const first=ring[edge],next=ring[(edge+1)%ring.length]
    const unit=Math.hypot(next[0]-first[0],next[1]-first[1])/Math.hypot(16,63)
    if(!outline.every(([tx,tz],n)=>near(ring[(edge+n)%ring.length],
      (tx-3893)*unit,(tz-3542.5)*unit)))continue
    const [x,z]=ring[edge],[a,d]=ring[(edge+1)%ring.length]
    const yaw=Math.atan2(d-z,x-a),c=Math.cos(yaw),s=Math.sin(yaw),u=(x+a)/2,v=(z+d)/2
    const world=(x,z)=>[u+x*c+z*s,v-x*s+z*c]
    const local=(x,z)=>[(x-u)*c-(z-v)*s,(x-u)*s+(z-v)*c]
    // Rawlings/Patel, Law School walk 2026-01-05 p1. Conditional
    // silhouettes only. Never move a trunk or infer a Journal identity.
    const fit=[
      ...[-17.7,-15.5,-13.3,14.8,16.7,18].map(x=>[x,7.9,'pine_b',14]),
      [-12.3,32.6],[-12.3,23.4],[15.4,32.6],[15.4,24.3],
      ...[24.3,33.7].flatMap(x=>[-3.1,-8.6,-14.1].map(z=>[x,z,'elm'])),
      [-20.1,-15,'magnolia'],[-29.6,-17.2,'ginkgo']
    ];
    const matches=[];
    for(const cell of data.cells.values())for(const row of cell.trees||[]){
      const [px,pz,habitat]=row;
      if(habitat!=='mapped'||Math.abs(px-u)>48||Math.abs(pz-v)>48)continue;
      const [a,d]=local(px,pz);
      for(const anchor of fit){
        const delta=Math.hypot(a-anchor[0],d-anchor[1]);
        if(delta<1.65)matches.push({row,anchor,delta});
      }
    }
    const used=new Set();
    for(const {row,anchor} of matches.sort((a,b)=>a.delta-b.delta)){
      if(used.has(row)||used.has(anchor))continue;
      used.add(row);used.add(anchor);
      const old=row[3],kind=old?.kind??old,key=anchor[2];
      if(old?.leaf_cycle||old?.type||old?.label||old?.hedge||old?.spread||old?.drawPine)continue;
      if(kind!=='tree_round_a'&&!(key==='pine_b'&&['pine_b','needleleaf'].includes(kind)))continue;
      const info=typeof old==='object'?old:{kind};
      if(key==='pine_b'){
        if(info.evergreen===false)continue;
        row[3]={...info,kind:key,height:info.height??anchor[3],evergreen:true};
        continue;
      }
      const [spread,height,tint]=key==='elm'?[1.06,7,'#729353']:
        key==='magnolia'?[.65,4,'#749152']:key==='ginkgo'?[.56,9,'#94b84c']:[1.28,12,'#628b52'];
      row[3]={...info,spread,rise:((info.height??height)+.085)/7.02,tint,
        evergreen:info.evergreen??(key?false:undefined)};
    }
    const art=storefront(world,local,yaw,edge,ring.map(p=>local(...p)))
    // bindVisitSlab controls terrain fragments. parks.flowerSite checks
    // roads.surface separately for both new and already seeded flowers.
    // Chain the tile's prior paving (including adjacent artwork).
    if(data.mask){
      const previous=data.mask.paving
      data.mask.paving=(px,pz)=>{
        if(Math.abs(px-u)<=70&&Math.abs(pz-v)<=70){
          const [x,z]=local(px,pz)
          if(art.hardscape(x,z))return true
        }
        return previous?.(px,pz)??false
      }
    }
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,kind:'shop',levels:2,
      lift:0,height:10.2,shape:'flat',pitched:false,unknown:false,colour:sand,tile:'#746657'})
    return
  }
}
function storefront(world,local,yaw,edge,rim){
  const entry=x=>{
    const [a,b]=world(x,-lip)
    return {x:a,z:b,normal:yaw,primary:x===0,length:2.4,thresholdDepth:lip,id:id+'-west-'+x}
  }
  const door=entry(0),boxes=[],panes=[],blocks=[],leaves=[],seats=[],books=[],lights=[]
  const source='https://maps.stanford.edu/ada/pdf/ADAMAP02-010.pdf'
  const levels=['1','2','B1','B2']
  const plans=[0,H,-H,-2*H].map((y,i)=>({building:id,id:levels[i],floorLabel:i<2?'F'+(i+1):levels[i],y,revision:3,
    estimated:true,partial:true,source,rooms:[],features:[{id:bank,connectionId:bank,kind:'lift',name:'Elevator',
      x:X,z:Z,liftDir:1,to:levels.filter(f=>f!==levels[i])}],windows:[],footprints:[],furniture:[],doors:[]}))
  function room(i,title,ring){
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),x=Math.min(...xs),z=Math.min(...zs)
    plans[i].rooms.push({name:title,kind:'hall',x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,visitRings:[ring]})
  }
  const rear=[[-23,-25],[13.5,-25],[13.5,Z],[16.5,Z],[16.5,-25],[20,-25],[20,-5]]
  room(0,'Sales floor',[...rear,[15,-5],[15,-lip],[-15,-lip],[-15,-5],[-23,-5]])
  room(1,'Book gallery',[[-15,-25],...rear.slice(1),[7,-5],[7,-18],[-7,-18],[-7,-5],[-15,-5]])
  room(1,'Café',[[-23,-25],[-15,-25],[-15,-5],[-23,-5]])
  plans[1].doors.push([-15,-15,0,20])
  function add(x,z,y,w,t,h,color,solid=true,spin=0){
    const p={x,z,y,w,t,h,color,spin}
    if(color==='glass')panes.push(p)
    else boxes.push(p)
    if(solid)blocks.push(p)
  }
  function deck(y,a,b,f,g){
    add((a+b)/2,(f+g)/2,y-.13,b-a,g-f,.26,y?oak:'#c69764')
  }
  // The same shaft and partitions pass through every plate. Keep the
  // south and centre cross aisles clear of the lift and both shelf runs.
  const rearGaps=[[-15,-12.8],[-1.6,1.6],[17.2,19.3]]
  for(const [i,{y}] of plans.entries()){
    if(i>1)room(i,i===2?'Course materials':'Book storage',[...rear,[-23,-5]])
    plans[i].doors.push([X,Z,1.56,0])
    for(const [a,b] of rearGaps)plans[i].doors.push([(a+b)/2,-25,b-a,0])
    deck(y,-23,13.5,-25,Z)
    deck(y,16.5,20,-25,Z)
    deck(y,-23,20,Z,-18)
    deck(y,-23,-7,-18,-5)
    deck(y,7,20,-18,-5)
    if(i!==1)deck(y,-7,7,-18,-5)
    if(i>1)add(-1.5,-4.91,y+(H-.26)/2,43,.18,H-.26,cream)
    const clear=i===1?8.06-H:H-.26
    for(const x of [-23.09,20.09])add(x,-15,y+clear/2,.18,20,clear,cream)
    let start=-23.18
    for(const [end,next] of [...rearGaps,[20.18]]){
      add((start+end)/2,-25.09,y+clear/2,end-start,.18,clear,cream)
      start=next
    }
    deck(y,13.5,16.5,-25,-24.55)
  }
  deck(0,-15,15,-5,-lip)
  add(0,-lip/2,-.13,30,lip,.26,sand)
  for(const side of [-1,1]){
    add(side*15.11,-2.5,1.94,.22,5,3.88,sand)
    add(side*15.31,-.25,1.94,.18,.5,3.88,sand)
    add(side<0?-19.11:17.61,-4.915,1.945,side<0?7.78:4.78,.17,3.89,cream)
  }
  // Guardrails around the double-height sales floor. Keep open balusters.
  function rail(x,z,w,t){
    blocks.push({x,z,y:H+.55,w,t,h:1.1,spin:0})
    add(x,z,H+1.07,w,t,.08,oak,false)
    add(x,z,H+.06,w,t,.09,iron,false)
    const count=Math.ceil(Math.max(w,t)/.18)
    for(let j=0;j<=count;j++)add(x+(w>1?w*(j/count-.5):0),z+(t>1?t*(j/count-.5):0),H+.55,.029,.029,1,iron,false)
  }
  rail(0,-18,14,.12)
  rail(7,-11.5,.12,13)
  rail(-7,-12.7,.12,10.6)
  deck(H,-7,-4.55,-7.4,-5)
  rail(-4.55,-6.2,.1,2.4)
  room(1,'Sales stair landing',[[-7,-7.4],[-4.55,-7.4],[-4.55,-5],[-7,-5]])
  plans[1].doors.push([-7,-6.2,0,2.4])
  add(-1.5,-4.91,(H+8.06)/2,43,.18,8.06-H,cream)
  add(0,-4.91,4.015,30,.18,.27,cream)
  // Timber roof lining, exposed ribs and light tracks above the sales void.
  for(const side of [-1,1]){
    add(side*7.5,-2.41,3.975,15,4.82,.19,cream)
  }
  add(0,-4.91,8.805,30,.18,1.49,sand)
  add(-1.5,-15,8.16,43,20,.2,cream,false)
  for(let z=-24;z<=-6;z+=3)add(-1.5,z,7.95,43,.2,.32,cream,false)
  for(let x=-12.5;x<=12.5;x+=5){
    add(x,-.22,1.705,.38,.4,3.41,sand)
    add(x,-.22,3.645,1.06,.69,.47,cream,false)
  }
  const slide=(center,sign,t)=>center+sign*(.6+1.24*t)
  // Three paired automatic entrances on separate tracks behind the return.
  for(const center of [-5,0,5]){
    const e=entry(center)
    plans[0].doors.push([center,-lip,2.4,0])
    plans[0].features.push({id:e.id,x:center,z:-lip,kind:'exit',name:'White Plaza',outdoors:true,publicEntry:true,to:[]})
    add(center,-lip,2.84,2.4,.16,.18,iron)
    add(center,-lip,3.405,2.4,.05,.95,'glass')
    for(const sign of [-1,1]){
      add(center+sign*1.24,-lip-.14,1.94,.08,.14,3.88,iron)
      leaves.push({center,sign,t:0,x:slide(center,sign,0)})
    }
  }
  for(const [a,b] of [[-15,-6.2],[-3.8,-1.2],[1.2,3.8],[6.2,15]]){
    add((a+b)/2,-3.14,1.94,b-a,.045,3.88,'glass')
    add((a+b)/2,-3.14,2.78,b-a,.13,.09,iron)
    for(let x=a+1.3;x<b-.09;x+=1.3)add(x,-3.14,1.94,.07,.12,3.88,iron,false)
  }
  // F1 above datum .65, F2 4.80. Deck thickness .26. F1 wall head
  // 3.89 relative to F1, upper wall head 8.06. Lift throat at z=-22.
  // Front lintel underside 2.75. Sill shares deck at 0. Five .13 rises.
  // Open atrium only between x +/-7, z -18..-5. No adjacent wing access.
  const palette=[red,'#dfbc65','#627479','#efe7d2','#453634','#536e5c']
  function display(i,x,z,w,rows){
    const y=plans[i].y
    plans[i].furniture.push([x,z,w,.78])
    add(x,z,y+.14,w,.78,.28,oak)
    for(const side of [-1,1])add(x+side*(w/2-.05),z,y+.22*rows+.14,.1,.78,.44*rows,oak)
    for(let row=0;row<rows;row++){
      const top=y+.28+row*.44
      add(x,z,top+.42,w,.78,.04,oak)
      for(let k=0;k<(w-.32)/.14;k++){
        const n=Math.abs(Math.round(3*x+z+row*5+k*7)),h=.26+(n%5)*.028
        books.push([x-w/2+.18+k*.14,top+h/2,z,.126,h,.59,palette[n%6]])
      }
    }
    blocks.push({x,z,y:y+.22*rows+.14,w,t:.78,h:.44*rows+.28,spin:0})
  }
  for(const x of [-19,-10,-6,6,10])display(0,x,-24.4,3.94,5)
  for(const z of [-9,-14,-19])for(const x of [-10,-5,5]){
    if(x===-5&&z!==-19)continue
    display(0,x,z,2.6,1)
    for(let j=-2;j<=2;j++)add(x+j*.43,z,.81,.39,.51,.16,j%2?red:cream,false)
  }
  for(const x of [-11,10,16])for(const z of [-8,-12,-16])display(1,x,z,4,3)
  for(const x of [-10,-5,5,10])display(1,x,-24.45,4.8,5)
  add(9,-12,.49,1.12,8,.98,oak)
  plans[0].furniture.push([9,-12,1.12,8])
  for(const z of [-9,-12,-15]){
    add(9,z,1.18,.1,.49,.41,iron,false)
    add(8.94,z,1.18,.014,.43,.33,'#66979b',false)
  }
  add(-19,-23,H+.51,6,.94,1.02,oak)
  add(-19,-23,H+1.055,6.1,1,.07,cream)
  plans[1].furniture.push([-19,-23,6,1])
  for(const x of [-21,-20.3,-19.6])add(x,-23,H+1.38,.51,.6,.58,iron,false)
  // Seat front faces local -z. Preserve the side aisle to the counter.
  for(const z of [-9,-13,-17]){
    const seat={x:-20,z,y:plans[1].y,w:2.4,t:.56,h:.44,angle:Math.PI}
    const {x,y,w,t,h}=seat,table=z-1.68
    seats.push(seat)
    add(x,z,y+h/2,w,t,h,red)
    add(x,z+t/2-.05,y+h+.31,w,.1,.62,oak)
    add(x,table,y+.36,.3,.3,.72,iron)
    add(x,table,y+.75,1.56,.69,.06,oak)
    plans[1].furniture.push([x,z,w,t],[x,table,1.56,.69])
  }
  const strips=[]
  // Riser contacts, map links and the sampled walk all use one run.
  // The back stair continues to both basements beside the receiving aisle.
  const flights=[]
  const run=8.4,count=24,step=run/count
  function stairs(lo,hi,x,z,w,title){
    const foot=plans[lo],head=plans[hi]
    const y=foot.y
    flights.push({x,z,w,y,lo,hi,title})
    const idPart=id+'-stair-'+lo+'-'+hi+'-'+x
    for(const [from,to,d] of [[foot,head,z],[head,foot,z+run]]){
      from.features.push({kind:'stairs',name:title,id:idPart+'-'+from.id,
        connectionId:idPart,x,z:d,to:[to.id]})
      from.doors.push([x,d,w,0])
    }
    for(let k=0;k<count;k++){
      const t=z+(k+.5)*step,top=y+H*(k+1)/count
      add(x,t,top-.11,w,step,.22,cream)
      add(x,t-step/2+.014,top-.008,w,.024,.018,oak,false)
      for(const side of [-1,1]){
        const a=x+side*(w/2-.04)
        add(a,t,top+.48,.065,step,.96,iron,false)
        add(a,t,top+.99,.09,step,.075,oak,false)
        blocks.push({x:a,z:t,y:top+.51,w:.09,t:step,h:1.02,spin:0})
      }
    }
  }
  stairs(0,1,-5.78,-15.8,2.36,'Sales stair')
  for(const [lo,hi] of [[3,2],[2,0],[0,1]])stairs(lo,hi,-19,-41,2.4,'East stair')
  const zones=[]
  function area(i,name,a,b,f,g){
    room(i,name,[[a,f],[b,f],[b,g],[a,g]])
    zones.push({i,name,a,b,f,g})
  }
  function fixture(i,x,z,w,t,h,tint){
    const y=plans[i].y
    plans[i].furniture.push([x,z,w,t])
    add(x,z,y+h/2,w,t,h,tint)
    add(x,z,y+h+.035,w+.04,t+.04,.07,cream)
  }
  function wall(i,x,z,w,t){
    const y=plans[i].y,h=i===1?8.06-H:H-.26
    add(x,z,y+h/2,w,t,h,cream)
    plans[i].footprints.push({kind:'partition',points:[
      [x-w/2,z-t/2],[x+w/2,z-t/2],[x+w/2,z+t/2],[x-w/2,z+t/2]]})
  }
  // Cross aisles between departments and the inset eastern workrooms.
  // On each landing the full stair slot is open, with rails around the
  // three closed sides. Leave both ends free on the through floors.
  const departments=['Stationery & gifts','Technology','Textbooks','Stockroom']
  const workrooms=['Receiving','Office','Course orders','Plant room']
  for(const [i,{y}] of plans.entries()){
    const plan=plans[i]
    area(i,departments[i],-24,23,-51,-25)
    if(i===1){
      const outline=plan.rooms.at(-1)
      outline.visitRings=[[[-24,-51],[23,-51],[23,-25],[-15,-25],[-15,-30.4],[-24,-30.4]]]
    }
    area(i,workrooms[i],-15.8,16.9,-64,-51)
    if(i===3)deck(y,-24,23,-51,-25)
    else{
      deck(y,-24,23,-51,-41)
      deck(y,-24,23,-41+run,-25)
      deck(y,-24,-20.2,-41,-41+run)
      deck(y,-17.8,23,-41,-41+run)
      for(const x of [-20.23,-17.77]){
        add(x,-41+run/2,y+.535,.07,run,1.07,iron)
        add(x,-41+run/2,y+1.1,.11,run,.07,oak)
      }
      if(i===1)add(-19,-41,y+.54,2.4,.08,1.08,iron)
    }
    deck(y,-15.8,16.9,-64,-51)
    for(const x of [-24.09,23.09])wall(i,x,-38,.18,26)
    for(const x of [-15.89,16.99])wall(i,x,-57.5,.18,13)
    wall(i,.55,-64.09,33.06,.18)
    wall(i,-12.8,-51,22.4,.16)
    wall(i,12.3,-51,21.4,.16)
    plan.doors.push([0,-51,3.2,0])
    wall(i,-23.5,-25,1,.18)
    wall(i,21.5,-25,3,.18)
    // Product counters under the track lights. The transfer aisle at
    // z=-30 aligns with both café-side washrooms and the central doors.
    for(const x of [-11,-5,5,11,17])for(const z of [-35,-40,-45]){
      if(i===2||i===3)display(i,x,z,3.65,4)
      else{
        fixture(i,x,z,3.45,1,.83,oak)
        for(const a of [-1,0,1]){
          if(i===1){
            add(x+a,z,H+.97,.33,.26,.12,iron,false)
            add(x+a,z,H+1.29,.72,.085,.48,iron,false)
            add(x+a,z+.046,H+1.29,.66,.01,.41,'#469298',false)
          }else for(let k=0;k<3;k++)
            add(x+a,z,.96+k*.11,.69,.54,.105,k%2?red:cream,false)
        }
      }
    }
    for(const x of [-11,-5,5,11])for(const z of [-55,-60]){
      fixture(i,x,z,3.5,1.4,i===3?2.21:.91,i===3?'#6e8388':oak)
      if(i===0||i===2)for(const a of [-1,0,1])
        add(x+a,z,y+1.31,.86,.86,.66,'#b28761')
      if(i===1){
        add(x,z,H+1.32,.84,.13,.62,iron)
        add(x,z+.07,H+1.32,.77,.02,.55,'#648493',false)
      }
    }
    for(const z of [-47,-37,-29,-57])for(const x of [-10,0,10])
      strips.push([x,y+H-.49,z,i])
    if(i>1){
      for(const x of [-18,-12,-6,6,10])for(const z of [-9,-14,-19])
        display(i,x,z,3.6,i===2?3:4)
      for(const x of [-18,-8,0,11])for(const z of [-10,-20])strips.push([x,y+H-.49,z,i])
    }
  }
  add(-.5,-38,8.16,47,26,.2,cream)
  add(.55,-57.5,8.16,32.7,13,.2,cream)
  // Back-of-café restrooms. A continuous aisle crosses both open entries.
  for(const [x,label] of [[-21.75,'Women’s restroom'],[-17.25,'Men’s restroom']]){
    area(1,label,x-2.25,x+2.25,-30.4,-25)
    plans[1].rooms.at(-1).kind='restroom'
    wall(1,x-.88,-30.4,2.74,.12)
    wall(1,x+2.1,-30.4,.3,.12)
    plans[1].doors.push([x+1.17,-30.4,1.56,0])
    fixture(1,x-1.76,-28.97,.72,1.72,.82,cream)
    for(const a of [-1,1]){
      add(x+a,-25.62,H+.23,.55,.73,.46,cream)
      add(x+a,-25.36,H+.67,.58,.23,.54,cream)
    }
    add(x,-26.29,H+.97,.07,2.18,1.94,'#aeb6ac')
    strips.push([x,H+3.53,-28,1])
  }
  for(const x of [-19.5,-15.06])wall(1,x,-27.7,.12,5.4)
  // Technology displays in the gallery over the White Plaza sales aisle.
  for(const x of [-5,0,5]){
    fixture(1,x,-19.1,3,.83,.87,oak)
    for(const s of [-.78,.78]){
      add(x+s,-19.1,H+1.17,.71,.13,.47,iron,false)
      add(x+s,-19.02,H+1.17,.65,.04,.4,'#6897af',false)
    }
  }
  for(const x of [-3.45,2.8])for(const z of [-8,-11.5,-15]){
    fixture(0,x,z,.95,1.45,.43,iron)
    add(x,z,1.02,.042,.042,1.05,iron)
    add(x,z,1.54,.05,1.39,.05,iron,false)
    for(let j=-4;j<=4;j++){
      add(x,z+j*.146,1.09,.63,.11,.72,j%3?red:cream,false)
      add(x,z+j*.146,1.36,.9,.11,.23,j%3?red:cream,false)
    }
    blocks.push({x,z,y:1.02,w:.9,t:1.36,h:1.05,spin:0})
  }
  // Stanford Access Guide describes overhead wayfinding to the right.
  // Faces read from the plaza, sales aisle, car and café respectively.
  const boards=[
    [0,-4.3,3.88,0,'Elevator  ↑    Café  F2'],
    [0,-21.3,H-.26,0,'Elevator  →'],
    [X,-18.9,8.06,Math.PI,'Café  →'],
    [-14,-20.5,8.06,-Math.PI/2,'Elevator  ↑'],
    [0,-27,3.89,0,'Stationery  ↑'],
    [0,-27,8.06,0,'Technology  ↑'],
    [-13.9,-25.2,8.06,0,'Restrooms  ←'],
    [0,-27,-.26,0,'Textbooks  ↑'],
    [0,-27,-H-.26,0,'Stockroom  ↑']
  ]
  for(const [x,z,top,a] of boards){
    const h=top-.64
    if(a===-Math.PI/2)add(x,z,h,.08,2.32,.46,red)
    else add(x,z,h,2.32,.08,.46,red)
    for(const k of [-.91,.91])add(x+k*Math.cos(a),z-k*Math.sin(a),top-.205,.025,.025,.41,iron,false)
  }
  for(const x of [-18,0,13])for(const z of [-10,-20])lights.push([x,7.77,z])
  lights.push([-19,7.77,-22],[X,7.77,-20],[X,3.65,-20])
  lights.push([10,3.65,-19],[-9,3.65,-12],[0,3.63,-1.2])
  zones.reverse()
  let floor,terrain,o,car,base
  const portal=(x,z)=>Math.abs(x)<=15&&z>=-5&&z<=0
  const shop=(x,z)=>z>=-25?x>=-23&&x<=20&&z<=-5:
    z>=-51?x>=-24&&x<=23:z>=-64&&x>=-15.8&&x<=16.9
  const voidAt=(x,z)=>Math.abs(x)<7&&z> -18&&!(x< -4.55&&z>=-7.4)
  const relative=()=>(G.player?.pos?.y??base)-base
  const level=y=>y>H/2?1:y< -1.5*H?3:y< -H/2?2:0
  function onStair(x,z,feet){
    for(const a of flights){
      if(Math.abs(x-a.x)>a.w/2||z<a.z||z>a.z+run)continue
      const top=a.y+Math.min(count,1+Math.floor((z-a.z)/step))*H/count
      if(Math.abs(feet-top)<1.65)return {a,top}
    }
  }
  const shaft=(x,z)=>Math.abs(x-X)<1.5&&z<Z&&z>=Z-2.55
  const approach=(x,z)=>Math.abs(x)<=15&&z>=0&&z<=8.5
  function grade(x,z,central=Math.abs(x)<=8){
    const f=floor??0
    if(z<=0||!terrain)return f
    if(central&&z<2)return f-.13*Math.floor(z/.4)
    const t=central?(z-2)/6.5:z/8.5
    return f+(1-t)*(central?-.65:0)+t*(terrain(...world(x,z))+.025-f)
  }
  // Match the registered contacts, including the lift surround. Moving
  // lift gates use liftStops. Only route review may pose the shop doors.
  const obstacles=[]
  const reviewObstacles=()=>leaves.every(p=>p.group&&p.hit)
    ?obstacles.slice(leaves.length).concat(leaves.map(p=>[slide(p.center,p.sign,1),0,-lip,1.2,2.75,.07]))
    :obstacles
  function move(p){
    p.x=slide(p.center,p.sign,p.t)
    if(p.rect)p.rect[0]=p.x
    if(p.group)p.group.position.x=p.x
    if(p.hit){
      const [x,z]=world(p.x,-lip)
      p.hit.x=x+o.x;p.hit.z=z+o.z
    }
  }
  const art={id,door,entryId:door.id,approach:10,pitch:-.08,wall(){},roof(){return false},splitContact:i=>i===edge,
    components:[...strips.map(([x,y,z,i],k)=>({id:id+'/fixture/'+k,glass:false,lightSource:true,
        light:{kind:'lamp',position:[x,y,z],floorId:plans[i].id,color:'#ffedcc',control:'always',groupId:id}})),
      ...panes.map((_,i)=>({id:'pane-'+i,glass:true,lightSource:false})),
      ...leaves.map((_,i)=>({id:'door-'+i,glass:true,lightSource:false})),
      ...lights.map((position,i)=>({id:'lamp-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,floorId:position[1]>H?'2':'1',control:'always',groupId:id}}))],
    hardscape:(x,z)=>shop(x,z)||portal(x,z)||approach(x,z),
    // The west steps and landing belong to the bookstore. Leave the
    // neighboring POIs intact, and let mapAt own the interior at the sill.
    outdoorTitleAt(px,pz,feet){
      if(floor==null||!terrain)return
      const [x,z]=local(px,pz)
      if(z<=-lip||!(portal(x,z)||approach(x,z)))return
      if(Math.abs(feet-grade(x,z))<=.85)return name
    },
    tickEntry(px,pz){
      const [x,z]=local(px,pz),dt=Math.min(.08,G.time.dt||0)
      if(car&&G.player?.pos)car.tick(x,z,G.player.pos.y-base,true)
      for(const p of leaves){
        const open=Math.abs(x-p.center)<2.45&&Math.abs(z+lip)<4&&Math.abs(relative())<2
        p.t=Math.max(0,Math.min(1,p.t+dt*(open?3:-1.8)))
        move(p)
      }
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(approach(x,z))return grade(x,z)
      if(portal(x,z))return floor
      if(!shop(x,z))return
      const feet=relative(),stair=onStair(x,z,feet)
      if(stair)return floor+stair.top
      const lift=car?.surface(x,z,undefined,feet)
      if(lift!=null)return floor+lift
      const i=level(feet)
      if(!shaft(x,z))return floor+(i===1&&voidAt(x,z)?0:plans[i].y)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>40||z>9||z< -75)return false
      if(shop(x,z)||portal(x,z)||approach(x,z)){
        const feet=relative(),stair=onStair(x,z,feet)
        const y=stair?.top??plans[level(feet)].y
        if(!y&&Math.abs(z+lip)<.04&&leaves.some(p=>Math.abs(p.x-x)<.6))return true
        return blocks.some(p=>p.y+p.h/2>y+.08&&p.y-p.h/2<y+2&&Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.t/2)
      }
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
      }
      return inside
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+terrain(door.x,door.z)-floor
      if(!shop(x,z)&&!(portal(x,z)&&z<=-lip))return
      const riding=car?.ridingFrom(x,z),deck=car?.surface(x,z)
      const cabin=riding||deck!=null&&Math.abs(feet-deck)<1.7
      const stair=onStair(x,z,feet)
      const i=level(feet),plan=riding??plans[i]
      const area=zones.find(r=>r.i===i&&x>=r.a&&x<=r.b&&z>=r.f&&z<=r.g)
      if(!cabin&&!stair&&(Math.abs(feet-plan.y)>2.08||i!==0&&z> -5||i===1&&voidAt(x,z)))return
      return {id:plan.id,name,plans,x,z,room:cabin?'Elevator':stair?.a.title??area?.name??plan.rooms[i===1&&x< -15?1:0].name,
        liftStops:()=>car?.stops()??[],planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(b,kit){
      terrain=kit.ground;floor=b.base+.65;o=kit.offset
      if(!kit.store||!o)return
      base=floor+o.y
      const hit=(x,z,w,t,lo,hi,extra={})=>{
        const [a,d]=world(x,z)
        return kit.store.add(kit.solid(o.x+a,o.z+d,w/2,t/2,yaw,base+lo,base+hi,'smooth',{noGrip:true,...extra}))
      }
      obstacles.length=0
      for(const p of leaves)obstacles.push(p.rect=[p.x,0,-lip,1.2,2.75,.07])
      for(const p of blocks)obstacles.push([p.x,p.y-p.h/2,p.z,p.w,p.h,p.t])
      for(const p of blocks)hit(p.x,p.z,p.w,p.t,p.y-p.h/2,p.y+p.h/2)
      for(const p of leaves)p.hit=hit(p.x,-lip,1.2,.07,0,2.75,{sweepRadius:2})
      for(let i=0;i<5;i++)hit(0,.2+i*.4,16,.4,-1.15,-i*.13)
      for(const [a,b,start] of [[-15,-8,0],[-8,8,2],[8,15,0]]){
        hit((a+b)/2,(start+8.5)/2,b-a,8.5-start,-2,.3,{sampleTop:(x,z)=>o.y+grade(...local(x-o.x,z-o.z),start===2)})
      }
      art.hit=hit
    },
    drawElevation(b,{i,box,T,parent,quad,signs}){
      if(i!==edge)return false
      const y=floor??b.base+.65,[u,v]=world(0,0)
      const put=(x,h,z,w,t,d,color,spin=0)=>{
        const [a,b]=world(x,z)
        box(a,y+h,b,w,t,d,yaw+spin,color)
      }
      const [sx,sz]=world(0,.09)
      signs?.push({name:'STANFORD BOOKSTORE',engraved:true,letterHeight:.2,plaque:.53,
        theme:{tint:iron},front:{a:sx,c:sz,nx:Math.sin(yaw),nz:Math.cos(yaw),l:6}})
      for(const p of boxes)put(p.x,p.y,p.z,p.w,p.h,p.t,p.color,p.spin)
      for(const x of [-5,0,5])b.doors.push({...entry(x),y})
      for(let j=0;j<5;j++)put(0,-.13*j-.5,.2+j*.4,16,1,.4,j%2?'#b8a994':'#c5b7a1')
      const at=(x,z,side=false)=>{
        const [a,b]=world(x,z)
        return [a,floor==null?y-.65:grade(x,z,!side),b]
      }
      for(const [a,b,start] of [[-15,-8,0],[-8,8,2],[8,15,0]]){
        for(let j=0;j<10;j++){
          const z=start+(8.5-start)*j/10,t=start+(8.5-start)*(j+1)/10
          quad(at(a,z,!start),at(a,t,!start),at(b,t,!start),at(b,z,!start),j%2?'#c8bdab':'#cabfac')
        }
      }
      // Fascias below the two sloping bypasses where they pass the risers.
      for(const x of [-8,8])for(let j=0;j<10;j++){
        const z=2+j*.65,t=z+.65,p=at(x,z),q=at(x,t)
        const topA=at(x,z,true)[1],topB=at(x,t,true)[1]
        if(floor!=null)quad(p,q,[q[0],topB,q[2]],[p[0],topA,p[2]],sand)
      }
      const root=new T.Group()
      root.rotation.y=yaw;root.position.set(u,y,v);parent.add(root)
      const geo=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xc0dfe5,transparent:true,opacity:.21,depthWrite:false}),
        metal=new T.MeshStandardMaterial({color:iron}),lit=new T.MeshBasicMaterial({color:0xffedcc}),
        stock=new T.MeshStandardMaterial({roughness:.83})
      function mesh(group,x,h,z,w,t,d,material){
        const m=new T.Mesh(geo,material)
        m.scale.set(w,t,d);m.position.set(x,h,z)
        m.userData.glass=material===glass;m.userData.lightSource=material===lit
        group.add(m);return m
      }
      const lettering=[],face=new T.PlaneGeometry(2.3,.44)
      for(const [x,z,top,a,label] of boards){
        const canvas=document.createElement('canvas')
        canvas.width=920
        canvas.height=176
        const ctx=canvas.getContext('2d')
        ctx.fillStyle=red
        ctx.fillRect(0,0,920,176)
        ctx.font='bold 78px sans-serif'
        ctx.textAlign='center'
        ctx.textBaseline='middle'
        ctx.fillStyle=cream
        ctx.fillText(label,460,88,866)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const ink=new T.MeshStandardMaterial({map,roughness:.78})
        const sign=new T.Mesh(face,ink)
        sign.rotation.y=a
        sign.position.set(x+.043*Math.sin(a),top-.64,z+.043*Math.cos(a))
        sign.userData.glass=false
        sign.userData.lightSource=false
        root.add(sign)
        lettering.push(ink)
      }
      for(const p of panes)mesh(root,p.x,p.y,p.z,p.w,p.h,p.t,glass)
      const tracks=new T.InstancedMesh(geo,lit,strips.length)
      tracks.userData.components=[]
      const trackPose=new T.Matrix4()
      strips.forEach(([x,h,z],i)=>{
        tracks.setMatrixAt(i,trackPose.makeScale(2.46,.06,.22).setPosition(x,h,z))
        tracks.userData.components.push({...art.components[i],instance:i})
      })
      root.add(tracks)
      const pitch=Math.atan2(5.45,4.8),length=Math.hypot(5.45,4.8)
      const tiles=new T.InstancedMesh(geo,stock,100)
      const pose=new T.Object3D()
      for(let k=0;k<100;k++){
        pose.rotation.x=pitch;pose.position.set(-14.85+k*.3,6.795,-2.4)
        pose.scale.set(.3,.13,length);pose.updateMatrix()
        tiles.setMatrixAt(k,pose.matrix)
        tiles.setColorAt(k,new T.Color(['#766757','#837361','#736253'][k%3]))
      }
      tiles.userData.glass=false;tiles.userData.lightSource=false;root.add(tiles)
      const batch=new T.InstancedMesh(geo,stock,books.length)
      const matrix=new T.Matrix4()
      books.forEach(([x,h,z,w,t,d,color],i)=>{
        batch.setMatrixAt(i,matrix.makeScale(w,t,d).setPosition(x,h,z))
        batch.setColorAt(i,new T.Color(color))
      })
      batch.userData.lightSource=false;batch.userData.glass=false;root.add(batch)
      for(const leaf of leaves){
        const g=leaf.group=new T.Group()
        g.position.z=-lip;root.add(g);move(leaf)
        mesh(g,0,1.375,0,1.12,2.59,.022,glass)
        for(const x of [-.58,.58])mesh(g,x,1.375,0,.04,2.75,.07,metal)
        for(const h of [.04,1.02,2.71])mesh(g,0,h,0,1.12,.08,.07,metal)
      }
      for(const [x,h,z] of lights){
        mesh(root,x,h+.09,z,1.24,.08,.24,lit)
        const light=new T.PointLight(0xffedcd,h>H?135:46,14,2)
        light.position.set(x,h,z);root.add(light)
      }
      let hardware
      if(o&&art.hit){
        const pos=G.player?.pos,[a,d]=world(X,Z)
        const start=pos&&Math.hypot(pos.x-o.x-a,pos.z-o.z-d)<3.5?level(pos.y-base):0
        const ordered=[levels[start],...levels.filter((_,i)=>i!==start)]
        car=installLifts({T,root,base,plans,zone(){},box:put,
          wall(x,h,z,w,t,d,color){
            put(x,h+t/2,z,w,t,d,color)
            obstacles.push([x,h,z,w,t,d])
            art.hit(x,z,w,d,h,h+t)
          },
          liftBanks:[{id:bank,name,xs:[X],z:Z,dir:1,levels:ordered,
            labels:{1:'F1 · Sales floor',2:'F2 · Café',B1:'B1 · Textbooks',B2:'B2 · Stockroom'}}]})
        car.bind((x,z)=>art.hit(x,z,1.56,.1,-2*H-.2,H+3.5))
        hardware=root.getObjectByName('Public elevators')
        for(const seat of seats){
          const [a,b]=world(seat.x,seat.z)
          addBench(parent,new T.Matrix4().makeRotationY(yaw+seat.angle).scale(new T.Vector3(seat.w/2.78,seat.h/.52,1))
            .setPosition(a,y+seat.y,b),o)
        }
      }
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:-1.5,z:-15,w:43,t:20,bottom:-2*H-.26,top:9.55},{x:-.5,z:-38,w:47,t:26,bottom:-2*H-.26,top:9.55},{x:.55,z:-57.5,w:32.7,t:13,bottom:-2*H-.26,top:9.55},{x:0,z:-2.5,w:30,t:5,bottom:-.26,top:3.88}])
      const unbind=bindVisitSlab(terrain,parent,[u,v,Math.cos(yaw),Math.sin(yaw)],[[-23,20,5,25],[-15,15,-8.5,5]])
      const rearCut=bindVisitSlab(terrain,parent,[u,v,Math.cos(yaw),Math.sin(yaw)],[[-24,23,25,51],[-15.8,16.9,51,64]])
      const mounted=car
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root);unbind?.();rearCut?.();tracks.dispose();mounted?.dispose()
        if(hardware){hardware.dispose();hardware.geometry.dispose();hardware.material.dispose()}
        face.dispose()
        for(const ink of lettering){ink.map.dispose();ink.dispose()}
        batch.dispose();tiles.dispose()
        for(const item of [geo,stock,metal,glass,lit])item.dispose()
      })
      return true
    }}
  return art
}

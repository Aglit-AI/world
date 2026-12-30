// map-ref: q1049423-castle-clinton-f1
// OpenFreeMap z14/4823/6160, OSM contributors. Metres east/south of Q1049423.
// Both through paths come from the mapped pedestrian tunnels. The courses,
// gallery sections, room partitions and kiosk openings are photo estimates.
// Existing ground-floor route. Battery Conservancy park plan (Feb 2018):
// https://www.thebattery.org/wp-content/uploads/2018/02/farm-entrance-map.pdf
// NPS, 2 March 2026, ticket office inside the fort:
// https://www.nps.gov/stli/planyourvisit/fees.htm
// https://www.nps.gov/cacl/planyourvisit/maps.htm (9 March 2016)
// 2025 Markos views, office, store, gallery and entrance:
// https://npplan.com/parks-by-state/new-york-national-parks/castle-clinton-national-monument-park-at-a-glance/
// https://michaelminn.net/newyork/parks/battery-park/2008-12-05_12-43-33.jpg
// OpenFreeMap 20261220_080001_pt: separate nine-point ticket ring and
// eight-point store. Service faces fitted to the two broad court-facing
// edges. Canopy, counter, equipment and movable line positions estimated.
// No public interior in ticket booth. Current Street View unavailable.
// 40.70359887,-74.01642361 -> 40.70355870,-74.01652960 (243.435 deg).
// Window approach 40.70348918,-74.01683763 -> 40.70350036,-74.01686735.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const name='Castle Clinton',id='q1049423-castle-clinton',iron='#302e30',wood='#623e33'
const stone=['#945d46','#aa7056','#89503d','#b87d60','#905740','#a06650']
const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
function inside(r,x,z){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[c,d]=r[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes
  }
  return yes
}
function edge(a,b){
  const l=dist(a,b),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l
  return {l,yaw:-Math.atan2(dz,dx),at:(s,d=0)=>[a[0]+s*dx-d*dz,a[1]+s*dz+d*dx]}
}
function sides(r,fn){
  r.forEach((a,i)=>fn(edge(a,r[(i+1)%r.length]),i))
}
function cut(r,target){
  let hit
  sides(r,(e,i)=>{
    if(dist(e.at(e.l/2),target)<1&&e.l>6)
      hit=[e.at(e.l/2+1.65),...r.slice(i+1),...r.slice(0,i+1),e.at(e.l/2-1.65)]
  })
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==4823||j!==6160)return
  const [X,Z]=frame.position(40.70348,-74.01681)
  const local=r=>r.map(([x,z])=>[x-X,z-Z])
  const houses=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(Math.hypot(h.x-X,h.z-Z)<23)houses.push(h)
  const free=h=>!(h.campusArt||h.protected||h.authored||h.profile||h.model||h.part||h.lift||h.residence||h.tiered)
  const matches=(h,points)=>points.every(p=>h.rim[0].some(([x,z])=>dist([x-X,z-Z],p)<.85))
  const fort=houses.find(h=>h.rim?.length===2&&matches(h,[[21.9,-12.3],[-27,3.5],[33.2,12.1],[.2,33]]))
  if(!fort||!free(fort))return
  const [outer,court]=fort.rim.map(local)
  const a=cut(outer,[23.7,-8.7]),b=cut(court,[11.75,-1.65])
  if(!a||!b)return
  const kiosks=[]
  for(const [shop,points] of [[true,[[-3.4,14],[1.6,19.4],[4.3,14.9]]],
    [false,[[-12.5,-7.8],[-5.2,-4.2],[-9.3,-.1]]]]){
    const h=houses.find(q=>q.rim?.length===1&&matches(q,points))
    if(!h||!free(h))continue
    kiosks.push({h,shop,r:local(h.rim[0])})
  }
  // OSM relation 3695755, entrance nodes 5816038507 and 2824828729.
  const [mx,mz]=frame.position(40.7035587,-74.0165296)
  const [rx,rz]=frame.position(40.7033375,-74.0170939)
  const door={x:mx,z:mz,normal:Math.atan2(2,-1),length:3.3,primary:true}
  const back={id:id+'-battery',x:rx,z:rz,normal:Math.atan2(-2,1),length:2.5}
  // One continuous C gives the contact hook ownership of BOTH edges of
  // the gallery. Keep the actual courtyard void in the roof triangulation.
  fort.rim=[[...a,...b].map(([x,z])=>[X+x,Z+z])]
  // District base is the datum. No stairs. The court is one triangulated
  // paving surface. Wood finishes start at this surface, not below it.
  const grade=.055,gateFinish=.018,caseFinish=.008
  const bayTop=3.505,bayThickness=.19,soffit=bayTop-bayThickness
  const windows=[],lights=[],shades=[]
  const blocks=[],pieces=[],panes=[],benches=[],labels=[],roofs=[]
  function part(e,s,d,y,w,h,t,color,solid=false,emit=false){
    const [x,z]=e.at(s,d)
    const row={x,z,y,w,h,t,color,yaw:e.yaw}
    if(emit)lights.push(row)
    if(color==='glass')panes.push(row)
    else pieces.push(row)
    if(solid)blocks.push(row)
  }
  const east=edge([0,0],[1,0])
  const axis=edge([23.7,-8.7],[27.7,-.7])
  shades.push({p:axis.at(0,6.87),yaw:axis.yaw,w:3.26,t:13.74,top:4.105})
  for(const x of [-6.4,6.4])shades.push({p:axis.at(x,6.7),yaw:axis.yaw,w:9.1,t:9.5,top:soffit})
  // Plan x runs along the gatehouse, z follows the through walk into the court.
  const plan=(x,z)=>[(x-23.7+2*(z+8.7))/Math.sqrt(5),(z+8.7-2*(x-23.7))/Math.sqrt(5)]
  const board=(e,s,d,y,w,text)=>labels.push({p:e.at(s,d),yaw:e.yaw+Math.PI,y,w,text})
  // Stone backing stops at every embrasure. Separate projecting stones
  // break up the mortar bed without crossing the sill or head.
  sides(outer,(e,i)=>{
    const p=e.at(0),q=e.at(e.l),L=e.l
    const front=dist(e.at(L/2),[23.7,-8.7])<1
    const left=dist(p,[-23.8,15.8])<.9,right=dist(q,[-23.8,15.8])<.9
    const lo=left?1.28:0,hi=L-(right?1.28:0)
    const port=!front&&!left&&!right&&L>3.7&&dist(e.at(L/2),[23.7,-8.7])>21
    const gap=front?1.65:port?.89:0
    const ranges=gap?[[lo,L/2-gap],[L/2+gap,hi]]:[[lo,hi]]
    function bed(u,v,bottom,top){
      if(v<=u)return
      part(e,(u+v)/2,.84,(bottom+top)/2,v-u+.045,top-bottom,1.7,'#785549',true)
      const n=Math.ceil((top-bottom)/.43),h=(top-bottom)/n
      for(let j=0;j<n;j++){
        let start=u,k=0
        while(start<v-.01){
          const end=Math.min(v,start+(!k&&j%2?.51:1.04+.12*((j+i+k)%3)))
          if(end-start>.045)part(e,(start+end)/2,-.031,bottom+h*(j+.5),end-start-.022,h-.021,.085,stone[(j*5+i*7+k*3+k%2)%6])
          start=end;k++
        }
      }
    }
    for(const [u,v] of ranges)bed(u,v,-.24,5.72)
    if(port){
      bed(L/2-gap,L/2+gap,-.24,1.07)
      bed(L/2-gap,L/2+gap,2.56,5.72)
      for(let k=-3;k<=3;k++)part(e,L/2+k*.235,1.48,1.81,.038,1.5,.042,iron)
      for(const y of [1.44,2.17])part(e,L/2,1.49,y,1.81,.044,.045,iron)
      const [x,z]=e.at(L/2,.82)
      blocks.push({x,z,y:1.8,w:1.76,h:1.5,t:.06,yaw:e.yaw})
    }
    if(front)bed(L/2-gap,L/2+gap,3.55,5.72)
    if(left||right)bed(left?0:hi,left?lo:L,2.65,5.72)
    part(e,L/2,.76,5.78,L+.18,.19,1.94,'#735144')
  })
  // Main gate, paired rusticated pilasters and the recessed blind arch.
  for(const sign of [-1,1]){
    for(const s of [2.02,3.43]){
      // NPS front views show four projecting piers. Keep one continuous
      // shaft contact through the mortar joints and the wider foot below.
      const x=sign*s,d=-.38,w=.79,t=.77
      for(let k=0;k<11;k++)part(axis,x,d,.25+.49*k,w,.47,t,stone[(k+2)%6])
      const [px,pz]=axis.at(x,d)
      blocks.push({x:px,z:pz,y:2.7,w,h:5.37,t,yaw:axis.yaw})
      for(const y of [.18,5.48])part(axis,x,d,y,.97,.32,.94,'#774533',true)
    }
    // Back the plaques into the stone facing (outer surface at -.0735).
    part(axis,sign*5.1,-.09,2.07,.93,1.35,.12,iron)
    part(axis,sign*5.1,-.16,2.07,.79,1.21,.045,'#695143')
    for(const s of [4.8,10.6]){
      part(axis,sign*s,2.3,6.37,1.23,1.4,1.35,'#84523d')
      part(axis,sign*s,2.3,7.09,1.37,.18,1.47,'#593e35')
    }
    part(axis,sign*4.8,-4,.22,.44,.44,.44,iron)
    part(axis,sign*4.8,-4,1.9,.13,3.25,.13,iron,true)
    part(axis,sign*4.8,-4,3.63,.37,.56,.37,LANTERN)
    for(const y of [3.32,3.94])part(axis,sign*4.8,-4,y,.51,.1,.51,iron)
  }
  for(let k=-7;k<=7;k++){
    const h=Math.sqrt(1-(k/7.5)**2)*1.32
    part(axis,k*.21,-.11,3.55+h/2,.204,h,.22,'#684032')
  }
  for(const [y,w,t] of [[5.77,7.9,.45],[6.09,8.32,.23],[6.3,8.63,.17],[6.61,7.66,.46],[6.95,4.02,.28]])
    part(axis,0,-.14,y,w,t,1.76,stone[2])
  board(axis,0,-1.04,5.76,3.76,'CASTLE CLINTON')
  // The entrance photograph shows the gate leaves folded against brick
  // returns, with boards underfoot and exposed joists overhead.
  part(axis,0,6.87,4.93,3.86,1.65,13.78,'#745647',true)
  // Stop at the return walls, including the two parked gate leaves.
  const gateRuns=[[0,1.63,1.63],[1.63,3.35,1.43],[3.35,13.72,1.63]]
  for(const [start,end,half] of gateRuns)for(let k=-8;k<=8;k++){
    const w=2*half/17
    part(axis,k*w,(start+end)/2,grade+gateFinish/2,w-.005,gateFinish,end-start,k%2?'#715040':'#826352')
  }
  for(let k=-3;k<=3;k++)
    part(axis,k*.52,6.86,3.99,.14,.25,13.72,'#49332a')
  for(let k=0;k<24;k++)
    part(axis,0,k*.56+.29,4.07,3.6,.074,.19,'#75523b')
  for(const side of [-1,1]){
    part(axis,side*1.79,7.45,1.99,.32,4.21,11.7,'#975a48',true)
    for(let k=0;k<22;k++)
      part(axis,side*1.625,7.45,.17+k*.18,.024,.013,11.69,'#c39378')
    part(axis,side*1.51,2.49,1.73,.16,3.42,1.72,'#432f26',true)
    for(let k=0;k<5;k++)for(let j=0;j<9;j++)
      part(axis,side*1.42,1.83+.33*k,.24+.36*j,.05,.055,.055,iron)
    part(axis,side*1.57,4.68,2.89,.14,.37,.32,iron)
    part(axis,side*1.48,4.68,2.89,.07,.23,.18,LANTERN,false,true)
  }
  // Open covered walk. Masonry piers recur along the inner edge.
  sides(court,e=>{
    const n=Math.ceil(e.l/5)
    part(e,e.l/2,-.04,3.34,e.l+.14,.32,.42,'#493630')
    for(let k=0;k<n;k++){
      const s=e.l*k/n,p=e.at(s)
      const [along,depth]=plan(...p)
      if(dist(p,[-15.6,11.7])<2.3||depth<15&&Math.abs(along)<13.5)continue
      part(e,s,-.2,1.58,.63,3.2,.63,'#ad755d',true)
      for(const y of [.19,3.03])part(e,s,-.2,y,.81,.29,.81,'#795042')
    }
    // Slated canopy over the open arcade.
    const pt=(s,d,h)=>{const [x,z]=e.at(s,d);return [x,h,z]}
    roofs.push([pt(-.12,.3,3.51),pt(e.l+.12,.3,3.51),pt(e.l+.94,-4,5.81),pt(-.94,-4,5.81)])
  })
  // Estimated public bays flank the passage. No back-of-house route.
  const rooms=[],features=[],doors=[]
  function room(e,u,v,a,b,title){
    const pts=[e.at(u,a),e.at(v,a),e.at(v,b),e.at(u,b)].map(p=>plan(...p))
    const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1])
    rooms.push({x:Math.min(...xs),z:Math.min(...zs),w:Math.max(...xs)-Math.min(...xs),
      d:Math.max(...zs)-Math.min(...zs),kind:title?'room':'hall',name:title})
  }
  function marker(e,s,d,kind,title){
    const [x,z]=plan(...e.at(s,d))
    features.push({id:id+'-'+kind+'-'+features.length,x,z,kind,name:title,to:[],outdoors:kind==='exit'})
  }
  room(axis,-20,20,11.3,40,'Courtyard')
  room(axis,-13,13,40,48,'')
  room(axis,-1.63,1.63,0,11.3,'Main gate')
  room(axis,-.64,1.86,48,53.5,'')
  for(const side of [-1,1]){
    const s=side*12.15
    part(axis,s,13.6,1.58,.68,3.18,.68,'#ad755d',true)
    room(axis,side<0?-26:20,side<0?-20:26,16,34,'')
  }
  for(const [x,z,w] of [[mx-X,mz-Z,3.3],[rx-X,rz-Z,2.5]]){
    doors.push([...plan(x,z),w,0])
    const main=x===mx-X
    const [u,v]=plan(x,z)
    features.push({id:main?id+'-main':back.id,x:u,z:v,kind:'exit',to:[],
      name:main?'The Battery':'Waterfront',outdoors:true,publicEntry:main})
  }
  for(const side of [-1,1]){
    const s=side*6.4,rest=side===1
    // OSM 3706396010 locates the toilets left of the inbound walk.
    // NPS lists two separate facilities. Keep two independent clear routes.
    const openings=rest?[4.23,8.57]:[s]
    const half=rest?.95:1.1
    const wall=(x,d,w,t,color)=>part(axis,x,d,(soffit+grade)/2,w,soffit-grade,t,color,true)
    wall(side*10.84,6.6475,.23,9.085,wood)
    wall(s,2.01,8.96,.19,'#84523d')
    part(axis,s,6.7,bayTop-bayThickness/2,9.1,bayThickness,9.5,'#aa9177',true)
    let last=s-4.49
    for(const center of openings){
      const radius=rest?2.15:4.4
      const title=rest?'Restrooms':'Museum'
      room(axis,center-radius,center+radius,2.1,11.3,title)
      marker(axis,center,10.2,rest?'restroom':'service',title)
      doors.push([center,11.3,half*2,0])
      wall((last+center-half)/2,11.3,center-half-last,.22,wood)
      last=center+half
      for(const j of [-1,1])
        part(axis,center+j*(half+.05),11.49,(grade+2.675)/2,.12,2.675-grade,.16,iron)
      part(axis,center,11.3,(soffit+2.675)/2,half*2,soffit-2.675,.28,wood,true)
      if(rest)part(axis,center,6.7,3.27,1.35,.075,.38,LANTERN,false,true)
    }
    wall((last+s+4.49)/2,11.3,s+4.49-last,.22,wood)
    if(rest){
      wall(s,6.6475,.18,9.085,'#c7bcaa')
      for(const j of [-1,1]){
        const center=s+j*2.17
        part(axis,center,2.89,.4,.68,.75,.89,'#eae5d6',true)
        part(axis,center,2.34,.86,.67,.66,.23,'#ded8ce',true)
        part(axis,s+j*3.91,8.01,.86,.8,.22,1.74,'#d6cbb9',true)
        part(axis,s+j*3.97,8.01,1.08,.085,.29,.1,iron)
        // Offset privacy screen, 2 m remains clear on its inner side.
        part(axis,s+j*3.21,5.47,1.06,2.04,2.12,.12,'#a09889',true)
      }
    }else{
      // Steven Markos, Castle Clinton Fort Tour, 2025 room and 1941 close-up.
      // Three waterfront scenes, left to right when facing the display.
      // Case sizes and skyline relief are estimates within the existing bay.
      const trim='#253041',rail='#9ca4a6'
      for(let j=0;j<44;j++)
        part(axis,s+(j-21.5)*.198,6.65,grade+caseFinish/2,.196,caseFinish,9.08,
          ['#966b49','#876042','#966e50','#80583d'][j%4])
      part(axis,s,3.18,.51,8.72,.9,2.14,trim,true)
      part(axis,s,3.18,2.43,8.72,.42,2.14,trim)
      for(let j=0;j<=3;j++)
        part(axis,s+(j-1.5)*2.88,3.18,1.59,.08,1.26,2.14,trim,true)
      for(let k=-1;k<=1;k++){
        const c=s+2.88*k
        part(axis,c,2.16,1.59,2.8,1.26,.1,'#648398')
        part(axis,c,3.22,1,2.8,.08,2.02,'#577889')
        part(axis,c,2.87,1.06,2.8,.04,1.32,'#868361')
        // part takes depth before elevation. Keep the relief on the tray,
        // between the painted horizon and the front pane.
        for(let row=0;row<3;row++)for(let col=0;col<8;col++){
          if(k<0&&(col+row)%3)continue
          const h=.08+((col*7+row*3)%11)*[.008,.022,.058][k+1]
          part(axis,c+(col-3.5)*.33,2.43+row*.31,1.08+h/2,.24,h,.24,
            ['#dac6a3','#b78e71','#cec3ad'][(col+row)%3])
        }
        // Round waterfront landmark, from offshore fort to aquarium.
        const center=axis.at(c,3.86)
        for(let j=0;j<16;j++){
          const angle=j*Math.PI/8
          const rim=edge(center,[center[0]+Math.cos(angle),center[1]+Math.sin(angle)])
          part(rim,0,.28,1.13,.116,.18,.06,'#986149')
        }
        if(k>=0)part(axis,c,3.86,1.24,.44,.04,.44,k?'#66716c':'#895345')
        part(axis,c,4.235,1.59,2.8,1.26,.024,'glass',true)
        part(axis,c,5.42,3.16,.14,.19,.14,trim)
        part(axis,c,5.42,3.055,.11,.025,.11,LANTERN,false,k===0)
      }
      part(axis,s,5.42,3.28,8.2,soffit-3.245,.085,trim)
      // One rail contact across the cases, shared by movement and F1.
      part(axis,s,4.94,.95,8.64,.055,.055,rail)
      const [x,z]=axis.at(s,4.94)
      blocks.push({x,z,y:.52,w:8.64,h:.92,t:.055,yaw:axis.yaw})
      for(let j=-2;j<=2;j++)
        part(axis,s+j*2.15,4.94,.5,.05,.88,.05,rail)
    }
  }
  // Flagstaff clear of the southwest walk (OSM node 11016695721).
  part(east,-11.8,9,.2,.48,.4,.48,'#a79482',true)
  part(east,-11.8,9,5.1,.095,9.8,.095,'#b3b5ae',true)
  // https://npplan.com/wp-content/uploads/2025/11/Castle-Clinton-24-1536x864.jpg
  // Dark glazed pair with centre pulls. Opening angle, outward travel and
  // clearance timing estimated. Use the existing surveyed court-facing bay.
  const leaves=[]
  let storeRing,ticketRing
  for(const {h,r,shop} of kiosks){
    if(shop)storeRing=r
    else ticketRing=r
    const cx=shop?.25:-9.55,cz=shop?15.45:-4.17
    const title=shop?'Park Store':'Statue of Liberty & Ellis Island Tickets'
    // Inscribed under the kiosk eaves, clear of the exposed apron.
    shades.push({p:[cx,cz],yaw:0,w:5.26,t:5.26,top:3.03})
    if(shop)room(east,cx-2.64,cx+2.64,cz-2.64,cz+2.64,title)
    const face=shop?r.findIndex((p,i)=>dist(edge(p,r[(i+1)%r.length]).at(dist(p,r[(i+1)%r.length])/2),[0,11.7])<.65):-1
    sides(r,(e,i)=>{
      const m=e.l/2,doorway=shop&&face===i
      const service=!shop&&[[-5.915,-2.8],[-7.95,-.76]].some(q=>dist(q,e.at(m))<.55)
      // Trim both cheeks to the underside of the kiosk roof. The
      // transom only spans the cut, with a clear 2.40 m store opening.
      const opening=doorway?.96:Math.min(.74,m-.19)
      const head=2.455,top=3.03,ledge=1.02
      const plank='#954f39'
      for(const sign of [-1,1]){
        const side=m+sign*(m+opening)/2
        part(e,side,.105,(grade+top)/2,m-opening,top-grade,.21,plank,true)
        const strips=Math.ceil((m-opening)/.115)
        for(let k=1;k<strips;k++)
          part(e,m+sign*(opening+k*(m-opening)/strips),-.006,1.53,.012,2.92,.012,'#763c30')
        part(e,m+sign*(opening+.04),-.04,(head+grade)/2,.08,head-grade,.08,iron)
      }
      part(e,m,.105,(top+head)/2,opening*2,top-head,.21,plank,true)
      part(e,m,-.075,2.984,e.l,.092,.15,iron)
      const [a,b]=plan(...e.at(m-opening)),[u,v]=plan(...e.at(m+opening))
      const span=[(a+u)/2,(b+v)/2,Math.abs(u-a),Math.abs(v-b)]
      if(doorway){
        doors.push(span)
        for(const k of [-1,1]){
          const hinge=e.at(m+k*opening,-.045)
          leaves.push({e,m,k,hinge,w:opening,t:.074,h:head-grade,open:0})
        }
        part(e,m,1.22,2.82,.75,.08,.28,LANTERN,false,true)
        part(e,m,1.22,2.945,.07,.17,.07,iron)
        board(e,m,-.14,2.72,2.15,title.toUpperCase())
        marker(e,m,.65,'service',title)
      }else{
        windows.push(span)
        part(e,m,.105,(ledge+grade)/2,opening*2,ledge-grade,.21,plank,true)
        part(e,m,.04,(ledge+head)/2,opening*2,head-ledge,.025,'glass',true)
        if(!service){
          part(e,m,-.095,ledge-.045,opening*2+.12,.09,.19,iron)
          part(e,m,-.02,(ledge+head)/2,.048,head-ledge,.08,iron)
        }
      }
      if(service){
        // Green fascia, cream canopy, counter and queue seen from the
        // parade ground. The till remains behind the service glass.
        part(e,m,-.22,ledge-.05,1.66,.1,.44,'#493832',true)
        part(e,m,.47,ledge-.05,1.54,.1,.52,wood)
        part(e,m-.33,.43,1.22,.38,.30,.125,iron)
        part(e,m-.33,.43,1.045,.32,.05,.25,iron)
        part(e,m,-.68,2.505,e.l,.10,1.36,'#efe0bf')
        part(e,m,-1.39,2.52,e.l,.15,.06,'#527169')
        part(e,m,-.065,2.77,e.l,.34,.13,'#475c51')
        board(e,m,-.14,2.77,1.86,e.at(m)[0]>-7?'2   TICKETS':'1   TICKETS')
        for(const k of [-1,1]){
          part(e,m+k*1.04,-.025,1.72,.39,.89,.05,'#432a25')
          part(e,m+k*1.04,-.057,1.96,.34,.31,.014,'#96442c')
          for(let j=0;j<5;j++)part(e,m+k*1.04,-.057,1.73-j*.08,.28,.014,.014,'#ddc7a4')
        }
        part(e,m,-1.02,2.425,.46,.06,.14,LANTERN,false,true)
        shades.push({p:e.at(m,-.68),yaw:e.yaw,w:e.l,t:1.36,top:2.455})
        // 1.97 m clear between post bases. Open on both ends.
        for(const k of [-1,1]){
          const x=m+k*1.1
          for(const d of [-1.56,-3.85]){
            part(e,x,d,grade+.035,.23,.07,.23,iron)
            part(e,x,d,grade+.525,.066,.91,.066,iron)
            part(e,x,d,grade+1,.094,.04,.094,iron)
          }
          part(e,x,-2.705,grade+.93,.045,.074,2.224,iron)
          const [px,pz]=e.at(x,-2.705)
          blocks.push({x:px,z:pz,w:.23,t:2.52,h:1.02,y:grade+.51,yaw:e.yaw})
        }
        if(e.at(m)[0]>-7)marker(e,m,-1.2,'service',title)
      }else if(i%2===0&&!doorway){
        part(e,m,-.13,2.86,.26,.13,.26,iron)
        part(e,m,-.13,2.765,.18,.06,.18,LANTERN)
      }
      const [x,z]=e.at(0),[ex,ez]=e.at(e.l)
      roofs.push([[x,3.03,z],[cx,4.5,cz],[ex,3.03,ez]])
    })
    part(east,cx,cz,4.68,.14,.51,.14,iron)
    if(shop)for(const sign of [-1,1]){
      part(east,cx+sign*2.17,cz,.94,.67,1.88,2.9,wood,true)
      for(let j=0;j<4;j++)for(let k=0;k<11;k++)
        part(east,cx+sign*1.79,cz-1.21+k*.24,.38+.42*j,.16,.29,.19,
          ['#738285','#b98d56','#c7b397','#8d5144'][(k+j)%4])
    }
    // Use the surveyed ring for streaming and the single faceted roof
    // above. Do not add the default flat roof beneath these facets.
    Object.assign(h,handmade,{height:3.03,pitched:false,shape:'flat',
      campusArt:{id:id+(shop?'-store':'-tickets'),interior(){},wall(){},roof:()=>true,
        drawElevation:()=>true,splitContact:()=>true,blockedAt:()=>false}})
  }
  for(const [x,z] of [[6.4,15.6],[-7.6,15.5],[-7.6,-11.8]]){
    benches.push([x,z])
    blocks.push({x,z,w:2.78,h:.52-grade,t:.58,y:(.52+grade)/2,yaw:0})
    for(const d of [-.2,0,.2])part(east,x,z+d,.478,2.78,.085,.18,wood)
    for(const y of [.72,.91])part(east,x,z+.27,y,2.78,.14,.065,wood)
    for(const side of [-1,1]){
      part(east,x+side*1.08,z,(grade+.4355)/2,.085,.4355-grade,.58,iron)
      part(east,x+side*1.08,z+.26,.66,.075,.73,.075,iron)
    }
  }
  const at=(x,z)=>blocks.some(p=>{
    if(p.y-p.h/2>1.88||p.y+p.h/2<.28)return false
    const a=x-p.x,b=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    return Math.abs(a*c-b*s)<p.w/2&&Math.abs(a*s+b*c)<p.t/2
  })
  const obstacles=[],footprints=[]
  for(const p of blocks){
    if(p.y-p.h/2>1.88)continue
    const [x,z]=plan(p.x,p.z)
    const yaw=p.yaw-axis.yaw,c=Math.cos(yaw),s=Math.sin(yaw)
    const partition=p.h>1.5||p.color==='glass'
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+(u*p.w*c+v*p.t*s)/2,z+(-u*p.w*s+v*p.t*c)/2])
    footprints.push({points,kind:partition?'partition':'furniture'})
    if(Math.abs(s)<.001){
      obstacles.push([x,0,z,p.w,p.h,p.t])
      continue
    }
    const n=Math.ceil(p.w/.55),m=Math.ceil(p.t/.55)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=p.w*((i+.5)/n-.5),b=p.t*((j+.5)/m-.5)
      obstacles.push([x+a*c+b*s,0,z-a*s+b*c,Math.abs(c)*p.w/n+Math.abs(s)*p.t/m,p.h,Math.abs(s)*p.w/n+Math.abs(c)*p.t/m])
    }
  }
  // A leaf's pivot and angle drive its mesh, moving solid and map.
  // Keep projected segments short on the oblique F1 axes.
  const fixed=obstacles.length
  function pose(l,open){
    const yaw=l.e.yaw-l.k*open*open*(3-2*open)*Math.PI/2
    const x=l.hinge[0]-l.k*l.w/2*Math.cos(yaw)
    const z=l.hinge[1]+l.k*l.w/2*Math.sin(yaw)
    return {x,z,yaw}
  }
  function projectLeaf(list,l,p){
    const [x,z]=plan(p.x,p.z)
    const c=Math.cos(p.yaw-axis.yaw),s=Math.sin(p.yaw-axis.yaw)
    for(let n=0;n<8;n++){
      const u=((n+.5)/8-.5)*l.w
      list.push([x+c*u,0,z-s*u,Math.abs(c)*l.w/8+Math.abs(s)*l.t,l.h,
        Math.abs(s)*l.w/8+Math.abs(c)*l.t])
    }
  }
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.group?.parent))return obstacles
    const result=obstacles.slice(0,fixed)
    for(const l of leaves)projectLeaf(result,l,pose(l,1))
    return result
  }
  function sync(){
    obstacles.length=fixed
    for(const l of leaves){
      const p=pose(l,l.open)
      Object.assign(l,p)
      if(l.group)l.group.rotation.y=p.yaw
      if(l.hit){
        l.hit.x=origin.x+X+p.x
        l.hit.z=origin.z+Z+p.z
        l.hit.c=Math.cos(p.yaw)
        l.hit.s=Math.sin(p.yaw)
      }
      projectLeaf(obstacles,l,p)
    }
  }
  sync()
  let last=0
  function move(){
    const pos=G.player?.pos
    if(!origin||!pos||!leaves.length)return
    const now=performance.now()
    if(now-last<4)return
    const step=Math.min(.08,(now-last)/1000)*3.2
    last=now
    const l=leaves[0],[cx,cz]=l.e.at(l.m)
    const x=pos.x-origin.x-X-cx,z=pos.z-origin.z-Z-cz
    const c=Math.cos(l.e.yaw),s=Math.sin(l.e.yaw)
    const u=Math.abs(c*x-s*z),v=s*x+c*z
    // Hold the whole sweep free while either side is occupied.
    const target=Math.abs(pos.y-origin.y-floor)<2.6&&u<1.85&&v>-3.4&&v<2.6?1:0
    if(l.open===target)return
    const next=l.open+Math.max(-step,Math.min(step,target-l.open))
    for(const leaf of leaves)leaf.open=next
    sync()
  }
  const plans=[{building:id,revision:6,estimated:true,partial:true,source:'https://www.nps.gov/cacl/planyourvisit/maps.htm',id:'1',floorLabel:'F1',y:0,rooms,doors,features,
    footprints,windows,furniture:[],links:[]}]
  let floor,origin,terrain
  Object.assign(fort,handmade,{name,height:5.72,anchor:door,shape:'flat',pitched:false,tile:'#514947',
    campusArt:{id,door,entryId:id+'-main',approach:10,splitContact:()=>true,
      components:lights.map((p,i)=>({id:'lamp-'+i,lightSource:true,glass:false,
        light:{kind:'lamp',position:[plan(p.x,p.z)[0],p.y-grade,plan(p.x,p.z)[1]],
          floorId:'1',color:'#ffe1ab',control:'always',groupId:id}})),
      blockedAt(x,z){
        if(Math.abs(x-X)>=36||Math.abs(z-Z)>=36)return false
        move()
        return at(x-X,z-Z)||leaves.some(l=>{
          const u=x-X-l.x,v=z-Z-l.z,c=Math.cos(l.yaw),s=Math.sin(l.yaw)
          return Math.abs(u*c-v*s)<l.w/2&&Math.abs(u*s+v*c)<l.t/2
        })
      },
      walkAt(x,z){
        if(floor==null||Math.abs(x-X)>39||Math.abs(z-Z)>39)return
        move()
        if(inside(outer,x-X,z-Z)){
          const [u,v]=plan(x-X,z-Z)
          if(Math.abs(u+6.4)<4.356&&Math.abs(v-6.65)<4.54)return floor+caseFinish
          if(gateRuns.some(([a,b,w])=>v>=a&&v<b&&Math.abs(u)<w))return floor+gateFinish
          return floor
        }
        const d=Math.min(dist([x,z],[door.x,door.z]),dist([x,z],[back.x,back.z]))
        if(d<4)return floor+(terrain(x,z)-floor)*Math.max(0,(d-1.8)/2.2)
      },
      mapAt(x,z,y){
        if(floor==null||!inside(outer,x-X,z-Z))return
        const above=y+terrain(door.x,door.z)-floor
        if(above<-.65||above>3.5||ticketRing&&inside(ticketRing,x-X,z-Z))return
        const [u,v]=plan(x-X,z-Z)
        const room=rooms.findLast(r=>r.name&&u>=r.x&&u<r.x+r.w&&v>=r.z&&v<r.z+r.d)
        const shop=storeRing&&inside(storeRing,x-X,z-Z)
        const title=shop?'Park Store':room?.name==='Park Store'?'Courtyard':room?.name
        return {name,plans,id:'1',room:title||'Courtyard',x:u,z:v,planAngle:-axis.yaw,obstacles,reviewObstacles,outline:true}
      },
      interior(host,{offset,solid,store,ground}){
        floor=host.base+grade;origin=offset;terrain=ground
        host.doors.push({...door,y:floor+gateFinish},{...back,y:floor})
        if(store)for(const l of leaves){
          const y=offset.y+floor
          l.hit=store.add(solid(offset.x+X+l.x,offset.z+Z+l.z,l.w/2,l.t/2,l.yaw,
            y,y+l.h,'smooth',{sweepRadius:1.5,noGrip:true}))
        }
        if(store)for(const p of blocks)
          store.add(solid(offset.x+X+p.x,offset.z+Z+p.z,p.w/2,p.t/2,p.yaw,
            offset.y+host.base+p.y-p.h/2,offset.y+host.base+p.y+p.h/2,'wall'))
      },
      wall(){},
      drawElevation(host,{i,T,box,tri,parent,base,signs}){
        if(i)return true
        const pavement=outer.map(([x,z])=>new T.Vector2(x,z))
        for(const face of T.ShapeUtils.triangulateShape(pavement,[])){
          const [a,b,c]=face.map(i=>[X+pavement[i].x,base+grade,Z+pavement[i].y])
          tri(a,c,b,'#b9ac99')
        }
        // Follow the same blended sill grade used by walkAt on each approach.
        if(terrain)for(const [gate,dir] of [[door,-1],[back,1]]){
          // Clip each approach strip at the actual surveyed wall.
          // The rear gate straddles a corner. Include it as a strip seam.
          const [gx,gz]=plan(gate.x-X,gate.z-Z)
          const path=outer.map(p=>plan(...p)).map(([u,v])=>[u-gx,dir*(v-gz)])
          const half=gate.length/2
          const cuts=[-half,0,half,...path.filter(([w,d])=>Math.abs(w)<half&&Math.abs(d)<1).map(p=>p[0])]
            .sort((a,b)=>a-b)
          const sample=(w,k)=>{
            let start=-Infinity
            path.forEach(([a,h],i)=>{
              const [b,j]=path[(i+1)%path.length]
              if(w<Math.min(a,b)||w>Math.max(a,b)||a===b)return
              start=Math.max(start,h+(j-h)*(w-a)/(b-a))
            })
            const d=start+(4-start)*k/8
            const x=gate.x+(w-2*dir*d)/Math.sqrt(5),z=gate.z+(2*w+dir*d)/Math.sqrt(5)
            return [x,k===0?floor:(host.campusArt.walkAt(x,z)??terrain(x,z))+.012,z]
          }
          for(let k=0;k<8;k++)for(let j=1;j<cuts.length;j++){
            const a=sample(cuts[j-1],k),b=sample(cuts[j],k)
            const c=sample(cuts[j],k+1),d=sample(cuts[j-1],k+1)
            if(dir<0){tri(a,b,c,'#beafa1');tri(a,c,d,'#beafa1')}
            else{tri(a,c,b,'#beafa1');tri(a,d,c,'#beafa1')}
          }
        }
        for(const p of pieces)box(X+p.x,base+p.y,Z+p.z,p.w,p.h,p.t,p.yaw,p.color)
        for(const roof of roofs){
          const [a,b,c,d]=roof.map(([x,y,z])=>[X+x,base+y,Z+z])
          tri(a,b,c,'#474449')
          if(d)tri(a,c,d,'#514f50')
        }
        for(const {p:[x,z],yaw,y,w,text} of labels)
          signs.push({name:text,engraved:true,theme:{tint:iron},plaque:base+y,letterHeight:.26,
            projection:.04,front:{a:X+x,c:Z+z,nx:Math.sin(yaw),nz:Math.cos(yaw),l:w}})
        const mat=new T.MeshStandardMaterial({color:0x94bec6,transparent:true,opacity:.28,depthWrite:false,roughness:.18})
        const glass=new T.InstancedMesh(new T.BoxGeometry(),mat,panes.length)
        panes.forEach((p,i)=>glass.setMatrixAt(i,new T.Matrix4().makeRotationY(p.yaw)
          .scale(new T.Vector3(p.w,p.h,p.t)).setPosition(X+p.x,base+p.y,Z+p.z)))
        glass.userData.lightSource=false
        glass.addEventListener('dispose',()=>{mat.dispose();glass.geometry.dispose()})
        parent.add(glass)
        const frame=new T.MeshStandardMaterial({color:iron,roughness:.45})
        const pull=new T.MeshStandardMaterial({color:'#968b79',metalness:.48,roughness:.34})
        const unit=new T.BoxGeometry()
        glass.addEventListener('dispose',()=>{frame.dispose();pull.dispose();unit.dispose()})
        for(const l of leaves){
          const group=l.group=new T.Group()
          group.position.set(X+l.hinge[0],base+grade,Z+l.hinge[1])
          group.rotation.y=l.yaw
          parent.add(group)
          function panel(u,y,d,w,h,t,material){
            const mesh=new T.Mesh(unit,material)
            mesh.scale.set(w,h,t)
            mesh.position.set(-l.k*u,y,d)
            mesh.onBeforeRender=move
            group.add(mesh)
          }
          const w=l.w,h=l.h
          panel(w/2,(h+.19)/2,0,w-.14,h-.33,.026,mat)
          for(const u of [.035,w-.035])panel(u,h/2,0,.07,h,l.t,frame)
          panel(w/2,.13,0,w-.14,.26,l.t,frame)
          panel(w/2,h-.035,0,w-.14,.07,l.t,frame)
          for(const sign of [-1,1]){
            panel(w-.11,1.15,sign*.101,.028,.27,.028,pull)
            for(const y of [1.03,1.27])panel(w-.11,y,sign*.055,.028,.028,.09,pull)
          }
        }
        // Each volume uses its own local roof axes. The courtyard and
        // both open queue tails remain outdoors.
        const covers=G.sys.rainCovers??=new Map(),frames=[]
        for(const {p:[x,z],yaw,w,t,top} of shades){
          const root=new T.Group()
          root.position.set(X+x,base,Z+z)
          root.rotation.y=yaw
          parent.add(root)
          frames.push([root,[{x:0,z:0,w,t,bottom:grade-.12,top}]])
        }
        for(const p of lights){
          const lamp=new T.PointLight(0xffe1ab,p.w>.5?15:7,4.6,2)
          lamp.position.set(X+p.x,base+p.y-p.h/2-.035,Z+p.z)
          parent.add(lamp)
        }
        let mounted=false
        function attach(){
          if(mounted)return
          mounted=true
          for(const [root,boxes] of frames)covers.set(root,boxes)
          if(origin)for(const [x,z] of benches)addBench(parent,new T.Matrix4().makeRotationY(Math.PI)
            .scale(new T.Vector3(1,(.5205-grade)/.52,1)).setPosition(X+x,base+grade,Z+z),origin)
        }
        parent.addEventListener('added',attach)
        parent.addEventListener('removed',()=>{
          mounted=false
          for(const [root] of frames)covers.delete(root)
        })
        attach()
        return true
      }
    }})
}


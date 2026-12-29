// map-ref: osm170191935-mubarak-g-f1. Jaipur, visitor layout before restoration.
// Checked 2026-12-28. https://citypalace.org/visit announces the temporary
// closure from 27 March 2026. This is the documented historic museum visit,
// not a claim about current access. No connection to occupied palace rooms.
// https://citypalace.org/pdfs/Brochure.pdf#page=2 site map: Gate 1, court, #4.
// https://ignca.gov.in/Asi_data/84193.pdf#page=191 pp 202–3: reception
// building, admin below, narrow side stair to textiles and Sanganer prints.
// https://icom.museum/wp-content/uploads/2018/07/2016_CAM_Workshop_Access-in-Museums-in-South-Asia_Book.pdf
// 2016 workshop, group 3 (court and textile gallery). Official plan is a
// site diagram. No measured room sheets or usable Street View found.
// Signed entrance, side ramp, separate stepped portico and cabinets:
// https://assets.architecturaldigest.in/photos/60083060d0435267a8df8856/16%3A9/w_1280%2Cc_limit/COVER7-1366x768.jpg
// https://www.mapsofindia.com/ci-moi-images/my-india/2015/04/ManSingh-Museum-1.jpg
// https://static2.tripoto.com/media/filter/nl/img/1666609/TripDocument/1586069831_img_20191123_144310.jpg
// https://www.mapsofindia.com/maps/rajasthan/images/city-palace/Royal-clothes-on-display-inside-Mubarak-Mahal.jpg
// https://reassuring-breeze-03b7dee7bc.media.strapiapp.com/DSC_09687_ceaddb9ec0.jpg
// OSM contributors, OpenFreeMap 20261220_080001_pt 14/11642/6918.
// Way 170191935, court path 170189410. High confidence in cross outline
// and public level. East side fitted to approach spur. Portal offset,
// motion, stair pitch, exhibit positions, seat and lights are estimates.
// Start 26.92563065,75.82380907 -> sill 26.92564592,75.82372362.
// Climb straight, turn right at landing, gallery 26.92573256,75.82361568.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='osm170191935-mubarak',name='Mubarak Mahal · Textile Gallery (pre-restoration)'
const angle=Math.atan2(7.98,1.6),c=Math.cos(angle),s=Math.sin(angle)
const signs=[-1,1],lime='#f4e4c2',sand='#dab275',red='#82372f',ochre='#bc7e48'
const teak='#533127',brass='#dda84a',ink='#302729',indigo='#303f60'
const axis=-7.35,sill=10.95,foot=8.6,n=30,run=.3,rise=.168,H=n*rise
const head=foot-n*run,mid=foot-run*n/2,apron=8.65
const source='https://ignca.gov.in/Asi_data/84193.pdf#page=191'
export function apply(data,frame,key,i,j){
  if(i!==11642||j!==6918)return
  const [cx,cz]=frame.position(26.92573,75.82363)
  const world=(x,z)=>[cx+x*c+z*s,cz+z*c-x*s]
  const local=(x,z)=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||b.campusArt||b.authored||b.protected||b.model||b.profile||b.part||b.lift||b.tiered||b.residence)continue
    const rings=b.rim.map(r=>r.map(p=>local(...p))),ring=rings[0]
    if(![[-13.38,4.26],[-3.9,-13.39],[13.86,-3.37],[3.74,13.86],[-10.46,10.74]]
      .every(([a,d])=>ring.some(([x,z])=>Math.hypot(x-a,z-d)<.86)))continue
    const front=ring.findIndex(([x,z],index)=>{
      const [u,v]=ring[(index+1)%ring.length]
      return Math.min(x,u)<axis&&Math.max(x,u)>axis&&Math.abs(z-sill)<.53&&Math.abs(v-sill)<.53
    })
    if(front<0)continue
    const art=visit(world,local,front,rings)
    if(data.mask){
      const previous=data.mask.paving
      data.mask.paving=(x,z)=>art.paved(x,z)||!!previous?.(x,z)
    }
    const fits=data.treeFits
    if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
    Object.assign(b,handmade,{name,height:10.55,levels:2,anchor:art.door,campusArt:art,
      colour:sand,tile:lime,shape:'flat',pitched:false,unknown:false})
    return
  }
}

function visit(world,local,front,rings){
  const [dx,dz]=world(axis,sill)
  const door={id:id+'-court',x:dx,z:dz,normal:angle,length:1.96,primary:true}
  const plans=['G','1'].map((key,i)=>({building:id,id:key,y:i*H,floorLabel:i?'1F':'G',
    revision:4,estimated:true,partial:true,source,rooms:[],features:[],doors:[],
    footprints:[],obstacles:[],windows:[],furniture:[],mapOrigin:'generated-collision'}))
  const [lower,upper]=plans,parts=[],blocks=[],panes=[],lights=[],obstacles=[]
  function room(f,key,x,z,w,d,title,kind='hall'){
    f.rooms.push({id:key,x,z,w,d,name:title,kind})
  }
  room(lower,'entry',-8.65,foot,2.6,sill-foot,'Entrance')
  room(lower,'ascending',-8.65,mid,2.6,foot-mid,'','stairs')
  room(upper,'descending',-8.65,head,2.6,mid-head,'','stairs')
  room(upper,'landing',-8.65,-2.6,3.05,head+2.6,'Landing')
  room(upper,'prints',-9.5,-9.4,3.9,6.8,'Sanganer prints','room')
  room(upper,'textiles',-5.6,-9.4,15.1,18.8,'Textile Gallery','room')
  lower.doorIds=[door.id]
  lower.doors.push([axis,sill,1.96,0])
  lower.features.push({id:door.id,kind:'exit',name:'Visitor courtyard · प्रांगण',x:axis,z:sill,
    publicEntry:true,outdoors:true,to:[]})
  // Keep the two open returns. Register only the clear parts between
  // finished reveals. Do not imply a second public exterior entrance.
  const gateX=-5.6,gateZ=-1.5,passage=1.84,printSpan=2.2
  upper.doors.push([gateX,gateZ,0,passage],[axis,-2.6,printSpan,0])
  for(const [key,x,z,title] of [
    ['dress',3.055,-6.28,'Court dress · शाही पोशाक'],
    ['brocade',-.98,-4.84,'Brocade · ज़रीदार कपड़ा'],
    ['print',axis,-5.9,'Sanganer prints · सांगानेरी छपाई']
  ])upper.features.push({id:id+'-'+key,x,z,kind:'exhibit',name:title,to:[],
    publicEntry:false,outdoors:false,estimated:true})
  const link={kind:'stairs',connectionId:id+'-side',estimated:true}
  lower.features.push({...link,id:id+'-up',x:axis,z:foot-.42,name:'Textile Gallery · वस्त्र दीर्घा ↑',to:['1'],
    flights:[{to:'1',runs:[[axis,foot,axis,head,2.6,H,n]]}]})
  upper.features.push({...link,id:id+'-down',x:axis,z:head+.42,name:'Courtyard · प्रांगण ↓',to:['G']})
  function put(x,z,w,d,lo,hi,color,solid=false){
    const row={x,z,w,d,lo,hi,color}
    if(color==='glass')panes.push(row)
    else parts.push(row)
    if(solid)blocks.push(row)
  }
  // Exterior wall returns flank the recessed opening. The photographed
  // door is timber; no plate or glass crosses the visitor threshold.
  for(const k of signs){
    put(axis+k*2.03,sill,2.1,.32,-.44,4.62,sand,true)
    put(axis+k*1.18,sill+.2,.24,.31,0,3.45,lime,true)
    for(const y of [.08,.37,2.89,3.13])put(axis+k*1.18,sill+.2,.30,.46,y,y+.14,ochre)
    put(axis+k*1.39,sill+.31,.09,.08,.17,3.25,red)
    put(axis+k*1.39,5.28,.18,11.36,0,H+3.75,lime,true)
    for(let j=0;j<15;j++){
      const z=foot-(j+.5)*run*2
      put(axis+k*1.22,z,.078,run*2,(2*j+1)*rise+.82,(2*j+1)*rise+.92,teak,true)
      put(axis+k*1.22,z,.066,.066,(2*j+1)*rise,(2*j+1)*rise+.83,teak,true)
    }
  }
  put(axis,sill,2.02,.38,2.85,4.62,lime,true)
  put(axis,sill,6.18,.36,4.62,10.39,sand,true)
  // Maps of India and Architectural Digest show a bracketed canopy
  // and a carved fan above the signed side opening. Profile estimated.
  put(axis,sill+.42,3.33,.94,3.43,3.61,ochre)
  for(let i=-10;i<=10;i++)
    put(axis+i*.155,sill+.845,.085,.11,3.34,3.435,lime)
  for(const k of signs)for(let i=0;i<4;i++)
    put(axis+k*1.18,sill+.375+i*.033,.26+i*.046,.19+i*.067,3.03+i*.10,3.13+i*.10,sand)
  for(let i=-8;i<=8;i++){
    const h=Math.sqrt(1-(i/8.5)**2)*.68
    put(axis+i*.081,sill+.26,.081,.16,3.61,3.69+h,lime)
    if(Math.abs(i)<7)put(axis+i*.081,sill+.345,.046,.022,3.65,3.62+h,teak)
  }
  put(axis-2.05,sill+.32,1.56,.12,.69,1.6,lime,true)
  // Tall side stair well: no intermediate plate, overhead beam or roof
  // contact crosses its 2.36 m clear run. Top return opens to the right.
  put(axis,-2.65,2.8,.22,0,H,lime,true)
  put(-8.74,-1.5,.18,2.2,H,H+4.4,lime,true)
  put(-5.6,4.5,.19,9.95,H,H+4.4,lime,true)
  put(-5.6,-5.94,.19,6.88,H,H+4.4,lime,true)
  // The built opening extended 105 mm past each indicated jamb.
  // Finish the opening without a raised sill or leaf across the stair.
  for(const k of signs){
    const z=gateZ+k*(passage/2+.0525)
    put(gateX,z,.235,.105,H,H+2.85,sand,true)
    for(const h of [.04,.26,2.5,2.7])
      put(gateX,z,.28,.105,H+h,H+h+.065,ochre)
  }
  put(gateX,gateZ,.235,2.08,H+2.85,H+4.4,ochre,true)
  put(gateX,gateZ,.31,2.08,H+2.86,H+2.96,lime)
  // Close the unsupported 85 cm lip where the wider print room ended
  // over empty space to the left of the landing.
  for(const [a,b] of [[-9.5,axis-printSpan/2],[axis+printSpan/2,-5.6]]){
    put((a+b)/2,-2.6,b-a,.19,H,H+2.85,sand,true)
    put((a+b)/2,-2.6,b-a,.22,H+.11,H+.21,ochre)
  }
  put(-7.55,-2.6,3.9,.19,H+2.85,H+4.4,ochre,true)
  for(const [x,z,w,d] of [[0,-9.4,19,.2],[-9.5,-6,.2,6.8],[9.5,0,.2,18.8],[1.95,9.4,15.1,.2]])
    put(x,z,w,d,H,H+4.49,lime,true)
  // Six cabinet lights with a dark timber frame, folded textiles on
  // the lower shelf and hanging brocade behind the skirt silhouettes.
  // https://reassuring-breeze-03b7dee7bc.media.strapiapp.com/DSC_09687_ceaddb9ec0.jpg
  // https://www.mapsofindia.com/maps/rajasthan/images/city-palace/Royal-clothes-on-display-inside-Mubarak-Mahal.jpg
  // Historic display composition, interpreted within the existing case run.
  // Warm teak cabinets and separately glazed faces. The examples are
  // interpretive flared garments, sashes and hand-block print studies.
  const cabinetAxes=[-2.9,1.9,6.7]
  for(const x of cabinetAxes){
    put(x,-8.42,4.69,1.61,H,H+.55,teak,true)
    put(x,-9.19,4.69,.1,H+.55,H+3.19,teak,true)
    put(x,-8.42,4.69,1.61,H+3.19,H+3.38,teak,true)
    for(let k=-1;k<=1;k++)put(x+k*2.31,-7.61,.09,.12,H+.52,H+3.23,teak,true)
    for(const k of signs){
      const a=x+k*1.155
      put(a,-7.65,2.22,.03,H+.55,H+3.19,'glass',true)
      // The central indigo silhouette spans its whole light. Reserve the
      // shelf for the hem rather than intersecting it with folded textiles.
      if(x===cabinetAxes[1]&&k===1){
        put(a,-8.42,1.71,.82,H+.55,H+.71,sand)
        continue
      }
      for(let i=0;i<3;i++){
        const z=-7.98-i*.012
        put(a-.59,z,.78-i*.05,.41,H+.55+i*.065,H+.615+i*.065,[indigo,ochre,red][i])
        put(a-.59,z+.207,.73-i*.05,.008,H+.57+i*.065,H+.59+i*.065,brass)
      }
      put(a+.41,-8.42,.92,.74,H+.55,H+.71,sand)
    }
    put(x,-8.37,4.3,.31,H+3.11,H+3.17,LANTERN)
    lights.push([x,H+2.99,-8.1])
    // The three high pierced arches are visible above the continuous
    // case in the museum photograph. These are internal screen sections,
    // not evidence for a sightline through a particular exterior facade.
    put(x,-9.235,4.69,.1,H+4.27,H+4.39,ochre)
    put(x,-9.18,4.69,.04,H+4.27,H+4.305,lime)
    for(const k of signs)put(x+k*2.314,-8.42,.062,1.5,H+.55,H+3.19,teak,true)
  }
  for(let j=0;j<3;j++){
    const z=-4-j*1.9
    put(-9.21,z,.46,1.82,H,H+2.93,teak,true)
    put(-8.95,z,.07,1.61,H+.48,H+2.73,j===1?indigo:lime)
    // Printed swatches are drawn separately, behind the protective pane.
    put(-8.79,z,.04,1.8,H+.27,H+2.91,'glass',true)
  }
  put(2.7,3.9,6.48,2.38,H,H+.78,teak,true)
  // Separate thin panes so the folded textiles are not buried in a
  // transparent block. A closed volume keeps the existing guard and map.
  blocks.push({x:2.7,z:3.9,w:6.46,d:2.36,lo:H+.78,hi:H+1.53})
  put(2.7,3.9,6.46,2.36,H+1.504,H+1.53,'glass')
  for(const k of signs){
    put(2.7,3.9+k*1.167,6.46,.026,H+.78,H+1.504,'glass')
    put(2.7+k*3.217,3.9,.026,2.308,H+.78,H+1.504,'glass')
    for(const j of signs)put(2.7+k*3.2,3.9+j*1.15,.064,.064,H+.78,H+1.53,teak)
  }
  for(let i=0;i<7;i++)put(i*.86+.05,3.9,.75,1.86,H+.78,H+.92,[indigo,ochre,red][i%3])
  put(2,-3,2.78,.54,H+.38,H+.52,teak,true)
  for(const k of signs)put(2+k*1.08,-3,.12,.48,H,H+.38,brass,true)
  for(const [x,y,z] of [[axis,4,9.68],[axis,6.6,4],[axis,9,-1.4],[axis,9,-6],[2,9.1,1],[3,9,6]]){
    put(x,z,.42,.42,y,y+.12,LANTERN)
    lights.push([x,y-.11,z])
  }

  // Treads are supports, not furniture. Store real elevated contact data
  // across both levels and trace only the clipped objects for each room.
  const steps=Array.from({length:n},(_,j)=>({z:foot-run*(j+.5),y:rise*(j+1)}))
  for(const p of blocks){
    const row=[p.x,p.lo,p.z,p.w,p.hi-p.lo,p.d]
    obstacles.push(row)
    for(const f of plans){
      if(p.lo>=f.y+1.85||p.hi<=f.y+.13)continue
      for(const r of f.rooms){
        const a=Math.max(p.x-p.w/2,r.x),b=Math.min(p.x+p.w/2,r.x+r.w)
        const u=Math.max(p.z-p.d/2,r.z),v=Math.min(p.z+p.d/2,r.z+r.d)
        if(a>=b||u>=v)continue
        f.footprints.push({kind:p.hi-p.lo>1.5?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
        f.obstacles.push([(a+b)/2,p.lo,(u+v)/2,b-a,p.hi-p.lo,v-u])
      }
    }
  }
  for(const {z} of steps){
    const f=z>mid?lower:upper
    f.footprints.push({kind:'step',points:[[axis-1.23,z],[axis+1.23,z],[axis+1.23,z+.035],[axis-1.23,z+.035]]})
  }
  // Doorway audit in the open pose, including the two parked leaves.
  const openPath=obstacles.concat(signs.map(k=>[axis+k*.98,0,sill+.49,.078,2.84,.98]))
  const reviewObstacles=()=>leaves.every(p=>p.group?.parent&&p.hit)?openPath:obstacles
  const inside=(x,z,ring)=>{
    let hit=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
    }
    return hit
  }
  const voidAt=(x,z)=>rings.slice(1).some(r=>inside(x,z,r))
  function locate(x,z){
    if(voidAt(x,z))return
    const f=(z<=mid||x>=-5.6)?upper:lower
    const room=f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
    return room&&{f,room}
  }
  function deck(x,z){
    if(x>=-5.6)return H
    if(z>=foot)return 0
    if(z<=head)return H
    return rise*Math.min(n,1+Math.floor((foot-z)/run))
  }
  let floor,origin,terrain,open=0,last=0
  const leaves=signs.map(k=>{
    const row=[axis,0,sill,.98,2.84,.078]
    lower.obstacles.push(row)
    obstacles.push(row)
    return {k,row}
  })
  function sync(p){
    const a=p.k*open*Math.PI/2
    p.c=Math.cos(a);p.s=Math.sin(a)
    p.x=axis+p.k*(.98-.49*p.c);p.z=sill+p.k*.49*p.s
    // Map rows are local AABBs. Physical contacts retain the exact turn.
    p.row[0]=p.x;p.row[2]=p.z
    p.row[3]=.98*Math.abs(p.c)+.078*Math.abs(p.s)
    p.row[5]=.98*Math.abs(p.s)+.078*Math.abs(p.c)
    if(p.group)p.group.rotation.y=a
    if(p.hit&&origin){
      const [x,z]=world(p.x,p.z)
      Object.assign(p.hit,{x:x+origin.x,z:z+origin.z,c:Math.cos(angle+a),s:Math.sin(angle+a)})
    }
  }
  leaves.forEach(sync)
  function nearEntry(p){
    if(!p||!origin||floor==null)return false
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    return Math.abs(x-axis)<2.75&&z>sill-3.8&&z<sill+4.78&&Math.abs(p.y-origin.y-floor)<2.9
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(dt<.004)return
    last=now
    const target=nearEntry(p)?1:0
    if(open===target)return
    open+=Math.max(-dt*2.5,Math.min(dt*2.5,target-open))
    leaves.forEach(sync)
  }
  // Walk on the two triangles supplied to district.quad, not a second
  // continuous ground sample. The diagonal joins near-left to far-right.
  let grade
  function ramp(x,z){
    const i=x<axis?0:1,a=(x-axis)/1.42+1-i
    const v=Math.max(0,Math.min(18,(z-sill)*18/apron))
    const j=Math.min(17,Math.floor(v)),b=v-j,k=3*j+i
    return grade[k]*(1-Math.max(a,b))+grade[k+4]*Math.min(a,b)
      +(a>b?grade[k+1]*(a-b):grade[k+3]*(b-a))
  }
  function vertex(x,z){
    const [u,v]=world(x,z)
    return floor+(terrain(u,v)+.012-floor)*Math.max(0,(z-sill-1.02)/(apron-1.02))
  }
  const art={id,door,entryId:door.id,approach:apron,pitch:-.09,plans,
    tickEntry:update,wall(){},roof(){return false},splitContact:i=>i===front,
    components:lights.map((position,i)=>({id:id+'-light-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:position[1]>H?'1':'G',color:'#ffdfae',control:'always',groupId:id}})),
    paved(px,pz,r=0){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>16+r||Math.abs(z)>21+r||voidAt(x,z))return false
      return inside(x,z,rings[0])||(Math.abs(x-axis)<=1.42+r&&z>=sill-r&&z<=sill+apron+r)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>16||Math.abs(z)>18||voidAt(x,z))return false
      update()
      if(leaves.some(p=>Math.abs((x-p.x)*p.c-(z-p.z)*p.s)<.49&&
        Math.abs((x-p.x)*p.s+(z-p.z)*p.c)<.039))return true
      if(!locate(x,z))return inside(x,z,rings[0])&&!(Math.abs(x-axis)<1&&z>=sill)
      const h=deck(x,z)
      return blocks.some(p=>p.lo<h+1.85&&p.hi>h+.13&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>14||Math.abs(z)>20)return
      update()
      if(locate(x,z))return floor+deck(x,z)
      if(Math.abs(x-axis)<=1.42&&z>sill&&z<=sill+apron)return ramp(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),at=locate(x,z)
      if(!at||z>=sill||Math.abs(y+terrain(dx,dz)-floor-deck(x,z))>1.75)return
      return {name,plans,id:at.f.id,x,z,room:at.room.name||'Stairs',planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{store,offset,solid,ground}){
      terrain=ground;origin=offset;floor=ground(dx,dz)+.24
      grade=[]
      for(let j=0;j<=18;j++)for(let k=-1;k<=1;k++)
        grade.push(vertex(axis+k*1.42,sill+j*apron/18))
      if(!store)return
      function contact(x,z,w,d,lo,hi,noGrip=false){
        const [u,v]=world(x,z),y=offset.y+floor
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,y+lo,y+hi,'wall',{noGrip}))
      }
      for(const p of blocks)contact(p.x,p.z,p.w,p.d,p.lo,p.hi,true)
      for(const {z,y} of steps)contact(axis,z,2.6,run,-.36,y)
      for(const f of plans)for(const r of f.rooms)if(r.kind!=='stairs')
        contact(r.x+r.w/2,r.z+r.d/2,r.w,r.d,f.y-.36,f.y)
      open=nearEntry(G.player?.pos)?1:0
      for(const p of leaves){
        p.hit=null
        sync(p)
        const [x,z]=world(p.x,p.z),y=offset.y+floor
        p.hit=store.add(solid(x+offset.x,z+offset.z,.49,.039,angle,y,y+2.84,'smooth',
          {noGrip:true,sweepRadius:2.2}))
        sync(p)
      }
    },

    drawElevation(b,{i,box,quad,T,parent,signs:labels,base:datum,top}){
      // Keep the mapped terrain outside the ramp and the footprint.
      // Only the visitor stair and its lower landing need a terrain cut.
      parent.userData.forumCut=[...world(axis,(sill+head)/2),c,s,1.3,(sill-head)/2]
      const base=floor??datum+.24
      const draw=(x,z,w,d,lo,hi,col)=>{
        const [u,v]=world(x,z)
        box(u,base+(lo+hi)/2,v,w,hi-lo,d,angle,col)
      }
      const r=rings[0],[a,h]=r[i],[u,v]=r[(i+1)%r.length]
      const length=Math.hypot(u-a,v-h),turn=-Math.atan2(v-h,u-a)
      function facade(t,depth,y,w,height,d,col){
        const [x,z]=world(a+(u-a)*t+Math.sin(turn)*depth,h+(v-h)*t+Math.cos(turn)*depth)
        box(x,base+y,z,w,height,d,angle+turn,col)
      }
      // Projecting cornices, carved borders and recessed shuttered bays.
      if(i!==front)facade(.5,0,(top-base-.6)/2,length,.6+top-base,.26,sand)
      for(const y of [4.73,5.03,9.7,10.02])
        facade(.5,0,y,length+.21,.15,.94,y%1<.2?ochre:lime)
      const count=Math.max(1,Math.round(length/2.15)),bay=length/count
      for(let j=0;j<count;j++){
        const t=(j+.5)/count
        for(const y of i===front?[5.45]:[.51,5.45]){
          facade(t,0,y+1.37,bay*.78,2.74,.4,lime)
          facade(t,0,y+1.33,bay*.65,2.59,.45,teak)
          for(let k=-2;k<=2;k++){
            const q=t+k*.13/count
            facade(q,0,y+2.59,.131*bay,.16+.16*(2-Math.abs(k)),.49,teak)
            facade(q,0,y+.49,.041,.88,.49,ochre)
          }
          facade(t,0,y+.81,bay*.7,.085,.54,brass)
          facade(t,0,y+3.13,bay*.92,.16,.93,lime)
          for(const k of signs){
            const q=t+k*.36/count
            facade(q,0,y+1.43,.1,2.85,.56,lime)
            facade(q,0,y+2.89,.23,.22,.74,ochre)
          }
        }
      }
      if(i!==front)return true
      b.doors.push({...door,y:base})
      for(const p of parts)draw(p.x,p.z,p.w,p.d,p.lo,p.hi,p.color)
      for(const {z,y} of steps){
        draw(axis,z,2.6,run,-.36,y,lime)
        draw(axis,z+run/2-.022,2.59,.044,y-.014,y+.002,ochre)
      }
      for(const f of plans)for(const p of f.rooms)if(p.kind!=='stairs'){
        draw(p.x+p.w/2,p.z+p.d/2,p.w,p.d,f.y-.36,f.y,lime)
        for(let k=1;k<p.d;k++)draw(p.x+p.w/2,p.z+k,p.w,.013,f.y,f.y+.003,sand)
      }
      if(terrain){
        function point(x,d){
          const z=sill+d,[u,v]=world(x,z)
          return [u,ramp(x,z),v]
        }
        for(let j=0;j<18;j++)for(const k of signs){
          const x=axis+k*1.42,l=Math.min(x,axis),r=Math.max(x,axis),d=j*apron/18,e=(j+1)*apron/18
          quad(point(l,d),point(l,e),point(r,e),point(r,d),j<7?red:'#d3b99b')
        }
      }
      const [mx,mz]=world(axis-2.05,sill+.394)
      labels.push({name:'Textile Gallery',engraved:true,theme:{tint:lime},plaque:base+1.23,
        letterHeight:.119,projection:.02,front:{a:mx,c:mz,nx:s,nz:c,l:1.54}})
      const [bx,bz]=world(2,-3)
      if(origin){
        const offset=origin
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(bx,base+H,bz),offset,{
          get inside(){
            const p=G.player?.pos
            if(!p||Math.abs(p.y-offset.y-base-H)>1.05)return false
            const [x,z]=local(p.x-offset.x,p.z-offset.z)
            return locate(x,z)?.room.id==='textiles'
          }
        })
      }
      const root=new T.Group()
      const [cx,cz]=world(0,0)
      root.position.set(cx,base,cz)
      root.rotation.y=angle
      parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      const volumes=plans.flatMap(f=>f.rooms.map(r=>({
        x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,
        bottom:r.kind==='stairs'?-.36:f.y-.36,top:H+4.4
      })))
      const mount=()=>{if(parent.parent&&root.parent===parent)rain.set(root,volumes)}
      const retire=()=>rain.delete(root)
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      mount()
      const material=new T.MeshStandardMaterial({color:0xe1edef,opacity:.17,transparent:true,
        roughness:.12,depthWrite:false})
      const geo=new T.BoxGeometry()
      const glass=new T.InstancedMesh(geo,material,panes.length)
      panes.forEach((p,n)=>glass.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.hi-p.lo,p.d)
        .setPosition(p.x,(p.hi+p.lo)/2,p.z)))
      glass.userData.lightSource=false
      glass.onBeforeRender=update
      root.add(glass)
      // Original repeating floral study, not a facsimile of a collection object.
      // One UV atlas for the three existing Sanganer displays, viewed from +x.
      const sheet=document.createElement('canvas')
      sheet.width=768;sheet.height=384
      const ctx=sheet.getContext('2d')
      for(let j=0;j<3;j++){
        ctx.save()
        ctx.translate(256*j,0)
        ctx.fillStyle=j===1?indigo:lime;ctx.fillRect(0,0,256,384)
        ctx.strokeStyle=j===1?lime:indigo
        for(const m of [6,11,18])ctx.strokeRect(m,m,256-2*m,384-2*m)
        for(let u=0;u<5;u++)for(let v=0;v<7;v++){
          ctx.save()
          ctx.translate(43+u*42,42+v*49)
          ctx.scale((j+u+v)%2?-1:1,1)
          ctx.lineWidth=1.6
          ctx.beginPath();ctx.moveTo(0,18);ctx.quadraticCurveTo(7,5,-2,-5);ctx.stroke()
          ctx.fillStyle=j===1?lime:indigo
          for(const k of signs){
            ctx.beginPath();ctx.ellipse(2+k*6,6-k*3,7,3,-k*.6,0,Math.PI*2);ctx.fill()
          }
          ctx.translate(-2,-8)
          ctx.fillStyle=j===1?brass:red
          for(let n=0;n<5+j;n++){
            ctx.rotate(2*Math.PI/(5+j))
            ctx.beginPath();ctx.ellipse(0,7,3,5,0,0,Math.PI*2);ctx.fill()
          }
          ctx.fillStyle=j===1?red:brass;ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill()
          ctx.restore()
        }
        ctx.restore()
      }
      const cloth=new T.CanvasTexture(sheet)
      cloth.colorSpace=T.SRGBColorSpace
      const print=new T.MeshStandardMaterial({map:cloth,roughness:.94})
      const sheets=[]
      for(let j=0;j<3;j++){
        const panel=new T.PlaneGeometry(1.59,2.23)
        const uv=panel.attributes.uv
        for(let i=0;i<uv.count;i++)uv.setX(i,(j+uv.getX(i))/3)
        sheets.push(panel)
        const swatch=new T.Mesh(panel,print)
        swatch.rotation.y=Math.PI/2
        swatch.position.set(-8.908,H+1.605,-4-j*1.9)
        root.add(swatch)
      }
      const clearDress=mountDress585(T,root,H,cabinetAxes)
      const wood=new T.MeshStandardMaterial({color:red}),metal=new T.MeshStandardMaterial({color:brass})
      // Dark inset panels and brass pulls. The infill is opaque as
      // the photographs do not establish transparency on these doors.
      const inset=new T.MeshStandardMaterial({color:0x373337,roughness:.76})
      for(const p of leaves){
        const group=p.group=new T.Group()
        group.position.set(axis+p.k*.98,0,sill)
        root.add(group)
        for(const [x,y,w,height,d,mat] of [[.49,1.42,.98,2.84,.078,wood],
          [.49,.68,.71,.83,.083,inset],[.49,1.95,.71,1.33,.083,inset],
          [.84,1.22,.054,.31,.15,metal],[.49,.22,.93,.043,.106,metal],[.49,2.57,.93,.043,.106,metal]]){
          const mesh=new T.Mesh(geo,mat)
          mesh.position.set(-p.k*x,y,0)
          mesh.scale.set(w,height,d)
          group.add(mesh)
        }
        sync(p)
      }
      for(const n of [1,4,6,8]){
        const light=new T.PointLight(0xffdfa5,12,7,2)
        light.position.set(...lights[n]);root.add(light)
      }
      glass.addEventListener('dispose',()=>{
        retire()
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        root.removeEventListener('removed',retire)
        for(const panel of sheets)panel.dispose()
        clearDress()
        print.dispose();cloth.dispose()
        for(const p of leaves)if(p.group?.parent===root)p.group=null
        geo.dispose();material.dispose();wood.dispose();metal.dispose();inset.dispose()})
      return true
    }}
  return art
}

// Original woven pattern studies in one atlas, hung behind six glazed lights.
// No collection image is loaded. UVs follow the folds around the waist.
function mountDress585(T,root,H,axes){
  const sheet=document.createElement('canvas')
  sheet.width=1536;sheet.height=512
  const ctx=sheet.getContext('2d')
  const dyes=['#dec392','#764828','#a06b35','#252843','#923e28','#ceb68e']
  for(let i=0;i<6;i++){
    ctx.save()
    ctx.translate(i*256,0)
    ctx.fillStyle=dyes[i];ctx.fillRect(0,0,256,512)
    if(i===3){
      ctx.fillStyle='#cba450'
      for(let x=6;x<256;x+=16)ctx.fillRect(x,0,4,512)
      ctx.fillStyle='#181e34';ctx.fillRect(0,416,256,80)
      ctx.strokeStyle='#edc47b';ctx.lineWidth=3
      for(let x=0;x<256;x+=32){
        ctx.beginPath()
        ctx.moveTo(x,456);ctx.lineTo(x+16,428);ctx.lineTo(x+32,456)
        ctx.lineTo(x+16,484);ctx.closePath();ctx.stroke()
      }
      ctx.fillStyle='#efc985';ctx.fillRect(0,415,256,6);ctx.fillRect(0,491,256,9)
      ctx.restore()
      continue
    }
    ctx.strokeStyle='#edc47b'
    for(const n of [4,9,16,21])ctx.strokeRect(n,n,256-2*n,512-2*n)
    for(let y=35;y<490;y+=26)for(let x=32;x<228;x+=24){
      ctx.save();ctx.translate(x+(y%4===1?8:0),y)
      ctx.beginPath()
      if(i===3||i===1){
        ctx.moveTo(0,-13);ctx.lineTo(0,13)
        ctx.moveTo(-7,-7);ctx.lineTo(0,1);ctx.lineTo(7,-7)
      }else for(let j=0;j<6;j++){
        ctx.rotate(Math.PI/3);ctx.moveTo(0,0);ctx.quadraticCurveTo(5,-9,0,-9);ctx.lineTo(0,0)
      }
      ctx.stroke();ctx.restore()
    }
    ctx.fillStyle='#dba453';ctx.fillRect(0,451,256,6);ctx.fillRect(0,464,256,3)
    ctx.restore()
  }
  const texture=new T.CanvasTexture(sheet)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  const textile=new T.MeshStandardMaterial({map:texture,roughness:.83,side:T.DoubleSide})
  const pos=[],uv=[],index=[]
  function vertex(i,x,y,z,u,v){
    pos.push(x,H+y,z)
    uv.push((i+.008+.984*u)/6,.008+.984*v)
  }
  function strip(base,j){
    const n=base+2*j
    index.push(n,n+2,n+1,n+1,n+2,n+3)
  }
  for(let i=0;i<6;i++){
    const x=axes[i>>1]+(i%2?1:-1)*1.155
    const first=pos.length/3
    for(let j=0;j<=36;j++){
      const u=j/36,z=-8.998+.024*Math.cos(j*Math.PI*.5)
      vertex(i===3?2:i,x+2.12*(u-.5),1.06+.14*(i%3),z,u,0)
      vertex(i===3?2:i,x+2.12*(u-.5),3.087,z,u,1)
      if(j<36)strip(first,j)
    }
    if(i===3){
      // A striped upper garment and a fanned indigo skirt in front of
      // the gold hanging. Display forms, not a dressed character.
      // https://www.mapsofindia.com/maps/rajasthan/images/city-palace/Royal-clothes-on-display-inside-Mubarak-Mahal.jpg
      // https://reassuring-breeze-03b7dee7bc.media.strapiapp.com/DSC_09687_ceaddb9ec0.jpg
      const tube=(rows,divisions)=>{
        let last=-1
        for(const [cx,y,rx,rz,v,pleats] of rows){
          const start=pos.length/3
          for(let j=0;j<=divisions;j++){
            const u=j/divisions,a=2*Math.PI*u
            const scale=1+pleats*Math.cos(16*a)
            vertex(3,x+cx+rx*Math.sin(a)*scale,y,-8.42+rz*Math.cos(a)*scale,u,v)
            if(last>=0&&j){
              const q=last+j,r=start+j
              index.push(q-1,q,r-1,r-1,q,r)
            }
          }
          last=start
        }
      }
      tube([[0,.71,.91,.435,0,.065],[0,.875,.89,.427,.17,.065],
        [0,1.44,.55,.306,.67,.036],[0,1.795,.252,.167,.99,.021]],96)
      tube([[0,1.783,.27,.176,0,0],[0,1.865,.269,.173,.19,0],
        [0,2.178,.324,.194,.73,0],[0,2.302,.315,.153,.91,0],
        [0,2.347,.138,.096,.99,0]],48)
      for(const k of [-1,1])tube([[k*.441,2.029,.104,.129,0,0],
        [k*.432,2.094,.106,.131,.2,0],[k*.348,2.245,.126,.138,.84,0],
        [k*.281,2.302,.057,.091,1,0]],24)
      continue
    }
    const base=pos.length/3
    for(let j=0;j<=72;j++){
      const u=j/72,a=2*Math.PI*u,r=.58+.036*Math.cos(18*a)
      vertex(i,x+.41+r*Math.sin(a),.71,-8.42+.81*r*Math.cos(a),u,0)
      vertex(i,x+.41+.214*Math.sin(a),1.66+.19*(i%3),-8.42+.17*Math.cos(a),u,1)
      if(j<72)strip(base,j)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  root.add(new T.Mesh(geo,textile))
  const release=screen593(T,root,H,axes)
  return ()=>{release();geo.dispose();textile.dispose();texture.dispose()}
}

// The available band starts above the case at 3.38 and ends under
// the cornice at 4.27, measured from the same 1F slab as the dresses.
function screen593(T,root,H,axes){
  const ink='#643e32',ivory='#ffe5ad'
  const tile=document.createElement('canvas')
  tile.width=768;tile.height=256
  const pen=tile.getContext('2d')
  pen.translate(384,256)
  pen.beginPath();pen.ellipse(0,0,378,252,0,Math.PI,Math.PI*2);pen.closePath()
  pen.clip()
  pen.fillStyle=ivory;pen.fillRect(-384,-256,768,256)
  pen.strokeStyle=ink;pen.lineWidth=4
  for(let row=0;row<7;row++)for(let j=-8;j<=8;j++){
    pen.save()
    pen.translate(53*j+(row%2)*26.5,-row*46)
    pen.beginPath()
    for(let k=0;k<6;k++){
      pen.rotate(Math.PI/3)
      pen.moveTo(0,0);pen.quadraticCurveTo(17,-12,0,-30)
      pen.quadraticCurveTo(-17,-12,0,0)
    }
    pen.stroke();pen.restore()
  }
  for(const [r,w,color] of [[1,115,ink],[.965,66,'#bb804c'],[.906,16,ivory],[.868,12,ink]]){
    pen.beginPath();pen.ellipse(0,0,378*r,252*r,0,Math.PI,Math.PI*2)
    pen.lineWidth=w;pen.strokeStyle=color;pen.stroke()
  }
  for(const k of [-1,1]){
    pen.beginPath();pen.moveTo(k*151,0);pen.lineTo(k*245,-188)
    pen.strokeStyle=ink;pen.lineWidth=19;pen.stroke()
  }
  const map=new T.CanvasTexture(tile)
  map.colorSpace=T.SRGBColorSpace
  const screen=new T.MeshStandardMaterial({map,alphaTest:.45,roughness:.92,
    emissive:0xffffff,emissiveMap:map,emissiveIntensity:.28})
  const plane=new T.PlaneGeometry(2.72,.871)
  const arcades=new T.InstancedMesh(plane,screen,axes.length)
  axes.forEach((x,i)=>arcades.setMatrixAt(i,new T.Matrix4().makeTranslation(x,H+3.825,-9.27)))
  root.add(arcades)
  // A raised reveal keeps the painted edge readable from the landing.
  const edging=new T.TorusGeometry(1,.037,6,48,Math.PI)
  const stone=new T.MeshStandardMaterial({color:0xc19762,roughness:.87})
  const ribs=new T.InstancedMesh(edging,stone,axes.length)
  axes.forEach((x,i)=>ribs.setMatrixAt(i,new T.Matrix4().makeScale(1.34,.835,1.5)
    .setPosition(x,H+3.39,-9.199)))
  root.add(ribs)
  return ()=>{edging.dispose();stone.dispose();plane.dispose();screen.dispose();map.dispose()}
}

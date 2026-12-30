// map-ref: q7128498-newell. Palo Alto Art Center, 1313 Newell Road.
// OSM contributors way 231246592, OpenFreeMap 20261220_080001_pt,
// z14/2633/6351. East/south metres from 37.444,-122.139. Checked 2026-12-28.
// City facility sheet (undated, p1): lobby between the two galleries,
// auditorium at the far end, historic courtyard separate from sculpture garden.
// https://www.cityofpaloalto.org/files/assets/public/v/1/community-services/art-center/facility-rentals/art-center-map.pdf
// City visitor narrative (2021 pp3-9): main double doors and interior reverse,
// directional sign, desk, polished floor, track lights, low gallery bench.
// https://www.cityofpaloalto.org/files/content/public/v/10/departments/community-services/arts-sciences/palo-alto-art-center/about-the-art-center/access/paac-social-narrative-2021-final.pdf
// City studio guide (undated pp8-14): side gate, rust doors, hall bench,
// two studio entrances facing the garden. These are class access only here.
// https://www.cityofpaloalto.org/files/assets/public/v/2/community-services/art-center/art-center-programs/studios/studios-social-narrative_final.pdf
// Estimated wall stations, finish, door motion, path bends and furniture.
// Original abstract displays, no assertion of a current exhibition.
// Staff, restrooms, auditorium, studios and classrooms outside this excerpt.
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
// 2026-12-28 West return and Historic Courtyard. SZS sheet 2 west
// https://www.paloalto.gov/files/assets/public/public-works/engineering-services/webpages/pf-93009-ada-transition-plan/ada-transition-plan-reports/ada-transition-plan-palo-alto-art-center.pdf#page=210
// Hall entry and diamond court planter registered from the two inside returns.
// PAAC visitor narrative 2021 p13 and studio guide pp5,16. Finishes, seat
// widths, tree and foliage, placement within existing galleries estimated.
// City SZS ground floor west, 22 Nov 2016, drawing 2/3 (PDF p210).
// Court pairs at 130/302 and 244/302 of the return between the wings.
// 2025 visitor map p1 identifies the hall. Studio narrative p16 shows
// brick paving and benches. Offsets, furnishings and swing timing inferred.
import {bindVisitSlab} from '../terrain.js'
import {pave} from '../pavement.js'

const survey=[[25.52,1.06],[16.99,1.06],[16.99,-5.58],[7.03,-4.63],[7.03,29.98],[-7.66,29.98],[-7.66,26.66],[-35.64,26.66],[-35.64,11.49],[-7.19,11.49],[-7.19,-1.78],[-21.89,-1.78],[-21.89,4.85],[-34.69,4.85],[-34.69,-1.78],[-38.01,-1.78],[-38.01,-16.48],[-7.19,-16.95],[-7.19,-26.91],[13.67,-26.91],[13.67,-19.8],[48.28,-19.8],[48.28,-23.12],[66.77,-23.12],[66.77,1.54],[48.28,1.54],[48.28,-5.58],[25.52,-5.58]]
const id='Q7128498',name='Palo Alto Art Center'
const brick='#9f5745',ivory='#f4e7d3',ink='#353a40',rust='#ba4b29',white='#f7f4e9'
const sides=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==2633||j!==6351)return
  const [ox,oz]=frame.position(37.444,-122.139),matches=[]
  for(const part of data.cells.values())for(const h of part.houses){
    const ring=h.rim?.[0]
    if(!ring||ring.length!==survey.length||h.rim.length!==1)continue
    const pins=survey.map(([a,b])=>ring.find(([x,z])=>Math.hypot(x-ox-a,z-oz-b)<.85))
    if(!pins.includes(undefined)&&new Set(pins).size===pins.length)matches.push({h,pins})
  }
  if(matches.length!==1)return
  const [{h,pins}]=matches
  if(h.protected||h.campusArt||h.part||h.authored||h.lift||h.tiered||h.model||h.profile||h.residence)return
  const art=center(ox,oz,pins,h.rim[0])
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,levels:1,height:5.6,
    pitched:false,shape:'flat',colour:brick,tile:'#e0d8c9',unknown:false})
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>art.hard(x,z)||previous?.(x,z)
  for(const part of data.cells.values())if(part.trees?.length)
    part.trees=part.trees.filter(([x,z])=>!art.hard(x,z))
}

function center(ox,oz,pins,ring){
  const pt=(x,z)=>[ox+x,oz+z]
  const rim=pins.map(([x,z])=>[x-ox,z-oz])
  const edge=n=>ring.findIndex((p,i)=>{
    const q=ring[(i+1)%ring.length]
    return p===pins[n]&&q===pins[n+1]||q===pins[n]&&p===pins[n+1]
  })
  const left=rim[15][0],north=rim[18][1],a=rim[18][0],b=rim[19][0]
  const top=rim[16][1],end=40,bottom=Math.min(rim[2][1],rim[27][1])
  const entries=[
    {n:18,x:6.56,z:north,west:false,normal:Math.PI,depth:7.4,primary:true,title:'Main Entrance'},
    {n:15,x:left,z:-10,west:true,normal:-Math.PI/2,depth:6,primary:false,title:'Newell Road'}
  ]
  const half=1.14
  const plan={building:id,id:'G',floorLabel:'G',revision:5,y:0,partial:true,estimated:true,
    source:'https://www.cityofpaloalto.org/files/assets/public/v/1/community-services/art-center/facility-rentals/art-center-map.pdf',
    rooms:[],doors:[],features:[],windows:[],furniture:[],footprints:[]}
  const plans=[plan],blocks=[],pieces=[],seats=[],leaves=[],obstacles=[],lights=[]
  let floor,ground,offset,last=0,occupied=false,pendingPlan=false
  // Restrict each prompt to an approach on its own floor and in its
  // own room. Check the segment against furniture and live leaf bounds.
  function seatState(x,z,width){
    const room=locate(x,z)
    return {get inside(){
      const pos=G.player?.pos
      if(!occupied||!offset||!pos||Math.abs(pos.y-offset.y-floor)>.85)return false
      const u=pos.x-offset.x-ox,v=pos.z-offset.z-oz
      if(locate(u,v)!==room||Math.hypot(u-x,v-z)>1.85)return false
      // A seated player can reattach to this cushion, not its neighbor.
      // Standing users still need a clear segment to the seat front or side.
      if(G.player.seat?.bench)return Math.abs(u-x)<=width/2+.001&&Math.abs(v-z)<.29
      if(Math.abs(pos.y-offset.y-floor)>.19||Math.abs(u-x)>width/2+.82)return false
      const radius=G.player.shape?.r??.4
      if(width<1&&v-z<-.24&&Math.abs(u-x)<width/2+radius)return false
      for(const [cx,,cz,w,,d] of obstacles){
        if(Math.abs(x-cx)<=w/2&&Math.abs(z-cz)<=d/2)continue
        let lo=0,hi=1
        for(const [start,delta,center,r] of [[u,x-u,cx,w/2],[v,z-v,cz,d/2]]){
          if(Math.abs(delta)<1e-6){
            if(Math.abs(start-center)>r){lo=2;break}
          }else{
            const t=(center-start)/delta,h=r/Math.abs(delta)
            lo=Math.max(lo,t-h);hi=Math.min(hi,t+h)
          }
        }
        if(lo<=hi)return false
      }
      return true
    }}
  }
  function room(label,x,z,u,v,color){
    plan.rooms.push({name:label,x,z,w:u-x,d:v-z,kind:'room',color})
  }
  room('Lobby',a,north,b,bottom,'#956945')
  room('Main Gallery',b,top,end,bottom,'#b7b3a9')
  room('Glass Gallery',-21,top,a,bottom,'#c5c2b9')
  room('Newell Road',left,top,-21,bottom,'#adaeab')
  const west=rim[11][0],east=rim[10][0],sill=rim[10][1],span=east-west
  const passage=east+span*48/570,stop=east+3.04
  room('Kids and Teens Hallway',west,bottom,stop,sill,'#bea98c')
  const court=(x,z)=>x>=west&&x<=east&&z>=sill&&z<=sill+8
  const exits=[244,130].map(n=>{
    const x=east-span*n/302
    return {x,z:sill,court:true,size:span*34/570,at:(u,v)=>[x+u,sill+v],uv:(u,v)=>[u-x,v-sill]}
  })
  let grades
  const locate=(x,z)=>plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  function put(x,y,z,w,h,d,color){pieces.push({x,y,z,w,h,d,color})}
  function block(x,z,w,d,h,color,furniture=false){
    blocks.push({x,z,w,d,h})
    obstacles.push([x,0,z,w,h,d])
    if(color)put(x,h/2,z,w,h,d,color)
    if(furniture)plan.furniture.push([x,z,w,d])
    else plan.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  // City visitor narrative pp11–12. The existing west opening leads
  // into the Glass Gallery. Use the same hinged pair and swept contacts
  // as the Newell doors without advertising a third exterior entrance.
  const gallery={west:true,at:(u,v)=>[a-v,-10+u],uv:(x,z)=>[z+10,a-x]}
  for(const side of sides){
    const row=[0,0,0,0,2.54,0]
    obstacles.push(row)
    leaves.push({e:gallery,side,row,progress:0})
  }
  const headers=[]
  for(const x of [-21,a,b]){
    const center=x===b?-11.8:-10
    const width=x===a?2*half:x===-21?3.6:4.2
    plan.doors.push([x,center,0,width])
    for(const [lo,hi] of [[top,center-width/2],[center+width/2,bottom]]){
      block(x,(lo+hi)/2,.18,hi-lo,4.65,x===b?white:brick)
    }
    const clear=x===a?2.54:3.2
    headers.push([x,center,width,clear])
    put(x,(4.65+clear)/2,center,.18,4.65-clear,width,white)
    if(x===a)for(const s of sides)put(x,1.27,center+s*(half+.04),.2,2.54,.08,ink)
  }
  block(end,(top+bottom)/2,.2,bottom-top,4.65,white)
  block((b+end)/2,top,end-b,.18,4.65,white)
  block((left+a)/2,top,a-left,.18,4.65,null)
  // A second glazed pair turns from the lobby side into the hallway.
  // These internal leaves never register as exterior entrances.
  const gap=span*56/570
  const hall={size:gap/2,at:(u,v)=>[passage+u,bottom-v],uv:(x,z)=>[x-passage,bottom-z]}
  for(const side of sides){
    const row=[0,0,0,0,2.54,0]
    obstacles.push(row);leaves.push({e:hall,side,row,progress:0})
    put(passage+side*(gap/2+.04),1.27,bottom,.08,2.54,.2,ink)
  }
  plan.doors.push([passage,bottom,gap,0])
  for(const [lo,hi] of [[left,passage-gap/2],[passage+gap/2,end]])
    block((lo+hi)/2,bottom,hi-lo,.18,4.65,white)
  put(passage,3.595,bottom,gap,2.11,.18,white)
  for(const x of [west,stop])block(x,(bottom+sill)/2,.18,sill-bottom,4.6,brick)
  block((east+stop)/2,sill,stop-east,.18,4.6,white)
  const bays=[]
  let start=west
  for(const e of exits){
    bays.push([start,e.x-e.size])
    start=e.x+e.size
    for(const side of sides){
      const row=[0,0,0,0,2.54,0]
      leaves.push({e,side,row,progress:0});obstacles.push(row)
    }
  }
  bays.push([start,east])
  for(const [lo,hi] of bays)obstacles.push([(lo+hi)/2,0,sill,hi-lo,4.6,.18])
  // Corridor display rail with original framed paper studies.
  for(let j=0;j<4;j++){
    const x=west+1.45+j*2.24
    put(x,1.73,bottom+.126,1.53,1.5,.072,ink)
    put(x,1.73,bottom+.171,1.42,1.38,.018,ivory)
    for(let k=0;k<4;k++)put(x-.42+k*.28,1.72+.14*Math.sin(k+j),bottom+.186,.21,.45+.11*k,.012,
      [rust,'#457971','#c99837',ink][(k+j)%4])
  }
  // SZS p204, measured at a 3200-pixel page width. Square surround
  // turned 45 degrees. Only the first tree is inside this paved excerpt.
  const treeX=east-span*358/570,treeZ=sill+span*149/570
  const angle=Math.PI/4,R=span*54/570/Math.SQRT2
  const benchDepth=.41,benchWidth=2*(R-benchDepth)
  const ledges=sides.map(side=>{
    const yaw=side<0?angle+Math.PI:angle
    return {yaw,x:treeX+Math.sin(yaw)*(R-benchDepth/2),z:treeZ+Math.cos(yaw)*(R-benchDepth/2)}
  })
  function onPlanter(x,z){return Math.abs(x-treeX)+Math.abs(z-treeZ)<R*Math.SQRT2}
  for(const x of [a,b])block(x,(top+north)/2,.18,top-north,4.65,brick)

  const doors=entries.map(e=>{
    e.index=edge(e.n)
    e.at=(u,v)=>e.west?[e.x-v,e.z+u]:[e.x+u,e.z-v]
    e.uv=(x,z)=>e.west?[z-e.z,e.x-x]:[x-e.x,e.z-z]
    e.limits=[rim[e.n],rim[e.n+1]].map(p=>e.uv(...p)[0]).sort((a,b)=>a-b)
    const [barX,barZ]=e.at(e.west?1.48:-1.48,.18)
    obstacles.push([barX,0,barZ,.16,1.7,.16])
    const key=id+(e.west?'-newell':'-main')
    plan.doors.push([e.x,e.z,e.west?0:2*half,e.west?2*half:0])
    plan.features.push({id:key,kind:'exit',publicEntry:true,outdoors:true,to:[],name:e.title,x:e.x,z:e.z})
    for(const side of sides){
      const far=side<0?e.limits[0]:e.limits[1],span=Math.abs(far)-half
      const [x,z]=e.at((far+side*half)/2,0)
      obstacles.push([x,0,z,e.west?.16:span,4.65,e.west?span:.16])
      const row=[0,0,0,0,2.54,0]
      obstacles.push(row)
      leaves.push({e,side,row,progress:0})
    }
    return {id:key,x:ox+e.x,z:oz+e.z,normal:e.normal,width:half*2,length:half*2,primary:e.primary,gallery:true}
  })
  for(const [i,e] of exits.entries()){
    const key=id+'-courtyard-'+(i+1)
    plan.doors.push([e.x,sill,2*e.size,0])
    plan.features.push({id:key,kind:'exit',publicEntry:true,outdoors:true,to:[],name:'Historic Courtyard',x:e.x,z:sill})
    doors.push({id:key,x:ox+e.x,z:oz+sill,normal:0,length:2*e.size,width:2*e.size,primary:false,gallery:true,thresholdDepth:1.8})
  }
  // Gallery entry, freestanding wayfinder, front desk and low plinths.
  // Visitor-facing floor feature in front of the existing counter.
  // The service point is neither a room nor an exterior opening.
  plan.features.push({id:id+'-desk',kind:'service',name:'Front Desk',x:9.6,z:-16.4,to:[]})
  block(9.6,-15,4.6,1.1,.97,'#80523d',true)
  put(9.6,.955,-15,4.6,.08,1.1,ivory)
  block(3.3,-20,.76,.44,1.88,ink,true)
  for(const y of [.14,.33])put(3.3,y,-20.232,.76,.11,.03,'#92bb36')
  for(const [x,z] of [[22,-12],[34,-10]]){
    block(x,z,1.1,1.1,.91,ink,true)
    for(let i=0;i<5;i++)put(x+.25*Math.sin(i),1+i*.18,z,.46,.18,.43,i%2?rust:ivory)
  }
  for(const [x,z,colors] of [[28,-8.2,[ink]],[-3,-15,[ink]],[-29,-6.25,['#528656','#4083a1','#a7493c']]]){
    const width=colors.length*2.6
    block(x,z,width,.54,.48,null,true)
    colors.forEach((color,i)=>{
      const u=x+(i-(colors.length-1)/2)*2.6
      put(u,.425,z,2.6,.11,.54,color)
      for(const s of sides)put(u+s*1.15,.185,z,.14,.37,.52,ink)
      seats.push([u,z])
    })
  }
  // Information nook and Creative Space are activity areas in the
  // lobby, not walled rooms. Positions and finishes are estimates.
  const ash='#ba8757',paper='#fdf7e4'
  function worktop(x,z,w){
    block(x,z,w,1,.75,null,true)
    put(x,.71,z,w,.08,1,ash)
    for(const s of sides)for(const t of sides)
      put(x+s*(w/2-.11),.335,z+t*.39,.08,.67,.08,ink)
  }
  function chair(x,z,color){
    block(x,z,.62,.62,.83,null,true)
    for(const s of sides)for(const t of sides)put(x+s*.244,.2,z+t*.239,.055,.4,.055,ink)
    put(x,.44,z,.62,.08,.62,color)
    for(const s of sides)put(x+s*.244,.56,z-.27,.048,.16,.05,ink)
    put(x,.735,z-.27,.62,.19,.08,color)
    seats.push([x,z,.62])
  }
  worktop(-4,-19.25,2.1)
  chair(-4,-20.65,'#729245')
  put(-4,.98,-18.84,2.04,.46,.055,ivory)
  for(let i=0;i<10;i++)put(-4.8+.17*i,.88+.17*(i%2),-18.872,.139,.14,.01,
    ['#dca448','#b1cc81','#ef9281'][i%3])
  put(-4,.765,-19.4,.54,.03,.34,paper)
  worktop(.5,-22.7,2.6)
  for(const s of sides){
    const x=.5+s*.68
    chair(x,-24.1,s<0?rust:'#64913a')
    put(x,.757,-22.86,.53,.014,.36,paper)
    for(let i=0;i<4;i++)put(x-.16+i*.105,.77,-22.86,.067,.012,.11+.046*i,
      [rust,ash,'#198692',ink][i])
  }
  // Two-tray Art Cart beside the worktable.
  block(-2,-22.7,.83,.56,1.04,null,true)
  for(const s of sides)for(const t of sides){
    put(-2+s*.35,.06,-22.7+t*.22,.08,.12,.1,ink)
    put(-2+s*.35,.445,-22.7+t*.22,.036,.65,.036,ivory)
  }
  for(const y of [.155,.77]){
    put(-2,y,-22.7,.83,.046,.56,rust)
    for(const s of sides)put(-2,y+.062,-22.7+s*.263,.83,.078,.034,rust)
  }
  for(let i=0;i<4;i++){
    const x=-2.27+.18*i
    put(x,.86,-22.7,.13,.134,.14,ivory)
    for(let j=0;j<3;j++)put(x-.04+.04*j,.968,-22.7,.022,.082+.03*j,.022,[rust,ink,ash][j])
  }
  // Suspended timber ceiling rails and a dedicated task light.
  for(let i=0;i<6;i++)put(-5.8+3.15*i,4.49,-21.75,.18,.22,9.8,ash)
  put(.5,4.315,-22.7,2.9,.13,.18,ink)
  put(.5,4.15,-22.7,.16,.2,.16,ink)
  // Original abstract panel series, independent of rotating exhibits.
  for(const x of [-32,-26,-17,-12,17,21,25,29,33,37]){
    put(x,1.85,top+.14,2.25,2.06,.08,ink)
    put(x,1.85,top+.19,2.13,1.94,.03,ivory)
    for(let n=0;n<7;n++){
      const h=.8+.61*Math.cos(n+x)
      put(x+(n-3)*.26,1.85+.16*Math.sin(n+x),top+.22,.21,h,.025,
        [rust,'#31686a',ink,'#d8a240'][Math.abs(n+x)%4])
    }
  }
  for(const x of [-30,-15,3,19,33]){
    put(x,4.31,-11,7,.065,.09,ink)
    for(const s of [-2,0,2]){
      put(x+s,4.18,-11,.16,.22,.16,ink)
      lights.push([x+s,4.05,-11])
    }
  }
  put(6.56,4.3125,-21,.18,.575,.18,ink)
  lights.push([6.56,4,-21],[.5,4.025,-22.7])

  for(const e of exits){
    put(e.x,4.42,sill-1.72,1.85,.36,.12,ink)
    lights.push([e.x,4.215,sill-1.72])
  }
  // Path from the auditorium lot around its southeast corner to both
  // studio doors. One non-overlapping strip, with open planting outside.
  const path=[[72,1.8],[69,5],[62,7],[49,7],[36,9],[24,12],[14,11],[10,8],[7.03,8]]
  const paths=[path,[[16,13],[12,18],[10,21],[7.03,21]]]
  const paving=[]
  let branch
  for(const p of paths){
    const cross=p.map(([x,z],i)=>{
      const [a,b]=p[Math.max(0,i-1)],[u,v]=p[Math.min(p.length-1,i+1)]
      const k=1.18/Math.hypot(u-a,v-b)
      return sides.map(s=>[x+s*k*(v-b),z-s*k*(u-a)])
    })
    if(p===path){
      // Split the garden-side edge once to share a flush branch to Studio B.
      const [a,b]=[cross[5][1],cross[6][1]]
      const at=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
      branch=[at(.92),at(.68)]
    }else cross[0]=branch
    for(let i=1;i<cross.length;i++)paving.push([...cross[i-1],cross[i][1],cross[i][0]])
  }

  function inside(poly,x,z){
    let hit=false
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[u,v]=poly[j]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
    }
    return hit
  }
  function hard(px,pz){
    const x=px-ox,z=pz-oz
    if(x< -46||x>75||z< -36||z>31)return false
    return !!locate(x,z)||court(x,z)||paving.some(poly=>inside(poly,x,z))||entries.some(e=>{
      const [u,v]=e.uv(x,z)
      return Math.abs(u)<=2&&v>=0&&v<=e.depth
    })
  }
  function pose({e,side},progress){
    const half=e.size??1.14
    const turn=progress*Math.PI/2,c=Math.cos(turn),s=Math.sin(turn)
    const [x,z]=e.at(side*half*(1-c/2),half*s/2)
    const yaw=e.court?side*turn:e.west?-Math.PI/2+side*turn:-side*turn
    const w=half*Math.abs(Math.cos(yaw))+.07*Math.abs(Math.sin(yaw))
    const d=half*Math.abs(Math.sin(yaw))+.07*Math.abs(Math.cos(yaw))
    return {x,z,yaw,row:[x,0,z,w,2.54,d]}
  }
  function place(l){
    const p=pose(l,l.progress)
    l.x=p.x;l.z=p.z;l.yaw=p.yaw
    for(let i=0;i<6;i++)l.row[i]=p.row[i]
    if(l.group){
      l.group.position.set(p.x,0,p.z)
      l.group.rotation.y=p.yaw
    }
    if(l.hit){
      l.hit.x=offset.x+ox+p.x;l.hit.z=offset.z+oz+p.z
      l.hit.c=Math.cos(p.yaw);l.hit.s=Math.sin(p.yaw)
    }
  }
  for(const l of leaves)place(l)
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.group))return obstacles
    return obstacles.map(row=>{
      const leaf=leaves.find(l=>l.row===row)
      return leaf?pose(leaf,1).row:row
    })
  }
  // The door axis points along u. v points out of each pair. Reject
  // a full swept sector before advancing either leaf, including reversal.
  function safe(l,u,v,from,to,r){
    const half=l.e.size??1.14
    const x=half-l.side*u,lo=Math.min(from,to)*Math.PI/2,hi=Math.max(from,to)*Math.PI/2
    const theta=Math.atan2(v,x)
    if(theta>=lo&&theta<=hi&&Math.hypot(x,v)<=half+r+.036)return false
    for(const t of [lo,hi]){
      const c=Math.cos(t),s=Math.sin(t),a=Math.max(0,Math.min(half,x*c+v*s))
      if(Math.hypot(x-a*c,v-a*s)<=r+.036)return false
    }
    return true
  }
  function tickEntry(px,pz){
    const x=px-ox,z=pz-oz,now=performance.now(),dt=Math.min(.12,(now-last)/1000)
    last=now;occupied=!!locate(x,z)
    let changed=false
    for(const l of leaves){
      const player=G.player?.pos
      const [u,v]=player&&offset?l.e.uv(player.x-offset.x-ox,player.z-offset.z-oz):l.e.uv(x,z)
      const h=offset&&G.player?.pos?G.player.pos.y-offset.y-floor:0
      const active=h<2.54&&h+1.85>0
      const reach=l.e===hall?2.5:4
      const want=active&&Math.abs(u)<2.5&&Math.abs(v)<reach?1:0
      if(l.progress===want||active&&!safe(l,u,v,l.progress,want,G.player?.shape?.r??.4))continue
      l.progress+=Math.sign(want-l.progress)*Math.min(Math.abs(want-l.progress),dt*(want?3.5:1.25))
      place(l)
      changed=true
    }
    // A new reference only after motion settles, not on every animation frame.
    if(changed)pendingPlan=true
    else if(pendingPlan){plans[0]={...plan};pendingPlan=false}
  }
  function ramp(e,u,v){
    const i=Math.min(7,Math.max(0,Math.floor((u+2)*2)))
    const t=(u+2)*2-i,f=v/e.depth
    if(!e.west){
      const j=Math.min(14,Math.max(0,Math.floor(f*15))),r=f*15-j
      const a=e.grid[j],b=e.grid[j+1]
      return a[i]*(1-Math.max(t,r))+a[i+1]*Math.max(0,t-r)
        +b[i+1]*Math.min(t,r)+b[i]*Math.max(0,r-t)
    }
    return floor*(1-f)+e.grade[i]*Math.max(0,f-t)+e.grade[i+1]*Math.min(f,t)
  }
  const cols=30,rows=16
  function patio(x,z){
    const a=(x-west)*cols/span,b=(z-sill)*rows/8
    const i=Math.max(0,Math.min(cols-1,Math.floor(a))),j=Math.max(0,Math.min(rows-1,Math.floor(b)))
    const t=Math.max(0,Math.min(1,a-i)),r=Math.max(0,Math.min(1,b-j)),p=grades[j],q=grades[j+1]
    return p[i]*(1-Math.max(t,r))+p[i+1]*Math.max(0,t-r)+q[i]*Math.max(0,r-t)+q[i+1]*Math.min(t,r)
  }
  const art={id,entryId:doors[0].id,door:doors[0],approach:6,pitch:-.1,hard,tickEntry,
    wall(){},roof(){return false},
    components:[{id:'main-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'track-'+i,lightSource:true,glass:false,light:{kind:'lamp',position,floorId:'G',
        color:'#ffebcd',control:'always',groupId:id}}))],
    splitContact(index){return index===edge(10)||entries.some(e=>e.index===index)},
    blockedAt(px,pz){
      const x=px-ox,z=pz-oz
      if(x< -42||x>69||z< -30||z>32)return false
      if(Math.abs(z-sill)<.09&&x>=west&&x<=east&&exits.every(e=>Math.abs(x-e.x)>e.size))return true
      if(onPlanter(x,z))return true
      if(blocks.some(q=>Math.abs(q.x-x)<q.w/2&&Math.abs(q.z-z)<q.d/2))return true
      for(const l of leaves){
        const u=x-l.x,v=z-l.z,c=Math.cos(l.yaw),s=Math.sin(l.yaw)
        if(Math.abs(c*u-s*v)<=(l.e.size??half)/2+1e-8&&Math.abs(s*u+c*v)<.035)return true
      }
      for(const e of entries){
        const [u,v]=e.uv(x,z)
        if(Math.abs(u-(e.west?1.48:-1.48))<.08&&Math.abs(v-.18)<.08)return true
        if(e.west&&Math.abs(v-4.7)<.07&&Math.abs(Math.abs(u)-3.18)<1.4)return true
        if(Math.abs(v)<.09&&u>=e.limits[0]&&u<=e.limits[1])return Math.abs(u)>half
      }
      return !locate(x,z)&&inside(rim,x,z)
    },
    walkAt(px,pz){
      if(floor==null)return
      const x=px-ox,z=pz-oz
      if(locate(x,z))return floor
      if(grades&&court(x,z))return patio(x,z)
      for(const e of entries){
        const [u,v]=e.uv(x,z)
        if(Math.abs(u)<=2&&v>=0&&v<=e.depth)return ramp(e,u,v)
      }
      if(x>=7&&x<=75&&z>=0&&z<23&&paving.some(p=>inside(p,x,z)))return ground(px,pz)+.055
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const x=px-ox,z=pz-oz,r=locate(x,z),feet=y+ground(doors[0].x,doors[0].z)-floor
      if(!r||feet<-.45||feet>4.1)return
      return {name,plans,id:'G',room:r.name,x,z,planAngle:0,obstacles,reviewObstacles,outline:true}
    },
    interior(shell,k){
      ground=k.ground;offset=k.offset
      // Datum follows the primary sill. Clip only beneath supported slabs.
      floor=shell.base+.085
      for(const e of entries){
        // North apron meets the existing paved walk at pavement.js's
        // 82 mm lift. Share each terrain sample with ramp() in both directions.
        if(!e.west){
          e.grid=Array.from({length:16},(_,j)=>Array.from({length:9},(_,i)=>{
            if(!j)return floor
            const u=i*.5-2,f=j/15
            const end=ground(...pt(...e.at(u,e.depth)))+.082
            if(j===15)return end
            return Math.max(floor*(1-f)+end*f,ground(...pt(...e.at(u,e.depth*f)))+.094)
          }))
          const vertex=(i,j)=>{
            const [x,z]=pt(...e.at(i*.5-2,e.depth*j/15))
            return [x,e.grid[j][i],z]
          }
          for(let j=0;j<15;j++)for(let i=0;i<8;i++){
            const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i+1,j+1),d=vertex(i,j+1)
            k.tri(a,b,c,ivory);k.tri(a,c,d,ivory)
          }
          continue
        }
        e.grade=Array.from({length:9},(_,i)=>ground(...pt(...e.at(i*.5-2,e.depth)))+.055)
        function point(u,v){
          const [x,z]=pt(...e.at(u,v))
          return [x,ramp(e,u,v),z]
        }
        for(let i=-4;i<4;i++){
          const u=i*.5,v=e.depth
          const p=point(u,0),q=point(u+.5,0),r=point(u+.5,v),s=point(u,v)
          if(e.west){k.tri(p,s,r,ivory);k.tri(p,r,q,ivory)}
          else{k.tri(p,q,r,ivory);k.tri(p,r,s,ivory)}
        }
      }
      for(const poly of paving){
        const pts=poly.map(([a,b])=>[a+ox,ground(a+ox,b+oz)+.055,b+oz])
        const [p,q,r]=pts
        if((q[0]-p[0])*(r[2]-p[2])>(r[0]-p[0])*(q[2]-p[2]))pts.reverse()
        pave(pts,.055,'#c7bfb1',ground,k.tri)
      }
      // Flat landing and seat approaches to 5.5 m, then meet the existing brick court
      // grade across the whole width. Rendering and walk query share seam.
      grades=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>{
        const x=west+span*i/cols,z=sill+j*.5
        if(j<=11)return floor
        const h=ground(ox+x,oz+z)+.055,t=(j-11)/5
        return floor*(1-t)+t*h
      }))
      const node=(i,j)=>[ox+west+span*i/cols,grades[j][i],oz+sill+j*.5]
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const a=node(i,j),b=node(i+1,j),c=node(i+1,j+1),d=node(i,j+1)
        const tint=(i+2*j)%3?'#b6785c':'#ae7058'
        k.tri(a,d,c,tint);k.tri(a,c,b,tint)
      }
      shell.doors.push(...doors.map(d=>({...d,y:floor})))
      if(!k.store)return
      function solid(x,z,w,d,lo,hi,kind='wall',yaw=0,more={}){
        const y=offset.y+floor
        const q=k.solid(ox+x+offset.x,oz+z+offset.z,w/2,d/2,yaw,y+lo,y+hi,kind,more)
        const result=k.store.add(q)
        return result&&Number.isFinite(result.x)?result:q
      }
      for(const r of plan.rooms){
        const x=r.x+r.w/2,z=r.z+r.d/2
        solid(x,z,r.w,r.d,-.22,0,'roof')
        solid(x,z,r.w,r.d,4.6,4.78,'roof')
      }
      for(const p of blocks)solid(p.x,p.z,p.w,p.d,0,p.h,'smooth',0,{noGrip:true})
      for(const [x,z,w,h] of headers)solid(x,z,.18,w,h,4.65,'smooth',0,{noGrip:true})
      // The portal owns fixed panes through eave, operator header and
      // swept doors. No second climbable district contact at the hinges.
      const head=Math.max(4.65,shell.eave-floor)
      solid(passage,bottom,gap,.18,2.54,4.65,'smooth',0,{noGrip:true})
      for(const [lo,hi] of bays)solid((lo+hi)/2,sill,hi-lo,.18,-Infinity,head,'smooth',0,{noGrip:true})
      for(const e of exits)solid(e.x,sill,2*e.size,.18,2.54,head,'smooth',0,{noGrip:true})
      solid(treeX,treeZ,2*R,2*R,-.1,.46,'smooth',angle,{noGrip:true})
      solid(treeX,treeZ,.47,.47,.4,5.35,'smooth',angle,{noGrip:true})
      const heights=grades.flat()
      solid((west+east)/2,sill+4,span,8,Math.min(...heights)-floor-.2,Math.max(...heights)-floor,'roof',0,{
        sampleTop:(x,z)=>offset.y+patio(x-offset.x-ox,z-offset.z-oz)
      })
      for(const e of entries){
        solid(e.x,e.z,e.west?.2:half*2,e.west?half*2:.2,2.54,head,'smooth',0,{noGrip:true})
        for(const side of sides){
          const far=e.limits[side<0?0:1],span=Math.abs(far)-half
          const [x,z]=e.at((far+side*half)/2,0)
          solid(x,z,e.west?.2:span,e.west?span:.2,-Infinity,head,'smooth',0,{noGrip:true})
        }
      }
      for(const e of entries){
        const [x,z]=e.at(e.west?1.48:-1.48,.18)
        solid(x,z,.16,.16,0,1.7,'smooth',0,{noGrip:true})
      }
      for(const side of sides){
        const [x,z]=entries[1].at(side*3.18,4.7),dy=ground(...pt(x,z))-floor
        solid(x,z,.14,2.8,dy,dy+1.64)
      }
      for(const l of leaves){
        const half=l.e.size??1.14
        const player=G.player?.pos
        if(player&&player.y-offset.y-floor<2.54&&player.y-offset.y-floor> -1.85){
          const [u,v]=l.e.uv(player.x-offset.x-ox,player.z-offset.z-oz)
          const r=G.player.shape?.r??.4
          const clear=t=>{
            const a=t*Math.PI/2,c=Math.cos(a),s=Math.sin(a),p=half-l.side*u
            return Math.hypot(Math.max(0,Math.abs(p*c+v*s-half/2)-half/2),Math.max(0,Math.abs(v*c-p*s)-.035))+1e-7>=r
          }
          const want=Math.abs(u)<2.5&&Math.abs(v)<(l.e===hall?2.5:4)?1:0
          l.progress=[want,l.progress,1-want].find(clear)??l.progress
        }
        const [x,z]=l.e.at(l.side*half,0)
        l.hit=solid(x,z,half,.07,0,2.54,'smooth',l.yaw,{noGrip:true,sweepRadius:1.25})
        place(l)
      }
    },
    drawElevation(shell,{i,T,parent,box,x,z,u,v,l,top:cap}){
      const y=floor??shell.base+.085,H=cap-y
      const e=entries.find(p=>p.index===i)
      const studio=i===edge(3),corridor=i===edge(16)
      const yaw=-Math.atan2(v-z,u-x)
      function band(d,h,w,height,t,color){
        box(x+(u-x)*d/l,y+h,z+(v-z)*d/l,w,height,t,yaw,color)
      }
      const courtSide=i===edge(10)
      if(!e&&!studio&&!corridor&&!courtSide){
        band(l/2,(H-1.6)/2,l,H+1.6,.19,brick)
        band(l/2,H-.4,l,.8,.33,ivory)
        return true
      }
      const glass=new T.MeshStandardMaterial({color:0xa7c9d1,transparent:true,opacity:.23,
        depthWrite:false,roughness:.16,side:T.DoubleSide})
      glass.forceSinglePass=true
      function pane(px,py,pz,w,h,angle){
        const mesh=new T.Mesh(new T.PlaneGeometry(w,h),glass)
        mesh.position.set(px,y+py,pz);mesh.rotation.y=angle;parent.add(mesh)
      }
      if(courtSide){
        // The horizontal contact patch and visible seat top use the same datum.
        const X=ox+treeX,Z=oz+treeZ
        box(X,y+.17,Z,2*R,.38,2*R,angle,brick)
        box(X,y+.365,Z,benchWidth,.012,benchWidth,angle,'#57463a')
        for(const a of [0,1,2,3]){
          const yaw=angle+a*Math.PI/2,r=R-benchDepth/2
          box(X+r*Math.sin(yaw),y+.41,Z+r*Math.cos(yaw),a%2?2*R:benchWidth,.10,benchDepth,yaw,'#cebd9d')
        }
        if(offset)for(const {x,z,yaw} of ledges){
          const matrix=new T.Matrix4().makeRotationY(yaw)
            .scale(new T.Vector3(benchWidth/2.78,.46/.52,1))
            .setPosition(ox+x,y,oz+z)
          addBench(parent,matrix,offset,{get inside(){
            const p=G.player?.pos
            if(!p||!offset)return false
            const u=p.x-offset.x-ox-x,v=p.z-offset.z-oz-z
            if(Math.abs(u*Math.cos(yaw)-v*Math.sin(yaw))>benchWidth/2-.16)return false
            const r=u*Math.sin(yaw)+v*Math.cos(yaw)
            if(G.player.seat?.bench)return Math.abs(r)<.26&&Math.abs(p.y-offset.y-y)<.83
            return r>=benchDepth/2+(G.player.shape?.r??.4)&&r<1.22&&Math.abs(p.y-offset.y-y)<.19
          }})
        }
        const bark=new T.MeshStandardMaterial({color:'#685542'})
        const trunk=new T.CylinderGeometry(.16,.28,4.96,10)
        const wood=new T.Mesh(trunk,bark)
        wood.position.set(X,y+2.85,Z);parent.add(wood)
        const foliage=new T.IcosahedronGeometry(1,1)
        const greens=['#526839','#6e8048','#78894f'].map(color=>new T.MeshStandardMaterial({color,flatShading:true}))
        for(let n=0;n<8;n++){
          const t=2.4*n,r=n===0?0:1.83
          const crown=new T.Mesh(foliage,greens[n%3])
          crown.position.set(X+Math.cos(t)*r,y+5.37+.59*Math.sin(3*t),Z+Math.sin(t)*r)
          crown.scale.set(2.11,1.56,1.97);crown.rotation.y=t;parent.add(crown)
        }
        parent.addEventListener('removed',function clear(){
          parent.removeEventListener('removed',clear)
          bark.dispose();trunk.dispose();foliage.dispose()
          for(const m of greens)m.dispose()
        })
        function face(x,h,w,t,d,col){box(ox+x,y+h,oz+sill,w,t,d,0,col)}
        face((west+east)/2,-.8,span,1.6,.18,brick)
        face((west+east)/2,(H+2.54)/2,span,H-2.54,.18,ivory)
        for(const [lo,hi] of bays){
          const n=Math.ceil((hi-lo)/1.72),w=(hi-lo)/n
          face((lo+hi)/2,.23,hi-lo,.46,.18,brick)
          for(let k=0;k<n;k++){
            const cx=lo+(k+.5)*w
            pane(ox+cx,1.5,oz+sill,w-.10,2.08,0)
            for(const sign of sides)face(cx+sign*(w/2-.025),1.5,.05,2.08,.16,ink)
          }
        }
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          glass.dispose()
        })
        return true
      }
      if(!e){
        parent.addEventListener('removed',function releasePane(){
          parent.removeEventListener('removed',releasePane)
          glass.dispose()
        })
        const segments=studio?[rim[3][1],6,10,20,22,rim[4][1]]:null
        if(studio){
          const X=ox+rim[3][0]
          const slab=(mid,h,w,height,c)=>box(X,y+h,oz+mid,.16,height,w,0,c)
          slab((segments[0]+segments[5])/2,(H+2.6)/2,l,H-2.6,ivory)
          for(let n=0;n<5;n++){
            const start=segments[n],len=segments[n+1]-start
            if(n===1||n===3){
              const center=n===1?8:21
              for(const s of sides){
                const q=center+s*.5
                slab(q,.55,.99,1.1,rust)
                slab(q,2.44,.99,.32,rust)
                for(const k of sides)slab(q+k*.45,1.69,.1,1.18,rust)
                pane(X,1.69,oz+q,.8,1.18,Math.PI/2)
              }
              if(n===1)for(const s of sides)slab(center+s*1.5,1.3,1,2.6,ivory)
            }else{
              slab(start+len/2,-.4,len,2,brick)
              const count=Math.ceil(len/2)
              for(let j=0;j<count;j++){
                slab(start+j*len/count,1.6,.09,2,ink)
                pane(X,1.6,oz+start+(j+.5)*len/count,len/count-.09,2,Math.PI/2)
              }
            }
          }
        }else{
          band(l/2,-.4,l,2,.2,brick)
          band(l/2,(H+3)/2,l,H-3,.2,ivory)
          const count=Math.ceil(l/2.2)
          for(let j=0;j<count;j++){
            const t=(j+.5)/count
            band(j*l/count,1.8,.08,2.4,.16,ink)
            pane(x+(u-x)*t,1.8,z+(v-z)*t,l/count-.08,2.4,yaw)
          }
        }
        return true
      }
      const frame=(m,h,w,height,t,color,out=0)=>{
        const [a,c]=pt(...e.at(m,out))
        box(a,y+h,c,w,height,t,e.normal,color)
      }
      const mid=(e.limits[0]+e.limits[1])/2
      frame(mid,(H+3.2)/2,l,H-3.2,.22,brick)
      frame(mid,-.8,l,1.6,.21,brick)
      // Mortar beds and alternate running-bond joints beside the entry.
      for(const side of sides){
        const span=Math.abs(e.limits[side<0?0:1])-4.35
        if(span<.45)continue
        for(let row=0;row<17;row++){
          frame(side*(4.35+span/2),row*.19,span,.012,.012,'#c28b76',.103)
          for(let j=.23+(row%2)*.23;j<span;j+=.46)
            frame(side*(4.35+j),row*.19+.095,.012,.178,.012,'#c28b76',.103)
        }
      }
      frame(0,2.575,2*half,.07,.14,ink)
      pane(ox+e.x,2.905,oz+e.z,2*half,.59,e.normal)
      for(const s of sides){
        const far=Math.abs(e.limits[s<0?0:1]),bay=Math.min(4.35,far)
        if(far>bay)frame(s*(far+bay)/2,1.6,far-bay,3.2,.2,brick)
        frame(s*(bay+half)/2,.19,bay-half,.38,.2,brick)
        // Keep jambs wholly outside the leaf span, including the last
        // four centimetres. Registered width and smooth returns now agree.
        const first=half+.04,pitch=(bay-half-.08)/2
        for(let n=0;n<=2;n++){
          frame(s*(first+n*pitch),1.6,.08,3.2,.15,ink)
          if(n<2){
            const [px,pz]=pt(...e.at(s*(first+(n+.5)*pitch),0))
            pane(px,1.79,pz,pitch-.08,2.82,e.normal)
          }
        }
      }
      frame(e.west?1.48:-1.48,.85,.15,1.7,.16,ink,.18)
      frame(e.west?1.48:-1.48,1.28,.12,.28,.04,'#8faf47',.28)
      // Tapered canopy and timber fascia above the recessed glazing.
      for(let n=0;n<14;n++)frame(0,3.45+(13-n)*.095,8.9,.22,.31,ivory,.15+n*.3)
      frame(0,3.43,8.94,.31,.16,'#80543c',4.2)
      const rail=new T.MeshStandardMaterial({color:e.west?rust:ink})
      const carrier=new T.Group()
      carrier.position.set(ox,y,oz);parent.add(carrier)
      if(e.primary){
        // The same local rectangles own floor, ceiling and indoor shelter.
        // Keep the sculpture garden, historic court and aprons outside.
        const covers=G.sys.rainCovers??=new Map()
        bindVisitSlab(ground,parent,[ox,oz,1,0],[[west,stop,-sill,-bottom],[west,east,-sill-8,-sill]])
        // Merge contiguous Newell and Glass roof bounds only for rain.
        const covered=[plan.rooms[0],plan.rooms[1],{x:left,z:top,w:a-left,d:bottom-top},plan.rooms[4]]
        covers.set(carrier,covered.map(r=>({
          x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.22,top:4.78
        })))
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          covers.delete(carrier)
        })
      }
      for(const leaf of leaves.filter(q=>q.e===e||e.primary&&(q.e===gallery||q.e===hall||q.e.court))){
        const half=leaf.e.size??1.14
        const group=leaf.group=new T.Group()
        carrier.add(group)
        const sill=(leaf.e===gallery||leaf.e===hall)?.1:e.west?.8:.18
        // City studio guide p5 shows dark vertical pulls on both leaves
        // at the brick return. Keep them within the moving contact depth.
        for(const [X,Y,w,h] of [[0,sill/2,half,sill],[0,2.47,half,.14],
          ...sides.map(s=>[s*(half-.09)/2,(2.4+sill)/2,.09,2.4-sill])]){
          const bar=new T.Mesh(new T.BoxGeometry(w,h,.07),rail)
          bar.position.set(X,Y,0);group.add(bar)
        }
        if(leaf.e===hall){
          for(const side of sides){
            const pull=new T.Mesh(new T.BoxGeometry(.026,.44,.024),rail)
            pull.position.set(-leaf.side*(half/2-.136),1.08,side*.023)
            group.add(pull)
            for(const dy of [-.20,.20]){
              const foot=new T.Mesh(new T.BoxGeometry(.058,.022,.022),rail)
              foot.position.set(-leaf.side*(half/2-.107),1.08+dy,side*.023)
              group.add(foot)
            }
          }
        }
        const sheet=new T.Mesh(new T.PlaneGeometry(half-.18,2.4-sill),glass)
        sheet.position.y=(2.4+sill)/2;group.add(sheet)
        place(leaf)
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        for(const leaf of leaves)if(leaf.group?.parent===carrier)leaf.group=null
        rail.dispose();glass.dispose()
      })
      if(e.west){
        // Newell's slatted screen stops short of the open pedestrian gate.
        for(const side of sides){
          const [gx,gz]=pt(...e.at(side*3.18,4.7))
          const base=ground(gx,gz)
          for(let j=0;j<12;j++)box(gx,base+.14+j*.13,gz,.09,.103,2.8,0,'#8f6448')
          for(const s of sides)box(gx,base+.82,gz+s*1.36,.14,1.64,.1,0,ink)
        }
        return true
      }
      // The original lobby and gallery rectangles stay in forumCut. The street block retires
      // the terrain cut together with this mount, leaving both courts open.
      const cx=(a+b)/2,cz=(north+bottom)/2
      parent.userData.forumCut=[ox+cx,oz+cz,1,0,(b-a)/2,(bottom-north)/2,
        (left+end)/2-cx,(top+bottom)/2-cz,(end-left)/2,(bottom-top)/2]
      for(const r of plan.rooms){
        const X=ox+r.x+r.w/2,Z=oz+r.z+r.d/2
        box(X,y-.11,Z,r.w,.22,r.d,0,r.color)
        box(X,y+4.69,Z,r.w,.18,r.d,0,white)
      }
      for(const p of pieces)box(ox+p.x,y+p.y,oz+p.z,p.w,p.h,p.d,0,p.color)
      for(const [X,Z,width=2.6] of seats)if(offset){
        const m=new T.Matrix4().makeScale(width/2.78,.48/.52,1).setPosition(ox+X,y,oz+Z)
        addBench(parent,m,offset,seatState(X,Z,width))
      }
      const canvas=document.createElement('canvas')
      canvas.width=256;canvas.height=384
      const ctx=canvas.getContext('2d')
      ctx.fillStyle=ink;ctx.fillRect(0,0,256,384)
      ctx.fillStyle='#a2ce43';ctx.fillRect(0,334,256,24)
      ctx.font='bold 22px sans-serif'
      ctx.fillStyle=white
      // Looking south from the main entrance, east is on the left.
      ctx.fillText('Palo Alto',18,45);ctx.fillText('Art Center',18,75)
      ctx.fillText('← Main Gallery',18,155)
      ctx.fillText('Glass Gallery →',18,220)
      ctx.fillText('Newell Road →',18,280)
      const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
      const board=new T.Mesh(new T.PlaneGeometry(.73,1.095),new T.MeshStandardMaterial({map:tex}))
      board.rotation.y=Math.PI
      board.position.set(ox+3.3,y+1.21,oz-20.23)
      board.geometry.addEventListener('dispose',()=>tex.dispose())
      parent.add(board)
      const lightMaterial=new T.MeshStandardMaterial({color:0xfff2da,emissive:0xffe0ac,emissiveIntensity:1.6})
      const bulbs=new T.InstancedMesh(new T.BoxGeometry(.15,.05,.15),lightMaterial,lights.length)
      lights.forEach(([X,Y,Z],n)=>bulbs.setMatrixAt(n,new T.Matrix4().makeTranslation(ox+X,y+Y,oz+Z)))
      bulbs.userData.lightSource=true;parent.add(bulbs)
      for(const idx of [4,10,15,16,17,18]){
        const [X,Y,Z]=lights[idx],light=new T.PointLight(0xffe6c2,22,13,2)
        light.position.set(ox+X,y+Y-.12,oz+Z);parent.add(light)
        parent.addEventListener('removed',function disposeLight(){
          parent.removeEventListener('removed',disposeLight);light.dispose?.()
        })
      }
      return true
    }}
  return art
}

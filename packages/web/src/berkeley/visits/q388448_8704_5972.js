// map-ref: Q388448 · Museo Nazionale del Bargello · ground and first-floor visitor route
// OpenFreeMap 20261220 z14/8704/5972, OSM relation 1461750, Via del
// Proconsolo 4. The 8-point west block overlaps the palace, not a neighbour.
// https://www.openstreetmap.org/relation/1461750
// Museum family plan May 2025 p2 (west at top), ingress beside tower,
// 3 gallery piers, open court, well and three arcades. North/scale check:
// https://bargellomusei.it/wp-content/uploads/2025/05/KIT-FAMIGLIE-aggiornato-con-loghi.pdf#page=2
// https://d3dqioy2sca31t.cloudfront.net/Projects/cms/production/000/021/562/original/0e2b529523c79db77bd1021f53136212/map-audiotours-florence-bargello-museum.pdf#page=1 (2017)
// https://bargellomusei.it/musei/museo-nazionale-del-bargello/
// Official photos (Nov 2023 directory, exposure dates unknown):
// https://bargellomusei.it/wp-content/uploads/2023/11/bargello-jpg.webp
// https://bargellomusei.it/wp-content/uploads/2023/11/Bargello_Fabiana-Privitera-4-scaled.webp
// https://bargellomusei.it/wp-content/uploads/2023/11/14_michelangelo-scaled.webp
// https://bargellomusei.it/wp-content/uploads/2023/11/15_michelangelo-scaled.webp
// https://ncdn.italy-museum.com/photos/gallery/658/1211/original.jpg
// Tower's separate studded door stays closed. Plan fit and open-hour
// passage reliable, aperture widths, level, furniture, vaults and simplified
// studies of sculptures estimated. First floor follows p3 of the family plan.
// Verone and Salone only. No lift, chapel or east annex claim.
// https://firenze.repubblica.it/cronaca/2025/04/19/news/firenze_bargello_nuovo_salone_donatello-424136973/
// https://firenzeurbanlifestyle.com/wp-content/uploads/2025/04/1.-Salone-di-Donatello_Museo-Nazionale-del-Bargello_2025%C2%A9NicolaNeri.jpg
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'

const name='Museo Nazionale del Bargello',id='Q388448'
const source='https://bargellomusei.it/wp-content/uploads/2025/05/KIT-FAMIGLIE-aggiornato-con-loghi.pdf#page=2'
const rock='#a28a70',light='#d8c4a5',plaster='#f1e2cb',wood='#634130',iron='#403833'
const outer=[[-8.97,-20.54],[53.99,-13.64],[52.26,22.15],[3.54,21.29],[-15.44,17.84],[-9.4,-14.07]]
const court=[[8.71,-8.03],[4.83,10.94],[24.67,11.8],[28.12,-5.44]]
const wing=[[12.59,-18.81],court[0],court[1],outer[3],outer[4],outer[5],[-1.64,-13.64],[-1.21,-20.11]]
function inside(x,z,r){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==8704||j!==5972)return
  const [cx,cz]=frame.position(43.770398,11.258008)
  function match(r,ref){
    if(r?.length!==ref.length)return -1
    return r.findIndex((_,k)=>ref.every(([a,b],m)=>{
      const [x,z]=r[(k+m)%r.length]
      return Math.hypot(x-cx-a,z-cz-b)<.65
    }))
  }
  const halls=[],wings=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const k=match(h.rim?.[0],outer)
    if(k>=0)halls.push({h,k})
    if(match(h.rim?.[0],wing)>=0)wings.push({h,cell})
  }
  if(halls.length!==1||wings.length>1)return
  if([...halls,...wings].some(({h})=>h.protected||h.authored||h.model||h.profile||h.part||h.lift||h.tiered||h.campusArt))return
  const [{h,k}]=halls,edge=(k+4)%6,r=h.rim[0],hole=h.rim.slice(1).find(q=>match(q,court)>=0)
  if(!hole||wings.some(w=>w.h.rim.length!==1))return
  const [x,z]=r[edge],[u,v]=r[(edge+1)%6],len=Math.hypot(x-u,z-v)
  const c=(z-v)/len,s=(x-u)/len,X=u+3.53*s,Z=v+3.53*c
  const world=(a,d)=>[X+c*a+s*d,Z-s*a+c*d]
  const local=(a,d)=>[(a-X)*c-(d-Z)*s,(a-X)*s+(d-Z)*c]
  // Keep both roof voids. Do not mount over a future change to the court,
  // an extra open well in the route, or a covered arrival on the street.
  const start=world(-5.4,0)
  if(inside(...start,r)||!inside(...world(29,8.6),hole))return
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b!==h&&b.rim?.[0]&&inside(...start,b.rim[0])&&!b.rim.slice(1).some(q=>inside(...start,q)))return
  }
  const art=palace(h.rim,hole,edge,len,world,local,c,s)
  if(wings.length){
    const {h:duplicate,cell}=wings[0]
    cell.houses.splice(cell.houses.indexOf(duplicate),1)
  }
  Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,arcade:false,collegiate:false,height:25.4,shape:'flat',pitched:false,unknown:false,colour:rock,tile:'#975e40'})
  // The tile also paints an isolated 2.3 m street strip from the well
  // through the paving. Its DEM is ~0.8 m above the fitted court floor.
  // Only replace that segment group within the surveyed void. The west
  // stair and open approach follow the museum plan, not this centreline.
  for(const cell of data.cells.values()){
    for(let n=cell.roads.length-1;n>=0;n--){
      const p=cell.roads[n]
      if(p.road?.kind!=='steps'||p[7]||p[4]!==2.3)continue
      const t=(p[1]-cz-3.61)/7.76
      if(t>0&&t<1&&Math.abs(p[0]-cx-16.47+2.15*t)<.12&&inside(p[0],p[1],hole))cell.roads.splice(n,1)
    }
  }
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(...local(x,z))||!!prior?.(x,z)
  }
}

function palace(rings,hole,edge,len,world,local,c,s){
  const [X,Z]=world(0,0),angle=Math.atan2(s,c)
  const door={x:X,z:Z,normal:angle-Math.PI/2,length:2.8,primary:true}
  const rooms=[],doors=[[0,0,0,2.8],[19,0,0,2.8],[19,4.35,0,2.5]]
  const features=[{id:'proconsolo',kind:'exit',name:'Via del Proconsolo',x:0,z:0,publicEntry:true,outdoors:true,to:[]}]
  const obstacles=[],footprints=[],pieces=[],seats=[],hits=[]
  const plans=[{id:'G',building:id,floorLabel:'Piano terra',revision:2,y:0,partial:true,estimated:true,source,
    rooms,doors,features,obstacles,footprints,windows:[],furniture:[]}]
  function room(id,name,x,z,w,d,kind){rooms.push({id,name,x,z,w,d,kind,estimated:true})}
  room('entry','Ingresso',0,-2,19,4,'hall')
  room('court','Cortile',19,-3,24,23,'courtyard')
  room('marble','Sala di Michelangelo',0,2,19,26,'room')
  const U=6.6,toe=6.36,lip=18.6,run=lip-toe
  const up={id:'1',building:id,floorLabel:'Primo piano',revision:2,y:U,partial:true,estimated:true,
    source:source.replace('page=2','page=3'),rooms:[
      {id:'salone',name:'Salone di Donatello',x:0,z:3,w:18.32,d:25,kind:'room'},
      {id:'verone',name:'Verone',x:18.32,z:lip,w:20.62,d:5.9,kind:'hall'},
      {id:'scala',name:'Scala del Cortile',x:19.19,z:toe,w:2.15,d:run,kind:'stairs'}],
    doors:[[18.32,20.9,0,2.8]],features:[],obstacles,footprints:[],windows:[],furniture:[]}
  plans.push(up)
  for(const p of plans)p.features.push({id:'scala',connectionId:id+'-scala',kind:'stairs',
    name:'Scala del Cortile',x:20.265,z:p===up?19.55:5.46,to:[p===up?'G':'1']})
  const onFlight=(x,z)=>x>=19.19&&x<=21.34&&z>=toe&&z<=lip
  const climb=z=>U*Math.max(0,Math.min(1,(z-toe)/run))
  const upperRoom=(x,z)=>up.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const bands=[[0,19,-28,2],[19,43,-20,3]]
  const lamps=[[5,4.25,0],[14,4.25,0],[5,5.6,8],[14,5.6,8],[5,5.6,20],[14,5.6,20],[40,4.4,9]]
  function add(x,z,w,d,y,h,col,kind){
    const p={x,z,w,d,y,h,col}
    pieces.push(p)
    if(!kind)return
    hits.push(p)
    if(kind==='slab'||y+h<=.13||y>=U+1.85)return
    obstacles.push([x,y,z,w,h,d])
    const target=y>=U?up.footprints:footprints
    if(y>=1.85&&y<U)return
    target.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  const wall=(x,z,w,d,h=6.4,col=rock)=>add(x,z,w,d,0,h,col,'partition')
  const item=(x,z,w,d,h,col)=>add(x,z,w,d,0,h,col,'furniture')
  add(9.5,0,19,4,-.26,.26,light,'slab')
  add(9.5,15,19,26,-.26,.26,'#984f39','slab')
  add(31,8.5,24,23,-.26,.26,'#b68971','slab')
  add(9.5,0,19,4,4.7,.2,plaster,'slab')
  add(9.5,15,19,26,6.4,.2,'#ae6346','slab')
  for(let z=2.55;z<28;z+=.55)add(9.5,z,19,.016,0,.006,'#743e32')
  for(let x=.55;x<19;x+=.55)add(x,15,.012,26,0,.004,'#7c4233')
  for(let n=1;n<19;n++)add(n,0,.02,4,0,.004,rock)
  wall(9.5,-1.9,19,.2,4.7,plaster)
  wall(9.5,2,19,.24,6.4,plaster)
  wall(.24,15,.18,26,6.4,plaster)
  wall(9.5,27.86,19,.28,6.4,plaster)
  wall(31,-2.84,24,.32)
  wall(28.97,19.84,19.94,.32,U-.26)
  wall(40.97,19.84,4.06,.32,6.21)
  wall(42.84,8.5,.32,23)
  // Permanent open-hour portals. No glass plane across either throat.
  function arch(x,z,r,spring,top,d,col){
    for(let n=0;n<24;n++){
      const a=r*((n+.5)/12-1),base=spring+Math.sqrt(Math.max(0,r*r-a*a))
      add(x,z+a,d,r/12,base,top-base,col)
    }
    add(x,z,d,2*r,spring+r,top-spring-r,col,'lintel')
  }
  for(const [a,b] of [[-2,-1.4],[1.4,3.1],[5.6,lip]])wall(19,(a+b)/2,.38,b-a)
  wall(19,19.3,.38,1.4,U-.26)
  wall(19,-2.5,.38,1)
  arch(19,0,1.4,2.9,6.4,.38,rock)
  arch(19,4.35,1.25,2.9,6.4,.38,rock)
  for(const [a,b] of [[-3.53,-1.4],[1.4,len-3.53]])wall(0,(a+b)/2,.3,b-a,6.4)
  arch(0,0,1.4,2.9,6.4,.3,rock)
  for(const k of [-1,1]){
    add(-.22,k*1.6,.19,.4,0,2.94,light,'partition')
    add(.89,k*1.42,1.48,.11,0,2.85,wood,'partition')
    for(const y of [.32,1.49,2.56])add(.89,k*1.36,1.45,.035,y,.09,iron)
  }
  item(13.3,-1.35,4,.87,1.05,wood)
  add(13.3,-1.35,4,.87,1.05,.09,light)
  features.push({id:'tickets',kind:'service',name:'Biglietteria',x:13.3,z:-.4,to:[]})
  // Ground colonnade and well. The Verone deck also caps the south return.
  add(40.97,8.5,4.06,23,6.21,.19,plaster,'slab')
  add(28.97,21.55,19.94,5.9,U-.26,.26,'#ae6346','slab')
  for(const x of [22,27.35,32.7,38.05])for(const z of [-1.25,17.15]){
    wall(x,z,.72,.72,5.6)
    add(x,z,1,1,0,.32,light,'partition')
    add(x,z,1,1,4.92,.42,light)
  }
  for(const z of [4.88,11.02])wall(38.05,z,.72,.72,5.6)
  item(29,8.6,2.35,2.35,.27,light)
  item(29,8.6,1.58,1.58,1.14,rock)
  add(29,8.6,1.86,1.86,1.14,.16,light)
  add(29,8.6,1.25,1.25,1.30,.013,iron)
  for(const z of [4.9,12.5]){
    item(42.03,z,.66,2.4,.49,wood)
    add(42.33,z,.09,2.4,.49,.49,wood)
    seats.push([42.03,z])
  }
  // The single flight rises south. Its flush last tread and both decks
  // share U. Only the smooth slope supplies support between the cheeks.
  const rail=(x,z,w,d,h)=>add(x,z,w,d,U,h,rock,'partition')
  for(let j=0;j<36;j++){
    const dz=run/36,z=toe+(j+.5)*dz,h=climb(toe+(j+1)*dz)
    add(20.265,z,2.15,dz,0,h,rock)
    add(21.42,z,.16,dz,0,h+1,rock,'partition')
    add(21.42,z,.19,dz,h+1,.085,light)
    add(20.265,z-dz/2-.004,2.15,.008,h-.04,.04,light)
  }
  add(19.1,(toe+lip)/2,.18,run,6.4,.2,rock,'partition')
  rail(19.1,(toe+lip)/2,.18,run,1.08)
  up.footprints.push({kind:'partition',points:[[21.34,toe],[21.5,toe],[21.5,lip],[21.34,lip]]})
  rail(30.14,18.7,17.6,.2,1.03)
  add(30.14,18.7,17.6,.25,U+1.03,.09,light)
  rail(38.8,21.65,.28,5.7,5.9)
  rail(28.83,24.36,19.66,.28,5.9)
  add(28.97,21.55,19.94,5.9,U+5.9,.2,plaster,'slab')
  for(let i=0;i<=5;i++){
    const x=21.55+i*3.38
    add(x,18.82,.38,.42,U+1.12,3.03,rock,'partition')
    add(x,18.82,.51,.54,U+3.9,.25,light)
  }
  // Hall and open loggia meet at one unobstructed passage.
  for(const [a,b] of [[3,19.5],[22.3,28]])add(18.32,(a+b)/2,.28,b-a,U,18,plaster,'partition')
  add(18.32,20.9,.28,2.8,U+4.2,13.8,plaster,'lintel')
  for(const z of [3.14,27.86])add(9.165,z,18.03,.28,U,18,plaster,'partition')
  for(const z of [18.74,24.36])rail(18.73,z,.54,.28,5.9)
  add(9.165,15.5,18.03,25,U+18,.19,plaster,'slab')
  for(let z=3.5;z<28;z+=.5)add(9.15,z,18,.013,U,.004,'#874833')
  for(let x=.65;x<18.18;x+=.5)add(x,15.5,.012,25,U,.003,'#874833')
  for(const z of [7,15,23]){
    for(const x of [.42,17.92]){
      add(x,z,.5,.8,U+9,1,light)
      add(x,z,.68,1,U+10,.34,rock)
    }
    for(const x of [5,13])lamps.push([x,U+4.2,z])
  }
  lamps.push([24,U+4,21.6],[34,U+4,21.6])
  // High street lights replace the opaque infill, including its contact.
  const panes=[10.5,16,21.5],base=6.4,parapets=[]
  function parapet(z,d,y){
    add(0,z,.3,d,y,25.4-y,rock,'partition')
    parapets.push(pieces[pieces.length-1])
  }
  let end=-3.53
  for(const z of panes){
    const a=z-1
    parapet((end+a)/2,a-end,base)
    add(0,z,.3,2,base,5.2,rock,'partition')
    parapet(z,2,U+10)
    hits.push({x:0,z,w:.052,d:2,y:U+5,h:5})
    end=z+1
  }
  parapet((end+len-3.53)/2,len-3.53-end,base)
  const display=(x,z,w,d,h,col)=>add(x,z,w,d,U,h,col,'furniture')
  display(9,15,1.62,1.62,1.1,'#463f39')
  display(9,4.08,2.48,1.5,.84,light)
  up.features.push({id:'bronzo',kind:'art',name:'David',x:9,z:16.45,to:[],estimated:true},
    {id:'giorgio',kind:'art',name:'San Giorgio',x:9,z:5.55,to:[],estimated:true})
  for(const z of [10,16]){
    display(16.96,z,.66,2.4,.49,wood)
    add(17.26,z,.09,2.4,U+.49,.49,wood,'furniture')
    seats.push([16.96,z,U])
  }
  for(const z of [8,14.8,21.6]){
    wall(9,z,1.08,1.08)
    add(9,z,1.34,1.34,0,.33,rock,'partition')
    add(9,z,1.45,1.45,5.19,.48,light)
  }
  const exhibits=[[6,6,'Bacco'],[12.4,7.5,'Tondo Pitti'],[6,13.6,'Bruto'],[6,22,'David-Apollo']]
  for(const [x,z,label] of exhibits){
    item(x,z,1.54,1.54,label==='Bruto'?1.27:.75,'#65584d')
    features.push({id:label,kind:'art',name:label,x:x+1.14,z,to:[],estimated:true})
  }
  let ground,floor,origin
  const has=(x,z)=>locate(x,z)!=null
  // The secondary light well stays sealed at ground. The wall callback
  // sees edge numbers only, so restore that ring's original contacts below.
  function elevation({x,z,u,v,top,box},base){
    const l=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const put=(a,y,w,h,d,col,out=0)=>box(x+a*Math.cos(yaw)+out*Math.sin(yaw),y,
      z-a*Math.sin(yaw)+out*Math.cos(yaw),w,h,d,yaw,col)
    put(l/2,(base+top)/2,l,top-base,.28,rock)
    const count=Math.max(1,Math.floor(l/4.7)),bay=l/count
    for(let i=0;i<count;i++){
      const a=bay*(i+.5)
      for(const y of [floor+9.5,floor+16.7]){
        if(y-1.65<base||y+1.65>top)continue
        put(a,y,1.62,2.73,.35,iron)
        for(const k of [-1,1])put(a+k*.39,y,.63,2.48,.39,'#58616a')
        put(a,y-1.41,2.06,.18,.56,light)
        put(a,y+.42,1.59,.08,.43,wood)
      }
      put(a,top-.6,bay,.38,.63,light)
      put(a,top+.44,1.41,.89,.52,rock)
    }
  }
  const playerHeight=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const ringBase=(x,z,u,v)=>local(x,z)[1]>14&&local(u,v)[1]>14?U+6.1:6.4
  const innerRingArt={splitContact:()=>true,drawElevation(b,k){
    const main=hole.some(([x,z])=>x===k.x&&z===k.z)
    elevation(k,main?floor+ringBase(k.x,k.z,k.u,k.v):floor-8)
    return true
  }}
  return {id,door,plans,entryId:id+'-proconsolo',approach:5.4,pitch:-.05,paved:has,
    wall(){},streetEdges:new Set([edge]),roof(){return null},innerRingArt,splitContact:i=>i===edge,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x<-.4||x>75||Math.abs(z)>42)return false
      const feet=playerHeight()
      if(hits.some(p=>p.y<feet+1.8&&p.y+p.h>feet+.13&&Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.d/2))return true
      if(has(x,z)||feet>U-1&&upperRoom(x,z))return false
      return inside(px,pz,rings[0])&&!rings.slice(1).some(r=>inside(px,pz,r))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(onFlight(x,z))return floor+climb(z)
      if(playerHeight()>U-1&&upperRoom(x,z))return floor+U
      if(has(x,z))return floor
    },
    mapAt(px,pz,h){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,z),feet=h+ground(X,Z)-floor
      const q=upperRoom(x,z),flight=onFlight(x,z)
      if(q&&feet>U/2&&feet<U+3&&(!flight||Math.abs(feet-climb(z))<2))
        return {id:up.id,name,plans,room:q.name,x,z,planAngle:-angle,obstacles,outline:true}
      if(!r||x<=0||feet<-.4||feet>4.4)return
      return {id:'G',name,plans,room:flight?'Scala del Cortile':r.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,kit){
      ground=kit.ground;origin=kit.offset;floor=ground(X,Z)+.075
      if(!kit.store||!origin)return
      const y=origin.y+floor
      function solid(x,z,w,d,yaw,a,t){
        kit.store.add(kit.solid(origin.x+x,origin.z+z,w/2,d/2,yaw,a,t,'smooth',{noGrip:true}))
      }
      for(const p of parapets)p.h=b.eave-floor-p.y
      for(const p of hits)solid(...world(p.x,p.z),p.w,p.d,angle,y+p.y,y+p.y+p.h)
      solid(...world(0,len/2-3.53),.3,len,angle,y-12,y)
      const [a,d]=world(20.265,(toe+lip)/2)
      kit.store.add(kit.solid(origin.x+a,origin.z+d,1.075,run/2,angle,y-.25,y+U,'roof',
        {sampleTop:(x,z)=>y+climb(local(x-origin.x,z-origin.z)[1])}))
      for(const r of rings.slice(1))for(let i=0;i<r.length;i++){
        const [x,z]=r[i],[u,v]=r[(i+1)%r.length]
        solid((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),.28,-Math.atan2(v-z,u-x),r===hole?y+ringBase(x,z,u,v):y-10,origin.y+b.eave)
      }
    },
    drawElevation(b,k){
      const {i,box,parent,T}=k
      if(i!==edge)return false
      const bays=Math.max(1,Math.floor(len/4.7))
      for(let i=0;i<bays;i++){
        const z=(i+.5)*len/bays-3.53
        box(...position(0,k.top-floor-.6,z),.63,.38,len/bays,angle,light)
        box(...position(0,k.top-floor+.44,z),.52,.89,1.41,angle,rock)
      }
      b.doors.push({...door,y:floor})
      bindVisitSlab(ground,parent,[X,Z,c,s],bands)
      for(const p of pieces)box(...position(p.x,p.y+p.h/2,p.z),p.w,p.h,p.d,angle,p.col)
      function position(x,y,z){
        const [a,d]=world(x,z)
        return [a,floor+y,d]
      }
      box(...position(0,-5,len/2-3.53),.3,10,len,angle,rock)
      // The court and annex voids remain holes in the original triangulation.
      const root=new T.Group()
      root.position.set(X,floor,Z);root.rotation.y=angle;parent.add(root)
      const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,9)
      const mats=new Map()
      function form(geo,x,y,z,w,h,d,col){
        if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,roughness:.8}))
        const o=new T.Mesh(geo,mats.get(col))
        o.position.set(x,y,z);o.scale.set(w,h,d);root.add(o)
        return o
      }
      function rib(x,y,z,r,depth,across,rise=r){
        for(let n=0;n<16;n++){
          const a=(n+.5)*Math.PI/16,b=r*Math.cos(a)
          const o=form(cube,x+(across?b:0),y+rise*Math.sin(a),z+(across?0:b),
            across?r*.20:depth,.26,across?depth:r*.20,n%2?light:rock)
          if(across)o.rotation.z=-Math.atan2(rise*Math.cos(a),r*Math.sin(a))
          else o.rotation.x=Math.PI/2-a
        }
      }
      const glass=new T.MeshStandardMaterial({color:'#b3d1d2',roughness:.23,transparent:true,opacity:.34,depthWrite:false})
      mats.set('glazing',glass)
      for(const z of panes){
        form(cube,0,U+7.5,z,.052,5,2,'glazing')
        for(const a of [-.96,0,.96])form(cube,0,U+7.5,z+a,.34,5,.08,wood)
        for(let m=0;m<=5;m++)form(cube,0,U+5+m,z,.36,.075,2,wood)
        form(cube,0,U+4.9,z,.6,.2,2.34,light)
      }
      for(let i=0;i<5;i++)rib(23.24+i*3.38,U+4.08,18.82,1.69,.42,true,1.67)
      for(const z of [7,15,23])rib(9.17,U+10.34,z,8.85,.53,true,7.47)
      rib(-.2,2.9,0,1.55,.18,false)
      for(const z of [-1.25,17.15])for(let i=0;i<3;i++)rib(24.675+5.35*i,3.59,z,2.675,.76,true)
      for(let i=0;i<3;i++)rib(38.05,3.22,1.82+i*6.13,3.065,.76,false)
      for(const z of [8,14.8,21.6])for(const x of [4.6,13.92])rib(x,5.15,z,4.46,.55,true,1.16)
      for(const x of [4.5,14])for(let j=0;j<9;j++){
        const a=Math.PI*(j+.5)/9
        form(cube,x+1.27*Math.cos(a),5.82+.38*Math.sin(a),27.61,.45,.13,.14,light).rotation.z=Math.PI/2-a
      }
      // Coat-of-arms tablets and barred window reveals facing the court.
      for(let i=0;i<6;i++){
        const x=22+i*3.45
        form(cube,x,3.55,-2.63,1.34,1.67,.21,light)
        form(ball,x,3.56,-2.48,.49,.63,.13,i%2?wood:'#8a4634')
        form(cube,x,3.57,-2.33,.115,1,.05,light)
        form(cube,x,3.72,-2.32,.78,.12,.05,light)
      }
      for(const x of [4.5,14]){
        form(cube,x,4.2,27.65,2.3,3.36,.12,iron)
        for(let m=0;m<5;m++)for(let n=0;n<7;n++)
          form(cube,x+(m-2)*.42,4.2+(n-3)*.44,27.56,.37,.395,.04,'#c2d0ce')
      }
      const marble='#ede0c9'
      function limb(x,z,a,b,r,col=marble){
        const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start)
        const center=start.add(end).multiplyScalar(.5)
        const o=form(ball,x+center.x,center.y,z+center.z,r,v.length()*.58,r,col)
        o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
      }
      for(const [x,z,label] of exhibits){
        const bust=label==='Bruto',relief=label==='Tondo Pitti'
        if(relief){
          form(cube,x,1.54,z,.16,1.62,1.49,wood)
          form(ball,x-.1,1.55,z,.105,.68,.68,marble)
          for(const k of [-1,1]){
            form(ball,x-.2,1.44,z+k*.21,.09,.26,.18,light)
            form(ball,x-.2,1.73,z+k*.2,.09,.145,.128,light)
          }
          continue
        }
        const h=bust?1.27:1.66
        if(!bust)for(const k of [-1,1]){
          const knee=[k*.16,1.17,k*.085]
          limb(x,z,[k*.22,.765,0],knee,.09)
          limb(x,z,knee,[k*.12,1.7,0],.135)
          form(ball,x+k*.22,.79,z-.055,.095,.065,.169,marble)
        }
        form(ball,x,h+.3,z,bust?.39:.25,.46,.18,marble)
        form(ball,x+.03,h+.79,z,.153,.19,.167,marble)
        form(ball,x+.03,h+.9,z+.034,.171,.124,.173,light)
        form(ball,x+.035,h+.79,z-.16,.035,.044,.046,marble)
        if(!bust)for(const k of [-1,1]){
          const elbow=[k*.37,h+.23,.05],raised=label==='Bacco'?k<0:k>0
          limb(x,z,[k*.18,h+.55,0],elbow,.093)
          limb(x,z,elbow,[k*.45,h+(raised?.77:-.08),-.13],.076)
          if(raised&&label==='Bacco')form(ball,x+k*.45,h+.81,z-.14,.135,.065,.13,light)
        }
      }
      // Bronze study viewed from the Verone side of the central dais.
      const bronze='#37443c',patina='#697360'
      form(cube,9,U+1.14,15,1.48,.08,1.48,patina)
      form(ball,9.19,U+1.29,15.24,.19,.13,.18,bronze)
      for(const k of [-1,1]){
        const ankle=[k*.18,U+(k>0?1.45:1.25),k*.2]
        const knee=[k*.15,U+1.72,k*.14]
        limb(9,15,ankle,knee,.083,bronze)
        limb(9,15,knee,[k*.12,U+2.04,0],.109,bronze)
        form(ball,9+ankle[0],ankle[1],15+ankle[2],.092,.064,.14,bronze)
      }
      form(ball,8.97,U+2.24,15,.22,.385,.148,bronze)
      form(ball,9,U+2.72,15,.135,.173,.143,bronze)
      form(ball,9,U+2.84,15,.278,.036,.238,patina).rotation.z=-.13
      form(ball,9,U+2.88,15,.135,.11,.135,bronze)
      for(const [a,b] of [[[.14,2.48,0],[.36,2.24,0]],[[.36,2.24,0],[.15,2.08,.08]],
        [[-.18,2.48,0],[-.33,2.16,.02]],[[-.33,2.16,.02],[-.45,1.92,.07]]])
        limb(9,15,[a[0],U+a[1],a[2]],[b[0],U+b[1],b[2]],.071,bronze)
      form(cube,8.55,U+1.91,15.07,.26,.047,.078,patina)
      form(cube,8.62,U+1.56,15.07,.072,.72,.038,bronze).rotation.z=.2
      form(cube,9,U+2.2,3.49,2.22,2.72,.3,rock)
      for(const k of [-1,1]){
        form(cube,9+k*.97,U+2.21,3.84,.21,2.74,.51,marble)
        form(cube,9+k*.51,U+4,3.84,1.47,.21,.51,marble).rotation.z=-k*.75
        limb(9,4,[k*.31,U+.87,.08],[k*.14,U+1.91,0],.139,marble)
      }
      form(ball,9,U+2.23,4,.39,.61,.26,marble)
      form(ball,9,U+2.98,4,.19,.24,.2,marble)
      form(ball,9.21,U+1.68,4.43,.49,.79,.115,marble)
      form(cube,9.21,U+1.68,4.552,.09,1.32,.03,light)
      form(cube,9.21,U+1.85,4.555,.86,.09,.035,light)
      for(const [a,d,level=0] of seats)addBench(parent,new T.Matrix4().makeRotationY(angle-Math.PI/2)
        .scale(new T.Vector3(2.4/2.78,.49/.52,1)).setPosition(...position(a,level,d)),origin)
      for(const [x,y,z] of lamps){
        if(y>U){
          const cap=U+(x>19?5.9:18)
          form(cube,x,(cap+y+.215)/2,z,.029,cap-y-.215,.029,iron)
        }
        const lamp=new T.PointLight(0xffdfb1,26,9,2)
        lamp.position.set(x,y,z);lamp.userData.lightSource=true;root.add(lamp)
        form(cube,x,y+.15,z,.45,.13,.45,iron)
        form(ball,x,y+.04,z,.17,.085,.17,'#ffecd0')
      }
      cube.addEventListener('dispose',()=>{for(const m of mats.values())m.dispose()})
      return true
    }}
}

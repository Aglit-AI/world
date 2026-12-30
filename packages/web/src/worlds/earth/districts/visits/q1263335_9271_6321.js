// Stoa of Attalos • Ancient Agora, Athens
// Ground and upper elevations from OSM building parts 975219801–975219973.
// © OpenStreetMap contributors https://www.openstreetmap.org/way/975219800
// https://www.ascsa.edu.gr/uploads/media/hesperia/147444.pdf
// https://www.agathe.gr/file?field=PDF&id=Agora%3APublication%3AAgora+Picture+Book+16&path=%2FAgora%2FPDFs%2FPicture+Books%2FAgora+Picture+Book+16.pdf
// https://starbold.github.io/travel-blog/assets/images/stoa-attalos.jpg
// Central opening, exhibit locations, colours and shop divisions are estimates.
// https://www.ascsa.edu.gr/news/newsDetails/eea-project-feature2
// Upper sculpture gallery reopened in 2012. Stair side, pitch, exhibit locations,
// private room divisions and basement volume are estimates. No surveyed access plan.
import {G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
// The lower flight shares the north stair landing. The void is cut out
// of all three marble courses, the collision deck and the terrain below.
const downX=4,downZ=-51.6,downD=2,downCount=21,downRun=.3,downRise=3.5/downCount
const toe=downX+downCount*downRun
const lowerStair=(x,z)=>x>=downX&&x<=toe&&Math.abs(z-downZ)<=downD/2
const stairHeight=x=>-downRise*Math.min(downCount,Math.max(0,1+Math.floor((x-downX)/downRun)))
function deckPanels(left,right,emit){
  const near=downZ-downD/2,far=downZ+downD/2
  emit((left+right)/2,(-56.4+near)/2,right-left,near+56.4)
  emit((left+right)/2,(far+56.4)/2,right-left,56.4-far)
  emit((left+downX)/2,downZ,downX-left,downD)
  emit((toe+right)/2,downZ,right-toe,downD)
}
const stairX=3.22,stairZ=-54.58,treads=34,run=.244,rise=5.75/treads
const topX=stairX+treads*run
const id='q1263335',name='Stoa of Attalos',angle=.02415
const C=Math.cos(angle),S=Math.sin(angle),step=2.44
const source='https://www.ascsa.edu.gr/uploads/media/hesperia/147444.pdf'
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const [X,Z]=frame.position(37.97515955,23.72410615)
  const scale=frame.span/1928.17
  const world=(x,z)=>[X+x*C+z*S,Z+z*C-x*S]
  const local=(u,v)=>[(u-X)*C-(v-Z)*S,(v-Z)*C+(u-X)*S]
  let host
  const parts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(!ring?.length||!ring.every(p=>{
      const [x,z]=local(...p)
      return x>-.65*scale&&x<20.33*scale&&Math.abs(z)<57.14*scale
    }))continue
    if(h.protected||h.authored||h.model||h.profile||h.campusArt||h.residence||h.measured)return
    if(!h.lift&&ring.length===5&&[[.04,-56.29],[17.92,-56.76],[20.75,55.75],[1.92,56.22]].every(
      ([x,z])=>ring.some(([a,b])=>Math.hypot(a-X-x*scale,b-Z-z*scale)<.26)))host=h
    parts.add(h)
  }
  if(!host)return
  for(const cell of data.cells.values())for(let k=cell.houses.length-1;k>=0;k--){
    const h=cell.houses[k]
    if(h!==host&&parts.has(h))cell.houses.splice(k,1)
  }
  const hits=[],surfaces=[]
  const hit=(x,z,w,d,h=5.75)=>hits.push({x,z,w,d,h})
  const slab=(x,z,w,d,y)=>surfaces.push({x,z,w,d,y})
  for(let k=-22;k<=22;k++)hit(1.12,k*step,.76,.76)
  for(let k=-10;k<=10;k++)hit(7.14,k*2*step,.63,.63)
  for(const s of [-1,1]){
    if(s>0)hit(9.94,54.72,18.88,3.36)
    else{
      hit(9.94,-56.19,18.88,.42)
      hit(16.21,stairZ,6.34,2.8)
      hit(1.02,stairZ,1.04,2.8)
      hit((topX+stairX)/2,-53.1,topX-stairX,.19)
    }
    hit(13.23,13*s,.48,23.6)
    hit(16.3,25.45*s,5.85,.45)
  }
  hit(19.04,0,.57,106.2)
  for(let k=-4;k<=4;k++)hit(17.28,k*5.06,1.1,1.82,1.78)
  for(let k=-9;k<=9;k++)if(k)hit(12.21,k*5.06-2.46,.85,.85,1.41)
  deckPanels(.5,19.38,(x,z,w,d)=>slab(x,z,w,d,0))
  for(let k=0;k<downCount;k++)slab(downX+(k+.5)*downRun,downZ,downRun,downD,-(k+1)*downRise)
  const lowerBlocks=[]
  const base=(x,z,w,d,h=2.78)=>lowerBlocks.push({x,z,w,d,h})
  for(const a of [-1,1]){
    hit((downX+toe)/2,downZ+a*1.09,toe-downX,.18,1.01)
    base((downX+toe)/2,downZ+a*1.09,toe-downX,.18)
    base(9.68+9.39*a,0,.58,112.8)
    base(9.68,54.7*a,18.78,3.4)
  }
  hit(toe+.06,downZ,.12,2.21,1.01)
  for(let k=-10;k<=10;k++){
    base(7.14,k*4.88,.82,.82);base(13.23,k*4.88,.72,.72)
    for(const x of [2.3,16.7])base(x,k*4.88,.65,3.43,2.12)
  }
  slab(.37,0,.26,112.8,-.25)
  slab(.12,0,.25,112.8,-.5)
  for(let i=-10;i<=10;i++)if(Math.abs(i)>=5){
    for(const a of [-1,1])hit(13.23,i*5.06+a*1.865,.48,1.33)
    if(Math.abs(i)>5)hit(17.83,i*5.06,1.04,2.14,1)
  }
  for(let k=-10;k<10;k++)if(Math.abs(k+.5)>5.5)hit(16.1,(k+.5)*5.06,5.5,.15)
  const upperBlocks=hits.filter(p=>p.h>2&&p.x<13).map(p=>({...p,h:4.1}))
  upperBlocks.push({x:1.12,z:0,w:.22,d:108,h:.92},
    {x:16.21,z:stairZ,w:6.34,d:2.8,h:4.1})
  for(let i=-10;i<=10;i++){
    for(const a of [-1,1])upperBlocks.push({x:13.23,z:i*5.06+a*1.865,w:.48,d:1.33,h:4.1})
    upperBlocks.push({x:17.83,z:i*5.06,w:1.04,d:2.14,h:1})
    if(i<10)upperBlocks.push({x:16.1,z:(i+.5)*5.06,w:5.5,d:.15,h:4.1})
  }
  for(let k=-9;k<=9;k++)upperBlocks.push({x:12.21,z:k*5.06-2.46,w:.85,d:.85,h:1.3})
  const door={x:X+1.22*S,z:Z+1.22*C,normal:angle-Math.PI/2,length:1.64,width:1.64,thresholdDepth:.2,primary:true}
  const rooms=[
    {id:'west',name:'West colonnade',kind:'hall',x:.5,z:-53.04,w:6.64,d:106.08},
    {id:'east',name:'Inner colonnade',kind:'hall',x:7.14,z:-53.04,w:6.09,d:106.08},
    {id:'gallery',name:'Agora Museum',kind:'hall',x:13.23,z:-25.23,w:5.53,d:50.46}]
  const stairRoom={id:'north',name:'North stairs',kind:'hall',x:1.54,z:-55.98,w:11.5,d:2.94}
  rooms.push(stairRoom)
  for(const sign of [-1,1])rooms.push({id:'support-'+sign,name:sign<0?'Service stores':'Staff workrooms',kind:'room',x:13.23,z:sign<0?-53:25.675,w:5.53,d:27.325})
  const exits=Array.from({length:44},(_,i)=>(i-21.5)*step).filter(z=>Math.abs(z)<53)
  const plans=[{id:'PT',building:id,revision:4,floorLabel:'PT',y:0,estimated:true,partial:true,
    trainingEligible:false,rooms,source,doors:[...exits.map(z=>[1.12,z,1.64,Math.PI/2]),[13.23,0,2.4,Math.PI/2]],
    windows:[],furniture:[],features:exits.map((z,i)=>({id:id+'-'+i,kind:'exit',name,x:1.12,z,publicEntry:true,outdoors:true,to:[]})),
    footprints:hits.map(({x,z,w,d,h})=>({kind:h>2?'partition':'furniture',points:[
      [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]}))}]
  const layer=(idKey,floorLabel,y,spaces)=>({id:idKey,building:id,revision:4,floorLabel,y,rooms:spaces,
    source,estimated:true,partial:true,trainingEligible:false,doors:[],windows:[],furniture:[],features:[],footprints:[]})
  const upper=layer('L1','1',5.75,[
    {id:'display',name:'Sculpture gallery',kind:'hall',x:.5,z:-53.04,w:12.49,d:106.08},
    ...Array.from({length:21},(_,i)=>({id:'work-'+i,name:i<7?'Office':i<14?'Workroom':'Archive',kind:'room',x:13.23,z:(i-10.5)*5.06,w:5.53,d:5.06})),stairRoom])
  for(let i=-10;i<=10;i++){
    const opening=[13.23,5.06*i,2.4,Math.PI/2]
    upper.doors.push(opening)
    if(Math.abs(i)>=5)plans[0].doors.push(opening)
  }
  const basement=layer('B1','B1',-3.5,[{id:'storage',name:'Collection storage',kind:'room',x:.6,z:-53,w:12.63,d:106},
    {id:'receiving',name:'Sorting area',kind:'room',x:13.23,z:-53,w:5.53,d:53},
    {id:'supply',name:'Supply storage',kind:'room',x:13.23,z:0,w:5.53,d:53}])
  plans[0].features.push({id:id+'-stairs',kind:'stairs',name:'North stairs',x:2.44,z:stairZ,to:['L1']})
  upper.features.push({id:id+'-stairs',kind:'stairs',name:'North stairs',x:12.21,z:stairZ,to:['PT']})
  plans[0].features.push({id:id+'-store-stair',kind:'stairs',name:'Storage stairs',x:downX,z:downZ,to:['B1']})
  basement.features.push({id:id+'-store-stair',kind:'stairs',name:'Storage stairs',x:toe,z:downZ,to:['PT']})
  plans.push(upper,basement)
  const lowerObstacles=lowerBlocks.map(p=>[p.x,0,p.z,p.w,p.h,p.d])
  const upperObstacles=upperBlocks.map(p=>[p.x,0,p.z,p.w,p.h,p.d])
  const obstacles=hits.map(p=>[p.x,0,p.z,p.w,p.h,p.d])
  const inside=(p,x,z)=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2
  let floor,terrain,origin
  const standing=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const access=[]
  const art={id,door,entryId:id+'-'+exits.indexOf(step/2),approach:15,plans,
    splitContact:()=>true,wall(){},
    roof(h,cap){h.faces.length=0;return {clipped:true,height:()=>cap}},
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v),p=surfaces.find(a=>inside(a,x,z))
      const feet=standing()
      if(x>.5&&x<19.38&&Math.abs(z)<56.4){
        if(lowerStair(x,z)&&feet<2)return floor+stairHeight(x)
        if(feet< -1.8)return floor-3.5
        if(feet>3.7&&z>=-53.04)return floor+5.75
      }
      if(x>=topX&&x<13.04&&Math.abs(z-stairZ)<=1.56)return floor+5.75
      if(z< -53.1&&z> -55.98&&x>1.54&&x<13.04)
        return floor+rise*Math.max(0,Math.min(treads,1+Math.floor((x-stairX)/run)))
      if(p)return floor+p.y
      const strip=access.find(a=>inside(a,x,z))
      if(strip)return floor+strip.y
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      const feet=standing()
      const blocks=feet< -1.8?lowerBlocks:feet>4?upperBlocks:hits
      return blocks.some(p=>inside(p,x,z))
    },
    mapAt(u,v,y){
      if(floor==null)return
      const [x,z]=local(u,v),feet=y+terrain(door.x,door.z)-floor
      if(feet< -4.1||feet>9.5)return
      const layer=feet< -1.8?basement:feet>4?upper:plans[0]
      const room=layer.rooms.find(p=>x>=p.x&&x<=p.x+p.w&&z>=p.z&&z<=p.z+p.d)
      if(room)return {name,plans,obstacles:layer===upper?upperObstacles:layer===basement?lowerObstacles:obstacles,id:layer.id,room:lowerStair(x,z)&&feet<2?'Storage stairs':room.name,x,z,planAngle:-angle,outline:true}
    },
    interior(h,{ground,offset,store,solid}){
      origin=offset;terrain=ground;floor=ground(door.x,door.z)+.75
      // Terrain rises behind the Stoa. Use one datum throughout; extend the
      // western stair down each bay instead of raising the rear exhibits alone.
      for(let z=-55;z<=55;z+=5)for(const x of [1,7,13,16,19])
        floor=Math.max(floor,ground(...world(x,z))+.16)
      access.length=0
      const pitch=112.8/44
      for(let bay=0;bay<44;bay++){
        const z=(bay-21.5)*pitch
        for(let n=0;n<26;n++){
          const x=-.163-.326*n,y=-.685-.185*n
          if(floor+y<ground(...world(x,z))-.16)break
          access.push({x,z,w:.326,d:pitch,y})
        }
      }
      h.doors.push({...door,y:floor})
      if(!store||!offset)return
      function put(p,lo,hi,kind){
        const [u,v]=world(p.x,p.z)
        store.add(solid(offset.x+u,offset.z+v,p.w/2,p.d/2,angle,offset.y+floor+lo,offset.y+floor+hi,kind,{noGrip:true,stair:p.y<0||p.stair}))
      }
      for(const p of hits)put(p,-.8,p.h,'smooth')
      for(const p of surfaces)put(p,p.y<-.52?-3.76:-.79,p.y,'roof')
      for(const p of access)put(p,p.y-5,p.y,'roof')
      put({x:9.68,z:0,w:19.37,d:112.8},-4,-3.5,'roof')
      for(const p of lowerBlocks)put(p,-3.5,p.h-3.5,'smooth')
      put({x:9.94,z:1.68,w:18.88,d:109.44},5.52,5.75,'roof')
      for(const p of upperBlocks)put(p,5.75,5.75+p.h,'smooth')
      for(let k=0;k<treads;k++)put({x:stairX+(k+.5)*run,z:stairZ,w:run,d:2.79,stair:true},0,rise*(k+1),'roof')
      put({x:(13.04+topX)/2,z:stairZ,w:13.04-topX,d:3.12},0,5.75,'roof')
    },
    drawElevation(h,{i,parent,T}){
      if(i!==0)return true
      const root=new T.Group()
      root.rotation.y=angle
      root.position.set(X,floor??h.base+.75,Z)
      model(T,root,access)
      parent.add(root)
      const releaseSlab=terrain&&bindVisitSlab(terrain,parent,[X,Z,C,S],[[.33,19.08,-53.6,53.6]])
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        releaseSlab?.()
        for(const m of root.children){m.geometry.dispose();m.dispose()}
        root.children[0].material.dispose()
      })
      return true
    }}
  Object.assign(host,handmade,{name,anchor:door,campusArt:art,height:12.5,levels:2,
    shape:'flat',pitched:false,unknown:false,fittings:null,colour:'#e7cfac',tile:'#b55e3e'})
}

function model(T,root,access){
  const batches=new Map(),o=new T.Object3D(),cube=new T.BoxGeometry()
  const mat=new T.MeshStandardMaterial({roughness:.89})
  let seed=1263335
  function put(g,x,y,z,w,h,d,t,rz=0,rx=0){
    seed=seed*16807%2147483647
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);o.updateMatrix()
    if(!batches.has(g))batches.set(g,[])
    batches.get(g).push([o.matrix.clone(),new T.Color(t).multiplyScalar(.84+.21*seed/2147483647)])
  }
  const box=(...p)=>put(cube,...p)
  const drum=new T.CylinderGeometry(1,1,1,28)
  const flute=new T.CylinderGeometry(.86,1,1,80,1)
  const pos=flute.attributes.position
  for(let i=0;i<162;i++){
    const r=1-.059*Math.sin(Math.PI*(i%81%4)/4)
    pos.setXYZ(i,pos.getX(i)*r,pos.getY(i),pos.getZ(i)*r)
  }
  flute.computeVertexNormals()
  const milk='#fff0d6',stone='#d0ad86',pale='#ecd2ae',slate='#54483c',wood='#613b27',tile='#bc6743'
  const pottery=new T.LatheGeometry([[.12,0],[.1,.064],[.068,.08],[.09,.17],[.21,.38],[.23,.56],[.19,.645],[.08,.694],[.075,.79],[.11,.82],[.11,.84]].map(p=>new T.Vector2(...p)),18)
  const cyl=(x,y,z,r,h,t)=>put(drum,x,y,z,r,h,r,t)
  function order(x,z,inner){
    const r=inner?.312:.372
    cyl(x,.93,z,r,1.86,milk)
    put(flute,x,2.935,z,r,2.15,r,milk)
    for(let k=0;k<4;k++)cyl(x,4+k*.046,z,r*(.87+.08*k),.05,milk)
    box(x,4.21,z,.92,.122,.92,milk)
    if(inner){
      cyl(x,.12,z,.44,.24,pale)
      for(const s of [-1,1])put(drum,x,4.078,z+s*.398,.106,.75,.106,milk,Math.PI/2)
    }
    put(flute,x,7.48,z,.235,3.46,.235,milk)
    if(!inner)put(flute,x+.284,7.48,z,.234,3.46,.234,milk)
    cyl(x,5.84,z,.31,.18,pale)
    box(x+.1,9.276,z,.75,.16,.64,milk)
    for(const s of [-1,1])put(drum,x+.1,9.174,z+s*.254,.091,.72,.091,milk,Math.PI/2)
  }
  for(const p of access)box(p.x,p.y-2.5,p.z,p.w,5,p.d,pale)
  // Enclosed storage floor and foundation piers. Public paths have no basement link.
  box(9.68,-4.81,0,19.37,2.62,112.8,stone)
  for(const s of [-1,1]){
    box(9.68+s*9.39,-2.06,0,.58,2.88,112.8,stone)
    box(9.68,-2.06,54.7*s,18.78,2.88,3.4,stone)
  }
  for(let i=-10;i<=10;i++){
    box(7.14,-2.11,i*4.88,.82,2.78,.82,stone)
    box(13.23,-2.11,i*4.88,.72,2.78,.72,stone)
    for(const x of [2.3,16.7]){
      for(const dz of [-1.68,1.68])box(x,-2.44,i*4.88+dz,.65,2.12,.07,slate)
      for(let k=0;k<5;k++)box(x,-3.37+k*.41,i*4.88,.65,.05,3.41,wood)
    }
  }
  for(let i=0;i<3;i++)deckPanels(i*.25,19.36,(x,z,w,d)=>box(x,-.63+i*.25,z,w,.25,d,pale))
  for(const a of [-1,1]){
    box((downX+toe)/2,-1.75,downZ+a*1.09,toe-downX,3.5,.18,stone)
    box((downX+toe)/2,.48,downZ+a*1.09,toe-downX,.96,.18,pale)
    box((downX+toe)/2,.99,downZ+a*1.09,toe-downX,.07,.24,wood)
  }
  box(toe+.06,.5,downZ,.12,1,2.21,pale)
  for(let k=0;k<downCount;k++){
    const top=-(k+1)*downRise
    box(downX+(k+.5)*downRun,(top-3.6)/2,downZ,downRun,3.6+top,downD,pale)
    box(downX+(k+.95)*downRun,top-.018,downZ,.07,.036,downD,milk)
  }
  for(let j=-22;j<=22;j++){
    order(1.12,j*step,false)
    if(j%2===0)order(7.14,j*step,true)
    if(j<22){
      const z=(j+.5)*step
      box(1.12,6.17,z,.205,.84,step,milk)
      box(1.12,6.635,z,.285,.088,step,pale)
      box(1.12,5.291,z,.98,.44,step-.015,milk)
      for(let y of [4.86,9.72])box(6.99,y,z,12.1,.28,.25,wood)
      for(let a=0;a<2;a++){
        const u=z-step/2+a*step/2
        box(.673,4.936,u,.19,.452,.38,pale)
        for(let k=-1;k<=1;k++)box(.55,4.936,u+.122*k,.09,.444,.075,milk)
        for(let k=-2;k<=2;k++)box(.597,4.62,u+.067*k,.084,.08,.043,pale)
      }
    }
  }
  for(let x of [1.12,7.14]){
    for(let y of [4.49,9.54])box(x,y,0,.94,.462,108.3,milk)
    for(let y of [4.72,5.51,9.86])box(x,y,0,1.12,.094,108.5,pale)
  }
  box(9.95,5.636,1.68,18.9,.228,109.44,pale)
  for(let k=0;k<treads;k++){
    const h=(k+1)*rise
    box(stairX+(k+.5)*run,h/2,stairZ,run,h,2.79,pale)
    box(stairX+k*run,h-.025,stairZ,.078,.05,2.8,milk)
  }
  box((topX+13.04)/2,2.875,stairZ,13.04-topX,5.75,3.12,stone)
  box((topX+stairX)/2,2.87,-53.1,topX-stairX,5.74,.19,stone)
  box((topX+stairX)/2,6.19,-53.1,topX-stairX,.89,.19,pale)
  box(16.21,5,stairZ,6.34,10,2.8,stone)
  box(1.02,5,stairZ,1.04,10,2.8,stone)
  box(9.94,5,-56.19,18.88,10,.42,stone)
  // Upper rear room divisions follow the old shop rhythm. No claim of a surveyed office plan.
  for(let i=-10;i<10;i++){
    const z=(i+.5)*5.06
    box(16.1,7.8,z,5.5,4.1,.15,pale)
    if(Math.abs(z)>26)box(16.1,2.76,z,5.5,5.52,.15,pale)
  }
  for(let k=-9;k<=9;k++){
    const z=k*5.06-2.46
    box(12.21,6.25,z,.85,1,.85,pale)
    box(12.21,6.775,z,.94,.06,.94,milk)
    for(let j=0;j<3;j++)box(12.21,6.87+j*.112,z,.54-j*.076,.11,.43+j*.06,stone,.052*j)
  }
  box(9.98,9.912,0,19,.25,113.12,wood)
  for(let j=-10;j<=10;j++){
    const z=j*5.06
    for(let y of [0,5.75]){
      box(13.24,y+3.75,z,.49,1.14,5.06,stone)
      for(let a of [-1,1]){
        box(13.24,y+1.59,z+a*1.865,.49,3.18,1.33,stone)
        box(12.94,y+1.605,z+a*1.214,.21,3.21,.16,pale)
        if(!y&&j&&Math.abs(j)<5)box(13.27,y+1.583,z+a*.597,.16,3.17,1.18,wood)
        if(!y&&j&&Math.abs(j)<5)for(let k=0;k<3;k++)box(13.15,y+.55+k*1.035,z+a*.597,.09,.891,.975,slate)
      }
      box(12.85,y+3.26,z,.35,.22,2.79,milk)
    }
    box(13.24,4.73,z,.53,1.04,5.06,stone)
    for(const y of [0,5.75]){
      if(y===0&&Math.abs(j)<6)continue
      if((!y&&j<0)||(y&&j>3)){
        for(let k=0;k<5;k++){
          box(17.83,y+.21+.39*k,z,.91,.061,2.14,wood)
          for(let m=-1;m<=1;m++){
            box(17.83,y+.37+.39*k,z+m*.652,.67,.24,.55,k%2?stone:pale)
            box(17.481,y+.37+.39*k,z+m*.652,.032,.079,.19,milk)
          }
        }
        for(const a of [-1,1])box(17.83,y+1,z+1.03*a,.91,1.96,.07,slate)
      }else{
        box(17.83,y+.779,z,1.04,.074,2.14,wood)
        for(const a of [-1,1])box(17.83,y+.37,z+.922*a,.86,.75,.13,slate)
        for(let k=0;k<3;k++)box(17.69,y+.824+.027*k,z+.47,.43,.026,.32,k===2?milk:pale)
        box(17.87,y+.873,z-.6,.36,.105,.48,stone)
      }
    }
    if(j){
      const p=z-2.46
      box(12.21,.373,p,.85,.746,.85,pale)
      cyl(12.21,.987,p,.297,.484,stone)
      box(12.21,1.294,p,.74,.13,.74,milk)
    }
    if(Math.abs(j)<=4){
      box(17.28,.48,z,1.1,.96,1.82,slate)
      box(17.28,.98,z,1.13,.08,1.84,pale)
      for(const a of [-1,1]){
        put(pottery,17.28,1.02,z+a*.46,.88,.86,.88,tile)
        for(let y of [1.39,1.507])cyl(17.28,y,z+a*.46,.204,.034,wood)
      }
    }
  }
  box(19.04,5,0,.57,10,112.8,stone)
  for(let j=0;j<17;j++)for(let k=0;k<45;k++)box(19.35,.294+j*.586,(k-22)*2.503,.064,.574,2.49,stone)
  for(const a of [-1,1]){
    box(16.3,2.48,a*25.45,5.85,4.96,.45,stone)
    if(a>0)box(9.94,5,a*54.72,18.88,10,3.36,stone)
    for(let j=0;j<17;j++)for(let k=0;k<13;k++)box(1.28+k*1.446,.294+j*.586,56.43*a,1.437,.58,.07,pale)
    for(let k=-1;k<=1;k++){
      box(9.92+2*k,8.32,56.49*a,1.48,2.5,.1,slate)
      box(9.92+2*k,7,56.59*a,1.88,.13,.4,milk)
    }
    const pitch=.176
    box(9.94+a*4.93,10.886,0,10.35,.193,113.85,tile,-a*pitch)
    for(let k=-98;k<=98;k++)box(9.94+a*4.93,10.995,k*.576,10.36,.112,.14,tile,-a*pitch)
    for(let i=0;i<20;i++){
      const w=19.72-i*.98
      box(9.94,10.04+i*.089,a*56.35,w,.092,.35,stone)
    }
    for(let b of [-1,1])box(9.94+b*4.93,10.91,a*56.9,10.45,.247,.22,milk,-b*pitch)
  }
  box(9.94,11.894,0,.38,.227,114,tile)
  for(const [g,items] of batches){
    const mesh=new T.InstancedMesh(g,mat,items.length)
    items.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color)})
    mesh.receiveShadow=true;root.add(mesh)
  }
}

// map-ref: osm-w258589302 · The Tree House / Treehouse Visitor Centre
// Wellington Botanic Garden ki Paekākā, 101 Glenmore Street. 2026-12-28.
// https://www.openstreetmap.org/way/258589302 main node 10270956374
// https://www.openstreetmap.org/way/1123070952 wooden bridge to 298051140.
// OpenFreeMap 20261220_080001_pt 14/16145/10258, gift POI 3299 1072.
// https://wellingtongardens.nz/assets/botanic-garden-map-brochure-WEB.pdf p3
// https://wellingtongardens.nz/our-gardens/wellington-botanic-garden-ki-paekaka
// https://wellingtongardens.nz/assets/News/FOWBG-Newsletter-March2024.pdf pp1-2
// https://images.squarespace-cdn.com/content/v1/5cb97f5890f9041384004317/1569982951467-4QKUI8STWU4D5QNWR830/Treehouse3.JPG
// https://www.rnz.co.nz/national/programmes/nights/audio/2018923268/women-in-botany-celebrated-at-wellington-botanic-gardens
// Visual review 2026-12-28. Garden News p1: slatted counter, card
// racks, folded cloth and two open timber shelves. RNZ: silver balusters
// and dark green benches on viewing deck. BASNZ inside looking out:
// light alloy automatic slider, dark motion sensor, louvred fanlights.
// https://images.squarespace-cdn.com/content/v1/5f6a5aae739cae61b4a8e0fc/1757283067427-LJ2IGP4M6EDTKQK12CIB/Wellington%2BBAWW%2Bopening%2Bat%2BTreehouse%2BVisitor%2BCentre%2B1st%2BAugust%2B2025%2BRaydeen%2Band%2Bothers.jpg
// https://d3fphkxyf5o5bm.cloudfront.net/image-resize/format%3Dwebp%2Cw%3D720/QwRY54Li1HMwD7oNfoe57AHcuaP4AtnqWN8JqVQQMg
// https://dynamic.activeactivities.co.nz/files/listings/7/5/1/10751/images/2864.jpg
// Exterior views from below show grey shingled slopes and broad eaves.
// The visible automatic doorway looks onto a deck. Its identity as
// the upland boardwalk door is unverified. Using its detailing by analogy.
// OSM supplies the main door & wooden bridge. No surveyed interior. Estimated public
// shop extent, seating, door motion, glazing and deck section. Hill entry
// only. Lower lift, viewing platform and staff wing connections unknown.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {C,G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='osm-w258589302',name='Treehouse Visitor Centre',entryId=id+'-hill'
const oak='#ad7449',cedar='#714631',dark='#353d39',leaf='#27624e',paper='#efe5cc',iron='#252f31'
const sides=[-1,1],H=3.55
export function apply(data,frame,key,i,j){
  if(i!==16145||j!==10258)return
  const ref=(a,b)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+b/4096)/16384)))*180/Math.PI,
    (i+a/4096)/16384*360-180)
  const anchors=[[3294,1086],[3307,1099],[3326,1083],[3290,1043],[3278,1069]].map(p=>ref(...p))
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.72
  let host,edge,A,B
  const start=ref(3300,1109),finish=ref(3304,1096),segments=[]
  for(const cell of data.cells.values()){
    for(const b of cell.houses){
      const r=b.rim?.[0]
      if(!r||!anchors.every(a=>r.some(p=>near(a,p))))continue
      if(host||b.campusArt||b.authored||b.protected||b.profile||b.model||b.lift||b.part||b.tiered||b.residence)return
      const l=r.findIndex(p=>near(p,anchors[0])),m=r.findIndex(p=>near(p,anchors[1]))
      edge=(l+1)%r.length===m?l:(m+1)%r.length===l?m:-1
      if(edge<0)return
      host=b;A=r[l];B=r[m]
    }
    for(const seg of cell.roads||[]){
      const route=seg[7],path=route?.path
      if(route?.bridge&&path?.length===2&&((near(path[0],start)&&near(path[1],finish))||(near(path[1],start)&&near(path[0],finish))))segments.push([cell,seg])
    }
  }
  if(!host)return
  const angle=Math.atan2(A[1]-B[1],B[0]-A[0]),c=Math.cos(angle),s=Math.sin(angle)
  const [mx,mz]=frame.position(-41.2822245,174.766257)
  const left=(A[0]-mx)*c-(A[1]-mz)*s,right=left+Math.hypot(B[0]-A[0],B[1]-A[1])
  if(left> -5.8||right<1.65)return
  const X=A[0]-left*c,Z=A[1]+left*s
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const [run,len]=local(...start)
  if(len<4.6||len>6||run<2||run>4)return
  function inside(r,x,z){
    let hit=false
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [a,b]=r[i],[u,v]=r[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
    }
    return hit
  }
  const inHost=(x,z)=>inside(host.rim[0],x,z)&&!host.rim.slice(1).some(r=>inside(r,x,z))
  for(const x of [-11.5,-6,-1,1.6])for(const z of [-1.1,-5,-10.3])if(!inHost(...world(x,z)))return
  const art=build({world,local,X,Z,angle,c,s,left,right,run,len,edge,inHost})
  // Replace only the short tagged timber boardwalk with the continuous
  // plank surface below. Leave the service path and tower untouched.
  for(const [cell,seg] of segments){
    const index=cell.roads.indexOf(seg)
    if(index>=0)cell.roads.splice(index,1)
  }
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,height:6.85,shape:'flat',
    pitched:false,levels:2,unknown:false,colour:dark,tile:'#5c5b5a'})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>art.board(...local(x,z))||!!old?.(x,z)
  }
}

function build({world,local,X,Z,angle,c,s,left,right,run,len,edge,inHost}){
  const span=2.16,track=-.16,door={x:X,z:Z,length:span,width:span,normal:angle,primary:true,thresholdDepth:.23}
  const W=-11.6,R=1.65,D=-10.4
  const rooms=[],features=[],doors=[[0,track,span,0]],windows=[],footprints=[],furniture=[],obstacles=[]
  const plans=[{building:id,id:'G',floorLabel:'G',revision:1,y:0,partial:true,estimated:true,
    mapOrigin:'generated-collision',rooms,features,doors,windows,footprints,furniture}]
  const parts=[],panes=[],blocks=[],lights=[]
  function box(x,z,y,w,d,h,color,block=false,jamb=false){
    const p={x,z,y,w,d,h,color,jamb}
    if(color)(color==='glass'?panes:parts).push(p)
    if(block){
      blocks.push(p)
      obstacles.push([x,y-h/2,z,w,h,d])
    }
  }
  function wall(a,b,l,r,col,jamb=false){
    box((a+b)/2,(l+r)/2,H/2,b-a,r-l,H,col,true,jamb)
    footprints.push({kind:'partition',points:[[a,l],[b,l],[b,r],[a,r]]})
  }
  function room(key,title,a,b,l,r){
    rooms.push({id:key,name:title,x:a,z:l,w:b-a,d:r-l,kind:'hall',estimated:true})
    box((a+b)/2,(l+r)/2,-.11,b-a,r-l,.22,oak)
    box((a+b)/2,(l+r)/2,H+.1,b-a,r-l,.2,paper)
  }
  room('welcome','Visitor Centre',left,R,D,0)
  room('shop','Botanic Garden Shop',W,left,D,-1)
  function locate(x,z){return rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)}
  features.push({kind:'exit',id:entryId,name:'Garden boardwalk',x:0,z:track,publicEntry:true,outdoors:true,to:[]},
    {kind:'counter',id:'information',name:'Information',x:-2.4,z:-6.85,to:[]},
    {kind:'activity',id:'books',name:'Garden books',x:-9.9,z:-6.4,to:[]})
  wall(W,W+.14,D,-1,cedar)
  wall(W,left,-1.14,-1,leaf)
  wall(W,R,D,D+.14,cedar)
  wall(R-.14,R,D,0,dark)
  wall(left,left+.14,-3.6,-.036,cedar)
  wall(left,left+.14,D,-7.6,cedar)
  doors.push([left+.07,-5.6,0,4])
  box(left+.07,-5.6,3.25,.14,4,.6,cedar,true)
  for(const [a,b] of [[left,-1.13],[1.13,R]]){
    wall(a,b,-.036,.036,'glass')
    windows.push([(a+b)/2,0,b-a,0])
    for(let i=1;i<Math.ceil((b-a)/1.3);i++)box(a+i*(b-a)/Math.ceil((b-a)/1.3),0,H/2,.067,.12,H,iron,true)
    for(const y of [.13,2.67])box((a+b)/2,0,y,b-a,.13,.15,dark,true)
  }
  for(const k of sides)wall(k*1.13-.05,k*1.13+.05,-.076,.076,iron,true)
  const alloy='#cec9b9',mid=(left+right)/2
  box(0,0,2.705,span,.19,.25,alloy,true)
  for(const k of sides)box(0,k*.111,2.725,.27,.032,.064,iron)
  box(0,0,3.19,span,.038,.72,'glass',true)
  for(let j=0;j<5;j++)box(0,0,2.856+j*.157,span,.085,.028,alloy)
  for(const x of [-.54,.54])box(x,0,3.19,.04,.095,.72,alloy)
  box(mid,0,5.3,right-left,.22,3.1,dark,true)
  box(mid,.48,3.68,right-left,.74,.14,alloy,true)
  box(mid,.86,3.67,right-left,.14,.19,dark,true)
  box((R+right)/2,0,1.875,right-R,.17,3.75,cedar,true)
  // Weathered shingle courses taper back to the cap over the hill bay.
  const slate=['#706c69','#676562','#77716c','#615e5b']
  for(let j=0;j<20;j++){
    const tail=.865-j*.038
    box(mid,tail/2+.055,3.8275+j*.155,right-left,tail-.11,.155,slate[j%4])
  }
  for(let x=W+.45;x<R;x+=.93)box(x,-5.76,H-.085,.11,9.2,.17,cedar)
  function item(x,z,w,d,h){
    box(x,z,h/2,w,d,h,null,true)
    furniture.push([x,z,w,d])
  }
  item(-2.45,-8.3,4.1,1.12,1.04)
  box(-2.45,-8.3,.48,4,1,.96,cedar)
  box(-2.45,-8.3,1,4.1,1.12,.08,oak)
  for(let i=0;i<44;i++)box(-4.38+i*.09,-7.78,.48,.058,.04,.91,cedar)
  box(-1.45,-8.3,1.2,.09,.12,.32,iron)
  box(-1.45,-8.3,1.48,.65,.09,.41,dark)
  for(let i=0;i<5;i++)box(-3.8+i*.29,-8.02,1.075,.24,.36,.07,i%2?paper:leaf)
  const seat={x:-2.65,z:-3,w:2.78,d:.58,h:.52}
  item(seat.x,seat.z,seat.w,seat.d,seat.h)
  for(let i=-2;i<=2;i++)box(seat.x,seat.z+i*.113,.47,seat.w,.108,.1,oak)
  for(const k of sides)box(seat.x+k,seat.z,.21,.12,.51,.42,iron)
  // Garden books, printed cards and folded textiles in the west bay.
  const dye=[leaf,'#c66d42',paper,'#5c7185','#cbad52']
  for(const z of [-3.05,-6.1,-8.95]){
    item(-11.08,z,.69,2.43,2.23)
    for(const k of sides)box(-11.08,z+k*1.18,1.115,.69,.07,2.23,oak)
    for(let j=0;j<5;j++){
      const y=.16+j*.5
      box(-11.08,z,y,.69,2.29,.06,cedar)
      if(j<4)for(let i=0;i<10;i++){
        const h=.27+.045*((i+j)%4)
        box(-10.94,z-1+i*.22,y+.03+h/2,.29,.19,h,dye[(i+2*j)%5])
      }
    }
  }
  for(const z of [-8.84]){
    item(-8.25,z,1.98,1.05,.86)
    box(-8.25,z,.81,1.98,1.05,.1,oak)
    for(const k of sides)for(const t of sides)box(-8.25+k*.81,z+t*.38,.38,.1,.1,.76,dark)
    for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)
      box(-8.25+i*.6,z,.89+.06*j,.49,.63,.06,dye[(i+j+1)%5])
  }
  // Low west shop rack. The front faces the clear cross aisle.
  item(-8.25,-2.52,1.98,1.05,1.395)
  for(const k of sides)box(-8.25+k*.96,-2.52,.46,.06,1.05,.92,cedar)
  for(const y of [.08,.48,.88]){
    box(-8.25,-2.52,y,1.86,1.05,.08,oak)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const x=-8.86+i*.61
      if(y<.8)box(x,-2.62,y+.074+j*.068,.56,.7,.068,dye[(j+i)%5])
      else{
        box(x,-2.86+.18*j,.95+.0275*j,.53,.18,.06+.055*j,cedar)
        box(x,-2.81+.18*j,1.105+.055*j,.39,.023,.25,paper)
        box(x,-2.826+.18*j,1.115+.055*j,.3,.009,.145,dye[(i+j)%5])
      }
    }
  }
  for(const x of [-9,-4,0])for(const z of [-2.1,-5.7,-8.3]){
    box(x,z,3.27,.51,.36,.08,iron)
    box(x,z,3.21,.43,.29,.04,LANTERN)
    box(x,z,3.43,.04,.04,.24,iron)
    lights.push([x,3.21,z])
  }
  box((left+R)/2,.055,H+.1,R-left,.11,.2,cedar)
  const path=z=>run*z/len,half=1.32
  const board=(x,z)=>z>=0&&z<=len&&Math.abs(x-path(z))<=half
  const stroke=2.26,pocket=4.15
  const opened=obstacles.concat([[-stroke,0,track,span,2.58,.08]])
  const moving=[0,0,track,span,2.58,.08]
  obstacles.push(moving)
  let floor,origin,terrain,gate,group,last=0,travel=0,held=false,grid
  function sync(){
    const x=moving[0]=-travel
    if(group)group.position.set(x,0,track)
    if(gate){
      const [u,v]=world(x,track)
      gate.x=origin.x+u;gate.z=origin.z+v
    }
  }
  // Positive travel moves the whole leaf toward negative local x.
  // Preserve a valid pose across stream mounts. Seed a different pose
  // only if the old leaf would already overlap the returning player.
  function motion(mount){
    const player=G.player,p=player?.pos
    if(!origin||!p)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(!mount&&dt<.004)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z),y=p.y-origin.y-floor
    const goal=Math.abs(x)<3.3&&Math.abs(z-track)<4&&Math.abs(y)<2.8?stroke:0
    let next=mount?travel:travel<goal?Math.min(goal,travel+dt*5.8):Math.max(goal,travel-dt*3)
    const r=Math.max(.4,player.shape?.r??C.HERO_RADIUS)+.01
    const dz=Math.max(0,Math.abs(z-track)-moving[5]/2)
    held=false
    if(y<moving[4]&&y> -C.HERO_HEIGHT&&dz<r){
      // The expanded rectangle excludes an interval of centre travel.
      // Clamp to the current side even when a complete step would pass it.
      const reach=span/2+Math.sqrt(r*r-dz*dz)
      const before=-x-reach,after=-x+reach
      if(travel<=before)next=Math.min(next,before)
      else if(travel>=after)next=Math.max(next,after)
      else if(mount){
        // A jamb arrival can cover both nominal end poses. The fixed
        // sidelight has room to park beyond the normal open position.
        if(before>=0&&(after>pocket||travel+x<=0))next=before
        else next=Math.min(pocket,Math.max(stroke,after))
      }else{
        // A landing or radius change in contact must only move away.
        next=travel+x<0?Math.max(0,Math.max(before,travel-dt*3)):
          Math.min(pocket,Math.min(after,travel+dt*5.8))
      }
      held=next<=before?stroke>before:next<after||stroke<after
    }
    if(next===travel)return
    travel=next
    sync()
  }
  function update(){motion(false)}
  const N=24,M=8
  function height(x,z){
    const u=Math.max(0,Math.min(M,((x-path(z))/half+1)*M/2)),v=Math.max(0,Math.min(N,z*N/len))
    const i=Math.min(M-1,Math.floor(u)),j=Math.min(N-1,Math.floor(v)),a=grid[j][i],b=grid[j][i+1],
      d=grid[j+1][i],q=grid[j+1][i+1]
    return u-i>v-j?a+(b-a)*(u-i)+(q-b)*(v-j):a+(d-a)*(v-j)+(q-d)*(u-i)
  }
  const railYaw=Math.atan2(run,len),railLength=Math.hypot(run,len)
  return {id,door,entryId,board,edgeHall:true,approach:len,pitch:-.06,tickEntry:update,
    wall(){},roof(){return null},splitContact:i=>i===edge,
    components:[{id:'front',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'light-'+i,glass:false,lightSource:true,light:{kind:'panel',position,floorId:'G',color:'#ffe4ba',control:'always',groupId:id}}))],
    walkAt(px,pz){
      if(!grid)return
      const [x,z]=local(px,pz)
      if(board(x,z)){update();return height(x,z)}
      if(locate(x,z)&&inHost(px,pz)){update();return floor}
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(board(x,z)&&z>.18)return Math.abs(x-path(z))>half-.12
      if(!locate(x,z)&&!board(x,z))return inHost(px,pz)
      update()
      return blocks.some(p=>p.y-p.h/2<1.9&&p.y+p.h/2>.12&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
        Math.abs(x-moving[0])<span/2&&Math.abs(z-track)<.04
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,z)
      if(!r||z>=track||Math.abs(y+terrain(X,Z)-floor)>1.6||!inHost(px,pz))return
      return {name,building:id,plans,id:'G',room:r.name,x,z,planAngle:-angle,outline:true,obstacles,
        reviewObstacles:()=>!held&&travel<=stroke&&group?.parent&&gate?opened:obstacles}
    },
    interior(b,{ground,offset,store,solid,tri}){
      origin=offset;terrain=ground
      const sample=(x,z)=>ground(...world(x,z))
      const edgeHeights=Array.from({length:M+1},(_,i)=>sample(run+half*(2*i/M-1),len)+.016)
      floor=Math.max(sample(-1.13,0)+.045,sample(1.13,0)+.045,sample(0,0)+.045,edgeHeights[M/2]+.06)
      b.doors.push({...door,y:floor})
      const point=(i,j)=>{
        const z=j*len/N,x=path(z)+half*(2*i/M-1)
        const [a,d]=world(x,z)
        return [a,grid[j][i],d]
      }
      grid=Array.from({length:N+1},(_,j)=>edgeHeights.map((y,i)=>{
        if(!j)return floor
        const t=j/N,z=len*t
        return Math.max(sample(path(z)+half*(2*i/M-1),z)+.016,floor+(y-floor)*t)
      }))
      for(let j=0;j<N;j++)for(let i=0;i<M;i++){
        const a=point(i,j),b=point(i+1,j),q=point(i+1,j+1),d=point(i,j+1),tint=j%2?oak:'#986445'
        tri(a,d,q,tint);tri(a,q,b,tint)
      }
      if(!store)return
      function hit(x,z,w,d,lo,hi,yaw=0,type='wall',options={}){
        const [a,c]=world(x,z)
        return store.add(solid(offset.x+a,offset.z+c,w/2,d/2,angle+yaw,
          offset.y+lo,offset.y+hi,type,options))
      }
      for(const p of blocks)hit(p.x,p.z,p.w,p.d,floor+p.y-p.h/2,floor+p.y+p.h/2,0,
        p.jamb?'smooth':'wall',p.jamb?{noGrip:true}:{})
      for(const r of rooms){
        hit(r.x+r.w/2,r.z+r.d/2,r.w,r.d,floor-.22,floor,0,'roof')
        hit(r.x+r.w/2,r.z+r.d/2,r.w,r.d,floor+H,floor+H+.2,0,'roof')
      }
      const at=(x,z)=>local(x-offset.x,z-offset.z)
      const heights=grid.flat()
      hit(run/2,len/2,run+2*half,len,Math.min(...heights)-.18,Math.max(...heights),0,'floor',
        {footprint:(x,z)=>board(...at(x,z)),sampleTop:(x,z)=>offset.y+height(...at(x,z))})
      for(const k of sides)for(let j=0;j<N;j++){
        const z=(j+.5)*len/N,x=path(z)+k*(half-.065),y=height(x,z)
        hit(x,z,.095,railLength/N,y,y+1.08,railYaw)
      }
      gate=null
      motion(true)
      gate=hit(moving[0],track,span,moving[5],floor,floor+moving[4],0,'smooth',
        {noGrip:true,sweepRadius:pocket+span/2+.05})
      sync()
    },
    drawElevation(b,{i,T,parent,box:draw,signs}){
      if(i!==edge)return false
      const base=floor??b.base
      function paint(x,z,h,w,d,t,col,yaw=0){
        const [a,c]=world(x,z)
        draw(a,base+h,c,w,t,d,angle+yaw,col)
      }
      for(const p of parts)paint(p.x,p.z,p.y,p.w,p.d,p.h,p.color)
      if(grid)for(const k of sides)for(let j=0;j<N;j++){
        const z=(j+.5)*len/N,x=path(z)+k*(half-.065),h=height(x,z)-base
        paint(x,z,h-.095,.13,railLength/N,.19,cedar,railYaw)
        paint(x,z,h+1.04,.095,railLength/N,.08,alloy,railYaw)
        paint(x,z,h+.5,.055,.055,1,'#879399',railYaw)
      }
      signs.push({name,engraved:true,theme:{tint:dark},plaque:base+3.69,projection:.035,
        letterHeight:.104,front:{a:X+s*.932,c:Z+c*.932,nx:s,nz:c,l:2.13}})
      const root=new T.Group()
      root.position.set(X,base,Z);root.rotation.y=angle;parent.add(root)
      const geo=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xa9ced5,transparent:true,
        depthWrite:false,opacity:.24,shininess:80,side:T.DoubleSide})
      const frame=new T.MeshStandardMaterial({color:alloy,metalness:.37,roughness:.38})
      function part(g,x,y,z,w,h,d,m){
        const o=new T.Mesh(geo,m)
        o.scale.set(w,h,d);o.position.set(x,y,z);o.userData={glass:m===glass,lightSource:false}
        g.add(o);return o
      }
      for(const p of panes)part(root,p.x,p.y,p.z,p.w,p.h,p.d,glass)
      const leafGroup=group=new T.Group()
      root.add(group)
      part(group,0,1.29,0,span-.1,2.44,.035,glass).onBeforeRender=update
      for(const k of sides){
        part(group,k*(span/2-.025),1.29,0,.05,2.58,.08,frame)
        part(group,0,1.29+k*1.255,0,span,.07,.08,frame)
      }
      part(group,0,1.03,0,span,.045,.05,frame)
      sync()
      for(const i of [1,4,6,8]){
        const [x,y,z]=lights[i],lamp=new T.PointLight(0xffe4ba,16,7,2)
        lamp.position.set(x,y-.1,z);lamp.userData.lightSource=true;root.add(lamp)
      }
      const [a,d]=world(seat.x,seat.z)
      if(origin)addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(a,base,d),origin,{get inside(){
        const p=G.player?.pos
        if(!p||Math.abs(p.y-origin.y-base)>.57)return false
        const [x,z]=local(p.x-origin.x,p.z-origin.z),v=z-seat.z
        return locate(x,z)===rooms[0]&&Math.abs(x-seat.x)<=seat.w/2&&(Math.abs(v)<.02||v>=seat.d/2&&v<1.5)
      }})
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.22,top:H+.2})))
      const release=bindVisitSlab(terrain,parent,[X,Z,c,s],rooms.map(r=>[r.x,r.x+r.w,-r.z-r.d,-r.z]))
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        if(group===leafGroup)group=null
        release?.();covers.delete(root);geo.dispose();glass.dispose();frame.dispose()
      })
      return true
    }}
}

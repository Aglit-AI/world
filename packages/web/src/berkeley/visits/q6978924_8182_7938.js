// map-ref Q6978924. National Theatre of Ghana, South Liberia Road, Accra.
// https://www.nationaltheatre.gov.gh/your-visit/
// https://www.globaleslernen.de/sites/default/files/files/pages/HR%281%29.pdf#page=65
// Cheng Taining & Ye Xianghan, 1992 plan, entrance hall and stepped glazed bank.
// https://www.archdaily.com/891153/ghana-national-theatre-cctn-design
// https://insideinside.org/project/national-theatre-of-ghana-accra-ghana-1990/
// https://www.openstreetmap.org/way/775640498 © OpenStreetMap contributors
// See accra272 receipt. Public foyer only. No assumed backstage access.
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q6978924',name='National Theatre of Ghana'
const ends=[-1,1],cream='#ecdeca',terra='#aa7258',rose='#c48e72',buff='#d6b28d'
const charcoal='#363235',timber='#724632',brass='#bc924c',tile='#ccc0ad'
const bank=[-5.8,-2.9,0,2.9,5.8],leaf=1.14,half=7.25,sill=-6.6
const rear=-19.2,west=-11.6,east=10.2,cross=-10,soffit=4.52
const step=.36,steps=10,rise=.168,landing=.6,toe=landing+steps*step,street=11.4
const outline=[[-half,sill],[half,sill],[half,cross],[east,cross],
 [east,rear],[west,rear],[west,cross],[-half,cross]]
const inHall=(x,z)=>z<=sill&&z>=rear&&(z<=cross?x>=west&&x<=east:Math.abs(x)<=half)
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
export function apply(data,frame,key,i,j){
 if(i!==8182||j!==7938)return
 // Use the five-point part only. The 19-point aggregate is hide_3d.
 // The adjoining lower parts and Folksplace have independent envelopes.
 const [a,b]=frame.position(5.5535,-.196)
 const ring=[[-509.34,-82.47],[-470.71,-48.59],[-489.13,-25.41],[-517.66,-23.63],[-542.03,-45.03]]
 const match=(p,q)=>Math.hypot(p[0]-a-q[0],p[1]-b-q[1])<.85
 const hosts=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||h.rim[0].length!==5||h.campusArt||h.authored||h.protected||
    h.profile||h.lift||h.part||h.tiered||h.residence||h.model)continue
  if(ring.every(q=>h.rim[0].some(p=>match(p,q))))hosts.push(h)
 }
 if(hosts.length!==1)return
 const h=hosts[0],r=h.rim[0]
 const first=r.findIndex(p=>match(p,ring[0])),second=r.findIndex(p=>match(p,ring[1]))
 const front=(first+1)%5===second?first:(second+1)%5===first?second:-1
 if(front<0)return
 const [x,z]=r[first],[u,v]=r[second],len=Math.hypot(u-x,v-z)
 const c=(x-u)/len,s=(v-z)/len,angle=Math.atan2(s,c)
 const ox=x-c*27.5,oz=z+s*27.5
 const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
 const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
 // blockedAt replaces the full streets.js house test. Retain the actual
 // matched polygon, including its oblique back, outside the public cut.
 // This host is explicitly single-ring. Other mapped parts own their tests.
 const shell=r.map(([x,z])=>local(x,z))
 const xs=shell.map(p=>p[0]),zs=shell.map(p=>p[1])
 const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs)
 function inHost(x,z){
  if(x<minX||x>maxX||z<minZ||z>maxZ)return false
  let inside=false
  for(let i=0,j=shell.length-1;i<shell.length;j=i++){
   const [a,b]=shell[j],[u,v]=shell[i]
   if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
  }
  return inside
 }
 const art=foyer(world,local,angle,front,27.5-len,27.5,inHost)
 Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,height:15,levels:4,
  unknown:false,pitched:false,shape:'flat',colour:cream,tile:buff})
 const paved=(x,z)=>{
  const [u,v]=local(x,z)
  return inHall(u,v)||Math.abs(u)<=half&&v>=sill&&v<=street
 }
 if(data.mask){
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>paved(x,z)||prior?.(x,z)
 }
 for(const k of new Set(ends.flatMap(i=>ends.map(j=>key(ox+i*32,oz+j*32))))){
  const cell=data.cells.get(k)
  if(cell)(cell.artTreeChecks??=[]).push(([x,z])=>!paved(x,z))
 }
}
function foyer(world,local,angle,front,left,right,inHost){
 const [ox,oz]=world(0,0),[dx,dz]=world(0,sill)
 const door={x:dx,z:dz,length:2*leaf,normal:angle,primary:true}
 const room={id:'entrance',name:'Entrance hall',kind:'hall',x:west,z:rear,w:east-west,
  d:sill-rear,visitRings:[outline],labelAt:[0,-12.3]}
 const plan={building:id,id:'G',y:0,floorLabel:'G',revision:1,estimated:true,partial:true,
  source:'https://www.globaleslernen.de/sites/default/files/files/pages/HR%281%29.pdf#page=65',
  mapOrigin:'generated-collision',rooms:[room],footprints:[],furniture:[],features:[],
  doors:[],windows:[],links:[]}
 const plans=[plan],parts=[],hits=[],panes=[],fixed=[],leaves=[],lamps=[],benches=[]
 function block(x,z,y,w,d,h,color,solid=false){
  const p={x,z,y,w,d,h,color}
  if(color==='glass')panes.push(p)
  else if(color)parts.push(p)
  if(!solid)return
  hits.push(p)
  if(z>sill+.12||y+h/2<=.13||y-h/2>=1.85)return
  fixed.push([x,y-h/2,z,w,h,d])
  plan.footprints.push({kind:h>1.85?'partition':'furniture',points:rect(x,z,w,d)})
 }
 // Stone surrounds and recessed soffit. All public floor returns butt on
 // the same local centre lines. The remaining shell keeps its native roof.
 for(const [l,r] of [[left,-half],[half,right]]){
  block((l+r)/2,0,1.02,r-l,.36,7,terra,true)
  const n=Math.ceil((r-l)/1.34)
  for(let i=0;i<n;i++)for(let j=0;j<5;j++)
   block(l+(i+.5)*(r-l)/n,.2,j*.98-.16,(r-l)/n-.014,.044,.968,
    [rose,terra,'#b77f62'][(i+j)%3])
 }
 block(0,sill/2,soffit+.18,half*2,-sill,.36,cream,true)
 block(0,.12,4.71,2*half,.42,.38,charcoal)
 block(0,(cross+sill)/2,soffit+.15,2*half,sill-cross,.3,cream,true)
 block((west+east)/2,(rear+cross)/2,soffit+.15,east-west,cross-rear,.3,cream,true)
 block(0,cross/2,-.18,2*half,-cross,.36,tile,true)
 block((west+east)/2,(rear+cross)/2,-.18,east-west,cross-rear,.36,tile,true)
 const joint='#ac9a86'
 for(let i=0;i<24;i++){
  const z=-.4-i*.8,l=z<cross?west:-half,r=z<cross?east:half
  block((l+r)/2,z,.001,r-l,.012,.002,joint)
 }
 for(let i=-14;i<=12;i++){
  const x=i*.8,last=Math.abs(x)<half?0:cross
  block(x,(rear+last)/2,.002,.012,last-rear,.004,joint)
 }
 for(const k of ends){
  const edge=k<0?west:east
  block(k*(half+.13),cross/2,1.08,.26,-cross,6.88,rose,true)
  block((k*half+edge)/2,cross-.12,2.26,Math.abs(edge)-half,.24,soffit,cream,true)
  block(edge-k*.12,(rear+cross)/2,2.26,.24,cross-rear-.48,soffit,cream,true)
  // The two columns nearest the glazed bank leave a wide axial passage.
  for(const z of [-9.3,-15.7]){
   block(k*4.12,z,2.26,.54,.54,soffit,cream,true)
   block(k*4.12,z,.14,.57,.57,.28,charcoal)
   for(let j=1;j<20;j++)block(k*4.12,z,.24+j*.21,.544,.544,.008,'#b9ac96')
  }
  for(let i=0;i<9;i++)block(edge-k*.255,-10.8-i*.92,1.44,.03,.895,2.5,i%2?timber:'#814f35')
 }
 block((west+east)/2,rear+.12,2.26,east-west,.24,soffit,cream,true)
 // Alternating tones on the timber return. No door into the stalls.
 for(let i=0;i<36;i++){
  const x=west+(i+.5)*(east-west)/36
  block(x,rear+.27,1.39,(east-west)/36-.012,.06,2.78,i%3?timber:'#834d32')
 }
 for(const x of [-7.25,6.77]){
  const z=-17.45
  benches.push([x,z])
  block(x,z,.46,2.78,.58,.12,timber)
  for(const k of ends)block(x+k*1.06,z,.2,.13,.5,.4,charcoal)
  block(x,z,.26,2.78,.58,.52,null,true)
 }
 // Paired metal-framed glass leaves open onto the covered landing. The
 // pivot and handle are kept within one swept contact per leaf.
 for(const [i,x] of bank.entries()){
  plan.doors.push([x,sill,2*leaf,0])
  plan.features.push({id:id+'-exit-'+i,kind:'exit',name:'Forecourt',x,z:sill-.85,
   publicEntry:true,outdoors:true,to:[]})
  for(const k of ends)leaves.push({x,k,f:0})
  block(x,sill,3.63,2*leaf+.14,.046,1.78,'glass',true)
  block(x,sill,2.7,2*leaf+.14,.16,.08,charcoal,true)
  for(const y of [3.48,4.32])block(x,sill,y,2*leaf+.14,.095,.06,charcoal)
 }
 for(let i=0;i<=bank.length;i++){
  const l=i?bank[i-1]+leaf+.07:-half,r=i<bank.length?bank[i]-leaf-.07:half
  block((l+r)/2,sill,2.26,r-l,.17,soffit,charcoal,true)
  block((l+r)/2,sill+.093,2.1,r-l-.06,.016,4.18,brass)
 }
 for(const x of [-5.8,0,5.8])for(const z of [-3,-11.8,-16.1]){
  block(x,z,4.465,.43,.43,.11,charcoal)
  block(x,z,4.39,.34,.34,.04,LANTERN)
  lamps.push([x,z,4.35])
 }
 let base,ground,offset,owner,last=0
 const pose=(l,f)=>{
  const a=l.k*f*Math.PI/2
  return {x:l.x+l.k*(leaf-.5*leaf*Math.cos(a)),z:sill+l.k*.5*leaf*Math.sin(a),a}
 }
 function tickEntry(){
  const p=G.player?.pos,now=performance.now()
  if(!p||!offset||base==null||now-last<4)return
  const [x,z]=local(p.x-offset.x,p.z-offset.z)
  const delta=Math.min(.1,(now-last)/1000)*3.6
  last=now
  for(const l of leaves){
   const near=Math.abs(x-l.x)<1.85&&Math.abs(z-sill)<3.7&&Math.abs(p.y-offset.y-base)<2.4
   l.f=Math.max(0,Math.min(1,l.f+(near?delta:-delta)))
   const q=pose(l,l.f)
   if(l.mesh)l.mesh.rotation.y=q.a
   if(l.hit){
    const [u,v]=world(q.x,q.z)
    Object.assign(l.hit,{x:u+offset.x,z:v+offset.z,c:Math.cos(angle+q.a),s:Math.sin(angle+q.a)})
   }
  }
 }
 const snapshot=open=>fixed.concat(leaves.map(l=>{
  const {x,z,a}=pose(l,open?1:l.f),c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a))
  return [x,0,z,c*leaf+s*.13,2.66,s*leaf+c*.13]
 }))
 // The street edge samples are frozen for this bake. Two triangles on
 // each strip meet the same lower step, without a second road surface.
 let edge=[]
 const lanes=20,pitch=2*half/lanes
 function apron(x,z){
  const f=Math.max(0,Math.min(lanes,(x+half)/pitch)),n=Math.min(lanes-1,Math.floor(f))
  const a=base-steps*rise,t=(z-toe)/(street-toe)
  return a+(edge[n]-a)*t+(edge[n+1]-edge[n])*Math.min(f-n,t)
 }
 const contains=(p,x,z)=>Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.d/2
 return {id,entryId:id+'-main',door,approach:street-sill,pitch:-.06,tickEntry,
  components:[{id:'entrance',glass:true,lightSource:false},...lamps.map(([x,z,y],i)=>({
   id:'foyer-'+i,glass:false,lightSource:true,light:{position:[x,y,z],kind:'lamp',
    control:'always',groupId:id,floorId:'G',color:'#ffe7ca'}}))],
  fixtures:true,streetEdges:new Set([front]),splitContact:i=>i===front,
  roof(){return false},
  wall(b,ctx){
   if(ctx.i===front&&!ctx.courtyard)this.drawElevation(b,{...ctx,T:ctx.fixtureKit.T,top:b.eave})
  },
  walkAt(px,pz){
   if(base==null)return
   const [x,z]=local(px,pz)
   if(x<west||x>east||z<rear||z>street)return
   tickEntry()
   if(inHall(x,z))return base
   if(Math.abs(x)>half||z<sill)return
   if(z<landing)return base
   if(z<toe)return base-(1+Math.floor((z-landing)/step))*rise
   return apron(x,z)
  },
  blockedAt(px,pz){
   const [x,z]=local(px,pz)
   if(z>=0&&z<=toe&&Math.abs(x)>=half&&Math.abs(x)<=half+.38)return true
   if(!inHall(x,z)&&!(Math.abs(x)<=half&&z>=sill&&z<=0)){
    // The masonry skin projects 180 mm beyond the original front edge.
    if(x>=left&&x<=right&&Math.abs(x)>=half&&Math.abs(z)<=.18)return true
    return inHost(x,z)
   }
   tickEntry()
   if(hits.some(p=>p.y-p.h/2<1.7&&p.y+p.h/2>.12&&contains(p,x,z)))return true
   return leaves.some(l=>{
    const q=pose(l,l.f),a=x-q.x,b=z-q.z,c=Math.cos(q.a),s=Math.sin(q.a)
    return Math.abs(a*c-b*s)<leaf/2&&Math.abs(a*s+b*c)<.065
   })
  },
  mapAt(px,pz,y){
   if(base==null)return
   const [x,z]=local(px,pz),h=y+ground(dx,dz)-base
   if(!inHall(x,z)||h<-.4||h>3.6)return
   return {name,id:'G',room:room.name,plans,x,z,outline:true,planAngle:-angle,
    obstacles:snapshot(false),reviewObstacles:()=>snapshot(leaves.every(l=>l.hit&&l.mesh))}
  },
  interior(b,ctx){
   owner=ctx.parent;ground=ctx.ground;offset=ctx.offset
   const bed=(x,z)=>ground(...world(x,z))
   base=-Infinity
   edge=[]
   for(let i=0;i<=lanes;i++){
    const x=-half+pitch*i
    edge.push(bed(x,street)+.082)
    for(let j=0;j<=steps;j++)base=Math.max(base,bed(x,landing+j*step)+rise*Math.min(steps,j+1)+.14)
   }
   for(const l of leaves){l.hit=null;l.mesh=null}
   if(!ctx.store||!offset)return
   const hit=(x,z,w,d,lo,hi,a=0,more={noGrip:true})=>{
    const [u,v]=world(x,z),y=offset.y+base
    return ctx.store.add(ctx.solid(u+offset.x,v+offset.z,w/2,d/2,angle+a,y+lo,y+hi,'smooth',more))
   }
   for(const p of hits)hit(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2)
   hit(0,landing/2,2*half,landing,-3,0)
   for(let j=0;j<steps;j++)hit(0,landing+(j+.5)*step,2*half,step,-3,-rise*(j+1),0,{stair:true,noGrip:true})
   for(const k of ends)hit(k*(half+.19),toe/2,.38,toe,-3,.36)
   for(const l of leaves){
    const q=pose(l,l.f)
    l.hit=hit(q.x,q.z,leaf,.13,0,2.66,q.a,{noGrip:true,sweepRadius:2.6})
   }
   if(b.eave>base+soffit)hit((right+left)/2,0,right-left,.32,soffit,b.eave-base)
  },
  drawElevation(b,{i,T,parent,box,tri,quad,top}){
   if(i!==front)return false
   if(b.doors.some(d=>d.primary&&d.x===dx&&d.z===dz))return true
   const live=owner===parent&&base!=null
   const y0=live?base:b.base+1.82
   b.doors.push({...door,y:y0})
   const pt=(x,z,y)=>{const [u,v]=world(x,z);return [u,y0+y,v]}
   const draw=(x,z,y,w,d,h,col)=>box(...pt(x,z,y),w,h,d,angle,col)
   for(const p of parts)draw(p.x,p.z,p.y,p.w,p.d,p.h,p.color)
   draw(0,landing/2,-1.5,2*half,landing,3,buff)
   for(let n=0;n<steps;n++){
    const y=-rise*(n+1),z=landing+(n+.5)*step
    draw(0,z,(y-3)/2,2*half,step,y+3,n%2?buff:'#c89e7b')
    draw(0,z+.15,y+.002,2*half,.045,.004,terra)
   }
   for(const k of ends)draw(k*(half+.19),toe/2,-1.32,.38,toe,3.36,rose)
   if(live){
    for(let n=0;n<lanes;n++){
     const x=n*pitch-half,u=x+pitch
     const a=pt(x,toe,-steps*rise),d=pt(u,toe,-steps*rise)
     const b=pt(x,street,edge[n]-base),e=pt(u,street,edge[n+1]-base)
     const ink=n%3?tile:'#c4b7a6'
     tri(a,b,e,ink);tri(a,e,d,ink)
     for(const k of ends)if(k<0?n===0:n===lanes-1){
      const l=k<0?a:d,r=k<0?b:e,lower=p=>[p[0],p[1]-1,p[2]]
      quad(l,r,lower(r),lower(l),terra)
     }
    }
   }
   // Recessed band and curved porcelain-faced return above the stone plinth.
   const cap=top-y0
   if(cap>soffit){
    draw((left+right)/2,-.16,(cap+soffit)/2,right-left,.32,cap-soffit,charcoal)
    for(let k=-3;k<=3;k++)draw(k*6.2,.06,5.49,.49,.83,1.94,buff)
    const sample=(n,j)=>{
     const u=n/32,t=j/10
     return pt(left+.4+(right-left-.8)*u,.11+(2.5+.67*Math.sin(u*Math.PI))*Math.sin(Math.PI*t*.56),
      6.34+(cap-6.34)*t)
    }
    if(cap>6.34)for(let n=0;n<32;n++)for(let j=0;j<10;j++){
     const a=sample(n,j),d=sample(n+1,j),e=sample(n+1,j+1),f=sample(n,j+1)
     quad(a,d,e,f,(j+n)%3?cream:'#e3d5be')
     if(j===9){
      const inner=p=>pt(local(p[0],p[2])[0],0,cap)
      quad(f,e,inner(e),inner(f),cream)
     }
     if(n===0||n===31){
      const v=n===0?n:n+1,l=sample(v,j),r=sample(v,j+1)
      const back=p=>pt(local(p[0],p[2])[0],0,p[1]-y0)
      quad(l,r,back(r),back(l),buff)
     }
    }
   }
   const root=new T.Group()
   root.position.set(ox,y0,oz);root.rotation.y=angle
   parent.add(root)
   const geo=new T.BoxGeometry()
   const glass=new T.MeshStandardMaterial({transparent:true,opacity:.2,depthWrite:false,
    color:0xaac7c9,roughness:.14,metalness:.08})
   const trim=new T.MeshStandardMaterial({color:0x403631,roughness:.46})
   const metal=new T.MeshStandardMaterial({color:0xc29a58,metalness:.4,roughness:.31})
   function piece(group,x,y,z,w,h,d,mat){
    const m=new T.Mesh(geo,mat)
    m.position.set(x,y,z);m.scale.set(w,h,d)
    group.add(m)
   }
   for(const p of panes)piece(root,p.x,p.y,p.z,p.w,p.h,p.d,glass)
   for(const l of leaves){
    const m=new T.Group(),x=-l.k*leaf/2
    m.position.set(l.x+l.k*leaf,0,sill);m.rotation.y=pose(l,l.f).a
    root.add(m)
    if(live)l.mesh=m
    piece(m,x,1.33,0,leaf-.12,2.5,.024,glass)
    for(const k of ends){
     piece(m,x+k*(leaf/2-.03),1.33,0,.06,2.66,.068,trim)
     piece(m,x,1.33+k*1.29,0,leaf-.12,.08,.068,trim)
     piece(m,x-l.k*.395,1.2,k*.05,.033,.54,.03,metal)
    }
   }
   // The name is applied to the stone outside the glazed opening.
   const cv=document.createElement('canvas')
   cv.width=1024;cv.height=112
   const pen=cv.getContext('2d')
   pen.fillStyle='#382820';pen.font='bold 86px sans-serif'
   pen.textAlign='center';pen.textBaseline='middle'
   pen.fillText('NATIONAL THEATRE',512,56,980)
   const map=new T.CanvasTexture(cv)
   const letters=new T.Mesh(new T.PlaneGeometry(6.72,.73),new T.MeshStandardMaterial({
    map,transparent:true,depthWrite:false}))
   letters.position.set(-11.2,3.21,.235);root.add(letters)
   letters.geometry.addEventListener('dispose',()=>{map.dispose();letters.material.dispose()})
   for(const [x,z,y] of lamps)if(x===0&&z!==-16.1||x!==0&&z===-16.1){
    const point=new T.PointLight(0xffe7ca,26,10,2)
    point.position.set(x,y,z);root.add(point)
   }
   let release
   if(live&&offset){
    const origin=offset
    const covers=G.sys.rainCovers??=new Map()
    const volumes=[{x:0,z:cross/2,w:2*half,t:-cross,bottom:-.36,top:soffit},
     {x:(west+east)/2,z:(cross+rear)/2,w:east-west,t:cross-rear,bottom:-.36,top:soffit}]
    const unbind=bindVisitSlab(ground,parent,[ox,oz,Math.cos(angle),Math.sin(angle)],
     [[-half,half,0,-cross],[west,east,-cross,-rear]])
    const seats=benches.map(([x,z])=>{
     const frame=new T.Matrix4().makeRotationY(angle).setPosition(...pt(x,z,0))
     const room={get inside(){
      const player=G.player,p=player?.pos
      if(!p||Math.abs(p.y-origin.y-y0)>.16)return false
      const [u,v]=local(p.x-origin.x,p.z-origin.z)
      return inHall(u,v)&&Math.abs(u-x)<=1.1&&v-z<=1.55&&v-z>=-.01&&
       (player.seat?.bench||v-z>=.28+(player.shape?.r??.4))
     }}
     return {frame,room}
    })
    let mounted=false
    function attach(){
     if(mounted)return
     mounted=true
     covers.set(root,volumes)
     for(const seat of seats)addBench(parent,seat.frame,origin,seat.room)
    }
    function detach(){mounted=false;covers.delete(root)}
    parent.addEventListener('added',attach)
    parent.addEventListener('removed',detach)
    attach()
    release=()=>{
     detach();unbind?.()
     parent.removeEventListener('added',attach)
     parent.removeEventListener('removed',detach)
    }
   }
   geo.addEventListener('dispose',()=>{
    release?.();glass.dispose();trim.dispose();metal.dispose()
   })
   return true
  }}
}

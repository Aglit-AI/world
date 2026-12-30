// map-ref: Q2565317 · Firuz Ağa Camii · Binbirdirek, Divanyolu, Fatih
// OpenFreeMap 20261220_080001_pt 14/9510/6142, 15587600 (one ring in a
// grouped feature), POI 1322778022. NW front, SE prayer direction.
// Measured account p57: 11 x 10.95 m clear, 1.30 walls, porch 4.25.
// https://katalog.marmara.edu.tr/veriler/yordambt/cokluortam/5E/T0040617.pdf#page=57
// Fatih Müftülüğü album p106, three-bay portico, minaret on left.
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/19/c9/e9/8a/entrance-to-the-firuz.jpg
// https://tarihgezisi.com/wp-content/uploads/2023/11/IMG_3978.jpg
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2a/6b/dd/55/caption.jpg?w=700&h=700&s=1
// https://www.eslam.de/bildergalerien/f/firuz_agha_moschee/firuz_agha_moschee_bildergalerie09.jpg
// 2026-12-28. Estimated steps, hinge motion, bench, window bays, vertical
// dimensions and palette. Ground visit only. No access to gallery or minbar.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='q2565317',name='Firuz Ağa Camii',entryId=id+'-divanyolu'
const stone='#d8c5ab',lime='#f1e8d8',red='#9a4036',wood='#623623',gold='#cca260',lead='#647383'
const sides=[-1,1],sill=-1,back=-11.95,rear=-13.25,porch=4.55,toe=5.69,end=7.19
export function apply(data,frame,key,i,j){
  if(i!==9510||j!==6142)return
  const pt=(x,z)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,
    (i+x/4096)*360/16384-180)
  const marks=[[2988,1288],[3013,1267],[3042,1301],[3016,1322]].map(p=>pt(...p))
  const hosts=[...data.cells.values()].flatMap(c=>c.houses).filter(b=>b.rim?.length===1&&
    b.rim[0].length===4&&marks.every(([x,z])=>b.rim[0].some(([u,v])=>Math.hypot(x-u,z-v)<.38)))
  if(hosts.length!==1)return
  const [b]=hosts
  if(b.authored||b.protected||b.campusArt||b.detailTier===1||b.model||b.profile||b.edited||
     b.tiered||b.lift||b.part||b.residence)return
  const [[a,h],[u,v]]=marks,yaw=Math.atan2(v-h,a-u),c=Math.cos(yaw),s=Math.sin(yaw)
  const X=(a+u)/2-s*porch,Z=(h+v)/2-c*porch
  const at=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const art=hall(at,local,yaw)
  // The mapped quadrilateral includes the open porch. Limit the generic
  // roof to the measured enclosed square. All four elevations are authored.
  const ring=[at(6.8,.3),at(-6.8,.3),at(-6.8,rear),at(6.8,rear)]
  Object.assign(b,handmade,{name,rim:[ring],campusArt:art,anchor:art.door,height:9.6,
    levels:1,shape:'flat',tile:lead,colour:stone,unknown:false,pitched:false})
  const old=data.mask?.paving
  if(data.mask)data.mask.paving=(x,z)=>art.supports(x,z)||!!old?.(x,z)
  for(const cell of data.cells.values())if(cell.trees)cell.trees=cell.trees.filter(([x,z])=>!art.supports(x,z))
}

function hall(at,local,yaw){
  const [dx,dz]=at(0,sill),door={id:entryId,x:dx,z:dz,normal:yaw,primary:true,
    length:1.97,doorType:'hinged',openShell:true}
  const room={id:'harim',name:'Harim',kind:'hall',x:-5.5,z:back,w:11,d:10.95}
  const plan={building:id,id:'G',floorLabel:'G',revision:2,y:0,rooms:[room],doors:[[0,sill,1.97,0]],
    features:[{id:entryId,name:'Son cemaat yeri',x:0,z:sill,kind:'exit',publicEntry:true,outdoors:true,to:[]}],
    source:'https://katalog.marmara.edu.tr/veriler/yordambt/cokluortam/5E/T0040617.pdf#page=57',
    partial:true,estimated:true,trainingEligible:false,mapOrigin:'generated-collision',
    footprints:[],furniture:[],windows:[],stairs:[],lifts:[],cuts:[],screens:[]}
  const plans=[plan],parts=[],hits=[],obstacles=[],panes=[]
  function part(x,z,w,d,y,t,color,kind='',grip=true){
    const p={x,z,w,d,y,t,color,kind,grip}
    if(color==='glass')panes.push(p)
    else if(color)parts.push(p)
    if(!kind)return
    hits.push(p)
    if(kind==='roof'||z-d/2>.31||y>1.8||t<=0)return
    obstacles.push([x,y,z,w,t-y,d])
    if(t>.15)plan.footprints.push({kind:t>1.8?'partition':'furniture',
      points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  const wall=(x,z,w,d,y,t,color,grip)=>part(x,z,w,d,y,t,color,'wall',grip)
  const deck=(z,w,d,y,color)=>part(0,z,w,d,y-.28,y,color,'roof')
  // Teal prayer rows and narrow burgundy borders share a single floor.
  part(0,(rear+sill)/2,13.6,sill-rear,-.28,0,null,'roof')
  part(0,(rear+sill)/2,13.6,sill-rear,-.28,-.035,stone)
  for(const k of sides)part(k*6.15,(back+sill)/2,1.3,sill-back,-.035,0,stone)
  part(0,(rear+back)/2,13.6,back-rear,-.035,0,stone)
  for(let j=0;j<8;j++){
    const run=room.d/8,z=back+run*j
    part(0,z+.045,11,.09,-.035,0,'#853e37')
    part(0,z+.102,11,.024,-.035,0,'#e5c296')
    part(0,z+(run+.114)/2,11,run-.114,-.035,0,j%2?'#21555a':'#255d60')
  }
  deck((porch+sill)/2,13.6,porch-sill,0,lime)
  for(let n=0;n<3;n++)part(0,porch+.19+n*.38,3.3,.38,-.76,-.16*(n+1),stone,'roof')
  // Foundation continues below the downhill corner. The two front
  // shoulders stop at the stair rather than crossing its first riser.
  for(const k of sides){
    wall(k*4.225,porch-.12,5.15,.24,-6,-.28,stone)
    wall(k*6.68,(rear+porch-.24)/2,.24,porch-.24-rear,-6,-.28,stone)
    wall(k*1.59,(toe+porch)/2,.12,1.14,-2,-.76,stone)
  }
  wall(0,rear+.12,13.12,.24,-6,-.28,stone)
  // Two deep grilled reveals flank the central entrance.
  for(const k of sides){
    wall(k*6.15,(sill+back)/2,1.3,sill-back,0,9,stone)
    wall(k*1.26,-.35,.32,1.3,0,3.15,lime,false)
    wall(k*2.16,-.35,1.48,1.3,0,3.15,stone)
    wall(k*5.5,-.35,2.6,1.3,0,3.15,stone)
    const x=k*3.55
    wall(x,-.35,1.3,1.3,0,.72,stone)
    wall(x,-.35,1.3,1.3,2.8,3.15,stone)
    wall(x,-.41,1.3,.046,.72,2.8,'glass')
    plan.windows.push({x,width:1.3})
    for(let j=-2;j<=2;j++)part(x+j*.24,.16,.03,.034,.72,2.8,wood)
    for(let j=0;j<5;j++)part(x,.19,1.3,.026,.96+j*.39,.99+j*.39,wood)
    for(const x of [k*2.16,k*6.48]){
      wall(x,4.21,.38,.38,0,3.57,null)
      part(x,4.21,.57,.57,3.57,3.8,lime)
    }
    for(let n=0;n<4;n++)wall(k*1.52,porch+.38*n,.05,.05,-.16*n,.92-.16*Math.max(0,n-1),lead)
    for(let n=0;n<3;n++)wall(k*1.52,porch+.19+n*.38,.06,.38,.92-.16*n,.98-.16*n,lead)
  }
  // Divanyolu front. The central divider stops before the turning area.
  for(const j of [0,1,2]){
    const z=porch+.19+.38*j
    wall(0,z,.052,.052,-.16*(j+1),.91-.16*j,lead)
    wall(0,z,.07,.38,.91-.16*j,.97-.16*j,lead)
  }
  for(const k of sides){
    part(k*1.32,.36,.38,.12,0,5.2,stone)
    part(k*1.32,.435,.09,.03,.16,5.2,lime)
  }
  part(0,.36,2.26,.12,3.15,5.2,stone)
  part(0,.44,1.94,.04,3.42,4.06,'#282627')
  for(let n=0;n<4;n++)part(0,.47,1.72,.02,3.51+n*.14,3.54+n*.14,gold)
  part(0,4.21,12.96,.06,3.81,3.89,'#354f49')
  wall(0,-.35,2.84,1.3,3.15,9,lime)
  for(const k of sides)wall(k*4.11,-.35,5.38,1.3,3.15,9,stone)
  wall(0,-12.6,13.6,1.3,0,9,stone)
  // Mihrab frame and carved minbar on the right facing southeast.
  for(const k of sides){
    wall(k*.95,-11.78,.22,.34,0,3.85,lime)
    part(k*.95,-11.6,.055,.02,.12,3.76,gold)
  }
  wall(0,-11.8,1.68,.3,0,3.85,'#44615e')
  wall(0,-11.65,2.32,.6,3.85,4.12,lime)
  // Each pulpit bay owns its full-height contact. The curtains are closed.
  for(let j=0;j<8;j++){
    const z=-8.5-j*.46,t=1.36+.28*j
    wall(2.97,z,1.16,.46,0,t,wood)
    for(const k of sides){
      wall(2.97+.55*k,z,.06,.46,t,t+.055,gold)
      for(let n=0;n<3;n++)part(2.97+.59*k,z-.15+.15*n,.02,.06,.29,t-.16,'#3b2017')
    }
  }
  // Timber portal, curtained front and canopy. No visitor stair here.
  wall(2.97,-8.22,1.16,.10,0,2.63,'#253227')
  for(const k of sides)wall(2.97+k*.55,-8.12,.10,.10,0,2.74,wood)
  wall(2.97,-8.17,1.28,.25,2.74,2.88,wood)
  for(const k of sides)wall(2.97+k*.51,-11.72,.1,.1,3.375,4.28,wood)
  wall(2.97,-11.46,1.16,.98,4.28,4.41,wood)
  for(const k of sides)for(let n=0;n<3;n++){
    const x=k*(1.22+n*.15)
    part(x,-11.927,.065,.046,.24,5.7+n*.15,red)
    part(0,-11.927,2*Math.abs(x)-.065,.046,5.635+n*.15,5.7+n*.15,red)
  }
  // Small movable seat at the rear side of the hall. One gated bench record.
  const seatX=-4.45,seatZ=-2.26
  wall(seatX,seatZ,1.38,.46,0,.52,null)
  for(const k of sides)part(seatX+k*.52,seatZ,.11,.4,0,.44,wood)
  part(seatX,seatZ,1.38,.46,.44,.52,wood)
  const hinge=1.035,width=1.03,thick=.10
  const leaves=sides.map(k=>({k,open:0,rect:[0,0,0,0,2.95,0]}))
  let floor,origin,ground,last
  function pose(l){
    const a=-l.k*l.open*Math.PI/2
    l.c=Math.cos(a);l.s=Math.sin(a)
    l.x=l.k*(hinge-width*l.c/2);l.z=sill+l.k*width*l.s/2
    Object.assign(l.rect,{0:l.x,2:l.z,3:width*l.c+thick*Math.abs(l.s),5:width*Math.abs(l.s)+thick*l.c})
    if(l.group)l.group.rotation.y=a
    if(l.hit){
      const [x,z]=at(l.x,l.z)
      Object.assign(l.hit,{x:x+origin.x,z:z+origin.z,c:Math.cos(yaw+a),s:Math.sin(yaw+a)})
    }
  }
  for(const l of leaves){pose(l);obstacles.push(l.rect)}
  // In hinge space +u points towards the closed meeting stile, +v inward.
  // Use the closest point of the swept sector including its radial ends.
  function safe(l,x,z,to,rest=false){
    const u=hinge-l.k*x,v=sill-z,r=G.player?.shape?.r??.4
    const a=to*Math.PI/2,b=l.open*Math.PI/2
    const radial=t=>u*Math.cos(t)+v*Math.sin(t)
    const side=t=>v*Math.cos(t)-u*Math.sin(t)
    const outside=t=>Math.max(0,-radial(t),radial(t)-width)
    if(rest)return Math.hypot(outside(a),Math.max(0,Math.abs(side(a))-thick/2))>=r
    const t=Math.atan2(v,u),margin=r+thick/2+.005
    if(t>=Math.min(a,b)&&t<=Math.max(a,b))return Math.hypot(u,v)>width+margin
    return [a,b].every(q=>Math.hypot(outside(q),side(q))>margin)
  }
  function occupied(){
    const p=G.player?.pos
    if(!p||!origin||floor==null)return false
    const y=p.y-origin.y-floor
    return y<2.95&&y+1.85>0
  }
  function tickEntry(u,v){
    const now=performance.now(),step=Math.min(80,now-(last??now))*.0024
    last=now
    const [x,z]=local(u,v),body=occupied()
    for(const l of leaves){
      const near=body&&Math.abs(x)<3&&Math.abs(z-sill)<(l.open?4.6:4)
      const goal=near?(l.open<0?-1:1):0
      if(goal===l.open||body&&!safe(l,x,z,goal))continue
      l.open+=Math.max(-step,Math.min(step,goal-l.open))
      pose(l)
    }
  }
  const blocked=(x,z)=>hits.some(p=>p.kind==='wall'&&p.y<1.8&&p.t>.08&&
    Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||leaves.some(l=>
    Math.abs((x-l.x)*l.c-(z-l.z)*l.s)<width/2&&Math.abs((x-l.x)*l.s+(z-l.z)*l.c)<thick/2)
  const approach=[],half=1.65
  const supports=(u,v)=>{
    const [x,z]=local(u,v)
    return z>=rear&&z<=end&&Math.abs(x)<=(z<=porch?6.8:half)
  }
  function height(x,z){
    if(z<=porch)return floor
    if(z<=toe)return floor-.16*Math.min(3,Math.ceil((z-porch)/.38))
    const r=Math.max(0,Math.min(3,(z-toe)*2)),i=Math.min(2,Math.floor(r))
    const [a,b]=approach[i],[d,c]=approach[i+1]
    const t=r-i,s=Math.max(0,Math.min(1,(x+half)/(2*half)))
    return s>=t?a[1]*(1-s)+b[1]*(s-t)+c[1]*t:a[1]*(1-t)+c[1]*s+d[1]*(t-s)
  }
  function interior(b,{ground:g,offset,store,solid}){
    ground=g;origin=offset
    floor=ground(...at(0,toe))+.51
    approach.length=0
    for(let i=0;i<=3;i++)approach.push(sides.map(k=>{
      const [x,z]=at(k*half,toe+i*.5)
      return [x,floor-.48+(ground(x,z)+.015-floor+.48)*i/3,z]
    }))
    last=undefined
    if(!store)return
    function hit(x,z,w,d,y,t,kind,extra){
      const [u,v]=at(x,z)
      return store.add(solid(u+offset.x,v+offset.z,w/2,d/2,yaw,
        offset.y+floor+y,offset.y+floor+t,kind,extra))
    }
    const cap=b.eave-floor
    for(const [x,z,r,y,rise] of [[0,-6.475,5.7,cap+1.28,4.34],[-4.32,2.425,2.07,5.85,1.13],
      [0,2.425,2.07,5.85,1.13],[4.32,2.425,2.07,5.85,1.13]])
      hit(x,z,r*2,r*2,y-(z<0?1.28:.38),y,'roof',{r,dome:rise})
    for(const p of hits)hit(p.x,p.z,p.w,p.d,p.y,p.t===9?cap:p.t,p.kind,
      {noGrip:!p.grip,crossbar:p.y>2})
    for(const l of leaves){
      l.hit=null
      if(occupied()){
        const p=G.player.pos,[x,z]=local(p.x-offset.x,p.z-offset.z)
        // Keep the previous pose first. A lateral remount inside both
        // inward endpoints can use the empty outward reveal.
        l.open=[l.open,1,0,-1].find(a=>safe(l,x,z,a,true))??l.open
      }
      pose(l)
      l.hit=hit(l.x,l.z,width,thick,0,2.95,'smooth',{noGrip:true,sweepRadius:2.6})
      pose(l)
    }
    const ys=approach.flat().map(p=>p[1]-floor)
    hit(0,(toe+end)/2,3.3,end-toe,Math.min(...ys)-.25,Math.max(...ys),'roof',
      {stair:true,sampleTop:(x,z)=>offset.y+height(...local(x-offset.x,z-offset.z))})
    hit(0,2.425,13.6,4.25,5.25,5.47,'roof')
    hit(2.97,-11.46,.98,.98,4.41,6.23,'wall',{r:.49})
    hit(-7.53,-.85,1.46,1.46,-2,19,'wall',{r:.73})
  }
  function drawElevation(b,{i,T,parent,box,quad,top}){
    if(i||floor==null)return true
    b.doors.push({...door,y:floor})
    const release=bindVisitSlab(ground,parent,[...at(0,0),Math.cos(yaw),Math.sin(yaw)],
      [[-6.8,6.8,-porch,-rear],[-half,half,-end,-porch]])
    for(let j=0;j<3;j++){
      const [a,b]=approach[j],[d,c]=approach[j+1]
      quad(a,b,c,d,stone)
    }
    const emit=(x,z,w,d,y,t,color)=>{
      const [u,v]=at(x,z)
      box(u,floor+(y+t)/2,v,w,t-y,d,yaw,color)
    }
    for(const p of parts)emit(p.x,p.z,p.w,p.d,p.y,p.t===9?top-floor-.22:p.t,p.color)
    // District owns the roof top. Finish only the soffit and exposed fascia.
    const cap=[[6.8,.3],[-6.8,.3],[-6.8,rear],[6.8,rear]].map(([x,z])=>{
      const [u,v]=at(x,z);return [u,top-.22,v]
    })
    quad(...cap,lime)
    for(let j=0;j<4;j++){
      const a=cap[j],b=cap[(j+1)%4]
      quad(a,b,[b[0],top,b[2]],[a[0],top,a[2]],stone)
    }
    emit(0,2.425,13.6,4.25,5.25,5.47,stone)
    // Alternating voussoirs over the marble portico.
    for(const mid of [-4.32,0,4.32]){
      for(let n=0;n<24;n++){
        const a=n/24,b=(n+1)/24
        const level=t=>3.8+1.45*Math.sqrt(1-(2*t-1)**2)
        const p=(t,h,z)=>{const [x,v]=at(mid+4.32*(t-.5),z);return [x,floor+h,v]}
        const tone=n%2?stone:red
        for(const z of [4.02,4.4])
          quad(p(a,level(a),z),p(b,level(b),z),p(b,5.25,z),p(a,5.25,z),tone)
        quad(p(a,level(a),4.02),p(b,level(b),4.02),p(b,level(b),4.4),p(a,level(a),4.4),tone)
      }
    }
    const root=new T.Group(),cube=new T.BoxGeometry(),materials=new Map()
    const [u,v]=at(0,0)
    root.position.set(u,floor,v);root.rotation.y=yaw;parent.add(root)
    function mesh(host,geo,tint,x,y,z){
      if(!materials.has(tint))materials.set(tint,new T.MeshStandardMaterial(
        tint==='glass'?{color:0x82c1cb,transparent:true,opacity:.28,depthWrite:false,roughness:.14}:{color:tint}))
      const obj=new T.Mesh(geo,materials.get(tint))
      obj.position.set(x,y,z);host.add(obj);return obj
    }
    const covers=G.sys.rainCovers??=new Map()
    covers.set(root,[{x:0,z:-6.475,w:13.6,t:13.55,bottom:-.32,top:top-floor},
      {x:0,z:2.425,w:13.6,t:4.25,bottom:-.32,top:5.47}])
    parent.addEventListener('removed',function dispose(){
      parent.removeEventListener('removed',dispose)
      covers.delete(root);release?.()
      const shapes=new Set()
      root.traverse(obj=>{if(obj.geometry)shapes.add(obj.geometry)})
      for(const geometry of shapes)geometry.dispose()
      for(const material of materials.values())material.dispose()
      for(const l of leaves)if(l.group?.parent===root)l.group=null
    })
    const shaft=new T.CylinderGeometry(.19,.19,3.43,16)
    const collar=new T.CylinderGeometry(.212,.212,.07,16)
    for(const x of [-6.48,-2.16,2.16,6.48]){
      mesh(root,shaft,lime,x,1.785,4.21)
      for(const y of [.035,3.535])mesh(root,collar,gold,x,y,4.21)
    }
    mesh(root,new T.ConeGeometry(.49,1.78,8),wood,2.97,5.30,-11.46)
    mesh(root,new T.SphereGeometry(.087,8,6),gold,2.97,6.23,-11.46)
    for(const p of panes)mesh(root,cube,'glass',p.x,(p.t+p.y)/2,p.z).scale.set(p.w,p.t-p.y,p.d)
    for(const l of leaves){
      const host=l.group=new T.Group()
      host.position.set(l.k*hinge,0,sill);root.add(host)
      mesh(host,cube,wood,-l.k*width/2,1.475,0).scale.set(width,2.95,.08)
      for(const k of sides)for(const y of [.3,1.35,2.62])
        mesh(host,cube,gold,-l.k*width/2,y,k*.045).scale.set(.96,.044,.01)
      for(const k of sides)for(const y of [.51,.80,1.09,1.62,1.91,2.20,2.45])for(const t of [-1,1]){
        const m=mesh(host,cube,gold,-l.k*width/2+t*.19,y,k*.045)
        m.scale.set(.094,.094,.01);m.rotation.z=Math.PI/4
      }
      pose(l)
    }
    const dome=new T.SphereGeometry(1,32,14,0,2*Math.PI,0,Math.PI/2)
    const neck=new T.CylinderGeometry(2.12,2.12,.38,8)
    for(const x of [-4.32,0,4.32]){
      mesh(root,neck,stone,x,5.66,2.425)
      mesh(root,dome,lead,x,5.85,2.425).scale.set(2.07,1.13,2.07)
      emit(x,2.425,.07,.07,6.98,7.36,gold)
    }
    const drum=top-floor
    mesh(root,new T.CylinderGeometry(5.72,5.72,1.28,12),stone,0,drum+.64,-6.475)
    mesh(root,dome,lead,0,drum+1.28,-6.475).scale.set(5.7,4.34,5.7)
    emit(0,-6.475,.12,.12,drum+5.62,drum+6.58,gold)
    for(const [lo,hi,a,b,tint] of [[-2,12,.73,.73,stone],[12,12.68,.73,1.12,lime],
      [12.68,13.5,1.12,1.12,stone],[13.5,16,.55,.55,lime],[16,19,.68,.03,lead]])
      mesh(root,new T.CylinderGeometry(b,a,hi-lo,16),tint,-7.53,(lo+hi)/2,-.85)
    // Suspended brass ring with glass lamps. Keep the centre path clear.
    emit(0,-6.475,.035,.035,3.92,drum-.22,gold)
    for(const k of sides){
      emit(0,-6.475+k*.66,.025,1.32,3.905,3.935,gold)
      emit(k*.66,-6.475,1.32,.025,3.905,3.935,gold)
    }
    mesh(root,new T.TorusGeometry(1.32,.035,6,32),gold,0,3.92,-6.475).rotation.x=Math.PI/2
    const lampGlass=new T.CylinderGeometry(.082,.043,.27,10)
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,x=1.32*Math.cos(a),z=-6.475+1.32*Math.sin(a)
      mesh(root,lampGlass,'glass',x,3.705,z)
      emit(x,z,.064,.064,3.63,3.79,LANTERN)
      emit(x,z,.15,.15,3.84,3.89,gold)
      if(j%4===0){
        const light=new T.PointLight(0xffe4b6,12,8,2)
        light.position.set(x,3.63,z);root.add(light)
      }
    }
    // Match the cap above the final pulpit bay, never a public step.
    const [sx,sz]=at(seatX,seatZ)
    addBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI).scale(new T.Vector3(1.38/2.78,1,1))
      .setPosition(sx,floor,sz),origin,{get inside(){
        const p=G.player?.pos
        if(!p||Math.abs(p.y-origin.y-floor)>.65)return false
        const [x,z]=local(p.x-origin.x,p.z-origin.z)
        return Math.abs(x-seatX)<.95&&z>=seatZ-1.48&&z<=seatZ+.06
      }})
    return true
  }
  return {id,name,entryId,door,plans,approach:9,pitch:-.09,supports,tickEntry,interior,drawElevation,
    splitContact:()=>true,wall(){},roof(){return null},
    walkAt(u,v){if(floor!=null&&supports(u,v))return height(...local(u,v))},
    blockedAt(u,v){return blocked(...local(u,v))},
    mapAt(u,v,y){
      if(floor==null||!Number.isFinite(y)||Math.abs(y+ground(dx,dz)-floor)>1.1)return
      const [x,z]=local(u,v)
      if(Math.abs(x)>5.5||z>sill||z<back||blocked(x,z))return
      return {name,building:id,id:'G',plans,x,z,room:room.name,planAngle:-yaw,obstacles,
        outline:true,partial:true,estimated:true,trainingEligible:false}
    }}
}

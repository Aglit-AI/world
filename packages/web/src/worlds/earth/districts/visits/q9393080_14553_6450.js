// map-ref: Q9393080 秋葉原UDX · 4-14-1 Sotokanda · Akiba Bridge entrance
// https://udx.jp/en/access/ · https://udx.jp/floor-guide/
// https://udx-akibaspace.jp/udxa/wp-content/themes/udxa2026/assets/pdf/access/udx_accessmap.pdf p1
// https://www.gakkai.co.jp/jabts51/doc/udx.pdf p4 · https://offisite.jp/office/41786
// https://www.livex-inc.com/office_and/tokyo/akihabara-udx/
// OpenFreeMap 20261220_080001_pt. 2F approach right of the display.
// Estimated bay, materials and lobby limits. No access beyond the arrival area.
import {C,G} from '../../../../core.js'
import {LANTERN} from '../../../../characters/look/palette.js'
import {handmade} from '../handmade.js'

const id='udx2267',name='秋葉原UDX · Akihabara UDX',entryId=id+'-bridge'
export function apply(data,frame,key,i,j){
  if(i!==14553||j!==6450)return
  const pt=(x,z)=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span]
  function match(low,high,marks){
    const points=marks.map(p=>pt(...p))
    let found
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.lift!==low||h.height!==high||h.rim.length!==1)continue
      const ring=h.rim[0]
      const ids=points.map(([u,v])=>ring.findIndex(([x,z])=>Math.hypot(x-u,z-v)<.38))
      if(ids.includes(-1))continue
      if(found||h.authored||h.protected||h.profile||h.campusArt||h.model||h.edited)return
      found={h,ring,ids}
    }
    return found
  }
  const base=match(4,7,[[878,2546],[790,2538],[816,2260],[904,2269]])
  const front=match(7,27,[[811,2514],[879,2521],[817,2261],[903,2269]])
  if(!base||!front)return
  const {h,ids:[a,b],ring}=front,n=ring.length
  const edge=(a+1)%n===b?a:(b+1)%n===a?b:-1
  if(edge<0)return
  const anchor=base.h.anchor||base.h
  if(h.anchor&&Math.hypot(h.anchor.x-anchor.x,h.anchor.z-anchor.z)>.1)return
  abutment(data,frame,pt,base,anchor)
  Object.assign(h,handmade,{name,anchor:{x:anchor.x,z:anchor.z},shape:'flat',pitched:false,
    campusArt:landing(ring[a],ring[b],edge)})
}

// The two footways meet on the exterior side of the podium. The second
// already crosses its edge. Bind its cross sections, never a second slab.
function abutment(data,frame,pt,podium,anchor){
  const joint=pt(804,2542),outer=pt(819,2568),inner=pt(801,2536)
  const [p,q]=podium.ids.map(i=>podium.ring[i])
  const len=Math.hypot(p[0]-q[0],p[1]-q[1])
  const distance=([x,z])=>((p[0]-q[0])*(z-q[1])-(p[1]-q[1])*(x-q[0]))/len
  if(!(distance(joint)>0&&distance(inner)<0))return
  const near=(a,b)=>a&&Math.hypot(a[0]-b[0],a[1]-b[1])<.15
  const incoming=[],crossing=[]
  for(const cell of data.cells.values())for(const seg of cell.roads){
    const route=seg[7]
    if(!route?.bridge||route.layer!==1||route.kind!=='footway'||seg[4]!==2.3)continue
    const path=route.path
    if(near(path[0],joint)&&near(path[1],inner)&&seg[8]<route.points[1])crossing.push(seg)
    if(near(path.at(-1),joint)&&near(path.at(-2),outer)&&seg[8]>route.points.at(-2))incoming.push(seg)
  }
  if(!incoming.length||!crossing.length||[...incoming,...crossing].some(r=>r.deckFloor))return
  // The outer band (w/2+.26) and the walking surface use the same
  // viaduct.js section. Both extremities of the inner cut must bear.
  const half=crossing[0][4]/2+.26
  if(distance(inner)>-half)return
  const [lat,lon]=frame.coords(anchor.x,anchor.z)
  function support(x,z){
    const real=G.sys.real
    if(near([x,z],outer)||!real?.placeVisitor||!real.marker)return -Infinity
    // Pure coordinate conversion on a private point. marker reports
    // height above ground. Subtraction cancels the district Y origin.
    const point={lat,lon,y:0}
    real.placeVisitor(point)
    const above=real.marker(point.x,point.z,10000).y
    const here=real.marker(point.x+x-anchor.x,point.z+z-anchor.z,10000).y
    const run=Math.max(0,distance([x,z])-distance(joint))
    // renderDeck adds .082 to both the drawn bands and the support.
    // Ease the minimum away from the sill. Never lower a fitted span.
    const target=podium.h.height-.082+.015+here-above-run*.055
    return Number.isFinite(target)?target:-Infinity
  }
  for(const seg of [...incoming,...crossing])seg.deckFloor=support
}

function landing([a,b],[u,v],edge){
  const L=Math.hypot(u-a,v-b),left=-.66*L,right=L+left
  const yaw=Math.atan2(b-v,u-a),c=Math.cos(yaw),s=Math.sin(yaw)
  const X=a-left*c,Z=b+left*s
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const door={x:X,z:Z,normal:yaw,id:entryId,primary:true,length:2.6}
  const room={id:'arrival',kind:'hall',name:'2F · UDX entrance lobby',x:-6,z:-8,w:12,d:8,estimated:true}
  const obstacles=[],hits=[]
  const plan={id:'2',building:id,floorLabel:'2F',y:0,revision:1,estimated:true,partial:true,
    source:'https://udx.jp/floor-guide/',trainingEligible:false,rooms:[room],obstacles,
    features:[{id:entryId,kind:'exit',publicEntry:true,outdoors:true,name:'Akiba Bridge',x:0,z:0,to:[]}],
    doors:[[0,0,2.6,0]],windows:[],stairs:[],lifts:[],screens:[],cuts:[],footprints:[],furniture:[]}
  const plans=[plan],steel='#848f94',ink='#252e36',stone='#474549',cream='#e6dfcf'
  const pieces=[],add=(...piece)=>pieces.push(piece)
  function fixed(x,z,w,d,h,col){
    const bounds=[x,0,z,w,h,d]
    hits.push(bounds)
    if(col)add(x,h/2,z,w,h,d,col)
    if(z>0)return
    obstacles.push(bounds)
    const l=Math.max(-6,x-w/2),r=Math.min(6,x+w/2),t=Math.max(-8,z-d/2),q=Math.min(0,z+d/2)
    if(l<r&&t<q)plan.footprints.push({kind:'partition',points:[[l,t],[r,t],[r,q],[l,q]]})
  }
  // The existing 4–7 m roof supports the approach and lobby. Only thin finishes.
  add(0,.012,-4,12,.024,8,'#a19991')
  for(let i=-5;i<=5;i++)add(i,.026,-4,.014,.004,8,'#716c67')
  for(let i=1;i<8;i++)add(0,.026,-i,12,.004,.014,'#716c67')
  add(0,.033,-.83,3.2,.014,1.38,'#3c4144')
  add(0,.02,0,2.6,.04,.23,steel)
  // West approach bends between the mapped rows of posts. Keep the open
  // landing on the podium roof, clear of the bridge's own deck geometry.
  for(let i=-2;i<=2;i++)add(-10.6,.012,9.26+i*.052,20.6,.024,.029,'#e7b844')
  for(let i=-2;i<=2;i++)add(i*.052,.012,4.68,.029,.024,8.92,'#e7b844')
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)add(i*.08,.014,9.18+j*.08,.043,.028,.043,'#e7b844')
  fixed(0,-7.91,12,.18,5.2,stone)
  for(const k of [-1,1]){
    fixed(k*5.91,-3.97,.18,7.7,5.2,stone)
    fixed(k*3.65,-.12,4.7,.08,3.1)
    for(const x of [1.34,2.86,4.4,5.94])add(k*x,1.55,-.12,.08,3.1,.08,steel)
    for(const h of [.09,1.12,3.02])add(k*3.65,h,-.12,4.7,.075,.086,steel)
    for(let i=0;i<7;i++)add(k*5.806,2.57,-.65-i*1.07,.026,5.08,.038,ink)
  }
  for(let i=-39;i<=39;i++)add(i*.146,2.58,-7.79,.059,5.13,.06,i%3?steel:'#a9aaab')
  add(0,5.22,-2.46,12,.16,11.08,ink)
  for(let i=-22;i<=22;i++)add(i*.26,5.09,-2.46,.082,.1,11.08,steel)
  const lights=[[-2.2,4.98,-4],[2.2,4.98,-4],[0,4.98,1.6]]
  for(const [x,h,z] of lights)add(x,h,z,1.94,.075,.18,LANTERN)
  hits.push([0,5.04,-2.46,12,.26,11.08],[0,3,0,12,2.04,.25])
  add(0,4.02,0,12,2.04,.25,ink)
  add(0,3.14,.16,2.88,.23,.07,steel)
  // Lettering on both the entrance fascia and the ribbed return.
  for(const [y,z] of [[4,.156],[2.38,-7.73]]){
    for(const x of [-1.12,-.64,-.24,.22])add(x,y,z,.08,x===.22?.47:.62,.055,cream)
    add(-.88,y-.27,z,.48,.08,.055,cream)
    for(const k of [-1,1]){
      add(-.01,y+k*.27,z,.46,.08,.055,cream)
      for(let i=-6;i<=6;i++)add(.9+i*.038,y+k*i*.045,z,.084,.084,.055,cream)
    }
  }
  const leaves=[-1,1].map(k=>{
    const bounds=[k*.65,0,0,1.3,3,.08]
    obstacles.push(bounds)
    return {k,bounds}
  })
  const opened=obstacles.slice(0,-2).concat(leaves.map(l=>[1.95*l.k,...l.bounds.slice(1)]))
  // A pair occupies [travel,travel+1.30] in folded local x. At the
  // player's depth, exclude the entire interval of unsafe travel values.
  const stroke=1.3,pocket=4.6
  let activeParent,offset,floor,datum,travel=0,last=0,held=false
  const reviewObstacles=()=>!held&&travel<=stroke&&leaves.every(l=>l.hit&&l.group?.parent)?opened:obstacles
  function motion(mount){
    const player=G.player,p=player?.pos
    if(!offset||!p)return
    const [u,v]=local(p.x-offset.x,p.z-offset.z)
    const x=Math.abs(u),z=Math.abs(v),y=p.y-offset.y-floor
    const near=Math.abs(y)<2.6&&x<(travel?2.85:1.9)&&z<3.1
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    const goal=near?stroke:0
    let next=mount?travel:travel<goal?Math.min(goal,travel+dt*4.2):Math.max(goal,travel-dt*1.8)
    const radius=(player.shape?.r??C.HERO_RADIUS)+.01
    const dz=Math.max(0,z-.04)
    held=false
    if(y<3.05&&y> -C.HERO_HEIGHT&&dz<radius){
      const reach=Math.sqrt(radius*radius-dz*dz)
      const before=x-stroke-reach,after=x+reach
      // Stay on the same side for the whole step, even at maximum dt.
      if(travel<=before)next=Math.min(next,before)
      else if(travel>=after)next=Math.max(next,after)
      else if(mount){
        // No previous moving solid on first registration. A lateral
        // arrival can require the shut pose, a sill arrival the open one.
        // If neither fits, park farther along the 4.70 m fixed sidelight.
        next=after<=stroke?stroke:before>=0?0:Math.min(pocket,after)
      }else{
        // If the player lands or changes form in contact, only retreat.
        next=x<travel+stroke/2?Math.max(travel,next):Math.min(travel,next)
      }
      held=travel<=before?before<stroke:travel<after||after>stroke
    }
    travel=next
    for(const l of leaves)l.bounds[0]=l.k*(.65+travel)
  }
  function tickEntry(){
    motion(false)
    if(!offset)return
    for(const l of leaves){
      const t=l.bounds[0]
      if(l.group)l.group.position.x=t
      const [m,n]=world(t,0)
      if(l.hit)Object.assign(l.hit,{x:m+offset.x,z:n+offset.z})
    }
  }
  return {id,name,door,entryId,approach:7.5,pitch:-.09,edgeHall:true,plans,tickEntry,
    components:[{id:'udx-sliders',glass:true,lightSource:false},...lights.map(([x,h,z],n)=>({
      id:'udx-linear-'+n,glass:false,lightSource:true,light:{kind:'lamp',color:'#ffedd3',
        position:[world(x,z)[0],h,world(x,z)[1]],floorId:'2',control:'always',groupId:id}}))],
    mapAt(m,n,y){
      if(floor==null||!Number.isFinite(y)||Math.abs(y+datum-floor)>1.35)return
      const [x,z]=local(m,n)
      if(z>=0||z< -7.82||Math.abs(x)>5.82)return
      return {id:'2',building:id,name,room:room.name,plans,x,z,planAngle:-yaw,outline:true,
        partial:true,trainingEligible:false,obstacles,reviewObstacles}
    },
    wall(){},roof(){return false},
    splitContact(i,wall){
      if(i!==edge)return false
      wall(a,b,...world(-6,0))
      wall(...world(6,0),u,v)
      return true
    },
    interior(bld,k){
      if(!k.store)return
      activeParent=k.parent;offset=k.offset;floor=bld.base;datum=k.ground(X,Z)
      function hit([x,lo,z,w,h,d],moving=false){
        const [m,n]=world(x,z)
        return k.store.add(k.solid(offset.x+m,offset.z+n,w/2,d/2,yaw,
          offset.y+floor+lo,offset.y+floor+lo+h,'smooth',moving?{noGrip:true,sweepRadius:pocket+.66}:{noGrip:true}))
      }
      for(const bounds of hits)hit(bounds)
      const upper=bld.eave-floor-5.3
      if(upper>0)hit([0,5.3,0,12,upper,.32])
      // Seed both map and solids before the first follow after streaming.
      motion(true)
      for(const l of leaves)l.hit=hit(l.bounds,true)
    },
    drawElevation(bld,{i,box,parent,T,base,top}){
      if(i!==edge)return false
      bld.doors.push({...door,y:base})
      function build(x,h,z,w,t,d,col){
        const [m,n]=world(x,z)
        box(m,base+h,n,w,t,d,yaw,col)
      }
      for(const piece of pieces)build(...piece)
      // Replace one run only. Opaque spandrels bound the glazed entrance.
      const H=top-base
      for(const [l,r] of [[left,-6],[6,right]]){
        build((l+r)/2,2.6,0,r-l,5.2,.32,stone)
        for(let x=l+.45;x<r-.05;x+=.92)build(x,2.6,.17,.038,5.2,.024,steel)
      }
      build((left+right)/2,(H+5.2)/2,0,L,H-5.2,.32,'#526977')
      for(let i=1;i<22;i++)build(left+i*L/22,(H+5.2)/2,.2,.095,H-5.2,.095,steel)
      for(let i=0;i<4;i++)build((left+right)/2,5.45+i*3.6,.2,L,.38,.11,ink)
      const screen=left*.55
      build(screen,9.9,.47,14.5,8.3,.44,ink)
      build(screen,9.9,.703,14.08,7.92,.045,'#304357')
      for(let i=0;i<16;i++)build(screen-6.6+i*.88,8.08+i*.19,.74,.83,1.3,.025,
        ['#508ba1','#80b2be','#b9ddd8','#e0d197'][i%4])
      if(parent!==activeParent)return true
      const root=new T.Group()
      root.rotation.y=yaw;root.position.set(X,base,Z);parent.add(root)
      const geo=new T.BoxGeometry(1,1,1)
      const glass=new T.MeshStandardMaterial({color:0xbadbe2,opacity:.27,transparent:true,
        depthWrite:false,roughness:.19,metalness:.18})
      const trim=new T.MeshStandardMaterial({color:0x69767e,metalness:.5,roughness:.36})
      function mesh(group,x,h,z,w,t,d,mat){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,h,z);m.scale.set(w,t,d);group.add(m)
      }
      for(const l of leaves){
        mesh(root,l.k*3.65,1.55,-.12,4.7,3.1,.026,glass)
        const group=new T.Group()
        root.add(group);group.position.x=l.bounds[0]
        l.group=group
        mesh(group,0,1.5,0,1.22,2.84,.028,glass)
        for(const k of [-1,1]){
          mesh(group,.63*k,1.5,0,.04,3,.08,trim)
          mesh(group,0,1.5+1.46*k,0,1.22,.08,.08,trim)
        }
        mesh(group,0,1.12,0,1.22,.06,.04,trim)
      }
      {
        for(const pos of lights){
          const lamp=new T.PointLight(0xffedd3,24,8,2)
          lamp.position.set(...pos);root.add(lamp)
        }
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,[{x:0,z:-2.46,w:12,t:11.08,bottom:-.22,top:5.3}])
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          covers.delete(root)
          for(const l of leaves)if(l.group?.parent===root){l.group=null;l.hit=null}
          for(const m of root.children)if(m.isLight)m.dispose?.()
        })
      }
      geo.addEventListener('dispose',()=>{glass.dispose();trim.dispose()})
      return true
    }}
}

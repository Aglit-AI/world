// map-ref: thrive-warriors-plaza
// Golden State Shop (OSM Warriors Shop 9247776174). 2026-12-28 partial.
// https://sfocii.org/files/2026-06/Item%202%20-%20Arena%20Entertainment%20Zone.pdf#page=17
// https://commissions.sfplanning.org/cpcpackets/2014-002701OFA.pdf#page=96
// Site context and North Tower only. No surveyed fit-out or entry node.
// https://www.shawmut.com/project/fanatics-warriors-shop (court wood, pendants, curved soffit)
// https://www.yanimade.com/chase-center-team-store-1 (open glass entrance)
// https://www.chasecenter.com/vendor/golden-state-shop/ (racks and concrete)
// https://www.qsys.com/resource-files/casestudies/q_cs_warriorsshop.pdf
// OpenFreeMap 20261220_080001_pt z14 2621/6333, five corners in metres
// from the shop POI. Also decoded 2622/6333: same part, centre west of seam.
// 4 m is tile rendering height only. Door station, swing, display boundaries,
// finishes and fixtures estimated. Other level and link unregistered. Keep
// sfMissionBay's arena, seating, towers, adjacent podium and plaza intact.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
const id='thrive-warriors',name='Golden State Shop · Warriors Shop'
const blue='#123663',yellow='#ffc43d',black='#202631',white='#eeeae3'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const [cx,cz]=frame.position(37.76855,-122.38792)
  const marks=[[-9,-18.64],[9.86,-20.06],[11.27,-4.48],[1.36,1.18],[-7.14,7.32]]
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered||b.residence||
      b.rim.length!==1||b.rim[0].length!==5||Math.hypot(b.x-cx,b.z-cz)>23)continue
    const ring=b.rim[0]
    const ix=marks.map(([a,d])=>ring.findIndex(([x,z])=>Math.hypot(x-cx-a,z-cz-d)<.85))
    if(ix.every((n,k)=>n>=0&&n===(ix[0]+k)%5))matches.push([b,ix[3]])
  }
  if(matches.length!==1)return
  const [b,edge]=matches[0],ring=b.rim[0]
  const [u,v]=ring[edge],[a,d]=ring[(edge+1)%5],len=Math.hypot(u-a,v-d)
  const c=(u-a)/len,s=(d-v)/len,angle=Math.atan2(s,c)
  const ox=u-3.8*c,oz=v+3.8*s
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={x:ox,z:oz,normal:angle,length:2.2,primary:true,side:'Thrive City'}
  const room={id:'sales',name:'Plaza sales floor',kind:'room',x:-2.9,z:-5.5,w:6.5,d:5.5}
  const inRoom=(x,z)=>x>=room.x&&x<=3.6&&z>=room.z&&z<=0
  const inShell=(x,z)=>{
    let yes=false
    for(let k=0,m=4;k<5;m=k++){
      const [p,q]=ring[k],[r,t]=ring[m]
      if((q>z)!==(t>z)&&x<p+(z-q)*(r-p)/(t-q))yes=!yes
    }
    return yes
  }
  if(![-2.89,3.59].every(x=>inShell(...world(x,-5.49))))return
  const plan={building:id,id:'P',floorLabel:'Plaza',revision:1,y:0,estimated:true,partial:true,
    source:'https://www.shawmut.com/project/fanatics-warriors-shop',
    rooms:[room],doors:[[0,0,2.2,0]],windows:[],footprints:[],furniture:[],
    features:[{id:id+'-plaza',name:'Thrive City',x:0,z:0,kind:'exit',outdoors:true,publicEntry:true,to:[]}]}
  const plans=[plan],pieces=[],panes=[],blocks=[],lights=[],obstacles=[]
  const box=(x,y,z,w,h,t,color,yaw=0)=>pieces.push({x,y,z,w,h,t,color,yaw})
  function contact(x,z,w,t,h,kind='partition'){
    blocks.push({x,z,w,t,h})
    const l=Math.max(-2.9,x-w/2),r=Math.min(3.6,x+w/2)
    const f=Math.min(0,z+t/2),g=Math.max(-5.5,z-t/2)
    if(l>=r||f<=g)return
    obstacles.push([(l+r)/2,0,(f+g)/2,r-l,h,f-g])
    plan.footprints.push({kind,points:[[l,g],[r,g],[r,f],[l,f]]})
  }
  const ends=[3.8-len,3.8]
  for(const k of [-1,1]){
    const end=k<0?ends[0]:ends[1],w=Math.abs(end)-1.1,x=(end+1.1*k)/2
    contact(x,0,w,.11,3.05)
    const n=Math.ceil(w/1.55)
    for(let j=0;j<n;j++){
      const at=k*(1.1+(j+.5)*w/n)
      panes.push([at,1.55,0,w/n-.055,2.92])
      box(at+k*(w/n)/2,1.55,0,.055,3,.11,black)
    }
    const l=Math.max(x-w/2,-2.9),r=Math.min(x+w/2,3.6)
    plan.windows.push([(l+r)/2,0,r-l,0])
    box(x,.045,0,w,.09,.13,black)
    box(1.1*k,1.52,0,.065,3.04,.14,black)
  }
  panes.push([0,2.81,0,2.12,.4])
  box(0,2.575,0,2.2,.07,.13,black)
  const mid=(ends[0]+ends[1])/2
  box(mid,3.46,0,len,1,.2,blue)
  box(mid,3.01,.11,len,.055,.045,yellow)
  // Public slice stops at perimeter display walls. No implied back rooms.
  for(const [x,z,w,t] of [[-2.9,-2.75,.12,5.5],[3.6,-2.75,.12,5.5],[.35,-5.5,6.5,.12]]){
    box(x,1.82,z,w,3.64,t,blue)
    contact(x,z,w,t,3.64)
  }
  box((ends[0]-2.96)/2,-.065,-.2,-2.96-ends[0],.13,.4,black)
  for(let j=0;j<3;j++){
    const x=-3.55-j
    box(x,1.58,-.28,.76,1.15,.07,[white,yellow,blue][j])
    for(const k of [-1,1])box(x+k*.27,2.25,-.28,.18,.23,.07,[white,yellow,blue][j])
  }
  // Glazed display return on the short side beyond the sales slice.
  box((ends[0]-2.96)/2,1.55,-.41,-2.96-ends[0],3.1,.09,black)
  box(.35,3.65,-2.75,6.5,.12,5.5,white)
  box(.35,-.073,-2.75,6.5,.14,5.5,'#908e87')
  for(let n=0;n<16;n++){
    const z=-1.5-(n+.5)*.25,cut=(n%3)*.45
    for(const [l,r] of [[-2.9,-1+cut],[-1+cut,1.25+cut],[1.25+cut,3.6]])
      box((l+r)/2,-.002,z,r-l-.007,.004,.244,['#b77b48','#d6a568','#c68c53'][(n+Math.round(r*4)+9)%3])
  }
  // Freestanding jersey rails. Keep a continuous aisle to the cap display.
  for(const x of [-1.93,2.48]){
    contact(x,-2.94,1.04,2.05,1.68,'furniture')
    box(x,.09,-2.94,1.04,.18,2.05,black)
    for(const z of [-3.9,-1.98])box(x,.88,z,.045,1.57,.045,black)
    box(x,1.64,-2.94,.05,.05,1.98,black)
    for(let n=0;n<11;n++){
      const z=-3.8+n*.17,color=[yellow,blue,white][(n+(x<0?0:1))%3]
      box(x,1.04,z,.58,.88,.089,color)
      for(const k of [-1,1])box(x+k*.21,1.5,z,.13,.19,.089,color)
      box(x,.69,z,.59,.045,.094,black)
    }
  }
  contact(.35,-5.2,6.3,.51,2.35,'furniture')
  for(let n=0;n<4;n++){
    const y=.55+.49*n
    box(.35,y,-5.21,6.28,.05,.46,white)
    for(let j=0;j<12;j++){
      const x=-2.4+j*.5
      box(x,y+.12,-5.18,.26,.18,.23,[yellow,black,white][(j+n)%3])
      box(x,y+.044,-5,.27,.033,.16,blue)
    }
  }
  for(let n=-8;n<=8;n++){
    const t=n*.14
    box(.35+2.82*Math.sin(t),3.32,-3.5+2.82*Math.cos(t),.407,.3,.27,white,t)
  }
  for(const x of [-1.75,.35,2.45])for(const z of [-1.7,-4.1]){
    lights.push([x,2.88,z])
    box(x,3.31,z,.025,.58,.025,black)
    box(x,2.99,z,.32,.19,.32,black)
  }
  const leaves=[-1,1].map(k=>({k,x:k*.55,z:0,turn:0}))
  let floor,ground,origin,last=0,swing=0
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
    if(dt<.003)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const open=Math.abs(x)<2.35&&Math.abs(z)<3.5&&Math.abs(p.y-origin.y-floor)<2
    swing=Math.min(Math.PI/2,Math.max(0,swing+(open?1:-1)*dt*3.8))
    for(const leaf of leaves){
      const {k,group,hit}=leaf
      leaf.turn=k*swing
      leaf.x=k*(1.1-.55*Math.cos(swing))
      leaf.z=.55*Math.sin(swing)
      if(group)group.rotation.y=leaf.turn
      if(hit){
        const [px,pz]=world(leaf.x,leaf.z)
        hit.x=origin.x+px;hit.z=origin.z+pz
        hit.c=Math.cos(angle+leaf.turn);hit.s=Math.sin(angle+leaf.turn)
      }
    }
  }

  const art={id,entryId:id+'-entry',door,approach:5,pitch:-.1,
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:id+'-pendant-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'P',color:'#fff1da',control:'always',groupId:id}}))],
    tickEntry:update,
    splitContact(n){return n===edge},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>28||Math.abs(z)>28)return false
      update()
      if(blocks.some(q=>Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.t/2))return true
      for(const q of leaves){
        const X=x-q.x,Z=z-q.z,C=Math.cos(q.turn),S=Math.sin(q.turn)
        if(Math.abs(X*C-Z*S)<.55&&Math.abs(X*S+Z*C)<.035)return true
      }
      return !inRoom(x,z)&&inShell(px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>6||Math.abs(z)>8)return
      update()
      if(inRoom(x,z))return floor
      if(z>0&&z<=4&&Math.abs(x)<=2.4)return floor+(ground(px,pz)-floor)*z/4
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-floor
      if(!inRoom(x,z)||z>=0||feet<-.42||feet>3.48)return
      update()
      // Access raster accepts only axial boxes. Trace each leaf in short
      // slices instead of filling the entire swept quadrant.
      const moving=[]
      for(const q of leaves){
        const C=Math.cos(q.turn),S=Math.sin(q.turn)
        for(let j=0;j<10;j++){
          const a=(j-4.5)*.11
          moving.push([q.x+a*C,0,q.z-a*S,.11*C+.064*Math.abs(S),2.54,.11*Math.abs(S)+.064*C])
        }
      }
      return {name,plans,id:'P',room:room.name,x,z,planAngle:-angle,outline:true,obstacles:obstacles.concat(moving)}
    },
    interior(host,kit){
      ground=kit.ground;origin=kit.offset;floor=host.base+.085
      const {store,solid}=kit
      if(!store||!origin)return
      const y=origin.y+floor
      function add(x,z,w,t,lo,hi,kind,more){
        const [X,Z]=world(x,z)
        return store.add(solid(origin.x+X,origin.z+Z,w/2,t/2,angle,y+lo,y+hi,kind,more))
      }
      add(.35,-2.75,6.5,5.5,-.16,0,'floor')
      add(0,0,2.2,.12,2.54,3.91,'smooth',{noGrip:true})
      for(const q of blocks)add(q.x,q.z,q.w,q.t,0,q.h,'smooth',{noGrip:true})
      for(const q of leaves)q.hit=add(q.x,q.z,1.1,.064,0,2.54,'smooth',{noGrip:true,sweepRadius:2.4})
    },
    wall(host,{x,z,u,v,base,wall,quad}){
      quad([x,base-.45,z],[x,wall,z],[u,wall,v],[u,base-.45,v],black)
    },
    drawElevation(host,kit){
      const {i,T,parent,signs,quad}=kit
      const base=floor??host.base+.085
      if(i!==edge){
        const {x,z,u,v,l}=kit
        kit.box((x+u)/2,host.base+1.77,(z+v)/2,l,4.4,.09,-Math.atan2(v-z,u-x),'#4b5862')
        return true
      }
      host.doors.push({...door,y:base})
      signs.push({name:'WARRIORS SHOP',theme:{tint:blue},plate:true,eave:base+3.88,
        front:{nx:s,nz:c,a:ox+.13*s,c:oz+.13*c,l:6.25}})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        kit.box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      if(ground){
        const corner=(x,z)=>{
          const [u,v]=world(x,z)
          return [u,base+(ground(u,v)-base)*z/4,v]
        }
        for(let i=-2;i<2;i++)for(let j=0;j<8;j++){
          const x=i*1.2,z=j*.5
          quad(corner(x,z),corner(x,z+.5),corner(x+1.2,z+.5),corner(x+1.2,z),(i+j)%2?'#bdbcb6':'#c8c7c1')
        }
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=angle
      parent.add(root)
      const cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xb3d6e9,roughness:.14,transparent:true,opacity:.22,depthWrite:false})
      const metal=new T.MeshStandardMaterial({color:0x465264,metalness:.42})
      const lamp=new T.MeshStandardMaterial({color:0xffeed3,emissive:0xffe9c7,emissiveIntensity:1.7})
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        glass.dispose();metal.dispose();lamp.dispose()
      })
      function mesh(parent,mat,x,y,z,w,h,t){
        const m=new T.Mesh(cube,mat)
        m.scale.set(w,h,t);m.position.set(x,y,z)
        m.userData.glass=mat===glass;m.userData.lightSource=mat===lamp
        parent.add(m)
        return m
      }
      for(const [x,y,z,w,h] of panes)mesh(root,glass,x,y,z,w,h,.023)
      for(const q of leaves){
        const g=q.group=new T.Group(),k=q.k
        g.position.x=k*1.1;g.rotation.y=q.turn;root.add(g)
        mesh(g,glass,-k*.55,1.27,0,1.04,2.42,.025).onBeforeRender=update
        for(const x of [.017,1.083])mesh(g,metal,-k*x,1.27,0,.034,2.54,.064)
        for(const y of [.035,2.505])mesh(g,metal,-k*.55,y,0,1.06,.07,.064)
        for(const side of [-1,1])mesh(g,metal,-k*.95,1.2,side*.044,.035,.65,.065)
      }
      lights.forEach(([x,y,z],n)=>{
        mesh(root,lamp,x,y,z,.29,.025,.29).name=id+'-pendant-'+n
        if(n===2||n===3){
          const light=new T.PointLight(0xffeedb,12,5.6,2)
          light.position.set(x,y-.06,z);root.add(light)
        }
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',
    pitched:false,unknown:false,colour:black,tile:'#666e7b'})
}

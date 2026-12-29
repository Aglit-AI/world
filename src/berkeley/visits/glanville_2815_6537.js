// Beckman Institute 74, Glanville Courtyard. Not the round auditorium.
// https://beckmaninstitute.caltech.edu/public-space
// https://beckmaninstitute.caltech.edu/courtyard-repair-and-renovation
// https://magazine.caltech.edu/post/fountain-of-knowledge
import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {round} from '../../climb/solids.js'

const parcel=[[3828,1071],[3721,1071],[3722,926],[3828,927]]
const garden=[[3799,983],[3790,974],[3760,974],[3751,982],[3751,1016],[3759,1024],[3791,1024],[3799,1016]]
const id='caltech-glanville',title='Beckman Institute · Glanville Courtyard'
const work={name:'The Snub Cube',type:'fountain',material:'Granite',place:title,
  tags:['Caltech','Pasadena','Harry Gray','Bill Schaefer','Glanville'],credits:[],
  hint:'Follow the covered path into the center of the courtyard.',
  fact:'Harry Gray and Bill Schaefer chose the snub cube because it reminded them of ferritin, a protein that stores iron. Water follows the stone over 32 triangles and six squares.',
  center:[34.13919937,-118.12672198],view:[34.13919937,-118.12676489],
  pose:[[-4.6,1.64,1.05],[0,.92,0],42],pitch:-.13,radius:2.02,status:'draft',trainingEligible:false}

function within(r,x,z){
  let yes=false
  for(let i=0;i<r.length;i++){
    const [a,b]=r[i],[u,v]=r[(i+1)%r.length]
    if((z>b)!==(z>v)&&x<a+(z-b)*(u-a)/(v-b))yes=!yes
  }
  return yes
}

export function apply(data,frame,key,i,j){
  if(i!==2815||j!==6537)return
  const unit=frame.span/4096
  const world=([a,b])=>[(i-frame.ox)*frame.span+a*unit,(j-frame.oz)*frame.span+b*unit]
  const outer=parcel.map(world),inner=garden.map(world)
  const matches=(r,t)=>r?.length===t.length&&t.every(([a,b])=>r.some(([x,z])=>Math.hypot(x-a,z-b)<.09))
  const found=[...data.cells.values()].flatMap(q=>q.houses).filter(h=>matches(h.rim[0],outer))
  if(found.length!==1)return
  const h=found[0]
  if(h.part||h.tiered||h.model||h.authored||h.protected||h.campusArt||h.profile||h.lift||
    h.rim.length!==2||!matches(h.rim[1],inner))return
  const [cx,cz]=world([3775,999]),R=24*unit,eastHalf=3.05,head=4.12
  // BI March 19 2026, sheets 3–4. Only the central two west patio bays.
  // Align the column rows to the surveyed axial strips and the west return.
  const pitch=106.5*unit*65.5/636
  const westHalf=pitch-.33
  const widthAt=x=>x<0?westHalf:eastHalf
  const posts=[-53.5*unit+.65,-R-2.53]
  const table={x:-R-5.75,z:-westHalf+1.05}
  const chairs=[-1,1].map(side=>({x:table.x+side*1.04,z:table.z,side}))
  const fixtures=[...posts.map(x=>[x,0,.42,.48]),[table.x,table.z,.45,.45],
    ...chairs.map(q=>[q.x,q.z,.30,.30])]
  const west=(z)=>outer[1][0]+(z-outer[1][1])*(outer[2][0]-outer[1][0])/(outer[2][1]-outer[1][1])-cx
  const east=outer[3][0]-cx
  const span=z=>west(cz+z)
  const court=(x,z)=>within(inner,x+cx,z+cz)
  const path=(x,z)=>Math.abs(z)<=widthAt(x)&&x>=span(z)-4&&x<=east+3
  const owned=(x,z)=>within(outer,x,z)
  // BI 2026 Town Hall pp3-4, paired east stair blocks. Institute public
  // space photo WeilaiYu-11. Room extent, rise and hardware inferred.
  const sill=-14,entry=20.1,clear=1.04,rise=.60,landing=-11.8,toe=-4.3
  const keyDoor=id+'-east-patio-north-sill'
  const annex=(x,z)=>x>=15&&x<=25&&z>=-20&&z<=-eastHalf
  const room=(x,z)=>x>15.16&&x<24.84&&z> -19.84&&z<sill
  const seatX=19,seatZ=-19.20
  const fitments=[[seatX,seatZ,2.08,.60],[23.65,-17.3,1.24,.74]]
  const plan={id:'1',building:id,revision:1,floorLabel:'First floor',y:0,
    frame:{origin:work.center,axes:'east,south',unit:'m'},estimated:true,trainingEligible:false,
    rooms:[{name:'East lobby',kind:'room',x:15.16,z:-19.84,w:9.68,d:5.84}],
    doors:[[entry,sill,2*clear,0]],doorIds:[keyDoor],links:[],windows:[],
    furniture:fitments,features:[{id:keyDoor,kind:'exit',name:'East Patio',x:entry,z:sill,
      publicEntry:true,outdoors:true,to:[]}]}
  const grade=(x,z)=>{
    if(z<=landing)return rise
    if(x<=17.3)return Math.max(0,rise*(toe-z)/(toe-landing))
    if(x>=18.5&&x<=21.7&&z<landing+1.52)
      return rise-.15*Math.floor((z-landing)/.38)
    return 0
  }
  let mounted
  const old=data.mask.paving,fit=data.treeFits
  data.mask.paving=(x,z)=>owned(x,z)||path(x-cx,z-cz)||!!old?.(x,z)
  data.treeFits=(x,z,r=0)=>!(x>=cx+15-r&&x<=cx+25+r&&z>=cz-20-r&&z<=cz-eastHalf+r)&&!(Math.abs(z-cz)<widthAt(x-cx)+r&&x>=cx+span(0)-4-r&&x<=cx+east+3+r)&&
    Math.hypot(x-cx,z-cz)>6+r&&(!fit||fit(x,z,r))
  ;(data.artFootprints??=[]).push(owned)
  let ground,Y
  const anchor=[cx+entry,cz+sill]
  const art={id,door:{x:anchor[0],z:anchor[1]},art:{id:id+'-snub-cube',work,x:cx,z:cz,
    radius:work.radius,view:world([3767,999])},
    entryId:keyDoor,
    tickEntry(x,z){mounted?.advance(x-cx,z-cz)},
    mapAt(x,z,h){
      if(!mounted||Math.abs(h+ground(...anchor)-Y-rise)>1.15||!room(x-cx,z-cz))return
      return {id:'1',name:'Beckman Institute',room:'East lobby',x:x-cx,z:z-cz,plans:mounted.plans}
    },
    outdoorTitleAt(X,Z,y){
      if(Y!=null&&Math.abs(y-Y)<1.7&&X-cx< -R&&X-cx>span(Z-cz)&&Math.abs(Z-cz)<westHalf)
        return 'Beckman Institute · West Patio'
      if(Y!=null&&Math.abs(y-Y)<1.7&&court(X-cx,Z-cz))return title
    },
    walkAt(X,Z){
      if(Y==null)return
      const x=X-cx,z=Z-cz
      if(annex(x,z))return Y+grade(x,z)
      if(path(x,z))return height(x,z)
      if(court(x,z))return Y
    },
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz
      if(mounted&&x>=14.5&&x<=25.5&&z>=-20.5&&z<=-eastHalf+.5)
        return mounted.blocked(x,z)
      if(Math.hypot(x,z)<2.34)return true
      if(fixtures.some(([u,v,w,d])=>Math.hypot(Math.max(0,Math.abs(x-u)-w),Math.max(0,Math.abs(z-v)-d))<.4))return true
      if(court(x,z))return false
      if(path(x,z)&&Math.abs(z)<widthAt(x)-.45)return false
      return owned(X,Z)
    },
    interior:build,wall(){}
  }
  function height(x,z){
    const w=span(z)
    if(x>=w&&x<=east)return Y
    const edge=x<w?w-4:east+3
    const t=Math.min(1,Math.abs(x-(x<w?w:east))/(x<w?4:3))
    return Y+(ground(cx+edge,cz+z)+.025-Y)*t
  }
  function facade(ring,indices){
    function opening(i){
      if(!indices.includes(i))return
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
      const half=widthAt(x-cx)
      const lo=(cz-z-Math.sign(v-z)*half)/(v-z),hi=(cz-z+Math.sign(v-z)*half)/(v-z)
      return [lo,hi].map(t=>[x+(u-x)*t,z+(v-z)*t])
    }
    return {
      splitContact(i,wall){
        const gap=opening(i)
        if(!gap)return false
        wall(...ring[i],...gap[0]);wall(...gap[1],...ring[(i+1)%ring.length])
        return true
      },
      drawElevation(b,{i,x,z,u,v,l,base,top,box,T,parent}){
        const gap=opening(i),yaw=-Math.atan2(v-z,u-x),dx=(u-x)/l,dz=(v-z)/l
        const floor=Y??base+.08
        const bar=(a,d,lo,hi,w,tint)=>{
          if(d>a&&hi>lo)box(x+dx*(a+d)/2,(lo+hi)/2,z+dz*(a+d)/2,d-a,hi-lo,w,yaw,tint)
        }
        const plaster='#e2c8a3',trim='#f2e1c8',dark='#534a41',bands=[]
        const limit=gap?Math.hypot(gap[0][0]-x,gap[0][1]-z):l
        const far=gap?Math.hypot(gap[1][0]-x,gap[1][1]-z):l
        const ranges=gap?[[0,limit],[far,l]]:[[0,l]]
        const high=top-.52,deck=floor+head
        for(const [a,d] of ranges){
          bar(a,d,floor-3,floor+.64,.4,plaster)
          const bays=Math.max(1,Math.round((d-a)/3.18)),pitch=(d-a)/bays
          for(let j=0;j<bays;j++){
            const p=a+j*pitch,q=p+pitch,w=Math.min(.5,pitch*.24)
            bar(p,p+w,floor+.64,deck,.44,trim);bar(q-w,q,floor+.64,deck,.44,trim)
            bar(p+w,q-w,floor+3.33,deck,.34,plaster)
            bands.push([p+w,q-w,floor+.64,floor+3.33])
          }
        }
        bar(0,l,deck,deck+.39,.52,trim)
        const count=Math.max(1,Math.round(l/3.22)),pitch=l/count
        for(let k=0;k<3;k++){
          const step=(high-deck-.39)/3,y=deck+.39+k*step
          bar(0,l,y,y+.55,.31,plaster);bar(0,l,y+step-.52,y+step,.36,plaster)
          for(let j=0;j<count;j++){
            const a=j*pitch,w=pitch*.21
            bar(a,a+w,y+.55,y+step-.52,.32,plaster)
            bar(a+pitch-w,a+pitch,y+.55,y+step-.52,.32,plaster)
            bands.push([a+w,a+pitch-w,y+.55,y+step-.52])
          }
        }
        bar(0,l,high,top,.53,trim)
        bar(0,l,top-.16,top,.69,'#a55a3f')
        const g=new T.PlaneGeometry(),m=new T.MeshStandardMaterial({color:'#70969a',
          transparent:true,opacity:.48,roughness:.24,side:T.DoubleSide,depthWrite:false})
        const mesh=new T.InstancedMesh(g,m,bands.length),pose=new T.Object3D()
        mesh.name='Beckman Institute · recessed glazing'
        mesh.userData.components=bands.map(([a,d,bottom,cap],n)=>{
          const middle=(a+d)/2
          pose.rotation.y=yaw;pose.position.set(x+middle*dx,(bottom+cap)/2,z+middle*dz)
          pose.scale.set(d-a,cap-bottom,1);pose.updateMatrix();mesh.setMatrixAt(n,pose.matrix)
          for(const p of [a,middle,d])bar(p-.036,p+.036,bottom,cap,.15,dark)
          bar(a,d,cap-.44,cap-.38,.16,dark)
          return {id:id+(ring===inner?'/court/':'/outer/')+i+'/'+n,glass:true,lightSource:false}
        })
        mesh.addEventListener('dispose',()=>{g.dispose();m.dispose()});parent.add(mesh)
        return true
      }}
  }
  Object.assign(art,facade(outer,[1,3]),{innerRingArt:facade(inner,[3,7])})
  Object.assign(h,handmade,{name:'Beckman Institute',anchor:art.door,campusArt:art,
    rim:[outer,inner],shape:'flat',pitched:false,unknown:false,levels:4,height:15})


  function build(b,kit){
    const {T,parent,offset,store,solid,box}=kit
    ground=kit.ground
    Y=ground(...world([3708,999]))+.08
    art.art.viewBase=Y
    const root=new T.Group()
    root.position.set(cx,Y,cz);root.name=title;parent.add(root)
    const resources=new Set()
    function mesh(g,m,key){
      const obj=new T.Mesh(g,m)
      resources.add(g);resources.add(m)
      obj.name=key;obj.userData={id:id+'/'+key,glass:false,lightSource:false}
      root.add(obj);return obj
    }
    const rain=G.sys.rainCovers??=new Map(),covers=[]
    rain.set(root,covers)
    const release=bindVisitSlab(ground,parent,[cx,cz,1,0],
      [[span(westHalf)-3.93,-R,-westHalf,westHalf],[R,east+2.97,-eastHalf,eastHalf]])
    const courtRelease=bindVisitSlab(ground,parent,[cx,cz,1,0],[[-R,R,-16*unit,16*unit]])
    root.addEventListener('dispose',()=>{
      courtRelease?.();release?.();rain.delete(root);for(const v of resources)v.dispose()
    })
    const X=cx+(offset?.x||0),Z=cz+(offset?.z||0),H=Y+(offset?.y||0)
    // Use the same geometry for the canopy supports, furniture and contacts.
    const block=(x,z,w,h,d)=>store?.add(solid(X+x,Z+z,w/2,d/2,0,H,H+h,'smooth',{noGrip:true}))
    const piece=(x,y,z,w,h,d,color)=>box(cx+x,Y+y,cz+z,w,h,d,0,color)
    for(const x of posts){
      piece(x,.23,0,.84,.46,.96,'#a87456')
      piece(x,head/2,0,.66,head-.92,.78,'#e1c4a1')
      piece(x,head-.31,0,.80,.30,.92,'#f1dbb7')
      piece(x,head-.08,0,.98,.16,1.12,'#bf956a')
      block(x,0,.84,head,.96)
    }
    // Historic movable patio setting. No claim of current chair positions.
    const iron='#364d43',wood='#a5754d'
    piece(table.x,.75,table.z,.90,.065,.90,wood)
    piece(table.x,.36,table.z,.10,.72,.10,iron)
    piece(table.x,.045,table.z,.56,.09,.56,iron)
    block(table.x,table.z,.90,.783,.90)
    for(const {x,z,side} of chairs){
      for(const a of [-1,1])for(const b of [-1,1])
        piece(x+.215*a,.21,z+.21*b,.04,.42,.04,iron)
      for(let i=-2;i<=2;i++)piece(x,.444,z+i*.11,.56,.06,.102,wood)
      for(const a of [-1,1])piece(x+side*.25,.68,z+a*.228,.035,.53,.04,iron)
      for(let j=0;j<3;j++)piece(x+side*.25,.68+.103*j,z,.05,.084,.49,wood)
      block(x,z,.60,.95,.6)
      const seat=new T.Matrix4().makeRotationY(-side*Math.PI/2)
        .scale(new T.Vector3(.56/2.78,.514/.52,1)).setPosition(cx+x,Y,cz+z)
      addBench(parent,seat,offset)
    }
    const paved=[],uv=[],light=[],lamps=[]
    for(const side of [-1,1]){
      const half=widthAt(side),end=side<0?span(0):east
      const x=(end+side*R)/2,w=Math.abs(end)-R
      covers.push({x,z:0,w,t:2*half,bottom:-.4,top:head+.25})
      box(cx+x,Y+head+.1,cz,w,.20,2*half,0,'#f2dfbf')
      store?.add(solid(X+x,Z,w/2,half,0,H+head,H+head+.2,'smooth',{noGrip:true}))
      for(const j of [-1,1]){
        if(side===1&&j===-1){
          for(const [a,b] of [[R,15],[25,east]]){
            piece((a+b)/2,head/2,-half-.10,b-a,head,.2,'#d8bd98')
            block((a+b)/2,-half-.10,b-a,head,.2)
          }
          continue
        }
        const z=j*(half+.10)
        box(cx+x,Y+head/2,cz+z,w,head,.20,0,'#d8bd98')
        box(cx+x,Y+.21,cz+j*half,w,.42,.08,0,'#986a54')
        store?.add(solid(X+x,Z+z,w/2,.14,0,H-.45,H+head,'smooth',{noGrip:true}))
      }
      for(const k of [-1,0,1]){
        const u=x+k*w*.29
        box(cx+u,Y+head-.10,cz,.21,.2,2*half,0,'#8b634a')
        lamps.push(u)
      }
    }
    // One north-side recess in the east covered patio. Leave both axial
    // arches and the complete water court untouched.
    {
      const bars=[],trim='#775843',sand='#dec6a5',bronze='#493a31'
      const obstacle=(x,z,w,d,lo,hi,paint)=>{
        piece(x,(lo+hi)/2,z,w,hi-lo,d,paint)
        bars.push([x,z,w/2,d/2])
        store?.add(solid(X+x,Z+z,w/2,d/2,0,H+lo,H+hi,'smooth',{noGrip:true}))
      }
      const cut=bindVisitSlab(ground,parent,[cx,cz,1,0],[[15,25,eastHalf,20]])
      const slab=(a,b,c,d,h,color)=>{
        piece((a+b)/2,h-.11,(c+d)/2,b-a,.22,d-c,color)
        store?.add(solid(X+(a+b)/2,Z+(c+d)/2,(b-a)/2,(d-c)/2,0,H+h-.22,H+h,'smooth',{stair:true,noGrip:true}))
      }
      slab(15,25,-20,landing,rise,'#d7b994')
      piece(20,.19,landing-.04,10,.38,.08,'#b89172')
      slab(15,17.3,toe,-eastHalf,0,'#c99571')
      slab(17.3,18.5,landing,-eastHalf,0,'#bc8866')
      slab(21.7,25,landing,-eastHalf,0,'#bc8866')
      slab(18.5,21.7,landing+1.52,-eastHalf,0,'#c99571')
      for(let i=0;i<4;i++){
        const h=rise-i*.15
        slab(18.5,21.7,landing+i*.38,landing+(i+1)*.38,h,i%2?sand:'#d2b291')
        if(h>.22)piece(entry,(h-.22)/2,landing+(i+.5)*.38,3.2,h-.22,.38,trim)
      }
      const run=toe-landing,mid=(toe+landing)/2
      const incline=new T.MeshLambertMaterial({color:'#c9a17d'})
      const slope=mesh(new T.BoxGeometry(2.30,.16,Math.hypot(run,rise)),incline,'east-ramp')
      slope.rotation.x=Math.atan2(rise,run)
      slope.position.set(16.15,rise/2-.08*Math.cos(slope.rotation.x),mid-.08*Math.sin(slope.rotation.x))
      store?.add(solid(X+16.15,Z+mid,1.15,run/2,0,H+rise-.16,H+rise,'smooth',
        {tilt:-rise,thick:.16,noGrip:true,stair:true}))
      for(const x of [15.08,24.92])obstacle(x,-(20+eastHalf)/2,.16,20-eastHalf,0,head,sand)
      obstacle(20,-19.92,9.68,.16,rise,head,sand)
      for(const [a,b] of [[15.16,entry-clear],[entry+clear,24.84]])
        obstacle((a+b)/2,sill,b-a,.18,rise,head,sand)
      piece(entry,rise+2.65,sill,clear*2,.46,.18,trim)
      piece(entry,(head+rise+2.88)/2,sill,clear*2,head-rise-2.88,.18,sand)
      store?.add(solid(X+entry,Z+sill,clear,.09,0,H+rise+2.42,H+head,'wall',{noGrip:true,crossbar:true}))
      piece(20,head+.1,-(20+eastHalf)/2,10,.20,20-eastHalf,'#f2dfbf')
      store?.add(solid(X+20,Z-(20+eastHalf)/2,5,(20-eastHalf)/2,0,H+head,H+head+.2,'smooth',{noGrip:true}))
      covers.push({x:20,z:-(20+eastHalf)/2,w:10,t:20-eastHalf,bottom:-.4,top:head+.2})
      for(const [a,b] of [[17.3,18.5],[21.7,24.84]])
        obstacle((a+b)/2,landing,b-a,.08,0,rise+.94,trim)
      for(const x of [18.52,21.68])obstacle(x,landing+.76,.065,1.52,0,1.48,bronze)
      for(const x of [15.32,17.24]){
        const rail=mesh(new T.BoxGeometry(.055,.07,Math.hypot(run,rise)),
          new T.MeshLambertMaterial({color:bronze}),'ramp-rail-'+x)
        rail.position.set(x,.93+rise/2,mid);rail.rotation.x=slope.rotation.x
        for(let i=0;i<=5;i++)piece(x,.45+rise*(1-i/5),landing+i*run/5,.045,.90,.045,bronze)
        bars.push([x,mid,.035,run/2])
        store?.add(solid(X+x,Z+mid,.035,run/2,0,H,H+rise+.97,'smooth',{tilt:-rise,thick:1,noGrip:true}))
      }
      // Board joints and wall trim stop at the opening.
      for(let k=0;k<10;k++)piece(15.65+k*.96,2.23,-19.825,.044,3.26,.03,trim)
      for(let k=0;k<6;k++)piece(20,rise+.002,-14.5-k*.96,9.68,.004,.012,'#a98f76')
      obstacle(seatX,seatZ,2.08,.60,rise,rise+.48,wood)
      obstacle(seatX,seatZ-.26,2.08,.08,rise+.48,rise+.94,iron)
      for(let k=0;k<4;k++)piece(seatX,rise+.55+.098*k,seatZ-.202,2,.075,.036,wood)
      obstacle(23.65,-17.3,1.24,.74,rise,rise+.84,trim)
      piece(23.65,rise+.865,-17.3,1.29,.05,.78,sand)
      for(let i=0;i<3;i++)piece(23.28+i*.36,rise+.902,-17.3,.29,.024,.42,['#877354','#5b7471','#b09165'][i])
      const access={get inside(){
        const p=G.player?.pos
        return !!p&&Math.abs(p.y-H-rise)<.32&&Math.abs(p.x-X-seatX)<1.24&&
          p.z-Z>=seatZ-.02&&p.z-Z<=seatZ+1.50
      }}
      if(offset)addBench(parent,new T.Matrix4().makeScale(2.08/2.78,1,1)
        .setPosition(cx+seatX,Y+rise,cz+seatZ),offset,access)
      for(const x of [18,22]){
        const lamp=mesh(new T.CylinderGeometry(.19,.19,.08,12),
          new T.MeshLambertMaterial({color:'#fff1d0',emissive:'#edca91'}),'east-lamp-'+x)
        lamp.position.set(x,head-.045,-16.8);lamp.userData.lightSource=true
        const light=new T.PointLight(0xffe1af,4,5.5,2)
        light.position.set(x,head-.18,-16.8);light.userData.lightSource=true;root.add(light)
      }
    
      const glass=new T.MeshStandardMaterial({color:'#91afb6',transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false})
      const frameMat=new T.MeshLambertMaterial({color:bronze})
      const leaves=[-1,1].map(side=>{
        const g=new T.Group();root.add(g)
        const part=(u,v,w,h,mat,key)=>{
          const o=mesh(new T.BoxGeometry(w,h,.06),mat,'east-door-'+side+'-'+key)
          o.position.set(u,v,0);o.userData.glass=mat===glass;g.add(o)
        }
        part(0,1.21,.92,2.26,glass,'pane')
        for(const k of [-1,1]){
          part(k*.49,1.21,.06,2.42,frameMat,'post'+k)
          part(0,1.21+k*1.17,.92,.08,frameMat,'rail'+k)
        }
        return {side,g}
      })
      // Recess the sliding tracks behind solid returns so a walker
      // cannot stand in the parking pocket on either side of the wall.
      const plane=sill-.15
      for(const sign of [-1,1]){
        const x=entry+sign*1.675
        obstacle(x,plane-.13,1.15,.12,rise,rise+2.46,trim)
        obstacle(entry+sign*2.2,plane,.10,.14,rise,rise+2.46,trim)
        piece(x,rise+2.46,plane,1.15,.06,.15,trim)
      }
      let open=mounted?.open??0,last=performance.now()
      const near=(x,z,h)=>h> -1.65&&h<2.42&&Math.abs(x-entry)<2.75&&Math.abs(z-plane)<2.1
      const p=G.player?.pos
      if(p&&near(p.x-X,p.z-Z,p.y-H-rise)){
        // Centerline occupants require an open pair. Keep a clear
        // pocket clear on remount if the player is beside the jamb.
        const dx=Math.abs(p.x-X-entry),dz=Math.abs(p.z-Z-plane)
        if(dz>=.45||dx<1.45)open=1
        else if(Math.abs(dx-(.52+1.07*open))<.94)open=0
      }
      function sync(){
        for(const l of leaves){
          l.x=entry+l.side*(.52+open*1.07)
          l.g.position.set(l.x,rise,plane)
          if(l.hit)l.hit.x=X+l.x
          else if(store)l.hit=store.add(solid(X+l.x,Z+plane,.52,.03,0,H+rise,H+rise+2.42,'smooth',{noGrip:true,sweepRadius:2.3}))
        }
      }
      sync()
      const state={plans:[plan],get open(){return open},
        advance(x,z){
          const now=performance.now(),delta=Math.min(.18,(now-last)/380);last=now
          const h=(G.player?.pos?.y??-Infinity)-H-rise
          const aim=near(x,z,h)?1:0
          if(aim===open)return
          const next=open+Math.sign(aim-open)*Math.min(delta,Math.abs(aim-open))
          // Also protect the pocket while opening. Ignore motion away.
          if(h> -1.65&&h<2.42&&Math.abs(z-plane)<.45&&leaves.some(l=>{
            const to=entry+l.side*(.52+next*1.07)
            return Math.abs(x-to)<.94&&Math.abs(x-to)<=Math.abs(x-l.x)
          }))return
          open=next;sync()
        },
        blocked(x,z){
          if(x<15||x>25||z< -20)return true
          if(leaves.some(l=>Math.abs(x-l.x)<.92&&Math.abs(z-plane)<.43))return true
          return bars.some(([u,v,w,d])=>Math.hypot(Math.max(0,Math.abs(x-u)-w),Math.max(0,Math.abs(z-v)-d))<.4)
        }}
      mounted=state
      b.doors.push({x:cx+entry,z:cz+sill,y:Y+rise,normal:0,length:2*clear,
        id:keyDoor,primary:true,glazedEntry:true,thresholdDepth:.18})
      root.addEventListener('dispose',()=>{cut?.();if(mounted===state)mounted=null})
    }
    const lens=new T.CylinderGeometry(.155,.155,.08,16)
    const glow=new T.MeshLambertMaterial({color:'#fff0c8',emissive:'#ffe3a4'})
    lamps.forEach((x,i)=>{
      const o=mesh(lens,glow,'patio-lens-'+i);o.position.set(x,head-.24,0);o.userData.lightSource=true
    })
    // Cut to the octagonal water court. Fan triangles and the covered walks
    // use coincident edges. Exterior grade converges to the existing path.
    function vertex(x,z){
      const y=height(x,z)-Y
      paved.push(x,y,z);uv.push(x,z)
      const f=lamps.reduce((a,u)=>a+.25/(1+.32*((u-x)**2+z*z)),0)
      light.push(.80+f,.79+.88*f,.76+.67*f)
    }
    function triangle(a,b,c){
      if((b[0]-a[0])*(c[1]-a[1])>(c[0]-a[0])*(b[1]-a[1]))[b,c]=[c,b]
      vertex(...a);vertex(...b);vertex(...c)
    }
    const rim=inner.map(([x,z])=>[x-cx,z-cz])
    for(let i=0;i<rim.length;i++)triangle([0,0],rim[i],rim[(i+1)%rim.length])
    for(const side of [-1,1]){
      const half=widthAt(side),end=side===1?east:span(0),toe=end+(side===1?3:-4)
      for(let n=0;n<22;n++){
        const t=k=>k<=10?R*side+(end-R*side)*k/10:end+(toe-end)*(k-10)/12
        const x=t(n),u=t(n+1)
        for(let j=0;j<8;j++){
          const a=half*(j/4-1),b=a+half/4
          triangle([x,a],[u,a],[x,b]);triangle([x,b],[u,a],[u,b])
        }
      }
    }
    const plaza=new T.BufferGeometry()
    for(const [key,items,size] of [['position',paved,3],['uv',uv,2],['color',light,3]])
      plaza.setAttribute(key,new T.Float32BufferAttribute(items,size))
    plaza.computeVertexNormals()
    const surface=new T.MeshLambertMaterial({vertexColors:true})
    surface.customProgramCacheKey=()=>id+'-west-paving-v2'
    surface.onBeforeCompile=shader=>{
      shader.uniforms.glanvilleWest={value:-R}
      shader.vertexShader='varying vec2 courtUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncourtUV=uv;')
      shader.fragmentShader='uniform float glanvilleWest; varying vec2 courtUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 tile=courtUV/0.61;
        if(courtUV.x < glanvilleWest){
          tile=vec2(courtUV.x*.54,courtUV.y*1.85);
        }
        vec2 joint=abs(fract(tile+.5)-.5);
        vec2 aa=fwidth(tile)+.0001;
        vec2 edge=smoothstep(vec2(.006),vec2(.006)+aa,joint);
        float ring=abs(length(courtUV)-2.58);
        vec3 stone=mix(vec3(.68,.41,.25),vec3(.94,.84,.67),smoothstep(.18,.21,ring));
        if(courtUV.x < glanvilleWest && abs(courtUV.y)<.46)
          stone=vec3(.63,.36,.21);
        float grain=fract(sin(dot(floor(tile),vec2(19.83,33.07)))*149.3);
        diffuseColor.rgb*=stone*(.94+.06*grain)*(.83+.17*min(edge.x,edge.y));`)
    }
    mesh(plaza,surface,'paving')
    if(store){
      store.add(solid(X,Z,16*unit,25*unit,0,H-.27,H,'roof'))
      store.add(solid(X,Z,R,16*unit,0,H-.27,H,'roof'))
      for(const side of [-1,1]){
        const half=widthAt(side),toe=side<0?span(0)-4:east+3
        const lo=Math.min(H,height(toe,0)+offset.y),hi=Math.max(H,height(toe,0)+offset.y)
        store.add(solid(X+(toe+side*R)/2,Z,(Math.abs(toe)-R)/2,half,0,lo-.35,hi+.3,'roof',
          {sampleTop:(x,z)=>offset.y+height(x-X,z-Z)}))
      }
    }
    // Four-lobed rim. Preserve the native water polygon and its center.
    const profile=(r)=>{
      const path=new T.Shape()
      for(let n=0;n<=128;n++){
        const a=n*Math.PI/64,d=r+.22*Math.cos(4*a)
        path[n?'lineTo':'moveTo'](d*Math.cos(a),d*Math.sin(a))
      }
      path.closePath();return path
    }
    const stone=new T.MeshStandardMaterial({color:'#a88468',roughness:.78})
    const rimShape=profile(1.84);rimShape.holes.push(profile(1.59))
    const basin=mesh(new T.ExtrudeGeometry(rimShape,{depth:.38,bevelSize:.035,bevelThickness:.028,bevelSegments:2}),stone,'quatrefoil')
    basin.rotation.x=-Math.PI/2
    const water=mesh(new T.ShapeGeometry(profile(1.6)),new T.MeshStandardMaterial({
      color:'#497f80',roughness:.16,metalness:.22}),'water')
    water.rotation.x=-Math.PI/2;water.position.y=.303
    store?.add(round(X,Z,2.06,H-.1,H+.41,'thing'))
    store?.add(round(X,Z,.79,H+.30,H+1.98,'thing'))
    mesh(new T.CylinderGeometry(.48,.6,.34,16),stone,'stone foot').position.y=.46
    // Proper rotations of (1,t,1/t), t^3=t^2+t+1. Each square is a
    // single plane with two triangles and no false diagonal grout line.
    const points=[[-0.54368901,-0.29559774,-1],[-0.29559774,-1,-0.54368901],[-1,-0.54368901,-0.29559774],[-0.54368901,-1,0.29559774],[-1,-0.29559774,0.54368901],[-0.29559774,-0.54368901,1],[-0.54368901,1,-0.29559774],[-1,0.29559774,-0.54368901],[-0.29559774,0.54368901,-1],[-0.54368901,0.29559774,1],[-0.29559774,1,0.54368901],[-1,0.54368901,0.29559774],[0.54368901,-1,-0.29559774],[1,-0.29559774,-0.54368901],[0.29559774,-0.54368901,-1],[0.54368901,-0.29559774,1],[0.29559774,-1,0.54368901],[1,-0.54368901,0.29559774],[0.54368901,0.29559774,-1],[0.29559774,1,-0.54368901],[1,0.54368901,-0.29559774],[0.54368901,1,0.29559774],[1,0.29559774,0.54368901],[0.29559774,0.54368901,1]]
    const faces=[[0,1,2],[0,14,1],[0,2,7],[0,7,8],[0,8,18,14],[1,3,2],[1,12,16,3],[1,14,12],[2,3,4],[2,4,11,7],[3,5,4],[3,16,5],[4,5,9],[4,9,11],[5,15,23,9],[5,16,15],[6,8,7],[6,7,11],[6,19,8],[6,11,10],[6,10,21,19],[8,19,18],[9,10,11],[9,23,10],[10,23,21],[12,14,13],[12,13,17],[12,17,16],[13,14,18],[13,20,22,17],[13,18,20],[15,16,17],[15,17,22],[15,22,23],[18,19,20],[19,21,20],[20,21,22],[21,23,22]]
    const xyz=[],tones=[]
    for(const [n,f] of faces.entries()){
      const color=new T.Color(['#514a45','#615347','#514e48','#494949'][n%4])
      for(let i=1;i<f.length-1;i++)for(const k of [f[0],f[i],f[i+1]]){
        xyz.push(...points[k]);tones.push(color.r,color.g,color.b)
      }
    }
    const granite=new T.BufferGeometry()
    granite.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    granite.setAttribute('color',new T.Float32BufferAttribute(tones,3))
    granite.computeVertexNormals()
    const body=mesh(granite,new T.MeshStandardMaterial({vertexColors:true,roughness:.19,metalness:.16}),'wet granite')
    body.scale.setScalar(.68);body.position.y=1.30
    mesh(new T.SphereGeometry(.085,12,8),water.material,'spring').position.y=1.98
  }
}

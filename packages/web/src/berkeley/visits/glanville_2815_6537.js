// Beckman Institute 74, Glanville Courtyard. Not the round auditorium.
// https://beckmaninstitute.caltech.edu/public-space
// https://beckmaninstitute.caltech.edu/courtyard-repair-and-renovation
// https://magazine.caltech.edu/post/fountain-of-knowledge
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {installLifts,liftMounts} from '../libraryLifts.js'
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {round} from '../../mechanics/climb/solids.js'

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
  const [cx,cz]=world([3775,999]),R=24*unit,eastHalf=4.30,head=4.12
  // BI March 19 2026, sheets 3–4. Only the central two west patio bays.
  // Align the column rows to the surveyed axial strips and the west return.
  const pitch=106.5*unit*65.5/636
  const westHalf=pitch-.33
  const widthAt=x=>x<0?westHalf:eastHalf
  // BI Town Hall 19 March 2026 p4, Murphy east arcade and Yu patio.
  // Two central bays only. Retain the fitted ramp toe and upper landing.
  const eastPosts=[R+2.53,53*unit-.47]
  const posts=[-53.5*unit+.65,-R-2.53,...eastPosts]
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
  const sill=-14,entry=20.1,clear=1.04,rise=.60,landing=-11.8,toe=-eastHalf
  const keyDoor=id+'-east-patio-north-sill'
  // Beckman Institute 131. Ground floor confirmed, fit and offsets inferred.
  // https://www.caltech.edu/campus-life-events/calendar/caltech-jpl-archival-exhibition
  const back=-31.6,pass=-19.92,turn=21.7,gallery=-23,doorX=19.5
  const galleryKey=id+'-131',passKey=id+'-lobby-passage'
  const annex=(x,z)=>x>=15&&x<=25&&z>=back&&z<=-eastHalf
  const room=(x,z)=>x>15.16&&x<24.84&&z>back+.16&&z<sill
  // https://library.caltech.edu/about/accessibility/archives
  // Northeast lift and east B215 documented. Fit, sections and furniture inferred.
  const liftId=id+'-ne-lift',lx=22.55,front=-32.25,lower=-7.6,low=rise+lower
  const mounts=liftMounts(),suite=-6
  const shaft=(x,z)=>Math.abs(x-lx)<=1.5&&z<front&&z>=front-2.55
  const link=(x,z)=>Math.abs(x-lx)<=1.5&&z>=front&&z<=back+.16
  const basement=(x,z)=>x>=15&&x<=25&&z>=front&&z<=5&&(z>=suite||x>=20.05)
  const seatX=19,seatZ=-19.20
  const fitments=[[seatX,seatZ,2.08,.60],[23.65,-17.3,1.24,.74]]
  const displayX=[16.36,23.64],displayZ=-27.36,restZ=back+.82
  fitments.push([20,restZ,2.08,.6],...displayX.map(x=>[x,displayZ,1.14,3.12]))
  const plan={id:'1',building:id,revision:4,floorLabel:'First floor',y:0,
    frame:{origin:work.center,axes:'east,south',unit:'m'},estimated:true,trainingEligible:false,
    rooms:[{name:'East lobby',kind:'room',x:15.16,z:-19.84,w:9.68,d:5.84},
      {name:'East passage',kind:'hall',x:15.16,z:gallery+.08,w:9.68,d:pass-gallery-.16},
      {name:'Beckman Room · 131',kind:'room',x:15.16,z:back+.16,w:9.68,d:gallery-back-.24}],
    doors:[[entry,sill,2*clear,0],[turn,pass,2*clear,0],[doorX,gallery,2*clear,0]],
    doorIds:[keyDoor,passKey,galleryKey],links:[],windows:[],
    furniture:fitments,features:[{id:keyDoor,kind:'exit',name:'East Patio',x:entry,z:sill,
      publicEntry:true,outdoors:true,to:[]}]}
  const reading={...plan,id:'B2',floorLabel:'Subbasement',y:lower,
    rooms:[{name:'East corridor',kind:'hall',x:20.21,z:front,w:4.63,d:suite-front-.08},
      {name:'Archives reading room · B215',kind:'room',x:15.16,z:suite+.08,w:9.68,d:4.84-suite-.08}],
    doors:[[lx,suite,2*clear,0]],doorIds:[id+'-b215'],features:[],links:[],windows:[],
    furniture:[...[17.55,21.1].flatMap(x=>[[x,.6,2.36,1.14],[x,-.69,.58,.56]]),
      ...Array.from({length:4},(_,n)=>[16.45+n*2.18,4.54,2.04,.56])]}
  // https://beckmaninstitute.caltech.edu/facilities/biological-imaging-facility
  // B133 basement confirmed. NE intermediate stop, circulation and fit inferred.
  const middle=lower/2,midDeck=rise+middle,divider=-24,endB1=-14
  const onB1=(x,z)=>x>=15&&x<=25&&z>=front&&z<=endB1
  const levelAt=y=>y<middle*1.5?reading:y<middle*.5?imaging:plan
  const imaging={...plan,id:'B1',floorLabel:'Basement',y:middle,
    rooms:[{name:'Northeast lift lobby',kind:'hall',x:15.16,z:front,w:9.68,d:divider-front-.08},
      {name:'Biological Imaging Facility · B133',kind:'room',x:15.16,z:divider+.08,w:9.68,d:endB1-divider-.24}],
    doors:[[lx,divider,2*clear,0]],doorIds:[id+'-b133'],links:[],windows:[],features:[],
    furniture:[[18.05,-31.33,2.24,.58],[17.16,-22.91,1.52,.58],
      [18.87,-18.62,4.86,.89],[18.87,-14.65,5.20,.76]]}
  const plans=[plan,imaging,reading]
  plan.doors.push([lx,back+.08,2.4,0]);plan.doorIds.push(id+'-north-landing')
  plan.rooms.push({name:'Northeast landing',kind:'hall',x:lx-1.5,z:front,w:3,d:back+.16-front})
  for(const f of plans){
    f.doors.push([lx,front,1.56,0]);f.doorIds.push(liftId+'-'+f.id)
    f.features.push({kind:'lift',name:'Northeast elevator',id:liftId,connectionId:liftId,
      x:lx,z:front,liftDir:1,shaftClear:true,to:plans.filter(other=>other!==f).map(other=>other.id)})
  }
  const grade=(x,z)=>{
    if(z<=landing)return rise
    if(x<=17.3)return Math.max(0,rise*(toe-z)/(toe-landing))
    if(x>=18.5&&x<=21.7&&z<landing+1.52)
      return rise-.15*Math.floor((z-landing)/.38)
    return 0
  }
  let mounted
  const feet=()=>mounted?.feet()??0
  const old=data.mask.paving,fit=data.treeFits
  data.mask.paving=(x,z)=>owned(x,z)||path(x-cx,z-cz)||!!old?.(x,z)
  data.treeFits=(x,z,r=0)=>!(Math.abs(x-cx-lx)<=1.5+r&&z>=cz+front-2.55-r&&z<=cz+back+r)&&!(x>=cx+15-r&&x<=cx+25+r&&z>=cz+back-r&&z<=cz-eastHalf+r)&&!(Math.abs(z-cz)<widthAt(x-cx)+r&&x>=cx+span(0)-4-r&&x<=cx+east+3+r)&&
    Math.hypot(x-cx,z-cz)>6+r&&(!fit||fit(x,z,r))
  ;(data.artFootprints??=[]).push(owned)
  let ground,Y
  const anchor=[cx+entry,cz+sill]
  const art={id,door:{x:anchor[0],z:anchor[1]},art:{id:id+'-snub-cube',work,x:cx,z:cz,
    radius:work.radius,view:world([3767,999])},
    entryId:keyDoor,
    tickEntry(x,z){mounted?.advance(x-cx,z-cz)},
    mapAt(X,Z,h){
      if(!mounted)return
      const x=X-cx,z=Z-cz,y=h+ground(...anchor)-Y-rise
      const riding=mounted.car?.ridingFrom(x,z)
      const f=riding??levelAt(y)
      const cabin=shaft(x,z)
      if(!riding&&Math.abs(y-f.y)>1.5)return
      if(!cabin&&!(f===imaging?onB1(x,z):f===reading?basement(x,z):room(x,z)||link(x,z)))return
      const label=cabin?'Northeast elevator':f===imaging?imaging.rooms[z<divider?0:1].name:f===reading?reading.rooms[z<suite?0:1].name:
        plan.rooms[z<=back+.16?3:z<gallery?2:z<pass?1:0].name
      return {building:id,id:f.id,name:'Beckman Institute',room:label,x,z,plans,
        liftStops:()=>mounted?.car?.stops()??[]}
    },
    outdoorTitleAt(X,Z,y){
      if(Y!=null&&Math.abs(y-Y)<1.7&&X-cx>R&&X-cx<east&&Math.abs(Z-cz)<eastHalf)
        return 'Beckman Institute · East Patio'
      if(Y!=null&&Math.abs(y-Y)<1.7&&X-cx< -R&&X-cx>span(Z-cz)&&Math.abs(Z-cz)<westHalf)
        return 'Beckman Institute · West Patio'
      if(Y!=null&&Math.abs(y-Y)<1.7&&court(X-cx,Z-cz))return title
    },
    walkAt(X,Z){
      if(Y==null)return
      const x=X-cx,z=Z-cz
      const y=feet()
      if(shaft(x,z)){
        const h=mounted?.car?.surface(x,z,undefined,y)
        return Number.isFinite(h)?Y+rise+h:undefined
      }
      if(levelAt(y)===imaging)return onB1(x,z)?Y+midDeck:undefined
      if(levelAt(y)===reading)return basement(x,z)?Y+low:undefined
      if(link(x,z))return Y+rise
      if(annex(x,z))return Y+grade(x,z)
      if(path(x,z))return height(x,z)
      if(court(x,z))return Y
    },
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz
      if(mounted&&(shaft(x,z)||link(x,z)||onB1(x,z)&&levelAt(feet())===imaging||basement(x,z)&&levelAt(feet())===reading))
        return mounted.blocked(x,z)
      if(mounted&&x>=14.5&&x<=25.5&&z>=back-.5&&z<=-eastHalf+.5)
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
    return Y+(ground(cx+edge,cz+z)+(x<w?0:.025)-Y)*t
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
      resources.add(m)
      obj.name=key;obj.userData={id:id+'/'+key,glass:false,lightSource:false}
      root.add(obj);return obj
    }
    const rain=G.sys.rainCovers??=new Map(),covers=[]
    let state
    function publish(){
      rain.set(root,covers)
      mounted=state
    }
    const release=bindVisitSlab(ground,parent,[cx,cz,1,0],
      [[span(westHalf)-3.93,-R,-westHalf,westHalf],[R,east+2.97,-eastHalf,eastHalf]])
    const courtRelease=bindVisitSlab(ground,parent,[cx,cz,1,0],[[-R,R,-16*unit,16*unit]])
    parent.addEventListener('removed',function retire(){
      parent.removeEventListener('added',publish)
      parent.removeEventListener('removed',retire)
      if(mounted===state)mounted=undefined
      // streets.disposeGroup owns ordinary mesh geometry.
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
    // Cream spandrels over the two through aisles. The material and
    // section are fitted. No door or indoor marker at an open arch.
    const spring=2.43,spanZ=eastHalf-.39,depth=.56
    const soffit=t=>spring+1.28*Math.sqrt(Math.max(0,1-(2*t-1)**2))
    const stucco=new T.MeshLambertMaterial({color:'#e8caa6'})
    const arch=new T.Shape()
    arch.moveTo(0,head)
    for(let k=0;k<=24;k++)arch.lineTo(spanZ*k/24,soffit(k/24))
    arch.lineTo(spanZ,head);arch.closePath()
    const archProfile=new T.ExtrudeGeometry(arch,{depth,bevelEnabled:false,steps:1})
    for(const x of eastPosts)for(const z of [-eastHalf,.39]){
      const panel=mesh(archProfile,stucco,'east-arch-'+x+'-'+z)
      panel.rotation.y=-Math.PI/2
      panel.position.set(x+depth/2,0,z)
      for(let k=0;k<12;k++){
        const lo=Math.min(soffit(k/12),soffit((k+1)/12))
        store?.add(solid(X+x,Z+z+(k+.5)*spanZ/12,depth/2,spanZ/24,0,
          H+lo,H+head,'smooth',{crossbar:true,noGrip:true}))
      }
    }
    // Marta Murphy east elevation. Clinging foliage on the street face
    // of the center pier and arch brows only. No taxon or sighting implied.
    {
      const pos=[],colors=[],indices=[],tint=new T.Color()
      let seed=7409
      const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
      const front=eastPosts[1]
      function point(x,y,z,col){
        pos.push(front+x,y,z);tint.set(col);colors.push(tint.r,tint.g,tint.b)
      }
      function spray(n,at){
        for(let i=0;i<n;i++){
          const [x,y,z]=at((i+rand())/n),[u,v,w]=at(Math.min(1,(i+1.5)/n))
          let k=pos.length/3
          const dy=Math.abs(w-z)>Math.abs(v-y) ? .005 : 0,dz=dy ? 0 : .005
          point(x,y-dy,z-dz,'#554a33');point(x,y+dy,z+dz,'#554a33')
          point(u,v+dy,w+dz,'#685335');point(u,v-dy,w-dz,'#685335')
          indices.push(k,k+1,k+2,k,k+2,k+3)
          const t=(i%2?1:-1)*(.35+rand()*1.9),l=.058+rand()*.065
          const a=l*Math.cos(t),b=l*Math.sin(t),h=.014+rand()*.035
          const hue=['#2b4b28','#44613a','#577343','#365831'][i%4]
          k=pos.length/3
          point(x,y,z,hue)
          for(const [f,r] of [[.23,.31],[.65,.34],[1,0],[.65,-.34],[.23,-.31]])
            point(x+f*h,y+f*a-r*b,z+f*b+r*a,hue)
          point(x+h*.86,y+.55*a,z+.55*b,'#607a46')
          for(let j=0;j<6;j++)indices.push(k+j,k+(j+1)%6,k+6)
        }
      }
      for(let j=0;j<14;j++)spray(64,t=>{
        const y=.07+t*(head-.21)
        const dx=y<.46 ? .42 : y<head-.46 ? .33 : y<head-.16 ? .40 : .49
        return [dx+.012+rand()*.02,y,(j-6.5)*.042+.052*Math.sin(11*t+j)]
      })
      for(const side of [-1,1])for(let j=0;j<6;j++)spray(60,t=>{
        const z=.39+spanZ*t
        return [depth/2+.012+rand()*.027,head-.135-j*.031+.048*Math.sin(16*t+j),side*z]
      })
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      g.setIndex(indices);g.computeVertexNormals()
      const foliage=mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'east-pier-creeper')
      foliage.userData.trainingEligible=false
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
        const u=x+k*w*(side===1 ? .22 : .29)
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
      const cut=bindVisitSlab(ground,parent,[cx,cz,1,0],[[15,25,eastHalf,-back]])
      const slab=(a,b,c,d,h,color)=>{
        piece((a+b)/2,h-.11,(c+d)/2,b-a,.22,d-c,color)
        store?.add(solid(X+(a+b)/2,Z+(c+d)/2,(b-a)/2,(d-c)/2,0,H+h-.22,H+h,'smooth',{stair:true,noGrip:true}))
      }
      slab(15,25,back,landing,rise,'#d7b994')
      piece(20,.19,landing-.04,10,.38,.08,'#b89172')
      // Ramp toe meets the widened patio directly, without a filler slab.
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
      for(const x of [15.08,24.92])obstacle(x,(back-eastHalf)/2,.16,-back-eastHalf,0,head,sand)
      // Keep a full-height reveal between 131 and the landing.
      for(const [a,b] of [[15.16,lx-1.2],[lx+1.2,24.84]])
        obstacle((a+b)/2,back+.08,b-a,.16,rise,head,sand)
      slab(lx-1.5,lx+1.5,front,back,rise,trim)
      for(const side of [-1,1])obstacle(lx+side*1.42,(front+back)/2,.16,back-front,rise,head,sand)
      piece(lx,head+.1,(front+back)/2,3,.2,back-front,trim)
      covers.push({x:lx,z:front-1.275,w:3,t:2.55,bottom:low-.2,top:head+.2},
        {x:lx,z:(front+back)/2,w:3,t:back-front,bottom:-.2,top:head+.2})
      // Landing header stays clear of the sliding gate and trim.
      piece(lx,head+.1,front-1.275,3,.2,2.55,trim)
      store?.add(solid(X+lx,Z+front-1.275,1.5,1.275,0,H+head,H+head+.2,'smooth',{noGrip:true}))
      store?.add(solid(X+lx,Z+(front+back)/2,1.5,(back-front)/2,0,H+head,H+head+.2,'smooth',{noGrip:true}))
      const landingCut=bindVisitSlab(ground,parent,[cx,cz,1,0],[[lx-1.5,lx+1.5,-back,2.55-front]])
      parent.addEventListener('removed',()=>landingCut?.())
      function partition(u,v){
        for(const [a,b] of [[15.16,u-clear],[u+clear,24.84]]){
          obstacle((a+b)/2,v,b-a,.16,rise,head,sand)
          piece((a+b)/2,rise+.08,v,b-a,.16,.19,trim)
        }
        piece(u,(rise+2.42+head)/2,v,2*clear,head-rise-2.42,.16,trim)
        store?.add(solid(X+u,Z+v,clear,.08,0,H+rise+2.42,H+head,'wall',{noGrip:true,crossbar:true}))
        piece(u,rise+.002,v,2*clear,.004,.23,bronze)
      }
      partition(turn,pass)
      partition(doorX,gallery)
      for(let i=0;i<12;i++)piece(20,rise+.001,back+.5+i*.96,9.66,.002,.011,'#997b60')
      for(const x of [16.5,23.5])piece(x,rise+.002,(gallery+pass)/2,.09,.004,2.88,trim)
      for(const [a,b] of [[15.16,entry-clear],[entry+clear,24.84]])
        obstacle((a+b)/2,sill,b-a,.18,rise,head,sand)
      piece(entry,rise+2.65,sill,clear*2,.46,.18,trim)
      piece(entry,(head+rise+2.88)/2,sill,clear*2,head-rise-2.88,.18,sand)
      store?.add(solid(X+entry,Z+sill,clear,.09,0,H+rise+2.42,H+head,'wall',{noGrip:true,crossbar:true}))
      piece(20,head+.1,(back-eastHalf)/2,10,.20,-back-eastHalf,'#f2dfbf')
      store?.add(solid(X+20,Z+(back-eastHalf)/2,5,(-back-eastHalf)/2,0,H+head,H+head+.2,'smooth',{noGrip:true}))
      covers.push({x:20,z:(back-eastHalf)/2,w:10,t:-back-eastHalf,bottom:-.4,top:head+.2})
      for(const [a,b] of [[17.3,18.5],[21.7,24.84]])
        obstacle((a+b)/2,landing,b-a,.08,0,rise+.94,trim)
      // East stair. Fit the rail to the four existing tread noses.
      // Post spacing and profile inferred from the adjacent patio hardware.
      const metal=new T.MeshLambertMaterial({color:bronze})
      for(const x of [18.52,21.68]){
        const depth=.38,drop=.15,first=landing+depth-.04,last=first+3*depth
        const rail=mesh(new T.BoxGeometry(.065,.066,3*Math.hypot(depth,drop)),metal,'stair-rail-'+x)
        rail.rotation.x=Math.atan2(drop,depth)
        rail.position.set(x,rise+.93-1.5*drop,(first+last)/2)
        for(let j=0;j<4;j++)
          piece(x,rise-j*drop+.46,first+j*depth,.045,.92,.045,bronze)
        // Both flanking paths are at H. Keep the native swept box path
        // and use the high end of each interval to bound the handrail.
        const start=first-.023,end=last+.023,count=12
        for(let i=0;i<count;i++){
          const lo=start+(end-start)*i/count,hi=start+(end-start)*(i+1)/count
          const z=(lo+hi)/2,half=(hi-lo)/2
          const top=rise+.966-Math.max(0,lo-first)*drop/depth
          bars.push([x,z,.0325,half])
          store?.add(solid(X+x,Z+z,.0325,half,0,H,H+top,'smooth',{noGrip:true}))
        }
      }
      for(const x of [15.32,17.24]){
        const rail=mesh(new T.BoxGeometry(.055,.07,Math.hypot(run,rise)),
          new T.MeshLambertMaterial({color:bronze}),'ramp-rail-'+x)
        rail.position.set(x,.93+rise/2,mid);rail.rotation.x=slope.rotation.x
        for(let i=0;i<=5;i++)piece(x,.45+rise*(1-i/5),landing+i*run/5,.045,.90,.045,bronze)
        bars.push([x,mid,.035,run/2])
        store?.add(solid(X+x,Z+mid,.035,run/2,0,H,H+rise+.97,'smooth',{tilt:-rise,thick:1,noGrip:true}))
      }
      // Board joints and wall trim stop at the opening.
      for(let k=0;k<10;k++)if(Math.abs(15.65+k*.96-turn)>clear+.03)piece(15.65+k*.96,2.23,-19.825,.044,3.26,.03,trim)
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
      for(const [x,lampZ] of [[18,-16.8],[22,-16.8],[20,-21.42],[17.7,-26.2],[22.3,-28.6]]){
        const lamp=mesh(new T.CylinderGeometry(.19,.19,.08,12),
          new T.MeshLambertMaterial({color:'#fff1d0',emissive:'#edca91'}),'east-lamp-'+x)
        lamp.position.set(x,head-.045,lampZ);lamp.userData.lightSource=true
        const light=new T.PointLight(0xffe1af,4,5.5,2)
        light.position.set(x,head-.18,lampZ);light.userData.lightSource=true;root.add(light)
      }
    
      const glass=new T.MeshStandardMaterial({color:'#91afb6',transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false})
      // Caltech JPL archival exhibition, 2026. Pin colors and shapes
      // interpreted from the Caltech Science and Discovery Night detail.
      const charcoal='#303744',brass='#ac864c',paper='#eee1c3'
      // Original timeline graphics on the two long walls. Dates from the
      // institute's JPL exhibition account. No third-party images or logos.
      if(typeof document!=='undefined'){
        for(const [side,dates,title,caption] of [
          [-1,'1936','Rocket experiments','Early Caltech rocketry'],
          [1,'1943','Jet Propulsion Laboratory','The name appears in a report']
        ]){
          const canvas=document.createElement('canvas')
          canvas.width=768;canvas.height=320
          const ctx=canvas.getContext('2d')
          if(!ctx)continue
          ctx.fillStyle=charcoal;ctx.fillRect(0,0,768,320)
          ctx.strokeStyle='#648ba1';ctx.lineWidth=3
          for(let i=0;i<7;i++){
            ctx.beginPath();ctx.arc(775,360,100+i*28,Math.PI,1.5*Math.PI);ctx.stroke()
          }
          ctx.fillStyle='#e6b963';ctx.font='bold 88px sans-serif';ctx.fillText(dates,46,116)
          ctx.fillStyle=paper;ctx.font='bold 44px sans-serif';ctx.fillText(title,48,195,680)
          ctx.font='30px sans-serif';ctx.fillText(caption,48,251,620)
          const map=new T.CanvasTexture(canvas)
          map.colorSpace=T.SRGBColorSpace;resources.add(map)
          const panel=mesh(new T.PlaneGeometry(2.88,1.2),
            new T.MeshLambertMaterial({map}),'gallery-history-'+dates)
          panel.position.set(20+side*4.81,rise+2.07,displayZ)
          panel.rotation.y=-side*Math.PI/2
          piece(20+side*4.828,rise+2.07,displayZ,.024,1.27,2.95,bronze)
        }
      }
      const pinMetal=new T.MeshStandardMaterial({color:brass,metalness:.48,roughness:.34})
      const disk=new T.CylinderGeometry(.044,.044,.013,12)
      const colors=['#9b4333','#4d8298','#d39937','#315374','#c8bcaa']
      const enamel=colors.map(color=>new T.MeshStandardMaterial({color,roughness:.25}))
      for(const x of displayX){
        const v=displayZ
        obstacle(x,v,1.14,3.12,rise,rise+.82,wood)
        piece(x,rise+.832,v,1.14,.024,3.12,charcoal)
        for(const side of [-1,1]){
          piece(x+side*.55,rise+.97,v,.04,.30,3.12,bronze)
          piece(x,rise+.97,v+side*1.54,1.06,.30,.04,bronze)
        }
        const lid=mesh(new T.BoxGeometry(1.06,.018,3.04),glass,'case-lid-'+x)
        lid.position.set(x,rise+1.111,v);lid.userData.glass=true
        store?.add(solid(X+x,Z+v,.57,1.56,0,H+rise+.82,H+rise+1.12,'smooth',{noGrip:true}))
        if(x===displayX[0]){
          for(let j=0;j<9;j++)for(let i=0;i<4;i++){
            const u=x+(i-1.5)*.235,t=v+(j-4)*.32,n=i+4*j
            const tint=(i*2+j)%colors.length
            if(n%3===0){
              const pin=mesh(disk,enamel[tint],'enamel-'+n)
              pin.position.set(u,rise+.851,t);pin.scale.set(1.48,1,1.48)
              mesh(disk,pinMetal,'rim-'+n).position.set(u,rise+.863,t)
            }else{
              piece(u,rise+.851,t,.135,.014,.164,colors[tint])
              piece(u,rise+.86,t+.035,.102,.004,.013,paper)
            }
          }
        }else{
          // Archival folios, including a display copy of the 1943 report.
          for(let j=0;j<4;j++){
            const t=v+(j-1.5)*.73
            piece(x,rise+.86,t,.79,.032,.60,'#937452')
            for(const side of [-1,1]){
              const u=x+side*.19
              piece(u,rise+.881,t,.36,.01,.55,paper)
              piece(u,rise+.888,t-.18,.21,.004,.034,charcoal)
              for(let k=0;k<6;k++)piece(u,rise+.888,t-.09+k*.05,k===5 ? .15 : .28,.003,.009,'#81796c')
            }
          }
        }
      }
      obstacle(20,restZ,2.08,.60,rise,rise+.48,wood)
      obstacle(20,restZ-.26,2.08,.08,rise+.48,rise+.94,iron)
      for(let i=0;i<4;i++)piece(20,rise+.55+.098*i,restZ-.202,2,.075,.036,wood)
      const seatGate={get inside(){
        const p=G.player?.pos
        return !!p&&Math.abs(p.y-H-rise)<.32&&Math.abs(p.x-X-20)<1.24&&
          p.z-Z>=restZ-.02&&p.z-Z<=restZ+1.50
      }}
      if(offset)addBench(parent,new T.Matrix4().makeScale(2.08/2.78,1,1)
        .setPosition(cx+20,Y+rise,cz+restZ),offset,seatGate)
      const frameMat=new T.MeshLambertMaterial({color:bronze})
      const lowerBars=[]
      function below(x,z,w,d,lo,hi,col){
        piece(x,(lo+hi)/2,z,w,hi-lo,d,col)
        lowerBars.push([x,z,w/2,d/2])
        store?.add(solid(X+x,Z+z,w/2,d/2,0,H+lo,H+hi,'smooth',{noGrip:true}))
      }
      const ceiling=low+3.18
      function wing(a,b,c,d,low=rise+lower,ceiling=low+3.18){
        slab(a,b,c,d,low,'#bba891')
        piece((a+b)/2,ceiling+.09,(c+d)/2,b-a,.18,d-c,'#ede4d4')
        store?.add(solid(X+(a+b)/2,Z+(c+d)/2,(b-a)/2,(d-c)/2,0,H+ceiling,H+ceiling+.18,'smooth',{noGrip:true}))
        covers.push({x:(a+b)/2,z:(c+d)/2,w:b-a,t:d-c,bottom:low-.12,top:ceiling+.18})
      }
      wing(20.05,25,front,suite)
      wing(15,25,suite,5)
      below(24.92,(front+5)/2,.16,5-front,low,ceiling,sand)
      below(20.13,(front+suite)/2,.16,suite-front,low,ceiling,sand)
      below(15.08,-.5,.16,11,low,ceiling,sand)
      below(20,4.92,9.68,.16,low,ceiling,sand)
      for(const [a,b] of [[20.21,lx-1.5],[lx+1.5,24.84]])
        below((a+b)/2,front+.08,b-a,.16,low,ceiling,trim)
      for(const [a,b] of [[15.16,lx-clear],[lx+clear,24.84]])
        below((a+b)/2,suite,b-a,.16,low,ceiling,sand)
      piece(lx,(low+2.42+ceiling)/2,suite,clear*2,ceiling-low-2.42,.16,trim)
      store?.add(solid(X+lx,Z+suite,clear,.08,0,H+low+2.42,H+ceiling,'wall',{noGrip:true,crossbar:true}))
      piece(lx,low+.002,suite,2*clear,.004,.24,bronze)
      for(let i=0;i<25;i++)piece(22.525,low+.001,front+1+i,4.63,.002,.012,'#94806b')
      for(const x of [20.24,24.81])piece(x,low+.17,-19,.06,.34,25,trim)
      for(const z of [-30,-24,-18,-12,-7,0]){
        const x=z===0?20:lx
        const lamp=mesh(new T.BoxGeometry(.48,.08,1.12),
          new T.MeshLambertMaterial({color:'#fff7ec',emissive:'#f4e6ca'}),'lower-light-'+z)
        lamp.position.set(x,ceiling-.04,z);lamp.userData.lightSource=true
        if(z===-24||z===-12||z===0){
          const light=new T.PointLight(0xffedcf,10,10,2)
          light.position.set(x,ceiling-.19,z);light.userData.lightSource=true;root.add(light)
        }
      }
      // Brass reveals and end-grain strips across the archive threshold.
      for(const side of [-1,1]){
        piece(lx+side*(clear+.045),low+1.21,suite+.097,.09,2.42,.034,bronze)
        piece(20+side*4.81,low+.10,-.5,.06,.20,10.64,trim)
      }
      for(let j=0;j<12;j++)piece(20,low+.001,suite+.42+j*.92,9.64,.002,.013,'#91745f')
      // Movable reading furniture. Seat anchors face the desk from its north edge.
      for(const x of [17.55,21.1]){
        piece(x,low+.72,.6,2.36,.08,1.14,wood)
        lowerBars.push([x,.6,1.18,.57])
        store?.add(solid(X+x,Z+.6,1.18,.57,0,H+low,H+low+.76,'smooth',{noGrip:true}))
        for(const side of [-1,1]){
          piece(x+side*.94,low+.05,.6,.12,.10,.94,iron)
          piece(x+side*.94,low+.32,.6,.115,.50,.16,iron)
          piece(x+side*.94,low+.6,.6,.082,.16,.125,bronze)
        }
        piece(x+.44,low+.79,.57,.54,.06,.39,'#826746')
        piece(x+.44,low+.825,.57,.48,.01,.35,'#fff0cf')
        const z=-.69
        below(x,z,.58,.56,low+.40,low+.47,wood)
        below(x,z-.25,.58,.06,low+.47,low+.92,iron)
        for(const i of [-1,1])for(const j of [-1,1])piece(x+.22*i,low+.2,z+.2*j,.05,.40,.05,iron)
        if(offset)addBench(parent,new T.Matrix4().makeScale(.58/2.78,.51/.52,1)
          .setPosition(cx+x,Y+low,cz+z),offset,{get inside(){
            const p=G.player?.pos
            return mounted===state&&!!p&&Math.abs(p.y-H-low)<.35&&Math.abs(p.x-X-x)<1.48&&Math.abs(p.z-Z-z)<.65
          }})
      }
      for(let n=0;n<4;n++){
        const x=16.45+n*2.18
        below(x,4.54,2.04,.56,low,low+2.18,trim)
        for(let j=0;j<5;j++){
          piece(x,low+.25+j*.38,4.245,1.93,.34,.03,'#565a56')
          for(let i=0;i<4;i++){
            const u=x-.69+i*.46
            piece(u,low+.23+j*.38,4.20,.43,.29,.1,(j+n)%2?'#bcb2a1':'#d8cdb0')
            piece(u,low+.23+j*.38,4.147,.14,.05,.009,paper)
          }
        }
      }
      // Intermediate plate terminates flush at the lift gate. Keep the shaft open.
      const b1Bars=[],topB1=midDeck+3.18
      function b1Block(x,z,w,d,lo,hi,col){
        piece(x,(lo+hi)/2,z,w,hi-lo,d,col)
        b1Bars.push([x,z,w/2,d/2])
        store?.add(solid(X+x,Z+z,w/2,d/2,0,H+lo,H+hi,'smooth',{noGrip:true}))
      }
      wing(15,25,front,endB1,midDeck)
      for(const x of [15.08,24.92])
        b1Block(x,(front+endB1)/2,.16,endB1-front,midDeck,topB1,sand)
      for(const [a,b] of [[15.16,lx-1.5],[lx+1.5,24.84]])
        b1Block((a+b)/2,front+.08,b-a,.16,midDeck,topB1,trim)
      b1Block(20,endB1-.08,9.68,.16,midDeck,topB1,sand)
      // Partition with a real cut for the observation glazing, not a decal.
      for(const [a,b] of [[15.16,16],[19.8,lx-clear],[lx+clear,24.84]])
        b1Block((a+b)/2,divider,b-a,.16,midDeck,topB1,sand)
      b1Block(17.9,divider,3.8,.16,midDeck,midDeck+.92,trim)
      b1Block(17.9,divider,3.8,.16,midDeck+2.42,topB1,sand)
      for(let i=0;i<3;i++){
        const x=16+(i+.5)*3.8/3
        const pane=mesh(new T.BoxGeometry(3.8/3-.05,1.40,.026),glass,'b133-sidelight-'+i)
        pane.position.set(x,midDeck+1.67,divider);pane.userData.glass=true
      }
      for(let i=0;i<=3;i++)piece(16+i*3.8/3,midDeck+1.67,divider,.05,1.4,.084,bronze)
      for(const h of [.945,2.395])piece(17.9,midDeck+h,divider,3.8,.05,.13,bronze)
      store?.add(solid(X+17.9,Z+divider,1.90,.04,0,H+midDeck+.92,H+midDeck+2.42,'smooth',{noGrip:true}))
      piece(lx,midDeck+2.8,divider,2*clear,.76,.16,trim)
      store?.add(solid(X+lx,Z+divider,clear,.08,0,H+midDeck+2.42,H+topB1,'wall',{noGrip:true,crossbar:true}))
      piece(lx,midDeck+.002,divider,2*clear,.004,.25,bronze)
      for(let i=0;i<18;i++)piece(20,midDeck+.001,front+.54+i,9.68,.002,.016,'#8c7963')
      for(const x of [21.04,24.06])piece(x,midDeck+.002,-28.14,.065,.004,7.93,trim)
      function waitingSeat(x,z,w){
        b1Block(x,z,w,.58,midDeck,midDeck+.47,wood)
        b1Block(x,z-.25,w,.08,midDeck+.47,midDeck+.89,trim)
        for(let n=0;n<3;n++)piece(x,midDeck+.55+n*.112,z-.199,w-.06,.083,.024,wood)
        if(offset)addBench(parent,new T.Matrix4().makeScale(w/2.78,.51/.52,1)
          .setPosition(cx+x,Y+midDeck,cz+z),offset,{get inside(){
            const pos=G.player?.pos
            return mounted===state&&!!pos&&Math.abs(pos.y-H-midDeck)<.32&&
              Math.abs(pos.x-X-x)<w/2+.13&&pos.z-Z>=z-.02&&pos.z-Z<z+1.50
          }})
      }
      waitingSeat(18.05,-31.33,2.24)
      waitingSeat(17.16,-22.91,1.52)
      // Reception, file ledge and two work positions away from the through aisle.
      function cabinet(x,z,w,d,h){
        b1Block(x,z,w,d,midDeck,midDeck+h,trim)
        piece(x,midDeck+h+.024,z,w,.048,d,'#c8b79a')
        for(let j=1;j<8;j++)piece(x+w*(j/8-.5),midDeck+h*.48,z-d/2-.005,.018,h*.91,.01,wood)
      }
      cabinet(18.87,-18.62,4.86,.89,.83)
      cabinet(18.87,-14.65,5.20,.76,1.13)
      for(const x of [17.6,20.15]){
        piece(x,midDeck+.895,-18.62,.43,.034,.27,bronze)
        piece(x,midDeck+1.08,-18.62,.06,.35,.06,iron)
        piece(x,midDeck+1.30,-18.62,.68,.42,.068,iron)
        piece(x,midDeck+1.30,-18.581,.64,.38,.012,'#435967')
        piece(x,midDeck+.891,-18.32,.41,.026,.145,'#514d48')
        piece(x,midDeck+1.215,-14.65,.49,.068,.29,wood)
        piece(x,midDeck+1.26,-14.65,.44,.02,.255,paper)
      }
      for(const z of [-29.4,-26.1,-21.3,-16.6]){
        for(const x of [17.8,22.5]){
          const fixture=mesh(new T.BoxGeometry(.56,.075,1.1),
            new T.MeshLambertMaterial({color:'#fffaf2',emissive:'#eadfc9'}),'b1-light-'+x+'-'+z)
          fixture.position.set(x,topB1-.0375,z);fixture.userData.lightSource=true
        }
      }
      for(const z of [-27.75,-18.95]){
        const light=new T.PointLight(0xffefda,13,9.5,2)
        light.position.set(20,topB1-.18,z);light.userData.lightSource=true;root.add(light)
      }
      // Each landing shares the controller's floor identity. No map overlay text.
      if(typeof document!=='undefined')for(const f of plans){
        const canvas=document.createElement('canvas')
        canvas.width=128;canvas.height=96
        const pen=canvas.getContext('2d')
        if(!pen)continue
        pen.fillStyle='#473b31';pen.fillRect(0,0,128,96)
        pen.fillStyle='#ffedcf';pen.font='bold 64px sans-serif';pen.textAlign='center'
        pen.fillText(f.id,64,71)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace;resources.add(map)
        const number=mesh(new T.PlaneGeometry(.32,.24),
          new T.MeshLambertMaterial({map}),'ne-landing-'+f.id)
        number.position.set(lx-1.10,rise+f.y+1.58,front+.081)
      }
      function sliders(entry,sill,previous,prefix,rise,obstacle){
      const leaves=[-1,1].map(side=>{
        const g=new T.Group();root.add(g)
        const part=(u,v,w,h,mat,key)=>{
          const o=mesh(new T.BoxGeometry(w,h,.06),mat,prefix+side+'-'+key)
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
      let open=previous??0,last=performance.now()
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
      return {get open(){return open},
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
          return leaves.some(l=>Math.abs(x-l.x)<.92&&Math.abs(z-plane)<.43)
        }}
      }
      const outside=sliders(entry,sill,mounted?.open,'east-door-',rise,obstacle)
      const exhibit=sliders(doorX,gallery,mounted?.inner,'exhibit-door-',rise,obstacle)
      const archive=sliders(lx,suite,mounted?.archive,'archive-door-',low,below)
      const imagingDoors=sliders(lx,divider,mounted?.b1,'b133-door-',midDeck,b1Block)
      const gates=[],datum=H+rise
      let car,cabin,activate,unit
      const feetHere=()=>G.player?.pos?G.player.pos.y-datum:0
      if(store&&offset){
        const previous=mounts.current
        const aligned=previous&&previous.offset.x===offset.x&&previous.offset.z===offset.z
        if(previous&&!aligned&&G.player?.pos){
          const x=G.player.pos.x-previous.offset.x-cx,z=G.player.pos.z-previous.offset.z-cz
          if(shaft(x,z)||previous.unit.lift.ridingFrom(x,z))throw new Error('Defer occupied northeast lift reframe')
        }
        if(aligned)unit=previous.unit
        else{
          const rig=new T.Group(),fixed=[]
          rig.position.y=rise
          const record=w=>(...args)=>fixed.push([w,args])
          const lift=installLifts({fittedJambs:true,T,root:rig,base:datum,plans,zone(){},
            liftBanks:[{id:liftId,xs:[lx],z:front,dir:1,name:'Northeast elevator',levels:plans.map(f=>f.id)}],
            box:record(false),wall:record(true)})
          unit={rig,lift,fixed};root.add(rig)
        }
        car=unit.lift
        function body(x,y,z,w,h,d,kind='smooth'){
          const shape=solid(X+x,Z+z,w/2,d/2,0,datum+y,datum+y+h,kind,{noGrip:true})
          const added=store.add(shape)
          return added&&Number.isFinite(added.x)?added:shape
        }
        for(const [wall,[x,y,z,w,h,d,col]] of unit.fixed){
          piece(x,rise+y+(wall?h/2:0),z,w,h,d,col)
          if(wall)body(x,y,z,w,h,d)
        }
        activate=car.prepareBind((x,z,d=.12)=>{
          const gate=body(x,lower-.2,z,1.56,3.7-lower,d)
          gates.push(gate);return gate
        },datum)
        cabin=body(lx,car.surface(lx,front-1.275)-.17,front-1.275,2.78,.17,2.55,'floor')
      }
      state={plans,car,feet:feetHere,get open(){return outside.open},get inner(){return exhibit.open},
        get archive(){return archive.open},get b1(){return imagingDoors.open},
        advance(x,z){
          outside.advance(x,z);exhibit.advance(x,z);archive.advance(x,z);imagingDoors.advance(x,z)
          if(!car)return
          const y=feetHere()
          car.tick(x,z,y,(shaft(x,z)||link(x,z)||room(x,z)||onB1(x,z)||basement(x,z))&&y<3&&y>lower-1)
          const h=car.surface(lx,front-1.275)
          if(Number.isFinite(h)){cabin.top=datum+h;cabin.lo=cabin.top-.17}
        },
        blocked(x,z){
          const y=feetHere()
          if(shaft(x,z)||Math.abs(x-lx)<=1.5&&Math.abs(z-front)<.45){
            if(Math.abs(x-lx)>1.38||z<front-2.43)return true
            return Math.abs(z-front)<.35&&(Math.abs(x-lx)>.78||
              gates.some(q=>q.top>datum+y+.05&&q.lo<datum+y+1.72))
          }
          const level=levelAt(y)
          if(level===imaging){
            if(!onB1(x,z)||imagingDoors.blocked(x,z))return true
          }else if(level===reading){
            if(!basement(x,z)||archive.blocked(x,z))return true
          }else if(x<15||x>25||z<back&&!link(x,z)||outside.blocked(x,z)||exhibit.blocked(x,z))return true
          return (level===imaging?b1Bars:level===reading?lowerBars:bars).some(([u,v,w,d])=>Math.hypot(Math.max(0,Math.abs(x-u)-w),Math.max(0,Math.abs(z-v)-d))<.4)
        }}
      if(unit){
        const old=mounts.current
        mounts.stage({parent,store,root,unit,offset,datum},()=>{
          const p=G.player?.pos
          if(old?.unit===unit&&old.datum!==datum&&p&&shaft(p.x-X,p.z-Z)&&
            Math.abs(p.y-old.datum-car.surface(lx,front-1.275))<.08)p.y+=datum-old.datum
          activate();publish()
        },()=>{if(mounted===state)mounted=undefined})
      }
      b.doors.push({x:cx+entry,z:cz+sill,y:Y+rise,normal:0,length:2*clear,
        id:keyDoor,primary:true,glazedEntry:true,thresholdDepth:.18})
      parent.addEventListener('removed',()=>cut?.())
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
    surface.customProgramCacheKey=()=>id+'-patio-paving-v3'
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
        if(courtUV.x > -glanvilleWest){
          float band=1.-smoothstep(.40,.44,abs(courtUV.y));
          stone=mix(stone,vec3(.62,.34,.21),band);
        }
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
    if(!store||!offset){if(parent.parent)publish();else parent.addEventListener('added',publish)}
  }
}

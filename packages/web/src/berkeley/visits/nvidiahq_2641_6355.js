// NVIDIA, Santa Clara. References reviewed 2026-12-28.
// https://www.nvidia.com/content/dam/en-zz/Solutions/support/corp-facilities-visitor-map-2022.pdf
// Plaza 1 reception by footbridge. Garage to Heart is a separate route.
// https://www.gensler.com/projects/nvidia
// https://www.gensler.com/uploads/document/593/file/Gensler_Design_Forecast_Shaping_the_Future_of_Cities.pdf#page=24
// https://www.enr.com/articles/45347-enr-california-best-projects-2018-officeretailmixed-use-nvidia-headquarters
// 2018 overhead and interior views: faceted vault, asymmetric daylight,
// milled marble reception. Desk location, local partitions, lights, door
// motion and heights estimated. No claim of general access past reception.
// https://enclos.com/project/nvidia-voyager/
// https://www.missionbell.com/project/nvidia-treehouse/
// https://www.usmodernist.org/AN/AN-2022-10-11.pdf#page=33
// Garden PV trellis, oak, grasses. Plant locations and support grid inferred.
// OSM contributors, OpenFreeMap 20261220_080001_pt, 14/2641/6355+6356
// https://www.openstreetmap.org/way/543998399
// https://www.openstreetmap.org/way/1053138344
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
import {G} from '../../core.js'

const silver='#dce1e0',steel='#324249',white='#f6f6f2',graphite='#273038',lime='#89bd37'
const sides=[-1,1]
const visitor='https://www.nvidia.com/content/dam/en-zz/Solutions/support/VisitoMap.pdf'
export function apply(data,frame,key,i,j){
  if(i!==2641||![6355,6356].includes(j))return
  const [cx,cz]=frame.position(37.37,-121.967)
  const scale=frame.span/(40075016.686*Math.cos(37.37*Math.PI/180)/16384)
  const pt=(x,z)=>[cx+x*scale,cz+z*scale]
  const cells=[...data.cells.values()],houses=cells.flatMap(c=>c.houses)
  function match(length,...pins){
    const found=houses.filter(h=>h.rim?.length===1&&h.rim[0].length===length&&pins.every(([x,z])=>{
      const [a,b]=pt(x,z)
      return h.rim[0].some(([u,v])=>Math.hypot(u-a,v-b)<.72)
    }))
    if(found.length!==1)return
    const h=found[0]
    if(!h.authored&&!h.protected&&!h.campusArt&&!h.part&&!h.lift&&!h.profile&&!h.tiered&&!h.model&&!h.residence)return h
  }
  function merge(h){
    if(h)for(const cell of cells)if(cell.houses.includes(h))cell.houses=cell.houses.filter(b=>b!==h)
  }
  // The five-point south mean falls just north of the ownership line. Only 6355
  // owns the joined perimeter. Guard against a retained south duplicate.
  if(j===6356){
    merge(match(5,[-55.7,34.7],[-98.9,8.6],[84.3,-46],[-98.4,-47.9],[84.3,-47.9]))
    return
  }
  function install(h,name,art,height,levels){
    Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,height,levels,
      shape:'flat',pitched:false,unknown:false,colour:silver,tile:white})
  }
  const e=match(11,[-91.7,12.9],[-98.9,8.6],[-54.7,-177.4],[84.3,-46],[-17.7,12.9])
  if(e){
    const ring=e.rim[0],at=ring.findIndex(([x,z])=>Math.hypot(x-cx+98.9*scale,z-cz-8.6*scale)<.72)
    const ordered=Array.from(ring,(_,k)=>ring[(at+k)%ring.length])
    if(ordered[1][1]<cz-140*scale&&ordered[8][0]>cx+80*scale){
      const outline=e.rim[0]=[...ordered.slice(0,9),pt(-55.7,34.7)]
      e.size=outline.reduce((a,[x,z],k)=>{
        const [u,v]=outline[(k+1)%outline.length]
        return a+((x-cx)*(v-cz)-(z-cz)*(u-cx))/2
      },0)
      const art=pavilion(outline,'endeavor')
      install(e,'NVIDIA Endeavor',art,14,2)
      const previous=data.mask.paving
      data.mask.paving=(x,z)=>art.hard(x,z)||previous?.(x,z)
      for(const c of cells)if(c.trees)c.trees=c.trees.filter(([x,z])=>!art.hard(x,z))
    }
  }
  const v=match(18,[-28.1,-199.3],[-108.8,-382],[-46.6,-418.5],[71.5,-350.2],[70.6,-256.7])
  if(v){
    // Inner six-sided extrusion is the curtain line beneath the same roof.
    const core=match(6,[-27.7,-206.4],[-103.1,-248.6],[-46.6,-410],[64.4,-260])
    if(core){
      merge(core)
      install(v,'NVIDIA Voyager',pavilion(v.rim[0],'voyager',core.rim[0]),15,2)
    }
  }
  const park=match(6,[40.7,-227.7],[59.2,-153.7],[39.7,-143.3],[-14.8,-174.1])
  if(park){
    const shade=pavilion(park.rim[0],'trellis')
    install(park,'NVIDIA · Park',shade,10,1)
    const trees=[[-59,-205],[-24,-187],[-32,-168],[5,-173],[34,-207],[21,-179],[44,-170]]
    // Keep the spiral walk and mapped cross paths. Use plant pockets between
    // the routes, never place a trunk on road, stair or inventoried planting.
    const safe=(x,z)=>cells.every(cell=>cell.roads.every(([u,v,dx,dz,w])=>
      Math.hypot(x-u,z-v)>Math.hypot(dx,dz)/2+w/2+1.5)&&
      cell.trees.every(([u,v])=>Math.hypot(x-u,z-v)>3))
    shade.plant(trees.map(([x,z])=>pt(x,z)).filter(([x,z])=>safe(x,z)))
  }
}

function pavilion(ring,kind,skin=ring){
  const open=kind==='trellis',main=kind==='endeavor'
  const mid=ring.reduce(([a,b],[x,z])=>[a+x/ring.length,b+z/ring.length],[0,0])
  const panes=[],facets=[],supports=[]
  let ground,coverAt
  // One radial triangular mesh. Adjacent sectors share every ring vertex.
  // Reuse these exact triangles for roof support, including the skylights.
  function roof(b,cap,{tri}){
    panes.length=facets.length=0
    const points=[]
    for(let k=0;k<ring.length;k++){
      const [x,z]=ring[k],[u,v]=ring[(k+1)%ring.length]
      const count=Math.ceil(Math.hypot(u-x,v-z)/(open?10:19))
      for(let i=0;i<count;i++)points.push([x+(u-x)*i/count,z+(v-z)*i/count])
    }
    const steps=open?3:6
    function vertex(i,n){
      const [x,z]=points[i%points.length],t=n/steps
      const a=mid[0]+(x-mid[0])*t,c=mid[1]+(z-mid[1])*t
      const wave=Math.sin((a-mid[0])*.063+.4)*Math.cos((c-mid[1])*.054)
      const lift=open?1.3:main?8:10
      return [a,cap+lift*(1-t)*(.7+.53*t+.29*wave),c]
    }
    function face(a,b,c,i){
      const det=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2])
      if(Math.abs(det)<.001)return
      facets.push({a,b,c,det})
      const glass=open?i%4===0:(i*13+Math.floor(i/9))%7<2
      const color=open?'#39546b':[white,'#ced8de','#e9eeee',silver][i%4]
      const center=a.map((v,k)=>(v+b[k]+c[k])/3)
      const inset=p=>p.map((v,k)=>v+(center[k]-v)*(glass?.28:.045))
      const outside=[a,b,c],inside=outside.map(inset)
      function panel(p,q,r,tint){
        tri(p,q,r,tint,true);tri(r,q,p,open?steel:silver,true)
      }
      for(let j=0;j<3;j++){
        const k=(j+1)%3
        panel(outside[j],outside[k],inside[k],glass?steel:'#adbabe')
        panel(outside[j],inside[k],inside[j],glass?steel:'#adbabe')
      }
      if(glass)panes.push(...inside.flat())
      else panel(...inside,color)
    }
    let serial=0
    for(let n=0;n<steps;n++)for(let i=0;i<points.length;i++){
      const a=vertex(i,n),b=vertex(i+1,n),c=vertex(i+1,n+1),d=vertex(i,n+1)
      if(n)face(a,b,c,serial++)
      face(a,c,d,serial++)
    }
    // Keep lookup local to a few facets when standing on the survey roof.
    const index=new Map(),cell=x=>Math.floor(x/15)
    for(const facet of facets){
      const pts=[facet.a,facet.b,facet.c],xs=pts.map(p=>cell(p[0])),zs=pts.map(p=>cell(p[2]))
      for(let x=Math.min(...xs);x<=Math.max(...xs);x++)for(let z=Math.min(...zs);z<=Math.max(...zs);z++){
        const key=x*65536+z
        if(!index.has(key))index.set(key,[])
        index.get(key).push(facet)
      }
    }
    coverAt=(x,z)=>{
      for(const {a,b,c,det} of index.get(cell(x)*65536+cell(z))||[]){
        const u=((x-a[0])*(c[2]-a[2])-(z-a[2])*(c[0]-a[0]))/det
        const v=((b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0]))/det
        if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])
      }
      return cap
    }
    return {clipped:true,height:coverAt}
  }
  const lobby=main?arrival(ring):null
  if(open)for(const [x,z] of skin){
    supports.push([mid[0]+.68*(x-mid[0]),mid[1]+.68*(z-mid[1])])
  }
  let oaks=[]
  const art={plant(points){oaks=points.filter(([x,z])=>supports.every(([u,v])=>Math.hypot(x-u,z-v)>4))},id:'nvidia-'+kind,wall(){},roof,
    splitContact(i){return open||!main||i===ring.length-2},
    blockedAt(x,z){return (!open&&within(skin,x,z))||oaks.some(([a,b])=>Math.abs(a-x)<.19&&Math.abs(b-z)<.19)||supports.some(([a,b])=>Math.abs(a-x)<.28&&Math.abs(b-z)<.28)},
    interior(b,k){
      ground=k.ground
      if(main)return lobby.build(b,k)
      if(!k.store||!k.offset)return
      const add=(x,z,w,d,r,hi)=>k.store.add(k.solid(x+k.offset.x,z+k.offset.z,w/2,d/2,r,
        -Infinity,k.offset.y+hi,'smooth',{noGrip:true}))
      if(open){
        for(const [x,z] of oaks)add(x,z,.38,.38,0,ground(x,z)+4.3)
        for(const [x,z] of supports)add(x,z,.56,.56,0,b.eave)
      }else for(let j=0;j<skin.length;j++){
        const [x,z]=skin[j],[u,v]=skin[(j+1)%skin.length]
        add((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),.2,-Math.atan2(v-z,u-x),b.eave)
      }
    },
    drawElevation(b,k){
      if(k.i!==0)return true
      const {T,parent,box,top}=k,glass=panes.slice()
      const foot=main?(lobby.level??b.base+.13):b.base+.18
      if(open){
        for(const [x,z] of oaks){
          const y=ground?.(x,z)??b.base
          box(x,y+2,z,.38,4.6,.38,.14,'#634c39')
          for(let n=0;n<11;n++){
            const r=n*2.4,dx=Math.cos(r),dz=Math.sin(r)
            const p=x+dx*1.15,q=z+dz*1.15,h=y+4.1+.52*(n%4)
            const vertex=i=>[p+1.48*Math.cos(i*Math.PI/3),h,q+1.48*Math.sin(i*Math.PI/3)]
            for(let i=0;i<6;i++){
              const A=vertex(i),B=vertex(i+1)
              k.tri(A,[p,h+1.45,q],B,n%2?'#708445':'#536e43')
              k.tri(B,[p,h-1.1,q],A,'#435438')
            }
            for(let r=0;r<4;r++){
              const t=.48+r*.17
              box(x+t*dx,y+.14,z+t*dz,.22,.33+.05*r,.2,r, r%2?'#9ca65e':'#869572')
            }
          }
        }
        for(const [x,z] of supports){
          const y=ground?.(x,z)??b.base
          const high=coverAt?.(x,z)??top
          box(x,(high+y)/2,z,.56,high-y,.56,0,steel)
          for(let n=0;n<8;n++){
            const t=n*Math.PI/4
            for(let h=0;h<6;h++){
              const r=.25+h*.34
              box(x+Math.sin(t)*r,high-2.24+h*.4,z+Math.cos(t)*r,.18,.5,.48,t,'#a77751')
            }
          }
        }
      }else{
        for(let j=0;j<skin.length;j++){
          const [x,z]=skin[j],[u,v]=skin[(j+1)%skin.length]
          const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len,yaw=-Math.atan2(dz,dx)
          const point=(t,h)=>[x+dx*t,h,z+dz*t]
          function band(lo,hi,y,h,d,c){
            const [X,Y,Z]=point((lo+hi)/2,y)
            box(X,Y,Z,hi-lo,h,d,yaw,c)
          }
          const front=main&&j===ring.length-2
          // Deep edge beams, set behind the glass. Maintain an uninterrupted
          // double-height bay where visitors enter below the folded roof.
          const spans=front?[[0,lobby.station-10],[lobby.station+10,len]]:[[0,len]]
          for(const [lo,hi] of spans){
            const size=hi-lo,step=size/Math.ceil(size/9)
            const inset=(t,y,depth)=>[x+dx*t-dz*depth,y,z+dz*t+dx*depth]
            box(...inset((lo+hi)/2,foot+6.86,1.5),size,.46,2.7,yaw,silver)
            for(let m=lo+step/2;m<hi;m+=step){
              const [px,,pz]=inset(m,0,1.52),high=coverAt?.(px,pz)??top
              box(...inset(m,(foot+high)/2,1.52),.46,high-foot,.46,yaw,white)
              box(...inset(m,top-.49,1.52),1.4,.98,1.4,yaw,silver)
            }
          }
          const runs=front?[[0,lobby.station-1.6],[lobby.station+1.6,len]]:[[0,len]]
          band(0,len,foot-1.56,3.12,.32,graphite)
          band(0,len,top-.33,.66,.68,silver)
          for(const [start,end] of runs){
            const n=Math.ceil((end-start)/2.75)
            for(let i=0;i<n;i++){
              const a=start+(end-start)*i/n,c=start+(end-start)*(i+1)/n
              const low=point(a,foot),high=point(a,top-.66),right=point(c,foot),above=point(c,top-.66)
              glass.push(...low,...high,...right,...high,...above,...right)
              band(a,a+.073,(foot+top-.66)/2,top-.66-foot,.18,steel)
            }
          }
          for(const h of [3.54,6.9,10.5])if(foot+h<top-.7)
            band(0,len,foot+h,.16,h===6.9?.57:.19,steel)
          if(front){
            const lo=lobby.station-1.6,hi=lo+3.2
            // A shallow operator case over the moving leaves. Continue the
            // fixed curtain wall above it without a second pane at the door.
            const head=foot+3.54,cap=top-.66
            band(lo,hi,foot+3.33,.26,.24,graphite)
            if(cap>head){
              const l=point(lo,head),r=point(hi,head),a=point(lo,cap),b=point(hi,cap)
              glass.push(...l,...a,...r,...a,...b,...r)
              band(lo-.073,lo,(foot+cap)/2,cap-foot,.18,steel)
            }
          }
        }
      }
      const geom=new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(glass,3))
      geom.computeVertexNormals()
      const mat=new T.MeshPhongMaterial({color:0x73a0ae,transparent:true,opacity:open?.48:.39,
        side:T.DoubleSide,depthWrite:false,shininess:65})
      mat.forceSinglePass=true
      parent.add(new T.Mesh(geom,mat))
      geom.addEventListener('dispose',()=>mat.dispose())
      if(main)lobby.draw(b,k)
      return true
    }}
  return main?Object.assign(art,lobby.api):art
}

function within(ring,x,z){
  let inside=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
  }
  return inside
}

function arrival(ring){
  // Project the mapped path tip (23.1,-10.9) onto the joined SE glass line.
  const [u,v]=ring[ring.length-2],[a,b]=ring[ring.length-1],len=Math.hypot(u-a,v-b)
  const c=(u-a)/len,s=(b-v)/len,angle=Math.atan2(s,c)
  const station=len*70.551/Math.hypot(140,80.7)
  const X=u-c*station,Z=v+s*station
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const id='nvidia-endeavor',name='NVIDIA Endeavor'
  const door={id:id+'-plaza1',x:X,z:Z,normal:angle,width:3.2,length:3.2,
    primary:true,gallery:true,thresholdDepth:.62}
  const rooms=[{name:'Plaza 1 lobby',kind:'room',x:-10,z:-16,w:20,d:16}]
  const plan={id:'1',building:id,floorLabel:'1',revision:2,partial:true,estimated:true,source:visitor,
    y:0,rooms,doors:[[0,0,3.2,0]],features:[{id:door.id,name:'Plaza 1 bridge',kind:'exit',
      publicEntry:true,outdoors:true,to:[],x:0,z:0}],windows:[],footprints:[],furniture:[]}
  const plans=[plan],pieces=[],blocks=[],obstacles=[],leaves=[],seats=[]
  let floor,ground,offset,last=0,inside=false,progress=0,apron=[]
  const here=(x,z)=>Math.abs(x)<=10&&z<=0&&z>=-16
  const chairState={get inside(){return inside}}
  function add(x,y,z,w,h,d,color,yaw=0){pieces.push([x,y,z,w,h,d,color,yaw])}
  function contact(x,z,w,d,h,furniture=false){
    blocks.push([x,z,w,d,h])
    obstacles.push([x,0,z,w,h,d])
    if(furniture)plan.furniture.push([x,z,w,d])
  }
  for(const side of sides){
    contact(side*10,-8,.16,16,13)
    add(side*10,5,-8,.16,10,16,silver)
    add(side*10,11.5,-8,.16,3,16,graphite)
    for(let j=0;j<38;j++)add(side*9.88,2.3,-.36-j*.41,.12,4.6,.07,'#a57a56')
    plan.windows.push({x:side*5.8,z:0,width:8.4})
    const row=[side*.8,0,-.17,1.6,3.2,.08]
    leaves.push({side,row});obstacles.push(row)
    contact(side*5.8,0,8.4,.2,13)
    // Keep the bridge-side bench. Split the inner row into timber
    // lounge chairs around a dark low table, clear of the desk approach.
    // Finish reference: Gensler, 2018 IIDA competition, NVIDIA HQ 19.
    // The image does not establish the exact bay or the chair count.
    const bay=side*7.1
    seats.push([bay,-4,2.6,.46])
    contact(bay,-4,2.6,.72,.46,true)
    add(bay,.38,-4,2.6,.16,.72,'#8d9b91')
    for(const t of sides)add(bay+t*1.05,.15,-4,.18,.3,.6,steel)
    for(const t of sides){
      const x=bay+t*.82,z=-9,w=.84,h=.46,oak='#b68861'
      seats.push([x,z,w,h])
      contact(x,z,w,.78,.84,true)
      for(const a of sides){
        for(const b of sides)add(x+a*.38,.27,z+b*.31,.08,.54,.08,oak)
        add(x+a*.38,.57,z,.08,.06,.70,oak)
      }
      add(x,.33,z,.68,.06,.7,oak)
      add(x,h-.05,z+.04,.68,.1,.62,'#aaa89d')
      add(x,.60,z-.35,.68,.48,.08,oak)
      add(x,.64,z-.284,.66,.32,.052,'#888980')
    }
    contact(bay,-6.55,1.82,.82,.36,true)
    add(bay,.332,-6.55,1.82,.056,.82,'#212225')
    for(const t of sides)add(bay+t*.68,.152,-6.55,.055,.304,.67,graphite)
    for(const x of [side*4.7,side*8.9]){
      add(x,6.3,-7,.16,.14,13,steel)
      for(const z of [-2,-7,-12]){
        add(x,9.6,z,.026,6.6,.026,steel)
        add(x,6.2,z,.13,.06,1.85,LANTERN)
      }
    }
  }
  // Reception ends at the opaque core. No doors to unverified work areas.
  contact(0,-16,20,.2,13)
  add(0,6.5,-16,20,13,.2,graphite)
  for(let j=-10;j<=10;j++){
    const h=3.7+1.2*Math.cos(j*.65)
    add(j*.89,h/2,-15.82,.86,h,.14,j%3?'#435155':'#556267')
  }
  contact(0,-11.5,7.4,1.28,1.02,true)
  add(0,.1,-11.5,7,.2,1,steel)
  add(0,.58,-11.5,7.2,.76,1.15,white)
  add(0,.99,-11.5,7.4,.06,1.28,silver)
  // Recessed reveal under the pale stone reception front.
  add(0,.175,-10.977,6.94,.04,.046,LANTERN)
  for(const x of [-1.8,1.8])add(x,.58,-10.923,.009,.76,.004,'#c1c5c5')
  for(const x of [-2.15,2.15]){
    add(x,1.15,-11.71,.07,.26,.06,steel)
    add(x,1.39,-11.71,.7,.4,.047,graphite)
  }
  function move(l){
    const x=l.row[0]=l.side*(.8+1.65*progress)
    if(l.group)l.group.position.set(x,0,l.row[2])
    if(l.hit){
      const [p,q]=world(x,l.row[2])
      l.hit.x=p+offset.x;l.hit.z=q+offset.z
    }
  }
  function reviewObstacles(){
    if(!leaves.every(l=>l.group&&l.hit))return obstacles
    return obstacles.map(row=>{
      const leaf=leaves.find(l=>l.row===row)
      return leaf?[leaf.side*2.45,...row.slice(1)]:row
    })
  }
  // The mapped footbridge belongs to viaduct.js. Stop the flared stone
  // apron at its end line: local (.88,3.12), transverse vector (.86,-.51).
  const outer=x=>3.12-.58*(x-.88)
  const inApron=(x,z)=>x>=-1.9&&x<=2.6&&z>=0&&z<=outer(x)
  function walk(x,z){
    if(here(x,z))return floor
    if(!inApron(x,z))return
    for(const [p,q,r] of apron){
      const dx=x-p[0],dz=z-p[2],a=q[0]-p[0],b=q[2]-p[2],u=r[0]-p[0],v=r[2]-p[2]
      const den=a*v-b*u,t=(dx*v-dz*u)/den,f=(a*dz-b*dx)/den
      if(t>=-1e-6&&f>=-1e-6&&t+f<=1.000001)return p[1]+t*(q[1]-p[1])+f*(r[1]-p[1])
    }
  }
  const api={door,entryId:door.id,approach:2.4,pitch:-.08,
    components:[{id:'plaza-glazing',glass:true,lightSource:false},...sides.map(side=>({
      id:'reception-'+side,lightSource:true,glass:false,light:{kind:'lamp',floorId:'1',
        position:[side*4.7,6.12,-7],color:'#ffedd3',control:'always',groupId:id}}))],
    hard(px,pz){const [x,z]=local(px,pz);return here(x,z)||inApron(x,z)},
    tickEntry(px,pz){
      const [x,z]=local(px,pz),now=performance.now(),dt=Math.min(.12,(now-last)/1000)
      last=now;inside=here(x,z)
      progress=Math.max(0,Math.min(1,progress+dt*(Math.abs(x)<3&&Math.abs(z)<4?3.4:-1.4)))
      for(const l of leaves)move(l)
    },
    walkAt(x,z){if(floor!=null)return walk(...local(x,z))},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>12||z< -17||z>1)return within(ring,px,pz)
      return (!here(x,z)&&within(ring,px,pz))||
        obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(X,Z)-floor
      if(!here(x,z)||feet<-.5||feet>9)return
      return {name,plans,id:'1',room:rooms[0].name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    }}
  function build(b,k){
    ground=k.ground
    if(k.offset)offset=k.offset
    floor=ground(X,Z)+.13
    for(let x=-10;x<=10;x+=2)for(let z=-16;z<=0;z+=2)
      floor=Math.max(floor,ground(...world(x,z))+.13)
    b.doors.push({...door,y:floor})
    apron=[]
    function vertex(i,j){
      const x=-1.9+i*.5,t=j/8,z=t*outer(x)
      const h=ground(...world(x,z))+.082
      return [x,j===0?floor:Math.max(h,floor*(1-t)+t*(ground(...world(x,outer(x)))+.082)),z]
    }
    function emit(p,q,r,c){
      apron.push([p,q,r])
      const convert=([x,y,z])=>{const [a,b]=world(x,z);return [a,y,b]}
      k.tri(convert(p),convert(q),convert(r),c)
    }
    for(let j=0;j<8;j++)for(let i=0;i<9;i++){
      const p=vertex(i,j),q=vertex(i+1,j),r=vertex(i+1,j+1),t=vertex(i,j+1)
      const color=j%2?'#c4b9ab':'#aaa497'
      emit(p,t,r,color);emit(p,r,q,color)
    }
    if(!k.store||!k.offset)return
    function solid(x,z,w,d,lo,hi,kind='smooth',sweepRadius){
      const [a,b]=world(x,z)
      return k.store.add(k.solid(a+offset.x,b+offset.z,w/2,d/2,angle,offset.y+floor+lo,
        offset.y+floor+hi,kind,{noGrip:true,sweepRadius}))
    }
    solid(0,-8,20,16,-.22,0,'roof')
    for(const [x,z,w,d,h] of blocks)solid(x,z,w,d,0,h)
    solid(0,0,3.2,.24,3.2,13)
    solid((station+10)/2,0,station-10,.2,-Infinity,13)
    solid(-(len-station+10)/2,0,len-station-10,.2,-Infinity,13)
    for(const l of leaves){
      l.hit=solid(l.row[0],l.row[2],1.6,.08,0,3.2,'smooth',2.5)
      move(l)
    }
  }
  function draw(b,{T,parent,box,top}){
    const y=floor??b.base+.13
    const root=new T.Group()
    root.position.set(X,y,Z);root.rotation.y=angle;parent.add(root)
    const covers=G.sys.rainCovers??=new Map()
    covers.set(root,[{x:0,z:-8,w:20,t:16,bottom:-.22,top:top-y}])
    function put(x,h,z,w,t,d,color,r=0){
      const [a,b]=world(x,z)
      box(a,y+h,b,w,t,d,angle+r,color)
    }
    // Polished slab field with narrow recessed stone joints. Each bay owns
    // one top face. The underside and collision stay continuous.
    put(0,-.125,-8,20,.19,16,'#777e80')
    for(let i=0;i<10;i++)for(let j=0;j<8;j++)
      put(-9+2*i,-.015,-1-2*j,1.991,.03,1.991,(i+2*j)%3?'#c2c5c1':'#bec4c2')
    for(const p of pieces)put(...p)
    // Recessed core lettering, inward-facing only. No implied street access.
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=160
    const ctx=canvas.getContext('2d')
    ctx.fillStyle=white;ctx.font='bold 122px sans-serif';ctx.textAlign='center'
    ctx.fillText('NVIDIA',384,125)
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    const label=new T.Mesh(new T.PlaneGeometry(4.8,1),
      new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
    label.position.set(0,3.12,-15.71);root.add(label)
    for(const [x,z,w,h] of seats)if(offset){
      const [a,d]=world(x,z)
      addBench(parent,new T.Matrix4().makeRotationY(angle)
        .scale(new T.Vector3(w/2.78,h/.52,1)).setPosition(a,y,d),offset,chairState)
    }
    const glass=new T.MeshPhongMaterial({color:0x99c1c7,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false})
    glass.forceSinglePass=true
    const metal=new T.MeshLambertMaterial({color:steel}),unit=new T.BoxGeometry(),plane=new T.PlaneGeometry()
    for(const l of leaves){
      const g=l.group=new T.Group();root.add(g);move(l)
      function mesh(geo,m,x,h,w,t){
        const o=new T.Mesh(geo,m)
        o.position.set(x,h,0);o.scale.set(w,t,.08);g.add(o)
      }
      mesh(plane,glass,0,1.6,1.52,3.06)
      for(const s of sides){
        mesh(unit,metal,s*.78,1.6,.04,3.2)
        mesh(unit,metal,0,1.6+s*1.565,1.6,.07)
      }
      mesh(unit,metal,0,1.03,1.6,.045)
    }
    for(const x of [-4.7,4.7]){
      const lamp=new T.PointLight(0xffedd3,42,14,2)
      lamp.position.set(x,6.12,-7);root.add(lamp)
    }
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release)
      covers.delete(root)
      for(const m of [glass,metal,unit,plane,texture,label.material])m.dispose()
      for(const l of leaves)if(l.group?.parent===root)l.group=null
    })
  }
  return {station,api,draw,build,get level(){return floor}}
}

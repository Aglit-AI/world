// map-ref: Q11550135 • Izushi Eirakukan, OSM way 827615178.
// http://eirakukan.com/wp/dl/heimenzu.pdf (July 2008 stage plan & section)
// http://eirakukan.com/?page_id=709 (two seating diagrams), ?page_id=149 (tour)
// https://my10.jp/images/eirakukan-10.jpg (road elevation, NOT the entrance)
// https://toyooka-theaterfestival.jp/area-venue/izushi/#eirakukan (WC)
// https://teket.jp/15370/55652 (stairs only). No passenger lift at this venue.
// Metres from the north sill, looking south. Room fit, lights, pit, stairs,
// entrance and WC positions estimated. The stage equipment is display-only.
import {G} from '../../../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../../../characters/look/palette.js'
import {buildCirculation} from '../../../../maps/submaps/buildCirculation.js'

const id='Q11550135',name='出石永楽館',revision='izushi-1'
const cedar='#71452e',sumi='#362524',cream='#dfc29b',roof='#46505d',blue='#8eafb8'
const edge=1.32,upper=3.7,stage=.7,pit=-2.35
const runs=[
  ['1','2',-1.9,1.2,-6.1,1.2,1.22],
  ['1','2',-9.48,10.5,-9.48,15.18,1.35],
  ['1','2',3.97,9.5,3.97,5.1,1.2],
  ['B1','1',6.1,19.8,6.1,15.6,1.35]
]
const decks=[
  [-10.35,.19,3.65,4.91],[-6.7,.19,4.8,.4],[-6.7,1.81,4.8,3.29],
  [-6.7,.59,.6,1.22],[-1.9,.19,6.58,4.91],
  [-10.35,5.1,2.63,5.4],[-10.35,10.5,.195,4.68],[-8.805,10.5,1.085,4.68],
  [-10.35,15.18,2.63,1.7],[2.24,5.1,1.13,4.4],[4.57,5.1,.11,4.4],[2.24,9.5,2.44,7.38]
]
const inBox=(x,z,[a,b,w,d])=>x>=a&&x<=a+w&&z>=b&&z<=b+d
const lower=[[-10.35,.02,15.03,16.98],[4.68,14.35,2.86,1.25],
  [4.68,15.6,.745,4.2],[6.775,15.6,.765,4.2]]
const below=[[-7.8,17.4,13.22,7],[5.42,19.8,2,4.6]]
const platform=[[-10.25,17,14.93,7.6],[1.93,5.4,1.28,11.6]]
const steps=[[-6.55,15.6,-6.55,17,1.42],[3.94,15.6,3.94,17,1.25],[2.57,4,2.57,5.4,1.28]]
function plansForVisit(){
  function plan(code,y,rects){
    const rooms=rects.map(([name,x,z,w,d],n)=>({name,x,z,w,d,id:code+'-'+n,kind:'hall',estimated:true}))
    return {building:id,revision:1,id:code,y,floorLabel:code+'F',rooms,
      features:[],doors:[],furniture:[],footprints:[],estimated:true,trainingEligible:false}
  }
  const b=plan('B1',pit,[['奈落',...below[0]],['',...below[1]]])
  const g=plan('1',0,[['',-10.35,0,3.1,4],['',-7.25,0,11.93,4],
    ['平桟敷',-10.35,4,12.28,13],['花道',1.93,4,1.28,13],
    ['',3.21,4,1.47,13],['舞台',...platform[0]],['',4.68,14.35,2.86,5.45]])
  g.doors.push([0,0,edge*2,0],[-3,4,2.2,0],[-7.25,2.89,0,1.44],[4.68,15,0,1.3])
  g.features.push({kind:'entrance',id:'lane',x:0,z:0,name:''},
    {kind:'restroom',id:'wc',name:'',x:-8.75,z:2.65,estimated:true})
  const gallery=plan('2',upper,[['枡席',-10.35,.19,15.03,4.91],
    ['',-10.35,5.1,2.63,11.78],['',2.24,5.1,2.44,11.78]])
  const plans=[b,g,gallery]
  runs.forEach(([a,c,x,z,u,v,w],i)=>{
    const from=plans.find(f=>f.id===a),to=plans.find(f=>f.id===c)
    const mark={id:'stairs-'+i,kind:'stairs',name:'',estimated:true}
    const h=to.y-from.y
    from.features.push({...mark,x,z,to:[c],flights:[{to:c,runs:[[x,z,u,v,w,h,Math.ceil(h/.165)]]}]})
    to.features.push({...mark,x:u,z:v,to:[a]})
    const r=w/2
    for(const f of [from,to])f.footprints.push({kind:'step',points:x===u?
      [[x-r,z],[x+r,z],[x+r,v],[x-r,v]]:[[x,z-r],[u,z-r],[u,z+r],[x,z+r]]})
  })
  for(const [x,z,u,v,w] of steps)g.footprints.push({kind:'step',points:
    [[x-w/2,z],[x+w/2,z],[u+w/2,v],[u-w/2,v]]})
  return plans
}

export function apply(data,frame,key,i,j){
  if(i!==14330||j!==6463)return
  // The PBF combines unrelated five-metre buildings. Match the entrance,
  // recessed NW corner, road wall, east return and southern spur together.
  const marks=[[35.46207251,134.87151146],[35.46208125,134.87161875],
    [35.46208125,134.87144172],[35.46184094,134.87147927],
    [35.46185842,134.87167776],[35.46175792,134.87150073]]
    .map(p=>frame.position(...p))
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.detailTier===1||b.protected||b.authored||b.profile||b.model||
       b.part||b.lift||b.tiered||b.inferred||b.residence||b.rim?.length!==1)continue
    const ring=b.rim[0]
    const ids=marks.map(([x,z])=>ring.findIndex(p=>Math.hypot(p[0]-x,p[1]-z)<.72))
    if(ids.includes(-1))continue
    const face=(a,c)=>ids[c]===(ids[a]+1)%ring.length?ids[a]:ids[a]===(ids[c]+1)%ring.length?ids[c]:-1
    const lane=face(0,1),road=face(2,3)
    if(lane<0||road<0)continue
    const [x,z]=ring[ids[0]],[u,v]=ring[ids[1]],l=Math.hypot(u-x,v-z)
    if(l<9||l>10.5)return
    install(b,ring,lane,road,(x+u)/2,(z+v)/2,(u-x)/l,(v-z)/l)
    return
  }
}
function install(b,ring,lane,road,ox,oz,dx,dz){
  const yaw=-Math.atan2(dz,dx)
  const at=(x,z)=>[ox+x*dx-z*dz,oz+x*dz+z*dx]
  const local=(x,z)=>[(x-ox)*dx+(z-oz)*dz,(z-oz)*dx-(x-ox)*dz]
  const plans=plansForVisit(),door={x:ox,z:oz,primary:true,width:2*edge,normal:Math.atan2(dz,-dx)}
  let floor,origin,ground,circulation,parts,leaves=[]
  const feet=()=>G.player.pos.y-origin.y-floor
  function find(x,z,y){
    if(x< -11||x>8||z<0||z>25||y< pit-.65||y>upper+2.6)return
    const stair=circulation.surface(x,z,y)
    if(stair!=null){
      const a=stair< pit/2?0:stair<upper/2?1:2
      return [a,stair]
    }
    if(y< -1.2&&below.some(r=>inBox(x,z,r)))return [0,pit]
    if(y>upper-1.2&&decks.some(r=>inBox(x,z,r)))return [2,upper]
    for(const [a,c,,v,w] of steps)if(Math.abs(x-a)<=w/2&&z>=c&&z<=v)return [1,stage*(z-c)/(v-c)]
    if(platform.some(r=>inBox(x,z,r)))return [1,stage]
    if(lower.some(r=>inBox(x,z,r))||z<=.02&&Math.abs(x)<=edge)return [1,0]
  }
  function paving(x,z){
    const d=Math.max(0,-z,Math.abs(x)-edge)
    return floor+(ground(...at(x,z))+.02-floor)*Math.min(1,d/2.7)
  }
  Object.assign(b,{name,anchor:door,height:6.9,shape:'flat',pitched:false,
    unknown:false,protected:true,authored:true,detailTier:1,tile:roof})
  b.campusArt={id,plans,entryId:id+'-north',door,approach:3,edgeHall:true,streetEdges:new Set([lane,road]),
    splitContact(i,wall){
      if(i!==lane)return false
      const [a,c]=ring[i],[u,v]=ring[(i+1)%ring.length]
      const s=local(a,c)[0]<0?-1:1
      wall(a,c,...at(s*edge,0))
      wall(...at(-s*edge,0),u,v)
      return true
    },
    blockedAt(p,q){
      const [x,z]=local(p,q)
      if(origin&&find(x,z,feet()))return z<.22&&Math.abs(x)>edge-.1
      let hit=false
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,c]=ring[i],[u,v]=ring[j]
        if((c>q)!==(v>q)&&p<a+(u-a)*(q-c)/(v-c))hit=!hit
      }
      return hit
    },
    tickEntry(p,q){
      const [x,z]=local(p,q)
      for(const leaf of leaves){
        if(!leaf.mesh)continue
        const target=Math.abs(feet())<1.4?Math.min(1,Math.max(0,(4-Math.hypot(x,z))/2)):0
        const delta=target-leaf.open
        if(!delta)continue
        leaf.open+=Math.sign(delta)*Math.min(Math.abs(delta),G.time.dt*3.5)
        const u=leaf.sign*(edge/2+leaf.open*(edge+.08))
        leaf.mesh.position.x=u
        const [a,c]=at(u,.15)
        leaf.gate.x=origin.x+a
        leaf.gate.z=origin.z+c
      }
    },
    walkAt(p,q){
      if(!origin)return
      const [x,z]=local(p,q)
      if(z<0&&z>=-3.55&&Math.abs(x)<4.78)return paving(x,z)
      const hit=find(x,z,feet())
      if(hit)return floor+hit[1]
    },
    mapAt(p,q,y){
      if(!origin)return
      const [x,z]=local(p,q),hit=find(x,z,y-.12)
      if(!hit)return
      const f=plans[hit[0]],r=f.rooms.find(a=>inBox(x,z,[a.x,a.z,a.w,a.d]))
      return {name,plans,id:f.id,x,z,room:r?.name||name,planAngle:-yaw,circulation}
    },
    roof(host,cap){
      return {clipped:true,height(x,z){
        const [p,q]=local(x,z)
        return cap+(q<25.6?Math.max(0,2.94-.36*Math.abs(p+2.9)):0)
      }}
    },
    interior(host,k){
      ground=k.ground
      origin=k.offset
      floor=host.base+.12
      host.doors.push({...door,y:floor})
      const contact=(x,z,w,d,lo,hi,kind='wall',extra)=>{
        if(!k.store)return
        const [p,q]=at(x,z)
        return k.store.add(k.solid(origin.x+p,origin.z+q,w/2,d/2,yaw,origin.y+floor+lo,origin.y+floor+hi,kind,extra))
      }
      leaves=[-1,1].map(sign=>({sign,open:0,gate:contact(sign*edge/2,.15,edge,.09,0,2.37,'smooth',
        {sweepRadius:2.2,noGrip:true})}))
      contact(0,0,2*edge,.19,2.38,6.78)
      parts=interior(plans,contact)
      circulation=parts.circulation
      // Full width apron blends with the alley. Leave the narrow west
      // approach on existing street grade, well clear of the adjacent house.
      const point=(x,z)=>{const [p,q]=at(x,z);return [p,paving(x,z),q]}
      for(let i=0;i<18;i++)for(let j=0;j<7;j++){
        const x=(i-9)*.53,z=-j*.5
        const a=point(x,z),c=point(x+.53,z),d=point(x+.53,z-.5),e=point(x,z-.5)
        const tint=j===0?'#aba99f':['#898780','#918e82','#85847d'][(i+2*j)%3]
        k.tri(a,c,d,tint);k.tri(a,d,e,tint)
      }
    },
    wall(){},
    drawElevation(host,k){
      if(k.i===lane){
        if(parts)mount(k,parts,leaves,origin,floor,yaw,at)
      }else side(k,k.i===road,local)
      return true
    }
  }
}

// The district owns the perimeter. Only partition and stair contacts are
// added here. Coordinates for the seats feed both addBench and floor maps.
function interior(plans,contact){
  const solids=[],chairs=[],lamps=[]
  const [b,g,h]=plans
  for(const f of plans)f.furniture.length=0
  const box=(...args)=>solids.push(args)
  const slab=(x,y,z,w,d)=>{
    box(x,y-.085,z,w,.17,d,'#91603a')
    contact(x,z,w,d,y-.17,y,'roof')
  }
  const wall=(x,z,w,d,lo,hi,color)=>{
    box(x,(hi+lo)/2,z,w,hi-lo,d,color)
    contact(x,z,w,d,lo,hi)
  }
  const circulation=buildCirculation(plans,{slab,wall,covered:(_,r)=>r.kind==='hall'})
  for(const [list,y] of [[lower,0],[platform,stage],[decks,upper],[below,pit]]){
    for(const [a,c,w,d] of list)slab(a+w/2,y,c+d/2,w,d)
  }
  for(const [x,z,u,v,w] of steps)for(let i=0;i<5;i++)
    slab(x,(i+1)*stage/5,z+(i+.5)*(v-z)/5,w,(v-z)/5+.003)
  for(const [from,to,x,z,u,v,w] of runs){
    const a=plans.find(f=>f.id===from).y,c=plans.find(f=>f.id===to).y
    for(const side of [-1,1])for(let i=0;i<18;i++){
      const t=(i+.5)/18,y=a+(c-a)*t
      const p=x+(u-x)*t+(u===x?side*w/2:0),q=z+(v-z)*t+(v===z?side*w/2:0)
      const l=u===x?.07:Math.abs(u-x)/18,d=v===z?.07:Math.abs(v-z)/18
      wall(p,q,l,d,y-.13,y+.11,cedar)
      box(p,y+.85,q,l,.076,d,cedar)
      if(!(i%3))wall(p,q,.06,.06,y,y+.84,sumi)
    }
  }
  // Foyer with central door to the mats, a stair on the left, and the
  // multipurpose restroom. The fixture location is an estimate.
  for(const [a,c] of [[-10.35,-4.1],[-1.9,1.9],[3.22,4.68]])
    wall((a+c)/2,4,c-a,.14,0,3.5,cedar)
  wall(-7.25,1.08,.14,2.16,0,3.5,cream)
  wall(-7.25,3.8,.14,.38,0,3.5,cream)
  wall(-7.25,2.89,.14,1.44,2.3,3.5,cedar)
  wall(-8.87,.25,3.12,.15,0,3.5,cream)
  wall(-10.34,2.1,.15,3.87,0,3.5,cream)
  wall(-9.62,1.05,.68,.82,0,.45,'#eee8da')
  box(-9.62,.7,.74,.68,.54,.24,'#eee8da')
  box(-9.62,.47,1.06,.4,.025,.47,'#8d928f')
  wall(-8.19,.63,1.04,.54,0,.85,'#f0efe5')
  box(-8.19,1.43,.36,.97,.94,.045,'#a0b6bd')
  for(const z of [1,1.55])box(-10.18,.86,z,.055,.41,.055,sumi)
  box(-10.18,1.06,1.28,.055,.055,.65,sumi)
  g.furniture.push([-9.62,1.05,.68,.82],[-8.19,.63,1.04,.54])
  // Keep the roofed utility extension and unobserved backstage rooms closed.
  wall(-2.78,24.68,15.08,.19,0,6.65,cedar)
  wall(4.72,20.12,.14,8.94,0,6.6,cedar)
  wall(6.12,14.34,2.94,.14,0,3.28,cream)
  wall(6.08,19.89,2.87,.14,0,3.28,cedar)
  wall(5.41,17.7,.095,4.2,0,1,cedar)
  wall(6.79,17.7,.095,4.2,0,1,cedar)
  // Counter rails, timber uprights and shoe cubbies flank the open axis.
  for(const x of [-1.57,1.57])wall(x,.45,.13,.13,0,3.5,cedar)
  for(let i=0;i<6;i++)box(2.1,.18+i*.3,3.84,1.28,.05,.33,cedar)
  for(const x of [1.57,2.1,2.67])box(x,.93,3.84,.05,1.56,.33,cedar)
  for(const x of [-7.72,2.24]){
    for(const z of [5.1,10.4,16.82])wall(x,z,.135,.135,0,6.7,sumi)
    for(let n=0;n<13;n++)lamps.push([x,3,5.5+n*.895,.31,'gallery'])
  }
  const rail=(x,z,w,d)=>{
    contact(x,z,w,d,upper,upper+1.02)
    for(const y of [.14,.61,1])box(x,upper+y,z,w,.078,d,cedar)
    const count=Math.ceil(Math.max(w,d)/1.45)
    for(let i=0;i<=count;i++)box(x+(w>d?w*(i/count-.5):0),upper+.52,
      z+(w<d?d*(i/count-.5):0),.085,1.04,.085,cedar)
  }
  for(const x of [-7.72,2.24])rail(x,11,.1,11.8)
  rail(-2.74,5.1,9.96,.1)
  rail(-4,.59,4.2,.08);rail(-4,1.81,4.2,.08);rail(-1.9,1.2,.08,1.22)
  rail(-8.805,12.84,.085,4.68);rail(-9.48,10.5,1.35,.085)
  rail(3.37,7.3,.085,4.4);rail(3.97,9.5,1.2,.085)
  for(const x of [-9.25,3.44])rail(x,16.88,2.76,.08)
  // Tatami and indigo floor cushions. Gaps reserved at the rear, centre
  // and cross aisles; count reduced from the published seating chart.
  const cushion=(f,x,z,angle=0)=>{
    const y=f.y
    box(x,y+.096,z,.535,.134,.49,'#363649',angle)
    for(const a of [-.14,.14])for(const c of [-.13,.13])
      box(x+a,y+.166,z+c,.068,.01,.068,'#aea482',.785)
    chairs.push([x,y,z,angle])
    f.furniture.push([x,z,.535,.49])
  }
  for(let row=0;row<12;row++){
    const z=5.08+.835*row+.32*Math.floor(row/4)
    for(const x of [-5.54,-.43]){
      box(x,.016,z,3.91,.032,.81,'#bea674')
      box(x,.04,z+.395,3.94,.055,.042,cedar)
      for(let j=0;j<6;j++)cushion(g,x+(j-2.5)*.628,z)
    }
  }
  for(let j=0;j<6;j++)cushion(g,-9.85,4.75+j*.85,Math.PI/2)
  for(let row=0;row<2;row++)for(let j=0;j<16;j++)
    cushion(h,-7.18+j*.607,2.42+row*.74)
  for(let j=0;j<11;j++)cushion(h,4.21,10.13+j*.59,-Math.PI/2)
  for(let j=0;j<8;j++)cushion(h,-9.87,5.5+j*.6,Math.PI/2)
  // Stage sill and the fixed hanamichi are 700 mm above the mat floor.
  for(const [a,c] of [[-10.25,-7.26],[-5.84,1.93]])
    wall((a+c)/2,17,c-a,.12,0,.69,cedar)
  for(const x of [1.96,3.18])wall(x,11.2,.065,11.55,0,.69,cedar)
  for(let n=0;n<8;n++)box(2.57,.71,6.1+1.44*n,1.28,.019,1.435,n%2?'#895332':'#915c39')
  for(let j=0;j<23;j++)box(-9.92+j*.636,.704,20.8,.632,.008,7.48,j%2?'#a2754c':'#ae7c51')
  for(let j=0;j<18;j++)box(-2.8,6.54,17.2+j*.4,14.98,.075,.059,cedar)
  for(let j=0;j<34;j++)box(-10+j*.434,6.58,20.8,.05,.055,7.5,sumi)
  for(const x of [-8.63,3.04]){
    for(let j=0;j<5;j++)box(x+(j-2)*.21,3.37,17.57+(j%2)*.09,.21,5.28,.24,'#24222b')
    for(let j=0;j<3;j++)lamps.push([x,5.88,19+j*2,.26,'stage'])
  }
  // The two-level musicians' screen on the audience's right.
  wall(-9.4,19.25,1.58,2.64,stage,1.38,cedar)
  for(const y of [1.46,3.49,5.61])box(-9.38,y,19.25,1.68,.14,2.8,sumi)
  for(let i=0;i<17;i++)box(-8.58,3.5,17.98+i*.16,.057,4.08,.04,cedar)
  // Naraku tour pit. An open path from the east stair skirts the machinery.
  wall(-7.82,20.9,.13,7.12,pit,.5,'#645549')
  wall(-1.16,17.4,13.36,.16,pit,.5,'#645549')
  wall(-.18,24.45,15.25,.16,pit,.5,'#645549')
  wall(5.41,18.59,.1,2.41,pit,0,cedar)
  wall(7.42,22.12,.13,4.68,pit,0,cedar)
  wall(-2.6,20.96,.35,.35,pit,.48,cedar)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    box(-2.6+1.58*Math.cos(a),.21,20.96+1.58*Math.sin(a),3.18,.2,.17,cedar,-a)
  }
  for(const x of [-6.28,1.07])for(const z of [18.1,23.76])wall(x,z,.16,.16,pit,.52,cedar)
  for(const x of [-5,0,3.82])lamps.push([x,-.14,23.3,.19,'pit'])
  for(const z of [6.4,11.2,15.9])lamps.push([-2.8,5.98,z,.43,'house'])
  lamps.push([-.25,2.8,2.65,.25,'foyer'],[-8.6,2.86,2.31,.23,'wc'])
  return {solids,chairs,lamps,circulation}
}

// Wall intervals are cut before adding any pane. Closed shutters, shadows,
// plaster and solid shop fronts never act as a proxy for window glass.
function side(k,road,local){
  const {x,z,u,v,l,base,box}=k
  const flip=road&&local(x,z)[1]>local(u,v)[1]
  const ax=flip?u:x,az=flip?v:z,dx=(u-x)/l*(flip?-1:1),dz=(v-z)/l*(flip?-1:1)
  const yaw=-Math.atan2(dz,dx)
  function band(s,y,t,w,h,depth,color){
    box(ax+dx*s-dz*t,base+y,az+dz*s+dx*t,w,h,depth,yaw,color)
  }
  band(l/2,-1.35,0,l,2.94,.2,'#5a554e')
  if(!road){
    band(l/2,3.51,0,l,6.78,.16,cream)
    if(l>1){
      for(const y of [.22,2.68,5.96,6.82])band(l/2,y,0,l,.13,.235,sumi)
      const count=Math.ceil(l/1.67)
      for(let i=0;i<count;i++)band((i+.5)*l/count,3.47,0,.098,6.69,.212,cedar)
      for(let i=0;i<11;i++)band(l/2,.37+i*.16,0,l,.151,.185,i%2?cedar:'#674332')
    }
    return
  }
  // West road display bay. The entry is around the corner in the lane.
  const gate=3.1
  function pane(s,y,w,h,key){
    const {T,parent}=k
    const glass=new T.Mesh(new T.PlaneGeometry(w,h),
      new T.MeshPhongMaterial({color:0xf2f3ec,transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false}))
    glass.rotation.y=yaw
    glass.position.set(ax+dx*s,base+y,az+dz*s)
    glass.userData={componentId:id+'/road-'+key,revision,glass:true,lightSource:false}
    parent.add(glass)
    parent.addEventListener('removed',()=>glass.material.dispose())
  }
  for(const [lo,hi] of [[0,.84],[5.36,8.2],[14.8,16.1],[19.6,l]])
    band((lo+hi)/2,1.67,0,hi-lo,3.1,.18,cream)
  for(const [lo,hi] of [[8.2,14.8],[16.1,19.6]]){
    const m=(lo+hi)/2,w=hi-lo
    band(m,1.065,0,w,1.89,.18,cream)
    band(m,2.91,0,w,.62,.18,cream)
    pane(m,2.305,w,.59,'transom-'+lo)
    for(const y of [2.025,2.59])band(m,y,0,w,.068,.21,sumi)
    const n=Math.round(w/.68)
    for(let j=0;j<=n;j++)band(lo+j*w/n,2.305,0,.059,.59,.14,cedar)
  }
  band(gate,1.67,-.12,4.52,3.1,.16,cedar)
  for(let i=0;i<=20;i++)band(.84+i*.226,1.64,.006,.034,2.98,.08,sumi)
  for(const y of [.26,1.11,2.87,3.22])band(gate,y,.07,4.54,.11,.16,sumi)
  band(l/2,3.61,0,l,.78,.18,cream)
  // Six shutter pairs. Deflections at the jambs are open to air, not a
  // blue glass tint. Glass is a separate plane at the opening datum.
  let left=0
  for(let j=0;j<6;j++){
    const s=7.82+j*2.29,end=s-.58
    band((left+end)/2,4.69,0,end-left,1.38,.18,cream)
    for(const sign of [-1,1]){
      band(s+sign*.58,4.69,0,.075,1.41,.26,sumi)
      band(s+sign*.64,4.69,.29,.064,1.44,.57,blue)
      for(let n=0;n<11;n++)band(s+sign*.64,4.08+n*.119,.3,.092,.025,.54,'#7598a4')
    }
    for(const y of [4,4.69,5.38])band(s,y,0,1.2,.052,.18,cedar)
    band(s,4.69,0,.043,1.35,.09,sumi)
    pane(s,4.69,1.12,1.38,'light-'+j)
    left=s+.58
  }
  band((left+l)/2,4.69,0,l-left,1.38,.18,cream)
  band(l/2,6.14,0,l,1.52,.18,cream)
  band(gate,4.44,.105,5.74,2.4,.085,'#593622')
  for(let j=0;j<44;j++)band(.37+j*.127,4.43,.17,.053,2.3,.035,cedar)
  for(const s of [.23,1.98,4.21,5.98])band(s,3.99,.43,.13,3.7,.15,sumi)
  for(const y of [3.31,3.61,3.94,5.57])band(gate,y,.46,5.92,.102,.12,cedar)
  for(const [s,y,w] of [[gate,3.19,6.2],[gate,5.72,6.6],[l/2,6.77,l+.48]]){
    band(s,y,.3,w,.145,.94,roof)
    band(s,y-.14,.7,w,.1,.135,sumi)
  }
  // Weathered screen below the shutters.
  for(let j=0;j<10;j++)band((l+5.42)/2,.35+.165*j,.23,l-5.42,.151,.085,j%2?'#786758':'#826e5b')
  for(let s=5.5;s<l;s+=1.7)band(s,1.01,.29,.09,1.86,.085,sumi)
}

function grain(T){
  const bytes=new Uint8Array(128*64*4)
  for(let row=0;row<64;row++)for(let col=0;col<128;col++){
    const v=213+12*Math.sin(row*2.4+Math.sin(col/28))+9*Math.cos(row*7+col*.07)+
      5*Math.sin(21*col+5*row)+(row%16?0:-40)
    bytes.set([v,v,v,255],4*(128*row+col))
  }
  const map=new T.DataTexture(bytes,128,64)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.needsUpdate=true
  return map
}
function mount(k,parts,leaves,origin,floor,yaw,at){
  const {parent,T,box}=k,root=new T.Group(),[ox,oz]=at(0,0)
  root.name=name
  root.position.set(ox,floor,oz)
  root.rotation.y=yaw
  parent.add(root)
  const painted=parts.solids.slice(),wood=grain(T)
  const paint=new T.MeshStandardMaterial({map:wood,roughness:.84})
  const glazing=new T.MeshPhongMaterial({color:0xe6f2f3,transparent:true,opacity:.22,
    depthWrite:false,side:T.DoubleSide,shininess:52})
  const frameMat=new T.MeshStandardMaterial({color:cedar,map:wood,roughness:.74})
  const metadata=root.userData={id,revision,lights:[],components:[]}
  const mark=(mesh,part,glass=false,lightSource=false)=>{
    mesh.userData={componentId:id+'/'+part,revision,glass,lightSource}
    metadata.components.push(mesh.userData)
    return mesh
  }
  const add=(...args)=>painted.push(args)
  const pane=(owner,part,x,y,z,w,h,angle=0)=>{
    const mesh=mark(new T.Mesh(new T.PlaneGeometry(w,h),glazing),part,true)
    mesh.position.set(x,y,z);mesh.rotation.y=angle;owner.add(mesh)
  }
  const light=(x,y,z,d,group)=>{
    const [p,q]=at(x,z)
    box(p,floor+y,q,d*.68,d*.8,d*.68,yaw,LANTERN)
    const key=group+'-'+metadata.lights.length
    metadata.lights.push({id:key,position:[x,y,z],kind:'lantern',control:'dusk',
      floorId:group==='pit'?'B1':group==='lane'?'outdoor':'1',group,color:'#ffe1ac',lightSource:true})
    for(const s of [-1,1])add(x,y+s*d*.5,z,d*.49,.049,d*.49,sumi)
    add(x,y+d*.7,z,.037,d*.34,.037,sumi)
  }
  // Sliding glass leaves use swept physical contacts. Fixed sidelights
  // have no backing wall. The curtain is split clear of the opening.
  const half=k.l/2
  for(const sign of [-1,1]){
    const w=half-3.21
    add(sign*(3.21+w/2),1.21,0,w,2.42,.16,cream)
    add(sign*(edge+3.21)/2,.43,0,3.21-edge,.86,.13,cedar)
    pane(root,'sidelight-'+sign,sign*(edge+3.21)/2,1.62,0,3.21-edge,1.52)
    for(let i=0;i<=6;i++)add(sign*(edge+i*(3.21-edge)/6),1.22,-.02,.052,2.44,.116,sumi)
    for(const y of [.88,1.4,1.92,2.36])add(sign*2.26,y,-.02,1.91,.062,.13,cedar)
    for(const x of [1.42,3.33,half-.15])add(sign*x,1.33,-.51,.126,2.65,.125,cedar)
    add(sign*1.66,1.92,-.46,.48,1.07,.06,'#1c2537')
  }
  for(const leaf of leaves){
    const group=new T.Group()
    group.position.set(leaf.sign*edge/2,0,.15)
    const bar=(x,y,w,h)=>{
      const beam=mark(new T.Mesh(new T.BoxGeometry(w,h,.08),frameMat),'slider-rail-'+leaf.sign+'-'+group.children.length)
      beam.position.set(x,y,0);group.add(beam)
    }
    pane(group,'entry-'+leaf.sign,0,1.59,0,edge-.06,1.52)
    bar(0,.4,edge,.8)
    for(const x of [-.63,-.21,.21,.63])bar(x,1.56,.044,1.55)
    for(const y of [.82,1.35,1.88,2.34])bar(0,y,edge,.054)
    root.add(group);leaf.mesh=group
  }
  add(0,2.99,0,k.l,1.18,.18,cedar)
  add(0,2.79,-.5,k.l+.36,.15,1.25,roof,0,-.19)
  add(0,2.61,-1.08,k.l+.43,.14,.14,sumi)
  for(let i=-5;i<=5;i++){
    const x=i*.722
    const lantern=mark(new T.Mesh(new T.SphereGeometry(.217,12,9),
      new T.MeshStandardMaterial({color:'#b82921',emissive:k.night?0x8b1809:0x280300,transparent:true,opacity:.88})),
      'lantern-paper-'+i,false,false)
    lantern.scale.y=1.12;lantern.position.set(x,2.27,-.78);root.add(lantern)
    light(x,2.27,-.78,.45,'lane')
  }
  let last=-half
  for(let j=-1;j<=1;j++){
    const x=j*2.34
    add((last+x-.64)/2,4.36,0,x-.64-last,1.56,.17,cedar)
    pane(root,'north-upper-'+j,x,4.36,0,1.28,1.56)
    for(const s of [-1,1]){
      add(x+s*.66,4.36,0,.092,1.62,.22,sumi)
      add(x+s*.88,4.36,-.23,.61,1.56,.075,blue,-s*.78)
    }
    add(x,4.36,0,.05,1.56,.09,cedar)
    add(x,4.36,0,1.28,.056,.093,cedar)
    last=x+.64
  }
  add((last+half)/2,4.36,0,half-last,1.56,.17,cedar)
  add(0,5.96,0,k.l,1.64,.17,cedar)
  for(let i=0;i<11;i++)add(0,5.18+i*.146,-.105,k.l,.025,.045,sumi)
  for(const [x,y,z,d,g] of parts.lamps)light(x,y,z,d,g)
  for(const [x,y,z,angle] of parts.chairs){
    const [a,c]=at(x,z),m=new T.Matrix4().makeRotationY(yaw+angle)
    m.scale(new T.Vector3(.54/2.78,.164/.52,.5)).setPosition(a,floor+y,c)
    addBench(parent,m,origin)
  }
  const disk=mark(new T.Mesh(new T.CylinderGeometry(3.3,3.3,.055,72),
    new T.MeshStandardMaterial({color:'#b88755',map:wood})),'turntable')
  disk.position.set(-2.6,.69,20.96);root.add(disk)
  for(const [r,y] of [[3.3,.722],[3.2,.03],[2.64,-.09]]){
    const hoop=mark(new T.Mesh(new T.TorusGeometry(r,y>0?.019:.088,6,72),frameMat),'ring-'+r)
    hoop.position.set(-2.6,y,20.96);hoop.rotation.x=Math.PI/2;root.add(hoop)
  }
  const wheel=mark(new T.Mesh(new T.TorusGeometry(.74,.064,8,36),frameMat),'trap-wheel')
  wheel.position.set(-1,-1.21,23.27);root.add(wheel)
  for(let j=0;j<4;j++)add(-1,-1.21,23.27,1.55,.066,.08,cedar,0,0,j*Math.PI/4)
  for(let j=0;j<20;j++){
    add(-2.7,6.42,4.8+j*.62,15.34,.09,.095,sumi)
    if(j%2===0)for(const sign of [-1,1]){
      const x=-2.74+sign*5.34,z=5.64+j*.607
      add(x,5.87,z,.12,1.35,1.15,cream,0,0,-sign*.32)
      for(let m=-1;m<=1;m++)add(x-sign*(.09+m*.086),5.87+m*.26,z,.045,.17,.26,
        j%4?'#713c27':'#363948',0,0,-sign*.32)
    }
  }
  // Fired-tile roof courses over the hall, with smaller projecting wings.
  for(const side of [-1,1]){
    const angle=-side*Math.atan(.36)
    add(-2.9+side*4.17,8.22,12.4,8.94,.21,28.6,roof,0,0,angle)
    for(let i=0;i<97;i++)add(-2.9+side*4.17,8.36,-1.73+i*.294,8.94,.095,.098,'#576475',0,0,angle)
    for(const z of [-.075,25.47])for(let j=0;j<20;j++){
      const h=2.94*(1-(j+.5)/20)
      add(-2.9+side*.4*(j+.5),6.78+h/2,z,.405,h,.18,cedar)
    }
  }
  add(-2.9,9.89,12.4,.36,.31,28.95,roof)
  add(6.54,6.93,19.65,3.4,.32,11.84,roof)
  add(-4.85,6.92,29.06,7.81,.3,7.68,roof)
  add(-8.74,6.9,33.59,2.18,.26,2.88,roof)
  const batch=mark(new T.InstancedMesh(new T.BoxGeometry(),paint,painted.length),'woodwork')
  const pose=new T.Object3D(),color=new T.Color()
  painted.forEach(([x,y,z,w,h,d,c,ry=0,rx=0,rz=0],i)=>{
    pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz,'YXZ')
    pose.scale.set(w,h,d);pose.updateMatrix()
    batch.setMatrixAt(i,pose.matrix);batch.setColorAt(i,color.set(c))
  })
  root.add(batch)
  parent.addEventListener('removed',()=>{
    const materials=new Set()
    root.traverse(o=>{if(o.material)materials.add(o.material)})
    for(const m of materials)m.dispose()
    wood.dispose()
  })
}

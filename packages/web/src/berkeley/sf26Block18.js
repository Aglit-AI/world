// 826 Valencia, Woodland Creature Outfitters, 1310 Fourth Street.
// OSM contributors via OpenFreeMap 20261220_080001_pt 14/2621/6332.
// Multipart feature 78145350, west parcel 8711021, 22 m mapped height.
// East edge (3400,3865) to (3408,3991), return from (3394,3865).
// https://data.sfgov.org/resource/3mea-di5p.json?address=1310%2004TH%20ST
// https://www.826valencia.org/ (Mission Bay storefront and address)
// https://www.826valencia.org/wp-content/uploads/2024/08/Mission-Bay-by_Celso_Rojas_04.jpg
// https://www.826valencia.org/wp-content/uploads/2019/02/IMG_20190219_170404.jpg
// Interior views inform the full-height glass, dark grid and branching wood.
// SF parcel 8711021, EAS 741381 (2026 lookup): high confidence address,
// projected 2.34 m south of north corner. The Rojas photo (2024 upload,
// capture date unknown) shows ONE leaf, north hinge, opaque transom,
// narrow sidelights and gold botanical film. High confidence layout,
// low confidence dimensions: scale from a nominal 2.3 m door, not a survey.
import {addBench} from '../worlds/earth/benches.js'

// Ground floor only. s increases south along the mapped wall, d east.
// 2019/02 photo above: communal tables and yellow/blue shell chairs.
// 2024/08 Rojas: polished warm floor, exposed structure, linear lighting.
// High confidence objects, low confidence layout, count and dimensions.
// Keep the entrance aisle open into the teaching area. The rear limit
// is an estimate, not evidence of a partition or of the full tenancy.
function groundPlan(rings,origin,dx,dz){
  const width=10.8,left=1.79,right=2.89,mid=(left+right)/2
  let depth=7.2
  // Clip the estimated room against every return and courtyard boundary
  // across the shop span, including oblique segments crossing both ends.
  for(const ring of rings){
    const local=ring.map(([x,z])=>[(x-origin[0])*dx+(z-origin[1])*dz,
      (z-origin[1])*dx-(x-origin[0])*dz])
    for(let i=0;i<local.length;i++){
      const [s,t]=local[i],[u,v]=local[(i+1)%local.length]
      if(Math.max(s,u)<.12||Math.min(s,u)>width-.12)continue
      const clip=x=>s===u?0:Math.max(0,Math.min(1,(x-s)/(u-s)))
      for(const k of [clip(.12),clip(width-.12),...(s===u?[1]:[])]){
        const distance=t+k*(v-t)
        if(distance>.01)depth=Math.min(depth,distance-.14)
      }
    }
  }
  const opening={id:'fourth-street',s:mid,d:0,width:right-left,head:2.36,sill:0}
  const floors=[[width/2,-depth/2,width,depth],[mid,.62,2.6,1.24]]
  const walls=[[width/2,-depth,width,.1],[.05,-depth/2,.1,depth],[width-.05,-depth/2,.1,depth]]
  const tables=[],chairs=[]
  for(let t=2.72;t<depth-1.06;t+=2.2){
    for(const s of [4.85,8.55]){
      tables.push([s,-t,1.52,.84])
      for(const side of [-1,1])chairs.push([s+side*1.08,-t,.46,.48,-side])
    }
  }
  if(!tables.length&&depth>=2.35){
    // A narrow return can only accommodate a small window-side worktable.
    tables.push([5.23,-.68,1.52,.84])
    for(const side of [-1,1])chairs.push([5.23+side*1.08,-.68,.46,.48,-side])
  }
  const trees=[[3.71,2.06],[6.74,2.32],[9.87,1.85]]
  // interiorPilot map axes: v is along the frontage, -u into the building.
  // Supply the owning room adapter with the same solids used for walking.
  const sourceIds=['826-mission-bay-2019-02','826-rojas-2024-08']
  const floor={building:id,id:id+'-G',y:0,revision:'detail96-2',estimated:true,
    trainingEligible:false,sourceIds,confidence:1,features:[],furniture:[],
    doors:[[0,0,opening.width,0]],footprints:[],rooms:[]}
  const [center,out,span,run]=floors[0]
  floor.rooms.push({id:id+'-writing',kind:'hall',name:'Writing room',
    x:center-mid-span/2,z:-out-run/2,w:span,d:run,sourceIds})
  function footprints(rects,kind){
    rects.forEach(([s,d,w,t],i)=>{
      const x=s-mid-w/2,z=-d-t/2
      floor.footprints.push({id:id+'-'+kind+'-'+i,kind,sourceIds,
        points:[[x,z],[x+w,z],[x+w,z+t],[x,z+t]]})
    })
  }
  footprints(walls,'wall')
  footprints(tables,'table')
  footprints(chairs,'chair')
  footprints(trees.map(([s])=>[s,-.74,.18,.18]),'column')
  function mapAt(u,v){
    return {name:'826 Valencia Mission Bay',room:'Writing room',id:floor.id,
      plans:[floor],x:v,z:-u,outline:true,orientation:'Estimated from photographs'}
  }
  return {id:floor.id,units:'m',estimated:true,width,depth,left,right,mapAt,
    head:opening.head,opening,floors,walls,tables,chairs,trees,bench:[7.125,1.04,2.23,.49]}
}
const id='sf-1310-fourth-woodland'
const metal='#28383d', sand='#d7ccbc', oak='#bd8850', light='#ffe0a1'

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6332)return
  const start=frame.position(37.771694265,-122.391428947)
  const end=frame.position(37.771159979,-122.391386032)
  const near=([x,z],[a,c])=>Math.hypot(x-a,z-c)<.8
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(!ring||b.part||b.lift||b.residence)continue
    for(let n=0;n<ring.length;n++){
      const p=ring[n],q=ring[(n+1)%ring.length]
      const reverse=near(p,end)&&near(q,start)
      if(!reverse&&!(near(p,start)&&near(q,end)))continue
      if(b.campusArt||b.authored||b.model||b.profile||b.art)return
      const [a,c]=reverse?q:p,[e,g]=reverse?p:q
      const length=Math.hypot(e-a,g-c),dx=(e-a)/length,dz=(g-c)/length
      const point=(s,d=0)=>[a+s*dx+d*dz,c+s*dz-d*dx]
      const plan=groundPlan(b.rim,[a,c],dx,dz)
      if(plan.depth<1.65)return
      const {left,right}=plan
      const mid=(left+right)/2
      b.name??='826 Valencia Mission Bay'
      b.campusArt={id,floorPlan:plan,entryId:id,streetEdges:new Set([n]),faces:new Map([[n,{reverse}]]),
        // The custom elevation replaces the renderer's solid wall. Do not
        // open a segmented roof edge whose backing cannot be replaced.
        splitContact(i,wall){
          if(i!==n||(b.segments?.[n]??1)!==1)return false
          wall(...point(0),...point(left))
          wall(...point(right),...point(length))
          return true
        },
        interior(h,{ground,store,offset,solid}){
          if(h.segments?.[n]!==1)return
          const level=ground(...point(mid,.32))+.045
          h.campusArt.level=level
          h.campusArt.seatOrigin=store?offset:null
          if(!store)return
          const add=(s,d,w,t,lo,hi,kind)=>{
            const [x,z]=point(s,d)
            store.add(solid(x+offset.x,z+offset.z,w/2,t/2,-Math.atan2(dz,dx),
              offset.y+level+lo,offset.y+level+hi,kind))
          }
          for(const rect of plan.floors)add(...rect,-.18,0,'floor')
          for(const rect of plan.walls)add(...rect,0,3.96,'wall')
          for(const rect of plan.tables)add(...rect,0,.76,'wall')
          for(const [s,d,w,t] of plan.chairs)add(s,d,w,t,0,.84,'wall')
          for(const [s,h] of plan.trees)add(s,-.74,.18,.18,0,h+.62,'wall')
          add(...plan.bench,0,.49,'wall')
          add(left-.055,.61,.08,1.1,0,plan.head,'wall')
        },
        drawElevation(h,k){
          if(k.i!==n||k.top-k.base<4.5)return false
          woodland(h,{...k,wall:k.top})
          return true
        },
        wall(h,k){
          // Unsupported subdivision retains its closed shell and no marker.
          if(k.i===n)woodland(h,k)
        }}
      return
    }
  }
}

function woodland(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {box,quad,base,l}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  const top=k.wall-base
  if(top<4.5)return
  // Along the street to the south, out towards the east.
  const at=(s,y,d)=>[x+s*dx+d*dz,base+y,z+s*dz-d*dx]
  function bar(s,y,d,w,h,t,c){box(...at(s,y,d),w,h,t,yaw,c)}
  function panel(a,r,y,h,d,c){
    quad(at(a,y+h,d),at(r,y+h,d),at(r,y,d),at(a,y,d),c)
  }

  const plan=b.campusArt.floorPlan
  const {left,right,head,width,depth}=plan
  const mid=(left+right)/2, level=(b.campusArt.level??base+.045)-base
  const room=(s,y,d,w,h,t,c)=>box(...at(s,level+y,d),w,h,t,yaw,c,'pane')
  if(k.T){
    // Replace the missing backing outside the shop, above and below it.
    bar((l+width)/2,(top-9)/2,-.12,l-width,top+9,.24,sand)
    bar(width/2,(top+level+3.94)/2,-.12,width,top-level-3.94,.24,sand)
    bar(width/2,(level-9)/2,-.12,width,9+level,.24,metal)
    const [mx,,mz]=at(mid,0,0)
    b.doors.unshift({id,openingId:plan.opening.id,floorPlan:plan,x:mx,z:mz,normal:Math.atan2(dz,-dx),length:right-left,primary:true})
    for(const [s,d,w,t] of plan.walls)room(s,1.98,d,w,3.96,t,'#536862')
    room(width/2,3.91,-depth/2,width,.1,depth,'#716e63')
    // Butt-jointed warm floor courses. The landing meets the same datum.
    for(const [s,d,w,t] of plan.floors){
      const cols=d<0?18:2,rows=d<0?Math.ceil(t/1.55):2
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const tone=d<0?['#ae805b','#b78964','#b38562','#b98861'][(i*3+j+i*j)%4]:
          (i===j?'#bdbab1':'#c9c6bd')
        room(s-w/2+(i+.5)*w/cols,-.09,d-t/2+(j+.5)*t/rows,w/cols,.18,t/rows,tone)
      }
    }
    for(const [s,d,w,t] of plan.tables){
      room(s,.725,d,w,.07,t,'#dfbf92')
      for(const i of [-1,1])for(const j of [-1,1])
        room(s+i*.63,.345,d+j*.32,.055,.69,.055,metal)
    }
    for(const [s,d,w,t,facing] of plan.chairs){
      const colour=facing>0?'#e3ae3e':'#648da3'
      room(s,.435,d,w,.05,t,colour)
      room(s-facing*.205,.65,d,.05,.38,t,colour)
      for(const i of [-1,1])for(const j of [-1,1])
        room(s+i*.17,.205,d+j*.18,.031,.41,.031,metal)
    }
    room(mid,.006,.04,right-left,.012,.12,'#90958f')
    for(const s of [4.1,7.75]){
      room(s,3.58,-1.3,1.6,.09,.12,metal)
      room(s,3.52,-1.3,1.51,.035,.09,light)
    }
    // One transparent mesh, with no triangles in the opening. The leaf
    // stands open against the north jamb, perpendicular to the facade.
    const {T,parent}=k,vertices=[]
    function glass(a,r,y,h,d,end=d){
      const A=at(a,level+y,d),B=at(r,level+y,end)
      const C=at(r,level+y+h,end),D=at(a,level+y+h,d)
      vertices.push(...A,...B,...C,...A,...C,...D)
    }
    const jambs=[.1,left-.045,right+.045,4.47,5.99,7.55,9.12,10.7]
    for(const s of jambs)room(s,1.97,0,.09,3.94,.16,metal)
    for(let i=0;i<jambs.length-1;i++){
      if(i===1)continue
      const a=jambs[i]+.045,r=jambs[i+1]-.045
      glass(a,r,.13,3.74,0)
      room((a+r)/2,.065,0,r-a,.13,.14,metal)
    }
    room(width/2,head+.055,0,width,.11,.16,metal)
    room(mid,(head+3.94)/2,0,right-left,3.94-head,.11,metal)
    const hinge=left-.055
    glass(hinge,hinge,.17,head-.3,.14,1.08)
    for(const d of [.105,1.115])room(hinge,head/2,d,.07,head-.04,.07,metal)
    for(const y of [.1,head-.08])room(hinge,y,.61,.07,.14,.96,metal)
    room(hinge-.06,.99,1.07,.055,.045,.19,'#a5a9a7')
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.computeVertexNormals()
    const glazing=new T.Mesh(geometry,new T.MeshStandardMaterial({
      color:0x92b8bc,roughness:.15,transparent:true,opacity:.25,side:T.DoubleSide,depthWrite:false}))
    glazing.name=id+'-storefront-glass'
    parent.add(glazing)
    // Ownership follows this mesh on district unload. addBench expects +Z
    // facing and one district offset. No second world transform.
    const origin=b.campusArt.seatOrigin
    if(origin){
      const seat=(s,d,w,h,angle,y)=>{
        const m=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(w/2.78,h/.52,1))
        m.setPosition(...at(s,y,d))
        addBench(glazing,m,origin)
      }
      for(const [s,d,,t,facing] of plan.chairs)seat(s,d,t,.46,yaw+facing*Math.PI/2,level)
      const [s,d,w]=plan.bench
      seat(s,d,w,.49,yaw+Math.PI,0)
    }
    // Gold tree film on the north sidelight, seen from both approaches.
    const gold='#bc9a55'
    room(.91,1.15,.024,.038,1.84,.012,gold)
    for(const side of [-1,1])for(let row=0;row<5;row++){
      const span=.55-.069*row,y=1.54+row*.34
      room(.91+side*span/2,y,.024,span,.032,.012,gold)
      room(.91+side*span,y+.09,.024,.064,.19,.012,gold)
    }
  }
  // Layered silhouettes seen through the glass. Keep limbs behind mullions.
  for(const [s,h] of plan.trees){
    for(const side of [-1,1]){
      const limb=(w,y)=>at(s+side*w,level+y,-.74)
      quad(limb(.03,h-.55),limb(.03,h-.28),limb(.68,h+.37),limb(.64,h+.04),oak)
      bar(s+side*.68,level+h+.33,-.74,.17,.12,.035,light)
    }
    bar(s,level+(h+.62)/2,-.74,.18,h+.62,.04,oak)
    bar(s,level+2.27,-.7,.06,1.06,.04,'#ced9cf')
  }
  bar(5.4,3.97,.24,10.82,.21,.49,sand)
  bar(2.43,3.05,.69,3.9,.11,1.39,metal)
  for(const s of [.78,4.08])bar(s,3.2,.49,.055,.27,.87,oak)
  bar(2.43,2.98,1.31,3.63,.045,.055,light)

  // Continue the retail plinth to the mapped jog without inventing tenants.
  const pitch=(l-10.8)/8
  for(let n=0;n<8;n++){
    const s=10.8+n*pitch
    bar(s,2,.17,.36,4,.35,sand)
    for(let j=0;j<3;j++){
      const a=s+.2+j*(pitch-.4)/3
      panel(a,a+(pitch-.4)/3-.08,.29,3.35,.08,j===1?'#485c66':'#587079')
    }
    bar(s+pitch/2,2.92,.12,pitch-.36,.11,.14,metal)
  }
  bar(l/2,4.14,.17,l,.28,.39,sand)
  const rise=(top-4.3)/5
  if(rise>1.8){
    const bay=l/14
    for(let n=0;n<14;n++){
      const s=(n+.5)*bay
      const deep=n===2||n===3||n===9||n===10
      const d=deep ? .42 : .1
      bar(s,(top+4.3)/2,d/2,bay-.025,top-4.3,d,deep?'#977056':'#ded9cc')
      for(let row=0;row<5;row++){
        const y=4.3+rise*(row+.22)
        panel(s-1.31,s+1.31,y,rise*.63,d+.014,metal)
        panel(s-1.22,s+.36,y+.09,rise*.63-.18,d+.027,(row+n)%4?'#526976':'#879ba1')
        panel(s+.44,s+1.22,y+.09,rise*.63-.18,d+.027,'#405865')
        bar(s,y,d+.09,2.76,.1,.23,sand)
      }
    }
    bar(l/2,top-.06,.27,l,.18,.62,metal)
  }
  // Slatted seat with two end planters, clear of the door swing.
  for(const s of [6.2,8.05])bar(s,.21,1.04,.13,.42,.49,metal)
  for(let n=0;n<4;n++)bar(7.125,.45,.82+n*.145,2.23,.08,.12,oak)
  for(const s of [5.47,8.79]){
    bar(s,.26,1.04,.73,.52,.66,'#735743')
    bar(s,.54,1.04,.78,.065,.71,metal)
    for(const offset of [-.2,0,.2])
      bar(s+offset,.71,1.04,.23,offset ? .33 : .58,.43,offset?'#657e5d':'#94a76c')
  }
}

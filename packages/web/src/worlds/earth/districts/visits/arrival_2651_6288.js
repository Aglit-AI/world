// UC Davis Campus Map, base_facilities 0, CAAN 4700. Checked 2026-12-31.
// https://ucdavis.box.com/shared/static/g3pfklt5ywsufko5levt941cyiecv4lo.jpg
// The screen hides the sill heights and threshold. Bay spacing, west aspect
// and clearances are estimates. Keep the mapped roof and the approach free.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../../../core.js'
import {strips} from '../../../../buildings/architecture/glassOpenings.js'

export function apply(data,frame,key,i,j){
  if(i!==2651||j!==6288)return
  const [cx,cz]=frame.position(38.5354875,-121.7503399)
  const corners=[ [.2,10.9],[-.8,-7.3],[6.2,-7.7],[7.6,10.5] ]
  const matches=new Map()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==4)continue
    const points=corners.map(([u,v])=>b.rim[0].find(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<.9))
    if(points.every(Boolean))matches.set(b,points)
  }
  if(matches.size!==1)return
  const [[b,[a,n,e,t]]]=matches
  if(preserved(b)||b.authored||b.campusArt||b.model||b.profile||b.part||b.lift||
     b.residence||b.tiered||b.edited||b.measured||b.entryId||b.doors?.length||
     b.glass||b.draw||b.roofEvidence||b.detailTier===2||b.coverageTier===2)return
  const name='Facilities Structural Trailer',id='ucd-4700'
  const yaw=Math.atan2(a[1]-n[1],n[0]-a[0]),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[a[0]+c*x+s*z,a[1]-s*x+c*z]
  const local=(x,z)=>[c*(x-a[0])-s*(z-a[1]),s*(x-a[0])+c*(z-a[1])]
  const [width]=local(...n),[ex,ez]=local(...e),[tx,tz]=local(...t)
  const depth=Math.min(ez,tz),height=b.height||5
  if(height<3||width<17||depth<6)return
  const entry=1.95,gap=1.5,[dx,dz]=world(entry,.16)
  const door={id:id+'-west',x:dx,z:dz,normal:yaw+Math.PI,length:gap,primary:true,floorId:'G'}
  const windows=[4.25,6.85,9.85,13.15,16.5].map(x=>({l:x-.67,r:x+.67,lo:1,hi:2.35}))
  const openings=[{l:entry-gap/2,r:entry+gap/2,lo:-2,hi:2.42},...windows]
  const siding='#a36341',trim='#483c35',metal='#ccbbaa'
  const parts=[],walls=[]
  function add(x,z,w,d,lo,hi,color,angle=0,contact=false){
    const p={x,z,w,d,lo,hi,color,angle}
    parts.push(p)
    if(contact)walls.push(p)
  }
  function edge(x,z,u,v){
    const w=Math.hypot(u-x,v-z),angle=-Math.atan2(v-z,u-x)
    add((x+u)/2,(z+v)/2,w,.15,-2,height,siding,angle,true)
    add((x+u)/2,(z+v)/2,w+.24,.36,height-.19,height+.02,trim,angle)
  }
  edge(0,0,tx,tz)
  edge(tx,tz,ex,ez)
  edge(ex,ez,width,0)
  strips(0,width,-2,height,openings,(l,r,lo,hi)=>{
    add((l+r)/2,0,r-l,.15,lo,hi,siding,0,true)
    for(let k=Math.ceil((l+.025)/.4);k*.4<r-.025;k++)
      add(k*.4,-.084,.027,.025,lo,hi,'#814b32')
  })
  add(width/2,-.08,width+.3,.42,height-.19,height+.02,trim)
  add(width/2,-.29,width+.3,.035,height-.07,height+.025,metal)
  for(const {l,r,lo,hi} of openings){
    for(const x of [l-.035,r+.035])add(x,-.04,.07,.17,Math.max(0,lo),hi,trim)
    add((l+r)/2,-.06,r-l+.14,.19,hi,hi+.075,trim)
    if(lo<0)continue
    add((l+r)/2,-.07,r-l+.17,.26,lo-.07,lo,metal)
    add((l+r)/2,0,.055,.1,lo,hi,trim)
    add((l+r)/2,0,r-l,.028,lo,hi,'glass',0,true)
  }
  const room={name,x:0,z:0,w:width,d:depth,kind:'hall'}
  const plans=[{building:id,id:'G',floorLabel:name,y:0,rooms:[room],estimated:true,
    trainingEligible:false,footprints:[],links:[],furniture:[],windows:[],
    glazingLines:windows.map(({l,r})=>[l,0,r,0]),doors:[[entry,.16,gap,0]],
    features:[{id:door.id,kind:'exit',name,x:entry,z:.16,outdoors:true,publicEntry:true,to:[]}]}]
  let floor,offset,hit,panel,slide=0,last=0
  function update(){
    const pos=G.player?.pos
    if(!pos||!offset||!hit)return
    const [x,z]=local(pos.x-offset.x,pos.z-offset.z)
    const now=performance.now(),step=Math.min(.12,(now-last)/1000)*2.6
    last=now
    const near=Math.abs(x-entry)<2.45&&Math.abs(z)<2.2
    if(Math.abs(z-.16)<.58&&x>entry+.76&&x<entry+2.9)return
    slide=Math.max(0,Math.min(1.58,slide+(near?step:-step)))
    const [u,v]=world(entry+slide,.16)
    hit.x=offset.x+u
    hit.z=offset.z+v
    if(panel)panel.position.x=entry+slide
  }
  const art={id,door,plans,entryId:door.id,approach:3,edgeHall:true,tickEntry:update,
    components:[{id:id+'-windows',glass:true,lightSource:false}],
    wall(){},roof(){return false},splitContact:()=>true,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(z-.16)<.05&&Math.abs(x-entry-slide)<gap/2)return true
      return walls.some(p=>{
        const u=x-p.x,v=z-p.z,C=Math.cos(p.angle),S=Math.sin(p.angle)
        return p.lo<1.9&&p.hi>0&&Math.abs(C*u-S*v)<=p.w/2&&Math.abs(S*u+C*v)<=p.d/2
      })
    },
    walkAt(px,pz){
      const [x,z]=local(px,pz)
      if(x>=0&&x<=width&&z>=0&&z<=depth)return floor
    },
    mapAt(px,pz){
      const [x,z]=local(px,pz)
      if(x<=0||x>=width||z<=.16||z>=depth)return
      return {building:id,name,id:'G',room:name,x,z,plans,planAngle:-yaw,
        obstacles:[],outline:true,estimated:true,trainingEligible:false}
    },
    interior(host,{ground,offset:o,store,solid}){
      floor=Math.max(host.base,ground(dx,dz))+.045
      offset=o
      const old=host.doors.find(d=>d.id===door.id)
      if(old)old.y=floor
      else host.doors.push({...door,y:floor})
      if(!store)return
      function contact(x,z,w,d,lo,hi,angle,kind,options){
        const [u,v]=world(x,z)
        return store.add(solid(o.x+u,o.z+v,w/2,d/2,yaw+angle,
          o.y+floor+lo,o.y+floor+hi,kind,options))
      }
      for(const p of walls)contact(p.x,p.z,p.w,p.d,p.lo,p.hi,p.angle,'wall')
      contact(width/2,depth/2,width,depth,-.15,0,0,'roof')
      hit=contact(entry+slide,.16,gap,.08,0,2.42,0,'smooth',{noGrip:true,sweepRadius:2.6})
    },
    drawElevation(host,{i,parent,T,box}){
      if(i)return true
      const y=floor??host.base+.045
      const root=new T.Group()
      root.position.set(a[0],y,a[1])
      root.rotation.y=yaw
      parent.add(root)
      const geo=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xa6c3ca,transparent:true,opacity:.24,depthWrite:false,roughness:.16})
      const frame=new T.MeshStandardMaterial({color:trim})
      function mesh(group,x,h,z,w,t,d,mat){
        const m=new T.Mesh(geo,mat)
        m.scale.set(w,t,d)
        m.position.set(x,h,z)
        m.userData.glass=mat===glass
        group.add(m)
      }
      for(const p of parts){
        const [u,v]=world(p.x,p.z),h=(p.hi+p.lo)/2
        if(p.color==='glass')mesh(root,p.x,h,p.z,p.w,p.hi-p.lo,p.d,glass)
        else box(u,y+h,v,p.w,p.hi-p.lo,p.d,yaw+p.angle,p.color)
      }
      const [u,v]=world(width/2,depth/2)
      box(u,y-.075,v,width,.15,depth,yaw,'#978b7a')
      panel=new T.Group()
      panel.position.set(entry+slide,0,.16)
      root.add(panel)
      mesh(panel,0,1.21,0,gap,2.42,.03,glass)
      for(const k of [-1,1]){
        mesh(panel,k*(gap/2-.04),1.21,0,.08,2.42,.08,frame)
        mesh(panel,0,1.21+k*1.16,0,gap,.1,.08,frame)
      }
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        if(panel?.parent===root)panel=null
        geo.dispose()
        glass.dispose()
        frame.dispose()
      })
      return true
    }}
  Object.assign(b,handmade,{name,campusArt:art,anchor:door,height,pitched:false,shape:'flat',colour:siding})
}

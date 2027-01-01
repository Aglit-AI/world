// Gyeongbokgung. Match one exterior of the merged tile feature only.
// https://www.openstreetmap.org/way/170199470
// https://royal.khs.go.kr/ROYAL/contents/R701000000.do
// https://waks.aks.ac.kr/rsh/dir/rview.aspx?dataID=AKS-2013-CKD-1240001_DIC%4000003086&rshID=AKS-2013-CKD-1240001
import {G} from '../../../../core.js'
import {placeLanguage} from '../../../../i18n.js'
const english=placeLanguage==='en'
const gallery=english?'Haenggak Gallery':'행각'
import {handmade} from '../handmade.js'

const id='sajeongjeon-haenggak-170199470',angle=.04011,C=Math.cos(angle),S=Math.sin(angle)
const ring=[[-54.5,-41.5],[-55.2,-116.8],[-47.1,-116.6],[-47,-77.8],
  [2.3,-78.3],[2.3,-77.9],[43.9,-78.1],[43.7,-119.3],[51.3,-119.6],
  [52,-43.4],[43.9,-43.1],[43.7,-71.9],[-7.9,-71.3],[-7.5,-72.3],[-47.2,-71.6],[-47,-41.8]]

export function apply(data,frame,key,i,j){
  if(i!==13970||j!==6344)return
  const [X,Z]=frame.position(37.5785445,126.9769904)
  const world=(x,z)=>[X+x*C-z*S,Z+x*S+z*C]
  const local=(x,z)=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S]
  const hosts=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==16)continue
    const p=b.rim[0].map(([x,z])=>local(x,z))
    if(p.some((v,i)=>[1,-1].some(k=>ring.every(([x,z],j)=>{
      const [a,d]=p[(i+16+j*k)%16]
      return Math.hypot(a-x,d-z)<.83
    }))))hosts.add(b)
  }
  if(hosts.size!==1)return
  const [b]=hosts
  if(b.protected||b.authored||b.detailTier===1||b.model||b.profile||b.part||b.lift||
    b.campusArt||b.reviewedShell||b.residence||b.measured||b.edited||b.levels||!b.unknown)return
  // A detached rebuild must not clear the mounted doors, rows or grade.
  // Copy only the scalar slide values. Each candidate owns its own store.
  const seed=rangeArt(world,local),staged=new WeakMap()
  let live=null
  const art={...seed,
    get plans(){return (live||seed).plans},
    tickEntry(x,z){live?.tickEntry(x,z)},
    blockedAt(x,z){return live?.blockedAt(x,z)??false},
    walkAt(x,z){return live?.walkAt(x,z)},
    mapAt(x,z,h){return live?.mapAt(x,z,h)},
    interior(host,ctx){
      const next=rangeArt(world,local,live?.slides()),parent=ctx.parent
      staged.set(host,next)
      next.interior(host,ctx)
      const accept=()=>{if(parent.parent&&staged.get(host)===next)live=next}
      const retire=()=>{
        if(live===next)live=null
        if(staged.get(host)===next)staged.delete(host)
        parent.removeEventListener('added',accept)
        parent.removeEventListener('removed',retire)
      }
      parent.addEventListener('added',accept)
      parent.addEventListener('removed',retire)
      if(parent.parent)accept()
    },
    roof(host,cap){return (staged.get(host)||live||seed).roof(host,cap)},
    // Consume each edge BEFORE district queues its opaque source extrusion.
    // footprint() supplies one segment per edge of this one matched rim.
    drawElevation(host,ctx){
      const view=staged.get(host)||live
      if(!view)return false
      view.wall(host,ctx)
      return true
    },
    wall(host,ctx){(staged.get(host)||live||seed).wall(host,ctx)}
  }
  Object.assign(b,handmade,{name:english?gallery:'행각 · Haenggak',campusArt:art,anchor:art.door,height:5.27,unknown:false,
    pitched:false,shape:'flat',colour:'#bba98d',tile:'#393d41'})
}

function rangeArt(world,local,saved){
  const obstacles=[],spans=[],rooms=[],doors=[],contacts=[],pieces=[],roof=[],features=[],floors=[]
  const [x,z]=world(-47.81,-48)
  const door={x,z,id:id+'-west',length:2.96,normal:Math.PI/2-angle,primary:true}
  const source='https://waks.aks.ac.kr/rsh/dir/rview.aspx?dataID=AKS-2013-CKD-1240001_DIC%4000003086&rshID=AKS-2013-CKD-1240001'
  const plan={building:id,id:'G',floorLabel:'1F',revision:5,rooms,features,obstacles,
    windows:[],footprints:[],doors:[],furniture:[],y:0}
  const plans=[plan]
  const red='#8a382c',slate='#414549',pine='#3d6755',stone='#c4b8a4',plaster='#d6c9ac'
  let ground,origin,paint,last=0
  const panels=[],stairs=[],partitions=[]
  const bounds=ring.map(p=>world(...p))
  const floorMapBounds={minX:Math.min(...bounds.map(p=>p[0]))-3,maxX:Math.max(...bounds.map(p=>p[0]))+3,
    minZ:Math.min(...bounds.map(p=>p[1]))-3,maxZ:Math.max(...bounds.map(p=>p[1]))+3}
  const previous=new Map(saved)
  let attach
  // A projection along the outward slide direction works for both signs
  // and both axes. The .09 normal bound includes stile and handle.
  function clearance(along,across,from,to){
    const u=Math.max(0,Math.min(from,to)-along,along-Math.max(from,to)-.70)
    return Math.hypot(u,Math.max(0,Math.abs(across)-.09))
  }
  function pose(p,f){
    p.slide=f
    previous.set(p.key,f)
    p.x=p.row[0]=p.u+p.du*(.35+.72*f)
    p.z=p.row[2]=p.v+p.dv*(.35+.72*f)
    if(p.hit){
      const [x,z]=world(p.x,p.z)
      p.hit.x=origin.x+x;p.hit.z=origin.z+z
    }
  }
  function tickEntry(px,pz){
    if(!paint||!attach||!origin)return
    const player=G.player,pos=player?.pos
    if(pos){px=pos.x-origin.x;pz=pos.z-origin.z}
    if(!Number.isFinite(px+pz))return
    const [x,z]=local(px,pz),now=performance.now()
    const step=last?Math.min(.12,(now-last)/1000)*4:0
    last=now
    const feet=pos?pos.y-origin.y:null
    const radius=Math.max(.4,player?.shape?.r||0)+.01
    let dirty=false
    // Defer the entire pair when either saved leaf has no safe pose.
    // This keeps both instances, solids and obstacle rows in step.
    const start=p=>{
      const dx=x-p.u,dz=z-p.v
      const along=dx*p.du+dz*p.dv,across=dx*p.nx+dz*p.nz
      const pad=feet==null||Math.abs(feet-p.y)<2.75?radius:0
      const f=previous.get(p.key)??(clearance(along,across,0,0)<pad?1:0)
      if(clearance(along,across,.72*f,.72*f)>=pad)return f
      // A saved slide may predate the final spawn. Fit a safe endpoint
      // before attaching either panel, including its handle and map row.
      if(clearance(along,across,.72,.72)>=pad)return 1
      return clearance(along,across,0,0)>=pad?0:null
    }
    for(let i=0;i<panels.length;i+=2){
      const a=panels[i],b=panels[i+1]
      if(!a.hit){
        const u=start(a),v=start(b)
        if(u==null||v==null)continue
        pose(a,u);pose(b,v)
        a.hit=attach(a);b.hit=attach(b)
        obstacles.push(a.row,b.row)
        dirty=true
        continue
      }
      move(a);move(b)
    }
    if(dirty)paint()
    function move(p){
      const dx=x-p.u,dz=z-p.v
      const along=dx*p.du+dz*p.dv,across=dx*p.nx+dz*p.nz
      const pad=feet==null||Math.abs(feet-p.y)<2.75?radius:0
      const target=pad&&Math.abs(along)<1.34&&Math.abs(across)<2.35?1:0
      if(target&&clearance(along,across,.72*p.slide,.72*p.slide)<pad&&
         clearance(along,across,.72,.72)>=pad){
        pose(p,1);dirty=true;return
      }
      if(p.slide===target||!step)return
      const start=.72*p.slide,end=.72*target
      // Check the full remaining sweep, even on the first frame after a
      // long stall. Only allow contact to separate monotonically.
      if(clearance(along,across,start,end)<pad){
        const separating=end>start?along<=start:along>=start+.70
        if(!separating)return
      }
      pose(p,p.slide+Math.max(-step,Math.min(step,target-p.slide)))
      dirty=true
    }
  }
  function install(T,parent,store,solid){
    const root=new T.Group(),[a,b]=world(0,0)
    root.position.set(a,0,b);root.rotation.y=-angle
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.78}),panels.length*3)
    const m=new T.Matrix4(),wood=new T.Color('#813c2f'),edge=new T.Color('#53291d'),brass=new T.Color('#bd975c')
    const draw=()=>{
      let count=0
      for(const p of panels){
        if(!p.hit)continue
        const i=count++
        const x=p.x-p.du*.237,z=p.z-p.dv*.237
        mesh.setMatrixAt(3*i,m.makeScale(p.w,2.37,p.d).setPosition(p.x,p.y+1.185,p.z))
        mesh.setMatrixAt(3*i+1,m.makeScale(p.vertical ? .105:.05,2.37,p.vertical ? .05:.105)
          .setPosition(p.x-p.du*.317,p.y+1.185,p.z-p.dv*.317))
        mesh.setMatrixAt(3*i+2,m.makeScale(.085,.16,.085)
          .setPosition(x+p.nx*.044,p.y+1.05,z+p.nz*.044))
      }
      mesh.count=count*3
      mesh.boundingSphere=null
      mesh.instanceMatrix.needsUpdate=true
    }
    panels.forEach((p,i)=>{
      mesh.setColorAt(3*i,wood);mesh.setColorAt(3*i+1,edge);mesh.setColorAt(3*i+2,brass)
    })
    mesh.count=0
    root.add(mesh);parent.add(root)
    paint=draw
    last=0
    attach=store&&origin?p=>{
      const [x,z]=world(p.x,p.z)
      return store.add(solid(origin.x+x,origin.z+z,p.w/2,p.d/2,-angle,
        origin.y+p.y,origin.y+p.y+2.37,'smooth',{noGrip:true,sweepRadius:1.4}))
    }:null
    tickEntry()
    const covers=G.sys.rainCovers??=new Map()
    const volumes=rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:r.level-.15,top:r.level+3.06}))
    const mount=()=>{if(parent.parent&&root.parent===parent)covers.set(root,volumes)}
    const retire=()=>covers.delete(root)
    parent.addEventListener('added',mount);parent.addEventListener('removed',retire);mount()
    mesh.addEventListener('dispose',()=>{
      retire();parent.removeEventListener('added',mount);parent.removeEventListener('removed',retire)
      if(paint===draw){
        paint=attach=null
        for(const p of panels){
          const i=obstacles.indexOf(p.row)
          if(i>=0)obstacles.splice(i,1)
          p.hit=null
        }
      }
    })
  }
  // Each gate interval follows a through line of transport 3772898070.
  // Keep the central gate on its own footprint, with neither wall nor deck across it.
  function row(vertical,axis,r,sign,breaks){
    const pos=(t,q)=>vertical?[axis+q*sign,t]:[t,axis+q*sign]
    const size=(w,d)=>vertical?[d,w]:[w,d]
    for(let j=1;j<breaks.length;j++){
      const a=breaks[j-1],b=breaks[j],L=b-a,m=(a+b)/2,pass=j%2===0
      const n=pass?1:Math.max(1,Math.round(L/3.35)),bay=L/n
      const at=(t,q)=>ground(...world(...pos(t,q)))
      for(let k=0;k<n;k++){
        // Pin the final endpoint. -30.8 + 7*bay misses -7.86 by one ULP,
        // which used to omit the return wall and gable at the gate.
        const l=a+k*bay,h=k===n-1?b:a+(k+1)*bay,t=(l+h)/2
        const height=u=>Math.max(at(u,0),at(u,-r),at(u,r))
        const left=height(l),right=height(h)
        const first=k-k%3,last=Math.min(first+3,n)
        let y=Math.max(left,right,height(t))
        for(let q=first*2;q<=last*2;q++)y=Math.max(y,height(a+q*bay/2))
        const [sx,sz]=pos(t,0),[sw,sd]=size(bay,r*2)
        spans.push({sx,sz,sw,sd,left,right,vertical,y})
        const bottom=Math.min(at(l,0),at(h,0),at(l,r),at(l,-r),at(h,r),at(h,-r))-.42
        const add=(u,q,w,d,lo,hi,color,hit=false)=>{
          const [x,z]=pos(u,q),[W,D]=size(w,d)
          const p={x,z,w:W,d:D,lo,hi,color}
          pieces.push(p)
          if(hit)contacts.push(p)
        }
        // Low pitched tile planes meet the ridge at the same grade sample
        // on both sides of each bay joint. Reverse the winding if necessary.
        const point=(u,q,v)=>{const [x,z]=world(...pos(u,q));return [x,v,z]}
        for(const side of [-1,1]){
          const q=side*r
          const patch=[point(l,0,left+5.27),point(l,q,left+3.65),
            point(h,q,right+3.65),point(h,0,right+5.27)]
          if((vertical?-1:1)*sign*side<0)patch.reverse()
          roof.push([patch,k%3?slate:'#44484c'])
          add(t,q*.96,bay,.24,y+3.36,y+3.68,pine)
          add(t,q*.89,bay,.21,y+3.14,y+3.36,red)
          // Painted rafter ends and narrow ochre fillet above the lintel.
          add(t,q*.96,bay,.27,y+3.38,y+3.425,'#d0a35e')
          const ends=Math.max(4,Math.round(bay/.39))
          for(let i=0;i<ends;i++){
            const u=l+(i+.5)*bay/ends
            add(u,side*(r-.16),.16,.36,y+3.46,y+3.61,i%2?'#527a61':'#426953')
            add(u,side*(r+.025),.094,.026,y+3.49,y+3.58,'#c17a49')
          }
        }
        add(t,0,bay,.31,(left+right)/2+5.14,(left+right)/2+5.45,'#55585b')
        add(t,0,bay,r*2-.22,y+3.06,y+3.35,'#553b32',true)
        const wall=r-.73
        for(const u of [l,h]){
          if(k&&u===l)continue
          const end=(u===a||u===b)
          if(end&&!pass){
            const edge=u===a?u+.09:u-.09
            add(edge,0,.18,wall*2,bottom,y+3.06,plaster,true)
            if(u===breaks[0]||u===breaks[breaks.length-1])for(const side of [-1,1]){
              const tri=[point(edge,0,y+5.27),point(edge,side*r,y+3.34),point(edge,0,y+3.34)]
              roof.push([tri,'#704033'],[[...tri].reverse(),'#704033'])
            }
          }
          if(pass)continue
          for(const side of [-1,1]){
            const p=end?(u===a?u+.17:u-.17):u
            add(p,side*wall,.31,.33,bottom,y+.37,stone,true)
            add(p,side*wall,.26,.28,y+.37,y+3.1,red,true)
          }
        }
        if(pass){
          // Open passage uses the original terrain triangles in both directions.
          // Two faces share a through-axis. No automatic indoor plan.
          for(const side of [-1,1]){
            const [u,v]=world(...pos(t,side*wall))
            const normal=(vertical?Math.PI/2:0)-angle+(side*sign<0?Math.PI:0)
            doors.push({x:u,z:v,normal,y:at(t,side*wall),length:bay-.24,
              primary:vertical&&axis<0&&side>0&&m===-48,
              id:vertical&&axis<0&&side>0&&m===-48?id+'-west':id+'-pass-'+doors.length})
          }
          continue
        }
        const [cx,cz]=pos(t,0),[w,d]=size(bay,2*wall)
        floors.push({x:cx,z:cz,w,d,level:y+.27})
        add(t,0,bay,2*wall,bottom,y+.21,stone)
        // Butt-jointed boards across the depth. A single contact spans
        // the full bay so there are no collision seams between planks.
        const planks=Math.ceil(bay/.31),pitch=bay/planks
        for(let p=0;p<planks;p++){
          const timber=['#9b7151','#a77b57','#9f7453','#966c4e'][(p+3*k)%4]
          add(l+(p+.5)*pitch,0,pitch,2*wall-.15,y+.21,y+.27,timber)
        }
        contacts.push({x:cx,z:cz,w,d,lo:y+.21,hi:y+.27,step:true})
        const count=last-first,start=k===first
        // Keep a full jamb and a clear approach at each T junction.
        let slot=first+Math.floor((count-1)/2)
        if(vertical&&Math.abs(a+(slot+.5)*bay+74.93)<4.4){
          slot=Math.abs(a+(first+.5)*bay+74.93)>Math.abs(a+(last-.5)*bay+74.93)?first:last-1
        }
        const entry=k===slot
        if(start){
          const [u,v]=pos(l+count*bay/2,0),[W,D]=size(count*bay,2*wall)
          const label=vertical?(english?(axis<0?'West Gallery':'East Gallery'):(axis<0?'서행각':'동행각')):(english?'Palace records store':'문서고')
          rooms.push({id:'range-'+rooms.length,x:u-W/2,z:v-D/2,w:W,d:D,name:label+' '+(rooms.length+1),kind:'room',level:y+.27,
            estimated:true,confidence:'low',source,trainingEligible:false,
            provenance:'Historic room types documented. Bay divisions, interior use and entry positions inferred.'})
          if(k){
            add(l,0,.14,wall*2,bottom,y+3.06,plaster,true)
            const [x,z]=pos(l,0),[w,d]=size(.14,wall*2)
            partitions.push([x,0,z,w,2.79,d])
            plan.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
              .map(([a,b])=>[x+a*w/2,z+b*d/2])})
          }
          // Plain timber storage chest against the rear panel. Closed service side.
          const [fx,fz]=pos(t,-wall+.59),[fw,fd]=size(1.47,.7)
          obstacles.push([fx,0,fz,fw,.71,fd])
          plan.footprints.push({kind:'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
            .map(([a,b])=>[fx+a*fw/2,fz+b*fd/2])})
          add(t,-wall+.59,1.42,.67,y+.27,y+.91,'#774931',true)
          add(t,-wall+.59,1.47,.7,y+.91,y+.98,'#573a2c')
          add(t,-wall+.245,.12,.025,y+.73,y+.94,'#a38a57')
        }
        // AKS Sajeongjeon: the gate range was storage, probably for
        // palace records and books. Reconstructed furniture, not a
        // surveyed inventory. Keep the centre and all sliding bays free.
        if(!vertical&&!start&&k===last-1){
          const q=-wall+.58,base=y+.27
          const rack=(u,v,w,d,h,r,col)=>add(t+u,q+v,w,d,base+h,base+h+r,col)
          const width=1.96,depth=.68,height=1.68
          const [x,z]=pos(t,q)
          contacts.push({x,z,w:width,d:depth,lo:base,hi:base+height})
          obstacles.push([x,0,z,width,height,depth])
          plan.footprints.push({kind:'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
            .map(([a,b])=>[x+a*width/2,z+b*depth/2])})
          rack(0,-.315,1.84,.05,0,height,'#54332a')
          for(const side of [-1,1])rack(side*.95,0,.06,depth,0,height,'#704129')
          for(let j=0;j<=4;j++)rack(0,.025,1.84,.63,j*.405,.06,'#895432')
          for(let j=0;j<4;j++){
            for(let i=-1;i<=1;i++){
              if((k+i+j)%5===0)continue
              const u=i*.59,f=.06+j*.405,h=.13+.036*((j+k+i)%4)
              rack(u,.037,.49,.48,f,h,'#deca97')
              rack(u,.037,.51,.49,f+h,.018,['#344e59','#854333','#806834'][(j+i+k)%3])
              rack(u,.29,.105,.026,f,h+.018,'#b99b65')
            }
          }
        }
        add(t,-wall,bay,.17,y+.21,y+3.06,plaster,true)
        add(t,-wall-.1,bay,.09,y+.43,y+.58,'#814935')
        add(t,-wall-.10,bay,.095,y+2.67,y+2.81,red)
        add(t,-wall-.09,bay,.11,y+2.88,y+3.06,pine)
        if(!entry)add(t,wall,bay,.16,y+.21,y+.65,red,true)
        add(t,wall,bay,.16,y+2.64,y+3.06,red,true)
        if(entry){
          const [du,dv]=pos(t,wall),[nx,nz]=vertical?[sign,0]:[0,sign]
          const normal=(vertical?Math.PI/2:0)-angle+(sign<0?Math.PI:0)
          const [a,b]=world(du,dv),room=rooms[rooms.length-1],key=id+'-'+room.id
          const level=y+.27
          doors.push({x:a,z:b,y:level,id:key,length:1.4,normal})
          plan.doors.push([du,dv,...size(1.4,0)])
          features.push({id:key,kind:'exit',name:english?'Courtyard':'마당',x:du,z:dv,outdoors:true,publicEntry:true,to:[]})
          const [u,v]=pos(t,wall)
          for(const side of [-1,1]){
            const sideWidth=bay/2-.7
            add(t+side*(.7+sideWidth/2),wall+.145,sideWidth,.106,level,y+2.64,red,true)
            const [W,D]=size(.70,.08),[dx,dz]=vertical?[0,side]:[side,0]
            const x=u+dx*.35,z=v+dz*.35,row=[x,0,z,W,2.37,D]
            panels.push({key:key+'/'+side,u,v,x,z,y:level,du:dx,dv:dz,nx,nz,vertical,w:W,d:D,row,slide:0})
          }
          // A single board closes the seam between planks and the first granite tread.
          add(t,wall-.0375,1.4,.075,y+.21,level,'#9b7151')
          let n=1
          const grade=i=>Math.min(...[-.65,0,.65].map(dx=>at(t+dx,wall+i*.34)))
          while(n<18&&(level-grade(n))/(n+1)>.155)n++
          const rise=(level-grade(n))/(n+1)
          for(let i=1;i<=n;i++){
            const q=wall+(i-.5)*.34,top=level-i*rise
            const [x,z]=pos(t,q),[w,d]=size(1.59,.34)
            stairs.push({x,z,w,d,level:top})
            add(t,q,1.59,.34,Math.min(grade(i)-.14,top-.18),top,stone,true)
            contacts[contacts.length-1].step=true
          }
        }else{
          plan.windows.push([...pos(t,wall),...size(bay-.26,0)])
          add(t,wall,bay,.1,y+.65,y+2.64,'#aca88b',true)
          for(let v=-3;v<=3;v++)add(t+v*bay/8,wall+.066,.048,.046,y+.65,y+2.64,pine)
          add(t,wall+.083,bay,.038,y+1.72,y+1.79,'#365547')
        }
      }
    }
  }
  function build(sample){
    ground=sample
    panels.length=stairs.length=partitions.length=features.length=plan.windows.length=plan.doors.length=0
    obstacles.length=plan.footprints.length=spans.length=floors.length=rooms.length=doors.length=contacts.length=pieces.length=roof.length=0
    row(true,-51,3.92,1,[-116.7,-100.55,-97.35,-49.6,-46.4,-41.73])
    row(true,47.78,3.93,-1,[-119.4,-43.25])
    row(false,-74.93,3.05,1,[-47.08,-34,-30.8,-7.86])
    row(false,-74.93,3.05,1,[2.27,43.85])
    obstacles.push(...partitions)
  }
  const inside=(p,x,z)=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2
  const roomAt=(x,z)=>rooms.find(r=>x>=r.x&&z>=r.z&&x<=r.x+r.w&&z<=r.z+r.d)
  const reviewObstacles=()=>obstacles.map(row=>{
    const p=panels.find(q=>q.hit&&q.row===row)
    return p?[p.u+p.du*1.07,0,p.v+p.dv*1.07,p.w,2.37,p.d]:row
  })
  return {id,door,plans,floorMapBounds,tickEntry,entryId:id+'-west',approach:6,pitch:0,
    slides:()=>previous,splitContact:()=>true,
    interior(b,{ground,store,offset,solid,parent,T}){
      origin=offset
      build(ground)
      install(T,parent,store,solid)
      // Each sloping bay owns its true underside, including the open gates.
      if(store)for(const {sx,sz,sw,sd,left,right,vertical,y} of spans){
        const [u,v]=world(sx,sz)
        store.add(solid(u+offset.x,v+offset.z,sw/2,sd/2,-angle,offset.y+y+3.06,
          offset.y+Math.max(left,right)+5.45,'roof',{noGrip:true,sampleTop:(x,z)=>{
            const [a,b]=local(x-offset.x,z-offset.z)
            const dx=(a-sx)/sw,dz=(b-sz)/sd
            return offset.y+left+(right-left)*(.5+(vertical?dz:dx))+5.27-
              3.24*Math.min(.5,Math.abs(vertical?dx:dz))
          }}))
      }
      if(store)for(const p of contacts){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,-angle,
          offset.y+p.lo,offset.y+p.hi,'wall',{noGrip:true,stair:!!p.step}))
      }
    },
    roof(b,cap){
      // Own the render shell's triangulation. The unmodified source rim
      // continues to own the map, footprint and clipped roof boundary.
      // district's default cap would otherwise cut through the uphill bays.
      if(Array.isArray(b.faces))b.faces.length=0
      let hi=-Infinity
      for(const [patch] of roof)for(const [,y] of patch){
        hi=Math.max(hi,y)
      }
      return {clipped:true,height:(u,v)=>{
        const [x,z]=local(u,v),gap=Math.min(Math.abs(x+51)/3.92,Math.abs(x-47.78)/3.93,
          x>=-47.08&&x<=43.85?Math.abs(z+74.93)/3.05:Infinity)
        return (ground?ground(u,v):b.base)+5.27-1.62*Math.min(1,gap)
      },contactBounds:roof.length?{underside:hi-.13,top:hi+.18}:undefined}
    },
    wall(b,{i,ground:sample,box,quad,tri}){
      if(i)return
      if(!pieces.length)build(sample)
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,(p.lo+p.hi)/2,z,p.w,p.hi-p.lo,p.d,-angle,p.color)
      }
      for(const [q,color] of roof)(q.length===4?quad:tri)(...q,color)
      b.doors.push(...doors)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x< -62||x>59||z< -121||z> -41)return false
      if(!ground)return false
      const y=floors.find(p=>inside(p,x,z))?.level??ground(px,pz)
      return panels.some(p=>p.hit&&inside(p,x,z))||contacts.some(p=>!p.step&&inside(p,x,z)&&p.hi>y+.03&&p.lo<y+2)
    },
    walkAt(px,pz){
      const [x,z]=local(px,pz)
      if(x< -56||x>53||z< -121||z> -41)return
      return floors.find(p=>inside(p,x,z))?.level??stairs.find(p=>inside(p,x,z))?.level
    },
    mapAt(px,pz,feet){
      if(!ground)return
      const [x,z]=local(px,pz),room=roomAt(x,z)
      if(!room||Math.abs(feet+ground(door.x,door.z)-room.level)>.6)return
      return {name:gallery,plans,id:'G',room:room.name,x,z,planAngle:angle,obstacles,reviewObstacles,outline:true}
    }}
}

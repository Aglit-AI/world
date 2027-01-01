// Richard T. Castro building, south walk. OpenStreetMap contributors,
// OpenFreeMap 20261220_080001_pt 14/3412/6218. Path ends at 922,1429.
// Denver Public Art, Family Pillar, collection 584, photo cd626cb82d306fd839a62f0566b915fd:
// gridded lower glass, projecting fascia, curved upper ribbon of punched windows.
// Bay spacing, foyer depth and sliding operation fitted for play.
// Uses the paired leaf and contact pattern from arrival_3402_7232.
import {preserved} from '../handmade.js'
import {G} from '../../../../core.js'
import {t} from '../../../../i18n.js'
import {bindVisitSlab} from '../terrain.js'

const corners=[[1067,1429],[906,1429],[906,1437],[892,1460],[881,1472],[867,1482],[851,1490],[836,1495],[819,1497],[807,1495],[807,1315],[1072,1316],[1071,1374],[1067,1374]]
const id='denver-castro-south'

export function apply(data,frame,key,i,j){
  if(i!==3412||j!==6218)return
  const ring=corners.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  let match
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==corners.length)continue
    const r=h.rim[0]
    const edge=r.findIndex(([x,z])=>Math.hypot(x-ring[0][0],z-ring[0][1])<.002)
    if(edge<0||!ring.every(([x,z],k)=>{
      const [a,b]=r[(edge+k)%corners.length]
      return Math.hypot(x-a,z-b)<.002
    }))continue
    if(match&&match.h!==h)return
    match={h,edge}
  }
  if(!match)return
  const {h,edge}=match
  if(preserved(h)||h.authored||h.claimed||h.owner||h.reserved||h.edited||
     h.detailTier<3||h.coverageTier<3||h.model||h.campusArt||h.profile||h.part||
     h.reviewedShell||h.interior||h.entry||h.visit||h.plan||h.draw||h.hidden||
     h.mappedEntry||h.openings?.length||h.doors?.length||h.fittings?.length||
     h.residence||h.landmark||h.roofEvidence||h.roofPhoto||h.styleInfo?.spec||
     h.survey||h.height!==11||h.measured||h.heritage||h.tiered||h.lift||h.anchor||
     h.front?.entrance!=null||h.arrivalDoor||h.entryId||h.outlets?.length||h.shared?.size||h.metadata?.historic)return
  const [a,b]=ring[0],[u,v]=ring[1],width=Math.hypot(a-u,b-v)
  if(width<70||width>78)return
  const yaw=Math.atan2(v-b,a-u),c=Math.cos(yaw),s=Math.sin(yaw)
  // Local +Z faces the south walk, with the path endpoint at the origin.
  const left=width*16/161,right=width-left,ox=u+c*left,oz=v-s*left
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={id:id+'-street',primary:true,x:ox,z:oz,normal:yaw,width:2.2,length:2.2,thresholdDepth:2.6}
  const room=t('sea45.foyer','Foyer'),depth=5.8,lo=-left+.32,hi=1.2+(right-1.2)*2/Math.round((right-1.2)/5.2)
  const plans=[{building:id,id:'G',floorLabel:'G',y:0,partial:true,estimated:true,
    trainingEligible:false,rooms:[{id:'foyer',kind:'hall',name:room,x:lo,z:-depth,w:hi-lo,d:depth}],
    doors:[[0,0,2.2,0]],windows:[],links:[],footprints:[],furniture:[],
    features:[{id:door.id,kind:'exit',name:h.name||room,x:0,z:0,outdoors:true,publicEntry:true,to:[]}]}]
  const leaves=[{side:-1},{side:1}]
  let base,offset,open=0,last=0
  function update(){
    const p=G.player?.pos
    if(!offset||!p)return
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    const near=Math.abs(x)<2.35&&Math.abs(z)<3.4&&Math.abs(p.y-offset.y-base)<3
    const now=performance.now()
    open=Math.max(0,Math.min(1,open+Math.min(100,now-last)*(near ? .005 : -.003)))
    last=now
    for(const leaf of leaves){
      const center=leaf.side*(.55+open*1.13),[X,Z]=world(center,-.24)
      if(leaf.mesh)leaf.mesh.position.x=center
      if(leaf.hit)Object.assign(leaf.hit,{x:X+offset.x,z:Z+offset.z})
    }
  }
  const white='#d3d7d5',metal='#354852',trimColour='#94a9af'
  const streetEdges=new Set(Array.from({length:9},(_,n)=>(edge+n)%corners.length))
  const walls=[[lo,-depth/2,.16,depth],[hi,-depth/2,.16,depth],[(lo+hi)/2,-depth,hi-lo,.18]]
  const art={id,streetEdges,door,entryId:door.id,wall(){},plans,tickEntry:update,
    splitContact(n,wall){
      if(n!==edge)return false
      wall(a,b,...world(1.1,0))
      wall(...world(-1.1,0),u,v)
      return true
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(z>0||z< -depth||x<lo||x>hi)return false
      update()
      return z>-.34&&Math.abs(x)>=Math.min(1.1,open*1.13)
    },
    walkAt(X,Z){
      const [x,z]=local(X,Z)
      if(x>lo&&x<hi&&z<=0&&z> -depth)return base
    },
    mapAt(X,Z,y){
      if(base==null||y<-.5||y>3.8)return
      const [x,z]=local(X,Z)
      if(x<=lo||x>=hi||z>=0||z<=-depth)return
      return {building:id,name:h.name||room,id:'G',room,x,z,plans,planAngle:-yaw,
        obstacles:[],outline:true,partial:true,estimated:true,trainingEligible:false}
    },
    interior(b,{ground,store,offset:origin,solid,parent}){
      base=ground(ox,oz)+.06
      if(!b.doors.some(d=>d.id===door.id))b.doors.push({...door,y:base})
      if(!store)return
      offset=origin
      const y=base+offset.y
      function hit(x,z,w,d,bottom,top,role){
        const [X,Z]=world(x,z)
        return store.add(solid(X+offset.x,Z+offset.z,w/2,d/2,yaw,y+bottom,y+top,role,{noGrip:true,sweepRadius:role==='smooth'?2:0}))
      }
      for(const wall of walls)hit(...wall,0,3.8,'wall')
      hit((lo+hi)/2,-depth/2,hi-lo,depth,-.16,0,'roof')
      hit((lo+hi)/2,-depth/2,hi-lo,depth,3.65,3.8,'roof')
      for(const leaf of leaves)leaf.hit=hit(.55*leaf.side,-.24,1.1,.08,0,2.85,'smooth')
      bindVisitSlab(ground,parent,[ox,oz,c,s],[[lo,hi,0,depth]])
      update()
    },
    drawElevation(b,{i,base:grade,top,box,x,z,u,v,l,glassSheet,T,parent,store}){
      if(!streetEdges.has(i))return false
      const floor=base??grade
      const main=i===edge,H=top-floor
      const start=main?-left:0,end=main?right:l
      const along=main?world:(a,d)=>[u+(x-u)*a/l+(v-z)*d/l,v+(z-v)*a/l+(x-u)*d/l]
      function fill(a,b,y,t,color=white,d=.24,out=0){
        if(b<=a||t<=y)return
        const [X,Z]=along((a+b)/2,out)
        box(X,floor+(y+t)/2,Z,b-a,t-y,d,Math.atan2(v-z,x-u),color)
      }
      function grid(a,b,y,t,cols,rows){
        const point=s=>{const [X,Z]=along(s,0);return [X,floor+y,Z]}
        glassSheet(point(a),point(b),t-y)
        for(let n=0;n<=cols;n++){
          const p=a+(b-a)*n/cols
          fill(p-.035,p+.035,y,t,metal,.15)
        }
        for(let n=0;n<=rows;n++){
          const p=y+(t-y)*n/rows
          fill(a,b,p-.035,p+.035,trimColour,.14)
        }
      }
      // Follow each mapped chord, including the short return at the entrance.
      const belt=H*.51
      function bays(a,b){
        const count=Math.max(1,Math.round((b-a)/5.2))
        for(let n=0;n<count;n++){
          const p=a+(b-a)*n/count,q=a+(b-a)*(n+1)/count
          fill(p,q,-5,.45,metal)
          fill(p,p+.24,.45,belt-.55,metal)
          fill(q-.24,q,.45,belt-.55,metal)
          grid(p+.24,q-.24,.45,belt-.55,5,4)
        }
      }
      if(main){
        bays(start,-1.2)
        bays(1.2,end)
        fill(-1.2,1.2,-5,0,metal)
        for(const p of [-1.2,1.1])fill(p,p+.1,0,2.85,metal,.45)
        fill(-1.2,1.2,2.85,3,metal,.48)
        grid(-1.2,1.2,3,belt-.55,3,1)
        for(const [a,d,w,t] of walls)fill(a-w/2,a+w/2,0,3.7,white,t,d)
        for(const y of [-.15,3.65])fill(lo,hi,y,y+.15,'#b5b6b1',depth,-depth/2)
      }else bays(start,end)
      fill(start,end,belt-.55,belt,metal,.42)
      fill(start,end,belt-.24,belt-.08,trimColour,1.24,.46)
      fill(start,end,belt,belt+.7)
      fill(start,end,H-1.45,H)
      fill(start,end,H,H+.16,metal,.4)
      const count=Math.max(1,Math.round((end-start)/3.25))
      for(let n=0;n<count;n++){
        const p=start+(end-start)*n/count,q=start+(end-start)*(n+1)/count
        const inset=(q-p)*.21
        fill(p,p+inset,belt+.7,H-1.45)
        fill(q-inset,q,belt+.7,H-1.45)
        grid(p+inset,q-inset,belt+.7,H-1.45,1,1)
      }
      if(!main)return true
      const root=new T.Group()
      root.position.set(ox,floor,oz)
      root.rotation.y=yaw
      parent.add(root)
      const cube=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:0xa7cccc,transparent:true,opacity:.22,depthWrite:false})
      const trim=new T.MeshStandardMaterial({color:0x354852})
      for(const leaf of leaves){
        const group=new T.Group()
        group.position.set(leaf.side*(.55+open*1.13),0,-.24)
        root.add(group)
        if(store)leaf.mesh=group
        function member(material,x,y,w,H,d){
          const mesh=new T.Mesh(cube,material)
          mesh.position.set(x,y,0)
          mesh.scale.set(w,H,d)
          group.add(mesh)
          return mesh
        }
        const glass=member(pane,0,1.425,1.04,2.75,.035)
        glass.userData.glass=true
        glass.userData.glazing={kind:'clear',collision:'moving',transmission:.78}
        if(store)glass.onBeforeRender=update
        for(const side of [-1,1]){
          member(trim,.53*side,1.425,.04,2.85,.08)
          member(trim,0,1.425+side*1.395,1.1,.06,.08)
        }
      }
      parent.addEventListener('removed',function cleanup(){
        parent.removeEventListener('removed',cleanup)
        cube.dispose();pane.dispose();trim.dispose()
      })
      return true
    }
  }
  Object.assign(h,{campusArt:art,detailTier:3,authored:true,tile:metal,pitched:false,shape:'flat',unknown:false})
}

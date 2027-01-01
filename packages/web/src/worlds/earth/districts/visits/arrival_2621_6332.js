// Third Street firehouse beside First Responder Plaza. OpenStreetMap contributors,
// OpenFreeMap 20261227_080001_pt 14/2621/6332, 9 m outline.
// https://sfpublicworks.org/project/public-safety-building
// Tim Griffith, SFPSB-1962: paired arches, tiled gable, tower, pale stone
// surround and three south bays. Dimensions, foyer and leaf motion inferred.
// Shared visit slab and paired contact pattern from arrival_3412_6218.
import {preserved} from '../handmade.js'
import {G} from '../../../../core.js'
import {t} from '../../../../i18n.js'
import {bindVisitSlab} from '../terrain.js'

const corners=[[3768,3753],[3764,3708],[3798,3705],[3802,3750]]
const id='sf-third-firehouse'

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6332)return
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
     h.glass||h.design||h.survey||h.height!==9||h.measured||h.heritage||h.tiered||h.lift||h.anchor||
     h.front?.entrance!=null||h.arrivalDoor||h.entryId||h.outlets?.length||h.shared?.size||h.metadata?.historic)return
  const [a,b]=ring[0],[u,v]=ring[1],width=Math.hypot(a-u,b-v)
  if(width<20||width>23)return
  const yaw=Math.atan2(v-b,a-u),c=Math.cos(yaw),s=Math.sin(yaw)
  // Local +Z faces Third Street. Positive X runs toward the plaza.
  const left=width*.58,right=width-left,ox=u+c*left,oz=v-s*left
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={id:id+'-street',primary:true,x:ox,z:oz,normal:yaw,width:2.2,length:2.2,thresholdDepth:2.6}
  const room=t('sea45.foyer','Foyer'),depth=5.8,lo=-left+.32,hi=right-.32
  const windows=[[-left+2.15,2.38],[-left+5.5,2.38],[-3.65,2.7],[2.4,1.14],[4.48,1.14],[6.56,1.14]]
  const plans=[{building:id,id:'G',floorLabel:'G',y:0,partial:true,estimated:true,
    trainingEligible:false,rooms:[{id:'foyer',kind:'hall',name:room,x:lo,z:-depth,w:hi-lo,d:depth}],
    doors:[[0,0,2.2,0]],windows:windows.map(([x,w])=>[x,0,w,0]),links:[],footprints:[],furniture:[],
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
  const brick='#894539',stone='#e0c9ac',metal='#433937',clay='#a24b33'
  const streetEdges=new Set([edge,(edge+3)%4])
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
    drawElevation(b,{i,base:grade,top,box,tri,quad,x,z,u,v,l,glassSheet,T,parent,store}){
      if(!streetEdges.has(i))return false
      const floor=base??grade
      const main=i===edge,H=top-floor
      const start=main?-left:0,end=main?right:l
      const along=main?world:(a,d)=>[u+(x-u)*a/l+(v-z)*d/l,v+(z-v)*a/l+(x-u)*d/l]
      function fill(a,b,y,t,color=brick,d=.24,out=0){
        if(b<=a||t<=y)return
        const [X,Z]=along((a+b)/2,out)
        box(X,floor+(y+t)/2,Z,b-a,t-y,d,Math.atan2(v-z,x-u),color)
      }
      const point=(p,y,d=0)=>{
        const [X,Z]=along(p,d)
        return [X,floor+y,Z]
      }
      // Wrap the coping and stone courses around the plaza return.
      if(!main){
        fill(0,l,-4,H,brick)
        for(const y of [4.4,H])fill(0,l,y,y+.17,stone,.39)
        return true
      }
      function windowGrid(p,q,y,t){
        glassSheet(point(p,y),point(q,y),t-y)
        for(const at of [p,(p+q)/2,q])fill(at-.04,at+.04,y,t,metal,.14)
        for(const at of [y,y+(t-y)*.66,t])fill(p,q,at-.04,at+.04,metal,.15)
      }
      // Annular stone voussoirs with solid spandrels above the clear span.
      function arch(mid,r,spring,doorway){
        const crown=spring+r+.24
        for(let n=0;n<16;n++){
          const arc=(k,R,d)=>point(mid-R*Math.cos(k*Math.PI/16),spring+R*Math.sin(k*Math.PI/16),d)
          const a=arc(n,r,0),b=arc(n+1,r,0)
          quad(a,b,[b[0],floor+crown,b[2]],[a[0],floor+crown,a[2]],brick)
          quad(arc(n,r,.16),arc(n+1,r,.16),arc(n+1,r+.21,.16),arc(n,r+.21,.16),stone)
          tri(point(mid,spring,.02),b,a,metal)
        }
        for(const side of [-1,1]){
          const p=mid+side*(r+.1)
          fill(p-.11,p+.11,0,spring,stone,.36)
          fill(p-.17,p+.17,spring-.1,spring+.08,stone,.46)
        }
        if(!doorway)windowGrid(mid-r,mid+r,.22,spring)
        fill(mid-r,mid+r,crown,4.4,brick)
      }
      fill(start,end,-4,0,brick)
      let cursor=start
      for(const [mid,w] of [...windows,[0,2.2]].sort((a,b)=>a[0]-b[0])){
        const p=mid-w/2,q=mid+w/2
        fill(cursor,p,0,4.4,brick)
        if(mid===0||mid< -6){
          if(mid!==0)fill(p,q,0,.22,stone)
          arch(mid,w/2,mid===0?2.85:2.55,mid===0)
        }else{
          fill(p,q,0,1.1,brick)
          windowGrid(p,q,1.1,3.24)
          fill(p,q,3.24,4.4,brick)
          for(const y of [.98,3.24])fill(p-.15,q+.15,y,y+.12,stone,.44)
        }
        cursor=q
      }
      fill(cursor,end,0,4.4,brick)
      fill(start,end,4.4,4.6,stone,.47)
      fill(start,end,4.6,5.7,brick)
      cursor=start
      for(const mid of [-5.8,-1.7,2.5]){
        fill(cursor,mid-.68,5.7,8,brick)
        windowGrid(mid-.68,mid+.68,5.7,8)
        fill(mid-.82,mid+.82,5.56,5.7,stone,.4)
        cursor=mid+.68
      }
      fill(cursor,end,5.7,8,brick)
      fill(start,end,8,H,brick)
      fill(start,end,H,H+.14,stone,.38)
      for(const [a,d,w,t] of walls)fill(a-w/2,a+w/2,0,3.7,'#d8c4a5',t,d)
      for(const y of [-.15,3.65])fill(lo,hi,y,y+.15,'#b5b6b1',depth,-depth/2)
      const ridge=-3.9
      tri(point(ridge+4,H,-7),point(ridge-4,H,-7),point(ridge,H+1.5,-7),brick)
      tri(point(ridge-4,H,.12),point(ridge+4,H,.12),point(ridge,H+1.5,.12),brick)
      for(const side of [-1,1]){
        const e=ridge+side*4.3
        const roof=[point(e,H,-7),point(e,H,.5),point(ridge,H+1.58,.5),point(ridge,H+1.58,-7)]
        if(side>0)roof.reverse()
        quad(...roof,clay)
      }
      fill(1.4,4.6,H,H+2.05,brick,3.2,-3)
      fill(1.23,4.77,H+2.05,H+2.3,stone,3.54,-3)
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

// Malecon, OSM way 376730487 (OpenStreetMap contributors), OpenFreeMap 20261227.
// April 2014 frontage: left entry, iron rail, stepped tile shades, timber windows.
// Fit proportions to the existing ring. Level entry and sliding glass for play.
import {preserved} from '../handmade.js'
import {G} from '../../../../core.js'
import {t} from '../../../../i18n.js'
import {bindVisitSlab} from '../terrain.js'

const corners=[[2839,4045],[2850,4026],[2864,4035],[2852,4054]]
const id='malecon-w376730487'

export function apply(data,frame,key,i,j){
  if(i!==3402||j!==7232)return
  const ring=corners.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  let match
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==4)continue
    const r=h.rim[0]
    const edge=r.findIndex(([x,z])=>Math.hypot(x-ring[0][0],z-ring[0][1])<.002)
    if(edge<0||!ring.every(([x,z],k)=>{
      const [a,b]=r[(edge+k)%4]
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
     h.survey||h.height>5.01||h.metadata?.historic)return
  const [a,b]=ring[0],[u,v]=ring[1],width=Math.hypot(a-u,b-v)
  if(width<11.8||width>12.8)return
  const yaw=Math.atan2(v-b,a-u),c=Math.cos(yaw),s=Math.sin(yaw)
  // Local +Z faces the promenade, with the left door at the origin.
  const left=width*.215,right=width-left,ox=u+c*left,oz=v-s*left
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={id:id+'-street',primary:true,x:ox,z:oz,normal:yaw,width:2.2,length:2.2,thresholdDepth:2.6}
  const room=t('sea45.foyer','Foyer'),depth=5.8,lo=-left+.32,hi=right-.65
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
  const white='#f2eee2',wood='#64422e',clay='#ab5338',iron='#8a633e'
  const walls=[[lo,-depth/2,.16,depth],[hi,-depth/2,.16,depth],[(lo+hi)/2,-depth,hi-lo,.18]]
  const art={id,door,entryId:door.id,wall(){},plans,tickEntry:update,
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
    drawElevation(b,{i,base:grade,top,box,glassSheet,T,parent,store}){
      if(i!==edge)return false
      const floor=base??grade
      function bar(x,y,w,H,d,color,z=0){
        const [X,Z]=world(x,z)
        box(X,floor+y,Z,w,H,d,yaw,color)
      }
      function fill(l,r,b,t,color=white,d=.28,z=0){
        if(r>l&&t>b)bar((l+r)/2,(b+t)/2,r-l,t-b,d,color,z)
      }
      for(const [x,z,w,d] of walls)bar(x,1.85,w,3.7,d,white,z)
      for(const y of [-.08,3.725])bar((lo+hi)/2,y,hi-lo,.15,depth,'#bc9676',-depth/2)
      fill(-left,right,-5,0)
      fill(-left,-1.1,0,2.85)
      fill(1.1,2.4,0,2.85)
      const end=right-1.05
      fill(end,right,0,2.85)
      fill(2.4,end,0,.43)
      fill(-left,right,2.85,4.18)
      fill(-left,right,6.32,top-floor)
      // Open dining bay with a low plinth and metal balustrade.
      for(const y of [.46,.61,1.11,1.29])fill(2.4,end,y,y+.05,iron,.075,.11)
      for(let x=2.45;x<end;x+=.19)bar(x,.88,.029,.84,.04,iron,.11)
      for(const x of [-1.14,1.14,2.36,end+.04])bar(x,1.43,.09,2.86,.34,wood)
      fill(-left,-.97,4.18,6.32)
      fill(.97,2.15,4.18,6.32)
      fill(end-.35,right,4.18,6.32)
      for(const [l,r,n] of [[-.97,.97,3],[2.15,end-.35,6]]){
        const point=x=>{const [X,Z]=world(x,0);return [X,floor+4.18,Z]}
        glassSheet(point(l),point(r),2.14)
        for(let k=0;k<=n;k++)bar(l+(r-l)*k/n,5.25,.078,2.14,.14,wood)
        for(const y of [4.18,5.96,6.32])bar((l+r)/2,y,r-l,.08,.14,wood)
      }
      function shade(l,r,y){
        fill(l,r,y-.12,y,white,1.12,.43)
        for(let x=l+.12;x<r;x+=.62)bar(x,y-.17,.105,.14,1.14,wood,.44)
        for(let n=0;n<4;n++)bar((l+r)/2,y+.17-n*.047,r-l,.085,.31,clay,.02+n*.28)
      }
      shade(-left,1.65,3.33)
      shade(1.65,right,3.74)
      shade(-left,right,7.02)
      fill(-left,right,top-floor,top-floor+.1,clay,.37)
      const root=new T.Group()
      root.position.set(ox,floor,oz)
      root.rotation.y=yaw
      parent.add(root)
      const cube=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:0xa7cccc,transparent:true,opacity:.22,depthWrite:false})
      const trim=new T.MeshStandardMaterial({color:0x654128})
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
  Object.assign(h,{campusArt:art,detailTier:3,authored:true,colour:white,tile:clay,
    levels:2,height:8.25,pitched:false,shape:'flat',unknown:false})
}

// OSM contributors, OpenFreeMap 14/9794/6665. Garden approach and south curtain wall.
// The path bends just north of the garden threshold. Panel pitch and leaf travel
// are fitted to the mapped shell. Keep the interior and grade open to the street.
import {preserved} from '../handmade.js'

const outline=[[3610,1124],[3669,1107],[3709,1102],[3749,1052],[3768,1040],
  [3822,1068],[3775,1104],[3745,1191],[3643,1172],[3602,1180],[3598,1175]]
const id='sight-9794-6665-3705-1115', stone='#d9cbb5', trim='#edece5', rail='#35454b'

export function apply(data,frame,key,i,j){
  if(i!==9794||j!==6665)return
  const scale=frame.span/4096,X=(i-frame.ox)*frame.span,Z=(j-frame.oz)*frame.span
  let b,ring
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==outline.length)continue
    const r=h.rim[0]
    const match=([x,z],[a,c])=>Math.hypot(x-X-a*scale,z-Z-c*scale)<.001
    const k=r.findIndex(p=>match(p,outline[0]))
    if(k<0)continue
    const sorted=r.map((_,n)=>r[(k+n)%r.length])
    if(!sorted.every((p,n)=>match(p,outline[n])))continue
    if(b&&b!==h)return
    b=h
    ring=sorted
  }
  if(!b||!b.unknown||b.height!==5||preserved(b)||b.detailTier<3||b.coverageTier<3||
    b.claimed||b.owner||b.reserved||b.authored||b.edited||b.model||b.campusArt||
    b.profile||b.part||b.lift||b.tiered||b.hidden||b.measured||b.reviewedShell||
    b.glass||b.draw||b.structureKind||b.residence||b.plan||b.anchor||b.entryId||
    b.entry||b.arrivalDoor||b.mappedEntry||b.doors?.length||b.openings?.length||
    b.outlets?.length||b.fittings?.length||b.heritage||b.styleInfo||b.roofEvidence||
    b.roofPhoto||b.shape||b.roofHeight||b.colour||b.tile||b.levels||b.surveyHeight||
    b.tenants?.length||b.interior||b.steps||b.front?.mapped||b.listing||b.physicsDoors||
    b.name&&b.name!=='Museum of Tolerance')return

  const edges=ring.map(([x,z],n)=>{
    const [u,v]=ring[(n+1)%ring.length],l=Math.hypot(u-x,v-z)
    const c=(u-x)/l,s=(v-z)/l,yaw=-Math.atan2(s,c)
    const point=(a,out=0)=>[x+c*a+s*out,z+s*a-c*out]
    const local=(a,d)=>[(a-x)*c+(d-z)*s,(a-x)*s-(d-z)*c]
    return {l,yaw,point,local}
  })
  const garden=edges[1],entry=garden.l-3,gap=2.4
  if(entry<4||edges[7].l<40)return
  const [dx,dz]=garden.point(entry)
  const door={id:id+'-garden',x:dx,z:dz,normal:garden.yaw+Math.PI,length:gap,primary:true}
  const leaves=[-1,1].map(side=>({side}))
  let offset,floor,last,slide=0
  const centre=p=>entry+p.side*(gap/4+slide)
  const walls=[]
  edges.forEach((edge,n)=>{
    const add=(lo,hi)=>walls.push({edge,lo,hi})
    if(n===1){add(0,entry-gap/2);add(entry+gap/2,edge.l)}
    else add(0,edge.l)
  })
  function inside(x,z){
    let hit=false
    for(let n=0,m=ring.length-1;n<ring.length;m=n++){
      const [a,c]=ring[m],[u,v]=ring[n]
      if((c>z)!==(v>z)&&x<a+(u-a)*(z-c)/(v-c))hit=!hit
    }
    return hit
  }
  const art={id,door,entryId:door.id,approach:2,edgeHall:true,
    splitContact:()=>true,wall(){},
    blockedAt(x,z){
      const [a,d]=garden.local(x,z)
      if(Math.abs(d-.12)<.05&&leaves.some(p=>Math.abs(a-centre(p))<=gap/4))return true
      return walls.some(({edge,lo,hi})=>{
        const [u,v]=edge.local(x,z)
        return u>=lo&&u<=hi&&Math.abs(v)<.11
      })
    },
    walkAt(x,z){if(inside(x,z))return floor},
    // Register the moving exterior entry without replacing existing floor maps.
    mapAt(){return null},
    tickEntry(x,z){
      if(!offset)return
      const [u,v]=garden.local(x-offset.x,z-offset.z)
      const now=performance.now(),dt=Math.min(.1,(now-(last??now))/1000)
      last=now
      const near=Math.abs(u-entry)<2.8&&Math.abs(v)<3
      slide=Math.max(0,Math.min(gap/2+.04,slide+(near?1:-1)*dt*2.6))
      for(const p of leaves){
        const [a,c]=garden.point(centre(p),.12)
        if(p.mesh){p.mesh.position.x=a;p.mesh.position.z=c}
        if(p.hit){p.hit.x=offset.x+a;p.hit.z=offset.z+c}
      }
    },
    interior(host,{ground,offset:o,store,solid}){
      offset=o
      last=undefined
      floor=ground(dx,dz)+.025
      host.doors.push({...door,y:floor})
      if(!store||!o)return
      for(const {edge,lo,hi} of walls){
        const [x,z]=edge.point((lo+hi)/2)
        store.add(solid(o.x+x,o.z+z,(hi-lo)/2,.11,edge.yaw,o.y+(host.base??floor)-9,
          o.y+(host.base??floor)+host.height,'wall'))
      }
      for(const p of leaves){
        const [x,z]=garden.point(centre(p),.12)
        p.hit=store.add(solid(o.x+x,o.z+z,gap/4,.04,garden.yaw,o.y+floor-.1,
          o.y+floor+2.45,'smooth',{noGrip:true,sweepRadius:1.4}))
      }
    },
    drawElevation(host,{x,z,u,v,base,top,box,glassSheet,parent,T}){
      const n=ring.findIndex(([a,d])=>Math.hypot(a-x,d-z)<.001)
      if(n<0)return false
      const edge=edges[n],{l,yaw,point}=edge
      const [ex,ez]=point(l)
      if(Math.hypot(ex-u,ez-v)>.001)return false
      const band=(a,y,w,h,depth,color,out=0)=>{
        const [px,pz]=point(a,out)
        box(px,y,pz,w,h,depth,yaw,color)
      }
      const bottom=base-9
      band(l/2,top-.105,l,.21,.38,trim)
      if(n!==7&&n!==6&&n!==1)return false
      const sill=n===1?(floor??base):base+.18
      const head=n===1?sill+2.45:base+2.85
      if(head>=top-.3&&n!==1)return false
      const pane=(lo,hi,y,t)=>{
        const [a,c]=point(lo),[d,f]=point(hi)
        glassSheet([a,y,c],[d,y,f],t-y)
      }
      const run=(lo,hi)=>{
        const w=hi-lo,count=Math.max(1,Math.round(w/1.65))
        band((lo+hi)/2,(bottom+sill)/2,w,sill-bottom,.22,stone)
        pane(lo,hi,sill,top-.2)
        for(let k=0;k<=count;k++)
          band(lo+w*k/count,(top+sill)/2,.065,top-sill,.14,rail)
        band((lo+hi)/2,head,w,.14,.28,trim)
      }
      if(n!==1){run(0,l);return true}
      run(0,entry-gap/2)
      run(entry+gap/2,l)
      if(head<top-.2)pane(entry-gap/2,entry+gap/2,head,top-.2)
      band(entry,head+.06,gap,.12,.32,rail)
      const glass=new T.MeshStandardMaterial({color:0x87acba,transparent:true,opacity:.31,
        depthWrite:false,roughness:.2})
      const frameMat=new T.MeshStandardMaterial({color:0x35454b})
      const sheet=new T.BoxGeometry(gap/2,2.45,.035),post=new T.BoxGeometry(.045,2.45,.065)
      for(const p of leaves){
        const [a,c]=point(centre(p),.12)
        const mesh=p.mesh=new T.Mesh(sheet,glass)
        mesh.position.set(a,sill+1.225,c)
        mesh.rotation.y=yaw
        for(const side of [-1,1]){
          const bar=new T.Mesh(post,frameMat)
          bar.position.x=side*(gap/4-.023)
          mesh.add(bar)
        }
        parent.add(mesh)
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        for(const p of leaves)if(p.mesh?.parent===parent)p.mesh=null
        for(const item of [sheet,post,glass,frameMat])item.dispose()
      })
      return true
    }
  }
  Object.assign(b,{campusArt:art,anchor:door,authored:true,protected:true,detailTier:3,
    unknown:false,pitched:false,shape:'flat',colour:stone})
}

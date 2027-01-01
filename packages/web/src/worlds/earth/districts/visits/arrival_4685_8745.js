// Parque de la Exposición, Tópico. OSM / OpenFreeMap z14, 4096 units.
// Street View Feb 2013, looking NW from the pergola. The door faces the
// café. Preserve the paved approach at grade and the adjoining café shell.
import {preserved} from '../handmade.js'
import {box as contact} from '../../../../mechanics/climb/solids.js'

const outline=[[3933,322],[3935,317],[3940,316],[3945,318],[3946,324],[3942,329],[3935,327]]
const id='lima-topico', blue='#45579b', timber='#713923', stone='#dfd1b9'
const gap=1.8, head=2.34

function eligible(h){
  return h.unknown && h.height===5 && h.rim?.length===1 && h.rim[0].length===outline.length &&
    !preserved(h) && !(h.detailTier<3 || h.coverageTier<3 || h.owner || h.claimed ||
    h.reserved || h.authored || h.handmade || h.edited || h.campusArt || h.model ||
    h.reviewedShell || h.profile || h.plan || h.hidden || h.part || h.structureKind ||
    h.lift || h.shape || h.roofHeight || h.roofEvidence || h.roofPhoto || h.heritage ||
    h.draw || h.entryId || h.mappedEntry || h.front?.entrance!=null || h.doors?.length ||
    h.outlets?.length || h.glass || h.colour || h.tile || h.levels || h.styleInfo ||
    h.interior || h.openings || h.name && h.name!=='Tópico')
}

export function apply(data,frame,key,i,j){
  if(i!==4685 || j!==8745)return
  const unit=frame.span/4096
  const ring=outline.map(([x,z])=>[(i-frame.ox)*frame.span+x*unit,(j-frame.oz)*frame.span+z*unit])
  let found
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!eligible(h))continue
    const r=h.rim[0]
    const start=r.findIndex(([x,z])=>Math.hypot(x-ring[0][0],z-ring[0][1])<.001)
    if(start<0 || !ring.every(([x,z],n)=>{
      const [u,v]=r[(start+n)%r.length]
      return Math.hypot(x-u,z-v)<.001
    }))continue
    if(found)return
    found={h,edge:(start+4)%r.length}
  }
  if(!found)return
  const {h,edge}=found
  Object.assign(h,{name:'Tópico',authored:true,protected:true,detailTier:1,
    height:6.45,roofHeight:1.45,colour:blue,campusArt:clinic(h,edge)})
}

function clinic(h,edge){
  const r=h.rim[0], a=r[edge], b=r[(edge+1)%r.length]
  const len=Math.hypot(b[0]-a[0],b[1]-a[1])
  const c=(b[0]-a[0])/len,s=(b[1]-a[1])/len
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  const door={id,x,z,normal:Math.atan2(s,-c),length:gap,primary:true}
  const point=t=>[x+c*t,z+s*t]
  const walls=r.map(([u,v],n)=>{
    const [p,q]=r[(n+1)%r.length]
    const length=Math.hypot(p-u,q-v)
    return {u,v,dx:(p-u)/length,dz:(v-q)/length,length}
  })
  // Inward distance to each side of the convex ring, normalized to its
  // centre. The same planes determine the cap mesh and climb height.
  const fraction=(u,v)=>Math.max(0,Math.min(...walls.map(w=>
    ((u-w.u)*w.dz+(v-w.v)*w.dx)/((h.x-w.u)*w.dz+(h.z-w.v)*w.dx))))
  const local=r.map(([u,v])=>[u-h.x,v-h.z])
  const xs=local.map(p=>p[0]),zs=local.map(p=>p[1])
  const room={id,name:h.name,kind:'hall',x:Math.min(...xs),z:Math.min(...zs),
    w:Math.max(...xs)-Math.min(...xs),d:Math.max(...zs)-Math.min(...zs),points:local}
  const plans=[{building:id,id:'1',floorLabel:'1',y:0,rooms:[room],
    doors:[[x-h.x,z-h.z,c*gap,s*gap]],features:[{id,name:h.name,kind:'exit',
      x:x-h.x,z:z-h.z,publicEntry:true,outdoors:true,to:[]}],
    windows:[],furniture:[],footprints:[],obstacles:[]}]
  let leaves=[],progress=0,last=0
  return {id,entryId:id,door,streetEdges:new Set(),
    mapAt(u,v,y){
      if(fraction(u,v)>0 && Math.abs(y)<3)return {name:h.name,id:'1',plans,
        room:h.name,x:u-h.x,z:v-h.z,planAngle:0,outline:true}
    },
    splitContact(n,wall){
      if(n!==edge)return false
      wall(...a,...point(-gap/2))
      wall(...point(gap/2),...b)
      return true
    },
    roof(building,cap,{quad,tri}){
      const rise=building.roofBudget||1.45
      const crown=r.map(([u,v])=>[h.x+(u-h.x)*.44,cap+rise,h.z+(v-h.z)*.44])
      r.forEach(([u,v],n)=>{
        const k=(n+1)%r.length,[p,q]=r[k]
        quad([u,cap,v],crown[n],crown[k],[p,cap,q],'#837b70')
        tri(crown[n],[h.x,cap+rise,h.z],crown[k],'#948b7c')
      })
      return {clipped:true,height:(u,v)=>cap+rise*Math.min(1,fraction(u,v)/.56)}
    },
    tickEntry(u,v){
      const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
      last=now
      const near=Math.abs((u-x)*c+(v-z)*s)<1.65 && Math.abs((u-x)*s-(v-z)*c)<2.9
      progress=Math.max(0,Math.min(1,progress+dt*(near?4:-2)))
      for(const move of leaves)move(progress)
    },
    drawElevation(building,{i,box,glassSheet,base,top,parent,T,offset,store}){
      const {u,v,dx,dz,length}=walls[i], yaw=Math.atan2(dz,dx)
      const front=i===edge,side=i===(edge+r.length-1)%r.length
      const pos=(t,y,out=0)=>[u+dx*t-dz*out,y,v-dz*t-dx*out]
      const bar=(t,y,w,height,d,paint,out=0)=>box(...pos(t,y,out),w,height,d,yaw,paint)
      const m=length/2
      function panel(left,right,low,high){
        if(high>low)bar((left+right)/2,(low+high)/2,right-left,high-low,.22,blue)
      }
      function pane(low,high,w){
        const l=m-w/2,r=m+w/2
        panel(0,l,low,high)
        panel(r,length,low,high)
        glassSheet(pos(l,low),pos(r,low),high-low)
        for(const t of [l,m,r])bar(t,(low+high)/2,.055,high-low,.16,timber)
        for(const y of [low,(low+high)/2,high])bar(m,y,w,.06,.16,timber)
        bar(m,low-.05,w+.14,.1,.36,stone,.03)
      }
      if(front){
        panel(0,m-gap/2,base-.5,base+head)
        panel(m+gap/2,length,base-.5,base+head)
        panel(0,length,base+head,base+2.85)
        pane(base+2.85,top-.44,.56)
        panel(0,length,top-.44,top)
        for(const e of [-1,1])bar(m+e*(gap/2+.045),base+head/2,.09,head,.29,timber)
        bar(m,base+head+.05,gap+.18,.1,.29,timber)
        building.doors.push({...door,y:base})
        if(store){
          store.add(contact(offset.x+x,offset.z+z,gap/2,.12,yaw,offset.y+base+head,offset.y+top))
          leaves=[-1,1].map(e=>{
            const leaf=new T.Group()
            leaf.rotation.y=yaw
            parent.add(leaf)
            const part=(w,height,d,y,depth,color)=>{
              const mesh=new T.Mesh(new T.BoxGeometry(w,height,d),new T.MeshStandardMaterial({color}))
              mesh.position.set(0,y,depth)
              leaf.add(mesh)
            }
            part(gap/2,head,.075,head/2,0,timber)
            for(const y of [.56,1.72])part(.65,.88,.035,y,.045,'#915438')
            const hit=store.add(contact(offset.x+x,offset.z+z,gap/4,.05,yaw,
              offset.y+base,offset.y+base+head,'wall',{sweepRadius:2,noGrip:true}))
            function move(p){
              const [px,py,pz]=pos(m+e*(gap/4+p*(gap/2+.03)),base,.2)
              leaf.position.set(px,py,pz)
              hit.x=offset.x+px
              hit.z=offset.z+pz
            }
            move(progress)
            return move
          })
        }
      }else if(side){
        panel(0,length,base-.5,base+1.04)
        pane(base+1.04,base+2.27,1.14)
        panel(0,length,base+2.27,top)
      }else panel(0,length,base-.5,top)
      for(const [y,height,d,paint] of [[base+2.58,.16,.38,stone],[base+2.72,.09,.45,stone],
        [base+2.82,.07,.28,timber],[top-.33,.13,.29,timber],[top-.05,.1,.4,stone]])
        bar(m,y,length+.14,height,d,paint)
      return true
    }
  }
}

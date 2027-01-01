// map-ref: q1105811. OpenFreeMap 14/2627/6326, restaurant POI 3141154431.
// Local X runs south along the frontage. Positive Z faces Shattuck.
import {handmade,preserved} from '../handmade.js'

const id='q1105811'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  const [ox,oz]=frame.position(37.8795806,-122.2690167)
  const targets=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||r.length<6||r.length>7)continue
    if([[-1.1,-4],[-.1,3],[14.5,.7],[14.9,2.1],[31.9,-9.2],[33.3,-.7]]
      .every(([u,v])=>r.some(([x,z])=>Math.hypot(x-ox-u,z-oz-v)<.85)))targets.add(h)
  }
  if(targets.size!==1)return
  const [b]=targets
  if(preserved(b)||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||
     b.residence||b.tiered||b.edited||b.entry||b.outlets?.length)return
  const ring=b.rim[0]
  const [[ax,az],[bx,bz]]=[...new Map(ring.map(p=>[p.join(','),p])).values()].sort((a,b)=>a[0]-b[0]).slice(0,2).sort((a,b)=>a[1]-b[1])
  const width=Math.hypot(bx-ax,bz-az)
  if(width<6.65||width>7.55)return
  const yaw=Math.atan2(az-bz,bx-ax),c=Math.cos(yaw),s=Math.sin(yaw)
  const X=(ax+bx)/2,Z=(az+bz)/2
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const [x,z]=world(-1.87,0)
  const door={x,z,normal:yaw,length:1.44,primary:true}
  const front=ring.findIndex(([x,z],k)=>{
    const [u,v]=ring[(k+1)%ring.length]
    return Math.hypot(x-u,z-v)>6&&Math.abs((x+u)/2-X)<.15&&Math.abs((z+v)/2-Z)<.15
  })
  if(front<0)return
  const art={id,door,streetEdges:new Set([front]),wall(){},
    splitContact(n,wall){
      if(n!==front)return false
      wall(ax,az,...world(-2.59,0))
      wall(...world(-1.15,0),bx,bz)
      return true
    },
    interior(h,{store,solid,offset}){
      if(!store)return
      function obstacle(x,z,w,d,lo,hi){
        const [u,v]=world(x,z)
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,yaw,
          h.base+offset.y+lo,h.base+offset.y+hi,'wall'))
      }
      for(let k=0;k<8;k++)obstacle(-1.87,3.48-k*.42,1.74,.42,-Infinity,.15*(k+1))
      obstacle(-1.87,-.87,1.74,2.5,-Infinity,1.2)
      obstacle(-1.87,-2.08,1.74,.14,1.2,4)
      for(const x of [-2.76,-.98])obstacle(x,.78,.09,5.68,-Infinity,2.15)
      obstacle(1.16,3.55,4.16,.22,-Infinity,3.68)
      obstacle(-1.87,0,1.44,.24,3.72,4.32)
    },
    approach:5.5,components:[{id:'bay',glass:true,lightSource:false}],
    drawElevation(h,{i,box,T,parent}){
      if(i!==front)return false
      const y=h.base
      h.doors.push({...door,y})
      const put=(u,v,d,w,height,depth,color)=>{
        const [x,z]=world(u,d)
        box(x,y+v,z,w,height,depth,yaw,color)
      }
      const oak='#92522f',dark='#482b22',gold='#c28b59',iron='#39332e',brick='#a1503e'
      const root=new T.Group()
      root.position.set(X,y,Z)
      root.rotation.y=yaw
      parent.add(root)
      const pane=new T.PlaneGeometry()
      const clear=new T.MeshStandardMaterial({color:0x98bec4,transparent:true,
        opacity:.23,depthWrite:false,roughness:.17,side:T.DoubleSide})
      function sheet(x,y,z,w,h,material=clear){
        const mesh=new T.Mesh(pane,material)
        mesh.position.set(x,y,z)
        mesh.scale.set(w,h,1)
        root.add(mesh)
      }
      // Two glazed bands with deep sills and divided transoms.
      function bay(x,y,z,w,h,count){
        sheet(x,y,z,w,h)
        for(let k=0;k<=count;k++){
          const u=x+w*(k/count-.5)
          put(u,y,z+.04,.095,h,.16,oak)
          put(u,y,z+.13,.028,h,.03,gold)
        }
        for(const v of [-h/2,h/2-.46,h/2])put(x,y+v,z+.045,w+.14,.1,.19,dark)
        put(x,y-h/2-.09,z+.13,w+.24,.12,.34,gold)
      }
      put(0,4.55,-.04,width,.42,.28,dark)
      put(0,8.42,-.05,width,.47,.32,oak)
      put(0,9.32,-.07,width,1.36,.24,dark)
      for(let k=0;k<13;k++)put(0,4.86+.09*k,.06,width,.086,.1,k%2?oak:'#804427')
      bay(0,7.09,.16,width-.52,2.22,8)
      bay(.99,2.88,.04,4.38,2.82,5)
      put(.99,.69,0,4.52,1.48,.21,oak)
      for(let k=0;k<22;k++)put(-1.15+.203*k,.72,.13,.042,1.34,.06,dark)
      for(const x of [-width/2+.12,width/2-.12,-1.17,-2.58])
        put(x,2.19,.13,.21,4.38,.32,dark)
      for(const x of [-width/2+.12,width/2-.12])put(x,6.5,.16,.24,3.83,.38,oak)
      put(-3,2.16,0,.86,4.32,.2,oak)
      put(-1.87,4.04,0,1.42,.64,.22,oak)
      // Recess between the jambs stays open. Brick risers and timber handrails.
      put(-1.87,.6,-.87,1.74,1.2,2.5,brick)
      for(const x of [-2.76,-.98])put(x,2.08,-1.02,.1,4.16,2.08,dark)
      put(-1.87,1.52,-2.08,1.74,.64,.14,oak)
      bay(-1.87,2.75,-2.08,1.62,1.85,2)
      put(-1.87,3.97,-2.08,1.74,.58,.14,dark)
      put(-1.87,4.26,-1.02,1.74,.16,2.16,dark)
      for(let k=0;k<8;k++){
        const z=3.48-k*.42,h=.15*(k+1)
        put(-1.87,h/2,z,1.74,h,.42,k%2?brick:'#944537')
        put(-1.87,h,z+.19,1.76,.022,.038,'#d8a586')
        for(const x of [-2.76,-.98])put(x,h+.45,z,.05,.9,.05,iron)
      }
      for(const x of [-2.76,-.98]){
        const rail=new T.Mesh(new T.BoxGeometry(.08,.09,3.57),new T.MeshStandardMaterial({color:0x825236}))
        rail.position.set(x,1.59,2.01)
        rail.rotation.x=.343
        root.add(rail)
      }
      for(const z of [.6,3.56]){
        for(const x of [-2.85,-.89,1.26,3.2])put(x,1.86,z,.12,3.72,.13,iron)
        put(.15,3.68,z,6.25,.14,.16,iron)
      }
      put(1.16,.33,3.55,4.16,.66,.22,'#683f35')
      for(let k=0;k<25;k++){
        const x=-.87+k*.169
        put(x,2.1,3.55,.034,2.88,.044,iron)
        for(const y of [1.18,2.75])put(x,y,3.55,.078,.08,.075,oak)
      }
      for(let k=0;k<13;k++)put(-2.85+k*.5,3.76,2.05,.072,.1,3.32,dark)
      put(.35,1.93,3.61,.66,.91,.08,gold)
      put(.35,1.93,3.66,.55,.8,.025,'#f4e1bd')
      for(let k=0;k<7;k++)put(.35,2.17-k*.075,3.68,.37,.012,.02,oak)
      // Broad paired eaves and projecting rafters.
      for(const y of [4.55,8.65]){
        put(0,y,.57,width,.15,1.42,dark)
        for(let k=-6;k<=6;k++)put(k*.51,y-.14,.66,.094,.16,1.45,oak)
      }
      const canvas=document.createElement('canvas')
      canvas.width=768;canvas.height=192
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#50453a'
      ctx.beginPath();ctx.moveTo(0,90);ctx.quadraticCurveTo(384,-80,768,90)
      ctx.lineTo(768,190);ctx.quadraticCurveTo(384,20,0,190);ctx.fill()
      ctx.font='bold 73px Georgia, serif';ctx.textAlign='center'
      ctx.strokeStyle='#fff1cc';ctx.fillStyle='#943c30';ctx.lineWidth=6
      Array.from('CHEZ·PANISSE').forEach((letter,k)=>{
        const t=(k-5.5)/6
        ctx.save();ctx.translate(384+t*368,81+78*t*t);ctx.rotate(Math.atan(.424*t))
        ctx.strokeText(letter,0,0);ctx.fillText(letter,0,0);ctx.restore()
      })
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      const sign=new T.MeshBasicMaterial({map,alphaTest:.45,side:T.DoubleSide})
      sheet(-1.87,3.4,3.68,2.04,.51,sign)
      pane.addEventListener('dispose',()=>{map.dispose();sign.dispose();clear.dispose()})
      return true
    }}
  Object.assign(b,handmade,{name:'Chez Panisse',campusArt:art,anchor:door})
}

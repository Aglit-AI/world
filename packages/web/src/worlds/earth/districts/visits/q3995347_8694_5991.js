// OSM contributors w182531254 inside w182516429. The palace retains its
// original ground-level shops, entrances, contacts and map. Only raise the
// distinct tower ring from just below the roof, never through a shop.
import {handmade} from '../handmade.js'
const tower=[[40.67,78.51],[41.1,72.87],[47.17,74.17],[46.3,79.81]]
const palace=[[34.16,77.21],[36.33,69.84],[51.93,81.11],[59.73,62.9],[67.54,59]]
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [a,b]=frame.position(43.4678131,11.04293975)
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
  function single(points){
    const found=[...houses].filter(h=>points.every(([u,v])=>
      h.rim?.[0]?.some(([x,z])=>Math.hypot(x-a-u,z-b-v)<.86)))
    return found.length===1&&found[0]
  }
  const h=single(tower),base=single(palace)
  if(!h||!base||base===h||h.rim.length!==1||h.rim[0].length!==4)return
  for(const item of [h,base]){
    if(item.authored||item.protected||item.campusArt||item.part||item.lift||
      item.tiered||item.model||item.profile||item.residence||item.edited)return
  }
  if(h.doors?.length||h.outlets?.length||!(base.height>=4&&base.height<16))return
  const lift=base.height-.45
  const art={id:'q3995347',wall(){},
    drawElevation(host,{i,parent,T}){
      if(i!==0)return true
      const root=new T.Group()
      root.name=art.id
      root.position.set(a+43.81,host.base-lift,b+76.34)
      root.rotation.y=-.186
      shaft(T,root,lift)
      parent.add(root)
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        root.traverse(m=>{
          if(!m.isMesh)return
          if(m.isInstancedMesh)m.dispose()
          m.geometry.dispose()
          m.material.dispose()
        })
      })
      return true
    }}
  Object.assign(h,handmade,{name:'Torre dei Becci',campusArt:art,height:36.66,lift,
    shape:'flat',pitched:false,unknown:false,colour:'#ab9c85',tile:'#ab9577'})
}
// Torre dei Becci. Commons San_gimignano_torri_10.JPG and _03.JPG.
// Estimate courses from the two elevations. Local +Z faces Via San Giovanni.
export function shaft(T,root,lift){
  const parts=[],p=new T.Object3D()
  let seed=254
  function rand(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
  const swatches=[0xbba788,0xc2b091,0xbfaf99,0xa59985,0xb3a18b,0xc5bba6,0xb7ab94]
  for(let side=0;side<4;side++){
    const theta=side*Math.PI/2,c=Math.cos(theta),s=Math.sin(theta)
    function place(obj,x,y,z){
      obj.position.set(c*x+s*z,y,c*z-s*x)
      obj.rotation.y=theta
    }
    function stone(x,y,z,w,h,d,color){
      place(p,x,y,z)
      p.scale.set(w,h,d)
      p.updateMatrix()
      parts.push([p.matrix.clone(),color])
    }
    function course(a,b,y,h){
      stone((a+b)/2,y,2.61,b-a,h+.001,.4,0x847760)
      while(a<b-.015){
        let w=.38+.62*rand()
        if(a+w+.29>b)w=b-a
        stone(a+w/2,y,2.82,w-.012,h-.014,.08+.052*rand(),swatches[Math.floor(rand()*7)])
        a+=w
      }
    }
    // The highest slit is on the piazza side.
    const slit=[23,20,31,16][side]
    // Dry, open loopholes. Keep the through-cut free of opaque backers.
    const n=Math.ceil((12.5-lift)/.38)
    for(let j=0;j<n;j++){
      const dh=(12.5-lift)/n
      course(-2.86,2.86,lift+(j+.5)*dh,dh)
    }
    for(let j=0;j<80;j++){
      const y=j<40?12.5+(j+.5)*.35:26.5+(j-39.5)*.25
      const h=j<40?.35:.25
      if(y+h/2<=lift)continue
      if(y>=slit&&y<slit+1.5){
        course(-2.86,-.25,y,h)
        course(.25,2.86,y,h)
      }else course(-2.86,2.86,y,h)
    }
    stone(0,slit-.05,2.69,.86,.115,.63,0xbaab91)
    stone(0,slit+1.54,2.69,.95,.14,.54,0xb2a286)
    for(let j=0;j<7;j++)stone(-2.515+(.82*j)+(j===6?-.22:0),36.58,2.65,j===6?.37:.81,.16,.54,0xb3a793)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}

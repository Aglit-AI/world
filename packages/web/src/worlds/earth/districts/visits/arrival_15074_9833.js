// Sydney Boys High School, Moore Park edge. OpenStreetMap contributors (ODbL).
// OpenFreeMap 2026-12-27, z14/15074/9833: two gate POIs on the school boundary.
// Leaf dimensions and hardware inferred. Keep both mapped passages open.
import {handmade} from '../handmade.js'

const gates=[[-33.89201509,151.21880829],[-33.89160987,151.21961832]]

export function apply(data,frame,key,i,j){
  if(i!==15074||j!==9833)return
  const ends=gates.map(p=>frame.position(...p))
  const dx=ends[1][0]-ends[0][0],dz=ends[1][1]-ends[0][1]
  const length=Math.hypot(dx,dz)
  if(!(length>85&&length<90))return
  const c=dx/length,s=dz/length,yaw=-Math.atan2(s,c)
  for(const [index,[u,v]] of ends.entries()){
    // Separate footprints keep the approach out of roof and wall queries.
    for(const side of [-1,1]){
      const id='q7659840-gate-'+index+'-'+side
      const at=(a,b)=>[u+c*a-s*b,v+s*a+c*b]
      const [x,z]=at(side*2.2,0)
      const k=Math.floor(x/128)+','+Math.floor(z/128)
      let part=data.cells.get(k)
      if(!part){
        part={houses:[],roads:[],rails:[],trees:[],sites:[]}
        data.cells.set(k,part)
      }
      if(part.houses.some(h=>h.campusArt?.id===id))continue
      const point=(a,b)=>[x+c*a-s*b,z+s*a+c*b]
      const rim=[point(-.8,-.09),point(.8,-.09),point(.8,.09),point(-.8,.09)]
      const post=-side*.71
      const art={
        id,splitContact:()=>true,wall(){},
        roof:host=>({ownsDeck:true,clipped:true,height:()=>host.base+1.815}),
        blockedAt(a,b){
          return Math.abs((a-x)*c+(b-z)*s)<.8&&Math.abs((b-z)*c-(a-x)*s)<.09
        },
        interior(host,{offset,store,solid}){
          if(!store)return
          const y=host.base+offset.y
          store.add(solid(x+offset.x,z+offset.z,.8,.09,yaw,y,y+1.69,'wall',{noGrip:true}))
        },
        drawElevation(host,{i,base,box}){
          if(i)return true
          const steel='#30454b',edge='#536967'
          function bar(a,y,w,h,d,color=steel){
            const [px,pz]=point(a,0)
            box(px,base+y,pz,w,h,d,yaw,color)
          }
          bar(post,.8,.14,1.84,.14)
          bar(post,1.74,.18,.055,.18,edge)
          bar(post,1.79,.12,.05,.12)
          for(const y of [.29,1.39])bar(post,y,.17,.09,.17,edge)
          for(const y of [.2,1.31,1.53])bar(side*.08,y,1.42,.055,.055)
          for(let n=0;n<=11;n++){
            const a=side*(-.59+n*.123)
            const w=n===0||n===11 ? .046 : .023
            bar(a,.88,w,1.47,w)
          }
          return true
        }
      }
      part.houses.push({...handmade,x,z,rim:[rim],size:.288,height:1.815,lift:0,
        shape:'flat',pitched:false,part:true,steps:null,fittings:[],campusArt:art})
    }
  }
}

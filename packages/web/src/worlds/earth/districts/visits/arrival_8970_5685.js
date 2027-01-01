// Námestie Eugena Suchoňa. Umenie mesta, work recriDcNErYKseaF5,
// photo 1255. The taller and lower shrubs sit outside the granite triangle.
// Common privet inferred from dense paired oval leaves. Positions estimated
// against the 7.04 m sides in slovakiaModels, preserving the east approach.
import {handmade} from "../handmade.js"

function privet(x,z,h,phase){
  const id="suchon-privet-"+phase
  const r=.13*h
  const rim=[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]
  const art={
    id,splitContact:()=>true,wall(){},blockedAt:()=>false,interior(){},
    roof:()=>({ownsDeck:true,clipped:true,height:()=>null}),
    drawElevation(host,{i,base,tri,box}){
      if(i)return true
      const point=(a,y,b)=>[x+h*a,base+h*y,z+h*b]
      for(let k=0;k<9;k++){
        const t=phase+k*2.39996
        const d=.21*Math.sqrt(k/8)
        const a=d*Math.cos(t),b=d*Math.sin(t)
        const y=.75-.045*k+.054*Math.sin(3*t)
        box(x+h*a,base+h*(y*.5-.04),z+h*b,h*.019,h*(y+.12),h*.022,t,"#564838")
        // Overlapping sprays, with individual opposite leaves on the tips.
        const top=point(a,y+.22,b),low=point(a,y-.29,b)
        const ring=Array.from({length:7},(_,j)=>{
          const u=t+j*2*Math.PI/7
          return point(a+.168*Math.cos(u),y+.038*Math.sin(4*u),b+.168*Math.sin(u))
        })
        for(let j=0;j<7;j++){
          const p=ring[j],q=ring[(j+1)%7]
          tri(top,q,p,j%2?"#486932":"#547337")
          tri(low,p,q,j%2?"#304c28":"#385828")
        }
        for(let n=0;n<4;n++){
          const u=t+n*Math.PI/2,c=Math.cos(u),s=Math.sin(u)
          const leaf=(l,w,v)=>point(a+c*l-s*w,y+v,b+s*l+c*w)
          const root=leaf(0,0,.21),tip=leaf(.105,0,.26)
          const mid=leaf(.055,0,.25)
          for(const side of [-1,1]){
            const edge=leaf(.051,side*.022,.23)
            const color=side>0?"#638342":"#779453"
            tri(root,edge,mid,color)
            tri(mid,edge,tip,color)
            tri(mid,edge,root,color)
            tri(tip,edge,mid,color)
          }
        }
      }
      return true
    }
  }
  return {...handmade,x,z,rim:[rim],size:4*r*r,height:h,lift:0,
    shape:"flat",pitched:false,part:true,steps:null,fittings:[],campusArt:art}
}

export function apply(data,frame,key,i,j){
  if(i!==8970||j!==5685)return
  const [cx,cz]=frame.position(48.1417872,17.1101848)
  for(const [dx,dz,h,phase] of [[-3.17,.04,1.48,1],[-1.86,-1.89,.86,2]]){
    const x=cx+dx,z=cz+dz
    const slot=Math.floor(x/128)+","+Math.floor(z/128)
    let cell=data.cells.get(slot)
    if(!cell){
      cell={houses:[],roads:[],rails:[],trees:[],sites:[]}
      data.cells.set(slot,cell)
    }
    const shrub=privet(x,z,h,phase)
    if(!cell.houses.some(b=>b.campusArt?.id===shrub.campusArt.id))
      cell.houses.push(shrub)
  }
}

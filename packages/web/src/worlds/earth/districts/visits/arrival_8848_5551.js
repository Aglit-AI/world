// Karlovo náměstí, Karolina Světlá. OpenStreetMap contributors via
// OpenFreeMap 20261227, 14/8848/5551. Three paved footways share
// node (998,797). T3 inferred sett edging, joint spacing and stone tones.
import {handmade,preserved} from "../handmade.js"

const arms=[[-21,-41],[-16,43],[123,27]]
const stone=["#a49d92","#b4aca0","#a9a399","#99948c"]

export function apply(data,frame,key,i,j){
  if(i!==8848||j!==5551)return
  const unit=frame.span/4096
  const x=(i-frame.ox)*frame.span+998*unit
  const z=(j-frame.oz)*frame.span+797*unit
  for(const [u,v] of arms){
    const length=Math.hypot(u,v),dx=u/length,dz=v/length
    const id="svetla-walk-"+u
    // Require a live, unprotected segment meeting the fork in this direction.
    for(const cell of data.cells.values()){
      const match=cell.roads.find(seg=>{
        const [a,b,w,h]=seg,r=seg.road
        if(!r||r.kind!=="footway"||r.surface!=="paved"||seg[7]||
           seg.deck||preserved(seg)||preserved(r))return false
        const along=(a-x)*dx+(b-z)*dz
        return along>0&&Math.abs(along-Math.hypot(w,h)/2)<.04&&
          Math.abs((a-x)*dz-(b-z)*dx)<.04&&Math.abs(w*dz-h*dx)<.04
      })
      if(!match)continue
      if(!cell.sites.some(s=>s.id===id)){
        cell.sites.push({...handmade,id,type:id,x,z,kind:"monument",coverageTier:3,
          draw(site,ground,{quad}){
            const base=ground.pavingBase??ground
            const point=(t,d)=>{
              const a=x+dx*t-dz*d,b=z+dz*t+dx*d
              return [a,base(a,b)+.096,b]
            }
            // Stagger the narrow inner course. Keep the junction clear
            // and stay inside the existing 2.3 m walk on both sides.
            const end=Math.min(length*unit-.9,16)
            for(const side of [-1,1])for(let row=0;row<2;row++){
              const centre=side*(row ? .856:1.01),half=row ? .042:.096
              const pitch=row ? .39:.78
              for(let k=0;;k++){
                const start=1.42+k*pitch+(row ? .195:0)
                const stop=Math.min(start+pitch-.014,end)
                if(stop-start<.12)break
                const tint=row?"#746f68":stone[(k*3+side+2)&3]
                quad(point(start,centre-half),point(stop,centre-half),
                  point(stop,centre+half),point(start,centre+half),tint)
              }
            }
          }
        })
      }
      break
    }
  }
}

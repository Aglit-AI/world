// Cour royale, looking back from the Cour de Marbre.
// OpenStreetMap contributors, OpenFreeMap 20261227 14/8288/5640.
// https://commons.wikimedia.org/wiki/File:Cour_royale_de_Versailles.jpg
// T3 estimate of sett sizes, bond and relief. The adjoining marble work
// ends 29 m from the entrance. Leave its mesh and all contacts alone.
import {handmade} from '../handmade.js'

const id='versailles-royale-setts'
const stones=['#b2a594','#a99c8d','#b7aa98','#aea296','#a2978c','#b5a99d']

export function apply(data,frame,key,i,j){
  if(i!==8288||j!==5640)return
  const [cx,cz]=frame.position(48.804727716,2.120546401)
  for(const cell of data.cells.values()){
    if(cell.sites.some(site=>site.id===id))return
  }
  for(const cell of data.cells.values())for(const house of cell.houses){
    const ring=house.rim?.[0]
    if(!ring||ring.length<80||house.hidden||house.part||house.lift)continue
    for(let n=0;n<ring.length;n++){
      const [x,z]=ring[n],[u,v]=ring[(n+1)%ring.length]
      const X=(x+u)/2,Z=(z+v)/2,len=Math.hypot(x-u,z-v)
      if(x<=u||v<=z||Math.abs(len-23.43)>1||Math.hypot(X-cx,Z-cz)>1.2)continue
      const c=(x-u)/len,s=(v-z)/len
      const point=(a,d)=>[X+c*a+s*d,Z-s*a+c*d]
      // Require both returns and both shoulders of the same mapped court.
      if(![[12.4,29.1],[-10.9,29.5],[20.9,54.5],[-28.8,54.9]].every(([a,d])=>{
        const [p,q]=point(a,d)
        return ring.some(([r,t])=>Math.hypot(p-r,q-t)<1.65)
      }))continue
      const [px,pz]=point(0,31)
      cell.sites.push({...handmade,id,kind:'monument',x:px,z:pz,
        draw(site,ground,{tri}){pave(point,ground,tri)}})
      return
    }
  }
}

function pave(point,ground,tri){
  function corner(a,d){
    const [x,z]=point(a,d)
    return [x,ground(x,z)+.052,z]
  }
  // Three courses per marble module. Turn the edge stones and close
  // alternate rows with half stones. Open joints expose the base paving.
  const pitch=.725/3,depth=.18
  function sett(left,right,start,end,color){
    const a=corner(left+.006,start+.006),b=corner(left+.006,end-.006)
    const c=corner(right-.006,end-.006),d=corner(right-.006,start+.006)
    tri(a,b,c,color)
    tri(a,c,d,color)
  }
  for(let row=0;row<20;row++){
    const start=29.12+row*depth
    for(let k=0;k<96;k++){
      const x=(k-48)*pitch
      if(k===0||k===95){
        if(row%2===0)sett(x,x+pitch,start,start+2*depth,'#93897d')
        continue
      }
      const shift=row%2*pitch/2
      if(k===1&&shift)sett(x,x+shift,start,start+depth,stones[row%6])
      const tone=(k*37+row*17+Math.floor(k*row/7))%stones.length
      sett(x+shift,x+pitch+(k===94?0:shift),start,start+depth,stones[tone])
    }
  }
}

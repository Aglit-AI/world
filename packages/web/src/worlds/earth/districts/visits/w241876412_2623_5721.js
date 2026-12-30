// Seattle Center, south forecourt. OSM way 241876412, OFM 20261227.
// https://www.seattlecenter.com/explore/campus-grounds/fountains
// The pool outline is mapped. Stone courses, spray and height are interpreted.
import {handmade} from '../handmade.js'
import {round} from '../../../../mechanics/climb/solids.js'
import {locale} from '../../../../i18n.js'

const id='seattle-wright-memorial-fountain'
const es=locale.toLowerCase().startsWith('es')
const work={
  name:es?'Fuente conmemorativa Wright':'Wright Memorial Fountain',
  place:'Seattle Center, Seattle',type:'fountain',credits:[],
  tags:['Wright','Broad Street','Seattle Center','Space Needle','fuente'],
  source:'https://www.seattlecenter.com/explore/campus-grounds/fountains',
  center:[47.62008592,-122.34930217],view:[47.62014207,-122.34930217],
  fact:es?'Desde la entrada sur de la Space Needle, sigue la curva de la rotonda hasta el estanque. Varios chorros dibujan la silueta de la fuente. El agua cae de nuevo en el círculo y el chapoteo da la bienvenida a los visitantes del Seattle Center.':'Follow the curve of the turnaround from the Space Needle’s south door. A cluster of water jets gives this fountain its shape. As the water falls back into the circular pool, the splash greets visitors arriving at Seattle Center.',
  hint:es?'Busca el estanque circular frente a la entrada sur.':'Look for the circular pool facing the south door.',
  radius:4.08,height:2.55,pitch:-.12,pose:[[0,3.38,-10.4],[0,.94,0],54],
  status:'draft',trainingEligible:false
}

export function apply(data,frame,key,i,j){
  if(i!==2623||j!==5721)return
  const [x,z]=frame.position(...work.center)
  for(const part of data.cells.values())for(const site of part.sites){
    if(site.id===id||site.art?.id===id||site.art&&Math.hypot(site.art.x-x,site.art.z-z)<4.3)return
  }
  const slot=key(x,z)
  if(!data.cells.has(slot))data.cells.set(slot,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  // Replace only this small ornamental pool in the open-water pass.
  if(data.mask?.water)data.mask.water=data.mask.water.filter(w=>{
    const width=w.right-w.left,depth=w.bottom-w.top
    return !(Math.hypot((w.left+w.right)/2-x,(w.top+w.bottom)/2-z)<.85&&
      width>7.3&&width<8.9&&depth>7.3&&depth<8.9)
  })
  const art={...handmade,id,x,z,work,radius:work.radius,view:frame.position(...work.view)}
  data.cells.get(slot).sites.push({...handmade,id,x,z,work,art,kind:'monument',draw})
}

function draw({x,z},ground,{quad,tri},store,offset){
  const tau=2*Math.PI,{sin,cos}=Math
  const n=48,angle=i=>tau*i/n
  const base=Math.max(ground(x,z),...Array.from({length:n},(_,i)=>
    ground(x+4.08*cos(angle(i)),z-4.08*sin(angle(i)))))
  const at=(r,h,a)=>[x+r*cos(a),base+h,z-r*sin(a)]
  const foot=a=>{
    const [u,,v]=at(4.08,0,a)
    return [u,ground(u,v)-.09,v]
  }
  for(let i=0;i<n;i++){
    const a=angle(i),b=angle(i+1)
    let p=foot(a),q=foot(b)
    for(const [r,h,c] of [[4.08,.24,'#827970'],[4.04,.31,'#b6aa96'],
        [3.77,.31,i%2?'#dcd1bf':'#d6cab8'],[3.72,.25,'#a89986'],
        [3.72,.17,'#536e74'],[3.51,.17,'#74adb4'],[1.85,.17,'#548e9c']]){
      const u=at(r,h,a),v=at(r,h,b)
      quad(p,q,v,u,c)
      p=u;q=v
    }
    tri(p,q,[x,base+.17,z],'#639fac')
  }
  // A central plume and two staggered rings of ballistic streams.
  function stream(a,r,reach,h,width){
    const section=t=>{
      const [u,y,v]=at(r+reach*t,.174+4*h*t*(1-t),a)
      return Array.from({length:5},(_,k)=>{
        const f=tau*k/5,w=width*(1-.3*t),s=sin(f)*w,c=cos(f)*w
        const slope=4*h*(1-2*t),len=Math.hypot(reach,slope)
        return [u-sin(a)*c+cos(a)*s*slope/len,y-s*reach/len,v-cos(a)*c-sin(a)*s*slope/len]
      })
    }
    let p=section(0)
    for(let j=1;j<=12;j++){
      const q=section(j/12)
      for(let i=0;i<5;i++){
        const k=(i+1)%5
        quad(p[i],q[i],q[k],p[k],i===1?'#f6ffff':'#addce5')
      }
      p=q
    }
    for(let k=0;k<8;k++){
      const f=tau*k/8,[u,y,v]=at(r+reach,.178,a)
      tri([u,y,v],[u+.16*cos(f),y,v-.16*sin(f)],[u+.16*cos(f+tau/8),y,v-.16*sin(f+tau/8)],'#deeeee')
    }
  }
  for(let i=0;i<6;i++)stream(tau*i/6,.12,.47,2.37,.061)
  for(let i=0;i<12;i++)stream(tau*(i+.5)/12,1.14,1.23,1.18,.043)
  if(store)store.add(round(offset.x+x,offset.z+z,4.08,-Infinity,offset.y+base+.31,'wall'))
}

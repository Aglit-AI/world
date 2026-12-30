// map-ref: qutbgarden
// Mehrauli, between Minar and Alai Darwaza. Local east/south metres.
// © OpenStreetMap contributors, ways 1327859456, 475675049, 475673655,
// 475673661, 475673667, 1118793203, 475673663. Truncated at area edges.
// https://commons.wikimedia.org/wiki/File:QutbMinarNewDelhiFromSouth.jpg
// https://commons.wikimedia.org/wiki/File:Qutub_minar_and_a_tomb.JPG
// Stone joints, path widths, shrub intervals and broadleaf crowns estimated.
import {pave} from '../pavement.js'
import {round} from '../../../../mechanics/climb/solids.js'
const id='qutbgarden'
// Northern grass 1327847439. Paths 475673659, 475673665,
// 1267633677 and boardwalk 1267633673. Native tree nodes below.
const walks=[
  [2.18,[[24.6,-104.1],[26.6,-81.1],[27.2,-49.5],[31.3,-18.3],[-7.8,-13.9],[-25.4,-11.9],[-41.9,-10.7]]],
  [2.12,[[27.2,-49.5],[74,-53.2],[76.5,-16],[77.4,-3.7],[58,-2]]],
  [1.92,[[-8.2,-26.1],[-16.1,-98.6]]],
  [2.72,[[-39.9,7.5],[-9.8,4.8],[34.1,-.2],[58,-2]]],
  [2.13,[[34.1,-.2],[31.3,-18.3]]],
  [2.42,[[-9.8,4.8],[-8.9,20.2],[-2.9,52.7]]],
  [2.34,[[-8.9,20.2],[28.4,16.8],[30.6,20.5],[30.3,26.8],[42.9,24.9]]],
  [3.05,[[44.9,49.3],[43.02,26.94]]],
  [3.03,[[44.9,49.3],[39.8,49.6],[13.7,51.1],[-2.9,52.7],[-11.2,57.2],[-16.5,61.2]]]
]
// Gardens split at the existing footway. Keep the western stair toes and
// south stair landing clear. No changes to the underlying terrain sampler.
const lawns=[
  [[27.3,-101],[31.3,-52.4],[68.5,-55.7],[61.9,-105.3]],
  [[-4.5,14.5],[-4.21,18.43],[27.8,15.48],[27.6,11]],
  [[-3.89,21.17],[-1,48.6],[29.8,47.32],[28.6,29.2],[27.7,18.33]],
  [[30,29.1],[31.3,47.29],[40.5,46.9],[39.1,28]],
  [[35.8,-2.9],[73,-6.2],[68.9,-50],[30.7,-45.2]]
]
const palette=['#bd946f','#c3a180','#bc9071','#ad8167','#c49875','#b58769','#bd967d']
export function apply(data,frame,key,i,j){
  if(i!==11704||j!==6836)return
  const [X,Z]=frame.position(28.524355,77.185248),k=frame.span/2149.1
  const cell=Array.from(data.cells.values()).find(c=>c.houses.some(h=>
    h.rim?.[0]?.some(([x,z])=>Math.hypot(x-X-26.72*k,z-Z+7.36*k)<.84)&&
    h.rim[0].some(([x,z])=>Math.hypot(x-X-13.08*k,z-Z+9.46*k)<.84)))
  if(!cell||cell.sites.some(s=>s.id===id))return
  const lines=[]
  for(const [width,path] of walks)for(let n=1;n<path.length;n++){
    const [x,z]=path[n-1],[u,v]=path[n],d=Math.hypot(u-x,v-z)
    lines.push({x,z,d,w:width/2,c:(u-x)/d,s:(v-z)/d})
  }
  const clear=(x,z,r)=>lines.some(a=>{
    const u=x-a.x,v=z-a.z,t=u*a.c+v*a.s
    return t>=-r&&t<=a.d+r&&Math.abs(u*a.s-v*a.c)<a.w+r
  })
  const [mx,mz]=frame.position(28.5247493,77.1849651)
  const court=(u,v)=>[(mx-X)/k+u*Math.cos(.101)+v*Math.sin(.101),(mz-Z)/k+v*Math.cos(.101)-u*Math.sin(.101)]
  const keepClear=(x,z,r)=>{
    const a=(x-X)/k,b=(z-Z)/k
    if(a< -52||a>85||b< -109||b>66)return false
    const u=a-42.74,v=b-14.55,c=.99316,s=.11673
    return clear(a,b,r)||Math.hypot(a-19.85,b+6.87)<9+r||
      Math.max(Math.abs(c*u-s*v),Math.abs(s*u+c*v))<13.55+r||
      (a> -41-r&&a<19+r&&b> -74-r&&b< -12+r)
  }
  const trunks=[]
  for(const part of data.cells.values())if(part.trees){
    part.trees=part.trees.filter(([x,z,kind])=>kind==='mapped'||!keepClear(x,z,1.1))
    for(const t of part.trees)if(t[2]==='mapped')trunks.push(t)
  }
  for(const [node,u,v] of [[12285264824,-27.2,-87],[12285264825,9.9,-85.2],[12285358590,58.8,-76.6],[12285360606,36.5,-65]]){
    const x=X+k*u,z=Z+k*v
    const part=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
    if(!part?.trees||keepClear(x,z,1.2)||trunks.some(([a,b])=>Math.hypot(a-x,b-z)<1.25))continue
    part.trees.push([x,z,'mapped'])
  }
  const priorFit=data.treeFits
  if(priorFit)data.treeFits=(x,z,r=0,...args)=>!keepClear(x,z,r)&&priorFit(x,z,r,...args)
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z,...args)=>Math.abs(x-X)<65&&Math.abs(z-Z)<66&&clear((x-X)/k,(z-Z)/k,0)||!!prior?.(x,z,...args)
  }
  cell.sites.push({id,kind:'monument',x:X+19.8*k,z:Z-6.9*k,draw(site,ground,{tri,quad},store,offset){
    let seed=18917
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const color=p=>p[Math.floor(rnd()*p.length)]
    function surface(points,h,tone){
      const poly=points.map(([u,v])=>{
        const x=X+u*k,z=Z+v*k
        return [x,ground(x,z)+h,z]
      })
      pave(poly,h,tone,ground,tri)
    }
    // Bilinear contours share vertices along the graded lawn boundaries.
    for(const [a,b,c,d] of lawns){
      function patch(i,j){
        const t=i/8,r=j/10
        return a.map((v,k)=>(v*(1-t)+b[k]*t)*(1-r)+(d[k]*(1-t)+c[k]*t)*r)
      }
      for(let i=0;i<8;i++)for(let j=0;j<10;j++){
        surface([patch(i,j),patch(i+1,j),patch(i+1,j+1),patch(i,j+1)],.028,
          ['#91994e','#90974d','#8e954c','#929a51'][Math.floor(rnd()*4)])
      }
    }
    // Sandstone court and cloister bays registered to the iron pillar.
    // Leave the column plinth and walkway in their own materials.
    for(let i=0;i<36;i++)for(let j=0;j<45;j++){
      const a=-9.5+i*1.49,b=-24+j*1.19
      if(a<1.49&&a+1.49> -1.49&&b<1.48&&b+1.19> -1.48)continue
      const tone=i===6||i===28||j===7||j===37?'#a87554':
        i<6||i>28||j<7||j>37?color(['#b38d69','#b88f71','#b38a67']):
        color(['#c99875','#c39575','#cea47d','#c79d77'])
      surface([court(a,b),court(a,b+1.166),court(a+1.47,b+1.166),court(a+1.47,b)],.072,tone)
    }
    // Short timber bridge at the mosque's south approach.
    for(let j=0;j<51;j++){
      const board=(u,t)=>[-7.8-.4*t+u,-13.9-12.2*t]
      const a=j/51,b=(j+.965)/51
      surface([board(-.96,a),board(.96,a),board(.96,b),board(-.96,b)],.091,color(['#94765c','#a58968','#947458']))
    }

    // Lay individual running-bond slabs once at path junctions.
    for(let n=0;n<lines.length;n++){
      const {x,z,d,w,c,s}=lines[n],rows=6
      const at=(a,b)=>[x+a*c-b*s,z+a*s+b*c]
      for(let row=0;row<rows;row++){
        const b=-w+row*2*w/rows,e=b+2*w/rows
        for(let a=0;a<d;){
          const t=Math.min(d,a+(a===0&&row%2?.35:.55+.4*rnd()))
          const [p,q]=at((a+t)/2,(b+e)/2)
          const occupied=lines.slice(0,n).some(l=>{
            const u=p-l.x,v=q-l.z,h=u*l.c+v*l.s
            return h>=0&&h<=l.d&&Math.abs(u*l.s-v*l.c)<l.w
          })
          if(!occupied&&t-a>.066)surface([at(a,b),at(a,e-.014),at(t-.014,e-.014),at(t-.014,b)],
            .094+n*.0012,row===0||row===5?'#a27658':color(palette))
          a=t
        }
      }
    }
    const greens=['#577132','#47632d','#6d8539','#789242','#426130']
    function crown(x,y,z,r,h){
      const top=[x,y+h,z],low=[x,y-h*.87,z]
      const nodes=Array.from({length:8},(_,j)=>{
        const a=j*Math.PI/4,t=r*(.82+rnd()*.24)
        return [x+t*Math.sin(a),y+h*(rnd()-.5)*.5,z+t*Math.cos(a)]
      })
      for(let j=0;j<8;j++){
        const a=nodes[j],b=nodes[(j+1)%8]
        tri(top,a,b,color(greens));tri(low,b,a,'#354e2c')
      }
    }
    function shrub(u,v,t){
      if(keepClear(X+u*k,Z+v*k,.51))return
      const x=X+u*k,z=Z+v*k,y=ground(x,z)
      for(let i=0;i<4;i++)crown(x+.13*Math.sin(i*2),y+t*(.3+i*.153),z+.14*Math.cos(i*2),.36-i*.037,.35*t)
    }
    for(let n=0;n<6;n++)shrub(38.17+.083*n*3,30.3+n*3,.7+rnd()*.6)
    for(let n=0;n<8;n++)shrub(-1.7+.32*n,22.5+3.25*n,.57+rnd()*.4)
    for(let n=0;n<22;n++)shrub(38+n*1.37,-5.41-.127*n,.69+rnd()*.14)
    for(const [u,v,h] of [[48,-12,6.3],[57,-16,7.8],[65,-24,6.8]]){
      const x=X+u*k,z=Z+v*k,y=ground(x,z)
      if(keepClear(x,z,1.25)||trunks.some(([a,b])=>Math.hypot(a-x,b-z)<2.5))continue
      const p=(j,r,H)=>[x+r*Math.sin(j*Math.PI/4),y+H,z+r*Math.cos(j*Math.PI/4)]
      for(let j=0;j<8;j++)quad(p(j,.34,-.2),p(j+1,.34,-.2),p(j+1,.165,h*.74),p(j,.165,h*.74),j%2?'#614532':'#79543f')
      if(store&&offset)store.add(round(x+offset.x,z+offset.z,.32,y+offset.y-.2,y+offset.y+h*.72,'plant'))
      for(let j=0;j<16;j++){
        const a=j*2.4,r=Math.sqrt(j/16)*h*.37
        crown(x+Math.sin(a)*r,y+h-r*.54,z+Math.cos(a)*r,h*.27,h*.24)
      }
    }
  }})
}

// OSM contributors, ODbL. Bancroft Way, Google aerial and March 2025
// panorama AVvbfMolBSS5Odcdn1Md-w. Rear elevations, roof heights,
// internal slab levels, planting and vestibule depths inferred.
import {installed,replaceDefault} from "../outline.js"
const sites=[
 [313189108,9,[[3923,1398],[3981,1388],[3994,1471],[3936,1480]]],
 [24025033,17,[[4056,1385],[4089,1387],[4176,1411],[4076,1536],[3992,1413],[4044,1475]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const point=([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]
 for(const [id,height,pts] of sites){
  const lab=id===24025033,anchors=pts.map(point),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length===1&&anchors.every(([x,z])=>h.rim[0].some(([u,v])=>Math.hypot(x-u,z-v)<1.2)))hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
    h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.entry||h.doors?.length||h.physicsDoors?.length||h.arrivalDoor||h.front?.entrance!=null||
    h.claimed||h.reserved||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const ring=h.rim[0],edges=[]
  for(let k=0;k<ring.length;k++){
   let [x,z]=ring[k],[u,v]=ring[(k+1)%ring.length]
   const near=([a,b],X,Z)=>Math.hypot(a-X,b-Z)<1.2
   if(near(anchors[0],u,v)&&near(anchors[1],x,z)){[x,u]=[u,x];[z,v]=[v,z]}
   const L=Math.hypot(u-x,v-z)
   if(L<.01)continue
   const c=(u-x)/L,s=(v-z)/L
   edges.push({x,z,L,c,s,front:near(anchors[0],x,z)&&near(anchors[1],u,v)})
  }
  if(edges.filter(e=>e.front).length!==1)continue
  function blockedAt(X,Z){
   return edges.some(({x,z,L,c,s,front})=>{
    const t=(X-x)*c+(Z-z)*s,d=(X-x)*s-(Z-z)*c,a=Math.abs(t-L/2)
    if(front&&a<3.1)return d<.1&&d> -1.35&&(a>2.92||d< -1.12&&a>1.25)
    if(front&&a>3.2&&a<L/2-.5&&Math.abs(d-.85)<.12)return true
    return Math.abs(d)<.15&&a<L/2+.1
   })
  }
  function draw(b,{box,tri,T,ground}){
   const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
   const wall=lab?"#c8c4b9":"#c8ad87",trim=lab?"#414548":"#43352f",glass="#435967"
   const roof=b.rim[0]
   for(const face of T.ShapeUtils.triangulateShape(roof.map(([x,z])=>new T.Vector2(x,z)),[])){
    for(const y of [0,H]){
     const [a,c,d]=face.map(k=>[roof[k][0],base+y,roof[k][1]])
     tri(a,d,c,y?"#e1ded4":"#938879")
    }
   }
   for(const {x,z,L,c,s,front} of edges){
    const put=(t,y,d,w,h,r,col)=>box(x+c*t+s*d,base+y,z+s*t-c*d,w,h,r,-Math.atan2(s,c),col)
    const m=L/2,low=lab?4:3.85
    put(m,(H+low)/2,0,L,H-low,lab?.65:.25,wall)
    put(m,H+.15,0,L+.12,.3,lab?.44:1.38,lab?"#eeeae0":trim)
    const bay=(a,w)=>{
     put(a,low/2,0,w,low,.22,lab?glass:wall)
     const n=Math.max(1,Math.round(w/(lab?1.8:4.1)))
     for(let k=0;k<n;k++){
      const t=a-w/2+(k+.5)*w/n
      if(lab){put(t,low/2,0,.12,low,.34,trim);continue}
      for(const y of [1.84,5.95])for(const side of [-1,1]){
       put(t,y,side*.143,w/n*.7,2.05,.08,trim)
       for(let l=-1;l<=1;l++)put(t+l*w/n*.217,y,side*.194,w/n*.195,1.82,.04,glass)
      }
     }
    }
    if(!front){bay(m,L);continue}
    for(const side of [-1,1]){
     const w=m-3.1,t=m+side*(3.1+w/2)
     bay(t,w)
     put(m+side*3.03,low/2,-.6,.14,low,1.25,trim)
     put(m+side*2.1,low/2,-1.22,1.7,low,.13,glass)
     put(t,.82,.85,w-.65,.08,.08,trim)
     for(let n=0;n<w-.6;n+=.85)put(m+side*(3.3+n),.42,.85,.05,.84,.05,trim)
     put(t,.22,.46,w-.66,.44,.68,wall)
     for(let n=0;n<w-1;n+=.65)put(m+side*(3.6+n),.53+.07*Math.sin(n),.46,.65,.39,.58,n%2<1?"#526342":"#63744c")
    }
    put(m,low-.12,-.53,6.25,.24,1.49,trim)
    put(m,low+.05,.45,6.8,.25,2.1,trim)
    if(!lab){
     put(m,low+1.74,.17,5.85,2.78,.14,glass)
     put(m,low+.65,1.38,6.7,1,.14,wall)
     for(let n=-3;n<=3;n++)put(m+n*1.1,low+.65,1.47,.085,1.16,.08,trim)
     put(m,low+1.2,1.43,6.8,.09,.19,trim)
     for(let t=.4;t<L;t+=1.15)put(t,H-.18,.51,.13,.22,1.2,trim)
    }
    for(let k=0;k<3;k++)put(m,-.06-k*.08,.27+k*.32,5.9,.12,.33,"#93897b")
   }
   if(lab){
    const [x,z]=point([4080,1428])
    for(let k=0;k<5;k++){
     const a=.48+k*.42
     box(x+Math.cos(a)*13,base+H+.46,z+Math.sin(a)*13,14,.92,5.4,-a,"#f1eee4")
     box(x+Math.cos(a)*13,base+H+.97,z+Math.sin(a)*13,12,.11,4.5,-a,"#cdcfc9")
    }
    box(x,base+H+.55,z,10,1.1,7,-.08,"#72909c")
    for(let k=-4;k<=4;k++)box(x+k,base+H+1.14,z+k*.08,.1,.12,7,-.08,trim)
   }
  }
  replaceDefault(cell,h,{id:"bancroft-"+id,height,draw,blockedAt})
 }
}

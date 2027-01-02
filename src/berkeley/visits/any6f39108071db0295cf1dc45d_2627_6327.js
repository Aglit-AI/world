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
  function draw(b,{box,tri,T,ground,glassSheet}){
   const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
   const wall=lab?"#c8c4b9":"#c8ad87",trim=lab?"#414548":"#43352f"
   const roof=b.rim[0]
   for(const face of T.ShapeUtils.triangulateShape(roof.map(([x,z])=>new T.Vector2(x,z)),[])){
    for(const y of [0,H]){
     const [a,c,d]=face.map(k=>[roof[k][0],base+y,roof[k][1]])
     if(y)tri(a,c,d,"#e4ded0")
     tri(a,d,c,y?"#e1ded4":"#938879")
    }
   }
   for(const {x,z,L,c,s,front} of edges){
    const put=(t,y,d,w,h,r,col)=>box(x+c*t+s*d,base+y,z+s*t-c*d,w,h,r,-Math.atan2(s,c),col)
    const m=L/2,low=lab?4:3.85
    put(m,H+.15,0,L+.12,.3,lab?.44:1.38,lab?"#eeeae0":trim)
    // The opening, frame and sheet share a single wall-local interval.
    const pane=(t,width,sill,head,depth,lights)=>{
     const edge=Math.min(.065,width/6),clear=width-2*edge
     const corner=u=>[x+c*u+s*depth,base+sill+edge,z+s*u-c*depth]
     glassSheet(corner(t-clear/2),corner(t+clear/2),head-sill-2*edge)
     for(const y of [sill+edge/2,head-edge/2])put(t,y,depth,width,edge,.105,trim)
     for(let k=0;k<=lights;k++){
      const u=t+(k/lights-.5)*(width-edge)
      put(u,(sill+head)/2,depth,edge,head-sill-2*edge,.1,trim)
     }
    }
    const bay=(a,w)=>{
     const strip=(bottom,top)=>put(a,(bottom+top)/2,0,w,top-bottom,.27,wall)
     if(w<.48){strip(0,H);return}
     if(lab){
      strip(0,.19)
      put(a,(low+H)/2,0,w,H-low,.65,wall)
      pane(a,w,.19,low,0,Math.max(1,Math.round(w/1.75)))
      return
     }
     const n=Math.max(1,Math.round(w/4.1)),pitch=w/n
     strip(0,.815)
     strip(2.865,4.925)
     strip(6.975,H)
     for(let k=0;k<n;k++){
      const t=a-w/2+(k+.5)*pitch
      for(const y of [1.84,5.95]){
       for(const sign of [-1,1])put(t+sign*.425*pitch,y,0,.15*pitch,2.05,.27,wall)
       pane(t,.7*pitch,y-1.025,y+1.025,0,front?4:3)
      }
     }
    }
    if(!front){bay(m,L);continue}
    if(lab)put(m,(H+low)/2,0,6.2,H-low,.65,wall)
    else {
     put(m,low+.175,0,6.2,.35,.27,wall)
     put(m,(H+6.98)/2,0,6.2,H-6.98,.27,wall)
     for(const sign of [-1,1])put(m+sign*3.0125,5.59,0,.175,2.78,.27,wall)
     // March 2025: deep balcony reveal and four-light side windows.
     for(const sign of [-1,1])put(m+sign*2.98,5.59,-.49,.11,2.78,1.08,wall)
     for(const y of [4.16,7.02])put(m,y,-.49,5.85,.08,1.08,trim)
     pane(m,5.85,4.2,6.98,-.96,4)
    }
    for(const side of [-1,1]){
     const w=m-3.1,t=m+side*(3.1+w/2)
     bay(t,w)
     put(m+side*3.03,low/2,-.6,.14,low,1.25,trim)
     pane(m+side*2.1,1.7,0,low,-1.22,1)
     put(t,.82,.85,w-.65,.08,.08,trim)
     for(let n=0;n<w-.6;n+=.85)put(m+side*(3.3+n),.42,.85,.05,.84,.05,trim)
     put(t,.22,.46,w-.66,.44,.68,wall)
     for(let n=0;n<w-1;n+=.65)put(m+side*(3.6+n),.53+.07*Math.sin(n),.46,.65,.39,.58,n%2<1?"#526342":"#63744c")
    }
    put(m,low-.12,-.53,6.25,.24,1.49,trim)
    put(m,low+.05,.45,6.8,.25,2.1,trim)
    if(!lab){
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

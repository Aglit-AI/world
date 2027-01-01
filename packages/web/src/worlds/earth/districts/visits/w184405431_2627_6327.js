// OSM way vertices (1e-7 degrees relative to 37.867,-122.256), Esri ortho,
// Hilton Durant frontage and Royston listings. Rear openings and grade inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [184405431,[[6367,-4721],[5531,-4556],[5577,-4181],[4126,-3895],[4080,-4269],[3253,-4106],[3558,-1627],[6672,-2241]],[[7,0,1],[7,1,2],[7,2,3],[3,4,5],[7,3,5],[7,5,6]]],
 [271979971,[[10325,-716],[9773,-4893],[10042,-4950],[9917,-5896],[8152,-5522],[8290,-4476],[8396,-4498],[8711,-2119],[7345,-1830],[7570,-131]],[[1,2,3],[1,3,4],[0,1,4],[4,5,6],[0,4,6],[0,6,7],[9,0,7],[9,7,8]]]
]
function along([x,z],[a,b]){
 const l=Math.hypot(a-x,b-z),u=(a-x)/l,v=(b-z)/l
 return {l,yaw:-Math.atan2(v,u),point:(s,d)=>[x+s*u-d*v,z+s*v+d*u],
  local:(X,Z)=>[(X-x)*u+(Z-z)*v,(Z-z)*u-(X-x)*v]}
}
function follows(r,q){
 return r.every(([x,z])=>q.some(([a,b],i)=>{
  const [c,d]=q[(i+1)%q.length],u=c-a,v=d-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
  return Math.hypot(a+t*u-x,b+t*v-z)<1.15
 }))
}
function shell(way,r,roof){
 const hotel=way===271979971,height=hotel?21.4:12.1
 const edges=r.map((p,i)=>{
  const e=along(p,r[(i+1)%r.length]),front=i===(hotel?0:5)
  const gate=front||i===(hotel?3:2)||i===6
  const n=front?(hotel?15:7):gate?2*Math.floor(e.l/6.4)+1:Math.max(1,Math.round(e.l/(hotel?2.95:3.8)))
  return {...e,front,gate,n,step:e.l/n}
 })
 function blockedAt(x,z){
  return edges.some(({local,l,gate})=>{
   const [s,d]=local(x,z)
   return s>-.09&&s<l+.09&&d>-.31&&d<.08&&!(gate&&Math.abs(s-l/2)<1.02)
  })
 }
 function draw(b,{box,tri,ground}){
  const H=b.eave-b.base,wall=hotel?'#e7e1d3':'#d8dcd3',trim=hotel?'#24303b':'#346854'
  const first=hotel?4.65:2.8,upper=(H-first)/(hotel?5:3)
  const pt=k=>[r[k][0],b.eave,r[k][1]]
  for(const t of roof)tri(...t.map(pt),hotel?'#535453':'#eeeae0')
  for(const [i,{point,l,yaw,front,gate,n,step:w}] of edges.entries()){
   function put(s,y,d,width,h,t,color){
    const [x,z]=point(s,d)
    box(x,b.base+y,z,width,h,t,yaw,color)
   }
   const mid=l/2
   put(mid,H+.16,-.11,l,.34,.23,wall)
   put(mid,H+.36,-.1,l+.12,.09,.39,trim)
   put(mid,first,.02,l,.19,.36,trim)
   if(!hotel)for(let k=1;k<3;k++)put(mid,first+k*upper,0,l,.18,.32,trim)
   for(let j=0;j<n;j++){
    const s=(j+.5)*w,door=gate&&j===(n-1)/2
    const tower=hotel&&(front&&Math.abs(j-7)<=1||i===2)
    const depth=tower?.24:0
    if(tower){
     put(s,H+.46,0,w,.94,.51,wall)
     put(s,H+.97,0,w,.12,.76,trim)
    }
    for(let f=0;f<(hotel?6:4);f++){
     const y=f?first+(f-1)*upper:0,h=f?upper:first
     const panel=(a,c,width,start,end)=>put(a,(start+end)/2,depth-.15,width,end-start,.3,c)
     if(!f&&door){
      panel(s,wall,w,2.75,h)
      for(const side of [-1,1]){
       panel(s+side*(w+2.1)/4,wall,(w-2.1)/2,-1.4,2.75)
       put(s+side*1.09,1.36,-.48,.1,2.75,.97,trim)
       put(s+side*1.17,1.2,.09,.17,2.42,.32,wall)
      }
      put(s,2.75,-.45,2.13,.11,.91,trim)
      if(front&&hotel)for(let k=0;k<15;k++){
       const a=(k+.5)*Math.PI/15
       put(s+1.1*Math.cos(a),2.43+1.1*Math.sin(a),.12,.24,.24,.32,'#cbb790')
      }
      continue
     }
     const shop=!f&&hotel&&(front||i===2||i===3)
     if(w<1.65||(!hotel&&!f&&!front&&i!==2)){
      panel(s,f?wall:'#afa99b',w,f?y:-1.4,y+h);continue
     }
     const width=shop?w*.83:hotel?1.03:Math.min(w*.67,2.12)
     const low=y+(shop?.55:.78),high=y+h-(shop?.82:.63),cy=(low+high)/2
     panel(s,wall,w,f?y:-1.4,low);panel(s,wall,w,high,y+h)
     for(const sign of [-1,1])panel(s+sign*(w+width)/4,wall,(w-width)/2,low,high)
     put(s,cy,depth-.11,width,high-low,.055,(j+2*f)%5?'#364651':'#637680')
     put(s,low,depth,width+.14,.105,.34,hotel?'#c4bfb3':trim)
     put(s,cy+(hotel?.16:0),depth-.05,width,.055,.065,trim)
     if(!hotel||shop)put(s,cy,-.04,.065,high-low,.08,trim)
     if(shop&&front)for(let a=0;a<9;a++){
      put(s+(a-4)*w/9,high,.49,w/9,.115,1.13,a%2?'#fff4d4':'#e3ab37')
      put(s+(a-4)*w/9,high-.16,1,w/9,.32,.09,a%2?'#fff4d4':'#e3ab37')
     }
    }
   }
   if(hotel&&i===3){
    put(.62,H-4.3,.41,.92,8.2,.78,trim)
    for(let k=0;k<5;k++)for(let row=0;row<5;row++)
     for(let col=0;col<3;col++)if([23533,31599,29842,31207,18727][k]&(1<<(14-row*3-col)))
      put(.62+(col-1)*.19,H-1.45-k*1.32-row*.19,.82,.14,.15,.05,'#ffe6b6')
   }
   if(!hotel&&i===2){
    for(let k=1;k<=3;k++){
     const y=first+(k-1)*upper
     put(mid,y,.81,l,.16,1.75,'#b6b5a9')
     put(mid,y+1,1.62,l,.08,.08,trim)
     for(let a=.1;a<l;a+=.22)put(a,y+.51,1.62,.034,1,.035,trim)
    }
   }
   if(front||(!hotel&&i===2)){
    const land=(s,d,y,w,h,t,c)=>{
     const [x,z]=point(s,d),g=ground?.(x,z)
     box(x,(Number.isFinite(g)?g:b.base)+y,z,w,h,t,yaw,c)
    }
    land(mid,1.08,.026,2.12,.055,2.2,'#bab6aa')
    for(const side of [-1,1]){
     const s=mid+side*(hotel?1.94:3.75)
     land(s,.62,.23,1.31,.46,.72,'#968775')
     for(let a=-2;a<=2;a++)land(s+a*.23,.61,.59+.05*Math.cos(a),.33,.35+.11*Math.cos(a),.53,a%2?'#4c7042':'#658343')
    }
   }
  }
 }
 return {id:'southside/'+way,height,draw,blockedAt}
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,pts,roof] of sites){
  const r=pts.map(([a,b])=>frame.position(37.867+a/1e7,-122.256+b/1e7))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const q=h.rim?.[0]
   if(q?.length&&follows(q,r)&&follows(r,q))hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.part||h.planOnly||h.hidden||h.lift||h.tiered||h.model||h.profile||h.draw||
     h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
     h.claimed||h.reserved||h.owner||h.rim.length!==1||h.detailTier!=null&&h.detailTier!==4||
     h.coverageTier!=null&&h.coverageTier!==4)continue
  replaceDefault(cell,h,shell(way,r,roof))
 }
}
